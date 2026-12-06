import { ModeProfile, TKIMode } from '../types/tki';

export const TKI_PROFILES: Record<TKIMode, ModeProfile> = {
  competing: {
    id: 'competing',
    code: 'CP',
    portugueseName: 'Competição',
    englishName: 'Competing',
    tagline: 'Assertivo & Focado em Resultados (Ganha - Perde / Win - Lose)',
    icon: 'Sword',
    color: {
      bg: 'bg-red-950/40',
      border: 'border-red-500/30',
      text: 'text-red-400',
      accent: '#EF4444',
      glow: 'rgba(239, 68, 68, 0.25)',
    },
    dimensions: {
      assertiveness: 'Alta',
      cooperativeness: 'Baixa',
      winLoseRatio: 'Ganha - Perde (Win - Lose)',
    },
    overview:
      'Estilo voltado para metas e resultados rápidos, com firmeza alta e defesa direta das próprias prioridades. Você usa argumentos claros, autoridade e rapidez para destravar decisões e garantir que a meta principal seja cumprida.',
    whenToUse: [
      'Em situações de crise, urgência prática ou risco imediato que pedem decisão rápida e sem hesitação.',
      'Ao colocar em prática mudanças difíceis, mas necessárias, como ajustes de equipe, cortes de custos ou regras de segurança.',
      'Para proteger o time ou o projeto contra abusos e pressões injustas de terceiros.',
      'Em temas técnicos críticos nos quais você domina o assunto e o resultado depende de seguir essa direção.',
    ],
    strengths: [
      'Capacidade firme de decidir e conduzir o grupo mesmo sob forte pressão.',
      'Defesa clara de padrões de qualidade e objetivos importantes.',
      'Agilidade para destravar impasses quando o time fica parado em dúvidas.',
      'Coragem para assumir decisões difíceis e lidar com conversas delicadas.',
    ],
    overuseRisks: [
      'Risco de centralizar demais: os colegas podem se sentir deixados de lado e parar de sugerir boas ideias.',
      'Queda na confiança aberta: parte do time passa a concordar apenas para evitar conflito, escondendo riscos reais.',
      'Desgaste acumulado nas relações e ressentimentos que aparecem depois.',
      'Perda de visão do conjunto ao ignorar efeitos colaterais percebidos por outras áreas.',
    ],
    underuseRisks: [
      'Dificuldade para sustentar limites e defender direitos legítimos diante de pressão.',
      'Adiamento de decisões duras, permitindo que problemas pequenos cresçam.',
      'Dificuldade para dizer "não", gerando sobrecarga e perda de autoridade no grupo.',
    ],
    levelInterpretations: {
      low: {
        levelTitle: 'Baixa Competição (Percentil 0% - 25% | Pontos 0 a 3)',
        meaning:
          'Você raramente recorre à autoridade formal, imposição ou firmeza unilateral para resolver discordâncias. Tende a hesitar em bater o martelo sozinho, preferindo esperar por consensos ou ceder para não parecer autoritário.',
        behaviorSigns: [
          'Dificuldade em dizer um "não" categórico mesmo quando demandas ultrapassam limites aceitáveis.',
          'Receio de ser rotulado como agressivo, arrogante ou insensível diante dos colegas.',
          'Risco de postergar decisões difíceis ou impopulares que protegeriam os resultados do negócio.',
          'Frustração acumulada ao ver boas propostas suas serem preteridas por pessoas que falam mais alto.',
        ],
        calibrationTip:
          'Pratique a assertividade respeitosa: expressar convicções necessárias e impor limites operacionais não é agressão, é zelar pela sustentabilidade do seu trabalho e da equipe.',
      },
      medium: {
        levelTitle: 'Competição Equilibrada (Percentil 25% - 75% | Pontos 4 a 8)',
        meaning:
          'Você utiliza a assertividade e a autoridade com equilíbrio e maturidade. Sabe sustentar posições firmes e assumir o leme em situações urgentes ou de alta relevância estratégica, sem atropelar o diálogo cotidiano.',
        behaviorSigns: [
          'Capacidade de defender convicções com clareza e dados sem transformar o debate em disputa pessoal.',
          'Coragem para assumir decisões difíceis em momentos de crise ou quando a equipe está paralisada.',
          'Respeito aos limites alheios, sem abrir mão das metas centrais do projeto.',
          'Transita com naturalidade para a negociação ou colaboração quando a urgência não é crítica.',
        ],
        calibrationTip:
          'Continue calibrando pelo contexto: sempre verifique se o momento exige diretividade imediata ou se há espaço para construir soluções com o grupo.',
      },
      high: {
        levelTitle: 'Alta Competição (Percentil 75% - 100% | Pontos 9 a 12)',
        meaning:
          'Competir é seu reflexo automático sob pressão. Você foca intensamente na vitória da sua tese e no atingimento rápido de metas, podendo recorrer com frequência a argumentos contundentes ou autoridade para vencer divergências.',
        behaviorSigns: [
          'Sensação persistente de que "se eu não assumir o controle total, o resultado não sairá com a qualidade exigida".',
          'Impaciência com reuniões longas de alinhamento quando você já tem clareza da solução ideal.',
          'Risco de os pares e liderados se calarem ou concordarem por receio de confrontá-lo.',
          'Dificuldade em identificar pontos cegos que poderiam ser alertados pela contraparte.',
        ],
        calibrationTip:
          'Faça uma pausa deliberada de 3 segundos antes de contra-argumentar. Convide ativamente a equipe: "Qual é o maior risco dessa minha rota sob a perspectiva de vocês?".',
      },
    },
    eiReflectionQuestions: [
      'Quando me sinto contrariado(a), qual emoção surge primeiro: irritação, ansiedade por controle ou receio de desrespeito?',
      'Estou defendendo o melhor para a organização ou alimentando o ego de precisar provar que estou certo(a)?',
      'Consigo fazer uma pausa de 3 segundos para escutar genuinamente a objeção antes de rebatê-la com veemência?',
    ],
    nvcActionSteps: [
      'Passo 1 (Observação): Exponha dados concretos sem adjetivos acusatórios ("O prazo contratual vence na sexta e ainda faltam 4 entregas críticas...").',
      'Passo 2 (Sentimento): Expresse com vulnerabilidade o que você sente ("...sinto apreensão quanto ao cumprimento de nossos compromissos institucionais...").',
      'Passo 3 (Necessidade): Evidencie a necessidade essencial compartilhada ("...porque prezo pela reputação e pela segurança de toda a equipe...").',
      'Passo 4 (Pedido): Faça solicitações específicas, realizáveis e com prazo fixado, em vez de comandos unilaterais arbitrários.',
    ],
    communicationTips: [
      'Controle o tom de voz e mantenha uma postura aberta para não colocar a outra pessoa na defensiva.',
      'Convide o time a apontar falhas logo cedo: "Quero ouvir que riscos vocês enxergam nesse caminho antes de fecharmos".',
      'Separe a pessoa do problema: critique processos e premissas, nunca o valor pessoal do colega.',
    ],
    collaborationTips: [
      {
        targetMode: 'collaborating',
        advice:
          'Tenha paciência para permitir uma análise mais profunda a quatro mãos; a solução ganha-ganha é muito mais sustentável.',
      },
      {
        targetMode: 'compromising',
        advice:
          'Identifique os pontos vitais inegociáveis, mas demonstre flexibilidade nos itens secundários para acelerar o desfecho.',
      },
      {
        targetMode: 'avoiding',
        advice:
          'Não eleve a pressão; crie um ambiente seguro e utilize perguntas abertas para que a pessoa se sinta encorajada a falar.',
      },
      {
        targetMode: 'accommodating',
        advice:
          'Estimule o outro a explicitar suas reais necessidades, evitando que ele ceda por medo e guarde insatisfação velada.',
      },
    ],
  },
  collaborating: {
    id: 'collaborating',
    code: 'CL',
    portugueseName: 'Colaboração',
    englishName: 'Collaborating',
    tagline: 'Integrativo & Soluções Criativas (Ganha - Ganha / Win - Win)',
    icon: 'Handshake',
    color: {
      bg: 'bg-emerald-950/40',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      accent: '#10B981',
      glow: 'rgba(16, 185, 129, 0.25)',
    },
    dimensions: {
      assertiveness: 'Alta',
      cooperativeness: 'Alta',
      winLoseRatio: 'Ganha - Ganha (Win - Win)',
    },
    overview:
      'Estilo altamente cooperativo e assertivo. Em vez de disputar fatias do bolo ou fazer concessões imediatas, você busca expandir o bolo, investigando as reais preocupações de todos para construir uma solução inovadora que atenda plenamente a ambos os lados.',
    whenToUse: [
      'Quando os interesses de ambas as partes são importantes demais para serem comprometidos por concessões rasas.',
      'Para mesclar percepções e saberes de pessoas com formações e visões distintas em projetos multidisciplinares.',
      'Quando o engajamento e a adesão genuína de todos são vitais para o sucesso da execução futura.',
      'Para transformar atritos em oportunidades de inovação e fortalecer vínculos de parceria a longo prazo.',
    ],
    strengths: [
      'Capacidade de produzir soluções criativas e de alta qualidade que superam a ideia original de cada parte.',
      'Fortalecimento mútuo de confiança, camaradagem e segurança psicológica nas equipes.',
      'Geração de compromisso duradouro, eliminando a resistência velada pós-reunião.',
      'Compreensão profunda das motivações e dinâmicas ocultas do negócio.',
    ],
    overuseRisks: [
      'Gastar tempo e energia demais discutindo detalhes de menor importância.',
      'Demorar para agir por tentar chegar a um consenso total quando uma decisão rápida bastava.',
      'Risco de desgaste e frustração quando o outro lado não quer ou não está aberto a cooperar.',
      'Dificuldade para fechar acordos práticos quando o prazo é muito curto.',
    ],
    underuseRisks: [
      'Perda frequente de oportunidades de criar soluções melhores em conjunto.',
      'Acordos rasos e frágeis que voltam a gerar atrito poucos dias depois.',
      'Baixo senso de parceria e distanciamento entre liderança e equipe.',
    ],
    levelInterpretations: {
      low: {
        levelTitle: 'Baixa Colaboração (Percentil 0% - 25% | Pontos 0 a 5)',
        meaning:
          'Você raramente investe tempo para investigar a fundo as preocupações mútuas e cocriar soluções conjuntas. Tende a preferir atalhos mais rápidos, como dividir concessões mecanicamente ou aceitar a imposição do outro.',
        behaviorSigns: [
          'Crença de que "discutir em profundidade demora demais e gera reuniões improdutivas".',
          'Tendência a se acomodar ou a fechar acordos superficiais que voltam a estourar semanas depois.',
          'Dificuldade em criar parcerias sinérgicas onde ambos os lados saiam fortalecidos.',
          'Sensação frequente de isolamento na resolução de problemas complexos.',
        ],
        calibrationTip:
          'Escolha um assunto estratégico esta semana e dedique 30 minutos exclusivamente para mapear as necessidades reais da outra parte antes de propor qualquer solução fechada.',
      },
      medium: {
        levelTitle: 'Colaboração Equilibrada (Percentil 25% - 75% | Pontos 6 a 9)',
        meaning:
          'Você demonstra excelente maturidade colaborativa. Reconhece o valor inestimável de uma solução ganha-ganha para questões cruciais, sem a ingenuidade de querer consenso unânime em assuntos operacionais rotineiros.',
        behaviorSigns: [
          'Sabe escutar com empatia e incorporar perspectivas complementares quando o tema é relevante.',
          'Não força reuniões exaustivas para assuntos banais que um meio-termo ou decisão rápida resolve.',
          'Gera comprometimento genuíno das pessoas na implementação dos acordos.',
          'Identifica com clareza quando a contraparte está de boa-fé ou quando tem postura competitiva.',
        ],
        calibrationTip:
          'Continue aplicando essa disciplina situacional: reserve a colaboração aprofundada para onde houver confiança, alto impacto e tempo disponível.',
      },
      high: {
        levelTitle: 'Alta Colaboração (Percentil 75% - 100% | Pontos 10 a 12)',
        meaning:
          'Você tem uma crença apaixonada na cooperação e tenta integrar todas as visões em absolutamente qualquer tema. Porém, isso pode gerar sobrecarga severa, lentidão no cronograma e exaustão por excesso de reuniões.',
        behaviorSigns: [
          'Inquietação com decisões rápidas que não tiveram a participação ampla de todos.',
          'Dificuldade para aceitar soluções práticas intermediárias, buscando sempre a opção ideal.',
          'Frustração profunda quando o outro lado age de forma puramente competitiva.',
          'Risco de sobrecarregar a própria agenda e a da equipe com reuniões longas demais.',
        ],
        calibrationTip:
          'Defina um tempo limite para discutir: combine um prazo para construir a solução juntos; se o modelo ideal não sair até lá, adote um acordo provisório que funcione.',
      },
    },
    eiReflectionQuestions: [
      'Estou exigindo consenso total até em assuntos simples que poderiam ser resolvidos com um acordo rápido?',
      'Consigo perceber quando o outro está apenas competindo ou quando há abertura real para construir juntos?',
      'Tenho paciência para acolher visões diferentes sem tentar encaixá-las à força no meu jeito de pensar?',
    ],
    nvcActionSteps: [
      'Passo 1 (Observação): Descreva o cenário sem julgamentos ("Queremos garantir estabilidade, mas temos duas propostas diferentes...").',
      'Passo 2 (Sentimento): Compartilhe seu interesse em resolver e eventuais preocupações com calma.',
      'Passo 3 (Necessidade): Identifique o que é essencial para cada lado (por exemplo: segurança técnica e agilidade para lançar).',
      'Passo 4 (Pedido): Construam juntos um teste menor que atenda aos dois pontos antes da implantação final.',
    ],
    communicationTips: [
      'Pratique escuta ativa profunda: sintetize com suas próprias palavras o que a outra parte disse antes de expor seu ponto.',
      'Faça perguntas catalisadoras: "Como poderíamos desenhar algo que respondesse à sua preocupação com custos e à minha com prazos?".',
      'Mantenha transparência sobre dados, critérios e limites orçamentários disponíveis.',
    ],
    collaborationTips: [
      {
        targetMode: 'competing',
        advice:
          'Demonstre que a colaboração atingirá o objetivo dele com mais solidez e rapidez, sem diminuir seu protagonismo.',
      },
      {
        targetMode: 'compromising',
        advice:
          'Convide a pessoa a não se conformar de imediato com a média e explorar uma terceira alternativa superior.',
      },
      {
        targetMode: 'avoiding',
        advice:
          'Reduza o estresse do encontro, agende conversas individuais e envie as pautas com antecedência para reflexão.',
      },
      {
        targetMode: 'accommodating',
        advice:
          'Deixe claro que a opinião dele é indispensável para você e que ele não precisa ceder para manter a harmonia.',
      },
    ],
  },
  compromising: {
    id: 'compromising',
    code: 'CO',
    portugueseName: 'Compromisso (Acordo)',
    englishName: 'Compromising',
    tagline: 'Meio-termo Prático & Concessões Mútuas (Cada um cede um pouco)',
    icon: 'Scale',
    color: {
      bg: 'bg-amber-950/40',
      border: 'border-amber-500/30',
      text: 'text-amber-400',
      accent: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.25)',
    },
    dimensions: {
      assertiveness: 'Média',
      cooperativeness: 'Média',
      winLoseRatio: 'Meio-termo (Concessão Mútua)',
    },
    overview:
      'Estilo equilibrado e pragmático focado em encontrar uma solução aceitável e rápida que satisfaça parcialmente a todos. Baseia-se no princípio de "dividir a diferença", onde ambas as partes abrem mão de algo para destravar o processo.',
    whenToUse: [
      'Quando as metas são importantes, mas não justificam o esforço e o tempo despendido em negociações exaustivas.',
      'Quando dois lados com forças equivalentes chegam a um impasse paralisante e precisam de avanço prático.',
      'Para alcançar soluções temporárias para problemas complexos sob restrições severas de cronograma.',
      'Como alternativa de contingência caso a tentativa de Colaboração ou Competição não tenha alcançado sucesso.',
    ],
    strengths: [
      'Agilidade e senso prático na resolução de conflitos corporativos.',
      'Percepção geral de equidade e equilíbrio ("ninguém levou tudo, ninguém ficou sem nada").',
      'Capacidade de manter o fluxo de trabalho em andamento contínuo sem rupturas relacionais.',
      'Excelente habilidade de negociação e barganha tática.',
    ],
    overuseRisks: [
      'Foco excessivo na barganha mecânica (50/50), esquecendo a busca de soluções mais estratégicas e inovadoras.',
      'Risco de gerar soluções medíocres ("nem carne, nem peixe") que frustram as partes no longo prazo.',
      'Incentivo à inflação de pedidos iniciais (as pessoas pedem o dobro esperando negociar pela metade).',
      'Descuido das causas profundas e estruturais do conflito que continuarão latentes.',
    ],
    underuseRisks: [
      'Dificuldade crônica em flexibilizar posturas, gerando bloqueios e lentidão desnecessária.',
      'Incapacidade de fazer trocas operacionais simples no dia a dia da gestão.',
      'Percepção de rigidez ou teimosia perante colegas e pares.',
    ],
    levelInterpretations: {
      low: {
        levelTitle: 'Baixo Compromisso (Percentil 0% - 25% | Pontos 0 a 4)',
        meaning:
          'Você tem resistência em fazer concessões intermediárias ou dividir a diferença. Tende a enxergar as situações de forma dicotômica ("ou é feito do jeito ideal, ou não vale a pena"), o que pode emperrar o andamento de projetos.',
        behaviorSigns: [
          'Desconforto em abrir mão de algum detalhe técnico para conseguir cumprir um prazo.',
          'Dificuldade para lidar com negociações e trocas comuns do ambiente de trabalho.',
          'Risco de gerar impasses demorados que travam a entrega de outras equipes.',
          'Pode ser visto por colegas como inflexível, teimoso ou perfeccionista.',
        ],
        calibrationTip:
          'Defina antes seus 2 pontos inegociáveis. No restante, exercite fazer concessões claras para manter o trabalho andando.',
      },
      medium: {
        levelTitle: 'Compromisso Equilibrado (Percentil 25% - 75% | Pontos 5 a 9)',
        meaning:
          'Você mostra senso prático e equilíbrio. Entende que um acordo funcional em que os dois lados cedem um pouco costuma ser a saída mais inteligente para destravar o dia a dia.',
        behaviorSigns: [
          'Facilidade para propor acordos justos em que cada lado dá um passo ao encontro do outro.',
          'Mantém o ritmo das entregas sem desgaste no clima nem paralisações.',
          'Sabe perceber quando o tempo curto não comporta longas discussões teóricas.',
          'Costuma ser visto como razoável, flexível e focado em soluções.',
        ],
        calibrationTip:
          'Sempre que fechar um acordo intermediário, combine uma data de revisão para conferir se o resultado ficou bom na prática.',
      },
      high: {
        levelTitle: 'Alto Compromisso (Percentil 75% - 100% | Pontos 10 a 12)',
        meaning:
          'Seu primeiro impulso diante de qualquer divergência é propor um meio-termo imediato. Embora isso destrave impasses depressa, há risco de fechar soluções medianas que não atacam a raiz do problema.',
        behaviorSigns: [
          'Pressa para dividir concessões apenas para encerrar o desconforto da discussão.',
          'Perda de chances de questionar premissas e encontrar soluções mais criativas para ambos.',
          'Risco de outros pedirem mais do que precisam sabendo que você vai negociar pela metade.',
          'Sensação posterior nos dois lados de que ninguém ficou totalmente atendido.',
        ],
        calibrationTip:
          'Antes de propor dividir a diferença, pergunte: "Se tivermos 10 minutos para buscar uma terceira saída melhor, o que podemos tentar antes de ceder?".',
      },
    },
    eiReflectionQuestions: [
      'Estou cedendo cedo demais só para evitar o desconforto de uma boa conversa difícil?',
      'O meio-termo combinado resolve mesmo o problema ou apenas empurra a questão para depois?',
      'Consigo perceber quando o assunto pede uma solução ganha-ganha e quando um acordo rápido basta?',
    ],
    nvcActionSteps: [
      'Passo 1 (Observação): Apresente o ponto de impasse e o tempo disponível com clareza.',
      'Passo 2 (Sentimento): Mostre disposição prática e respeito mútuo.',
      'Passo 3 (Necessidade): Deixe clara a necessidade de ritmo de entrega e equilíbrio entre os dois lados.',
      'Passo 4 (Pedido): Proponha uma troca direta: "Se eu flexibilizar o ponto A, você consegue atender ao ponto B?".',
    ],
    communicationTips: [
      'Proponha acordos com data de revisão combinada (por exemplo: testar por 30 dias e avaliar juntos).',
      'Evite olhar apenas para números ou porcentagens; considere também prioridades qualitativas na troca.',
      'Reconheça em voz alta quando a outra pessoa fizer uma concessão importante.',
    ],
    collaborationTips: [
      {
        targetMode: 'competing',
        advice:
          'Mostre um ganho claro e concreto para o outro lado, facilitando que aceite um acordo equilibrado.',
      },
      {
        targetMode: 'collaborating',
        advice:
          'Combine um limite de tempo: se a solução ideal não aparecer até a data definida, sigam com o acordo intermediário.',
      },
      {
        targetMode: 'avoiding',
        advice:
          'Ofereça opções de meio-termo pré-formatadas para que a pessoa escolha com menor esforço e sem medo de atrito.',
      },
      {
        targetMode: 'accommodating',
        advice:
          'Certifique-se de que a pessoa também receba contrapartidas justas, em vez de deixar que ela abra mão de tudo.',
      },
    ],
  },
  avoiding: {
    id: 'avoiding',
    code: 'AV',
    portugueseName: 'Evitação',
    englishName: 'Avoiding',
    tagline: 'Cautela Estratégica & Adiamento (Neutro / Recuo Estratégico)',
    icon: 'Shield',
    color: {
      bg: 'bg-slate-900/60',
      border: 'border-slate-500/30',
      text: 'text-slate-400',
      accent: '#94A3B8',
      glow: 'rgba(148, 163, 184, 0.25)',
    },
    dimensions: {
      assertiveness: 'Baixa',
      cooperativeness: 'Baixa',
      winLoseRatio: 'Neutro / Perde - Perde',
    },
    overview:
      'Estilo não-assertivo e não-cooperativo. A pessoa não persegue ativamente seus próprios interesses nem os do outro de imediato. Manifesta-se pelo adiamento diplomático da discussão, recuo estratégico ou neutralidade deliberada.',
    whenToUse: [
      'Quando o tema em questão é irrelevante ou existem assuntos muito mais prementes exigindo atenção imediata.',
      'Quando você percebe que não há chances reais de satisfazer suas preocupações no momento presente.',
      'Quando os custos e o dano potencial da confrontação superam amplamente os benefícios de sua resolução.',
      'Para permitir que as pessoas esfriem os ânimos, recuperem o equilíbrio emocional e a racionalidade.',
      'Quando outros indivíduos estão mais bem posicionados ou capacitados para resolver a discórdia.',
    ],
    strengths: [
      'Capacidade de poupar energia e não se desgastar com discussões sem resultado.',
      'Habilidade para esfriar conversas tensas por meio da pausa e da paciência.',
      'Prudência para administrar o tempo e escolher as conversas que realmente valem a pena.',
      'Postura serena que evita contágio emocional e ajuda a manter o ambiente estável.',
    ],
    overuseRisks: [
      'Acúmulo de conflitos mal resolvidos que ficam guardados e explodem em crises maiores depois.',
      'Impressão de omissão, falta de posicionamento ou recuo excessivo diante do time.',
      'Decisões tomadas sem a sua participação por falta de posicionamento no momento certo.',
      'Comunicação indireta e dificuldade para dar retornos francos e necessários.',
    ],
    underuseRisks: [
      'Desgaste constante por entrar em todas as disputas, inclusive em assuntos pequenos.',
      'Reações rápidas demais antes de reunir fatos e ouvir o contexto completo.',
      'Cansaço mental por não conseguir delegar ou deixar a poeira baixar antes de responder.',
    ],
    levelInterpretations: {
      low: {
        levelTitle: 'Baixa Evitação (Percentil 0% - 25% | Pontos 0 a 4)',
        meaning:
          'Você quase nunca recua, silencia ou adia uma discussão. Tende a abordar qualquer atrito no exato instante em que surge. Embora isso demonstre coragem, pode gerar exaustão contínua por "comprar todas as brigas", inclusive as banais.',
        behaviorSigns: [
          'Inquietação intensa diante de desacordos não resolvidos de imediato.',
          'Entrar em debates acalorados sobre temas de baixíssimo impacto estratégico.',
          'Insistir em discutir quando os ânimos da outra parte estão exaltados, agravando a tensão.',
          'Risco de cansaço mental próprio e da equipe por excesso de discussões de relacionamento.',
        ],
        calibrationTip:
          'Pratique a pausa de 24 horas: pergunte-se "Esse tema terá alguma relevância daqui a 3 meses?". Se a resposta for não, permita que a poeira assente antes de agir.',
      },
      medium: {
        levelTitle: 'Evitação Equilibrada (Percentil 25% - 75% | Pontos 5 a 8)',
        meaning:
          'Você demonstra excelente prudência emocional e senso tático de timing. Sabe selecionar quais batalhas merecem seu foco e não hesita em aguardar o momento ideal para conversar com serenidade.',
        behaviorSigns: [
          'Capacidade de dar um passo atrás para esfriar discussões explosivas.',
          'Discernimento claro entre temas prioritários que exigem firmeza e picuinhas secundárias.',
          'Não se deixa contaminar pelo calor do momento nem compra provocações baratas.',
          'Retoma o diálogo no momento oportuno com dados sólidos e clima favorável.',
        ],
        calibrationTip:
          'Ao adiar uma conversa sensível, sempre combine o momento de retorno: "Quero tratar disso com calma, vamos conversar amanhã às 14h", evitando que a pausa pareça indiferença.',
      },
      high: {
        levelTitle: 'Alta Evitação (Percentil 75% - 100% | Pontos 9 a 12)',
        meaning:
          'A evitação é sua rota de fuga automática perante o desconforto de qualquer atrito. Você prefere silenciar, mudar de assunto ou transferir a responsabilidade, deixando que divergências críticas acumulem sob a superfície.',
        behaviorSigns: [
          'Forte desconforto físico ou ansiedade perante a perspectiva de ter conversas difíceis.',
          'Acúmulo silencioso de insatisfações e mágoas que não são exteriorizadas.',
          'Decisões essenciais são tomadas por terceiros sem a sua contribuição porque você não se posicionou.',
          'Risco de a equipe interpretar a evitação como desinteresse, omissão ou falta de firmeza.',
        ],
        calibrationTip:
          'Quebre a barreira da evitação usando os 4 passos da CNV: inicie com um fato neutro ("Notei que temos duas ideias diferentes") e um pedido simples de diálogo de 15 minutos.',
      },
    },
    eiReflectionQuestions: [
      'Estou me esquivando por prudência estratégica ou por medo e desconforto emocional diante do confronto?',
      'O silêncio atual está ajudando a amadurecer a solução ou apenas tornando o problema insolúvel amanhã?',
      'Tenho clareza de qual o momento ideal e o prazo limite para trazer essa conversa de volta à mesa?',
    ],
    nvcActionSteps: [
      'Passo 1 (Observação): Identifique a saturação do momento sem fugir do compromisso ("Percebo que os ânimos estão alterados e estamos repetindo argumentos...").',
      'Passo 2 (Sentimento): Nomeie seu estado interno ("...sinto que estou perdendo a clareza para ponderar com a justiça necessária...").',
      'Passo 3 (Necessidade): Fundamente o pedido com a necessidade de lucidez e respeito mútuo.',
      'Passo 4 (Pedido): Proponha uma pausa estruturada: "Sugiro fazermos um intervalo e retomarmos amanhã às 10h com foco total".',
    ],
    communicationTips: [
      'Não confunda silêncio com abandono: informe previamente que está fazendo uma pausa programada.',
      'Use o tempo de distanciamento para organizar fatos, evidências e entender a ótica do outro.',
      'Seja honesto sobre os limites da sua autoridade no assunto.',
    ],
    collaborationTips: [
      {
        targetMode: 'competing',
        advice:
          'Defina claramente o horário da retração para que ele não entenda a pausa como desrespeito ou fuga deliberada.',
      },
      {
        targetMode: 'collaborating',
        advice:
          'Reconheça a intenção nobre do colega, mas explique que no momento falta maturidade ou clareza de escopo.',
      },
      {
        targetMode: 'compromising',
        advice:
          'Mostre que uma decisão apressada agora geraria retrabalho; uma pausa de 24h trará muito mais precisão.',
      },
      {
        targetMode: 'accommodating',
        advice:
          'Cuidado para que a evitação mútua não crie uma falsa paz superficial com problemas estruturais abafados.',
      },
    ],
  },
  accommodating: {
    id: 'accommodating',
    code: 'AC',
    portugueseName: 'Acomodação',
    englishName: 'Accommodating',
    tagline: 'Harmonia & Preservação de Relações (Perde - Ganha / Lose - Win)',
    icon: 'HeartHandshake',
    color: {
      bg: 'bg-indigo-950/40',
      border: 'border-indigo-500/30',
      text: 'text-indigo-400',
      accent: '#6366F1',
      glow: 'rgba(99, 102, 241, 0.25)',
    },
    dimensions: {
      assertiveness: 'Baixa',
      cooperativeness: 'Alta',
      winLoseRatio: 'Perde - Ganha (Lose - Win)',
    },
    overview:
      'Estilo não-assertivo e altamente cooperativo. Caracteriza-se por colocar as necessidades e os sentimentos do outro acima dos próprios interesses, buscando ativamente apaziguar tensões, cultivar a boa convivência e preservar a união do grupo.',
    whenToUse: [
      'Quando você percebe que a outra parte está certa ou tem um argumento consideravelmente melhor.',
      'Quando o tema em debate é infinitamente mais relevante para o outro do que para você pessoalmente.',
      'Para construir crédito social, demonstrar generosidade e fortalecer laços para projetos futuros.',
      'Quando preservar a paz e a estabilidade da equipe é mais prioritário do que a questão operacional pontual.',
      'Para permitir que liderados aprendam com as próprias experiências e erros dentro de um ambiente seguro.',
    ],
    strengths: [
      'Sensibilidade e empatia aguçadas, facilitando o acolhimento e a escuta.',
      'Habilidade para acalmar conflitos tensos por meio da gentileza e da flexibilidade.',
      'Espírito de equipe forte, colocando o bem do grupo acima do orgulho pessoal.',
      'Construção de parcerias duradouras baseadas em confiança e respeito mútuo.',
    ],
    overuseRisks: [
      'Acúmulo silencioso de mágoa e frustração por sentir que sua opinião acaba ficando em segundo plano.',
      'Perda de peso e autoridade no grupo quando a gentileza é confundida com falta de firmeza.',
      'Deixar de compartilhar boas ideias que poderiam evitar erros no projeto.',
      'Aceitar sobrecargas ou comportamentos abusivos sem impor limites claros.',
    ],
    underuseRisks: [
      'Dificuldade para reconhecer erros próprios e pouca abertura para aceitar o ponto de vista do outro.',
      'Impressão de frieza, rigidez e pouco cuidado com o bem-estar da equipe.',
      'Desgastes frequentes por insistência em detalhes secundários que cansam o ambiente.',
    ],
    levelInterpretations: {
      low: {
        levelTitle: 'Baixa Acomodação (Percentil 0% - 25% | Pontos 0 a 2)',
        meaning:
          'Você raramente abre mão das suas preferências ou opiniões apenas para preservar a harmonia com a outra pessoa. Ceder costuma ser difícil, o que às vezes transmite rigidez ou apego excessivo à própria razão.',
        behaviorSigns: [
          'Sensação de "derrota" ou perda de autoridade toda vez que precisa acolher a sugestão alheia.',
          'Resistência em admitir que o colega tem uma solução melhor ou mais adequada para o momento.',
          'Pouca atenção às necessidades emocionais, ao reconhecimento ou aos anseios da equipe.',
          'Dificuldade em construir "crédito social" por meio de concessões generosas.',
        ],
        calibrationTip:
          'Exercite a concessão intencional: quando um assunto for muito mais relevante para o colega do que para você, diga abertamente: "Isso é vital para você e confio no seu critério, apoio a sua decisão".',
      },
      medium: {
        levelTitle: 'Acomodação Equilibrada (Percentil 25% - 75% | Pontos 3 a 7)',
        meaning:
          'Você equilibra com sabedoria a generosidade interpessoal e a defesa de suas prioridades essenciais. Sabe ser empático, flexível e acolhedor quando a coesão é importante, sem se anular ou perder o rumo.',
        behaviorSigns: [
          'Capacidade de ceder com desapego quando percebe que a outra parte possui a visão mais fundamentada.',
          'Cultiva um clima de respeito mútuo e reciprocidade sadia nas relações profissionais.',
          'Sabe dizer "não" com firmeza e elegância quando pedidos ultrapassam seus limites aceitáveis.',
          'Constrói parcerias leais e duradouras dentro e fora da organização.',
        ],
        calibrationTip:
          'Mantenha essa presença generosa: continue validando as contribuições dos colegas e promovendo a segurança psicológica no seu ambiente.',
      },
      high: {
        levelTitle: 'Alta Acomodação (Percentil 75% - 100% | Pontos 8 a 12)',
        meaning:
          'Acomodar é seu reflexo primordial para evitar desentendimentos ou rejeição. Você tende a ceder prontamente e colocar as necessidades de todos à frente das suas, o que gera sobrecarga crônica e ressentimento velado.',
        behaviorSigns: [
          'Medo constante de desagradar, criar mal-estar ou ser considerado "difícil de lidar".',
          'Concordar verbalmente com decisões que você desaprova internamente por receio de conflito.',
          'Sensação de cansaço e frustração de "sempre abrir mão de tudo enquanto os outros impõem a vontade deles".',
          'Risco de terceiros se aproveitarem da sua generosidade e transferirem demandas excessivas para você.',
        ],
        calibrationTip:
          'Antes de concordar automaticamente com um pedido, pergunte a si mesmo: "Ao dizer sim para essa pessoa, estou dizendo não para as minhas prioridades vitais?". Pratique estabelecer limites saudáveis.',
      },
    },
    eiReflectionQuestions: [
      'Estou cedendo por genuína generosidade ou por medo velado de ser rejeitado(a) ou criticado(a)?',
      'Minha concordância rápida está construindo harmonia real ou apenas uma calma aparente com mágoa represada?',
      'Se esse projeto der errado, vou me arrepender de não ter defendido a minha proposta com firmeza?',
    ],
    nvcActionSteps: [
      'Passo 1 (Observação): Valide explicitamente o ponto de vista da outra parte com precisão.',
      'Passo 2 (Sentimento): Comunique seu desejo de colaborar e manter a sinergia.',
      'Passo 3 (Necessidade): Estabeleça uma linha clara sobre quais necessidades básicas continuam precisando de atenção.',
      'Passo 4 (Pedido): Combine critérios de acompanhamento ("Eu apoio a sua ideia integralmente agora, e peço que façamos uma revisão conjunta daqui a 15 dias").',
    ],
    communicationTips: [
      'Ao concordar, explicite seus motivos nobres em vez de parecer omisso ou desinteressado.',
      'Treine a expressão de discordâncias suaves com tom acolhedor: "Eu compreendo seu ponto, e quero acrescentar uma preocupação...".',
      'Defina seus limites não-negociáveis antes de entrar em discussões sensíveis.',
    ],
    collaborationTips: [
      {
        targetMode: 'competing',
        advice:
          'Não ceda automaticamente; garanta que sua concessão seja valorizada e reconhecida como um ato estratégico deliberado.',
      },
      {
        targetMode: 'collaborating',
        advice:
          'Compartilhe suas ideias abertamente; um colaborador sincero deseja ouvir a sua contribuição genuína.',
      },
      {
        targetMode: 'compromising',
        advice:
          'Exija que a contraparte também ofereça uma parcela de esforço em vez de assumir todo o fardo da concessão.',
      },
      {
        targetMode: 'avoiding',
        advice:
          'Incentive o colega a se expressar, demonstrando que você está pronto(a) para acolher o que ele tem a dizer.',
      },
    ],
  },
};
