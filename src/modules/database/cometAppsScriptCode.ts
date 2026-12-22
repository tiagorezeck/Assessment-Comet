// Código completo do Google Apps Script (Code.gs) para o Assessment COMET (v7.0 Multi-Tenant Resiliente)
// Arquitetura de alta concorrência (custo zero):
//   1) Gravação rápida sem trava global: cria arquivo único em Inbox/ (~150ms)
//   2) Consolidador automático em lote (Trigger 1 min ou botão manual): mescla por ID,
//      faz APPEND incremental no Google Sheets (sem reescrever tudo) e move para Inbox_Processados/
//   3) Pastas categorizadas:
//      Assessment COMET/
//        ├── _Admin_Master/ (visão total consolidada + tenant_registry.json + ASSESSMENT_COMET_ADMIN_MASTER)
//        └── Clientes/
//              ├── Empresas/PJ_<Empresa>__<companyId>/         (Inbox/ + tenant_data.json + Planilha + Backups/)
//              ├── Profissionais/PROF_<Nome>__<companyId>/     (Inbox/ + tenant_data.json + Planilha + Backups/)
//              └── Pessoas/PF_<Nome>__<emailOuId>/             (Inbox/ + tenant_data.json + Planilha + Backups/)
//   (Compatibilidade automática: pastas legadas em Assessment COMET/Contas/ continuam sendo reutilizadas.)

