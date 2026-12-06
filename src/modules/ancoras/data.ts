// Conteúdo do Teste Âncoras de Carreira (Edgar Schein), reproduzido fielmente
// a partir do PDF do CEFET-MG/DCSA:
// https://www.dcsa.cefetmg.br/wp-content/uploads/sites/35/2018/09/Teste-ancora-de-carreira.pdf
// Cruzado item a item com a planilha de referência do usuário.

export type AnchorLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export interface CareerAnchor {
  letter: AnchorLetter;
  name: string;
  summary: string;
  description: string;
  badge: string;
  iconName: string;
  motivators: string[];
  idealEnvironment: string;
  demotivators: string;
  careerTip: string;
  interviewQuestion: string;
}

export interface Question {
  number: number;
  anchor: AnchorLetter;
  text: string;
}

export const ANCHOR_LETTERS: AnchorLetter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export const CAREER_ANCHORS: Record<AnchorLetter, CareerAnchor> = {
  A: {
    letter: 'A',
    name: 'Competência técnico-funcional',
    summary: 'Quer ser cada vez mais especialista na sua área de atuação.',
    description:
      'Pessoas tecnicamente ancoradas comprometem-se com uma carreira de especialização. Elas ficam motivadas quando são especialistas em um determinado assunto, buscam trabalhos desafiadores, querem testar o conhecimento e a habilidade que possuem em sua área de atuação. São pessoas que não visam altos cargos administrativos (essas normalmente são mais generalistas) e sim cargos de especialista em uma determinada área.',
    badge: 'Mestria & Especialização',
    iconName: 'Cpu',
    motivators: [
      'Aprofundamento contínuo em seu nicho de conhecimento',
      'Ser procurado como autoridade e referência técnica',
      'Resolução de problemas de alta complexidade e precisão',
    ],
    idealEnvironment:
      'Centros de pesquisa, tecnologia, engenharias, consultorias de nicho e empresas com trilha de Carreira em Y bem consolidada.',
    demotivators:
      'Ser promovido forçadamente para funções administrativas de gestão de pessoas e burocracia, distanciando-se da prática.',
    careerTip:
      'Negocie progressão como Especialista Principal ou Líder Técnico, garantindo boa remuneração sem precisar abandonar a prática técnica.',
    interviewQuestion:
      'Como a empresa estrutura a progressão na Carreira em Y para profissionais técnicos que não desejam migrar para gestão de pessoas?',
  },
  B: {
    letter: 'B',
    name: 'Competência administrativa geral',
    summary: 'Busca liderar e assumir os mais altos níveis de responsabilidade.',
    description:
      'Quem tem como âncora de carreira a competência administrativa geral busca, ao longo da vida profissional, atingir os mais altos níveis de responsabilidade na organização. São pessoas que visam a liderança e têm como motivação chegar ao topo da gestão da empresa. Para elas, ficar restrito a uma única especialidade parece uma armadilha: entendem a importância de conhecer as áreas técnicas, mas preferem coordenar o todo em vez de atuar como especialistas.',
    badge: 'Liderança & Estratégia',
    iconName: 'Briefcase',
    motivators: [
      'Integrar equipes de diferentes áreas e articular estratégias',
      'Tomar decisões de grande impacto financeiro e organizacional',
      'Alcançar posições de diretoria executiva e presidência',
    ],
    idealEnvironment:
      'Grandes empresas, consultorias de estratégia de negócios e organizações onde o crescimento premia quem entrega resultado.',
    demotivators:
      'Trabalhar isolado em tarefas operacionais sem poder de decisão ou autoridade para direcionar equipes.',
    careerTip:
      'Desenvolva forte visão financeira e de resultados, inteligência nas relações e comunicação clara com a alta liderança.',
    interviewQuestion:
      'Quais são os principais caminhos e expectativas de crescimento para quem busca papéis de liderança executiva e gestão geral de negócios?',
  },
  C: {
    letter: 'C',
    name: 'Autonomia e independência',
    summary: 'Quer fazer as coisas do seu próprio jeito, com liberdade de decisão.',
    description:
      'Pessoas com essa âncora buscam, com o passar do tempo, uma carreira que ofereça mais independência e permita definir suas próprias condições de trabalho. Todo ser humano valoriza certa liberdade, mas quem tem essa âncora forte sente necessidade de conduzir o próprio caminho, fazer as tarefas do seu jeito e organizar a vida profissional em torno de trabalhos que deem mais escolha e poder de decisão.',
    badge: 'Liberdade & Autogestão',
    iconName: 'Compass',
    motivators: [
      'Definir seus próprios métodos, horários e prioridades',
      'Trabalhar orientado a entregas em vez de controle rígido de horário',
      'Sentir liberdade e responsabilidade direta sobre como executa o trabalho',
    ],
    idealEnvironment:
      'Trabalho remoto flexível, empresas com cultura de confiança, consultoria independente e organizações orientadas a resultados.',
    demotivators:
      'Supervisão excessiva, controle de ponto rígido, burocracias sem utilidade prática e reuniões em excesso.',
    careerTip:
      'Construa entregas muito previsíveis e confiáveis para que lideranças e clientes confiem plenamente na sua autonomia.',
    interviewQuestion:
      'Como funciona o modelo de autonomia da empresa na definição de horários e da forma de entrega no dia a dia?',
  },
  D: {
    letter: 'D',
    name: 'Segurança e estabilidade',
    summary: 'Valoriza previsibilidade, estabilidade e segurança financeira.',
    description:
      'Aqui se enquadram pessoas que precisam se sentir seguras no ambiente de trabalho. Elas buscam previsibilidade para o futuro e querem saber onde pisam. Costumam ser atraídas por empregos em instituições estáveis, com bons benefícios e boa reputação. Essa segurança, principalmente financeira, orienta a maior parte de suas decisões profissionais.',
    badge: 'Previsibilidade & Proteção',
    iconName: 'ShieldCheck',
    motivators: [
      'Contratos estáveis, benefícios sólidos e plano de previdência',
      'Clareza no plano de carreira e solidez no setor de atuação',
      'Tranquilidade sobre o futuro financeiro e da empresa',
    ],
    idealEnvironment:
      'Carreiras públicas, grandes empresas consolidadas, cooperativas de crédito e setores essenciais e bem regulados.',
    demotivators:
      'Empresas iniciantes e instáveis, ameaça frequente de demissões ou mudanças bruscas sem aviso.',
    careerTip:
      'Concentre esforços em setores estáveis e mantenha uma reserva financeira de emergência para preservar sua tranquilidade.',
    interviewQuestion:
      'Qual é o histórico de solidez financeira e permanência dos profissionais na empresa nos últimos cinco anos?',
  },
  E: {
    letter: 'E',
    name: 'Criatividade empreendedora',
    summary: 'Tem motivação para criar e construir negócios próprios.',
    description:
      'Nessa âncora estão profissionais com forte inclinação para criar novos negócios e organizações. Não se trata apenas de criatividade artística, mas de espírito empreendedor voltado a montar ou transformar empresas. Costumam sentir vontade, desde cedo, de iniciar projetos próprios para gerar valor e retorno financeiro. Aqui, o foco principal não é apenas ter autonomia, mas construir algo novo.',
    badge: 'Inovação & Empreendedorismo',
    iconName: 'Rocket',
    motivators: [
      'Transformar ideias em projetos e negócios reais e lucrativos',
      'Construir algo autoral e ver o impacto financeiro direto',
      'Identificar oportunidades onde outros veem apenas dificuldades',
    ],
    idealEnvironment:
      'Empreendimento próprio, áreas de novos negócios, cargos de inovação interna e empresas em crescimento acelerado.',
    demotivators:
      'Ambientes parados onde nenhuma proposta nova sai do papel ou onde não existe retorno pelo crescimento gerado.',
    careerTip:
      'Aprenda a delegar as rotinas repetitivas assim que o negócio estabilizar, mantendo sua energia voltada para a expansão.',
    interviewQuestion:
      'Há incentivos reais ou participação nos resultados para quem lidera novos produtos e cria projetos do zero?',
  },
  F: {
    letter: 'F',
    name: 'Dedicação a uma causa',
    summary: 'Quer que o trabalho sirva a um valor ou causa maior.',
    description:
      'Pessoas com essa âncora orientam a carreira pelos valores que desejam levar para o trabalho. Elas se dedicam a causas sociais, humanas ou ambientais que colocam acima do simples uso de suas habilidades. São profissionais que querem contribuir, de forma concreta, para um mundo melhor por meio do que fazem.',
    badge: 'Propósito & Impacto Social',
    iconName: 'HeartHandshake',
    motivators: [
      'Saber que sua dedicação melhora a vida de pessoas ou o meio ambiente',
      'Coerência ética entre os valores da organização e os valores pessoais',
      'Construir um legado duradouro além do retorno financeiro',
    ],
    idealEnvironment:
      'Organizações do terceiro setor, empresas com certificação socioambiental, saúde, educação, tecnologia social e sustentabilidade.',
    demotivators:
      'Práticas comerciais antiéticas, falta de responsabilidade social ou contradição entre o discurso e a prática.',
    careerTip:
      'Busque instituições cuja causa faça sentido para você no dia a dia e una propósito com boa capacidade de gestão para ampliar o alcance do seu trabalho.',
    interviewQuestion:
      'Quais indicadores de impacto social e ambiental a organização acompanha com a mesma seriedade dos resultados financeiros?',
  },
  G: {
    letter: 'G',
    name: 'Desafio puro',
    summary: 'Define sucesso como superar obstáculos cada vez mais difíceis.',
    description:
      'Nessa âncora se encaixam profissionais que medem o sucesso pela capacidade de vencer obstáculos muito difíceis ou resolver problemas que parecem sem saída. São pessoas que precisam sentir que conseguem superar grandes barreiras. Quase todo mundo gosta de algum desafio, mas quem tem essa âncora forte toma decisões de carreira sempre buscando testes mais exigentes.',
    badge: 'Superação & Resiliência',
    iconName: 'Target',
    motivators: [
      'Resolver problemas que outros consideram quase impossíveis',
      'Competição saudável e superação de limites pessoais',
      'Testar a própria capacidade em situações complexas',
    ],
    idealEnvironment:
      'Gestão de crises e recuperação de empresas, abertura de novos mercados, projetos complexos e consultorias de alto impacto.',
    demotivators:
      'Tarefas rotineiras, processos fáceis sem aprendizado novo e falta de metas desafiadoras.',
    careerTip:
      'Evite o esgotamento físico e mental alternando períodos de alta exigência com pausas reais de recuperação.',
    interviewQuestion:
      'Quais são os problemas mais difíceis que a equipe ainda não conseguiu solucionar até hoje?',
  },
  H: {
    letter: 'H',
    name: 'Estilo de vida',
    summary: 'Busca equilibrar carreira, família e vida pessoal.',
    description:
      'Muitas vezes interpretam essa âncora como sinal de que a pessoa não dá importância à carreira, mas o ponto central é outro. Quem valoriza o estilo de vida procura integrar todas as suas necessidades: pessoais, familiares e profissionais. Pode ter muita dedicação ao trabalho, desde que ele conviva bem com o restante da vida. Acima de tudo, busca flexibilidade e observa como a empresa trata o descanso e a vida fora do expediente. Diferente da âncora de autonomia, adapta-se bem a regras organizacionais quando há equilíbrio real.',
    badge: 'Equilíbrio & Harmonia',
    iconName: 'SunMedium',
    motivators: [
      'Harmonia equilibrada entre dedicação profissional e vida pessoal',
      'Políticas reais de flexibilidade de local e horário',
      'Cultura de trabalho que respeita fins de semana, férias e família',
    ],
    idealEnvironment:
      'Empresas com jornada flexível, modelo híbrido bem estruturado, atenção à saúde integral e liderança respeitosa.',
    demotivators:
      'Cultura de horas extras frequentes sem compensação, valorização do cansaço extremo e falta de respeito aos limites pessoais.',
    careerTip:
      'Deixe claras as suas prioridades e procure ambientes que avaliem a qualidade das entregas, e não apenas o tempo de presença.',
    interviewQuestion:
      'Como a liderança reage na prática quando alguém se desconecta nas férias ou precisa ajustar a rotina por motivos familiares?',
  },
};

