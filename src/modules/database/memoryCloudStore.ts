/**
 * Store reativo 100% em memória + sincronização em tempo real via Polling Incremental
 * (versão + delta) com o backend serverless / Google Apps Script v7.0 BaaS.
 *
 * ZERO uso de localStorage, sessionStorage ou IndexedDB.
 */

export const MEMORY_STORE_EVENT = 'comet_memory_store_updated';
export const CLOUD_SYNC_STATUS_EVENT = 'comet_cloud_sync_status';
export const CLOUD_DATA_UPDATED_EVENT = 'comet_cloud_data_updated';
export const AUTH_UNAUTHORIZED_EVENT = 'comet_auth_unauthorized';
export const REALTIME_POLL_INTERVAL_MS = 10_000;

export interface CloudDataUpdatedDetail {
  source: 'poll' | 'test_upload' | 'app_update' | 'upload_error';
  message: string;
  collections?: string[];
  newTestsCount?: number;
  revision?: number;
}

export function emitCloudDataUpdated(detail: CloudDataUpdatedDetail): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent<CloudDataUpdatedDetail>(CLOUD_DATA_UPDATED_EVENT, { detail })
    );
  } catch {
    // ignore
  }
}

export type CloudSyncState =
  | 'idle'
  | 'connecting'
  | 'synced'
  | 'syncing'
  | 'demo'
  | 'error';

export interface CloudMetaSnapshot {
  storageBackend: 'gas' | 'memory' | 'unknown';
  syncState: CloudSyncState;
  revision: number;
  lastSyncedAt: number | null;
  lastError: string | null;
  authenticated: boolean;
  needsInitialAdminSetup: boolean;
  isDemoMode: boolean;
}

const memoryMap = new Map<string, string>();
const kvDebounceTimers = new Map<string, ReturnType<typeof setTimeout>>();

let currentRevision = 0;
let currentStorageBackend: 'gas' | 'memory' | 'unknown' = 'unknown';
let currentSyncState: CloudSyncState = 'idle';
let lastSyncedAt: number | null = null;
let lastError: string | null = null;
let isAuthenticated = false;
let needsInitialAdminSetup = false;
let isDemoModeActive = false;

let pollTimer: ReturnType<typeof setTimeout> | null = null;
let pollingRunning = false;
let lastChangeAt = Date.now();
let pollInFlight = false;
let visibilityBound = false;

// Mapeamento de chaves de store -> coleção oficial do backend BaaS
const STORE_KEY_TO_COLLECTION: Record<string, string> = {
  disc_companies_data: 'companies',
  disc_completed_tests: 'completedTests',
  comet_managed_users_v1: 'managedUsers',
  comet_platform_settings_v1: 'platformSettings',
  comet_test_release_rules_v1: 'releaseRules',
  comet_lead_packages_v4: 'leadPackages',
  comet_company_plans_v4: 'companyPlans',
  comet_company_ledgers_v1: 'companyLedgers',
  comet_invite_links_v1: 'inviteLinks',
  comet_user_entitlements_v1: 'userEntitlements',
  comet_financial_contracts_v1: 'contracts',
  comet_financial_invoices_v1: 'invoices',
};

const COLLECTION_TO_STORE_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(STORE_KEY_TO_COLLECTION).map(([k, v]) => [v, k])
);

const COLLECTION_EVENTS: Record<string, string> = {
  companies: 'comet_auth_store_change',
  completedTests: 'comet_auth_store_change',
  managedUsers: 'comet_users_admin_change',
  platformSettings: 'comet_settings_change',
  releaseRules: 'comet_licensing_change',
  leadPackages: 'comet_licensing_change',
  companyPlans: 'comet_licensing_change',
  companyLedgers: 'comet_licensing_change',
  inviteLinks: 'comet_licensing_change',
  userEntitlements: 'comet_licensing_change',
  contracts: 'comet_financial_change',
  invoices: 'comet_financial_change',
};

function emitCloudMeta() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<CloudMetaSnapshot>(CLOUD_SYNC_STATUS_EVENT, {
      detail: getCloudMetaSnapshot(),
    })
  );
}

export function getCloudMetaSnapshot(): CloudMetaSnapshot {
  return {
    storageBackend: currentStorageBackend,
    syncState: isDemoModeActive ? 'demo' : currentSyncState,
    revision: currentRevision,
    lastSyncedAt,
    lastError,
    authenticated: isAuthenticated,
    needsInitialAdminSetup,
    isDemoMode: isDemoModeActive,
  };
}

