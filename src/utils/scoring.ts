import {
  DiscConsistencyResult,
  DiscPressureAndBlindSpots,
  DiscStyle,
  ForcedAnswer,
  ForcedQuestion,
  ProfileBreakdown,
  QuestionSet,
  Scores,
} from '../types/disc';
import { AGREE_BANK } from '../data/discData';
import {
  DISC_PRESSURE_TEMPLATES,
  FORCED_ADAPTED_BANK,
  FORCED_NATURAL_BANK,
} from '../data/discBanks';
import { DISC_BAND_LIMITS, DISC_ENERGY_LINE, crossesEnergyLine } from './discScale';

export const DISC_FACTORS: DiscStyle[] = ['D', 'I', 'S', 'C'];

export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Sorteia o conjunto equilibrado de 112 questões da sessão integrada:
 * - Etapa 1A (24 quadras Natural): "Como você realmente é, à vontade" (com explicações).
 * - Etapa 1B (24 quadras Adaptado): "Como o trabalho/ambiente exige que você aja" (com explicações).
 * - Etapa 2  (48 afirmações de Força & Liderança, geridas fora deste objeto): módulo independente.
 * - Etapa 3  (16 afirmações Likert estratificadas): exatamente 4 D + 4 I + 4 S + 4 C.
 *   Alimenta exclusivamente o Índice de Consistência / Autopercepção (sem contaminar o DISC).
 */
export function drawQuestions(): QuestionSet {
  const forced: ForcedQuestion[] = FORCED_NATURAL_BANK.map((q) => ({
    id: q.id,
    words: shuffle(q.words),
  }));

  const adaptedForced: ForcedQuestion[] = FORCED_ADAPTED_BANK.map((q) => ({
    id: q.id,
    words: shuffle(q.words),
  }));

  const agree: QuestionSet['agree'] = shuffle(
    DISC_FACTORS.flatMap((style) =>
      shuffle(AGREE_BANK.filter((item) => item.s === style)).slice(0, 4)
    )
  );

  return {
    forced,
    adaptedForced,
    situ: [],
    agree,
  };
}

export interface ComputedProfileResult {
  scores: Scores; // Atual / Síntese ((Natural + Adaptado) / 2)
  breakdown: ProfileBreakdown;
  consistency: DiscConsistencyResult;
}

export interface ComputedNaturalOnlyResult {
  scores: Scores; // Natural (5..95 centrado em 50)
  breakdown: ProfileBreakdown;
  primaryStyle: DiscStyle;
  blendKey: string | null;
  isExactTie: boolean;
  tiedTopFactors: [DiscStyle, DiscStyle] | null;
}

const clampDisc = (v: number): number =>
  Math.max(5, Math.min(95, Math.round(v)));

/**
 * Converte contagens brutas (most, least) de UMA rodada independente de N quadras
 * para a escala simétrica ipsativa [5 .. 95] centrada exatamente na Linha de Energia 50:
 *
 *   score[f] = 50 + ((most[f] − least[f]) / N) × 45
 *
 * Garante simetria total:
 * - Zero teto artificial em 71 no Natural.
 * - Zero piso artificial em 29 no Adaptado.
 * - Diferença +N → 95 · Diferença 0 → 50 · Diferença −N → 5.
 */
function tallyRoundAnswers(
  answers: Record<string, ForcedAnswer>,
  questionsList: ForcedQuestion[]
): { rawMost: Scores; rawLeast: Scores; validCount: number } {
  const rawMost: Scores = { D: 0, I: 0, S: 0, C: 0 };
  const rawLeast: Scores = { D: 0, I: 0, S: 0, C: 0 };
  let validCount = 0;

  questionsList.forEach((q) => {
    const ans = answers[q.id];
    if (!ans) return;

    let mostStyle: DiscStyle | null =
      ans.most && DISC_FACTORS.includes(ans.most) ? ans.most : null;
    let leastStyle: DiscStyle | null =
      ans.least && DISC_FACTORS.includes(ans.least) ? ans.least : null;

    if (!mostStyle && typeof ans.mi === 'number' && q.words[ans.mi]) {
      mostStyle = q.words[ans.mi].s;
    }
    if (!leastStyle && typeof ans.li === 'number' && q.words[ans.li]) {
      leastStyle = q.words[ans.li].s;
    }

    if (!mostStyle || !leastStyle || mostStyle === leastStyle) return;

    rawMost[mostStyle] += 1;
    rawLeast[leastStyle] += 1;
    validCount += 1;
  });

  return { rawMost, rawLeast, validCount };
}

