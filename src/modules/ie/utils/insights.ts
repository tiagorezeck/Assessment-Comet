import { DimensionId, DimensionScore, LikertValue, PDIItem } from '../types/assessment';
import { QUESTIONS, DIMENSIONS } from '../data/questions';

export interface StrengthsAndOpportunities {
  strengths: {
    questionId: number;
    text: string;
    dimensionName: string;
    score: number;
    observation: string;
  }[];
  opportunities: {
    questionId: number;
    text: string;
    dimensionName: string;
    score: number;
    observation: string;
  }[];
  dailyBehaviorsToObserve: string[];
}

export function computeStrengthsAndOpportunities(
  answers: Record<number, LikertValue>,
  scores: Record<DimensionId, DimensionScore>
): StrengthsAndOpportunities {
  // Sort questions by user response score
  const questionEntries = Object.entries(answers).map(([qIdStr, val]) => {
    const qId = Number(qIdStr);
    const qObj = QUESTIONS.find(q => q.id === qId);
    return {
      questionId: qId,
      text: qObj ? qObj.text : '',
      dimensionId: qObj ? qObj.dimensionId : 'autoconsciencia',
      dimensionName: qObj ? DIMENSIONS[qObj.dimensionId].name : '',
      score: val
    };
  });

  // Top scored questions (answers 4 or 5)
  const sortedDesc = [...questionEntries].sort((a, b) => b.score - a.score);
  // Lowest scored questions (answers 1, 2 or 3)
  const sortedAsc = [...questionEntries].sort((a, b) => a.score - b.score);

  const strengths = sortedDesc.slice(0, 4).map(item => ({
    ...item,
    observation: item.score === 5 
      ? 'Atitude bem presente na sua rotina, funcionando como um apoio seguro no dia a dia.'
      : 'Comportamento frequente e consistente, com efeito positivo nas relações e decisões.'
  }));

  const opportunities = sortedAsc.slice(0, 4).map(item => ({
    ...item,
    observation: item.score === 1
      ? 'Aparece pouco no seu dia a dia e representa uma boa porta de entrada para novos hábitos.'
      : item.score === 2
      ? 'Ainda aparece de forma irregular; pequenos ajustes práticos já podem trazer bons avanços.'
      : 'Acontece em alguns momentos, mas ainda precisa de prática contínua para virar hábito.'
  }));

  // Observações para o cotidiano com base nas dimensões de menor pontuação
  const sortedDims = Object.values(scores).sort((a, b) => a.score - b.score);
  const lowestDim = sortedDims[0];
  const secondLowest = sortedDims[1];

  const dailyBehaviorsToObserve: string[] = [
    `Observe no dia a dia como você reage no momento em que situações ligadas a ${lowestDim?.name || 'suas emoções'} fogem do planejado.`,
    `Repare nas suas escolhas de comunicação e na capacidade de fazer uma pausa ao lidar com desafios em ${secondLowest?.name || 'suas interações'}.`,
    `Aproveite as situações em que seus pontos fortes aparecem com naturalidade para sustentar mudanças nas áreas que deseja desenvolver.`,
    `Tenha atenção especial aos momentos de cansaço no fim do dia, quando é mais fácil reagir no impulso.`
  ];

  return {
    strengths,
    opportunities,
    dailyBehaviorsToObserve
  };
}

