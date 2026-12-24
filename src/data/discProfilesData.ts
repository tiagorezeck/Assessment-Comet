import { ProfileDetails } from '../types/disc';

export const PROFILES_CATALOG: Record<string, ProfileDetails> = {
  // ── 1. PERFIS PUROS ────────────────────────────────────────────────────────
  D: {
    code: 'D',
    title: 'O Comandante / Realizador',
    subtitle: 'Direto, corajoso e movido por metas desafiadoras',
    quote: 'Resultados consistentes pedem coragem para decidir e agir.',
    summary: 'Você se orienta com clareza para resultados, assume a frente com naturalidade e não se intimida diante de obstáculos. Sua velocidade de raciocínio e o foco no objetivo trazem agilidade e firmeza para a equipe, embora valha o cuidado de respeitar o ritmo das outras pessoas.',
    primaryTrait: 'DOMINÂNCIA PURA (ALTA AÇÃO & FOCO NA TAREFA)',
    superpowers: [
      'Agilidade para decidir sob pressão sem travar diante de cenários incertos',
      'Foco firme no cumprimento de metas difíceis e prazos curtos',
      'Coragem para assumir riscos calculados e questionar processos lentos',
      'Objetividade para resolver crises e indicar um rumo claro',
    ],
    compatibleRoles: ['Diretor Executivo (CEO)', 'Gerente de Projetos Críticos', 'Empreendedor / Fundador', 'Líder de Vendas B2B', 'Gestor de Crise', 'Diretor Comercial'],
  },

  I: {
    code: 'I',
    title: 'O Comunicador / Inspirador',
    subtitle: 'Sociável, empático e cheio de entusiasmo',
    quote: 'Bons resultados nascem quando conseguimos envolver e conectar pessoas.',
    summary: 'Você constrói relações com facilidade, leva otimismo para o ambiente e tem facilidade para quebrar o gelo e mobilizar o grupo. Seu jeito acessível torna o clima mais leve e favorece a colaboração.',
    primaryTrait: 'INFLUÊNCIA PURA (ALTA EXTROVERSÃO & FOCO EM PESSOAS)',
    superpowers: [
      'Naturalidade para falar em público, vender ideias e negociar com carisma',
      'Facilidade para transformar ambientes tensos em conversas mais leves',
      'Criatividade para abrir contatos e formar parcerias produtivas',
      'Otimismo que ajuda a sustentar o ânimo da equipe nos momentos difíceis',
    ],
    compatibleRoles: ['Relações Públicas (PR)', 'Apresentador / Palestrante', 'Líder de Recursos Humanos / Cultura', 'Customer Success Manager', 'Diretor de Marketing'],
  },

  S: {
    code: 'S',
    title: 'O Pacificador / Guardião da Harmonia',
    subtitle: 'Confiável, paciente e genuinamente acolhedor',
    quote: 'A força duradoura vem da constância e do cuidado construído em equipe.',
    summary: 'Você funciona como um ponto de equilíbrio em quem os colegas confiam, sempre constante, leal e atento às necessidades do grupo. Constrói credibilidade pela regularidade das entregas e pelo apoio discreto no dia a dia, preferindo ambientes estáveis e sem atritos desnecessários.',
    primaryTrait: 'ESTABILIDADE PURA (RITMO CONSTANTE & FOCO EM PESSOAS)',
    superpowers: [
      'Lealdade e constância mesmo quando o cenário ao redor muda rápido',
      'Escuta atenta que facilita o diálogo e o trabalho em grupo',
      'Postura calma que transmite segurança em momentos de pressão',
      'Regularidade para manter rotinas e entregas com cuidado contínuo',
    ],
    compatibleRoles: ['Gerente de Atendimento ao Cliente', 'Coordenador Operacional', 'Especialista em Suporte', 'Assistente Administrativo Sênior', 'Administrador'],
  },

  C: {
    code: 'C',
    title: 'O Analista / Perfeccionista',
    subtitle: 'Sistemático, preciso e guiado por padrões elevados',
    quote: 'Qualidade sólida nasce do cuidado com os detalhes e da atenção aos fatos.',
    summary: 'Você observa com critério, valoriza a precisão e leva a qualidade muito a sério. Antes de decidir ou dar o próximo passo em um projeto, prefere reunir dados, conferir regras e avaliar o cenário com lógica.',
    primaryTrait: 'CONFORMIDADE PURA (RIGOR TÉCNICO & FOCO EM REGRAS)',
    superpowers: [
      'Olhar atento para identificar falhas, riscos e incoerências antes que cresçam',
      'Entregas consistentes e com alto padrão de exatidão técnica',
      'Decisões apoiadas em fatos concretos e análise lógica',
      'Capacidade de estruturar rotinas organizadas, seguras e fáceis de acompanhar',
    ],
    compatibleRoles: ['Cientista de Dados', 'Auditor Chefe / Compliance', 'Engenheiro de Software Sênior', 'Atuário / Estatístico', 'Pesquisador'],
  },

  // ── 2. PERFIS COMBINADOS (12 COMBINAÇÕES) ──────────────────────────────────
  DI: {
    code: 'DI',
    title: 'O Motivador / Empreendedor',
    subtitle: 'Enérgico, carismático e voltado para grandes conquistas',
    quote: 'Ideias ganham vida quando unimos entusiasmo e capacidade de execução.',
    summary: 'Sua atuação junta a força de decisão da Dominância com a facilidade de comunicação da Influência. Você consegue apresentar planos com entusiasmo, conquistar adesão e, ao mesmo tempo, manter o ritmo forte para transformar boas ideias em resultados concretos.',
    primaryTrait: 'DOMINÂNCIA + INFLUÊNCIA (AÇÃO RÁPIDA & FOCO EM PESSOAS/METAS)',
    superpowers: [
      'Mobilização rápida de equipes em torno de metas novas e desafiadoras',
      'Negociação firme com bom poder de convencimento e simpatia',
      'Iniciativa para tirar projetos, negócios e mudanças do papel',
      'Energia positiva mesmo diante de barreiras comerciais ou operacionais',
    ],
    compatibleRoles: ['Diretor Comercial / Vendas', 'Head de Inovação', 'Fundador de Startup', 'Palestrante Corporativo', 'Gerente de Expansão'],
  },

  DS: {
    code: 'DS',
    title: 'O Concretizador / Líder Firme',
    subtitle: 'Determinado, perseverante e leal às metas e ao time',
    quote: 'Resultados duradouros pertencem a quem persiste com foco e constância.',
    summary: 'Você reúne a firmeza para decidir da Dominância com a paciência e regularidade da Estabilidade. Costuma encarar obstáculos sem desistir cedo e acompanha os combinados até o fim, transmitindo segurança e respeito para a equipe.',
    primaryTrait: 'DOMINÂNCIA + ESTABILIDADE (FIRMEZA & PERSEVERANÇA)',
    superpowers: [
      'Firmeza para sustentar o rumo mesmo em períodos instáveis',
      'Liderança estável e previsível, sem oscilações bruscas de humor',
      'Senso prático para transformar planos complexos em rotinas que funcionam',
      'Equilíbrio entre cobrança objetiva e apoio direto aos colegas',
    ],
    compatibleRoles: ['Gerente de Operações (COO)', 'Diretor Industrial', 'Gestor de Projetos Sênior', 'Comandante de Operações', 'Gerente de Produção'],
  },

  DC: {
    code: 'DC',
    title: 'O Estrategista / Arquiteto de Soluções',
    subtitle: 'Racional, exigente e focado em alta qualidade técnica',
    quote: 'Eficiência real é alcançar metas importantes com precisão e sem desperdício.',
    summary: 'Aqui se unem a busca por resultado da Dominância e o cuidado analítico da Conformidade. Você pensa de forma estratégica e exigente, buscando resolver problemas complexos com alto padrão técnico e aproveitamento inteligente dos recursos.',
    primaryTrait: 'DOMINÂNCIA + CONFORMIDADE (LÓGICA RÁPIDA & ALTA EXIGÊNCIA)',
    superpowers: [
      'Identificação precisa de gargalos em sistemas e processos importantes',
      'Facilidade para desenhar planos e soluções estruturadas com rigor técnico',
      'Foco objetivo em indicadores e critérios claros de desempenho',
      'Visão de longo prazo aliada à execução disciplinada',
    ],
    compatibleRoles: ['CFO / Diretor Financeiro', 'Arquiteto de Soluções', 'Diretor de Engenharia', 'Advogado Corporativo', 'Consultor Estratégico'],
  },

  ID: {
    code: 'ID',
    title: 'O Promotor / Conquistador',
    subtitle: 'Dinâmico, persuasivo e focado em crescimento rápido',
    quote: 'Novos caminhos se abrem quando temos coragem para propor e energia para conquistar.',
    summary: 'O carisma da Influência se soma aqui à iniciativa direta da Dominância. Você gera forte impacto ao se apresentar, se destaca em negociações exigentes e tem facilidade para abrir frentes novas e mobilizar metas ambiciosas.',
    primaryTrait: 'INFLUÊNCIA + DOMINÂNCIA (EXTROVERSÃO & AÇÃO ENÉRGICA)',
    superpowers: [
      'Força de convencimento e facilidade para fechar acordos importantes',
      'Carisma para conduzir equipes grandes e processos de mudança',
      'Agilidade para adaptar ideias e aproveitar boas oportunidades rapidamente',
      'Disposição firme para vencer metas comerciais e desafios competitivos',
    ],
    compatibleRoles: ['Diretor Comercial / CRO', 'Head de Expansão / M&A', 'Consultor Político', 'Apresentador Corporativo', 'Gerente de Vendas Nacionais'],
  },

  IS: {
    code: 'IS',
    title: 'O Conselheiro / Humanizador',
    subtitle: 'Acolhedor, compreensivo e bom construtor de vínculos',
    quote: 'Cuidar bem das pessoas sustenta qualquer conquista ao longo do tempo.',
    summary: 'Você junta a simpatia da Influência com a calma e paciência da Estabilidade. Tem atenção genuína pelo clima do grupo, pelo bem-estar dos colegas e pela construção de relações cooperativas e de confiança.',
    primaryTrait: 'INFLUÊNCIA + ESTABILIDADE (CALOR HUMANO & HARMONIA)',
    superpowers: [
      'Facilidade para mediar desacordos e aproximar colegas em torno de objetivos comuns',
      'Escuta atenta e acolhedora que faz as pessoas se sentirem respeitadas',
      'Jeito natural para conduzir treinamentos e integrar novos membros',
      'Lealdade consistente aos colegas e aos compromissos assumidos',
    ],
    compatibleRoles: ['Diretor de RH / People', 'Psicólogo Organizacional', 'Coach / Mentor Executivo', 'Gestor de Customer Success', 'Professor Universitário'],
  },

  IC: {
    code: 'IC',
    title: 'O Avaliador Criativo / Promotor Técnico',
    subtitle: 'Criativo, cuidadoso e bom comunicador de ideias técnicas',
    quote: 'Uma boa ideia ganha força quando é explicada com clareza e fundamento.',
    summary: 'A expressividade da Influência anda junto com o cuidado analítico da Conformidade. Você consegue explicar assuntos complexos de maneira atraente e didática, unindo boa apresentação com base técnica sólida.',
    primaryTrait: 'INFLUÊNCIA + CONFORMIDADE (CRIATIVIDADE & RIGOR)',
    superpowers: [
      'Facilidade para traduzir temas técnicos complexos em linguagem simples e envolvente',
      'Cuidado estético e atenção à qualidade em apresentações, textos e projetos',
      'Olhar atento aos detalhes sem perder a leveza na hora de apresentar resultados',
      'Senso crítico construtivo para avaliar produtos, campanhas e materiais',
    ],
    compatibleRoles: ['Product Marketing Manager', 'UX Designer / Pesquisador', 'Jornalista Especializado', 'Especialista em Branding', 'Instrutor Técnico'],
  },

  SD: {
    code: 'SD',
    title: 'O Concretizador Resiliente',
    subtitle: 'Metódico, firme e constante na entrega de resultados',
    quote: 'Trabalho constante e bem planejado produz os resultados mais confiáveis.',
    summary: 'A paciência da Estabilidade encontra aqui a firmeza da Dominância. Você planeja com cuidado, trabalha sem alarde e entrega com alta confiabilidade, mantendo o foco mesmo quando a pressão aumenta.',
    primaryTrait: 'ESTABILIDADE + DOMINÂNCIA (CONSTÂNCIA & FIRMEZA)',
    superpowers: [
      'Capacidade de manter operações complexas funcionando sem sobressaltos',
      'Fôlego e estabilidade para lidar com grandes volumes de trabalho',
      'Respeito rigoroso a prazos e combinados assumidos',
      'Apoio firme aos objetivos da liderança com autonomia na execução',
    ],
    compatibleRoles: ['Gerente de Logística', 'Coordenador de Infraestrutura', 'Gestor de Contratos', 'Engenheiro de Produção', 'Diretor de Operações'],
  },

  SI: {
    code: 'SI',
    title: 'O Mediador Empático',
    subtitle: 'Colaborativo, acolhedor e promotor de um bom clima',
    quote: 'Equipes unidas e motivadas atravessam desafios difíceis com mais leveza.',
    summary: 'Você reúne a empatia da Estabilidade com o entusiasmo da Influência. Ajuda a aproximar colegas, reduz tensões do dia a dia e favorece um ambiente de respeito, cooperação e boa convivência.',
    primaryTrait: 'ESTABILIDADE + INFLUÊNCIA (HARMONIA & CALOR HUMANO)',
    superpowers: [
      'Jeito acolhedor para incluir pessoas mais quietas e integrá-las ao time',
      'Habilidade para diminuir atritos e construir confiança no grupo',
      'Paciência para ensinar processos e apoiar o crescimento dos colegas',
      'Dedicação constante em projetos ligados a pessoas e cultura',
    ],
    compatibleRoles: ['Gerente de Treinamento & Cultura', 'Orientador Pedagógico', 'Terapeuta Organizacional', 'Gerente de Customer Experience', 'Assistente Social'],
  },

  SC: {
    code: 'SC',
    title: 'O Especialista Confiável',
    subtitle: 'Cuidadoso, leal e atento à qualidade dos processos',
    quote: 'Processos bem estruturados dão segurança e longevidade ao trabalho.',
    summary: 'A constância da Estabilidade se soma aqui à precisão da Conformidade. Você trabalha de forma organizada, zela pela exatidão das informações, respeita normas e mantém a rotina em ordem.',
    primaryTrait: 'ESTABILIDADE + CONFORMIDADE (METODOLOGIA & PRECISÃO)',
    superpowers: [
      'Cuidado rigoroso com dados, relatórios, números e regras',
      'Regularidade e precisão mesmo em tarefas detalhadas e repetitivas',
      'Olhar preventivo para evitar riscos operacionais e falhas de norma',
      'Organização consistente de arquivos, fluxos e documentos',
    ],
    compatibleRoles: ['Auditor / Compliance Officer', 'Contador Sênior', 'Analista de QA / Testes', 'DBA (Administrador de Banco)', 'Pesquisador de Laboratório'],
  },

  CD: {
    code: 'CD',
    title: 'O Estrategista Metódico',
    subtitle: 'Analítico, questionador e exigente com a qualidade',
    quote: 'Sistemas seguros e eficientes exigem critério técnico e olhar crítico.',
    summary: 'Você junta o raciocínio lógico da Conformidade com a iniciativa da Dominância. Costuma encarar problemas técnicos e estruturais complexos de frente, sem se contentar com soluções improvisadas.',
    primaryTrait: 'CONFORMIDADE + DOMINÂNCIA (RIGOR & DECISÃO ESTRATÉGICA)',
    superpowers: [
      'Habilidade para reorganizar processos e destravar gargalos antigos',
      'Olhar crítico apurado para avaliar se um projeto realmente se sustenta',
      'Firmeza para defender padrões altos de qualidade e segurança',
      'Apoio constante em fatos e dados para embasar decisões importantes',
    ],
    compatibleRoles: ['Diretor de Compliance', 'CISO (Segurança da Informação)', 'Auditor de Riscos Corporativos', 'Engenheiro Chefe de Projetos', 'Gerente de Arquitetura'],
  },

  CI: {
    code: 'CI',
    title: 'O Comunicador Científico',
    subtitle: 'Analítico, articulado e bom tradutor de dados complexos',
    quote: 'Dados bem analisados geram impacto quando são comunicados com clareza.',
    summary: 'A precisão da Conformidade se une aqui à clareza expressiva da Influência. Você consegue aprofundar análises complexas e explicar o que descobriu de modo claro, envolvente e convincente.',
    primaryTrait: 'CONFORMIDADE + INFLUÊNCIA (ANÁLISE & COMUNICAÇÃO)',
    superpowers: [
      'Facilidade para unir profundidade técnica e comunicação clara',
      'Boa didática para apresentar relatórios densos a públicos não técnicos',
      'Equilíbrio entre pesquisa séria e leitura prática de mercado',
      'Capacidade de antecipar cenários com boa base estatística',
    ],
    compatibleRoles: ['Consultor de Business Intelligence', 'Pesquisador Científico', 'Professor Universitário', 'Arquiteto de Dados', 'Analista de Tendências'],
  },

  CS: {
    code: 'CS',
    title: 'O Especialista Cauteloso',
    subtitle: 'Prudente, organizado e atento à segurança das rotinas',
    quote: 'Prudência e planejamento evitam falhas que custam caro depois.',
    summary: 'Você une a cautela analítica da Conformidade com a prudência estável da Estabilidade. Concentra-se em reduzir riscos, manter processos seguros e preservar a estabilidade a longo prazo, evitando apostas sem fundamento.',
    primaryTrait: 'CONFORMIDADE + ESTABILIDADE (PRUDÊNCIA & MÉTODO)',
    superpowers: [
      'Atenção rigorosa a normas de segurança, leis e regras internas',
      'Prevenção cuidadosa de riscos financeiros, operacionais e legais',
      'Confiabilidade na execução de atividades técnicas e contínuas',
      'Análise cuidadosa antes de aprovar qualquer mudança importante',
    ],
    compatibleRoles: ['Engenheiro de Segurança do Trabalho', 'Analista de Risco de Crédito', 'Perito Contábil', 'Farmacêutico / Químico', 'Especialista em Normas Regulamentadoras'],
  },

  DISC: {
    code: 'DISC',
    title: 'O Perfil DISC Completo / Equilibrado',
    subtitle: 'Versátil, adaptável e capaz de transitar entre os quatro estilos',
    quote: 'Flexibilidade é força quando vem acompanhada de consciência e propósito.',
    summary: 'Todos os quatro fatores ficaram muito próximos da linha de energia (diferença máxima de 3 pontos de 50%, entre 47% e 53%). Isso caracteriza um perfil DISC completo e equilibrado: você consegue acessar os pontos fortes de todos os estilos — iniciativa (D), conexão (I), constância (S) e análise (C) — mas também precisa estar atento aos excessos e desgastes de cada um deles.',
    primaryTrait: 'D + I + S + C (EQUILÍBRIO & VERSATILIDADE)',
    superpowers: [
      'Facilidade para transitar entre ritmo rápido, diálogo, escuta e análise conforme a situação',
      'Boa mediação entre pessoas com perfis muito diferentes na equipe',
      'Capacidade de assumir tanto decisões práticas quanto revisões detalhadas',
      'Atenção redobrada para não oscilar entre os pontos fracos dos quatro estilos sob pressão',
    ],
    compatibleRoles: ['Gestor Generalista', 'Consultor Organizacional', 'Coordenador de Projetos', 'Líder de Operações', 'Empreendedor'],
  },
};

export const PROFILE_SHORT_LABELS: Record<string, string> = {
  D: 'COMANDANTE',
  I: 'COMUNICADOR',
  S: 'PACIFICADOR',
  C: 'ANALISTA',
  DISC: 'EQUILIBRADO',
  DI: 'MOTIVADOR',
  DS: 'CONCRETIZADOR',
  DC: 'ESTRATEGISTA',
  ID: 'PROMOTOR',
  IS: 'CONSELHEIRO',
  IC: 'AVALIADOR',
  SD: 'CONCRETIZADOR',
  SI: 'MEDIADOR',
  SC: 'ESPECIALISTA',
  CD: 'ESTRATEGISTA',
  CI: 'COMUNICADOR',
  CS: 'ESPECIALISTA',
};

export function getProfileShortLabel(code: string): string {
  const normalized = code.replace('/', '').toUpperCase();
  if (PROFILE_SHORT_LABELS[normalized]) {
    return PROFILE_SHORT_LABELS[normalized];
  }
  const entry = PROFILES_CATALOG[normalized];
  if (entry) {
    return entry.title
      .split('/')[0]
      .replace(/^O\s+/i, '')
      .trim()
      .toUpperCase();
  }
  return 'PERFIL DISC';
}

