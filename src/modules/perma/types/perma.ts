export type PillarKey = 'pos' | 'eng' | 'rel' | 'mea' | 'acc';

export interface Question {
  id: string;
  number: number;
  pillar: PillarKey;
  pillarName: string;
  category: string;
  text: string;
  options: {
    label: string;
    value: number;
  }[];
  explanation?: string;
  isReversed?: boolean;
}

export interface PermaScores {
  pos: number; // Positive Emotion (0..10)
  eng: number; // Engagement (0..10)
  rel: number; // Relationships (0..10)
  mea: number; // Meaning (0..10)
  acc: number; // Accomplishment (0..10)
  overall: number; // Average (0..10)
  lowestPillar: PillarKey;
}

export interface PermaResult {
  id?: string;
  participantName: string;
  participantEmail?: string;
  completedAt: string;
  answers: Record<string, number>;
  scores: PermaScores;
}

export interface PillarInfo {
  key: PillarKey;
  letter: string;
  name: string;
  englishName: string;
  tagline: string;
  color: string;
  gradient: string;
  bgLight: string;
  borderColor: string;
  textColor: string;
  iconName: string;
  description: string;
  tips: {
    title: string;
    points: string[];
  }[];
}
