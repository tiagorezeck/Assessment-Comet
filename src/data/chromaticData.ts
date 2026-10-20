import { DiscStyle } from '../types/disc';

export interface ChromaticIntersectionDetails {
  code: string;
  blendName: string;
  colorName: string;
  gradient: string;
  colorHexList: string[];
  colorLabels: string[];
  tagline: string;
  synthesis: string;
  axesExplanation: string;
  energyDynamics: string[];
}

export const CHROMATIC_INTERSECTIONS: Record<string, ChromaticIntersectionDetails> = {
  // ── PERFIS PUROS ──
  D: {
    code: 'D',
    blendName: 'Vermelho Puro (Fogo & Conquista)',
    colorName: 'Espectro Carmim Direto',
    gradient: 'from-rose-600 to-red-700',
    colorHexList: ['#EF4444'],
    colorLabels: ['Vermelho (Dominância)'],
    tagline: 'Energia de Alta Tração, Coragem e Foco Exclusivo em Resultados',
    synthesis:
      'Sua assinatura cromática reside no vértice superior esquerdo do mapa. O Vermelho puro expressa pioneirismo, velocidade na tomada de decisões e aversão à estagnação. Você é movido pela superação de obstáculos e pela conquista de metas audaciosas.',
    axesExplanation:
      'Totalmente concentrado no hemisfério de Ação Rápida (Ativo/Extrovertido) e foco estrito em Tarefas & Metas. Sem dispersão em rodeios sociais.',
    energyDynamics: [
      'Velocidade e audácia para assumir riscos imediatos',
      'Firmeza sob pressão e foco intransigente na entrega',
      'Estilo direto, objetivo e focado em conclusões executivas',
    ],
  },

  I: {
    code: 'I',
    blendName: 'Amarelo Puro (Luz & Magnetismo)',
    colorName: 'Espectro Âmbar Radiante',
    gradient: 'from-amber-500 to-yellow-600',
    colorHexList: ['#F59E0B'],
    colorLabels: ['Amarelo (Influência)'],
    tagline: 'Energia de Conexão Espontânea, Otimismo e Comunicação Envolvente',
    synthesis:
      'Sua assinatura cromática ocupa o vértice superior direito. O Amarelo puro irradia calor interpessoal, entusiasmo contagiante e facilidade nata para mobilizar pessoas. Sua presença dinamiza ambientes e transforma ideias em causas compartilhadas.',
    axesExplanation:
      'Posicionado na interseção de Ação Rápida e Foco Total em Pessoas & Relações, priorizando o acolhimento dinâmico e a persuasão positiva.',
    energyDynamics: [
      'Facilidade de comunicação e atração de novos aliados',
      'Otimismo resiliente que eleva a moral das equipes',
      'Criatividade aberta e capacidade de encantar públicos',
    ],
  },

  S: {
    code: 'S',
    blendName: 'Verde Puro (Terra & Sustentação)',
    colorName: 'Espectro Esmeralda Sereno',
    gradient: 'from-emerald-600 to-teal-700',
    colorHexList: ['#10B981'],
    colorLabels: ['Verde (Estabilidade)'],
    tagline: 'Energia de Lealdade Profunda, Serenidade e Continuidade Paciente',
    synthesis:
      'Sua assinatura cromática localiza-se no vértice inferior direito. O Verde puro reflete a estabilidade imutável, o cuidado genuíno com o bem-estar coletivo e o compromisso até o fim. Você é o alicerce de confiança em quem todos se apoiam.',
    axesExplanation:
      'Interseção do hemisfério Reflexivo/Calmo com Foco em Pessoas & Relações, priorizando segurança, harmonia e estabilidade de longo prazo.',
    energyDynamics: [
      'Paciência para escutar e construir relacionamentos duradouros',
      'Lealdade inabalável e sustentação de processos críticos',
      'Aversão a conflitos desnecessários e zelo pelo clima de equipe',
    ],
  },

  C: {
    code: 'C',
    blendName: 'Azul Puro (Lógica & Precisão)',
    colorName: 'Espectro Cobalto Analítico',
    gradient: 'from-blue-600 to-indigo-800',
    colorHexList: ['#3B82F6'],
    colorLabels: ['Azul (Conformidade)'],
    tagline: 'Energia de Rigor Racional, Qualidade Superior e Exatidão Cirúrgica',
    synthesis:
      'Sua assinatura cromática situa-se no vértice inferior esquerdo. O Azul puro representa o respeito irrestrito aos fatos, a busca constante por perfeição técnica e a prevenção sistemática de falhas. Seu trabalho é sinônimo de credibilidade comprovada.',
    axesExplanation:
      'Interseção de Análise Reflexiva/Cautelosa com Foco em Tarefas & Métodos, garantindo conformidade, exatidão matemática e excelência técnica.',
    energyDynamics: [
      'Diagnóstico profundo e identificação precoce de riscos',
      'Organização minuciosa e apreço pela clareza de regras',
      'Tomada de decisão baseada estritamente em evidências e dados',
    ],
  },

  // ── COMBINAÇÕES CD & DC (AZUL + VERMELHO) ──
  CD: {
    code: 'CD',
    blendName: 'Índigo Estratégico (Azul + Vermelho)',
    colorName: 'Interseção Azul Cobalto & Vermelho Carmim',
    gradient: 'from-blue-600 via-indigo-700 to-rose-600',
    colorHexList: ['#3B82F6', '#EF4444'],
    colorLabels: ['Azul (Conformidade)', 'Vermelho (Dominância)'],
    tagline: 'Avaliador Crítico: Rigor Metodológico Aliado à Firmeza Decisiva',
    synthesis:
      'Esta poderosa interseção cromática funde a precisão analítica do Azul com a coragem executiva do Vermelho. Você analisa o cenário com frieza milimétrica e, assim que identifica a rota mais eficiente, decide e age sem hesitação. É a síntese da alta qualidade técnica com o senso de urgência prática.',
    axesExplanation:
      'Totalmente ancorado no hemisfério de Tarefas, Lógica & Metas (lado esquerdo do mapa), integrando com maestria a cautela analítica do eixo Reflexivo (C) com o impulso de comando do eixo Ativo (D).',
    energyDynamics: [
      'Ceticismo construtivo: questiona premissas frágeis antes de agir',
      'Capacidade de resolver problemas complexos com velocidade e sem retrabalho',
      'Alto nível de exigência consigo mesmo e com a entrega de toda a equipe',
    ],
  },

  DC: {
    code: 'DC',
    blendName: 'Magenta Decisivo (Vermelho + Azul)',
    colorName: 'Interseção Vermelho Carmim & Azul Cobalto',
    gradient: 'from-rose-600 via-purple-700 to-blue-600',
    colorHexList: ['#EF4444', '#3B82F6'],
    colorLabels: ['Vermelho (Dominância)', 'Azul (Conformidade)'],
    tagline: 'Estrategista Prático: Comando Audacioso Sustentado por Métricas Reais',
    synthesis:
      'A intensidade proativa do Vermelho lidera o caminho, enquanto o Azul estabelece os trilhos da qualidade. Você persegue metas ambiciosas com determinação implacável, mas recusa abordagens amadoras, exigindo planejamento estruturado e execução sem falhas.',
    axesExplanation:
      'Predomínio no eixo Ativo e Tarefas (lado esquerdo superior), mitigando riscos por meio do suporte analítico do eixo Reflexivo.',
    energyDynamics: [
      'Liderança pragmática que não tolera justificativas vazias',
      'Visão arquitetural para otimizar processos de ponta a ponta',
      'Direcionamento claro de metas aliado a indicadores objetivos de controle',
    ],
  },

  // ── COMBINAÇÕES DI & ID (VERMELHO + AMARELO) ──
  DI: {
    code: 'DI',
    blendName: 'Laranja Empreendedor (Vermelho + Amarelo)',
    colorName: 'Interseção Vermelho Fogo & Amarelo Solar',
    gradient: 'from-rose-600 via-amber-600 to-yellow-500',
    colorHexList: ['#EF4444', '#F59E0B'],
    colorLabels: ['Vermelho (Dominância)', 'Amarelo (Influência)'],
    tagline: 'Liderança Mobilizadora: Determinação Assertiva com Carisma Nato',
    synthesis:
      'A fusão do Vermelho com o Amarelo gera uma das energias mais vibrantes do mapa DISC. Você une a audácia de conquistar metas à habilidade de encantar e motivar pessoas. Não apenas abre novos caminhos com coragem, mas faz com que todos queiram segui-lo com entusiasmo.',
    axesExplanation:
      'Dominância absoluta no hemisfério superior (Ativo / Extrovertido / Rápido), equilibrando metas duras com relacionamento caloroso.',
    energyDynamics: [
      'Iniciativa arrojada para lançar novos projetos e modelos de negócio',
      'Negociação persuasiva com alto poder de convencimento e fechamento',
      'Resiliência otimista que inspira superação mesmo diante de crises',
    ],
  },

  ID: {
    code: 'ID',
    blendName: 'Âmbar Impulsionador (Amarelo + Vermelho)',
    colorName: 'Interseção Amarelo Solar & Vermelho Fogo',
    gradient: 'from-amber-500 via-orange-600 to-rose-600',
    colorHexList: ['#F59E0B', '#EF4444'],
    colorLabels: ['Amarelo (Influência)', 'Vermelho (Dominância)'],
    tagline: 'Articulador Corajoso: Inspiração Contagiante com Ritmo Resolutivo',
    synthesis:
      'O calor e a sociabilidade do Amarelo são potencializados pela força executiva do Vermelho. Você cativa platéias e equipes com facilidade e usa essa confiança para acelerar decisões e quebrar paradigmas de mercado.',
    axesExplanation:
      'Posicionado no ápice do quadrante Ativo, combinando foco em pessoas com uma postura decidida que não hesita em liderar.',
    energyDynamics: [
      'Capacidade de atrair oportunidades e mobilizar recursos em tempo recorde',
      'Comunicação dinâmica que contagia e cobra resultados simultaneamente',
      'Otimismo arrojado com foco na expansão e conquista de território',
    ],
  },

  // ── COMBINAÇÕES DS & SD (VERMELHO + VERDE) ──
  DS: {
    code: 'DS',
    blendName: 'Terracota Resoluto (Vermelho + Verde)',
    colorName: 'Interseção Vermelho Decisivo & Verde Constante',
    gradient: 'from-rose-600 via-amber-700 to-emerald-600',
    colorHexList: ['#EF4444', '#10B981'],
    colorLabels: ['Vermelho (Dominância)', 'Verde (Estabilidade)'],
    tagline: 'Líder Firme e Protetor: Firmeza nas Metas com Cuidado Genuíno',
    synthesis:
      'A força de decisão do Vermelho equilibra-se com a paciência e lealdade do Verde. Você persegue o objetivo com tenacidade, mas cuida dos bastidores operacionais e garante que ninguém seja deixado para trás.',
    axesExplanation:
      'Harmonia diagonal entre o impulso para a ação direta (Ativo) e a constância paciente (Reflexivo), com forte senso de dever e entrega.',
    energyDynamics: [
      'Perseverança imbatível diante de desafios operacionais pesados',
      'Liderança protetora que defende sua equipe e exige compromisso',
      'Pragmatismo para converter planos audaciosos em rotinas eficientes',
    ],
  },

  SD: {
    code: 'SD',
    blendName: 'Oliva Persistente (Verde + Vermelho)',
    colorName: 'Interseção Verde Constante & Vermelho Decisivo',
    gradient: 'from-emerald-600 via-teal-700 to-rose-600',
    colorHexList: ['#10B981', '#EF4444'],
    colorLabels: ['Verde (Estabilidade)', 'Vermelho (Dominância)'],
    tagline: 'Focado Silencioso: Sustentação Operacional com Firmeza Interna',
    synthesis:
      'O Verde fornece um ritmo constante e confiável, enquanto o Vermelho injeta determinação inquebrável. É o profissional que trabalha com serenidade, não se intimida com pressão e entrega resultados com pontualidade e rigor.',
    axesExplanation:
      'Base sólida no quadrante Reflexivo com impulso em metas práticas quando os compromissos exigem fechamento assertivo.',
    energyDynamics: [
      'Capacidade de manter o equilíbrio mesmo em momentos de crise',
      'Lealdade incondicional aos compromissos assumidos',
      'Firmeza silenciosa que não precisa de alarde para se impor',
    ],
  },

  // ── COMBINAÇÕES IS & SI (AMARELO + VERDE) ──
  IS: {
    code: 'IS',
    blendName: 'Dourado Harmônico (Amarelo + Verde)',
    colorName: 'Interseção Amarelo Solar & Verde Esmeralda',
    gradient: 'from-amber-500 via-lime-600 to-emerald-600',
    colorHexList: ['#F59E0B', '#10B981'],
    colorLabels: ['Amarelo (Influência)', 'Verde (Estabilidade)'],
    tagline: 'Integrador Humano: Acolhimento Caloroso e Empatia Profunda',
    synthesis:
      'A fusão das cores mais empáticas do DISC. O Amarelo traz luz e espontaneidade, enquanto o Verde oferece escuta atenta e respeito ao ritmo do outro. Você é um construtor de pontes nato, mestre em pacificar ambientes e fortalecer a união.',
    axesExplanation:
      'Concentração plena no hemisfério de Pessoas & Relações (lado direito do mapa), combinando simpatia ativa com presença reconfortante.',
    energyDynamics: [
      'Criação de ambientes seguros, cooperativos e livres de atrito',
      'Sensibilidade aguçada para entender as necessidades dos colegas',
      'Facilidade de integrar novos membros e fortalecer a cultura do grupo',
    ],
  },

  SI: {
    code: 'SI',
    blendName: 'Menta Fraterno (Verde + Amarelo)',
    colorName: 'Interseção Verde Esmeralda & Amarelo Solar',
    gradient: 'from-emerald-600 via-teal-600 to-amber-500',
    colorHexList: ['#10B981', '#F59E0B'],
    colorLabels: ['Verde (Estabilidade)', 'Amarelo (Influência)'],
    tagline: 'Facilitador Empático: Serenidade Acolhedora com Comunicação Gentil',
    synthesis:
      'O Verde lidera com calma e confiabilidade, enriquecido pelo brilho amistoso do Amarelo. Você apoia as pessoas com generosidade genuína, ouvindo pacientemente e orientando com palavras construtivas e afeto.',
    axesExplanation:
      'Ancorado no quadrante de Pessoas e Harmonia Coletiva, garantindo coesão e lealdade interpessoal sem rupturas.',
    energyDynamics: [
      'Diplomacia impecável na resolução pacífica de divergências',
      'Apoio constante e generoso aos objetivos de toda a equipe',
      'Presença confiável que traz segurança psicológica ao ambiente',
    ],
  },

  // ── COMBINAÇÕES IC & CI (AMARELO + AZUL) ──
  IC: {
    code: 'IC',
    blendName: 'Esmeralda Meticuloso (Amarelo + Azul)',
    colorName: 'Interseção Amarelo Conexão & Azul Lógica',
    gradient: 'from-amber-500 via-teal-600 to-blue-600',
    colorHexList: ['#F59E0B', '#3B82F6'],
    colorLabels: ['Amarelo (Influência)', 'Azul (Conformidade)'],
    tagline: 'Negociador Diplomático: Simpatia Interpessoal com Base Técnica',
    synthesis:
      'A inteligência social do Amarelo encontra o método investigativo do Azul. Você cativa pelo carisma e convence pela consistência dos seus argumentos. Sabe exatamente como apresentar dados analíticos de forma agradável e irresistível.',
    axesExplanation:
      'Conexão transversal entre o hemisfério de Pessoas (I) e o hemisfério de Métodos & Tarefas (C), proporcionando equilíbrio entre forma e conteúdo.',
    energyDynamics: [
      'Habilidade para mediar conversas difíceis com dados e simpatia',
      'Apresentação clara e didática de relatórios ou indicadores complexos',
      'Persuasão fundamentada que conquista a mente e o coração dos ouvintes',
    ],
  },

  CI: {
    code: 'CI',
    blendName: 'Turquesa Didático (Azul + Amarelo)',
    colorName: 'Interseção Azul Lógica & Amarelo Conexão',
    gradient: 'from-blue-600 via-cyan-600 to-amber-500',
    colorHexList: ['#3B82F6', '#F59E0B'],
    colorLabels: ['Azul (Conformidade)', 'Amarelo (Influência)'],
    tagline: 'Especialista Envolvente: Domínio Técnico Explicado com Clareza',
    synthesis:
      'A profundidade investigativa do Azul lidera com rigor, enquanto o Amarelo confere didática e flexibilidade. Você desmistifica a complexidade, garantindo que procedimentos de qualidade sejam compreendidos e aplicados com gosto pela equipe.',
    axesExplanation:
      'Foco rigoroso em padrões de excelência com canal aberto de diálogo para treinamento, suporte e alinhamento de processos.',
    energyDynamics: [
      'Facilidade de treinar pessoas em metodologias técnicas complexas',
      'Comunicação precisa, bem articulada e sem frieza excessiva',
      'Equilíbrio entre regras organizacionais e empatia com a realidade prática',
    ],
  },

  // ── COMBINAÇÕES SC & CS (VERDE + AZUL) ──
  SC: {
    code: 'SC',
    blendName: 'Petróleo Metódico (Verde + Azul)',
    colorName: 'Interseção Verde Estabilidade & Azul Conformidade',
    gradient: 'from-emerald-600 via-teal-700 to-blue-600',
    colorHexList: ['#10B981', '#3B82F6'],
    colorLabels: ['Verde (Estabilidade)', 'Azul (Conformidade)'],
    tagline: 'Especialista Minucioso: Organização Silenciosa e Processos Perfeitos',
    synthesis:
      'A paciência constante do Verde soma-se à precisão matemática do Azul. Você é metódico, extremamente cuidadoso e não deixa passar nenhum detalhe. É a garantia de que as operações rodarão de forma impecável, segura e sem sustos.',
    axesExplanation:
      'Concentração no hemisfério inferior do mapa (Reflexivo / Cauteloso / Metódico), valorizando processos testados, previsibilidade e ordem.',
    energyDynamics: [
      'Excelência na execução de tarefas que demandam alta concentração',
      'Prevenção sistemática de erros e preservação da estabilidade institucional',
      'Confiabilidade técnica sem necessidade de supervisão constante',
    ],
  },

  CS: {
    code: 'CS',
    blendName: 'Ciano Cauteloso (Azul + Verde)',
    colorName: 'Interseção Azul Conformidade & Verde Estabilidade',
    gradient: 'from-blue-600 via-cyan-700 to-emerald-600',
    colorHexList: ['#3B82F6', '#10B981'],
    colorLabels: ['Azul (Conformidade)', 'Verde (Estabilidade)'],
    tagline: 'Planejador Detalhista: Cautela Analítica com Consistência Leal',
    synthesis:
      'O rigor analítico do Azul assume a liderança e conta com a paciência inabalável do Verde para cumprir cada etapa do plano. Você calcula todas as variáveis, constrói fluxos lógicos consistentes e garante que a equipe trabalhe com segurança absoluta.',
    axesExplanation:
      'Base sólida no hemisfério Reflexivo e Metódico, unindo a precisão das tarefas à harmonia estável do ambiente.',
    energyDynamics: [
      'Capacidade analítica para desenhar normas e padrões operacionais',
      'Paciência para revisar detalhes críticos e garantir conformidade total',
      'Consistência previsível que blinda a organização contra erros graves',
    ],
  },
};