function scoresFromNetBalance(rawMost: Scores, rawLeast: Scores, validCount: number): Scores {
  if (validCount <= 0) {
    return { D: 50, I: 50, S: 50, C: 50 };
  }
  return {
    D: clampDisc(DISC_ENERGY_LINE + ((rawMost.D - rawLeast.D) / validCount) * 45),
    I: clampDisc(DISC_ENERGY_LINE + ((rawMost.I - rawLeast.I) / validCount) * 45),
    S: clampDisc(DISC_ENERGY_LINE + ((rawMost.S - rawLeast.S) / validCount) * 45),
    C: clampDisc(DISC_ENERGY_LINE + ((rawMost.C - rawLeast.C) / validCount) * 45),
  };
}

/**
 * Ordena fatores aplicando critério de desempate justo (sem privilegiar a ordem D→I→S→C):
 * 1º Maior pontuação principal (score)
 * 2º Maior contagem ativa de escolhas "MAIS" (rawMost)
 * 3º Maior pontuação Natural (quando disponível)
 */
export function rankFactorsFair(
  scores: Scores,
  options?: { rawMost?: Scores; natural?: Scores }
): {
  ranked: DiscStyle[];
  isExactTie: boolean;
  tiedTopFactors: [DiscStyle, DiscStyle] | null;
} {
  const ranked = [...DISC_FACTORS].sort((a, b) => {
    const diff = (scores[b] ?? 0) - (scores[a] ?? 0);
    if (diff !== 0) return diff;
    if (options?.rawMost) {
      const mostDiff = (options.rawMost[b] ?? 0) - (options.rawMost[a] ?? 0);
      if (mostDiff !== 0) return mostDiff;
    }
    if (options?.natural) {
      const natDiff = (options.natural[b] ?? 0) - (options.natural[a] ?? 0);
      if (natDiff !== 0) return natDiff;
    }
    return 0;
  });

  const topA = ranked[0];
  const topB = ranked[1];
  const scoreTie = (scores[topA] ?? 0) === (scores[topB] ?? 0);
  const mostTie = options?.rawMost
    ? (options.rawMost[topA] ?? 0) === (options.rawMost[topB] ?? 0)
    : scoreTie;
  const natTie = options?.natural
    ? (options.natural[topA] ?? 0) === (options.natural[topB] ?? 0)
    : true;
  const isExactTie = scoreTie && mostTie && natTie;

  return {
    ranked,
    isExactTie,
    tiedTopFactors: isExactTie ? [topA, topB] : null,
  };
}

/**
 * Normaliza pontuações brutas legadas no intervalo de 5% a 98% (compatibilidade histórica)
 */
export function normalizeScores(raw: Record<DiscStyle, number>): Scores {
  const vals = Object.values(raw);
  const mn = Math.min(...vals);
  const mx = Math.max(...vals);
  const span = mx - mn || 1;

  return {
    D: Math.max(5, Math.min(98, Math.round(((raw.D - mn) / span) * 100))),
    I: Math.max(5, Math.min(98, Math.round(((raw.I - mn) / span) * 100))),
    S: Math.max(5, Math.min(98, Math.round(((raw.S - mn) / span) * 100))),
    C: Math.max(5, Math.min(98, Math.round(((raw.C - mn) / span) * 100))),
  };
}

/**
 * Deriva Perfil Natural, Adaptado e Atual apenas para registros antigos sem breakdown salvo.
 */
