/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CometCrossAnalysis,
  DevelopmentPlan,
  OptimismResult,
  PessimismResult,
  PositivityResult,
} from '../types/assessment';

/**
 * Cálculo oficial e independente da Escala de Positividade (P-Scale)
 * Base: Caprara et al. (2012) e validação brasileira Borsa et al. (2015).
 * Item 4 é estritamente invertido (6 - X).
 */
export function calculatePositivity(answers: Record<number, number>): PositivityResult {
  const pScaleItemIds = [1, 2, 3, 4, 5, 6, 7, 8];

  for (const id of pScaleItemIds) {
    if (!answers[id] || answers[id] < 1 || answers[id] > 5) {
      throw new Error(`Resposta ausente ou inválida para o item ${id} da Escala de Positividade.`);
    }
  }

  let totalRawScore = 0;

  for (const id of pScaleItemIds) {
    const rawVal = answers[id];
    if (id === 4) {
      totalRawScore += 6 - rawVal;
    } else {
      totalRawScore += rawVal;
    }
  }

  const meanScore = Number((totalRawScore / 8).toFixed(2));

  let level: 'BAIXO' | 'MODERADO_BAIXO' | 'MODERADO_ALTO' | 'ALTO';
  let levelLabel: string;
  let description: string;
  let characteristics: string[];
  let strengths: string[];
  let cautions: string[];
  let personalProfessionalReflections: string[];

  if (meanScore < 3.0) {
    level = 'BAIXO';
    levelLabel = 'Positividade Baixa';
    description =
      'Indica uma visão mais exigente e menos otimista em relação a si mesmo, à vida e ao futuro. Há tendência a avaliar as experiências com forte autocrítica e desconfiança.';
    characteristics = [
      'Olhar mais reservado e pouco entusiasmado diante da rotina',
      'Maior tendência a focar frustrações passadas ou incertezas sobre o que está por vir',
      'Percepção reduzida do apoio das pessoas ao redor e da própria capacidade de resolver problemas',
    ];
    strengths = [
      'Visão realista, sem ilusões ingênuas ou otimismo desligado dos fatos',
      'Atenção aguçada para identificar falhas e pontos frágeis em processos e relações',
    ];
    cautions = [
      'Risco de desgaste emocional quando os desafios se prolongam',
      'Tendência a se isolar afetivamente ou a dar pouco valor às próprias conquistas',
    ];
    personalProfessionalReflections = [
      'No ambiente de trabalho, essa postura pode soar severa ou desanimada para a equipe.',
      'Reconhecer os avanços do dia a dia de forma intencional ajuda a preservar a energia e o ânimo.',
    ];
  } else if (meanScore < 3.75) {
    level = 'MODERADO_BAIXO';
    levelLabel = 'Positividade Moderada Baixa';
    description =
      'Mostra uma postura que oscila entre o realismo cauteloso e momentos de autoconfiança. O nível de ânimo tende a depender bastante da estabilidade do ambiente ao redor.';
    characteristics = [
      'Equilíbrio delicado entre satisfação pessoal e receios sobre o futuro',
      'Confiança que varia de acordo com o apoio recebido no momento',
      'Capacidade de se recuperar após dificuldades, ainda que com certa hesitação inicial',
    ];
    strengths = [
      'Avalia situações sem cair em euforia exagerada nem em pessimismo extremo',
      'Sensibilidade para perceber quando o cenário pede prudência ou ajuste de rota',
    ];
    cautions = [
      'Maior vulnerabilidade ao desânimo quando vários problemas acontecem ao mesmo tempo',
      'Pode adiar novos projetos por excesso de cautela quanto ao resultado',
    ];
    personalProfessionalReflections = [
      'Na liderança, costuma manter a rotina estável, mas pode demorar a comemorar avanços com o time.',
      'Criar o hábito de reconhecer as próprias qualidades fortalece uma postura positiva mais firme.',
    ];
  } else if (meanScore < 4.5) {
    level = 'MODERADO_ALTO';
    levelLabel = 'Positividade Moderada Alta';
    description =
      'Reflete uma postura positiva sólida e equilibrada sobre quem você é, sua história e suas perspectivas para o futuro, sustentada por uma boa percepção de apoio nas relações.';
    characteristics = [
      'Autoestima estável e saudável, com facilidade para reconhecer as próprias conquistas',
      'Atitude construtiva diante de impasses e abertura para pedir e oferecer ajuda',
      'Expectativa consistente de que o futuro reserva boas oportunidades',
    ];
    strengths = [
      'Boa resistência emocional diante de contratempos e pressões no trabalho',
      'Influência positiva no clima da equipe, estimulando cooperação e ânimo',
      'Disposição para enfrentar mudanças mantendo a calma interna',
    ];
    cautions = [
      'Atenção para não deixar de lado riscos reais em projetos mais complexos',
      'Cuidado para que a boa convivência não impeça cobranças necessárias no trabalho',
    ];
    personalProfessionalReflections = [
      'Transmite segurança e credibilidade em papéis de liderança e gestão de pessoas.',
      'Sua estabilidade ajuda a acalmar o ambiente em momentos de mudança na organização.',
    ];
  } else {
    level = 'ALTO';
    levelLabel = 'Positividade Alta';
    description =
      'Indica uma forte tendência natural a enxergar a si mesmo, a própria história, o futuro e as relações humanas com confiança, entusiasmo e gratidão.';
    characteristics = [
      'Forte confiança na própria capacidade de superar obstáculos e orgulho saudável do caminho percorrido',
      'Crença viva nas possibilidades do futuro e confiança no trabalho em grupo',
      'Sensação frequente de satisfação e sentido no dia a dia',
    ];
    strengths = [
      'Energia emocional contagiante, que mobiliza pessoas e equipes rumo a metas ambiciosas',
      'Alta tolerância ao estresse e facilidade para recuperar o ânimo após dificuldades',
      'Tendência a inspirar coragem e solidariedade nos ambientes onde atua',
    ];
    cautions = [
      'Importante ouvir com atenção os alertas de colegas mais cautelosos ou céticos',
      'Evitar achar que todas as pessoas mantêm o ânimo com a mesma facilidade natural',
    ];
    personalProfessionalReflections = [
      'Funciona como um forte motor de motivação em cargos de liderança e estratégia.',
      'O desafio na gestão é garantir que todo esse entusiasmo venha acompanhado de análise prática.',
    ];
  }

  return {
    rawScore: totalRawScore,
    meanScore,
    level,
    levelLabel,
    description,
    characteristics,
    strengths,
    cautions,
    personalProfessionalReflections,
  };
}

