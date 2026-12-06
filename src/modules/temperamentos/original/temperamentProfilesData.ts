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
    color: '#F59E0B',
    gradient: 'from-amber-400 to-amber-600',
    barColor: '#f59e0b',
    imageSrc: '/assets/aistudio/image_c3637983.png',
    fraseDeEfeito: '"A vida fica mais leve quando é compartilhada com alegria e boas conversas."',
    forcas: [
      'Facilidade para conversar, convencer e criar clima leve',
      'Otimismo e entusiasmo visíveis no dia a dia',
      'Empatia e facilidade para fazer amizades',
      'Jogo de cintura para se adaptar a mudanças',
      'Facilidade para perdoar e virar a página depois de atritos',
    ],
    desafios: [
      'Manter a disciplina em rotinas repetitivas e longas',
      'Sustentar a concentração sem se distrair com novidades',
      'Agir por impulso quando está muito empolgado ou chateado',
      'Exagerar nos relatos ou ficar só na superfície de um assunto',
      'Concluir tudo o que começa antes de abrir novas frentes',
    ],
    dicas: [
      { num: '01.', text: 'Faça listas curtas para o dia e termine o que começou antes de puxar outra tarefa.' },
      { num: '02.', text: 'Respire por alguns segundos antes de responder no calor do momento.' },
      { num: '03.', text: 'Use lembretes simples na agenda para não perder prazos nem compromissos.' },
    ],
    comunicacao: 'Fala com entusiasmo, gesticula bastante e envolve quem está por perto. Gosta de contar histórias e aproximar as pessoas.',
    conselhoCasal: 'Quem tem base Sanguínea precisa de movimento, conversa e reconhecimento no dia a dia. Para melhorar a relação, vale treinar ouvir o outro até o fim sem interromper.',
    carreiras: [
      'Vendas e Comunicação Social',
      'Relações Públicas e Eventos',
      'Artes, Atuação e Apresentações',
      'Recrutamento e Gestão de Pessoas',
      'Educação e Treinamentos',
    ],
  },
  colerico: {
    name: 'Colérico',
    element: 'Fogo',
    elementIcon: '🔥',
    eixoTemperatura: 'Quente (Ativo)',
    eixoUmidade: 'Seco (Focado)',
    reacao: 'Reação Rápida e Sustentada',
    color: '#EF4444',
    gradient: 'from-red-500 to-rose-600',
    barColor: '#ef4444',
    imageSrc: '/assets/aistudio/image_d53c6513.png',
    fraseDeEfeito: '"Resultado nasce quando a decisão vira ação firme e corajosa."',
    forcas: [
      'Postura de liderança e firmeza mesmo sob pressão',
      'Foco claro em metas, eficiência e entrega',
      'Coragem e rapidez para decidir e resolver problemas',
      'Facilidade para organizar recursos e colocar pessoas em movimento',
      'Visão prática e senso de independência',
    ],
    desafios: [
      'Impaciência com pessoas mais lentas ou muito presas a detalhes',
      'Tom de voz duro ou mandão quando quer resolver algo rápido',
      'Dificuldade para mostrar fragilidade ou pedir ajuda',
      'Risco de cansaço extremo por competir demais ou assumir tudo',
      'Pouca paciência para ouvir desabafos antes de ir para a solução',
    ],
    dicas: [
      { num: '01.', text: 'Delegue tarefas dando autonomia real, sem controlar cada passo.' },
      { num: '02.', text: 'Faça uma pausa breve antes de corrigir alguém, cuidando do tom de voz.' },
      { num: '03.', text: 'Lembre-se de cuidar das relações tanto quanto cuida das metas.' },
    ],
    comunicacao: 'Direto, objetivo e firme. Vai logo ao ponto principal e prefere falar do que precisa ser feito.',
    conselhoCasal: 'Quem tem perfil Colérico ganha muito quando exercita a paciência e o carinho na fala. Em casa, o outro precisa de parceria e escuta, não de comando.',
    carreiras: [
      'Direção Executiva e Liderança Empresarial',
      'Gestão de Crises e Reestruturações',
      'Negociações Comerciais e Estratégicas',
      'Operações Industriais e Logística',
      'Empreendedorismo e Novos Negócios',
    ],
  },
  melancolico: {
    name: 'Melancólico',
    element: 'Terra',
    elementIcon: '⛰️',
    eixoTemperatura: 'Frio (Reflexivo)',
    eixoUmidade: 'Seco (Focado)',
    reacao: 'Reação Lenta e Profunda',
    color: '#3B82F6',
    gradient: 'from-blue-500 to-indigo-600',
    barColor: '#3b82f6',
    imageSrc: '/assets/aistudio/image_b832f8c5.png',
    fraseDeEfeito: '"Qualidade de verdade nasce da profundidade, do cuidado e do respeito aos detalhes."',
    forcas: [
      'Capacidade de análise aprofundada e atenção ao que outros não notam',
      'Alto padrão de qualidade e capricho no que entrega',
      'Lealdade, comprometimento e palavra firme',
      'Planejamento cuidadoso, capaz de prever erros antes que aconteçam',
      'Sensibilidade artística, ética e empatia verdadeira',
    ],
    desafios: [
      'Tendência ao pessimismo e autocrítica pesada demais',
      'Adiar entregas por medo de não ficar bom o suficiente',
      'Guardar mágoas ou críticas por muito tempo',
      'Fechar-se no silêncio quando se sente contrariado',
      'Desconforto forte quando os planos mudam de última hora',
    ],
    dicas: [
      { num: '01.', text: 'Lembre-se de que um trabalho bem feito e entregue vale mais que um projeto perfeito na gaveta.' },
      { num: '02.', text: 'Movimente o corpo com regularidade para aliviar o excesso de pensamentos.' },
      { num: '03.', text: 'Anote no fim do dia três coisas boas que funcionaram, mesmo nos dias difíceis.' },
    ],
    comunicacao: 'Cuidadoso, claro e bem fundamentado. Prefere conversar com calma, usando fatos e bons argumentos.',
    conselhoCasal: 'O Melancólico precisa falar do que incomoda antes que isso vire mágoa acumulada. Também ajuda aceitar que as pessoas têm jeitos e ritmos imperfeitos.',
    carreiras: [
      'Engenharia, Tecnologia e Arquitetura de Sistemas',
      'Pesquisa Científica e Análise de Dados',
      'Medicina Diagnóstica e Especialidades Técnicas',
      'Controladoria, Finanças e Auditoria',
      'Design, Artes e Criação Conceitual',
    ],
  },
  fleumatico: {
    name: 'Fleumático',
    element: 'Água',
    elementIcon: '🌊',
    eixoTemperatura: 'Frio (Reflexivo)',
    eixoUmidade: 'Úmido (Conectado)',
    reacao: 'Reação Lenta e Suave',
    color: '#10B981',
    gradient: 'from-emerald-500 to-green-600',
    barColor: '#10b981',
    imageSrc: '/assets/aistudio/image_1a43bd82.png',
    fraseDeEfeito: '"A serenidade interior é o que mantém tudo de pé quando o ambiente agita."',
    forcas: [
      'Calma e controle emocional mesmo quando todos ao redor estão tensos',
      'Facilidade para conciliar pessoas e acalmar conflitos',
      'Lealdade, constância e cumprimento tranquilo da rotina',
      'Escuta paciente, atenta e sem julgamentos apressados',
      'Organização prática e senso de justiça equilibrado',
    ],
    desafios: [
      'Acomodação e demora para sair do lugar diante de mudanças',
      'Dificuldade para dizer não ou se posicionar em injustiças',
      'Indecisão quando precisa escolher rápido sob pressão',
      'Engolir incômodos em silêncio só para evitar discussão',
      'Falta de impulso para iniciar projetos novos ou disputar espaço',
    ],
    dicas: [
      { num: '01.', text: 'Combine prazos claros para suas metas e peça a alguém de confiança para acompanhar.' },
      { num: '02.', text: 'Dê sua opinião logo no começo das reuniões, sem esperar tudo ser decidido.' },
      { num: '03.', text: 'Inclua atividades físicas ou desafios novos na semana para elevar sua disposição.' },
    ],
    comunicacao: 'Calmo, gentil, diplomático e paciente. Ouve com respeito e procura construir acordos sem briga.',
    conselhoCasal: 'Quem tem base Fleumática precisa tomar a iniciativa de vez em quando e falar abertamente do que sente, para a relação não cair na rotina silenciosa.',
    carreiras: [
      'Mediação de Conflitos e Diplomacia',
      'Gestão de Pessoas, Psicologia e Aconselhamento',
      'Atendimento e Sucesso do Cliente',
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
      'Une o carisma e a facilidade de comunicação do Sanguíneo com a iniciativa e a coragem de decisão do Colérico. É um perfil envolvente, animado e capaz de tirar ideias do papel com rapidez.',
    superpower: 'Inspirar pessoas e puxar projetos importantes com energia contagiante.',
    attentionPoint: 'Agir rápido demais por impulso e deixar de ouvir quem tem algo útil a dizer.',
    imageSrc: '/assets/aistudio/image_64ffcce3.png',
  },
  'sanguineo-melancolico': {
    title: 'Sanguíneo-Melancólico',
    subtitle: 'O Criador Sensível',
    description:
      'Combina a espontaneidade calorosa do Sanguíneo com a profundidade e o capricho do Melancólico. Costuma ser criativo, empático e muito atento ao que realmente valoriza.',
    superpower: 'Transformar assuntos complexos em projetos bonitos, humanos e bem cuidados.',
    attentionPoint: 'Oscilar entre momentos de muita animação social e fases de recolhimento e autocrítica.',
    imageSrc: '/assets/aistudio/image_f6cfccb3.png',
  },
  'sanguineo-fleumatico': {
    title: 'Sanguíneo-Fleumático',
    subtitle: 'O Pacificador Alegre',
    description:
      'Junta a simpatia e o calor humano do Sanguíneo com a calma e a lealdade do Fleumático. Conquista as pessoas pela gentileza, bom humor e postura acolhedora.',
    superpower: 'Aproximar grupos divididos e criar um ambiente leve e seguro para todos.',
    attentionPoint: 'Adiar conversas ou decisões difíceis para não desagradar ninguém.',
    imageSrc: '/assets/aistudio/image_3bc075f2.png',
  },
  'colerico-sanguineo': {
    title: 'Colérico-Sanguíneo',
    subtitle: 'O Realizador Carismático',
    description:
      'Muita força de realização somada à habilidade de convencer e motivar. Além de definir metas altas, consegue animar o grupo para caminhar junto e entregar rápido.',
    superpower: 'Mobilizar pessoas e recursos em pouco tempo, mantendo a confiança lá em cima.',
    attentionPoint: 'Desacelerar pouco e não perceber quando a equipe já está sobrecarregada.',
    imageSrc: '/assets/aistudio/image_0e9aaf0d.png',
  },
  'colerico-melancolico': {
    title: 'Colérico-Melancólico',
    subtitle: 'O Estrategista Determinado',
    description:
      'Une a firmeza prática do Colérico ao rigor analítico do Melancólico. É exigente, organizado e muito comprometido com qualidade e cumprimento de prazos.',
    superpower: 'Planejar com cuidado e executar até o fim com alto padrão de qualidade.',
    attentionPoint: 'Cobrar perfeição demais de si mesmo e das pessoas ao redor.',
    imageSrc: '/assets/aistudio/image_9a0f090c.png',
  },
  'colerico-fleumatico': {
    title: 'Colérico-Fleumático',
    subtitle: 'O Comandante Estável',
    description:
      'Liderança firme, porém equilibrada. Sabe agir com decisão quando a hora pede, mas mantém a cabeça fria e a postura serena mesmo em dias turbulentos.',
    superpower: 'Segurar o leme em momentos difíceis sem perder a calma nem a clareza.',
    attentionPoint: 'Ficar distante ou fechado demais quando se sente pressionado além da conta.',
    imageSrc: '/assets/aistudio/image_c63b6263.png',
  },
  'melancolico-colerico': {
    title: 'Melancólico-Colérico',
    subtitle: 'O Perfeccionista Produtivo',
    description:
      'Profundidade de pensamento direcionada para a prática. Junta o senso crítico e detalhista com uma vontade firme de fazer acontecer direito.',
    superpower: 'Enxergar erros que passam batido e construir soluções sólidas e duradouras.',
    attentionPoint: 'Pouca paciência com descuidos simples e tendência a guardar incômodos em silêncio.',
    imageSrc: '/assets/aistudio/image_df4dcdbb.png',
  },
  'melancolico-sanguineo': {
    title: 'Melancólico-Sanguíneo',
    subtitle: 'O Mestre Expressivo',
    description:
      'Sensibilidade profunda combinada com boa comunicação. Costuma explicar assuntos densos de um jeito claro, envolvente e próximo da vida real.',
    superpower: 'Traduzir ideias complexas em conversas, aulas ou textos acessíveis e humanos.',
    attentionPoint: 'Sentir críticas com peso dobrado e se preocupar demais com o olhar dos outros.',
    imageSrc: '/assets/aistudio/image_2e5fe494.png',
  },
  'melancolico-fleumatico': {
    title: 'Melancólico-Fleumático',
    subtitle: 'O Especialista Metódico',
    description:
      'Um perfil muito paciente, cuidadoso e detalhista. Trabalha de forma discreta, constante e ética, entregando resultados nos quais todo mundo pode confiar.',
    superpower: 'Analisar a fundo com calma e manter um padrão técnico sempre muito estável.',
    attentionPoint: 'Relutância forte para sair da rotina conhecida e assumir novos riscos.',
    imageSrc: '/assets/aistudio/image_c8f1741a.png',
  },
  'fleumatico-colerico': {
    title: 'Fleumático-Colérico',
    subtitle: 'O Administrador Ponderado',
    description:
      'Une a estabilidade do Fleumático com a determinação silenciosa do Colérico. É paciente no dia a dia, mas age de forma firme e decidida quando precisa tomar posição.',
    superpower: 'Conduzir rotinas e equipes com calma, entregando resultado sem desgaste à toa.',
    attentionPoint: 'Adiar conversas difíceis por muito tempo até o problema crescer.',
    imageSrc: '/assets/aistudio/image_a3900cea.png',
  },
  'fleumatico-sanguineo': {
    title: 'Fleumático-Sanguíneo',
    subtitle: 'O Diplomata Gentil',
    description:
      'Simpático, acolhedor e tranquilo. Cria ambientes leves onde as pessoas se sentem ouvidas e à vontade, sem disputas desnecessárias de ego.',
    superpower: 'Acalmar atritos entre colegas e manter o grupo unido e cooperativo.',
    attentionPoint: 'Falta de firmeza na hora de cobrar entregas ou colocar limites claros.',
    imageSrc: '/assets/aistudio/image_e432a2b7.png',
  },
  'fleumatico-melancolico': {
    title: 'Fleumático-Melancólico',
    subtitle: 'O Observador Confiável',
    description:
      'Sereno, discreto e atento aos detalhes. Prefere atuar nos bastidores, cuidando para que o trabalho aconteça com ordem, disciplina e tranquilidade.',
    superpower: 'Garantir continuidade e estabilidade nas tarefas sem precisar chamar atenção.',
    attentionPoint: 'Passividade ou timidez na hora de defender seu espaço e aproveitar boas chances.',
    imageSrc: '/assets/aistudio/image_166ef2a0.png',
  },
  'fleumatico-fleumatico': {
    title: 'Fleumático Puro',
    subtitle: 'O Guardião da Paz',
    description:
      'Expressão marcante de serenidade, paciência e constância. Mantém a calma mesmo em dias agitados, com lealdade e muito jeito para lidar com pessoas.',
    superpower: 'Trazer tranquilidade e equilíbrio emocional para qualquer ambiente em crise.',
    attentionPoint: 'Risco de acomodação e dificuldade para dizer claramente quando algo incomoda.',
    imageSrc: '/assets/aistudio/image_1a43bd82.png',
  },
  'sanguineo-sanguineo': {
    title: 'Sanguíneo Puro',
    subtitle: 'O Otimista Radiante',
    description:
      'Espontaneidade e carisma em evidência. Contagia o ambiente com bom humor, conversa com facilidade e traz vida para os lugares por onde passa.',
    superpower: 'Animar pessoas rapidamente e enxergar possibilidades boas mesmo em cenários difíceis.',
    attentionPoint: 'Falta de foco em rotinas longas e facilidade para esquecer detalhes ou horários.',
    imageSrc: '/assets/aistudio/image_c3637983.png',
  },
  'colerico-colerico': {
    title: 'Colérico Puro',
    subtitle: 'O Comandante Determinado',
    description:
      'Energia forte para realizar e liderar. Decide rápido, enfrenta desafios de frente e não recua facilmente diante de metas exigentes.',
    superpower: 'Tirar projetos grandes do papel com coragem e ritmo intenso de trabalho.',
    attentionPoint: 'Cobrança dura demais, pouca tolerância com erros e tendência a centralizar.',
    imageSrc: '/assets/aistudio/image_d53c6513.png',
  },
  'melancolico-melancolico': {
    title: 'Melancólico Puro',
    subtitle: 'O Pensador Profundo',
    description:
      'Capacidade de análise, sensibilidade estética e alto critério de qualidade. Não se contenta com respostas rasas e busca fazer tudo com verdade e capricho.',
    superpower: 'Criar projetos, estudos ou obras com acabamento cuidadoso e atenção rara aos detalhes.',
    attentionPoint: 'Isolamento, pessimismo e excesso de análise que acaba travando a ação.',
    imageSrc: '/assets/aistudio/image_b832f8c5.png',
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
    subtitle: 'O Encontro da Leveza com a Profundidade',
    scorePercent: 75,
    pontosFortes: [
      'O Sanguíneo traz leveza, espontaneidade e alegria para o dia do Melancólico',
      'O Melancólico traz organização, estrutura e profundidade para o Sanguíneo',
      'Boa soma entre criatividade aberta e cuidado técnico',
    ],
    pontosAtrito: [
      'O Sanguíneo pode achar o Melancólico crítico, fechado ou exigente demais',
      'O Melancólico pode achar o Sanguíneo barulhento, disperso ou descuidado',
      'Diferenças na forma de lidar com horários, dinheiro e agenda social',
    ],
    conselho:
      'Respeitem o ritmo de cada um: o Melancólico precisa de pausas de silêncio, e o Sanguíneo precisa de movimento e troca com pessoas.',
  },
  'sanguineo-colerico': {
    nameA: 'Sanguíneo',
    nameB: 'Colérico',
    subtitle: 'O Encontro da Inspiração com a Força',
    scorePercent: 85,
    pontosFortes: [
      'Os dois têm energia ativa e gostam de movimento (temperatura quente)',
      'O Sanguíneo aproxima pessoas e dá clima leve para as metas do Colérico',
      'O Colérico ajuda a dar direção, foco e ritmo para as ideias do Sanguíneo',
    ],
    pontosAtrito: [
      'O Colérico pode falar de modo ríspido e passar por cima do outro',
      'O Sanguíneo pode se magoar com respostas muito secas',
      'Disputa discreta por espaço, voz e protagonismo no grupo',
    ],
    conselho:
      'O Colérico ganha muito suavizando o tom de voz, e o Sanguíneo fortalece a confiança quando cumpre os combinados no prazo.',
  },
  'sanguineo-fleumatico': {
    nameA: 'Sanguíneo',
    nameB: 'Fleumático',
    subtitle: 'O Encontro da Alegria com a Paz',
    scorePercent: 80,
    pontosFortes: [
      'Os dois valorizam carinho, proximidade e bom trato (umidade)',
      'O Fleumático ouve com calma e paciência o que o Sanguíneo gosta de contar',
      'O Sanguíneo tira o Fleumático da rotina com planos leves e divertidos',
    ],
    pontosAtrito: [
      'O Sanguíneo pode se impacientar com a lentidão do Fleumático para decidir',
      'O Fleumático pode se cansar de agitação constante e mudanças de última hora',
      'Risco de os dois deixarem tarefas práticas acumularem',
    ],
    conselho:
      'Aproveitem a boa sintonia no trato diário, mas deixem combinado quem cuida dos prazos e das tarefas práticas.',
  },
  'colerico-melancolico': {
    nameA: 'Colérico',
    nameB: 'Melancólico',
    subtitle: 'O Encontro da Ação com a Qualidade',
    scorePercent: 70,
    pontosFortes: [
      'Os dois levam trabalho, metas e compromisso muito a sério (secura)',
      'O Melancólico planeja nos detalhes e o Colérico coloca de pé com rapidez',
      'Quando estão alinhados, formam uma dupla muito produtiva e competente',
    ],
    pontosAtrito: [
      'O Colérico quer velocidade; o Melancólico quer certeza e acabamento',
      'Os dois são firmes nas próprias opiniões e têm dificuldade para ceder',
      'Risco de desgaste silencioso e cobrança pesada de lado a lado',
    ],
    conselho:
      'Combinem antes o que significa "bom o suficiente" para que o Melancólico não trave e o Colérico não atropele etapas importantes.',
  },
  'colerico-fleumatico': {
    nameA: 'Colérico',
    nameB: 'Fleumático',
    subtitle: 'O Encontro da Determinação com a Serenidade',
    scorePercent: 90,
    pontosFortes: [
      'Uma das duplas que melhor se equilibram na convivência diária',
      'O Fleumático acalma a pressa e a irritação do Colérico',
      'O Colérico protege, incentiva e ajuda o Fleumático a agir',
    ],
    pontosAtrito: [
      'O Colérico pode aproveitar da paciência do Fleumático e querer mandar',
      'O Fleumático pode se fechar em silêncio quando sente cobrança dura',
      'Desequilíbrio na hora de tomar a iniciativa',
    ],
    conselho:
      'Para o Colérico: paciência não é fraqueza. Para o Fleumático: fale com clareza quando um limite for ultrapassado.',
  },
  'melancolico-fleumatico': {
    nameA: 'Melancólico',
    nameB: 'Fleumático',
    subtitle: 'O Encontro da Profundidade com a Calma',
    scorePercent: 80,
    pontosFortes: [
      'Os dois preferem ambientes tranquilos e conversas com conteúdo (temperatura fria)',
      'Convivência serena, respeitosa e sem discussões ruidosas',
      'Lealdade forte e respeito verdadeiro ao espaço de cada um',
    ],
    pontosAtrito: [
      'Pouca iniciativa para mudar a rotina ou propor novidades',
      'O Melancólico pode ficar preso a preocupações sem que o Fleumático provoque movimento',
      'Dificuldade conjunta quando precisam enfrentar um conflito direto lá fora',
    ],
    conselho:
      'Reservem momentos para sair da rotina e trocar ideias sobre o que sentem, evitando que o silêncio vire distanciamento.',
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
        `Entendimento rápido do ritmo, das reações e do jeito de ser um do outro`,
        `Valores e forma de enxergar o mundo muito parecidos`,
        `Conversa fluida, sem precisar explicar tudo do zero`,
      ],
      pontosAtrito: [
        `Os mesmos pontos cegos e defeitos podem aparecer dobrados`,
        `Falta de alguém com ritmo oposto para acelerar ou frear na hora certa`,
      ],
      conselho: `Procurem ouvir pessoas de temperamentos diferentes quando precisarem enxergar aquilo que passa despercebido aos dois.`,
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
      pontosFortes: ['Diferenças que ensinam paciência e ampliam o olhar'],
      pontosAtrito: ['Ritmos e jeitos diferentes de reagir e se expressar'],
      conselho: 'Conversem com clareza sobre o que esperam e respeitem o tempo do outro.',
    }
  );
}
