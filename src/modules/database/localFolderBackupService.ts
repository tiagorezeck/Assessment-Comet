// Serviço de Backup Local Unificado (Pasta Física + Servidor ./local_backups + Planilhas Excel .xls + CSV)
// Grava snapshot JSON completo, Checkpoints datados, planilha multi-abas .xls e backup datado das planilhas.

import { CompletedTestRecord } from '../../types/auth';
import { extractCompletedTestSummary } from './testSummaryExtractor';
import {
  partitionSnapshotIntoTenantBundles,
  slugifyFolderLabel,
  TenantScope,
} from './tenantIsolation';

export interface LocalFolderStatus {
  supported: boolean;
  connected: boolean;
  folderName: string | null;
  permissionState: 'granted' | 'prompt' | 'denied' | 'unsupported';
  inRestrictedIframe: boolean;
}

export interface LocalFolderCheckpointEntry {
  id: string;
  name: string;
  locationLabel: string;
  size: number;
  lastUpdated: number;
  isRoot: boolean;
  source?: 'browser_folder' | 'server_local';
  scope?: 'root' | 'checkpoints' | 'planilhas' | 'planilhas_backups';
  tenantFolder?: string;
  kind?: 'json' | 'xls' | 'csv';
}

export interface LocalFolderBackupResult {
  ok: boolean;
  folderName?: string;
  checkpointName: string;
  spreadsheetBackupName?: string;
  filesWritten: string[];
  serverSaved?: boolean;
  usedDownloadFallback?: boolean;
  message: string;
}

const IDB_NAME = 'comet_local_backup_fs_db';
const IDB_STORE = 'directory_handles';
const IDB_KEY = 'backup_dir_handle';

function isRunningInCrossOriginIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function isFileSystemAccessSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as any).showDirectoryPicker === 'function'
  );
}

function openHandleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível neste navegador.'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Erro ao abrir IndexedDB.'));
  });
}

