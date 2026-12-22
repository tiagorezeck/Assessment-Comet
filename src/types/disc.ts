export type DiscStyle = 'D' | 'I' | 'S' | 'C';

export interface StyleToken {
  hex: string;
  light: string;
  dark: string;
  label: string;
  icon: string;
  tag: string;
}

export interface ForcedWordOption {
  w: string;
  s: DiscStyle;
  /** Explicação curta e prática em português para eliminar dúvidas de vocabulário */
  desc?: string;
}

export interface ForcedQuestion {
  id: string;
  words: ForcedWordOption[];
}

export interface SituQuestion {
  id: string;
  q: string;
  opts: Array<{
    t: string;
    s: DiscStyle;
  }>;
}

export interface AgreeQuestion {
  id: string;
  stmt: string;
  s: DiscStyle;
}

export interface QuestionSet {
  /** Rodada 1A — Perfil Natural (24 quadras) */
  forced: ForcedQuestion[];
  /** Rodada 1B — Perfil Adaptado (24 quadras) */
  adaptedForced?: ForcedQuestion[];
  situ: SituQuestion[];
  agree: AgreeQuestion[];
}

export type Scores = Record<DiscStyle, number>;

export type DiscCompletionStage = 'natural_only' | 'complete';

export interface ProfileBreakdown {
  natural: Scores;
  adapted: Scores;
  current: Scores;
  /** Contagens ipsativas totais (compatibilidade) */
  rawMost?: Scores;
  rawLeast?: Scores;
  /** Contagens separadas da Rodada 1A — Natural (24 quadras) */
  rawMostNatural?: Scores;
  rawLeastNatural?: Scores;
  /** Contagens separadas da Rodada 1B — Adaptado (24 quadras) */
  rawMostAdapted?: Scores;
  rawLeastAdapted?: Scores;
  /** Indica se os blocos reais Adaptado e Atual já foram concluídos */
  completionStage?: DiscCompletionStage;
  /** Verdadeiro quando houve empate exato entre os 2 maiores fatores */
  isExactTie?: boolean;
  tiedTopFactors?: [DiscStyle, DiscStyle] | null;
}

export interface DiscBlindSpotItem {
  title: string;
  risk: string;
  antidote: string;
}

export interface DiscPressureAndBlindSpots {
  primaryStyle: DiscStyle;
  underPressureTitle: string;
  underPressureSummary: string;
  underPressureBehaviors: string[];
  shiftInsight?: string;
  blindSpots: DiscBlindSpotItem[];
}

export interface DiscConsistencyResult {
  /** 0 a 100 — grau de coerência entre autoimagem Likert (16 itens) e DISC ipsativo */
  score: number;
  level: 'alta' | 'moderada' | 'divergente';
  label: string;
  summary: string;
  /** Notas médias Likert (1–5) escaladas em 0–100 por fator (4 itens por fator) */
  likertScores: Scores;
  /** Fator com maior diferença entre o autodeclarado e o DISC Atual */
  largestGapFactor: DiscStyle;
  largestGapDelta: number;
  /** Número de itens Likert válidos avaliados */
  itemCount: number;
}

export interface DiscProfile {
  summary: string;
  strengths: string[];
  comms: string[];
  commsDo: string[];
  commsDont: string[];
  stress: string;
  leadership: string;
  motivation: string;
  motivators: string[];
  demotivators: string[];
  environment: string;
  teamRole: string;
  conflict: string;
  change: string;
  decision: string;
  develop: string[];
  underPressure: string;
  fears: string[];
  valueToTeam: string[];
}

export interface ForcedAnswer {
  most: DiscStyle | null;
  least: DiscStyle | null;
  mi?: number | null;
  li?: number | null;
}

export type DISCDimension = 'D' | 'I' | 'S' | 'C';

export interface ProfileDetails {
  code: string;
  title: string;
  subtitle: string;
  quote: string;
  summary: string;
  primaryTrait: string;
  superpowers: string[];
  compatibleRoles: string[];
}
