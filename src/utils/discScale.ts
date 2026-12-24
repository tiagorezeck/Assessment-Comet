/**
 * Fonte Única da Escala Simétrica DISC — Linha de Energia 50
 * Metodologia clássica ipsativa (Marston / Cleaver / Thomas PPA / TTI):
 * - Não existem faixas assimétricas arbitrárias (ex.: 58–69% "médio").
 * - A Linha de Energia 50 é o eixo central exato.
 * - Acima de 50: expressão ativa do fator (Alto / Muito Alto).
 * - Abaixo de 50: preferência pelo pólo comportamental oposto (Baixo / Muito Baixo — NÃO é defeito).
 * - Zona Neutra (45–55): comportamento situacional / transição em torno da linha de energia.
 *
 * Observação psicométrica honesta:
 * Sem uma amostra normativa brasileira própria validada, estes valores são
 * escores ipsativos escalonados em torno de 50 (não percentis populacionais).
 */

import { DiscStyle, Scores } from '../types/disc';

export const DISC_ENERGY_LINE = 50 as const;

export const DISC_BAND_LIMITS = {
  MUITO_BAIXO_MAX: 30, // <= 30: Muito Baixo (pólo oposto intenso)
  BAIXO_MAX: 44,       // 31–44: Baixo (pólo oposto claro/moderado)
  NEUTRO_MIN: 45,      // 45–55: Zona Neutra / Linha de Energia 50
  NEUTRO_MAX: 55,
  ALTO_MIN: 56,        // 56–69: Alto (moderado a claro)
  MUITO_ALTO_MIN: 70,  // >= 70: Muito Alto (forte / intenso)
} as const;

/** Limiar unificado de variação (Adaptado - Natural) nos 12 traços: |delta| > 4 (≥ 5 pts). */
export const DISC_TRAIT_DELTA_THRESHOLD = 4 as const;

export type DiscBandId = 'muito_baixo' | 'baixo' | 'neutro' | 'alto' | 'muito_alto';

export interface DiscBandInfo {
  id: DiscBandId;
  label: string;
  shortLabel: string;
  /** Descrição curta e neutra (sem tratar "baixo" como defeito) */
  meaning: string;
  isAboveEnergyLine: boolean;
  isBelowEnergyLine: boolean;
  isNeutral: boolean;
  isExtreme: boolean;
}

export function classifyDiscBand(score: number): DiscBandInfo {
  const s = Math.round(Number.isFinite(score) ? score : DISC_ENERGY_LINE);
  if (s >= DISC_BAND_LIMITS.MUITO_ALTO_MIN) {
    return {
      id: 'muito_alto',
      label: 'Muito Alto',
      shortLabel: 'Muito Alto',
      meaning: 'Expressão muito intensa e marcante acima da linha de energia.',
      isAboveEnergyLine: true,
      isBelowEnergyLine: false,
      isNeutral: false,
      isExtreme: true,
    };
  }
  if (s >= DISC_BAND_LIMITS.ALTO_MIN) {
    return {
      id: 'alto',
      label: 'Alto',
      shortLabel: 'Alto',
      meaning: 'Fator ativo acima da linha de energia (50).',
      isAboveEnergyLine: true,
      isBelowEnergyLine: false,
      isNeutral: false,
      isExtreme: false,
    };
  }
  if (s >= DISC_BAND_LIMITS.NEUTRO_MIN) {
    return {
      id: 'neutro',
      label: 'Zona Neutra',
      shortLabel: 'Linha 50',
      meaning: 'Próximo da linha de energia (50); expressão flexível conforme o contexto.',
      isAboveEnergyLine: false,
      isBelowEnergyLine: false,
      isNeutral: true,
      isExtreme: false,
    };
  }
  if (s > DISC_BAND_LIMITS.MUITO_BAIXO_MAX) {
    return {
      id: 'baixo',
      label: 'Baixo',
      shortLabel: 'Baixo',
      meaning: 'Preferência pelo pólo comportamental oposto abaixo da linha 50.',
      isAboveEnergyLine: false,
      isBelowEnergyLine: true,
      isNeutral: false,
      isExtreme: false,
    };
  }
  return {
    id: 'muito_baixo',
    label: 'Muito Baixo',
    shortLabel: 'Muito Baixo',
    meaning: 'Expressão muito acentuada do pólo comportamental oposto abaixo de 50.',
    isAboveEnergyLine: false,
    isBelowEnergyLine: true,
    isNeutral: false,
    isExtreme: true,
  };
}

/** Descrição positiva/neutra do pólo oposto (abaixo da Linha 50) */
export const DISC_LOW_POLE_LABEL: Record<DiscStyle, string> = {
  D: 'Cooperativo e ponderado (pólo oposto ao confronto direto)',
  I: 'Objetivo e reservado (pólo oposto à exposição social intensa)',
  S: 'Dinâmico e ágil na mudança (pólo oposto à rotina fixa)',
  C: 'Independente de regras e prático (pólo oposto ao rigor minucioso)',
};

export const isAboveEnergyLine = (score: number): boolean =>
  score >= DISC_BAND_LIMITS.ALTO_MIN;

export const isBelowEnergyLine = (score: number): boolean =>
  score <= DISC_BAND_LIMITS.BAIXO_MAX;

export const isNeutralEnergyLine = (score: number): boolean =>
  score >= DISC_BAND_LIMITS.NEUTRO_MIN && score <= DISC_BAND_LIMITS.NEUTRO_MAX;

export const isFlatDiscProfile = (scores: Scores): boolean => {
  const vals = [scores.D, scores.I, scores.S, scores.C];
  return vals.every(isNeutralEnergyLine);
};

/**
 * Verdadeiro quando Natural e Adaptado estão em lados opostos da Linha de Energia 50
 * (marcador clássico de maior gasto energético na adaptação).
 */
export function crossesEnergyLine(naturalScore: number, adaptedScore: number): boolean {
  const natSide =
    naturalScore >= DISC_BAND_LIMITS.ALTO_MIN
      ? 1
      : naturalScore <= DISC_BAND_LIMITS.BAIXO_MAX
      ? -1
      : 0;
  const adpSide =
    adaptedScore >= DISC_BAND_LIMITS.ALTO_MIN
      ? 1
      : adaptedScore <= DISC_BAND_LIMITS.BAIXO_MAX
      ? -1
      : 0;
  if (natSide !== 0 && adpSide !== 0 && natSide !== adpSide) return true;
  // Cruzamento nítido cruzando o eixo 50 com deslocamento mínimo relevante
  if (
    (naturalScore < DISC_ENERGY_LINE && adaptedScore > DISC_ENERGY_LINE) ||
    (naturalScore > DISC_ENERGY_LINE && adaptedScore < DISC_ENERGY_LINE)
  ) {
    return Math.abs(adaptedScore - naturalScore) >= 12;
  }
  return false;
}

/**
 * Cor semântica consistente para faixas de radar/intensidade (0–100 centrado em 50)
 */
export function getDiscBandColor(score: number): string {
  const band = classifyDiscBand(score);
  switch (band.id) {
    case 'muito_alto':
      return '#10b981';
    case 'alto':
      return '#3b82f6';
    case 'neutro':
      return '#64748b';
    case 'baixo':
      return '#f59e0b';
    case 'muito_baixo':
      return '#94a3b8';
  }
}