export const QUESTION_TEXTS: string[] = [
  'Sonho em ser tão bom no que faço que minha opinião de especialista seja sempre solicitada.',
  'Me sinto mais realizado em meu trabalho quando sou capaz de integrar e gerenciar o trabalho dos outros.',
  'Sonho em ter uma carreira que me dê a liberdade de fazer o trabalho do meu jeito e no tempo por mim programado.',
  'Segurança e estabilidade são mais importantes para mim do que liberdade e autonomia.',
  'Estou sempre procurando ideias que me permitam iniciar meu próprio negócio.',
  'Sentirei sucesso na minha carreira se sentir que contribuí verdadeiramente para o bem-estar da sociedade.',
  'Sonho com uma carreira na qual eu possa solucionar problemas ou vencer em situações extremamente desafiadoras.',
  'Prefiro deixar meu emprego a ser colocado em um trabalho que comprometa minha capacidade de satisfazer meus interesses pessoais e familiares.',
  'Só me sentirei bem-sucedido em minha carreira se puder desenvolver minhas habilidades técnicas e funcionais até o mais alto nível de competência.',
  'Sonho em dirigir uma organização complexa e tomar decisões que afetem muitas pessoas.',
  'Me sinto mais realizado em meu trabalho quando tenho total liberdade de definir minhas próprias tarefas, horários e procedimentos.',
  'Prefiro manter minha atividade atual a aceitar outra tarefa que possa colocar em risco minha segurança na empresa.',
  'Montar meu próprio negócio é mais importante para mim do que atingir uma alta posição gerencial como funcionário.',
  'Me sinto mais realizado em minha carreira quando posso utilizar meus talentos a serviço dos outros.',
  'Me sinto realizado em minha carreira apenas quando enfrento e supero desafios extremamente difíceis.',
  'Sonho com uma carreira que me permita integrar minhas necessidades pessoais, familiares e de trabalho.',
  'Me tornar um gerente técnico em minha área de especialização é mais atraente para mim do que me tornar um gerente geral em alguma organização.',
  'Me sentirei bem-sucedido em minha carreira apenas quando me tornar um gerente geral em alguma organização.',
  'Me sentirei bem-sucedido em minha carreira apenas quando alcançar total autonomia e liberdade.',
  'Procuro trabalhos em organizações que me deem senso de segurança e estabilidade.',
  'Me sinto realizado em minha carreira quando sou capaz de construir alguma coisa que seja inteiramente resultado de minhas ideias e esforços.',
  'Utilizar minhas habilidades para tornar o mundo um lugar melhor para se viver e trabalhar é mais importante para mim do que alcançar uma posição gerencial de alto nível.',
  'Me sinto mais realizado em minha carreira quando soluciono problemas aparentemente insolúveis ou venço o que aparentemente era impossível de ser vencido.',
  'Me sinto bem-sucedido na vida apenas quando sou capaz de equilibrar minhas necessidades pessoais, familiares e de carreira.',
  'Prefiro sair da empresa onde estou a aceitar uma tarefa em esquema rotativo que me afaste da minha área de experiência.',
  'Me tornar um diretor geral é mais atraente para mim do que me tornar um diretor técnico em minha área de especialização.',
  'Para mim, poder fazer um trabalho do meu jeito, livre de regras e restrições, é mais importante do que segurança.',
  'Me sinto mais realizado em meu trabalho quando percebo que tenho total segurança financeira e estabilidade no trabalho.',
  'Me sinto bem-sucedido em meu trabalho apenas quando posso criar ou construir alguma coisa que seja inteiramente de minha autoria.',
  'Sonho em ter uma carreira que faça uma real contribuição à humanidade e à sociedade.',
  'Procuro oportunidades de trabalho que desafiem fortemente minhas habilidades para solucionar problemas.',
  'Equilibrar as exigências da minha vida pessoal e profissional é mais importante do que alcançar alta posição gerencial.',
  'Me sinto plenamente realizado em meu trabalho quando sou capaz de empregar minhas habilidades e talentos especiais.',
  'Prefiro sair da empresa onde estou a aceitar um cargo que me afaste do caminho da diretoria geral.',
  'Prefiro sair da empresa onde estou a aceitar um cargo que reduza minha autonomia e liberdade.',
  'Sonho em ter uma carreira que me dê senso de segurança e estabilidade.',
  'Sonho em iniciar e montar meu próprio negócio.',
  'Prefiro sair da empresa onde estou a aceitar um cargo que prejudique minha capacidade de ser útil aos outros.',
  'Trabalhar em problemas praticamente insolúveis para mim é mais importante do que alcançar uma posição gerencial de alto nível.',
  'Sempre procurei oportunidades de trabalho que minimizassem interferências com assuntos pessoais e familiares.',
];

