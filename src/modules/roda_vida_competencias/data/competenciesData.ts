import type { CompetenceInfoDef as CompetenceInfo, CompetenceQuestionDef as CompetenceQuestion } from '../types';

export const COMPETENCES: CompetenceInfo[] = [
  {
    id: 1,
    name: 'Pensamento Analítico e Resolução de Problemas',
    whatItIs: 'Capacidade de analisar situações, interpretar informações, identificar causas e avaliar alternativas antes de definir soluções.',
    whyImportant: 'Favorece decisões fundamentadas, prevenção de erros, identificação de riscos e melhoria de processos.',
    whatHinders: 'Conclusões precipitadas, soluções superficiais, repetição de erros e dificuldade para compreender problemas complexos.',
    howToDevelop: 'Investigar causas, separar fatos de suposições, comparar alternativas, utilizar evidências e revisar os resultados das soluções adotadas.',
    recommendations: {
      emDesenvolvimento: 'Ao enfrentar um problema na rotina, evite adotar a primeira ideia imediata. Escreva em um papel: quais são os fatos comprovados, quais são apenas suposições e quais são pelo menos duas alternativas antes de agir.',
      consistente: 'Refine seu método analítico em situações de maior complexidade. Pratique a técnica dos "5 Porquês" para descobrir causas-raiz e meça o impacto das decisões após 15 e 30 dias de implementação.',
      destaque: 'Aproveite sua facilidade de análise para estruturar diagnósticos em projetos críticos. Compartilhe frameworks de resolução de problemas com a equipe e apoie colegas na avaliação de cenários incertos.'
    },
    actionTemplate: {
      objective: 'Aumentar o rigor analítico na identificação de causas-raiz antes da execução de soluções.',
      action: 'Mapear por escrito fatos versus suposições e elencar no mínimo duas alternativas viáveis para cada problema relevante.',
      frequency: 'Em todas as ocorrências de problemas médios e complexos.',
      indicator: 'Zero retrabalho decorrente de soluções precipitadas nos últimos 60 dias.'
    }
  },
  {
    id: 2,
    name: 'Tomada de Decisão',
    whatItIs: 'Capacidade de avaliar informações, considerar riscos, comparar alternativas e escolher um caminho de ação com responsabilidade.',
    whyImportant: 'Contribui para a autonomia, a agilidade, o aproveitamento de oportunidades e a gestão responsável das consequências.',
    whatHinders: 'Indecisão, atrasos, dependência excessiva de outras pessoas ou decisões precipitadas.',
    howToDevelop: 'Definir critérios, avaliar consequências, reunir informações relevantes, praticar decisões compatíveis com suas responsabilidades e aprender com os resultados.',
    recommendations: {
      emDesenvolvimento: 'Comece identificando decisões recorrentes da sua rotina. Para cada uma, liste as alternativas, os critérios relevantes e as consequências esperadas. Quando a decisão estiver dentro de sua responsabilidade e houver informações suficientes, estabeleça um prazo para escolher e depois avalie o resultado.',
      consistente: 'Procure aprimorar os critérios que utiliza para decisões mais complexas. Compare alternativas, considere riscos e avalie os resultados posteriormente. O objetivo é tornar seu processo decisório mais consistente, sem perder agilidade.',
      destaque: 'Aproveite essa competência para contribuir em decisões que exijam análise de alternativas e avaliação de riscos. Compartilhe seus critérios com colegas quando isso for útil e continue revisando os resultados para aperfeiçoar suas escolhas.'
    },
    actionTemplate: {
      objective: 'Desenvolver segurança e tempestividade no processo decisório sob sua alçada.',
      action: 'Definir matriz simples de prós, contras e riscos antes de deliberar, estipulando prazo-limite inegociável para a decisão.',
      frequency: 'Semanal.',
      indicator: 'Redução de adiamentos em deliberações operacionais para zero.'
    }
  },
  {
    id: 3,
    name: 'Pensamento Criativo e Inovação',
    whatItIs: 'Capacidade de gerar ideias, explorar novas perspectivas e identificar formas diferentes de realizar tarefas e resolver problemas.',
    whyImportant: 'Favorece a melhoria contínua, a inovação, a adaptação e a criação de soluções mais eficientes.',
    whatHinders: 'Repetição de práticas pouco eficientes, resistência a novas possibilidades e dificuldade para encontrar alternativas.',
    howToDevelop: 'Questionar métodos, buscar referências, experimentar melhorias controladas, trocar ideias e avaliar os resultados das novas abordagens.',
    recommendations: {
      emDesenvolvimento: 'Identifique uma tarefa rotineira que seja lenta ou burocrática. Pesquise como outros profissionais ou empresas resolvem essa mesma demanda e teste uma pequena variação experimental esta semana.',
      consistente: 'Estimule a geração de múltiplas abordagens antes de fechar um projeto. Faça sessões individuais de ideação e teste protótipos de baixa complexidade para validar novas ideias de forma segura.',
      destaque: 'Canalize sua criatividade para inovações estruturadas que gerem valor sustentável. Crie ambientes seguros onde os colegas se sintam encorajados a propor soluções fora da caixa.'
    },
    actionTemplate: {
      objective: 'Implementar melhorias incrementais inovadoras nos processos de trabalho habituais.',
      action: 'Identificar um procedimento obsoleto e aplicar uma solução alternativa após teste controlado de 15 dias.',
      frequency: 'Mensal.',
      indicator: 'Pelo menos uma melhoria prática implementada e validada a cada ciclo mensal.'
    }
  },
  {
    id: 4,
    name: 'Planejamento, Organização e Orientação para Resultados',
    whatItIs: 'Capacidade de estabelecer objetivos, organizar tarefas, definir prioridades, administrar prazos e acompanhar resultados.',
    whyImportant: 'Contribui para a produtividade, o cumprimento de compromissos e o uso eficiente de tempo e recursos.',
    whatHinders: 'Atrasos, desorganização, retrabalho, prioridades conflitantes e dificuldade para acompanhar metas.',
    howToDevelop: 'Definir objetivos, organizar prioridades, dividir tarefas em etapas, utilizar ferramentas de planejamento e acompanhar o progresso.',
    recommendations: {
      emDesenvolvimento: 'Dedique os primeiros 15 minutos do seu dia de trabalho para listar suas prioridades por ordem de urgência e impacto. Utilize uma ferramenta simples (como checklist ou kanban) e nunca inicie o dia sem essa triagem.',
      consistente: 'Divida projetos maiores em entregas semanais com marcos intermediários claros. Monitore desvios com antecedência para renegociar prazos de forma transparente antes que estourem.',
      destaque: 'Mantenha sua alta capacidade executiva refinando o alinhamento estratégico das metas. Ajude sua área a construir cronogramas realistas e a eliminar gargalos de fluxo de trabalho.'
    },
    actionTemplate: {
      objective: 'Garantir cumprimento pontual de compromissos mediante planejamento antecipado.',
      action: 'Estruturar plano semanal com blocos de tempo para as atividades prioritárias e checagem de progresso ao final de cada expediente.',
      frequency: 'Diário e semanal.',
      indicator: 'Taxa de cumprimento de prazos igual ou superior a 95% no mês.'
    }
  },
  {
    id: 5,
    name: 'Comunicação Assertiva e Influência',
    whatItIs: 'Capacidade de expressar ideias, opiniões e necessidades de forma clara e respeitosa, ouvindo outras pessoas e apresentando argumentos consistentes.',
    whyImportant: 'Reduz mal-entendidos, facilita alinhamentos, fortalece relacionamentos e contribui para negociações e decisões coletivas.',
    whatHinders: 'Comunicação pouco clara, omissão de opiniões, conflitos desnecessários e dificuldade para negociar.',
    howToDevelop: 'Organizar ideias, praticar escuta ativa, apresentar argumentos fundamentados, adaptar a linguagem e expressar posicionamentos com respeito.',
    recommendations: {
      emDesenvolvimento: 'Em reuniões ou conversas importantes, estruture sua fala em três pontos: contexto, sua proposta e o benefício para o projeto. Pratique manifestar sua opinião respeitosamente mesmo quando houver divergências.',
      consistente: 'Treine a escuta ativa: antes de contra-argumentar, parafraseie o que a outra pessoa disse ("Se entendi bem, seu ponto principal é..."). Isso gera rapport e eleva seu poder de persuasão legítima.',
      destaque: 'Exerça influência positiva atuando como facilitador de consensos em discussões complexas. Adapte sua linguagem a diferentes públicos e apoie colegas mais tímidos a expressarem seus pontos de vista.'
    },
    actionTemplate: {
      objective: 'Fortalecer a clareza e a firmeza respeitosa na expressão de ideias e posicionamentos profissionais.',
      action: 'Preparar previamente tópicos centrais de reuniões relevantes e intervir com posicionamento claro e fundamentado.',
      frequency: 'Em todas as reuniões e alinhamentos-chave.',
      indicator: 'Registro de feedbacks positivos sobre clareza e redução de desalinhamentos de comunicação.'
    }
  },
  {
    id: 6,
    name: 'Inteligência Emocional e Gestão de Conflitos',
    whatItIs: 'Capacidade de reconhecer e administrar emoções, lidar com pressão e buscar soluções construtivas em situações de divergência.',
    whyImportant: 'Ajuda a manter relações profissionais saudáveis, melhorar a comunicação e lidar com situações desafiadoras.',
    whatHinders: 'Reações impulsivas, conversas improdutivas, conflitos desnecessários e dificuldade para receber críticas.',
    howToDevelop: 'Reconhecer gatilhos emocionais, fazer pausas antes de responder, ouvir perspectivas diferentes, receber feedback e concentrar-se em soluções.',
    recommendations: {
      emDesenvolvimento: 'Ao sentir irritação ou pressão excessiva, estabeleça a regra dos 10 segundos: faça três respirações profundas antes de responder verbalmente ou enviar mensagens. Foque no problema a ser resolvido, nunca em ataques pessoais.',
      consistente: 'Identifique quais situações ou perfis de pessoas costumam acionar sua reatividade. Prepare antecipadamente uma resposta sóbria e focada em dados objetivos para desarmar conflitos latentes.',
      destaque: 'Você é um elemento estabilizador no ambiente de trabalho. Utilize sua maturidade para intermediar divergências na equipe com neutralidade, acolhimento e foco estrito na solução.'
    },
    actionTemplate: {
      objective: 'Desenvolver autocontrole perante situações de alta pressão e divergência de opiniões.',
      action: 'Aplicar pausa consciente e formulação de perguntas esclarecedoras em vez de respostas reativas automáticas.',
      frequency: 'Contínua em momentos de tensão.',
      indicator: 'Zero episódios de atrito impulsivo e resolução madura de 100% das divergências enfrentadas.'
    }
  },
  {
    id: 7,
    name: 'Empatia e Compreensão Interpessoal',
    whatItIs: 'Capacidade de compreender perspectivas, necessidades e dificuldades de outras pessoas, respeitando diferenças individuais.',
    whyImportant: 'Favorece confiança, comunicação, colaboração, atendimento e prevenção de conflitos interpessoais.',
    whatHinders: 'Julgamentos precipitados, interpretações equivocadas e dificuldade para compreender as necessidades de colegas e clientes.',
    howToDevelop: 'Ouvir atentamente, fazer perguntas, evitar suposições, considerar contextos diferentes e demonstrar compreensão mantendo limites profissionais adequados.',
    recommendations: {
      emDesenvolvimento: 'Ao discordar de um colega ou receber uma demanda difícil, pergunte-se: "Quais pressões ou restrições essa pessoa está enfrentando agora?". Pratique fazer uma pergunta esclarecedora antes de julgar a intenção alheia.',
      consistente: 'Aprofunde sua escuta atenta, observando não apenas as palavras, mas o tom e o contexto dos colegas. Demonstre que você compreendeu o sentimento antes de propor ajustes técnicos.',
      destaque: 'Sua empatia é um catalisador de segurança psicológica. Continue nutrindo um ambiente acolhedor, sem perder de vista os limites profissionais e os padrões éticos de entrega.'
    },
    actionTemplate: {
      objective: 'Ampliar a capacidade de compreender cenários sob a ótica dos pares e parceiros de trabalho.',
      action: 'Suspender julgamentos imediatos e realizar perguntas de validação da perspectiva alheia antes de emitir parecer.',
      frequency: 'Semanal em interações interpessoais.',
      indicator: 'Ausência de mal-entendidos baseados em presunções equivocadas sobre intenções alheias.'
    }
  },
  {
    id: 8,
    name: 'Colaboração, Cooperação e Construção de Vínculos',
    whatItIs: 'Capacidade de compartilhar informações, contribuir para objetivos coletivos e construir relações profissionais baseadas em confiança e respeito.',
    whyImportant: 'Facilita a troca de conhecimentos, a integração entre áreas e a realização de objetivos compartilhados.',
    whatHinders: 'Isolamento, retenção de informações, duplicação de esforços e conflitos entre colegas.',
    howToDevelop: 'Compartilhar informações, cumprir acordos, oferecer e solicitar ajuda, reconhecer contribuições e buscar soluções que considerem objetivos coletivos.',
    recommendations: {
      emDesenvolvimento: 'Ao concluir uma etapa de trabalho ou encontrar um recurso útil, compartilhe ativamente com seu time. Coloque-se à disposição para colaborar em uma tarefa conjunta ao menos uma vez por semana.',
      consistente: 'Fomente a cooperação interdepartamental. Identifique como sua área pode apoiar demandas de outros setores e proponha momentos de alinhamento para evitar silos organizacionais.',
      destaque: 'Você constrói pontes e relacionamentos sólidos de confiança mútua. Fortaleça a cultura de reconhecimento público às contribuições dos seus colegas de trabalho.'
    },
    actionTemplate: {
      objective: 'Fortalecer a atuação em rede e a partilha irrestrita de conhecimentos com o time.',
      action: 'Disponibilizar aprendizados e dados relevantes em repositório comum e oferecer suporte a demandas prioritárias de colegas.',
      frequency: 'Semanal.',
      indicator: 'Feedback consistente de parceria e cooperação avaliado pelos pares.'
    }
  },
  {
    id: 9,
    name: 'Liderança e Desenvolvimento de Pessoas',
    whatItIs: 'Capacidade de orientar pessoas, esclarecer objetivos, estimular o desenvolvimento e criar condições para que a equipe alcance resultados.',
    whyImportant: 'Contribui para o alinhamento, a autonomia, a motivação, o desenvolvimento de talentos e os resultados coletivos.',
    whatHinders: 'Orientações pouco claras, dificuldade para delegar, sobrecarga, ausência de feedback e dependência excessiva do líder.',
    howToDevelop: 'Estabelecer expectativas claras, delegar responsabilidades, oferecer feedback construtivo, reconhecer contribuições e orientar pessoas para que desenvolvam autonomia.',
    recommendations: {
      emDesenvolvimento: 'Ao delegar uma tarefa, evite apenas passar o trabalho ou assumi-lo por impaciência. Explique o "porquê", o padrão de qualidade esperado, dê espaço para a pessoa tentar e forneça feedback sobre o resultado.',
      consistente: 'Dedique tempo intencional para mentorar colegas menos experientes. Pratique a escuta de carreira e ofereça desafios graduais que permitam a eles desenvolverem autonomia real.',
      destaque: 'Inspire pela consistência de conduta e clareza de visão. Prepare novos líderes na equipe, criando um ambiente fértil para que talentos cresçam e assumam protagonismo.'
    },
    actionTemplate: {
      objective: 'Aprimorar a prática de delegação formativa e feedback contínuo de desenvolvimento.',
      action: 'Delegar tarefas acompanhadas de alinhamento de expectativas e realizar ao menos uma sessão mensal de orientação/feedback.',
      frequency: 'Quinzenal/Mensal.',
      indicator: 'Aumento observável na autonomia dos liderados ou pares orientados.'
    }
  },
  {
    id: 10,
    name: 'Adaptabilidade e Gestão de Mudanças',
    whatItIs: 'Capacidade de ajustar prioridades, comportamentos e formas de trabalhar diante de novas circunstâncias e exigências.',
    whyImportant: 'Ajuda a lidar com mudanças de processos, ferramentas e demandas, mantendo a capacidade de aprender e produzir.',
    whatHinders: 'Resistência a mudanças, dificuldade com novas ferramentas, atrasos e manutenção de práticas pouco adequadas.',
    howToDevelop: 'Compreender os objetivos das mudanças, aprender novos procedimentos, dividir adaptações em etapas e avaliar os resultados das novas abordagens.',
    recommendations: {
      emDesenvolvimento: 'Quando uma diretriz ou ferramenta for alterada, evite focar nas queixas ou na perda da rotina antiga. Liste os motivos pelos quais a mudança é necessária e dedique 30 minutos focados para aprender o novo sistema.',
      consistente: 'Apoie o processo de transição da sua equipe quando surgirem imprevistos. Desenvolva planos de contingência simples e mantenha flexibilidade para repactuar entregas com serenidade.',
      destaque: 'Você navega com agilidade em ambientes voláteis. Atue como agente de mudança, auxiliando na redução da ansiedade da equipe perante novas transformações tecnológicas ou organizacionais.'
    },
    actionTemplate: {
      objective: 'Reduzir o tempo de resposta e absorção perante mudanças de diretrizes ou tecnologias.',
      action: 'Mapear novas rotinas imediatamente após o anúncio de alterações e cumprir plano de aprendizado acelerado em até 7 dias.',
      frequency: 'A cada alteração de processos ou ferramentas.',
      indicator: 'Adoção plena de novas rotinas dentro dos prazos pactuados sem queda de produtividade.'
    }
  },
  {
    id: 11,
    name: 'Proatividade e Iniciativa',
    whatItIs: 'Capacidade de identificar necessidades, antecipar problemas e agir de forma responsável sem depender constantemente de instruções explícitas.',
    whyImportant: 'Favorece a autonomia, a prevenção de problemas, a identificação de oportunidades e a melhoria dos processos.',
    whatHinders: 'Dependência excessiva de instruções, demora para resolver problemas e perda de oportunidades de melhoria.',
    howToDevelop: 'Observar necessidades, propor soluções, antecipar riscos, tomar iniciativas compatíveis com suas responsabilidades e alinhar ações que dependam de autorização.',
    recommendations: {
      emDesenvolvimento: 'Não espere que um problema piore ou que alguém venha cobrar para que você tome uma providência. Identifique hoje uma pequena pendência que esteja no seu alcance e resolva-a por iniciativa própria.',
      consistente: 'Trabalhe na antecipação de riscos operacionais. Antes do início de cada semana ou projeto, mapeie possíveis gargalos futuros e prepare planos preventivos para neutralizá-los.',
      destaque: 'Seu senso de dono e iniciativa inspiram o ambiente. Continue canalizando essa energia para projetos estratégicos, garantindo sempre o devido alinhamento com os líderes e partes envolvidas.'
    },
    actionTemplate: {
      objective: 'Atuar de forma preventiva e autônoma na mitigação de riscos e identificação de melhorias.',
      action: 'Apresentar soluções estruturadas ao relatar problemas e executar iniciativas sob sua autonomia sem necessidade de cobrança.',
      frequency: 'Semanal.',
      indicator: 'Pelo menos 3 ações preventivas ou de melhoria implementadas por iniciativa própria a cada trimestre.'
    }
  },
  {
    id: 12,
    name: 'Aprendizagem Contínua',
    whatItIs: 'Disposição para adquirir conhecimentos, desenvolver habilidades, aprender com experiências e utilizar feedback para aprimorar o desempenho.',
    whyImportant: 'Ajuda a acompanhar mudanças, desenvolver novas capacidades e melhorar a qualidade do trabalho.',
    whatHinders: 'Resistência a feedback, falta de atualização e manutenção de dificuldades que poderiam ser corrigidas.',
    howToDevelop: 'Estabelecer metas de aprendizagem, buscar cursos e referências, solicitar feedback, praticar novos conhecimentos e avaliar os resultados.',
    recommendations: {
      emDesenvolvimento: 'Adote uma postura de abertura ao feedback: quando receber um apontamento, resista à tentação de se justificar; anote o aprendizado e defina uma ação de melhoria imediata para os próximos 15 dias.',
      consistente: 'Estruture um plano de estudos mensal com livros, artigos técnicos ou cursos relevantes para o seu setor. Aplique os novos conhecimentos em projetos práticos da rotina.',
      destaque: 'Você possui uma mentalidade de crescimento exemplar. Mantenha essa curiosidade intelectual ativa e compartilhe seus aprendizados com o time em pequenos momentos de troca de conhecimento.'
    },
    actionTemplate: {
      objective: 'Incorporar feedbacks e novos conhecimentos técnicos de forma contínua na rotina profissional.',
      action: 'Solicitar proativamente feedback trimestral a líderes ou pares e cumprir meta de leitura/estudo de ao menos 2h semanais.',
      frequency: 'Semanal e trimestral.',
      indicator: 'Conclusão de ciclos de aprendizado e aplicação demonstrável de novas práticas a cada 60 dias.'
    }
  }
];

