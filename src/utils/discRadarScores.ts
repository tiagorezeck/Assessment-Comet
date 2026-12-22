// ============================================================================
// CÁLCULO DOS RADARES DE PONTOS FORTES E PONTOS FRACOS (28 CARACTERÍSTICAS CADA)
// Integrado ao Sistema COMET a partir dos escores DISC (Natural, Adaptado, Atual)
// 7 características por fator: D (1-7), I (8-14), S (15-21), C (22-28)
// ============================================================================

import { DiscScores } from '../components/ReguaTracosDISC';
import { DISC_BAND_LIMITS } from './discScale';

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
  // D - Dominância (1 a 7)
  {
    order: 1,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Determinação',
    descricao: 'Foco firme nos objetivos e persistência para buscar resultados mesmo diante de pressão ou dificuldades.',
    formula: '75% D + 15% (100 - S) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.75 * s.D + 0.15 * (100 - s.S) + 0.10 * (100 - s.C),
  },
  {
    order: 2,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Assertividade',
    descricao: 'Jeito direto de se comunicar, com clareza para colocar limites, metas e expectativas.',
    formula: '70% D + 20% I + 10% (100 - S)',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * s.I + 0.10 * (100 - s.S),
  },
  {
    order: 3,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Decisão',
    descricao: 'Rapidez e firmeza para fazer escolhas difíceis e destravar impasses quando o cenário pede ação.',
    formula: '70% D + 20% (100 - S) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * (100 - s.S) + 0.10 * (100 - s.C),
  },
  {
    order: 4,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Competitividade',
    descricao: 'Vontade forte de superar desafios, bater marcas anteriores e elevar o nível das entregas.',
    formula: '65% D + 25% I + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.25 * s.I + 0.10 * (100 - s.S),
  },
  {
    order: 5,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Autoconfiança',
    descricao: 'Segurança na própria capacidade e disposição natural para assumir a frente quando necessário.',
    formula: '60% D + 25% I + 15% (100 - C)',
    calc: (s: DiscScores) => 0.60 * s.D + 0.25 * s.I + 0.15 * (100 - s.C),
  },
  {
    order: 6,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Ousadia',
    descricao: 'Disposição para assumir riscos calculados, explorar caminhos novos e sair da zona de conforto.',
    formula: '70% D + 20% (100 - C) + 10% I',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * (100 - s.C) + 0.10 * s.I,
  },
  {
    order: 7,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Dinamismo',
    descricao: 'Ritmo ágil para tirar ideias do papel e manter várias frentes andando sem perder o passo.',
    formula: '70% D + 20% (100 - S) + 10% I',
    calc: (s: DiscScores) => 0.70 * s.D + 0.20 * (100 - s.S) + 0.10 * s.I,
  },

  // I - Influência (8 a 14)
  {
    order: 8,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Comunicação',
    descricao: 'Fala solta e clara, com facilidade natural para envolver e inspirar quem está ouvindo.',
    formula: '75% I + 15% D + 10% S',
    calc: (s: DiscScores) => 0.75 * s.I + 0.15 * s.D + 0.10 * s.S,
  },
  {
    order: 9,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Persuasão',
    descricao: 'Poder de convencimento e jeito envolvente para mobilizar pessoas em torno de uma meta comum.',
    formula: '70% I + 20% D + 10% S',
    calc: (s: DiscScores) => 0.70 * s.I + 0.20 * s.D + 0.10 * s.S,
  },
  {
    order: 10,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Sociabilidade',
    descricao: 'Facilidade para puxar conversa, criar pontes e construir redes de contato duradouras.',
    formula: '70% I + 20% S + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.I + 0.20 * s.S + 0.10 * (100 - s.D),
  },
  {
    order: 11,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Entusiasmo',
    descricao: 'Energia positiva ao falar de projetos e otimismo que ajuda a animar o grupo.',
    formula: '75% I + 15% (100 - S) + 10% D',
    calc: (s: DiscScores) => 0.75 * s.I + 0.15 * (100 - s.S) + 0.10 * s.D,
  },
  {
    order: 12,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Otimismo',
    descricao: 'Confiança nas possibilidades futuras e facilidade para enxergar saídas em meio às incertezas.',
    formula: '70% I + 15% S + 15% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.I + 0.15 * s.S + 0.15 * (100 - s.C),
  },
  {
    order: 13,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Expressividade',
    descricao: 'Espontaneidade e calor humano que tornam as conversas mais vivas e acessíveis.',
    formula: '75% I + 15% (100 - C) + 10% D',
    calc: (s: DiscScores) => 0.75 * s.I + 0.15 * (100 - s.C) + 0.10 * s.D,
  },
  {
    order: 14,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Carisma',
    descricao: 'Presença marcante e facilidade para gerar simpatia e confiança logo nos primeiros contatos.',
    formula: '65% I + 20% S + 15% D',
    calc: (s: DiscScores) => 0.65 * s.I + 0.20 * s.S + 0.15 * s.D,
  },

  // S - Estabilidade (15 a 21)
  {
    order: 15,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Paciência',
    descricao: 'Calma em processos longos, escuta atenta e tolerância com ritmos mais pausados.',
    formula: '75% S + 20% (100 - D) + 5% C',
    calc: (s: DiscScores) => 0.75 * s.S + 0.20 * (100 - s.D) + 0.05 * s.C,
  },
  {
    order: 16,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Estabilidade',
    descricao: 'Regularidade nas entregas e equilíbrio emocional que ajudam a acalmar a equipe em momentos agitados.',
    formula: '70% S + 20% C + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * s.C + 0.10 * (100 - s.D),
  },
  {
    order: 17,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Cooperação',
    descricao: 'Disposição verdadeira para ajudar os colegas e somar esforços pelo resultado do grupo.',
    formula: '65% S + 25% I + 10% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.S + 0.25 * s.I + 0.10 * (100 - s.D),
  },
  {
    order: 18,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Lealdade',
    descricao: 'Respeito firme aos combinados, postura confiável e cuidado com os vínculos de trabalho.',
    formula: '70% S + 20% C + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * s.C + 0.10 * (100 - s.D),
  },
  {
    order: 19,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Empatia',
    descricao: 'Sensibilidade para notar o que as pessoas ao redor estão passando e oferecer apoio na medida certa.',
    formula: '70% S + 20% I + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * s.I + 0.10 * (100 - s.D),
  },
  {
    order: 20,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Constância',
    descricao: 'Persistência no dia a dia e regularidade para manter rotinas importantes funcionando bem.',
    formula: '75% S + 15% C + 10% (100 - D)',
    calc: (s: DiscScores) => 0.75 * s.S + 0.15 * s.C + 0.10 * (100 - s.D),
  },
  {
    order: 21,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Acolhimento',
    descricao: 'Capacidade de criar um clima seguro e receptivo onde os colegas se sentem ouvidos.',
    formula: '65% S + 25% I + 10% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.S + 0.25 * s.I + 0.10 * (100 - s.D),
  },

  // C - Conformidade (22 a 28)
  {
    order: 22,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Análise',
    descricao: 'Raciocínio estruturado, apuração cuidadosa dos fatos e decisões apoiadas em dados reais.',
    formula: '75% C + 15% S + 10% (100 - I)',
    calc: (s: DiscScores) => 0.75 * s.C + 0.15 * s.S + 0.10 * (100 - s.I),
  },
  {
    order: 23,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Precisão',
    descricao: 'Olhar atento aos detalhes e cuidado para reduzir falhas ao mínimo nas entregas importantes.',
    formula: '75% C + 15% (100 - I) + 10% S',
    calc: (s: DiscScores) => 0.75 * s.C + 0.15 * (100 - s.I) + 0.10 * s.S,
  },
  {
    order: 24,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Critério',
    descricao: 'Exigência elevada com qualidade e coerência clara com parâmetros técnicos confiáveis.',
    formula: '70% C + 20% (100 - I) + 10% D',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.I) + 0.10 * s.D,
  },
  {
    order: 25,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Organização',
    descricao: 'Boa estruturação de arquivos, etapas e rotinas para manter o fluxo de trabalho em ordem.',
    formula: '65% C + 25% S + 10% (100 - I)',
    calc: (s: DiscScores) => 0.65 * s.C + 0.25 * s.S + 0.10 * (100 - s.I),
  },
  {
    order: 26,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Planejamento',
    descricao: 'Mapeamento antecipado das etapas, previsão de riscos e montagem de prazos realistas.',
    formula: '65% C + 25% S + 10% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.C + 0.25 * s.S + 0.10 * (100 - s.D),
  },
  {
    order: 27,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Disciplina',
    descricao: 'Respeito consistente a combinados, autocontrole e pontualidade para cumprir etapas.',
    formula: '70% C + 20% S + 10% (100 - I)',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * s.S + 0.10 * (100 - s.I),
  },
  {
    order: 28,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Conformidade',
    descricao: 'Aderência séria a normas, regras técnicas e padrões de segurança do trabalho.',
    formula: '80% C + 10% S + 10% (100 - D)',
    calc: (s: DiscScores) => 0.80 * s.C + 0.10 * s.S + 0.10 * (100 - s.D),
  },
];

