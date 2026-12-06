import { DIMENSIONS_META } from '../data/dimensionsMeta';
import { SITUATIONS } from '../data/situations';
import {
  ActionPlanItem,
  AssessmentReport,
  DimensionId,
  DimensionScore,
  ReflectionAnswer,
  SituationCategory,
  SituationResponse,
  TriggerAnalysis
} from '../types/reacao';
import {
  ALGORITHM_VERSION,
  calculateDimensionOpportunities,
  getMatrixEntry,
  MATRIX_VERSION
} from './scoringMatrix';

export function calculateAssessmentReport(
  responses: SituationResponse[],
  reflectionAnswers: ReflectionAnswer[] = [],
  participantName: string = 'Participante'
): AssessmentReport {
  const opportunities = calculateDimensionOpportunities();

  const rawScores: Record<DimensionId, number> = {
    confrontacao_reativa: 0,
    externalizacao_responsabilidade: 0,
    retraimento_evitacao: 0,
    autodirecionamento_reacao: 0,
    foco_obstaculo: 0,
    reorganizacao_solucao: 0,
    regulacao_antes_resposta: 0,
    flexibilidade_resposta: 0
  };

  responses.forEach((resp) => {
    const entry = getMatrixEntry(resp.situationId, resp.selectedAlternativeId);
    if (!entry) return;

    rawScores[entry.primaryDimension] += entry.weight;

    if (entry.secondaryDimension) {
      rawScores[entry.secondaryDimension] += 0.5 * entry.weight;
    }
  });

  const scores: Record<DimensionId, DimensionScore> = {} as Record<DimensionId, DimensionScore>;
  const allDimensionIds = Object.keys(DIMENSIONS_META) as DimensionId[];

  allDimensionIds.forEach((dimId) => {
    const raw = Number(rawScores[dimId].toFixed(1));
    const maxRaw = opportunities[dimId].maxRawScore;
    const normalized = Math.min(100, Math.max(0, Math.round((raw / (maxRaw || 1)) * 100)));

    let experimentalBand: DimensionScore['experimentalBand'] = 'Faixa Intermediária';
    if (normalized < 35) {
      experimentalBand = 'Faixa Baixa';
    } else if (normalized > 65) {
      experimentalBand = 'Faixa Evidenciada';
    }

    scores[dimId] = {
      dimensionId: dimId,
      name: DIMENSIONS_META[dimId].name,
      rawScore: raw,
      maxPossibleRaw: maxRaw,
      normalizedScore: normalized,
      opportunityCount: opportunities[dimId].count,
      experimentalBand
    };
  });

  const sortedDimensions = [...Object.values(scores)].sort(
    (a, b) => b.normalizedScore - a.normalizedScore
  );

  const reactiveIds: DimensionId[] = [
    'confrontacao_reativa',
    'externalizacao_responsabilidade',
    'retraimento_evitacao',
    'autodirecionamento_reacao',
    'foco_obstaculo'
  ];

  const constructiveIds: DimensionId[] = [
    'reorganizacao_solucao',
    'regulacao_antes_resposta',
    'flexibilidade_resposta'
  ];

  const predominantReactive =
    sortedDimensions.find((d) => reactiveIds.includes(d.dimensionId)) || sortedDimensions[0];

  const predominantConstructive =
    sortedDimensions.find((d) => constructiveIds.includes(d.dimensionId)) || sortedDimensions[1];

  const categoryGroups: Record<SituationCategory, SituationResponse[]> = {
    'Crítica e Avaliação': [],
    'Contrariedade e Discordância': [],
    'Controle e Imprevistos': [],
    'Acordos e Convivência': [],
    'Justiça e Reconhecimento': [],
    'Obstáculos e Prazos': []
  };

  responses.forEach((resp) => {
    const situation = SITUATIONS.find((s) => s.id === resp.situationId);
    if (situation) {
      categoryGroups[situation.category].push(resp);
    }
  });

  const triggersAnalysis: TriggerAnalysis[] = (
    Object.keys(categoryGroups) as SituationCategory[]
  ).map((category) => {
    const groupResponses = categoryGroups[category];
    const dimCount: Partial<Record<DimensionId, number>> = {};
    let totalIntensity = 0;
    let countIntensity = 0;
    let totalFrequency = 0;
    let countFrequency = 0;

    groupResponses.forEach((r) => {
      const entry = getMatrixEntry(r.situationId, r.selectedAlternativeId);
      if (entry) {
        dimCount[entry.primaryDimension] = (dimCount[entry.primaryDimension] || 0) + 1;
      }
      if (typeof r.emotionalIntensity === 'number') {
        totalIntensity += r.emotionalIntensity;
        countIntensity++;
      }
      if (typeof r.reactionFrequency === 'number') {
        totalFrequency += r.reactionFrequency;
        countFrequency++;
      }
    });

    let dominantDim: DimensionId = 'reorganizacao_solucao';
    let maxDimCount = -1;
    (Object.entries(dimCount) as [DimensionId, number][]).forEach(([dim, count]) => {
      if (count > maxDimCount) {
        maxDimCount = count;
        dominantDim = dim;
      }
    });

    return {
      category,
      count: groupResponses.length,
      dominantDimension: dominantDim,
      dominantDimensionName: DIMENSIONS_META[dominantDim]?.name || dominantDim,
      averageIntensity: countIntensity > 0 ? Number((totalIntensity / countIntensity).toFixed(1)) : null,
      averageFrequency: countFrequency > 0 ? Number((totalFrequency / countFrequency).toFixed(1)) : null
    };
  });

  const actionPlan = generateActionPlan(predominantReactive.dimensionId, predominantConstructive.dimensionId);

  const reflectionObservations: string[] = [];
  reflectionAnswers.forEach((ans) => {
    if (ans.selectedOption && !ans.selectedOption.includes('Prefiro não')) {
      reflectionObservations.push(
        `Na dimensão "${ans.category}", você destacou: "${ans.selectedOption}".`
      );
    }
    if (ans.notes && ans.notes.trim().length > 0) {
      reflectionObservations.push(`Anotação pessoal registrada: "${ans.notes.trim()}".`);
    }
  });

  return {
    id: `reacao_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    participantName: participantName.trim() || 'Participante',
    instrumentName: 'Padrão de Reação à Frustração e Padrões Aprendidos',
    instrumentSubtitle: 'Compreenda seus gatilhos, suas respostas automáticas e as possibilidades de mudança.',
    algorithmVersion: ALGORITHM_VERSION,
    matrixVersion: MATRIX_VERSION,
    startedAt: responses[0]?.answeredAt || new Date().toISOString(),
    completedAt: new Date().toISOString(),
    responses,
    reflectionAnswers,
    scores,
    sortedDimensions,
    predominantReactive,
    predominantConstructive,
    triggersAnalysis,
    actionPlan,
    reflectionSummary: {
      answeredQuestionsCount: reflectionAnswers.filter((a) => a.selectedOption || a.notes).length,
      hasReflections: reflectionAnswers.length > 0,
      observations: reflectionObservations
    }
  };
}

function generateActionPlan(
  reactiveDim: DimensionId,
  constructiveDim: DimensionId
): ActionPlanItem[] {
  const planMap: Record<DimensionId, { title: string; behavior: string; context: string; metric: string }> = {
    confrontacao_reativa: {
      title: 'Espaço de Desaceleração Prévia',
      behavior: 'Antes de rebater uma crítica ou contrariedade, fazer uma pausa de 5 segundos, respirar e fazer uma pergunta para confirmar o que foi dito.',
      context: 'Reuniões com divergência de opiniões ou feedbacks recebidos.',
      metric: 'Fazer pelo menos uma pergunta para entender melhor antes de responder em 3 situações seguidas.'
    },
    externalizacao_responsabilidade: {
      title: 'Mapeamento do que Está ao Seu Alcance',
      behavior: 'Quando notar um atraso ou falha em um projeto em grupo, listar primeiro 1 ação concreta que depende de você antes de cobrar os outros.',
      context: 'Momentos em que prazos da equipe forem prejudicados por terceiros.',
      metric: 'Anotar uma iniciativa própria para resolver ou conter o problema antes de enviar cobrança aos colegas.'
    },
    retraimento_evitacao: {
      title: 'Posicionamento Gradual Seguro',
      behavior: 'Expressar seu ponto de vista ou limite em pelo menos uma frase objetiva antes de se calar ou concordar só para encerrar o assunto.',
      context: 'Conversas em que um combinado pessoal ou profissional estiver sendo desrespeitado.',
      metric: 'Colocar um desacordo de forma educada em vez de ficar totalmente em silêncio em 2 ocasiões nesta quinzena.'
    },
    autodirecionamento_reacao: {
      title: 'Separar o Erro do Seu Valor Pessoal',
      behavior: 'Quando errar, anotar de um lado o que aconteceu e, do outro, o que precisa ser corrigido, interrompendo cobranças pesadas sobre quem você é.',
      context: 'Após correções públicas ou resultados abaixo do esperado.',
      metric: 'Trocar pensamentos de autocrítica por uma ação prática de ajuste em até 10 minutos após o erro.'
    },
    foco_obstaculo: {
      title: 'Mudar o Foco para o Próximo Passo',
      behavior: 'Dar a si mesmo no máximo 5 minutos para digerir a frustração e depois fazer a pergunta: "Qual é o menor passo possível que eu posso dar agora?".',
      context: 'Falhas de sistema, cancelamentos inesperados ou perda de uma oportunidade.',
      metric: 'Reduzir o tempo preso ao problema, começando uma ação de contorno em menos de 15 minutos.'
    },
    reorganizacao_solucao: {
      title: 'Escutar Antes de Acelerar',
      behavior: 'Dar um espaço breve para ouvir como o grupo está diante do imprevisto antes de distribuir novas tarefas e prazos apertados.',
      context: 'Momentos em que a equipe estiver abalada por alguma mudança brusca.',
      metric: 'Perguntar como as pessoas envolvidas estão lidando com a situação antes de apresentar a lista de providências.'
    },
    regulacao_antes_resposta: {
      title: 'Unir Calma com Firmeza',
      behavior: 'Combinar sua pausa antes de responder com uma fala firme e clara, evitando que o autocontrole pareça aceitação passiva.',
      context: 'Situações de cobrança ríspida ou limites ultrapassados.',
      metric: 'Colocar um limite com voz tranquila, sem recuar no que considera essencial.'
    },
    flexibilidade_resposta: {
      title: 'Definir o que Não Abre Mão',
      behavior: 'Deixar claro para si mesmo quais são os princípios e entregas inegociáveis antes de entrar em negociações ou ceder em pontos menores.',
      context: 'Conversas com muitos interesses diferentes ao mesmo tempo.',
      metric: 'Manter seus 2 critérios principais preservados mesmo ao ajustar o plano geral.'
    }
  };

  const primaryPlan = planMap[reactiveDim] || planMap.confrontacao_reativa;
  const secondaryPlan = planMap[constructiveDim] || planMap.reorganizacao_solucao;

  return [
    {
      id: 'plan_1',
      priorityTitle: `1. Cuidar do Gatilho: ${primaryPlan.title}`,
      targetBehavior: primaryPlan.behavior,
      practiceContext: primaryPlan.context,
      observableIndicator: primaryPlan.metric,
      userNotes: ''
    },
    {
      id: 'plan_2',
      priorityTitle: `2. Fortalecer Recursos: ${secondaryPlan.title}`,
      targetBehavior: secondaryPlan.behavior,
      practiceContext: secondaryPlan.context,
      observableIndicator: secondaryPlan.metric,
      userNotes: ''
    },
    {
      id: 'plan_3',
      priorityTitle: '3. Revisão Rápida Após Situações Difíceis',
      targetBehavior: 'Depois de passar por uma situação desgastante, tirar 3 minutos para anotar: (a) O que disparou a reação? (b) Como reagi na hora? (c) O que funcionou e o que quero fazer diferente na próxima?',
      practiceContext: 'Final do dia ou logo após o encerramento de uma conversa tensa.',
      observableIndicator: 'Completar 3 anotações rápidas em um caderno ou aplicativo ao longo do mês.',
      userNotes: ''
    }
  ];
}

export function exportReportToJSON(report: AssessmentReport): void {
  const dataStr = JSON.stringify(report, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (report.participantName || 'participante').toLowerCase().replace(/[^a-z0-9]/g, '_');
  const dateStr = new Date(report.completedAt).toISOString().split('T')[0];

  link.href = url;
  link.download = `padrao_reacao_${safeName}_${dateStr}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