export function deriveBreakdownFromScores(scores: Scores): ProfileBreakdown {
  const natural: Scores = { ...scores };
  const entries = (Object.entries(scores) as [DiscStyle, number][]).sort(
    (a, b) => b[1] - a[1]
  );
  const highestA = entries[0][0];
  const highestB = entries[1][0];
  const lowestA = entries[3][0];
  const lowestB = entries[2][0];

  const adapted: Scores = { ...scores };
  adapted[lowestA] = Math.min(88, Math.max(10, Math.round(scores[lowestA] + 12)));
  adapted[lowestB] = Math.min(88, Math.max(10, Math.round(scores[lowestB] + 8)));
  adapted[highestA] = Math.max(15, Math.min(95, Math.round(scores[highestA] - 8)));
  adapted[highestB] = Math.max(15, Math.min(95, Math.round(scores[highestB] - 4)));

  const current: Scores = {
    D: clampDisc((natural.D + adapted.D) / 2),
    I: clampDisc((natural.I + adapted.I) / 2),
    S: clampDisc((natural.S + adapted.S) / 2),
    C: clampDisc((natural.C + adapted.C) / 2),
  };

  return { natural, adapted, current };
}

/**
 * Calcula EXCLUSIVAMENTE o Perfil Natural (Etapa 1A gratuita — 24 quadras).
 * NÃO fabrica Adaptado nem Atual.
 */
export function computeNaturalOnlyResult(
  naturalAns: Record<string, ForcedAnswer>,
  naturalQuestionsList?: ForcedQuestion[]
): ComputedNaturalOnlyResult {
  const qList = naturalQuestionsList && naturalQuestionsList.length > 0
    ? naturalQuestionsList
    : FORCED_NATURAL_BANK;
  const { rawMost, rawLeast, validCount } = tallyRoundAnswers(naturalAns, qList);
  const natural = scoresFromNetBalance(rawMost, rawLeast, validCount);
  const ranking = rankFactorsFair(natural, { rawMost, natural });
  const primaryStyle = ranking.ranked[0];
  const blends = getBlend(natural, { rawMost, natural });
  const blendKey = blends ? `${blends[0]}${blends[1]}` : null;

  return {
    scores: natural,
    breakdown: {
      natural,
      adapted: { ...natural },
      current: { ...natural },
      rawMost,
      rawLeast,
      rawMostNatural: rawMost,
      rawLeastNatural: rawLeast,
      completionStage: 'natural_only',
      isExactTie: ranking.isExactTie,
      tiedTopFactors: ranking.tiedTopFactors,
    },
    primaryStyle,
    blendKey,
    isExactTie: ranking.isExactTie,
    tiedTopFactors: ranking.tiedTopFactors,
  };
}

/**
 * Calcula o Índice de Consistência / Autopercepção (Bloco 3 — 16 itens Likert: 4 por fator).
 * NÃO altera os escores ipsativos D, I, S ou C.
 */
export function computeDiscConsistency(
  agreeAns: Record<string, number | null>,
  discCurrent: Scores
): DiscConsistencyResult {
  const sums: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };

  let itemCount = 0;
  Object.entries(agreeAns).forEach(([qid, val]) => {
    if (typeof val !== 'number' || !Number.isFinite(val)) return;
    const item = AGREE_BANK.find((a) => a.id === qid);
    if (!item) return;
    const bounded = Math.max(1, Math.min(5, val));
    sums[item.s] += bounded;
    counts[item.s] += 1;
    itemCount += 1;
  });

  const likertScores: Scores = { D: 50, I: 50, S: 50, C: 50 };
  DISC_FACTORS.forEach((f) => {
    if (counts[f] > 0) {
      const avg = sums[f] / counts[f];
      likertScores[f] = Math.round(((avg - 1) / 4) * 100);
    }
  });

  if (itemCount === 0) {
    return {
      score: 50,
      level: 'moderada',
      label: 'Não avaliado',
      summary: 'Bloco de autopercepção Likert não informado nesta sessão.',
      likertScores,
      largestGapFactor: 'D',
      largestGapDelta: 0,
      itemCount: 0,
    };
  }

  const likertMean =
    DISC_FACTORS.reduce((acc, f) => acc + likertScores[f], 0) / 4;
  const discMean =
    DISC_FACTORS.reduce((acc, f) => acc + discCurrent[f], 0) / 4;

  let sumAbsGap = 0;
  let largestGapFactor: DiscStyle = 'D';
  let largestGapDelta = 0;

  DISC_FACTORS.forEach((f) => {
    const delta = (likertScores[f] - likertMean) - (discCurrent[f] - discMean);
    const absDelta = Math.abs(delta);
    sumAbsGap += absDelta;
    if (absDelta > Math.abs(largestGapDelta)) {
      largestGapDelta = Math.round(delta);
      largestGapFactor = f;
    }
  });

  const meanGap = sumAbsGap / 4;
  const score = Math.max(0, Math.min(100, Math.round(100 - meanGap * 2.2)));

  let level: DiscConsistencyResult['level'] = 'alta';
  let label = 'Alta Coerência';
  let summary =
    'O que você declara sobre si nas afirmações Likert acompanha de perto o padrão captado nas escolhas forçadas.';

  if (score < 55) {
    level = 'divergente';
    label = 'Divergência de Autoimagem';
    summary = `Há diferença relevante entre sua autopercepção declarada e o padrão ipsativo (maior desvio em ${largestGapFactor}: ${largestGapDelta > 0 ? '+' : ''}${largestGapDelta} pts). Vale investigar transição de momento, contexto profissional ou resposta idealizada.`;
  } else if (score < 75) {
    level = 'moderada';
    label = 'Coerência Moderada';
    summary = `Boa compatibilidade geral entre autoimagem e perfil ipsativo, com nuance perceptível em ${largestGapFactor} (${largestGapDelta > 0 ? '+' : ''}${largestGapDelta} pts).`;
  }

  return {
    score,
    level,
    label,
    summary,
    likertScores,
    largestGapFactor,
    largestGapDelta,
    itemCount,
  };
}

