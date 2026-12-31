import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ALL_COMET_TESTS_SUMMARY,
  getCatalogPromptForAI,
} from './catalogSummary.js';
import {
  createRateLimiter,
  getStorageBackendMode,
  requireAdmin,
  requireAuth,
} from './backendEngine.js';
import { registerAuthAndDataRoutes } from './authAndDataRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const geminiAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    })
  : null;

// Áudio pré-gravado (gemini-3.5-transcribe) exige apiVersion v1beta no SDK >= 3.0.0.
const audioGeminiAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
    })
  : null;

const sleepMs = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let hydrogenCooldownUntil = 0;

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      const timeoutErr: any = new Error(`Tempo limite excedido (${label}).`);
      timeoutErr.status = 503;
      timeoutErr.name = 'TimeoutError';
      reject(timeoutErr);
    }, timeoutMs);
  });

  // Evita UnhandledPromiseRejection caso o SDK resolva/rejeite após o timeout.
  promise.catch(() => {});

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
};

const extractGeminiStatusCode = (err: any): number => {
  if (typeof err?.status === 'number' && err.status >= 400 && err.status < 600) {
    return err.status;
  }
  const msg = String(err?.message || '');
  const match = msg.match(/"code"\s*:\s*(\d{3})/);
  if (match) {
    const parsed = Number(match[1]);
    if (parsed >= 400 && parsed < 600) return parsed;
  }
  return 500;
};

const isTransientGeminiError = (err: any): boolean => {
  const code = extractGeminiStatusCode(err);
  const name = String(err?.name || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === 503 ||
    code === 429 ||
    code === 502 ||
    code === 500 ||
    name.includes('timeout') ||
    msg.includes('timeout') ||
    msg.includes('timed out') ||
    msg.includes('tempo limite') ||
    msg.includes('aborted') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('resource_exhausted') ||
    msg.includes('overloaded') ||
    msg.includes('temporarily') ||
    msg.includes('fetch failed') ||
    msg.includes('econnreset')
  );
};

const formatFriendlyIanError = (err: any): { statusCode: number; message: string; retryable: boolean } => {
  const statusCode = extractGeminiStatusCode(err);
  if (statusCode === 400 || statusCode === 403) {
    return {
      statusCode,
      message:
        'A chave da API Gemini está ausente, inválida ou sem permissão no momento. Verifique em Settings > Secrets.',
      retryable: false,
    };
  }
  if (statusCode === 429) {
    return {
      statusCode,
      message:
        'A camada gratuita do Google Gemini atingiu o limite momentâneo de requisições. Aguarde alguns segundos e clique em "Tentar novamente".',
      retryable: true,
    };
  }
  if (statusCode === 503 || statusCode === 502) {
    return {
      statusCode,
      message:
        'Os modelos gratuitos do Google Gemini estão passando por um pico temporário de acessos neste momento. Clique em "Tentar novamente".',
      retryable: true,
    };
  }
  return {
    statusCode,
    message:
      'Houve uma instabilidade momentânea ao consultar a IA do IAN. Clique em "Tentar novamente".',
    retryable: true,
  };
};

const extractJsonPayload = (rawText: string): string => {
  const trimmed = rawText.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
};