export const COMPETENCE_QUESTIONS: CompetenceQuestion[] = [
  // Competência 1: Pensamento Analítico e Resolução de Problemas
  {
    id: 1,
    competenceId: 1,
    text: 'Quando enfrento um problema profissional, procuro identificar suas causas antes de definir uma solução.',
    isInverted: false
  },
  {
    id: 2,
    competenceId: 1,
    text: 'Analiso informações e comparo diferentes alternativas antes de concluir qual caminho seguir.',
    isInverted: false
  },
  {
    id: 3,
    competenceId: 1,
    text: 'Quando surge um problema, costumo aplicar a primeira solução que me vem à cabeça, sem investigar suas causas ou avaliar outras alternativas.',
    isInverted: true
  },

  // Competência 2: Tomada de Decisão
  {
    id: 4,
    competenceId: 2,
    text: 'Consigo avaliar as informações disponíveis e escolher um caminho de ação com responsabilidade.',
    isInverted: false
  },
  {
    id: 5,
    competenceId: 2,
    text: 'Mesmo diante de situações desafiadoras, consigo tomar decisões considerando os riscos e as consequências envolvidas.',
    isInverted: false
  },
  {
    id: 6,
    competenceId: 2,
    text: 'Mesmo quando disponho de informações suficientes para decidir, costumo adiar a decisão por receio de assumir a responsabilidade por uma escolha.',
    isInverted: true
  },

  // Competência 3: Pensamento Criativo e Inovação
  {
    id: 7,
    competenceId: 3,
    text: 'Procuro novas maneiras de executar tarefas e melhorar os resultados do meu trabalho.',
    isInverted: false
  },
  {
    id: 8,
    competenceId: 3,
    text: 'Consigo considerar diferentes perspectivas quando preciso encontrar uma solução para um desafio.',
    isInverted: false
  },
  {
    id: 9,
    competenceId: 3,
    text: 'Mesmo quando percebo que um método poderia ser melhorado, prefiro continuar utilizando a forma habitual de trabalhar.',
    isInverted: true
  },

  // Competência 4: Planejamento, Organização e Orientação para Resultados
  {
    id: 10,
    competenceId: 4,
    text: 'Organizo minhas atividades considerando prioridades, prazos e objetivos a alcançar.',
    isInverted: false
  },
  {
    id: 11,
    competenceId: 4,
    text: 'Acompanho o andamento das minhas tarefas para identificar desvios e garantir a conclusão das atividades.',
    isInverted: false
  },
  {
    id: 12,
    competenceId: 4,
    text: 'Frequentemente começo minhas atividades sem definir prioridades ou considerar os prazos necessários para concluí-las.',
    isInverted: true
  },

  // Competência 5: Comunicação Assertiva e Influência
  {
    id: 13,
    competenceId: 5,
    text: 'Expresso minhas opiniões e necessidades de maneira clara, objetiva e respeitosa.',
    isInverted: false
  },
  {
    id: 14,
    competenceId: 5,
    text: 'Procuro compreender o ponto de vista das outras pessoas antes de apresentar meus argumentos.',
    isInverted: false
  },
  {
    id: 15,
    competenceId: 5,
    text: 'Em situações profissionais, evito apresentar meu posicionamento quando existe a possibilidade de outras pessoas discordarem de mim.',
    isInverted: true
  },

  // Competência 6: Inteligência Emocional e Gestão de Conflitos
  {
    id: 16,
    competenceId: 6,
    text: 'Consigo manter o equilíbrio emocional quando enfrento pressão ou situações frustrantes no trabalho.',
    isInverted: false
  },
  {
    id: 17,
    competenceId: 6,
    text: 'Procuro resolver divergências por meio de conversas construtivas, concentrando-me nos fatos e nas soluções.',
    isInverted: false
  },
  {
    id: 18,
    competenceId: 6,
    text: 'Quando sou contrariado em uma situação profissional, tenho dificuldade para controlar minhas reações e manter uma conversa construtiva.',
    isInverted: true
  },

  // Competência 7: Empatia e Compreensão Interpessoal
  {
    id: 19,
    competenceId: 7,
    text: 'Procuro compreender as necessidades e perspectivas das pessoas antes de avaliar suas atitudes.',
    isInverted: false
  },
  {
    id: 20,
    competenceId: 7,
    text: 'Consigo ouvir opiniões diferentes das minhas sem desconsiderar o ponto de vista da outra pessoa.',
    isInverted: false
  },
  {
    id: 21,
    competenceId: 7,
    text: 'Quando discordo de alguém, costumo formar uma opinião sobre suas intenções antes de procurar compreender seu ponto de vista.',
    isInverted: true
  },

  // Competência 8: Colaboração, Cooperação e Construção de Vínculos
  {
    id: 22,
    competenceId: 8,
    text: 'Compartilho informações relevantes para ajudar a equipe a alcançar seus objetivos.',
    isInverted: false
  },
  {
    id: 23,
    competenceId: 8,
    text: 'Coopero com colegas e outras áreas para resolver problemas e concluir atividades em conjunto.',
    isInverted: false
  },
  {
    id: 24,
    competenceId: 8,
    text: 'Quando possuo informações que podem ajudar a equipe, frequentemente deixo de compartilhá-las e concentro meus esforços apenas nas minhas próprias tarefas.',
    isInverted: true
  },

  // Competência 9: Liderança e Desenvolvimento de Pessoas
  {
    id: 25,
    competenceId: 9,
    text: 'Quando preciso orientar outras pessoas, procuro esclarecer objetivos, expectativas e responsabilidades.',
    isInverted: false
  },
  {
    id: 26,
    competenceId: 9,
    text: 'Procuro oferecer orientações e feedbacks que ajudem outras pessoas a melhorar seu desempenho.',
    isInverted: false
  },
  {
    id: 27,
    competenceId: 9,
    text: 'Quando alguém tem dificuldade para executar uma tarefa, prefiro assumir o trabalho em vez de orientar a pessoa para que aprenda a realizá-lo.',
    isInverted: true
  },

  // Competência 10: Adaptabilidade e Gestão de Mudanças
  {
    id: 28,
    competenceId: 10,
    text: 'Consigo ajustar minhas prioridades e minha forma de trabalhar quando as circunstâncias mudam.',
    isInverted: false
  },
  {
    id: 29,
    competenceId: 10,
    text: 'Procuro aprender novos procedimentos e ferramentas quando eles são necessários para melhorar o trabalho.',
    isInverted: false
  },
  {
    id: 30,
    competenceId: 10,
    text: 'Mesmo quando um novo procedimento é necessário, tenho dificuldade para abandonar minha forma habitual de trabalhar.',
    isInverted: true
  },

  // Competência 11: Proatividade e Iniciativa
  {
    id: 31,
    competenceId: 11,
    text: 'Quando identifico um problema ou uma oportunidade de melhoria, procuro tomar iniciativas compatíveis com minhas responsabilidades.',
    isInverted: false
  },
  {
    id: 32,
    competenceId: 11,
    text: 'Antecipo necessidades e possíveis obstáculos para evitar atrasos e dificuldades no trabalho.',
    isInverted: false
  },
  {
    id: 33,
    competenceId: 11,
    text: 'Mesmo quando identifico algo que precisa ser feito, costumo esperar que alguém me dê uma instrução explícita antes de agir.',
    isInverted: true
  },

  // Competência 12: Aprendizagem Contínua
  {
    id: 34,
    competenceId: 12,
    text: 'Busco conhecimentos e experiências que contribuam para meu desenvolvimento profissional.',
    isInverted: false
  },
  {
    id: 35,
    competenceId: 12,
    text: 'Utilizo feedbacks e experiências anteriores para melhorar minha forma de trabalhar.',
    isInverted: false
  },
  {
    id: 36,
    competenceId: 12,
    text: 'Mesmo quando recebo um feedback pertinente sobre algo que preciso melhorar, costumo manter minha forma habitual de trabalhar sem experimentar os ajustes sugeridos.',
    isInverted: true
  }
];

export const LIKERT_OPTIONS = [
  { value: 1, label: 'Nunca', short: 'Nunca' },
  { value: 2, label: 'Raramente', short: 'Raramente' },
  { value: 3, label: 'Às vezes', short: 'Às vezes' },
  { value: 4, label: 'Frequentemente', short: 'Freq.' },
  { value: 5, label: 'Sempre', short: 'Sempre' }
];
