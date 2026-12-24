export type DimensionId = 'DEPEND' | 'ANXIETY' | 'CLOSE';

export interface QuestionItem {
  id: number;
  pergunta: string;
  dimensao: DimensionId;
  inverter: boolean;
}

export interface DimensionMeta {
  id: DimensionId;
  title: string;
  subtitle: string;
  shortDesc: string;
  description: string;
  childhoodFocus: string;
  adultBehavior: string;
  color: string;
  accentHex: string;
  benchmark: number; // typical secure population average
}

export interface StyleDiagnosis {
  id: 'seguro' | 'ansioso' | 'evitativo' | 'desorganizado';
  nome: string;
  subtitulo: string;
  resumoClinico: string;
  origemInfancia: string;
  dinamicaAdulto: string;
  gatilhosEmocionais: string[];
  mecanismosDefesa: string[];
  caminhosCrescimento: string[];
  colorBadge: string;
  accentColor: string;
  cartesianZone: string;
}

export const OPCOES_RESPOSTA: Record<number, { label: string; short: string }> = {
  1: { label: 'Discordo totalmente', short: 'Discordo total' },
  2: { label: 'Discordo em parte', short: 'Discordo parcial' },
  3: { label: 'Neutro / Indiferente', short: 'Neutro' },
  4: { label: 'Concordo em parte', short: 'Concordo parcial' },
  5: { label: 'Concordo totalmente', short: 'Concordo total' },
};

export const DIMENSOES_META: Record<DimensionId, DimensionMeta> = {
  DEPEND: {
    id: 'DEPEND',
    title: 'Confiança no Suporte',
    subtitle: 'Disponibilidade do Outro e Raiz Familiar',
    shortDesc: 'Avalia o quanto você sente que pode confiar e contar com as pessoas quando precisa de apoio.',
    description:
      'Mede o nível de confiança na presença e boa vontade das pessoas próximas nos momentos em que você se sente vulnerável.',
    childhoodFocus:
      'Vem da previsibilidade e do cuidado que você recebeu na infância quando sentia medo, dor ou precisava de atenção.',
    adultBehavior:
      'Pontuações altas facilitam pedir ajuda e construir trocas maduras sem constrangimento; pontuações baixas costumam levar a um fechamento para tentar resolver tudo sozinho.',
    color: 'emerald',
    accentHex: '#059669',
    benchmark: 3.8,
  },
  ANXIETY: {
    id: 'ANXIETY',
    title: 'Ansiedade de Abandono',
    subtitle: 'Medo de Rejeição e Insegurança Infantil',
    shortDesc: 'Mede o estado de alerta, o receio de ser deixado de lado ou a dúvida sobre ser amado na mesma medida.',
    description:
      'Mostra o quanto o medo de perder o vínculo permanece ativo, gerando busca constante por garantias e grande sensibilidade a qualquer sinal de frieza.',
    childhoodFocus:
      'Comum em histórias com cuidadores imprevisíveis, que ora demonstravam afeto e ora se mostravam distantes ou ausentes.',
    adultBehavior:
      'Aparece em forma de ciúmes, necessidade frequente de confirmação, angústia diante do silêncio do outro e tendência a ceder demais para não perder a relação.',
    color: 'amber',
    accentHex: '#d97706',
    benchmark: 2.1,
  },
  CLOSE: {
    id: 'CLOSE',
    title: 'Conforto com Intimidade',
    subtitle: 'Vulnerabilidade e Proximidade Afetiva',
    shortDesc: 'Avalia o quanto você se sente à vontade para se aproximar de verdade e dividir sentimentos.',
    description:
      'Mede a tranquilidade para viver vínculos profundos, falar sobre fragilidades e compartilhar a vida sem sentir medo de perder a própria liberdade.',
    childhoodFocus:
      'Construído em ambientes onde chorar, expressar afeto e mostrar fragilidade eram acolhidos com respeito.',
    adultBehavior:
      'Pontuações altas permitem proximidade profunda sem perder a própria identidade; pontuações baixas fazem a pessoa recuar quando o relacionamento fica sério demais.',
    color: 'indigo',
    accentHex: '#4f46e5',
    benchmark: 3.9,
  },
};

