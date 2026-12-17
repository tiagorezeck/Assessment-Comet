import {
  EnneagramCentre,
  EnneagramResult,
  EnneagramTypeNumber,
} from './eneagramaData';

export type HornevianGroupId = 'assertive' | 'compliant' | 'withdrawn';
export type HarmonicGroupId = 'positive' | 'competent' | 'reactive';

export interface EnneagramClassicalTypeMeta {
  type: EnneagramTypeNumber;
  passion: string;
  passionExplanation: string;
  virtue: string;
  virtueExplanation: string;
  fixation: string;
  holyIdea: string;
  hornevianGroup: HornevianGroupId;
  harmonicGroup: HarmonicGroupId;
  healthyState: string;
  averageState: string;
  unhealthyState: string;
}

export interface EnneagramWingDetail {
  wingCode: string;
  coreType: EnneagramTypeNumber;
  wingType: EnneagramTypeNumber;
  title: string;
  summary: string;
  strengths: string;
  watchout: string;
}

export interface TriadGroupMeta<T extends string> {
  id: T;
  name: string;
  types: [EnneagramTypeNumber, EnneagramTypeNumber, EnneagramTypeNumber];
  axisLabel: string;
  color: string;
  summary: string;
}

export const ENNEAGRAM_CLASSICAL_META: Record<EnneagramTypeNumber, EnneagramClassicalTypeMeta> = {
  1: {
    type: 1,
    passion: 'Ira / Ressentimento',
    passionExplanation:
      'Tensão interna constante contra o que parece errado, injusto ou imperfeito, muitas vezes reprimida como autocrítica rígida.',
    virtue: 'Serenidade',
    virtueExplanation:
      'Aceitação lúcida da realidade como ela é no momento, agindo para melhorar sem rancor ou exigência implacável.',
    fixation: 'Ressentimento & Julgamento',
    holyIdea: 'Perfeição Objetiva (Aceitação da Ordem Natural)',
    hornevianGroup: 'compliant',
    harmonicGroup: 'competent',
    healthyState:
      'Íntegro, sábio, discernidor e compassivo; inspira padrões elevados com serenidade e exemplo.',
    averageState:
      'Focado em regras, método e correção de falhas; pode soar impaciente ou excessivamente crítico.',
    unhealthyState:
      'Rígido, moralista e intolerante a erros próprios ou alheios; aprisionado na culpa e no ressentimento.',
  },
  2: {
    type: 2,
    passion: 'Orgulho',
    passionExplanation:
      'Crença sutil de que os outros precisam do seu cuidado mais do que você precisa de apoio, escondendo carências próprias.',
    virtue: 'Humildade',
    virtueExplanation:
      'Reconhecer os próprios limites e necessidades afetivas com honestidade, oferecendo ajuda livre de expectativa de retorno.',
    fixation: 'Adulação & Busca de Afeição',
    holyIdea: 'Liberdade & Vontade Genuína',
    hornevianGroup: 'compliant',
    harmonicGroup: 'positive',
    healthyState:
      'Generoso, empático e verdadeiramente altruísta; acolhe pessoas com calor humano e respeito a limites.',
    averageState:
      'Prestativo e atento ao outro, mas com tendência a se anular e esperar reconhecimento afetivo implícito.',
    unhealthyState:
      'Possessivo ou manipulador através da ajuda, ressentindo-se quando sente que seu esforço não foi valorizado.',
  },
  3: {
    type: 3,
    passion: 'Vaidade / Engano',
    passionExplanation:
      'Identificar o próprio valor exclusivamente com desempenho, imagem e aplauso externo, desconectando-se dos sentimentos reais.',
    virtue: 'Veracidade / Autenticidade',
    virtueExplanation:
      'Mostrar quem realmente é, com forças e vulnerabilidades, agindo por propósito verdadeiro e não apenas pela aparência de sucesso.',
    fixation: 'Vaidade & Desempenho Contínuo',
    holyIdea: 'Esperança & Lei Universal (Valor Intrínseco)',
    hornevianGroup: 'assertive',
    harmonicGroup: 'competent',
    healthyState:
      'Autêntico, inspirador e realizador; conquista metas com integridade e celebra o crescimento coletivo.',
    averageState:
      'Eficiente, pragmático e atento à imagem; corre o risco de confundir produtividade com identidade pessoal.',
    unhealthyState:
      'Obsessivo por status e comparação; oculta falhas ou adapta a verdade para preservar prestígio.',
  },
  4: {
    type: 4,
    passion: 'Inveja Emocional',
    passionExplanation:
      'Sensação persistente de que falta algo essencial em si que os outros parecem possuir, gerando melancolia e comparação.',
    virtue: 'Equanimidade',
    virtueExplanation:
      'Permanecer centrado diante das oscilações emocionais, valorizando a riqueza do presente sem idealizar o que falta.',
    fixation: 'Melancolia & Autoabsorção',
    holyIdea: 'Origem & Profundidade Essencial',
    hornevianGroup: 'withdrawn',
    harmonicGroup: 'reactive',
    healthyState:
      'Profundamente criativo, sensível e empático; transforma experiências humanas complexas em expressão autêntica.',
    averageState:
      'Introspectivo e esteticamente refinado, alternando inspiração elevada com autocrítica e distanciamento.',
    unhealthyState:
      'Preso à vitimização, comparação dolorosa e paralisia diante da realidade cotidiana.',
  },
  5: {
    type: 5,
    passion: 'Avareza (Retenção de Energia)',
    passionExplanation:
      'Receio de que suas reservas de tempo, energia e conhecimento se esgotem se interagir demais com demandas externas.',
    virtue: 'Desapego Generoso',
    virtueExplanation:
      'Confiar que participar da vida e compartilhar conhecimento amplia recursos em vez de esvaziá-los.',
    fixation: 'Mesquinhez & Isolamento Mental',
    holyIdea: 'Onisciência & Transparência do Saber',
    hornevianGroup: 'withdrawn',
    harmonicGroup: 'competent',
    healthyState:
      'Visionário, lúcido e inventivo; une profundidade analítica rara com disponibilidade serena para colaborar.',
    averageState:
      'Observador, autônomo e especialista; tende a adiar a ação enquanto coleta ainda mais informações.',
    unhealthyState:
      'Excessivamente isolado, cético e desconectado do corpo e das relações afetivas imediatas.',
  },
  6: {
    type: 6,
    passion: 'Medo / Ansiedade Antecipatória',
    passionExplanation:
      'Vigilância constante contra ameaças e imprevisibilidades, buscando certeza externa antes de confiar na própria decisão.',
    virtue: 'Coragem',
    virtueExplanation:
      'Avançar com lucidez mesmo na presença da dúvida, sustentado pela confiança interna e pelo compromisso ético.',
    fixation: 'Covardia / Dúvida Hipervigilante',
    holyIdea: 'Fé & Confiança Fundamentada',
    hornevianGroup: 'compliant',
    harmonicGroup: 'reactive',
    healthyState:
      'Leal, estratégico, confiável e corajoso; protege pessoas e projetos com visão preventiva lúcida.',
    averageState:
      'Diligente e atento a riscos; alterna necessidade de validação e questionamento defensivo de autoridades.',
    unhealthyState:
      'Dominado por catastrofismo, suspeita crônica ou reatividade impulsiva contra ameaças percebidas.',
  },
  7: {
    type: 7,
    passion: 'Gula (Sede de Estímulos)',
    passionExplanation:
      'Busca incessante por novidades, planos e experiências agradáveis para evitar o contato com dor, tédio ou limites.',
    virtue: 'Sobriedade',
    virtueExplanation:
      'Estar plenamente satisfeito e presente no momento atual, aprofundando experiências em vez de pular para a próxima.',
    fixation: 'Planejamento Excessivo & Dispersão',
    holyIdea: 'Plano / Trabalho na Realidade Presente',
    hornevianGroup: 'assertive',
    harmonicGroup: 'positive',
    healthyState:
      'Visionário, grato, ágil e realizador; canaliza entusiasmo em projetos concretos com alegria genuína.',
    averageState:
      'Versátil, otimista e criativo, mas com tendência a acumular compromissos e evitar conversas difíceis.',
    unhealthyState:
      'Impulsivo, disperso e escapista; abandona responsabilidades quando exigem constância ou desconforto.',
  },
  8: {
    type: 8,
    passion: 'Luxúria (Excesso de Intensidade)',
    passionExplanation:
      'Impulso de afirmar força, controle e impacto máximo sobre o ambiente para jamais ser subjugado ou vulnerável.',
    virtue: 'Inocência (Força sem Armadura)',
    virtueExplanation:
      'Exercer poder e proteção com transparência e coração aberto, sem precisar impor domínio defensivo.',
    fixation: 'Vingança & Confronto Direto',
    holyIdea: 'Verdade Objetiva & Justiça Viva',
    hornevianGroup: 'assertive',
    harmonicGroup: 'reactive',
    healthyState:
      'Magnânimo, protetor e decisivo; usa sua força para abrir caminhos e empoderar os demais.',
    averageState:
      'Direto, pragmático e comandante; tende a centralizar decisões e soar impositivo sob pressão.',
    unhealthyState:
      'Combativos, controladores e insensíveis às nuances emocionais alheias quando ameaçados.',
  },
  9: {
    type: 9,
    passion: 'Preguiça Psicológica (Auto-esquecimento)',
    passionExplanation:
      'Adormecer as próprias prioridades, desejos e raiva legítima para manter paz superficial e evitar conflitos.',
    virtue: 'Ação Certa',
    virtueExplanation:
      'Engajar-se ativamente com a própria vida e propósito, ocupando o próprio espaço com firmeza tranquila.',
    fixation: 'Indolência & Inércia de Prioridades',
    holyIdea: 'Amor Incondicional & Unidade Real',
    hornevianGroup: 'withdrawn',
    harmonicGroup: 'positive',
    healthyState:
      'Pacificador genuíno, estável e integrador; ouve todos os lados e age com presença firme.',
    averageState:
      'Diplomático e acolhedor, mas propenso a procrastinar decisões difíceis e ceder para evitar atritos.',
    unhealthyState:
      'Apático, desconectado de si mesmo e teimosamente passivo-agressivo diante de cobranças.',
  },
};

