// ============================================================================
// CÁLCULO DOS RADARES DE PONTOS FORTES E PONTOS FRACOS (28 CARACTERÍSTICAS CADA)
// Integrado ao Sistema COMET a partir dos escores DISC (Natural, Adaptado, Atual)
// 7 características por fator: D (1-7), I (8-14), S (15-21), C (22-28)
// ============================================================================

import { DiscScores } from '../components/ReguaTracosDISC';

export interface RadarCharacteristicItem {
  order: number;
  perfil: 'D' | 'I' | 'S' | 'C';
  perfilNome: string;
  caracteristica: string;
  descricao: string;
  formula: string;
  natural: number;
  adapted: number;
  current: number;
  delta: number; // adapted - natural
  impacto: 'alto' | 'medio' | 'baixo';
}

const clampScore = (v: number): number => Math.max(5, Math.min(98, Math.round(v)));

// ────────────────────────────────────────────────────────────────────────────
// 1. RADAR DE PONTOS FORTES (28 CARACTERÍSTICAS POSITIVAS OFICIAIS)
// ────────────────────────────────────────────────────────────────────────────
export const DEFINICOES_PONTOS_FORTES = [
  // ── D — DOMINÂNCIA (1 a 7) ──
  {
    order: 1,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Determinação',
    descricao: 'Foco inabalável em objetivos, tenacidade e orientação a resultados mesmo sob forte adversidade ou pressão.',
    formula: '75% D + 15% (100 - S) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.75 * s.D + 0.15 * (100 - s.S) + 0.10 * (100 - s.C),
  },
  {
    order: 2,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Assertividade',
    descricao: 'Comunicação direta, firmeza de posicionamento e clareza na exposição de limites, metas e expectativas.',
    formula: '70% D + 20% I + 10% (100 - S)',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * s.I + 0.10 * (100 - s.S),
  },
  {
    order: 3,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Decisão',
    descricao: 'Prontidão e coragem para fazer escolhas difíceis e resolver impasses operacionais ou estratégicos rapidamente.',
    formula: '70% D + 20% (100 - S) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * (100 - s.S) + 0.10 * (100 - s.C),
  },
  {
    order: 4,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Competitividade',
    descricao: 'Impulso vigoroso para vencer desafios, superar marcas anteriores e elevar o padrão de desempenho.',
    formula: '65% D + 25% I + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.25 * s.I + 0.10 * (100 - s.S),
  },
  {
    order: 5,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Autoconfiança',
    descricao: 'Segurança interna expressiva, crença sólida no próprio potencial e postura natural de liderança.',
    formula: '60% D + 25% I + 15% (100 - C)',
    calc: (s: DiscScores) => 0.60 * s.D + 0.25 * s.I + 0.15 * (100 - s.C),
  },
  {
    order: 6,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Ousadia',
    descricao: 'Disposição para correr riscos calculados, desbravar novas oportunidades e romper barreiras de conforto.',
    formula: '70% D + 20% (100 - C) + 10% I',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * (100 - s.C) + 0.10 * s.I,
  },
  {
    order: 7,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Dinamismo',
    descricao: 'Ritmo acelerado, velocidade de implementação e capacidade de manter múltiplos projetos em movimento contínuo.',
    formula: '70% D + 20% (100 - S) + 10% I',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * (100 - s.S) + 0.10 * s.I,
  },

  // ── I — INFLUÊNCIA (8 a 14) ──
  {
    order: 8,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Comunicação',
    descricao: 'Expressão verbal fluida, clareza expositiva e habilidade espontânea de engajar e inspirar audiências.',
    formula: '75% I + 15% D + 10% S',
    calc: (s: DiscScores) => 0.75 * s.I + 0.15 * s.D + 0.10 * s.S,
  },
  {
    order: 9,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Persuasão',
    descricao: 'Poder de convencimento, argumentação magnética e mobilização empática de pessoas em torno de metas comuns.',
    formula: '70% I + 20% D + 10% S',
    calc: (s: DiscScores) => 0.70 * s.I + 0.20 * s.D + 0.10 * s.S,
  },
  {
    order: 10,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Sociabilidade',
    descricao: 'Facilidade ímpar de criar conexões interpessoais, abertura relacional e construção de redes de contato duradouras.',
    formula: '70% I + 20% S + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.I + 0.20 * s.S + 0.10 * (100 - s.D),
  },
  {
    order: 11,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Entusiasmo',
    descricao: 'Energia contagiante, paixão ao transmitir visões e otimismo vibrante que eleva o moral coletivo.',
    formula: '75% I + 15% (100 - S) + 10% D',
    calc: (s: DiscScores) => 0.75 * s.I + 0.15 * (100 - s.S) + 0.10 * s.D,
  },
  {
    order: 12,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Otimismo',
    descricao: 'Crença convicta nas oportunidades futuras, postura positiva perante incertezas e foco nas soluções.',
    formula: '70% I + 15% S + 15% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.I + 0.15 * s.S + 0.15 * (100 - s.C),
  },
  {
    order: 13,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Expressividade',
    descricao: 'Espontaneidade calorosa, autenticidade vibrante e expressividade não verbal acolhedora no diálogo.',
    formula: '75% I + 15% (100 - C) + 10% D',
    calc: (s: DiscScores) => 0.75 * s.I + 0.15 * (100 - s.C) + 0.10 * s.D,
  },
  {
    order: 14,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Carisma',
    descricao: 'Magnetismo pessoal, presença marcante e facilidade natural de inspirar confiança imediata e lealdade.',
    formula: '65% I + 20% S + 15% D',
    calc: (s: DiscScores) => 0.65 * s.I + 0.20 * s.S + 0.15 * s.D,
  },

  // ── S — ESTABILIDADE (15 a 21) ──
  {
    order: 15,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Paciência',
    descricao: 'Serenidade em processos prolongados, escuta compreensiva e tolerância exemplar a ritmos compassados.',
    formula: '75% S + 20% (100 - D) + 5% C',
    calc: (s: DiscScores) => 0.75 * s.S + 0.20 * (100 - s.D) + 0.05 * s.C,
  },
  {
    order: 16,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Estabilidade',
    descricao: 'Previsibilidade de entrega, constância emocional e ancoragem de calma para a equipe em momentos de turbulência.',
    formula: '70% S + 20% C + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * s.C + 0.10 * (100 - s.D),
  },
  {
    order: 17,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Cooperação',
    descricao: 'Disposição genuína para apoiar colegas, espírito de parceria leal e busca constante pelo sucesso coletivo.',
    formula: '65% S + 25% I + 10% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.S + 0.25 * s.I + 0.10 * (100 - s.D),
  },
  {
    order: 18,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Lealdade',
    descricao: 'Fidelidade inabalável a acordos, compromisso ético duradouro e valorização profunda dos vínculos profissionais.',
    formula: '70% S + 20% C + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * s.C + 0.10 * (100 - s.D),
  },
  {
    order: 19,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Empatia',
    descricao: 'Sensibilidade apurada para perceber as necessidades alheias, acolher dores e prestar suporte compreensivo.',
    formula: '70% S + 20% I + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * s.I + 0.10 * (100 - s.D),
  },
  {
    order: 20,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Constância',
    descricao: 'Persistência metódica, confiabilidade diária e sustentação regular de rotinas e procedimentos essenciais.',
    formula: '75% S + 15% C + 10% (100 - D)',
    calc: (s: DiscScores) => 0.75 * s.S + 0.15 * s.C + 0.10 * (100 - s.D),
  },
  {
    order: 21,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Acolhimento',
    descricao: 'Criação de ambientes seguros, receptividade calorosa e capacidade de fazer as pessoas se sentirem ouvidas.',
    formula: '65% S + 25% I + 10% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.S + 0.25 * s.I + 0.10 * (100 - s.D),
  },

  // ── C — CONFORMIDADE (22 a 28) ──
  {
    order: 22,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Análise',
    descricao: 'Raciocínio lógico estruturado, investigação factual aprofundada e tomada de decisão embasada em dados.',
    formula: '75% C + 15% S + 10% (100 - I)',
    calc: (s: DiscScores) => 0.75 * s.C + 0.15 * s.S + 0.10 * (100 - s.I),
  },
  {
    order: 23,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Precisão',
    descricao: 'Exatidão técnica, atenção cirúrgica a detalhes e busca constante por margem de erro zero em entregas críticas.',
    formula: '75% C + 15% (100 - I) + 10% S',
    calc: (s: DiscScores) => 0.75 * s.C + 0.15 * (100 - s.I) + 0.10 * s.S,
  },
  {
    order: 24,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Critério',
    descricao: 'Padrão elevado de julgamento, rigor na avaliação de qualidade e estrita coerência com parâmetros técnicos.',
    formula: '70% C + 20% (100 - I) + 10% D',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.I) + 0.10 * s.D,
  },
  {
    order: 25,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Organização',
    descricao: 'Estruturação metódica de processos, controle ordenado de fluxos e sistematização impecável de rotinas.',
    formula: '65% C + 25% S + 10% (100 - I)',
    calc: (s: DiscScores) => 0.65 * s.C + 0.25 * s.S + 0.10 * (100 - s.I),
  },
  {
    order: 26,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Planejamento',
    descricao: 'Mapeamento prévio de etapas, antecipação preventiva de riscos operacionais e montagem de cronogramas consistentes.',
    formula: '65% C + 25% S + 10% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.C + 0.25 * s.S + 0.10 * (100 - s.D),
  },
  {
    order: 27,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Disciplina',
    descricao: 'Fidelidade intransigente a normas, autocontrole metódico e pontualidade rigorosa no cumprimento de procedimentos.',
    formula: '70% C + 20% S + 10% (100 - I)',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * s.S + 0.10 * (100 - s.I),
  },
  {
    order: 28,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Conformidade',
    descricao: 'Cumprimento estrito de diretrizes regulatórias, compliance e proteção ativa de padrões institucionais.',
    formula: '80% C + 10% S + 10% (100 - D)',
    calc: (s: DiscScores) => 0.80 * s.C + 0.10 * s.S + 0.10 * (100 - s.D),
  },
];

