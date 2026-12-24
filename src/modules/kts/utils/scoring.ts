import { ROLE_LOOKUP, TEMPERAMENTS } from '../data/temperaments';
import {
  ColumnTally,
  DimensionScore,
  QuestionResponse,
  TemperamentId,
  TestResult,
  UserProfile,
} from '../types/kts';

const COLUMN_QUESTIONS: Record<number, number[]> = {
  1: [1, 8, 15, 22, 29, 36, 43, 50, 57, 64],
  2: [2, 9, 16, 23, 30, 37, 44, 51, 58, 65],
  3: [3, 10, 17, 24, 31, 38, 45, 52, 59, 66],
  4: [4, 11, 18, 25, 32, 39, 46, 53, 60, 67],
  5: [5, 12, 19, 26, 33, 40, 47, 54, 61, 68],
  6: [6, 13, 20, 27, 34, 41, 48, 55, 62, 69],
  7: [7, 14, 21, 28, 35, 42, 49, 56, 63, 70],
};

interface GradualContribution {
  weightA: number;
  weightB: number;
  convictionA: number;
  convictionB: number;
  isDecisive: boolean;
  isNeutral: boolean;
  isAnswered: boolean;
}

function getResponseWeights(response?: QuestionResponse): GradualContribution {
  if (!response) {
    return {
      weightA: 0,
      weightB: 0,
      convictionA: 0,
      convictionB: 0,
      isDecisive: false,
      isNeutral: false,
      isAnswered: false,
    };
  }

  if (response.scaleValue !== null && response.scaleValue !== undefined) {
    switch (response.scaleValue) {
      case 1:
        return {
          weightA: 1.0,
          weightB: 0.0,
          convictionA: 1.0,
          convictionB: 0.0,
          isDecisive: true,
          isNeutral: false,
          isAnswered: true,
        };
      case 2:
        return {
          weightA: 0.75,
          weightB: 0.25,
          convictionA: 0.45,
          convictionB: 0.0,
          isDecisive: false,
          isNeutral: false,
          isAnswered: true,
        };
      case 3:
        return {
          weightA: 0.5,
          weightB: 0.5,
          convictionA: 0.0,
          convictionB: 0.0,
          isDecisive: false,
          isNeutral: true,
          isAnswered: true,
        };
      case 4:
        return {
          weightA: 0.25,
          weightB: 0.75,
          convictionA: 0.0,
          convictionB: 0.45,
          isDecisive: false,
          isNeutral: false,
          isAnswered: true,
        };
      case 5:
        return {
          weightA: 0.0,
          weightB: 1.0,
          convictionA: 0.0,
          convictionB: 1.0,
          isDecisive: true,
          isNeutral: false,
          isAnswered: true,
        };
    }
  }

  if (response.choice === 'A') {
    return {
      weightA: 1.0,
      weightB: 0.0,
      convictionA: 1.0,
      convictionB: 0.0,
      isDecisive: true,
      isNeutral: false,
      isAnswered: true,
    };
  }
  if (response.choice === 'B') {
    return {
      weightA: 0.0,
      weightB: 1.0,
      convictionA: 0.0,
      convictionB: 1.0,
      isDecisive: true,
      isNeutral: false,
      isAnswered: true,
    };
  }

  return {
    weightA: 0,
    weightB: 0,
    convictionA: 0,
    convictionB: 0,
    isDecisive: false,
    isNeutral: false,
    isAnswered: false,
  };
}

function computeStrength(
  percent: number,
  clarityIndex: number
): 'Leve' | 'Moderada' | 'Clara' | 'Muito Forte' {
  if (percent >= 82 || clarityIndex >= 65) return 'Muito Forte';
  if (percent >= 68 || clarityIndex >= 38) return 'Clara';
  if (percent >= 56 || clarityIndex >= 14) return 'Moderada';
  return 'Leve';
}

interface DimensionAggregate {
  scoreA: number;
  scoreB: number;
  convictionA: number;
  convictionB: number;
  decisiveItemsCount: number;
  neutralItemsCount: number;
  answeredItemsCount: number;
}