export const ENNEAGRAM_WING_DETAILS: Record<string, EnneagramWingDetail> = {
  '1w9': {
    wingCode: '1w9',
    coreType: 1,
    wingType: 9,
    title: 'O Idealista Sereno',
    summary:
      'Une a integridade e o rigor ético do Tipo 1 à calma diplomática do Tipo 9. Tende a corrigir processos de maneira discreta, analítica e menos confrontadora.',
    strengths: 'Postura equilibrada, olhar estratégico imparcial e consistência paciente em padrões de qualidade.',
    watchout: 'Risco de contenção excessiva, distanciamento silencioso ou procrastinação quando o ideal parece distante.',
  },
  '1w2': {
    wingCode: '1w2',
    coreType: 1,
    wingType: 2,
    title: 'O Defensor Ativo',
    summary:
      'Combina os princípios e a busca por melhoria do Tipo 1 com o calor interpessoal e senso de serviço do Tipo 2. Foca em melhorar a realidade das pessoas diretamente.',
    strengths: 'Engajamento prático, empatia ética e disposição para educar, orientar e defender causas justas.',
    watchout: 'Tende a cobrar alto de si e dos outros ao sentir que sua dedicação correta não recebeu o mesmo zelo.',
  },
  '2w1': {
    wingCode: '2w1',
    coreType: 2,
    wingType: 1,
    title: 'O Servidor Consciencioso',
    summary:
      'Integra o cuidado humano do Tipo 2 com o senso de dever, ética e organização do Tipo 1. Ajuda de modo estruturado, confiável e guiado por princípios.',
    strengths: 'Apoio responsável, clareza moral nas relações e cuidado consistente nos bastidores.',
    watchout: 'Autocrítica severa quando sente que falhou em atender às expectativas alheias ou às próprias normas.',
  },
  '2w3': {
    wingCode: '2w3',
    coreType: 2,
    wingType: 3,
    title: 'O Anfitrião Carismático',
    summary:
      'Une a empatia calorosa do Tipo 2 ao magnetismo e dinamismo orientado a metas do Tipo 3. Conecta pessoas e impulsiona projetos com alto poder de articulação.',
    strengths: 'Carisma natural, inteligência social expressiva e habilidade para mobilizar equipes e redes.',
    watchout: 'Misturar autoestima com aceitação social e sucesso visível, ocultando desgaste pessoal.',
  },
  '3w2': {
    wingCode: '3w2',
    coreType: 3,
    wingType: 2,
    title: 'O Realizador Carismático',
    summary:
      'Combina o foco em resultados do Tipo 3 com a sensibilidade relacional do Tipo 2. Alcança metas engajando pessoas, cultivando aliados e transmitindo confiança.',
    strengths: 'Liderança persuasiva, comunicação envolvente e agilidade para alinhar entregas a interesses humanos.',
    watchout: 'Moldar demais a própria imagem para agradar audiências diferentes em detrimento da autenticidade.',
  },
  '3w4': {
    wingCode: '3w4',
    coreType: 3,
    wingType: 4,
    title: 'O Profissional Refinado',
    summary:
      'Associa a ambição realizadora do Tipo 3 à profundidade estética e singularidade do Tipo 4. Busca excelência diferenciada, autoria e sofisticação no que entrega.',
    strengths: 'Alto padrão criativo, foco disciplinado e capacidade de imprimir assinatura própria ao trabalho.',
    watchout: 'Tensão interna entre entregar rápido para vencer e aprofundar-se buscando significado singular.',
  },
  '4w3': {
    wingCode: '4w3',
    coreType: 4,
    wingType: 3,
    title: 'O Criador Expressivo',
    summary:
      'Equilibra a sensibilidade profunda do Tipo 4 com a ambição e consciência de palco do Tipo 3. Transforma vivências subjetivas em obras e entregas comunicáveis.',
    strengths: 'Originalidade com senso prático de apresentação, expressividade marcante e visão estética.',
    watchout: 'Oscilação entre busca por reconhecimento externo e sensibilidade intensa diante de críticas.',
  },
  '4w5': {
    wingCode: '4w5',
    coreType: 4,
    wingType: 5,
    title: 'O Pensador Profundo',
    summary:
      'Une a profundidade emocional do Tipo 4 à curiosidade analítica e reserva do Tipo 5. Explora ideias originais longe do convencional, com forte vida interior.',
    strengths: 'Pensamento independente, profundidade conceitual, sensibilidade aguda e autenticidade intelectual.',
    watchout: 'Tendência ao recolhimento prolongado, excesso de análise introspectiva e distanciamento prático.',
  },
  '5w4': {
    wingCode: '5w4',
    coreType: 5,
    wingType: 4,
    title: 'O Iconoclasta Conceitual',
    summary:
      'Integra o rigor analítico do Tipo 5 com a imaginação intuitiva e estética do Tipo 4. Sintetiza sistemas complexos com olhar criativo e altamente original.',
    strengths: 'Capacidade de criar teorias, soluções inovadoras e conexões não óbvias entre conceitos.',
    watchout: 'Isolamento em mundos mentais abstratos e impaciência com rotinas puramente burocráticas.',
  },
  '5w6': {
    wingCode: '5w6',
    coreType: 5,
    wingType: 6,
    title: 'O Estrategista Técnico',
    summary:
      'Combina a sede de domínio intelectual do Tipo 5 com o rigor preventivo e sistemático do Tipo 6. Investiga dados, testa hipóteses e constrói soluções altamente confiáveis.',
    strengths: 'Precisão lógica, gestão de riscos fundamentada em evidências e pensamento estruturado.',
    watchout: 'Cautela excessiva antes de agir e tendência a questionar ou adiar decisões por falta de dados.',
  },
  '6w5': {
    wingCode: '6w5',
    coreType: 6,
    wingType: 5,
    title: 'O Guardião Analítico',
    summary:
      'Une a vigilância estratégica do Tipo 6 com a autonomia intelectual do Tipo 5. Confia em fatos verificáveis, planejamento detalhado e círculos de confiança seletivos.',
    strengths: 'Pensamento crítico consistente, previsibilidade operacional, lealdade sólida e análise fria de crises.',
    watchout: 'Ceticismo elevado, hiperanálise de cenários de risco e reserva para pedir apoio.',
  },
  '6w7': {
    wingCode: '6w7',
    coreType: 6,
    wingType: 7,
    title: 'O Aliado Sociável',
    summary:
      'Associa a lealdade e prontidão do Tipo 6 à leveza, bom humor e agilidade mental do Tipo 7. Constrói redes colaborativas enquanto antecipa soluções práticas.',
    strengths: 'Espírito de equipe acolhedor, criatividade para contornar imprevistos e humor mesmo sob pressão.',
    watchout: 'Alternar entusiasmo expansivo com inquietação ansiosa quando surgem incertezas repentinas.',
  },
  '7w6': {
    wingCode: '7w6',
    coreType: 7,
    wingType: 6,
    title: 'O Comunicador Versátil',
    summary:
      'Combina a energia criativa e entusiasmo do Tipo 7 com o senso colaborativo e responsabilidade social do Tipo 6. É ágil, acessível e comprometido com o grupo.',
    strengths: 'Facilidade para engajar pessoas, otimismo pragmático e rapidez para conectar oportunidades.',
    watchout: 'Dispersão diante de muitas frentes paralelas somada a oscilações de segurança ao escolher.',
  },
  '7w8': {
    wingCode: '7w8',
    coreType: 7,
    wingType: 8,
    title: 'O Realizador Pragmático',
    summary:
      'Une a visão expansiva e velocidade do Tipo 7 à assertividade e força executiva do Tipo 8. Transforma ideias ousadas em empreendimentos concretos rapidamente.',
    strengths: 'Coragem empreendedora, autonomia decidida, ritmo elevado e foco em impacto tangível.',
    watchout: 'Impaciência com detalhes lentos e risco de subestimar desgastes próprios ou de terceiros.',
  },
  '8w7': {
    wingCode: '8w7',
    coreType: 8,
    wingType: 7,
    title: 'O Visionário Assertivo',
    summary:
      'Combina a firmeza e coragem do Tipo 8 com a energia expansiva e apetite por desafios do Tipo 7. Lidera mudanças grandes com ousadia, energia e pragmatismo.',
    strengths: 'Comando natural, apetite por inovação de alto impacto e resiliência diante de pressões.',
    watchout: 'Intensidade excessiva, impaciência com processos lentos e tendência a assumir frentes demais.',
  },
  '8w9': {
    wingCode: '8w9',
    coreType: 8,
    wingType: 9,
    title: 'O Líder Protetor Sereno',
    summary:
      'Associa a autoridade natural do Tipo 8 à estabilidade tranquila e visão ampla do Tipo 9. Exerce força firme com menos confrontação impulsiva e maior escuta estratégica.',
    strengths: 'Presença sólida, proteção calma da equipe, negociação firme e visão de longo prazo.',
    watchout: 'Tende a acumular tensão em silêncio até explodir ou tornar-se teimosamente inflexível.',
  },
  '9w8': {
    wingCode: '9w8',
    coreType: 9,
    wingType: 8,
    title: 'O Mediador Firme',
    summary:
      'Integra a diplomacia acolhedora do Tipo 9 com a determinação protetora do Tipo 8. Mantém a paz nos grupos, mas posiciona limites claros quando algo essencial está em jogo.',
    strengths: 'Estabilidade sob pressão, escuta conciliadora aliada à coragem prática e firmeza serena.',
    watchout: 'Teimosia passiva quando pressionado, alternando acomodação prolongada com reações ríspidas.',
  },
  '9w1': {
    wingCode: '9w1',
    coreType: 9,
    wingType: 1,
    title: 'O Idealizador Pacífico',
    summary:
      'Une a busca por harmonia do Tipo 9 com o senso ético, organização e propósito do Tipo 1. Promove consenso em torno de princípios claros e ambientes ordenados.',
    strengths: 'Diplomacia guiada por valores, paciência construtiva, tato emocional e constância.',
    watchout: 'Adiar posições difíceis para preservar a paz interna e guardar autocrítica silenciosa.',
  },
};