// ────────────────────────────────────────────────────────────────────────────
// 2. RADAR DE PONTOS FRACOS (28 RISCOS, EXCESSOS & PONTOS DE ATENÇÃO OFICIAIS)
// ────────────────────────────────────────────────────────────────────────────
export const DEFINICOES_PONTOS_FRACOS = [
  // D - Dominância (1 a 7)
  {
    order: 1,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Impaciência',
    descricao: 'Inquietação rápida com ritmos mais lentos e irritação diante de esperas ou burocracias.',
    formula: '65% D + 35% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.35 * (100 - s.S),
  },
  {
    order: 2,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Autoritarismo',
    descricao: 'Tendência a impor decisões sem ouvir a equipe nem abrir espaço para sugestões.',
    formula: '65% D + 20% (100 - S) + 15% (100 - C)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.20 * (100 - s.S) + 0.15 * (100 - s.C),
  },
  {
    order: 3,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Impulsividade',
    descricao: 'Agir no calor do momento e decidir rápido sem pesar riscos ou impactos futuros.',
    formula: '65% D + 25% (100 - C) + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.25 * (100 - s.C) + 0.10 * (100 - s.S),
  },
  {
    order: 4,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Intolerância',
    descricao: 'Irritação visível com erros ou hesitações dos outros, deixando o ambiente tenso.',
    formula: '60% D + 25% (100 - S) + 15% (100 - I)',
    calc: (s: DiscScores) => 0.60 * s.D + 0.25 * (100 - s.S) + 0.15 * (100 - s.I),
  },
  {
    order: 5,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Agressividade na comunicação',
    descricao: 'Fala seca, dura ou cortante demais, que pode soar como ataque pessoal para quem ouve.',
    formula: '65% D + 20% (100 - S) + 15% (100 - I)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.20 * (100 - s.S) + 0.15 * (100 - s.I),
  },
  {
    order: 6,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Necessidade excessiva de controle',
    descricao: 'Centralização forte das decisões e acompanhamento em excesso que dificulta delegar.',
    formula: '60% D + 25% C + 15% (100 - S)',
    calc: (s: DiscScores) => 0.60 * s.D + 0.25 * s.C + 0.15 * (100 - s.S),
  },
  {
    order: 7,
    perfil: 'D' as const,
    perfilNome: 'D - Dominância',
    caracteristica: 'Dificuldade de ouvir opiniões contrárias',
    descricao: 'Resistência a ideias diferentes da sua, fechando-se na primeira convicção.',
    formula: '65% D + 20% (100 - S) + 15% (100 - I)',
    calc: (s: DiscScores) => 0.65 * s.D + 0.20 * (100 - s.S) + 0.15 * (100 - s.I),
  },

  // I - Influência (8 a 14)
  {
    order: 8,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Desorganização',
    descricao: 'Dificuldade para manter rotinas ordenadas, registrar combinados e acompanhar prazos.',
    formula: '65% I + 35% (100 - C)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.35 * (100 - s.C),
  },
  {
    order: 9,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Dificuldade de manter o foco',
    descricao: 'Cansaço rápido com tarefas repetitivas ou detalhadas, buscando novidades o tempo todo.',
    formula: '60% I + 25% (100 - C) + 15% (100 - S)',
    calc: (s: DiscScores) => 0.60 * s.I + 0.25 * (100 - s.C) + 0.15 * (100 - s.S),
  },
  {
    order: 10,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Prometer mais do que consegue cumprir',
    descricao: 'Dificuldade em dizer não no entusiasmo do momento, assumindo mais trabalho do que cabe na agenda.',
    formula: '65% I + 25% (100 - C) + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.25 * (100 - s.C) + 0.10 * (100 - s.S),
  },
  {
    order: 11,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Busca por aprovação',
    descricao: 'Dependência excessiva de elogios e aceitação, evitando decisões necessárias para não desagradar.',
    formula: '65% I + 20% S + 15% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.20 * s.S + 0.15 * (100 - s.D),
  },
  {
    order: 12,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Falar sem avaliar consequências',
    descricao: 'Espontaneidade sem filtro que leva a comentários precipitados ou compartilhamento indevido.',
    formula: '65% I + 25% (100 - C) + 10% (100 - S)',
    calc: (s: DiscScores) => 0.65 * s.I + 0.25 * (100 - s.C) + 0.10 * (100 - s.S),
  },
  {
    order: 13,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Exagero',
    descricao: 'Previsões otimistas demais e sem base real, aumentando números ou minimizando dificuldades.',
    formula: '65% I + 25% (100 - C) + 10% D',
    calc: (s: DiscScores) => 0.65 * s.I + 0.25 * (100 - s.C) + 0.10 * s.D,
  },
  {
    order: 14,
    perfil: 'I' as const,
    perfilNome: 'I - Influência',
    caracteristica: 'Dispersão',
    descricao: 'Começar várias frentes ao mesmo tempo sem concluir com consistência o que é essencial.',
    formula: '60% I + 25% (100 - C) + 15% (100 - S)',
    calc: (s: DiscScores) => 0.60 * s.I + 0.25 * (100 - s.C) + 0.15 * (100 - s.S),
  },

  // S - Estabilidade (15 a 21)
  {
    order: 15,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Resistência a mudanças',
    descricao: 'Apego forte ao jeito conhecido de fazer as coisas e receio diante de mudanças necessárias.',
    formula: '70% S + 30% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.30 * (100 - s.D),
  },
  {
    order: 16,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Passividade',
    descricao: 'Acomodação na rotina conhecida, esperando que outros tomem a iniciativa mesmo em urgências.',
    formula: '65% S + 35% (100 - D)',
    calc: (s: DiscScores) => 0.65 * s.S + 0.35 * (100 - s.D),
  },
  {
    order: 17,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Dificuldade de confrontação',
    descricao: 'Recuo diante de conversas difíceis e tolerância com falhas para não quebrar a harmonia aparente.',
    formula: '65% S + 20% (100 - D) + 15% I',
    calc: (s: DiscScores) => 0.65 * s.S + 0.20 * (100 - s.D) + 0.15 * s.I,
  },
  {
    order: 18,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Indecisão',
    descricao: 'Demora para escolher quando o cenário pede rapidez, esperando garantias que não existem.',
    formula: '50% S + 30% C + 20% (100 - D)',
    calc: (s: DiscScores) => 0.50 * s.S + 0.30 * s.C + 0.20 * (100 - s.D),
  },
  {
    order: 19,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Dependência excessiva de segurança',
    descricao: 'Travamento quando falta previsibilidade total, apoio próximo da liderança ou garantia contra erro.',
    formula: '70% S + 20% (100 - D) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * (100 - s.D) + 0.10 * (100 - s.C),
  },
  {
    order: 20,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Dificuldade de dizer não',
    descricao: 'Sobrecarga pessoal por aceitar pedidos demais, colocando as necessidades dos outros acima das próprias.',
    formula: '60% S + 25% I + 15% (100 - D)',
    calc: (s: DiscScores) => 0.60 * s.S + 0.25 * s.I + 0.15 * (100 - s.D),
  },
  {
    order: 21,
    perfil: 'S' as const,
    perfilNome: 'S - Estabilidade',
    caracteristica: 'Evitar conflitos',
    descricao: 'Guardar opiniões importantes por receio de discussões tensas ou atritos com colegas.',
    formula: '70% S + 20% (100 - D) + 10% (100 - C)',
    calc: (s: DiscScores) => 0.70 * s.S + 0.20 * (100 - s.D) + 0.10 * (100 - s.C),
  },

  // C - Conformidade (22 a 28)
  {
    order: 22,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Perfeccionismo',
    descricao: 'Apego a padrões quase impossíveis de alcançar, atrasando entregas por achar que nunca está pronto.',
    formula: '70% C + 20% (100 - I) + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.I) + 0.10 * (100 - s.D),
  },
  {
    order: 23,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Excesso de análise',
    descricao: 'Ficar reunindo informações sem fim e demorar para passar do estudo para a prática.',
    formula: '60% C + 25% S + 15% (100 - D)',
    calc: (s: DiscScores) => 0.60 * s.C + 0.25 * s.S + 0.15 * (100 - s.D),
  },
  {
    order: 24,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Foco excessivo nos detalhes',
    descricao: 'Prender-se a minúcias secundárias e perder de vista o objetivo maior do trabalho.',
    formula: '70% C + 20% (100 - I) + 10% (100 - D)',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.I) + 0.10 * (100 - s.D),
  },
  {
    order: 25,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Criticismo excessivo',
    descricao: 'Concentrar-se demais nos defeitos e falhas alheias, desanimando o time.',
    formula: '60% C + 25% D + 15% (100 - I)',
    calc: (s: DiscScores) => 0.60 * s.C + 0.25 * s.D + 0.15 * (100 - s.I),
  },
  {
    order: 26,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Dificuldade de agir com informações incompletas',
    descricao: 'Travamento quando o cenário ainda está aberto e sem todos os dados confirmados.',
    formula: '70% C + 20% (100 - D) + 10% S',
    calc: (s: DiscScores) => 0.70 * s.C + 0.20 * (100 - s.D) + 0.10 * s.S,
  },
  {
    order: 27,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Excesso de cautela',
    descricao: 'Lentidão para agir por medo de errar, deixando passar boas oportunidades de testar e melhorar.',
    formula: '60% C + 25% S + 15% (100 - D)',
    calc: (s: DiscScores) => 0.60 * s.C + 0.25 * s.S + 0.15 * (100 - s.D),
  },
  {
    order: 28,
    perfil: 'C' as const,
    perfilNome: 'C - Conformidade',
    caracteristica: 'Rigidez',
    descricao: 'Apego exagerado à regra escrita mesmo quando a situação pede bom senso e adaptação.',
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
      impacto:
        cur >= DISC_BAND_LIMITS.MUITO_ALTO_MIN
          ? 'alto'
          : cur >= DISC_BAND_LIMITS.ALTO_MIN
          ? 'medio'
          : 'baixo',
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
      impacto:
        cur >= DISC_BAND_LIMITS.MUITO_ALTO_MIN
          ? 'alto'
          : cur >= DISC_BAND_LIMITS.ALTO_MIN
          ? 'medio'
          : 'baixo',
    };
  });
}