export const QUESTIONS: Question[] = QUESTION_TEXTS.map((text, index) => {
  const number = index + 1;
  return {
    number,
    anchor: ANCHOR_LETTERS[(number - 1) % 8],
    text,
  };
});

export const SCALE_DESCRIPTIONS: Record<number, { label: string; detail: string }> = {
  1: { label: 'Nunca é verdade', detail: 'Discordo totalmente; não se aplica a mim.' },
  2: { label: 'Raramente', detail: 'Dificilmente reflete minhas preferências.' },
  3: { label: 'Ocasionalmente', detail: 'Às vezes relevante, mas não prioritário.' },
  4: { label: 'Frequentemente', detail: 'Tem bom peso nas minhas escolhas.' },
  5: { label: 'Quase sempre', detail: 'Muito importante para meu bem-estar.' },
  6: { label: 'Sempre é verdade', detail: 'Pilar inegociável; guia minha trajetória.' },
};

export function getSynergyAnalysis(dominant: AnchorLetter, secondary?: AnchorLetter): {
  profileTitle: string;
  summary: string;
  recommendations: string[];
} {
  if (!secondary || dominant === secondary) {
    const anchor = CAREER_ANCHORS[dominant];
    return {
      profileTitle: `Foco Puro em ${anchor.name}`,
      summary: `Seu perfil apresenta uma predominância nítida da âncora ${dominant} (${anchor.name}). Suas escolhas profissionais tendem a ser muito consistentes em torno desse pilar central.`,
      recommendations: [
        anchor.careerTip,
        'Mantenha clareza nas entrevistas sobre o que é inegociável para você.',
        'Avalie com frequência se sua posição atual continua alimentando este pilar.',
      ],
    };
  }

  const pairKey = [dominant, secondary].sort().join('');
  const synergyMap: Record<string, { profileTitle: string; summary: string; recommendations: string[] }> = {
    AB: {
      profileTitle: 'O Líder Técnico-Estratégico (Diretor ou Líder Técnico)',
      summary: 'Você combina o gosto pelo domínio técnico profundo (A) com a habilidade de organizar equipes e processos (B). Costuma se destacar na liderança de áreas técnicas, projetos complexos e direção de engenharia.',
      recommendations: [
        'Atue como ponte entre o time especialista e a direção do negócio.',
        'Delegue tarefas operacionais do dia a dia para focar em decisões técnicas de grande impacto.',
      ],
    },
    AC: {
      profileTitle: 'O Especialista Autônomo e Consultor',
      summary: 'Grande domínio técnico (A) aliado à necessidade de liberdade de métodos e horários (C). Você rende melhor onde pode criar soluções complexas sem controle excessivo.',
      recommendations: [
        'Estruture sua carreira como consultor experiente, pesquisador ou especialista com rotina flexível.',
        'Foque em entregas de alto valor para negociar contratos com maior independência.',
      ],
    },
    AD: {
      profileTitle: 'O Especialista Sólido e Institucional',
      summary: 'Você busca aprimoramento técnico contínuo (A) dentro de um ambiente seguro e previsível (D). Combina bem com grandes empresas estáveis ou centros técnicos de referência.',
      recommendations: [
        'Procure organizações tradicionais que ofereçam planos de previdência e carreira técnica estável.',
        'Evite ambientes instáveis que forcem trocas frequentes de área ou cortes bruscos.',
      ],
    },
    AE: {
      profileTitle: 'O Inovador Tecnológico e Criador de Soluções',
      summary: 'Capacidade técnica apurada (A) somada ao espírito empreendedor (E). Você gosta de desenvolver novos produtos, patentes ou negócios baseados no seu próprio conhecimento.',
      recommendations: [
        'Busque parceiros com perfil comercial para complementar sua força de produto.',
        'Proteja suas criações e valide se há procura real de mercado antes de investir pesado.',
      ],
    },
    AF: {
      profileTitle: 'O Especialista de Causa e Impacto',
      summary: 'Você coloca seu conhecimento técnico especializado (A) a serviço de uma causa ética, social ou científica relevante (F).',
      recommendations: [
        'Procure projetos em saúde, clima, energia limpa ou tecnologia social.',
        'Use sua autoridade técnica para dar força prática às causas que você defende.',
      ],
    },
    AG: {
      profileTitle: 'O Solucionador de Problemas Complexos',
      summary: 'O domínio técnico (A) é a ferramenta que você usa para enfrentar os enigmas mais difíceis e desafiadores do trabalho (G).',
      recommendations: [
        'Atue na resolução de falhas críticas e em projetos técnicos de alta complexidade.',
        'Reconheça cada grande entrega concluída para manter o entusiasmo em alta.',
      ],
    },
    AH: {
      profileTitle: 'O Especialista com Equilíbrio de Vida',
      summary: 'Você quer ter excelência técnica no que faz (A), mas sem sacrificar sua família, sua saúde ou seus interesses pessoais (H).',
      recommendations: [
        'Procure equipes técnicas que respeitem horários e trabalhem bem a distância.',
        'Evite rotinas de plantão constante ou emergências frequentes que comprometam seu tempo livre.',
      ],
    },
    BC: {
      profileTitle: 'O Gestor com Autonomia',
      summary: 'Você gosta de coordenar equipes e assumir responsabilidades (B), desde que tenha liberdade real para agir sem interferências desnecessárias (C).',
      recommendations: [
        'Busque cargos de liderança com autonomia sobre orçamento e decisões da equipe.',
        'Prefira reportar diretamente a conselhos ou fundadores em vez de estruturas engessadas.',
      ],
    },
    BD: {
      profileTitle: 'O Gestor Corporativo Estável',
      summary: 'Visão de liderança e crescimento (B) alinhada à busca por solidez e previsibilidade (D). Muito comum em executivos de grandes empresas e do setor financeiro tradicional.',
      recommendations: [
        'Invista em boas práticas de governança, conformidade com regras e relações duradouras.',
        'Construa confiança de longo prazo dentro de instituições consolidadas.',
      ],
    },
    BE: {
      profileTitle: 'O Líder de Expansão e Novos Negócios',
      summary: 'A vontade de gerir equipes (B) une-se ao impulso de construir negócios novos (E). Você vai bem ao ampliar frentes de negócio ou conduzir empresas em crescimento.',
      recommendations: [
        'Negocie participação nos resultados das novas frentes que ajudar a construir.',
        'Equilibre a coragem para criar com processos organizados de gestão.',
      ],
    },
    BF: {
      profileTitle: 'O Líder de Impacto Social',
      summary: 'Capacidade de gestão em grande escala (B) direcionada à transformação social e ambiental (F). Ideal para conduzir ONGs ou áreas de sustentabilidade.',
      recommendations: [
        'Aplique boas ferramentas de administração para fortalecer projetos sociais.',
        'Mantenha transparência e indicadores claros de impacto no centro da gestão.',
      ],
    },
    BG: {
      profileTitle: 'O Líder de Reestruturação e Viradas',
      summary: 'Você gosta de comandar equipes (B) para superar crises difíceis e metas que parecem quase impossíveis (G).',
      recommendations: [
        'Especialize-se em reestruturação e recuperação de empresas e áreas em dificuldade.',
        'Lidere pelo exemplo com firmeza e clareza nos momentos de maior pressão.',
      ],
    },
    BH: {
      profileTitle: 'O Líder Sustentável e Equilibrado',
      summary: 'Você mira posições altas de gestão (B), mas entende que liderar bem exige cuidar da saúde, da família e da vida fora do trabalho (H).',
      recommendations: [
        'Monte equipes capazes de atuar com autonomia para não centralizar tudo em você.',
        'Seja referência de equilíbrio e respeito aos limites para quem trabalha ao seu lado.',
      ],
    },
    CD: {
      profileTitle: 'O Profissional Independente e Previsível',
      summary: 'Você valoriza estabilidade (D), mas precisa de liberdade no jeito de trabalhar no dia a dia (C). Costuma se adaptar bem a carreiras públicas técnicas ou contratos estáveis.',
      recommendations: [
        'Procure posições com boa garantia contratual e baixa cobrança passo a passo.',
        'Mantenha uma rotina constante de entregas confiáveis.',
      ],
    },
    CE: {
      profileTitle: 'O Empreendedor Independente',
      summary: 'A união direta entre liberdade pessoal (C) e vontade de criar negócios próprios (E). Você prefere não ter chefe nem travas para tirar suas ideias do papel.',
      recommendations: [
        'Construa negócios digitais, consultorias próprias ou empresas enxutas.',
        'Simplifique e automatize rotinas para preservar seu tempo livre.',
      ],
    },
    CF: {
      profileTitle: 'O Defensor Autônomo de Causas',
      summary: 'Você quer defender causas em que acredita (F) com liberdade total para se expressar e agir do seu jeito (C).',
      recommendations: [
        'Atue em iniciativas independentes, projetos comunitários ou consultorias sociais.',
        'Preserve sua coerência sem se prender a estruturas muito burocráticas.',
      ],
    },
    CG: {
      profileTitle: 'O Solucionador Independente',
      summary: 'Você gosta de enfrentar problemas difíceis (G) seguindo seus próprios métodos e decisões (C).',
      recommendations: [
        'Atue como consultor especialista contratado para resolver desafios específicos.',
        'Evite contratos longos e engessados que não tragam problemas novos para resolver.',
      ],
    },
    CH: {
      profileTitle: 'Liberdade e Qualidade de Vida',
      summary: 'Autonomia (C) combinada com prioridade ao estilo de vida (H). O trabalho precisa caber na sua rotina, oferecendo flexibilidade de local e horário.',
      recommendations: [
        'Priorize trabalho remoto, horários flexíveis ou projetos sob demanda.',
        'Defina metas semanais claras para manter bons resultados sem invadir seu descanso.',
      ],
    },
    DE: {
      profileTitle: 'O Empreendedor Prudente',
      summary: 'Desejo de criar negócios (E), mas com cautela e controle de risco (D). Costuma preferir franquias consolidadas ou modelos com receita previsível.',
      recommendations: [
        'Teste novos projetos em paralelo enquanto mantém sua fonte principal de segurança.',
        'Escolha negócios com procura comprovada e menor risco financeiro inicial.',
      ],
    },
    DF: {
      profileTitle: 'O Guardião Social Institucional',
      summary: 'Trabalho voltado ao bem comum (F) dentro de instituições sólidas e duradouras (D), como universidades públicas, hospitais ou fundações tradicionais.',
      recommendations: [
        'Busque carreiras públicas ou fundações com orçamento estável.',
        'Promova melhorias consistentes de longo prazo com respaldo institucional.',
      ],
    },
    DG: {
      profileTitle: 'O Especialista em Missões Críticas',
      summary: 'Gosta de segurança e estrutura (D), mas se realiza quando é chamado para resolver crises e situações difíceis (G) dentro da organização.',
      recommendations: [
        'Atue em segurança da informação, resposta a incidentes ou infraestrutura crítica.',
        'Use a estabilidade da instituição como base firme para encarar grandes desafios.',
      ],
    },
    DH: {
      profileTitle: 'O Profissional da Tranquilidade',
      summary: 'Previsibilidade financeira (D) unida ao equilíbrio pessoal e familiar (H). Para você, o trabalho é um meio digno e tranquilo de sustento.',
      recommendations: [
        'Priorize organizações com políticas claras de descanso e bons benefícios para a família.',
        'Evite ambientes instáveis ou metas agressivas que tirem sua paz.',
      ],
    },
    EF: {
      profileTitle: 'O Empreendedor Social',
      summary: 'Criação de novos negócios (E) que têm como foco resolver problemas sociais, ambientais ou comunitários (F).',
      recommendations: [
        'Estruture negócios de impacto social e busque parceiros alinhados a metas sociais e ambientais.',
        'Una sustentabilidade financeira com resultados concretos para a comunidade.',
      ],
    },
    EG: {
      profileTitle: 'O Empreendedor de Fronteira',
      summary: 'Motivado por mercados pouco explorados e desafios ousados (G) na criação de novos empreendimentos (E).',
      recommendations: [
        'Empreenda em tecnologias emergentes, inovação avançada ou soluções inéditas.',
        'Cerque-se de conselheiros experientes para equilibrar ousadia e cuidado financeiro.',
      ],
    },
    EH: {
      profileTitle: 'O Criador com Equilíbrio de Vida',
      summary: 'Gosta de construir os próprios negócios (E), mas desenhados para respeitar sua rotina, seu lazer e sua família (H).',
      recommendations: [
        'Crie modelos de negócio enxutos, cursos digitais ou serviços com boa margem.',
        'Evite a armadilha de trabalhar o dobro só porque o negócio é seu.',
      ],
    },
    FG: {
      profileTitle: 'O Lutador por Causas Difíceis',
      summary: 'Enfrenta as batalhas mais duras e complexas (G) na defesa dos valores e causas em que acredita (F).',
      recommendations: [
        'Atue em direitos humanos, meio ambiente ou saúde pública em regiões carentes.',
        'Cuide da própria saúde emocional para não carregar sozinho o peso dos problemas que enfrenta.',
      ],
    },
    FH: {
      profileTitle: 'O Humanista Consciente',
      summary: 'Contribuição positiva para o mundo (F) sem abrir mão do cuidado com a própria família e saúde (H).',
      recommendations: [
        'Procure organizações sociais maduras que respeitem o descanso e a saúde da equipe.',
        'Lembre-se de que cuidar de si mesmo dá fôlego para ajudar os outros por mais tempo.',
      ],
    },
    GH: {
      profileTitle: 'O Maratonista do Desafio Sustentável',
      summary: 'Busca a energia de vencer desafios difíceis (G), mas sabe parar para recarregar forças e viver a vida pessoal (H).',
      recommendations: [
        'Trabalhe por ciclos intensos ou projetos com início, meio e fim bem definidos, reservando pausas entre eles.',
        'Separe com clareza o tempo de esforço intenso do tempo de descanso.',
      ],
    },
  };

  if (synergyMap[pairKey]) {
    return synergyMap[pairKey];
  }

  const first = CAREER_ANCHORS[dominant];
  const second = CAREER_ANCHORS[secondary];
  return {
    profileTitle: `${first.name} combinada com ${second.name}`,
    summary: `Seu perfil equilibra os anseios de ${first.name} com a força complementar de ${second.name}. Essa dualidade oferece flexibilidade e capacidade de atuar em papéis multifacetados.`,
    recommendations: [
      first.careerTip,
      second.careerTip,
      'Procure funções que ofereçam um ponto de encontro entre estes dois pilares.',
    ],
  };
}

