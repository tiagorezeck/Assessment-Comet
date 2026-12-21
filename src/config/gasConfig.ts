import { getCloudMetaSnapshot } from '../modules/database/memoryCloudStore';

export type CometDatabaseMode = 'local' | 'hybrid' | 'cloud';

export interface GasDatabaseConfig {
  webappUrl: string;
  apiToken: string;
  storageMode: CometDatabaseMode;
  autoSync: boolean;
  syncIntervalMs: number;
  autoLocalBackup: boolean;
  folderName: string;
  spreadsheetUrl?: string;
  spreadsheetId?: string;
  spreadsheetName?: string;
}

export const GAS_CONFIG_EVENT = 'comet_gas_config_updated';
export const DEFAULT_SYNC_INTERVAL_MS = 10000;

export const DEFAULT_GAS_CONFIG: GasDatabaseConfig = {
  webappUrl: '',
  apiToken: '',
  storageMode: 'cloud',
  autoSync: true,
  syncIntervalMs: DEFAULT_SYNC_INTERVAL_MS,
  autoLocalBackup: false,
  folderName: 'Assessment COMET/_Admin_Master',
};

let serverManagedMeta: Partial<GasDatabaseConfig> = {};

export function normalizeGasUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let cleaned = String(rawUrl).trim();
  cleaned = cleaned.replace(/\/u\/\d+\//g, '/');
  cleaned = cleaned.replace(/\/dev(\?.*)?$/i, '/exec$1');
  if (cleaned.includes('?')) {
    cleaned = cleaned.split('?')[0];
  }
  return cleaned;
}

/**
 * Credenciais do Google Apps Script ficam exclusivamente no servidor (process.env).
 * O navegador nunca armazena URL secreta ou API token em localStorage.
 */
export function getGlobalGasConfig(): GasDatabaseConfig {
  const cloud = getCloudMetaSnapshot();
  const isGas = cloud.storageBackend === 'gas';
  return {
    ...DEFAULT_GAS_CONFIG,
    ...serverManagedMeta,
    webappUrl: isGas ? 'server://GAS_WEBAPP_URL' : '',
    apiToken: '',
    storageMode: 'cloud',
    autoSync: true,
    autoLocalBackup: false,
  };
}

export function saveGlobalGasConfig(
  patch: Partial<GasDatabaseConfig>
): GasDatabaseConfig {
  serverManagedMeta = {
    ...serverManagedMeta,
    autoSync: patch.autoSync ?? serverManagedMeta.autoSync,
    syncIntervalMs: patch.syncIntervalMs ?? serverManagedMeta.syncIntervalMs,
    spreadsheetUrl: patch.spreadsheetUrl ?? serverManagedMeta.spreadsheetUrl,
    spreadsheetId: patch.spreadsheetId ?? serverManagedMeta.spreadsheetId,
    spreadsheetName: patch.spreadsheetName ?? serverManagedMeta.spreadsheetName,
    folderName: patch.folderName ?? serverManagedMeta.folderName,
  };
  const updated = getGlobalGasConfig();
  try {
    window.dispatchEvent(new CustomEvent(GAS_CONFIG_EVENT, { detail: updated }));
  } catch {
    // ignore
  }
  return updated;
}
