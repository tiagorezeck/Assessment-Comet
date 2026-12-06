/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DimensionKey, DimensionMetadata, CombinationKey, CombinationMetadata } from '../types/perfilMental';

export const DIMENSIONS_METADATA: Record<DimensionKey, DimensionMetadata> = {
  T: {
    key: 'T',
    name: 'Tarefa',
    quadrantName: 'T: Tarefa',
    discTag: 'D: Dominante',
    color: '#ef4444', // Red (Dominante / Ação / Foco em Resultados)
    accentBg: 'rgba(239, 68, 68, 0.12)',
    description: 'Foco em resultados concretos, determinação, agilidade nas entregas e disposição para vencer desafios.',
    keywords: [
      'Focado',
      'Determinado',
      'Persistente',
      'Competitivo',
      'Objetivo',
      'Orientado a resultados',
      'Direcionado à ação'
    ],
    cognitiveStyle: 'Pensamento lógico, prático e direto ao ponto. Costuma ligar rapidamente o esforço que precisa fazer ao resultado que deseja alcançar.',
    problemSolving: 'Vai direto ao que resolve o problema, corta distrações e destrava etapas paradas para fazer as coisas acontecerem.',
    decisionMaking: 'Decide com rapidez e firmeza, avaliando custos, ganhos imediatos e o que traz mais vantagem prática para o objetivo.',
    workStyle: 'Ganha energia com metas desafiadoras, critérios claros, autonomia para agir e reconhecimento pelo que entrega.',
    position: 'Superior Esquerdo'
  },
  L: {
    key: 'L',
    name: 'Liberdade',
    quadrantName: 'L: Liberdade',
    discTag: 'I: Influente',
    color: '#eab308', // Yellow (Influente / Visão / Inovação / Otimismo)
    accentBg: 'rgba(234, 179, 8, 0.12)',
    description: 'Foco em ideias novas, visão de futuro, busca por caminhos diferentes e facilidade para lidar com mudanças.',
    keywords: [
      'Idealista',
      'Criativo',
      'Visionário',
      'Explorador',
      'Inovador',
      'Flexível',
      'Aberto a possibilidades'
    ],
    cognitiveStyle: 'Pensamento amplo, intuitivo e visual. Enxerga conexões entre assuntos diferentes e imagina cenários que ainda não existem.',
    problemSolving: 'Procura saídas fora do padrão comum, questiona hábitos antigos e aceita testar novidades mesmo sem garantia total.',
    decisionMaking: 'Costuma decidir pela intuição, pela originalidade da ideia e pelo potencial de mudança no longo prazo, preferindo caminhos com mais liberdade.',
    workStyle: 'Prefere autonomia, ambientes dinâmicos e variados, com espaço para criar e pouca burocracia.',
    position: 'Superior Direito'
  },
  E: {
    key: 'E',
    name: 'Estrutura',
    quadrantName: 'E: Estrutura',
    discTag: 'C: Conforme',
    color: '#3b82f6', // Blue (Conforme / Análise / Meticulosidade / Processos)
    accentBg: 'rgba(59, 130, 246, 0.12)',
    description: 'Foco em planejamento cuidadoso, constância, processos bem organizados e segurança no que faz.',
    keywords: [
      'Confiável',
      'Meticuloso',
      'Previsível',
      'Organizado',
      'Planejador',
      'Cauteloso',
      'Orientado a processos'
    ],
    cognitiveStyle: 'Pensamento passo a passo, organizado e atento aos detalhes. Mapeia etapas, prevê possíveis falhas e valoriza a ordem.',
    problemSolving: 'Analisa informações com cuidado, organiza prazos e cria rotinas claras para evitar erros e imprevistos.',
    decisionMaking: 'Baseia suas escolhas em fatos verificados, normas claras e análise cuidadosa dos riscos antes de agir.',
    workStyle: 'Rende melhor em ambientes estáveis, com papéis definidos, orientações claras e bom padrão de qualidade.',
    position: 'Inferior Esquerdo'
  },
  R: {
    key: 'R',
    name: 'Relacionamento',
    quadrantName: 'R: Relacionamento',
    discTag: 'S: Estável',
    color: '#22c55e', // Green (Estável / Empatia / Cooperação / Harmonia)
    accentBg: 'rgba(34, 197, 94, 0.12)',
    description: 'Foco nas relações humanas, empatia, espírito de equipe, cooperação e clima harmonioso.',
    keywords: [
      'Divertido',
      'Espiritual',
      'Caridoso',
      'Cooperativo',
      'Sociável',
      'Acolhedor',
      'Orientado às pessoas'
    ],
    cognitiveStyle: 'Pensamento voltado às pessoas e sensível ao clima ao redor. Percebe com facilidade como os outros estão se sentindo e como cada ação afeta o grupo.',
    problemSolving: 'Busca conversar, ouvir todos os lados e construir acordos para chegar a soluções que funcionem bem para quem está envolvido.',
    decisionMaking: 'Leva em conta o impacto sobre as pessoas, o clima da equipe e os valores em comum, buscando unir o time.',
    workStyle: 'Cresce em ambientes colaborativos e acolhedores, onde há troca sincera de opiniões e valorização das conquistas em grupo.',
    position: 'Inferior Direito'
  }
};

