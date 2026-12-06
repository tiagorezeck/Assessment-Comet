export type EnneagramTypeNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type EnneagramCentre = 'gut' | 'heart' | 'head';
export type EnneagramSpreadBand = 'balanced' | 'moderate' | 'focused';
export type EnneagramSeparationBand = 'tied' | 'close' | 'distinct';
export type EnneagramResponseStyle = 'agreeable' | 'reserved' | 'uniform' | null;

export interface EnneagramQuestion {
  id: number;
  text: string;
  type: EnneagramTypeNumber;
}

export interface EnneagramTypeMeta {
  type: EnneagramTypeNumber;
  name: string;
  shortName: string;
  subtitle: string;
  motivation: string;
  fear: string;
  traits: string[];
  growth: string[];
  growthTarget: EnneagramTypeNumber;
  stressTarget: EnneagramTypeNumber;
  centre: EnneagramCentre;
  color: string;
}

export interface EnneagramResult {
  rawScores: Record<EnneagramTypeNumber, number>;
  intensities: Record<EnneagramTypeNumber, number>;
  percentages: Record<EnneagramTypeNumber, number>;
  ranking: EnneagramTypeNumber[];
  dominant: EnneagramTypeNumber;
  runnerUp: EnneagramTypeNumber;
  wing: EnneagramTypeNumber;
  wingCode: string;
  growthTarget: EnneagramTypeNumber;
  stressTarget: EnneagramTypeNumber;
  centreScores: Record<EnneagramCentre, number>;
  centrePercentages: Record<EnneagramCentre, number>;
  dominantCentre: EnneagramCentre;
  spreadBand: EnneagramSpreadBand;
  separationBand: EnneagramSeparationBand;
  separationGap: number;
  responseStyle: EnneagramResponseStyle;
  answeredCount: number;
  meanAnswer: number;
}

export const ENNEAGRAM_TYPES_LIST: readonly EnneagramTypeNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const ENNEAGRAM_CENTRES_LIST: readonly EnneagramCentre[] = ['gut', 'heart', 'head'] as const;

export const ENNEAGRAM_LIKERT_OPTIONS: Array<{ value: number; label: string }> = [
  { value: 0, label: 'Discordo\nTotalmente' },
  { value: 1, label: 'Discordo\nNa Maioria' },
  { value: 2, label: 'Discordo\nParcialmente' },
  { value: 3, label: 'Neutro' },
  { value: 4, label: 'Concordo\nParcialmente' },
  { value: 5, label: 'Concordo\nNa Maioria' },
  { value: 6, label: 'Concordo\nTotalmente' },
];

