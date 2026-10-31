import { TemperamentKey } from './original/temperamentProfilesData';

export interface ElementInfo {
  name: string;
  element: string;
  elementIcon: string;
  color: string;
  bgHex: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const ELEMENT_MAPPING: Record<TemperamentKey, ElementInfo> = {
  colerico: {
    name: 'Colérico',
    element: 'Fogo',
    elementIcon: '🔥',
    color: '#EF4444',
    bgHex: 'rgba(239, 68, 68, 0.15)',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/40',
    badgeText: 'text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-300 dark:border-rose-800',
  },
  sanguineo: {
    name: 'Sanguíneo',
    element: 'Ar',
    elementIcon: '💨',
    color: '#F59E0B',
    bgHex: 'rgba(245, 158, 11, 0.15)',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/40',
    badgeText: 'text-amber-700 dark:text-amber-300',
    badgeBorder: 'border-amber-300 dark:border-amber-800',
  },
  melancolico: {
    name: 'Melancólico',
    element: 'Terra',
    elementIcon: '⛰️',
    color: '#3B82F6',
    bgHex: 'rgba(59, 130, 246, 0.15)',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/40',
    badgeText: 'text-blue-700 dark:text-blue-300',
    badgeBorder: 'border-blue-300 dark:border-blue-800',
  },
  fleumatico: {
    name: 'Fleumático',
    element: 'Água',
    elementIcon: '🌊',
    color: '#10B981',
    bgHex: 'rgba(16, 185, 129, 0.15)',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-300 dark:border-emerald-800',
  },
};

export type TensionCategory =
  | 'TENSÃO DE RITMO'
  | 'TENSÃO DE DECISÃO'
  | 'TENSÃO SOCIAL'
  | 'TENSÃO DE CONTROLE'
  | 'TENSÃO EMOCIONAL'
  | 'TENSÃO DE EXECUÇÃO'
  | 'TENSÃO DE RELACIONAMENTO'
  | 'TENSÃO DE MUDANÇA';

export interface TensionItem {
  category: TensionCategory;
  title: string;
  description: string;
}

export interface PredominanceBand {
  id: 'equilibrada' | 'moderada' | 'acentuada' | 'muito_forte' | 'extrema';
  title: string;
  rangeText: string;
  minPercent: number;
  maxPercent: number;
  description: string;
}

export function getPredominanceBand(relativePercent: number): PredominanceBand {
  const p = Math.max(50, Math.min(100, relativePercent));
  if (p < 55) {
    return {
      id: 'equilibrada',
      title: 'Combinação Praticamente Equilibrada',
      rangeText: '50% a 54,9%',
      minPercent: 50,
      maxPercent: 54.9,
      description:
        'Ambos os temperamentos participam com forças quase idênticas na dupla, gerando uma integração contínua de forças e ritmos.',
    };
  }
  if (p < 65) {
    return {
      id: 'moderada',
      title: 'Predominância Moderada',
      rangeText: '55% a 64,9%',
      minPercent: 55,
      maxPercent: 64.9,
      description:
        'O temperamento principal orienta as decisões primárias, mantendo o temperamento secundário como um moderador ativo.',
    };
  }
  if (p < 75) {
    return {
      id: 'acentuada',
      title: 'Predominância Acentuada',
      rangeText: '65% a 74,9%',
      minPercent: 65,
      maxPercent: 74.9,
      description:
        'O temperamento principal dita com clareza a postura dominante, enquanto o secundário atua como recurso complementar secundário.',
    };
  }
  if (p < 90) {
    return {
      id: 'muito_forte',
      title: 'Predominância Muito Forte',
      rangeText: '75% a 89,9%',
      minPercent: 75,
      maxPercent: 89.9,
      description:
        'O temperamento principal rege quase a totalidade das respostas comportamentais, com o secundário manifestando-se apenas pontualmente.',
    };
  }
  return {
    id: 'extrema',
    title: 'Predominância Extrema na Dupla',
    rangeText: '90% a 100%',
    minPercent: 90,
    maxPercent: 100,
    description:
      'O temperamento principal domina praticamente a totalidade da dupla, aproximando o comportamento de um perfil puro.',
  };
}

export interface TemperamentCombinationMatrix {
  pairKey: string; // Ex: 'colerico_sanguineo'
  temp1: TemperamentKey;
  temp2: TemperamentKey;
  metaphor: string; // Ex: 'A CHAMA QUE GANHA MOVIMENTO'
  complementarities: string[];
  tensions: TensionItem[];
  latentBehaviors: string[];
  risks: string[];
  primaryDominantInterpretation: string; // Quando Temp1 predomina
  secondaryDominantInterpretation: string; // Quando Temp2 predomina
  balancedInterpretation: string; // Quando equilibrado (50%-54.9%)
  developmentGuidance: string[];
}

// ─────────────────────────────────────────────────────────────────────────────
// MATRIZ OFICIAL DAS SEIS COMBINAÇÕES ENTRE OS 4 ELEMENTOS / TEMPERAMENTOS
// ─────────────────────────────────────────────────────────────────────────────
export const OFFICIAL_PAIR_MATRICES: Record<string, TemperamentCombinationMatrix> = {
  // 1. FOGO + AR (COLÉRICO + SANGUÍNEO)
  colerico_sanguineo: {
    pairKey: 'colerico_sanguineo',
    temp1: 'colerico',
    temp2: 'sanguineo',
    metaphor: 'A CHAMA QUE GANHA MOVIMENTO',
    complementarities: [
      'Iniciativa aliada à comunicação expressiva.',
      'Liderança arrojada aliada à capacidade de mobilizar e motivar pessoas.',
      'Coragem, entusiasmo, persuasão e energia contagiante para iniciar projetos.',
      'Facilidade potencial para transformar ideias em ação imediata e envolver a equipe.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Começar vs Concluir',
        description:
          'O fogo impulsiona para a ação imediata, enquanto o ar busca constantemente novas alternativas, podendo levar ao início de muitos projetos sem a finalização de todos.',
      },
      {
        category: 'TENSÃO DE CONTROLE',
        title: 'Direção vs Aprovação Social',
        description:
          'A necessidade colérica de comandar com autonomia entra em fricção com o desejo sanguíneo de interagir, agradar e receber validação.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Ação Precipitada vs Planejamento',
        description:
          'O entusiasmo contagiante e a autoconfiança elevada podem atropelar o planejamento detalhado e levar à subestimação de riscos operacionais.',
      },
      {
        category: 'TENSÃO DE RELACIONAMENTO',
        title: 'Intensidade Verbal vs Escuta Ativa',
        description:
          'A combinação de diretividade com alta expressividade verbal pode provocar atritos quando falta escuta paciente diante do interlocutor.',
      },
    ],
    latentBehaviors: [
      'Início veloz de projetos de alta visibilidade.',
      'Comunicação enérgica, persuasiva e inspiradora.',
      'Capacidade de mover grupos e engajar aliados sob pressão.',
    ],
    risks: [
      'Impaciência com processos lentos ou rotineiros.',
      'Superposição de prioridades por excesso de ideias simultâneas.',
      'Desconforto ao receber críticas à sua liderança.',
    ],
    primaryDominantInterpretation:
      'Com o Colérico (Fogo) predominando sobre o Sanguíneo (Ar), a ação, a tomada de decisão rápida e a liderança direta conduzem a comunicação. O principal risco é utilizar a comunicação de forma excessivamente imperativa, impaciente ou centralizadora.',
    secondaryDominantInterpretation:
      'Com o Sanguíneo (Ar) predominando sobre o Colérico (Fogo), a sociabilidade, o entusiasmo contagiante e o carisma persuasivo conduzem a iniciativa. O principal risco é dispersar energia em interações sociais excessivas e adiar decisões mais rígidas.',
    balancedInterpretation:
      'Com a dupla Colérico–Sanguíneo equilibrada, há excelente sinergia entre mobilização e comunicação. O maior desafio consiste em cultivar foco sustentado, disciplina de acompanhamento e continuidade até a conclusão.',
    developmentGuidance: [
      'Priorizar rigorosamente os projetos abertos antes de iniciar novas ideias.',
      'Praticar a escuta ativa atenta antes de tomar decisões finais.',
      'Mapear e verificar consequências práticas antes de agir por impulso.',
      'Delegar a execução detalhada a perfis mais analíticos ou constantes.',
    ],
  },