export const TESTE_AVANCADO_DATA: QuestionItem[] = [
  // ---- DIMENSÃO: DEPEND (Confiança no Suporte e Raiz Familiar) ----
  { id: 1, pergunta: "Eu sinto que posso recorrer aos outros e figuras de cuidado quando preciso de ajuda.", dimensao: "DEPEND", inverter: false },
  { id: 2, pergunta: "Para mim, é difícil confiar plenamente nas pessoas ou depender delas.", dimensao: "DEPEND", inverter: true },
  { id: 3, pergunta: "Frequentemente eu sinto que as pessoas não estão lá quando mais preciso delas.", dimensao: "DEPEND", inverter: true },
  { id: 4, pergunta: "Eu me sinto confortável dependendo de outras pessoas emocionalmente.", dimensao: "DEPEND", inverter: false },
  { id: 5, pergunta: "Eu tenho certeza de que os outros estarão disponíveis quando eu pedir apoio.", dimensao: "DEPEND", inverter: false },
  { id: 6, pergunta: "Sinto que é um risco muito grande colocar minhas necessidades nas mãos de terceiros.", dimensao: "DEPEND", inverter: true },
  { id: 7, pergunta: "Na minha infância, meus pais me passavam a clara segurança de que me protegeriam de qualquer perigo.", dimensao: "DEPEND", inverter: false },
  { id: 8, pergunta: "Muitas vezes senti que precisava me virar sozinho desde muito cedo porque não dava para contar com os adultos.", dimensao: "DEPEND", inverter: true },
  { id: 9, pergunta: "Eu acredito que a maioria das pessoas é essencialmente boa e confiável.", dimensao: "DEPEND", inverter: false },
  { id: 10, pergunta: "As promessas que as pessoas me fazem geralmente me deixam desconfiado.", dimensao: "DEPEND", inverter: true },
  { id: 11, pergunta: "Sinto que construir uma dinâmica onde um depende do outro é algo saudável e natural.", dimensao: "DEPEND", inverter: false },
  { id: 12, pergunta: "Raramente peço ajuda, mesmo quando estou sobrecarregado ou passando por momentos difíceis.", dimensao: "DEPEND", inverter: true },

  // ---- DIMENSÃO: ANXIETY (Medo de Abandono, Rejeição e Insegurança Infantil) ----
  { id: 13, pergunta: "Eu costumo me preocupar com a possibilidade de as pessoas me abandonarem.", dimensao: "ANXIETY", inverter: false },
  { id: 14, pergunta: "Eu tenho um medo frequente de que meu parceiro ou amigos não me amem de verdade.", dimensao: "ANXIETY", inverter: false },
  { id: 15, pergunta: "Eu sinto que preciso de constantes garantias e provas de que as pessoas gostam de mim.", dimensao: "ANXIETY", inverter: false },
  { id: 16, pergunta: "Quando alguém se afasta um pouco, eu entro em pânico ou fico extremamente frustrado.", dimensao: "ANXIETY", inverter: false },
  { id: 17, pergunta: "Minha maior ferida emocional é o medo de ser rejeitado ou deixado para trás.", dimensao: "ANXIETY", inverter: false },
  { id: 18, pergunta: "Eu exijo muita proximidade das pessoas, o que às vezes acaba afastando-as.", dimensao: "ANXIETY", inverter: false },
  { id: 19, pergunta: "Lembro-me de sentir muita ansiedade ou medo de ser esquecido/deixado pelos meus pais quando criança.", dimensao: "ANXIETY", inverter: false },
  { id: 20, pergunta: "Se alguém demora a me responder, imediatamente penso que fiz algo errado ou que a pessoa perdeu o interesse.", dimensao: "ANXIETY", inverter: false },
  { id: 21, pergunta: "Eu me sinto altamente hipersensível a qualquer sinal de frieza ou distanciamento.", dimensao: "ANXIETY", inverter: false },
  { id: 22, pergunta: "Mesmo quando as coisas estão bem, fico esperando o momento em que tudo vai desmoronar.", dimensao: "ANXIETY", inverter: false },
  { id: 23, pergunta: "Frequentemente tolero situações ruins ou desrespeito apenas pelo medo de ficar sozinho.", dimensao: "ANXIETY", inverter: false },
  { id: 24, pergunta: "Eu sinto que amo ou me importo com as pessoas muito mais do que elas se importam comigo.", dimensao: "ANXIETY", inverter: false },

  // ---- DIMENSÃO: CLOSE (Conforto com Intimidade e Expressão de Sentimentos) ----
  { id: 25, pergunta: "Eu tenho facilidade em me aproximar intimamente e expressar meus sentimentos reais.", dimensao: "CLOSE", inverter: false },
  { id: 26, pergunta: "Eu me sinto desconfortável quando alguém tenta criar um vínculo emocional muito profundo comigo.", dimensao: "CLOSE", inverter: true },
  { id: 27, pergunta: "Eu prefiro manter uma distância segura das pessoas para não correr o risco de me machucar.", dimensao: "CLOSE", inverter: true },
  { id: 28, pergunta: "Eu não me importo em me abrir e compartilhar minhas vulnerabilidades e segredos.", dimensao: "CLOSE", inverter: false },
  { id: 29, pergunta: "Fico nervoso ou sufocado quando percebo que alguém está ficando muito dependente de mim.", dimensao: "CLOSE", inverter: true },
  { id: 30, pergunta: "A ideia de entrega ou fusão emocional completa com outra pessoa me assusta bastante.", dimensao: "CLOSE", inverter: true },
  { id: 31, pergunta: "Na minha casa, falar sobre sentimentos, chorar ou demonstrar fraqueza era algo bem-vindo e acolhido.", dimensao: "CLOSE", inverter: false },
  { id: 32, pergunta: "Quando as pessoas começam a ficar muito íntimas de mim, eu sinto uma necessidade inconsciente de me afastar.", dimensao: "CLOSE", inverter: true },
  { id: 33, pergunta: "Eu me sinto completamente confortável demonstrando afeto físico e verbal em público ou no privado.", dimensao: "CLOSE", inverter: false },
  { id: 34, pergunta: "Eu sinto que fecho uma 'muralha emocional' sempre que alguém atinge um ponto muito profundo da minha vida.", dimensao: "CLOSE", inverter: true },
  { id: 35, pergunta: "Detesto a sensação de me sentir vulnerável diante de qualquer pessoa.", dimensao: "CLOSE", inverter: true },
  { id: 36, pergunta: "Eu consigo equilibrar perfeitamente minha individualidade enquanto estou profundamente conectado a alguém.", dimensao: "CLOSE", inverter: false }
];