export function generateInitialPDI(
  answers: Record<number, LikertValue>,
  scores: Record<DimensionId, DimensionScore>
): PDIItem[] {
  // Identify up to 3 priority items based on lowest scored questions and lower dimensions
  const questionEntries = Object.entries(answers).map(([qIdStr, val]) => {
    const qId = Number(qIdStr);
    const qObj = QUESTIONS.find(q => q.id === qId);
    return {
      questionId: qId,
      text: qObj ? qObj.text : '',
      dimensionId: qObj ? qObj.dimensionId : ('autoconsciencia' as DimensionId),
      dimensionName: qObj ? DIMENSIONS[qObj.dimensionId].name : '',
      score: val
    };
  });

  // Filter those with score <= 3, sorted ascending
  const candidates = questionEntries
    .filter(item => item.score <= 3)
    .sort((a, b) => a.score - b.score);

  // If all are > 3 (very high profile), pick the 3 lowest anyway
  const priorityCandidates = candidates.length >= 3
    ? candidates.slice(0, 3)
    : questionEntries.sort((a, b) => a.score - b.score).slice(0, 3);

  const today = new Date();
  const formatFutureDate = (days: number) => {
    const d = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);
    return d.toLocaleDateString('pt-BR');
  };

  const actionTemplates: Record<DimensionId, {
    objetivo: string;
    acao: string;
    frequencia: string;
    prazo: string;
    indicador: string;
  }> = {
    autoconsciencia: {
      objetivo: 'Reconhecer com mais rapidez o que dispara suas emoções e os sinais de estresse no corpo.',
      acao: 'Fazer uma pausa rápida de 1 minuto, três vezes ao dia (manhã, tarde e noite), para notar o que está sentindo e se há tensão física.',
      frequencia: 'Diária (3 vezes ao dia)',
      prazo: '30 dias',
      indicador: 'Anotar suas percepções por pelo menos 20 dias no mês, identificando ao menos 3 situações que costumam tirar você do eixo.'
    },
    gestao: {
      objetivo: 'Frear reações impulsivas sob pressão e recuperar a calma com mais rapidez depois de um atrito.',
      acao: 'Fazer 10 respirações lentas antes de responder a mensagens tensas ou entrar em conversas que provoquem irritação.',
      frequencia: 'Sempre que surgir contrariedade ou pressão',
      prazo: '45 dias',
      indicador: 'Passar a semana sem respostas ríspidas no impulso e reduzir o tempo de desgaste depois de um conflito para menos de 15 minutos.'
    },
    automotivacao: {
      objetivo: 'Manter o foco no que realmente importa e evitar adiar tarefas mais difíceis.',
      acao: 'Escolher a prioridade principal do dia na véspera e trabalhar nela logo no primeiro bloco da manhã, em ciclos de 25 minutos sem interrupções.',
      frequencia: 'De segunda a sexta-feira',
      prazo: '30 dias',
      indicador: 'Concluir a prioridade da manhã em pelo menos 4 dos 5 dias úteis da semana.'
    },
    empatia: {
      objetivo: 'Ouvir com mais atenção e compreender o que o outro precisa antes de tirar conclusões.',
      acao: 'Em pelo menos uma conversa por dia, resumir o que entendeu da fala da outra pessoa ("se entendi bem, o que mais preocupa você é...") antes de dar sua opinião.',
      frequencia: 'Diária (ao menos 1 conversa)',
      prazo: '60 dias',
      indicador: 'Retornos positivos de colegas ou familiares dizendo que se sentiram ouvidos e redução de mal-entendidos.'
    },
    habilidades_sociais: {
      objetivo: 'Conversar sobre divergências de forma construtiva e fortalecer a cooperação no grupo.',
      acao: 'Usar a estrutura da Comunicação Não Violenta em alinhamentos difíceis: descrever o fato sem julgamento, nomear o sentimento, explicar a necessidade e fazer um pedido claro.',
      frequencia: 'Semanal em alinhamentos e reuniões',
      prazo: '45 dias',
      indicador: 'Resolver desacordos por meio de conversa direta, sem acúmulo de mágoas ou desgaste duradouro.'
    }
  };

  return priorityCandidates.map((item, index) => {
    const tmpl = actionTemplates[item.dimensionId];
    return {
      id: `pdi-${index + 1}-${item.dimensionId}`,
      dimensionId: item.dimensionId,
      dimensionName: item.dimensionName,
      comportamento: item.text,
      objetivo: tmpl.objetivo,
      acaoPratica: tmpl.acao,
      frequencia: tmpl.frequencia,
      prazo: tmpl.prazo,
      indicadorProgresso: tmpl.indicador,
      evidenciasReflexoes: '',
      dataRevisao: formatFutureDate(30 + index * 15),
      concluido: false
    };
  });
}
