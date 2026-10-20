import { DiscStyle } from '../../types/disc';

export type TalentId =
  | 'T1'
  | 'T2'
  | 'T3'
  | 'T4'
  | 'T5'
  | 'T6'
  | 'T7'
  | 'T8'
  | 'T9'
  | 'T10'
  | 'T11'
  | 'T12';

export type StrengthsDomainId =
  | 'EXECUTING'
  | 'INFLUENCING'
  | 'RELATIONSHIP_BUILDING'
  | 'STRATEGIC_THINKING';

export type TalentTier = 'dominant' | 'supporting' | 'managing';

export interface TalentMeta {
  id: TalentId;
  name: string;
  domain: StrengthsDomainId;
  icon: string;
  shortDesc: string;
  fullDesc: string;
  actionTip: string;
  leadershipContribution: string;
}

export interface DomainMeta {
  id: StrengthsDomainId;
  label: string;
  color: string;
  gradient: [string, string];
  icon: string;
  description: string;
  executiveFocus: string;
}

export interface TalentScore {
  id: TalentId;
  name: string;
  domain: StrengthsDomainId;
  score: number; // Percentil PR (0 - 99)
  rawScore: number;
  rank: number; // 1 to 12
  tier: TalentTier;
  icon: string;
  description: string;
  actionTip: string;
  comparisonText: string;
}

export interface DomainScore {
  id: StrengthsDomainId;
  label: string;
  avgScore: number;
  color: string;
  icon: string;
  topTalent: {
    id: TalentId;
    name: string;
    score: number;
  };
  dominantCount: number;
  talents: TalentScore[];
  description: string;
  executiveFocus: string;
}

export interface StrengthsDiagnosis {
  dominantCount: number;
  supportingCount: number;
  managingCount: number;
  dominantTrend: string;
  supportingTrend: string;
  managingTrend: string;
  primaryDomain: StrengthsDomainId;
  executiveSummary: string;
}

export interface StrengthsResult {
  talents: TalentScore[];
  domains: Record<StrengthsDomainId, DomainScore>;
  diagnosis: StrengthsDiagnosis;
}

export interface StrengthsStatement {
  id: string;
  text: string;
  talentId: TalentId;
  domain: StrengthsDomainId;
  discStyle: DiscStyle;
}

export interface StrengthsBlock {
  id: string;
  blockNumber: number;
  title?: string;
  statements: StrengthsStatement[];
}

export interface StrengthsBlockAnswer {
  most: TalentId | null;
  least: TalentId | null;
  mostStatementId?: string | null;
  leastStatementId?: string | null;
}