export const ENNEAGRAM_QUESTIONS: EnneagramQuestion[] = [
  { id: 1, type: 1, text: 'Costumo ser uma pessoa responsável e confiável.' },
  { id: 2, type: 3, text: 'Sinto um forte impulso para me destacar e ser o(a) melhor no que faço.' },
  { id: 3, type: 5, text: 'Faço questão de preservar minha independência e autossuficiência.' },
  { id: 4, type: 2, text: 'Procuro com frequência maneiras de ajudar e apoiar outras pessoas.' },
  { id: 5, type: 6, text: 'Tendo a me preocupar com problemas potenciais antes mesmo que aconteçam.' },
  { id: 6, type: 8, text: 'Gosto de assumir o comando e liderar projetos ou grupos.' },
  { id: 7, type: 9, text: 'Valorizo a harmonia e procuro evitar conflitos sempre que possível.' },
  { id: 8, type: 7, text: 'Sinto-me motivado(a) por novas ideias e possibilidades.' },
  { id: 9, type: 8, text: 'Questiono com frequência regras e autoridades estabelecidas.' },
  { id: 10, type: 3, text: 'Busco e valorizo reconhecimento pelas minhas conquistas.' },
  { id: 11, type: 1, text: 'Tenho um forte senso de justiça, ética e retidão.' },
  { id: 12, type: 5, text: 'Às vezes me recolho para proteger minha privacidade e espaço pessoal.' },
  { id: 13, type: 2, text: 'Sinto uma necessidade profunda de ser útil e necessário(a) para os outros.' },
  { id: 14, type: 7, text: 'Gosto de agir com espontaneidade, leveza e bom humor.' },
  { id: 15, type: 2, text: 'Sou muito sintonizado(a) com os sentimentos das pessoas ao meu redor.' },
  { id: 16, type: 9, text: 'Tenho dificuldade em decidir quando me deparo com muitas opções.' },
  { id: 17, type: 6, text: 'Gosto de preparar planos detalhados e prevenir imprevistos antes de agir.' },
  { id: 18, type: 1, text: 'Cobro-me constantemente para continuar evoluindo e me aprimorando.' },
  { id: 19, type: 8, text: 'Às vezes sinto um receio interno de ser controlado(a) por outras pessoas.' },
  { id: 20, type: 4, text: 'Busco conexões emocionais que sejam verdadeiramente autênticas.' },
  { id: 21, type: 7, text: 'Fico inquieto(a) quando sinto que estou preso(a) à rotina.' },
  { id: 22, type: 4, text: 'Tendo a levar críticas muito para o lado pessoal.' },
  { id: 23, type: 9, text: 'Consigo enxergar aspectos positivos e potenciais em quase toda situação.' },
  { id: 24, type: 6, text: 'Prefiro estruturas, regras e diretrizes claras para trabalhar.' },
  { id: 25, type: 4, text: 'Às vezes escondo o que realmente sinto para me proteger emocionalmente.' },
  { id: 26, type: 6, text: 'Gosto de pertencer a um grupo ou comunidade unida e de confiança.' },
  { id: 27, type: 3, text: 'Gosto de desafiar meus limites físicos ou mentais para superar metas.' },
  { id: 28, type: 5, text: 'Sinto desconforto quando outras pessoas dependem demais de mim.' },
  { id: 29, type: 6, text: 'Imagino com frequência os piores cenários possíveis de uma situação.' },
  { id: 30, type: 3, text: 'Esforço-me para transmitir uma imagem segura e confiante ao mundo.' },
  { id: 31, type: 8, text: 'Posso ficar impaciente quando as coisas avançam devagar demais.' },
  { id: 32, type: 2, text: 'Tenho dificuldade em dizer "não" para pessoas com quem me importo.' },
  { id: 33, type: 5, text: 'Busco compreensão lógica e aprofundada antes de tomar decisões.' },
  { id: 34, type: 9, text: 'Procuro manter minhas opções em aberto o máximo de tempo possível.' },
  { id: 35, type: 7, text: 'Desejo liberdade em relação a obrigações que limitem minha autonomia.' },
  { id: 36, type: 7, text: 'Às vezes evito emoções difíceis buscando estímulos ou distrações.' },
  { id: 37, type: 5, text: 'Tenho grande satisfação em dominar novas habilidades e conhecimentos.' },
  { id: 38, type: 1, text: 'Sinto-me responsável por manter a ordem, o padrão e a estabilidade.' },
  { id: 39, type: 4, text: 'Às vezes me sinto diferente ou deslocado(a) em relação às pessoas ao redor.' },
  { id: 40, type: 3, text: 'Gosto de celebrar conquistas e resultados compartilhando com os outros.' },
  { id: 41, type: 4, text: 'Sou sensível a situações em que me sinto ignorado(a) ou desvalorizado(a).' },
  { id: 42, type: 8, text: 'Sinto-me energizado(a) por debates intensos e discussões francas.' },
  { id: 43, type: 9, text: 'Tenho tendência a adiar decisões ou tarefas quando estou em dúvida.' },
  { id: 44, type: 1, text: 'Tenho orgulho da minha autodisciplina e senso de responsabilidade.' },
  { id: 45, type: 1, text: 'Percebo rapidamente inconsistências, falhas ou erros nos detalhes.' },
  { id: 46, type: 7, text: 'Às vezes assumo compromissos demais porque tudo parece interessante.' },
  { id: 47, type: 8, text: 'Prefiro feedback honesto e direto, mesmo quando é difícil de ouvir.' },
  { id: 48, type: 6, text: 'Sinto desconforto ou apreensão quando os planos mudam repentinamente.' },
  { id: 49, type: 7, text: 'Busco experiências novas que me tragam entusiasmo e sensação de aventura.' },
  { id: 50, type: 6, text: 'Valorizo profundamente a lealdade e espero o mesmo em troca.' },
];

