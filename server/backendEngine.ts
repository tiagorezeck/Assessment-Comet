import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { Request, Response, NextFunction } from 'express';

export type UserRole = 'admin' | 'empresa' | 'pessoal';

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  companyId?: string;
  companyName?: string;
  profissao?: string;
  whatsapp?: string;
  birthDate?: string;
  tenantKey: string;
  folderSlug: string;
  exp: number;
}

export interface StoredCredential {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  status: 'ativo' | 'bloqueado' | 'pendente';
  companyId?: string;
  companyName?: string;
  profissao?: string;
  whatsapp?: string;
  birthDate?: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface DeltaEntry {
  revision: number;
  collection: string;
  op: 'upsert' | 'delete';
  id: string;
  record: unknown;
  updatedAt: string;
}

export interface TenantScopeInfo {
  role: UserRole;
  accountType: 'admin' | 'pj' | 'pf';
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
  tenantKey: string;
  displayName: string;
  folderSlug: string;
  companyId?: string;
  userEmail?: string;
  userId?: string;
}

export const SESSION_COOKIE_NAME = 'comet_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 dias (sessão deslizante renovada em uso)
const MAX_DELTA_ENTRIES = 500;

// Chave de assinatura estável entre instâncias serverless e reinícios do servidor
function resolveSessionSecretKey(): string {
  const explicit = String(process.env.SESSION_SECRET || '').trim();
  if (explicit.length >= 16) return explicit;

  // Deriva chave determinística a partir de segredos de servidor já configurados
  // para evitar logouts aleatórios entre instâncias serverless da Vercel.
  const seedParts = [
    process.env.DRIVE_API_SECRET,
    process.env.GAS_WEBAPP_URL,
    process.env.ADMIN_MASTER_PASSWORD,
    process.env.GEMINI_API_KEY,
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);

  if (seedParts.length > 0) {
    return crypto
      .createHash('sha256')
      .update(`comet-session-v1:${seedParts.join('|')}`)
      .digest('hex');
  }

  // Fallback para dev local sem variáveis configuradas: persiste em /tmp para sobreviver a reinícios
  if (!process.env.VERCEL) {
    try {
      const secretFile = path.join(os.tmpdir(), 'comet-dev-session-secret');
      if (fs.existsSync(secretFile)) {
        const saved = fs.readFileSync(secretFile, 'utf8').trim();
        if (saved.length >= 32) return saved;
      }
      const generated = crypto.randomBytes(32).toString('hex');
      fs.writeFileSync(secretFile, generated, { mode: 0o600, encoding: 'utf8' });
      return generated;
    } catch {
      // ignora erro de permissão em ambientes restritos
    }
  }

  return crypto.randomBytes(32).toString('hex');
}

const SESSION_SECRET_KEY = resolveSessionSecretKey();

const DEFAULT_ADMIN_EMAIL = String(process.env.ADMIN_MASTER_EMAIL || 'proftiagorezeck@gmail.com')
  .trim()
  .toLowerCase();

export function normalizeEmail(raw?: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function sanitizeId(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || 'conta';
}

export function slugLabel(raw: string, maxLen = 28): string {
  const str = String(raw || 'Conta')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return (str || 'Conta').slice(0, maxLen);
}

export function buildServerTenantScope(user: {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  companyId?: string;
  companyName?: string;
}): TenantScopeInfo {
  if (user.role === 'admin') {
    return {
      role: 'admin',
      accountType: 'admin',
      tenantKey: '_admin_master',
      displayName: user.name || 'Administrador Master',
      folderSlug: '_Admin_Master',
      userId: user.userId,
      userEmail: normalizeEmail(user.email),
    };
  }
  if (user.role === 'empresa') {
    const cid = user.companyId || sanitizeId(user.email || user.userId);
    const safeCid = sanitizeId(cid);
    const label = user.companyName || user.name || cid;
    return {
      role: 'empresa',
      accountType: 'pj',
      tenantKey: `pj_${safeCid}`,
      displayName: label,
      folderSlug: `PJ_${slugLabel(label, 28)}__${safeCid.slice(0, 24)}`,
      companyId: cid,
      userId: user.userId,
      userEmail: normalizeEmail(user.email),
    };
  }
  const emailLow = normalizeEmail(user.email);
  const safeId = sanitizeId(emailLow || user.userId);
  const label = user.name || emailLow || user.userId;
  return {
    role: 'pessoal',
    accountType: 'pf',
    tenantKey: `pf_${safeId.slice(0, 48)}`,
    displayName: label,
    folderSlug: `PF_${slugLabel(label, 28)}__${safeId.slice(0, 24)}`,
    userId: user.userId,
    userEmail: emailLow,
  };
}

// =========================================================================
// HASH DE SENHAS (scrypt + timingSafeEqual)
// =========================================================================

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, expectedHash: string, salt: string): boolean {
  if (!password || !expectedHash || !salt) return false;
  try {
    const computed = crypto.scryptSync(String(password), salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (computed.length !== expected.length) return false;
    return crypto.timingSafeEqual(computed, expected);
  } catch {
    return false;
  }
}

export function verifySecretConstantTime(input: string, expected: string): boolean {
  if (!input || !expected) return false;
  const a = Buffer.from(String(input));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// =========================================================================
// COOKIE HttpOnly ASSINADO (HMAC-SHA256)
// =========================================================================

function signTokenPayload(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET_KEY)
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyTokenString(token: string): SessionPayload | null {
  try {
    const parts = String(token || '').split('.');
    if (parts.length !== 2) return null;
    const [data, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', SESSION_SECRET_KEY)
      .update(data)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed || typeof parsed !== 'object' || !parsed.userId || !parsed.email || !parsed.role) {
      return null;
    }
    if (Date.now() > Number(parsed.exp || 0)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(header?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  const pairs = header.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

function buildSessionCookieAttributes(req?: Request): string {
  const forwardedProto = String(req?.headers?.['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isHttps = req
    ? forwardedProto === 'https' || Boolean(req.secure) || Boolean(process.env.VERCEL)
    : true;

  if (!isHttps) {
    return 'Path=/; HttpOnly; SameSite=Lax';
  }
  // Na Vercel (mesmo domínio, incluindo PWA instalado no iOS/Safari), SameSite=Lax evita descarte do cookie.
  // No preview em iframe cross-site (AI Studio), SameSite=None; Partitioned é necessário.
  if (process.env.VERCEL) {
    return 'Path=/; HttpOnly; Secure; SameSite=Lax';
  }
  return 'Path=/; HttpOnly; Secure; SameSite=None; Partitioned';
}

export function setSessionCookie(
  res: Response,
  session: Omit<SessionPayload, 'exp'>,
  req?: Request
): SessionPayload {
  const fullSession: SessionPayload = {
    ...session,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const token = signTokenPayload(fullSession);
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Max-Age=${maxAgeSec}; ${buildSessionCookieAttributes(req)}`
  );
  return fullSession;
}

export function clearSessionCookie(res: Response, req?: Request): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Max-Age=0; ${buildSessionCookieAttributes(req)}`
  );
}

export function readSessionFromRequest(req: Request): SessionPayload | null {
  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  if (!cookieToken) return null;
  return verifyTokenString(cookieToken);
}

// =========================================================================
// PROTEÇÃO CONTRA REQUISIÇÕES CRUZADAS E ABUSO (RATE LIMIT)
// =========================================================================

export function verifyRequestOrigin(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;

  const customHdr = String(req.headers['x-requested-with'] || '').trim();
  if (customHdr === 'COMET-SPA') return true;

  const origin = String(req.headers.origin || '').trim();
  if (!origin) return true; // chamadas same-origin diretas / curl de saúde

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const fwdHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim().toLowerCase();
    const host = String(req.headers.host || '').trim().toLowerCase();
    return Boolean(originHost && (originHost === fwdHost || originHost === host));
  } catch {
    return false;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!verifyRequestOrigin(req)) {
    res.status(403).json({ error: 'Origem da requisição não autorizada.' });
    return;
  }
  const session = readSessionFromRequest(req);
  if (!session) {
    res.status(401).json({ error: 'Sessão expirada ou não autenticada.' });
    return;
  }
  (req as any).cometSession = session;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    const session = (req as any).cometSession as SessionPayload;
    if (session.role !== 'admin') {
      res.status(403).json({ error: 'Acesso restrito ao Administrador Master.' });
      return;
    }
    next();
  });
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function createRateLimiter(options: { windowMs: number; max: number; keyPrefix: string }) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const session = readSessionFromRequest(req);
    const ip =
      String(req.headers['x-forwarded-for'] || '')
        .split(',')[0]
        .trim() ||
      req.socket?.remoteAddress ||
      'unknown';
    const key = `${options.keyPrefix}:${session?.userId || ip}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || now > entry.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    if (entry.count >= options.max) {
      const retrySec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySec));
      res.status(429).json({
        error: `Muitas requisições seguidas. Aguarde ${retrySec}s e tente novamente.`,
        retryable: true,
      });
      return;
    }
    entry.count += 1;
    next();
  };
}

// =========================================================================
// MOTOR DE DADOS UNIFICADO: GAS v7.0 BaaS (Drive/Sheets) + Fallback Memória
// =========================================================================

export function isGasConfigured(): boolean {
  const url = String(process.env.GAS_WEBAPP_URL || '').trim();
  return Boolean(url && url.startsWith('https://') && url.includes('/exec'));
}

export function getStorageBackendMode(): 'gas' | 'memory' {
  return isGasConfigured() ? 'gas' : 'memory';
}

export function emptyCollections() {
  return {
    companies: [] as any[],
    completedTests: [] as any[],
    managedUsers: [] as any[],
    platformSettings: {} as Record<string, any>,
    releaseRules: [] as any[],
    leadPackages: [] as any[],
    companyPlans: [] as any[],
    companyLedgers: {} as Record<string, any>,
    inviteLinks: [] as any[],
    userEntitlements: {} as Record<string, any>,
    contracts: [] as any[],
    invoices: [] as any[],
  };
}

export function emptySnapshot(tenantKey = '_admin_master') {
  return {
    schemaVersion: 2,
    app: 'ASSESSMENT_COMET',
    revision: 0,
    updatedAt: new Date().toISOString(),
    tenantKey,
    collections: emptyCollections(),
  };
}

const ALLOWED_COLLECTIONS: Record<string, 'array' | 'map' | 'object'> = {
  companies: 'array',
  completedTests: 'array',
  managedUsers: 'array',
  releaseRules: 'array',
  leadPackages: 'array',
  companyPlans: 'array',
  inviteLinks: 'array',
  contracts: 'array',
  invoices: 'array',
  companyLedgers: 'map',
  userEntitlements: 'map',
  platformSettings: 'object',
};

// Store em memória no servidor (usado apenas antes de configurar GAS_WEBAPP_URL)
// Sempre inicia ZERADO — sem dados fictícios nem localStorage.
const memoryRuntime: {
  credentials: Record<string, StoredCredential>;
  snapshots: Record<string, ReturnType<typeof emptySnapshot>>;
  deltas: Record<string, DeltaEntry[]>;
  kv: Record<string, Record<string, Record<string, unknown>>>;
} = {
  credentials: {},
  snapshots: { _admin_master: emptySnapshot('_admin_master') },
  deltas: { _admin_master: [] },
  kv: {},
};

function getMemorySnap(tenantKey: string) {
  if (!memoryRuntime.snapshots[tenantKey]) {
    memoryRuntime.snapshots[tenantKey] = emptySnapshot(tenantKey);
  }
  return memoryRuntime.snapshots[tenantKey];
}

function appendMemoryDelta(tenantKey: string, entry: DeltaEntry) {
  if (!memoryRuntime.deltas[tenantKey]) memoryRuntime.deltas[tenantKey] = [];
  memoryRuntime.deltas[tenantKey].push(entry);
  if (memoryRuntime.deltas[tenantKey].length > MAX_DELTA_ENTRIES) {
    memoryRuntime.deltas[tenantKey] = memoryRuntime.deltas[tenantKey].slice(-MAX_DELTA_ENTRIES);
  }
}

export interface TenantMotorConfig {
  mode: 'global' | 'dedicated';
  dedicatedGasUrl?: string;
  dedicatedSecret?: string;
  updatedAt?: string;
}

export interface TenantMotorStatus {
  companyId: string;
  mode: 'global' | 'dedicated';
  dedicatedGasUrl: string;
  dedicatedSecretConfigured: boolean;
  gasConfigured: boolean;
  pendingInboxCount: number;
  processedCount: number;
  lastConsolidatedAt: string | null;
  driveFolderPath?: string;
  folderUrl?: string;
  updatedAt: string | null;
  message?: string;
}

const tenantMotorCache = new Map<string, TenantMotorConfig>();

function normalizeAndValidateGasUrl(rawUrl: string): string {
  const cleaned = String(rawUrl || '').trim().replace(/\/u\/\d+\//g, '/');
  if (!cleaned) {
    throw new Error('URL do Google Apps Script (/exec) não informada.');
  }
  const parsedUrl = new URL(cleaned);
  if (
    parsedUrl.protocol !== 'https:' ||
    (parsedUrl.hostname !== 'script.google.com' &&
      parsedUrl.hostname !== 'script.googleusercontent.com')
  ) {
    throw new Error('URL inválida: use um link HTTPS oficial do Google Apps Script (script.google.com).');
  }
  return parsedUrl.toString();
}

function getDedicatedMotorForScope(scope?: TenantScopeInfo): { url: string; secret: string } | null {
  if (!scope || scope.role === 'admin' || !scope.companyId) return null;
  const cid = sanitizeId(scope.companyId);
  const cfg = tenantMotorCache.get(cid);
  if (cfg && cfg.mode === 'dedicated' && cfg.dedicatedGasUrl) {
    return {
      url: cfg.dedicatedGasUrl,
      secret: String(cfg.dedicatedSecret || '').trim(),
    };
  }
  return null;
}

export function isGasConfiguredForScope(scope?: TenantScopeInfo): boolean {
  if (getDedicatedMotorForScope(scope)) return true;
  return isGasConfigured();
}

async function callRawGasEngine(
  rawUrl: string,
  secret: string,
  action: string,
  scope: TenantScopeInfo,
  payload?: Record<string, unknown>
): Promise<any> {
  const validUrl = normalizeAndValidateGasUrl(rawUrl);
  const parsedUrl = new URL(validUrl);

  const isGet = new Set([
    'ping',
    'test',
    'get',
    'list_files',
    'get_file',
    'list_tenants',
    'check_version',
    'get_delta',
    'get_kv',
    'inbox_status',
    'auth_status',
    'auth_get_user',
  ]).has(action);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);

  try {
    let response: globalThis.Response;
    if (isGet) {
      const urlObj = new URL(parsedUrl.toString());
      urlObj.searchParams.set('action', action);
      if (secret) urlObj.searchParams.set('token', secret);
      urlObj.searchParams.set('tenantRole', scope.role);
      urlObj.searchParams.set('accountType', scope.accountType);
      if (scope.organizationType) urlObj.searchParams.set('organizationType', scope.organizationType);
      urlObj.searchParams.set('tenantKey', scope.tenantKey);
      urlObj.searchParams.set('folderSlug', scope.folderSlug);
      urlObj.searchParams.set('displayName', scope.displayName);
      if (scope.companyId) urlObj.searchParams.set('companyId', scope.companyId);
      if (scope.userEmail) urlObj.searchParams.set('userEmail', scope.userEmail);
      if (scope.userId) urlObj.searchParams.set('userId', scope.userId);
      if (payload) {
        Object.entries(payload).forEach(([k, v]) => {
          if (v !== undefined && v !== null) urlObj.searchParams.set(k, String(v));
        });
      }
      urlObj.searchParams.set('t', String(Date.now()));
      response = await fetch(urlObj.toString(), {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
      });
    } else {
      response = await fetch(parsedUrl.toString(), {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          ...(payload || {}),
          action,
          token: secret || undefined,
          tenantScope: scope,
        }),
        signal: controller.signal,
      });
    }

    const text = await response.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Resposta inválida do Apps Script (status ${response.status}).`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export async function callGasEngine(
  action: string,
  scope: TenantScopeInfo,
  payload?: Record<string, unknown>
): Promise<any> {
  // Se a organização tiver um motor Drive/Apps Script próprio configurado, roteia automaticamente para ele
  if (scope?.companyId && !tenantMotorCache.has(sanitizeId(scope.companyId))) {
    // Pré-carrega apenas quando não estamos já consultando o próprio KV global
    if (action !== 'get_kv' && action !== 'save_kv') {
      await hydrateCompanyMotorFromMaster(scope.companyId).catch(() => null);
    }
  }
  const dedicated = getDedicatedMotorForScope(scope);
  if (dedicated) {
    return callRawGasEngine(dedicated.url, dedicated.secret, action, scope, payload);
  }
  const rawUrl = String(process.env.GAS_WEBAPP_URL || '').trim();
  if (!rawUrl) {
    throw new Error('GAS_WEBAPP_URL não configurada no servidor.');
  }
  const secret = String(process.env.DRIVE_API_SECRET || '').trim();
  return callRawGasEngine(rawUrl, secret, action, scope, payload);
}

const ADMIN_INTERNAL_SCOPE: TenantScopeInfo = {
  role: 'admin',
  accountType: 'admin',
  tenantKey: '_admin_master',
  displayName: 'Administrador Master',
  folderSlug: '_Admin_Master',
};

// =========================================================================
// OPERAÇÕES DE CREDENCIAIS (AUTH)
// =========================================================================

export async function getAuthBootstrapStatus(): Promise<{
  needsInitialAdminSetup: boolean;
  hasEnvAdminPassword: boolean;
  storageBackend: 'gas' | 'memory';
  databaseWarning?: string;
}> {
  const hasEnvAdminPassword = Boolean(process.env.ADMIN_MASTER_PASSWORD && process.env.ADMIN_MASTER_PASSWORD.trim().length > 0);
  if (hasEnvAdminPassword) {
    return {
      needsInitialAdminSetup: false,
      hasEnvAdminPassword: true,
      storageBackend: getStorageBackendMode(),
    };
  }

  if (isGasConfigured()) {
    try {
      const res = await callGasEngine('auth_status', ADMIN_INTERNAL_SCOPE);
      if (
        res?.status === 'unauthorized' ||
        res?.status === 'error' ||
        Number(res?.statusCode || 0) >= 400
      ) {
        return {
          needsInitialAdminSetup: false,
          hasEnvAdminPassword: false,
          storageBackend: 'gas',
          databaseWarning:
            res?.status === 'unauthorized'
              ? 'Apps Script recusou o token de segurança. Verifique se DRIVE_API_SECRET no servidor é igual ao configurado no Google Apps Script.'
              : res?.message || 'Erro retornado pelo Google Apps Script ao verificar o banco.',
        };
      }
      return {
        needsInitialAdminSetup: !Boolean(res?.hasAdminCredential),
        hasEnvAdminPassword: false,
        storageBackend: 'gas',
      };
    } catch (err: any) {
      return {
        needsInitialAdminSetup: false,
        hasEnvAdminPassword: false,
        storageBackend: 'gas',
        databaseWarning:
          err?.message || 'Não foi possível conectar ao Google Apps Script (verifique GAS_WEBAPP_URL).',
      };
    }
  }

  const hasMemAdmin = Object.values(memoryRuntime.credentials).some((c) => c.role === 'admin');
  return {
    needsInitialAdminSetup: !hasMemAdmin,
    hasEnvAdminPassword: false,
    storageBackend: 'memory',
  };
}

export async function getCredentialByEmail(email: string): Promise<StoredCredential | null> {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return null;

  if (isGasConfigured()) {
    const res = await callGasEngine('auth_get_user', ADMIN_INTERNAL_SCOPE, { userEmail: cleanEmail });
    if (res?.status === 'unauthorized' || Number(res?.statusCode || 0) === 401) {
      throw new Error(
        'GAS_UNAUTHORIZED: Apps Script recusou a leitura de credenciais. Confira se DRIVE_API_SECRET no servidor corresponde ao script.'
      );
    }
    if (res?.status === 'error' || Number(res?.statusCode || 0) >= 400) {
      throw new Error(res?.message || 'Erro ao consultar credencial no Google Apps Script.');
    }
    return (res?.user as StoredCredential) || null;
  }

  return memoryRuntime.credentials[cleanEmail] || null;
}

export async function upsertCredential(cred: StoredCredential): Promise<void> {
  const cleanEmail = normalizeEmail(cred.email);
  if (isGasConfigured()) {
    const res = await callGasEngine('auth_upsert_user', ADMIN_INTERNAL_SCOPE, {
      email: cleanEmail,
      record: { ...cred, email: cleanEmail },
    });
    if (res?.status === 'unauthorized' || res?.status === 'error' || Number(res?.statusCode || 0) >= 400) {
      throw new Error(res?.message || 'Erro ao salvar credencial no Google Apps Script.');
    }
    return;
  }
  memoryRuntime.credentials[cleanEmail] = { ...cred, email: cleanEmail };
}

export async function bootstrapAdminCredential(params: {
  email: string;
  name: string;
  password: string;
}): Promise<{ ok: boolean; error?: string; user?: StoredCredential }> {
  const status = await getAuthBootstrapStatus();
  if (!status.needsInitialAdminSetup) {
    return { ok: false, error: 'Administrador Master já está configurado.' };
  }
  const cleanEmail = normalizeEmail(params.email);
  const { hash, salt } = hashPassword(params.password);
  const now = new Date().toISOString();
  const user: StoredCredential = {
    userId: `usr_admin_${Date.now().toString(36)}`,
    email: cleanEmail,
    name: String(params.name || 'Administrador Master').trim(),
    role: 'admin',
    status: 'ativo',
    passwordHash: hash,
    passwordSalt: salt,
    createdAt: now,
    updatedAt: now,
  };

  if (isGasConfigured()) {
    const res = await callGasEngine('auth_bootstrap_admin', ADMIN_INTERNAL_SCOPE, {
      userId: user.userId,
      email: user.email,
      name: user.name,
      passwordHash: hash,
      passwordSalt: salt,
    });
    if (res?.status === 'conflict') {
      return { ok: false, error: 'Administrador Master já está configurado.' };
    }
    if (res?.status !== 'success') {
      return { ok: false, error: res?.message || 'Erro ao gravar credencial Master no Drive.' };
    }
    return { ok: true, user };
  }

  memoryRuntime.credentials[cleanEmail] = user;
  return { ok: true, user };
}

export async function verifyEnvMasterOverride(email: string, password: string): Promise<StoredCredential | null> {
  const envPass = String(process.env.ADMIN_MASTER_PASSWORD || '').trim();
  if (!envPass) return null;
  const cleanEmail = normalizeEmail(email);
  if (cleanEmail !== DEFAULT_ADMIN_EMAIL) return null;
  if (!verifySecretConstantTime(password, envPass)) return null;
  const now = new Date().toISOString();
  return {
    userId: 'usr_admin_master',
    email: DEFAULT_ADMIN_EMAIL,
    name: 'Administrador Master',
    role: 'admin',
    status: 'ativo',
    passwordHash: '',
    passwordSalt: '',
    createdAt: now,
    updatedAt: now,
  };
}

// =========================================================================
// OPERAÇÕES DE DADOS (VERSÃO, DELTA, CRUD GRANULAR, KV STORE)
// =========================================================================

export async function checkScopeVersion(scope: TenantScopeInfo) {
  if (isGasConfigured()) {
    return await callGasEngine('check_version', scope);
  }
  const snap = getMemorySnap(scope.tenantKey);
  return {
    status: 'success',
    tenantKey: scope.tenantKey,
    revision: snap.revision,
    updatedAt: snap.updatedAt,
    source: 'memory',
  };
}

export async function getScopeDelta(scope: TenantScopeInfo, sinceRevision: number) {
  if (isGasConfigured()) {
    return await callGasEngine('get_delta', scope, { sinceRevision: String(sinceRevision) });
  }
  const snap = getMemorySnap(scope.tenantKey);
  if (snap.revision <= sinceRevision) {
    return {
      status: 'success',
      tenantKey: scope.tenantKey,
      revision: snap.revision,
      updatedAt: snap.updatedAt,
      changes: [],
      fullResyncRequired: false,
    };
  }
  const log = memoryRuntime.deltas[scope.tenantKey] || [];
  const changes = log.filter((e) => e.revision > sinceRevision);
  if (log.length === 0 || sinceRevision < (log[0].revision - 1)) {
    return {
      status: 'success',
      tenantKey: scope.tenantKey,
      revision: snap.revision,
      updatedAt: snap.updatedAt,
      changes: [],
      fullResyncRequired: true,
      snapshot: snap,
    };
  }
  return {
    status: 'success',
    tenantKey: scope.tenantKey,
    revision: snap.revision,
    updatedAt: snap.updatedAt,
    changes,
    fullResyncRequired: false,
  };
}

export async function getScopeSnapshotAndKv(scope: TenantScopeInfo) {
  if (isGasConfigured()) {
    const [snapRes, kvRes] = await Promise.all([
      callGasEngine('get', scope, { nocache: '0' }),
      callGasEngine('get_kv', scope),
    ]);
    const snapshot =
      snapRes && snapRes.collections ? snapRes : emptySnapshot(scope.tenantKey);
    const kv = kvRes?.entries && typeof kvRes.entries === 'object' ? kvRes.entries : {};
    return { snapshot, kv, storageBackend: 'gas' as const };
  }
  return {
    snapshot: getMemorySnap(scope.tenantKey),
    kv: memoryRuntime.kv[scope.tenantKey] || {},
    storageBackend: 'memory' as const,
  };
}

export async function mutateScopeRecord(
  scope: TenantScopeInfo,
  params: {
    op: 'upsert' | 'delete';
    collection: string;
    id: string;
    record?: unknown;
  }
) {
  const colKind = ALLOWED_COLLECTIONS[params.collection];
  if (!colKind) {
    throw new Error(`Coleção não permitida: ${params.collection}`);
  }
  if (!params.id || !String(params.id).trim()) {
    throw new Error('ID do registro é obrigatório.');
  }

  if (isGasConfigured()) {
    return await callGasEngine(
      params.op === 'delete' ? 'delete_record' : 'upsert_record',
      scope,
      {
        collection: params.collection,
        id: params.id,
        record: params.record ?? null,
      }
    );
  }

  const snap = getMemorySnap(scope.tenantKey);
  const cols = snap.collections as Record<string, any>;
  if (colKind === 'array') {
    const arr: any[] = Array.isArray(cols[params.collection]) ? cols[params.collection] : [];
    const idx = arr.findIndex((item) => String(item?.id || item?.testId || '') === params.id);
    if (params.op === 'delete') {
      if (idx >= 0) arr.splice(idx, 1);
    } else if (idx >= 0) {
      arr[idx] = params.record;
    } else {
      arr.push(params.record);
    }
    cols[params.collection] = arr;
  } else if (colKind === 'map') {
    const mapObj = cols[params.collection] && typeof cols[params.collection] === 'object'
      ? cols[params.collection]
      : {};
    if (params.op === 'delete') delete mapObj[params.id];
    else mapObj[params.id] = params.record;
    cols[params.collection] = mapObj;
  } else if (colKind === 'object' && params.op === 'upsert') {
    cols[params.collection] = params.record;
  }

  snap.revision += 1;
  snap.updatedAt = new Date().toISOString();
  appendMemoryDelta(scope.tenantKey, {
    revision: snap.revision,
    collection: params.collection,
    op: params.op,
    id: params.id,
    record: params.op === 'delete' ? null : params.record,
    updatedAt: snap.updatedAt,
  });

  return {
    status: 'success',
    revision: snap.revision,
    updatedAt: snap.updatedAt,
    tenantKey: scope.tenantKey,
    collection: params.collection,
    id: params.id,
  };
}

export async function mutateScopeKv(
  scope: TenantScopeInfo,
  params: { op: 'save' | 'delete'; namespace: string; key: string; value?: unknown }
) {
  if (!params.namespace || !params.key) {
    throw new Error('Namespace e chave são obrigatórios.');
  }

  if (isGasConfigured()) {
    return await callGasEngine(params.op === 'delete' ? 'delete_kv' : 'save_kv', scope, {
      namespace: params.namespace,
      key: params.key,
      value: params.value ?? null,
    });
  }

  if (!memoryRuntime.kv[scope.tenantKey]) memoryRuntime.kv[scope.tenantKey] = {};
  if (!memoryRuntime.kv[scope.tenantKey][params.namespace]) {
    memoryRuntime.kv[scope.tenantKey][params.namespace] = {};
  }
  if (params.op === 'delete') {
    delete memoryRuntime.kv[scope.tenantKey][params.namespace][params.key];
  } else {
    memoryRuntime.kv[scope.tenantKey][params.namespace][params.key] = params.value;
  }
  const snap = getMemorySnap(scope.tenantKey);
  snap.revision += 1;
  snap.updatedAt = new Date().toISOString();
  appendMemoryDelta(scope.tenantKey, {
    revision: snap.revision,
    collection: `kv:${params.namespace}`,
    op: params.op === 'delete' ? 'delete' : 'upsert',
    id: params.key,
    record: params.op === 'delete' ? null : params.value,
    updatedAt: snap.updatedAt,
  });

  return {
    status: 'success',
    revision: snap.revision,
    updatedAt: snap.updatedAt,
    namespace: params.namespace,
    key: params.key,
  };
}

export async function resetRealDatabaseAdmin() {
  if (isGasConfigured()) {
    return await callGasEngine('reset_real_database', ADMIN_INTERNAL_SCOPE, {});
  }
  const fresh = emptySnapshot('_admin_master');
  fresh.revision = 1;
  memoryRuntime.snapshots = { _admin_master: fresh };
  memoryRuntime.deltas = { _admin_master: [] };
  memoryRuntime.kv = {};
  return {
    status: 'success',
    revision: 1,
    updatedAt: fresh.updatedAt,
    message: 'Base real zerada com sucesso (credenciais preservadas).',
  };
}

// =========================================================================
// CONVITES CORPORATIVOS ISOLADOS POR EMPRESA (CONSULTA + RESULTADOS)
// =========================================================================

export function buildCompanyTenantScope(
  companyId: string,
  companyName?: string,
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao'
): TenantScopeInfo {
  const safeCid = sanitizeId(companyId);
  const label = companyName || companyId;
  const isProf = organizationType === 'profissional';
  const prefix = isProf ? 'PROF_' : 'PJ_';
  return {
    role: 'empresa',
    accountType: 'pj',
    organizationType: organizationType || 'empresa',
    tenantKey: `pj_${safeCid}`,
    displayName: label,
    folderSlug: `${prefix}${slugLabel(label, 28)}__${safeCid.slice(0, 24)}`,
    companyId: safeCid,
  };
}

function slugifySegmentServer(raw: string): string {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getAllKnownCompaniesAndLinksMemory(): {
  companies: any[];
  links: any[];
} {
  const companiesMap = new Map<string, any>();
  const linksMap = new Map<string, any>();
  Object.values(memoryRuntime.snapshots).forEach((snap) => {
    const cols = snap.collections as Record<string, any>;
    if (Array.isArray(cols.companies)) {
      cols.companies.forEach((c: any) => {
        if (c?.id) companiesMap.set(String(c.id), c);
      });
    }
    if (Array.isArray(cols.inviteLinks)) {
      cols.inviteLinks.forEach((l: any) => {
        const key = String(l?.token || l?.id || '');
        if (key) linksMap.set(key, l);
      });
    }
  });
  return {
    companies: Array.from(companiesMap.values()),
    links: Array.from(linksMap.values()),
  };
}

export async function lookupInviteMetadata(params: {
  token?: string;
  companyId?: string;
  testId?: string;
  pathname?: string;
}): Promise<{
  found: boolean;
  type: 'company' | 'admin_free';
  token?: string;
  companyId?: string;
  companyName?: string;
  testIds: string[];
  label?: string;
  expiredOrInactive?: boolean;
  paymentMode?: 'free' | 'paid';
  amountPaid?: number;
  recipientName?: string;
  paymentNotes?: string;
  audience?: 'colaborador' | 'candidato';
  jobTitle?: string;
  requirePhoto?: boolean;
}> {
  const token = String(params.token || '').trim();
  const companyParam = String(params.companyId || '').trim();
  const testParam = String(params.testId || 'disc').trim().toLowerCase() || 'disc';
  const pathname = String(params.pathname || '').trim().replace(/^\/+|\/+$/g, '').toLowerCase();

  let companies: any[] = [];
  let links: any[] = [];

  if (isGasConfigured()) {
    try {
      const adminData = await getScopeSnapshotAndKv(ADMIN_INTERNAL_SCOPE);
      const cols = (adminData.snapshot?.collections || {}) as Record<string, any>;
      companies = Array.isArray(cols.companies) ? cols.companies : [];
      links = Array.isArray(cols.inviteLinks) ? cols.inviteLinks : [];
    } catch {
      // fallback para cache em memória se GAS indisponível momentaneamente
      const gathered = getAllKnownCompaniesAndLinksMemory();
      companies = gathered.companies;
      links = gathered.links;
    }
    if (links.length === 0) {
      const gathered = getAllKnownCompaniesAndLinksMemory();
      if (gathered.links.length > 0) links = gathered.links;
      if (companies.length === 0 && gathered.companies.length > 0) {
        companies = gathered.companies;
      }
    }
  } else {
    const gathered = getAllKnownCompaniesAndLinksMemory();
    companies = gathered.companies;
    links = gathered.links;
  }

  if (token) {
    const matchedLink = links.find((l) => String(l?.token || '') === token);
    if (matchedLink) {
      const comp = matchedLink.companyId
        ? companies.find(
            (c) => c.id === matchedLink.companyId || c.accessCode === matchedLink.companyId
          )
        : undefined;
      const isDirectAdmin = matchedLink.type !== 'company';
      const expired =
        !matchedLink.active ||
        (!isDirectAdmin &&
          matchedLink.maxUses !== null &&
          typeof matchedLink.maxUses === 'number' &&
          Number(matchedLink.usedCount || 0) >= matchedLink.maxUses);
      const amountNum = Number(matchedLink.amountPaid);
      const hasPaidAmount = Number.isFinite(amountNum) && amountNum > 0;
      return {
        found: true,
        type: matchedLink.type === 'company' ? 'company' : 'admin_free',
        token: matchedLink.token,
        companyId: matchedLink.companyId,
        companyName: matchedLink.companyName || comp?.name,
        testIds:
          Array.isArray(matchedLink.testIds) && matchedLink.testIds.length > 0
            ? matchedLink.testIds.map((t: any) => String(t).toLowerCase())
            : [testParam],
        label: matchedLink.label,
        expiredOrInactive: expired,
        paymentMode: matchedLink.paymentMode === 'paid' || hasPaidAmount ? 'paid' : 'free',
        amountPaid: hasPaidAmount ? amountNum : undefined,
        recipientName: matchedLink.recipientName ? String(matchedLink.recipientName) : undefined,
        paymentNotes: matchedLink.paymentNotes ? String(matchedLink.paymentNotes) : undefined,
        audience: matchedLink.audience === 'candidato' ? 'candidato' : 'colaborador',
        jobTitle: matchedLink.jobTitle ? String(matchedLink.jobTitle) : undefined,
        requirePhoto: Boolean(matchedLink.requirePhoto),
      };
    }
  }

  if (pathname.startsWith('assessmentcomet-')) {
    const rest = pathname.slice('assessmentcomet-'.length);
    const knownCompany = companies.find((c) => {
      const candidates = [
        slugifySegmentServer(c.name || ''),
        slugifySegmentServer(c.id || ''),
        slugifySegmentServer(c.accessCode || ''),
        slugifySegmentServer(String(c.accessCode || '').replace(/-20\d{2}$/i, '')),
      ].filter(Boolean);
      return candidates.some((slug) => rest.startsWith(`${slug}-`));
    });
    if (knownCompany) {
      const matchedSlug =
        [
          slugifySegmentServer(knownCompany.name || ''),
          slugifySegmentServer(knownCompany.id || ''),
          slugifySegmentServer(knownCompany.accessCode || ''),
          slugifySegmentServer(String(knownCompany.accessCode || '').replace(/-20\d{2}$/i, '')),
        ]
          .filter(Boolean)
          .find((slug) => rest.startsWith(`${slug}-`)) || '';
      const testSlug = rest.slice(matchedSlug.length + 1) || testParam;
      const matchedLink = links.find(
        (l) =>
          l.type === 'company' &&
          l.companyId === knownCompany.id &&
          l.active &&
          Array.isArray(l.testIds) &&
          l.testIds.some((t: any) => slugifySegmentServer(String(t)) === testSlug)
      );
      return {
        found: true,
        type: 'company',
        token: matchedLink?.token,
        companyId: knownCompany.id,
        companyName: knownCompany.name,
        testIds:
          matchedLink && Array.isArray(matchedLink.testIds) && matchedLink.testIds.length > 0
            ? matchedLink.testIds.map((t: any) => String(t).toLowerCase())
            : [testSlug.replace(/-/g, '_')],
        label: matchedLink?.label,
        expiredOrInactive: false,
      };
    }
  }

  if (companyParam) {
    const comp = companies.find(
      (c) => c.id === companyParam || c.accessCode === companyParam
    );
    return {
      found: Boolean(comp),
      type: 'company',
      token: token || undefined,
      companyId: comp?.id || companyParam,
      companyName: comp?.name || companyParam,
      testIds: [testParam],
      expiredOrInactive: false,
    };
  }

  return {
    found: false,
    type: 'admin_free',
    token: token || undefined,
    testIds: [testParam],
    expiredOrInactive: Boolean(token),
  };
}

function buildInviteResultKey(companyId: string | undefined, testType: string): string {
  const safeCompany = sanitizeId(companyId || 'geral');
  const safeTest = sanitizeId(testType || 'disc');
  return `${safeCompany}__${safeTest}`;
}

export async function saveInviteResultToCompanyAndUser(params: {
  session: SessionPayload;
  record: Record<string, any>;
  companyId: string;
  companyName?: string;
  inviteToken?: string;
}): Promise<{ ok: boolean; recordId: string; companyTenantKey: string; queuedToInbox?: boolean }> {
  const userScope = buildServerTenantScope(params.session);
  const companyScope = buildCompanyTenantScope(params.companyId, params.companyName);
  const recordId = String(params.record.id || `rec_${Date.now()}`);
  const testType = String(params.record.testType || 'disc').toLowerCase();

  const normalizedRecord = {
    ...params.record,
    id: recordId,
    testType,
    participantId: params.session.userId,
    participantEmail: normalizeEmail(params.session.email),
    participantName: String(params.record.participantName || params.session.name || 'Participante'),
    participantBirthDate: params.record.participantBirthDate || params.session.birthDate || undefined,
    participantWhatsapp: params.record.participantWhatsapp || params.session.whatsapp || undefined,
    participantRole:
      params.record.participantRole ||
      params.record.department ||
      params.session.profissao ||
      'Geral',
    department:
      params.record.department ||
      params.record.participantRole ||
      params.session.profissao ||
      'Geral',
    companyId: companyScope.companyId,
    companyName: params.companyName || params.record.companyName || companyScope.companyId,
    inviteToken: params.inviteToken || params.record.inviteToken || undefined,
    completedAt: params.record.completedAt || new Date().toISOString(),
  };

  const inviteKey = buildInviteResultKey(companyScope.companyId, testType);

  const enqueueOrUpsert = async (
    targetScope: TenantScopeInfo,
    eventId: string,
    record: Record<string, any>
  ) => {
    if (isGasConfiguredForScope(targetScope)) {
      try {
        const res = await callGasEngine('enqueue_inbox', targetScope, {
          eventId,
          operation: 'upsert_record',
          collection: 'completedTests',
          id: recordId,
          companyId: targetScope.companyId,
          displayName: targetScope.displayName,
          organizationType: targetScope.organizationType,
          record,
        });
        if (res && (res.status === 'queued_inbox' || res.status === 'success')) {
          return res;
        }
      } catch {
        // fallback abaixo para scripts v6.0/v6.1 ainda não atualizados
      }
    }
    return mutateScopeRecord(targetScope, {
      op: 'upsert',
      collection: 'completedTests',
      id: recordId,
      record,
    });
  };

  const baseEventId = `test_${sanitizeId(recordId)}_${Date.now()}`;
  const [compRes] = await Promise.all([
    // 1. Banco de dados específico e isolado da empresa (via Inbox rápida v7.0 se disponível)
    enqueueOrUpsert(companyScope, `${baseEventId}_pj`, normalizedRecord),
    // 2. Histórico do próprio colaborador
    enqueueOrUpsert(userScope, `${baseEventId}_pf`, normalizedRecord),
    // 3. Vínculo rápido para reabrir automaticamente o relatório ao voltar no link
    mutateScopeKv(userScope, {
      op: 'save',
      namespace: 'invite_results',
      key: inviteKey,
      value: {
        recordId,
        companyId: companyScope.companyId,
        companyName: normalizedRecord.companyName,
        testType,
        inviteToken: normalizedRecord.inviteToken || '',
        completedAt: normalizedRecord.completedAt,
      },
    }),
    // 4. Índice consolidado do Administrador Master
    enqueueOrUpsert(ADMIN_INTERNAL_SCOPE, `${baseEventId}_master`, normalizedRecord),
  ]);
  const queuedToInbox = Boolean(compRes && (compRes as any).status === 'queued_inbox');

  if (params.inviteToken) {
    await mutateScopeKv(userScope, {
      op: 'save',
      namespace: 'invite_results',
      key: `token__${sanitizeId(params.inviteToken)}`,
      value: {
        recordId,
        companyId: companyScope.companyId,
        companyName: normalizedRecord.companyName,
        testType,
        inviteToken: params.inviteToken,
        completedAt: normalizedRecord.completedAt,
      },
    }).catch(() => {});
  }

  return { ok: true, recordId, companyTenantKey: companyScope.tenantKey, queuedToInbox };
}

export async function findInviteResultForUser(params: {
  session: SessionPayload;
  companyId?: string;
  testType?: string;
  inviteToken?: string;
}): Promise<Record<string, any> | null> {
  const userScope = buildServerTenantScope(params.session);
  const emailLow = normalizeEmail(params.session.email);
  const targetTest = params.testType ? String(params.testType).toLowerCase() : '';
  const safeComp = params.companyId ? sanitizeId(params.companyId) : '';

  const candidateScopes: TenantScopeInfo[] = [userScope];
  if (safeComp) {
    candidateScopes.push(buildCompanyTenantScope(safeComp));
  }

  for (const scope of candidateScopes) {
    try {
      const data = await getScopeSnapshotAndKv(scope);
      const kvMap = (data.kv?.invite_results || {}) as Record<string, any>;
      const cols = (data.snapshot?.collections || {}) as Record<string, any>;
      const tests: any[] = Array.isArray(cols.completedTests) ? cols.completedTests : [];

      let targetRecordId = '';
      if (params.inviteToken) {
        const ptr = kvMap[`token__${sanitizeId(params.inviteToken)}`];
        if (ptr?.recordId) targetRecordId = String(ptr.recordId);
      }
      if (!targetRecordId && safeComp && targetTest) {
        const ptr = kvMap[buildInviteResultKey(safeComp, targetTest)];
        if (ptr?.recordId) targetRecordId = String(ptr.recordId);
      }

      if (targetRecordId) {
        const exact = tests.find((t) => String(t?.id || '') === targetRecordId);
        if (exact && normalizeEmail(exact.participantEmail) === emailLow) {
          return exact;
        }
      }

      const matched = tests
        .filter((t) => {
          const sameEmail = normalizeEmail(t?.participantEmail) === emailLow;
          const sameUser = String(t?.participantId || '') === params.session.userId;
          if (!sameEmail && !sameUser) return false;
          if (params.inviteToken && t?.inviteToken && t.inviteToken === params.inviteToken) {
            return true;
          }
          const compOk = !safeComp || sanitizeId(String(t?.companyId || '')) === safeComp;
          const testOk = !targetTest || String(t?.testType || '').toLowerCase() === targetTest;
          return compOk && testOk;
        })
        .sort(
          (a, b) =>
            new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime()
        )[0];

      if (matched) return matched;
    } catch {
      // continua buscando nos demais escopos
    }
  }

  return null;
}

// =========================================================================
// BANCO TOTAL DE LEADS (MESTRE CONSOLIDADO) + WORKSPACE DRIVE/SHEETS INDIVIDUAL
// =========================================================================

export interface MasterLeadRecord {
  id: string;
  userId?: string;
  email: string;
  name: string;
  whatsapp?: string;
  birthDate?: string;
  roleTitle?: string;
  companyId?: string;
  companyName?: string;
  source: 'convite_empresa' | 'cadastro_pessoal' | 'teste_direto';
  originTenantKey: string;
  completedTestIds: string[];
  testsCompleted: number;
  lastTestType?: string;
  lastTestTitle?: string;
  lastProfileSummary?: string;
  firstSeenAt: string;
  lastActivityAt: string;
}

export async function upsertMasterLead(input: {
  email: string;
  name?: string;
  whatsapp?: string;
  birthDate?: string;
  roleTitle?: string;
  companyId?: string;
  companyName?: string;
  source: 'convite_empresa' | 'cadastro_pessoal' | 'teste_direto';
  originTenantKey: string;
  userId?: string;
  testId?: string;
  testType?: string;
  testTitle?: string;
  profileSummary?: string;
  activityAt?: string;
}): Promise<MasterLeadRecord | null> {
  const emailLow = normalizeEmail(input.email);
  if (!emailLow) return null;

  const safeCompany = sanitizeId(input.companyId || 'pessoal');
  const leadId = `lead_${safeCompany}__${sanitizeId(emailLow)}`;
  const now = input.activityAt || new Date().toISOString();

  let existing: MasterLeadRecord | null = null;
  try {
    const adminData = await getScopeSnapshotAndKv(ADMIN_INTERNAL_SCOPE);
    const cols = (adminData.snapshot?.collections || {}) as Record<string, any>;
    const list: any[] = Array.isArray(cols.masterLeads) ? cols.masterLeads : [];
    existing = list.find((l) => String(l?.id || '') === leadId) || null;
  } catch {
    existing = null;
  }

  const prevTestIds = Array.isArray(existing?.completedTestIds)
    ? existing!.completedTestIds.map(String)
    : [];
  const nextTestIds = input.testId
    ? Array.from(new Set([...prevTestIds, String(input.testId)]))
    : prevTestIds;

  const merged: MasterLeadRecord = {
    id: leadId,
    userId: input.userId || existing?.userId,
    email: emailLow,
    name: String(input.name || existing?.name || 'Participante').trim(),
    whatsapp: String(input.whatsapp || existing?.whatsapp || '').trim() || undefined,
    birthDate: String(input.birthDate || existing?.birthDate || '').trim() || undefined,
    roleTitle: String(input.roleTitle || existing?.roleTitle || '').trim() || undefined,
    companyId: input.companyId || existing?.companyId,
    companyName: input.companyName || existing?.companyName || (input.companyId ? input.companyId : 'Pessoal'),
    source: existing?.source === 'convite_empresa' ? 'convite_empresa' : input.source,
    originTenantKey: input.originTenantKey || existing?.originTenantKey || '_admin_master',
    completedTestIds: nextTestIds,
    testsCompleted: nextTestIds.length,
    lastTestType: input.testType || existing?.lastTestType,
    lastTestTitle: input.testTitle || existing?.lastTestTitle,
    lastProfileSummary: input.profileSummary || existing?.lastProfileSummary,
    firstSeenAt: existing?.firstSeenAt || now,
    lastActivityAt: now,
  };

  await mutateScopeRecord(ADMIN_INTERNAL_SCOPE, {
    op: 'upsert',
    collection: 'masterLeads',
    id: leadId,
    record: merged,
  });

  return merged;
}

export async function listMasterLeads(): Promise<{
  leads: MasterLeadRecord[];
  summary: {
    totalLeads: number;
    withWhatsapp: number;
    totalTestsLinked: number;
    companiesRepresented: number;
    byCompany: Array<{ companyId: string; companyName: string; leads: number; tests: number }>;
  };
}> {
  const adminData = await getScopeSnapshotAndKv(ADMIN_INTERNAL_SCOPE);
  const cols = (adminData.snapshot?.collections || {}) as Record<string, any>;
  const rawLeads: MasterLeadRecord[] = Array.isArray(cols.masterLeads) ? cols.masterLeads : [];
  const rawTests: any[] = Array.isArray(cols.completedTests) ? cols.completedTests : [];
  const rawUsers: any[] = Array.isArray(cols.managedUsers) ? cols.managedUsers : [];

  // Reconcilia também testes/usuários já existentes no banco mestre para nunca perder nenhum lead
  const map = new Map<string, MasterLeadRecord>();
  for (const l of rawLeads) {
    if (l?.id && l?.email) {
      map.set(l.id, {
        ...l,
        completedTestIds: Array.isArray(l.completedTestIds) ? l.completedTestIds : [],
        testsCompleted: Array.isArray(l.completedTestIds)
          ? l.completedTestIds.length
          : Number(l.testsCompleted || 0),
      });
    }
  }

  for (const u of rawUsers) {
    const emailLow = normalizeEmail(u?.email);
    if (!emailLow || u?.role === 'admin') continue;
    const compId = u?.companyId ? String(u.companyId) : undefined;
    const id = `lead_${sanitizeId(compId || 'pessoal')}__${sanitizeId(emailLow)}`;
    if (!map.has(id)) {
      map.set(id, {
        id,
        userId: u.id,
        email: emailLow,
        name: String(u.name || 'Participante'),
        whatsapp: u.whatsapp || undefined,
        birthDate: u.birthDate || undefined,
        roleTitle: u.profissao || undefined,
        companyId: compId,
        companyName: u.companyName || (compId ? compId : 'Pessoal'),
        source: compId ? 'convite_empresa' : 'cadastro_pessoal',
        originTenantKey: compId ? `pj_${sanitizeId(compId)}` : `pf_${sanitizeId(emailLow)}`,
        completedTestIds: [],
        testsCompleted: 0,
        firstSeenAt: u.createdAt || new Date().toISOString(),
        lastActivityAt: u.createdAt || new Date().toISOString(),
      });
    }
  }

  for (const t of rawTests) {
    const emailLow = normalizeEmail(t?.participantEmail);
    if (!emailLow) continue;
    const compId = t?.companyId ? String(t.companyId) : undefined;
    const id = `lead_${sanitizeId(compId || 'pessoal')}__${sanitizeId(emailLow)}`;
    const prev = map.get(id);
    const tid = String(t?.id || '');
    const ids = prev ? Array.from(new Set([...prev.completedTestIds, ...(tid ? [tid] : [])])) : tid ? [tid] : [];
    map.set(id, {
      id,
      userId: t.participantId || prev?.userId,
      email: emailLow,
      name: String(t.participantName || prev?.name || 'Participante'),
      whatsapp: t.participantWhatsapp || prev?.whatsapp,
      birthDate: t.participantBirthDate || prev?.birthDate,
      roleTitle: t.participantRole || t.department || prev?.roleTitle,
      companyId: compId || prev?.companyId,
      companyName: t.companyName || prev?.companyName || (compId ? compId : 'Pessoal'),
      source: compId ? 'convite_empresa' : prev?.source || 'teste_direto',
      originTenantKey: prev?.originTenantKey || (compId ? `pj_${sanitizeId(compId)}` : `pf_${sanitizeId(emailLow)}`),
      completedTestIds: ids,
      testsCompleted: ids.length,
      lastTestType: t.testType || prev?.lastTestType,
      lastTestTitle: t.testTitle || prev?.lastTestTitle,
      lastProfileSummary: String(t.blendKey || t.primaryStyle || prev?.lastProfileSummary || ''),
      firstSeenAt: prev?.firstSeenAt || t.completedAt || new Date().toISOString(),
      lastActivityAt:
        prev?.lastActivityAt && new Date(prev.lastActivityAt) > new Date(t.completedAt || 0)
          ? prev.lastActivityAt
          : t.completedAt || new Date().toISOString(),
    });
  }

  const leads = Array.from(map.values()).sort(
    (a, b) => new Date(b.lastActivityAt || 0).getTime() - new Date(a.lastActivityAt || 0).getTime()
  );

  const byCompanyMap = new Map<string, { companyId: string; companyName: string; leads: number; tests: number }>();
  let withWhatsapp = 0;
  let totalTestsLinked = 0;
  for (const lead of leads) {
    if (lead.whatsapp && lead.whatsapp.trim().length >= 8) withWhatsapp += 1;
    totalTestsLinked += lead.testsCompleted;
    const key = lead.companyId || '_pessoal';
    const current = byCompanyMap.get(key) || {
      companyId: key,
      companyName: lead.companyName || (lead.companyId ? lead.companyId : 'Pessoal'),
      leads: 0,
      tests: 0,
    };
    current.leads += 1;
    current.tests += lead.testsCompleted;
    byCompanyMap.set(key, current);
  }

  const byCompany = Array.from(byCompanyMap.values()).sort((a, b) => b.leads - a.leads);
  const companiesRepresented = byCompany.filter((c) => c.companyId !== '_pessoal').length;

  return {
    leads,
    summary: {
      totalLeads: leads.length,
      withWhatsapp,
      totalTestsLinked,
      companiesRepresented,
      byCompany,
    },
  };
}

export interface WorkspaceProvisionResult {
  tenantKey: string;
  folderSlug: string;
  driveFolderPath: string;
  folderUrl?: string;
  folderId?: string;
  spreadsheetName: string;
  spreadsheetId?: string;
  spreadsheetUrl?: string;
  exportXlsxUrl?: string;
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
  connectedToMaster: boolean;
  masterBankName: string;
  storageBackend: 'gas' | 'memory';
  gasSynced: boolean;
  completedTests: number;
  collaborators: number;
  candidates: number;
  lastSyncedAt: string;
  message: string;
}

export async function getOrProvisionCompanyWorkspace(params: {
  companyId: string;
  companyName?: string;
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
  provisionNow?: boolean;
}): Promise<WorkspaceProvisionResult> {
  const resolvedOrgType =
    params.organizationType === 'profissional' ||
    params.organizationType === 'recrutador' ||
    params.organizationType === 'instituicao'
      ? params.organizationType
      : 'empresa';
  const scope = buildCompanyTenantScope(params.companyId, params.companyName, resolvedOrgType);
  const label = params.companyName || params.companyId;
  const categoryFolder = resolvedOrgType === 'profissional' ? 'Profissionais' : 'Empresas';
  let spreadsheetName = `COMET_Dados_${slugLabel(label, 28)}`;
  let driveFolderPath = `Assessment COMET/Clientes/${categoryFolder}/${scope.folderSlug}`;
  let folderUrl: string | undefined;
  let folderId: string | undefined;
  let spreadsheetId: string | undefined;
  let spreadsheetUrl: string | undefined;
  let exportXlsxUrl: string | undefined;
  const now = new Date().toISOString();

  let gasSynced = false;
  if (params.provisionNow && isGasConfigured()) {
    try {
      const gasRes = (await callGasEngine('sync_tenant', scope, {
        tenantKey: scope.tenantKey,
        folderSlug: scope.folderSlug,
        companyId: scope.companyId,
        displayName: label,
        organizationType: resolvedOrgType,
      })) as Record<string, any> | null;
      if (gasRes && gasRes.status !== 'error') {
        gasSynced = true;
        if (typeof gasRes.folderUrl === 'string' && gasRes.folderUrl.trim()) {
          folderUrl = gasRes.folderUrl.trim();
        }
        if (typeof gasRes.folderId === 'string' && gasRes.folderId.trim()) {
          folderId = gasRes.folderId.trim();
        }
        if (typeof gasRes.spreadsheetUrl === 'string' && gasRes.spreadsheetUrl.trim()) {
          spreadsheetUrl = gasRes.spreadsheetUrl.trim();
        }
        if (typeof gasRes.spreadsheetId === 'string' && gasRes.spreadsheetId.trim()) {
          spreadsheetId = gasRes.spreadsheetId.trim();
        }
        if (typeof gasRes.spreadsheetName === 'string' && gasRes.spreadsheetName.trim()) {
          spreadsheetName = gasRes.spreadsheetName.trim();
        }
        if (typeof gasRes.driveFolderPath === 'string' && gasRes.driveFolderPath.trim()) {
          driveFolderPath = gasRes.driveFolderPath.trim();
        }
        if (typeof gasRes.exportXlsxUrl === 'string' && gasRes.exportXlsxUrl.trim()) {
          exportXlsxUrl = gasRes.exportXlsxUrl.trim();
        }
      }
    } catch {
      gasSynced = false;
    }
  }

  let completedTests = 0;
  let collaborators = 0;
  let candidates = 0;
  try {
    const scopeData = await getScopeSnapshotAndKv(scope);
    const cols = (scopeData.snapshot?.collections || {}) as Record<string, any>;
    const allTests = Array.isArray(cols.completedTests) ? cols.completedTests : [];
    completedTests = allTests.length;
    candidates = allTests.filter((t: any) => t?.audience === 'candidato').length;
    collaborators = Array.isArray(cols.managedUsers) ? cols.managedUsers.length : 0;

    // Preserva URLs já conhecidas se não acabou de sincronizar no GAS
    const prevMeta = (scopeData.kv && scopeData.kv['workspace:drive_sheets_meta']) as Record<string, any> | undefined;
    if (prevMeta) {
      if (!folderUrl && typeof prevMeta.folderUrl === 'string') folderUrl = prevMeta.folderUrl;
      if (!folderId && typeof prevMeta.folderId === 'string') folderId = prevMeta.folderId;
      if (!spreadsheetUrl && typeof prevMeta.spreadsheetUrl === 'string') spreadsheetUrl = prevMeta.spreadsheetUrl;
      if (!spreadsheetId && typeof prevMeta.spreadsheetId === 'string') spreadsheetId = prevMeta.spreadsheetId;
      if (!exportXlsxUrl && typeof prevMeta.exportXlsxUrl === 'string') exportXlsxUrl = prevMeta.exportXlsxUrl;
    }
  } catch {
    completedTests = 0;
    collaborators = 0;
    candidates = 0;
  }

  const descriptor: WorkspaceProvisionResult = {
    tenantKey: scope.tenantKey,
    folderSlug: scope.folderSlug,
    driveFolderPath,
    folderUrl,
    folderId,
    spreadsheetName,
    spreadsheetId,
    spreadsheetUrl,
    exportXlsxUrl,
    organizationType: resolvedOrgType,
    connectedToMaster: true,
    masterBankName: 'ASSESSMENT_COMET_ADMIN_MASTER',
    storageBackend: getStorageBackendMode(),
    gasSynced,
    completedTests,
    collaborators,
    candidates,
    lastSyncedAt: now,
    message: isGasConfigured()
      ? gasSynced
        ? `Pasta (${categoryFolder}) e Planilha com abas separadas criadas/sincronizadas no Google Drive e conectadas ao Master.`
        : 'Espaço individual conectado ao Banco Total Mestre. Clique em "Criar / Sincronizar" para atualizar o Drive/Sheets.'
      : 'Espaço individual ativo e conectado ao Banco Total Mestre no servidor. Conecte a URL do Google Apps Script nas configurações do Admin para espelhar também em pastas e planilhas do Google Drive.',
  };

  if (params.provisionNow) {
    await mutateScopeKv(scope, {
      op: 'save',
      namespace: 'workspace',
      key: 'drive_sheets_meta',
      value: descriptor,
    }).catch(() => {});
    await mutateScopeRecord(ADMIN_INTERNAL_SCOPE, {
      op: 'upsert',
      collection: 'tenantRegistry',
      id: scope.tenantKey,
      record: {
        tenantKey: scope.tenantKey,
        companyId: scope.companyId,
        companyName: label,
        organizationType: resolvedOrgType,
        folderSlug: scope.folderSlug,
        driveFolderPath,
        folderId,
        folderUrl,
        spreadsheetName,
        spreadsheetId,
        spreadsheetUrl,
        exportXlsxUrl,
        connectedToMaster: true,
        gasSynced,
        completedTests,
        collaborators,
        candidates,
        updatedAt: now,
      },
    }).catch(() => {});
  }

  return descriptor;
}

// =========================================================================
// MOTOR DRIVE DEDICADO POR EMPRESA/PROFISSIONAL + CONTROLE DA FILA INBOX
// =========================================================================

async function hydrateCompanyMotorFromMaster(companyId: string): Promise<TenantMotorConfig | null> {
  const safeCid = sanitizeId(companyId);
  if (tenantMotorCache.has(safeCid)) {
    return tenantMotorCache.get(safeCid) || null;
  }
  const globalUrl = String(process.env.GAS_WEBAPP_URL || '').trim();
  const globalSecret = String(process.env.DRIVE_API_SECRET || '').trim();
  if (!globalUrl) {
    const memVal = memoryRuntime.kv[ADMIN_INTERNAL_SCOPE.tenantKey]?.[`tenant_motors:${safeCid}`] as unknown as TenantMotorConfig | undefined;
    if (memVal) {
      tenantMotorCache.set(safeCid, memVal);
      return memVal;
    }
    return null;
  }
  try {
    const kvRes = await callRawGasEngine(globalUrl, globalSecret, 'get_kv', ADMIN_INTERNAL_SCOPE, {
      namespace: 'tenant_motors',
      key: safeCid,
    });
    const entry = kvRes?.value || kvRes?.entries?.[`tenant_motors:${safeCid}`];
    if (entry && typeof entry === 'object' && (entry.mode === 'dedicated' || entry.mode === 'global')) {
      tenantMotorCache.set(safeCid, entry as TenantMotorConfig);
      return entry as TenantMotorConfig;
    }
  } catch {
    // segue com motor global
  }
  return null;
}

export async function getCompanyMotorStatus(params: {
  companyId: string;
  companyName?: string;
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
}): Promise<TenantMotorStatus> {
  const safeCid = sanitizeId(params.companyId);
  const stored = await hydrateCompanyMotorFromMaster(safeCid);
  const mode: 'global' | 'dedicated' =
    stored?.mode === 'dedicated' && stored.dedicatedGasUrl ? 'dedicated' : 'global';
  const scope = buildCompanyTenantScope(params.companyId, params.companyName, params.organizationType);

  let pendingInboxCount = 0;
  let processedCount = 0;
  let lastConsolidatedAt: string | null = null;
  let driveFolderPath: string | undefined;
  let folderUrl: string | undefined;
  let message: string | undefined;

  const gasActive = isGasConfiguredForScope(scope);
  if (gasActive) {
    try {
      const st = await callGasEngine('inbox_status', scope, {
        companyId: scope.companyId,
        displayName: scope.displayName,
        organizationType: scope.organizationType,
      });
      if (st && st.status === 'success') {
        pendingInboxCount = Number(st.pendingCount || 0);
        processedCount = Number(st.processedCount || 0);
        lastConsolidatedAt = typeof st.lastConsolidatedAt === 'string' ? st.lastConsolidatedAt : null;
        driveFolderPath = typeof st.driveFolderPath === 'string' ? st.driveFolderPath : undefined;
        folderUrl = typeof st.folderUrl === 'string' ? st.folderUrl : undefined;
      } else {
        message = 'Atualize o Code.gs para a versão v7.0 para ativar a leitura da fila Inbox.';
      }
    } catch {
      message = 'Motor Drive configurado, mas ainda não respondeu à leitura da fila Inbox.';
    }
  }

  return {
    companyId: safeCid,
    mode,
    dedicatedGasUrl: mode === 'dedicated' ? String(stored?.dedicatedGasUrl || '') : String(stored?.dedicatedGasUrl || ''),
    dedicatedSecretConfigured: Boolean(stored?.dedicatedSecret && stored.dedicatedSecret.trim()),
    gasConfigured: gasActive,
    pendingInboxCount,
    processedCount,
    lastConsolidatedAt,
    driveFolderPath,
    folderUrl,
    updatedAt: stored?.updatedAt || null,
    message,
  };
}

export async function saveCompanyMotorConfig(params: {
  companyId: string;
  companyName?: string;
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
  mode: 'global' | 'dedicated';
  dedicatedGasUrl?: string;
  dedicatedSecret?: string;
  clearSecret?: boolean;
}): Promise<TenantMotorStatus> {
  const safeCid = sanitizeId(params.companyId);
  const existing = await hydrateCompanyMotorFromMaster(safeCid);
  let validatedUrl = existing?.dedicatedGasUrl || '';

  if (params.mode === 'dedicated') {
    validatedUrl = normalizeAndValidateGasUrl(params.dedicatedGasUrl || existing?.dedicatedGasUrl || '');
  } else if (typeof params.dedicatedGasUrl === 'string' && params.dedicatedGasUrl.trim()) {
    validatedUrl = normalizeAndValidateGasUrl(params.dedicatedGasUrl);
  }

  let nextSecret = existing?.dedicatedSecret || '';
  if (params.clearSecret) {
    nextSecret = '';
  } else if (typeof params.dedicatedSecret === 'string' && params.dedicatedSecret.trim()) {
    nextSecret = params.dedicatedSecret.trim();
  }

  const nextCfg: TenantMotorConfig = {
    mode: params.mode === 'dedicated' ? 'dedicated' : 'global',
    dedicatedGasUrl: validatedUrl || undefined,
    dedicatedSecret: nextSecret || undefined,
    updatedAt: new Date().toISOString(),
  };

  tenantMotorCache.set(safeCid, nextCfg);
  if (!memoryRuntime.kv[ADMIN_INTERNAL_SCOPE.tenantKey]) {
    memoryRuntime.kv[ADMIN_INTERNAL_SCOPE.tenantKey] = {};
  }
  memoryRuntime.kv[ADMIN_INTERNAL_SCOPE.tenantKey][`tenant_motors:${safeCid}`] = nextCfg as unknown as Record<string, unknown>;

  if (isGasConfigured()) {
    await callRawGasEngine(
      String(process.env.GAS_WEBAPP_URL || '').trim(),
      String(process.env.DRIVE_API_SECRET || '').trim(),
      'save_kv',
      ADMIN_INTERNAL_SCOPE,
      {
        namespace: 'tenant_motors',
        key: safeCid,
        value: nextCfg,
      }
    ).catch(() => {});
  }

  return getCompanyMotorStatus({
    companyId: safeCid,
    companyName: params.companyName,
    organizationType: params.organizationType,
  });
}

export async function processCompanyInboxNow(params: {
  companyId: string;
  companyName?: string;
  organizationType?: 'empresa' | 'profissional' | 'recrutador' | 'instituicao';
}): Promise<{
  ok: boolean;
  processedEvents: number;
  pendingRemaining: number;
  lastConsolidatedAt: string | null;
  spreadsheetUrl?: string;
  folderUrl?: string;
  message: string;
}> {
  const safeCid = sanitizeId(params.companyId);
  await hydrateCompanyMotorFromMaster(safeCid);
  const scope = buildCompanyTenantScope(params.companyId, params.companyName, params.organizationType);

  if (!isGasConfiguredForScope(scope)) {
    return {
      ok: false,
      processedEvents: 0,
      pendingRemaining: 0,
      lastConsolidatedAt: null,
      message: 'Nenhum Google Apps Script conectado ainda para este cadastro.',
    };
  }

  try {
    const res = await callGasEngine('process_inbox_now', scope, {
      companyId: scope.companyId,
      displayName: scope.displayName,
      organizationType: scope.organizationType,
      folderSlug: scope.folderSlug,
    });
    if (res && res.status === 'success') {
      const processedEvents = Number(res.processedEvents || 0);
      const pendingRemaining = Number(res.pendingRemaining || 0);
      return {
        ok: true,
        processedEvents,
        pendingRemaining,
        lastConsolidatedAt: typeof res.lastConsolidatedAt === 'string' ? res.lastConsolidatedAt : new Date().toISOString(),
        spreadsheetUrl: typeof res.spreadsheetUrl === 'string' ? res.spreadsheetUrl : undefined,
        folderUrl: typeof res.folderUrl === 'string' ? res.folderUrl : undefined,
        message:
          processedEvents > 0
            ? `${processedEvents} envio(s) consolidado(s) na planilha e no banco principal.`
            : 'Nenhum envio pendente na fila Inbox deste cadastro.',
      };
    }
    return {
      ok: false,
      processedEvents: 0,
      pendingRemaining: 0,
      lastConsolidatedAt: null,
      message: res?.message || 'Atualize o Code.gs para a versão v7.0 para consolidar a fila Inbox.',
    };
  } catch (err: any) {
    return {
      ok: false,
      processedEvents: 0,
      pendingRemaining: 0,
      lastConsolidatedAt: null,
      message: err?.message || 'Não foi possível processar a fila Inbox agora.',
    };
  }
}

// =========================================================================
// LINKS DE ACESSO DIRETO (LOGIN) PERSISTIDOS NO BANCO DE DADOS
// =========================================================================

export type DirectLoginLinkKey = 'login' | 'empresa' | 'admin';

export interface DirectLoginLinkRecord {
  id: string;
  key: DirectLoginLinkKey;
  label: string;
  role: UserRole;
  baseUrl: string;
  url: string;
  active: boolean;
  updatedAt: string;
}

const DIRECT_LOGIN_KV_NAMESPACE = 'app_state';
const DIRECT_LOGIN_KV_KEY = 'comet_direct_login_links_v1';

const DEFAULT_DIRECT_LOGIN_TEMPLATES: Array<{
  key: DirectLoginLinkKey;
  label: string;
  role: UserRole;
}> = [
  { key: 'login', label: 'Login Geral (Pessoal / Empresa / Admin)', role: 'pessoal' },
  { key: 'empresa', label: 'Acesso Direto — Empresa', role: 'empresa' },
  { key: 'admin', label: 'Acesso Direto — Admin Master', role: 'admin' },
];

export function sanitizeDirectLoginBaseUrl(raw?: string, fallbackOrigin?: string): string {
  const candidate = String(raw || fallbackOrigin || '').trim();
  if (!candidate) return '';
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

function buildDirectLoginUrl(baseUrl: string, key: DirectLoginLinkKey): string {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return cleanBase ? `${cleanBase}/?acesso=${key}` : `/?acesso=${key}`;
}

function parseStoredDirectLoginLinks(raw: unknown): DirectLoginLinkRecord[] | null {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const validKeys = new Set<DirectLoginLinkKey>(['login', 'empresa', 'admin']);
    const normalized = parsed
      .filter((item: any) => item && validKeys.has(item.key))
      .map((item: any): DirectLoginLinkRecord => {
        const key = item.key as DirectLoginLinkKey;
        const tpl = DEFAULT_DIRECT_LOGIN_TEMPLATES.find((t) => t.key === key)!;
        const baseUrl = sanitizeDirectLoginBaseUrl(item.baseUrl, '') || '';
        return {
          id: String(item.id || `direct_login_${key}`),
          key,
          label: String(item.label || tpl.label).trim().slice(0, 120) || tpl.label,
          role: tpl.role,
          baseUrl,
          url: buildDirectLoginUrl(baseUrl, key),
          active: item.active !== false,
          updatedAt: String(item.updatedAt || new Date().toISOString()),
        };
      });
    return normalized.length > 0 ? normalized : null;
  } catch {
    return null;
  }
}

function buildDefaultDirectLoginLinks(baseUrl: string): DirectLoginLinkRecord[] {
  const now = new Date().toISOString();
  const safeBase = sanitizeDirectLoginBaseUrl(baseUrl, '');
  return DEFAULT_DIRECT_LOGIN_TEMPLATES.map((tpl) => ({
    id: `direct_login_${tpl.key}`,
    key: tpl.key,
    label: tpl.label,
    role: tpl.role,
    baseUrl: safeBase,
    url: buildDirectLoginUrl(safeBase, tpl.key),
    active: true,
    updatedAt: now,
  }));
}

export async function getDirectLoginLinks(fallbackOrigin?: string): Promise<{
  links: DirectLoginLinkRecord[];
  baseUrl: string;
  storageBackend: 'gas' | 'memory';
}> {
  const safeFallback = sanitizeDirectLoginBaseUrl(fallbackOrigin, '');
  let existing: DirectLoginLinkRecord[] | null = null;
  let storageBackend: 'gas' | 'memory' = isGasConfigured() ? 'gas' : 'memory';

  try {
    const adminData = await getScopeSnapshotAndKv(ADMIN_INTERNAL_SCOPE);
    storageBackend = adminData.storageBackend;
    const rawVal = (adminData.kv as Record<string, any>)?.[DIRECT_LOGIN_KV_NAMESPACE]?.[DIRECT_LOGIN_KV_KEY];
    existing = parseStoredDirectLoginLinks(rawVal);

    if (!existing) {
      const settingsObj = (adminData.snapshot?.collections as Record<string, any>)?.platformSettings;
      const configuredBase = sanitizeDirectLoginBaseUrl(settingsObj?.inviteBaseUrl, safeFallback);
      const seeded = buildDefaultDirectLoginLinks(configuredBase);
      await mutateScopeKv(ADMIN_INTERNAL_SCOPE, {
        op: 'save',
        namespace: DIRECT_LOGIN_KV_NAMESPACE,
        key: DIRECT_LOGIN_KV_KEY,
        value: JSON.stringify(seeded),
      }).catch(() => {});
      return { links: seeded, baseUrl: configuredBase, storageBackend };
    }
  } catch {
    if (!existing) {
      const seeded = buildDefaultDirectLoginLinks(safeFallback);
      return { links: seeded, baseUrl: safeFallback, storageBackend };
    }
  }

  // Garante sempre as 3 entradas oficiais (login, empresa, admin)
  const merged = DEFAULT_DIRECT_LOGIN_TEMPLATES.map((tpl) => {
    const found = existing!.find((l) => l.key === tpl.key);
    const effectiveBase = found?.baseUrl || safeFallback;
    if (found) {
      return {
        ...found,
        baseUrl: effectiveBase,
        url: buildDirectLoginUrl(effectiveBase, tpl.key),
      };
    }
    return {
      id: `direct_login_${tpl.key}`,
      key: tpl.key,
      label: tpl.label,
      role: tpl.role,
      baseUrl: effectiveBase,
      url: buildDirectLoginUrl(effectiveBase, tpl.key),
      active: true,
      updatedAt: new Date().toISOString(),
    };
  });

  const resolvedBase = merged.find((l) => l.baseUrl)?.baseUrl || safeFallback;
  return { links: merged, baseUrl: resolvedBase, storageBackend };
}

export async function saveDirectLoginLinksConfig(params: {
  baseUrl?: string;
  links?: Array<{ key: string; label?: string; active?: boolean }>;
  fallbackOrigin?: string;
}): Promise<{
  links: DirectLoginLinkRecord[];
  baseUrl: string;
  storageBackend: 'gas' | 'memory';
}> {
  const current = await getDirectLoginLinks(params.fallbackOrigin);
  const rawBase = params.baseUrl !== undefined ? String(params.baseUrl).trim() : current.baseUrl;
  if (rawBase && !sanitizeDirectLoginBaseUrl(rawBase, '')) {
    throw new Error('Informe uma URL base válida começando com https:// ou http://');
  }
  const safeBase = rawBase ? sanitizeDirectLoginBaseUrl(rawBase, '') : sanitizeDirectLoginBaseUrl(params.fallbackOrigin, '');
  const now = new Date().toISOString();

  const updated = current.links.map((item) => {
    const patch = params.links?.find((p) => p.key === item.key);
    return {
      ...item,
      label: patch?.label !== undefined ? String(patch.label).trim().slice(0, 120) || item.label : item.label,
      active: patch?.active !== undefined ? Boolean(patch.active) : item.active,
      baseUrl: safeBase,
      url: buildDirectLoginUrl(safeBase, item.key),
      updatedAt: now,
    };
  });

  await mutateScopeKv(ADMIN_INTERNAL_SCOPE, {
    op: 'save',
    namespace: DIRECT_LOGIN_KV_NAMESPACE,
    key: DIRECT_LOGIN_KV_KEY,
    value: JSON.stringify(updated),
  });

  return {
    links: updated,
    baseUrl: safeBase,
    storageBackend: isGasConfigured() ? 'gas' : 'memory',
  };
}

export async function toggleDirectLoginLink(params: {
  key: string;
  fallbackOrigin?: string;
}): Promise<{
  links: DirectLoginLinkRecord[];
  baseUrl: string;
  storageBackend: 'gas' | 'memory';
}> {
  const normalizedKey = String(params.key || '').trim().toLowerCase();
  if (normalizedKey !== 'login' && normalizedKey !== 'empresa' && normalizedKey !== 'admin') {
    throw new Error('Tipo de link de login inválido.');
  }
  const current = await getDirectLoginLinks(params.fallbackOrigin);
  const target = current.links.find((l) => l.key === normalizedKey);
  if (!target) {
    throw new Error('Link de acesso direto não encontrado.');
  }
  return saveDirectLoginLinksConfig({
    baseUrl: current.baseUrl,
    links: [{ key: normalizedKey, active: !target.active }],
    fallbackOrigin: params.fallbackOrigin,
  });
}

export async function lookupDirectLoginLink(
  rawKey: string,
  fallbackOrigin?: string
): Promise<{
  found: boolean;
  key: DirectLoginLinkKey;
  label: string;
  role: UserRole;
  url: string;
  active: boolean;
  baseUrl: string;
}> {
  const k = String(rawKey || '').trim().toLowerCase();
  const key: DirectLoginLinkKey =
    k === 'admin' ? 'admin' : k === 'empresa' || k === 'pj' ? 'empresa' : 'login';
  const data = await getDirectLoginLinks(fallbackOrigin);
  const matched = data.links.find((l) => l.key === key) || data.links[0];
  return {
    found: Boolean(matched),
    key: matched.key,
    label: matched.label,
    role: matched.role,
    url: matched.url,
    active: matched.active,
    baseUrl: matched.baseUrl,
  };
}