/**
 * MOTOR PSICOMÉTRICO DISC IPSATIVO DUPLO SIMÉTRICO (48 quadras = 24 Natural + 24 Adaptado)
 *
 * - Quando `adaptedAns` é fornecido (novo fluxo de 48 quadras separadas):
 *     Natural[f]  = 50 + ((mostNat[f] − leastNat[f]) / Nnat) × 45  → [5..95]
 *     Adaptado[f] = 50 + ((mostAdp[f] − leastAdp[f]) / Nadp) × 45  → [5..95]
 *     Atual[f]    = round((Natural[f] + Adaptado[f]) / 2)
 *
 * - Quando `adaptedAns` não existe (compatibilidade com sessões legadas de 28 quadras):
 *     Calcula simetricamente a partir da rodada única com a mesma fórmula [5..95].
 *
 * - `situAns` (Força & Liderança) e `agreeAns` (Coerência Likert) NUNCA alteram D, I, S ou C.
 */
export function computeFullBreakdown(
  naturalAns: Record<string, ForcedAnswer>,
  _situAns: Record<string, DiscStyle | null>,
  agreeAns: Record<string, number | null>,
  naturalQuestionsList?: ForcedQuestion[],
  adaptedAns?: Record<string, ForcedAnswer>,
  adaptedQuestionsList?: ForcedQuestion[]
): ComputedProfileResult {
  const natList =
    naturalQuestionsList && naturalQuestionsList.length > 0
      ? naturalQuestionsList
      : FORCED_NATURAL_BANK;

  const natTally = tallyRoundAnswers(naturalAns, natList);
  const natural = scoresFromNetBalance(natTally.rawMost, natTally.rawLeast, natTally.validCount);

  const hasSeparateAdapted = Boolean(adaptedAns && Object.keys(adaptedAns).length > 0);
  let adapted: Scores;
  let current: Scores;
  let rawMostTotal: Scores;
  let rawLeastTotal: Scores;
  let rawMostAdapted: Scores | undefined;
  let rawLeastAdapted: Scores | undefined;

  if (hasSeparateAdapted && adaptedAns) {
    const adpList =
      adaptedQuestionsList && adaptedQuestionsList.length > 0
        ? adaptedQuestionsList
        : FORCED_ADAPTED_BANK;
    const adpTally = tallyRoundAnswers(adaptedAns, adpList);
    adapted = scoresFromNetBalance(adpTally.rawMost, adpTally.rawLeast, adpTally.validCount);
    current = {
      D: clampDisc((natural.D + adapted.D) / 2),
      I: clampDisc((natural.I + adapted.I) / 2),
      S: clampDisc((natural.S + adapted.S) / 2),
      C: clampDisc((natural.C + adapted.C) / 2),
    };
    rawMostAdapted = adpTally.rawMost;
    rawLeastAdapted = adpTally.rawLeast;
    rawMostTotal = {
      D: natTally.rawMost.D + adpTally.rawMost.D,
      I: natTally.rawMost.I + adpTally.rawMost.I,
      S: natTally.rawMost.S + adpTally.rawMost.S,
      C: natTally.rawMost.C + adpTally.rawMost.C,
    };
    rawLeastTotal = {
      D: natTally.rawLeast.D + adpTally.rawLeast.D,
      I: natTally.rawLeast.I + adpTally.rawLeast.I,
      S: natTally.rawLeast.S + adpTally.rawLeast.S,
      C: natTally.rawLeast.C + adpTally.rawLeast.C,
    };
  } else {
    // Fallback simétrico para sessões antigas de rodada única (evita teto 71 e piso 29)
    adapted = { ...natural };
    current = { ...natural };
    rawMostTotal = natTally.rawMost;
    rawLeastTotal = natTally.rawLeast;
  }

  const ranking = rankFactorsFair(current, {
    rawMost: rawMostTotal,
    natural,
  });
  const consistency = computeDiscConsistency(agreeAns, current);

  return {
    scores: current,
    breakdown: {
      natural,
      adapted,
      current,
      rawMost: rawMostTotal,
      rawLeast: rawLeastTotal,
      rawMostNatural: natTally.rawMost,
      rawLeastNatural: natTally.rawLeast,
      ...(rawMostAdapted ? { rawMostAdapted } : {}),
      ...(rawLeastAdapted ? { rawLeastAdapted } : {}),
      completionStage: 'complete',
      isExactTie: ranking.isExactTie,
      tiedTopFactors: ranking.tiedTopFactors,
    },
    consistency,
  };
}

