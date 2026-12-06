export type ChromaticColorKey = 'Red' | 'Yellow' | 'Blue' | 'Green';
export type ChromaticOptionValue = 'red' | 'yellow' | 'blue' | 'green';

export interface TypixDiscoveryOption {
  text: string;
  value: ChromaticOptionValue;
}

export interface TypixDiscoveryQuestion {
  id: number;
  text: string;
  options: TypixDiscoveryOption[];
}

export interface TypixDiscoveryResult {
  counts: Record<ChromaticColorKey, number>;
  percentages: Record<ChromaticColorKey, number>;
  means: Record<ChromaticColorKey, number>;
  answered: number;
  hasAnswers: boolean;
  dominant: ChromaticColorKey;
  secondary: ChromaticColorKey;
  ranking: ChromaticColorKey[];
  wheelPosition: { angle: number; radius: number };
  spreadBand: 'balanced' | 'moderate' | 'focused';
  separationBand: 'tied' | 'close' | 'distinct';
  separationGap: number;
  isFallbackProjection?: boolean;
}

export type ChromaticArchetypeId =
  | 'REFORMADOR'
  | 'DIRETOR'
  | 'MOTIVADOR'
  | 'INSPIRADOR'
  | 'APOIADOR'
  | 'COLABORADOR'
  | 'COORDENADOR'
  | 'OBSERVADOR';

export interface ChromaticArchetypeMeta {
  id: ChromaticArchetypeId;
  label: string;
  colorKey: ChromaticColorKey;
  secondaryColorKey: ChromaticColorKey;
  temperamentKey: 'colerico' | 'sanguineo' | 'fleumatico' | 'melancolico';
  temperamentLabel: string;
  secondaryTemperamentLabel: string;
  startDeg: number;
  endDeg: number;
  centerDeg: number;
  subtitle: string;
  description: string;
}

export interface UnifiedChromaticPosition {
  archetype: ChromaticArchetypeMeta;
  /** Coordenadas normalizadas (-1 a +1) alinhadas à Matriz 5x5: x = Controlado(-) a Aberto(+), y = Assertivo(-) a Receptivo(+) */
  x: number;
  y: number;
  /** Ângulo em graus [0, 360) no mesmo referencial da Matriz */
  angleDeg: number;
  /** Ângulo em radianos */
  angleRad: number;
  /** Magnitude normalizada [0, 1] */
  radius: number;
  /** Cor interpolada exata na posição do participante */
  hex: string;
  /** Célula correspondente na matriz 5x5 */
  row: number;
  col: number;
  /** Rótulo dos eixos bipolares (leitura complementar) */
  axesLabel: string;
}

export const CHROMATIC_KEYS: readonly ChromaticColorKey[] = ['Red', 'Yellow', 'Blue', 'Green'] as const;

export const CHROMATIC_COLORS_META: Record<
  ChromaticColorKey,
  {
    key: ChromaticColorKey;
    label: string;
    short: string;
    hex: string;
    softHex: string;
    rgb: [number, number, number];
    temperamentKey: 'colerico' | 'sanguineo' | 'fleumatico' | 'melancolico';
    temperamentLabel: string;
    element: string;
    archetypePair: [ChromaticArchetypeId, ChromaticArchetypeId];
    archetypeHint: string;
    description: string;
    strengths: string[];
    development: string[];
    pitfalls: string[];
    goodDay: string;
    strongDay: string;
  }
