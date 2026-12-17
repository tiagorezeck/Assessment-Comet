export interface DemoTokenPayload {
  id: string;
  label: string;
  iat: number;
  exp: number;
}

export interface DemoTokenRecord {
  id: string;
  token: string;
  label: string;
  createdAt: string;
  expiresAt: string;
  durationHours: number;
  url: string;
  revoked?: boolean;
}

export interface ActiveDemoSession {
  id: string;
  token: string;
  label: string;
  activatedAt: string;
  expiresAt: string;
}

const STORAGE_KEY_DEMO_REGISTRY = 'comet_admin_demo_tokens_v1';
const SESSION_KEY_ACTIVE_DEMO = 'comet_active_demo_session_v1';
const DEMO_SANDBOX_PREFIX = 'comet_demo_sandbox:';
const TOKEN_SALT = 'COMET_ASSESSMENT_DEMO_2026_V1_SECRET';
export const DEMO_SESSION_EVENT = 'comet_demo_session_change';

function emitDemoSessionChange() {
  try {
    window.dispatchEvent(new CustomEvent(DEMO_SESSION_EVENT));
  } catch {
    // ignore
  }
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64u: string): string {
  const padded = b64u.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64u.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function computeDemoSignature(encodedPayload: string): string {
  const input = `${encodedPayload}.${TOKEN_SALT}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x1a2b3c4d;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 = Math.imul(h2 ^ ch, 0x85ebca6b);
    h2 ^= h2 >>> 13;
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function isDemoSessionActive(): boolean {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY_ACTIVE_DEMO);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as ActiveDemoSession;
    if (!parsed || !parsed.expiresAt) return false;
    if (Date.now() > new Date(parsed.expiresAt).getTime()) {
      exitDemoSession();
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function getActiveDemoSession(): ActiveDemoSession | null {
  if (!isDemoSessionActive()) return null;
  try {
    const raw = sessionStorage.getItem(SESSION_KEY_ACTIVE_DEMO);
    return raw ? (JSON.parse(raw) as ActiveDemoSession) : null;
  } catch {
    return null;
  }
}

export function exitDemoSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY_ACTIVE_DEMO);
    sessionStorage.removeItem('comet_entered_app');
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(DEMO_SANDBOX_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // ignore
  }
  emitDemoSessionChange();
}

export function activateLocalDemoSession(
  label = 'Demonstração COMET'
): ActiveDemoSession {
  const now = Date.now();
  const session: ActiveDemoSession = {
    id: `demo_login_${now.toString(36)}`,
    token: 'COMETDEMO_LOCAL',
    label,
    activatedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
  };

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(DEMO_SANDBOX_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
    sessionStorage.setItem(SESSION_KEY_ACTIVE_DEMO, JSON.stringify(session));
    sessionStorage.setItem('comet_entered_app', '1');
  } catch {
    // ignore
  }

  emitDemoSessionChange();
  return session;
}

export function readStoreItem(key: string): string | null {
  try {
    if (isDemoSessionActive()) {
      return sessionStorage.getItem(`${DEMO_SANDBOX_PREFIX}${key}`);
    }
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStoreItem(key: string, value: string): void {
  try {
    if (isDemoSessionActive()) {
      sessionStorage.setItem(`${DEMO_SANDBOX_PREFIX}${key}`, value);
      return;
    }
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

export function removeStoreItem(key: string): void {
  try {
    if (isDemoSessionActive()) {
      sessionStorage.removeItem(`${DEMO_SANDBOX_PREFIX}${key}`);
      return;
    }
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function getAdminDemoLinks(): DemoTokenRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DEMO_REGISTRY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveAdminDemoLinks(list: DemoTokenRecord[]): DemoTokenRecord[] {
  try {
    localStorage.setItem(STORAGE_KEY_DEMO_REGISTRY, JSON.stringify(list));
  } catch {
    // ignore
  }
  emitDemoSessionChange();
  return list;
}

export function buildDemoUrl(token: string): string {
  try {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('demo', token);
    return url.toString();
  } catch {
    return `?demo=${encodeURIComponent(token)}`;
  }
}

export function createAdminDemoLink(durationHours = 24, label = 'Apresentação Comercial'): DemoTokenRecord {
  const now = Date.now();
  const safeHours = Math.max(1, Math.min(720, Number(durationHours) || 24));
  const id = `demo_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const payload: DemoTokenPayload = {
    id,
    label: label.trim() || 'Demonstração Carlos COMET',
    iat: now,
    exp: now + safeHours * 60 * 60 * 1000,
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const sig = computeDemoSignature(encoded);
  const token = `COMETDEMO.${encoded}.${sig}`;

  const record: DemoTokenRecord = {
    id,
    token,
    label: payload.label,
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(payload.exp).toISOString(),
    durationHours: safeHours,
    url: buildDemoUrl(token),
    revoked: false,
  };

  const current = getAdminDemoLinks();
  saveAdminDemoLinks([record, ...current.slice(0, 49)]);
  return record;
}

export function revokeAdminDemoLink(id: string): DemoTokenRecord[] {
  const updated = getAdminDemoLinks().map((item) =>
    item.id === id ? { ...item, revoked: true } : item
  );
  return saveAdminDemoLinks(updated);
}

export function deleteAdminDemoLink(id: string): DemoTokenRecord[] {
  const updated = getAdminDemoLinks().filter((item) => item.id !== id);
  return saveAdminDemoLinks(updated);
}

export function validateAndActivateDemoToken(token: string): {
  ok: boolean;
  reason?: string;
  session?: ActiveDemoSession;
} {
  const clean = (token || '').trim();
  if (!clean.startsWith('COMETDEMO.')) {
    return { ok: false, reason: 'Token de demonstração inválido.' };
  }
  const parts = clean.split('.');
  if (parts.length !== 3) {
    return { ok: false, reason: 'Formato de token de demonstração inválido.' };
  }
  const [, encoded, sig] = parts;
  if (computeDemoSignature(encoded) !== sig) {
    return { ok: false, reason: 'Assinatura de token de demonstração inválida.' };
  }

  let payload: DemoTokenPayload;
  try {
    payload = JSON.parse(fromBase64Url(encoded)) as DemoTokenPayload;
  } catch {
    return { ok: false, reason: 'Conteúdo do token de demonstração corrompido.' };
  }

  if (!payload || !payload.exp || Date.now() > payload.exp) {
    return { ok: false, reason: 'Este link temporário de demonstração expirou.' };
  }

  const localReg = getAdminDemoLinks().find((r) => r.id === payload.id || r.token === clean);
  if (localReg?.revoked) {
    return { ok: false, reason: 'Este link de demonstração foi revogado pelo Administrador.' };
  }

  const session: ActiveDemoSession = {
    id: payload.id,
    token: clean,
    label: payload.label || 'Demonstração Carlos COMET',
    activatedAt: new Date().toISOString(),
    expiresAt: new Date(payload.exp).toISOString(),
  };

  try {
    // Limpa sandbox anterior para começar limpo com perfil Carlos completo
    const keysToRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(DEMO_SANDBOX_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => sessionStorage.removeItem(k));
    sessionStorage.setItem(SESSION_KEY_ACTIVE_DEMO, JSON.stringify(session));
    sessionStorage.setItem('comet_entered_app', '1');
  } catch {
    return { ok: false, reason: 'Não foi possível inicializar a sessão de demonstração.' };
  }

  emitDemoSessionChange();
  return { ok: true, session };
}
