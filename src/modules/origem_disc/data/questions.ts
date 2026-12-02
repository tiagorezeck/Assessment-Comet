import { DiscFactor } from '../types';

export interface BlockAAlternative {
  factor: DiscFactor;
  text: string;
}

export interface BlockAQuestion {
  id: string; // A01..A12
  order: number; // 1..12
  block: 'A';
  context: string;
  prompt: string;
  alternatives: BlockAAlternative[];
}

export interface BlockBAlternative {
  factor: DiscFactor;
  text: string;
}

export interface BlockBQuestion {
  id: string; // B01..B08
  order: number; // 13..20
  block: 'B';
  context: string;
  prompt: string;
  alternatives: BlockBAlternative[];
}

export interface BlockCAlternative {
  factor: DiscFactor;
  text: string;
}

export interface BlockCQuestion {
  id: string; // C01..C08
  order: number; // 21..28
  block: 'C';
  context: string;
  prompt: string;
  alternatives: BlockCAlternative[];
}

export interface BlockDOption {
  id: string;
  label: string;
  linkedFactors: DiscFactor[];
  /** Identifica se representa ausência/neutralidade sem padrão marcado */
  isNeutral?: boolean;
  /** Estratégia adaptativa associada quando aplicável */
  strategyId?: string;
}

export interface BlockDQuestion {
  id: string; // D01..D04
  order: number; // 29..32
  block: 'D';
  kind: 'learned_observation' | 'conscious_opposition' | 'incorporated_traits' | 'own_differentiation';
  context: string;
  prompt: string;
  helperText: string;
  options: BlockDOption[];
  allowNote: boolean;
  notePlaceholder: string;
}

export type OrigemDiscQuestion =
  | BlockAQuestion
  | BlockBQuestion
  | BlockCQuestion
  | BlockDQuestion;