export const COMET_APPS_SCRIPT_CODE = `// =========================================================================
// ASSESSMENT COMET — MOTOR MULTI-TENANT DRIVE + SHEETS (v7.0 COMET)
// Padrão Inbox/ (sem lock global na gravação) + Consolidador em Lote (1 min)
// + Append incremental no Sheets + Pastas Clientes/Empresas|Profissionais|Pessoas
// =========================================================================

var ROOT_FOLDER_NAME = "Assessment COMET";
var ADMIN_FOLDER_NAME = "_Admin_Master";
var LEGACY_DATA_FOLDER_NAME = "AppDatabase_Data";
var CONTAS_FOLDER_NAME = "Contas"; // legado (compatibilidade)
var CLIENTES_FOLDER_NAME = "Clientes";
var EMPRESAS_SUBFOLDER_NAME = "Empresas";
var PROFISSIONAIS_SUBFOLDER_NAME = "Profissionais";
var PESSOAS_SUBFOLDER_NAME = "Pessoas";
var BACKUP_FOLDER_NAME = "Backups";
var SPREADSHEET_BACKUP_FOLDER_NAME = "Planilhas";
var INBOX_FOLDER_NAME = "Inbox";
var INBOX_PROCESSED_FOLDER_NAME = "Inbox_Processados";

var ROOT_FILE_NAME = "database_root.json";
var TENANT_DATA_FILE_NAME = "tenant_data.json";
var TENANT_REGISTRY_FILE_NAME = "tenant_registry.json";
var AUTH_CREDENTIALS_FILE_NAME = "auth_credentials.json";
var DELTA_LOG_FILE_NAME = "delta_log.json";
var KV_STORE_FILE_NAME = "kv_store.json";
var INBOX_STATE_FILE_NAME = "inbox_state.json";
var ADMIN_SPREADSHEET_NAME = "ASSESSMENT_COMET_ADMIN_MASTER";
var LEGACY_SPREADSHEET_NAME = "ASSESSMENT_COMET_DATABASE";

var MAX_DELTA_ENTRIES = 500;
var MAX_PROCESSED_EVENT_IDS = 1000;
var INBOX_TRIGGER_INTERVAL_MINUTES = 1;
var CACHE_CHUNK_SIZE = 80000;
var CACHE_TTL_SECONDS = 1800; // 30 minutos
var MAX_CACHE_CHUNKS = 30;    // Até ~2.4 MB por escopo em CacheService

// Colunas 1-based com formato Texto ("@") para preservar zeros, CNPJs, emails e datas
var SHEET_TEXT_COLS = {
  EMPRESAS: [1, 3, 4, 6],
  USUARIOS: [1, 3, 8, 9, 10],
  AVALIACOES: [1, 2, 3, 5, 6, 15],
  COLABORADORES: [1, 2, 3, 5, 6, 11],
  PACIENTES_CLIENTES: [1, 2, 3, 5, 6, 11],
  CANDIDATOS: [1, 2, 3, 5, 6, 12],
  RESULTADOS_DETALHES: [1, 2, 4, 5],
  LINKS_CONVITE: [1, 2, 10],
  CONTRATOS_FATURAS: [2, 3, 7],
  CONTAS_ISOLADAS: [1, 2, 3, 5, 6, 12]
};

// =========================================================================
// UTILITÁRIOS BÁSICOS COMPATÍVEIS (RHINO / V8)
// =========================================================================

function assignObj_(target) {
  var out = target || {};
  for (var i = 1; i < arguments.length; i++) {
    var src = arguments[i];
    if (!src || typeof src !== "object") continue;
    var keys = Object.keys(src);
    for (var k = 0; k < keys.length; k++) {
      out[keys[k]] = src[keys[k]];
    }
  }
  return out;
}

function normalizeEmail_(raw) {
  return String(raw || "").trim().toLowerCase();
}

function sanitizeId_(raw) {
  var cleaned = String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || "conta";
}

function sanitizeFolderSlug_(raw) {
  var cleaned = String(raw || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (cleaned || "Conta").substring(0, 80);
}

function slugLabel_(raw, maxLen) {
  var str = String(raw || "Conta");
  try {
    str = str.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
  } catch (e) {}
  var cleaned = str.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return (cleaned || "Conta").substring(0, maxLen || 28);
}

function jsonResponse_(obj, statusCode) {
  var out = assignObj_({}, obj);
  if (statusCode && !out.statusCode) out.statusCode = statusCode;
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// =========================================================================
// MENU E INICIALIZAÇÃO MANUAL NO SHEETS
// =========================================================================

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("Assessment COMET")
      .addItem("Inicializar Estrutura Multi-Tenant (v7.0)", "setupCometDatabase")
      .addItem("Processar Fila Inbox Agora", "processAllInboxesBatch")
      .addItem("Ativar Consolidador Automático (1 min)", "setupInboxConsolidatorTrigger_")
      .addItem("Migrar / Sincronizar Todas as Contas", "syncAllTenantsManual")
      .addItem("Criar Backup Completo (JSON + Planilhas)", "runDailyAutoBackup")
      .addToUi();
  } catch (e) {}
}

function setupCometDatabase() {
  var tree = getCometTree_();
  migrateLegacyV5IfNeeded_(tree);
  var ss = getOrCreateSpreadsheet_(tree.adminData, ADMIN_SPREADSHEET_NAME);
  setupDailyBackupTrigger_();
  setupInboxConsolidatorTrigger_();
  return {
    status: "success",
    version: "v7.0",
    folder: ROOT_FOLDER_NAME + "/" + ADMIN_FOLDER_NAME,
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    spreadsheetId: ss.getId()
  };
}

function syncAllTenantsManual() {
  var tree = getCometTree_();
  migrateLegacyV5IfNeeded_(tree);
  var masterDb = loadJsonFile_(tree.adminData, ROOT_FILE_NAME, getCachePrefix_("_admin_master"), true);
  if (!masterDb) return { status: "empty", message: "Banco master vazio." };
  var result = syncAllTenantsFromMaster_(tree, masterDb, true);
  return {
    status: "success",
    totalTenants: result.registry.length,
    masterSpreadsheetUrl: result.masterSpreadsheetUrl
  };
}

// =========================================================================
// RESOLUÇÃO DE ESCOPO MULTI-TENANT (ADMIN / PJ / PF)
// =========================================================================

function parseTenantScope_(params, payload) {
  var raw = (payload && payload.tenantScope && typeof payload.tenantScope === "object")
    ? payload.tenantScope
    : null;

  var role = String((raw && raw.role) || (params && params.tenantRole) || "pessoal").trim().toLowerCase();
  var accountType = String((raw && raw.accountType) || (params && params.accountType) || "").trim().toLowerCase();
  var organizationType = String((raw && raw.organizationType) || (params && params.organizationType) || (payload && payload.organizationType) || "").trim().toLowerCase();
  var tenantKey = String((raw && raw.tenantKey) || (params && params.tenantKey) || "").trim();
  var folderSlug = String((raw && raw.folderSlug) || (params && params.folderSlug) || "").trim();
  var displayName = String((raw && raw.displayName) || (params && params.displayName) || "").trim();
  var companyId = String((raw && raw.companyId) || (params && params.companyId) || "").trim();
  var userEmail = normalizeEmail_((raw && raw.userEmail) || (params && params.userEmail) || "");
  var userId = String((raw && raw.userId) || (params && params.userId) || "").trim();

  if (role === "admin" || tenantKey === "_admin_master") {
    return {
      role: "admin",
      accountType: "admin",
      organizationType: "",
      tenantKey: "_admin_master",
      folderSlug: ADMIN_FOLDER_NAME,
      displayName: displayName || "Administrador Master",
      companyId: "",
      userEmail: userEmail,
      userId: userId
    };
  }

  if (role === "empresa" || accountType === "pj" || organizationType === "profissional") {
    var cid = companyId || sanitizeId_(userEmail || userId || tenantKey);
    var safeCid = sanitizeId_(cid);
    var labelPj = displayName || cid || "Empresa";
    var resolvedOrg = (organizationType === "profissional" || organizationType === "recrutador" || organizationType === "instituicao")
      ? organizationType
      : (folderSlug && folderSlug.indexOf("PROF_") === 0 ? "profissional" : "empresa");
    var prefixPj = resolvedOrg === "profissional" ? "PROF_" : "PJ_";
    return {
      role: "empresa",
      accountType: "pj",
      organizationType: resolvedOrg,
      tenantKey: tenantKey ? sanitizeId_(tenantKey) : ("pj_" + safeCid),
      folderSlug: folderSlug ? sanitizeFolderSlug_(folderSlug) : (prefixPj + slugLabel_(labelPj, 28) + "__" + safeCid.substring(0, 24)),
      displayName: labelPj,
      companyId: companyId || cid,
      userEmail: userEmail,
      userId: userId
    };
  }

  var rawPfId = userEmail || userId || tenantKey || "usuario";
  var safePfId = sanitizeId_(rawPfId);
  var labelPf = displayName || userEmail || userId || "Usuario";
  return {
    role: "pessoal",
    accountType: "pf",
    organizationType: "",
    tenantKey: tenantKey ? sanitizeId_(tenantKey) : ("pf_" + safePfId.substring(0, 48)),
    folderSlug: folderSlug ? sanitizeFolderSlug_(folderSlug) : ("PF_" + slugLabel_(labelPf, 28) + "__" + safePfId.substring(0, 24)),
    displayName: labelPf,
    companyId: "",
    userEmail: userEmail,
    userId: userId
  };
}

function buildPjScope_(companyId, companyName, ownerEmail, userId, organizationType) {
  var safeCid = sanitizeId_(companyId);
  var label = companyName || companyId || "Empresa";
  var resolvedOrg = (organizationType === "profissional" || organizationType === "recrutador" || organizationType === "instituicao")
    ? organizationType
    : "empresa";
  var prefix = resolvedOrg === "profissional" ? "PROF_" : "PJ_";
  return {
    role: "empresa",
    accountType: "pj",
    organizationType: resolvedOrg,
    tenantKey: "pj_" + safeCid,
    folderSlug: prefix + slugLabel_(label, 28) + "__" + safeCid.substring(0, 24),
    displayName: label,
    companyId: companyId,
    userEmail: normalizeEmail_(ownerEmail),
    userId: userId || ""
  };
}

function buildPfScope_(userId, email, name) {
  var emailLow = normalizeEmail_(email);
  var rawId = emailLow || userId || "usuario";
  var safeId = sanitizeId_(rawId);
  var label = name || emailLow || userId || "Usuario";
  return {
    role: "pessoal",
    accountType: "pf",
    organizationType: "",
    tenantKey: "pf_" + safeId.substring(0, 48),
    folderSlug: "PF_" + slugLabel_(label, 28) + "__" + safeId.substring(0, 24),
    displayName: label,
    companyId: "",
    userEmail: emailLow,
    userId: userId || ""
  };
}

// =========================================================================
// REQUISIÇÕES HTTP (DO GET & DO POST)
// =========================================================================

function doGet(e) {
  try {
    var params = e ? (e.parameter || {}) : {};
    var action = String(params.action || "get");

    var auth = validateSecurityToken_(e, null);
    if (!auth.valid) {
      return jsonResponse_({ status: "unauthorized", statusCode: 401, message: auth.error }, 401);
    }

    var scope = parseTenantScope_(params, null);
    var adminOnlyActions = {
      "list_tenants": true,
      "sync_all_tenants": true,
      "SET_API_SECRET": true,
      "auth_status": true,
      "auth_get_user": true,
      "auth_upsert_user": true,
      "auth_bootstrap_admin": true,
      "reset_real_database": true
    };
    if (adminOnlyActions[action] && scope.role !== "admin") {
      return jsonResponse_({ status: "forbidden", statusCode: 403, message: "Ação restrita ao Administrador Master." }, 403);
    }

    var cachePrefix = getCachePrefix_(scope.tenantKey);

    // Fast-path ultraleve para polling incremental de versão (sem tocar Drive/Sheets)
    if (action === "check_version") {
      var fastVer = readFastVersion_(scope.tenantKey);
      if (fastVer) {
        return jsonResponse_(assignObj_({ status: "success", tenantKey: scope.tenantKey, source: "cache" }, fastVer));
      }
    }

    // Fast-path em CacheService para polling rápido sem tocar Drive/Sheets
    if (action === "get" && params.nocache !== "true" && params.nocache !== "1") {
      var fastRaw = getFromChunkedCache_(cachePrefix);
      if (fastRaw) {
        return ContentService.createTextOutput(fastRaw).setMimeType(ContentService.MimeType.JSON);
      }
    }

    var tree = getCometTree_();
    migrateLegacyV5IfNeeded_(tree);

    if (action === "inbox_status") {
      var statusBundle = getScopedFolderBundle_(tree, scope);
      var statusInfo = readInboxStatus_(statusBundle, scope);
      return jsonResponse_(assignObj_({ status: "success", version: "v7.0" }, statusInfo));
    }

    if (action === "list_tenants") {
      var reg = loadTenantRegistry_(tree);
      var masterSs = getOrCreateSpreadsheet_(tree.adminData, ADMIN_SPREADSHEET_NAME);
      return jsonResponse_({
        status: "success",
        tenants: reg,
        masterFolderUrl: tree.root.getUrl(),
        adminFolderUrl: tree.adminData.getUrl(),
        masterSpreadsheetId: masterSs.getId(),
        masterSpreadsheetUrl: masterSs.getUrl(),
        exportXlsxUrl: "https://docs.google.com/spreadsheets/d/" + masterSs.getId() + "/export?format=xlsx"
      });
    }

    var scopedFolders = getScopedFolderBundle_(tree, scope);
    var dataFolder = scopedFolders.data;
    var dataFileName = scope.role === "admin" ? ROOT_FILE_NAME : TENANT_DATA_FILE_NAME;
    var sheetTitle = scope.role === "admin"
      ? ADMIN_SPREADSHEET_NAME
      : ("COMET_Dados_" + sanitizeFolderSlug_(scope.displayName || scope.folderSlug).substring(0, 42));

    if (action === "ping" || action === "test") {
      var ss = getOrCreateSpreadsheet_(dataFolder, sheetTitle);
      setupDailyBackupTrigger_();
      var scriptSecret = PropertiesService.getScriptProperties().getProperty("API_SECRET") || "";
      return jsonResponse_({
        status: "success",
        statusCode: 200,
        hasDatabase: true,
        securedWithToken: Boolean(scriptSecret),
        rootFolder: ROOT_FOLDER_NAME,
        folder: scope.role === "admin"
          ? (ROOT_FOLDER_NAME + "/" + ADMIN_FOLDER_NAME)
          : (ROOT_FOLDER_NAME + "/" + CONTAS_FOLDER_NAME + "/" + scope.folderSlug),
        folderUrl: dataFolder.getUrl(),
        spreadsheetName: ss.getName(),
        spreadsheetUrl: ss.getUrl(),
        spreadsheetId: ss.getId(),
        exportXlsxUrl: "https://docs.google.com/spreadsheets/d/" + ss.getId() + "/export?format=xlsx",
        tenantKey: scope.tenantKey,
        accountType: scope.accountType,
        cacheEnabled: true,
        lockEnabled: true,
        version: "7.0-CometBaaS",
        timestamp: new Date().getTime(),
        message: "Motor Multi-Tenant v7.0 BaaS ativo (" + ss.getName() + ")."
      });
    }

    if (action === "check_version") {
      var curDbVer = loadJsonFile_(dataFolder, dataFileName, cachePrefix, false);
      var verObj = {
        revision: Number(curDbVer && curDbVer.revision) || 0,
        updatedAt: (curDbVer && curDbVer.updatedAt) || ""
      };
      writeFastVersion_(scope.tenantKey, verObj.revision, verObj.updatedAt);
      return jsonResponse_(assignObj_({ status: "success", tenantKey: scope.tenantKey, source: "drive" }, verObj));
    }

    if (action === "get_delta") {
      var sinceRev = Number(params.sinceRevision || 0);
      var deltaRes = readDeltaSince_(dataFolder, dataFileName, cachePrefix, scope.tenantKey, sinceRev);
      return jsonResponse_(deltaRes);
    }

    if (action === "get_kv") {
      var kvAll = loadKvStore_(dataFolder);
      var kvNs = String(params.namespace || "").trim();
      var kvKey = String(params.key || "").trim();
      if (kvNs && kvKey) {
        var nsObj = kvAll[kvNs] || {};
        return jsonResponse_({ status: "success", tenantKey: scope.tenantKey, namespace: kvNs, key: kvKey, value: nsObj.hasOwnProperty(kvKey) ? nsObj[kvKey] : null });
      }
      if (kvNs) {
        return jsonResponse_({ status: "success", tenantKey: scope.tenantKey, namespace: kvNs, entries: kvAll[kvNs] || {} });
      }
      return jsonResponse_({ status: "success", tenantKey: scope.tenantKey, entries: kvAll });
    }

    if (action === "auth_status") {
      var credStore = loadAuthCredentials_(tree);
      var hasAdmin = false;
      var credKeys = Object.keys(credStore);
      for (var ci = 0; ci < credKeys.length; ci++) {
        if (credStore[credKeys[ci]] && credStore[credKeys[ci]].role === "admin") {
          hasAdmin = true;
          break;
        }
      }
      return jsonResponse_({ status: "success", hasAdminCredential: hasAdmin, totalCredentials: credKeys.length });
    }

    if (action === "auth_get_user") {
      var lookupEmail = normalizeEmail_(params.userEmail || "");
      var allCreds = loadAuthCredentials_(tree);
      var foundCred = lookupEmail ? (allCreds[lookupEmail] || null) : null;
      return jsonResponse_({ status: "success", user: foundCred });
    }

    if (action === "list_files") {
      var list = collectFolderFiles_(scopedFolders, dataFileName);
      return jsonResponse_({ status: "success", files: list, tenantKey: scope.tenantKey });
    }

    if (action === "get_file") {
      var targetName = String(params.fileName || dataFileName);
      var isBackupPath = targetName.indexOf("Backups/") === 0;
      var targetFolder = isBackupPath ? scopedFolders.backups : dataFolder;
      var cleanTarget = targetName.replace(/^Backups\\//, "");
      var foundFiles = targetFolder.getFilesByName(cleanTarget);
      if (foundFiles.hasNext()) {
        return ContentService.createTextOutput(foundFiles.next().getBlob().getDataAsString("UTF-8"))
          .setMimeType(ContentService.MimeType.JSON);
      }
      return jsonResponse_({ status: "error", statusCode: 404, message: "Arquivo não encontrado: " + targetName }, 404);
    }

    // action === "get"
    var dbObj = loadJsonFile_(dataFolder, dataFileName, cachePrefix, params.nocache === "true" || params.nocache === "1");

    // Se conta PJ ou PF ainda não tem arquivo próprio mas já existe no Master (ex: convidada/criada pelo Admin), fatia na hora
    if (!dbObj && scope.role !== "admin") {
      var masterRef = loadJsonFile_(tree.adminData, ROOT_FILE_NAME, getCachePrefix_("_admin_master"), false);
      if (masterRef && masterRef.collections) {
        var sliced = sliceMasterForScope_(masterRef, scope);
        var sCol = sliced.collections || {};
        var hasData = (sCol.completedTests && sCol.completedTests.length > 0) ||
                      (sCol.companies && sCol.companies.length > 0) ||
                      (sCol.managedUsers && sCol.managedUsers.length > 0) ||
                      (sCol.contracts && sCol.contracts.length > 0);
        if (hasData) {
          dbObj = sliced;
          upsertJsonFile_(dataFolder, TENANT_DATA_FILE_NAME, JSON.stringify(sliced));
        }
      }
    }

    if (!dbObj) {
      return jsonResponse_({
        status: "empty",
        tenantKey: scope.tenantKey,
        message: "Base isolada ainda vazia na nuvem. Envie o primeiro registro para provisionar sua pasta."
      });
    }

    var serialized = JSON.stringify(dbObj);
    putToChunkedCache_(cachePrefix, serialized);
    return ContentService.createTextOutput(serialized).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return jsonResponse_({ status: "error", statusCode: 500, message: err.toString() }, 500);
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var hasLock = false;

  try {
    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    var payload = JSON.parse(rawBody);
    var action = String(payload.action || "save");

    var auth = validateSecurityToken_(e, payload);
    if (!auth.valid) {
      return jsonResponse_({ status: "unauthorized", statusCode: 401, message: auth.error }, 401);
    }

    var scope = parseTenantScope_(e ? e.parameter : {}, payload);
    var adminOnlyActions = {
      "SET_API_SECRET": true,
      "sync_all_tenants": true,
      "list_tenants": true,
      "auth_status": true,
      "auth_get_user": true,
      "auth_upsert_user": true,
      "auth_bootstrap_admin": true,
      "reset_real_database": true
    };
    if (adminOnlyActions[action] && scope.role !== "admin") {
      return jsonResponse_({
        status: "forbidden",
        statusCode: 403,
        message: "Operação restrita ao Administrador Master."
      }, 403);
    }

    if (action === "ping" || action === "test") {
      return doGet({
        parameter: {
          action: "ping",
          token: payload.token || "",
          tenantRole: scope.role,
          accountType: scope.accountType,
          tenantKey: scope.tenantKey,
          folderSlug: scope.folderSlug,
          displayName: scope.displayName,
          companyId: scope.companyId,
          userEmail: scope.userEmail,
          userId: scope.userId
        }
      });
    }

    if (action === "get" || action === "list_tenants" || action === "check_version" || action === "get_delta" || action === "get_kv" || action === "auth_status" || action === "auth_get_user") {
      return doGet({
        parameter: {
          action: action,
          nocache: payload.nocache ? "1" : "",
          token: payload.token || "",
          sinceRevision: payload.sinceRevision !== undefined ? String(payload.sinceRevision) : "0",
          namespace: payload.namespace ? String(payload.namespace) : "",
          key: payload.key ? String(payload.key) : "",
          tenantRole: scope.role,
          accountType: scope.accountType,
          tenantKey: scope.tenantKey,
          folderSlug: scope.folderSlug,
          displayName: scope.displayName,
          companyId: scope.companyId,
          userEmail: scope.userEmail,
          userId: scope.userId
        }
      });
    }

    if (action === "inbox_status") {
      var stTree = getCometTree_();
      var stBundle = getScopedFolderBundle_(stTree, scope);
      return jsonResponse_(assignObj_({ status: "success", version: "v7.0" }, readInboxStatus_(stBundle, scope)));
    }

    // FAST PATH v7.0: Gravação SEM lock global! Cria arquivo único imutável em Inbox/ (~150ms)
    if (action === "enqueue_inbox") {
      var inTree = getCometTree_();
      var inOrgType = String(payload.organizationType || scope.organizationType || "").trim().toLowerCase();
      var inCompId = String(payload.companyId || scope.companyId || "").trim();
      var inDisplay = String(payload.displayName || scope.displayName || inCompId || "Conta").trim();
      var targetInboxScope = scope;
      if (scope.role === "empresa" || (inCompId && scope.role !== "admin" && scope.role !== "pessoal")) {
        targetInboxScope = buildPjScope_(inCompId || scope.tenantKey, inDisplay, scope.userEmail || "", scope.userId || "", inOrgType || "empresa");
        if (scope.folderSlug) targetInboxScope.folderSlug = sanitizeFolderSlug_(scope.folderSlug);
      }
      var inBundle = getScopedFolderBundle_(inTree, targetInboxScope);
      var evId = String(payload.eventId || ("evt_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000000)));
      var safeEvId = sanitizeId_(evId).substring(0, 64);
      var fileName = "evt_" + new Date().getTime() + "_" + safeEvId + ".json";
      var envelope = {
        eventId: evId,
        version: "v7.0",
        tenantKey: targetInboxScope.tenantKey,
        role: targetInboxScope.role,
        organizationType: targetInboxScope.organizationType || "",
        companyId: targetInboxScope.companyId || "",
        displayName: targetInboxScope.displayName || "",
        operation: String(payload.operation || "upsert_record"),
        collection: String(payload.collection || "completedTests"),
        id: String(payload.id || ""),
        record: payload.record || null,
        createdAt: new Date().toISOString()
      };
      inBundle.inbox.createFile(fileName, JSON.stringify(envelope), MimeType.PLAIN_TEXT);
      ensureInboxTriggerOnce_();
      return jsonResponse_({
        status: "queued_inbox",
        version: "v7.0",
        eventId: evId,
        fileName: fileName,
        tenantKey: targetInboxScope.tenantKey,
        driveFolderPath: inBundle.driveFolderPath,
        folderUrl: inBundle.data.getUrl(),
        message: "Salvo na fila rápida (Inbox) sem espera — será consolidado automaticamente na planilha."
      });
    }

    hasLock = lock.tryLock(15000);
    if (!hasLock) {
      return jsonResponse_({
        status: "busy",
        statusCode: 429,
        message: "Servidor ocupado gravando outra sincronização. Repetindo automaticamente..."
      }, 429);
    }

    if (action === "SET_API_SECRET") {
      var newSecret = String((payload.data && payload.data.newSecret) || payload.newSecret || "").trim();
      if (newSecret) {
        PropertiesService.getScriptProperties().setProperty("API_SECRET", newSecret);
        return jsonResponse_({ status: "success", securedWithToken: true, message: "Chave API_SECRET ativada no script." });
      } else {
        PropertiesService.getScriptProperties().deleteProperty("API_SECRET");
        return jsonResponse_({ status: "success", securedWithToken: false, message: "Chave API_SECRET removida do script." });
      }
    }

    var tree = getCometTree_();
    migrateLegacyV5IfNeeded_(tree);

    if (action === "sync_all_tenants") {
      var masterForSync = (payload.data && payload.data.collections)
        ? payload.data
        : loadJsonFile_(tree.adminData, ROOT_FILE_NAME, getCachePrefix_("_admin_master"), true);

      if (!masterForSync || !masterForSync.collections) {
        return jsonResponse_({ status: "empty", message: "Nenhum dado master encontrado para provisionar contas." });
      }

      var masterSsSync = getOrCreateSpreadsheet_(tree.adminData, ADMIN_SPREADSHEET_NAME);
      upsertJsonFile_(tree.adminData, ROOT_FILE_NAME, JSON.stringify(masterForSync));
      putToChunkedCache_(getCachePrefix_("_admin_master"), JSON.stringify(masterForSync));

      var syncResult = syncAllTenantsFromMaster_(tree, masterForSync, true);
      syncCometDataToSheets_(masterSsSync, masterForSync, null, syncResult.registry);

      return jsonResponse_({
        status: "success",
        tenants: syncResult.registry,
        totalTenants: syncResult.registry.length,
        masterFolderUrl: tree.root.getUrl(),
        masterSpreadsheetUrl: masterSsSync.getUrl(),
        exportXlsxUrl: "https://docs.google.com/spreadsheets/d/" + masterSsSync.getId() + "/export?format=xlsx",
        message: "Estrutura isolada provisionada: " + syncResult.registry.length + " pasta(s) e planilha(s) sincronizada(s)."
      });
    }

    if (action === "sync_tenant") {
      var targetOrgType = String(payload.organizationType || scope.organizationType || "empresa").trim().toLowerCase();
      var targetCompId = String(payload.companyId || scope.companyId || "").trim();
      var targetDisplay = String(payload.displayName || scope.displayName || targetCompId || "Conta").trim();
      var targetScope = (scope.role === "empresa" || targetCompId)
        ? buildPjScope_(targetCompId || scope.tenantKey, targetDisplay, scope.userEmail || "", scope.userId || "", targetOrgType)
        : scope;
      if (payload.folderSlug && String(payload.folderSlug).trim()) {
        targetScope.folderSlug = sanitizeFolderSlug_(String(payload.folderSlug).trim());
      }

      var masterRef = loadJsonFile_(tree.adminData, ROOT_FILE_NAME, getCachePrefix_("_admin_master"), true);
      var targetFolders = getScopedFolderBundle_(tree, targetScope);
      var tenantDbForSync = null;
      if (masterRef && masterRef.collections) {
        tenantDbForSync = sliceMasterForScope_(masterRef, targetScope);
      } else {
        tenantDbForSync = loadJsonFile_(targetFolders.data, TENANT_DATA_FILE_NAME, getCachePrefix_(targetScope.tenantKey), true);
      }
      if (!tenantDbForSync || !tenantDbForSync.collections) {
        tenantDbForSync = emptyDatabaseSnapshot_(targetScope.tenantKey);
      }

      var singleEntry = syncSingleTenantFolderAndSheet_(tree, targetScope, tenantDbForSync, true);
      var regAfter = upsertTenantRegistryEntry_(loadTenantRegistry_(tree), singleEntry);
      saveTenantRegistry_(tree, regAfter);

      return jsonResponse_(assignObj_({
        status: "success",
        message: "Pasta (" + (singleEntry.driveFolderPath || targetScope.folderSlug) + ") e planilha sincronizadas."
      }, singleEntry));
    }

    if (action === "process_inbox_now") {
      if (payload.allTenants && scope.role === "admin") {
        var batchRes = processAllInboxesBatchInternal_(tree);
        return jsonResponse_(assignObj_({ status: "success", version: "v7.0" }, batchRes));
      }
      var pOrgType = String(payload.organizationType || scope.organizationType || "empresa").trim().toLowerCase();
      var pCompId = String(payload.companyId || scope.companyId || "").trim();
      var pDisplay = String(payload.displayName || scope.displayName || pCompId || "Conta").trim();
      var pScope = (scope.role === "empresa" || pCompId)
        ? buildPjScope_(pCompId || scope.tenantKey, pDisplay, scope.userEmail || "", scope.userId || "", pOrgType)
        : scope;
      if (payload.folderSlug && String(payload.folderSlug).trim()) {
        pScope.folderSlug = sanitizeFolderSlug_(String(payload.folderSlug).trim());
      }
      var pResult = processInboxForScope_(tree, pScope, true);
      return jsonResponse_(assignObj_({ status: "success", version: "v7.0" }, pResult));
    }

    var scopedFolders = getScopedFolderBundle_(tree, scope);
    var dataFolder = scopedFolders.data;
    var dataFileName = scope.role === "admin" ? ROOT_FILE_NAME : TENANT_DATA_FILE_NAME;
    var sheetTitle = scope.role === "admin"
      ? ADMIN_SPREADSHEET_NAME
      : ("COMET_Dados_" + sanitizeFolderSlug_(scope.displayName || scope.folderSlug).substring(0, 42));
    var ss = getOrCreateSpreadsheet_(dataFolder, sheetTitle);
    var cachePrefix = getCachePrefix_(scope.tenantKey);

    if (action === "save") {
      var rawIncoming = payload.data || payload;
      var incomingDb = scope.role === "admin" ? rawIncoming : sliceMasterForScope_(rawIncoming, scope);
      var currentDb = loadJsonFile_(dataFolder, dataFileName, cachePrefix, true);
      var currentRev = Number(currentDb && currentDb.revision) || 0;
      var incomingBaseRev = Number(rawIncoming && rawIncoming.baseRevision) || 0;

      if (currentDb && currentRev > 0 && incomingBaseRev > 0 && incomingBaseRev < currentRev && !payload.forceOverwrite) {
        return jsonResponse_({
          status: "conflict",
          statusCode: 409,
          serverRevision: currentRev,
          serverData: currentDb,
          message: "Revisão mais recente na nuvem (rev " + currentRev + "). Mesclando antes de gravar."
        }, 409);
      }

      var nextRev = currentRev + 1;
      var nowIso = new Date().toISOString();
      var toPersist = assignObj_({}, incomingDb, {
        revision: nextRev,
        updatedAt: nowIso,
        serverSavedAt: nowIso,
        tenantKey: scope.tenantKey
      });
      delete toPersist.baseRevision;

      var serializedDb = JSON.stringify(toPersist);
      upsertJsonFile_(dataFolder, dataFileName, serializedDb);
      putToChunkedCache_(cachePrefix, serializedDb);

      var registryList = null;
      if (scope.role === "admin") {
        // Admin Master grava no _Admin_Master e propaga alterações para as pastas/planilhas PJ e PF
        var masterSyncRes = syncAllTenantsFromMaster_(tree, toPersist, false);
        registryList = masterSyncRes.registry;
        syncCometDataToSheets_(ss, toPersist, currentDb, registryList);
      } else {
        // Conta PJ ou PF grava primeiro sua própria planilha isolada e mescla com segurança no Master
        syncCometDataToSheets_(ss, toPersist, currentDb, null, scope);
        mergeTenantIntoMasterAndLinkedCompany_(tree, scope, toPersist, ss, dataFolder, scopedFolders.driveFolderPath);
      }

      setupDailyBackupTrigger_();

      return jsonResponse_({
        status: "success",
        revision: nextRev,
        updatedAt: nowIso,
        tenantKey: scope.tenantKey,
        driveFolderPath: scopedFolders.driveFolderPath || "",
        folderUrl: dataFolder.getUrl(),
        spreadsheetUrl: ss.getUrl(),
        spreadsheetName: ss.getName(),
        spreadsheetId: ss.getId(),
        tenantsCount: registryList ? registryList.length : undefined,
        message: scope.role === "admin"
          ? ("Banco Master + " + (registryList ? registryList.length : 0) + " contas sincronizadas (Rev #" + nextRev + ").")
          : ("Dados salvos na pasta isolada " + (scopedFolders.driveFolderPath || scope.folderSlug) + " (Rev #" + nextRev + ").")
      });
    }

    if (action === "create_checkpoint") {
      var currentRoot = loadJsonFile_(dataFolder, dataFileName, cachePrefix, true) || payload.data || {};
      var ckName = String(payload.name || ("Checkpoint-" + Utilities.formatDate(new Date(), "America/Sao_Paulo", "yyyy-MM-dd_HH-mm-ss") + ".json"));
      if (ckName.indexOf(".json") === -1) ckName += ".json";
      scopedFolders.backups.createFile(ckName, JSON.stringify(currentRoot, null, 2), MimeType.PLAIN_TEXT);
      var sheetBackupInfo = createSpreadsheetBackupCopy_(ss, scopedFolders);
      return jsonResponse_({
        status: "success",
        fileName: "Backups/" + ckName,
        spreadsheetBackupName: sheetBackupInfo ? sheetBackupInfo.name : null,
        spreadsheetBackupUrl: sheetBackupInfo ? sheetBackupInfo.url : null,
        message: "Checkpoint JSON e cópia da Planilha salvos em Backups."
      });
    }

    if (action === "backup_spreadsheet") {
      var incomingData = payload.data || loadJsonFile_(dataFolder, dataFileName, cachePrefix, true);
      if (incomingData) {
        var filteredBackupData = scope.role === "admin" ? incomingData : sliceMasterForScope_(incomingData, scope);
        syncCometDataToSheets_(ss, filteredBackupData, null, null);
      }
      var copyInfo = createSpreadsheetBackupCopy_(ss, scopedFolders);
      return jsonResponse_({
        status: "success",
        spreadsheetBackupName: copyInfo ? copyInfo.name : null,
        spreadsheetBackupUrl: copyInfo ? copyInfo.url : null,
        message: copyInfo
          ? "Backup da Planilha criado em Backups/Planilhas (" + copyInfo.name + ")."
          : "Não foi possível criar cópia da Planilha."
      });
    }

    if (action === "set_as_root") {
      var srcName = String(payload.fileName || "");
      var isBackup = srcName.indexOf("Backups/") === 0;
      var cleanSrcName = srcName.replace(/^Backups\\//, "");
      var searchFolder = isBackup ? scopedFolders.backups : dataFolder;
      var srcFiles = searchFolder.getFilesByName(cleanSrcName);
      if (!srcFiles.hasNext()) {
        return jsonResponse_({ status: "error", statusCode: 404, message: "Checkpoint não encontrado: " + srcName }, 404);
      }
      var parsed = JSON.parse(srcFiles.next().getBlob().getDataAsString("UTF-8"));
      if (scope.role !== "admin") {
        parsed = sliceMasterForScope_(parsed, scope);
      }
      parsed.revision = (Number(parsed.revision) || 0) + 1;
      parsed.updatedAt = new Date().toISOString();
      var compact = JSON.stringify(parsed);
      upsertJsonFile_(dataFolder, dataFileName, compact);
      putToChunkedCache_(cachePrefix, compact);
      syncCometDataToSheets_(ss, parsed, null, null, scope);
      if (scope.role !== "admin") {
        mergeTenantIntoMasterAndLinkedCompany_(tree, scope, parsed, ss, dataFolder, scopedFolders.driveFolderPath);
      }
      return jsonResponse_({
        status: "success",
        data: parsed,
        revision: parsed.revision,
        message: "Checkpoint restaurado (Revisão #" + parsed.revision + ")."
      });
    }

    if (action === "auth_bootstrap_admin") {
      var bootCreds = loadAuthCredentials_(tree);
      var existsAdmin = false;
      var bootKeys = Object.keys(bootCreds);
      for (var bi = 0; bi < bootKeys.length; bi++) {
        if (bootCreds[bootKeys[bi]] && bootCreds[bootKeys[bi]].role === "admin") {
          existsAdmin = true;
          break;
        }
      }
      if (existsAdmin) {
        return jsonResponse_({ status: "conflict", statusCode: 409, message: "Administrador Master já configurado." }, 409);
      }
      var bootEmail = normalizeEmail_(payload.email || "");
      if (!bootEmail || !payload.passwordHash || !payload.passwordSalt) {
        return jsonResponse_({ status: "error", statusCode: 400, message: "Dados de configuração inicial incompletos." }, 400);
      }
      bootCreds[bootEmail] = {
        userId: payload.userId || ("usr_admin_" + new Date().getTime()),
        email: bootEmail,
        name: String(payload.name || "Administrador Master"),
        role: "admin",
        status: "ativo",
        passwordHash: String(payload.passwordHash),
        passwordSalt: String(payload.passwordSalt),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      saveAuthCredentials_(tree, bootCreds);
      return jsonResponse_({ status: "success", email: bootEmail, message: "Administrador Master configurado com sucesso." });
    }

    if (action === "auth_upsert_user") {
      var upEmail = normalizeEmail_(payload.email || (payload.record && payload.record.email) || "");
      if (!upEmail || !payload.record) {
        return jsonResponse_({ status: "error", statusCode: 400, message: "E-mail ou registro de credencial ausente." }, 400);
      }
      var curCreds = loadAuthCredentials_(tree);
      curCreds[upEmail] = assignObj_({}, curCreds[upEmail] || {}, payload.record, {
        email: upEmail,
        updatedAt: new Date().toISOString()
      });
      saveAuthCredentials_(tree, curCreds);
      return jsonResponse_({ status: "success", email: upEmail });
    }

    if (action === "upsert_record" || action === "delete_record") {
      var colName = String(payload.collection || "").trim();
      var recId = String(payload.id || "").trim();
      if (!colName || !recId) {
        return jsonResponse_({ status: "error", statusCode: 400, message: "Coleção e ID são obrigatórios." }, 400);
      }
      var allowedCols = {
        companies: "array",
        completedTests: "array",
        managedUsers: "array",
        releaseRules: "array",
        leadPackages: "array",
        companyPlans: "array",
        inviteLinks: "array",
        contracts: "array",
        invoices: "array",
        companyLedgers: "map",
        userEntitlements: "map",
        platformSettings: "object"
      };
      if (!allowedCols[colName]) {
        return jsonResponse_({ status: "error", statusCode: 400, message: "Coleção inválida: " + colName }, 400);
      }
      var recDb = loadJsonFile_(dataFolder, dataFileName, cachePrefix, true) || emptyDatabaseSnapshot_(scope.tenantKey);
      if (!recDb.collections) recDb.collections = emptyDatabaseSnapshot_(scope.tenantKey).collections;

      if (allowedCols[colName] === "array") {
        var arr = Array.isArray(recDb.collections[colName]) ? recDb.collections[colName] : [];
        var matchIdx = -1;
        for (var ri = 0; ri < arr.length; ri++) {
          var item = arr[ri] || {};
          if (String(item.id || item.testId || "") === recId) {
            matchIdx = ri;
            break;
          }
        }
        if (action === "delete_record") {
          if (matchIdx >= 0) arr.splice(matchIdx, 1);
        } else {
          if (matchIdx >= 0) arr[matchIdx] = payload.record;
          else arr.push(payload.record);
        }
        recDb.collections[colName] = arr;
      } else if (allowedCols[colName] === "map") {
        var mp = (recDb.collections[colName] && typeof recDb.collections[colName] === "object") ? recDb.collections[colName] : {};
        if (action === "delete_record") delete mp[recId];
        else mp[recId] = payload.record;
        recDb.collections[colName] = mp;
      } else if (allowedCols[colName] === "object" && action === "upsert_record") {
        recDb.collections[colName] = payload.record;
      }

      var recRev = (Number(recDb.revision) || 0) + 1;
      var recNow = new Date().toISOString();
      recDb.revision = recRev;
      recDb.updatedAt = recNow;
      recDb.serverSavedAt = recNow;
      recDb.tenantKey = scope.tenantKey;

      var recSerialized = JSON.stringify(recDb);
      upsertJsonFile_(dataFolder, dataFileName, recSerialized);
      putToChunkedCache_(cachePrefix, recSerialized);
      writeFastVersion_(scope.tenantKey, recRev, recNow);
      appendDeltaEntry_(dataFolder, scope.tenantKey, {
        revision: recRev,
        collection: colName,
        op: action === "delete_record" ? "delete" : "upsert",
        id: recId,
        record: action === "delete_record" ? null : payload.record,
        updatedAt: recNow
      });

      if (payload.syncSheets !== false) {
        syncCometDataToSheets_(ss, recDb, null, null, scope);
      }
      if (scope.role !== "admin") {
        mergeTenantIntoMasterAndLinkedCompany_(tree, scope, recDb, ss, dataFolder, scopedFolders.driveFolderPath);
      }

      return jsonResponse_({
        status: "success",
        revision: recRev,
        updatedAt: recNow,
        tenantKey: scope.tenantKey,
        collection: colName,
        id: recId
      });
    }

    if (action === "save_kv" || action === "delete_kv") {
      var kvNamespace = String(payload.namespace || "").trim();
      var kvKeySave = String(payload.key || "").trim();
      if (!kvNamespace || !kvKeySave) {
        return jsonResponse_({ status: "error", statusCode: 400, message: "Namespace e chave são obrigatórios." }, 400);
      }
      var curKv = loadKvStore_(dataFolder);
      if (!curKv[kvNamespace]) curKv[kvNamespace] = {};
      if (action === "delete_kv") {
        delete curKv[kvNamespace][kvKeySave];
      } else {
        curKv[kvNamespace][kvKeySave] = payload.value;
      }
      saveKvStore_(dataFolder, curKv);

      var kvDb = loadJsonFile_(dataFolder, dataFileName, cachePrefix, true) || emptyDatabaseSnapshot_(scope.tenantKey);
      var kvRev = (Number(kvDb.revision) || 0) + 1;
      var kvNow = new Date().toISOString();
      kvDb.revision = kvRev;
      kvDb.updatedAt = kvNow;
      var kvSer = JSON.stringify(kvDb);
      upsertJsonFile_(dataFolder, dataFileName, kvSer);
      putToChunkedCache_(cachePrefix, kvSer);
      writeFastVersion_(scope.tenantKey, kvRev, kvNow);
      appendDeltaEntry_(dataFolder, scope.tenantKey, {
        revision: kvRev,
        collection: "kv:" + kvNamespace,
        op: action === "delete_kv" ? "delete" : "upsert",
        id: kvKeySave,
        record: action === "delete_kv" ? null : payload.value,
        updatedAt: kvNow
      });
      return jsonResponse_({ status: "success", revision: kvRev, updatedAt: kvNow, namespace: kvNamespace, key: kvKeySave });
    }

    if (action === "reset_real_database") {
      var fresh = emptyDatabaseSnapshot_("_admin_master");
      fresh.revision = 1;
      var freshNow = new Date().toISOString();
      fresh.updatedAt = freshNow;
      fresh.serverSavedAt = freshNow;
      var freshSer = JSON.stringify(fresh);
      upsertJsonFile_(tree.adminData, ROOT_FILE_NAME, freshSer);
      putToChunkedCache_(getCachePrefix_("_admin_master"), freshSer);
      writeFastVersion_("_admin_master", 1, freshNow);
      upsertJsonFile_(tree.adminData, DELTA_LOG_FILE_NAME, JSON.stringify({ tenantKey: "_admin_master", entries: [] }));
      syncCometDataToSheets_(ss, fresh, null, []);
      return jsonResponse_({ status: "success", revision: 1, updatedAt: freshNow, message: "Base real zerada com sucesso (credenciais preservadas)." });
    }

    return jsonResponse_({ status: "error", statusCode: 400, message: "Ação desconhecida: " + action }, 400);
  } catch (err) {
    return jsonResponse_({ status: "error", statusCode: 500, message: err.toString() }, 500);
  } finally {
    if (hasLock) {
      try { lock.releaseLock(); } catch (e) {}
    }
  }
}

function emptyDatabaseSnapshot_(tenantKey) {
  return {
    schemaVersion: 2,
    app: "ASSESSMENT_COMET",
    revision: 0,
    updatedAt: new Date().toISOString(),
    tenantKey: tenantKey || "_admin_master",
    collections: {
      companies: [],
      completedTests: [],
      managedUsers: [],
      platformSettings: {},
      releaseRules: [],
      leadPackages: [],
      companyPlans: [],
      companyLedgers: {},
      inviteLinks: [],
      userEntitlements: {},
      contracts: [],
      invoices: []
    }
  };
}

function writeFastVersion_(tenantKey, revision, updatedAt) {
  try {
    CacheService.getScriptCache().put(
      "comet_ver_" + sanitizeId_(tenantKey || "_admin_master"),
      JSON.stringify({ revision: Number(revision) || 0, updatedAt: String(updatedAt || "") }),
      CACHE_TTL_SECONDS
    );
  } catch (e) {}
}

function readFastVersion_(tenantKey) {
  try {
    var raw = CacheService.getScriptCache().get("comet_ver_" + sanitizeId_(tenantKey || "_admin_master"));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function appendDeltaEntry_(folder, tenantKey, entry) {
  try {
    var existing = loadJsonFile_(folder, DELTA_LOG_FILE_NAME, null, true) || { tenantKey: tenantKey, entries: [] };
    if (!Array.isArray(existing.entries)) existing.entries = [];
    existing.entries.push(entry);
    if (existing.entries.length > MAX_DELTA_ENTRIES) {
      existing.entries = existing.entries.slice(existing.entries.length - MAX_DELTA_ENTRIES);
    }
    existing.tenantKey = tenantKey;
    upsertJsonFile_(folder, DELTA_LOG_FILE_NAME, JSON.stringify(existing));
  } catch (e) {}
}

function readDeltaSince_(folder, dataFileName, cachePrefix, tenantKey, sinceRev) {
  var db = loadJsonFile_(folder, dataFileName, cachePrefix, false);
  var currentRev = Number(db && db.revision) || 0;
  var updatedAt = (db && db.updatedAt) || "";
  if (currentRev <= sinceRev) {
    return { status: "success", tenantKey: tenantKey, revision: currentRev, updatedAt: updatedAt, changes: [], fullResyncRequired: false };
  }
  var log = loadJsonFile_(folder, DELTA_LOG_FILE_NAME, null, true);
  if (!log || !Array.isArray(log.entries) || log.entries.length === 0) {
    return { status: "success", tenantKey: tenantKey, revision: currentRev, updatedAt: updatedAt, changes: [], fullResyncRequired: true, snapshot: db };
  }
  var oldestRev = Number(log.entries[0].revision) || 0;
  if (sinceRev < oldestRev - 1) {
    return { status: "success", tenantKey: tenantKey, revision: currentRev, updatedAt: updatedAt, changes: [], fullResyncRequired: true, snapshot: db };
  }
  var changes = [];
  for (var di = 0; di < log.entries.length; di++) {
    if (Number(log.entries[di].revision) > sinceRev) {
      changes.push(log.entries[di]);
    }
  }
  return { status: "success", tenantKey: tenantKey, revision: currentRev, updatedAt: updatedAt, changes: changes, fullResyncRequired: false };
}

function loadKvStore_(folder) {
  try {
    var kv = loadJsonFile_(folder, KV_STORE_FILE_NAME, null, true);
    return (kv && typeof kv === "object") ? kv : {};
  } catch (e) {
    return {};
  }
}

function saveKvStore_(folder, kvObj) {
  upsertJsonFile_(folder, KV_STORE_FILE_NAME, JSON.stringify(kvObj || {}));
}

function loadAuthCredentials_(tree) {
  try {
    var creds = loadJsonFile_(tree.adminData, AUTH_CREDENTIALS_FILE_NAME, null, true);
    return (creds && typeof creds === "object") ? creds : {};
  } catch (e) {
    return {};
  }
}

function saveAuthCredentials_(tree, credsObj) {
  upsertJsonFile_(tree.adminData, AUTH_CREDENTIALS_FILE_NAME, JSON.stringify(credsObj || {}));
}

// =========================================================================
// ÁRVORE DE PASTAS MULTI-TENANT & MIGRAÇÃO AUTOMÁTICA v5 -> v6
// =========================================================================

function constantTimeEqual_(a, b) {
  var sa = String(a || "");
  var sb = String(b || "");
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function validateSecurityToken_(e, payload) {
  var secret = PropertiesService.getScriptProperties().getProperty("API_SECRET");
  if (!secret || String(secret).trim() === "") return { valid: true };
  var reqToken = "";
  if (payload && (payload.token || payload.apiToken)) {
    reqToken = String(payload.token || payload.apiToken);
  } else if (e && e.parameter && (e.parameter.token || e.parameter.apiToken)) {
    reqToken = String(e.parameter.token || e.parameter.apiToken);
  }
  if (!constantTimeEqual_(reqToken.trim(), String(secret).trim())) {
    return { valid: false, error: "Token de segurança inválido ou ausente (API_SECRET)." };
  }
  return { valid: true };
}

function getOrCreateSubfolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parent.createFolder(name);
}

function findExistingLegacyTenantFolder_(legacyContasFolder, scope) {
  if (!legacyContasFolder) return null;
  try {
    var byExact = legacyContasFolder.getFoldersByName(scope.folderSlug);
    if (byExact.hasNext()) return byExact.next();
    if (scope.companyId) {
      var suffix = "__" + sanitizeId_(scope.companyId).substring(0, 24);
      var allIt = legacyContasFolder.getFolders();
      while (allIt.hasNext()) {
        var f = allIt.next();
        var nm = f.getName();
        if (nm.indexOf(suffix) !== -1 && nm.indexOf(suffix) === nm.length - suffix.length) {
          return f;
        }
      }
    }
  } catch (e) {}
  return null;
}

function getCometTree_() {
  var root = getOrCreateSubfolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
  var adminData = getOrCreateSubfolder_(root, ADMIN_FOLDER_NAME);
  var adminBackups = getOrCreateSubfolder_(adminData, BACKUP_FOLDER_NAME);
  var adminSheetBackups = getOrCreateSubfolder_(adminBackups, SPREADSHEET_BACKUP_FOLDER_NAME);
  var clientes = getOrCreateSubfolder_(root, CLIENTES_FOLDER_NAME);
  var clientesEmpresas = getOrCreateSubfolder_(clientes, EMPRESAS_SUBFOLDER_NAME);
  var clientesProfissionais = getOrCreateSubfolder_(clientes, PROFISSIONAIS_SUBFOLDER_NAME);
  var clientesPessoas = getOrCreateSubfolder_(clientes, PESSOAS_SUBFOLDER_NAME);
  var legacyContas = null;
  var contasIt = root.getFoldersByName(CONTAS_FOLDER_NAME);
  if (contasIt.hasNext()) {
    legacyContas = contasIt.next();
  }
  return {
    root: root,
    adminData: adminData,
    adminBackups: adminBackups,
    adminSheetBackups: adminSheetBackups,
    clientes: clientes,
    clientesEmpresas: clientesEmpresas,
    clientesProfissionais: clientesProfissionais,
    clientesPessoas: clientesPessoas,
    contas: legacyContas
  };
}

function getScopedFolderBundle_(tree, scope) {
  if (!scope || scope.role === "admin") {
    var adminInbox = getOrCreateSubfolder_(tree.adminData, INBOX_FOLDER_NAME);
    var adminProcessed = getOrCreateSubfolder_(tree.adminData, INBOX_PROCESSED_FOLDER_NAME);
    return {
      data: tree.adminData,
      backups: tree.adminBackups,
      spreadsheetBackups: tree.adminSheetBackups,
      inbox: adminInbox,
      inboxProcessed: adminProcessed,
      categoryName: ADMIN_FOLDER_NAME,
      driveFolderPath: ROOT_FOLDER_NAME + "/" + ADMIN_FOLDER_NAME
    };
  }

  // Compatibilidade: se a conta já possuía pasta legada em Contas/, reutiliza sem perder histórico
  var legacyFolder = findExistingLegacyTenantFolder_(tree.contas, scope);
  var categoryName = PESSOAS_SUBFOLDER_NAME;
  var parentFolder = tree.clientesPessoas;
  if (scope.role === "empresa" || scope.accountType === "pj") {
    if (scope.organizationType === "profissional") {
      categoryName = PROFISSIONAIS_SUBFOLDER_NAME;
      parentFolder = tree.clientesProfissionais;
    } else {
      categoryName = EMPRESAS_SUBFOLDER_NAME;
      parentFolder = tree.clientesEmpresas;
    }
  }

  var tenantFolder = legacyFolder || getOrCreateSubfolder_(parentFolder, scope.folderSlug);
  var driveFolderPath = legacyFolder
    ? (ROOT_FOLDER_NAME + "/" + CONTAS_FOLDER_NAME + "/" + legacyFolder.getName())
    : (ROOT_FOLDER_NAME + "/" + CLIENTES_FOLDER_NAME + "/" + categoryName + "/" + tenantFolder.getName());
  var tenantBackups = getOrCreateSubfolder_(tenantFolder, BACKUP_FOLDER_NAME);
  var tenantSheetBackups = getOrCreateSubfolder_(tenantBackups, SPREADSHEET_BACKUP_FOLDER_NAME);
  var tenantInbox = getOrCreateSubfolder_(tenantFolder, INBOX_FOLDER_NAME);
  var tenantProcessed = getOrCreateSubfolder_(tenantFolder, INBOX_PROCESSED_FOLDER_NAME);
  return {
    data: tenantFolder,
    backups: tenantBackups,
    spreadsheetBackups: tenantSheetBackups,
    inbox: tenantInbox,
    inboxProcessed: tenantProcessed,
    categoryName: categoryName,
    driveFolderPath: driveFolderPath
  };
}

function migrateLegacyV5IfNeeded_(tree) {
  try {
    if (tree.adminData.getFilesByName(ROOT_FILE_NAME).hasNext()) return;
    var legacyFolders = tree.root.getFoldersByName(LEGACY_DATA_FOLDER_NAME);
    if (!legacyFolders.hasNext()) return;
    var legacyFolder = legacyFolders.next();
    var legacyFiles = legacyFolder.getFilesByName(ROOT_FILE_NAME);
    if (!legacyFiles.hasNext()) return;
    var raw = legacyFiles.next().getBlob().getDataAsString("UTF-8");
    if (!raw) return;
    upsertJsonFile_(tree.adminData, ROOT_FILE_NAME, raw);
    putToChunkedCache_(getCachePrefix_("_admin_master"), raw);
  } catch (e) {}
}

function getOrCreateSpreadsheet_(dataFolder, spreadsheetName) {
  var name = spreadsheetName || ADMIN_SPREADSHEET_NAME;
  var files = dataFolder.getFilesByName(name);
  if (files.hasNext()) {
    return SpreadsheetApp.openById(files.next().getId());
  }
  // Compatibilidade se o admin já possuía ASSESSMENT_COMET_DATABASE na pasta legada
  if (name === ADMIN_SPREADSHEET_NAME) {
    var legacyCheck = dataFolder.getFilesByName(LEGACY_SPREADSHEET_NAME);
    if (legacyCheck.hasNext()) {
      return SpreadsheetApp.openById(legacyCheck.next().getId());
    }
  }
  var ss = SpreadsheetApp.create(name);
  var file = DriveApp.getFileById(ss.getId());
  dataFolder.addFile(file);
  try {
    DriveApp.getRootFolder().removeFile(file);
  } catch (e) {}
  return ss;
}

function createSpreadsheetBackupCopy_(ss, folders) {
  try {
    var ssFile = DriveApp.getFileById(ss.getId());
    var stamp = Utilities.formatDate(new Date(), "America/Sao_Paulo", "yyyy-MM-dd_HH-mm-ss");
    var copyName = "Backup-Planilha-" + stamp;
    var copied = ssFile.makeCopy(copyName, folders.spreadsheetBackups);
    return {
      id: copied.getId(),
      name: copied.getName(),
      url: copied.getUrl()
    };
  } catch (e) {
    return null;
  }
}

function collectFolderFiles_(scopedFolders, mainFileName) {
  var list = [];
  var files = scopedFolders.data.getFiles();
  while (files.hasNext()) {
    var f = files.next();
    var name = f.getName();
    list.push({
      id: f.getId(),
      name: name,
      isRoot: name === mainFileName,
      size: f.getSize(),
      lastUpdated: f.getLastUpdated().getTime(),
      url: f.getUrl(),
      kind: name.indexOf(".json") !== -1 ? "json" : "sheet"
    });
  }
  var backupFiles = scopedFolders.backups.getFiles();
  while (backupFiles.hasNext()) {
    var bf = backupFiles.next();
    list.push({
      id: bf.getId(),
      name: "Backups/" + bf.getName(),
      isRoot: false,
      size: bf.getSize(),
      lastUpdated: bf.getLastUpdated().getTime(),
      url: bf.getUrl(),
      kind: "json"
    });
  }
  var sheetBackups = scopedFolders.spreadsheetBackups.getFiles();
  while (sheetBackups.hasNext()) {
    var sf = sheetBackups.next();
    list.push({
      id: sf.getId(),
      name: "Backups/Planilhas/" + sf.getName(),
      isRoot: false,
      size: sf.getSize(),
      lastUpdated: sf.getLastUpdated().getTime(),
      url: sf.getUrl(),
      kind: "sheet"
    });
  }
  list.sort(function(a, b) { return b.lastUpdated - a.lastUpdated; });
  return list;
}

function loadJsonFile_(folder, fileName, cachePrefix, skipCache) {
  if (!skipCache && cachePrefix) {
    var cached = getFromChunkedCache_(cachePrefix);
    if (cached) {
      try { return JSON.parse(cached); } catch (e) {}
    }
  }
  var files = folder.getFilesByName(fileName);
  if (!files.hasNext()) return null;
  var raw = files.next().getBlob().getDataAsString("UTF-8");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function upsertJsonFile_(folder, fileName, content) {
  var files = folder.getFilesByName(fileName);
  if (files.hasNext()) {
    var f = files.next();
    f.setContent(content);
    return f;
  }
  return folder.createFile(fileName, content, MimeType.PLAIN_TEXT);
}

// =========================================================================
// PARTICIONAMENTO, ISOLAMENTO E MESCLAGEM SEGURA (TENANT <-> MASTER)
// =========================================================================

function recordBelongsToPf_(t, userId, emailLow) {
  if (userId && t.participantId && t.participantId === userId) return true;
  if (emailLow && t.participantEmail && normalizeEmail_(t.participantEmail) === emailLow) return true;
  return false;
}

function sliceMasterForScope_(masterDb, scope) {
  if (!masterDb || !masterDb.collections || !scope || scope.role === "admin") return masterDb;
  var col = masterDb.collections || {};
  var companies = Array.isArray(col.companies) ? col.companies : [];
  var users = Array.isArray(col.managedUsers) ? col.managedUsers : [];
  var tests = Array.isArray(col.completedTests) ? col.completedTests : [];
  var links = Array.isArray(col.inviteLinks) ? col.inviteLinks : [];
  var contracts = Array.isArray(col.contracts) ? col.contracts : [];
  var invoices = Array.isArray(col.invoices) ? col.invoices : [];
  var ledgers = col.companyLedgers && typeof col.companyLedgers === "object" ? col.companyLedgers : {};
  var entObj = col.userEntitlements && typeof col.userEntitlements === "object" ? col.userEntitlements : {};

  if (scope.role === "empresa") {
    var cid = scope.companyId || "";
    var emailLowPj = normalizeEmail_(scope.userEmail);
    var compUsers = users.filter(function(u) {
      return (cid && u.companyId === cid) || (scope.userId && u.id === scope.userId) || (emailLowPj && normalizeEmail_(u.email) === emailLowPj);
    });
    var allowedKeys = {};
    compUsers.forEach(function(u) {
      if (u.email) allowedKeys["email:" + normalizeEmail_(u.email)] = true;
      if (u.id) allowedKeys["id:" + u.id] = true;
    });
    if (emailLowPj) allowedKeys["email:" + emailLowPj] = true;
    if (scope.userId) allowedKeys["id:" + scope.userId] = true;

    var pjEnts = {};
    Object.keys(entObj).forEach(function(k) {
      if (allowedKeys[k.toLowerCase()] || allowedKeys[k]) pjEnts[k] = entObj[k];
    });
    var pjLedgers = {};
    if (cid && ledgers[cid]) pjLedgers[cid] = ledgers[cid];

    return assignObj_({}, masterDb, {
      collections: {
        companies: cid ? companies.filter(function(c) { return c.id === cid; }) : [],
        completedTests: cid ? tests.filter(function(t) { return t.companyId === cid; }) : [],
        managedUsers: compUsers,
        platformSettings: col.platformSettings || {},
        releaseRules: col.releaseRules || [],
        leadPackages: col.leadPackages || [],
        companyPlans: col.companyPlans || [],
        companyLedgers: pjLedgers,
        inviteLinks: cid ? links.filter(function(lk) { return lk.companyId === cid; }) : [],
        userEntitlements: pjEnts,
        contracts: contracts.filter(function(ct) {
          return (cid && ct.clientId === cid) || (scope.userId && ct.clientId === scope.userId) || (emailLowPj && normalizeEmail_(ct.clientEmail) === emailLowPj);
        }),
        invoices: invoices.filter(function(inv) {
          return (cid && inv.clientId === cid) || (scope.userId && inv.clientId === scope.userId) || (emailLowPj && normalizeEmail_(inv.clientEmail) === emailLowPj);
        })
      }
    });
  }

  // Perfil Pessoal (PF)
  var emailLow = normalizeEmail_(scope.userEmail);
  var myKeys = {};
  if (emailLow) myKeys["email:" + emailLow] = true;
  if (scope.userId) myKeys["id:" + scope.userId] = true;
  var pfEnts = {};
  Object.keys(entObj).forEach(function(k) {
    if (myKeys[k.toLowerCase()] || myKeys[k]) pfEnts[k] = entObj[k];
  });

  return assignObj_({}, masterDb, {
    collections: {
      companies: [],
      completedTests: tests.filter(function(t) { return recordBelongsToPf_(t, scope.userId, emailLow); }),
      managedUsers: users.filter(function(u) { return (scope.userId && u.id === scope.userId) || (emailLow && normalizeEmail_(u.email) === emailLow); }),
      platformSettings: col.platformSettings || {},
      releaseRules: col.releaseRules || [],
      leadPackages: col.leadPackages || [],
      companyPlans: col.companyPlans || [],
      companyLedgers: {},
      inviteLinks: [],
      userEntitlements: pfEnts,
      contracts: contracts.filter(function(ct) { return (scope.userId && ct.clientId === scope.userId) || (emailLow && normalizeEmail_(ct.clientEmail) === emailLow); }),
      invoices: invoices.filter(function(inv) { return (scope.userId && inv.clientId === scope.userId) || (emailLow && normalizeEmail_(inv.clientEmail) === emailLow); })
    }
  });
}

function mergeArrayById_(baseArr, incomingArr) {
  var map = {};
  var order = [];
  var i, item;
  var b = Array.isArray(baseArr) ? baseArr : [];
  var inc = Array.isArray(incomingArr) ? incomingArr : [];
  for (i = 0; i < b.length; i++) {
    item = b[i];
    if (item && item.id) {
      map[item.id] = item;
      order.push(item.id);
    }
  }
  for (i = 0; i < inc.length; i++) {
    item = inc[i];
    if (item && item.id) {
      if (!map[item.id]) order.push(item.id);
      map[item.id] = item;
    }
  }
  var res = [];
  for (i = 0; i < order.length; i++) {
    res.push(map[order[i]]);
  }
  return res;
}

function partitionMasterToTenantScopes_(masterDb) {
  var col = (masterDb && masterDb.collections) ? masterDb.collections : {};
  var companies = Array.isArray(col.companies) ? col.companies : [];
  var users = Array.isArray(col.managedUsers) ? col.managedUsers : [];
  var tests = Array.isArray(col.completedTests) ? col.completedTests : [];
  var entObj = col.userEntitlements && typeof col.userEntitlements === "object" ? col.userEntitlements : {};

  var scopes = [];
  var handledCompanyIds = {};

  for (var i = 0; i < companies.length; i++) {
    var comp = companies[i];
    if (!comp || !comp.id) continue;
    handledCompanyIds[comp.id] = true;
    var mgr = null;
    for (var u = 0; u < users.length; u++) {
      if (users[u].role === "empresa" && users[u].companyId === comp.id) {
        mgr = users[u];
        break;
      }
    }
    scopes.push(buildPjScope_(comp.id, comp.name, mgr ? mgr.email : "", mgr ? mgr.id : "", comp.organizationType || "empresa"));
  }

  var pfMap = {};
  function addPf(userId, email, name) {
    var sc = buildPfScope_(userId, email, name);
    if (!pfMap[sc.tenantKey]) {
      pfMap[sc.tenantKey] = sc;
    }
  }

  for (var ui = 0; ui < users.length; ui++) {
    var usr = users[ui];
    if (usr.role === "admin" || usr.role === "empresa") continue;
    addPf(usr.id, usr.email, usr.name);
  }
  for (var ti = 0; ti < tests.length; ti++) {
    var tst = tests[ti];
    if (tst.companyId && handledCompanyIds[tst.companyId]) continue;
    if (tst.participantEmail || tst.participantId || tst.participantName) {
      addPf(tst.participantId, tst.participantEmail, tst.participantName);
    }
  }
  var entKeys = Object.keys(entObj);
  for (var ei = 0; ei < entKeys.length; ei++) {
    var ek = entKeys[ei];
    if (ek.indexOf("email:") === 0) {
      var em = ek.substring(6);
      var isMgr = users.some(function(x) { return x.role === "empresa" && normalizeEmail_(x.email) === normalizeEmail_(em); });
      if (!isMgr) addPf("", em, em.split("@")[0]);
    }
  }

  var pfKeys = Object.keys(pfMap);
  for (var pi = 0; pi < pfKeys.length; pi++) {
    scopes.push(pfMap[pfKeys[pi]]);
  }
  return scopes;
}

function loadTenantRegistry_(tree) {
  var existing = loadJsonFile_(tree.adminData, TENANT_REGISTRY_FILE_NAME, null, true);
  return Array.isArray(existing) ? existing : [];
}

function saveTenantRegistry_(tree, registry) {
  upsertJsonFile_(tree.adminData, TENANT_REGISTRY_FILE_NAME, JSON.stringify(registry, null, 2));
}

function upsertTenantRegistryEntry_(registry, entry) {
  var next = [];
  var replaced = false;
  for (var i = 0; i < registry.length; i++) {
    if (registry[i].tenantKey === entry.tenantKey) {
      next.push(entry);
      replaced = true;
    } else {
      next.push(registry[i]);
    }
  }
  if (!replaced) next.push(entry);
  return next;
}

function countUnlockedForTenant_(col, scope) {
  if (scope.role === "empresa") {
    var ledger = col.companyLedgers && col.companyLedgers[scope.companyId];
    if (ledger && ledger.allocated) {
      var sum = 0;
      Object.keys(ledger.allocated).forEach(function(k) { sum += Number(ledger.allocated[k] || 0); });
      return sum;
    }
    return 0;
  }
  var total = 0;
  var entObj = col.userEntitlements || {};
  Object.keys(entObj).forEach(function(k) {
    var e = entObj[k];
    if (e && Array.isArray(e.unlockedTestIds)) total += e.unlockedTestIds.length;
  });
  return total;
}

function syncSingleTenantFolderAndSheet_(tree, scope, tenantDb, forceSheetSync) {
  var folders = getScopedFolderBundle_(tree, scope);
  var cachePrefix = getCachePrefix_(scope.tenantKey);
  var prevTenantDb = loadJsonFile_(folders.data, TENANT_DATA_FILE_NAME, cachePrefix, true);

  var nextSerialized = JSON.stringify(tenantDb);
  var prevSerialized = prevTenantDb ? JSON.stringify(assignObj_({}, prevTenantDb, { updatedAt: "", serverSavedAt: "", revision: 0 })) : "";
  var compareSerialized = JSON.stringify(assignObj_({}, tenantDb, { updatedAt: "", serverSavedAt: "", revision: 0 }));

  var sheetTitle = "COMET_Dados_" + sanitizeFolderSlug_(scope.displayName || scope.folderSlug).substring(0, 42);
  var ss = getOrCreateSpreadsheet_(folders.data, sheetTitle);

  if (forceSheetSync || !prevTenantDb || prevSerialized !== compareSerialized) {
    upsertJsonFile_(folders.data, TENANT_DATA_FILE_NAME, nextSerialized);
    putToChunkedCache_(cachePrefix, nextSerialized);
    syncCometDataToSheets_(ss, tenantDb, prevTenantDb, null, scope);
  }

  var tCol = tenantDb.collections || {};
  var tests = Array.isArray(tCol.completedTests) ? tCol.completedTests : [];
  return {
    tenantKey: scope.tenantKey,
    accountType: scope.accountType,
    organizationType: scope.organizationType || "",
    displayName: scope.displayName,
    ownerEmail: scope.userEmail || "",
    companyId: scope.companyId || "",
    userId: scope.userId || "",
    folderId: folders.data.getId(),
    folderName: folders.data.getName(),
    driveFolderPath: folders.driveFolderPath || scope.folderSlug,
    folderUrl: folders.data.getUrl(),
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    exportXlsxUrl: "https://docs.google.com/spreadsheets/d/" + ss.getId() + "/export?format=xlsx",
    testsCount: tests.length,
    unlockedTestsCount: countUnlockedForTenant_(tCol, scope),
    lastUpdatedAt: tenantDb.updatedAt || new Date().toISOString()
  };
}

function syncAllTenantsFromMaster_(tree, masterDb, forceSheets) {
  var scopes = partitionMasterToTenantScopes_(masterDb);
  var registry = [];
  for (var i = 0; i < scopes.length; i++) {
    var sc = scopes[i];
    var sliced = sliceMasterForScope_(masterDb, sc);
    var entry = syncSingleTenantFolderAndSheet_(tree, sc, sliced, Boolean(forceSheets));
    registry.push(entry);
  }
  saveTenantRegistry_(tree, registry);
  var masterSs = getOrCreateSpreadsheet_(tree.adminData, ADMIN_SPREADSHEET_NAME);
  return {
    registry: registry,
    masterSpreadsheetUrl: masterSs.getUrl()
  };
}

function mergeTenantIntoMasterAndLinkedCompany_(tree, scope, tenantDb, tenantSs, tenantFolder, driveFolderPath) {
  var masterPrefix = getCachePrefix_("_admin_master");
  var prevMaster = loadJsonFile_(tree.adminData, ROOT_FILE_NAME, masterPrefix, true);
  var baseMaster = prevMaster || {
    schemaVersion: 1,
    app: "ASSESSMENT_COMET",
    revision: 0,
    updatedAt: new Date().toISOString(),
    clientId: "gas_master",
    collections: {
      companies: [],
      completedTests: [],
      managedUsers: [],
      platformSettings: {},
      releaseRules: [],
      leadPackages: [],
      companyPlans: [],
      companyLedgers: {},
      inviteLinks: [],
      userEntitlements: {},
      contracts: [],
      invoices: []
    }
  };

  var mCol = baseMaster.collections || {};
  var tCol = tenantDb.collections || {};

  var mergedCompanies = mergeArrayById_(mCol.companies, tCol.companies);
  var mergedTests = mergeArrayById_(mCol.completedTests, tCol.completedTests);
  var mergedUsers = mergeArrayById_(mCol.managedUsers, tCol.managedUsers);
  var mergedLinks = mergeArrayById_(mCol.inviteLinks, tCol.inviteLinks);
  var mergedContracts = mergeArrayById_(mCol.contracts, tCol.contracts);
  var mergedInvoices = mergeArrayById_(mCol.invoices, tCol.invoices);

  var mergedLedgers = assignObj_({}, mCol.companyLedgers || {}, tCol.companyLedgers || {});
  var mergedEnts = assignObj_({}, mCol.userEntitlements || {}, tCol.userEntitlements || {});

  var nowIso = new Date().toISOString();
  var nextMaster = assignObj_({}, baseMaster, {
    revision: (Number(baseMaster.revision) || 0) + 1,
    updatedAt: nowIso,
    collections: assignObj_({}, mCol, {
      companies: mergedCompanies,
      completedTests: mergedTests,
      managedUsers: mergedUsers,
      companyLedgers: mergedLedgers,
      inviteLinks: mergedLinks,
      userEntitlements: mergedEnts,
      contracts: mergedContracts,
      invoices: mergedInvoices
    })
  });

  var serializedMaster = JSON.stringify(nextMaster);
  upsertJsonFile_(tree.adminData, ROOT_FILE_NAME, serializedMaster);
  putToChunkedCache_(masterPrefix, serializedMaster);

  // Atualiza registry para a própria conta que salvou
  var registry = loadTenantRegistry_(tree);
  var selfTests = Array.isArray(tCol.completedTests) ? tCol.completedTests : [];
  registry = upsertTenantRegistryEntry_(registry, {
    tenantKey: scope.tenantKey,
    accountType: scope.accountType,
    organizationType: scope.organizationType || "",
    displayName: scope.displayName,
    ownerEmail: scope.userEmail || "",
    companyId: scope.companyId || "",
    userId: scope.userId || "",
    folderId: tenantFolder.getId(),
    folderName: tenantFolder.getName(),
    driveFolderPath: driveFolderPath || scope.folderSlug,
    folderUrl: tenantFolder.getUrl(),
    spreadsheetId: tenantSs.getId(),
    spreadsheetName: tenantSs.getName(),
    spreadsheetUrl: tenantSs.getUrl(),
    exportXlsxUrl: "https://docs.google.com/spreadsheets/d/" + tenantSs.getId() + "/export?format=xlsx",
    testsCount: selfTests.length,
    unlockedTestsCount: countUnlockedForTenant_(tCol, scope),
    lastUpdatedAt: nowIso
  });

  // Se usuário PF realizou teste ligado a uma Empresa/Profissional (via link de convite), atualiza a pasta e planilha correspondente!
  if (scope.role === "pessoal" && selfTests.length > 0) {
    var linkedCompanyIds = {};
    for (var i = 0; i < selfTests.length; i++) {
      if (selfTests[i].companyId) linkedCompanyIds[selfTests[i].companyId] = true;
    }
    var cidList = Object.keys(linkedCompanyIds);
    for (var c = 0; c < cidList.length; c++) {
      var targetCid = cidList[c];
      var compObj = mergedCompanies.filter(function(item) { return item.id === targetCid; })[0];
      if (compObj) {
        var mgr = mergedUsers.filter(function(u) { return u.role === "empresa" && u.companyId === targetCid; })[0];
        var pjScope = buildPjScope_(compObj.id, compObj.name, mgr ? mgr.email : "", mgr ? mgr.id : "", compObj.organizationType || "empresa");
        var pjSliced = sliceMasterForScope_(nextMaster, pjScope);
        var pjEntry = syncSingleTenantFolderAndSheet_(tree, pjScope, pjSliced, true);
        registry = upsertTenantRegistryEntry_(registry, pjEntry);
      }
    }
  }

  saveTenantRegistry_(tree, registry);

  // Atualiza planilha consolidadora do Admin Master
  var masterSs = getOrCreateSpreadsheet_(tree.adminData, ADMIN_SPREADSHEET_NAME);
  syncCometDataToSheets_(masterSs, nextMaster, prevMaster, registry);
}

// =========================================================================
// CACHE SERVICE EM CHUNKS POR TENANT (LEITURAS < 100ms)
// =========================================================================

function getCachePrefix_(tenantKey) {
  var safe = sanitizeId_(tenantKey || "_admin_master");
  return "COMET_T_" + safe.substring(0, 32) + "_";
}

function putToChunkedCache_(prefix, str) {
  try {
    var cache = CacheService.getScriptCache();
    var totalLen = str.length;
    var chunkCount = Math.ceil(totalLen / CACHE_CHUNK_SIZE);
    if (chunkCount > MAX_CACHE_CHUNKS) return;

    var batch = {};
    batch[prefix + "COUNT"] = String(chunkCount);
    for (var i = 0; i < chunkCount; i++) {
      batch[prefix + "C_" + i] = str.substring(i * CACHE_CHUNK_SIZE, (i + 1) * CACHE_CHUNK_SIZE);
    }
    cache.putAll(batch, CACHE_TTL_SECONDS);
  } catch (e) {}
}

function getFromChunkedCache_(prefix) {
  try {
    var cache = CacheService.getScriptCache();
    var countStr = cache.get(prefix + "COUNT");
    if (!countStr) return null;
    var count = Number(countStr);
    if (!count || count <= 0 || count > MAX_CACHE_CHUNKS) return null;
    var keys = [];
    for (var i = 0; i < count; i++) keys.push(prefix + "C_" + i);
    var map = cache.getAll(keys);
    var out = "";
    for (var j = 0; j < count; j++) {
      var part = map[prefix + "C_" + j];
      if (part === undefined || part === null) return null;
      out += part;
    }
    return out;
  } catch (e) {
    return null;
  }
}

// =========================================================================
// EXTRATOR MULTI-TESTES & SINCRONIZAÇÃO DE ABAS NO GOOGLE SHEETS
// =========================================================================

function sheetCollectionChanged_(newVal, oldVal) {
  if (!oldVal) return true;
  try {
    return JSON.stringify(newVal) !== JSON.stringify(oldVal);
  } catch (e) {
    return true;
  }
}

function extractTestSheetSummary_(t) {
  var tid = String(t.testType || "disc").toLowerCase();
  var s = t.scores || {};
  var discStr = "D:" + (s.D || 0) + "% I:" + (s.I || 0) + "% S:" + (s.S || 0) + "% C:" + (s.C || 0) + "%";
  var dimMap = {
    disc: "Comportamento", scarf: "Comportamento", tki: "Comportamento", sei: "Comportamento",
    competencia_lideranca: "Comportamento", lideranca: "Comportamento", mbti_integrado: "Comportamento",
    bigfive: "Origem", ysq: "Origem", apego: "Origem", triade: "Origem", origem_disc: "Origem",
    mapamental: "Mentalidade", mentalidade: "Mentalidade", mindset_top: "Mentalidade", mindset: "Mentalidade",
    sabotadores: "Mentalidade", ancoras: "Mentalidade", ipip_via_r: "Mentalidade", maas: "Mentalidade",
    ie: "Emocional", ders: "Emocional", peap: "Emocional", perma: "Emocional", eneagrama: "Emocional",
    temperamento: "Temperamento", tci: "Temperamento", kts: "Temperamento", reacao: "Temperamento", neurotemperamento: "Temperamento"
  };
  var dimension = dimMap[tid] || (tid.indexOf("bonus_") === 0 || t.bonusResult ? "Bonus" : "Comportamento");
  var synthesis = t.blendKey || t.testTitle || tid.toUpperCase();
  var metrics = discStr;

  if (tid === "scarf" && t.scarfResult && t.scarfResult.ranking) {
    synthesis = "Alavanca: " + String(t.scarfResult.ranking[0] || "autonomia").toUpperCase();
    metrics = JSON.stringify(t.scarfResult.scores || {});
  } else if (tid === "perma" && t.permaResult) {
    synthesis = "PERMA Global: " + (t.permaResult.overallWellbeing || 0) + "/10";
    metrics = JSON.stringify(t.permaResult.pillars || {});
  } else if (tid === "bigfive" && t.bigfiveResult) {
    synthesis = t.bigfiveResult.summaryTitle || "Big Six (OCEAN-H)";
    metrics = JSON.stringify(t.bigfiveResult.domains || t.bigfiveResult.domainScores || {});
  } else if (tid === "tki" && t.tkiResult) {
    synthesis = "TKI: " + (t.tkiResult.dominantMode || t.tkiResult.primaryMode || t.blendKey || "TKI");
    metrics = JSON.stringify(t.tkiResult.scores || {});
  } else if ((tid === "competencia_lideranca" || tid === "lideranca") && t.liderancaResult) {
    synthesis = "Lideranca: " + ((t.liderancaResult.archetype && t.liderancaResult.archetype.title) || t.blendKey || "Lider");
    metrics = JSON.stringify(t.liderancaResult.pillarScores || t.liderancaResult.overallScore || {});
  } else if (tid === "ie" && t.ieResult) {
    synthesis = "IE: " + (t.ieResult.levelLabel || t.ieResult.globalScore || t.blendKey || "COMET IE");
    metrics = JSON.stringify(t.ieResult.dimensions || t.ieResult.scores || {});
  } else if (tid === "ders" && t.dersResult) {
    synthesis = "DERS-36 Total: " + (t.dersResult.totalScore || 0);
    metrics = JSON.stringify(t.dersResult.subscales || t.dersResult.scores || {});
  } else if (tid === "kts" && t.ktsResult) {
    synthesis = "KTS: " + (t.ktsResult.temperamentName || t.ktsResult.typeCode || "KTS-II");
    metrics = JSON.stringify(t.ktsResult.axisScores || t.ktsResult.scores || {});
  } else if (tid === "eneagrama" && t.eneagramaResult) {
    synthesis = "Eneagrama Tipo " + (t.eneagramaResult.dominantType || "") + (t.eneagramaResult.wing ? "w" + t.eneagramaResult.wing : "");
    metrics = JSON.stringify(t.eneagramaResult.scores || {});
  } else if (t.bonusResult) {
    synthesis = (t.bonusResult.report && t.bonusResult.report.headline) || t.bonusResult.classification || t.testTitle;
    metrics = JSON.stringify(t.bonusResult.dimensions || t.bonusResult.scores || {});
  }

  var fullPayload = JSON.stringify(t);
  if (fullPayload.length > 48000) {
    fullPayload = fullPayload.substring(0, 47980) + "...[TRUNCADO]";
  }

  return {
    dimension: dimension,
    synthesis: String(synthesis || "").substring(0, 300),
    metrics: String(metrics || discStr).substring(0, 1200),
    fullPayload: fullPayload
  };
}

function syncSheetTab_(ss, tabName, headers, rows) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }
  sheet.clearContents();
  var values = [headers].concat(rows);
  if (values.length > 0) {
    var textCols = SHEET_TEXT_COLS[tabName];
    if (textCols && values.length > 1) {
      for (var c = 0; c < textCols.length; c++) {
        var colIdx = textCols[c];
        if (colIdx >= 1 && colIdx <= headers.length) {
          sheet.getRange(2, colIdx, values.length - 1, 1).setNumberFormat("@");
        }
      }
    }
    sheet.getRange(1, 1, values.length, headers.length).setValues(values);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight("bold").setBackground("#1E293B").setFontColor("#FFFFFF");
    sheet.setFrozenRows(1);
  }
}

function syncCometDataToSheets_(ss, db, prevDb, tenantRegistry, scopeOpt) {
  try {
    var col = (db && db.collections) ? db.collections : {};
    var prevCol = (prevDb && prevDb.collections) ? prevDb.collections : {};

    var companies = Array.isArray(col.companies) ? col.companies : [];
    var users = Array.isArray(col.managedUsers) ? col.managedUsers : [];
    var tests = Array.isArray(col.completedTests) ? col.completedTests : [];
    var rules = Array.isArray(col.releaseRules) ? col.releaseRules : [];
    var pkgs = Array.isArray(col.leadPackages) ? col.leadPackages : [];
    var plans = Array.isArray(col.companyPlans) ? col.companyPlans : [];
    var ledgersObj = col.companyLedgers && typeof col.companyLedgers === "object" ? col.companyLedgers : {};
    var links = Array.isArray(col.inviteLinks) ? col.inviteLinks : [];
    var entObj = col.userEntitlements && typeof col.userEntitlements === "object" ? col.userEntitlements : {};
    var contracts = Array.isArray(col.contracts) ? col.contracts : [];
    var invoices = Array.isArray(col.invoices) ? col.invoices : [];
    var settings = col.platformSettings || {};
    var isProfessionalTenant = Boolean(
      (scopeOpt && scopeOpt.organizationType === "profissional") ||
      (!Array.isArray(tenantRegistry) && companies.length === 1 && companies[0] && companies[0].organizationType === "profissional")
    );
    var peopleTabName = isProfessionalTenant ? "PACIENTES_CLIENTES" : "COLABORADORES";

    syncSheetTab_(ss, "CONFIG", ["Chave", "Valor"], [
      ["Revisao", db.revision || 1],
      ["AtualizadoEm", db.updatedAt || ""],
      ["Escopo", db.tenantKey || "_admin_master"],
      ["Categoria", isProfessionalTenant ? "Profissional Liberal / Autonomo" : (Array.isArray(tenantRegistry) ? "Admin Master" : (scopeOpt && scopeOpt.role === "pessoal" ? "Pessoa Fisica" : "Empresa / Instituicao"))],
      ["Plataforma", settings.platformName || "Assessment COMET"],
      ["EmailSuporte", settings.supportEmail || ""],
      ["WhatsAppSuporte", settings.supportWhatsapp || ""]
    ]);

    if (Array.isArray(tenantRegistry)) {
      syncSheetTab_(
        ss,
        "CONTAS_ISOLADAS",
        ["ChaveConta", "Tipo", "Categoria", "Nome", "EmailTitular", "PastaDrive", "CaminhoDrive", "LinkPasta", "Planilha", "LinkPlanilha", "TestesSalvos", "AtualizadoEm"],
        tenantRegistry.map(function(tr) {
          var catLabel = tr.organizationType === "profissional"
            ? "Profissional"
            : (tr.accountType === "pj" ? "Empresa" : "Pessoa");
          return [
            tr.tenantKey || "",
            String(tr.accountType || "").toUpperCase(),
            catLabel,
            tr.displayName || "",
            tr.ownerEmail || "",
            tr.folderName || "",
            tr.driveFolderPath || tr.folderName || "",
            tr.folderUrl || "",
            tr.spreadsheetName || "",
            tr.spreadsheetUrl || "",
            Number(tr.testsCount || 0),
            tr.lastUpdatedAt || ""
          ];
        })
      );
    }

    if (
      !ss.getSheetByName("AVALIACOES") ||
      !ss.getSheetByName("RESULTADOS_DETALHES") ||
      !ss.getSheetByName(peopleTabName) ||
      !ss.getSheetByName("CANDIDATOS") ||
      sheetCollectionChanged_(tests, prevCol.completedTests)
    ) {
      var avalRows = [];
      var detailRows = [];
      var peopleRows = [];
      var candidateRows = [];
      for (var ti = 0; ti < tests.length; ti++) {
        var t = tests[ti];
        var s = t.scores || {};
        var ext = extractTestSheetSummary_(t);
        var isCand = String(t.audience || "").toLowerCase() === "candidato";
        avalRows.push([
          t.id || "",
          t.testType || "",
          ext.dimension,
          t.testTitle || "",
          t.participantName || "",
          t.participantEmail || "",
          t.companyName || "",
          t.department || "",
          ext.synthesis,
          ext.metrics,
          t.primaryStyle || "",
          s.D || 0,
          s.I || 0,
          s.S || 0,
          s.C || 0,
          t.completedAt || ""
        ]);
        if (isCand) {
          candidateRows.push([
            t.id || "",
            t.testType || "",
            ext.dimension,
            t.testTitle || "",
            t.participantName || "",
            t.participantEmail || "",
            t.participantWhatsapp || "",
            t.jobTitle || t.department || "",
            ext.synthesis,
            ext.metrics,
            t.primaryStyle || "",
            t.completedAt || ""
          ]);
        } else {
          peopleRows.push([
            t.id || "",
            t.testType || "",
            ext.dimension,
            t.testTitle || "",
            t.participantName || "",
            t.participantEmail || "",
            t.department || t.participantRole || "",
            ext.synthesis,
            ext.metrics,
            t.primaryStyle || "",
            t.completedAt || ""
          ]);
        }
        detailRows.push([
          t.id || "",
          t.testType || "",
          ext.dimension,
          t.participantName || "",
          t.participantEmail || "",
          t.completedAt || "",
          ext.metrics,
          ext.fullPayload
        ]);
      }

      syncSheetTab_(
        ss,
        peopleTabName,
        ["ID", "TesteID", "Dimensao", "Titulo", isProfessionalTenant ? "Paciente_Cliente" : "Colaborador", "Email", isProfessionalTenant ? "Area_Contexto" : "Departamento_Cargo", "Sintese", "Metricas", "PerfilDISC", "ConcluidoEm"],
        peopleRows
      );

      syncSheetTab_(
        ss,
        "CANDIDATOS",
        ["ID", "TesteID", "Dimensao", "Titulo", "Candidato", "Email", "WhatsApp", "Vaga", "Sintese", "Metricas", "PerfilDISC", "ConcluidoEm"],
        candidateRows
      );

      syncSheetTab_(
        ss,
        "AVALIACOES",
        ["ID", "TesteID", "Dimensao", "Titulo", "Participante", "Email", "Empresa", "Departamento", "Sintese", "Metricas", "PerfilDISC", "D", "I", "S", "C", "ConcluidoEm"],
        avalRows
      );

      syncSheetTab_(
        ss,
        "RESULTADOS_DETALHES",
        ["ID", "TesteID", "Dimensao", "Participante", "Email", "ConcluidoEm", "Metricas", "DadosJSON"],
        detailRows
      );
    }

    if (!ss.getSheetByName("EMPRESAS") || sheetCollectionChanged_(companies, prevCol.companies)) {
      syncSheetTab_(
        ss,
        "EMPRESAS",
        ["ID", "Nome", "CNPJ", "CodigoAcesso", "Departamentos", "CriadoEm"],
        companies.map(function(c) {
          return [c.id || "", c.name || "", c.cnpj || "", c.accessCode || "", (c.departmentList || []).join(", "), c.createdAt || ""];
        })
      );
    }

    if (!ss.getSheetByName("USUARIOS") || sheetCollectionChanged_(users, prevCol.managedUsers)) {
      syncSheetTab_(
        ss,
        "USUARIOS",
        ["ID", "Nome", "Email", "Perfil", "Status", "Empresa", "Profissao", "WhatsApp", "CriadoEm", "UltimoLogin"],
        users.map(function(u) {
          return [u.id || "", u.name || "", u.email || "", u.role || "", u.status || "", u.companyName || "", u.profissao || "", u.whatsapp || "", u.createdAt || "", u.lastLoginAt || ""];
        })
      );
    }

    if (!ss.getSheetByName("LINKS_CONVITE") || sheetCollectionChanged_(links, prevCol.inviteLinks)) {
      syncSheetTab_(
        ss,
        "LINKS_CONVITE",
        ["ID", "Token", "Tipo", "Rotulo", "Empresa", "Testes", "Usos", "MaxUsos", "Ativo", "CriadoEm"],
        links.map(function(lk) {
          return [lk.id || "", lk.token || "", lk.type || "", lk.label || "", lk.companyName || "", (lk.testIds || []).join(", "), Number(lk.usedCount || 0), lk.maxUses === null ? "Ilimitado" : lk.maxUses, lk.active ? "SIM" : "NAO", lk.createdAt || ""];
        })
      );
    }

    if (!ss.getSheetByName("CREDITOS_EMPRESAS") || sheetCollectionChanged_(ledgersObj, prevCol.companyLedgers)) {
      syncSheetTab_(
        ss,
        "CREDITOS_EMPRESAS",
        ["EmpresaID", "PlanoAtivo", "LimiteMensal", "BonusLiberado", "AlocadoJSON", "UsadoJSON"],
        Object.keys(ledgersObj).map(function(cid) {
          var l = ledgersObj[cid] || {};
          return [cid, l.activePlanName || "", l.monthlyPeopleLimit || "", l.includesBonusTests ? "SIM" : "NAO", JSON.stringify(l.allocated || {}), JSON.stringify(l.used || {})];
        })
      );
    }

    if (!ss.getSheetByName("ENTITLEMENTS") || sheetCollectionChanged_(entObj, prevCol.userEntitlements)) {
      syncSheetTab_(
        ss,
        "ENTITLEMENTS",
        ["ChaveUsuario", "TestesLiberados", "BonusLiberado", "TotalCompras"],
        Object.keys(entObj).map(function(uk) {
          var ent = entObj[uk] || {};
          return [uk, (ent.unlockedTestIds || []).join(", "), ent.bonusTestsUnlocked ? "SIM" : "NAO", (ent.purchaseHistory || []).length];
        })
      );
    }

    if (
      !ss.getSheetByName("CONTRATOS_FATURAS") ||
      sheetCollectionChanged_(contracts, prevCol.contracts) ||
      sheetCollectionChanged_(invoices, prevCol.invoices)
    ) {
      var finRows = [];
      contracts.forEach(function(ct) {
        finRows.push(["CONTRATO", ct.id || "", ct.contractNumber || "", ct.clientName || "", ct.planOrPackageName || "", Number(ct.value || 0), ct.endDate || "", ct.status || ""]);
      });
      invoices.forEach(function(inv) {
        finRows.push(["FATURA", inv.id || "", inv.invoiceNumber || "", inv.clientName || "", inv.description || "", Number(inv.amount || 0), inv.dueDate || "", inv.status || ""]);
      });
      syncSheetTab_(
        ss,
        "CONTRATOS_FATURAS",
        ["TipoRegistro", "ID", "Numero", "Cliente", "Descricao", "Valor", "DataRef", "Status"],
        finRows
      );
    }

    if (Array.isArray(tenantRegistry) && (!ss.getSheetByName("REGRAS_TESTES") || sheetCollectionChanged_(rules, prevCol.releaseRules))) {
      syncSheetTab_(
        ss,
        "REGRAS_TESTES",
        ["TesteID", "Habilitado", "ModoAcesso", "PrecoAvulso"],
        rules.map(function(r) {
          return [r.testId || "", r.enabled ? "SIM" : "NAO", r.accessMode || "paid", Number(r.standalonePrice || 0)];
        })
      );
    }

    if (Array.isArray(tenantRegistry) && (!ss.getSheetByName("PACOTES_PESSOAIS") || sheetCollectionChanged_(pkgs, prevCol.leadPackages))) {
      syncSheetTab_(
        ss,
        "PACOTES_PESSOAIS",
        ["ID", "Nome", "Preco", "Testes", "Ativo", "Destaque"],
        pkgs.map(function(p) {
          return [p.id || "", p.name || "", Number(p.price || 0), (p.testIds || []).join(", "), p.active ? "SIM" : "NAO", p.highlighted ? "SIM" : "NAO"];
        })
      );
    }

    if (Array.isArray(tenantRegistry) && (!ss.getSheetByName("PLANOS_EMPRESAS") || sheetCollectionChanged_(plans, prevCol.companyPlans))) {
      syncSheetTab_(
        ss,
        "PLANOS_EMPRESAS",
        ["ID", "Nome", "Preco", "Ciclo", "BonusIncluso", "Ativo"],
        plans.map(function(pl) {
          return [pl.id || "", pl.name || "", Number(pl.price || 0), pl.billingCycle || "", pl.includesBonusTests ? "SIM" : "NAO", pl.active ? "SIM" : "NAO"];
        })
      );
    }

    var defaultSheet = ss.getSheetByName("Página1") || ss.getSheetByName("Sheet1");
    if (defaultSheet && ss.getSheets().length > 1) {
      try { ss.deleteSheet(defaultSheet); } catch (e) {}
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.toString() };
  }
}

// =========================================================================
// FILA INBOX v7.0 + CONSOLIDADOR EM LOTE + APPEND INCREMENTAL NO SHEETS
// =========================================================================

function readInboxState_(folder) {
  var st = loadJsonFile_(folder, INBOX_STATE_FILE_NAME, null, true);
  if (!st || typeof st !== "object") {
    return {
      processedEventIds: [],
      processedCount: 0,
      lastConsolidatedAt: null,
      lastError: null
    };
  }
  if (!Array.isArray(st.processedEventIds)) st.processedEventIds = [];
  return st;
}

function saveInboxState_(folder, stateObj) {
  if (stateObj.processedEventIds.length > MAX_PROCESSED_EVENT_IDS) {
    stateObj.processedEventIds = stateObj.processedEventIds.slice(
      stateObj.processedEventIds.length - MAX_PROCESSED_EVENT_IDS
    );
  }
  upsertJsonFile_(folder, INBOX_STATE_FILE_NAME, JSON.stringify(stateObj));
}

function readInboxStatus_(scopedBundle, scope) {
  var pending = 0;
  try {
    var it = scopedBundle.inbox.getFiles();
    while (it.hasNext()) {
      var f = it.next();
      if (f.getName().indexOf(".json") !== -1) pending++;
    }
  } catch (e) {}
  var st = readInboxState_(scopedBundle.data);
  return {
    tenantKey: scope.tenantKey,
    driveFolderPath: scopedBundle.driveFolderPath,
    folderUrl: scopedBundle.data.getUrl(),
    pendingCount: pending,
    processedCount: Number(st.processedCount || 0),
    lastConsolidatedAt: st.lastConsolidatedAt || null,
    lastError: st.lastError || null
  };
}

function ensureSheetHeaders_(ss, tabName, headers) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#1E293B").setFontColor("#FFFFFF");
    sheet.setFrozenRows(1);
    return sheet;
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#1E293B").setFontColor("#FFFFFF");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function appendUniqueRows_(ss, tabName, headers, rows) {
  if (!rows || rows.length === 0) return 0;
  var sheet = ensureSheetHeaders_(ss, tabName, headers);
  var lastRow = sheet.getLastRow();
  var existingIds = {};
  if (lastRow > 1) {
    var idVals = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < idVals.length; i++) {
      var key = String(idVals[i][0] || "").trim();
      if (key) existingIds[key] = true;
    }
  }
  var toAppend = [];
  for (var r = 0; r < rows.length; r++) {
    var rowId = String(rows[r][0] || "").trim();
    if (!rowId || existingIds[rowId]) continue;
    existingIds[rowId] = true;
    toAppend.push(rows[r]);
  }
  if (toAppend.length === 0) return 0;
  var textCols = SHEET_TEXT_COLS[tabName];
  if (textCols) {
    for (var c = 0; c < textCols.length; c++) {
      var colIdx = textCols[c];
      if (colIdx >= 1 && colIdx <= headers.length) {
        sheet.getRange(lastRow + 1, colIdx, toAppend.length, 1).setNumberFormat("@");
      }
    }
  }
  sheet.getRange(lastRow + 1, 1, toAppend.length, headers.length).setValues(toAppend);
  return toAppend.length;
}

function appendIncrementalTestRows_(ss, newTests, isProfessionalTenant) {
  if (!newTests || newTests.length === 0) return 0;
  var peopleTabName = isProfessionalTenant ? "PACIENTES_CLIENTES" : "COLABORADORES";
  var avalRows = [];
  var peopleRows = [];
  var candidateRows = [];
  var detailRows = [];

  for (var i = 0; i < newTests.length; i++) {
    var t = newTests[i];
    if (!t || !t.id) continue;
    var s = t.scores || {};
    var ext = extractTestSheetSummary_(t);
    var isCand = String(t.audience || "").toLowerCase() === "candidato";

    avalRows.push([
      t.id || "", t.testType || "", ext.dimension, t.testTitle || "",
      t.participantName || "", t.participantEmail || "", t.companyName || "",
      t.department || "", ext.synthesis, ext.metrics, t.primaryStyle || "",
      s.D || 0, s.I || 0, s.S || 0, s.C || 0, t.completedAt || ""
    ]);
    if (isCand) {
      candidateRows.push([
        t.id || "", t.testType || "", ext.dimension, t.testTitle || "",
        t.participantName || "", t.participantEmail || "", t.participantWhatsapp || "",
        t.jobTitle || t.department || "", ext.synthesis, ext.metrics,
        t.primaryStyle || "", t.completedAt || ""
      ]);
    } else {
      peopleRows.push([
        t.id || "", t.testType || "", ext.dimension, t.testTitle || "",
        t.participantName || "", t.participantEmail || "",
        t.department || t.participantRole || "", ext.synthesis, ext.metrics,
        t.primaryStyle || "", t.completedAt || ""
      ]);
    }
    detailRows.push([
      t.id || "", t.testType || "", ext.dimension, t.participantName || "",
      t.participantEmail || "", t.completedAt || "", ext.metrics, ext.fullPayload
    ]);
  }

  var appended = appendUniqueRows_(ss, "AVALIACOES", ["ID", "TesteID", "Dimensao", "Titulo", "Participante", "Email", "Empresa", "Departamento", "Sintese", "Metricas", "PerfilDISC", "D", "I", "S", "C", "ConcluidoEm"], avalRows);
  appendUniqueRows_(ss, peopleTabName, ["ID", "TesteID", "Dimensao", "Titulo", isProfessionalTenant ? "Paciente_Cliente" : "Colaborador", "Email", isProfessionalTenant ? "Area_Contexto" : "Departamento_Cargo", "Sintese", "Metricas", "PerfilDISC", "ConcluidoEm"], peopleRows);
  appendUniqueRows_(ss, "CANDIDATOS", ["ID", "TesteID", "Dimensao", "Titulo", "Candidato", "Email", "WhatsApp", "Vaga", "Sintese", "Metricas", "PerfilDISC", "ConcluidoEm"], candidateRows);
  appendUniqueRows_(ss, "RESULTADOS_DETALHES", ["ID", "TesteID", "Dimensao", "Participante", "Email", "ConcluidoEm", "Metricas", "DadosJSON"], detailRows);
  return appended;
}

function processInboxForScope_(tree, scope, mergeMaster) {
  var bundle = getScopedFolderBundle_(tree, scope);
  var files = [];
  var it = bundle.inbox.getFiles();
  while (it.hasNext()) {
    var f = it.next();
    if (f.getName().indexOf(".json") !== -1) files.push(f);
  }
  var state = readInboxState_(bundle.data);
  if (files.length === 0) {
    return {
      tenantKey: scope.tenantKey,
      driveFolderPath: bundle.driveFolderPath,
      folderUrl: bundle.data.getUrl(),
      processedEvents: 0,
      pendingRemaining: 0,
      lastConsolidatedAt: state.lastConsolidatedAt || null
    };
  }

  files.sort(function(a, b) {
    return a.getName() < b.getName() ? -1 : (a.getName() > b.getName() ? 1 : 0);
  });

  var dataFileName = scope.role === "admin" ? ROOT_FILE_NAME : TENANT_DATA_FILE_NAME;
  var cachePrefix = getCachePrefix_(scope.tenantKey);
  var db = loadJsonFile_(bundle.data, dataFileName, cachePrefix, true) || emptyDatabaseSnapshot_(scope.tenantKey);
  if (!db.collections) db.collections = emptyDatabaseSnapshot_(scope.tenantKey).collections;

  var processedMap = {};
  for (var pi = 0; pi < state.processedEventIds.length; pi++) {
    processedMap[state.processedEventIds[pi]] = true;
  }

  var newTestsToAppend = [];
  var processedFiles = [];
  var processedNow = 0;
  var maxPerRun = 100;

  for (var fi = 0; fi < files.length && fi < maxPerRun; fi++) {
    var fileObj = files[fi];
    try {
      var raw = fileObj.getBlob().getDataAsString("UTF-8");
      var env = JSON.parse(raw);
      var evId = String(env.eventId || fileObj.getName());
      if (!processedMap[evId]) {
        var colName = String(env.collection || "completedTests");
        var op = String(env.operation || "upsert_record");
        var recId = String(env.id || (env.record && env.record.id) || "");
        if (recId && db.collections[colName] !== undefined) {
          if (Array.isArray(db.collections[colName])) {
            var arr = db.collections[colName];
            var foundIdx = -1;
            for (var ai = 0; ai < arr.length; ai++) {
              if (String((arr[ai] && (arr[ai].id || arr[ai].testId)) || "") === recId) {
                foundIdx = ai;
                break;
              }
            }
            if (op === "delete_record") {
              if (foundIdx >= 0) arr.splice(foundIdx, 1);
            } else if (env.record) {
              if (foundIdx >= 0) arr[foundIdx] = env.record;
              else arr.push(env.record);
              if (colName === "completedTests") newTestsToAppend.push(env.record);
            }
            db.collections[colName] = arr;
          } else if (typeof db.collections[colName] === "object" && env.record) {
            if (colName === "platformSettings") {
              db.collections[colName] = env.record;
            } else if (op === "delete_record") {
              delete db.collections[colName][recId];
            } else {
              db.collections[colName][recId] = env.record;
            }
          }
        }
        processedMap[evId] = true;
        state.processedEventIds.push(evId);
        processedNow++;
      }
      processedFiles.push(fileObj);
    } catch (errEv) {
      state.lastError = String(errEv);
    }
  }

  var nowIso = new Date().toISOString();
  var sheetTitle = scope.role === "admin"
    ? ADMIN_SPREADSHEET_NAME
    : ("COMET_Dados_" + sanitizeFolderSlug_(scope.displayName || scope.folderSlug).substring(0, 42));
  var ss = getOrCreateSpreadsheet_(bundle.data, sheetTitle);

  if (processedNow > 0) {
    db.revision = (Number(db.revision) || 0) + 1;
    db.updatedAt = nowIso;
    db.serverSavedAt = nowIso;
    db.tenantKey = scope.tenantKey;
    var serialized = JSON.stringify(db);
    upsertJsonFile_(bundle.data, dataFileName, serialized);
    putToChunkedCache_(cachePrefix, serialized);
    writeFastVersion_(scope.tenantKey, db.revision, nowIso);

    if (newTestsToAppend.length > 0) {
      appendIncrementalTestRows_(ss, newTestsToAppend, scope.organizationType === "profissional");
    }
    if (mergeMaster && scope.role !== "admin") {
      mergeTenantIntoMasterAndLinkedCompany_(tree, scope, db, ss, bundle.data, bundle.driveFolderPath);
    }
  }

  for (var mv = 0; mv < processedFiles.length; mv++) {
    try {
      bundle.inboxProcessed.addFile(processedFiles[mv]);
      bundle.inbox.removeFile(processedFiles[mv]);
    } catch (eMove) {}
  }

  state.processedCount = Number(state.processedCount || 0) + processedNow;
  state.lastConsolidatedAt = nowIso;
  saveInboxState_(bundle.data, state);

  return {
    tenantKey: scope.tenantKey,
    driveFolderPath: bundle.driveFolderPath,
    folderUrl: bundle.data.getUrl(),
    spreadsheetUrl: ss.getUrl(),
    spreadsheetName: ss.getName(),
    processedEvents: processedNow,
    pendingRemaining: Math.max(0, files.length - processedFiles.length),
    lastConsolidatedAt: nowIso
  };
}

function processAllInboxesBatchInternal_(tree) {
  var totalProcessed = 0;
  var foldersVisited = 0;
  var totalRemaining = 0;

  var adminRes = processInboxForScope_(tree, {
    role: "admin",
    accountType: "admin",
    tenantKey: "_admin_master",
    folderSlug: ADMIN_FOLDER_NAME,
    displayName: "Administrador Master"
  }, false);
  totalProcessed += adminRes.processedEvents;
  totalRemaining += adminRes.pendingRemaining;
  foldersVisited++;

  function scanCategory_(parentFolder, role, orgType) {
    if (!parentFolder) return;
    var subIt = parentFolder.getFolders();
    while (subIt.hasNext()) {
      var tenantFolder = subIt.next();
      var inIt = tenantFolder.getFoldersByName(INBOX_FOLDER_NAME);
      if (!inIt.hasNext()) continue;
      var inFolder = inIt.next();
      if (!inFolder.getFiles().hasNext()) continue;
      var slug = tenantFolder.getName();
      var sc = parseTenantScope_({
        tenantRole: role,
        accountType: role === "empresa" ? "pj" : "pf",
        organizationType: orgType,
        folderSlug: slug,
        displayName: slug
      }, null);
      var r = processInboxForScope_(tree, sc, true);
      totalProcessed += r.processedEvents;
      totalRemaining += r.pendingRemaining;
      foldersVisited++;
    }
  }

  scanCategory_(tree.clientesEmpresas, "empresa", "empresa");
  scanCategory_(tree.clientesProfissionais, "empresa", "profissional");
  scanCategory_(tree.clientesPessoas, "pessoal", "");
  if (tree.contas) scanCategory_(tree.contas, "empresa", "empresa");

  return {
    foldersVisited: foldersVisited,
    processedEvents: totalProcessed,
    pendingRemaining: totalRemaining,
    lastConsolidatedAt: new Date().toISOString()
  };
}

function processAllInboxesBatch() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return { status: "busy" };
  try {
    var tree = getCometTree_();
    return processAllInboxesBatchInternal_(tree);
  } finally {
    lock.releaseLock();
  }
}

function ensureInboxTriggerOnce_() {
  try {
    var props = PropertiesService.getScriptProperties();
    if (props.getProperty("COMET_INBOX_TRIGGER_OK") === "1") return;
    setupInboxConsolidatorTrigger_();
    props.setProperty("COMET_INBOX_TRIGGER_OK", "1");
  } catch (e) {}
}

function setupInboxConsolidatorTrigger_() {
  try {
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === "processAllInboxesBatch") return;
    }
    ScriptApp.newTrigger("processAllInboxesBatch")
      .timeBased()
      .everyMinutes(INBOX_TRIGGER_INTERVAL_MINUTES)
      .create();
  } catch (e) {}
}

// =========================================================================
// BACKUPS AUTOMÁTICOS DIÁRIOS NO DRIVE (MASTER + CONTAS ISOLADAS)
// =========================================================================

function runDailyAutoBackup() {
  try {
    var tree = getCometTree_();
    migrateLegacyV5IfNeeded_(tree);
    var db = loadJsonFile_(tree.adminData, ROOT_FILE_NAME, getCachePrefix_("_admin_master"), true);
    if (!db) return;

    var stamp = Utilities.formatDate(new Date(), "America/Sao_Paulo", "yyyy-MM-dd");
    var fileName = "AutoBackup-" + stamp + ".json";
    var existing = tree.adminBackups.getFilesByName(fileName);
    if (!existing.hasNext()) {
      tree.adminBackups.createFile(fileName, JSON.stringify(db), MimeType.PLAIN_TEXT);
    }
    var masterSs = getOrCreateSpreadsheet_(tree.adminData, ADMIN_SPREADSHEET_NAME);
    createSpreadsheetBackupCopy_(masterSs, { spreadsheetBackups: tree.adminSheetBackups });
  } catch (e) {}
}

function setupDailyBackupTrigger_() {
  try {
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === "runDailyAutoBackup") return;
    }
    ScriptApp.newTrigger("runDailyAutoBackup")
      .timeBased()
      .everyDays(1)
      .atHour(3)
      .create();
  } catch (e) {}
}
`;
