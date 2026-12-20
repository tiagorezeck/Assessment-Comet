import { apiFetch } from './memoryCloudStore';
import { memoryStore } from './memoryCloudStore';
import {
  Company,
  CompanyPlan,
  CompanyQuotaLedger,
  CompletedTestRecord,
  ContractRecord,
  InviteLink,
  InvoiceRecord,
  LeadPackage,
  ManagedUserRecord,
  PlatformSettings,
  TestReleaseRule,
  UserEntitlements,
} from '../../types/auth';
import {
  AUTH_STORE_EVENT,
  COMET_TEST_COMPLETED_EVENT,
  getStoredCompanies,
  getStoredCurrentUser,
  getStoredTests,
} from '../auth/authStore';
import {
  FINANCIAL_EVENT,
  getContracts,
  getInvoices,
} from '../auth/financialStore';
import {
  getAllCompanyLedgers,
  getCompanyPlans,
  getInviteLinks,
  getLeadPackages,
  getTestReleaseRules,
  LICENSING_EVENT,
} from '../auth/licensingStore';
import {
  getPlatformSettings,
  SETTINGS_EVENT,
} from '../auth/settingsStore';
import {
  getManagedUsers,
  USERS_ADMIN_EVENT,
} from '../auth/userAdminStore';
import {
  DEFAULT_SYNC_INTERVAL_MS,
  GAS_CONFIG_EVENT,
  GasDatabaseConfig,
  getGlobalGasConfig,
  normalizeGasUrl,
  saveGlobalGasConfig,
} from '../../config/gasConfig';
import {
  listLocalFolderBackups,
  listServerLocalBackups,
  LocalFolderCheckpointEntry,
  restoreServerLocalBackup,
  writeSnapshotToLocalFolder,
} from './localFolderBackupService';
import {
  mirrorAllTestsToIndexedDbVault,
  mirrorSnapshotToIndexedDbVault,
  readLatestSnapshotFromIndexedDbVault,
  readTestsFromIndexedDbVault,
} from './testVaultDb';
import { isDemoSessionActive, readStoreItem } from '../auth/demoSessionStore';
import {
  filterSnapshotForUser,
  resolveTenantScopeForUser,
  TenantRegistryEntry,
  TenantScope,
} from './tenantIsolation';

// Storage Keys sincronizadas (mesmas chaves usadas pelos stores nativos)
const KEY_COMPANIES = 'disc_companies_data';
const KEY_TESTS = 'disc_completed_tests';
const KEY_MANAGED_USERS = 'comet_managed_users_v1';
const KEY_SETTINGS = 'comet_platform_settings_v1';
const KEY_RULES = 'comet_test_release_rules_v1';
const KEY_LEAD_PACKAGES = 'comet_lead_packages_v4';
const KEY_COMPANY_PLANS = 'comet_company_plans_v4';
const KEY_COMPANY_LEDGERS = 'comet_company_ledgers_v1';
const KEY_INVITE_LINKS = 'comet_invite_links_v1';
const KEY_USER_ENTITLEMENTS = 'comet_user_entitlements_v1';
const KEY_CONTRACTS = 'comet_financial_contracts_v1';
const KEY_INVOICES = 'comet_financial_invoices_v1';

const KEY_SYNC_META = 'comet_db_sync_meta_v1';
const KEY_OFFLINE_QUEUE = 'comet_db_offline_queue_v1';
const KEY_CLIENT_ID = 'comet_db_client_id_v1';
const KEY_TENANT_REGISTRY = 'comet_db_tenant_registry_v1';

export const COMET_DB_SYNC_EVENT = 'comet_database_sync_updated';

export type SyncStatus =
  | 'unconfigured'
  | 'idle'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'queued'
  | 'error';

export interface OfflineMutationEntry {
  id: string;
  timestamp: string;
  source: string;
  summary: string;
}

export interface CometSyncMetaState {
  syncStatus: SyncStatus;
  isOnline: boolean;
  remoteRevision: number;
  revisionsByTenant?: Record<string, number>;
  activeTenantKey?: string;
  localDirty: boolean;
  lastSyncedAt: number | null;
  lastPullAt: number | null;
  lastPushAt: number | null;
  lastLocalBackupAt: number | null;
  nextPollAt: number | null;
  lastHash: string;
  lastMessage: string;
  lastError: string | null;
}

export interface CometDatabaseCollections {
  companies: Company[];
  completedTests: CompletedTestRecord[];
  managedUsers: ManagedUserRecord[];
  platformSettings: PlatformSettings;
  releaseRules: TestReleaseRule[];
  leadPackages: LeadPackage[];
  companyPlans: CompanyPlan[];
  companyLedgers: Record<string, CompanyQuotaLedger>;
  inviteLinks: InviteLink[];
  userEntitlements: Record<string, UserEntitlements>;
  contracts: ContractRecord[];
  invoices: InvoiceRecord[];
}

export interface CometDatabaseSnapshot {
  schemaVersion: number;
  app: 'ASSESSMENT_COMET';
  revision: number;
  baseRevision?: number;
  updatedAt: string;
  clientId: string;
  tenantKey?: string;
  collections: CometDatabaseCollections;
}

export interface CloudFileInfo {
  id: string;
  name: string;
  isRoot: boolean;
  size: number;
  lastUpdated: number;
  url?: string;
}

export interface PingResult {
  success: boolean;
  message: string;
  spreadsheetUrl?: string;
  spreadsheetName?: string;
  spreadsheetId?: string;
  exportXlsxUrl?: string;
  folder?: string;
  folderUrl?: string;
  version?: string;
  securedWithToken?: boolean;
}

const GET_ACTIONS = new Set(['ping', 'test', 'get', 'list_files', 'get_file', 'list_tenants']);

let isHydratingFromRemote = false;
let autoSyncIntervalHandle: number | null = null;
let debouncedPushHandle: number | null = null;
let debouncedLocalSaveHandle: number | null = null;
let autoSyncStarted = false;
let syncInFlight = false;
let lastObservedTenantKey: string | null = null;

export function getActiveTenantScope(): TenantScope | null {
  if (isDemoSessionActive()) return null;
  const user = getStoredCurrentUser();
  return resolveTenantScopeForUser(user);
}

function getTenantRevisionFromMeta(meta: CometSyncMetaState, tenantKey?: string | null): number {
  if (tenantKey && meta.revisionsByTenant && typeof meta.revisionsByTenant[tenantKey] === 'number') {
    return Number(meta.revisionsByTenant[tenantKey]) || 0;
  }
  if (!tenantKey || tenantKey === '_admin_master') {
    return Number(meta.remoteRevision) || 0;
  }
  return 0;
}

