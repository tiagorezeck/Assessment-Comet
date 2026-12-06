import type { ActiveQuestionnaireConfig, OptionDefinition } from '../types/bonus';

const agree5Pt: OptionDefinition[] = [
  { value: 1, label: 'Discordo totalmente' },
  { value: 2, label: 'Discordo em parte' },
  { value: 3, label: 'Neutro / Depende' },
  { value: 4, label: 'Concordo em parte' },
  { value: 5, label: 'Concordo totalmente' },
];

const freq4Pt: OptionDefinition[] = [
  { value: 1, label: 'Nunca ou quase nunca' },
  { value: 2, label: 'Às vezes' },
  { value: 3, label: 'Frequentemente' },
  { value: 4, label: 'Quase sempre' },
];

const agree4ZeroPt: OptionDefinition[] = [
  { value: 0, label: 'Discordo totalmente' },
  { value: 1, label: 'Discordo' },
  { value: 2, label: 'Concordo' },
  { value: 3, label: 'Concordo totalmente' },
];

const agree7Pt: OptionDefinition[] = [
  { value: 1, label: 'Discordo totalmente' },
  { value: 2, label: 'Discordo' },
  { value: 3, label: 'Discordo levemente' },
  { value: 4, label: 'Nem concordo nem discordo' },
  { value: 5, label: 'Concordo levemente' },
  { value: 6, label: 'Concordo' },
  { value: 7, label: 'Concordo totalmente' },
];

const freq4ZeroPt: OptionDefinition[] = [
  { value: 0, label: 'Nunca' },
  { value: 1, label: 'Raramente' },
  { value: 2, label: 'Às vezes' },
  { value: 3, label: 'Frequentemente' },
  { value: 4, label: 'Quase sempre' },
];

// =============================================================================
// 1. CORE TEMPERAMENTO NÍVEL 5 — BLOCO 2: COMET IMPULSO & PLANEJAMENTO (24 itens)
// =============================================================================
export const cometImpulsoConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Leia cada frase e marque com que frequência você age ou pensa dessa forma no seu dia a dia habitual.',
  timeframe: 'Comportamento habitual',
  defaultOptions: freq4Pt,
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 6 },
  questions: [
    // Atencional (1–8)
    { id: 'cimp-1', order: 1, text: 'Meus pensamentos saltam de um assunto para outro enquanto tento concluir uma tarefa.', dimensionId: 'impulso-atencional' },
    { id: 'cimp-2', order: 2, text: 'Perco o fio da meada quando há conversas ou ruídos paralelos no ambiente.', dimensionId: 'impulso-atencional' },
    { id: 'cimp-3', order: 3, text: 'Tenho facilidade para manter concentração contínua em leituras ou explicações longas.', reverseScored: true, dimensionId: 'impulso-atencional' },
    { id: 'cimp-4', order: 4, text: 'Fico inquieto(a) mentalmente quando preciso esperar sem ter nada para fazer.', dimensionId: 'impulso-atencional' },
    { id: 'cimp-5', order: 5, text: 'Costumo revisar detalhes com calma antes de entregar ou enviar algo importante.', reverseScored: true, dimensionId: 'impulso-atencional' },
    { id: 'cimp-6', order: 6, text: 'Sinto dificuldade para sustentar atenção quando uma atividade não traz novidade imediata.', dimensionId: 'impulso-atencional' },
    { id: 'cimp-7', order: 7, text: 'Consigo controlar distrações externas com facilidade quando decido focar.', reverseScored: true, dimensionId: 'impulso-atencional' },
    { id: 'cimp-8', order: 8, text: 'Durante conversas, minha mente já formula a resposta antes de a pessoa terminar a frase.', dimensionId: 'impulso-atencional' },
    // Motora (9–16)
    { id: 'cimp-9', order: 9, text: 'Faço ou digo coisas no calor do momento antes de medir o efeito completo.', dimensionId: 'impulso-motora' },
    { id: 'cimp-10', order: 10, text: 'Compro ou assumo compromissos por impulso quando algo chama minha atenção na hora.', dimensionId: 'impulso-motora' },
    { id: 'cimp-11', order: 11, text: 'Costumo fazer uma pausa consciente antes de responder a uma provocação ou crítica.', reverseScored: true, dimensionId: 'impulso-motora' },
    { id: 'cimp-12', order: 12, text: 'Mudo de ideia ou de atividade rapidamente quando surge um estímulo mais empolgante.', dimensionId: 'impulso-motora' },
    { id: 'cimp-13', order: 13, text: 'Penso com firmeza nas consequências antes de tomar uma atitude arriscada.', reverseScored: true, dimensionId: 'impulso-motora' },
    { id: 'cimp-14', order: 14, text: 'Sinto urgência física para agir logo em vez de esperar o cenário amadurecer.', dimensionId: 'impulso-motora' },
    { id: 'cimp-15', order: 15, text: 'Tenho domínio tranquilo sobre meus impulsos mesmo em momentos de euforia ou pressão.', reverseScored: true, dimensionId: 'impulso-motora' },
    { id: 'cimp-16', order: 16, text: 'Resolvo problemas tentando direto na prática antes de ler instruções completas.', dimensionId: 'impulso-motora' },
    // Não Planejamento / Espontaneidade (17–24)
    { id: 'cimp-17', order: 17, text: 'Prefiro lidar com o presente e decidir na hora a montar roteiros detalhados com antecedência.', dimensionId: 'impulso-planejamento' },
    { id: 'cimp-18', order: 18, text: 'Gosto de estruturar minhas metas de longo prazo em etapas claras no papel.', reverseScored: true, dimensionId: 'impulso-planejamento' },
    { id: 'cimp-19', order: 19, text: 'Tenho mais interesse no resultado imediato do que em preparar reservas para daqui a anos.', dimensionId: 'impulso-planejamento' },
    { id: 'cimp-20', order: 20, text: 'Planejo viagens, compras maiores e finanças com boa antecedência.', reverseScored: true, dimensionId: 'impulso-planejamento' },
    { id: 'cimp-21', order: 21, text: 'Gasto energia ou dinheiro conforme o momento sem seguir um orçamento ou cronograma rígido.', dimensionId: 'impulso-planejamento' },
    { id: 'cimp-22', order: 22, text: 'Antes de iniciar um projeto complexo, mapeio riscos e prazos passo a passo.', reverseScored: true, dimensionId: 'impulso-planejamento' },
    { id: 'cimp-23', order: 23, text: 'Fico entediado(a) rapidamente com tarefas que exigem paciência metódica e longo prazo.', dimensionId: 'impulso-planejamento' },
    { id: 'cimp-24', order: 24, text: 'Adapto minhas decisões mais por intuição do instante do que por análise comparativa prévia.', dimensionId: 'impulso-planejamento' },
  ],
  dimensions: [
    {
      id: 'impulso-atencional',
      name: 'Agilidade e Dispersão Atencional',
      shortName: 'Atenção & Inquietação',
      minScore: 8,
      maxScore: 32,
      questionIds: Array.from({ length: 8 }, (_, i) => `cimp-${i + 1}`),
      bands: [
        { id: 'low', min: 8, max: 14, label: 'Foco Estável (Baixa dispersão)', tone: 'positive' },
        { id: 'mod', min: 15, max: 22, label: 'Ritmo Equilibrado', tone: 'neutral' },
        { id: 'high', min: 23, max: 32, label: 'Alta Inquietação Atencional', tone: 'caution' },
      ],
      description: 'Velocidade de troca de foco e dificuldade para sustentar atenção em rotinas lentas.',
    },
    {
      id: 'impulso-motora',
      name: 'Impulso Motor e Prontidão para Ação',
      shortName: 'Prontidão Motora',
      minScore: 8,
      maxScore: 32,
      questionIds: Array.from({ length: 8 }, (_, i) => `cimp-${i + 9}`),
      bands: [
        { id: 'low', min: 8, max: 14, label: 'Contenção Elevada', tone: 'positive' },
        { id: 'mod', min: 15, max: 22, label: 'Reação Ponderada', tone: 'neutral' },
        { id: 'high', min: 23, max: 32, label: 'Ação Imediata / Impulsiva', tone: 'caution' },
      ],
      description: 'Tendência a reagir depressa no calor do momento antes de filtrar consequências.',
    },
    {
      id: 'impulso-planejamento',
      name: 'Espontaneidade vs. Planejamento Prévio',
      shortName: 'Espontaneidade',
      minScore: 8,
      maxScore: 32,
      questionIds: Array.from({ length: 8 }, (_, i) => `cimp-${i + 17}`),
      bands: [
        { id: 'low', min: 8, max: 14, label: 'Orientação Metódica', tone: 'positive' },
        { id: 'mod', min: 15, max: 22, label: 'Planejamento Flexível', tone: 'neutral' },
        { id: 'high', min: 23, max: 32, label: 'Forte Improviso Presente', tone: 'caution' },
      ],
      description: 'Preferência por decidir no presente imediato versus estruturar metas de longo prazo.',
    },
  ],
};

