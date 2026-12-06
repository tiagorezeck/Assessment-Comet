// Teste SCARF — modelo de David Rock (neurociência social).
// 5 domínios: Status, Certeza, Autonomia, Relacionamento, Justiça.
// 30 questões estruturadas (6 por domínio), mantendo o formato original de escolhas situacionais.
// Formato: 30 perguntas, 5 opções cada (a-e). Cada opção corresponde a um domínio:
//   a = Status · b = Certeza · c = Autonomia · d = Relacionamento · e = Justiça

export type ScarfDomain = 'status' | 'certeza' | 'autonomia' | 'relacionamento' | 'justica'

export interface SituationAnalysis {
  context: string
  reward: string
  threat: string
  recommendation: string
}

export interface ScarfDomainMeta {
  label: string
  en: string
  color: string
  summary: string
  description: string[]
  tip: string
  // Novas estruturas situacionais baseadas no NeuroLeadership Institute:
  situations: {
    feedback: SituationAnalysis
    meetings: SituationAnalysis
    changes: SituationAnalysis
    collaboration: SituationAnalysis
  }
  guideForPeersAndLeaders: {
    do: string[]
    dont: string[]
  }
}

export const SCARF_DOMAINS: Record<ScarfDomain, ScarfDomainMeta> = {
  status: {
    label: 'Status',
    en: 'Status',
    color: '#E11D48',
    summary: 'Importância relativa, respeito, visibilidade e valorização.',
    description: [
      'Status tem a ver com o quanto nos sentimos respeitados, valorizados e reconhecidos pelos outros. Não se trata apenas de cargo ou hierarquia, mas da sensação de que nossa competência e nossas ideias realmente contam no grupo.',
      'Quem tem o Status como prioridade costuma buscar desafios relevantes e gosta de perceber que seu trabalho faz diferença nos resultados. Quando falta retorno sobre o que fez ou quando sua opinião é ignorada em decisões importantes, a pessoa tende a se fechar ou perder o ânimo rapidamente.',
      'Na prática, ser deixado de lado ou criticado gera um desconforto tão real quanto uma dor física, colocando o cérebro em alerta. Por outro lado, um elogio sincero e um projeto de destaque trazem motivação imediata.',
    ],
    tip: 'Busque projetos que ampliem sua experiência e reputação e assuma frentes em que sua entrega gere impacto visível.',
    situations: {
      feedback: {
        context: 'Devolutivas de Desempenho e Críticas',
        reward: 'Elogio específico que valorize o esforço e a qualidade do que foi entregue.',
        threat: 'Críticas em público ou comparações que diminuam o trabalho frente aos colegas.',
        recommendation: 'Faça conversas de feedback sempre em particular e convide a pessoa a avaliar a própria entrega antes de apontar ajustes.',
      },
      meetings: {
        context: 'Reuniões e Tomadas de Decisão',
        reward: 'Ter sua opinião pedida diretamente antes que a decisão seja fechada.',
        threat: 'Ser ignorado, interrompido com frequência ou deixado de fora da discussão.',
        recommendation: 'Valorize a participação nas análises e garanta espaço claro para que exponha suas ideias.',
      },
      changes: {
        context: 'Reestruturações e Novas Diretrizes',
        reward: 'Ser convidado para atuar como referência ou apoio direto na nova fase.',
        threat: 'Sentir que a mudança reduziu suas responsabilidades, seu espaço ou sua influência.',
        recommendation: 'Mostre com clareza como o novo cenário valoriza sua contribuição e amplia o alcance do seu trabalho.',
      },
      collaboration: {
        context: 'Trabalho em Equipe e Divisão de Tarefas',
        reward: 'Conduzir frentes importantes ou orientar o time em temas que domina.',
        threat: 'Ficar apenas com tarefas mecânicas, sem visibilidade nem voz nas decisões.',
        recommendation: 'Equilibre tarefas de rotina com entregas de maior destaque ou momentos em que possa ensinar colegas.',
      },
    },
    guideForPeersAndLeaders: {
      do: [
        'Reconheça em público as contribuições específicas e o mérito das conquistas.',
        'Peça a opinião da pessoa em temas importantes ou mais complexos.',
        'Ofereça chances de aprendizado que fortaleçam sua autonomia e reputação.',
      ],
      dont: [
        'Não a corrija nem a desautorize na frente de colegas ou clientes.',
        'Evite elogios vagos que ignorem o esforço real por trás da entrega.',
        'Não retire responsabilidades sem uma conversa franca explicando o motivo.',
      ],
    },
  },
  certeza: {
    label: 'Certeza',
    en: 'Certainty',
    color: '#2563EB',
    summary: 'Previsibilidade, clareza, processos e planejamento.',
    description: [
      'Nosso cérebro está o tempo todo tentando prever o que vem pela frente para economizar energia e evitar surpresas ruins. Para quem tem a Certeza elevada, cenários confusos ou sem regras claras causam desgaste rápido e aumentam a ansiedade.',
      'Pessoas guiadas pela Certeza costumam se destacar pela organização, pelo cuidado com prazos, pela atenção aos detalhes e pela prevenção de falhas. Elas trazem segurança e estabilidade para a rotina do time.',
      'Elas se sentem muito mais tranquilas e produtivas quando recebem pautas com antecedência, combinados claros, metas objetivas e transparência sobre os próximos passos.',
    ],
    tip: 'Antecipe alinhamentos, faça perguntas para tirar dúvidas logo no início e monte planos alternativos para imprevistos.',
    situations: {
      feedback: {
        context: 'Devolutivas de Desempenho e Críticas',
        reward: 'Critérios objetivos baseados em fatos e um prazo claro para acompanhar a evolução.',
        threat: 'Comentários vagos como "precisa melhorar sua postura" sem exemplos concretos.',
        recommendation: 'Organize a conversa de forma objetiva: o que aconteceu, o que precisa mudar e em quanto tempo.',
      },
      meetings: {
        context: 'Reuniões e Tomadas de Decisão',
        reward: 'Pauta enviada antes da reunião, com objetivo e horário definidos.',
        threat: 'Reuniões de última hora, sem foco claro e que terminam sem nenhuma definição.',
        recommendation: 'Envie o assunto com antecedência e feche a reunião confirmando responsáveis e prazos.',
      },
      changes: {
        context: 'Reestruturações e Novas Diretrizes',
        reward: 'Cronograma dividido por etapas, explicando o que muda no dia a dia.',
        threat: 'Boatos de corredor e mudanças repentinas de rumo sem nenhuma explicação.',
        recommendation: 'Explique o porquê, o que vai mudar e quando, mesmo que alguns detalhes ainda estejam sendo definidos.',
      },
      collaboration: {
        context: 'Trabalho em Equipe e Divisão de Tarefas',
        reward: 'Divisão transparente de responsabilidades e papéis bem definidos.',
        threat: 'Tarefas sem dono claro e sobreposição confusa de funções.',
        recommendation: 'Deixe combinado quem faz o quê e o que se espera em cada etapa do trabalho.',
      },
    },
    guideForPeersAndLeaders: {
      do: [
        'Compartilhe agendas, prazos e objetivos com antecedência.',
        'Explique a lógica por trás das decisões antes de pedir a execução.',
        'Cumpra o que foi combinado ou avise com tempo quando houver mudança de planos.',
      ],
      dont: [
        'Não mude prioridades de repente sem explicar o motivo prático.',
        'Evite mensagens misteriosas como "depois precisamos conversar" sem dizer o assunto.',
        'Não deixe pedidos importantes cheios de pontas soltas ou instruções vagas.',
      ],
    },
  },
  autonomia: {
    label: 'Autonomia',
    en: 'Autonomy',
    color: '#7C3AED',
    summary: 'Liberdade de escolha, protagonismo e controle sobre o trabalho.',
    description: [
      'Sentir que temos algum controle sobre nossas próprias escolhas faz diferença direta no bem-estar e na disposição para o trabalho. Ter muita responsabilidade sem liberdade para decidir é uma das principais fontes de esgotamento profissional.',
      'Quem tem a Autonomia em alta rende muito mais quando recebe o objetivo final ("o quê" precisa ser entregue) e fica livre para escolher o caminho ("como" fazer). Controle minucioso e regras rígidas sem sentido costumam gerar incômodo imediato.',
      'Quando percebe confiança para organizar seu ritmo e testar soluções próprias, a pessoa se envolve de forma genuína e entrega seu melhor desempenho.',
    ],
    tip: 'Combine metas baseadas em entregas e prazos, preservando seu espaço para escolher a melhor forma de executar.',
    situations: {
      feedback: {
        context: 'Devolutivas de Desempenho e Críticas',
        reward: 'Espaço para analisar os próprios resultados e propor seu plano de melhoria.',
        threat: 'Receber fórmulas prontas ou ordens detalhadas de como deve agir em cada passo.',
        recommendation: 'Use perguntas que estimulem a reflexão: "Como você avalia essa entrega e o que faria diferente na próxima?".',
      },
      meetings: {
        context: 'Reuniões e Tomadas de Decisão',
        reward: 'Ter autonomia para decidir sobre sua frente sem depender de várias aprovações.',
        threat: 'Cobrança excessiva de detalhes e prestação de contas diária passo a passo.',
        recommendation: 'Defina momentos periódicos para acompanhar o resultado final, sem vigiar cada etapa.',
      },
      changes: {
        context: 'Reestruturações e Novas Diretrizes',
        reward: 'Poder escolher como adaptar sua rotina e suas ferramentas ao novo momento.',
        threat: 'Regras engessadas que tiram qualquer margem de escolha individual.',
        recommendation: 'Apresente os objetivos da mudança e convide a pessoa a desenhar sua forma de adaptação.',
      },
      collaboration: {
        context: 'Trabalho em Equipe e Divisão de Tarefas',
        reward: 'Cuidar de uma entrega do início ao fim com independência.',
        threat: 'Processos travados em que cada pequeno passo depende da aprovação de outras pessoas.',
        recommendation: 'Entregue a responsabilidade completa de uma frente ou parte autônoma do projeto.',
      },
    },
    guideForPeersAndLeaders: {
      do: [
        'Alinhe metas e expectativas com clareza e dê espaço para a execução.',
        'Ofereça opções de caminho sempre que possível (por exemplo: "Você prefere seguir pela opção A ou B?").',
        'Confie na capacidade da pessoa de encontrar boas soluções práticas.',
      ],
      dont: [
        'Evite controlar cada detalhe ou cobrar relatórios constantes sobre o método de trabalho.',
        'Não decida mudanças na rotina dela sem conversar antes.',
        'Não crie burocracias sem uma necessidade prática bem explicada.',
      ],
    },
  },
  relacionamento: {
    label: 'Relacionamento',
    en: 'Relatedness',
    color: '#059669',
    summary: 'Pertencimento, conexão humana, confiança e sinergia de equipe.',
    description: [
      'O ser humano precisa se sentir parte de um grupo seguro para relaxar e confiar. Relações de trabalho acolhedoras reduzem a desconfiança, fortalecem a parceria e ajudam a equipe a lidar melhor com momentos de pressão.',
      'Quem tem Relacionamento elevado coloca as pessoas no centro das decisões: valoriza o bom clima, a escuta verdadeira e o espírito de time. Ambientes frios, distantes ou muito competitivos costumam drenar sua energia rapidamente.',
      'Pequenas conversas sinceras, apoio mútuo em dias difíceis e a sensação real de parceria funcionam como combustível direto para o engajamento.',
    ],
    tip: 'Cultive conexões verdadeiras no dia a dia e evite ficar isolado por muito tempo em tarefas solitárias.',
    situations: {
      feedback: {
        context: 'Devolutivas de Desempenho e Críticas',
        reward: 'Conversa empática e respeitosa que demonstre cuidado com o vínculo profissional.',
        threat: 'Retornos frios, mecânicos ou sem nenhuma consideração pelo lado humano.',
        recommendation: 'Comece com uma conversa acolhedora e deixe claro que o objetivo é apoiar o crescimento.',
      },
      meetings: {
        context: 'Reuniões e Tomadas de Decisão',
        reward: 'Um breve momento inicial de conexão ("Como vocês estão?") e espaço para construir em conjunto.',
        threat: 'Reuniões secas e apressadas em que não há abertura para ouvir como as pessoas estão.',
        recommendation: 'Reserve alguns minutos no começo para uma troca humana antes de ir direto às cobranças.',
      },
      changes: {
        context: 'Reestruturações e Novas Diretrizes',
        reward: 'Espaço seguro para falar sobre dúvidas e receios sem medo de julgamento.',
        threat: 'Quebra repentina de equipes e afastamento abrupto de colegas de confiança.',
        recommendation: 'Dê tempo para o grupo absorver a mudança junto e cuide da transição entre equipes.',
      },
      collaboration: {
        context: 'Trabalho em Equipe e Divisão de Tarefas',
        reward: 'Projetos em dupla ou equipe voltados para um objetivo comum.',
        threat: 'Disputa interna, áreas isoladas que não conversam ou solidão prolongada.',
        recommendation: 'Envolva a pessoa em frentes que peçam diálogo, integração e apoio entre colegas.',
      },
    },
    guideForPeersAndLeaders: {
      do: [
        'Separe um tempo para saber como a pessoa está além das entregas.',
        'Incentive o espírito de equipe e valorize o esforço conjunto.',
        'Construa uma relação franca, baseada em lealdade e confiança mútua.',
      ],
      dont: [
        'Evite tratar a pessoa apenas de forma seca e utilitária ("só me mande o relatório").',
        'Não a deixe isolada em atividades totalmente solitárias por longos períodos.',
        'Não ignore conflitos emocionais nem o impacto de mudanças nos vínculos do time.',
      ],
    },
  },
  justica: {
    label: 'Justiça',
    en: 'Fairness',
    color: '#D97706',
    summary: 'Equidade, regras claras, transparência e imparcialidade.',
    description: [
      'A sensação de injustiça provoca uma reação imediata de incômodo e rejeição no cérebro. Quando percebe privilégios escondidos ou regras que mudam conforme a conveniência, a pessoa perde rapidamente a confiança no ambiente.',
      'Profissionais movidos pela Justiça defendem transparência e coerência no dia a dia: esperam critérios iguais para todos, rejeitam favoritismos e costumam tomar partido quando veem alguém sendo prejudicado sem razão.',
      'Eles se sentem motivados quando percebem reconhecimento merecido, transparência em promoções e divisão equilibrada de responsabilidades.',
    ],
    tip: 'Procure entender todo o contexto por trás de uma decisão antes de concluir que houve injustiça.',
    situations: {
      feedback: {
        context: 'Devolutivas de Desempenho e Críticas',
        reward: 'Mostrar com clareza que os mesmos critérios são usados para avaliar toda a equipe.',
        threat: 'Cobranças diferentes para situações parecidas ou sensação de proteção a terceiros.',
        recommendation: 'Apresente os critérios de avaliação de forma transparente para deixar clara a imparcialidade.',
      },
      meetings: {
        context: 'Reuniões e Tomadas de Decisão',
        reward: 'Discussões abertas com tempo e espaço iguais para todos opinarem.',
        threat: 'Decisões fechadas nos bastidores antes mesmo da reunião acontecer.',
        recommendation: 'Explique abertamente os critérios e os dados que levaram à decisão final.',
      },
      changes: {
        context: 'Reestruturações e Novas Diretrizes',
        reward: 'Esforços ou benefícios divididos de forma proporcional entre todos os níveis.',
        threat: 'Mudanças em que apenas parte do time arca com o peso enquanto outros ficam protegidos.',
        recommendation: 'Mostre o equilíbrio e o critério justo aplicados na mudança para todos os envolvidos.',
      },
      collaboration: {
        context: 'Trabalho em Equipe e Divisão de Tarefas',
        reward: 'Carga de trabalho bem distribuída e reconhecimento justo pelo esforço de cada um.',
        threat: 'Colegas que deixam o peso do trabalho nos outros sem nenhuma consequência.',
        recommendation: 'Acompanhe a divisão de tarefas para evitar que quem entrega mais acabe sobrecarregado.',
      },
    },
    guideForPeersAndLeaders: {
      do: [
        'Seja claro sobre os critérios de avaliação, premiações e promoções.',
        'Cumpra os combinados e siga as mesmas regras que exige do time.',
        'Ouça todos os lados de um desacordo antes de tomar partido.',
      ],
      dont: [
        'Não alimente favoritismos, exceções escondidas ou privilégios sem critério.',
        'Não prometa algo que não possa oferecer de maneira justa aos demais.',
        'Não oculte informações importantes usando justificativas pouco claras.',
      ],
    },
  },
}

