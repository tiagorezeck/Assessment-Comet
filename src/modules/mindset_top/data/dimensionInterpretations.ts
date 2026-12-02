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
    title: 'Estágio 1 — Semente em Solo Rígido',
    rangeLabel: 'Média 1,00 a 1,00',
    description:
      'Predomínio acentuado de crenças fixas sobre inteligência e talento. A prioridade é criar segurança psicológica para experimentar sem medo de julgamento.',
  },
  2: {
    stage: 2,
    title: 'Estágio 2 — Brotamento Cauteloso',
    rangeLabel: 'Média 1,01 a 2,00',
    description:
      'Primeiros sinais de abertura quando o risco de exposição é baixo, porém falhas e críticas ainda acionam autoproteção e retração.',
  },
  3: {
    stage: 3,
    title: 'Estágio 3 — Crescimento em Transição',
    rangeLabel: 'Média 2,01 a 3,00',
    description:
      'Convivência ativa entre abertura ao aprendizado em temas conhecidos e crenças fixas sob pressão, comparação social ou alta incerteza.',
  },
  4: {
    stage: 4,
    title: 'Estágio 4 — Estrutura Consolidada',
    rangeLabel: 'Média 3,01 a 4,00',
    description:
      'Forte orientação para maestria: desafios, esforço deliberado e feedback construtivo são integrados com regularidade à rotina profissional.',
  },
  5: {
    stage: 5,
    title: 'Estágio 5 — Ecossistema de Crescimento',
    rangeLabel: 'Média 4,01 a 5,00',
    description:
      'Mentalidade de crescimento altamente consistente, capaz de sustentar experimentação contínua e irradiar cultura de aprendizado para equipes e pares.',
  },
};

export const MINDSET_NORMATIVE_BANDS: MindsetNormativeBand[] = [
  {
    id: 'band_consistent',
    rangeLabel: 'Média ≥ 4,30',
    percentRange: '83% – 100%',
    classification: 'Mindset de Crescimento Altamente Consistente',
    reading:
      'Enxerga capacidades como maleáveis mesmo sob pressão. Desafios, falhas e críticas funcionam como dados objetivos de calibração.',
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
      'Predisposição sólida para aprender com erros, valorizar o esforço deliberado e buscar evolução técnica contínua.',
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
      'Alterna abertura genuína ao desenvolvimento com postura defensiva diante de falhas públicas, metas difíceis ou críticas diretas.',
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
      'Tendência a tratar desempenho atual como medida definitiva de talento nato, evitando riscos que possam expor limitações.',
    accentColor: '#EF4444',
    minAvg: 0,
    maxAvg: 2.8,
  },
];