function aggregateColumns(
  cols: number[],
  responses: Record<number, QuestionResponse>
): DimensionAggregate {
  let scoreA = 0;
  let scoreB = 0;
  let convictionA = 0;
  let convictionB = 0;
  let decisiveItemsCount = 0;
  let neutralItemsCount = 0;
  let answeredItemsCount = 0;

  for (const col of cols) {
    const qIds = COLUMN_QUESTIONS[col];
    for (const qId of qIds) {
      const c = getResponseWeights(responses[qId]);
      if (!c.isAnswered) continue;
      answeredItemsCount++;
      scoreA += c.weightA;
      scoreB += c.weightB;
      convictionA += c.convictionA;
      convictionB += c.convictionB;
      if (c.isDecisive) decisiveItemsCount++;
      if (c.isNeutral) neutralItemsCount++;
    }
  }

  return {
    scoreA: Math.round(scoreA * 100) / 100,
    scoreB: Math.round(scoreB * 100) / 100,
    convictionA: Math.round(convictionA * 100) / 100,
    convictionB: Math.round(convictionB * 100) / 100,
    decisiveItemsCount,
    neutralItemsCount,
    answeredItemsCount,
  };
}

function buildDimensionScore<
  LA extends 'E' | 'S' | 'T' | 'J',
  LB extends 'I' | 'N' | 'F' | 'P'
>(
  letterA: LA,
  letterB: LB,
  labelA: string,
  labelB: string,
  itemCount: number,
  agg: DimensionAggregate
): DimensionScore {
  const total = agg.scoreA + agg.scoreB;
  const percentA = total > 0 ? Math.round((agg.scoreA / total) * 100) : 50;
  const percentB = 100 - percentA;

  // Desempate profundo por convicção gradual (respostas extremas 1 vs 5) caso os pesos empatem
  const diff = agg.scoreA - agg.scoreB;
  const isWeightedTie = Math.abs(diff) <= 0.001;
  const isADominant = !isWeightedTie
    ? diff > 0
    : agg.convictionA >= agg.convictionB;
  const dominant = isADominant ? letterA : letterB;

  let tieBreakNote: string | undefined;
  if (isWeightedTie && agg.answeredItemsCount > 0) {
    if (Math.abs(agg.convictionA - agg.convictionB) > 0.001) {
      tieBreakNote = `Empate exato nos pesos (${letterA}/${letterB}): desempatado para ${dominant} pelo maior índice de convicção nas respostas extremas (1 vs 5).`;
    } else {
      tieBreakNote = `Empate exato nos pesos e na convicção (${letterA}/${letterB}): exibida a letra ${letterA} por regra padrão de desempate — na prática, há equilíbrio entre os dois polos.`;
    }
  }

  const completeness = itemCount > 0 ? Math.min(1, agg.answeredItemsCount / itemCount) : 0;
  const netDirectionalRatio = total > 0 ? Math.abs(agg.scoreA - agg.scoreB) / total : 0;
  const netConvictionRatio =
    agg.answeredItemsCount > 0
      ? Math.abs(agg.convictionA - agg.convictionB) / agg.answeredItemsCount
      : 0;
  const clarityIndex = Math.min(
    100,
    Math.round((netDirectionalRatio * 0.7 + netConvictionRatio * 0.3) * completeness * 100)
  );

  return {
    letterA,
    letterB,
    scoreA: Math.round(agg.scoreA * 10) / 10,
    scoreB: Math.round(agg.scoreB * 10) / 10,
    totalA: itemCount,
    totalB: itemCount,
    percentA,
    percentB,
    dominant,
    dominantLabel: isADominant ? labelA : labelB,
    strength: computeStrength(Math.max(percentA, percentB), clarityIndex),
    clarityIndex,
    convictionA: agg.convictionA,
    convictionB: agg.convictionB,
    decisiveItemsCount: agg.decisiveItemsCount,
    neutralItemsCount: agg.neutralItemsCount,
    ...(tieBreakNote ? { tieBreakNote } : {}),
  };
}

