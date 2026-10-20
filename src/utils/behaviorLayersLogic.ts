/**
 * Lógica Determinística para Camadas do Comportamento, Flutuação e Orientação Atual
 * Assessment COMET — Versão 1.0.0
 * 
 * Regras estritas:
 * - Determinístico (mesmo perfil sempre gera o mesmo resultado)
 * - Nunca exibe pontuações numéricas, níveis numéricos ou nomes de regras
 * - Não usa termos proibidos (verificado programmaticamente)
 * - Se Atual estiver fora do intervalo entre Natural e Adaptado, omite a orientação do fator
 * - Se todos os fatores tiverem distância pequena, exibe mensagem geral de baixo esforço
 */

import {
  DISTANCE_THRESHOLDS,
  LEVEL_THRESHOLDS,
  FLUTUACAO_TEXTOS,
  FLUTUACAO_FATORES_BAIXOS,
  ORIENTACAO_ATUAL_TEXTOS,
  PERFIS_EQUILIBRADOS_DESAFIOS,
  TERMOS_PROIBIDOS,
  CAMADAS_DEFINICOES,
  BEHAVIOR_LAYERS_CONFIG_VERSION,
} from '../config/behaviorLayersConfig';
import { DiscScores } from '../components/ReguaTracosDISC';

export type DiscFactor = 'D' | 'I' | 'S' | 'C';

export interface FactorDistanceResult {
  factor: DiscFactor;
  natural: number;
  adapted: number;
  current: number;
  distance: number;
  classification: 'pequena' | 'moderada' | 'grande';
  direction: 'mais' | 'menos' | 'neutro';
  isCurrentValid: boolean; // se o Atual está dentro do intervalo [min(nat, adp), max(nat, adp)]
  text?: string;
}

export interface FlutuacaoFatorBaixoResult {
  factor: DiscFactor;
  factorName: string;
  naturalScore: number;
  texto: string;
  sufixo: string;
}

export interface FlutuacaoResult {
  hasLowFactors: boolean;
  lowFactors: FlutuacaoFatorBaixoResult[];
  generalText: typeof FLUTUACAO_TEXTOS;
}

export interface OrientacaoAtualResult {
  available: boolean;
  isAllSmallDistance: boolean;
  baseText: string;
  generalLowEffortText?: string;
  factorOrientations: {
    factor: DiscFactor;
    text: string;
    classification: 'moderada' | 'grande';
    direction: 'mais' | 'menos';
  }[];
}

export interface BalancedProfileResult {
  isBalanced: boolean;
  type?: 'versatil' | 'intenso';
  content?: typeof PERFIS_EQUILIBRADOS_DESAFIOS['versatil'] | typeof PERFIS_EQUILIBRADOS_DESAFIOS['intenso'];
}

/**
 * Validação rigorosa de ausência de termos proibidos em textos gerados
 */
export function containsProhibitedTerms(text: string): boolean {
  const lower = text.toLowerCase();
  return TERMOS_PROIBIDOS.some((term) => {
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    return regex.test(lower);
  });
}

/**
 * Classifica a distância entre Natural e Adaptado
 */
export function classifyDistance(nat: number, adp: number): 'pequena' | 'moderada' | 'grande' {
  const dist = Math.abs(adp - nat);
  if (dist < DISTANCE_THRESHOLDS.MODERADA_MIN) {
    return 'pequena';
  }
  if (dist <= DISTANCE_THRESHOLDS.MODERADA_MAX) {
    return 'moderada';
  }
  return 'grande';
}

/**
 * Gera análise de Flutuação com personalização por fator em nível BAIXO (máximo 2 fatores menores)
 */
export function computeFlutuacao(naturalScores: DiscScores): FlutuacaoResult {
  const factors: DiscFactor[] = ['D', 'I', 'S', 'C'];
  
  // Encontra fatores com pontuação em nível baixo (< 40)
  const lowCandidateList = factors
    .map((f) => ({ factor: f, score: naturalScores[f] }))
    .filter((item) => item.score <= LEVEL_THRESHOLDS.BAIXO_MAX)
    // Ordena pelo menor score para priorizar os 2 mais baixos
    // Em caso de empate de score, usa ordem alfabética do fator para determinismo total
    .sort((a, b) => (a.score !== b.score ? a.score - b.score : a.factor.localeCompare(b.factor)))
    .slice(0, 2); // máximo 2 fatores

  const lowFactors: FlutuacaoFatorBaixoResult[] = lowCandidateList.map((item) => {
    const conf = FLUTUACAO_FATORES_BAIXOS[item.factor];
    return {
      factor: item.factor,
      factorName: conf.fator,
      naturalScore: item.score,
      texto: conf.texto,
      sufixo: conf.sufixo,
    };
  });

  return {
    hasLowFactors: lowFactors.length > 0,
    lowFactors,
    generalText: FLUTUACAO_TEXTOS,
  };
}

