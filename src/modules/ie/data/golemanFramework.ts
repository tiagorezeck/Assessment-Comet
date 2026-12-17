import { ClassificationBand, DimensionId, DimensionScore, LikertValue } from '../types/assessment';
import { DIMENSIONS_LIST, QUESTIONS } from './questions';
import { INTERPRETATIONS } from './interpretations';
import { getClassificationBand } from '../utils/scoring';

export type GolemanPillarGroup = 'pessoal' | 'social';

export interface GolemanDimensionFramework {
  dimensionId: DimensionId;
  group: GolemanPillarGroup;
  groupLabel: string;
  golemanOriginalTerm: string;
  coreQuestion: string;
  subcompetencies: Array<{
    name: string;
    description: string;
  }>;
  behavioralCueHigh: string;
  behavioralCueLow: string;
}

export const GOLEMAN_META_GROUPS: Record<
  GolemanPillarGroup,
  {
    id: GolemanPillarGroup;
    title: string;
    subtitle: string;
    dimensionIds: DimensionId[];
    description: string;
    colorHex: string;
  }
> = {
  pessoal: {
    id: 'pessoal',
    title: 'Competência Pessoal (Domínio de Si)',
    subtitle: 'Autoconsciência · Autogestão (Gestão Emocional) · Automotivação',
    dimensionIds: ['autoconsciencia', 'gestao', 'automotivacao'],
    description:
      'No modelo de Daniel Goleman, a Competência Pessoal determina como você gerencia a si mesmo: perceber o que sente em tempo real, regular impulsos sob pressão e direcionar energia com propósito e resiliência.',
    colorHex: '#F43F5E',
  },
  social: {
    id: 'social',
    title: 'Competência Social (Gestão de Relações)',
    subtitle: 'Empatia · Habilidades Sociais',
    dimensionIds: ['empatia', 'habilidades_sociais'],
    description:
      'A Competência Social determina como você lida com os relacionamentos: sintonizar sentimentos e necessidades dos outros (Empatia) e transformar essa leitura em diálogo, cooperação e influência construtiva.',
    colorHex: '#0EA5E9',
  },
};

