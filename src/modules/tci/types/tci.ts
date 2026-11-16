export type TciDimension = 'NS' | 'HA' | 'RD' | 'P' | 'SD' | 'C' | 'ST';

export interface TciScores {
  NS: number; // Busca de Novidade (Novelty Seeking)
  HA: number; // Evitação de Danos (Harm Avoidance)
  RD: number; // Dependência de Recompensa (Reward Dependence)
  P: number;  // Persistência (Persistence)
  SD: number; // Autodireção (Self-Directedness)
  C: number;  // Cooperatividade (Cooperativeness)
  ST: number; // Autotranscendência (Self-Transcendence)
}

export interface TciQuestion {
  id: number;
  dimension: TciDimension;
  text: string;
  reverse?: boolean;
}

export interface Archetype {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  traits: string[];
  strengths: string[];
  challenges: string[];
  idealMatch: string;
  color: string;
  scores: TciScores;
}

export interface TciAnalysis {
  perfilPsicologico: string;
  pontosFortes: string[];
  desafiosCrescimento: string[];
  dicasCarreiraRelacionamentos: string[];
  reflexaoInspiradora: string;
}

export interface TciResult {
  id: string;
  name: string;
  date: string;
  completedAt: string;
  scores: TciScores;
  archetype: string;
  answers?: Record<number, number>;
  analysis?: TciAnalysis;
}

export interface ReferenceProfile {
  id: string;
  name: string;
  archetype: string;
  scores: TciScores;
}

export interface CompatibilityResult {
  compatibilidadeGeral: number;
  pontosFortes: string[];
  pontosAtencao: string[];
  conselhoComunicacao: string;
  resumoNarrativo: string;
}
