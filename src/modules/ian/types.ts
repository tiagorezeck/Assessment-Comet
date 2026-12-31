import { AuthUser, CompletedTestRecord, UserRole } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';

export type IanPosture =
  | 'acolhedora'
  | 'investigativa'
  | 'provocadora'
  | 'estrategica'
  | 'desenvolvedora';

export type IanVisualWidgetType =
  | 'none'
  | 'results_overview'
  | 'dimension_progress'
  | 'pdi_summary'
  | 'team_overview';

export type IanActionType =
  | 'open_report'
  | 'open_pdi'
  | 'open_area'
  | 'launch_test'
  | 'open_my_results'
  | 'open_report_center'
  | 'open_offers'
  | 'navigate_section';

export interface IanAction {
  id: string;
  type: IanActionType;
  label: string;
  description?: string;
  testId?: string;
  recordId?: string;
  areaId?: string;
  sectionId?: string;
  reportMode?: 'tabs' | 'complete';
  autoExecute?: boolean;
}

export interface IanRecommendedTest {
  id: string;
  reason: string;
}

export interface IanMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  createdAt: string;
  viaVoice?: boolean;
  posture?: IanPosture;
  clarifyingQuestion?: string;
  followUpChips?: string[];
  actions?: IanAction[];
  visualWidget?: IanVisualWidgetType;
  principalTests?: IanRecommendedTest[];
  complementaryTests?: IanRecommendedTest[];
  avatarDirective?: IanAvatarDirective;
}

export interface IanConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: IanMessage[];
}

export interface IanUserStoreState {
  hasCompletedFirstAccess: boolean;
  activeConversationId: string | null;
  conversations: IanConversation[];
}

export interface IanMemoryNote {
  id: string;
  content: string;
  category: 'objetivo' | 'preferencia' | 'contexto';
  createdAt: string;
  updatedAt: string;
}

export interface IanCompletedRecordSummary {
  recordId: string;
  testId: string;
  testName: string;
  shortName: string;
  dimensionId: string;
  dimensionName: string;
  completedAt: string;
  participantName: string;
  primaryStyle?: DiscStyle;
  blendKey?: string | null;
  scores?: Scores;
  keyInsight: string;
  detailedResults?: string;
  hasPdi: boolean;
}

export interface IanDimensionProgress {
  dimensionId: string;
  dimensionName: string;
  completedCount: number;
  totalActiveCount: number;
  unlockedCount: number;
  completedTestIds: string[];
}

export interface IanTeamMemberSummary {
  collaboratorKey: string;
  name: string;
  email?: string;
  department?: string;
  role?: string;
  primaryStyle?: DiscStyle;
  blendKey?: string | null;
  discRecordId?: string;
  scores?: Scores;
  completedTestTypes: string[];
  extraLayerSummaries?: string[];
}

export interface IanContextSnapshot {
  user: {
    id: string;
    name: string;
    role: UserRole;
    companyId?: string;
    companyName?: string;
  };
  permissions: {
    canViewPersonalResults: boolean;
    canManageTeam: boolean;
    canAccessAdmin: boolean;
    bonusAreaVisible: boolean;
  };
  completedRecords: IanCompletedRecordSummary[];
  rawRecordsById: Record<string, CompletedTestRecord>;
  latestDiscRecord?: CompletedTestRecord;
  latestIeRecord?: CompletedTestRecord;
  latestReacaoRecord?: CompletedTestRecord;
  dimensionProgress: IanDimensionProgress[];
  unlockedTestIds: string[];
  hasAnyPdi: boolean;
  pdiSourceSummary?: string;
  teamSummary?: {
    companyId: string;
    companyName: string;
    departmentList?: string[];
    totalUniqueCollaborators: number;
    uniqueDiscCount: number;
    totalCompanyTests: number;
    styleCounts: Record<DiscStyle, number>;
    members: IanTeamMemberSummary[];
  };
  offerContext?: {
    unlockedCount: number;
    totalCoreTests: number;
    missingDimensionNames: string[];
    activePackages: Array<{
      id: string;
      name: string;
      price: number;
      priceLabel?: string;
      contentSummary?: string;
      selectionRule?: string;
      includesBonusTests?: boolean;
      testIds: string[];
    }>;
    standaloneSuggestions: Array<{
      id: string;
      shortName: string;
      dimensionId: string;
      dimensionName: string;
      price: number;
    }>;
    companyOfferSummary?: {
      activePlanName?: string;
      totalRemainingCredits: number;
      activePlans: Array<{
        id: string;
        name: string;
        price: number;
        billingCycle: string;
        allowedTestCount?: number;
        monthlyPeopleLimit?: number | null;
        contentSummary?: string;
      }>;
    };
  };
}

