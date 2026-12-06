// Dados originais do projeto aberto teste-mbti (Giuliano Stravini)
// Mantidos integralmente como Bloco 2 (40 afirmacoes Likert -3..+3) para uso conjunto em blocos com o OEJTS 1.2.

export interface Mbti40Question {
  id: string;
  eixo: "EI" | "SN" | "TF" | "JP";
  direcao: 1 | -1;
  texto: string;
}

export interface Mbti40ProfileSummary {
  titulo: string;
  resumo: string;
  fortes: string[];
  atencao: string[];
  areas: string;
}

export interface Mbti40DimensionAnalysis {
  analise: string[];
  positivos: string[];
  negativos: string[];
}

export interface Mbti40FullAnalysis {
  lema: string;
  dimensoes: Record<string, Mbti40DimensionAnalysis>;
  carreiras: string[];
  compatibilidade: { altas: string[]; desafios: string[] };
}

export const MBTI40_SCALE = [
  {
    "valor": -3,
    "rotulo": "Discordo totalmente"
  },
  {
    "valor": -2,
    "rotulo": "Discordo"
  },
  {
    "valor": -1,
    "rotulo": "Discordo em parte"
  },
  {
    "valor": 0,
    "rotulo": "Neutro / indiferente"
  },
  {
    "valor": 1,
    "rotulo": "Concordo em parte"
  },
  {
    "valor": 2,
    "rotulo": "Concordo"
  },
  {
    "valor": 3,
    "rotulo": "Concordo totalmente"
  }
] as const;

export const MBTI40_DIMENSIONS_META = [
  {
    "id": "trabalho",
    "icone": "💼",
    "titulo": "No trabalho e na carreira"
  },
  {
    "id": "emocional",
    "icone": "💗",
    "titulo": "Vida emocional"
  },
  {
    "id": "romantico",
    "icone": "❤️",
    "titulo": "Nos relacionamentos afetivos"
  },
  {
    "id": "social",
    "icone": "🤝",
    "titulo": "Vida social e amizades"
  },
  {
    "id": "decisao",
    "icone": "🧭",
    "titulo": "Como você decide"
  },
  {
    "id": "pressao",
    "icone": "⚡",
    "titulo": "Sob pressão e estresse"
  },
  {
    "id": "desenvolvimento",
    "icone": "🌱",
    "titulo": "Caminhos de desenvolvimento"
  }
] as const;

export const MBTI40_QUESTIONS: Mbti40Question[] = [
  {
    "id": "q01",
    "eixo": "EI",
    "direcao": 1,
    "texto": "Sinto-me com mais energia quando estou rodeado(a) de outras pessoas."
  },
  {
    "id": "q02",
    "eixo": "EI",
    "direcao": 1,
    "texto": "Costumo tomar a iniciativa de iniciar conversas com quem acabei de conhecer."
  },
  {
    "id": "q03",
    "eixo": "EI",
    "direcao": 1,
    "texto": "Prefiro trabalhar em grupo a trabalhar sozinho(a)."
  },
  {
    "id": "q04",
    "eixo": "EI",
    "direcao": 1,
    "texto": "Gosto de ser o centro das atenções em eventos sociais."
  },
  {
    "id": "q05",
    "eixo": "EI",
    "direcao": 1,
    "texto": "Penso em voz alta e gosto de discutir ideias antes de tomar uma decisão."
  },
  {
    "id": "q06",
    "eixo": "EI",
    "direcao": -1,
    "texto": "Preciso de um tempo sozinho(a) para recarregar as energias depois de um dia social."
  },
  {
    "id": "q07",
    "eixo": "EI",
    "direcao": -1,
    "texto": "Em festas, costumo ficar perto de poucas pessoas conhecidas em vez de circular pelo ambiente."
  },
  {
    "id": "q08",
    "eixo": "EI",
    "direcao": -1,
    "texto": "Falar para uma plateia grande me deixa desconfortável."
  },
  {
    "id": "q09",
    "eixo": "EI",
    "direcao": -1,
    "texto": "Prefiro atividades tranquilas com uma ou duas pessoas a grandes grupos."
  },
  {
    "id": "q10",
    "eixo": "EI",
    "direcao": -1,
    "texto": "Evito situações em que preciso conhecer muitas pessoas novas de uma só vez."
  },
  {
    "id": "q11",
    "eixo": "SN",
    "direcao": 1,
    "texto": "Presto atenção nos detalhes concretos do que está acontecendo ao meu redor."
  },
  {
    "id": "q12",
    "eixo": "SN",
    "direcao": 1,
    "texto": "Prefiro instruções passo a passo a explicações teóricas e abstratas."
  },
  {
    "id": "q13",
    "eixo": "SN",
    "direcao": 1,
    "texto": "Confio mais na minha experiência prática do que em suposições."
  },
  {
    "id": "q14",
    "eixo": "SN",
    "direcao": 1,
    "texto": "Gosto de trabalhar com fatos, números e informações que podem ser verificadas."
  },
  {
    "id": "q15",
    "eixo": "SN",
    "direcao": 1,
    "texto": "Prefiro resolver problemas usando soluções que já foram testadas e comprovadas."
  },
  {
    "id": "q16",
    "eixo": "SN",
    "direcao": -1,
    "texto": "Costumo me perder em pensamentos sobre possibilidades futuras."
  },
  {
    "id": "q17",
    "eixo": "SN",
    "direcao": -1,
    "texto": "Gosto de imaginar significados e cenários além do que é dito literalmente."
  },
  {
    "id": "q18",
    "eixo": "SN",
    "direcao": -1,
    "texto": "Sinto-me atraído(a) por ideias abstratas e conceitos teóricos."
  },
  {
    "id": "q19",
    "eixo": "SN",
    "direcao": -1,
    "texto": "Frequentemente faço conexões entre assuntos que parecem não ter relação entre si."
  },
  {
    "id": "q20",
    "eixo": "SN",
    "direcao": -1,
    "texto": "Prefiro começar projetos novos a seguir rotinas que já conheço bem."
  },
  {
    "id": "q21",
    "eixo": "TF",
    "direcao": 1,
    "texto": "Ao decidir algo, priorizo a lógica acima dos sentimentos envolvidos."
  },
  {
    "id": "q22",
    "eixo": "TF",
    "direcao": 1,
    "texto": "Sinto-me confortável em apontar erros de forma direta, mesmo que isso incomode alguém."
  },
  {
    "id": "q23",
    "eixo": "TF",
    "direcao": 1,
    "texto": "Acredito que a verdade objetiva é mais importante do que manter a harmonia do grupo."
  },
  {
    "id": "q24",
    "eixo": "TF",
    "direcao": 1,
    "texto": "Analiso prós e contras de maneira fria antes de tomar uma decisão."
  },
  {
    "id": "q25",
    "eixo": "TF",
    "direcao": 1,
    "texto": "Prefiro ser avaliado(a) por critérios objetivos e mensuráveis."
  },
  {
    "id": "q26",
    "eixo": "TF",
    "direcao": -1,
    "texto": "Costumo perceber e levar em conta o estado emocional das pessoas ao meu redor."
  },
  {
    "id": "q27",
    "eixo": "TF",
    "direcao": -1,
    "texto": "Fico incomodado(a) quando alguém é tratado de forma insensível."
  },
  {
    "id": "q28",
    "eixo": "TF",
    "direcao": -1,
    "texto": "Tomo decisões pensando em como elas vão afetar as pessoas envolvidas."
  },
  {
    "id": "q29",
    "eixo": "TF",
    "direcao": -1,
    "texto": "Prefiro dar uma crítica gentil a uma crítica totalmente franca."
  },
  {
    "id": "q30",
    "eixo": "TF",
    "direcao": -1,
    "texto": "Valorizo mais a empatia do que a imparcialidade nas relações."
  },
  {
    "id": "q31",
    "eixo": "JP",
    "direcao": 1,
    "texto": "Gosto de ter planos e cronogramas definidos antes de começar algo."
  },
  {
    "id": "q32",
    "eixo": "JP",
    "direcao": 1,
    "texto": "Sinto-me melhor quando minhas tarefas estão concluídas antes do prazo."
  },
  {
    "id": "q33",
    "eixo": "JP",
    "direcao": 1,
    "texto": "Prefiro ambientes organizados e com regras claras."
  },
  {
    "id": "q34",
    "eixo": "JP",
    "direcao": 1,
    "texto": "Fico incomodado(a) quando os planos mudam de última hora."
  },
  {
    "id": "q35",
    "eixo": "JP",
    "direcao": 1,
    "texto": "Tomo decisões rapidamente para encerrar o assunto e seguir adiante."
  },
  {
    "id": "q36",
    "eixo": "JP",
    "direcao": -1,
    "texto": "Prefiro manter opções abertas a fechar uma decisão cedo."
  },
  {
    "id": "q37",
    "eixo": "JP",
    "direcao": -1,
    "texto": "Sinto-me à vontade trabalhando sem prazos rígidos."
  },
  {
    "id": "q38",
    "eixo": "JP",
    "direcao": -1,
    "texto": "Adapto-me facilmente quando algo muda de última hora."
  },
  {
    "id": "q39",
    "eixo": "JP",
    "direcao": -1,
    "texto": "Gosto de deixar espaço para o improviso durante o dia."
  },
  {
    "id": "q40",
    "eixo": "JP",
    "direcao": -1,
    "texto": "Costumo começar várias tarefas antes de terminar as anteriores."
  }
];

export const MBTI40_PROFILES: Record<string, Mbti40ProfileSummary> = {
  "INTJ": {
    "titulo": "O Arquiteto",
    "resumo": "Você une imaginação voltada ao futuro com determinação para transformar ideias em realidade. Enxerga padrões onde a maioria vê ruído e prefere resolver problemas complexos com um plano estruturado, mesmo que precise agir sozinho(a). Valoriza competência, autonomia e relações profundas — poucos vínculos, mas intensos e leais.",
    "fortes": [
      "Pensamento estratégico de longo prazo",
      "Independência e autossuficiência",
      "Aprendizado rápido de sistemas complexos",
      "Decisões racionais sob pressão"
    ],
    "atencao": [
      "Pode parecer frio(a) em contextos emocionais",
      "Tendência a ignorar detalhes práticos do cotidiano",
      "Impaciência com processos que considera ineficientes"
    ],
    "areas": "Estratégia, engenharia, ciência de dados, pesquisa, arquitetura de software, finanças e consultoria."
  },
  "INTP": {
    "titulo": "O Lógico",
    "resumo": "Você é movido(a) pela curiosidade de entender como as coisas funcionam. Prefere analisar conceitos a seguir procedimentos e costuma questionar regras que parecem arbitrárias. Precisa de liberdade intelectual para se engajar de verdade em algo e se satisfaz mais com a coerência da ideia do que com a execução repetitiva.",
    "fortes": [
      "Raciocínio analítico profundo",
      "Criatividade conceitual e originalidade",
      "Objetividade ao avaliar argumentos",
      "Autonomia intelectual"
    ],
    "atencao": [
      "Procrastinação em tarefas práticas",
      "Dificuldade em concluir projetos longos",
      "Comunicação por vezes abstrata demais"
    ],
    "areas": "Pesquisa, matemática, programação, filosofia, engenharia e análise de dados."
  },
  "ENTJ": {
    "titulo": "O Comandante",
    "resumo": "Você é um(a) líder natural, orientado(a) a metas e resultados. Identifica rapidamente a estrutura de um problema e mobiliza pessoas para executar a solução, assumindo o comando quando ninguém o faz. Não evita decisões difíceis e prefere corrigir o rumo em movimento a esperar certeza absoluta.",
    "fortes": [
      "Liderança e capacidade de mobilizar pessoas",
      "Visão sistêmica de cenários complexos",
      "Eficiência na execução",
      "Coragem para decidir"
    ],
    "atencao": [
      "Pode atropelar opiniões divergentes",
      "Impaciência com ritmos mais lentos",
      "Comunicação percebida como ríspida"
    ],
    "areas": "Gestão executiva, empreendedorismo, operações, consultoria, vendas estratégicas e direito corporativo."
  },
  "ENTP": {
    "titulo": "O Inovador",
    "resumo": "Você gosta de desafiar o status quo e de gerar alternativas onde todos já aceitaram a primeira resposta. Aprende rápido, adapta-se a mudanças e prospera em ambientes de debate e experimentação. Ideias novas energizam; execução repetitiva entedia rapidamente.",
    "fortes": [
      "Criatividade ágil e pensamento lateral",
      "Persuasão e argumentação",
      "Adaptabilidade a cenários novos",
      "Pensamento crítico afiado"
    ],
    "atencao": [
      "Dispersão em muitos projetos ao mesmo tempo",
      "Aversão à rotina e a detalhes operacionais",
      "Pode desconsiderar o impacto emocional das ideias"
    ],
    "areas": "Produto, inovação, marketing, startups, consultoria, advocacia e mídia."
  },
  "INFJ": {
    "titulo": "O Conselheiro",
    "resumo": "Você é idealista, tem forte senso de propósito e lê com precisão as emoções das pessoas ao redor. Combina intuição sobre pessoas com estrutura e planejamento, buscando causar impacto significativo. Prefere relações profundas e causas nas quais realmente acredita.",
    "fortes": [
      "Empatia profunda e escuta atenta",
      "Visão de longo prazo com senso de propósito",
      "Integridade e coerência de valores",
      "Comunicação simbólica e escrita"
    ],
    "atencao": [
      "Perfeccionismo e autoexigência",
      "Dificuldade em lidar com conflitos diretos",
      "Tendência a absorver o peso emocional dos outros"
    ],
    "areas": "Psicologia, educação, escrita, ONGs, design de experiências e recursos humanos estratégico."
  },
  "INFP": {
    "titulo": "O Mediador",
    "resumo": "Você se guia por valores pessoais muito sólidos e por uma imaginação rica. Busca autenticidade em tudo o que faz e sofre em ambientes rígidos ou excessivamente competitivos. É sensível à beleza, ao significado e às histórias por trás das pessoas.",
    "fortes": [
      "Empatia e aceitação do outro",
      "Criatividade e expressão pessoal",
      "Autenticidade e lealdade a valores",
      "Capacidade de compreender nuances"
    ],
    "atencao": [
      "Evitação de conflitos necessários",
      "Dificuldade com prazos e burocracias",
      "Autocrítica intensa"
    ],
    "areas": "Artes, escrita, psicologia, design, ONGs, ensino e comunicação humanizada."
  },
  "ENFJ": {
    "titulo": "O Protagonista",
    "resumo": "Você é carismático(a) e orientado(a) a pessoas, capaz de inspirar e mobilizar grupos em torno de objetivos comuns. Percebe necessidades que ninguém verbalizou e atua como facilitador(a) do crescimento alheio, organizando o coletivo sem parecer autoritário(a).",
    "fortes": [
      "Liderança empática",
      "Comunicação inspiradora",
      "Capacidade de desenvolver pessoas",
      "Organização de grupos"
    ],
    "atencao": [
      "Tendência a agradar demais",
      "Dificuldade em dizer não",
      "Negligência das próprias necessidades"
    ],
    "areas": "Liderança de equipes, educação, recursos humanos, treinamento, comunicação, eventos e ONGs."
  },
  "ENFP": {
    "titulo": "O Ativista",
    "resumo": "Você é entusiasta, curioso(a) e cheio(a) de possibilidades. Cria conexões entre pessoas e ideias com facilidade e contamina o ambiente com energia. Valoriza liberdade, novidade e relações que tenham significado real para você.",
    "fortes": [
      "Criatividade e geração de ideias",
      "Entusiasmo contagiante",
      "Empatia e facilidade de conexão",
      "Improvisação em cenários incertos"
    ],
    "atencao": [
      "Dificuldade de foco e conclusão",
      "Aversão a rotinas e controles rígidos",
      "Oscilação de ânimo entre projetos"
    ],
    "areas": "Criação de conteúdo, marketing, design, ensino, empreendedorismo criativo e artes cênicas."
  },
  "ISTJ": {
    "titulo": "O Logístico",
    "resumo": "Você é confiável, metódico(a) e orientado(a) a fatos. Cumpre o que promete e valoriza estabilidade, regras claras e trabalho bem-feito. Sua consistência é a base da confiança que as pessoas depositam em você, e você prefere resolver as coisas com precisão a improvisar.",
    "fortes": [
      "Responsabilidade e confiabilidade",
      "Organização e atenção a detalhes",
      "Disciplina para cumprir prazos",
      "Memória precisa de fatos e processos"
    ],
    "atencao": [
      "Resistência a mudanças repentinas",
      "Rigidez com quem não segue padrões",
      "Desconforto com ambiguidade"
    ],
    "areas": "Contabilidade, auditoria, administração, engenharia, logística, direito e forças armadas."
  },
  "ISFJ": {
    "titulo": "O Defensor",
    "resumo": "Você é cuidadoso(a) e leal, e se dedica a apoiar pessoas próximas de forma prática e silenciosa. Guarda na memória detalhes das necessidades alheias e trabalha para manter a harmonia do grupo. Prefere contribuir nos bastidores a ocupar os holofotes.",
    "fortes": [
      "Lealdade e compromisso com pessoas",
      "Empatia prática e prestatividade",
      "Organização e método",
      "Atenção minuciosa aos detalhes"
    ],
    "atencao": [
      "Dificuldade em impor limites",
      "Autoexigência excessiva",
      "Resistência a mudanças bruscas"
    ],
    "areas": "Saúde, educação, assistência social, administração, recursos humanos e atendimento."
  },
  "ESTJ": {
    "titulo": "O Executivo",
    "resumo": "Você é pragmático(a), direto(a) e organizado(a), e prefere assumir a responsabilidade para garantir que as coisas sejam feitas. Valoriza eficiência, hierarquia clara e resultados mensuráveis. É o tipo de pessoa que transforma planos em cronogramas e cronogramas em entregas.",
    "fortes": [
      "Execução consistente",
      "Liderança operacional",
      "Objetividade na comunicação",
      "Organização de processos"
    ],
    "atencao": [
      "Rigidez com métodos alternativos",
      "Impaciência com questões emocionais",
      "Risco de microgestão"
    ],
    "areas": "Gestão de operações, finanças, vendas, logística, administração pública e direito."
  },
  "ESFJ": {
    "titulo": "O Cônsul",
    "resumo": "Você é sociável, atento(a) às pessoas e dedicado(a) a manter a coesão do grupo. Organiza encontros, lembra datas importantes e cria ambientes acolhedores por onde passa. Precisa sentir que pertence e que é útil para as pessoas ao seu redor.",
    "fortes": [
      "Empatia ativa e hospitalidade",
      "Organização social",
      "Confiabilidade no dia a dia",
      "Comunicação clara e acessível"
    ],
    "atencao": [
      "Sensibilidade a críticas",
      "Dificuldade em aceitar conflitos",
      "Dependência de aprovação externa"
    ],
    "areas": "Educação, saúde, eventos, recursos humanos, atendimento, vendas e hospitalidade."
  },
  "ISTP": {
    "titulo": "O Virtuoso",
    "resumo": "Você é prático(a) e observador(a), e aprende melhor colocando a mão na massa. Resolve problemas concretos com calma e eficiência, e valoriza a liberdade de agir sem excesso de regras. Em situações de crise, mantém a frieza e foca no que funciona.",
    "fortes": [
      "Resolução de problemas práticos",
      "Autonomia e autoconfiança",
      "Foco sob pressão",
      "Habilidade técnica e manual"
    ],
    "atencao": [
      "Aversão a compromissos de longo prazo",
      "Comunicação econômica demais",
      "Dificuldade com planejamento formal"
    ],
    "areas": "Engenharia, mecânica, tecnologia, esportes, segurança, operações técnicas e aviação."
  },
  "ISFP": {
    "titulo": "O Aventureiro",
    "resumo": "Você é sensível à estética e às experiências do presente, e se expressa de forma sutil e autêntica. Prefere agir conforme seus valores a seguir expectativas externas, adapta-se com facilidade e evita confrontos desnecessários.",
    "fortes": [
      "Sensibilidade estética",
      "Adaptabilidade a novas situações",
      "Lealdade discreta",
      "Empatia no trato com pessoas"
    ],
    "atencao": [
      "Dificuldade em planejar a longo prazo",
      "Evitação de conflitos",
      "Insegurança diante de críticas duras"
    ],
    "areas": "Design, artes, moda, fotografia, saúde, veterinária e gastronomia."
  },
  "ESTP": {
    "titulo": "O Empreendedor",
    "resumo": "Você é energético(a), ousado(a) e orientado(a) à ação. Aprende fazendo e prospera em ambientes dinâmicos, onde pode negociar, competir e resolver problemas imediatos. Percebe oportunidades antes dos outros e não teme assumir riscos calculados.",
    "fortes": [
      "Ação rápida e decisiva",
      "Persuasão e negociação",
      "Tolerância ao risco",
      "Leitura precisa do ambiente"
    ],
    "atencao": [
      "Impulsividade",
      "Impaciência com teoria e longas análises",
      "Tendência a ignorar consequências de longo prazo"
    ],
    "areas": "Vendas, empreendedorismo, esportes, mercado financeiro, segurança pública e negociação."
  },
  "ESFP": {
    "titulo": "O Animador",
    "resumo": "Você é vivo(a), caloroso(a) e presente no aqui e agora. Transforma tarefas cotidianas em experiências agradáveis e gosta de estar cercado(a) de pessoas. Combina senso prático com uma leitura precisa das emoções do ambiente.",
    "fortes": [
      "Sociabilidade e carisma",
      "Otimismo contagiante",
      "Empatia e percepção do ambiente",
      "Adaptação rápida a cenários"
    ],
    "atencao": [
      "Dificuldade com planejamento e estrutura",
      "Distração fácil",
      "Sensibilidade a críticas"
    ],
    "areas": "Entretenimento, eventos, vendas, saúde, atendimento, turismo e comunicação."
  }
};

