import type { ActiveQuestionnaireConfig, OptionDefinition, QuestionDefinition } from '../types/bonus';

export type DomCode =
  | 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J'
  | 'K' | 'L' | 'M' | 'N' | 'O' | 'P' | 'Q' | 'R' | 'S' | 'T';

export type DomGroupId = 'espirituais' | 'ministeriais' | 'operacionais';
export type DomSubgroupId = 'revelacao' | 'poder' | 'vocais';

export interface DomBiblicalRef {
  book: string;
  chapter: string;
  verses: string;
  reference: string;
  context: string;
  relationToGift: string;
}

export interface DomMetadata {
  code: DomCode;
  id: string;
  name: string;
  shortName: string;
  groupId: DomGroupId;
  groupName: string;
  subgroupId?: DomSubgroupId;
  subgroupName?: string;
  questionNumbers: number[];
  definition: string;
  motivationalText: string;
  characteristics: string[];
  everydayManifestations: string[];
  ministerialApplications: string[];
  howToDevelop: string[];
  exerciseGuidance: string;
  cautionsAndPerils: string[];
  reflectionQuestions: string[];
  biblicalReferences: DomBiblicalRef[];
}

export interface DomGroupMeta {
  id: DomGroupId;
  title: string;
  shortTitle: string;
  foundation: string;
  summary: string;
  accentHex: string;
  subgroups?: Array<{
    id: DomSubgroupId;
    title: string;
    description: string;
    giftCodes: DomCode[];
  }>;
  giftCodes: DomCode[];
}

export const DONS_INSTRUMENT_ID = 'inst:dons_espirituais:v1';
export const DONS_COMET_TEST_ID = 'bonus_dons_espirituais';

/**
 * Escala Likert oficial da Apostila Escola de Dons (4 alternativas, sem ponto neutro).
 */
export const DONS_LIKERT_OPTIONS: OptionDefinition[] = [
  { value: 3, label: 'MUITO' },
  { value: 2, label: 'ÀS VEZES' },
  { value: 1, label: 'POUCO' },
  { value: 0, label: 'NADA' },
];

/**
 * Matriz oficial de associação (páginas 76–77 da Apostila).
 */
export const DONS_OFFICIAL_MATRIX: Record<DomCode, number[]> = {
  A: [1, 21, 41, 61, 81],
  B: [2, 22, 42, 62, 82],
  C: [3, 23, 43, 63, 83],
  D: [4, 24, 44, 64, 84],
  E: [5, 25, 45, 65, 85],
  F: [6, 26, 46, 66, 86],
  G: [7, 27, 47, 67, 87],
  H: [8, 28, 48, 68, 88],
  I: [9, 29, 49, 69, 89],
  J: [10, 30, 50, 70, 90],
  K: [11, 31, 51, 71, 91],
  L: [12, 32, 52, 72, 92],
  M: [13, 33, 53, 73, 93],
  N: [14, 34, 54, 74, 94],
  O: [15, 35, 55, 75, 95],
  P: [16, 36, 56, 76, 96],
  Q: [17, 37, 57, 77, 97],
  R: [18, 38, 58, 78, 98],
  S: [19, 39, 59, 79, 99],
  T: [20, 40, 60, 80, 100],
};

/**
 * Mapa reverso: número da questão (1..100) → código do dom (A..T).
 */
export const QUESTION_TO_DOM_MAP: Record<number, DomCode> = (() => {
  const map: Record<number, DomCode> = {};
  (Object.keys(DONS_OFFICIAL_MATRIX) as DomCode[]).forEach((code) => {
    DONS_OFFICIAL_MATRIX[code].forEach((qNum) => {
      map[qNum] = code;
    });
  });
  return map;
})();

/**
 * Faixas interpretativas operacionais propostas pelo Assessment COMET.
 * Nota: parâmetros operacionais internos, NÃO classificações bíblicas nem normas validadas.
 */
export const DONS_INTERPRETATION_BANDS = [
  { id: 'baixa', min: 0, max: 3, pctRange: '0% a 20%', label: 'Baixa identificação', tone: 'neutral' as const },
  { id: 'discreta', min: 4, max: 6, pctRange: '26,67% a 40%', label: 'Identificação discreta', tone: 'neutral' as const },
  { id: 'moderada', min: 7, max: 9, pctRange: '46,67% a 60%', label: 'Identificação moderada', tone: 'caution' as const },
  { id: 'elevada', min: 10, max: 12, pctRange: '66,67% a 80%', label: 'Identificação elevada', tone: 'positive' as const },
  { id: 'muito_elevada', min: 13, max: 15, pctRange: '86,67% a 100%', label: 'Identificação muito elevada', tone: 'positive' as const },
];

/**
 * Organização teológica oficial dos 20 dons em 3 grupos.
 */
export const DONS_GROUPS: DomGroupMeta[] = [
  {
    id: 'espirituais',
    title: 'Dons Espirituais',
    shortTitle: 'Espirituais',
    foundation: '1 Coríntios 12',
    summary:
      'Nove dons distribuídos pelo Espírito Santo para a edificação da igreja, organizados em dons de revelação, dons de poder e dons vocais.',
    accentHex: '#4F46E5',
    subgroups: [
      {
        id: 'revelacao',
        title: 'Dons de Revelação',
        description: 'Capacitam a perceber, compreender e discernir realidades espirituais, situações concretas e motivações.',
        giftCodes: ['R', 'Q', 'P'],
      },
      {
        id: 'poder',
        title: 'Dons de Poder',
        description: 'Manifestam a confiança firme em Deus e Sua ação sobrenatural diante de impossibilidades e enfermidades.',
        giftCodes: ['O', 'N', 'M'],
      },
      {
        id: 'vocais',
        title: 'Dons Vocais',
        description: 'Expressam mensagens e adoração inspiradas pelo Espírito para edificação, exortação e consolação do Corpo.',
        giftCodes: ['H', 'L', 'K'],
      },
    ],
    giftCodes: ['R', 'Q', 'P', 'O', 'N', 'M', 'H', 'L', 'K'],
  },
  {
    id: 'ministeriais',
    title: 'Dons Ministeriais',
    shortTitle: 'Ministeriais',
    foundation: 'Efésios 4',
    summary:
      'Cinco dons voltados ao aperfeiçoamento dos santos, à obra do ministério e à edificação e maturidade do Corpo de Cristo.',
    accentHex: '#0F766E',
    giftCodes: ['J', 'T', 'I', 'G', 'S'],
  },
  {
    id: 'operacionais',
    title: 'Dons Operacionais',
    shortTitle: 'Operacionais',
    foundation: 'Romanos 12',
    summary:
      'Seis dons práticos ligados à vida diária da comunidade cristã, expressos no serviço, no ensino, no cuidado, na condução e na generosidade.',
    accentHex: '#D97706',
    giftCodes: ['F', 'E', 'D', 'C', 'B', 'A'],
  },
];

/**
 * As 100 perguntas originais da Apostila Atualizada Escola de Dons, na sequência exata (1 a 100).
 */