export const ESTILOS_APEGO: Record<StyleDiagnosis['id'], StyleDiagnosis> = {
  seguro: {
    id: 'seguro',
    nome: 'Estilo Seguro / Autônomo',
    subtitulo: 'Segurança Adquirida e Conexão Equilibrada',
    resumoClinico:
      'Suas referências iniciais funcionaram como uma base segura e previsível. Os resultados indicam boa capacidade de adaptação emocional, permitindo que você confie, receba apoio e viva a intimidade sem medo de perder sua autonomia nem pânico de rejeição.',
    origemInfancia:
      'Ambiente marcado por cuidado consistente. Quem cuidou de você costumava perceber e acolher sua tristeza ou medo sem desespero nem frieza, ensinando aos poucos que é possível se acalmar e se sentir seguro.',
    dinamicaAdulto:
      'Facilidade para colocar limites claros, dizer o que precisa de forma direta sem jogos emocionais, lidar bem com discordâncias e manter proximidade sem medo de invasão ou abandono.',
    gatilhosEmocionais: [
      'Injustiça repetida ou quebra deliberada de combinados importantes',
      'Falta prolongada de troca e reciprocidade nas relações',
    ],
    mecanismosDefesa: [
      'Conversa franca e busca direta por entendimento e reparação',
      'Manutenção do próprio valor pessoal mesmo diante de uma frustração ou recusa',
    ],
    caminhosCrescimento: [
      'Praticar paciência ao conviver com pessoas de estilos mais ansiosos ou distantes',
      'Ouvir com empatia nos momentos de conflito sem carregar toda a responsabilidade pelo humor do outro',
      'Preservar momentos de autocuidado em fases de maior exigência nas relações',
    ],
    colorBadge: 'emerald',
    accentColor: '#059669',
    cartesianZone: 'Quadrante Inferior Esquerdo (Baixa Ansiedade · Baixa Evasão)',
  },
  ansioso: {
    id: 'ansioso',
    nome: 'Estilo Ansioso / Ambivalente',
    subtitulo: 'Alerta Constante nos Vínculos e Medo de Abandono',
    resumoClinico:
      'Suas respostas apontam uma história em que o cuidado recebido variava muito entre proximidade e distância. Sem saber quando teria acolhimento, sua mente aprendeu a observar cada sinal do outro em busca de segurança, mantendo vivo o medo de rejeição ou abandono.',
    origemInfancia:
      'Cuidadores afetuosos em certos momentos, mas distantes, ansiosos ou indisponíveis em outros. Essa instabilidade fez com que seu sistema emocional aprendesse a insistir mais forte para garantir atenção e cuidado.',
    dinamicaAdulto:
      'Tendência a ficar em alerta constante nas relações: checar horários de mensagens, pedir confirmações frequentes de afeto, misturar os próprios limites com os do outro e sentir forte angústia quando a outra pessoa precisa de espaço.',
    gatilhosEmocionais: [
      'Demora para responder mensagens ou mudanças sutis no tom de voz',
      'Momentos em que a outra pessoa pede um tempo ou espaço individual',
      'Sensação de que o outro está distraído, distante ou menos interessado',
    ],
    mecanismosDefesa: [
      'Reações de protesto (insistir em ligações, cobrar com intensidade ou se fechar para testar o outro)',
      'Ceder e deixar as próprias vontades de lado para evitar o risco de ser deixado',
      'Ficar remoendo cenários negativos sobre o futuro da relação',
    ],
    caminhosCrescimento: [
      'Fazer uma pausa antes de reagir quando bater o medo de rejeição',
      'Fortalecer sua própria rotina com amigos, interesses e projetos pessoais',
      'Acalmar o corpo com respiração lenta e profunda quando surgir a onda de ansiedade',
      'Trocar cobranças indiretas por pedidos claros e tranquilos de acolhimento',
    ],
    colorBadge: 'amber',
    accentColor: '#d97706',
    cartesianZone: 'Quadrante Superior Esquerdo (Alta Ansiedade · Baixa Evasão)',
  },
  evitativo: {
    id: 'evitativo',
    nome: 'Estilo Evitativo / Desconectado',
    subtitulo: 'Distanciamento Protetor e Autossuficiência Rígida',
    resumoClinico:
      'Sua história provavelmente exigiu que você aprendesse a se virar sozinho cedo demais, como se chorar ou pedir colo fosse malvisto ou ignorado. Hoje, os resultados mostram uma tendência a guardar os sentimentos para si e preferir a distância como forma de proteção.',
    origemInfancia:
      'Cuidadores mais frios, rígidos ou focados apenas em resultados e obrigações. Para evitar novas decepções, a criança aprende a desligar o pedido de afeto e conclui que só pode depender de si mesma.',
    dinamicaAdulto:
      'Tendência a erguer barreiras quando alguém se aproxima demais. Cobranças afetivas costumam gerar sensação de sufocamento, irritação ou vontade de fugir, levando a pessoa a se refugiar no trabalho ou em rotinas solitárias.',
    gatilhosEmocionais: [
      'Pedidos intensos de proximidade emocional ou conversas longas sobre a relação',
      'Expectativa de que você demonstre fragilidade ou chore diante de alguém',
      'Sensação de estar sendo controlado, cobrado ou perdendo sua privacidade',
    ],
    mecanismosDefesa: [
      'Afastamento físico ou silêncio prolongado para encerrar a conversa',
      'Racionalizar tudo em excesso e diminuir a importância dos sentimentos do outro',
      'Focar em pequenos defeitos de quem está por perto para justificar o distanciamento',
    ],
    caminhosCrescimento: [
      'Reconhecer que precisar de companhia e apoio é natural do ser humano, não sinal de fraqueza',
      'Compartilhar pequenos sentimentos reais no dia a dia com alguém de confiança',
      'Avisar quando precisar de um tempo sozinho em vez de sumir sem explicação',
      'Diferenciar intimidade saudável de perda de liberdade',
    ],
    colorBadge: 'slate',
    accentColor: '#475569',
    cartesianZone: 'Quadrante Inferior Direito (Baixa Ansiedade · Alta Evasão)',
  },
  desorganizado: {
    id: 'desorganizado',
    nome: 'Estilo Desorganizado / Medroso',
    subtitulo: 'Conflito entre Desejo de Proximidade e Medo de Ferida',
    resumoClinico:
      'Seus resultados mostram um conflito forte: ao mesmo tempo em que há grande vontade e ansiedade por conexão, também existe uma trava profunda contra a intimidade. Em muitos casos, isso nasce quando as figuras de proteção também eram fonte de medo ou instabilidade, gerando o dilema: quero estar perto, mas temo me machucar quando me aproximo.',
    origemInfancia:
      'Ambientes marcados por tensão, imprevisibilidade, brigas intensas ou cuidadores que assustavam em vez de acolher. A criança aprende que quem deveria proteger também pode ferir, criando reações divididas entre buscar ajuda e fugir.',
    dinamicaAdulto:
      'Oscilação entre aproximação intensa e afastamento repentino. A pessoa pode se envolver profundamente no começo, mas sentir medo súbito de traição ou controle quando a relação fica estável, acabando por afastar o outro.',
    gatilhosEmocionais: [
      'Aprofundamento rápido da relação ou aumento de compromisso',
      'Sensação de depender emocionalmente de alguém e ficar sem defesa',
      'Discussões que lembram situações antigas de abandono ou desrespeito',
    ],
    mecanismosDefesa: [
      'Afastar-se ou provocar rupturas antes de se machucar em relações promissoras',
      'Alternar momentos de ciúme intenso com frieza repentina',
      'Desligar-se emocionalmente e ficar na defensiva diante de qualquer tensão',
    ],
    caminhosCrescimento: [
      'Buscar apoio psicoterapêutico cuidadoso para elaborar marcas emocionais antigas',
      'Perceber o impulso de se aproximar e fugir antes de agir no automático',
      'Construir relações em ritmo gradual com pessoas previsíveis e respeitosas',
      'Tratar com acolhimento a parte sua que aprendeu a temer justamente o que mais desejava',
    ],
    colorBadge: 'rose',
    accentColor: '#e11d48',
    cartesianZone: 'Quadrante Superior Direito (Alta Ansiedade · Alta Evasão)',
  },
};

