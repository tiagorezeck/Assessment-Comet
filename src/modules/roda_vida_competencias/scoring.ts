import {
  WHEEL_AREAS,
  AREA_EXPLANATIONS,
  PDI_TEMPLATES,
} from './data/lifeWheelData';
import {
  COMPETENCES,
  COMPETENCE_QUESTIONS,
} from './data/competenciesData';
import type {
  CompetenceActionPriority,
  CompetenceLevel,
  CompetenceScore,
  CrossWheelInsight,
  LifeWheelAreaScore,
  LifeWheelLevel,
  LifeWheelPdiPriority,
  RodaVidaCompetenciasResult,
} from './types';

export const INVERTED_COMPETENCE_QUESTION_IDS = [3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36];

export function classifyLifeWheelScore(avg: number): LifeWheelLevel {
  if (avg >= 8.0) return 'Forte';
  if (avg >= 6.0) return 'Bom';
  if (avg >= 4.0) return 'Atenção';
  return 'Crítico';
}

export function classifyCompetenceScore(score: number): CompetenceLevel {
  if (score < 5.0) return 'Em Desenvolvimento';
  if (score < 8.0) return 'Consistente';
  return 'Destaque';
}

export function correctCompetenceAnswer(questionId: number, rawScore: number): number {
  if (INVERTED_COMPETENCE_QUESTION_IDS.includes(questionId)) {
    return 6 - rawScore;
  }
  return rawScore;
}

export function calculateLifeWheelScores(
  wheelAnswers: Record<string, number>
): LifeWheelAreaScore[] {
  return WHEEL_AREAS.map((area) => {
    const values: number[] = [];
    area.questions.forEach((_, idx) => {
      const val = wheelAnswers[`${area.key}-${idx}`];
      if (typeof val === 'number' && val >= 0 && val <= 10) {
        values.push(val);
      }
    });
    const avg = values.length
      ? Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1))
      : 0;
    return {
      key: area.key,
      label: area.label,
      score: avg,
      level: classifyLifeWheelScore(avg),
      description: area.description,
      answeredCount: values.length,
      totalQuestions: area.questions.length,
    };
  });
}

