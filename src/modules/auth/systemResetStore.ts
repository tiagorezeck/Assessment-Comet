import { AUTH_STORE_EVENT, DEMO_USERS } from './authStore';
import { FINANCIAL_EVENT } from './financialStore';
import { LICENSING_EVENT } from './licensingStore';
import { SETTINGS_EVENT } from './settingsStore';
import { USERS_ADMIN_EVENT } from './userAdminStore';
import { ManagedUserRecord } from '../../types/auth';
import { COMET_DB_SYNC_EVENT, pushSnapshotToCloud } from '../database/cometDatabaseEngine';
import { getGlobalGasConfig } from '../../config/gasConfig';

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

const DRAFT_KEY_PREFIXES = [
  'comet_assessment_blocks_',
  'comet_bonus_professional_access',
];

export interface SystemResetResult {
  clearedAt: string;
  cloudSynced: boolean;
  cloudMessage?: string;
}

export async function resetSystemKeepPlansAndAdmin(options?: {
  syncCloudIfConnected?: boolean;
}): Promise<SystemResetResult> {
  // 1. Limpar coleções operacionais (empresas, testes, contratos, faturas, links, fila offline)
  OPERATIONAL_KEYS_EMPTY_ARRAY.forEach((key) => {
    try {
      localStorage.setItem(key, JSON.stringify([]));
    } catch {
      // ignore
    }
  });

  OPERATIONAL_KEYS_EMPTY_OBJECT.forEach((key) => {
    try {
      localStorage.setItem(key, JSON.stringify({}));
    } catch {
      // ignore
    }
  });

  // 2. Preservar apenas contas Admin Master em comet_managed_users_v1
  try {
    const rawUsers = localStorage.getItem('comet_managed_users_v1');
    let admins: ManagedUserRecord[] = [];
    if (rawUsers) {
      const parsed = JSON.parse(rawUsers) as ManagedUserRecord[];
      if (Array.isArray(parsed)) {
        admins = parsed.filter((u) => u.role === 'admin');
      }
    }
    if (admins.length === 0) {
      admins = [
        {
          id: DEMO_USERS.admin.id,
          name: DEMO_USERS.admin.name,
          username: DEMO_USERS.admin.username || 'Admin',
          email: DEMO_USERS.admin.email,
          role: 'admin',
          status: 'active',
          password: 'admin123',
          profissao: 'Administrador Master',
          createdAt: new Date().toISOString(),
          notes: 'Conta principal de governança da plataforma.',
        },
      ];
    }
    localStorage.setItem('comet_managed_users_v1', JSON.stringify(admins));
  } catch {
    // ignore
  }

  // 3. Limpar rascunhos de avaliações e registros profissionais temporários
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && DRAFT_KEY_PREFIXES.some((prefix) => k.startsWith(prefix))) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }

  // Note: Mantém intactos:
  // - comet_lead_packages_v4 (planos pessoais)
  // - comet_company_plans_v4 (planos empresariais)
  // - comet_test_release_rules_v1 (regras de testes)
  // - comet_platform_settings_v1 (configurações gerais)
  // - comet_gas_db_config_v1 (configuração do banco)
  // - Admin Master logado

  // Emitir atualização para toda a interface
  const events = [
    AUTH_STORE_EVENT,
    LICENSING_EVENT,
    USERS_ADMIN_EVENT,
    FINANCIAL_EVENT,
    SETTINGS_EVENT,
    COMET_DB_SYNC_EVENT,
  ];
  events.forEach((evt) => {
    try {
      window.dispatchEvent(new CustomEvent(evt));
    } catch {
      // ignore
    }
  });

  let cloudSynced = false;
  let cloudMessage: string | undefined;
  const gasCfg = getGlobalGasConfig();
  if (
    options?.syncCloudIfConnected !== false &&
    gasCfg.webappUrl &&
    gasCfg.storageMode === 'hybrid' &&
    typeof navigator !== 'undefined' &&
    navigator.onLine
  ) {
    const res = await pushSnapshotToCloud({ forceOverwrite: true });
    cloudSynced = res.ok;
    cloudMessage = res.message;
  }

  return {
    clearedAt: new Date().toISOString(),
    cloudSynced,
    cloudMessage,
  };
}
