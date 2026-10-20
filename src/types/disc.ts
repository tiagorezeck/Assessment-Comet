export type DiscStyle = 'D' | 'I' | 'S' | 'C';

export interface StyleToken {
  hex: string;
  light: string;
  dark: string;
  label: string;
  icon: string;
  tag: string;
}

export interface ForcedQuestion {
  id: string;
  words: Array<{
    w: string;
    s: DiscStyle;
  }>;
}

export interface SituQuestion {
  id: string;
  q: string;
  opts: Array<{
    t: string;
    s: DiscStyle;
  }>;
}

export interface AgreeQuestion {
  id: string;
  stmt: string;
  s: DiscStyle;
}

export interface QuestionSet {
  forced: ForcedQuestion[];
  situ: SituQuestion[];
  agree: AgreeQuestion[];
}

export type Scores = Record<DiscStyle, number>;

export interface ProfileBreakdown {
  natural: Scores;
  adapted: Scores;
  current: Scores;
}

export interface DiscProfile {
  summary: string;
  strengths: string[];
  comms: string[];
  commsDo: string[];
  commsDont: string[];
  stress: string;
  leadership: string;
  motivation: string;
  motivators: string[];
  demotivators: string[];
  environment: string;
  teamRole: string;
  conflict: string;
  change: string;
  decision: string;
  develop: string[];
  underPressure: string;
  fears: string[];
  valueToTeam: string[];
}

export interface ForcedAnswer {
  most: DiscStyle | null;
  least: DiscStyle | null;
  mi?: number | null;
  li?: number | null;
}

export type DISCDimension = 'D' | 'I' | 'S' | 'C';

export interface ProfileDetails {
  code: string;
  title: string;
  subtitle: string;
  quote: string;
  summary: string;
  primaryTrait: string;
  superpowers: string[];
  compatibleRoles: string[];
}
