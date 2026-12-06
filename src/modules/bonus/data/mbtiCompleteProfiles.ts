import {
  MBTI_COMPLETE_PROFILES_N,
  type MbtiCompleteProfile,
  type MbtiProfessionCategory,
} from './mbtiCompleteProfilesN';
import { MBTI_COMPLETE_PROFILES_S } from './mbtiCompleteProfilesS';

export type { MbtiCompleteProfile, MbtiProfessionCategory };

export const MBTI_COMPLETE_PROFILES: Record<string, MbtiCompleteProfile> = {
  ...MBTI_COMPLETE_PROFILES_N,
  ...MBTI_COMPLETE_PROFILES_S,
};

export function getMbtiCompleteProfile(typeCode?: string | null): MbtiCompleteProfile {
  const normalized = (typeCode || 'INFP').trim().toUpperCase();
  return MBTI_COMPLETE_PROFILES[normalized] || MBTI_COMPLETE_PROFILES.INFP;
}