> = {
  Red: {
    key: 'Red',
    label: 'Vermelho Fogo',
    short: 'Vermelho',
    hex: '#EF4444',
    softHex: '#FF6B6B',
    rgb: [239, 68, 68],
    temperamentKey: 'colerico',
    temperamentLabel: 'Colérico',
    element: 'Fogo',
    archetypePair: ['REFORMADOR', 'DIRETOR'],
    archetypeHint: 'Direção, Ação & Resultado',
    description:
      'A energia Vermelho Fogo reflete determinação, liderança e foco em resultado. Você tende a ir direto ao ponto, gosta de desafios e rende melhor quando tem metas claras para conquistar.',
    strengths: [
      'Liderança firme no dia a dia',
      'Agilidade para decidir',
      'Foco claro em resultados',
      'Energia para resolver problemas de frente',
    ],
    development: [
      'Ter mais paciência com o ritmo de quem está ao redor',
      'Avaliar como suas decisões afetam o clima da equipe',
      'Delegar tarefas com mais frequência e confiança',
      'Equilibrar cobrança por entrega com cuidado nas relações',
    ],
    pitfalls: [
      'Decidir rápido demais antes de ouvir o necessário',
      'Pouca tolerância com atrasos ou falhas simples',
      'Dificuldade para desacelerar depois de um dia intenso',
      'Pular etapas importantes na pressa de terminar',
    ],
    goodDay:
      'Um bom dia para você é quando consegue tomar a frente, cortar distrações e entregar algo concreto. Movimento é o que dá gás à sua rotina.',
    strongDay:
      'No seu melhor momento, você destrava situações paradas: toma a decisão que ninguém queria tomar e mostra o caminho para o grupo seguir.',
  },
  Yellow: {
    key: 'Yellow',
    label: 'Amarelo Sol',
    short: 'Amarelo',
    hex: '#F59E0B',
    softHex: '#FFD93D',
    rgb: [245, 158, 11],
    temperamentKey: 'sanguineo',
    temperamentLabel: 'Sanguíneo',
    element: 'Ar',
    archetypePair: ['MOTIVADOR', 'INSPIRADOR'],
    archetypeHint: 'Entusiasmo, Conexão & Criatividade',
    description:
      'A energia Amarelo Sol mostra entusiasmo, criatividade e atenção às pessoas. Você costuma ter um olhar otimista, conversa com facilidade e deixa o ambiente mais animado.',
    strengths: [
      'Facilidade para inspirar quem está por perto',
      'Criatividade para encontrar saídas novas',
      'Construção rápida de bons contatos',
      'Visão positiva que anima o grupo',
    ],
    development: [
      'Seguir firme até concluir tudo o que assumiu',
      'Dar atenção aos detalhes práticos e conferências',
      'Ouvir até o fim antes de responder nas conversas',
      'Organizar melhor o tempo e as prioridades do dia',
    ],
    pitfalls: [
      'Adiar conversas difíceis e deixar pendências soltas',
      'Assumir compromissos demais na empolgação do momento',
      'Dificuldade para dizer não quando pedem ajuda',
      'Subestimar prazos e detalhes operacionais',
    ],
    goodDay:
      'Um bom dia envolve gente, troca de ideias e espaço para criar. Trabalhar junto com outras pessoas costuma renovar sua disposição.',
    strongDay:
      'No seu melhor momento, você envolve todo mundo na sala: conecta pessoas em torno de uma ideia e desperta vontade real de participar.',
  },
  Blue: {
    key: 'Blue',
    label: 'Azul Frio',
    short: 'Azul',
    hex: '#3B82F6',
    softHex: '#45B7D1',
    rgb: [59, 130, 246],
    temperamentKey: 'melancolico',
    temperamentLabel: 'Melancólico',
    element: 'Terra',
    archetypePair: ['COORDENADOR', 'OBSERVADOR'],
    archetypeHint: 'Análise, Precisão & Qualidade',
    description:
      'A energia Azul Frio reflete pensamento analítico, cuidado e compromisso com qualidade. Você age com lógica, gosta de ordem e faz questão de trabalhar bem feito desde o início.',
    strengths: [
      'Raciocínio analítico e senso crítico apurado',
      'Atenção cuidadosa aos detalhes',
      'Compromisso sério com a qualidade do que entrega',
      'Jeito lógico e organizado de trabalhar',
    ],
    development: [
      'Tomar decisões mesmo sem ter 100% das informações em mãos',
      'Falar mais abertamente sobre o que pensa e sente',
      'Assumir riscos calculados sem travar por excesso de análise',
      'Explicar análises complexas com palavras simples',
    ],
    pitfalls: [
      'Cobrança pesada demais consigo mesmo e com colegas',
      'Enxergar os defeitos antes de valorizar o que já funciona',
      'Passar uma imagem fria ou distante sem querer',
      'Incomodar-se forte quando mudam planos sem explicação clara',
    ],
    goodDay:
      'Um bom dia oferece tempo tranquilo e sem interrupções para mergulhar em um desafio com calma e bons dados na mesa.',
    strongDay:
      'No seu melhor momento, você percebe o erro que ninguém viu e entrega um trabalho firme, bem feito e confiável do começo ao fim.',
  },
  Green: {
    key: 'Green',
    label: 'Verde Terra',
    short: 'Verde',
    hex: '#10B981',
    softHex: '#6BCF7F',
    rgb: [16, 185, 129],
    temperamentKey: 'fleumatico',
    temperamentLabel: 'Fleumático',
    element: 'Água',
    archetypePair: ['APOIADOR', 'COLABORADOR'],
    archetypeHint: 'Harmonia, Apoio & Consistência',
    description:
      'A energia Verde Terra expressa harmonia, apoio verdadeiro e ritmo constante. Você transmite confiança, tem paciência e cria ambientes onde as pessoas se sentem respeitadas.',
    strengths: [
      'Espírito de colaboração em equipe',
      'Apoio leal e presença confiável',
      'Paciência e trato acolhedor com todos',
      'Facilidade para construir confiança e bom clima',
    ],
    development: [
      'Colocar sua opinião com mais firmeza nas conversas',
      'Receber novidades e mudanças com mais abertura',
      'Definir limites claros para não se sobrecarregar',
      'Tomar a iniciativa antes que precisem pedir',
    ],
    pitfalls: [
      'Evitar conflitos até acumular cansaço em silêncio',
      'Ceder demais à vontade dos outros e esquecer a própria',
      'Demorar para agir quando a situação pede resposta rápida',
      'Resistir a mudanças mesmo quando elas já são necessárias',
    ],
    goodDay:
      'Um bom dia é sereno, previsível e cooperativo, com espaço para apoiar quem precisa e cumprir suas tarefas sem correria.',
    strongDay:
      'No seu melhor momento, você vira o ponto de apoio em dias turbulentos: todos confiam na sua calma, e isso segura o grupo unido.',
  },
};

