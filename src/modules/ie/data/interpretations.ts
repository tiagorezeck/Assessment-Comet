import { DimensionId, ClassificationBand, DimensionInterpretation } from '../types/assessment';

export const METAPHORS: Record<DimensionId, { name: string; tag: string; explanation: string }> = {
  autoconsciencia: {
    name: 'Bússola Emocional',
    tag: 'Autopercepção e Clareza Interna',
    explanation: 'Assim como uma bússola indica o norte magnético sob qualquer condição, a autoconsciência fornece as coordenadas dos seus sentimentos, reações e limites reais antes de você tomar qualquer decisão.'
  },
  gestao: {
    name: 'Farol na Tempestade',
    tag: 'Equilíbrio e Autocontrole sob Pressão',
    explanation: 'Como um farol que permanece firme e lúcido em meio a mares revoltos, a gestão das emoções sustenta a serenidade, prevenindo reações impulsivas e guiando suas condutas em momentos de estresse.'
  },
  automotivacao: {
    name: 'Jornada ao Horizonte',
    tag: 'Propósito, Resiliência e Foco Contínuo',
    explanation: 'Como quem caminha rumo a um horizonte distante mantendo o passo firme mesmo diante de terrenos íngremes, a automotivação sustenta a disciplina diária e o aprendizado com os obstáculos.'
  },
  empatia: {
    name: 'Ponte entre Perspectivas',
    tag: 'Sintonia, Escuta e Consideração do Outro',
    explanation: 'Como uma ponte que conecta duas margens separadas por um abismo, a empatia liga o seu universo interior ao dos outros, permitindo compreender motivações e necessidades distintas das suas.'
  },
  habilidades_sociais: {
    name: 'Rede de Conexões',
    tag: 'Articulação, Cooperação e Diálogo Construtivo',
    explanation: 'Como uma malha tecida com fios interdependentes, as habilidades sociais orquestram a cooperação, transformam divergências em aprendizado mútuo e mobilizam grupos em torno de propósitos compartilhados.'
  }
};

