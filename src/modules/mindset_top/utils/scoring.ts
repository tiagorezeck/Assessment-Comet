/**
 * COMET — Motor de Cálculo e Análise Multidimensional Integral (10 Dimensões)
 * Inclui:
 * 1. Cálculo de 10 Dimensões Canônicas com radar decagonal
 * 2. Dossiê de Orientação para Líderes (como funciona, como motivar, aproveitar forças e treinar fragilidades)
 * 3. Trilha de Autoconhecimento & PDI (gatilhos mentais, reframing e micro-hábitos)
 */

import { INTEGRATED_QUESTIONS } from '../data/questionnaires';

export interface DimensionScore {
  dimensionKey: string;
  dimensionName: string;
  shortName: string;
  average: number; // 1.00 to 5.00
  percentage: number; // 0 to 100%
  questionCount: number;
}

export interface LeaderGuidance {
  dailyOperation: string;
  motivationStrategy: string;
  leverageStrengths: string;
  trainWeaknesses: string;
  psychologicalSafetyTip: string;
}

export interface SelfKnowledgePDI {
  fixedMindsetTriggers: string[];
  cognitiveReframing: Array<{ limitingThought: string; growthReframe: string }>;
  weeklyMicroHabits: Array<{ habit: string; timeInvestment: string; rationale: string }>;
}

export interface AssessmentResult {
  overallAverage: number; // 1.00 to 5.00
  growthIndex: number; // 0 to 100%
  plantStage: number; // 1 to 5
  classification: string;
  classificationSubtitle: string;
  dimensions: DimensionScore[];
  strongestDimension: DimensionScore;
  developmentArea: DimensionScore;
  actionPlan: string[];
  reflectionQuestion: string;
  leaderGuide: LeaderGuidance;
  selfKnowledge: SelfKnowledgePDI;
}

export const CANONICAL_10_DIMENSIONS: Array<{ key: string; name: string; shortName: string }> = [
  { key: 'crenca_pessoal', name: 'Crença na Capacidade Pessoal', shortName: 'Crença Pessoal' },
  { key: 'resposta_fracasso', name: 'Resposta ao Fracasso', shortName: 'Fracasso' },
  { key: 'resposta_desafios', name: 'Resposta aos Desafios', shortName: 'Desafios' },
  { key: 'atitude_esforco', name: 'Atitude em Relação ao Esforço', shortName: 'Esforço' },
  { key: 'abertura_feedback', name: 'Abertura a Feedback e Críticas', shortName: 'Feedback' },
  { key: 'sucesso_colegas', name: 'Reação ao Sucesso de Colegas', shortName: 'Sucesso Colegas' },
  { key: 'abertura_mudanca', name: 'Abertura à Mudança e Inovação', shortName: 'Mudança' },
  { key: 'potencial_alunos', name: 'Visão sobre o Potencial das Pessoas', shortName: 'Potencial Pessoas' },
  { key: 'adocao_ferramentas', name: 'Adoção de Novas Ferramentas', shortName: 'Novas Ferramentas' },
  { key: 'aprendizado_continuo', name: 'Busca por Aprendizado Contínuo', shortName: 'Aprendizado' },
];