export function setDemoModeFlag(active: boolean) {
  isDemoModeActive = active;
  if (active) {
    stopRealtimePolling();
    currentSyncState = 'demo';
  } else {
    currentSyncState = 'idle';
  }
  emitCloudMeta();
}

export function getIsDemoMode(): boolean {
  return isDemoModeActive;
}

export function setAuthMetaState(params: {
  authenticated: boolean;
  needsInitialAdminSetup?: boolean;
  storageBackend?: 'gas' | 'memory' | 'unknown';
}) {
  isAuthenticated = params.authenticated;
  if (params.needsInitialAdminSetup !== undefined) {
    needsInitialAdminSetup = params.needsInitialAdminSetup;
  }
  if (params.storageBackend) {
    currentStorageBackend = params.storageBackend;
  }
  emitCloudMeta();
}

/**
 * Cliente HTTP padrão com Cookie HttpOnly + proteção de origem (X-Requested-With)
 */
let sessionVerifyPromise: Promise<boolean> | null = null;

async function confirmSessionStillInvalid(): Promise<boolean> {
  if (!sessionVerifyPromise) {
    sessionVerifyPromise = (async () => {
      const checkOnce = async (): Promise<boolean> => {
        const r = await fetch(`/api/auth/session?t=${Date.now()}`, {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        if (!r.ok) return false;
        const data = await r.json().catch(() => null);
        return Boolean(data && data.authenticated === false);
      };

      const firstInvalid = await checkOnce();
      if (!firstInvalid) return false;

      // Confirmação dupla para evitar logout acidental em cold start / retorno do segundo plano no mobile
      await new Promise((resolve) => setTimeout(resolve, 500));
      return checkOnce();
    })()
      .catch(() => false)
      .finally(() => {
        sessionVerifyPromise = null;
      });
  }
  return sessionVerifyPromise;
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers || {});
  headers.set('X-Requested-With', 'COMET-SPA');
  if (init?.body && !headers.has('Content-Type') && typeof init.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(input, {
    ...init,
    credentials: 'include',
    headers,
  });

  if (
    response.status === 401 &&
    !input.startsWith('/api/auth/') &&
    !input.startsWith('/api/drive-proxy')
  ) {
    const trulyLoggedOut = await confirmSessionStillInvalid();
    if (trulyLoggedOut) {
      isAuthenticated = false;
      stopRealtimePolling();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
      }
      emitCloudMeta();
    }
  }

  return response;
}

/**
 * Interface de armazenamento em memória (substitui localStorage / sessionStorage).
 * Opcionalmente espelha chaves de UI/rascunhos no KV store da nuvem quando autenticado fora do Demo.
 */
export const memoryStore = {
  getItem(key: string): string | null {
    return memoryMap.has(key) ? memoryMap.get(key)! : null;
  },

  setItem(key: string, value: string, options?: { skipCloudSync?: boolean }): void {
    const strVal = String(value);
    memoryMap.set(key, strVal);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(MEMORY_STORE_EVENT, { detail: { key, value: strVal } })
      );
    }
    if (options?.skipCloudSync || !isAuthenticated || isDemoModeActive) return;

    // Se a chave for uma coleção principal, delega ao saveSnapshotCollectionDiff / mutate explícito
    if (STORE_KEY_TO_COLLECTION[key]) {
      return;
    }

    // Demais chaves (rascunhos de testes, tema, memória/histórico do IAN etc.) vão para KV na nuvem com debounce
    scheduleKvSync('app_state', key, strVal);
  },

  removeItem(key: string, options?: { skipCloudSync?: boolean }): void {
    memoryMap.delete(key);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(MEMORY_STORE_EVENT, { detail: { key, value: null } })
      );
    }
    if (options?.skipCloudSync || !isAuthenticated || isDemoModeActive) return;
    if (STORE_KEY_TO_COLLECTION[key]) return;
    scheduleKvDelete('app_state', key);
  },

  clear(): void {
    memoryMap.clear();
    currentRevision = 0;
    lastSyncedAt = null;
    lastError = null;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(MEMORY_STORE_EVENT, { detail: { key: '*', value: null } }));
    }
  },

  keys(): string[] {
    return Array.from(memoryMap.keys());
  },

  has(key: string): boolean {
    return memoryMap.has(key);
  },
};