export function computeScores(
  forcedAns: Record<string, ForcedAnswer>,
  situAns: Record<string, DiscStyle | null>,
  agreeAns: Record<string, number | null>,
  forcedQuestionsList?: ForcedQuestion[],
  adaptedAns?: Record<string, ForcedAnswer>,
  adaptedQuestionsList?: ForcedQuestion[]
): Scores {
  return computeFullBreakdown(
    forcedAns,
    situAns,
    agreeAns,
    forcedQuestionsList,
    adaptedAns,
    adaptedQuestionsList
  ).scores;
}

/**
 * Gera os blocos dinâmicos de "Sob Pressão" e "Pontos Cegos" (aba Adaptação e Relatório Básico Natural).
 * Usa o perfil dominante real + maior deslocamento entre Natural e Adaptado.
 */
export function computePressureAndBlindSpots(
  natural: Scores,
  adapted?: Scores,
  options?: { rawMost?: Scores }
): DiscPressureAndBlindSpots {
  const effective = adapted
    ? {
        D: Math.round((natural.D + adapted.D) / 2),
        I: Math.round((natural.I + adapted.I) / 2),
        S: Math.round((natural.S + adapted.S) / 2),
        C: Math.round((natural.C + adapted.C) / 2),
      }
    : natural;

  const ranking = rankFactorsFair(effective, {
    rawMost: options?.rawMost,
    natural,
  });
  const primary = ranking.ranked[0];
  const tpl = DISC_PRESSURE_TEMPLATES[primary];

  let shiftInsight: string | undefined;
  if (adapted) {
    let biggestFactor: DiscStyle = 'D';
    let biggestDelta = 0;
    let crossed = false;
    DISC_FACTORS.forEach((f) => {
      const delta = adapted[f] - natural[f];
      if (Math.abs(delta) > Math.abs(biggestDelta)) {
        biggestDelta = delta;
        biggestFactor = f;
        crossed = crossesEnergyLine(natural[f], adapted[f]);
      }
    });

    const factorNames: Record<DiscStyle, string> = {
      D: 'Dominância',
      I: 'Influência',
      S: 'Estabilidade',
      C: 'Conformidade',
    };

    if (Math.abs(biggestDelta) >= 10) {
      const dir = biggestDelta > 0 ? 'aumentar' : 'reduzir';
      shiftInsight = crossed
        ? `Seu maior desgaste atual está em ${factorNames[biggestFactor]} (${biggestFactor}): o ambiente exige ${dir} esse fator em ${Math.abs(biggestDelta)} pts, cruzando a Linha de Energia 50 (Natural ${natural[biggestFactor]} → Adaptado ${adapted[biggestFactor]}).`
        : `Sua principal adaptação está em ${factorNames[biggestFactor]} (${biggestFactor}), com ajuste de ${biggestDelta > 0 ? '+' : ''}${biggestDelta} pts (Natural ${natural[biggestFactor]} → Adaptado ${adapted[biggestFactor]}).`;
    } else {
      shiftInsight =
        'Seu perfil Natural e seu perfil Adaptado caminham próximos — sinal de baixa tensão de adaptação no contexto atual.';
    }
  }

  return {
    primaryStyle: primary,
    underPressureTitle: tpl.underPressureTitle,
    underPressureSummary: tpl.underPressureSummary,
    underPressureBehaviors: tpl.underPressureBehaviors,
    shiftInsight,
    blindSpots: tpl.blindSpots,
  };
}