function getClientId(): string {
  try {
    const existing = memoryStore.getItem(KEY_CLIENT_ID);
    if (existing) return existing;
    const created = `client_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    memoryStore.setItem(KEY_CLIENT_ID, created);
    return created;
  } catch {
    return 'client_browser';
  }
}

function readAllUserEntitlementsMap(): Record<string, UserEntitlements> {
  try {
    const raw = readStoreItem(KEY_USER_ENTITLEMENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return {};
}

export function buildCometDatabaseSnapshot(
  metaOverride?: Partial<{ revision: number; baseRevision: number }>
): CometDatabaseSnapshot {
  const meta = getCometSyncMeta();
  return {
    schemaVersion: 1,
    app: 'ASSESSMENT_COMET',
    revision: metaOverride?.revision ?? meta.remoteRevision ?? 0,
    ...(metaOverride?.baseRevision !== undefined
      ? { baseRevision: metaOverride.baseRevision }
      : {}),
    updatedAt: new Date().toISOString(),
    clientId: getClientId(),
    collections: {
      companies: getStoredCompanies(),
      completedTests: getStoredTests(),
      managedUsers: getManagedUsers(),
      platformSettings: getPlatformSettings(),
      releaseRules: getTestReleaseRules(),
      leadPackages: getLeadPackages(),
      companyPlans: getCompanyPlans(),
      companyLedgers: getAllCompanyLedgers(),
      inviteLinks: getInviteLinks(),
      userEntitlements: readAllUserEntitlementsMap(),
      contracts: getContracts(),
      invoices: getInvoices(),
    },
  };
}

function computeCollectionsHash(col: CometDatabaseCollections): string {
  const json = JSON.stringify(col);
  let hash = 5381;
  for (let i = 0; i < json.length; i++) {
    hash = (hash * 33) ^ json.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

function emitSyncUpdated() {
  try {
    window.dispatchEvent(new CustomEvent(COMET_DB_SYNC_EVENT));
  } catch {
    // ignore
  }
}

function emitAllStoreRefreshEvents() {
  const events = [
    AUTH_STORE_EVENT,
    LICENSING_EVENT,
    USERS_ADMIN_EVENT,
    FINANCIAL_EVENT,
    SETTINGS_EVENT,
  ];
  events.forEach((evt) => {
    try {
      window.dispatchEvent(new CustomEvent(evt));
    } catch {
      // ignore
    }
  });
}

export function getOfflineQueue(): OfflineMutationEntry[] {
  try {
    const raw = memoryStore.getItem(KEY_OFFLINE_QUEUE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveOfflineQueue(queue: OfflineMutationEntry[]) {
  try {
    memoryStore.setItem(KEY_OFFLINE_QUEUE, JSON.stringify(queue.slice(0, 200)));
  } catch {
    // ignore
  }
}

export function getCometSyncMeta(): CometSyncMetaState {
  const cfg = getGlobalGasConfig();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const activeScope = getActiveTenantScope();
  const fallbackStatus: SyncStatus = !cfg.webappUrl || cfg.storageMode === 'local'
    ? 'unconfigured'
    : !isOnline
    ? 'offline'
    : 'idle';

  try {
    const raw = memoryStore.getItem(KEY_SYNC_META);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CometSyncMetaState>;
      const revMap =
        parsed.revisionsByTenant && typeof parsed.revisionsByTenant === 'object'
          ? parsed.revisionsByTenant
          : {};
      const activeKey = activeScope?.tenantKey || parsed.activeTenantKey || '_admin_master';
      const activeRev =
        typeof revMap[activeKey] === 'number'
          ? Number(revMap[activeKey]) || 0
          : activeKey === '_admin_master'
          ? Number(parsed.remoteRevision) || 0
          : 0;
      return {
        syncStatus: parsed.syncStatus || fallbackStatus,
        isOnline,
        remoteRevision: activeRev,
        revisionsByTenant: revMap,
        activeTenantKey: activeKey,
        localDirty: Boolean(parsed.localDirty),
        lastSyncedAt: parsed.lastSyncedAt ?? null,
        lastPullAt: parsed.lastPullAt ?? null,
        lastPushAt: parsed.lastPushAt ?? null,
        lastLocalBackupAt: parsed.lastLocalBackupAt ?? null,
        nextPollAt: parsed.nextPollAt ?? null,
        lastHash: parsed.lastHash || '',
        lastMessage: parsed.lastMessage || 'Pronto para sincronizar.',
        lastError: parsed.lastError ?? null,
      };
    }
  } catch {
    // ignore
  }

  return {
    syncStatus: fallbackStatus,
    isOnline,
    remoteRevision: 0,
    revisionsByTenant: {},
    activeTenantKey: activeScope?.tenantKey || '_admin_master',
    localDirty: false,
    lastSyncedAt: null,
    lastPullAt: null,
    lastPushAt: null,
    lastLocalBackupAt: null,
    nextPollAt: null,
    lastHash: '',
    lastMessage: cfg.webappUrl
      ? 'Aguardando primeira sincronização.'
      : 'Operando localmente. Configure a URL do Apps Script para sincronização em nuvem.',
    lastError: null,
  };
}

function saveCometSyncMeta(patch: Partial<CometSyncMetaState>): CometSyncMetaState {
  const current = getCometSyncMeta();
  const activeKey = patch.activeTenantKey || getActiveTenantScope()?.tenantKey || current.activeTenantKey || '_admin_master';
  const nextRevisions = {
    ...(current.revisionsByTenant || {}),
    ...(patch.revisionsByTenant || {}),
  };
  if (typeof patch.remoteRevision === 'number') {
    nextRevisions[activeKey] = patch.remoteRevision;
  }
  const updated: CometSyncMetaState = {
    ...current,
    ...patch,
    activeTenantKey: activeKey,
    revisionsByTenant: nextRevisions,
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  };
  try {
    memoryStore.setItem(KEY_SYNC_META, JSON.stringify(updated));
  } catch {
    // ignore
  }
  emitSyncUpdated();
  return updated;
}

function mergeById<T extends { id: string }>(
  localArr: T[],
  remoteArr: T[],
  preferRemote = true
): T[] {
  const map = new Map<string, T>();
  const first = preferRemote ? localArr : remoteArr;
  const second = preferRemote ? remoteArr : localArr;
  first.forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });
  second.forEach((item) => {
    if (item && item.id) {
      const existing = map.get(item.id);
      map.set(item.id, existing ? { ...existing, ...item } : item);
    }
  });
  return Array.from(map.values());
}

export function hydrateCometDatabaseSnapshot(
  remote: CometDatabaseSnapshot,
  options?: { mergeWithLocalPending?: boolean }
): boolean {
  if (!remote || !remote.collections) return false;
  const col = remote.collections;
  const mergePending = Boolean(options?.mergeWithLocalPending);
  const localSnap = buildCometDatabaseSnapshot();

  const nextCollections: CometDatabaseCollections = {
    companies: Array.isArray(col.companies)
      ? mergePending
        ? mergeById(localSnap.collections.companies, col.companies, false)
        : col.companies
      : localSnap.collections.companies,
    completedTests: Array.isArray(col.completedTests)
      ? mergePending
        ? mergeById(localSnap.collections.completedTests, col.completedTests, false)
        : col.completedTests
      : localSnap.collections.completedTests,
    managedUsers: Array.isArray(col.managedUsers)
      ? mergePending
        ? mergeById(localSnap.collections.managedUsers, col.managedUsers, false)
        : col.managedUsers
      : localSnap.collections.managedUsers,
    platformSettings:
      col.platformSettings && typeof col.platformSettings === 'object'
        ? mergePending
          ? { ...col.platformSettings, ...localSnap.collections.platformSettings }
          : { ...localSnap.collections.platformSettings, ...col.platformSettings }
        : localSnap.collections.platformSettings,
    releaseRules: Array.isArray(col.releaseRules)
      ? col.releaseRules
      : localSnap.collections.releaseRules,
    leadPackages: Array.isArray(col.leadPackages)
      ? mergePending
        ? mergeById(localSnap.collections.leadPackages, col.leadPackages, false)
        : col.leadPackages
      : localSnap.collections.leadPackages,
    companyPlans: Array.isArray(col.companyPlans)
      ? mergePending
        ? mergeById(localSnap.collections.companyPlans, col.companyPlans, false)
        : col.companyPlans
      : localSnap.collections.companyPlans,
    companyLedgers:
      col.companyLedgers && typeof col.companyLedgers === 'object'
        ? mergePending
          ? { ...col.companyLedgers, ...localSnap.collections.companyLedgers }
          : col.companyLedgers
        : localSnap.collections.companyLedgers,
    inviteLinks: Array.isArray(col.inviteLinks)
      ? mergePending
        ? mergeById(localSnap.collections.inviteLinks, col.inviteLinks, false)
        : col.inviteLinks
      : localSnap.collections.inviteLinks,
    userEntitlements:
      col.userEntitlements && typeof col.userEntitlements === 'object'
        ? mergePending
          ? { ...col.userEntitlements, ...localSnap.collections.userEntitlements }
          : col.userEntitlements
        : localSnap.collections.userEntitlements,
    contracts: Array.isArray(col.contracts)
      ? mergePending
        ? mergeById(localSnap.collections.contracts, col.contracts, false)
        : col.contracts
      : localSnap.collections.contracts,
    invoices: Array.isArray(col.invoices)
      ? mergePending
        ? mergeById(localSnap.collections.invoices, col.invoices, false)
        : col.invoices
      : localSnap.collections.invoices,
  };

  const nextHash = computeCollectionsHash(nextCollections);
  const currentHash = computeCollectionsHash(localSnap.collections);

  isHydratingFromRemote = true;
  try {
    memoryStore.setItem(KEY_COMPANIES, JSON.stringify(nextCollections.companies));
    memoryStore.setItem(KEY_TESTS, JSON.stringify(nextCollections.completedTests));
    memoryStore.setItem(KEY_MANAGED_USERS, JSON.stringify(nextCollections.managedUsers));
    memoryStore.setItem(KEY_SETTINGS, JSON.stringify(nextCollections.platformSettings));
    memoryStore.setItem(KEY_RULES, JSON.stringify(nextCollections.releaseRules));
    memoryStore.setItem(KEY_LEAD_PACKAGES, JSON.stringify(nextCollections.leadPackages));
    memoryStore.setItem(KEY_COMPANY_PLANS, JSON.stringify(nextCollections.companyPlans));
    memoryStore.setItem(KEY_COMPANY_LEDGERS, JSON.stringify(nextCollections.companyLedgers));
    memoryStore.setItem(KEY_INVITE_LINKS, JSON.stringify(nextCollections.inviteLinks));
    memoryStore.setItem(KEY_USER_ENTITLEMENTS, JSON.stringify(nextCollections.userEntitlements));
    memoryStore.setItem(KEY_CONTRACTS, JSON.stringify(nextCollections.contracts));
    memoryStore.setItem(KEY_INVOICES, JSON.stringify(nextCollections.invoices));

    emitAllStoreRefreshEvents();
  } finally {
    setTimeout(() => {
      isHydratingFromRemote = false;
    }, 50);
  }

  saveCometSyncMeta({
    lastHash: nextHash,
    remoteRevision: Number(remote.revision) || getCometSyncMeta().remoteRevision,
  });

  if (!isDemoSessionActive()) {
    void mirrorSnapshotToIndexedDbVault({
      ...remote,
      collections: nextCollections,
    });
  }

  return nextHash !== currentHash;
}

export async function recoverLocalDatabaseFromVaultAndServer(): Promise<{
  recovered: boolean;
  source?: 'indexeddb' | 'server_local';
  testsCount: number;
}> {
  if (typeof window === 'undefined' || isDemoSessionActive()) {
    return { recovered: false, testsCount: 0 };
  }

  const currentTests = getStoredTests();
  const currentCompanies = getStoredCompanies();
  const vaultSnap = await readLatestSnapshotFromIndexedDbVault();
  const vaultTests = await readTestsFromIndexedDbVault();

  // Caso localStorage esteja vazio ou tenha menos testes do que o cofre IndexedDB, reidrata
  if (
    vaultSnap?.snapshot?.collections &&
    (currentTests.length === 0 && currentCompanies.length === 0)
  ) {
    hydrateCometDatabaseSnapshot(vaultSnap.snapshot, { mergeWithLocalPending: true });
    return {
      recovered: true,
      source: 'indexeddb',
      testsCount: getStoredTests().length,
    };
  }

  if (vaultTests.length > 0) {
    const existingIds = new Set(currentTests.map((t) => t.id));
    const missingFromLocal = vaultTests.filter((vt) => vt && vt.id && !existingIds.has(vt.id));
    if (missingFromLocal.length > 0) {
      const merged = [...missingFromLocal, ...currentTests];
      isHydratingFromRemote = true;
      try {
        memoryStore.setItem(KEY_TESTS, JSON.stringify(merged));
        emitAllStoreRefreshEvents();
      } finally {
        setTimeout(() => {
          isHydratingFromRemote = false;
        }, 50);
      }
      return {
        recovered: true,
        source: 'indexeddb',
        testsCount: merged.length,
      };
    }
  }

  // Fallback: se localStorage e IndexedDB estiverem vazios, consulta a pasta local do servidor
  if (currentTests.length === 0 && currentCompanies.length === 0) {
    try {
      const serverRoot = await restoreServerLocalBackup('root', 'comet_database_root.json');
      if (serverRoot?.collections) {
        hydrateCometDatabaseSnapshot(serverRoot, { mergeWithLocalPending: true });
        return {
          recovered: true,
          source: 'server_local',
          testsCount: getStoredTests().length,
        };
      }
    } catch {
      // servidor sem root ainda
    }
  }

  // Espelha estado atual para o cofre IndexedDB
  const snap = buildCometDatabaseSnapshot();
  void mirrorSnapshotToIndexedDbVault(snap);
  if (currentTests.length > 0) {
    void mirrorAllTestsToIndexedDbVault(currentTests);
  }

  return { recovered: false, testsCount: currentTests.length };
}

// =========================================================================
// TRANSPORTE VIA /api/drive-proxy COM FALLBACK DIRETO SEM CORS
// =========================================================================

export async function executeCometGasRequest(
  payload: Record<string, any>,
  retryCount = 0
): Promise<any> {
  const maxRetries = 3;
  const cfg = getGlobalGasConfig();
  const cleanUrl = normalizeGasUrl(payload.targetUrl || cfg.webappUrl || '');

  if (!cleanUrl) {
    throw new Error('URL do Google Apps Script (/exec) não configurada.');
  }

  if (cleanUrl.includes('script.google.com/d/') || cleanUrl.includes('/edit')) {
    throw new Error(
      'A URL informada é a do editor do script. Implante como "App da Web" e cole a URL terminada em /exec.'
    );
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new Error('Sem conexão com a internet (modo offline ativo).');
  }

  const effectiveToken = String(payload.apiToken ?? cfg.apiToken ?? '').trim();
  const timeoutMs = Number(payload.timeoutMs) > 0 ? Number(payload.timeoutMs) : 25000;
  const resolvedScope = payload.tenantScope !== undefined ? payload.tenantScope : getActiveTenantScope();

  let proxyRes: Response | null = null;
  let data: any = null;

  try {
    const controller = new AbortController();
    const tId = setTimeout(() => controller.abort(), timeoutMs);
    proxyRes = await apiFetch('/api/drive-proxy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {}),
      },
      body: JSON.stringify({
        ...payload,
        ...(resolvedScope ? { tenantScope: resolvedScope } : {}),
        targetUrl: cleanUrl,
        ...(effectiveToken ? { apiToken: effectiveToken } : {}),
      }),
      signal: controller.signal,
    });
    clearTimeout(tId);
    data = await proxyRes.json().catch(() => null);
  } catch {
    // fallback direto abaixo
  }

  if (
    (data?.status === 'busy' || proxyRes?.status === 429) &&
    retryCount < maxRetries
  ) {
    await new Promise((r) => setTimeout(r, 1500 * (retryCount + 1)));
    return executeCometGasRequest(payload, retryCount + 1);
  }

  // Fallback direto no navegador caso /api/drive-proxy esteja indisponível
  if ((!proxyRes || (!proxyRes.ok && proxyRes.status === 404)) && data === null) {
    const action = String(payload.action || 'get');
    const controller = new AbortController();
    const tId = setTimeout(() => controller.abort(), timeoutMs);
    try {
      if (GET_ACTIONS.has(action)) {
        const directUrl = new URL(cleanUrl);
        directUrl.searchParams.set('action', action);
        if (payload.fileName) directUrl.searchParams.set('fileName', String(payload.fileName));
        if (payload.nocache) directUrl.searchParams.set('nocache', '1');
        if (effectiveToken) directUrl.searchParams.set('token', effectiveToken);
        if (resolvedScope) {
          if (resolvedScope.role) directUrl.searchParams.set('tenantRole', String(resolvedScope.role));
          if (resolvedScope.accountType) directUrl.searchParams.set('accountType', String(resolvedScope.accountType));
          if (resolvedScope.tenantKey) directUrl.searchParams.set('tenantKey', String(resolvedScope.tenantKey));
          if (resolvedScope.folderSlug) directUrl.searchParams.set('folderSlug', String(resolvedScope.folderSlug));
          if (resolvedScope.displayName) directUrl.searchParams.set('displayName', String(resolvedScope.displayName));
          if (resolvedScope.companyId) directUrl.searchParams.set('companyId', String(resolvedScope.companyId));
          if (resolvedScope.userEmail) directUrl.searchParams.set('userEmail', String(resolvedScope.userEmail));
          if (resolvedScope.userId) directUrl.searchParams.set('userId', String(resolvedScope.userId));
        }
        directUrl.searchParams.set('t', String(Date.now()));
        const directRes = await fetch(directUrl.toString(), {
          method: 'GET',
          headers: { Accept: 'application/json, text/plain, */*' },
          signal: controller.signal,
        });
        clearTimeout(tId);
        data = await directRes.json();
      } else {
        const directRes = await fetch(cleanUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            ...payload,
            ...(resolvedScope ? { tenantScope: resolvedScope } : {}),
            token: effectiveToken,
          }),
          signal: controller.signal,
        });
        clearTimeout(tId);
        data = await directRes.json();
      }
    } catch (err: any) {
      clearTimeout(tId);
      throw new Error(
        `Falha de conexão com o Google Apps Script (${err?.message || 'Offline'}).`
      );
    }
  }

  if (!data) {
    throw new Error('Resposta vazia do servidor Google Apps Script.');
  }
  if (data.status === 'unauthorized' || data.status === 'forbidden') {
    throw new Error(data.message || 'Acesso não autorizado ou restrito.');
  }
  if (data.status === 'error') {
    throw new Error(data.message || 'Erro retornado pelo Google Apps Script.');
  }
  return data;
}

// =========================================================================
// OPERAÇÕES DE NUVEM: PING, PUSH, PULL, CHECKPOINTS E SECRET
// =========================================================================

export function getCachedCloudTenants(): TenantRegistryEntry[] {
  try {
    const raw = memoryStore.getItem(KEY_TENANT_REGISTRY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function saveCachedCloudTenants(list: TenantRegistryEntry[]) {
  try {
    memoryStore.setItem(KEY_TENANT_REGISTRY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function listCloudTenants(): Promise<{
  tenants: TenantRegistryEntry[];
  masterSpreadsheetUrl?: string;
  masterFolderUrl?: string;
  exportXlsxUrl?: string;
}> {
  const scope = getActiveTenantScope();
  if (!scope || scope.role !== 'admin') {
    throw new Error('Apenas o Administrador Master pode listar todas as pastas isoladas.');
  }
  const res = await executeCometGasRequest({
    action: 'list_tenants',
    tenantScope: scope,
  });
  const tenants: TenantRegistryEntry[] = Array.isArray(res.tenants) ? res.tenants : [];
  saveCachedCloudTenants(tenants);
  emitSyncUpdated();
  return {
    tenants,
    masterSpreadsheetUrl: res.masterSpreadsheetUrl,
    masterFolderUrl: res.masterFolderUrl,
    exportXlsxUrl: res.exportXlsxUrl,
  };
}

export async function syncAllCloudTenants(): Promise<{
  tenants: TenantRegistryEntry[];
  masterSpreadsheetUrl?: string;
  masterFolderUrl?: string;
  exportXlsxUrl?: string;
  message: string;
}> {
  const scope = getActiveTenantScope();
  if (!scope || scope.role !== 'admin') {
    throw new Error('Apenas o Administrador Master pode provisionar todas as contas.');
  }
  const masterSnap = buildCometDatabaseSnapshot();
  const res = await executeCometGasRequest({
    action: 'sync_all_tenants',
    tenantScope: scope,
    data: masterSnap,
    timeoutMs: 55000,
  });
  const tenants: TenantRegistryEntry[] = Array.isArray(res.tenants) ? res.tenants : [];
  saveCachedCloudTenants(tenants);
  if (res.masterSpreadsheetUrl) {
    saveGlobalGasConfig({
      spreadsheetUrl: res.masterSpreadsheetUrl,
    });
  }
  emitSyncUpdated();
  return {
    tenants,
    masterSpreadsheetUrl: res.masterSpreadsheetUrl,
    masterFolderUrl: res.masterFolderUrl,
    exportXlsxUrl: res.exportXlsxUrl,
    message: res.message || `${tenants.length} conta(s) isolada(s) provisionada(s).`,
  };
}

export async function testCometCloudConnection(
  customUrl?: string,
  customToken?: string
): Promise<PingResult> {
  const cfg = getGlobalGasConfig();
  const targetUrl = normalizeGasUrl(customUrl !== undefined ? customUrl : cfg.webappUrl);
  const token = customToken !== undefined ? customToken : cfg.apiToken;
  const scope = getActiveTenantScope();

  if (!targetUrl) {
    return {
      success: false,
      message: 'Informe a URL de implantação (/exec) do Google Apps Script.',
    };
  }

  try {
    const res = await executeCometGasRequest({
      targetUrl,
      apiToken: token,
      action: 'ping',
      ...(scope ? { tenantScope: scope } : {}),
    });

    if (res.status === 'success') {
      if (!scope || scope.role === 'admin') {
        saveGlobalGasConfig({
          webappUrl: targetUrl,
          apiToken: token,
          storageMode: 'hybrid',
          spreadsheetUrl: res.spreadsheetUrl || cfg.spreadsheetUrl,
          spreadsheetId: res.spreadsheetId || cfg.spreadsheetId,
          spreadsheetName: res.spreadsheetName || cfg.spreadsheetName,
          folderName: res.folder || cfg.folderName,
        });
      }

      saveCometSyncMeta({
        syncStatus: 'synced',
        lastError: null,
        lastMessage: res.message || 'Conexão validada com Google Apps Script, Sheets e Drive.',
      });

      return {
        success: true,
        message: res.message || 'Conexão validada com sucesso!',
        spreadsheetUrl: res.spreadsheetUrl,
        spreadsheetName: res.spreadsheetName,
        spreadsheetId: res.spreadsheetId,
        exportXlsxUrl: res.exportXlsxUrl,
        folder: res.folder,
        folderUrl: res.folderUrl,
        version: res.version,
        securedWithToken: Boolean(res.securedWithToken),
      };
    }

    return {
      success: false,
      message: res.message || 'Resposta inesperada ao testar conexão.',
    };
  } catch (err: any) {
    saveCometSyncMeta({
      syncStatus: navigator.onLine ? 'error' : 'offline',
      lastError: err?.message || 'Falha no ping.',
      lastMessage: err?.message || 'Não foi possível alcançar o Google Apps Script.',
    });
    return {
      success: false,
      message: err?.message || 'Falha ao conectar com o Google Apps Script.',
    };
  }
}

export async function updateCloudApiSecret(newSecret: string): Promise<string> {
  const scope = getActiveTenantScope();
  if (scope && scope.role !== 'admin') {
    throw new Error('Apenas o Administrador Master pode alterar a API_SECRET.');
  }
  const res = await executeCometGasRequest({
    action: 'SET_API_SECRET',
    data: { newSecret: newSecret.trim() },
  });
  saveGlobalGasConfig({ apiToken: newSecret.trim() });
  return res.message || 'Chave API_SECRET atualizada no Google Apps Script.';
}

export async function pushSnapshotToCloud(options?: {
  forceOverwrite?: boolean;
}): Promise<{ ok: boolean; revision?: number; message: string }> {
  if (isDemoSessionActive()) {
    return { ok: false, message: 'Sessão Demo isolada: alterações não sincronizam com a nuvem.' };
  }
  const cfg = getGlobalGasConfig();
  if (!cfg.webappUrl || cfg.storageMode !== 'hybrid') {
    return { ok: false, message: 'Modo nuvem não configurado.' };
  }

  const currentUser = getStoredCurrentUser();
  const tenantScope = resolveTenantScopeForUser(currentUser);
  if (!currentUser || !tenantScope) {
    return { ok: false, message: 'Faça login para sincronizar sua conta isolada.' };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    saveCometSyncMeta({
      syncStatus: 'offline',
      localDirty: true,
      lastMessage: 'Sem internet: alterações salvas na fila offline para envio automático.',
    });
    return { ok: false, message: 'Offline: aguardando conexão.' };
  }

  const meta = getCometSyncMeta();
  const tenantRev = getTenantRevisionFromMeta(meta, tenantScope.tenantKey);
  const rawSnap = buildCometDatabaseSnapshot({
    revision: tenantRev,
    baseRevision: options?.forceOverwrite ? undefined : tenantRev || undefined,
  });
  const snap =
    currentUser.role === 'admin' ? rawSnap : filterSnapshotForUser(rawSnap, currentUser);

  saveCometSyncMeta({
    syncStatus: 'syncing',
    activeTenantKey: tenantScope.tenantKey,
    lastError: null,
  });

  try {
    const res = await executeCometGasRequest({
      action: 'save',
      tenantScope,
      forceOverwrite: Boolean(options?.forceOverwrite),
      data: snap,
    });

    // Em conflito de revisão (409), mescla dados remotos da própria conta com pendentes locais e regrava
    if (res.status === 'conflict' && res.serverData) {
      const filteredServer =
        currentUser.role === 'admin'
          ? res.serverData
          : filterSnapshotForUser(res.serverData, currentUser);
      hydrateCometDatabaseSnapshot(filteredServer, { mergeWithLocalPending: true });
      const rawMerged = buildCometDatabaseSnapshot();
      const mergedSnap =
        currentUser.role === 'admin' ? rawMerged : filterSnapshotForUser(rawMerged, currentUser);
      const retryRes = await executeCometGasRequest({
        action: 'save',
        tenantScope,
        forceOverwrite: true,
        data: mergedSnap,
      });
      const finalRev = Number(retryRes.revision) || Number(res.serverRevision || 0) + 1;
      saveOfflineQueue([]);
      if (tenantScope.role === 'admin') {
        saveGlobalGasConfig({
          spreadsheetUrl: retryRes.spreadsheetUrl || cfg.spreadsheetUrl,
          spreadsheetName: retryRes.spreadsheetName || cfg.spreadsheetName,
          spreadsheetId: retryRes.spreadsheetId || cfg.spreadsheetId,
        });
      }
      saveCometSyncMeta({
        syncStatus: 'synced',
        localDirty: false,
        activeTenantKey: tenantScope.tenantKey,
        remoteRevision: finalRev,
        lastSyncedAt: Date.now(),
        lastPushAt: Date.now(),
        lastHash: computeCollectionsHash(mergedSnap.collections),
        lastError: null,
        lastMessage: `Conflito resolvido e sincronizado (Revisão #${finalRev}).`,
      });
      return { ok: true, revision: finalRev, message: retryRes.message };
    }

    const nextRev = Number(res.revision) || tenantRev + 1;
    saveOfflineQueue([]);
    if (tenantScope.role === 'admin') {
      saveGlobalGasConfig({
        spreadsheetUrl: res.spreadsheetUrl || cfg.spreadsheetUrl,
        spreadsheetName: res.spreadsheetName || cfg.spreadsheetName,
        spreadsheetId: res.spreadsheetId || cfg.spreadsheetId,
      });
    }
    saveCometSyncMeta({
      syncStatus: 'synced',
      localDirty: false,
      activeTenantKey: tenantScope.tenantKey,
      remoteRevision: nextRev,
      lastSyncedAt: Date.now(),
      lastPushAt: Date.now(),
      lastHash: computeCollectionsHash(snap.collections),
      lastError: null,
      lastMessage: res.message || `Sincronizado na nuvem (Revisão #${nextRev}).`,
    });

    const localRes = await writeSnapshotToLocalFolder(
      { ...snap, revision: nextRev },
      {
        createCheckpoint: false,
        createSpreadsheetBackup: false,
        promptPermission: false,
        saveToServer: true,
        tenantScope,
      }
    );
    void mirrorSnapshotToIndexedDbVault({ ...snap, revision: nextRev });
    if (localRes.ok) {
      saveCometSyncMeta({ lastLocalBackupAt: Date.now() });
    }

    return { ok: true, revision: nextRev, message: res.message || 'Sincronizado.' };
  } catch (err: any) {
    const offline = typeof navigator !== 'undefined' && !navigator.onLine;
    saveCometSyncMeta({
      syncStatus: offline ? 'offline' : 'error',
      localDirty: true,
      lastError: err?.message || 'Falha ao enviar snapshot.',
      lastMessage: offline
        ? 'Offline: alterações mantidas na fila local.'
        : err?.message || 'Erro ao gravar na nuvem.',
    });
    return { ok: false, message: err?.message || 'Erro ao gravar na nuvem.' };
  }
}