export const SCARF_ORDER: ScarfDomain[] = ['status', 'certeza', 'autonomia', 'relacionamento', 'justica']

// ─────────────────────────────────────────────────────────────────────────────
// DIAGNÓSTICO EM 3 NÍVEIS PARA CADA UM DOS 5 DOMÍNIOS SCARF
// Baseado na metodologia de David Rock (NeuroLeadership Institute):
//   • Acima de 70% (>= 70%): Nível Alto (Gatilho Primário / Alta Sensibilidade)
//   • 50% a 69% (50% a 69%): Nível Médio (Zona Neutra / Equilíbrio Situacional)
//   • Abaixo de 50% (< 50%): Nível Baixo (Baixa Sensibilidade / Alerta de Ponto Cego)
// ─────────────────────────────────────────────────────────────────────────────

export type DomainTierLevel = 'alto' | 'medio' | 'baixo'

export interface DomainTierData {
  level: DomainTierLevel
  rangeLabel: string
  tierName: string
  neuroAnalysis: string
  dailyBehavior: string
  blindspotOrRisk: string
  leadershipAction: {
    forSelf: string
    forLeaderAndPeers: string
  }
}

export function getDomainTier(pct: number): DomainTierLevel {
  if (pct >= 70) return 'alto'
  if (pct >= 50) return 'medio'
  return 'baixo'
}

