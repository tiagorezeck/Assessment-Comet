import React, { useState, useEffect } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { AUTH_STORE_EVENT, getStoredTests, saveCompletedTest } from '../auth/authStore';
import { scrollPageToTop } from '../../utils/scrollTop';
import { FONT, SANS } from '../../data/discData';
import {
  Users,
  GitBranch,
  Brain,
  HeartPulse,
  Compass,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Award,
  FileText,
  User,
  LogOut,
  Info,
  RotateCcw,
  Building2,
  ChevronRight,
  X,
  Check,
  ShieldCheck,
  Flame,
  Milestone,
  Target,
  Compass as CompassIcon,
  ShoppingBag,
  Gift,
  Play,
  Lock,
  FileSpreadsheet,
  Smartphone,
} from 'lucide-react';
import { WorkspaceSyncPanel } from '../../components/pwa/WorkspaceSyncPanel';
import { InstrumentModal } from './InstrumentModal';
import { MyResultsModal } from './MyResultsModal';
import { TestEmblem, EmblemState } from './TestEmblem';
import { PhaseDetailModal } from './PhaseDetailModal';
import { PersonalStoreModal } from './PersonalStoreModal';
import { UnifiedPdiCard } from '../../components/personal/UnifiedPdiCard';
import { RetestComparisonCard } from '../../components/personal/RetestComparisonCard';
import { Profile360Modal } from '../../components/personal/Profile360Modal';
import {
  IanNavigationContext,
  IanWorkspace,
  clearIanLiveBridge,
  registerIanLiveBridge,
} from '../ian';
import { AVAILABLE_TESTS, getTestDefinition } from '../tests/registry';
import {
  isBonusAreaVisibleForUser,
  isTestUnlockedForUser,
  LICENSING_EVENT,
  normalizeTestId,
} from '../auth/licensingStore';
import { FINANCIAL_EVENT } from '../auth/financialStore';
import { USERS_ADMIN_EVENT } from '../auth/userAdminStore';
import { getUserPaymentAccessStatus } from '../auth/paymentAccessStore';
import { exportCompletedTestsToExcel } from '../database/localFolderBackupService';
import TemperamentModule from '../temperamentos/original/TemperamentModule';
import { ScarfModule } from '../scarf';
import { TKIModule } from '../tki';
import { SEIModule } from '../sei';
import { LiderancaModule } from '../lideranca';
import { BigFiveModule } from '../bigfive';
import { YSQModule } from '../ysq';
import { ApegoModule } from '../apego';
import { TriadeModule } from '../triade';
import { MentalidadeModule } from '../mentalidade';
import { MindsetTopModule } from '../mindset_top';
import { SabotadoresModule } from '../sabotadores';
import { AncorasModule } from '../ancoras';
import { IEModule } from '../ie';
import { DERSModule } from '../ders';
import { PEAPModule } from '../peap';
import { PERMAModule } from '../perma';
import { TCIModule } from '../tci';
import { KTSModule } from '../kts';
import { ReacaoModule } from '../reacao';
import { EneagramaModule } from '../eneagrama';
import { OrigemDiscModule } from '../origem_disc';
import { RodaVidaCompetenciasModule } from '../roda_vida_competencias';
import {
  BonusTestRunner,
  BonusMultiBlockRunner,
  BonusReportView,
  ProfessionalGateModal,
  getBatteryById,
  getBonusInstrumentById,
  getBonusInstrumentByCometId,
  getProfessionalAccessState,
  getUnifiedBonusDisplayItems,
  saveProfessionalAccessState,
  toCometBonusTestId,
  type BonusBlockBatterySpec,
  type InstrumentCatalogEntry,
} from '../bonus';
import {
  clearActiveRunner,
  loadActiveRunner,
  saveActiveRunner,
  type ResumableRunner,
} from '../../utils/resumeState';