// =============================================================================
// 2. CORE TEMPERAMENTO NÍVEL 5 — BLOCO 3: COMET SENSIBILIDADE NEUROSENSORIAL (24 itens)
// =============================================================================
export const cometSensibilidadeConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Indique o quanto cada descrição combina com a forma como seu sistema nervoso percebe estímulos, ambientes, emoções e detalhes.',
  timeframe: 'Traço sensorial e temperamental habitual',
  defaultOptions: agree5Pt,
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 6 },
  questions: [
    // Sobrecarga / Facilidade de Excitação (1–8)
    { id: 'csen-1', order: 1, text: 'Sinto-me rapidamente esgotado(a) quando muitas pessoas falam comigo ou pedem coisas ao mesmo tempo.', dimensionId: 'sens-sobrecarga' },
    { id: 'csen-2', order: 2, text: 'Ambientes muito movimentados, cheios de luzes e barulho drenam minha energia em pouco tempo.', dimensionId: 'sens-sobrecarga' },
    { id: 'csen-3', order: 3, text: 'Quando tenho prazos curtos e pressão simultânea, meu corpo reage com tensão intensa.', dimensionId: 'sens-sobrecarga' },
    { id: 'csen-4', order: 4, text: 'Depois de dias muito agitados, preciso obrigatoriamente de silêncio e recolhimento para me recuperar.', dimensionId: 'sens-sobrecarga' },
    { id: 'csen-5', order: 5, text: 'Fome, sono atrasado ou excesso de cafeína alteram imediatamente meu humor e concentração.', dimensionId: 'sens-sobrecarga' },
    { id: 'csen-6', order: 6, text: 'Consigo passar horas em festas barulhentas ou shoppings lotados sem cansaço sensorial.', reverseScored: true, dimensionId: 'sens-sobrecarga' },
    { id: 'csen-7', order: 7, text: 'Fico desconfortável quando me observam enquanto realizo uma tarefa delicada.', dimensionId: 'sens-sobrecarga' },
    { id: 'csen-8', order: 8, text: 'Lido com múltiplos imprevistos e barulho ao redor mantendo a mesma calma de sempre.', reverseScored: true, dimensionId: 'sens-sobrecarga' },
    // Percepção de Sutilezas & Estética (9–16)
    { id: 'csen-9', order: 9, text: 'Percebo rapidamente o clima emocional de uma sala assim que entro, mesmo sem ninguém falar.', dimensionId: 'sens-sutilezas' },
    { id: 'csen-10', order: 10, text: 'Músicas, filmes, paisagens ou textos bem feitos conseguem me emocionar profundamente.', dimensionId: 'sens-sutilezas' },
    { id: 'csen-11', order: 11, text: 'Noto pequenos detalhes visuais, cheiros ou mudanças de tom de voz que passam despercebidos pela maioria.', dimensionId: 'sens-sutilezas' },
    { id: 'csen-12', order: 12, text: 'Tenho vida interior rica e reflito bastante sobre significados e impressões sutis do dia.', dimensionId: 'sens-sutilezas' },
    { id: 'csen-13', order: 13, text: 'Pequenos gestos de cuidado ou desconforto nos outros chamam minha atenção na hora.', dimensionId: 'sens-sutilezas' },
    { id: 'csen-14', order: 14, text: 'Raramente reparo em variações de iluminação, decoração ou tom emocional das pessoas.', reverseScored: true, dimensionId: 'sens-sutilezas' },
    { id: 'csen-15', order: 15, text: 'Valorizo muito conforto físico, qualidade de texturas, aromas e harmonia no meu espaço.', dimensionId: 'sens-sutilezas' },
    { id: 'csen-16', order: 16, text: 'Não costumo me deixar tocar por arte, música ou sutilezas de ambiente.', reverseScored: true, dimensionId: 'sens-sutilezas' },
    // Baixo Limiar Sensorial (17–24)
    { id: 'csen-17', order: 17, text: 'Luzes muito fortes, sirenes ou cheiros intensos me incomodam bem mais do que incomodam meus amigos.', dimensionId: 'sens-limiar' },
    { id: 'csen-18', order: 18, text: 'Etiquetas de roupa, tecidos ásperos ou ruídos repetitivos (como relógio ou mastigação) me irritam facilmente.', dimensionId: 'sens-limiar' },
    { id: 'csen-19', order: 19, text: 'Sobressalto-me com facilidade diante de barulhos repentinos ou movimentos bruscos.', dimensionId: 'sens-limiar' },
    { id: 'csen-20', order: 20, text: 'Cenas violentas ou filmes muito tensos me deixam impressionado(a) por bastante tempo.', dimensionId: 'sens-limiar' },
    { id: 'csen-21', order: 21, text: 'Mudanças bruscas de rotina ou ambiente exigem de mim um tempo extra de adaptação.', dimensionId: 'sens-limiar' },
    { id: 'csen-22', order: 22, text: 'Consigo dormir ou trabalhar normalmente mesmo com TV ligada, luz clara e movimento no quarto.', reverseScored: true, dimensionId: 'sens-limiar' },
    { id: 'csen-23', order: 23, text: 'Sinto necessidade de ajustar temperatura, som ou iluminação antes de conseguir produzir bem.', dimensionId: 'sens-limiar' },
    { id: 'csen-24', order: 24, text: 'Estímulos físicos fortes raramente me tiram do eixo ou causam incômodo corporal.', reverseScored: true, dimensionId: 'sens-limiar' },
  ],
  dimensions: [
    {
      id: 'sens-sobrecarga',
      name: 'Sensibilidade à Sobrecarga de Estímulos',
      shortName: 'Sobrecarga Ambiental',
      minScore: 8,
      maxScore: 40,
      questionIds: Array.from({ length: 8 }, (_, i) => `csen-${i + 1}`),
      bands: [
        { id: 'low', min: 8, max: 18, label: 'Alta Tolerância a Estímulos', tone: 'positive' },
        { id: 'mod', min: 19, max: 28, label: 'Sensibilidade Moderada', tone: 'neutral' },
        { id: 'high', min: 29, max: 40, label: 'Forte Saturação sob Excesso', tone: 'caution' },
      ],
      description: 'Velocidade com que excesso de demandas, barulho e interação social consome energia.',
    },
    {
      id: 'sens-sutilezas',
      name: 'Percepção de Sutilezas e Profundidade',
      shortName: 'Sutilezas & Empatia',
      minScore: 8,
      maxScore: 40,
      questionIds: Array.from({ length: 8 }, (_, i) => `csen-${i + 9}`),
      bands: [
        { id: 'low', min: 8, max: 18, label: 'Leitura Pragmática Direta', tone: 'neutral' },
        { id: 'mod', min: 19, max: 28, label: 'Atenção Equilibrada a Nuances', tone: 'positive' },
        { id: 'high', min: 29, max: 40, label: 'Alta Captação de Sutilezas', tone: 'positive' },
      ],
      description: 'Riqueza de percepção estética, clima emocional de ambientes e detalhes finos.',
    },
    {
      id: 'sens-limiar',
      name: 'Sensibilidade de Limiar Sensorial',
      shortName: 'Limiar Sensorial',
      minScore: 8,
      maxScore: 40,
      questionIds: Array.from({ length: 8 }, (_, i) => `csen-${i + 17}`),
      bands: [
        { id: 'low', min: 8, max: 18, label: 'Limiar Sensorial Firme', tone: 'positive' },
        { id: 'mod', min: 19, max: 28, label: 'Limiar Intermediário', tone: 'neutral' },
        { id: 'high', min: 29, max: 40, label: 'Baixo Limiar (Alta Sensibilidade)', tone: 'caution' },
      ],
      description: 'Reatividade física a luz forte, ruído, texturas, cheiros e mudanças bruscas.',
    },
  ],
};

// =============================================================================
// 3. BONUS AUTOCONHECIMENTO — AUTOESTIMA + SATISFAÇÃO COM A VIDA (2 blocos)
// =============================================================================
export const cometAutoestimaConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Leia as afirmações abaixo sobre como você costuma enxergar a si mesmo(a) e selecione a opção que melhor representa seu sentimento geral.',
  timeframe: 'Autopercepção global habitual',
  defaultOptions: agree4ZeroPt,
  scoringMode: 'sum',
  missingPolicy: { strategy: 'require-complete' },
  questions: [
    { id: 'caut-1', order: 1, text: 'No geral, sinto-me satisfeito(a) com quem eu sou hoje.' },
    { id: 'caut-2', order: 2, text: 'Às vezes sinto que não sou bom(boa) em nada do que faço.', reverseScored: true },
    { id: 'caut-3', order: 3, text: 'Reconheço que tenho qualidades reais e valor pessoal.' },
    { id: 'caut-4', order: 4, text: 'Consigo realizar tarefas e resolver problemas tão bem quanto a maioria das pessoas.' },
    { id: 'caut-5', order: 5, text: 'Sinto que não tenho motivos consistentes para me orgulhar da minha trajetória.', reverseScored: true },
    { id: 'caut-6', order: 6, text: 'Em certos momentos sinto que não tenho utilidade ou relevância.', reverseScored: true },
    { id: 'caut-7', order: 7, text: 'Considero-me uma pessoa de valor, em pé de igualdade com os outros.' },
    { id: 'caut-8', order: 8, text: 'Gostaria de conseguir me respeitar e me valorizar muito mais do que hoje.', reverseScored: true },
    { id: 'caut-9', order: 9, text: 'Tenho a tendência de achar que falhei mesmo quando dou o meu melhor.', reverseScored: true },
    { id: 'caut-10', order: 10, text: 'Mantenho uma atitude respeitosa e positiva diante de mim mesmo(a), inclusive nos meus erros.' },
  ],
  dimensions: [
    {
      id: 'autoestima-global',
      name: 'Autoestima Global COMET',
      shortName: 'Autoestima (0–30)',
      minScore: 0,
      maxScore: 30,
      questionIds: Array.from({ length: 10 }, (_, i) => `caut-${i + 1}`),
      bands: [
        { id: 'low', min: 0, max: 14, label: 'Autoestima Rebaixada (0–14)', tone: 'caution' },
        { id: 'adequate', min: 15, max: 24, label: 'Autoestima Adequada / Equilibrada (15–24)', tone: 'positive' },
        { id: 'high', min: 25, max: 30, label: 'Autoestima Elevada e Firme (25–30)', tone: 'positive' },
      ],
      description: 'Soma de 0 a 30 pontos avaliando respeito próprio, aceitação realista e valor pessoal.',
    },
  ],
};

export const cometSatisfacaoVidaConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Avalie sua vida como um todo neste momento (trabalho, relações, rotina e trajetória) indicando seu grau de concordância com cada frase.',
  timeframe: 'Avaliação global da trajetória de vida',
  defaultOptions: agree7Pt,
  scoringMode: 'sum',
  missingPolicy: { strategy: 'require-complete' },
  questions: [
    { id: 'csv-1', order: 1, text: 'Na maioria dos aspectos, minha vida atual está próxima do que considero ideal para mim.' },
    { id: 'csv-2', order: 2, text: 'As condições da minha vida hoje são muito boas e sustentáveis.' },
    { id: 'csv-3', order: 3, text: 'Estou satisfeito(a) com a direção que minha vida tem tomado.' },
    { id: 'csv-4', order: 4, text: 'Até aqui, conquistei as coisas que considero realmente importantes para viver bem.' },
    { id: 'csv-5', order: 5, text: 'Se pudesse recomeçar minha caminhada, manteria quase todas as escolhas principais que fiz.' },
  ],
  dimensions: [
    {
      id: 'satisfacao-vida',
      name: 'Satisfação Global com a Vida COMET',
      shortName: 'Satisfação com a Vida (5–35)',
      minScore: 5,
      maxScore: 35,
      questionIds: Array.from({ length: 5 }, (_, i) => `csv-${i + 1}`),
      bands: [
        { id: 'very-low', min: 5, max: 14, label: 'Insatisfação Significativa (5–14)', tone: 'alert' },
        { id: 'low', min: 15, max: 19, label: 'Levemente Insatisfeito (15–19)', tone: 'caution' },
        { id: 'neutral', min: 20, max: 25, label: 'Equilíbrio / Levemente Satisfeito (20–25)', tone: 'neutral' },
        { id: 'good', min: 26, max: 30, label: 'Satisfeito com a Trajetória (26–30)', tone: 'positive' },
        { id: 'high', min: 31, max: 35, label: 'Altamente Satisfeito (31–35)', tone: 'positive' },
      ],
      description: 'Soma de 5 a 35 pontos avaliando julgamento cognitivo amplo sobre a própria vida.',
    },
  ],
};

