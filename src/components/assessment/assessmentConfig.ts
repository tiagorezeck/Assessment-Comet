export interface AssessmentConfig {
  id: string;
  title: string;
  shortTitle: string;
  areaLabel: string;
  subtitle: string;
  accentColor: string;
  estimatedMinutes: number;
  baseSeconds: number;
  /** Maximum countdown duration = +30% gap over baseSeconds */
  maxSeconds: number;
  /** Minimum elapsed duration = 40% of baseSeconds; faster attempts are annulled */
  minElapsedSeconds: number;
  totalQuestions: number;
  isIntegrated?: boolean;
  blockCount?: number;
  introMessage: string;
  instructionBullets: string[];
}

function makeConfig(
  cfg: Omit<AssessmentConfig, 'baseSeconds' | 'maxSeconds' | 'minElapsedSeconds'>
): AssessmentConfig {
  const baseSeconds = Math.round(cfg.estimatedMinutes * 60);
  const maxSeconds = Math.round(baseSeconds * 1.3);
  const minElapsedSeconds = Math.round(baseSeconds * 0.4);
  return {
    ...cfg,
    baseSeconds,
    maxSeconds,
    minElapsedSeconds,
  };
}

export const ASSESSMENT_CONFIGS: Record<string, AssessmentConfig> = {
  disc: makeConfig({
    id: 'disc',
    title: 'DISC — Perfil Comportamental',
    shortTitle: 'DISC',
    areaLabel: 'Comportamento',
    subtitle: 'Avaliação integrada de perfil comportamental e forças de liderança',
    accentColor: '#10B981',
    estimatedMinutes: 30,
    totalQuestions: 112,
    isIntegrated: true,
    blockCount: 4,
    introMessage:
      'Você irá realizar o DISC — Perfil Comportamental em etapas claras. Cada palavra traz uma explicação curta para evitar dúvidas — responda com sinceridade, sem respostas certas ou erradas.',
    instructionBullets: [
      'Etapa 1A (24 grupos · Gratuita): escolha +Mais e −Menos pensando em como você realmente é, à vontade (Perfil Natural).',
      'Etapa 1B (24 grupos): escolha +Mais e −Menos pensando no que o trabalho/ambiente exige de você (Perfil Adaptado).',
      'Etapa 2 (48 itens): afirmações de Força & Liderança em escala de 1 a 5 (módulo complementar).',
      'Etapa 3 (16 itens): grau de identificação de 1 a 5 (mede coerência com a autoimagem).',
    ],
  }),

  scarf: makeConfig({
    id: 'scarf',
    title: 'SCARF — Motivadores Sociais',
    shortTitle: 'SCARF',
    areaLabel: 'Comportamento',
    subtitle: 'Gatilhos neurais de ameaça e recompensa nas relações e liderança',
    accentColor: '#3B82F6',
    estimatedMinutes: 10,
    totalQuestions: 30,
    introMessage:
      'Você irá realizar o teste SCARF — Motivadores Sociais. Responda com sinceridade e atenção sobre como situações sociais e profissionais impactam seu nível de conforto ou tensão.',
    instructionBullets: [
      '30 cenários situacionais com 5 alternativas (A a E) cada.',
      'Pense em como você realmente reage no trabalho e em interações cotidianas.',
      'Evite escolhas aleatórias; reflita sobre sua primeira reação espontânea em cada cenário.',
    ],
  }),

  tki: makeConfig({
    id: 'tki',
    title: 'TKI — Gestão de Conflitos',
    shortTitle: 'TKI',
    areaLabel: 'Comportamento',
    subtitle: 'Instrumento Thomas-Kilmann de estilos de gestão de conflitos',
    accentColor: '#8B5CF6',
    estimatedMinutes: 10,
    totalQuestions: 30,
    introMessage:
      'Você irá realizar o inventário TKI — Gestão de Conflitos. Responda com sinceridade e atenção escolhendo entre os pares A e B aquela atitude que melhor descreve sua conduta habitual.',
    instructionBullets: [
      '30 pares de afirmações (Opção A ou Opção B) de escolha forçada.',
      'Em muitos pares ambas parecerão válidas; selecione a mais frequente na sua rotina.',
      'Baseie-se no que você realmente faz diante de divergências, não no que acha ideal.',
    ],
  }),

  competencia_lideranca: makeConfig({
    id: 'competencia_lideranca',
    title: 'Liderança — Perfil de Competências',
    shortTitle: 'Liderança',
    areaLabel: 'Comportamento',
    subtitle: 'Bateria executiva em 3 etapas e 6 macro-áreas cobrindo 13 escalas de liderança',
    accentColor: '#4F46E5',
    estimatedMinutes: 27,
    totalQuestions: 241,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar a avaliação Liderança — Perfil de Competências, estruturada em 3 etapas e 13 instrumentos consagrados de Peter G. Northouse (241 itens).',
    instructionBullets: [
      'Etapa 1 (Fundamentos & Visão): Traços, Habilidades, Estilos e Cultura/Ética.',
      'Etapa 2 (Ação & Relacionamentos): Liderança Situacional, Meta-Caminho, LMX e Transformacional.',
      'Etapa 3 (Servir, Autenticidade & Equipe): Autêntica, Servidora, Adaptativa, Inclusiva e de Equipe.',
    ],
  }),

  sei: makeConfig({
    id: 'sei',
    title: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
    shortTitle: 'Mapa do Perfil Mental',
    areaLabel: 'Mentalidade',
    subtitle: 'Estilos Sensoriais (VARK), Experienciação (Kolb) e Inteligências (Gardner)',
    accentColor: '#EC4899',
    estimatedMinutes: 15,
    totalQuestions: 75,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar o Diagnóstico SEI 360° em 3 blocos integrados (VARK, Kolb e Gardner). Responda com sinceridade e atenção para mapear como seu cérebro aprende e entrega resultados.',
    instructionBullets: [
      'Bloco 1 (VARK - 20 questões, 4 min): escolha a alternativa que reflete sua preferência sensorial.',
      'Bloco 2 (Kolb - 20 cenários, 4 min): indique sua postura predominante diante de aprendizados práticos.',
      'Bloco 3 (Gardner - 35 itens, 7 min): avalie suas habilidades naturais; ao concluir cada bloco, ele é salvo automaticamente.',
    ],
  }),

  'sei-vark': makeConfig({
    id: 'sei-vark',
    title: 'SEI 360° · Bloco 1: VARK',
    shortTitle: 'SEI · VARK',
    areaLabel: 'Comportamento',
    subtitle: 'Pilar Sensorial: Visual, Auditivo, Leitura/Escrita e Cinestésico',
    accentColor: '#EC4899',
    estimatedMinutes: 4,
    totalQuestions: 20,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar o Bloco 1 (Pilar Sensorial VARK) do SEI 360°. Responda com sinceridade e atenção escolhendo como você prefere absorver informações.',
    instructionBullets: [
      '20 cenários práticos com 4 alternativas cada.',
      'Ao finalizar este bloco, seu progresso no VARK será salvo automaticamente.',
    ],
  }),

  'sei-kolb': makeConfig({
    id: 'sei-kolb',
    title: 'SEI 360° · Bloco 2: Kolb',
    shortTitle: 'SEI · Kolb',
    areaLabel: 'Comportamento',
    subtitle: 'Pilar Experiencial: Aprendizagem por Experiência Concreta e Abstração',
    accentColor: '#EC4899',
    estimatedMinutes: 4,
    totalQuestions: 20,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar o Bloco 2 (Ciclo de Kolb) do SEI 360°. Responda com sinceridade e atenção sobre como você transforma experiências em conhecimento.',
    instructionBullets: [
      '20 questões situacionais de decisão e processamento.',
      'Ao concluir este bloco, ele será salvo no seu diagnóstico SEI 360°.',
    ],
  }),

  'sei-gardner': makeConfig({
    id: 'sei-gardner',
    title: 'SEI 360° · Bloco 3: Gardner',
    shortTitle: 'SEI · Gardner',
    areaLabel: 'Comportamento',
    subtitle: 'Pilar de Inteligências Múltiplas: 7 Competências Cognitivas',
    accentColor: '#EC4899',
    estimatedMinutes: 7,
    totalQuestions: 35,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar o Bloco 3 (Inteligências Múltiplas de Gardner) do SEI 360°. Responda com sinceridade e atenção avaliando cada afirmação de 1 a 5.',
    instructionBullets: [
      '35 afirmações na escala de 1 (Nada a ver comigo) a 5 (Totalmente eu).',
      'Ao finalizar este último bloco, seu Relatório Integrado SEI 360° será gerado.',
    ],
  }),

  bigfive: makeConfig({
    id: 'bigfive',
    title: 'BIG SIX — Traços de Personalidade',
    shortTitle: 'BIG SIX',
    areaLabel: 'Origem',
    subtitle: 'Seis Grandes Fatores de Personalidade e suas 34 Facetas Científicas',
    accentColor: '#8B5CF6',
    estimatedMinutes: 17,
    totalQuestions: 136,
    introMessage:
      'Você irá realizar o inventário BIG SIX — Traços de Personalidade, combinando os cinco grandes fatores do IPIP-NEO-120 com o fator Honestidade-Humildade. Responda com sinceridade e atenção sobre como você costuma ser na maior parte do tempo.',
    instructionBullets: [
      '136 afirmações curtas na escala de 1 (Discordo totalmente) a 5 (Concordo totalmente).',
      'Descreva quem você é hoje em situações habituais, sem buscar respostas "perfeitas".',
      'Mantenha ritmo constante e reflexivo ao longo de todo o questionário.',
    ],
  }),

  ysq: makeConfig({
    id: 'ysq',
    title: 'YSQ-S3 — Crenças e Padrões Emocionais',
    shortTitle: 'YSQ-S3',
    areaLabel: 'Origem',
    subtitle: 'Mapeamento dos 18 Esquemas Iniciais Desadaptativos em 5 Domínios',
    accentColor: '#EC4899',
    estimatedMinutes: 20,
    totalQuestions: 90,
    introMessage:
      'Você irá realizar o questionário YSQ-S3 — Crenças e Padrões Emocionais. Responda com sinceridade e atenção avaliando o quanto cada frase descreve sentimentos que persistem ao longo da sua vida.',
    instructionBullets: [
      '90 afirmações avaliadas em escala clínica de 1 (Totalmente Falso) a 6 (Descreve-me Perfeitamente).',
      'Considere como você se sente emocionalmente em profundidade, não apenas racionalmente.',
      'Responda item a item sem pressa para garantir fidelidade nos 18 esquemas.',
    ],
  }),

  apego: makeConfig({
    id: 'apego',
    title: 'Origem e Apego Adulto — Vínculos e Padrões Afetivos',
    shortTitle: 'Origem e Apego Adulto',
    areaLabel: 'Origem',
    subtitle: 'Padrões de vínculo afetivo, segurança emocional, ansiedade e evitação',
    accentColor: '#3B82F6',
    estimatedMinutes: 15,
    totalQuestions: 36,
    introMessage:
      'Você irá realizar o inventário Origem e Apego Adulto — Vínculos e Padrões Afetivos. Responda com sinceridade e atenção sobre como você vivencia proximidade, confiança e vínculos.',
    instructionBullets: [
      '36 afirmações na escala de 1 (Discordo Totalmente) a 5 (Concordo Totalmente).',
      'Considere seu padrão geral em relacionamentos significativos e parcerias.',
      'Responda com base em vivências reais, preservando honestidade consigo mesmo.',
    ],
  }),

  triade: makeConfig({
    id: 'triade',
    title: 'SD3 — Tríade Obscura da Personalidade',
    shortTitle: 'SD3',
    areaLabel: 'Origem',
    subtitle: 'Traços táticos e subclínicos de Maquiavelismo, Narcisismo e Psicopatia',
    accentColor: '#EA580C',
    estimatedMinutes: 8,
    totalQuestions: 27,
    introMessage:
      'Você irá realizar o inventário SD3 — Tríade Obscura da Personalidade. Responda com sinceridade e atenção avaliando seu grau de concordância com cada afirmação.',
    instructionBullets: [
      '27 afirmações oficiais na escala de 1 (Discordo Totalmente) a 5 (Concordo Totalmente).',
      'Trata-se de mapeamento subclínico confidencial para autoconhecimento e blindagem de liderança.',
      'Leia atentamente afirmações negativas ou inversas antes de selecionar.',
    ],
  }),

  mapamental: makeConfig({
    id: 'mapamental',
    title: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
    shortTitle: 'Mapa do Perfil Mental',
    areaLabel: 'Mentalidade',
    subtitle: 'Dominância Cerebral (T, L, E, R) + Pilar Sensorial (VARK), Experiencial (Kolb) e Inteligências (Gardner)',
    accentColor: '#06B6D4',
    estimatedMinutes: 25,
    totalQuestions: 100,
    isIntegrated: true,
    blockCount: 4,
    introMessage:
      'Você irá realizar o Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem integrado em 4 blocos sequenciais (100 itens), com cruzamento neuro-cognitivo completo.',
    instructionBullets: [
      'Bloco 1 (Perfil Mental — 25 questões): identifique sua dominância nos 4 quadrantes cerebrais (T, L, E, R).',
      'Blocos 2, 3 e 4 (SEI 360° — 75 questões): mapeie seus canais VARK (20), Ciclo de Kolb (20) e Inteligências de Gardner (35).',
    ],
  }),

  mindset_top: makeConfig({
    id: 'mindset_top',
    title: 'Mindset de Crescimento — Mentalidade de Desenvolvimento',
    shortTitle: 'Mindset de Crescimento',
    areaLabel: 'Mentalidade',
    subtitle: 'Avaliação nas 10 dimensões canônicas de Carol Dweck & COMET',
    accentColor: '#10B981',
    estimatedMinutes: 12,
    totalQuestions: 40,
    introMessage:
      'Você irá realizar o diagnóstico Mindset de Crescimento — Mentalidade de Desenvolvimento. Responda com sinceridade e atenção sobre como você enxerga esforço, erros, feedback e potencial.',
    instructionBullets: [
      '40 itens mistos (escala Likert e cenários de escolha forçada).',
      'Avalie suas crenças reais diante de desafios difíceis, não respostas socialmente desejáveis.',
    ],
  }),

  sabotadores: makeConfig({
    id: 'sabotadores',
    title: 'MAAS Sabotadores — Padrões Mentais e Autoconsciência',
    shortTitle: 'MAAS Sabotadores',
    areaLabel: 'Mentalidade',
    subtitle: 'Mapeamento do Crítico Mestre e 9 Sabotadores (45q) + Bloco de Presença Atencional base MAAS (15q)',
    accentColor: '#F59E0B',
    estimatedMinutes: 20,
    totalQuestions: 60,
    isIntegrated: true,
    blockCount: 2,
    introMessage:
      'Você irá realizar o diagnóstico MAAS Sabotadores — Padrões Mentais e Autoconsciência. Responda indicando a frequência com que cada padrão mental e atencional ocorre no seu dia a dia.',
    instructionBullets: [
      'Bloco 1 (Sabotadores — 45 afirmações): frequência dos padrões sabotadores em escala de 1 (Nunca) a 5 (Sempre).',
      'Bloco 2 (Consciência Atencional MAAS — 15 afirmações): presença atenta no momento atual e piloto automático.',
    ],
  }),

  ancoras: makeConfig({
    id: 'ancoras',
    title: 'P³ — Perfil Profissional e Potencial de Carreira',
    shortTitle: 'P³',
    areaLabel: 'Mentalidade',
    subtitle: 'Sistema Integrado: RIASEC (Descoberta), CABIN (Exploração) e Âncoras de Carreira',
    accentColor: '#6366F1',
    estimatedMinutes: 10,
    totalQuestions: 40,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar o instrumento de Âncoras de Carreira do P³ — Perfil Profissional e Potencial de Carreira. Responda com sinceridade e atenção sobre quais valores de trajetória profissional são inegociáveis para você.',
    instructionBullets: [
      '40 afirmações em escala de 1 a 6 + etapa final de priorização das 3 afirmações mais verdadeiras.',
      'No sistema integrado P³, cada instrumento concluído (RIASEC, CABIN e Âncoras) fica salvo individualmente.',
    ],
  }),

  'ancoras-riasec': makeConfig({
    id: 'ancoras-riasec',
    title: 'P³ · Módulo 1: RIASEC Holland',
    shortTitle: 'P³ · RIASEC',
    areaLabel: 'Mentalidade',
    subtitle: 'Descoberta Vocacional em 6 Tipos de Holland (36 escolhas em 12 blocos)',
    accentColor: '#6366F1',
    estimatedMinutes: 10,
    totalQuestions: 36,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar o Módulo RIASEC (Descoberta) do Sistema P³. Responda com sinceridade e atenção escolhendo suas 1ª, 2ª e 3ª preferências em cada bloco, independentemente de experiência prévia.',
    instructionBullets: [
      '36 escolhas rápidas distribuídas em 12 blocos (1º, 2º e 3º lugar por conjunto de atividades).',
      'Ao finalizar o RIASEC, seu resultado será salvo e permanecerá disponível no Sistema P³.',
    ],
  }),

  'ancoras-cabin': makeConfig({
    id: 'ancoras-cabin',
    title: 'P³ · Módulo 2: CABIN Interesses Básicos',
    shortTitle: 'P³ · CABIN',
    areaLabel: 'Mentalidade',
    subtitle: 'Exploração de 41 escalas ocupacionais em 164 atividades práticas (SETPOINT)',
    accentColor: '#6366F1',
    estimatedMinutes: 15,
    totalQuestions: 164,
    isIntegrated: true,
    blockCount: 3,
    introMessage:
      'Você irá realizar o Módulo CABIN (Exploração de Interesses Básicos) do Sistema P³. Responda com sinceridade e atenção avaliando o quanto gostaria de realizar cada atividade no trabalho.',
    instructionBullets: [
      '164 atividades avaliadas em escala de interesse de 1 a 5.',
      'Ao finalizar o CABIN, ele será salvo no seu perfil integrado P³.',
    ],
  }),

  ie: makeConfig({
    id: 'ie',
    title: 'IE — Inteligência Emocional',
    shortTitle: 'IE',
    areaLabel: 'Emocional',
    subtitle: 'Autoconsciência, Gestão Emocional, Automotivação, Empatia e Habilidades Sociais',
    accentColor: '#F43F5E',
    estimatedMinutes: 10,
    totalQuestions: 40,
    introMessage:
      'Você irá realizar o teste IE — Inteligência Emocional. Responda com sinceridade e atenção indicando o quanto cada afirmação reflete sua conduta habitual.',
    instructionBullets: [
      '40 questões distribuídas nas 5 dimensões da Inteligência Emocional (escala 1 a 5).',
      'Ao concluir, você poderá revisar suas escolhas antes de gerar o diagnóstico e PDI.',
    ],
  }),

  ders: makeConfig({
    id: 'ders',
    title: 'Autorregulação DERS-36 — Regulação Emocional e Autocontrole',
    shortTitle: 'Autorregulação DERS-36',
    areaLabel: 'Emocional',
    subtitle: 'Dificuldades na Regulação Emocional (36 itens) + Autorregulação Comportamental Executiva (20 itens)',
    accentColor: '#14B8A6',
    estimatedMinutes: 16,
    totalQuestions: 56,
    isIntegrated: true,
    blockCount: 2,
    introMessage:
      'Você irá realizar o teste Autorregulação DERS-36 — Regulação Emocional e Autocontrole em 2 blocos (56 itens) para mapear como suas emoções se traduzem em autocontrole prático e execução.',
    instructionBullets: [
      'Bloco 1 (DERS-36 — 36 itens): frequência de reações emocionais em 6 subescalas científicas (1 a 5).',
      'Bloco 2 (Autorregulação Comportamental — 20 itens): contenção de impulsos, persistência, ajuste, foco e consistência.',
    ],
  }),

  peap: makeConfig({
    id: 'peap',
    title: 'PEAP — Mentalidade de Realização Pessoal',
    shortTitle: 'PEAP',
    areaLabel: 'Emocional',
    subtitle: 'Avaliação Integrada: P-Scale, ELOT, ASQ de Seligman e Capital Psicológico HERO',
    accentColor: '#F97316',
    estimatedMinutes: 20,
    totalQuestions: 64,
    isIntegrated: true,
    blockCount: 2,
    introMessage:
      'Você irá realizar o PEAP — Mentalidade de Realização Pessoal em 2 Blocos integrados (64 itens). Responda com sinceridade e atenção sobre suas expectativas, estilo explicativo e reservas psicológicas.',
    instructionBullets: [
      'Bloco 1 (28 itens): P-Scale (Positividade) e ELOT (Otimismo & Pessimismo) na escala de 1 a 5.',
      'Bloco 2 (36 itens): ASQ (imagine a causa principal mentalmente e avalie as 3 escalas de 1 a 7) e PCQ-24 (escala de 1 a 6).',
      'Ao finalizar o Bloco 1, ele ficará salvo automaticamente antes de iniciar o Bloco 2.',
    ],
  }),

  perma: makeConfig({
    id: 'perma',
    title: 'PERMA — Bem-Estar e Florescimento',
    shortTitle: 'PERMA',
    areaLabel: 'Emocional',
    subtitle: 'PERMA-Profiler Oficial (Butler & Kern, 2016) integrado ao Índice OMS-5 (WHO-5)',
    accentColor: '#8B5CF6',
    estimatedMinutes: 8,
    totalQuestions: 28,
    introMessage:
      'Você irá realizar o teste PERMA — Bem-Estar e Florescimento. Responda com sinceridade avaliando os 5 pilares do florescimento e o seu bem-estar subjetivo nas últimas 2 semanas.',
    instructionBullets: [
      '23 itens PERMA em escala de 0 a 10 (Emoções Positivas, Engajamento, Relacionamentos, Sentido, Realização, Saúde, Solidão e Felicidade).',
      '5 itens finais do Índice WHO-5 da OMS (escala de 0 a 5 referente às últimas 2 semanas), integrados ao relatório sem duplicação.',
    ],
  }),

  temperamento: makeConfig({
    id: 'temperamento',
    title: '4 Temperamentos — Perfil dos Temperamentos',
    shortTitle: '4 Temperamentos',
    areaLabel: 'Temperamento',
    subtitle: 'Etapa 1: 4 Temperamentos Clássicos (40) · Etapa 2: Typix Discovery Cromático (50)',
    accentColor: '#10B981',
    estimatedMinutes: 16,
    totalQuestions: 90,
    isIntegrated: true,
    blockCount: 2,
    introMessage:
      'Você irá realizar a avaliação 4 Temperamentos — Perfil dos Temperamentos em 2 etapas sequenciais (90 questões ao todo). Responda com sinceridade à sua tendência natural.',
    instructionBullets: [
      'Etapa 1 (40 questões): escolha a característica mais próxima da sua natureza espontânea (Sanguíneo, Colérico, Melancólico, Fleumático).',
      'Etapa 2 (50 questões): selecione a conduta que melhor representa sua energia cromática (Vermelho Fogo, Amarelo Sol, Azul Frio, Verde Terra).',
    ],
  }),

  tci: makeConfig({
    id: 'tci',
    title: 'TCI — Temperamento e Caráter',
    shortTitle: 'TCI',
    areaLabel: 'Temperamento',
    subtitle: 'Modelo Psicobiológico de Robert Cloninger em 7 Dimensões (4 Temperamento + 3 Caráter)',
    accentColor: '#059669',
    estimatedMinutes: 10,
    totalQuestions: 28,
    introMessage:
      'Você irá realizar o inventário TCI — Temperamento e Caráter. Responda com sinceridade e atenção sobre suas inclinações biológicas e maturidade adaptativa.',
    instructionBullets: [
      '28 afirmações na escala de 1 (Discordo Totalmente) a 5 (Concordo Totalmente).',
      'Observe sua tendência natural diante de novidades, riscos, vínculos e propósito.',
    ],
  }),

  kts: makeConfig({
    id: 'kts',
    title: 'KTS-II — Tipos Psicológicos e Temperamentais',
    shortTitle: 'KTS-II',
    areaLabel: 'Temperamento',
    subtitle: '70 itens oficiais de David Keirsey (Artesão SP, Guardião SJ, Idealista NF, Racional NT)',
    accentColor: '#0D9488',
    estimatedMinutes: 15,
    totalQuestions: 70,
    introMessage:
      'Você irá realizar o questionário KTS-II — Tipos Psicológicos e Temperamentais na escala gradual de 1 a 5. Responda com sinceridade e atenção indicando o quanto você se identifica entre as opções A e B.',
    instructionBullets: [
      '70 questões na escala gradual de 1 (Totalmente A) a 5 (Totalmente B), estruturadas nas 7 colunas KTS-II.',
      'Escolha aquilo que reflete quem você é espontaneamente sem esforço.',
    ],
  }),

  reacao: makeConfig({
    id: 'reacao',
    title: 'Frustração — Padrões de Reação à Frustração',
    shortTitle: 'Frustração',
    areaLabel: 'Temperamento',
    subtitle: 'Mapeamento de 8 dimensões reativas e construtivas diante de obstáculos e contrariedades',
    accentColor: '#14B8A6',
    estimatedMinutes: 12,
    totalQuestions: 37,
    isIntegrated: true,
    blockCount: 2,
    introMessage:
      'Você irá realizar o teste Frustração — Padrões de Reação à Frustração. Responda com sinceridade e atenção escolhendo a reação predominante, a intensidade emocional obrigatória e a frequência.',
    instructionBullets: [
      'Bloco 1 (31 situações cotidianas): escolha 1 das 4 reações (A–D), registre a intensidade emocional (obrigatória) e a frequência (atalhos 1–5).',
      'Bloco 2 (6 reflexões formativas opcionais): explore a origem dos padrões observados.',
      'Ao concluir o Bloco 1, seu progresso é salvo antes da etapa reflexiva.',
    ],
  }),

  eneagrama: makeConfig({
    id: 'eneagrama',
    title: 'Eneagrama — Personalidade e Autoconhecimento',
    shortTitle: 'Eneagrama',
    areaLabel: 'Emocional',
    subtitle: 'Mapeamento dos 9 Tipos Essenciais, Asas, Centros de Inteligência e Linhas de Crescimento',
    accentColor: '#D97706',
    estimatedMinutes: 12,
    totalQuestions: 50,
    introMessage:
      'Você irá realizar o inventário Eneagrama — Personalidade e Autoconhecimento. Responda com sinceridade avaliando o quanto cada afirmação descreve suas motivações centrais.',
    instructionBullets: [
      '50 afirmações avaliadas na escala de 0 (Discordo Totalmente) a 6 (Concordo Totalmente).',
      'Identifica seu tipo dominante, asa adjacente, centro de inteligência e direções de crescimento e estresse.',
    ],
  }),

  origem_disc: makeConfig({
    id: 'origem_disc',
    title: 'ORIGEM DISC — Influências Familiares na Formação do Perfil',
    shortTitle: 'ORIGEM DISC',
    areaLabel: 'Origem',
    subtitle: 'Investigação exploratória das referências familiares até os 18 anos em diálogo com o seu DISC',
    accentColor: '#6366F1',
    estimatedMinutes: 15,
    totalQuestions: 32,
    isIntegrated: true,
    blockCount: 4,
    introMessage:
      'Você irá realizar o teste ORIGEM DISC — Influências Familiares na Formação do Perfil. O instrumento analisa suas referências familiares até os 18 anos, reações na infância/adolescência e estilo atual, integrando automaticamente seu DISC concluído sem alterá-lo.',
    instructionBullets: [
      'Bloco A (12 situações): avalie cada alternativa de forma independente (Pai, Mãe, Ambos, Nenhum, Não me lembro e outros responsáveis).',
      'Blocos B e C (16 questões): reações até os 18 anos (com opção Não me lembro) e comportamento atual.',
      'Bloco D (4 questões): percepção consciente de aprendizados, diferenciação e escolhas pessoais.',
    ],
  }),
  roda_vida_competencias: makeConfig({
    id: 'roda_vida_competencias',
    title: 'Roda da Vida & Roda das Competências',
    shortTitle: 'Rodas (Vida + Competências)',
    areaLabel: 'Bônus · Nível 3',
    subtitle: 'Autoavaliação integrada em 2 blocos inseparáveis (96 itens)',
    accentColor: '#E11D48',
    estimatedMinutes: 18,
    totalQuestions: 96,
    isIntegrated: true,
    blockCount: 2,
    introMessage:
      'Você realiza sempre as duas rodas juntas para construir uma visão integrada de si mesmo: primeiro os 12 pilares da sua vida (escala 1 a 10) e, em seguida, 12 competências comportamentais essenciais (escala 1 a 5). Ao final, o relatório traz resumo, gráficos radar, explicações e PDI.',
    instructionBullets: [
      'Bloco 1 — Roda da Vida (12 áreas × 5 itens = 60 questões, escala 1 a 10).',
      'Bloco 2 — Roda das Competências (12 competências × 3 itens = 36 questões, escala 1 a 5).',
      'Relatório integrado com resumo executivo, gráficos radar, barras por eixo, explicações e plano de ação (PDI).',
    ],
  }),
};

export function getAssessmentConfig(id: string): AssessmentConfig {
  if (id === 'enneagram') return ASSESSMENT_CONFIGS.eneagrama;
  if (id === 'origem-disc') return ASSESSMENT_CONFIGS.origem_disc;
  if (
    id === 'roda-vida-competencias' ||
    id === 'roda_da_vida' ||
    id === 'roda_competencias'
  ) {
    return ASSESSMENT_CONFIGS.roda_vida_competencias;
  }
  return ASSESSMENT_CONFIGS[id] || ASSESSMENT_CONFIGS.disc;
}
