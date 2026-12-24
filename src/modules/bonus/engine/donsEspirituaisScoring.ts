import type { ComputedDimensionScore } from '../types/bonus';
import {
  DONS_COMPLEMENTARITY_PAIRS,
  DONS_INTERPRETATION_BANDS,
  DONS_METADATA,
  DONS_OFFICIAL_MATRIX,
  DONS_ORDERED_CODES,
  DONS_QUESTIONS,
  type DomCode,
} from '../data/donsEspirituaisData';

export interface DonsGiftScore {
  code: DomCode;
  id: string;
  name: string;
  groupId: 'espirituais' | 'ministeriais' | 'operacionais';
  groupName: string;
  subgroupName?: string;
  questionNumbers: number[];
  rawScore: number; // 0 a 15
  maxScore: 15;
  percentage: number; // valor real: (score / 15) * 100
  percentageFormatted: string; // ex.: "73,33%"
  bandId: string;
  bandLabel: string;
  bandTone: 'neutral' | 'positive' | 'caution' | 'alert';
  rank: number; // competition ranking (empates compartilham a mesma posição)
  isTied: boolean;
  isTop: boolean;
}

export interface DonsValidationResult {
  valid: boolean;
  answeredCount: number;
  missingNumbers: number[];
  invalidNumbers: number[];
  giftCounts: Record<DomCode, number>;
  errorMessage?: string;
}

export interface DonsEvaluationResult {
  gifts: DonsGiftScore[]; // ordenado por pontuação decrescente, preservando empates
  dimensions: ComputedDimensionScore[];
  topScore: number;
  topGifts: DonsGiftScore[]; // TODOS os dons empatados no maior escore (sem quantidade fixa)
  highlightedGifts: DonsGiftScore[]; // Dons > 80% (13–15 pts); se nenhum ultrapassar 80%, os 5 maiores (preservando empates no 5º lugar)
  highlightMode: 'above_80' | 'top_5';
  highlightRuleLabel: string;
  tiedGroups: Array<{ score: number; rank: number; codes: DomCode[]; names: string[] }>;
  overallLabel: string;
  tieNote?: string;
}

export function formatDonsPercentage(pct: number): string {
  const rounded2 = Math.round(pct * 100) / 100;
  if (Number.isInteger(rounded2)) {
    return `${rounded2}%`;
  }
  return `${rounded2.toFixed(2).replace('.', ',')}%`;
}

export function getDonsBand(score: number) {
  return (
    DONS_INTERPRETATION_BANDS.find((b) => score >= b.min && score <= b.max) ||
    DONS_INTERPRETATION_BANDS[0]
  );
}

/**
 * Valida rigorosamente as 100 respostas:
 * - exatamente 100 respostas presentes
 * - cada valor inteiro pertencente exclusivamente a {0, 1, 2, 3}
 * - todos os 20 dons com exatamente 5 respostas
 */
export function validateDonsAnswers(answers: Record<string, number>): DonsValidationResult {
  const missingNumbers: number[] = [];
  const invalidNumbers: number[] = [];
  const giftCounts = {} as Record<DomCode, number>;

  DONS_ORDERED_CODES.forEach((code) => {
    giftCounts[code] = 0;
  });

  for (const q of DONS_QUESTIONS) {
    const val = answers[q.id];
    if (val === undefined || val === null || Number.isNaN(val)) {
      missingNumbers.push(q.order);
    } else if (!Number.isInteger(val) || val < 0 || val > 3) {
      invalidNumbers.push(q.order);
    }
  }

  DONS_ORDERED_CODES.forEach((code) => {
    const nums = DONS_OFFICIAL_MATRIX[code];
    giftCounts[code] = nums.filter((n) => {
      const val = answers[`dons-q${n}`];
      return Number.isInteger(val) && val >= 0 && val <= 3;
    }).length;
  });

  const answeredCount = DONS_QUESTIONS.length - missingNumbers.length;
  const incompleteGifts = DONS_ORDERED_CODES.filter((c) => giftCounts[c] !== 5);

  if (missingNumbers.length > 0) {
    return {
      valid: false,
      answeredCount,
      missingNumbers,
      invalidNumbers,
      giftCounts,
      errorMessage: `Existem ${missingNumbers.length} pergunta(s) sem resposta (ex.: questão ${missingNumbers[0]}). Responda todas as 100 questões para gerar o relatório.`,
    };
  }

  if (invalidNumbers.length > 0) {
    return {
      valid: false,
      answeredCount,
      missingNumbers,
      invalidNumbers,
      giftCounts,
      errorMessage: `Resposta(s) fora da escala oficial (0 a 3) nas questões: ${invalidNumbers.slice(0, 5).join(', ')}.`,
    };
  }

  if (incompleteGifts.length > 0) {
    return {
      valid: false,
      answeredCount,
      missingNumbers,
      invalidNumbers,
      giftCounts,
      errorMessage: `Os seguintes dons não possuem exatamente 5 respostas válidas: ${incompleteGifts.join(', ')}.`,
    };
  }

  return {
    valid: true,
    answeredCount,
    missingNumbers: [],
    invalidNumbers: [],
    giftCounts,
  };
}

