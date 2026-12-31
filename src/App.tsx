import {
  apiFetch,
  AUTH_UNAUTHORIZED_EVENT,
  bootstrapFromCloud,
  memoryStore,
  resetAllCloudStateOnLogout,
  setAuthMetaState,
  startRealtimePolling,
} from './modules/database/memoryCloudStore';
import React, { useEffect, useState } from 'react';
import {
  DiscCompletionStage,
  DiscConsistencyResult,
  DiscStyle,
  ForcedAnswer,
  ProfileBreakdown,
  QuestionSet,
  Scores,
} from './types/disc';
import { AuthUser, CompletedTestRecord, PendingInviteContext, UserRole } from './types/auth';
import { FONT, NAVY, SANS, T } from './data/discData';
import {
  computeFullBreakdown,
  computeNaturalOnlyResult,
  computeScores,
  drawQuestions,
  getBlend,
  getPrimary,
} from './utils/scoring';
import { Timer } from './components/Timer';
import { scrollPageToTop } from './utils/scrollTop';
import {
  clearAllResumeState,
  clearDiscDraft,
  loadActiveView,
  loadDiscDraft,
  readPersistedEnteredApp,
  saveActiveView,
  saveDiscDraft,
  savePersistedEnteredApp,
} from './utils/resumeState';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  QuestionnaireShell,
  getAssessmentConfig,
  useAssessmentTimer,
  loadCompletedBlocks,
  saveCompletedBlock,
  clearCompletedBlocks,
  buildQuestionStatuses,
  markVisitedRange,
} from './components/assessment';
import { Report } from './components/Report';
import { DiscForcedChoicePanel } from './components/disc/DiscForcedChoicePanel';
import { DiscNaturalFreeReport } from './components/disc/DiscNaturalFreeReport';
import { CometBrandLogo } from './components/CometBrandLogo';
import { REPORT_LAYOUT_STANDARD } from './config/reportLayoutConfig';
import { LoginView } from './modules/auth/LoginView';
import { InviteIntroView } from './modules/auth/InviteIntroView';
import { SaveLocalCopyPrompt } from './components/SaveLocalCopyPrompt';
import { PWAInstallButton } from './components/pwa/PWAInstallButton';
import { PWAInstallPopup } from './components/pwa/PWAInstallPopup';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { CloudAutoUpdateToast } from './components/CloudAutoUpdateToast';
import { SubmissionStatusToast } from './components/ui/SubmissionStatusToast';
import { ExitConfirmModal } from './components/ui/ExitConfirmModal';
import { initOfflineSubmissionQueue } from './modules/database/offlineSubmissionQueue';
import { exportHtmlReport } from './utils/exportHtmlReport';
import { LandingPage } from './modules/landing/LandingPage';
import { OffersScreen } from './modules/commerce/OffersScreen';
import { AdminDashboard } from './modules/admin/AdminDashboard';
import { CompanyDashboard } from './modules/company/CompanyDashboard';
import { PersonalDashboard } from './modules/personal/PersonalDashboard';
import { IanNavigationContext, IanWorkspace } from './modules/ian';
import {
  ReportCenterEntry,
  ReportCenterNavBar,
  ReportsCenterView,
} from './modules/reports-center';
import { getOfficialTestDisplayName } from './modules/tests/registry';
import TemperamentResultComponent from './modules/temperamentos/original/TemperamentResultComponent';
import { ScarfModule } from './modules/scarf';
import { TKIModule } from './modules/tki';
import { SEIModule } from './modules/sei';
import { LiderancaModule } from './modules/lideranca';
import { BigFiveModule } from './modules/bigfive';
import { YSQModule } from './modules/ysq';
import { ApegoModule } from './modules/apego';
import { TriadeModule } from './modules/triade';
import { MentalidadeModule } from './modules/mentalidade';
import { MindsetTopModule } from './modules/mindset_top';
import { SabotadoresModule } from './modules/sabotadores';
import { AncorasModule } from './modules/ancoras';
import { IEModule } from './modules/ie';
import { DERSModule } from './modules/ders';
import { PEAPModule } from './modules/peap';
import { PERMAModule } from './modules/perma';
import { TCIModule } from './modules/tci';
import { KTSModule } from './modules/kts';
import { ReacaoModule } from './modules/reacao';
import { EneagramaModule } from './modules/eneagrama';
import { OrigemDiscModule } from './modules/origem_disc';
import { RodaVidaCompetenciasModule } from './modules/roda_vida_competencias';
import { BonusReportView } from './modules/bonus';
import {
  STRENGTHS_ASSESSMENT_BLOCKS,
  computeStrengthsResult,
  StrengthsBlockAnswer,
  StrengthsResult,
  TalentId,
  DOMAINS_META,
  TALENTS_META,
} from './modules/strengths';
import {
  COMET_TEST_COMPLETED_EVENT,
  DEMO_USERS,
  getStoredCompanies,
  getStoredCurrentUser,
  getStoredTests,
  saveCompletedTest,
  setStoredCurrentUser,
} from './modules/auth/authStore';
import {
  getCompanyTestBalance,
  getInviteLinkByToken,
  normalizeTestId,
  redeemInviteOnRegistration,
  resolveCompanyCleanInvitePath,
} from './modules/auth/licensingStore';
import {
  exitDemoSession,
  isDemoSessionActive,
  validateAndActivateDemoToken,
} from './modules/auth/demoSessionStore';
import { getUserPaymentAccessStatus } from './modules/auth/paymentAccessStore';
import {
  startCometDatabaseAutoSync,
  triggerTenantSwitchSync,
} from './modules/database/cometDatabaseEngine';
import {
  ArrowRight,
  ShieldCheck,
  Building2,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  ArrowLeft,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  PlusCircle,
  MinusCircle,
  BookOpen,
} from 'lucide-react';