export const COMBINATIONS_METADATA: Record<CombinationKey, CombinationMetadata> = {
  anterior: {
    key: 'anterior',
    name: 'Anterior',
    components: ['T', 'L'],
    positionLabel: 'T + L: Anterior',
    color: '#f97316', // Laranja (Vermelho T + Amarelo L)
    graphPosition: 'Superior Central',
    description: 'Combinação entre Tarefa e Liberdade. Mostra capacidade de unir criatividade e visão de futuro com atitude prática para alcançar metas relevantes.',
    characteristics: 'Iniciativa empreendedora e rapidez para tirar ideias do papel. Mistura coragem para testar o novo com firmeza para gerar resultados concretos.'
  },
  direito: {
    key: 'direito',
    name: 'Direito',
    components: ['L', 'R'],
    positionLabel: 'L + R: Direito',
    color: '#84cc16', // Verde-Lima (Amarelo L + Verde R)
    graphPosition: 'Centro Direito',
    description: 'Combinação entre Liberdade e Relacionamento. Reflete boa energia nas relações, abertura ao novo com foco humano e facilidade para motivar pessoas.',
    characteristics: 'Expressividade, calor humano, gosto por trocar ideias e talento natural para criar ambientes acolhedores e participativos.'
  },
  posterior: {
    key: 'posterior',
    name: 'Posterior',
    components: ['E', 'R'],
    positionLabel: 'E + R: Posterior',
    color: '#06b6d4', // Turquesa/Ciano (Azul E + Verde R)
    graphPosition: 'Inferior Central',
    description: 'Combinação entre Estrutura e Relacionamento. Une organização e constância com cuidado, empatia e respeito às pessoas.',
    characteristics: 'Lealdade, confiança no convívio e método com sensibilidade. Ajuda a criar rotinas seguras que protegem o bem-estar do grupo.'
  },
  esquerdo: {
    key: 'esquerdo',
    name: 'Esquerdo',
    components: ['T', 'E'],
    positionLabel: 'T + E: Esquerdo',
    color: '#8b5cf6', // Roxo/Violeta (Vermelho T + Azul E)
    graphPosition: 'Centro Esquerdo',
    description: 'Combinação entre Tarefa e Estrutura. Representa disciplina prática, eficiência no trabalho do dia a dia e cuidado para executar bem o que foi planejado.',
    characteristics: 'Alta produtividade com atenção aos detalhes. Une organização e qualidade na execução com velocidade para cumprir o que foi combinado.'
  }
};

export interface ForceChallengeItem {
  force: string;
  counterpoint: string;
  developmentTip: string;
}