/**
 * Cálculo oficial da subescala de OTIMISMO do ELOT (Extended Life Orientation Test)
 * 6 Itens de Otimismo: Itens globais 11, 14, 16, 19, 25, 27.
 */
export function calculateOptimism(answers: Record<number, number>): OptimismResult {
  const optimismItemIds = [11, 14, 16, 19, 25, 27];

  for (const id of optimismItemIds) {
    if (!answers[id] || answers[id] < 1 || answers[id] > 5) {
      throw new Error(`Resposta ausente ou inválida para o item de Otimismo ${id}.`);
    }
  }

  const rawScore = optimismItemIds.reduce((acc, id) => acc + answers[id], 0);
  const meanScore = Number((rawScore / 6).toFixed(2));

  let level: 'BAIXO' | 'MODERADO' | 'ELEVADO';
  let levelLabel: string;
  let description: string;
  let strengths: string[];
  let cautions: string[];
  let decisionMakingReflections: string[];
  let opportunityReflections: string[];

  if (meanScore < 3.0) {
    level = 'BAIXO';
    levelLabel = 'Otimismo Baixo';
    description =
      'Indica pouca tendência espontânea a esperar resultados favoráveis. Há cautela em acreditar que ideias novas darão certo sem garantias claras e imediatas.';
    strengths = [
      'Prudência ao investir tempo e recursos antes de dar novos passos',
      'Postura apoiada em fatos comprovados, evitando expectativas sem base',
    ];
    cautions = [
      'Risco de hesitar demais e perder boas oportunidades que pedem ação rápida',
      'Tendência a subestimar as chances reais de sucesso em cenários incertos',
    ];
    decisionMakingReflections = [
      'Nas decisões de trabalho, exige muitas provas antes de avançar. Isso protege contra erros apressados, mas pode atrasar a entrada em novos projetos.',
    ];
    opportunityReflections = [
      'Pode olhar para propostas inovadoras com desconfiança inicial, precisando de apoio estruturado para enxergar os ganhos possíveis.',
    ];
  } else if (meanScore < 4.0) {
    level = 'MODERADO';
    levelLabel = 'Otimismo Moderado';
    description =
      'Mostra uma expectativa equilibrada sobre o futuro. Consegue enxergar o sucesso dos projetos sem deixar de considerar o esforço prático necessário para chegar lá.';
    strengths = [
      'Otimismo realista: espera bons resultados, mas sabe que eles dependem de preparo e dedicação',
      'Capacidade de manter a equipe animada sem criar promessas irreais',
    ];
    cautions = [
      'Em momentos de muita pressão, pode travar se o cenário à frente parecer confuso',
    ];
    decisionMakingReflections = [
      'Toma decisões equilibradas, unindo ambição com verificação prática dos fatos e planos alternativos.',
    ];
    opportunityReflections = [
      'Avalia oportunidades com clareza, avançando com passos consistentes e bem medidos.',
    ];
  } else {
    level = 'ELEVADO';
    levelLabel = 'Otimismo Elevado';
    description =
      'Expressa uma forte confiança de que as situações futuras terão bons resultados. Caracteriza-se por alta disposição para empreender, testar novidades e conduzir mudanças.';
    strengths = [
      'Coragem para abrir novas frentes e enfrentar cenários instáveis',
      'Capacidade natural de envolver pessoas em planos de futuro estimulantes',
      'Persistência acima da média diante de atrasos ou recuos temporários',
    ];
    cautions = [
      'Risco de enxergar apenas sinais que confirmam sua torcida, subestimando prazos ou custos',
      'Possibilidade de interpretar alertas válidos da equipe como simples resistência a mudanças',
    ];
    decisionMakingReflections = [
      'Tende a decidir rápido, olhando para os ganhos futuros; beneficia-se muito de revisões práticas e opiniões mais cautelosas antes de fechar acordos.',
    ];
    opportunityReflections = [
      'Enxerga oportunidades mesmo em períodos turbulentos, atuando como um forte impulso para inovação.',
    ];
  }

  return {
    rawScore,
    meanScore,
    level,
    levelLabel,
    description,
    strengths,
    cautions,
    decisionMakingReflections,
    opportunityReflections,
  };
}

