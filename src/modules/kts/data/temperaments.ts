import { TemperamentId, TemperamentInfo } from '../types/kts';

export const TEMPERAMENTS: Record<TemperamentId, TemperamentInfo> = {
  SP: {
    id: 'SP',
    name: 'Artesãos',
    title: 'Ação prática, agilidade e leitura do momento',
    motto: 'Viver o presente com liberdade, prática e movimento.',
    coreNature: 'Sensorial e Perceptivo (Sensing - Perceiving)',
    description:
      'Os Artesãos são pessoas práticas, dinâmicas e muito atentas ao que acontece no momento. Valorizam a liberdade para agir, a espontaneidade e a capacidade de responder rápido a desafios concretos. Costumam se destacar quando precisam resolver imprevistos na hora, usando bom senso prático, coordenação e senso estético.',
    coreDrive: 'Autonomia para agir, experimentação prática e resultado imediato.',
    keyStrengths: [
      'Facilidade para se adaptar e improvisar em situações urgentes',
      'Atenção voltada para fatos concretos e para o que funciona na prática',
      'Coragem para testar novas ideias e sair do roteiro',
      'Energia que movimenta o ambiente e envolve quem está por perto',
      'Habilidade manual, técnica ou estética para lidar com recursos e ferramentas',
    ],
    growthAreas: [
      'Deixar em segundo plano consequências de longo prazo ou planejamentos detalhados',
      'Perder a paciência com burocracias, teorias longas e tarefas repetitivas',
      'Mudar de foco quando um projeto perde o ritmo ou a novidade',
      'Ter dificuldade com regras rígidas que limitam sua liberdade de ação',
    ],
    roles: [
      {
        code: 'ESTP',
        titlePt: 'O Promotor',
        titleEn: 'The Promoter',
        summary:
          'Persuasivo, ativo e direto. O ESTP gosta de negociar, mobilizar pessoas e destravar impasses na hora com muita desenvoltura.',
        communication:
          'Direta, animada e bem-humorada. Prefere conversas objetivas, com exemplos reais e sem rodeios.',
        workStyle:
          'Voltado a resultados rápidos, ambientes dinâmicos e negociações em que possa agir com agilidade.',
        decisionMaking:
          'Prática e rápida, escolhendo o caminho que traz o melhor efeito imediato.',
        recommendedCareers: [
          'Empreendedorismo',
          'Negociação e Vendas Corporativas',
          'Gestão de Crises e Operações',
          'Corretagem Imobiliária / Financeira',
          'Atleta Profissional / Treinador',
        ],
      },
      {
        code: 'ISTP',
        titlePt: 'O Operador / Artesão Técnico',
        titleEn: 'The Crafter',
        summary:
          'Observador tranquilo, firme sob pressão e habilidoso com sistemas práticos. Entende com facilidade como as coisas funcionam por dentro.',
        communication:
          'Enxuta, precisa e baseada em fatos. Fala quando tem algo útil e concreto a acrescentar.',
        workStyle:
          'Autônomo, focado em identificar falhas e melhorar ferramentas ou processos técnicos com eficiência.',
        decisionMaking:
          'Lógica, objetiva e apoiada no funcionamento real dos fatos.',
        recommendedCareers: [
          'Engenharia Mecânica / Mecatrônica',
          'Desenvolvimento de Software / DevOps',
          'Aviação / Pilotagem',
          'Cirurgia / Atendimento de Emergência',
          'Análise Forense e Investigação Técnica',
        ],
      },
      {
        code: 'ESFP',
        titlePt: 'O Animador',
        titleEn: 'The Performer',
        summary:
          'Caloroso, generoso e expressivo. O ESFP traz leveza para os ambientes e cria experiências agradáveis com empatia e bom humor.',
        communication:
          'Entusiasmada, acolhedora e expressiva. Cria conexão rápida por meio do afeto e da espontaneidade.',
        workStyle:
          'Colaborativo, espontâneo e próximo das pessoas, evitando rotinas isoladas e monótonas.',
        decisionMaking:
          'Guiada por como a escolha vai afetar o clima entre as pessoas e o bem-estar no presente.',
        recommendedCareers: [
          'Artes Cênicas e Entretenimento',
          'Relações Públicas e Eventos',
          'Hotelaria e Hospitalidade de Luxo',
          'Educação Infantil e Recreação',
          'Design de Moda e Beleza',
        ],
      },
      {
        code: 'ISFP',
        titlePt: 'O Compositor / Criador Sensível',
        titleEn: 'The Composer',
        summary:
          'Sensível, tranquilo e autêntico. O ISFP expressa seus sentimentos por meio da criação, de gestos discretos de cuidado e de forte sintonia com o que valoriza.',
        communication:
          'Gentil, reservada e acolhedora. Prefere ouvir com atenção a tentar convencer os outros.',
        workStyle:
          'Com espaço próprio, ritmo respeitado e trabalho alinhado aos seus valores e senso estético.',
        decisionMaking:
          'Guiada pela sensibilidade e pelos valores pessoais, buscando respeito e coerência.',
        recommendedCareers: [
          'Design Gráfico / Artes Visuais',
          'Gastronomia Autoral',
          'Medicina Veterinária e Cuidado Animal',
          'Fotografia e Produção Audiovisual',
          'Fisioterapia e Terapias Integrativas',
        ],
      },
    ],
  },
  SJ: {
    id: 'SJ',
    name: 'Guardiões',
    title: 'Estabilidade, responsabilidade e organização',
    motto: 'Cuidar das pessoas e das rotinas, cumprir combinados e manter a ordem.',
    coreNature: 'Sensorial e Julgador (Sensing - Judging)',
    description:
      'Os Guardiões sustentam o funcionamento do dia a dia nos grupos e organizações. Valorizam a responsabilidade, a lealdade, os compromissos assumidos e o cuidado com o que foi construído. Com bom senso de logística, acompanham prazos, protegem recursos e ajudam a manter o ambiente seguro e previsível.',
    coreDrive: 'Segurança, dever cumprido, estabilidade e pertencimento.',
    keyStrengths: [
      'Alto senso de responsabilidade, disciplina e pontualidade',
      'Facilidade para organizar rotinas, finanças e processos com clareza',
      'Lealdade constante à equipe, à família e às instituições das quais faz parte',
      'Cuidado na gestão de riscos e preservação de recursos importantes',
      'Paciência e firmeza para conduzir tarefas detalhadas até o fim',
    ],
    growthAreas: [
      'Resistência a mudanças bruscas ou dificuldade para deixar métodos conhecidos de lado',
      'Sobrecarga por assumir responsabilidades demais no lugar dos outros',
      'Exigência elevada consigo e com os colegas quanto ao cumprimento de regras',
      'Dificuldade para descansar enquanto ainda houver tarefas pendentes',
    ],
    roles: [
      {
        code: 'ESTJ',
        titlePt: 'O Supervisor',
        titleEn: 'The Supervisor',
        summary:
          'Líder decidido, organizado e direto. O ESTJ assume a coordenação com naturalidade para definir regras claras, alinhar a equipe e entregar resultados consistentes.',
        communication:
          'Direta, clara e assertiva. Prefere conversas objetivas, sem meias palavras.',
        workStyle:
          'Metódico, apoiado em processos definidos, metas claras e papéis bem distribuídos.',
        decisionMaking:
          'Racional, baseada em regras conhecidas, dados concretos e experiências que já deram certo.',
        recommendedCareers: [
          'Gestão de Operações e Direção Geral',
          'Direito e Magistratura',
          'Finanças Corporativas e Controladoria',
          'Gestão Pública e Militar',
          'Engenharia Civil e Gestão de Obras',
        ],
      },
      {
        code: 'ISTJ',
        titlePt: 'O Inspetor',
        titleEn: 'The Inspector',
        summary:
          'Cuidadoso, metódico e muito fiel à palavra dada. O ISTJ valoriza fatos precisos, senso de dever e consistência ao longo do tempo.',
        communication:
          'Baseada em fatos, discreta e objetiva. Fala o necessário, com atenção à exatidão.',
        workStyle:
          'Detalhista, concentrado e comprometido em seguir os procedimentos sem improvisos arriscados.',
        decisionMaking:
          'Lógica e criteriosa, apoiada em registros, normas e evidências concretas.',
        recommendedCareers: [
          'Auditoria, Contabilidade e Compliance',
          'Análise de Risco e Segurança da Informação',
          'Administração de Bancos de Dados',
          'Perícia Criminal e Investigação',
          'Arquivologia e Gestão Patrimonial',
        ],
      },
      {
        code: 'ESFJ',
        titlePt: 'O Provedor',
        titleEn: 'The Provider',
        summary:
          'Atencioso, cooperativo e preocupado com o bem-estar do grupo. O ESFJ se empenha para manter o ambiente acolhedor, preservar boas tradições e garantir que ninguém fique desamparado.',
        communication:
          'Afetuosa, animada e inclusiva. Percebe com facilidade como as pessoas do grupo estão se sentindo.',
        workStyle:
          'Colaborativo, organizado e voltado para o trabalho em equipe e a convivência saudável.',
        decisionMaking:
          'Considera o impacto nas pessoas, a cooperação do grupo e a harmonia das relações.',
        recommendedCareers: [
          'Gestão de Recursos Humanos e Cultura',
          'Enfermagem e Cuidados de Saúde',
          'Pedagogia e Gestão Escolar',
          'Assistência Social e ONGs Comunitárias',
          'Assessoria de Comunicação e Eventos',
        ],
      },
      {
        code: 'ISFJ',
        titlePt: 'O Protetor',
        titleEn: 'The Protector',
        summary:
          'Leal, paciente e muito dedicado. O ISFJ atua nos bastidores com atenção aos detalhes que a maioria deixa passar, cuidando para que todos estejam bem atendidos.',
        communication:
          'Suave, atenciosa e discreta. Demonstra cuidado muito mais por atitudes práticas do que por longos discursos.',
        workStyle:
          'Constante, confiável e voltado à qualidade do serviço e ao apoio próximo aos colegas.',
        decisionMaking:
          'Ponderada, guiada pelo cuidado com as pessoas, pelo respeito aos combinados e pela segurança.',
        recommendedCareers: [
          'Medicina da Família / Enfermagem',
          'Biblioteconomia e Conservação Histórica',
          'Educação Especial / Psicopedagogia',
          'Atendimento Humanizado ao Cliente',
          'Secretariado Executivo e Suporte Institucional',
        ],
      },
    ],
  },
  NF: {
    id: 'NF',
    name: 'Idealistas',
    title: 'Propósito, conexão humana e desenvolvimento',
    motto: 'Buscar sentido, inspirar pessoas e construir relações verdadeiras.',
    coreNature: 'Intuitivo e Sentimental (Intuitive - Feeling)',
    description:
      'Os Idealistas são movidos pela busca de significado, coerência pessoal e desenvolvimento humano. Com boa leitura das emoções e facilidade para construir pontes, procuram enxergar além do óbvio e promover diálogo, propósito e mudanças positivas nas relações.',
    coreDrive: 'Autenticidade, empatia e realização pessoal com propósito.',
    keyStrengths: [
      'Sensibilidade para perceber motivações, sentimentos e necessidades não ditas',
      'Capacidade de apresentar ideias de futuro que mobilizam e inspiram as pessoas',
      'Fidelidade aos próprios princípios e senso ético nas escolhas',
      'Criatividade para mediar conflitos e aproximar pontos de vista diferentes',
      'Facilidade para incentivar o crescimento e o melhor de cada pessoa',
    ],
    growthAreas: [
      'Desgaste intenso diante de conflitos diretos ou ambientes hostis',
      'Expectativas muito altas que podem gerar frustração diante das limitações práticas',
      'Dificuldade para dizer "não" e tendência a carregar problemas alheios',
      'Desconforto com decisões frias que ignoram os efeitos sobre as pessoas',
    ],
    roles: [
      {
        code: 'ENFJ',
        titlePt: 'O Professor',
        titleEn: 'The Teacher',
        summary:
          'Envolvente, atento ao potencial alheio e bom comunicador. O ENFJ lidera pelo exemplo e pelo estímulo constante, ajudando pessoas e equipes a crescerem juntas.',
        communication:
          'Calorosa, clara e persuasiva. Sabe ler o clima da conversa e engajar quem está ouvindo.',
        workStyle:
          'Focado em formação, mentoria, condução de grupos e construção de ambientes colaborativos.',
        decisionMaking:
          'Centrada nas pessoas, avaliando como cada caminho ajuda o grupo a se desenvolver.',
        recommendedCareers: [
          'Liderança Organizacional e Coaching Executivo',
          'Educação Universitária e Formação Docente',
          'Diplomacia e Relações Internacionais',
          'Comunicação Social e Jornalismo Humanitário',
          'Psicologia Clínica e Psicoterapia',
        ],
      },
      {
        code: 'INFJ',
        titlePt: 'O Conselheiro',
        titleEn: 'The Counselor',
        summary:
          'Reservado, profundo e perspicaz. O INFJ combina sensibilidade para entender pessoas com firmeza para transformar convicções em trabalho consistente.',
        communication:
          'Reflexiva, profunda e atenta. Prefere conversas individuais com conteúdo real a bate-papos superficiais.',
        workStyle:
          'Autônomo, voltado a projetos com sentido de longo prazo e ambientes tranquilos para pensar.',
        decisionMaking:
          'Intuitiva e guiada por coerência interna e impacto humano duradouro.',
        recommendedCareers: [
          'Psicologia e Psicanálise',
          'Escrita Autoral e Filosofia',
          'Consultoria de Carreira e Orientação Espiritual',
          'Direção Criativa e Arquitetura Conceitual',
          'Defensoria Pública e Direitos Humanos',
        ],
      },
      {
        code: 'ENFP',
        titlePt: 'O Campeão',
        titleEn: 'The Champion',
        summary:
          'Espontâneo, curioso e cheio de ideias. O ENFP enxerga possibilidades onde outros veem rotina e costuma contagiar as pessoas com entusiasmo e criatividade.',
        communication:
          'Viva, expressiva e cheia de associações criativas. Conecta assuntos distintos com facilidade.',
        workStyle:
          'Colaborativo, dinâmico e com pouca burocracia, preferindo projetos variados e estimulantes.',
        decisionMaking:
          'Aberta a novas possibilidades, escolhendo caminhos alinhados aos próprios valores.',
        recommendedCareers: [
          'Inovação, Design Thinking e Futurismo',
          'Publicidade, Branding e Storytelling',
          'Jornalismo Investigativo e Produção de Conteúdo',
          'Facilitação de Workshops e Treinamentos',
          'Empreendedorismo Social',
        ],
      },
      {
        code: 'INFP',
        titlePt: 'O Curador / Mediador',
        titleEn: 'The Healer',
        summary:
          'Sensível, reservado e fiel ao que acredita. O INFP tem uma vida interior rica e procura manter coerência entre suas escolhas diárias e seus valores.',
        communication:
          'Gentil, cuidadosa e sincera. Muitas vezes se expressa ainda melhor por escrito do que falando na hora.',
        workStyle:
          'Independente, flexível e focado em atividades que tenham significado verdadeiro.',
        decisionMaking:
          'Guiada pela própria consciência, pelos sentimentos e pela fidelidade aos seus princípios.',
        recommendedCareers: [
          'Literatura, Tradução e Poesia',
          'Psicoterapia e Terapia Artística',
          'Antropologia e Pesquisa Cultural',
          'Composição Musical e Design Editorial',
          'Ativismo Ambiental e Defesa da Natureza',
        ],
      },
    ],
  },
  NT: {
    id: 'NT',
    name: 'Racionais',
    title: 'Estratégia, lógica e compreensão de sistemas',
    motto: 'Entender como as coisas funcionam, planejar com inteligência e resolver problemas complexos.',
    coreNature: 'Intuitivo e Pensador (Intuitive - Thinking)',
    description:
      'Os Racionais valorizam o conhecimento, a competência técnica e a visão estratégica. Gostam de entender as causas por trás dos fenômenos em vez de apenas aceitar respostas prontas. Costumam estruturar ideias com clareza, desenhar sistemas eficientes e lidar bem com problemas complexos.',
    coreDrive: 'Competência, clareza lógica e domínio de desafios complexos.',
    keyStrengths: [
      'Visão de longo prazo para antecipar cenários e consequências',
      'Raciocínio lógico firme, com pouca interferência de pressões do momento',
      'Curiosidade constante para entender as causas reais de um problema',
      'Facilidade para simplificar e organizar estruturas complexas',
      'Exigência com a própria evolução técnica e qualidade do trabalho',
    ],
    growthAreas: [
      'Impaciência com falhas de processo ou com o ritmo de aprendizagem dos outros',
      'Passar uma imagem distante, cética ou dura demais em conversas delicadas',
      'Demorar a agir tentando fechar o plano perfeito antes de testar na prática',
      'Dar pouca atenção a formalidades sociais e ao impacto emocional das críticas',
    ],
    roles: [
      {
        code: 'ENTJ',
        titlePt: 'O Marechal / Comandante',
        titleEn: 'The Fieldmarshal',
        summary:
          'Estrategista firme, decidido e voltado para resultados amplos. O ENTJ organiza recursos, define metas ambiciosas e conduz mudanças estruturais com segurança.',
        communication:
          'Assertiva, direta e desafiadora. Valoriza argumentos consistentes e objetividade.',
        workStyle:
          'Posição de coordenação, planejamento estratégico e corte rápido de gargalos e desperdícios.',
        decisionMaking:
          'Estratégica e firme, voltada para eficiência e metas de longo prazo.',
        recommendedCareers: [
          'Presidência Corporativa (CEO / COO)',
          'Consultoria de Estratégia Empresarial',
          'Venture Capital e Fusões e Aquisições',
          'Engenharia de Sistemas Complexos',
          'Liderança Política e Econômica',
        ],
      },
      {
        code: 'INTJ',
        titlePt: 'O Mentor / Arquiteto Estratégico',
        titleEn: 'The Mastermind',
        summary:
          'Independente, analítico e atento aos movimentos futuros. O INTJ enxerga padrões com antecedência e monta planos bem estruturados para chegar aos seus objetivos.',
        communication:
          'Precisa, lógica e sem rodeios. Gosta de conversas profundas sobre ideias e estratégias.',
        workStyle:
          'Concentrado e autônomo, focado em desenhar modelos, estratégias e soluções originais.',
        decisionMaking:
          'Baseada em análise lógica, cenários futuros e critérios bem definidos.',
        recommendedCareers: [
          'Arquitetura de Software e Inteligência Artificial',
          'Pesquisa Científica e Física Teórica',
          'Estratégia Militar ou Empresarial de Longo Prazo',
          'Economia e Modelagem Financeira Quantitativa',
          'Gestão de Inovação e P&D',
        ],
      },
      {
        code: 'ENTP',
        titlePt: 'O Inventor',
        titleEn: 'The Inventor',
        summary:
          'Curioso, ágil e criativo para resolver problemas. O ENTP questiona o jeito tradicional de fazer as coisas e encontra saídas novas onde outros veem limite.',
        communication:
          'Rápida, instigante e argumentativa. Gosta de debater ideias e testar diferentes pontos de vista.',
        workStyle:
          'Dinâmico, focado em criar protótipos e abrir caminhos novos, preferindo delegar rotinas repetitivas.',
        decisionMaking:
          'Exploratória e conceitual, avaliando o potencial de melhoria e novidade de cada opção.',
        recommendedCareers: [
          'Inovação Tecnológica e Startups',
          'Direito Contencioso e Arbitragem Estratégica',
          'Pesquisa de Produtos Disruptivos',
          'Jornalismo Crítico e Ensaios Filosóficos',
          'Consultoria em Modelos de Negócios',
        ],
      },
      {
        code: 'INTP',
        titlePt: 'O Arquiteto Lógico / Pensador',
        titleEn: 'The Architect',
        summary:
          'Analítico, curioso e exigente com a coerência das ideias. O INTP gosta de desmontar problemas complexos até entender a base de cada parte.',
        communication:
          'Criteriosa, analítica e cuidadosa com as palavras. Valoriza precisão ao explicar um conceito.',
        workStyle:
          'Autônomo e concentrado em problemas difíceis que pedem raciocínio original.',
        decisionMaking:
          'Analítica e objetiva, buscando coerência lógica e evitando contradições.',
        recommendedCareers: [
          'Ciência da Computação e Algoritmos Avançados',
          'Matemática Pura e Lógica Simbólica',
          'Astrofísica e Cosmologia',
          'Filosofia da Ciência e Epistemologia',
          'Pesquisa Biomolecular e Genômica',
        ],
      },
    ],
  },
};