// =============================================================================
// 4. BONUS AUTOCONHECIMENTO — CONEXÃO SOCIAL + RELAÇÃO AFETIVA (2 blocos)
// =============================================================================
export const cometConexaoSocialConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Pense na sua convivência com amigos, colegas e pessoas próximas nos últimos meses e indique com que frequência você experimenta cada sensação.',
  timeframe: 'Convivência social recente',
  defaultOptions: freq4Pt,
  scoringMode: 'sum',
  missingPolicy: { strategy: 'prorate', minAnswered: 11 },
  questions: [
    { id: 'ccon-1', order: 1, text: 'Sinto que estou em sintonia com as pessoas que fazem parte da minha rotina.' },
    { id: 'ccon-2', order: 2, text: 'Tenho a sensação de faltar companhia verdadeira mesmo quando estou cercado(a) de gente.', reverseScored: true },
    { id: 'ccon-3', order: 3, text: 'Sei exatamente a quem recorrer quando preciso desabafar ou pedir ajuda prática.' },
    { id: 'ccon-4', order: 4, text: 'Sinto-me deslocado(a) ou distante dos grupos que frequento.', reverseScored: true },
    { id: 'ccon-5', order: 5, text: 'Sinto pertencimento real no meu círculo de amigos, família ou comunidade.' },
    { id: 'ccon-6', order: 6, text: 'Tenho interesses e valores parecidos com os de pessoas com quem convivo.' },
    { id: 'ccon-7', order: 7, text: 'Percebo que me afastei emocionalmente das pessoas nos últimos meses.', reverseScored: true },
    { id: 'ccon-8', order: 8, text: 'Sinto que ninguém me conhece de fato como eu sou por dentro.', reverseScored: true },
    { id: 'ccon-9', order: 9, text: 'Consigo ser espontâneo(a) e autêntico(a) quando estou com pessoas de confiança.' },
    { id: 'ccon-10', order: 10, text: 'Sinto que há pessoas realmente felizes quando compartilho boas notícias.' },
    { id: 'ccon-11', order: 11, text: 'Experimento solidão incômoda mesmo mantendo vários contatos digitais.', reverseScored: true },
    { id: 'ccon-12', order: 12, text: 'Sinto-me incluído(a) e lembrado(a) nos convites e planos do meu grupo.' },
    { id: 'ccon-13', order: 13, text: 'Acho difícil confiar ou me abrir com alguém além da conversa superficial.', reverseScored: true },
    { id: 'ccon-14', order: 14, text: 'Sinto que minhas relações sociais atuais nutrem meu bem-estar emocional.' },
  ],
  dimensions: [
    {
      id: 'conexao-social',
      name: 'Conexão Social e Pertencimento',
      shortName: 'Conexão Social (14–56)',
      minScore: 14,
      maxScore: 56,
      questionIds: Array.from({ length: 14 }, (_, i) => `ccon-${i + 1}`),
      bands: [
        { id: 'isolated', min: 14, max: 27, label: 'Desconexão / Solidão Subjetiva Elevada', tone: 'alert' },
        { id: 'partial', min: 28, max: 40, label: 'Conexão Parcial (Lacunas Pontuais)', tone: 'caution' },
        { id: 'connected', min: 41, max: 56, label: 'Rede de Pertencimento Sólida', tone: 'positive' },
      ],
      description: 'Soma de 14 a 56 pontos medindo qualidade percebida dos vínculos e pertencimento.',
    },
  ],
};

export const cometRelacaoAfetivaConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Considere seu relacionamento amoroso atual ou o vínculo afetivo mais próximo que marcou sua rotina recente e avalie o quanto cada frase é verdadeira hoje.',
  timeframe: 'Vínculo afetivo próximo atual',
  defaultOptions: [
    { value: 0, label: 'Nada verdadeiro' },
    { value: 1, label: 'Pouco verdadeiro' },
    { value: 2, label: 'Mais ou menos' },
    { value: 3, label: 'Verdadeiro' },
    { value: 4, label: 'Muito verdadeiro' },
    { value: 5, label: 'Completamente verdadeiro' },
  ],
  scoringMode: 'sum',
  missingPolicy: { strategy: 'prorate', minAnswered: 8 },
  questions: [
    { id: 'craf-1', order: 1, text: 'Sinto segurança emocional e tranquilidade quando compartilho minha vida com essa pessoa.' },
    { id: 'craf-2', order: 2, text: 'Conseguimos conversar sobre desentendimentos sem ataques pessoais ou silêncio prolongado.' },
    { id: 'craf-3', order: 3, text: 'Sinto que a relação tem ficado mais distante ou desgastada ultimamente.', reverseScored: true },
    { id: 'craf-4', order: 4, text: 'Existe reciprocidade genuína no cuidado, escuta e divisão de esforços no dia a dia.' },
    { id: 'craf-5', order: 5, text: 'Sinto que minhas necessidades emocionais são notadas e respeitadas na convivência.' },
    { id: 'craf-6', order: 6, text: 'Com frequência evito falar o que sinto para não gerar conflito ou frieza.', reverseScored: true },
    { id: 'craf-7', order: 7, text: 'Temos momentos de leveza, humor e prazer genuíno quando estamos juntos.' },
    { id: 'craf-8', order: 8, text: 'Sinto admiração e confiança na parceria que estamos construindo.' },
    { id: 'craf-9', order: 9, text: 'Dúvidas recorrentes sobre o futuro da relação me geram desgaste emocional.', reverseScored: true },
    { id: 'craf-10', order: 10, text: 'No balanço geral, estar nesse vínculo faz mais bem do que peso à minha rotina.' },
  ],
  dimensions: [
    {
      id: 'relacao-afetiva',
      name: 'Qualidade e Sintonia na Relação Afetiva',
      shortName: 'Relação Afetiva (0–50)',
      minScore: 0,
      maxScore: 50,
      questionIds: Array.from({ length: 10 }, (_, i) => `craf-${i + 1}`),
      bands: [
        { id: 'strain', min: 0, max: 24, label: 'Desgaste / Tensão Relacional', tone: 'caution' },
        { id: 'mixed', min: 25, max: 35, label: 'Convivência Funcional com Ajustes', tone: 'neutral' },
        { id: 'healthy', min: 36, max: 50, label: 'Vínculo Nutritivo e Seguro', tone: 'positive' },
      ],
      description: 'Avalia percepção de reciprocidade, segurança de diálogo e satisfação afetiva.',
    },
  ],
};

// =============================================================================
// 5. BONUS AUTOCONHECIMENTO — ENGAJAMENTO ANALÍTICO & CURIOSIDADE (18 itens)
// =============================================================================
export const cometEngajamentoAnaliticoConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Indique o quanto cada afirmação descreve sua relação natural com problemas complexos, raciocínio analítico e investigação de ideias.',
  timeframe: 'Estilo cognitivo habitual',
  defaultOptions: agree5Pt,
  scoringMode: 'sum',
  missingPolicy: { strategy: 'prorate', minAnswered: 14 },
  questions: [
    { id: 'ceng-1', order: 1, text: 'Prefiro resolver problemas complexos a lidar apenas com tarefas simples e previsíveis.' },
    { id: 'ceng-2', order: 2, text: 'Gosto de assumir responsabilidades que exigem bastante raciocínio e estratégia.' },
    { id: 'ceng-3', order: 3, text: 'Pensar profundamente por longos períodos não é algo que me dê prazer.', reverseScored: true },
    { id: 'ceng-4', order: 4, text: 'Prefiro fazer algo que exige pouco esforço mental a algo que desafie minha forma de pensar.', reverseScored: true },
    { id: 'ceng-5', order: 5, text: 'Evito situações em que terei de analisar muitas variáveis em profundidade.', reverseScored: true },
    { id: 'ceng-6', order: 6, text: 'Fico satisfeito(a) quando passo bastante tempo investigando o porquê de um problema.' },
    { id: 'ceng-7', order: 7, text: 'Só penso com profundidade quando sou realmente obrigado(a) a isso.', reverseScored: true },
    { id: 'ceng-8', order: 8, text: 'Prefiro tomar decisões pequenas do cotidiano no automático a analisá-las em detalhe.', reverseScored: true },
    { id: 'ceng-9', order: 9, text: 'Gosto de tarefas em que continuo refletindo mesmo depois de aprender o básico.', reverseScored: false },
    { id: 'ceng-10', order: 10, text: 'A ideia de depender do intelecto para avançar na carreira me atrai bastante.' },
    { id: 'ceng-11', order: 11, text: 'Adoro inventar ou testar soluções novas para problemas difíceis.' },
    { id: 'ceng-12', order: 12, text: 'Aprender novas maneiras de pensar não me empolga muito.', reverseScored: true },
    { id: 'ceng-13', order: 13, text: 'Prefiro que a vida seja cheia de quebra-cabeças e desafios para desvendar.' },
    { id: 'ceng-14', order: 14, text: 'O pensamento abstrato e conceitual me interessa bastante.' },
    { id: 'ceng-15', order: 15, text: 'Prefiro tarefas intelectuais e importantes a atividades simples e sem profundidade.' },
    { id: 'ceng-16', order: 16, text: 'Sinto alívio, e não satisfação, quando termino uma tarefa que exigiu muito pensamento.', reverseScored: true },
    { id: 'ceng-17', order: 17, text: 'Basta saber que algo funciona; raramente quero entender como ou por que funciona.', reverseScored: true },
    { id: 'ceng-18', order: 18, text: 'Costumo refletir bastante mesmo sobre assuntos que não me afetam diretamente.' },
  ],
  dimensions: [
    {
      id: 'engajamento-analitico',
      name: 'Engajamento Analítico e Curiosidade Intelectual',
      shortName: 'Engajamento Cognitivo (18–90)',
      minScore: 18,
      maxScore: 90,
      questionIds: Array.from({ length: 18 }, (_, i) => `ceng-${i + 1}`),
      bands: [
        { id: 'pragmatic', min: 18, max: 44, label: 'Foco Pragmático e Direto (18–44)', tone: 'neutral' },
        { id: 'balanced', min: 45, max: 66, label: 'Engajamento Analítico Equilibrado (45–66)', tone: 'positive' },
        { id: 'high', min: 67, max: 90, label: 'Alta Afinidade por Complexidade Analítica (67–90)', tone: 'positive' },
      ],
      description: 'Motivação intrínseca para análise profunda, resolução de problemas e esforço intelectual.',
    },
  ],
};