export const DONS_RAW_QUESTIONS: Array<{ number: number; text: string }> = [
  // 1 a 20
  { number: 1, text: 'Tenho prazer em colocar meu dinheiro a disposição do Reino?' },
  { number: 2, text: 'Sou sensível a necessidade dos outros.' },
  { number: 3, text: 'Tenho facilidade em liderar pessoas e as levo ao objetivo dos cumprimentos proposto?' },
  { number: 4, text: 'Sinto grande realização em encorajar pessoas?' },
  { number: 5, text: 'As pessoas me dizem que quando ensino compreende com o que falo?' },
  { number: 6, text: 'Ouço das pessoas que pareço gostar de atividades de vida diária e que as faço bem?' },
  { number: 7, text: 'Gosto de acompanhar pessoas e ajudá-las em seu crescimento espiritual?' },
  { number: 8, text: 'Recebo mensagens da parte de Deus e entrego às pessoas conforme Ele me mostra?' },
  { number: 9, text: 'Acho fácil falar de Jesus para não crentes?' },
  { number: 10, text: 'Gosto de ajudar na solução de problemas de outras igrejas?' },
  { number: 11, text: 'Quando alguém fala em línguas, oro para que Deus me dê interpretação.' },
  { number: 12, text: 'Quando falo em línguas creio que isso edifica a igreja?' },
  { number: 13, text: 'Sinto-me realizado com a melhora da saúde de alguém para quem orei?' },
  { number: 14, text: 'Deus tem usado minha vida para realização de sinais e maravilhas sobrenaturais?' },
  { number: 15, text: 'Confiando plenamente em Deus tenho coragem de iniciar e ousar em projetos andando numa direção desconhecida?' },
  { number: 16, text: 'Consigo afirmar com segurança quando uma pessoa é afligida por algum espírito maligno?' },
  { number: 17, text: 'Tenho tido experiências de transmitir uma mensagem de Deus para uma situação concreta?' },
  { number: 18, text: 'Quando enfrento uma situação difícil tenho facilidade de encontrar soluções?' },
  { number: 19, text: 'Percebo que quando estou ensinando as pessoas ficam surpresas com as descobertas bíblicas que Deus me revela.' },
  { number: 20, text: 'Percebo que tenho uma maneira incisiva, franca e persuasiva de me expressar; encaro de frente pessoas e problemas.' },
  // 21 a 40
  { number: 21, text: 'Gosto de ajudar às pessoas financeiramente?' },
  { number: 22, text: 'Quando vejo alguém passando necessidade quero ajudar imediatamente?' },
  { number: 23, text: 'Numa reunião sem líder eu tomo a iniciativa?' },
  { number: 24, text: 'Tenho facilidade em ouvir histórias de vidas e me disponho em aconselhamento?' },
  { number: 25, text: 'Gosto de ensinar, e as pessoas me pedem ajuda para aprenderem melhor sobre a bíblia?' },
  { number: 26, text: 'Ao invés de sentar-me e ficar ouvindo, gosto de tarefas práticas?' },
  { number: 27, text: 'Gosto de visitar as ovelhas da igreja regularmente em suas casas participando de suas vidas e fases?' },
  { number: 28, text: 'Sinto-me realizado quando Deus me usa como ferramenta para encorajar ou exortar alguém?' },
  { number: 29, text: 'Já tive experiências de levar o plano da salvação para muitas pessoas?' },
  { number: 30, text: 'Envolvo-me com facilidade na fundação de novas igrejas?' },
  { number: 31, text: 'Consigo entender quando alguém está falando em línguas?' },
  { number: 32, text: 'Sinto-me realizado em falar em línguas?' },
  { number: 33, text: 'Sinto-me atraído quando vejo alguém orando pelos enfermos?' },
  { number: 34, text: 'No nome do Senhor tenho sido usado para fazer surdos voltarem a ouvir?' },
  { number: 35, text: 'Convencido que um projeto é da vontade de Deus não desisto mesmo diante de grandes riscos?' },
  { number: 36, text: 'Tenho facilidade em reconhecer se o ensino de uma pessoa vem de Deus ou tem origem humana?' },
  { number: 37, text: 'Busco conhecer mais sobre as verdades bíblicas e desvendar seus significados para o dia a dia?' },
  { number: 38, text: 'Sinto da parte de Deus revelação em coisas que irão acontecer com as pessoas no futuro?' },
  { number: 39, text: 'Tenho facilidade em transmitir conhecimento bíblico de forma que as pessoas que ensino compreendem com clareza o que falo e tendem a mudanças significativas em sua vida.' },
  { number: 40, text: 'Libero profecia sem medo e receio, sinto que Deus me instituiu como profeta.' },
  // 41 a 60
  { number: 41, text: 'Sou sensível às necessidades financeiras das pessoas e me coloco à disposição para ajudar?' },
  { number: 42, text: 'Gosto de visitar pessoas hospitalizadas ou que estejam passando dificuldades?' },
  { number: 43, text: 'Tenho facilidade de delegar tarefas?' },
  { number: 44, text: 'As pessoas demonstram confiança em mim para relatar seus problemas?' },
  { number: 45, text: 'Quando ensino percebo que as pessoas além de escutar demonstram mudança de vida?' },
  { number: 46, text: 'Sinto-me alegre em ser solicitado para realizar tarefas manuais?' },
  { number: 47, text: 'Tenho facilidade em aconselhar pessoas e ajudá-las a tomarem decisões?' },
  { number: 48, text: 'Tenho experiências confirmadas pelas pessoas de ser verdadeiro o que falei sem saber sobre sua vida?' },
  { number: 49, text: 'Sinto-me atraído a participar de campanhas evangelísticas?' },
  { number: 50, text: 'Quando levo sugestões para o crescimento de outras igrejas as pessoas dão crédito e obtêm resultados?' },
  { number: 51, text: 'Tenho interpretado línguas e edificado o Corpo de Cristo?' },
  { number: 52, text: 'Consigo sair do racional e adorar a Deus por meio de novas línguas?' },
  { number: 53, text: 'Em nome de Jesus tenho sido usado para curar doenças instantaneamente?' },
  { number: 54, text: 'Para mim é muito fácil orar por sinais sobrenaturais e milagres?' },
  { number: 55, text: 'Mesmo com evidências dizendo ao contrário não duvido que Deus cumpra suas promessas?' },
  { number: 56, text: 'Reconheço falsos motivos por trás de palavras aparentemente muito espirituais de outras pessoas?' },
  { number: 57, text: 'Tenho facilidade de ser usado por Deus como um canal para dar orientações claras em uma situação?' },
  { number: 58, text: 'Deus fala em meu espírito de algo que irá acontecer e sou capaz de aconselhar a respeito do fato auxiliando na solução.' },
  { number: 59, text: 'Percebo que tenho um entendimento natural e intuitivo sobre as verdades bíblicas e consigo transmiti-las com facilidade às pessoas.' },
  { number: 60, text: 'Preocupo-me com o plano e a vontade de Deus, não me intimido em confrontar pessoas quando estão fora da vontade de Deus.' },
  // 61 a 80
  { number: 61, text: 'Tenho contribuído financeiramente aos projetos que visam expandir o Reino de Deus?' },
  { number: 62, text: 'Sinto-me feliz quando posso ajudar pessoas que são excluídas da sociedade?' },
  { number: 63, text: 'Sinto-me realizado quando finalizo um projeto que liderei?' },
  { number: 64, text: 'Tenho facilidade em acompanhar pessoas em seu desenvolvimento espiritual por um período?' },
  { number: 65, text: 'Sou atraído por livros e preparo meus ensinamentos usando didática e psicologia do ensino?' },
  { number: 66, text: 'Aceito tarefas que não são muito atraentes para os outros?' },
  { number: 67, text: 'Acho fácil assumir responsabilidade por um grupo de pessoas?' },
  { number: 68, text: 'Às vezes sinto fortemente uma voz dizendo tudo o que o outro está pensando?' },
  { number: 69, text: 'Percebo o momento certo para falar de Jesus para não crentes e conseguir bons resultados?' },
  { number: 70, text: 'Tenho facilidade de intermediar conflitos?' },
  { number: 71, text: 'Além de falar em línguas consigo também interpretar?' },
  { number: 72, text: 'Estou sempre buscando orar em novas línguas?' },
  { number: 73, text: 'Tenho orado por pessoas que estavam emocionalmente doentes e foram curadas?' },
  { number: 74, text: 'Já tive experiências de orar e ver Deus trazer mudanças sobrenaturais na vida de pessoas?' },
  { number: 75, text: 'Tenho facilidade de orar e trabalhar em projetos que outros consideram impossíveis?' },
  { number: 76, text: 'Consigo analisar as palavras de outros cristãos e verificar se estão de acordo com a Bíblia?' },
  { number: 77, text: 'Para mim é fácil transmitir mensagens de Deus para outros mesmo que seja desagradável?' },
  { number: 78, text: 'Percebo que tenho um entendimento profundo das verdades bíblicas?' },
  { number: 79, text: 'Estudo a Bíblia diariamente de forma a descobrir os mistérios nela contidos?' },
  { number: 80, text: 'Quando entrego uma profecia me sinto realizado, pois sei que fui sensível à voz de Deus.' },
  // 81 a 100
  { number: 81, text: 'Sinto alegria em contribuir financeiramente em projetos sociais?' },
  { number: 82, text: 'Para ajudar aos aflitos e necessitados me envolvo com compaixão de forma prática?' },
  { number: 83, text: 'Planejo, monto estratégias e ações que capacitam as pessoas a trabalharem com eficiência?' },
  { number: 84, text: 'Preocupo-me com o bem-estar pessoal e espiritual das pessoas mesmo não as conhecendo?' },
  { number: 85, text: 'Gasto tempo na preparação do material incluindo recursos audiovisuais e exemplos?' },
  { number: 86, text: 'Não me importo em realizar tarefas que não se destaquem aos olhos dos outros?' },
  { number: 87, text: 'Tenho relacionamento longo com pessoas acompanhando e aconselhando no seu sucesso ou fracasso?' },
  { number: 88, text: 'Sou capaz de falar exortando pessoas que estão desagradando a Deus sem receio de feri-las?' },
  { number: 89, text: 'Não tenho dificuldades de evangelizar incrédulos, falo de Jesus em qualquer lugar?' },
  { number: 90, text: 'Posso discernir sem julgamento as necessidades das pessoas para ajudá-las?' },
  { number: 91, text: 'Sinto que posso interpretar publicamente quando outra pessoa começa a falar em línguas?' },
  { number: 92, text: 'Gosto de estar no meio de pessoas que oram em línguas?' },
  { number: 93, text: 'Gosto de estudar sobre o corpo humano para que minha oração de cura seja específica no órgão que estiver doente?' },
  { number: 94, text: 'Sinto-me realizado ao orar por causas que necessitam de milagres?' },
  { number: 95, text: 'Ouço de pessoas que tenho fé para realizar tudo que parecia impossível?' },
  { number: 96, text: 'Tenho facilidade de distinguir quando uma pessoa está sorrindo quando na verdade está sofrendo?' },
  { number: 97, text: 'Tenho sonhos e visões da parte de Deus e consigo compreender seus significados?' },
  { number: 98, text: 'Tenho recebido da parte de Deus sabedoria para ajudar nas soluções de problemas complicados de pessoas que têm me procurado?' },
  { number: 99, text: 'Sinto que tenho a tarefa de ensinar aos crentes os conhecimentos que Deus tem revelado a mim?' },
  { number: 100, text: 'Tenho um senso profundo do certo e do errado, sou intolerante com a mentira.' },
];

/**
 * Base descritiva dos 20 dons alinhada aos três grupos bíblicos da apostila
 * (1 Coríntios 12, Efésios 4 e Romanos 12).
 * NOTA: as definições, textos motivadores e orientações são sínteses operacionais
 * do Assessment COMET baseadas na estrutura da apostila e nas referências bíblicas —
 * não substituem trechos literais da Apostila Atualizada Escola de Dons.pdf (págs. 1–78).
 */
