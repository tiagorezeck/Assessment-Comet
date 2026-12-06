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
        'Os dois temperamentos aparecem com força quase igual, misturando ritmos e qualidades no dia a dia.',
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
        'O temperamento principal guia a maioria das decisões, enquanto o segundo ajuda a equilibrar as reações.',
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
        'O temperamento principal aparece com bastante clareza no jeito de agir, e o segundo entra como apoio.',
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
        'O temperamento principal comanda quase todas as respostas, e o segundo aparece apenas em situações específicas.',
    };
  }
  return {
    id: 'extrema',
    title: 'Predominância Extrema na Dupla',
    rangeText: '90% a 100%',
    minPercent: 90,
    maxPercent: 100,
    description:
      'O temperamento principal domina quase toda a dupla, deixando o comportamento muito próximo de um perfil único.',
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
      'Iniciativa forte somada a uma fala aberta e expressiva.',
      'Liderança direta junto com facilidade para animar e envolver pessoas.',
      'Coragem, entusiasmo e boa capacidade de convencer para tirar projetos do papel.',
      'Rapidez para transformar ideias em ação e trazer o grupo junto.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Começar vs Concluir',
        description:
          'O Fogo empurra para começar logo, enquanto o Ar vive enxergando novas possibilidades. Isso pode fazer você abrir várias frentes sem terminar todas.',
      },
      {
        category: 'TENSÃO DE CONTROLE',
        title: 'Direção vs Aprovação Social',
        description:
          'A vontade do Colérico de mandar e resolver sozinho pode bater de frente com o desejo do Sanguíneo de agradar e ser bem aceito.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Ação Precipitada vs Planejamento',
        description:
          'Muita animação somada a excesso de confiança pode fazer você pular o planejamento e perceber riscos tarde demais.',
      },
      {
        category: 'TENSÃO DE RELACIONAMENTO',
        title: 'Intensidade Verbal vs Escuta Ativa',
        description:
          'Falar de modo muito direto e sem parar pode gerar atrito quando falta paciência para ouvir o outro lado.',
      },
    ],
    latentBehaviors: [
      'Facilidade para colocar projetos novos de pé em pouco tempo.',
      'Comunicação viva, convincente e capaz de motivar quem está por perto.',
      'Jeito firme para mobilizar colegas mesmo quando o prazo aperta.',
    ],
    risks: [
      'Impaciência com tarefas lentas ou muito repetitivas.',
      'Acúmulo de prioridades por querer abraçar ideias demais ao mesmo tempo.',
      'Desconforto quando alguém questiona suas decisões.',
    ],
    primaryDominantInterpretation:
      'Com o Colérico (Fogo) mais forte que o Sanguíneo (Ar), a pressa em decidir e comandar puxa a conversa. O cuidado aqui é não usar a fala de um jeito duro, apressado ou centralizador demais.',
    secondaryDominantInterpretation:
      'Com o Sanguíneo (Ar) mais forte que o Colérico (Fogo), a conversa, o carisma e a busca por contato vêm na frente. O cuidado é não espalhar energia em socializações demais e acabar adiando decisões importantes.',
    balancedInterpretation:
      'Com Colérico e Sanguíneo equilibrados, há boa soma entre ação e comunicação. O maior desafio é manter foco e constância até concluir o que foi aberto.',
    developmentGuidance: [
      'Escolher bem as prioridades e concluir o que já está aberto antes de puxar outra ideia.',
      'Ouvir com atenção o ponto de vista dos outros antes de fechar a decisão.',
      'Checar consequências práticas antes de agir no impulso.',
      'Dividir as etapas mais detalhadas com pessoas que tenham perfil mais metódico.',
    ],
  },

  // 2. FOGO + ÁGUA (COLÉRICO + FLEUMÁTICO)
  colerico_fleumatico: {
    pairKey: 'colerico_fleumatico',
    temp1: 'colerico',
    temp2: 'fleumatico',
    metaphor: 'A INTENSIDADE QUE ENCONTRA CONTROLE',
    complementarities: [
      'Decisão firme combinada com serenidade nos momentos tensos.',
      'Coragem para enfrentar problemas sem perder o equilíbrio.',
      'Capacidade de agir sob pressão mantendo a cabeça fria.',
      'Equilíbrio entre urgência para entregar e constância para sustentar o ritmo.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE RITMO',
        title: 'Urgência vs Estabilidade',
        description:
          'O Fogo pede resposta imediata, enquanto a Água prefere calma, passo firme e tranquilidade.',
      },
      {
        category: 'TENSÃO EMOCIONAL',
        title: 'Cobrança Forte vs Silêncio Interno',
        description:
          'Você pode alternar entre momentos de cobrança firme e fases em que prefere se afastar e ficar quieto.',
      },
      {
        category: 'TENSÃO DE CONTROLE',
        title: 'Comando Direto vs Evitar Conflitos',
        description:
          'A vontade de tomar a frente e resolver bate com o desejo do Fleumático de manter a paz e evitar discussões.',
      },
      {
        category: 'TENSÃO DE RELACIONAMENTO',
        title: 'Frustração Acumulada vs Reação Forte',
        description:
          'Guardar incômodos por muito tempo por causa do lado Fleumático pode acumular tensão até gerar uma reação ríspida do lado Colérico.',
      },
    ],
    latentBehaviors: [
      'Capacidade de conduzir crises mantendo o grupo calmo.',
      'Fôlego físico e mental para segurar rotinas longas.',
      'Jeito prático e direto de resolver problemas sem dramatizar.',
    ],
    risks: [
      'Parecer passivo por fora e, de repente, reagir com dureza.',
      'Dificuldade para combinar um ritmo meio-termo com a equipe.',
      'Guardar estresse por não falar na hora quando algo incomoda.',
    ],
    primaryDominantInterpretation:
      'Com o Colérico (Fogo) na frente do Fleumático (Água), você tende a cobrar ação e resultado com força. A calma fleumática funciona como um bom freio, desde que você dê espaço para ela aparecer.',
    secondaryDominantInterpretation:
      'Com o Fleumático (Água) na frente do Colérico (Fogo), você prioriza a paz e a estabilidade, mas precisa treinar se posicionar com mais firmeza para transformar boas decisões em ação.',
    balancedInterpretation:
      'Com Colérico e Fleumático equilibrados, você une iniciativa e autocontrole. O principal cuidado é alinhar o ritmo com quem trabalha perto e conversar sobre discordâncias antes que virem peso.',
    developmentGuidance: [
      'Definir prazos realistas tanto para começar quanto para terminar cada tarefa.',
      'Falar o que incomoda logo no começo, com calma e respeito.',
      'Direcionar a irritação para ajustar o processo, em vez de descontar nas pessoas.',
      'Dar um tempo curto para digerir informações antes de fazer cobranças.',
    ],
  },

  // 3. FOGO + TERRA (COLÉRICO + MELANCÓLICO)
  colerico_melancolico: {
    pairKey: 'colerico_melancolico',
    temp1: 'colerico',
    temp2: 'melancolico',
    metaphor: 'A FORÇA QUE GANHA ESTRUTURA',
    complementarities: [
      'Iniciativa corajosa somada a planejamento bem pensado.',
      'Vontade de entregar resultados fortes junto com olhar atento à análise.',
      'Disciplina, cuidado com detalhes e capacidade de executar com qualidade.',
      'Facilidade para transformar metas ambiciosas em rotinas que funcionam.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE RITMO',
        title: 'Rapidez de Execução vs Análise Detalhada',
        description:
          'O Fogo quer fazer logo, enquanto a Terra pede calma para conferir tudo antes de avançar.',
      },
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Cobrança por Prazo vs Perfeccionismo',
        description:
          'A pressa para entregar pode entrar em choque com a exigência do Melancólico de deixar tudo sem falhas.',
      },
      {
        category: 'TENSÃO DE CONTROLE',
        title: 'Centralização vs Dificuldade para Delegar',
        description:
          'A vontade de controlar tudo somada à dúvida se os outros vão fazer no mesmo padrão dificulta dividir tarefas.',
      },
      {
        category: 'TENSÃO DE MUDANÇA',
        title: 'Agir Rápido vs Travar na Análise',
        description:
          'Às vezes você age rápido antes de checar tudo; em outras horas, analisa tanto que demora para dar o primeiro passo.',
      },
    ],
    latentBehaviors: [
      'Habilidade para organizar rotinas e projetos exigentes.',
      'Persistência forte voltada para qualidade de entrega.',
      'Olhar atento para encontrar falhas e melhorar processos.',
    ],
    risks: [
      'Cobrança e crítica pesada consigo mesmo e com colegas.',
      'Desconforto quando os planos mudam de última hora.',
      'Sobrecarga por puxar responsabilidades que poderiam ser divididas.',
    ],
    primaryDominantInterpretation:
      'Com o Colérico (Fogo) mais forte que o Melancólico (Terra), você foca em velocidade, decisão rápida e cobrança de metas. O cuidado é não passar por cima de detalhes importantes na pressa.',
    secondaryDominantInterpretation:
      'Com o Melancólico (Terra) mais forte que o Colérico (Fogo), você prioriza planejamento, dados e acabamento. O risco é segurar decisões importantes por querer certeza absoluta.',
    balancedInterpretation:
      'Com Colérico e Melancólico equilibrados, há ótima força para planejar bem e executar com firmeza. O maior desafio é saber a hora de parar de ajustar e colocar o trabalho na rua.',
    developmentGuidance: [
      'Combinar critérios claros do que é uma entrega bem feita, sem buscar perfeição impossível.',
      'Definir um prazo limite para analisar antes de bater o martelo.',
      'Delegar aos poucos, explicando bem o que espera em cada etapa.',
      'Reconhecer o que já avançou, em vez de olhar só para o que faltou.',
    ],
  },

  // 4. AR + ÁGUA (SANGUÍNEO + FLEUMÁTICO)
  sanguineo_fleumatico: {
    pairKey: 'sanguineo_fleumatico',
    temp1: 'sanguineo',
    temp2: 'fleumatico',
    metaphor: 'A COMUNICAÇÃO QUE CRIA CONEXÃO',
    complementarities: [
      'Jeito caloroso de falar combinado com escuta paciente e atenta.',
      'Simpatia natural junto com habilidade para conciliar pessoas.',
      'Facilidade para acolher colegas, unir grupos e manter um clima agradável.',
      'Bom trânsito nas relações, diminuindo tensões do ambiente.',
    ],
    tensions: [
      {
        category: 'TENSÃO SOCIAL',
        title: 'Movimento Social vs Vontade de Sossego',
        description:
          'O gosto do Sanguíneo por gente e novidades bate de frente com a necessidade do Fleumático de paz e descanso.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Agradar a Todos vs Firmeza',
        description:
          'A vontade de manter todo mundo bem pode dificultar decisões que desagradem alguém.',
      },
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Muita Conversa vs Ação Prática',
        description:
          'Às vezes a conversa sobre o problema se estende bastante sem virar um passo prático de solução.',
      },
      {
        category: 'TENSÃO DE RELACIONAMENTO',
        title: 'Paz a Qualquer Preço vs Conversa Necessária',
        description:
          'Evitar qualquer atrito pode fazer você engolir coisas importantes que precisavam ser alinhadas.',
      },
    ],
    latentBehaviors: [
      'Capacidade de acalmar discussões em grupo sem tomar partido duro.',
      'Ambiente de trabalho leve e acolhedor ao redor.',
      'Comunicação gentil, agradável e fácil de acompanhar.',
    ],
    risks: [
      'Adiar conversas difíceis ou decisões mais duras.',
      'Ficar em cima do muro por medo de chatear alguém.',
      'Falta de firmeza ao dizer não ou colocar limites.',
    ],
    primaryDominantInterpretation:
      'Com o Sanguíneo (Ar) mais forte que o Fleumático (Água), você toma iniciativa para conversar, puxar assunto e movimentar as relações. O cuidado é ouvir na mesma medida em que fala e manter foco no objetivo.',
    secondaryDominantInterpretation:
      'Com o Fleumático (Água) mais forte que o Sanguíneo (Ar), você prefere ouvir, acolher e preservar a calma. O risco é se acomodar na rotina ou adiar posicionamentos necessários.',
    balancedInterpretation:
      'Com Sanguíneo e Fleumático equilibrados, você conversa bem e sabe ouvir. O maior aprendizado é sustentar a firmeza quando for preciso, mesmo que gere um pequeno desconforto no momento.',
    developmentGuidance: [
      'Deixar claros seus limites no trabalho e na vida pessoal.',
      'Treinar falar discordâncias com respeito e objetividade.',
      'Fechar reuniões e conversas sempre com quem faz o quê e até quando.',
      'Colocar datas claras para metas pessoais e cumprir o combinado.',
    ],
  },

  // 5. AR + TERRA (SANGUÍNEO + MELANCÓLICO)
  sanguineo_melancolico: {
    pairKey: 'sanguineo_melancolico',
    temp1: 'sanguineo',
    temp2: 'melancolico',
    metaphor: 'AS IDEIAS QUE GANHAM FORMA',
    complementarities: [
      'Criatividade aberta somada a olhar crítico e cuidadoso.',
      'Fala atraente e envolvente junto com conteúdo bem pensado.',
      'Capacidade de criar ideias novas e dar estrutura prática para elas.',
      'Equilíbrio entre explorar caminhos diferentes e cuidar dos detalhes.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE EXECUÇÃO',
        title: 'Ideias Novas vs Refinar o Que Existe',
        description:
          'O Ar quer pular logo para o próximo projeto, enquanto a Terra quer melhorar e terminar o que já começou.',
      },
      {
        category: 'TENSÃO DE RITMO',
        title: 'Espontaneidade vs Planejamento',
        description:
          'A vontade de improvisar entra em atrito com a necessidade melancólica de ter regras e ordem antes de começar.',
      },
      {
        category: 'TENSÃO EMOCIONAL',
        title: 'Vontade de Aparecer vs Autocrítica',
        description:
          'O gosto do Sanguíneo por reconhecimento bate com uma voz interna muito exigente do Melancólico.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Animação Inicial vs Dúvida Depois',
        description:
          'Você pode começar muito animado com uma ideia e logo depois ficar em dúvida se ela vai dar certo.',
      },
    ],
    latentBehaviors: [
      'Facilidade para explicar assuntos difíceis de um jeito vivo e claro.',
      'Criatividade somada a cuidado com qualidade.',
      'Boa leitura do público para criar projetos que marcam as pessoas.',
    ],
    risks: [
      'Altos e baixos de ânimo ao longo de um projeto.',
      'Desanimar no meio do caminho quando surgem problemas técnicos.',
      'Falar muito bem da ideia antes de conferir se os dados sustentam.',
    ],
    primaryDominantInterpretation:
      'Com o Sanguíneo (Ar) mais forte que o Melancólico (Terra), você brilha ao criar ideias, conversar e testar novidades. O cuidado é manter profundidade e constância na hora de executar.',
    secondaryDominantInterpretation:
      'Com o Melancólico (Terra) mais forte que o Sanguíneo (Ar), você foca mais na análise, na organização e no capricho. O risco é segurar boas ideias por medo de se expor antes da hora.',
    balancedInterpretation:
      'Com Sanguíneo e Melancólico equilibrados, você une criatividade e senso crítico. O maior desafio é escolher menos projetos e levar cada um até o fim.',
    developmentGuidance: [
      'Usar critérios simples para escolher quais ideias realmente valem seu tempo.',
      'Definir datas para testar versões iniciais na prática, sem esperar tudo ficar pronto.',
      'Aceitar que errar faz parte do aprendizado e não invalida o projeto.',
      'Terminar o que está em andamento antes de abrir uma nova frente.',
    ],
  },

  // 6. ÁGUA + TERRA (FLEUMÁTICO + MELANCÓLICO)
  fleumatico_melancolico: {
    pairKey: 'fleumatico_melancolico',
    temp1: 'fleumatico',
    temp2: 'melancolico',
    metaphor: 'A ESTABILIDADE QUE SUSTENTA O CRESCIMENTO',
    complementarities: [
      'Paciência tranquila combinada com análise cuidadosa das situações.',
      'Equilíbrio emocional junto com facilidade para organizar e planejar.',
      'Lealdade, cuidado constante e firmeza nas entregas de longo prazo.',
      'Capacidade rara de manter padrões altos com constância e sem alarde.',
    ],
    tensions: [
      {
        category: 'TENSÃO DE MUDANÇA',
        title: 'Segurança vs Resistência ao Novo',
        description:
          'A cautela do Fleumático somada ao cuidado do Melancólico pode aumentar bastante a resistência a mudanças.',
      },
      {
        category: 'TENSÃO DE DECISÃO',
        title: 'Prudência Demais vs Adiamento',
        description:
          'Pensar demais em cada risco possível pode atrasar decisões importantes.',
      },
      {
        category: 'TENSÃO EMOCIONAL',
        title: 'Guardar Tudo vs Falar o Que Sente',
        description:
          'Segurar preocupações por dentro em vez de conversar sobre elas pode gerar cansaço silencioso.',
      },
      {
        category: 'TENSÃO SOCIAL',
        title: 'Discrição vs Posicionamento Firme',
        description:
          'Preferir evitar atrito e ficar mais reservado pode diminuir sua presença em ambientes novos.',
      },
    ],
    latentBehaviors: [
      'Trabalho cuidadoso, preciso e com poucos erros.',
      'Constância silenciosa mesmo em fases difíceis.',
      'Bom senso, lealdade e confiança em relações duradouras.',
    ],
    risks: [
      'Permanecer em rotinas desgastadas só para não correr risco.',
      'Dificuldade para mostrar suas conquistas e opiniões em público.',
      'Acumular cansaço por excesso de autocrítica sem conversar com ninguém.',
    ],
    primaryDominantInterpretation:
      'Com o Fleumático (Água) mais forte que o Melancólico (Terra), você busca paz, estabilidade e adaptação calma. O cuidado é não deixar a zona de conforto impedir mudanças necessárias.',
    secondaryDominantInterpretation:
      'Com o Melancólico (Terra) mais forte que o Fleumático (Água), você foca em planejamento, análise e qualidade. O risco é adiar escolhas importantes por excesso de cautela.',
    balancedInterpretation:
      'Com Fleumático e Melancólico equilibrados, há muita solidez, profundidade e constância. O desafio é evitar que a busca por segurança acabe virando imobilidade.',
    developmentGuidance: [
      'Definir prazos claros para decidir, mesmo sem ter 100% de garantia.',
      'Fazer pequenos ajustes e testes novos na rotina aos poucos.',
      'Conversar com pessoas de confiança sobre suas preocupações em vez de guardar tudo.',
      'Separar riscos reais, baseados em fatos, de medos imaginados.',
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
