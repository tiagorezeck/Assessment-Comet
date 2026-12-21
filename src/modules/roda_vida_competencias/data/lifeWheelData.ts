import type { LifeWheelAreaDef } from "../types";

export const WHEEL_AREAS: LifeWheelAreaDef[] = [
  {
    key: 'espiritualidade',
    label: 'Espiritualidade',
    category: 'roda-da-vida',
    iconName: 'Sparkles',
    description: 'Conexão com a transcendência, valores íntimos, fé e sentido existencial profundo.',
    questions: [
      'Tenho uma rotina consistente de oração, meditação ou quietude interior.',
      'Leio a Bíblia ou literatura inspiradora regularmente com entendimento.',
      'Minha fé e valores morais influenciam minhas decisões diárias.',
      'Tenho intimidade real com Deus e paz de espírito.',
      'Tenho prazer em estar na presença de Deus e cultivar minha vida interior.'
    ]
  },
  {
    key: 'saudeFisica',
    label: 'Saúde Física',
    category: 'roda-da-vida',
    iconName: 'Activity',
    description: 'Vitalidade corporal, padrão de sono, nutrição, resistência e prevenção de doenças.',
    questions: [
      'Cuido bem da minha alimentação diária de forma equilibrada e nutritiva.',
      'Pratico exercícios físicos regularmente (ao menos 3 vezes por semana).',
      'Tenho energia e disposição suficiente no meu dia a dia.',
      'Durmo bem o suficiente para acordar recuperado e lúcido.',
      'Estou satisfeito com minha condição física e exames de saúde atuais.'
    ]
  },
  {
    key: 'saudeEmocional',
    label: 'Saúde Emocional',
    category: 'roda-da-vida',
    iconName: 'Heart',
    description: 'Autocorreção sob pressão, tolerância a frustrações, autocompaixão e inteligência intrapsíquica.',
    questions: [
      'Lido bem com momentos de pressão, cobrança e estresse agudo.',
      'Tenho autocontrole emocional e não ajo impulsivamente pela raiva ou medo.',
      'Me sinto em paz interior e serenidade na maior parte do tempo.',
      'Enfrento meus conflitos internos e sentimentos em vez de reprimi-los.',
      'Lido bem com frustrações, críticas e quebra de expectativas.'
    ]
  },
  {
    key: 'desenvolvimento',
    label: 'Desenvolvimento Pessoal',
    category: 'roda-da-vida',
    iconName: 'BookOpen',
    description: 'Aprendizado contínuo, leitura, aquisição de novas habilidades e abertura a feedback.',
    questions: [
      'Estou aprendendo coisas novas e expandindo meu repertório intelectual.',
      'Invisto intencionalmente tempo e recursos no meu crescimento pessoal.',
      'Leio livros, artigos ou estudo com frequência semanal.',
      'Aceito correções, conselhos e feedbacks construtivos sem melindre.',
      'Tenho disciplina mental para evoluir constantemente.'
    ]
  },
  {
    key: 'familia',
    label: 'Família',
    category: 'roda-da-vida',
    iconName: 'Home',
    description: 'Presença afetiva, estabilidade dos laços familiares, perdão e harmonia no lar.',
    questions: [
      'Dedico tempo de qualidade real e desatento às telas à minha família.',
      'Tenho um bom relacionamento e respeito mútuo no ambiente familiar.',
      'Resolvo conflitos e desentendimentos familiares com maturidade e diálogo.',
      'Sou presente emocionalmente na vida dos meus familiares.',
      'Existe um diálogo saudável, transparente e afetuoso em nossa convivência.'
    ]
  },
  {
    key: 'conjugal',
    label: 'Relacionamento Conjugal',
    category: 'roda-da-vida',
    iconName: 'Users',
    description: 'Cumplicidade a dois, intimidade, alinhamento de planos, admiração e suporte recíproco.',
    questions: [
      'Existe diálogo transparente, honesto e sem medo no relacionamento.',
      'Demonstro amor, carinho e apreço com frequência espontânea.',
      'Resolvemos divergências de opiniões com maturidade, sem ofensas.',
      'Há verdadeira parceria, lealdade e apoio mútuo nos projetos de vida.',
      'Investimos tempo intencional de qualidade a sós regularmente.'
    ]
  },
  {
    key: 'social',
    label: 'Vida Social & Amizades',
    category: 'roda-da-vida',
    iconName: 'Smile',
    description: 'Rede de apoio de amizades sólidas, convivência comunitária e pertencimento.',
    questions: [
      'Cultivo amizades saudáveis, leais e edificantes.',
      'Me relaciono bem com as pessoas ao meu redor e crio empatia rápida.',
      'Participo de momentos sociais, confraternizações e lazer em grupo.',
      'Tenho pessoas confiáveis com quem posso contar em momentos difíceis.',
      'Me comunico com clareza, empatia e escuta ativa em grupos.'
    ]
  },
  {
    key: 'carreira',
    label: 'Carreira / Ministério',
    category: 'roda-da-vida',
    iconName: 'Briefcase',
    description: 'Vocação, realização profissional, impacto ético e sentimento de utilidade.',
    questions: [
      'Estou satisfeito com minha atuação e trajetória profissional atual.',
      'Sinto que cumpro meu chamado, propósito de trabalho ou vocação.',
      'Tenho clareza dos meus objetivos e próximos passos nesta área.',
      'Meu trabalho gera impacto positivo palpável na vida de outras pessoas.',
      'Sinto alegria, motivação e dignidade no que faço diariamente.'
    ]
  },
  {
    key: 'financas',
    label: 'Finanças & Prosperidade',
    category: 'roda-da-vida',
    iconName: 'Wallet',
    description: 'Controle orçamentário, poupança, liberdade financeira e tranquilidade com compromissos.',
    questions: [
      'Tenho controle financeiro claro das minhas entradas, saídas e investimentos.',
      'Consigo poupar e investir uma porcentagem consistente da minha renda.',
      'Estou satisfeito com minha capacidade de geração de receita atual.',
      'Tenho dívidas sob total controle ou vivo livre de endividamento nocivo.',
      'Planejo com segurança e estratégia meu futuro financeiro e aposentadoria.'
    ]
  },
  {
    key: 'negocios',
    label: 'Negócios / Projetos',
    category: 'roda-da-vida',
    iconName: 'TrendingUp',
    description: 'Iniciativas empreendedoras, viabilização de ideias e geração de valor sistêmico.',
    questions: [
      'Meus projetos e iniciativas estratégicas estão avançando no ritmo planejado.',
      'Tenho clareza das metas quantitativas e qualitativas dos meus projetos.',
      'Sou organizado e metódico na gestão de etapas, prazos e recursos.',
      'Estou gerando resultado sustentável, tração ou lucro tangível.',
      'Tenho uma visão clara de escala, crescimento e diferenciação.'
    ]
  },
  {
    key: 'lazer',
    label: 'Lazer & Descanso',
    category: 'roda-da-vida',
    iconName: 'Sun',
    description: 'Capacidade de desconectar, desfrutar de hobbies, relaxamento regenerativo e prazer.',
    questions: [
      'Tenho momentos regulares e protegidos de descanso ao longo da semana.',
      'Consigo verdadeiramente me desligar das preocupações do trabalho.',
      'Pratico atividades de lazer e hobbies que me recarregam emocionalmente.',
      'Mantenho um equilíbrio sadio entre responsabilidades e pausas relaxantes.',
      'Me sinto renovado mentalmente e com ânimo após períodos de descanso.'
    ]
  },
  {
    key: 'proposito',
    label: 'Propósito & Missão de Vida',
    category: 'roda-da-vida',
    iconName: 'Compass',
    description: 'Norte moral, legado intencional, sensação de significância e alinhamento de conduta.',
    questions: [
      'Tenho clareza límpida do meu propósito e dos valores centrais da minha vida.',
      'Minhas ações cotidianas estão alinhadas com esse propósito maior.',
      'Sinto que minha existência tem significado real e gera transformação.',
      'Tenho uma visão inspiradora de futuro para os próximos 5 a 10 anos.',
      'Sinto profunda realização e convicção com a direção geral da minha vida.'
    ]
  }
];


