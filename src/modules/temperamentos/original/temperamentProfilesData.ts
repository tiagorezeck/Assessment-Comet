export type TemperamentKey = 'sanguineo' | 'colerico' | 'melancolico' | 'fleumatico';

export interface TemperamentInfo {
  name: string;
  element: string;
  elementIcon: string;
  eixoTemperatura: string;
  eixoUmidade: string;
  reacao: string;
  color: string;
  gradient: string;
  barColor: string;
  imageSrc: string;
  fraseDeEfeito: string;
  forcas: string[];
  desafios: string[];
  dicas: Array<{ num: string; text: string }>;
  comunicacao: string;
  conselhoCasal: string;
  carreiras: string[];
}

export const TEMPERAMENTS_BASE: Record<TemperamentKey, TemperamentInfo> = {
  sanguineo: {
    name: 'Sanguíneo',
    element: 'Ar',
    elementIcon: '💨',
    eixoTemperatura: 'Quente (Ativo)',
    eixoUmidade: 'Úmido (Conectado)',
    reacao: 'Reação Rápida e Intensa',
    color: '#38BDF8',
    gradient: 'from-sky-400 to-blue-600',
    barColor: '#0ea5e9',
    imageSrc: '/assets/aistudio/image_166ef2a0.png',
    fraseDeEfeito: '"A vida é uma festa para ser compartilhada com conexões humanas alegres e autênticas."',
    forcas: [
      'Comunicativo e altamente persuasivo',
      'Otimista, alegre e entusiasmado',
      'Empático e sociável por natureza',
      'Versátil e adaptável a novos cenários',
      'Capaz de perdoar e esquecer ressentimentos rapidamente',
    ],
    desafios: [
      'Dificuldade com rotina e disciplina de longo prazo',
      'Dificuldade de concentração e tendência à dispersão',
      'Impulsividade em decisões emocionais',
      'Pode exagerar ou focar no superficial',
      'Dificuldade para concluir projetos iniciados',
    ],
    dicas: [
      { num: '01.', text: 'Crie listas curtas de tarefas diárias e termine antes de iniciar algo novo.' },
      { num: '02.', text: 'Pratique momentos de silêncio e reflexão antes de agir ou responder.' },
      { num: '03.', text: 'Desenvolva sistemas de organização para compromissos e finanças.' },
    ],
    comunicacao: 'Expressivo, gestual, caloroso, bem-humorado e envolvente. Gosta de contar histórias e conectar pessoas.',
    conselhoCasal: 'Pessoas com o temperamento dos Sanguíneos precisam de novidade e apreciação constante. Para evoluir, devem cultivar a escuta ativa sem interromper.',
    carreiras: [
      'Vendas e Comunicação Social',
      'Relações Públicas e Eventos',
      'Artes, Atuação e Apresentações',
      'Recrutamento e Gestão de Pessoas',
      'Educação e Treinamentos Motivacionais',
    ],
  },
  colerico: {
    name: 'Colérico',
    element: 'Fogo',
    elementIcon: '🔥',
    eixoTemperatura: 'Quente (Ativo)',
    eixoUmidade: 'Seco (Focado)',
    reacao: 'Reação Rápida e Sustentada',
    color: '#F97316',
    gradient: 'from-orange-500 to-red-600',
    barColor: '#f97316',
    imageSrc: '/assets/aistudio/image_c8f1741a.png',
    fraseDeEfeito: '"O sucesso não é um acidente, é o resultado direto de determinação implacável e coragem para liderar."',
    forcas: [
      'Liderança natural, audácia e firmeza sob pressão',
      'Foco obstinado em metas, eficiência e superação',
      'Decisivo, corajoso e proativo diante de obstáculos',
      'Alta capacidade de mobilizar recursos e pessoas para ação imediata',
      'Visão estratégica pragmática e forte senso de independência',
    ],
    desafios: [
      'Impaciência com ritmos lentos ou detalhismos alheios',
      'Tendência a ser excessivamente dominador ou brusco',
      'Dificuldade para demonstrar vulnerabilidade e sentimentos',
      'Risco de esgotamento e sobrecarga por competitividade excessiva',
      'Pouca escuta empática diante de sentimentos de parceiros ou subordinados',
    ],
    dicas: [
      { num: '01.', text: 'Aprenda a delegar processos com autonomia sem microgerenciar.' },
      { num: '02.', text: 'Dedique pausas conscientes para respirar antes de emitir correções.' },
      { num: '03.', text: 'Valorize os laços relacionais tanto quanto as metas alcançadas.' },
    ],
    comunicacao: 'Direto, objetivo, incisivo e firme. Vai direto ao ponto com foco em soluções práticas.',
    conselhoCasal: 'Coléricos precisam exercitar a paciência e a ternura. Lembre-se que seu parceiro não é um subordinado ou adversário.',
    carreiras: [
      'Direção Executiva e Liderança Empresarial',
      'Gestão de Crises e Turnaround',
      'Negociações Estratégicas de Alto Nível',
      'Operações Industriais e Logística Tática',
      'Empreendedorismo e Inovação Acelerada',
    ],
  },
  melancolico: {
    name: 'Melancólico',
    element: 'Terra',
    elementIcon: '⛰️',
    eixoTemperatura: 'Frio (Reflexivo)',
    eixoUmidade: 'Seco (Focado)',
    reacao: 'Reação Lenta e Profunda',
    color: '#A855F7',
    gradient: 'from-purple-500 to-indigo-600',
    barColor: '#a855f7',
    imageSrc: '/assets/aistudio/image_f6cfccb3.png',
    fraseDeEfeito: '"A verdadeira grandeza reside na busca da verdade, na profundidade do pensamento e na perfeição dos detalhes."',
    forcas: [
      'Capacidade analítica excepcional e profundidade intelectual',
      'Perfeccionismo, alto padrão estético e busca rigorosa de excelência',
      'Lealdade inabalável, comprometimento e confiabilidade',
      'Planejamento minucioso e capacidade de prever falhas ocultas',
      'Sensibilidade artística, filosófica e empática sofisticada',
    ],
    desafios: [
      'Tendência ao pessimismo e autocrítica severa e paralisante',
      'Procrastinação por medo de imperfeição nos resultados',
      'Dificuldade para esquecer mágoas ou críticas passadas',
      'Isolamento e fechamento quando contrariado ou estressado',
      'Rigidez e desconforto elevado diante de imprevistos',
    ],
    dicas: [
      { num: '01.', text: 'Adote o lema "feito é melhor que perfeito" para entregas rápidas.' },
      { num: '02.', text: 'Pratique exercícios físicos para cortar o ciclo de ruminação mental.' },
      { num: '03.', text: 'Foque diariamente em registrar 3 coisas que funcionaram bem.' },
    ],
    comunicacao: 'Preciso, cauteloso, bem fundamentado e ponderado. Prefere dados sólidos e profundidade de argumentos.',
    conselhoCasal: 'Melancólicos precisam expressar seus anseios abertamente antes que virem ressentimento. Aceite a imperfeição natural do parceiro.',
    carreiras: [
      'Engenharia, TI e Arquitetura de Sistemas',
      'Pesquisa Científica e Análise de Dados Complexos',
      'Medicina Diagnóstica e Cirurgia Especializada',
      'Controladoria, Finanças e Auditoria Estratégica',
      'Design, Artes Plásticas e Criação Conceitual',
    ],
  },
  fleumatico: {
    name: 'Fleumático',
    element: 'Água',
    elementIcon: '🌊',
    eixoTemperatura: 'Frio (Reflexivo)',
    eixoUmidade: 'Úmido (Conectado)',
    reacao: 'Reação Lenta e Suave',
    color: '#14B8A6',
    gradient: 'from-teal-400 to-emerald-600',
    barColor: '#14b8a6',
    imageSrc: '/assets/aistudio/image_2e5fe494.png',
    fraseDeEfeito: '"A paz interior e a serenidade são a maior fortaleza diante de qualquer tempestade no mundo."',
    forcas: [
      'Equilíbrio emocional, serenidade e controle incomparável sob pressão',
      'Capacidade conciliadora e habilidade ímpar de pacificar tensões',
      'Confiabilidade, lealdade e constância nas rotinas e relações',
      'Excelente ouvinte, paciente e observador ponderado',
      'Organização tranquila e senso de justiça natural',
    ],
    desafios: [
      'Acomodação, lentidão para agir e resistência passiva a mudanças',
      'Dificuldade extrema para dizer "não" ou confrontar injustiças',
      'Hesitação prolongada diante de decisões urgentes e críticas',
      'Tendência a engolir incômodos para evitar qualquer atrito',
      'Pouco dinamismo para iniciar projetos ou disputar espaço',
    ],
    dicas: [
      { num: '01.', text: 'Estabeleça prazos firmes e peça que alguém cobre seu avanço.' },
      { num: '02.', text: 'Manifeste sua opinião logo no início de debates e reuniões.' },
      { num: '03.', text: 'Pratique atividades dinâmicas para elevar sua energia vital.' },
    ],
    comunicacao: 'Calmo, afável, diplomático e paciente. Ouve com respeito genuíno e procura evitar polarizações.',
    conselhoCasal: 'Fleumáticos precisam tomar iniciativa romântica e expressar sentimentos, evitando que o relacionamento caia em silêncio ou comodismo.',
    carreiras: [
      'Mediação de Conflitos, Arbitragem e Diplomacia',
      'Gestão de Pessoas, Psicologia Clínica e Aconselhamento',
      'Atendimento Estratégico e Sucesso do Cliente (CS)',
      'Administração Pública, Governança e Compliance',
      'Educação, Saúde Coletiva e Enfermagem',
    ],
  },
};