// =============================================================================
// 6. BONUS AUTOCONHECIMENTO — RESILIÊNCIA & TOLERÂNCIA À PRESSÃO (15 itens)
// =============================================================================
export const cometResilienciaConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Avalie como você costuma reagir quando enfrenta imprevistos sérios, frustrações ou períodos prolongados de pressão.',
  timeframe: 'Padrão de recuperação frente a adversidades',
  defaultOptions: agree5Pt,
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 4 },
  questions: [
    { id: 'cres-1', order: 1, text: 'Costumo me recuperar relativamente rápido depois de momentos difíceis.', dimensionId: 'res-recuperacao' },
    { id: 'cres-2', order: 2, text: 'Quando algo dá errado, fico remoendo por semanas até conseguir seguir adiante.', reverseScored: true, dimensionId: 'res-recuperacao' },
    { id: 'cres-3', order: 3, text: 'Consigo retomar meu equilíbrio emocional em pouco tempo após uma decepção.', dimensionId: 'res-recuperacao' },
    { id: 'cres-4', order: 4, text: 'Mudanças bruscas me derrubam por muito tempo antes de eu reagir.', reverseScored: true, dimensionId: 'res-recuperacao' },
    { id: 'cres-5', order: 5, text: 'Mesmo após uma falha importante, consigo preservar confiança para tentar de novo.', dimensionId: 'res-recuperacao' },
    { id: 'cres-6', order: 6, text: 'Mantenho clareza para decidir quando todos ao redor estão em pânico.', dimensionId: 'res-pressao' },
    { id: 'cres-7', order: 7, text: 'Sob pressão intensa, consigo separar o que controlo do que não depende de mim.', dimensionId: 'res-pressao' },
    { id: 'cres-8', order: 8, text: 'Diante de prazos apertados e conflitos, minha mente trava com facilidade.', reverseScored: true, dimensionId: 'res-pressao' },
    { id: 'cres-9', order: 9, text: 'Consigo agir com firmeza mesmo sentindo medo ou desconforto no momento.', dimensionId: 'res-pressao' },
    { id: 'cres-10', order: 10, text: 'Sustento o foco no próximo passo concreto quando uma crise acontece.', dimensionId: 'res-pressao' },
    { id: 'cres-11', order: 11, text: 'Quando um plano falha, encontro caminhos alternativos sem perder a direção.', dimensionId: 'res-adaptacao' },
    { id: 'cres-12', order: 12, text: 'Extraio aprendizados práticos de experiências difíceis que já enfrentei.', dimensionId: 'res-adaptacao' },
    { id: 'cres-13', order: 13, text: 'Tenho dificuldade em aceitar cenários fora do que eu havia planejado.', reverseScored: true, dimensionId: 'res-adaptacao' },
    { id: 'cres-14', order: 14, text: 'Peço apoio ou reorganizo recursos com lucidez quando vejo que a carga passou do limite.', dimensionId: 'res-adaptacao' },
    { id: 'cres-15', order: 15, text: 'Superar desafios anteriores fortaleceu minha segurança para lidar com os próximos.', dimensionId: 'res-adaptacao' },
  ],
  dimensions: [
    {
      id: 'res-recuperacao',
      name: 'Recuperação Emocional (Bounce Back)',
      shortName: 'Recuperação',
      minScore: 5,
      maxScore: 25,
      questionIds: ['cres-1', 'cres-2', 'cres-3', 'cres-4', 'cres-5'],
      bands: [
        { id: 'low', min: 5, max: 12, label: 'Recuperação Lenta / Sensível', tone: 'caution' },
        { id: 'mod', min: 13, max: 18, label: 'Recuperação Moderada', tone: 'neutral' },
        { id: 'high', min: 19, max: 25, label: 'Retomada Rápida', tone: 'positive' },
      ],
      description: 'Velocidade de retorno ao equilíbrio após frustrações ou perdas.',
    },
    {
      id: 'res-pressao',
      name: 'Estabilidade sob Pressão',
      shortName: 'Sob Pressão',
      minScore: 5,
      maxScore: 25,
      questionIds: ['cres-6', 'cres-7', 'cres-8', 'cres-9', 'cres-10'],
      bands: [
        { id: 'low', min: 5, max: 12, label: 'Vulnerável a Picos de Pressão', tone: 'caution' },
        { id: 'mod', min: 13, max: 18, label: 'Estabilidade Moderada', tone: 'neutral' },
        { id: 'high', min: 19, max: 25, label: 'Firmeza em Crises', tone: 'positive' },
      ],
      description: 'Capacidade de pensar com clareza e agir no momento agudo da cobrança.',
    },
    {
      id: 'res-adaptacao',
      name: 'Adaptação Construtiva e Flexibilidade',
      shortName: 'Adaptação',
      minScore: 5,
      maxScore: 25,
      questionIds: ['cres-11', 'cres-12', 'cres-13', 'cres-14', 'cres-15'],
      bands: [
        { id: 'low', min: 5, max: 12, label: 'Adaptação Rígida', tone: 'caution' },
        { id: 'mod', min: 13, max: 18, label: 'Adaptação Funcional', tone: 'neutral' },
        { id: 'high', min: 19, max: 25, label: 'Alta Reconfiguração', tone: 'positive' },
      ],
      description: 'Capacidade de ajustar rotas, pedir ajuda e transformar obstáculo em aprendizado.',
    },
  ],
};

// =============================================================================
// 7. BONUS AUTOCONHECIMENTO — PROPÓSITO & CLAREZA DE VALORES (15 itens)
// =============================================================================
export const cometPropositoConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Responda pensando no quanto você sente direção clara, coerência com seus valores pessoais e significado no que dedica seu tempo hoje.',
  timeframe: 'Momento atual de vida e carreira',
  defaultOptions: agree5Pt,
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 4 },
  questions: [
    { id: 'cprop-1', order: 1, text: 'Tenho clareza sobre os objetivos que realmente importam para mim nos próximos anos.', dimensionId: 'prop-direcao' },
    { id: 'cprop-2', order: 2, text: 'Sinto que caminho no piloto automático, sem saber bem para onde estou indo.', reverseScored: true, dimensionId: 'prop-direcao' },
    { id: 'cprop-3', order: 3, text: 'Sei distinguir facilmente o que é prioridade minha do que é expectativa dos outros.', dimensionId: 'prop-direcao' },
    { id: 'cprop-4', order: 4, text: 'Tenho um senso firme de direção mesmo quando troco de projeto ou fase de vida.', dimensionId: 'prop-direcao' },
    { id: 'cprop-5', order: 5, text: 'Muitas vezes sinto falta de uma meta maior que conecte minhas decisões.', reverseScored: true, dimensionId: 'prop-direcao' },
    { id: 'cprop-6', order: 6, text: 'Minhas escolhas semanais refletem os valores morais e pessoais que defendo.', dimensionId: 'prop-valores' },
    { id: 'cprop-7', order: 7, text: 'Sinto incoerência entre o que digo valorizar e como acabo usando meu tempo.', reverseScored: true, dimensionId: 'prop-valores' },
    { id: 'cprop-8', order: 8, text: 'Consigo dizer "não" a oportunidades quando elas ferem meus princípios essenciais.', dimensionId: 'prop-valores' },
    { id: 'cprop-9', order: 9, text: 'Conheço com clareza os três ou quatro valores inegociáveis da minha vida.', dimensionId: 'prop-valores' },
    { id: 'cprop-10', order: 10, text: 'Frequentemente cedo aos padrões externos mesmo sentindo desconforto interno.', reverseScored: true, dimensionId: 'prop-valores' },
    { id: 'cprop-11', order: 11, text: 'O que faço no trabalho ou nos meus projetos gera um impacto que me dá orgulho.', dimensionId: 'prop-significado' },
    { id: 'cprop-12', order: 12, text: 'Encontro sentido genuíno nas contribuições que entrego às pessoas ao redor.', dimensionId: 'prop-significado' },
    { id: 'cprop-13', order: 13, text: 'Tenho a sensação de que minha rotina diária é vazia de propósito.', reverseScored: true, dimensionId: 'prop-significado' },
    { id: 'cprop-14', order: 14, text: 'Acredito que minha existência e minhas ações fazem diferença positiva onde atuo.', dimensionId: 'prop-significado' },
    { id: 'cprop-15', order: 15, text: 'Sinto energia renovada quando me conecto com causas e projetos alinhados ao meu propósito.', dimensionId: 'prop-significado' },
  ],
  dimensions: [
    {
      id: 'prop-direcao',
      name: 'Clareza de Direção e Rumo',
      shortName: 'Direção',
      minScore: 5,
      maxScore: 25,
      questionIds: ['cprop-1', 'cprop-2', 'cprop-3', 'cprop-4', 'cprop-5'],
      bands: [
        { id: 'low', min: 5, max: 12, label: 'Direção em Revisão', tone: 'caution' },
        { id: 'mod', min: 13, max: 18, label: 'Direção Parcialmente Definida', tone: 'neutral' },
        { id: 'high', min: 19, max: 25, label: 'Rumo Claro e Definido', tone: 'positive' },
      ],
      description: 'Nitidez sobre objetivos pessoais e autonomia frente a expectativas externas.',
    },
    {
      id: 'prop-valores',
      name: 'Coerência entre Valores e Rotina',
      shortName: 'Coerência de Valores',
      minScore: 5,
      maxScore: 25,
      questionIds: ['cprop-6', 'cprop-7', 'cprop-8', 'cprop-9', 'cprop-10'],
      bands: [
        { id: 'low', min: 5, max: 12, label: 'Desalinhamento Prático', tone: 'caution' },
        { id: 'mod', min: 13, max: 18, label: 'Coerência Moderada', tone: 'neutral' },
        { id: 'high', min: 19, max: 25, label: 'Forte Alinhamento de Valores', tone: 'positive' },
      ],
      description: 'Alinhamento concreto entre princípios declarados e escolhas cotidianas.',
    },
    {
      id: 'prop-significado',
      name: 'Senso de Significado e Contribuição',
      shortName: 'Significado',
      minScore: 5,
      maxScore: 25,
      questionIds: ['cprop-11', 'cprop-12', 'cprop-13', 'cprop-14', 'cprop-15'],
      bands: [
        { id: 'low', min: 5, max: 12, label: 'Baixo Senso de Impacto', tone: 'caution' },
        { id: 'mod', min: 13, max: 18, label: 'Significado Moderado', tone: 'neutral' },
        { id: 'high', min: 19, max: 25, label: 'Alto Engajamento com Sentido', tone: 'positive' },
      ],
      description: 'Percepção de utilidade, legado e realização no que se constrói no dia a dia.',
    },
  ],
};