export const CHROMATIC_EIGHT_ARCHETYPES: readonly ChromaticArchetypeMeta[] = [
  {
    id: 'REFORMADOR',
    label: 'Reformador',
    colorKey: 'Red',
    secondaryColorKey: 'Blue',
    temperamentKey: 'colerico',
    temperamentLabel: 'Colérico',
    secondaryTemperamentLabel: 'Melancólico',
    startDeg: 180,
    endDeg: 225,
    centerDeg: 202.5,
    subtitle: 'Colérico · Foco em Padrão e Direção',
    description:
      'Une firmeza para fazer acontecer com senso crítico e vontade de melhorar processos e resultados.',
  },
  {
    id: 'DIRETOR',
    label: 'Diretor',
    colorKey: 'Red',
    secondaryColorKey: 'Yellow',
    temperamentKey: 'colerico',
    temperamentLabel: 'Colérico',
    secondaryTemperamentLabel: 'Sanguíneo',
    startDeg: 225,
    endDeg: 270,
    centerDeg: 247.5,
    subtitle: 'Colérico · Foco em Decisão e Meta',
    description:
      'Liderança direta, ágil e firme, voltada para destravar problemas e conduzir entregas com coragem.',
  },
  {
    id: 'MOTIVADOR',
    label: 'Motivador',
    colorKey: 'Yellow',
    secondaryColorKey: 'Red',
    temperamentKey: 'sanguineo',
    temperamentLabel: 'Sanguíneo',
    secondaryTemperamentLabel: 'Colérico',
    startDeg: 270,
    endDeg: 315,
    centerDeg: 292.5,
    subtitle: 'Sanguíneo · Foco em Energia e Iniciativa',
    description:
      'Soma entusiasmo contagiante e rapidez para agir, puxando pessoas e projetos com dinamismo.',
  },
  {
    id: 'INSPIRADOR',
    label: 'Inspirador',
    colorKey: 'Yellow',
    secondaryColorKey: 'Green',
    temperamentKey: 'sanguineo',
    temperamentLabel: 'Sanguíneo',
    secondaryTemperamentLabel: 'Fleumático',
    startDeg: 315,
    endDeg: 360,
    centerDeg: 337.5,
    subtitle: 'Sanguíneo · Foco em Conexão e Expressão',
    description:
      'Comunicação calorosa, criatividade e empatia para reunir pessoas em torno de uma ideia comum.',
  },
  {
    id: 'APOIADOR',
    label: 'Apoiador',
    colorKey: 'Green',
    secondaryColorKey: 'Yellow',
    temperamentKey: 'fleumatico',
    temperamentLabel: 'Fleumático',
    secondaryTemperamentLabel: 'Sanguíneo',
    startDeg: 0,
    endDeg: 45,
    centerDeg: 22.5,
    subtitle: 'Fleumático · Foco em Acolhimento e Harmonia',
    description:
      'Presença calma, acessível e colaborativa que traz segurança, confiança e boa convivência ao grupo.',
  },
  {
    id: 'COLABORADOR',
    label: 'Colaborador',
    colorKey: 'Green',
    secondaryColorKey: 'Blue',
    temperamentKey: 'fleumatico',
    temperamentLabel: 'Fleumático',
    secondaryTemperamentLabel: 'Melancólico',
    startDeg: 45,
    endDeg: 90,
    centerDeg: 67.5,
    subtitle: 'Fleumático · Foco em Consistência e Cooperação',
    description:
      'Lealdade constante, escuta paciente e cuidado prático para manter a rotina estável e os combinados em dia.',
  },
  {
    id: 'COORDENADOR',
    label: 'Coordenador',
    colorKey: 'Blue',
    secondaryColorKey: 'Green',
    temperamentKey: 'melancolico',
    temperamentLabel: 'Melancólico',
    secondaryTemperamentLabel: 'Fleumático',
    startDeg: 90,
    endDeg: 135,
    centerDeg: 112.5,
    subtitle: 'Melancólico · Foco em Método e Organização',
    description:
      'Jeito estruturado, ponderado e organizado de trabalhar, garantindo previsibilidade, ordem e qualidade.',
  },
  {
    id: 'OBSERVADOR',
    label: 'Observador',
    colorKey: 'Blue',
    secondaryColorKey: 'Red',
    temperamentKey: 'melancolico',
    temperamentLabel: 'Melancólico',
    secondaryTemperamentLabel: 'Colérico',
    startDeg: 135,
    endDeg: 180,
    centerDeg: 157.5,
    subtitle: 'Melancólico · Foco em Análise e Precisão',
    description:
      'Raciocínio lógico atento, critério técnico elevado e leitura objetiva para achar falhas e propor boas soluções.',
  },
] as const;

export const CHROMATIC_WHEEL_POSITIONS = [
  'REFORMADOR',
  'DIRETOR',
  'MOTIVADOR',
  'INSPIRADOR',
  'APOIADOR',
  'COLABORADOR',
  'COORDENADOR',
  'OBSERVADOR',
] as const;

export const CHROMATIC_POSITION_LABELS: Record<string, string> = {
  'Red-Yellow': 'Diretor',
  'Red-Blue': 'Reformador',
  'Red-Green': 'Diretor',
  'Yellow-Red': 'Motivador',
  'Yellow-Blue': 'Inspirador',
  'Yellow-Green': 'Inspirador',
  'Blue-Red': 'Observador',
  'Blue-Yellow': 'Observador',
  'Blue-Green': 'Coordenador',
  'Green-Red': 'Apoiador',
  'Green-Yellow': 'Apoiador',
  'Green-Blue': 'Colaborador',
};

export const CHROMATIC_BALANCE_CONTENT: Record<
  'balanced' | 'moderate' | 'focused',
  { label: string; description: string }
> = {
  balanced: {
    label: 'Bem Equilibrado',
    description:
      'Você mostra bom equilíbrio entre as quatro energias cromáticas e consegue adaptar seu jeito de agir conforme o ambiente. Essa flexibilidade ajuda muito em rotinas variadas.',
  },
  moderate: {
    label: 'Moderadamente Focado',
    description:
      'Você tem preferências claras, mas sem perder o jogo de cintura. Suas cores principais puxam o seu estilo no dia a dia, e você acessa as outras energias quando a situação pede.',
  },
  focused: {
    label: 'Altamente Focado',
    description:
      'Suas respostas concentram muita força em uma ou duas energias. Isso traz talentos bem definidos, e exercitar as cores menores ajuda você a ganhar versatilidade.',
  },
};

export const CHROMATIC_SEPARATION_TEMPLATES: Record<'distinct' | 'close' | 'tied', string> = {
  distinct:
    '{first} está {gap} pontos percentuais à frente de {second}, mostrando uma preferência bem nítida por essa energia.',
  close:
    '{first} e {second} têm apenas {gap} pontos percentuais de diferença. Vale ler as duas análises juntas, pois a energia secundária caminha bem perto da principal.',
  tied:
    '{first} e {second} estão praticamente empatados ({gap} pontos de diferença). Encare seu perfil como uma dupla integrada atuando lado a lado.',
};