export const ENNEAGRAM_TYPES_META: Record<EnneagramTypeNumber, EnneagramTypeMeta> = {
  1: {
    type: 1,
    name: 'O Perfeccionista',
    shortName: 'Perfeccionista',
    subtitle: 'O Tipo Racional, Ético e Idealista',
    motivation: 'Ser íntegro, ético e coerente, melhorando processos e o ambiente ao redor',
    fear: 'Ser falho, incorreto, corruptível ou perder o padrão moral',
    traits: [
      'Guiado por princípios e propósito claro',
      'Autodisciplinado e atento à qualidade',
      'Exigente e crítico sob pressão',
      'Organizado, metódico e confiável',
    ],
    growth: [
      'Praticar autocompaixão e aceitar imperfeições humanas',
      'Aprender a delegar confiando no estilo de outros',
      'Medir progresso contínuo em vez de perfeição absoluta',
    ],
    growthTarget: 7,
    stressTarget: 4,
    centre: 'gut',
    color: '#6366F1',
  },
  2: {
    type: 2,
    name: 'O Ajudante',
    shortName: 'Ajudante',
    subtitle: 'O Tipo Acolhedor, Empático e Interpessoal',
    motivation: 'Sentir-se amado, conectado e indispensável por meio do cuidado genuíno',
    fear: 'Ser rejeitado, desamado ou considerado dispensável',
    traits: [
      'Empático, caloroso e sincero nas relações',
      'Atento às necessidades emocionais alheias',
      'Pode agradar em excesso e criar expectativas de retorno',
      'Generoso, próximo e expressivo',
    ],
    growth: [
      'Reconhecer e comunicar suas próprias necessidades com clareza',
      'Estabelecer limites saudáveis sem sentimento de culpa',
      'Cuidar de si com a mesma dedicação dada aos outros',
    ],
    growthTarget: 4,
    stressTarget: 8,
    centre: 'heart',
    color: '#EC4899',
  },
  3: {
    type: 3,
    name: 'O Realizador',
    shortName: 'Realizador',
    subtitle: 'O Tipo Pragmático, Adaptável e Orientado ao Sucesso',
    motivation: 'Sentir-se valioso e admirado pelas entregas e conquistas concretas',
    fear: 'Sentir-se sem valor independentemente do seu desempenho',
    traits: [
      'Altamente adaptável, focado e executor',
      'Consciente de imagem, metas e resultados',
      'Diplomático, persuasivo e autoconfiante',
      'Competitivo, com risco de sobrecarga de trabalho',
    ],
    growth: [
      'Reconhecer o próprio valor pessoal além das metas entregues',
      'Equilibrar o ritmo intenso de entregas com momentos de presença genuína',
      'Praticar transparência emocional e se permitir pedir apoio quando necessário',
    ],
    growthTarget: 6,
    stressTarget: 9,
    centre: 'heart',
    color: '#F59E0B',
  },
  4: {
    type: 4,
    name: 'O Individualista',
    shortName: 'Individualista',
    subtitle: 'O Tipo Sensível, Profundo e Criativo',
    motivation: 'Expressar sua autenticidade e construir significado singular na vida',
    fear: 'Não ter identidade própria ou passar despercebido sem significado',
    traits: [
      'Sensível, introspectivo e emocionalmente honesto',
      'Criativo, com olhar estético e atenção às nuances',
      'Pode viver oscilações de humor e autocrítica intensa',
      'Reservado e guiado por vínculos profundos e verdadeiros',
    ],
    growth: [
      'Valorizar os recursos presentes sem focar apenas no que falta',
      'Construir rotinas de ancoragem emocional no dia a dia',
      'Transformar inspiração sensível em ações práticas constantes',
    ],
    growthTarget: 1,
    stressTarget: 2,
    centre: 'heart',
    color: '#8B5CF6',
  },
  5: {
    type: 5,
    name: 'O Investigador',
    shortName: 'Investigador',
    subtitle: 'O Tipo Analítico, Observador e Conceitual',
    motivation: 'Compreender profundamente o mundo e manter autonomia intelectual',
    fear: 'Sentir-se incapaz, invadido ou despreparado diante das demandas',
    traits: [
      'Perspicaz, curioso e inovador nas ideias',
      'Independente e seletivo com sua energia social',
      'Concentrado, reservado e objetivo',
      'Cético e cauteloso antes de se expor',
    ],
    growth: [
      'Compartilhar seus insights antes de buscar domínio total',
      'Abrir espaço para vínculos afetivos e troca colaborativa',
      'Converter análise teórica em experimentação prática',
    ],
    growthTarget: 8,
    stressTarget: 7,
    centre: 'head',
    color: '#06B6D4',
  },
  6: {
    type: 6,
    name: 'O Leal',
    shortName: 'Leal',
    subtitle: 'O Tipo Comprometido, Estratégico e Preventivo',
    motivation: 'Construir segurança confiável, previsibilidade e alianças sólidas',
    fear: 'Ficar sem apoio, orientação ou exposto a riscos imprevistos',
    traits: [
      'Responsável, comprometido e protetor da equipe',
      'Atento a riscos, cenários e inconsistências',
      'Trabalhador dedicado e leal a causas e pessoas',
      'Pode oscilar entre cautela e reação defensiva',
    ],
    growth: [
      'Confiar na própria capacidade de julgamento e decisão',
      'Testar hipóteses reais em vez de alimentar cenários catastróficos',
      'Cultivar segurança interna diante de incertezas',
    ],
    growthTarget: 9,
    stressTarget: 3,
    centre: 'head',
    color: '#3B82F6',
  },
  7: {
    type: 7,
    name: 'O Entusiasta',
    shortName: 'Entusiasta',
    subtitle: 'O Tipo Espontâneo, Visionário e Versátil',
    motivation: 'Manter entusiasmo, liberdade de escolha e experiências estimulantes',
    fear: 'Ficar preso ao tédio, à limitação ou ao sofrimento emocional',
    traits: [
      'Espontâneo, otimista e ágil ao conectar ideias',
      'Versátil e contagiante em ambientes dinâmicos',
      'Dispersivo quando acumula frentes demais',
      'Inquieto diante de rotinas rígidas',
    ],
    growth: [
      'Praticar foco e conclusão antes de abrir novas frentes',
      'Sustentar conversas difíceis sem fugir para distrações',
      'Escolher profundidade em vez de apenas variedade',
    ],
    growthTarget: 5,
    stressTarget: 1,
    centre: 'head',
    color: '#F97316',
  },
  8: {
    type: 8,
    name: 'O Desafiador',
    shortName: 'Desafiador',
    subtitle: 'O Tipo Assertivo, Protetor e Decisivo',
    motivation: 'Preservar autonomia, exercer liderança e proteger o que valoriza',
    fear: 'Ser controlado, manipulado ou colocado em posição de vulnerabilidade',
    traits: [
      'Confiante, direto e corajoso para decidir',
      'Protetor dos liderados e firme diante de pressões',
      'Frontal e intenso em debates',
      'Energético e orientado à ação imediata',
    ],
    growth: [
      'Permitir-se demonstrar sensibilidade e confiança nos pares',
      'Canalizar força para desenvolver autonomia nos outros',
      'Ouvir nuances antes de confrontar ou acelerar decisões',
    ],
    growthTarget: 2,
    stressTarget: 5,
    centre: 'gut',
    color: '#EF4444',
  },
  9: {
    type: 9,
    name: 'O Pacificador',
    shortName: 'Pacificador',
    subtitle: 'O Tipo Receptivo, Diplomático e Conciliador',
    motivation: 'Manter paz interna, estabilidade e harmonia entre todos',
    fear: 'Ruptura de vínculos, conflitos intensos e fragmentação',
    traits: [
      'Acolhedor, paciente e bom ouvinte',
      'Diplomático e mediador de divergências',
      'Pode adiar decisões para evitar atritos',
      'Estável, resiliente e inclusivo',
    ],
    growth: [
      'Definir e defender suas próprias prioridades com clareza',
      'Expressar discordâncias construtivas no momento certo',
      'Assumir protagonismo em ações que realmente importam',
    ],
    growthTarget: 3,
    stressTarget: 6,
    centre: 'gut',
    color: '#10B981',
  },
};