export const DONS_METADATA: Record<DomCode, DomMetadata> = {
  A: {
    code: 'A',
    id: 'dom-A-generosidade',
    name: 'Generosidade',
    shortName: 'Generosidade',
    groupId: 'operacionais',
    groupName: 'Dons Operacionais (Romanos 12)',
    questionNumbers: DONS_OFFICIAL_MATRIX.A,
    definition:
      'Capacidade e alegria em repartir recursos financeiros e materiais com liberalidade e simplicidade para o avanço do Reino de Deus e o socorro de pessoas necessitadas.',
    motivationalText:
      'Servir com liberalidade é um instrumento poderoso para aliviar cargas, viabilizar a missão e lembrar à comunidade que tudo pertence a Deus.',
    characteristics: [
      'Alegria genuína ao destinar recursos financeiros ao Reino e a projetos sociais.',
      'Sensibilidade às carências materiais e financeiras ao redor.',
      'Disposição prática para contribuir sem aguardar reconhecimento público.',
      'Visão de mordomia dos bens como ferramenta de serviço.',
    ],
    everydayManifestations: [
      'Apoia discretamente famílias ou pessoas em aperto financeiro.',
      'Sustenta missões, iniciativas comunitárias e expansão da obra cristã.',
      'Organiza suas finanças pensando também em como abençoar outros.',
    ],
    ministerialApplications: [
      'Apoio a projetos sociais e assistência diaconal.',
      'Sustento de missões e plantação de igrejas.',
      'Consultoria ou educação financeira voltada à mordomia cristã.',
    ],
    howToDevelop: [
      'Pratique a liberalidade planejada e constante, mantendo equilíbrio com as responsabilidades familiares.',
      'Estude princípios bíblicos de mordomia e generosidade (2 Coríntios 8 e 9).',
      'Busque acompanhar o impacto das causas apoiadas com simplicidade de coração.',
    ],
    exerciseGuidance:
      'Exercite o dom com discernimento e discrição, evitando atrelar suas contribuições ao controle de pessoas ou decisões da liderança.',
    cautionsAndPerils: [
      'Usar recursos financeiros como forma de controle, influência ou busca por status.',
      'Contribuir por culpa, obrigação ou necessidade de aprovação externa.',
      'Negligenciar a própria casa ou contribuir sem sabedoria diante de demandas manipulativas.',
    ],
    reflectionQuestions: [
      'Minha generosidade nasce de alegria diante de Deus ou de expectativa de retorno/reconhecimento?',
      'Tenho equilibrado liberalidade com responsabilidade familiar e discernimento?',
    ],
    biblicalReferences: [
      {
        book: 'Romanos',
        chapter: '12',
        verses: '8',
        reference: 'Romanos 12:8',
        context: 'Lista dos dons operacionais no Corpo de Cristo.',
        relationToGift: 'Orienta que quem contribui ou reparte o faça com liberalidade e simplicidade.',
      },
      {
        book: '2 Coríntios',
        chapter: '9',
        verses: '6–8',
        reference: '2 Coríntios 9:6–8',
        context: 'Ensino de Paulo sobre a coleta e a generosidade voluntária.',
        relationToGift: 'Destaca a alegria voluntária no contribuir e a provisão de Deus para toda boa obra.',
      },
    ],
  },
  B: {
    code: 'B',
    id: 'dom-B-misericordia',
    name: 'Misericórdia',
    shortName: 'Misericórdia',
    groupId: 'operacionais',
    groupName: 'Dons Operacionais (Romanos 12)',
    questionNumbers: DONS_OFFICIAL_MATRIX.B,
    definition:
      'Sensibilidade compassiva diante da dor física, emocional ou social do próximo, traduzida em acolhimento alegre e ajuda prática.',
    motivationalText:
      'A compaixão que se aproxima de quem sofre revela o coração acolhedor de Cristo nos momentos de maior fragilidade.',
    characteristics: [
      'Prontidão em perceber necessidades e dores alheias.',
      'Disposição para visitar enfermos, enlutados ou pessoas em situação de vulnerabilidade.',
      'Envolvimento prático e compassivo com pessoas excluídas ou aflitas.',
      'Alegria ao oferecer alívio concreto e presença acolhedora.',
    ],
    everydayManifestations: [
      'Aproxima-se naturalmente de quem está isolado, entristecido ou hospitalizado.',
      'Oferece ajuda imediata antes mesmo de ser solicitado.',
      'Cria ambientes de escuta calorosa e ausência de julgamento precipitado.',
    ],
    ministerialApplications: [
      'Visitação hospitalar, asilar e domiciliar.',
      'Ministérios de ação social, acolhimento e consolação.',
      'Apoio a famílias em luto ou crises agudas.',
    ],
    howToDevelop: [
      'Cultive limites emocionais saudáveis e momentos de descanso e oração.',
      'Participe de equipes de visitação e assistência com acompanhamento pastoral.',
      'Aprenda a unir compaixão com verdade e firmeza amorosa quando necessário.',
    ],
    exerciseGuidance:
      'Sirva com alegria e constância, lembrando que cuidar bem de si também preserva sua capacidade de cuidar do outro.',
    cautionsAndPerils: [
      'Excesso de envolvimento emocional com os problemas alheios até a exaustão.',
      'Tolerância inadequada ao erro ou evitação de confrontos necessários por medo de ferir.',
      'Assumir responsabilidades que pertencem ao próprio cuidado ou escolha do outro.',
    ],
    reflectionQuestions: [
      'Consigo oferecer compaixão sem absorver a dor alheia de maneira desproporcional?',
      'Tenho equilibrado acolhimento com clareza de limites e verdade?',
    ],
    biblicalReferences: [
      {
        book: 'Romanos',
        chapter: '12',
        verses: '8',
        reference: 'Romanos 12:8',
        context: 'Exortação sobre a prática equilibrada dos dons operacionais.',
        relationToGift: 'Ensina que quem exerce misericórdia deve fazê-lo com alegria.',
      },
      {
        book: 'Mateus',
        chapter: '25',
        verses: '35–40',
        reference: 'Mateus 25:35–40',
        context: 'Ensino de Jesus sobre o cuidado prático aos vulneráveis.',
        relationToGift: 'Conecta o amor a Cristo ao cuidado concreto de famintos, enfermos e marginalizados.',
      },
    ],
  },
  C: {
    code: 'C',
    id: 'dom-C-lideranca',
    name: 'Liderança',
    shortName: 'Liderança',
    groupId: 'operacionais',
    groupName: 'Dons Operacionais (Romanos 12)',
    questionNumbers: DONS_OFFICIAL_MATRIX.C,
    definition:
      'Capacidade de assumir iniciativa, planejar estratégias, delegar tarefas e conduzir pessoas com diligência até o cumprimento de objetivos comuns.',
    motivationalText:
      'Conduzir com visão, cuidado e exemplo ajuda a comunidade a transformar boas intenções em serviço organizado e frutífero.',
    characteristics: [
      'Iniciativa natural em situações sem direção definida.',
      'Habilidade em planejar, organizar estratégias e delegar responsabilidades.',
      'Foco em conclusão de projetos e eficiência cooperativa.',
      'Senso de responsabilidade na condução de pessoas.',
    ],
    everydayManifestations: [
      'Organiza grupos e projetos para que todos saibam seu papel.',
      'Coordena ações práticas com clareza de metas e prazos.',
      'Capacita outras pessoas para desenvolverem suas habilidades no serviço.',
    ],
    ministerialApplications: [
      'Coordenação de departamentos e ministérios.',
      'Liderança de pequenos grupos e projetos comunitários.',
      'Planejamento e organização de eventos e missões.',
    ],
    howToDevelop: [
      'Estude modelos bíblicos de liderança servidora (Marcos 10:42–45).',
      'Peça feedback sincero às pessoas lideradas sobre escuta, empatia e delegação.',
      'Desenvolva paciência com o ritmo de crescimento de cada membro da equipe.',
    ],
    exerciseGuidance:
      'Exerça a liderança sempre com diligência, humildade e espírito de servo, jamais por imposição autoritária.',
    cautionsAndPerils: [
      'Abuso de autoridade, rigidez ou postura controladora.',
      'Colocar o resultado e o cronograma acima da saúde das pessoas.',
      'Orgulho, autossuficiência e dificuldade em prestar contas à liderança local.',
    ],
    reflectionQuestions: [
      'As pessoas que caminho comigo se sentem servidas e fortalecidas ou pressionadas?',
      'Tenho facilidade em dividir mérito e prestar contas com transparência?',
    ],
    biblicalReferences: [
      {
        book: 'Romanos',
        chapter: '12',
        verses: '8',
        reference: 'Romanos 12:8',
        context: 'Instruções sobre dons práticos na vida da igreja.',
        relationToGift: 'Instruí que quem preside ou lidera o faça com diligência e cuidado.',
      },
      {
        book: 'Marcos',
        chapter: '10',
        verses: '42–45',
        reference: 'Marcos 10:42–45',
        context: 'Jesus redefine o conceito de grandeza e autoridade entre os discípulos.',
        relationToGift: 'Estabelece o serviço humilde como padrão ético da liderança cristã.',
      },
    ],
  },
  D: {
    code: 'D',
    id: 'dom-D-aconselhamento',
    name: 'Aconselhamento',
    shortName: 'Aconselhamento',
    groupId: 'operacionais',
    groupName: 'Dons Operacionais (Romanos 12)',
    questionNumbers: DONS_OFFICIAL_MATRIX.D,
    definition:
      'Capacidade de ouvir com empatia, encorajar, orientar e acompanhar pessoas em seu bem-estar pessoal e crescimento espiritual.',
    motivationalText:
      'Uma palavra oportuna de encorajamento e direção pode restaurar forças, renovar a esperança e destravar decisões maduras.',
    characteristics: [
      'Realização em encorajar pessoas em momentos de desânimo ou dúvida.',
      'Escuta atenta que transmite confiança para partilhas profundas.',
      'Preocupação genuína com o bem-estar pessoal e espiritual.',
      'Constância no acompanhamento de pessoas ao longo de uma jornada.',
    ],
    everydayManifestations: [
      'Pessoas procuram sua presença para conversar sobre decisões e dilemas.',
      'Estimula passos práticos de reconciliação, esperança e crescimento.',
      'Mantém confidencialidade e cuidado respeitoso com as histórias ouvidas.',
    ],
    ministerialApplications: [
      'Aconselhamento cristão e mentoria de novos convertidos.',
      'Acompanhamento de grupos de apoio e consolação.',
      'Discipulado individual focado em amadurecimento prático.',
    ],
    howToDevelop: [
      'Aprofunde a capacidade de escuta ativa antes de oferecer conselhos.',
      'Reconheça seus limites: encaminhe demandas clínicas ou de saúde mental a profissionais habilitados.',
      'Busque supervisão pastoral para situações complexas.',
    ],
    exerciseGuidance:
      'Aconselhe apontando sempre para a Escritura, a oração e a responsabilidade pessoal do aconselhado, sem criar dependência emocional.',
    cautionsAndPerils: [
      'Oferecer respostas simplistas para dores profundas ou quadros clínicos.',
      'Tentar substituir acompanhamento médico, psicológico ou pastoral.',
      'Quebrar sigilo ou criar dependência relacional nas pessoas apoiadas.',
    ],
    reflectionQuestions: [
      'Quando aconselho, ajudo a pessoa a crescer em autonomia diante de Deus ou a depender de mim?',
      'Sei reconhecer quando é hora de apenas ouvir ou de encaminhar a ajuda especializada?',
    ],
    biblicalReferences: [
      {
        book: 'Romanos',
        chapter: '12',
        verses: '8',
        reference: 'Romanos 12:8',
        context: 'Exortação sobre a atuação equilibrada na comunidade.',
        relationToGift: 'Relaciona-se à exortação e ao encorajamento prático que fortalece o irmão.',
      },
      {
        book: 'Provérbios',
        chapter: '15',
        verses: '22',
        reference: 'Provérbios 15:22',
        context: 'Sabedoria bíblica sobre decisão e conselho.',
        relationToGift: 'Ressalta o valor da orientação prudente na condução de planos e escolhas.',
      },
    ],
  },
  E: {
    code: 'E',
    id: 'dom-E-ensino',
    name: 'Ensino',
    shortName: 'Ensino',
    groupId: 'operacionais',
    groupName: 'Dons Operacionais (Romanos 12)',
    questionNumbers: DONS_OFFICIAL_MATRIX.E,
    definition:
      'Capacidade operacional de pesquisar, preparar e transmitir conteúdos bíblicos com clareza, didática e aplicabilidade, gerando compreensão e transformação prática. Distingue-se do dom ministerial de Mestre (S).',
    motivationalText:
      'Organizar a verdade com didática e clareza abre caminhos para que pessoas compreendam a fé e a vivam de forma prática no cotidiano.',
    characteristics: [
      'Facilidade em comunicar conceitos bíblicos de modo compreensível.',
      'Gosto por livros, estudo organizado, didática e recursos de ensino.',
      'Cuidado na preparação de aulas, exemplos e materiais.',
      'Foco em clareza que resulta em mudança prática de vida.',
    ],
    everydayManifestations: [
      'Prepara estudos com sequência lógica, exemplos e aplicações claras.',
      'É frequentemente procurado por pessoas com dúvidas sobre a Bíblia.',
      'Adapta a linguagem e os recursos ao perfil de quem está aprendendo.',
    ],
    ministerialApplications: [
      'Classes bíblicas, escola dominical e cursos introdutórios.',
      'Treinamento de voluntários e capacitação de pequenos grupos.',
      'Produção de apostilas, roteiros e materiais didáticos.',
    ],
    howToDevelop: [
      'Invista em estudo bíblico sério, hermenêutica e ferramentas didáticas.',
      'Acompanhe se o ensino está alinhado ao próprio testemunho de vida.',
      'Busque manter humildade intelectual, ouvindo também outros ensinadores.',
    ],
    exerciseGuidance:
      'Ensine com dedicação, fidelidade ao texto bíblico e simplicidade, lembrando que o objetivo não é impressionar, mas edificar.',
    cautionsAndPerils: [
      'Acúmulo de conhecimento sem prática ou sem amor (1 Coríntios 8:1).',
      'Orgulho intelectual, vaidade didática ou postura crítica excessiva.',
      'Transformar o ensino em exibição teórica distante da vida real dos ouvintes.',
    ],
    reflectionQuestions: [
      'Meu ensino aproxima as pessoas da prática diária do evangelho ou apenas aumenta informações?',
      'Tenho cuidado da minha vida pessoal com a mesma dedicação com que preparo aulas?',
    ],
    biblicalReferences: [
      {
        book: 'Romanos',
        chapter: '12',
        verses: '7',
        reference: 'Romanos 12:7',
        context: 'Instrução sobre os dons operacionais de serviço e ensino.',
        relationToGift: 'Orienta que quem ensina se dedique com esmero ao ofício do ensino.',
      },
      {
        book: 'Tiago',
        chapter: '3',
        verses: '1',
        reference: 'Tiago 3:1',
        context: 'Alerta sobre a responsabilidade de ensinar na comunidade.',
        relationToGift: 'Lembra o peso ético e a maior responsabilidade assumida por quem ensina.',
      },
    ],
  },
  F: {
    code: 'F',
    id: 'dom-F-servico',
    name: 'Serviço',
    shortName: 'Serviço',
    groupId: 'operacionais',
    groupName: 'Dons Operacionais (Romanos 12)',
    questionNumbers: DONS_OFFICIAL_MATRIX.F,
    definition:
      'Prazer genuíno em realizar tarefas práticas, manuais e cotidianas — muitas vezes nos bastidores — que viabilizam o funcionamento da obra e abençoam pessoas.',
    motivationalText:
      'Cada tarefa executada com amor nos bastidores sustenta toda a missão e reflete a humildade de Jesus, que veio para servir.',
    characteristics: [
      'Alegria em tarefas práticas e manuais do dia a dia.',
      'Disponibilidade para atividades que outros consideram pouco atraentes.',
      'Humildade em servir sem buscar destaque ou aplauso.',
      'Confiabilidade e consistência na execução.',
    ],
    everydayManifestations: [
      'Identifica necessidades logísticas ou operacionais e age prontamente.',
      'Apoia eventos, manutenção, preparo de espaços e recepção prática.',
      'Libera outras lideranças e equipes para se dedicarem às suas frentes.',
    ],
    ministerialApplications: [
      'Diaconia, logística, organização e manutenção.',
      'Apoio técnico, recepção, hospitalidade e suporte de eventos.',
      'Equipes de bastidores em ações sociais e conferências.',
    ],
    howToDevelop: [
      'Cultive alegria e descanso para evitar fadiga silenciosa.',
      'Aprenda a dizer "não" com clareza quando já estiver sobrecarregado.',
      'Lembre-se do valor espiritual das tarefas práticas diante de Deus.',
    ],
    exerciseGuidance:
      'Sirva com leveza e disposição, evitando acumular frustração por não estar em evidência.',
    cautionsAndPerils: [
      'Sobrecarga e esgotamento por assumir tarefas demais sem delegar.',
      'Ressentimento silencioso quando o serviço não é percebido ou agradecido.',
      'Criticar quem atua em funções menos manuais ou mais reflexivas.',
    ],
    reflectionQuestions: [
      'Sinto paz em servir mesmo quando ninguém percebe o esforço realizado?',
      'Tenho respeitado meus limites físicos e emocionais ao ajudar?',
    ],
    biblicalReferences: [
      {
        book: 'Romanos',
        chapter: '12',
        verses: '7',
        reference: 'Romanos 12:7',
        context: 'Dons operacionais no funcionamento saudável do Corpo.',
        relationToGift: 'Destaca a dedicação fiel ao serviço prático na comunidade.',
      },
      {
        book: '1 Pedro',
        chapter: '4',
        verses: '10–11',
        reference: '1 Pedro 4:10–11',
        context: 'Mordomia dos dons para glorificar a Deus.',
        relationToGift: 'Ensina a servir na força que Deus concede para que Ele seja glorificado.',
      },
    ],
  },
  G: {
    code: 'G',
    id: 'dom-G-pastor',
    name: 'Pastor',
    shortName: 'Pastor',
    groupId: 'ministeriais',
    groupName: 'Dons Ministeriais (Efésios 4)',
    questionNumbers: DONS_OFFICIAL_MATRIX.G,
    definition:
      'Vocação de cuidado contínuo, proteção, visitação, aconselhamento e acompanhamento de pessoas e grupos em suas diferentes fases de crescimento espiritual.',
    motivationalText:
      'Caminhar de perto com as pessoas — celebrando vitórias e sustentando em vales — expressa o cuidado paciente do Bom Pastor.',
    characteristics: [
      'Interesse em relacionamentos longos e acompanhamento contínuo.',
      'Gosto por visitar lares e participar das diferentes fases da vida das pessoas.',
      'Disposição em assumir responsabilidade por um grupo.',
      'Facilidade em aconselhar e ajudar na tomada de decisões maduras.',
    ],
    everydayManifestations: [
      'Lembra-se de quem está ausente, enfermo ou atravessando mudanças.',
      'Acompanha famílias, casais ou pequenos grupos com constância.',
      'Protege a unidade e o bem-estar espiritual do grupo que acompanha.',
    ],
    ministerialApplications: [
      'Liderança e cuidado de pequenos grupos ou células.',
      'Visitação e acompanhamento pastoral de famílias.',
      'Discipulado continuado e cuidado de novos membros.',
    ],
    howToDevelop: [
      'Cultive vida devocional sólida para não tentar cuidar apenas na própria força.',
      'Desenvolva inteligência emocional e saiba pedir ajuda em casos complexos.',
      'Pratique delegação e formação de outros cuidadores.',
    ],
    exerciseGuidance:
      'Cuide do rebanho de boa vontade, com paciência, exemplo e sem postura possessiva.',
    cautionsAndPerils: [
      'Excesso de envolvimento com os problemas de todos até o burnout.',
      'Superproteção que impede as pessoas de amadurecerem e decidirem.',
      'Abuso de autoridade ou tentativa de controlar a vida pessoal dos liderados.',
    ],
    reflectionQuestions: [
      'Meu cuidado fortalece a maturidade das pessoas em Cristo ou gera dependência?',
      'Tenho quem também cuide de mim e me acompanhe espiritualmente?',
    ],
    biblicalReferences: [
      {
        book: 'Efésios',
        chapter: '4',
        verses: '11–13',
        reference: 'Efésios 4:11–13',
        context: 'Dons ministeriais concedidos para o aperfeiçoamento dos santos.',
        relationToGift: 'Apresenta pastores e mestres voltados ao crescimento e à unidade da igreja.',
      },
      {
        book: '1 Pedro',
        chapter: '5',
        verses: '2–3',
        reference: '1 Pedro 5:2–3',
        context: 'Conselho pastoral aos presbíteros.',
        relationToGift: 'Exorta a pastorear voluntariamente, servindo de exemplo e não dominando o rebanho.',
      },
    ],
  },
  H: {
    code: 'H',
    id: 'dom-H-profecia',
    name: 'Profecia',
    shortName: 'Profecia',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'vocais',
    subgroupName: 'Dons Vocais',
    questionNumbers: DONS_OFFICIAL_MATRIX.H,
    definition:
      'Manifestação vocal do Espírito que comunica mensagens de edificação, exortação e consolação segundo a direção de Deus. Distingue-se do dom ministerial de Profeta (T).',
    motivationalText:
      'Quando exercida em amor, humildade e sujeição à Escritura, a profecia fortalece a fé, encoraja corações e alinha a comunidade.',
    characteristics: [
      'Sensibilidade para receber impressões ou mensagens que trazem direção.',
      'Realização em encorajar ou exortar pessoas com propósito edificante.',
      'Experiências confirmadas com fruto de paz e alinhamento bíblico.',
      'Zelo para que as pessoas permaneçam firmes na vontade de Deus.',
    ],
    everydayManifestations: [
      'Partilha palavras de ânimo e direção no tempo oportuno.',
      'Intercede pelas pessoas antes de transmitir qualquer exortação.',
      'Submete suas percepções ao julgamento bíblico e comunitário.',
    ],
    ministerialApplications: [
      'Intercessão e ministério de edificação em reuniões de oração.',
      'Aconselhamento com sensibilidade espiritual sob cobertura pastoral.',
      'Exortação edificante em grupos de comunhão e discipulado.',
    ],
    howToDevelop: [
      'Estude continuamente a Bíblia — toda palavra profética deve ser julgada pelas Escrituras.',
      'Pratique humildade e abertura para ser avaliado pela liderança e pela comunidade.',
      'Cultive amor genuíno (1 Coríntios 13) como ambiente indispensável do dom.',
    ],
    exerciseGuidance:
      'Toda manifestação profética deve visar edificação, exortação e consolação, com respeito à ordem e à autoridade bíblica.',
    cautionsAndPerils: [
      'Dependência excessiva da própria percepção sem validação bíblica ou pastoral.',
      'Falar com dureza, sem amor ou sem humildade para reconhecer equívocos.',
      'Orgulho espiritual, busca por destaque ou manipulação de decisões alheias.',
    ],
    reflectionQuestions: [
      'O que eu falo gera edificação, exortação e consolação ou medo e confusão?',
      'Tenho total tranquilidade em submeter minhas percepções à avaliação bíblica e pastoral?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '14',
        verses: '3, 29',
        reference: '1 Coríntios 14:3, 29',
        context: 'Orientações de Paulo sobre ordem e finalidade dos dons vocais na igreja.',
        relationToGift: 'Define o propósito da profecia (edificação, exortação e consolação) e a necessidade de julgamento responsável.',
      },
      {
        book: '1 Tessalonicenses',
        chapter: '5',
        verses: '19–21',
        reference: '1 Tessalonicenses 5:19–21',
        context: 'Equilíbrio entre abertura espiritual e discernimento.',
        relationToGift: 'Ensina a não desprezar profecias, mas examinar tudo e reter o que é bom.',
      },
    ],
  },
  I: {
    code: 'I',
    id: 'dom-I-evangelista',
    name: 'Evangelista',
    shortName: 'Evangelista',
    groupId: 'ministeriais',
    groupName: 'Dons Ministeriais (Efésios 4)',
    questionNumbers: DONS_OFFICIAL_MATRIX.I,
    definition:
      'Capacidade e paixão em anunciar com clareza e naturalidade as boas novas de Jesus Cristo a pessoas que ainda não O conhecem.',
    motivationalText:
      'Compartilhar o evangelho com respeito, clareza e compaixão é abrir portas para novos começos e reconciliação com Deus.',
    characteristics: [
      'Facilidade natural para conversar sobre Jesus com não crentes.',
      'Sensibilidade para perceber o momento oportuno de compartilhar a fé.',
      'Interesse por campanhas evangelísticas, ações externas e testemunho pessoal.',
      'Alegria em ver pessoas acolhendo o plano da salvação.',
    ],
    everydayManifestations: [
      'Constrói pontes naturais de amizade fora do círculo habitual da igreja.',
      'Explica o evangelho de forma simples, acessível e respeitosa.',
      'Conecta novos interessados ao acompanhamento e discipulado local.',
    ],
    ministerialApplications: [
      'Equipes de evangelismo urbano, pessoal e digital.',
      'Campanhas evangelísticas e ações de alcance comunitário.',
      'Treinamento da igreja para testemunho pessoal saudável.',
    ],
    howToDevelop: [
      'Escute as dúvidas e histórias das pessoas antes de falar.',
      'Trabalhe em parceria com quem tem dons de pastor e ensino para garantir o cuidado posterior.',
      'Aprofunde a capacidade de responder perguntas de forma gentil e fundamentada.',
    ],
    exerciseGuidance:
      'Anuncie sempre com mansidão e respeito, confiando que a transformação real pertence ao Espírito Santo.',
    cautionsAndPerils: [
      'Insistência invasiva ou falta de sensibilidade ao momento do ouvinte.',
      'Transformar conversões em estatísticas, metas de competição ou autopromoção.',
      'Falta de integração com o cuidado pastoral posterior.',
    ],
    reflectionQuestions: [
      'Falo de Jesus com respeito genuíno pela história da pessoa ou com pressa de convencer?',
      'Garanto que quem responde positivamente seja acolhido em discipulado?',
    ],
    biblicalReferences: [
      {
        book: 'Efésios',
        chapter: '4',
        verses: '11',
        reference: 'Efésios 4:11',
        context: 'Relação dos dons ministeriais voltados ao equipamento da igreja.',
        relationToGift: 'Apresenta o evangelista como dom dado para o avanço da fé e edificação do Corpo.',
      },
      {
        book: '2 Timóteo',
        chapter: '4',
        verses: '5',
        reference: '2 Timóteo 4:5',
        context: 'Conselho de Paulo a Timóteo no exercício ministerial.',
        relationToGift: 'Encoraja sobriedade e constância ao cumprir a obra de evangelista.',
      },
    ],
  },
  J: {
    code: 'J',
    id: 'dom-J-apostolo',
    name: 'Apóstolo',
    shortName: 'Apóstolo',
    groupId: 'ministeriais',
    groupName: 'Dons Ministeriais (Efésios 4)',
    questionNumbers: DONS_OFFICIAL_MATRIX.J,
    definition:
      'Dom ministerial de visão pioneira, envio, apoio na solução de impasses entre comunidades, intermediação de conflitos e envolvimento na fundação e estruturação de novas igrejas ou frentes.',
    motivationalText:
      'A visão pioneira e conciliadora ajuda a abrir novos caminhos para o evangelho e a fortalecer comunidades inteiras.',
    characteristics: [
      'Disposição para auxiliar na solução de problemas de outras igrejas e comunidades.',
      'Aptidão para apoiar a abertura ou estruturação de novas igrejas e frentes.',
      'Credibilidade ao levar orientações práticas que favorecem crescimento saudável.',
      'Facilidade em intermediar conflitos e discernir necessidades sem julgamento.',
    ],
    everydayManifestations: [
      'Enxerga oportunidades de expansão onde ainda não há presença organizada.',
      'Aproxima lideranças divergentes buscando reconciliação e unidade.',
      'Estrutura bases iniciais e orienta equipes pioneiras com calma.',
    ],
    ministerialApplications: [
      'Missões pioneiras e plantação de igrejas.',
      'Apoio consultivo e fortalecimento de comunidades locais.',
      'Mediação de conflitos entre equipes e frentes ministeriais.',
    ],
    howToDevelop: [
      'Cultive prestação de contas mútua e profundo espírito de humildade.',
      'Estude a eclesiologia bíblica e a história missionária.',
      'Caminhe em parceria com pastores, mestres e evangelistas locais.',
    ],
    exerciseGuidance:
      'Sirva às comunidades existentes e às novas frentes sempre com humildade, respeito à autoridade local e foco na unidade do Corpo.',
    cautionsAndPerils: [
      'Abuso de autoridade ou reivindicação de títulos por status ou autopromoção.',
      'Impor modelos próprios sem ouvir a cultura e necessidade local.',
      'Falta de prestação de contas e isolamento relacional.',
    ],
    reflectionQuestions: [
      'Busco fortalecer comunidades de forma servidora ou desejo reconhecimento pelo título?',
      'A quem presto contas sobre minhas decisões, iniciativas e postura?',
    ],
    biblicalReferences: [
      {
        book: 'Efésios',
        chapter: '4',
        verses: '11–12',
        reference: 'Efésios 4:11–12',
        context: 'Dons ministeriais para capacitar os santos.',
        relationToGift: 'Situa o ministério apostólico a serviço da edificação e maturidade do Corpo.',
      },
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '28',
        reference: '1 Coríntios 12:28',
        context: 'Diversidade e ordem dos dons colocados por Deus na igreja.',
        relationToGift: 'Contextualiza o envio e a função estruturante na comunidade cristã.',
      },
    ],
  },
  K: {
    code: 'K',
    id: 'dom-K-interpretacao-linguas',
    name: 'Interpretação de línguas',
    shortName: 'Interpretação',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'vocais',
    subgroupName: 'Dons Vocais',
    questionNumbers: DONS_OFFICIAL_MATRIX.K,
    definition:
      'Capacidade concedida pelo Espírito Santo para tornar compreensível uma mensagem dada em variedade de línguas, visando à edificação da igreja.',
    motivationalText:
      'Traduzir com clareza o sentido espiritual de uma mensagem em línguas permite que toda a comunidade participe, compreenda e seja edificada.',
    characteristics: [
      'Desejo de orar por interpretação quando alguém fala em línguas.',
      'Compreensão espiritual do sentido transmitido em línguas.',
      'Disposição para interpretar publicamente com ordem e responsabilidade.',
      'Preocupação central com a edificação coletiva do Corpo de Cristo.',
    ],
    everydayManifestations: [
      'Mantém postura de oração e discernimento em reuniões comunitárias.',
      'Aguarda o momento oportuno e respeita a direção da liderança local.',
      'Expressa a interpretação de forma clara e coerente com a Bíblia.',
    ],
    ministerialApplications: [
      'Reuniões de oração e adoração em contexto comunitário.',
      'Apoio ao exercício ordenado dos dons vocais junto à liderança.',
    ],
    howToDevelop: [
      'Cultive comunhão com Deus, estudo bíblico e sujeição às orientações de 1 Coríntios 14.',
      'Busque confirmar com pastores e líderes maduros o fruto das interpretações.',
    ],
    exerciseGuidance:
      'Priorize sempre a clareza, a decência e a ordem, nunca forçando interpretações nem competindo por atenção.',
    cautionsAndPerils: [
      'Confundir imaginação pessoal com interpretação espiritual genuína.',
      'Exercer o dom fora da ordem comunitária ou sem alinhamento pastoral.',
      'Autopromoção ou busca por destaque público.',
    ],
    reflectionQuestions: [
      'Busco a interpretação para edificar a igreja ou para me sentir notado?',
      'Respeito prontamente a direção da liderança local sobre ordem no culto?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '10',
        reference: '1 Coríntios 12:10',
        context: 'Enumeração dos dons espirituais concedidos pelo mesmo Espírito.',
        relationToGift: 'Lista expressamente o dom de interpretação de línguas.',
      },
      {
        book: '1 Coríntios',
        chapter: '14',
        verses: '13, 27–28',
        reference: '1 Coríntios 14:13, 27–28',
        context: 'Instruções práticas para a edificação e ordem na assembleia.',
        relationToGift: 'Orienta orar por interpretação e manter ordem quando houver manifestação pública.',
      },
    ],
  },
  L: {
    code: 'L',
    id: 'dom-L-variedade-linguas',
    name: 'Variedade de línguas',
    shortName: 'Línguas',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'vocais',
    subgroupName: 'Dons Vocais',
    questionNumbers: DONS_OFFICIAL_MATRIX.L,
    definition:
      'Manifestação vocal do Espírito que permite adorar, orar e expressar mistérios a Deus em línguas não aprendidas naturalmente, buscando edificação pessoal e, com interpretação, coletiva.',
    motivationalText:
      'A oração devocional humilde aprofunda a comunhão com Deus e deve caminhar lado a lado com amor, discernimento e respeito à ordem na igreja.',
    characteristics: [
      'Realização e liberdade espiritual em orar e adorar em novas línguas.',
      'Valorização do ambiente de oração e comunhão espiritual.',
      'Consciência de que a manifestação pública exige interpretação para edificar a todos.',
    ],
    everydayManifestations: [
      'Pratica oração em línguas na devoção pessoal ou em grupos de oração.',
      'Mantém respeito às diferentes expressões de culto dentro da igreja.',
      'Busca que toda manifestação seja acompanhada de amor e compreensão.',
    ],
    ministerialApplications: [
      'Grupos de intercessão e devocionais.',
      'Apoio espiritual em reuniões de oração conduzidas com ordem bíblica.',
    ],
    howToDevelop: [
      'Equilibre oração no espírito com oração consciente e entendimento (1 Coríntios 14:15).',
      'Peça discernimento e interpretação quando em ambiente público.',
      'Estude o capítulo 14 de 1 Coríntios para manter equilíbrio comunitário.',
    ],
    exerciseGuidance:
      'Exercite sempre com humildade e amor, respeitando os presentes e seguindo o princípio bíblico de ordem e inteligibilidade no culto público.',
    cautionsAndPerils: [
      'Tratar a manifestação de línguas como medida de superioridade ou maturidade espiritual.',
      'Desrespeitar a ordem da assembleia ou falar publicamente sem interpretação.',
      'Falta de amor ou julgamento contra irmãos que não manifestam o mesmo dom.',
    ],
    reflectionQuestions: [
      'Meu exercício desse dom promove humildade e amor para com todos os irmãos?',
      'Tenho equilibrado devoção em espírito com estudo e compreensão da Palavra?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '10',
        reference: '1 Coríntios 12:10',
        context: 'Relação dos dons distribuídos pelo Espírito Santo.',
        relationToGift: 'Cita explicitamente a variedade de línguas entre os dons espirituais.',
      },
      {
        book: '1 Coríntios',
        chapter: '14',
        verses: '2, 15, 27–28, 40',
        reference: '1 Coríntios 14:2, 15, 27–28, 40',
        context: 'Equilíbrio entre edificação pessoal e ordem coletiva no culto.',
        relationToGift: 'Estabelece diretrizes claras de oração com espírito e entendimento e ordem pública.',
      },
    ],
  },
  M: {
    code: 'M',
    id: 'dom-M-cura',
    name: 'Cura',
    shortName: 'Cura',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'poder',
    subgroupName: 'Dons de Poder',
    questionNumbers: DONS_OFFICIAL_MATRIX.M,
    definition:
      'Manifestação do poder e da compaixão de Deus por meio da oração pela restauração física ou emocional de pessoas enfermas, sempre dependente da soberania divina.',
    motivationalText:
      'Orar pelos que sofrem revela compaixão ativa e confiança na bondade de Deus, sem jamais substituir o cuidado médico responsável.',
    characteristics: [
      'Realização genuína ao interceder e ver a restauração da saúde de alguém.',
      'Atração e prontidão para orar por enfermos físicos e emocionais.',
      'Zelo em orar de forma específica e compassiva por cada necessidade.',
    ],
    everydayManifestations: [
      'Oferece oração respeitosa e encorajadora para doentes e familiares.',
      'Intercede tanto por restauração física quanto por alívio emocional.',
      'Acompanha o cuidado com presença amorosa e responsabilidade prática.',
    ],
    ministerialApplications: [
      'Intercessão e visitação a enfermos.',
      'Equipes de apoio em oração em cultos e encontros.',
      'Acompanhamento de pessoas em recuperação física ou emocional.',
    ],
    howToDevelop: [
      'Mantenha vida de oração humilde, compaixão prática e submissão à vontade soberana de Deus.',
      'Incentive sempre o acompanhamento médico e terapêutico responsável.',
    ],
    exerciseGuidance:
      'Ore com fé e amor, atribuindo toda honra exclusivamente a Deus e nunca desaconselhando tratamentos médicos.',
    cautionsAndPerils: [
      'Atribuir culpa ou falta de fé à pessoa que ainda não foi curada.',
      'Desencorajar cuidados médicos, exames ou medicações necessárias.',
      'Autopromoção ou presunção de controlar o tempo e a forma da ação divina.',
    ],
    reflectionQuestions: [
      'Quando oro por enfermos, mantenho humildade diante da soberania de Deus?',
      'Apoio e respeito integralmente os cuidados médicos e emocionais das pessoas?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '9',
        reference: '1 Coríntios 12:9',
        context: 'Distribuição soberana dos dons de poder pelo Espírito.',
        relationToGift: 'Menciona os dons de curar como manifestação do mesmo Espírito.',
      },
      {
        book: 'Tiago',
        chapter: '5',
        verses: '14–16',
        reference: 'Tiago 5:14–16',
        context: 'Prática comunitária de oração pelos enfermos.',
        relationToGift: 'Une intercessão, humildade, comunhão e cuidado com quem está doente.',
      },
    ],
  },
  N: {
    code: 'N',
    id: 'dom-N-operacao-milagres',
    name: 'Operação de milagres',
    shortName: 'Milagres',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'poder',
    subgroupName: 'Dons de Poder',
    questionNumbers: DONS_OFFICIAL_MATRIX.N,
    definition:
      'Manifestação extraordinária do poder soberano de Deus por meio de sinais e intervenções sobrenaturais que glorificam a Cristo e confirmam Sua obra.',
    motivationalText:
      'A ação extraordinária de Deus lembra à igreja que o Senhor permanece vivo, soberano e poderoso além dos limites humanos.',
    characteristics: [
      'Prontidão e convicção ao orar por sinais e causas que superam recursos humanos.',
      'Experiências marcantes de resposta e transformação em oração.',
      'Expectativa reverente diante da grandeza e soberania de Deus.',
    ],
    everydayManifestations: [
      'Clama por intervenção divina diante de situações humanamente sem saída.',
      'Encoraja a fé da comunidade ao testemunhar respostas com sobriedade.',
    ],
    ministerialApplications: [
      'Frentes de intercessão e oração em momentos críticos.',
      'Apoio espiritual a missões e desafios de grande complexidade.',
    ],
    howToDevelop: [
      'Aprofunde a humildade, o temor a Deus e a fidelidade bíblica.',
      'Relate testemunhos com veracidade rigorosa e total foco na glória de Deus.',
    ],
    exerciseGuidance:
      'Reconheça sempre que nenhum ser humano produz milagres por mérito próprio; toda ação extraordinária pertence exclusivamente a Deus.',
    cautionsAndPerils: [
      'Sensacionalismo, exageros em relatos ou busca por espetáculo.',
      'Orgulho espiritual ou tentativa de se colocar como fonte do poder.',
      'Negligenciar sabedoria, diligência e meios naturais disponíveis.',
    ],
    reflectionQuestions: [
      'Meus relatos e orações apontam exclusivamente para Deus com sobriedade e verdade?',
      'Tenho unido fé no sobrenatural com responsabilidade prática?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '10',
        reference: '1 Coríntios 12:10',
        context: 'Dons de poder concedidos para o proveito comum da igreja.',
        relationToGift: 'Identifica a operação de milagres entre os dons do Espírito.',
      },
      {
        book: 'Hebreus',
        chapter: '2',
        verses: '4',
        reference: 'Hebreus 2:4',
        context: 'Testemunho de Deus acompanhando a pregação do evangelho.',
        relationToGift: 'Enfatiza que sinais e maravilhas procedem da vontade soberana de Deus.',
      },
    ],
  },
  O: {
    code: 'O',
    id: 'dom-O-fe',
    name: 'Fé',
    shortName: 'Fé',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'poder',
    subgroupName: 'Dons de Poder',
    questionNumbers: DONS_OFFICIAL_MATRIX.O,
    definition:
      'Confiança extraordinária e inabalável nas promessas e no caráter de Deus para ousar, perseverar e avançar em projetos alinhados à Sua vontade diante de grandes riscos ou aparentes impossibilidades.',
    motivationalText:
      'Enxergar além das limitações presentes com confiança madura em Deus sustenta sonhos grandes e inspira coragem em toda a comunidade.',
    characteristics: [
      'Coragem de iniciar e perseverar em projetos de Deus mesmo diante de incertezas.',
      'Convicção serena nas promessas divinas apesar de evidências contrárias.',
      'Disposição para orar e trabalhar em frentes consideradas impossíveis.',
      'Capacidade de inspirar perseverança em quem está desanimando.',
    ],
    everydayManifestations: [
      'Mantém serenidade e esperança quando circunstâncias pressionam.',
      'Dá passos de coragem após oração e discernimento responsável.',
      'Sustenta equipes em projetos de longo prazo e alto desafio.',
    ],
    ministerialApplications: [
      'Implantação de novos projetos, ações sociais e frentes missionárias.',
      'Intercessão perseverante por causas estratégicas.',
      'Apoio a lideranças em momentos de decisão e transição.',
    ],
    howToDevelop: [
      'Alimente a fé continuamente na Palavra de Deus (Romanos 10:17).',
      'Equilibre ousadia com planejamento responsável e escuta de conselheiros maduros.',
    ],
    exerciseGuidance:
      'Confirme se o passo desejado nasce de direção de Deus e responsabilidade comunitária, e não de impulsividade.',
    cautionsAndPerils: [
      'Confundir fé com imprudência, negação da realidade ou presunção.',
      'Subestimar riscos reais e ignorar conselhos sábios de terceiros.',
      'Desvalorizar irmãos que agem com maior cautela.',
    ],
    reflectionQuestions: [
      'Minha ousadia está apoiada na Palavra e em conselho sábio ou apenas em impulso pessoal?',
      'Consigo respeitar e caminhar em paz com pessoas mais prudentes e analíticas?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '9',
        reference: '1 Coríntios 12:9',
        context: 'Dons concedidos pelo Espírito no Corpo de Cristo.',
        relationToGift: 'Apresenta a fé como dom especial além da fé salvadora comum a todos os cristãos.',
      },
      {
        book: 'Hebreus',
        chapter: '11',
        verses: '1, 6',
        reference: 'Hebreus 11:1, 6',
        context: 'Capítulo sobre a firme confiança nas promessas de Deus.',
        relationToGift: 'Descreve a convicção firme que sustenta ações diante do que ainda não se vê.',
      },
    ],
  },
  P: {
    code: 'P',
    id: 'dom-P-discernimento-espirito',
    name: 'Discernimento de espírito',
    shortName: 'Discernimento',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'revelacao',
    subgroupName: 'Dons de Revelação',
    questionNumbers: DONS_OFFICIAL_MATRIX.P,
    definition:
      'Capacidade de distinguir com clareza a origem espiritual de ensinos, palavras, motivações ou aflições — separando o que vem de Deus, do humano ou do maligno.',
    motivationalText:
      'Discernir com humildade e fundamento bíblico protege a igreja de desvios e ajuda a cuidar de quem sofre por trás das aparências.',
    characteristics: [
      'Capacidade de verificar se ensinos e palavras estão de acordo com a Bíblia.',
      'Sensibilidade para perceber incongruências entre discurso espiritual e motivações.',
      'Atenção para notar sofrimento oculto por trás de aparências.',
      'Percepção quanto a influências espirituais adversas.',
    ],
    everydayManifestations: [
      'Avalia ensinos e propostas à luz das Escrituras com calma.',
      'Protege grupos de promessas enganosas ou manipulações emocionais.',
      'Oferece escuta sensível a quem tenta esconder dor emocional ou espiritual.',
    ],
    ministerialApplications: [
      'Apoio pastoral na avaliação de ensinos e projetos.',
      'Equipes de aconselhamento, cuidado e intercessão.',
      'Acolhimento discreto de pessoas em sofrimento espiritual.',
    ],
    howToDevelop: [
      'Conheça profundamente as Escrituras — elas são o parâmetro supremo de discernimento.',
      'Submeta impressões a outros líderes maduros antes de qualquer conclusão.',
      'Cultive compaixão para que o discernimento sirva para proteger e restaurar, não acusar.',
    ],
    exerciseGuidance:
      'Teste toda percepção na Palavra e na comunidade; use o discernimento com serenidade, sigilo e espírito restaurador.',
    cautionsAndPerils: [
      'Confundir desconfiança pessoal, viés ou preconceito com discernimento espiritual.',
      'Espírito crítico, acusador ou paranoico em relação às pessoas.',
      'Atribuir causas espirituais a quadros que demandam avaliação médica ou psicológica.',
    ],
    reflectionQuestions: [
      'Meu discernimento me leva a orar e proteger com amor ou a julgar rapidamente?',
      'Tenho humildade para admitir quando uma impressão pessoal estava equivocada?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '10',
        reference: '1 Coríntios 12:10',
        context: 'Dons de revelação na lista de 1 Coríntios 12.',
        relationToGift: 'Apresenta o discernimento de espíritos como proteção e sabedoria ao Corpo.',
      },
      {
        book: '1 João',
        chapter: '4',
        verses: '1',
        reference: '1 João 4:1',
        context: 'Exortação para testar ensinos diante da verdade sobre Cristo.',
        relationToGift: 'Estabelece a responsabilidade de provar os espíritos segundo o evangelho.',
      },
    ],
  },
  Q: {
    code: 'Q',
    id: 'dom-Q-palavra-conhecimento',
    name: 'Palavra de conhecimento',
    shortName: 'Pal. Conhecimento',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'revelacao',
    subgroupName: 'Dons de Revelação',
    questionNumbers: DONS_OFFICIAL_MATRIX.Q,
    definition:
      'Revelação pontual dada por Deus para compreender verdades bíblicas ou transmitir uma mensagem clara e pertinente para uma situação concreta.',
    motivationalText:
      'A luz trazida pela Palavra e pelo Espírito esclarece situações difíceis e abre caminho para entendimento, cura e arrependimento.',
    characteristics: [
      'Experiências em transmitir mensagens claras de Deus para situações concretas.',
      'Interesse em desvendar significados bíblicos aplicados ao cotidiano.',
      'Disposição em falar a verdade mesmo quando exige franqueza amorosa.',
      'Sensibilidade a sonhos, impressões ou compreensões submetidas à Escritura.',
    ],
    everydayManifestations: [
      'Partilha insights bíblicos relevantes diante de impasses específicos.',
      'Oferece orientações claras e serenas em momentos de confusão.',
      'Mantém abertura para que toda percepção seja testada na Bíblia.',
    ],
    ministerialApplications: [
      'Apoio em estudos bíblicos e grupos de intercessão.',
      'Aconselhamento com acompanhamento pastoral.',
      'Mentoria de pessoas buscando clareza em decisões.',
    ],
    howToDevelop: [
      'Dedique-se ao estudo diário da Bíblia com reverência e rigor.',
      'Submeta impressões, sonhos ou visões sempre às Escrituras e à liderança madura.',
    ],
    exerciseGuidance:
      'Transmita qualquer orientação com tato, amor e humildade, dando liberdade para que a pessoa confirme diante de Deus.',
    cautionsAndPerils: [
      'Dependência excessiva de percepções subjetivas sem confirmação bíblica.',
      'Orgulho espiritual por acreditar que se possui entendimento exclusivo.',
      'Falar verdades de modo duro ou imprudente sem cuidado pastoral.',
    ],
    reflectionQuestions: [
      'Eu avalio minhas impressões à luz da Bíblia antes de compartilhá-las?',
      'A forma como comunico favorece paz e clareza ou constrangimento?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '8',
        reference: '1 Coríntios 12:8',
        context: 'Dons de revelação distribuídos pelo Espírito Santo.',
        relationToGift: 'Cita expressamente a palavra do conhecimento como manifestação para o bem comum.',
      },
      {
        book: '1 Coríntios',
        chapter: '13',
        verses: '2, 9',
        reference: '1 Coríntios 13:2, 9',
        context: 'Supremacia do amor sobre o exercício isolado dos dons.',
        relationToGift: 'Lembra que conhecemos em parte e que conhecimento sem amor nada aproveita.',
      },
    ],
  },
  R: {
    code: 'R',
    id: 'dom-R-palavra-sabedoria',
    name: 'Palavra de sabedoria',
    shortName: 'Pal. Sabedoria',
    groupId: 'espirituais',
    groupName: 'Dons Espirituais (1 Coríntios 12)',
    subgroupId: 'revelacao',
    subgroupName: 'Dons de Revelação',
    questionNumbers: DONS_OFFICIAL_MATRIX.R,
    definition:
      'Aplicação inspirada da verdade e da direção de Deus para solucionar problemas complexos, orientar decisões e auxiliar pessoas diante de situações futuras ou desafiadoras.',
    motivationalText:
      'A sabedoria que vem do alto traz paz, clareza e justiça para atravessar dilemas que pareciam sem saída.',
    characteristics: [
      'Facilidade em encontrar soluções equilibradas para situações difíceis.',
      'Compreensão profunda das verdades bíblicas aplicada a casos reais.',
      'Sensibilidade para aconselhar com prudência diante de cenários futuros.',
      'Referência procurada por pessoas com problemas complicados.',
    ],
    everydayManifestations: [
      'Traduz princípios bíblicos em passos concretos para escolhas delicadas.',
      'Desarma conflitos oferecendo caminhos justos e pacíficos.',
      'Ajuda equipes a tomarem decisões pensando nas consequências de longo prazo.',
    ],
    ministerialApplications: [
      'Conselhos e apoio estratégico a lideranças e igrejas.',
      'Aconselhamento pastoral e mediação de impasses complexos.',
      'Mentoria de decisões vocacionais, familiares e comunitárias.',
    ],
    howToDevelop: [
      'Peça sabedoria a Deus diariamente (Tiago 1:5) e cultive temor ao Senhor.',
      'Ouça múltiplos lados antes de oferecer orientação.',
      'Estude a literatura de sabedoria bíblica (Provérbios, Eclesiastes, Tiago).',
    ],
    exerciseGuidance:
      'Ofereça direção com mansidão, pureza e disposição pacificadora, jamais impondo suas soluções.',
    cautionsAndPerils: [
      'Confundir astúcia humana ou opinião própria com sabedoria espiritual.',
      'Orgulho intelectual e dificuldade em ouvir opiniões diferentes.',
      'Fazer afirmações categóricas sobre o futuro sem humildade e cautela.',
    ],
    reflectionQuestions: [
      'As soluções que sugiro refletem os frutos da sabedoria do alto — paz, pureza e mansidão?',
      'Consigo reconhecer quando não sei a resposta para um dilema?',
    ],
    biblicalReferences: [
      {
        book: '1 Coríntios',
        chapter: '12',
        verses: '8',
        reference: '1 Coríntios 12:8',
        context: 'Primeiro dom mencionado na lista de 1 Coríntios 12.',
        relationToGift: 'Apresenta a palavra da sabedoria concedida pelo Espírito para o proveito comum.',
      },
      {
        book: 'Tiago',
        chapter: '3',
        verses: '17',
        reference: 'Tiago 3:17',
        context: 'Contraste entre sabedoria terrena e sabedoria do alto.',
        relationToGift: 'Descreve o caráter moral e relacional da verdadeira sabedoria de Deus.',
      },
    ],
  },
  S: {
    code: 'S',
    id: 'dom-S-mestre',
    name: 'Mestre',
    shortName: 'Mestre',
    groupId: 'ministeriais',
    groupName: 'Dons Ministeriais (Efésios 4)',
    questionNumbers: DONS_OFFICIAL_MATRIX.S,
    definition:
      'Dom ministerial focado em aprofundar, desvendar e transmitir sistematicamente as verdades bíblicas para o amadurecimento e a solidez doutrinária do Corpo de Cristo. Distingue-se do dom operacional de Ensino (E).',
    motivationalText:
      'Aprofundar as Escrituras com fidelidade e clareza equipa a igreja para crescer firme, discernir erros e viver o evangelho com raízes profundas.',
    characteristics: [
      'Dedicação diária ao estudo profundo das Escrituras e de seus sentidos.',
      'Facilidade intuitiva e fundamentada em compreender e expor verdades bíblicas.',
      'Impacto visível de clareza e transformação em quem acompanha seus ensinamentos.',
      'Senso de responsabilidade ministerial em formar crentes maduros na fé.',
    ],
    everydayManifestations: [
      'Conecta textos bíblicos de diferentes livros iluminando o plano redentor.',
      'Ajuda a comunidade a firmar convicções saudáveis e evitar desvios doutrinários.',
      'Prepara e acompanha discípulos e outros ensinadores.',
    ],
    ministerialApplications: [
      'Formação bíblica avançada e capacitação de professores.',
      'Elaboração de currículos de discipulado e escolas bíblicas.',
      'Fundamentação doutrinária e mentoria de líderes.',
    ],
    howToDevelop: [
      'Una estudo bíblico rigoroso à vida devocional intensa.',
      'Busque comunhão constante com pastores e mestres maduros para revisão e prestação de contas.',
      'Mantenha o foco na edificação e na prática do amor, não apenas em erudição.',
    ],
    exerciseGuidance:
      'Ensine fielmente toda a Escritura com humildade, simplicidade e coerência de vida, preparando outros para também ensinarem.',
    cautionsAndPerils: [
      'Erudição distante da vida comunitária ou frieza espiritual.',
      'Orgulho doutrinário, dogmatismo em questões secundárias e falta de mansidão.',
      'Usar o púlpito ou a cátedra para autopromoção ou disputas estéreis.',
    ],
    reflectionQuestions: [
      'Meu estudo bíblico tem gerado mais amor, humildade e serviço na minha própria vida?',
      'Estou preparando outras pessoas para compreenderem a Palavra por si mesmas?',
    ],
    biblicalReferences: [
      {
        book: 'Efésios',
        chapter: '4',
        verses: '11–14',
        reference: 'Efésios 4:11–14',
        context: 'Dons ministeriais para a maturidade e estabilidade doutrinária da igreja.',
        relationToGift: 'Mostra os mestres atuando para que o Corpo não seja levado por todo vento de doutrina.',
      },
      {
        book: '2 Timóteo',
        chapter: '2',
        verses: '2, 15',
        reference: '2 Timóteo 2:2, 15',
        context: 'Formação de obreiros fiéis e manejo correto da Palavra.',
        relationToGift: 'Orienta a manejar bem a palavra da verdade e multiplicar ensinadores fiéis.',
      },
    ],
  },
  T: {
    code: 'T',
    id: 'dom-T-profeta',
    name: 'Profeta',
    shortName: 'Profeta',
    groupId: 'ministeriais',
    groupName: 'Dons Ministeriais (Efésios 4)',
    questionNumbers: DONS_OFFICIAL_MATRIX.T,
    definition:
      'Dom ministerial caracterizado por sensibilidade firme à voz e à vontade de Deus, comunicação franca e corajosa da verdade e zelo ético em prol do alinhamento do Corpo de Cristo. Distingue-se do dom espiritual de Profecia (H).',
    motivationalText:
      'Chamar a comunidade ao alinhamento com o coração de Deus exige coragem, integridade inegociável e profunda compaixão.',
    characteristics: [
      'Comunicação franca, incisiva e persuasiva ao encarar problemas de frente.',
      'Senso profundo de certo e errado e rejeição firme à mentira.',
      'Coragem em confrontar desvios em defesa do plano e da vontade de Deus.',
      'Sensibilidade persistente em buscar e transmitir a direção divina.',
    ],
    everydayManifestations: [
      'Não se omite diante de injustiças, enganos ou incoerências morais.',
      'Conduz conversas difíceis buscando arrependimento e restauração.',
      'Desperta a comunidade para manter fidelidade e propósito.',
    ],
    ministerialApplications: [
      'Acompanhamento de lideranças com conselho íntegro e prestação de contas.',
      'Intercessão e alinhamento estratégico junto ao conselho pastoral.',
      'Ministério de exortação e despertar espiritual sob cobertura.',
    ],
    howToDevelop: [
      'Pratique combinar franqueza com mansidão, empatia e tempo de oração antes de falar.',
      'Submeta seu ministério à autoridade bíblica e ao conselho de líderes maduros.',
      'Cuidado para não agir como juiz solitário.',
    ],
    exerciseGuidance:
      'Fale sempre a verdade em amor (Efésios 4:15), lembrando que o confronto bíblico busca restauração e nunca destruição.',
    cautionsAndPerils: [
      'Dureza, intolerância, agressividade ou falta de amor no trato com pessoas.',
      'Orgulho espiritual e recusa em ser corrigido ou prestar contas.',
      'Isolamento em postura de "único fiel" ou abuso de autoridade.',
    ],
    reflectionQuestions: [
      'Quando confronto um erro, meu coração deseja restaurar a pessoa ou provar que estou certo?',
      'Aceito com mansidão quando outros líderes avaliam ou corrigem minha postura?',
    ],
    biblicalReferences: [
      {
        book: 'Efésios',
        chapter: '4',
        verses: '11–15',
        reference: 'Efésios 4:11–15',
        context: 'Dons ministeriais exercidos para maturidade em amor.',
        relationToGift: 'Apresenta o profeta junto aos demais dons ministeriais e destaca falar a verdade em amor.',
      },
      {
        book: 'Amós',
        chapter: '3',
        verses: '7–8',
        reference: 'Amós 3:7–8',
        context: 'Natureza da vocação profética no Antigo Testamento.',
        relationToGift: 'Contextualiza a sensibilidade à palavra do Senhor unida à responsabilidade ética.',
      },
    ],
  },
};