function scheduleKvSync(namespace: string, key: string, value: string) {
  const timerKey = `${namespace}:${key}`;
  const prev = kvDebounceTimers.get(timerKey);
  if (prev) clearTimeout(prev);

  kvDebounceTimers.set(
    timerKey,
    setTimeout(() => {
      kvDebounceTimers.delete(timerKey);
      if (!isAuthenticated || isDemoModeActive) return;
      void apiFetch('/api/data/kv', {
        method: 'POST',
        body: JSON.stringify({ op: 'save', namespace, key, value }),
      }).then(async (res) => {
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.revision && data.revision > currentRevision) {
            currentRevision = Number(data.revision);
            lastSyncedAt = Date.now();
            lastChangeAt = Date.now();
            currentSyncState = 'synced';
            emitCloudMeta();
          }
        }
      }).catch(() => {});
    }, 650)
  );
}

function scheduleKvDelete(namespace: string, key: string) {
  const timerKey = `${namespace}:${key}`;
  const prev = kvDebounceTimers.get(timerKey);
  if (prev) clearTimeout(prev);

  if (!isAuthenticated || isDemoModeActive) return;
  void apiFetch('/api/data/kv', {
    method: 'POST',
    body: JSON.stringify({ op: 'delete', namespace, key }),
  }).catch(() => {});
}

export async function pushRecordToCloud(params: {
  op: 'upsert' | 'delete';
  collection: string;
  id: string;
  record?: unknown;
}): Promise<{ ok: boolean; revision?: number; error?: string }> {
  if (isDemoModeActive || !isAuthenticated) {
    return { ok: true };
  }
  currentSyncState = 'syncing';
  emitCloudMeta();
  try {
    const res = await apiFetch('/api/data/mutate', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      currentSyncState = 'error';
      lastError = data?.error || 'Falha ao salvar alteração na nuvem.';
      emitCloudMeta();
      if (params.collection === 'completedTests' && params.op === 'upsert') {
        emitCloudDataUpdated({
          source: 'upload_error',
          message:
            lastError ||
            'Falha ao enviar o teste para a base de dados. Tentaremos novamente automaticamente.',
          collections: [params.collection],
        });
      }
      return { ok: false, error: lastError ?? undefined };
    }
    if (typeof data.revision === 'number') {
      currentRevision = Math.max(currentRevision, data.revision);
    }
    lastSyncedAt = Date.now();
    lastChangeAt = Date.now();
    lastError = null;
    currentSyncState = 'synced';
    emitCloudMeta();
    if (params.collection === 'completedTests' && params.op === 'upsert') {
      emitCloudDataUpdated({
        source: 'test_upload',
        message: 'Novo teste enviado na hora e salvo na base de dados!',
        collections: ['completedTests'],
        newTestsCount: 1,
        revision: currentRevision,
      });
    }
    return { ok: true, revision: currentRevision };
  } catch (err: any) {
    currentSyncState = 'error';
    lastError = err?.message || 'Erro de rede ao salvar na nuvem.';
    emitCloudMeta();
    if (params.collection === 'completedTests' && params.op === 'upsert') {
      emitCloudDataUpdated({
        source: 'upload_error',
        message: 'Sem conexão para enviar o teste agora. Verifique sua internet.',
        collections: [params.collection],
      });
    }
    return { ok: false, error: lastError ?? undefined };
  }
}

function dispatchCollectionEvents(touchedCollections: Set<string>) {
  if (typeof window === 'undefined') return;
  const fired = new Set<string>();
  touchedCollections.forEach((col) => {
    const evt = COLLECTION_EVENTS[col];
    if (evt && !fired.has(evt)) {
      fired.add(evt);
      window.dispatchEvent(new CustomEvent(evt));
    }
  });
  if (touchedCollections.size > 0) {
    window.dispatchEvent(new CustomEvent('comet_database_sync_updated'));
  }
}