// =============================================================================
// 8. BONUS AUTOCONHECIMENTO — LÓCUS DE CONTROLE MULTIDIMENSIONAL (IPIP/Levenson · 24 itens)
// =============================================================================
export const ipipLocusConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Leia cada afirmação e indique o quanto ela traduz sua crença real sobre o que determina os resultados que acontecem na sua vida.',
  timeframe: 'Crenças habituais de controle e autoria',
  defaultOptions: agree5Pt,
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 6 },
  questions: [
    // Internalidade (1–8)
    { id: 'loc-1', order: 1, text: 'Se me tornarei líder ou referência no que faço depende sobretudo da minha dedicação e preparo.', dimensionId: 'locus-interno' },
    { id: 'loc-2', order: 2, text: 'Minha vida é conduzida principalmente pelas escolhas e ações que tomo no dia a dia.', dimensionId: 'locus-interno' },
    { id: 'loc-3', order: 3, text: 'Quando faço planos concretos, tenho quase certeza de que consigo colocá-los de pé.', dimensionId: 'locus-interno' },
    { id: 'loc-4', order: 4, text: 'A qualidade das minhas amizades e parcerias depende diretamente de como me posiciono e cuido delas.', dimensionId: 'locus-interno' },
    { id: 'loc-5', order: 5, text: 'Normalmente consigo defender e proteger meus interesses pessoais quando ajo com firmeza.', dimensionId: 'locus-interno' },
    { id: 'loc-6', order: 6, text: 'Quando conquisto algo que desejava, sei que foi fruto direto do meu esforço consistente.', dimensionId: 'locus-interno' },
    { id: 'loc-7', order: 7, text: 'Minha segurança cotidiana tem muito a ver com decisões prudentes que eu mesmo(a) tomo.', dimensionId: 'locus-interno' },
    { id: 'loc-8', order: 8, text: 'Eu mesmo(a) sou capaz de construir os próximos capítulos relevantes da minha trajetória.', dimensionId: 'locus-interno' },
    // Outros Poderosos (9–16)
    { id: 'loc-9', order: 9, text: 'Sinto que o que acontece na minha vida é fortemente definido por pessoas em posições de autoridade.', dimensionId: 'locus-outros' },
    { id: 'loc-10', order: 10, text: 'Apesar das minhas capacidades, raramente recebo oportunidades sem agradar a quem manda.', dimensionId: 'locus-outros' },
    { id: 'loc-11', order: 11, text: 'Meus planos pessoais quase sempre só dão certo se estiverem alinhados com quem tem poder.', dimensionId: 'locus-outros' },
    { id: 'loc-12', order: 12, text: 'No fundo, poucas pessoas comuns conseguem influenciar decisões tomadas no topo das instituições.', dimensionId: 'locus-outros' },
    { id: 'loc-13', order: 13, text: 'Para conquistar o que quero no trabalho, preciso primeiro conquistar a boa vontade de chefes ou influentes.', dimensionId: 'locus-outros' },
    { id: 'loc-14', order: 14, text: 'O comportamento de outras pessoas decide mais o meu futuro do que meu próprio planejamento.', dimensionId: 'locus-outros' },
    { id: 'loc-15', order: 15, text: 'Muitas vezes sinto que estou nas mãos de escolhas feitas por terceiros.', dimensionId: 'locus-outros' },
    { id: 'loc-16', order: 16, text: 'Quem dá as cartas no ambiente geralmente bloqueia ou libera meu crescimento independentemente do meu mérito.', dimensionId: 'locus-outros' },
    // Acaso / Sorte (17–24)
    { id: 'loc-17', order: 17, text: 'Grandes acontecimentos da vida dependem muito mais de sorte ou azar do que de planejamento.', dimensionId: 'locus-acaso' },
    { id: 'loc-18', order: 18, text: 'Não adianta planejar com tanta antecedência porque imprevistos externos mudam tudo de repente.', dimensionId: 'locus-acaso' },
    { id: 'loc-19', order: 19, text: 'Quando algo bom acontece comigo, frequentemente sinto que foi simplesmente estar no lugar certo na hora certa.', dimensionId: 'locus-acaso' },
    { id: 'loc-20', order: 20, text: 'Tenho a impressão de que a vida segue um roteiro imprevisível que ninguém controla bem.', dimensionId: 'locus-acaso' },
    { id: 'loc-21', order: 21, text: 'Estar protegido(a) de problemas sérios depende mais de sorte do que de prevenção.', dimensionId: 'locus-acaso' },
    { id: 'loc-22', order: 22, text: 'Muitas oportunidades ou tropeços surgem por pura coincidência e fogem ao meu alcance.', dimensionId: 'locus-acaso' },
    { id: 'loc-23', order: 23, text: 'As voltas do destino pesam mais na carreira do que competência técnica acumulada.', dimensionId: 'locus-acaso' },
    { id: 'loc-24', order: 24, text: 'Como quase tudo é incerto, prefiro deixar os acontecimentos rolarem sem tentar controlar demais.', dimensionId: 'locus-acaso' },
  ],
  dimensions: [
    {
      id: 'locus-interno',
      name: 'Lócus Interno (Autoria e Agência)',
      shortName: 'Internalidade',
      minScore: 8,
      maxScore: 40,
      questionIds: Array.from({ length: 8 }, (_, i) => `loc-${i + 1}`),
      bands: [
        { id: 'low', min: 8, max: 19, label: 'Baixa Agência Percebida', tone: 'caution' },
        { id: 'mod', min: 20, max: 29, label: 'Agência Moderada', tone: 'neutral' },
        { id: 'high', min: 30, max: 40, label: 'Forte Lócus Interno', tone: 'positive' },
      ],
      description: 'Crença de que decisões, preparo e atitudes pessoais moldam os resultados de vida.',
    },
    {
      id: 'locus-outros',
      name: 'Lócus Externo · Outros Poderosos',
      shortName: 'Outros Poderosos',
      minScore: 8,
      maxScore: 40,
      questionIds: Array.from({ length: 8 }, (_, i) => `loc-${i + 9}`),
      bands: [
        { id: 'low', min: 8, max: 19, label: 'Baixa Dependência de Autoridades', tone: 'positive' },
        { id: 'mod', min: 20, max: 29, label: 'Percepção Realista de Poder', tone: 'neutral' },
        { id: 'high', min: 30, max: 40, label: 'Forte Peso de Terceiros', tone: 'caution' },
      ],
      description: 'Crença de que lideranças, instituições ou terceiros determinam seus avanços.',
    },
    {
      id: 'locus-acaso',
      name: 'Lócus Externo · Acaso e Imprevisibilidade',
      shortName: 'Acaso / Sorte',
      minScore: 8,
      maxScore: 40,
      questionIds: Array.from({ length: 8 }, (_, i) => `loc-${i + 17}`),
      bands: [
        { id: 'low', min: 8, max: 19, label: 'Baixa Crença no Acaso', tone: 'positive' },
        { id: 'mod', min: 20, max: 29, label: 'Abertura Moderada ao Imprevisto', tone: 'neutral' },
        { id: 'high', min: 30, max: 40, label: 'Forte Fatalismo / Acaso', tone: 'caution' },
      ],
      description: 'Tendência a atribuir conquistas e problemas ao acaso, destino ou coincidências.',
    },
  ],
};

// =============================================================================
// 9. BONUS AUTOCONHECIMENTO — BRIEF COPE (Carver, 1997 · Acesso Aberto · 28 itens)
// =============================================================================
export const briefCopeConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Pense em como você tem lidado com momentos difíceis, problemas ou estresse na sua vida ultimamente. Não existem respostas certas ou erradas; indique o quanto você tem feito cada atitude.',
  timeframe: 'Estratégias recentes e habituais de enfrentamento',
  defaultOptions: [
    { value: 1, label: 'Não tenho feito isso de jeito nenhum' },
    { value: 2, label: 'Tenho feito um pouco' },
    { value: 3, label: 'Tenho feito bastante' },
    { value: 4, label: 'Tenho feito muitíssimo' },
  ],
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 6 },
  questions: [
    // Foco no Problema (8 itens = 4 subescalas clássicas de Carver: Enfrentamento Ativo, Planejamento, Apoio Instrumental, Reenquadramento Positivo)
    { id: 'bcope-2', order: 1, text: 'Tenho concentrado meus esforços em fazer alguma coisa para mudar a situação.', dimensionId: 'cope-problema' },
    { id: 'bcope-7', order: 2, text: 'Tenho agido diretamente para tentar melhorar o problema.', dimensionId: 'cope-problema' },
    { id: 'bcope-14', order: 3, text: 'Tenho tentado elaborar uma estratégia clara sobre o que fazer.', dimensionId: 'cope-problema' },
    { id: 'bcope-25', order: 4, text: 'Tenho pensado com cuidado em quais passos concretos dar primeiro.', dimensionId: 'cope-problema' },
    { id: 'bcope-10', order: 5, text: 'Tenho buscado orientação prática ou ajuda técnica de outras pessoas sobre o que fazer.', dimensionId: 'cope-problema' },
    { id: 'bcope-23', order: 6, text: 'Tenho tentado obter conselhos objetivos de quem entende sobre como lidar com isso.', dimensionId: 'cope-problema' },
    { id: 'bcope-12', order: 7, text: 'Tenho tentado enxergar a situação sob outro ângulo para vê-la de forma mais construtiva.', dimensionId: 'cope-problema' },
    { id: 'bcope-17', order: 8, text: 'Tenho procurado extrair algum aprendizado positivo do que está acontecendo.', dimensionId: 'cope-problema' },

    // Foco na Emoção & Suporte (10 itens = Apoio Emocional, Desabafo, Aceitação, Humor, Fé/Espiritualidade)
    { id: 'bcope-5', order: 9, text: 'Tenho buscado apoio emocional e acolhimento junto a pessoas próximas.', dimensionId: 'cope-emocao' },
    { id: 'bcope-15', order: 10, text: 'Tenho recebido conforto e compreensão de alguém em quem confio.', dimensionId: 'cope-emocao' },
    { id: 'bcope-9', order: 11, text: 'Tenho colocado para fora o que sinto em vez de engolir tudo sozinho(a).', dimensionId: 'cope-emocao' },
    { id: 'bcope-21', order: 12, text: 'Tenho expressado meus sentimentos negativos abertamente quando o peso aumenta.', dimensionId: 'cope-emocao' },
    { id: 'bcope-20', order: 13, text: 'Tenho aceitado a realidade do que aconteceu para poder seguir adiante.', dimensionId: 'cope-emocao' },
    { id: 'bcope-24', order: 14, text: 'Tenho aprendido a conviver com os limites reais da situação.', dimensionId: 'cope-emocao' },
    { id: 'bcope-18', order: 15, text: 'Tenho feito piadas ou usado bom humor para aliviar a tensão do momento.', dimensionId: 'cope-emocao' },
    { id: 'bcope-28', order: 16, text: 'Tenho rido de aspectos curiosos ou absurdos da situação para respirar melhor.', dimensionId: 'cope-emocao' },
    { id: 'bcope-22', order: 17, text: 'Tenho buscado força e conforto na minha fé, espiritualidade ou valores maiores.', dimensionId: 'cope-emocao' },
    { id: 'bcope-27', order: 18, text: 'Tenho orado, meditado ou me conectado com minha dimensão espiritual.', dimensionId: 'cope-emocao' },

    // Esquiva / Desgaste (10 itens = Autodistração, Negação, Uso de Substâncias, Desistência, Autoculpabilização)
    { id: 'bcope-1', order: 19, text: 'Tenho recorrido ao trabalho, telas ou outras distrações para não pensar no problema.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-19', order: 20, text: 'Tenho procurado assistir a séries, dormir ou me ocupar para tirar o problema da cabeça.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-3', order: 21, text: 'Tenho dito a mim mesmo(a) que isso não é tão real ou sério assim.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-8', order: 22, text: 'Tenho recusado acreditar plenamente que o problema esteja acontecendo.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-4', order: 23, text: 'Tenho usado álcool ou alguma substância para me sentir melhor emocionalmente.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-11', order: 24, text: 'Tenho recorrido a bebida ou substâncias para conseguir atravessar momentos pesados.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-6', order: 25, text: 'Tenho desistido de tentar resolver a situação por achar que não adianta.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-16', order: 26, text: 'Tenho jogado a toalha na tentativa de enfrentar o que está me incomodando.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-13', order: 27, text: 'Tenho criticado a mim mesmo(a) com dureza pelo que está acontecendo.', dimensionId: 'cope-evitacao' },
    { id: 'bcope-26', order: 28, text: 'Tenho me culpado pela maior parte dos problemas que estou enfrentando.', dimensionId: 'cope-evitacao' },
  ],
  dimensions: [
    {
      id: 'cope-problema',
      name: 'Enfrentamento Focado no Problema (Ativo & Planejamento)',
      shortName: 'Foco no Problema',
      minScore: 8,
      maxScore: 32,
      questionIds: ['bcope-2', 'bcope-7', 'bcope-14', 'bcope-25', 'bcope-10', 'bcope-23', 'bcope-12', 'bcope-17'],
      bands: [
        { id: 'low', min: 8, max: 16, label: 'Uso Baixo de Estratégias Ativas', tone: 'caution' },
        { id: 'mod', min: 17, max: 24, label: 'Uso Moderado', tone: 'neutral' },
        { id: 'high', min: 25, max: 32, label: 'Forte Mobilização Prática', tone: 'positive' },
      ],
      description: 'Reúne ação direta, planejamento estratégico, ajuda instrumental e reenquadramento construtivo.',
    },
    {
      id: 'cope-emocao',
      name: 'Regulação Emocional e Suporte Social',
      shortName: 'Emoção & Suporte',
      minScore: 10,
      maxScore: 40,
      questionIds: ['bcope-5', 'bcope-15', 'bcope-9', 'bcope-21', 'bcope-20', 'bcope-24', 'bcope-18', 'bcope-28', 'bcope-22', 'bcope-27'],
      bands: [
        { id: 'low', min: 10, max: 19, label: 'Baixo Uso de Apoio & Expressão', tone: 'caution' },
        { id: 'mod', min: 20, max: 29, label: 'Regulação Moderada', tone: 'neutral' },
        { id: 'high', min: 30, max: 40, label: 'Boa Rede de Apoio e Aceitação', tone: 'positive' },
      ],
      description: 'Reúne acolhimento emocional, desabafo, aceitação, humor regulador e espiritualidade.',
    },
    {
      id: 'cope-evitacao',
      name: 'Enfrentamento por Esquiva e Desgaste',
      shortName: 'Esquiva / Evitação',
      minScore: 10,
      maxScore: 40,
      questionIds: ['bcope-1', 'bcope-19', 'bcope-3', 'bcope-8', 'bcope-4', 'bcope-11', 'bcope-6', 'bcope-16', 'bcope-13', 'bcope-26'],
      bands: [
        { id: 'low', min: 10, max: 17, label: 'Baixa Esquiva (Saudável)', tone: 'positive' },
        { id: 'mod', min: 18, max: 26, label: 'Esquiva / Autocrítica Moderada', tone: 'caution' },
        { id: 'high', min: 27, max: 40, label: 'Alta Evitação ou Desistência', tone: 'alert' },
      ],
      description: 'Reúne distração excessiva, negação, substâncias, desistência e autoculpabilização.',
    },
  ],
};