export async function pullSnapshotFromCloud(options?: {
  nocache?: boolean;
  forceApply?: boolean;
}): Promise<{ ok: boolean; changed: boolean; empty?: boolean; message: string }> {
  if (isDemoSessionActive()) {
    return { ok: false, changed: false, message: 'Sessão Demo isolada: sincronização pausada.' };
  }
  const cfg = getGlobalGasConfig();
  if (!cfg.webappUrl || cfg.storageMode !== 'hybrid') {
    return { ok: false, changed: false, message: 'Modo nuvem não configurado.' };
  }

  const currentUser = getStoredCurrentUser();
  const tenantScope = resolveTenantScopeForUser(currentUser);
  if (!currentUser || !tenantScope) {
    return { ok: false, changed: false, message: 'Aguardando autenticação para carregar pasta isolada.' };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    saveCometSyncMeta({
      syncStatus: 'offline',
      lastMessage: 'Offline: usando base local armazenada.',
    });
    return { ok: false, changed: false, message: 'Offline.' };
  }

  const metaBefore = getCometSyncMeta();
  const queue = getOfflineQueue();

  // Se houver alterações offline pendentes, envia antes de puxar para não perder dados locais
  if ((metaBefore.localDirty || queue.length > 0) && !options?.forceApply) {
    const pushRes = await pushSnapshotToCloud();
    if (!pushRes.ok) {
      return { ok: false, changed: false, message: pushRes.message };
    }
  }

  saveCometSyncMeta({
    syncStatus: 'syncing',
    activeTenantKey: tenantScope.tenantKey,
    lastError: null,
  });

  try {
    const res = await executeCometGasRequest({
      action: 'get',
      tenantScope,
      nocache: Boolean(options?.nocache),
    });

    if (res.status === 'empty') {
      saveCometSyncMeta({
        syncStatus: 'idle',
        activeTenantKey: tenantScope.tenantKey,
        lastPullAt: Date.now(),
        lastMessage: 'Base isolada vazia na nuvem. Envie o snapshot inicial para criar pasta e planilha.',
      });
      return { ok: true, changed: false, empty: true, message: res.message };
    }

    const rawRemoteSnap = (res.data || res) as CometDatabaseSnapshot;
    if (!rawRemoteSnap || !rawRemoteSnap.collections) {
      saveCometSyncMeta({
        syncStatus: 'synced',
        activeTenantKey: tenantScope.tenantKey,
        lastPullAt: Date.now(),
        lastMessage: 'Leitura concluída sem alterações estruturais.',
      });
      return { ok: true, changed: false, message: 'Sem alterações.' };
    }

    const remoteSnap =
      currentUser.role === 'admin'
        ? rawRemoteSnap
        : filterSnapshotForUser(rawRemoteSnap, currentUser);

    const remoteRev = Number(remoteSnap.revision) || 0;
    const remoteHash = computeCollectionsHash(remoteSnap.collections);
    const currentMeta = getCometSyncMeta();
    const currentTenantRev = getTenantRevisionFromMeta(currentMeta, tenantScope.tenantKey);
    const tenantChanged = currentMeta.activeTenantKey !== tenantScope.tenantKey;

    const shouldApply =
      Boolean(options?.forceApply) ||
      tenantChanged ||
      remoteRev > currentTenantRev ||
      (remoteRev === 0 && remoteHash !== currentMeta.lastHash);

    let changed = false;
    if (shouldApply) {
      changed = hydrateCometDatabaseSnapshot(remoteSnap, {
        mergeWithLocalPending: false,
      });
      if (changed) {
        const localRes = await writeSnapshotToLocalFolder(remoteSnap, {
          createCheckpoint: false,
          createSpreadsheetBackup: false,
          promptPermission: false,
          saveToServer: true,
          tenantScope,
        });
        if (localRes.ok) {
          saveCometSyncMeta({ lastLocalBackupAt: Date.now() });
        }
      }
    }

    saveCometSyncMeta({
      syncStatus: 'synced',
      localDirty: false,
      activeTenantKey: tenantScope.tenantKey,
      remoteRevision: Math.max(remoteRev, currentTenantRev),
      lastSyncedAt: Date.now(),
      lastPullAt: Date.now(),
      lastError: null,
      lastMessage: changed
        ? `Atualizações recebidas da nuvem (Revisão #${remoteRev}).`
        : `Sincronizado (Revisão #${Math.max(remoteRev, currentTenantRev)}).`,
    });

    return {
      ok: true,
      changed,
      message: changed
        ? `Dados atualizados da nuvem (Revisão #${remoteRev}).`
        : 'Base local já está atualizada com a nuvem.',
    };
  } catch (err: any) {
    const offline = typeof navigator !== 'undefined' && !navigator.onLine;
    saveCometSyncMeta({
      syncStatus: offline ? 'offline' : 'error',
      lastError: err?.message || 'Falha na leitura.',
      lastMessage: offline
        ? 'Offline: operando com dados locais.'
        : err?.message || 'Erro ao reler banco remoto.',
    });
    return { ok: false, changed: false, message: err?.message || 'Erro ao reler nuvem.' };
  }
}

