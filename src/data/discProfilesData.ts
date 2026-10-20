import { ProfileDetails } from '../types/disc';

export const PROFILES_CATALOG: Record<string, ProfileDetails> = {
  // ── 1. PERFIS PUROS ────────────────────────────────────────────────────────
  D: {
    code: 'D',
    title: 'O Comandante / Realizador',
    subtitle: 'Direto, corajoso e impulsionado por desafios audaciosos',
    quote: 'Resultados excelentes exigem coragem para decidir e agir.',
    summary: 'Você é uma pessoa altamente orientada para resultados, com forte espírito de liderança e ambição. Não teme desafios e prefere encarar os problemas de frente. Sua velocidade de raciocínio e foco no objetivo final inspiram agilidade e firmeza, embora precise tomar cuidado para não atropelar o ritmo dos outros.',
    primaryTrait: 'DOMINÂNCIA PURA (ALTA AÇÃO & FOCO NA TAREFA)',
    superpowers: [
      'Capacidade ímpar de tomada de decisão rápida sob pressão, sem paralisar diante de incertezas',
      'Foco inabalável no cumprimento de metas difíceis e prazos apertados',
      'Coragem para assumir riscos calculados e questionar processos ineficientes',
      'Destreza para resolver crises com objetividade e clareza de rumo',
    ],
    compatibleRoles: ['Diretor Executivo (CEO)', 'Gerente de Projetos Críticos', 'Empreendedor / Fundador', 'Líder de Vendas B2B', 'Gestor de Crise', 'Diretor Comercial'],
  },

  I: {
    code: 'I',
    title: 'O Comunicador / Inspirador',
    subtitle: 'Sociável, empático e fonte inesgotável de entusiasmo',
    quote: 'O segredo do sucesso está em conectar corações e mentes.',
    summary: 'Você é um gerador natural de relacionamentos, otimismo e criatividade. Tem grande facilidade para fazer amigos, quebrar gelos e mobilizar as pessoas. Seu magnetismo pessoal cria um ambiente leve, aberto e propício para o trabalho colaborativo.',
    primaryTrait: 'INFLUÊNCIA PURA (ALTA EXTROVERSÃO & FOCO EM PESSOAS)',
    superpowers: [
      'Habilidade natural para apresentações, vendas, negociações e comunicação cativante',
      'Capacidade de transformar ambientes tensos em espaços leves e acolhedores',
      'Pensamento criativo e facilidade para gerar conexões e parcerias valiosas',
      'Otimismo resiliente que mantém o ânimo da equipe elevado',
    ],
    compatibleRoles: ['Relações Públicas (PR)', 'Apresentador / Palestrante', 'Líder de Recursos Humanos / Cultura', 'Customer Success Manager', 'Diretor de Marketing'],
  },

  S: {
    code: 'S',
    title: 'O Pacificador / Guardião da Harmonia',
    subtitle: 'Confiável, paciente e genuinamente acolhedor',
    quote: 'A verdadeira força está na constância e na paz construída em equipe.',
    summary: 'Você é a âncora em que todos confiam — constante, leal e cuidadoso. Constrói confiança sólida através da consistência diária e do apoio silencioso nos bastidores. Prefere ambientes harmoniosos e previsíveis, evitando conflitos desnecessários.',
    primaryTrait: 'ESTABILIDADE PURA (RITMO CONSTANTE & FOCO EM PESSOAS)',
    superpowers: [
      'Profundamente leal, consistente e confiável em qualquer circunstância',
      'Excelente ouvinte e facilitador natural do trabalho em equipe',
      'Gera tranquilidade e segurança emocional em momentos turbulentos',
      'Mantém a qualidade por meio de uma execução metódica e contínua',
    ],
    compatibleRoles: ['Gerente de Atendimento ao Cliente', 'Coordenador Operacional', 'Especialista em Suporte', 'Assistente Administrativo Sênior', 'Administrador'],
  },

  C: {
    code: 'C',
    title: 'O Analista / Perfeccionista',
    subtitle: 'Sistemático, preciso e guiado por princípios elevados',
    quote: 'Qualidade superior nasce da atenção meticulosa aos detalhes e fatos.',
    summary: 'Você é analítico, detalhista e extremamente rigoroso com a qualidade. Busca a perfeição em tudo o que faz, apoiando-se em dados, regras e evidências lógicas antes de tomar qualquer decisão ou avançar em um projeto.',
    primaryTrait: 'CONFORMIDADE PURA (RIGOR TÉCNICO & FOCO EM REGRAS)',
    superpowers: [
      'Capacidade superior de identificar erros, riscos e inconsistências antes que virem problemas',
      'Entrega de trabalhos com altíssimo padrão de exatidão e qualidade técnica',
      'Apoio em dados concretos e lógica estruturada para fundamentar decisões',
      'Criação de processos organizados, seguros e auditáveis',
    ],
    compatibleRoles: ['Cientista de Dados', 'Auditor Chefe / Compliance', 'Engenheiro de Software Sênior', 'Atuário / Estatístico', 'Pesquisador'],
  },

  // ── 2. PERFIS COMBINADOS (12 COMBINAÇÕES) ──────────────────────────────────
  DI: {
    code: 'DI',
    title: 'O Motivador / Empreendedor',
    subtitle: 'Enérgico, carismático e focado em conquistas grandiosas',
    quote: 'Grandes visões se tornam realidade quando unimos paixão e execução.',
    summary: 'Você combina a força motriz da Dominância com a habilidade social da Influência. É uma pessoa cativante, persuasiva e dinâmica, capaz de vender ideias com brilho nos olhos e ao mesmo tempo puxar o ritmo para transformar planos em entregas concretas.',
    primaryTrait: 'DOMINÂNCIA + INFLUÊNCIA (AÇÃO RÁPIDA & FOCO EM PESSOAS/METAS)',
    superpowers: [
      'Excelente capacidade de mobilizar equipes em torno de novas metas audaciosas',
      'Negociação assertiva com alto poder de convencimento e carisma',
      'Iniciativa ousada para lançar projetos, negócios e inovações',
      'Otimismo inabalável diante de barreiras comerciais e operacionais',
    ],
    compatibleRoles: ['Diretor Comercial / Vendas', 'Head de Inovação', 'Fundador de Startup', 'Palestrante Corporativo', 'Gerente de Expansão'],
  },

  DS: {
    code: 'DS',
    title: 'O Concretizador / Líder Firme',
    subtitle: 'Determinado, perseverante e leal às metas e à equipe',
    quote: 'A vitória pertence aos que persistem com foco e disciplina.',
    summary: 'Você alia a força de decisão da Dominância com a constância e paciência da Estabilidade. É um perfil resolutivo que não desiste no primeiro obstáculo e cuida para que os compromissos sejam cumpridos até o fim, inspirando confiança e respeito.',
    primaryTrait: 'DOMINÂNCIA + ESTABILIDADE (FIRMEZA & PERSEVERANÇA)',
    superpowers: [
      'Capacidade de manter o rumo mesmo em momentos turbulentos de mercado',
      'Liderança consistente e confiável sem oscilações bruscas de humor',
      'Pragmatismo para transformar estratégias complexas em rotinas eficientes',
      'Firmeza na cobrança equilibrada com suporte aos liderados',
    ],
    compatibleRoles: ['Gerente de Operações (COO)', 'Diretor Industrial', 'Gestor de Projetos Sênior', 'Comandante de Operações', 'Gerente de Produção'],
  },

  DC: {
    code: 'DC',
    title: 'O Estrategista / Arquiteto de Soluções',
    subtitle: 'Racional, exigente e orientador de alta performance técnica',
    quote: 'Eficiência máxima é atingir grandes metas com precisão cirúrgica.',
    summary: 'Você combina a orientação a resultados da Dominância com o rigor analítico da Conformidade. É um pensador estratégico afiado, focado em resolver problemas complexos com o mais alto padrão de excelência e sem desperdício de recursos.',
    primaryTrait: 'DOMINÂNCIA + CONFORMIDADE (LÓGICA RÁPIDA & ALTA EXIGÊNCIA)',
    superpowers: [
      'Diagnóstico preciso de falhas em sistemas e processos críticos',
      'Capacidade de projetar planos e arquiteturas complexas com rigor técnico',
      'Imparcialidade e foco inegociável em métricas e indicadores de desempenho',
      'Visão de longo prazo unida à execução disciplinada',
    ],
    compatibleRoles: ['CFO / Diretor Financeiro', 'Arquiteto de Soluções', 'Diretor de Engenharia', 'Advogado Corporativo', 'Consultor Estratégico'],
  },

  ID: {
    code: 'ID',
    title: 'O Promotor / Conquistador',
    subtitle: 'Dinâmico, persuasivo e orientado à expansão veloz',
    quote: 'Vamos abrir novos caminhos e conquistar o que parecia impossível.',
    summary: 'Você une o magnetismo da Influência com a combatividade da Dominância. É uma pessoa de forte impacto público, que se destaca em negociações desafiadoras, lançamentos e na conquista de novos territórios.',
    primaryTrait: 'INFLUÊNCIA + DOMINÂNCIA (EXTROVERSÃO & AÇÃO ENÉRGICA)',
    superpowers: [
      'Excelente poder de persuasão e fechamento de grandes contratos',
      'Carisma para liderar equipes numerosas e conduzir transformações culturais',
      'Agilidade para pivotar ideias e aproveitar oportunidades de mercado instantaneamente',
      'Empenho incansável para vencer concorrências e metas comerciais',
    ],
    compatibleRoles: ['Diretor Comercial / CRO', 'Head de Expansão / M&A', 'Consultor Político', 'Apresentador Corporativo', 'Gerente de Vendas Nacionais'],
  },

  IS: {
    code: 'IS',
    title: 'O Conselheiro / Humanizador',
    subtitle: 'Acolhedor, compreensivo e construtor de relacionamentos profundos',
    quote: 'Cuidar das pessoas é a base para qualquer conquista duradoura.',
    summary: 'Você une a simpatia da Influência com a suavidade e paciência da Estabilidade. É um facilitador humano nato, preocupado com o clima da equipe, o bem-estar dos colegas e a construção de um ambiente de trabalho acolhedor e colaborativo.',
    primaryTrait: 'INFLUÊNCIA + ESTABILIDADE (CALOR HUMANO & HARMONIA)',
    superpowers: [
      'Habilidade ímpar para mediar conflitos e unir equipes em torno de propósitos comuns',
      'Escuta empática genuína que faz qualquer pessoa se sentir valorizada',
      'Facilidade para conduzir treinamentos, integração e acolhimento de novos talentos',
      'Lealdade inabalável aos colegas e à organização',
    ],
    compatibleRoles: ['Diretor de RH / People', 'Psicólogo Organizacional', 'Coach / Mentor Executivo', 'Gestor de Customer Success', 'Professor Universitário'],
  },

  IC: {
    code: 'IC',
    title: 'O Avaliador Criativo / Promotor Técnico',
    subtitle: 'Criativo, refinado e articulador de ideias inovadoras com embasamento',
    quote: 'A inovação brilhante precisa ser explicada com clareza e inteligência.',
    summary: 'Você combina a expressividade da Influência com o cuidado metodológico da Conformidade. Consegue comunicar conceitos complejos de forma atraente e criativa, unindo apelo visual/estético com rigor conceitual.',
    primaryTrait: 'INFLUÊNCIA + CONFORMIDADE (CRIATIVIDADE & RIGOR)',
    superpowers: [
      'Capacidade de traduzir ideias técnicas complexas em mensagens acessíveis e cativantes',
      'Senso estético e de qualidade superior em projetos de comunicação e design',
      'Atenção aos detalhes combinada com carisma na apresentação de resultados',
      'Capacidade crítica construtiva para avaliar campanhas e produtos',
    ],
    compatibleRoles: ['Product Marketing Manager', 'UX Designer / Pesquisador', 'Jornalista Especializado', 'Especialista em Branding', 'Instrutor Técnico'],
  },

  SD: {
    code: 'SD',
    title: 'O Concretizador Resiliente',
    subtitle: 'Metódico, firme e incansável na entrega de resultados sólidos',
    quote: 'Trabalho sério e constância geram os resultados mais sólidos.',
    summary: 'Você une a paciência da Estabilidade com a determinação da Dominância. É uma pessoa que planeja com cuidado, executa sem alarde e entrega com extrema confiabilidade, suportando pressões operacionais sem perder o foco.',
    primaryTrait: 'ESTABILIDADE + DOMINÂNCIA (CONSTÂNCIA & FIRMEZA)',
    superpowers: [
      'Capacidade de manter operações complexas rodando sem interrupções',
      'Resiliência física e mental para lidar com grandes volúmens de trabalho',
      'Fidelidade absoluta aos prazos e acordos firmados',
      'Apoio firme à liderança com execução independente',
    ],
    compatibleRoles: ['Gerente de Logística', 'Coordenador de Infraestrutura', 'Gestor de Contratos', 'Engenheiro de Produção', 'Diretor de Operações'],
  },

  SI: {
    code: 'SI',
    title: 'O Mediador Empático',
    subtitle: 'Colaborativo, inspirador e pacificador nato nas relações',
    quote: 'Um time unido e motivado supera qualquer desafio.',
    summary: 'Você combina a empatia da Estabilidade com o otimismo contagiante da Influência. É um aglutinador de equipes, promovendo um ambiente de respeito mútuo, alegria e cooperação contínua.',
    primaryTrait: 'ESTABILIDADE + INFLUÊNCIA (HARMONIA & CALOR HUMANO)',
    superpowers: [
      'Facilidade natural para engajar pessoas tímidas e integrá-las ao grupo',
      'Capacidade de eliminar atritos e criar um clima de segurança psicológica',
      'Paciência para explicar processos e apoiar o desenvolvimento de colegas',
      'Lealdade e entusiasmo na condução de projetos voltados a pessoas',
    ],
    compatibleRoles: ['Gerente de Treinamento & Cultura', 'Orientador Pedagógico', 'Terapeuta Organizacional', 'Gerente de Customer Experience', 'Assistente Social'],
  },

  SC: {
    code: 'SC',
    title: 'O Especialista Confiável',
    subtitle: 'Meticuloso, leal e guardião da qualidade e dos processos',
    quote: 'Processos bem feitos e seguros garantem a longevidade do negócio.',
    summary: 'Você une a paciência metódica da Estabilidade com o rigor técnico da Conformidade. É um profissional extremamente organizado, que zela pela exatidão, conformidade às regras e estabilidade dos sistemas.',
    primaryTrait: 'ESTABILIDADE + CONFORMIDADE (METODOLOGIA & PRECISÃO)',
    superpowers: [
      'Cuidado rigoroso com dados, relatórios, finanças e conformidade legal',
      'Consistência e previsibilidade em tarefas de alta repetição e complexidade',
      'Capacidade de antecipar riscos regulatórios e operacionais',
      'Organização impecável de arquivos, rotinas e documentações',
    ],
    compatibleRoles: ['Auditor / Compliance Officer', 'Contador Sênior', 'Analista de QA / Testes', 'DBA (Administrador de Banco)', 'Pesquisador de Laboratório'],
  },

  CD: {
    code: 'CD',
    title: 'O Estrategista Metódico',
    subtitle: 'Analítico, questionador e implacável na busca por excelência',
    quote: 'Sistemas perfeitos e seguros exigem rigor e pensamento crítico.',
    summary: 'Você combina o pensamento lógico da Conformidade com a ousadia estratégica da Dominância. É um resolvedor de problemas de alta complexidade técnica e estrutural, que não aceita soluções superficiais.',
    primaryTrait: 'CONFORMIDADE + DOMINÂNCIA (RIGOR & DECISÃO ESTRATÉGICA)',
    superpowers: [
      'Habilidade superior para reestruturar processos e eliminar gargalos crônicos',
      'Visão crítica e analítica afiada sobre viabilidade de projetos',
      'Coragem para impor padrões rigorosos de segurança e qualidade',
      'Foco inegociável em dados para fundamentar grandes decisões',
    ],
    compatibleRoles: ['Diretor de Compliance', 'CISO (Segurança da Informação)', 'Auditor de Riscos Corporativos', 'Engenheiro Chefe de Projetos', 'Gerente de Arquitetura'],
  },

  CI: {
    code: 'CI',
    title: 'O Comunicador Científico',
    subtitle: 'Analítico, articulado e especialista em dados com visão de futuro',
    quote: 'Dados complexos se tornam revolucionários quando bem comunicados.',
    summary: 'Você une a precisão analítica da Conformidade com a clareza expressiva da Influência. É capaz de mergulhar em análises profundas de dados e explicar conclusões complexas de forma didática, elegante e persuasiva.',
    primaryTrait: 'CONFORMIDADE + INFLUÊNCIA (ANÁLISE & COMUNICAÇÃO)',
    superpowers: [
      'Capacidade rara de unir profundidade técnica com oratória elegante',
      'Habilidade para apresentar relatórios complexos para públicos leigos ou executivos',
      'Pesquisa rigorosa combinada com inovação de mercado',
      'Análise preditiva de tendências com embasamento estatístico',
    ],
    compatibleRoles: ['Consultor de Business Intelligence', 'Pesquisador Científico', 'Professor Universitário', 'Arquiteto de Dados', 'Analista de Tendências'],
  },

  CS: {
    code: 'CS',
    title: 'O Especialista Cauteloso',
    subtitle: 'Seguro, prudente e guardião dos padrões de segurança',
    quote: 'A prudência e o planejamento evitam qualquer tipo de falha.',
    summary: 'Você une a cautela da Conformidade com a prudência metódica da Estabilidade. É um profissional focado na mitigação de riscos, segurança de processos e estabilidade de longo prazo, avesso a riscos desnecessários.',
    primaryTrait: 'CONFORMIDADE + ESTABILIDADE (PRUDÊNCIA & MÉTODO)',
    superpowers: [
      'Atenção minuciosa a normas de segurança, leis e procedimentos internos',
      'Prevenção rigorosa de riscos financeiros, trabalhistas e operacionais',
      'Constância e confiabilidade na execução de tarefas rotineiras e complexas',
      'Análise criteriosa antes de aprovar qualquer mudança',
    ],
    compatibleRoles: ['Engenheiro de Segurança do Trabalho', 'Analista de Risco de Crédito', 'Perito Contábil', 'Farmacêutico / Químico', 'Especialista em Normas Regulamentadoras'],
  },
};
