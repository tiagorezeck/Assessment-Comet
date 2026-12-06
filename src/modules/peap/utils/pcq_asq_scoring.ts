/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ASQDimensionScore,
  ASQReport,
  ASQUserAnswer,
  PCQ24DimensionResult,
  PCQ24Report,
  PsyCapASQIntegratedReport,
} from '../types/pcq_asq';
import { ParticipantData } from '../types/assessment';

/**
 * Algoritmo oficial de correção do PCQ-24 (Luthans et al., 2007)
 * Escala Likert de 6 pontos (1 a 6).
 * Itens Invertidos: 13, 20, 23 (Fórmula: 7 - X).
 */
export function calculatePCQ24(
  answers: Record<number, number>,
  participant: ParticipantData = { name: 'Participante' }
): PCQ24Report {
  for (let i = 1; i <= 24; i++) {
    if (!answers[i] || answers[i] < 1 || answers[i] > 6) {
      throw new Error(`Resposta ausente ou inválida para o item ${i} do PCQ-24.`);
    }
  }

  // 1. Autoeficácia (items 1 a 6)
  const effRaw = [1, 2, 3, 4, 5, 6].reduce((acc, id) => acc + answers[id], 0);
  const effMean = Number((effRaw / 6).toFixed(2));

  // 2. Esperança (items 7 a 12)
  const hopeRaw = [7, 8, 9, 10, 11, 12].reduce((acc, id) => acc + answers[id], 0);
  const hopeMean = Number((hopeRaw / 6).toFixed(2));

  // 3. Resiliência (items 13 a 18, item 13 invertido)
  const resRaw = [13, 14, 15, 16, 17, 18].reduce((acc, id) => {
    const val = id === 13 ? 7 - answers[id] : answers[id];
    return acc + val;
  }, 0);
  const resMean = Number((resRaw / 6).toFixed(2));

  // 4. Otimismo (items 19 a 24, items 20 e 23 invertidos)
  const optRaw = [19, 20, 21, 22, 23, 24].reduce((acc, id) => {
    const val = id === 20 || id === 23 ? 7 - answers[id] : answers[id];
    return acc + val;
  }, 0);
  const optMean = Number((optRaw / 6).toFixed(2));

  const rawScoreTotal = effRaw + hopeRaw + resRaw + optRaw;
  const meanScoreTotal = Number((rawScoreTotal / 24).toFixed(2));

  const efficacy: PCQ24DimensionResult = {
    dimensionKey: 'EFFICACY',
    dimensionTitle: 'Autoeficácia (Confiança na Ação)',
    rawScore: effRaw,
    meanScore: effMean,
    levelLabel:
      effMean >= 5.0
        ? 'Autoeficácia Elevada'
        : effMean >= 4.0
        ? 'Autoeficácia Moderada Alta'
        : effMean >= 3.0
        ? 'Autoeficácia Moderada'
        : 'Autoeficácia Baixa',
    description:
      'Mede o quanto você confia na própria capacidade de reunir motivação, clareza e ações práticas para realizar tarefas difíceis.',
    strengths: [
      'Segurança para assumir responsabilidade por decisões importantes e liderar projetos.',
      'Iniciativa para expor ideias e propor soluções em reuniões de peso.',
    ],
    cautions: [
      'Cuidado para que a alta autoconfiança não leve você a centralizar demais as decisões.',
      'Atenção para continuar aberto a sugestões técnicas vindas de outras pessoas.',
    ],
    professionalImpacts: [
      'Grande disposição para aceitar desafios complexos e impulsionar melhorias no trabalho.',
    ],
    developmentRecommendations: [
      'Compartilhar o que sabe e orientar colegas mais jovens nas áreas em que você se destaca.',
    ],
  };

  const hope: PCQ24DimensionResult = {
    dimensionKey: 'HOPE',
    dimensionTitle: 'Esperança (Determinação e Caminhos)',
    rawScore: hopeRaw,
    meanScore: hopeMean,
    levelLabel:
      hopeMean >= 5.0
        ? 'Esperança Elevada'
        : hopeMean >= 4.0
        ? 'Esperança Moderada Alta'
        : hopeMean >= 3.0
        ? 'Esperança Moderada'
        : 'Esperança Baixa',
    description:
      'Mede sua força de vontade para perseguir objetivos (determinação) junto com a habilidade de criar caminhos alternativos quando surgem obstáculos.',
    strengths: [
      'Determinação e persistência para manter o foco em metas de longo prazo.',
      'Flexibilidade para mudar a rota e encontrar saídas criativas diante de bloqueios.',
    ],
    cautions: [
      'Garantir que a persistência não vire teimosia em estratégias que já não funcionam.',
      'Confirmar se os caminhos alternativos escolhidos cabem na capacidade real da equipe.',
    ],
    professionalImpacts: [
      'Ótima capacidade de manter o rumo definido mesmo quando o ambiente está instável.',
    ],
    developmentRecommendations: [
      'Desenhar planos B com antecedência para projetos que tenham maior chance de imprevistos.',
    ],
  };

  const resilience: PCQ24DimensionResult = {
    dimensionKey: 'RESILIENCE',
    dimensionTitle: 'Resiliência (Capacidade de Recuperação)',
    rawScore: resRaw,
    meanScore: resMean,
    levelLabel:
      resMean >= 5.0
        ? 'Resiliência Elevada'
        : resMean >= 4.0
        ? 'Resiliência Moderada Alta'
        : resMean >= 3.0
        ? 'Resiliência Moderada'
        : 'Resiliência Baixa',
    description:
      'Mede a capacidade de suportar dificuldades, conflitos ou falhas temporárias e se recompor rapidamente, saindo mais preparado da experiência.',
    strengths: [
      'Rápida recuperação emocional e foco imediato no que pode ser aprendido após uma crise.',
      'Tolerância ao estresse e firmeza de comportamento mesmo sob forte pressão.',
    ],
    cautions: [
      'Evitar achar normal trabalhar sempre no limite ou relevar problemas graves da estrutura.',
      'Ter paciência com colegas que precisam de mais tempo para absorver frustrações.',
    ],
    professionalImpacts: [
      'Recurso muito valioso para conduzir mudanças e lidar com períodos de incerteza no trabalho.',
    ],
    developmentRecommendations: [
      'Criar o hábito de fazer breves conversas de aprendizado após cada crise para melhorar os processos da equipe.',
    ],
  };

  const optimism: PCQ24DimensionResult = {
    dimensionKey: 'OPTIMISM',
    dimensionTitle: 'Otimismo (Expectativas Positivas)',
    rawScore: optRaw,
    meanScore: optMean,
    levelLabel:
      optMean >= 5.0
        ? 'Otimismo Elevado'
        : optMean >= 4.0
        ? 'Otimismo Moderado Alto'
        : optMean >= 3.0
        ? 'Otimismo Moderado'
        : 'Otimismo Baixo',
    description:
      'Mede a tendência a explicar os acontecimentos de forma construtiva e esperar bons resultados no presente e no futuro, unindo entusiasmo com senso prático.',
    strengths: [
      'Atenção voltada para oportunidades e para o lado positivo das mudanças no trabalho.',
      'Capacidade de melhorar o clima da equipe e estimular novas ideias.',
    ],
    cautions: [
      'Tomar cuidado para não subestimar prazos, custos ou dificuldades técnicas.',
      'Conferir as premissas com dados reais antes de assumir compromissos rígidos de orçamento.',
    ],
    professionalImpacts: [
      'Ajuda a manter o engajamento da equipe em fases de crescimento e renovação.',
    ],
    developmentRecommendations: [
      'Combinar a visão positiva com testes de cenários mais difíceis para garantir entregas seguras.',
    ],
  };

  const overallLevelLabel =
    meanScoreTotal >= 5.0
      ? 'Capital Psicológico Elevado (PsyCap Pleno)'
      : meanScoreTotal >= 4.0
      ? 'Capital Psicológico Consolidado'
      : meanScoreTotal >= 3.0
      ? 'Capital Psicológico Moderado'
      : 'Capital Psicológico a Desenvolver';

  const overallDescription =
    'O Capital Psicológico (PsyCap) reúne quatro forças internas que se apoiam entre si: Autoeficácia, Esperança, Resiliência e Otimismo. Juntas, elas ajudam você a sustentar um bom desempenho, lidar com pressões e manter a satisfação no trabalho.';

  return {
    id: `pcq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    participant,
    calculatedAt: new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    rawScoreTotal,
    meanScoreTotal,
    overallLevelLabel,
    overallDescription,
    efficacy,
    hope,
    resilience,
    optimism,
  };
}

/**
 * Algoritmo oficial de correção do ASQ (Peterson et al., 1982)
 */
export function calculateASQ(
  answers: Record<number, ASQUserAnswer>,
  participant: ParticipantData = { name: 'Participante' }
): ASQReport {
  for (let i = 1; i <= 12; i++) {
    const ans = answers[i];
    if (
      !ans ||
      !ans.internality ||
      !ans.stability ||
      !ans.globality ||
      ans.internality < 1 || ans.internality > 7 ||
      ans.stability < 1 || ans.stability > 7 ||
      ans.globality < 1 || ans.globality > 7
    ) {
      throw new Error(`Resposta ausente ou incompleta para a situação ${i} do ASQ.`);
    }
  }

  const posIds = [1, 2, 3, 4, 5, 6];
  const negIds = [7, 8, 9, 10, 11, 12];

  const intPos = Number((posIds.reduce((a, id) => a + answers[id].internality, 0) / 6).toFixed(2));
  const staPos = Number((posIds.reduce((a, id) => a + answers[id].stability, 0) / 6).toFixed(2));
  const gloPos = Number((posIds.reduce((a, id) => a + answers[id].globality, 0) / 6).toFixed(2));
  const coPos = Number(((intPos + staPos + gloPos) / 3).toFixed(2));

  const intNeg = Number((negIds.reduce((a, id) => a + answers[id].internality, 0) / 6).toFixed(2));
  const staNeg = Number((negIds.reduce((a, id) => a + answers[id].stability, 0) / 6).toFixed(2));
  const gloNeg = Number((negIds.reduce((a, id) => a + answers[id].globality, 0) / 6).toFixed(2));
  const coNeg = Number(((intNeg + staNeg + gloNeg) / 3).toFixed(2));

  const compositeTotal = Number((coPos - coNeg).toFixed(2));
  const hopelessnessIndex = Number((staNeg + gloNeg).toFixed(2));

  const scores: ASQDimensionScore = {
    internalityPos: intPos,
    stabilityPos: staPos,
    globalityPos: gloPos,
    compositePos: coPos,
    internalityNeg: intNeg,
    stabilityNeg: staNeg,
    globalityNeg: gloNeg,
    compositeNeg: coNeg,
    compositeTotal,
    hopelessnessIndex,
  };

  let posTitle = 'Atribuição Construtiva de Sucesso';
  let posLevel = 'Elevado';
  let posDesc =
    'Você tende a enxergar seus sucessos como resultado de fatores internos (suas habilidades e esforço), duradouros e capazes de gerar bons efeitos em outras áreas da vida. Isso fortalece sua autoconfiança.';

  if (coPos < 4.2) {
    posTitle = 'Atribuição Cautelosa de Sucesso';
    posLevel = 'Moderado/Baixo';
    posDesc =
      'Você tende a explicar suas conquistas como fruto de sorte, momento favorável ou ajuda de outras pessoas, correndo o risco de dar menos valor à sua própria competência.';
  }

  let negTitle = 'Atribuição Protetora e Equilibrada de Fracassos';
  let negLevel = 'Otimista / Protetor';
  let negDesc =
    'Diante de dificuldades, você enxerga as causas como pontuais e passageiras, evitando se culpar por tudo de forma generalizada. Essa postura protege contra o desânimo e facilita a recuperação.';

  if (coNeg >= 4.5) {
    negTitle = 'Atribuição Vulnerável ao Desânimo (Estilo Pessimista)';
    negLevel = 'Pessimista / Vulnerável';
    negDesc =
      'Quando surgem problemas, há uma tendência de vê-los como falha pessoal, algo permanente e que compromete toda a sua vida. Essa forma de interpretar erros aumenta o desgaste emocional e o desânimo.';
  }

  const strengths = [
    coPos >= 4.5
      ? 'Reconhece com segurança o próprio mérito e esforço quando alcança bons resultados.'
      : 'Humildade e abertura para reconhecer a participação da equipe nas conquistas.',
    coNeg < 4.2
      ? 'Facilidade para interpretar erros como fatos pontuais, passageiros e possíveis de corrigir.'
      : 'Alto senso de responsabilidade pessoal diante de falhas e vontade de corrigir os rumos.',
  ];

  const cautions = [
    coNeg >= 4.5
      ? 'Cuidado para não transformar um erro isolado na sensação de que toda a sua carreira está comprometida.'
      : 'Atenção para não deixar de fazer uma autoavaliação sincera quando um problema pedir mudança de postura.',
    coPos < 4.2
      ? 'Praticar o reconhecimento das próprias vitórias sem atribuí-las apenas ao acaso.'
      : 'Lembrar que o ambiente e as parcerias também contam muito para manter os resultados no longo prazo.',
  ];

  const professionalImpacts = [
    'A forma como você explica seus resultados define a rapidez com que se recupera de perdas e sua disposição para novos desafios.',
    'O jeito como você lida com acertos e erros influencia diretamente a segurança emocional no clima da equipe.',
  ];

  const developmentRecommendations = [
    'Praticar o reenquadramento de pensamentos: quando algo der errado, liste causas específicas e que podem ser mudadas, evitando generalizações.',
    'Anotar com regularidade suas conquistas da semana e o que você fez na prática para alcançá-las.',
  ];

  return {
    id: `asq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    participant,
    calculatedAt: new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    answers,
    scores,
    positiveProfile: {
      title: posTitle,
      description: posDesc,
      level: posLevel,
    },
    negativeProfile: {
      title: negTitle,
      description: negDesc,
      level: negLevel,
    },
    strengths,
    cautions,
    professionalImpacts,
    developmentRecommendations,
  };
}