export const GOLEMAN_DIMENSIONS_FRAMEWORK: Record<DimensionId, GolemanDimensionFramework> = {
  autoconsciencia: {
    dimensionId: 'autoconsciencia',
    group: 'pessoal',
    groupLabel: 'Competência Pessoal',
    golemanOriginalTerm: 'Self-Awareness (Autoconsciência)',
    coreQuestion: 'Eu percebo o que sinto agora e como isso afeta minhas escolhas?',
    subcompetencies: [
      {
        name: 'Autoconsciência Emocional',
        description: 'Reconhecer emoções, sinais físicos e gatilhos no momento em que surgem.',
      },
      {
        name: 'Autoavaliação Precisa',
        description: 'Ter clareza realista sobre forças, limites e padrões de reação recorrentes.',
      },
      {
        name: 'Autoconfiança Calibrada',
        description: 'Segurança fundamentada nas próprias capacidades sem negar pontos cegos.',
      },
    ],
    behavioralCueHigh: 'Nota alterações de humor cedo e nomeia com precisão o que disparou a reação.',
    behavioralCueLow: 'Só percebe irritação ou desgaste depois de já ter reagido ou acumulado cansaço.',
  },
  gestao: {
    dimensionId: 'gestao',
    group: 'pessoal',
    groupLabel: 'Competência Pessoal',
    golemanOriginalTerm: 'Self-Regulation (Autogestão / Gestão das Emoções)',
    coreQuestion: 'Consigo sustentar a lucidez e conter impulsos quando o ambiente aperta?',
    subcompetencies: [
      {
        name: 'Autocontrole Emocional',
        description: 'Gerenciar emoções perturbadoras e impulsos sem explosões ou bloqueios.',
      },
      {
        name: 'Confiabilidade & Integridade',
        description: 'Manter coerência e transparência mesmo em situações desconfortáveis.',
      },
      {
        name: 'Adaptabilidade',
        description: 'Ajustar a postura com flexibilidade diante de mudanças e contratempos.',
      },
    ],
    behavioralCueHigh: 'Cria um intervalo entre o estímulo tenso e a resposta, recuperando o centro rapidamente.',
    behavioralCueLow: 'Oscila entre respostas impulsivas ou contenção rígida que gera desgaste silencioso.',
  },
  automotivacao: {
    dimensionId: 'automotivacao',
    group: 'pessoal',
    groupLabel: 'Competência Pessoal',
    golemanOriginalTerm: 'Motivation (Automotivação)',
    coreQuestion: 'Sustento energia e disciplina mesmo quando faltam incentivos externos?',
    subcompetencies: [
      {
        name: 'Impulso de Realização',
        description: 'Buscar padrão de excelência e melhoria contínua nas entregas.',
      },
      {
        name: 'Comprometimento & Iniciativa',
        description: 'Agir com senso de propósito e antecipar soluções diante de obstáculos.',
      },
      {
        name: 'Otimismo Persistente',
        description: 'Tratar erros como aprendizado prático e manter o avanço após contratempos.',
      },
    ],
    behavioralCueHigh: 'Mantém constância em metas de médio prazo e aprende com erros sem paralisar.',
    behavioralCueLow: 'Depende de prazos emergenciais ou estímulo externo para vencer a procrastinação.',
  },
  empatia: {
    dimensionId: 'empatia',
    group: 'social',
    groupLabel: 'Competência Social',
    golemanOriginalTerm: 'Empathy (Empatia)',
    coreQuestion: 'Capto o clima emocional, os sinais não verbais e a perspectiva do outro?',
    subcompetencies: [
      {
        name: 'Compreensão dos Outros',
        description: 'Perceber sentimentos, tom de voz e motivações sem precisar de explicação longa.',
      },
      {
        name: 'Orientação para Apoiar',
        description: 'Antecipar necessidades legítimas e desenvolver pessoas com escuta ativa.',
      },
      {
        name: 'Consciência Social & Diversidade',
        description: 'Ler dinâmicas do grupo e respeitar visões de mundo distintas da sua.',
      },
    ],
    behavioralCueHigh: 'Ajusta a abordagem após captar sinais sutis de desconforto ou hesitação alheia.',
    behavioralCueLow: 'Foca no argumento lógico ou na tarefa, deixando passar o estado emocional do interlocutor.',
  },
  habilidades_sociais: {
    dimensionId: 'habilidades_sociais',
    group: 'social',
    groupLabel: 'Competência Social',
    golemanOriginalTerm: 'Social Skills (Habilidades Sociais)',
    coreQuestion: 'Transformo minha percepção emocional em diálogo, acordos e cooperação?',
    subcompetencies: [
      {
        name: 'Comunicação & Influência',
        description: 'Transmitir ideias com clareza e mobilizar pessoas respeitando o contexto.',
      },
      {
        name: 'Gestão de Conflitos',
        description: 'Conduzir conversas difíceis e divergências em direção a acordos viáveis.',
      },
      {
        name: 'Colaboração & Vínculos',
        description: 'Construir confiança mútua e clima cooperativo com diferentes perfis.',
      },
    ],
    behavioralCueHigh: 'Constrói pontes em negociações tensas e oferece feedbacks firmes sem romper vínculos.',
    behavioralCueLow: 'Evita conversas difíceis ou comunica de maneira ríspida quando há discordância.',
  },
};

export interface GolemanMetaAnalysis {
  personalAvgScore: number;
  personalPct: number;
  socialAvgScore: number;
  socialPct: number;
  personalAvgNormalized: number;
  socialAvgNormalized: number;
  balanceGapPts: number;
  dominantAxis: 'equilibrado' | 'pessoal' | 'social';
  narrative: string;
  overallMeanScore: number;
  deviations: Array<{
    dimensionId: DimensionId;
    name: string;
    shortName: string;
    score: number;
    diffFromMean: number;
    group: GolemanPillarGroup;
  }>;
  fiveAreasComparison: Array<{
    dimensionId: DimensionId;
    order: number;
    rank: number;
    name: string;
    shortName: string;
    group: GolemanPillarGroup;
    groupLabel: string;
    score: number;
    percentage: number;
    normalizedPct: number;
    classification: ClassificationBand;
    questionRange: string;
    whatItMeasures: string;
    resultExplanation: string;
    coreQuestion: string;
  }>;
  responseDistribution: Array<{
    dimensionId: DimensionId;
    shortName: string;
    counts: Record<1 | 2 | 3 | 4 | 5, number>;
    totalAnswered: number;
  }>;
}