export const SCALE_DESCRIPTIONS: Record<number, { title: string; hint: string }> = {
  1: { title: 'Crítico / Nulo', hint: 'Completamente ausente ou negligenciado na minha rotina' },
  2: { title: 'Muito Fraco', hint: 'Raras ocorrências com forte sensação de déficit' },
  3: { title: 'Fraco', hint: 'Ocasional, mas com frequente inconsistência' },
  4: { title: 'Abaixo da Média', hint: 'Alguma iniciativa, porém sem constância nem resultado' },
  5: { title: 'Regular / Mediano', hint: 'Nem bom nem ruim; oscila conforme as circunstâncias' },
  6: { title: 'Razoável', hint: 'Funciona na maior parte do tempo com espaço claro para evolução' },
  7: { title: 'Bom', hint: 'Consistente, traz estabilidade e sensação de progresso' },
  8: { title: 'Muito Bom', hint: 'Frequente, bem estruturado e com resultados sólidos' },
  9: { title: 'Excelente', hint: 'Ponto forte destacado, com disciplina e alta satisfação' },
  10: { title: 'Pleno / Excepcional', hint: 'Estado de maestria, paz e consistência máxima diária' }
};

export const AREA_EXPLANATIONS: Record<string, {
  whatItIs: string;
  lowScoreImpact: string;
  highScoreImpact: string;
  recommendedFocus: string;
}> = {
  espiritualidade: {
    whatItIs: 'A âncora existencial que fornece propósito, sentido de transcendência e paz de espírito inabalável diante das tempestades.',
    lowScoreImpact: 'Sensação de vazio existencial, ansiedade por controle excessivo, fragilidade moral e reatividade diante de imprevistos.',
    highScoreImpact: 'Serenidade profunda, resiliência perante o caos e capacidade de enxergar sentido nas dores e nos sucessos.',
    recommendedFocus: 'Reserve 15 minutos diários ao acordar para meditação silenciosa, oração e leitura com propósito reflexivo.'
  },
  saudeFisica: {
    whatItIs: 'O substrato biológico de toda inteligência emocional. Sem neurotransmissores regulados, o autocontrole rui.',
    lowScoreImpact: 'Fadiga crônica, névoa mental, oscilações severas de humor, baixa imunidade e falta de disposição vital.',
    highScoreImpact: 'Energia abundante, clareza cognitiva, sono reparador e vigor para superar longas jornadas com foco.',
    recommendedFocus: 'Priorize higiene do sono (7 a 8 horas), hidratação adequada de 2 a 3 litros de água e 30 minutos de caminhada rápida.'
  },
  saudeEmocional: {
    whatItIs: 'O núcleo da Inteligência Emocional: a capacidade de reconhecer impulsos, nomear afetos e agir com sobriedade.',
    lowScoreImpact: 'Explosões de raiva ou paralisia pelo medo, mágoas guardadas, somatização de dores físicas e estresse contínuo.',
    highScoreImpact: 'Paz de espírito, capacidade de manter o centro sob pressão extrema e rápida recuperação de frustrações.',
    recommendedFocus: 'Pratique pausas de respiração diafragmática (técnica 4-7-8) antes de reuniões tensas e registre seus gatilhos mentais.'
  },
  desenvolvimento: {
    whatItIs: 'A fome de expansão da consciência, superação da ignorância e refinamento deliberado de competências.',
    lowScoreImpact: 'Obsolescência técnica, perda de relevância profissional, acomodação mental e fechamento para novas ideias.',
    highScoreImpact: 'Mentalidade de crescimento contínuo, adaptabilidade a mudanças de mercado e alto valor agregado.',
    recommendedFocus: 'Adote a regra de 30 minutos diários de leitura de livros profundos e escuta de cursos conceituados.'
  },
  familia: {
    whatItIs: 'O refúgio de amor incondicional, matriz de formação de caráter e raiz de segurança psicológica do ser humano.',
    lowScoreImpact: 'Sensação de solidão, culpa velada, distanciamento afetivo dos filhos ou pais e perda da base emocional.',
    highScoreImpact: 'Segurança afetiva profunda, ambiente de descanso genuíno no lar e apoio incondicional para enfrentar o mundo.',
    recommendedFocus: 'Crie uma noite temática da família sem aparelhos eletrônicos, promovendo conversa aberta e olho no olho.'
  },
  conjugal: {
    whatItIs: 'O pacto de cumplicidade amorosa, respeito mútuo, intimidade e suporte mútuo entre dois parceiros de vida.',
    lowScoreImpact: 'Frieza afetiva, ressentimentos não verbalizados, convivência mecânica de meros colegas de quarto e desgaste mental.',
    highScoreImpact: 'Força multiplicada, admiração mútua, libido e energia compartilhada para enfrentar as batalhas da vida.',
    recommendedFocus: 'Institua um encontro semanal a dois (date night) para escuta ativa das necessidades do outro sem críticas.'
  },
  social: {
    whatItIs: 'A teia de amizades genuínas que celebra suas vitórias sem inveja e oferece ombro fraterno na aflição.',
    lowScoreImpact: 'Isolamento tóxico, sobrecarga sobre o parceiro(a) e falta de diversidade de pontos de vista.',
    highScoreImpact: 'Pertencimento comunitário, redução de estresse por risos partilhados e suporte leal em tempos difíceis.',
    recommendedFocus: 'Retome contato intencional com dois amigos verdadeiros e organize um almoço ou café presencial neste mês.'
  },
  carreira: {
    whatItIs: 'A expressão exterior dos seus talentos, servindo ao próximo e gerando impacto positivo no mundo.',
    lowScoreImpact: 'Desmotivação na segunda-feira, sensação de desperdício de potencial e sentimento de mera sobrevivência.',
    highScoreImpact: 'Sensação vibrante de vocação cumprida, prestígio merecido e alegria intrínseca ao trabalhar.',
    recommendedFocus: 'Mapeie as 3 atividades profissionais em que você gera 80% do seu valor e renegocie ou delegue o restante.'
  },
  financas: {
    whatItIs: 'A gestão responsável dos recursos materiais como ferramenta de paz, liberdade e generosidade.',
    lowScoreImpact: 'Ansiedade crônica, noites em claro, brigas conjugais por dinheiro e submissão a trabalhos abusivos por necessidade.',
    highScoreImpact: 'Liberdade de escolha, tranquilidade para o futuro e capacidade de investir em sonhos e auxiliar quem precisa.',
    recommendedFocus: 'Monte uma planilha simples de gastos, elimine 3 despesas invisíveis e destine 10% de cada ganho para reserva.'
  },
  negocios: {
    whatItIs: 'A capacidade de conceber, estruturar e executar empreendimentos que geram valor para a sociedade e retorno sustentável.',
    lowScoreImpact: 'Planos que nunca saem do papel, desorganização operacional crônica e frustração por falta de tração.',
    highScoreImpact: 'Autonomia geradora de riqueza, inovação contínua e ecossistema de projetos que prosperam com processos sólidos.',
    recommendedFocus: 'Defina 1 Indicador Chave de Sucesso (KPI) semanal e crie um quadro visual com metas quinzenais objetivas.'
  },
  lazer: {
    whatItIs: 'O sagrado direito à pausa reparadora, ao ócio criativo e à contemplação da beleza desinteressada.',
    lowScoreImpact: 'Esgotamento (burnout), perda de criatividade, irritabilidade e envelhecimento precoce por excesso de trabalho.',
    highScoreImpact: 'Mente fresca e inspirada, jovialidade, redução da pressão arterial e insights criativos que surgem no repouso.',
    recommendedFocus: 'Bloqueie na sua agenda um dia inteiro ou ao menos um turno do final de semana como tempo sagrado de desconexão.'
  },
  proposito: {
    whatItIs: 'A bússola interior que responde ao "Por que estou aqui?" e norteia todas as renúncias e escolhas difíceis.',
    lowScoreImpact: 'Sensação de estar à deriva, vulnerabilidade à opinião dos outros e crise de meia-idade precoce.',
    highScoreImpact: 'Firmeza moral inabalável, clareza para dizer "não" a distrações e motivação incansável em longos horizontes.',
    recommendedFocus: 'Escreva em um parágrafo sua declaração pessoal de missão de vida e revise-a semanalmente.'
  }
};