// 50 Questões oficiais do Typix Discovery (adaptadas do repositório Typix para Português)
export const TYPIX_DISCOVERY_QUESTIONS: TypixDiscoveryQuestion[] = [
  {
    id: 1,
    text: 'Como você reage a prazos apertados?',
    options: [
      { text: 'Assumo a liderança e ajo rapidamente', value: 'red' },
      { text: 'Mantenho o astral leve e colaboro', value: 'yellow' },
      { text: 'Faço um plano e analiso as etapas', value: 'blue' },
      { text: 'Apoio os colegas sob pressão', value: 'green' },
    ],
  },
  {
    id: 2,
    text: 'O que você faz quando sua equipe trava em um problema?',
    options: [
      { text: 'Dou um direcionamento claro para destravar', value: 'red' },
      { text: 'Sugiro uma pausa rápida e uma troca leve juntos', value: 'yellow' },
      { text: 'Investigo primeiro exatamente onde está a falha', value: 'blue' },
      { text: 'Ouço a todos para restaurar a calma', value: 'green' },
    ],
  },
  {
    id: 3,
    text: 'Como você prefere começar um novo dia de trabalho?',
    options: [
      { text: 'Indo direto para a ação e entregas', value: 'red' },
      { text: 'Com um café e conversa com os colegas', value: 'yellow' },
      { text: 'Com uma lista clara e ordenada de prioridades', value: 'blue' },
      { text: 'Checando com calma como todos estão', value: 'green' },
    ],
  },
  {
    id: 4,
    text: 'O que mais motiva você no ambiente profissional?',
    options: [
      { text: 'Alcançar metas e gerar resultados', value: 'red' },
      { text: 'Inovação, autonomia e liberdade criativa', value: 'yellow' },
      { text: 'Precisão técnica, ordem e excelência', value: 'blue' },
      { text: 'Harmonia, confiança e espírito de equipe', value: 'green' },
    ],
  },
  {
    id: 5,
    text: 'Como você costuma tomar decisões?',
    options: [
      { text: 'Com rapidez, baseado(a) na experiência prática', value: 'red' },
      { text: 'Explorando possibilidades e ideias criativas', value: 'yellow' },
      { text: 'Somente após análise detalhada dos fatos', value: 'blue' },
      { text: 'Após consultar e alinhar com as pessoas envolvidas', value: 'green' },
    ],
  },
  {
    id: 6,
    text: 'O que mais incomoda você em uma equipe?',
    options: [
      { text: 'Lentidão e indecisão', value: 'red' },
      { text: 'Falta de entusiasmo e espontaneidade', value: 'yellow' },
      { text: 'Desleixo, improviso excessivo ou imprecisão', value: 'blue' },
      { text: 'Comunicação ríspida ou desrespeitosa', value: 'green' },
    ],
  },
  {
    id: 7,
    text: 'Como você prefere dar feedback?',
    options: [
      { text: 'De forma breve, direta e objetiva', value: 'red' },
      { text: 'De modo positivo, leve e encorajador', value: 'yellow' },
      { text: 'Apresentando fatos concretos e observações claras', value: 'blue' },
      { text: 'Com empatia, cuidado e respeito', value: 'green' },
    ],
  },
  {
    id: 8,
    text: 'Como você encara o início de um novo projeto?',
    options: [
      { text: 'Definindo metas e direção logo no começo', value: 'red' },
      { text: 'Motivando a equipe imediatamente em torno da ideia', value: 'yellow' },
      { text: 'Montando um plano detalhado passo a passo', value: 'blue' },
      { text: 'Ouvindo as necessidades de cada participante', value: 'green' },
    ],
  },
  {
    id: 9,
    text: 'O que você faz quando precisa aprender algo novo?',
    options: [
      { text: 'Aprendo na prática, testando diretamente', value: 'red' },
      { text: 'Busco exemplos inspiradores e dinâmicos', value: 'yellow' },
      { text: 'Leio a fundo e testo de modo metódico', value: 'blue' },
      { text: 'Peço dicas e troco experiências com colegas', value: 'green' },
    ],
  },
  {
    id: 10,
    text: 'Como você reage diante de mudanças repentinas?',
    options: [
      { text: 'Ajo rápido para manter o controle e o rumo', value: 'red' },
      { text: 'Vejo como uma ótima chance de inovar', value: 'yellow' },
      { text: 'Analiso primeiro todos os impactos envolvidos', value: 'blue' },
      { text: 'Me adapto bem se a equipe estiver alinhada e apoiada', value: 'green' },
    ],
  },
  {
    id: 11,
    text: 'Qual é a sua postura diante de conflitos?',
    options: [
      { text: 'Intervenho para resolver imediatamente', value: 'red' },
      { text: 'Busco saídas criativas que beneficiem ambos os lados', value: 'yellow' },
      { text: 'Olho os fatos e procuro manter total objetividade', value: 'blue' },
      { text: 'Mantenho a serenidade e ajudo a mediar o diálogo', value: 'green' },
    ],
  },
  {
    id: 12,
    text: 'Como é o seu jeito de trabalhar em grupo?',
    options: [
      { text: 'Tomo iniciativa e mantenho o ritmo acelerado', value: 'red' },
      { text: 'Levo energia, leveza e entusiasmo ao grupo', value: 'yellow' },
      { text: 'Cuido da estrutura, padrões e acordos claros', value: 'blue' },
      { text: 'Escuto com atenção e ajudo quem precisa', value: 'green' },
    ],
  },
  {
    id: 13,
    text: 'Como você prepara uma apresentação importante?',
    options: [
      { text: 'Foco no essencial e crio uma mensagem direta', value: 'red' },
      { text: 'Penso em como torná-la envolvente e cativante', value: 'yellow' },
      { text: 'Reúno dados sólidos e garanto sequência lógica', value: 'blue' },
      { text: 'Verifico se atende às expectativas e ao bem-estar do público', value: 'green' },
    ],
  },
  {
    id: 14,
    text: 'Como você lida quando um erro acontece?',
    options: [
      { text: 'Corrijo rapidamente e sigo em frente', value: 'red' },
      { text: 'Levo com leveza, aprendo e viro a página', value: 'yellow' },
      { text: 'Investigo a causa raiz para não repetir', value: 'blue' },
      { text: 'Reflito com calma e converso com os envolvidos', value: 'green' },
    ],
  },
  {
    id: 15,
    text: 'Qual costuma ser o seu papel em reuniões de equipe?',
    options: [
      { text: 'Manter o foco na meta e conduzir para decisões', value: 'red' },
      { text: 'Dar vida e fluidez à conversa', value: 'yellow' },
      { text: 'Acompanhar o conteúdo, dados e anotações', value: 'blue' },
      { text: 'Garantir que todos tenham espaço para falar', value: 'green' },
    ],
  },
  {
    id: 16,
    text: 'Qual é sua primeira reação ao receber críticas?',
    options: [
      { text: 'Ouço o ponto prático e parto logo para o ajuste', value: 'red' },
      { text: 'Mantenho o otimismo e não levo para o lado pessoal', value: 'yellow' },
      { text: 'Avalio logicamente se a crítica tem fundamento', value: 'blue' },
      { text: 'Absorvo com cuidado e busco conversar sobre ela', value: 'green' },
    ],
  },
  {
    id: 17,
    text: 'Como você reage a demandas inesperadas?',
    options: [
      { text: 'Assumo o comando e começo na hora', value: 'red' },
      { text: 'Encaro como uma oportunidade diferente e estimulante', value: 'yellow' },
      { text: 'Organizo os requisitos e traço um plano antes', value: 'blue' },
      { text: 'Alinho com os colegas para coordenar o esforço', value: 'green' },
    ],
  },
  {
    id: 18,
    text: 'Como você descreveria sua comunicação?',
    options: [
      { text: 'Objetiva, firme e direta ao ponto', value: 'red' },
      { text: 'Espontânea, expressiva e entusiasmada', value: 'yellow' },
      { text: 'Clara, precisa e baseada em fatos', value: 'blue' },
      { text: 'Calorosa, empática e acolhedora', value: 'green' },
    ],
  },
  {
    id: 19,
    text: 'O que você mais valoriza em um colega de trabalho?',
    options: [
      { text: 'Capacidade de decisão e entrega', value: 'red' },
      { text: 'Criatividade e bom humor', value: 'yellow' },
      { text: 'Rigor, capricho e profundidade', value: 'blue' },
      { text: 'Comprometimento e lealdade', value: 'green' },
    ],
  },
  {
    id: 20,
    text: 'Como você costuma definir objetivos?',
    options: [
      { text: 'Ambiciosos e voltados para execução rápida', value: 'red' },
      { text: 'Inspiradores e conectados a uma grande visão', value: 'yellow' },
      { text: 'Específicos, mensuráveis e com critérios claros', value: 'blue' },
      { text: 'Realistas e construídos em consenso', value: 'green' },
    ],
  },
  {
    id: 21,
    text: 'Como você reage quando alguém questiona o seu plano?',
    options: [
      { text: 'Defendo minha visão com firmeza', value: 'red' },
      { text: 'Ouço aberto(a) sem perder o entusiasmo', value: 'yellow' },
      { text: 'Verifico tecnicamente se a objeção faz sentido', value: 'blue' },
      { text: 'Procuro compreender a preocupação por trás da fala', value: 'green' },
    ],
  },
  {
    id: 22,
    text: 'O que melhor define seu estilo de trabalho?',
    options: [
      { text: 'Orientado a metas e eficiente', value: 'red' },
      { text: 'Flexível e inspirador', value: 'yellow' },
      { text: 'Preciso e bem estruturado', value: 'blue' },
      { text: 'Colaborativo e paciente', value: 'green' },
    ],
  },
  {
    id: 23,
    text: 'Como você lida com tarefas rotineiras?',
    options: [
      { text: 'Tento fazê-las mais rápido e otimizando o processo', value: 'red' },
      { text: 'Busco formas de deixá-las mais leves e interessantes', value: 'yellow' },
      { text: 'Executo com disciplina, atenção e regularidade', value: 'blue' },
      { text: 'Faço com dedicação porque sei que sustenta o time', value: 'green' },
    ],
  },
  {
    id: 24,
    text: 'O que você faz quando as expectativas não estão claras?',
    options: [
      { text: 'Defino eu mesmo(a) a direção e sigo adiante', value: 'red' },
      { text: 'Faço perguntas mantendo o clima leve', value: 'yellow' },
      { text: 'Peço esclarecimentos até tudo ficar documentado', value: 'blue' },
      { text: 'Busco alinhamento junto aos colegas', value: 'green' },
    ],
  },
  {
    id: 25,
    text: 'Como você reage a um retorno inesperado sobre seu trabalho?',
    options: [
      { text: 'Ajo rapidamente para ajustar o que for preciso', value: 'red' },
      { text: 'Coloco em perspectiva e mantenho a positividade', value: 'yellow' },
      { text: 'Analiso em detalhes e tiro conclusões lógicas', value: 'blue' },
      { text: 'Sinto o impacto, mas busco compreender com empatia', value: 'green' },
    ],
  },
  {
    id: 26,
    text: 'Qual é sua atitude em decisões em grupo?',
    options: [
      { text: 'Assumo o comando se a conversa demorar demais', value: 'red' },
      { text: 'Incentivo todo mundo a trazer ideias novas', value: 'yellow' },
      { text: 'Ajudo a organizar e estruturar os argumentos', value: 'blue' },
      { text: 'Cuido para que ninguém deixe de ser ouvido', value: 'green' },
    ],
  },
  {
    id: 27,
    text: 'Como é um dia de trabalho ideal para você?',
    options: [
      { text: 'Concluir tarefas com agilidade e bater metas', value: 'red' },
      { text: 'Ganhar energia em brainstorms e boas conversas', value: 'yellow' },
      { text: 'Ter tempo focado para finalizar algo com perfeição', value: 'blue' },
      { text: 'Sentir sintonia e cooperação com a equipe', value: 'green' },
    ],
  },
  {
    id: 28,
    text: 'Como você lida com agendas muito cheias?',
    options: [
      { text: 'Corto o que não é urgente e sigo em frente', value: 'red' },
      { text: 'Improviso e mantenho flexibilidade na rotina', value: 'yellow' },
      { text: 'Reorganizo meu planejamento de forma minuciosa', value: 'blue' },
      { text: 'Converso para ver quem pode apoiar ou dividir', value: 'green' },
    ],
  },
  {
    id: 29,
    text: 'Como você conduz um cliente ou interlocutor difícil?',
    options: [
      { text: 'Com assertividade, postura e clareza', value: 'red' },
      { text: 'Com carisma, simpatia e leveza', value: 'yellow' },
      { text: 'Com fatos, dados e argumentos bem preparados', value: 'blue' },
      { text: 'Com empatia, paciência e escuta genuína', value: 'green' },
    ],
  },
  {
    id: 30,
    text: 'O que você faz quando um colega precisa de ajuda?',
    options: [
      { text: 'Dou orientações rápidas para ele destravar logo', value: 'red' },
      { text: 'Procuro animar e motivar a pessoa', value: 'yellow' },
      { text: 'Analiso o problema primeiro para entender a causa', value: 'blue' },
      { text: 'Separo um tempo para construir a solução juntos', value: 'green' },
    ],
  },
  {
    id: 31,
    text: 'Como você desenvolve uma nova estratégia?',
    options: [
      { text: 'Escolho o rumo e defino os passos principais', value: 'red' },
      { text: 'Exploro cenários criativos envolvendo outras pessoas', value: 'yellow' },
      { text: 'Pesquiso contexto, histórico e indicadores primeiro', value: 'blue' },
      { text: 'Busco consenso e contribuições de toda a equipe', value: 'green' },
    ],
  },
  {
    id: 32,
    text: 'Como você conduz uma divergência de opinião?',
    options: [
      { text: 'Sustento meu ponto de vista no debate direto', value: 'red' },
      { text: 'Tento suavizar o clima mantendo a conversa leve', value: 'yellow' },
      { text: 'Me apoio em fatos objetivos e lógica', value: 'blue' },
      { text: 'Busco conexão e entendimento mútuo', value: 'green' },
    ],
  },
  {
    id: 33,
    text: 'Qual é o seu maior ponto forte como colega de equipe?',
    options: [
      { text: 'Garanto que as coisas avancem e aconteçam', value: 'red' },
      { text: 'Levo energia, criatividade e bom clima', value: 'yellow' },
      { text: 'Ofereço precisão, clareza e visão organizada', value: 'blue' },
      { text: 'Sou confiável, constante e prestativo(a)', value: 'green' },
    ],
  },
  {
    id: 34,
    text: 'O que mais impulsiona você no trabalho em equipe?',
    options: [
      { text: 'Metas nítidas e velocidade de entrega', value: 'red' },
      { text: 'Dinâmica vibrante e liberdade para criar', value: 'yellow' },
      { text: 'Processos claros e organização bem definida', value: 'blue' },
      { text: 'Confiança mútua e verdadeira colaboração', value: 'green' },
    ],
  },
  {
    id: 35,
    text: 'Como você reage quando criticam a qualidade do seu trabalho?',
    options: [
      { text: 'Pergunto o que ajustar e corrijo na prática', value: 'red' },
      { text: 'Mantenho a confiança e sigo olhando para frente', value: 'yellow' },
      { text: 'Analiso cuidadosamente se a crítica procede', value: 'blue' },
      { text: 'Levo a sério e abro espaço para dialogar', value: 'green' },
    ],
  },
  {
    id: 36,
    text: 'Como você age quando um prazo é antecipado?',
    options: [
      { text: 'Reorganizo prioridades e acelero a entrega', value: 'red' },
      { text: 'Mantenho o otimismo e resolvo no caminho', value: 'yellow' },
      { text: 'Monto imediatamente um novo cronograma detalhado', value: 'blue' },
      { text: 'Alinho o impacto com todos os envolvidos', value: 'green' },
    ],
  },
  {
    id: 37,
    text: 'O que você faz quando um projeto muda de rumo inesperadamente?',
    options: [
      { text: 'Tomo decisões rápidas para redirecionar o barco', value: 'red' },
      { text: 'Enxergo novas possibilidades no novo cenário', value: 'yellow' },
      { text: 'Reviso metas, premissas e riscos envolvidos', value: 'blue' },
      { text: 'Garanto que todos estejam confortáveis com a mudança', value: 'green' },
    ],
  },
  {
    id: 38,
    text: 'Como você prefere trabalhar com sua liderança?',
    options: [
      { text: 'Com ampla autonomia para agir e decidir', value: 'red' },
      { text: 'Em um ambiente aberto, leve e criativo', value: 'yellow' },
      { text: 'Com acordos objetivos e critérios bem definidos', value: 'blue' },
      { text: 'Com alinhamentos periódicos e proximidade', value: 'green' },
    ],
  },
  {
    id: 39,
    text: 'Qual é sua abordagem diante de um novo desafio?',
    options: [
      { text: 'Mergulho de cabeça e ajusto o caminho em movimento', value: 'red' },
      { text: 'Encaro como uma chance empolgante de crescer', value: 'yellow' },
      { text: 'Levanto informações e desenho um plano sólido', value: 'blue' },
      { text: 'Converso com colegas para trocar perspectivas', value: 'green' },
    ],
  },
  {
    id: 40,
    text: 'Como você mantém o equilíbrio em fases muito intensas?',
    options: [
      { text: 'Corto distrações e foco no que é prioritário', value: 'red' },
      { text: 'Busco pausas leves e interações que recarreguem', value: 'yellow' },
      { text: 'Planejo cada bloco do meu tempo com mais rigor', value: 'blue' },
      { text: 'Compartilho com a equipe para distribuir a carga', value: 'green' },
    ],
  },
  {
    id: 41,
    text: 'Como você ajuda alguém que está inseguro(a)?',
    options: [
      { text: 'Dou direção objetiva do próximo passo', value: 'red' },
      { text: 'Procuro animar e elevar a confiança da pessoa', value: 'yellow' },
      { text: 'Apresento fatos e dados que tragam segurança', value: 'blue' },
      { text: 'Ouço com calma e ofereço acolhimento', value: 'green' },
    ],
  },
  {
    id: 42,
    text: 'Como você enfrenta obstáculos imprevistos?',
    options: [
      { text: 'Reajo rápido e adapto a rota na hora', value: 'red' },
      { text: 'Mantenho o ânimo e penso em saídas criativas', value: 'yellow' },
      { text: 'Reavalio o cenário completo antes de ajustar', value: 'blue' },
      { text: 'Consulto o time para buscar apoio conjunto', value: 'green' },
    ],
  },
  {
    id: 43,
    text: 'Na sua visão, o que torna uma equipe realmente forte?',
    options: [
      { text: 'Capacidade de decisão e execução', value: 'red' },
      { text: 'Inspiração, criatividade e entusiasmo', value: 'yellow' },
      { text: 'Clareza de papéis, método e qualidade', value: 'blue' },
      { text: 'Confiança, respeito e empatia', value: 'green' },
    ],
  },
  {
    id: 44,
    text: 'Como você inicia um projeto de grande porte?',
    options: [
      { text: 'Com um kickoff objetivo e ação imediata', value: 'red' },
      { text: 'Com um brainstorm aberto e inspirador', value: 'yellow' },
      { text: 'Com mapeamento de escopo, riscos e cronograma', value: 'blue' },
      { text: 'Com escuta ativa e alinhamento entre áreas', value: 'green' },
    ],
  },
  {
    id: 45,
    text: 'O que melhor descreve seu estilo de liderança?',
    options: [
      { text: 'Orientado a resultados e metas', value: 'red' },
      { text: 'Motivador e mobilizador', value: 'yellow' },
      { text: 'Estruturado e baseado em critérios', value: 'blue' },
      { text: 'Desenvolvedor e apoiador (coaching)', value: 'green' },
    ],
  },
  {
    id: 46,
    text: 'O que você faz quando tem muitas demandas simultâneas?',
    options: [
      { text: 'Parto logo para resolver uma após a outra', value: 'red' },
      { text: 'Conto com minha flexibilidade para conduzir', value: 'yellow' },
      { text: 'Organizo um panorama completo e priorizo', value: 'blue' },
      { text: 'Peço apoio quando percebo sobrecarga', value: 'green' },
    ],
  },
  {
    id: 47,
    text: 'O que você faz diante de um impasse na equipe?',
    options: [
      { text: 'Decido o caminho para encerrar o impasse', value: 'red' },
      { text: 'Ajudo a preservar um clima positivo', value: 'yellow' },
      { text: 'Busco a solução mais fundamentada nos fatos', value: 'blue' },
      { text: 'Ouço todos os pontos de vista antes de concluir', value: 'green' },
    ],
  },
  {
    id: 48,
    text: 'Como você gosta de encerrar o expediente?',
    options: [
      { text: 'Com a sensação de ter produzido e avançado muito', value: 'red' },
      { text: 'Com uma boa conversa ou momento descontraído', value: 'yellow' },
      { text: 'Com a lista de amanhã já organizada', value: 'blue' },
      { text: 'Em paz, sabendo que tudo ficou bem encaminhado', value: 'green' },
    ],
  },
  {
    id: 49,
    text: 'O que você mais preza no seu dia a dia profissional?',
    options: [
      { text: 'Eficiência e resultado concreto', value: 'red' },
      { text: 'Liberdade e espaço para criar', value: 'yellow' },
      { text: 'Estrutura, lógica e clareza', value: 'blue' },
      { text: 'Engajamento e harmonia nas relações', value: 'green' },
    ],
  },
  {
    id: 50,
    text: 'Como você garante a qualidade das suas entregas?',
    options: [
      { text: 'Trabalhando com ritmo ágil e assertivo', value: 'red' },
      { text: 'Trazendo renovação e ideias frescas', value: 'yellow' },
      { text: 'Por meio de revisão, controle e padrão elevado', value: 'blue' },
      { text: 'Com cuidado genuíno e atenção às pessoas', value: 'green' },
    ],
  },
];