export const DONS_ORDERED_CODES: DomCode[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T',
];

export const DONS_QUESTIONS: QuestionDefinition[] = DONS_RAW_QUESTIONS.map((q) => ({
  id: `dons-q${q.number}`,
  order: q.number,
  text: q.text,
  dimensionId: DONS_METADATA[QUESTION_TO_DOM_MAP[q.number]].id,
  options: DONS_LIKERT_OPTIONS,
}));

export const donsEspirituaisConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Leia cada afirmação com serenidade e responda conforme sua experiência real atual — não segundo o que gostaria que fosse. Cada questão aceita apenas uma resposta na escala de 0 a 3.',
  timeframe: 'Experiência e prática espiritual atual',
  defaultOptions: DONS_LIKERT_OPTIONS,
  questions: DONS_QUESTIONS,
  dimensions: DONS_ORDERED_CODES.map((code) => {
    const meta = DONS_METADATA[code];
    return {
      id: meta.id,
      name: `${meta.code} · ${meta.name}`,
      shortName: meta.name,
      minScore: 0,
      maxScore: 15,
      questionIds: meta.questionNumbers.map((n) => `dons-q${n}`),
      description: meta.definition,
      bands: DONS_INTERPRETATION_BANDS.map((b) => ({
        id: b.id,
        min: b.min,
        max: b.max,
        label: b.label,
        tone: b.tone,
      })),
    };
  }),
  scoringMode: 'dons_espirituais',
  missingPolicy: {
    strategy: 'require-complete',
  },
};

