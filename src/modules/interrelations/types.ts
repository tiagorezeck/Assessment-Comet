import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';

// ── 4 CATEGORIAS OFICIAIS DE INTER-RELAÇÃO DO ASSESSMENT COMET ──
// Suporta a nomenclatura oficial do Assessment COMET e aliases de compatibilidade
export type InterrelationCategory =
  | 'convergente'
  | 'cooperativa'
  | 'contrastante'
  | 'confrontativo'
  | 'atencao'
  | 'similaridade'
  | 'complementaridade'
  | 'contraste'
  | 'inconclusiva';

export interface InterrelationCategoryMeta {
  id: InterrelationCategory;
  label: string;
  colorHex: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  lineColor: string;
  description: string;
}

export interface InterrelationPair {
  pairId: string; // [idA, idB].sort().join('__')
  memberA: CompletedTestRecord;
  memberB: CompletedTestRecord;
  category: InterrelationCategory;
  categoryReason: string;
  similarityScore?: number; // 0-100: proximidade de traços e réguas
  synergyScore: number;    // 0-100: complementaridade funcional
  tensionScore: number;    // 0-100: potencial atrito / oposição
}

// ── SEÇÕES DO RELATÓRIO OFICIAL DE INTER-RELAÇÃO (1 a 9) ──

export interface IdentificacaoRelacao {
  title: string;
  categoryLabel: string;
  categoryDescription: string;
  styleA: DiscStyle;
  styleB: DiscStyle;
  blendA: string;
  blendB: string;
  scoreA: Scores;
  scoreB: Scores;
}

export interface GuiaComunicao {
  contexto: string;
  orientacoes: string[];
  oQueEvitar: string;
}

export interface RecomendacoesGestaoPar {
  distribuicao: string;
  expectativas?: string;
  prazosEPrioridades: string;
  decisao: string;
  prevencaoDivergencias: string;
}

export interface ResumoExecutivoRelacao {
  potencialPrincipal: string;
  pontoAtencaoPrincipal: string;
  recomendacaoPrioritariaLider: string;
  recomendacaoLider?: string;
}

// Relatório Completo da Dupla (9 Seções em Tela Total)
export interface InterrelationReport {
  pairId: string;
  category: InterrelationCategory;
  categoryMeta: InterrelationCategoryMeta;
  memberA: CompletedTestRecord;
  memberB: CompletedTestRecord;

  // 1. Identificação
  identificacao: IdentificacaoRelacao;

  // 2. Como esses perfis podem se relacionar
  comoSeRelacionam: string;

  // 3. Pontos Fortes da Relação
  pontosFortes: string[];

  // 4. Pontos de Atenção
  pontosAtencao: string[];

  // 5. Guia de Comunicação A para B
  guiaComunicaoAparaB: GuiaComunicao;

  // 6. Guia de Comunicação B para A
  guiaComunicaoBparaA: GuiaComunicao;

  // 7. Recomendações para a Liderança
  recomendacoesLider: RecomendacoesGestaoPar;

  // 8. Condições para uma Boa Parceria
  condicoesBoaParceria: string[];

  // 9. Resumo Executivo
  resumoExecutivo: ResumoExecutivoRelacao;

  // Métricas calculadas reais opcionais
  metrics?: {
    similarityScore: number;
    synergyScore: number;
    tensionScore: number;
  };
}

// Métricas Coletivas da Equipe
export interface CentralityMemberItem {
  member: CompletedTestRecord;
  connectionsCount: number;
  synergiesCount: number;
  attentionsCount: number;
}

export interface TeamInterrelationMetrics {
  totalCollaborators: number;
  totalMembers?: number;
  totalPossibleConnections: number;
  totalViewedConnections: number;
  categoryCounts: Record<string, number>;
  styleCounts: Record<DiscStyle, number>;
  attentionPairs: InterrelationPair[];
  highSynergyPairs: InterrelationPair[];
  centralityMembers: CentralityMemberItem[];
  generalRecommendations: string[];
  confrontationalPairs?: InterrelationPair[];
  cooperativePairs?: InterrelationPair[];
  convergentPairs?: InterrelationPair[];
  contrastingPairs?: InterrelationPair[];
}