export function getChromaticIntersection(profileCode: string): ChromaticIntersectionDetails {
  if (CHROMATIC_INTERSECTIONS[profileCode]) {
    return CHROMATIC_INTERSECTIONS[profileCode];
  }
  // Fallback se não bater direto (ex: inverso DC se só tiver CD, etc.)
  const reversed = profileCode.split('').reverse().join('');
  if (CHROMATIC_INTERSECTIONS[reversed]) {
    return CHROMATIC_INTERSECTIONS[reversed];
  }
  // Fallback para letra primária
  const first = profileCode.charAt(0);
  if (CHROMATIC_INTERSECTIONS[first]) {
    return CHROMATIC_INTERSECTIONS[first];
  }
  return CHROMATIC_INTERSECTIONS['CD'];
}

export interface ChromaticDefinition {
  title: string;
  description: string;
}

export const CHROMATIC_DEFINITIONS: ChromaticDefinition[] = [
  {
    title: 'Controlado',
    description:
      'Representa uma orientação à estrutura, organização, planejamento, critérios definidos, consistência e previsibilidade. Valoriza procedimentos claros, análise criteriosa e segurança na condução das atividades.',
  },
  {
    title: 'Aberto',
    description:
      'Representa uma orientação à flexibilidade, experimentação, exploração de possibilidades e adaptação. Valoriza a liberdade de abordagem, a criatividade e a possibilidade de modificar caminhos conforme as circunstâncias.',
  },
  {
    title: 'Receptivo',
    description:
      'Representa uma tendência a observar, escutar, assimilar informações, considerar diferentes perspectivas e ponderar antes de responder. Valoriza a compreensão do contexto e a avaliação cuidadosa dos estímulos recebidos.',
  },
  {
    title: 'Assertivo',
    description:
      'Representa uma tendência a se posicionar, expressar opiniões, tomar iniciativa, estabelecer direcionamentos e agir diretamente. Valoriza a clareza na expressão, a iniciativa e a capacidade de encaminhar decisões.',
  },
];