export function calculateAssessmentResults(answers: Record<string, number>): AssessmentResult {
  const dimensionMap: Record<string, { totalScore: number; count: number }> = {};
  CANONICAL_10_DIMENSIONS.forEach((dim) => {
    dimensionMap[dim.key] = { totalScore: 0, count: 0 };
  });

  let totalScoreSum = 0;
  let answeredCount = 0;

  INTEGRATED_QUESTIONS.forEach((q) => {
    const score = answers[q.id];
    if (typeof score !== 'number' || !Number.isFinite(score) || score < 1 || score > 5) {
      return;
    }
    if (dimensionMap[q.dimensionKey]) {
      dimensionMap[q.dimensionKey].totalScore += score;
      dimensionMap[q.dimensionKey].count += 1;
    } else {
      dimensionMap['crenca_pessoal'].totalScore += score;
      dimensionMap['crenca_pessoal'].count += 1;
    }
    totalScoreSum += score;
    answeredCount += 1;
  });

  const overallAverage = answeredCount > 0 ? Number((totalScoreSum / answeredCount).toFixed(2)) : 3.0;
  const growthIndex = Math.round(((overallAverage - 1) / 4) * 100);
  const plantStage = Math.min(5, Math.max(1, Math.ceil(overallAverage)));

  const dimensions: DimensionScore[] = CANONICAL_10_DIMENSIONS.map((dim) => {
    const d = dimensionMap[dim.key];
    const avg = d.count > 0 ? d.totalScore / d.count : 3.0;
    return {
      dimensionKey: dim.key,
      dimensionName: dim.name,
      shortName: dim.shortName,
      average: Number(avg.toFixed(2)),
      percentage: Math.round(((avg - 1) / 4) * 100),
      questionCount: d.count,
    };
  });

  const sortedByAvg = [...dimensions].sort((a, b) => b.average - a.average);
  const strongestDimension = sortedByAvg[0] || dimensions[0];
  const developmentArea = sortedByAvg[sortedByAvg.length - 1] || dimensions[dimensions.length - 1];

  let classification = 'Mentalidade Mista em Desenvolvimento';
  let classificationSubtitle = 'Você já demonstra abertura ao crescimento em várias áreas, mas ainda recorre a crenças mais rígidas quando enfrenta forte pressão ou críticas.';

  if (overallAverage >= 4.3) {
    classification = 'Mindset de Crescimento Altamente Consistente';
    classificationSubtitle = 'Você costuma enxergar suas habilidades como algo que pode evoluir sempre. Desafios, erros e críticas são vistos como etapas normais para aprender e melhorar.';
  } else if (overallAverage >= 3.7) {
    classification = 'Forte Mentalidade de Crescimento';
    classificationSubtitle = 'Mostra ótima disposição para encarar desafios como oportunidades, valorizar o esforço diário e aprender com opiniões sinceras.';
  } else if (overallAverage >= 2.8) {
    classification = 'Mentalidade Mista em Transição';
    classificationSubtitle = 'Mostra equilíbrio entre vontade de aprender em situações novas e certa postura defensiva diante de erros difíceis ou julgamento alheio.';
  } else {
    classification = 'Crenças Fortemente Fixas';
    classificationSubtitle = 'Tendência atual a enxergar talentos e limites como algo já definido. Este é um ótimo ponto de partida para dar os primeiros passos de evolução consciente.';
  }

  // Plano de Ação Recomendado
  const actionPlan = [
    `Compartilhe o que você sabe: ajude outras pessoas a usarem o poder do "ainda" orientando colegas na área de ${strongestDimension.dimensionName}.`,
    `Mantenha um registro simples de aprendizado em ${developmentArea.dimensionName}: anote toda semana um erro superado e o que você tirou dele.`,
    'Pratique mudar a forma como conversa consigo mesmo: troque frases fechadas ("não sei fazer") por perguntas abertas ("o que preciso aprender para conseguir?").',
  ];

  const reflectionQuestion = `"Como você pode usar seu jeito atual de pensar (${classification}) para orientar, inspirar e apoiar outras pessoas mesmo em situações difíceis?"`;

  // Guia do Líder (Baseado nas pesquisas de Dweck e liderança que estimula o desenvolvimento)
  const isHighGrowth = overallAverage >= 4.0;
  const isMixed = overallAverage >= 2.8 && overallAverage < 4.0;

  const leaderGuide: LeaderGuidance = {
    dailyOperation: isHighGrowth
      ? 'Age com bastante iniciativa, autonomia e tranquilidade para lidar com erros. Costuma buscar saídas criativas e prefere ter liberdade para testar novos caminhos.'
      : isMixed
      ? 'Produz bem quando sabe o que é esperado, mas pode ficar mais fechado ou na defensiva diante de avaliações surpresa ou metas que parecem fora de alcance.'
      : 'Rende melhor com orientações claras, retornos frequentes e tarefas em que o risco de errar em público seja menor, precisando de previsibilidade na rotina.',
    
    motivationStrategy: isHighGrowth
      ? 'Proponha problemas difíceis e sem um roteiro pronto. Confie projetos importantes de melhoria e valorize os testes e aprendizados do caminho, não só o número final.'
      : isMixed
      ? 'Combine metas focadas em aprendizado junto com as metas de entrega. Elogie o esforço, as escolhas de método e os avanços durante o processo.'
      : 'Reconheça pequenos progressos logo no início e construa vitórias passo a passo. Evite comparações diretas com outros colegas para que a pessoa não trave por medo de errar.',

    leverageStrengths: `Aproveite o ponto forte em "${strongestDimension.dimensionName}". Coloque essa pessoa como referência prática ou apoio aos colegas nesse tema, conduzindo encontros rápidos ou projetos piloto.`,

    trainWeaknesses: `Para ajudar na evolução em "${developmentArea.dimensionName}", crie um espaço seguro para testar sem punição. Faça conversas focadas apenas no que ajustar na próxima tentativa antes de qualquer avaliação formal.`,

    psychologicalSafetyTip: 'Construa um ambiente seguro: valorize quem tentou algo novo e não deu certo de primeira, mostrando que errar faz parte natural do aprendizado da equipe.',
  };

  // Trilha de Autoconhecimento & PDI
  const selfKnowledge: SelfKnowledgePDI = {
    fixedMindsetTriggers: [
      'Gatilho da Crítica Inesperada: Sensação de que um comentário sobre o trabalho é um julgamento sobre sua capacidade como pessoa.',
      'Gatilho da Comparação com Outros: Ver colegas se destacando e sentir por dentro inferioridade ou medo de perder espaço.',
      'Gatilho do Começo Difícil: Diante de uma ferramenta nova ou tarefa difícil, concluir rápido demais que não tem dom para aquilo.',
      'Gatilho do Erro em Público: Vontade de esconder falhas ou transferir a culpa para manter a imagem de quem nunca erra.',
    ],
    cognitiveReframing: [
      {
        limitingThought: '"Eu não sou bom nisso e nunca vou conseguir."',
        growthReframe: '"Eu ainda não domino essa habilidade, mas com método, prática e orientação eu consigo evoluir."',
      },
      {
        limitingThought: '"Essa crítica do meu líder prova que meu trabalho é ruim."',
        growthReframe: '"Esse retorno me mostrou pontos importantes que eu não estava conseguindo enxergar sozinho."',
      },
      {
        limitingThought: '"Se eu tiver que me esforçar demais, é porque me falta talento."',
        growthReframe: '"O esforço bem direcionado é justamente o que cria novos caminhos de aprendizado no cérebro."',
      },
    ],
    weeklyMicroHabits: [
      {
        habit: 'O Diário do "Ainda"',
        timeInvestment: '5 min nas sextas-feiras',
        rationale: 'Anote algo que não saiu como você queria nesta semana, acrescente a palavra "AINDA" e escreva um próximo passo simples.',
      },
      {
        habit: 'Busca Ativa por 1 Ponto de Melhoria',
        timeInvestment: '10 min a cada 15 dias',
        rationale: 'Pergunte a um colega ou líder: "Qual é 1 ajuste simples que deixaria minha última entrega um pouco melhor?". Ouça sem se justificar.',
      },
      {
        habit: 'Treino Rápido de Nova Ferramenta',
        timeInvestment: '20 min semanais',
        rationale: 'Abra um programa, recurso digital ou método novo e permita-se testar e errar sem a pressão de acertar na hora.',
      },
    ],
  };

  return {
    overallAverage,
    growthIndex,
    plantStage,
    classification,
    classificationSubtitle,
    dimensions,
    strongestDimension,
    developmentArea,
    actionPlan,
    reflectionQuestion,
    leaderGuide,
    selfKnowledge,
  };
}