export const FORCES_CHALLENGES_MATRIX: Record<DimensionKey, ForceChallengeItem[]> = {
  L: [
    {
      force: 'Facilidade para criar ideias novas e enxergar caminhos diferentes',
      counterpoint: 'Pode perder o interesse quando o projeto entra na fase de rotina e manutenção',
      developmentTip: 'Criar o hábito de concluir e consolidar o que começou antes de partir para a próxima novidade.'
    },
    {
      force: 'Visão ampla e tranquilidade para lidar com situações incertas',
      counterpoint: 'Risco de se espalhar em muitas frentes ao mesmo tempo sem fechar nenhuma',
      developmentTip: 'Definir prazos simples e pequenas entregas ao longo do caminho para manter o ritmo até o fim.'
    },
    {
      force: 'Flexibilidade e facilidade para sair de modelos engessados',
      counterpoint: 'Pode deixar de lado processos e controles importantes por achá-los chatos',
      developmentTip: 'Enxergar que um mínimo de organização dá segurança para a criatividade render mais.'
    }
  ],
  R: [
    {
      force: 'Capacidade de acolher pessoas e manter o grupo unido',
      counterpoint: 'Pode ter dificuldade para dar retornos mais firmes ou dizer "não" quando necessário',
      developmentTip: 'Lembrar que ser claro sobre o que precisa melhorar também é uma forma de cuidar da equipe.'
    },
    {
      force: 'Criação de ambientes baseados em confiança e colaboração',
      counterpoint: 'Pode aceitar atrasos ou ritmos lentos demais para evitar conflitos',
      developmentTip: 'Combinar acordos claros de prazo e responsabilidade junto com o bom clima de trabalho.'
    },
    {
      force: 'Atenção natural ao clima emocional do time',
      counterpoint: 'Pode absorver problemas e desgastes dos outros com muita facilidade',
      developmentTip: 'Separar o apoio amigo do peso que pertence à responsabilidade de cada pessoa.'
    }
  ],
  E: [
    {
      force: 'Boa organização, constância e cuidado com a qualidade',
      counterpoint: 'Pode sentir desconforto quando surgem mudanças rápidas ou de última hora',
      developmentTip: 'Treinar a abertura para soluções que ainda não estão perfeitas, mas podem ser testadas e ajustadas aos poucos.'
    },
    {
      force: 'Planejamento antecipado e cuidado para evitar problemas',
      counterpoint: 'Risco de demorar para decidir por querer ter 100% de certeza antes de agir',
      developmentTip: 'Praticar decisões com um nível bom de informação, sabendo que ajustes fazem parte do caminho.'
    },
    {
      force: 'Apego a métodos que funcionam bem e alto padrão de entrega',
      counterpoint: 'Tendência a desconfiar rápido de ideias novas antes de vê-las na prática',
      developmentTip: 'Separar um espaço seguro para testar novas formas de fazer as coisas sem julgar antes da hora.'
    }
  ],
  T: [
    {
      force: 'Foco forte no resultado, agilidade e persistência',
      counterpoint: 'Impaciência em reuniões longas, conversas mais lentas ou discussões muito teóricas',
      developmentTip: 'Perceber que alguns minutos para alinhar as pessoas evitam muito retrabalho lá na frente.'
    },
    {
      force: 'Clareza direta e firmeza para superar obstáculos',
      counterpoint: 'Risco de soar duro ou pouco sensível na hora de falar com os outros',
      developmentTip: 'Equilibrar a franqueza com escuta atenta e reconhecimento sincero pelo esforço da equipe.'
    },
    {
      force: 'Vontade saudável de competir e vencer metas difíceis',
      counterpoint: 'Cansaço excessivo por querer controlar tudo sozinho para garantir o resultado',
      developmentTip: 'Delegar tarefas com confiança e valorizar o caminho construído em equipe, não só a linha de chegada.'
    }
  ]
};

