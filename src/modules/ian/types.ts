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
  | 'navigate_section'
  | 'create_squad'
  | 'create_invite_link'
  | 'update_pdi_status'
  | 'save_memory_note'
  | 'open_profile_360';

export interface IanSquadProposal {
  name: string;
  objective?: string;
  deadline?: string;
  leaderName?: string;
  leaderId?: string;
  memberNames?: string[];
  memberIds?: string[];
  targetArea?: string;
}

export interface IanInviteProposal {
  testId: string;
  department?: string;
  audience?: 'colaborador' | 'candidato';
  jobTitle?: string;
  label?: string;
}

export interface IanPdiProposal {
  actionId: string;
  status: 'pendente' | 'em_andamento' | 'concluido';
  targetDate?: string;
  title?: string;
}

export interface IanMemoryProposal {
  content: string;
  category?: 'objetivo' | 'preferencia' | 'contexto';
}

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
  squadProposal?: IanSquadProposal;
  inviteProposal?: IanInviteProposal;
  pdiProposal?: IanPdiProposal;
  memoryProposal?: IanMemoryProposal;
  memberName?: string;
  collaboratorKey?: string;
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
  unifiedPdiSummary?: {
    totalActions: number;
    doneCount: number;
    inProgressCount: number;
    pendingCount: number;
    items: Array<{
      id: string;
      source: string;
      title: string;
      action: string;
      status: 'pendente' | 'em_andamento' | 'concluido';
      targetDate?: string;
    }>;
  };
  integratedPdiSummary?: {
    cycleTitle: string;
    cycleGoal: string;
    durationDays: number;
    weeklyHours: string;
    doneCount: number;
    totalCount: number;
    executiveDiagnosis: string;
    feedingTestLabels: string[];
    actions: Array<{
      id: string;
      title: string;
      action: string;
      weeklyHabit: string;
      sourceLabels: string[];
      status: 'pendente' | 'em_andamento' | 'concluido';
      privacy: 'privado' | 'compartilhavel';
      targetDate?: string;
    }>;
  };
  retestDeltas?: Array<{
    testId: string;
    testName: string;
    previousDate: string;
    latestDate: string;
    summary: string;
  }>;
  teamSummary?: {
    companyId: string;
    companyName: string;
    departmentList?: string[];
    totalUniqueCollaborators: number;
    uniqueDiscCount: number;
    totalCompanyTests: number;
    styleCounts: Record<DiscStyle, number>;
    areaDistribution?: Array<{
      area: string;
      count: number;
      styles: Record<DiscStyle, number>;
    }>;
    savedSquads?: Array<{
      id: string;
      name: string;
      objective?: string;
      deadline?: string;
      leaderId?: string | null;
      leaderName?: string;
      memberNames: string[];
      memberCount: number;
      targetArea?: string | null;
    }>;
    candidatesSummary?: {
      totalCandidates: number;
      candidates: Array<{
        id: string;
        name: string;
        jobTitle?: string;
        primaryStyle?: DiscStyle;
        blendKey?: string | null;
        scores?: Scores;
        completedAt: string;
      }>;
    };
    activeInviteLinks?: Array<{
      id: string;
      label: string;
      department?: string;
      audience: 'colaborador' | 'candidato';
      jobTitle?: string;
      testIds: string[];
      usedCount: number;
      maxUses?: number | null;
    }>;
    pendingByArea?: Array<{
      area: string;
      totalDisc: number;
      missingLeadershipTest: number;
      missingLeadershipNames: string[];
    }>;
    truncatedMembers?: boolean;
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
    | 'company_candidates'
    | 'company_sync'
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
  onOpenProfile360?: () => void;
  externalContexts?: IanExternalContextEnvelope[];
  navigationContext?: IanNavigationContext;
}