export async function syncBidirectionalNow(options?: {
  nocache?: boolean;
}): Promise<{ ok: boolean; message: string }> {
  if (syncInFlight) {
    return { ok: true, message: 'Sincronização já em andamento.' };
  }
  syncInFlight = true;
  try {
    const cfg = getGlobalGasConfig();
    if (!cfg.webappUrl || cfg.storageMode !== 'hybrid') {
      return { ok: false, message: 'Configure a URL do Apps Script primeiro.' };
    }
    const scope = getActiveTenantScope();
    if (!scope) {
      return { ok: false, message: 'Faça login para sincronizar sua conta.' };
    }
    const meta = getCometSyncMeta();
    const queue = getOfflineQueue();
    const tenantRev = getTenantRevisionFromMeta(meta, scope.tenantKey);

    if (meta.localDirty || queue.length > 0 || tenantRev === 0) {
      const pushRes = await pushSnapshotToCloud();
      if (!pushRes.ok) return pushRes;
    }

    const pullRes = await pullSnapshotFromCloud({ nocache: options?.nocache });
    return { ok: pullRes.ok, message: pullRes.message };
  } finally {
    syncInFlight = false;
  }
}

export async function listCloudCheckpoints(): Promise<CloudFileInfo[]> {
  const scope = getActiveTenantScope();
  const res = await executeCometGasRequest({
    action: 'list_files',
    ...(scope ? { tenantScope: scope } : {}),
  });
  return Array.isArray(res.files) ? res.files : [];
}