  // 2. FOGO + ÁGUA (COLÉRICO + FLEUMÁTICO)
  colerico_fleumatico: {
    pairKey: 'colerico_fleumatico',
    temp1: 'colerico',
    temp2: 'fleumatico',
    metaphor: 'A INTENSIDADE QUE ENCONTRA RESISTÊNCIA E CONTROLE',
    complementarities: [
      'Decisão firme combinada com serenidade emocional.',
      'Coragem de enfrentamento associada à capacidade de manter a estabilidade.',
      'Potencial elevado para agir sob forte pressão sem perder a prudência.',
      'Capacidade estratégica de equilibrar a urgência de entrega com a continuidade do ritmo.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE RITMO',
        title: 'Urgência vs Estabilidade',
        description:
          'O fogo exige rapidez e resposta imediata, enquanto a água busca preservar a tranquilidade e a constância gradual.',
      },
      {
        category: 'TENSÃO EMOCIONAL',
        title: 'Pressão Dera vs Contenção Silenciosa',
        description:
          'A pessoa pode alternar entre momentos de cobrança intensa e períodos de afastamento silencioso.',
      },
      {
        category: 'TENSÃO DE CONTROLE',
        title: 'Comando Directo vs Evitação de Conflitos',
        description:
          'O impulso de controlar os acontecimentos colide com o desejo fleumático de evitar confrontos e manter a paz.',
      },
      {
        category: 'TENSÃO DE RELACIONAMENTO',
        title: 'Frustração Acumulada vs Explosão',
        description:
          'A contenção prolongada de incômodos pelo lado fleumático pode acumular tensão interna e resultar em reações coléricas desmedidas.',
      },
    ],
    latentBehaviors: [
      'Habilidade para liderar crises preservando a calma da equipe.',
      'Resistência física e mental para suportar jornadas longas.',
      'Postura pragmática e focado na resolução rápida de problemas.',
    ],
    risks: [
      'Passividade aparente seguida de momentos de rigor excessivo.',
      'Dificuldade para negociar ritmos intermediários com a equipe.',
      'Acúmulo insustentável de estresse por não expressar discordâncias a tempo.',
    ],
    primaryDominantInterpretation:
      'Com o Colérico (Fogo) em predominância sobre o Fleumático (Água), a pessoa tende a pressionar com intensidade por ação e resultados. A serenidade fleumática atua como um freio útil, desde que não seja ignorada ou sufocada.',
    secondaryDominantInterpretation:
      'Com o Fleumático (Água) em predominância sobre o Colérico (Fogo), a pessoa prioriza a preservação da estabilidade e da harmonia, mas precisará desenvolver maior assertividade voluntária para transformar decisões em ação concreta.',
    balancedInterpretation:
      'Com a dupla Colérico–Fleumático equilibrada, há notável integração entre iniciativa e autocontrole. O desafio central é negociar ritmos de trabalho e alinhar discordâncias sem acumular ressentimentos silenciosos.',
    developmentGuidance: [
      'Estabelecer prazos claros e realistas tanto para o início quanto para o término das tarefas.',
      'Comunicar insatisfações ou incômodos em estágio inicial para evitar acúmulos.',
      'Evitar reações emotivas bruscas canalizando a energia para soluções organizadas.',
      'Respeitar a necessidade de tempo de digestão das informações antes de cobranças.',
    ],
  },

  // 3. FOGO + TERRA (COLÉRICO + MELANCÓLICO)
  colerico_melancolico: {
    pairKey: 'colerico_melancolico',
    temp1: 'colerico',
    temp2: 'melancolico',
    metaphor: 'A FORÇA QUE GANHA ESTRUTURA',
    complementarities: [
      'Iniciativa ousada combinada com planejamento estratégico meticuloso.',
      'Forte orientação a resultados expressivos associada à capacidade analítica profunda.',
      'Elevada disciplina, rigor conceitual, precisão de detalhes e capacidade de execução impecável.',
      'Potencial para transformar visão ambiciosa em processos operacionais altamente consistentes.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE RITMO',
        title: 'Rapidez de Execução vs Análise Detalhada',
        description:
          'O fogo busca velocidade nos resultados, enquanto a terra exige rigorosa verificação e checagem prévia de variáveis.',
      },
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Cobrança por Resultados vs Perfeccionismo',
        description:
          'A exigência por entregas rápidas pode entrar em choque com o padrão melancólico de qualidade e perfeição.',
      },
      {
        category: 'TENSÃO DE CONTROLE',
        title: 'Centralização vs Dificuldade de Delegação',
        description:
          'A necessidade de controle aliada à desconfiança quanto ao padrão de terceiros dificulta a delegação eficaz.',
      },
      {
        category: 'TENSÃO DE MUDANÇA',
        title: 'Ação Precipitada vs Excesso de Análise',
        description:
          'A pessoa pode oscilar entre agir impulsivamente antes de analisar e travar em excesso de análise antes de dar o primeiro passo.',
      },
    ],
    latentBehaviors: [
      'Capacidade excepcional de estruturação de processos exigentes.',
      'Determinação inflexível voltada à alta qualidade de entregas.',
      'Visão crítica apurada para detectar falhas e otimizar rotinas.',
    ],
    risks: [
      'Rigor e crítica excessivos com colaboradores e consigo mesmo.',
      'Dificuldade de flexibilização diante de mudanças de rota involuntárias.',
      'Sobrecarregar-se ao assumir responsabilidades que poderiam ser distribuídas.',
    ],
    primaryDominantInterpretation:
      'Com o Colérico (Fogo) em predominância sobre o Melancólico (Terra), a pessoa tende a focar na execução rápida, decisão autônoma e cobrança de metas. O maior risco é avançar velozmente sem considerar detalhes técnicos cruciais.',
    secondaryDominantInterpretation:
      'Com o Melancólico (Terra) em predominância sobre o Colérico (Fogo), a pessoa prioriza o planejamento profundo, a análise de dados e o perfeccionismo. O risco é retardar decisões estratégicas por hiper-análise.',
    balancedInterpretation:
      'Com a dupla Colérico–Melancólico equilibrada, há notável potência para unir planejamento de alto nível à execução firme. O desafio principal é definir o limiar entre o excelente necessário e o perfeito inatingível.',
    developmentGuidance: [
      'Estabelecer critérios objetivos de "concluído com qualidade" para conter o perfeccionismo.',
      'Fixar um tempo-limite rígido para fase de análise antes da tomada de decisão.',
      'Praticar a delegação gradual acompanhada de rotinas de suporte claras.',
      'Celebrar conquistas intermediárias em vez de focar exclusivamente nas falhas.',
    ],
  },

  // 4. AR + ÁGUA (SANGUÍNEO + FLEUMÁTICO)
  sanguineo_fleumatico: {
    pairKey: 'sanguineo_fleumatico',
    temp1: 'sanguineo',
    temp2: 'fleumatico',
    metaphor: 'A COMUNICAÇÃO QUE CRIA CONEXÃO',
    complementarities: [
      'Expressividade calorosa associada a uma escuta atenta e empática.',
      'Sociabilidade destacada aliada à diplomacia conciliadora.',
      'Capacidade natural para acolher pessoas, integrar equipes e promover o ambiente cooperativo.',
      'Facilidade de relacionamento interpessoal com redução de tensões ambientais.',
    ],
    tensions: [
      {
        category: 'TENSÃO SOCIAL',
        title: 'Expansão Social vs Necessidade de Tranquilidade',
        description:
          'O desejo sanguíneo por agitação e novidades sociais colide com a preferência fleumática por paz e recolhimento.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Aprovação Social vs Assertividade',
        description:
          'A busca intensa por manter o bom clima interpessoal pode dificultar a tomada de posicionamentos impopulares.',
      },
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Conversa sem Ação vs Resolução Efetiva',
        description:
          'Existe a tendência de dialogar prolongadamente sobre os problemas sem avançar para medidas práticas de solução.',
      },
      {
        category: 'TENSÃO DE RELACIONAMENTO',
        title: 'Harmonia a Todo Custo vs Confronto Necessário',
        description:
          'A evitação de conflitos pode levar a pessoa a engolir discordâncias essenciais para o crescimento.',
      },
    ],
    latentBehaviors: [
      'Mediação pacífica de conflitos em grupos.',
      'Ambiente de trabalho acolhedor e com baixa tensão.',
      'Comunicação leve, agradável e altamente empática.',
    ],
    risks: [
      'Procrastinação de decisões duras ou conversas difíceis.',
      'Indecisão provocada pelo receio de desagradar envolvidos.',
      'Falta de firmeza ao estabelecer limites com terceiros.',
    ],
    primaryDominantInterpretation:
      'Com o Sanguíneo (Ar) predominando sobre o Fleumático (Água), a pessoa busca proativamente interagir, expressar ideias e movimentar relacionamentos. O risco é falar mais do que escutar ou desviar-se de conversas estruturadas.',
    secondaryDominantInterpretation:
      'Com o Fleumático (Água) predominando sobre o Sanguíneo (Ar), a pessoa tende a escutar mais, acolher e preservar a estabilidade. O risco é acomodar-se na zona de conforto ou adiar posicionamentos indispensáveis.',
    balancedInterpretation:
      'Com a dupla Sanguíneo–Fleumático equilibrada, ocorre harmoniosa integração entre expressão e escuta. O grande desafio é cultivar a firmeza assertiva sem medo de quebrar momentaneamente a harmonia interpessoal.',
    developmentGuidance: [
      'Estabelecer limites claros em relações profissionais e pessoais.',
      'Treinar a comunicação de discordâncias com respeito e firmeza.',
      'Mapear reuniões de modo a converter diálogos informais em decisões e planos de ação.',
      'Definir metas pessoais com prazos inegociáveis.',
    ],
  },

  // 5. AR + TERRA (SANGUÍNEO + MELANCÓLICO)
  sanguineo_melancolico: {
    pairKey: 'sanguineo_melancolico',
    temp1: 'sanguineo',
    temp2: 'melancolico',
    metaphor: 'AS IDEIAS QUE GANHAM FORMA',
    complementarities: [
      'Criatividade aberta e expansiva associada à análise crítica minuciosa.',
      'Comunicação atraente e persuasiva combinada com profundidade de conteúdo.',
      'Capacidade de concepção de ideias com boa estruturação técnica e documental.',
      'Equilíbrio entre exploração de soluções inovadoras e atenção aos detalhes práticos.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Geração de Novas Ideias vs Aperfeiçoamento',
        description:
          'O ar tende a pular para novos conceitos enquanto a terra permanece focada em refinar e corrigir os projetos anteriores.',
      },
      {
        category: 'TENSÃO DE RITMO',
        title: 'Espontaneidade vs Planejamento Rigoroso',
        description:
          'O impulso de agir de forma improvisada entra em atrito com a necessidade melancólica de regras e ordem prévia.',
      },
      {
        category: 'TENSÃO EMOCIONAL',
        title: 'Desejo de Palco vs Autocrítica Severa',
        description:
          'A necessidade sanguínea de reconhecimento contrasta com a voz interna melancólica altamente crítica.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Entusiasmo Inicial vs Dúvidas Posteriores',
        description:
          'A pessoa pode passar rapidamente do otimismo contagiante para a hesitação sobre a viabilidade da ideia.',
      },
    ],
    latentBehaviors: [
      'Capacidade de traduzir teorias complexas em apresentações envolventes.',
      'Inovação aliada ao rigor de qualidade.',
      'Sensibilidade para entender públicos e criar conceitos marcantes.',
    ],
    risks: [
      'Oscilações de ânimo e engajamento durante a jornada.',
      'Abandonar iniciativas no meio do caminho ao surgirem dificuldades técnicas.',
      'Excesso de retórica sem a devida comprovação dos dados.',
    ],
    primaryDominantInterpretation:
      'Com o Sanguíneo (Ar) predominando sobre o Melancólico (Terra), a pessoa se destaca na exploração de ideias, comunicação e experimentação social. O risco é perder profundidade durante o processo de execução.',
    secondaryDominantInterpretation:
      'Com o Melancólico (Terra) predominando sobre o Sanguíneo (Ar), a pessoa foca na análise detalhada, organização e busca por perfeição. O risco é restringir a inovação por receio da exposição antes da hora.',
    balancedInterpretation:
      'Com a dupla Sanguíneo–Melancólico equilibrada, combina-se de forma única a criatividade à capacidade analítica. O maior desafio é manter constância na escolha e finalização dos projetos.',
    developmentGuidance: [
      'Definir critérios objetivos para selecionar quais ideias realmente merecem ser desenvolvidas.',
      'Fixar datas para apresentação de versões preliminares (MPVs).',
      'Aceitar que a imperfeição faz parte do processo de aprendizado prático.',
      'Concluir os compromissos vigentes antes de abrir novas frentes de trabalho.',
    ],
  },

  // 6. ÁGUA + TERRA (FLEUMÁTICO + MELANCÓLICO)
  fleumatico_melancolico: {
    pairKey: 'fleumatico_melancolico',
    temp1: 'fleumatico',
    temp2: 'melancolico',
    metaphor: 'A ESTABILIDADE QUE SUSTENTA O CRESCIMENTO',
    complementarities: [
      'Paciência inabalável combinada com análise profunda das situações.',
      'Estabilidade emocional aliada à capacidade de organização e planejamento.',
      'Elevada confiabilidade, lealdade, cuidado constante e constância operacional.',
      'Potencial excepcional para preservar padrões de excelência e conduzir processos de longo prazo.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE MUDANÇA',
        title: 'Busca por Segurança vs Resistência à Mudança',
        description:
          'A junção da cautela fleumática com a rigidez melancólica pode intensificar fortemente a hesitação diante de transformações.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Prudência Excessiva vs Adiamento de Decisões',
        description:
          'A constante avaliação de riscos e reflexão prolongada pode estagnar a tomada de decisão crítica.',
      },
      {
        category: 'TENSÃO EMOCIONAL',
        title: 'Contenção Interna vs Dificuldade de Expressão',
        description:
          'A tendência de internalizar preocupações em vez de comunicá-las pode gerar isolamento e sobrecarga silenciosa.',
      },
      {
        category: 'TENSÃO SOCIAL',
        title: 'Reserva vs Falta de Assertividade Externa',
        description:
          'A preferência por evitar atritos aliada ao recolhimento pode diminuir a proatividade em novas situações ou redes de contato.',
      },
    ],
    latentBehaviors: [
      'Trabalho minucioso de alta precisão e baixo índice de erros.',
      'Constância e perseverança silenciosa em ambientes desafiadores.',
      'Sensatez, lealdade e confiabilidade em parcerias de longo prazo.',
    ],
    risks: [
      'Acomodação em rotinas obsoletas por aversão ao risco.',
      'Dificuldade para expor conquistas e opiniões publicamente.',
      'Acumular estresse por excesso de autocrítica sem válvula de escape.',
    ],
    primaryDominantInterpretation:
      'Com o Fleumático (Água) em predominância sobre o Melancólico (Terra), a pessoa tende a priorizar a paz, a estabilidade e a adaptação serena. O maior risco é evitar mudanças necessárias por comodismo.',
    secondaryDominantInterpretation:
      'Com o Melancólico (Terra) em predominância sobre o Fleumático (Água), a pessoa foca no planejamento detalhado, na análise crítica e no perfeccionismo. O risco é adiar decisões por excesso de cautela.',
    balancedInterpretation:
      'Com a dupla Fleumático–Melancólico equilibrada, há notável solidez, profundidade e constância. O grande desafio é impedir que o desejo de segurança e organização resulte em estagnação comportamental.',
    developmentGuidance: [
      'Estabelecer prazos inegociáveis para tomada de decisões diante da incerteza.',
      'Introduzir pequenas mudanças e experimentos graduais na rotina diária.',
      'Praticar a comunicação aberta e tempestiva de preocupações e sentimentos.',
      'Distinguir com clareza entre riscos reais baseados em fatos e receios hipotéticos.',
    ],
  },
};