export function computeGolemanAnalytics(
  scores: Record<DimensionId, DimensionScore>,
  answers: Record<number, LikertValue>
): GolemanMetaAnalysis {
  const personalDims = GOLEMAN_META_GROUPS.pessoal.dimensionIds.map((id) => scores[id]);
  const socialDims = GOLEMAN_META_GROUPS.social.dimensionIds.map((id) => scores[id]);

  const personalAvgScore =
    personalDims.reduce((acc, d) => acc + (d?.score ?? 8), 0) / personalDims.length;
  const socialAvgScore =
    socialDims.reduce((acc, d) => acc + (d?.score ?? 8), 0) / socialDims.length;

  const personalPct = Math.round((personalAvgScore / 40) * 100);
  const socialPct = Math.round((socialAvgScore / 40) * 100);

  // Normalized 0..100 on the 8..40 scale
  const personalAvgNormalized = Math.round(((personalAvgScore - 8) / 32) * 100);
  const socialAvgNormalized = Math.round(((socialAvgScore - 8) / 32) * 100);
  const balanceGapPts = Number((personalAvgScore - socialAvgScore).toFixed(1));

  let dominantAxis: 'equilibrado' | 'pessoal' | 'social' = 'equilibrado';
  let narrative = '';

  if (Math.abs(balanceGapPts) <= 2.5) {
    dominantAxis = 'equilibrado';
    narrative = `Seu perfil apresenta sintonia equilibrada entre Competência Pessoal (${personalAvgScore.toFixed(1)}/40) e Competência Social (${socialAvgScore.toFixed(1)}/40). Na teoria de Daniel Goleman, essa simetria indica que seu domínio interno de emoções e propósitos caminha junto com sua capacidade de ler pessoas e conduzir relações.`;
  } else if (balanceGapPts > 2.5) {
    dominantAxis = 'pessoal';
    narrative = `Sua Competência Pessoal (${personalAvgScore.toFixed(1)}/40) supera a Competência Social (${socialAvgScore.toFixed(1)}/40) por ${Math.abs(balanceGapPts).toFixed(1)} pts em média. Você demonstra maior solidez na autopercepção, foco e controle interno, tendo como principal alavanca converter essa clareza interior em escuta empática e articulação social mais visível.`;
  } else {
    dominantAxis = 'social';
    narrative = `Sua Competência Social (${socialAvgScore.toFixed(1)}/40) supera a Competência Pessoal (${personalAvgScore.toFixed(1)}/40) por ${Math.abs(balanceGapPts).toFixed(1)} pts em média. Você lê bem pessoas e conduz conexões com naturalidade, mas precisa zelar pela sua própria autorregulação, pausa emocional e energia interna para não se desgastar cuidando do entorno.`;
  }

  const allScores = DIMENSIONS_LIST.map((d) => scores[d.id]?.score ?? 8);
  const overallMeanScore = allScores.reduce((a, b) => a + b, 0) / allScores.length;

  const deviations = DIMENSIONS_LIST.map((dim) => {
    const s = scores[dim.id]?.score ?? 8;
    return {
      dimensionId: dim.id,
      name: dim.name,
      shortName: dim.shortName,
      score: s,
      diffFromMean: Number((s - overallMeanScore).toFixed(1)),
      group: GOLEMAN_DIMENSIONS_FRAMEWORK[dim.id].group,
    };
  });

  const responseDistribution = DIMENSIONS_LIST.map((dim) => {
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalAnswered = 0;
    QUESTIONS.filter((q) => q.dimensionId === dim.id).forEach((q) => {
      const val = answers?.[q.id];
      if (val && val >= 1 && val <= 5) {
        counts[val as 1 | 2 | 3 | 4 | 5] += 1;
        totalAnswered += 1;
      }
    });
    return {
      dimensionId: dim.id,
      shortName: dim.shortName,
      counts,
      totalAnswered,
    };
  });

  const rankedIds = [...DIMENSIONS_LIST]
    .sort((a, b) => (scores[b.id]?.score ?? 8) - (scores[a.id]?.score ?? 8))
    .map((d) => d.id);

  const fiveAreasComparison = DIMENSIONS_LIST.map((dim) => {
    const raw = scores[dim.id];
    const scoreVal = raw?.score ?? 8;
    const classification = raw?.classification ?? getClassificationBand(scoreVal);
    const fw = GOLEMAN_DIMENSIONS_FRAMEWORK[dim.id];
    const interp = INTERPRETATIONS[dim.id]?.[classification];
    return {
      dimensionId: dim.id,
      order: dim.order,
      rank: rankedIds.indexOf(dim.id) + 1,
      name: dim.name,
      shortName: dim.shortName,
      group: fw.group,
      groupLabel: fw.groupLabel,
      score: scoreVal,
      percentage: Math.round((scoreVal / 40) * 100),
      normalizedPct: Math.max(0, Math.min(100, Math.round(((scoreVal - 8) / 32) * 100))),
      classification,
      questionRange: `Q${dim.questionStart}–Q${dim.questionEnd}`,
      whatItMeasures: dim.description,
      resultExplanation:
        interp?.oQueSugere || (scoreVal >= 28 ? fw.behavioralCueHigh : fw.behavioralCueLow),
      coreQuestion: fw.coreQuestion,
    };
  });

  return {
    personalAvgScore,
    personalPct,
    socialAvgScore,
    socialPct,
    personalAvgNormalized,
    socialAvgNormalized,
    balanceGapPts,
    dominantAxis,
    narrative,
    overallMeanScore,
    deviations,
    fiveAreasComparison,
    responseDistribution,
  };
}
