/**
 * DERS-36 Completo (Escala de Dificuldades na Regulação Emocional de 36 Itens - Gratz & Roemer, 2004)
 * Tipos Psicométricos & Estrutura de Autoconhecimento
 */

export type SubscaleKey =
  | 'consciencia'
  | 'clareza'
  | 'metas'
  | 'impulso'
  | 'estrategias'
  | 'naoAceitacao';

export interface DERSItem {
  id: number;
  text: string;
  subscale: SubscaleKey;
  subscaleName: string;
  isReversed?: boolean; // Se true, pontuação invertida: 6 - valor bruto
  description: string;
}

export interface ScaleAnchor {
  value: number;
  label: string;
  percentage: string;
  description: string;
}

export interface SubscaleScore {
  key: SubscaleKey;
  name: string;
  score: number;
  min: number;
  max: number;
  percentage: number; // Normalizado estritamente em min..max (0..100)
  description: string;
  nonClinicalAvg: number;
  clinicalAvg: number;
}

export interface EmotionalFocusArea {
  id: string;
  title: string;
  priority: 'Alta' | 'Média' | 'Preventiva';
  subscaleRelated: string;
  symptoms: string[];
  recommendedTechniques: {
    name: string;
    framework: 'DBT' | 'CBT' | 'ACT' | 'Mindfulness';
    summary: string;
    instructions: string[];
  }[];
}

export interface DERSResults {
  answers: Record<number, number>; // Respostas brutas 1 a 5
  calculatedAnswers: Record<number, number>; // Respostas ajustadas pós-inversão

  // Métricas DERS-36
  totalScore36: number; // 36 a 180
  minTotal36: number; // 36
  maxTotal36: number; // 180
  normalizedPercentage36: number; // ((total - 36) / 144) * 100

  subscales: Record<SubscaleKey, SubscaleScore>;

  // Autoconhecimento e Diagnóstico
  dominantPattern: {
    title: string;
    subtitle: string;
    description: string;
    keyRisk: string;
    strength: string;
  };
  focusAreas: EmotionalFocusArea[];

  completedAt: string;
  participantName?: string;
  presetName?: string;
  notes?: string;
  aiReflection?: string;
  autorregulacaoAnswers?: Record<string, number>;
  autorregulacaoResult?: import('../../maas_autorregulacao/types/assessment').SelfRegulationResult;
}

export interface PresetProfile {
  id: string;
  name: string;
  tagline: string;
  description: string;
  answers: Record<number, number>;
}
