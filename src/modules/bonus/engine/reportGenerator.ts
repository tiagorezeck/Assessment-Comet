import type {
  InstrumentCatalogEntry,
  PersonalizedReport8Sections,
  PracticalContextItem,
} from '../types/bonus';
import type { ScoringOutput } from './scoringEngine';
import {
  analyzeAnsweredItems,
  buildMethodologyReferenceForInstrument,
} from '../data/methodologyReferences';

const VIA_STRENGTH_INSIGHTS: Record<
  string,
  { trait: string; strength: string; caution: string; practice: string; develop: string }
> = {
  'appreciation-of-beauty': {
    trait: 'Sensibilidade estética e admiração genuína por qualidade, arte, natureza e boas entregas.',
    strength: 'Capacidade de perceber detalhes refinados e encontrar inspiração onde outros passam rápido.',
    caution: 'Pode sentir frustração em ambientes desorganizados ou excessivamente utilitários.',
    practice: 'Tende a valorizar projetos bem acabados e ambientes visualmente harmoniosos.',
    develop: 'Use seu olhar estético para elevar a qualidade do seu trabalho sem travar por perfeccionismo.',
  },
  'capacity-for-love': {
    trait: 'Valorização profunda de vínculos próximos, cuidado mútuo e expressão afetiva.',
    strength: 'Facilidade para construir relações de confiança e segurança emocional.',
    caution: 'Pode absorver em excesso as dores de pessoas queridas.',
    practice: 'Investe tempo real em ouvir, apoiar e manter laços duradouros.',
    develop: 'Cultive também limites saudáveis para não descuidar das próprias necessidades.',
  },
  'citizenship-teamwork': {
    trait: 'Senso de pertencimento, lealdade e cooperação com o grupo.',
    strength: 'Confiabilidade em entregas coletivas e disposição para somar esforços.',
    caution: 'Pode ceder às prioridades do grupo mesmo quando sua própria voz precisa aparecer.',
    practice: 'Atua como ponto de união em equipes e projetos compartilhados.',
    develop: 'Pratique expor discordâncias construtivas mantendo o espírito colaborativo.',
  },
  curiosity: {
    trait: 'Interesse ativo por novidades, perguntas abertas e exploração de temas variados.',
    strength: 'Abertura para aprender rápido e enxergar oportunidades em cenários novos.',
    caution: 'Risco de dispersar atenção entre muitos interesses simultâneos sem concluir ciclos.',
    practice: 'Faz perguntas pertinentes e busca entender o funcionamento das coisas na raiz.',
    develop: 'Combine sua curiosidade com um critério simples de priorização para fechar projetos.',
  },
  'equity-fairness': {
    trait: 'Compromisso claro com imparcialidade, regras justas e tratamento respeitoso.',
    strength: 'Decisões equilibradas que transmitem segurança e credibilidade às pessoas.',
    caution: 'Pode se desgastar intensamente diante de favoritismos ou incoerências.',
    practice: 'Costuma mediar conflitos considerando os diferentes lados envolvidos.',
    develop: 'Lembre-se de equilibrar justiça objetiva com empatia pelo contexto individual.',
  },
  'forgiveness-mercy': {
    trait: 'Disposição para deixar mágoas para trás e oferecer segundas chances ponderadas.',
    strength: 'Menor acúmulo de ressentimento e maior leveza na convivência.',
    caution: 'Cuidado para não confundir perdão com tolerância repetida a limites desrespeitados.',
    practice: 'Facilita recomeços em relações pessoais e parcerias de trabalho.',
    develop: 'Associe a capacidade de perdoar a combinados claros sobre o que precisa mudar.',
  },
  gratitude: {
    trait: 'Reconhecimento frequente pelo que funciona e pelas pessoas que contribuem com sua jornada.',
    strength: 'Maior estabilidade emocional e capacidade de construir relacionamentos positivos.',
    caution: 'Evite usar a gratidão para minimizar incômodos reais que merecem solução.',
    practice: 'Costuma agradecer de forma genuína e perceber avanços cotidianos.',
    develop: 'Transforme o reconhecimento em feedbacks específicos para quem trabalha ou convive com você.',
  },
  'hope-optimism': {
    trait: 'Orientação construtiva para o futuro e confiança na capacidade de superar obstáculos.',
    strength: 'Resiliência diante de imprevistos e energia para manter o grupo engajado.',
    caution: 'Pode subestimar riscos operacionais se não checar cenários adversos.',
    practice: 'Enxerga caminhos possíveis mesmo quando um plano inicial falha.',
    develop: 'Una sua visão positiva a um plano B concreto para prazos e recursos.',
  },
  'humor-playfulness': {
    trait: 'Leveza no convívio e habilidade para aliviar tensões sem perder o respeito.',
    strength: 'Facilidade para criar conexão rápida e tornar ambientes difíceis mais respiráveis.',
    caution: 'Em conversas muito sensíveis, o humor rápido pode soar como desvio do assunto.',
    practice: 'Ajuda equipes e familiares a atravessarem dias pesados com mais equilíbrio.',
    develop: 'Observe o tempo certo entre descontrair e sustentar conversas sérias.',
  },
  perseverance: {
    trait: 'Consistência na execução e disposição para concluir o que começou.',
    strength: 'Alta confiabilidade em metas de médio e longo prazo.',
    caution: 'Pode insistir em estratégias que já deram sinais claros de precisar de ajuste.',
    practice: 'Mantém ritmo mesmo quando a novidade inicial da tarefa passa.',
    develop: 'Faça pausas periódicas para avaliar se o esforço ainda está na direção certa.',
  },
  integrity: {
    trait: 'Coerência entre discurso, valores pessoais e atitudes cotidianas.',
    strength: 'Postura transparente que sustenta confiança duradoura.',
    caution: 'Pode se cobrar excessivamente ou ser duro(a) demais consigo ao errar.',
    practice: 'Assume responsabilidades de frente e cumpre combinados.',
    develop: 'Use a mesma honestidade para reconhecer seus limites antes de assumir novas demandas.',
  },
  judgment: {
    trait: 'Hábito de pesar prós e contras, revisar evidências e evitar conclusões apressadas.',
    strength: 'Tomada de decisão sólida e menor vulnerabilidade a impulsos ou modismos.',
    caution: 'Pode demorar para decidir quando busca certeza absoluta.',
    practice: 'Ajuda outras pessoas a enxergarem lacunas lógicas em planos.',
    develop: 'Defina um limite de tempo para análise antes de partir para o teste prático.',
  },
  kindness: {
    trait: 'Atenção genuína ao bem-estar alheio e prontidão para ajudar na prática.',
    strength: 'Generosidade cotidiana que fortalece redes de apoio.',
    caution: 'Risco de dizer "sim" para todos e ficar sem tempo para tarefas próprias.',
    practice: 'Percebe rapidamente quando alguém precisa de suporte concreto.',
    develop: 'Proteja blocos fixos da sua agenda antes de assumir favores extras.',
  },
  leadership: {
    trait: 'Capacidade de organizar pessoas em torno de objetivos comuns com firmeza e justiça.',
    strength: 'Clareza para coordenar esforços e dar direção em cenários confusos.',
    caution: 'Pode assumir responsabilidade excessiva pelos resultados do grupo.',
    practice: 'Naturalmente estrutura papéis, prioridades e próximos passos em grupo.',
    develop: 'Pratique delegar não só tarefas, mas também espaço de decisão.',
  },
  'love-of-learning': {
    trait: 'Satisfação em aprofundar conhecimentos e dominar novas competências.',
    strength: 'Atualização contínua e autonomia intelectual.',
    caution: 'Pode acumular cursos e leituras sem aplicar o conteúdo no dia a dia.',
    practice: 'Mergulha com prazer em manuais, livros e temas complexos.',
    develop: 'Para cada novo tema estudado, defina uma aplicação prática imediata.',
  },
  'modesty-humility': {
    trait: 'Postura discreta que deixa os resultados falarem sem necessidade de autopromoção.',
    strength: 'Facilidade para reconhecer erros, ouvir feedbacks e trabalhar sem vaidade.',
    caution: 'Em ambientes competitivos, suas entregas podem passar despercebidas.',
    practice: 'Colabora sem disputar holofotes e valoriza o mérito dos colegas.',
    develop: 'Pratique registrar e comunicar seus resultados com naturalidade e objetividade.',
  },
  creativity: {
    trait: 'Busca por caminhos originais e combinações inéditas para resolver problemas.',
    strength: 'Capacidade de destravar impasses quando métodos tradicionais não funcionam.',
    caution: 'Rotinas muito repetitivas e rígidas tendem a drenar seu interesse.',
    practice: 'Propõe melhorias, formatos novos e soluções fora do padrão.',
    develop: 'Associe suas ideias novas a critérios simples de viabilidade e prazo.',
  },
  perspective: {
    trait: 'Visão ampla de contexto para distinguir o essencial do acessório.',
    strength: 'Capacidade de oferecer conselhos maduros e manter serenidade em crises.',
    caution: 'Pode parecer distante se focar só no quadro geral e pular detalhes imediatos.',
    practice: 'Pessoas próximas costumam pedir sua opinião antes de decisões importantes.',
    develop: 'Traduza sua visão estratégica em passos simples que outros consigam executar.',
  },
  prudence: {
    trait: 'Cuidado na escolha de caminhos e antecipação de consequências antes de agir.',
    strength: 'Redução de erros evitáveis, desperdícios e arrependimentos.',
    caution: 'Excesso de cautela pode adiar oportunidades que exigem algum risco calculado.',
    practice: 'Planeja margens de segurança financeiras, de tempo e de qualidade.',
    develop: 'Diferencie riscos irreversíveis de experimentos seguros de baixo custo.',
  },
  'self-regulation': {
    trait: 'Disciplina para alinhar impulsos imediatos a objetivos de longo prazo.',
    strength: 'Constância em hábitos saudáveis, foco e gestão emocional.',
    caution: 'Autocontrole rígido demais pode gerar cansaço ou pouca flexibilidade para descanso.',
    practice: 'Mantém rotina organizada mesmo diante de distrações.',
    develop: 'Inclua pausas intencionais e recompensas saudáveis na sua rotina.',
  },
  'social-intelligence': {
    trait: 'Leitura apurada de sinais emocionais, intenções e dinâmicas entre pessoas.',
    strength: 'Tato para adaptar a comunicação ao interlocutor e conduzir conversas delicadas.',
    caution: 'Pode ficar hiperatento(a) às reações alheias em ambientes tensos.',
    practice: 'Identifica rapidamente climas de grupo e necessidades não ditas.',
    develop: 'Confirme suas percepções fazendo perguntas abertas em vez de supor tudo sozinho(a).',
  },
  spirituality: {
    trait: 'Busca por sentido amplo, coerência existencial e valores que orientam a vida.',
    strength: 'Âncora interna de propósito em momentos de transição ou perda.',
    caution: 'Pode sentir desconexão em ambientes que tratam tudo apenas por metas numéricas.',
    practice: 'Conecta decisões cotidianas a um propósito maior.',
    develop: 'Traduza seus valores em escolhas concretas na rotina semanal.',
  },
  valor: {
    trait: 'Disposição para defender convicções e enfrentar situações difíceis sem recuar por medo.',
    strength: 'Firmeza em conversas difíceis e iniciativa diante de desafios.',
    caution: 'Em situações tensas, a franqueza direta pode soar ríspida se faltar tato.',
    practice: 'Posiciona-se com clareza mesmo quando uma opinião não é popular.',
    develop: 'Combine coragem com escuta ativa para ampliar a adesão às suas posições.',
  },
  zest: {
    trait: 'Energia física e mental elevada para encarar o dia com disposição.',
    strength: 'Vitalidade contagiante e prontidão para colocar projetos em movimento.',
    caution: 'Pode sobrecarregar a agenda aceitando estímulos além da capacidade de recuperação.',
    practice: 'Inicia atividades com entusiasmo e anima quem está ao redor.',
    develop: 'Respeite ciclos de sono e desaceleração para sustentar essa energia no longo prazo.',
  },
};

