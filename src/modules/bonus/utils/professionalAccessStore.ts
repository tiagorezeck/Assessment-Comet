import { ProfessionalAccessState } from '../types/bonus';
import { memoryStore } from '../../database/memoryCloudStore';

const STORAGE_PREFIX = 'comet_bonus_prof_access_v1';
export const PROFESSIONAL_ACCESS_EVENT = 'comet_bonus_prof_access_change';

const DEFAULT_STATE: ProfessionalAccessState = {
  unlocked: false,
  professionalName: '',
  registryType: 'CRP',
  registryNumber: '',
  institution: '',
  acceptedTermsAt: null,
};

function getKey(userId?: string): string {
  return `${STORAGE_PREFIX}_${userId || 'anon'}`;
}

export function getProfessionalAccessState(userId?: string): ProfessionalAccessState {
  try {
    const raw = memoryStore.getItem(getKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_STATE, ...parsed };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_STATE };
}

export function saveProfessionalAccessState(
  userId: string | undefined,
  next: ProfessionalAccessState
): ProfessionalAccessState {
  try {
    memoryStore.setItem(getKey(userId), JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PROFESSIONAL_ACCESS_EVENT));
  } catch {
    // ignore
  }
  return next;
}

export function clearProfessionalAccessState(userId?: string): ProfessionalAccessState {
  try {
    memoryStore.removeItem(getKey(userId));
    window.dispatchEvent(new CustomEvent(PROFESSIONAL_ACCESS_EVENT));
  } catch {
    // ignore
  }
  return { ...DEFAULT_STATE };
}