export default function App() {
  // Boot & Demo Token Validation (?demo=<token>)
  const [initialBoot] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const demoToken = params.get('demo');
      if (demoToken) {
        try {
          params.delete('demo');
          const qs = params.toString();
          window.history.replaceState(
            {},
            '',
            `${window.location.pathname}${qs ? `?${qs}` : ''}`
          );
        } catch {
          // ignore
        }
        const res = validateAndActivateDemoToken(demoToken);
        if (res.ok) {
          return {
            user: DEMO_USERS.pessoal,
            demoActive: true,
            demoNotice: null as string | null,
            showLanding: false,
            showLogin: false,
          };
        }
        return {
          user: getStoredCurrentUser(),
          demoActive: isDemoSessionActive(),
          demoNotice:
            res.reason || 'Link Demo expirado, inválido ou revogado pelo Administrador.',
          showLanding: false,
          showLogin: true,
        };
      }
    } catch {
      // ignore
    }

    let hasInvite = false;
    let enteredApp = false;
    let directLoginRole: UserRole | null = null;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
      const acessoParam = (searchParams.get('acesso') || '').trim().toLowerCase();

      if (acessoParam === 'admin') {
        directLoginRole = 'admin';
      } else if (acessoParam === 'empresa' || acessoParam === 'pj') {
        directLoginRole = 'empresa';
      } else if (
        acessoParam === 'login' ||
        acessoParam === 'entrar' ||
        acessoParam === 'pessoal' ||
        acessoParam === 'pf' ||
        cleanPath === '/entrar' ||
        cleanPath === '/login'
      ) {
        directLoginRole = 'pessoal';
      }

      hasInvite = Boolean(
        resolveCompanyCleanInvitePath(window.location.pathname) ||
          searchParams.get('convite') ||
          searchParams.get('empresa')
      );
      enteredApp =
        memoryStore.getItem('comet_entered_app') === '1' || readPersistedEnteredApp();
    } catch {
      // ignore
    }
    const activeDemo = isDemoSessionActive();
    const storedUser = getStoredCurrentUser() || (activeDemo ? DEMO_USERS.pessoal : null);
    const shouldOpenDirectLogin = Boolean(directLoginRole && !hasInvite && !activeDemo && !storedUser);
    return {
      user: storedUser,
      demoActive: activeDemo,
      demoNotice: null as string | null,
      showLanding: hasInvite || activeDemo || Boolean(directLoginRole) ? false : !enteredApp,
      showLogin: shouldOpenDirectLogin,
      directLoginRole,
    };
  });

  // Authentication & Role State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(initialBoot.user);
  const [isDemoActive, setIsDemoActive] = useState<boolean>(initialBoot.demoActive);
  const [adminSwitcherUnlocked, setAdminSwitcherUnlocked] = useState<boolean>(() => {
    try {
      return (
        initialBoot.user?.role === 'admin' ||
        memoryStore.getItem('comet_admin_switcher') === '1'
      );
    } catch {
      return initialBoot.user?.role === 'admin';
    }
  });
  const [demoNotice, setDemoNotice] = useState<string | null>(initialBoot.demoNotice);
  const [showLandingPage, setShowLandingPage] = useState<boolean>(initialBoot.showLanding);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(initialBoot.showLogin);
  const [sessionChecking, setSessionChecking] = useState<boolean>(
    () => !initialBoot.user && !initialBoot.demoActive && !initialBoot.showLanding && !initialBoot.showLogin
  );
  const [showOffersScreen, setShowOffersScreen] = useState<boolean>(false);
  const [autoLaunchTestId, setAutoLaunchTestId] = useState<string | null>(null);
  const [loginInitialRole, setLoginInitialRole] = useState<UserRole>(
    initialBoot.directLoginRole || 'pessoal'
  );
  const [directLoginRequested] = useState<boolean>(Boolean(initialBoot.directLoginRole));

  // Fullscreen State
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Theme State ('light' | 'dark')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = memoryStore.getItem('disc_theme');
      return stored === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      memoryStore.setItem('disc_theme', theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const handleThemeChange = () => {
      const isDark = document.documentElement.classList.contains('dark');
      setTheme(isDark ? 'dark' : 'light');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  // Motor de Banco de Dados Híbrido (Offline + Backup Local + Releitura automática 30s)
  useEffect(() => {
    return startCometDatabaseAutoSync();
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    try {
      memoryStore.setItem('disc_theme', nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      window.dispatchEvent(new CustomEvent('themechange'));
    } catch {
      // ignore
    }
  };

  // Invited Company & Pending Invite Context from URL (?empresa=...&teste=...&convite=... or /assessmentcomet-empresa-teste)
  const [invitedCompanyId, setInvitedCompanyId] = useState<string | null>(null);
  const [pendingInvite, setPendingInvite] = useState<PendingInviteContext | null>(null);
  const [activeInviteMeta, setActiveInviteMeta] = useState<PendingInviteContext | null>(null);
  const [inviteIntroAccepted, setInviteIntroAccepted] = useState<boolean>(false);
  const [inviteAuthMode, setInviteAuthMode] = useState<'signup' | 'login'>('signup');
  const [showSaveLocalCopyPrompt, setShowSaveLocalCopyPrompt] = useState<boolean>(false);
  const [isSavingLocalCopy, setIsSavingLocalCopy] = useState<boolean>(false);
  const [justUnlockedTestIds, setJustUnlockedTestIds] = useState<string[]>([]);
  const activeReportCaptureRef = React.useRef<HTMLDivElement>(null);

  // App Views: 'dashboard' | 'assessment' | 'report' | 'reports_center'
  const [view, setView] = useState<'dashboard' | 'assessment' | 'report' | 'reports_center'>('dashboard');
  const [exitConfirmMode, setExitConfirmMode] = useState<'app' | 'assessment' | null>(null);

  // Integrated Reports Center navigation state (cross-area Previous/Next + Summary restore)
  const [reportCenterPlaylist, setReportCenterPlaylist] = useState<ReportCenterEntry[]>([]);
  const [activeReportPlaylistIndex, setActiveReportPlaylistIndex] = useState<number>(-1);
  const [activeDiscRecordId, setActiveDiscRecordId] = useState<string | undefined>(undefined);

  // Active Report Data (either from completed test or viewing historical record)
  const [activeReportScores, setActiveReportScores] = useState<Scores | null>(null);
  const [activeReportBreakdown, setActiveReportBreakdown] = useState<ProfileBreakdown | undefined>(undefined);
  const [activeReportName, setActiveReportName] = useState<string>('');
  const [activeReportStrengths, setActiveReportStrengths] = useState<StrengthsResult | undefined>(undefined);
  const [activeReportConsistency, setActiveReportConsistency] = useState<DiscConsistencyResult | undefined>(undefined);
  const [activeReportInitialTab, setActiveReportInitialTab] = useState<'perfil' | 'pdi' | undefined>(undefined);
  const [activeReportOpenComplete, setActiveReportOpenComplete] = useState<boolean>(false);
  const [activeReportStage, setActiveReportStage] = useState<DiscCompletionStage>('complete');
  const [justCompletedDisc, setJustCompletedDisc] = useState<boolean>(false);

  // Assessment State
  const [questions, setQuestions] = useState<QuestionSet | null>(null);
  const [discLaunchMode, setDiscLaunchMode] = useState<'free_natural' | 'complete'>('complete');
  const [phase, setPhase] = useState<'forced' | 'adapted' | 'strengths' | 'agree'>('forced');
  const [timerOn, setTimerOn] = useState(false);

  const [forcedIdx, setForcedIdx] = useState(0);
  const [adaptedIdx, setAdaptedIdx] = useState(0);
  const [strengthsBlocks] = useState(STRENGTHS_ASSESSMENT_BLOCKS);
  const strengthsItems = React.useMemo(
    () =>
      strengthsBlocks.flatMap((block, blockIdx) =>
        block.statements.map((stmt, stmtIdx) => ({
          blockId: block.id,
          blockTitle: block.title,
          blockIdx,
          stmt,
          stmtIdx,
        }))
      ),
    [strengthsBlocks]
  );
  const [strengthsItemIdx, setStrengthsItemIdx] = useState(0);
  const [agreeIdx, setAgreeIdx] = useState(0);
  const [visitedGlobalIndices, setVisitedGlobalIndices] = useState<Set<number>>(() => new Set([0]));
  const [discValidationNotice, setDiscValidationNotice] = useState<string | null>(null);

  const [forcedAns, setForcedAns] = useState<Record<string, ForcedAnswer>>({});
  const [adaptedAns, setAdaptedAns] = useState<Record<string, ForcedAnswer>>({});
  const [strengthsAns, setStrengthsAns] = useState<Record<string, StrengthsBlockAnswer>>({});
  const [situAns, setSituAns] = useState<Record<string, DiscStyle | null>>({});
  const [agreeAns, setAgreeAns] = useState<Record<string, number | null>>({});

  const [participantName, setParticipantName] = useState('');
  const [participantEmail, setParticipantEmail] = useState('');
  const [animIn, setAnimIn] = useState(true);

  // Temporary selection states for current question
  const [tempMost, setTempMost] = useState<DiscStyle | null>(null);
  const [tempLeast, setTempLeast] = useState<DiscStyle | null>(null);
  const [tempMi, setTempMi] = useState<number | null>(null);
  const [tempLi, setTempLi] = useState<number | null>(null);

  const [discIntroDone, setDiscIntroDone] = useState<boolean>(false);
  const [discStatusModal, setDiscStatusModal] = useState<AssessmentBlockStatus>(null);
  const [discTooFastInfo, setDiscTooFastInfo] = useState<{ elapsed: number; minReq: number }>({ elapsed: 0, minReq: 0 });
  const [discSavedBlockLabels, setDiscSavedBlockLabels] = useState<string[]>([]);
  const [discSessionMinSeconds, setDiscSessionMinSeconds] = useState<number>(
    getAssessmentConfig('disc').minElapsedSeconds
  );
  const [discSessionMaxSeconds, setDiscSessionMaxSeconds] = useState<number>(
    getAssessmentConfig('disc').maxSeconds
  );

  const discConfig = getAssessmentConfig('disc');
  const natCount = questions?.forced?.length || 24;
  const adpCount = questions?.adaptedForced?.length || 24;
  const bothForcedCount = natCount + adpCount;

  const handleDiscTimeout = () => {
    // Keep already-completed blocks saved; reset current uncompleted block
    setTempMost(null);
    setTempLeast(null);
    setTempMi(null);
    setTempLi(null);
    setDiscValidationNotice(null);
    if (phase === 'forced') {
      setForcedIdx(0);
      setForcedAns({});
      setVisitedGlobalIndices(new Set([0]));
    } else if (phase === 'adapted') {
      setAdaptedIdx(0);
      setAdaptedAns({});
      setVisitedGlobalIndices(new Set([natCount]));
    } else if (phase === 'strengths') {
      setStrengthsItemIdx(0);
      setStrengthsAns({});
      setSituAns({});
      setVisitedGlobalIndices(new Set([bothForcedCount]));
    } else {
      setAgreeIdx(0);
      setAgreeAns({});
      setVisitedGlobalIndices(new Set([bothForcedCount + strengthsItems.length]));
    }
    setTimerOn(false);
    setDiscStatusModal('expired');
  };

  const {
    secondsLeft: discSecondsLeft,
    validateCompletionTime: validateDiscTime,
    resetTimer: resetDiscTimer,
  } = useAssessmentTimer({
    maxSeconds: discSessionMaxSeconds,
    minElapsedSeconds: discSessionMinSeconds,
    active: view === 'assessment' && discIntroDone && timerOn && !discStatusModal,
    onExpire: handleDiscTimeout,
  });

  const discKeyHandlerRef = React.useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    if (view !== 'assessment' || !discIntroDone || discStatusModal || !questions) return;
    const listener = (e: KeyboardEvent) => discKeyHandlerRef.current(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [view, discIntroDone, discStatusModal, questions]);

  const [activeTemperamentRecord, setActiveTemperamentRecord] = useState<CompletedTestRecord | null>(null);
  const [activeScarfRecord, setActiveScarfRecord] = useState<CompletedTestRecord | null>(null);
  const [activeTKIRecord, setActiveTKIRecord] = useState<CompletedTestRecord | null>(null);
  const [activeSEIRecord, setActiveSEIRecord] = useState<CompletedTestRecord | null>(null);
  const [activeLiderancaRecord, setActiveLiderancaRecord] = useState<CompletedTestRecord | null>(null);
  const [activeBigFiveRecord, setActiveBigFiveRecord] = useState<CompletedTestRecord | null>(null);
  const [activeYSQRecord, setActiveYSQRecord] = useState<CompletedTestRecord | null>(null);
  const [activeApegoRecord, setActiveApegoRecord] = useState<CompletedTestRecord | null>(null);
  const [activeTriadeRecord, setActiveTriadeRecord] = useState<CompletedTestRecord | null>(null);
  const [activeMentalidadeRecord, setActiveMentalidadeRecord] = useState<CompletedTestRecord | null>(null);
  const [activeMindsetTopRecord, setActiveMindsetTopRecord] = useState<CompletedTestRecord | null>(null);
  const [activeSabotadoresRecord, setActiveSabotadoresRecord] = useState<CompletedTestRecord | null>(null);
  const [activeAncorasRecord, setActiveAncorasRecord] = useState<CompletedTestRecord | null>(null);
  const [activeIERecord, setActiveIERecord] = useState<CompletedTestRecord | null>(null);
  const [activeDERSRecord, setActiveDERSRecord] = useState<CompletedTestRecord | null>(null);
  const [activePEAPRecord, setActivePEAPRecord] = useState<CompletedTestRecord | null>(null);
  const [activePERMARecord, setActivePERMARecord] = useState<CompletedTestRecord | null>(null);
  const [activeTCIRecord, setActiveTCIRecord] = useState<CompletedTestRecord | null>(null);
  const [activeKTSRecord, setActiveKTSRecord] = useState<CompletedTestRecord | null>(null);
  const [activeReacaoRecord, setActiveReacaoRecord] = useState<CompletedTestRecord | null>(null);
  const [activeEneagramaRecord, setActiveEneagramaRecord] = useState<CompletedTestRecord | null>(null);
  const [activeOrigemDiscRecord, setActiveOrigemDiscRecord] = useState<CompletedTestRecord | null>(null);
  const [activeRodaVidaCompetenciasRecord, setActiveRodaVidaCompetenciasRecord] = useState<CompletedTestRecord | null>(null);
  const [activeBonusRecord, setActiveBonusRecord] = useState<CompletedTestRecord | null>(null);

  const resolveInviteFromLocation = (pathname: string, searchStr: string): PendingInviteContext | null => {
    try {
      const cleanMatch = resolveCompanyCleanInvitePath(pathname);
      if (cleanMatch) {
        const quotaExhausted = cleanMatch.testIds.some(
          (tid) => getCompanyTestBalance(cleanMatch.companyId, tid).remaining <= 0
        );
        const expiredOrInactive = cleanMatch.link
          ? !cleanMatch.link.active ||
            (cleanMatch.link.maxUses !== null &&
              cleanMatch.link.usedCount >= cleanMatch.link.maxUses)
          : false;
        return {
          token: cleanMatch.link?.token,
          type: 'company',
          testIds: cleanMatch.testIds,
          companyId: cleanMatch.companyId,
          companyName: cleanMatch.companyName,
          label: cleanMatch.link?.label,
          expiredOrInactive,
          quotaExhausted,
          audience: cleanMatch.link?.audience === 'candidato' ? 'candidato' : 'colaborador',
          jobTitle: cleanMatch.link?.jobTitle,
          department: cleanMatch.link?.department,
          requirePhoto: Boolean(cleanMatch.link?.requirePhoto),
        };
      }

      const params = new URLSearchParams(searchStr);
      const tokenParam = params.get('convite');
      const empresaParam = params.get('empresa');
      const testeParam = params.get('teste');

      if (!tokenParam && !empresaParam) return null;

      const allCompanies = getStoredCompanies();
      const link = tokenParam ? getInviteLinkByToken(tokenParam) : undefined;

      if (link) {
        const comp = link.companyId
          ? allCompanies.find((c) => c.id === link.companyId || c.accessCode === link.companyId)
          : undefined;
        const testIds = link.testIds.length > 0
          ? link.testIds.map(normalizeTestId)
          : [normalizeTestId(testeParam || 'disc')];
        const isDirectAdmin = link.type === 'admin_free';
        const expiredOrInactive =
          !link.active ||
          (!isDirectAdmin && link.maxUses !== null && link.usedCount >= link.maxUses);
        const quotaExhausted =
          !isDirectAdmin && link.type === 'company' && link.companyId
            ? testIds.some((tid) => getCompanyTestBalance(link.companyId!, tid).remaining <= 0)
            : false;

        return {
          token: link.token,
          type: link.type,
          testIds,
          companyId: link.companyId,
          companyName: link.companyName || comp?.name,
          label: link.label,
          expiredOrInactive,
          quotaExhausted,
          paymentMode:
            link.paymentMode === 'paid' || Number(link.amountPaid || 0) > 0
              ? 'paid'
              : 'free',
          amountPaid:
            Number(link.amountPaid || 0) > 0 ? Number(link.amountPaid) : undefined,
          recipientName: link.recipientName,
          paymentNotes: link.paymentNotes,
          audience: link.audience === 'candidato' ? 'candidato' : 'colaborador',
          jobTitle: link.jobTitle,
          department: link.department,
          requirePhoto: Boolean(link.requirePhoto),
        };
      }

      if (empresaParam) {
        const comp = allCompanies.find((c) => c.id === empresaParam || c.accessCode === empresaParam);
        const testId = normalizeTestId(testeParam || 'disc');
        const resolvedCompId = comp?.id || empresaParam;
        const balance = getCompanyTestBalance(resolvedCompId, testId);

        return {
          token: tokenParam || undefined,
          type: 'company',
          testIds: [testId],
          companyId: resolvedCompId,
          companyName: comp?.name || empresaParam,
          quotaExhausted: balance.remaining <= 0,
        };
      }

      if (tokenParam) {
        // Não encontrado na memória desta aba (ex.: nova aba ou outro dispositivo):
        // retorna null para forçar consulta autoritativa no banco via /api/invites/lookup.
        return null;
      }

      return null;
    } catch {
      return null;
    }
  };

  const openCompletedInviteRecord = (rec: CompletedTestRecord, inviteCtx?: PendingInviteContext | null) => {
    if (inviteCtx) setActiveInviteMeta(inviteCtx);
    setPendingInvite(null);
    setInviteIntroAccepted(true);
    setShowLoginModal(false);
    setShowLandingPage(false);
    setShowOffersScreen(false);
    setShowSaveLocalCopyPrompt(true);
    handleViewHistoricalReport(rec, { openComplete: false });
  };

  const tryOpenExistingInviteResult = async (inviteCtx: PendingInviteContext): Promise<boolean> => {
    try {
      const firstTid = inviteCtx.testIds[0] ? normalizeTestId(inviteCtx.testIds[0]) : 'disc';
      const qs = new URLSearchParams();
      if (inviteCtx.companyId) qs.set('companyId', inviteCtx.companyId);
      if (firstTid) qs.set('testType', firstTid);
      if (inviteCtx.token) qs.set('token', inviteCtx.token);
      const res = await apiFetch(`/api/invites/my-result?${qs.toString()}`, { method: 'GET' });
      if (!res.ok) return false;
      const data = await res.json();
      if (data?.found && data?.record) {
        openCompletedInviteRecord(data.record as CompletedTestRecord, inviteCtx);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const fetchServerInviteMetadata = async (
    pathname: string,
    searchStr: string
  ): Promise<PendingInviteContext | null> => {
    const params = new URLSearchParams(searchStr);
    const tokenParam = params.get('convite');
    const empresaParam = params.get('empresa');
    const testeParam = params.get('teste');
    const isCleanPath = pathname.toLowerCase().includes('assessmentcomet-');
    if (!tokenParam && !empresaParam && !isCleanPath) return null;

    try {
      const qs = new URLSearchParams();
      if (tokenParam) qs.set('token', tokenParam);
      if (empresaParam) qs.set('companyId', empresaParam);
      if (testeParam) qs.set('testId', testeParam);
      if (isCleanPath) qs.set('pathname', pathname);
      const res = await apiFetch(`/api/invites/lookup?${qs.toString()}`, { method: 'GET' });
      if (!res.ok) return null;
      const data = await res.json();
      const info = data?.invite;
      if (!info) return null;
      return {
        token: info.token || undefined,
        type: info.type === 'company' ? 'company' : 'admin_free',
        testIds:
          Array.isArray(info.testIds) && info.testIds.length > 0
            ? info.testIds.map((t: string) => normalizeTestId(t))
            : [normalizeTestId(testeParam || 'disc')],
        companyId: info.companyId || undefined,
        companyName: info.companyName || undefined,
        label: info.label || undefined,
        expiredOrInactive: Boolean(info.expiredOrInactive),
        quotaExhausted: false,
        paymentMode:
          info.paymentMode === 'paid' || Number(info.amountPaid || 0) > 0
            ? 'paid'
            : 'free',
        amountPaid:
          Number(info.amountPaid || 0) > 0 ? Number(info.amountPaid) : undefined,
        recipientName: info.recipientName || undefined,
        paymentNotes: info.paymentNotes || undefined,
        audience: info.audience === 'candidato' ? 'candidato' : 'colaborador',
        jobTitle: info.jobTitle || undefined,
        department: info.department || undefined,
        requirePhoto: Boolean(info.requirePhoto),
      };
    } catch {
      return null;
    }
  };

  // Detect URL invite parameters or clean /assessmentcomet-empresa-teste path on load
  useEffect(() => {
    let active = true;
    const localResolved = resolveInviteFromLocation(window.location.pathname, window.location.search);

    const bootstrapInviteAndSession = async () => {
      let resolvedInvite = localResolved;
      if (!resolvedInvite || resolvedInvite.expiredOrInactive) {
        const serverInvite = await fetchServerInviteMetadata(
          window.location.pathname,
          window.location.search
        );
        if (serverInvite) {
          resolvedInvite = serverInvite;
        }
      }
      if (!active) return;

      // Valida links de acesso direto (?acesso=login|empresa|admin) no banco de dados
      if (!resolvedInvite && initialBoot.directLoginRole) {
        try {
          const sp = new URLSearchParams(window.location.search);
          const acessoKey = (sp.get('acesso') || '').trim().toLowerCase() ||
            (initialBoot.directLoginRole === 'admin'
              ? 'admin'
              : initialBoot.directLoginRole === 'empresa'
              ? 'empresa'
              : 'login');
          const dRes = await apiFetch(
            `/api/auth/direct-links/lookup?acesso=${encodeURIComponent(acessoKey)}`,
            { method: 'GET' }
          );
          if (dRes.ok && active) {
            const dData = await dRes.json().catch(() => null);
            if (dData?.link && dData.link.active === false) {
              setDemoNotice(
                'Este link de acesso direto está temporariamente pausado pelo administrador.'
              );
            }
          }
        } catch {
          // ignore
        }
      }

      if (resolvedInvite) {
        if (resolvedInvite.companyId) {
          setInvitedCompanyId(resolvedInvite.companyId);
        }
        setActiveInviteMeta(resolvedInvite);
        setPendingInvite(resolvedInvite);
        setInviteIntroAccepted(false);
        setShowLoginModal(false);
      }

      if (!isDemoSessionActive()) {
        try {
          const res = await apiFetch('/api/auth/session', { method: 'GET' });
          if (!res.ok || !active) return;
          const data = await res.json();
          if (!active) return;
          setAuthMetaState({
            authenticated: Boolean(data.authenticated),
            needsInitialAdminSetup: Boolean(data.needsInitialAdminSetup),
            storageBackend: data.storageBackend,
          });
          if (data.authenticated && data.user) {
            await bootstrapFromCloud();
            startRealtimePolling();
            const restored: AuthUser = {
              id: data.user.id,
              name: data.user.name,
              email: data.user.email,
              role: data.user.role,
              companyId: data.user.companyId,
              companyName: data.user.companyName,
              profissao: data.user.profissao,
              whatsapp: data.user.whatsapp,
              birthDate: data.user.birthDate,
            };
            setCurrentUser(restored);
            setStoredCurrentUser(restored);
            savePersistedEnteredApp(true);

            // Restaura teste DISC ou tela onde o usuário estava antes de sair do app/PWA
            if (!resolvedInvite) {
              const savedDraft = loadDiscDraft(restored.id);
              const savedView = loadActiveView(restored.id);
              if (savedDraft && savedView === 'assessment') {
                setQuestions(savedDraft.questions || drawQuestions());
                setDiscLaunchMode(savedDraft.discLaunchMode || 'complete');
                setPhase(savedDraft.phase);
                setForcedIdx(savedDraft.forcedIdx || 0);
                setAdaptedIdx(savedDraft.adaptedIdx || 0);
                setStrengthsItemIdx(savedDraft.strengthsItemIdx || 0);
                setAgreeIdx(savedDraft.agreeIdx || 0);
                setVisitedGlobalIndices(new Set(savedDraft.visitedGlobalIndices || [0]));
                setForcedAns(savedDraft.forcedAns || {});
                setAdaptedAns(savedDraft.adaptedAns || {});
                setStrengthsAns(savedDraft.strengthsAns || {});
                setSituAns(savedDraft.situAns || {});
                setAgreeAns(savedDraft.agreeAns || {});
                setParticipantName(savedDraft.participantName || restored.name || '');
                setParticipantEmail(savedDraft.participantEmail || restored.email || '');
                setDiscIntroDone(Boolean(savedDraft.discIntroDone));
                setDiscSessionMaxSeconds(
                  savedDraft.discSessionMaxSeconds || getAssessmentConfig('disc').maxSeconds
                );
                setDiscSessionMinSeconds(
                  savedDraft.discSessionMinSeconds || getAssessmentConfig('disc').minElapsedSeconds
                );
                setTimerOn(Boolean(savedDraft.discIntroDone));
                setView('assessment');
              } else if (savedView === 'reports_center') {
                setView('reports_center');
              }
            }

            // Se abriu o link de teste da empresa já autenticado e já respondeu:
            // reabre diretamente o relatório e pergunta se quer salvar cópia local!
            if (resolvedInvite) {
              const opened = await tryOpenExistingInviteResult(resolvedInvite);
              if (opened || !active) return;
            }

            if (!resolvedInvite) {
              setShowLandingPage(false);
              setShowLoginModal(false);
            }
          }
        } catch {
          // ignore
        } finally {
          if (active) setSessionChecking(false);
        }
      } else {
        if (active) setSessionChecking(false);
      }
    };

    const handleUnauthorized = () => {
      if (!active || isDemoSessionActive()) return;
      resetAllCloudStateOnLogout();
      setCurrentUser(null);
      setStoredCurrentUser(null);
      setShowOffersScreen(false);
      setShowLoginModal(true);
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    void bootstrapInviteAndSession();

    return () => {
      active = false;
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  // Fila temporária resiliente para reenvio automático de testes pendentes (v7.0)
  useEffect(() => {
    const cleanup = initOfflineSubmissionQueue();
    return cleanup;
  }, []);

  // Persiste a tela atual e o rascunho do DISC para retomar se o celular/PWA recarregar (ex.: atender ligação)
  useEffect(() => {
    if (!currentUser) return;
    if (view === 'dashboard' || view === 'assessment' || view === 'reports_center') {
      saveActiveView(currentUser.id, view);
    }
  }, [currentUser, view]);

  useEffect(() => {
    if (!currentUser || view !== 'assessment') return;
    saveDiscDraft(currentUser.id, {
      discLaunchMode,
      phase,
      questions,
      forcedIdx,
      adaptedIdx,
      strengthsItemIdx,
      agreeIdx,
      visitedGlobalIndices: Array.from(visitedGlobalIndices),
      forcedAns,
      adaptedAns,
      strengthsAns,
      situAns,
      agreeAns,
      participantName,
      participantEmail,
      discIntroDone,
      discSessionMaxSeconds,
      discSessionMinSeconds,
      savedAt: Date.now(),
    });
  }, [
    currentUser,
    view,
    discLaunchMode,
    phase,
    questions,
    forcedIdx,
    adaptedIdx,
    strengthsItemIdx,
    agreeIdx,
    visitedGlobalIndices,
    forcedAns,
    adaptedAns,
    strengthsAns,
    situAns,
    agreeAns,
    participantName,
    participantEmail,
    discIntroDone,
    discSessionMaxSeconds,
    discSessionMinSeconds,
  ]);

  // Quando qualquer outro teste (fora do DISC) concluir dentro de um link corporativo,
  // abre o relatório imediatamente e solicita salvar cópia local.
  useEffect(() => {
    const onTestCompleted = (evt: Event) => {
      if (!activeInviteMeta) return;
      const customEvt = evt as CustomEvent<{ test?: CompletedTestRecord }>;
      const rec = customEvt.detail?.test;
      if (!rec) return;
      setShowSaveLocalCopyPrompt(true);
      if (rec.testType !== 'disc') {
        handleViewHistoricalReport(rec, { openComplete: false });
      }
    };
    window.addEventListener(COMET_TEST_COMPLETED_EVENT, onTestCompleted);
    return () => window.removeEventListener(COMET_TEST_COMPLETED_EVENT, onTestCompleted);
  }, [activeInviteMeta]);

  // Listen to fullscreen changes to update icon state and reset scroll top
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      scrollPageToTop();
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Ensure initial dashboard or view switches always show the top of the page
  useEffect(() => {
    scrollPageToTop();
  }, [
    view,
    activeTemperamentRecord,
    activeScarfRecord,
    activeTKIRecord,
    activeSEIRecord,
    activeLiderancaRecord,
    activeBigFiveRecord,
    activeYSQRecord,
    activeApegoRecord,
    activeTriadeRecord,
    activeMentalidadeRecord,
    activeMindsetTopRecord,
    activeSabotadoresRecord,
    activeAncorasRecord,
    activeIERecord,
    activeDERSRecord,
    activePEAPRecord,
    activePERMARecord,
    activeTCIRecord,
    activeKTSRecord,
    activeReacaoRecord,
    activeEneagramaRecord,
    activeBonusRecord,
  ]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch {
      // Fallback toggling state in case of restricted iframe permissions
      setIsFullscreen((prev) => !prev);
    } finally {
      scrollPageToTop();
    }
  };

  const companies = getStoredCompanies();
  const invitedCompany = invitedCompanyId
    ? companies.find((c) => c.id === invitedCompanyId || c.accessCode === invitedCompanyId)
    : null;

  const handleLogin = (user: AuthUser) => {
    const activeInvite = pendingInvite;
    let inviteUnlockedIds: string[] = [];

    if (activeInvite) {
      setActiveInviteMeta(activeInvite);
      if (activeInvite.companyId) {
        setInvitedCompanyId(activeInvite.companyId);
      }

      // Só consome créditos / registra resgate quando não é login de quem já respondeu
      if (inviteAuthMode === 'signup') {
        const result = redeemInviteOnRegistration({
          user,
          token: activeInvite.token,
          testIds: activeInvite.testIds,
          companyId: activeInvite.companyId,
        });

        if (result.ok) {
          inviteUnlockedIds = result.unlockedTestIds;
          setJustUnlockedTestIds(result.unlockedTestIds);
        } else {
          // Mesmo que a lista local de créditos não esteja hidratada no navegador do colaborador,
          // mantém os testes do convite liberados e valida no servidor.
          inviteUnlockedIds = activeInvite.testIds.map(normalizeTestId);
          setJustUnlockedTestIds(inviteUnlockedIds);
        }
      } else {
        inviteUnlockedIds = activeInvite.testIds.map(normalizeTestId);
      }

      setPendingInvite(null);
      setInviteIntroAccepted(true);
    }

    const adminActive = user.role === 'admin';
    try {
      memoryStore.setItem('comet_entered_app', '1');
      savePersistedEnteredApp(true);
      if (adminActive) {
        memoryStore.setItem('comet_admin_switcher', '1');
      } else {
        memoryStore.removeItem('comet_admin_switcher');
      }
    } catch {
      // ignore
    }

    setAdminSwitcherUnlocked(adminActive);
    setIsDemoActive(isDemoSessionActive());
    setDemoNotice(null);
    setCurrentUser(user);
    setStoredCurrentUser(user);
    if (!isDemoSessionActive()) {
      void triggerTenantSwitchSync();
    }
    setShowLandingPage(false);
    setShowLoginModal(false);

    if (activeInvite) {
      setShowOffersScreen(false);
      // Se já estiver em modo login ("Já respondi"), aguarda verificação de relatório existente antes de iniciar novo teste
      if (inviteAuthMode === 'login') {
        void tryOpenExistingInviteResult(activeInvite).then((opened) => {
          if (!opened) {
            const firstTid = inviteUnlockedIds[0]
              ? normalizeTestId(inviteUnlockedIds[0])
              : activeInvite.testIds[0]
              ? normalizeTestId(activeInvite.testIds[0])
              : null;
            if (firstTid === 'disc') {
              startAssessment(activeInvite.companyId, user);
            } else {
              setView('dashboard');
              if (firstTid) setAutoLaunchTestId(firstTid);
            }
          }
        });
        scrollPageToTop();
        return;
      }

      const firstTid = inviteUnlockedIds[0]
        ? normalizeTestId(inviteUnlockedIds[0])
        : activeInvite.testIds[0]
        ? normalizeTestId(activeInvite.testIds[0])
        : null;

      if (firstTid === 'disc') {
        startAssessment(activeInvite.companyId, user);
      } else {
        setView('dashboard');
        if (firstTid) {
          setAutoLaunchTestId(firstTid);
        }
      }
      scrollPageToTop();
      return;
    }

    const hasWebAccess = getUserPaymentAccessStatus(user).hasWebTestAccess;
    setView('dashboard');
    if ((user.role === 'pessoal' || user.role === 'empresa') && !isDemoSessionActive() && hasWebAccess) {
      setShowOffersScreen(true);
    } else {
      setShowOffersScreen(false);
    }
    scrollPageToTop();
  };

  const handleSimulateInviteUrl = (inviteUrl: string) => {
    try {
      const parsed = new URL(inviteUrl, window.location.origin);
      const demoParam = parsed.searchParams.get('demo');
      if (demoParam) {
        const res = validateAndActivateDemoToken(demoParam);
        if (res.ok) {
          setIsDemoActive(true);
          setAdminSwitcherUnlocked(false);
          setDemoNotice(null);
          setCurrentUser(DEMO_USERS.pessoal);
          setStoredCurrentUser(DEMO_USERS.pessoal);
          setShowLandingPage(false);
          setShowLoginModal(false);
          setShowOffersScreen(false);
          setPendingInvite(null);
          setView('dashboard');
          scrollPageToTop();
        } else {
          setDemoNotice(res.reason || 'Link Demo expirado ou inválido.');
        }
        return;
      }

      const resolved = resolveInviteFromLocation(parsed.pathname, parsed.search);
      if (resolved) {
        if (resolved.companyId) {
          setInvitedCompanyId(resolved.companyId);
        }
        try {
          window.history.replaceState({}, '', `${parsed.pathname}${parsed.search}`);
        } catch {
          // ignore
        }
        setShowOffersScreen(false);
        setActiveInviteMeta(resolved);
        setPendingInvite(resolved);
        setInviteIntroAccepted(false);
        setInviteAuthMode('signup');
        setShowLoginModal(false);
        scrollPageToTop();
      }
    } catch {
      // ignore
    }
  };

  const handleSwitchRole = (role: UserRole) => {
    // Alternância rápida permitida apenas no modo Demonstração e sem acesso ao módulo Admin.
    if (!isDemoActive || role === 'admin') return;
    const demo = DEMO_USERS[role];
    setCurrentUser(demo);
    setStoredCurrentUser(demo);
    if (!isDemoSessionActive()) {
      void triggerTenantSwitchSync();
    }
    setPendingInvite(null);
    setJustUnlockedTestIds([]);
    setShowOffersScreen(false);
    clearAllActiveHistoricalRecords();
    setReportCenterPlaylist([]);
    setActiveReportPlaylistIndex(-1);
    setActiveDiscRecordId(undefined);
    setView('dashboard');
    scrollPageToTop();
  };

  const handleExitDemo = () => {
    const exitingUserId = currentUser?.id;
    exitDemoSession();
    clearAllResumeState(exitingUserId);
    try {
      memoryStore.removeItem('comet_admin_switcher');
    } catch {
      // ignore
    }
    setAdminSwitcherUnlocked(false);
    setIsDemoActive(false);
    setCurrentUser(null);
    setStoredCurrentUser(null);
    setShowOffersScreen(false);
    setPendingInvite(null);
    setJustUnlockedTestIds([]);
    setDemoNotice(null);
    clearAllActiveHistoricalRecords();
    setReportCenterPlaylist([]);
    setActiveReportPlaylistIndex(-1);
    setActiveDiscRecordId(undefined);
    setView('dashboard');
    setShowLandingPage(true);
    scrollPageToTop();
  };

  const handleLogout = () => {
    if (isDemoActive) {
      handleExitDemo();
      return;
    }
    const exitingUserId = currentUser?.id;
    clearAllResumeState(exitingUserId);
    void apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    resetAllCloudStateOnLogout();
    setAdminSwitcherUnlocked(false);
    setLoginInitialRole(currentUser?.role || 'pessoal');
    setCurrentUser(null);
    setStoredCurrentUser(null);
    setShowOffersScreen(false);
    clearAllActiveHistoricalRecords();
    setReportCenterPlaylist([]);
    setActiveReportPlaylistIndex(-1);
    setActiveDiscRecordId(undefined);
    setShowLoginModal(true);
  };

  const slide = (fn: () => void) => {
    setAnimIn(false);
    setTimeout(() => {
      fn();
      setAnimIn(true);
    }, 180);
  };

  const anim = {
    opacity: animIn ? 1 : 0,
    transform: animIn ? 'translateY(0)' : 'translateY(8px)',
    transition: 'opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  const canUserAccessFullDisc = (user?: AuthUser | null): boolean => {
    if (!user) return false;
    if (user.role === 'admin' || isDemoSessionActive() || Boolean(activeInviteMeta)) {
      return true;
    }
    return getUserPaymentAccessStatus(user).hasWebTestAccess;
  };

  const findSavedNaturalRecord = (user?: AuthUser | null): CompletedTestRecord | null => {
    if (!user) return null;
    const all = getStoredTests();
    const matches = all.filter(
      (r) =>
        (r.testType === 'disc' || !r.testType) &&
        r.discCompletionStage === 'natural_only' &&
        r.discNaturalAnswers &&
        Object.keys(r.discNaturalAnswers).length >= 24 &&
        r.discNaturalQuestions &&
        r.discNaturalQuestions.length >= 24 &&
        ((r.participantId && r.participantId === user.id) ||
          (r.participantEmail &&
            user.email &&
            r.participantEmail.toLowerCase() === user.email.toLowerCase()))
    );
    if (matches.length === 0) return null;
    matches.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
    return matches[0];
  };

  // Start Assessment Flow (Freemium Progressivo: Etapa 1A Natural Grátis -> Completo sem retrabalho)
  const startAssessment = (
    overrideCompanyId?: string,
    overrideUser?: AuthUser,
    options?: { mode?: 'free_natural' | 'complete'; restartNatural?: boolean }
  ) => {
    const activeUser = overrideUser || currentUser;
    const hasFullAccess = canUserAccessFullDisc(activeUser);
    const launchMode: 'free_natural' | 'complete' =
      options?.mode === 'free_natural'
        ? 'free_natural'
        : hasFullAccess
        ? 'complete'
        : 'free_natural';

    setDiscLaunchMode(launchMode);

    if (launchMode === 'free_natural') {
      const freshQ = drawQuestions();
      setQuestions(freshQ);
      setForcedAns({});
      setAdaptedAns({});
      setStrengthsAns({});
      setSituAns({});
      setAgreeAns({});
      setDiscSavedBlockLabels([]);
      setPhase('forced');
      setForcedIdx(0);
      setAdaptedIdx(0);
      setStrengthsItemIdx(0);
      setAgreeIdx(0);
      setVisitedGlobalIndices(new Set([0]));
      setDiscValidationNotice(null);
      setTempMost(null);
      setTempLeast(null);
      setTempMi(null);
      setTempLi(null);
      // 24 grupos Natural = 8 min base (+30% max = 624s · 40% min = 192s)
      setDiscSessionMaxSeconds(624);
      setDiscSessionMinSeconds(192);
      setParticipantName(activeUser?.name || '');
      setDiscStatusModal(null);
      setDiscIntroDone(false);
      setTimerOn(false);
      setView('assessment');
      return;
    }

    // Modo Completo (aproveita Natural já respondido sem repetir!)
    const saved = loadCompletedBlocks<{
      questions: QuestionSet;
      forcedAns: Record<string, ForcedAnswer>;
      adaptedAns: Record<string, ForcedAnswer>;
      strengthsAns: Record<string, StrengthsBlockAnswer>;
      situAns: Record<string, DiscStyle | null>;
    }>(activeUser?.id, 'disc');

    const savedHasValidV2Bank = Boolean(
      saved.questions?.forced?.length === 24 &&
        saved.questions?.adaptedForced?.length === 24
    );
    const savedNaturalRec = !options?.restartNatural ? findSavedNaturalRecord(activeUser) : null;

    const hasForcedFromBlock = Boolean(
      !options?.restartNatural &&
        savedHasValidV2Bank &&
        saved.forcedAns &&
        Object.keys(saved.forcedAns).length >= 24
    );
    const hasForced = hasForcedFromBlock || Boolean(savedNaturalRec);

    const hasAdapted = Boolean(
      hasForcedFromBlock &&
        saved.adaptedAns &&
        Object.keys(saved.adaptedAns).length >= 24
    );
    const hasStrengths = Boolean(
      hasAdapted &&
        saved.strengthsAns &&
        Object.keys(saved.strengthsAns).length >= strengthsBlocks.length
    );

    const freshQ = drawQuestions();
    const q: QuestionSet = hasForcedFromBlock && saved.questions
      ? saved.questions
      : savedNaturalRec?.discNaturalQuestions
      ? {
          ...freshQ,
          forced: savedNaturalRec.discNaturalQuestions,
        }
      : freshQ;

    const initialForcedAns = hasForcedFromBlock && saved.forcedAns
      ? saved.forcedAns
      : savedNaturalRec?.discNaturalAnswers
      ? savedNaturalRec.discNaturalAnswers
      : {};

    setQuestions(q);
    setForcedAns(initialForcedAns);
    setAdaptedAns(hasAdapted && saved.adaptedAns ? saved.adaptedAns : {});
    setStrengthsAns(hasStrengths && saved.strengthsAns ? saved.strengthsAns : {});
    setSituAns(hasStrengths && saved.situAns ? saved.situAns : {});
    setAgreeAns({});

    const labels: string[] = [];
    if (hasForced) {
      labels.push('Etapa 1A: Perfil Natural (24 respostas já aproveitadas)');
    }
    if (hasAdapted) {
      labels.push('Etapa 1B: Perfil Adaptado (24)');
    }
    if (hasStrengths) {
      labels.push('Etapa 2: Força & Liderança (48)');
    }
    setDiscSavedBlockLabels(labels);

    const nextPhase: 'forced' | 'adapted' | 'strengths' | 'agree' = hasStrengths
      ? 'agree'
      : hasAdapted
      ? 'strengths'
      : hasForced
      ? 'adapted'
      : 'forced';

    setPhase(nextPhase);
    setForcedIdx(0);
    setAdaptedIdx(0);
    setStrengthsItemIdx(0);
    setAgreeIdx(0);
    setVisitedGlobalIndices(
      new Set([
        nextPhase === 'agree'
          ? 48 + strengthsItems.length
          : nextPhase === 'strengths'
          ? 48
          : nextPhase === 'adapted'
          ? 24
          : 0,
      ])
    );
    setDiscValidationNotice(
      hasForced && !hasAdapted
        ? 'Seu Perfil Natural (24 respostas) já foi aproveitado. Continue direto na Etapa 1B (Perfil Adaptado).'
        : null
    );
    setTempMost(null);
    setTempLeast(null);
    setTempMi(null);
    setTempLi(null);

    // Tempo proporcional às etapas restantes (base 30 min = 1800s · max 2340s · min 720s)
    const remainingRatio = hasStrengths
      ? 16 / 112
      : hasAdapted
      ? 64 / 112
      : hasForced
      ? 88 / 112
      : 1;
    setDiscSessionMaxSeconds(Math.max(180, Math.round(discConfig.maxSeconds * remainingRatio)));
    setDiscSessionMinSeconds(Math.max(60, Math.round(discConfig.minElapsedSeconds * remainingRatio)));

    setParticipantName(activeUser?.name || '');
    setDiscStatusModal(null);
    setDiscIntroDone(false);
    setTimerOn(false);
    setView('assessment');
  };

  const handleBeginDiscQuiz = () => {
    setDiscIntroDone(true);
    setTimerOn(true);
    resetDiscTimer(discSessionMaxSeconds);
  };

  const handleRestartCurrentDiscSession = () => {
    setDiscStatusModal(null);
    startAssessment(undefined, undefined, { mode: discLaunchMode, restartNatural: true });
  };

  const totalQ =
    discLaunchMode === 'free_natural'
      ? natCount
      : bothForcedCount + strengthsItems.length + 16; // 24 Natural + 24 Adaptado + 48 Forças + 16 Likert = 112

  const doneQ =
    phase === 'forced'
      ? forcedIdx
      : phase === 'adapted'
      ? natCount + adaptedIdx
      : phase === 'strengths'
      ? bothForcedCount + strengthsItemIdx
      : bothForcedCount + strengthsItems.length + agreeIdx;

  const lockedBeforeDisc =
    phase === 'agree'
      ? bothForcedCount + strengthsItems.length
      : phase === 'strengths'
      ? bothForcedCount
      : phase === 'adapted'
      ? natCount
      : 0;

  const loadForcedTemp = (qId: string, source: Record<string, ForcedAnswer>) => {
    const savedA = source[qId];
    setTempMost(savedA?.most || null);
    setTempLeast(savedA?.least || null);
    setTempMi(typeof savedA?.mi === 'number' ? savedA.mi : null);
    setTempLi(typeof savedA?.li === 'number' ? savedA.li : null);
  };

  const syncCurrentForcedToAnswers = (): Record<string, ForcedAnswer> => {
    if (!questions) return forcedAns;
    const g = questions.forced[forcedIdx];
    if (g && tempMost && tempLeast && tempMost !== tempLeast) {
      const upd = {
        ...forcedAns,
        [g.id]: { most: tempMost, least: tempLeast, mi: tempMi, li: tempLi },
      };
      setForcedAns(upd);
      return upd;
    }
    return forcedAns;
  };

  const syncCurrentAdaptedToAnswers = (): Record<string, ForcedAnswer> => {
    const adaptedList = questions?.adaptedForced || [];
    const g = adaptedList[adaptedIdx];
    if (g && tempMost && tempLeast && tempMost !== tempLeast) {
      const upd = {
        ...adaptedAns,
        [g.id]: { most: tempMost, least: tempLeast, mi: tempMi, li: tempLi },
      };
      setAdaptedAns(upd);
      return upd;
    }
    return adaptedAns;
  };

  const isDiscQuestionAnswered = (globalIdx0: number): boolean => {
    if (!questions) return false;
    if (globalIdx0 < natCount) {
      const g = questions.forced[globalIdx0];
      if (phase === 'forced' && globalIdx0 === forcedIdx && tempMost && tempLeast && tempMost !== tempLeast) {
        return true;
      }
      const a = forcedAns[g?.id];
      return Boolean(a?.most && a?.least && a.most !== a.least);
    }
    if (globalIdx0 < bothForcedCount) {
      const adpLocal = globalIdx0 - natCount;
      const g = questions.adaptedForced?.[adpLocal];
      if (phase === 'adapted' && adpLocal === adaptedIdx && tempMost && tempLeast && tempMost !== tempLeast) {
        return true;
      }
      const a = g ? adaptedAns[g.id] : undefined;
      return Boolean(a?.most && a?.least && a.most !== a.least);
    }
    if (globalIdx0 < bothForcedCount + strengthsItems.length) {
      const item = strengthsItems[globalIdx0 - bothForcedCount];
      return typeof strengthsAns[item.blockId]?.ratings?.[item.stmt.id] === 'number';
    }
    const agreeQ = questions.agree[globalIdx0 - bothForcedCount - strengthsItems.length];
    return typeof agreeAns[agreeQ?.id] === 'number';
  };

  const discQuestionStatuses = buildQuestionStatuses(
    totalQ,
    doneQ,
    visitedGlobalIndices,
    isDiscQuestionAnswered,
    lockedBeforeDisc
  );

  const handleJumpDiscQuestion = (targetGlobalIdx0: number) => {
    if (!questions || targetGlobalIdx0 < lockedBeforeDisc || targetGlobalIdx0 >= totalQ) return;
    setDiscValidationNotice(null);

    let nextForcedAns = forcedAns;
    let nextAdaptedAns = adaptedAns;
    if (phase === 'forced') {
      nextForcedAns = syncCurrentForcedToAnswers();
    } else if (phase === 'adapted') {
      nextAdaptedAns = syncCurrentAdaptedToAnswers();
    }

    setVisitedGlobalIndices((prev) => markVisitedRange(prev, doneQ, targetGlobalIdx0));

    if (targetGlobalIdx0 < natCount) {
      if (phase !== 'forced') return;
      const targetQ = questions.forced[targetGlobalIdx0];
      slide(() => {
        setForcedIdx(targetGlobalIdx0);
        loadForcedTemp(targetQ.id, nextForcedAns);
      });
    } else if (targetGlobalIdx0 < bothForcedCount) {
      if (phase !== 'adapted') return;
      const adpIdx = targetGlobalIdx0 - natCount;
      const targetQ = questions.adaptedForced?.[adpIdx];
      if (!targetQ) return;
      slide(() => {
        setAdaptedIdx(adpIdx);
        loadForcedTemp(targetQ.id, nextAdaptedAns);
      });
    } else if (targetGlobalIdx0 < bothForcedCount + strengthsItems.length) {
      if (phase !== 'strengths') return;
      slide(() => {
        setStrengthsItemIdx(targetGlobalIdx0 - bothForcedCount);
      });
    } else {
      if (phase !== 'agree') return;
      slide(() => {
        setAgreeIdx(targetGlobalIdx0 - bothForcedCount - strengthsItems.length);
      });
    }
  };

  const submitForced = () => {
    if (!questions) return;
    setDiscValidationNotice(null);
    const upd = syncCurrentForcedToAnswers();

    if (forcedIdx + 1 < questions.forced.length) {
      setVisitedGlobalIndices((prev) => markVisitedRange(prev, forcedIdx, forcedIdx + 1));
      const nextQ = questions.forced[forcedIdx + 1];
      slide(() => {
        setForcedIdx(forcedIdx + 1);
        loadForcedTemp(nextQ.id, upd);
      });
      return;
    }

    const missingIdx = questions.forced.findIndex((fq) => {
      const a = upd[fq.id];
      return !(a?.most && a?.least && a.most !== a.least);
    });
    if (missingIdx >= 0) {
      setDiscValidationNotice(
        `Há grupos pulados na Etapa 1A. Direcionando para o grupo ${missingIdx + 1}.`
      );
      setVisitedGlobalIndices((prev) => markVisitedRange(prev, forcedIdx, missingIdx));
      slide(() => {
        setForcedIdx(missingIdx);
        loadForcedTemp(questions.forced[missingIdx].id, upd);
      });
      return;
    }

    // Salva Etapa 1A (Perfil Natural) para aproveitamento sem retrabalho no Completo
    saveCompletedBlock(currentUser?.id, 'disc', 'questions', questions);
    saveCompletedBlock(currentUser?.id, 'disc', 'forcedAns', upd);

    if (discLaunchMode === 'free_natural') {
      const timeCheck = validateDiscTime(discSessionMinSeconds);
      if (!timeCheck.valid) {
        setTimerOn(false);
        setDiscTooFastInfo({
          elapsed: timeCheck.elapsedSeconds,
          minReq: timeCheck.minRequiredSeconds,
        });
        setDiscStatusModal('too_fast');
        return;
      }

      const natRes = computeNaturalOnlyResult(upd, questions.forced);
      const effectiveCompany =
        (activeInviteMeta?.companyId
          ? {
              id: activeInviteMeta.companyId,
              name: activeInviteMeta.companyName || invitedCompany?.name || activeInviteMeta.companyId,
            }
          : null) ||
        invitedCompany ||
        (currentUser?.role === 'empresa' && currentUser.companyId
          ? companies.find((c) => c.id === currentUser.companyId)
          : null);

      const finalName = participantName.trim() || currentUser?.name || 'Participante';
      const natRecord: CompletedTestRecord = {
        id: `rec_nat_${Date.now()}`,
        testType: 'disc',
        testTitle: 'DISC — Perfil Natural (Etapa 1A)',
        participantId: currentUser?.id,
        participantName: finalName,
        participantEmail: participantEmail.trim() || currentUser?.email,
        participantBirthDate: currentUser?.birthDate,
        participantWhatsapp: currentUser?.whatsapp,
        participantRole: activeInviteMeta?.jobTitle || currentUser?.profissao || 'Geral',
        inviteToken: activeInviteMeta?.token,
        companyId: effectiveCompany?.id,
        companyName: effectiveCompany?.name,
        department: activeInviteMeta?.department || currentUser?.profissao || 'Geral',
        avatarUrl: currentUser?.avatarUrl,
        audience: activeInviteMeta?.audience || 'colaborador',
        jobTitle: activeInviteMeta?.jobTitle,
        completedAt: new Date().toISOString(),
        scores: natRes.scores,
        breakdown: natRes.breakdown,
        primaryStyle: natRes.primaryStyle,
        blendKey: natRes.blendKey,
        discCompletionStage: 'natural_only',
        discNaturalAnswers: upd,
        discNaturalQuestions: questions.forced,
      };

      saveCompletedTest(natRecord);
      clearDiscDraft(currentUser?.id);
      setActiveDiscRecordId(natRecord.id);
      setActiveReportScores(natRes.scores);
      setActiveReportBreakdown(natRes.breakdown);
      setActiveReportName(finalName);
      setActiveReportConsistency(undefined);
      setActiveReportStrengths(undefined);
      setActiveReportStage('natural_only');
      setJustCompletedDisc(true);
      setTimerOn(false);
      slide(() => setView('report'));
      return;
    }

    // Modo Completo: avança diretamente para Etapa 1B (Perfil Adaptado)
    setDiscSavedBlockLabels(['Etapa 1A: Perfil Natural (24)']);
    setTempMost(null);
    setTempLeast(null);
    setTempMi(null);
    setTempLi(null);
    setDiscValidationNotice(
      'Etapa 1A salva! Agora responda pensando no que o seu trabalho ou ambiente exige de você (Perfil Adaptado).'
    );
    setVisitedGlobalIndices((prev) => new Set([...prev, natCount]));
    slide(() => {
      setPhase('adapted');
      setAdaptedIdx(0);
    });
  };

  const prevForced = () => {
    if (!questions || forcedIdx <= 0) return;
    setDiscValidationNotice(null);
    const upd = syncCurrentForcedToAnswers();
    const prevIdx = forcedIdx - 1;
    setVisitedGlobalIndices((prev) => markVisitedRange(prev, forcedIdx, prevIdx));
    slide(() => {
      setForcedIdx(prevIdx);
      loadForcedTemp(questions.forced[prevIdx].id, upd);
    });
  };

  const submitAdapted = () => {
    const adaptedList = questions?.adaptedForced || [];
    if (!questions || adaptedList.length === 0) return;
    setDiscValidationNotice(null);
    const upd = syncCurrentAdaptedToAnswers();

    if (adaptedIdx + 1 < adaptedList.length) {
      setVisitedGlobalIndices((prev) =>
        markVisitedRange(prev, natCount + adaptedIdx, natCount + adaptedIdx + 1)
      );
      const nextQ = adaptedList[adaptedIdx + 1];
      slide(() => {
        setAdaptedIdx(adaptedIdx + 1);
        loadForcedTemp(nextQ.id, upd);
      });
      return;
    }

    const missingIdx = adaptedList.findIndex((fq) => {
      const a = upd[fq.id];
      return !(a?.most && a?.least && a.most !== a.least);
    });
    if (missingIdx >= 0) {
      setDiscValidationNotice(
        `Há grupos pulados na Etapa 1B. Direcionando para o grupo ${missingIdx + 1}.`
      );
      setVisitedGlobalIndices((prev) =>
        markVisitedRange(prev, natCount + adaptedIdx, natCount + missingIdx)
      );
      slide(() => {
        setAdaptedIdx(missingIdx);
        loadForcedTemp(adaptedList[missingIdx].id, upd);
      });
      return;
    }

    saveCompletedBlock(currentUser?.id, 'disc', 'adaptedAns', upd);
    setDiscSavedBlockLabels([
      'Etapa 1A: Perfil Natural (24)',
      'Etapa 1B: Perfil Adaptado (24)',
    ]);
    setTempMost(null);
    setTempLeast(null);
    setTempMi(null);
    setTempLi(null);
    setVisitedGlobalIndices((prev) => new Set([...prev, bothForcedCount]));
    slide(() => {
      setPhase('strengths');
      setStrengthsItemIdx(0);
    });
  };

  const prevAdapted = () => {
    const adaptedList = questions?.adaptedForced || [];
    if (!questions || adaptedIdx <= 0) return;
    setDiscValidationNotice(null);
    const upd = syncCurrentAdaptedToAnswers();
    const prevIdx = adaptedIdx - 1;
    setVisitedGlobalIndices((prev) =>
      markVisitedRange(prev, natCount + adaptedIdx, natCount + prevIdx)
    );
    slide(() => {
      setAdaptedIdx(prevIdx);
      loadForcedTemp(adaptedList[prevIdx].id, upd);
    });
  };

  const handleSelectStrengthsRating = (rating: number) => {
    const item = strengthsItems[strengthsItemIdx];
    if (!item) return;
    setDiscValidationNotice(null);
    setStrengthsAns((prev) => ({
      ...prev,
      [item.blockId]: {
        ratings: {
          ...(prev[item.blockId]?.ratings || {}),
          [item.stmt.id]: rating,
        },
      },
    }));

    if (strengthsItemIdx + 1 < strengthsItems.length) {
      const curGlobal = bothForcedCount + strengthsItemIdx;
      setVisitedGlobalIndices((prev) => markVisitedRange(prev, curGlobal, curGlobal + 1));
      setTimeout(() => {
        slide(() => setStrengthsItemIdx((i) => Math.min(i + 1, strengthsItems.length - 1)));
      }, 180);
    }
  };

  const submitStrengths = () => {
    setDiscValidationNotice(null);
    if (strengthsItemIdx + 1 < strengthsItems.length) {
      const curGlobal = bothForcedCount + strengthsItemIdx;
      setVisitedGlobalIndices((prev) => markVisitedRange(prev, curGlobal, curGlobal + 1));
      slide(() => setStrengthsItemIdx((i) => i + 1));
      return;
    }

    const missingIdx = strengthsItems.findIndex(
      (it) => typeof strengthsAns[it.blockId]?.ratings?.[it.stmt.id] !== 'number'
    );
    if (missingIdx >= 0) {
      setDiscValidationNotice(
        `Há afirmações sem resposta na Etapa 2. Direcionando para a questão ${bothForcedCount + missingIdx + 1}.`
      );
      setVisitedGlobalIndices((prev) =>
        markVisitedRange(prev, bothForcedCount + strengthsItemIdx, bothForcedCount + missingIdx)
      );
      slide(() => setStrengthsItemIdx(missingIdx));
      return;
    }

    const nextSitu: Record<string, DiscStyle | null> = { ...situAns };
    strengthsBlocks.forEach((blk) => {
      const ratings = strengthsAns[blk.id]?.ratings || {};
      let highestStmt = blk.statements[0];
      let maxRating = -1;
      blk.statements.forEach((stmt) => {
        const r = ratings[stmt.id] || 3;
        if (r > maxRating) {
          maxRating = r;
          highestStmt = stmt;
        }
      });
      if (highestStmt) {
        nextSitu[blk.id] = highestStmt.discStyle;
      }
    });

    setSituAns(nextSitu);
    saveCompletedBlock(currentUser?.id, 'disc', 'strengthsAns', strengthsAns);
    saveCompletedBlock(currentUser?.id, 'disc', 'situAns', nextSitu);
    setDiscSavedBlockLabels([
      'Etapa 1A: Perfil Natural (24)',
      'Etapa 1B: Perfil Adaptado (24)',
      'Etapa 2: Força & Liderança (48)',
    ]);
    setVisitedGlobalIndices((prev) => new Set([...prev, bothForcedCount + strengthsItems.length]));
    slide(() => {
      setPhase('agree');
      setAgreeIdx(0);
    });
  };

  const prevStrengths = () => {
    if (strengthsItemIdx <= 0) return;
    setDiscValidationNotice(null);
    const curGlobal = bothForcedCount + strengthsItemIdx;
    setVisitedGlobalIndices((prev) => markVisitedRange(prev, curGlobal, curGlobal - 1));
    slide(() => {
      setStrengthsItemIdx((i) => i - 1);
    });
  };

  const handleSelectAgree = (rating: number) => {
    if (!questions) return;
    setDiscValidationNotice(null);
    const q = questions.agree[agreeIdx];
    const upd = { ...agreeAns, [q.id]: rating };
    setAgreeAns(upd);

    if (agreeIdx + 1 < questions.agree.length) {
      const curGlobal = bothForcedCount + strengthsItems.length + agreeIdx;
      setVisitedGlobalIndices((prev) => markVisitedRange(prev, curGlobal, curGlobal + 1));
      setTimeout(() => {
        slide(() => setAgreeIdx((i) => Math.min(i + 1, questions.agree.length - 1)));
      }, 180);
    }
  };

  const submitAgree = () => {
    if (!questions) return;
    setDiscValidationNotice(null);

    if (agreeIdx + 1 < questions.agree.length) {
      const curGlobal = bothForcedCount + strengthsItems.length + agreeIdx;
      setVisitedGlobalIndices((prev) => markVisitedRange(prev, curGlobal, curGlobal + 1));
      slide(() => setAgreeIdx((i) => i + 1));
      return;
    }

    const missingAgreeIdx = questions.agree.findIndex(
      (aq) => typeof agreeAns[aq.id] !== 'number'
    );
    if (missingAgreeIdx >= 0) {
      setDiscValidationNotice(
        `Há afirmações sem resposta na Etapa 3. Direcionando para a questão ${
          bothForcedCount + strengthsItems.length + missingAgreeIdx + 1
        }.`
      );
      setVisitedGlobalIndices((prev) =>
        markVisitedRange(
          prev,
          bothForcedCount + strengthsItems.length + agreeIdx,
          bothForcedCount + strengthsItems.length + missingAgreeIdx
        )
      );
      slide(() => setAgreeIdx(missingAgreeIdx));
      return;
    }

    // Anti-rush check (< 40% do tempo base proporcional à sessão atual)
    const timeCheck = validateDiscTime(discSessionMinSeconds);
    if (!timeCheck.valid) {
      setTimerOn(false);
      setDiscTooFastInfo({
        elapsed: timeCheck.elapsedSeconds,
        minReq: timeCheck.minRequiredSeconds,
      });
      setDiscStatusModal('too_fast');
      return;
    }

    const fullRes = computeFullBreakdown(
      forcedAns,
      situAns,
      agreeAns,
      questions.forced,
      adaptedAns,
      questions.adaptedForced
    );
    const s = fullRes.scores;
    const breakdown = fullRes.breakdown;
    const consistency = fullRes.consistency;
    const rankOpts = { rawMost: breakdown.rawMost, natural: breakdown.natural };
    const primary = getPrimary(s, rankOpts);
    const blends = getBlend(s, rankOpts);
    const blendKey = blends ? `${blends[0]}${blends[1]}` : null;

    // Calcula o resultado independente de Força & Liderança (não altera os escores D, I, S ou C)
    const strengthsRes = computeStrengthsResult(strengthsAns, s);

    // Determine company binding (prioriza empresa do link de convite)
    const effectiveCompany =
      (activeInviteMeta?.companyId
        ? {
            id: activeInviteMeta.companyId,
            name: activeInviteMeta.companyName || invitedCompany?.name || activeInviteMeta.companyId,
          }
        : null) ||
      invitedCompany ||
      (currentUser?.role === 'empresa' && currentUser.companyId
        ? companies.find((c) => c.id === currentUser.companyId)
        : null);

    const finalName = participantName.trim() || currentUser?.name || 'Participante';

    // Record completed test
    const record: CompletedTestRecord = {
      id: `rec_${Date.now()}`,
      testType: 'disc',
      testTitle: 'DISC — Perfil Comportamental',
      participantId: currentUser?.id,
      participantName: finalName,
      participantEmail: participantEmail.trim() || currentUser?.email,
      participantBirthDate: currentUser?.birthDate,
      participantWhatsapp: currentUser?.whatsapp,
      participantRole: activeInviteMeta?.jobTitle || currentUser?.profissao || 'Geral',
      inviteToken: activeInviteMeta?.token,
      companyId: effectiveCompany?.id,
      companyName: effectiveCompany?.name,
      department: activeInviteMeta?.department || currentUser?.profissao || 'Geral',
      avatarUrl: currentUser?.avatarUrl,
      audience: activeInviteMeta?.audience || 'colaborador',
      jobTitle: activeInviteMeta?.jobTitle,
      completedAt: new Date().toISOString(),
      scores: s,
      breakdown,
      primaryStyle: primary,
      blendKey,
      discConsistency: consistency,
      strengthsResult: strengthsRes,
      discCompletionStage: 'complete',
      discNaturalAnswers: forcedAns,
      discNaturalQuestions: questions.forced,
      discAdaptedAnswers: adaptedAns,
    };

    saveCompletedTest(record);
    clearCompletedBlocks(currentUser?.id, 'disc');
    clearDiscDraft(currentUser?.id);

    setActiveDiscRecordId(record.id);
    setActiveReportScores(s);
    setActiveReportBreakdown(breakdown);
    setActiveReportName(finalName);
    setActiveReportConsistency(consistency);
    setActiveReportStrengths(strengthsRes);
    setActiveReportStage('complete');
    setJustCompletedDisc(true);
    setTimerOn(false);
    if (activeInviteMeta) {
      setShowSaveLocalCopyPrompt(true);
    }
    slide(() => setView('report'));
  };

  const prevAgree = () => {
    if (!questions || agreeIdx <= 0) return;
    setDiscValidationNotice(null);
    const curGlobal = bothForcedCount + strengthsItems.length + agreeIdx;
    setVisitedGlobalIndices((prev) => markVisitedRange(prev, curGlobal, curGlobal - 1));
    slide(() => {
      setAgreeIdx((i) => i - 1);
    });
  };

  discKeyHandlerRef.current = (e: KeyboardEvent) => {
    if (!questions || view !== 'assessment' || !discIntroDone || discStatusModal) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

    if (phase === 'forced' || phase === 'adapted') {
      const roundList = phase === 'forced' ? questions.forced : questions.adaptedForced || [];
      const roundIdx = phase === 'forced' ? forcedIdx : adaptedIdx;
      const upper = e.key.toUpperCase();
      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(upper);
      if (letterIdx !== -1) {
        const w = roundList[roundIdx]?.words[letterIdx];
        if (!w) return;
        e.preventDefault();
        const isMost = tempMost === w.s || tempMi === letterIdx;
        const isLeast = tempLeast === w.s || tempLi === letterIdx;

        if (e.shiftKey) {
          if (isLeast) {
            setTempLeast(null);
            setTempLi(null);
          } else {
            if (isMost) {
              setTempMost(null);
              setTempMi(null);
            }
            setTempLeast(w.s);
            setTempLi(letterIdx);
          }
        } else if (isMost) {
          setTempMost(null);
          setTempMi(null);
        } else if (isLeast) {
          setTempLeast(null);
          setTempLi(null);
        } else if (!tempMost) {
          setTempMost(w.s);
          setTempMi(letterIdx);
        } else {
          setTempLeast(w.s);
          setTempLi(letterIdx);
        }
        return;
      }
      if (e.key === 'ArrowRight' || (e.key === 'Enter' && tempMost && tempLeast && tempMost !== tempLeast)) {
        e.preventDefault();
        if (phase === 'forced') submitForced();
        else submitAdapted();
      } else if (e.key === 'ArrowLeft' && roundIdx > 0) {
        e.preventDefault();
        if (phase === 'forced') prevForced();
        else prevAdapted();
      }
      return;
    }

    if (phase === 'strengths') {
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectStrengthsRating(Number(e.key));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        submitStrengths();
      } else if (e.key === 'ArrowLeft' && strengthsItemIdx > 0) {
        e.preventDefault();
        prevStrengths();
      }
      return;
    }

    if (phase === 'agree') {
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectAgree(Number(e.key));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        submitAgree();
      } else if (e.key === 'ArrowLeft' && agreeIdx > 0) {
        e.preventDefault();
        prevAgree();
      }
    }
  };

  const clearAllActiveHistoricalRecords = () => {
    setActiveTemperamentRecord(null);
    setActiveScarfRecord(null);
    setActiveTKIRecord(null);
    setActiveLiderancaRecord(null);
    setActiveSEIRecord(null);
    setActiveBigFiveRecord(null);
    setActiveYSQRecord(null);
    setActiveApegoRecord(null);
    setActiveTriadeRecord(null);
    setActiveMentalidadeRecord(null);
    setActiveMindsetTopRecord(null);
    setActiveSabotadoresRecord(null);
    setActiveAncorasRecord(null);
    setActiveIERecord(null);
    setActiveDERSRecord(null);
    setActivePEAPRecord(null);
    setActivePERMARecord(null);
    setActiveTCIRecord(null);
    setActiveKTSRecord(null);
    setActiveReacaoRecord(null);
    setActiveEneagramaRecord(null);
    setActiveOrigemDiscRecord(null);
    setActiveRodaVidaCompetenciasRecord(null);
    setActiveBonusRecord(null);
  };

  const closeActiveReportToOrigin = (preserveCenterContext: boolean) => {
    const returnToCenter = preserveCenterContext && activeReportPlaylistIndex >= 0;
    clearAllActiveHistoricalRecords();
    setActiveReportInitialTab(undefined);
    setActiveReportOpenComplete(false);
    setActiveDiscRecordId(undefined);
    if (returnToCenter) {
      setActiveReportPlaylistIndex(-1);
      setView('reports_center');
    } else {
      setReportCenterPlaylist([]);
      setActiveReportPlaylistIndex(-1);
      setView('dashboard');
      scrollPageToTop();
    }
  };

  const openReportFromCenterPlaylist = (
    entry: ReportCenterEntry,
    playlist: ReportCenterEntry[],
    idxOverride?: number
  ) => {
    const resolvedIdx =
      typeof idxOverride === 'number'
        ? idxOverride
        : playlist.findIndex((item) => item.recordId === entry.recordId);
    setReportCenterPlaylist(playlist);
    setActiveReportPlaylistIndex(resolvedIdx >= 0 ? resolvedIdx : 0);
    clearAllActiveHistoricalRecords();
    setShowOffersScreen(false);
    handleViewHistoricalReport(entry.record, { fromReportCenter: true });
    scrollPageToTop();
  };

  const handleOpenReportsCenter = () => {
    clearAllActiveHistoricalRecords();
    setShowOffersScreen(false);
    setActiveReportInitialTab(undefined);
    setActiveReportOpenComplete(false);
    setActiveDiscRecordId(undefined);
    setActiveReportPlaylistIndex(-1);
    setView('reports_center');
    scrollPageToTop();
  };

  const handleViewHistoricalReport = (
    record: CompletedTestRecord,
    options?: { initialTab?: string; openComplete?: boolean; fromReportCenter?: boolean }
  ) => {
    if (!options?.fromReportCenter) {
      setReportCenterPlaylist([]);
      setActiveReportPlaylistIndex(-1);
    }
    clearAllActiveHistoricalRecords();
    if (record.testType === 'temperamento') {
      setActiveTemperamentRecord(record);
      return;
    }
    if (record.testType === 'scarf') {
      setActiveScarfRecord(record);
      return;
    }
    if (record.testType === 'tki') {
      setActiveTKIRecord(record);
      return;
    }
    if (
      record.testType === 'competencia_lideranca' ||
      record.testType === 'lideranca' ||
      record.id.includes('lideranca')
    ) {
      setActiveLiderancaRecord(record);
      return;
    }
    if (record.testType === 'sei') {
      setActiveSEIRecord(record);
      return;
    }
    if (record.testType === 'bigfive' || record.id.includes('bigfive')) {
      setActiveBigFiveRecord(record);
      return;
    }
    if (record.testType === 'ysq' || record.id.includes('ysq')) {
      setActiveYSQRecord(record);
      return;
    }
    if (record.testType === 'apego' || record.id.includes('apego')) {
      setActiveApegoRecord(record);
      return;
    }
    if (record.testType === 'triade' || record.id.includes('triade')) {
      setActiveTriadeRecord(record);
      return;
    }
    if (record.testType === 'mapamental' || record.id.includes('mapamental')) {
      setActiveMentalidadeRecord(record);
      return;
    }
    if (record.testType === 'mindset_top' || record.testType === 'mindset' || record.id.includes('mindset')) {
      setActiveMindsetTopRecord(record);
      return;
    }
    if (record.testType === 'sabotadores' || record.id.includes('sabotadores')) {
      setActiveSabotadoresRecord(record);
      return;
    }
    if (record.testType === 'ancoras' || record.id.includes('ancoras')) {
      setActiveAncorasRecord(record);
      return;
    }
    if (record.testType === 'ie' || record.id.includes('rec_ie_')) {
      setActiveIERecord(record);
      return;
    }
    if (record.testType === 'ders' || record.id.includes('rec_ders_')) {
      setActiveDERSRecord(record);
      return;
    }
    if (record.testType === 'peap' || record.id.includes('rec_peap_')) {
      setActivePEAPRecord(record);
      return;
    }
    if (record.testType === 'perma' || record.id.includes('rec_perma_')) {
      setActivePERMARecord(record);
      return;
    }
    if (record.testType === 'tci' || record.id.includes('rec_tci_')) {
      setActiveTCIRecord(record);
      return;
    }
    if (record.testType === 'kts' || record.id.includes('rec_kts_')) {
      setActiveKTSRecord(record);
      return;
    }
    if (record.testType === 'reacao' || record.id.includes('rec_reacao_')) {
      setActiveReacaoRecord(record);
      return;
    }
    if (record.testType === 'eneagrama' || record.testType === 'enneagram' || record.id.includes('eneagram')) {
      setActiveEneagramaRecord(record);
      return;
    }
    if (record.testType === 'origem_disc' || record.id.includes('origem_disc') || Boolean(record.origemDiscResult)) {
      setActiveOrigemDiscRecord(record);
      return;
    }
    if (
      record.testType === 'roda_vida_competencias' ||
      record.id.includes('roda_vida_competencias') ||
      Boolean(record.rodaVidaCompetenciasResult)
    ) {
      setActiveRodaVidaCompetenciasRecord(record);
      return;
    }
    if (record.testType.startsWith('bonus_') || Boolean(record.bonusResult)) {
      setActiveBonusRecord(record);
      return;
    }
    setActiveDiscRecordId(record.id);
    setActiveReportScores(record.scores);
    setActiveReportBreakdown(record.breakdown);
    setActiveReportName(record.participantName);
    setActiveReportConsistency(record.discConsistency);
    setActiveReportStrengths(record.strengthsResult || undefined);
    setActiveReportStage(record.discCompletionStage || 'complete');
    setActiveReportInitialTab(options?.initialTab === 'pdi' ? 'pdi' : undefined);
    setActiveReportOpenComplete(Boolean(options?.openComplete));
    setJustCompletedDisc(false);
    setView('report');
  };

  const handleCloseHistoricalReport = () => closeActiveReportToOrigin(true);

  const activeHistoricalRecord: CompletedTestRecord | null =
    activeTemperamentRecord ||
    activeScarfRecord ||
    activeTKIRecord ||
    activeLiderancaRecord ||
    activeSEIRecord ||
    activeBigFiveRecord ||
    activeYSQRecord ||
    activeApegoRecord ||
    activeTriadeRecord ||
    activeMentalidadeRecord ||
    activeMindsetTopRecord ||
    activeSabotadoresRecord ||
    activeAncorasRecord ||
    activeIERecord ||
    activeDERSRecord ||
    activePEAPRecord ||
    activePERMARecord ||
    activeTCIRecord ||
    activeKTSRecord ||
    activeReacaoRecord ||
    activeEneagramaRecord ||
    (activeOrigemDiscRecord?.origemDiscResult ? activeOrigemDiscRecord : null) ||
    (activeRodaVidaCompetenciasRecord?.rodaVidaCompetenciasResult ? activeRodaVidaCompetenciasRecord : null) ||
    (activeBonusRecord?.bonusResult ? activeBonusRecord : null) ||
    null;

  const renderActiveHistoricalReport = (): React.ReactNode => {
    if (activeTemperamentRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <TemperamentResultComponent
            scores={{
              colerico: activeTemperamentRecord.scores.D ?? 0,
              sanguineo: activeTemperamentRecord.scores.I ?? 0,
              fleumatico: activeTemperamentRecord.scores.S ?? 0,
              melancolico: activeTemperamentRecord.scores.C ?? 0,
            }}
            typixResult={activeTemperamentRecord.typixDiscoveryResult || null}
            clienteNome={activeTemperamentRecord.participantName}
            dataRealizacao={new Date(activeTemperamentRecord.completedAt).toLocaleDateString('pt-BR')}
            onBackToComet={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeScarfRecord) {
      const fallbackScores = {
        status: activeScarfRecord.scores.D ?? 0,
        relacionamento: activeScarfRecord.scores.I ?? 0,
        certeza: activeScarfRecord.scores.S ?? 0,
        justica: activeScarfRecord.scores.C ?? 0,
        autonomia: 18,
      };
      const scarfData = activeScarfRecord.scarfResult || {
        id: activeScarfRecord.id,
        name: activeScarfRecord.participantName,
        email: activeScarfRecord.participantEmail || '',
        created_at: activeScarfRecord.completedAt,
        answers: {},
        scores: fallbackScores,
        ranking: ['status', 'certeza', 'autonomia', 'relacionamento', 'justica'] as any,
      };

      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <ScarfModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="result"
            initialResult={scarfData}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeTKIRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
          <TKIModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="result"
            initialResult={activeTKIRecord.tkiResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeLiderancaRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <LiderancaModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeLiderancaRecord.liderancaResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeSEIRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <SEIModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="result"
            initialResult={activeSEIRecord.seiResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeBigFiveRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <BigFiveModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="results"
            initialResult={activeBigFiveRecord.bigfiveResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeYSQRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <YSQModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeYSQRecord.ysqResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeApegoRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <ApegoModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeApegoRecord.apegoResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeTriadeRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <TriadeModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeTriadeRecord.triadeResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeMentalidadeRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <MentalidadeModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={
              activeMentalidadeRecord.mapaMentalResult
                ? {
                    ...activeMentalidadeRecord.mapaMentalResult,
                    seiResult:
                      activeMentalidadeRecord.seiResult ||
                      activeMentalidadeRecord.mapaMentalResult.seiResult,
                  }
                : null
            }
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeMindsetTopRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <MindsetTopModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeMindsetTopRecord.mindsetTopResult || activeMindsetTopRecord}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeSabotadoresRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <SabotadoresModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="results"
            initialResult={
              activeSabotadoresRecord.sabotadoresResult
                ? {
                    ...activeSabotadoresRecord.sabotadoresResult,
                    maasResult:
                      activeSabotadoresRecord.maasResult ||
                      activeSabotadoresRecord.sabotadoresResult.maasResult,
                  }
                : null
            }
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeAncorasRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <AncorasModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="result"
            initialResult={activeAncorasRecord.ancorasResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeIERecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <IEModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeIERecord.ieResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeDERSRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <DERSModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={
              activeDERSRecord.dersResult
                ? {
                    ...activeDERSRecord.dersResult,
                    autorregulacaoResult:
                      activeDERSRecord.autorregulacaoResult ||
                      activeDERSRecord.dersResult.autorregulacaoResult,
                  }
                : null
            }
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activePEAPRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <PEAPModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activePEAPRecord.peapResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activePERMARecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <PERMAModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activePERMARecord.permaResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeTCIRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <TCIModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeTCIRecord.tciResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeKTSRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <KTSModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeKTSRecord.ktsResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeReacaoRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <ReacaoModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="report"
            initialResult={activeReacaoRecord.reacaoResult || null}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeEneagramaRecord) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          {activeEneagramaRecord.eneagramaResult ? (
            <EneagramaModule
              currentUser={currentUser || DEMO_USERS.pessoal}
              initialViewMode="result"
              initialResult={activeEneagramaRecord.eneagramaResult}
              onClose={handleCloseHistoricalReport}
            />
          ) : (
            <div className="min-h-screen flex items-center justify-center p-6">
              <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center space-y-4">
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Resultado do Eneagrama indisponível
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Este registro antigo não possui as respostas originais do Eneagrama salvas. Para evitar resultados fictícios, refaça a avaliação.
                </p>
                <button
                  onClick={handleCloseHistoricalReport}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold"
                >
                  Voltar
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    if (activeOrigemDiscRecord && activeOrigemDiscRecord.origemDiscResult) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <OrigemDiscModule
            currentUser={currentUser || DEMO_USERS.pessoal}
            initialViewMode="result"
            initialResult={activeOrigemDiscRecord.origemDiscResult}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeRodaVidaCompetenciasRecord && activeRodaVidaCompetenciasRecord.rodaVidaCompetenciasResult) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <RodaVidaCompetenciasModule
            participantName={activeRodaVidaCompetenciasRecord.participantName || currentUser?.name || 'Participante'}
            initialResult={activeRodaVidaCompetenciasRecord.rodaVidaCompetenciasResult}
            onExit={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    if (activeBonusRecord && activeBonusRecord.bonusResult) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
          <BonusReportView
            result={activeBonusRecord.bonusResult}
            onSelectBonusRecord={(rec) => setActiveBonusRecord(rec)}
            onClose={handleCloseHistoricalReport}
          />
        </div>
      );
    }

    return null;
  };

  // Guarda de navegação Back (celular/tablet) + standby ao alternar app ou atender ligação
  const navSnapshotRef = React.useRef({
    exitConfirmMode: null as 'app' | 'assessment' | null,
    showOffersScreen: false,
    hasHistoricalRecord: false,
    view: 'dashboard' as 'dashboard' | 'assessment' | 'report' | 'reports_center',
    showLoginModal: false,
    showLandingPage: false,
    hasPendingInvite: false,
    hasUser: false,
    userId: undefined as string | undefined,
    isDemoActive: false,
    activeReportPlaylistIndex: -1,
    closeToOrigin: (_preserveCenterContext: boolean) => {},
    backToDashboard: () => {},
    backToLandingFromLogin: () => {},
  });

  const hasAnyHistoricalRecord = Boolean(
    activeTemperamentRecord ||
      activeScarfRecord ||
      activeTKIRecord ||
      activeLiderancaRecord ||
      activeSEIRecord ||
      activeBigFiveRecord ||
      activeYSQRecord ||
      activeApegoRecord ||
      activeTriadeRecord ||
      activeMentalidadeRecord ||
      activeMindsetTopRecord ||
      activeSabotadoresRecord ||
      activeAncorasRecord ||
      activeIERecord ||
      activeDERSRecord ||
      activePEAPRecord ||
      activePERMARecord ||
      activeTCIRecord ||
      activeKTSRecord ||
      activeReacaoRecord ||
      activeEneagramaRecord ||
      activeOrigemDiscRecord ||
      activeRodaVidaCompetenciasRecord ||
      activeBonusRecord
  );

  navSnapshotRef.current = {
    exitConfirmMode,
    showOffersScreen,
    hasHistoricalRecord: hasAnyHistoricalRecord,
    view,
    showLoginModal,
    showLandingPage,
    hasPendingInvite: Boolean(pendingInvite),
    hasUser: Boolean(currentUser),
    userId: currentUser?.id,
    isDemoActive,
    activeReportPlaylistIndex,
    closeToOrigin: closeActiveReportToOrigin,
    backToDashboard: () => {
      setView('dashboard');
      scrollPageToTop();
    },
    backToLandingFromLogin: () => {
      setShowLoginModal(false);
      setDemoNotice(null);
      setShowLandingPage(true);
      scrollPageToTop();
    },
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pushGuard = () => {
      try {
        window.history.pushState({ cometGuard: true, ts: Date.now() }, '', window.location.href);
      } catch {
        // ignore history errors inside restricted iframes
      }
    };

    // Mantém uma entrada sentinela no histórico para interceptar a seta/gesto Voltar do celular/tablet
    if (!window.history.state?.cometGuard) {
      pushGuard();
    }

    const handlePopState = () => {
      const snap = navSnapshotRef.current;

      // 1. Se o popup de confirmação já estiver aberto, fecha e mantém o usuário no app
      if (snap.exitConfirmMode) {
        setExitConfirmMode(null);
        pushGuard();
        return;
      }

      // 2. Fecha overlays e telas filhas dentro do COMET em vez de sair do app
      if (snap.showOffersScreen) {
        setShowOffersScreen(false);
        pushGuard();
        return;
      }

      if (snap.hasHistoricalRecord) {
        snap.closeToOrigin(true);
        pushGuard();
        return;
      }

      if (snap.view === 'report') {
        snap.closeToOrigin(true);
        pushGuard();
        return;
      }

      if (snap.view === 'reports_center') {
        snap.backToDashboard();
        pushGuard();
        return;
      }

      if (snap.view === 'assessment') {
        // Pede confirmação para pausar o teste (mantendo progresso salvo em stand-by)
        setExitConfirmMode('assessment');
        pushGuard();
        return;
      }

      // 3. Permite que dashboards internos (Pessoal / Empresa / Admin) interceptem o Voltar primeiro
      const backEvent = new CustomEvent('comet-navigate-back', { cancelable: true });
      const notCancelled = window.dispatchEvent(backEvent);
      if (!notCancelled) {
        pushGuard();
        return;
      }

      // 4. Se estiver na tela de login vinda da landing, volta para a landing
      if (!snap.hasUser && snap.showLoginModal && !snap.hasPendingInvite) {
        snap.backToLandingFromLogin();
        pushGuard();
        return;
      }

      // 5. Já na tela raiz: segura o histórico e pergunta se realmente deseja sair do sistema
      pushGuard();
      setExitConfirmMode('app');
    };

    const persistStandby = () => {
      const snap = navSnapshotRef.current;
      if (!snap.hasUser || snap.isDemoActive) return;
      savePersistedEnteredApp(true);
      if (snap.view === 'dashboard' || snap.view === 'assessment' || snap.view === 'reports_center') {
        saveActiveView(snap.userId, snap.view);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        persistStandby();
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('pagehide', persistStandby);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('pagehide', persistStandby);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const handleConfirmExitModal = () => {
    const mode = exitConfirmMode;
    setExitConfirmMode(null);
    if (mode === 'assessment') {
      if (currentUser?.id && !isDemoActive) {
        saveActiveView(currentUser.id, 'dashboard');
      }
      setView('dashboard');
      scrollPageToTop();
      return;
    }
    if (currentUser || isDemoActive) {
      handleLogout();
      return;
    }
    try {
      window.history.go(-2);
    } catch {
      // ignore
    }
  };

  const exitConfirmModalEl = (
    <ExitConfirmModal
      mode={exitConfirmMode}
      isAuthenticated={Boolean(currentUser || isDemoActive)}
      onStay={() => setExitConfirmMode(null)}
      onConfirmExit={handleConfirmExitModal}
    />
  );

  // Quando o colaborador abre um link de teste da empresa, exibe APENAS a página explicativa + "Iniciar Teste"
  if (pendingInvite && !inviteIntroAccepted && !showLoginModal) {
    return (
      <InviteIntroView
        invite={pendingInvite}
        onStartTest={() => {
          setInviteAuthMode('signup');
          setInviteIntroAccepted(true);
          setShowLoginModal(true);
          scrollPageToTop();
        }}
        onAlreadyAnswered={() => {
          setInviteAuthMode('login');
          setInviteIntroAccepted(true);
          setShowLoginModal(true);
          scrollPageToTop();
        }}
      />
    );
  }

  if (sessionChecking && !currentUser && !showLoginModal && !pendingInvite) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 gap-3 px-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#F26522] border-t-transparent animate-spin" />
        <p className="text-sm font-medium">Retomando sua sessão...</p>
      </div>
    );
  }

  // If user requested login screen, arrived via an invite link (after intro), or has no active authenticated user
  if (showLoginModal || pendingInvite || (!showLandingPage && !currentUser)) {
    return (
      <>
        <LoginView
          onLogin={handleLogin}
          onCancel={
            pendingInvite
              ? () => {
                  setShowLoginModal(false);
                  setInviteIntroAccepted(false);
                  scrollPageToTop();
                }
              : currentUser
              ? () => {
                  setShowLoginModal(false);
                  setPendingInvite(null);
                  setDemoNotice(null);
                  try {
                    if (window.location.search) {
                      window.history.replaceState({}, '', window.location.pathname);
                    }
                  } catch {
                    // ignore
                  }
                }
              : undefined
          }
          onBackToLanding={() => {
            setShowLoginModal(false);
            setPendingInvite(null);
            setActiveInviteMeta(null);
            setInviteIntroAccepted(false);
            setDemoNotice(null);
            setShowLandingPage(true);
            try {
              memoryStore.removeItem('comet_entered_app');
              savePersistedEnteredApp(false);
            } catch {
              // ignore
            }
            scrollPageToTop();
          }}
          initialRole={pendingInvite ? 'pessoal' : loginInitialRole}
          initialAuthMode={pendingInvite ? inviteAuthMode : directLoginRequested ? 'login' : undefined}
          invitedCompanyName={pendingInvite?.companyName || invitedCompany?.name}
          pendingInvite={pendingInvite}
          demoNotice={demoNotice}
        />
        <PWAInstallPopup />
        {exitConfirmModalEl}
      </>
    );
  }

  if (showLandingPage) {
    return (
      <>
        <LandingPage
          onEnterLogin={(preferredRole) => {
            setLoginInitialRole(preferredRole || 'pessoal');
            setDemoNotice(null);
            setShowLoginModal(true);
            scrollPageToTop();
          }}
          theme={theme}
          onToggleTheme={toggleTheme}
          isFullscreen={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
        <PWAInstallPopup />
        {exitConfirmModalEl}
      </>
    );
  }

  const isShowingOffersOverlay = Boolean(
    showOffersScreen &&
      currentUser &&
      (currentUser.role === 'pessoal' || currentUser.role === 'empresa') &&
      !isDemoActive &&
      view === 'dashboard' &&
      !activeHistoricalRecord
  );

  const isShowingReport = Boolean(activeHistoricalRecord || (view === 'report' && activeReportScores));
  const currentCenterEntry =
    activeReportPlaylistIndex >= 0 &&
    activeReportPlaylistIndex < reportCenterPlaylist.length
      ? reportCenterPlaylist[activeReportPlaylistIndex]
      : null;

  const globalIanNavigationContext: IanNavigationContext | undefined = (() => {
    if (!currentUser) return undefined;
    if (isShowingOffersOverlay) {
      return { area: 'offers', pageLabel: 'Ofertas & Planos' };
    }
    if (activeHistoricalRecord) {
      const tid = activeHistoricalRecord.testType || '';
      const rTitle = getOfficialTestDisplayName(
        tid,
        activeHistoricalRecord.bonusResult?.instrumentTitle || activeHistoricalRecord.testTitle
      );
      return {
        area: 'report',
        testId: tid,
        pageLabel: rTitle,
        activeRecordId: activeHistoricalRecord.id,
        activeReportTitle: rTitle,
        isViewingReport: true,
        openedFromReportCenter: Boolean(currentCenterEntry),
      };
    }
    if (view === 'reports_center') {
      return {
        area: 'report_center',
        pageLabel: 'Central de Relatórios',
      };
    }
    if (view === 'assessment') {
      return {
        area: 'disc',
        testId: 'disc',
        pageLabel: 'DISC — Avaliação em andamento',
        isRunningTest: discIntroDone,
      };
    }
    if (view === 'report') {
      return {
        area: activeReportInitialTab === 'pdi' ? 'pdi' : 'report',
        testId: 'disc',
        pageLabel: 'DISC — Perfil Comportamental',
        activeRecordId: activeDiscRecordId,
        activeReportTitle: 'DISC — Perfil Comportamental',
        isViewingReport: true,
        justCompletedTestId: justCompletedDisc ? 'disc' : undefined,
        openedFromReportCenter: Boolean(currentCenterEntry),
      };
    }
    return undefined;
  })();

  const activeCompanyHeader =
    currentUser?.role === 'empresa'
      ? getStoredCompanies().find((c) => c.id === currentUser.companyId) ||
        getStoredCompanies()[0] ||
        (currentUser.companyName
          ? {
              id: currentUser.companyId || 'empresa',
              name: currentUser.companyName,
              accessCode: 'ATIVO',
              cnpj: undefined,
            }
          : null)
      : null;

  return (
    <div style={{ fontFamily: SANS }} className="min-h-dvh bg-[#F7F8FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* ── DEMO SANDBOX BANNER (ACTIVE WITH DEMO LOGIN OR ADMIN DEMO LINK) ── */}
      {isDemoActive && view !== 'assessment' && (
        <div className="bg-amber-500 text-slate-950 px-4 md:px-8 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2 print:hidden z-50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              Modo Demonstração (
              {currentUser?.role === 'empresa'
                ? 'Nexus Inovação Corporativa'
                : currentUser?.role === 'admin'
                ? 'Carlos Eduardo Silva'
                : currentUser?.name || 'Carlos Eduardo Silva'}
              ) · Todos os testes e relatórios liberados em sessão temporária isolada.
            </span>
          </div>
          <button
            type="button"
            onClick={handleExitDemo}
            className="px-3 py-1 rounded-lg bg-slate-950 text-white hover:bg-slate-800 text-[11px] font-extrabold cursor-pointer transition-colors"
          >
            Sair da Demo
          </button>
        </div>
      )}

      {/* ── TOP MULTI-MODULE NAVBAR (HIDDEN DURING ASSESSMENT, REPORTS, INVITES & OFFERS) ── */}
      {!activeHistoricalRecord && !isShowingOffersOverlay && !activeInviteMeta && view !== 'assessment' && view !== 'report' && (
        <nav style={{ background: NAVY }} className="sticky top-0 z-50 px-2.5 sm:px-4 md:px-6 h-[56px] min-h-[56px] text-white flex items-center justify-between gap-2 sm:gap-3 shadow-lg print:hidden backdrop-blur-md overflow-x-clip">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div
            onClick={() => {
              clearAllActiveHistoricalRecords();
              setView('dashboard');
              scrollPageToTop();
            }}
            className="flex items-center cursor-pointer hover:opacity-90 transition-opacity py-1 shrink-0"
          >
            <CometBrandLogo
              variant="compact"
              tone="dark"
              className="h-8 sm:h-9 w-auto shrink-0"
            />
          </div>

          {activeCompanyHeader && (
            <div className="hidden md:flex items-center pl-3 border-l border-white/15 min-w-0">
              <div className="min-w-0">
                <div
                  style={{ fontFamily: FONT }}
                  className="text-xs lg:text-sm font-bold text-white leading-tight truncate max-w-[140px] lg:max-w-[240px] xl:max-w-[320px]"
                >
                  {activeCompanyHeader.name}
                </div>
                <div className="hidden xl:flex items-center gap-1.5 text-[11px] text-white/70 font-mono tabular-nums whitespace-nowrap leading-tight">
                  <span>Código: {activeCompanyHeader.accessCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>CNPJ: {activeCompanyHeader.cnpj || 'Cadastrado'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Módulos Selector, Central de Relatórios, Conta, Tema & Tela Cheia (Lado Direito) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {currentUser && (
            <button
              type="button"
              onClick={handleOpenReportsCenter}
              title="Abrir Central Integrada de Relatórios"
              aria-label="Central de Relatórios"
              className={`px-2 sm:px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 border ${
                view === 'reports_center'
                  ? 'bg-[#F26522] border-[#F26522] text-white shadow-sm'
                  : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline">Central de Relatórios</span>
              <span className="hidden sm:inline xl:hidden">Relatórios</span>
            </button>
          )}

          {/* Quick Module Switcher (Exclusivo para Modo Demonstração — sem Admin) */}
          {isDemoActive && (
            <div className="flex items-center bg-white/10 p-0.5 sm:p-1 rounded-xl border border-white/10 text-xs shrink-0">
              <button
                onClick={() => handleSwitchRole('pessoal')}
                title="Trocar para módulo Pessoal"
                aria-label="Módulo Pessoal"
                className={`px-1.5 sm:px-2 lg:px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                  currentUser?.role !== 'empresa'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">Pessoal</span>
              </button>
              <button
                onClick={() => handleSwitchRole('empresa')}
                title="Trocar para módulo Empresa"
                aria-label="Módulo Empresa"
                className={`px-1.5 sm:px-2 lg:px-2.5 py-1 rounded-lg font-bold transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 ${
                  currentUser?.role === 'empresa'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden lg:inline">Empresa</span>
              </button>
            </div>
          )}

          <PWAInstallButton variant="navbar" />

          {/* Current User Badge & Login / Change Account */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-white transition-all cursor-pointer whitespace-nowrap shrink-0"
            title="Alternar módulo ou fazer login com outra conta"
          >
            <span className="font-semibold max-w-[110px] truncate hidden xl:inline">
              {currentUser?.name || 'Entrar'}
            </span>
            <span className="text-[10px] uppercase font-bold text-white/85">
              {currentUser?.role === 'admin' ? 'Master' : currentUser?.role === 'empresa' ? 'Emp.' : 'Pess.'}
            </span>
            <ChevronDown className="w-3 h-3 text-white/60 shrink-0" />
          </button>

          {/* Botão de Modo Claro / Modo Escuro */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 sm:p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer border border-white/15 flex items-center justify-center shrink-0"
            title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            aria-label={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-white" />
            )}
          </button>

          {/* Botão de expandir e recolher tela */}
          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden sm:flex p-1.5 sm:p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 active:scale-95 transition-all cursor-pointer border border-white/15 items-center justify-center shrink-0"
            title={isFullscreen ? 'Recolher tela' : 'Expandir tela'}
            aria-label={isFullscreen ? 'Recolher tela' : 'Expandir tela'}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-white" />
            ) : (
              <Maximize2 className="w-4 h-4 text-white" />
            )}
          </button>
        </div>
      </nav>
      )}

      {/* ── VIEW ROUTER ── */}
      <main ref={activeReportCaptureRef} className="flex-1">
        {/* OFERTAS OVERLAY (MANTÉM O IAN GLOBAL PERSISTENTE MONTADO) */}
        {isShowingOffersOverlay && currentUser && (
          <OffersScreen
            hideIan
            currentUser={currentUser}
            onContinueToSystem={() => {
              setShowOffersScreen(false);
              setView('dashboard');
              scrollPageToTop();
            }}
            onStartUnlockedTest={(tid) => {
              const norm = normalizeTestId(tid);
              setShowOffersScreen(false);
              if (norm === 'disc') {
                startAssessment(undefined, currentUser);
              } else {
                setView('dashboard');
                setAutoLaunchTestId(norm);
              }
              scrollPageToTop();
            }}
          />
        )}

        {/* RELATÓRIO HISTÓRICO ORIGINAL (MANTÉM O IAN GLOBAL E A BARRA DA CENTRAL MONTADOS) */}
        {!isShowingOffersOverlay && activeHistoricalRecord && renderActiveHistoricalReport()}

        {/* VIEW 0: CENTRAL INTEGRADA DE RELATÓRIOS */}
        {!isShowingOffersOverlay && !activeHistoricalRecord && view === 'reports_center' && currentUser && (
          <ReportsCenterView
            currentUser={currentUser}
            onOpenReport={openReportFromCenterPlaylist}
            onBackToDashboard={() => {
              setView('dashboard');
              scrollPageToTop();
            }}
            onStartNewAssessment={() => startAssessment()}
          />
        )}

        {/* VIEW 1: REPORT VIEW (Etapa 1A Gratuita = Natural 1 página | Completo = Relatório Integral) */}
        {!isShowingOffersOverlay && !activeHistoricalRecord && view === 'report' && activeReportScores && (
          <div className="w-full print:bg-white">
            {activeReportStage === 'natural_only' ? (
              <DiscNaturalFreeReport
                name={activeReportName}
                naturalScores={activeReportBreakdown?.natural || activeReportScores}
                breakdown={activeReportBreakdown}
                canContinueComplete={canUserAccessFullDisc(currentUser)}
                onContinueComplete={() => {
                  if (canUserAccessFullDisc(currentUser)) {
                    startAssessment(undefined, undefined, { mode: 'complete' });
                  } else {
                    setView('dashboard');
                    setShowOffersScreen(true);
                  }
                }}
                onRetakeNatural={() =>
                  startAssessment(undefined, undefined, {
                    mode: 'free_natural',
                    restartNatural: true,
                  })
                }
                onClose={handleCloseHistoricalReport}
              />
            ) : (
              <Report
                scores={activeReportScores}
                breakdown={activeReportBreakdown}
                name={activeReportName}
                onRetake={() => {
                  setActiveReportInitialTab(undefined);
                  setActiveReportOpenComplete(false);
                  setActiveDiscRecordId(undefined);
                  setReportCenterPlaylist([]);
                  setActiveReportPlaylistIndex(-1);
                  startAssessment(undefined, undefined, { mode: 'complete', restartNatural: true });
                }}
                strengthsResult={activeReportStrengths}
                consistency={activeReportConsistency}
                initialTab={activeReportInitialTab}
                initialCompleteMode={activeReportOpenComplete}
                onClose={handleCloseHistoricalReport}
              />
            )}
          </div>
        )}

        {/* VIEW 2: DASHBOARD VIEW (ADMIN / EMPRESA / PESSOAL) */}
        {!isShowingOffersOverlay && !activeHistoricalRecord && view === 'dashboard' && (
          <>
            {currentUser?.role === 'admin' && !isDemoActive && (
              <AdminDashboard
                hideIan
                currentUser={currentUser}
                onViewReport={handleViewHistoricalReport}
                onStartTest={() => startAssessment()}
                onTestInviteUrl={handleSimulateInviteUrl}
              />
            )}

            {currentUser?.role === 'empresa' && (
              <CompanyDashboard
                hideIan
                currentUser={currentUser}
                onViewReport={handleViewHistoricalReport}
                onStartTestAsEmployee={() => startAssessment(currentUser.companyId)}
                onTestInviteUrl={handleSimulateInviteUrl}
                onOpenOffers={() => setShowOffersScreen(true)}
              />
            )}

            {(currentUser?.role === 'pessoal' || (currentUser?.role === 'admin' && isDemoActive)) && (
              <PersonalDashboard
                hideIan
                currentUser={currentUser?.role === 'admin' ? DEMO_USERS.pessoal : currentUser}
                onStartDiscTest={() => startAssessment()}
                onViewReport={handleViewHistoricalReport}
                invitedCompanyName={invitedCompany?.name}
                onLogout={handleLogout}
                justUnlockedTestIds={justUnlockedTestIds}
                onDismissUnlockedBanner={() => setJustUnlockedTestIds([])}
                autoLaunchTestId={autoLaunchTestId}
                onAutoLaunchConsumed={() => setAutoLaunchTestId(null)}
                onOpenOffers={!isDemoActive ? () => setShowOffersScreen(true) : undefined}
                onOpenReportsCenter={handleOpenReportsCenter}
              />
            )}
          </>
        )}

        {/* VIEW 3: ASSESSMENT FLOW */}
        {view === 'assessment' && questions && (() => {
          const isCompactForcedView =
            discIntroDone && (phase === 'forced' || phase === 'adapted');
          return (
          <div
            className={`${
              isCompactForcedView ? 'h-dvh overflow-hidden' : 'min-h-dvh'
            } flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors`}
          >
            <AssessmentHeader
              testTitle={discConfig.shortTitle}
              subtitle={discConfig.subtitle}
              currentStep={discIntroDone ? doneQ : 0}
              totalSteps={totalQ}
              maxSeconds={discSessionMaxSeconds}
              secondsLeft={discSecondsLeft}
              timerActive={discIntroDone && timerOn && !discStatusModal}
              accentColor={discConfig.accentColor}
              showSubBanner={discIntroDone && !isCompactForcedView}
              onExit={() => {
                if (!discIntroDone) {
                  setView('dashboard');
                  scrollPageToTop();
                } else {
                  setDiscStatusModal('confirm_exit');
                }
              }}
            />

            {!discIntroDone ? (
              <AssessmentIntroCard
                config={
                  discLaunchMode === 'free_natural'
                    ? {
                        ...discConfig,
                        title: 'DISC — Perfil Natural (Etapa 1A Gratuita)',
                        shortTitle: 'DISC Natural',
                        subtitle: '24 grupos rápidos com explicação em cada palavra — sem retrabalho se fizer o completo',
                        estimatedMinutes: 8,
                        totalQuestions: 24,
                        blockCount: 1,
                        baseSeconds: 480,
                        maxSeconds: 624,
                        minElapsedSeconds: 192,
                        instructionBullets: [
                          'Responda pensando em como você realmente é no seu jeito espontâneo, sem pressão externa.',
                          'Cada palavra traz uma explicação curta para evitar dúvidas: marque 1 Mais (+) e 1 Menos (−).',
                          'Ao finalizar, você vê na hora o relatório gratuito de 1 página do seu Perfil Natural.',
                          'Se depois quiser o DISC Completo, suas 24 respostas já ficam salvas e você pula esta etapa.',
                        ],
                      }
                    : discConfig
                }
                participantName={currentUser?.name}
                completedBlockLabels={discSavedBlockLabels}
                onStart={() => {
                  scrollPageToTop();
                  handleBeginDiscQuiz();
                }}
                onCancel={() => {
                  setView('dashboard');
                  scrollPageToTop();
                }}
              />
            ) : (
              <div style={anim} className="flex-1 min-h-0 flex flex-col">
                <QuestionnaireShell
                  title={
                    discLaunchMode === 'free_natural'
                      ? 'DISC · Perfil Natural (Etapa 1A)'
                      : 'DISC & Forças de Liderança'
                  }
                  subtitle="Sua resposta é muito importante"
                  currentIndex={doneQ + 1}
                  totalItems={totalQ}
                  categoryTag={
                    phase === 'forced'
                      ? discLaunchMode === 'free_natural'
                        ? 'Etapa 1A · Perfil Natural (Gratuita)'
                        : 'Etapa 1A de 4 · Perfil Natural'
                      : phase === 'adapted'
                      ? 'Etapa 1B de 4 · Perfil Adaptado'
                      : phase === 'strengths'
                      ? `Etapa 2 de 4 · ${strengthsItems[strengthsItemIdx]?.blockTitle || 'Força & Liderança'}`
                      : 'Etapa 3 de 4 · Coerência'
                  }
                  participantName={currentUser?.name || participantName || 'Participante'}
                  accentColor={discConfig.accentColor}
                  questionStatuses={discQuestionStatuses}
                  onJumpToQuestion={handleJumpDiscQuestion}
                  compact={isCompactForcedView}
                  footerNav={
                    phase === 'forced' || phase === 'adapted' ? (() => {
                      const isNat = phase === 'forced';
                      const activeList = isNat ? questions.forced : questions.adaptedForced || [];
                      const activeIdx = isNat ? forcedIdx : adaptedIdx;
                      const activeWordList = activeList[activeIdx]?.words || [];
                      const isReady = Boolean(tempMost && tempLeast && tempMost !== tempLeast);
                      return (
                        <div className="flex flex-row items-center justify-between gap-2 sm:gap-4">
                          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={isNat ? prevForced : prevAdapted}
                              disabled={activeIdx === 0}
                              className="min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors whitespace-nowrap shrink-0"
                            >
                              ‹ Anterior
                            </button>
                            <div className="hidden md:flex items-center gap-2 text-xs min-w-0">
                              <span
                                className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                                  tempMost
                                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                }`}
                              >
                                <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>Mais: {tempMi !== null ? activeWordList[tempMi]?.w : '—'}</span>
                              </span>
                              <span
                                className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1.5 whitespace-nowrap ${
                                  tempLeast
                                    ? 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-200'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                }`}
                              >
                                <MinusCircle className="w-3.5 h-3.5 shrink-0" />
                                <span>Menos: {tempLi !== null ? activeWordList[tempLi]?.w : '—'}</span>
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={isNat ? submitForced : submitAdapted}
                            className={`min-h-[42px] px-4 sm:px-6 py-2 rounded-xl font-extrabold text-[11px] sm:text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                              isReady
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
                            }`}
                          >
                            {activeIdx + 1 < activeList.length
                              ? isReady
                                ? 'Próximo ›'
                                : 'Pular / Próx. ›'
                              : isNat
                              ? discLaunchMode === 'free_natural'
                                ? 'Ver Resultado ›'
                                : 'Ir ao Adaptado ›'
                              : 'Salvar e Avançar ›'}
                          </button>
                        </div>
                      );
                    })() : phase === 'strengths' ? (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={prevStrengths}
                            disabled={strengthsItemIdx === 0}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            ‹ Anterior
                          </button>
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                            Item {strengthsItemIdx + 1} de {strengthsItems.length} da Etapa 2
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={submitStrengths}
                          className={`w-full sm:w-auto px-7 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                            isDiscQuestionAnswered(doneQ)
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          {strengthsItemIdx + 1 < strengthsItems.length
                            ? isDiscQuestionAnswered(doneQ)
                              ? 'Próxima Pergunta ›'
                              : 'Pular / Próxima ›'
                            : 'Salvar Etapa 2 e Avançar ›'}
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={prevAgree}
                            disabled={agreeIdx === 0}
                            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                          >
                            ‹ Anterior
                          </button>
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            {typeof agreeAns[questions.agree[agreeIdx]?.id] === 'number'
                              ? `Nota selecionada: ${agreeAns[questions.agree[agreeIdx].id]}`
                              : 'Selecione uma nota de 1 a 5'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={submitAgree}
                          className={`w-full sm:w-auto px-7 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                            typeof agreeAns[questions.agree[agreeIdx]?.id] === 'number'
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          {agreeIdx + 1 < questions.agree.length
                            ? typeof agreeAns[questions.agree[agreeIdx]?.id] === 'number'
                              ? 'Próxima Pergunta ›'
                              : 'Pular / Próxima ›'
                            : 'Concluir e Gerar Relatório ›'}
                        </button>
                      </div>
                    )
                  }
                >
                  {discValidationNotice && (
                    <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-semibold">
                      {discValidationNotice}
                    </div>
                  )}

                  {/* ETAPA 1A: PERFIL NATURAL (24 quadras em linhas horizontais com explicação) */}
                  {phase === 'forced' && questions.forced[forcedIdx] && (
                    <DiscForcedChoicePanel
                      mode="natural"
                      question={questions.forced[forcedIdx]}
                      currentIndex={forcedIdx}
                      totalInRound={questions.forced.length}
                      participantName={currentUser?.name || participantName}
                      selectedMost={tempMost}
                      selectedLeast={tempLeast}
                      selectedMi={tempMi}
                      selectedLi={tempLi}
                      onSelectMost={(w, p) => {
                        const isMost = tempMost === w.s || tempMi === p;
                        if (isMost) {
                          setTempMost(null);
                          setTempMi(null);
                        } else {
                          if (tempLeast === w.s || tempLi === p) {
                            setTempLeast(null);
                            setTempLi(null);
                          }
                          setTempMost(w.s);
                          setTempMi(p);
                        }
                      }}
                      onSelectLeast={(w, p) => {
                        const isLeast = tempLeast === w.s || tempLi === p;
                        if (isLeast) {
                          setTempLeast(null);
                          setTempLi(null);
                        } else {
                          if (tempMost === w.s || tempMi === p) {
                            setTempMost(null);
                            setTempMi(null);
                          }
                          setTempLeast(w.s);
                          setTempLi(p);
                        }
                      }}
                    />
                  )}

                  {/* ETAPA 1B: PERFIL ADAPTADO (24 quadras separadas em linhas horizontais com explicação) */}
                  {phase === 'adapted' && questions.adaptedForced?.[adaptedIdx] && (
                    <DiscForcedChoicePanel
                      mode="adapted"
                      question={questions.adaptedForced[adaptedIdx]}
                      currentIndex={adaptedIdx}
                      totalInRound={questions.adaptedForced.length}
                      participantName={currentUser?.name || participantName}
                      selectedMost={tempMost}
                      selectedLeast={tempLeast}
                      selectedMi={tempMi}
                      selectedLi={tempLi}
                      onSelectMost={(w, p) => {
                        const isMost = tempMost === w.s || tempMi === p;
                        if (isMost) {
                          setTempMost(null);
                          setTempMi(null);
                        } else {
                          if (tempLeast === w.s || tempLi === p) {
                            setTempLeast(null);
                            setTempLi(null);
                          }
                          setTempMost(w.s);
                          setTempMi(p);
                        }
                      }}
                      onSelectLeast={(w, p) => {
                        const isLeast = tempLeast === w.s || tempLi === p;
                        if (isLeast) {
                          setTempLeast(null);
                          setTempLi(null);
                        } else {
                          if (tempMost === w.s || tempMi === p) {
                            setTempMost(null);
                            setTempMi(null);
                          }
                          setTempLeast(w.s);
                          setTempLi(p);
                        }
                      }}
                    />
                  )}

                  {/* FASE 2: FORÇA & LIDERANÇA (1 AFIRMAÇÃO INDIVIDUAL POR VEZ) */}
                  {phase === 'strengths' && strengthsItems[strengthsItemIdx] && (() => {
                    const currentItem = strengthsItems[strengthsItemIdx];
                    const currentVal = strengthsAns[currentItem.blockId]?.ratings?.[currentItem.stmt.id];
                    return (
                      <div className="space-y-4 sm:space-y-5">
                        <div className="space-y-1.5 sm:space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            <span>{currentItem.blockTitle} · Afirmação {strengthsItemIdx + 1} de {strengthsItems.length}</span>
                            <span className="hidden sm:inline font-mono text-[11px] font-normal normal-case tracking-normal text-slate-400">
                              Atalhos: [1–5] · [← / →]
                            </span>
                          </div>
                          <h2 className="text-lg sm:text-2xl lg:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                            "{currentItem.stmt.text}"
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            Avalie de 1 (Discordo Totalmente) a 5 (Concordo Totalmente) conforme seu perfil natural.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
                          {[
                            { v: 1, label: 'Discordo Totalmente' },
                            { v: 2, label: 'Discordo' },
                            { v: 3, label: 'Neutro' },
                            { v: 4, label: 'Concordo' },
                            { v: 5, label: 'Concordo Totalmente' },
                          ].map((opt) => {
                            const isSelected = currentVal === opt.v;
                            return (
                              <button
                                key={opt.v}
                                type="button"
                                onClick={() => handleSelectStrengthsRating(opt.v)}
                                className={`py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 border-2 ${
                                  isSelected
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg scale-[1.01]'
                                    : 'bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-600'
                                }`}
                              >
                                <span className="text-lg sm:text-2xl font-black">{opt.v}</span>
                                <span className="text-xs font-semibold text-center leading-tight">
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* FASE 3: AUTOAVALIAÇÃO */}
                  {phase === 'agree' && (
                    <div className="space-y-4 sm:space-y-5">
                      <div>
                        <h2 className="text-lg sm:text-2xl lg:text-3xl font-black text-slate-900 dark:text-white leading-tight mb-1.5">
                          "{questions.agree[agreeIdx].stmt}"
                        </h2>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            O quanto esta afirmação descreve você com precisão? Selecione na escala de 1 a 5.
                          </p>
                          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                            Atalhos: [1–5] · [← / →]
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
                        {[1, 2, 3, 4, 5].map((v) => {
                          const currentVal = agreeAns[questions.agree[agreeIdx]?.id];
                          const sel = currentVal === v;
                          const rColors = ['#C0392B', '#E67E22', '#64748b', '#10b981', '#1E8449'];
                          const rLabels = ['Discordo\nTotalmente', 'Discordo', 'Neutro', 'Concordo', 'Concordo\nTotalmente'];
                          const btnColor = rColors[v - 1];

                          return (
                            <button
                              key={v}
                              type="button"
                              onClick={() => handleSelectAgree(v)}
                              style={{
                                backgroundColor: sel ? btnColor : undefined,
                                borderColor: sel ? btnColor : undefined,
                              }}
                              className={`text-center cursor-pointer py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 transition-all duration-150 flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 ${
                                sel
                                  ? 'text-white shadow-md scale-[1.01]'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              <div className={`text-lg sm:text-2xl font-extrabold ${sel ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>
                                {v}
                              </div>
                              <div className={`text-xs font-bold whitespace-pre-line leading-tight text-center ${sel ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                {rLabels[v - 1]}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </QuestionnaireShell>
              </div>
            )}

            <AssessmentStatusModal
              status={discStatusModal}
              testTitle={discConfig.title}
              elapsedSeconds={discTooFastInfo.elapsed}
              minRequiredSeconds={discTooFastInfo.minReq}
              hasSavedBlocks={discSavedBlockLabels.length > 0}
              onRestart={handleRestartCurrentDiscSession}
              onResume={() => setDiscStatusModal(null)}
              onExit={() => {
                setDiscStatusModal(null);
                setTimerOn(false);
                setView('dashboard');
                scrollPageToTop();
              }}
            />
          </div>
          );
        })()}
      </main>

      {/* BARRA INTEGRADA PERMANENTE DA CENTRAL DE RELATÓRIOS (CROSS-AREA PREV/NEXT + SUMÁRIO) */}
      {isShowingReport && currentCenterEntry && (
        <ReportCenterNavBar
          currentEntry={currentCenterEntry}
          currentIndex={activeReportPlaylistIndex}
          totalCount={reportCenterPlaylist.length}
          onBackToSummary={handleCloseHistoricalReport}
          onPrev={() => {
            if (activeReportPlaylistIndex > 0) {
              const prevIdx = activeReportPlaylistIndex - 1;
              openReportFromCenterPlaylist(
                reportCenterPlaylist[prevIdx],
                reportCenterPlaylist,
                prevIdx
              );
            }
          }}
          onNext={() => {
            if (activeReportPlaylistIndex < reportCenterPlaylist.length - 1) {
              const nextIdx = activeReportPlaylistIndex + 1;
              openReportFromCenterPlaylist(
                reportCenterPlaylist[nextIdx],
                reportCenterPlaylist,
                nextIdx
              );
            }
          }}
        />
      )}

      {/* PROMPT PARA SALVAR CÓPIA LOCAL AO ABRIR/CONCLUIR RELATÓRIO PELO LINK DA EMPRESA */}
      {isShowingReport && activeInviteMeta && (
        <SaveLocalCopyPrompt
          open={showSaveLocalCopyPrompt}
          participantName={activeReportName || currentUser?.name}
          companyName={activeInviteMeta.companyName}
          isSaving={isSavingLocalCopy}
          onDismiss={() => setShowSaveLocalCopyPrompt(false)}
          onSaveCopy={() => {
            if (!activeReportCaptureRef.current) return;
            setIsSavingLocalCopy(true);
            let handled = false;
            const finish = () => {
              setIsSavingLocalCopy(false);
              setShowSaveLocalCopyPrompt(false);
            };
            window.dispatchEvent(
              new CustomEvent('comet-request-full-html-export', {
                detail: {
                  markHandled: () => {
                    handled = true;
                  },
                  onDone: finish,
                },
              })
            );
            if (!handled) {
              try {
                const title =
                  activeHistoricalRecord?.testTitle ||
                  (activeReportScores ? 'Relatório Completo DISC' : 'Relatório Assessment COMET');
                exportHtmlReport({
                  activeUser: {
                    name:
                      activeReportName ||
                      activeHistoricalRecord?.participantName ||
                      currentUser?.name ||
                      'Participante',
                  },
                  generationDate: new Date().toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  }),
                  reportContainerElement: activeReportCaptureRef.current,
                  reportTitle: title,
                  testId: activeHistoricalRecord?.testType || (activeReportScores ? 'disc' : undefined),
                });
              } finally {
                finish();
              }
            }
          }}
        />
      )}

      {/* IAN GLOBAL PERSISTENTE EM TODO O SISTEMA (CONTINUIDADE REAL DE CONVERSA & CONTEXTO) */}
      {currentUser && !activeInviteMeta && (
        <IanWorkspace
          floatingOnly
          currentUser={currentUser}
          companyId={currentUser.role === 'empresa' ? currentUser.companyId : undefined}
          suppressAutoOpen={
            view === 'assessment' ||
            Boolean(autoLaunchTestId || justUnlockedTestIds.length > 0)
          }
          navigationContext={globalIanNavigationContext}
          onViewReport={(rec, options) => handleViewHistoricalReport(rec, options)}
          onLaunchTest={(tid) => {
            clearAllActiveHistoricalRecords();
            setShowOffersScreen(false);
            if (tid === 'disc') {
              startAssessment();
            } else {
              setView('dashboard');
              setAutoLaunchTestId(tid);
            }
          }}
          onOpenMyResults={() => {
            clearAllActiveHistoricalRecords();
            setShowOffersScreen(false);
            setView('reports_center');
          }}
          onOpenReportCenter={handleOpenReportsCenter}
          onOpenOffers={!isDemoActive ? () => {
            clearAllActiveHistoricalRecords();
            setView('dashboard');
            setShowOffersScreen(true);
          } : undefined}
        />
      )}
      <OfflineIndicator />
      <PWAInstallPopup />
      <CloudAutoUpdateToast />
      <SubmissionStatusToast />
      {exitConfirmModalEl}
    </div>
  );
}
