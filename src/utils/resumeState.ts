/**
 * Persistência leve em localStorage apenas para retomar a tela e o teste em andamento
 * caso o navegador/PWA seja suspenso ou recarregado (ex.: atender uma ligação no celular).
 * NUNCA armazena senhas, tokens privados ou credenciais.
 */

const PREFIX = 'comet_resume_v1:';
const ENTERED_APP_KEY = 'comet_entered_app_v1';

export type ResumableRunner =
  | { kind: 'instrument'; id: string }
  | { kind: 'runner'; name: string }
  | { kind: 'bonus_instrument'; id: string }
  | { kind: 'bonus_battery'; id: string };

export interface ResumableDiscDraft {
  discLaunchMode: 'free_natural' | 'complete';
  phase: 'forced' | 'adapted' | 'strengths' | 'agree';
  questions?: any;
  forcedIdx: number;
  adaptedIdx: number;
  strengthsItemIdx: number;
  agreeIdx: number;
  visitedGlobalIndices: number[];
  forcedAns: Record<string, any>;
  adaptedAns: Record<string, any>;
  strengthsAns: Record<string, any>;
  situAns: Record<string, any>;
  agreeAns: Record<string, any>;
  participantName: string;
  participantEmail: string;
  discIntroDone: boolean;
  discSessionMaxSeconds: number;
  discSessionMinSeconds: number;
  savedAt: number;
}

function safeUserKey(userId?: string | null): string {
  return (userId || 'anon').trim() || 'anon';
}

function readJson<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota/privacy errors
  }
}

function removeKey(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function savePersistedEnteredApp(entered: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (entered) {
      window.localStorage.setItem(ENTERED_APP_KEY, '1');
    } else {
      window.localStorage.removeItem(ENTERED_APP_KEY);
    }
  } catch {
    // ignore
  }
}

export function readPersistedEnteredApp(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ENTERED_APP_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveActiveRunner(userId: string | undefined, runner: ResumableRunner | null): void {
  const key = `${PREFIX}runner:${safeUserKey(userId)}`;
  if (!runner) {
    removeKey(key);
    return;
  }
  writeJson(key, { ...runner, savedAt: Date.now() });
}

export function loadActiveRunner(userId: string | undefined): ResumableRunner | null {
  const key = `${PREFIX}runner:${safeUserKey(userId)}`;
  const data = readJson<(ResumableRunner & { savedAt?: number })>(key);
  if (!data || typeof data !== 'object' || !('kind' in data)) return null;
  // Descarta retomada com mais de 7 dias para evitar abrir telas muito antigas
  if (data.savedAt && Date.now() - data.savedAt > 7 * 24 * 60 * 60 * 1000) {
    removeKey(key);
    return null;
  }
  return data;
}

export function clearActiveRunner(userId: string | undefined): void {
  removeKey(`${PREFIX}runner:${safeUserKey(userId)}`);
}

export function saveDiscDraft(userId: string | undefined, draft: ResumableDiscDraft | null): void {
  const key = `${PREFIX}disc:${safeUserKey(userId)}`;
  if (!draft) {
    removeKey(key);
    return;
  }
  writeJson(key, draft);
}

export function loadDiscDraft(userId: string | undefined): ResumableDiscDraft | null {
  const key = `${PREFIX}disc:${safeUserKey(userId)}`;
  const data = readJson<ResumableDiscDraft>(key);
  if (!data || typeof data !== 'object' || !data.phase) return null;
  if (data.savedAt && Date.now() - data.savedAt > 7 * 24 * 60 * 60 * 1000) {
    removeKey(key);
    return null;
  }
  return data;
}

export function clearDiscDraft(userId: string | undefined): void {
  removeKey(`${PREFIX}disc:${safeUserKey(userId)}`);
}

export function saveActiveView(
  userId: string | undefined,
  view: 'dashboard' | 'assessment' | 'reports_center'
): void {
  writeJson(`${PREFIX}view:${safeUserKey(userId)}`, { view, savedAt: Date.now() });
}

export function loadActiveView(
  userId: string | undefined
): 'dashboard' | 'assessment' | 'reports_center' | null {
  const data = readJson<{ view?: string; savedAt?: number }>(
    `${PREFIX}view:${safeUserKey(userId)}`
  );
  if (!data || !data.view) return null;
  if (data.savedAt && Date.now() - data.savedAt > 7 * 24 * 60 * 60 * 1000) return null;
  if (data.view === 'dashboard' || data.view === 'assessment' || data.view === 'reports_center') {
    return data.view;
  }
  return null;
}

export function clearActiveView(userId: string | undefined): void {
  removeKey(`${PREFIX}view:${safeUserKey(userId)}`);
}

export function clearAllResumeState(userId?: string | null): void {
  const uid = safeUserKey(userId);
  clearActiveRunner(uid);
  clearDiscDraft(uid);
  clearActiveView(uid);
  savePersistedEnteredApp(false);
}