export const PROFESSIONAL_APPLICATIONS: Record<DimensionKey, {
  activityExecution: string;
  organizationPreference: string;
  communicationStyle: string;
  projectParticipation: string;
  peerRelationships: string;
  decisionMakingStyle: string;
  changeManagement: string;
}> = {
  L: {
    activityExecution: 'Rende melhor em tarefas que envolvem criar conceitos, desenhar novas estratégias e testar caminhos ainda pouco explorados.',
    organizationPreference: 'Organiza tudo por grandes temas ou de forma visual, com liberdade para mudar prioridades conforme surgem boas ideias.',
    communicationStyle: 'Expressivo, cheio de exemplos e entusiasmado. Gosta de falar sobre possibilidades futuras e estimular novas formas de pensar.',
    projectParticipation: 'Brilha bastante no início dos projetos, na fase de ter ideias, descobrir oportunidades e repensar produtos ou serviços.',
    peerRelationships: 'Costuma animar o grupo; convida os colegas a saírem do automático e testarem soluções diferentes.',
    decisionMakingStyle: 'Percebe rápido as tendências pela intuição e procura caminhos com maior chance de renovar ou transformar o cenário.',
    changeManagement: 'Lida bem com novidades e costuma puxar mudanças com entusiasmo e vontade de experimentar.'
  },
  R: {
    activityExecution: 'Destaca-se em atividades ligadas a lidar com pessoas, apoiar o desenvolvimento da equipe, resolver atritos e atender clientes.',
    organizationPreference: 'Organiza o trabalho em torno do contato direto, de agendas compartilhadas e de conversas frequentes com o grupo.',
    communicationStyle: 'Caloroso, atencioso e acolhedor. Ouve com atenção genuína e costuma perceber o que a pessoa sente além das palavras.',
    projectParticipation: 'Ajuda o time a caminhar junto, cuidando para que todos tenham voz e possam contribuir com o que fazem de melhor.',
    peerRelationships: 'Parceiro leal e próximo; cria um clima seguro em que as pessoas se sentem à vontade para pedir ajuda e colaborar.',
    decisionMakingStyle: 'Decide ouvindo quem será impactado e cuidando para manter boas relações mesmo em momentos delicados.',
    changeManagement: 'Preocupa-se em apoiar as pessoas durante fases de transição, ajudando a reduzir inseguranças e manter o time unido.'
  },
  E: {
    activityExecution: 'Vai muito bem em tarefas que pedem atenção às regras, revisão técnica, controle de orçamento, detalhamento e padronização.',
    organizationPreference: 'Organização clara, por etapas e bem registrada. Gosta de cronogramas, listas de verificação e fluxos bem definidos.',
    communicationStyle: 'Claro, organizado, direto e apoiado em fatos, datas e informações concretas.',
    projectParticipation: 'Dá firmeza à execução; acompanha prazos, controla custos e ajuda a manter a qualidade técnica do começo ao fim.',
    peerRelationships: 'Confiável e correto; cumpre o que combina e espera o mesmo respeito aos acordos por parte dos colegas.',
    decisionMakingStyle: 'Analisa com calma e apoia suas escolhas em dados bem conferidos, evitando decidir no calor do momento.',
    changeManagement: 'Prefere entender primeiro os motivos lógicos da mudança, ter um plano claro de transição e tempo para adaptar a rotina.'
  },
  T: {
    activityExecution: 'Destaca-se em situações com prazos curtos, metas ambiciosas, negociações difíceis e problemas que precisam de solução rápida.',
    organizationPreference: 'Prática e direta ao ponto. Prefere acompanhar painéis simples com metas, números claros e prioridades do dia.',
    communicationStyle: 'Objetivo, firme e prático, sempre focado no que precisa ser feito em seguida.',
    projectParticipation: 'Dá ritmo e tração ao projeto; ajuda a tirar travas do caminho, cobra entregas e mantém o foco em terminar o que começou.',
    peerRelationships: 'Estimula o time a buscar mais resultado; eleva o nível de exigência e valoriza colegas ágeis e comprometidos.',
    decisionMakingStyle: 'Decide rápido, comparando custo e benefício para escolher o caminho que traz resultado mais depressa.',
    changeManagement: 'Enxerga mudanças como chance de ganhar espaço, acelerar entregas e superar novos desafios.'
  }
};