const VALUE_TO_COLOR: Record<ChromaticOptionValue, ChromaticColorKey> = {
  red: 'Red',
  yellow: 'Yellow',
  blue: 'Blue',
  green: 'Green',
};

// Quadrantes alinhados exatamente aos 4 cantos da Matriz Cromática 5x5:
// Topo-Esquerdo: Vermelho (Colérico) | Topo-Direito: Amarelo (Sanguíneo)
// Base-Direita: Verde (Fleumático)   | Base-Esquerda: Azul (Melancólico)
const COLOR_QUADRANT_CENTRE: Record<ChromaticColorKey, number> = {
  Red: (-3 * Math.PI) / 4,    // 225 deg (Topo-Esquerdo)
  Yellow: -Math.PI / 4,       // 315 deg (Topo-Direito)
  Green: Math.PI / 4,         //  45 deg (Base-Direita)
  Blue: (3 * Math.PI) / 4,    // 135 deg (Base-Esquerda)
};

/** Interpolação bilinear RGB no mesmo espaço cromático da Matriz 5x5 (u: esq->dir, v: topo->base) */
export function interpolateChromaticHex(u: number, v: number): string {
  const cu = Math.max(0, Math.min(1, u));
  const cv = Math.max(0, Math.min(1, v));

  const [tlR, tlG, tlB] = CHROMATIC_COLORS_META.Red.rgb;
  const [trR, trG, trB] = CHROMATIC_COLORS_META.Yellow.rgb;
  const [blR, blG, blB] = CHROMATIC_COLORS_META.Blue.rgb;
  const [brR, brG, brB] = CHROMATIC_COLORS_META.Green.rgb;

  const topR = tlR * (1 - cu) + trR * cu;
  const topG = tlG * (1 - cu) + trG * cu;
  const topB = tlB * (1 - cu) + trB * cu;

  const botR = blR * (1 - cu) + brR * cu;
  const botG = blG * (1 - cu) + brG * cu;
  const botB = blB * (1 - cu) + brB * cu;

  const r = Math.round(topR * (1 - cv) + botR * cv);
  const g = Math.round(topG * (1 - cv) + botG * cv);
  const b = Math.round(topB * (1 - cv) + botB * cv);

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
}

