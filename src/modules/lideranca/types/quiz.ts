export type QuizFormat = 'likert' | 'scenario' | 'binary';

export type ScaleOption = {
  value: number;
  label: string;
  shortLabel?: string;
};

export type LikertQuestion = {
  id: number;
  text: string;
  reverse?: boolean;
};

export type ScenarioOption = {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
  style: 'S1' | 'S2' | 'S3' | 'S4';
};

export type ScenarioItem = {
  id: number;
  title: string;
  description: string;
  options: ScenarioOption[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  correctStyle: 'S1' | 'S2' | 'S3' | 'S4';
  explanation: string;
};

export type BinaryCategory = {
  key: string;
  label: string;
  behaviors: {
    id: number;
    text: string;
  }[];
};

export type ScoreRangeRule = {
  min: number;
  max: number;
  label: string;
  tone: 'high' | 'moderate-high' | 'moderate' | 'moderate-low' | 'low';
  description?: string;
};

export type DimensionDefinition = {
  key: string;
  label: string;
  shortLabel?: string;
  items: number[];
  reverseItems?: number[];
  minScore: number;
  maxScore: number;
  maxScaleValue?: number;
  description: string;
  highInterpretation?: string;
  lowInterpretation?: string;
  color: string;
};

export type ChartType =
  | 'radar'
  | 'bar'
  | 'horizontal-bar'
  | 'quadrant'
  | 'gauge'
  | 'slii-matrix'
  | 'kelley-matrix'
  | 'stacked-bar';

export interface QuizDefinition {
  id: string;
  number: number;
  chapter: number;
  title: string;
  shortTitle: string;
  methodologyNote?: string;
  purpose: string;
  instructions: string[];
  format: QuizFormat;
  scale?: ScaleOption[];
  questions?: LikertQuestion[];
  scenarios?: ScenarioItem[];
  binaryCategories?: BinaryCategory[];
  note?: string;
  dimensions?: DimensionDefinition[];
  ranges?: ScoreRangeRule[];
  totalMaxScore?: number;
  totalMinScore?: number;
  charts: ChartType[];
  interpretationIntro: string;
  interpretationClosing?: string;
  referenceGuides?: {
    title: string;
    description: string;
  }[];
}

export type QuizAnswers = Record<string, number | string>;

export interface DimensionResult {
  key: string;
  label: string;
  shortLabel?: string;
  score: number;
  minScore: number;
  maxScore: number;
  percentage: number;
  rangeLabel: string;
  tone: 'high' | 'moderate-high' | 'moderate' | 'moderate-low' | 'low';
  description: string;
  color: string;
  yesCount?: number;
  noCount?: number;
  totalItems?: number;
}

export interface ScenarioEvaluation {
  id: number;
  title: string;
  userOptionId: string;
  userOptionText: string;
  userStyle: 'S1' | 'S2' | 'S3' | 'S4';
  correctOptionId: string;
  correctOptionText: string;
  correctStyle: 'S1' | 'S2' | 'S3' | 'S4';
  isCorrect: boolean;
  explanation: string;
}

export interface QuizReport {
  id: string;
  quizId: string;
  quizNumber: number;
  chapter: number;
  quizTitle: string;
  completedAt: string;
  respondentName?: string;
  respondentRole?: string;
  answers: QuizAnswers;
  dimensions: DimensionResult[];
  totalScore?: number;
  totalMaxScore?: number;
  primaryClassification: {
    title: string;
    subtitle: string;
    summary: string;
    tone: 'high' | 'moderate' | 'low' | 'neutral';
  };
  secondaryMetrics?: {
    label: string;
    value: string;
  }[];
  scenarioEvaluations?: ScenarioEvaluation[];
  priorityDevelopmentAreas?: {
    label: string;
    detail: string;
  }[];
  interpretationNotes: string[];
}

export type MacroAreaKey =
  | 'conceito_habilidades'
  | 'estilo_situacao'
  | 'relacoes_lmx'
  | 'visao_autenticidade'
  | 'servico_adaptacao'
  | 'inclusao_vieses';

export type StageId = 'etapa_1' | 'etapa_2' | 'etapa_3';

export interface AssessmentStageConfig {
  id: StageId;
  number: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  estimatedMinutes: number;
  color: string;
  quizIds: string[];
}

export interface MacroAreaSummary {
  key: MacroAreaKey;
  code: string;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  percentage: number;
  quizIds: string[];
  levelLabel: string;
  completedCount?: number;
  totalCount?: number;
  status?: 'complete' | 'partial' | 'pending';
}

export interface CharacterizedDimension {
  quizId: string;
  chapter: number;
  label: string;
  scoreLabel: string;
  percentage: number;
  rangeLabel: string;
  color: string;
  code: string;
}

export interface UnifiedDraft {
  id: string;
  updatedAt: string;
  respondentName: string;
  respondentRole: string;
  currentBlockIndex: number;
  activeStageId?: StageId;
  answersByQuiz: Record<string, QuizAnswers>;
  completedBlocks: string[];
}

export interface UnifiedLeadershipReport {
  id: string;
  completedAt: string;
  respondentName?: string;
  respondentRole?: string;
  isDemo?: boolean;
  isComplete?: boolean;
  completedQuizIds?: string[];
  completedStages?: StageId[];
  answersByQuiz?: Record<string, QuizAnswers>;
  quizReports: Record<string, QuizReport>;
  macroAreas: MacroAreaSummary[];
  highLevelDimensions: CharacterizedDimension[];
  lowLevelDimensions: CharacterizedDimension[];
  profileBadge: {
    code: string;
    title: string;
  };
  narrative: {
    headline: string;
    quote: string;
    summary: string;
    highlights: string[];
  };
}
