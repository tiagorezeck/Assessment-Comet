import { SITUATIONS } from '../data/situations';
import { AlternativeId, DimensionId } from '../types/reacao';

export interface ScoringMatrixEntry {
  situationId: number;
  alternativeId: AlternativeId;
  primaryDimension: DimensionId;
  secondaryDimension?: DimensionId;
  weight: number;
  conceptualRationale: string;
}

export const MATRIX_VERSION = 'v1.0.0-br';
export const ALGORITHM_VERSION = 'v1.0.0-br-normalized';

export const SCORING_MATRIX: ScoringMatrixEntry[] = SITUATIONS.flatMap((sit) =>
  sit.alternatives.map((alt) => ({
    situationId: sit.id,
    alternativeId: alt.id,
    primaryDimension: alt.primaryDimension,
    secondaryDimension: alt.secondaryDimension,
    weight: alt.weight,
    conceptualRationale: alt.conceptualRationale
  }))
);

export function getMatrixEntry(situationId: number, alternativeId: AlternativeId): ScoringMatrixEntry | undefined {
  return SCORING_MATRIX.find(
    (entry) => entry.situationId === situationId && entry.alternativeId === alternativeId
  );
}

export function calculateDimensionOpportunities(): Record<DimensionId, { count: number; maxRawScore: number }> {
  const result: Record<DimensionId, { count: number; maxRawScore: number }> = {
    confrontacao_reativa: { count: 0, maxRawScore: 0 },
    externalizacao_responsabilidade: { count: 0, maxRawScore: 0 },
    retraimento_evitacao: { count: 0, maxRawScore: 0 },
    autodirecionamento_reacao: { count: 0, maxRawScore: 0 },
    foco_obstaculo: { count: 0, maxRawScore: 0 },
    reorganizacao_solucao: { count: 0, maxRawScore: 0 },
    regulacao_antes_resposta: { count: 0, maxRawScore: 0 },
    flexibilidade_resposta: { count: 0, maxRawScore: 0 }
  };

  SITUATIONS.forEach((sit) => {
    const dimsInSit = new Set<DimensionId>();
    sit.alternatives.forEach((alt) => {
      dimsInSit.add(alt.primaryDimension);
      if (alt.secondaryDimension) dimsInSit.add(alt.secondaryDimension);
    });

    dimsInSit.forEach((dim) => {
      result[dim].count += 1;
      result[dim].maxRawScore += 1;
    });
  });

  return result;
}
