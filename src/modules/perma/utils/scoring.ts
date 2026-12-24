import { PermaScores, PillarKey } from '../types/perma';

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Official Butler & Kern (2016) PERMA-Profiler scoring algorithm.
 * Each domain score is the arithmetic mean of its 3 items (0–10 scale).
 * Overall Well-being is the mean of the 15 core PERMA items + item 23 (Overall Happiness) = 16 items.
 */
export function calculateOfficialPermaScores(answers: Record<string, number>): PermaScores {
  const getValid = (id: string): number | null => {
    const val = answers[id];
    return typeof val === 'number' && Number.isFinite(val) && val >= 0 && val <= 10 ? val : null;
  };
  const meanOf = (ids: string[]): number => {
    let sum = 0;
    let count = 0;
    for (const id of ids) {
      const val = getValid(id);
      if (val !== null) {
        sum += val;
        count++;
      }
    }
    return count > 0 ? sum / count : 0;
  };

  // Core 5 PERMA pillars (3 items each)
  const posRaw = meanOf(['q3', 'q13', 'q22']);
  const engRaw = meanOf(['q2', 'q10', 'q17']);
  const relRaw = meanOf(['q8', 'q19', 'q21']);
  const meaRaw = meanOf(['q7', 'q9', 'q20']);
  const accRaw = meanOf(['q1', 'q5', 'q15']);

  // Supplementary indicators
  const negRaw = meanOf(['q4', 'q14', 'q16']);
  const healthRaw = meanOf(['q6', 'q12', 'q18']);
  const lonelinessRaw = getValid('q11') ?? 0;
  const happinessRaw = getValid('q23') ?? 0;

  // Official Overall Well-Being = mean of the 15 core PERMA items + q23 (16 items total)
  const overallRaw = meanOf([
    'q1', 'q2', 'q3', 'q5',
    'q7', 'q8', 'q9', 'q10',
    'q13', 'q15', 'q17', 'q19',
    'q20', 'q21', 'q22', 'q23',
  ]);

  const pos = roundOneDecimal(posRaw);
  const eng = roundOneDecimal(engRaw);
  const rel = roundOneDecimal(relRaw);
  const mea = roundOneDecimal(meaRaw);
  const acc = roundOneDecimal(accRaw);
  const overall = roundOneDecimal(overallRaw);
  const neg = roundOneDecimal(negRaw);
  const health = roundOneDecimal(healthRaw);
  const loneliness = roundOneDecimal(lonelinessRaw);
  const happiness = roundOneDecimal(happinessRaw);

  const pillars: { key: PillarKey; val: number }[] = [
    { key: 'pos', val: posRaw },
    { key: 'eng', val: engRaw },
    { key: 'rel', val: relRaw },
    { key: 'mea', val: meaRaw },
    { key: 'acc', val: accRaw },
  ];
  pillars.sort((a, b) => a.val - b.val);
  const lowestPillar = pillars[0].key;

  const who5Keys = ['who5_1', 'who5_2', 'who5_3', 'who5_4', 'who5_5'];
  const hasWho5 = who5Keys.every(
    (k) => typeof answers[k] === 'number' && !Number.isNaN(answers[k])
  );

  let who5: PermaScores['who5'];
  if (hasWho5) {
    const rawSum = who5Keys.reduce((acc, k) => acc + Math.max(0, Math.min(5, answers[k])), 0);
    const percentage = Math.round(rawSum * 4);
    if (percentage <= 28) {
      who5 = {
        rawSum,
        percentage,
        label: 'Bem-Estar Muito Reduzido',
        tone: 'alert',
        description:
          'Pontuação igual ou abaixo de 28/100 (Topp et al., 2015) indica cansaço emocional forte nas últimas 2 semanas e sugere buscar apoio profissional ou acolhimento.',
      };
    } else if (percentage <= 50) {
      who5 = {
        rawSum,
        percentage,
        label: 'Bem-Estar Reduzido (Atenção)',
        tone: 'caution',
        description:
          'Pontuação entre 29 e 50/100 aponta queda de energia e de ânimo nas últimas 2 semanas, pedindo pausas de recuperação e acompanhamento de perto.',
      };
    } else {
      who5 = {
        rawSum,
        percentage,
        label: 'Bem-Estar Preservado',
        tone: 'positive',
        description:
          'Pontuação acima de 50/100 mostra bom humor, energia física e disposição preservados nas últimas duas semanas.',
      };
    }
  }

  return {
    pos,
    eng,
    rel,
    mea,
    acc,
    overall,
    neg,
    health,
    loneliness,
    happiness,
    lowestPillar,
    ...(who5 ? { who5 } : {}),
  };
}

/**
 * Normalizes any legacy history record stored before the 23/28-item upgrade.
 */
export function normalizeScoresRecord(raw: Partial<PermaScores>): PermaScores {
  const pos = typeof raw.pos === 'number' ? raw.pos : 0;
  const eng = typeof raw.eng === 'number' ? raw.eng : 0;
  const rel = typeof raw.rel === 'number' ? raw.rel : 0;
  const mea = typeof raw.mea === 'number' ? raw.mea : 0;
  const acc = typeof raw.acc === 'number' ? raw.acc : 0;
  const overall =
    typeof raw.overall === 'number'
      ? raw.overall
      : roundOneDecimal((pos + eng + rel + mea + acc) / 5);

  const pillars: { key: PillarKey; val: number }[] = [
    { key: 'pos', val: pos },
    { key: 'eng', val: eng },
    { key: 'rel', val: rel },
    { key: 'mea', val: mea },
    { key: 'acc', val: acc },
  ];
  pillars.sort((a, b) => a.val - b.val);

  return {
    pos,
    eng,
    rel,
    mea,
    acc,
    overall,
    neg: typeof raw.neg === 'number' ? raw.neg : 0,
    health: typeof raw.health === 'number' ? raw.health : 0,
    loneliness: typeof raw.loneliness === 'number' ? raw.loneliness : 0,
    happiness: typeof raw.happiness === 'number' ? raw.happiness : overall,
    lowestPillar: raw.lowestPillar || pillars[0].key,
    ...(raw.who5 ? { who5: raw.who5 } : {}),
  };
}