export const ENNEAGRAM_CENTRES_META: Record<
  EnneagramCentre,
  {
    id: EnneagramCentre;
    label: string;
    types: EnneagramTypeNumber[];
    emotion: string;
    color: string;
    description: string;
  }
> = {
  gut: {
    id: 'gut',
    label: 'Centro Instintivo / Visceral (8, 9, 1)',
    types: [8, 9, 1],
    emotion: 'Autonomia & Limites',
    color: '#10B981',
    description:
      'Estes tipos encontram o mundo pela ação, presença física e senso de justiça/autonomia. Sua tensão central envolve firmeza, limites e energia de execução (expressa no 8, contida no 1 ou evitada no 9).',
  },
  heart: {
    id: 'heart',
    label: 'Centro Emocional / Coração (2, 3, 4)',
    types: [2, 3, 4],
    emotion: 'Identidade & Vínculo',
    color: '#EC4899',
    description:
      'Estes tipos leem o mundo por meio das emoções, do reconhecimento e dos relacionamentos. Sua tensão central gira em torno de valor pessoal, imagem e autenticidade afetiva.',
  },
  head: {
    id: 'head',
    label: 'Centro Mental / Cabeça (5, 6, 7)',
    types: [5, 6, 7],
    emotion: 'Segurança & Antecipação',
    color: '#3B82F6',
    description:
      'Estes tipos abordam o mundo pela análise, planejamento e projeção de cenários. Sua tensão central busca segurança e clareza, seja pelo domínio de conhecimento (5), pelo preparo (6) ou pela busca de possibilidades (7).',
  },
};