/** Interpola a cor em um ângulo (em graus) e raio normalizado (0=centro, 1=borda) para a Roda Degradê */
export function interpolateWheelHex(angleDeg: number, radialNorm = 1): string {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  // Projeta o círculo unitário sobre o quadrado [-1, 1]^2 para atingir os 4 cantos puros nos 45°
  const maxAxis = Math.max(Math.abs(cos), Math.abs(sin)) || 1;
  const rClamped = Math.max(0, Math.min(1, radialNorm));
  const u = 0.5 + 0.5 * rClamped * (cos / maxAxis);
  const v = 0.5 + 0.5 * rClamped * (sin / maxAxis);
  return interpolateChromaticHex(u, v);
}

/** Resolve o arquétipo unificado (dos 8 posicionamentos), coordenadas e cor para Roda e Matriz */
export function resolveUnifiedChromaticPosition(
  percentages: Record<ChromaticColorKey, number>
): UnifiedChromaticPosition {
  const red = Math.max(0, Number(percentages.Red ?? 0));
  const yellow = Math.max(0, Number(percentages.Yellow ?? 0));
  const blue = Math.max(0, Number(percentages.Blue ?? 0));
  const green = Math.max(0, Number(percentages.Green ?? 0));
  const total = red + yellow + blue + green || 1;

  // Eixo X: Controlado [Red+Blue] (-1) -> Aberto [Yellow+Green] (+1)
  const x = (yellow + green - (red + blue)) / total;
  // Eixo Y: Assertivo [Red+Yellow] (-1) -> Receptivo [Blue+Green] (+1)
  const y = (blue + green - (red + yellow)) / total;

  const ranking = [...CHROMATIC_KEYS].sort(
    (a, b) => (percentages[b] ?? 0) - (percentages[a] ?? 0) || CHROMATIC_KEYS.indexOf(a) - CHROMATIC_KEYS.indexOf(b)
  );
  const dominant = ranking[0];

  const fallbackDegMap: Record<ChromaticColorKey, number> = {
    Red: 247.5,    // Diretor
    Yellow: 292.5, // Motivador
    Green: 22.5,   // Apoiador
    Blue: 157.5,   // Observador
  };

  const magnitude = Math.sqrt(x * x + y * y);
  let angleRad = magnitude > 0.0001 ? Math.atan2(y, x) : (fallbackDegMap[dominant] * Math.PI) / 180;
  let angleDeg = ((angleRad * 180) / Math.PI + 360) % 360;

  // Desempate caso o vetor caia exatamente na fronteira de 0°, 90°, 180°, 270°
  const archetype =
    CHROMATIC_EIGHT_ARCHETYPES.find((a) => angleDeg >= a.startDeg && angleDeg < a.endDeg) ||
    CHROMATIC_EIGHT_ARCHETYPES.find((a) => a.colorKey === dominant) ||
    CHROMATIC_EIGHT_ARCHETYPES[0];

  if (magnitude <= 0.0001) {
    angleDeg = archetype.centerDeg;
    angleRad = (angleDeg * Math.PI) / 180;
  }

  const row = Math.max(0, Math.min(4, Math.round(((y + 1) / 2) * 4)));
  const col = Math.max(0, Math.min(4, Math.round(((x + 1) / 2) * 4)));
  const horizontalPole = col < 2 ? 'Controlado' : col > 2 ? 'Aberto' : 'Equilibrado';
  const verticalPole = row < 2 ? 'Assertivo' : row > 2 ? 'Receptivo' : 'Equilibrado';
  const axesLabel = `${horizontalPole} · ${verticalPole}`;

  const u = (x + 1) / 2;
  const v = (y + 1) / 2;
  const hex = interpolateChromaticHex(u, v);

  return {
    archetype,
    x,
    y,
    angleDeg,
    angleRad,
    radius: Math.min(1, magnitude),
    hex,
    row,
    col,
    axesLabel,
  };
}