export const ROLE_LOOKUP: Record<
  string,
  {
    temperamentId: TemperamentId;
    temperamentName: string;
    rolePt: string;
    roleEn: string;
    summary: string;
  }
> = {
  ESTP: {
    temperamentId: 'SP',
    temperamentName: 'Artesão',
    rolePt: 'O Promotor',
    roleEn: 'The Promoter',
    summary: 'Voltado para a ação e negociação rápida no dia a dia.',
  },
  ISTP: {
    temperamentId: 'SP',
    temperamentName: 'Artesão',
    rolePt: 'O Operador / Artesão Técnico',
    roleEn: 'The Crafter',
    summary: 'Habilidoso com sistemas técnicos e tranquilo para resolver problemas práticos.',
  },
  ESFP: {
    temperamentId: 'SP',
    temperamentName: 'Artesão',
    rolePt: 'O Animador',
    roleEn: 'The Performer',
    summary: 'Espontâneo, acolhedor e voltado para conexões vivas no presente.',
  },
  ISFP: {
    temperamentId: 'SP',
    temperamentName: 'Artesão',
    rolePt: 'O Compositor',
    roleEn: 'The Composer',
    summary: 'Criativo, sensível e fiel aos próprios valores e senso estético.',
  },
  ESTJ: {
    temperamentId: 'SJ',
    temperamentName: 'Guardião',
    rolePt: 'O Supervisor',
    roleEn: 'The Supervisor',
    summary: 'Líder organizado, atento a prazos, ordem e execução consistente.',
  },
  ISTJ: {
    temperamentId: 'SJ',
    temperamentName: 'Guardião',
    rolePt: 'O Inspetor',
    roleEn: 'The Inspector',
    summary: 'Fiel aos combinados, objetivo, detalhista e confiável.',
  },
  ESFJ: {
    temperamentId: 'SJ',
    temperamentName: 'Guardião',
    rolePt: 'O Provedor',
    roleEn: 'The Provider',
    summary: 'Dedicado à harmonia, ao cuidado com as pessoas e à união do grupo.',
  },
  ISFJ: {
    temperamentId: 'SJ',
    temperamentName: 'Guardião',
    rolePt: 'O Protetor',
    roleEn: 'The Protector',
    summary: 'Leal e atencioso, que cuida dos detalhes e das pessoas de forma discreta.',
  },
  ENFJ: {
    temperamentId: 'NF',
    temperamentName: 'Idealista',
    rolePt: 'O Professor',
    roleEn: 'The Teacher',
    summary: 'Líder empático, inspirador e atento ao desenvolvimento das pessoas.',
  },
  INFJ: {
    temperamentId: 'NF',
    temperamentName: 'Idealista',
    rolePt: 'O Conselheiro',
    roleEn: 'The Counselor',
    summary: 'Perspicaz, acolhedor e comprometido com projetos de sentido duradouro.',
  },
  ENFP: {
    temperamentId: 'NF',
    temperamentName: 'Idealista',
    rolePt: 'O Campeão',
    roleEn: 'The Champion',
    summary: 'Criativo, envolvente e motivado por novas possibilidades.',
  },
  INFP: {
    temperamentId: 'NF',
    temperamentName: 'Idealista',
    rolePt: 'O Curador / Mediador',
    roleEn: 'The Healer',
    summary: 'Autêntico, sensível e guiado por valores pessoais sólidos.',
  },
  ENTJ: {
    temperamentId: 'NT',
    temperamentName: 'Racional',
    rolePt: 'O Marechal / Comandante',
    roleEn: 'The Fieldmarshal',
    summary: 'Estrategista firme, voltado a metas amplas e organização eficiente.',
  },
  INTJ: {
    temperamentId: 'NT',
    temperamentName: 'Racional',
    rolePt: 'O Mentor / Arquiteto Estratégico',
    roleEn: 'The Mastermind',
    summary: 'Analítico, independente e atento ao planejamento de longo prazo.',
  },
  ENTP: {
    temperamentId: 'NT',
    temperamentName: 'Racional',
    rolePt: 'O Inventor',
    roleEn: 'The Inventor',
    summary: 'Criativo, questionador e ágil para propor ideias diferentes.',
  },
  INTP: {
    temperamentId: 'NT',
    temperamentName: 'Racional',
    rolePt: 'O Arquiteto Lógico',
    roleEn: 'The Architect',
    summary: 'Pensador criterioso, interessado em modelos lógicos claros e consistentes.',
  },
};
