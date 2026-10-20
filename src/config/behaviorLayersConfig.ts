/**
 * Configuração Centralizada — Camadas do Comportamento, Flutuação e Orientação Atual
 * Assessment COMET — Versão 1.0.0
 * 
 * Centraliza textos, limites qualitativos, regras de exibição e versionamento.
 * Respeita a linguagem de possibilidades e a proibição de termos clínicos/patológicos.
 */

export const BEHAVIOR_LAYERS_CONFIG_VERSION = '1.0.0';

/**
 * Limites para classificação qualitativa de distância entre Natural e Adaptado (0 a 100)
 */
export const DISTANCE_THRESHOLDS = {
  PEQUENA_MAX: 9,      // abaixo de 10: pequena
  MODERADA_MIN: 10,   // 10 a 24: moderada
  MODERADA_MAX: 24,
  GRANDE_MIN: 25,     // 25 ou mais: grande
} as const;

/**
 * Limites para classificação qualitativa de níveis de fatores (0 a 100)
 */
export const LEVEL_THRESHOLDS = {
  BAIXO_MAX: 39,      // abaixo de 40: baixo
  MEDIO_MIN: 40,      // 40 a 59: médio
  MEDIO_MAX: 59,
  ALTO_MIN: 60,       // 60 ou mais: alto
} as const;

/**
 * Definições das Quatro Camadas do Comportamento (Visão COMET)
 */
export const CAMADAS_DEFINICOES = [
  {
    id: 'natural',
    titulo: 'Natural',
    subtitulo: 'O núcleo do seu comportamento',
    descricao: 'Tende a permanecer estável ao longo da vida e se expressa espontaneamente, sem esforço. Representa como você age quando está em sua zona de conforto e autenticidade.',
    badge: 'Essência',
    cor: 'indigo',
  },
  {
    id: 'adaptado',
    titulo: 'Adaptado',
    subtitulo: 'A resposta às exigências do ambiente',
    descricao: 'Os ajustes conscientes que você realiza para responder às demandas, expectativas ou desafios do ambiente de trabalho. Costuma exigir energia adicional, especialmente quando mantido por longos períodos.',
    badge: 'Ambiente',
    cor: 'amber',
  },
  {
    id: 'atual',
    titulo: 'Atual',
    subtitulo: 'A zona de integração e desenvolvimento',
    descricao: 'Representa o comportamento que você já incorporou na prática, fruto do aprendizado e da convivência entre o seu Natural e o que a rotina solicita. Com o tempo e o hábito, exige cada vez menos esforço de você.',
    badge: 'Prática',
    cor: 'emerald',
  },
  {
    id: 'flutuacao',
    titulo: 'Flutuação',
    subtitulo: 'Comportamentos pontuais em momentos específicos',
    descricao: 'Um jeito diferente de agir que surge em situações pontuais — geralmente diante de forte emoção ou grande pressão — e depois passa. É uma manifestação natural de flexibilidade humana e não altera o seu perfil natural nem as camadas anteriores.',
    badge: 'Pontual',
    cor: 'purple',
    destaque: true,
  },
] as const;

/**
 * Textos estruturados de Flutuação (5 partes + distinção)
 */
export const FLUTUACAO_TEXTOS = {
  titulo: 'Flutuação: quando você age diferente do seu padrão',
  subtitulo: 'Compreenda momentos pontuais de resposta fora do habitual',
  padrao: 'É a capacidade natural de, em certos momentos, agir de forma diferente do seu padrão habitual, acessando atitudes que você raramente utiliza no dia a dia.',
  comoAparece: 'Em momentos de forte intensidade ou exigência, você pode se mostrar mais firme, mais comunicativo, mais paciente ou mais detalhista do que costuma ser, mesmo que esse não seja o seu comportamento preferencial.',
  impacto: 'Essas reações podem gerar certa surpresa nas pessoas ao redor e em você mesmo, além de uma sensação de cansaço ou desgaste energético após a situação se resolver.',
  gatilhos: 'Geralmente acontecem em circunstâncias especiais: necessidade de proteger alguém ou uma equipe, reação diante de algo que considera injusto, prazos sob extrema pressão ou emoções intensas.',
  comoCuidar: 'Vale observar o que ativou essa resposta, acolher como se sente depois e, se achar oportuno, conversar com alguém de sua confiança. Esses episódios revelam flexibilidade e adaptabilidade, não incoerência. Se você perceber que esse comportamento está se tornando constante, é um bom sinal para verificar se não está virando uma adaptação contínua e quanta energia ela tem exigido.',
  distincao: 'Enquanto a flutuação é pontual, geralmente emocional e logo passa, a adaptação é uma postura sustentada ao longo do tempo em resposta ao ambiente e que consome energia. Uma flutuação repetida com frequência pode caminhar para uma adaptação, mas nem toda flutuação precisa virar uma.',
  fechamentoFixo: 'Agir de outro jeito em um momento específico não indica que o seu perfil mudou.',
} as const;