export const DOMAIN_TIERS: Record<ScarfDomain, Record<DomainTierLevel, DomainTierData>> = {
  status: {
    alto: {
      level: 'alto',
      rangeLabel: 'Acima de 70%',
      tierName: 'Alta Sensibilidade: Gatilho Principal de Engajamento',
      neuroAnalysis:
        'Para você, reconhecimento e respeito têm peso imediato na motivação. Quando seu esforço é notado de forma sincera, o engajamento dispara. Em contrapartida, qualquer comentário que o diminua em público ou a falta de retorno sobre seu trabalho gera desconforto forte e faz você se retrair rapidamente.',
      dailyBehavior:
        'Você busca fazer um trabalho bem-feito, ganhar relevância e conquistar seu espaço pelo mérito. Gosta de assumir projetos de impacto e de sentir que suas ideias ajudam a definir os caminhos do time. Seu rendimento cresce muito quando há reconhecimento genuíno.',
      blindspotOrRisk:
        'Risco de levar divergências técnicas para o lado pessoal ou de sentir frustração intensa em ambientes que quase nunca elogiam ou dão retorno sobre as entregas.',
      leadershipAction: {
        forSelf: 'Fortaleça a confiança no valor das suas próprias entregas, sem depender apenas da aprovação constante dos outros.',
        forLeaderAndPeers: 'Reconheça suas contribuições pelo nome, peça sua opinião em decisões importantes e nunca o corrija na frente de outras pessoas.',
      },
    },
    medio: {
      level: 'medio',
      rangeLabel: '50% a 69%',
      tierName: 'Sensibilidade Moderada: Equilíbrio no Dia a Dia',
      neuroAnalysis:
        'O Status funciona de maneira equilibrada para você. Gosta de ser respeitado e reconhecido pelo que faz, mas não se desestabiliza quando precisa atuar nos bastidores ou quando o mérito é dividido com todo o grupo.',
      dailyBehavior:
        'Você transita bem tanto à frente de projetos quanto apoiando o time de forma mais discreta. Valoriza o reconhecimento justo, mas consegue manter a dedicação e a serenidade mesmo em fases de menor visibilidade.',
      blindspotOrRisk:
        'Pode acabar se acomodando em papéis de apoio e deixar de mostrar conquistas importantes quando surgir uma oportunidade de crescimento.',
      leadershipAction: {
        forSelf: 'Não deixe de dar visibilidade às suas entregas e de defender seu espaço em momentos decisivos da carreira.',
        forLeaderAndPeers: 'Ofereça retornos objetivos sobre o progresso do trabalho e mantenha espaço aberto para ouvir suas ideias.',
      },
    },
    baixo: {
      level: 'baixo',
      rangeLabel: 'Abaixo de 50%',
      tierName: 'Baixa Sensibilidade: Ponto de Atenção na Convivência',
      neuroAnalysis:
        'Cargos, títulos e comparações de prestígio pesam muito pouco na sua motivação. Você lida bem com a falta de elogios frequentes e dificilmente se envolve em disputas por destaque.',
      dailyBehavior:
        'Você é prático, focado na entrega real e livre de vaidades no trabalho. Sente-se confortável atuando nos bastidores e prefere resolver problemas concretos a disputar atenção.',
      blindspotOrRisk:
        'Ponto cego importante: como você não precisa de elogios frequentes para trabalhar bem, pode esquecer que outras pessoas dependem desse reconhecimento. Quem tem Status alto pode interpretar seu silêncio como frieza ou falta de apreço.',
      leadershipAction: {
        forSelf: 'Crie o hábito consciente de elogiar colegas e liderados de forma direta. Para quem tem Status elevado, o reconhecimento é combustível diário.',
        forLeaderAndPeers: 'Alinhe expectativas objetivas, foque nos resultados práticos e evite elogios artificiais.',
      },
    },
  },
  certeza: {
    alto: {
      level: 'alto',
      rangeLabel: 'Acima de 70%',
      tierName: 'Alta Sensibilidade: Necessidade Forte de Previsibilidade',
      neuroAnalysis:
        'Sua mente trabalha melhor quando consegue enxergar o caminho à frente. Orientações vagas, regras mal explicadas ou falta de informações geram cansaço rápido, aumentam a tensão e dificultam a concentração no que precisa ser feito.',
      dailyBehavior:
        'Você é uma referência de organização e segurança para o time: planeja antes de agir, organiza processos, identifica riscos com facilidade e cumpre prazos com rigor. Transmite confiança pela consistência.',
      blindspotOrRisk:
        'Risco de demorar para decidir quando o cenário muda rápido demais, travando por querer garantias absolutas ou sofrendo em excesso com mudanças de última hora.',
      leadershipAction: {
        forSelf: 'Aceite que nem todo cenário oferece 100% de certeza antes de agir; monte um plano B simples em vez de esperar condições perfeitas.',
        forLeaderAndPeers: 'Envie pautas antes das reuniões, alinhe cronogramas claros e explique o motivo de qualquer mudança antes de cobrar resultados.',
      },
    },
    medio: {
      level: 'medio',
      rangeLabel: '50% a 69%',
      tierName: 'Sensibilidade Moderada: Equilíbrio no Dia a Dia',
      neuroAnalysis:
        'Você prefere trabalhar com metas definidas e orientações claras, mas consegue lidar bem com ajustes de rota e imprevistos moderados sem perder o controle emocional.',
      dailyBehavior:
        'Une organização e flexibilidade: estrutura o básico antes de começar, mas consegue adaptar o plano com rapidez quando a prática pede um caminho diferente.',
      blindspotOrRisk:
        'Pode oscilar entre cobrar rigor excessivo em projetos que domina e deixar controles de lado quando a rotina fica corrida.',
      leadershipAction: {
        forSelf: 'Mantenha controles firmes nos pontos mais críticos do projeto e deixe margem para ajustes naturais no restante.',
        forLeaderAndPeers: 'Deixe claro o objetivo principal e as regras essenciais, evitando burocracia exagerada nos detalhes.',
      },
    },
    baixo: {
      level: 'baixo',
      rangeLabel: 'Abaixo de 50%',
      tierName: 'Baixa Sensibilidade: Ponto de Atenção na Convivência',
      neuroAnalysis:
        'Você tem grande facilidade para lidar com cenários incertos e em constante mudança. Situações abertas ou pouco definidas não o travam; pelo contrário, costumam despertar sua curiosidade e rapidez de resposta.',
      dailyBehavior:
        'Você se adapta depressa, age com segurança mesmo diante do novo e costuma se sair muito bem em crises ou imprevistos, tomando decisões mesmo sem ter todas as informações.',
      blindspotOrRisk:
        'Ponto cego importante: por lidar tão bem com o improviso, você pode mudar planos e prioridades sem avisar com clareza, causando desorientação e ansiedade forte em colegas que dependem de previsibilidade.',
      leadershipAction: {
        forSelf: 'Antes de mudar a direção, registre o novo caminho e avise quem está envolvido. O que para você é agilidade, para outros pode parecer falta de rumo.',
        forLeaderAndPeers: 'Aproveite sua facilidade para abrir frentes novas e conduzir projetos exploratórios.',
      },
    },
  },
  autonomia: {
    alto: {
      level: 'alto',
      rangeLabel: 'Acima de 70%',
      tierName: 'Alta Sensibilidade: Necessidade Forte de Liberdade e Escolha',
      neuroAnalysis:
        'Ter espaço para decidir e conduzir o próprio trabalho alimenta diretamente sua motivação. Por outro lado, ordens excessivamente detalhadas ou vigilância constante causam sensação de sufocamento e derrubam seu interesse na tarefa.',
      dailyBehavior:
        'Você toma iniciativa, trabalha bem por conta própria e tem espírito empreendedor. Entra no ritmo ideal quando sabe o resultado esperado e tem liberdade para criar sua forma de chegar lá. Regras burocráticas sem propósito geram desgaste.',
      blindspotOrRisk:
        'Tendência a resistir a controles da equipe, adiar prestações de contas ou passar a impressão de querer trabalhar isolado do restante do grupo.',
      leadershipAction: {
        forSelf: 'Veja os alinhamentos e atualizações para o time como formas de construir confiança e evitar retrabalho, não como vigilância.',
        forLeaderAndPeers: 'Combine claramente as metas e limites ("o quê") e deixe a pessoa livre para escolher o caminho de execução ("como").',
      },
    },
    medio: {
      level: 'medio',
      rangeLabel: '50% a 69%',
      tierName: 'Sensibilidade Moderada: Equilíbrio no Dia a Dia',
      neuroAnalysis:
        'Você valoriza ter liberdade no trabalho cotidiano, mas entende com naturalidade que atuar em grupo pede alinhamento e respeito a diretrizes comuns.',
      dailyBehavior:
        'Trabalha com independência quando recebe uma responsabilidade e também segue bem processos já definidos, sem enxergar acompanhamentos da liderança como invasão de espaço.',
      blindspotOrRisk:
        'Em ambientes muito centralizadores, pode esperar demais por autorização antes de reivindicar mais autonomia.',
      leadershipAction: {
        forSelf: 'Negocie espaço para propor e testar suas ideias nos projetos em que sua experiência faz diferença.',
        forLeaderAndPeers: 'Ofereça opções de escolha sempre que possível para fortalecer o protagonismo e o envolvimento.',
      },
    },
    baixo: {
      level: 'baixo',
      rangeLabel: 'Abaixo de 50%',
      tierName: 'Baixa Sensibilidade: Ponto de Atenção na Convivência',
      neuroAnalysis:
        'Receber orientações detalhadas, seguir manuais ou contar com supervisão próxima não gera incômodo para você. Pelo contrário, trabalhar dentro de estruturas bem definidas traz conforto e tranquilidade.',
      dailyBehavior:
        'Você executa diretrizes com fidelidade e constância, respeita decisões superiores e rende melhor quando sabe exatamente qual caminho seguir.',
      blindspotOrRisk:
        'Ponto cego importante: ao liderar ou trabalhar com colegas, você pode acabar dizendo nos mínimos detalhes como tudo deve ser feito. Para quem tem alta Autonomia, isso soa como controle excessivo e falta de confiança.',
      leadershipAction: {
        forSelf: 'Ao delegar, segure a vontade de ditar cada etapa. Pergunte: "Como você prefere conduzir essa entrega?" e dê espaço para a autoria do outro.',
        forLeaderAndPeers: 'Ofereça orientações iniciais claras, apoio próximo e revisões combinadas ao longo do processo.',
      },
    },
  },
  relacionamento: {
    alto: {
      level: 'alto',
      rangeLabel: 'Acima de 70%',
      tierName: 'Alta Sensibilidade: Necessidade Forte de Conexão e Confiança',
      neuroAnalysis:
        'A qualidade dos vínculos humanos influencia diretamente sua segurança e disposição. Ambientes acolhedores e de confiança mútua despertam seu espírito de cooperação. Frieza, indiferença ou competição interna geram alerta e desgaste emocional.',
      dailyBehavior:
        'Você coloca as pessoas no centro de tudo o que faz. Constrói relações duradouras, aproxima o time, pratica escuta atenta e cuida do clima de trabalho, transformando grupos dispersos em equipes unidas.',
      blindspotOrRisk:
        'Dificuldade para ter conversas duras ou cobrar resultados com firmeza por medo de abalar a relação, além do risco de absorver problemas emocionais dos colegas.',
      leadershipAction: {
        forSelf: 'Lembre-se de que clareza e feedback sincero também são formas de respeito e cuidado com o crescimento do outro.',
        forLeaderAndPeers: 'Reserve alguns minutos de troca humana genuína no início das reuniões antes de entrar nos assuntos técnicos.',
      },
    },
    medio: {
      level: 'medio',
      rangeLabel: '50% a 69%',
      tierName: 'Sensibilidade Moderada: Equilíbrio no Dia a Dia',
      neuroAnalysis:
        'Você preza pela boa convivência, pelo respeito e pela camaradagem, mas sua concentração e entrega não ficam presas ao nível de intimidade com quem trabalha ao seu lado.',
      dailyBehavior:
        'Mantém postura cordial e empática, com limites profissionais claros. Trabalha bem com perfis diferentes sem precisar de laços pessoais muito próximos para cooperar.',
      blindspotOrRisk:
        'Em fases de muita correria, pode acabar deixando de lado pequenos gestos de aproximação e conversa com a equipe.',
      leadershipAction: {
        forSelf: 'Preserve pequenos momentos de escuta e contato com os colegas, mesmo nas semanas mais corridas.',
        forLeaderAndPeers: 'Promova um clima respeitoso e colaborativo sem forçar interações sociais fora do ritmo natural de trabalho.',
      },
    },
    baixo: {
      level: 'baixo',
      rangeLabel: 'Abaixo de 50%',
      tierName: 'Baixa Sensibilidade: Ponto de Atenção na Convivência',
      neuroAnalysis:
        'A busca por proximidade afetiva no trabalho pesa pouco na sua motivação. Você separa com facilidade os laços pessoais das metas e tarefas profissionais.',
      dailyBehavior:
        'Você é prático, direto, voltado para resultados e pouco afetado por conflitos emocionais do ambiente. Consegue trabalhar sozinho por longos períodos sem sentir falta de convivência constante.',
      blindspotOrRisk:
        'Ponto cego importante: seu jeito direto pode soar frio ou distante para colegas que precisam de acolhimento. Pessoas com Relacionamento alto podem se sentir ignoradas quando você vai direto ao assunto sem nenhum contato prévio.',
      leadershipAction: {
        forSelf: 'Reserve dois minutos para cumprimentar e perguntar como a pessoa está antes de iniciar cobranças práticas. Isso melhora muito sua influência.',
        forLeaderAndPeers: 'Aproveite sua objetividade para destravar problemas complexos sem desgaste emocional.',
      },
    },
  },
  justica: {
    alto: {
      level: 'alto',
      rangeLabel: 'Acima de 70%',
      tierName: 'Alta Sensibilidade: Necessidade Forte de Equidade e Ética',
      neuroAnalysis:
        'Perceber tratamentos desiguais ou quebra de combinados gera uma rejeição imediata e intensa em você. Privilégios escondidos, promessas não cumpridas e critérios obscuros abalam profundamente sua confiança no ambiente.',
      dailyBehavior:
        'Você atua como referência ética no grupo: defende critérios transparentes, combate favoritismos e faz questão de que regras e cobranças valham igualmente para todos.',
      blindspotOrRisk:
        'Risco de entrar em desgastes cansativos por pequenas diferenças pontuais ou de ser duro demais diante de exceções que tinham justificativa válida.',
      leadershipAction: {
        forSelf: 'Antes de concluir que houve injustiça, busque entender todo o cenário e os motivos que levaram àquela decisão.',
        forLeaderAndPeers: 'Mantenha total clareza nos critérios de avaliação, promoção e divisão de tarefas, explicando o porquê de cada escolha.',
      },
    },
    medio: {
      level: 'medio',
      rangeLabel: '50% a 69%',
      tierName: 'Sensibilidade Moderada: Equilíbrio no Dia a Dia',
      neuroAnalysis:
        'Você valoriza a ética e o tratamento justo, mas entende com bom senso que o dia a dia muda rápido e que algumas exceções pontuais são necessárias para viabilizar soluções.',
      dailyBehavior:
        'Age com integridade e equilíbrio: defende regras claras, mas consegue negociar acordos viáveis sem travar projetos por apego exagerado a formalidades.',
      blindspotOrRisk:
        'Pode tolerar pequenos desequilíbrios na divisão de tarefas por tempo demais antes de conversar abertamente com a equipe ou liderança.',
      leadershipAction: {
        forSelf: 'Sinalize desconfortos sobre divisão de trabalho logo no início, evitando acumular incômodos em silêncio.',
        forLeaderAndPeers: 'Garanta coerência entre o discurso da empresa e as decisões tomadas na prática.',
      },
    },
    baixo: {
      level: 'baixo',
      rangeLabel: 'Abaixo de 50%',
      tierName: 'Baixa Sensibilidade: Ponto de Atenção na Convivência',
      neuroAnalysis:
        'Você olha para as situações de forma bastante prática e voltada para o resultado. Diferenças na distribuição de esforços ou benefícios não o incomodam tanto, desde que o objetivo principal seja atingido.',
      dailyBehavior:
        'Você é flexível, focado em resolver problemas e lida bem com exceções negociadas ou acordos diferenciados para acelerar entregas.',
      blindspotOrRisk:
        'Ponto cego importante: sem perceber, você pode conceder privilégios, mudar combinados no meio do caminho ou sobrecarregar os mais eficientes, causando revolta silenciosa em quem tem Justiça elevada.',
      leadershipAction: {
        forSelf: 'Sempre que abrir uma exceção ou alterar uma regra combinada, explique os motivos com clareza para evitar impressão de favorecimento.',
        forLeaderAndPeers: 'Envolva a pessoa em negociações complexas em que a flexibilidade prática ajuda a destravar acordos.',
      },
    },
  },
}

