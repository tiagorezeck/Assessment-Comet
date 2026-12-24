import type {
  DomainBreakdownItem,
  InstrumentCatalogEntry,
  PersonalizedReport8Sections,
  PracticalContextItem,
} from '../types/bonus';
import type { ScoringOutput } from './scoringEngine';
import {
  analyzeAnsweredItems,
  buildMethodologyReferenceForInstrument,
} from '../data/methodologyReferences';
import {
  STRENGTH_TO_VIRTUE_MAP,
  VIA_VIRTUE_BY_ID,
  analyzeViaVirtueBalanceAndSynergies,
  computeViaVirtueSummaries,
} from '../data/viaVirtues';
import {
  MBTI40_ANALYSES,
  MBTI40_DIMENSIONS_META,
  MBTI40_PROFILES,
} from '../data/mbti40Data';
import { getMbtiCompleteProfile } from '../data/mbtiCompleteProfiles';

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

  // 1. OEJTS 1.2 (32 itens bipolares + perfil completo dos 16 tipos)
  if (instrument.id === 'inst:oejts12:v1') {
    const [ei, sn, tf, jp] = scoring.dimensions;
    const type = scoring.oejtsType ?? 'INTJ';
    const profile = MBTI40_PROFILES[type] || MBTI40_PROFILES.INTJ;
    const analysis = MBTI40_ANALYSES[type] || MBTI40_ANALYSES.INTJ;
    const completeProf = getMbtiCompleteProfile(type);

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
      `${completeProf.visaoGeral.join(' ')} Lema do perfil: "${analysis.lema}". ` +
      (balancedAxes.length > 0
        ? `Nos eixos ${balancedAxes.join(' e ')}, suas respostas ficaram próximas do centro, mostrando facilidade para transitar entre os dois estilos conforme o contexto.`
        : `Suas preferências apareceram bem definidas nos quatro eixos avaliados, mostrando um estilo recorrente de energia, foco, decisão e organização.`);

    const mainCharacteristics = [
      `Lema do perfil ${type}: "${analysis.lema}" (${completeProf.populationPct}).`,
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
      `Áreas com maior afinidade natural: ${analysis.carreiras.join(', ')}.`,
    ];

    const strengths = [
      ...profile.fortes,
      `Contribuição à equipe: ${completeProf.contribuicaoLideranca.contribuicaoEquipe}`,
    ];

    const attentionPoints = [
      ...profile.atencao,
      `Desafios profissionais: ${completeProf.contribuicaoLideranca.desafiosProfissionais}`,
    ];

    const practicalAppearances: PracticalContextItem[] = MBTI40_DIMENSIONS_META.map((meta) => {
      const dimData = analysis.dimensoes[meta.id];
      const text = dimData?.analise?.length ? dimData.analise.join(' ') : profile.resumo;
      return {
        domain: meta.titulo,
        text,
      };
    });

    const howToDevelop = [
      ...(analysis.dimensoes.desenvolvimento?.analise || []),
      ...(analysis.dimensoes.desenvolvimento?.positivos || []),
      `Recomendações de liderança e crescimento (${type}): ${completeProf.contribuicaoLideranca.recomendacoes}`,
      isP
        ? 'Marcos intermediários: use entregas parciais curtas em projetos longos para sustentar o ritmo até o fechamento.'
        : 'Margem para o imprevisto: separe blocos livres na agenda para acolher mudanças sem desgaste excessivo.',
    ];

    return {
      headlineResult: `${type} · ${completeProf.archetypeTitle}`,
      primaryMetricLabel: 'Tipo Psicológico (OEJTS 1.2)',
      primaryMetricValue:
        strongAxes.length > 0
          ? `${type} · ${strongAxes.length}/4 eixos claros`
          : `${type} · perfil com flexibilidade`,
      whatItMeans,
      respondentExplanation:
        `Suas respostas no OEJTS apontaram o perfil ${type} (${completeProf.archetypeTitle}, ${completeProf.populationPct}). ${profile.resumo} Na prática, você combina energia ${
          isE ? `trocando ideias e interagindo com pessoas (${ePct}% Extroversão)` : `mais reflexiva e concentrada (${iPct}% Introversão)`
        }, atenção ${
          isN ? `focada em padrões, sentidos e possibilidades futuras (${nPct}% Intuição)` : `ancorada em fatos concretos e práticos (${sPct}% Sensação)`
        }, decisões guiadas por ${
          isT ? `análise lógica e imparcialidade (${tPct}% Pensamento)` : `valores pessoais e impacto humano (${fPct}% Sentimento)`
        } e rotina ${
          isP ? `flexível e adaptável (${pPct}% Percepção)` : `planejada e estruturada (${jPct}% Julgamento)`
        }.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics,
      strengths,
      attentionPoints,
      practicalAppearances,
      howToDevelop,
      finalSummary: `Seu resultado no OEJTS é ${type} · ${completeProf.archetypeTitle} (${isE ? `Extroversão ${ePct}%` : `Introversão ${iPct}%`}, ${isN ? `Intuição ${nPct}%` : `Sensação ${sPct}%`}, ${isT ? `Pensamento ${tPct}%` : `Sentimento ${fPct}%`} e ${isP ? `Percepção ${pPct}%` : `Julgamento ${jPct}%`}). ${profile.resumo} Na prática, você recarrega energia ${isE ? 'conversando e trocando com pessoas' : 'em momentos individuais de calma'}, capta informações focando em ${isN ? 'ideias amplas e possibilidades futuras' : 'fatos concretos e práticos'}, decide usando ${isT ? 'análise lógica e imparcialidade' : 'valores pessoais e impacto nas pessoas'} e conduz a rotina de modo ${isP ? 'flexível e adaptável' : 'planejado e organizado'}.`,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 1B. MBTI-40 (teste-mbti · 40 itens Likert -3..+3 · perfil completo e 7 dimensões práticas)
  if (instrument.id === 'inst:mbti40:v1') {
    const [ei, sn, tf, jp] = scoring.dimensions;
    const type = scoring.oejtsType ?? 'ENTP';
    const profile = MBTI40_PROFILES[type] || MBTI40_PROFILES.ENTP;
    const analysis = MBTI40_ANALYSES[type] || MBTI40_ANALYSES.ENTP;
    const completeProf = getMbtiCompleteProfile(type);

    const ePct = ei?.extra?.rightPct ?? 50;
    const iPct = ei?.extra?.leftPct ?? 50;
    const nPct = sn?.extra?.rightPct ?? 50;
    const sPct = sn?.extra?.leftPct ?? 50;
    const tPct = tf?.extra?.rightPct ?? 50;
    const fPct = tf?.extra?.leftPct ?? 50;
    const pPct = jp?.extra?.rightPct ?? 50;
    const jPct = jp?.extra?.leftPct ?? 50;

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

    const practicalAppearances: PracticalContextItem[] = MBTI40_DIMENSIONS_META.map((meta) => {
      const dimData = analysis.dimensoes[meta.id];
      const text = dimData?.analise?.length ? dimData.analise.join(' ') : profile.resumo;
      return {
        domain: meta.titulo,
        text,
      };
    });

    const devBullets = analysis.dimensoes.desenvolvimento?.positivos?.length
      ? [
          ...analysis.dimensoes.desenvolvimento.analise,
          ...analysis.dimensoes.desenvolvimento.positivos,
          `Recomendações de liderança e crescimento (${type}): ${completeProf.contribuicaoLideranca.recomendacoes}`,
        ]
      : [
          ...profile.atencao,
          `Recomendações de liderança e crescimento (${type}): ${completeProf.contribuicaoLideranca.recomendacoes}`,
        ];

    const domainRows: DomainBreakdownItem[] = scoring.dimensions.map((d) => ({
      label: d.name,
      scoreLabel: `${d.extra?.leftPct ?? 50}% / ${d.extra?.rightPct ?? 50}%`,
      interpretation: d.bandLabel || `${d.percentage}%`,
      tone: 'neutral',
    }));

    return {
      headlineResult: `${type} · ${completeProf.archetypeTitle}`,
      primaryMetricLabel: 'Tipo Psicológico (MBTI-40)',
      primaryMetricValue: `${type} · ${strongAxes.length}/4 eixos claros`,
      whatItMeans:
        `${completeProf.visaoGeral.join(' ')} Lema do perfil: "${analysis.lema}". ` +
        (balancedAxes.length > 0
          ? `Nos eixos ${balancedAxes.join(' e ')}, suas respostas ficaram próximas ao equilíbrio central, sinalizando versatilidade situacional.`
          : `Seus quatro eixos revelam inclinações consistentes na forma de direcionar atenção, analisar informações, decidir e organizar compromissos.`),
      respondentExplanation:
        `Suas respostas apontaram o perfil ${type} (${completeProf.archetypeTitle}, ${completeProf.populationPct}). ${profile.resumo} Na prática, você combina energia ${
          isE ? `voltada ao diálogo e trocas externas (${ePct}% E)` : `mais reflexiva e concentrada (${iPct}% I)`
        }, percepção ${
          isN ? `atenta a conexões, futuro e possibilidades (${nPct}% N)` : `ancorada em fatos concretos e práticos (${sPct}% S)`
        }, decisões baseadas em ${
          isT ? `análise lógica e coerência (${tPct}% T)` : `impacto nas pessoas e valores (${fPct}% F)`
        } e organização ${
          isP ? `adaptável e exploratória (${pPct}% P)` : `estruturada e previsível (${jPct}% J)`
        }.`,
      domainBreakdown: domainRows,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: [
        `Lema do perfil ${type}: "${analysis.lema}" (${completeProf.populationPct}).`,
        `Eixo Energia (I/E): ${isE ? `Extroversão ${ePct}%` : `Introversão ${iPct}%`} · ${ei?.extra?.clarity || 'Moderada'}.`,
        `Eixo Percepção (S/N): ${isN ? `Intuição ${nPct}%` : `Sensação ${sPct}%`} · ${sn?.extra?.clarity || 'Moderada'}.`,
        `Eixo Decisão (F/T): ${isT ? `Pensamento ${tPct}%` : `Sentimento ${fPct}%`} · ${tf?.extra?.clarity || 'Moderada'}.`,
        `Eixo Organização (J/P): ${isP ? `Percepção ${pPct}%` : `Julgamento ${jPct}%`} · ${jp?.extra?.clarity || 'Moderada'}.`,
        `Áreas com maior afinidade natural: ${analysis.carreiras.join(', ')}.`,
      ],
      strengths: [
        ...profile.fortes,
        `Contribuição à equipe: ${completeProf.contribuicaoLideranca.contribuicaoEquipe}`,
      ],
      attentionPoints: [
        ...profile.atencao,
        `Desafios profissionais: ${completeProf.contribuicaoLideranca.desafiosProfissionais}`,
      ],
      practicalAppearances,
      howToDevelop: devBullets,
      finalSummary: `Seu resultado no MBTI-40 é ${type} · ${completeProf.archetypeTitle} (${isE ? `Extroversão ${ePct}%` : `Introversão ${iPct}%`}, ${isN ? `Intuição ${nPct}%` : `Sensação ${sPct}%`}, ${isT ? `Pensamento ${tPct}%` : `Sentimento ${fPct}%`} e ${isP ? `Percepção ${pPct}%` : `Julgamento ${jPct}%`}). ${profile.resumo} No dia a dia, você ganha energia ${isE ? `nas trocas externas (${ePct}% E)` : `em momentos reservados (${iPct}% I)`}, enxerga o mundo por ${isN ? `ideias e padrões futuros (${nPct}% N)` : `fatos práticos (${sPct}% S)`}, decide priorizando ${isT ? `lógica objetiva (${tPct}% T)` : `valores e pessoas (${fPct}% F)`} e organiza tarefas de forma ${isP ? `flexível (${pPct}% P)` : `estruturada (${jPct}% J)`}.`,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 2. IPIP-VIA-R (24 Forças + 6 Virtudes Universais)
  if (instrument.id === 'inst:ipip_via_r:v1') {
    const top5 = scoring.dimensions.slice(0, 5);
    const bottom5 = scoring.dimensions.slice(-5);
    const virtues =
      scoring.viaVirtues && scoring.viaVirtues.length === 6
        ? scoring.viaVirtues
        : computeViaVirtueSummaries(scoring.dimensions);
    const balance = analyzeViaVirtueBalanceAndSynergies(
      scoring.dimensions,
      virtues
    );
    const dominant = balance.dominantVirtue;
    const secondary = balance.secondaryVirtue;
    const lowest = balance.lowestVirtue;
    const lowDef = VIA_VIRTUE_BY_ID[lowest.virtueId];

    const topInsights = top5.map((d) => ({
      dim: d,
      info: VIA_STRENGTH_INSIGHTS[d.dimensionId],
      virtue: STRENGTH_TO_VIRTUE_MAP[d.dimensionId],
    }));
    const bottomInsights = bottom5.map((d) => ({
      dim: d,
      info: VIA_STRENGTH_INSIGHTS[d.dimensionId],
      virtue: STRENGTH_TO_VIRTUE_MAP[d.dimensionId],
    }));

    return {
      headlineResult: `Top 5: ${top5.map((d) => d.shortName).join(' · ')}`,
      primaryMetricLabel: 'Virtude Dominante',
      primaryMetricValue: `${dominant.shortName} (${dominant.meanScore.toFixed(
        1
      )}/20 · ${dominant.meanPercentage}%)`,
      whatItMeans:
        `O inventário IPIP-VIA-R apurou suas 24 forças de caráter na escala original (4–20) e as organizou sob as 6 Virtudes Universais de Peterson & Seligman por média simples. ` +
        `Seu eixo central é ${dominant.name} (${dominant.meanScore.toFixed(1)}/20 · ${dominant.meanPercentage}%), sustentado secundariamente por ${secondary.name} (${secondary.meanScore.toFixed(1)}/20 · ${secondary.meanPercentage}%). ` +
        `A amplitude entre sua virtude mais alta e a de menor ativação (${lowest.name}: ${lowest.meanScore.toFixed(1)}/20 · ${lowest.meanPercentage}%) é de ${balance.spreadPct} pontos percentuais, padrão classificado como "${balance.balanceClassification}".`,
      respondentExplanation:
        `Você respondeu 96 afirmações balanceadas sobre 24 forças humanas. Em vez de olhar apenas uma lista solta, agrupar essas forças nas 6 Virtudes revela o seu "motor principal": hoje ele é liderado por ${dominant.name} (média ${dominant.meanScore.toFixed(
          1
        )}/20), com suas 5 Forças Assinatura distribuídas em ${balance.top5VirtueDistribution} e puxadas por ${top5[0].shortName} (${top5[0].score}/20) e ${top5[1].shortName} (${top5[1].score}/20). ` +
        `Já ${lowest.name} (${lowest.meanScore.toFixed(1)}/20) e forças no fim do ranking como ${bottom5[4].shortName} não representam falhas clínicas, apenas recursos menos acionados automaticamente no momento atual.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: [
        ...topInsights.map(
          ({ dim, info, virtue }) =>
            `${dim.extra?.rank}º · ${dim.shortName} [${virtue?.shortName ?? 'VIA'}] (${dim.score}/20): ${
              info?.trait ?? 'Força de caráter destacada neste perfil.'
            }`
        ),
        `Arquitetura das 6 Virtudes (${balance.balanceClassification}): ${dominant.name} (${dominant.meanPercentage}%) lidera com amplitude de ${balance.spreadPct} p.p. sobre ${lowest.name} (${lowest.meanPercentage}%).`,
      ],
      strengths: [
        ...topInsights.map(
          ({ dim, info, virtue }) =>
            `${dim.shortName} (${virtue?.shortName ?? 'VIA'}): ${
              info?.strength ?? 'Recurso pessoal disponível com naturalidade.'
            }`
        ),
        ...balance.synergyPairs
          .slice(0, 2)
          .map((syn) => `Sinergia ${syn.title} (${syn.virtuesLabel}): ${syn.explanation}`),
      ],
      attentionPoints: [
        ...topInsights.slice(0, 2).map(
          ({ dim, info }) =>
            `Uso excessivo de ${dim.shortName}: ${
              info?.caution ?? 'Observe quando essa força passa do ponto.'
            }`
        ),
        `Equilíbrio entre virtudes · ${lowest.name} (${lowest.meanScore.toFixed(
          1
        )}/20 · ${lowest.meanPercentage}%): ${lowDef.lowMeaning}`,
        ...bottomInsights.slice(-1).map(
          ({ dim, virtue }) =>
            `${dim.shortName} (${virtue?.shortName ?? 'VIA'} · ${dim.score}/20 · ${
              dim.extra?.rank
            }º lugar): aparece com menor frequência hoje e pode exigir intenção consciente quando o contexto exigir.`
        ),
      ],
      practicalAppearances: [
        {
          domain: 'Vida pessoal',
          text: `${topInsights[0].dim.shortName} e ${topInsights[1].dim.shortName} alimentam seu bem-estar dentro de ${dominant.name}: ${
            topInsights[0].info?.practice ?? ''
          }`,
        },
        {
          domain: 'Trabalho',
          text: `No ambiente profissional, seu maior impacto nasce da combinação entre ${dominant.shortName} (${topInsights[0].dim.shortName}) e ${secondary.shortName} (${topInsights[2].dim.shortName}), gerando entregas com assinatura própria.`,
        },
        {
          domain: 'Tomada de decisões',
          text:
            balance.synergyPairs[0]?.explanation ||
            `Tende a decidir a partir de ${dominant.name}, apoiando-se em ${topInsights[0].dim.shortName} (${topInsights[0].dim.score}/20) como filtro principal de escolha.`,
        },
        {
          domain: 'Forma de lidar com desafios',
          text: `Sob pressão, recorre primeiro a ${topInsights[0].dim.shortName} e ${topInsights[1].dim.shortName}; acionar conscientemente ${lowest.shortName} (especialmente ${bottomInsights[4].dim.shortName}) amplia sua margem de adaptação.`,
        },
      ],
      howToDevelop: [
        ...topInsights.slice(0, 2).map(
          ({ dim, info }) =>
            `Potencializar ${dim.shortName} (${dominant.shortName}): ${
              info?.develop ??
              'Escolha uma atividade semanal para aplicar essa força de forma consciente.'
            }`
        ),
        `Fortalecer equilíbrio em ${lowest.name} (${lowest.meanScore.toFixed(1)}/20): ${lowDef.developmentLever}`,
        `Ativar uma força menos evidente (${bottomInsights[4].dim.shortName}): pratique-a uma vez nesta semana apoiada em ${topInsights[0].dim.shortName}, construindo ponte entre sua força nº 1 e esse recurso complementar.`,
      ],
      finalSummary:
        `No IPIP-VIA-R, suas 5 Forças Assinatura são ${top5.map((d) => d.shortName).join(', ')}, guiadas pela virtude ${dominant.name} (${dominant.meanPercentage}%) e apoiadas por ${secondary.name} (${secondary.meanPercentage}%). Na prática, você enfrenta metas e decisões acionando naturalmente ${topInsights[0].dim.shortName.toLowerCase()} e ${topInsights[1].dim.shortName.toLowerCase()}, enquanto ${lowest.name} (${lowest.meanPercentage}%) e ${bottom5[4].shortName} aparecem menos e pedem intenção consciente quando você buscar mais equilíbrio.`,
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
        'Seu sistema de inibição (BIS: sensibilidade a erros, críticas e riscos) está mais ativado do que sua busca por estímulos imediatos. Você tende a pensar bem antes de agir e evita exposições desnecessárias.';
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
        `Cautela / Inibição (BIS): ${bis.score}/50 (${bis.percentage}%): ${highBis ? 'atenção sensível a possíveis erros, críticas e consequências.' : 'menor apreensão diante de incertezas ou julgamentos.'}`,
        `Impulso para Metas (BAS Drive): ${drive.score}/50 (${drive.percentage}%): ${highDrive ? 'forte determinação para liderar e alcançar objetivos.' : 'ritmo mais tranquilo e menos competitivo na busca por poder ou destaque.'}`,
        `Busca por Novidade (BAS Fun-Seeking): ${fun.score}/50 (${fun.percentage}%): ${highFun ? 'atração por espontaneidade, aventura e estímulos novos.' : 'preferência por ambientes previsíveis e menor busca por risco físico/social.'}`,
        `Sensibilidade à Recompensa (BAS Reward): ${reward.score}/30 (${reward.percentage}%): ${highReward ? 'alta resposta positiva ao celebrar vitórias e bons retornos.' : 'reação emocional mais contida diante de estímulos e elogios'} (nota técnica: esta subescala IPIP tem consistência estatística menor que as demais e deve ser lida com cautela).`,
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
      finalSummary: `Seu perfil neurotemperamental BIS/BAS é "${profileName}", com ${bis.percentage}% em Cautela/Inibição (BIS), ${drive.percentage}% em Impulso para Metas e ${fun.percentage}% em Busca por Novidade (BAS). Na prática, você ${highBis ? 'monitora riscos, erros e críticas com rigor antes de agir' : 'age sem travar por medo excessivo de errar'} e ${highDrive || highFun ? 'acelera com determinação e entusiasmo diante de metas ou novidades' : 'mantém ritmo constante e tranquilo sem buscar estímulos intensos'}.`,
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
      headlineResult: `${score}/100 · ${isGood ? 'Bem-Estar Preservado' : isReduced ? 'Bem-Estar Reduzido' : 'Bem-Estar Muito Reduzido'}`,
      primaryMetricLabel: 'Índice WHO-5',
      primaryMetricValue: `${score} / 100`,
      whatItMeans: isGood
        ? 'Nas últimas duas semanas, você relatou níveis preservados de bom humor, calma, energia e interesse pelo seu dia a dia. Esse resultado reflete seu estado subjetivo recente (últimos 14 dias), que é diferente da sua autoestima global ou da avaliação ampla de toda a sua vida.'
        : isReduced
        ? 'Sua pontuação de 50 ou menos indica que, nas últimas duas semanas, sua vitalidade, descanso ou sensação de interesse cotidiano estiveram abaixo do desejado. Isso não é um diagnóstico médico, mas um sinal útil de que vale observar sobrecarga, sono e considerar conversar com um profissional de saúde.'
        : 'Sua pontuação igual ou abaixo de 28 aponta um rebaixamento expressivo do seu bem-estar emocional e físico nas últimas duas semanas. A literatura da OMS recomenda atenção cuidadosa e avaliação clínica complementar (por exemplo, para investigar fadiga intensa ou sintomas depressivos).',
      respondentExplanation: isGood
        ? `Com ${score}/100, você está acima do limiar de alerta da OMS (50 pontos): isso significa que, nos últimos 14 dias, seu corpo e seu humor têm sustentado boa energia, descanso e prazer no cotidiano. O WHO-5 funciona como uma "foto das últimas duas semanas", útil para proteger o que está funcionando bem.`
        : `Sua pontuação de ${score}/100 ficou na faixa de ${isReduced ? 'bem-estar reduzido (29–50)' : 'bem-estar muito reduzido (≤ 28)'}. Em termos práticos, isso significa que nas últimas duas semanas você sentiu menos vitalidade, calma ou descanso reparador ao acordar. Não é um diagnóstico por si só, mas o critério oficial da OMS para investigar sobrecarga, sono ou sintomas depressivos com um profissional.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: [
        `Escore transformado: ${score} de 100 (soma bruta ${Math.round(score / 4)} de 25 multiplicada por 4).`,
        isGood
          ? 'Presença consistente de disposição física, tranquilidade e conexão com atividades interessantes.'
          : 'Redução percebida em energia, descanso matinal, calma ou prazer nas atividades recentes.',
        'Janela temporal bem recente (últimas 2 semanas), sensível a mudanças de rotina, sono e estresse.',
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
      finalSummary: `Seu índice de bem-estar nas últimas duas semanas foi de ${score} em 100 pontos (${isGood ? 'bem-estar preservado' : isReduced ? 'bem-estar reduzido' : 'bem-estar muito reduzido'}). ${isGood ? 'Isso mostra que seu humor, calma e energia ao acordar têm se mantido saudáveis recentemente.' : 'Isso indica cansaço recente ou queda de vitalidade que merece atenção ao sono, pausas e possível conversa com um profissional de saúde.'}`,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 4B. NEW SELF-KNOWLEDGE & CORE TEMPERAMENTO INSTRUMENTS (11 instruments)
  if (instrument.library === 'self_knowledge') {
    const dims = scoring.dimensions;
    const singleScore = scoring.overallScore ?? dims[0]?.score ?? 0;
    const singleMax = dims[0]?.maxScore ?? 100;
    const singleBand = scoring.overallLabel ?? dims[0]?.bandLabel ?? '';

    const buildSelfKnowledgeNarrative = (): {
      headlineResult: string;
      primaryMetricLabel: string;
      primaryMetricValue: string;
      whatItMeans: string;
      respondentExplanation: string;
      mainCharacteristics: string[];
      strengths: string[];
      attentionPoints: string[];
      practicalAppearances: PracticalContextItem[];
      howToDevelop: string[];
      finalSummary: string;
    } => {
      switch (instrument.id) {
        case 'inst:comet_impulso:v1': {
          const at = dims.find((d) => d.dimensionId === 'impulso-atencional')!;
          const mo = dims.find((d) => d.dimensionId === 'impulso-motora')!;
          const pl = dims.find((d) => d.dimensionId === 'impulso-planejamento')!;
          const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
          return {
            headlineResult: `Ritmo Dominante: ${top.shortName} (${top.percentage}%)`,
            primaryMetricLabel: 'Eixo Mais Ativado',
            primaryMetricValue: `${top.shortName} · ${top.score}/32`,
            whatItMeans: `O módulo COMET Impulso & Planejamento avalia três engrenagens do ritmo temperamental: agilidade/dispersão atencional (${at.score}/32), prontidão motora para agir no momento (${mo.score}/32) e orientação ao presente versus planejamento prévio (${pl.score}/32).`,
            respondentExplanation: `Suas respostas mostram ${at.percentage}% de inquietação atencional, ${mo.percentage}% de impulso motor imediato e ${pl.percentage}% de preferência pelo improviso presente. Em termos práticos, isso revela o quanto você tende a pausar e estruturar antes de agir ou decide e ajusta enquanto já está em movimento.`,
            mainCharacteristics: dims.map((d) => `${d.name}: ${d.score}/${d.maxScore} (${d.percentage}%) · ${d.bandLabel}`),
            strengths: [
              mo.percentage >= 55 ? 'Agilidade para destravar situações paradas e testar ideias sem paralisia.' : 'Capacidade de conter reações no calor do momento e revisar impactos antes de falar ou decidir.',
              pl.percentage < 50 ? 'Visão estruturada para organizar prazos, orçamento e projetos de longo prazo.' : 'Flexibilidade para responder rápido a cenários dinâmicos sem travar por excesso de roteiro.',
            ],
            attentionPoints: [
              at.percentage >= 60 ? 'Alternar abas ou estímulos com muita frequência pode fragmentar tarefas que exigem concentração contínua.' : 'Cuidado para não exagerar na exigência de silêncio ou controle antes de iniciar projetos novos.',
              mo.percentage >= 60 ? 'Decisões financeiras ou respostas emocionais no calor da hora ganham muito com uma pausa curta de checagem.' : 'Evite adiar decisões reversíveis esperando certeza absoluta.',
            ],
            practicalAppearances: [
              { domain: 'Tomada de decisões', text: mo.percentage >= 55 ? 'Tende a decidir por impulso prático e ajustar no caminho.' : 'Prefere checar consequências e prazos antes de se comprometer.' },
              { domain: 'Trabalho', text: at.percentage >= 55 ? 'Rende melhor com entregas curtas, desafios variados e pausas planejadas.' : 'Sustenta blocos longos de análise e revisão detalhada com naturalidade.' },
            ],
            howToDevelop: [
              'Em decisões relevantes (contratos, respostas tensas, compras), adote uma pausa objetiva de 15 minutos ou 24 horas antes da confirmação.',
              'Use checklists curtos de 3 passos para equilibrar velocidade prática com acabamento de detalhes.',
            ],
            finalSummary: `No módulo COMET Impulso, seu eixo mais ativo foi ${top.shortName} (${top.score}/32 · ${top.percentage}%), com Atenção em ${at.percentage}%, Impulso Motor em ${mo.percentage}% e Espontaneidade em ${pl.percentage}%. Na prática, você tende a ${mo.percentage >= 55 || pl.percentage >= 55 ? 'decidir rápido e ajustar o plano enquanto já está agindo' : 'pausar, estruturar etapas e pensar nas consequências antes de assumir compromissos'}.`,
          };
        }

        case 'inst:comet_sensibilidade:v1': {
          const sob = dims.find((d) => d.dimensionId === 'sens-sobrecarga')!;
          const sut = dims.find((d) => d.dimensionId === 'sens-sutilezas')!;
          const lim = dims.find((d) => d.dimensionId === 'sens-limiar')!;
          const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
          return {
            headlineResult: `Sensibilidade Liderada por ${top.shortName} (${top.percentage}%)`,
            primaryMetricLabel: 'Eixo Sensorial Principal',
            primaryMetricValue: `${top.shortName} · ${top.score}/40`,
            whatItMeans: `O módulo COMET Sensibilidade Neurosensorial mapeia como seu sistema nervoso capta e filtra o ambiente em três frentes: sobrecarga sob excesso de estímulos (${sob.score}/40), captação de sutilezas e empatia (${sut.score}/40) e limiar físico a luz, ruído e texturas (${lim.score}/40).`,
            respondentExplanation: `Você marcou ${sut.percentage}% em captação de sutilezas, ${sob.percentage}% em saturação por sobrecarga e ${lim.percentage}% em sensibilidade de limiar físico. Alta sensibilidade não é fragilidade nem diagnóstico: é um perfil normal de processamento profundo que percebe detalhes finos e precisa respeitar janelas de descanso.`,
            mainCharacteristics: dims.map((d) => `${d.name}: ${d.score}/${d.maxScore} (${d.percentage}%) · ${d.bandLabel}`),
            strengths: [
              sut.percentage >= 55 ? 'Leitura apurada de clima emocional, estética e detalhes sutis que outros ignoram.' : 'Foco objetivo e pragmático menos suscetível a distrações emocionais de ambiente.',
              sob.percentage < 50 ? 'Boa resistência física e emocional para atravessar ambientes movimentados sem desgaste rápido.' : 'Consciência clara do próprio ritmo de energia e necessidade de silêncio recuperador.',
            ],
            attentionPoints: [
              sob.percentage >= 60 ? 'Agendas lotadas sem intervalos entre reuniões aceleram cansaço e irritabilidade sensorial.' : 'Ao conviver com pessoas mais sensíveis ao ambiente, lembre-se de que barulho e pressa não impactam todos da mesma forma.',
              lim.percentage >= 60 ? 'Luz intensa, ruído contínuo ou desconforto térmico reduzem diretamente sua concentração.' : 'Observe sinais corporais sutis de fadiga antes de acumular exaustão.',
            ],
            practicalAppearances: [
              { domain: 'Trabalho', text: sob.percentage >= 60 ? 'Produz em alto nível com blocos de concentração protegidos e menos interrupções simultâneas.' : 'Adapta-se com facilidade a escritórios dinâmicos e trocas frequentes.' },
              { domain: 'Relacionamentos', text: sut.percentage >= 55 ? 'Nota mudanças sutis de humor nos outros e valoriza ambientes calmos de conversa.' : 'Comunica-se de forma direta sem se desgastar facilmente com o clima da sala.' },
            ],
            howToDevelop: [
              'Ajuste iluminação, som ambiente e intervalos de 10 minutos sem telas entre blocos exigentes do dia.',
              'Cruze este resultado com o BIS/BAS e COMET Impulso para entender como energia, cautela e ambiente se equilibram em você.',
            ],
            finalSummary: `No módulo COMET Sensibilidade, sua maior pontuação ficou em ${top.shortName} (${top.score}/40 · ${top.percentage}%), somando ${sut.percentage}% em Sutilezas, ${sob.percentage}% em Sobrecarga e ${lim.percentage}% em Limiar Físico. Na prática, seu sistema nervoso ${sut.percentage >= 55 ? 'capta detalhes finos, clima emocional e nuances com facilidade' : 'mantém filtro objetivo sem absorver tanto o ambiente'}, ${sob.percentage >= 60 ? 'cansando-se rápido em agendas cheias, barulho ou pressa' : 'atravessando ambientes agitados com boa estabilidade'}.`,
          };
        }

        case 'inst:comet_autoestima:v1':
          return {
            headlineResult: `Autoestima ${singleScore}/30`,
            primaryMetricLabel: 'Índice de Autoestima',
            primaryMetricValue: singleBand || `${singleScore}/30`,
            whatItMeans: `A escala COMET Autoestima Global (0–30) avalia o senso basal de valor próprio, respeito por si mesmo e aceitação realista frente a erros ou limitações.`,
            respondentExplanation: `Você somou ${singleScore} de 30 pontos (${singleBand}). ${singleScore >= 25 ? 'Esse resultado reflete autoestima firme e respeitosa: você reconhece suas capacidades sem precisar diminuir a si mesmo diante de falhas pontuais.' : singleScore >= 15 ? 'Esse escore está na faixa adequada e equilibrada, mostrando respeito próprio saudável com espaço natural para fortalecer segurança em momentos de pressão.' : 'Essa pontuação abaixo de 15 sugere autocrítica intensa ou dúvida frequente sobre o próprio valor no momento atual, valendo olhar com carinho para essa cobrança interna.'}`,
            mainCharacteristics: [`Autoestima Global: ${singleScore}/30 · ${singleBand}`],
            strengths: singleScore >= 15 ? ['Senso de valor próprio preservado como base para receber feedbacks sem paralisia.', 'Capacidade de reconhecer conquistas reais com equilíbrio.'] : ['Reconhecer padrões de autocrítica é o primeiro passo objetivo para construir diálogo interno mais justo.'],
            attentionPoints: singleScore < 15 ? ['Evite transformar erros específicos em julgamentos globais sobre quem você é.', 'Considere observar este resultado junto ao bloco de Satisfação com a Vida e humor recente.'] : ['Manter autopercepção ancorada em fatos concretos, evitando perfeccionismo silencioso.'],
            practicalAppearances: [
              { domain: 'Vida pessoal', text: singleScore >= 15 ? 'Sustenta escolhas alinhadas aos próprios limites sem depender o tempo todo de validação externa.' : 'Pode gerar comparação excessiva com os outros ou receio de se posicionar.' },
              { domain: 'Trabalho', text: singleScore >= 15 ? 'Favorece clareza ao defender ideias e negociar espaços.' : 'Tende a minimizar conquistas próprias ou temer críticas em excesso.' },
            ],
            howToDevelop: [
              'Diferencie "eu errei nesta entrega" de "eu não sou capaz" ao avaliar resultados difíceis.',
              'Compare este escore com a Satisfação Global com a Vida para separar autovalor interno de fase profissional.',
            ],
            finalSummary: `Na escala de Autoestima Global, você somou ${singleScore} de 30 pontos (${singleBand}). Na prática, ${singleScore >= 25 ? 'você sustenta confiança firme em si mesmo, reconhece suas capacidades e lida com erros pontuais sem se diminuir' : singleScore >= 15 ? 'você mantém respeito próprio equilibrado na rotina, com margem saudável para fortalecer segurança sob cobrança' : 'há tendência a autocrítica dura e dúvida frequente sobre o próprio valor diante de falhas ou comparações'}.`,
          };

        case 'inst:comet_satisfacao_vida:v1':
          return {
            headlineResult: `Satisfação ${singleScore}/35`,
            primaryMetricLabel: 'Avaliação da Trajetória',
            primaryMetricValue: singleBand || `${singleScore}/35`,
            whatItMeans: `A escala COMET Satisfação Global com a Vida (5–35) mede o julgamento cognitivo amplo sobre suas condições atuais de trabalho, rotina e realização pessoal.`,
            respondentExplanation: `Você marcou ${singleScore} de 35 pontos (${singleBand}). ${singleScore >= 26 ? 'Sua avaliação atual da trajetória de vida está em faixa positiva: as peças centrais da sua rotina hoje conversam com o que considera importante.' : singleScore >= 20 ? 'Seu resultado aponta equilíbrio intermediário: há pilares funcionando bem ao lado de áreas específicas que você já percebe que precisam de ajuste.' : 'A pontuação abaixo de 20 revela insatisfação perceptível com a fase atual de vida ou trabalho, sinalizando necessidade prática de rever prioridades e sobrecargas.'}`,
            mainCharacteristics: [`Satisfação Global com a Vida: ${singleScore}/35 · ${singleBand}`],
            strengths: singleScore >= 20 ? ['Coerência percebida entre escolhas recentes e objetivos pessoais.', 'Base estável de bem-estar cognitivo para planejar próximos passos.'] : ['Clareza honesta sobre pontos da rotina que já não satisfazem mais e pedem mudança concreta.'],
            attentionPoints: singleScore < 20 ? ['Identifique qual esfera específica (trabalho, descanso, finanças ou vínculos) puxa a nota para baixo neste momento.'] : ['Proteja tempo de lazer e relações fora das metas produtivas para sustentar a satisfação no longo prazo.'],
            practicalAppearances: [
              { domain: 'Vida pessoal', text: singleScore >= 20 ? 'Sensação geral de estar caminhando na direção certa.' : 'Percepção de descompasso entre esforço diário e qualidade de vida.' },
            ],
            howToDevelop: [
              'Liste duas mudanças concretas de rotina que elevariam sua nota em 3 pontos nos próximos 60 dias.',
              'Leia junto ao módulo de Autoestima para distinguir insatisfação circunstancial de autocrítica.',
            ],
            finalSummary: `Sua Satisfação Global com a Vida marcou ${singleScore} de 35 pontos (${singleBand}). Na prática, ${singleScore >= 26 ? 'suas rotinas, vínculos e conquistas atuais conversam bem com o que você deseja viver hoje' : singleScore >= 20 ? 'há áreas importantes funcionando bem, mas convivendo com incômodos específicos que pedem ajuste na rotina' : 'existe insatisfação perceptível com a fase atual, sinalizando necessidade prática de rever prioridades, trabalho ou descanso'}.`,
          };

        case 'inst:comet_conexao_social:v1':
          return {
            headlineResult: `Conexão Social ${singleScore}/56`,
            primaryMetricLabel: 'Rede de Pertencimento',
            primaryMetricValue: singleBand || `${singleScore}/56`,
            whatItMeans: `A escala COMET Conexão Social (14–56) avalia o senso subjetivo de pertencimento, confiança e apoio mútuo em seu círculo de amizades, família e comunidade.`,
            respondentExplanation: `Você obteve ${singleScore} de 56 pontos (${singleBand}). ${singleScore >= 41 ? 'Isso mostra uma rede de pertencimento sólida: você sente sintonia, acolhimento e pessoas reais com quem contar quando precisa.' : singleScore >= 28 ? 'Você conta com contatos funcionais, mas sente algumas lacunas de profundidade ou troca genuína em certos momentos.' : 'Seu resultado aponta sensação elevada de desconexão ou solidão subjetiva, indicando que mesmo cercado(a) de contatos pode faltar vínculo emocional seguro.'}`,
            mainCharacteristics: [`Conexão Social e Pertencimento: ${singleScore}/56 · ${singleBand}`],
            strengths: singleScore >= 41 ? ['Forte fator protetivo emocional sustentado por amizades e pertencimento real.'] : ['Mapear o grau real de pertencimento ajuda a investir em vínculos de maior qualidade em vez de quantidade superficial.'],
            attentionPoints: singleScore < 41 ? ['Contatos apenas digitais raramente substituem conversas presenciais ou apoio emocional profundo.'] : ['Cuidado para que semanas muito intensas de trabalho não afastem encontros regulares com quem lhe faz bem.'],
            practicalAppearances: [
              { domain: 'Relacionamentos', text: singleScore >= 41 ? 'Facilidade para ser autêntico(a) e compartilhar alegrias ou preocupações com pessoas próximas.' : 'Tendência a guardar dificuldades para si ou sentir distância emocional nos grupos habituais.' },
            ],
            howToDevelop: [
              'Escolha uma ou duas pessoas de confiança para retomar contato presencial ou conversa aberta nesta semana.',
              'Cruze este resultado com o bloco de Relação Afetiva para enxergar o mapa completo de apoio emocional.',
            ],
            finalSummary: `Seu índice de Conexão Social ficou em ${singleScore} de 56 pontos (${singleBand}). Na prática, ${singleScore >= 41 ? 'você conta com vínculos confiáveis, sente pertencimento real e tem com quem dividir preocupações' : singleScore >= 28 ? 'você mantém convivência funcional no dia a dia, mas com algumas lacunas de intimidade e apoio mais profundo' : 'prevalece sensação de distância emocional ou falta de apoio próximo, mesmo quando há contatos cotidianos'}.`,
          };

        case 'inst:comet_relacao_afetiva:v1':
          return {
            headlineResult: `Relação Afetiva ${singleScore}/50`,
            primaryMetricLabel: 'Sintonia no Vínculo',
            primaryMetricValue: singleBand || `${singleScore}/50`,
            whatItMeans: `A escala COMET Qualidade e Sintonia Afetiva (0–50) reflete sua percepção atual sobre segurança emocional, reciprocidade e diálogo no relacionamento próximo.`,
            respondentExplanation: `Você marcou ${singleScore} de 50 pontos (${singleBand}). ${singleScore >= 36 ? 'O resultado indica vínculo percebido como nutritivo e seguro, com boa troca afetiva e espaço para resolver diferenças sem desgaste crônico.' : singleScore >= 25 ? 'A convivência apresenta base funcional, mas aponta temas pontuais de comunicação, divisão de esforços ou distância que merecem conversa clara.' : 'O escore indica percepção de desgaste ou tensão relacional importante hoje, sinalizando necessidade de diálogo protegido ou apoio especializado para casal.'}`,
            mainCharacteristics: [`Sintonia e Segurança Afetiva: ${singleScore}/50 · ${singleBand}`],
            strengths: singleScore >= 36 ? ['Reciprocidade, humor compartilhado e segurança para dialogar sobre temas sensíveis.'] : ['Identificar objetivamente o peso percebido na comunicação ajuda a transformar incômodo difuso em combinados claros.'],
            attentionPoints: ['Esta medida retrata sua percepção atual do vínculo e não avalia traços clínicos da outra pessoa.'],
            practicalAppearances: [
              { domain: 'Relacionamentos', text: singleScore >= 36 ? 'O vínculo funciona como ponto de descanso e parceria frente às pressões externas.' : 'Conversas difíceis podem estar sendo adiadas para evitar atritos imediatos.' },
            ],
            howToDevelop: [
              'Reserve um momento tranquilo da semana, sem telas ou cansaço extremo, para alinhar expectativas e reconhecer o que funciona.',
              'Observe este resultado ao lado da Conexão Social ampla para equilibrar suporte relacional.',
            ],
            finalSummary: `Na leitura da Relação Afetiva, sua pontuação foi ${singleScore} de 50 (${singleBand}). Na prática, ${singleScore >= 36 ? 'você percebe o vínculo próximo como seguro, recíproco e aberto para resolver diferenças com diálogo' : singleScore >= 25 ? 'a relação mantém base funcional, porém com pontos de comunicação ou distância que merecem conversa clara' : 'há desgaste ou tensão afetiva relevante no momento atual, pedindo escuta protegida ou apoio especializado'}.`,
          };

        case 'inst:comet_engajamento_analitico:v1':
          return {
            headlineResult: `Engajamento Analítico ${singleScore}/90`,
            primaryMetricLabel: 'Estilo Analítico',
            primaryMetricValue: singleBand || `${singleScore}/90`,
            whatItMeans: `O COMET Engajamento Analítico (18–90) mede o prazer intrínseco e a persistência para investigar causas, organizar raciocínios complexos e pensar em profundidade (não mede QI ou capacidade intelectual).`,
            respondentExplanation: `Você marcou ${singleScore} de 90 pontos (${singleBand}). ${singleScore >= 67 ? 'Você sente prazer natural em destrinchar problemas difíceis, entender como sistemas funcionam na raiz e sustentar raciocínio profundo.' : singleScore >= 45 ? 'Você apresenta estilo equilibrado: aprofunda quando o desafio pede análise e simplifica quando o ganho é prático.' : 'Você prefere objetividade direta e aplicação prática rápida, evitando perder energia em abstrações longas quando uma solução simples resolve.'}`,
            mainCharacteristics: [`Engajamento Cognitivo: ${singleScore}/90 · ${singleBand}`],
            strengths: singleScore >= 67 ? ['Autonomia para investigar temas densos sem depender de respostas prontas.', 'Boa defesa contra conclusões superficiais.'] : ['Agilidade prática para decidir e executar sem travar em excesso de teoria.'],
            attentionPoints: [singleScore >= 67 ? 'Em decisões simples do dia a dia, evite prolongar análises quando o custo do erro é baixo.' : 'Em decisões estratégicas complexas, reserve tempo mínimo para checar premissas antes de agir.'],
            practicalAppearances: [
              { domain: 'Trabalho', text: singleScore >= 67 ? 'Engaja-se com naturalidade em estratégia, pesquisa, arquitetura de problemas e diagnóstico.' : 'Rende muito em execução ágil, atendimento direto e soluções objetivas.' },
              { domain: 'Aprendizagem', text: singleScore >= 67 ? 'Prefere entender os fundamentos por trás da regra.' : 'Aprende melhor vendo exemplos concretos e testando direto.' },
            ],
            howToDevelop: [
              'Defina previamente quanto tempo vale investir analisando uma escolha conforme o impacto real dela.',
            ],
            finalSummary: `Seu Engajamento Analítico marcou ${singleScore} de 90 pontos (${singleBand}). Na prática, ${singleScore >= 67 ? 'você gosta de investigar causas na raiz, comparar argumentos e resolver problemas complexos com profundidade' : singleScore >= 45 ? 'você alterna com equilíbrio análise lógica quando o tema exige e objetividade prática no restante' : 'você prefere soluções diretas e aplicação imediata sem se prender a análises longas ou abstratas'}.`,
          };

        case 'inst:comet_resiliencia:v1': {
          const rec = dims.find((d) => d.dimensionId === 'res-recuperacao')!;
          const pre = dims.find((d) => d.dimensionId === 'res-pressao')!;
          const ada = dims.find((d) => d.dimensionId === 'res-adaptacao')!;
          const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
          const low = [...dims].sort((a, b) => a.percentage - b.percentage)[0];
          return {
            headlineResult: `Resiliência · Destaque em ${top.shortName}`,
            primaryMetricLabel: 'Alavanca Principal',
            primaryMetricValue: `${top.shortName} · ${top.score}/25`,
            whatItMeans: `O módulo COMET Resiliência avalia três engrenagens diante da adversidade: velocidade de recuperação após frustrações (${rec.score}/25), estabilidade para pensar sob pressão (${pre.score}/25) e adaptação construtiva (${ada.score}/25).`,
            respondentExplanation: `Seus eixos marcaram ${rec.percentage}% em Recuperação Emocional, ${pre.percentage}% em Estabilidade sob Pressão e ${ada.percentage}% em Adaptação Construtiva. Em vez de um número único genérico, essa divisão mostra exatamente onde você absorve bem impactos e onde o desgaste costuma segurar seu ritmo.`,
            mainCharacteristics: dims.map((d) => `${d.name}: ${d.score}/${d.maxScore} (${d.percentage}%) · ${d.bandLabel}`),
            strengths: [`Recurso mais sólido hoje: ${top.name} (${top.score}/25 · ${top.bandLabel}).`],
            attentionPoints: [`Ponto mais sensível sob estresse: ${low.name} (${low.score}/25 · ${low.bandLabel}).`],
            practicalAppearances: [
              { domain: 'Forma de lidar com desafios', text: `Recorre principalmente a ${top.shortName.toLowerCase()}, podendo fortalecer ${low.shortName.toLowerCase()} em semanas de cobrança acumulada.` },
            ],
            howToDevelop: [
              `Construa um ritual prático para fortalecer ${low.shortName}: pausas programadas após crises, separação do que está sob seu controle e pedidos objetivos de apoio.`,
            ],
            finalSummary: `Na Resiliência COMET, seu ponto mais forte é ${top.shortName} (${top.score}/25 · ${top.bandLabel}) e o mais sensível é ${low.shortName} (${low.score}/25), com ${rec.score}/25 em Recuperação, ${pre.score}/25 em Estabilidade sob Pressão e ${ada.score}/25 em Adaptação. Na prática, diante de contratempos você apoia-se em ${top.shortName.toLowerCase()} para seguir em frente, sentindo maior desgaste justamente quando a exigência recai sobre ${low.shortName.toLowerCase()}.`,
          };
        }

        case 'inst:comet_proposito:v1': {
          const dir = dims.find((d) => d.dimensionId === 'prop-direcao')!;
          const val = dims.find((d) => d.dimensionId === 'prop-valores')!;
          const sig = dims.find((d) => d.dimensionId === 'prop-significado')!;
          const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
          const low = [...dims].sort((a, b) => a.percentage - b.percentage)[0];
          return {
            headlineResult: `Propósito · Liderado por ${top.shortName}`,
            primaryMetricLabel: 'Eixo Mais Forte',
            primaryMetricValue: `${top.shortName} · ${top.score}/25`,
            whatItMeans: `A escala COMET Propósito & Clareza de Valores investiga três alicerces: Clareza de Direção (${dir.score}/25), Coerência entre Valores e Agenda (${val.score}/25) e Senso de Significado e Contribuição (${sig.score}/25).`,
            respondentExplanation: `Você marcou ${dir.percentage}% em Direção, ${val.percentage}% em Coerência de Valores e ${sig.percentage}% em Significado. Esse retrato revela se existe rumo definido e se suas escolhas da semana estão de fato alinhadas ao que você considera inegociável.`,
            mainCharacteristics: dims.map((d) => `${d.name}: ${d.score}/${d.maxScore} (${d.percentage}%) · ${d.bandLabel}`),
            strengths: [`Âncora atual mais clara: ${top.name} (${top.score}/25).`],
            attentionPoints: [`Eixo que mais pede alinhamento: ${low.name} (${low.score}/25).`],
            practicalAppearances: [
              { domain: 'Trabalho', text: sig.score >= 19 ? 'Sente sentido genuíno no impacto que produz.' : 'Pode sentir que cumpre metas sem conexão clara com propósito pessoal.' },
              { domain: 'Tomada de decisões', text: val.score >= 19 ? 'Usa valores pessoais como filtro firme para dizer "sim" e "não".' : 'Risco de aceitar demandas externas em desacordo com prioridades próprias.' },
            ],
            howToDevelop: [
              `Revise sua próxima semana buscando elevar ${low.shortName}: elimine ou renegocie uma atividade que consome energia sem diálogo com seus valores.`,
            ],
            finalSummary: `No módulo de Propósito, seu pilar mais firme foi ${top.shortName} (${top.score}/25 · ${top.bandLabel}), com ${dir.score}/25 em Direção, ${val.score}/25 em Coerência de Valores e ${sig.score}/25 em Significado. Na prática, ${val.score >= 19 && dir.score >= 19 ? 'você sabe o que prioriza e usa seus valores como filtro claro na agenda' : `há base em ${top.shortName.toLowerCase()}, mas vale realinhar rotinas em ${low.shortName.toLowerCase()} (${low.score}/25) para reduzir atividades sem sentido`}.`,
          };
        }

        case 'inst:dons_espirituais:v1': {
          const above80 = dims.filter((d) => d.percentage > 80);
          const fifthScore = dims[Math.min(4, dims.length - 1)]?.score ?? 0;
          const highlighted =
            above80.length > 0 ? above80 : dims.filter((d) => d.score >= fifthScore);
          const maxScore = Math.max(...dims.map((d) => d.score), 0);
          const pctStr = `${(Math.round((maxScore / 15) * 10000) / 100).toFixed(2).replace('.', ',')}%`.replace(',00%', '%');
          const highlightedNames = highlighted.map((t) => `${t.shortName} (${t.score}/15)`).join(', ');
          return {
            headlineResult:
              above80.length > 0
                ? `Dons Espirituais · ${above80.length} dom(ns) acima de 80%`
                : `Dons Espirituais · Top ${highlighted.length} maiores pontuações`,
            primaryMetricLabel: above80.length > 0 ? 'Acima de 80%' : 'Maior Pontuação',
            primaryMetricValue: `${maxScore}/15 (${pctStr})`,
            whatItMeans:
              'O teste Dons Espirituais avalia individualmente 20 dons distribuídos entre Dons Espirituais (1 Coríntios 12), Dons Ministeriais (Efésios 4) e Dons Operacionais (Romanos 12). Não há soma geral de espiritualidade nem desempate artificial.',
            respondentExplanation:
              above80.length > 0
                ? `Os dons com identificação acima de 80% (13–15 pontos) nesta avaliação foram: ${highlightedNames}.`
                : `Nenhum dom ultrapassou 80%; os ${highlighted.length} maiores em pontuação foram: ${highlightedNames}.`,
            mainCharacteristics: dims.map(
              (d) => `${d.name}: ${d.score}/15 (${d.percentage.toFixed(2).replace('.', ',').replace(',00', '')}%) · ${d.bandLabel}`
            ),
            strengths: highlighted.map((t) => `Destaque atual: ${t.name} (${t.score}/15).`),
            attentionPoints: [
              'Exercer qualquer dom exige amor (1 Coríntios 13), humildade, responsabilidade e acompanhamento pastoral local.',
              'Instrumento independente: não deve ser cruzado automaticamente com testes de personalidade (DISC, Big Five, SCARF).',
            ],
            practicalAppearances: [
              {
                domain: 'Vida pessoal',
                text: 'Utilize os gráficos (Barras, Radar e Rede) e as referências bíblicas nos resultados para refletir e dialogar com sua liderança local.',
              },
            ],
            howToDevelop: [
              'Converse com seu pastor ou líder local sobre os dons em destaque e experimente oportunidades práticas de serviço em amor.',
            ],
            finalSummary: `Nos Dons Espirituais, os principais destaques foram: ${highlightedNames}. Todos os 20 dons são analisados individualmente, sem pontuação geral de espiritualidade e preservando empates.`,
          };
        }

        case 'inst:ipip_locus:v1': {
          const intD = dims.find((d) => d.dimensionId === 'locus-interno')!;
          const outD = dims.find((d) => d.dimensionId === 'locus-outros')!;
          const acaD = dims.find((d) => d.dimensionId === 'locus-acaso')!;
          const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
          return {
            headlineResult: `Lócus Predominante: ${top.shortName} (${top.score}/40)`,
            primaryMetricLabel: 'Eixo Dominante',
            primaryMetricValue: `${top.shortName} · ${top.percentage}%`,
            whatItMeans: `Baseado no modelo tridimensional de Levenson e itens públicos IPIP, este instrumento avalia separadamente o quanto você atribui seus resultados à própria agência (Internalidade: ${intD.score}/40), a autoridades e pessoas influentes (Outros Poderosos: ${outD.score}/40) ou à sorte e imprevisibilidade (Acaso: ${acaD.score}/40).`,
            respondentExplanation: `Sua tríade ficou distribuída em ${intD.percentage}% de Internalidade, ${outD.percentage}% de peso em Outros Poderosos e ${acaD.percentage}% de peso no Acaso. Quanto maior o lócus interno em equilíbrio realista, maior a iniciativa diante de desafios sem cair na ilusão de controlar tudo sozinho.`,
            mainCharacteristics: dims.map((d) => `${d.name}: ${d.score}/${d.maxScore} (${d.percentage}%) · ${d.bandLabel}`),
            strengths: [
              intD.score >= 30 ? 'Forte senso de responsabilidade e agência para planejar e agir sobre problemas.' : 'Leitura realista de forças contextuais e hierarquias presentes no ambiente.',
            ],
            attentionPoints: [
              outD.score >= 30 || acaD.score >= 30 ? 'Percepção elevada de controle externo pode reduzir iniciativa em áreas onde sua ação direta ainda faz diferença.' : 'Com Internalidade muito alta, evite assumir culpa pessoal por eventos macroeconômicos ou alheios ao seu alcance.',
            ],
            practicalAppearances: [
              { domain: 'Trabalho', text: intD.score >= 28 ? 'Busca autonomia, assume protagonismo em soluções e negocia espaço com clareza.' : 'Pode aguardar sinais de lideranças ou mudanças externas antes de propor melhorias.' },
              { domain: 'Forma de lidar com desafios', text: 'Mostra se sua primeira reação frente a um obstáculo é agir sobre o processo ou se sentir à mercê do cenário.' },
            ],
            howToDevelop: [
              'Diante de uma meta travada, liste duas colunas: o que depende 100% da minha ação nesta semana e o que depende de terceiros ou sorte.',
            ],
            finalSummary: `No Lócus de Controle Multidimensional, predominou ${top.shortName} (${top.score}/40), com ${intD.score}/40 em Internalidade, ${outD.score}/40 em Outros Poderosos e ${acaD.score}/40 em Acaso. Na prática, ${intD.score >= outD.score && intD.score >= acaD.score ? 'você acredita que suas decisões e esforço moldam a maior parte dos resultados e toma a dianteira para resolver problemas' : 'você percebe forte influência de chefias, contexto ou sorte nos resultados, podendo hesitar antes de agir por conta própria'}.`,
          };
        }

        case 'inst:brief_cope:v1':
        default: {
          const prob = dims.find((d) => d.dimensionId === 'cope-problema')!;
          const emo = dims.find((d) => d.dimensionId === 'cope-emocao')!;
          const evi = dims.find((d) => d.dimensionId === 'cope-evitacao')!;
          const top = [...dims].sort((a, b) => b.percentage - a.percentage)[0];
          return {
            headlineResult: `Enfrentamento Líder: ${top.shortName} (${top.percentage}%)`,
            primaryMetricLabel: 'Estratégia Dominante',
            primaryMetricValue: `${top.shortName} · ${top.percentage}%`,
            whatItMeans: `O Brief COPE (Carver, 1997) avalia 14 táticas práticas de enfrentamento agrupadas em três macro-estilos: Foco no Problema (${prob.score}/32), Regulação Emocional & Suporte (${emo.score}/40) e Esquiva & Desgaste (${evi.score}/40).`,
            respondentExplanation: `Quando o estresse aperta, seu repertório aparece com ${prob.percentage}% em Foco no Problema (agir, planejar, pedir conselho técnico, reenquadrar), ${emo.percentage}% em Emoção & Suporte (acolhimento, desabafo, aceitação, humor, fé) e ${evi.percentage}% em Esquiva/Desgaste (distração, negação, desistência, autocrítica ou substâncias).`,
            mainCharacteristics: [
              ...dims.map((d) => `${d.name}: ${d.score}/${d.maxScore} (${d.percentage}%) · ${d.bandLabel}`),
              ...(domainBreakdown.slice(0, 4).map((b) => `${b.label}: ${b.scoreLabel} (${b.interpretation})`)),
            ],
            strengths: [
              prob.percentage >= 55 ? 'Prontidão prática para enfrentar causas concretas, planejar passos e pedir orientação útil.' : 'Capacidade preservada de regular emoções e buscar acolhimento nas crises.',
              emo.percentage >= 55 ? 'Abertura saudável para apoio social, humor e aceitação realista.' : 'Postura objetiva orientada à solução direta.',
            ],
            attentionPoints: [
              evi.percentage >= 50 ? 'Uso relevante de táticas de esquiva, distração ou autocrítica dura costuma adiar soluções e aumentar o desgaste.' : 'Observe qual tática específica apareceu mais alta no Raio-X abaixo para manter flexibilidade sob pressão.',
            ],
            practicalAppearances: [
              { domain: 'Forma de lidar com desafios', text: `Tende a responder primeiro com ${top.shortName.toLowerCase()}, combinando táticas ativas e emocionais segundo os destaques abaixo.` },
              { domain: 'Trabalho', text: prob.percentage >= 55 ? 'Estrutura planos de ação rapidamente diante de imprevistos operacionais.' : 'Beneficia-se de alinhar prazos claros com apoio da equipe quando a pressão sobe.' },
            ],
            howToDevelop: [
              'Mantenha suas 3 táticas mais fortes como repertório base e substitua táticas de esquiva ou autoculpabilização por um passo pequeno e pedido concreto de apoio.',
            ],
            finalSummary: `No Brief COPE, seu estilo predominante de enfrentamento foi ${top.shortName} (${top.percentage}%), somando ${prob.percentage}% em Foco no Problema, ${emo.percentage}% em Emoção & Suporte e ${evi.percentage}% em Esquiva. Na prática, sob estresse você tende primeiro a ${top.dimensionId === 'cope-problema' ? 'montar um plano e agir diretamente sobre a causa do problema' : top.dimensionId === 'cope-emocao' ? 'buscar acolhimento, conversar, aceitar o contexto ou usar fé/humor para se regular' : 'se distrair, adiar o confronto ou recorrer à autocrítica dura'}, definindo o quanto você resolve rápido ou acumula desgaste.`,
          };
        }
      }
    };

    const sk = buildSelfKnowledgeNarrative();
    return {
      headlineResult: sk.headlineResult,
      primaryMetricLabel: sk.primaryMetricLabel,
      primaryMetricValue: sk.primaryMetricValue,
      whatItMeans: sk.whatItMeans,
      respondentExplanation: sk.respondentExplanation,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: sk.mainCharacteristics,
      strengths: sk.strengths,
      attentionPoints: sk.attentionPoints,
      practicalAppearances: sk.practicalAppearances,
      howToDevelop: sk.howToDevelop,
      finalSummary: sk.finalSummary,
      sentinelAlerts: scoring.sentinelAlerts,
      methodologyFooter: footer,
    };
  }

  // 5. PROFESSIONAL INSTRUMENTS (All active CRP/CRM protocols)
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
        `A DASS-21 separa o que frequentemente chamamos de "mal-estar" em três termômetros diferentes referentes aos últimos 7 dias: Depressão (${dep.score}/42, ${dep.bandLabel}, ligado a falta de prazer e esperança), Ansiedade (${anx.score}/42, ${anx.bandLabel}, ligado a sintomas físicos como coração acelerado, boca seca ou medo súbito) e Estresse (${str.score}/42, ${str.bandLabel}, ligado a impaciência, tensão nervosa e dificuldade de desligar). Pela regra oficial de Lovibond & Lovibond, cada soma é dobrada para manter equivalência com a DASS-42 completa; não existem pontos de corte diagnósticos únicos, e sim faixas de gravidade dimensional por subescala.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: [
        `Depressão: ${dep.score}/42 · ${dep.bandLabel}.`,
        `Ansiedade: ${anx.score}/42 · ${anx.bandLabel}.`,
        `Estresse: ${str.score}/42 · ${str.bandLabel}.`,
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
      finalSummary: `Na última semana, sua triagem DASS-21 marcou ${dep.score}/42 em Depressão (${dep.bandLabel}), ${anx.score}/42 em Ansiedade (${anx.bandLabel}) e ${str.score}/42 em Estresse (${str.bandLabel}). ${elevated.length > 0 ? `Os sinais mais altos aparecem em ${elevated.map((e) => e.shortName).join(' e ')}, sugerindo atenção clínica focada nessas áreas.` : 'Os três eixos ficaram dentro de faixas baixas, sem sinais de sobrecarga emocional intensa no período.'}`,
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
          ? `Seu escore total de ${total}/80 ficou na faixa provisória de referência (≥ 31–33 pontos) do National Center for PTSD, indicando que lembranças estressantes, evitação, mudanças emocionais ou estado de alerta estiveram significativamente presentes no último mês. Isso não fecha um diagnóstico automático de TEPT, apenas mostra ao profissional quais dos quatro blocos de reação pós-traumática estão pesando mais hoje.`
          : `Seu escore total de ${total}/80 ficou abaixo do limiar provisório de 31–33 pontos do National Center for PTSD para o último mês. Mesmo quando o total não ultrapassa o corte global, olhar os 4 blocos separadamente ajuda a verificar se há algum foco pontual de evitação, insônia ou sobressalto que mereça atenção clínica.`,
      domainBreakdown,
      highlightedItems,
      methodologyReference,
      mainCharacteristics: scoring.dimensions.map((d) => `${d.name}: ${d.score}/${d.maxScore} · ${d.bandLabel}`),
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
      finalSummary: `No PCL-5, sua pontuação total foi de ${total} em 80 pontos (${above31 ? 'igual ou acima do ponto de atenção de 31 pontos' : 'abaixo do ponto de atenção de 31 pontos'}). ${above31 ? 'Isso mostra que memórias difíceis, evitação ou estado de alerta estiveram presentes com frequência no último mês e merecem avaliação clínica cuidadosa.' : 'Os sinais pós-traumáticos ficaram baixos no último mês, sem atingir o limiar de rastreio positivo.'}`,
      sentinelAlerts: scoring.sentinelAlerts,
      professionalDisclaimer,
      referralNote: instrument.referralGuidance,
      methodologyFooter: footer,
    };
  }

  // Tailored builder for remaining active clinical & occupational protocols
  const mainDim = scoring.dimensions[0];
  const tone = mainDim?.bandTone ?? 'neutral';
  const totalScore = scoring.overallScore ?? mainDim.score;
  const bandLabel = scoring.overallLabel ?? mainDim.bandLabel ?? '';
  const scoreDisplay =
    instrument.id === 'inst:phq4:v1' ||
    instrument.id === 'inst:comet_alimentacao_sono:v1' ||
    instrument.id === 'inst:comet_comunicacao_social:v1'
      ? bandLabel
      : instrument.id === 'inst:whoqol_bref:v1'
      ? `Média ${totalScore}/100`
      : instrument.id === 'inst:cbi:v1'
      ? `Máx. ${totalScore}/100`
      : `${totalScore}/${mainDim.maxScore}`;
  const severityHigh =
    tone === 'alert' ||
    tone === 'caution' ||
    scoring.dimensions.some((d) => d.bandTone === 'alert' || d.bandTone === 'caution');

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
                ? 'uma presença frequente de desânimo, cansaço, alterações no sono/apetite ou dificuldade de concentração nos últimos 14 dias, suficiente para recomendar conversa cuidadosa com médico ou psicólogo.'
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
            } Por ser uma escala sem a pergunta 9, o PHQ-8 não avalia risco de autoagressão, e qualquer sofrimento agudo deve ser comunicado diretamente ao profissional.`,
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
        const anxSub = scoring.dimensions.find((d) => d.dimensionId === 'anxiety' || d.dimensionId === 'phq4-anxiety');
        const depSub = scoring.dimensions.find((d) => d.dimensionId === 'depression' || d.dimensionId === 'phq4-depression');
        const anxPos = (anxSub?.score ?? 0) >= 3;
        const depPos = (depSub?.score ?? 0) >= 3;
        return {
          whatItMeans:
            `O PHQ-4 (Kroenke et al., 2009) reúne duas microescalas independentes das últimas 2 semanas: GAD-2 (Ansiedade: ${anxSub?.score ?? 0}/6) e PHQ-2 (Depressão: ${depSub?.score ?? 0}/6), além do escore total (${totalScore}/12). Segundo a metodologia oficial, pontuação ≥ 3 em qualquer subescala dispara triagem positiva específica.`,
          respondentExplanation:
            `O PHQ-4 funciona como um "radar ultrarrápido" com duas partes: Ansiedade (${anxSub?.score ?? 0}/6) e Depressão (${depSub?.score ?? 0}/6), somando ${totalScore}/12 (${bandLabel}). ${
              anxPos || depPos
                ? `A subescala de ${[anxPos ? 'Ansiedade (GAD-2 ≥ 3)' : '', depPos ? 'Depressão (PHQ-2 ≥ 3)' : ''].filter(Boolean).join(' e ')} atingiu o sinal de atenção; isso não é diagnóstico, mas orienta aplicar imediatamente a versão completa (GAD-7 e/ou PHQ-9) para entender o quadro com precisão.`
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
            `O GAD-7 (Spitzer, Kroenke, Williams & Löwe, 2006) rastreia sintomas de ansiedade generalizada nas últimas duas semanas (0–21). Cortando em 5 (leve), 10 (moderado, com sensibilidade de 89% e especificidade de 82% para TAG) e 15 (grave).`,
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
              ? 'Corte ≥ 10 também possui boa sensibilidade para Transtorno de Pânico, Fobia Social e TEPT, exigindo investigar diagnóstico diferencial em entrevista.'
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
            'REGRA CLÍNICA ESSENCIAL: Escore elevado no PHQ-15 NÃO significa "sintoma imaginário", e sim que exige investigação médica cuidadosa para descartar condições orgânicas antes de atribuir origem puramente funcional/psicossomática.',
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
                ? 'Por atingir ou superar o corte clássico de 16 pontos, seus relatos apontam presença relevante de tristeza, cansaço, esforço aumentado ou queda no afeto positivo na semana recente, justificando avaliação clínica complementar.'
                : 'Você ficou abaixo do corte clássico de 16 pontos, indicando que, na última semana, sentimentos positivos (esperança, prazer, valor pessoal) se mantiveram preservados em relação aos sintomas de tristeza ou cansaço.'
            }`,
          strengths: [
            'Diferencia claramente o aumento de afeto negativo (tristeza/esforço) da perda de afeto positivo (itens invertidos 4, 8, 12 e 16).',
          ],
          attentionPoints: [
            totalScore >= 16
              ? 'Na CES-D, o corte ≥ 16 é sensível para triagem comunitária e pode capturar tanto quadros depressivos quanto reações agudas de estresse na semana; confirmar duração mínima de 2 semanas em consulta.'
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
                ? 'A faixa de 5 a 12 pontos corresponde a sofrimento emocional moderado no último mês (segundo norma complementar de Prochaska et al.); vale conversar em consulta preventiva sobre rotina, sono e estresse.'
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
                ? 'Na GDS-15, pontuações a partir de 6 pontos (especialmente ≥ 11) indicam sinais importantes de tristeza, perda de interesse, sensação de inutilidade ou isolamento que merecem atenção médica e psicológica especializada, sempre avaliando também medicações e condições clínicas gerais.'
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
            ? 'Como você respondeu "Não" à pergunta inicial sobre exposição prévia a evento traumático grave (critério de porta de entrada do PC-PTSD-5), o escore oficial de triagem é 0/5, resultado negativo para rastreamento de TEPT neste protocolo.'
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
                ? 'Com 4 ou mais respostas na área de atenção clínica nos últimos 6 meses, a triagem é considerada POSITIVA. Isso não confirma TDAH sozinho, pois ansiedade, privação de sono e estresse também causam desatenção, mas recomenda fortemente investigação clínica com histórico desde a infância (antes dos 12 anos).'
                : 'Com menos de 4 itens na faixa crítica da OMS, a triagem foi negativa para o padrão típico de TDAH adulto. Ainda assim, dificuldades pontuais de foco ou procrastinação (itens 1–4) podem refletir sobrecarga ou falta de descanso e merecem olhar prático.'
            }`,
          strengths: [
            'Respeita os pesos diferenciais oficiais da OMS entre desatenção/planejamento (itens 1–4) e inquietação motora (itens 5–6).',
          ],
          attentionPoints: [
            'REGRA DIAGNÓSTICA INDISPENSÁVEL: TDAH exige comprovação de início dos sintomas na infância (< 12 anos), presença em múltiplos ambientes e exclusão de transtornos do sono, humor ou ansiedade; a ASRS-6 nunca fecha diagnóstico sozinha.',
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

      case 'inst:cbi:v1': {
        const pess = scoring.dimensions.find((d) => d.dimensionId === 'cbi-pessoal')!;
        const trab = scoring.dimensions.find((d) => d.dimensionId === 'cbi-trabalho')!;
        const cli = scoring.dimensions.find((d) => d.dimensionId === 'cbi-clientes')!;
        const elevated = scoring.dimensions.filter((d) => d.score >= 50);
        return {
          whatItMeans:
            `O Copenhagen Burnout Inventory (Kristensen et al., 2005) separa o esgotamento em três médias de 0 a 100: Burnout Pessoal (${pess.score}/100), Burnout no Trabalho (${trab.score}/100) e Burnout na Relação com Pessoas/Clientes (${cli.score}/100). O corte clínico padrão é ≥ 50 pontos.`,
          respondentExplanation:
            `Suas médias no CBI ficaram em ${pess.score}/100 no eixo Pessoal, ${trab.score}/100 no Trabalho e ${cli.score}/100 na Relação com Pessoas/Clientes. ${
              elevated.length > 0
                ? `Os eixos ${elevated.map((e) => e.shortName).join(' e ')} atingiram ou ultrapassaram o limiar de atenção (50 pontos), mostrando exatamente se o esgotamento é geral, ligado à carga de trabalho ou ao desgaste no contato humano.`
                : 'Todas as três dimensões ficaram abaixo de 50 pontos, indicando boa preservação de energia física, emocional e ocupacional.'
            }`,
          strengths:
            elevated.length === 0
              ? ['Reserva energética preservada tanto na vida pessoal quanto nas demandas de trabalho e atendimento.']
              : ['Diferenciar a fonte exata do esgotamento (pessoal vs. trabalho vs. pessoas) direciona ajustes precisos de carga e suporte clínico.'],
          attentionPoints:
            elevated.length > 0
              ? elevated.map((e) => `${e.shortName} em ${e.score}/100 (${e.bandLabel}): requer revisão clínica/ocupacional e limites de descanso.`)
              : ['Nenhuma dimensão atingiu o limiar de burnout moderado (≥ 50).'],
          practicalPersonal:
            pess.score >= 50
              ? 'Sensação frequente de exaustão física e mental que persiste mesmo fora do expediente.'
              : 'Boa recuperação energética nos momentos de descanso e convívio fora do trabalho.',
          practicalWork:
            trab.score >= 50 || cli.score >= 50
              ? 'Cansaço acentuado logo ao iniciar o dia de trabalho ou frustração recorrente no contato direto com pessoas.'
              : 'Carga de trabalho e atendimento humano dentro de faixa sustentável.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Em médias ≥ 50, revisar redistribuição de demandas, pausas reais de desconexão e acompanhamento médico/psicológico.',
          ],
        };
      }

      case 'inst:whoqol_bref:v1': {
        const main4 = scoring.dimensions.filter((d) => d.dimensionId !== 'whoqol-geral');
        const sorted = [...main4].sort((a, b) => a.score - b.score);
        const lowest = sorted[0];
        const highest = sorted[sorted.length - 1];
        return {
          whatItMeans:
            `O WHOQOL-BREF (OMS / Fleck et al., UFRGS) converte os domínios de Qualidade de Vida para escala oficial de 0 a 100 (quanto maior, melhor): Físico, Psicológico, Relações Sociais e Meio Ambiente, além da percepção geral.`,
          respondentExplanation:
            `Sua média geral nos 4 domínios principais foi ${totalScore}/100, com maior pontuação em ${highest?.shortName} (${highest?.score}/100) e menor pontuação em ${lowest?.shortName} (${lowest?.score}/100). Essa leitura multidisciplinar mostra com precisão onde sua qualidade de vida está bem sustentada e qual pilar merece cuidado prioritário.`,
          strengths: [
            `Pilar mais preservado nas últimas 2 semanas: ${highest?.name} (${highest?.score}/100).`,
          ],
          attentionPoints: [
            (lowest?.score ?? 100) < 45
              ? `Domínio ${lowest?.shortName} abaixo de 45 pontos (${lowest?.score}/100): indica comprometimento funcional relevante que pede intervenção clínica ou social focada.`
              : `Menor índice relativo em ${lowest?.shortName} (${lowest?.score}/100): foco natural para elevar o bem-estar global.`,
          ],
          practicalPersonal: `Reflete de forma integrada sono, dor, energia cotidiana, autoestima, segurança de moradia e lazer nas últimas 2 semanas.`,
          practicalWork: `Domínios físico (${scoring.dimensions.find((d) => d.dimensionId === 'whoqol-fisico')?.score ?? 0}/100) e psicológico (${scoring.dimensions.find((d) => d.dimensionId === 'whoqol-psicologico')?.score ?? 0}/100) sustentam diretamente resistência e clareza no dia a dia.`,
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Direcionar ações interdisciplinares (sono, saúde física, rede social ou suporte clínico) prioritariamente ao domínio de menor nota.',
          ],
        };
      }

      case 'inst:comet_ansiedade_estado:v1':
        return {
          whatItMeans:
            `A escala COMET Ansiedade Momentânea (12–48) mede o grau transitório de tensão física, apreensão e agitação mental presente neste exato momento, diferenciando estado imediato de ansiedade basal crônica.`,
          respondentExplanation:
            `Seu resultado no momento atual foi ${totalScore}/48 (${bandLabel}). ${
              totalScore >= 35
                ? 'Há ativação ansiosa elevada neste exato instante, indicando aperto físico ou aceleração mental que pede acolhimento calmo antes de decisões exigentes.'
                : totalScore >= 23
                ? 'Aparece apreensão situacional moderada neste momento, comum diante de avaliações, expectativas ou pressa recente.'
                : 'Predomina calma situacional preservada neste momento, com boa estabilidade física e mental.'
            }`,
          strengths: totalScore <= 22 ? ['Serenidade emocional preservada no instante atual, favorecendo raciocínio claro.'] : ['Mapear o estado momentâneo evita confundir estresse passageiro da sessão com traço permanente.'],
          attentionPoints: [totalScore >= 35 ? 'Compare com GAD-7/DASS-21 e acolha desconfortos imediatos antes de continuar avaliações longas.' : 'Sempre interpretar em comparação com o padrão habitual das últimas duas semanas.'],
          practicalPersonal: totalScore >= 23 ? 'Sensação imediata de inquietação corporal ou pressa mental neste instante.' : 'Sensação atual de tranquilidade e controle emocional.',
          practicalWork: totalScore >= 23 ? 'Tensão do momento pode reduzir paciência e clareza para tarefas imediatas.' : 'Estado emocional favorável para foco e diálogo.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Aplicar pausas respiratórias curtas e comparar com instrumentos de janela de 7 a 14 dias.',
          ],
        };

      case 'inst:comet_alimentacao_sono:v1': {
        const ali = scoring.dimensions.find((d) => d.dimensionId === 'corpo-alimentacao')!;
        const son = scoring.dimensions.find((d) => d.dimensionId === 'corpo-sono')!;
        return {
          whatItMeans:
            `O protocolo COMET Corpo & Sono (16 itens) rastreia nas últimas 4 semanas sinais de rigidez, culpa alimentar ou desconforto com imagem corporal (${ali.score}/32) junto à qualidade e reparação do sono (${son.score}/32).`,
          respondentExplanation:
            `Nas últimas 4 semanas, você pontuou ${ali.score}/32 em Alimentação & Imagem Corporal (${ali.bandLabel}) e ${son.score}/32 em Qualidade do Sono (${son.bandLabel}). ${
              ali.score >= 11 || son.score >= 11
                ? 'A pontuação elevada aponta áreas concretas de sofrimento ou desregulação fisiológica que merecem escuta clínica, nutricional e médica integrada.'
                : 'Ambos os eixos mantiveram-se em faixa preservada, com relação regular com refeições e descanso reparador.'
            }`,
          strengths: [
            ali.score <= 10 && son.score <= 10
              ? 'Equilíbrio preservado entre alimentação regular, relação tranquila com o corpo e descanso noturno.'
              : 'Separa claramente se o peso clínico está na relação com comida/corpo, na privação de sono ou em ambos.',
          ],
          attentionPoints: [
            ali.score >= 21 ? 'Alimentação & Corpo ≥ 21: encaminhamento interdisciplinar prioritário (psicologia, nutrição e medicina).' : 'Alimentação dentro de limites sem sobrecarga severa.',
            son.score >= 21 ? 'Sono ≥ 21: investigar higiene do sono, apneia, ansiedade ou ritmo circadiano em consulta.' : 'Observar regularidade de horários de dormir e exposição a telas à noite.',
          ],
          practicalPersonal: `Reflete diretamente o quanto descanso noturno e relação com refeições estão apoiando ou drenando sua energia diária.`,
          practicalWork: `Privação de sono (${son.score}/32) afeta diretamente memória, irritabilidade e tomada de decisão no expediente.`,
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Integrar orientação de higiene do sono e acompanhamento nutricional/psicológico quando qualquer eixo atingir ≥ 11 pontos.',
          ],
        };
      }

      case 'inst:comet_comunicacao_social:v1': {
        const lei = scoring.dimensions.find((d) => d.dimensionId === 'com-leitura')!;
        const fle = scoring.dimensions.find((d) => d.dimensionId === 'com-flexibilidade')!;
        return {
          whatItMeans:
            `O módulo COMET Comunicação & Flexibilidade Social (12 itens) avalia esforço consciente para decifrar pistas sociais e desgaste após interações (${lei.score}/30) além da necessidade de previsibilidade e hiperfoco (${fle.score}/30).`,
          respondentExplanation:
            `Você marcou ${lei.score}/30 em Esforço de Leitura Social (${lei.bandLabel}) e ${fle.score}/30 em Rotina & Hiperfoco (${fle.bandLabel}). ${
              lei.score >= 23 || fle.score >= 23
                ? 'Pontuações altas indicam desgaste perceptível para "traduzir" entrelinhas sociais ou desconforto forte diante de mudanças inesperadas, orientando o profissional a aprofundar anamnese desenvolvimental.'
                : 'Os dois eixos permaneceram em faixa espontânea ou moderada, sem sobrecarga severa de camuflagem social ou rigidez.'
            }`,
          strengths: [
            fle.score >= 15 ? 'Capacidade de concentração profunda em regras, detalhes e interesses específicos.' : 'Boa flexibilidade comunicacional e adaptação a mudanças cotidianas.',
          ],
          attentionPoints: [
            'Este módulo é auxiliar de triagem e NÃO estabelece diagnóstico de TEA, fobia social ou qualquer condição clínica isolada.',
          ],
          practicalPersonal: lei.score >= 23 ? 'Sensação de cansaço intenso após encontros sociais informais por monitorar cada reação.' : 'Troca social funcional com menor desgaste após conversas.',
          practicalWork: fle.score >= 23 ? 'Prefere combinados literais, instruções objetivas e poucas mudanças repentinas de última hora.' : 'Lida com instruções abertas e ajustes de agenda sem travamento.',
          howToDevelop: [
            methodologyReference.clinicalAction,
            'Se ≥ 23 em qualquer eixo, explorar histórico desde a infância e necessidades de comunicação clara em ambiente clínico.',
          ],
        };
      }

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
                : 'Na Zona I (0–7), seu consumo global está na faixa de baixo risco segundo a OMS, mantendo sempre atenção a episódios isolados de excesso (binge) ou combinações com direção e medicações.'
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
            'Seguir sempre a conduta por zona da OMS: Educação (I), Aconselhamento Simples/Intervenção Breve (II), Acompanhamento Continuado (III) ou Encaminhamento Especializado (IV).',
          ],
        };
      }
    }
  };

  const spec = buildSingleScreenerNarrative();

  const plainConciseSummary = (() => {
    switch (instrument.id) {
      case 'inst:phq9:v1':
        return `Sua pontuação no PHQ-9 foi ${totalScore} de 27 (${bandLabel}). ${totalScore >= 10 ? 'Esse resultado ultrapassa o sinal de atenção (10 pontos) e indica desânimo, cansaço ou alterações de sono/apetite frequentes nas últimas duas semanas, merecendo conversa com médico ou psicólogo.' : totalScore >= 5 ? 'Aparecem sinais leves de cansaço ou queda de humor nas últimas duas semanas; vale cuidar do sono e observar se o quadro melhora.' : 'Nas últimas duas semanas, os sinais depressivos ficaram em nível mínimo e sem alerta de risco.'}`;
      case 'inst:phq4:v1': {
        const a = scoring.dimensions.find((d) => d.dimensionId === 'anxiety' || d.dimensionId === 'phq4-anxiety')?.score ?? 0;
        const dep = scoring.dimensions.find((d) => d.dimensionId === 'depression' || d.dimensionId === 'phq4-depression')?.score ?? 0;
        return `Neste rastreio rápido das últimas duas semanas, você marcou ${a}/6 em Ansiedade e ${dep}/6 em Depressão (total ${totalScore}/12). ${a >= 3 || dep >= 3 ? 'Como uma ou ambas as partes atingiram 3 pontos ou mais, vale aplicar as escalas completas (GAD-7 ou PHQ-9) com um profissional.' : 'Ambas as áreas ficaram abaixo do sinal de alerta (3 pontos), mostrando boa estabilidade emocional recente.'}`;
      }
      case 'inst:gad7:v1':
        return `Sua pontuação no GAD-7 foi ${totalScore} de 21 (${bandLabel}). ${totalScore >= 10 ? 'Indica preocupação difícil de controlar, nervosismo ou tensão física frequentes nas últimas duas semanas, justificando avaliação clínica.' : totalScore >= 5 ? 'Mostra ansiedade em grau leve nas últimas duas semanas; acompanhar gatilhos de estresse e descanso ajuda a manter o equilíbrio.' : 'Mostra nível mínimo de preocupação ou tensão ansiosa nas últimas duas semanas.'}`;
      case 'inst:phq15:v1':
        return `No PHQ-15, você somou ${totalScore} de 30 pontos (${bandLabel}) nas últimas 4 semanas. ${totalScore >= 10 ? 'Esse valor aponta acúmulo frequente de sintomas físicos como dores, cansaço ou alterações digestivas e pede avaliação médica integrada ao acompanhamento emocional.' : 'Indica baixa frequência de desconfortos físicos persistentes no último mês.'}`;
      case 'inst:cesd:v1':
        return `Na escala CES-D da última semana, sua pontuação foi ${totalScore} de 60 (${bandLabel}). ${totalScore >= 16 ? 'Ao atingir 16 pontos ou mais, o teste aponta aumento de tristeza, esforço ou perda de bem-estar recente, recomendando conversa clínica.' : 'Ficou abaixo do corte de 16 pontos, indicando que o ânimo e os sentimentos positivos se mantiveram preservados na semana.'}`;
      case 'inst:k10:v1':
        return `Sua pontuação na K10 foi ${totalScore} de 50 (${bandLabel}) nos últimos 30 dias. ${totalScore >= 25 ? 'O resultado aponta desgaste emocional moderado a alto no último mês, recomendando apoio psicológico ou médico.' : totalScore >= 20 ? 'Indica desgaste emocional leve no último mês, funcionando como alerta preventivo para rever sobrecarga e sono.' : 'Mostra baixo desgaste emocional e bom equilíbrio no último mês.'}`;
      case 'inst:k6:v1':
        return `Sua pontuação na K6 foi ${totalScore} de 24 (${bandLabel}) nos últimos 30 dias. ${totalScore >= 13 ? 'Igual ou acima de 13 indica sofrimento emocional grave no último mês, recomendando fortemente avaliação psicológica ou médica.' : totalScore >= 5 ? 'Entre 5 e 12 pontos aponta desgaste emocional moderado no último mês, valendo observar cansaço, sono e buscar conversa clínica preventiva.' : 'Entre 0 e 4 pontos indica baixo nível de estresse emocional e boa estabilidade nos últimos 30 dias.'}`;
      case 'inst:gds15:v1':
        return `Sua pontuação na GDS-15 foi ${totalScore} de 15 (${bandLabel}). ${totalScore >= 6 ? 'A partir de 6 pontos há sinais de desânimo, isolamento ou perda de interesse que merecem cuidado médico e psicológico especializado.' : 'Resultado dentro da faixa normal, mostrando satisfação preservada com a vida e boa disposição afetiva.'}`;
      case 'inst:pc_ptsd_5:v1': {
        const exposed = (answers?.['pc-ptsd-5-trauma'] ?? 0) === 1;
        return !exposed
          ? 'Você respondeu não à pergunta inicial sobre vivência de evento traumático grave, encerrando o rastreio com resultado negativo (0/5) e sem sinais pós-traumáticos ativos neste protocolo.'
          : `Diante de uma experiência difícil prévia, você marcou ${totalScore} de 5 reações pós-traumáticas no último mês (${bandLabel}). ${totalScore >= 3 ? 'Por atingir 3 ou mais pontos, recomenda-se aprofundar com o questionário completo (PCL-5) e avaliação especializada.' : 'Ficou abaixo do limiar de atenção (3 pontos), sem concentração elevada de sintomas recentes.'}`;
      }
      case 'inst:asrs6:v1':
        return `No rastreio ASRS-6 dos últimos 6 meses, ${totalScore} de 6 itens ficaram na zona de atenção da OMS (${bandLabel}). ${totalScore >= 4 ? 'Com 4 ou mais itens marcados, há sinais compatíveis com desatenção, adiamento de tarefas ou inquietação motora de TDAH adulto, exigindo avaliação clínica do histórico desde a infância.' : 'Com menos de 4 itens na zona crítica, o resultado não sugere padrão típico de TDAH adulto no momento.'}`;
      case 'inst:audit:v1':
        return `No AUDIT dos últimos 12 meses, sua pontuação foi ${totalScore} de 40 (${bandLabel}). ${totalScore >= 16 ? 'Indica consumo com risco alto ou sinais de dependência, recomendando apoio médico e orientação especializada.' : totalScore >= 8 ? 'Mostra uso de álcool em faixa de atenção que se beneficia de redução de doses e revisão de hábitos.' : 'Seu padrão atual está na faixa de baixo risco segundo os critérios da Organização Mundial da Saúde.'}`;
      case 'inst:cbi:v1': {
        const pess = scoring.dimensions.find((d) => d.dimensionId === 'cbi-pessoal')?.score ?? 0;
        const trab = scoring.dimensions.find((d) => d.dimensionId === 'cbi-trabalho')?.score ?? 0;
        const cli = scoring.dimensions.find((d) => d.dimensionId === 'cbi-clientes')?.score ?? 0;
        return `No Inventário de Burnout CBI (0 a 100), suas médias foram ${pess} em Desgaste Pessoal, ${trab} no Trabalho e ${cli} na Relação com Pessoas. ${Math.max(pess, trab, cli) >= 50 ? 'Como pelo menos um eixo atingiu 50 pontos ou mais, há sinais relevantes de esgotamento nessa frente específica, pedindo revisão de carga, pausas e suporte profissional.' : 'Todas as médias ficaram abaixo de 50 pontos, indicando boa preservação de energia física e emocional.'}`;
      }
      case 'inst:whoqol_bref:v1': {
        const main4 = scoring.dimensions.filter((d) => d.dimensionId !== 'whoqol-geral');
        const sortedW = [...main4].sort((a, b) => a.score - b.score);
        const lowW = sortedW[0];
        const highW = sortedW[sortedW.length - 1];
        return `Sua média nos 4 domínios principais do WHOQOL-BREF foi ${totalScore}/100 nas últimas duas semanas, com maior satisfação em ${highW?.shortName ?? 'Físico'} (${highW?.score ?? totalScore}/100) e menor pontuação em ${lowW?.shortName ?? 'Ambiente'} (${lowW?.score ?? totalScore}/100). Na prática, isso indica onde sua saúde, bem-estar emocional, vínculos e rotina material dão suporte ou pedem reforço prioritário.`;
      }
      case 'inst:comet_ansiedade_estado:v1':
        return `Neste momento exato, seu nível de ansiedade situacional marcou ${totalScore} de 48 pontos (${bandLabel}). ${totalScore >= 35 ? 'Há sinais fortes de tensão corporal ou aceleração mental agora que pedem pausa respiratória e acolhimento antes de decisões exigentes.' : totalScore >= 23 ? 'Mostra apreensão moderada ligada à situação atual, comum antes de conversas ou tarefas novas.' : 'Mostra boa calma e estabilidade física e emocional neste instante.'}`;
      case 'inst:comet_alimentacao_sono:v1': {
        const ali = scoring.dimensions.find((d) => d.dimensionId === 'corpo-alimentacao')?.score ?? 0;
        const son = scoring.dimensions.find((d) => d.dimensionId === 'corpo-sono')?.score ?? 0;
        return `Nas últimas 4 semanas, seu rastreio marcou ${ali}/32 em Alimentação & Corpo (${scoring.dimensions[0]?.bandLabel ?? ''}) e ${son}/32 em Qualidade do Sono (${scoring.dimensions[1]?.bandLabel ?? ''}). ${ali >= 11 || son >= 11 ? 'Escores a partir de 11 apontam desconforto com comida/imagem corporal ou sono pouco reparador, merecendo atenção médica, nutricional ou psicológica.' : 'Ambos os pilares mantiveram-se preservados, sustentando boa energia cotidiana.'}`;
      }
      case 'inst:comet_comunicacao_social:v1': {
        const lei = scoring.dimensions.find((d) => d.dimensionId === 'com-leitura')?.score ?? 0;
        const fle = scoring.dimensions.find((d) => d.dimensionId === 'com-flexibilidade')?.score ?? 0;
        return `No rastreio de Comunicação & Flexibilidade Social, você marcou ${lei}/30 em Esforço de Leitura Social e ${fle}/30 em Previsibilidade de Rotina. ${lei >= 23 || fle >= 23 ? 'Escores a partir de 23 indicam cansaço significativo para decifrar regras sociais implícitas ou incômodo forte com mudanças bruscas, valendo explorar em consulta.' : 'Os padrões mantiveram-se dentro da faixa espontânea ou moderada no dia a dia.'}`;
      }
      default:
        return `Resultado ${instrument.code}: ${scoreDisplay} (${bandLabel}). Medida padronizada de rastreamento para apoiar a leitura clínica, sem substituir avaliação presencial.`;
    }
  })();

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
      (d) => `${d.name}: ${d.score}/${d.maxScore}${d.bandLabel ? ` · ${d.bandLabel}` : ''}`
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
    finalSummary: plainConciseSummary,
    sentinelAlerts: scoring.sentinelAlerts,
    professionalDisclaimer,
    referralNote: instrument.referralGuidance,
    methodologyFooter: footer,
  };
}