/**
 * Personalizações de Flutuação por Fator em Nível Baixo
 */
export const FLUTUACAO_FATORES_BAIXOS = {
  D: {
    fator: 'Dominância',
    texto: 'Firmeza incisiva e assertividade direta não são o seu padrão mais frequente. Em situações excepcionais, como proteger alguém, defender sua equipe ou reagir a algo que considera injusto, você pode agir de forma mais direta, incisiva ou dominante do que o habitual.',
    sufixo: 'Isso é flutuação e não muda o seu perfil natural. Vale observar como você se sente depois, pois comportamentos fora do padrão podem gerar estranhamento ou cansaço.',
  },
  I: {
    fator: 'Influência',
    texto: 'Comunicação expansiva e exposição entusiástica não são o seu padrão mais frequente. Em momentos de forte entusiasmo, celebração ou emoção marcante, você pode falar com mais ênfase, expor suas ideias e envolver as pessoas mais do que costuma fazer.',
    sufixo: 'Isso é flutuação e não muda o seu perfil natural. Vale observar como você se sente depois, pois comportamentos fora do padrão podem gerar estranhamento ou cansaço.',
  },
  S: {
    fator: 'Estabilidade',
    texto: 'Paciência contínua e ritmo sereno não são o seu padrão mais frequente. Ao acolher alguém em um momento delicado ou diante de uma situação que exige atenção cuidadosa, você pode se mostrar mais calmo, paciente e persistente do que o habitual.',
    sufixo: 'Isso é flutuação e não muda o seu perfil natural. Vale observar como você se sente depois, pois comportamentos fora do padrão podem gerar estranhamento ou cansaço.',
  },
  C: {
    fator: 'Conformidade',
    texto: 'Rigor minucioso e apego estrito a detalhes e regras não são o seu padrão mais frequente. Quando algo de extrema relevância ou risco está em jogo, você pode se tornar mais detalhista, vigilante e atento a procedimentos do que costuma ser.',
    sufixo: 'Isso é flutuação e não muda o seu perfil natural. Vale observar como você se sente depois, pois comportamentos fora do padrão podem gerar estranhamento ou cansaço.',
  },
} as const;

/**
 * Textos para Orientação Prática a partir do Atual
 */
export const ORIENTACAO_ATUAL_TEXTOS = {
  titulo: 'Como lidar melhor a partir do seu Atual',
  subtitulo: 'Use a sua zona de prática como ponte de apoio',
  textoBase: 'Para lidar melhor com pessoas e situações, uma boa referência é trabalhar a partir do seu Atual: você se aproxima do que a situação pede sem forçar o máximo de adaptação, e vai ampliando essa zona aos poucos, com a prática.',
  baixoEsforcoGeral: 'Há pouca diferença entre o seu jeito natural e o que o ambiente atual tem pedido de você. Isso indica que as suas preferências espontâneas estão bem alinhadas com as suas demandas diárias, representando uma tendência a menor esforço de adaptação e maior sustentabilidade de energia.',
  fatores: {
    D: {
      mais: 'No fator Dominância, o ambiente parece pedir mais firmeza, assertividade e prontidão para decisões do que é espontâneo para você. Seu Atual mostra o quanto você já incorporou dessa postura no seu dia a dia. Apoiar-se nele costuma pesar bem menos do que tentar o máximo de uma vez.',
      menos: 'No fator Dominância, o ambiente parece pedir um ritmo mais ponderado e menos imposição direta do que o seu impulso natural sugere. Seu Atual indica que você já aprendeu a suavizar essa intensidade quando necessário. Usar essa modulação conquistada preserva o clima do time sem descaracterizar sua força.',
    },
    I: {
      mais: 'No fator Influência, o ambiente parece solicitar mais contato interpessoal, persuasão e sociabilidade do que o seu estilo natural prefere. Seu Atual indica o quanto você já expandiu sua comunicação. Usar esse aprendizado com moderação evita a sensação de desgaste social.',
      menos: 'No fator Influência, o ambiente parece exigir mais reserva, sobriedade e foco objetivo em tarefas do que sua espontaneidade preferiria. Seu Atual mostra sua capacidade desenvolvida de filtrar a comunicação e manter a objetividade.',
    },
    S: {
      mais: 'No fator Estabilidade, o ambiente parece demandar mais paciência, escuta, previsibilidade e cooperação contínua do que o seu ritmo natural. Seu Atual demonstra o quanto você já aprendeu a manter a calma e apoiar o grupo nos momentos necessários.',
      menos: 'No fator Estabilidade, o ambiente parece requerer mais agilidade, flexibilidade diante de mudanças e dinamismo do que seu ritmo estável prefere. Seu Atual reflete como você já aprendeu a responder às transições sem perder sua segurança.',
    },
    C: {
      mais: 'No fator Conformidade, o ambiente parece solicitar mais rigor, detalhamento analítico e conformidade com processos do que o seu fluxo habitual. Seu Atual mostra o quanto você já assimilou métodos estruturados. Apoiar-se nele confere segurança sem exigir exaustão.',
      menos: 'No fator Conformidade, o ambiente parece pedir mais tolerância à ambiguidade, rapidez nas entregas e menos apego à perfeição técnica. Seu Atual evidencia que você já aprendeu a ponderar quando um resultado bom é suficiente para avançar.',
    },
  },
} as const;