/**
 * Exemplos de complementaridades possíveis (não são fórmulas obrigatórias nem bíblicas).
 */
export const DONS_COMPLEMENTARITY_PAIRS: Array<{
  codes: [DomCode, DomCode];
  title: string;
  synergy: string;
  attention: string;
}> = [
  {
    codes: ['C', 'F'],
    title: 'Liderança e Serviço',
    synergy:
      'Unir direção e disposição prática cria liderança pelo exemplo, capaz de organizar equipes sem se afastar das tarefas do dia a dia.',
    attention: 'Cuidado para não centralizar planejamento e execução ao mesmo tempo até a exaustão.',
  },
  {
    codes: ['G', 'B'],
    title: 'Pastor e Misericórdia',
    synergy:
      'Acompanhamento contínuo aliado à compaixão prática produz um ambiente de acolhimento profundo para famílias e pessoas fragilizadas.',
    attention: 'Estabeleça limites saudáveis para não absorver todas as dores e evitar conversas firmes quando necessárias.',
  },
  {
    codes: ['E', 'Q'],
    title: 'Ensino e Palavra de Conhecimento',
    synergy:
      'Didática organizada somada à sensibilidade em situações concretas ajuda a transformar estudo bíblico em orientação clara e aplicável.',
    attention: 'Submeta toda impressão pessoal às Escrituras e evite transformar conhecimento em orgulho.',
  },
  {
    codes: ['R', 'D'],
    title: 'Palavra de Sabedoria e Aconselhamento',
    synergy:
      'Escuta acolhedora combinada com prudência prática favorece decisões equilibradas diante de dilemas delicados.',
    attention: 'Evite criar dependência emocional ou substituir acompanhamento técnico em demandas clínicas.',
  },
  {
    codes: ['I', 'O'],
    title: 'Evangelista e Fé',
    synergy:
      'Paixão em anunciar o evangelho unida à confiança firme em Deus impulsiona iniciativas missionárias corajosas.',
    attention: 'Mantenha conexão próxima com pastores e ensinadores para garantir cuidado contínuo aos novos convertidos.',
  },
  {
    codes: ['H', 'P'],
    title: 'Profecia e Discernimento de Espírito',
    synergy:
      'Comunicação edificante acompanhada de senso crítico bíblico traz equilíbrio, proteção e responsabilidade espiritual ao grupo.',
    attention: 'Teste sempre toda impressão em comunidade, com mansidão e sem espírito acusador.',
  },
  {
    codes: ['A', 'B'],
    title: 'Generosidade e Misericórdia',
    synergy:
      'Compaixão aliada à disposição em repartir recursos transforma empatia em socorro imediato e concreto.',
    attention: 'Atue com discernimento e discrição para não fomentar dependência ou esgotar recursos próprios.',
  },
];