export async function createCloudCheckpoint(name?: string): Promise<string> {
  const currentUser = getStoredCurrentUser();
  const scope = resolveTenantScopeForUser(currentUser);
  const rawSnap = buildCometDatabaseSnapshot();
  const snap =
    currentUser && currentUser.role !== 'admin'
      ? filterSnapshotForUser(rawSnap, currentUser)
      : rawSnap;
  const res = await executeCometGasRequest({
    action: 'create_checkpoint',
    ...(scope ? { tenantScope: scope } : {}),
    name,
    data: snap,
  });
  return res.message || 'Checkpoint criado no Google Drive.';
}

export async function restoreCloudCheckpoint(fileName: string): Promise<string> {
  const currentUser = getStoredCurrentUser();
  const scope = resolveTenantScopeForUser(currentUser);
  const res = await executeCometGasRequest({
    action: 'set_as_root',
    ...(scope ? { tenantScope: scope } : {}),
    fileName,
  });
  if (res.data && res.data.collections) {
    const filtered =
      currentUser && currentUser.role !== 'admin'
        ? filterSnapshotForUser(res.data, currentUser)
        : res.data;
    hydrateCometDatabaseSnapshot(filtered, { mergeWithLocalPending: false });
    const rev = Number(res.revision || res.data.revision) || 1;
    saveOfflineQueue([]);
    saveCometSyncMeta({
      syncStatus: 'synced',
      localDirty: false,
      activeTenantKey: scope?.tenantKey || '_admin_master',
      remoteRevision: rev,
      lastSyncedAt: Date.now(),
      lastPullAt: Date.now(),
      lastError: null,
      lastMessage: `Checkpoint "${fileName}" restaurado (Revisão #${rev}).`,
    });
  }
  return res.message || 'Checkpoint restaurado com sucesso.';
}

