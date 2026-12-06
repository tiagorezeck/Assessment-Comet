import { PillarInfo, TipsCategoryKey } from '../types/perma';

export const PILLARS_INFO: Record<TipsCategoryKey, PillarInfo> = {
  pos: {
    key: 'pos',
    letter: 'P',
    name: 'Emoções Positivas',
    englishName: 'Positive Emotion',
    tagline: 'Cultivar alegria, gratidão, serenidade e otimismo realista.',
    color: 'from-amber-400 to-orange-500',
    gradient: 'bg-gradient-to-r from-amber-500 to-orange-500',
    bgLight: 'bg-amber-50/90 text-amber-900 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30',
    borderColor: 'border-amber-500',
    textColor: 'text-amber-700 dark:text-amber-400',
    iconName: 'Smile',
    description:
      'As emoções positivas vão além do prazer imediato: segundo a teoria de Barbara Fredrickson, elas ampliam a flexibilidade de pensamento, reduzem os efeitos do estresse no corpo e fortalecem recursos psicológicos duradouros.',
    tips: [
      {
        title: 'Saborear o Presente',
        points: [
          'Pratique desacelerar intencionalmente durante prazeres simples (um café, uma caminhada, uma música), prestando atenção nas sensações sem olhar o celular.',
          'Adote o exercício "Três Coisas Boas" (Seligman): antes de dormir, anote 3 acontecimentos positivos do dia e o que ajudou a torná-los possíveis.',
          'Crie pausas curtas de 5 minutos entre blocos de trabalho para respirar fundo e recuperar a calma emocional.',
        ],
      },
      {
        title: 'Gratidão e Otimismo Pé no Chão',
        points: [
          'Envie uma mensagem específica de agradecimento a alguém cujo esforço muitas vezes passa despercebido.',
          'Ao enfrentar contratempos, separe o que depende de você agora do que não está ao seu alcance, evitando conclusões catastróficas.',
          'Reduza a exposição automática a notícias e redes sociais logo ao acordar ou antes de dormir.',
        ],
      },
    ],
  },
  eng: {
    key: 'eng',
    letter: 'E',
    name: 'Engajamento & Flow',
    englishName: 'Engagement',
    tagline: 'Imersão profunda em desafios compatíveis com suas forças pessoais.',
    color: 'from-cyan-400 to-blue-600',
    gradient: 'bg-gradient-to-r from-cyan-500 to-blue-600',
    bgLight: 'bg-cyan-50/90 text-cyan-900 border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/30',
    borderColor: 'border-cyan-500',
    textColor: 'text-cyan-700 dark:text-cyan-400',
    iconName: 'Flame',
    description:
      'O engajamento psicológico (estado de Flow, descrito por Mihaly Csikszentmihalyi) surge quando nossas habilidades encontram um desafio estimulante na medida certa, gerando foco total, curiosidade e a sensação de que o tempo passou rápido.',
    tips: [
      {
        title: 'Equilíbrio entre Desafio e Habilidade',
        points: [
          'Se uma tarefa parece entediante, traga um elemento novo, um prazo curto ou um jeito melhor de fazer; se gera ansiedade, divida a tarefa em passos menores.',
          'Identifique suas 5 principais forças pessoais (curiosidade, criatividade, análise, persistência, empatia) e use uma delas de um jeito diferente nesta semana.',
        ],
      },
      {
        title: 'Rotina de Foco Profundo',
        points: [
          'Reserve blocos protegidos de 45 a 60 minutos sem notificações ou trocas constantes de tela para tarefas que exigem concentração.',
          'Retome atividades manuais ou práticas (música, culinária, esporte, escrita, jardinagem) que pedem presença ativa, e não apenas consumo passivo de telas.',
        ],
      },
    ],
  },
  rel: {
    key: 'rel',
    letter: 'R',
    name: 'Relacionamentos Positivos',
    englishName: 'Relationships',
    tagline: 'Vínculos de confiança, apoio mútuo e presença genuína.',
    color: 'from-pink-400 to-rose-600',
    gradient: 'bg-gradient-to-r from-pink-500 to-rose-600',
    bgLight: 'bg-rose-50/90 text-rose-900 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30',
    borderColor: 'border-rose-500',
    textColor: 'text-rose-700 dark:text-rose-400',
    iconName: 'Users',
    description:
      'Pesquisas que acompanham pessoas ao longo de décadas mostram que a qualidade das relações com família, amigos e comunidade é um dos fatores mais fortes para a saúde física, a clareza mental e a satisfação com a vida.',
    tips: [
      {
        title: 'Escuta Ativa e Celebração Conjunta',
        points: [
          'Quando alguém próximo contar uma boa notícia, demonstre entusiasmo verdadeiro e faça perguntas sobre a conquista. Esse cuidado fortalece o vínculo tanto quanto apoiar nos dias difíceis.',
          'Pratique estar presente, sem celular por perto, em jantares, cafés ou conversas importantes.',
        ],
      },
      {
        title: 'Cuidado Contínuo com Sua Rede de Apoio',
        points: [
          'Não espere uma crise para retomar contatos importantes: mande uma mensagem sincera para um amigo ou familiar com quem não conversa há semanas.',
          'Compartilhe dificuldades de forma honesta com pessoas de confiança. Pedir ajuda aproxima quem gosta de você e diminui a sensação de estar sozinho.',
        ],
      },
    ],
  },
  mea: {
    key: 'mea',
    letter: 'M',
    name: 'Sentido & Propósito',
    englishName: 'Meaning',
    tagline: 'Coerência entre seus valores diários e uma contribuição maior.',
    color: 'from-purple-400 to-indigo-600',
    gradient: 'bg-gradient-to-r from-purple-500 to-indigo-600',
    bgLight: 'bg-purple-50/90 text-purple-900 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30',
    borderColor: 'border-purple-500',
    textColor: 'text-purple-700 dark:text-purple-400',
    iconName: 'Compass',
    description:
      'O sentido de vida nasce da percepção de pertencer e contribuir para algo maior do que o próprio interesse imediato, seja por meio de uma causa, da família, do conhecimento, da arte ou do apoio à comunidade.',
    tips: [
      {
        title: 'Alinhamento entre Valores e Rotina',
        points: [
          'Escolha 3 valores pessoais essenciais para você e observe quanto tempo da sua semana atual realmente reflete esses valores.',
          'Reajuste parte das suas tarefas no trabalho ou nos estudos para deixar mais visível quem é beneficiado pelo que você faz.',
        ],
      },
      {
        title: 'Serviço e Contribuição Concreta',
        points: [
          'Participe de ações regulares de orientação, trabalho voluntário ou ajuda prática a colegas e vizinhos. Apoiar outras pessoas é uma das formas mais diretas de renovar o senso de propósito.',
          'Troque horas de comparação em redes sociais por projetos pessoais alinhados ao que você valoriza construir.',
        ],
      },
    ],
  },
  acc: {
    key: 'acc',
    letter: 'A',
    name: 'Realização & Maestria',
    englishName: 'Accomplishment',
    tagline: 'Senso de competência, progresso contínuo e domínio pessoal.',
    color: 'from-emerald-400 to-teal-600',
    gradient: 'bg-gradient-to-r from-emerald-500 to-teal-600',
    bgLight: 'bg-emerald-50/90 text-emerald-900 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30',
    borderColor: 'border-emerald-500',
    textColor: 'text-emerald-700 dark:text-emerald-400',
    iconName: 'Award',
    description:
      'A dimensão de realização mostra a busca natural por competência, autonomia e conclusão de metas desafiadoras. Ela sustenta a confiança na própria capacidade de lidar com responsabilidades.',
    tips: [
      {
        title: 'Tornar o Progresso Visível',
        points: [
          'Divida objetivos grandes em entregas semanais claras e anote cada etapa concluída. Enxergar o próprio avanço ajuda a manter a motivação.',
          'Evite o perfeccionismo que trava a ação: dê preferência a um ritmo constante em vez de picos exaustivos seguidos de desânimo.',
        ],
      },
      {
        title: 'Autocompaixão na Prática',
        points: [
          'Reconheça suas conquistas anteriores sem diminuir o próprio mérito.',
          'Quando não atingir uma meta, revise o método (horário, ambiente, clareza do plano) em vez de rotular a própria capacidade.',
        ],
      },
    ],
  },
  regulation: {
    key: 'regulation',
    letter: 'N/H',
    name: 'Regulação Emocional & Saúde',
    englishName: 'Emotional Regulation & Health',
    tagline: 'Manejo de ansiedade, tristeza, estresse físico e solidão.',
    color: 'from-rose-400 to-amber-500',
    gradient: 'bg-gradient-to-r from-rose-500 to-amber-500',
    bgLight: 'bg-rose-50/90 text-rose-900 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30',
    borderColor: 'border-rose-500',
    textColor: 'text-rose-700 dark:text-rose-400',
    iconName: 'HeartPulse',
    description:
      'No PERMA-Profiler oficial, emoções negativas, solidão e saúde física são medidas junto aos 5 pilares positivos. Mesmo quem tem boas conquistas ou propósito pode enfrentar ansiedade alta, cansaço físico ou sensação de isolamento.',
    tips: [
      {
        title: 'Alívio de Ansiedade, Raiva e Tristeza',
        points: [
          'Dê nome exato ao que está sentindo ("estou sobrecarregado e tenso agora"). Reconhecer a emoção com clareza ajuda a acalmar a reação de alerta do cérebro.',
          'Use pausas rápidas no corpo (soltar o ar devagar por 4 a 6 segundos, ou caminhar ao ar livre sem celular) antes de tomar decisões difíceis.',
          'Se emoções negativas intensas (tristeza ou ansiedade) continuarem acima de 6,0 por semanas, vale conversar com um psicólogo ou médico de confiança.',
        ],
      },
      {
        title: 'Cuidado Físico e Combate à Solidão',
        points: [
          'Proteja os três pilares básicos do equilíbrio emocional: sono regular, movimento físico moderado na semana e luz natural pela manhã.',
          'Para aliviar a solidão, dê prioridade a encontros reais ou conversas por voz em grupos de interesse, em vez de apenas rolar redes sociais.',
        ],
      },
    ],
  },
};

export const CORE_PILLARS_LIST: PillarInfo[] = [
  PILLARS_INFO.pos,
  PILLARS_INFO.eng,
  PILLARS_INFO.rel,
  PILLARS_INFO.mea,
  PILLARS_INFO.acc,
];