export function calculateKtsResult(
  responses: Record<number, QuestionResponse>,
  profile: UserProfile
): TestResult {
  const columnTallies: ColumnTally[] = [];

  for (let col = 1; col <= 7; col++) {
    const qIds = COLUMN_QUESTIONS[col];
    let scoreA = 0;
    let scoreB = 0;

    for (const qId of qIds) {
      const resp = responses[qId];
      const { weightA, weightB } = getResponseWeights(resp);
      scoreA += weightA;
      scoreB += weightB;
    }

    columnTallies.push({
      column: col,
      scoreA: Math.round(scoreA * 10) / 10,
      scoreB: Math.round(scoreB * 10) / 10,
      questionIds: qIds,
    });
  }

  // 1. Extraversion (E) vs Introversion (I) -> Coluna 1 (10 itens)
  const eiScore = buildDimensionScore(
    'E',
    'I',
    'Extroversão (Expressivo / Dinâmico)',
    'Introversão (Atento / Reflexivo)',
    10,
    aggregateColumns([1], responses)
  );

  // 2. Sensing (S) vs Intuition (N) -> Colunas 2 & 3 (20 itens)
  const snScore = buildDimensionScore(
    'S',
    'N',
    'Sensação (Observador / Factual)',
    'Intuição (Introspectivo / Conceitual)',
    20,
    aggregateColumns([2, 3], responses)
  );

  // 3. Thinking (T) vs Feeling (F) -> Colunas 4 & 5 (20 itens)
  const tfScore = buildDimensionScore(
    'T',
    'F',
    'Pensamento (Racional / Lógico)',
    'Sentimento (Afetuoso / Empático)',
    20,
    aggregateColumns([4, 5], responses)
  );

  // 4. Judging (J) vs Perceiving (P) -> Colunas 6 & 7 (20 itens)
  const jpScore = buildDimensionScore(
    'J',
    'P',
    'Julgamento (Organizado / Estruturado)',
    'Percepção (Adaptável / Espontâneo)',
    20,
    aggregateColumns([6, 7], responses)
  );

  const eiDominant = eiScore.dominant;
  const snDominant = snScore.dominant;
  const tfDominant = tfScore.dominant;
  const jpDominant = jpScore.dominant;

  const typeCode = `${eiDominant}${snDominant}${tfDominant}${jpDominant}`;

  let temperamentId: TemperamentId = 'SJ';
  if (snDominant === 'S' && jpDominant === 'P') {
    temperamentId = 'SP';
  } else if (snDominant === 'S' && jpDominant === 'J') {
    temperamentId = 'SJ';
  } else if (snDominant === 'N' && tfDominant === 'F') {
    temperamentId = 'NF';
  } else if (snDominant === 'N' && tfDominant === 'T') {
    temperamentId = 'NT';
  }

  const tempObj = TEMPERAMENTS[temperamentId];
  const roleObj = ROLE_LOOKUP[typeCode] || {
    rolePt: 'Perfil Personalizado',
    roleEn: 'Custom Profile',
    summary: 'Traços comportamentais singulares.',
  };

  return {
    id: `kts_${Date.now()}`,
    createdAt: new Date().toISOString(),
    profile,
    typeCode,
    temperamentId,
    temperamentName: tempObj.name,
    roleName: roleObj.rolePt,
    subtitle: tempObj.title,
    scores: {
      EI: eiScore,
      SN: snScore,
      TF: tfScore,
      JP: jpScore,
    },
    columnTallies,
    responses,
  };
}

export function getCompletedCount(responses: Record<number, QuestionResponse>): number {
  return Object.values(responses).filter(
    (r) => r.choice !== null || (r.scaleValue !== null && r.scaleValue !== undefined)
  ).length;
}

export function getFirstUnansweredId(responses: Record<number, QuestionResponse>): number | null {
  for (let i = 1; i <= 70; i++) {
    const r = responses[i];
    if (!r || (r.choice === null && (r.scaleValue === null || r.scaleValue === undefined))) {
      return i;
    }
  }
  return null;
}