export async function exportCloudSpreadsheetBackup(): Promise<string> {
  const currentUser = getStoredCurrentUser();
  const scope = resolveTenantScopeForUser(currentUser);
  const rawSnap = buildCometDatabaseSnapshot();
  const snap =
    currentUser && currentUser.role !== 'admin'
      ? filterSnapshotForUser(rawSnap, currentUser)
      : rawSnap;
  const res = await executeCometGasRequest({
    action: 'backup_spreadsheet',
    ...(scope ? { tenantScope: scope } : {}),
    data: snap,
  });
  return res.message || 'Backup da planilha criado na nuvem.';
}

export async function getCombinedLocalBackups(): Promise<LocalFolderCheckpointEntry[]> {
  const scope = getActiveTenantScope();
  const [browserEntries, serverEntries] = await Promise.all([
    listLocalFolderBackups(scope),
    listServerLocalBackups(scope),
  ]);
  return [...browserEntries, ...serverEntries].sort((a, b) => b.lastUpdated - a.lastUpdated);
}

// =========================================================================
// SALVAMENTO SIMULTÂNEO (INDEXEDDB + PASTA LOCAL/SERVIDOR/.XLS + NUVEM)
// =========================================================================

export async function flushSimultaneousSave(options?: {
  source?: string;
  summary?: string;
  immediateCloud?: boolean;
  createCheckpoint?: boolean;
  createSpreadsheetBackup?: boolean;
}): Promise<void> {
  if (isHydratingFromRemote || isDemoSessionActive()) return;

  const currentUser = getStoredCurrentUser();
  const tenantScope = resolveTenantScopeForUser(currentUser);
  const rawSnap = buildCometDatabaseSnapshot();
  const snap =
    currentUser && currentUser.role !== 'admin'
      ? filterSnapshotForUser(rawSnap, currentUser)
      : rawSnap;

  void mirrorSnapshotToIndexedDbVault(snap);

  const localRes = await writeSnapshotToLocalFolder(snap, {
    createCheckpoint: Boolean(options?.createCheckpoint),
    createSpreadsheetBackup: Boolean(options?.createSpreadsheetBackup),
    promptPermission: false,
    saveToServer: true,
    tenantScope,
  });
  if (localRes.ok) {
    saveCometSyncMeta({ lastLocalBackupAt: Date.now() });
  }

  const cfg = getGlobalGasConfig();
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (cfg.webappUrl && cfg.storageMode === 'hybrid' && cfg.autoSync && isOnline && tenantScope) {
    if (options?.immediateCloud) {
      if (debouncedPushHandle !== null) {
        window.clearTimeout(debouncedPushHandle);
        debouncedPushHandle = null;
      }
      await pushSnapshotToCloud();
    } else {
      if (debouncedPushHandle !== null) {
        window.clearTimeout(debouncedPushHandle);
      }
      debouncedPushHandle = window.setTimeout(() => {
        debouncedPushHandle = null;
        void pushSnapshotToCloud();
      }, 2500);
    }
  }
}