// Helper para obter a matriz correta e orientada segundo a dupla de temperamentos
export function getTemperamentPairMatrix(
  primary: TemperamentKey,
  secondary: TemperamentKey
): {
  matrix: TemperamentCombinationMatrix;
  temp1: TemperamentKey;
  temp2: TemperamentKey;
  temp1Element: ElementInfo;
  temp2Element: ElementInfo;
  isFlipped: boolean;
} {
  const p1 = primary || 'colerico';
  const p2 = secondary && secondary !== p1 ? secondary : getFallbackSecondary(p1);

  const directKey = `${p1}_${p2}`;
  const reverseKey = `${p2}_${p1}`;

  let matrix = OFFICIAL_PAIR_MATRICES[directKey];
  let isFlipped = false;

  if (!matrix) {
    matrix = OFFICIAL_PAIR_MATRICES[reverseKey];
    isFlipped = true;
  }

  // Fallback seguro se não encontrar (ex: empate exato ou chave inesperada)
  if (!matrix) {
    matrix = OFFICIAL_PAIR_MATRICES['colerico_sanguineo'];
  }

  const temp1 = p1;
  const temp2 = p2;

  return {
    matrix,
    temp1,
    temp2,
    temp1Element: ELEMENT_MAPPING[temp1],
    temp2Element: ELEMENT_MAPPING[temp2],
    isFlipped,
  };
}

function getFallbackSecondary(primary: TemperamentKey): TemperamentKey {
  const all: TemperamentKey[] = ['colerico', 'sanguineo', 'melancolico', 'fleumatico'];
  return all.find((k) => k !== primary) || 'sanguineo';
}
