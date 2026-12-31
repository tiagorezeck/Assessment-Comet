import { DiscStyle, Scores } from './disc';

export type UserRole = 'admin' | 'empresa' | 'pessoal';

export function canViewReportAudit(
  userOrRole?: { role?: UserRole } | UserRole | null
): boolean {
  const role =
    typeof userOrRole === 'string'
      ? userOrRole
      : userOrRole && typeof userOrRole === 'object'
      ? userOrRole.role
      : undefined;
  return role === 'admin' || role === 'empresa';
}

export interface AuthUser {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  companyId?: string;
  companyName?: string;
  profissao?: string;
  whatsapp?: string;
  birthDate?: string;
  avatarUrl?: string;
  city?: string;
  state?: string;
  document?: string;
  website?: string;
}

export type InviteAudience = 'colaborador' | 'candidato';

export const COMMON_ROLE_OPTIONS: string[] = [
  'Empresário(a)',
  'Sócio(a) / Diretor(a)',
  'Gestor(a)',
  'Líder de Equipe',
  'Analista de RH',
  'Coordenador(a) de RH / People',
  'Recrutador(a) / Headhunter',
  'Profissional Liberal / Autônomo',
  'Psicólogo(a)',
  'Psicanalista',
  'Coach / Mentor(a)',
  'Terapeuta',
  'Professor(a) / Educador(a)',
  'Consultor(a)',
  'Outro',
];

export type OrganizationKind = 'empresa' | 'instituicao' | 'recrutador' | 'profissional';

export const ORGANIZATION_KIND_LABELS: Record<OrganizationKind, string> = {
  empresa: 'Empresa',
  instituicao: 'Instituição / Escola',
  recrutador: 'Recrutador',
  profissional: 'Profissional Liberal / Autônomo',
};

export function getOrganizationKind(
  comp?: Pick<Company, 'organizationType'> | null
): OrganizationKind {
  if (
    comp?.organizationType === 'profissional' ||
    comp?.organizationType === 'recrutador' ||
    comp?.organizationType === 'instituicao'
  ) {
    return comp.organizationType;
  }
  return 'empresa';
}

export interface Company {
  id: string;
  name: string;
  cnpj?: string;
  accessCode: string;
  departmentList: string[];
  createdAt: string;
  organizationType?: OrganizationKind;
  specialty?: string;
  responsibleName?: string;
  responsibleRole?: string;
  logoUrl?: string;
  email?: string;
  phone?: string;
  city?: string;
  state?: string;
  website?: string;
  notes?: string;
  driveFolderUrl?: string;
  driveFolderPath?: string;
  spreadsheetUrl?: string;
  spreadsheetName?: string;
  spreadsheetId?: string;
  motorMode?: 'global' | 'dedicated';
  inboxPendingCount?: number;
}

export interface CompletedTestRecord {
  id: string;
  testType: 'disc' | string;
  testTitle: string;
  participantId?: string;
  participantName: string;
  participantEmail?: string;
  participantBirthDate?: string;
  participantWhatsapp?: string;
  participantRole?: string;
  inviteToken?: string;
  companyId?: string;
  companyName?: string;
  department?: string;
  completedAt: string;
  scores: Scores;
  breakdown?: import('./disc').ProfileBreakdown;
  primaryStyle: DiscStyle;
  blendKey: string | null;
  discConsistency?: import('./disc').DiscConsistencyResult;
  discCompletionStage?: import('./disc').DiscCompletionStage;
  discNaturalAnswers?: Record<string, import('./disc').ForcedAnswer>;
  discNaturalQuestions?: import('./disc').ForcedQuestion[];
  discAdaptedAnswers?: Record<string, import('./disc').ForcedAnswer>;
  strengthsResult?: import('../modules/strengths').StrengthsResult;
  scarfResult?: import('../modules/scarf/types').ScarfResponseData;
  tkiResult?: import('../modules/tki/types/tki').TKIAssessmentResult;
  seiResult?: any;
  liderancaResult?: import('../modules/lideranca/types/quiz').UnifiedLeadershipReport;
  bigfiveResult?: import('../modules/bigfive/types/bigfive').BigFiveResult;
  ysqResult?: import('../modules/ysq/types/ysq').AssessmentReport;
  apegoResult?: any;
  triadeResult?: any;
  mapaMentalResult?: any;
  mindsetTopResult?: any;
  sabotadoresResult?: any;
  maasResult?: import('../modules/maas_autorregulacao/types/assessment').MaasAttentionalResult;
  ancorasResult?: any;
  ieResult?: any;
  dersResult?: any;
  autorregulacaoResult?: import('../modules/maas_autorregulacao/types/assessment').SelfRegulationResult;
  peapResult?: any;
  permaResult?: any;
  tciResult?: any;
  ktsResult?: any;
  reacaoResult?: any;
  typixDiscoveryResult?: import('../modules/temperamentos/typixDiscoveryData').TypixDiscoveryResult;
  eneagramaResult?: import('../modules/eneagrama/eneagramaData').EnneagramResult;
  origemDiscResult?: import('../modules/origem_disc/types').OrigemDiscResult;
  rodaVidaCompetenciasResult?: import('../modules/roda_vida_competencias/types').RodaVidaCompetenciasResult;
  bonusResult?: import('../modules/bonus/types/bonus').BonusAssessmentResult;
  avatarUrl?: string;
  audience?: InviteAudience;
  jobTitle?: string;
}