/**
 * Avalia os 20 dons individualmente (sem soma geral de espiritualidade e sem desempate artificial).
 */
export function evaluateDonsEspirituais(answers: Record<string, number>): DonsEvaluationResult {
  const validation = validateDonsAnswers(answers);
  if (!validation.valid) {
    throw new Error(validation.errorMessage || 'Questionário de Dons Espirituais incompleto ou inválido.');
  }

  const rawGifts: Array<Omit<DonsGiftScore, 'rank' | 'isTied' | 'isTop'>> = DONS_ORDERED_CODES.map(
    (code) => {
      const meta = DONS_METADATA[code];
      const qNums = DONS_OFFICIAL_MATRIX[code];
      const rawScore = qNums.reduce((sum, n) => sum + Number(answers[`dons-q${n}`]), 0);
      const exactPct = (rawScore / 15) * 100;
      const band = getDonsBand(rawScore);

      return {
        code,
        id: meta.id,
        name: meta.name,
        groupId: meta.groupId,
        groupName: meta.groupName,
        subgroupName: meta.subgroupName,
        questionNumbers: qNums,
        rawScore,
        maxScore: 15,
        percentage: exactPct,
        percentageFormatted: formatDonsPercentage(exactPct),
        bandId: band.id,
        bandLabel: band.label,
        bandTone: band.tone,
      };
    }
  );

  // Ordenação determinística por pontuação decrescente; código A..T apenas para ordem visual estável
  // (empates permanecem com o MESMO rank e sinalização explícita de empate).
  const sorted = [...rawGifts].sort((a, b) => b.rawScore - a.rawScore || a.code.localeCompare(b.code));

  const scoreCounts = new Map<number, number>();
  sorted.forEach((g) => scoreCounts.set(g.rawScore, (scoreCounts.get(g.rawScore) ?? 0) + 1));

  const topScore = sorted[0]?.rawScore ?? 0;

  let currentRank = 1;
  const gifts: DonsGiftScore[] = sorted.map((g, idx) => {
    if (idx > 0 && g.rawScore < sorted[idx - 1].rawScore) {
      currentRank = idx + 1;
    }
    return {
      ...g,
      rank: currentRank,
      isTied: (scoreCounts.get(g.rawScore) ?? 0) > 1,
      isTop: g.rawScore === topScore,
    };
  });

  const tiedMap = new Map<number, DonsGiftScore[]>();
  gifts.forEach((g) => {
    if (g.isTied) {
      const list = tiedMap.get(g.rawScore) ?? [];
      list.push(g);
      tiedMap.set(g.rawScore, list);
    }
  });

  const tiedGroups = Array.from(tiedMap.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([score, list]) => ({
      score,
      rank: list[0].rank,
      codes: list.map((i) => i.code),
      names: list.map((i) => i.name),
    }));

  const topGifts = gifts.filter((g) => g.isTop);

  // Regra de destaque solicitada:
  // - Dons acima de 80% (13, 14 ou 15 pontos = 86,67% a 100%)
  // - Se nenhum ultrapassar 80%, selecionar os 5 maiores em pontuação (preservando empates no 5º lugar)
  const above80Gifts = gifts.filter((g) => g.percentage > 80);
  let highlightedGifts: DonsGiftScore[];
  let highlightMode: 'above_80' | 'top_5';
  let highlightRuleLabel: string;

  if (above80Gifts.length > 0) {
    highlightedGifts = above80Gifts;
    highlightMode = 'above_80';
    highlightRuleLabel =
      above80Gifts.length === 1
        ? 'Critério de destaque: 1 dom acima de 80% (13–15 pontos).'
        : `Critério de destaque: ${above80Gifts.length} dons acima de 80% (13–15 pontos).`;
  } else {
    const fifthScore = gifts[Math.min(4, gifts.length - 1)]?.rawScore ?? 0;
    highlightedGifts = gifts.filter((g) => g.rawScore >= fifthScore);
    highlightMode = 'top_5';
    highlightRuleLabel =
      highlightedGifts.length === 5
        ? 'Nenhum dom ultrapassou 80% — exibindo os 5 maiores em pontuação.'
        : `Nenhum dom ultrapassou 80% — exibindo os ${highlightedGifts.length} maiores (incluindo empate na 5ª posição).`;
  }

  const dimensions: ComputedDimensionScore[] = gifts.map((g) => ({
    dimensionId: g.id,
    name: `${g.code} · ${g.name}`,
    shortName: g.name,
    rawScore: g.rawScore,
    score: g.rawScore,
    minScore: 0,
    maxScore: 15,
    percentage: Math.round(g.percentage * 100) / 100,
    bandLabel: `${g.rank}º · ${g.bandLabel}${g.isTied ? ' (Empate)' : ''}`,
    bandTone: g.bandTone,
    extra: {
      rank: g.rank,
    },
  }));

  const topLabel =
    topGifts.length === 1
      ? `${topGifts[0].name} (${topGifts[0].rawScore}/15 · ${topGifts[0].percentageFormatted})`
      : topGifts.length <= 4
      ? `Empate no topo (${topScore}/15): ${topGifts.map((g) => g.name).join(', ')}`
      : `${topGifts.length} dons empatados no topo (${topScore}/15)`;

  const tieNote =
    topGifts.length > 1
      ? `Há ${topGifts.length} dons empatados com a maior pontuação (${topScore}/15 · ${topGifts[0].percentageFormatted}). Nenhum desempate artificial foi aplicado.`
      : tiedGroups.length > 0
      ? `Existem ${tiedGroups.length} faixa(s) de empate no ranking geral. Todos os empates foram mantidos na mesma posição, sem desempate artificial.`
      : undefined;

  return {
    gifts,
    dimensions,
    topScore,
    topGifts,
    highlightedGifts,
    highlightMode,
    highlightRuleLabel,
    tiedGroups,
    overallLabel: `Maior identificação: ${topLabel}`,
    tieNote,
  };
}

/**
 * Seleciona complementaridades relevantes com base nas pontuações REAIS do participante.
 */
export function selectRelevantComplementarities(gifts: DonsGiftScore[]) {
  const byCode = new Map(gifts.map((g) => [g.code, g]));
  return DONS_COMPLEMENTARITY_PAIRS.map((pair) => {
    const a = byCode.get(pair.codes[0]);
    const b = byCode.get(pair.codes[1]);
    if (!a || !b) return null;
    const minScore = Math.min(a.rawScore, b.rawScore);
    const avgScore = (a.rawScore + b.rawScore) / 2;
    return {
      ...pair,
      giftA: a,
      giftB: b,
      avgScore,
      minScore,
      status:
        minScore >= 10
          ? ('forte_sinergia' as const)
          : avgScore >= 7
          ? ('sinergia_em_desenvolvimento' as const)
          : ('exploracao_futura' as const),
    };
  })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((x, y) => y.avgScore - x.avgScore || y.minScore - x.minScore);
}