export interface BlendProfile {
  title: string;
  subtitle: string;
  description: string;
  superpower: string;
  attentionPoint: string;
  imageSrc?: string;
}

export const BLEND_PROFILES: Record<string, BlendProfile> = {
  'sanguineo-colerico': {
    title: 'Sanguíneo-Colérico',
    subtitle: 'O Entusiasta Líder',
    description:
      'Combina o carisma e extroversão do Sanguíneo com a garra de execução e liderança do Colérico. É uma personalidade magnética, altamente motivadora e capaz de tirar grandes ideias do papel com velocidade.',
    superpower: 'Inspirar multidões e liderar projetos de alto impacto com energia contagiante.',
    attentionPoint: 'Cuidado com o risco de impulsividade acelerada e falta de escuta paciente.',
    imageSrc: '/assets/aistudio/image_b832f8c5.png',
  },
  'sanguineo-melancolico': {
    title: 'Sanguíneo-Melancólico',
    subtitle: 'O Criador Sensível',
    description:
      'Harmoniza a espontaneidade calorosa do Sanguíneo com a profundidade e perfeccionismo do Melancólico. Artístico, empático e detalhista naquilo que verdadeiramente ama.',
    superpower: 'Transformar ideias complexas em projetos visualmente encantadores e relacionais.',
    attentionPoint: 'Oscilações bruscas entre euforia comunicativa e recolhimento introspectivo.',
    imageSrc: '/assets/aistudio/image_f6cfccb3.png',
  },
  'sanguineo-fleumatico': {
    title: 'Sanguíneo-Fleumático',
    subtitle: 'O Pacificador Alegre',
    description:
      'Une o calor humano e a simpatia do Sanguíneo à serenidade e lealdade do Fleumático. Conquista a todos pela gentileza, excelente senso de humor e postura acolhedora.',
    superpower: 'Construir harmonia em grupos divididos e fazer todos se sentirem seguros e felizes.',
    attentionPoint: 'Evitar adiar decisões difíceis para não desagradar as pessoas queridas.',
    imageSrc: '/assets/aistudio/image_6cad588d.png',
  },
  'colerico-sanguineo': {
    title: 'Colérico-Sanguíneo',
    subtitle: 'O Realizador Carismático',
    description:
      'Força de realização pura aliada a grande persuasão. Não apenas traça metas ambiciosas como consegue contagiar o time inteiro para atingi-las no tempo recorde.',
    superpower: 'Mobilizar recursos em tempo mínimo e superar qualquer barreira com otimismo voraz.',
    attentionPoint: 'Dificuldade em desacelerar e ouvir quando os liderados sinalizam cansaço.',
    imageSrc: '/assets/aistudio/image_1a43bd82.png',
  },
  'colerico-melancolico': {
    title: 'Colérico-Melancólico',
    subtitle: 'O Estrategista Determinado',
    description:
      'A fusão da obstinação executiva do Colérico com o rigor analítico do Melancólico. Exigente, preciso e implacável em relação a qualidade e cumprimento de prazos.',
    superpower: 'Desenhar estratégias blindadas e executá-las com precisão cirúrgica.',
    attentionPoint: 'Perfeccionismo punitivo consigo mesmo e com as pessoas ao redor.',
    imageSrc: '/assets/aistudio/image_3bc075f2.png',
  },
  'colerico-fleumatico': {
    title: 'Colérico-Fleumático',
    subtitle: 'O Comandante Estável',
    description:
      'Liderança ponderada e resiliente. Age com firmeza quando necessário, mas mantém postura equilibrada e calma mesmo sob forte tempestade.',
    superpower: 'Manter o rumo firme em crises sem perder a cabeça ou a serenidade.',
    attentionPoint: 'Pode se tornar distante ou fechado quando pressionado além do limite.',
    imageSrc: '/assets/aistudio/image_c63b6263.png',
  },
  'melancolico-colerico': {
    title: 'Melancólico-Colérico',
    subtitle: 'O Perfeccionista Produtivo',
    description:
      'Alta profundidade intelectual orientada à concretização prática. Une o critério estético e analítico a uma vontade inabalável de fazer acontecer com perfeição.',
    superpower: 'Descobrir falhas invisíveis e consertá-las de forma definitiva e duradoura.',
    attentionPoint: 'Intolerância com erros simples e tendência a acumular rancor silencioso.',
    imageSrc: '/assets/aistudio/image_df4dcdbb.png',
  },
  'melancolico-sanguineo': {
    title: 'Melancólico-Sanguíneo',
    subtitle: 'O Mestre Expressivo',
    description:
      'Sensibilidade profunda combinada com expressividade comunicativa. Excelente professor, escritor ou consultor que sabe tornar conceitos densos em algo humano.',
    superpower: 'Comunicar verdades profundas e reflexivas de forma acessível e cativante.',
    attentionPoint: 'Vulnerabilidade a críticas e excesso de preocupação com a opinião alheia.',
    imageSrc: '/assets/aistudio/image_d53c6513.png',
  },
  'melancolico-fleumatico': {
    title: 'Melancólico-Fleumático',
    subtitle: 'O Especialista Metódico',
    description:
      'O perfil mais paciente, cuidadoso e minucioso. Trabalha em silêncio com extrema devoção e ética, gerando trabalhos de confiabilidade absoluta.',
    superpower: 'Análise aprofundada com calma imperturbável e qualidade técnica impecável.',
    attentionPoint: 'Grande relutância em sair da zona de conforto e tomar riscos.',
    imageSrc: '/assets/aistudio/image_9a0f090c.png',
  },
  'fleumatico-colerico': {
    title: 'Fleumático-Colérico',
    subtitle: 'O Administrador Ponderado',
    description:
      'A estabilidade do Fleumático com a determinação oculta do Colérico. Paciente até o ponto de decisão, quando age de maneira firme e incontestável.',
    superpower: 'Gestão sólida e silenciosa que entrega resultados com zero desperdício de energia.',
    attentionPoint: 'Pode adiar confrontos necessários até que a situação vire um impasse.',
    imageSrc: '/assets/aistudio/image_e432a2b7.png',
  },
  'fleumatico-sanguineo': {
    title: 'Fleumático-Sanguíneo',
    subtitle: 'O Diplomata Gentil',
    description:
      'Afável, simpático e pacífico. Excelente em criar ambientes acolhedores onde todos se sentem ouvidos e valorizados sem disputas de ego.',
    superpower: 'Dissolver atritos interpessoais e manter a equipe coesa e relaxada.',
    attentionPoint: 'Falta de assertividade para cobrar entregas e impor limites claros.',
    imageSrc: '/assets/aistudio/image_0e9aaf0d.png',
  },
  'fleumatico-melancolico': {
    title: 'Fleumático-Melancólico',
    subtitle: 'O Observador Confiável',
    description:
      'Sereno, discreto e meticuloso. Prefere atuar nos bastidores, garantindo que processos complexos ocorram com ordem, disciplina e tranquilidade.',
    superpower: 'Garantir consistência operacional e estabilidade contínua sem alarde.',
    attentionPoint: 'Passividade extrema e timidez excessiva diante de grandes oportunidades.',
    imageSrc: '/assets/aistudio/image_64ffcce3.png',
  },
  'fleumatico-fleumatico': {
    title: 'Fleumático Puro',
    subtitle: 'O Guardião da Paz',
    description:
      'Personificação máxima da serenidade, paciência e constância. Imperturbável diante de pressões externas, leal e extremamente diplomático em qualquer contexto social ou profissional.',
    superpower: 'Criar ambientes de tranquilidade absoluta e manter a estabilidade em meio ao caos.',
    attentionPoint: 'Risco de inércia, acomodação e relutância em expressar descontentamentos.',
    imageSrc: '/assets/aistudio/image_c3637983.png',
  },
  'sanguineo-sanguineo': {
    title: 'Sanguíneo Puro',
    subtitle: 'O Otimista Radiante',
    description:
      'Espontaneidade e carisma elevados à máxima potência. Contagia todos ao redor com energia positiva, excelente comunicador e alma de qualquer ambiente que frequenta.',
    superpower: 'Gerar entusiasmo instantâneo e transformar qualquer situação em oportunidade alegre.',
    attentionPoint: 'Falta crítica de foco em rotinas de longo prazo e tendência a esquecer compromissos.',
    imageSrc: '/assets/aistudio/image_c3637983.png',
  },
  'colerico-colerico': {
    title: 'Colérico Puro',
    subtitle: 'O Comandante Supremo',
    description:
      'Força motriz imparável de realização e liderança. Destemido, rápido nas decisões e guiado por um senso inegociável de vitória e superação de limites.',
    superpower: 'Executar projetos monumentais com coragem e ritmo alucinante de vitória.',
    attentionPoint: 'Severidade excessiva, intolerância com falhas alheias e risco de autoritarismo.',
    imageSrc: '/assets/aistudio/image_c3637983.png',
  },
  'melancolico-melancolico': {
    title: 'Melancólico Puro',
    subtitle: 'O Pensador Profundo',
    description:
      'Rigor analítico, sensibilidade artística e perfeccionismo em grau máximo. Incapaz de aceitar mediocridade, dedicado à verdade e à excelência estética e ética.',
    superpower: 'Criar obras de arte, teorias e sistemas com acabamento impecável e sem defeitos.',
    attentionPoint: 'Isolamento profundo, pessimismo reflexivo e paralisia por análise.',
    imageSrc: '/assets/aistudio/image_c3637983.png',
  },
};