function buildFooter(instrument: InstrumentCatalogEntry): string {
  const parts = [
    `${instrument.dossier.fullName} · Versão: ${instrument.dossier.versionUsed}`,
    `Fonte: ${instrument.dossier.originalAuthor}`,
    `Direitos: ${instrument.dossier.usageRightsStatus}`,
  ];
  if (instrument.dossier.mandatoryAttribution) {
    parts.push(`Crédito obrigatório: ${instrument.dossier.mandatoryAttribution}`);
  }
  return parts.join(' | ');
}

export function generatePersonalizedReport(
  instrument: InstrumentCatalogEntry,
  scoring: ScoringOutput,
  answers?: Record<string, number>
): PersonalizedReport8Sections {
  const footer = buildFooter(instrument);
  const methodologyReference = buildMethodologyReferenceForInstrument(instrument, scoring);
  const { domainBreakdown, highlightedItems } = analyzeAnsweredItems(
    instrument,
    scoring,
    answers
  );

  // 1. OEJTS 1.2
  if (instrument.id === 'inst:oejts12:v1') {
    const [ei, sn, tf, jp] = scoring.dimensions;
    const type = scoring.oejtsType ?? 'INTJ';
    const ePct = ei.extra?.rightPct ?? 50;
    const iPct = ei.extra?.leftPct ?? 50;
    const nPct = sn.extra?.rightPct ?? 50;
    const sPct = sn.extra?.leftPct ?? 50;
    const tPct = tf.extra?.rightPct ?? 50;
    const fPct = tf.extra?.leftPct ?? 50;
    const pPct = jp.extra?.rightPct ?? 50;
    const jPct = jp.extra?.leftPct ?? 50;

    const isE = ePct > 50;
    const isN = nPct > 50;
    const isT = tPct > 50;
    const isP = pPct > 50;

    const balancedAxes = scoring.dimensions
      .filter((d) => d.extra?.clarity === 'Equilibrada')
      .map((d) => d.shortName);

    const strongAxes = scoring.dimensions
      .filter((d) => d.extra?.clarity === 'Clara')
      .map((d) => d.bandLabel ?? d.shortName);

    const whatItMeans =
      `Seu resultado indica tendência ao padrão ${type}, que descreve suas preferências mais confortáveis no dia a dia — e não uma caixa rígida de personalidade. ` +
      (balancedAxes.length > 0
        ? `Nos eixos ${balancedAxes.join(' e ')}, suas respostas ficaram próximas do centro, mostrando facilidade para transitar entre os dois estilos conforme o contexto.`
        : `Suas preferências apareceram bem definidas nos quatro eixos avaliados, mostrando um estilo recorrente de energia, foco, decisão e organização.`);

    const mainCharacteristics = [
      isE
        ? `Energia voltada para fora (${ePct}% Extroversão): você tende a pensar melhor conversando, trocando ideias e interagindo com o ambiente.`
        : `Energia voltada para dentro (${iPct}% Introversão): você tende a processar melhor ideias com calma e precisa de momentos individuais para recarregar.`,
      isN
        ? `Atenção voltada para padrões e futuro (${nPct}% Intuição): você costuma buscar significados, conexões amplas e novas possibilidades.`
        : `Atenção voltada para fatos concretos (${sPct}% Sensação): você valoriza informações práticas, experiência direta e detalhes observáveis no presente.`,
      isT
        ? `Decisão guiada por análise lógica (${tPct}% Pensamento): diante de escolhas difíceis, tende a priorizar coerência, critérios objetivos e imparcialidade.`
        : `Decisão guiada por valores e impacto humano (${fPct}% Sentimento): diante de escolhas difíceis, tende a considerar primeiro como as pessoas serão afetadas.`,
      isP
        ? `Rotina flexível e exploratória (${pPct}% Percepção): prefere manter opções abertas, adaptar planos em movimento e reagir ao que surge.`
        : `Rotina estruturada e previsível (${jPct}% Julgamento): sente mais conforto quando prazos, listas e etapas estão definidos com antecedência.`,
    ];

    const strengths = [
      isE ? 'Facilidade para iniciar conversas, mobilizar pessoas e testar ideias em voz alta.' : 'Capacidade de escuta profunda, concentração sustentada e reflexão antes de agir.',
      isN ? 'Visão de conjunto para conectar temas distantes e imaginar soluções originais.' : 'Praticidade e precisão para transformar ideias em rotinas executáveis.',
      isT ? 'Clareza para avaliar problemas sem se perder em pressões emocionais momentâneas.' : 'Sensibilidade relacional para perceber climas de equipe e construir consenso.',
      isP ? 'Jogo de cintura para lidar com mudanças inesperadas sem travar.' : 'Disciplina de fechamento para cumprir combinados e manter prazos sob controle.',
    ];

    const attentionPoints = [
      isE ? 'Evite preencher toda a agenda com interações a ponto de reduzir seu tempo de síntese individual.' : 'Cuidado para não reter boas ideias por tempo demais antes de compartilhá-las com o grupo.',
      isN ? 'Atenção a detalhes operacionais e prazos concretos que sustentam grandes visões.' : 'Reserve espaço para questionar rotinas antigas mesmo quando elas parecem funcionar bem.',
      isT ? 'Ao dar feedbacks diretos, considere como a outra pessoa receberá a mensagem.' : 'Em decisões difíceis, lembre-se de que dizer "não" com clareza também protege relações.',
      isP ? 'Crie marcos mínimos de conclusão para evitar acúmulo de tarefas abertas na reta final.' : 'Pratique tolerar ajustes de rota quando surgirem informações novas relevantes.',
    ];

    const practicalAppearances: PracticalContextItem[] = [
      {
        domain: 'Trabalho',
        text: `${isN ? 'Prefere projetos onde possa enxergar propósito e desenho estratégico' : 'Entrega melhor quando objetivos, recursos e etapas estão claros'}, atuando com ${isP ? 'adaptabilidade a demandas dinâmicas' : 'planejamento sequencial e previsibilidade'}.`,
      },
      {
        domain: 'Tomada de decisões',
        text: `Combina ${isN ? 'leitura de possibilidades futuras' : 'fatos já comprovados'} com ${isT ? 'critérios lógicos e custo-benefício' : 'impacto nos valores e nas pessoas envolvidas'}.`,
      },
      {
        domain: 'Relacionamentos',
        text: `${isE ? 'Tende a demonstrar interesse por meio de presença ativa e diálogo frequente' : 'Valoriza conversas mais profundas em grupos menores'}, buscando equilíbrio com pessoas de estilo ${!isP ? 'mais espontâneo' : 'mais metódico'}.`,
      },
      {
        domain: 'Aprendizagem',
        text: `${isN ? 'Aprende melhor entendendo primeiro o conceito geral antes dos exercícios' : 'Aprende melhor com exemplos concretos e aplicação prática imediata'}.`,
      },
    ];

    const howToDevelop = [
      isE
        ? 'Reserve 20 minutos diários sem notificações para organizar prioridades antes de responder demandas externas.'
        : 'Em reuniões importantes, anote previamente 2 pontos que deseja posicionar logo nos primeiros minutos.',
      isT
        ? 'Antes de encerrar uma análise técnica, pergunte explicitamente como os envolvidos se sentem com a mudança.'
        : 'Em negociações difíceis, liste 3 critérios objetivos em papel para não decidir apenas por desconforto emocional.',
      isP
        ? 'Use entregas intermediárias curtas (check-ins de 48h) em projetos longos para evitar correria de última hora.'
        : 'Separe um bloco semanal livre de compromissos fixos para lidar com imprevistos sem estresse.',
    ];

    return {
      headlineResult: `Perfil ${type}`,
      primaryMetricLabel: 'Clareza das Dimensões',
      primaryMetricValue:
        strongAxes.length > 0
          ? `${strongAxes.length} de 4 eixos com tendência clara`
          : 'Perfil com flexibilidade entre polos',
      whatItMeans,
      respondentExplanation:
        `Em termos simples, o código ${type} resume quatro escolhas cotidianas: onde você recarrega energia (${isE ? 'trocando com pessoas — Extroversão' : 'em momentos individuais — Introversão'}), como capta informações (${isN ? 'buscando padrões e ideias — Intuição' : 'focando fatos concretos — Sensação'}), como decide (${isT ? 'lógica e critérios objetivos — Pensamento' : 'impacto humano e valores — Sentimento'}) e como organiza a rotina (${isP ? 'flexibilidade aberta — Percepção' : 'planejamento prévio — Julgamento'}). Não mede capacidade ou inteligência: apenas mostra qual modo exige menos esforço natural para você hoje.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics,
      strengths,
      attentionPoints,
      practicalAppearances,
      howToDevelop,
      finalSummary: `Seu perfil ${type} sintetiza suas preferências atuais entre ${ei.extra?.leftPole}/${ei.extra?.rightPole}, ${sn.extra?.leftPole}/${sn.extra?.rightPole}, ${tf.extra?.leftPole}/${tf.extra?.rightPole} e ${jp.extra?.leftPole}/${jp.extra?.rightPole}. ${scoring.oejtsConsistencyNote ?? ''} Use essas tendências como mapa de autoconhecimento prático, nunca como limite para o que você pode aprender.`,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 2. IPIP-VIA-R (24 Forças)
  if (instrument.id === 'inst:ipip_via_r:v1') {
    const top5 = scoring.dimensions.slice(0, 5);
    const bottom5 = scoring.dimensions.slice(-5);

    const topInsights = top5.map((d) => ({
      dim: d,
      info: VIA_STRENGTH_INSIGHTS[d.dimensionId],
    }));
    const bottomInsights = bottom5.map((d) => ({
      dim: d,
      info: VIA_STRENGTH_INSIGHTS[d.dimensionId],
    }));

    return {
      headlineResult: `Top 5: ${top5.map((d) => d.shortName).join(' · ')}`,
      primaryMetricLabel: 'Força nº 1',
      primaryMetricValue: `${top5[0].shortName} (${top5[0].score}/20)`,
      whatItMeans:
        `O inventário mapeou suas 24 forças de caráter em ordem de predominância. Suas cinco forças no topo (${top5.map((t) => t.shortName).join(', ')}) representam os recursos que aparecem com mais naturalidade no seu comportamento e costumam gerar maior sensação de autenticidade quando colocados em prática. As forças no final do ranking não significam defeitos — apenas recursos menos acionados hoje.`,
      respondentExplanation:
        `Você respondeu 96 afirmações comparando 24 virtudes psicológicas. Suas forças no topo — lideradas por ${top5[0].shortName} (${top5[0].score}/20) e ${top5[1].shortName} (${top5[1].score}/20) — são os "motores naturais" que lhe dão energia quando você os usa no trabalho ou nas relações. Já os itens abaixo no ranking (como ${bottom5[4].shortName}) não são pontos fracos clínicos: são apenas recursos que hoje você aciona menos automaticamente.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: topInsights.map(
        ({ dim, info }) => `${dim.extra?.rank}º · ${dim.shortName} (${dim.score}/20): ${info?.trait ?? 'Força de caráter destacada neste perfil.'}`
      ),
      strengths: topInsights.map(
        ({ dim, info }) => `${dim.shortName}: ${info?.strength ?? 'Recurso pessoal disponível com naturalidade.'}`
      ),
      attentionPoints: [
        ...topInsights.slice(0, 2).map(
          ({ dim, info }) => `Uso excessivo de ${dim.shortName}: ${info?.caution ?? 'Observe quando essa força passa do ponto.'}`
        ),
        ...bottomInsights.slice(-2).map(
          ({ dim }) => `${dim.shortName} (${dim.score}/20 · ${dim.extra?.rank}º lugar): aparece com menor frequência hoje e pode exigir esforço intencional quando a situação pedir.`
        ),
      ],
      practicalAppearances: [
        {
          domain: 'Vida pessoal',
          text: `${topInsights[0].dim.shortName} e ${topInsights[1].dim.shortName} tendem a guiar suas escolhas de lazer e bem-estar: ${topInsights[0].info?.practice ?? ''}`,
        },
        {
          domain: 'Trabalho',
          text: `No ambiente profissional, você entrega seu melhor valor quando consegue combinar ${topInsights[0].dim.shortName} com ${topInsights[2].dim.shortName}.`,
        },
        {
          domain: 'Forma de lidar com desafios',
          text: `Em momentos de pressão, você tende a recorrer primeiro a ${topInsights[0].dim.shortName} e ${topInsights[1].dim.shortName}; apoiar-se também em ${bottomInsights[4].dim.shortName} pode ampliar suas opções de resposta.`,
        },
      ],
      howToDevelop: [
        ...topInsights.slice(0, 2).map(
          ({ dim, info }) => `Potencializar ${dim.shortName}: ${info?.develop ?? 'Escolha uma atividade semanal para aplicar essa força de forma consciente.'}`
        ),
        `Ativar uma força menos evidente (${bottomInsights[4].dim.shortName}): escolha uma pequena situação desta semana para exercitá-la em apoio às suas forças principais, sem tentar mudar quem você é de uma vez.`,
      ],
      finalSummary: `Suas forças predominantes (${top5.map((d) => d.shortName).join(', ')}) formam a base do seu estilo de atuação. Como cada força foi medida por 4 itens balanceados, leia a posição relativa do ranking como um guia prático para alinhar rotina, carreira e desenvolvimento contínuo.`,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 3. IPIP BIS/BAS
  if (instrument.id === 'inst:ipip_bis_bas:v1') {
    const bis = scoring.dimensions.find((d) => d.dimensionId === 'bis-anxiety')!;
    const fun = scoring.dimensions.find((d) => d.dimensionId === 'bas-fun-seeking')!;
    const drive = scoring.dimensions.find((d) => d.dimensionId === 'bas-drive')!;
    const reward = scoring.dimensions.find((d) => d.dimensionId === 'bas-reward-responsiveness')!;

    const highBis = bis.percentage >= 60;
    const highDrive = drive.percentage >= 60;
    const highFun = fun.percentage >= 60;
    const highReward = reward.percentage >= 60;

    let profileName = 'Equilíbrio entre Cautela e Aproximação';
    let profileMeaning =
      'Você apresenta um balanço moderado entre atenção a riscos (sistema BIS) e impulso para agir em direção a metas e experiências (sistema BAS).';

    if (highBis && highDrive) {
      profileName = 'Ambição Cautelosa (Alta Atenção a Riscos + Alto Impulso)';
      profileMeaning =
        'Você sente forte motivação para conquistar metas e assumir liderança (BAS Impulso elevado), ao mesmo tempo em que monitora erros e opiniões externas com bastante rigor (BIS elevado). Esse encontro gera comprometimento alto, mas pode aumentar a autocobrança.';
    } else if (highBis && !highDrive && !highFun) {
      profileName = 'Prudência Elevada e Cautela Protetora';
      profileMeaning =
        'Seu sistema de inibição (BIS — sensibilidade a erros, críticas e riscos) está mais ativado do que sua busca por estímulos imediatos. Você tende a pensar bem antes de agir e evita exposições desnecessárias.';
    } else if (!highBis && (highDrive || highFun)) {
      profileName = 'Alta Ativação e Busca por Movimento';
      profileMeaning =
        'Seu sistema de ativação (BAS) predomina sobre o freio de cautela (BIS). Você tende a se mover rápido diante de oportunidades, metas desafiadoras ou novidades, com menor hesitação diante de riscos.';
    }

    return {
      headlineResult: profileName,
      primaryMetricLabel: 'BIS vs. BAS Predominante',
      primaryMetricValue: `BIS ${bis.score}/50 · Impulso ${drive.score}/50`,
      whatItMeans:
        `${profileMeaning} Em linguagem simples: o sistema BIS funciona como um "radar de cautela" antes de agir, enquanto o BAS funciona como o "acelerador" em direção a conquistas, novidades e recompensas.`,
      respondentExplanation:
        `Este questionário avalia o equilíbrio entre o seu "freio de cautela" (BIS: quanto você antecipa riscos, erros ou críticas antes de agir, atualmente em ${bis.percentage}%) e o seu "acelerador motivacional" (BAS: impulso por metas ${drive.percentage}%, busca por novidades ${fun.percentage}% e resposta a recompensas ${reward.percentage}%). Na prática, isso ajuda a entender por que você avança rápido em certos cenários ou prefere checar detalhes antes de se expor.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: [
        `Cautela / Inibição (BIS): ${bis.score}/50 (${bis.percentage}%) — ${highBis ? 'atenção sensível a possíveis erros, críticas e consequências.' : 'menor apreensão diante de incertezas ou julgamentos.'}`,
        `Impulso para Metas (BAS Drive): ${drive.score}/50 (${drive.percentage}%) — ${highDrive ? 'forte determinação para liderar e alcançar objetivos.' : 'ritmo mais tranquilo e menos competitivo na busca por poder ou destaque.'}`,
        `Busca por Novidade (BAS Fun-Seeking): ${fun.score}/50 (${fun.percentage}%) — ${highFun ? 'atração por espontaneidade, aventura e estímulos novos.' : 'preferência por ambientes previsíveis e menor busca por risco físico/social.'}`,
        `Sensibilidade à Recompensa (BAS Reward): ${reward.score}/30 (${reward.percentage}%) — ${highReward ? 'alta resposta positiva ao celebrar vitórias e bons retornos.' : 'reação emocional mais contida diante de estímulos e elogios'} (nota técnica: esta subescala IPIP tem consistência estatística menor que as demais e deve ser lida com cautela).`,
      ],
      strengths: [
        highBis
          ? 'Capacidade de antecipar problemas, revisar detalhes e evitar decisões imprudentes.'
          : 'Menor paralisia por medo de errar, facilitando iniciativa rápida.',
        highDrive
          ? 'Energia firme para assumir responsabilidade e tirar planos do papel.'
          : 'Capacidade de cooperar sem necessidade constante de disputar espaço.',
        highFun
          ? 'Espontaneidade e abertura para experimentar caminhos novos.'
          : 'Consistência e estabilidade diante de rotinas que exigem constância.',
      ],
      attentionPoints: [
        highBis
          ? 'Você pode hesitar mais diante de oportunidades novas ou remoer pequenas falhas depois que elas passam.'
          : 'Cuidado para não minimizar sinais de cansaço ou riscos reais em situações novas.',
        highFun
          ? 'Decisões tomadas no calor da empolgação podem gerar arrependimento se não houver um critério mínimo de checagem.'
          : 'Evite recusar experiências novas saudáveis apenas por hábito de permanecer no conhecido.',
        highDrive && highBis
          ? 'A combinação de alto impulso com alta autocrítica pode gerar tensão constante mesmo após boas entregas.'
          : 'Observe quais recompensas realmente sustentam sua motivação ao longo dos meses.',
      ],
      practicalAppearances: [
        {
          domain: 'Tomada de decisões',
          text: highBis
            ? 'Costuma mapear o que pode dar errado antes de confirmar uma escolha.'
            : 'Decide com agilidade focando no ganho esperado.',
        },
        {
          domain: 'Trabalho',
          text: highDrive
            ? 'Sente-se mais motivado(a) com metas desafiadoras, autonomia e espaço de liderança.'
            : 'Rende melhor em ambientes com ritmo sustentável e expectativas claras.',
        },
        {
          domain: 'Forma de lidar com desafios',
          text: `${highBis ? 'Tende a redobrar o preparo para evitar falhas' : 'Encara desafios como oportunidade de ação'}, buscando ${highReward ? 'reconhecimento e celebração ao concluir etapas' : 'satisfação discreta pelo dever cumprido'}.`,
        },
      ],
      howToDevelop: [
        highBis
          ? 'Em decisões reversíveis, defina um limite de tempo para analisar riscos e teste um passo pequeno em vez de buscar garantia total.'
          : 'Antes de aceitar grandes compromissos por entusiasmo, aplique a regra da pausa de 24 horas para revisar prazos e custos.',
        highDrive
          ? 'Inclua momentos objetivos de encerramento de tarefas para celebrar conquistas antes de pular para a próxima meta.'
          : 'Conecte metas de longo prazo a pequenos avanços semanais visíveis para manter o engajamento.',
      ],
      finalSummary: `Seu perfil mostra BIS em ${bis.percentage}% e ativação BAS variando entre ${drive.percentage}% (Impulso), ${fun.percentage}% (Novidade) e ${reward.percentage}% (Recompensa). Lembramos que estas são as escalas públicas do IPIP para os construtos de inibição e ativação comportamental, funcionando como guia prático de motivação cotidiana.`,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 4. WHO-5
  if (instrument.id === 'inst:who5:v1') {
    const score = scoring.overallScore ?? 0;
    const isGood = score >= 51;
    const isReduced = score >= 29 && score <= 50;

    return {
      headlineResult: `${score}/100 — ${isGood ? 'Bem-Estar Preservado' : isReduced ? 'Bem-Estar Reduzido' : 'Bem-Estar Muito Reduzido'}`,
      primaryMetricLabel: 'Índice WHO-5',
      primaryMetricValue: `${score} / 100`,
      whatItMeans: isGood
        ? 'Nas últimas duas semanas, você relatou níveis preservados de bom humor, calma, energia e interesse pelo seu dia a dia. Esse resultado reflete seu estado subjetivo recente (últimos 14 dias), que é diferente da sua autoestima global ou da avaliação ampla de toda a sua vida.'
        : isReduced
        ? 'Sua pontuação de 50 ou menos indica que, nas últimas duas semanas, sua vitalidade, descanso ou sensação de interesse cotidiano estiveram abaixo do desejado. Isso não é um diagnóstico médico, mas um sinal útil de que vale observar sobrecarga, sono e considerar conversar com um profissional de saúde.'
        : 'Sua pontuação igual ou abaixo de 28 aponta um rebaixamento expressivo do seu bem-estar emocional e físico nas últimas duas semanas. A literatura da OMS recomenda atenção cuidadosa e avaliação clínica complementar (por exemplo, para investigar fadiga intensa ou sintomas depressivos).',
      respondentExplanation: isGood
        ? `Com ${score}/100, você está acima do limiar de alerta da OMS (50 pontos): isso significa que, nos últimos 14 dias, seu corpo e seu humor têm sustentado boa energia, descanso e prazer no cotidiano. O WHO-5 funciona como uma "foto das últimas duas semanas" — útil para proteger o que está funcionando bem.`
        : `Sua pontuação de ${score}/100 ficou na faixa de ${isReduced ? 'bem-estar reduzido (29–50)' : 'bem-estar muito reduzido (≤ 28)'}. Em termos práticos, isso significa que nas últimas duas semanas você sentiu menos vitalidade, calma ou descanso reparador ao acordar. Não é um diagnóstico por si só, mas o critério oficial da OMS para investigar sobrecarga, sono ou sintomas depressivos com um profissional.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: [
        `Escore transformado: ${score} de 100 (soma bruta ${Math.round(score / 4)} de 25 multiplicada por 4).`,
        isGood
          ? 'Presença consistente de disposição física, tranquilidade e conexão com atividades interessantes.'
          : 'Redução percebida em energia, descanso matinal, calma ou prazer nas atividades recentes.',
        'Janela temporal estritamente recente (últimas 2 semanas), sensível a mudanças de rotina, sono e estresse.',
      ],
      strengths: isGood
        ? [
            'Boa reserva atual de energia e vitalidade cotidiana.',
            'Capacidade preservada de sentir interesse e satisfação nas rotinas.',
          ]
        : [
            'Reconhecer a queda recente de energia cedo permite agir antes que o desgaste se cronifique.',
            'O índice funciona como termômetro claro para acompanhar sua recuperação ao longo das próximas semanas.',
          ],
      attentionPoints: isGood
        ? [
            'Mesmo com bem-estar positivo hoje, cuide para manter os hábitos de sono e descanso que sustentam esse resultado.',
          ]
        : [
            'Evite normalizar exaustão contínua ou acordar cansado(a) todos os dias como "apenas fase".',
            'Se esse resultado persistir por mais de duas semanas, busque avaliação profissional qualificada.',
          ],
      practicalAppearances: [
        {
          domain: 'Vida pessoal',
          text: isGood
            ? 'Tende a acordar com disposição razoável e encontrar atividades prazerosas fora das obrigações.'
            : 'Pode sentir que tarefas simples consomem mais energia do que o habitual e que o descanso não está reparando plenamente.',
        },
        {
          domain: 'Trabalho',
          text: isGood
            ? 'Maior estabilidade para lidar com prazos sem esgotamento imediato.'
            : 'A queda de vigor recente pode reduzir concentração e motivação mesmo em tarefas que antes eram simples.',
        },
      ],
      howToDevelop: isGood
        ? [
            'Identifique quais 2 hábitos das últimas duas semanas (sono, movimento, lazer, pausas) mais sustentaram seu bem-estar e proteja-os na agenda.',
            'Integre este resultado ao mapa PERMA do Assessment COMET para observar se sentido, relações e realizações estão igualmente equilibrados.',
          ]
        : [
            'Revise imediatamente três pilares básicos nesta semana: regularidade de sono, exposição à luz natural e redução de sobrecargas adiáveis.',
            'Compartilhe este resultado em uma consulta psicológica ou médica caso o desânimo ou cansaço venha acompanhado de tristeza persistente.',
          ],
      finalSummary: `Seu WHO-5 atual é ${score}/100 (${isGood ? 'bem-estar preservado' : 'sinal de redução recente do bem-estar'}). Este indicador complementa o modelo PERMA avaliando especificamente como você se sentiu nas últimas duas semanas, sem substituir medidas de autoestima ou satisfação global com a vida.`,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 5. PROFESSIONAL INSTRUMENTS (All 14 active screeners)
  const professionalDisclaimer =
    'AVISO PROFISSIONAL OBRIGATÓRIO: Este instrumento é uma medida padronizada de rastreamento e acompanhamento quantitativo. Seu resultado NÃO constitui diagnóstico clínico, nosológico ou psiquiátrico e deve ser interpretado exclusivamente dentro de avaliação clínica integral por profissional habilitado.';

  if (instrument.id === 'inst:dass21:v1') {
    const dep = scoring.dimensions.find((d) => d.dimensionId === 'depression')!;
    const anx = scoring.dimensions.find((d) => d.dimensionId === 'anxiety')!;
    const str = scoring.dimensions.find((d) => d.dimensionId === 'stress')!;
    const elevated = [dep, anx, str].filter((d) => d.bandTone === 'caution' || d.bandTone === 'alert');

    return {
      headlineResult: `Depressão ${dep.score} · Ansiedade ${anx.score} · Estresse ${str.score}`,
      primaryMetricLabel: 'Dimensões em Atenção',
      primaryMetricValue: elevated.length > 0 ? elevated.map((e) => e.shortName).join(', ') : 'Todas na faixa normal/leve',
      whatItMeans:
        'A DASS-21 avalia três estados emocionais distintos na última semana: Depressão (perda de ânimo e prazer), Ansiedade (reações físicas de medo e tensão aguda) e Estresse (irritabilidade, pressa e dificuldade de relaxar). As pontuações já estão multiplicadas por 2 para seguir os critérios oficiais do manual.',
      respondentExplanation:
        `A DASS-21 separa o que frequentemente chamamos de "mal-estar" em três termômetros diferentes referentes aos últimos 7 dias: Depressão (${dep.score}/42 — ${dep.bandLabel}, ligado a falta de prazer e esperança), Ansiedade (${anx.score}/42 — ${anx.bandLabel}, ligado a sintomas físicos como coração acelerado, boca seca ou medo súbito) e Estresse (${str.score}/42 — ${str.bandLabel}, ligado a impaciência, tensão nervosa e dificuldade de desligar). Pela regra oficial de Lovibond & Lovibond, cada soma é dobrada para manter equivalência com a DASS-42 completa — não existem pontos de corte diagnósticos únicos, e sim faixas de gravidade dimensional por subescala.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: [
        `Depressão: ${dep.score}/42 — ${dep.bandLabel}.`,
        `Ansiedade: ${anx.score}/42 — ${anx.bandLabel}.`,
        `Estresse: ${str.score}/42 — ${str.bandLabel}.`,
      ],
      strengths: [
        'Permite distinguir se o desconforto predominante é de esgotamento/tensão (Estresse), ativação ansiosa ou rebaixamento de humor (Depressão).',
        elevated.length === 0
          ? 'Os três eixos mantiveram-se em faixas baixas na última semana, indicando boa estabilidade emocional recente.'
          : 'A diferenciação por subescala orienta intervenções clínicas muito mais direcionadas.',
      ],
      attentionPoints:
        elevated.length > 0
          ? elevated.map((e) => `${e.shortName} (${e.bandLabel}): merece investigação clínica focada nos sintomas correspondentes da última semana.`)
          : ['Nenhuma dimensão atingiu faixa moderada ou severa nesta aplicação.'],
      practicalAppearances: [
        {
          domain: 'Vida pessoal',
          text: 'Permite observar se há maior peso em tensão cotidiana (dificuldade para desligar), sintomas físicos de alarme ou falta de prazer nas rotinas.',
        },
        {
          domain: 'Trabalho',
          text: 'Auxilia na diferenciação entre sobrecarga crônica de demandas (Estresse) e sintomas afetivos que pedem suporte clínico.',
        },
      ],
      howToDevelop: [
        'Utilizar os escores por subescala como linha de base para reavaliação periódica ao longo do acompanhamento.',
        elevated.length > 0
          ? 'Realizar entrevista clínica estruturada focada nas dimensões mais elevadas e avaliar suporte terapêutico ou médico.'
          : 'Manter estratégias preventivas de regulação de estresse e acompanhamento conforme demanda do paciente.',
      ],
      finalSummary: `Perfil DASS-21: Depressão ${dep.score} (${dep.bandLabel}), Ansiedade ${anx.score} (${anx.bandLabel}) e Estresse ${str.score} (${str.bandLabel}). ${elevated.length > 0 ? 'Recomenda-se aprofundamento clínico nas dimensões acima da faixa leve.' : 'Sem elevações expressivas nesta triagem.'}`,
      sentinelAlerts: scoring.sentinelAlerts,
      professionalDisclaimer,
      referralNote: instrument.referralGuidance,
      methodologyFooter: footer,
    };
  }

  if (instrument.id === 'inst:pcl5:v1') {
    const total = scoring.overallScore ?? 0;
    const above31 = total >= 31;
    return {
      headlineResult: `Escore Total ${total}/80`,
      primaryMetricLabel: 'Referência Provisória VA',
      primaryMetricValue: above31 ? 'Dentro/Acima de 31–33' : 'Abaixo de 31',
      whatItMeans:
        'O PCL-5 mede a intensidade de sintomas ligados a uma experiência muito estressante ou traumática no último mês, organizados nos 4 agrupamentos do DSM-5: B (lembranças intrusivas), C (evitação), D (mudanças negativas em pensamentos e humor) e E (estado de alerta e reatividade). Conforme o National Center for PTSD (VA), a faixa entre 31 e 33 pontos é uma referência provisória de pesquisa inicial, devendo o clínico ponderar o contexto.',
      respondentExplanation:
        above31
          ? `Seu escore total de ${total}/80 ficou na faixa provisória de referência (≥ 31–33 pontos) do National Center for PTSD, indicando que lembranças estressantes, evitação, mudanças emocionais ou estado de alerta estiveram significativamente presentes no último mês. Isso não fecha um diagnóstico automático de TEPT — apenas mostra ao profissional quais dos quatro blocos de reação pós-traumática estão pesando mais hoje.`
          : `Seu escore total de ${total}/80 ficou abaixo do limiar provisório de 31–33 pontos do National Center for PTSD para o último mês. Mesmo quando o total não ultrapassa o corte global, olhar os 4 blocos separadamente ajuda a verificar se há algum foco pontual de evitação, insônia ou sobressalto que mereça atenção clínica.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: scoring.dimensions.map((d) => `${d.name}: ${d.score}/${d.maxScore} — ${d.bandLabel}`),
      strengths: [
        'Mapeia com precisão quais dos 4 agrupamentos sintomáticos (Intrusão, Evitação, Cognição/Humor ou Hiperexcitabilidade) concentram maior sofrimento atual.',
      ],
      attentionPoints: [
        above31
          ? `A pontuação total (${total}/80) atingiu ou superou o intervalo provisório 31–33 indicado pelo VA, sugerindo investigação clínica estruturada para TEPT.`
          : `Embora o total (${total}/80) esteja abaixo de 31, observe individualmente clusters com múltiplos itens ≥ 2 para não subestimar sofrimento focal.`,
      ],
      practicalAppearances: [
        {
          domain: 'Forma de lidar com desafios',
          text: 'Sintomas nos clusters C e E costumam aparecer no cotidiano como evitação de lugares/conversas, hipervigilância e alteração do sono.',
        },
        {
          domain: 'Relacionamentos',
          text: 'Alterações do cluster D podem gerar afastamento afetivo, culpa excessiva ou dificuldade de sentir emoções positivas.',
        },
      ],
      howToDevelop: [
        'Correlacionar os escores dos clusters B–E com a história clínica do evento índice e entrevista diagnóstica (ex.: CAPS-5).',
        'Acompanhar a evolução longitudinal do escore total para verificar resposta a psicoterapias focadas em trauma.',
      ],
      finalSummary: `PCL-5 total de ${total}/80 (${scoring.overallLabel}). O resultado orienta investigação clínica estruturada por clusters, sem substituir avaliação diagnóstica presencial.`,
      sentinelAlerts: scoring.sentinelAlerts,
      professionalDisclaimer,
      referralNote: instrument.referralGuidance,
      methodologyFooter: footer,
    };
  }

  // Tailored builder for all remaining 12 active Level 07 clinical screeners
  const mainDim = scoring.dimensions[0];
  const tone = mainDim?.bandTone ?? 'neutral';
  const totalScore = scoring.overallScore ?? mainDim.score;
  const bandLabel = scoring.overallLabel ?? mainDim.bandLabel ?? '';
  const scoreDisplay =
    instrument.id === 'inst:phq4:v1'
      ? bandLabel
      : `${totalScore}/${mainDim.maxScore}`;
  const severityHigh = tone === 'alert' || tone === 'caution';

  interface ClinicalNarrativeSpec {
    whatItMeans: string;
    respondentExplanation: string;
    strengths: string[];
    attentionPoints: string[];
    practicalPersonal: string;
    practicalWork: string;
    howToDevelop: string[];
  }

  const buildSingleScreenerNarrative = (): ClinicalNarrativeSpec => {
    switch (instrument.id) {
      case 'inst:phq9:v1': {
        const hasSentinel = (answers?.['phq9-9'] ?? 0) > 0;
        const aff = domainBreakdown[0];
        const som = domainBreakdown[1];
        return {
          whatItMeans:
            `O PHQ-9 (Kroenke, Spitzer & Williams, 2001) avalia a frequência dos nove critérios diagnósticos do episódio depressivo maior nas últimas duas semanas em escala de 0 a 27. Na faixa atual (${totalScore}/27 · ${bandLabel}), ` +
            (totalScore >= 10
              ? 'superou-se o ponto de corte clássico (≥ 10), que exige avaliação clínica estruturada para confirmar duração, impacto funcional e diagnóstico diferencial.'
              : totalScore >= 5
              ? 'os sintomas situam-se em grau leve (5–9), requerendo observação vigilante (watchful waiting) e reavaliação caso persistam.'
              : 'a frequência sintomática permaneceu mínima (0–4), abaixo do limiar de rastreamento positivo.'),
          respondentExplanation:
            `Seu resultado de ${totalScore}/27 coloca este rastreio na faixa "${bandLabel}". Isso significa que você descreveu ${
              totalScore >= 10
                ? 'uma presença frequente de desânimo, cansaço, alterações no sono/apetite ou dificuldade de concentração nos últimos 14 dias — suficiente para recomendar conversa cuidadosa com médico ou psicólogo.'
                : totalScore >= 5
                ? 'oscilações pontuais ou leves de humor, energia ou sono nas últimas duas semanas. Ainda não caracteriza um rastreio moderado, mas vale acompanhar se esses sinais diminuem ou persistem.'
                : 'pouquíssimos sinais depressivos nos últimos 14 dias, com humor, sono e energia globalmente preservados.'
            }${aff && som ? ` Olhando por dentro do seu escore, o bloco afetivo/cognitivo marcou ${aff.scoreLabel} e o bloco físico/neurovegetativo marcou ${som.scoreLabel}.` : ''}${
              hasSentinel
                ? ' ATENÇÃO PRIORITÁRIA: o item 9 teve marcação positiva e exige acolhimento clínico imediato.'
                : ''
            }`,
          strengths: severityHigh
            ? [
                'Identificar objetivamente quanto do peso vem de energia/sono vs. humor ajuda a direcionar o plano terapêutico com precisão.',
                'Escore padronizado permite medir melhora real em reaplicações a cada 2–4 semanas.',
              ]
            : [
                'Baixa frequência de sintomas depressivos nos 9 critérios avaliados nas últimas duas semanas.',
                !hasSentinel
                  ? 'Item 9 (segurança) zerado, sem sinal de ideação de morte ou autolesão.'
                  : 'Aplicação permitiu detectar prontamente sinal de alerta no item 9 para acolhimento imediato.',
              ],
          attentionPoints: [
            ...(scoring.sentinelAlerts.map((a) => `${a.title}: ${a.message}`)),
            totalScore >= 10
              ? 'Escore ≥ 10 possui sensibilidade e especificidade consolidadas (88%) para episódio depressivo maior, exigindo entrevista clínica para afastar luto, hipotireoidismo, efeitos medicamentosos ou transtorno bipolar.'
              : 'Lembre-se de checar a questão funcional do questionário (dificuldade no trabalho, casa ou convívio) caso o desconforto subjetivo seja alto.',
          ],
          practicalPersonal:
            totalScore >= 10
              ? 'Tende a aparecer como perda de prazer em atividades habituais, acordar sem sentir recuperação, alteração de apetite e cansaço para pequenas decisões domésticas.'
              : 'Oscilações discretas de sono ou cansaço em dias corridos, sem bloqueio relevante do prazer ou do cuidado pessoal.',
          practicalWork:
            totalScore >= 10
              ? 'Pode reduzir ritmo de concentração, memória operacional e iniciativa, gerando sensação de estar fazendo "esforço dobrado" para entregas simples.'
              : 'Capacidade de concentração e execução cotidiana globalmente mantida nas últimas duas semanas.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Em acompanhamento clínico, reaplicar o PHQ-9 a cada 2–4 semanas para monitorar resposta (redução ≥ 5 pontos indica mudança clinicamente relevante).',
          ],
        };
      }

      case 'inst:phq8:v1':
        return {
          whatItMeans:
            `O PHQ-8 (Kroenke et al., 2009) utiliza exatamente os oito primeiros itens do PHQ-9 (escala 0–24), mantendo o mesmo corte clínico de ≥ 10 pontos para triagem positiva de depressão em contextos onde o item de autolesão não é aplicável.`,
          respondentExplanation:
            `Sua pontuação no PHQ-8 foi ${totalScore}/24 (${bandLabel}). ${
              totalScore >= 10
                ? 'Esse valor igual ou acima de 10 indica que desânimo, falta de prazer, cansaço ou alterações de sono/apetite ocorreram em vários dias das últimas duas semanas, merecendo avaliação profissional.'
                : totalScore >= 5
                ? 'Esse resultado mostra sintomas leves ou passageiros nos últimos 14 dias; observar rotina de sono, descanso e sobrecarga ajuda a evitar que o quadro avance.'
                : 'Seus últimos 14 dias mostram frequência mínima de sintomas depressivos nos 8 critérios medidos.'
            } Por ser uma escala sem a pergunta 9, o PHQ-8 não avalia risco de autoagressão — qualquer sofrimento agudo deve ser comunicado diretamente ao profissional.`,
          strengths: severityHigh
            ? ['Permite acompanhar depressão em pesquisas e protocolos ocupacionais mantendo equivalência direta com os cortes do PHQ-9.']
            : ['Ausência de elevação clínica nos oito sintomas nucleares de humor, sono, energia e foco.'],
          attentionPoints: [
            'Por definição metodológica, o PHQ-8 omite o item de ideação suicida; em contexto clínico presencial, esse aspecto deve ser investigado em entrevista quando houver sofrimento significativo.',
          ],
          practicalPersonal: severityHigh
            ? 'Sono irregular, fadiga persistente e menor interesse por encontros ou hobbies nas últimas duas semanas.'
            : 'Humor e vitalidade cotidiana equilibrados, com eventuais cansaços pontuais.',
          practicalWork: severityHigh
            ? 'Menor agilidade mental ou sensação de sobrecarga em tarefas que exigem foco contínuo.'
            : 'Boa preservação da capacidade produtiva e atenção.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Associar entrevista clínica completa sempre que o escore alcançar ou ultrapassar 10 pontos.',
          ],
        };

      case 'inst:phq4:v1': {
        const anxSub = scoring.dimensions.find((d) => d.dimensionId === 'phq4-anxiety');
        const depSub = scoring.dimensions.find((d) => d.dimensionId === 'phq4-depression');
        const anxPos = (anxSub?.score ?? 0) >= 3;
        const depPos = (depSub?.score ?? 0) >= 3;
        return {
          whatItMeans:
            `O PHQ-4 (Kroenke et al., 2009) reúne duas microescalas independentes das últimas 2 semanas: GAD-2 (Ansiedade: ${anxSub?.score ?? 0}/6) e PHQ-2 (Depressão: ${depSub?.score ?? 0}/6), além do escore total (${totalScore}/12). Segundo a metodologia oficial, pontuação ≥ 3 em qualquer subescala dispara triagem positiva específica.`,
          respondentExplanation:
            `O PHQ-4 funciona como um "radar ultrarrápido" com duas partes: Ansiedade (${anxSub?.score ?? 0}/6) e Depressão (${depSub?.score ?? 0}/6), somando ${totalScore}/12 (${bandLabel}). ${
              anxPos || depPos
                ? `A subescala de ${[anxPos ? 'Ansiedade (GAD-2 ≥ 3)' : '', depPos ? 'Depressão (PHQ-2 ≥ 3)' : ''].filter(Boolean).join(' e ')} atingiu o sinal de atenção — o que não é diagnóstico, mas orienta aplicar imediatamente a versão completa (GAD-7 e/ou PHQ-9) para entender o quadro com precisão.`
                : 'Ambas as subescalas ficaram abaixo do ponto de corte (≥ 3), sugerindo baixa carga de nervosismo persistente ou desânimo nas últimas duas semanas.'
            }`,
          strengths: [
            'Em apenas 4 perguntas, diferencia rapidamente se o desconforto recente pende para preocupação ansiosa (GAD-2) ou perda de ânimo/prazer (PHQ-2).',
          ],
          attentionPoints: [
            anxPos ? `GAD-2 em ${anxSub?.score}/6 (≥ 3): aplicar GAD-7 completo.` : 'GAD-2 abaixo do limiar de corte (< 3).',
            depPos ? `PHQ-2 em ${depSub?.score}/6 (≥ 3): aplicar PHQ-9 completo.` : 'PHQ-2 abaixo do limiar de corte (< 3).',
          ],
          practicalPersonal:
            anxPos || depPos
              ? 'Tende a refletir dias recentes de tensão apreensiva ou redução perceptível de entusiasmo.'
              : 'Rotina emocional estável nos últimos 14 dias.',
          practicalWork:
            anxPos || depPos
              ? 'Pode exigir mais esforço para manter foco calmo ou energia ao longo do expediente.'
              : 'Sem sinais rápidos de interferência ansiosa ou depressiva.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Utilizar exclusivamente como porta de entrada; jamais substituir escalas completas ou entrevista clínica pelo PHQ-4 isolado.',
          ],
        };
      }

      case 'inst:gad7:v1': {
        const cog = domainBreakdown[0];
        const phy = domainBreakdown[1];
        return {
          whatItMeans:
            `O GAD-7 (Spitzer, Kroenke, Williams & Löwe, 2006) rastreia sintomas de ansiedade generalizada nas últimas duas semanas (0–21). Cortando em 5 (leve), 10 (moderado — sensibilidade 89% e especificidade 82% para TAG) e 15 (grave).`,
          respondentExplanation:
            `Você obteve ${totalScore}/21 (${bandLabel}). ${
              totalScore >= 10
                ? 'Esse resultado igual ou superior a 10 mostra que preocupação difícil de controlar, nervosismo, dificuldade para relaxar ou irritabilidade estiveram presentes na maior parte dos últimos 14 dias. Pela metodologia oficial do GAD-7, escores ≥ 10 justificam avaliação clínica formal.'
                : totalScore >= 5
                ? 'Você ficou na faixa leve (5–9): houve sinais perceptíveis de preocupação ou tensão em alguns dias, mas abaixo do corte clínico principal (10). Vale observar gatilhos de estresse e higiene do sono.'
                : 'Seu escore ficou na faixa mínima (0–4), mostrando baixo nível de apreensão, inquietação ou medo excessivo nas últimas duas semanas.'
            }${cog && phy ? ` Nos subgrupos internos, o eixo cognitivo (preocupação/medo) marcou ${cog.scoreLabel} e o eixo tensão/irritabilidade marcou ${phy.scoreLabel}.` : ''}`,
          strengths: severityHigh
            ? ['Mapeia claramente quanto o quadro se manifesta em pensamento acelerado (preocupação) vs. ativação corporal/irritabilidade.']
            : ['Boa estabilidade diante de preocupações cotidianas nas últimas duas semanas, mantendo capacidade de relaxamento.'],
          attentionPoints: [
            totalScore >= 10
              ? 'Corte ≥ 10 também possui boa sensibilidade para Transtorno de Pânico, Fobia Social e TEPT — investigar diagnóstico diferencial em entrevista.'
              : 'Observar se preocupações pontuais aumentam em períodos de alta cobrança profissional ou privação de sono.',
          ],
          practicalPersonal:
            totalScore >= 10
              ? 'Dificuldade de "desligar a mente" à noite, tensão muscular nos ombros/pescoço e sensação de alerta antecipando problemas.'
              : 'Capacidade preservada de relaxar fora do horário de trabalho sem ruminação excessiva.',
          practicalWork:
            totalScore >= 10
              ? 'Pode levar a checagem excessiva, impaciência com imprevistos e desgaste energético tentando controlar variáveis fora do alcance.'
              : 'Tendência a lidar com imprevistos com nível saudável de vigilância.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Práticas clínicas com evidência incluem Terapia Cognitivo-Comportamental (reestruturação de intolerância à incerteza), regulação respiratória e avaliação médica quando houver impacto funcional.',
          ],
        };
      }

      case 'inst:phq15:v1':
        return {
          whatItMeans:
            `O PHQ-15 (Kroenke, Spitzer & Williams, 2002) mede a carga de 15 sintomas físicos percebidos nas últimas 4 semanas (0–30, com item menstrual opcional). Faixas oficiais: 0–4 mínimo, 5–9 baixo, 10–14 médio e 15–30 alto.`,
          respondentExplanation:
            `Seu escore foi ${totalScore}/30 (${bandLabel}) referente às últimas 4 semanas. Diferente de testes só emocionais, o PHQ-15 olha para o corpo: dores, digestão, tontura, palpitações, cansaço e sono. ${
              totalScore >= 10
                ? 'Uma pontuação média/alta (≥ 10) significa que o corpo vem acumulando desconfortos recorrentes no último mês. Isso sempre pede duas frentes integradas: avaliação médica para checar causas físicas reais e atenção psicológica para estresse ou somatização.'
                : 'Sua carga física ficou baixa no último mês, sem concentração expressiva de sintomas corporais recorrentes.'
            }`,
          strengths: severityHigh
            ? ['Permite visualizar em quais sistemas (dor, digestivo, autonômico ou energia/sono) o desgaste corporal tem se concentrado.']
            : ['Baixo nível de queixas somáticas múltiplas nas últimas 4 semanas.'],
          attentionPoints: [
            'REGRA CLÍNICA ESSENCIAL: Escore elevado no PHQ-15 NÃO significa "sintoma imaginário" — exige investigação médica cuidadosa para descartar condições orgânicas antes de atribuir origem puramente funcional/psicossomática.',
          ],
          practicalPersonal: severityHigh
            ? 'Desconfortos físicos dispersos (dor de cabeça, estômago, fadiga ou sono leve) que reduzem o bem-estar mesmo fora de crises emocionais.'
            : 'Boa percepção de conforto físico e recuperação corporal no último mês.',
          practicalWork: severityHigh
            ? 'Oscilações de energia física ou desconfortos recorrentes podem afetar resistência ao longo da jornada.'
            : 'Baixa interferência de sintomas físicos na rotina laboral.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Cruzar este resultado com GAD-7/PHQ-9 e exames clínicos médicos pertinentes quando a pontuação estiver ≥ 10.',
          ],
        };

      case 'inst:cesd:v1':
        return {
          whatItMeans:
            `A CES-D (Radloff, 1977) avalia 20 itens sobre frequência de sintomas depressivos nos últimos 7 dias (0–60), incluindo 4 itens positivos invertidos (4, 8, 12, 16). O ponto de corte clássico epidemiológico é ≥ 16 pontos.`,
          respondentExplanation:
            `Na CES-D, seu resultado foi ${totalScore}/60 (${bandLabel}), retratando especificamente a última semana. ${
              totalScore >= 16
                ? 'Por atingir ou superar o corte clássico de 16 pontos, seus relatos apontam presença relevante de tristeza, cansaço, esforço aumentado ou queda no afeto positivo na semana recente — justificando avaliação clínica complementar.'
                : 'Você ficou abaixo do corte clássico de 16 pontos, indicando que, na última semana, sentimentos positivos (esperança, prazer, valor pessoal) se mantiveram preservados em relação aos sintomas de tristeza ou cansaço.'
            }`,
          strengths: [
            'Diferencia claramente o aumento de afeto negativo (tristeza/esforço) da perda de afeto positivo (itens invertidos 4, 8, 12 e 16).',
          ],
          attentionPoints: [
            totalScore >= 16
              ? 'Na CES-D, o corte ≥ 16 é sensível para triagem comunitária e pode capturar tanto quadros depressivos quanto reações agudas de estresse na semana — confirmar duração mínima de 2 semanas em consulta.'
              : 'Mesmo abaixo de 16, observe se algum dos 4 fatores (como sono ou desânimo) teve elevação isolada.',
          ],
          practicalPersonal: severityHigh
            ? 'Sensação na última semana de que tarefas cotidianas exigiram esforço extra, menor prazer ou inquietação no sono.'
            : 'Equilíbrio emocional na semana recente, mantendo percepção positiva sobre si e sobre o futuro.',
          practicalWork: severityHigh
            ? 'Menor fluidez para iniciar tarefas ("custou mais esforço para começar") e possível queda de concentração.'
            : 'Capacidade de iniciativa e vínculo interpessoal preservados.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Explorar os 4 fatores da CES-D (Afeto Deprimido, Afeto Positivo reduzido, Somático/Iniciativa e Interpessoal) em entrevista clínica.',
          ],
        };

      case 'inst:k10:v1':
        return {
          whatItMeans:
            `A K10 (Kessler et al., 2002) mede sofrimento psicológico inespecífico (sintomas ansiosos e depressivos combinados) nos últimos 30 dias em escala de 10 a 50 pontos.`,
          respondentExplanation:
            `Sua pontuação na K10 foi ${totalScore}/50 (${bandLabel}), refletindo os últimos 30 dias. Diferente de testes focados em um único transtorno, a K10 mede o nível global de desgaste emocional ("quanto o último mês pesou emocionalmente"). ${
              totalScore >= 25
                ? 'Resultados a partir de 25 mostram sofrimento moderado a grave no último mês e indicam forte conveniência de acompanhamento psicológico ou médico.'
                : totalScore >= 20
                ? 'A faixa 20–24 indica sofrimento leve: sinal de sobrecarga recente que merece atenção preventiva antes que se intensifique.'
                : 'A faixa 10–19 indica baixo sofrimento psicológico global nos últimos 30 dias.'
            }`,
          strengths: severityHigh
            ? ['Captura sinais mistos de nervosismo, exaustão e tristeza em uma única leitura mensal simples.']
            : ['Baixo desgaste emocional global ao longo dos últimos 30 dias.'],
          attentionPoints: [
            'Nota metodológica: no Brasil/atenção primária adota-se frequentemente 10–19 / 20–24 / 25–29 / 30–50 (mesmas faixas desta régua); em levantamentos australianos (ABS), o corte leve inicia em 16. Interpretar sempre junto ao contexto clínico.',
          ],
          practicalPersonal: severityHigh
            ? 'Sensação de desgaste emocional contínuo no último mês, cansaço sem causa física aparente ou nervosismo difícil de acalmar.'
            : 'Boa reserva emocional ao longo das últimas 4 semanas.',
          practicalWork: severityHigh
            ? 'Excesso de pressão percebida pode estar consumindo energia emocional em ritmo acima da recuperação.'
            : 'Estabilidade emocional favorável para lidar com demandas mensais.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Caso o escore esteja ≥ 20–25, complementar com PHQ-9 e GAD-7 para distinguir se o peso maior é depressivo ou ansioso.',
          ],
        };

      case 'inst:k6:v1':
        return {
          whatItMeans:
            `A K6 (Kessler et al., 2002) é a versão ultrabreve de 6 itens da K10 (escala 0–24, últimos 30 dias). O corte oficial validado internacionalmente para provável transtorno mental grave / sofrimento psicológico severo é ≥ 13 pontos (com faixa intermediária de 5–12 para sofrimento moderado segundo Prochaska et al., 2012).`,
          respondentExplanation:
            `Você obteve ${totalScore}/24 na K6 (${bandLabel}) referente aos últimos 30 dias. ${
              totalScore >= 13
                ? 'Pontuação igual ou superior a 13 ultrapassa o corte oficial para provável sofrimento psicológico grave, sendo fortemente recomendada avaliação clínica especializada.'
                : totalScore >= 5
                ? 'A faixa de 5 a 12 pontos corresponde a sofrimento emocional moderado no último mês (segundo norma complementar de Prochaska et al.) — vale conversar em consulta preventiva sobre rotina, sono e estresse.'
                : 'Sua pontuação de 0 a 4 mostra baixo sofrimento emocional nos últimos 30 dias.'
            }`,
          strengths: ['Alta eficiência psicométrica em apenas 6 perguntas para detectar sobrecarga emocional significativa no último mês.'],
          attentionPoints: [
            'Por ser inespecífica, a K6 sinaliza gravidade do sofrimento, mas não identifica qual transtorno específico está presente.',
          ],
          practicalPersonal: severityHigh
            ? 'Inquietação, sensação de esforço excessivo para tarefas rotineiras ou desânimo ao longo do último mês.'
            : 'Estabilidade emocional preservada nos últimos 30 dias.',
          practicalWork: severityHigh
            ? 'Pode refletir acúmulo de estressores exigindo redistribuição de carga e descanso estruturado.'
            : 'Sustenta ritmo cotidiano sem sinais agudos de desgaste.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Reaplicar mensalmente em protocolos de acompanhamento para verificar queda abaixo de 5 pontos.',
          ],
        };

      case 'inst:gds15:v1':
        return {
          whatItMeans:
            `A Escala de Depressão Geriátrica GDS-15 (Yesavage & Sheikh, 1986; Almeida & Almeida, 1999 no Brasil) rastreia depressão em pessoas idosas usando formato Sim/Não (0–15) focado em humor e satisfação com a vida, evitando falso-positivos por dores físicas do envelhecimento. Cortes oficiais: 0–5 normal, 6–10 depressão leve/moderada, 11–15 depressão grave.`,
          respondentExplanation:
            `Seu resultado foi ${totalScore}/15 (${bandLabel}). ${
              totalScore >= 6
                ? 'Na GDS-15, pontuações a partir de 6 pontos (especialmente ≥ 11) indicam sinais importantes de tristeza, perda de interesse, sensação de inutilidade ou isolamento que merecem atenção médica e psicológica especializada — sempre avaliando também medicações e condições clínicas gerais.'
                : 'Você ficou dentro da faixa de 0 a 5 pontos (rastreamento normal), demonstrando satisfação preservada com a vida, esperança e energia cotidiana.'
            }`,
          strengths: [
            'Evita confundir sintomas de doenças clínicas ou dores articulares com depressão, focando diretamente no bem-estar afetivo.',
          ],
          attentionPoints: [
            totalScore >= 6
              ? 'Investigar na consulta clínica: perdas recentes (luto), isolamento social, comprometimento cognitivo inicial e efeitos colaterais de fármacos.'
              : 'Manter acompanhamento rotineiro da saúde integral e rede de convivência social.',
          ],
          practicalPersonal:
            totalScore >= 6
              ? 'Tendência a deixar atividades antigas de lado, preferir ficar em casa ou sentir menor alegria com o cotidiano.'
              : 'Boa disposição para manter interesses, vínculos familiares e sensação de utilidade.',
          practicalWork:
            totalScore >= 6
              ? 'Pode reduzir iniciativa para projetos pessoais, voluntariado ou compromissos de rotina.'
              : 'Preservação de autonomia e motivação para atividades diárias significativas.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Em pessoas idosas com escore ≥ 6, integrar avaliação geriátrica/psicológica e estímulo gradual a atividades prazerosas e socialização.',
          ],
        };

      case 'inst:pc_ptsd_5:v1': {
        const traumaExposed = (answers?.['pc-ptsd-5-trauma'] ?? 0) === 1;
        return {
          whatItMeans:
            `O PC-PTSD-5 (Prins et al., 2016) inicia com uma pergunta-filtro de exposição ao longo da vida a eventos traumáticos graves. Apenas se houver resposta "Sim" ao filtro são somados os 5 sintomas do último mês (0–5); o corte de triagem positiva é ≥ 3 (sensibilidade elevada) e ≥ 4 (maior especificidade).`,
          respondentExplanation: !traumaExposed
            ? 'Como você respondeu "Não" à pergunta inicial sobre exposição prévia a evento traumático grave (critério de porta de entrada do PC-PTSD-5), o escore oficial de triagem é 0/5 — resultado negativo para rastreamento de TEPT neste protocolo.'
            : `Você relatou exposição prévia a um evento traumático e marcou ${totalScore}/5 sintomas presentes no último mês (${bandLabel}). ${
                totalScore >= 3
                  ? 'Pelo protocolo oficial de Prins et al., atingir 3 ou mais pontos já torna o rastreamento positivo e indica necessidade de aplicar o PCL-5 completo e conduzir avaliação clínica cuidadosa sobre trauma.'
                  : 'Com menos de 3 sintomas marcados no último mês, o rastreio global ficou negativo, embora o profissional deva acolher quaisquer lembranças ou gatilhos que ainda causem desconforto.'
              }`,
          strengths: [
            'Triagem respeitosa e direta em até 6 perguntas, evitando exposição desnecessária a detalhes gráficos do trauma.',
          ],
          attentionPoints: [
            traumaExposed && totalScore >= 3
              ? 'Rastreamento positivo (≥ 3/5) NÃO é diagnóstico de TEPT: exige avaliação com PCL-5 e entrevista clínica especializada em trauma.'
              : 'Manter escuta acolhedora caso surjam pesadelos, esquiva ou hipervigilância após eventos difíceis.',
          ],
          practicalPersonal:
            traumaExposed && totalScore >= 3
              ? 'Presença no último mês de lembranças intrusivas, evitação de gatilhos, estado de alerta constante ou entorpecimento emocional.'
              : 'Sem concentração relevante de sintomas pós-traumáticos no último mês.',
          practicalWork:
            traumaExposed && totalScore >= 3
              ? 'Sustentar concentração sob pressão ou lidar com ambientes ruidosos/imprevisíveis pode gerar desgaste.'
              : 'Baixa interferência de sintomas pós-traumáticos na rotina diária.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            traumaExposed && totalScore >= 3
              ? 'Aplicar o PCL-5 completo (disponível neste Nível 07) para mapear detalhadamente os 4 clusters do DSM-5.'
              : 'Concluir rastreio sem necessidade de aprofundamento específico para TEPT no momento, salvo queixa clínica.',
          ],
        };
      }

      case 'inst:asrs6:v1':
        return {
          whatItMeans:
            `A ASRS-6 Parte A (Kessler et al., OMS, 2005) é a escala de triagem para TDAH em adultos nos últimos 6 meses. Diferente de escalas de soma simples, conta quantos dos 6 itens atingiram a "área sombreada" oficial (≥ "Às vezes" nos itens 1–3; ≥ "Frequentemente" nos itens 4–6). Ter 4 ou mais itens nessa zona indica consistência elevada com TDAH adulto.`,
          respondentExplanation:
            `Neste rastreio oficial da OMS, você atingiu o limiar crítico em ${totalScore} de 6 itens (${bandLabel}). ${
              totalScore >= 4
                ? 'Com 4 ou mais respostas na área de atenção clínica nos últimos 6 meses, a triagem é considerada POSITIVA. Isso não confirma TDAH sozinho — pois ansiedade, privação de sono e estresse também causam desatenção —, mas recomenda fortemente investigação clínica com histórico desde a infância (antes dos 12 anos).'
                : 'Com menos de 4 itens na faixa crítica da OMS, a triagem foi negativa para o padrão típico de TDAH adulto. Ainda assim, dificuldades pontuais de foco ou procrastinação (itens 1–4) podem refletir sobrecarga ou falta de descanso e merecem olhar prático.'
            }`,
          strengths: [
            'Respeita os pesos diferenciais oficiais da OMS entre desatenção/planejamento (itens 1–4) e inquietação motora (itens 5–6).',
          ],
          attentionPoints: [
            'REGRA DIAGNÓSTICA INDISPENSÁVEL: TDAH exige comprovação de início dos sintomas na infância (< 12 anos), presença em múltiplos ambientes e exclusão de transtornos do sono, humor ou ansiedade — a ASRS-6 nunca fecha diagnóstico sozinha.',
          ],
          practicalPersonal: severityHigh
            ? 'Esquecimento de compromissos, acúmulo de tarefas inacabadas e sensação frequente de inquietação mesmo em momentos de pausa.'
            : 'Boa organização executiva cotidiana, com falhas apenas esporádicas sob estresse.',
          practicalWork: severityHigh
            ? 'Dificuldade para finalizar detalhes finais de projetos, adiar tarefas exigentes até perto do prazo e gerenciar múltiplas entregas paralelas.'
            : 'Fluxo de trabalho e acabamento de tarefas em nível funcional satisfatório.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Se ≥ 4/6: conduzir entrevista neuropsicológica/psiquiátrica investigando histórico escolar infantil e prejuízo funcional em ≥ 2 áreas da vida.',
          ],
        };

      case 'inst:audit:v1':
      default: {
        const cons = domainBreakdown[0];
        const dep = domainBreakdown[1];
        const harm = domainBreakdown[2];
        const hasDepOrHarm =
          (dep && !dep.scoreLabel.startsWith('0/')) ||
          (harm && !harm.scoreLabel.startsWith('0/'));
        return {
          whatItMeans:
            `O AUDIT (Babor et al., OMS, 2001) avalia padrão de consumo de álcool nos últimos 12 meses em 3 domínios (Consumo de risco, Dependência e Danos), totalizando 0–40 pontos distribuídos em quatro zonas oficiais da OMS: Zona I (0–7), Zona II (8–15), Zona III (16–19) e Zona IV (20–40).`,
          respondentExplanation:
            `Sua pontuação no AUDIT foi ${totalScore}/40 (${bandLabel}). ${
              totalScore >= 20
                ? 'Na Zona IV (≥ 20), a OMS recomenda avaliação diagnóstica especializada urgente para possível dependência alcoólica e suporte médico seguro (nunca interromper bruscamente sem orientação se houver uso intenso diário).'
                : totalScore >= 16
                ? 'Na Zona III (16–19), o padrão de consumo já provoca riscos ou danos relevantes e recomenda intervenção breve estruturada somada a acompanhamento clínico contínuo.'
                : totalScore >= 8
                ? 'Na Zona II (8–15), existe uso de risco ou episódios pesados que pedem orientação prática de redução de doses e revisão de hábitos.'
                : 'Na Zona I (0–7), seu consumo global está na faixa de baixo risco segundo a OMS — mantendo-se sempre atento a episódios isolados de excesso (binge) ou combinações com direção/medicações.'
            }${cons ? ` Subtotais: Consumo (${cons.scoreLabel}), Dependência (${dep?.scoreLabel ?? '0/12'}) e Danos (${harm?.scoreLabel ?? '0/16'}).` : ''}`,
          strengths: !severityHigh && !hasDepOrHarm
            ? [
                'Consumo dentro da Zona I da OMS (0–7), sem indicadores de perda de controle ou danos associados no último ano.',
              ]
            : [
                'Separação clara entre volume consumido, sinais de perda de controle e danos sociais/físicos permite intervir exatamente na zona de risco identificada.',
              ],
          attentionPoints: [
            ...(scoring.sentinelAlerts.map((a) => `${a.title}: ${a.message}`)),
            totalScore >= 8
              ? 'Nota clínica OMS: em mulheres e pessoas acima de 65 anos, vários protocolos clínicos utilizam limiar de atenção reduzido (≥ 7) devido a diferenças metabólicas.'
              : 'Nota de cautela: qualquer marcação > 0 nos itens de dependência (4–6) ou danos (7–10) merece conversa clínica mesmo quando a soma total é baixa.',
          ],
          practicalPersonal:
            totalScore >= 8
              ? 'Episódios de excesso em fins de semana ou uso como válvula de escape emocional com possível repercussão no sono e disposição.'
              : 'Relação moderada ou ausente com bebidas alcoólicas sem prejuízo de descanso, vínculos ou segurança.',
          practicalWork:
            totalScore >= 8
              ? 'Ressaca, queda de rendimento matinal ou maior fadiga após noites com consumo elevado.'
              : 'Sem sinais de impacto do álcool sobre assiduidade ou desempenho.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Seguir estritamente a conduta por zona da OMS: Educação (I), Aconselhamento Simples/Intervenção Breve (II), Acompanhamento Continuado (III) ou Encaminhamento Especializado (IV).',
          ],
        };
      }
    }
  };

  const spec = buildSingleScreenerNarrative();

  return {
    headlineResult: `${instrument.code}: ${scoreDisplay}`,
    primaryMetricLabel: 'Classificação de Rastreamento',
    primaryMetricValue: bandLabel || scoreDisplay,
    whatItMeans: spec.whatItMeans,
    respondentExplanation: spec.respondentExplanation,
    domainBreakdown,
    highlightedItems,
    methodologyReference,
    mainCharacteristics: scoring.dimensions.map(
      (d) => `${d.name}: ${d.score}/${d.maxScore}${d.bandLabel ? ` — ${d.bandLabel}` : ''}`
    ),
    strengths: spec.strengths,
    attentionPoints: spec.attentionPoints,
    practicalAppearances: [
      {
        domain: 'Vida pessoal',
        text: spec.practicalPersonal,
      },
      {
        domain: 'Trabalho',
        text: spec.practicalWork,
      },
    ],
    howToDevelop: spec.howToDevelop,
    finalSummary: `Resultado ${instrument.code}: ${scoreDisplay} (${bandLabel}). Indicador padronizado de triagem profissional baseado na metodologia oficial — não substitui avaliação diagnóstica presencial.`,
    sentinelAlerts: scoring.sentinelAlerts,
    professionalDisclaimer,
    referralNote: instrument.referralGuidance,
    methodologyFooter: footer,
  };
}