/**
 * Os 10 cuidados e alertas de maturidade (Capítulo 7).
 */
export const DONS_MATURITY_CAUTIONS: Array<{
  title: string;
  description: string;
  biblicalRef: string;
}> = [
  {
    title: 'Orgulho espiritual',
    description: 'Considerar-se superior ou mais espiritual pela intensidade ou visibilidade de um dom.',
    biblicalRef: '1 Coríntios 4:7',
  },
  {
    title: 'Autopromoção',
    description: 'Usar capacidades espirituais para atrair aplauso, títulos ou posição pessoal.',
    biblicalRef: 'Mateus 6:1',
  },
  {
    title: 'Falta de amor',
    description: 'Exercer qualquer dom com frieza, dureza ou indiferença às pessoas.',
    biblicalRef: '1 Coríntios 13:1–3',
  },
  {
    title: 'Abuso de autoridade',
    description: 'Usar liderança, profecia ou cuidado pastoral para controlar escolhas e consciências.',
    biblicalRef: '1 Pedro 5:3',
  },
  {
    title: 'Falta de discernimento',
    description: 'Aceitar toda impressão ou ensino sem confrontá-lo com a Escritura.',
    biblicalRef: '1 Tessalonicenses 5:21',
  },
  {
    title: 'Dependência excessiva da própria percepção',
    description: 'Confiar isoladamente no que se sente ou pensa sem ouvir líderes e comunidade.',
    biblicalRef: 'Provérbios 11:14',
  },
  {
    title: 'Falta de equilíbrio emocional',
    description: 'Reagir de forma impulsiva, ansiosa ou rígida sob conflitos ou frustrações ministeriais.',
    biblicalRef: 'Gálatas 5:22–23',
  },
  {
    title: 'Excesso de envolvimento com os problemas dos outros',
    description: 'Absorver dores alheias sem limites claros, descanso ou rede de apoio.',
    biblicalRef: 'Gálatas 6:2, 5',
  },
  {
    title: 'Busca por reconhecimento',
    description: 'Desanimar ou ressentir-se quando o serviço ocorre nos bastidores sem elogios.',
    biblicalRef: 'Colossenses 3:23–24',
  },
  {
    title: 'Falta de responsabilidade no exercício ministerial',
    description: 'Atuar sem constância, prestação de contas, preparo ou cuidado com o impacto nos outros.',
    biblicalRef: '1 Coríntios 14:40',
  },
];