export const HORNEVIAN_GROUPS_META: Record<HornevianGroupId, TriadGroupMeta<HornevianGroupId>> = {
  assertive: {
    id: 'assertive',
    name: 'Assertivos (Movem-se por Afirmação)',
    types: [3, 7, 8],
    axisLabel: 'Ego / Expansão Ativa',
    color: '#F59E0B',
    summary:
      'Diante das demandas da vida, estes tipos avançam diretamente para obter o que desejam: afirmando imagem e entregas (3), buscando liberdade e oportunidades (7) ou exercendo autonomia e comando (8).',
  },
  compliant: {
    id: 'compliant',
    name: 'Complacentes / Apegados ao Dever',
    types: [1, 2, 6],
    axisLabel: 'Superego / Alinhamento a Regras & Pessoas',
    color: '#6366F1',
    summary:
      'Buscam atender às necessidades percebidas do ambiente e ganhar legitimidade servindo a um padrão maior: integridade e correção (1), cuidado ao próximo (2) ou lealdade e segurança coletiva (6).',
  },
  withdrawn: {
    id: 'withdrawn',
    name: 'Retraídos (Movem-se para o Espaço Interno)',
    types: [4, 5, 9],
    axisLabel: 'Recuo Reflexivo / Preservação Interna',
    color: '#06B6D4',
    summary:
      'Processam estímulos recolhendo-se para o mundo interno antes de agir: mergulhando na identidade e emoção (4), preservando energia e análise (5) ou buscando calma e paz interior (9).',
  },
};