export function getPrimary(
  s: Scores,
  options?: { rawMost?: Scores; natural?: Scores }
): DiscStyle {
  return rankFactorsFair(s, options).ranked[0];
}

export interface ResolvedDiscProfileCode {
  /** Código compacto para lookup no catálogo oficial (ex.: 'C', 'DC', 'CI', 'DISC'). */
  code: string;
  /** Código de exibição para a roda circular (ex.: 'C', 'D/C', 'C/I', 'DISC'). */
  displayCode: string;
  primary: DiscStyle;
  secondary: DiscStyle | null;
  isPure: boolean;
  isBalancedDisc: boolean;
  highTraits: DiscStyle[];
  ranked: DiscStyle[];
}

/**
 * Perfil DISC Completo / Equilibrado:
 * Todos os 4 fatores estão muito próximos da Linha de Energia 50 (diferença máxima de 3 pts → 47 a 53).
 * Ex.: 48D, 50I, 47S, 53C.
 */
export function isBalancedDiscProfile(s: Scores): boolean {
  return DISC_FACTORS.every((k) => {
    const val = Math.round(s[k] ?? DISC_ENERGY_LINE);
    return Math.abs(val - DISC_ENERGY_LINE) <= 3;
  });
}

/**
 * Regra única oficial de definição do código de perfil DISC:
 * - Se os 4 fatores estiverem em ±3 pts de 50 (47–53), o perfil é 'DISC' (Completo / Equilibrado).
 * - Qualquer fator estritamente acima da Linha de Energia 50 (> 50) entra como fator ativo.
 * - Se 2 ou mais fatores forem > 50, o perfil é combinado pelos 2 maiores fatores na ordem
 *   de intensidade (ex.: C 66, I 53 → 'CI' / 'C/I').
 * - Apenas quando todos os demais fatores forem <= 50 (0 ou 1 fator > 50), o perfil é puro
 *   de 1 letra do fator predominante (ex.: 'C').
 */
export function resolveDiscProfileCode(
  s: Scores,
  options?: { rawMost?: Scores; natural?: Scores }
): ResolvedDiscProfileCode {
  const { ranked } = rankFactorsFair(s, options);
  const primary = ranked[0];
  const highTraits = ranked.filter(
    (k) => (s[k] ?? DISC_ENERGY_LINE) > DISC_ENERGY_LINE
  );

  if (isBalancedDiscProfile(s)) {
    return {
      code: 'DISC',
      displayCode: 'DISC',
      primary,
      secondary: null,
      isPure: false,
      isBalancedDisc: true,
      highTraits,
      ranked,
    };
  }

  if (highTraits.length >= 2) {
    const first = highTraits[0];
    const second = highTraits[1];
    return {
      code: `${first}${second}`,
      displayCode: `${first}/${second}`,
      primary: first,
      secondary: second,
      isPure: false,
      isBalancedDisc: false,
      highTraits,
      ranked,
    };
  }

  return {
    code: primary,
    displayCode: primary,
    primary,
    secondary: null,
    isPure: true,
    isBalancedDisc: false,
    highTraits,
    ranked,
  };
}

export function getBlend(
  s: Scores,
  options?: { rawMost?: Scores; natural?: Scores }
): [DiscStyle, DiscStyle] | null {
  const resolved = resolveDiscProfileCode(s, options);
  if (resolved.secondary) {
    return [resolved.primary, resolved.secondary];
  }
  return null;
}