/**
 * Cálculo oficial da subescala de PESSIMISMO do ELOT (Extended Life Orientation Test)
 * 9 Itens de Pessimismo: Itens globais 10, 12, 13, 18, 20, 22, 24, 26, 28.
 */
export function calculatePessimism(answers: Record<number, number>): PessimismResult {
  const pessimismItemIds = [10, 12, 13, 18, 20, 22, 24, 26, 28];

  for (const id of pessimismItemIds) {
    if (!answers[id] || answers[id] < 1 || answers[id] > 5) {
      throw new Error(`Resposta ausente ou inválida para o item de Pessimismo ${id}.`);
    }
  }

  const rawScore = pessimismItemIds.reduce((acc, id) => acc + answers[id], 0);
  const meanScore = Number((rawScore / 9).toFixed(2));

  let level: 'BAIXO' | 'MODERADO' | 'ELEVADO';
  let levelLabel: string;
  let description: string;
  let strengths: string[];
  let cautions: string[];
  let riskAnticipationReflections: string[];
  let difficultyPerceptionReflections: string[];

  if (meanScore < 2.33) {
    level = 'BAIXO';
    levelLabel = 'Pessimismo Baixo';
    description =
      'Indica pouca tendência a antecipar fracassos ou contratempos. Há confiança de que as coisas seguirão um bom caminho, raramente esperando que algo dê errado.';
    strengths = [
      'Leveza no trabalho, sem preocupações excessivas ou pensamentos repetitivos sobre problemas',
      'Agilidade para tocar projetos sem travar por medo de errar',
    ];
    cautions = [
      'Pode ficar exposto a riscos do dia a dia que não foram previstos ou a surpresas desagradáveis',
      'Tende a deixar planos B de lado por achá-los excesso de burocracia',
    ];
    riskAnticipationReflections = [
      'Vale criar o hábito de revisar riscos antes de projetos importantes, imaginando o que poderia dar errado para evitar pontos cegos.',
    ];
    difficultyPerceptionReflections = [
      'Encara dificuldades como detalhes fáceis de resolver, o que ajuda no ânimo, mas pede atenção para não subestimar problemas estruturais.',
    ];
  } else if (meanScore < 3.33) {
    level = 'MODERADO';
    levelLabel = 'Pessimismo Moderado';
    description =
      'Mostra uma cautela atenta e útil. Você reconhece que falhas e imprevistos acontecem na vida e no trabalho, e usa essa percepção para se preparar melhor e prevenir problemas.';
    strengths = [
      'Prudência sem desânimo: antecipa o que pode dar errado para se prevenir com antecedência',
      'Bom equilíbrio para funções ligadas a controle de riscos, finanças e qualidade',
    ];
    cautions = [
      'Sob pressão contínua, essa atenção preventiva pode virar preocupação exagerada',
    ];
    riskAnticipationReflections = [
      'Boa capacidade de prever saídas alternativas e se proteger antes de assumir compromissos difíceis de reverter.',
    ];
    difficultyPerceptionReflections = [
      'Enxerga os obstáculos com clareza, sem desespero e sem ingenuidade, buscando corrigir pontos frágeis.',
    ];
  } else {
    level = 'ELEVADO';
    levelLabel = 'Pessimismo Elevado';
    description =
      'Mostra uma forte tendência a esperar resultados negativos e falhas possíveis. Essa postura funciona como uma proteção crítica (pessimismo defensivo) quando bem usada, mas pode gerar apreensão excessiva se passar da medida.';
    strengths = [
      'Olhar atento para encontrar falhas escondidas, descumprimento de regras e riscos legais',
      'Alto rigor em revisões, leitura de contratos e análise de projetos complexos',
      'Raramente é pego de surpresa por crises, pois costuma manter planos de defesa prontos',
    ];
    cautions = [
      'Risco de ceticismo em excesso, que pode desanimar colegas e gerar atrito com perfis mais arrojados',
      'Perigo de adiar decisões importantes por buscar uma segurança total que nem sempre existe',
    ];
    riskAnticipationReflections = [
      'Sua mente enxerga cenários ruins com rapidez. O segredo é transformar essa percepção em listas de verificação e ações preventivas, em vez de travar novas iniciativas.',
    ];
    difficultyPerceptionReflections = [
      'Às vezes pode sentir que tudo conspira contra o plano. Separar fatos concretos de receios antecipados ajuda a manter a produtividade.',
    ];
  }

  return {
    rawScore,
    meanScore,
    level,
    levelLabel,
    description,
    strengths,
    cautions,
    riskAnticipationReflections,
    difficultyPerceptionReflections,
  };
}

