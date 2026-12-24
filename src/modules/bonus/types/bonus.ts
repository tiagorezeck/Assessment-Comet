export type LibraryType = 'self_knowledge' | 'professional';

export type CategoryId =
  | '01_identidade'
  | '02_potencial'
  | '03_motivacao'
  | '04_cognicao'
  | '05_autoimagem'
  | '06_relacionamentos'
  | '07_profissional';

export type InstrumentStatus =
  | 'approved'
  | 'conditional_non_commercial'
  | 'pending_license'
  | 'pending_validation'
  | 'insufficient_material'
  | 'future_reference';

export type ChartType =
  | 'oejts_bipolar'
  | 'mbti40_profile'
  | 'via_ranking'
  | 'bis_bas_bars'
  | 'neuro_quadrant'
  | 'mean_zones'
  | 'locus_triad'
  | 'cope_clusters'
  | 'scale_gauge'
  | 'severity_bar'
  | 'dass_subscales'
  | 'pcl5_clusters'
  | 'phq4_dual'
  | 'count_threshold'
  | 'dons_ranking'
  | 'catalog_preview';

export interface MethodologicalDossier {
  fullName: string;
  originalAuthor: string;
  bibliographicReference: string;
  versionUsed: string;
  questionCount: number;
  evaluatedDimensions: string[];
  responseScale: string;
  scoringMethod: string;
  reverseItemsHandling: string;
  interpretationCriteria: string;
  reliabilityAndValidity: string;
  brazilianAdaptationStatus: string;
  usageRightsStatus: string;
  mandatoryAttribution?: string;
}

export interface OptionDefinition {
  value: number;
  label: string;
}

export interface QuestionDefinition {
  id: string;
  order: number;
  text: string;
  leftTrait?: string;
  rightTrait?: string;
  oejtsDimension?: 'EI' | 'SN' | 'FT' | 'JP';
  reverseScored?: boolean;
  optional?: boolean;
  isGate?: boolean;
  options?: OptionDefinition[];
  dimensionId?: string;
}

export interface BandDefinition {
  id: string;
  min: number;
  max: number;
  label: string;
  tone: 'neutral' | 'positive' | 'caution' | 'alert';
}

export interface DimensionDefinition {
  id: string;
  name: string;
  shortName: string;
  minScore: number;
  maxScore: number;
  questionIds: string[];
  multiplier?: number;
  bands?: BandDefinition[];
  description: string;
}

export interface ActiveQuestionnaireConfig {
  instructions: string;
  timeframe: string;
  defaultOptions: OptionDefinition[];
  questions: QuestionDefinition[];
  dimensions: DimensionDefinition[];
  scoringMode:
    | 'oejts12'
    | 'mbti40'
    | 'via24'
    | 'subscales'
    | 'sum'
    | 'mean100'
    | 'asrs6'
    | 'pc_ptsd_5'
    | 'pcl5'
    | 'dons_espirituais';
  missingPolicy: {
    strategy: 'require-complete' | 'prorate' | 'ignore';
    minAnswered?: number;
  };
  sentinelItem?: {
    questionId: string;
    minValue: number;
    warningTitle: string;
    warningBody: string;
  };
  overallBands?: BandDefinition[];
}

export interface InstrumentCatalogEntry {
  id: string;
  code: string;
  title: string;
  shortDescription: string;
  purpose: string;
  targetAudience: string;
  library: LibraryType;
  category: CategoryId;
  categoryLabel: string;
  status: InstrumentStatus;
  statusLabel: string;
  statusReason: string;
  sourceRepository: string;
  estimatedMinutes: number;
  chartType: ChartType;
  chartTitle: string;
  chartDescription: string;
  professionalWarnings?: string[];
  referralGuidance?: string;
  dossier: MethodologicalDossier;
  activeConfig?: ActiveQuestionnaireConfig;
  /** Links catalog card directly to an existing native COMET test (no duplication) */
  cometNativeTestId?: string;
  cometNativeLabel?: string;
  subGroupLabel?: string;
  /** Controls whether this standalone instrument appears directly in Bonus Hub (vs. only inside a unified battery or Core phase) */
  visibleInBonus?: boolean;
  /** Marks instruments promoted to the 25 Core tests */
  isCorePromoted?: boolean;
}

export type ViaVirtueId =
  | 'wisdom'
  | 'courage'
  | 'humanity'
  | 'justice'
  | 'temperance'
  | 'transcendence';

export interface ComputedViaVirtueSummary {
  virtueId: ViaVirtueId;
  name: string;
  shortName: string;
  description: string;
  accentHex: string;
  strengthCount: number;
  meanScore: number;
  meanPercentage: number;
  rank: number;
  topStrengthCount: number;
  roleLabel:
    | 'Virtude Dominante'
    | 'Virtude Secundária'
    | 'Eixo Intermediário'
    | 'Menor Ativação';
  strengthIds: string[];
}

export interface ViaProfileBalanceSummary {
  dominantVirtue: ComputedViaVirtueSummary;
  secondaryVirtue: ComputedViaVirtueSummary;
  lowestVirtue: ComputedViaVirtueSummary;
  spreadPct: number;
  spreadScale: number;
  balanceClassification:
    | 'Equilíbrio Amplo'
    | 'Diferenciação Moderada'
    | 'Foco Acentuado';
  top5VirtueDistribution: string;
  synergyPairs: Array<{
    title: string;
    virtuesLabel: string;
    explanation: string;
  }>;
}