export const INTERPRETATIONS: Record<DimensionId, Record<ClassificationBand, DimensionInterpretation>> = {
  // ==========================================
  // DIMENSÃO 1: AUTOCONSCIÊNCIA (Bússola Emocional)
  // ==========================================
  autoconsciencia: {
    'Muito baixo': {
      oQueSugere: 'O resultado sugere que você tende a viver as emoções de forma difusa ou tardia, percebendo o impacto emocional apenas após ter reagido impulsivamente ou sofrido desgastes intensos. Há dificuldade habitual em nomear o que sente e em rastrear os gatilhos que antecedem momentos de estresse.',
      oQuePreservar: [
        'A espontaneidade nas interações do dia a dia.',
        'A disposição para vivenciar experiências sem excesso de racionalização inicial.'
      ],
      oQueDesenvolver: [
        'Capacidade de registrar e nomear emoções básicas em tempo real.',
        'Identificação prévia de situações gatilho que disparam ansiedade ou irritabilidade.',
        'Pausas deliberadas antes de respostas verbais ou tomadas de decisão sob tensão.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Em conversas familiares difíceis, interromper discussões assim que notar tensão corporal e fazer três respirações conscientes antes de continuar.',
        profissional: 'Antes de responder a um e-mail desafiador ou entrar em reunião tensa, notar a própria postura física e checar mentalmente o estado emocional dominante.'
      },
      recomendacoes: [
        'Mantenha um diário rápido de três linhas no fim do dia: o que senti hoje, em qual situação e como reagi.',
        'Pratique o "check-in corporal" de 60 segundos três vezes ao dia para checar mandíbula travada, respiração curta ou ombros tensos.',
        'Ao sentir incômodo, pergunte a si mesmo: "qual é o nome exato do que estou sentindo agora?" (raiva, medo, decepção, cansaço).'
      ],
      perguntaReflexao: 'Quais sinais físicos o seu corpo costuma emitir momentos antes de você perder a paciência ou se fechar em uma conversa?'
    },
    'Baixo': {
      oQueSugere: 'O resultado sugere que você reconhece suas emoções quando elas já estão em intensidade elevada, mas nem sempre compreende a tempo o que as disparou. Pode haver hesitação em reconhecer limitações pessoais ou tendência a agir no "piloto automático" durante rotinas exaustivas.',
      oQuePreservar: [
        'A clareza prática em situações calmas e rotineiras.',
        'O reconhecimento honesto de que nem sempre é fácil monitorar os sentimentos.'
      ],
      oQueDesenvolver: [
        'Percepção precoce de oscilações de humor antes do estresse atingir o ápice.',
        'Mapeamento dos padrões recorrentes que drenam sua energia ou paciência.',
        'Alinhamento lúcido entre autoexpectativas e as demandas reais da rotina.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Identificar quando a irritação com pequenos detalhes em casa é, na verdade, reflexo de cansaço acumulado.',
        profissional: 'Reconhecer em quais etapas de projetos você se sente mais inseguro ou sobrecarregado para ajustar o planejamento com antecedência.'
      },
      recomendacoes: [
        'Crie lembretes visuais ou alarmes suaves para fazer pausas conscientes no meio da jornada de trabalho.',
        'Liste suas três maiores forças e três limitações que mais costumam gerar atrito nas suas entregas.',
        'Observe em quais momentos do dia você costuma estar mais vulnerável à impaciência.'
      ],
      perguntaReflexao: 'De que maneira as suas emoções não verbalizadas têm influenciado silenciosamente suas decisões cotidianas?'
    },
    'Em desenvolvimento': {
      oQueSugere: 'O resultado indica uma autopercepção em amadurecimento consistente. Você já identifica com clareza a maioria dos seus estados emocionais e reconhece boa parte dos seus gatilhos, embora em situações de sobrecarga extrema ainda possa ser surpreendido por reações impulsivas.',
      oQuePreservar: [
        'A capacidade já conquistada de reconhecer forças e vulnerabilidades pessoais.',
        'A postura reflexiva após momentos desafiadores.'
      ],
      oQueDesenvolver: [
        'Refinamento do vocabulário emocional para além do binômio "bem/mal".',
        'Detecção das microexpressões e sensações sutis que precedem o desgaste emocional.',
        'Capacidade de alinhar expectativas internas com a realidade prática sem autocrítica excessiva.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Nomear com precisão o que está sentindo para parceiros ou amigos antes que o mal-estar se transforme em afastamento.',
        profissional: 'Expressar claramente aos colegas quais condições de trabalho potencializam sua produtividade e quais geram ruído desnecessário.'
      },
      recomendacoes: [
        'Aprofunde a análise de causa-efeito: quando algo incomodar, pergunte o "porquê" até chegar à crença ou valor subjacente.',
        'Peça feedback confidencial a uma pessoa de confiança sobre como você costuma transparecer suas emoções sob pressão.',
        'Estabeleça rituais de descompressão entre compromissos para não carregar a tensão de um contexto para o outro.'
      ],
      perguntaReflexao: 'Qual é o gatilho emocional mais previsível na sua rotina que você ainda não aprendeu a desarmar antes de explodir?'
    },
    'Alto': {
      oQueSugere: 'O resultado sugere um elevado nível de autopercepção. Você identifica com rapidez e precisão suas emoções, compreende os motivos subjacentes às suas reações e tem uma leitura madura de suas forças e limitações, utilizando essa clareza como bússola para agir com ponderação.',
      oQuePreservar: [
        'A lucidez na autoavaliação e a sintonia fina com seus estados internos.',
        'A capacidade de discernir quando o julgamento está sendo enviesado por uma emoção passageira.'
      ],
      oQueDesenvolver: [
        'Cuidado para que a autoanálise contínua não se transforme em hiper-racionalização ou paralisia.',
        'Compartilhar insights sobre autoconsciência de forma acolhedora com equipes e familiares.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Prever quando necessita de recolhimento para recarregar as energias sem gerar sensação de rejeição nas pessoas próximas.',
        profissional: 'Assumir tarefas desafiadoras com consciência exata de quais competências próprias acionar e onde pedir apoio especializado.'
      },
      recomendacoes: [
        'Utilize sua autoconsciência para modelar posturas de transparência em ambientes de equipe.',
        'Pratique a autoaceitação generosa diante dos momentos em que, mesmo ciente da emoção, não agir com perfeição.',
        'Documente aprendizados sobre suas fases de maior criatividade e rendimento ao longo dos meses.'
      ],
      perguntaReflexao: 'Como transformar a sua clareza interior em um recurso ainda mais ativo para inspirar e orientar quem está ao seu redor?'
    },
    'Muito alto': {
      oQueSugere: 'O resultado mostra uma autoconsciência muito bem desenvolvida. Você percebe com clareza seus sentimentos, motivos e padrões de reação no momento em que acontecem, além de reconhecer com serenidade seus pontos fortes e limites.',
      oQuePreservar: [
        'O domínio sobre sua conversa interna e a clareza para identificar o que está sentindo na hora.',
        'A postura humilde de continuar atento ao estresse, sem achar que está imune a ele.'
      ],
      oQueDesenvolver: [
        'Flexibilidade em situações confusas em que sentimentos opostos aparecem ao mesmo tempo.',
        'Apoio próximo para ajudar outras pessoas a desenvolverem essa mesma percepção sobre si.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Ajudar a manter o equilíbrio na família ou entre amigos, oferecendo clareza sem impor sua leitura aos outros.',
        profissional: 'Conduzir conversas e negociações difíceis com autocontrole, trazendo calma para o grupo.'
      },
      recomendacoes: [
        'Use essa clareza para orientar colegas ou pessoas próximas a reconhecerem seus próprios sinais emocionais.',
        'Observe se a atenção constante às emoções não está virando cobrança exagerada para estar sempre equilibrado.',
        'Teste sua calma em contextos novos e imprevisíveis para continuar aprendendo sobre si.'
      ],
      perguntaReflexao: 'Como você pode usar essa clareza sobre o que sente para ajudar as pessoas ao seu redor a se sentirem mais seguras?'
    }
  },

  // ==========================================
  // DIMENSÃO 2: GESTÃO DAS EMOÇÕES (Farol na Tempestade)
  // ==========================================
  gestao: {
    'Muito baixo': {
      oQueSugere: 'O resultado sugere dificuldade frequente para segurar impulsos e manter a calma diante de pressões ou frustrações. Situações difíceis tendem a gerar reações maiores do que você gostaria, arrependimento depois e a sensação de ficar tomado pela emoção por um bom tempo.',
      oQuePreservar: [
        'A entrega autêntica e a energia que você coloca no que vive.',
        'O desejo sincero de encontrar formas mais equilibradas de lidar com momentos tensos.'
      ],
      oQueDesenvolver: [
        'Técnicas simples de pausa e respiração para interromper o impulso imediato de resposta.',
        'Mais tolerância ao desconforto e à frustração, sem partir para ataques verbais ou se fechar de forma brusca.',
        'Aprender a reinterpretar a situação para não tratar contratempos pontuais como problemas sem solução.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Ao sentir raiva em casa, afastar-se por 10 minutos avisando com respeito: "estou irritado agora, vou tomar um ar e já conversamos com calma".',
        profissional: 'Diante de uma crítica dura ou cobrança que pareça injusta, esperar pelo menos 1 hora antes de escrever qualquer resposta.'
      },
      recomendacoes: [
        'Use a regra dos 10 segundos: respire fundo e devagar antes de responder em qualquer conversa tensa.',
        'Pratique atividade física com regularidade como forma essencial de aliviar a tensão acumulada no corpo.',
        'Identifique o primeiro sinal físico da raiva (calor no peito, mãos fechadas) e use esse aviso para desacelerar.'
      ],
      perguntaReflexao: 'Qual preço você tem pagado nas suas relações pessoais e no trabalho quando deixa o impulso falar mais alto?'
    },
    'Baixo': {
      oQueSugere: 'O resultado sugere que, embora você consiga manter a calma em cenários familiares, sua estabilidade emocional oscila sensivelmente sob pressão prolongada ou quando contrariado. Pode levar tempo considerável para recuperar o equilíbrio após um desentendimento.',
      oQuePreservar: [
        'O esforço consciente para não descarregar frustrações em quem não tem relação com o problema.',
        'A capacidade de reconhecer excessos após o momento de exaltação ter passado.'
      ],
      oQueDesenvolver: [
        'Velocidade de recuperação emocional (resiliência ativa pós-crise).',
        'Capacidade de separar fatos objetivos de interpretações dramáticas geradas pela raiva.',
        'Flexibilidade para buscar planos alternativos quando as coisas não saem como planejado.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Evitar discutir assuntos financeiros ou de convivência no final de dias exaustivos.',
        profissional: 'Quando um projeto sofrer cancelamento ou mudança brusca, focar as próximas ações imediatas em vez de ruminar o ocorrido.'
      },
      recomendacoes: [
        'Desenvolva um ritual de transição pós-estresse (caminhada curta, lavar o rosto com água fria, escutar música relaxante).',
        'Adote o exercício mental de se perguntar: "isso terá a mesma gravidade daqui a um ano?".',
        'Treine a postergação intencional de decisões cruciais para períodos em que o humor esteja neutro e descansado.'
      ],
      perguntaReflexao: 'O que você costuma fazer que ajuda a prolongar seu estado de irritação em vez de acelerar o seu restabelecimento?'
    },
    'Em desenvolvimento': {
      oQueSugere: 'O resultado aponta para um equilíbrio emocional em fase madura de consolidação. Na maioria das circunstâncias normais de pressão você consegue conter impulsos e agir com civilidade, mas situações muito inesperadas ou de provocação pessoal ainda testam seus limites.',
      oQuePreservar: [
        'O autocontrole já demonstrado em reuniões e conversas de trabalho rotineiras.',
        'A habilidade de reorientar a atenção para a resolução do problema após o primeiro impacto.'
      ],
      oQueDesenvolver: [
        'Proteção para não absorver o clima pesado ou o pessimismo do ambiente.',
        'Equilíbrio emocional verdadeiro, evitando apenas engolir a raiva para não mostrar (o que acaba virando tensão física ou cansaço).',
        'Atenção ao tom de voz e à postura corporal no meio de discussões difíceis.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Manter a serenidade durante birras de filhos ou cobranças de familiares com base na escuta paciente.',
        profissional: 'Mediar discussões entre colegas de equipe sem tomar partidos emocionais nem demonstrar irritação visível.'
      },
      recomendacoes: [
        'Pratique a técnica da "terceira pessoa": descreva a situação estressante mentalmente como se você fosse um observador neutro.',
        'Identifique válvulas de escape saudáveis para processar sentimentos represados ao longo da semana.',
        'Substitua a repressão pela modulação: expresse o descontentamento de forma firme, porém serena e respeitosa.'
      ],
      perguntaReflexao: 'Qual ambiente ou tipo de comportamento alheio ainda tem o poder de derrubar a sua calma com maior facilidade?'
    },
    'Alto': {
      oQueSugere: 'O resultado reflete sólida competência de gestão emocional. Você preserva a clareza de raciocínio sob pressão, administra frustrações com maturidade e tem facilidade para retomar o centro após atritos, agindo como elemento apaziguador e lúcido no ambiente.',
      oQuePreservar: [
        'A presença serena diante de crises e a capacidade de acalmar pessoas ao seu redor.',
        'A disciplina em adiar respostas quando os ânimos estão exaltados.'
      ],
      oQueDesenvolver: [
        'Atenção para que a compostura aparente não impeça a expressão de sentimentos autênticos e limites necessários.',
        'Compreensão com pessoas que possuem menor capacidade autorregulatória, evitando julgamentos severos.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Ser um suporte seguro e equilibrado para a família em momentos de luto, perda ou incerteza financeira.',
        profissional: 'Conduzir crises operacionais e prazos apertados transmitindo confiança e clareza de prioridades aos liderados.'
      },
      recomendacoes: [
        'Valide suas emoções em espaços seguros para não acumular uma carga invisível de autocontrole.',
        'Ajude sua equipe a estruturar protocolos de gestão de estresse em períodos de alta demanda.',
        'Use sua estabilidade como catalisador de inovação e solução colaborativa de conflitos.'
      ],
      perguntaReflexao: 'Sua serenidade sob pressão nasce de um equilíbrio interior genuíno ou de um esforço excessivo para não decepcionar os outros?'
    },
    'Muito alto': {
      oQueSugere: 'O resultado indica um autocontrole e equilíbrio emocional percebidos em grau excepcional. Você lida com volatilidade e contratempos com serenidade admirável, reorienta planos rapidamente sem perder a compostura e recupera seu centramento com extraordinária velocidade.',
      oQuePreservar: [
        'O domínio exemplar sobre as próprias reações mesmo sob provocações diretas.',
        'A clareza estratégica preservada nos momentos mais agudos de incerteza.'
      ],
      oQueDesenvolver: [
        'Evitar parecer indiferente, distante ou frio perante o sofrimento e a ansiedade dos outros.',
        'Permitir-se expressar vulnerabilidade e pedir apoio quando o peso também estiver excessivo para você.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Gerenciar conflitos familiares profundos com sabedoria, promovendo o perdão e o diálogo pacífico.',
        profissional: 'Comandar posições de alta responsabilidade executiva ou gestão de incidentes críticos com tranquilidade inabalável.'
      },
      recomendacoes: [
        'Demonstre calor humano e acolhimento explícito, para que a sua firmeza não soe como frieza emocional.',
        'Compartilhe deliberadamente suas práticas de regulação emocional com novos profissionais e líderes em formação.',
        'Esteja atento para não assumir a carga emocional alheia apenas porque você é capaz de suportá-la.'
      ],
      perguntaReflexao: 'De que maneira você pode equilibrar sua serenidade inabalável com a expressão autêntica de afeto e proximidade humana?'
    }
  },

  // ==========================================
  // DIMENSÃO 3: AUTOMOTIVAÇÃO (Jornada ao Horizonte)
  // ==========================================
  automotivacao: {
    'Muito baixo': {
      oQueSugere: 'O resultado sugere dependência pronunciada de incentivos externos, cobranças ou prazos emergenciais para agir. Há tendência a paralisar diante de obstáculos, adiar tarefas complexas por falta de disposição imediata e desanimar rapidamente perante erros.',
      oQuePreservar: [
        'A capacidade de reconhecer quando a energia está baixa sem tentar forçar artificialmente.',
        'O respeito aos próprios limites de estafa e descanso.'
      ],
      oQueDesenvolver: [
        'Disciplina apoiada em pequenos hábitos diários, sem depender de animação momentânea.',
        'Capacidade de dividir metas grandes em passos menores que possam ser feitos logo.',
        'Construção de motivação própria, sem precisar sempre de elogios ou cobrança de fora.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Começar uma rotina de autocuidado com apenas 10 minutos por dia, em vez de metas difíceis de manter.',
        profissional: 'Usar blocos de 25 minutos de foco sem celular (método Pomodoro) para destravar tarefas que geram resistência.'
      },
      recomendacoes: [
        'Ligue cada tarefa difícil a um resultado concreto que faça sentido para você.',
        'Afaste as três maiores distrações da sua mesa durante a primeira hora da manhã.',
        'Reconheça pequenas vitórias do dia para manter a sensação de avanço contínuo.'
      ],
      perguntaReflexao: 'O que você deixaria de adiar hoje se confiasse mais na constância do que na vontade do momento?'
    },
    'Baixo': {
      oQueSugere: 'O resultado indica que sua motivação oscila bastante conforme o humor do dia ou o retorno imediato que você recebe. Quando surgem barreiras logo no início, a tendência a adiar ou desanimar pode atrapalhar a conclusão de metas importantes.',
      oQuePreservar: [
        'O entusiasmo sincero que aparece quando um projeto desperta seu interesse.',
        'A busca por sentido no que você escolhe fazer.'
      ],
      oQueDesenvolver: [
        'Fôlego para atravessar partes mais repetitivas que sustentam resultados de longo prazo.',
        'Paciência para abrir mão de distrações imediatas por conquistas mais consistentes.',
        'Lidar com erros como retorno prático para ajustar a rota, e não como sinal de incapacidade.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Manter a regularidade em planos de médio prazo (estudos, finanças) mesmo quando o resultado não aparece toda semana.',
        profissional: 'Entregar projetos com capricho até o último detalhe, sem perder o ritmo na reta final.'
      },
      recomendacoes: [
        'Escolha na véspera a tarefa mais importante do dia seguinte e comece por ela antes de abrir mensagens ou redes sociais.',
        'Monte um quadro simples e visível com seus objetivos centrais para os próximos meses.',
        'Compartilhe seus compromissos da semana com alguém de confiança para ajudar a manter a constância.'
      ],
      perguntaReflexao: 'Quais justificativas você tem dado a si mesmo para abandonar planos importantes diante dos primeiros obstáculos?'
    },
    'Em desenvolvimento': {
      oQueSugere: 'O resultado indica uma automotivação firme na maior parte da rotina. Você toma iniciativa, cumpre prazos e mantém o foco mesmo sem cobrança externa o tempo todo, embora imprevistos mais duros ou projetos muito longos ainda exijam esforço extra para segurar o ânimo.',
      oQuePreservar: [
        'A capacidade de seguir firme nos objetivos mesmo depois de semanas cansativas.',
        'A atitude de procurar aprendizado nos erros em vez de ficar buscando culpados.'
      ],
      oQueDesenvolver: [
        'Clareza de direção mesmo em fases em que os resultados demoram a aparecer.',
        'Metas desafiadoras na medida certa para evitar acomodação.',
        'Cuidado para não se esgotar, dosando a energia para uma jornada longa em vez de gastar tudo em arrancadas curtas.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Retomar projetos pessoais ou hábitos saudáveis depois de uma semana corrida de imprevistos.',
        profissional: 'Manter o ritmo das entregas mesmo quando colegas ou clientes demoram para dar retorno.'
      },
      recomendacoes: [
        'Revise a cada três meses se suas tarefas diárias ainda conversam com o que você quer para os próximos anos.',
        'Troque "tenho que fazer isso" por "escolho fazer isso porque valorizo onde quero chegar".',
        'Inclua aos poucos desafios que ampliem sua confiança na própria capacidade de realizar.'
      ],
      perguntaReflexao: 'Qual objetivo importante para sua vida está parado apenas porque exige constância antes de mostrar resultado?'
    },
    'Alto': {
      oQueSugere: 'O resultado mostra alta automotivação. Você toma iniciativa, mantém foco nos resultados, persiste diante de contratempos e busca soluções práticas, o que movimenta seu próprio trabalho e costuma animar quem está por perto.',
      oQuePreservar: [
        'A iniciativa própria e a persistência para encontrar saídas.',
        'A disciplina de esperar por resultados maiores no médio e longo prazo sem perder o rumo.'
      ],
      oQueDesenvolver: [
        'Cuidado com a impaciência diante de pessoas que têm um ritmo de trabalho mais lento.',
        'Atenção para não ignorar sinais de cansaço físico em nome da produtividade.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Alcançar metas de saúde, finanças ou estudos com autonomia.',
        profissional: 'Pegar projetos pouco definidos do zero e transformá-los em entregas concretas sem depender de cobrança.'
      },
      recomendacoes: [
        'Reserve momentos planejados de descanso, tratando a recuperação como parte de um ritmo saudável e duradouro.',
        'Ajuste o jeito de cobrar e engajar colegas para que se sintam motivados, e não pressionados demais.',
        'Ajude a criar ambientes em que outras pessoas também tenham autonomia para propor e fazer.'
      ],
      perguntaReflexao: 'Sua dedicação intensa às metas está deixando espaço para aproveitar o presente e cuidar das suas relações?'
    },
    'Muito alto': {
      oQueSugere: 'O resultado mostra uma força interna muito acima da média. Sua iniciativa, foco firme e persistência diante de dificuldades chamam atenção. Mesmo em cenários difíceis, você costuma encontrar sentido para seguir aprendendo e ajustando suas metas.',
      oQuePreservar: [
        'A energia construtiva e a confiança na capacidade de superar obstáculos.',
        'A retidão na forma de buscar resultados, mesmo quando o cenário não ajuda.'
      ],
      oQueDesenvolver: [
        'Flexibilidade para saber a hora de mudar ou encerrar uma meta que perdeu o sentido.',
        'Compreensão com os limites dos outros, sem exigir de todos o mesmo nível de cobrança que você faz consigo.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Inspirar familiares e amigos pelo exemplo concreto de dedicação e constância.',
        profissional: 'Tirar projetos difíceis do papel, reanimar equipes desmotivadas e conduzir viradas importantes.'
      },
      recomendacoes: [
        'Faça revisões periódicas dos seus objetivos para ter certeza de que sua energia está indo para o que realmente importa.',
        'Permita-se desacelerar sem culpa quando não estiver produzindo no máximo.',
        'Compartilhe seus métodos de organização e foco com profissionais mais novos.'
      ],
      perguntaReflexao: 'Como usar sua energia realizadora não só para bater metas, mas para construir relações e resultados que façam bem às pessoas ao seu redor?'
    }
  },

  // ==========================================
  // DIMENSÃO 4: EMPATIA (Ponte entre Perspectivas)
  // ==========================================
  empatia: {
    'Muito baixo': {
      oQueSugere: 'O resultado sugere tendência a interpretar o mundo quase que exclusivamente a partir das próprias necessidades e referenciais lógicos. Há dificuldade em captar sinais não verbais de desconforto nos outros e em compreender pontos de vista divergentes dos seus.',
      oQuePreservar: [
        'A objetividade e a clareza lógica na análise de problemas.',
        'A franqueza e a firmeza nos seus posicionamentos.'
      ],
      oQueDesenvolver: [
        'Escuta atenta e silenciosa antes de tirar conclusões precipitadas sobre o outro.',
        'Sensibilidade para ler microexpressões, linguagem corporal e variações no tom de voz.',
        'Reconhecimento de que lógicas e dores alheias são legítimas, mesmo quando você não concorda com elas.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Quando alguém desabafar com você, segurar o impulso de dar conselhos imediatos e apenas acolher: "entendo que isso está difícil para você".',
        profissional: 'Antes de apresentar uma proposta ou cobrar um colega, refletir: "quais são as pressões que essa pessoa está enfrentando hoje?".'
      },
      recomendacoes: [
        'Pratique a pergunta empática: "como você está se sentindo em relação a isso?" e ouça sem contestar.',
        'Ao divergir de alguém, tente resumir a tese da pessoa com honestidade antes de contra-argumentar.',
        'Observe a reação das pessoas ao redor quando você expressa opiniões incisivas.'
      ],
      perguntaReflexao: 'Quantas oportunidades de conexão e cooperação você pode ter perdido por julgar antes de procurar verdadeiramente compreender?'
    },
    'Baixo': {
      oQueSugere: 'O resultado sugere que você demonstra sensibilidade pontual com pessoas muito próximas ou em situações de sofrimento explícito, mas no ritmo dinâmico do cotidiano tende a ignorar as necessidades e estados emocionais de colegas e pares.',
      oQuePreservar: [
        'A lealdade e consideração pelas pessoas do seu círculo mais íntimo.',
        'A honestidade ao não simular interesse forçado ou superficial.'
      ],
      oQueDesenvolver: [
        'Curiosidade genuína pelas motivações e sentimentos de pessoas que pensam diferente de você.',
        'Percepção do impacto emocional que suas palavras ou atitudes causam no ambiente ao redor.',
        'Disposição para oferecer apoio proativo antes que a pessoa precise pedir explicitamente.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Notar o cansaço ou silêncio diferente de familiares e abrir espaço amoroso para conversa sem cobrança.',
        profissional: 'Validar o esforço de membros da equipe em vez de apontar exclusivamente erros técnicos de execução.'
      },
      recomendacoes: [
        'Durante conversas importantes, dedique 70% do tempo para ouvir e apenas 30% para falar.',
        'Observe três pessoas durante o dia e tente inferir o estado de espírito delas a partir da postura corporal.',
        'Antes de enviar feedbacks críticos, revise o tom para assegurar firmeza sem agressividade desnecessária.'
      ],
      perguntaReflexao: 'O que o impede de se colocar genuinamente no lugar de pessoas cujas escolhas e atitudes você desaprova?'
    },
    'Em desenvolvimento': {
      oQueSugere: 'O resultado aponta para uma capacidade empática sólida e em evolução. Você se preocupa com os sentimentos alheios, busca escutar antes de julgar e compreende a legitimidade de diferentes perspectivas, embora sob pressa ou pressão possa recorrer a soluções puramente pragmáticas.',
      oQuePreservar: [
        'A postura acolhedora e o respeito demonstrado em diálogos construtivos.',
        'A habilidade de reconhecer quando feriu involuntariamente alguém e desculpar-se com sinceridade.'
      ],
      oQueDesenvolver: [
        'Empatia perspectiva profunda: compreender não só o que o outro sente, mas como a história dele molda a visão de mundo.',
        'Sintonia com dinâmicas grupais não faladas (clima da sala, tensões veladas).',
        'Equilíbrio entre acolhimento empático e preservação dos seus próprios limites emocionais.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Ajudar amigos a clarear os próprios sentimentos atuando como um ouvinte atento e sem julgamentos.',
        profissional: 'Antecipar possíveis resistências a mudanças organizacionais entendendo as inseguranças legítimas dos colaboradores.'
      },
      recomendacoes: [
        'Pratique a paráfrase empática: "se entendi direito, o que mais preocupa você nessa situação é X, correto?".',
        'Exercite o olhar compassivo com quem erra na rotina diária.',
        'Proteja-se da "fadiga por compaixão", mantendo fronteiras claras entre apoiar o outro e carregar a dor do outro.'
      ],
      perguntaReflexao: 'Em quais momentos a sua pressa por resolver problemas práticos atropela a necessidade do outro de ser apenas ouvido?'
    },
    'Alto': {
      oQueSugere: 'O resultado reflete alta competência empática percebida. Você sintoniza com facilidade os estados emocionais dos outros, capta nuances não ditas, acolhe perspectivas divergentes com naturalidade e é frequentemente buscado por pessoas que desejam ser compreendidas e respeitadas.',
      oQuePreservar: [
        'A sensibilidade humana refinada e a capacidade de fazer os outros se sentirem valorizados.',
        'O respeito autêntico pelas diferenças de perfil, estilo e visão de vida.'
      ],
      oQueDesenvolver: [
        'Cuidado com a sobrecarga emocional decorrente de absorver as dores e ansiedades do entorno.',
        'Capacidade de tomar decisões difíceis (como demissões ou limites) sem paralisar pela dor que elas causam.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Construir pontes afetivas profundas e reconciliar desavenças familiares com afeto e imparcialidade.',
        profissional: 'Criar ambientes de alta segurança psicológica onde as pessoas ousam inovar e expressar dúvidas sem medo.'
      },
      recomendacoes: [
        'Desenvolva rituais de limpeza mental após conversas de alto desgaste emocional.',
        'Lembre-se de que empatia não significa concordância cega nem condescendência com desempenhos ruins.',
        'Use sua leitura dos outros para inspirar acordos onde todas as partes sintam suas necessidades atendidas.'
      ],
      perguntaReflexao: 'Você tem oferecido a si mesmo o mesmo grau de compaixão, cuidado e acolhimento que dispensa com tanta generosidade aos outros?'
    },
    'Muito alto': {
      oQueSugere: 'O resultado indica uma sensibilidade empática extraordinária. Você possui um radar apurado para estados emocionais alheios, compreende profundamente as motivações complexas dos comportamentos humanos e atua como catalisador de acolhimento e compreensão mútua onde quer que esteja.',
      oQuePreservar: [
        'A capacidade ímpar de criar confiança e intimidade psicológica em poucos minutos de diálogo.',
        'A visão compassiva e humanizadora dos processos organizacionais e sociais.'
      ],
      oQueDesenvolver: [
        'Limites firmes para não transformar sua empatia em sacrifício constante das próprias necessidades.',
        'Diferenciar claramente entre apoiar alguém e assumir a responsabilidade pelas escolhas do outro.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Fortalecer relacionamentos para a vida inteira baseados em intimidade emocional autêntica e respeito mútuo.',
        profissional: 'Atuar como mediador em disputas corporativas de alta complexidade e desenhar soluções centradas em pessoas.'
      },
      recomendacoes: [
        'Reserve períodos regulares de solitude para recarregar suas baterias emocionais.',
        'Treine a "empatia compassiva e assertiva": manter o coração aberto e a espinha ereta.',
        'Ensine líderes a praticarem a escuta ativa como ferramenta de governança e cultura.'
      ],
      perguntaReflexao: 'Como preservar a pureza da sua ponte de empatia sem permitir que ela seja usada como caminho para a invasão dos seus próprios limites?'
    }
  },

  // ==========================================
  // DIMENSÃO 5: HABILIDADES SOCIAIS (Rede de Conexões)
  // ==========================================
  habilidades_sociais: {
    'Muito baixo': {
      oQueSugere: 'O resultado sugere barreiras importantes na comunicação interpessoal, na gestão de divergências e na construção de redes de cooperação. Há tendência ao isolamento, atritos frequentes ou dificuldade para mobilizar outras pessoas em torno de metas comuns.',
      oQuePreservar: [
        'A independência de pensamento e a autonomia técnica em tarefas individuais.',
        'A aversão à bajulação e à artificialidade nas relações.'
      ],
      oQueDesenvolver: [
        'Comunicação clara, respeitosa e adaptada ao receptor, evitando aspereza involuntária.',
        'Postura de escuta aberta, contendo o impulso de interromper ou contrapor imediatamente.',
        'Capacidade de acolher e fornecer feedbacks de maneira construtiva, sem destruir a relação.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Em conversas de família, esperar o outro terminar o raciocínio completo antes de responder.',
        profissional: 'Em reuniões, substituir frases como "você está errado" por "tenho uma perspectiva diferente que gostaria de compartilhar".'
      },
      recomendacoes: [
        'Treine técnicas básicas de Comunicação Não Violenta (fatos, sentimentos, necessidades e pedidos claros).',
        'Busque cooperar ativamente em pelo menos uma atividade coletiva por semana sem tentar liderá-la.',
        'Ao receber um feedback negativo, agradeça a sinceridade antes de defender seu ponto.'
      ],
      perguntaReflexao: 'O que suas interações com as pessoas poderiam ganhar se você dedicasse tanta energia a construir pontes quanto dedica a defender suas razões?'
    },
    'Baixo': {
      oQueSugere: 'O resultado sugere que suas relações funcionam bem em ambientes controlados e com pessoas de temperamento similar, mas enfrentam atrito ao lidar com perfis diversos ou negociar soluções em situações de tensão. A resolução de desentendimentos pode ser evitada ou gerar desgastes duradouros.',
      oQuePreservar: [
        'A capacidade de sustentar relações sólidas com grupos de confiança comprovada.',
        'A dedicação a entregas de qualidade que falam por si.'
      ],
      oQueDesenvolver: [
        'Flexibilidade estilística para conversar com perfis de personalidades variadas.',
        'Habilidade de abordar conversas difíceis sem adiamento indefinido.',
        'Participação ativa na criação de ambientes de confiança nos times dos quais participa.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Propor acordos claros de convivência para evitar atritos repetitivos com amigos ou parceiros.',
        profissional: 'Fazer alinhamentos periódicos de expectativas com clientes e líderes para evitar surpresas desagradáveis.'
      },
      recomendacoes: [
        'Aprenda a reconhecer os 4 estilos sociais básicos (analítico, condutor, expressivo e amável) e ajuste seu discurso.',
        'Quando surgir um mal-entendido, priorize uma conversa ao vivo ou por vídeo em vez de mensagens de texto truncadas.',
        'Incentive elogios explícitos ao trabalho bem feito de colegas de equipe.'
      ],
      perguntaReflexao: 'Quais conversas difíceis você vem evitando e qual é o custo dessa omissão para os seus relacionamentos e projetos?'
    },
    'Em desenvolvimento': {
      oQueSugere: 'O resultado reflete competências sociais consolidadas para a rotina diária. Você se expressa de maneira adequada, consegue cooperar com times multifuncionais e busca o diálogo para solucionar atritos, embora a mobilização de pessoas em contextos desafiadores ou a condução de feedbacks complexos ainda exija esforço considerável.',
      oQuePreservar: [
        'A civilidade, o bom relacionamento geral e a busca sincera por soluções compartilhadas.',
        'A habilidade de integrar equipes com colaboração e boa vontade.'
      ],
      oQueDesenvolver: [
        'Retorno construtivo sobre erros e ajustes, transformando conversas difíceis em aprendizado mútuo.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Atuar como facilitador pacífico em desavenças de grupos de amigos ou familiares.',
        profissional: 'Articular alinhamentos entre setores com interesses concorrentes, construindo saídas ganha-ganha.'
      },
      recomendacoes: [
        'Utilize a técnica do feedback estruturado (Situação, Comportamento, Impacto e Próximos Passos).',
        'Treine a escuta ativa repetindo com suas palavras o cerne da fala do outro antes de contrapor.',
        'Amplie ativamente sua rede de contatos profissionais com postura de generosidade e curiosidade genuína.'
      ],
      perguntaReflexao: 'Como elevar a sua comunicação do nível da mera cordialidade para o patamar da verdadeira influência e inspiração?'
    },
    'Alto': {
      oQueSugere: 'O resultado reflete alta habilidade social. Você se comunica com clareza e empatia, transita bem entre diferentes grupos, lida com conflitos de forma construtiva e ajuda a criar ambientes de confiança e cooperação.',
      oQuePreservar: [
        'A capacidade de mobilizar pessoas com entusiasmo e respeito.',
        'O cuidado ao conduzir conversas delicadas sem romper laços.'
      ],
      oQueDesenvolver: [
        'Atenção para que a facilidade social não atrapalhe posicionamentos firmes quando necessário.',
        'Desenvolvimento de uma liderança que forma novas pessoas e amplia o alcance do grupo.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Ser uma referência acolhedora e agregadora nos círculos de amigos e familiares.',
        profissional: 'Conduzir times multidisciplinares integrando perfis diversos e mantendo bom engajamento.'
      },
      recomendacoes: [
        'Mantenha reuniões de alinhamento com espaço seguro para ouvir opiniões diferentes.',
        'Cultive trocas genuínas e constantes com sua rede de contatos, oferecendo ajuda sem esperar retorno imediato.',
        'Apoie profissionais mais técnicos que desejam melhorar a comunicação e o trato com pessoas.'
      ],
      perguntaReflexao: 'Como você pode usar sua facilidade para conectar pessoas para dar voz a quem costuma ter mais dificuldade de se colocar?'
    },
    'Muito alto': {
      oQueSugere: 'O resultado evidencia habilidades sociais de liderança e relacionamento em grau notável. Você é hábil em construir laços sólidos com os mais variados perfis, domina a arte da comunicação persuasiva e respeitosa, transforma conflitos em alavancas de aprendizado e mobiliza coletivos com carisma e integridade.',
      oQuePreservar: [
        'O magnetismo ético e a capacidade de conectar pessoas em torno de propósitos nobres.',
        'A transparência constante, garantindo que o carisma seja sempre sustentado por consistência real de caráter.'
      ],
      oQueDesenvolver: [
        'Cuidado para não centralizar excessivamente as decisões ou tornar o grupo dependente da sua presença mediadora.',
        'Cultivo de espaço para momentos de recolhimento, evitando a exaustão pelo excesso de demandas sociais.'
      ],
      aplicacoesPraticas: {
        pessoal: 'Construir uma rede de amizades ricas e leais que oferecem suporte mútuo ao longo de toda a vida.',
        profissional: 'Conduzir grandes transformações culturais, alianças estratégicas e liderança de movimentos com alto impacto.'
      },
      recomendacoes: [
        'Empodere lideranças emergentes para que a rede social e a cooperação sobrevivam à sua presença direta.',
        'Utilize seu talento de oratória e diálogo para dissolver polarizações destrutivas.',
        'Assegure momentos protegidos de silêncio para manter a clareza dos seus próprios pensamentos.'
      ],
      perguntaReflexao: 'Qual é o impacto transformador mais profundo que a sua rede de conexões pode gerar para o mundo hoje?'
    }
  }
};
