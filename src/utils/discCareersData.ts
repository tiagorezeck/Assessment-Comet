// ============================================================================
// BANCO DE DADOS OFICIAL COMET — CARGOS E CARREIRAS DIVERSIFICADAS POR NÍVEL
// Abrangendo Direito, Medicina, Engenharia, Enfermagem, Psicologia, Docência, etc.
// ============================================================================

export interface CareerLevelRoles {
  junior: string[];
  pleno: string[];
  senior: string[];
  especialista: string[];
  lideranca: string[];
}

export interface DiscCareerProfile {
  codigo: string;
  titulo: string;
  arquetipo: string;
  niveis: CareerLevelRoles;
  cargosAlinhados: string[];
}

export const DISC_CAREERS_DATABASE: DiscCareerProfile[] = [
  {
    codigo: 'D',
    titulo: 'Dominante Puro',
    arquetipo: 'O Comandante / Conquistador',
    niveis: {
      junior: [
        'Advogado Contencioso Jr. (Área Cível/Criminal)',
        'Médico Residente em Cirurgia Geral',
        'Engenheiro Civil Trainee (Obras)',
      ],
      pleno: [
        'Advogado Sênior de Contencioso Estratégico',
        'Médico Cirurgião Geral Pleno',
        'Engenheiro Civil Coordenador de Obras',
      ],
      senior: [
        'Sócio de Escritório de Advocacia (Criminal/Cível)',
        'Médico Chefe de Equipe Cirúrgica',
        'Diretor de Engenharia de Construção Civil',
      ],
      especialista: [
        'Especialista em Negociações Judiciais de Grande Porte',
        'Cirurgião Especialista (Neurocirurgia / Ortopedia)',
        'Consultor de Obras de Infraestrutura Crítica',
      ],
      lideranca: [
        'Diretor Executivo de Hospitais & Clínicas',
        'Sócio Fundador de Banca de Advocacia',
        'Diretor Geral de Construtora e Incorporadora',
      ],
    },
    cargosAlinhados: [
      'Advogado Contencioso', 'Médico Cirurgião', 'Engenheiro Civil', 'Sócio de Banca',
      'Diretor de Hospitais', 'Gestor de Obras', 'Advogado Sênior', 'Cirurgião Chefe',
      'Diretor de Engenharia', 'Empreendedor'
    ]
  },
  {
    codigo: 'DI',
    titulo: 'Dominante-Influente',
    arquetipo: 'O Empreendedor / Motivador de Resultados',
    niveis: {
      junior: [
        'Advogado Consultivo Jr.',
        'Médico Residente em Medicina Esportiva',
        'Engenheiro de Vendas Técnicas Jr.',
      ],
      pleno: [
        'Advogado Especialista em Negócios Imobiliários',
        'Médico Coordenador de Centro Clínico',
        'Engenheiro Comercial Pleno',
      ],
      senior: [
        'Sócio Gestor de Consultoria Jurídica Empresarial',
        'Diretor Clínico de Rede de Saúde',
        'Gerente Comercial de Grandes Contratos de Engenharia',
      ],
      especialista: [
        'Consultor de Expansão de Franquias Médicas e Clínicas',
        'Especialista em Arbitragem e Mediação Comercial',
        'Palestrante e Mentor de Empreendedores',
      ],
      lideranca: [
        'CEO de Rede de Clínicas Médicas',
        'Diretor Geral de Incorporadora Imobiliária',
        'Sócio Fundador de Empresa de Serviços',
      ],
    },
    cargosAlinhados: [
      'Advogado Empresarial', 'Médico Diretor Clínico', 'Engenheiro Comercial', 'Sócio Diretor',
      'CEO de Saúde', 'Diretor de Incorporação', 'Consultor Jurídico', 'Palestrante',
      'Gestor de Franquias', 'Empreendedor'
    ]
  },
  {
    codigo: 'DS',
    titulo: 'Dominante-Estável',
    arquetipo: 'O Realizador Firme / Estruturador',
    niveis: {
      junior: [
        'Engenheiro de Produção Jr.',
        'Enfermeiro Trainee de Pronto-Socorro',
        'Advogado Trabalhista Jr.',
      ],
      pleno: [
        'Engenheiro de Produção Pleno',
        'Enfermeiro Supervisor de UTI',
        'Advogado Especialista em Direito Trabalhista Patronal',
      ],
      senior: [
        'Gerente de Operações Industriais de Engenharia',
        'Enfermeiro Diretor de Unidade Hospitalar',
        'Gerente Jurídico Trabalhista Sênior',
      ],
      especialista: [
        'Especialista em Gestão de Segurança do Trabalho e Normas',
        'Consultor de Processos Hospitalares e Enfermagem',
        'Especialista em Acordos Coletivos e Relações Sindicais',
      ],
      lideranca: [
        'Diretor Industrial e de Operações',
        'Diretor de Enfermagem de Rede Hospitalar',
        'Vice-Presidente de Relações Trabalhistas e Operacionais',
      ],
    },
    cargosAlinhados: [
      'Engenheiro de Produção', 'Enfermeiro Supervisor', 'Advogado Trabalhista', 'Gerente Industrial',
      'Diretor de Enfermagem', 'Gestor de Segurança', 'Consultor Trabalhista', 'Supervisor de Operações',
      'Gerente Jurídico', 'Diretor de Operações'
    ]
  },
  {
    codigo: 'DC',
    titulo: 'Dominante-Conforme',
    arquetipo: 'O Estrategista Crítico / Arquiteto',
    niveis: {
      junior: [
        'Engenheiro Calculista Jr.',
        'Advogado Tributarista Jr.',
        'Médico Patologista / Residente',
      ],
      pleno: [
        'Engenheiro Civil Calculista Pleno',
        'Advogado Especialista em Direito Tributário e Societário',
        'Médico Especialista em Diagnóstico por Imagem',
      ],
      senior: [
        'Engenheiro Estrutural Sênior (Projetos Complexos)',
        'Sócio de Tributação e Compliance de Grande Banca',
        'Médico Chefe de Departamento de Diagnósticos',
      ],
      especialista: [
        'Perito Judicial de Engenharia e Estruturas',
        'Especialista em Planejamento Tributário Internacional',
        'Consultor de Patologia Médica e Científica',
      ],
      lideranca: [
        'Diretor de Engenharia de Grandes Estruturas',
        'Sócio Diretor de Consultoria Tributária e Jurídica',
        'Diretor Médico de Centro de Diagnóstico Avançado',
      ],
    },
    cargosAlinhados: [
      'Engenheiro Calculista', 'Advogado Tributarista', 'Médico Patologista', 'Perito Judicial',
      'Sócio Tributarista', 'Diretor Médico', 'Engenheiro Estrutural', 'Consultor Fiscal',
      'Chefe de Diagnóstico', 'Diretor Técnico'
    ]
  },
  {
    codigo: 'I',
    titulo: 'Influente Puro',
    arquetipo: 'O Comunicador / Conector Social',
    niveis: {
      junior: [
        'Psicólogo Clínico Jr.',
        'Professor de Ensino Fundamental / Médio (Artes/Idiomas)',
        'Enfermeiro de Relacionamento / Humanização',
      ],
      pleno: [
        'Psicólogo Psicoterapeuta Pleno',
        'Professor Titular de Ensino Médio / Superior (Humanas)',
        'Enfermeiro Coordenador de Humanização Hospitalar',
      ],
      senior: [
        'Psicólogo Coordenador de Centro Clínico',
        'Professor Universitário Sênior / Palestrante Educacional',
        'Gerente de Atendimento e Experiência do Paciente',
      ],
      especialista: [
        'Psicólogo Especialista em Terapia de Casal e Família',
        'Consultor de Comunicação Empática e Relacionamento',
        'Especialista em Didática e Oratória Educacional',
      ],
      lideranca: [
        'Diretor de Instituto de Psicologia & Desenvolvimento',
        'Coordenador Pedagógico Geral de Instituição de Ensino',
        'Diretor de Experiência do Paciente em Hospitais',
      ],
    },
    cargosAlinhados: [
      'Psicólogo Clínico', 'Professor de Humanas', 'Enfermeiro Humanizador', 'Psicoterapeuta',
      'Professor Universitário', 'Gestor de Experiência', 'Consultor Relacional', 'Diretor Pedagógico',
      'Palestrante Educacional', 'Diretor de Atendimento'
    ]
  },
  {
    codigo: 'ID',
    titulo: 'Influente-Dominante',
    arquetipo: 'O Líder Visionário / Evangelista',
    niveis: {
      junior: [
        'Psicólogo Organizacional Jr.',
        'Professor de Oratória e Comunicação Jr.',
        'Advogado de Relações Institucionais Jr.',
      ],
      pleno: [
        'Psicólogo Coordenador de DHO',
        'Professor Palestrante de Liderança Corporativa',
        'Advogado Especialista em Relações Governamentais (Lobby)',
      ],
      senior: [
        'Gerente de Recursos Humanos & Desenvolvimento Organizacional',
        'Head de Comunicação e Relações Institucionais',
        'Consultor Sênior de Transformação Cultural',
      ],
      especialista: [
        'Coach Executivo Master / Mentor de Líderes',
        'Especialista em Negociação Estratégica e Relações Públicas',
        'Palestrante Internacional de Alta Performance',
      ],
      lideranca: [
        'Diretor de Pessoas e Cultura (CHRO) em Empresa Multinacional',
        'Vice-Presidente de Relações Corporativas',
        'Fundador de Instituto de Liderança e Oratória',
      ],
    },
    cargosAlinhados: [
      'Psicólogo Organizacional', 'Professor de Liderança', 'Advogado Institucional', 'Gerente de DHO',
      'Head de Comunicação', 'Coach Executivo', 'Consultor de Cultura', 'Palestrante Internacional',
      'Diretor de RH', 'Vice-Presidente Corporativo'
    ]
  },
  {
    codigo: 'IS',
    titulo: 'Influente-Estável',
    arquetipo: 'O Facilitador Humano / Diplomata',
    niveis: {
      junior: [
        'Enfermeiro Assistencial Jr.',
        'Psicólogo Educacional Jr.',
        'Assistente Social Hospitalar',
      ],
      pleno: [
        'Enfermeiro Chefe de Ala Pediátrica / Geriátrica',
        'Psicólogo Escolar Pleno',
        'Assistente Social Coordenador de Apoio Familiar',
      ],
      senior: [
        'Enfermeiro Gerente de Atendimento Humanizado',
        'Psicólogo Coordenador de Apoio Psicológico Institucional',
        'Gerente de Projetos Sociais e Comunitários',
      ],
      especialista: [
        'Especialista em Enfermagem Paliativa e Cuidados Continuados',
        'Psicólogo Especialista em Luto e Apoio Emocional',
        'Consultor de Bem-Estar e Saúde Mental Coletiva',
      ],
      lideranca: [
        'Diretor de Enfermagem e Cuidados ao Paciente',
        'Diretor de Responsabilidade Social & Sustentabilidade',
        'Head de Acolhimento e Relacionamento Comunitário',
      ],
    },
    cargosAlinhados: [
      'Enfermeiro Assistencial', 'Psicólogo Educacional', 'Assistente Social', 'Enfermeiro Chefe',
      'Psicólogo Escolar', 'Gerente Social', 'Especialista Paliativo', 'Diretor de Enfermagem',
      'Diretor Social', 'Head de Acolhimento'
    ]
  },
  {
    codigo: 'IC',
    titulo: 'Influente-Conforme',
    arquetipo: 'O Comunicador Analítico / Consultor Especializado',
    niveis: {
      junior: [
        'Nutricionista Clínico Jr.',
        'Fisioterapeuta Jr.',
        'Professor de Ciências / Biologia Jr.',
      ],
      pleno: [
        'Nutricionista Especialista em Reeducação Alimentar Pleno',
        'Fisioterapeuta Especialista em Ortopedia / Esportiva',
        'Professor Titular de Ciências da Saúde / Biologia',
      ],
      senior: [
        'Nutricionista Coordenador de Centro de Saúde e Bem-Estar',
        'Fisioterapeuta Chefe de Reabilitação',
        'Professor Universitário Sênior e Pesquisador de Ensino',
      ],
      especialista: [
        'Especialista em Nutrição Funcional e Bioquímica Aplicada',
        'Fisioterapeuta Especialista em Reabilitação Neurológica Avançada',
        'Consultor Educacional de Metodologias de Ensino',
      ],
      lideranca: [
        'Diretor de Clínica de Fisioterapia & Nutrição',
        'Coordenador Acadêmico Geral de Faculdade de Saúde',
        'Diretor de Pesquisa em Educação e Saúde',
      ],
    },
    cargosAlinhados: [
      'Nutricionista Clínico', 'Fisioterapeuta', 'Professor de Ciências', 'Nutricionista Chefe',
      'Fisioterapeuta Chefe', 'Professor Universitário', 'Especialista em Nutrição', 'Fisioterapeuta Neurológico',
      'Diretor de Clínica', 'Coordenador Acadêmico'
    ]
  },
  {
    codigo: 'S',
    titulo: 'Estável Puro',
    arquetipo: 'O Guardião / Apoio Consistente',
    niveis: {
      junior: [
        'Auxiliar de Enfermagem Jr.',
        'Secretário(a) Executivo(a) Jr.',
        'Técnico de Laboratório Clínico Jr.',
      ],
      pleno: [
        'Técnico(a) de Enfermagem Pleno (UTI/Enfermaria)',
        'Secretário(a) Executivo(a) Bilingüe Pleno',
        'Técnico de Laboratório de Análises Clínicas Sênior',
      ],
      senior: [
        'Enfermeiro(a) Supervisor(a) de Plantão Noturno/Diurno',
        'Secretário(a) Executivo(a) da Presidência / Diretoria',
        'Supervisor de Laboratório de Análises Clínicas',
      ],
      especialista: [
        'Especialista em Instrumentação Cirúrgica e Assepsia',
        'Consultor de Organização de Rotinas Administrativas Médicas',
        'Especialista em Controle de Qualidade Laboratorial',
      ],
      lideranca: [
        'Gerente de Secretaria Executiva Corporativa',
        'Diretor de Serviços Técnicos Laboratoriais',
        'Head de Enfermagem de Apoio Operacional',
      ],
    },
    cargosAlinhados: [
      'Auxiliar de Enfermagem', 'Secretário(a) Executivo(a)', 'Técnico de Laboratório', 'Técnico de Enfermagem',
      'Secretário(a) de Diretoria', 'Supervisor de Laboratório', 'Instrumentador Cirúrgico',
      'Gerente de Secretaria', 'Diretor de Laboratório', 'Head de Enfermagem'
    ]
  },
  {
    codigo: 'SD',
    titulo: 'Estável-Dominante',
    arquetipo: 'O Executor Confiável / Gerente de Projetos',
    niveis: {
      junior: [
        'Engenheiro Mecânico Jr.',
        'Advogado Contratual Jr.',
        'Médico Clínico Geral Jr.',
      ],
      pleno: [
        'Engenheiro Mecânico de Projetos Pleno',
        'Advogado Especialista em Contratos Comerciais',
        'Médico Clínico Geral em Pronto Atendimento',
      ],
      senior: [
        'Gerente de Engenharia Mecânica e Manutenção',
        'Gerente Jurídico de Contratos Corporativos',
        'Médico Coordenador de Plantão Hospitalar',
      ],
      especialista: [
        'Especialista em Projetos de Termoeletricidade e Mecânica',
        'Consultor Sênior de Legislação Contratual',
        'Especialista em Gestão de Crises em Pronto Atendimento',
      ],
      lideranca: [
        'Diretor de Engenharia Mecânica',
        'Diretor Jurídico Corporativo (General Counsel)',
        'Diretor Médico de Urgência e Emergência',
      ],
    },
    cargosAlinhados: [
      'Engenheiro Mecânico', 'Advogado Contratual', 'Médico Clínico Geral', 'Gerente de Engenharia',
      'Gerente Jurídico', 'Coordenador de Plantão', 'Consultor Contratual', 'Diretor de Engenharia Mecânica',
      'Diretor Jurídico', 'Diretor Médico de Urgência'
    ]
  },
  {
    codigo: 'SI',
    titulo: 'Estável-Influente',
    arquetipo: 'O Conselheiro / Educador Carismático',
    niveis: {
      junior: [
        'Professor de Ensino Fundamental I / Educação Infantil',
        'Pedagogo(a) Jr.',
        'Enfermeiro(a) Pedagógico(a) Jr.',
      ],
      pleno: [
        'Professor Titular de Ensino Fundamental II',
        'Pedagogo(a) Coordenador(a) de Séries',
        'Enfermeiro(a) Chefe de Pediatria',
      ],
      senior: [
        'Coordenador(a) Pedagógico(a) Escolar Sênior',
        'Orientador(a) Educacional de Ensino Médio',
        'Gerente de Atendimento Pediátrico Humanizado',
      ],
      especialista: [
        'Especialista em Psicopedagogia Clínica e Institucional',
        'Consultor de Inclusão Escolar e Educação Especial',
        'Especialista em Enfermagem Neonatal e Pediátrica',
      ],
      lideranca: [
        'Diretor(a) Geral de Instituição de Ensino Básico / Fundamental',
        'Diretor(a) de Educação Infantil e Fundamental',
        'Head de Acolhimento Pediátrico Hospitalar',
      ],
    },
    cargosAlinhados: [
      'Professor Escolar', 'Pedagogo(a)', 'Enfermeiro Pediátrico', 'Coordenador Pedagógico',
      'Orientador Educacional', 'Psicopedagogo(a)', 'Consultor de Inclusão', 'Diretor de Escola',
      'Diretor de Ensino', 'Head Pediátrico'
    ]
  },
  {
    codigo: 'SC',
    titulo: 'Estável-Conforme',
    arquetipo: 'O Especialista Metódico / Analista de Qualidade',
    niveis: {
      junior: [
        'Farmacêutico(a) Jr.',
        'Contador(a) Jr.',
        'Engenheiro(a) de Alimentos Jr.',
      ],
      pleno: [
        'Farmacêutico(a) Responsável Técnico(a) Pleno',
        'Contador(a) Auditor(a) Pleno',
        'Engenheiro(a) de Controle de Qualidade de Alimentos',
      ],
      senior: [
        'Farmacêutico(a) Diretor(a) de Laboratório de Manipulação / Indústria',
        'Contador(a) Chefe de Fechamento de Balanço Sênior',
        'Gerente de Garantia da Qualidade Alimentar',
      ],
      especialista: [
        'Especialista em Farmacovigilância e Regulamentação ANVISA',
        'Consultor de Normas Contábeis IFRS / US GAAP',
        'Especialista em Segurança Alimentar (HACCP / ISO 22000)',
      ],
      lideranca: [
        'Diretor(a) Técnico(a) Farmacêutico(a)',
        'Diretor(a) de Controladoria Contábil e Fiscal',
        'Vice-Presidente de Qualidade e Normas Regulatórias',
      ],
    },
    cargosAlinhados: [
      'Farmacêutico(a)', 'Contador(a)', 'Engenheiro(a) de Alimentos', 'Farmacêutico(a) RT',
      'Contador(a) Auditor(a)', 'Gerente de Qualidade', 'Especialista ANVISA', 'Consultor Contábil',
      'Diretor Farmacêutico', 'Diretor de Controladoria'
    ]
  },
  {
    codigo: 'C',
    titulo: 'Conforme Puro',
    arquetipo: 'O Especialista Técnico / Analista Crítico',
    niveis: {
      junior: [
        'Pesquisador Acadêmico / Bolsista (Mestrado/Doutorado)',
        'Médico Pesquisador Residente',
        'Professor de Matemática / Física (Ensino Médio/Superior)',
      ],
      pleno: [
        'Professor Doutor / Pesquisador Pleno em Universidade',
        'Médico Especialista em Pesquisa Clínica e Ensaios',
        'Engenheiro Pesquisador de P&D Pleno',
      ],
      senior: [
        'Professor Titular PHD em Universidade Federal / Privada',
        'Médico Cientista Chefe de Ensaios Clínicos',
        'Gerente de Pesquisa e Desenvolvimento (P&D) Sênior',
      ],
      especialista: [
        'Cientista Chefe de Pesquisa Acadêmica Publicada (PHD)',
        'Especialista em Metodologia Científica e Estatística Avançada',
        'Consultor Técnico de Patentes e Inovação Científica',
      ],
      lideranca: [
        'Reitor / Pró-Reitor de Pesquisa e Pós-Graduação',
        'Diretor de Instituto de Pesquisa Científica e Médica',
        'Chief Science Officer (CSO) / Diretor de P&D',
      ],
    },
    cargosAlinhados: [
      'Pesquisador PHD', 'Médico Pesquisador', 'Professor Doutor', 'Professor de Exatas',
      'Cientista Chefe', 'Diretor de P&D', 'Professor Titular', 'Especialista Científico',
      'Reitor de Universidade', 'Diretor de Instituto de Pesquisa'
    ]
  },
  {
    codigo: 'CD',
    titulo: 'Conforme-Dominante',
    arquetipo: 'O Arquiteto de Sistemas / Líder Técnico',
    niveis: {
      junior: [
        'Engenheiro Eletricista Jr.',
        'Médico Radiologista / Residente',
        'Analista de Sistemas Jr.',
      ],
      pleno: [
        'Engenheiro Eletricista Projetista Pleno',
        'Médico Especialista em Radiologia e Diagnóstico por Imagem',
        'Arquiteto de Software Pleno',
      ],
      senior: [
        'Engenheiro Eletricista Chefe de Projetos de Alta Tensão',
        'Médico Chefe do Setor de Radiologia e Tomografia',
        'Arquiteto de Soluções Sênior',
      ],
      especialista: [
        'Especialista em Sistemas Elétricos de Potência e Smart Grids',
        'Médico Especialista em Neurorradiologia Intervencionista',
        'Principal Engineer / Arquiteto Enterprise de Sistemas',
      ],
      lideranca: [
        'Diretor de Engenharia Elétrica & Concessionária',
        'Diretor Médico de Centro de Imagem e Diagnóstico',
        'VP de Engenharia & Tecnologia',
      ],
    },
    cargosAlinhados: [
      'Engenheiro Eletricista', 'Médico Radiologista', 'Arquiteto de Software', 'Engenheiro Projetista',
      'Chefe de Radiologia', 'Tech Lead Sênior', 'Especialista em Potência', 'Neurorradiologista',
      'Diretor de Engenharia Elétrica', 'VP de Engenharia'
    ]
  },
  {
    codigo: 'CI',
    titulo: 'Conforme-Influente',
    arquetipo: 'O Consultor Técnico / Analista Evangelista',
    niveis: {
      junior: [
        'Professor de Idiomas / Literatura Jr.',
        'Fonoaudiólogo(a) Jr.',
        'Analista de Produtos Científicos Jr.',
      ],
      pleno: [
        'Professor Titular de Língua Estrangeira / Letras',
        'Fonoaudiólogo(a) Especialista em Linguagem Pleno',
        'Consultor Técnico de Produtos de Saúde e Equipamentos',
      ],
      senior: [
        'Coordenador(a) de Centro de Idiomas e Comunicação',
        'Fonoaudiólogo(a) Chefe de Reabilitação Vocal',
        'Gerente de Produtos Técnicos Sênior (Product Manager)',
      ],
      especialista: [
        'Especialista em Linguística Aplicada e Fonética',
        'Fonoaudiólogo(a) Especialista em Motricidade Orofacial e Voz',
        'Consultor Sênior de Inovação e Portfólio Técnico',
      ],
      lideranca: [
        'Diretor(a) de Escola de Idiomas e Comunicação Global',
        'Diretor(a) de Centro de Fonoaudiologia e Reabilitação',
        'Chief Product Officer (CPO) / Diretor de Produtos',
      ],
    },
    cargosAlinhados: [
      'Professor de Letras', 'Fonoaudiólogo(a)', 'Gerente de Produto', 'Coordenador de Idiomas',
      'Fonoaudiólogo(a) Chefe', 'Product Manager Sênior', 'Especialista em Linguística', 'Consultor Técnico',
      'Diretor de Escola de Idiomas', 'CPO'
    ]
  },
  {
    codigo: 'CS',
    titulo: 'Conforme-Estável',
    arquetipo: 'O Auditor Metódico / Especialista de Processos',
    niveis: {
      junior: [
        'Biólogo(a) / Biomédico(a) Jr.',
        'Arquivista / Bibliotecário(a) Jr.',
        'Analista de Qualidade Laboratorial Jr.',
      ],
      pleno: [
        'Biomédico(a) Analista Clínico Pleno',
        'Bibliotecário(a) Coordenador(a) de Documentação',
        'Auditor(a) de Qualidade de Processos Pleno',
      ],
      senior: [
        'Biomédico(a) Chefe de Laboratório de Análises',
        'Gestor(a) de Acervo e Governança Documental Sênior',
        'Gerente de Compliance e Normas ISO Sênior',
      ],
      especialista: [
        'Especialista em Genética Molecular e Biologia Celular',
        'Consultor(a) Sênior de Arquivologia e Gestão de Documentos',
        'Especialista em Validação de Métodos Analíticos',
      ],
      lideranca: [
        'Diretor(a) de Laboratório de Análises Clínicas & Genética',
        'Diretor(a) de Governança de Dados e Arquivos Corporativos',
        'Head de Conformidade e Riscos Globais',
      ],
    },
    cargosAlinhados: [
      'Biomédico(a)', 'Bibliotecário(a)', 'Analista de Qualidade', 'Biomédico(a) Chefe',
      'Gestor(a) de Acervo', 'Gerente de Compliance', 'Especialista em Genética', 'Consultor Documental',
      'Diretor de Laboratório', 'Head de Conformidade'
    ]
  },
];