export interface TestReleaseRule {
  testId: string;
  enabled: boolean;
  accessMode: 'free' | 'paid';
  standalonePrice: number;
}

export type LeadPackagePricingMode = 'fixed' | 'integral_single' | 'variable_discount_5';
export type LeadPackageSelectionRule =
  | 'fixed'
  | 'single_choice'
  | 'five_one_per_area'
  | 'free_choice';

export interface LeadPackage {
  id: string;
  name: string;
  description: string;
  contentSummary?: string;
  testIds: string[];
  price: number;
  priceLabel?: string;
  pricingMode?: LeadPackagePricingMode;
  selectionRule?: LeadPackageSelectionRule;
  installmentCount?: number | null;
  cashDiscountPercent?: number;
  maxApplicationsPerTest?: number | null;
  includesBonusTests?: boolean;
  footnote?: string;
  active: boolean;
  highlighted?: boolean;
  createdAt: string;
}

export interface CompanyPlan {
  id: string;
  name: string;
  description: string;
  contentSummary?: string;
  price: number;
  billingCycle?: 'anual' | 'mensal' | 'avulso';
  installmentCount?: number | null;
  cashDiscountPercent?: number;
  monthlyPeopleLimit?: number | null;
  allowedTestCount?: number;
  includesBonusTests?: boolean;
  quotas: Record<string, number>;
  active: boolean;
  highlighted?: boolean;
  createdAt: string;
}

export interface CompanyPurchaseRecord {
  id: string;
  planId?: string;
  planName: string;
  quotas: Record<string, number>;
  price: number;
  billingCycle?: 'anual' | 'mensal' | 'avulso';
  monthlyPeopleLimit?: number | null;
  includesBonusTests?: boolean;
  purchasedAt: string;
  grantedByAdmin?: boolean;
}

export interface CompanyQuotaLedger {
  companyId: string;
  allocated: Record<string, number>;
  used: Record<string, number>;
  unlimitedTests?: string[];
  activePlanName?: string;
  monthlyPeopleLimit?: number | null;
  includesBonusTests?: boolean;
  purchaseHistory: CompanyPurchaseRecord[];
}

export interface InviteRedemption {
  userId: string;
  name: string;
  email: string;
  redeemedAt: string;
}

export interface InviteLink {
  id: string;
  token: string;
  type: 'admin_free' | 'company';
  label: string;
  testIds: string[];
  companyId?: string;
  companyName?: string;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  createdAt: string;
  redeemedUsers: InviteRedemption[];
  paymentMode?: 'free' | 'paid';
  amountPaid?: number;
  recipientName?: string;
  paymentNotes?: string;
  isDirectAdminLink?: boolean;
  audience?: InviteAudience;
  jobTitle?: string;
  department?: string;
  requirePhoto?: boolean;
}

export interface LeadPurchaseRecord {
  id: string;
  packageId?: string;
  packageName: string;
  testIds: string[];
  price: number;
  purchasedAt: string;
}

export interface UserEntitlements {
  userKey: string;
  unlockedTestIds: string[];
  redeemedInviteTokens: string[];
  purchaseHistory: LeadPurchaseRecord[];
  applicationLimits?: Record<string, number | null>;
  bonusTestsUnlocked?: boolean;
}

export interface PendingInviteContext {
  token?: string;
  type: 'admin_free' | 'company';
  testIds: string[];
  companyId?: string;
  companyName?: string;
  label?: string;
  quotaExhausted?: boolean;
  expiredOrInactive?: boolean;
  paymentMode?: 'free' | 'paid';
  amountPaid?: number;
  recipientName?: string;
  paymentNotes?: string;
  audience?: InviteAudience;
  jobTitle?: string;
  department?: string;
  requirePhoto?: boolean;
}

export type UserStatus = 'active' | 'blocked';

export interface ManagedUserRecord {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  password: string;
  companyId?: string;
  companyName?: string;
  profissao?: string;
  whatsapp?: string;
  birthDate?: string;
  createdAt: string;
  lastLoginAt?: string;
  notes?: string;
  avatarUrl?: string;
  city?: string;
  state?: string;
  document?: string;
  website?: string;
}

export type ContractStatus = 'ativo' | 'renovacao' | 'suspenso' | 'encerrado';
export type BillingCycle = 'mensal' | 'anual' | 'avulso';

export interface ContractRecord {
  id: string;
  contractNumber: string;
  clientType: 'empresa' | 'pessoal';
  clientId: string;
  clientName: string;
  clientEmail?: string;
  planOrPackageName: string;
  value: number;
  billingCycle: BillingCycle;
  startDate: string;
  endDate: string;
  dueDay: number;
  status: ContractStatus;
  autoRenew: boolean;
  notes?: string;
}

export type InvoiceStatus = 'pago' | 'pendente' | 'em_debito' | 'cancelado';
export type PaymentMethod = 'PIX' | 'Boleto' | 'Cartão' | 'Transferência';

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  contractId?: string;
  clientType: 'empresa' | 'pessoal';
  clientId: string;
  clientName: string;
  clientEmail?: string;
  description: string;
  amount: number;
  dueDate: string;
  paidAt?: string;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  supportWhatsapp: string;
  inviteBaseUrl: string;
  requireIndividualRegistrationOnLinks: boolean;
  allowOpenLeadRegistration: boolean;
  requireWhatsappOnSignup: boolean;
  defaultSessionMinutes: number;
  graceDaysOverdue: number;
  lateFeePercent: number;
  contractPrefix: string;
  billingCopyEmail: string;
}