interface PersonalDashboardProps {
  currentUser: AuthUser;
  onStartDiscTest: () => void;
  onViewReport: (record: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
  invitedCompanyName?: string;
  onLogout?: () => void;
  justUnlockedTestIds?: string[];
  onDismissUnlockedBanner?: () => void;
  autoLaunchTestId?: string | null;
  onAutoLaunchConsumed?: () => void;
  onOpenOffers?: () => void;
  onOpenReportsCenter?: () => void;
  hideIan?: boolean;
}

export interface TrackPhase {
  id: string;
  trackId: string;
  trackName: string;
  phaseNumber: string;
  stepIndex: number;
  trackDesc: string;
  badgeLabel: string;
  icon: React.ReactNode;
  accentColor: string;
  accentBg: string;
  accentGlow: string;
  testName: string;
  estimatedMinutes: number;
  testDesc: string;
  methodologyInfo: string;
  unlockRequirement?: string;
}

export const PersonalDashboard: React.FC<PersonalDashboardProps> = ({
  currentUser,
  onStartDiscTest,
  onViewReport,
  invitedCompanyName,
  onLogout,
  justUnlockedTestIds = [],
  onDismissUnlockedBanner,
  autoLaunchTestId,
  onAutoLaunchConsumed,
  onOpenOffers,
  onOpenReportsCenter,
  hideIan = false,
}) => {
  const [tests, setTests] = useState<CompletedTestRecord[]>(() => getStoredTests());
  const bridgeHandlersRef = React.useRef<{
    onViewReport: (rec: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
    onOpenPdi: (rec?: CompletedTestRecord) => void;
    onOpenArea: (areaId: string) => void;
    onLaunchTest: (tid: string) => void;
    onOpenMyResults: () => void;
    onOpenReportCenter?: () => void;
    onNavigateSection: (sec: string) => void;
    onOpenOffers: (tid?: string) => void;
    onOpenProfile360?: () => void;
  } | null>(null);
  const [activeInstrumentId, setActiveInstrumentId] = useState<string | null>(null);
  const [showMyResultsModal, setShowMyResultsModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showAchievementsModal, setShowAchievementsModal] = useState(false);
  const [showStoreModal, setShowStoreModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showProfile360Modal, setShowProfile360Modal] = useState(false);
  const [storeHighlightTestId, setStoreHighlightTestId] = useState<string | null>(null);
  const [activeInfoModal, setActiveInfoModal] = useState<TrackPhase | null>(null);
  const [focusedTrackId, setFocusedTrackId] = useState<string>('disc');
  const [selectedPhaseForModal, setSelectedPhaseForModal] = useState<string | null>(null);
  const [viewingTemperamentoRecord, setViewingTemperamentoRecord] = useState<CompletedTestRecord | null>(null);
  const [viewingScarfRecord, setViewingScarfRecord] = useState<CompletedTestRecord | null>(null);
  const [showScarfRunner, setShowScarfRunner] = useState(false);
  const [viewingTKIRecord, setViewingTKIRecord] = useState<CompletedTestRecord | null>(null);
  const [showTKIRunner, setShowTKIRunner] = useState(false);
  const [viewingSEIRecord, setViewingSEIRecord] = useState<CompletedTestRecord | null>(null);
  const [showSEIRunner, setShowSEIRunner] = useState(false);
  const [viewingLiderancaRecord, setViewingLiderancaRecord] = useState<CompletedTestRecord | null>(null);
  const [showLiderancaRunner, setShowLiderancaRunner] = useState(false);
  const [viewingBigFiveRecord, setViewingBigFiveRecord] = useState<CompletedTestRecord | null>(null);
  const [showBigFiveRunner, setShowBigFiveRunner] = useState(false);
  const [viewingYSQRecord, setViewingYSQRecord] = useState<CompletedTestRecord | null>(null);
  const [showYSQRunner, setShowYSQRunner] = useState(false);
  const [viewingApegoRecord, setViewingApegoRecord] = useState<CompletedTestRecord | null>(null);
  const [showApegoRunner, setShowApegoRunner] = useState(false);
  const [viewingTriadeRecord, setViewingTriadeRecord] = useState<CompletedTestRecord | null>(null);
  const [showTriadeRunner, setShowTriadeRunner] = useState(false);
  const [viewingMentalidadeRecord, setViewingMentalidadeRecord] = useState<CompletedTestRecord | null>(null);
  const [showMentalidadeRunner, setShowMentalidadeRunner] = useState(false);
  const [viewingMindsetTopRecord, setViewingMindsetTopRecord] = useState<CompletedTestRecord | null>(null);
  const [showMindsetTopRunner, setShowMindsetTopRunner] = useState(false);
  const [viewingSabotadoresRecord, setViewingSabotadoresRecord] = useState<CompletedTestRecord | null>(null);
  const [showSabotadoresRunner, setShowSabotadoresRunner] = useState(false);
  const [viewingAncorasRecord, setViewingAncorasRecord] = useState<CompletedTestRecord | null>(null);
  const [showAncorasRunner, setShowAncorasRunner] = useState(false);
  const [viewingIERecord, setViewingIERecord] = useState<CompletedTestRecord | null>(null);
  const [showIERunner, setShowIERunner] = useState(false);
  const [viewingDERSRecord, setViewingDERSRecord] = useState<CompletedTestRecord | null>(null);
  const [showDERSRunner, setShowDERSRunner] = useState(false);
  const [viewingPEAPRecord, setViewingPEAPRecord] = useState<CompletedTestRecord | null>(null);
  const [showPEAPRunner, setShowPEAPRunner] = useState(false);
  const [viewingPERMARecord, setViewingPERMARecord] = useState<CompletedTestRecord | null>(null);
  const [showPERMARunner, setShowPERMARunner] = useState(false);
  const [viewingTCIRecord, setViewingTCIRecord] = useState<CompletedTestRecord | null>(null);
  const [showTCIRunner, setShowTCIRunner] = useState(false);
  const [viewingKTSRecord, setViewingKTSRecord] = useState<CompletedTestRecord | null>(null);
  const [showKTSRunner, setShowKTSRunner] = useState(false);
  const [viewingReacaoRecord, setViewingReacaoRecord] = useState<CompletedTestRecord | null>(null);
  const [showReacaoRunner, setShowReacaoRunner] = useState(false);
  const [viewingEneagramaRecord, setViewingEneagramaRecord] = useState<CompletedTestRecord | null>(null);
  const [showEneagramaRunner, setShowEneagramaRunner] = useState(false);
  const [viewingOrigemDiscRecord, setViewingOrigemDiscRecord] = useState<CompletedTestRecord | null>(null);
  const [showOrigemDiscRunner, setShowOrigemDiscRunner] = useState(false);
  const [viewingRodaVidaCompetenciasRecord, setViewingRodaVidaCompetenciasRecord] = useState<CompletedTestRecord | null>(null);
  const [showRodaVidaCompetenciasRunner, setShowRodaVidaCompetenciasRunner] = useState(false);
  const [activeBonusInstrument, setActiveBonusInstrument] = useState<InstrumentCatalogEntry | null>(null);
  const [activeBonusBattery, setActiveBonusBattery] = useState<BonusBlockBatterySpec | null>(null);
  const [viewingBonusRecord, setViewingBonusRecord] = useState<CompletedTestRecord | null>(null);
  const [bonusGateEntry, setBonusGateEntry] = useState<InstrumentCatalogEntry | null>(null);
  const [bonusBatteryGate, setBonusBatteryGate] = useState<BonusBlockBatterySpec | null>(null);
  const [licensingTick, setLicensingTick] = useState(0);
  const [justCompletedTestId, setJustCompletedTestId] = useState<string | undefined>(undefined);
  const prevTestsCountRef = React.useRef<number>(tests.length);
  const runnerRestoredRef = React.useRef<boolean>(false);

  useEffect(() => {
    const handler = () => setLicensingTick((t) => t + 1);
    const refreshTests = () => {
      const updated = getStoredTests();
      if (updated.length > prevTestsCountRef.current) {
        const newest = [...updated].sort(
          (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        )[0];
        if (newest && newest.participantId === currentUser.id) {
          setJustCompletedTestId((newest.testType || 'disc').toLowerCase());
        }
      }
      prevTestsCountRef.current = updated.length;
      setTests(updated);
      setLicensingTick((t) => t + 1);
    };
    window.addEventListener(LICENSING_EVENT, handler);
    window.addEventListener(FINANCIAL_EVENT, handler);
    window.addEventListener(USERS_ADMIN_EVENT, handler);
    window.addEventListener(AUTH_STORE_EVENT, refreshTests);
    window.addEventListener('storage', refreshTests);
    return () => {
      window.removeEventListener(LICENSING_EVENT, handler);
      window.removeEventListener(FINANCIAL_EVENT, handler);
      window.removeEventListener(USERS_ADMIN_EVENT, handler);
      window.removeEventListener(AUTH_STORE_EVENT, refreshTests);
      window.removeEventListener('storage', refreshTests);
    };
  }, [currentUser.id]);

  const showBonusArea = React.useMemo(
    () => isBonusAreaVisibleForUser(currentUser),
    [currentUser, licensingTick]
  );

  const paymentAccess = React.useMemo(
    () => getUserPaymentAccessStatus(currentUser),
    [currentUser, licensingTick]
  );
  const isReadOnlyLocalMode = paymentAccess.isReadOnlyLocalMode;

  // Restaura automaticamente o teste que estava aberto caso o app/PWA tenha recarregado (ex.: ligação no celular)
  useEffect(() => {
    if (runnerRestoredRef.current) return;
    runnerRestoredRef.current = true;
    if (autoLaunchTestId || isReadOnlyLocalMode) return;
    const saved = loadActiveRunner(currentUser.id);
    if (!saved) return;

    if (saved.kind === 'instrument') {
      setActiveInstrumentId(saved.id);
    } else if (saved.kind === 'bonus_instrument') {
      const entry = getBonusInstrumentById(saved.id);
      if (entry && entry.activeConfig) {
        setActiveBonusInstrument(entry);
      } else {
        clearActiveRunner(currentUser.id);
      }
    } else if (saved.kind === 'bonus_battery') {
      const bat = getBatteryById(saved.id);
      if (bat) {
        setActiveBonusBattery(bat);
      } else {
        clearActiveRunner(currentUser.id);
      }
    } else if (saved.kind === 'runner') {
      switch (saved.name) {
        case 'scarf': setShowScarfRunner(true); break;
        case 'tki': setShowTKIRunner(true); break;
        case 'sei': setShowSEIRunner(true); break;
        case 'lideranca': setShowLiderancaRunner(true); break;
        case 'bigfive': setShowBigFiveRunner(true); break;
        case 'ysq': setShowYSQRunner(true); break;
        case 'apego': setShowApegoRunner(true); break;
        case 'triade': setShowTriadeRunner(true); break;
        case 'mentalidade': setShowMentalidadeRunner(true); break;
        case 'mindset_top': setShowMindsetTopRunner(true); break;
        case 'sabotadores': setShowSabotadoresRunner(true); break;
        case 'ancoras': setShowAncorasRunner(true); break;
        case 'ie': setShowIERunner(true); break;
        case 'ders': setShowDERSRunner(true); break;
        case 'peap': setShowPEAPRunner(true); break;
        case 'perma': setShowPERMARunner(true); break;
        case 'tci': setShowTCIRunner(true); break;
        case 'kts': setShowKTSRunner(true); break;
        case 'reacao': setShowReacaoRunner(true); break;
        case 'eneagrama': setShowEneagramaRunner(true); break;
        case 'origem_disc': setShowOrigemDiscRunner(true); break;
        case 'roda_vida_competencias': setShowRodaVidaCompetenciasRunner(true); break;
        default: clearActiveRunner(currentUser.id);
      }
    }
  }, [currentUser.id, autoLaunchTestId, isReadOnlyLocalMode]);

  // Salva qual teste está aberto no momento para permitir retorno imediato
  useEffect(() => {
    if (!runnerRestoredRef.current) return;
    let current: ResumableRunner | null = null;
    if (activeInstrumentId) current = { kind: 'instrument', id: activeInstrumentId };
    else if (activeBonusInstrument) current = { kind: 'bonus_instrument', id: activeBonusInstrument.id };
    else if (activeBonusBattery) current = { kind: 'bonus_battery', id: activeBonusBattery.id };
    else if (showScarfRunner) current = { kind: 'runner', name: 'scarf' };
    else if (showTKIRunner) current = { kind: 'runner', name: 'tki' };
    else if (showSEIRunner) current = { kind: 'runner', name: 'sei' };
    else if (showLiderancaRunner) current = { kind: 'runner', name: 'lideranca' };
    else if (showBigFiveRunner) current = { kind: 'runner', name: 'bigfive' };
    else if (showYSQRunner) current = { kind: 'runner', name: 'ysq' };
    else if (showApegoRunner) current = { kind: 'runner', name: 'apego' };
    else if (showTriadeRunner) current = { kind: 'runner', name: 'triade' };
    else if (showMentalidadeRunner) current = { kind: 'runner', name: 'mentalidade' };
    else if (showMindsetTopRunner) current = { kind: 'runner', name: 'mindset_top' };
    else if (showSabotadoresRunner) current = { kind: 'runner', name: 'sabotadores' };
    else if (showAncorasRunner) current = { kind: 'runner', name: 'ancoras' };
    else if (showIERunner) current = { kind: 'runner', name: 'ie' };
    else if (showDERSRunner) current = { kind: 'runner', name: 'ders' };
    else if (showPEAPRunner) current = { kind: 'runner', name: 'peap' };
    else if (showPERMARunner) current = { kind: 'runner', name: 'perma' };
    else if (showTCIRunner) current = { kind: 'runner', name: 'tci' };
    else if (showKTSRunner) current = { kind: 'runner', name: 'kts' };
    else if (showReacaoRunner) current = { kind: 'runner', name: 'reacao' };
    else if (showEneagramaRunner) current = { kind: 'runner', name: 'eneagrama' };
    else if (showOrigemDiscRunner) current = { kind: 'runner', name: 'origem_disc' };
    else if (showRodaVidaCompetenciasRunner) current = { kind: 'runner', name: 'roda_vida_competencias' };

    saveActiveRunner(currentUser.id, current);
  }, [
    currentUser.id,
    activeInstrumentId,
    activeBonusInstrument,
    activeBonusBattery,
    showScarfRunner,
    showTKIRunner,
    showSEIRunner,
    showLiderancaRunner,
    showBigFiveRunner,
    showYSQRunner,
    showApegoRunner,
    showTriadeRunner,
    showMentalidadeRunner,
    showMindsetTopRunner,
    showSabotadoresRunner,
    showAncorasRunner,
    showIERunner,
    showDERSRunner,
    showPEAPRunner,
    showPERMARunner,
    showTCIRunner,
    showKTSRunner,
    showReacaoRunner,
    showEneagramaRunner,
    showOrigemDiscRunner,
    showRodaVidaCompetenciasRunner,
  ]);

  const isRunningAnyPersonalTest = Boolean(
    activeInstrumentId ||
      showScarfRunner ||
      showTKIRunner ||
      showSEIRunner ||
      showLiderancaRunner ||
      showBigFiveRunner ||
      showYSQRunner ||
      showApegoRunner ||
      showTriadeRunner ||
      showMentalidadeRunner ||
      showMindsetTopRunner ||
      showSabotadoresRunner ||
      showAncorasRunner ||
      showIERunner ||
      showDERSRunner ||
      showPEAPRunner ||
      showPERMARunner ||
      showTCIRunner ||
      showKTSRunner ||
      showReacaoRunner ||
      showEneagramaRunner ||
      showOrigemDiscRunner ||
      showRodaVidaCompetenciasRunner ||
      activeBonusInstrument ||
      activeBonusBattery
  );

  const ianNavigationContext = React.useMemo<IanNavigationContext>(() => {
    let area: IanNavigationContext['area'] = 'dashboard';
    if (showStoreModal) area = 'offers';
    else if (selectedPhaseForModal === 'disc') area = 'disc';
    else if (selectedPhaseForModal === 'bigfive') area = 'origem';
    else if (selectedPhaseForModal === 'mapamental') area = 'mentalidade';
    else if (selectedPhaseForModal === 'ie') area = 'emocional';
    else if (selectedPhaseForModal === 'temperamento') area = 'temperamento';
    else if (selectedPhaseForModal === 'bonus_hub') area = 'bonus';
    else if (
      viewingIERecord ||
      viewingDERSRecord ||
      viewingPEAPRecord ||
      viewingPERMARecord ||
      viewingReacaoRecord
    ) {
      area = 'emocional';
    } else if (
      viewingBigFiveRecord ||
      viewingYSQRecord ||
      viewingApegoRecord ||
      viewingTriadeRecord ||
      viewingOrigemDiscRecord ||
      viewingEneagramaRecord
    ) {
      area = 'origem';
    } else if (
      viewingMentalidadeRecord ||
      viewingMindsetTopRecord ||
      viewingSabotadoresRecord ||
      viewingAncorasRecord
    ) {
      area = 'mentalidade';
    } else if (viewingTemperamentoRecord || viewingTCIRecord || viewingKTSRecord) {
      area = 'temperamento';
    } else if (viewingScarfRecord || viewingTKIRecord || viewingSEIRecord || viewingLiderancaRecord) {
      area = 'disc';
    } else if (viewingBonusRecord) {
      area = 'bonus';
    }

    return {
      area,
      testId: showStoreModal ? storeHighlightTestId || undefined : selectedPhaseForModal || undefined,
      isRunningTest: isRunningAnyPersonalTest,
      isViewingReport: Boolean(
        viewingTemperamentoRecord ||
          viewingScarfRecord ||
          viewingTKIRecord ||
          viewingSEIRecord ||
          viewingLiderancaRecord ||
          viewingBigFiveRecord ||
          viewingYSQRecord ||
          viewingApegoRecord ||
          viewingTriadeRecord ||
          viewingMentalidadeRecord ||
          viewingMindsetTopRecord ||
          viewingSabotadoresRecord ||
          viewingAncorasRecord ||
          viewingIERecord ||
          viewingDERSRecord ||
          viewingPEAPRecord ||
          viewingPERMARecord ||
          viewingTCIRecord ||
          viewingKTSRecord ||
          viewingReacaoRecord ||
          viewingEneagramaRecord ||
          viewingOrigemDiscRecord ||
          viewingRodaVidaCompetenciasRecord ||
          viewingBonusRecord
      ),
      justCompletedTestId,
    };
  }, [
    showStoreModal,
    storeHighlightTestId,
    selectedPhaseForModal,
    isRunningAnyPersonalTest,
    justCompletedTestId,
    viewingTemperamentoRecord,
    viewingScarfRecord,
    viewingTKIRecord,
    viewingSEIRecord,
    viewingLiderancaRecord,
    viewingBigFiveRecord,
    viewingYSQRecord,
    viewingApegoRecord,
    viewingTriadeRecord,
    viewingMentalidadeRecord,
    viewingMindsetTopRecord,
    viewingSabotadoresRecord,
    viewingAncorasRecord,
    viewingIERecord,
    viewingDERSRecord,
    viewingPEAPRecord,
    viewingPERMARecord,
    viewingTCIRecord,
    viewingKTSRecord,
    viewingReacaoRecord,
    viewingEneagramaRecord,
    viewingOrigemDiscRecord,
    viewingRodaVidaCompetenciasRecord,
    viewingBonusRecord,
  ]);

  const hasOpenOverlay = Boolean(
    activeInstrumentId ||
      showMyResultsModal ||
      showProfileModal ||
      showAchievementsModal ||
      activeInfoModal ||
      selectedPhaseForModal ||
      viewingTemperamentoRecord ||
      viewingScarfRecord ||
      showScarfRunner ||
      viewingTKIRecord ||
      showTKIRunner ||
      viewingSEIRecord ||
      showSEIRunner ||
      viewingLiderancaRecord ||
      showLiderancaRunner ||
      viewingBigFiveRecord ||
      showBigFiveRunner ||
      viewingYSQRecord ||
      showYSQRunner ||
      viewingApegoRecord ||
      showApegoRunner ||
      viewingTriadeRecord ||
      showTriadeRunner ||
      viewingMentalidadeRecord ||
      showMentalidadeRunner ||
      viewingMindsetTopRecord ||
      showMindsetTopRunner ||
      viewingSabotadoresRecord ||
      showSabotadoresRunner ||
      viewingAncorasRecord ||
      showAncorasRunner ||
      viewingIERecord ||
      showIERunner ||
      viewingDERSRecord ||
      showDERSRunner ||
      viewingPEAPRecord ||
      showPEAPRunner ||
      viewingPERMARecord ||
      showPERMARunner ||
      viewingTCIRecord ||
      showTCIRunner ||
      viewingKTSRecord ||
      showKTSRunner ||
      viewingReacaoRecord ||
      showReacaoRunner ||
      viewingEneagramaRecord ||
      showEneagramaRunner ||
      viewingOrigemDiscRecord ||
      showOrigemDiscRunner ||
      viewingRodaVidaCompetenciasRecord ||
      showRodaVidaCompetenciasRunner ||
      activeBonusInstrument ||
      activeBonusBattery ||
      viewingBonusRecord ||
      bonusGateEntry ||
      bonusBatteryGate
  );

  useEffect(() => {
    scrollPageToTop();
  }, [hasOpenOverlay]);

  useEffect(() => {
    const onBack = (ev: Event) => {
      if (activeInfoModal) { ev.preventDefault(); setActiveInfoModal(null); return; }
      if (showProfile360Modal) { ev.preventDefault(); setShowProfile360Modal(false); return; }
      if (showStoreModal) { ev.preventDefault(); setShowStoreModal(false); return; }
      if (showSyncModal) { ev.preventDefault(); setShowSyncModal(false); return; }
      if (showAchievementsModal) { ev.preventDefault(); setShowAchievementsModal(false); return; }
      if (showProfileModal) { ev.preventDefault(); setShowProfileModal(false); return; }
      if (showMyResultsModal) { ev.preventDefault(); setShowMyResultsModal(false); return; }
      if (activeInstrumentId) { ev.preventDefault(); setActiveInstrumentId(null); return; }
      if (selectedPhaseForModal) { ev.preventDefault(); setSelectedPhaseForModal(null); return; }
      if (viewingTemperamentoRecord) { ev.preventDefault(); setViewingTemperamentoRecord(null); return; }
      if (viewingScarfRecord) { ev.preventDefault(); setViewingScarfRecord(null); return; }
      if (viewingTKIRecord) { ev.preventDefault(); setViewingTKIRecord(null); return; }
      if (viewingSEIRecord) { ev.preventDefault(); setViewingSEIRecord(null); return; }
      if (viewingLiderancaRecord) { ev.preventDefault(); setViewingLiderancaRecord(null); return; }
      if (viewingBigFiveRecord) { ev.preventDefault(); setViewingBigFiveRecord(null); return; }
      if (viewingYSQRecord) { ev.preventDefault(); setViewingYSQRecord(null); return; }
      if (viewingApegoRecord) { ev.preventDefault(); setViewingApegoRecord(null); return; }
      if (viewingTriadeRecord) { ev.preventDefault(); setViewingTriadeRecord(null); return; }
      if (viewingMentalidadeRecord) { ev.preventDefault(); setViewingMentalidadeRecord(null); return; }
      if (viewingMindsetTopRecord) { ev.preventDefault(); setViewingMindsetTopRecord(null); return; }
      if (viewingSabotadoresRecord) { ev.preventDefault(); setViewingSabotadoresRecord(null); return; }
      if (viewingAncorasRecord) { ev.preventDefault(); setViewingAncorasRecord(null); return; }
      if (viewingIERecord) { ev.preventDefault(); setViewingIERecord(null); return; }
      if (viewingDERSRecord) { ev.preventDefault(); setViewingDERSRecord(null); return; }
      if (viewingPEAPRecord) { ev.preventDefault(); setViewingPEAPRecord(null); return; }
      if (viewingPERMARecord) { ev.preventDefault(); setViewingPERMARecord(null); return; }
      if (viewingTCIRecord) { ev.preventDefault(); setViewingTCIRecord(null); return; }
      if (viewingKTSRecord) { ev.preventDefault(); setViewingKTSRecord(null); return; }
      if (viewingReacaoRecord) { ev.preventDefault(); setViewingReacaoRecord(null); return; }
      if (viewingEneagramaRecord) { ev.preventDefault(); setViewingEneagramaRecord(null); return; }
      if (viewingOrigemDiscRecord) { ev.preventDefault(); setViewingOrigemDiscRecord(null); return; }
      if (viewingRodaVidaCompetenciasRecord) { ev.preventDefault(); setViewingRodaVidaCompetenciasRecord(null); return; }
      if (viewingBonusRecord) { ev.preventDefault(); setViewingBonusRecord(null); return; }
    };
    window.addEventListener('comet-navigate-back', onBack);
    return () => window.removeEventListener('comet-navigate-back', onBack);
  }, [
    activeInfoModal,
    showProfile360Modal,
    showStoreModal,
    showSyncModal,
    showAchievementsModal,
    showProfileModal,
    showMyResultsModal,
    activeInstrumentId,
    selectedPhaseForModal,
    viewingTemperamentoRecord,
    viewingScarfRecord,
    viewingTKIRecord,
    viewingSEIRecord,
    viewingLiderancaRecord,
    viewingBigFiveRecord,
    viewingYSQRecord,
    viewingApegoRecord,
    viewingTriadeRecord,
    viewingMentalidadeRecord,
    viewingMindsetTopRecord,
    viewingSabotadoresRecord,
    viewingAncorasRecord,
    viewingIERecord,
    viewingDERSRecord,
    viewingPEAPRecord,
    viewingPERMARecord,
    viewingTCIRecord,
    viewingKTSRecord,
    viewingReacaoRecord,
    viewingEneagramaRecord,
    viewingOrigemDiscRecord,
    viewingRodaVidaCompetenciasRecord,
    viewingBonusRecord,
  ]);

  if (!currentUser) return null;

  // Filtra apenas os testes válidos deste participante
  const myTests = tests.filter(
    (t) =>
      t.participantId === currentUser.id ||
      (currentUser.email && t.participantEmail === currentUser.email) ||
      t.participantName === currentUser.name
  );

  // Mapeia o teste mais recente por tipo de instrumento com suporte a aliases
  const testsByType: Record<string, CompletedTestRecord> = {};
  const visibleBonusInstrumentIds = new Set(
    getUnifiedBonusDisplayItems().flatMap((u) => u.instrumentIds)
  );
  myTests.forEach((t) => {
    const primaryType = t.testType || 'disc';
    const assignType = (k: string) => {
      if (!testsByType[k] || new Date(t.completedAt) > new Date(testsByType[k].completedAt)) {
        testsByType[k] = t;
      }
    };
    assignType(primaryType);
    if (!t.bonusResult && !primaryType.startsWith('bonus_')) {
      if (primaryType === 'mindset' || primaryType === 'mindset_top' || t.id.includes('mindset')) {
        assignType('mindset_top');
        assignType('mindset');
      }
      if (primaryType === 'mapamental' || primaryType === 'mentalidade' || t.id.includes('mapamental') || t.id.includes('mentalidade')) {
        assignType('mapamental');
        assignType('mentalidade');
      }
      if (primaryType === 'eneagrama' || primaryType === 'enneagram' || t.id.includes('eneagram')) {
        assignType('eneagrama');
      }
      if (primaryType === 'origem_disc' || primaryType === 'origem-disc' || t.id.includes('origem_disc')) {
        assignType('origem_disc');
      }
      if (
        primaryType === 'roda_vida_competencias' ||
        primaryType === 'roda-vida-competencias' ||
        t.id.includes('roda_vida_competencias') ||
        Boolean(t.rodaVidaCompetenciasResult)
      ) {
        assignType('roda_vida_competencias');
      }
      if (t.id.includes('bigfive')) assignType('bigfive');
      if (t.id.includes('ysq')) assignType('ysq');
      if (t.id.includes('triade')) assignType('triade');
      if (t.id.includes('sabotadores')) assignType('sabotadores');
      if (t.id.includes('ancoras')) assignType('ancoras');
      if (t.id.includes('rec_ie_') || t.id === 'rec_carlos_ie' || Boolean(t.ieResult)) assignType('ie');
      if (t.id.includes('ders') || t.id.includes('rec_ders_')) assignType('ders');
      if (t.id.includes('peap') || t.id.includes('rec_peap_')) assignType('peap');
      if (t.id.includes('perma') || t.id.includes('rec_perma_')) assignType('perma');
      if (t.id.includes('tci') || t.id.includes('rec_tci_')) assignType('tci');
      if (t.id.includes('kts') || t.id.includes('rec_kts_')) assignType('kts');
      if (t.id.includes('reacao') || t.id.includes('rec_reacao_')) assignType('reacao');
      if (t.id.includes('scarf')) assignType('scarf');
      if (t.id.includes('tki')) assignType('tki');
      if (t.id.includes('sei')) assignType('sei');
      if (primaryType === 'competencia_lideranca' || primaryType === 'lideranca' || t.id.includes('lideranca')) {
        assignType('competencia_lideranca');
        assignType('lideranca');
      }
      if (t.id.includes('temperamento') && !t.id.includes('neurotemperamento')) assignType('temperamento');
      if (t.id.includes('apego')) assignType('apego');
    }
    if (
      primaryType === 'mbti_integrado' ||
      t.bonusResult?.instrumentId === 'inst:mbti40:v1' ||
      t.bonusResult?.instrumentId === 'inst:oejts12:v1'
    ) {
      assignType('mbti_integrado');
    }
    if (primaryType === 'ipip_via_r' || t.bonusResult?.instrumentId === 'inst:ipip_via_r:v1') {
      assignType('ipip_via_r');
    }
    if (
      primaryType === 'neurotemperamento' ||
      t.bonusResult?.instrumentId === 'inst:ipip_bis_bas:v1' ||
      t.bonusResult?.instrumentId === 'inst:comet_impulso:v1' ||
      t.bonusResult?.instrumentId === 'inst:comet_sensibilidade:v1'
    ) {
      assignType('neurotemperamento');
    }
    if (t.bonusResult?.instrumentId) {
      assignType(toCometBonusTestId(t.bonusResult.instrumentId));
      if (visibleBonusInstrumentIds.has(t.bonusResult.instrumentId)) {
        assignType('bonus_hub');
      }
    }
  });

  // Configuração das 5 Trilhas da Jornada Integrada COMET
  const tracks: TrackPhase[] = [
    {
      id: 'disc',
      trackId: 'comportamento',
      trackName: 'Comportamento',
      phaseNumber: 'Fase 01',
      stepIndex: 1,
      trackDesc: 'Como você age, decide, se comunica e reage sob pressão.',
      badgeLabel: 'DISC',
      icon: <Users className="w-4 h-4" />,
      accentColor: '#F26522',
      accentBg: 'bg-[#F26522]/10 text-[#F26522] border-[#F26522]/30',
      accentGlow: 'rgba(242, 101, 34, 0.35)',
      testName: 'DISC — Perfil Comportamental',
      estimatedMinutes: 30,
      testDesc: 'Etapa 1A gratuita (Natural · 24 grupos) + Completo (Adaptado, Liderança e Coerência).',
      methodologyInfo:
        'Fundamentado na teoria de William Moulton Marston com metodologia ipsativa simétrica de Natural e Adaptado separados, explicação em cada palavra e matriz de 12 traços.',
    },
    {
      id: 'bigfive',
      trackId: 'origem',
      trackName: 'Origem',
      phaseNumber: 'Fase 02',
      stepIndex: 2,
      trackDesc: 'Estrutura profunda da personalidade, estabilidade emocional e padrões fundamentais.',
      badgeLabel: 'BIG SIX',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      accentBg: 'bg-purple-500/10 text-purple-500 border-purple-500/30',
      accentGlow: 'rgba(139, 92, 246, 0.35)',
      testName: 'BIG SIX — Traços de Personalidade',
      estimatedMinutes: 17,
      testDesc: 'Avalia Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade com 34 facetas científicas.',
      methodologyInfo:
        'Fundamentado no modelo Big Six (OCEAN-H), combinando os 120 itens do IPIP-NEO-120 com os 16 itens de Honestidade-Humildade, padrão-ouro da psicometria científica mundial.',
    },
    {
      id: 'mapamental',
      trackId: 'mentalidade',
      trackName: 'Mentalidade',
      phaseNumber: 'Fase 03',
      stepIndex: 3,
      trackDesc: 'Mapeamento cognitivo dos 4 quadrantes cerebrais e estilos de raciocínio.',
      badgeLabel: 'Mapa do Perfil Mental',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#06B6D4',
      accentBg: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/30',
      accentGlow: 'rgba(6, 182, 212, 0.35)',
      testName: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
      estimatedMinutes: 25,
      testDesc: 'Integra os quadrantes T, L, E e R (25 itens) ao SEI 360° (VARK, Kolb e Gardner — 75 itens) com cruzamento Cérebro × SEI.',
      methodologyInfo:
        'Fundamentado na dominância cerebral de Herrmann/Benziger integrada aos modelos VARK (Fleming), Aprendizagem Experiencial (Kolb) e Inteligências Múltiplas (Gardner).',
    },
    {
      id: 'ie',
      trackId: 'emocional',
      trackName: 'Emocional',
      phaseNumber: 'Fase 04',
      stepIndex: 4,
      trackDesc: 'Autoconsciência, gestão emocional, automotivação, empatia e habilidades sociais.',
      badgeLabel: 'IE',
      icon: <HeartPulse className="w-4 h-4" />,
      accentColor: '#F43F5E',
      accentBg: 'bg-rose-500/10 text-rose-500 border-rose-500/30',
      accentGlow: 'rgba(244, 63, 94, 0.35)',
      testName: 'IE — Inteligência Emocional',
      estimatedMinutes: 10,
      testDesc: 'Instrumento de 40 questões em 5 dimensões com gráfico radar e Plano de Desenvolvimento Individual (PDI).',
      methodologyInfo:
        'Inspirado nas cinco dimensões de Daniel Goleman: Autoconsciência, Gestão das Emoções, Automotivação, Empatia e Habilidades Sociais.',
    },
    {
      id: 'temperamento',
      trackId: 'temperamento',
      trackName: 'Temperamento',
      phaseNumber: 'Fase 05',
      stepIndex: 5,
      trackDesc: 'Tendências inatas, ritmos psicofísicos e reatividade natural.',
      badgeLabel: '4 Temperamentos',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#10B981',
      accentBg: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
      accentGlow: 'rgba(16, 185, 129, 0.35)',
      testName: '4 Temperamentos — Perfil dos Temperamentos',
      estimatedMinutes: 16,
      testDesc: 'Mapeia os 4 Temperamentos Clássicos (40) integrado ao Relatório Cromático Typix Discovery (50).',
      methodologyInfo:
        'Integra a tipologia clássica dos quatro temperamentos (colérico, sanguíneo, fleumático, melancólico) ao mapeamento cromático Typix Discovery de expressão comportamental.',
    },
    ...(showBonusArea
      ? [
          {
            id: 'bonus_hub',
            trackId: 'bonus',
            trackName: 'Bônus',
            phaseNumber: 'Fase Bônus',
            stepIndex: 6,
            trackDesc: 'Autoconhecimento complementar (7) e aplicação profissional CRP/CRM (13).',
            badgeLabel: '20 Módulos Bônus',
            icon: <Sparkles className="w-4 h-4" />,
            accentColor: '#D97706',
            accentBg: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
            accentGlow: 'rgba(217, 119, 6, 0.35)',
            testName: 'Autoconhecimento (7) & Aplicação Profissional (13)',
            estimatedMinutes: 10,
            testDesc: 'Brief COPE, Resiliência, Propósito, Lócus, Autoestima, Conexão e 13 protocolos CRP/CRM.',
            methodologyInfo:
              '20 módulos funcionais sem duplicações com os 25 testes centrais, organizados entre Autoconhecimento Complementar (7) e Aplicação Profissional CRP/CRM (13).',
          },
        ]
      : []),
  ];

  // Métricas da Jornada
  const totalTracks = tracks.length;
  const completedTracksCount = tracks.filter((tr) => !!testsByType[tr.id]).length;
  const pendingTracksCount = totalTracks - completedTracksCount;
  const progressPercent = Math.round((completedTracksCount / totalTracks) * 100);

  // Determina a primeira fase pendente (próximo passo na jornada)
  const nextPendingTrack = tracks.find((tr) => !testsByType[tr.id]);

  const redirectReadOnlyToOffers = (): boolean => {
    if (!isReadOnlyLocalMode) return false;
    setSelectedPhaseForModal(null);
    setBonusGateEntry(null);
    setBonusBatteryGate(null);
    if (onOpenOffers) onOpenOffers();
    else setShowStoreModal(true);
    return true;
  };

  const isPhaseUnlocked = (track: TrackPhase): boolean => {
    if (track.id === 'disc') return true;
    if (isReadOnlyLocalMode) return Boolean(testsByType[track.id]);
    if (testsByType[track.id]) return true;
    if (track.trackId === 'bonus') return showBonusArea;
    return AVAILABLE_TESTS.some(
      (t) =>
        t.status === 'active' &&
        t.dimensionId === track.trackId &&
        isTestUnlockedForUser(currentUser, t.id)
    );
  };

  // Ações de Início de Fase
  const handleStartPhase = (track: TrackPhase) => {
    if (redirectReadOnlyToOffers()) return;
    if (track.id === 'disc') {
      onStartDiscTest();
    } else if (track.id === 'bigfive') {
      setShowBigFiveRunner(true);
    } else if (track.id === 'mapamental' || track.id === 'mentalidade') {
      setShowMentalidadeRunner(true);
    } else if (track.id === 'ie') {
      setShowIERunner(true);
    } else if (track.id === 'bonus_hub') {
      setSelectedPhaseForModal('bonus_hub');
    } else {
      setActiveInstrumentId(track.id);
    }
  };

  const handleOpenPhaseResult = (track: TrackPhase) => {
    const record =
      testsByType[track.id] ||
      (track.id === 'mapamental' || track.id === 'mentalidade'
        ? testsByType['mapamental'] || testsByType['mentalidade']
        : undefined);
    if (record) {
      if (track.id === 'temperamento') {
        setViewingTemperamentoRecord(record);
      } else if (track.id === 'bigfive') {
        setViewingBigFiveRecord(record);
      } else if (track.id === 'mapamental' || track.id === 'mentalidade') {
        setViewingMentalidadeRecord(record);
      } else if (track.id === 'ie') {
        setViewingIERecord(record);
      } else if (track.id === 'bonus_hub') {
        if (record.bonusResult) {
          setViewingBonusRecord(record);
        } else {
          setSelectedPhaseForModal('bonus_hub');
        }
      } else {
        onViewReport(record);
      }
    }
  };

  const handleLaunchTestById = (rawTestId: string) => {
    if (redirectReadOnlyToOffers()) return;
    const id = normalizeTestId(rawTestId);
    setSelectedPhaseForModal(null);
    setShowStoreModal(false);

    if (id === 'disc') onStartDiscTest();
    else if (id === 'scarf') setShowScarfRunner(true);
    else if (id === 'tki') setShowTKIRunner(true);
    else if (id === 'competencia_lideranca' || id === 'lideranca') setShowLiderancaRunner(true);
    else if (id === 'sei') setShowSEIRunner(true);
    else if (id === 'mbti_integrado') {
      const bat = getBatteryById('bat:typology_72');
      if (bat) setActiveBonusBattery(bat);
    } else if (id === 'bigfive') setShowBigFiveRunner(true);
    else if (id === 'ysq') setShowYSQRunner(true);
    else if (id === 'apego') setShowApegoRunner(true);
    else if (id === 'triade') setShowTriadeRunner(true);
    else if (id === 'mapamental') setShowMentalidadeRunner(true);
    else if (id === 'mindset_top') setShowMindsetTopRunner(true);
    else if (id === 'sabotadores') setShowSabotadoresRunner(true);
    else if (id === 'ancoras') setShowAncorasRunner(true);
    else if (id === 'ipip_via_r') {
      const inst = getBonusInstrumentById('inst:ipip_via_r:v1');
      if (inst) setActiveBonusInstrument(inst);
    } else if (id === 'ie') setShowIERunner(true);
    else if (id === 'ders') setShowDERSRunner(true);
    else if (id === 'peap') setShowPEAPRunner(true);
    else if (id === 'perma') setShowPERMARunner(true);
    else if (id === 'temperamento') setActiveInstrumentId('temperamento');
    else if (id === 'tci') setShowTCIRunner(true);
    else if (id === 'kts') setShowKTSRunner(true);
    else if (id === 'reacao') setShowReacaoRunner(true);
    else if (id === 'neurotemperamento') {
      const bat = getBatteryById('bat:neurotemperamento_84');
      if (bat) setActiveBonusBattery(bat);
    } else if (id === 'eneagrama') setShowEneagramaRunner(true);
    else if (id === 'origem_disc' || id === 'origem-disc') setShowOrigemDiscRunner(true);
    else if (
      id === 'roda_vida_competencias' ||
      id === 'roda-vida-competencias' ||
      id === 'roda_da_vida' ||
      id === 'roda_competencias'
    ) {
      setShowRodaVidaCompetenciasRunner(true);
    }
    else if (id === 'bonus_hub') setSelectedPhaseForModal('bonus_hub');
    else if (id.startsWith('bonus_')) {
      const entry = getBonusInstrumentByCometId(id);
      if (entry && entry.activeConfig) {
        if (entry.library === 'professional' && !getProfessionalAccessState(currentUser.id).unlocked) {
          setBonusGateEntry(entry);
        } else {
          setActiveBonusInstrument(entry);
        }
      }
    }
  };

  useEffect(() => {
    if (!autoLaunchTestId || isReadOnlyLocalMode) return;
    handleLaunchTestById(autoLaunchTestId);
    onAutoLaunchConsumed?.();
  }, [autoLaunchTestId, isReadOnlyLocalMode]);

  const handleInstrumentCompleted = (newRecord: CompletedTestRecord) => {
    setActiveInstrumentId(null);
    setTests(getStoredTests());
    if (newRecord?.testType === 'mindset_top' || newRecord?.testType === 'mindset') {
      setViewingMindsetTopRecord(newRecord);
    } else if (newRecord?.testType === 'temperamento') {
      setViewingTemperamentoRecord(newRecord);
    }
  };

  // Avatar / Iniciais do Usuário
  const initials = (currentUser.name || 'User')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

  const companyDisplay =
    invitedCompanyName ||
    currentUser.companyName ||
    (currentUser.role === 'empresa' ? 'Módulo Corporativo' : 'Avaliação Pessoal');

  // Conquistas Discretas COMET
  const achievements = [
    {
      id: 'first_step',
      title: 'Primeiro Passo',
      desc: 'Iniciou a jornada de autoconhecimento COMET.',
      unlocked: completedTracksCount >= 1,
      icon: <Sparkles className="w-4 h-4 text-amber-500" />,
    },
    {
      id: 'disc_master',
      title: 'Comportamento Mapeado',
      desc: 'Completou a avaliação comportamental DISC.',
      unlocked: !!testsByType['disc'],
      icon: <Users className="w-4 h-4 text-[#F26522]" />,
    },
    {
      id: 'bigfive_master',
      title: 'Origem Revelada',
      desc: 'Mapeou os Seis Grandes Fatores da personalidade BIG SIX — Traços de Personalidade.',
      unlocked: !!testsByType['bigfive'],
      icon: <Brain className="w-4 h-4 text-purple-500" />,
    },
    {
      id: 'mindset_master',
      title: 'Mente Estratégica',
      desc: 'Mapeou Mindset de Crescimento — Mentalidade de Desenvolvimento.',
      unlocked: !!(testsByType['mindset_top'] || testsByType['mindset']),
      icon: <Brain className="w-4 h-4 text-cyan-500" />,
    },
    {
      id: 'ie_master',
      title: 'IE — Inteligência Emocional',
      desc: 'Mapeou as 5 dimensões de Inteligência Emocional e gerou seu PDI.',
      unlocked: !!testsByType['ie'],
      icon: <HeartPulse className="w-4 h-4 text-rose-500" />,
    },
    {
      id: 'ders_master',
      title: 'Autorregulação DERS-36',
      desc: 'Mapeou as 6 dimensões da Escala de Dificuldades na Regulação Emocional.',
      unlocked: !!testsByType['ders'],
      icon: <HeartPulse className="w-4 h-4 text-teal-500" />,
    },
    {
      id: 'peap_master',
      title: 'PEAP — Mentalidade de Realização Pessoal',
      desc: 'Completou os 4 instrumentos científicos: P-Scale, ELOT, ASQ e PCQ-24.',
      unlocked: !!testsByType['peap'],
      icon: <HeartPulse className="w-4 h-4 text-orange-500" />,
    },
    {
      id: 'perma_master',
      title: 'PERMA — Bem-Estar e Florescimento',
      desc: 'Mapeou os 5 pilares do bem-estar autêntico de Martin Seligman.',
      unlocked: !!testsByType['perma'],
      icon: <HeartPulse className="w-4 h-4 text-violet-500" />,
    },
    {
      id: 'temperamento_master',
      title: '4 Temperamentos — Perfil dos Temperamentos',
      desc: 'Mapeou tendências inatas dos 4 temperamentos.',
      unlocked: !!testsByType['temperamento'],
      icon: <Compass className="w-4 h-4 text-emerald-500" />,
    },
    {
      id: 'tci_master',
      title: 'TCI — Temperamento e Caráter',
      desc: 'Mapeou as 7 dimensões psicobiológicas de Cloninger e seu arquétipo TCI.',
      unlocked: !!testsByType['tci'],
      icon: <Compass className="w-4 h-4 text-emerald-600" />,
    },
    {
      id: 'kts_master',
      title: 'KTS-II — Tipos Psicológicos e Temperamentais',
      desc: 'Completou as 70 questões do KTS-II e revelou seu papel de caráter.',
      unlocked: !!testsByType['kts'],
      icon: <Compass className="w-4 h-4 text-teal-600" />,
    },
    {
      id: 'reacao_master',
      title: 'Frustração — Padrões de Reação à Frustração',
      desc: 'Mapeou 8 dimensões de reação à frustração e construiu seu PDI comportamental.',
      unlocked: !!testsByType['reacao'],
      icon: <Compass className="w-4 h-4 text-teal-500" />,
    },
    {
      id: 'mbti_integrado_master',
      title: 'MBTI Integrado — Preferências de Personalidade',
      desc: 'Completou a bateria dupla de tipologia junguiana na dimensão Comportamento.',
      unlocked: !!(
        testsByType['mbti_integrado'] ||
        (testsByType['bonus_oejts12'] && testsByType['bonus_mbti40'])
      ),
      icon: <Users className="w-4 h-4 text-orange-500" />,
    },
    {
      id: 'origem_disc_master',
      title: 'ORIGEM DISC — Influências Familiares na Formação do Perfil',
      desc: 'Investigou referências familiares até os 18 anos em diálogo com o seu DISC na dimensão Origem.',
      unlocked: !!testsByType['origem_disc'],
      icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
    },
    {
      id: 'via_master',
      title: 'VIA 24 — 24 Forças de Caráter e 6 Virtudes',
      desc: 'Mapeou suas 24 forças e 6 virtudes essenciais na dimensão Mentalidade.',
      unlocked: !!(testsByType['ipip_via_r'] || testsByType['bonus_ipip_via_r']),
      icon: <Brain className="w-4 h-4 text-sky-500" />,
    },
    {
      id: 'eneagrama_master',
      title: 'Eneagrama — Personalidade e Autoconhecimento',
      desc: 'Mapeou os 9 Tipos, Asa dominante e Centros de Inteligência na dimensão Emocional.',
      unlocked: !!testsByType['eneagrama'],
      icon: <HeartPulse className="w-4 h-4 text-amber-500" />,
    },
    {
      id: 'neurotemperamento_master',
      title: 'Perfil Neurotemperamental (BIS/BAS)',
      desc: 'Completou BIS/BAS, Controle de Impulso e Sensibilidade na dimensão Temperamento.',
      unlocked: !!(
        testsByType['neurotemperamento'] ||
        (testsByType['bonus_ipip_bis_bas'] &&
          testsByType['bonus_comet_impulso'] &&
          testsByType['bonus_comet_sensibilidade'])
      ),
      icon: <Compass className="w-4 h-4 text-teal-600" />,
    },
    ...(showBonusArea || !!testsByType['bonus_hub']
      ? [
          {
            id: 'bonus_hub_master',
            title: 'Explorador da Área Bônus',
            desc: 'Concluiu módulos de autoconhecimento complementar ou aplicação profissional na Área Bônus.',
            unlocked: !!testsByType['bonus_hub'],
            icon: <Sparkles className="w-4 h-4 text-amber-500" />,
          },
        ]
      : []),
    {
      id: 'integral_master',
      title: 'Avaliação Integral COMET',
      desc: 'Completou todas as 5 dimensões principais e desbloqueou a síntese integral.',
      unlocked: completedTracksCount === totalTracks,
      icon: <Award className="w-4 h-4 text-amber-400" />,
    },
  ];

  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div
      style={{ fontFamily: SANS }}
      className="w-full min-h-[calc(100dvh-56px)] px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col gap-4 select-none"
    >
      {/* ── 1. CABEÇALHO EXECUTIVO INSTITUTO COMET ── */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
        
        {/* Identidade COMET & Título */}
        <div>
          <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
                INSTITUTO COMET
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Jornada de Desenvolvimento
              </span>
            </div>
            <h1
              style={{ fontFamily: FONT }}
              className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight tracking-tight flex items-center gap-2"
            >
              <span>Painel do Participante</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {completedTracksCount === totalTracks ? 'Jornada Completa' : `Fase ${completedTracksCount + 1} de ${totalTracks}`}
              </span>
            </h1>
        </div>

        {/* Informações do Usuário & Ações Rápidas */}
        <div className="flex items-center gap-2 sm:gap-3 self-end sm:self-auto flex-wrap">
          
          {/* Badge de Empresa ou Modalidade */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-700 dark:text-slate-300">
            <Building2 className="w-3.5 h-3.5 text-[#F26522]" />
            <span className="font-semibold truncate max-w-[170px]">{companyDisplay}</span>
          </div>

          {/* Ofertas & Planos */}
          <button
            type="button"
            onClick={() => {
              if (onOpenOffers) {
                onOpenOffers();
              } else {
                setStoreHighlightTestId(null);
                setShowStoreModal(true);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F26522]/10 hover:bg-[#F26522]/20 border border-[#F26522]/30 text-xs font-bold text-[#F26522] transition-all cursor-pointer shadow-2xs"
            title="Ver ofertas individuais, pacotes ou planos"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Ofertas &amp; Planos</span>
          </button>

          {/* App & Salvamento Local em Documentos */}
          <button
            type="button"
            onClick={() => setShowSyncModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
            title="Instalar app e salvar testes automaticamente em Documentos"
          >
            <Smartphone className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline">App &amp; Local</span>
          </button>

          {/* Atalho Perfil 360° & Resumo para Currículo */}
          <button
            type="button"
            onClick={() => setShowProfile360Modal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800/70 text-xs font-bold text-indigo-700 dark:text-indigo-300 transition-all cursor-pointer shadow-2xs"
            title="Abrir Meu Perfil 360° e resumo compartilhável para currículo"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Perfil 360°</span>
          </button>

          {/* Atalho Conquistas */}
          <button
            onClick={() => setShowAchievementsModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer shadow-2xs"
            title="Ver conquistas da jornada"
          >
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Conquistas</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black">
              {unlockedAchievementsCount}/{achievements.length}
            </span>
          </button>

          {/* Botão Perfil do Usuário */}
          <button
            onClick={() => setShowProfileModal(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 transition-all cursor-pointer shadow-2xs group"
            title="Ver meus dados cadastrais"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-slate-900 to-slate-800 text-white flex items-center justify-center text-xs font-black ring-1 ring-[#F26522]/40">
              {initials}
            </div>
            <div className="text-left hidden sm:block">
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#F26522] transition-colors leading-tight truncate max-w-[130px]">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-slate-400 leading-none">Perfil Pessoal</div>
            </div>
          </button>

          {/* Botão Sair */}
          {onLogout && (
            <button
              onClick={onLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Trocar usuário ou sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Banner compacto de acesso web pausado / leitura local */}
      {isReadOnlyLocalMode && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-bold min-w-0">
            <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="truncate">
              Acesso web pausado · Resultados locais disponíveis ({myTests.length})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setShowMyResultsModal(true)}
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-slate-800 dark:text-slate-100 font-bold hover:bg-amber-100/60 dark:hover:bg-slate-800 cursor-pointer flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-[#F26522]" />
              <span>Meus Resultados ({myTests.length})</span>
            </button>
            {myTests.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  exportCompletedTestsToExcel(
                    myTests,
                    `COMET-Resultados-${(currentUser.name || 'Participante').replace(/\s+/g, '_')}`
                  )
                }
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Baixar Excel (.xls)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (onOpenOffers) onOpenOffers();
                else setShowStoreModal(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#F26522] hover:bg-[#d95517] text-white font-bold cursor-pointer"
            >
              Regularizar
            </button>
          </div>
        </div>
      )}

      {/* Banner de testes recém-liberados por link/convite */}
      {!isReadOnlyLocalMode && justUnlockedTestIds.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Acesso Liberado Automaticamente
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                {invitedCompanyName
                  ? `Seu vínculo com ${invitedCompanyName} foi confirmado. Você já pode iniciar:`
                  : 'Seu cadastro por convite foi confirmado! Teste(s) liberado(s) para execução:'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {justUnlockedTestIds.map((tid) => {
              const def = getTestDefinition(tid);
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => handleLaunchTestById(tid)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Iniciar {def?.shortName || tid.toUpperCase()}</span>
                </button>
              );
            })}
            {onDismissUnlockedBanner && (
              <button
                type="button"
                onClick={onDismissUnlockedBanner}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                title="Fechar aviso"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── 2. PAINEL MESTRE DA JORNADA: MAPA VISUAL CONECTADO ── */}
      <section className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 dark:border-slate-800/90 shadow-md dark:shadow-xl relative overflow-hidden transition-colors">
        
        {/* Glow de Fundo e Padrão Sutil */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#F26522]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Barra Superior do Painel: Título da Jornada & Botões de Relatório */}
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F26522] animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-widest text-[#F26522]">
                Mapa de Autodescoberta
              </span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {completedTracksCount} de {totalTracks} dimensões mapeadas
              </span>
            </div>
            <h2
              style={{ fontFamily: FONT }}
              className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight"
            >
              {completedTracksCount === 0
                ? 'Bem-vindo à sua jornada de desenvolvimento'
                : completedTracksCount === totalTracks
                ? 'Jornada Integral Concluída!'
                : `Jornada em Progresso: ${progressPercent}% Concluído`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
              {completedTracksCount === totalTracks
                ? `Todas as ${totalTracks} dimensões foram avaliadas com sucesso. Todos os seus relatórios individuais estão disponíveis abaixo.`
                : `Você pode realizar os ${totalTracks} testes em qualquer ordem. Clique em qualquer fase para abrir seus testes e relatórios individuais.`}
            </p>
          </div>

          {/* Acessos Principais aos Relatórios */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
            {/* Meus Resultados Salvos */}
            <button
              onClick={() => setShowMyResultsModal(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-900/90 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-500 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-2xs dark:shadow-sm"
              title="Consultar relatórios individuais salvos"
            >
              <FileText className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Meus Resultados</span>
              {myTests.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-[#F26522] text-[10px] font-black">
                  {myTests.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ── TRILHA VISUAL DA JORNADA (LINHA CONECTORA COM 5 MARCOS) ── */}
        <div className="relative z-10 pt-6 pb-2">
          
          {/* Linha Condutora de Fundo (Conexão Contínua) */}
          <div
            className={`hidden xl:block absolute top-[68px] ${
              tracks.length === 6 ? 'left-[8%] right-[8%]' : 'left-[10%] right-[10%]'
            } h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0 overflow-hidden`}
          >
            {/* Linha Iluminada Proporcional ao Progresso */}
            <div
              className="h-full bg-gradient-to-r from-[#F26522] via-indigo-500 to-emerald-500 rounded-full transition-all duration-700"
              style={{
                width: `${Math.max((completedTracksCount / (totalTracks - 1 || 1)) * 100, 0)}%`,
              }}
            />
          </div>

          {/* Os Marcos da Jornada (Clicáveis: Abrem a Central da Fase) */}
          <div
            className={`grid grid-cols-2 sm:grid-cols-3 ${
              tracks.length === 6 ? 'xl:grid-cols-6' : 'xl:grid-cols-5'
            } gap-3 sm:gap-4 relative z-10`}
          >
            {tracks.map((track, idx) => {
              const record = testsByType[track.id];
              const isDiscNaturalOnly =
                track.id === 'disc' && record?.discCompletionStage === 'natural_only';
              const isCompleted = Boolean(record) && !isDiscNaturalOnly;
              const phaseUnlocked = isPhaseUnlocked(track);
              const isFocused = focusedTrackId === track.id;

              const emblemState: EmblemState = isCompleted
                ? 'completed'
                : !phaseUnlocked
                ? 'locked'
                : 'available';

              // Badge de resultado
              const resultBadge = isCompleted
                ? track.id === 'disc'
                  ? `DISC: ${record?.primaryStyle || 'D'}`
                  : `${track.badgeLabel}`
                : isDiscNaturalOnly
                ? `Nat: ${record?.primaryStyle || 'D'}`
                : undefined;

              return (
                <div
                  key={track.id}
                  onClick={() => {
                    setFocusedTrackId(track.id);
                    setSelectedPhaseForModal(track.id);
                  }}
                  className={`flex flex-col items-center text-center p-3 rounded-2xl transition-all cursor-pointer group hover:scale-[1.02] ${
                    !phaseUnlocked ? 'opacity-70 grayscale-[80%]' : ''
                  } ${
                    isFocused
                      ? 'bg-slate-100 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700/90 shadow-md ring-1 ring-slate-400/40 dark:ring-slate-600/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 border border-transparent'
                  }`}
                  title={`Clique para abrir os testes e relatórios de ${track.trackName}`}
                >
                  {/* Número da Fase */}
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <span
                      style={{
                        borderColor: isCompleted || phaseUnlocked ? track.accentColor : undefined,
                        color: isCompleted || phaseUnlocked ? track.accentColor : undefined,
                      }}
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isCompleted || phaseUnlocked
                          ? 'bg-slate-100 dark:bg-slate-900 border-opacity-40'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {track.phaseNumber}
                    </span>
                  </div>

                  {/* O EMBLEMA DA FASE (Ponto Focal Central da Gamificação) */}
                  <div className="mb-3 relative">
                    <TestEmblem
                      testId={track.id}
                      state={emblemState}
                      accentColor={track.accentColor}
                      size="md"
                      resultBadge={resultBadge}
                    />
                  </div>

                  {/* Nome da Área & Status */}
                  <h3
                    style={{ fontFamily: FONT }}
                    className="text-sm font-extrabold text-slate-900 dark:text-white transition-colors leading-tight"
                  >
                    {track.trackName}
                  </h3>
                  
                  <span className="block w-full text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[160px]">
                    {track.testName.split('—')[0].trim()}
                  </span>

                  {/* Micro-status */}
                  <div className="mt-2">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/40">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Concluído</span>
                      </span>
                    ) : !phaseUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-800">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Bloqueado</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-slate-200 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800/50 transition-colors">
                        <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                        <span>Liberado</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Barra de Progresso Rápido e Botão para Central dos 5 Desafios */}
        <div className="relative z-10 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-full sm:w-56 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-[#F26522] via-amber-500 to-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(progressPercent, 4)}%` }}
              />
            </div>
            <span className="text-xs font-black text-amber-600 dark:text-amber-400 shrink-0">
              {progressPercent}% Completo ({completedTracksCount} de {totalTracks} fases)
            </span>
          </div>

          {/* Botão de Acesso Direto à Central de Fases */}
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
            <button
              onClick={() => setSelectedPhaseForModal(nextPendingTrack?.id || 'disc')}
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md active:scale-95"
            >
              <span>Abrir Central das Fases</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </section>

      {/* ── 3. AS CINCO TRILHAS DETALHADAS COM EMBLEMAS E AÇÕES ── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Milestone className="w-4 h-4 text-[#F26522]" />
            <h2
              style={{ fontFamily: FONT }}
              className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white uppercase tracking-wider"
            >
              Fases da Jornada em Detalhe
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            {completedTracksCount} concluídas · {pendingTracksCount} pendentes
          </span>
        </div>

        {/* Grade Responsiva das Fases (5 ou 6 colunas quando Fase Bônus habilitada) */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
            tracks.length === 6 ? 'xl:grid-cols-6' : 'xl:grid-cols-5'
          } gap-3.5 items-stretch`}
        >
          {tracks.map((track) => {
            const record = testsByType[track.id];
            const isDiscNaturalOnly =
              track.id === 'disc' && record?.discCompletionStage === 'natural_only';
            const isCompleted = Boolean(record) && !isDiscNaturalOnly;
            const phaseUnlocked = isPhaseUnlocked(track);

            const emblemState: EmblemState = isCompleted
              ? 'completed'
              : !phaseUnlocked
              ? 'locked'
              : 'available';

            return (
              <div
                key={track.id}
                onMouseEnter={() => setFocusedTrackId(track.id)}
                className={`rounded-3xl border transition-all duration-300 flex flex-col justify-between p-4 sm:p-4.5 relative overflow-hidden group ${
                  !phaseUnlocked
                    ? 'bg-slate-100/80 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/60 grayscale saturate-0 opacity-75 hover:opacity-90'
                    : isCompleted
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-300/80 dark:border-emerald-800/60 shadow-xs'
                    : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-[#F26522]/50 dark:hover:border-[#F26522]/40 shadow-2xs hover:shadow-md'
                }`}
              >
                {/* Linha de Destaque Superior com Cor da Área */}
                <div
                  style={{ backgroundColor: phaseUnlocked ? track.accentColor : '#94a3b8' }}
                  className="absolute top-0 left-0 right-0 h-1"
                />

                {/* Topo do Card: Número da Fase & Metodologia */}
                <div>
                  <div className="flex items-center justify-between mb-3 pt-1">
                    <span
                      style={{ borderColor: phaseUnlocked ? `${track.accentColor}40` : undefined }}
                      className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-lg border bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-300"
                    >
                      {track.phaseNumber}
                    </span>

                    <button
                      onClick={() => setActiveInfoModal(track)}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      title={`Metodologia de ${track.trackName}`}
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* EMBLEMA CENTRAL DA FASE (Clicável: Abre a Central da Fase) */}
                  <div
                    onClick={() => setSelectedPhaseForModal(track.id)}
                    className="py-2.5 flex flex-col items-center justify-center cursor-pointer group-hover:scale-105 transition-transform"
                    title="Clique para abrir os detalhes e testes desta fase"
                  >
                    <TestEmblem
                      testId={track.id}
                      state={emblemState}
                      accentColor={track.accentColor}
                      size="sm"
                    />

                    <h3
                      style={{ fontFamily: FONT }}
                      className="text-sm font-extrabold text-slate-900 dark:text-white mt-2 leading-tight text-center transition-colors"
                    >
                      {track.trackName}
                    </h3>

                    <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>~{track.estimatedMinutes} min</span>
                    </div>
                  </div>

                  {/* Bloco de Informações do Teste */}
                  <div
                    onClick={() => setSelectedPhaseForModal(track.id)}
                    className="p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-850/90 border border-slate-200/70 dark:border-slate-800/80 space-y-1.5 my-2 cursor-pointer hover:border-[#F26522]/40 transition-colors"
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {track.testName}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight line-clamp-2 min-h-[26px]">
                      {track.testDesc}
                    </p>

                    {/* Estado e Data de Conclusão */}
                    <div className="pt-1.5 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                          <Check className="w-3 h-3 stroke-[3]" />
                          <span>Concluído</span>
                        </span>
                      ) : isDiscNaturalOnly ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-100/80 dark:bg-amber-950/60 px-2 py-0.5 rounded-md">
                          <span>Natural ok · Faltam 88</span>
                        </span>
                      ) : !phaseUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-slate-200/70 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Modo Visualização</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-950/50 px-2 py-0.5 rounded-md">
                          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                          <span>{track.id === 'disc' ? 'Etapa 1 Grátis' : 'Liberado'}</span>
                        </span>
                      )}

                      {(isCompleted || isDiscNaturalOnly) && record?.completedAt && (
                        <span className="text-[9px] text-slate-400 font-medium">
                          {new Date(record.completedAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Rodapé: Ações Objetivas */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {isCompleted ? (
                    <>
                      <button
                        onClick={() => handleOpenPhaseResult(track)}
                        className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver resultado</span>
                      </button>
                      <button
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        className="w-full py-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        <FileText className="w-3 h-3 text-[#F26522]" />
                        <span>Abrir Detalhes da Fase</span>
                      </button>
                    </>
                  ) : isDiscNaturalOnly ? (
                    <>
                      <button
                        onClick={() => handleOpenPhaseResult(track)}
                        className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver Natural (1 pág.)</span>
                      </button>
                      <button
                        onClick={() => onStartDiscTest()}
                        className="w-full py-1 text-[10px] font-bold text-[#F26522] hover:opacity-80 transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>Continuar Completo (+88)</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        style={{ background: phaseUnlocked ? track.accentColor : '#334155' }}
                        className="w-full py-2.5 px-3 rounded-xl font-black text-xs text-white transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95 active:scale-95"
                      >
                        <span>{phaseUnlocked ? 'Iniciar fase' : 'Ver Metodologia'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setSelectedPhaseForModal(track.id)}
                        className="w-full py-1 text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer flex items-center justify-center gap-1"
                      >
                        <span>{phaseUnlocked ? 'Ver Detalhes' : 'Adquirir na Loja'}</span>
                      </button>
                    </>
                  )}
                </div>

              </div>
            );
          })}
        </div>

      </section>

      {/* ── PDI CENTRAL: INTEGRADO COM IAN & AÇÕES INDIVIDUAIS POR TESTE ── */}
      <UnifiedPdiCard
        userId={currentUser.id}
        userName={currentUser.name}
        tests={myTests}
        onViewReport={onViewReport}
        onLaunchTest={handleLaunchTestById}
      />

      {/* ── EVOLUÇÃO ANTES × DEPOIS (RETESTES) ── */}
      <RetestComparisonCard
        tests={myTests}
        onViewReport={onViewReport}
      />

      {/* ── MODAL MEU PERFIL 360° & RESUMO PARA CURRÍCULO ── */}
      {showProfile360Modal && (
        <Profile360Modal
          user={currentUser}
          tests={myTests}
          onClose={() => setShowProfile360Modal(false)}
          onViewReport={(rec) => {
            setShowProfile360Modal(false);
            onViewReport(rec);
          }}
        />
      )}

      {/* ── MODAL CONQUISTAS DISCRETAS (GAMIFICAÇÃO DE DESENVOLVIMENTO) ── */}
      {showAchievementsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs select-none">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header Modal */}
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-950/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                    Jornada & Gamificação
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                    Marcos de Desenvolvimento COMET
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setShowAchievementsModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Conteúdo das Conquistas */}
            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    Progresso das Conquistas
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {unlockedAchievementsCount} de {achievements.length} marcos alcançados
                  </div>
                </div>
                <span className="text-sm font-black text-amber-500">
                  {Math.round((unlockedAchievementsCount / achievements.length) * 100)}%
                </span>
              </div>

              <div className="space-y-2.5 pt-2">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      ach.unlocked
                        ? 'bg-white dark:bg-slate-850/80 border-amber-300/60 dark:border-amber-800/40 shadow-xs'
                        : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-60'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        ach.unlocked
                          ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/50'
                          : 'bg-slate-200/50 dark:bg-slate-800'
                      }`}
                    >
                      {ach.icon}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                          {ach.title}
                        </h4>
                        {ach.unlocked ? (
                          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Desbloqueado
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400">Bloqueado</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {ach.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex justify-end">
              <button
                onClick={() => setShowAchievementsModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── MODAL DE DETALHES DA METODOLOGIA DA TRILHA ── */}
      {activeInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs select-none">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  style={{
                    background: `${activeInfoModal.accentColor}18`,
                    color: activeInfoModal.accentColor,
                  }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center font-bold"
                >
                  {activeInfoModal.icon}
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {activeInfoModal.phaseNumber}
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {activeInfoModal.trackName}
                  </h4>
                </div>
              </div>
              <button
                onClick={() => setActiveInfoModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">
                {activeInfoModal.testName} (Tempo médio: ~{activeInfoModal.estimatedMinutes} min)
              </p>
              <p className="leading-relaxed">{activeInfoModal.methodologyInfo}</p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setActiveInfoModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL DE PERFIL DO USUÁRIO ── */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs select-none">
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xs font-black">
                  {initials}
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {currentUser.name}
                  </h4>
                  <p className="text-[11px] text-slate-400">{currentUser.email || 'Sem e-mail cadastrado'}</p>
                </div>
              </div>
              <button
                onClick={() => setShowProfileModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400">Modalidade:</span>
                <span className="font-bold capitalize">{currentUser.role}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400">Vínculo:</span>
                <span className="font-bold truncate max-w-[180px]">{companyDisplay}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <span className="text-slate-400">Fases Concluídas:</span>
                <span className="font-bold text-[#F26522]">{completedTracksCount} de {totalTracks}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowProfileModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL INSTRUMENTO RUNNER (P³, MINDSET, QE, TEMPERAMENTO) ── */}
      {activeInstrumentId && (
        <InstrumentModal
          instrumentId={activeInstrumentId}
          currentUser={currentUser}
          onClose={() => {
            setActiveInstrumentId(null);
            setTests(getStoredTests());
          }}
          onCompleted={handleInstrumentCompleted}
          onRecordSaved={() => setTests(getStoredTests())}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO DE TEMPERAMENTOS (FASE 05) ── */}
      {viewingTemperamentoRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950">
          <TemperamentModule
            currentUser={currentUser}
            initialScores={{
              sanguineo: viewingTemperamentoRecord.scores.I ?? 0,
              colerico: viewingTemperamentoRecord.scores.D ?? 0,
              melancolico: viewingTemperamentoRecord.scores.C ?? 0,
              fleumatico: viewingTemperamentoRecord.scores.S ?? 0,
            }}
            initialTypixResult={viewingTemperamentoRecord.typixDiscoveryResult || null}
            initialViewMode="result"
            onClose={() => setViewingTemperamentoRecord(null)}
            onCompleted={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE SCARF (ÁREA COMPORTAMENTO) ── */}
      {showScarfRunner && (
        <ScarfModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={() => setShowScarfRunner(false)}
          onCompleted={(record) => {
            setShowScarfRunner(false);
            setTests(getStoredTests());
            if (record) setViewingScarfRecord(record);
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO SCARF (ÁREA COMPORTAMENTO) ── */}
      {viewingScarfRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <ScarfModule
            currentUser={currentUser}
            initialViewMode="result"
            initialResult={
              viewingScarfRecord.scarfResult || {
                id: viewingScarfRecord.id,
                name: viewingScarfRecord.participantName,
                email: viewingScarfRecord.participantEmail || '',
                created_at: viewingScarfRecord.completedAt,
                answers: {},
                scores: {
                  status: viewingScarfRecord.scores.D ?? 0,
                  relacionamento: viewingScarfRecord.scores.I ?? 0,
                  certeza: viewingScarfRecord.scores.S ?? 0,
                  justica: viewingScarfRecord.scores.C ?? 0,
                  autonomia: 18,
                },
                ranking: ['status', 'certeza', 'autonomia', 'relacionamento', 'justica'] as any,
              }
            }
            onClose={() => setViewingScarfRecord(null)}
            onCompleted={() => setTests(getStoredTests())}
          />
        </div>
      )}

      {/* ── MODAL MEUS RESULTADOS ── */}
      {showMyResultsModal && (
        <MyResultsModal
          tests={myTests}
          userName={currentUser.name}
          readOnlyMode={isReadOnlyLocalMode}
          onClose={() => setShowMyResultsModal(false)}
          onViewReport={onViewReport}
          onStartNewTest={isReadOnlyLocalMode ? undefined : onStartDiscTest}
        />
      )}

      {/* ── MODAL TESTE TKI (ÁREA COMPORTAMENTO) ── */}
      {showTKIRunner && (
        <TKIModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={() => setShowTKIRunner(false)}
          onCompleted={(record) => {
            setShowTKIRunner(false);
            setTests(getStoredTests());
            if (record) setViewingTKIRecord(record);
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO TKI (ÁREA COMPORTAMENTO) ── */}
      {viewingTKIRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
          <TKIModule
            currentUser={currentUser}
            initialViewMode="result"
            initialResult={viewingTKIRecord.tkiResult || null}
            onClose={() => setViewingTKIRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE SEI 360° (ÁREA COMPORTAMENTO) ── */}
      {showSEIRunner && (
        <SEIModule
          currentUser={currentUser}
          initialViewMode="quiz"
          onClose={() => setShowSEIRunner(false)}
          onCompleted={(_record) => {
            setShowSEIRunner(false);
            setTests(getStoredTests());
          }}
        />
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO SEI 360° (LEGADO) ── */}
      {viewingSEIRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <SEIModule
            currentUser={currentUser}
            initialViewMode="result"
            initialResult={viewingSEIRecord.seiResult || null}
            onClose={() => setViewingSEIRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE COMPETÊNCIA EM LIDERANÇA (13 INSTRUMENTOS NORTHOUSE - ÁREA COMPORTAMENTO) ── */}
      {showLiderancaRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <LiderancaModule
            currentUser={currentUser}
            initialViewMode="hub"
            onClose={() => {
              setShowLiderancaRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO COMPETÊNCIA EM LIDERANÇA ── */}
      {viewingLiderancaRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <LiderancaModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingLiderancaRecord.liderancaResult || null}
            onClose={() => {
              setViewingLiderancaRecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE BIG FIVE (ÁREA ORIGEM) ── */}
      {showBigFiveRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <BigFiveModule
            currentUser={currentUser}
            initialViewMode="test"
            onClose={() => setShowBigFiveRunner(false)}
            onCompleted={(record) => {
              setShowBigFiveRunner(false);
              setTests(getStoredTests());
              if (record) setViewingBigFiveRecord(record);
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO BIG FIVE (ÁREA ORIGEM) ── */}
      {viewingBigFiveRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <BigFiveModule
            currentUser={currentUser}
            initialViewMode="results"
            initialResult={viewingBigFiveRecord.bigfiveResult || null}
            onClose={() => setViewingBigFiveRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE YSQ-S3 (ÁREA ORIGEM) ── */}
      {showYSQRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <YSQModule
            currentUser={currentUser}
            initialViewMode="test"
            onClose={() => setShowYSQRunner(false)}
            onCompleted={(record) => {
              setShowYSQRunner(false);
              setTests(getStoredTests());
              if (record) setViewingYSQRecord(record);
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO YSQ-S3 (ÁREA ORIGEM) ── */}
      {viewingYSQRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <YSQModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingYSQRecord.ysqResult || null}
            onClose={() => setViewingYSQRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE APEGO (ÁREA ORIGEM) ── */}
      {showApegoRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <ApegoModule
            currentUser={currentUser}
            initialViewMode="test"
            onClose={() => setShowApegoRunner(false)}
            onCompleted={(record) => {
              setShowApegoRunner(false);
              setTests(getStoredTests());
              if (record) setViewingApegoRecord(record);
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO APEGO (ÁREA ORIGEM) ── */}
      {viewingApegoRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <ApegoModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingApegoRecord.apegoResult || null}
            onClose={() => setViewingApegoRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL DETALHE DA FASE / CENTRAL DOS DESAFIOS ── */}
      {selectedPhaseForModal && (
        <PhaseDetailModal
          currentUser={currentUser}
          initialPhaseId={selectedPhaseForModal}
          tracks={tracks}
          testsByType={testsByType}
          allUserTests={myTests}
          onClose={() => setSelectedPhaseForModal(null)}
          onStartPhase={handleStartPhase}
          onViewReport={(rec) => {
            if (rec.testType === 'temperamento' || rec.id.includes('temperamento')) {
              setSelectedPhaseForModal(null);
              setViewingTemperamentoRecord(rec);
            } else if (rec.testType === 'scarf' || rec.id.includes('scarf')) {
              setSelectedPhaseForModal(null);
              setViewingScarfRecord(rec);
            } else if (rec.testType === 'tki' || rec.id.includes('tki')) {
              setSelectedPhaseForModal(null);
              setViewingTKIRecord(rec);
            } else if (rec.testType === 'competencia_lideranca' || rec.testType === 'lideranca' || rec.id.includes('lideranca')) {
              setSelectedPhaseForModal(null);
              setViewingLiderancaRecord(rec);
            } else if (rec.testType === 'sei' || rec.id.includes('sei')) {
              setSelectedPhaseForModal(null);
              setViewingSEIRecord(rec);
            } else if (rec.testType === 'bigfive' || rec.id.includes('bigfive')) {
              setSelectedPhaseForModal(null);
              setViewingBigFiveRecord(rec);
            } else if (rec.testType === 'ysq' || rec.id.includes('ysq')) {
              setSelectedPhaseForModal(null);
              setViewingYSQRecord(rec);
            } else if (rec.testType === 'apego' || rec.id.includes('apego')) {
              setSelectedPhaseForModal(null);
              setViewingApegoRecord(rec);
            } else if (rec.testType === 'triade' || rec.id.includes('triade')) {
              setSelectedPhaseForModal(null);
              setViewingTriadeRecord(rec);
            } else if (rec.testType === 'mapamental' || rec.testType === 'mentalidade' || rec.id.includes('mapamental')) {
              setSelectedPhaseForModal(null);
              setViewingMentalidadeRecord(rec);
            } else if (rec.testType === 'mindset_top' || rec.testType === 'mindset' || rec.id.includes('mindset')) {
              setSelectedPhaseForModal(null);
              setViewingMindsetTopRecord(rec);
            } else if (rec.testType === 'sabotadores' || rec.id.includes('sabotadores')) {
              setSelectedPhaseForModal(null);
              setViewingSabotadoresRecord(rec);
            } else if (rec.testType === 'ancoras' || rec.id.includes('ancoras')) {
              setSelectedPhaseForModal(null);
              setViewingAncorasRecord(rec);
            } else if (rec.testType === 'ie' || rec.id.includes('rec_ie_')) {
              setSelectedPhaseForModal(null);
              setViewingIERecord(rec);
            } else if (rec.testType === 'ders' || rec.id.includes('rec_ders_')) {
              setSelectedPhaseForModal(null);
              setViewingDERSRecord(rec);
            } else if (rec.testType === 'peap' || rec.id.includes('rec_peap_')) {
              setSelectedPhaseForModal(null);
              setViewingPEAPRecord(rec);
            } else if (rec.testType === 'perma' || rec.id.includes('rec_perma_')) {
              setSelectedPhaseForModal(null);
              setViewingPERMARecord(rec);
            } else if (rec.testType === 'tci' || rec.id.includes('rec_tci_')) {
              setSelectedPhaseForModal(null);
              setViewingTCIRecord(rec);
            } else if (rec.testType === 'kts' || rec.id.includes('rec_kts_')) {
              setSelectedPhaseForModal(null);
              setViewingKTSRecord(rec);
            } else if (rec.testType === 'reacao' || rec.id.includes('rec_reacao_')) {
              setSelectedPhaseForModal(null);
              setViewingReacaoRecord(rec);
            } else if (rec.testType === 'eneagrama' || rec.testType === 'enneagram' || rec.id.includes('eneagram')) {
              setSelectedPhaseForModal(null);
              setViewingEneagramaRecord(rec);
            } else if (rec.testType === 'origem_disc' || rec.id.includes('origem_disc') || Boolean(rec.origemDiscResult)) {
              setSelectedPhaseForModal(null);
              setViewingOrigemDiscRecord(rec);
            } else if (
              rec.testType === 'roda_vida_competencias' ||
              rec.id.includes('roda_vida_competencias') ||
              Boolean(rec.rodaVidaCompetenciasResult)
            ) {
              setSelectedPhaseForModal(null);
              setViewingRodaVidaCompetenciasRecord(rec);
            } else if (rec.testType.startsWith('bonus_') || Boolean(rec.bonusResult)) {
              setSelectedPhaseForModal(null);
              setViewingBonusRecord(rec);
            } else {
              onViewReport(rec);
            }
          }}
          onStartScarfTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowScarfRunner(true);
          }}
          onStartTKITest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowTKIRunner(true);
          }}
          onStartLiderancaTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowLiderancaRunner(true);
          }}
          onStartSEITest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowSEIRunner(true);
          }}
          onStartBigFiveTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowBigFiveRunner(true);
          }}
          onStartYSQTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowYSQRunner(true);
          }}
          onStartApegoTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowApegoRunner(true);
          }}
          onStartTriadeTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowTriadeRunner(true);
          }}
          onStartMentalidadeTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowMentalidadeRunner(true);
          }}
          onStartMindsetTopTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowMindsetTopRunner(true);
          }}
          onStartSabotadoresTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowSabotadoresRunner(true);
          }}
          onStartAncorasTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowAncorasRunner(true);
          }}
          onStartIETest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowIERunner(true);
          }}
          onStartDERSTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowDERSRunner(true);
          }}
          onStartPEAPTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowPEAPRunner(true);
          }}
          onStartPERMATest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowPERMARunner(true);
          }}
          onStartTCITest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowTCIRunner(true);
          }}
          onStartKTSTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowKTSRunner(true);
          }}
          onStartReacaoTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowReacaoRunner(true);
          }}
          onStartEneagramaTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowEneagramaRunner(true);
          }}
          onStartOrigemDiscTest={() => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            setShowOrigemDiscRunner(true);
          }}
          onRequestUnlockTest={(testId) => {
            setSelectedPhaseForModal(null);
            if (isReadOnlyLocalMode && onOpenOffers) {
              onOpenOffers();
              return;
            }
            setStoreHighlightTestId(testId);
            setShowStoreModal(true);
          }}
          onStartBonusInstrument={(entry) => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            if (entry.library === 'professional' && !getProfessionalAccessState(currentUser.id).unlocked) {
              setBonusGateEntry(entry);
            } else {
              setActiveBonusInstrument(entry);
            }
          }}
          onStartBonusBattery={(battery) => {
            if (redirectReadOnlyToOffers()) return;
            setSelectedPhaseForModal(null);
            if (battery.requiresProfessional && !getProfessionalAccessState(currentUser.id).unlocked) {
              setBonusBatteryGate(battery);
            } else {
              setActiveBonusBattery(battery);
            }
          }}
          onViewBonusReport={(rec) => {
            setSelectedPhaseForModal(null);
            setViewingBonusRecord(rec);
          }}
        />
      )}

      {/* ── MODAL LOJA DE PACOTES & LIBERAÇÃO AUTOMÁTICA ── */}
      {showStoreModal && (
        <PersonalStoreModal
          currentUser={currentUser}
          highlightTestId={storeHighlightTestId}
          onClose={() => {
            setShowStoreModal(false);
            setStoreHighlightTestId(null);
          }}
          onStartUnlockedTest={(testId) => handleLaunchTestById(testId)}
        />
      )}

      {/* ── MODAL APP (PWA) & SALVAMENTO AUTOMÁTICO EM DOCUMENTOS ── */}
      {showSyncModal && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Instalar App &amp; Salvar Testes em Documentos
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Instale o Assessment COMET no dispositivo e configure o backup automático dos seus resultados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSyncModal(false)}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto">
              <WorkspaceSyncPanel mode="personal" testsForBackup={myTests} />
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL TESTE TRÍADE OBSCURA SD3 (ÁREA ORIGEM) ── */}
      {showTriadeRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <TriadeModule
            currentUser={currentUser}
            initialViewMode="form"
            onClose={() => setShowTriadeRunner(false)}
            onCompleted={(record) => {
              setShowTriadeRunner(false);
              setTests(getStoredTests());
              if (record) setViewingTriadeRecord(record);
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO TRÍADE OBSCURA SD3 (ÁREA ORIGEM) ── */}
      {viewingTriadeRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <TriadeModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingTriadeRecord.triadeResult || null}
            onClose={() => setViewingTriadeRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE MAPA DO PERFIL MENTAL & SEI 360° (ÁREA MENTALIDADE) ── */}
      {showMentalidadeRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <MentalidadeModule
            currentUser={currentUser}
            initialViewMode="questionnaire"
            onClose={() => {
              setShowMentalidadeRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO PERFIL MENTAL & SEI 360° (ÁREA MENTALIDADE) ── */}
      {viewingMentalidadeRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <MentalidadeModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={
              viewingMentalidadeRecord.mapaMentalResult
                ? {
                    ...viewingMentalidadeRecord.mapaMentalResult,
                    seiResult:
                      viewingMentalidadeRecord.seiResult ||
                      viewingMentalidadeRecord.mapaMentalResult.seiResult,
                  }
                : null
            }
            onClose={() => setViewingMentalidadeRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE MINDSET DE CRESCIMENTO DWECK & COMET (ÁREA MENTALIDADE) ── */}
      {showMindsetTopRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <MindsetTopModule
            currentUser={currentUser}
            initialViewMode="assessment"
            onClose={() => setShowMindsetTopRunner(false)}
            onCompleted={(rec) => {
              setShowMindsetTopRunner(false);
              setTests(getStoredTests());
              if (rec) setViewingMindsetTopRecord(rec);
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO MINDSET TOP (ÁREA MENTALIDADE) ── */}
      {viewingMindsetTopRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <MindsetTopModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingMindsetTopRecord.mindsetTopResult || viewingMindsetTopRecord}
            onClose={() => setViewingMindsetTopRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE SABOTADORES DA MENTE + MAAS (ÁREA MENTALIDADE) ── */}
      {showSabotadoresRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <SabotadoresModule
            currentUser={currentUser}
            initialViewMode="quiz"
            onClose={() => {
              setShowSabotadoresRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO SABOTADORES + MAAS (ÁREA MENTALIDADE) ── */}
      {viewingSabotadoresRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <SabotadoresModule
            currentUser={currentUser}
            initialViewMode="results"
            initialResult={
              viewingSabotadoresRecord.sabotadoresResult
                ? {
                    ...viewingSabotadoresRecord.sabotadoresResult,
                    maasResult:
                      viewingSabotadoresRecord.maasResult ||
                      viewingSabotadoresRecord.sabotadoresResult.maasResult,
                  }
                : null
            }
            onClose={() => setViewingSabotadoresRecord(null)}
          />
        </div>
      )}

      {/* ── MODAL TESTE P³ - PERFIL PROFISSIONAL POTENCIAL (ÁREA MENTALIDADE) ── */}
      {showAncorasRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <AncorasModule
            currentUser={currentUser}
            initialViewMode="home"
            onClose={() => {
              setShowAncorasRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO P³ - PERFIL PROFISSIONAL POTENCIAL (ÁREA MENTALIDADE) ── */}
      {viewingAncorasRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <AncorasModule
            currentUser={currentUser}
            initialViewMode="result"
            initialResult={viewingAncorasRecord.ancorasResult || null}
            onClose={() => {
              setViewingAncorasRecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE INTELIGÊNCIA EMOCIONAL COMET IE (ÁREA EMOCIONAL) ── */}
      {showIERunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <IEModule
            currentUser={currentUser}
            initialViewMode="questionnaire"
            onClose={() => {
              setShowIERunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO INTELIGÊNCIA EMOCIONAL (ÁREA EMOCIONAL) ── */}
      {viewingIERecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <IEModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingIERecord.ieResult || null}
            onClose={() => {
              setViewingIERecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE DERS-36 REGULAÇÃO EMOCIONAL (ÁREA EMOCIONAL) ── */}
      {showDERSRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <DERSModule
            currentUser={currentUser}
            initialViewMode="questionnaire"
            onClose={() => {
              setShowDERSRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO DERS-36 + AUTORREGULAÇÃO (ÁREA EMOCIONAL) ── */}
      {viewingDERSRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <DERSModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={
              viewingDERSRecord.dersResult
                ? {
                    ...viewingDERSRecord.dersResult,
                    autorregulacaoResult:
                      viewingDERSRecord.autorregulacaoResult ||
                      viewingDERSRecord.dersResult.autorregulacaoResult,
                  }
                : null
            }
            onClose={() => {
              setViewingDERSRecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE PEAP — MENTALIDADE DE REALIZAÇÃO (ÁREA EMOCIONAL) ── */}
      {showPEAPRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <PEAPModule
            currentUser={currentUser}
            initialViewMode="testing"
            onClose={() => {
              setShowPEAPRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO PEAP (ÁREA EMOCIONAL) ── */}
      {viewingPEAPRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <PEAPModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingPEAPRecord.peapResult || null}
            onClose={() => {
              setViewingPEAPRecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE PERMA — BEM-ESTAR & FLORESCIMENTO (ÁREA EMOCIONAL) ── */}
      {showPERMARunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <PERMAModule
            currentUser={currentUser}
            initialViewMode="quiz"
            onClose={() => {
              setShowPERMARunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO PERMA (ÁREA EMOCIONAL) ── */}
      {viewingPERMARecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <PERMAModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingPERMARecord.permaResult || null}
            onClose={() => {
              setViewingPERMARecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE TCI — TEMPERAMENTO & CARÁTER CLONINGER (ÁREA TEMPERAMENTOS) ── */}
      {showTCIRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <TCIModule
            currentUser={currentUser}
            initialViewMode="quiz"
            onClose={() => {
              setShowTCIRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO TCI (ÁREA TEMPERAMENTOS) ── */}
      {viewingTCIRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <TCIModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingTCIRecord.tciResult || null}
            onClose={() => {
              setViewingTCIRecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE KTS-II — TEMPERAMENTOS DE KEIRSEY (ÁREA TEMPERAMENTOS) ── */}
      {showKTSRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <KTSModule
            currentUser={currentUser}
            initialViewMode="quiz"
            onClose={() => {
              setShowKTSRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO KTS-II (ÁREA TEMPERAMENTOS) ── */}
      {viewingKTSRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <KTSModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingKTSRecord.ktsResult || null}
            onClose={() => {
              setViewingKTSRecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE PADRÃO DE REAÇÃO À FRUSTRAÇÃO (ÁREA TEMPERAMENTOS) ── */}
      {showReacaoRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <ReacaoModule
            currentUser={currentUser}
            initialViewMode="quiz"
            onClose={() => {
              setShowReacaoRunner(false);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO PADRÃO DE REAÇÃO (ÁREA TEMPERAMENTOS) ── */}
      {viewingReacaoRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <ReacaoModule
            currentUser={currentUser}
            initialViewMode="report"
            initialResult={viewingReacaoRecord.reacaoResult || null}
            onClose={() => {
              setViewingReacaoRecord(null);
              setTests(getStoredTests());
            }}
            onRecordSaved={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE ENEAGRAMA DAS PERSONALIDADES (ÁREA BÔNUS) ── */}
      {showEneagramaRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <EneagramaModule
            currentUser={currentUser}
            initialViewMode="quiz"
            onClose={() => {
              setShowEneagramaRunner(false);
              setTests(getStoredTests());
            }}
            onCompleted={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO ENEAGRAMA (ÁREA BÔNUS) ── */}
      {viewingEneagramaRecord && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          {viewingEneagramaRecord.eneagramaResult ? (
            <EneagramaModule
              currentUser={currentUser}
              initialViewMode="result"
              initialResult={viewingEneagramaRecord.eneagramaResult}
              onClose={() => {
                setViewingEneagramaRecord(null);
                setTests(getStoredTests());
              }}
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
                  onClick={() => setViewingEneagramaRecord(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold"
                >
                  Fechar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MODAL TESTE ORIGEM DISC (ÁREA BÔNUS AO LADO DO ENEAGRAMA) ── */}
      {showOrigemDiscRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <OrigemDiscModule
            currentUser={currentUser}
            allTests={tests}
            initialViewMode="quiz"
            onStartDiscRequested={() => {
              setShowOrigemDiscRunner(false);
              onStartDiscTest();
            }}
            onClose={() => {
              setShowOrigemDiscRunner(false);
              setTests(getStoredTests());
            }}
            onCompleted={() => {
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO ORIGEM DISC (ÁREA BÔNUS) ── */}
      {viewingOrigemDiscRecord && viewingOrigemDiscRecord.origemDiscResult && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <OrigemDiscModule
            currentUser={currentUser}
            allTests={tests}
            initialViewMode="result"
            initialResult={viewingOrigemDiscRecord.origemDiscResult}
            onStartDiscRequested={() => {
              setViewingOrigemDiscRecord(null);
              onStartDiscTest();
            }}
            onClose={() => {
              setViewingOrigemDiscRecord(null);
              setTests(getStoredTests());
            }}
          />
        </div>
      )}

      {/* ── MODAL TESTE RODA DA VIDA & RODA DAS COMPETÊNCIAS (BÔNUS NÍVEL 3) ── */}
      {showRodaVidaCompetenciasRunner && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <RodaVidaCompetenciasModule
            participantName={currentUser.name}
            onCancel={() => {
              setShowRodaVidaCompetenciasRunner(false);
              setTests(getStoredTests());
            }}
            onExit={() => {
              setShowRodaVidaCompetenciasRunner(false);
              setTests(getStoredTests());
            }}
            onComplete={(computed) => {
              const newRecord: CompletedTestRecord = {
                id: `rec_roda_vida_competencias_${Date.now()}`,
                participantId: currentUser.id,
                participantName: currentUser.name,
                participantEmail: currentUser.email,
                companyId: currentUser.companyId,
                companyName: companyDisplay,
                testType: 'roda_vida_competencias',
                testTitle: 'Roda da Vida & Roda das Competências',
                completedAt: computed.completedAt,
                scores: { D: 0, I: 0, S: 0, C: 0 },
                primaryStyle: 'S',
                blendKey: `Vida ${computed.wheelAverage.toFixed(1)} · Comp ${computed.competenceAverage.toFixed(1)}`,
                rodaVidaCompetenciasResult: computed,
              };
              saveCompletedTest(newRecord);
              setTests(getStoredTests());
              setJustCompletedTestId('roda_vida_competencias');
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DO RELATÓRIO RODA DA VIDA & COMPETÊNCIAS ── */}
      {viewingRodaVidaCompetenciasRecord && viewingRodaVidaCompetenciasRecord.rodaVidaCompetenciasResult && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <RodaVidaCompetenciasModule
            participantName={viewingRodaVidaCompetenciasRecord.participantName || currentUser.name}
            initialResult={viewingRodaVidaCompetenciasRecord.rodaVidaCompetenciasResult}
            onExit={() => {
              setViewingRodaVidaCompetenciasRecord(null);
              setTests(getStoredTests());
            }}
            onRetake={() => {
              setViewingRodaVidaCompetenciasRecord(null);
              setShowRodaVidaCompetenciasRunner(true);
            }}
          />
        </div>
      )}

      {/* ── MODAL RUNNER INSTRUMENTOS BÔNUS (7 ÁREAS TEMÁTICAS) ── */}
      {activeBonusInstrument && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <BonusTestRunner
            instrument={activeBonusInstrument}
            participantName={currentUser.name}
            participantEmail={currentUser.email}
            participantId={currentUser.id}
            companyId={currentUser.companyId}
            companyName={companyDisplay}
            professionalAccess={getProfessionalAccessState(currentUser.id)}
            onCancel={() => setActiveBonusInstrument(null)}
            onComplete={(savedRecord) => {
              setActiveBonusInstrument(null);
              setTests(getStoredTests());
              setViewingBonusRecord(savedRecord);
            }}
          />
        </div>
      )}

      {/* ── MODAL BATERIA MULTI-BLOCOS BÔNUS ── */}
      {activeBonusBattery && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <BonusMultiBlockRunner
            battery={activeBonusBattery}
            participantName={currentUser.name}
            participantEmail={currentUser.email}
            participantId={currentUser.id}
            companyId={currentUser.companyId}
            companyName={companyDisplay}
            professionalAccess={getProfessionalAccessState(currentUser.id)}
            onCancel={() => setActiveBonusBattery(null)}
            onCompleteBattery={(savedRecords) => {
              setActiveBonusBattery(null);
              setTests(getStoredTests());
              const preferred =
                savedRecords[savedRecords.length - 1] || savedRecords[0];
              if (preferred) {
                setViewingBonusRecord(preferred);
              }
            }}
          />
        </div>
      )}

      {/* ── MODAL VISUALIZAÇÃO DE RELATÓRIO BÔNUS ── */}
      {viewingBonusRecord && viewingBonusRecord.bonusResult && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          <BonusReportView
            result={viewingBonusRecord.bonusResult}
            allTestsByType={testsByType}
            onSelectBonusRecord={(rec) => setViewingBonusRecord(rec)}
            onClose={() => {
              setViewingBonusRecord(null);
              setTests(getStoredTests());
            }}
            onRetake={
              !isReadOnlyLocalMode && getBonusInstrumentByCometId(viewingBonusRecord.testType)?.activeConfig
                ? () => {
                    const entry = getBonusInstrumentByCometId(viewingBonusRecord.testType);
                    setViewingBonusRecord(null);
                    if (entry && entry.activeConfig) {
                      setActiveBonusInstrument(entry);
                    }
                  }
                : undefined
            }
          />
        </div>
      )}

      {/* ── MODAL REGISTRO PROFISSIONAL (ÁREA 07 BÔNUS) ── */}
      <ProfessionalGateModal
        isOpen={Boolean(bonusGateEntry || bonusBatteryGate)}
        initialState={getProfessionalAccessState(currentUser.id)}
        defaultProfessionalName={currentUser.name}
        onClose={() => {
          setBonusGateEntry(null);
          setBonusBatteryGate(null);
        }}
        onConfirm={(next) => {
          saveProfessionalAccessState(currentUser.id, next);
          if (bonusBatteryGate) {
            const bat = bonusBatteryGate;
            setBonusBatteryGate(null);
            setActiveBonusBattery(bat);
            return;
          }
          const target = bonusGateEntry;
          setBonusGateEntry(null);
          if (target) {
            setActiveBonusInstrument(target);
          }
        }}
      />

      {/* Registro dinâmico do bridge do IAN persistente global */}
      {(() => {
        bridgeHandlersRef.current = {
          onViewReport: (rec, options) => {
            const tid = (rec.testType || 'disc').toLowerCase();
            if (tid === 'disc') {
              onViewReport(rec, options);
              return;
            }
            if (tid === 'temperamento' || rec.id.includes('temperamento')) setViewingTemperamentoRecord(rec);
            else if (tid === 'scarf' || rec.id.includes('scarf')) setViewingScarfRecord(rec);
            else if (tid === 'tki' || rec.id.includes('tki')) setViewingTKIRecord(rec);
            else if (tid === 'competencia_lideranca' || tid === 'lideranca' || rec.id.includes('lideranca')) setViewingLiderancaRecord(rec);
            else if (tid === 'sei' || rec.id.includes('sei')) setViewingSEIRecord(rec);
            else if (tid === 'bigfive' || rec.id.includes('bigfive')) setViewingBigFiveRecord(rec);
            else if (tid === 'ysq' || rec.id.includes('ysq')) setViewingYSQRecord(rec);
            else if (tid === 'apego' || rec.id.includes('apego')) setViewingApegoRecord(rec);
            else if (tid === 'triade' || rec.id.includes('triade')) setViewingTriadeRecord(rec);
            else if (tid === 'mapamental' || tid === 'mentalidade' || rec.id.includes('mapamental')) setViewingMentalidadeRecord(rec);
            else if (tid === 'mindset_top' || tid === 'mindset' || rec.id.includes('mindset')) setViewingMindsetTopRecord(rec);
            else if (tid === 'sabotadores' || rec.id.includes('sabotadores')) setViewingSabotadoresRecord(rec);
            else if (tid === 'ancoras' || rec.id.includes('ancoras')) setViewingAncorasRecord(rec);
            else if (tid === 'ie' || rec.id.includes('rec_ie_')) setViewingIERecord(rec);
            else if (tid === 'ders' || rec.id.includes('rec_ders_')) setViewingDERSRecord(rec);
            else if (tid === 'peap' || rec.id.includes('rec_peap_')) setViewingPEAPRecord(rec);
            else if (tid === 'perma' || rec.id.includes('rec_perma_')) setViewingPERMARecord(rec);
            else if (tid === 'tci' || rec.id.includes('rec_tci_')) setViewingTCIRecord(rec);
            else if (tid === 'kts' || rec.id.includes('rec_kts_')) setViewingKTSRecord(rec);
            else if (tid === 'reacao' || rec.id.includes('rec_reacao_')) setViewingReacaoRecord(rec);
            else if (tid === 'eneagrama' || tid === 'enneagram' || rec.id.includes('eneagram')) setViewingEneagramaRecord(rec);
            else if (tid === 'origem_disc' || rec.id.includes('origem_disc') || Boolean(rec.origemDiscResult)) setViewingOrigemDiscRecord(rec);
            else if (tid === 'roda_vida_competencias' || rec.id.includes('roda_vida_competencias') || Boolean(rec.rodaVidaCompetenciasResult)) setViewingRodaVidaCompetenciasRecord(rec);
            else if (tid.startsWith('bonus_') || Boolean(rec.bonusResult)) setViewingBonusRecord(rec);
            else onViewReport(rec, options);
          },
          onOpenPdi: (rec) => {
            const discRec = rec && (rec.testType || 'disc') === 'disc' ? rec : testsByType['disc'];
            if (discRec) {
              onViewReport(discRec, { initialTab: 'pdi' });
              return;
            }
            if (testsByType['ie']) {
              setViewingIERecord(testsByType['ie']);
              return;
            }
            if (testsByType['reacao']) {
              setViewingReacaoRecord(testsByType['reacao']);
              return;
            }
            onStartDiscTest();
          },
          onOpenArea: (areaId) => {
            const areaMap: Record<string, string> = {
              comportamento: 'disc',
              origem: 'bigfive',
              mentalidade: 'mapamental',
              emocional: 'ie',
              temperamento: 'temperamento',
              bonus: 'bonus_hub',
            };
            const phaseId = areaMap[areaId] || areaId;
            setFocusedTrackId(phaseId);
            setSelectedPhaseForModal(phaseId);
          },
          onLaunchTest: (tid) => handleLaunchTestById(tid),
          onOpenMyResults: () => setShowMyResultsModal(true),
          onOpenReportCenter: onOpenReportsCenter,
          onNavigateSection: (sec) => {
            if ((sec === 'packages' || sec === 'individual') && !showStoreModal) {
              if (onOpenOffers) onOpenOffers();
              else setShowStoreModal(true);
            }
          },
          onOpenOffers: (tid) => {
            if (onOpenOffers) onOpenOffers();
            else {
              setStoreHighlightTestId(tid || null);
              setShowStoreModal(true);
            }
          },
          onOpenProfile360: () => setShowProfile360Modal(true),
        };
        return null;
      })()}

      {/* Sincronização passiva do bridge no mount/navegação interna */}
      <IanPersonalBridgeSync
        enabled={hideIan}
        navigationContext={ianNavigationContext}
        handlersRef={bridgeHandlersRef}
      />

      {/* ── AMBIENTE CENTRAL DO IAN (INTELIGÊNCIA ARTIFICIAL DE NEURODESENVOLVIMENTO) ── */}
      {!hideIan && (
        <IanWorkspace
          currentUser={currentUser}
          suppressAutoOpen={Boolean(autoLaunchTestId || justUnlockedTestIds.length > 0)}
          navigationContext={ianNavigationContext}
          onViewReport={(rec, options) => bridgeHandlersRef.current?.onViewReport(rec, options)}
          onOpenPdi={(rec) => bridgeHandlersRef.current?.onOpenPdi(rec)}
          onOpenArea={(areaId) => bridgeHandlersRef.current?.onOpenArea(areaId)}
          onLaunchTest={(tid) => bridgeHandlersRef.current?.onLaunchTest(tid)}
          onOpenMyResults={() => bridgeHandlersRef.current?.onOpenMyResults()}
          onOpenReportCenter={onOpenReportsCenter}
          onNavigateSection={(sec) => bridgeHandlersRef.current?.onNavigateSection(sec)}
          onOpenOffers={(tid) => bridgeHandlersRef.current?.onOpenOffers(tid)}
          onOpenProfile360={() => bridgeHandlersRef.current?.onOpenProfile360?.()}
        />
      )}
    </div>
  );
};

const IanPersonalBridgeSync: React.FC<{
  enabled: boolean;
  navigationContext: IanNavigationContext;
  handlersRef: React.MutableRefObject<{
    onViewReport: (rec: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
    onOpenPdi: (rec?: CompletedTestRecord) => void;
    onOpenArea: (areaId: string) => void;
    onLaunchTest: (tid: string) => void;
    onOpenMyResults: () => void;
    onOpenReportCenter?: () => void;
    onNavigateSection: (sec: string) => void;
    onOpenOffers: (tid?: string) => void;
    onOpenProfile360?: () => void;
  } | null>;
}> = ({ enabled, navigationContext, handlersRef }) => {
  useEffect(() => {
    if (!enabled) return;
    registerIanLiveBridge({
      source: 'personal',
      navigationContext: {
        ...navigationContext,
        pageLabel:
          navigationContext.pageLabel ||
          (navigationContext.isRunningTest
            ? 'Avaliação em andamento'
            : navigationContext.isViewingReport
            ? 'Relatório Individual'
            : 'Painel Pessoal · Jornada'),
      },
      onViewReport: (rec, opts) => handlersRef.current?.onViewReport(rec, opts),
      onOpenPdi: (rec) => handlersRef.current?.onOpenPdi(rec),
      onOpenArea: (areaId) => handlersRef.current?.onOpenArea(areaId),
      onLaunchTest: (tid) => handlersRef.current?.onLaunchTest(tid),
      onOpenMyResults: () => handlersRef.current?.onOpenMyResults(),
      onOpenReportCenter: () => handlersRef.current?.onOpenReportCenter?.(),
      onNavigateSection: (sec) => handlersRef.current?.onNavigateSection(sec),
      onOpenOffers: (tid) => handlersRef.current?.onOpenOffers(tid),
      onOpenProfile360: () => handlersRef.current?.onOpenProfile360?.(),
    });
  }, [enabled, navigationContext, handlersRef]);

  useEffect(() => {
    if (!enabled) return;
    return () => clearIanLiveBridge('personal');
  }, [enabled]);

  return null;
};
