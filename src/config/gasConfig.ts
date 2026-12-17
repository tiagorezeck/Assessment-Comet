export type CometDatabaseMode = 'local' | 'hybrid';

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

const STORAGE_KEY_GAS_CONFIG = 'comet_gas_db_config_v1';
export const GAS_CONFIG_EVENT = 'comet_gas_config_updated';

export const DEFAULT_SYNC_INTERVAL_MS = 30000;

export const DEFAULT_GAS_CONFIG: GasDatabaseConfig = {
  webappUrl: '',
  apiToken: '',
  storageMode: 'local',
  autoSync: true,
  syncIntervalMs: DEFAULT_SYNC_INTERVAL_MS,
  autoLocalBackup: true,
  folderName: 'Assessment COMET/AppDatabase_Data',
};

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

export function getGlobalGasConfig(): GasDatabaseConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_GAS_CONFIG);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GasDatabaseConfig>;
      return {
        ...DEFAULT_GAS_CONFIG,
        ...parsed,
        webappUrl: normalizeGasUrl(parsed.webappUrl || ''),
        syncIntervalMs:
          Number(parsed.syncIntervalMs) >= 10000
            ? Number(parsed.syncIntervalMs)
            : DEFAULT_SYNC_INTERVAL_MS,
      };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_GAS_CONFIG };
}

export function saveGlobalGasConfig(
  patch: Partial<GasDatabaseConfig>
): GasDatabaseConfig {
  const current = getGlobalGasConfig();
  const nextUrl =
    patch.webappUrl !== undefined
      ? normalizeGasUrl(patch.webappUrl)
      : current.webappUrl;

  const updated: GasDatabaseConfig = {
    ...current,
    ...patch,
    webappUrl: nextUrl,
    storageMode:
      patch.storageMode !== undefined
        ? patch.storageMode
        : nextUrl
        ? current.storageMode === 'local' && patch.webappUrl
          ? 'hybrid'
          : current.storageMode
        : 'local',
    syncIntervalMs:
      Number(patch.syncIntervalMs || current.syncIntervalMs) >= 10000
        ? Number(patch.syncIntervalMs || current.syncIntervalMs)
        : DEFAULT_SYNC_INTERVAL_MS,
  };

  try {
    localStorage.setItem(STORAGE_KEY_GAS_CONFIG, JSON.stringify(updated));
  } catch {
    // ignore
  }

  try {
    window.dispatchEvent(new CustomEvent(GAS_CONFIG_EVENT, { detail: updated }));
  } catch {
    // ignore
  }

  return updated;
}
