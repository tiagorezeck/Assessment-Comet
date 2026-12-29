import { memoryStore, setDemoModeFlag } from '../database/memoryCloudStore';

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

const SESSION_KEY_ACTIVE_DEMO = 'comet_active_demo_session_v1';
const DEMO_SANDBOX_PREFIX = 'comet_demo_sandbox:';
const DEMO_REGISTRY_KEY = 'comet_admin_demo_tokens_v1';
export const DEMO_SESSION_EVENT = 'comet_demo_session_change';

// Registro em memória + metadados não sensíveis em localStorage para sobreviver a recarregamentos/PWA até clique explícito em Sair
const PERSIST_KEY_ACTIVE_DEMO = 'comet_active_demo_meta_v1';

function readPersistedDemoSession(): ActiveDemoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PERSIST_KEY_ACTIVE_DEMO);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveDemoSession;
    if (!parsed || typeof parsed !== 'object' || !parsed.expiresAt || !parsed.token) return null;
    if (Date.now() > new Date(parsed.expiresAt).getTime()) {
      window.localStorage.removeItem(PERSIST_KEY_ACTIVE_DEMO);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writePersistedDemoSession(session: ActiveDemoSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      window.localStorage.setItem(PERSIST_KEY_ACTIVE_DEMO, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(PERSIST_KEY_ACTIVE_DEMO);
    }
  } catch {
    // ignore
  }
}

let demoSessionMemory: ActiveDemoSession | null = readPersistedDemoSession();
if (demoSessionMemory) {
  setDemoModeFlag(true);
}
const demoSandboxMap = new Map<string, string>();
let demoLinksMemory: DemoTokenRecord[] = [];

function emitDemoSessionChange() {
  try {
    window.dispatchEvent(new CustomEvent(DEMO_SESSION_EVENT));
  } catch {
    // ignore
  }
}

export function isDemoSessionActive(): boolean {
  if (!demoSessionMemory) {
    demoSessionMemory = readPersistedDemoSession();
    if (demoSessionMemory) {
      setDemoModeFlag(true);
    }
  }
  if (!demoSessionMemory) return false;
  if (Date.now() > new Date(demoSessionMemory.expiresAt).getTime()) {
    exitDemoSession();
    return false;
  }
  return true;
}

export function getActiveDemoSession(): ActiveDemoSession | null {
  if (!isDemoSessionActive()) return null;
  return demoSessionMemory;
}

export function exitDemoSession(): void {
  demoSessionMemory = null;
  demoSandboxMap.clear();
  writePersistedDemoSession(null);
  memoryStore.removeItem(SESSION_KEY_ACTIVE_DEMO, { skipCloudSync: true });
  memoryStore.removeItem('comet_entered_app', { skipCloudSync: true });
  setDemoModeFlag(false);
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
    expiresAt: new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };

  demoSandboxMap.clear();
  demoSessionMemory = session;
  writePersistedDemoSession(session);
  setDemoModeFlag(true);
  memoryStore.setItem(SESSION_KEY_ACTIVE_DEMO, JSON.stringify(session), { skipCloudSync: true });
  memoryStore.setItem('comet_entered_app', '1', { skipCloudSync: true });

  emitDemoSessionChange();
  return session;
}

export function readStoreItem(key: string): string | null {
  if (isDemoSessionActive()) {
    const sk = `${DEMO_SANDBOX_PREFIX}${key}`;
    return demoSandboxMap.has(sk) ? demoSandboxMap.get(sk)! : null;
  }
  return memoryStore.getItem(key);
}

export function writeStoreItem(key: string, value: string): void {
  if (isDemoSessionActive()) {
    demoSandboxMap.set(`${DEMO_SANDBOX_PREFIX}${key}`, String(value));
    return;
  }
  memoryStore.setItem(key, String(value));
}

export function removeStoreItem(key: string): void {
  if (isDemoSessionActive()) {
    demoSandboxMap.delete(`${DEMO_SANDBOX_PREFIX}${key}`);
    return;
  }
  memoryStore.removeItem(key);
}

export function getAdminDemoLinks(): DemoTokenRecord[] {
  const raw = memoryStore.getItem(DEMO_REGISTRY_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // ignore
    }
  }
  return demoLinksMemory;
}

function saveAdminDemoLinks(list: DemoTokenRecord[]): DemoTokenRecord[] {
  demoLinksMemory = list;
  memoryStore.setItem(DEMO_REGISTRY_KEY, JSON.stringify(list));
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
  const exp = now + safeHours * 60 * 60 * 1000;
  const token = `COMETDEMO_SHOWCASE.${id}`;

  const record: DemoTokenRecord = {
    id,
    token,
    label: label.trim() || 'Demonstração COMET',
    createdAt: new Date(now).toISOString(),
    expiresAt: new Date(exp).toISOString(),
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
  if (!clean.startsWith('COMETDEMO')) {
    return { ok: false, reason: 'Token de demonstração inválido.' };
  }
  const existing = getAdminDemoLinks().find((r) => r.token === clean);
  if (existing?.revoked) {
    return { ok: false, reason: 'Este link de demonstração foi revogado pelo Administrador.' };
  }
  if (existing && Date.now() > new Date(existing.expiresAt).getTime()) {
    return { ok: false, reason: 'Este link temporário de demonstração expirou.' };
  }

  const session = activateLocalDemoSession(existing?.label || 'Demonstração COMET');
  return { ok: true, session };
}