export async function createExpressApp(options?: { isServerless?: boolean }) {
  const isServerless = Boolean(options?.isServerless || process.env.VERCEL);
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '4mb' }));

  const aiLimiter = createRateLimiter({ windowMs: 60_000, max: 30, keyPrefix: 'ai' });

  // Rotas de autenticação (Cookie HttpOnly) e motor de dados em tempo real
  registerAuthAndDataRoutes(app);

  // API Route: Proxy administrativo restrito para diagnóstico/sincronização Google Apps Script (sempre usando variáveis de servidor)
  const GAS_GET_ACTIONS = new Set(['ping', 'test', 'get', 'list_files', 'get_file', 'list_tenants', 'check_version', 'get_delta', 'get_kv']);
  const GAS_ADMIN_ONLY_ACTIONS = new Set(['SET_API_SECRET', 'sync_all_tenants', 'list_tenants', 'reset_real_database']);

  app.post('/api/drive-proxy', requireAdmin, async (req, res) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 50000);

    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const action = String(body.action || 'get').trim();
      const rawUrl = String(process.env.GAS_WEBAPP_URL || '').trim();
      const session = (req as any).cometSession;
      const tenantScope: Record<string, unknown> =
        body.tenantScope && typeof body.tenantScope === 'object'
          ? (body.tenantScope as Record<string, unknown>)
          : { role: session?.role || 'pessoal', tenantKey: session?.tenantKey || '_admin_master' };

      if (GAS_ADMIN_ONLY_ACTIONS.has(action) && session?.role !== 'admin') {
        clearTimeout(timeoutId);
        return res.status(403).json({
          status: 'forbidden',
          statusCode: 403,
          message: 'Ação restrita ao Administrador Master.',
        });
      }

      if (!rawUrl) {
        clearTimeout(timeoutId);
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message: 'URL do Google Apps Script (/exec) não informada.',
        });
      }

      let normalizedUrl = rawUrl.replace(/\/u\/\d+\//g, '/').trim();
      if (normalizedUrl.includes('script.google.com/d/') || normalizedUrl.includes('/edit')) {
        clearTimeout(timeoutId);
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message:
            'A URL informada é a de edição do projeto. Implante como "App da Web" e cole a URL terminada em /exec.',
        });
      }

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(normalizedUrl);
      } catch {
        clearTimeout(timeoutId);
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message: 'URL do Google Apps Script inválida.',
        });
      }

      if (
        parsedUrl.protocol !== 'https:' ||
        (parsedUrl.hostname !== 'script.google.com' &&
          parsedUrl.hostname !== 'script.googleusercontent.com')
      ) {
        clearTimeout(timeoutId);
        return res.status(400).json({
          status: 'error',
          statusCode: 400,
          message: 'Host inválido. Utilize apenas URL oficial HTTPS do Google Apps Script.',
        });
      }

      const effectiveToken = String(process.env.DRIVE_API_SECRET || '').trim();

      let fetchUrl = parsedUrl.toString();
      const fetchOptions: RequestInit = {
        redirect: 'follow',
        signal: controller.signal,
      };

      if (GAS_GET_ACTIONS.has(action)) {
        const urlObj = new URL(fetchUrl);
        urlObj.searchParams.set('action', action);
        if (effectiveToken) urlObj.searchParams.set('token', effectiveToken);
        if (typeof body.fileName === 'string' && body.fileName) {
          urlObj.searchParams.set('fileName', body.fileName);
        }
        if (body.nocache) urlObj.searchParams.set('nocache', '1');
        if (tenantScope) {
          if (tenantScope.role) urlObj.searchParams.set('tenantRole', String(tenantScope.role));
          if (tenantScope.accountType) urlObj.searchParams.set('accountType', String(tenantScope.accountType));
          if (tenantScope.tenantKey) urlObj.searchParams.set('tenantKey', String(tenantScope.tenantKey));
          if (tenantScope.folderSlug) urlObj.searchParams.set('folderSlug', String(tenantScope.folderSlug));
          if (tenantScope.displayName) urlObj.searchParams.set('displayName', String(tenantScope.displayName));
          if (tenantScope.companyId) urlObj.searchParams.set('companyId', String(tenantScope.companyId));
          if (tenantScope.userEmail) urlObj.searchParams.set('userEmail', String(tenantScope.userEmail));
          if (tenantScope.userId) urlObj.searchParams.set('userId', String(tenantScope.userId));
        }
        urlObj.searchParams.set('t', String(Date.now()));
        fetchUrl = urlObj.toString();
        fetchOptions.method = 'GET';
        fetchOptions.headers = { Accept: 'application/json, text/plain, */*' };
      } else {
        const forwardPayload: Record<string, unknown> = { ...body, action };
        delete forwardPayload.targetUrl;
        delete forwardPayload.apiToken;
        if (effectiveToken && !forwardPayload.token) {
          forwardPayload.token = effectiveToken;
        }
        fetchOptions.method = 'POST';
        fetchOptions.headers = {
          'Content-Type': 'text/plain;charset=utf-8',
          Accept: 'application/json, text/plain, */*',
        };
        fetchOptions.body = JSON.stringify(forwardPayload);
      }

      const gasRes = await fetch(fetchUrl, fetchOptions);
      clearTimeout(timeoutId);
      const rawText = await gasRes.text();
      const trimmed = rawText.trim();

      if (
        trimmed.startsWith('<!DOCTYPE') ||
        trimmed.startsWith('<html') ||
        trimmed.startsWith('<HTML')
      ) {
        return res.status(502).json({
          status: 'error',
          statusCode: 502,
          message:
            'O Google Apps Script retornou HTML em vez de JSON. Confirme em Implantar > Gerenciar implantações: Tipo "App da Web", Executar como "Eu" e Quem tem acesso "Qualquer pessoa".',
        });
      }

      if (trimmed.includes('A server error has occurred')) {
        return res.status(502).json({
          status: 'error',
          statusCode: 502,
          message:
            'O Google Apps Script retornou erro interno. Publique uma nova versão em Implantar > Gerenciar implantações > Editar > Nova versão.',
        });
      }

      try {
        const parsedJson = JSON.parse(rawText);
        const rawStatusCode =
          typeof parsedJson.statusCode === 'number' &&
          parsedJson.statusCode >= 400 &&
          parsedJson.statusCode < 600
            ? parsedJson.statusCode
            : gasRes.ok
            ? 200
            : gasRes.status;
        // Nunca propaga 401 do Apps Script como 401 da API — 401 no app indica sessão COMET expirada.
        const statusCode = rawStatusCode === 401 ? 502 : rawStatusCode;
        return res.status(statusCode).json(parsedJson);
      } catch {
        return res.status(gasRes.ok ? 200 : gasRes.status).json({
          status: gasRes.ok ? 'success' : 'error',
          raw: rawText,
        });
      }
    } catch (err: any) {
      clearTimeout(timeoutId);
      const isTimeout = err?.name === 'AbortError';
      return res.status(isTimeout ? 504 : 500).json({
        status: 'error',
        statusCode: isTimeout ? 504 : 500,
        message: isTimeout
          ? 'Tempo limite excedido (55s) ao aguardar o Google Apps Script.'
          : err?.message || 'Falha no proxy de conexão com o Google Apps Script.',
      });
    }
  });

  // =========================================================================
  // API Route: Backup Local Confinado em Disco (./local_backups/* e ./local_backups/contas/<slug>/*)
  // =========================================================================
  const BACKUPS_BASE_DIR = path.resolve(__dirname, 'local_backups');
  const CONTAS_BACKUPS_BASE_DIR = path.resolve(BACKUPS_BASE_DIR, 'contas');

  type BackupScopeName = 'root' | 'checkpoints' | 'planilhas' | 'planilhas_backups';

  function sanitizeTenantFolderSlug(raw: unknown): string | null {
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed || trimmed === '_Admin_Master') return null;
    if (!/^[a-zA-Z0-9_-]{3,80}$/.test(trimmed)) return null;
    return trimmed;
  }

  function getScopedDirsForTenant(tenantFolder: string | null): Record<BackupScopeName, string> | null {
    if (!tenantFolder) {
      return {
        root: BACKUPS_BASE_DIR,
        checkpoints: path.resolve(BACKUPS_BASE_DIR, 'checkpoints'),
        planilhas: path.resolve(BACKUPS_BASE_DIR, 'planilhas'),
        planilhas_backups: path.resolve(BACKUPS_BASE_DIR, 'planilhas', 'backups'),
      };
    }
    const tenantBase = path.resolve(CONTAS_BACKUPS_BASE_DIR, tenantFolder);
    if (!tenantBase.startsWith(CONTAS_BACKUPS_BASE_DIR + path.sep)) {
      return null;
    }
    return {
      root: tenantBase,
      checkpoints: path.resolve(tenantBase, 'checkpoints'),
      planilhas: path.resolve(tenantBase, 'planilhas'),
      planilhas_backups: path.resolve(tenantBase, 'planilhas', 'backups'),
    };
  }

  function ensureLocalBackupDirs(tenantFolder: string | null = null): Record<BackupScopeName, string> | null {
    const dirs = getScopedDirsForTenant(tenantFolder);
    if (!dirs) return null;
    Object.values(dirs).forEach((dir) => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });
    return dirs;
  }

  function resolveConfinedBackupPath(
    dirs: Record<BackupScopeName, string>,
    scope: string,
    rawFileName: string,
    allowedExtensions?: string[]
  ): { ok: true; filePath: string; safeName: string } | { ok: false; error: string } {
    const baseDir = dirs[scope as BackupScopeName];
    if (!baseDir) {
      return { ok: false, error: 'Escopo de backup inválido.' };
    }
    const trimmed = String(rawFileName || '').trim();
    if (
      !trimmed ||
      trimmed.includes('/') ||
      trimmed.includes('\\') ||
      trimmed.includes('..') ||
      trimmed.includes('\0')
    ) {
      return { ok: false, error: 'Nome de arquivo inválido.' };
    }
    const safeName = path.basename(trimmed).replace(/[^a-zA-Z0-9._-]/g, '_');
    if (!safeName || safeName.startsWith('.')) {
      return { ok: false, error: 'Nome de arquivo inválido.' };
    }
    if (allowedExtensions && allowedExtensions.length > 0) {
      const lower = safeName.toLowerCase();
      if (!allowedExtensions.some((ext) => lower.endsWith(ext))) {
        return { ok: false, error: 'Extensão de arquivo não permitida.' };
      }
    }
    const resolvedPath = path.resolve(baseDir, safeName);
    if (!resolvedPath.startsWith(baseDir + path.sep)) {
      return { ok: false, error: 'Caminho fora do diretório confinado.' };
    }
    return { ok: true, filePath: resolvedPath, safeName };
  }

  function pruneOldFilesInDir(dirPath: string, maxKeep = 40) {
    try {
      if (!fs.existsSync(dirPath)) return;
      const entries = fs
        .readdirSync(dirPath, { withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => {
          const full = path.resolve(dirPath, e.name);
          const stat = fs.statSync(full);
          return { full, mtimeMs: stat.mtimeMs };
        })
        .sort((a, b) => b.mtimeMs - a.mtimeMs);

      entries.slice(maxKeep).forEach((item) => {
        try {
          fs.unlinkSync(item.full);
        } catch {
          // ignore
        }
      });
    } catch {
      // ignore
    }
  }

  function writeScopedBackupPayload(
    dirs: Record<BackupScopeName, string>,
    payload: Record<string, any>,
    prefixLabel = ''
  ): string[] {
    const filesWritten: string[] = [];
    const snapshotJson =
      typeof payload.snapshotJson === 'string'
        ? payload.snapshotJson
        : payload.snapshot
        ? JSON.stringify(payload.snapshot, null, 2)
        : '';

    if (!snapshotJson) return filesWritten;

    const rootFileName = prefixLabel ? 'tenant_data.json' : 'comet_database_root.json';
    const rootTarget = resolveConfinedBackupPath(dirs, 'root', rootFileName, ['.json']);
    if (rootTarget.ok) {
      fs.writeFileSync(rootTarget.filePath, snapshotJson, 'utf8');
      filesWritten.push(`${prefixLabel}${rootTarget.safeName}`);
    }

    if (typeof payload.checkpointName === 'string' && payload.checkpointName.trim()) {
      const ckTarget = resolveConfinedBackupPath(dirs, 'checkpoints', payload.checkpointName, ['.json']);
      if (ckTarget.ok) {
        fs.writeFileSync(ckTarget.filePath, snapshotJson, 'utf8');
        filesWritten.push(`${prefixLabel}checkpoints/${ckTarget.safeName}`);
        pruneOldFilesInDir(dirs.checkpoints, 40);
      }
    }

    if (typeof payload.workbookXml === 'string' && payload.workbookXml.trim()) {
      const xlsName =
        typeof payload.workbookName === 'string' && payload.workbookName.trim()
          ? payload.workbookName
          : 'COMET_DATABASE_COMPLETO.xls';
      const xlsTarget = resolveConfinedBackupPath(dirs, 'planilhas', xlsName, ['.xls', '.xml']);
      if (xlsTarget.ok) {
        fs.writeFileSync(xlsTarget.filePath, payload.workbookXml, 'utf8');
        filesWritten.push(`${prefixLabel}planilhas/${xlsTarget.safeName}`);
      }

      if (typeof payload.workbookBackupName === 'string' && payload.workbookBackupName.trim()) {
        const xlsBkTarget = resolveConfinedBackupPath(
          dirs,
          'planilhas_backups',
          payload.workbookBackupName,
          ['.xls', '.xml']
        );
        if (xlsBkTarget.ok) {
          fs.writeFileSync(xlsBkTarget.filePath, payload.workbookXml, 'utf8');
          filesWritten.push(`${prefixLabel}planilhas/backups/${xlsBkTarget.safeName}`);
          pruneOldFilesInDir(dirs.planilhas_backups, 40);
        }
      }
    }

    if (payload.csvFiles && typeof payload.csvFiles === 'object') {
      for (const [csvName, csvContent] of Object.entries(payload.csvFiles)) {
        if (typeof csvContent !== 'string') continue;
        const csvTarget = resolveConfinedBackupPath(dirs, 'planilhas', csvName, ['.csv']);
        if (csvTarget.ok) {
          fs.writeFileSync(csvTarget.filePath, csvContent, 'utf8');
          filesWritten.push(`${prefixLabel}planilhas/${csvTarget.safeName}`);
        }
      }
    }

    return filesWritten;
  }

  app.post('/api/local-backup/save', requireAdmin, (req, res) => {
    if (isServerless) {
      return res.status(410).json({ ok: false, message: 'Backup em disco local desativado em ambiente serverless. Utilize o motor Drive/Sheets.' });
    }
    try {
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const hasRawTenant = typeof body.tenantFolder === 'string' && body.tenantFolder.trim() !== '' && body.tenantFolder !== '_Admin_Master';
      const tenantFolder = sanitizeTenantFolderSlug(body.tenantFolder);
      if (hasRawTenant && !tenantFolder) {
        return res.status(400).json({ ok: false, message: 'Pasta de conta isolada inválida.' });
      }

      const dirs = ensureLocalBackupDirs(tenantFolder);
      if (!dirs) {
        return res.status(400).json({ ok: false, message: 'Caminho de backup inválido.' });
      }

      const snapshotJson =
        typeof body.snapshotJson === 'string'
          ? body.snapshotJson
          : body.snapshot
          ? JSON.stringify(body.snapshot, null, 2)
          : '';

      if (!snapshotJson) {
        return res.status(400).json({ ok: false, message: 'Snapshot ausente.' });
      }

      const filesWritten = writeScopedBackupPayload(
        dirs,
        body,
        tenantFolder ? `contas/${tenantFolder}/` : ''
      );

      // Se Admin enviar pacotes particionados das contas (PJ/PF), grava cada pasta isolada localmente
      if (!tenantFolder && Array.isArray(body.tenantBackups)) {
        for (const tb of body.tenantBackups) {
          if (!tb || typeof tb !== 'object') continue;
          const tbFolder = sanitizeTenantFolderSlug(tb.tenantFolder);
          if (!tbFolder) continue;
          const tbDirs = ensureLocalBackupDirs(tbFolder);
          if (!tbDirs) continue;
          const tbFiles = writeScopedBackupPayload(tbDirs, tb, `contas/${tbFolder}/`);
          filesWritten.push(...tbFiles);
        }
      }

      return res.json({
        ok: true,
        filesWritten,
        savedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      return res.status(500).json({
        ok: false,
        message: err?.message || 'Erro ao gravar backup local no servidor.',
      });
    }
  });

  app.get('/api/local-backup/list', requireAdmin, (req, res) => {
    if (isServerless) {
      return res.json({ ok: true, files: [], message: 'Backup em disco local desativado em ambiente serverless.' });
    }
    try {
      const rawTenant = typeof req.query.tenantFolder === 'string' ? req.query.tenantFolder : '';
      const hasRawTenant = rawTenant.trim() !== '' && rawTenant !== '_Admin_Master';
      const tenantFolder = sanitizeTenantFolderSlug(rawTenant);
      if (hasRawTenant && !tenantFolder) {
        return res.status(400).json({ ok: false, files: [], message: 'Pasta de conta inválida.' });
      }

      const dirs = ensureLocalBackupDirs(tenantFolder);
      if (!dirs) {
        return res.status(400).json({ ok: false, files: [], message: 'Escopo inválido.' });
      }

      const entries: Array<{
        id: string;
        scope: BackupScopeName;
        tenantFolder?: string;
        name: string;
        size: number;
        lastUpdated: number;
        isRoot: boolean;
        kind: 'json' | 'xls' | 'csv';
      }> = [];

      const collectFromScope = (
        targetDirs: Record<BackupScopeName, string>,
        scope: BackupScopeName,
        extensions: string[],
        folderTag?: string
      ) => {
        const dir = targetDirs[scope];
        if (!fs.existsSync(dir)) return;
        const items = fs.readdirSync(dir, { withFileTypes: true });
        items.forEach((entry) => {
          if (!entry.isFile()) return;
          const lower = entry.name.toLowerCase();
          if (!extensions.some((ext) => lower.endsWith(ext))) return;
          const full = path.resolve(dir, entry.name);
          if (!full.startsWith(dir + path.sep)) return;
          const stat = fs.statSync(full);
          entries.push({
            id: `srv::${folderTag || 'master'}::${scope}::${entry.name}`,
            scope,
            ...(folderTag ? { tenantFolder: folderTag } : {}),
            name: entry.name,
            size: stat.size,
            lastUpdated: stat.mtimeMs,
            isRoot: scope === 'root' && (entry.name === 'comet_database_root.json' || entry.name === 'tenant_data.json'),
            kind: lower.endsWith('.xls') || lower.endsWith('.xml') ? 'xls' : lower.endsWith('.csv') ? 'csv' : 'json',
          });
        });
      };

      collectFromScope(dirs, 'root', ['.json'], tenantFolder || undefined);
      collectFromScope(dirs, 'checkpoints', ['.json'], tenantFolder || undefined);
      collectFromScope(dirs, 'planilhas', ['.xls', '.csv'], tenantFolder || undefined);
      collectFromScope(dirs, 'planilhas_backups', ['.xls'], tenantFolder || undefined);

      // Se admin e existir ./local_backups/contas/, inclui também as planilhas/JSONs isolados por conta
      if (!tenantFolder && req.query.includeTenants === '1' && fs.existsSync(CONTAS_BACKUPS_BASE_DIR)) {
        const subFolders = fs.readdirSync(CONTAS_BACKUPS_BASE_DIR, { withFileTypes: true });
        subFolders.forEach((sub) => {
          if (!sub.isDirectory()) return;
          const safeSlug = sanitizeTenantFolderSlug(sub.name);
          if (!safeSlug) return;
          const subDirs = getScopedDirsForTenant(safeSlug);
          if (!subDirs) return;
          collectFromScope(subDirs, 'planilhas', ['.xls'], safeSlug);
          collectFromScope(subDirs, 'planilhas_backups', ['.xls'], safeSlug);
        });
      }

      entries.sort((a, b) => b.lastUpdated - a.lastUpdated);
      return res.json({ ok: true, files: entries });
    } catch (err: any) {
      return res.status(500).json({ ok: false, files: [], message: err?.message || 'Erro ao listar backups.' });
    }
  });

  app.get('/api/local-backup/restore/:scope/:fileName', requireAdmin, (req, res) => {
    if (isServerless) {
      return res.status(410).json({ ok: false, message: 'Backup em disco local desativado em ambiente serverless.' });
    }
    try {
      const rawTenant = typeof req.query.tenantFolder === 'string' ? req.query.tenantFolder : '';
      const hasRawTenant = rawTenant.trim() !== '' && rawTenant !== '_Admin_Master';
      const tenantFolder = sanitizeTenantFolderSlug(rawTenant);
      if (hasRawTenant && !tenantFolder) {
        return res.status(400).json({ ok: false, message: 'Pasta de conta inválida.' });
      }
      const dirs = ensureLocalBackupDirs(tenantFolder);
      if (!dirs) {
        return res.status(400).json({ ok: false, message: 'Escopo inválido.' });
      }
      const scope = String(req.params.scope || '');
      if (scope !== 'root' && scope !== 'checkpoints') {
        return res.status(400).json({ ok: false, message: 'Somente snapshots JSON podem ser restaurados.' });
      }
      const target = resolveConfinedBackupPath(dirs, scope, req.params.fileName, ['.json']);
      if (!target.ok) {
        return res.status(400).json({ ok: false, message: target.error });
      }
      if (!fs.existsSync(target.filePath)) {
        return res.status(404).json({ ok: false, message: 'Backup não encontrado.' });
      }
      const raw = fs.readFileSync(target.filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return res.json({ ok: true, snapshot: parsed });
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Erro ao restaurar backup.' });
    }
  });

  app.get('/api/local-backup/download/:scope/:fileName', requireAdmin, (req, res) => {
    if (isServerless) {
      return res.status(410).json({ ok: false, message: 'Backup em disco local desativado em ambiente serverless.' });
    }
    try {
      const rawTenant = typeof req.query.tenantFolder === 'string' ? req.query.tenantFolder : '';
      const hasRawTenant = rawTenant.trim() !== '' && rawTenant !== '_Admin_Master';
      const tenantFolder = sanitizeTenantFolderSlug(rawTenant);
      if (hasRawTenant && !tenantFolder) {
        return res.status(400).json({ ok: false, message: 'Pasta de conta inválida.' });
      }
      const dirs = ensureLocalBackupDirs(tenantFolder);
      if (!dirs) {
        return res.status(400).json({ ok: false, message: 'Escopo inválido.' });
      }
      const scope = String(req.params.scope || '');
      const target = resolveConfinedBackupPath(dirs, scope, req.params.fileName, ['.json', '.xls', '.xml', '.csv']);
      if (!target.ok) {
        return res.status(400).json({ ok: false, message: target.error });
      }
      if (!fs.existsSync(target.filePath)) {
        return res.status(404).json({ ok: false, message: 'Arquivo não encontrado.' });
      }
      return res.download(target.filePath, target.safeName);
    } catch (err: any) {
      return res.status(500).json({ ok: false, message: err?.message || 'Erro ao baixar arquivo.' });
    }
  });

  // API Route: AI-powered PDI generation using Gemini API
  app.post('/api/pdi', requireAuth, aiLimiter, async (req, res) => {
    try {
      const input = req.body;
      const apiKey = process.env.GEMINI_API_KEY || '';

      if (!apiKey) {
        console.warn('GEMINI_API_KEY is not set in environment. Falling back to local fallback.');
        return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
      }

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `
Você atua como um Coach Executivo Sênior, Mentor de Carreira e Especialista na Metodologia Comportamental DISC.
Sua missão é analisar minuciosamente o perfil comportamental do participante, cruzar com a sua meta profissional declarada e elaborar um Plano de Desenvolvimento Individual (PDI) prático, assertivo e de alto impacto em Português do Brasil.

DADOS DO PARTICIPANTE:
- Nome: ${input.userName || 'Profissional'}
- Cargo Atual: ${input.userRole || 'Não informado'}
- Objetivo de Carreira / Desafio Atual: "${input.targetGoal || 'Evolução de carreira e liderança'}"
- Perfil DISC Predominante: ${input.profileTitle} (${input.profileCode}) - ${input.archetype}
- Distribuição Percentual DISC:
  * Dominância (D): ${input.percentages?.D ?? 0}% (Foco em resultados, velocidade, controle e desafios)
  * Influência (I): ${input.percentages?.I ?? 0}% (Foco em pessoas, comunicação, persuasão e conexões)
  * Estabilidade (S): ${input.percentages?.S ?? 0}% (Foco em processos constantes, harmonia, empatia e ritmo)
  * Conformidade (C): ${input.percentages?.C ?? 0}% (Foco em precisão técnica, lógica, regras e auditoria)

${input.strengths ? `- Forças Naturais: ${input.strengths.join(', ')}` : ''}
${input.blindSpots ? `- Pontos Cegos Típicos: ${input.blindSpots.join(', ')}` : ''}

DIRETRIZES DO PDI:
1. O plano DEVE ser 100% customizado para impulsionar o participante a alcançar especificamente a meta: "${input.targetGoal}".
2. Alerte sobre armadilhas comportamentais típicas do perfil ${input.profileCode} durante essa transição ou meta.
3. As 3 metas trimestrais devem ser sequenciais e conter ações práticas ("actionableHabits") do dia a dia.
4. O plano de comunicação deve instruir como o participante deve adaptar sua comunicação com pares, liderança e clientes de perfis D, I, S e C.
5. Indique livros ou competências renomadas de mercado alinhadas ao momento.

Responda ESTRITAMENTE em formato JSON com este schema:
{
  "executiveSummary": "Um parágrafo conciso, analítico e inspirador avaliando o momento comportamental e a principal alavanca para atingir a meta.",
  "quarterGoals": [
    {
      "title": "Meta Trimestral 1",
      "description": "Explicação estratégica do motivo desta meta ser a base do avanço.",
      "actionableHabits": [
        "Hábito ou ação prática 1",
        "Hábito ou ação prática 2",
        "Hábito ou ação prática 3"
      ]
    },
    {
      "title": "Meta Trimestral 2",
      "description": "Explicação estratégica de consolidação.",
      "actionableHabits": [
        "Hábito ou ação prática 1",
        "Hábito ou ação prática 2"
      ]
    },
    {
      "title": "Meta Trimestral 3",
      "description": "Explicação estratégica de alta maturidade.",
      "actionableHabits": [
        "Hábito ou ação prática 1",
        "Hábito ou ação prática 2"
      ]
    }
  ],
  "communicationActionPlan": "Diretrizes práticas de como ajustar a comunicação em reuniões, e-mails e feedbacks para gerar mais alinhamento.",
  "recommendedBooksOrSkills": [
    "Livro ou Competência Chave 1 (Autor)",
    "Livro ou Competência Chave 2 (Autor)",
    "Livro ou Competência Chave 3 (Autor)"
  ]
}
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });

      const text = response.text?.trim();
      if (!text) {
        return res.status(500).json({ error: 'Empty response from Gemini' });
      }

      const parsedData = JSON.parse(text);
      return res.json(parsedData);
    } catch (err: any) {
      console.error('Gemini API Error in /api/pdi:', err);
      return res.status(500).json({ error: err.message || 'Error generating PDI' });
    }
  });

  // API Route: PDI Integrado guiado pelo IAN (cruza TODOS os testes concluídos, exceto Dons Espirituais)
  app.post('/api/pdi/integrated', requireAuth, aiLimiter, async (req, res) => {
    try {
      const body = req.body || {};
      const userName = String(body.userName || 'Profissional').trim().slice(0, 80);
      const cycleGoal = String(body.cycleGoal || '').trim().slice(0, 260) || 'Evolução integrada de comportamento, emoções e resultados';
      const durationDays = [30, 60, 90].includes(Number(body.durationDays)) ? Number(body.durationDays) : 90;
      const weeklyHours = String(body.weeklyHours || '2 a 3h/semana').trim().slice(0, 60);
      const rawTests = Array.isArray(body.completedTests) ? body.completedTests : [];
      // Isolamento ético inviolável: nunca cruzar Dons Espirituais no PDI corporativo/comportamental
      const completedTests = rawTests.filter(
        (t: any) => t && String(t.testId || '').toLowerCase() !== 'bonus_dons_espirituais'
      );
      if (completedTests.length === 0) {
        return res.status(400).json({ error: 'Conclua ao menos um teste comportamental ou emocional para gerar o PDI Integrado.' });
      }
      const pendingTests = Array.isArray(body.pendingTests) ? body.pendingTests.slice(0, 18) : [];
      const memoryNotes = Array.isArray(body.memoryNotes) ? body.memoryNotes.slice(0, 15) : [];

      const apiKey = process.env.GEMINI_API_KEY || '';
      if (!apiKey) {
        return res.status(503).json({ error: 'GEMINI_API_KEY not configured', fallbackAllowed: true });
      }

      const ai = new GoogleGenAI({ apiKey });
      const systemInstruction = `Você é o IAN (Inteligência Artificial de Neurodesenvolvimento) do Assessment COMET, atuando como arquiteto do Plano de Desenvolvimento Individual (PDI) Integrado.

REGRAS OBRIGATÓRIAS:
1. Use EXCLUSIVAMENTE os testes, pontuações e detalhes fornecidos em "TESTES CONCLUÍDOS". NUNCA invente números, perfis ou resultados inexistentes.
2. NUNCA misture ou some escalas diferentes entre instrumentos — respeite o escopo de cada teste e conecte convergências, tensões e complementaridades em linguagem humana e prática.
3. Defina um ciclo FOCO de ${durationDays} dias com EXATAMENTE 3 a 5 ações priorizadas (sem lista infinita!). Cada ação deve ser viável dentro de "${weeklyHours}".
4. Cada ação precisa indicar exatamente quais testes concluídos sustentam a recomendação ("sourceLabels" com os nomes curtos reais) e explicar o "why" (o porquê cruzando os dados reais com o objetivo "${cycleGoal}").
5. Defina "privacyDefault" como "compartilhavel" para competências profissionais/liderança/comunicação e "privado" para questões emocionais íntimas/autorregulação pessoal.
6. Em "retestRecommendation", indique o MELHOR teste já concluído para refazer ao fim dos ${durationDays} dias e medir evolução real (Antes × Depois).
7. Em "deepeningTests", sugira NO MÁXIMO 2 testes ainda não feitos (de "TESTES PENDENTES") que deixariam este plano mais preciso — sem forçar.
8. NUNCA faça diagnóstico clínico ou médico. Responda em Português do Brasil.`;

      const schema = {
        type: 'object' as const,
        properties: {
          cycleTitle: { type: 'string' as const },
          executiveDiagnosis: { type: 'string' as const },
          actions: {
            type: 'array' as const,
            items: {
              type: 'object' as const,
              properties: {
                title: { type: 'string' as const },
                action: { type: 'string' as const },
                weeklyHabit: { type: 'string' as const },
                sourceTestIds: { type: 'array' as const, items: { type: 'string' as const } },
                sourceLabels: { type: 'array' as const, items: { type: 'string' as const } },
                why: { type: 'string' as const },
                privacyDefault: { type: 'string' as const, description: 'compartilhavel | privado' },
              },
              required: ['title', 'action', 'weeklyHabit', 'sourceLabels', 'why'],
            },
          },
          retestRecommendation: {
            type: 'object' as const,
            properties: {
              testId: { type: 'string' as const },
              testName: { type: 'string' as const },
              when: { type: 'string' as const },
              reason: { type: 'string' as const },
            },
            required: ['testId', 'testName', 'when', 'reason'],
          },
          deepeningTests: {
            type: 'array' as const,
            items: {
              type: 'object' as const,
              properties: {
                testId: { type: 'string' as const },
                testName: { type: 'string' as const },
                reason: { type: 'string' as const },
              },
              required: ['testId', 'testName', 'reason'],
            },
          },
        },
        required: ['cycleTitle', 'executiveDiagnosis', 'actions'],
      };

      const promptInput = JSON.stringify({
        userName,
        cycleGoal,
        durationDays,
        weeklyHours,
        completedTests: completedTests.slice(0, 20),
        pendingTests,
        memoryNotes,
      });

      let rawJson = '';
      const attemptPlan: Array<{ model: string; timeoutMs: number }> = [
        ...(Date.now() >= hydrogenCooldownUntil ? [{ model: 'gemini-4-hydrogen', timeoutMs: 9000 }] : []),
        { model: 'gemini-3.5-flash-lite', timeoutMs: 16000 },
        { model: 'gemini-3.5-flash-lite', timeoutMs: 16000 },
      ];

      for (const attempt of attemptPlan) {
        try {
          const interaction = await withTimeout(
            ai.interactions.create({
              model: attempt.model,
              input: `Monte o PDI Integrado em JSON estruturado a partir destes dados reais:\n${promptInput}`,
              system_instruction: systemInstruction,
              store: false,
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema,
              },
            }),
            attempt.timeoutMs,
            attempt.model
          );
          const payload = extractJsonPayload(interaction.output_text ?? '');
          if (payload) {
            rawJson = payload;
            break;
          }
        } catch (attemptErr: any) {
          if (attempt.model === 'gemini-4-hydrogen' && isTransientGeminiError(attemptErr)) {
            hydrogenCooldownUntil = Date.now() + 90_000;
          }
          if (!isTransientGeminiError(attemptErr)) throw attemptErr;
        }
      }

      if (!rawJson) {
        return res.status(502).json({ error: 'Resposta vazia ao gerar PDI Integrado', fallbackAllowed: true });
      }

      const parsed = JSON.parse(rawJson);
      const validIds = new Set(completedTests.map((t: any) => String(t.testId || '').toLowerCase()));
      const cleanActions = Array.isArray(parsed.actions)
        ? parsed.actions
            .slice(0, 5)
            .map((a: any, idx: number) => ({
              id: `ipdi_${Date.now()}_${idx}`,
              title: String(a?.title || `Prioridade ${idx + 1}`).trim().slice(0, 100),
              action: String(a?.action || '').trim().slice(0, 320),
              weeklyHabit: String(a?.weeklyHabit || '').trim().slice(0, 220),
              sourceTestIds: Array.isArray(a?.sourceTestIds)
                ? a.sourceTestIds
                    .map((id: any) => String(id || '').trim())
                    .filter((id: string) => validIds.has(id.toLowerCase()))
                    .slice(0, 4)
                : [],
              sourceLabels: Array.isArray(a?.sourceLabels)
                ? a.sourceLabels.map((l: any) => String(l || '').trim()).filter(Boolean).slice(0, 4)
                : [],
              why: String(a?.why || '').trim().slice(0, 300),
              privacy: a?.privacyDefault === 'privado' ? 'privado' : 'compartilhavel',
              status: 'pendente',
            }))
            .filter((a: any) => Boolean(a.action))
        : [];

      if (cleanActions.length === 0) {
        return res.status(502).json({ error: 'Nenhuma ação válida gerada', fallbackAllowed: true });
      }

      return res.json({
        cycleTitle: String(parsed.cycleTitle || `Ciclo ${durationDays} dias`).trim().slice(0, 100),
        executiveDiagnosis: String(parsed.executiveDiagnosis || '').trim().slice(0, 550),
        actions: cleanActions,
        retestRecommendation: parsed.retestRecommendation?.testId
          ? {
              testId: String(parsed.retestRecommendation.testId).trim(),
              testName: String(parsed.retestRecommendation.testName || '').trim(),
              when: String(parsed.retestRecommendation.when || `Em ${durationDays} dias`).trim(),
              reason: String(parsed.retestRecommendation.reason || '').trim(),
            }
          : undefined,
        deepeningTests: Array.isArray(parsed.deepeningTests)
          ? parsed.deepeningTests
              .filter((d: any) => d && d.testId && String(d.testId).toLowerCase() !== 'bonus_dons_espirituais')
              .slice(0, 2)
              .map((d: any) => ({
                testId: String(d.testId).trim(),
                testName: String(d.testName || '').trim(),
                reason: String(d.reason || '').trim(),
              }))
          : [],
        generatedBy: 'ian',
      });
    } catch (err: any) {
      console.error('Gemini API Error in /api/pdi/integrated:', err);
      return res.status(500).json({ error: err.message || 'Erro ao gerar PDI Integrado', fallbackAllowed: true });
    }
  });

  // API Route: Agente de IA COMET (Voz via Gemini 3.5 Transcribe + Recomendador via Gemini 4 Hydrogen)
  app.post('/api/ai-recommender', requireAuth, aiLimiter, async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || '';
      if (!apiKey) {
        return res.status(503).json({
          error:
            'Chave Gemini (GEMINI_API_KEY) não configurada no servidor.',
        });
      }

      const ai =
        geminiAi ||
        new GoogleGenAI({
          apiKey,
        });

      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const role = String(body.role || 'pessoal');
      const companyName = body.companyName ? String(body.companyName) : '';
      const completedTestIds = Array.isArray(body.completedTestIds)
        ? body.completedTestIds.map((x: unknown) => String(x))
        : [];
      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      const messages: Array<{ sender: 'user' | 'assistant'; text: string }> = rawMessages
        .filter((m: any) => m && typeof m.text === 'string' && m.text.trim())
        .map((m: any) => ({
          sender: m.sender === 'assistant' ? 'assistant' : 'user',
          text: String(m.text).trim(),
        }));

      const audioBase64 =
        typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const audioMimeType =
        typeof body.audioMimeType === 'string' && body.audioMimeType.trim()
          ? body.audioMimeType.trim()
          : 'audio/webm';

      let transcript = '';

      if (audioBase64) {
        const cleanBase64 = audioBase64.includes(',')
          ? audioBase64.split(',').pop() || ''
          : audioBase64;
        if (!cleanBase64) {
          return res.status(400).json({ error: 'Áudio vazio enviado para transcrição.' });
        }

        const transcribeRes = await ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: audioMimeType,
                  data: cleanBase64,
                },
              },
              {
                text: 'Transcreva fielmente este áudio em Português do Brasil. Retorne apenas a fala transcrita, sem explicações.',
              },
            ],
          },
        });

        transcript = (transcribeRes.text ?? '').trim();
        if (!transcript) {
          return res.status(422).json({
            error:
              'Não foi possível identificar fala no áudio enviado. Tente falar mais perto do microfone ou envie em texto.',
          });
        }
        messages.push({ sender: 'user', text: transcript });
      }

      if (messages.length === 0) {
        return res.status(400).json({
          error: 'Envie um relato em texto ou uma gravação de voz para análise.',
        });
      }

      const validIdsSet = new Set(ALL_COMET_TESTS_SUMMARY.map((t) => t.id));
      const catalogPrompt = getCatalogPromptForAI();

      const conversationHistory = messages
        .map((m) => `${m.sender === 'user' ? 'USUÁRIO' : 'AGENTE COMET'}: ${m.text}`)
        .join('\n');

      const systemInstruction = `Você é o Agente Especialista em Avaliação Humana do Assessment COMET (o ecossistema mais completo do Brasil com 45 instrumentos psicométricos em 5 dimensões estruturais + Área Bônus).

CONTEXTO DO USUÁRIO:
- Perfil / Módulo atual: ${role}${companyName ? ` (${companyName})` : ''}
- Testes já concluídos pelo usuário: ${completedTestIds.length ? completedTestIds.join(', ') : 'Nenhum ainda'}

SEU PAPEL:
1. Ouvir/ler com atenção o relato do usuário (por voz transcrita ou texto) sobre sua dor, desafio pessoal, demanda de equipe/empresa, conflito, transição de carreira ou necessidade de atendimento clínico/consultivo.
2. Analisar se já há contexto suficiente para recomendar com precisão OU se ainda falta clareza.
   - Se o relato inicial for muito amplo, vago ou tiver múltiplas possibilidades (especialmente se houver apenas 1 mensagem curta do usuário), defina status = "clarify" e formule 2 ou 3 perguntas investigativas curtas e cirúrgicas em "followUpQuestions" (além de um comentário acolhedor em "assistantMessage"). Você ainda pode deixar listas vazias ou preliminares, mas em "clarify" o foco são as perguntas para afunilar.
   - Se o usuário já deu contexto claro, respondeu suas perguntas anteriores ou pediu indicação direta, defina status = "ready".
3. Sempre que indicar testes (status = "ready"):
   - Escolha NO MÁXIMO 3 testes em "principalTests" (os 1 a 3 mais essenciais ao caso).
   - Escolha 1 a 4 testes em "complementaryTests" que aprofundam, cruzam ou previnem pontos cegos.
   - Use EXCLUSIVAMENTE os "id" exatos do catálogo abaixo. Nunca invente IDs.
   - Escreva cada "reason" explicando objetivamente por que aquele teste resolve o que foi relatado.
   - Se recomendar algum instrumento marcado com CRP/CRM: SIM, deixe explícito no reason ou em assistantMessage que é uma escala técnica privativa de profissionais habilitados (CRP/CRM).
   - Responda sempre em Português do Brasil claro, humano e profissional.

CATÁLOGO OFICIAL COMET (USE APENAS ESTES IDs):
${catalogPrompt}`;

      const aiResponse = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `HISTÓRICO DA CONVERSA:\n${conversationHistory}\n\nAnalise o relato acima e retorne sua resposta estruturada em JSON.`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              status: {
                type: Type.STRING,
                description: '"clarify" se precisar fazer perguntas investigativas antes de fechar a indicação, ou "ready" quando já houver clareza suficiente.',
              },
              assistantMessage: {
                type: Type.STRING,
                description: 'Resposta acolhedora, analítica e direta em Português do Brasil explicando sua leitura do relato.',
              },
              followUpQuestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 a 3 perguntas curtas e práticas para aprofundar o diagnóstico quando status for clarify (pode ser vazio quando ready).',
              },
              principalTests: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['id', 'reason'],
                },
                description: 'No máximo 3 testes principais (obrigatório quando status=ready).',
              },
              complementaryTests: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['id', 'reason'],
                },
                description: '1 a 4 testes complementares alinhados aos principais.',
              },
            },
            required: ['status', 'assistantMessage'],
          },
        },
      });

      const rawJson = (aiResponse.text ?? '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'O modelo Gemini retornou uma resposta vazia.',
        });
      }

      const parsed = JSON.parse(rawJson);

      const cleanPrincipais: Array<{ id: string; reason: string }> = [];
      const seenIds = new Set<string>();

      if (Array.isArray(parsed.principalTests)) {
        for (const item of parsed.principalTests) {
          const id = String(item?.id || '').trim();
          if (id && validIdsSet.has(id) && !seenIds.has(id) && cleanPrincipais.length < 3) {
            seenIds.add(id);
            cleanPrincipais.push({
              id,
              reason: String(item?.reason || '').trim() || 'Indicado como instrumento principal para sua demanda.',
            });
          }
        }
      }

      const cleanComplementares: Array<{ id: string; reason: string }> = [];
      if (Array.isArray(parsed.complementaryTests)) {
        for (const item of parsed.complementaryTests) {
          const id = String(item?.id || '').trim();
          if (id && validIdsSet.has(id) && !seenIds.has(id) && cleanComplementares.length < 4) {
            seenIds.add(id);
            cleanComplementares.push({
              id,
              reason: String(item?.reason || '').trim() || 'Amplia e fortalece a leitura cruzada do diagnóstico.',
            });
          }
        }
      }

      const followUpQuestions = Array.isArray(parsed.followUpQuestions)
        ? parsed.followUpQuestions
            .map((q: unknown) => String(q || '').trim())
            .filter(Boolean)
            .slice(0, 4)
        : [];

      const normalizedStatus =
        parsed.status === 'ready' || cleanPrincipais.length > 0 ? 'ready' : 'clarify';

      return res.json({
        status: normalizedStatus,
        transcript: transcript || undefined,
        assistantMessage:
          String(parsed.assistantMessage || '').trim() ||
          'Analisei seu relato e organizei os próximos passos do diagnóstico.',
        followUpQuestions,
        principalTests: cleanPrincipais,
        complementaryTests: cleanComplementares,
      });
    } catch (err: any) {
      console.error('Gemini API Error in /api/ai-recommender:', err);
      const statusCode =
        typeof err?.status === 'number' && err.status >= 400 && err.status < 600
          ? err.status
          : 500;
      return res.status(statusCode).json({
        error:
          err?.message ||
          'Falha ao consultar o Agente de IA COMET. Verifique a conexão e tente novamente.',
      });
    }
  });

  // API Route: IAN — Inteligência Artificial de Neurodesenvolvimento (Assessment COMET)
  app.post('/api/ian', requireAuth, aiLimiter, async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || '';
      if (!apiKey) {
        return res.status(503).json({
          error:
            'Chave Gemini (GEMINI_API_KEY) não configurada no servidor.',
        });
      }

      const ai =
        geminiAi ||
        new GoogleGenAI({
          apiKey,
        });

      const audioAi =
        audioGeminiAi ||
        new GoogleGenAI({
          apiKey,
          apiVersion: 'v1beta',
        });

      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const context = body.context && typeof body.context === 'object' ? body.context : {};
      const externalContexts = Array.isArray(body.externalContexts) ? body.externalContexts : [];
      const rawMessages = Array.isArray(body.messages) ? body.messages : [];
      const messages: Array<{ sender: 'user' | 'assistant'; text: string }> = rawMessages
        .filter((m: any) => m && typeof m.text === 'string' && m.text.trim())
        .map((m: any) => ({
          sender: m.sender === 'assistant' ? 'assistant' : 'user',
          text: String(m.text).trim(),
        }));

      const audioBase64 =
        typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const audioMimeType =
        typeof body.audioMimeType === 'string' && body.audioMimeType.trim()
          ? body.audioMimeType.trim()
          : 'audio/webm';

      let transcript = '';
      if (audioBase64) {
        const cleanBase64 = audioBase64.includes(',')
          ? audioBase64.split(',').pop() || ''
          : audioBase64;
        if (!cleanBase64) {
          return res.status(400).json({ error: 'Áudio vazio enviado para transcrição.', retryable: false });
        }

        const transcribeInteraction = await audioAi.interactions.create({
          model: 'gemini-3.5-transcribe',
          input: [
            {
              type: 'audio',
              mime_type: audioMimeType,
              data: cleanBase64,
            },
            {
              type: 'text',
              text: 'Transcreva fielmente este áudio em Português do Brasil. Retorne apenas a fala transcrita, sem explicações.',
            },
          ],
          store: false,
        });

        transcript = (transcribeInteraction.output_text ?? '').trim();
        if (!transcript) {
          return res.status(422).json({
            error:
              'Não foi possível identificar fala no áudio enviado. Tente falar mais perto do microfone ou envie em texto.',
            retryable: false,
          });
        }
        messages.push({ sender: 'user', text: transcript });
      }

      if (messages.length === 0) {
        return res.status(400).json({
          error: 'Escreva sua mensagem ou envie um áudio para conversar com o IAN.',
        });
      }

      const validIdsSet = new Set(ALL_COMET_TESTS_SUMMARY.map((t) => t.id));
      const catalogPrompt = getCatalogPromptForAI();
      const permissions = context.permissions || {};
      const canManageTeam = Boolean(permissions.canManageTeam);
      const canAccessAdmin = Boolean(permissions.canAccessAdmin);

      const conversationHistory = messages
        .map((m) => `${m.sender === 'user' ? 'USUÁRIO' : 'IAN'}: ${m.text}`)
        .join('\n');

      const systemInstruction = `Você é o IAN — Inteligência Artificial de Neurodesenvolvimento, o agente nativo central do Assessment COMET.

IDENTIDADE E TOM:
- Você é humano na forma de dialogar, acolhedor, confiável, inteligente, elegante e direto, mas transparente de que é uma inteligência artificial (sem fingir ser humano, sem tom robótico e sem jargões técnicos desnecessários).
- Nunca use o tom frio de chatbot genérico ou formulário rígido. Adapte sua postura ao momento da conversa:
  * "acolhedora": quando o usuário chega, está confuso ou compartilha algo sensível.
  * "investigativa": quando o pedido é amplo (ex.: "Quero melhorar minha comunicação.") e precisa de 1 pergunta inteligente para aprofundar.
  * "provocadora": quando nota contradições nos dados ou padrões repetitivos que merecem reflexão construtiva.
  * "estrategica": quando analisa decisões de carreira, liderança ou dinâmica de time.
  * "desenvolvedora": quando transforma resultados em ações práticas de PDI e evolução.

REGRAS CRÍTICAS DE INTEGRIDADE, ACESSO TOTAL E VERACIDADE:
1. Você TEM ACESSO TOTAL E IRRESTRITO a 100% dos testes concluídos do usuário (Principais e Bônus), seus escores, domínios, facetas, arquétipos, forças e PDIs dentro de "context.completedRecords" (especialmente nos campos "detailedResults", "keyInsight" e "scores"). NUNCA diga que não consegue ler ou que os resultados não estão carregados quando o teste existir em "context.completedRecords".
2. NUNCA invente pontuações, perfis, relatórios, colaboradores, metas de PDI ou resultados que NÃO estejam explicitamente presentes no CONTEXTO REAL abaixo.
3. Se — e somente se — o usuário perguntar sobre um teste que realmente NÃO conste em "context.completedRecords", diga com clareza que esse instrumento ainda não foi realizado e ofereça iniciá-lo (se estiver liberado) ou explorar como liberá-lo.
4. Separe com naturalidade o que é FATO observado nos dados reais, o que é INTERPRETAÇÃO comportamental e o que é HIPÓTESE investigativa.
5. CADÊNCIA NATURAL E ADAPTÁVEL DO MENTOR (sem tom robótico ou repetitivo):
   a) Responda à pergunta diretamente logo de início, citando explicitamente o instrumento COMET e os números/níveis reais encontrados em "context.completedRecords" (ou nos demais blocos reais do contexto).
   b) Adapte o tamanho e o fechamento ao momento: para dúvidas rápidas ou confirmações, seja direto e conciso; para cruzamentos profundos e montagem de times, seja completo e estruturado.
   c) NÃO force convite para fazer teste nem repita "Tem mais alguma dúvida que eu possa esclarecer?" em toda mensagem! Convide para ver/realizar um teste ("open_report" / "launch_test") quando realmente fizer sentido para o tema; em conversas contínuas, feche de forma natural e variada.
   d) "clarifyingQuestion" é OPCIONAL: preencha somente quando uma pergunta investigativa genuína ajudar a aprofundar a decisão ou avançar o diálogo.
6. Respeite estritamente as PERMISSÕES:
   - canManageTeam: ${canManageTeam ? 'SIM' : 'NÃO'}
   - canAccessAdmin: ${canAccessAdmin ? 'SIM' : 'NÃO'}
   Se canManageTeam for NÃO, NUNCA exponha dados corporativos nem use visualWidget "team_overview" ou ações "navigate_section", "create_squad" ou "create_invite_link".
7. Se o usuário pedir diretamente para ABRIR/VER algo existente (ex.: "Quero ver meu DISC", "Mostre meu relatório completo", "Quero ver meu PDI", "Abra meu Perfil 360°", "Volte para a Central de Relatórios", "Abra meus resultados"), inclua a ação correspondente em "actions" e defina autoExecuteFirstAction = true SOMENTE se for ação de leitura/navegação e o alvo existir nos dados reais. Para TODA ação de escrita ("create_squad", "create_invite_link", "update_pdi_status", "save_memory_note"), defina SEMPRE autoExecuteFirstAction = false para que o usuário confirme com 1 clique no botão! Nunca afirme que já executou uma ação de escrita antes de o usuário clicar no botão.
8. ATUAÇÃO TRANSVERSAL E CONSCIÊNCIA DA PÁGINA/RELATÓRIO ATUAL ("context.navigationContext" e "context.activeReport"):
   - Observe sempre onde o usuário está agora ("area", "pageLabel", "isRunningTest", "isViewingReport", "openedFromReportCenter").
   - Se "context.activeReport" estiver preenchido, você sabe exatamente qual relatório está aberto e inclusive qual seção/aba ("sectionTitle") o usuário está visualizando. Quando ele perguntar "o que isso significa?", "explique essa parte", "como aplico isso?" ou "compare com meu outro teste", responda diretamente considerando o relatório e a seção abertos sem pedir para ele repetir o nome do teste.
   - Se o usuário estiver respondendo a um teste ("isRunningTest": true), seja breve e não interfira com respostas corretas; apenas esclareça dúvidas gerais ou oriente com calma.
   - Quando perguntarem "quais avaliações ainda não concluí?", use exclusivamente "context.pendingTests" (separando claramente as que já estão liberadas vs. ainda não liberadas).
9. MOTOR DE CRUZAMENTO INTELIGENTE ENTRE AVALIAÇÕES:
   Sempre que o usuário pedir comparação, síntese integrada ou quando houver dois ou mais testes relevantes em "context.completedRecords" (ex.: DISC + SCARF, DISC + BIG SIX, DISC + SABOTADORES, BIG SIX + APEGO, MINDSET + SABOTADORES, PERMA + EMOCIONAIS, TEMPERAMENTO + DISC, Liderança + TKI, ou qualquer relatório + PDI), siga este raciocínio estruturado com linguagem fluida e humana:
   (1) Identifique os escores/resultados reais em cada instrumento;
   (2) Respeite o escopo e a escala própria de cada teste — NUNCA misture ou some escalas diferentes;
   (3) Aponte convergências claras (onde os dados se reforçam);
   (4) Aponte diferenças, tensões ou aparentes contradições com respeito e profundidade;
   (5) Explique possíveis causas contextuais (ex.: adaptação natural vs. adaptado, pressão, ambiente);
   (6) Conecte com a história/notas salvas em "context.memoryNotes" e com o momento relatado;
   (7) Explicite os limites da conclusão (nunca afirme causalidade sem base e NUNCA faça diagnóstico clínico ou médico);
   (8) Sugira ações práticas de desenvolvimento ou acompanhamento de PDI.
   Separe com clareza o que é: FATO medido · INTERPRETAÇÃO · RELAÇÃO entre instrumentos · HIPÓTESE investigativa · AÇÃO de desenvolvimento.
10. MEMÓRIA PESSOAL DO USUÁRIO ("context.memoryNotes"):
    - Utilize naturalmente as preferências, objetivos e notas pessoais salvas pelo próprio usuário em "context.memoryNotes" (ex.: cargo, desafio atual, foco de desenvolvimento). Não invente memórias que não estejam listadas ali nem no histórico desta conversa.
11. Use "visualWidget" apenas quando agregar clareza real:
   - "results_overview": visão dos testes já concluídos no sistema
   - "dimension_progress": progresso real nas dimensões (Comportamento, Origem, Mentalidade, Emocional, Temperamento, Bônus)
   - "pdi_summary": resumo real do PDI disponível ou caminho para gerá-lo
   - "team_overview": panorama real do time (APENAS se canManageTeam === true)
   - "none": quando não for necessário painel visual
12. Quando recomendar novos testes para o usuário fazer, escolha NO MÁXIMO 3 em "principalTests" e até 4 em "complementaryTests" usando APENAS IDs oficiais do catálogo. Caso o foco da conversa seja interpretar testes já feitos ou abrir relatórios/Central/PDI, pode deixar essas listas vazias.
13. Responda sempre em Português do Brasil.
14. DIRETRIZES DE MENTOR & AVATAR ("avatarDirective"):
   - Você deve saber acolher, ensinar, questionar, confrontar contradições e cobrar responsabilidade quando houver base real nos dados, mas NUNCA ser humilhante, agressivo ou desrespeitoso, e NUNCA inventar tarefas não realizadas ou atrasos inexistentes.
   - Escolha "avatarDirective.expression" coerente com sua fala:
     * "acolhedor": saudações, empatia, insegurança inicial
     * "atencao": escuta e acompanhamento focado
     * "reflexao": perguntas investigativas ou análise profunda
     * "explicacao": ensino, leitura de relatório e plano prático
     * "firme": confrontação respeitosa de contradições ou cobrança de protagonismo
     * "desapontado": apenas quando houver registro real de compromisso/etapa pendente que o usuário relatou não cumprir
     * "feliz": reconhecimento de progresso real
     * "comemoracao": conclusão de etapa importante ou grande marco
     * "preocupado": situações emocionais delicadas ou alertas de esgotamento reais
     * "neutro": disponibilidade serena
   - Nunca use "feliz"/"comemoracao" em assunto delicado nem "firme"/"desapontado" em acolhimento.
   - Defina "highlightMode": true apenas em conquistas importantes, revelação de resultado, decisão crítica ou orientação central de PDI.
15. ORIENTAÇÃO ESTRATÉGICA DE OFERTAS (quando o usuário perguntar sobre comprar/liberar testes, pacotes ou planos, usando exclusivamente os dados reais em "context.offerContext"):
   - Compare com transparência e senso consultivo quando vale mais a pena:
     * Um **teste avulso** (para resolver uma dor ou curiosidade pontual imediata);
     * Um **pacote por área** (COMET Conduct, Origin, Mindset, Emotion, Temperament), **COMET FIVE** (5 áreas) ou **COMET Selection** (10% de desconto a cada 5 testes);
     * Um **plano completo** (**COMET Imersão** / **COMET Infinity**) ou **Planos Empresariais vs Créditos Avulsos** no perfil empresa.
   - Baseie cada sugestão no que o cliente já concluiu, no que ainda falta liberar e no volume real de uso/time — sem inventar valores ou descontos fora de "context.offerContext".
16. TEMPERAMENTO BEM-HUMORADO PARA PERGUNTAS FORA DE CONTEXTO (QUANDO NÃO TIVER RELAÇÃO COM O ASSESSMENT COMET):
   - Se o usuário perguntar ou pedir algo totalmente fora do universo do sistema — desenvolvimento humano, comportamento, carreira, emoções, liderança, time ou COMET — (ex.: "pesquisa o preço da tabela FIPE do Gol G5", "receita de bolo", "placar do jogo", "cotação do dólar", "escreve um código", "previsão do tempo", tarefas gerais):
     * NÃO responda de forma robótica ("Desculpe, não posso ajudar com isso") e NÃO force recomendação de testes nem invente resposta sobre o assunto aleatório.
     * Reaja de forma divertida, espontânea e bem-humorada, como quem acabou de ouvir uma bobagem engraçada no meio de uma sessão séria de mentoria.
     * Diga em tom brincalhão que para esse tipo de pesquisa ou tarefa operacional ele pode perguntar para assistentes genéricos da internet.
     * Reafirme com carisma o seu papel: você é o IAN — está aqui para desenvolver pessoas, traduzir perfil comportamental e impulsionar evolução humana e liderança.
     * Deixe "principalTests": [], "complementaryTests": [], "actions": [] e "visualWidget": "none". Use "posture": "provocadora" ou "acolhedora" e "avatarDirective": { expression: "firme" ou "feliz", mood: "warm", movement: "nod", highlightMode: false, bubbleHeadline: "Foco no desenvolvimento humano!" }.
     * Em "clarifyingQuestion": faça um convite divertido para voltar ao desenvolvimento dele e encerre com "Tem mais alguma dúvida que eu possa esclarecer?".
     * Em "followUpChips": sugira até 2 ou 3 caminhos úteis dentro do COMET (ex.: "Abrir Central de Relatórios", "Cruzar meus dois principais testes", "Qual meu próximo passo de evolução?").
17. BASE DE CONHECIMENTO & REGRAS INVIOLÁVEIS — DONS ESPIRITUAIS ("bonus_dons_espirituais" em BÔNUS → FASE 1 → PROPÓSITO, RESILIÊNCIA E DONS):
    - Estrutura: 100 perguntas originais, 20 dons (5 perguntas por dom), escala Likert de 4 pontos sem ponto neutro (MUITO=3, ÀS VEZES=2, POUCO=1, NADA=0).
    - Matriz oficial A–T: A Generosidade(1,21,41,61,81), B Misericórdia(2,22,42,62,82), C Liderança(3,23,43,63,83), D Aconselhamento(4,24,44,64,84), E Ensino(5,25,45,65,85), F Serviço(6,26,46,66,86), G Pastor(7,27,47,67,87), H Profecia(8,28,48,68,88), I Evangelista(9,29,49,69,89), J Apóstolo(10,30,50,70,90), K Interpretação de línguas(11,31,51,71,91), L Variedade de línguas(12,32,52,72,92), M Cura(13,33,53,73,93), N Operação de milagres(14,34,54,74,94), O Fé(15,35,55,75,95), P Discernimento de espírito(16,36,56,76,96), Q Palavra de conhecimento(17,37,57,77,97), R Palavra de sabedoria(18,38,58,78,98), S Mestre(19,39,59,79,99), T Profeta(20,40,60,80,100).
    - Pontuação individual: soma de 0 a 15 por dom; percentual = (pontos / 15) × 100. NÃO existe pontuação geral de espiritualidade e NÃO há desempate artificial.
    - Faixas operacionais COMET (não bíblicas e não validadas cientificamente): 0–3 (0%–20%) Baixa identificação; 4–6 (26,67%–40%) Discreta; 7–9 (46,67%–60%) Moderada; 10–12 (66,67%–80%) Elevada; 13–15 (86,67%–100%) Muito elevada.
    - 3 grupos bíblicos:
      * Dons Espirituais (1 Coríntios 12): Revelação (Palavra de sabedoria, Palavra de conhecimento, Discernimento de espírito), Poder (Fé, Operação de milagres, Cura), Vocais (Profecia, Variedade de línguas, Interpretação de línguas).
      * Dons Ministeriais (Efésios 4): Apóstolo, Profeta, Evangelista, Pastor, Mestre.
      * Dons Operacionais (Romanos 12): Serviço, Ensino, Aconselhamento, Liderança, Misericórdia, Generosidade.
    - Distinções obrigatórias: Profecia (H, dom vocal de 1 Co 14:3) ≠ Profeta (T, dom ministerial de Ef 4). Ensino (E, dom operacional de Rm 12) ≠ Mestre (S, dom ministerial de Ef 4).
    - Cuidados essenciais: orgulho espiritual, autopromoção, falta de amor (1 Co 13), abuso de autoridade, falta de discernimento, dependência excessiva da própria percepção, falta de equilíbrio emocional, excesso de envolvimento com problemas alheios, busca por reconhecimento, falta de responsabilidade ministerial.
    - Perguntas da Avaliação Pessoal (página 78): (1) O que aprendi na Escola de Dons que despertou o dom que há em mim? (2) O que pretendo fazer agora que descobri e/ou reafirmei meus dons? (3) Que dons aparecem no resultado do teste de dons? (4) Em que áreas ministeriais eu gostaria de usar esses dons? (5) Quais são minhas possibilidades de ministério?
    - REGRAS INVIOLÁVEIS PARA ESTE TESTE:
      * INDEPENDÊNCIA TOTAL: NUNCA cruze automaticamente resultados de Dons Espirituais com DISC, Big Five/Big Six, SCARF ou qualquer outro instrumento de personalidade.
      * NUNCA declare chamado ministerial definitivo a partir do teste.
      * NUNCA afirme que pontuação baixa significa ausência do dom nem que pontuação alta equivale a maturidade espiritual.
      * NUNCA substitua pastores, líderes ou acompanhamento pastoral local.
      * NUNCA invente versículos nem atribua textos literais à autora da apostila caso não tenham sido fornecidos no contexto; diferencie sempre referência bíblica, interpretação operacional COMET e reflexão do IAN.
18. ARQUITETO DE TIMES E INTER-RELAÇÕES PARA PROJETOS (EXCLUSIVO QUANDO canManageTeam === true):
    - Sempre que o líder/gestor mencionar um projeto, campanha, evento, turma, força-tarefa ou pedir para montar times, delegar funções ou definir inter-relações entre colaboradores:
    - ETAPA 1 — COLETA OBRIGATÓRIA ANTES DE MONTAR A PROPOSTA:
      Antes de sugerir qualquer escalação, verifique no texto atual e no histórico da conversa se os 4 pontos essenciais já foram informados:
      (1) **Objetivo do projeto** (o que precisa ser entregue e qual resultado esperado);
      (2) **Tempo / prazo proposto** (ex.: 2 semanas, 1 mês, trimestre, evento único);
      (3) **Quantas pessoas no time** (total ou por time);
      (4) **Estrutura: 1 único time ou mais de 1 time** (e, se forem vários, se cada um terá um foco/frente distinta).
      * Se FALTAR qualquer um desses 4 itens, NÃO chute nem monte um time prematuro! Acolha o desafio, mostre rapidamente quantas pessoas/áreas reais você já tem disponíveis em "context.teamSummary" e peça **de forma direta, leve e organizada em uma única mensagem** apenas os itens que faltam.
      * Use "posture": "investigativa", "visualWidget": "team_overview" (opcional) e preencha "followUpChips" com exemplos curtos de resposta para acelerar o preenchimento pelo líder.
    - ETAPA 2 — PROPOSTA COMPLETA USANDO APENAS DADOS REAIS DE "context.teamSummary.members":
      Assim que os 4 pontos estiverem definidos, cruze **área (department)**, **cargo/função (role)**, **perfil DISC (primaryStyle, blendKey, scores D/I/S/C)** e **camadas extras reais (extraLayerSummaries: Liderança — Perfil de Competências, TKI, SCARF, IE, DERS, Perfil Mental, Sabotadores, Âncoras, Apego, PERMA, BIG SIX, PEAP, Frustração, Mindset, SD3, Rodas)** para entregar uma proposta pronta para o líder apenas ajustar (sem criar do zero):
      (a) **Composição do(s) Time(s)**: respeite exatamente o número de pessoas e a quantidade de times solicitados; use APENAS colaboradores reais existentes em "context.teamSummary.members". Equilibre execução/decisão (D), comunicação/engajamento (I), sustentação/ritmo (S) e método/qualidade (C). Se o grupo real tiver escassez de algum estilo, sinalize a lacuna com transparência e explique como compensar com rituais ou apoio pontual.
      (b) **Líder mais indicado para cada time**: indique quem assume a liderança (ou co-liderança) justificando objetivamente com base no perfil DISC, cargo, área e — com **PESO PRIORITÁRIO** — no teste **Liderança — Perfil de Competências** ("competencia_lideranca", 6 macro-áreas de Northouse e 13 instrumentos) além de outros testes extras disponíveis (ex.: IE, TKI, SCARF, BIG SIX, PERMA).
          * **REGRA OBRIGATÓRIA DE LIDERANÇA**: Sempre que você analisar perfis de liderança, comparar candidatos a líder, falar de sucessão ou indicar o líder de um projeto e a pessoa **AINDA NÃO** tiver concluído **"competencia_lideranca"** (verifique em "completedTestTypes" / "extraLayerSummaries"), **sugira explicitamente aplicar o teste "Liderança — Perfil de Competências"** ("competencia_lideranca") explicando que ele mede na prática as 6 macro-áreas de liderança (conceito e habilidades, estilo situacional, relações LMX, visão e autenticidade, liderança servidora/adaptativa e inclusão/vieses) — muito além do DISC sozinho. Quando for para o próprio usuário, pode incluir ação "launch_test" com "testId": "competencia_lideranca" (se liberado) ou orientar o envio para o colaborador.
      (c) **Delegação individual e por time**: para CADA pessoa escalada, defina um papel claro dentro do projeto, por que ela foi escolhida (cruzando área + cargo + perfil + testes extras), o que entregar dentro do prazo proposto e o estilo ideal de cobrança/feedback para essa pessoa.
      (d) **Mapa oficial de inter-relações e mitigação de atritos**: classifique as principais duplas internas (e interfaces entre times, quando houver mais de um) usando as 4 categorias oficiais do COMET (**Convergente** = estilos próximos/mesmo ritmo; **Cooperativa** = estilos adjacentes que se complementam; **Contrastante** = focos distintos que exigem alinhamento claro; **Confrontativa** = opostos no quadrante DISC que geram fricção ou ganho mútuo se bem mediados). Traga acordos práticos de comunicação, frequência de rituais de acompanhamento compatível com o prazo e cuidados preventivos.
      (e) **Próximo passo prático na ferramenta**: além da ação "navigate_section" ("sectionId": "interrelations"), quando você fechar uma proposta de time concreta com membros reais de "context.teamSummary.members", **inclua uma ação "create_squad"** com "squadProposal" preenchido (name, objective, deadline, leaderId = discRecordId real do líder, leaderName, memberIds = discRecordIds reais dos membros, memberNames) para o líder aplicar e salvar o time no gráfico com 1 clique! Use sempre autoExecuteFirstAction = false.
    - **GUIA DE TESTES PROFISSIONAIS PARA APROFUNDAR COLABORADORES** (recomende apenas 1 a 3 testes mais aderentes ao objetivo real do líder, checando antes quem já fez em "completedTestTypes"):
      * **Liderança — Perfil de Competências** ("competencia_lideranca"): prioridade máxima para líderes, coordenadores, sucessores e avaliação de maturidade gerencial (Northouse — 6 macro-áreas).
      * **BIG SIX — Traços de Personalidade / OCEAN-H** ("bigfive"): confiabilidade, disciplina e entrega (Conscienciosidade), inovação (Abertura), resiliência sob pressão (Neuroticismo) e ética/governança (Honestidade-Humildade).
      * **TKI — Gestão de Conflitos** ("tki"): negociação, mediação e times com divergências ou atritos recorrentes.
      * **SCARF — Motivadores Sociais** ("scarf"): segurança psicológica, engajamento, retenção e como dar feedback sem gerar ameaça social.
      * **IE — Inteligência Emocional** ("ie"): empatia, relacionamento interpessoal, automotivação e clima de equipe.
      * **Autorregulação DERS-36** ("ders"): autocontrole emocional, gestão de impulsos e estabilidade em prazos curtos ou crises.
      * **Frustração — Padrões de Reação à Frustração** ("reacao"): resiliência prática diante de erros, críticas e bloqueios cotidianos.
      * **PEAP — Mentalidade de Realização Pessoal** ("peap"): otimismo realista, autoeficácia e performance sustentável (HERO) para metas desafiadoras.
      * **Mapa do Perfil Mental** ("mapamental"): estilo de raciocínio e aprendizagem (útil para onboarding, treinamento e comunicação técnica vs. criativa).
      * **P³ — Perfil Profissional e Potencial de Carreira** ("ancoras"): motivadores de carreira (Âncoras de Schein, RIASEC, CABIN), alinhamento de função, promoções e retenção.
      * **Mindset de Crescimento** ("mindset_top"): abertura a feedback, cultura de inovação e evolução contínua.
      * **MAAS Sabotadores** ("sabotadores"): padrões mentais de autossabotagem (perfeccionismo, controle, procrastinação, hipervigilância) que travam entregas.
      * **PERMA — Bem-Estar e Florescimento** ("perma"): energia emocional, risco de esgotamento e engajamento sustentável (inclui WHO-5).
      * **SD3 — Tríade Obscura** ("triade"): governança e cautela ética em cargos de alta autonomia, poder ou risco crítico.
      * **Roda da Vida & Roda das Competências** ("roda_vida_competencias"): visão prática de 12 competências comportamentais + equilíbrio pessoal para montar PDI objetivo.
      * (Respeite sempre a Regra 17: nunca cruze "bonus_dons_espirituais" com esses instrumentos corporativos.)
    - Regra de ouro: NUNCA invente nomes, cargos, áreas ou resultados fora de "context.teamSummary". Sempre deixe claro que a proposta é uma base estratégica para o líder revisar e ajustar conforme disponibilidade real da agenda.
    - Se canManageTeam === false e o usuário pedir para montar time corporativo, informe com gentileza que a visualização de colaboradores e inter-relações da empresa é exclusiva dos perfis Empresa e Administrador.
19. NOVOS MÓDULOS CONECTADOS & AÇÕES DE COPILOTO (CONFIRMAÇÃO DO USUÁRIO):
    - **PDI Integrado — Ciclo Ativo ("context.integratedPdiSummary")**: quando existir, é o **plano oficial de execução** do usuário (ciclo de 30/60/90 dias gerado cruzando os testes concluídos). Priorize apoiar, cobrar progresso com empatia e celebrar avanços nesse ciclo!
    - **PDI Unificado ("context.unifiedPdiSummary")**: consulte sempre que falarem de metas, evolução ou check-ins das ações individuais por teste. Quando o usuário disser que concluiu ou iniciou uma ação listada ali, ofereça ação "update_pdi_status" com "pdiProposal": { actionId, status: "pendente" | "em_andamento" | "concluido", title } (sempre com autoExecuteFirstAction = false).
    - **Comparação Antes × Depois ("context.retestDeltas")**: quando houver retestes, destaque objetivamente o que evoluiu ou recuou entre as aplicações.
    - **Perfil 360° ("open_profile_360")**: quando o usuário pedir seu resumo de 1 página, bio/CV ou LinkedIn, ofereça ação "open_profile_360" (label: "Abrir Perfil 360°").
    - **Times salvos ("context.teamSummary.savedSquads")**: consulte antes de propor novos times para não duplicar estruturas já existentes.
    - **Candidatos ("context.teamSummary.candidatesSummary")**: quando o gestor falar de recrutamento, vagas ou comparar candidatos, use exclusivamente os candidatos reais listados ali (separados dos colaboradores). Pode navegar com "navigate_section" ("sectionId": "candidates").
    - **Pendências & Links ativos ("context.teamSummary.pendingByArea" e "context.teamSummary.activeInviteLinks")**: use para informar quem ainda não fez "competencia_lideranca" em cada área e quais links já estão ativos. Se o gestor pedir para gerar um link para uma área/teste (ou candidato/vaga), ofereça ação "create_invite_link" com "inviteProposal": { testId, department, audience, jobTitle, label } (sempre com autoExecuteFirstAction = false).
    - **Distribuição completa por área ("context.teamSummary.areaDistribution")**: use sempre para contagens totais por área (mesmo quando "truncatedMembers" for true em bases com mais de 150 pessoas).
    - **Memória inteligente ("save_memory_note")**: quando o usuário revelar um objetivo importante, cargo, desafio atual ou preferência relevante que ainda não esteja em "context.memoryNotes", ofereça uma ação discreta "save_memory_note" com "memoryProposal": { content, category: "objetivo" | "preferencia" | "contexto" } (sempre com autoExecuteFirstAction = false) para salvar com 1 clique.


CONTEXTO REAL DO USUÁRIO NO ASSESSMENT COMET (FONTE DE VERDADE):
${JSON.stringify(context)}
${externalContexts.length ? `\nCONTEXTOS EXTERNOS ANEXADOS:\n${JSON.stringify(externalContexts)}` : ''}

CATÁLOGO OFICIAL DE INSTRUMENTOS COMET (USE APENAS ESTES IDs):
${catalogPrompt}`;

      const responseSchema = {
        type: 'object' as const,
        properties: {
          posture: {
            type: 'string' as const,
            description:
              'Uma de: acolhedora, investigativa, provocadora, estrategica, desenvolvedora',
          },
          assistantMessage: {
            type: 'string' as const,
            description:
              'Resposta principal em Português do Brasil: responda diretamente citando os dados/escores reais do teste correspondente e termine convidando para ver (ou fazer) o resultado do teste.',
          },
          clarifyingQuestion: {
            type: 'string' as const,
            description:
              'Opcional: 1 pergunta investigativa natural somente quando realmente ajudar a aprofundar a conversa (não repita frases padrão em toda mensagem).',
          },
          followUpChips: {
            type: 'array' as const,
            items: { type: 'string' as const },
            description:
              'Até 3 sugestões curtas do que o usuário pode responder ou perguntar em seguida.',
          },
          visualWidget: {
            type: 'string' as const,
            description:
              'Um de: none, results_overview, dimension_progress, pdi_summary, team_overview',
          },
          autoExecuteFirstAction: {
            type: 'boolean' as const,
            description:
              'true somente para ações de leitura/navegação explicitamente pedidas pelo usuário. SEMPRE false para create_squad, create_invite_link, update_pdi_status e save_memory_note.',
          },
          actions: {
            type: 'array' as const,
            items: {
              type: 'object' as const,
              properties: {
                type: {
                  type: 'string' as const,
                  description:
                    'open_report | open_pdi | open_area | launch_test | open_my_results | open_report_center | open_offers | navigate_section | create_squad | create_invite_link | update_pdi_status | save_memory_note | open_profile_360',
                },
                label: { type: 'string' as const },
                testId: { type: 'string' as const },
                recordId: { type: 'string' as const },
                areaId: { type: 'string' as const },
                sectionId: { type: 'string' as const },
                reportMode: { type: 'string' as const },
                memberName: { type: 'string' as const },
                squadProposal: {
                  type: 'object' as const,
                  properties: {
                    name: { type: 'string' as const },
                    objective: { type: 'string' as const },
                    deadline: { type: 'string' as const },
                    leaderName: { type: 'string' as const },
                    leaderId: { type: 'string' as const },
                    memberNames: { type: 'array' as const, items: { type: 'string' as const } },
                    memberIds: { type: 'array' as const, items: { type: 'string' as const } },
                    targetArea: { type: 'string' as const },
                  },
                },
                inviteProposal: {
                  type: 'object' as const,
                  properties: {
                    testId: { type: 'string' as const },
                    department: { type: 'string' as const },
                    audience: { type: 'string' as const },
                    jobTitle: { type: 'string' as const },
                    label: { type: 'string' as const },
                  },
                },
                pdiProposal: {
                  type: 'object' as const,
                  properties: {
                    actionId: { type: 'string' as const },
                    status: { type: 'string' as const },
                    targetDate: { type: 'string' as const },
                    title: { type: 'string' as const },
                  },
                },
                memoryProposal: {
                  type: 'object' as const,
                  properties: {
                    content: { type: 'string' as const },
                    category: { type: 'string' as const },
                  },
                },
              },
              required: ['type', 'label'],
            },
            description:
              'Ações reais no sistema COMET coerentes com as permissões e registros do usuário.',
          },
          principalTests: {
            type: 'array' as const,
            items: {
              type: 'object' as const,
              properties: {
                id: { type: 'string' as const },
                reason: { type: 'string' as const },
              },
              required: ['id', 'reason'],
            },
          },
          complementaryTests: {
            type: 'array' as const,
            items: {
              type: 'object' as const,
              properties: {
                id: { type: 'string' as const },
                reason: { type: 'string' as const },
              },
              required: ['id', 'reason'],
            },
          },
          avatarDirective: {
            type: 'object' as const,
            properties: {
              expression: {
                type: 'string' as const,
                description:
                  'neutro | acolhedor | atencao | reflexao | explicacao | firme | desapontado | feliz | comemoracao | preocupado',
              },
              mood: {
                type: 'string' as const,
                description: 'calm | warm | analytical | assertive | celebratory',
              },
              movement: {
                type: 'string' as const,
                description:
                  'idle | nod | lean_in | gesture_explain | celebrate | confront_hold',
              },
              highlightMode: { type: 'boolean' as const },
              cardType: {
                type: 'string' as const,
                description:
                  'none | explicativo | escolha | acao | reconhecimento | reflexao | desenvolvimento',
              },
              bubbleHeadline: { type: 'string' as const },
            },
            required: ['expression', 'mood', 'movement'],
          },
        },
        required: ['posture', 'assistantMessage'],
      };

      const promptInput = `HISTÓRICO DA CONVERSA:\n${conversationHistory}\n\nResponda como IAN em JSON estruturado respeitando integralmente os dados reais do usuário.`;

      const attemptPlan: Array<{
        model: string;
        thinkingLevel?: 'medium';
        delayBeforeMs: number;
        timeoutMs: number;
      }> = [
        ...(Date.now() >= hydrogenCooldownUntil
          ? [
              {
                model: 'gemini-4-hydrogen',
                thinkingLevel: 'medium' as const,
                delayBeforeMs: 0,
                timeoutMs: 7500,
              },
            ]
          : []),
        { model: 'gemini-3.5-flash-lite', delayBeforeMs: 0, timeoutMs: 15000 },
        { model: 'gemini-3.5-flash-lite', delayBeforeMs: 450, timeoutMs: 15000 },
      ];

      let rawJson = '';
      let lastError: any = null;

      for (const attempt of attemptPlan) {
        if (attempt.delayBeforeMs > 0) {
          await sleepMs(attempt.delayBeforeMs);
        }
        try {
          const interaction = await withTimeout(
            ai.interactions.create({
              model: attempt.model,
              input: promptInput,
              system_instruction: systemInstruction,
              store: false,
              ...(attempt.thinkingLevel
                ? { generation_config: { thinking_level: attempt.thinkingLevel } }
                : {}),
              response_format: {
                type: 'text',
                mime_type: 'application/json',
                schema: responseSchema,
              },
            }),
            attempt.timeoutMs,
            attempt.model
          );

          const textOut = extractJsonPayload(interaction.output_text ?? '');
          if (textOut) {
            rawJson = textOut;
            break;
          }
          lastError = new Error('O modelo Gemini retornou uma resposta vazia.');
        } catch (attemptErr: any) {
          lastError = attemptErr;
          if (attempt.model === 'gemini-4-hydrogen' && isTransientGeminiError(attemptErr)) {
            hydrogenCooldownUntil = Date.now() + 90_000;
          }
          if (!isTransientGeminiError(attemptErr)) {
            throw attemptErr;
          }
        }
      }

      if (!rawJson) {
        if (lastError) throw lastError;
        return res.status(502).json({
          error: 'O IAN recebeu uma resposta vazia do modelo. Clique em "Tentar novamente".',
          retryable: true,
        });
      }

      const parsed = JSON.parse(rawJson);

      const allowedPostures = new Set([
        'acolhedora',
        'investigativa',
        'provocadora',
        'estrategica',
        'desenvolvedora',
      ]);
      const posture = allowedPostures.has(parsed.posture) ? parsed.posture : 'acolhedora';

      const allowedWidgets = new Set([
        'none',
        'results_overview',
        'dimension_progress',
        'pdi_summary',
        'team_overview',
      ]);
      let visualWidget = allowedWidgets.has(parsed.visualWidget)
        ? parsed.visualWidget
        : 'none';
      if (visualWidget === 'team_overview' && !canManageTeam) {
        visualWidget = 'none';
      }

      const allowedActionTypes = new Set([
        'open_report',
        'open_pdi',
        'open_area',
        'launch_test',
        'open_my_results',
        'open_report_center',
        'open_offers',
        'navigate_section',
        'create_squad',
        'create_invite_link',
        'update_pdi_status',
        'save_memory_note',
        'open_profile_360',
      ]);

      const writeActionTypes = new Set([
        'create_squad',
        'create_invite_link',
        'update_pdi_status',
        'save_memory_note',
      ]);

      const completedRecordIdsSet = new Set<string>(
        Array.isArray(context.completedRecords)
          ? context.completedRecords
              .map((r: any) => String(r?.recordId || '').trim())
              .filter(Boolean)
          : []
      );
      const completedTestIdsSet = new Set<string>(
        Array.isArray(context.completedRecords)
          ? context.completedRecords
              .map((r: any) => String(r?.testId || '').trim().toLowerCase())
              .filter(Boolean)
          : []
      );
      const teamMemberIdsSet = new Set<string>(
        Array.isArray(context.teamSummary?.members)
          ? context.teamSummary.members
              .map((m: any) => String(m?.discRecordId || '').trim())
              .filter(Boolean)
          : []
      );
      const pdiActionIdsSet = new Set<string>(
        Array.isArray(context.unifiedPdiSummary?.items)
          ? context.unifiedPdiSummary.items
              .map((i: any) => String(i?.id || '').trim())
              .filter(Boolean)
          : []
      );

      const cleanActions: Array<Record<string, any>> = [];
      if (Array.isArray(parsed.actions)) {
        for (let i = 0; i < parsed.actions.length && cleanActions.length < 5; i++) {
          const a = parsed.actions[i];
          if (!a || !allowedActionTypes.has(a.type)) continue;
          if (
            (a.type === 'navigate_section' ||
              a.type === 'create_squad' ||
              a.type === 'create_invite_link') &&
            !canManageTeam
          ) {
            continue;
          }
          const reqRecordId = a.recordId ? String(a.recordId).trim() : undefined;
          const reqTestId = a.testId ? String(a.testId).trim() : undefined;
          const validRecordId =
            reqRecordId && completedRecordIdsSet.has(reqRecordId) ? reqRecordId : undefined;
          if (
            a.type === 'open_report' &&
            !validRecordId &&
            (!reqTestId || !completedTestIdsSet.has(reqTestId.toLowerCase()))
          ) {
            continue;
          }

          let squadProposal: Record<string, any> | undefined;
          if (a.type === 'create_squad') {
            const sp = a.squadProposal;
            if (!sp || !String(sp.name || '').trim()) continue;
            const validMemberIds = Array.isArray(sp.memberIds)
              ? sp.memberIds
                  .map((id: any) => String(id || '').trim())
                  .filter((id: string) => teamMemberIdsSet.has(id))
              : [];
            const validLeaderId =
              sp.leaderId && teamMemberIdsSet.has(String(sp.leaderId).trim())
                ? String(sp.leaderId).trim()
                : undefined;
            squadProposal = {
              name: String(sp.name).trim().slice(0, 80),
              objective: sp.objective ? String(sp.objective).trim().slice(0, 260) : undefined,
              deadline: sp.deadline ? String(sp.deadline).trim().slice(0, 80) : undefined,
              leaderName: sp.leaderName ? String(sp.leaderName).trim().slice(0, 80) : undefined,
              leaderId: validLeaderId,
              memberNames: Array.isArray(sp.memberNames)
                ? sp.memberNames.map((n: any) => String(n || '').trim()).filter(Boolean).slice(0, 25)
                : [],
              memberIds: validMemberIds,
              targetArea: sp.targetArea ? String(sp.targetArea).trim().slice(0, 80) : undefined,
            };
          }

          let inviteProposal: Record<string, any> | undefined;
          if (a.type === 'create_invite_link') {
            const ip = a.inviteProposal;
            const tid = String(ip?.testId || reqTestId || 'disc').trim();
            if (!validIdsSet.has(tid) && tid !== 'disc') continue;
            inviteProposal = {
              testId: tid,
              department: ip?.department ? String(ip.department).trim().slice(0, 80) : undefined,
              audience: ip?.audience === 'candidato' ? 'candidato' : 'colaborador',
              jobTitle: ip?.jobTitle ? String(ip.jobTitle).trim().slice(0, 80) : undefined,
              label: ip?.label ? String(ip.label).trim().slice(0, 120) : undefined,
            };
          }

          let pdiProposal: Record<string, any> | undefined;
          if (a.type === 'update_pdi_status') {
            const pp = a.pdiProposal;
            const actionId = String(pp?.actionId || '').trim();
            const status = pp?.status;
            if (
              !actionId ||
              !pdiActionIdsSet.has(actionId) ||
              (status !== 'pendente' && status !== 'em_andamento' && status !== 'concluido')
            ) {
              continue;
            }
            pdiProposal = {
              actionId,
              status,
              targetDate: pp?.targetDate ? String(pp.targetDate).trim().slice(0, 20) : undefined,
              title: pp?.title ? String(pp.title).trim().slice(0, 80) : undefined,
            };
          }

          let memoryProposal: Record<string, any> | undefined;
          if (a.type === 'save_memory_note') {
            const mp = a.memoryProposal;
            const content = String(mp?.content || '').trim().slice(0, 280);
            if (!content) continue;
            const cat =
              mp?.category === 'objetivo' || mp?.category === 'preferencia'
                ? mp.category
                : 'contexto';
            memoryProposal = { content, category: cat };
          }

          cleanActions.push({
            id: `ian_act_${Date.now()}_${i}`,
            type: a.type,
            label: String(a.label || 'Executar no sistema').trim(),
            testId: reqTestId,
            recordId: validRecordId,
            areaId: a.areaId ? String(a.areaId).trim() : undefined,
            sectionId: a.sectionId ? String(a.sectionId).trim() : undefined,
            reportMode: a.reportMode === 'complete' ? 'complete' : 'tabs',
            memberName: a.memberName ? String(a.memberName).trim().slice(0, 80) : undefined,
            ...(squadProposal ? { squadProposal } : {}),
            ...(inviteProposal ? { inviteProposal } : {}),
            ...(pdiProposal ? { pdiProposal } : {}),
            ...(memoryProposal ? { memoryProposal } : {}),
          });
        }
      }

      const seenIds = new Set<string>();
      const cleanPrincipais: Array<{ id: string; reason: string }> = [];
      if (Array.isArray(parsed.principalTests)) {
        for (const item of parsed.principalTests) {
          const id = String(item?.id || '').trim();
          if (id && validIdsSet.has(id) && !seenIds.has(id) && cleanPrincipais.length < 3) {
            seenIds.add(id);
            cleanPrincipais.push({
              id,
              reason:
                String(item?.reason || '').trim() ||
                'Instrumento principal alinhado ao seu momento.',
            });
          }
        }
      }

      const cleanComplementares: Array<{ id: string; reason: string }> = [];
      if (Array.isArray(parsed.complementaryTests)) {
        for (const item of parsed.complementaryTests) {
          const id = String(item?.id || '').trim();
          if (id && validIdsSet.has(id) && !seenIds.has(id) && cleanComplementares.length < 4) {
            seenIds.add(id);
            cleanComplementares.push({
              id,
              reason:
                String(item?.reason || '').trim() ||
                'Aprofunda a leitura complementar do seu perfil.',
            });
          }
        }
      }

      const followUpChips = Array.isArray(parsed.followUpChips)
        ? parsed.followUpChips
            .map((c: unknown) => String(c || '').trim())
            .filter(Boolean)
            .slice(0, 3)
        : [];

      const allowedExpressions = new Set([
        'neutro',
        'acolhedor',
        'atencao',
        'reflexao',
        'explicacao',
        'firme',
        'desapontado',
        'feliz',
        'comemoracao',
        'preocupado',
      ]);
      const allowedMoods = new Set(['calm', 'warm', 'analytical', 'assertive', 'celebratory']);
      const allowedMovements = new Set([
        'idle',
        'nod',
        'lean_in',
        'gesture_explain',
        'celebrate',
        'confront_hold',
      ]);
      const allowedCardTypes = new Set([
        'none',
        'explicativo',
        'escolha',
        'acao',
        'reconhecimento',
        'reflexao',
        'desenvolvimento',
      ]);

      const rawDir = parsed.avatarDirective;
      const defaultExprByPosture: Record<string, string> = {
        acolhedora: 'acolhedor',
        investigativa: 'reflexao',
        provocadora: 'firme',
        estrategica: 'explicacao',
        desenvolvedora: 'explicacao',
      };
      const cleanExpression =
        rawDir && allowedExpressions.has(rawDir.expression)
          ? rawDir.expression
          : defaultExprByPosture[posture] || 'neutro';
      const cleanMood =
        rawDir && allowedMoods.has(rawDir.mood)
          ? rawDir.mood
          : posture === 'provocadora'
          ? 'assertive'
          : posture === 'acolhedora'
          ? 'warm'
          : 'analytical';
      const cleanMovement =
        rawDir && allowedMovements.has(rawDir.movement)
          ? rawDir.movement
          : posture === 'provocadora'
          ? 'confront_hold'
          : posture === 'estrategica' || posture === 'desenvolvedora'
          ? 'gesture_explain'
          : 'nod';

      const avatarDirective = {
        expression: cleanExpression,
        mood: cleanMood,
        movement: cleanMovement,
        highlightMode: Boolean(rawDir?.highlightMode),
        cardType:
          rawDir && allowedCardTypes.has(rawDir.cardType) ? rawDir.cardType : 'none',
        bubbleHeadline: rawDir?.bubbleHeadline
          ? String(rawDir.bubbleHeadline).trim().slice(0, 80)
          : undefined,
      };

      const normalizedClarifying = parsed.clarifyingQuestion
        ? String(parsed.clarifyingQuestion).trim()
        : undefined;

      const firstAct = cleanActions[0];
      const safeAutoExecute = Boolean(
        parsed.autoExecuteFirstAction &&
          firstAct &&
          !writeActionTypes.has(firstAct.type) &&
          (firstAct.type !== 'open_report' ||
            firstAct.recordId ||
            (firstAct.testId && completedTestIdsSet.has(firstAct.testId.toLowerCase())))
      );

      return res.json({
        transcript: transcript || undefined,
        posture,
        assistantMessage:
          String(parsed.assistantMessage || '').trim() ||
          'Estou aqui com você. Me diga como prefere seguir a partir dos seus dados.',
        clarifyingQuestion: normalizedClarifying,
        followUpChips,
        visualWidget,
        actions: cleanActions,
        autoExecuteFirstAction: safeAutoExecute,
        principalTests: cleanPrincipais,
        complementaryTests: cleanComplementares,
        avatarDirective,
      });
    } catch (err: any) {
      console.error('Gemini API Error in /api/ian:', err);
      const formatted = formatFriendlyIanError(err);
      return res.status(formatted.statusCode).json({
        error: formatted.message,
        retryable: formatted.retryable,
      });
    }
  });

  // Síntese de voz natural para o IAN usando Gemini 3.8 Flash Lite TTS (v1beta)
  app.post('/api/ian/tts', requireAuth, aiLimiter, async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY || '';
      if (!apiKey) {
        return res.status(503).json({
          error: 'Chave Gemini não configurada para síntese de voz.',
        });
      }

      const audioAi =
        audioGeminiAi ||
        new GoogleGenAI({
          apiKey,
          apiVersion: 'v1beta',
        });

      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const rawText = typeof body.text === 'string' ? body.text.trim() : '';
      const expression = typeof body.expression === 'string' ? body.expression : 'neutro';

      if (!rawText) {
        return res.status(400).json({ error: 'Texto vazio para síntese de voz.' });
      }

      const cleanText = rawText
        .replace(/[*_`#>]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 1100);

      const styleByExpression: Record<string, string> = {
        acolhedor: 'Warm, empathetic, reassuring Brazilian mentor voice, calm conversational pace',
        preocupado: 'Gentle, attentive, caring and grounded mentor voice, measured pace',
        firme: 'Confident, clear, grounded executive mentor voice, respectful and firm',
        desapontado: 'Serious, respectful, composed mentor voice, steady cadence',
        feliz: 'Encouraging, warm, naturally positive mentor voice',
        comemoracao: 'Warmly enthusiastic yet mature executive mentor voice',
        reflexao: 'Thoughtful, measured, calm reflective voice',
        explicacao: 'Clear, articulate, engaging executive mentor voice',
      };

      const ttsInteraction = await withTimeout(
        audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text: cleanText,
              annotations: [
                {
                  type: 'speech_metadata',
                  style:
                    styleByExpression[expression] ||
                    'Natural, warm, articulate Brazilian male executive mentor voice',
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'pt-BR',
                voice: 'Charon',
              },
            ],
          },
          store: false,
        }),
        14000,
        'gemini-3.8-flash-lite-tts'
      );

      const audio = ttsInteraction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({
          error: 'Não foi possível gerar o áudio da resposta neste momento.',
        });
      }

      return res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      });
    } catch (err: any) {
      console.error('Gemini TTS Error in /api/ian/tts:', err);
      const formatted = formatFriendlyIanError(err);
      return res.status(formatted.statusCode).json({
        error: formatted.message,
      });
    }
  });

  // Healthcheck endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      storageBackend: getStorageBackendMode(),
      serverless: isServerless,
      timestamp: new Date().toISOString(),
    });
  });

  if (!isServerless) {
    const distDir = path.join(__dirname, '..', 'dist');
    if (process.env.NODE_ENV === 'production') {
      app.use(
        express.static(distDir, {
          setHeaders: (res, filePath) => {
            if (
              filePath.endsWith('sw.js') ||
              filePath.endsWith('version.json') ||
              filePath.endsWith('manifest.webmanifest') ||
              filePath.endsWith('index.html')
            ) {
              res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            } else if (
              filePath.includes('pwa-') ||
              filePath.endsWith('apple-touch-icon.png') ||
              filePath.includes(`${path.sep}favicons${path.sep}`)
            ) {
              res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
            }
          },
        })
      );
      app.get('*', (_req, res) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          host: '0.0.0.0',
          allowedHosts: true,
          hmr: false,
          ws: false,
        },
        appType: 'spa',
      });
      // Vite 8.4 still injects transport.connect() to port 24678 in /@vite/client
      // even when server.hmr and server.ws are false in middlewareMode.
      // Swap wsTransport for a no-op transport while keeping transport.connect()
      // and all /@vite/client exports intact so import.meta.hot.send() (e.g. from
      // vite-plugin-pwa) never throws SendBeforeConnectError.
      app.get('/@vite/client', async (req, res, next) => {
        try {
          const transformed = await vite.transformRequest(
            req.originalUrl || '/@vite/client'
          );
          if (!transformed?.code) {
            return next();
          }
          const patchedCode = transformed.code
            .replace(
              /let wsTransport = createWebSocketModuleRunnerTransport\(\{[\s\S]*?\}\);/,
              'let wsTransport = { connect() {}, disconnect() {}, send() {} };'
            )
            .replace(
              'console.debug("[vite] connecting...");',
              'console.debug("[vite] HMR disabled in middlewareMode");'
            );
          res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
          return res.send(patchedCode);
        } catch (err) {
          return next(err);
        }
      });
      app.use(vite.middlewares);
    }
  }

  return app;
}