export interface DiagnosticResult {
  medias: Record<DimensionId, number>;
  pontosPorDimensao: Record<DimensionId, number[]>;
  scoresFormatados: Record<DimensionId, string>;
  estilo: StyleDiagnosis;
  // Coordenadas cartesianas no modelo de 2 eixos
  coordenadas: {
    ansiedadeY: number;
    evasaoX: number;
  };
  totalRespondidas: number;
  percentualConclusao: number;
}

export function calcularDiagnostico(respostas: Record<number, number>): DiagnosticResult {
  const pontosPorDimensao: Record<DimensionId, number[]> = {
    DEPEND: [],
    ANXIETY: [],
    CLOSE: [],
  };

  TESTE_AVANCADO_DATA.forEach((item) => {
    const notaBruta = respostas[item.id];
    if (typeof notaBruta === 'number' && notaBruta >= 1 && notaBruta <= 5) {
      // Lógica de Correção de Itens Invertidos (escala 1–5)
      const notaFinal = item.inverter ? 6 - notaBruta : notaBruta;
      pontosPorDimensao[item.dimensao].push(notaFinal);
    }
  });

  const mediaOuNeutro = (arr: number[]) =>
    arr.length > 0 ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2)) : 3;

  const medias: Record<DimensionId, number> = {
    DEPEND: mediaOuNeutro(pontosPorDimensao.DEPEND),
    ANXIETY: mediaOuNeutro(pontosPorDimensao.ANXIETY),
    CLOSE: mediaOuNeutro(pontosPorDimensao.CLOSE),
  };

  const scoresFormatados = {
    DEPEND: medias.DEPEND.toFixed(2),
    ANXIETY: medias.ANXIETY.toFixed(2),
    CLOSE: medias.CLOSE.toFixed(2),
  };

  // Cálculo da dimensão de evasão para o modelo cartesiano (1.0 a 5.0)
  const proximidadeMedia = (medias.CLOSE + medias.DEPEND) / 2;
  const evasaoX = Math.max(1.0, Math.min(5.0, Number((6 - proximidadeMedia).toFixed(2))));
  const ansiedadeY = medias.ANXIETY;

  // Classificação pelos 4 quadrantes de Bartholomew & Horowitz (1991) alinhada à matriz cartesiana (ponto médio 3.0).
  // Apenas perfis com Ansiedade E Evasão efetivamente elevadas (> 3.0) são classificados como Desorganizado.
  let estiloId: StyleDiagnosis['id'];
  if (ansiedadeY > 3.0 && evasaoX > 3.0) {
    estiloId = 'desorganizado';
  } else if (ansiedadeY > 3.0 && evasaoX <= 3.0) {
    estiloId = 'ansioso';
  } else if (ansiedadeY <= 3.0 && evasaoX > 3.0) {
    estiloId = 'evitativo';
  } else {
    estiloId = 'seguro';
  }

  const totalRespondidas = Object.keys(respostas).length;
  const percentualConclusao = Math.round((totalRespondidas / TESTE_AVANCADO_DATA.length) * 100);

  return {
    medias,
    pontosPorDimensao,
    scoresFormatados,
    estilo: ESTILOS_APEGO[estiloId],
    coordenadas: {
      ansiedadeY,
      evasaoX,
    },
    totalRespondidas,
    percentualConclusao,
  };
}