export const ENNEAGRAM_SHAPE_CONTENT: Record<
  EnneagramSpreadBand,
  { label: string; description: string }
> = {
  balanced: {
    label: 'Perfil Equilibrado',
    description:
      'Suas pontuações estão distribuídas de maneira uniforme entre os 9 tipos. Adaptar-se aos contextos é uma virtude, indicando acesso flexível a diferentes estratégias.',
  },
  moderate: {
    label: 'Inclinação Definida',
    description:
      'Você apresenta preferências claras mantendo amplitude adaptativa. Seu tipo dominante conduz a leitura principal sem anular os recursos dos demais.',
  },
  focused: {
    label: 'Fortemente Concentrado',
    description:
      'Suas respostas concentram-se de forma nítida em poucos tipos. Isso torna seu núcleo motivacional muito claro e evidencia oportunidades nos estilos menos ativados.',
  },
};

export const ENNEAGRAM_SEPARATION_TEMPLATES: Record<EnneagramSeparationBand, string> = {
  distinct:
    '{first} está {gap} pontos percentuais à frente de {second}, indicando uma predominância clara do tipo principal.',
  close:
    '{first} e {second} estão separados por apenas {gap} pontos percentuais. Vale ler ambos os perfis, pois o segundo estilo também pode descrever aspectos muito presentes no seu comportamento.',
  tied:
    '{first} e {second} aparecem tecnicamente empatados ({gap} pontos de diferença). Considere ambos como leituras complementares da sua dinâmica atual.',
};