/**
 * Inteligência Interpretativa Integrada Metodologia COMET
 */
export function calculateCometCrossAnalysis(
  pos: PositivityResult,
  opt: OptimismResult,
  pess: PessimismResult
): CometCrossAnalysis {
  let quadrantKey: 'OTIMISMO_PURO' | 'OTIMISMO_ESTRATEGICO' | 'PRAGMATISMO_NEUTRO' | 'PESSIMISMO_DEFENSIVO';
  let quadrantTitle: string;
  let quadrantSubtitle: string;
  let summary: string;

  const isHighOpt = opt.meanScore >= 3.5;
  const isHighPess = pess.meanScore >= 2.8;

  if (isHighOpt && !isHighPess) {
    quadrantKey = 'OTIMISMO_PURO';
    quadrantTitle = 'Otimismo Disposicional Puro (Foco na Recompensa)';
    quadrantSubtitle = 'Alta expectativa de sucesso combinada com baixa aversão ao risco.';
    summary =
      'Seu jeito de pensar é movido principalmente pelas oportunidades e pela confiança no que deseja conquistar. Você acredita que as coisas tendem a dar certo e se livra rápido de pensamentos derrotistas.';
  } else if (isHighOpt && isHighPess) {
    quadrantKey = 'OTIMISMO_ESTRATEGICO';
    quadrantTitle = 'Otimismo Estratégico / Vigilante (Visão e Cautela)';
    quadrantSubtitle = 'Visão arrojada de futuro aliada a uma análise rigorosa de possíveis falhas.';
    summary =
      'Combinação muito equilibrada para quem toma decisões: você tem coragem para sonhar alto e, ao mesmo tempo, mantém um radar ligado para mapear o que pode dar errado no caminho.';
  } else if (!isHighOpt && isHighPess) {
    quadrantKey = 'PESSIMISMO_DEFENSIVO';
    quadrantTitle = 'Pessimismo Defensivo / Proteção Analítica';
    quadrantSubtitle = 'Foco principal em evitar perdas e identificar riscos antes de agir.';
    summary =
      'Sua atenção prioriza a segurança, a proteção do que já foi conquistado e a redução de falhas. Você não se convence por promessas fáceis e avalia com rigor se um plano realmente se sustenta.';
  } else {
    quadrantKey = 'PRAGMATISMO_NEUTRO';
    quadrantTitle = 'Pragmatismo Factual / Realismo Neutro';
    quadrantSubtitle = 'Postura equilibrada, distante tanto da euforia quanto do alarme antecipado.';
    summary =
      'Você costuma se manter focado nos fatos concretos do presente. Não gasta energia esperando milagres nem se desgasta imaginando desastres sem motivo.';
  }

  let positivityCrossInsight: string;
  if (pos.meanScore >= 3.75 && quadrantKey === 'OTIMISMO_PURO') {
    positivityCrossInsight =
      'Há forte coerência no seu perfil: sua boa autoestima e satisfação com a vida (P-Scale) alimentam diretamente sua confiança em conquistas futuras (Otimismo ELOT), com pouca interferência de medos (Baixo Pessimismo).';
  } else if (pos.meanScore >= 3.75 && quadrantKey === 'OTIMISMO_ESTRATEGICO') {
    positivityCrossInsight =
      'Configuração de grande equilíbrio emocional: sua segurança pessoal (P-Scale) impede que o pessimismo elevado vire angústia, mantendo-o apenas como uma ferramenta prática para planejar e prevenir falhas.';
  } else if (pos.meanScore < 3.5 && quadrantKey === 'OTIMISMO_PURO') {
    positivityCrossInsight =
      'Um contraste que vale observar: você espera um futuro muito positivo (Otimismo Alto), mas avalia seu momento atual ou o apoio que recebe hoje de forma mais dura (Positividade Baixa). O futuro acaba sendo visto como saída para melhorar o presente.';
  } else if (pos.meanScore >= 3.75 && quadrantKey === 'PESSIMISMO_DEFENSIVO') {
    positivityCrossInsight =
      'Combinação curiosa e produtiva: você confia em si mesmo e no próprio trabalho (P-Scale Alta), mas desconfia do cenário externo e das variáveis que não controla (Pessimismo Alto). Confia na sua dedicação, mas não conta com a sorte.';
  } else {
    positivityCrossInsight =
      'Boa sintonia entre a forma como você se avalia hoje e o modo como enxerga o futuro, mostrando controle emocional estável e pé no chão.';
  }

  const convergences = [
    `Abertura para esperar resultados ${opt.level === 'ELEVADO' ? 'muito promissores' : 'moderados e graduais'}.`,
    `Filtro de cautela em nível ${pess.levelLabel.toLowerCase()}, ajustando o cuidado exigido antes de agir.`,
    `Sua base de Positividade Geral (${pos.levelLabel}) funciona como apoio emocional para sustentar suas decisões.`,
  ];

  const divergences = [
    opt.level === 'ELEVADO' && pess.level === 'ELEVADO'
      ? 'Tensão produtiva entre a vontade de avançar rápido e a necessidade de checar etapas de segurança.'
      : 'Sem grandes contradições: suas expectativas caminham junto com sua leitura dos riscos.',
    pos.meanScore >= 4.0 && pess.meanScore >= 3.3
      ? 'Contraste entre a confiança calorosa no próprio valor e a análise fria de possíveis falhas na rotina.'
      : 'Boa harmonia entre a confiança pessoal e a visão sobre os objetivos no trabalho.',
  ];

  const hypothesesToInvestigate = [
    'Como seu jeito de esperar o futuro influencia a velocidade com que você aprova gastos ou novas contratações?',
    'Como você reage quando pessoas mais céticas questionam projetos que o entusiasmam?',
    'Em crises repentinas, você parte logo para buscar saídas criativas ou para primeiro medir os prejuízos?',
    'As pessoas ao seu redor percebem sua postura como inspiradora, exigente, prudente ou dura demais?',
  ];

  const businessImpacts = {
    leadership:
      opt.meanScore >= 3.8
        ? 'Liderança inspiradora e voltada ao crescimento; o cuidado é não parecer distante das dificuldades práticas da equipe.'
        : 'Liderança firme e realista, que orienta o time com metas claras e possíveis, evitando promessas vazias.',
    management:
      pess.meanScore >= 3.0
        ? 'Gestão focada em estabilidade, processos bem definidos e controle para evitar surpresas ruins.'
        : 'Gestão ágil e prática, com menos burocracia preventiva e maior tolerância a pequenos desvios no caminho.',
    planning:
      'Consegue desenhar planos considerando tanto o cenário ideal de crescimento quanto os testes necessários para situações difíceis.',
    decisionMaking:
      opt.meanScore >= 3.5 && pess.meanScore < 2.5
        ? 'Decide rápido pensando nos ganhos; vale cuidar para não deixar de lado planos alternativos e garantias de saída.'
        : opt.meanScore >= 3.5 && pess.meanScore >= 2.8
        ? 'Decide com precisão e bom senso, olhando para os ganhos potenciais sem perder de vista os riscos envolvidos.'
        : 'Decide passo a passo e com cuidado, buscando provas concretas e proteção contra perdas.',
    changeManagement:
      'Capacidade de conduzir mudanças na equipe mantendo o ânimo e prevendo possíveis resistências das pessoas.',
    opportunityPerception:
      opt.meanScore >= 3.5
        ? 'Olhar atento para identificar tendências, novidades e boas chances de crescimento no mercado.'
        : 'Olhar voltado para melhorar o que já existe, reduzir custos e consolidar vantagens seguras.',
    riskAnticipation:
      pess.meanScore >= 3.0
        ? 'Vigilância constante para proteger o trabalho e a empresa contra falhas financeiras, operacionais e de imagem.'
        : 'Relação mais tranquila com o risco; ganha muito ao contar com colegas mais detalhistas para revisar pontos técnicos.',
  };

  return {
    quadrantKey,
    quadrantTitle,
    quadrantSubtitle,
    summary,
    convergences,
    divergences,
    hypothesesToInvestigate,
    positivityCrossInsight,
    businessImpacts,
  };
}