export const HARMONIC_GROUPS_META: Record<HarmonicGroupId, TriadGroupMeta<HarmonicGroupId>> = {
  positive: {
    id: 'positive',
    name: 'Visão Positiva (Reenquadramento)',
    types: [2, 7, 9],
    axisLabel: 'Lidar com Conflitos pela Harmonia & Otimismo',
    color: '#10B981',
    summary:
      'Quando frustrados ou em crise, tendem a suavizar a tensão preservando boa vontade (2), imaginando alternativas melhores (7) ou evitando ruptura e mantendo a tranquilidade (9).',
  },
  competent: {
    id: 'competent',
    name: 'Competência (Objetividade & Controle)',
    types: [1, 3, 5],
    axisLabel: 'Lidar com Conflitos por Lógica & Execução',
    color: '#3B82F6',
    summary:
      'Sob problemas, colocam emoções reativas em segundo plano para focar em padrões objetivos (1), metas viáveis (3) ou análise técnica fria dos fatos (5).',
  },
  reactive: {
    id: 'reactive',
    name: 'Reativos (Autenticidade & Tensão Direta)',
    types: [4, 6, 8],
    axisLabel: 'Lidar com Conflitos por Expressão Intensa',
    color: '#EC4899',
    summary:
      'Diante de crises, buscam resposta emocional genuína dos outros: testam empatia profunda (4), verificam lealdade e preparo frente a riscos (6) ou confrontam o problema de frente (8).',
  },
};