// =============================================================================
// 10. BONUS PROFISSIONAL — CBI (Copenhagen Burnout Inventory · 19 itens · Livre)
// =============================================================================
const cbiFreqOptions: OptionDefinition[] = [
  { value: 0, label: 'Nunca / Quase nunca (0)' },
  { value: 25, label: 'Raramente (25)' },
  { value: 50, label: 'Às vezes (50)' },
  { value: 75, label: 'Frequentemente (75)' },
  { value: 100, label: 'Sempre (100)' },
];

const cbiIntensityOptions: OptionDefinition[] = [
  { value: 0, label: 'Em grau muito baixo (0)' },
  { value: 25, label: 'Em grau baixo (25)' },
  { value: 50, label: 'Em algum grau (50)' },
  { value: 75, label: 'Em grau alto (75)' },
  { value: 100, label: 'Em grau muito alto (100)' },
];

export const cbiConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Responda considerando como você tem se sentido em relação à sua energia física/emocional, ao seu trabalho e ao convívio com clientes, colegas ou pessoas atendidas.',
  timeframe: 'Desgaste e esgotamento atual',
  defaultOptions: cbiFreqOptions,
  scoringMode: 'mean100',
  missingPolicy: { strategy: 'prorate', minAnswered: 4 },
  questions: [
    // Burnout Pessoal (6 itens)
    { id: 'cbi-1', order: 1, text: 'Com que frequência você se sente cansado(a)?', dimensionId: 'cbi-pessoal' },
    { id: 'cbi-2', order: 2, text: 'Com que frequência você se sente fisicamente esgotado(a)?', dimensionId: 'cbi-pessoal' },
    { id: 'cbi-3', order: 3, text: 'Com que frequência você se sente emocionalmente esgotado(a)?', dimensionId: 'cbi-pessoal' },
    { id: 'cbi-4', order: 4, text: 'Com que frequência você pensa: "Eu não aguento mais"?', dimensionId: 'cbi-pessoal' },
    { id: 'cbi-5', order: 5, text: 'Com que frequência você se sente desgastado(a) / exaurido(a)?', dimensionId: 'cbi-pessoal' },
    { id: 'cbi-6', order: 6, text: 'Com que frequência você se sente fraco(a) e suscetível a adoecer?', dimensionId: 'cbi-pessoal' },
    // Burnout no Trabalho (7 itens; item 10 invertido)
    { id: 'cbi-7', order: 7, text: 'O seu trabalho é emocionalmente exaustivo para você?', dimensionId: 'cbi-trabalho', options: cbiIntensityOptions },
    { id: 'cbi-8', order: 8, text: 'Você se sente esgotado(a) por causa do seu trabalho?', dimensionId: 'cbi-trabalho', options: cbiIntensityOptions },
    { id: 'cbi-9', order: 9, text: 'O seu trabalho deixa você frustrado(a)?', dimensionId: 'cbi-trabalho', options: cbiIntensityOptions },
    { id: 'cbi-10', order: 10, text: 'Você se sente exausto(a) ao final de um dia de trabalho?', dimensionId: 'cbi-trabalho' },
    { id: 'cbi-11', order: 11, text: 'Você se sente cansado(a) logo pela manhã só de pensar em mais um dia de trabalho?', dimensionId: 'cbi-trabalho' },
    { id: 'cbi-12', order: 12, text: 'Você sente que cada hora de trabalho é cansativa para você?', dimensionId: 'cbi-trabalho' },
    { id: 'cbi-13', order: 13, text: 'Você tem energia suficiente para a família e amigos durante o tempo livre?', reverseScored: true, dimensionId: 'cbi-trabalho' },
    // Burnout na Relação com Pessoas / Clientes (6 itens)
    { id: 'cbi-14', order: 14, text: 'Você acha difícil trabalhar diretamente com pessoas / clientes / usuários?', dimensionId: 'cbi-clientes', options: cbiIntensityOptions },
    { id: 'cbi-15', order: 15, text: 'Você acha frustrante trabalhar com pessoas / clientes?', dimensionId: 'cbi-clientes', options: cbiIntensityOptions },
    { id: 'cbi-16', order: 16, text: 'Trabalhar com pessoas / clientes suga sua energia?', dimensionId: 'cbi-clientes', options: cbiIntensityOptions },
    { id: 'cbi-17', order: 17, text: 'Você sente que entrega mais do que recebe de volta ao lidar com pessoas / clientes?', dimensionId: 'cbi-clientes', options: cbiIntensityOptions },
    { id: 'cbi-18', order: 18, text: 'Você está cansado(a) de lidar com pessoas / clientes no trabalho?', dimensionId: 'cbi-clientes' },
    { id: 'cbi-19', order: 19, text: 'Você às vezes se pergunta por quanto tempo ainda vai conseguir continuar trabalhando com pessoas?', dimensionId: 'cbi-clientes' },
  ],
  dimensions: [
    {
      id: 'cbi-pessoal',
      name: 'Burnout Pessoal (Fadiga e Exaustão Geral)',
      shortName: 'Burnout Pessoal',
      minScore: 0,
      maxScore: 100,
      questionIds: ['cbi-1', 'cbi-2', 'cbi-3', 'cbi-4', 'cbi-5', 'cbi-6'],
      bands: [
        { id: 'low', min: 0, max: 49, label: 'Baixo (< 50)', tone: 'positive' },
        { id: 'mod', min: 50, max: 74, label: 'Moderado (50–74)', tone: 'caution' },
        { id: 'high', min: 75, max: 99, label: 'Alto (75–99)', tone: 'alert' },
        { id: 'sev', min: 100, max: 100, label: 'Severo (100)', tone: 'alert' },
      ],
      description: 'Média de 0 a 100 medindo exaustão física e psicológica independente do contexto.',
    },
    {
      id: 'cbi-trabalho',
      name: 'Burnout Relacionado ao Trabalho',
      shortName: 'Burnout Trabalho',
      minScore: 0,
      maxScore: 100,
      questionIds: ['cbi-7', 'cbi-8', 'cbi-9', 'cbi-10', 'cbi-11', 'cbi-12', 'cbi-13'],
      bands: [
        { id: 'low', min: 0, max: 49, label: 'Baixo (< 50)', tone: 'positive' },
        { id: 'mod', min: 50, max: 74, label: 'Moderado (50–74)', tone: 'caution' },
        { id: 'high', min: 75, max: 99, label: 'Alto (75–99)', tone: 'alert' },
        { id: 'sev', min: 100, max: 100, label: 'Severo (100)', tone: 'alert' },
      ],
      description: 'Média de 0 a 100 medindo desgaste atribuído diretamente às demandas ocupacionais.',
    },
    {
      id: 'cbi-clientes',
      name: 'Burnout na Relação com Pessoas / Clientes',
      shortName: 'Burnout Pessoas',
      minScore: 0,
      maxScore: 100,
      questionIds: ['cbi-14', 'cbi-15', 'cbi-16', 'cbi-17', 'cbi-18', 'cbi-19'],
      bands: [
        { id: 'low', min: 0, max: 49, label: 'Baixo (< 50)', tone: 'positive' },
        { id: 'mod', min: 50, max: 74, label: 'Moderado (50–74)', tone: 'caution' },
        { id: 'high', min: 75, max: 99, label: 'Alto (75–99)', tone: 'alert' },
        { id: 'sev', min: 100, max: 100, label: 'Severo (100)', tone: 'alert' },
      ],
      description: 'Média de 0 a 100 medindo esgotamento gerado pelo atendimento ou interação humana constante.',
    },
  ],
};

// =============================================================================
// 11. BONUS PROFISSIONAL — WHOQOL-BREF (Qualidade de Vida OMS · 26 itens · Livre OMS)
// =============================================================================
const whoqolQualityOptions: OptionDefinition[] = [
  { value: 1, label: 'Muito ruim' },
  { value: 2, label: 'Ruim' },
  { value: 3, label: 'Nem ruim nem boa' },
  { value: 4, label: 'Boa' },
  { value: 5, label: 'Muito boa' },
];

const whoqolSatisfactionOptions: OptionDefinition[] = [
  { value: 1, label: 'Muito insatisfeito(a)' },
  { value: 2, label: 'Insatisfeito(a)' },
  { value: 3, label: 'Nem satisfeito nem insatisfeito' },
  { value: 4, label: 'Satisfeito(a)' },
  { value: 5, label: 'Muito satisfeito(a)' },
];

const whoqolIntensityOptions: OptionDefinition[] = [
  { value: 1, label: 'Nada' },
  { value: 2, label: 'Muito pouco' },
  { value: 3, label: 'Mais ou menos' },
  { value: 4, label: 'Bastante' },
  { value: 5, label: 'Extremamente' },
];