function countTestsInRawJson(raw?: string): number {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function applySnapshotToMemory(
  snapshot: any,
  kvEntries?: Record<string, Record<string, unknown>>
): { touched: Set<string>; newTestsCount: number } {
  const prevTestsCount = countTestsInRawJson(memoryMap.get('disc_completed_tests'));
  const touched = new Set<string>();
  const cols = snapshot?.collections || {};
  Object.entries(COLLECTION_TO_STORE_KEY).forEach(([colName, storeKey]) => {
    if (cols[colName] !== undefined) {
      memoryMap.set(storeKey, JSON.stringify(cols[colName]));
      touched.add(colName);
    }
  });

  if (kvEntries && typeof kvEntries === 'object') {
    const appState = kvEntries.app_state;
    if (appState && typeof appState === 'object') {
      Object.entries(appState).forEach(([k, v]) => {
        if (typeof v === 'string') {
          memoryMap.set(k, v);
        } else if (v !== null && v !== undefined) {
          memoryMap.set(k, JSON.stringify(v));
        }
      });
    }
  }

  if (typeof snapshot?.revision === 'number') {
    currentRevision = Math.max(currentRevision, snapshot.revision);
  }
  const nextTestsCount = countTestsInRawJson(memoryMap.get('disc_completed_tests'));
  const newTestsCount = Math.max(0, nextTestsCount - prevTestsCount);
  dispatchCollectionEvents(touched);
  return { touched, newTestsCount };
}

function applyDeltaEntriesToMemory(entries: Array<{
  revision: number;
  collection: string;
  op: 'upsert' | 'delete';
  id: string;
  record: any;
}>): { touched: Set<string>; newTestsCount: number } {
  const touched = new Set<string>();
  let newTestsCount = 0;
  for (const entry of entries) {
    if (entry.collection.startsWith('kv:')) {
      const ns = entry.collection.slice(3);
      if (ns === 'app_state') {
        if (entry.op === 'delete') {
          memoryMap.delete(entry.id);
        } else {
          memoryMap.set(
            entry.id,
            typeof entry.record === 'string' ? entry.record : JSON.stringify(entry.record)
          );
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent(MEMORY_STORE_EVENT, {
              detail: { key: entry.id, value: entry.op === 'delete' ? null : entry.record },
            })
          );
        }
      }
      continue;
    }

    const storeKey = COLLECTION_TO_STORE_KEY[entry.collection];
    if (!storeKey) continue;
    touched.add(entry.collection);

    if (entry.collection === 'platformSettings') {
      if (entry.op === 'upsert') {
        memoryMap.set(storeKey, JSON.stringify(entry.record || {}));
      }
      continue;
    }

    if (entry.collection === 'companyLedgers' || entry.collection === 'userEntitlements') {
      let curMap: Record<string, any> = {};
      try {
        curMap = JSON.parse(memoryMap.get(storeKey) || '{}') || {};
      } catch {
        curMap = {};
      }
      if (entry.op === 'delete') delete curMap[entry.id];
      else curMap[entry.id] = entry.record;
      memoryMap.set(storeKey, JSON.stringify(curMap));
      continue;
    }

    // Coleções em array
    let curArr: any[] = [];
    try {
      const parsed = JSON.parse(memoryMap.get(storeKey) || '[]');
      curArr = Array.isArray(parsed) ? parsed : [];
    } catch {
      curArr = [];
    }
    const idx = curArr.findIndex((item) => String(item?.id || item?.testId || '') === entry.id);
    if (entry.op === 'delete') {
      if (idx >= 0) curArr.splice(idx, 1);
    } else if (idx >= 0) {
      curArr[idx] = entry.record;
    } else {
      curArr.push(entry.record);
      if (entry.collection === 'completedTests') {
        newTestsCount += 1;
      }
    }
    memoryMap.set(storeKey, JSON.stringify(curArr));
  }

  dispatchCollectionEvents(touched);
  return { touched, newTestsCount };
}

/**
 * Hidratação inicial completa após autenticação confirmada pelo servidor.
 */
export async function bootstrapFromCloud(): Promise<boolean> {
  if (isDemoModeActive || !isAuthenticated) return false;
  currentSyncState = 'connecting';
  emitCloudMeta();
  try {
    const res = await apiFetch('/api/data/bootstrap', { method: 'GET' });
    if (!res.ok) {
      currentSyncState = 'error';
      lastError = 'Não foi possível carregar dados da nuvem.';
      emitCloudMeta();
      return false;
    }
    const data = await res.json();
    currentStorageBackend = data.storageBackend || currentStorageBackend;
    applySnapshotToMemory(data.snapshot, data.kv);
    currentRevision = Number(data.revision || 0);
    lastSyncedAt = Date.now();
    lastChangeAt = Date.now();
    lastError = null;
    currentSyncState = 'synced';
    emitCloudMeta();
    return true;
  } catch (err: any) {
    currentSyncState = 'error';
    lastError = err?.message || 'Erro de conexão com a nuvem.';
    emitCloudMeta();
    return false;
  }
}

