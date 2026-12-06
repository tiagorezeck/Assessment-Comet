export interface MindsetDimensionInterpretation {
  concept: string;
  highMeaning: string;
  midMeaning: string;
  lowMeaning: string;
  microPractice: string;
}

export interface MindsetDimensionTier {
  tierKey: 'high' | 'mid' | 'low';
  label: string;
  badgeClass: string;
  accentHex: string;
}

export interface MindsetPlantStageInfo {
  stage: number;
  title: string;
  rangeLabel: string;
  description: string;
}

export interface MindsetNormativeBand {
  id: string;
  rangeLabel: string;
  percentRange: string;
  classification: string;
  reading: string;
  accentColor: string;
  minAvg: number;
  maxAvg: number;
}

export function getMindsetDimensionTier(average: number): MindsetDimensionTier {
  if (average >= 3.7) {
    return {
      tierKey: 'high',
      label: 'Consolidado',
      badgeClass:
        'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70',
      accentHex: '#10B981',
    };
  }
  if (average >= 2.8) {
    return {
      tierKey: 'mid',
      label: 'Em Transição',
      badgeClass:
        'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70',
      accentHex: '#F59E0B',
    };
  }
  return {
    tierKey: 'low',
    label: 'Zona de Atenção',
    badgeClass:
      'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/70',
    accentHex: '#EF4444',
  };
}

export const MINDSET_PLANT_STAGES: Record<number, MindsetPlantStageInfo> = {
  1: {
    stage: 1,
    title: 'Estágio 1: Semente em Solo Rígido',
    rangeLabel: 'Média 1,00 a 1,00',
    description:
      'Visão bem rígida sobre inteligência e talento como algo pronto de nascença. O primeiro passo aqui é construir confiança para testar coisas novas sem medo de errar ou ser julgado.',
  },
  2: {
    stage: 2,
    title: 'Estágio 2: Brotamento Cauteloso',
    rangeLabel: 'Média 1,01 a 2,00',
    description:
      'Já existem primeiros sinais de abertura quando o risco de se expor é baixo, mas erros e críticas ainda despertam vontade de se proteger e recuar.',
  },
  3: {
    stage: 3,
    title: 'Estágio 3: Crescimento em Transição',
    rangeLabel: 'Média 2,01 a 3,00',
    description:
      'Convivem no mesmo perfil a abertura para aprender em assuntos conhecidos e crenças mais fixas quando surgem pressão, comparação com outras pessoas ou muita incerteza.',
  },
  4: {
    stage: 4,
    title: 'Estágio 4: Estrutura Consolidada',
    rangeLabel: 'Média 3,01 a 4,00',
    description:
      'Forte foco em evoluir na prática. Desafios, esforço bem direcionado e retornos honestos já fazem parte da rotina de trabalho e aprendizado.',
  },
  5: {
    stage: 5,
    title: 'Estágio 5: Ecossistema de Crescimento',
    rangeLabel: 'Média 4,01 a 5,00',
    description:
      'Mentalidade de crescimento muito consistente. Você sustenta o hábito de testar e aprender mesmo sob pressão e incentiva colegas e equipes a crescerem juntos.',
  },
};

export const MINDSET_NORMATIVE_BANDS: MindsetNormativeBand[] = [
  {
    id: 'band_consistent',
    rangeLabel: 'Média ≥ 4,30',
    percentRange: '83% – 100%',
    classification: 'Mindset de Crescimento Altamente Consistente',
    reading:
      'Enxerga capacidades como algo que pode evoluir sempre, mesmo em momentos difíceis. Desafios, falhas e críticas servem como pistas claras do que ajustar.',
    accentColor: '#10B981',
    minAvg: 4.3,
    maxAvg: 5.01,
  },
  {
    id: 'band_strong',
    rangeLabel: 'Média 3,70 – 4,29',
    percentRange: '68% – 82%',
    classification: 'Forte Mentalidade de Crescimento',
    reading:
      'Boa disposição para aprender com os próprios erros, valorizar a dedicação diária e buscar melhoria contínua no trabalho.',
    accentColor: '#059669',
    minAvg: 3.7,
    maxAvg: 4.3,
  },
  {
    id: 'band_mixed',
    rangeLabel: 'Média 2,80 – 3,69',
    percentRange: '45% – 67%',
    classification: 'Mentalidade Mista em Transição',
    reading:
      'Alterna momentos de abertura sincera ao aprendizado com posturas mais defensivas diante de erros visíveis, metas difíceis ou críticas diretas.',
    accentColor: '#F59E0B',
    minAvg: 2.8,
    maxAvg: 3.7,
  },
  {
    id: 'band_fixed',
    rangeLabel: 'Média < 2,80',
    percentRange: '0% – 44%',
    classification: 'Crenças Fortemente Fixas',
    reading:
      'Tendência a tratar o desempenho de hoje como prova definitiva do próprio limite, evitando situações novas que possam expor dificuldades.',
    accentColor: '#EF4444',
    minAvg: 0,
    maxAvg: 2.8,
  },
];