const whoqolCapacityOptions: OptionDefinition[] = [
  { value: 1, label: 'Nada' },
  { value: 2, label: 'Muito pouco' },
  { value: 3, label: 'Médio' },
  { value: 4, label: 'Muito' },
  { value: 5, label: 'Completamente' },
];

const whoqolAlwaysOptions: OptionDefinition[] = [
  { value: 1, label: 'Nunca' },
  { value: 2, label: 'Algumas vezes' },
  { value: 3, label: 'Frequentemente' },
  { value: 4, label: 'Muito frequentemente' },
  { value: 5, label: 'Sempre' },
];

export const whoqolBrefConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Este questionário pergunta como você avalia sua qualidade de vida, saúde e outras áreas nas últimas duas semanas. Escolha a opção que melhor descreve sua realidade.',
  timeframe: 'Últimas 2 semanas',
  defaultOptions: whoqolIntensityOptions,
  scoringMode: 'mean100',
  missingPolicy: { strategy: 'prorate', minAnswered: 2 },
  questions: [
    { id: 'wq-1', order: 1, text: 'Como você avaliaria sua qualidade de vida?', options: whoqolQualityOptions, dimensionId: 'whoqol-geral' },
    { id: 'wq-2', order: 2, text: 'Quão satisfeito(a) você está com a sua saúde?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-geral' },
    { id: 'wq-3', order: 3, text: 'Em que medida você acha que sua dor física impede você de fazer o que precisa?', reverseScored: true, dimensionId: 'whoqol-fisico' },
    { id: 'wq-4', order: 4, text: 'O quanto você precisa de algum tratamento médico para levar sua vida diária?', reverseScored: true, dimensionId: 'whoqol-fisico' },
    { id: 'wq-5', order: 5, text: 'O quanto você aproveita a vida?', dimensionId: 'whoqol-psicologico' },
    { id: 'wq-6', order: 6, text: 'Em que medida você acha que a sua vida tem sentido?', dimensionId: 'whoqol-psicologico' },
    { id: 'wq-7', order: 7, text: 'O quanto você consegue se concentrar?', dimensionId: 'whoqol-psicologico' },
    { id: 'wq-8', order: 8, text: 'Quão seguro(a) você se sente em sua vida diária?', dimensionId: 'whoqol-ambiente' },
    { id: 'wq-9', order: 9, text: 'Quão saudável é o seu ambiente físico (clima, barulho, poluição, atrativos)?', dimensionId: 'whoqol-ambiente' },
    { id: 'wq-10', order: 10, text: 'Você tem energia suficiente para seu dia a dia?', options: whoqolCapacityOptions, dimensionId: 'whoqol-fisico' },
    { id: 'wq-11', order: 11, text: 'Você é capaz de aceitar sua aparência física?', options: whoqolCapacityOptions, dimensionId: 'whoqol-psicologico' },
    { id: 'wq-12', order: 12, text: 'Você tem dinheiro suficiente para satisfazer suas necessidades?', options: whoqolCapacityOptions, dimensionId: 'whoqol-ambiente' },
    { id: 'wq-13', order: 13, text: 'Quão disponíveis para você estão as informações de que precisa no seu dia a dia?', options: whoqolCapacityOptions, dimensionId: 'whoqol-ambiente' },
    { id: 'wq-14', order: 14, text: 'Em que medida você tem oportunidades de atividade de lazer?', options: whoqolCapacityOptions, dimensionId: 'whoqol-ambiente' },
    { id: 'wq-15', order: 15, text: 'Quão bem você é capaz de se locomover?', options: whoqolQualityOptions, dimensionId: 'whoqol-fisico' },
    { id: 'wq-16', order: 16, text: 'Quão satisfeito(a) você está com o seu sono?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-fisico' },
    { id: 'wq-17', order: 17, text: 'Quão satisfeito(a) você está com sua capacidade de desempenhar as atividades do dia a dia?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-fisico' },
    { id: 'wq-18', order: 18, text: 'Quão satisfeito(a) você está com sua capacidade para o trabalho?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-fisico' },
    { id: 'wq-19', order: 19, text: 'Quão satisfeito(a) você está consigo mesmo(a)?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-psicologico' },
    { id: 'wq-20', order: 20, text: 'Quão satisfeito(a) você está com suas relações pessoais (amigos, parentes, colegas)?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-social' },
    { id: 'wq-21', order: 21, text: 'Quão satisfeito(a) você está com sua vida sexual?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-social' },
    { id: 'wq-22', order: 22, text: 'Quão satisfeito(a) você está com o apoio que recebe dos seus amigos?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-social' },
    { id: 'wq-23', order: 23, text: 'Quão satisfeito(a) você está com as condições do local onde mora?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-ambiente' },
    { id: 'wq-24', order: 24, text: 'Quão satisfeito(a) você está com o seu acesso aos serviços de saúde?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-ambiente' },
    { id: 'wq-25', order: 25, text: 'Quão satisfeito(a) você está com o seu meio de transporte?', options: whoqolSatisfactionOptions, dimensionId: 'whoqol-ambiente' },
    { id: 'wq-26', order: 26, text: 'Com que frequência você tem sentimentos negativos tais como mau humor, desespero, ansiedade ou depressão?', options: whoqolAlwaysOptions, reverseScored: true, dimensionId: 'whoqol-psicologico' },
  ],
  dimensions: [
    {
      id: 'whoqol-fisico',
      name: 'Domínio I · Físico (Dor, Energia, Sono, Mobilidade)',
      shortName: 'Físico (0–100)',
      minScore: 0,
      maxScore: 100,
      questionIds: ['wq-3', 'wq-4', 'wq-10', 'wq-15', 'wq-16', 'wq-17', 'wq-18'],
      bands: [
        { id: 'low', min: 0, max: 44, label: 'Qualidade Física Comprometida (< 45)', tone: 'alert' },
        { id: 'mod', min: 45, max: 69, label: 'Qualidade Física Moderada (45–69)', tone: 'neutral' },
        { id: 'good', min: 70, max: 100, label: 'Boa Qualidade Física (70–100)', tone: 'positive' },
      ],
      description: 'Escala OMS transformada de 0 a 100 ((média - 1) × 25).',
    },
    {
      id: 'whoqol-psicologico',
      name: 'Domínio II · Psicológico (Autoestima, Sentido, Afetos)',
      shortName: 'Psicológico (0–100)',
      minScore: 0,
      maxScore: 100,
      questionIds: ['wq-5', 'wq-6', 'wq-7', 'wq-11', 'wq-19', 'wq-26'],
      bands: [
        { id: 'low', min: 0, max: 44, label: 'Desgaste Psicológico (< 45)', tone: 'alert' },
        { id: 'mod', min: 45, max: 69, label: 'Qualidade Psicológica Moderada (45–69)', tone: 'neutral' },
        { id: 'good', min: 70, max: 100, label: 'Bem-Estar Psicológico Preservado (70–100)', tone: 'positive' },
      ],
      description: 'Escala OMS transformada de 0 a 100.',
    },
    {
      id: 'whoqol-social',
      name: 'Domínio III · Relações Sociais (Vínculos e Apoio)',
      shortName: 'Social (0–100)',
      minScore: 0,
      maxScore: 100,
      questionIds: ['wq-20', 'wq-21', 'wq-22'],
      bands: [
        { id: 'low', min: 0, max: 44, label: 'Suporte Social Fragilizado (< 45)', tone: 'alert' },
        { id: 'mod', min: 45, max: 69, label: 'Relações Moderadas (45–69)', tone: 'neutral' },
        { id: 'good', min: 70, max: 100, label: 'Rede Social Satisfatória (70–100)', tone: 'positive' },
      ],
      description: 'Escala OMS transformada de 0 a 100.',
    },
    {
      id: 'whoqol-ambiente',
      name: 'Domínio IV · Meio Ambiente (Segurança, Lazer, Acesso)',
      shortName: 'Ambiente (0–100)',
      minScore: 0,
      maxScore: 100,
      questionIds: ['wq-8', 'wq-9', 'wq-12', 'wq-13', 'wq-14', 'wq-23', 'wq-24', 'wq-25'],
      bands: [
        { id: 'low', min: 0, max: 44, label: 'Ambiente Restritivo (< 45)', tone: 'caution' },
        { id: 'mod', min: 45, max: 69, label: 'Condições Moderadas (45–69)', tone: 'neutral' },
        { id: 'good', min: 70, max: 100, label: 'Ambiente Favorável (70–100)', tone: 'positive' },
      ],
      description: 'Escala OMS transformada de 0 a 100.',
    },
    {
      id: 'whoqol-geral',
      name: 'Percepção Global de Saúde & Qualidade de Vida',
      shortName: 'Geral (0–100)',
      minScore: 0,
      maxScore: 100,
      questionIds: ['wq-1', 'wq-2'],
      bands: [
        { id: 'low', min: 0, max: 44, label: 'Avaliação Global Baixa (< 45)', tone: 'caution' },
        { id: 'mod', min: 45, max: 69, label: 'Avaliação Global Intermediária (45–69)', tone: 'neutral' },
        { id: 'good', min: 70, max: 100, label: 'Avaliação Global Positiva (70–100)', tone: 'positive' },
      ],
      description: 'Média dos 2 itens gerais de abertura da OMS convertida para 0–100.',
    },
  ],
};

// =============================================================================
// 12. BONUS PROFISSIONAL — COMET ANSIEDADE MOMENTÂNEA (Estado Atual · 12 itens)
// =============================================================================
export const cometAnsiedadeEstadoConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Observe como você está se sentindo AGORA, neste exato momento, e marque o nível que melhor descreve seu estado atual.',
  timeframe: 'Neste exato momento (Estado situacional)',
  defaultOptions: [
    { value: 1, label: 'Nada' },
    { value: 2, label: 'Um pouco' },
    { value: 3, label: 'Bastante' },
    { value: 4, label: 'Muitíssimo' },
  ],
  scoringMode: 'sum',
  missingPolicy: { strategy: 'require-complete' },
  questions: [
    { id: 'cans-1', order: 1, text: 'Sinto-me calmo(a) e tranquilo(a) neste instante.', reverseScored: true },
    { id: 'cans-2', order: 2, text: 'Sinto tensão ou aperto físico no corpo agora.' },
    { id: 'cans-3', order: 3, text: 'Estou preocupado(a) com possíveis problemas imediatos.' },
    { id: 'cans-4', order: 4, text: 'Sinto-me seguro(a) e amparado(a) neste momento.', reverseScored: true },
    { id: 'cans-5', order: 5, text: 'Sinto inquietação interna ou dificuldade de ficar relaxado(a) agora.' },
    { id: 'cans-6', order: 6, text: 'Estou com a mente leve e descansada neste instante.', reverseScored: true },
    { id: 'cans-7', order: 7, text: 'Sinto nervosismo ou apreensão visível no momento.' },
    { id: 'cans-8', order: 8, text: 'Estou sereno(a) para conversar e tomar decisões agora.', reverseScored: true },
    { id: 'cans-9', order: 9, text: 'Sinto aceleração mental ou dificuldade de desacelerar os pensamentos agora.' },
    { id: 'cans-10', order: 10, text: 'Sinto-me confortável e emocionalmente estável neste momento.', reverseScored: true },
    { id: 'cans-11', order: 11, text: 'Sinto medo ou pressentimento desconfortável sem explicação clara agora.' },
    { id: 'cans-12', order: 12, text: 'Sinto-me confiante e sob controle emocional neste momento.', reverseScored: true },
  ],
  dimensions: [
    {
      id: 'ansiedade-estado',
      name: 'Ativação Ansiosa Situacional (Momento Atual)',
      shortName: 'Ansiedade Atual (12–48)',
      minScore: 12,
      maxScore: 48,
      questionIds: Array.from({ length: 12 }, (_, i) => `cans-${i + 1}`),
      bands: [
        { id: 'calm', min: 12, max: 22, label: 'Calma Situacional Preservada (12–22)', tone: 'positive' },
        { id: 'moderate', min: 23, max: 34, label: 'Apreensão Situacional Moderada (23–34)', tone: 'caution' },
        { id: 'high', min: 35, max: 48, label: 'Ansiedade Momentânea Elevada (35–48)', tone: 'alert' },
      ],
      description: 'Soma de 12 a 48 pontos (com 6 itens positivos de serenidade invertidos).',
    },
  ],
};