export function getBlendKey(primary: TemperamentKey, secondary: TemperamentKey): string {
  if (primary === secondary) {
    return `${primary}-${primary}`;
  }
  return `${primary}-${secondary}`;
}

export interface CompatibilityPair {
  nameA: string;
  nameB: string;
  subtitle: string;
  scorePercent: number;
  pontosFortes: string[];
  pontosAtrito: string[];
  conselho: string;
}

export const COMPATIBILIDADE_PAIRS: Record<string, CompatibilityPair> = {
  'sanguineo-melancolico': {
    nameA: 'Sanguíneo',
    nameB: 'Melancólico',
    subtitle: 'O Encontro do Brilho com a Profundidade',
    scorePercent: 75,
    pontosFortes: [
      'Sanguíneo traz leveza, espontaneidade e alegria à mente melancólica',
      'Melancólico traz ordem, estrutura e profundidade ao Sanguíneo',
      'Excelente equilíbrio entre visão criativa expansiva e rigor técnico',
    ],
    pontosAtrito: [
      'Sanguíneo acha o Melancólico crítico demais, pessimista ou exigente',
      'Melancólico acha o Sanguíneo superficial, desorganizado e barulhento',
      'Conflitos na gestão de horários, finanças e compromissos sociais',
    ],
    conselho:
      'Respeite as necessidades de silêncio e reflexão do Melancólico e os momentos de festa e socialização do Sanguíneo sem cobranças.',
  },
  'sanguineo-colerico': {
    nameA: 'Sanguíneo',
    nameB: 'Colérico',
    subtitle: 'O Encontro da Inspiração com a Força',
    scorePercent: 85,
    pontosFortes: [
      'Ambos são extrovertidos e ativos (temperatura quente)',
      'Sanguíneo traz carisma e engajamento humano para as metas do Colérico',
      'Colérico dá foco, direção firme e disciplina para as ideias do Sanguíneo',
    ],
    pontosAtrito: [
      'Colérico pode atropelar o Sanguíneo com ordens ríspidas',
      'Sanguíneo pode se magoar com a franqueza cortante do Colérico',
      'Disputa velada por atenção e protagonismo no grupo',
    ],
    conselho:
      'O Colérico deve dosar a agressividade no tom de voz, e o Sanguíneo deve cumprir prazos sem desculpas.',
  },
  'sanguineo-fleumatico': {
    nameA: 'Sanguíneo',
    nameB: 'Fleumático',
    subtitle: 'O Encontro da Alegria com a Paz',
    scorePercent: 80,
    pontosFortes: [
      'Ambos são afetuosos e focados em pessoas (umidade)',
      'Fleumático é o ouvinte paciente ideal para as histórias do Sanguíneo',
      'Sanguíneo tira o Fleumático da inércia com convites divertidos',
    ],
    pontosAtrito: [
      'Sanguíneo se irrita com a lentidão e falta de iniciativa do Fleumático',
      'Fleumático se cansa do excesso de barulho e mudanças repentinas de planos',
      'Risco de nenhum dos dois assumir as tarefas duras do dia a dia',
    ],
    conselho:
      'Celebrem o afeto mútuo, mas definam claramente quem cuida dos prazos práticos para evitar desorganização.',
  },
  'colerico-melancolico': {
    nameA: 'Colérico',
    nameB: 'Melancólico',
    subtitle: 'O Encontro da Ação com a Perfeição',
    scorePercent: 70,
    pontosFortes: [
      'Ambos são focados na tarefa e no resultado com rigor (secura)',
      'Melancólico planeja com perfeição e Colérico executa com velocidade',
      'Altíssimo nível de competência e excelência quando alinhados',
    ],
    pontosAtrito: [
      'Colérico quer rapidez; Melancólico quer perfeição milimétrica',
      'Ambos são teimosos e têm dificuldade para pedir desculpas',
      'Risco de atrito frio e ressentimento duradouro',
    ],
    conselho:
      'Definam antes o padrão de qualidade aceitável para que o Melancólico não trave e o Colérico não atropele.',
  },
  'colerico-fleumatico': {
    nameA: 'Colérico',
    nameB: 'Fleumático',
    subtitle: 'O Encontro da Determinação com a Serenidade',
    scorePercent: 90,
    pontosFortes: [
      'Uma das combinações mais harmoniosas e complementares da história clássica',
      'Fleumático acalma e pacifica a impaciência vulcânica do Colérico',
      'Colérico protege, defende e lidera com vigor o Fleumático',
    ],
    pontosAtrito: [
      'Colérico pode abusar da boa vontade do Fleumático e mandar nele',
      'Fleumático pode se fechar em silêncio teimoso diante de gritos',
      'Falta de reciprocidade na tomada de iniciativa',
    ],
    conselho:
      'Colérico: nunca confunda a paciência do Fleumático com fraqueza. Fleumático: aprenda a expressar seus limites com clareza.',
  },
  'melancolico-fleumatico': {
    nameA: 'Melancólico',
    nameB: 'Fleumático',
    subtitle: 'O Encontro da Profundidade com a Calma',
    scorePercent: 80,
    pontosFortes: [
      'Ambos são introvertidos e reflexivos (temperatura fria)',
      'Ambiente pacífico, silencioso, sem discussões estridentes',
      'Lealdade mútua inabalável e respeito ao espaço pessoal',
    ],
    pontosAtrito: [
      'Falta de espontaneidade e pouca energia para sair da rotina',
      'Melancólico pode remoer tristezas sem que o Fleumático tome atitude',
      'Dificuldade mútua para resolver problemas que exigem confronto externo',
    ],
    conselho:
      'Cultivem passeios fora de casa e novas experiências para que a relação não caia em isolamento excessivo.',
  },
};

