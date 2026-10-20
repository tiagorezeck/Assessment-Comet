export interface TestDefinition {
  id: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  status: 'active' | 'coming_soon';
  questionCount: number;
  estimatedMinutes: number;
  badgeColor: string;
}
