import { AUTH_STORE_EVENT } from './authStore';
import { FINANCIAL_EVENT } from './financialStore';
import { LICENSING_EVENT } from './licensingStore';
import { SETTINGS_EVENT } from './settingsStore';
import { USERS_ADMIN_EVENT } from './userAdminStore';
import { apiFetch, bootstrapFromCloud, memoryStore } from '../database/memoryCloudStore';
import { COMET_DB_SYNC_EVENT } from '../database/cometDatabaseEngine';

const OPERATIONAL_KEYS_EMPTY_ARRAY = [
  'disc_companies_data',
  'disc_completed_tests',
  'comet_financial_contracts_v1',
  'comet_financial_invoices_v1',
  'comet_invite_links_v1',
  'comet_db_offline_queue_v1',
];

const OPERATIONAL_KEYS_EMPTY_OBJECT = [
  'comet_company_ledgers_v1',
  'comet_user_entitlements_v1',
];

export interface SystemResetResult {
  clearedAt: string;
  cloudSynced: boolean;
  cloudMessage?: string;
}

/**
 * Zera coleções operacionais na nuvem real (Drive/Sheets ou memória do servidor),
 * preservando credenciais de Administrador Master e sem usar senhas fixas ou localStorage.
 */
export async function resetSystemKeepPlansAndAdmin(options?: {
  syncCloudIfConnected?: boolean;
}): Promise<SystemResetResult> {
  OPERATIONAL_KEYS_EMPTY_ARRAY.forEach((key) => {
    memoryStore.setItem(key, JSON.stringify([]), { skipCloudSync: true });
  });
  OPERATIONAL_KEYS_EMPTY_OBJECT.forEach((key) => {
    memoryStore.setItem(key, JSON.stringify({}), { skipCloudSync: true });
  });

  let cloudSynced = false;
  let cloudMessage: string | undefined;

  if (options?.syncCloudIfConnected !== false) {
    try {
      const res = await apiFetch('/api/data/reset-real', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      cloudSynced = res.ok;
      cloudMessage = data?.message || data?.error;
      if (res.ok) {
        await bootstrapFromCloud();
      }
    } catch (err: any) {
      cloudMessage = err?.message || 'Erro ao zerar base no servidor.';
    }
  }

  [
    AUTH_STORE_EVENT,
    LICENSING_EVENT,
    USERS_ADMIN_EVENT,
    FINANCIAL_EVENT,
    SETTINGS_EVENT,
    COMET_DB_SYNC_EVENT,
  ].forEach((evt) => {
    try {
      window.dispatchEvent(new CustomEvent(evt));
    } catch {
      // ignore
    }
  });

  return {
    clearedAt: new Date().toISOString(),
    cloudSynced,
    cloudMessage,
  };
}