export const ENNEAGRAM_RESPONSE_STYLE_NOTES: Record<
  Exclude<EnneagramResponseStyle, null>,
  string
> = {
  agreeable:
    'Você concordou com a maioria das afirmações. Isso eleva todos os tipos simultaneamente e reduz as diferenças aparentes entre eles.',
  reserved:
    'Você adotou postura mais seletiva/crítica na maioria dos itens, o que mantém as pontuações brutas baixas e apoia o ranking em poucas preferências fortes.',
  uniform:
    'Suas respostas permaneceram muito próximas em amplitude, aproximando os percentuais finais dos nove tipos.',
};

const WINGS_MAP: Record<EnneagramTypeNumber, [EnneagramTypeNumber, EnneagramTypeNumber]> = {
  1: [9, 2],
  2: [1, 3],
  3: [2, 4],
  4: [3, 5],
  5: [4, 6],
  6: [5, 7],
  7: [6, 8],
  8: [7, 9],
  9: [8, 1],
};

function toHarePercentages<K extends string | number>(
  weights: Record<K, number>,
  keys: readonly K[]
): Record<K, number> {
  const total = keys.reduce((sum, key) => sum + (weights[key] || 0), 0);
  const result = {} as Record<K, number>;
  if (total <= 0) {
    keys.forEach((key) => {
      result[key] = 0;
    });
    return result;
  }

  const exact = keys.map((key) => ((weights[key] || 0) / total) * 100);
  const floors = exact.map(Math.floor);
  let remaining = 100 - floors.reduce((sum, v) => sum + v, 0);

  const order = keys
    .map((key, i) => ({ i, key, remainder: exact[i] - floors[i] }))
    .sort((a, b) => b.remainder - a.remainder || a.i - b.i);

  const bonus = new Set<number>();
  for (const entry of order) {
    if (remaining <= 0) break;
    bonus.add(entry.i);
    remaining--;
  }

  keys.forEach((key, i) => {
    result[key] = floors[i] + (bonus.has(i) ? 1 : 0);
  });
  return result;
}