export function getCompatibility(a: TemperamentKey, b: TemperamentKey): CompatibilityPair {
  if (a === b) {
    const info = TEMPERAMENTS_BASE[a];
    return {
      nameA: info.name,
      nameB: info.name,
      subtitle: `O Espelho de ${info.name}`,
      scorePercent: 85,
      pontosFortes: [
        `Compreensão imediata do ritmo, reações e necessidades um do outro`,
        `Valores e visão de mundo altamente sintonizados`,
        `Comunicação fluida sem necessidade de muitas explicações`,
      ],
      pontosAtrito: [
        `Multiplicação dos mesmos pontos cegos e fraquezas nativas`,
        `Falta de contraponto para desacelerar ou acelerar quando necessário`,
      ],
      conselho: `Busquem intencionalmente o apoio de pessoas com temperamentos complementares para os pontos cegos compartilhados.`,
    };
  }

  const key1 = `${a}-${b}`;
  const key2 = `${b}-${a}`;
  return (
    COMPATIBILIDADE_PAIRS[key1] ||
    COMPATIBILIDADE_PAIRS[key2] || {
      nameA: TEMPERAMENTS_BASE[a]?.name || a,
      nameB: TEMPERAMENTS_BASE[b]?.name || b,
      subtitle: 'Conexão Complementar',
      scorePercent: 75,
      pontosFortes: ['Diferenças que ensinam paciência e ampliam horizontes'],
      pontosAtrito: ['Ritmos e formas de expressar sentimentos distintos'],
      conselho: 'Comunique suas expectativas com clareza e acolha o ponto de vista do outro.',
    }
  );
}