/**
 * Plano de Desenvolvimento Individual COMET (7 Pilares Obrigatórios)
 */
export function generateDevelopmentPlan(
  _pos: PositivityResult,
  opt: OptimismResult,
  pess: PessimismResult,
  _analysis: CometCrossAnalysis
): DevelopmentPlan {
  let mainStrength: string;
  let mainAttentionPoint: string;
  let developmentAspect: string;
  let practicalRecommendation: string;
  let reflectionExercise: string;
  let professionalAction: string;
  let behavioralIndicator: string;

  if (opt.meanScore >= 3.5 && pess.meanScore < 2.5) {
    mainStrength =
      'Grande capacidade de iniciativa e entusiasmo que anima a equipe em torno de metas ousadas, sem hesitação desnecessária.';
    mainAttentionPoint =
      'Tendência a subestimar atritos do dia a dia, atrasos de prazo e custos imprevistos em projetos novos.';
    developmentAspect =
      'Criar o hábito de testar a própria ideia pensando no que pode dar errado antes de fechar decisões importantes.';
    practicalRecommendation =
      'Antes de fechar um contrato ou lançar um projeto, separe 30 minutos com quem costuma ser mais cético no time e pergunte: "Se esse projeto der errado daqui a um ano, quais terão sido os motivos?".';
    reflectionExercise =
      'Em que momentos recentes minha empolgação com uma ideia me fez ignorar alertas importantes de colegas ou parceiros?';
    professionalAction =
      'Montar um quadro simples de riscos (chance de acontecer x tamanho do impacto) para todo projeto que exija investimento alto.';
    behavioralIndicator =
      'Menos surpresas e retrabalhos nos projetos principais nos próximos 60 dias, confirmados pelo retorno da equipe técnica.';
  } else if (opt.meanScore >= 3.5 && pess.meanScore >= 2.8) {
    mainStrength =
      'Ótima visão estratégica, unindo coragem para buscar oportunidades (Otimismo Alto) com cuidado detalhado para evitar falhas (Pessimismo Alto).';
    mainAttentionPoint =
      'Risco de cansaço mental por estar sempre em alerta, alternando entre a empolgação com ideias novas e a tensão de prever problemas.';
    developmentAspect =
      'Aprender a delegar o acompanhamento dos riscos menores para não se sobrecarregar tentando controlar tudo sozinho.';
    practicalRecommendation =
      'Divida os riscos entre "Críticos" (que você acompanha de perto) e "Rotineiros" (que você passa para a equipe acompanhar com autonomia clara).';
    reflectionExercise =
      'Consigo aproveitar as vitórias que já alcancei ou pulo logo para a próxima preocupação no horizonte?';
    professionalAction =
      'Fazer uma reunião mensal só para reconhecer e comemorar entregas concluídas antes de abrir a lista de novos problemas e cobranças.';
    behavioralIndicator =
      'Mais tempo livre para pensar na estratégia e menos reuniões de emergência nos próximos 90 dias.';
  } else if (opt.meanScore < 3.0 && pess.meanScore >= 3.0) {
    mainStrength =
      'Forte capacidade de revisar processos, diagnosticar falhas e proteger os recursos contra decisões arriscadas.';
    mainAttentionPoint =
      'Risco de um ceticismo tão forte que desestimule a criatividade do time e atrase decisões que pedem um pouco de ousadia.';
    developmentAspect =
      'Ganhar flexibilidade para autorizar testes pequenos e controlados, mesmo quando não houver 100% de certeza do sucesso.';
    practicalRecommendation =
      'Troque a pergunta "Por que isso pode dar errado?" por: "Qual é o valor máximo que podemos arriscar para testar essa ideia em pequena escala por 30 dias?".';
    reflectionExercise =
      'Quantas boas oportunidades deixei passar nos últimos dois anos apenas pelo receio de um resultado imperfeito?';
    professionalAction =
      'Aprovar e apoiar 2 pequenas ideias de melhoria propostas pela equipe, com orçamento limitado, nos próximos 45 dias.';
    behavioralIndicator =
      'Feedback da equipe mostrando que você está mais aberto a ideias novas nas próximas conversas individuais.';
  } else {
    mainStrength =
      'Clareza de análise e foco nos fatos, agindo com bom senso e sem exageros emocionais ou pressa.';
    mainAttentionPoint =
      'Risco de ficar na zona de conforto por se apegar demais ao que já funciona, deixando de inspirar a equipe com metas mais desafiadoras.';
    developmentAspect =
      'Ampliar a visão de médio e longo prazo para propor caminhos novos que motivem o time além da rotina.';
    practicalRecommendation =
      'Reserve 1 hora por semana para ler sobre novidades e modelos de trabalho fora da sua área habitual.';
    reflectionExercise =
      'Se eu não estivesse preso à rotina de hoje, que grande mudança proporia para a minha área?';
    professionalAction =
      'Montar e apresentar para a equipe ou diretoria um plano de visão para os próximos 3 anos com novas metas de crescimento.';
    behavioralIndicator =
      'Participação ativa em pelo menos um grupo ou projeto de inovação e melhoria no próximo trimestre.';
  }

  return {
    mainStrength,
    mainAttentionPoint,
    developmentAspect,
    practicalRecommendation,
    reflectionExercise,
    professionalAction,
    behavioralIndicator,
  };
}