export function scoreEnneagram(answers: Record<number, number>): EnneagramResult {
  const rawScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 } as Record<
    EnneagramTypeNumber,
    number
  >;
  const itemCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 } as Record<
    EnneagramTypeNumber,
    number
  >;

  const answeredValues: number[] = [];

  ENNEAGRAM_QUESTIONS.forEach((q) => {
    itemCounts[q.type] += 1;
    const val = answers[q.id];
    if (typeof val === 'number' && Number.isFinite(val)) {
      const clamped = Math.max(0, Math.min(6, Math.round(val)));
      rawScores[q.type] += clamped;
      answeredValues.push(clamped);
    }
  });

  // Normalização por intensidade (corrige contagem desigual de itens por tipo: ex. 4 vs 7 questões)
  const intensities = {} as Record<EnneagramTypeNumber, number>;
  ENNEAGRAM_TYPES_LIST.forEach((t) => {
    const maxForType = (itemCounts[t] || 1) * 6;
    intensities[t] = maxForType > 0 ? rawScores[t] / maxForType : 0;
  });

  const percentages = toHarePercentages(intensities, ENNEAGRAM_TYPES_LIST);
  const ranking = [...ENNEAGRAM_TYPES_LIST].sort(
    (a, b) => intensities[b] - intensities[a] || a - b
  );

  const dominant = ranking[0];
  const runnerUp = ranking[1];

  const [leftWing, rightWing] = WINGS_MAP[dominant];
  const wing = intensities[leftWing] >= intensities[rightWing] ? leftWing : rightWing;
  const wingCode = `${dominant}w${wing}`;

  const dominantMeta = ENNEAGRAM_TYPES_META[dominant];
  const growthTarget = dominantMeta.growthTarget;
  const stressTarget = dominantMeta.stressTarget;

  // Centros de Inteligência
  const centreScores: Record<EnneagramCentre, number> = {
    gut: intensities[8] + intensities[9] + intensities[1],
    heart: intensities[2] + intensities[3] + intensities[4],
    head: intensities[5] + intensities[6] + intensities[7],
  };
  const centrePercentages = toHarePercentages(centreScores, ENNEAGRAM_CENTRES_LIST);
  const dominantCentre = [...ENNEAGRAM_CENTRES_LIST].sort(
    (a, b) => centreScores[b] - centreScores[a]
  )[0];

  // Forma e Separação (algoritmo Typix profile.ts)
  const even = 100 / 9;
  const maxSpread = (200 * 8) / 81;
  const totalDev = ENNEAGRAM_TYPES_LIST.reduce(
    (sum, k) => sum + Math.abs((percentages[k] || 0) - even),
    0
  );
  const concentration = maxSpread > 0 ? Math.min(1, totalDev / 9 / maxSpread) : 0;
  const spreadBand: EnneagramSpreadBand =
    concentration < 0.2 ? 'balanced' : concentration < 0.4 ? 'moderate' : 'focused';

  const separationGap = Math.max(0, (percentages[dominant] || 0) - (percentages[runnerUp] || 0));
  const relativeGap = separationGap / even;
  const separationBand: EnneagramSeparationBand =
    relativeGap < 0.15 ? 'tied' : relativeGap < 0.4 ? 'close' : 'distinct';

  // Estilo de resposta
  const answeredCount = answeredValues.length;
  const meanAnswer =
    answeredCount > 0 ? answeredValues.reduce((a, b) => a + b, 0) / answeredCount : 3;
  const variance =
    answeredCount > 0
      ? answeredValues.reduce((acc, v) => acc + Math.pow(v - meanAnswer, 2), 0) / answeredCount
      : 0;
  const stdDev = Math.sqrt(variance);

  let responseStyle: EnneagramResponseStyle = null;
  if (answeredCount >= 10) {
    if (meanAnswer >= 4.25) responseStyle = 'agreeable';
    else if (meanAnswer <= 1.75) responseStyle = 'reserved';
    else if (stdDev <= 1.1) responseStyle = 'uniform';
  }

  return {
    rawScores,
    intensities,
    percentages,
    ranking,
    dominant,
    runnerUp,
    wing,
    wingCode,
    growthTarget,
    stressTarget,
    centreScores,
    centrePercentages,
    dominantCentre,
    spreadBand,
    separationBand,
    separationGap,
    responseStyle,
    answeredCount,
    meanAnswer,
  };
}

export function deriveFallbackEnneagramFromScores(scores?: {
  D?: number;
  I?: number;
  S?: number;
  C?: number;
}): EnneagramResult {
  // Fallback seguro apenas caso um registro antigo sem eneagramaResult seja inspecionado
  const d = scores?.D ?? 55;
  const i = scores?.I ?? 55;
  const s = scores?.S ?? 50;
  const c = scores?.C ?? 50;

  const syntheticAnswers: Record<number, number> = {};
  ENNEAGRAM_QUESTIONS.forEach((q) => {
    let base = 3;
    if (q.type === 8 || q.type === 3) base = d >= 60 ? 5 : 3;
    else if (q.type === 7 || q.type === 2) base = i >= 60 ? 5 : 3;
    else if (q.type === 9 || q.type === 6) base = s >= 60 ? 5 : 3;
    else if (q.type === 1 || q.type === 5 || q.type === 4) base = c >= 60 ? 5 : 3;
    syntheticAnswers[q.id] = base;
  });
  return scoreEnneagram(syntheticAnswers);
}