// ─────────────────────────────────────────────────────────────────────────────
// BLOCO A — 12 SITUAÇÕES DE REFERÊNCIAS COMPORTAMENTAIS FAMILIARES (ATÉ 18 ANOS)
// Ordem dos fatores D/I/S/C variada intencionalmente em cada questão
// ─────────────────────────────────────────────────────────────────────────────
export const BLOCK_A_QUESTIONS: BlockAQuestion[] = [
  {
    id: 'A01',
    order: 1,
    block: 'A',
    context: 'Resolução de problemas',
    prompt: 'Quando acontecia um problema ou uma situação inesperada em casa, como seus responsáveis costumavam reagir?',
    alternatives: [
      { factor: 'D', text: 'Assumia o controle rapidamente, ia direto ao ponto e buscava resolver logo.' },
      { factor: 'I', text: 'Conversava bastante, envolvia as pessoas e tentava aliviar o clima enquanto buscava saídas.' },
      { factor: 'S', text: 'Procurava manter a calma, acolher todos e preservar a tranquilidade da casa.' },
      { factor: 'C', text: 'Analisava os fatos com cuidado, checava detalhes e buscava a solução mais correta.' },
    ],
  },
  {
    id: 'A02',
    order: 2,
    block: 'A',
    context: 'Tomada de decisões',
    prompt: 'Quando era preciso tomar uma decisão importante para a família, qual postura aparecia com mais frequência?',
    alternatives: [
      { factor: 'I', text: 'Compartilhava ideias com entusiasmo e buscava convencer pelo diálogo e otimismo.' },
      { factor: 'C', text: 'Pesquisava informações, comparava riscos e só decidia depois de ter certeza dos dados.' },
      { factor: 'D', text: 'Decidia com firmeza e rapidez, assumindo a direção mesmo sem consenso total.' },
      { factor: 'S', text: 'Ouvia todos com paciência e preferia escolhas seguras que não gerassem rupturas.' },
    ],
  },
  {
    id: 'A03',
    order: 3,
    block: 'A',
    context: 'Comunicação e expressão',
    prompt: 'No dia a dia em casa, como seus responsáveis costumavam se comunicar e expressar o que pensavam?',
    alternatives: [
      { factor: 'S', text: 'Falava em tom tranquilo, evitava confrontos bruscos e preferia conversar em momentos calmos.' },
      { factor: 'D', text: 'Era direto e objetivo, dizendo exatamente o que esperava sem rodeios.' },
      { factor: 'C', text: 'Explicava com lógica e precisão, dando atenção a regras, motivos e coerência.' },
      { factor: 'I', text: 'Se expressava de forma aberta, contava histórias e usava gestos ou bom humor.' },
    ],
  },
  {
    id: 'A04',
    order: 4,
    block: 'A',
    context: 'Conflitos e desentendimentos',
    prompt: 'Quando surgia uma discussão ou desentendimento familiar, qual comportamento você observava?',
    alternatives: [
      { factor: 'C', text: 'Se fechava para pensar ou apontava falhas e incoerências com argumentos detalhados.' },
      { factor: 'S', text: 'Tentava apaziguar os ânimos, cedia para manter a paz ou evitava prolongar a briga.' },
      { factor: 'I', text: 'Falava bastante para tentar convencer, desabafar ou quebrar a tensão com conversa.' },
      { factor: 'D', text: 'Enfrentava de frente, defendia sua posição com firmeza e queria encerrar a disputa rápido.' },
    ],
  },
  {
    id: 'A05',
    order: 5,
    block: 'A',
    context: 'Organização da rotina',
    prompt: 'Como era conduzida a organização da casa, dos horários e das tarefas cotidianas?',
    alternatives: [
      { factor: 'I', text: 'Vivia a rotina de forma mais flexível, priorizando encontros, espontaneidade e movimento.' },
      { factor: 'D', text: 'Cobrava agilidade e resultado prático para que tudo funcionasse sem perda de tempo.' },
      { factor: 'C', text: 'Mantinha métodos bem definidos, listas, horários exatos e cada coisa em seu lugar.' },
      { factor: 'S', text: 'Sustentava os hábitos com constância e dedicação silenciosa para que ninguém ficasse desamparado.' },
    ],
  },
  {
    id: 'A06',
    order: 6,
    block: 'A',
    context: 'Regras e disciplina',
    prompt: 'Na hora de estabelecer limites, combinados e disciplina, como seus responsáveis agiam?',
    alternatives: [
      { factor: 'S', text: 'Orientava com paciência e repetição, evitando punições severas sempre que possível.' },
      { factor: 'C', text: 'Explicava o porquê de cada norma e esperava cumprimento fiel do combinado.' },
      { factor: 'D', text: 'Impunha autoridade com firmeza e esperava obediência imediata às decisões.' },
      { factor: 'I', text: 'Negociava pelo diálogo e pelo vínculo afetivo, às vezes flexibilizando regras pelo clima.' },
    ],
  },
  {
    id: 'A07',
    order: 7,
    block: 'A',
    context: 'Demonstração de afeto',
    prompt: 'Como o cuidado e a demonstração de afeto costumavam aparecer no convívio familiar?',
    alternatives: [
      { factor: 'D', text: 'Por meio de proteção prática, resolvendo problemas e garantindo que nada faltasse.' },
      { factor: 'S', text: 'Pela presença constante, escuta atenta, gestos calmos e apoio em momentos difíceis.' },
      { factor: 'I', text: 'Com abraços, elogios, brincadeiras, entusiasmo e proximidade verbal frequente.' },
      { factor: 'C', text: 'De forma reservada e discreta, demonstrando cuidado por atenção aos detalhes e responsabilidade.' },
    ],
  },
  {
    id: 'A08',
    order: 8,
    block: 'A',
    context: 'Situações de pressão',
    prompt: 'Em momentos de aperto financeiro, prazos ou dificuldades externas, como costumavam lidar com a pressão?',
    alternatives: [
      { factor: 'C', text: 'Redobrava a cautela, controlava gastos ou riscos e checava tudo minuciosamente.' },
      { factor: 'D', text: 'Acelerava o ritmo, assumia mais frentes e cobrava atitude firme de todos.' },
      { factor: 'I', text: 'Procurava manter o ânimo elevado, conversava com conhecidos e buscava apoio social.' },
      { factor: 'S', text: 'Segurava a rotina com paciência, evitando alarde para não assustar a família.' },
    ],
  },
  {
    id: 'A09',
    order: 9,
    block: 'A',
    context: 'Mudanças inesperadas',
    prompt: 'Quando planos precisavam mudar de última hora ou surgia uma novidade fora do previsto, como agiam?',
    alternatives: [
      { factor: 'I', text: 'Recebia a novidade com curiosidade e facilidade para improvisar no caminho.' },
      { factor: 'S', text: 'Ficava apreensivo no início e precisava de tempo para se adaptar sem perder a estabilidade.' },
      { factor: 'D', text: 'Já reorganizava tudo rapidamente para não perder o controle da situação.' },
      { factor: 'C', text: 'Analisava o impacto da mudança e buscava reestruturar os detalhes antes de agir.' },
    ],
  },
  {
    id: 'A10',
    order: 10,
    block: 'A',
    context: 'Responsabilidades familiares',
    prompt: 'Como cada responsável se posicionava diante das responsabilidades e compromissos da casa?',
    alternatives: [
      { factor: 'S', text: 'Assumia tarefas contínuas com lealdade, colocando o bem-estar da família antes dos próprios planos.' },
      { factor: 'C', text: 'Levava obrigações muito a sério, conferindo se tudo estava cumprido dentro do padrão certo.' },
      { factor: 'I', text: 'Tornava as tarefas mais leves e buscava companhia para dividir o momento.' },
      { factor: 'D', text: 'Tomava a frente das decisões maiores e cobrava autonomia para cada um cumprir sua parte.' },
    ],
  },
  {
    id: 'A11',
    order: 11,
    block: 'A',
    context: 'Relações sociais',
    prompt: 'Como seus responsáveis se comportavam com vizinhos, parentes e amigos fora de casa?',
    alternatives: [
      { factor: 'D', text: 'Mantinha postura firme, prática e seletiva, indo direto ao interesse ou assunto.' },
      { factor: 'I', text: 'Fazia amizade fácil, gostava de casa cheia, conversava com todos e animava o ambiente.' },
      { factor: 'C', text: 'Era mais reservado e observador, preferindo conversas objetivas e relações bem definidas.' },
      { factor: 'S', text: 'Era gentil, prestativo e discreto, cultivando poucos vínculos porém duradouros.' },
    ],
  },
  {
    id: 'A12',
    order: 12,
    block: 'A',
    context: 'Erros, críticas e cobranças',
    prompt: 'Quando você cometia um erro ou não atingia uma expectativa, qual atitude seus responsáveis demonstravam?',
    alternatives: [
      { factor: 'C', text: 'Apontava exatamente onde estava a falha e explicava como deveria ter sido feito corretamente.' },
      { factor: 'I', text: 'Conversava de forma expansiva, tentando motivar ou usando exemplos para chamar atenção.' },
      { factor: 'D', text: 'Cobrava resultado com firmeza, exigindo correção rápida e postura forte.' },
      { factor: 'S', text: 'Acolhia com calma e buscava orientar sem ferir o vínculo ou aumentar a tensão.' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// BLOCO B — 8 QUESTÕES DE REAÇÕES NA INFÂNCIA E ADOLESCÊNCIA (ATÉ 18 ANOS)
// ─────────────────────────────────────────────────────────────────────────────
export const BLOCK_B_QUESTIONS: BlockBQuestion[] = [
  {
    id: 'B01',
    order: 13,
    block: 'B',
    context: 'Cobranças e regras',
    prompt: 'Na infância e adolescência, como você costumava reagir diante de cobranças e regras em casa?',
    alternatives: [
      { factor: 'D', text: 'Questionava ou resistia quando achava injusto e tentava defender minha independência.' },
      { factor: 'S', text: 'Obedecia de forma tranquila para evitar atritos e manter o ambiente em paz.' },
      { factor: 'C', text: 'Fazia questão de cumprir tudo certinho para não dar margem a críticas ou erros.' },
      { factor: 'I', text: 'Tentava negociar com conversa, charme ou bom humor para flexibilizar os limites.' },
    ],
  },
  {
    id: 'B02',
    order: 14,
    block: 'B',
    context: 'Conflitos familiares',
    prompt: 'Quando havia discussões ou clima tenso entre familiares, qual era sua reação mais comum?',
    alternatives: [
      { factor: 'I', text: 'Tentava distrair as pessoas, mudar o assunto ou melhorar o astral da casa.' },
      { factor: 'C', text: 'Me recolhia para observar em silêncio e tentava entender racionalmente quem tinha razão.' },
      { factor: 'S', text: 'Ficava quieto, evitava tomar partido ou tentava acalmar os ânimos para restaurar a paz.' },
      { factor: 'D', text: 'Me posicionava logo, intervinha com firmeza ou assumia uma postura protetora.' },
    ],
  },
  {
    id: 'B03',
    order: 15,
    block: 'B',
    context: 'Busca por reconhecimento',
    prompt: 'De que forma você costumava buscar atenção, aprovação ou reconhecimento na família?',
    alternatives: [
      { factor: 'C', text: 'Tirando boas notas, fazendo tarefas com capricho e evitando falhas.' },
      { factor: 'D', text: 'Mostrando capacidade de resolver coisas sozinho e assumindo responsabilidades antes da hora.' },
      { factor: 'I', text: 'Contando histórias, fazendo graça, participando de tudo e buscando elogios.' },
      { factor: 'S', text: 'Sendo prestativo, calmo e confiável para não dar trabalho aos adultos.' },
    ],
  },
  {
    id: 'B04',
    order: 16,
    block: 'B',
    context: 'Reação a críticas',
    prompt: 'Quando recebia uma crítica ou correção de um responsável, o que acontecia com mais frequência?',
    alternatives: [
      { factor: 'S', text: 'Aceitava calado por fora, mesmo sentindo desconforto por dentro para não prolongar a briga.' },
      { factor: 'D', text: 'Rebatia na hora ou sentia impulso de provar que eu conseguia fazer do meu jeito.' },
      { factor: 'I', text: 'Explicava meu lado falando bastante e buscava logo recuperar a simpatia de quem criticou.' },
      { factor: 'C', text: 'Ficava repassando os detalhes na cabeça, cobrando a mim mesmo não errar de novo.' },
    ],
  },
  {
    id: 'B05',
    order: 17,
    block: 'B',
    context: 'Situações de pressão',
    prompt: 'Diante de provas, cobranças urgentes ou pressões familiares na adolescência, como você reagia?',
    alternatives: [
      { factor: 'D', text: 'Entrava em ação rápido e focava em superar o desafio o quanto antes.' },
      { factor: 'C', text: 'Planejava e revisava tudo com rigor para reduzir ao máximo o risco de falhar.' },
      { factor: 'I', text: 'Desabafava com amigos ou família e tentava lidar com leveza apesar da tensão.' },
      { factor: 'S', text: 'Seguia passo a passo no meu ritmo, buscando manter a calma e não perder o equilíbrio.' },
    ],
  },
  {
    id: 'B06',
    order: 18,
    block: 'B',
    context: 'Tomada de decisões',
    prompt: 'Quando precisava escolher algo importante para você (estudos, amizades, rotina), como agia?',
    alternatives: [
      { factor: 'I', text: 'Iria pelo entusiasmo do momento e pelo que envolvesse pessoas e experiências novas.' },
      { factor: 'S', text: 'Pedia opinião de quem confiava e escolhia o caminho mais seguro e conhecido.' },
      { factor: 'D', text: 'Decidia sozinho rapidamente e defendia minha escolha mesmo contra opiniões contrárias.' },
      { factor: 'C', text: 'Pesquisava prós e contras com cautela antes de me comprometer com uma opção.' },
    ],
  },
  {
    id: 'B07',
    order: 19,
    block: 'B',
    context: 'Mudanças e imprevistos',
    prompt: 'Quando havia uma mudança brusca na rotina da família (horários, escola, casa ou planos), qual era sua reação?',
    alternatives: [
      { factor: 'C', text: 'Fazia muitas perguntas para entender as novas regras e reorganizar minhas coisas.' },
      { factor: 'I', text: 'Achava interessante a novidade e me enturmava rápido com o novo contexto.' },
      { factor: 'D', text: 'Tentava assumir logo o comando da minha parte para não depender dos outros.' },
      { factor: 'S', text: 'Sentia saudade de como era antes e levava um tempo até me sentir seguro novamente.' },
    ],
  },
  {
    id: 'B08',
    order: 20,
    block: 'B',
    context: 'Manejo de desconforto',
    prompt: 'Para evitar ou resolver situações desconfortáveis em casa, qual estratégia funcionava melhor para você?',
    alternatives: [
      { factor: 'S', text: 'Ceder, ouvir e manter a harmonia para que o desconforto passasse logo.' },
      { factor: 'D', text: 'Enfrentar a situação diretamente ou buscar independência para depender menos do ambiente.' },
      { factor: 'C', text: 'Seguir regras, prever problemas e controlar bem o que estava ao meu alcance.' },
      { factor: 'I', text: 'Conversar, usar humor ou buscar apoio fora de casa para aliviar o clima.' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// BLOCO C — 8 QUESTÕES DE COMPORTAMENTO ATUAL (CONFRONTADO COM DISC SEM SUBSTITUÍ-LO)
// ─────────────────────────────────────────────────────────────────────────────
export const BLOCK_C_QUESTIONS: BlockCQuestion[] = [
  {
    id: 'C01',
    order: 21,
    block: 'C',
    context: 'Tomada de decisões atual',
    prompt: 'Atualmente, quando precisa tomar uma decisão importante no trabalho ou na vida pessoal, você tende a:',
    alternatives: [
      { factor: 'D', text: 'Decidir rápido, focar no objetivo final e ajustar a rota enquanto executa.' },
      { factor: 'I', text: 'Trocar ideias com pessoas próximas e escolher o caminho que gera mais engajamento.' },
      { factor: 'S', text: 'Considerar o impacto em todos os envolvidos e optar por passos consistentes e seguros.' },
      { factor: 'C', text: 'Levantar evidências, comparar critérios técnicos e garantir precisão antes de decidir.' },
    ],
  },
  {
    id: 'C02',
    order: 22,
    block: 'C',
    context: 'Resolução de problemas atual',
    prompt: 'Diante de um problema complexo ou inesperado hoje, qual é sua primeira reação prática?',
    alternatives: [
      { factor: 'C', text: 'Investigar a causa raiz com método e revisar detalhes para evitar novos erros.' },
      { factor: 'D', text: 'Assumir a frente imediatamente e direcionar ações concretas para destravar o problema.' },
      { factor: 'S', text: 'Manter a serenidade, estabilizar o ambiente e apoiar a equipe passo a passo.' },
      { factor: 'I', text: 'Mobilizar pessoas, estimular ideias criativas e buscar soluções em conjunto.' },
    ],
  },
  {
    id: 'C03',
    order: 23,
    block: 'C',
    context: 'Comunicação e expressão de opiniões',
    prompt: 'Ao se comunicar ou defender uma opinião importante hoje em dia, seu estilo natural costuma ser:',
    alternatives: [
      { factor: 'I', text: 'Expressivo, persuasivo e caloroso, buscando conectar e inspirar quem ouve.' },
      { factor: 'S', text: 'Calmo, diplomático e receptivo, ouvindo primeiro para depois contribuir com equilíbrio.' },
      { factor: 'C', text: 'Objetivo, estruturado e fundamentado em argumentos lógicos e dados concretos.' },
      { factor: 'D', text: 'Direto, firme e assertivo, indo logo ao ponto central sem rodeios.' },
    ],
  },
  {
    id: 'C04',
    order: 24,
    block: 'C',
    context: 'Relacionamentos e convivência',
    prompt: 'Na convivência com colegas, familiares ou amigos atualmente, o que mais marca sua forma de se relacionar?',
    alternatives: [
      { factor: 'S', text: 'Lealdade, constância, escuta acolhedora e cuidado para manter relações estáveis.' },
      { factor: 'C', text: 'Respeito a limites claros, transparência, discrição e confiança baseada em coerência.' },
      { factor: 'D', text: 'Franqueza, autonomia mútua e incentivo para que cada um resolva suas metas.' },
      { factor: 'I', text: 'Espontaneidade, entusiasmo, facilidade de aproximação e clima leve.' },
    ],
  },
  {
    id: 'C05',
    order: 25,
    block: 'C',
    context: 'Administração de conflitos',
    prompt: 'Quando surge um conflito ou desacordo difícil hoje, como você costuma administrar a situação?',
    alternatives: [
      { factor: 'D', text: 'Encaro a conversa de frente com clareza para definir soluções e encerrar o impasse.' },
      { factor: 'C', text: 'Busco esfriar a emoção, analisar fatos objetivos e propor regras claras de acordo.' },
      { factor: 'I', text: 'Promovo diálogo aberto para recompor a relação e recuperar a sintonia entre as partes.' },
      { factor: 'S', text: 'Atuo como mediador paciente, buscando reduzir atritos e preservar o respeito.' },
    ],
  },
  {
    id: 'C06',
    order: 26,
    block: 'C',
    context: 'Reação diante de cobranças',
    prompt: 'Quando alguém faz uma cobrança firme ou crítica ao seu trabalho hoje, você costuma:',
    alternatives: [
      { factor: 'C', text: 'Avaliar tecnicamente se o apontamento procede e aperfeiçoar os detalhes do processo.' },
      { factor: 'I', text: 'Conversar abertamente para alinhar expectativas e manter o relacionamento positivo.' },
      { factor: 'S', text: 'Ouvir com compostura, absorver o retorno e manter a constância na entrega.' },
      { factor: 'D', text: 'Responder com postura firme e transformar a cobrança em meta imediata de superação.' },
    ],
  },
  {
    id: 'C07',
    order: 27,
    block: 'C',
    context: 'Organização e planejamento',
    prompt: 'Como você costuma organizar sua rotina, projetos e compromissos atualmente?',
    alternatives: [
      { factor: 'S', text: 'Com ritmo contínuo e previsível, mantendo processos que já provaram funcionar bem.' },
      { factor: 'D', text: 'Priorizando o que traz mais impacto e resultado, delegando ou simplificando o resto.' },
      { factor: 'I', text: 'Mantendo margem para imprevistos, trocas com pessoas e novidades estimulantes.' },
      { factor: 'C', text: 'Com planejamento detalhado, checklists, padrões claros e acompanhamento rigoroso.' },
    ],
  },
  {
    id: 'C08',
    order: 28,
    block: 'C',
    context: 'Comportamento diante de mudanças',
    prompt: 'Diante de mudanças relevantes de cenário ou novos desafios hoje, como você tende a se comportar?',
    alternatives: [
      { factor: 'I', text: 'Vejo oportunidade de explorar caminhos novos e engajo as pessoas ao redor.' },
      { factor: 'C', text: 'Analiso riscos, busco informações e reestruturo o plano antes de executar.' },
      { factor: 'D', text: 'Ajo rápido para assumir protagonismo e transformar a mudança em vantagem.' },
      { factor: 'S', text: 'Prefiro transições graduais, garantindo segurança para mim e para quem está comigo.' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// BLOCO D — 4 QUESTÕES DE PERCEPÇÃO CONSCIENTE DAS INFLUÊNCIAS
// Evidências complementares (não determinam isoladamente espelhamento/contrariedade)
// ─────────────────────────────────────────────────────────────────────────────
export const BLOCK_D_QUESTIONS: BlockDQuestion[] = [
  {
    id: 'D01',
    order: 29,
    block: 'D',
    kind: 'learned_observation',
    context: 'Aprendizado por observação',
    prompt: 'Quais comportamentos você reconhece ter aprendido observando seus pais ou responsáveis?',
    helperText: 'Selecione uma ou mais opções que façam sentido para a sua história.',
    options: [
      {
        id: 'd01_iniciativa',
        label: 'Assumir a frente, agir com firmeza e resolver problemas de forma direta',
        linkedFactors: ['D'],
        strategyId: 'assumir_responsabilidades',
      },
      {
        id: 'd01_comunicacao',
        label: 'Se expressar bem, conversar com facilidade e criar conexões sociais',
        linkedFactors: ['I'],
        strategyId: 'adaptar_comunicacao',
      },
      {
        id: 'd01_calma',
        label: 'Manter a paciência, ouvir as pessoas e preservar a harmonia familiar',
        linkedFactors: ['S'],
        strategyId: 'evitar_conflitos',
      },
      {
        id: 'd01_organizacao',
        label: 'Ser cuidadoso, cumprir combinados, analisar detalhes e buscar qualidade',
        linkedFactors: ['C'],
        strategyId: 'manter_controle',
      },
      {
        id: 'd01_autonomia',
        label: 'Ter responsabilidade pessoal e caminhar com as próprias pernas',
        linkedFactors: ['D', 'C'],
        strategyId: 'desenvolver_autonomia',
      },
      {
        id: 'd01_nenhum',
        label: 'Não identifico claramente comportamentos aprendidos por observação direta',
        linkedFactors: [],
        isNeutral: true,
      },
    ],
    allowNote: true,
    notePlaceholder: 'Se desejar, descreva brevemente um exemplo aprendido com seus responsáveis (opcional)...',
  },
  {
    id: 'D02',
    order: 30,
    block: 'D',
    kind: 'conscious_opposition',
    context: 'O que decidiu não repetir',
    prompt: 'Quais comportamentos familiares você decidiu conscientemente NÃO repetir na sua vida?',
    helperText: 'Marque os padrões que você percebeu como excessivos ou desconfortáveis e buscou fazer diferente.',
    options: [
      {
        id: 'd02_autoritarismo',
        label: 'Imposição rígida, impaciência ou controle excessivo nas decisões',
        linkedFactors: ['D'],
        strategyId: 'evitar_repetir_experiencias',
      },
      {
        id: 'd02_impulsividade',
        label: 'Fala impulsiva, falta de escuta ou promessas sem continuidade prática',
        linkedFactors: ['I'],
        strategyId: 'evitar_repetir_experiencias',
      },
      {
        id: 'd02_passividade',
        label: 'Omissão diante de problemas, conformismo ou engolir tudo para evitar conflitos',
        linkedFactors: ['S'],
        strategyId: 'evitar_repetir_experiencias',
      },
      {
        id: 'd02_rigidez_critica',
        label: 'Cobrança excessiva, frieza emocional ou crítica constante aos erros',
        linkedFactors: ['C'],
        strategyId: 'evitar_repetir_experiencias',
      },
      {
        id: 'd02_nenhum',
        label: 'Não identifiquei comportamentos que decidi evitar conscientemente',
        linkedFactors: [],
        isNeutral: true,
      },
    ],
    allowNote: true,
    notePlaceholder: 'Se quiser, comente o que você decidiu construir de forma diferente (opcional)...',
  },
  {
    id: 'D03',
    order: 31,
    block: 'D',
    kind: 'incorporated_traits',
    context: 'Características incorporadas',
    prompt: 'Quais características presentes no seu ambiente familiar você sente que incorporou ao seu jeito atual de agir?',
    helperText: 'Selecione os pontos em que você reconhece semelhança genuína hoje.',
    options: [
      {
        id: 'd03_coragem',
        label: 'Objetividade, coragem para enfrentar desafios e foco em resultados',
        linkedFactors: ['D'],
        strategyId: 'manter_controle',
      },
      {
        id: 'd03_entusiasmo',
        label: 'Espontaneidade, otimismo e facilidade para lidar com pessoas',
        linkedFactors: ['I'],
        strategyId: 'buscar_reconhecimento',
      },
      {
        id: 'd03_lealdade',
        label: 'Estabilidade, acolhimento, lealdade e constância nos compromissos',
        linkedFactors: ['S'],
        strategyId: 'priorizar_seguranca',
      },
      {
        id: 'd03_criterio',
        label: 'Senso crítico, organização, prudência e busca por fazer bem feito',
        linkedFactors: ['C'],
        strategyId: 'assumir_responsabilidades',
      },
      {
        id: 'd03_nenhum',
        label: 'Percebo pouca ou nenhuma semelhança direta com os padrões da casa',
        linkedFactors: [],
        isNeutral: true,
      },
    ],
    allowNote: true,
    notePlaceholder: 'Complemento opcional sobre traços que você valoriza ter herdado ou mantido...',
  },
  {
    id: 'D04',
    order: 32,
    block: 'D',
    kind: 'own_differentiation',
    context: 'Diferenciação e escolhas próprias',
    prompt: 'Em quais aspectos você percebe ter desenvolvido uma maneira própria e diferente de agir em relação à sua família?',
    helperText: 'Essas escolhas ajudam a diferenciar adaptações pessoais de oposição direta.',
    options: [
      {
        id: 'd04_autonomia_decisao',
        label: 'Tomei mais iniciativa e autonomia para decidir do meu próprio jeito',
        linkedFactors: ['D'],
        strategyId: 'desenvolver_autonomia',
      },
      {
        id: 'd04_expressividade',
        label: 'Passei a me comunicar com mais abertura e leveza do que via em casa',
        linkedFactors: ['I'],
        strategyId: 'adaptar_comunicacao',
      },
      {
        id: 'd04_equilibrio_calma',
        label: 'Construí mais calma, diálogo respeitoso e equilíbrio emocional nos conflitos',
        linkedFactors: ['S'],
        strategyId: 'evitar_conflitos',
      },
      {
        id: 'd04_estrutura_planejamento',
        label: 'Desenvolvi mais organização, método e planejamento do que havia na rotina familiar',
        linkedFactors: ['C'],
        strategyId: 'priorizar_seguranca',
      },
      {
        id: 'd04_sem_diferenca',
        label: 'Na maior parte das áreas, sinto que sigo um estilo parecido com o da minha família',
        linkedFactors: [],
        isNeutral: true,
      },
    ],
    allowNote: true,
    notePlaceholder: 'Descreva livremente o que hoje representa uma escolha pessoal sua (opcional)...',
  },
];

export const ALL_ORIGEM_DISC_QUESTIONS: OrigemDiscQuestion[] = [
  ...BLOCK_A_QUESTIONS,
  ...BLOCK_B_QUESTIONS,
  ...BLOCK_C_QUESTIONS,
  ...BLOCK_D_QUESTIONS,
];