// ────────────────────────────────────────────────────────────────────────────
// 2. RADAR DE PONTOS FRACOS (28 RISCOS, EXCESSOS & PONTOS DE ATENÇÃO OFICIAIS)
// ────────────────────────────────────────────────────────────────────────────
export const DEFINICOES_PONTOS_FRACOS = [
  // ── D — DOMINÂNCIA (1 a 7) ──
  {
    order: 1,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Impaciência',
    descricao: 'Intolerância com ritmos alheios mais lentos, frustração rápida perante esperas ou burocracias operacionais.',
    formula: '65% D + 35% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.35 * (100 - s.S),
  },
  {
    order: 2,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Autoritarismo',
    descricao: 'Tendência a impor diretrizes de forma unilateral, desconsiderando a autonomia e o consenso da equipe.',
    formula: '65% D + 20% (100 - S) + 15% (100 - C)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.20 * (100 - s.S) + 0.15 * (100 - s.C),
  },
  {
    order: 3,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Impulsividade',
    descricao: 'Ação precipitada sob o calor do momento, decidindo com agilidade sem ponderar riscos técnicos ou desdobramentos.',
    formula: '65% D + 25% (100 - C) + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.25 * (100 - s.C) + 0.10 * (100 - s.S),
  },
  {
    order: 4,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Intolerância',
    descricao: 'Irritação visível com erros operacionais ou hesitações alheias, gerando ambiente de cobrança defensiva.',
    formula: '60% D + 25% (100 - S) + 15% (100 - I)',
    calc: (s: DiscScores) => 0.60 * s.D + 0.25 * (100 - s.S) + 0.15 * (100 - s.I),
  },
  {
    order: 5,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Agressividade na comunicação',
    descricao: 'Expressão excessivamente ríspida, confrontadora ou cortante, percebida pela equipe como ataque pessoal.',
    formula: '65% D + 20% (100 - S) + 15% (100 - I)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.20 * (100 - s.S) + 0.15 * (100 - s.I),
  },
  {
    order: 6,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Necessidade excessiva de controle',
    descricao: 'Centralização obsessiva de deliberações e microgerenciamento de etapas, sufocando a delegação eficaz.',
    formula: '60% D + 25% C + 15% (100 - S)',
    calc: (s: DiscScores) => 0.60 * s.D + 0.25 * s.C + 0.15 * (100 - s.S),
  },
  {
    order: 7,
    perfil: 'D' as const,
    perfilNome: 'D — Dominância',
    caracteristica: 'Dificuldade de ouvir opiniões contrárias',
    descricao: 'Resistência a ponderações divergentes, fechando-se em sua convicção inicial sem validar outros pontos de vista.',
    formula: '65% D + 20% (100 - S) + 15% (100 - I)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.20 * (100 - s.S) + 0.15 * (100 - s.I),
  },

  // ── I — INFLUÊNCIA (8 a 14) ──
  {
    order: 8,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Desorganização',
    descricao: 'Dificuldade para estruturar métodos, manter rotinas ordenadas e registrar fluxos e compromissos com rigor.',
    formula: '65% I + 35% (100 - C)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.35 * (100 - s.C),
  },
  {
    order: 9,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Dificuldade de manter o foco',
    descricao: 'Tédio rápido com tarefas rotineiras, repetitivas ou detalhistas, buscando constante estímulo de novidade.',
    formula: '60% I + 25% (100 - C) + 15% (100 - S)',
    calc: (s: DiscScores) => 0.60 * s.I + 0.25 * (100 - s.C) + 0.15 * (100 - s.S),
  },
  {
    order: 10,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Prometer mais do que consegue cumprir',
    descricao: 'Dificuldade em dizer não no entusiasmo de ajudar ou fechar negócios, assumindo volumes inatingíveis.',
    formula: '65% I + 25% (100 - C) + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.25 * (100 - s.C) + 0.10 * (100 - s.S),
  },
  {
    order: 11,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Busca por aprovação',
    descricao: 'Dependência excessiva de validação e elogios alheios, evitando decisões necessárias por receio de descontentar.',
    formula: '65% I + 20% S + 15% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.20 * s.S + 0.15 * (100 - s.D),
  },
  {
    order: 12,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Falar sem avaliar consequências',
    descricao: 'Excesso de espontaneidade verbal, compartilhando impressões precipitadas ou sigilosas que geram ruídos.',
    formula: '65% I + 25% (100 - C) + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.25 * (100 - s.C) + 0.10 * (100 - s.S),
  },
  {
    order: 13,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Exagero',
    descricao: 'Projeções hiperotimistas desprovidas de base factual, superdimensionando resultados ou facilidades operacionais.',
    formula: '65% I + 25% (100 - C) + 10% D',
    calc: (s: DiscScores) => 0.65 * s.I + 0.25 * (100 - s.C) + 0.10 * s.D,
  },
  {
    order: 14,
    perfil: 'I' as const,
    perfilNome: 'I — Influência',
    caracteristica: 'Dispersão',
    descricao: 'Abertura de múltiplas frentes simultâneas sem fechamento consistente, perdendo o foco nas entregas essenciais.',
    formula: '60% I + 25% (100 - C) + 15% (100 - S)',
    calc: (s: DiscScores) => 0.60 * s.I + 0.25 * (100 - s.C) + 0.15 * (100 - s.S),
  },

  // ── S — ESTABILIDADE (15 a 21) ──
  {
    order: 15,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Resistência a mudanças',
    descricao: 'Apego excessivo a rotinas estabelecidas e hesitação defensiva perante transformações organizacionais necessárias.',
    formula: '70% S + 30% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.30 * (100 - s.D),
  },
  {
    order: 16,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Passividade',
    descricao: 'Acomodação excessiva na zona de conforto, aguardando ordens explícitas e postergando iniciativas urgentes.',
    formula: '65% S + 35% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.S + 0.35 * (100 - s.D),
  },
  {
    order: 17,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Dificuldade de confrontação',
    descricao: 'Recuo perante divergências necessárias, tolerando inconformidades para preservar a harmonia superficial.',
    formula: '65% S + 20% (100 - D) + 15% I',
    calc: (s: DiscScores) => 0.65 * s.S + 0.20 * (100 - s.D) + 0.15 * s.I,
  },
  {
    order: 18,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Indecisão',
    descricao: 'Procrastinação em momentos de escolha urgente, aguardando certezas absolutas e garantias inexistentes.',
    formula: '50% S + 30% C + 20% (100 - D)',
    calc: (s: DiscScores) => 0.50 * s.S + 0.30 * s.C + 0.20 * (100 - s.D),
  },
  {
    order: 19,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Dependência excessiva de segurança',
    descricao: 'Bloqueio operacional quando não há garantias totais de previsibilidade, suporte gerencial imediato e ausência completa de risco.',
    formula: '70% S + 20% (100 - D) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * (100 - s.D) + 0.10 * (100 - s.C),
  },
  {
    order: 20,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Dificuldade de dizer não',
    descricao: 'Sobrecarga pessoal por aceitar demandas externas desmedidas, priorizando as necessidades alheias sobre as próprias.',
    formula: '60% S + 25% I + 15% (100 - D)',
    calc: (s: DiscScores) => 0.60 * s.S + 0.25 * s.I + 0.15 * (100 - s.D),
  },
  {
    order: 21,
    perfil: 'S' as const,
    perfilNome: 'S — Estabilidade',
    caracteristica: 'Evitar conflitos',
    descricao: 'Omissão de posicionamentos críticos cruciais por aversão ao debate tenso ou risco de atrito interpessoal.',
    formula: '70% S + 20% (100 - D) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * (100 - s.D) + 0.10 * (100 - s.C),
  },

  // ── C — CONFORMIDADE (22 a 28) ──
  {
    order: 22,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Perfeccionismo',
    descricao: 'Fixação em padrões inatingíveis de exatidão, gerando atrasos crônicos por nunca considerar a entrega finalizada.',
    formula: '70% C + 20% (100 - I) + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.I) + 0.10 * (100 - s.D),
  },
  {
    order: 23,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Excesso de análise',
    descricao: 'Paralisia por análise contínua, acumulando dados infinitos sem transitar de forma ágil para a execução prática.',
    formula: '60% C + 25% S + 15% (100 - D)',
    calc: (s: DiscScores) => 0.60 * s.C + 0.25 * s.S + 0.15 * (100 - s.D),
  },
  {
    order: 24,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Foco excessivo nos detalhes',
    descricao: 'Mergulho em minúcias secundárias, perdendo a visão estratégica do todo e o objetivo global do negócio.',
    formula: '70% C + 20% (100 - I) + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.I) + 0.10 * (100 - s.D),
  },
  {
    order: 25,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Criticismo excessivo',
    descricao: 'Foco desproporcional nas falhas e imperfeições alheias, minando a motivação e a iniciativa da equipe.',
    formula: '60% C + 25% D + 15% (100 - I)',
    calc: (s: DiscScores) => 0.60 * s.C + 0.25 * s.D + 0.15 * (100 - s.I),
  },
  {
    order: 26,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Dificuldade de agir com informações incompletas',
    descricao: 'Bloqueio perante cenários de ambiguidade, recusando-se a deliberar sem certeza estatística absoluta.',
    formula: '70% C + 20% (100 - D) + 10% S',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.D) + 0.10 * s.S,
  },
  {
    order: 27,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Excesso de cautela',
    descricao: 'Lentidão executiva motivada pelo medo de errar, postergando decisões essenciais de inovação e agilidade.',
    formula: '60% C + 25% S + 15% (100 - D)',
    calc: (s: DiscScores) => 0.60 * s.C + 0.25 * s.S + 0.15 * (100 - s.D),
  },
  {
    order: 28,
    perfil: 'C' as const,
    perfilNome: 'C — Conformidade',
    caracteristica: 'Rigidez',
    descricao: 'Inflexibilidade procedimental, apegando-se à norma formal mesmo quando o contexto exige adaptação inteligente.',
    formula: '70% C + 20% (100 - I) + 10% (100 - S)',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.I) + 0.10 * (100 - s.S),
  },
];