export interface ComputedDimensionScore {
  dimensionId: string;
  name: string;
  shortName: string;
  rawScore: number;
  score: number;
  minScore: number;
  maxScore: number;
  percentage: number;
  bandLabel?: string;
  bandTone?: 'neutral' | 'positive' | 'caution' | 'alert';
  extra?: {
    leftPole?: string;
    rightPole?: string;
    leftPct?: number;
    rightPct?: number;
    clarity?: 'Clara' | 'Moderada' | 'Equilibrada';
    clusterPositiveCount?: number;
    rank?: number;
    virtueId?: ViaVirtueId;
    virtueName?: string;
  };
}

export interface PracticalContextItem {
  domain:
    | 'Vida pessoal'
    | 'Relacionamentos'
    | 'Trabalho'
    | 'Tomada de decisões'
    | 'Aprendizagem'
    | 'Forma de lidar com desafios'
    | 'No trabalho e na carreira'
    | 'Nos relacionamentos afetivos'
    | 'Vida social e amizades'
    | 'Vida emocional'
    | 'Como você decide'
    | 'Sob pressão e estresse'
    | 'Caminhos de desenvolvimento';
  text: string;
}

export interface DomainBreakdownItem {
  label: string;
  scoreLabel: string;
  interpretation: string;
  tone?: 'neutral' | 'positive' | 'caution' | 'alert';
}

export interface HighlightedResponseItem {
  order: number;
  questionText: string;
  answerLabel: string;
  value: number;
  note?: string;
}

export interface MethodologyCutoffBand {
  range: string;
  label: string;
  meaning: string;
  action: string;
  tone: 'neutral' | 'positive' | 'caution' | 'alert';
  isCurrent?: boolean;
}

export interface MethodologyReferenceBlock {
  primaryAuthor: string;
  construct: string;
  timeframe: string;
  scoringRule: string;
  limitationsNote: string;
  clinicalAction: string;
  cutoffBands: MethodologyCutoffBand[];
}

export interface PersonalizedReport8Sections {
  headlineResult: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  whatItMeans: string;
  respondentExplanation?: string;
  domainBreakdown?: DomainBreakdownItem[];
  highlightedItems?: HighlightedResponseItem[];
  methodologyReference?: MethodologyReferenceBlock;
  mainCharacteristics: string[];
  strengths: string[];
  attentionPoints: string[];
  practicalAppearances: PracticalContextItem[];
  howToDevelop: string[];
  finalSummary: string;
  sentinelAlerts: Array<{
    title: string;
    message: string;
  }>;
  professionalDisclaimer?: string;
  referralNote?: string;
  methodologyFooter: string;
}

export interface BonusBlockBatterySpec {
  id: string;
  title: string;
  subtitle: string;
  category: CategoryId;
  instrumentIds: string[];
  description: string;
  estimatedMinutes: number;
  totalItems: number;
  crossBenefit: string;
  requiresProfessional: boolean;
}

export interface CrossMethodAxisComparison {
  label: string;
  methodALabel: string;
  methodAValue: string;
  methodAPercent: number;
  methodBLabel: string;
  methodBValue: string;
  methodBPercent: number;
  agreementStatus: 'convergent' | 'complementary' | 'divergent';
}

export interface CrossMethodInsightCard {
  id: string;
  clusterTitle: string;
  subtitle: string;
  instrumentIds: string[];
  convergenceLevel: 'alta' | 'moderada' | 'divergente';
  convergenceLabel: string;
  summary: string;
  findings: string[];
  axisComparisons?: CrossMethodAxisComparison[];
  practicalTakeaway: string;
}

export interface BonusAssessmentResult {
  sessionId: string;
  instrumentId: string;
  cometTestId: string;
  instrumentCode: string;
  instrumentTitle: string;
  library: LibraryType;
  category: CategoryId;
  categoryLabel: string;
  chartType: ChartType;
  participantName: string;
  professionalContext?: {
    professionalName: string;
    registryId: string;
    institution?: string;
  };
  completedAt: string;
  answers: Record<string, number>;
  overallScore?: number;
  overallLabel?: string;
  oejtsType?: string;
  oejtsConsistencyNote?: string;
  dimensions: ComputedDimensionScore[];
  viaVirtues?: ComputedViaVirtueSummary[];
  report: PersonalizedReport8Sections;
  isSimulatedExample?: boolean;
  blockBatteryMeta?: {
    batteryId: string;
    batteryTitle: string;
    blockOrder: number;
    totalBlocks: number;
    peerInstrumentIds: string[];
  };
}

export interface ProfessionalAccessState {
  unlocked: boolean;
  professionalName: string;
  registryType: 'CRP' | 'CRM' | 'COREN' | 'CREFITO' | 'PESQUISA' | 'OUTRO';
  registryNumber: string;
  institution: string;
  acceptedTermsAt: string | null;
}

export function toCometBonusTestId(instrumentId: string): string {
  const parts = instrumentId.split(':');
  const slug = parts[1] || instrumentId.replace(/[^a-z0-9_]/gi, '_');
  return `bonus_${slug}`;
}