/**
 * Textos para Perfis Equilibrados na Aba Desafios
 */
export const PERFIS_EQUILIBRADOS_DESAFIOS = {
  versatil: {
    titulo: 'Perfil Versátil — Ampla Transição entre Estilos',
    identificacao: 'Seu perfil apresenta pontuações equilibradas em faixa moderada nos quatro estilos DISC, indicando facilidade em acessar diferentes modos de agir conforme o cenário.',
    desafiosPossiveis: [
      'Oscilar com frequência entre estilos, o que pode fazer com que outras pessoas tenham dificuldade em prever a sua reação padrão em determinadas situações.',
      'Enfrentar momentos de indecisão sobre qual abordagem priorizar, correndo o risco de tentar ser "tudo para todos" e sobrecarregar-se.',
      'Gastar energia considerável alternando continuamente de postura comportamental ao longo do dia.',
    ],
    comoCuidar: [
      'Definir com clareza quais são as suas prioridades do momento antes de iniciar cada projeto ou reunião.',
      'Comunicar abertamente à equipe qual estilo ou postura você adotará naquela entrega (por exemplo: "neste projeto serei mais detalhista" ou "aqui serei mais rápido e direto").',
      'Observar com atenção o cansaço decorrente de mudar de papéis com muita frequência e reservar momentos para atuar de forma espontânea.',
    ],
  },
  intenso: {
    titulo: 'Perfil Multifacetado Intenso — Alta Ativação nos Quatro Estilos',
    identificacao: 'Seu perfil apresenta intensidade elevada nos quatro fatores DISC, demonstrando prontidão para acionar força, comunicação, acolhimento e precisão técnica em níveis expressivos.',
    desafiosPossiveis: [
      'Vivenciar tensões internas entre impulsos opostos — por exemplo, a vontade de decidir rápido (D) em conflito com o desejo de aprofundar todos os detalhes analíticos (C), ou a busca por resultados diretos (D) em confronto com a preservação do clima relacional (S).',
      'Sensação de sobrecarga por tentar atender simultaneamente a todas as demandas que você mesmo se impõe com alto grau de exigência.',
      'Dificuldade em escolher um único caminho ou renunciar a facetas do trabalho que você também aprecia realizar.',
    ],
    comoCuidar: [
      'Reconhecer que não é necessário aplicar intensidade máxima em todos os aspectos de uma mesma entrega.',
      'Eleger qual dos fatores deve comandar cada desafio específico, permitindo que os outros três atuem como suporte equilibrado.',
      'Cultivar pausas conscientes para desacelerar as cobranças internas e preservar sua energia e vitalidade.',
    ],
  },
} as const;

/**
 * Nota Fixa para a Aba Perfil
 */
export const NOTA_FIXA_PERFIL = 
  'Seu perfil mostra o seu jeito mais frequente de agir, não todos os comportamentos de que você é capaz. Em momentos de forte emoção ou pressão, qualquer pessoa pode agir de forma diferente do habitual, inclusive com comportamentos de fatores que quase nunca usa. Isso não indica que o seu perfil natural mudou. Veja mais na aba Adaptação.';

/**
 * Frase para Tooltip ou Rodapé dos Gráficos DISC
 */
export const FRASE_GRAFICO_DISC = 
  'Em momentos intensos você pode agir diferente do seu padrão. Isso é flutuação e não muda seu perfil natural.';

/**
 * Lista de termos clínicos proibidos pela Seção 2
 */
export const TERMOS_PROIBIDOS = [
  'defeito',
  'fraqueza',
  'problema',
  'incapaz',
  'doente',
  'transtorno',
  'diagnóstico',
  'diagnostico',
  'patologia',
  'síndrome',
  'sindrome',
] as const;
