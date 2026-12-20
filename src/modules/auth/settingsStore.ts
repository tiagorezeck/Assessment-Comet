import { PlatformSettings } from '../../types/auth';
import { memoryStore } from '../database/memoryCloudStore';

const STORAGE_KEY_SETTINGS = 'comet_platform_settings_v1';
export const SETTINGS_EVENT = 'comet_settings_change';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformName: 'Assessment COMET',
  supportEmail: 'suporte@institutocomet.com.br',
  supportWhatsapp: '(11) 99999-0000',
  inviteBaseUrl: '',
  requireIndividualRegistrationOnLinks: true,
  allowOpenLeadRegistration: true,
  requireWhatsappOnSignup: false,
  defaultSessionMinutes: 35,
  graceDaysOverdue: 5,
  lateFeePercent: 2,
  contractPrefix: 'CT-2026',
  billingCopyEmail: 'financeiro@institutocomet.com.br',
};

function emitSettingsChange() {
  try {
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT));
  } catch {
    // ignore
  }
}

export function getPlatformSettings(): PlatformSettings {
  try {
    const raw = memoryStore.getItem(STORAGE_KEY_SETTINGS);
    if (raw) {
      return { ...DEFAULT_PLATFORM_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_PLATFORM_SETTINGS;
}

export function savePlatformSettings(next: PlatformSettings): PlatformSettings {
  try {
    memoryStore.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(next));
  } catch {
    // ignore
  }
  emitSettingsChange();
  return next;
}

export function resetPlatformSettings(): PlatformSettings {
  return savePlatformSettings(DEFAULT_PLATFORM_SETTINGS);
}
