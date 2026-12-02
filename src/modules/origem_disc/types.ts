import { DiscStyle, Scores } from '../../types/disc';

export type DiscFactor = DiscStyle; // 'D' | 'I' | 'S' | 'C'

export type GuardianPrimaryChoice =
  | 'pai'
  | 'mae'
  | 'ambos'
  | 'nenhum'
  | 'nao_lembro';

export interface CustomGuardian {
  id: string;
  label: string;
  relation: string;
}

export interface BlockAAlternativeSelection {
  primary: GuardianPrimaryChoice;
  /** IDs opcionais de outros responsáveis cadastrados que também apresentaram esse comportamento */
  otherGuardianIds: string[];
}

export interface BlockASituationAnswer {
  /** Mapeado por fator ('D' | 'I' | 'S' | 'C') da alternativa */
  byFactor: Partial<Record<DiscFactor, BlockAAlternativeSelection>>;
}

export type BlockBAnswerValue = DiscFactor | 'nao_lembro';

export interface BlockDAnswerValue {
  selectedOptionIds: string[];
  note?: string;
}

export interface OrigemDiscAnswers {
  blockA: Record<string, BlockASituationAnswer>;
  blockB: Record<string, BlockBAnswerValue>;
  blockC: Record<string, DiscFactor>;
  blockD: Record<string, BlockDAnswerValue>;
}

export type EvidenceLevel =
  | 'elevada'
  | 'moderada'
  | 'limitada'
  | 'insuficiente';

export interface RetrievedDiscSummary {
  recordId: string;
  completedAt: string;
  participantId: string;
  participantName: string;
  primaryStyle: DiscFactor;
  blendKey: string;
  scores: Scores;
  natural: Scores;
  adapted: Scores;
  current: Scores;
}

export interface FactorMetrics {
  factor: DiscFactor;
  count: number;
  validTotal: number;
  percentage: number;
}

export interface GuardianFactorSummary {
  guardianId: string;
  label: string;
  relation: string;
  totalRecognized: number;
  totalValidOpportunities: number;
  factors: Record<DiscFactor, FactorMetrics>;
  topFactors: DiscFactor[];
  lowestFactors: DiscFactor[];
  exampleContexts: Array<{ factor: DiscFactor; contextLabel: string }>;
}

export interface SharedReferenceSummary {
  ambosCounts: Record<DiscFactor, number>;
  onlyPaiCounts: Record<DiscFactor, number>;
  onlyMaeCounts: Record<DiscFactor, number>;
  nenhumCounts: Record<DiscFactor, number>;
  naoLembroCounts: Record<DiscFactor, number>;
  otherOnlyCounts: Record<DiscFactor, number>;
  validCounts: Record<DiscFactor, number>;
  totalAlternatives: number; // 48
  totalValidAlternatives: number;
  totalAmbos: number;
  totalOnlyPai: number;
  totalOnlyMae: number;
  totalNenhum: number;
  totalNaoLembro: number;
}

export interface BlockDistributionSummary {
  totalQuestions: number;
  validCount: number;
  naoLembroCount: number;
  counts: Record<DiscFactor, number>;
  percentages: Record<DiscFactor, number>;
  dominantFactor: DiscFactor | null;
  secondaryFactor: DiscFactor | null;
}

export interface FactorConvergenceItem {
  factor: DiscFactor;
  familyMaxPct: number;
  paiPct: number;
  maePct: number;
  ambosPct: number;
  dominantSourceLabel: string;
  blockBPct: number;
  blockCPct: number;
  discNatural: number;
  discAdapted: number;
  consciousSupportCount: number;
  convergenceScore: number; // 0..100 indicador exploratório interno
  isMirroringCandidate: boolean;
}

export interface FactorOppositionItem {
  factor: DiscFactor;
  familyMaxPct: number;
  dominantFamilySource: string;
  blockCPct: number;
  discNatural: number;
  discAdapted: number;
  simpleDifferenceGap: number; // diferença entre referência familiar e perfil atual/DISC
  consciousRejectionCount: number; // apoio em D02 / D04
  historicalTensionCount: number; // reação no Bloco B que sugere tensão/contraponto
  classification: 'oposicao_sustentada' | 'diferenciacao_simples' | 'sem_divergencia';
  oppositionScore: number; // 0..100 indicador exploratório interno
}

