import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

export type UserRole = 'admin' | 'empresa' | 'pessoal';

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  companyId?: string;
  companyName?: string;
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
  tenantKey: string;
  displayName: string;
  folderSlug: string;
  companyId?: string;
  userEmail?: string;
  userId?: string;
}

export const SESSION_COOKIE_NAME = 'comet_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 dias
const MAX_DELTA_ENTRIES = 500;

// Chave de assinatura lida de process.env com fallback aleatório apenas em memória
const SESSION_SECRET_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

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

export function setSessionCookie(res: Response, session: Omit<SessionPayload, 'exp'>): SessionPayload {
  const fullSession: SessionPayload = {
    ...session,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const token = signTokenPayload(fullSession);
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
  return fullSession;
}

export function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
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

export async function callGasEngine(
  action: string,
  scope: TenantScopeInfo,
  payload?: Record<string, unknown>
): Promise<any> {
  const rawUrl = String(process.env.GAS_WEBAPP_URL || '').trim();
  if (!rawUrl) {
    throw new Error('GAS_WEBAPP_URL não configurada no servidor.');
  }
  const parsedUrl = new URL(rawUrl.replace(/\/u\/\d+\//g, '/'));
  if (
    parsedUrl.protocol !== 'https:' ||
    (parsedUrl.hostname !== 'script.google.com' &&
      parsedUrl.hostname !== 'script.googleusercontent.com')
  ) {
    throw new Error('GAS_WEBAPP_URL inválida: use URL HTTPS oficial do Google Apps Script.');
  }

  const secret = String(process.env.DRIVE_API_SECRET || '').trim();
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
    const res = await callGasEngine('auth_status', ADMIN_INTERNAL_SCOPE);
    return {
      needsInitialAdminSetup: !Boolean(res?.hasAdminCredential),
      hasEnvAdminPassword: false,
      storageBackend: 'gas',
    };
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
    return (res?.user as StoredCredential) || null;
  }

  return memoryRuntime.credentials[cleanEmail] || null;
}

export async function upsertCredential(cred: StoredCredential): Promise<void> {
  const cleanEmail = normalizeEmail(cred.email);
  if (isGasConfigured()) {
    await callGasEngine('auth_upsert_user', ADMIN_INTERNAL_SCOPE, {
      email: cleanEmail,
      record: { ...cred, email: cleanEmail },
    });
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