/**
 * Contrato extensível para conectores futuros (calendário, notas, integrações externas)
 * sem alterar o núcleo de avaliações, testes ou relatórios do Assessment COMET.
 */
export interface IanExternalContextEnvelope {
  sourceId: string;
  label: string;
  summary: string;
  updatedAt: string;
}

export type IanExpression =
  | 'neutro'
  | 'acolhedor'
  | 'atencao'
  | 'reflexao'
  | 'explicacao'
  | 'firme'
  | 'desapontado'
  | 'feliz'
  | 'comemoracao'
  | 'preocupado';

export type IanMood =
  | 'calm'
  | 'warm'
  | 'analytical'
  | 'assertive'
  | 'celebratory';

export type IanMovement =
  | 'idle'
  | 'nod'
  | 'lean_in'
  | 'gesture_explain'
  | 'celebrate'
  | 'confront_hold';

export type IanCardType =
  | 'none'
  | 'explicativo'
  | 'escolha'
  | 'acao'
  | 'reconhecimento'
  | 'reflexao'
  | 'desenvolvimento';

export type IanInteractionState =
  | 'disponivel'
  | 'ouvindo'
  | 'pensando'
  | 'executando'
  | 'respondendo'
  | 'acolhendo'
  | 'confrontando'
  | 'concluindo';

export interface IanAvatarDirective {
  expression: IanExpression;
  mood: IanMood;
  movement: IanMovement;
  highlightMode?: boolean;
  cardType?: IanCardType;
  bubbleHeadline?: string;
}

export interface IanNavigationContext {
  area:
    | 'dashboard'
    | 'report_center'
    | 'disc'
    | 'origem'
    | 'mentalidade'
    | 'emocional'
    | 'temperamento'
    | 'bonus'
    | 'pdi'
    | 'report'
    | 'offers'
    | 'company_matrix'
    | 'company_collaborators'
    | 'company_interrelations'
    | 'company_leaders'
    | 'company_link'
    | 'admin';
  pageLabel?: string;
  testId?: string;
  phaseTitle?: string;
  offersTab?: 'packages' | 'individual';
  isRunningTest?: boolean;
  isViewingReport?: boolean;
  justCompletedTestId?: string;
  activeRecordId?: string;
  activeReportTitle?: string;
  activeReportSectionId?: string;
  activeReportSectionTitle?: string;
  openedFromReportCenter?: boolean;
}

export interface IanDashboardBridge {
  currentUser: AuthUser;
  companyId?: string;
  onViewReport?: (record: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
  onOpenPdi?: (record?: CompletedTestRecord) => void;
  onOpenArea?: (areaId: string) => void;
  onLaunchTest?: (testId: string) => void;
  onOpenMyResults?: () => void;
  onOpenReportCenter?: () => void;
  onOpenOffers?: (highlightTestId?: string) => void;
  onNavigateSection?: (sectionId: string) => void;
  onOpenCompanyTestsLinks?: () => void;
  externalContexts?: IanExternalContextEnvelope[];
  navigationContext?: IanNavigationContext;
}