export const MINDSET_DIMENSION_INTERPRETATIONS: Record<string, MindsetDimensionInterpretation> = {
  crenca_pessoal: {
    concept:
      'Avalia a teoria implícita sobre a própria inteligência e capacidade cognitiva: se são traços imutáveis ou competências expansíveis via treino deliberado.',
    highMeaning:
      'Você compreende sua inteligência como plástica e treinável, adotando o princípio do "ainda" diante de temas desconhecidos.',
    midMeaning:
      'Você aceita que habilidades técnicas podem ser aprendidas, mas ainda tende a atribuir certos domínios a "dom" ou vocação inata.',
    lowMeaning:
      'Há tendência a interpretar dificuldades iniciais como teto biológico ou falta de talento fixo, reduzindo o investimento em áreas novas.',
    microPractice:
      'Substitua declarações definitivas ("não levo jeito para isso") por formulações temporais ("ainda não construí fluência nessa competência").',
  },
  resposta_fracasso: {
    concept:
      'Mede como você processa erros, tropeços e projetos mal-sucedidos: se os lê como veredito de incompetência ou dado diagnóstico do processo.',
    highMeaning:
      'Falhas são tratadas como evidência objetiva do que precisa ser recalibrado na estratégia, sem abalar seu senso de valor pessoal.',
    midMeaning:
      'Você consegue analisar o erro racionalmente após algum tempo, mas erros visíveis ou recorrentes ainda geram autocrítica ou desconforto.',
    lowMeaning:
      'O erro tende a ser vivido como ameaça à identidade ou exposição pública, favorecendo justificativas externas ou retração.',
    microPractice:
      'Após qualquer entrega abaixo do esperado, escreva em 3 linhas: (1) o que ocorreu nos fatos, (2) qual hipótese falhou e (3) o próximo teste.',
  },
  resposta_desafios: {
    concept:
      'Investiga sua escolha diante de cenários complexos e incertos: preferência por metas desafiadoras que expandem repertório versus metas seguras.',
    highMeaning:
      'Cenários ambíguos e problemas sem roteiro prévio geram engajamento e curiosidade ativa para testar hipóteses.',
    midMeaning:
      'Você aceita desafios quando há referências mínimas, mas pode hesitar ou preferir escopos previsíveis quando a incerteza é elevada.',
    lowMeaning:
      'Há preferência por tarefas onde o domínio já está garantido, evitando metas difíceis para proteger a imagem de eficácia.',
    microPractice:
      'Escolha semanalmente uma tarefa fora da sua zona de domínio consolidado e defina um critério de aprendizado antes do critério de perfeição.',
  },
  atitude_esforco: {
    concept:
      'Analisa a crença sobre o papel da dedicação intensa e da prática deliberada: ponte necessária para a maestria ou sinal de ausência de talento.',
    highMeaning:
      'Você valoriza o esforço estratégico como o mecanismo concreto pelo qual competência, autoridade técnica e novas conexões se consolidam.',
    midMeaning:
      'Você reconhece a necessidade da dedicação contínua, porém pode sentir desgaste ou dúvida quando o resultado demora a aparecer.',
    lowMeaning:
      'Persiste a associação implícita de que quem precisa se esforçar muito possui menor capacidade natural do que quem executa sem atrito.',
    microPractice:
      'Ao elogiar ou revisar seu próprio trabalho, registre qual método de treino ou ajuste de processo gerou o avanço — não apenas o resultado final.',
  },
  abertura_feedback: {
    concept:
      'Avalia a capacidade de acolher críticas corretivas e buscar ativamente pontos cegos junto a líderes, pares ou clientes.',
    highMeaning:
      'Feedback franco é separado do seu valor pessoal e utilizado como atalho valioso para enxergar lacunas invisíveis.',
    midMeaning:
      'Você absorve bem retornos estruturados, mas críticas inesperadas ou mais diretas podem ativar defesa inicial antes da reflexão.',
    lowMeaning:
      'Críticas tendem a soar como ataque pessoal ou desqualificação, reduzindo a disposição de pedir retornos honestos.',
    microPractice:
      'Peça explicitamente ao final de uma entrega: "Qual único ajuste de 10% tornaria este material mais claro ou eficaz?" e apenas anote antes de responder.',
  },
  sucesso_colegas: {
    concept:
      'Observa a reação emocional e cognitiva diante do brilho, promoção ou destaque de colegas de nível equivalente.',
    highMeaning:
      'O êxito alheio funciona como prova de possibilidade e fonte de engenharia reversa de boas estratégias, estimulando colaboração.',
    midMeaning:
      'Você reconhece o mérito de colegas no plano racional, mas em momentos de pressão comparativa pode sentir distanciamento silencioso.',
    lowMeaning:
      'O destaque de terceiros tende a ativar senso de escassez, comparação ameaçadora ou cautela em compartilhar conhecimento.',
    microPractice:
      'Quando um colega obtiver um resultado expressivo, faça uma pergunta específica sobre o processo ou decisão que mais contribuiu para aquele ganho.',
  },
  abertura_mudanca: {
    concept:
      'Mede a flexibilidade comportamental quando diretrizes tradicionais, rotinas estabelecidas ou modelos de trabalho são reformulados.',
    highMeaning:
      'Você encara transformações organizacionais com adaptabilidade e disposição para abandonar hábitos antigos que perderam eficácia.',
    midMeaning:
      'Você adere às mudanças após compreender sua lógica ou observar validações iniciais, preferindo transições graduais.',
    lowMeaning:
      'Alterações de rota geram atrito acentuado e apego a métodos tradicionais, dificultando o desaprendizado rápido.',
    microPractice:
      'Diante de uma nova diretriz, liste 1 ganho potencial e 1 experimento pequeno de adaptação para testar durante 7 dias antes de concluir.',
  },
  potencial_alunos: {
    concept:
      'Reflete como você enxerga o potencial de desenvolvimento de liderados, colegas ou alunos com desempenho inicial modesto.',
    highMeaning:
      'Você evita rótulos precoces e sustenta que método adequado, mentoria e segurança psicológica desbloqueiam evolução consistente.',
    midMeaning:
      'Você acredita no crescimento da maioria das pessoas com suporte, mas ainda duvida da evolução quando faltam sinais iniciais rápidos.',
    lowMeaning:
      'Existe tendência a classificar colaboradores ou aprendizes em categorias fixas de talento, limitando o investimento formativo.',
    microPractice:
      'Ao avaliar alguém com baixa performance inicial, troque o diagnóstico de traço ("não tem perfil") por hipótese de desenvolvimento ("qual suporte ainda falta?").',
  },
  adocao_ferramentas: {
    concept:
      'Verifica a postura diante da curva de aprendizado inicial de novos softwares, inteligência artificial e recursos tecnológicos.',
    highMeaning:
      'Você tolera bem o desconforto inicial de não saber operar uma nova ferramenta e a incorpora rapidamente aos fluxos de trabalho.',
    midMeaning:
      'Você adota novas tecnologias quando percebe utilidade clara ou demanda externa, preferindo tutoriais guiados à experimentação livre.',
    lowMeaning:
      'A fase inicial de inaptidão técnica gera resistência ou receio de perda de controle, postergando ganhos de produtividade.',
    microPractice:
      'Reserve 20 minutos semanais em ambiente de teste sem pressão de entrega para explorar uma função nova de uma ferramenta digital da sua área.',
  },
  aprendizado_continuo: {
    concept:
      'Mede a iniciativa autônoma e constante de estudar, manter curiosidade interdisciplinar e tratar o cotidiano como espaço de aprendizagem.',
    highMeaning:
      'O aprendizado contínuo já integra sua identidade semanal, sustentado por curiosidade genuína além das exigências formais do cargo.',
    midMeaning:
      'Você busca atualização diante de demandas pontuais ou projetos específicos, mas com menor cadência em períodos de rotina intensa.',
    lowMeaning:
      'O estudo tende a ser visto como etapa encerrada ou obrigação externa, reduzindo a renovação de repertório no médio prazo.',
    microPractice:
      'Bloqueie dois intervalos fixos de 30 minutos na agenda semanal dedicados exclusivamente à leitura técnica ou síntese de um tema fora da sua rotina.',
  },
};