/**
 * Possibilidades ministeriais (Capítulo 8 — caminhos a investigar, não designações automáticas).
 */
export const DONS_MINISTERIAL_PATHS: Array<{
  title: string;
  description: string;
  relatedCodes: DomCode[];
}> = [
  { title: 'Ensino bíblico', description: 'Classes, estudos temáticos e formação doutrinária.', relatedCodes: ['E', 'S', 'Q'] },
  { title: 'Discipulado', description: 'Acompanhamento individual ou em pequenos grupos para amadurecimento.', relatedCodes: ['G', 'D', 'E', 'S'] },
  { title: 'Evangelismo', description: 'Testemunho pessoal, campanhas externas e acolhimento de visitantes.', relatedCodes: ['I', 'O'] },
  { title: 'Intercessão', description: 'Oração constante por enfermos, causas, lideranças e missões.', relatedCodes: ['O', 'M', 'N', 'L', 'K', 'H'] },
  { title: 'Aconselhamento', description: 'Escuta acolhedora e orientação bíblica em decisões e dilemas.', relatedCodes: ['D', 'R', 'G'] },
  { title: 'Acompanhamento pastoral', description: 'Cuidado contínuo de famílias, novos membros e momentos de crise.', relatedCodes: ['G', 'B', 'D'] },
  { title: 'Liderança de ministérios', description: 'Coordenação de equipes, metas, recursos e serviço organizado.', relatedCodes: ['C', 'J', 'R'] },
  { title: 'Projetos sociais', description: 'Apoio material, organização e assistência a pessoas vulneráveis.', relatedCodes: ['A', 'B', 'F', 'C'] },
  { title: 'Missões', description: 'Plantação de igrejas, sustento financeiro e apoio transcultural.', relatedCodes: ['J', 'I', 'A', 'O'] },
  { title: 'Visitação', description: 'Presença em lares, hospitais e locais de apoio com consolo prático.', relatedCodes: ['B', 'G', 'M', 'D'] },
  { title: 'Serviço e apoio à igreja', description: 'Diaconia, logística, manutenção e suporte nos bastidores.', relatedCodes: ['F', 'C', 'A'] },
  { title: 'Formação de novos líderes', description: 'Mentoria, capacitação prática e acompanhamento de novas gerações.', relatedCodes: ['C', 'S', 'E', 'J', 'T'] },
];