/**
 * Executa um ciclo único de polling incremental:
 * 1) Consulta leve /api/data/version
 * 2) Se remoteRevision > localRevision, baixa apenas /api/data/delta
 */
export async function pollCloudOnce(): Promise<void> {
  if (pollInFlight || !isAuthenticated || isDemoModeActive) return;
  if (typeof document !== 'undefined' && document.hidden) return;

  pollInFlight = true;
  try {
    const verRes = await apiFetch('/api/data/version', { method: 'GET' });
    if (!verRes.ok) return;
    const ver = await verRes.json();
    currentStorageBackend = ver.storageBackend || currentStorageBackend;
    const remoteRev = Number(ver.revision || 0);

    if (remoteRev > currentRevision) {
      currentSyncState = 'syncing';
      emitCloudMeta();
      const deltaRes = await apiFetch(`/api/data/delta?since=${currentRevision}`, { method: 'GET' });
      if (!deltaRes.ok) return;
      const delta = await deltaRes.json();
      let applied: { touched: Set<string>; newTestsCount: number } = {
        touched: new Set<string>(),
        newTestsCount: 0,
      };
      if (delta.fullResyncRequired && delta.snapshot) {
        applied = applySnapshotToMemory(delta.snapshot);
      } else if (Array.isArray(delta.changes) && delta.changes.length > 0) {
        applied = applyDeltaEntriesToMemory(delta.changes);
      }
      currentRevision = Math.max(currentRevision, Number(delta.revision || remoteRev));
      lastChangeAt = Date.now();
      currentSyncState = 'synced';

      if (applied.touched.size > 0) {
        const message =
          applied.newTestsCount === 1
            ? 'Novo teste recebido — tela atualizada automaticamente.'
            : applied.newTestsCount > 1
            ? `${applied.newTestsCount} novos testes recebidos — tela atualizada automaticamente.`
            : 'Novos dados recebidos da base — tela atualizada automaticamente.';
        emitCloudDataUpdated({
          source: 'poll',
          message,
          collections: Array.from(applied.touched),
          newTestsCount: applied.newTestsCount,
          revision: currentRevision,
        });
      }
    }
    lastSyncedAt = Date.now();
    lastError = null;
    emitCloudMeta();
  } catch {
    // Mantém o estado em memória e tenta novamente no próximo ciclo
  } finally {
    pollInFlight = false;
  }
}

function scheduleNextPoll() {
  if (pollTimer) clearTimeout(pollTimer);
  if (!pollingRunning || !isAuthenticated || isDemoModeActive) return;

  // Atualização contínua fixa a cada 10 segundos para novos dados e testes
  pollTimer = setTimeout(async () => {
    await pollCloudOnce();
    scheduleNextPoll();
  }, REALTIME_POLL_INTERVAL_MS);
}

export function startRealtimePolling(): void {
  if (typeof window === 'undefined' || isDemoModeActive || !isAuthenticated) return;
  if (!visibilityBound) {
    visibilityBound = true;
    let lastHiddenAt = 0;
    const handleVisibility = () => {
      if (document.hidden) {
        lastHiddenAt = Date.now();
        return;
      }
      if (!isAuthenticated || isDemoModeActive) return;
      // Só consulta novamente ao retornar após ficar ao menos 10s em segundo plano
      if (lastHiddenAt === 0 || Date.now() - lastHiddenAt >= 10_000) {
        void pollCloudOnce();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
  }
  if (pollingRunning) return;
  pollingRunning = true;
  scheduleNextPoll();
}

export function stopRealtimePolling(): void {
  pollingRunning = false;
  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
}

export function resetAllCloudStateOnLogout(): void {
  stopRealtimePolling();
  kvDebounceTimers.forEach((t) => clearTimeout(t));
  kvDebounceTimers.clear();
  isAuthenticated = false;
  isDemoModeActive = false;
  currentSyncState = 'idle';
  memoryStore.clear();
  emitCloudMeta();
}
