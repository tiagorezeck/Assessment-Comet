import type { ScarfDomain, ScarfScores } from './scarfData';

export interface ScarfResponseData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  created_at: string;
  answers: Record<string, ScarfDomain>;
  scores: ScarfScores;
  ranking: ScarfDomain[];
}