export function getDomainTierData(domain: ScarfDomain, pct: number): DomainTierData {
  const level = getDomainTier(pct)
  return DOMAIN_TIERS[domain][level]
}

// ─────────────────────────────────────────────────────────────────────────────
// MAPA DE SENSIBILIDADE SOCIAL (CARDS DE SENSIBILIDADE INSTITUTO COMET)
// ─────────────────────────────────────────────────────────────────────────────

export type SensitivityLevel = 'alta' | 'moderada' | 'baixa'

export interface SocialSensitivityCard {
  domain: ScarfDomain
  letter: 'S' | 'C' | 'A' | 'R' | 'F'
  title: string
  subtitle: string
  interpretacao: string
  potencialPositivo: string
  possivelLimitacao: string
}

export const SOCIAL_SENSITIVITY_MAP: Record<
  ScarfDomain,
  {
    letter: 'S' | 'C' | 'A' | 'R' | 'F'
    title: string
    subtitle: string
    levels: Record<
      SensitivityLevel,
      {
        interpretacao: string
        potencialPositivo: string
        possivelLimitacao: string
      }
    >
  }
> = {
  status: {
    letter: 'S',
    title: 'Reconhecimento',
    subtitle: 'Valorização, importância e reconhecimento social.',
    levels: {
      alta: {
        interpretacao: 'Forte impulso para fazer bem-feito, conquistar destaque e ter o mérito reconhecido.',
        potencialPositivo:
          'Você demonstra ambição saudável, desejo de crescer e cuidado com a qualidade das entregas. Valoriza suas conquistas e se dedica para alcançar espaço de destaque por mérito próprio.',
        possivelLimitacao:
          'Críticas mal colocadas ou falta de reconhecimento público tendem a machucar com mais facilidade. Às vezes, a busca por destaque individual pode pesar mais do que o reconhecimento do grupo.',
      },
      moderada: {
        interpretacao: 'Equilíbrio entre valorizar o próprio mérito e contribuir bem nos bastidores.',
        potencialPositivo:
          'Você gosta de receber retorno positivo quando faz um bom trabalho, mas não depende de aplausos o tempo todo para seguir motivado. Divide conquistas com naturalidade e apoia bem o grupo.',
        possivelLimitacao:
          'Em momentos de promoção ou escolha de liderança, pode acabar ficando discreto demais e deixar de mostrar tudo o que construiu.',
      },
      baixa: {
        interpretacao: 'Foco direto na entrega prática, simplicidade e pouco apego a títulos ou cargos.',
        potencialPositivo:
          'Você não se prende a vaidades nem perde energia com disputas de prestígio. Trabalha com naturalidade sem depender de elogios frequentes e prioriza o resultado concreto.',
        possivelLimitacao:
          'Por não sentir falta de elogios, pode deixar de reconhecer o esforço dos colegas, passando impressão de frieza para quem precisa desse incentivo.',
      },
    },
  },
  certeza: {
    letter: 'C',
    title: 'Previsibilidade',
    subtitle: 'Clareza, segurança e previsibilidade.',
    levels: {
      alta: {
        interpretacao: 'Busca constante por clareza, redução de riscos e visão antecipada do caminho.',
        potencialPositivo:
          'Você organiza rotinas com facilidade, segue métodos confiáveis e previne falhas antes que aconteçam. O time sabe que pode contar com sua consistência e cumprimento de prazos.',
        possivelLimitacao:
          'Imprevistos ou mudanças repentinas de rumo geram ansiedade elevada. Também há risco de adiar decisões por querer reunir todas as garantias antes de dar o próximo passo.',
      },
      moderada: {
        interpretacao: 'Equilíbrio entre organização planejada e jogo de cintura diante de imprevistos.',
        potencialPositivo:
          'Você estrutura seus processos com clareza, mas consegue ajustar a rota sem grande desgaste quando as prioridades mudam. Une estabilidade e flexibilidade.',
        possivelLimitacao:
          'Em fases mais corridas, pode alternar entre excesso de rigor em alguns projetos e descuido com registros básicos no dia a dia.',
      },
      baixa: {
        interpretacao: 'Conforto e rapidez para agir em cenários incertos, abertos ou pouco definidos.',
        potencialPositivo:
          'Você lida bem com mudanças inesperadas e situações sem manual pronto. Adapta-se com facilidade, improvisa soluções e aceita testar novos caminhos mesmo sem todas as respostas.',
        possivelLimitacao:
          'Pode pular etapas de planejamento, alterar combinados sem avisar a tempo ou subestimar o quanto os colegas precisam de instruções claras para trabalhar com segurança.',
      },
    },
  },
  autonomia: {
    letter: 'A',
    title: 'Autonomia',
    subtitle: 'Liberdade de escolha e controle sobre as próprias ações.',
    levels: {
      alta: {
        interpretacao: 'Forte iniciativa, busca por independência para decidir e espaço para criar.',
        potencialPositivo:
          'Você gosta de assumir responsabilidades e de escolher como executar seu trabalho. Toma a dianteira com naturalidade e rende melhor em ambientes que confiam no seu critério.',
        possivelLimitacao:
          'Tende a resistir a regras rígidas e supervisão próxima, mesmo quando são necessárias. Às vezes, custa a delegar ou a adaptar escolhas pessoais aos limites do time.',
      },
      moderada: {
        interpretacao: 'Equilíbrio entre iniciativa própria e respeito aos combinados da equipe.',
        potencialPositivo:
          'Você age com independência quando recebe uma tarefa, mas colabora sem atrito dentro das regras coletivas e recebe orientações com tranquilidade.',
        possivelLimitacao:
          'Quando falta direcionamento claro da liderança, pode esperar um pouco mais antes de tomar decisões ousadas por conta própria.',
      },
      baixa: {
        interpretacao: 'Tranquilidade para atuar com orientações claras, processos definidos e apoio próximo.',
        potencialPositivo:
          'Você segue padrões combinados com disciplina e lealdade. Sente-se seguro quando recebe o passo a passo e prefere métodos já validados a ter de inventar tudo do zero.',
        possivelLimitacao:
          'Ao coordenar outras pessoas, corre o risco de controlar cada etapa do trabalho alheio, tirando o fôlego de colegas que precisam de liberdade.',
      },
    },
  },
  relacionamento: {
    letter: 'R',
    title: 'Conexão',
    subtitle: 'Confiança, vínculos e pertencimento.',
    levels: {
      alta: {
        interpretacao: 'Prioridade genuína às pessoas, à confiança mútua e ao espírito de equipe.',
        potencialPositivo:
          'Você aproxima colegas, cria um clima acolhedor e fortalece a colaboração. Ajuda grupos distantes a funcionarem como um time de verdade.',
        possivelLimitacao:
          'Pode evitar conversas difíceis ou cobranças firmes para não desgastar a relação, além de carregar para si problemas emocionais das pessoas ao redor.',
      },
      moderada: {
        interpretacao: 'Convivência empática com limites saudáveis entre vínculos e tarefas.',
        potencialPositivo:
          'Você mantém ótimas relações no trabalho sem perder o foco nas entregas. Colabora bem com qualquer perfil sem depender de grande intimidade.',
        possivelLimitacao:
          'Quando o volume de trabalho aperta, pode esquecer pequenos momentos de escuta e aproximação com os colegas.',
      },
      baixa: {
        interpretacao: 'Foco prático nas entregas e baixa dependência de convivência próxima constante.',
        potencialPositivo:
          'Você mantém o foco nas metas e trabalha muito bem de forma independente, sem precisar de aprovação social ou contato constante para produzir.',
        possivelLimitacao:
          'Pode parecer distante ou seco demais no trato diário, deixando de notar quando alguém da equipe precisa de apoio, conversa ou acolhimento.',
      },
    },
  },
  justica: {
    letter: 'F',
    title: 'Justiça',
    subtitle: 'Imparcialidade, transparência e tratamento justo.',
    levels: {
      alta: {
        interpretacao: 'Compromisso firme com regras iguais, transparência e coerência nas decisões.',
        potencialPositivo:
          'Você defende critérios claros, combate privilégios e ajuda a construir relações de confiança. As pessoas sabem que podem contar com sua retidão.',
        possivelLimitacao:
          'Tende a ser duro ao avaliar exceções necessárias ou a gastar energia demais em brigas por pequenas diferenças de processo.',
      },
      moderada: {
        interpretacao: 'Equilíbrio entre imparcialidade nos critérios e compreensão de cada situação.',
        potencialPositivo:
          'Você valoriza a transparência e a justiça, mas entende que casos diferentes às vezes pedem soluções adaptadas, unindo critério e bom senso.',
        possivelLimitacao:
          'Pode ficar dividido entre manter uma regra rígida e abrir uma exceção justa, ou tolerar pequenas incoerências por tempo demais para evitar atrito.',
      },
      baixa: {
        interpretacao: 'Visão prática e flexível voltada para o que faz o trabalho andar.',
        potencialPositivo:
          'Você negocia exceções com facilidade, adapta acordos rapidamente e evita travar decisões por apego a formalidades.',
        possivelLimitacao:
          'Pode adotar tratamentos diferentes ou mudar regras no meio do caminho sem perceber o mal-estar que isso provoca em quem valoriza a igualdade de critérios.',
      },
    },
  },
}