// Perfis de exemplo para demonstração e testes rápidos
export const PRESETS_TESTE: Record<string, { label: string; desc: string; answers: Record<number, number> }> = {
  seguro: {
    label: 'Exemplo: Apego Seguro',
    desc: 'Alta confiança no suporte, facilidade para intimidade e baixa ansiedade de abandono.',
    answers: {
      1: 5, 2: 1, 3: 1, 4: 5, 5: 5, 6: 1, 7: 5, 8: 1, 9: 5, 10: 1, 11: 5, 12: 1,
      13: 1, 14: 1, 15: 2, 16: 1, 17: 2, 18: 1, 19: 1, 20: 1, 21: 2, 22: 1, 23: 1, 24: 1,
      25: 5, 26: 1, 27: 1, 28: 5, 29: 1, 30: 1, 31: 5, 32: 1, 33: 5, 34: 1, 35: 1, 36: 5,
    },
  },
  ansioso: {
    label: 'Exemplo: Apego Ansioso',
    desc: 'Hipervigilância, medo persistente de perda e desejo frequente de validação e proximidade.',
    answers: {
      1: 5, 2: 2, 3: 2, 4: 4, 5: 4, 6: 2, 7: 4, 8: 2, 9: 4, 10: 2, 11: 4, 12: 2,
      13: 5, 14: 5, 15: 5, 16: 5, 17: 5, 18: 4, 19: 4, 20: 5, 21: 5, 22: 4, 23: 5, 24: 5,
      25: 5, 26: 2, 27: 2, 28: 4, 29: 2, 30: 2, 31: 4, 32: 2, 33: 4, 34: 2, 35: 2, 36: 4,
    },
  },
  evitativo: {
    label: 'Exemplo: Apego Evitativo',
    desc: 'Autossuficiência forçada, bloqueio a pedidos de ajuda e aversão à vulnerabilidade.',
    answers: {
      1: 1, 2: 5, 3: 5, 4: 1, 5: 1, 6: 5, 7: 1, 8: 5, 9: 2, 10: 5, 11: 1, 12: 5,
      13: 2, 14: 1, 15: 1, 16: 2, 17: 2, 18: 1, 19: 2, 20: 1, 21: 1, 22: 2, 23: 1, 24: 2,
      25: 1, 26: 5, 27: 5, 28: 1, 29: 5, 30: 5, 31: 1, 32: 5, 33: 1, 34: 5, 35: 5, 36: 1,
    },
  },
  desorganizado: {
    label: 'Exemplo: Apego Desorganizado',
    desc: 'Conflito simultâneo de carência de afeto cruzada com fobia aguda de intimidade.',
    answers: {
      1: 2, 2: 4, 3: 4, 4: 2, 5: 2, 6: 4, 7: 2, 8: 4, 9: 2, 10: 4, 11: 2, 12: 4,
      13: 4, 14: 4, 15: 4, 16: 4, 17: 5, 18: 4, 19: 4, 20: 4, 21: 4, 22: 4, 23: 4, 24: 4,
      25: 2, 26: 4, 27: 4, 28: 2, 29: 4, 30: 4, 31: 2, 32: 4, 33: 2, 34: 4, 35: 4, 36: 2,
    },
  },
};