export const CHROMATIC_COMBINATIONS_TEXT: Record<string, string> = {
  'Controlado – Receptivo':
    'Combina orientação à estrutura, organização e planejamento com uma postura atenta de observação, escuta e ponderação. A pessoa tende a estruturar suas ações com segurança e critérios definidos, analisando cenários e compreendendo profundamente o contexto antes de responder ou tomar decisões.',
  'Controlado – Assertivo':
    'Combina organização metódica, critérios claros e planejamento com posicionamento firme, iniciativa e direcionamento direto. A pessoa tende a estruturar caminhos consistentes e conduzir a execução de forma assertiva e objetiva, focando em padrões de qualidade e cumprimento de metas.',
  'Controlado – Equilibrado':
    'Destaca a preferência por estrutura, organização e critérios definidos, combinada com a capacidade de transitar moderadamente entre o polo Receptivo e o Assertivo. Conforme a exigência da situação, pode alternar entre observar e ponderar com rigor analítico ou se posicionar e agir diretamente com firmeza e iniciativa.',
  'Aberto – Receptivo':
    'Combina flexibilidade e abertura à exploração de novas possibilidades com atenção à observação, escuta atenta e consideração de diferentes perspectivas. A pessoa tende a explorar caminhos criativos e assimilar informações com profundidade antes de responder, valorizando a adaptabilidade e o contexto coletivo.',
  'Aberto – Assertivo':
    'Combina flexibilidade, experimentação e abertura a novos caminhos com alta iniciativa, posicionamento claro e ação direta. A pessoa tende a explorar alternativas dinâmicas e agir prontamente para transformar possibilidades e oportunidades em resultados práticos.',
  'Aberto – Equilibrado':
    'Destaca a abertura a possibilidades, flexibilidade e capacidade de adaptação, combinadas com a possibilidade de alternar moderadamente entre a ponderação reflexiva e a ação direta. De acordo com as circunstâncias do contexto, sabe dosar entre escutar e assimilar informações ou tomar a dianteira e agir com prontidão.',
  'Equilibrado – Receptivo':
    'Destaca a capacidade de transitar moderadamente entre estrutura e flexibilidade, mantendo uma postura orientada à observação, escuta ativa e ponderação antes de responder. Consegue calibrar o uso de processos formais ou alternativas abertas conforme o desafio, sempre priorizando a compreensão criteriosa do cenário.',
  'Equilibrado – Assertivo':
    'Destaca a capacidade de transitar moderadamente entre estrutura organizada e flexibilidade adaptativa, mantendo firme orientação ao posicionamento, à iniciativa e à ação direta. Ajusta seu ritmo de planejamento ou inovação conforme a necessidade, assegurando direcionamento seguro e liderança na tomada de decisões.',
  'Equilibrado – Equilibrado':
    'Destaca a capacidade de transitar moderadamente entre estrutura e flexibilidade, assim como entre a ponderação cuidadosa e a ação direta. Permite ajustar a postura às demandas específicas de cada contexto com versatilidade comportamental, recorrendo aos recursos de ambos os polos de cada eixo de maneira equilibrada, sem rigidez ou fixação na intensidade de nenhum extremo.',
};