export const PDI_TEMPLATES: Record<string, {
  title: string;
  why: string;
  actionPlan: string;
  frequency: string;
  metric: string;
  horizon: '30_dias' | '90_dias' | '180_dias';
}[]> = {
  saudeEmocional: [
    {
      title: 'Check-in Emocional e Desaceleração Respiratória',
      why: 'Regular o sistema nervoso autônomo e interromper o ciclo de estresse crônico que degrada a inteligência emocional.',
      actionPlan: 'Realizar 3 pausas diárias de 3 minutos para respiração consciente (inspirar 4s, segurar 4s, expirar 6s) e anotar a emoção dominante.',
      frequency: 'Diário (manhã, tarde, noite)',
      metric: 'Ao menos 20 dias no mês com os 3 registros concluídos',
      horizon: '30_dias'
    },
    {
      title: 'Mapeamento de Gatilhos e Descompressão Ativa',
      why: 'Desenvolver metacognição: saber exatamente quais pessoas ou situações disparam reações impulsivas.',
      actionPlan: 'Listar os 5 maiores gatilhos de estresse da rotina e desenhar uma resposta ensaiada para cada um antes que aconteçam.',
      frequency: 'Semanal (revisão de domingo)',
      metric: 'Redução de 50% dos episódios de reatividade ou estresse descontrolado',
      horizon: '90_dias'
    }
  ],
  saudeFisica: [
    {
      title: 'Higiene do Sono & Hidratação de Alta Performance',
      why: 'O cérebro limpa resíduos metabólicos e consolida a memória emocional durante o sono profundo.',
      actionPlan: 'Desligar telas 45 minutos antes de deitar, manter o quarto escuro e beber 500ml de água logo ao despertar.',
      frequency: 'Diário',
      metric: 'Mínimo de 7 horas de sono com sensação de descanso ao acordar',
      horizon: '30_dias'
    },
    {
      title: 'Rotina Semanal de Exercício Físico Não Negociável',
      why: 'Estimular a neurogênese e liberação de endorfina/dopamina para sustentação do humor.',
      actionPlan: 'Agendar na segunda-feira 3 blocos de 40 minutos para musculação, corrida ou caminhada vigorosa.',
      frequency: '3 vezes por semana',
      metric: '12 treinos completados no mês',
      horizon: '90_dias'
    }
  ],
  financas: [
    {
      title: 'Diagnóstico Orçamentário e Corte de Despesas Invisíveis',
      why: 'Eliminar a ansiedade de não saber para onde o dinheiro está escorrendo no final do mês.',
      actionPlan: 'Auditar os extratos bancários dos últimos 60 dias, classificar em custos fixos e variáveis, e cancelar assinaturas inúteis.',
      frequency: 'Quinzenal',
      metric: 'Redução imediata de 15% nos gastos superfluos',
      horizon: '30_dias'
    },
    {
      title: 'Construção da Reserva de Emergência e Blindagem',
      why: 'Proporcionar segurança psicológica para tomar decisões profissionais corajosas sem desespero.',
      actionPlan: 'Automatizar transferência de 10% a 20% de qualquer receita para uma conta de investimento seguro de liquidez diária.',
      frequency: 'Mensal',
      metric: 'Atingir o equivalente a 3 meses de custo de vida na reserva',
      horizon: '180_dias'
    }
  ],
  lazer: [
    {
      title: 'Sabbath Digital & Bloqueio Sagrado de Descanso',
      why: 'Prevenir o colapso cognitivo e permitir que a mente subconsciente processe insights e restaure a vitalidade.',
      actionPlan: 'Definir 1 bloco semanal de 6 horas sem e-mails, sem WhatsApp de trabalho e focado em lazer ao ar livre ou hobby.',
      frequency: 'Semanal',
      metric: '4 blocos de desconexão profunda cumpridos no mês',
      horizon: '30_dias'
    }
  ],
  familia: [
    {
      title: 'Tempo de Qualidade Intencional e Escuta Afetuosa',
      why: 'Fortalecer os vínculos de apego seguro e garantir presença real com quem importa.',
      actionPlan: 'Sentar à mesa para refeições sem celular e fazer perguntas abertas sobre o dia e os sentimentos de cada familiar.',
      frequency: '4 vezes por semana',
      metric: 'Sensação explícita de harmonia e elogio mútuo no lar',
      horizon: '30_dias'
    }
  ],
  desenvolvimento: [
    {
      title: 'Plano de Leitura & Estudo Reflexivo',
      why: 'Alimentar o intelecto com ideias elevadas para transformar pensamentos em decisões maduras.',
      actionPlan: 'Ler 15 a 20 páginas por dia de livros clássicos ou de desenvolvimento humano, sublinhando e anotando aprendizados.',
      frequency: 'Diário',
      metric: 'Concluir 1 livro relevante a cada 25 dias',
      horizon: '90_dias'
    }
  ],
  espiritualidade: [
    {
      title: 'Tempo Diário no Silêncio e Renovação Interior',
      why: 'Alinhar o coração aos princípios eternos, neutralizar a vaidade e encontrar paz perene.',
      actionPlan: 'Dedicar 15 minutos matinais para oração sincera, gratidão explícita por 3 bênçãos e meditação nas escrituras sagradas.',
      frequency: 'Diário ao amanhecer',
      metric: '25 dias de prática intencional no mês',
      horizon: '30_dias'
    }
  ],
  carreira: [
    {
      title: 'Alinhamento Vocacional e Foco nas Forças Únicas',
      why: 'Trabalhar em áreas onde seus talentos naturais geram 10x mais impacto com menor fricção.',
      actionPlan: 'Identificar seus 3 maiores talentos apontados no teste e construir uma proposta de valor clara para o seu trabalho atual.',
      frequency: 'Revisão mensal',
      metric: '1 projeto estratégico entregue com alta visibilidade e satisfação',
      horizon: '90_dias'
    }
  ],
  conjugal: [
    {
      title: 'Tempo de Qualidade Intencional a Dois',
      why: 'Fortalecer a cumplicidade conjugal, renovar o afeto e prevenir desgastes na convivência diária.',
      actionPlan: 'Reservar 1 noite por semana para um momento exclusivo a dois, conversando sobre sentimentos, projetos e sonhos sem aparelhos eletrônicos.',
      frequency: 'Semanal',
      metric: '4 encontros intencionais a dois realizados no mês',
      horizon: '30_dias'
    }
  ],
  social: [
    {
      title: 'Ativação e Nutrição de Amizades Edificantes',
      why: 'O isolamento social amplifica o estresse; uma rede de apoio fraterna traz leveza e acolhimento.',
      actionPlan: 'Agendar um almoço, café ou conversa focada com amigos significativos ao longo do mês para trocas autênticas e apoio mútuo.',
      frequency: 'Quinzenal',
      metric: '2 conexões sociais autênticas mantidas por mês',
      horizon: '30_dias'
    }
  ],
  negocios: [
    {
      title: 'Gestão Estratégica e Tração de Projetos',
      why: 'Garantir tração prática, transformar intenções empreendedoras em rotinas mensuráveis e gerar retorno sustentável.',
      actionPlan: 'Definir 1 indicador-chave (KPI) semanal para o projeto e auditar o avanço em bloco fixo de 2 horas na sexta-feira.',
      frequency: 'Semanal',
      metric: '100% dos marcos do projeto revisados e atingidos no mês',
      horizon: '90_dias'
    }
  ],
  proposito: [
    {
      title: 'Declaração de Missão e Alinhamento de Prioridades',
      why: 'Ter clareza do significado da própria jornada para tomar decisões difíceis com serenidade moral e foco.',
      actionPlan: 'Escrever em uma folha sua missão de vida, revisar suas 3 maiores prioridades do ano e dizer não a 2 compromissos que drenam tempo sem gerar legado.',
      frequency: 'Mensal',
      metric: 'Declaração de propósito redigida e revisada quinzenalmente',
      horizon: '90_dias'
    }
  ]
};