export function getSocialSensitivityCard(domain: ScarfDomain, pct: number): SocialSensitivityCard {
  const tier = getDomainTier(pct)
  const mapTier: SensitivityLevel = tier === 'alto' ? 'alta' : tier === 'medio' ? 'moderada' : 'baixa'
  const domainData = SOCIAL_SENSITIVITY_MAP[domain]
  const levelData = domainData.levels[mapTier]

  return {
    domain,
    letter: domainData.letter,
    title: domainData.title,
    subtitle: domainData.subtitle,
    interpretacao: levelData.interpretacao,
    potencialPositivo: levelData.potencialPositivo,
    possivelLimitacao: levelData.possivelLimitacao,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ASSOCIAÇÕES ENTRE DOMÍNIOS (INTERAÇÃO DO PAR TOP 1 + TOP 2)
// Metodologia: O comportamento manifesto resulta da interação primária e secundária.
// ─────────────────────────────────────────────────────────────────────────────
export interface ScarfPairing {
  archetype: string
  tagline: string
  dynamics: string
  strengths: string[]
  blindspots: string[]
  workPreference: string
}

const PAIRING_KEY = (d1: ScarfDomain, d2: ScarfDomain) => [d1, d2].sort().join('-')

export const SCARF_PAIRINGS: Record<string, ScarfPairing> = {
  'autonomia-status': {
    archetype: 'O Empreendedor Protagonista',
    tagline: 'Movido por reconhecimento, autoridade e liberdade para conduzir suas próprias conquistas.',
    dynamics: 'Combina a vontade de ser valorizado e fazer diferença (Status) com o desejo de conduzir o trabalho do seu jeito (Autonomia). Não se adapta bem a burocracias excessivas nem a chefias muito controladoras.',
    strengths: ['Coragem para assumir grandes responsabilidades e desafios', 'Iniciativa e liderança natural', 'Foco alto em resultados expressivos e domínio técnico'],
    blindspots: ['Pode parecer individualista ou resistente a opiniões alheias', 'Dificuldade para delegar ou aceitar supervisão próxima'],
    workPreference: 'Projetos especiais de grande impacto, com liberdade para desenhar a estratégia.',
  },
  'autonomia-certeza': {
    archetype: 'O Arquiteto Independente',
    tagline: 'Liberdade para planejar com método, controle e previsibilidade.',
    dynamics: 'Une o desconforto com o improviso desorganizado (Certeza) à necessidade de conduzir o próprio processo (Autonomia). Gosta de montar seus próprios métodos de trabalho e segui-los com disciplina.',
    strengths: ['Facilidade para planejar estratégias e estruturar processos', 'Boa organização própria sem precisar de cobrança', 'Alta confiabilidade na qualidade das entregas'],
    blindspots: ['Pode resistir a métodos criados por outras áreas', 'Tendência a se fechar em seus próprios padrões de organização'],
    workPreference: 'Funções de planejamento, organização técnica ou gestão de processos com liberdade de criação.',
  },
  'autonomia-relacionamento': {
    archetype: 'O Articulador Confiável',
    tagline: 'Parceria humana verdadeira combinada com liberdade de movimento e ação.',
    dynamics: 'Busca construir relações baseadas em respeito e confiança mútua, sem dependência nem controle sufocante. Valoriza amizades sinceras no trabalho, mas precisa do seu próprio espaço para pensar e produzir.',
    strengths: ['Facilidade para engajar pessoas pela confiança, não pela pressão', 'Bom ouvinte e parceiro de projetos', 'Equilíbrio entre empatia e independência'],
    blindspots: ['Pode se afastar quando sente peso excessivo das demandas emocionais do grupo', 'Dificuldade para confrontar diretamente parceiros próximos'],
    workPreference: 'Ambientes colaborativos em que tenha sua própria frente de trabalho bem definida.',
  },
  'autonomia-justica': {
    archetype: 'O Defensor Meritocrático',
    tagline: 'Liberdade individual apoiada em ética, respeito mútuo e regras claras.',
    dynamics: 'Acredita que cada pessoa deve ter liberdade para buscar seus resultados, desde que as condições sejam justas e iguais para todos. Rejeita tanto o controle sufocante quanto os privilégios sem mérito.',
    strengths: ['Integridade firme e defesa da transparência', 'Não aceita favoritismos nem decisões arbitrárias', 'Autonomia guiada por responsabilidade ética'],
    blindspots: ['Pode se tornar inflexível ao perceber incoerências na gestão', 'Tendência a entrar em desgastes difíceis contra injustiças internas'],
    workPreference: 'Ambientes com regras claras, reconhecimento por mérito real e sem jogos de bastidores.',
  },
  'certeza-status': {
    archetype: 'O Especialista Rigoroso',
    tagline: 'Reconhecimento construído com conhecimento sólido, precisão e credibilidade.',
    dynamics: 'Busca respeito e autoridade (Status) pelo domínio profundo de métodos, dados e fatos confiáveis (Certeza). Preza pela exatidão nas análises e previsões.',
    strengths: ['Alta precisão analítica e base técnica consistente', 'Capacidade de antecipar gargalos e reduzir riscos da equipe', 'Forte credibilidade técnica'],
    blindspots: ['Ansiedade elevada diante de mudanças repentinas no escopo', 'Dificuldade para agir com dados incompletos ou incerteza'],
    workPreference: 'Análise de risco, auditoria, consultoria especializada e projetos que exigem alta precisão.',
  },
  'certeza-relacionamento': {
    archetype: 'O Guardião do Time',
    tagline: 'Ambiente seguro, processos confiáveis e estabilidade para as pessoas.',
    dynamics: 'Dedica-se a construir um clima harmonioso, estável e previsível para o grupo. Instabilidades nas relações ou conflitos mal resolvidos drenam sua energia, pois valoriza a segurança do time.',
    strengths: ['Criação de laços fortes de lealdade e confiança na equipe', 'Ótima organização de rotinas e alinhamentos do grupo', 'Previsibilidade e acolhimento constantes'],
    blindspots: ['Resistência a mudanças de equipe ou desligamentos necessários', 'Pode relevar baixo desempenho para evitar desgaste pessoal'],
    workPreference: 'Gestão de pessoas em operações estáveis, áreas de apoio humanizado e trabalho contínuo.',
  },
  'certeza-justica': {
    archetype: 'O Guardião de Normas e Ética',
    tagline: 'Regras claras, imparcialidade firme e organização consistente.',
    dynamics: 'Falta de clareza e injustiça são seus maiores gatilhos de tensão. Quando os critérios são claros e valem igualmente para todos, você trabalha com tranquilidade e rendimento máximo.',
    strengths: ['Habilidade para revisar e estruturar normas bem equilibradas', 'Forte senso de dever e tratamento igualitário', 'Combate a privilégios e vieses'],
    blindspots: ['Pode parecer burocrático ou rígido quando a situação pede flexibilidade', 'Dificuldade para lidar com zonas cinzentas sem regra escrita'],
    workPreference: 'Auditoria, qualidade, área jurídica, governança e controles regulatórios.',
  },
  'relacionamento-status': {
    archetype: 'O Líder Inspirador',
    tagline: 'Influência carismática, reconhecimento social e conexão real com as pessoas.',
    dynamics: 'Aqui o reconhecimento nasce da admiração e do vínculo com o grupo. Você gosta de ser querido, respeitado e lembrado como alguém que inspira e reúne pessoas.',
    strengths: ['Carisma, comunicação envolvente e poder de mobilização', 'Facilidade para criar alianças e ampliar contatos', 'Capacidade de manter a equipe animada em momentos difíceis'],
    blindspots: ['Sensibilidade alta à rejeição ou falta de aprovação do time', 'Pode adiar conversas duras com medo de perder admiração'],
    workPreference: 'Liderança de equipes, desenvolvimento de negócios, parcerias institucionais e representação de projetos.',
  },
  'justica-status': {
    archetype: 'O Líder de Princípios',
    tagline: 'Autoridade moral e respeito conquistados pelo exemplo e pela retidão.',
    dynamics: 'Busca ser respeitado não pelo cargo, mas pela coerência das atitudes e fidelidade aos valores. Espera consideração proporcional à dedicação justa que entrega ao time.',
    strengths: ['Liderança pelo exemplo e coerência entre fala e prática', 'Coragem para questionar decisões equivocadas', 'Respeito genuíno conquistado pela conduta'],
    blindspots: ['Pode se irritar rapidamente com jogos políticos internos', 'Risco de soar rígido demais ao discordar de decisões apenas pragmáticas'],
    workPreference: 'Direção ética, ouvidoria, mediação de conflitos e liderança voltada a propósito.',
  },
  'justica-relacionamento': {
    archetype: 'O Mediador Humano',
    tagline: 'Cuidado verdadeiro com o bem-estar coletivo, harmonia e inclusão justa.',
    dynamics: 'Acredita que o resultado de uma equipe só tem valor quando todos são tratados com dignidade, respeito e justiça. É quem une o grupo e não aceita que ninguém fique para trás.',
    strengths: ['Mediação cuidadosa de conflitos e pacificação do clima', 'Criação de ambiente seguro para todos se expressarem', 'Combate ativo a exclusões e tratamentos desiguais'],
    blindspots: ['Tende a absorver o cansaço e as dores emocionais da equipe', 'Pode gastar muita energia tentando equilibrar e agradar todos os lados'],
    workPreference: 'Gestão de cultura, mediação de conflitos, projetos sociais e liderança humanizada.',
  },
}

export function getScarfPairing(d1: ScarfDomain, d2: ScarfDomain): ScarfPairing {
  const key = PAIRING_KEY(d1, d2)
  return (
    SCARF_PAIRINGS[key] ?? {
      archetype: 'Perfil Dinâmico Multifacetado',
      tagline: 'Equilíbrio flexível entre prioridades sociais complementares.',
      dynamics: `Combina elementos fortes de ${SCARF_DOMAINS[d1].label} e ${SCARF_DOMAINS[d2].label}, ajustando suas reações conforme o momento e o ambiente.`,
      strengths: ['Versatilidade e boa adaptação a diferentes culturas de trabalho', 'Visão ampla do que motiva diferentes perfis na equipe'],
      blindspots: ['Pode alternar prioridades conforme a pressão do momento'],
      workPreference: 'Projetos variados com troca dinâmica entre áreas.',
    }
  )
}

const LETTER_DOMAIN: Record<string, ScarfDomain> = {
  a: 'status',
  b: 'certeza',
  c: 'autonomia',
  d: 'relacionamento',
  e: 'justica',
}

export interface ScarfOption {
  domain: ScarfDomain
  text: string
}
export interface ScarfQuestion {
  text: string
  options: ScarfOption[]
}

function q(text: string, a: string, b: string, c: string, d: string, e: string): ScarfQuestion {
  return {
    text,
    options: [
      { domain: LETTER_DOMAIN.a, text: a },
      { domain: LETTER_DOMAIN.b, text: b },
      { domain: LETTER_DOMAIN.c, text: c },
      { domain: LETTER_DOMAIN.d, text: d },
      { domain: LETTER_DOMAIN.e, text: e },
    ],
  }
}

export const SCARF_QUESTIONS: ScarfQuestion[] = [
  // 1-14 Originais
  q(
    'Vários membros da equipe da qual você faz parte estão discordando entre si e procuram você para pedir ajuda. Primeiramente, você:',
    'Pensa que seria mais fácil se estivesse no comando, para simplesmente dizer o que eles devem fazer',
    'Esclarece o que eles esperam de você',
    'Tenta resolver o problema sem ter que falar com ninguém',
    'Conversa com cada parte separadamente para ouvir o ponto de vista de cada um',
    'Procura por uma solução que seja satisfatória a todos'
  ),
  q(
    'Alguém está atrasado para a reunião. Qual é a sua reação?',
    'Você sente que foi negligenciado pela pessoa',
    'Você verifica qual era a hora, data e local corretos',
    'Você gostaria de estar com seu laptop, para não perder tempo esperando',
    'Você se pergunta o que pode ter provocado o atraso',
    'Você se irrita porque se esforçou muito para chegar a tempo'
  ),
  q(
    'Você recebeu um feedback negativo do seu líder sobre um projeto importante. Você:',
    'Fica decepcionado consigo por não ter atendido às expectativas do seu líder',
    'Pede mais detalhes sobre o feedback',
    'Decide fazer as coisas do seu jeito nos projetos futuros',
    'Se sente constrangido e evita seu chefe pelo resto da semana',
    'Pensa que o feedback negligenciou os aspectos positivos'
  ),
  q(
    'Um atendente do suporte técnico pede para que você espere na linha. Você:',
    'Fica irritado, pois ele não está dando a atenção devida a você',
    'Fica pensando sobre quanto tempo vai ter que esperar',
    'Usa o tempo para responder e-mails',
    'Sente pena da pessoa que colocou você em espera, ela parecia estressada',
    'Espera pacientemente, já que todos estão no mesmo barco'
  ),
  q(
    'Hoje é o seu primeiro dia como gestor e você está pensando sobre sua nova equipe. A sua primeira reunião é:',
    'Com seu superior, para descobrir o que é importante para a equipe',
    'Com toda a equipe, para esclarecer as expectativas',
    'Com cada membro da equipe, para descobrir como cada um gosta de ser gerenciado',
    'Um almoço descontraído para conhecer as pessoas',
    'Com o RH, para comparar seu salário com o do resto da equipe'
  ),
  q(
    'Você está indo para o aeroporto, onde vai embarcar para um voo internacional. Você:',
    'Chega ao aeroporto pontualmente, o avião não vai decolar sem você',
    'Chega ao aeroporto com muito tempo de sobra, chegar atrasado o estressa',
    'Se preocupa com a falta de opções para filmes e refeições',
    'Espera se sentar ao lado de alguém que seja agradável',
    'Torce para ser transferido para a classe executiva por conta do seu programa de milhas'
  ),
  q(
    'Sua família está pressionando você para passar mais tempo com eles. Você:',
    'Sente-se frustrado, pois eles não entendem o quão ocupado você está',
    'Gostaria de saber como fazê-los felizes',
    'Concorda com eles, desde que você decida o que vão fazer',
    'Sente-se mal por tê-los magoado',
    'Fica irritado com a falta de reconhecimento do seu esforço'
  ),
  q(
    'Você está procurando por um carro novo. Como você decide qual carro comprar?',
    'Não preciso discutir muito, eu já sei qual carro comprar',
    'Leio e comparo as avaliações da indústria',
    'Vou até as maiores concessionárias, onde há uma gama de escolhas ampla',
    'Minha família sempre compra em uma concessionária local; vou comprar lá também',
    'Acho o melhor preço através da internet'
  ),
  q(
    'Você se inscreveu em um novo treinamento. Você está:',
    'Satisfeito por poder melhorar suas qualificações',
    'Nervoso por conta das expectativas que serão postas sobre você',
    'Preocupado, podem pedir para você fazer algo que não o agrada',
    'Animado porque poderá conhecer pessoas novas',
    'Com esperança de que todos se esforcem igualmente'
  ),
  q(
    'Você está levando um velho amigo para jantar. É mais provável que você:',
    'O leve para o novo restaurante da cidade',
    'O leve onde as críticas são relativamente boas',
    'Primeiro descubra qual é a comida preferida do seu amigo para depois decidir onde ir',
    'Vá para o seu restaurante favorito, onde todos se conhecem',
    'Ligue para ele, assim vocês podem decidir juntos'
  ),
  q(
    'Amigos vão passar o final de semana na sua casa. Você:',
    'Preferiria que a viagem fosse na primavera, quando a cidade fica mais linda e as árvores estão floridas',
    'Passa a semana toda planejando o itinerário',
    'Espera ter um tempo para recarregar suas energias durante o final de semana',
    'Espera poder aproveitar bem o tempo com eles',
    'Envia sugestões do que podem fazer, assim eles escolhem as mais interessantes'
  ),
  q(
    'Seu chefe quer sair com você para comemorar o sucesso do último projeto. Você:',
    'Fica feliz por ele reconhecer o seu trabalho duro',
    'Esclarece com seu chefe o que exatamente o agradou',
    'Espera que possa escolher o lugar',
    'Sugere fazer algo com toda a equipe',
    'Acha ótimo que ele gaste um pouco da fortuna dele com você'
  ),
  q(
    'Sua equipe está trabalhando em um projeto importante, porém vocês precisam esperar pela decisão de outros departamentos. Você:',
    'Se estressa com a impressão de que isso vai comprometer a sua credibilidade',
    'Fala com os outros gerentes para saber mais detalhes',
    'Sente-se prejudicado por conta de toda essa burocracia',
    'Pensa no impacto que isso vai gerar na moral da sua equipe',
    'Gostaria que os outros entendessem o quanto isso prejudica sua equipe'
  ),
  q(
    'Está difícil conectar-se com alguns jovens da sua equipe. Você:',
    'Diz a eles que devem respeitá-lo, pois você é o gerente deles',
    'Fala com outros gerentes para descobrir o que funcionou para eles',
    'Lê artigos na internet à procura de coisas que possam ser implementadas',
    'Chama-os para um almoço, assim você pode melhorar a conexão com eles',
    'Pergunta a eles como você pode trabalhar esse problema'
  ),
  // 15-30 Novas questões estruturadas de alta qualidade no mesmo formato
  q(
    'Você foi convidado para apresentar os resultados do trimestre para a diretoria executiva. Antes da reunião, você:',
    'Espera ser publicamente reconhecido como o principal responsável pelo sucesso da equipe',
    'Revisa todas as métricas e dados detalhadamente para garantir que não haverá surpresas ou falhas',
    'Prefere estruturar a apresentação inteiramente do seu jeito, sem interferências rígidas',
    'Certifica-se de incluir todos os colegas que colaboraram para que se sintam parte da conquista',
    'Preocupa-se em destacar de forma justa o esforço proporcional de cada membro da equipe'
  ),
  q(
    'A empresa anunciou uma reestruturação repentina nos processos internos. Sua primeira reação é:',
    'Pensar em como essa mudança afetará o seu nível de influência e visibilidade perante a liderança',
    'Sentir incômodo pela falta de clareza imediata sobre quais serão as novas regras e expectativas',
    'Querer garantir que ainda terá liberdade para decidir como executar suas próprias entregas',
    'Conversar com os colegas para saber como estão lidando com a novidade e apoiá-los',
    'Avaliar se a reestruturação será aplicada de maneira igualitária e transparente para todos'
  ),
  q(
    'O seu gestor propõe novas metas de desempenho para o próximo semestre. Você:',
    'Analisa se o cumprimento dessas metas trará maior destaque profissional e prestígio na empresa',
    'Esclarece exatamente quais são os indicadores, prazos e critérios de avaliação esperados',
    'Busca negociar liberdade para definir o plano de ação e os caminhos para atingir os objetivos',
    'Procura alinhar as metas com a equipe para garantir que todos se apoiem mutuamente',
    'Verifica se as metas são realistas e distribuídas de forma equitativa entre todos os integrantes'
  ),
  q(
    'Dois projetos diferentes exigem a sua atenção imediata com prazos concorrentes. Você:',
    'Escolhe o projeto que lhe dará maior visibilidade e reconhecimento junto à alta liderança',
    'Busca definir uma ordem de prioridade clara e oficializada com a chefia para evitar ambiguidades',
    'Assume o controle da situação e decide por conta própria qual entrega priorizar',
    'Consulta os envolvidos em ambos os projetos para negociar prazos que preservem a harmonia',
    'Avalia qual projeto tem um compromisso mais justo com os prazos acordados com os clientes'
  ),
  q(
    'A empresa decide adotar um novo modelo de trabalho. Sua principal preocupação é:',
    'Perder oportunidades de interagir diretamente com os líderes e demonstrar seu valor no dia a dia',
    'Saber exatamente quais dias, horários e regras devem ser cumpridos sem margem para confusão',
    'Ter flexibilidade para gerenciar seu próprio tempo e escolher onde produzir melhor',
    'Manter os momentos de convivência e o vínculo de amizade com os colegas de equipe',
    'Garantir que a política de presença seja aplicada de forma justa e sem privilégios para alguns'
  ),
  q(
    'Durante a avaliação de desempenho anual, o foco principal que você busca é:',
    'Saber se sua contribuição única está sendo notada e valorizada em comparação aos demais',
    'Receber diretrizes claras e objetivas sobre o que precisa manter ou ajustar no próximo ciclo',
    'Ter espaço para propor suas próprias iniciativas de melhoria sem microgerenciamento',
    'Fortalecer a parceria e a confiança mútua na relação com seu gestor',
    'Certificar-se de que a avaliação baseou-se em critérios justos, imparciais e transparentes'
  ),
  q(
    'Um erro cometido em um relatório importante da sua área é descoberto. Você:',
    'Preocupa-se com a impressão que isso causará sobre a sua competência profissional',
    'Quer entender exatamente onde o processo falhou para criar um controle que impeça a repetição',
    'Assume a responsabilidade de corrigir o problema imediatamente do seu próprio modo',
    'Busca conversar com a outra área para manter o bom relacionamento e esclarecer o ocorrido',
    'Assegura-se de que o erro seja tratado de forma construtiva, sem culpas injustas'
  ),
  q(
    'Um novo profissional experiente chega para integrar a sua equipe de trabalho. Você:',
    'Fica atento para ver como a chegada da nova pessoa impacta sua posição e influência no grupo',
    'Preocupa-se em entender rapidamente quais serão as atribuições e o papel exato do novo colega',
    'Dá espaço para que a pessoa trabalhe livremente, sem interferir excessivamente na sua rotina',
    'Faz questão de acolher o colega, convidando-o para almoçar e integrá-lo ao grupo',
    'Observa se a carga de trabalho está sendo distribuída de maneira justa entre todos'
  ),
  q(
    'Uma reunião de equipe é marcada sem pauta definida com antecedência. Sua reação imediata é:',
    'Pensar se terá espaço para expor suas ideias e demonstrar seu valor na discussão',
    'Sentir incômodo pela falta de planejamento e pauta estruturada para a reunião',
    'Aproveitar a liberdade para direcionar os tópicos para o que considera mais produtivo',
    'Ver a reunião como uma oportunidade agradável de trocar ideias e fortalecer o grupo',
    'Questionar se o tempo de todos está sendo respeitado com uma pauta justa e objetiva'
  ),
  q(
    'Seu gestor delega a você uma responsabilidade de grande visibilidade. Você:',
    'Vê isso como uma validação importante do seu prestígio e competência perante a organização',
    'Solicita direcionamentos claros sobre os limites de autonomia e os entregáveis esperados',
    'Fica entusiasmado com a liberdade para conduzir o projeto do seu próprio jeito',
    'Compartilha a conquista com a equipe e convida outros para participarem junto',
    'Verifica se os recursos e o apoio necessários foram disponibilizados de forma justa'
  ),
  q(
    'Surgem comentários na equipe sobre diferenças nas condições de trabalho. Você:',
    'Analisa onde você se posiciona em termos de valorização e reconhecimento',
    'Busca informações oficiais e transparentes sobre as políticas da empresa',
    'Prefere focar na sua própria carreira e negociação independente',
    'Preocupa-se com o clima de desconfiança que isso pode gerar entre os membros da equipe',
    'Considera inadmissível qualquer tratamento desigual ou falta de equidade nas regras'
  ),
  q(
    'Você tem uma ideia inovadora para melhorar a operação diária. Para implementá-la, você:',
    'Espera que sua sugestão seja publicamente reconhecida e elogiada pela diretoria',
    'Desenvolve um plano detalhado com etapas previsíveis para mitigar qualquer risco',
    'Testa a ideia por conta própria antes de pedir autorização formal',
    'Apresenta a ideia primeiro aos colegas mais próximos para testar o apoio do grupo',
    'Certifica-se de que o mérito e os benefícios sejam distribuídos justamente entre todos'
  ),
  q(
    'O volume de trabalho aumenta drasticamente devido a uma demanda urgente de última hora. Você:',
    'Aceita o desafio para demonstrar sua capacidade superior de entrega sob pressão',
    'Exige clareza imediata sobre quais outras tarefas devem ser pausadas para focar na urgência',
    'Reorganiza sua própria agenda e ritmo de trabalho do modo que julgar mais eficiente',
    'Propõe que a equipe se una em regime de mutirão para ajudarem uns aos outros',
    'Repudia quando demandas excessivas recaem sempre sobre as mesmas pessoas'
  ),
  q(
    'A alta liderança comunica uma grande mudança estratégica sem abrir espaço para debate. Você:',
    'Avalia o impacto dessa decisão na sua relevância e influência na estrutura corporativa',
    'Busca entender detalhadamente o racional por trás da decisão para recuperar a previsibilidade',
    'Incomoda-se com a imposição vertical e a falta de autonomia nas decisões locais',
    'Observa como a equipe reage coletivamente para manter o espírito de união e apoio',
    'Analisa se a decisão foi tomada de forma transparente e ética com todos os envolvidos'
  ),
  q(
    'Sua área precisa contratar um novo fornecedor externo para um projeto crítico. Você prioriza:',
    'Uma marca de prestígio reconhecido no mercado que eleve o status do projeto',
    'Um fornecedor com histórico comprovado de confiabilidade e processos previsíveis',
    'Flexibilidade para adaptar o escopo e os entregáveis conforme as necessidades evoluírem',
    'Uma parceria baseada em forte proximidade humana, confiança mútua e sinergia',
    'Uma concorrência absolutamente transparente, justa e com critérios éticos'
  ),
  q(
    'Um projeto complexo foi concluído com sucesso após meses de esforço. Na comemoração, você valoriza mais:',
    'Receber um agradecimento público nominal destacando o seu protagonismo na conquista',
    'Saber que os processos e padrões estabelecidos servirão de garantia segura para o futuro',
    'A liberdade para decidir como usará seu tempo de descanso após a conclusão',
    'O momento de confraternização e celebração afetuosa com as pessoas da equipe',
    'A certeza de que todos os participantes foram justamente recompensados e reconhecidos'
  ),
]

export type ScarfScores = Record<ScarfDomain, number>

export function calculateScarfScores(answers: Record<string, ScarfDomain>): ScarfScores {
  const scores: ScarfScores = { status: 0, certeza: 0, autonomia: 0, relacionamento: 0, justica: 0 }
  for (const d of Object.values(answers)) {
    if (d in scores) scores[d] += 1
  }
  return scores
}

export function rankScarf(scores: ScarfScores): ScarfDomain[] {
  return [...SCARF_ORDER].sort((a, b) => scores[b] - scores[a])
}

export const SCARF_TOTAL = SCARF_QUESTIONS.length // 30