export const PROFILE_SYNERGIES: Record<string, {
  title: string;
  combinationConcept: string;
  synergyDescription: string;
  workplaceAdvantage: string;
}> = {
  'L-R': {
    title: 'Inovador Humanizado',
    combinationConcept: 'Liberdade (Criatividade e Visão) + Relacionamento (Empatia e Conexão)',
    synergyDescription: 'Sua mente cheia de ideias ganha ainda mais força com a sensibilidade para entender pessoas. Essa mistura ajuda a transformar boas ideias em projetos que engajam, inspiram e fazem sentido na vida real.',
    workplaceAdvantage: 'Excelente em liderar inspirando pessoas, criar soluções centradas em quem usa e manter o grupo animado em torno de um propósito.'
  },
  'L-E': {
    title: 'Arquiteto Visionário',
    combinationConcept: 'Liberdade (Criatividade e Visão) + Estrutura (Organização e Método)',
    synergyDescription: 'Une a capacidade de imaginar novos caminhos com o cuidado de montar o passo a passo para tirá-los do papel. A Estrutura dá base firme para a criatividade não se perder.',
    workplaceAdvantage: 'Muito bom para transformar ideias abstratas em projetos reais, organizar novos métodos e inovar com os pés no chão.'
  },
  'L-T': {
    title: 'Empreendedor Realizador',
    combinationConcept: 'Liberdade (Criatividade e Visão) + Tarefa (Foco e Ação)',
    synergyDescription: 'Mistura forte entre enxergar oportunidades novas e agir com rapidez para gerar resultados concretos. A Tarefa dá ritmo e foco para que suas ideias virem entregas reais.',
    workplaceAdvantage: 'Grande iniciativa para abrir novas frentes, resolver problemas com criatividade e transformar mudanças em boas oportunidades.'
  },
  'R-L': {
    title: 'Facilitador Criativo',
    combinationConcept: 'Relacionamento (Empatia e Conexão) + Liberdade (Flexibilidade e Imaginação)',
    synergyDescription: 'O cuidado com as pessoas ganha leveza, bom humor e criatividade. Isso ajuda a conduzir conversas difíceis de um jeito mais aberto e envolvente.',
    workplaceAdvantage: 'Facilidade para guiar conversas em grupo, melhorar o clima de trabalho e ajudar pessoas diferentes a encontrarem soluções criativas.'
  },
  'R-E': {
    title: 'Mediador Confiável',
    combinationConcept: 'Relacionamento (Empatia e Conexão) + Estrutura (Organização e Constância)',
    synergyDescription: 'O cuidado com o grupo vem acompanhado de combinados claros, regras justas e rotinas seguras. A Estrutura ajuda a proteger as relações e evitar ruídos.',
    workplaceAdvantage: 'Ótimo para construir parcerias duradouras, cuidar de pessoas com justiça e manter acordos claros no dia a dia.'
  },
  'R-T': {
    title: 'Líder Servidor Realizador',
    combinationConcept: 'Relacionamento (Empatia e Conexão) + Tarefa (Foco e Conquista)',
    synergyDescription: 'Bom equilíbrio entre cuidar das pessoas e cobrar metas com clareza. Consegue elevar os resultados da equipe sem perder o respeito e a confiança do time.',
    workplaceAdvantage: 'Liderança próxima e firme ao mesmo tempo, com facilidade para unir o grupo em torno de metas desafiadoras.'
  },
  'E-L': {
    title: 'Planejador Estratégico',
    combinationConcept: 'Estrutura (Método e Organização) + Liberdade (Flexibilidade e Inovação)',
    synergyDescription: 'O cuidado com prazos e qualidade se combina com abertura para melhorar o que já existe. Consegue criar processos organizados que aceitam ajustes sem perder a firmeza.',
    workplaceAdvantage: 'Muito bom para modernizar rotinas antigas, planejar olhando para frente e reduzir riscos sem travar a equipe.'
  },
  'E-R': {
    title: 'Guardião da Harmonia Organizacional',
    combinationConcept: 'Estrutura (Método e Organização) + Relacionamento (Empatia e Acolhimento)',
    synergyDescription: 'A organização e a constância trabalham a favor da clareza e do respeito entre as pessoas. Cria um ambiente estável em que cada um sabe o que esperar.',
    workplaceAdvantage: 'Excelente para manter rotinas saudáveis, cuidar de regras com respeito às pessoas e sustentar relações transparentes.'
  },
  'E-T': {
    title: 'Gestor Operacional de Alta Eficiência',
    combinationConcept: 'Estrutura (Método e Organização) + Tarefa (Ação e Resultados)',
    synergyDescription: 'União clássica de eficiência prática. Junta atenção a números e detalhes com velocidade para entregar, reduzindo erros e desperdícios.',
    workplaceAdvantage: 'Ótimo para tocar projetos complexos, controlar orçamentos, melhorar rotinas de trabalho e cumprir metas mesmo sob pressão.'
  },
  'T-L': {
    title: 'Conquistador Inovador',
    combinationConcept: 'Tarefa (Foco e Determinação) + Liberdade (Originalidade e Visão)',
    synergyDescription: 'A vontade forte de bater metas se junta à busca por caminhos novos e inteligentes. Não se contenta em repetir o mesmo jeito de sempre quando vê uma forma melhor de vencer.',
    workplaceAdvantage: 'Muito forte para superar metas difíceis, conduzir negociações importantes e encontrar soluções rápidas em momentos decisivos.'
  },
  'T-R': {
    title: 'Construtor de Resultados Coletivos',
    combinationConcept: 'Tarefa (Foco e Determinação) + Relacionamento (Empatia e Trabalho em Equipe)',
    synergyDescription: 'A busca por resultados anda junto com a consciência de que grandes metas dependem do time unido. Sabe motivar pessoas e cobrar entregas sem desgastar as relações.',
    workplaceAdvantage: 'Liderança firme de equipes com perfis variados, unindo as pessoas em torno de objetivos comuns e resolvendo atritos rapidamente.'
  },
  'T-E': {
    title: 'Comandante Disciplinado',
    combinationConcept: 'Tarefa (Foco e Determinação) + Estrutura (Método e Organização)',
    synergyDescription: 'Combina rapidez para agir com planejamento cuidadoso e prevenção de falhas. Avança com firmeza, mas sempre apoiado em dados claros e planos bem montados.',
    workplaceAdvantage: 'Muito eficiente em momentos de crise, tarefas críticas que não permitem erro e gestão orientada por metas bem medidas.'
  }
};