/**
 * Gera orientação prática a partir do Atual
 */
export function computeOrientacaoAtual(
  naturalScores?: DiscScores,
  adaptedScores?: DiscScores,
  currentScores?: DiscScores
): OrientacaoAtualResult {
  if (!naturalScores || !adaptedScores || !currentScores) {
    return {
      available: false,
      isAllSmallDistance: false,
      baseText: ORIENTACAO_ATUAL_TEXTOS.textoBase,
      factorOrientations: [],
    };
  }

  const factors: DiscFactor[] = ['D', 'I', 'S', 'C'];
  const factorDetails: FactorDistanceResult[] = [];

  factors.forEach((f) => {
    const nat = naturalScores[f];
    const adp = adaptedScores[f];
    const cur = currentScores[f];
    const dist = Math.abs(adp - nat);
    const classification = classifyDistance(nat, adp);
    const direction: 'mais' | 'menos' | 'neutro' = adp > nat ? 'mais' : adp < nat ? 'menos' : 'neutro';

    // Regra: Atual deve estar no intervalo [min(nat, adp), max(nat, adp)]
    // Tolerância matemática de 1 ponto devido a arredondamento
    const minVal = Math.min(nat, adp) - 1;
    const maxVal = Math.max(nat, adp) + 1;
    const isCurrentValid = cur >= minVal && cur <= maxVal;

    let text: string | undefined;
    if (isCurrentValid && (classification === 'moderada' || classification === 'grande') && direction !== 'neutro') {
      text = ORIENTACAO_ATUAL_TEXTOS.fatores[f][direction];
    }

    factorDetails.push({
      factor: f,
      natural: nat,
      adapted: adp,
      current: cur,
      distance: dist,
      classification,
      direction,
      isCurrentValid,
      text,
    });
  });

  const allSmall = factorDetails.every((fd) => fd.classification === 'pequena');

  if (allSmall) {
    return {
      available: true,
      isAllSmallDistance: true,
      baseText: ORIENTACAO_ATUAL_TEXTOS.textoBase,
      generalLowEffortText: ORIENTACAO_ATUAL_TEXTOS.baixoEsforcoGeral,
      factorOrientations: [],
    };
  }

  const validOrientations = factorDetails
    .filter((fd) => fd.text && (fd.classification === 'moderada' || fd.classification === 'grande'))
    .map((fd) => ({
      factor: fd.factor,
      text: fd.text!,
      classification: fd.classification as 'moderada' | 'grande',
      direction: fd.direction as 'mais' | 'menos',
    }));

  return {
    available: true,
    isAllSmallDistance: false,
    baseText: ORIENTACAO_ATUAL_TEXTOS.textoBase,
    factorOrientations: validOrientations,
  };
}

/**
 * Avalia se o perfil é equilibrado (Versátil ou Intenso nos quatro) para a aba Desafios
 */
export function checkBalancedProfile(scores: DiscScores): BalancedProfileResult {
  const vals = [scores.D, scores.I, scores.S, scores.C];
  
  // 1. Versátil: todos os fatores em nível médio (40 a 59)
  const allMedium = vals.every(
    (v) => v >= LEVEL_THRESHOLDS.MEDIO_MIN && v <= LEVEL_THRESHOLDS.MEDIO_MAX
  );
  if (allMedium) {
    return {
      isBalanced: true,
      type: 'versatil',
      content: PERFIS_EQUILIBRADOS_DESAFIOS.versatil,
    };
  }

  // 2. Intenso nos quatro: todos os fatores em nível alto (>= 60)
  const allHigh = vals.every((v) => v >= LEVEL_THRESHOLDS.ALTO_MIN);
  if (allHigh) {
    return {
      isBalanced: true,
      type: 'intenso',
      content: PERFIS_EQUILIBRADOS_DESAFIOS.intenso,
    };
  }

  return {
    isBalanced: false,
  };
}
