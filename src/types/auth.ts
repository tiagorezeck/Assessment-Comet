import { DiscStyle, Scores } from './disc';

export type UserRole = 'admin' | 'empresa' | 'pessoal';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyId?: string;
  companyName?: string;
  profissao?: string;
  whatsapp?: string;
  avatarUrl?: string;
}

export interface Company {
  id: string;
  name: string;
  cnpj?: string;
  accessCode: string;
  departmentList: string[];
  createdAt: string;
}

export interface CompletedTestRecord {
  id: string;
  testType: 'disc' | string;
  testTitle: string;
  participantId?: string;
  participantName: string;
  participantEmail?: string;
  companyId?: string;
  companyName?: string;
  department?: string;
  completedAt: string;
  scores: Scores;
  breakdown?: import('./disc').ProfileBreakdown;
  primaryStyle: DiscStyle;
  blendKey: string | null;
  strengthsResult?: import('../modules/strengths').StrengthsResult;
  scarfResult?: import('../modules/scarf/types').ScarfResponseData;
  tkiResult?: import('../modules/tki/types/tki').TKIAssessmentResult;
  seiResult?: any;
  bigfiveResult?: import('../modules/bigfive/types/bigfive').BigFiveResult;
  ysqResult?: import('../modules/ysq/types/ysq').AssessmentReport;
  apegoResult?: any;
  triadeResult?: any;
  mapaMentalResult?: any;
  mindsetTopResult?: any;
  sabotadoresResult?: any;
  ancorasResult?: any;
  ieResult?: any;
  dersResult?: any;
  peapResult?: any;
  permaResult?: any;
  tciResult?: any;
  ktsResult?: any;
  reacaoResult?: any;
  avatarUrl?: string;
}