async function saveDirHandle(handle: any): Promise<void> {
  const db = await openHandleDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(handle, IDB_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getSavedDirHandle(): Promise<any | null> {
  try {
    const db = await openHandleDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function clearSavedBackupFolder(): Promise<void> {
  try {
    const db = await openHandleDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

async function checkDirPermission(
  handle: any,
  promptIfNeeded: boolean
): Promise<'granted' | 'prompt' | 'denied'> {
  if (!handle) return 'denied';
  try {
    const opts = { mode: 'readwrite' };
    if (typeof handle.queryPermission === 'function') {
      const state = await handle.queryPermission(opts);
      if (state === 'granted') return 'granted';
      if (promptIfNeeded && typeof handle.requestPermission === 'function') {
        const req = await handle.requestPermission(opts);
        return req === 'granted' ? 'granted' : req === 'denied' ? 'denied' : 'prompt';
      }
      return state === 'denied' ? 'denied' : 'prompt';
    }
    return 'granted';
  } catch {
    return 'denied';
  }
}

export async function getLocalFolderStatus(): Promise<LocalFolderStatus> {
  const supported = isFileSystemAccessSupported();
  const inRestrictedIframe = isRunningInCrossOriginIframe();
  if (!supported) {
    return {
      supported: false,
      connected: false,
      folderName: null,
      permissionState: 'unsupported',
      inRestrictedIframe,
    };
  }
  const handle = await getSavedDirHandle();
  if (!handle) {
    return {
      supported: true,
      connected: false,
      folderName: null,
      permissionState: 'prompt',
      inRestrictedIframe,
    };
  }
  const perm = await checkDirPermission(handle, false);
  return {
    supported: true,
    connected: true,
    folderName: handle.name || 'Pasta Local',
    permissionState: perm,
    inRestrictedIframe,
  };
}

export async function selectLocalBackupFolder(): Promise<{
  ok: boolean;
  folderName?: string;
  message: string;
  restrictedByIframe?: boolean;
}> {
  if (!isFileSystemAccessSupported()) {
    return {
      ok: false,
      message:
        'Seu navegador não suporta acesso direto a pastas locais. O backup local automático do servidor e os downloads .xls/.json continuam ativos.',
    };
  }
  try {
    const dirHandle = await (window as any).showDirectoryPicker({
      mode: 'readwrite',
    });
    const perm = await checkDirPermission(dirHandle, true);
    if (perm !== 'granted') {
      return {
        ok: false,
        message: 'Permissão de leitura e escrita na pasta não foi concedida.',
      };
    }
    await saveDirHandle(dirHandle);
    return {
      ok: true,
      folderName: dirHandle.name,
      message: `Pasta "${dirHandle.name}" conectada.`,
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return { ok: false, message: 'Seleção de pasta cancelada.' };
    }
    if (err?.name === 'SecurityError' || String(err?.message || '').includes('cross-origin')) {
      return {
        ok: false,
        restrictedByIframe: true,
        message:
          'Pasta física nativa bloqueada no iframe; o cofre IndexedDB e a pasta local do servidor estão salvando normalmente.',
      };
    }
    return {
      ok: false,
      message: err?.message || 'Não foi possível selecionar a pasta local.',
    };
  }
}

export async function authorizeExistingBackupFolder(): Promise<boolean> {
  const handle = await getSavedDirHandle();
  if (!handle) return false;
  const perm = await checkDirPermission(handle, true);
  return perm === 'granted';
}

// =========================================================================
// GERADOR DE PLANILHAS MULTI-ABAS EXCEL (.XLS SPREADSHEETML) & CSV
// =========================================================================

function escapeCsvCell(val: unknown): string {
  const str = val === null || val === undefined ? '' : String(val);
  if (/[",\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  const lines = [headers.map(escapeCsvCell).join(';')];
  rows.forEach((r) => {
    lines.push(r.map(escapeCsvCell).join(';'));
  });
  return '\uFEFF' + lines.join('\r\n');
}

function escapeXml(val: unknown): string {
  const str = val === null || val === undefined ? '' : String(val);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sanitizeSheetName(name: string): string {
  const cleaned = String(name || 'Aba').replace(/[\\/?*[\]:]/g, '_').trim();
  return cleaned.slice(0, 31) || 'Aba';
}

export interface SpreadsheetTabSpec {
  name: string;
  headers: string[];
  rows: unknown[][];
}

export function buildSpreadsheetXmlWorkbook(tabs: SpreadsheetTabSpec[]): string {
  const worksheetsXml = tabs
    .map((tab) => {
      const sheetName = sanitizeSheetName(tab.name);
      const headerCells = tab.headers
        .map(
          (h) =>
            `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
        )
        .join('');
      const headerRow = `<Row>${headerCells}</Row>`;

      const dataRows = tab.rows
        .map((row) => {
          const cells = tab.headers
            .map((_, idx) => {
              const raw = row[idx];
              if (typeof raw === 'number' && Number.isFinite(raw)) {
                return `<Cell><Data ss:Type="Number">${raw}</Data></Cell>`;
              }
              return `<Cell><Data ss:Type="String">${escapeXml(raw ?? '')}</Data></Cell>`;
            })
            .join('');
          return `<Row>${cells}</Row>`;
        })
        .join('');

      return `<Worksheet ss:Name="${escapeXml(sheetName)}"><Table>${headerRow}${dataRows}</Table></Worksheet>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
  </Style>
  <Style ss:ID="Header">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#1E293B" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 ${worksheetsXml}
</Workbook>`;
}

function buildTabsFromSnapshot(snapshot: any): SpreadsheetTabSpec[] {
  const col = snapshot?.collections || {};
  const companies = Array.isArray(col.companies) ? col.companies : [];
  const users = Array.isArray(col.managedUsers) ? col.managedUsers : [];
  const tests: CompletedTestRecord[] = Array.isArray(col.completedTests) ? col.completedTests : [];
  const rules = Array.isArray(col.releaseRules) ? col.releaseRules : [];
  const pkgs = Array.isArray(col.leadPackages) ? col.leadPackages : [];
  const plans = Array.isArray(col.companyPlans) ? col.companyPlans : [];
  const ledgersObj = col.companyLedgers && typeof col.companyLedgers === 'object' ? col.companyLedgers : {};
  const links = Array.isArray(col.inviteLinks) ? col.inviteLinks : [];
  const entObj = col.userEntitlements && typeof col.userEntitlements === 'object' ? col.userEntitlements : {};
  const contracts = Array.isArray(col.contracts) ? col.contracts : [];
  const invoices = Array.isArray(col.invoices) ? col.invoices : [];
  const settings = col.platformSettings || {};

  const enrichedTests = tests.map((t) => ({
    record: t,
    summary: extractCompletedTestSummary(t),
  }));

  return [
    {
      name: 'AVALIACOES',
      headers: [
        'ID',
        'TesteID',
        'Dimensao',
        'Titulo',
        'Participante',
        'Email',
        'Empresa',
        'Departamento',
        'Sintese',
        'Metricas',
        'PerfilDISC',
        'D',
        'I',
        'S',
        'C',
        'ConcluidoEm',
      ],
      rows: enrichedTests.map(({ record: t, summary }) => [
        t.id || '',
        t.testType || '',
        summary.dimension,
        t.testTitle || '',
        t.participantName || '',
        t.participantEmail || '',
        t.companyName || '',
        t.department || '',
        summary.synthesis,
        summary.metricsSummary,
        t.primaryStyle || '',
        Number(t.scores?.D ?? 0),
        Number(t.scores?.I ?? 0),
        Number(t.scores?.S ?? 0),
        Number(t.scores?.C ?? 0),
        t.completedAt || '',
      ]),
    },
    {
      name: 'RESULTADOS_DETALHES',
      headers: ['ID', 'TesteID', 'Dimensao', 'Participante', 'Email', 'ConcluidoEm', 'Metricas', 'DadosJSON'],
      rows: enrichedTests.map(({ record: t, summary }) => [
        t.id || '',
        t.testType || '',
        summary.dimension,
        t.participantName || '',
        t.participantEmail || '',
        t.completedAt || '',
        summary.metricsSummary,
        summary.fullPayloadJson,
      ]),
    },
    {
      name: 'EMPRESAS',
      headers: ['ID', 'Nome', 'CNPJ', 'CodigoAcesso', 'Departamentos', 'CriadoEm'],
      rows: companies.map((c: any) => [
        c.id || '',
        c.name || '',
        c.cnpj || '',
        c.accessCode || '',
        (c.departmentList || []).join(', '),
        c.createdAt || '',
      ]),
    },
    {
      name: 'USUARIOS',
      headers: ['ID', 'Nome', 'Email', 'Perfil', 'Status', 'Empresa', 'Profissao', 'WhatsApp', 'CriadoEm'],
      rows: users.map((u: any) => [
        u.id || '',
        u.name || '',
        u.email || '',
        u.role || '',
        u.status || '',
        u.companyName || '',
        u.profissao || '',
        u.whatsapp || '',
        u.createdAt || '',
      ]),
    },
    {
      name: 'CONTRATOS_FATURAS',
      headers: ['Tipo', 'ID', 'Numero', 'Cliente', 'Email', 'Descricao', 'Valor', 'Vencimento', 'Status'],
      rows: [
        ...contracts.map((ct: any) => [
          'CONTRATO',
          ct.id || '',
          ct.contractNumber || '',
          ct.clientName || '',
          ct.clientEmail || '',
          ct.planOrPackageName || '',
          Number(ct.value || 0),
          ct.endDate || '',
          ct.status || '',
        ]),
        ...invoices.map((inv: any) => [
          'FATURA',
          inv.id || '',
          inv.invoiceNumber || '',
          inv.clientName || '',
          inv.clientEmail || '',
          inv.description || '',
          Number(inv.amount || 0),
          inv.dueDate || '',
          inv.status || '',
        ]),
      ],
    },
    {
      name: 'LINKS_CONVITE',
      headers: ['ID', 'Token', 'Tipo', 'Rotulo', 'Empresa', 'Testes', 'Usos', 'MaxUsos', 'Ativo', 'CriadoEm'],
      rows: links.map((lk: any) => [
        lk.id || '',
        lk.token || '',
        lk.type || '',
        lk.label || '',
        lk.companyName || '',
        (lk.testIds || []).join(', '),
        Number(lk.usedCount || 0),
        lk.maxUses === null ? 'Ilimitado' : lk.maxUses,
        lk.active ? 'SIM' : 'NAO',
        lk.createdAt || '',
      ]),
    },
    {
      name: 'CREDITOS_EMPRESAS',
      headers: ['EmpresaID', 'PlanoAtivo', 'LimiteMensal', 'BonusLiberado', 'AlocadoJSON', 'UsadoJSON'],
      rows: Object.keys(ledgersObj).map((cid) => {
        const l = ledgersObj[cid] || {};
        return [
          cid,
          l.activePlanName || '',
          l.monthlyPeopleLimit ?? '',
          l.includesBonusTests ? 'SIM' : 'NAO',
          JSON.stringify(l.allocated || {}),
          JSON.stringify(l.used || {}),
        ];
      }),
    },
    {
      name: 'ENTITLEMENTS',
      headers: ['ChaveUsuario', 'TestesLiberados', 'BonusLiberado', 'TotalCompras'],
      rows: Object.keys(entObj).map((uk) => {
        const ent = entObj[uk] || {};
        return [
          uk,
          (ent.unlockedTestIds || []).join(', '),
          ent.bonusTestsUnlocked ? 'SIM' : 'NAO',
          (ent.purchaseHistory || []).length,
        ];
      }),
    },
    {
      name: 'REGRAS_TESTES',
      headers: ['TesteID', 'Habilitado', 'ModoAcesso', 'PrecoAvulso'],
      rows: rules.map((r: any) => [
        r.testId || '',
        r.enabled ? 'SIM' : 'NAO',
        r.accessMode || 'paid',
        Number(r.standalonePrice || 0),
      ]),
    },
    {
      name: 'PACOTES_PLANOS',
      headers: ['Categoria', 'ID', 'Nome', 'Preco', 'Detalhes', 'Ativo'],
      rows: [
        ...pkgs.map((p: any) => [
          'PACOTE_PESSOAL',
          p.id || '',
          p.name || '',
          Number(p.price || 0),
          (p.testIds || []).join(', '),
          p.active ? 'SIM' : 'NAO',
        ]),
        ...plans.map((pl: any) => [
          'PLANO_EMPRESA',
          pl.id || '',
          pl.name || '',
          Number(pl.price || 0),
          pl.billingCycle || '',
          pl.active ? 'SIM' : 'NAO',
        ]),
      ],
    },
    {
      name: 'CONFIG',
      headers: ['Chave', 'Valor'],
      rows: [
        ['Revisao', Number(snapshot?.revision || 1)],
        ['AtualizadoEm', snapshot?.updatedAt || ''],
        ['Plataforma', settings.platformName || 'Assessment COMET'],
        ['DiasTolerancia', Number(settings.graceDaysOverdue ?? 5)],
      ],
    },
  ];
}

export function buildCometSpreadsheetXmlWorkbook(snapshot: any): string {
  return buildSpreadsheetXmlWorkbook(buildTabsFromSnapshot(snapshot));
}

export function buildTenantSpreadsheetXmlWorkbook(
  tenantSnapshot: any,
  _scope?: TenantScope
): string {
  return buildSpreadsheetXmlWorkbook(buildTabsFromSnapshot(tenantSnapshot));
}

export function buildCometSpreadsheetsBundle(
  snapshot: any,
  workbookNameOverride?: string
): {
  workbookXml: string;
  workbookName: string;
  csvFiles: Record<string, string>;
} {
  const tabs = buildTabsFromSnapshot(snapshot);
  const workbookXml = buildSpreadsheetXmlWorkbook(tabs);
  const csvMap: Record<string, string> = {};

  const tabToCsvFile: Record<string, string> = {
    AVALIACOES: 'avaliacoes.csv',
    RESULTADOS_DETALHES: 'resultados_detalhes.csv',
    EMPRESAS: 'empresas.csv',
    USUARIOS: 'usuarios.csv',
    CONTRATOS_FATURAS: 'financeiro.csv',
  };

  tabs.forEach((tab) => {
    const csvName = tabToCsvFile[tab.name];
    if (csvName) {
      csvMap[csvName] = toCsv(tab.headers, tab.rows);
    }
  });

  return {
    workbookXml,
    workbookName: workbookNameOverride || 'COMET_DATABASE_COMPLETO.xls',
    csvFiles: csvMap,
  };
}

export function formatBackupFileName(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `COMET-Backup-${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}_${pad(
    date.getHours()
  )}-${pad(date.getMinutes())}-${pad(date.getSeconds())}.json`;
}

export function formatSpreadsheetBackupFileName(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `COMET-Planilha-${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}_${pad(
    date.getHours()
  )}-${pad(date.getMinutes())}-${pad(date.getSeconds())}.xls`;
}

async function writeTextFile(dirHandle: any, fileName: string, content: string) {
  const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(content);
  await writable.close();
}

export async function saveServerLocalBackup(
  snapshot: any,
  options?: {
    createCheckpoint?: boolean;
    createSpreadsheetBackup?: boolean;
    tenantScope?: TenantScope | null;
  }
): Promise<{ ok: boolean; filesWritten: string[] }> {
  if (typeof fetch === 'undefined') return { ok: false, filesWritten: [] };
  try {
    const now = new Date();
    const scope = options?.tenantScope;
    const isScopedAccount = Boolean(scope && scope.role !== 'admin');
    const customWorkbookName = isScopedAccount
      ? `COMET_Dados_${slugifyFolderLabel(scope!.displayName || scope!.folderSlug, 36)}.xls`
      : undefined;

    const bundle = buildCometSpreadsheetsBundle(snapshot, customWorkbookName);
    const body: Record<string, unknown> = {
      snapshotJson: JSON.stringify(snapshot, null, 2),
      workbookXml: bundle.workbookXml,
      workbookName: bundle.workbookName,
      csvFiles: bundle.csvFiles,
    };

    if (isScopedAccount && scope) {
      body.tenantFolder = scope.folderSlug;
    } else if (!isScopedAccount && snapshot?.collections) {
      // Admin Master grava também cada pasta isolada (PJ e PF) simultaneamente no disco
      const tenantBundles = partitionSnapshotIntoTenantBundles(snapshot);
      body.tenantBackups = tenantBundles.map((tb) => {
        const tbWorkbookName = `COMET_Dados_${slugifyFolderLabel(tb.scope.displayName || tb.scope.folderSlug, 36)}.xls`;
        const tbSpread = buildCometSpreadsheetsBundle(tb.snapshot, tbWorkbookName);
        return {
          tenantFolder: tb.scope.folderSlug,
          snapshotJson: JSON.stringify(tb.snapshot, null, 2),
          workbookXml: tbSpread.workbookXml,
          workbookName: tbSpread.workbookName,
          csvFiles: tbSpread.csvFiles,
          ...(options?.createCheckpoint ? { checkpointName: formatBackupFileName(now) } : {}),
          ...(options?.createSpreadsheetBackup !== false
            ? { workbookBackupName: formatSpreadsheetBackupFileName(now) }
            : {}),
        };
      });
    }

    if (options?.createCheckpoint) {
      body.checkpointName = formatBackupFileName(now);
    }
    if (options?.createSpreadsheetBackup !== false) {
      body.workbookBackupName = formatSpreadsheetBackupFileName(now);
    }

    const res = await fetch('/api/local-backup/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { ok: false, filesWritten: [] };
    const json = await res.json().catch(() => null);
    return {
      ok: Boolean(json?.ok),
      filesWritten: Array.isArray(json?.filesWritten) ? json.filesWritten : [],
    };
  } catch {
    return { ok: false, filesWritten: [] };
  }
}

async function writeBundleToBrowserDir(
  targetDir: any,
  rootFileName: string,
  rootJson: string,
  bundle: { workbookXml: string; workbookName: string; csvFiles: Record<string, string> },
  checkpointName: string,
  spreadsheetBackupName: string,
  options?: { createCheckpoint?: boolean; createSpreadsheetBackup?: boolean },
  prefixLabel = ''
): Promise<string[]> {
  const written: string[] = [];
  await writeTextFile(targetDir, rootFileName, rootJson);
  written.push(`${prefixLabel}${rootFileName}`);

  if (options?.createCheckpoint !== false) {
    const ckDir = await targetDir.getDirectoryHandle('Checkpoints', { create: true });
    await writeTextFile(ckDir, checkpointName, rootJson);
    written.push(`${prefixLabel}Checkpoints/${checkpointName}`);
  }

  const sheetsDir = await targetDir.getDirectoryHandle('Planilhas', { create: true });
  await writeTextFile(sheetsDir, bundle.workbookName, bundle.workbookXml);
  written.push(`${prefixLabel}Planilhas/${bundle.workbookName}`);

  if (options?.createSpreadsheetBackup !== false) {
    const sheetsBackupDir = await sheetsDir.getDirectoryHandle('Backups_Planilhas', { create: true });
    await writeTextFile(sheetsBackupDir, spreadsheetBackupName, bundle.workbookXml);
    written.push(`${prefixLabel}Planilhas/Backups_Planilhas/${spreadsheetBackupName}`);
  }

  for (const [csvName, csvContent] of Object.entries(bundle.csvFiles)) {
    await writeTextFile(sheetsDir, csvName, csvContent);
    written.push(`${prefixLabel}Planilhas/${csvName}`);
  }
  return written;
}

export async function writeSnapshotToLocalFolder(
  snapshot: any,
  options?: {
    createCheckpoint?: boolean;
    createSpreadsheetBackup?: boolean;
    promptPermission?: boolean;
    downloadFallbackOnMissing?: boolean;
    saveToServer?: boolean;
    tenantScope?: TenantScope | null;
  }
): Promise<LocalFolderBackupResult> {
  const now = new Date();
  const checkpointName = formatBackupFileName(now);
  const spreadsheetBackupName = formatSpreadsheetBackupFileName(now);
  const scope = options?.tenantScope;
  const isScopedAccount = Boolean(scope && scope.role !== 'admin');
  const rootJson = JSON.stringify(snapshot, null, 2);
  const customWorkbookName = isScopedAccount
    ? `COMET_Dados_${slugifyFolderLabel(scope!.displayName || scope!.folderSlug, 36)}.xls`
    : undefined;
  const bundle = buildCometSpreadsheetsBundle(snapshot, customWorkbookName);
  const filesWritten: string[] = [];

  // 1. Sempre grava na pasta local do servidor (./local_backups ou ./local_backups/contas/<slug>)
  let serverSaved = false;
  if (options?.saveToServer !== false) {
    const srv = await saveServerLocalBackup(snapshot, {
      createCheckpoint: options?.createCheckpoint !== false,
      createSpreadsheetBackup: options?.createSpreadsheetBackup !== false,
      tenantScope: scope,
    });
    serverSaved = srv.ok;
    if (srv.ok) {
      srv.filesWritten.forEach((f) => filesWritten.push(`servidor/${f}`));
    }
  }

  // 2. Grava também na pasta física do navegador (File System Access API), se vinculada
  let folderName: string | undefined;
  try {
    const dirHandle = await getSavedDirHandle();
    if (dirHandle) {
      const perm = await checkDirPermission(dirHandle, Boolean(options?.promptPermission));
      if (perm === 'granted') {
        folderName = dirHandle.name;
        if (isScopedAccount && scope) {
          const contasDir = await dirHandle.getDirectoryHandle('Contas', { create: true });
          const tenantDir = await contasDir.getDirectoryHandle(scope.folderSlug, { create: true });
          const written = await writeBundleToBrowserDir(
            tenantDir,
            'tenant_data.json',
            rootJson,
            bundle,
            checkpointName,
            spreadsheetBackupName,
            options,
            `Contas/${scope.folderSlug}/`
          );
          filesWritten.push(...written);
        } else {
          const rootWritten = await writeBundleToBrowserDir(
            dirHandle,
            'comet_database_root.json',
            rootJson,
            bundle,
            checkpointName,
            spreadsheetBackupName,
            options
          );
          filesWritten.push(...rootWritten);

          if (snapshot?.collections) {
            const contasDir = await dirHandle.getDirectoryHandle('Contas', { create: true });
            const tenantBundles = partitionSnapshotIntoTenantBundles(snapshot);
            for (const tb of tenantBundles) {
              const tDir = await contasDir.getDirectoryHandle(tb.scope.folderSlug, { create: true });
              const tWbName = `COMET_Dados_${slugifyFolderLabel(tb.scope.displayName || tb.scope.folderSlug, 36)}.xls`;
              const tBundle = buildCometSpreadsheetsBundle(tb.snapshot, tWbName);
              const tWritten = await writeBundleToBrowserDir(
                tDir,
                'tenant_data.json',
                JSON.stringify(tb.snapshot, null, 2),
                tBundle,
                checkpointName,
                spreadsheetBackupName,
                options,
                `Contas/${tb.scope.folderSlug}/`
              );
              filesWritten.push(...tWritten);
            }
          }
        }
      }
    }
  } catch {
    // mantém sucesso caso servidor já tenha gravado
  }

  if (filesWritten.length > 0) {
    return {
      ok: true,
      folderName,
      checkpointName,
      spreadsheetBackupName,
      filesWritten,
      serverSaved,
      message: folderName
        ? `Backup salvo em "${folderName}" e na base local (${filesWritten.length} arquivo(s)).`
        : `Backup salvo na base local + planilha Excel (${filesWritten.length} arquivo(s)).`,
    };
  }

  if (options?.downloadFallbackOnMissing) {
    triggerJsonDownload(checkpointName, rootJson);
    return {
      ok: true,
      checkpointName,
      spreadsheetBackupName,
      filesWritten: [checkpointName],
      usedDownloadFallback: true,
      message: 'Backup baixado como arquivo JSON.',
    };
  }

  return {
    ok: false,
    checkpointName,
    spreadsheetBackupName,
    filesWritten,
    message: 'Nenhum destino local disponível.',
  };
}

export async function listServerLocalBackups(
  tenantScope?: TenantScope | null
): Promise<LocalFolderCheckpointEntry[]> {
  if (typeof fetch === 'undefined') return [];
  try {
    const params = new URLSearchParams();
    if (tenantScope && tenantScope.role !== 'admin') {
      params.set('tenantFolder', tenantScope.folderSlug);
    } else {
      params.set('includeTenants', '1');
    }
    const res = await fetch(`/api/local-backup/list?${params.toString()}`);
    if (!res.ok) return [];
    const data = await res.json().catch(() => null);
    if (!data || !Array.isArray(data.files)) return [];
    return data.files.map((f: any) => {
      const folderPrefix = f.tenantFolder ? `Conta ${f.tenantFolder}` : 'Servidor';
      return {
        id: f.id,
        name: f.name,
        locationLabel:
          f.scope === 'root'
            ? `${folderPrefix} (Base)`
            : f.scope === 'checkpoints'
            ? `${folderPrefix} / Checkpoints`
            : f.scope === 'planilhas_backups'
            ? `${folderPrefix} / Backups Planilhas`
            : `${folderPrefix} / Planilhas`,
        size: Number(f.size) || 0,
        lastUpdated: Number(f.lastUpdated) || Date.now(),
        isRoot: Boolean(f.isRoot),
        source: 'server_local',
        scope: f.scope,
        tenantFolder: f.tenantFolder,
        kind: f.kind,
      };
    });
  } catch {
    return [];
  }
}

export async function restoreServerLocalBackup(
  scope: 'root' | 'checkpoints',
  fileName: string,
  tenantFolder?: string
): Promise<any> {
  const qs = tenantFolder ? `?tenantFolder=${encodeURIComponent(tenantFolder)}` : '';
  const res = await fetch(
    `/api/local-backup/restore/${encodeURIComponent(scope)}/${encodeURIComponent(fileName)}${qs}`
  );
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok || !data?.snapshot) {
    throw new Error(data?.message || 'Não foi possível restaurar o backup local.');
  }
  return data.snapshot;
}

export async function listLocalFolderBackups(
  tenantScope?: TenantScope | null
): Promise<LocalFolderCheckpointEntry[]> {
  const entries: LocalFolderCheckpointEntry[] = [];
  try {
    const dirHandle = await getSavedDirHandle();
    if (!dirHandle) return entries;
    const perm = await checkDirPermission(dirHandle, false);
    if (perm !== 'granted') return entries;

    let targetRoot = dirHandle;
    let labelRoot = dirHandle.name;
    let rootFileName = 'comet_database_root.json';

    if (tenantScope && tenantScope.role !== 'admin') {
      const contasDir = await dirHandle.getDirectoryHandle('Contas').catch(() => null);
      if (!contasDir) return entries;
      const tDir = await contasDir.getDirectoryHandle(tenantScope.folderSlug).catch(() => null);
      if (!tDir) return entries;
      targetRoot = tDir;
      labelRoot = `${dirHandle.name}/Contas/${tenantScope.folderSlug}`;
      rootFileName = 'tenant_data.json';
    }

    try {
      const rootFileHandle = await targetRoot.getFileHandle(rootFileName);
      const rootFile = await rootFileHandle.getFile();
      entries.push({
        id: 'local::root',
        name: rootFile.name,
        locationLabel: labelRoot,
        size: rootFile.size,
        lastUpdated: rootFile.lastModified,
        isRoot: true,
        source: 'browser_folder',
        scope: 'root',
        ...(tenantScope && tenantScope.role !== 'admin' ? { tenantFolder: tenantScope.folderSlug } : {}),
        kind: 'json',
      });
    } catch {
      // ignore
    }

    try {
      const ckDir = await targetRoot.getDirectoryHandle('Checkpoints');
      for await (const [name, handle] of (ckDir as any).entries()) {
        if (handle.kind === 'file' && name.toLowerCase().endsWith('.json')) {
          const f = await handle.getFile();
          entries.push({
            id: `local::ck::${name}`,
            name,
            locationLabel: `${labelRoot}/Checkpoints`,
            size: f.size,
            lastUpdated: f.lastModified,
            isRoot: false,
            source: 'browser_folder',
            scope: 'checkpoints',
            ...(tenantScope && tenantScope.role !== 'admin' ? { tenantFolder: tenantScope.folderSlug } : {}),
            kind: 'json',
          });
        }
      }
    } catch {
      // ignore
    }

    try {
      const sheetsDir = await targetRoot.getDirectoryHandle('Planilhas');
      const bkDir = await sheetsDir.getDirectoryHandle('Backups_Planilhas');
      for await (const [name, handle] of (bkDir as any).entries()) {
        if (handle.kind === 'file' && name.toLowerCase().endsWith('.xls')) {
          const f = await handle.getFile();
          entries.push({
            id: `local::xls::${name}`,
            name,
            locationLabel: `${labelRoot}/Planilhas/Backups_Planilhas`,
            size: f.size,
            lastUpdated: f.lastModified,
            isRoot: false,
            source: 'browser_folder',
            scope: 'planilhas_backups',
            ...(tenantScope && tenantScope.role !== 'admin' ? { tenantFolder: tenantScope.folderSlug } : {}),
            kind: 'xls',
          });
        }
      }
    } catch {
      // ignore
    }
  } catch {
    // ignore
  }
  entries.sort((a, b) => b.lastUpdated - a.lastUpdated);
  return entries;
}

export async function readLocalFolderCheckpoint(
  entry: LocalFolderCheckpointEntry
): Promise<any> {
  if (entry.source === 'server_local' && (entry.scope === 'root' || entry.scope === 'checkpoints')) {
    return restoreServerLocalBackup(entry.scope, entry.name, entry.tenantFolder);
  }
  const dirHandle = await getSavedDirHandle();
  if (!dirHandle) {
    throw new Error('Nenhuma pasta local conectada.');
  }
  const perm = await checkDirPermission(dirHandle, true);
  if (perm !== 'granted') {
    throw new Error('Permissão negada para ler a pasta local.');
  }

  let targetRoot = dirHandle;
  if (entry.tenantFolder) {
    const contasDir = await dirHandle.getDirectoryHandle('Contas');
    targetRoot = await contasDir.getDirectoryHandle(entry.tenantFolder);
  }

  let fileHandle: any;
  if (entry.isRoot) {
    fileHandle = await targetRoot.getFileHandle(entry.name);
  } else {
    const ckDir = await targetRoot.getDirectoryHandle('Checkpoints');
    fileHandle = await ckDir.getFileHandle(entry.name);
  }
  const file = await fileHandle.getFile();
  const text = await file.text();
  return JSON.parse(text);
}

export function triggerFileDownload(fileName: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function triggerJsonDownload(fileName: string, content: string) {
  triggerFileDownload(fileName, content, 'application/json;charset=utf-8');
}

export function triggerSpreadsheetDownload(fileName: string, xmlContent: string) {
  triggerFileDownload(fileName, xmlContent, 'application/vnd.ms-excel;charset=utf-8');
}

export function exportCompletedTestsToExcel(
  tests: CompletedTestRecord[],
  fileNamePrefix = 'COMET-Meus-Resultados'
) {
  const enriched = tests.map((t) => ({
    record: t,
    summary: extractCompletedTestSummary(t),
  }));

  const xml = buildSpreadsheetXmlWorkbook([
    {
      name: 'RESUMO_RESULTADOS',
      headers: [
        'Data',
        'Dimensao',
        'Teste',
        'Codigo',
        'Participante',
        'Sintese',
        'Metricas',
        'D',
        'I',
        'S',
        'C',
      ],
      rows: enriched.map(({ record: t, summary }) => [
        t.completedAt ? new Date(t.completedAt).toLocaleString('pt-BR') : '',
        summary.dimension,
        t.testTitle || '',
        summary.testCode,
        t.participantName || '',
        summary.synthesis,
        summary.metricsSummary,
        Number(t.scores?.D ?? 0),
        Number(t.scores?.I ?? 0),
        Number(t.scores?.S ?? 0),
        Number(t.scores?.C ?? 0),
      ]),
    },
    {
      name: 'DADOS_COMPLETOS',
      headers: ['ID', 'TesteID', 'Dimensao', 'ConcluidoEm', 'Metricas', 'DadosJSON'],
      rows: enriched.map(({ record: t, summary }) => [
        t.id,
        t.testType,
        summary.dimension,
        t.completedAt,
        summary.metricsSummary,
        summary.fullPayloadJson,
      ]),
    },
  ]);

  const dateTag = new Date().toISOString().slice(0, 10);
  triggerSpreadsheetDownload(`${fileNamePrefix}-${dateTag}.xls`, xml);
}

export function exportCompletedTestsToJson(
  tests: CompletedTestRecord[],
  fileNamePrefix = 'COMET-Meus-Resultados'
) {
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerJsonDownload(
    `${fileNamePrefix}-${dateTag}.json`,
    JSON.stringify(
      {
        app: 'ASSESSMENT_COMET',
        exportedAt: new Date().toISOString(),
        total: tests.length,
        completedTests: tests,
      },
      null,
      2
    )
  );
}