export function calculateCompetenceScores(
  competenceAnswers: Record<number, number>
): CompetenceScore[] {
  return COMPETENCES.map((comp) => {
    const compQuestions = COMPETENCE_QUESTIONS.filter((q) => q.competenceId === comp.id);
    const details = compQuestions
      .map((q) => {
        const raw = competenceAnswers[q.id];
        if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 1 || raw > 5) {
          return null;
        }
        return {
          questionId: q.id,
          rawScore: raw,
          correctedScore: correctCompetenceAnswer(q.id, raw),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
    const sum = details.reduce((acc, item) => acc + item.correctedScore, 0);
    const rawAverage = details.length > 0 ? sum / details.length : 3;
    const clampedScore = Math.max(0, Math.min(10, ((rawAverage - 1) / 4) * 10));
    return {
      competenceId: comp.id,
      name: comp.name,
      rawAverage,
      finalScore: clampedScore,
      displayScore: clampedScore.toFixed(1),
      level: classifyCompetenceScore(clampedScore),
      answers: details,
    };
  });
}

function buildCompetenceSynthesis(scores: CompetenceScore[]): {
  strengths: CompetenceScore[];
  consistent: CompetenceScore[];
  development: CompetenceScore[];
  synthesis: string;
} {
  const strengths = scores.filter((s) => s.level === 'Destaque');
  const development = scores.filter((s) => s.level === 'Em Desenvolvimento');
  const consistent = scores.filter((s) => s.level === 'Consistente');

  let synthesis = '';
  if (strengths.length > 0 && development.length === 0) {
    synthesis = `Perfil com destaque marcante em ${strengths.length} competência(s) comportamental(is) e base consistente nas demais, indicando elevado alinhamento entre intenção e prática cotidiana.`;
  } else if (development.length > 0 && strengths.length > 0) {
    synthesis = `Você apresenta pontos fortes claros em ${strengths
      .map((s) => s.name)
      .slice(0, 2)
      .join(' e ')}, junto a prioridades objetivas de desenvolvimento em ${development
      .map((s) => s.name)
      .slice(0, 2)
      .join(' e ')}.`;
  } else if (development.length > 0 && strengths.length === 0) {
    synthesis = `O perfil concentra oportunidades importantes de evolução comportamental, com foco prioritário em estruturar hábitos consistentes que elevem segurança e resultados práticos.`;
  } else {
    synthesis = `Base consistente e equilibrada em todas as 12 competências avaliadas, sem lacunas agudas — ótimo ponto de partida para evolução incremental.`;
  }

  return { strengths, consistent, development, synthesis };
}

function buildCompetenceActionPlan(scores: CompetenceScore[]): CompetenceActionPriority[] {
  const weight = (lvl: CompetenceLevel) =>
    lvl === 'Em Desenvolvimento' ? 1 : lvl === 'Consistente' ? 2 : 3;
  const sorted = [...scores].sort((a, b) => {
    const diff = weight(a.level) - weight(b.level);
    return diff !== 0 ? diff : a.finalScore - b.finalScore;
  });

  return sorted.slice(0, 3).map((item) => {
    const info = COMPETENCES.find((c) => c.id === item.competenceId)!;
    return {
      competenceId: item.competenceId,
      name: item.name,
      finalScore: item.finalScore,
      displayScore: item.displayScore,
      level: item.level,
      objective: info.actionTemplate.objective,
      action: info.actionTemplate.action,
      frequency: info.actionTemplate.frequency,
      indicator: info.actionTemplate.indicator,
    };
  });
}

function buildLifeWheelPdiPriorities(
  attentionAreas: LifeWheelAreaScore[]
): LifeWheelPdiPriority[] {
  const list: LifeWheelPdiPriority[] = [];
  attentionAreas.forEach((area) => {
    const templates = PDI_TEMPLATES[area.key];
    if (templates && templates.length > 0) {
      const tpl = templates[0];
      list.push({
        areaKey: area.key,
        areaLabel: area.label,
        score: area.score,
        level: area.level,
        title: tpl.title,
        why: tpl.why,
        actionPlan: tpl.actionPlan,
        frequency: tpl.frequency,
        metric: tpl.metric,
        horizon: tpl.horizon,
      });
    } else {
      const exp = AREA_EXPLANATIONS[area.key];
      list.push({
        areaKey: area.key,
        areaLabel: area.label,
        score: area.score,
        level: area.level,
        title: `Fortalecimento de ${area.label}`,
        why: exp?.whatItIs || `Ampliar estabilidade e satisfação em ${area.label}.`,
        actionPlan:
          exp?.recommendedFocus ||
          'Adote um ritual diário de 15 minutos focado em um hábito concreto desta área.',
        frequency: 'Semanal',
        metric: `Elevar a nota de ${area.score.toFixed(1)} para ${Math.min(10, area.score + 2).toFixed(1)}.`,
        horizon: '90_dias',
      });
    }
  });
  return list;
}

function buildCrossWheelInsights(
  wheelScores: LifeWheelAreaScore[],
  wheelAverage: number,
  harmonyScore: number,
  competenceScores: CompetenceScore[],
  competenceAverage: number
): CrossWheelInsight[] {
  const insights: CrossWheelInsight[] = [];
  const getWheel = (key: string) => wheelScores.find((w) => w.key === key)?.score ?? 0;
  const getComp = (id: number) =>
    competenceScores.find((c) => c.competenceId === id)?.finalScore ?? 0;

  const saudeFisica = getWheel('saudeFisica');
  const saudeEmocional = getWheel('saudeEmocional');
  const lazer = getWheel('lazer');
  const carreira = getWheel('carreira');
  const financas = getWheel('financas');
  const planejamento = getComp(4);
  const ieConflitos = getComp(6);
  const lideranca = getComp(9);
  const aprendizagem = getComp(12);

  if (competenceAverage >= 7.0 && (saudeEmocional < 5.5 || lazer < 5.0)) {
    insights.push({
      type: 'alerta',
      title: 'Alta entrega profissional com risco de desgaste pessoal',
      description:
        'Suas competências estão em patamar elevado, mas saúde emocional ou lazer aparecem pressionados na Roda da Vida. Vale blindar tempo de recuperação para sustentar esse ritmo sem sobrecarga.',
    });
  }

  if (carreira >= 7.0 && financas < 5.5) {
    insights.push({
      type: 'oportunidade',
      title: 'Descompasso entre carreira e retorno financeiro',
      description:
        'Sua realização profissional supera com folga a satisfação financeira atual. Vale revisar precificação, prioridades de receita e organização do orçamento.',
    });
  }

  if (lideranca >= 7.5 && ieConflitos < 5.5) {
    insights.push({
      type: 'alerta',
      title: 'Liderança forte pedindo reforço em gestão emocional de conflitos',
      description:
        'Você demonstra iniciativa para conduzir pessoas, mas o manejo emocional em atritos ainda pode ser aprimorado com escuta ativa e pausas estratégicas antes de decisões tensas.',
    });
  }

  if (wheelAverage >= 7.0 && competenceAverage >= 7.0 && harmonyScore >= 7.0) {
    insights.push({
      type: 'forca',
      title: 'Equilíbrio sólido entre vida pessoal e competências práticas',
      description:
        'As duas rodas caminham juntas e com boa harmonia entre as áreas — um cenário raro que favorece projetos ambiciosos com bem-estar sustentável.',
    });
  }

  if (saudeFisica >= 7.5 && saudeEmocional >= 7.0) {
    insights.push({
      type: 'forca',
      title: 'Base de vitalidade física e emocional preservada',
      description:
        'Energia corporal e equilíbrio emocional estão sustentando seu desempenho e protegem contra oscilações de pressão no dia a dia.',
    });
  }

  if (planejamento < 5.5 && aprendizagem >= 7.0) {
    insights.push({
      type: 'oportunidade',
      title: 'Alta aprendizagem contínua — oportunidade de transformar estudo em execução',
      description:
        'Você busca evoluir constantemente, mas estruturar planejamento e acompanhamento semanal pode multiplicar o resultado prático do que você aprende.',
    });
  }

  if (insights.length === 0) {
    insights.push({
      type: 'oportunidade',
      title: 'Evolução integrada por pequenas alavancas',
      description:
        'Suas notas nas duas rodas mostram distribuição relativamente uniforme. Foque nos 2 pilares mais baixos da Roda da Vida e nas 2 competências prioritárias nos próximos 30 a 90 dias.',
    });
  }

  return insights;
}

export function computeRodaVidaCompetenciasResult(
  wheelAnswers: Record<string, number>,
  competenceAnswers: Record<number, number>
): RodaVidaCompetenciasResult {
  const wheelScores = calculateLifeWheelScores(wheelAnswers);
  const wheelAverage = wheelScores.length
    ? Number((wheelScores.reduce((acc, s) => acc + s.score, 0) / wheelScores.length).toFixed(1))
    : 0;

  const variance = wheelScores.length
    ? wheelScores.reduce((acc, s) => acc + Math.pow(s.score - wheelAverage, 2), 0) /
      wheelScores.length
    : 0;
  const stdDev = Math.sqrt(variance);
  const harmonyScore = Math.max(1, Number((10 - stdDev * 1.5).toFixed(1)));

  const sortedWheel = [...wheelScores].sort((a, b) => b.score - a.score);
  const wheelStrengths = sortedWheel.slice(0, 3);
  const wheelAttentionAreas = [...sortedWheel].reverse().slice(0, 3);
  const wheelPdiPriorities = buildLifeWheelPdiPriorities(wheelAttentionAreas);

  const competenceScores = calculateCompetenceScores(competenceAnswers);
  const competenceAverage = competenceScores.length
    ? Number(
        (
          competenceScores.reduce((acc, s) => acc + s.finalScore, 0) /
          competenceScores.length
        ).toFixed(1)
      )
    : 0;

  const {
    strengths: competenceStrengths,
    consistent: competenceConsistent,
    development: competenceDevelopment,
    synthesis: competenceSynthesis,
  } = buildCompetenceSynthesis(competenceScores);
  const competenceActionPlan = buildCompetenceActionPlan(competenceScores);

  const crossInsights = buildCrossWheelInsights(
    wheelScores,
    wheelAverage,
    harmonyScore,
    competenceScores,
    competenceAverage
  );

  const overallSummary = `Na Roda da Vida, sua média geral foi ${wheelAverage.toFixed(
    1
  )}/10 com índice de harmonia ${harmonyScore.toFixed(
    1
  )}/10 (destaques: ${wheelStrengths
    .slice(0, 2)
    .map((s) => s.label)
    .join(' e ')}). Na Roda das Competências, a média foi ${competenceAverage.toFixed(
    1
  )}/10 (${competenceStrengths.length} em destaque, ${competenceConsistent.length} consistentes e ${competenceDevelopment.length} em desenvolvimento).`;

  return {
    completedAt: new Date().toISOString(),
    wheelAnswers,
    competenceAnswers,
    wheelScores,
    wheelAverage,
    harmonyScore,
    wheelStrengths,
    wheelAttentionAreas,
    wheelPdiPriorities,
    competenceScores,
    competenceAverage,
    competenceStrengths,
    competenceConsistent,
    competenceDevelopment,
    competenceSynthesis,
    competenceActionPlan,
    overallSummary,
    crossInsights,
  };
}

export const TOTAL_LIFE_WHEEL_QUESTIONS = WHEEL_AREAS.reduce(
  (sum, area) => sum + area.questions.length,
  0
);
export const TOTAL_COMPETENCE_QUESTIONS = COMPETENCE_QUESTIONS.length;
export const TOTAL_COMBINED_QUESTIONS =
  TOTAL_LIFE_WHEEL_QUESTIONS + TOTAL_COMPETENCE_QUESTIONS;