export interface AnchorTutorialItem {
  letter: AnchorLetter;
  title: string;
  badge: string;
  simpleMeaning: string;
  responsibility: string;
  howToAcquire: string[];
  realLifeExample: string;
  warningSign: string;
}

export const ANCHOR_TUTORIAL_DATA: Record<AnchorLetter, AnchorTutorialItem> = {
  A: {
    letter: 'A',
    title: 'Competência Técnico-Funcional',
    badge: 'Mestre do Ofício & Especialista',
    simpleMeaning:
      'Você gosta de ser referência naquilo que faz. Sua maior satisfação vem de dominar profundamente uma habilidade, ferramenta ou área de conhecimento e ser procurado quando aparece um problema complexo.',
    responsibility:
      'Garantir qualidade técnica, precisão e cuidado nos detalhes das entregas. Essa âncora ajuda a evitar que o trabalho seja feito de maneira apressada ou superficial.',
    howToAcquire: [
      'Invista de forma contínua em cursos especializados, prática orientada e leitura técnica atualizada.',
      'Enfrente problemas difíceis que a maioria dos colegas ainda não sabe resolver na prática.',
      'Busque mentores experientes na sua área e observe como eles organizam seu método de trabalho.',
      'Procure planos de Carreira em Y, que permitem crescer como especialista sem precisar migrar para chefia administrativa.',
    ],
    realLifeExample:
      'O cirurgião que passa anos aperfeiçoando uma técnica delicada, o programador que desenha sistemas complexos ou o mecânico experiente que identifica o defeito só de ouvir o motor.',
    warningSign:
      'Sentir desânimo profundo ao aceitar uma promoção para chefia burocrática, passando o dia em reuniões e planilhas longe da prática do seu ofício.',
  },
  B: {
    letter: 'B',
    title: 'Competência Administrativa Geral',
    badge: 'Maestro & Líder Estratégico',
    simpleMeaning:
      'Você funciona como o maestro da orquestra. Mais do que executar uma tarefa sozinho, o que traz realização é unir pessoas, áreas e recursos para alcançar grandes metas e ver toda a equipe vencer.',
    responsibility:
      'Dar direção, formar e liderar pessoas, tomar decisões difíceis sob pressão, mediar conflitos e garantir que a organização tenha bons resultados e futuro sustentável.',
    howToAcquire: [
      'Construa uma visão ampla do negócio aprendendo o essencial de finanças, vendas, operações e gestão de pessoas.',
      'Pratique a escuta atenta e a comunicação clara: um bom líder ouve antes de decidir.',
      'Aprenda a delegar e resista ao impulso de fazer tudo sozinho, confiando responsabilidades à equipe.',
      'Peça para coordenar projetos que envolvam várias áreas para treinar sua capacidade de integração.',
    ],
    realLifeExample:
      'O diretor de operações que alinha logística, vendas e atendimento, o gerente que coordena uma unidade inteira ou o presidente que define o rumo da empresa com os sócios.',
    warningSign:
      'Ficar preso em uma tarefa técnica isolada, sem espaço nem autoridade para melhorar processos ou orientar pessoas.',
  },
  C: {
    letter: 'C',
    title: 'Autonomia e Independência',
    badge: 'Dono do Próprio Destino',
    simpleMeaning:
      'Você valoriza fazer as coisas do seu jeito, no seu ritmo e com regras claras. Poder escolher como trabalhar e evitar supervisão constante pesa muito mais do que cargos formais ou protocolos rígidos.',
    responsibility:
      'Simplificar processos engessados, buscar caminhos mais inteligentes de execução e mostrar que confiança e foco em resultados funcionam melhor do que controle excessivo.',
    howToAcquire: [
      'Fortaleça a autodisciplina: para ganhar liberdade no trabalho, você precisa cumprir combinados com pontualidade e qualidade.',
      'Negocie rotinas baseadas em entregas concretas, e não apenas em horas parado diante da tela.',
      'Domine formas simples de organizar seu tempo e suas prioridades diárias.',
      'Considere formatos como trabalho remoto flexível, consultoria independente, projetos autônomos ou áreas com gestão por metas.',
    ],
    realLifeExample:
      'O consultor independente que organiza a própria agenda, o redator que produz no horário em que rende melhor ou o analista que trabalha guiado por metas claras.',
    warningSign:
      'Sensação constante de aperto e irritação diante de chefias controladoras, controles rígidos de horário e relatórios burocráticos sem utilidade.',
  },
  D: {
    letter: 'D',
    title: 'Segurança e Estabilidade',
    badge: 'Alicerce Seguro & Previsibilidade',
    simpleMeaning:
      'Você precisa saber onde pisa. Ter tranquilidade sabendo que o salário é previsível, que a instituição é firme e que o futuro está protegido traz a calma necessária para render bem no trabalho.',
    responsibility:
      'Garantir constância, cuidar dos recursos, criar rotinas confiáveis e proteger a família e a empresa contra riscos desnecessários e mudanças precipitadas.',
    howToAcquire: [
      'Construa fama de profissional confiável, leal e pontual, em quem a equipe sabe que pode contar.',
      'Monte uma reserva financeira sólida, equivalente a vários meses de despesas, para preservar sua tranquilidade.',
      'Busque setores estáveis e essenciais, como setor público, grandes empresas consolidadas, cooperativas ou saúde.',
      'Aprofunde-se em organização de processos, cumprimento de regras e prevenção de riscos.',
    ],
    realLifeExample:
      'O servidor público concursado, o profissional de uma instituição financeira tradicional com plano de saúde e previdência, ou o especialista de segurança que garante proteção no dia a dia.',
    warningSign:
      'Ansiedade frequente em empresas que mudam de direção toda hora, vivem sob boatos de cortes ou correm risco constante de fechar as portas.',
  },
  E: {
    letter: 'E',
    title: 'Criatividade Empreendedora',
    badge: 'Criador & Construtor de Negócios',
    simpleMeaning:
      'Você sente vontade constante de criar coisas do zero. Sua realização não está em seguir caminhos prontos, mas em abrir novas frentes, criar produtos, montar empresas e ver ideias ganhando vida e retorno.',
    responsibility:
      'Gerar trabalho e oportunidades, trazer novidades ao mercado, transformar problemas reais em soluções úteis e movimentar novos projetos.',
    howToAcquire: [
      'Aprenda a correr riscos calculados testando projetos paralelos pequenos antes de investir grande parte do seu tempo e dinheiro.',
      'Converse com clientes reais para entender o que realmente estão dispostos a pagar antes de criar o produto.',
      'Desenvolva fôlego diante de recusas, pois quem empreende ouve muitos nãos até acertar o caminho.',
      'Una-se a pessoas com habilidades complementares: se você é forte nas ideias, trabalhe perto de quem gosta de finanças e rotina.',
    ],
    realLifeExample:
      'O fundador de uma empresa de tecnologia, o dono de uma rede de serviços ou o profissional que cria uma nova linha de negócios dentro da própria empresa onde trabalha.',
    warningSign:
      'Perda rápida de energia em ambientes onde qualquer ideia nova demora meses para ser analisada e quase nada sai do papel.',
  },
  F: {
    letter: 'F',
    title: 'Dedicação a uma Causa',
    badge: 'Propósito & Impacto Social',
    simpleMeaning:
      'Você coloca o coração no que faz. Trabalhar, para você, não serve apenas para pagar contas: precisa ajudar pessoas, proteger o meio ambiente ou tornar a sociedade mais justa.',
    responsibility:
      'Manter valores éticos vivos no trabalho, defender quem precisa, cuidar do bem comum e lembrar que pessoas e natureza valem mais do que números isolados.',
    howToAcquire: [
      'Defina com clareza quais causas mais falam com você, como educação, saúde, infância, meio ambiente ou inclusão.',
      'Procure instituições sérias do Terceiro Setor, empresas com certificação socioambiental ou negócios de impacto real.',
      'Desenvolva habilidades práticas de gestão e planejamento, porque boas causas precisam de boa organização para crescer.',
      'Participe de projetos voluntários e ações sociais para colocar seus valores em movimento desde já.',
    ],
    realLifeExample:
      'A médica que atende regiões carentes, o professor que muda o futuro de jovens, o advogado que faz atendimentos sociais ou quem lidera projetos de preservação ambiental.',
    warningSign:
      'Decepção profunda ao perceber que a empresa usa discurso bonito de propaganda social ou ambiental apenas na vitrine, sem mudar suas práticas reais.',
  },
  G: {
    letter: 'G',
    title: 'Desafio Puro',
    badge: 'Superação de Grandes Obstáculos',
    simpleMeaning:
      'Você ganha energia diante de problemas difíceis. Se o trabalho fica fácil demais, o desânimo aparece rápido; quando alguém diz que algo parece sem solução, você sente vontade de ir lá e resolver.',
    responsibility:
      'Desatar nós complicados, tirar projetos de situações críticas, resolver impasses e mostrar à equipe que é possível avançar mesmo em cenários adversos.',
    howToAcquire: [
      'Encare erros como pistas de ajuste, tratando cada dificuldade como um quebra-cabeça a resolver e não como derrota pessoal.',
      'Ofereça-se para assumir as demandas mais espinhosas e complexas da sua área.',
      'Estabeleça metas exigentes e compare seu desempenho com seus próprios resultados anteriores.',
      'Reserve períodos claros de descanso após entregas pesadas para não cair em exaustão.',
    ],
    realLifeExample:
      'O especialista chamado para salvar uma empresa em crise, o negociador de acordos difíceis ou o técnico acionado quando um sistema crítico para de funcionar.',
    warningSign:
      'Tédio intenso e queda de rendimento quando a rotina fica repetitiva, sem novidades nem problemas complexos para enfrentar.',
  },
  H: {
    letter: 'H',
    title: 'Estilo de Vida',
    badge: 'Equilíbrio entre Vida e Carreira',
    simpleMeaning:
      'Você quer crescer profissionalmente sem abrir mão da sua saúde, da sua família, dos seus gostos pessoais e da sua paz. O trabalho precisa caber bem na sua vida, e não engolir todo o seu tempo.',
    responsibility:
      'Lembrar que as pessoas têm vida além do emprego, evitar o estresse crônico, incentivar ambientes saudáveis e mostrar que gente descansada trabalha melhor.',
    howToAcquire: [
      'Defina limites claros de horário e desligue mensagens de trabalho quando encerrar o expediente.',
      'Priorize empresas com flexibilidade real de horário ou trabalho híbrido e respeito verdadeiro às férias.',
      'Trate sono, atividade física e convivência familiar como compromissos fixos na sua agenda.',
      'Busque acordos baseados no resultado do seu trabalho, e não em horas extras sem necessidade.',
    ],
    realLifeExample:
      'O profissional que recusa uma promoção com viagens semanais para jantar com os filhos, quem organiza o dia para praticar esporte ou quem sabe desligar o computador no horário certo.',
    warningSign:
      'Cansaço acumulado e desgaste emocional em culturas que tratam exaustão como troféu e enxergam pedidos de descanso como falta de dedicação.',
  },
};