export const MBTI40_ANALYSES: Record<string, Mbti40FullAnalysis> = {
  "INTJ": {
    "lema": "Tudo pode ser melhorado — inclusive o plano.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você rende mais com autonomia, problemas abertos e tempo para desenhar a estratégia antes de executar. Detesta reuniões sem pauta e processos que ninguém sabe explicar por que existem. Em posições de liderança, define o destino com clareza e delega a execução — mas precisa lembrar que pessoas não são engrenagens. Sua entrega mais valiosa é antecipar problemas que os outros ainda não enxergaram.",
          "O seu ponto cego é o ritmo alheio: você enxerga a conclusão antes de todos e se irrita com a lentidão de quem ainda está processando a premissa. Times que trabalham com você aprendem muito, mas precisam de clareza sobre o porquê de cada decisão. Quando explica o raciocínio — e não apenas a ordem —, sua autoridade cresce em vez de gerar resistência, e o time passa a defender as suas ideias como se fossem dele."
        ],
        "positivos": [
          "Visão de longo prazo que evita retrabalho",
          "Autonomia para conduzir problemas complexos",
          "Padrão de qualidade alto e consistente"
        ],
        "negativos": [
          "Impaciência com quem precisa de mais tempo",
          "Comunicação econômica demais para o time",
          "Tendência a centralizar o que poderia delegar"
        ]
      },
      "emocional": {
        "analise": [
          "Por dentro você sente com intensidade, só não demonstra no tempo dos outros. Precisa de um espaço privado para processar o que sente e costuma compreender a própria emoção analisando-a, e não falando sobre ela em voz alta. Quando alguém insiste para que você se abra imediatamente, tende a se fechar. Confiança, para você, se constrói por consistência, não por intimidade rápida.",
          "Esse funcionamento faz as pessoas concluírem que você não sente, quando na verdade você sente depois — e por dentro. Dizer \"vou pensar e te respondo amanhã\" evita a maior parte dos mal-entendidos: você ganha o tempo de que precisa e o outro recebe um sinal claro de que não foi descartado. Aprender a nomear o que sente, mesmo em voz baixa, é o que impede que a emoção vire um vazamento silencioso em forma de irritação."
        ],
        "positivos": [
          "Estabilidade emocional sob cobrança",
          "Capacidade de não reagir por impulso",
          "Lealdade afetiva de longo prazo"
        ],
        "negativos": [
          "Pode parecer indiferente a quem precisa de resposta imediata",
          "Dificuldade em pedir apoio emocional",
          "Racionaliza o que deveria apenas sentir"
        ]
      },
      "romantico": {
        "analise": [
          "Você busca alguém que também seja interlocutor: uma pessoa com quem pensar em voz alta e construir projetos. Não se interessa por jogos de conquista nem por drama; prefere lealdade discreta e planos concretos. Em troca, oferece compromisso profundo e uma atenção que se manifesta em atos, não em declarações. O desafio é não tratar a relação como um projeto a ser otimizado.",
          "Você demonstra amor resolvendo problemas e antecipando necessidades, e essa linguagem funciona muito bem até o dia em que o outro quer apenas colo. Adicionar palavras ao repertório — um elogio direto, um \"senti sua falta\" — custa pouco e muda a temperatura da relação. Será preciso também aceitar que uma boa relação tem ineficiências afetivas que não precisam ser corrigidas, apenas vividas."
        ],
        "positivos": [
          "Presença constante e confiável",
          "Fidelidade e visão de futuro compartilhado",
          "Respeito pelo espaço e pela individualidade do outro"
        ],
        "negativos": [
          "Excesso de análise sobre sentimentos alheios",
          "Resistência a demonstrações mais calorosas",
          "Pode parecer que está sempre corrigindo o outro"
        ]
      },
      "social": {
        "analise": [
          "Seu círculo é pequeno e escolhido a dedo. Prefere conversas longas e substantivas a eventos cheios de gente, e não vê problema em recusar convites sociais. Quem consegue atravessar sua reserva encontra uma amizade extremamente leal, que aparece exatamente quando é preciso — não necessariamente quando é esperado.",
          "A sua rede é de profundidade, não de alcance, o que gera laços duradouros e quase nenhuma superficialidade. O custo aparece nas situações que dependem de contatos amplos, como novas oportunidades profissionais. Uma hora por semana investida em vínculos leves amplia o seu mundo sem comprometer a sua energia — e você descobre que conversa casual também pode ser útil."
        ],
        "positivos": [
          "Amizades profundas e duradouras",
          "Capacidade de estar presente no essencial",
          "Independência de aprovação coletiva"
        ],
        "negativos": [
          "Rede social estreita para oportunidades",
          "Aversão a contextos de networking",
          "Silêncio prolongado pode ser lido como afastamento"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide com dados, mas sobretudo com modelos: primeiro entende o sistema inteiro, depois escolhe o caminho de maior retorno no longo prazo. Sente-se confortável em decidir com informação incompleta e corrigir depois. O risco é superestimar a própria análise e desconsiderar sinais emocionais e políticos que não cabem na planilha.",
          "A sua decisão amadurece por dentro antes de virar conversa, e isso faz o time sentir que foi comunicado, não consultado. Dizer o que ainda está em aberto — \"meu palpite hoje é X, mas quero ouvir o impacto disso na área de vocês\" — transforma clareza em alinhamento real. Considere também o custo humano de uma decisão correta: ela pode ser tecnicamente perfeita e ainda assim inviável na prática."
        ],
        "positivos": [
          "Coerência entre o longo prazo e a escolha do dia",
          "Firmeza em decisões difíceis",
          "Capacidade de decidir sem todas as informações"
        ],
        "negativos": [
          "Subestima o fator emocional e político",
          "Decide sozinho o que poderia ser compartilhado",
          "Pode confundir discordância com incompetência"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você fica mais frio, mais direto e mais seletivo com quem está ao redor. Às vezes confunde exaustão com incompetência alheia e vira um crítico implacável — de si e dos outros. O sinal de alerta é o isolamento: quando se retira para resolver tudo sozinho, costuma demorar mais do que precisaria.",
          "O seu estresse real raramente aparece como desespero; aparece como desprezo pela lentidão e desligamento afetivo. Perceber que você entrou no modo \"eu resolvo\" é o melhor indicador de que precisa de intervalo e de mais uma cabeça pensando junto. Pedir ajuda cedo é o que protege a sua reputação de quem sempre entrega."
        ],
        "positivos": [
          "Foco e clareza quando tudo acelera",
          "Capacidade de agir sob incerteza",
          "Contenção que evita o pânico coletivo"
        ],
        "negativos": [
          "Crítica excessiva a si e aos outros",
          "Isolamento no lugar de apoio",
          "Sinais de cansaço percebidos tarde"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Pratique comunicar o processo, não apenas a conclusão: as pessoas confiam mais quando entendem o caminho. Exercite dizer \"não sei\" e pedir ajuda antes que o cansaço decida por você. E reserve, de propósito, momentos de convivência sem utilidade prática — vínculos não precisam de justificativa estratégica.",
          "As suas metas de crescimento costumam virar projetos bem estruturados, com indicadores próprios, e isso funciona: escolha uma ou duas competências afetivas por trimestre e trate-as com o mesmo rigor. Aceitar a imperfeição nas relações e a própria vulnerabilidade é o que transforma competência técnica em influência real sobre pessoas."
        ],
        "positivos": [
          "Autodesenvolvimento com método",
          "Abertura a feedback quando apresentado com lógica",
          "Disciplina para mudar hábitos que considera irracionais"
        ],
        "negativos": [
          "Rigidez com o próprio erro",
          "Tende a intelectualizar o crescimento pessoal",
          "Dificuldade em aceitar ajuda sem sentir dívida"
        ]
      }
    },
    "carreiras": [
      "Estratégia corporativa",
      "Ciência de dados e IA",
      "Arquitetura de software",
      "Pesquisa científica",
      "Consultoria",
      "Mercado financeiro"
    ],
    "compatibilidade": {
      "altas": [
        "ENFP",
        "ENTP"
      ],
      "desafios": [
        "ESFJ",
        "ISFJ"
      ]
    }
  },
  "INTP": {
    "lema": "Se ninguém questionou, é porque ainda não foi examinado.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você prefere problemas inéditos e liberdade total de método. Ambientes com hierarquia rígida, prazos arbitrários e microgestão apagam o seu melhor. Costuma entregar as ideias mais originais da equipe, mas precisa de alguém que ajude a levar a ideia até o fim. É excelente em revisar a lógica de um plano e apontar a falha que todos ignoraram. Seu ritmo é de imersão: você precisa de blocos longos e sem interrupção para produzir algo que preste.",
          "O custo do seu perfil aparece na fase de execução: ideias brilhantes sem entrega viram frustração coletiva. Encontrar um parceiro que goste de terminar o que você começou multiplica o seu valor, e não diminui o seu mérito. Definir um horário fixo para as tarefas chatas — e cumpri-lo — é o que separa o teórico genial do profissional reconhecido."
        ],
        "positivos": [
          "Originalidade na solução de problemas",
          "Independência de opinião majoritária",
          "Facilidade para aprender temas complexos"
        ],
        "negativos": [
          "Dificuldade em finalizar o que começa",
          "Aversão a tarefas operacionais e repetitivas",
          "Comunicação abstrata demais para o time"
        ]
      },
      "emocional": {
        "analise": [
          "Você sente muito, mas processa pela razão. Tende a achar que explicar o sentimento é menos útil do que entendê-lo, o que faz os outros pensarem que você é indiferente. Tem humor seco e afeto discreto, e precisa de tempo e silêncio para reconhecer o que está sentindo. Quem convive com você aprende que o seu jeito de demonstrar carinho é dividir uma descoberta, um artigo ou uma ideia maluca.",
          "Na prática, você demonstra afeto por interesse: lembrar do que a pessoa disse, estudar o assunto que ela ama, dividir uma descoberta. Nomear o que sente ainda é difícil, mas melhora com treino — e as pessoas não precisam de discurso, apenas de sinal. Sentir não é um problema a ser resolvido; é um dado a ser reconhecido."
        ],
        "positivos": [
          "Ausência de drama e de manipulação afetiva",
          "Curiosidade genuína pelo mundo do outro",
          "Recuperação racional de mágoas"
        ],
        "negativos": [
          "Distanciamento percebido como frieza",
          "Dificuldade em nomear emoções no calor do momento",
          "Tende a analisar em vez de acolher"
        ]
      },
      "romantico": {
        "analise": [
          "Você procura alguém com quem possa ser estranho sem se explicar: conversas longas, humor compartilhado e liberdade. Foge de cobranças emocionais e de rótulos apressados. Quando se compromete, é por admiração genuína — e aí se torna surpreendentemente constante. O seu maior presente é a curiosidade sincera pelo mundo da outra pessoa.",
          "Você precisa de liberdade e de admiração em doses parecidas, e sufoca quando qualquer uma das duas desaparece. Avisar que precisa de tempo sozinho, em vez de simplesmente desaparecer, evita a maior parte das crises. Quando alguém respeita o seu ritmo, você retribui com uma fidelidade discreta e uma parceria intelectual rara."
        ],
        "positivos": [
          "Parceria intelectual estimulante",
          "Ausência de ciúme possessivo e de cobrança",
          "Lealdade sem necessidade de controle"
        ],
        "negativos": [
          "Aparente falta de envolvimento emocional",
          "Economia excessiva de palavras afetivas",
          "Pode parecer mais interessado em ideias do que na pessoa"
        ]
      },
      "social": {
        "analise": [
          "Suas amizades nascem por afinidade intelectual, são poucas e duradouras. Não gosta de eventos sociais longos e costuma desaparecer por semanas quando mergulha em um interesse novo. Quem entende isso não se ofende: sabe que você volta. Você prefere um amigo com quem pensar em voz alta a dez com quem apenas conversar.",
          "Você não é antissocial: é seletivo, e a sua energia social dura pouco. Encontros curtos, com assunto, funcionam muito melhor do que eventos longos e ruidosos. Manter dois ou três vínculos ativos já basta — e é justamente essa escassez que faz a sua presença ser tão valorizada quando ela acontece."
        ],
        "positivos": [
          "Conversas profundas e memoráveis",
          "Independência de validação social",
          "Presença intensa quando existe"
        ],
        "negativos": [
          "Desaparecimentos que magoam quem gosta de você",
          "Rede pequena e pouco diversa",
          "Desconforto em contextos sociais leves"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide por coerência interna: se a ideia não fecha logicamente, não importa quantas pessoas a defendam. Adia decisões irreversíveis e prefere manter portas abertas — o que às vezes se transforma em indefinição crônica. Quando o prazo aperta, porém, decide com uma frieza lógica que surpreende.",
          "Você raramente se arrepende das decisões que tomou; arrepende-se das que não tomou. Criar um limite de tempo para decidir, junto de um critério mínimo de informação, evita que a abertura mental vire paralisia. Decidir cedo e ajustar depois costuma render mais do que esperar um cenário perfeito que nunca chega."
        ],
        "positivos": [
          "Decisões lógicas e bem fundamentadas",
          "Flexibilidade para rever o rumo com novos dados",
          "Resistência a pressões irracionais"
        ],
        "negativos": [
          "Indefinição prolongada em decisões irreversíveis",
          "Análise infinita quando o prazo já venceu",
          "Pode ignorar o impacto humano da escolha"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você se retira para pensar e pode parecer evasivo. Tende a racionalizar o problema em vez de agir e acumula tarefas não finalizadas. Um prazo externo costuma ser o empurrão que converte teoria em entrega. E vale dizer em voz alta o que está pensando: o problema costuma parecer menor depois de verbalizado.",
          "O seu sinal de alerta é o acúmulo de projetos inacabados e o sono irregular. Uma caminhada, uma conversa curta e um prazo dito em voz alta resolvem mais do que mais uma hora de análise. Aceitar que existe um limite para o quanto pensar ajuda é parte do amadurecimento — e não uma derrota intelectual."
        ],
        "positivos": [
          "Calma analítica em situações confusas",
          "Capacidade de encontrar soluções não óbvias",
          "Reflexão antes da reação"
        ],
        "negativos": [
          "Procrastinação disfarçada de pesquisa",
          "Acúmulo de pendências até o limite",
          "Irritabilidade quando interrompido"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Termine o que começa, mesmo imperfeito. Peça o que precisa em vez de esperar que adivinhem. Reconheça que, muitas vezes, a resposta prática importa mais do que a explicação elegante. E assuma prazos públicos: a responsabilidade social costuma ser o seu melhor motor.",
          "Transforme o desenvolvimento pessoal em experimento: escolha um comportamento, teste por duas semanas, avalie o resultado e ajuste. Você aprende melhor experimentando do que se cobrando, e o mesmo vale para relações. Definir o que é \"bom o suficiente\" evita que a busca pela resposta perfeita consuma o tempo de viver."
        ],
        "positivos": [
          "Método próprio para evoluir",
          "Abertura para mudar de ideia com boas razões",
          "Capacidade de aprender com o erro"
        ],
        "negativos": [
          "Autocrítica paralisante",
          "Adia a entrega em nome da perfeição",
          "Dificuldade em reconhecer as próprias conquistas"
        ]
      }
    },
    "carreiras": [
      "Pesquisa e desenvolvimento",
      "Matemática aplicada",
      "Desenvolvimento de software",
      "Filosofia e escrita",
      "Engenharia de dados",
      "Segurança da informação"
    ],
    "compatibilidade": {
      "altas": [
        "ENTJ",
        "ENFJ"
      ],
      "desafios": [
        "ESFJ",
        "ISFJ"
      ]
    }
  },
  "ENTJ": {
    "lema": "Defina o objetivo — o resto é execução.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você nasceu para liderar e transformar caos em plano. Assume responsabilidade e cobra resultado sem rodeios, entregando mais rápido do que a média. Precisa de metas ambiciosas, ou perde interesse. Em reuniões, decide para não deixar o assunto em aberto — e isso é visto como alívio por uns e como pressa por outros. Você gosta de metas agressivas e trata cada trimestre como uma corrida: gera resultados, mas também desgasta quem corre junto.",
          "Você cresce rápido porque assume responsabilidades que ninguém quer, mas o mesmo impulso pode isolar você da equipe. Explicar o critério da cobrança e reconhecer publicamente o esforço alheio muda a percepção de \"chefe exigente\" para \"líder que faz crescer\". Delegar de verdade — inclusive a chance de o outro errar — é o que amplia a sua capacidade de escalar."
        ],
        "positivos": [
          "Capacidade de organizar o caos em plano",
          "Coragem para decidir e assumir o risco",
          "Padrão alto que eleva o time inteiro"
        ],
        "negativos": [
          "Exigência que desgasta pessoas mais lentas",
          "Dificuldade em tolerar erro alheio",
          "Centralização de decisões que poderiam ser distribuídas"
        ]
      },
      "emocional": {
        "analise": [
          "Você protege o próprio mundo afetivo com produtividade. Reconhece amor como lealdade e confiança, não como longas conversas sobre sentimentos. Sob estresse, o medo de perder o controle aparece disfarçado de irritação. Quando percebe que magoou alguém, tende a se ofender com a reação em vez de investigar a causa — parar e perguntar resolve mais do que explicar.",
          "Você é mais sentimental do que demonstra e costuma tratar afeto como algo que se prova por resultado. Quando alguém se magoa, o impulso é explicar por que a pessoa não deveria estar magoada, o que piora a situação. Perguntar em vez de justificar é o atalho para reparar uma relação em três minutos."
        ],
        "positivos": [
          "Segurança emocional em momentos difíceis",
          "Companheirismo prático e resolutivo",
          "Ausência de jogos e de manipulação afetiva"
        ],
        "negativos": [
          "Baixa tolerância a demonstrações de fragilidade",
          "Tende a tratar sentimentos como problemas a resolver",
          "Pode soar insensível sem ter a intenção"
        ]
      },
      "romantico": {
        "analise": [
          "Procura parceria de projeto: alguém com ambição própria, que você admire e que não se intimide com a sua intensidade. Não suporta passividade nem dependência emocional excessiva. Demonstra amor construindo um futuro concreto junto e está presente nos momentos decisivos — é por isso que as pessoas confiam na sua constância.",
          "Você quer alguém que caminhe junto e se desinteressa rápido por quem desiste de crescer. Isso pode virar uma cobrança silenciosa que desgasta a relação, porque o outro precisa saber que é desejado pelo que é, não pelo que pode se tornar. Adicionar leveza — momentos sem objetivo e sem meta — é o que dá longevidade ao vínculo."
        ],
        "positivos": [
          "Compromisso explícito e planejamento conjunto",
          "Resolução rápida de problemas concretos",
          "Segurança material e emocional"
        ],
        "negativos": [
          "Tendência a gerenciar a relação",
          "Cobrança constante de evolução",
          "Pouca paciência com fases difíceis do outro"
        ]
      },
      "social": {
        "analise": [
          "Você mantém um círculo amplo de contatos úteis e poucos amigos íntimos. Gosta de ambientes em que competência é reconhecida e se impacienta rápido com conversa fiada. As pessoas confiam na sua palavra, mesmo quando discordam do seu tom. Você prefere alianças a simpatias e investe em relações de confiança construída.",
          "Você circula bem, mas as suas amizades verdadeiras são poucas e baseadas em respeito conquistado. Conversas sem agenda entediam, e por isso cultivar encontros sem pauta é exercício, não perda de tempo. Quem consegue ver o que existe além do executivo encontra um amigo generoso e direto, que resolve o que promete."
        ],
        "positivos": [
          "Facilidade em liderar e conectar grupos",
          "Lealdade a quem conquista a sua confiança",
          "Rede que abre portas e cria oportunidades"
        ],
        "negativos": [
          "Relações tratadas como alianças",
          "Impaciência com conversa informal",
          "Preferência pela utilidade em vez do afeto"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide rápido, com visão de sistema e coragem de assumir riscos calculados. A força é a clareza; a armadilha é decidir antes de ouvir quem está na linha de frente — justamente quem vê o problema de perto. Um bom conselheiro ao seu lado, alguém que discorde sem medo, vale mais do que qualquer plano.",
          "A velocidade é a sua vantagem, e o custo dela é o ponto cego: os detalhes que só aparecem na execução. Ouvir quem executa antes de fechar a decisão é o que evita retrabalho caro. Registrar o critério também permite que o time aprenda com as suas escolhas, em vez de apenas obedecê-las."
        ],
        "positivos": [
          "Rapidez sem paralisia analítica",
          "Coragem de cortar o que não funciona",
          "Visão do conjunto antes do detalhe"
        ],
        "negativos": [
          "Decide antes de ouvir a linha de frente",
          "Erro por excesso de confiança",
          "Dificuldade em admitir que errou"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você fica mais duro, mais rápido e menos diplomático. Fala por cima dos outros e pode transformar cansaço em atrito. Aprender a pausar antes de responder é o que separa autoridade de autoritarismo. E pedir ajuda antes do limite preserva a sua liderança, em vez de enfraquecê-la.",
          "O seu estresse aparece como pressa, tom cortante e a sensação de que só você resolve. Perceber que está falando mais alto é o primeiro sinal de alerta. Intervalos programados, delegação real e uma pessoa de confiança para ouvir sem responder fazem mais pela sua produtividade do que mais horas de trabalho."
        ],
        "positivos": [
          "Foco absoluto em situações críticas",
          "Capacidade de reorganizar tudo rapidamente",
          "Não se abala com pressão externa"
        ],
        "negativos": [
          "Tom duro com quem está por perto",
          "Autossuficiência que vira solidão",
          "Exaustão tratada como fraqueza"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Pergunte antes de afirmar. Abra espaço real para quem discorda. Dê crédito publicamente: equipe engajada rende mais do que equipe obediente. E mostre vulnerabilidade de vez em quando — as pessoas seguem muito mais quem é humano do que quem parece impecável.",
          "Trocar uma parcela da autoconfiança por curiosidade genuína transforma a liderança: menos afirmação, mais pergunta. Escolher duas pessoas para desenvolver e delegar de fato a elas é o melhor indicador do seu crescimento. Lembrar que ser respeitado é diferente de ser temido encurta anos de política interna."
        ],
        "positivos": [
          "Disciplina para mudar o que decide mudar",
          "Capacidade de buscar feedback quando quer evoluir",
          "Metas claras e mensuráveis"
        ],
        "negativos": [
          "Resistência a admitir vulnerabilidade",
          "Delega responsabilidade mas não autonomia",
          "Autocrítica dura e pouco paciente"
        ]
      }
    },
    "carreiras": [
      "Diretoria e C-level",
      "Empreendedorismo",
      "Consultoria estratégica",
      "Operações",
      "Direito corporativo",
      "Vendas estratégicas"
    ],
    "compatibilidade": {
      "altas": [
        "INTP",
        "INFP"
      ],
      "desafios": [
        "ISFP",
        "ESFP"
      ]
    }
  },
  "ENTP": {
    "lema": "Nenhuma ideia está pronta enquanto não foi desafiada.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você gera alternativas onde todos já aceitaram a primeira resposta e desmonta premissas com prazer. É excelente em começar, negociar e destravar o que estava parado. Perde interesse quando o trabalho vira manutenção repetitiva. Seu melhor desempenho aparece em ambientes de mudança, produto novo e debate. Você é o combustível do começo e o catalisador das ideias alheias — só precisa de sócios que executem bem o que você idealiza.",
          "O seu talento gera valor quando existe alguém ao lado para transformar ideia em rotina. Escrever o que vai entregar e até quando — e mostrar isso a outras pessoas — converte entusiasmo em reputação. Você não precisa aprender a gostar de execução, apenas a se cercar de quem gosta dela."
        ],
        "positivos": [
          "Geração de alternativas fora do óbvio",
          "Facilidade em destravar negociações",
          "Aprendizado rápido de assuntos novos"
        ],
        "negativos": [
          "Entusiasmo que não chega à entrega",
          "Desinteresse por manutenção e rotina",
          "Muitas frentes abertas ao mesmo tempo"
        ]
      },
      "emocional": {
        "analise": [
          "Animado e curioso por fora, você evita profundidade emocional quando ela fica desconfortável. Usa humor e debate como escudo e, às vezes, foge do assunto exatamente quando a outra pessoa queria mais presença. Quando tenta, porém, é sincero e até profundo — mas costuma oferecer essa profundidade apenas a quem insistiu o suficiente para merecê-la.",
          "Você transforma assunto sério em debate porque o debate é o seu lugar seguro. Quando alguém pede acolhimento, a melhor resposta é uma pergunta simples: \"o que você precisa de mim agora?\". Guardar trinta segundos antes de responder muda a conversa inteira."
        ],
        "positivos": [
          "Leveza que desarma ambientes tensos",
          "Coragem de falar o que os outros evitam",
          "Recuperação rápida de reveses"
        ],
        "negativos": [
          "Humor usado como defesa",
          "Dificuldade em permanecer no desconforto alheio",
          "Pode parecer que não leva nada a sério"
        ]
      },
      "romantico": {
        "analise": [
          "Conquista fácil, mantém menos fácil. Precisa de alguém que acompanhe o seu ritmo, tenha vida própria e não tente prever cada passo. Quando se sente livre, fica por muito tempo — e surpreende pela capacidade de apoiar os projetos do outro. É generoso com ideias e estímulos; precisa aprender que presença constante sustenta mais do que intensidade.",
          "Você traz novidade e conversa, e mantém o vínculo vivo por muito tempo quando há liberdade. O que desgasta é o excesso de estímulo: agenda lotada, muitos projetos, pouca atenção concentrada. Reservar momentos de presença sem estímulo — um jantar sem celular — protege o que você tem de mais valioso."
        ],
        "positivos": [
          "Relação estimulante e cheia de projetos",
          "Apoio entusiasmado aos sonhos do outro",
          "Facilidade em reacender o vínculo"
        ],
        "negativos": [
          "Distração com o que é novo",
          "Presença física mas nem sempre presente",
          "Fuga de conversas profundas"
        ]
      },
      "social": {
        "analise": [
          "Você é a alma de qualquer sala, conhece todo mundo e lembra o nome de todos. Poucas amizades, porém, passam do nível da afinidade intelectual para o da intimidade real. Você é excelente em manter a rede viva e em lembrar detalhes de cada pessoa, o que faz os outros se sentirem especiais.",
          "Você é excelente em ambientes grandes e rápidos, e por isso costuma ter muitos conhecidos e poucos íntimos. Escolher duas ou três pessoas para conhecer de verdade — e aparecer para elas com constância — é o que transforma carisma em amizade. Rede sem profundidade não sustenta ninguém nos dias ruins."
        ],
        "positivos": [
          "Facilidade de conexão em qualquer grupo",
          "Capacidade de unir pessoas diferentes",
          "Humor e energia contagiante"
        ],
        "negativos": [
          "Muitos contatos, poucas intimidades",
          "Presença inconstante",
          "Pode aparecer mais do que fica"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide discutindo: pensar em voz alta é o seu método. É otimista com cenários e pode subestimar o custo de execução e o risco que não apareceu na conversa. Debater com quem discorda é a sua melhor forma de clareza: você descobre o que pensa ao ouvir o contra-argumento.",
          "Você decide bem quando tem com quem discutir; isolado, tende a se apaixonar pela própria ideia. Adotar uma regra simples — dormir uma noite antes de decidir algo grande — evita a maior parte dos impulsos. Ouvir a objeção mais chata com atenção é o que faz a sua tese ficar sólida."
        ],
        "positivos": [
          "Criatividade na escolha de caminhos",
          "Adaptação rápida quando a rota muda",
          "Capacidade de defender com argumentos"
        ],
        "negativos": [
          "Impulsividade em decisões irreversíveis",
          "Subestima o custo de execução",
          "Debate pelo prazer de debater"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você multiplica ideias e perde foco. Pode entrar em argumentação defensiva e delegar justamente aquilo que precisava da sua mão. Quando o cansaço chega, o mesmo humor que encanta começa a ferir: perceber a hora de silenciar é uma habilidade que se treina.",
          "Sob pressão você multiplica ideias, o que alivia a ansiedade e atrapalha o foco. Reduzir o escopo a uma entrega única e visível é o antídoto. Escrever as três próximas ações em um papel costuma ser mais eficaz do que abrir mais uma frente de discussão."
        ],
        "positivos": [
          "Sangue-frio em ambientes caóticos",
          "Repertório amplo para improvisar",
          "Boa resposta a prazos curtos"
        ],
        "negativos": [
          "Foco disperso quando há muitas opções",
          "Defensividade diante de feedback direto",
          "Deixa pontas soltas para os outros"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Escolha uma ideia por semestre e leve até o fim. Feche o ciclo antes de abrir o próximo. Lembre-se de que pessoas não são problemas a serem debatidos. E documente as suas decisões: sua melhor ideia de hoje será esquecida pela de amanhã.",
          "Crescer, para você, é menos sobre aprender coisas novas e mais sobre terminar as que já começou. Escolha um projeto por semestre e trate a entrega como parte da diversão: o efeito de concluir muda a sua reputação mais do que dez ideias novas. Registrar as decisões evita repetir análises que você já fez."
        ],
        "positivos": [
          "Curiosidade permanente",
          "Receptividade a feedback e a mudança de opinião",
          "Capacidade de reinventar a própria rota"
        ],
        "negativos": [
          "Falta de constância em projetos longos",
          "Abandono antes do resultado",
          "Pode ferir sem perceber, em nome da franqueza"
        ]
      }
    },
    "carreiras": [
      "Produto e inovação",
      "Startups",
      "Marketing",
      "Consultoria",
      "Advocacia",
      "Mídia e entretenimento"
    ],
    "compatibilidade": {
      "altas": [
        "INFJ",
        "INTJ"
      ],
      "desafios": [
        "ISFJ",
        "ISTJ"
      ]
    }
  },
  "INFJ": {
    "lema": "Compreender para cuidar — cuidar com propósito.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você enxerga a dinâmica humana por trás de cada projeto e trabalha melhor com um propósito claro. Prefere papéis de bastidor com influência real a cargos de vitrine. Entrega cuidado e consistência, mas sofre em ambientes cinzentos, competitivos e sem sentido — e isso aparece no seu rendimento muito antes de virar reclamação. Você precisa de coerência entre o que faz e o que acredita, e por isso prefere projetos pequenos com impacto real a projetos grandes e vazios.",
          "Você precisa de sentido para sustentar o esforço, e por isso escolhe ambientes onde as decisões são explicadas e as pessoas tratadas com respeito. Em culturas de cobrança sem propósito, o seu rendimento cai muito antes de você reclamar. Escolher bem onde trabalhar é, para você, uma decisão de saúde — não de ego."
        ],
        "positivos": [
          "Compromisso com o propósito e com as pessoas",
          "Percepção do clima e das necessidades não ditas",
          "Consistência e discrição na entrega"
        ],
        "negativos": [
          "Sobrecarga por assumir o que não é seu",
          "Sofre em ambientes frios e competitivos",
          "Silêncio sobre o próprio cansaço"
        ]
      },
      "emocional": {
        "analise": [
          "Você sente as emoções dos outros como se fossem suas e absorve o clima do ambiente. Precisa de tempo a sós para separar o que é seu do que é dos outros. O perfeccionismo é a sua forma mais comum de autopunição. Você conhece bem os dilemas alheios e muito pouco os seus: praticar nomear o que sente, sem explicar nem justificar, é libertador.",
          "Você é uma esponja emocional, e sem filtro isso vira exaustão: depois de um dia intenso, o seu corpo pede isolamento, não conversa. Criar rituais de descarga — escrever, caminhar, ouvir música — ajuda a devolver o que não é seu. Permitir-se sentir raiva ou frustração, sem culpa, também é parte de se manter inteira."
        ],
        "positivos": [
          "Empatia profunda e leitura precisa do outro",
          "Capacidade de acolher sem julgar",
          "Autoconhecimento em construção constante"
        ],
        "negativos": [
          "Absorve o peso emocional alheio",
          "Perfeccionismo e autopunição",
          "Dificuldade em expressar o que sente na hora"
        ]
      },
      "romantico": {
        "analise": [
          "Você ama com intensidade e lealdade, e busca uma conexão de alma: conversa profunda, valores alinhados e visão compartilhada de futuro. Idealiza um pouco o parceiro ou a parceira e demora a perdoar a queda do pedestal. A intimidade verdadeira, para você, é ser vista por inteiro e continuar sendo escolhida — o que exige mostrar também as partes que não são admiráveis.",
          "Você entrega presença, profundidade e projeto de vida, e precisa de reciprocidade para não se sentir usada. Idealizar é o seu maior risco: quando a pessoa real aparece, o desapontamento pode ser grande. Amar alguém por inteiro, incluindo as limitações, é o que transforma idealização em intimidade duradoura."
        ],
        "positivos": [
          "Entrega emocional rara e leal",
          "Cuidado atento aos detalhes do outro",
          "Visão de futuro a dois com valores compartilhados"
        ],
        "negativos": [
          "Idealização que gera decepção",
          "Demora a perdoar a queda do pedestal",
          "Tende a se anular para manter a harmonia"
        ]
      },
      "social": {
        "analise": [
          "Prefere poucas amizades profundas, encontros calmos e conversas que durem horas. Você é o ouvinte a quem todos recorrem — e, por isso, precisa escolher bem em quem também pode se apoiar. Você atrai pessoas que precisam de conselho, e convém vigiar para que as suas relações não se transformem em consultas.",
          "Você é a amiga que todos procuram para desabafar, e isso é um dom que também cobra preço. Dois ou três vínculos recíprocos, em que você também é ouvida, valem mais do que dez relações de conselho. E dizer \"hoje eu não estou bem para ouvir\" não destrói amizade nenhuma."
        ],
        "positivos": [
          "Amizades profundas e transformadoras",
          "Capacidade de ver o potencial das pessoas",
          "Presença calma em momentos difíceis"
        ],
        "negativos": [
          "Vira conselheira e raramente é cuidada",
          "Dificuldade em pedir ajuda",
          "Evita conflitos necessários"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide pela intuição sobre pessoas e valores, e só depois procura confirmar a lógica. O dilema típico é escolher entre o que é certo e o que é gentil, quando os dois apontam para lados diferentes. Você considera o crescimento de longo prazo, e às vezes carrega uma decisão por tempo demais antes de comunicá-la.",
          "Você decide olhando o efeito sobre pessoas e valores, e depois busca argumentos que sustentem a intuição. O risco é carregar decisões por semanas para não magoar ninguém, até que elas se decidam por você. Dizer em voz alta o que quer, cedo, é o que evita escolhas feitas por omissão."
        ],
        "positivos": [
          "Decisões alinhadas a valores profundos",
          "Considera o impacto humano antes do ganho",
          "Coerência entre discurso e prática"
        ],
        "negativos": [
          "Adia decisões para não desagradar",
          "Confunde lealdade com autocobrança",
          "Pode sacrificar o próprio interesse em silêncio"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você se fecha, somatiza e assume responsabilidade demais. O cansaço aparece em silêncio, muito antes de virar pedido de ajuda. Um limite claro dito cedo custa muito menos do que meses de sobrecarga silenciosa.",
          "O seu sinal de alerta é o corpo: insônia, tensão, desânimo que não passa. Você costuma pedir ajuda apenas no limite, quando já não consegue seguir sozinha. Nomear o cansaço para alguém de confiança, antes do colapso, é o que evita meses de recuperação."
        ],
        "positivos": [
          "Serenidade que acalma quem está ao redor",
          "Resiliência para atravessar crises longas",
          "Mantém os valores mesmo sob cobrança"
        ],
        "negativos": [
          "Somatiza o que não verbaliza",
          "Assumi responsabilidade demais",
          "Demora a pedir ajuda"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Imponha limites antes de esgotar. Diga o que precisa em vez de esperar que compreendam por leitura de sinais. Aceite que nem todo desconforto alheio é sua responsabilidade. E cuide de si com a mesma atenção que dedica aos outros.",
          "Uma prática simples ajuda muito: toda vez que sentir culpa, pergunte se aquilo é seu ou é do outro. Exercitar dizer não, começando pelas coisas pequenas, constrói o músculo para as grandes. E permita-se ser cuidada: aceitar ajuda não é dívida, é reciprocidade."
        ],
        "positivos": [
          "Busca constante de sentido e coerência",
          "Abertura para o próprio crescimento interior",
          "Capacidade de transformar dor em aprendizado"
        ],
        "negativos": [
          "Coloca as necessidades dos outros à frente das suas",
          "Autocrítica desproporcional",
          "Dificuldade em comemorar conquistas próprias"
        ]
      }
    },
    "carreiras": [
      "Psicologia e terapia",
      "Educação",
      "Escrita e roteiro",
      "ONGs e causas sociais",
      "Design de experiência",
      "RH estratégico"
    ],
    "compatibilidade": {
      "altas": [
        "ENTP",
        "ENFP"
      ],
      "desafios": [
        "ESTP",
        "ESTJ"
      ]
    }
  },
  "INFP": {
    "lema": "Ser fiel ao próprio valor vale mais do que ser aprovado.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você só se engaja de verdade quando acredita na causa. É sensível ao clima da equipe, evita política e confronto, mas se torna inflexível quando um valor seu é tocado. Produz melhor com autonomia, propósito e tempo para reflexão — e não com cobrança constante. Quando o propósito aparece, você produz com uma intensidade que ninguém diria possível em alguém tão discreto.",
          "Você prefere ambientes onde as pessoas são tratadas com respeito e o trabalho tem significado visível. Em contextos de cobrança agressiva, entrega o mínimo; quando acredita na causa, entrega o que ninguém esperava. Encontrar — ou construir — sentido na tarefa é o seu maior fator de produtividade, e também a sua maior fragilidade."
        ],
        "positivos": [
          "Engajamento profundo quando acredita na causa",
          "Criatividade e sensibilidade nas entregas",
          "Ética e cuidado com as pessoas"
        ],
        "negativos": [
          "Baixa tolerância a ambientes competitivos",
          "Procrastinação quando não há sentido",
          "Evita exposição e negociação"
        ]
      },
      "emocional": {
        "analise": [
          "Você vive um mundo interno rico e privado, onde os sentimentos amadurecem lentamente. Autocrítica severa e nostalgia são companheiras frequentes. Precisa se sentir seguro para mostrar o que realmente sente, e não apenas a versão diplomática de si. Você idealiza pessoas e projetos, e boa parte da sua dor vem da distância entre o que imaginou e o que existe de fato.",
          "Você sente a vida em camadas, e a maior parte do que vive acontece por dentro. Isso gera profundidade e também sofrimento solitário, porque poucas pessoas veem o que se passa. Escrever, criar ou conversar com alguém de confiança são formas de não guardar tudo só para si."
        ],
        "positivos": [
          "Riqueza interior e sensibilidade estética",
          "Empatia profunda com quem sofre",
          "Capacidade de ressignificar a dor"
        ],
        "negativos": [
          "Melancolia e autocrítica frequentes",
          "Idealização seguida de desânimo",
          "Dificuldade em sair da ruminação"
        ]
      },
      "romantico": {
        "analise": [
          "Romântico convicto, você busca uma relação com significado, intimidade emocional e reciprocidade. Idealiza, se entrega por inteiro e sofre quando o outro não valoriza essa profundidade. Precisa de alguém que cuide da relação com a mesma delicadeza. Você ama a alma da pessoa antes das circunstâncias, o que gera vínculos profundos e, às vezes, duradouros em prejuízo próprio.",
          "Você ama com entrega total e espera o mesmo em troca, e essa intensidade é ao mesmo tempo o seu dom e a sua vulnerabilidade. Falar sobre o que precisa, em vez de esperar que o outro adivinhe, reduz muito o sofrimento. E vale lembrar que o amor real inclui o comum, o cotidiano e as imperfeições."
        ],
        "positivos": [
          "Entrega emocional e fidelidade",
          "Capacidade de cuidar com delicadeza",
          "Valorização do que é simbólico e profundo"
        ],
        "negativos": [
          "Idealização do outro e do vínculo",
          "Silêncio sobre as próprias necessidades",
          "Tende a permanecer em relações que machucam"
        ]
      },
      "social": {
        "analise": [
          "Suas amizades são por afinidade de alma e geralmente poucas. Prefere encontros um a um e conversas sinceras a grupos grandes. Você é aquele amigo que lembra de detalhes que ninguém mais notou e que se retira de ambientes onde o afeto parece superficial.",
          "Você prefere conversas verdadeiras e se retira de ambientes onde o afeto parece raso. Um único amigo que entenda o seu mundo vale mais do que um grupo inteiro. Cuidado com a tendência de desaparecer quando está mal: avisar que precisa de espaço evita que o silêncio seja lido como desprezo."
        ],
        "positivos": [
          "Amizades íntimas e verdadeiras",
          "Escuta sensível e sem julgamento",
          "Lealdade discreta e duradoura"
        ],
        "negativos": [
          "Isolamento nos períodos difíceis",
          "Evita conhecer gente nova",
          "Sensibilidade excessiva à desatenção"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide pelo que é coerente com seus valores, mesmo quando é o caminho mais difícil ou economicamente pior. Pode adiar decisões para não ferir ninguém — e, ao adiar, acaba ferindo a si mesmo. Escolhe o que é certo antes do que é conveniente, mesmo quando isso custa oportunidades.",
          "Você decide pelo que não fere os seus valores, e às vezes isso custa oportunidades que você nem tenta. Colocar um prazo na decisão ajuda: tempo infinito aumenta a dúvida em vez de reduzi-la. Aceitar que toda escolha implica alguma perda é o que libera você para escolher."
        ],
        "positivos": [
          "Coerência com os próprios valores",
          "Capacidade de perceber o que importa de verdade",
          "Decisões que respeitam as pessoas"
        ],
        "negativos": [
          "Adiamento e indecisão crônica",
          "Dificuldade em escolher entre duas coisas boas",
          "Tende a se sacrificar demais"
        ]
      },
      "pressao": {
        "analise": [
          "Sob estresse você se isola, dramatiza internamente e perde a capacidade de ação. Acaba acumulando pendências por evitar o desconforto de resolver. Nomear em voz alta, para alguém de confiança, o que está travando é o que mais rápido dissolve o bloqueio.",
          "Sob estresse você se retira, adia e sente que tudo é grande demais. Dividir a tarefa em passos mínimos e fazer o primeiro em dez minutos é o que quebra o bloqueio. E lembrar que ninguém está avaliando você tão duramente quanto você mesma."
        ],
        "positivos": [
          "Sensibilidade para perceber problemas de fundo",
          "Fidelidade aos valores mesmo sob pressão",
          "Criatividade em situações difíceis"
        ],
        "negativos": [
          "Paralisia diante do excesso de tarefas",
          "Isolamento no lugar de apoio",
          "Perfeccionismo que impede a entrega"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Cumpra prazos como forma de respeito a si. Aceite a imperfeição: versão publicada vale mais que obra-prima imaginada. Não confunda um conflito pontual com perda de afeto. E lembre-se de que você não precisa ser compreendido por todos — precisa de poucos lugares onde não precise se traduzir.",
          "Escolha uma coisa pequena por semana e cumpra: a constância ensina mais do que a intensidade. Publicar uma versão imperfeita é melhor do que guardar a obra ideal para sempre. E reserve tempo para o que alimenta você — sem isso, a idealização cobra um preço alto."
        ],
        "positivos": [
          "Autenticidade e busca de coerência",
          "Sensibilidade que se transforma em criação",
          "Capacidade de recomeçar com novas bases"
        ],
        "negativos": [
          "Excesso de autocrítica",
          "Dificuldade em concluir e expor o trabalho",
          "Tende a fugir do conflito a qualquer custo"
        ]
      }
    },
    "carreiras": [
      "Artes e escrita",
      "Psicologia",
      "Design",
      "Educação",
      "ONGs",
      "Comunicação humanizada"
    ],
    "compatibilidade": {
      "altas": [
        "ENFJ",
        "ENTJ"
      ],
      "desafios": [
        "ESTJ",
        "ESTP"
      ]
    }
  },
  "ENFJ": {
    "lema": "Fazer as pessoas crescerem é o meu trabalho — e o meu prazer.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você lidera pelo encanto e pela atenção ao outro: percebe quem está desmotivado antes de qualquer indicador. É excelente em mobilizar, mediar e comunicar. O risco é sobrecarregar-se assumindo as dores e as tarefas da equipe, até não sobrar tempo para o seu próprio trabalho. Você é forte em conduzir pessoas por mudanças e prefere liderar com um discurso que dê sentido ao esforço coletivo.",
          "Você é excelente em conduzir pessoas por mudanças, mas o custo é que a sua agenda acaba refém das necessidades alheias e o seu próprio trabalho fica para a noite. Reservar blocos de tempo para o que só você pode fazer é uma decisão estratégica, não egoísmo. Equipes bem conduzidas por você aprendem a cuidar umas das outras."
        ],
        "positivos": [
          "Capacidade de engajar e desenvolver pessoas",
          "Comunicação clara e inspiradora",
          "Leitura precisa do clima e das necessidades do time"
        ],
        "negativos": [
          "Assume tarefas que não são suas",
          "Dificuldade em dizer não",
          "Deixa o próprio trabalho para depois"
        ]
      },
      "emocional": {
        "analise": [
          "Emocionalmente expressivo e atento, você precisa de harmonia e sofre em ambientes hostis. Tem dificuldade em admitir cansaço e raramente ocupa o lugar de quem precisa de cuidado. Você se orgulha sinceramente do crescimento dos outros e sofre quando alguém que ajudou escolhe um caminho que você não compreende.",
          "Você sente as emoções do grupo como se fossem suas, o que gera conexão e também desgaste. Poucas pessoas percebem quando você está mal, porque você continua cuidando de todos mesmo assim. Nomear o próprio cansaço para alguém de confiança é o que impede que a generosidade vire ressentimento."
        ],
        "positivos": [
          "Generosidade emocional genuína",
          "Capacidade de reconciliar e mediar conflitos",
          "Presença calorosa e acolhedora"
        ],
        "negativos": [
          "Depende de aprovação e de harmonia",
          "Dificuldade em admitir vulnerabilidade",
          "Interpreta crítica como rejeição"
        ]
      },
      "romantico": {
        "analise": [
          "Dedicado, atento aos detalhes e generoso nas demonstrações, você busca uma parceria de crescimento mútuo. Precisa aprender que cuidar não é controlar o caminho do outro, e que o outro pode crescer em um ritmo diferente do seu. As pessoas se sentem vistas perto de você: é isso que oferece — atenção real e presença.",
          "Você constrói o vínculo com atenção, planejamento e cuidado, e faz o outro se sentir especial. O ajuste necessário é não confundir cuidado com controle: o outro pode querer um caminho diferente do que você imaginou. Aceitar a imperfeição do cotidiano é o que sustenta o amor depois do encanto inicial."
        ],
        "positivos": [
          "Dedicação e presença constantes",
          "Capacidade de criar um lar afetivo",
          "Investimento real na felicidade do outro"
        ],
        "negativos": [
          "Expectativa de reciprocidade imediata",
          "Tendência a controlar o caminho do outro",
          "Culpa ao priorizar a si mesma"
        ]
      },
      "social": {
        "analise": [
          "Você conecta pessoas com naturalidade e recebe bem qualquer um. Tem muitas amizades e poucas em que é de fato cuidado — e essa assimetria cansa com o tempo. Você é o ponto de encontro de vários grupos, e precisa de alguém que cuide de você sem que você precise pedir.",
          "Você é o elo que mantém vários grupos conectados, e as pessoas se sentem vistas perto de você. O ponto de atenção é a assimetria: você lembra de todos, mas nem todos lembram de você. Cultivar vínculos em que também receba cuidado é o que evita a sensação de que só doa."
        ],
        "positivos": [
          "Facilidade de conexão e acolhimento",
          "Iniciativa para unir pessoas",
          "Presença confiável nas datas importantes"
        ],
        "negativos": [
          "Muitos amigos, raramente cuidado",
          "Dificuldade em recusar convites",
          "Sente-se responsável pelo bem-estar de todos"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide considerando impacto humano, harmonia e valores compartilhados. Costuma priorizar o bem coletivo, às vezes em detrimento do próprio interesse, e depois se ressente em silêncio. Aprender a se incluir na própria decisão é essencial para não acumular frustração.",
          "Você decide com o grupo em mente e raramente escolhe primeiro por si — o que gera harmonia e acúmulo de frustração silenciosa. Incluir o seu interesse na conta, em voz alta, é um exercício importante. E aceitar que uma decisão pode desagradar alguém sem que isso seja uma falha sua."
        ],
        "positivos": [
          "Considera o impacto humano das escolhas",
          "Busca consenso e alinhamento",
          "Decisões que desenvolvem as pessoas"
        ],
        "negativos": [
          "Prioriza o coletivo em detrimento de si",
          "Adia decisões impopulares",
          "Ressente-se em silêncio quando não é ouvida"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você assume tudo para si, cobra-se pela felicidade alheia e adoece de responsabilidade. O sinal de alerta é a irritação incomum, que indica limites ultrapassados há tempo. Delegar de verdade — e não apenas repassar tarefas que continuará acompanhando — é o que sustenta o seu ritmo.",
          "Sob pressão você assume tudo, se cobra pela felicidade alheia e adoece de responsabilidade. Quando a irritação incomum aparece, os limites já foram ultrapassados há muito tempo. Delegar de verdade, com autonomia real para o outro, é o que preserva a sua energia e desenvolve o time."
        ],
        "positivos": [
          "Mantém a calma e o grupo unido na crise",
          "Capacidade de motivar quando todos desanimaram",
          "Resiliência emocional notável"
        ],
        "negativos": [
          "Sobrecarga por excesso de responsabilidade",
          "Irritabilidade tardia e inesperada",
          "Exaustão silenciosa"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Diga não sem culpa. Deixe que os outros resolvam o que é deles. Aceite que um conflito sincero é mais saudável do que uma harmonia artificial. E lembre-se de que a sua capacidade de inspirar é um dom raro: cuidar de si é o que impede que ela vire exaustão.",
          "Pratique dizer não uma vez por semana, mesmo em coisas pequenas, para construir o músculo. Escolha duas pessoas para cuidar de você e diga isso a elas com clareza. A sua capacidade de inspirar é um dom raro: cuidar de si é o que impede que ela se transforme em exaustão."
        ],
        "positivos": [
          "Disposição genuína para crescer com os outros",
          "Capacidade de pedir feedback e aplicá-lo",
          "Desenvolvimento emocional contínuo"
        ],
        "negativos": [
          "Coloca as necessidades alheias à frente das próprias",
          "Resiste em reconhecer o próprio cansaço",
          "Autocobrança por resultados emocionais"
        ]
      }
    },
    "carreiras": [
      "Liderança de equipes",
      "Educação",
      "Recursos humanos",
      "Treinamento e desenvolvimento",
      "Comunicação",
      "Eventos e causas sociais"
    ],
    "compatibilidade": {
      "altas": [
        "INFP",
        "ISFP"
      ],
      "desafios": [
        "ISTP",
        "INTP"
      ]
    }
  },
  "ENFP": {
    "lema": "Tudo é possível quando há energia e gente boa por perto.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você é criativo, comunicativo e ótimo em inspirar equipes no começo de um projeto. Precisa variar de tarefa e de interlocutor para manter o interesse. Sofre com rotina, burocracia e trabalho solitário e repetitivo — e o seu rendimento cai muito mais pela falta de sentido do que pela dificuldade técnica. É excelente em lançar iniciativas e motivar pessoas, e precisa da estrutura de alguém ao lado para sustentar o que começou.",
          "Você rende quando há variedade, pessoas e propósito, e cai rápido em ambientes repetitivos e solitários. Fazer parceria com alguém mais estruturado compensa a sua inconstância e libera o que você tem de melhor. Escolher poucas frentes também importa: o seu entusiasmo é um recurso finito, não infinito."
        ],
        "positivos": [
          "Criatividade e capacidade de inspirar equipes",
          "Facilidade de comunicação e conexão",
          "Adaptação rápida a cenários novos"
        ],
        "negativos": [
          "Dispersão entre muitas frentes",
          "Baixa tolerância a rotina e burocracia",
          "Perde o interesse na fase de manutenção"
        ]
      },
      "emocional": {
        "analise": [
          "Entusiasmo e vulnerabilidade andam juntos: você sente tudo com intensidade, especialmente a rejeição. Busca conexão autêntica e se magoa com frieza, mesmo quando ela não é intencional. Precisa de rituais de conexão com quem ama para se sentir ancorado — um telefonema, um encontro, uma conversa sem pressa.",
          "Você sente com intensidade e oscila rápido: euforia de manhã, desânimo à tarde. Precisar de conexão não é fraqueza — é como você se regula. Ter alguém com quem falar abertamente e manter rituais que estabilizam o humor faz toda a diferença nos dias cinzentos."
        ],
        "positivos": [
          "Vitalidade e capacidade de contagiar alegria",
          "Autenticidade emocional",
          "Recuperação rápida de decepções"
        ],
        "negativos": [
          "Oscilação de humor acentuada",
          "Sensibilidade extrema à rejeição",
          "Tende a evitar conversas difíceis"
        ]
      },
      "romantico": {
        "analise": [
          "Você se apaixona pela possibilidade tanto quanto pela pessoa e precisa de alguém que acompanhe a espontaneidade sem podar. É caloroso, generoso e criativo nas demonstrações, mas pode se desanimar quando o vínculo entra na fase estável. Oferece brilho e apoio entusiasmado aos sonhos do outro — e precisa da mesma reciprocidade nos seus.",
          "Você oferece parceria, brilho e apoio entusiasmado aos sonhos do outro, e precisa da mesma reciprocidade nos seus. O desafio aparece quando a relação entra na fase estável: a ausência de novidade pode ser lida como perda de interesse. Cultivar projetos a dois é o que mantém a chama com maturidade."
        ],
        "positivos": [
          "Relação viva, criativa e afetuosa",
          "Apoio entusiasmado aos projetos do outro",
          "Capacidade de expressar afeto com clareza"
        ],
        "negativos": [
          "Desânimo na fase estável da relação",
          "Busca estímulo constante",
          "Dificuldade em permanecer no desconforto"
        ]
      },
      "social": {
        "analise": [
          "Você é facilmente querido, mantém redes amplas e mistura pessoas com naturalidade. Amizade é combustível, não opcional — e você se entristece quando o grupo se dispersa. Sua alegria genuína é capaz de levantar uma sala inteira.",
          "Você faz amigos em qualquer contexto e mantém a rede energizada; para você, amizade é necessidade, não lazer. O ponto de atenção é a manutenção: um único encontro significativo mantém o vínculo vivo por muito tempo. Escolher bem as pessoas ajuda a não se cansar de dar tanto."
        ],
        "positivos": [
          "Facilidade de se conectar e incluir pessoas",
          "Energia contagiante em grupos",
          "Lealdade a quem faz parte da sua história"
        ],
        "negativos": [
          "Rede ampla com manutenção irregular",
          "Pode se sobrecarregar socialmente",
          "Dificuldade em ficar sozinho"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide pela intuição sobre pessoas e possibilidades, com forte peso no que parece certo. Pode mudar de rumo quando a novidade se esgota, então convém revisar a decisão antes de abandoná-la. Quando o coração já sabe a resposta, decide rápido; quando precisa escolher entre duas paixões verdadeiras, hesita.",
          "Você decide pelo que parece certo e pelo que abre mais possibilidades — e depois se preocupa com a porta que se fechou. Reconhecer que toda escolha implica renúncia amadurece as suas decisões. Pedir conselho a alguém mais analítico, em vez de decidir por impulso, costuma poupar arrependimentos."
        ],
        "positivos": [
          "Coragem de tentar e de recomeçar",
          "Capacidade de ver possibilidades onde outros veem obstáculos",
          "Decisões alinhadas aos próprios valores"
        ],
        "negativos": [
          "Muda de rumo quando perde o entusiasmo",
          "Dificuldade em renunciar a opções",
          "Impulsividade em decisões emocionais"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você se dispersa, deixa pontas soltas e perde a constância. Oscila entre euforia e desânimo em pouco tempo, o que cansa quem acompanha de perto. Bloquear tempo na agenda e reduzir a lista a três prioridades converte a sua energia em resultado.",
          "Sob pressão você se dispersa, e a lista de tarefas parece uma avalanche. Reduzir a três prioridades e bloquear tempo na agenda converte a energia em resultado. Lembrar que ninguém espera que você dê conta de tudo também ajuda: pedir ajuda é sinal de maturidade, não de fracasso."
        ],
        "positivos": [
          "Capacidade de improvisar e resolver rápido",
          "Energia que contagia em momentos difíceis",
          "Pede apoio quando reconhece o próprio limite"
        ],
        "negativos": [
          "Ansiedade diante de muitas pendências",
          "Deixa pontas soltas",
          "Oscila entre euforia e desânimo"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Use prazos curtos e visíveis. Termine antes de recomeçar. Aceite que o vínculo maduro tem fases mornas — sem que isso signifique perda. E entenda que terminar é um treino, não um dom: poucas coisas, uma de cada vez, até o fim.",
          "Terminar é treino, não dom: escolha poucas coisas e vá até o fim delas, uma de cada vez. Aprender a tolerar a fase morna dos projetos e dos vínculos rende mais do que qualquer novidade. E reservar momentos de silêncio ajuda a distinguir o que é entusiasmo do que é fuga."
        ],
        "positivos": [
          "Abertura constante a aprender e mudar",
          "Capacidade de se reinventar",
          "Autoconhecimento em construção"
        ],
        "negativos": [
          "Falta de constância",
          "Começa muito e conclui pouco",
          "Usa a novidade para escapar do desconforto"
        ]
      }
    },
    "carreiras": [
      "Marketing e conteúdo",
      "Design",
      "Educação",
      "Empreendedorismo criativo",
      "Artes cênicas",
      "Turismo e hospitalidade"
    ],
    "compatibilidade": {
      "altas": [
        "INFJ",
        "INTJ"
      ],
      "desafios": [
        "ISTJ",
        "ISFJ"
      ]
    }
  },
  "ISTJ": {
    "lema": "Fazer bem-feito, uma vez, custa menos do que refazer.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você é confiável ao extremo: o que promete é entregue no prazo e no padrão combinado. Organiza processos, mantém registros e não tolera improviso em assuntos sérios. Prefere estabilidade, regras claras e chefias previsíveis. É a pessoa em quem o time se apoia quando o assunto exige precisão e continuidade — e raramente recebe o crédito que merece por isso.",
          "O seu valor é silencioso: quando você está, ninguém percebe; quando falta, tudo se desorganiza. Assumir visibilidade de vez em quando — apresentar o que fez, explicar o critério — faz a competência ser reconhecida sem que você precise se promover. E aprender a tolerar o que não está sob o seu controle reduz muito o desgaste diário."
        ],
        "positivos": [
          "Confiabilidade absoluta com prazos e padrões",
          "Organização que sustenta a operação",
          "Memória precisa de processos e combinados"
        ],
        "negativos": [
          "Resistência a mudanças e a métodos novos",
          "Rigidez com quem trabalha diferente",
          "Tende a assumir mais do que deveria, calado"
        ]
      },
      "emocional": {
        "analise": [
          "Você sente de forma estável e profunda, mas demonstra pouco. O afeto aparece em atos: aparecer, ajudar, resolver. A dificuldade está em nomear o que sente, não em sentir. As pessoas próximas aprendem a ler o seu cuidado nos gestos, e não nas palavras.",
          "Você demonstra cuidado por presença e utilidade, e essa é uma linguagem de afeto legítima — desde que o outro saiba lê-la. Dizer em palavras o que sente custa, mas tem efeito imediato nas relações. Permita-se também receber cuidado sem precisar retribuir na mesma hora."
        ],
        "positivos": [
          "Estabilidade e previsibilidade afetiva",
          "Cuidado concreto com quem é próximo",
          "Capacidade de manter a calma em crises"
        ],
        "negativos": [
          "Dificuldade em expressar o que sente",
          "Tende a guardar mágoas em silêncio",
          "Raramente pede apoio"
        ]
      },
      "romantico": {
        "analise": [
          "Compromisso é palavra sagrada para você. Busca uma relação estável, leal e com projetos de longo prazo, e demonstra amor pela presença constante. Pode ser rígido com mudanças de última hora e com aquilo que interpreta como falta de seriedade. Em troca, oferece uma fidelidade que atravessa crises e anos.",
          "Você constrói a relação com consistência, e essa é a sua maior força: na crise, você é quem fica. O que precisa de atenção é abrir espaço para o inesperado, porque uma relação viva tem improvisos que não estavam no plano. Pequenas surpresas e conversas sinceras mantêm a união fresca sem ameaçar a estabilidade."
        ],
        "positivos": [
          "Compromisso de longo prazo",
          "Presença constante nos momentos difíceis",
          "Lealdade que sustenta anos de convivência"
        ],
        "negativos": [
          "Rigidez com mudanças de planos",
          "Pouca espontaneidade",
          "Pode parecer distante emocionalmente"
        ]
      },
      "social": {
        "analise": [
          "Você cultiva amizades antigas e prefere encontros marcados e ambientes conhecidos a novidades sociais. As pessoas contam com você para o que é importante, e você valoriza essa confiança mais do que qualquer popularidade. Grupos grandes e imprevisíveis consomem a sua energia.",
          "Suas amizades são poucas e antigas, e você é a pessoa que aparece nas horas importantes. O custo é a rede estreita: novas oportunidades raramente chegam por indicação. Aceitar um convite casual por mês amplia o seu mundo sem comprometer a sua rotina nem a sua energia."
        ],
        "positivos": [
          "Amizades duradouras e confiáveis",
          "Presença prática quando alguém precisa",
          "Sinceridade e palavra que vale"
        ],
        "negativos": [
          "Rede restrita e pouco diversa",
          "Desconforto em ambientes novos",
          "Pode julgar hábitos diferentes dos seus"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide com base no que já funcionou, em dados e em responsabilidade. A força é a previsibilidade: documenta o critério, acompanha o resultado e aprende com o histórico. O risco é descartar uma boa ideia nova apenas por ser nova — e gastar tempo defendendo um método que já venceu.",
          "Você decide com o que já deu certo e documenta o critério, o que torna as suas escolhas previsíveis e auditáveis. O ponto cego é a novidade: uma ideia boa pode ser descartada só por ser nova. Testar em pequena escala antes de recusar mantém a sua solidez sem custar oportunidades."
        ],
        "positivos": [
          "Decisões fundamentadas e consistentes",
          "Aprendizado com o histórico",
          "Responsabilidade sobre as escolhas"
        ],
        "negativos": [
          "Rejeita o novo por princípio",
          "Demora para mudar de opinião",
          "Pode ficar preso a um método que já venceu"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você fica ainda mais rígido e crítico, transformando estresse em cobrança minuciosa. Costuma trabalhar enquanto todos já foram dormir. Precisa de válvulas de escape fora do trabalho para não converter cansaço em rigidez.",
          "O seu estresse aparece como rigidez, cobrança minuciosa e horas extras silenciosas. Você trabalha enquanto todos já foram dormir e chama isso de dedicação. Horários de descanso protegidos e atividades fora do trabalho são o que impede que o cansaço vire irritabilidade."
        ],
        "positivos": [
          "Não abandona a tarefa até concluir",
          "Confiabilidade em prazos críticos",
          "Mantém o padrão de qualidade sob pressão"
        ],
        "negativos": [
          "Rigidez que desgasta a equipe",
          "Não reconhece o próprio limite",
          "Cansaço transformado em crítica"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Experimente antes de julgar. Delegue sem exigir o seu método exato. Comunique o afeto em palavras, não só em atos. E reconheça o esforço dos outros, não apenas os resultados.",
          "Teste uma ideia nova por duas semanas antes de descartá-la. Delegue sem exigir o seu caminho exato: o resultado importa mais do que o método. E comunique o afeto em palavras — quem convive com você merece ouvir o que já percebe nos gestos."
        ],
        "positivos": [
          "Disciplina para construir hábitos",
          "Senso de dever e de compromisso",
          "Capacidade de aprender com o próprio erro"
        ],
        "negativos": [
          "Autocrítica silenciosa",
          "Resistência a pedir ajuda",
          "Dificuldade em celebrar conquistas"
        ]
      }
    },
    "carreiras": [
      "Contabilidade e auditoria",
      "Administração",
      "Engenharia",
      "Logística e supply chain",
      "Direito",
      "Segurança pública"
    ],
    "compatibilidade": {
      "altas": [
        "ESFP",
        "ESTP"
      ],
      "desafios": [
        "ENFP",
        "ENTP"
      ]
    }
  },
  "ISFJ": {
    "lema": "Cuidar dos detalhes é uma forma de cuidar das pessoas.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você sustenta a operação com atenção aos detalhes e memória do que foi combinado. Ajuda sem que peçam e assume tarefas que ninguém quis. Precisa de reconhecimento sincero, e ambientes agressivos ou desorganizados consomem a sua energia rapidamente. É a memória afetiva da equipe: sabe quem estava presente e o que foi prometido.",
          "Você é a memória operacional e emocional do time, e esse trabalho quase nunca aparece nos relatórios. Registrar por escrito o que fez — e mencionar isso nas conversas de avaliação — faz diferença concreta na carreira. E reconhecer o próprio limite antes do esgotamento é o que permite continuar cuidando bem."
        ],
        "positivos": [
          "Atenção aos detalhes que ninguém percebe",
          "Apoio leal e constante à equipe",
          "Confiabilidade em rotinas e processos"
        ],
        "negativos": [
          "Assume tarefas que ninguém quis",
          "Dificuldade em cobrar o que lhe é devido",
          "Sobrecarga silenciosa"
        ]
      },
      "emocional": {
        "analise": [
          "Você é sensível ao tom de voz e às mudanças de humor do grupo. Guarda mágoas em silêncio por muito tempo e tem dificuldade em reivindicar espaço. O seu bem-estar depende de se sentir útil, seguro e lembrado — e a falta disso aparece como um cansaço que não passa com descanso.",
          "Você sente as emoções alheias antes das suas, e essa inversão cansa. Praticar a pergunta \"e eu, como estou?\" uma vez por dia ajuda a recuperar o próprio eixo. Chorar, reclamar e pedir colo não anulam a sua força: apenas a tornam sustentável."
        ],
        "positivos": [
          "Sensibilidade ao estado das pessoas",
          "Capacidade de consolar e acolher",
          "Fidelidade emocional a quem ama"
        ],
        "negativos": [
          "Guarda mágoas em silêncio por muito tempo",
          "Dificuldade em reivindicar espaço",
          "Cansaço que ninguém percebe"
        ]
      },
      "romantico": {
        "analise": [
          "Dedicado, prestativo e atento às necessidades do outro, muitas vezes antes das suas. Precisa de segurança, gentileza e constância. Cuidado com a tendência a confundir amor com serviço: você não precisa merecer afeto, e as pessoas também gostam de cuidar de você.",
          "Você ama servindo, e é preciso atenção para não desaparecer dentro da relação. O outro ama você, não apenas o que você faz por ele. Deixe também ser cuidada: permitir que o outro resolva algo por você é um presente que você dá a ele."
        ],
        "positivos": [
          "Dedicação e atenção às necessidades do outro",
          "Criação de um ambiente seguro e acolhedor",
          "Constância que atravessa dificuldades"
        ],
        "negativos": [
          "Confunde amor com serviço",
          "Silencia as próprias necessidades",
          "Pode se anular para evitar conflito"
        ]
      },
      "social": {
        "analise": [
          "Você é o amigo presente nas datas importantes, mantém grupos pequenos e antigos e prefere o papel de acolhimento ao de destaque. Lembra de detalhes que ninguém mais lembra e faz os outros se sentirem vistos — inclusive quando você mesma não se sente.",
          "Você é a amiga que lembra das datas e percebe quando alguém está mal, e esse cuidado é o que mantém os grupos unidos. O risco é sempre dar e nunca pedir. Escolher uma pessoa para quem você também possa desabafar equilibra a balança."
        ],
        "positivos": [
          "Acolhimento e hospitalidade genuínos",
          "Memória de detalhes e datas importantes",
          "Presença discreta e confiável"
        ],
        "negativos": [
          "Raramente pede ajuda",
          "Sente culpa ao recusar",
          "Acumula ressentimento silencioso"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide considerando o impacto prático sobre as pessoas próximas e aquilo que já deu certo antes. Evita riscos que possam desestabilizar quem depende de você. Em decisões que envolvem apenas você, costuma ser a última da fila.",
          "Você decide pensando nas pessoas envolvidas e no que já funcionou, o que dá segurança a todos. O custo é a última posição da fila: as suas vontades ficam para depois das dos outros. Incluir o próprio desejo na decisão, em voz alta, evita anos de arrependimento educado."
        ],
        "positivos": [
          "Decisões prudentes e ponderadas",
          "Considera o impacto sobre as pessoas",
          "Prioriza segurança e continuidade"
        ],
        "negativos": [
          "Deixa a própria vontade por último",
          "Evita decisões que gerem conflito",
          "Dificuldade em dizer não"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você assume mais do que deveria e adoece sem reclamar. A irritabilidade inesperada é sinal de limites ultrapassados há muito tempo. Quando finalmente diz não, geralmente já passou do ponto de exaustão.",
          "Você absorve o cansaço e segue, até o dia em que adoece ou explode. Os sinais são irritabilidade incomum, insônia e a sensação de estar sempre devendo algo. Pedir ajuda antes do limite é o que evita meses de recuperação."
        ],
        "positivos": [
          "Sustenta o grupo em momentos difíceis",
          "Confiabilidade em crises longas",
          "Mantém o cuidado mesmo sob pressão"
        ],
        "negativos": [
          "Adoece sem reclamar",
          "Explosão inesperada depois de muito acúmulo",
          "Dificuldade em reconhecer o próprio limite"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Peça o que precisa antes de se ressentir. Aceite ajuda quando for oferecida. Entenda que dizer não pontualmente não é abandono. E reserve, todos os dias, um espaço que seja só seu.",
          "Comece dizendo não nas coisas pequenas, para construir o músculo das grandes. Peça o que precisa antes de se ressentir: as pessoas não adivinham. E reserve diariamente um espaço sem função para ninguém, apenas para você."
        ],
        "positivos": [
          "Capacidade de cuidar e de ser cuidada",
          "Aprendizado constante com as relações",
          "Lealdade que sustenta mudanças"
        ],
        "negativos": [
          "Autoexigência excessiva",
          "Raramente coloca a si em primeiro lugar",
          "Dificuldade em receber elogios"
        ]
      }
    },
    "carreiras": [
      "Enfermagem e saúde",
      "Educação",
      "Assistência social",
      "Administração",
      "Recursos humanos",
      "Atendimento ao público"
    ],
    "compatibilidade": {
      "altas": [
        "ESFP",
        "ENFP"
      ],
      "desafios": [
        "ENTP",
        "ENTJ"
      ]
    }
  },
  "ESTJ": {
    "lema": "Plano definido, responsável nomeado, prazo cumprido.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você transforma planos em cronogramas e cobra execução com clareza. É excelente em organizar operações, padronizar processos e destravar o que estava parado. Pode atropelar quem trabalha em outro ritmo — e costuma não perceber o custo disso na relação com a equipe. Ambientes ambíguos, com papéis mal definidos, drenam a sua energia mais do que qualquer volume de trabalho.",
          "Você organiza o que está confuso e assume a responsabilidade que outros evitam, e isso é raro. O que precisa de atenção é o efeito das cobranças sobre quem tem outro ritmo: gente competente se desmotiva com correção pública. Explicar o porquê e reconhecer o esforço mantém o time engajado sem baixar o padrão."
        ],
        "positivos": [
          "Capacidade de organizar e padronizar processos",
          "Decisões rápidas e responsáveis",
          "Estabilidade que dá segurança ao time"
        ],
        "negativos": [
          "Pode atropelar ritmos diferentes do seu",
          "Impaciência com questões emocionais",
          "Risco de microgestão"
        ]
      },
      "emocional": {
        "analise": [
          "Você expressa afeto por proteção e responsabilidade. Tem pouca paciência para longos relatos emocionais, o que pode ser lido como frieza. Precisa aprender que ouvir sem resolver já é uma forma de cuidado — e que ninguém está pedindo que você conserte o que a outra pessoa sente.",
          "Você demonstra afeto garantindo que nada falte, e essa é uma prova de amor concreta. O que falta é o registro verbal: dizer \"eu te amo\", \"tenho orgulho de você\", \"senti sua falta\". Ouvir sem sugerir solução também é cuidado — ninguém quer ser um problema a ser resolvido."
        ],
        "positivos": [
          "Segurança que sustenta a família e o grupo",
          "Lealdade e senso de dever",
          "Capacidade de resolver problemas práticos"
        ],
        "negativos": [
          "Pouca paciência para longos relatos emocionais",
          "Dificuldade em demonstrar carinho em palavras",
          "Pode soar insensível sem ter intenção"
        ]
      },
      "romantico": {
        "analise": [
          "Leal, protetor e comprometido com a estrutura da vida a dois. Demonstra amor resolvendo problemas e provendo segurança, e mantém a rotina funcionando quando tudo ao redor desmorona. O desafio é não transformar a relação em uma gestão de tarefas, com metas e cobranças.",
          "Você é a pessoa com quem se pode contar em qualquer emergência, e isso é um alicerce e tanto. O ajuste é não transformar a relação em gestão: nem tudo precisa de prazo, meta ou correção. Leveza, imprevisto e elogio gratuito mantêm o vínculo vivo além da logística."
        ],
        "positivos": [
          "Compromisso e proteção constantes",
          "Organização da vida a dois",
          "Presença nos momentos decisivos"
        ],
        "negativos": [
          "Tendência a gerenciar a relação",
          "Rigidez com imprevistos",
          "Dificuldade em demonstrar vulnerabilidade"
        ]
      },
      "social": {
        "analise": [
          "Você é ativo na comunidade, gosta de grupos organizados e de assumir responsabilidades. Suas amizades se constroem em torno de atividades e projetos comuns, mais do que de conversas longas sobre sentimentos. As pessoas confiam na sua palavra, mesmo quando discordam do seu tom.",
          "Você é quem organiza, assume responsabilidades e faz o grupo acontecer — o que garante convites e confiança. O cuidado é abrir espaço para quem apenas quer conversar sem objetivo. Amizade também vive de conversa solta e de escuta paciente."
        ],
        "positivos": [
          "Iniciativa para reunir e organizar",
          "Confiabilidade em compromissos",
          "Presença ativa na comunidade"
        ],
        "negativos": [
          "Impaciência com conversa informal",
          "Tende a dominar a agenda do grupo",
          "Dificuldade em aceitar outra forma de organizar"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide rápido, com critérios objetivos e senso de urgência. Não aprecia deliberações longas e assume a responsabilidade pela escolha — inclusive quando ela dá errado. A eficiência é o seu critério padrão, e é bom lembrar que nem sempre a decisão mais eficiente é a mais humana.",
          "Você decide rápido, com critérios claros, e assume a responsabilidade pelo resultado — uma combinação rara. O ponto cego é o fator humano: uma decisão correta pode ser mal recebida se ninguém foi ouvido antes. Escutar cinco minutos quem executa evita semanas de resistência."
        ],
        "positivos": [
          "Decisões rápidas e bem fundamentadas",
          "Assume as consequências das escolhas",
          "Foco em resultado e eficiência"
        ],
        "negativos": [
          "Pode ignorar o impacto humano",
          "Dificuldade em voltar atrás",
          "Confunde discordância com indisciplina"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você fica controlador, crítico e impaciente, querendo que todos acelerem no mesmo ritmo. Perde a diplomacia justamente quando mais precisaria dela. Reconhecer o próprio cansaço antes de cobrar o dos outros é o seu maior desafio.",
          "Sob pressão você acelera, cobra e perde a diplomacia — justamente quando ela seria mais útil. O sinal de alerta é falar mais alto e repetir ordens. Uma pausa de dez minutos e um pedido reformulado resolvem mais do que insistir com mais força."
        ],
        "positivos": [
          "Firmeza e clareza em crises",
          "Capacidade de organizar o caos",
          "Não se abala com cobrança externa"
        ],
        "negativos": [
          "Tom ríspido com quem está perto",
          "Excesso de controle sobre o detalhe",
          "Cansaço tratado como fraqueza"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Ouça até o fim antes de responder. Pergunte do que a pessoa precisa em vez de oferecer a solução. Aceite que existem caminhos eficientes que não são os seus. E elogie em público com a mesma frequência com que corrige.",
          "Pratique escutar até o fim sem corrigir, uma vez por conversa. Pergunte o que a pessoa precisa antes de oferecer a solução. E elogie em público com a mesma frequência com que corrige: esse ajuste simples muda a sua reputação e o clima de qualquer equipe."
        ],
        "positivos": [
          "Disciplina e senso de propósito",
          "Capacidade de mudar de opinião quando se convence",
          "Clareza sobre o que quer"
        ],
        "negativos": [
          "Autossuficiência que isola",
          "Dificuldade em reconhecer o próprio erro",
          "Autocrítica traduzida em irritação"
        ]
      }
    },
    "carreiras": [
      "Gestão de operações",
      "Finanças",
      "Vendas",
      "Logística",
      "Administração pública",
      "Engenharia de produção"
    ],
    "compatibilidade": {
      "altas": [
        "ISFP",
        "ISTP"
      ],
      "desafios": [
        "INFP",
        "ENFP"
      ]
    }
  },
  "ESFJ": {
    "lema": "Estar junto, cuidar junto, celebrar junto.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você cria um ambiente onde as pessoas querem ficar e organiza o que precisa ser organizado. É forte em atendimento, mediação e processos que envolvem gente, e percebe o clima do grupo antes de qualquer indicador formal. Pode se sobrecarregar com a moral da equipe e adoecer com conflitos que não são seus.",
          "Você é quem faz o ambiente humano funcionar: percebe o desânimo antes do indicador, media conflitos, organiza celebrações. O custo é adoecer pelas tensões que não são suas. Distinguir o que é da equipe e o que é seu protege a sua energia e mantém a generosidade sustentável."
        ],
        "positivos": [
          "Criação de ambientes acolhedores e produtivos",
          "Mediação de conflitos com habilidade",
          "Credibilidade junto às pessoas"
        ],
        "negativos": [
          "Sobrecarga com problemas alheios",
          "Dificuldade em dar feedback negativo",
          "Precisa de aprovação para se sentir segura"
        ]
      },
      "emocional": {
        "analise": [
          "Você precisa de pertencimento e de aprovação, e isso não é fraqueza: é a forma como você se orienta no mundo. Sente as tensões do grupo como se fossem suas e custa a tolerar a ideia de desagradar alguém. Aprender a receber uma crítica sem se desmontar é o seu principal trabalho interno.",
          "Você se orienta pelo pertencimento, e isso significa que uma crítica pode abalar mais do que deveria. Separar \"fizeram uma crítica ao meu trabalho\" de \"não gostam de mim\" é o exercício central. Pedir feedback direto, em vez de imaginar o que pensam, reduz muito a ansiedade."
        ],
        "positivos": [
          "Alegria contagiante e sensibilidade ao outro",
          "Capacidade de criar pertencimento",
          "Apoio emocional generoso"
        ],
        "negativos": [
          "Sensibilidade excessiva a críticas",
          "Ansiedade pela opinião alheia",
          "Tende a evitar conflitos necessários"
        ]
      },
      "romantico": {
        "analise": [
          "Afetuoso, atento e expressivo, você busca parceria estável, com rituais e demonstrações claras de carinho. Dedica-se a fazer o outro feliz e lembra de cada data importante. Aprende, com o tempo, que ser amado não depende de ser útil o tempo todo.",
          "Você cria rituais, lembra datas e faz o outro se sentir querido — isso é um dom. O risco é depositar no vínculo a sua fonte principal de validação, o que gera cobrança silenciosa. Cultivar vida própria fora da relação faz bem aos dois e diminui a dependência afetiva."
        ],
        "positivos": [
          "Afeto expressivo e atenção aos detalhes",
          "Rituais que criam intimidade",
          "Dedicação à felicidade do outro"
        ],
        "negativos": [
          "Necessidade de validação constante",
          "Dificuldade em tolerar o desagrado do outro",
          "Tende a adiar o próprio desejo"
        ]
      },
      "social": {
        "analise": [
          "Você é o núcleo agregador: lembra datas, organiza encontros e mantém os vínculos vivos. Gosta de ambientes acolhedores e bem cuidados, e é a pessoa que faz os outros se sentirem incluídos. Em troca, precisa aprender a pedir companhia quando é você quem não está bem.",
          "Você é quem mantém os grupos vivos, e a sua energia alimenta muita gente. O que precisa de cuidado é o equilíbrio: você lembra de todos, mas se sente só quando precisa de alguém. Escolher quem pode cuidar de você é tão importante quanto cuidar de todos."
        ],
        "positivos": [
          "Sociabilidade acolhedora e inclusiva",
          "Memória de datas e atenção aos detalhes",
          "Capacidade de unir pessoas"
        ],
        "negativos": [
          "Depende de estar no centro das relações",
          "Dificuldade em recusar pedidos",
          "Sente-se mal ao ficar de fora"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide considerando o efeito nas relações e o que é socialmente aceito. Prefere consenso a embate, mesmo quando o embate traria uma solução mais rápida. O risco é adiar decisões importantes para não desagradar ninguém — e acabar escolhendo o que os outros queriam, não o que você precisava.",
          "Você decide pensando no efeito sobre as pessoas e no que é socialmente aceito, o que traz harmonia. O risco é adiar decisões importantes para não desagradar e acabar escolhendo o que os outros queriam. Incluir a própria vontade na conta, de forma explícita, muda o resultado."
        ],
        "positivos": [
          "Decisões que consideram as pessoas",
          "Busca de harmonia e consenso",
          "Cumprimento dos compromissos assumidos"
        ],
        "negativos": [
          "Adia decisões impopulares",
          "Dificuldade em dizer não",
          "Pode se anular para evitar desagrado"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você se magoa com facilidade, fica ansioso e aumenta a necessidade de controlar a opinião dos outros. Tende a interpretar desatenção alheia como rejeição. Nesses momentos, reduzir a exposição social e recuperar o próprio eixo ajuda mais do que insistir.",
          "Sob pressão você se magoa com facilidade, aumenta a necessidade de controle sobre o que os outros acham e interpreta desatenção como rejeição. Reduzir a exposição social, dormir bem e conversar com alguém de confiança devolvem o eixo mais rápido do que insistir em agradar."
        ],
        "positivos": [
          "Sustenta o clima do grupo em momentos tensos",
          "Capacidade de mobilizar apoio",
          "Resiliência afetiva"
        ],
        "negativos": [
          "Ansiedade e mágoa sob pressão",
          "Necessidade crescente de aprovação",
          "Cansaço por excesso de exposição"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Suporte críticas pontuais sem generalizar. Reserve tempo para o que você quer, não só para o que esperam de você. Entenda que agradar todos é impossível — e desnecessário. E pratique pedir ajuda, em vez de apenas oferecê-la.",
          "Pratique receber crítica sem generalizar: pergunte o que pode melhorar em vez de se defender. Reserve um compromisso semanal que seja só seu. Aprenda a pedir ajuda explicitamente — as pessoas ao seu redor adorariam retribuir o que você faz por elas."
        ],
        "positivos": [
          "Disposição para melhorar as relações",
          "Capacidade de pedir e dar apoio",
          "Aprendizado com o retorno das pessoas"
        ],
        "negativos": [
          "Autocrítica por não agradar",
          "Dificuldade em impor limites",
          "Tende a acumular mágoas silenciosas"
        ]
      }
    },
    "carreiras": [
      "Educação",
      "Saúde",
      "Eventos",
      "Recursos humanos",
      "Hospitalidade",
      "Vendas e atendimento"
    ],
    "compatibilidade": {
      "altas": [
        "ISFP",
        "INFP"
      ],
      "desafios": [
        "INTP",
        "INTJ"
      ]
    }
  },
  "ISTP": {
    "lema": "Se quebrou, eu abro e descubro como funciona.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você aprende com as mãos e resolve o problema concreto à sua frente. É ótimo em situações de crise e em diagnóstico técnico, quando os outros travam. Não tolera excesso de reuniões, burocracia ou teoria sem aplicação imediata. Em ambientes que mudam rápido, é você quem mantém a calma e encontra o caminho mais curto para resolver.",
          "O seu talento aparece quando algo quebra e ninguém sabe por onde começar: é aí que você se destaca. O que limita a carreira é a baixa paciência com reuniões, relatórios e política — habilidades chatas que abrem portas. Documentar o que você resolveu e explicar o raciocínio em poucas linhas faz a sua competência circular."
        ],
        "positivos": [
          "Resolução prática de problemas reais",
          "Calma e eficácia em crises",
          "Independência e autossuficiência técnica"
        ],
        "negativos": [
          "Aversão a burocracia e a documentação",
          "Comunicação econômica demais",
          "Desinteresse por planejamento de longo prazo"
        ]
      },
      "emocional": {
        "analise": [
          "Reservado e pragmático na emoção: você sente, mas raramente verbaliza. Prefere demonstrar cuidado resolvendo algo. Precisa de espaço e detesta ser pressionado a falar sobre sentimentos antes de estar pronto. Quando confia, se abre em poucas palavras — e elas costumam ser precisas.",
          "Você sente de forma mais estável do que aparenta, apenas não vê utilidade em falar sobre isso. Quando algo incomoda, o padrão é aguentar — até virar distanciamento. Uma frase simples, como \"isso me incomodou\", resolve mais do que qualquer análise longa e evita meses de afastamento silencioso."
        ],
        "positivos": [
          "Estabilidade em situações tensas",
          "Ausência de drama e de jogos emocionais",
          "Capacidade de agir quando os outros travam"
        ],
        "negativos": [
          "Dificuldade em nomear sentimentos",
          "Repressão até o distanciamento súbito",
          "Pode parecer indiferente a quem ama"
        ]
      },
      "romantico": {
        "analise": [
          "Você é um parceiro tranquilo, leal e pouco dramático, que demonstra interesse em ações e não em declarações. Precisa de autonomia na relação e recua diante de cobrança constante ou controle. Liberdade e lealdade não são opostos para você: as duas convivem bem quando há respeito pelo espaço do outro.",
          "Você demonstra amor fazendo: consertando, resolvendo, ensinando algo. O que o outro precisa ouvir — e não apenas ver — são as palavras que confirmam o vínculo. Manter a liberdade e a lealdade é possível, mas só quando existe conversa sobre o que cada um precisa."
        ],
        "positivos": [
          "Parceria tranquila e sem drama",
          "Lealdade prática no dia a dia",
          "Respeito pelo espaço do outro"
        ],
        "negativos": [
          "Recua diante de cobrança emocional",
          "Pouca verbalização do afeto",
          "Dificuldade em falar sobre o futuro"
        ]
      },
      "social": {
        "analise": [
          "Suas amizades se baseiam em atividades compartilhadas: esporte, oficina, jogos, trabalho. Conversa fiada entedia rápido, e você prefere fazer algo junto a ficar apenas falando. Poucas pessoas sabem de fato o que se passa com você — e para essas você é surpreendentemente presente.",
          "Suas amizades se formam em torno de atividades, e você é excelente em fazer junto: consertar, jogar, treinar. Conversa longa sem objetivo cansa. E, quando você desaparece por um tempo, costuma ser apenas absorção em um interesse novo: avisar que está bem evita interpretações erradas."
        ],
        "positivos": [
          "Convivência leve e prática",
          "Lealdade a quem compartilha atividades",
          "Presença útil em momentos difíceis"
        ],
        "negativos": [
          "Pouca iniciativa para contato social",
          "Entedia-se com conversas sem objetivo",
          "Desaparece sem avisar"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide com informação prática e no momento em que a ação é possível. Adapta-se ao imprevisto melhor do que quase todos e não se prende a planos que deixaram de fazer sentido. O risco é decidir por impulso quando o assunto pedia uma análise mais longa.",
          "Você decide com o que está na mesa e age rápido, o que funciona muito bem em situações operacionais. Em decisões com consequências distantes — contratos, finanças, relações — vale criar a regra de esperar vinte e quatro horas. Esse tempo curto de reflexão costuma separar impulso de escolha."
        ],
        "positivos": [
          "Agilidade para agir e ajustar",
          "Leitura direta do que é prático",
          "Adaptação a imprevistos"
        ],
        "negativos": [
          "Impulsividade em decisões grandes",
          "Não considera cenários futuros",
          "Cansa-se de decisões que exigem análise longa"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você se isola e age por conta própria, podendo parecer indiferente. Reprime o desconforto até que ele vire distanciamento súbito. Avisar o que está sentindo, mesmo em uma frase, evita a maior parte dos conflitos que você enfrenta.",
          "Sob pressão você se isola e resolve sozinho, e às vezes interpreta ajuda como interferência. O sinal de alerta é o silêncio prolongado e a frieza incomum. Uma pausa com movimento — treino, caminhada, tarefa manual — costuma devolver a clareza antes de qualquer conversa."
        ],
        "positivos": [
          "Sangue-frio que contagia o grupo",
          "Capacidade de resolver com o que existe",
          "Foco no problema, não no drama"
        ],
        "negativos": [
          "Isolamento e autossuficiência excessiva",
          "Repressão até o limite",
          "Rigidez quando pressionado a falar"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Avise o que está sentindo: as pessoas não leem o que você não diz. Planeje um pouco mais à frente, mesmo sem gostar. Não confunda liberdade com fuga de compromisso. E nomeie o que você valoriza, em vez de esperar que percebam.",
          "Comunique o que sente em frases curtas e diretas: você não precisa de discurso, apenas de sinal. Planeje um pouco mais à frente, mesmo sem gostar, para não perder oportunidades. E lembre-se de que um compromisso assumido com clareza preserva a sua liberdade melhor do que qualquer fuga."
        ],
        "positivos": [
          "Aprendizado prático rápido",
          "Autonomia para se desenvolver sozinho",
          "Coragem em situações de risco"
        ],
        "negativos": [
          "Evita conversas emocionais necessárias",
          "Adia o planejamento de longo prazo",
          "Confunde liberdade com falta de compromisso"
        ]
      }
    },
    "carreiras": [
      "Engenharia",
      "Mecânica e manutenção",
      "Tecnologia e infraestrutura",
      "Esportes",
      "Segurança",
      "Operações técnicas"
    ],
    "compatibilidade": {
      "altas": [
        "ESFJ",
        "ESTJ"
      ],
      "desafios": [
        "ENFJ",
        "INFJ"
      ]
    }
  },
  "ISFP": {
    "lema": "Viver com os sentidos e com o coração, no meu ritmo.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você faz com cuidado e estética, valoriza autonomia e boa convivência, e evita ambientes competitivos e barulhentos. Produz melhor com liberdade criativa e prazos humanos — e, quando se identifica com o que faz, entrega uma qualidade que ninguém consegue replicar. Críticas duras sobre o seu trabalho afetam você muito mais do que demonstra.",
          "Você entrega qualidade estética e cuidado por onde passa, e trabalha muito melhor com liberdade e prazos humanos. O que precisa de atenção é a visibilidade: o seu trabalho fala por si, mas quem decide nem sempre está olhando. Mostrar o que fez, sem falsa modéstia, faz parte de sustentar a carreira que você quer."
        ],
        "positivos": [
          "Cuidado estético e atenção ao detalhe",
          "Autonomia na execução",
          "Qualidade acima da média quando se identifica com o que faz"
        ],
        "negativos": [
          "Evita negociação e exposição",
          "Sofre com crítica dura ao trabalho",
          "Dificuldade com prazos rígidos"
        ]
      },
      "emocional": {
        "analise": [
          "Sensível e reservado, você sente profundamente e guarda para si. Evita conflito a quase qualquer custo e absorve o clima do ambiente sem perceber. Precisa de momentos de silêncio e de beleza para se recompor — e costuma subestimar o quanto precisa disso.",
          "Você sente profundamente e guarda quase tudo, o que preserva a sua paz e também adia conflitos necessários. O que não é dito costuma virar cansaço, silêncio ou explosão tardia. Nomear um incômodo por vez, no momento em que ele aparece, protege a relação e a sua energia."
        ],
        "positivos": [
          "Sensibilidade e empatia genuínas",
          "Serenidade que acalma ambientes",
          "Capacidade de apreciar o presente"
        ],
        "negativos": [
          "Guarda o que incomoda por tempo demais",
          "Evita conflitos a qualquer custo",
          "Explosões inesperadas após muito acúmulo"
        ]
      },
      "romantico": {
        "analise": [
          "Carinhoso, gentil e atento aos detalhes, você ama no presente, no toque e nos gestos simples. Precisa de um par gentil e paciente, que não transforme a relação em uma sequência de cobranças. Quando se sente respeitado no seu ritmo, é uma das presenças mais leais e calorosas que existem.",
          "Você ama com presença, gestos e cuidado com o cotidiano, e faz o outro se sentir bem-vindo. O que falta às vezes é a palavra: dizer o que sente, o que quer, o que incomodou. Relações com você são ternas, e ficam mais fortes quando existe conversa franca sobre o futuro."
        ],
        "positivos": [
          "Ternura e atenção aos detalhes",
          "Presença no aqui e agora",
          "Lealdade discreta e calorosa"
        ],
        "negativos": [
          "Dificuldade em falar sobre o futuro",
          "Evita conversas difíceis",
          "Tende a aceitar menos do que merece"
        ]
      },
      "social": {
        "analise": [
          "Discreto, você prefere encontros pequenos e pessoas de confiança. Não gosta de exposição nem de multidões, mas é intensamente presente para quem está dentro do círculo. Raramente inicia o contato; porém nunca esquece quem foi gentil com você.",
          "Você é seletivo e prefere poucas pessoas de confiança, e nesse círculo é intensamente presente. Raramente inicia contato, o que faz com que alguns vínculos se percam por puro silêncio. Uma mensagem simples de vez em quando mantém vivo o que você valoriza."
        ],
        "positivos": [
          "Presença calorosa com quem é próximo",
          "Capacidade de aceitar o outro como ele é",
          "Discrição e confiabilidade"
        ],
        "negativos": [
          "Raramente toma a iniciativa do contato",
          "Desconforto com exposição e multidões",
          "Perde vínculos por inércia"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide pelo que parece certo e pelo que preserva a paz, mais do que por argumentos. Leva em conta os sentimentos envolvidos e a própria sensação de integridade. O risco é evitar decisões necessárias por medo de desagradar alguém — e depois ter que decidir sob pressão, quando já é tarde.",
          "Você decide pelo que parece certo e preserva a paz, o que funciona bem no cotidiano. O risco é adiar decisões importantes por medo de desagradar, até que elas se imponham sozinhas. Perguntar-se \"o que eu quero, fora o que os outros esperam?\" antes de decidir muda o resultado."
        ],
        "positivos": [
          "Decisões alinhadas ao próprio valor",
          "Sensibilidade ao contexto humano",
          "Capacidade de se adaptar ao que surge"
        ],
        "negativos": [
          "Evita decisões necessárias",
          "Dificuldade em impor limites",
          "Decide tarde, pressionado pelas circunstâncias"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você se cala, se retira e pode explodir de forma inesperada depois de acumular muito. Precisa de tempo e de espaço para se reorganizar antes de conversar. Avisar que precisa de um momento evita que o silêncio seja interpretado como desprezo.",
          "Sob pressão você se cala e se retira, e o corpo costuma avisar antes: tensão, insônia, desânimo. Precisar de um tempo não é fuga, desde que você avise. Dizer \"preciso de um dia para pensar e amanhã conversamos\" preserva você e a relação."
        ],
        "positivos": [
          "Serenidade aparente em momentos difíceis",
          "Capacidade de se recompor sozinho",
          "Mantém a gentileza sob tensão"
        ],
        "negativos": [
          "Recolhimento excessivo",
          "Somatização do estresse",
          "Explosão tardia e desproporcional"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Diga o que incomoda no momento, não meses depois. Estabeleça metas pequenas e visíveis. Aceite que um conflito pontual protege a relação — não a destrói. E compartilhe o que você cria, mesmo sem se sentir pronto.",
          "Diga o que incomoda no momento: um incômodo dito cedo não vira mágoa. Estabeleça metas pequenas e visíveis, que caibam no seu ritmo. E compartilhe o que você cria, mesmo antes de se sentir pronto — o mundo perde muito com quem nunca mostra o próprio trabalho."
        ],
        "positivos": [
          "Sensibilidade que se transforma em criação",
          "Capacidade de viver com autenticidade",
          "Abertura ao belo e ao simples"
        ],
        "negativos": [
          "Evita conflito e conversa necessária",
          "Insegurança diante de crítica",
          "Dificuldade em se colocar em primeiro lugar"
        ]
      }
    },
    "carreiras": [
      "Design",
      "Artes visuais",
      "Moda",
      "Fotografia",
      "Saúde e terapias corporais",
      "Gastronomia"
    ],
    "compatibilidade": {
      "altas": [
        "ENFJ",
        "ESFJ"
      ],
      "desafios": [
        "ENTJ",
        "ESTJ"
      ]
    }
  },
  "ESTP": {
    "lema": "Melhor agir e ajustar do que esperar para ter certeza.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você age rápido, lê o ambiente e negocia com naturalidade. É excelente em vendas, em crises e na hora de aproveitar uma oportunidade que os outros ainda estão analisando. Sofre em funções teóricas, longe da ação, e pode se entediar em rotinas estáveis demais. Ambientes com regras excessivas e pouca autonomia apagam o seu maior talento: a capacidade de reagir.",
          "Você é a pessoa que resolve na hora, e por isso costuma ser valorizado cedo em funções de linha de frente. O limite aparece quando o cargo exige paciência com processos longos e planejamento. Fazer parceria com alguém mais metódico — e registrar acordos por escrito — protege você de erros que custam caro."
        ],
        "positivos": [
          "Ação rápida e decisiva",
          "Facilidade em negociar e persuadir",
          "Excelente desempenho em crises e em vendas"
        ],
        "negativos": [
          "Impaciência com processos longos",
          "Pouca atenção a detalhes e registros",
          "Cansaço rápido em rotinas estáveis"
        ]
      },
      "emocional": {
        "analise": [
          "Você vive no presente e prefere resolver a sentir. Emoções difíceis são tratadas com movimento e novas experiências — o que funciona até o dia em que não funciona mais. Quando algo realmente dói, tende a aumentar o ritmo em vez de parar; permitir-se sentir devagar é um aprendizado, não uma fraqueza.",
          "Você prefere agir a sentir, e o desconforto emocional costuma ser tratado com novidade e movimento. Quando algo dói de verdade, você acelera em vez de parar. Permitir-se sentir devagar, com alguém de confiança, evita que o acumulado vire explosão."
        ],
        "positivos": [
          "Otimismo e capacidade de se reerguer rápido",
          "Coragem para enfrentar o que outros evitam",
          "Presença que anima quem está por perto"
        ],
        "negativos": [
          "Foge do desconforto emocional",
          "Pouca paciência com conversas profundas",
          "Pode minimizar problemas reais"
        ]
      },
      "romantico": {
        "analise": [
          "Intenso, divertido e sedutor, você traz novidade e adrenalina para a relação e é ótima companhia em qualquer programa. Precisa de alguém que goste de vida real, movimento e ação. Aprende, com o tempo, que permanecer também é uma aventura — e que a intimidade construída compensa a novidade perdida.",
          "Você traz novidade, humor e adrenalina, e é ótima companhia para viver a vida de verdade. O ajuste é a constância: o outro precisa sentir que você está ali também nos dias comuns. Planejar algo apenas pelo prazer de estar junto, sem novidade envolvida, fortalece o vínculo."
        ],
        "positivos": [
          "Relação intensa e divertida",
          "Capacidade de resolver problemas práticos",
          "Presença marcante e magnetizante"
        ],
        "negativos": [
          "Desinteresse quando a novidade passa",
          "Pouca paciência com fases difíceis",
          "Dificuldade em falar de sentimentos"
        ]
      },
      "social": {
        "analise": [
          "Sociável e direto, você faz amizade rápido em qualquer fila e mantém contatos em todos os círculos. Prefere grupos ativos: esporte, jogos, noite, viagem. A convivência é leve enquanto houver algo acontecendo — e você é o primeiro a puxar o grupo para a próxima experiência.",
          "Você faz amizade em qualquer lugar e é o primeiro a chamar o grupo para a próxima experiência. A convivência é leve e contagiante. O cuidado é perceber que alguns amigos precisam também de conversa e de escuta, e não apenas de um bom programa."
        ],
        "positivos": [
          "Facilidade de fazer e manter amigos",
          "Energia que movimenta o grupo",
          "Coragem de propor o que ninguém propõe"
        ],
        "negativos": [
          "Prefere atividade a conversa profunda",
          "Pouca constância nos assuntos sérios",
          "Pode ser impulsivo em grupo"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide em movimento, com base no que está acontecendo agora e no resultado imediato. Assume riscos com naturalidade e aprende mais tentando do que planejando. Pode subestimar consequências distantes e descobrir, tarde, que algumas decisões não se desfazem.",
          "Você decide no calor da ação e aprende mais tentando do que planejando — uma habilidade valiosa em contextos rápidos. O risco está nas decisões que não se desfazem: contratos, dívidas, compromissos. Dormir uma noite antes de assinar algo grande economiza anos de arrependimento."
        ],
        "positivos": [
          "Decisões rápidas e práticas",
          "Coragem de assumir riscos",
          "Boa leitura do momento e das pessoas"
        ],
        "negativos": [
          "Impulsividade em decisões irreversíveis",
          "Subestima consequências futuras",
          "Dificuldade em pensar no médio prazo"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você fica impulsivo e reativo, quebrando regras que não deveria. O tédio é o seu maior gatilho de decisões ruins — mais do que qualquer conflito. Criar pausas obrigatórias antes de decisões importantes é o que protege o seu potencial.",
          "Sob pressão você acelera e reage, e às vezes quebra regras que não deveria. O tédio é o gatilho mais perigoso, mais do que qualquer conflito. Criar pausas obrigatórias antes de decidir é o que protege o seu potencial de si mesmo."
        ],
        "positivos": [
          "Sangue-frio e eficiência em emergências",
          "Capacidade de decidir sob pressão",
          "Não se abala com imprevistos"
        ],
        "negativos": [
          "Reatividade e quebra de regras",
          "Tédio como gatilho de decisões ruins",
          "Pouca tolerância à lentidão alheia"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Crie um passo lento obrigatório antes de decisões grandes. Pense nas consequências de seis meses. Treine ouvir até o fim sem interromper. E cuide do corpo e do sono: você funciona no limite e às vezes confunde isso com saúde.",
          "Adote um passo lento obrigatório antes de decisões grandes e pense nas consequências de seis meses. Treine ouvir até o fim sem interromper e cuidar do corpo e do sono. Você trabalha bem no limite, mas não é obrigado a viver nele."
        ],
        "positivos": [
          "Capacidade de aprender fazendo",
          "Coragem e resiliência",
          "Adaptação rápida a qualquer cenário"
        ],
        "negativos": [
          "Age antes de avaliar",
          "Adia o que exige análise longa",
          "Confunde intensidade com bem-estar"
        ]
      }
    },
    "carreiras": [
      "Vendas e negociação",
      "Empreendedorismo",
      "Esportes",
      "Mercado financeiro",
      "Segurança e emergências",
      "Vendas técnicas"
    ],
    "compatibilidade": {
      "altas": [
        "ISFJ",
        "ISTJ"
      ],
      "desafios": [
        "INFJ",
        "INFP"
      ]
    }
  },
  "ESFP": {
    "lema": "A vida é agora, e vale a pena ser vivida em boa companhia.",
    "dimensoes": {
      "trabalho": {
        "analise": [
          "Você traz energia, contato humano e praticidade, com ótimo desempenho em atendimento, eventos e funções com público. Sofre com tarefas solitárias, longas e abstratas. Precisa de variedade e de resultado visível para manter o interesse. Onde há gente e movimento, você rende o dobro do que renderia em uma sala fechada analisando planilhas.",
          "Você é excelente com pessoas e transforma qualquer atendimento em uma experiência agradável, e esse talento tem valor real de mercado. O que limita o crescimento é a impaciência com tarefas solitárias e o desinteresse por planejamento. Cumprir pequenos compromissos chatos protege a sua reputação."
        ],
        "positivos": [
          "Excelente trato com público e clientes",
          "Energia que melhora o clima do time",
          "Praticidade e rapidez na execução"
        ],
        "negativos": [
          "Dificuldade com tarefas longas e abstratas",
          "Distração fácil",
          "Baixa tolerância à rotina"
        ]
      },
      "emocional": {
        "analise": [
          "Aberto e expressivo, você sente no momento e se recupera depressa. Evita conversas profundas sobre dor e pode minimizar o próprio sofrimento para não pesar o ambiente. Por isso, as pessoas ao redor nem sempre percebem quando você está mal — e você também demora a admitir que precisa de cuidado.",
          "Você sente no momento e se recupera depressa, o que é uma grande vantagem — mas faz com que evite conversas sobre dor. Sentimentos difíceis, quando não nomeados, reaparecem mais tarde. Falar abertamente com alguém de confiança antes que virem cansaço mantém a sua luminosidade sustentável."
        ],
        "positivos": [
          "Alegria contagiante e recuperação rápida",
          "Capacidade de viver o presente",
          "Generosidade emocional"
        ],
        "negativos": [
          "Evita conversas sobre sofrimento",
          "Pode minimizar o que sente",
          "Sensibilidade a críticas e rejeição"
        ]
      },
      "romantico": {
        "analise": [
          "Caloroso, generoso e presente, você transforma o cotidiano em experiência e faz o outro se sentir especial. Precisa de leveza, reciprocidade e atenção, e retribui com carinho visível e constante. O desafio é sustentar a relação fora do clima de festa, quando a convivência exige conversas difíceis.",
          "Você transforma o cotidiano em experiência e faz o outro se sentir especial, e isso mantém a relação aquecida. O desafio aparece quando as conversas difíceis se tornam necessárias: evitá-las faz o problema crescer. Reservar um momento para falar sério, com carinho, sustenta o vínculo fora do clima de festa."
        ],
        "positivos": [
          "Carinho visível e constante",
          "Capacidade de criar momentos memoráveis",
          "Generosidade e entrega no presente"
        ],
        "negativos": [
          "Dificuldade em conduzir conversas difíceis",
          "Foge do desconforto com distração",
          "Busca validação constante"
        ]
      },
      "social": {
        "analise": [
          "Você anima o grupo, convida, conecta e mantém todos por perto. Solidão está entre os seus maiores desconfortos, e por isso às vezes aceita companhias que não fazem bem. Aprender a tolerar o próprio silêncio é o que permite escolher melhor com quem estar.",
          "Você é quem convida, anima e mantém o grupo junto, e por isso raramente fica só. O ponto de atenção é a qualidade dos vínculos: alguns ficam por causa da festa, não de você. Silêncio e solitude de vez em quando ajudam a escolher melhor com quem estar."
        ],
        "positivos": [
          "Facilidade de criar laços e incluir pessoas",
          "Presença que levanta o ânimo de qualquer grupo",
          "Solidariedade e calor humano"
        ],
        "negativos": [
          "Dificuldade em ficar sozinho",
          "Aceita companhias que não fazem bem",
          "Pode se dispersar em muitos compromissos"
        ]
      },
      "decisao": {
        "analise": [
          "Você decide pelo que gera boa experiência e resultado imediato, e raramente se arrepende de ter tentado. É rápido para perceber o que funciona na prática e ajustar em movimento. O risco é priorizar o prazer de agora e deixar pendências que só aumentam com o tempo.",
          "Você decide pelo que gera boa experiência e resultado imediato, e raramente se arrepende de ter tentado. O risco é deixar pendências que crescem com o tempo. Para decisões de longo prazo — dinheiro, contratos, saúde — vale pedir a opinião de alguém mais cauteloso."
        ],
        "positivos": [
          "Decisões práticas e rápidas",
          "Capacidade de aproveitar oportunidades",
          "Aprendizado pela experiência"
        ],
        "negativos": [
          "Prioriza o prazer imediato",
          "Adia o que é importante mas desagradável",
          "Pode gastar mais do que planeja"
        ]
      },
      "pressao": {
        "analise": [
          "Sob pressão você se distrai, foge do problema e busca alívio em prazer imediato. Pode evitar conversas necessárias por tempo demais, até que elas se tornem urgentes e dolorosas. Enfrentar o desconforto cedo é o atalho que você costuma deixar para depois.",
          "Sob pressão você se distrai, foge do problema e busca alívio em prazer imediato, o que costuma piorar a situação. Dividir o problema com alguém e dar o primeiro passo em cinco minutos quebra o ciclo. Enfrentar cedo é o atalho que você sempre deixa para depois."
        ],
        "positivos": [
          "Mantém o otimismo em momentos difíceis",
          "Capacidade de trazer leveza ao caos",
          "Recupera-se rápido de reveses"
        ],
        "negativos": [
          "Foge do problema em vez de enfrentar",
          "Evita conversas necessárias",
          "Compensa o estresse com prazer imediato"
        ]
      },
      "desenvolvimento": {
        "analise": [
          "Cumpra pequenos compromissos mesmo sem vontade. Enfrente um desconforto por dia. Reserve parte do dinheiro e do tempo para o futuro. E conte a alguém quando estiver mal — você não precisa ser o ânimo de todo mundo o tempo todo.",
          "Comece pelos pequenos compromissos, mesmo sem vontade, e enfrente um desconforto por dia. Reserve parte do dinheiro e do tempo para o futuro. E conte a alguém quando estiver mal: você não precisa ser o ânimo de todo mundo o tempo todo."
        ],
        "positivos": [
          "Entusiasmo pela vida e pelas pessoas",
          "Aprendizado pela experiência direta",
          "Capacidade de recomeçar sem rancor"
        ],
        "negativos": [
          "Dificuldade com planejamento de longo prazo",
          "Evita encarar problemas",
          "Depende de estímulo constante"
        ]
      }
    },
    "carreiras": [
      "Entretenimento",
      "Eventos",
      "Vendas",
      "Saúde e bem-estar",
      "Turismo",
      "Comunicação"
    ],
    "compatibilidade": {
      "altas": [
        "ISTJ",
        "ISFJ"
      ],
      "desafios": [
        "INTJ",
        "INFJ"
      ]
    }
  }
};