export function recordLocalMutation(source: string, summary: string) {
  if (isHydratingFromRemote || isDemoSessionActive()) return;

  const cfg = getGlobalGasConfig();
  const currentUser = getStoredCurrentUser();
  const tenantScope = resolveTenantScopeForUser(currentUser);
  const entry: OfflineMutationEntry = {
    id: `mut_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    source,
    summary,
  };

  const queue = [entry, ...getOfflineQueue()].slice(0, 200);
  saveOfflineQueue(queue);

  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  saveCometSyncMeta({
    localDirty: true,
    syncStatus:
      !cfg.webappUrl || cfg.storageMode !== 'hybrid'
        ? 'unconfigured'
        : isOnline
        ? 'queued'
        : 'offline',
    lastMessage: isOnline
      ? `Alteração salva localmente (${queue.length} pendente(s) na nuvem).`
      : `Offline: ${queue.length} alteração(ões) protegida(s) localmente.`,
  });

  // Espelha imediatamente no cofre IndexedDB
  const rawSnap = buildCometDatabaseSnapshot();
  const snap =
    currentUser && currentUser.role !== 'admin'
      ? filterSnapshotForUser(rawSnap, currentUser)
      : rawSnap;
  void mirrorSnapshotToIndexedDbVault(snap);

  // Grava em servidor/pasta local + Excel (.xls) com debounce curto de 350ms
  if (debouncedLocalSaveHandle !== null) {
    window.clearTimeout(debouncedLocalSaveHandle);
  }
  debouncedLocalSaveHandle = window.setTimeout(() => {
    debouncedLocalSaveHandle = null;
    const latestUser = getStoredCurrentUser();
    const latestScope = resolveTenantScopeForUser(latestUser);
    const latestRaw = buildCometDatabaseSnapshot();
    const latestSnap =
      latestUser && latestUser.role !== 'admin'
        ? filterSnapshotForUser(latestRaw, latestUser)
        : latestRaw;
    void writeSnapshotToLocalFolder(latestSnap, {
      createCheckpoint: false,
      createSpreadsheetBackup: false,
      promptPermission: false,
      saveToServer: true,
      tenantScope: latestScope,
    }).then((res) => {
      if (res.ok) {
        saveCometSyncMeta({ lastLocalBackupAt: Date.now() });
      }
    });
  }, 350);

  // Debounce push de 2.5 segundos quando online e modo híbrido ativo
  if (cfg.webappUrl && cfg.storageMode === 'hybrid' && cfg.autoSync && isOnline && tenantScope) {
    if (debouncedPushHandle !== null) {
      window.clearTimeout(debouncedPushHandle);
    }
    debouncedPushHandle = window.setTimeout(() => {
      debouncedPushHandle = null;
      void pushSnapshotToCloud();
    }, 2500);
  }
}

export function clearOfflineQueue() {
  saveOfflineQueue([]);
  saveCometSyncMeta({
    localDirty: false,
    syncStatus: getGlobalGasConfig().webappUrl ? 'idle' : 'unconfigured',
  });
}

function scheduleNextPollTimestamp(cfg: GasDatabaseConfig) {
  const interval = cfg.syncIntervalMs || DEFAULT_SYNC_INTERVAL_MS;
  saveCometSyncMeta({
    nextPollAt: cfg.webappUrl && cfg.storageMode === 'hybrid' && cfg.autoSync ? Date.now() + interval : null,
  });
}

async function runBackgroundPollCycle() {
  if (syncInFlight || isDemoSessionActive()) return;
  const cfg = getGlobalGasConfig();
  if (!cfg.webappUrl || cfg.storageMode !== 'hybrid' || !cfg.autoSync) {
    return;
  }
  const scope = getActiveTenantScope();
  if (!scope) {
    return;
  }

  scheduleNextPollTimestamp(cfg);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    saveCometSyncMeta({
      syncStatus: 'offline',
      lastMessage: 'Offline: fila local preservada para sincronização assim que voltar online.',
    });
    return;
  }

  syncInFlight = true;
  try {
    const meta = getCometSyncMeta();
    const queue = getOfflineQueue();
    if (meta.localDirty || queue.length > 0) {
      await pushSnapshotToCloud();
    }
    await pullSnapshotFromCloud({ nocache: false });
  } finally {
    syncInFlight = false;
  }
}

export async function triggerTenantSwitchSync() {
  if (isDemoSessionActive()) return;
  const scope = getActiveTenantScope();
  if (!scope) return;
  const cfg = getGlobalGasConfig();
  lastObservedTenantKey = scope.tenantKey;
  if (cfg.webappUrl && cfg.storageMode === 'hybrid' && navigator.onLine) {
    await pullSnapshotFromCloud({ nocache: true, forceApply: true });
  } else {
    emitSyncUpdated();
  }
}

function setupPollingTimer() {
  if (autoSyncIntervalHandle !== null) {
    window.clearInterval(autoSyncIntervalHandle);
    autoSyncIntervalHandle = null;
  }
  const cfg = getGlobalGasConfig();
  const interval = cfg.syncIntervalMs || DEFAULT_SYNC_INTERVAL_MS;
  scheduleNextPollTimestamp(cfg);

  autoSyncIntervalHandle = window.setInterval(() => {
    void runBackgroundPollCycle();
  }, interval);
}

export function startCometDatabaseAutoSync(): () => void {
  if (autoSyncStarted || typeof window === 'undefined') {
    return () => {};
  }
  autoSyncStarted = true;
  lastObservedTenantKey = getActiveTenantScope()?.tenantKey || null;

  const onAuthMutation = () => {
    const currentKey = getActiveTenantScope()?.tenantKey || null;
    if (currentKey && currentKey !== lastObservedTenantKey) {
      lastObservedTenantKey = currentKey;
      void triggerTenantSwitchSync();
      return;
    }
    recordLocalMutation('Avaliações & Empresas', 'Alteração em empresa ou relatório');
  };
  const onTestCompleted = (ev: Event) => {
    const detail = (ev as CustomEvent)?.detail;
    const label = detail?.test?.testTitle || detail?.test?.testType || 'Avaliação COMET';
    void flushSimultaneousSave({
      source: 'Teste Concluído',
      summary: `Resultado salvo: ${label}`,
      immediateCloud: true,
      createCheckpoint: false,
      createSpreadsheetBackup: true,
    });
  };
  const onUsersMutation = () => recordLocalMutation('Usuários', 'Cadastro, status ou senha atualizado');
  const onLicensingMutation = () => recordLocalMutation('Licenciamento & Planos', 'Regra, pacote, plano ou convite alterado');
  const onFinancialMutation = () => recordLocalMutation('Financeiro', 'Contrato ou fatura atualizada');
  const onSettingsMutation = () => recordLocalMutation('Configurações', 'Parâmetros da plataforma atualizados');

  const onOnline = () => {
    saveCometSyncMeta({
      isOnline: true,
      lastMessage: 'Conexão restabelecida! Sincronizando fila offline...',
    });
    void runBackgroundPollCycle();
  };

  const onOffline = () => {
    saveCometSyncMeta({
      isOnline: false,
      syncStatus: 'offline',
      lastMessage: 'Sem internet: salvamento local contínuo ativo.',
    });
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      void runBackgroundPollCycle();
    }
  };

  const onConfigUpdated = () => {
    setupPollingTimer();
    const cfg = getGlobalGasConfig();
    if (cfg.webappUrl && cfg.storageMode === 'hybrid' && cfg.autoSync) {
      void runBackgroundPollCycle();
    }
  };

  window.addEventListener(AUTH_STORE_EVENT, onAuthMutation);
  window.addEventListener(COMET_TEST_COMPLETED_EVENT, onTestCompleted as EventListener);
  window.addEventListener(USERS_ADMIN_EVENT, onUsersMutation);
  window.addEventListener(LICENSING_EVENT, onLicensingMutation);
  window.addEventListener(FINANCIAL_EVENT, onFinancialMutation);
  window.addEventListener(SETTINGS_EVENT, onSettingsMutation);
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener(GAS_CONFIG_EVENT, onConfigUpdated);

  setupPollingTimer();
  void recoverLocalDatabaseFromVaultAndServer();
  const bootTimer = window.setTimeout(() => {
    void runBackgroundPollCycle();
  }, 1500);

  return () => {
    autoSyncStarted = false;
    window.clearTimeout(bootTimer);
    if (autoSyncIntervalHandle !== null) {
      window.clearInterval(autoSyncIntervalHandle);
      autoSyncIntervalHandle = null;
    }
    if (debouncedPushHandle !== null) {
      window.clearTimeout(debouncedPushHandle);
      debouncedPushHandle = null;
    }
    if (debouncedLocalSaveHandle !== null) {
      window.clearTimeout(debouncedLocalSaveHandle);
      debouncedLocalSaveHandle = null;
    }
    window.removeEventListener(AUTH_STORE_EVENT, onAuthMutation);
    window.removeEventListener(COMET_TEST_COMPLETED_EVENT, onTestCompleted as EventListener);
    window.removeEventListener(USERS_ADMIN_EVENT, onUsersMutation);
    window.removeEventListener(LICENSING_EVENT, onLicensingMutation);
    window.removeEventListener(FINANCIAL_EVENT, onFinancialMutation);
    window.removeEventListener(SETTINGS_EVENT, onSettingsMutation);
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener(GAS_CONFIG_EVENT, onConfigUpdated);
  };
}