export const CENTRE_ROOT_EMOTIONS: Record<
  EnneagramCentre,
  { rootEmotion: string; focus: string }
> = {
  gut: {
    rootEmotion: 'Raiva & Impulso de Controle / Limites',
    focus: 'Como você reage a invasões, injustiças e pressão por agir no mundo físico.',
  },
  heart: {
    rootEmotion: 'Vergonha & Construção de Valor / Identidade',
    focus: 'Como você lê a aceitação afetiva, o reconhecimento e o seu papel nas relações.',
  },
  head: {
    rootEmotion: 'Medo & Busca de Segurança / Previsibilidade',
    focus: 'Como você antecipa cenários incertos, analisa fatos e constrói confiança.',
  },
};

export interface EnneagramTriadsAnalysis {
  hornevianPercentages: Record<HornevianGroupId, number>;
  dominantHornevian: HornevianGroupId;
  harmonicPercentages: Record<HarmonicGroupId, number>;
  dominantHarmonic: HarmonicGroupId;
}

function normalizeTriadPercentages<T extends string>(
  raw: Record<T, number>,
  keys: readonly T[]
): Record<T, number> {
  const total = keys.reduce((acc, k) => acc + raw[k], 0);
  const out = {} as Record<T, number>;
  if (total <= 0) {
    keys.forEach((k) => {
      out[k] = 0;
    });
    return out;
  }
  const exact = keys.map((k) => (raw[k] / total) * 100);
  const floors = exact.map(Math.floor);
  let rem = 100 - floors.reduce((a, b) => a + b, 0);
  const order = keys
    .map((k, i) => ({ i, rem: exact[i] - floors[i] }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);
  const bonus = new Set<number>();
  for (const item of order) {
    if (rem <= 0) break;
    bonus.add(item.i);
    rem--;
  }
  keys.forEach((k, i) => {
    out[k] = floors[i] + (bonus.has(i) ? 1 : 0);
  });
  return out;
}

export function computeEnneagramTriads(result: EnneagramResult): EnneagramTriadsAnalysis {
  const i = result.intensities;
  const hornevianRaw: Record<HornevianGroupId, number> = {
    assertive: (i[3] || 0) + (i[7] || 0) + (i[8] || 0),
    compliant: (i[1] || 0) + (i[2] || 0) + (i[6] || 0),
    withdrawn: (i[4] || 0) + (i[5] || 0) + (i[9] || 0),
  };
  const hKeys: readonly HornevianGroupId[] = ['assertive', 'compliant', 'withdrawn'];
  const hornevianPercentages = normalizeTriadPercentages(hornevianRaw, hKeys);
  const dominantHornevian = [...hKeys].sort((a, b) => hornevianRaw[b] - hornevianRaw[a])[0];

  const harmonicRaw: Record<HarmonicGroupId, number> = {
    positive: (i[2] || 0) + (i[7] || 0) + (i[9] || 0),
    competent: (i[1] || 0) + (i[3] || 0) + (i[5] || 0),
    reactive: (i[4] || 0) + (i[6] || 0) + (i[8] || 0),
  };
  const mKeys: readonly HarmonicGroupId[] = ['positive', 'competent', 'reactive'];
  const harmonicPercentages = normalizeTriadPercentages(harmonicRaw, mKeys);
  const dominantHarmonic = [...mKeys].sort((a, b) => harmonicRaw[b] - harmonicRaw[a])[0];

  return {
    hornevianPercentages,
    dominantHornevian,
    harmonicPercentages,
    dominantHarmonic,
  };
}