export interface AdaptationStrategyScore {
  id: string;
  label: string;
  description: string;
  historicalIntensity: number; // 0..100
  currentIntensity: number; // 0..100
  temporalStatus: 'historica' | 'atual' | 'persistente' | 'nao_evidenciada';
  evidenceNote: string;
  /** Fatores relacionados apenas quando houver sustentação nas respostas */
  relatedFactors: DiscFactor[];
}

export interface IndicatorAssessment<TDetails = unknown> {
  level: EvidenceLevel;
  /** Indicador exploratório interno (0-100), não é escala psicométrica validada e não soma 100% entre indicadores */
  exploratoryScore: number;
  summary: string;
  highlights: string[];
  details: TDetails;
}

export interface OrigemDiscDynamicTexts {
  sec1IntroNote: string;
  sec2ComparativeAnalysis: string;
  sec3PaiAnalysis: string;
  sec3MaeAnalysis: string;
  sec3SharedAnalysis: string;
  sec3OthersAnalysis: string | null;
  sec4HistoricalAnalysis: string;
  sec5CurrentVsDiscAnalysis: string;
  sec6MirroringNarrative: string;
  sec7OppositionNarrative: string;
  sec8AdaptationNarrative: string;
  sec9IntegratedSynthesis: string;
  sec10WhatObserved: string;
  sec10WhatDeveloped: string;
  sec10WhatAppearsToday: string;
  sec10ReflectiveQuestions: string[];
}

export interface OrigemDiscResult {
  id: string;
  instrumentVersion: string;
  participantId: string;
  participantName: string;
  participantEmail?: string;
  completedAt: string;
  periodAnalyzed: string;
  discSnapshot: RetrievedDiscSummary;
  customGuardians: CustomGuardian[];
  answers: OrigemDiscAnswers;

  // Análises separadas por bloco (sem misturar escalas)
  paiSummary: GuardianFactorSummary;
  maeSummary: GuardianFactorSummary;
  otherGuardianSummaries: GuardianFactorSummary[];
  sharedReferences: SharedReferenceSummary;
  historicalReactions: BlockDistributionSummary;
  currentBehavior: BlockDistributionSummary;

  // Cinco lentes exploratórias independentes (não somam 100%)
  espelhamento: IndicatorAssessment<{
    byFactor: FactorConvergenceItem[];
    matchedFactors: DiscFactor[];
  }>;
  contrariedade: IndicatorAssessment<{
    byFactor: FactorOppositionItem[];
    sustainedOppositionFactors: DiscFactor[];
    simpleDifferentiationFactors: DiscFactor[];
  }>;
  adaptacao: IndicatorAssessment<{
    strategies: AdaptationStrategyScore[];
    primaryStrategies: string[];
    discAdaptiveEffortDelta: number;
  }>;
  influenciaCombinada: {
    level: EvidenceLevel;
    summary: string;
    sharedFactors: DiscFactor[];
    complementaryPairs: string[];
  };
  diferenciacaoIndividual: {
    level: EvidenceLevel;
    summary: string;
    autonomousFactors: DiscFactor[];
  };

  // Textos dinâmicos personalizados (Sec 1 a Sec 10)
  texts: OrigemDiscDynamicTexts;

  // Metadados transparentes de suficiência dos dados
  sufficiency: {
    blockAValidRatio: number; // 0..1
    blockBValidCount: number; // 0..8
    blockCValidCount: number; // 0..8
    blockDCompletedCount: number; // 0..4
    hasSufficientHistory: boolean;
    warnings: string[];
  };
}

export interface OrigemDiscDraft {
  userId: string;
  discRecordId: string;
  currentQuestionIndex: number; // 0..31
  customGuardians: CustomGuardian[];
  answers: OrigemDiscAnswers;
  updatedAt: string;
}
