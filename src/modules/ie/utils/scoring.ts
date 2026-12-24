import { DimensionId, ClassificationBand, DimensionScore, LikertValue } from '../types/assessment';
import { DIMENSIONS, DIMENSIONS_LIST } from '../data/questions';

export const SCORE_BANDS: {
  min: number;
  max: number;
  label: ClassificationBand;
  description: string;
  colorClass: string;
  badgeBg: string;
  hex: string;
}[] = [
  {
    min: 8,
    max: 14,
    label: 'Muito baixo',
    description: 'Área que pede mais atenção para perceber e lidar com as próprias emoções',
    colorClass: 'text-rose-600 dark:text-rose-400',
    badgeBg: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25',
    hex: '#F43F5E'
  },
  {
    min: 15,
    max: 20,
    label: 'Baixo',
    description: 'Habilidade que aparece em momentos pontuais, mas ainda oscila no dia a dia',
    colorClass: 'text-amber-600 dark:text-amber-400',
    badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
    hex: '#F59E0B'
  },
  {
    min: 21,
    max: 27,
    label: 'Em desenvolvimento',
    description: 'Habilidade em construção, ficando cada vez mais firme na rotina',
    colorClass: 'text-sky-600 dark:text-sky-400',
    badgeBg: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25',
    hex: '#38BDF8'
  },
  {
    min: 28,
    max: 34,
    label: 'Alto',
    description: 'Comportamento consistente e bem presente no cotidiano',
    colorClass: 'text-emerald-600 dark:text-emerald-400',
    badgeBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    hex: '#34D399'
  },
  {
    min: 35,
    max: 40,
    label: 'Muito alto',
    description: 'Ponto forte consolidado e muito presente na forma como você age',
    colorClass: 'text-orange-600 dark:text-orange-400',
    badgeBg: 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/25',
    hex: '#FB923C'
  }
];

export function getClassificationBand(score: number): ClassificationBand {
  if (score <= 14) return 'Muito baixo';
  if (score <= 20) return 'Baixo';
  if (score <= 27) return 'Em desenvolvimento';
  if (score <= 34) return 'Alto';
  return 'Muito alto';
}

export function getBandMetadata(classification: ClassificationBand) {
  return SCORE_BANDS.find(b => b.label === classification) || SCORE_BANDS[2];
}

export function calculateDimensionScores(answers: Record<number, LikertValue>): Record<DimensionId, DimensionScore> {
  const result: Partial<Record<DimensionId, DimensionScore>> = {};

  for (const dim of DIMENSIONS_LIST) {
    let validSum = 0;
    let validCount = 0;
    for (let qId = dim.questionStart; qId <= dim.questionEnd; qId++) {
      const val = answers[qId];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 1 && val <= 5) {
        validSum += val;
        validCount++;
      }
    }

    const totalItems = dim.questionEnd - dim.questionStart + 1;
    const score = validCount > 0 ? Math.round((validSum / validCount) * totalItems) : totalItems * 3;
    const minScore = totalItems;
    const span = totalItems * 4;
    const classification = getClassificationBand(score);
    result[dim.id] = {
      dimensionId: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      score,
      classification,
      metaphor: dim.metaphor,
      percentage: Math.max(0, Math.min(100, Math.round(((score - minScore) / span) * 100)))
    };
  }

  return result as Record<DimensionId, DimensionScore>;
}

export function compareDimensionsDescriptive(scores: Record<DimensionId, DimensionScore>): {
  highest: DimensionScore[];
  lowest: DimensionScore[];
  summaryText: string;
} {
  const list = Object.values(scores).sort((a, b) => b.score - a.score);
  const maxScore = list[0].score;
  const minScore = list[list.length - 1].score;

  const highest = list.filter(s => s.score === maxScore || s.score >= maxScore - 2);
  const lowest = list.filter(s => s.score === minScore || s.score <= minScore + 2);

  const getCanonName = (s: DimensionScore) => DIMENSIONS[s.dimensionId]?.name ?? s.name;
  const highestNames = highest.map(getCanonName).join(' e ');
  const lowestNames = lowest.map(getCanonName).join(' e ');

  const pillarBehavior: Record<DimensionId, string> = {
    autoconsciencia: 'percebe rápido o que está sentindo e o que dispara suas reações antes de agir',
    gestao: 'controla impulsos sob pressão e recupera a calma com mais facilidade após contratempos',
    automotivacao: 'mantém energia e persistência diante de obstáculos para cumprir metas importantes',
    empatia: 'capta com sensibilidade o estado emocional e o ponto de vista das outras pessoas',
    habilidades_sociais: 'conduz conversas difíceis, constrói alianças e coopera bem em equipe',
  };
  const topDim = list[0];
  const lowDim = list[list.length - 1];

  let summaryText = '';
  if (maxScore - minScore <= 4) {
    summaryText = `Seu perfil de Inteligência Emocional está equilibrado nos 5 pilares (entre ${minScore} e ${maxScore} de 40 pontos), liderado por ${getCanonName(topDim)} (${topDim.score}/40 · ${topDim.classification}). Na prática, você ${pillarBehavior[topDim.dimensionId]} enquanto sustenta nível parecido nas demais habilidades.`;
  } else {
    summaryText = `Sua Inteligência Emocional tem maior força em ${highestNames} (${maxScore}/40 · ${topDim.classification}) e menor pontuação em ${lowestNames} (${minScore}/40 · ${lowDim.classification}). Na prática, você ${pillarBehavior[topDim.dimensionId]}, mas pode encontrar mais atrito ou desgaste justamente na frente de ${getCanonName(lowDim)}.`;
  }

  return {
    highest,
    lowest,
    summaryText
  };
}