export const MINDSET_DIMENSION_INTERPRETATIONS: Record<string, MindsetDimensionInterpretation> = {
  crenca_pessoal: {
    concept:
      'Avalia o que você acredita sobre sua própria inteligência e capacidade de aprender: se elas são fixas ou se podem crescer com treino e prática.',
    highMeaning:
      'Você entende sua inteligência como algo que pode ser treinado e ampliado, usando a ideia do "ainda" diante do que não domina hoje.',
    midMeaning:
      'Você acredita que habilidades práticas podem ser aprendidas, mas ainda tende a enxergar certas áreas como questão de dom ou jeito natural.',
    lowMeaning:
      'Há tendência a interpretar dificuldades iniciais como falta de capacidade definitiva, o que diminui o investimento em aprender coisas novas.',
    microPractice:
      'Troque frases fechadas como "não levo jeito para isso" por frases abertas como "ainda não peguei prática nessa habilidade".',
  },
  resposta_fracasso: {
    concept:
      'Mede como você reage quando algo dá errado: se enxerga o erro como prova de incapacidade ou como informação útil para corrigir a rota.',
    highMeaning:
      'Você trata falhas como sinais objetivos do que precisa ser ajustado na estratégia, sem colocar seu valor pessoal em dúvida.',
    midMeaning:
      'Depois que a poeira baixa, você consegue analisar o erro com calma, mas falhas públicas ou repetidas ainda geram autocrítica forte.',
    lowMeaning:
      'O erro costuma soar como ameaça à própria imagem, aumentando a tendência de se justificar, culpar fatores externos ou recuar.',
    microPractice:
      'Depois de um resultado abaixo do esperado, anote em três linhas curtas o que aconteceu nos fatos, o que não funcionou na estratégia e qual será seu próximo teste.',
  },
  resposta_desafios: {
    concept:
      'Observa como você escolhe diante de tarefas complexas: se prefere desafios novos que ampliam seu repertório ou tarefas mais seguras e conhecidas.',
    highMeaning:
      'Situações novas e problemas sem um passo a passo pronto despertam seu interesse e vontade de testar caminhos.',
    midMeaning:
      'Você aceita desafios quando há alguma base ou referência conhecida, mas tende a preferir cenários previsíveis quando a incerteza é grande.',
    lowMeaning:
      'Existe preferência por tarefas em que você já tem domínio garantido, evitando metas difíceis para não correr o risco de errar.',
    microPractice:
      'Escolha uma tarefa por semana fora do que você já domina e defina o que quer aprender com ela antes de cobrar perfeição no resultado.',
  },
  atitude_esforco: {
    concept:
      'Analisa como você enxerga o papel da dedicação e do treino: como o caminho real para ficar bom em algo ou como sinal de falta de talento.',
    highMeaning:
      'Você valoriza o esforço bem direcionado como o meio concreto pelo qual a competência e a segurança técnica se constroem.',
    midMeaning:
      'Você reconhece que se dedicar faz diferença, mas pode desanimar ou duvidar de si quando o resultado demora a aparecer.',
    lowMeaning:
      'Ainda pesa a ideia de que quem precisa se esforçar muito tem menos capacidade natural do que quem faz tudo sem dificuldade.',
    microPractice:
      'Ao revisar ou elogiar seu trabalho, registre qual forma de treino ou ajuste no método trouxe o avanço, e não apenas o resultado final.',
  },
  abertura_feedback: {
    concept:
      'Avalia sua abertura para ouvir críticas construtivas e buscar pontos que ainda não percebeu junto a líderes, colegas ou clientes.',
    highMeaning:
      'Você separa críticas ao trabalho do seu valor como pessoa e usa retornos sinceros para enxergar o que pode melhorar mais rápido.',
    midMeaning:
      'Você recebe bem retornos organizados e calmos, mas críticas inesperadas ou mais diretas podem gerar uma reação defensiva antes da reflexão.',
    lowMeaning:
      'Críticas costumam soar como ataque pessoal ou desvalorização, o que reduz a vontade de pedir opiniões honestas.',
    microPractice:
      'Ao concluir uma entrega, pergunte de forma simples: "Qual único ajuste pequeno tornaria este trabalho ainda mais claro?" e anote antes de responder.',
  },
  sucesso_colegas: {
    concept:
      'Observa como você reage por dentro e na prática quando colegas próximos se destacam, são reconhecidos ou recebem uma promoção.',
    highMeaning:
      'O sucesso de outras pessoas funciona para você como exemplo do que é possível fazer e fonte de aprendizado prático, fortalecendo a parceria.',
    midMeaning:
      'Você reconhece o mérito dos colegas, mas em momentos de comparação ou cobrança mais forte pode sentir certo incômodo ou distância.',
    lowMeaning:
      'O destaque de outras pessoas tende a despertar medo de ficar para trás, comparação pesada ou cuidado excessivo para não dividir o que sabe.',
    microPractice:
      'Quando um colega tiver um bom resultado, faça uma pergunta sincera sobre como ele organizou o trabalho ou qual escolha mais ajudou na conquista.',
  },
  abertura_mudanca: {
    concept:
      'Mede sua flexibilidade quando regras antigas, rotinas conhecidas ou formas tradicionais de trabalhar precisam mudar.',
    highMeaning:
      'Você lida bem com mudanças na rotina e tem facilidade para deixar de lado hábitos antigos que já não trazem resultado.',
    midMeaning:
      'Você aceita bem mudanças quando entende o motivo e vê os primeiros sinais de que funcionam, preferindo transições passo a passo.',
    lowMeaning:
      'Mudanças de direção geram resistência e apego forte ao jeito antigo de fazer, dificultando adaptar a rotina com leveza.',
    microPractice:
      'Diante de uma regra ou processo novo, anote um ganho possível e um pequeno teste de adaptação para experimentar por sete dias antes de tirar conclusões.',
  },
  potencial_alunos: {
    concept:
      'Mostra como você enxerga a capacidade de evolução de colegas, alunos ou pessoas da equipe que começam com desempenho mais baixo.',
    highMeaning:
      'Você evita rotular as pessoas cedo demais e acredita que orientação clara, treino e apoio destravam avanços reais.',
    midMeaning:
      'Você acredita no crescimento da maioria das pessoas quando há suporte, mas ainda fica em dúvida quando não vê evolução logo no início.',
    lowMeaning:
      'Há tendência a separar as pessoas entre quem "tem perfil" e quem "não tem", investindo menos em quem precisa de mais apoio no começo.',
    microPractice:
      'Ao notar alguém com dificuldade inicial, troque a frase "não tem perfil" pela pergunta "que orientação ou treino está faltando para essa pessoa avançar?".',
  },
  adocao_ferramentas: {
    concept:
      'Avalia como você reage no início da curva de aprendizado de novos programas, recursos digitais e ferramentas tecnológicas.',
    highMeaning:
      'Você aceita bem o estranhamento inicial de não saber mexer em algo novo e aprende rápido até colocar a ferramenta na rotina.',
    midMeaning:
      'Você adota novas ferramentas quando vê utilidade prática ou precisa delas no trabalho, preferindo guias passo a passo a testar no escuro.',
    lowMeaning:
      'A sensação inicial de não dominar a parte técnica gera incômodo ou receio de perder o controle, adiando melhorias que facilitariam o dia a dia.',
    microPractice:
      'Separe 20 minutos por semana, sem pressa de entregar nada, para testar um recurso novo de alguma ferramenta digital usada na sua área.',
  },
  aprendizado_continuo: {
    concept:
      'Mede sua iniciativa de estudar por conta própria, manter a curiosidade viva e tratar o dia a dia como oportunidade de aprender.',
    highMeaning:
      'Aprender de forma contínua já faz parte da sua semana, movido por curiosidade real que vai além do que o trabalho exige.',
    midMeaning:
      'Você busca aprender quando surge um projeto novo ou uma necessidade clara, mas reduz o ritmo quando a rotina aperta.',
    lowMeaning:
      'O estudo tende a ficar restrito a obrigações formais, o que vai diminuindo a renovação do repertório ao longo do tempo.',
    microPractice:
      'Reserve dois blocos fixos de 30 minutos na semana só para ler algo útil ou resumir um assunto novo fora da sua rotina imediata.',
  },
};