function toHarePercentages(weights: Record<ChromaticColorKey, number>): Record<ChromaticColorKey, number> {
  const total = CHROMATIC_KEYS.reduce((acc, k) => acc + (weights[k] || 0), 0);
  const result = { Red: 0, Yellow: 0, Blue: 0, Green: 0 };
  if (total <= 0) return result;

  const exact = CHROMATIC_KEYS.map((k) => ((weights[k] || 0) / total) * 100);
  const floors = exact.map(Math.floor);
  let remaining = 100 - floors.reduce((sum, v) => sum + v, 0);

  const order = CHROMATIC_KEYS.map((k, idx) => ({
    idx,
    remainder: exact[idx] - floors[idx],
  })).sort((a, b) => b.remainder - a.remainder || a.idx - b.idx);

  const bonus = new Set<number>();
  for (const entry of order) {
    if (remaining <= 0) break;
    bonus.add(entry.idx);
    remaining--;
  }

  CHROMATIC_KEYS.forEach((k, idx) => {
    result[k] = floors[idx] + (bonus.has(idx) ? 1 : 0);
  });
  return result;
}

function buildTypixResultFromCounts(
  counts: Record<ChromaticColorKey, number>,
  answered: number,
  isFallbackProjection = false
): TypixDiscoveryResult {
  const percentages = toHarePercentages(counts);
  const means = {
    Red: (percentages.Red / 100) * 6,
    Yellow: (percentages.Yellow / 100) * 6,
    Blue: (percentages.Blue / 100) * 6,
    Green: (percentages.Green / 100) * 6,
  };

  const ranking = [...CHROMATIC_KEYS].sort(
    (a, b) => counts[b] - counts[a] || CHROMATIC_KEYS.indexOf(a) - CHROMATIC_KEYS.indexOf(b)
  );
  const dominant = ranking[0];
  const secondary = ranking[1];

  const unified = resolveUnifiedChromaticPosition(percentages);
  const wheelPosition = {
    angle: unified.angleRad,
    radius: unified.radius,
  };

  const even = 25;
  const maxSpread = (200 * 3) / 16; // 37.5
  const meanAbsDev =
    CHROMATIC_KEYS.reduce((sum, k) => sum + Math.abs(percentages[k] - even), 0) / 4;
  const concentration = maxSpread > 0 ? Math.min(1, meanAbsDev / maxSpread) : 0;
  const spreadBand: 'balanced' | 'moderate' | 'focused' =
    concentration < 0.2 ? 'balanced' : concentration < 0.4 ? 'moderate' : 'focused';

  const separationGap = Math.max(0, percentages[dominant] - percentages[secondary]);
  const relativeGap = separationGap / even;
  const separationBand: 'tied' | 'close' | 'distinct' =
    relativeGap < 0.15 ? 'tied' : relativeGap < 0.4 ? 'close' : 'distinct';

  return {
    counts,
    percentages,
    means,
    answered,
    hasAnswers: answered > 0,
    dominant,
    secondary,
    ranking,
    wheelPosition,
    spreadBand,
    separationBand,
    separationGap,
    isFallbackProjection,
  };
}

export function scoreTypixDiscovery(
  answers: Record<number, ChromaticOptionValue>
): TypixDiscoveryResult {
  const counts: Record<ChromaticColorKey, number> = {
    Red: 0,
    Yellow: 0,
    Blue: 0,
    Green: 0,
  };
  let answered = 0;

  Object.values(answers).forEach((val) => {
    const color = VALUE_TO_COLOR[val];
    if (color) {
      counts[color] += 1;
      answered += 1;
    }
  });

  return buildTypixResultFromCounts(counts, answered, false);
}

export function deriveFallbackTypixFromTemperaments(scores: {
  colerico?: number;
  sanguineo?: number;
  melancolico?: number;
  fleumatico?: number;
}): TypixDiscoveryResult {
  const counts: Record<ChromaticColorKey, number> = {
    Red: Math.max(0, Number(scores.colerico ?? 0)),
    Yellow: Math.max(0, Number(scores.sanguineo ?? 0)),
    Blue: Math.max(0, Number(scores.melancolico ?? 0)),
    Green: Math.max(0, Number(scores.fleumatico ?? 0)),
  };
  const total = counts.Red + counts.Yellow + counts.Blue + counts.Green;
  return buildTypixResultFromCounts(counts, total > 0 ? total : 40, true);
}