/**
 * Calcula a lista oficial de 28 características para o Radar de Pontos Fortes
 */
export function calcularRadarPontosFortes(
  natural: DiscScores,
  adapted: DiscScores,
  current: DiscScores
): RadarCharacteristicItem[] {
  return DEFINICOES_PONTOS_FORTES.map((def) => {
    const nat = clampScore(def.calc(natural));
    const adp = clampScore(def.calc(adapted));
    const cur = clampScore(def.calc(current));
    const delta = adp - nat;

    return {
      order: def.order,
      perfil: def.perfil,
      perfilNome: def.perfilNome,
      caracteristica: def.caracteristica,
      descricao: def.descricao,
      formula: def.formula,
      natural: nat,
      adapted: adp,
      current: cur,
      delta,
      impacto: cur >= 65 ? 'alto' : cur >= 45 ? 'medio' : 'baixo',
    };
  });
}

/**
 * Calcula a lista oficial de 28 características para o Radar de Pontos Fracos
 */
export function calcularRadarPontosFracos(
  natural: DiscScores,
  adapted: DiscScores,
  current: DiscScores
): RadarCharacteristicItem[] {
  return DEFINICOES_PONTOS_FRACOS.map((def) => {
    const nat = clampScore(def.calc(natural));
    const adp = clampScore(def.calc(adapted));
    const cur = clampScore(def.calc(current));
    const delta = adp - nat;

    return {
      order: def.order,
      perfil: def.perfil,
      perfilNome: def.perfilNome,
      caracteristica: def.caracteristica,
      descricao: def.descricao,
      formula: def.formula,
      natural: nat,
      adapted: adp,
      current: cur,
      delta,
      impacto: cur >= 65 ? 'alto' : cur >= 45 ? 'medio' : 'baixo',
    };
  });
}