// =============================================================================
// 13. BONUS PROFISSIONAL — COMET RELAÇÃO COM ALIMENTAÇÃO, CORPO & SONO (16 itens)
// =============================================================================
export const cometAlimentacaoSonoConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Indique com que frequência as situações abaixo têm acontecido com você nas últimas 4 semanas em relação à alimentação, imagem corporal e sono.',
  timeframe: 'Últimas 4 semanas',
  defaultOptions: freq4ZeroPt,
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 6 },
  questions: [
    // Alimentação & Imagem Corporal (8 itens)
    { id: 'caso-1', order: 1, text: 'Senti ansiedade intensa ou medo de ganhar peso fora de proporção com minha saúde.', dimensionId: 'corpo-alimentacao' },
    { id: 'caso-2', order: 2, text: 'Preocupei-me com comida e calorias a ponto de atrapalhar meu foco no trabalho ou lazer.', dimensionId: 'corpo-alimentacao' },
    { id: 'caso-3', order: 3, text: 'Tive episódios em que comi grande quantidade sem conseguir parar e senti culpa forte depois.', dimensionId: 'corpo-alimentacao' },
    { id: 'caso-4', order: 4, text: 'Pulei refeições ou restringi comida de forma rígida para compensar algo que comi.', dimensionId: 'corpo-alimentacao' },
    { id: 'caso-5', order: 5, text: 'Evitei encontros sociais ou fotos por desconforto intenso com a minha aparência física.', dimensionId: 'corpo-alimentacao' },
    { id: 'caso-6', order: 6, text: 'Usei comida principalmente para anestesiar estresse, tristeza ou solidão.', dimensionId: 'corpo-alimentacao' },
    { id: 'caso-7', order: 7, text: 'Senti que meu valor pessoal varia diretamente conforme o número na balança.', dimensionId: 'corpo-alimentacao' },
    { id: 'caso-8', order: 8, text: 'Mantive uma relação tranquila e regular com minhas refeições diárias.', reverseScored: true, dimensionId: 'corpo-alimentacao' },
    // Sono & Recuperação Fisiológica (8 itens)
    { id: 'caso-9', order: 9, text: 'Demorei muito para pegar no sono mesmo estando fisicamente cansado(a).', dimensionId: 'corpo-sono' },
    { id: 'caso-10', order: 10, text: 'Acordei no meio da noite com a mente acelerada ou com dificuldade para voltar a dormir.', dimensionId: 'corpo-sono' },
    { id: 'caso-11', order: 11, text: 'Acordei me sentindo tão cansado(a) quanto na hora em que fui me deitar.', dimensionId: 'corpo-sono' },
    { id: 'caso-12', order: 12, text: 'Meus horários de dormir e acordar variaram de forma caótica durante a semana.', dimensionId: 'corpo-sono' },
    { id: 'caso-13', order: 13, text: 'Senti sonolência ou queda importante de energia durante o dia por falta de descanso.', dimensionId: 'corpo-sono' },
    { id: 'caso-14', order: 14, text: 'Precisei de telas, estimulantes ou medicações por conta própria para atravessar o dia/noite.', dimensionId: 'corpo-sono' },
    { id: 'caso-15', order: 15, text: 'Acordei antes do despertador com sensação de inquietação ou aperto emocional.', dimensionId: 'corpo-sono' },
    { id: 'caso-16', order: 16, text: 'Tive noites reparadoras que devolveram disposição física pela manhã.', reverseScored: true, dimensionId: 'corpo-sono' },
  ],
  dimensions: [
    {
      id: 'corpo-alimentacao',
      name: 'Sobrecarga na Relação com Alimentação e Corpo',
      shortName: 'Alimentação & Corpo',
      minScore: 0,
      maxScore: 32,
      questionIds: Array.from({ length: 8 }, (_, i) => `caso-${i + 1}`),
      bands: [
        { id: 'low', min: 0, max: 10, label: 'Baixo Sinal de Risco (0–10)', tone: 'positive' },
        { id: 'mod', min: 11, max: 20, label: 'Atenção Nutricional / Emocional (11–20)', tone: 'caution' },
        { id: 'high', min: 21, max: 32, label: 'Sobrecarga Relevante (21–32)', tone: 'alert' },
      ],
      description: 'Avalia rigidez alimentar, episódios de compulsão/culpa e sofrimento com imagem corporal.',
    },
    {
      id: 'corpo-sono',
      name: 'Prejuízo de Sono e Recuperação Diária',
      shortName: 'Qualidade do Sono',
      minScore: 0,
      maxScore: 32,
      questionIds: Array.from({ length: 8 }, (_, i) => `caso-${i + 9}`),
      bands: [
        { id: 'low', min: 0, max: 10, label: 'Sono Preservado (0–10)', tone: 'positive' },
        { id: 'mod', min: 11, max: 20, label: 'Sono Irregular / Levemente Comprometido (11–20)', tone: 'caution' },
        { id: 'high', min: 21, max: 32, label: 'Privação / Desgaste Severo de Sono (21–32)', tone: 'alert' },
      ],
      description: 'Avalia latência, fragmentação, irregularidade de ritmo circadiano e fadiga diurna.',
    },
  ],
};

// =============================================================================
// 14. BONUS PROFISSIONAL — COMET COMUNICAÇÃO & FLEXIBILIDADE SOCIAL (12 itens)
// =============================================================================
export const cometComunicacaoSocialConfig: ActiveQuestionnaireConfig = {
  instructions:
    'Leia cada afirmação pensando em como você costuma perceber interações sociais, expressões indiretas e mudanças de rotina em conversas.',
  timeframe: 'Padrões habituais de interação e comunicação',
  defaultOptions: agree5Pt,
  scoringMode: 'subscales',
  missingPolicy: { strategy: 'prorate', minAnswered: 5 },
  questions: [
    // Leitura & Reciprocidade Social (6 itens)
    { id: 'ccom-1', order: 1, text: 'Acho cansativo ou confuso decifrar indiretas, ironias ou o que não foi dito claramente.', dimensionId: 'com-leitura' },
    { id: 'ccom-2', order: 2, text: 'Sinto necessidade de ensaiar mentalmente frases antes de ligações ou encontros sociais.', dimensionId: 'com-leitura' },
    { id: 'ccom-3', order: 3, text: 'Prefiro mensagens escritas e diretas a conversas informais espontâneas em grupo.', dimensionId: 'com-leitura' },
    { id: 'ccom-4', order: 4, text: 'Capturo facilmente pelo rosto ou tom de voz se alguém ficou chateado(a) ou entediado(a).', reverseScored: true, dimensionId: 'com-leitura' },
    { id: 'ccom-5', order: 5, text: 'Depois de socializar por algumas horas, sinto exaustão por ter "atuado" para parecer natural.', dimensionId: 'com-leitura' },
    { id: 'ccom-6', order: 6, text: 'Acompanho o ritmo de bate-papo leve em grupo com total naturalidade.', reverseScored: true, dimensionId: 'com-leitura' },
    // Flexibilidade de Rotina & Hiperfoco (6 itens)
    { id: 'ccom-7', order: 7, text: 'Mudanças de plano de última hora me causam grande desconforto ou desorganização interna.', dimensionId: 'com-flexibilidade' },
    { id: 'ccom-8', order: 8, text: 'Quando me interesso por um assunto ou regra, mergulho fundo nos mínimos detalhes por horas.', dimensionId: 'com-flexibilidade' },
    { id: 'ccom-9', order: 9, text: 'Prefiro fazer atividades do meu jeito exato de sempre e me incomodo quando alteram a ordem.', dimensionId: 'com-flexibilidade' },
    { id: 'ccom-10', order: 10, text: 'Troco de tarefa ou improviso tranquilamente quando a agenda do dia muda de repente.', reverseScored: true, dimensionId: 'com-flexibilidade' },
    { id: 'ccom-11', order: 11, text: 'Tenho interesses muito específicos que acompanho com intensidade bem maior que a média.', dimensionId: 'com-flexibilidade' },
    { id: 'ccom-12', order: 12, text: 'Lido sem tensão com regras ambíguas ou instruções abertas sem passo a passo.', reverseScored: true, dimensionId: 'com-flexibilidade' },
  ],
  dimensions: [
    {
      id: 'com-leitura',
      name: 'Esforço de Leitura e Comunicação Social',
      shortName: 'Leitura Social',
      minScore: 6,
      maxScore: 30,
      questionIds: ['ccom-1', 'ccom-2', 'ccom-3', 'ccom-4', 'ccom-5', 'ccom-6'],
      bands: [
        { id: 'low', min: 6, max: 14, label: 'Comunicação Espontânea (6–14)', tone: 'positive' },
        { id: 'mod', min: 15, max: 22, label: 'Preferência por Clareza Direta (15–22)', tone: 'neutral' },
        { id: 'high', min: 23, max: 30, label: 'Alto Esforço de Tradução Social (23–30)', tone: 'caution' },
      ],
      description: 'Esforço consciente para ler entrelinhas, sustentar papo informal e compensar desgaste social.',
    },
    {
      id: 'com-flexibilidade',
      name: 'Rigidez de Rotina e Foco Detalhista',
      shortName: 'Rotina & Foco',
      minScore: 6,
      maxScore: 30,
      questionIds: ['ccom-7', 'ccom-8', 'ccom-9', 'ccom-10', 'ccom-11', 'ccom-12'],
      bands: [
        { id: 'low', min: 6, max: 14, label: 'Alta Flexibilidade Situacional (6–14)', tone: 'positive' },
        { id: 'mod', min: 15, max: 22, label: 'Foco Estruturado Moderado (15–22)', tone: 'neutral' },
        { id: 'high', min: 23, max: 30, label: 'Forte Necessidade de Previsibilidade (23–30)', tone: 'caution' },
      ],
      description: 'Sensibilidade a mudanças bruscas de rotina e intensidade de hiperfoco em interesses específicos.',
    },
  ],
};
