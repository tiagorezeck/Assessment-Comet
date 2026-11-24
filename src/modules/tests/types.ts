export type DimensionId =
  | 'comportamento'
  | 'origem'
  | 'mentalidade'
  | 'emocional'
  | 'temperamento'
  | 'bonus';

export interface TestDefinition {
  id: string;
  name: string;
  shortName: string;
  category: string;
  dimensionId: DimensionId;
  dimensionName: string;
  description: string;
  status: 'active' | 'coming_soon';
  questionCount: number;
  estimatedMinutes: number;
  badgeColor: string;
  defaultPrice: number;
}