export function getChromaticCombination(scores?: { D: number; I: number; S: number; C: number }): {
  combinationName: string;
  interpretation: string;
  horizontalPole: 'Controlado' | 'Aberto' | 'Equilibrado';
  verticalPole: 'Assertivo' | 'Receptivo' | 'Equilibrado';
} {
  const fallback = {
    combinationName: 'Equilibrado – Equilibrado',
    interpretation: CHROMATIC_COMBINATIONS_TEXT['Equilibrado – Equilibrado'],
    horizontalPole: 'Equilibrado' as const,
    verticalPole: 'Equilibrado' as const,
  };

  if (!scores) {
    return fallback;
  }

  const { D = 25, I = 25, S = 25, C = 25 } = scores;
  const total = D + I + S + C;
  if (!total || isNaN(total)) {
    return fallback;
  }

  // Eixo Vertical (r: 0 no topo [D+I - Assertivo] a 4 na base [C+S - Receptivo])
  const verticalScore = (C + S - (D + I)) / total;
  const row = Math.max(0, Math.min(4, Math.round(((verticalScore + 1) / 2) * 4)));

  // Eixo Horizontal (c: 0 na esq [D+C - Controlado] a 4 na dir [I+S - Aberto])
  const horizontalScore = (I + S - (D + C)) / total;
  const col = Math.max(0, Math.min(4, Math.round(((horizontalScore + 1) / 2) * 4)));

  // Mapeamento exato da matriz 5x5:
  // col: 0 ou 1 -> Controlado; 2 -> Equilibrado; 3 ou 4 -> Aberto
  const horizontalPole: 'Controlado' | 'Aberto' | 'Equilibrado' =
    col < 2 ? 'Controlado' : col > 2 ? 'Aberto' : 'Equilibrado';

  // row: 0 ou 1 -> Assertivo; 2 -> Equilibrado; 3 ou 4 -> Receptivo
  const verticalPole: 'Assertivo' | 'Receptivo' | 'Equilibrado' =
    row < 2 ? 'Assertivo' : row > 2 ? 'Receptivo' : 'Equilibrado';

  const combinationName = `${horizontalPole} – ${verticalPole}`;
  const interpretation =
    CHROMATIC_COMBINATIONS_TEXT[combinationName] ||
    CHROMATIC_COMBINATIONS_TEXT['Equilibrado – Equilibrado'];

  return {
    combinationName,
    interpretation,
    horizontalPole,
    verticalPole,
  };
}