/**
 * As 5 perguntas originais de avaliação pessoal (página 78 da Apostila).
 */
export const DONS_PAGE_78_REFLECTION_QUESTIONS: Array<{
  id: string;
  order: number;
  text: string;
  placeholder: string;
}> = [
  {
    id: 'q1',
    order: 1,
    text: 'O que aprendi na Escola de Dons que despertou o dom que há em mim?',
    placeholder: 'Registre os aprendizados, percepções ou confirmações que mais tocaram sua jornada...',
  },
  {
    id: 'q2',
    order: 2,
    text: 'O que pretendo fazer agora que descobri e/ou reafirmei meus dons?',
    placeholder: 'Descreva decisões concretas e próximos passos de serviço e aprendizado...',
  },
  {
    id: 'q3',
    order: 3,
    text: 'Que dons aparecem no resultado do teste de dons?',
    placeholder: 'Liste os dons com maior identificação e também aqueles que você deseja observar melhor...',
  },
  {
    id: 'q4',
    order: 4,
    text: 'Em que áreas ministeriais eu gostaria de usar esses dons?',
    placeholder: 'Anote frentes da igreja local ou comunidade onde você imagina servir...',
  },
  {
    id: 'q5',
    order: 5,
    text: 'Quais são minhas possibilidades de ministério?',
    placeholder: 'Escreva caminhos a conversar e investigar junto ao seu pastor ou líder...',
  },
];

/**
 * Base de conhecimento concisa injetada no prompt do IAN.
 */
export const DONS_ESPIRITUAIS_IAN_KNOWLEDGE = `
BASE DE CONHECIMENTO — TESTE DONS ESPIRITUAIS (BÔNUS → FASE 1 → PROPÓSITO, RESILIÊNCIA E DONS):
- Estrutura oficial: 100 perguntas originais, 20 dons (5 perguntas por dom), escala Likert de 4 pontos sem ponto neutro: MUITO=3, ÀS VEZES=2, POUCO=1, NADA=0.
- Matriz oficial de pontuação (códigos A–T): A Generosidade(1,21,41,61,81), B Misericórdia(2,22,42,62,82), C Liderança(3,23,43,63,83), D Aconselhamento(4,24,44,64,84), E Ensino(5,25,45,65,85), F Serviço(6,26,46,66,86), G Pastor(7,27,47,67,87), H Profecia(8,28,48,68,88), I Evangelista(9,29,49,69,89), J Apóstolo(10,30,50,70,90), K Interpretação de línguas(11,31,51,71,91), L Variedade de línguas(12,32,52,72,92), M Cura(13,33,53,73,93), N Operação de milagres(14,34,54,74,94), O Fé(15,35,55,75,95), P Discernimento de espírito(16,36,56,76,96), Q Palavra de conhecimento(17,37,57,77,97), R Palavra de sabedoria(18,38,58,78,98), S Mestre(19,39,59,79,99), T Profeta(20,40,60,80,100).
- Cálculo individual por dom (0 a 15 pontos): Percentual = (pontuação / 15) × 100. NÃO existe pontuação geral de espiritualidade e NÃO se somam os 20 dons para classificar espiritualidade. Empates permanecem empatados sem desempate artificial.
- Faixas interpretativas operacionais do Assessment COMET (não são classificações bíblicas nem normas cientificamente validadas): 0–3 (0%–20%) Baixa identificação; 4–6 (26,67%–40%) Identificação discreta; 7–9 (46,67%–60%) Identificação moderada; 10–12 (66,67%–80%) Identificação elevada; 13–15 (86,67%–100%) Identificação muito elevada.
- Organização teológica (3 grupos):
  * Dons Espirituais (1 Coríntios 12): Revelação (Palavra de sabedoria, Palavra de conhecimento, Discernimento de espírito), Poder (Fé, Operação de milagres, Cura) e Vocais (Profecia, Variedade de línguas, Interpretação de línguas).
  * Dons Ministeriais (Efésios 4): Apóstolo, Profeta, Evangelista, Pastor, Mestre.
  * Dons Operacionais (Romanos 12): Serviço, Ensino, Aconselhamento, Liderança, Misericórdia, Generosidade.
- Distinções obrigatórias: Profecia (H, dom vocal espiritual de edificação, exortação e consolação em 1 Co 14:3) ≠ Profeta (T, dom ministerial de Ef 4 com chamado de exortação firme e alinhamento ético). Ensino (E, dom operacional de Rm 12 focado em didática e comunicação clara) ≠ Mestre (S, dom ministerial de Ef 4 voltado à profundidade doutrinária e formação madura do Corpo).
- Avaliação Pessoal (página 78): (1) O que aprendi na Escola de Dons que despertou o dom que há em mim? (2) O que pretendo fazer agora que descobri e/ou reafirmei meus dons? (3) Que dons aparecem no resultado do teste de dons? (4) Em que áreas ministeriais eu gostaria de usar esses dons? (5) Quais são minhas possibilidades de ministério?
- Cuidados essenciais: orgulho espiritual, autopromoção, falta de amor, abuso de autoridade, falta de discernimento, dependência excessiva da própria percepção, falta de equilíbrio emocional, excesso de envolvimento com problemas alheios, busca por reconhecimento, falta de responsabilidade ministerial.
- REGRAS ESPECÍFICAS E INVIOLÁVEIS PARA DONS ESPIRITUAIS:
  1. INDEPENDÊNCIA TOTAL: NUNCA cruze automaticamente os resultados de Dons Espirituais com DISC, Big Five/Big Six, SCARF ou qualquer outro teste de personalidade — respeite a independência metodológica do instrumento.
  2. NÃO declare chamado ministerial definitivo a partir do teste.
  3. NÃO afirme que pontuação baixa significa ausência do dom.
  4. NÃO confunda pontuação elevada ou manifestação de dom com maturidade espiritual.
  5. NÃO substitua pastores, líderes ou acompanhamento pastoral local.
  6. NÃO invente versículos nem cite textos literais como sendo da apostila caso não tenham sido fornecidos diretamente; diferencie sempre referência bíblica, interpretação operacional COMET e orientação reflexiva do IAN.
  7. Se o usuário perguntar sobre Dons Espirituais, atue como orientador de compreensão e desenvolvimento ministerial fiel à perspectiva pastoral da Escola de Dons (1 Co 12, Ef 4, Rm 12, 1 Co 13–14).
`;