export interface SampleProfile {
  id: string;
  name: string;
  roleExample: string;
  description: string;
  dominantLetter: AnchorLetter;
  secondaryLetter: AnchorLetter;
  ratings: Record<number, number>;
  bonus: number[];
}

export const SAMPLE_PROFILES: SampleProfile[] = [
  {
    id: 'tech-specialist',
    name: 'Especialista Técnico & Autônomo',
    roleExample: 'Tech Lead / Engenheiro Sênior / Pesquisador',
    description: 'Alta motivação por excelência técnica e domínio de ferramentas, com forte necessidade de liberdade metodológica.',
    dominantLetter: 'A',
    secondaryLetter: 'C',
    ratings: {
      1: 6, 2: 3, 3: 6, 4: 2, 5: 4, 6: 3, 7: 5, 8: 4,
      9: 6, 10: 2, 11: 5, 12: 3, 13: 4, 14: 3, 15: 4, 16: 3,
      17: 5, 18: 2, 19: 6, 20: 2, 21: 4, 22: 3, 23: 5, 24: 4,
      25: 6, 26: 2, 27: 5, 28: 2, 29: 4, 30: 3, 31: 4, 32: 3,
      33: 6, 34: 2, 35: 6, 36: 3, 37: 4, 38: 3, 39: 5, 40: 3,
    },
    bonus: [1, 9, 19],
  },
  {
    id: 'executive-leader',
    name: 'Líder Corporativo & Desafio Puro',
    roleExample: 'Diretor Geral / Head de Operações / Turnaround',
    description: 'Orientado para a gestão de grandes equipes, decisões executivas de alto impacto e conquista de metas difíceis.',
    dominantLetter: 'B',
    secondaryLetter: 'G',
    ratings: {
      1: 3, 2: 6, 3: 3, 4: 3, 5: 4, 6: 3, 7: 6, 8: 3,
      9: 2, 10: 6, 11: 3, 12: 3, 13: 4, 14: 4, 15: 6, 16: 2,
      17: 2, 18: 6, 19: 3, 20: 3, 21: 4, 22: 3, 23: 6, 24: 2,
      25: 2, 26: 6, 27: 3, 28: 4, 29: 3, 30: 3, 31: 6, 32: 2,
      33: 2, 34: 6, 35: 3, 36: 3, 37: 4, 38: 3, 39: 6, 40: 2,
    },
    bonus: [2, 10, 18],
  },
  {
    id: 'cause-lifestyle',
    name: 'Causa Social & Estilo de Vida',
    roleExample: 'Líder de Impacto / Gestor ESG / Educador',
    description: 'Pautado por valores éticos e impacto humano transformador, preservando o equilíbrio com saúde e família.',
    dominantLetter: 'F',
    secondaryLetter: 'H',
    ratings: {
      1: 3, 2: 3, 3: 4, 4: 3, 5: 3, 6: 6, 7: 4, 8: 6,
      9: 3, 10: 2, 11: 4, 12: 4, 13: 3, 14: 6, 15: 3, 16: 6,
      17: 2, 18: 2, 19: 4, 20: 4, 21: 3, 22: 6, 23: 3, 24: 6,
      25: 2, 26: 2, 27: 4, 28: 3, 29: 3, 30: 6, 31: 3, 32: 6,
      33: 3, 34: 2, 35: 4, 36: 4, 37: 3, 38: 6, 39: 3, 40: 6,
    },
    bonus: [6, 8, 30],
  },
];