/**
 * Análise Integrada Metodologia COMET (PCQ-24 + ASQ)
 */
export function calculatePsyCapASQIntegration(
  arg1: any,
  arg2: any,
  arg3?: any,
  arg4?: any
): PsyCapASQIntegratedReport {
  let pcq: PCQ24Report;
  let asq: ASQReport;
  let customId: string | undefined;

  if (arg3 && arg4) {
    customId = arg1;
    pcq = arg3;
    asq = arg4;
  } else {
    pcq = arg1;
    asq = arg2;
  }

  const effVal = pcq.efficacy.meanScore;
  const intPosVal = asq.scores.internalityPos;

  let efficacyXInternality =
    `Você apresenta ${pcq.efficacy.levelLabel} (média ${effVal}) junto com Internalidade Positiva de ${intPosVal}/7. `;
  if (effVal >= 4.5 && intPosVal >= 4.5) {
    efficacyXInternality +=
      'Ótima sintonia: você confia firme em suas habilidades e assume com clareza o papel que teve em suas vitórias.';
  } else if (effVal >= 4.5 && intPosVal < 4.0) {
    efficacyXInternality +=
      'Combinação interessante: você se sente seguro para realizar o trabalho, mas tende a dar o crédito final dos sucessos mais às circunstâncias ou à equipe.';
  } else {
    efficacyXInternality +=
      'Sua confiança pessoal cresce mais rápido à medida que você passa a reconhecer suas próprias ações como causa dos seus bons resultados.';
  }

  const hopeVal = pcq.hope.meanScore;
  const staNegVal = asq.scores.stabilityNeg;

  let hopeXStability =
    `Sua Esperança no PCQ-24 é ${pcq.hope.levelLabel} (média ${hopeVal}), enquanto a estabilidade atribuída a eventos negativos no ASQ é ${staNegVal}/7. `;
  if (hopeVal >= 4.5 && staNegVal <= 4.0) {
    hopeXStability +=
      'Boa fluidez na ação: você encontra diferentes caminhos para suas metas e entende os tropeços como passageiros.';
  } else if (hopeVal >= 4.5 && staNegVal > 4.5) {
    hopeXStability +=
      'Tensão produtiva: você tem muita força de vontade e cria alternativas, mas precisa se esforçar para não enxergar os obstáculos como definitivos.';
  } else {
    hopeXStability +=
      'Perceber que as dificuldades são temporárias ajuda muito a construir novos caminhos para atingir suas metas.';
  }

  const resVal = pcq.resilience.meanScore;
  const coNegVal = asq.scores.compositeNeg;

  let resilienceXNegativeAttributions =
    `Resiliência em nível ${pcq.resilience.levelLabel} (média ${resVal}) frente a um índice de atribuição negativa de ${coNegVal}/7 no ASQ. `;
  if (resVal >= 4.5 && coNegVal < 4.2) {
    resilienceXNegativeAttributions +=
      'Excelente proteção emocional: você se recupera rápido de contratempos porque enxerga os erros como fatos pontuais e passageiros.';
  } else if (resVal >= 4.5 && coNegVal >= 4.5) {
    resilienceXNegativeAttributions +=
      'Sua resiliência funciona como um escudo forte: mesmo quando tende a se culpar por um erro, você reúne forças para superar o baque e seguir em frente.';
  } else {
    resilienceXNegativeAttributions +=
      'Sua recuperação ganha fôlego quando você divide problemas grandes em causas menores e possíveis de resolver.';
  }

  const optVal = pcq.optimism.meanScore;
  const coPosVal = asq.scores.compositePos;

  let optimismXPositiveAttributions =
    `Otimismo de ${optVal}/6 no PCQ-24 ligado a um índice de atribuição positiva de ${coPosVal}/7 no ASQ. `;
  if (optVal >= 4.5 && coPosVal >= 4.5) {
    optimismXPositiveAttributions +=
      'Coerência entre passado e futuro: a confiança no que já conquistou alimenta uma visão animada e realista do que ainda vem pela frente.';
  } else {
    optimismXPositiveAttributions +=
      'Equilíbrio entre esperar bons acontecimentos no futuro e avaliar com critério as conquistas do passado.';
  }

  const totalPsyCap = pcq.meanScoreTotal;
  const compTotal = asq.scores.compositeTotal;

  let overallPsyCapXExplanatoryStyle =
    `Capital Psicológico Geral de ${totalPsyCap}/6 (${pcq.overallLevelLabel}) e saldo atribucional de ${compTotal} no ASQ. `;
  if (totalPsyCap >= 4.5 && compTotal > 0) {
    overallPsyCapXExplanatoryStyle +=
      'Perfil com boa energia de realização e maturidade emocional: bons recursos internos aliados a uma forma saudável de interpretar os fatos.';
  } else {
    overallPsyCapXExplanatoryStyle +=
      'Base emocional em construção: bom conjunto de recursos internos, com espaço para ajustar a forma como interpreta acertos e erros.';
  }

  const convergences = [
    `Sintonia entre a disposição para agir (PsyCap ${pcq.meanScoreTotal}/6) e a forma como você explica os acontecimentos.`,
    `Capacidade de manter o foco no crescimento profissional no médio e longo prazo.`,
    `Equilíbrio entre sua reserva de resiliência e a leitura prática das mudanças do mercado.`,
  ];

  const divergences = [
    asq.scores.compositeNeg > 4.5 && pcq.resilience.meanScore >= 4.5
      ? 'Contraste entre a tendência a se cobrar demais pelos erros e a grande capacidade prática de dar a volta por cima.'
      : 'Sua forma de explicar os acontecimentos está alinhada aos recursos psicológicos avaliados.',
  ];

  const tensions = [
    pcq.efficacy.meanScore >= 5.0 && asq.scores.internalityPos < 4.0
      ? 'Alta confiança para executar tarefas, mas certa reserva na hora de assumir o mérito pessoal pelos bons resultados.'
      : 'Boa harmonia entre a confiança nas próprias habilidades e o reconhecimento das conquistas.',
  ];

  const businessImpacts = {
    leadership:
      pcq.meanScoreTotal >= 4.5
        ? 'Liderança que mobiliza e inspira, capaz de guiar equipes em momentos turbulentos com firmeza e empatia.'
        : 'Liderança tranquila e pautada pelo exemplo prático e pelo cumprimento cuidadoso de cada etapa.',
    peopleManagement:
      'Capacidade de tratar erros da equipe como aprendizado, sem criar um clima de medo ou busca por culpados.',
    decisionMaking:
      'Decisões apoiadas em planejamento e criação de rotas alternativas, ajustando o rumo com rapidez quando preciso.',
    execution:
      'Disciplina na entrega e persistência para concluir projetos longos ou difíceis.',
    persistence:
      'Fôlego acima da média para atravessar negociações demoradas ou lidar com recusas de clientes e parceiros.',
    adversityHandling:
      'Firmeza para atravessar crises mantendo o clima calmo e a equipe unida.',
    learningFromErrors:
      'Facilidade para dividir problemas em causas concretas, sem ficar preso à culpa nem transferir responsabilidade para os outros.',
    changeAdaptation:
      'Abertura flexível para mudanças de tecnologia, rotina de trabalho ou estrutura da empresa.',
    autonomy:
      'Boa independência no trabalho para propor melhorias e organizar o próprio tempo com responsabilidade.',
  };

  const developmentPlan = {
    strengthsToFortify:
      'Usar sua boa base de Capital Psicológico para apoiar projetos de melhoria e orientar colegas em desenvolvimento.',
    attentionPoints:
      'Observar a tendência de se sobrecarregar quando algo falha, buscando analisar as causas reais com calma e base nos fatos.',
    competenciesToDevelop:
      'Praticar o reenquadramento de pensamentos diante de imprevistos e montar planos B claros para momentos de dúvida.',
    practicalRecommendations:
      'Fazer uma conversa mensal com a equipe para revisar o que deu certo e identificar exatamente quais atitudes garantiram os bons resultados.',
    individualExercises:
      'Diário de Conquistas: ao fim da semana, anote 3 avanços importantes e descreva qual foi a sua participação direta em cada um deles.',
    workplaceActions:
      'Adotar uma análise objetiva ao final de cada projeto, focando no que melhorar nos processos e nas rotinas de trabalho.',
    behavioralIndicators:
      'Recuperação mais rápida do ritmo da equipe após contratempos e maior constância no alcance das metas do trimestre.',
    followUpSuggestions:
      'Refazer esta avaliação em 6 meses para acompanhar o ganho de confiança e a consolidação de uma leitura mais equilibrada dos resultados.',
  };

  return {
    id: customId || `integrated_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    participant: pcq.participant,
    calculatedAt: new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    pcqReport: pcq,
    asqReport: asq,
    crossAnalyses: {
      efficacyXInternality,
      hopeXStability,
      resilienceXNegativeAttributions,
      optimismXPositiveAttributions,
      overallPsyCapXExplanatoryStyle,
    },
    convergences,
    divergences,
    tensions,
    businessImpacts,
    developmentPlan,
  };
}
