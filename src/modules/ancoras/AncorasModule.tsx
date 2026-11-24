import React, { useState, useEffect, useRef } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import {
  AnchorLetter,
  CAREER_ANCHORS,
  QUESTIONS,
  Question,
  SCALE_DESCRIPTIONS,
  getSynergyAnalysis,
  ANCHOR_TUTORIAL_DATA,
  SAMPLE_PROFILES,
} from './data';
import {
  Sun,
  Moon,
  RotateCcw,
  Share2,
  Printer,
  Copy,
  Check,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Star,
  Award,
  Briefcase,
  Cpu,
  Compass,
  ShieldCheck,
  Rocket,
  HeartHandshake,
  Target,
  SunMedium,
  BarChart3,
  Layers,
  ListChecks,
  ChevronRight,
  ChevronDown,
  HelpCircle,
  Eye,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  Play,
  X,
  CheckSquare,
  Square,
  Clock,
  History,
  User,
} from 'lucide-react';
import CabinApp from './CabinApp';
import RiasecApp from './RiasecApp';
import IntegratedReportApp from './IntegratedReportApp';
import P3HomeGuide from './P3HomeGuide';
import { INTEGRATED_DEMO_PROFILES } from './integratedReportEngine';
import { TestAnswers as RiasecAnswers, calculateRiasecResult } from './riasecData';
import { calculateCabinScores } from './cabinData';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';

const STORAGE_KEY = 'ancora-carreira-progress-v1';
const ANCORAS_COMPLETED_STORAGE_KEY = 'comet_ancoras_completed_v1';
const TOTAL_QUESTIONS = QUESTIONS.length;
const BLOCK_SIZE = 4;
const TOTAL_BLOCKS = Math.ceil(TOTAL_QUESTIONS / BLOCK_SIZE);
const BONUS_LIMIT = 3;
const BONUS_POINTS = 4;
const ANCHOR_ORDER: AnchorLetter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const AUTO_ADVANCE_MS = 180;

interface SavedState {
  blockIndex: number;
  ratings: Record<number, number>;
  bonus: number[];
}

const safeStorage = {
  get(): SavedState | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  set(data: SavedState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage blocked (private mode, etc.)
    }
  },
  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  },
};

function isValidProgress(saved: unknown): saved is SavedState {
  if (!saved || typeof saved !== 'object') return false;
  const s = saved as Partial<SavedState>;
  return (
    typeof s.ratings === 'object' &&
    s.ratings !== null &&
    Array.isArray(s.bonus) &&
    Object.keys(s.ratings).length > 0 &&
    Object.keys(s.ratings).length <= TOTAL_QUESTIONS &&
    s.bonus.length <= BONUS_LIMIT
  );
}

function clampBlockIndex(value: unknown): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.min(Math.max(n, 0), TOTAL_BLOCKS);
}

export function computeAncorasAverages(
  ratings: Record<number, number>,
  bonus: number[]
): Record<AnchorLetter, number> {
  const sums: Record<AnchorLetter, number> = {
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    E: 0,
    F: 0,
    G: 0,
    H: 0,
  };
  QUESTIONS.forEach((q) => {
    const base = ratings[q.number] || 0;
    const extra = bonus.includes(q.number) ? BONUS_POINTS : 0;
    sums[q.anchor] += base + extra;
  });
  const averages: Partial<Record<AnchorLetter, number>> = {};
  ANCHOR_ORDER.forEach((letter) => {
    averages[letter] = sums[letter] / 5;
  });
  return averages as Record<AnchorLetter, number>;
}

export function sortAnchorsByScore(
  averages: Record<AnchorLetter, number>
): AnchorLetter[] {
  return ANCHOR_ORDER.slice().sort((a, b) => {
    if (averages[b] !== averages[a]) return averages[b] - averages[a];
    return ANCHOR_ORDER.indexOf(a) - ANCHOR_ORDER.indexOf(b);
  });
}

function AnchorIcon({
  letter,
  className = 'w-5 h-5',
}: {
  letter: AnchorLetter;
  className?: string;
}) {
  switch (letter) {
    case 'A':
      return <Cpu className={className} />;
    case 'B':
      return <Briefcase className={className} />;
    case 'C':
      return <Compass className={className} />;
    case 'D':
      return <ShieldCheck className={className} />;
    case 'E':
      return <Rocket className={className} />;
    case 'F':
      return <HeartHandshake className={className} />;
    case 'G':
      return <Target className={className} />;
    case 'H':
      return <SunMedium className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export interface AncorasModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'home' | 'assessment' | 'history' | 'result';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const AncorasModule: React.FC<AncorasModuleProps> = ({
  currentUser,
  initialViewMode = 'home',
  initialResult,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  type Screen = 'home' | 'quiz' | 'bonus' | 'result';
  type ResultTab = 'overview' | 'anchors' | 'synergy' | 'audit';
  type ActiveView = 'home' | 'assessment' | 'history';
  type AssessmentModule = 'riasec' | 'cabin' | 'ancoras';
  type HistoryReportTab = 'integrated' | 'riasec' | 'cabin' | 'ancoras';

  const resolvedInitialRatings: Record<number, number> =
    initialResult?.ratings || initialResult?.ancorasResult?.ratings || {};
  const resolvedInitialBonus: number[] = Array.isArray(initialResult?.bonus)
    ? initialResult.bonus
    : Array.isArray(initialResult?.ancorasResult?.bonus)
    ? initialResult.ancorasResult.bonus
    : [];
  const resolvedInitialRiasec: RiasecAnswers =
    initialResult?.riasecAnswers || initialResult?.ancorasResult?.riasecAnswers || {};
  const resolvedInitialCabin: Record<number, number> =
    initialResult?.cabinAnswers || initialResult?.ancorasResult?.cabinAnswers || {};

  const initialAncorasDone =
    Object.keys(resolvedInitialRatings).length >= 40 && resolvedInitialBonus.length > 0;
  const initialCabinDone = Object.keys(resolvedInitialCabin).length >= 164;
  const initialRiasecDone = (() => {
    let blocks = 0;
    for (let i = 1; i <= 12; i++) {
      const b = resolvedInitialRiasec[i];
      if (b && b.first && b.second && b.third) blocks++;
    }
    return blocks >= 12;
  })();

  const hasInitialReport =
    initialViewMode === 'result' ||
    initialViewMode === 'history' ||
    initialAncorasDone ||
    initialCabinDone ||
    initialRiasecDone;

  // Sincronização de tema com o COMET
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('disc_theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('disc_theme', 'dark');
      setTheme('dark');
    }
    window.dispatchEvent(new Event('themechange'));
  };

  const getInitialHistoryTab = (): HistoryReportTab => {
    const doneCount =
      (initialRiasecDone ? 1 : 0) + (initialCabinDone ? 1 : 0) + (initialAncorasDone ? 1 : 0);
    if (doneCount === 1) {
      if (initialRiasecDone) return 'riasec';
      if (initialCabinDone) return 'cabin';
      if (initialAncorasDone) return 'ancoras';
    }
    return 'integrated';
  };

  const [activeView, setActiveView] = useState<ActiveView>(
    hasInitialReport ? 'history' : initialViewMode === 'assessment' ? 'assessment' : 'home'
  );
  const [activeAssessment, setActiveAssessment] = useState<AssessmentModule>('riasec');
  const [selectedHistoryPersonId, setSelectedHistoryPersonId] = useState<string | null>(
    hasInitialReport ? 'self' : null
  );
  const [historyReportTab, setHistoryReportTab] = useState<HistoryReportTab>(getInitialHistoryTab);
  const [completedAncoras, setCompletedAncoras] = useState<{
    ratings: Record<number, number>;
    bonus: number[];
    completedAt: string;
  } | null>(() =>
    initialAncorasDone
      ? {
          ratings: resolvedInitialRatings,
          bonus: resolvedInitialBonus,
          completedAt: initialResult?.completedAt || new Date().toISOString(),
        }
      : null
  );

  // Helpers to read COMPLETED CABIN and RIASEC records safely (prioritizing initialResult when provided)
  const getCabinAnswersFromStorage = (): Record<number, number> => {
    if (initialCabinDone) {
      return resolvedInitialCabin;
    }
    try {
      const raw = localStorage.getItem('comet_cabin_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.answers === 'object' && Object.keys(parsed.answers).length >= 164) {
          return parsed.answers;
        }
      }
    } catch {
      // ignore
    }
    return resolvedInitialCabin;
  };

  const getRiasecAnswersFromStorage = (): RiasecAnswers => {
    if (initialRiasecDone) {
      return resolvedInitialRiasec;
    }
    try {
      const raw = localStorage.getItem('comet_riasec_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.answers === 'object') {
          let blocks = 0;
          for (let i = 1; i <= 12; i++) {
            const b = parsed.answers[i];
            if (b && b.first && b.second && b.third) blocks++;
          }
          if (blocks >= 12) return parsed.answers;
        }
      }
    } catch {
      // ignore
    }
    return resolvedInitialRiasec;
  };

  const [screen, setScreen] = useState<Screen>('home');
  const [blockIndex, setBlockIndex] = useState<number>(0);
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [visitedQuestionIndices, setVisitedQuestionIndices] = useState<Set<number>>(() => new Set([0]));
  const [ancorasValidationNotice, setAncorasValidationNotice] = useState<string | null>(null);
  const [ratings, setRatings] = useState<Record<number, number>>(resolvedInitialRatings);
  const [bonus, setBonus] = useState<number[]>(resolvedInitialBonus);
  const [savedProgress, setSavedProgress] = useState<SavedState | null>(null);
  const [ancorasIntroAccepted, setAncorasIntroAccepted] = useState<boolean>(false);
  const [ancorasStatusModal, setAncorasStatusModal] = useState<AssessmentBlockStatus>(null);
  const [ancorasLastElapsed, setAncorasLastElapsed] = useState<number>(0);
  const [resultTab, setResultTab] = useState<ResultTab>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [activeDemoId, setActiveDemoId] = useState<string>(SAMPLE_PROFILES[0].id);
  const ancorasConfig = getAssessmentConfig('ancoras');
  const [tutorialFilter, setTutorialFilter] = useState<'all' | 'top' | AnchorLetter>('all');
  const [expandedTutorialLetters, setExpandedTutorialLetters] = useState<Record<string, boolean>>({
    A: true,
    B: true,
    C: true,
    D: true,
    E: true,
    F: true,
    G: true,
    H: true,
  });

  const toggleTutorialCard = (letter: string) => {
    setExpandedTutorialLetters((prev) => ({
      ...prev,
      [letter]: !prev[letter],
    }));
  };

  const toggleAllTutorialCards = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    ANCHOR_ORDER.forEach((l) => {
      next[l] = expand;
    });
    setExpandedTutorialLetters(next);
  };

  // Evaluation launcher & journey states
  const [isStartTestModalOpen, setIsStartTestModalOpen] = useState<boolean>(false);
  const [testModeSelection, setTestModeSelection] = useState<'integrated' | 'individual'>('integrated');
  const [selectedIndividualTest, setSelectedIndividualTest] = useState<'ancoras' | 'cabin' | 'riasec'>('riasec');
  const [selectedIntegratedModules, setSelectedIntegratedModules] = useState<{
    ancoras: boolean;
    cabin: boolean;
    riasec: boolean;
  }>({
    ancoras: true,
    cabin: true,
    riasec: true,
  });

  interface IntegratedJourneyState {
    active: boolean;
    queue: ('ancoras' | 'cabin' | 'riasec')[];
    currentIndex: number;
  }

  const [integratedJourney, setIntegratedJourney] = useState<IntegratedJourneyState>({
    active: false,
    queue: ['riasec', 'cabin', 'ancoras'],
    currentIndex: 0,
  });

  const [cabinInitialStep, setCabinInitialStep] = useState<
    'intro' | 'instructions' | 'test' | 'review' | 'report' | undefined
  >(undefined);
  const [riasecInitialScreen, setRiasecInitialScreen] = useState<
    'home' | 'quiz' | 'result' | undefined
  >(undefined);

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getModuleName = (mod: 'ancoras' | 'cabin' | 'riasec'): string => {
    switch (mod) {
      case 'riasec':
        return '1. RIASEC Holland (Descoberta)';
      case 'cabin':
        return '2. CABIN Interesses Básicos (Exploração)';
      case 'ancoras':
        return '3. Âncoras de Carreira (Direcionamento)';
    }
  };

  const getNextModuleName = (): string | undefined => {
    if (!integratedJourney.active) return undefined;
    const nextIdx = integratedJourney.currentIndex + 1;
    if (nextIdx < integratedJourney.queue.length) {
      return getModuleName(integratedJourney.queue[nextIdx]);
    }
    return undefined;
  };

  // Persiste o registro unificado P³ no COMET sempre que qualquer um dos 3 testes for concluído
  const persistP3RecordToComet = (overrides?: {
    ancorasRatings?: Record<number, number>;
    ancorasBonus?: number[];
    riasecAnswers?: RiasecAnswers;
    cabinAnswers?: Record<number, number>;
  }) => {
    const liveRatings =
      overrides?.ancorasRatings ||
      (Object.keys(ratings).length >= 40 && bonus.length > 0
        ? ratings
        : completedAncoras?.ratings || resolvedInitialRatings);
    const liveBonus =
      overrides?.ancorasBonus ||
      (Object.keys(ratings).length >= 40 && bonus.length > 0
        ? bonus
        : completedAncoras?.bonus || resolvedInitialBonus);
    const liveRiasec = overrides?.riasecAnswers || getRiasecAnswersFromStorage();
    const liveCabin = overrides?.cabinAnswers || getCabinAnswersFromStorage();

    const ancorasDone = Object.keys(liveRatings).length >= 40 && liveBonus.length > 0;
    const cabinDone = Object.keys(liveCabin).length >= 164;
    let riasecBlocks = 0;
    for (let i = 1; i <= 12; i++) {
      const b = liveRiasec[i];
      if (b && b.first && b.second && b.third) riasecBlocks++;
    }
    const riasecDone = riasecBlocks >= 12;
    const completedCount = (riasecDone ? 1 : 0) + (cabinDone ? 1 : 0) + (ancorasDone ? 1 : 0);

    if (completedCount === 0) return;

    const averages = computeAncorasAverages(liveRatings, liveBonus);
    const sortedLetters = sortAnchorsByScore(averages);
    const dominant = sortedLetters[0] || 'A';
    const secondary = sortedLetters[1] || 'B';
    const riasecResult = riasecDone ? calculateRiasecResult(liveRiasec) : null;
    const cabinScores = cabinDone ? calculateCabinScores(liveCabin) : null;

    let scoresObj = { D: 0, I: 0, S: 0, C: 0 };
    if (ancorasDone) {
      scoresObj = {
        D: Math.min(100, Math.round((averages[dominant] / 10) * 100)),
        I: Math.min(100, Math.round((averages[secondary] / 10) * 100)),
        S: Math.min(100, Math.round((averages[sortedLetters[2]] / 10) * 100)),
        C: Math.min(100, Math.round((averages[sortedLetters[3]] / 10) * 100)),
      };
    } else if (riasecResult) {
      const top4 = riasecResult.sortedScores.slice(0, 4);
      scoresObj = {
        D: Math.round(top4[0]?.percentage || 0),
        I: Math.round(top4[1]?.percentage || 0),
        S: Math.round(top4[2]?.percentage || 0),
        C: Math.round(top4[3]?.percentage || 0),
      };
    } else if (cabinScores) {
      const sortedDimVals = Object.values(cabinScores.dimensions).sort((a, b) => b - a);
      scoresObj = {
        D: Math.min(100, Math.round(((sortedDimVals[0] || 0) / 5) * 100)),
        I: Math.min(100, Math.round(((sortedDimVals[1] || 0) / 5) * 100)),
        S: Math.min(100, Math.round(((sortedDimVals[2] || 0) / 5) * 100)),
        C: Math.min(100, Math.round(((sortedDimVals[3] || 0) / 5) * 100)),
      };
    }

    const blendParts: string[] = [`P³ (${completedCount}/3)`];
    if (riasecResult?.hollandCode) blendParts.push(riasecResult.hollandCode);
    if (ancorasDone) blendParts.push(`Âncora ${dominant}`);
    else if (cabinDone) blendParts.push('CABIN');

    const completedAt = new Date().toISOString();
    const rec: CompletedTestRecord = {
      id: `rec_ancoras_${Date.now()}`,
      testType: 'ancoras',
      testTitle: 'P³ — Perfil Profissional Potencial',
      participantId: currentUser?.id,
      participantName: currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt,
      scores: scoresObj,
      primaryStyle: 'D',
      blendKey: blendParts.join(' · '),
      ancorasResult: {
        ratings: { ...liveRatings },
        bonus: [...liveBonus],
        averages,
        sortedLetters,
        dominant,
        secondary,
        riasecAnswers: liveRiasec,
        cabinAnswers: liveCabin,
        riasecDone,
        cabinDone,
        ancorasDone,
        completedCount,
        hollandCode: riasecResult?.hollandCode || null,
        completedAt,
      },
    };

    saveCompletedTest(rec);
    if (onRecordSaved) {
      onRecordSaved(rec);
    } else if (onCompleted) {
      onCompleted(rec);
    }
  };

  // Handler to start an individual test
  const handleStartIndividualTest = (mod: 'ancoras' | 'cabin' | 'riasec') => {
    setIntegratedJourney({ active: false, queue: [], currentIndex: 0 });
    setIsStartTestModalOpen(false);
    setActiveView('assessment');
    setActiveAssessment(mod);

    if (mod === 'ancoras') {
      setIsDemoMode(false);
      safeStorage.clear();
      setSavedProgress(null);
      setBlockIndex(0);
      setRatings({});
      setBonus([]);
      setAncorasIntroAccepted(false);
      setAncorasStatusModal(null);
      setScreen('quiz');
    } else if (mod === 'cabin') {
      setCabinInitialStep('test');
    } else if (mod === 'riasec') {
      setRiasecInitialScreen('quiz');
    }

    scrollTop();
    showToast(`Iniciando avaliação: ${getModuleName(mod)}`);
  };

  // Handler to start the integrated journey
  const handleStartIntegratedJourney = () => {
    const queue: ('ancoras' | 'cabin' | 'riasec')[] = [];
    if (selectedIntegratedModules.riasec) queue.push('riasec');
    if (selectedIntegratedModules.cabin) queue.push('cabin');
    if (selectedIntegratedModules.ancoras) queue.push('ancoras');

    const finalQueue = queue.length > 0 ? queue : (['riasec', 'cabin', 'ancoras'] as const);
    const first = finalQueue[0];

    setIntegratedJourney({
      active: true,
      queue: finalQueue as ('ancoras' | 'cabin' | 'riasec')[],
      currentIndex: 0,
    });
    setIsStartTestModalOpen(false);
    setActiveView('assessment');
    setActiveAssessment(first);

    if (first === 'ancoras') {
      setIsDemoMode(false);
      safeStorage.clear();
      setSavedProgress(null);
      setBlockIndex(0);
      setQuestionIdx(0);
      setVisitedQuestionIndices(new Set([0]));
      setAncorasValidationNotice(null);
      setRatings({});
      setBonus([]);
      setAncorasIntroAccepted(false);
      setAncorasStatusModal(null);
      setScreen('quiz');
    } else if (first === 'cabin') {
      setCabinInitialStep('test');
    } else if (first === 'riasec') {
      setRiasecInitialScreen('quiz');
    }

    scrollTop();
    showToast(
      `Iniciando Jornada Integrada P³ — Etapa 1 de ${finalQueue.length}: ${getModuleName(first)}`
    );
  };

  // Handler to advance to the next test in the integrated journey
  const handleAdvanceIntegratedJourney = () => {
    const nextIndex = integratedJourney.currentIndex + 1;
    if (nextIndex < integratedJourney.queue.length) {
      const nextMod = integratedJourney.queue[nextIndex];
      setIntegratedJourney((prev) => ({
        ...prev,
        currentIndex: nextIndex,
      }));
      setActiveView('assessment');
      setActiveAssessment(nextMod);

      if (nextMod === 'ancoras') {
        setIsDemoMode(false);
        setBlockIndex(0);
        setQuestionIdx(0);
        setVisitedQuestionIndices(new Set([0]));
        setAncorasValidationNotice(null);
        setRatings({});
        setBonus([]);
        setAncorasIntroAccepted(false);
        setAncorasStatusModal(null);
        setScreen('quiz');
      } else if (nextMod === 'cabin') {
        setCabinInitialStep('test');
      } else if (nextMod === 'riasec') {
        setRiasecInitialScreen('quiz');
      }

      scrollTop();
      showToast(
        `Avançando para Etapa ${nextIndex + 1} de ${integratedJourney.queue.length}: ${getModuleName(
          nextMod
        )}`
      );
    } else {
      setIntegratedJourney((prev) => ({ ...prev, active: false }));
      showToast('Avaliação P³ concluída! Abrindo seu relatório no Histórico.');
      setActiveView('history');
      setSelectedHistoryPersonId('self');
      setHistoryReportTab('integrated');
      scrollTop();
    }
  };

  // Status summaries for current local participant
  const getModuleSummary = () => {
    const liveRatings =
      !isDemoMode && Object.keys(ratings).length > 0
        ? ratings
        : savedProgress?.ratings || resolvedInitialRatings;
    const liveBonus =
      !isDemoMode && bonus.length > 0
        ? bonus
        : savedProgress?.bonus || resolvedInitialBonus;

    const activeAncorasRatings =
      Object.keys(liveRatings).length >= 40 && liveBonus.length > 0
        ? liveRatings
        : completedAncoras?.ratings || liveRatings;
    const activeAncorasBonus =
      Object.keys(liveRatings).length >= 40 && liveBonus.length > 0
        ? liveBonus
        : completedAncoras?.bonus || liveBonus;

    const ancorasAnswered = Object.keys(activeAncorasRatings).length;
    const ancorasIsCompleted =
      (ancorasAnswered >= 40 && activeAncorasBonus.length > 0) || Boolean(completedAncoras);

    let ancorasStatus = {
      label: 'Pendente',
      isCompleted: false,
      inProgress: false,
    };
    if (ancorasIsCompleted) {
      ancorasStatus = { label: 'Concluído', isCompleted: true, inProgress: false };
    } else if (ancorasAnswered > 0) {
      ancorasStatus = {
        label: `Em andamento (${ancorasAnswered}/40)`,
        isCompleted: false,
        inProgress: true,
      };
    }

    // 2. CABIN
    const cabinAnswers = getCabinAnswersFromStorage();
    const cabinCount = Object.keys(cabinAnswers).length;
    let cabinStatus = {
      label: 'Pendente',
      isCompleted: false,
      inProgress: false,
    };
    if (cabinCount >= 164) {
      cabinStatus = { label: 'Concluído', isCompleted: true, inProgress: false };
    } else if (cabinCount > 0) {
      cabinStatus = {
        label: `Em andamento (${cabinCount}/164)`,
        isCompleted: false,
        inProgress: true,
      };
    }

    // 3. RIASEC
    const riasecAnswers = getRiasecAnswersFromStorage();
    let riasecBlocks = 0;
    for (let i = 1; i <= 12; i++) {
      const b = riasecAnswers[i];
      if (b && b.first && b.second && b.third) riasecBlocks++;
    }
    let riasecStatus = {
      label: 'Pendente',
      isCompleted: false,
      inProgress: false,
    };
    if (riasecBlocks >= 12) {
      riasecStatus = { label: 'Concluído', isCompleted: true, inProgress: false };
    } else if (riasecBlocks > 0) {
      riasecStatus = {
        label: `Em andamento (${riasecBlocks}/12)`,
        isCompleted: false,
        inProgress: true,
      };
    }

    return {
      ancoras: ancorasStatus,
      cabin: cabinStatus,
      riasec: riasecStatus,
      activeAncorasRatings,
      activeAncorasBonus,
      cabinAnswers,
      riasecAnswers,
    };
  };

  const [dialog, setDialog] = useState<{
    open: boolean;
    title: string;
    body: string;
    confirmLabel?: string;
    onConfirm?: () => void;
  }>({
    open: false,
    title: '',
    body: '',
  });

  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check completed Ancoras on initial load (clear any incomplete partial drafts)
  useEffect(() => {
    safeStorage.clear();
    setSavedProgress(null);
    try {
      const completedRaw = window.localStorage.getItem(ANCORAS_COMPLETED_STORAGE_KEY);
      if (completedRaw) {
        const parsed = JSON.parse(completedRaw);
        if (parsed && parsed.ratings && Array.isArray(parsed.bonus)) {
          setCompletedAncoras((prev) => prev || parsed);
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  const ancorasTimerActive =
    activeView === 'assessment' &&
    activeAssessment === 'ancoras' &&
    (screen === 'quiz' || screen === 'bonus') &&
    ancorasIntroAccepted &&
    !ancorasStatusModal;

  const {
    secondsLeft: ancorasSecondsLeft,
    validateCompletionTime: validateAncorasTime,
    resetTimer: resetAncorasTimer,
  } = useAssessmentTimer({
    maxSeconds: ancorasConfig.maxSeconds,
    minElapsedSeconds: ancorasConfig.minElapsedSeconds,
    active: ancorasTimerActive,
    onExpire: () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
        autoAdvanceTimerRef.current = null;
      }
      setBlockIndex(0);
      setQuestionIdx(0);
      setVisitedQuestionIndices(new Set([0]));
      setAncorasValidationNotice(null);
      setRatings({});
      setBonus([]);
      setScreen('quiz');
      setAncorasStatusModal('expired');
    },
  });

  // Rule: incomplete Âncoras attempts do NOT persist between sessions
  const saveCurrentProgress = (
    _newBlockIndex: number,
    _newRatings: Record<number, number>,
    _newBonus: number[]
  ) => {
    // Only saved on module completion
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  const openResetDialog = (onConfirm: () => void) => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setDialog({
      open: true,
      title: 'Reiniciar a avaliação?',
      body: 'Todas as suas respostas e escolhas de bônus serão apagadas. Essa ação não poderá ser desfeita.',
      confirmLabel: 'Sim, reiniciar',
      onConfirm: () => {
        setDialog((d) => ({ ...d, open: false }));
        onConfirm();
      },
    });
  };

  useEffect(() => {
    if (!dialog.open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDialog((d) => ({ ...d, open: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog.open]);

  const handleStartNew = () => {
    setIsDemoMode(false);
    setBlockIndex(0);
    setQuestionIdx(0);
    setVisitedQuestionIndices(new Set([0]));
    setAncorasValidationNotice(null);
    setRatings({});
    setBonus([]);
    setScreen('quiz');
    scrollTop();
  };

  const handleResume = () => {
    if (!savedProgress) return;
    setIsDemoMode(false);
    const clampedIndex = clampBlockIndex(savedProgress.blockIndex);
    setRatings({ ...savedProgress.ratings });
    setBonus([...savedProgress.bonus]);
    setBlockIndex(clampedIndex);
    if (clampedIndex >= TOTAL_BLOCKS) {
      setScreen('bonus');
    } else {
      setScreen('quiz');
    }
    scrollTop();
  };

  const handleDiscardSaved = () => {
    openResetDialog(() => {
      safeStorage.clear();
      setSavedProgress(null);
      setBlockIndex(0);
      setRatings({});
      setBonus([]);
      setIsDemoMode(false);
      setScreen('home');
    });
  };

  // Load a fictitious demo profile
  const handleLoadDemo = (profileId: string) => {
    const profile =
      SAMPLE_PROFILES.find((p) => p.id === profileId) || SAMPLE_PROFILES[0];
    setIsDemoMode(true);
    setActiveDemoId(profile.id);
    setRatings({ ...profile.ratings });
    setBonus([...profile.bonus]);
    setScreen('result');
    setResultTab('overview');
    scrollTop();
    showToast(`Carregado perfil de demonstração: ${profile.name}`);
  };

  const jumpToAncorasQuestion = (nextIdx0: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_QUESTIONS - 1, nextIdx0));
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setVisitedQuestionIndices((prev) => markVisitedRange(prev, questionIdx, clamped));
    setQuestionIdx(clamped);
    setBlockIndex(Math.floor(clamped / BLOCK_SIZE));
    setAncorasValidationNotice(null);
  };

  const handleRatingChange = (questionNumber: number, value: number) => {
    const updatedRatings = { ...ratings, [questionNumber]: value };
    setRatings(updatedRatings);
    setAncorasValidationNotice(null);

    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }

    if (questionIdx < TOTAL_QUESTIONS - 1) {
      const targetNext = questionIdx + 1;
      autoAdvanceTimerRef.current = setTimeout(() => {
        setVisitedQuestionIndices((prev) => markVisitedRange(prev, questionIdx, targetNext));
        setQuestionIdx(targetNext);
        setBlockIndex(Math.floor(targetNext / BLOCK_SIZE));
      }, AUTO_ADVANCE_MS);
    }
  };

  const handleGoNext = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    if (questionIdx < TOTAL_QUESTIONS - 1) {
      jumpToAncorasQuestion(questionIdx + 1);
      return;
    }

    const firstMissingIdx = QUESTIONS.findIndex((q) => ratings[q.number] == null);
    if (firstMissingIdx >= 0) {
      setVisitedQuestionIndices((prev) => markVisitedRange(prev, questionIdx, firstMissingIdx));
      setQuestionIdx(firstMissingIdx);
      setBlockIndex(Math.floor(firstMissingIdx / BLOCK_SIZE));
      setAncorasValidationNotice(
        `Afirmação ${firstMissingIdx + 1} de ${TOTAL_QUESTIONS} pendente. Responda antes de ir para o bônus final.`
      );
      return;
    }

    setAncorasValidationNotice(null);
    setScreen('bonus');
    scrollTop();
  };

  const handleGoBack = () => {
    if (questionIdx === 0) return;
    jumpToAncorasQuestion(questionIdx - 1);
  };

  // Bonus logic
  const bonusCandidates = (): Question[] => {
    return QUESTIONS.filter((q) => (ratings[q.number] || 0) >= 4).sort(
      (a, b) => {
        const diff = (ratings[b.number] || 0) - (ratings[a.number] || 0);
        if (diff !== 0) return diff;
        return a.number - b.number;
      }
    );
  };

  const toggleBonus = (questionNumber: number, requiredBonus: number) => {
    const nextBonus = [...bonus];
    const idx = nextBonus.indexOf(questionNumber);
    if (idx >= 0) {
      nextBonus.splice(idx, 1);
    } else if (nextBonus.length < requiredBonus) {
      nextBonus.push(questionNumber);
    } else {
      showToast(`Você já selecionou o limite de ${requiredBonus} afirmações.`);
      return;
    }
    setBonus(nextBonus);
    saveCurrentProgress(blockIndex, ratings, nextBonus);
  };

  const handleFinishBonus = () => {
    const candidates = bonusCandidates();
    const requiredBonus = Math.min(BONUS_LIMIT, candidates.length);
    if (bonus.length !== requiredBonus) {
      showToast(`Por favor selecione exatamente ${requiredBonus} afirmações.`);
      return;
    }
    if (!isDemoMode) {
      const validation = validateAncorasTime();
      if (!validation.valid) {
        setAncorasLastElapsed(validation.elapsedSeconds);
        setAncorasStatusModal('too_fast');
        return;
      }
      const completedPayload = {
        ratings: { ...ratings },
        bonus: [...bonus],
        completedAt: new Date().toISOString(),
      };
      setCompletedAncoras(completedPayload);
      try {
        window.localStorage.setItem(
          ANCORAS_COMPLETED_STORAGE_KEY,
          JSON.stringify(completedPayload)
        );
      } catch {
        // Ignore
      }
      safeStorage.clear();
      setSavedProgress(null);

      persistP3RecordToComet({
        ancorasRatings: completedPayload.ratings,
        ancorasBonus: completedPayload.bonus,
      });
    }
    setScreen('result');
    setResultTab('overview');
    scrollTop();
  };

  const handleBackFromBonus = () => {
    setQuestionIdx(TOTAL_QUESTIONS - 1);
    setBlockIndex(TOTAL_BLOCKS - 1);
    setScreen('quiz');
    scrollTop();
  };

  const handleExitAncorasQuiz = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setRatings({});
    setBonus([]);
    setBlockIndex(0);
    setQuestionIdx(0);
    setVisitedQuestionIndices(new Set([0]));
    setAncorasValidationNotice(null);
    setAncorasIntroAccepted(false);
    setAncorasStatusModal(null);
    setIntegratedJourney({ active: false, queue: [], currentIndex: 0 });
    setActiveView('home');
    scrollTop();
  };

  const handleRestartAncorasQuiz = () => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setRatings({});
    setBonus([]);
    setBlockIndex(0);
    setScreen('quiz');
    setAncorasStatusModal(null);
    resetAncorasTimer(ancorasConfig.maxSeconds);
    scrollTop();
  };

  // Share and export handlers
  const handleShare = async (
    dominant: AnchorLetter,
    secondary: AnchorLetter | undefined,
    averages: Record<AnchorLetter, number>
  ) => {
    const shareText = `🎯 Meu Resultado nas Âncoras de Carreira (P³ — Edgar Schein):\n• Âncora Dominante: ${
      CAREER_ANCHORS[dominant].name
    } (${averages[dominant].toFixed(1)}/10)\n${
      secondary && averages[secondary] !== averages[dominant]
        ? `• Âncora Secundária: ${CAREER_ANCHORS[secondary].name} (${averages[
            secondary
          ].toFixed(1)}/10)\n`
        : ''
    }\nAssessment COMET — P³ Perfil Profissional Potencial`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Meu relatório P³ — Âncoras de Carreira',
          text: shareText,
        });
        return;
      } catch (err: unknown) {
        if (
          err &&
          typeof err === 'object' &&
          'name' in err &&
          err.name === 'AbortError'
        ) {
          return;
        }
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shareText);
        showToast('Resumo copiado para a área de transferência!');
        return;
      } catch {
        // Ignore
      }
    }
    showToast('Não foi possível acessar a área de transferência neste navegador.');
  };

  const handleCopyFullReport = (
    dominant: AnchorLetter,
    secondary: AnchorLetter | undefined,
    averages: Record<AnchorLetter, number>,
    sortedLetters: AnchorLetter[]
  ) => {
    const synergy = getSynergyAnalysis(dominant, secondary);
    const text = `=========================================
RELATÓRIO DE ÂNCORAS DE CARREIRA (P³)
Metodologia: Edgar Schein (MIT Sloan / CEFET-MG)
=========================================

1. ÂNCORA DOMINANTE:
${dominant} - ${CAREER_ANCHORS[dominant].name} (Média: ${averages[dominant].toFixed(
      1
    )})
"${CAREER_ANCHORS[dominant].summary}"

${
  secondary && averages[secondary] !== averages[dominant]
    ? `2. ÂNCORA SECUNDÁRIA:
${secondary} - ${CAREER_ANCHORS[secondary].name} (Média: ${averages[
        secondary
      ].toFixed(1)})
"${CAREER_ANCHORS[secondary].summary}"\n`
    : ''
}
3. ANÁLISE DE SINERGIA:
${synergy.profileTitle}
${synergy.summary}

Recomendações Práticas:
${synergy.recommendations.map((r, i) => `${i + 1}. ${r}`).join('\n')}

4. RANKING COMPLETO DAS 8 ÂNCORAS:
${sortedLetters
  .map(
    (l, idx) =>
      `#${idx + 1} [${l}] ${CAREER_ANCHORS[l].name.padEnd(36, ' ')} : ${averages[
        l
      ].toFixed(1)} pts`
  )
  .join('\n')}

=========================================
Relatório confidencial gerado com base no instrumento de 40 afirmações.
`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          showToast('Relatório completo copiado!');
        })
        .catch(() => {
          showToast('Use o botão Imprimir / PDF para exportar o relatório.');
        });
    } else {
      showToast('Use o botão Imprimir / PDF para exportar o relatório.');
    }
  };

  // Keyboard shortcut for quiz numbers (1 to 6) and arrow navigation
  useEffect(() => {
    if (
      activeView !== 'assessment' ||
      activeAssessment !== 'ancoras' ||
      screen !== 'quiz' ||
      !ancorasIntroAccepted ||
      ancorasStatusModal
    ) {
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const val = parseInt(e.key, 10);
        const currentQ = QUESTIONS[questionIdx];
        if (currentQ) {
          e.preventDefault();
          handleRatingChange(currentQ.number, val);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleGoNext();
      } else if (e.key === 'ArrowLeft' && questionIdx > 0) {
        e.preventDefault();
        handleGoBack();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeView, activeAssessment, screen, ancorasIntroAccepted, ancorasStatusModal, questionIdx, ratings]);

  const themeVars: React.CSSProperties =
    theme === 'dark'
      ? ({
          '--bg-primary': '#0b0f19',
          '--bg-surface': '#131929',
          '--bg-surface-elevated': '#1a2238',
          '--bg-muted': '#1e293b',
          '--text-primary': '#f8fafc',
          '--text-secondary': '#cbd5e1',
          '--text-muted': '#94a3b8',
          '--border-color': '#232d45',
          '--border-subtle': '#334155',
          '--accent': '#818cf8',
          '--accent-hover': '#6366f1',
          '--accent-light': 'rgba(99, 102, 241, 0.15)',
          '--accent-glow': 'rgba(129, 140, 248, 0.3)',
          '--success': '#34d399',
          '--success-light': 'rgba(16, 185, 129, 0.15)',
        } as React.CSSProperties)
      : ({
          '--bg-primary': '#f8fafc',
          '--bg-surface': '#ffffff',
          '--bg-surface-elevated': '#f1f5f9',
          '--bg-muted': '#e2e8f0',
          '--text-primary': '#0f172a',
          '--text-secondary': '#475569',
          '--text-muted': '#64748b',
          '--border-color': '#e2e8f0',
          '--border-subtle': '#cbd5e1',
          '--accent': '#6366f1',
          '--accent-hover': '#4f46e5',
          '--accent-light': '#eef2ff',
          '--accent-glow': 'rgba(99, 102, 241, 0.25)',
          '--success': '#10b981',
          '--success-light': '#ecfdf5',
        } as React.CSSProperties);

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        theme === 'dark' ? 'dark' : ''
      }`}
      style={{
        ...themeVars,
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
      }}
    >
      {/* GLOBAL TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xl border border-slate-700/40 text-sm font-medium animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP NAVBAR (Hidden during active quizzes so unified AssessmentHeader is exclusive) */}
      {activeView !== 'assessment' && (
        <header
          className="sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-200 no-print"
          style={{
            backgroundColor:
              theme === 'dark' ? 'rgba(11, 15, 25, 0.88)' : 'rgba(248, 250, 252, 0.92)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Voltar ao COMET</span>
                  <span className="sm:hidden">COMET</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveView('home');
                  setSelectedHistoryPersonId(null);
                  scrollTop();
                }}
                className="text-left focus:outline-none cursor-pointer group min-w-0"
              >
                <div className="font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                  P³ — Perfil Profissional Potencial
                </div>
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveView('history');
                  setSelectedHistoryPersonId(null);
                  scrollTop();
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === 'history'
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <History className="w-4 h-4" />
                <span>Histórico</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
                title={theme === 'dark' ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
                className="p-2.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-center border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* ===================== VIEW 1: PÁGINA INICIAL P³ ===================== */}
      {activeView === 'home' &&
        (() => {
          const summary = getModuleSummary();
          const completedCount =
            (summary.riasec.isCompleted ? 1 : 0) +
            (summary.cabin.isCompleted ? 1 : 0) +
            (summary.ancoras.isCompleted ? 1 : 0);
          const hasAnyProgress =
            completedCount > 0 ||
            summary.riasec.inProgress ||
            summary.cabin.inProgress ||
            summary.ancoras.inProgress;

          return (
            <P3HomeGuide
              theme={theme}
              summary={{
                riasec: summary.riasec,
                cabin: summary.cabin,
                ancoras: summary.ancoras,
              }}
              completedCount={completedCount}
              hasAnyProgress={hasAnyProgress}
              onOpenStartModal={() => setIsStartTestModalOpen(true)}
              onStartIndividualTest={(mod) => handleStartIndividualTest(mod)}
              onOpenSelfHistory={() => {
                setActiveView('history');
                setSelectedHistoryPersonId('self');
                setHistoryReportTab('integrated');
                scrollTop();
              }}
            />
          );
        })()}

      {/* ===================== VIEW 2: HISTÓRICO P³ ===================== */}
      {activeView === 'history' &&
        (() => {
          const summary = getModuleSummary();
          const selfCompletedCount =
            (summary.riasec.isCompleted ? 1 : 0) +
            (summary.cabin.isCompleted ? 1 : 0) +
            (summary.ancoras.isCompleted ? 1 : 0);

          const demoDates: Record<string, string> = {
            demo_tech_architect: '15/10/2026',
            demo_health_people: '28/10/2026',
            demo_entrepreneur_lead: '02/11/2026',
          };

          const people = [
            {
              id: 'self',
              name: currentUser?.name ? `${currentUser.name} (Atual)` : 'Sua Avaliação Atual',
              role: currentUser?.profissao || 'Participante COMET',
              date: initialResult?.completedAt
                ? new Date(initialResult.completedAt).toLocaleDateString('pt-BR')
                : new Date().toLocaleDateString('pt-BR'),
              summary: 'Resultados registrados na sua conta P³.',
              isExample: false,
              completedCount: selfCompletedCount,
              riasecCompleted: summary.riasec.isCompleted,
              cabinCompleted: summary.cabin.isCompleted,
              ancorasCompleted: summary.ancoras.isCompleted,
              riasecAnswers: summary.riasecAnswers,
              cabinAnswers: summary.cabinAnswers,
              ancorasRatings: summary.activeAncorasRatings,
              ancorasBonus: summary.activeAncorasBonus,
            },
            ...INTEGRATED_DEMO_PROFILES.map((demo) => ({
              id: demo.id,
              name: demo.name,
              role: demo.role,
              date: demoDates[demo.id] || '01/11/2026',
              summary: demo.summary,
              isExample: true,
              completedCount: 3,
              riasecCompleted: true,
              cabinCompleted: true,
              ancorasCompleted: true,
              riasecAnswers: demo.riasecAnswers,
              cabinAnswers: demo.cabinAnswers,
              ancorasRatings: demo.ancorasRatings,
              ancorasBonus: demo.ancorasBonus,
            })),
          ];

          const selectedPerson = selectedHistoryPersonId
            ? people.find((p) => p.id === selectedHistoryPersonId) || null
            : null;

          // LIST OF PARTICIPANTS
          if (!selectedPerson) {
            return (
              <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-in fade-in duration-200">
                <div className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-6">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Histórico de Avaliações P³
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Selecione uma pessoa para abrir exclusivamente os relatórios dela (Resumo Integrado, RIASEC, CABIN e Âncoras).
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {people.map((person) => (
                    <div
                      key={person.id}
                      className="p-6 rounded-2xl border flex flex-col justify-between gap-5 transition-colors hover:border-indigo-500/50"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                            {person.isExample ? 'Exemplo concluído' : 'Avaliação pessoal'} ·{' '}
                            {person.completedCount}/3 testes
                          </span>
                          <span className="font-mono tabular-nums">{person.date}</span>
                        </div>

                        <div>
                          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <User className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>{person.name}</span>
                          </h2>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                            {person.role}
                          </p>
                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {person.summary}
                        </p>

                        <div className="text-xs text-slate-500 dark:text-slate-400 pt-1 font-mono">
                          RIASEC: {person.riasecCompleted ? '✓' : '—'} · CABIN:{' '}
                          {person.cabinCompleted ? '✓' : '—'} · Âncoras:{' '}
                          {person.ancorasCompleted ? '✓' : '—'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedHistoryPersonId(person.id);
                          setHistoryReportTab('integrated');
                          scrollTop();
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Abrir Relatório</span>
                      </button>
                    </div>
                  ))}
                </div>
              </main>
            );
          }

          // SELECTED PERSON'S EXCLUSIVE REPORT VIEW (4 TABS)
          return (
            <div className="animate-in fade-in duration-200">
              {/* Person Header & 4 Report Tabs */}
              <div
                className="border-b no-print"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-color)',
                }}
              >
                <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-0 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedHistoryPersonId(null);
                          scrollTop();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Voltar ao Histórico</span>
                      </button>

                      <div className="min-w-0">
                        <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                          {selectedPerson.name}
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {selectedPerson.role} · {selectedPerson.date}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 4 Abas Exclusivas do Relatório da Pessoa */}
                  <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar -mb-px">
                    {(
                      [
                        { id: 'integrated', label: 'Resumo dos 3 e Interrelações' },
                        { id: 'riasec', label: 'RIASEC Completo' },
                        { id: 'cabin', label: 'CABIN Completo' },
                        { id: 'ancoras', label: 'Âncoras Completo' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setHistoryReportTab(tab.id);
                          scrollTop();
                        }}
                        className={`px-4 py-3 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                          historyReportTab === tab.id
                            ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </nav>
                </div>
              </div>

              {/* Tab Content for Selected Person */}
              {historyReportTab === 'integrated' && (
                <IntegratedReportApp
                  theme={theme}
                  ancorasRatings={selectedPerson.ancorasRatings}
                  ancorasBonus={selectedPerson.ancorasBonus}
                  cabinAnswers={selectedPerson.cabinAnswers}
                  riasecAnswers={selectedPerson.riasecAnswers}
                  participantName={selectedPerson.name}
                  participantRole={selectedPerson.role}
                  participantDate={selectedPerson.date}
                  hideDemoSwitcher={true}
                  onNavigateToModule={
                    !selectedPerson.isExample
                      ? (mod) => handleStartIndividualTest(mod)
                      : undefined
                  }
                />
              )}

              {historyReportTab === 'riasec' && (
                <main className="w-full max-w-[210mm] mx-auto px-4 sm:px-6 py-8 print:px-0 print:py-0">
                  {selectedPerson.riasecCompleted ? (
                    <RiasecApp
                      theme={theme}
                      externalAnswers={selectedPerson.riasecAnswers}
                      reportOnly={true}
                      participantName={selectedPerson.name}
                    />
                  ) : (
                    <div
                      className="max-w-xl mx-auto my-12 p-8 rounded-2xl border text-center space-y-4"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        Relatório RIASEC não concluído
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Complete os 12 blocos do instrumento RIASEC para gerar este relatório completo.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleStartIndividualTest('riasec')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Realizar Teste RIASEC</span>
                      </button>
                    </div>
                  )}
                </main>
              )}

              {historyReportTab === 'cabin' && (
                <div>
                  {selectedPerson.cabinCompleted ? (
                    <CabinApp
                      externalAnswers={selectedPerson.cabinAnswers}
                      reportOnly={true}
                      participantName={selectedPerson.name}
                    />
                  ) : (
                    <div className="max-w-xl mx-auto my-16 px-4">
                      <div
                        className="p-8 rounded-2xl border text-center space-y-4"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                          Relatório CABIN não concluído
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Complete as 164 atividades do instrumento CABIN para gerar este relatório completo.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleStartIndividualTest('cabin')}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>Realizar Teste CABIN</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {historyReportTab === 'ancoras' && !selectedPerson.ancorasCompleted && (
                <div className="max-w-xl mx-auto my-16 px-4">
                  <div
                    className="p-8 rounded-2xl border text-center space-y-4"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Relatório Âncoras de Carreira não concluído
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Complete as 40 afirmações e a escolha de bônus das Âncoras de Carreira para gerar este relatório completo.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleStartIndividualTest('ancoras')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Realizar Teste Âncoras</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

      {/* ===================== VIEW 3: REALIZAÇÃO DO TESTE (ASSESSMENT) ===================== */}
      {activeView === 'assessment' && (
        <div>
          {activeAssessment === 'cabin' && (
            <CabinApp
              participantName={currentUser?.name}
              onBackToMain={() => {
                setIntegratedJourney({ active: false, queue: [], currentIndex: 0 });
                setActiveView('home');
                scrollTop();
              }}
              onViewReports={() => {
                persistP3RecordToComet({ cabinAnswers: getCabinAnswersFromStorage() });
                if (integratedJourney.active) {
                  handleAdvanceIntegratedJourney();
                } else {
                  setActiveView('history');
                  setSelectedHistoryPersonId('self');
                  setHistoryReportTab('cabin');
                }
              }}
              initialStep={cabinInitialStep}
              integratedInfo={
                integratedJourney.active &&
                integratedJourney.queue[integratedJourney.currentIndex] === 'cabin'
                  ? {
                      currentStepNumber: integratedJourney.currentIndex + 1,
                      totalSteps: integratedJourney.queue.length,
                      nextModuleName: getNextModuleName(),
                      onProceedNext: () => {
                        persistP3RecordToComet({ cabinAnswers: getCabinAnswersFromStorage() });
                        handleAdvanceIntegratedJourney();
                      },
                    }
                  : undefined
              }
            />
          )}

          {activeAssessment === 'riasec' && (
            <RiasecApp
              theme={theme}
              participantName={currentUser?.name}
              onBackToMain={() => {
                setIntegratedJourney({ active: false, queue: [], currentIndex: 0 });
                setActiveView('home');
                scrollTop();
              }}
              onViewReports={() => {
                persistP3RecordToComet({ riasecAnswers: getRiasecAnswersFromStorage() });
                if (integratedJourney.active) {
                  handleAdvanceIntegratedJourney();
                } else {
                  setActiveView('history');
                  setSelectedHistoryPersonId('self');
                  setHistoryReportTab('riasec');
                }
              }}
              initialScreen={riasecInitialScreen}
              integratedInfo={
                integratedJourney.active &&
                integratedJourney.queue[integratedJourney.currentIndex] === 'riasec'
                  ? {
                      currentStepNumber: integratedJourney.currentIndex + 1,
                      totalSteps: integratedJourney.queue.length,
                      nextModuleName: getNextModuleName(),
                      onProceedNext: () => {
                        persistP3RecordToComet({ riasecAnswers: getRiasecAnswersFromStorage() });
                        handleAdvanceIntegratedJourney();
                      },
                    }
                  : undefined
              }
            />
          )}
        </div>
      )}

      {/* ===================== ÂNCORAS QUIZ / BONUS / RESULT (ASSESSMENT & HISTÓRICO) ===================== */}
      {((activeView === 'assessment' && activeAssessment === 'ancoras') ||
        (activeView === 'history' &&
          selectedHistoryPersonId !== null &&
          historyReportTab === 'ancoras' &&
          (() => {
            const sum = getModuleSummary();
            if (selectedHistoryPersonId === 'self') return sum.ancoras.isCompleted;
            return INTEGRATED_DEMO_PROFILES.some((d) => d.id === selectedHistoryPersonId);
          })())) && (
        <div
          className={
            activeView === 'assessment' && (screen === 'quiz' || screen === 'bonus')
              ? 'w-full'
              : activeView === 'history' || screen === 'result'
              ? 'w-full max-w-[210mm] mx-auto px-4 sm:px-6 py-8 print:px-0 print:py-0'
              : 'max-w-6xl mx-auto px-4 sm:px-6 py-8'
          }
        >
          {/* ===================== HOME SCREEN ===================== */}
          {activeView === 'assessment' && screen === 'home' && (
            <div className="space-y-10 animate-in fade-in duration-300">
              {/* HERO */}
              <div className="text-center max-w-2xl mx-auto space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/40">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Autoconhecimento Profissional</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                  Descubra suas{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                    Âncoras de Carreira
                  </span>
                </h1>
                <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  Formulada por Edgar Schein na Sloan School of Management (MIT), a
                  teoria das âncoras revela os valores nucleares e motivações
                  profissionais dos quais você jamais abriria mão em um momento de
                  decisão.
                </p>
              </div>

              {/* ACTION CARD (RESUME OR START) */}
              <div className="max-w-xl mx-auto space-y-4">
                {savedProgress ? (
                  <div
                    className="rounded-2xl p-6 sm:p-8 border shadow-lg transition-all duration-200"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-indigo-500 mb-1">
                          Progresso Salvo
                        </div>
                        <h2 className="text-xl font-bold">Continuar de onde parou?</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          Você já respondeu{' '}
                          <strong className="text-slate-900 dark:text-slate-100">
                            {Object.keys(savedProgress.ratings).length}
                          </strong>{' '}
                          de {TOTAL_QUESTIONS} afirmações (Bloco{' '}
                          {clampBlockIndex(savedProgress.blockIndex) + 1} de 10).
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-indigo-500/10 text-indigo-500 flex-shrink-0">
                        <BarChart3 className="w-6 h-6" />
                      </div>
                    </div>

                    {/* Micro Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-6">
                      <div
                        className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.round(
                            (Object.keys(savedProgress.ratings).length / TOTAL_QUESTIONS) * 100
                          )}%`,
                        }}
                      ></div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={handleResume}
                        className="flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md hover:shadow-indigo-500/25 active:scale-98 cursor-pointer"
                      >
                        <span>Continuar Avaliação</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleDiscardSaved}
                        className="px-4 py-3 rounded-xl font-medium text-sm text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
                      >
                        Recomeçar do zero
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="rounded-2xl p-6 sm:p-8 border shadow-lg text-center space-y-5"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <div className="flex justify-center items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 40 Afirmações
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" /> ~7 Minutos
                      </span>
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" /> P³ Direcionamento
                      </span>
                    </div>

                    <button
                      onClick={handleStartNew}
                      className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-xl font-bold text-base text-white bg-indigo-600 hover:bg-indigo-500 transition-all duration-200 shadow-lg hover:shadow-indigo-500/30 active:scale-98 cursor-pointer"
                    >
                      <span>Iniciar Avaliação de Carreira</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      Seus resultados são salvos diretamente no seu perfil COMET.
                    </p>
                  </div>
                )}

                {/* DEMO PROFILE CALLOUT BANNER */}
                <div
                  className="rounded-2xl p-5 border transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5"
                  style={{
                    borderColor: 'var(--border-color)',
                  }}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Eye className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          Quer ver um teste pronto fictício?
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-indigo-500/10 text-indigo-500">
                          Instantâneo
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Explore um relatório completo com gráficos, sinergias e todas as 40 afirmações preenchidas.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => handleLoadDemo(SAMPLE_PROFILES[0].id)}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-slate-700/60 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-4 h-4 text-indigo-500" />
                      <span>Ver Relatório Pronto</span>
                    </button>
                  </div>
                </div>

                {/* Quick Persona Pills */}
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="text-[11px] font-medium text-slate-400">
                    Exemplos disponíveis:
                  </span>
                  {SAMPLE_PROFILES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleLoadDemo(p.id)}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium border hover:border-indigo-500 hover:text-indigo-500 transition-colors cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-color)',
                      }}
                    >
                      {p.name.split('&')[0]} ({p.dominantLetter})
                    </button>
                  ))}
                </div>
              </div>

              {/* HOW IT WORKS SECTION */}
              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold tracking-tight">
                    Como funciona o inventário
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Metodologia oficial de 3 fases
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div
                    className="p-5 rounded-2xl border flex flex-col justify-between"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <div className="space-y-2">
                      <span className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-xs">
                        1
                      </span>
                      <h3 className="font-semibold text-base">40 Afirmações</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Responda em 10 blocos práticos de 4 perguntas, pontuando de 1
                        (nunca é verdade) a 6 (sempre é verdade) com avanço automático.
                      </p>
                    </div>
                  </div>

                  <div
                    className="p-5 rounded-2xl border flex flex-col justify-between"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <div className="space-y-2">
                      <span className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold text-xs">
                        2
                      </span>
                      <h3 className="font-semibold text-base">Bônus dos 3 Pilares</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Revise suas afirmações com notas mais altas (≥4) e marque as 3
                        mais verdadeiras para você, que recebem +4 pontos de bonificação.
                      </p>
                    </div>
                  </div>

                  <div
                    className="p-5 rounded-2xl border flex flex-col justify-between"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    <div className="space-y-2">
                      <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs">
                        3
                      </span>
                      <h3 className="font-semibold text-base">Relatório Executivo</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        Visualize seu ranking de âncoras, âncora dominante e
                        secundária, análise de sinergia e perguntas para entrevistas.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* THE 8 ANCHORS PREVIEW */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">
                      Os 8 Pilares de Edgar Schein
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Passe o mouse ou toque para conferir a essência de cada âncora
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {ANCHOR_ORDER.map((letter) => {
                    const anchor = CAREER_ANCHORS[letter];
                    return (
                      <div
                        key={letter}
                        className="p-4 rounded-2xl border transition-all duration-200 hover:border-indigo-500/40 hover:-translate-y-0.5 group flex flex-col justify-between"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center font-semibold text-xs border border-slate-200 dark:border-slate-700">
                              {letter}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              {anchor.badge}
                            </span>
                          </div>
                          <h4 className="font-semibold text-sm leading-snug group-hover:text-indigo-500 transition-colors">
                            {anchor.name}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            {anchor.summary}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ===================== ANCORAS INTRO GATE ===================== */}
          {activeView === 'assessment' &&
            (screen === 'quiz' || screen === 'bonus') &&
            !ancorasIntroAccepted &&
            (() => {
              const sum = getModuleSummary();
              const completedLabels: string[] = [];
              if (sum.riasec.isCompleted) completedLabels.push('RIASEC');
              if (sum.cabin.isCompleted) completedLabels.push('CABIN');
              if (sum.ancoras.isCompleted) completedLabels.push('Âncoras');
              return (
                <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
                  <AssessmentHeader
                    testTitle={ancorasConfig.title}
                    subtitle={ancorasConfig.subtitle}
                    currentStep={0}
                    totalSteps={TOTAL_QUESTIONS}
                    maxSeconds={ancorasConfig.maxSeconds}
                    timerActive={false}
                    onExit={handleExitAncorasQuiz}
                    accentColor={ancorasConfig.accentColor}
                  />
                  <AssessmentIntroCard
                    config={ancorasConfig}
                    participantName={currentUser?.name}
                    completedBlockLabels={completedLabels}
                    onStart={() => setAncorasIntroAccepted(true)}
                    onCancel={handleExitAncorasQuiz}
                  />
                </div>
              );
            })()}

          {/* ===================== QUIZ SCREEN (1 QUESTION PER SCREEN) ===================== */}
          {activeView === 'assessment' &&
            screen === 'quiz' &&
            ancorasIntroAccepted &&
            (() => {
              const currentQuestion = QUESTIONS[questionIdx];
              const currentRating = ratings[currentQuestion.number];
              const isFirstQuestion = questionIdx === 0;
              const isLastQuestion = questionIdx === TOTAL_QUESTIONS - 1;
              const answeredTotal = Object.keys(ratings).length;
              const ancorasQuestionStatuses = buildQuestionStatuses(
                TOTAL_QUESTIONS,
                questionIdx,
                visitedQuestionIndices,
                (idx) => ratings[QUESTIONS[idx].number] != null
              );

              return (
                <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
                  <AssessmentHeader
                    testTitle={ancorasConfig.title}
                    subtitle={ancorasConfig.subtitle}
                    currentStep={answeredTotal}
                    totalSteps={TOTAL_QUESTIONS}
                    maxSeconds={ancorasConfig.maxSeconds}
                    secondsLeft={ancorasSecondsLeft}
                    timerActive={ancorasTimerActive}
                    onExit={() => setAncorasStatusModal('confirm_exit')}
                    accentColor={ancorasConfig.accentColor}
                  />

                  <AssessmentStatusModal
                    status={ancorasStatusModal}
                    testTitle={ancorasConfig.title}
                    elapsedSeconds={ancorasLastElapsed}
                    minRequiredSeconds={ancorasConfig.minElapsedSeconds}
                    hasSavedBlocks={false}
                    onRestart={handleRestartAncorasQuiz}
                    onExit={handleExitAncorasQuiz}
                    onResume={() => setAncorasStatusModal(null)}
                  />

                  <QuestionnaireShell
                    title="Âncoras de Carreira (Edgar Schein)"
                    subtitle={`AFIRMAÇÃO ${questionIdx + 1} DE ${TOTAL_QUESTIONS} · ESCALA DE 1 A 6`}
                    currentIndex={questionIdx + 1}
                    totalItems={TOTAL_QUESTIONS}
                    questionStatuses={ancorasQuestionStatuses}
                    onJumpToQuestion={jumpToAncorasQuestion}
                    categoryTag={
                      integratedJourney.active
                        ? `Jornada P³ · Etapa ${integratedJourney.currentIndex + 1}/${integratedJourney.queue.length}`
                        : 'Inventário de 40 Afirmações'
                    }
                    participantName={currentUser?.name}
                    accentColor={ancorasConfig.accentColor}
                    footerNav={
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={handleGoBack}
                          disabled={isFirstQuestion}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Anterior</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleGoNext}
                          className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md hover:shadow-indigo-500/25 cursor-pointer"
                        >
                          <span>
                            {isLastQuestion
                              ? 'Ir para Bônus Final'
                              : currentRating != null
                              ? 'Próxima'
                              : 'Pular / Próxima'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    }
                  >
                    <div className="space-y-3.5 sm:space-y-4">
                      {ancorasValidationNotice && (
                        <div className="p-2.5 sm:p-3 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-medium flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                          <span>{ancorasValidationNotice}</span>
                        </div>
                      )}

                      <div className="p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5">
                        <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
                          <HelpCircle className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                          <span>Escala de 1 a 6: o quanto esta afirmação reflete sua verdade?</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-medium">1</span> Nunca
                          <span>→</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-medium">3</span> Ocasionalmente
                          <span>→</span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-medium">6</span> Sempre
                          <span className="hidden md:inline font-mono text-slate-400 ml-2">· Atalhos: [1–6] · [← / →]</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h2 className="text-lg sm:text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">
                          {currentQuestion.text}
                        </h2>
                      </div>

                      {/* Tactile Rating Selector 1 to 6 */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
                        {[1, 2, 3, 4, 5, 6].map((val) => {
                          const isSelected = currentRating === val;
                          const desc = SCALE_DESCRIPTIONS[val];
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => handleRatingChange(currentQuestion.number, val)}
                              className={`group relative flex flex-col items-center justify-center py-2.5 sm:py-4 px-2.5 rounded-xl sm:rounded-2xl border-2 transition-all duration-150 cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-500/25 scale-[1.02] ring-2 ring-indigo-400/40'
                                  : 'bg-slate-50/90 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:border-indigo-400 dark:hover:border-indigo-600/60 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                              }`}
                              title={`${val} - ${desc.label}: ${desc.detail}`}
                            >
                              <span className="text-lg sm:text-2xl font-black mb-0.5">{val}</span>
                              <span
                                className={`text-[11px] sm:text-xs font-semibold text-center leading-tight ${
                                  isSelected
                                    ? 'text-indigo-100'
                                    : 'text-slate-500 dark:text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-300'
                                }`}
                              >
                                {desc.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </QuestionnaireShell>
                </div>
              );
            })()}

          {/* ===================== BONUS STEP SCREEN ===================== */}
          {activeView === 'assessment' &&
            screen === 'bonus' &&
            ancorasIntroAccepted &&
            (() => {
              const candidates = bonusCandidates();
              const requiredBonus = Math.min(BONUS_LIMIT, candidates.length);
              const isSatisfied = bonus.length === requiredBonus;

              const bonusQuestionStatuses = buildQuestionStatuses(
                TOTAL_QUESTIONS,
                TOTAL_QUESTIONS - 1,
                visitedQuestionIndices,
                (idx) => ratings[QUESTIONS[idx].number] != null
              );

              return (
                <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
                  <AssessmentHeader
                    testTitle={ancorasConfig.title}
                    subtitle={ancorasConfig.subtitle}
                    currentStep={TOTAL_QUESTIONS}
                    totalSteps={TOTAL_QUESTIONS}
                    maxSeconds={ancorasConfig.maxSeconds}
                    secondsLeft={ancorasSecondsLeft}
                    timerActive={ancorasTimerActive}
                    onExit={() => setAncorasStatusModal('confirm_exit')}
                    accentColor={ancorasConfig.accentColor}
                  />

                  <AssessmentStatusModal
                    status={ancorasStatusModal}
                    testTitle={ancorasConfig.title}
                    elapsedSeconds={ancorasLastElapsed}
                    minRequiredSeconds={ancorasConfig.minElapsedSeconds}
                    hasSavedBlocks={false}
                    onRestart={handleRestartAncorasQuiz}
                    onExit={handleExitAncorasQuiz}
                    onResume={() => setAncorasStatusModal(null)}
                  />

                  <QuestionnaireShell
                    title="Âncoras de Carreira · Etapa Final"
                    subtitle={`PRIORIZE AS ${requiredBonus} AFIRMAÇÕES MAIS AUTÊNTICAS (+4 BÔNUS)`}
                    currentIndex={TOTAL_QUESTIONS}
                    totalItems={TOTAL_QUESTIONS}
                    questionStatuses={bonusQuestionStatuses}
                    onJumpToQuestion={(idx) => {
                      setScreen('quiz');
                      jumpToAncorasQuestion(idx);
                    }}
                    categoryTag="Bônus de Pontuação"
                    participantName={currentUser?.name}
                    accentColor={ancorasConfig.accentColor}
                    footerNav={
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handleBackFromBonus}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Voltar às perguntas</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleFinishBonus}
                          disabled={!isSatisfied}
                          className="flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg cursor-pointer"
                        >
                          <span>Ver Meu Relatório Completo</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    }
                  >
                    <div className="space-y-1">
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                        Selecione as {requiredBonus} afirmações mais verdadeiras
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                        {candidates.length === 0
                          ? 'Nenhuma afirmação recebeu nota 4 ou mais. Você pode avançar direto para o resultado!'
                          : `Localize entre as afirmações com nota 4 ou mais aquelas que são os pilares mais autênticos da sua carreira (+4 pontos cada).`}
                      </p>
                    </div>

                    {candidates.length > 0 && (
                      <div className="p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Star
                            className={`w-4 h-4 ${
                              isSatisfied ? 'text-amber-500 fill-amber-500' : 'text-slate-400'
                            }`}
                          />
                          <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                            Bônus selecionados: {bonus.length} de {requiredBonus}
                          </span>
                        </div>

                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            isSatisfied
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          }`}
                        >
                          {isSatisfied ? '✓ Meta atingida' : `Faltam ${requiredBonus - bonus.length}`}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[34vh] sm:max-h-[40vh] overflow-y-auto pr-1 custom-scrollbar">
                      {candidates.map((q) => {
                        const rating = ratings[q.number];
                        const isMarked = bonus.includes(q.number);
                        const isMaxedOut = !isMarked && bonus.length >= requiredBonus;

                        return (
                          <div
                            key={q.number}
                            className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-3 ${
                              isMarked
                                ? 'border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/20 shadow-sm'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                            }`}
                          >
                            <div className="space-y-1.5 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-indigo-500">
                                  Afirmação {q.number}
                                </span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                  Nota dada: {rating}/6
                                </span>
                              </div>
                              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                                {q.text}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => toggleBonus(q.number, requiredBonus)}
                              disabled={isMaxedOut}
                              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                                isMarked
                                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/25 hover:bg-amber-600'
                                  : isMaxedOut
                                  ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400'
                                  : 'border border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${isMarked ? 'fill-current' : ''}`} />
                              <span>{isMarked ? '★ +4 Bônus Ativo' : 'Marcar +4 Bônus'}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </QuestionnaireShell>
                </div>
              );
            })()}

          {/* ===================== RESULT REPORT SCREEN (ÂNCORAS) ===================== */}
          {((activeView === 'assessment' && screen === 'result') ||
            (activeView === 'history' &&
              selectedHistoryPersonId !== null &&
              historyReportTab === 'ancoras')) &&
            (() => {
              const isHistoryView = activeView === 'history';
              const summary = getModuleSummary();
              const demoMatch =
                isHistoryView && selectedHistoryPersonId !== 'self'
                  ? INTEGRATED_DEMO_PROFILES.find((d) => d.id === selectedHistoryPersonId)
                  : undefined;
              const activeRatings = isHistoryView
                ? demoMatch
                  ? demoMatch.ancorasRatings
                  : summary.activeAncorasRatings
                : ratings;
              const activeBonus = isHistoryView
                ? demoMatch
                  ? demoMatch.ancorasBonus
                  : summary.activeAncorasBonus
                : bonus;

              const averages = computeAncorasAverages(activeRatings, activeBonus);
              const sortedLetters = sortAnchorsByScore(averages);
              const dominant = sortedLetters[0];
              const secondary = sortedLetters[1];
              const hasSecondary =
                secondary && averages[secondary] !== averages[dominant];
              const synergy = getSynergyAnalysis(dominant, secondary);
              const currentDemoProfile = SAMPLE_PROFILES.find((p) => p.id === activeDemoId);

              return (
                <div className="space-y-8 animate-in fade-in duration-300">
                  {/* Banner de Avanço na Jornada Integrada se ativo */}
                  {!isHistoryView && integratedJourney.active && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-indigo-500/15 to-emerald-500/15 border-2 border-emerald-500/40 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wide">
                            Etapa {integratedJourney.currentIndex + 1} de{' '}
                            {integratedJourney.queue.length} Concluída!
                          </span>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            Relatório Âncoras Salvo com Sucesso
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium">
                          Você concluiu o teste Âncoras de Carreira.{' '}
                          {getNextModuleName() ? (
                            <>
                              Avance agora para a próxima etapa:{' '}
                              <strong>{getNextModuleName()}</strong>.
                            </>
                          ) : (
                            'Jornada finalizada!'
                          )}
                        </p>
                      </div>
                      <button
                        onClick={handleAdvanceIntegratedJourney}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer shrink-0 hover:scale-105 active:scale-95"
                      >
                        <span>
                          {getNextModuleName()
                            ? `Avançar para ${getNextModuleName()}`
                            : 'Concluir Jornada e Ver Relatório Integrado'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* DEMO NOTICE BANNER (never in Histórico) */}
                  {!isHistoryView && isDemoMode && (
                    <div className="p-4 sm:p-5 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-amber-500/10 border-amber-500/30 no-print">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">
                          <Eye className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                              Modo Demonstração Fictício Ativo
                            </span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                              {currentDemoProfile?.name}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                            {currentDemoProfile?.description} Você pode alternar entre os perfis
                            fictícios abaixo ou iniciar sua avaliação pessoal a qualquer instante.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                        {/* Profile switcher pills */}
                        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/50 dark:bg-slate-800/80 border border-slate-300/40 dark:border-slate-700/50 text-xs">
                          {SAMPLE_PROFILES.map((p) => (
                            <button
                              key={p.id}
                              onClick={() => handleLoadDemo(p.id)}
                              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                                activeDemoId === p.id
                                  ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              {p.dominantLetter}+{p.secondaryLetter}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={handleStartNew}
                          className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Fazer Meu Teste Real</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* REPORT HERO BANNER */}
                  <div
                    className="rounded-3xl p-6 sm:p-8 border shadow-xl relative overflow-hidden"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-color)',
                    }}
                  >
                    {/* Subtle background glow */}
                    <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                      <div className="space-y-3">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/40">
                          <Award className="w-3.5 h-3.5" />
                          <span>
                            {isHistoryView
                              ? demoMatch
                                ? `Histórico · ${demoMatch.name}`
                                : 'Diagnóstico Concluído'
                              : isDemoMode
                              ? 'Relatório Demonstrativo'
                              : 'Diagnóstico Concluído'}
                          </span>
                        </div>

                        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                          {demoMatch
                            ? `Relatório de Âncoras — ${demoMatch.name}`
                            : 'Seu Relatório de Âncoras'}
                        </h1>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50">
                            <AnchorIcon
                              letter={dominant}
                              className="w-5 h-5 text-indigo-600 dark:text-indigo-400"
                            />
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 block">
                                Âncora Dominante
                              </span>
                              <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                                {CAREER_ANCHORS[dominant].name} ({averages[dominant].toFixed(1)})
                              </span>
                            </div>
                          </div>

                          {hasSecondary && (
                            <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/50">
                              <AnchorIcon
                                letter={secondary}
                                className="w-5 h-5 text-purple-600 dark:text-purple-400"
                              />
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-500 block">
                                  Âncora Secundária
                                </span>
                                <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                                  {CAREER_ANCHORS[secondary].name} ({averages[secondary].toFixed(1)})
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ACTION TOOLBAR */}
                      <div className="flex flex-wrap gap-2.5 no-print w-full md:w-auto">
                        <button
                          type="button"
                          onClick={() => handleShare(dominant, secondary, averages)}
                          className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm border hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                          style={{
                            backgroundColor: 'var(--bg-surface-elevated)',
                            borderColor: 'var(--border-color)',
                          }}
                        >
                          <Share2 className="w-4 h-4 text-indigo-500" />
                          <span>Compartilhar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleCopyFullReport(dominant, secondary, averages, sortedLetters)
                          }
                          className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm border hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                          style={{
                            backgroundColor: 'var(--bg-surface-elevated)',
                            borderColor: 'var(--border-color)',
                          }}
                        >
                          <Copy className="w-4 h-4 text-indigo-500" />
                          <span>Copiar Texto</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md hover:shadow-indigo-500/25 cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                          <span>Imprimir / PDF</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* REPORT NAVIGATION TABS */}
                  <div
                    className="flex items-center gap-1 sm:gap-2 border-b overflow-x-auto no-scrollbar no-print pb-px"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    {[
                      {
                        id: 'overview',
                        label: 'Visão Geral & Ranking',
                        icon: <BarChart3 className="w-4 h-4" />,
                      },
                      {
                        id: 'anchors',
                        label: 'As 8 Âncoras Detalhadas',
                        icon: <Layers className="w-4 h-4" />,
                      },
                      {
                        id: 'synergy',
                        label: 'Análise de Sinergia & Carreira',
                        icon: <Sparkles className="w-4 h-4" />,
                      },
                      {
                        id: 'audit',
                        label: 'Auditoria de Respostas (40)',
                        icon: <ListChecks className="w-4 h-4" />,
                      },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setResultTab(tab.id as ResultTab)}
                        className={`flex items-center gap-2 px-3 sm:px-4 py-3 rounded-t-xl font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0 transition-all border-b-2 cursor-pointer ${
                          resultTab === tab.id
                            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20'
                            : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* ================= TAB 1: VISÃO GERAL & RANKING ================= */}
                  {resultTab === 'overview' && (
                    <div className="space-y-8 animate-in fade-in duration-200">
                      {/* Dominant Highlight Box */}
                      <div
                        className="p-6 sm:p-7 rounded-2xl border"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center flex-shrink-0">
                            <AnchorIcon letter={dominant} className="w-6 h-6" />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                                Pilar Predominante • Âncora {dominant}
                              </span>
                              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500">
                                Média {averages[dominant].toFixed(1)} / 10
                              </span>
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold">
                              {CAREER_ANCHORS[dominant].name}
                            </h2>
                            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                              {CAREER_ANCHORS[dominant].description}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* VISUAL RANKING BARS */}
                      <div
                        className="p-6 sm:p-7 rounded-2xl border space-y-6"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <div>
                          <h3 className="text-lg font-bold">
                            Hierarquia das 8 Âncoras no seu Perfil
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Ordenadas da maior média para a menor. Pontuações calculadas
                            incluindo o bônus de +4 pontos distribuídos.
                          </p>
                        </div>

                        <div className="space-y-4">
                          {sortedLetters.map((letter, index) => {
                            const anchor = CAREER_ANCHORS[letter];
                            const score = averages[letter];
                            const percentage = Math.round((score / 10) * 100);
                            const isDominant = letter === dominant;
                            const isSecondary = letter === secondary && hasSecondary;

                            return (
                              <div key={letter} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs sm:text-sm">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-slate-400 text-xs w-4">
                                      #{index + 1}
                                    </span>
                                    <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300">
                                      {letter}
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                      {anchor.name}
                                    </span>
                                    {isDominant && (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500">
                                        Dominante
                                      </span>
                                    )}
                                    {isSecondary && (
                                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500">
                                        Secundária
                                      </span>
                                    )}
                                  </div>
                                  <span className="font-mono font-bold text-sm">
                                    {score.toFixed(1)} pts
                                  </span>
                                </div>

                                {/* Bar Track */}
                                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800/80 overflow-hidden relative">
                                  <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                      isDominant
                                        ? 'bg-gradient-to-r from-indigo-500 to-indigo-600 shadow-sm'
                                        : isSecondary
                                        ? 'bg-gradient-to-r from-purple-500 to-indigo-500'
                                        : score >= 4.0
                                        ? 'bg-slate-400 dark:bg-slate-600'
                                        : 'bg-slate-300 dark:bg-slate-700'
                                    }`}
                                    style={{ width: `${Math.max(percentage, 5)}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* MINI TUTORIAL: ENTENDA CADA ÂNCORA (PARA LEIGO ENTENDER) */}
                      <div
                        className="p-6 sm:p-7 rounded-2xl border space-y-6"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <div
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b"
                          style={{ borderColor: 'var(--border-color)' }}
                        >
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/40">
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Mini Tutorial Descomplicado</span>
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold tracking-tight">
                              O Que É Cada Âncora, Pelo Que É Responsável e Como Adquiri-la
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                              Um guia simples e direto ao ponto para qualquer pessoa leiga entender o
                              que cada âncora faz, qual papel cumpre e como desenvolvê-la no dia a dia.
                            </p>
                          </div>

                          {/* Expand / Collapse All buttons */}
                          <div className="flex items-center gap-2 self-start sm:self-center">
                            <button
                              type="button"
                              onClick={() => toggleAllTutorialCards(true)}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg border hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-600 dark:text-slate-300"
                              style={{ borderColor: 'var(--border-color)' }}
                            >
                              Expandir Tudo
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleAllTutorialCards(false)}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg border hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-600 dark:text-slate-300"
                              style={{ borderColor: 'var(--border-color)' }}
                            >
                              Recolher Tudo
                            </button>
                          </div>
                        </div>

                        {/* Filter Pills */}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="text-[11px] font-medium text-slate-400 mr-1">
                            Filtrar:
                          </span>
                          <button
                            type="button"
                            onClick={() => setTutorialFilter('all')}
                            className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                              tutorialFilter === 'all'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                            style={{
                              borderColor:
                                tutorialFilter === 'all' ? undefined : 'var(--border-color)',
                            }}
                          >
                            Todas as 8
                          </button>
                          <button
                            type="button"
                            onClick={() => setTutorialFilter('top')}
                            className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                              tutorialFilter === 'top'
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                            style={{
                              borderColor:
                                tutorialFilter === 'top' ? undefined : 'var(--border-color)',
                            }}
                          >
                            Suas Principais ({dominant}
                            {hasSecondary ? ` e ${secondary}` : ''})
                          </button>
                          {sortedLetters.map((l) => (
                            <button
                              key={l}
                              type="button"
                              onClick={() => setTutorialFilter(l)}
                              className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                                tutorialFilter === l
                                  ? 'bg-indigo-600 text-white shadow-sm'
                                  : 'border hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                              style={{
                                borderColor:
                                  tutorialFilter === l ? undefined : 'var(--border-color)',
                              }}
                            >
                              {l}
                            </button>
                          ))}
                        </div>

                        {/* Anchor Cards Grid / List */}
                        <div className="space-y-4">
                          {sortedLetters
                            .filter((letter) => {
                              if (tutorialFilter === 'all') return true;
                              if (tutorialFilter === 'top')
                                return letter === dominant || letter === secondary;
                              return letter === tutorialFilter;
                            })
                            .map((letter) => {
                              const tutorial = ANCHOR_TUTORIAL_DATA[letter];
                              const score = averages[letter];
                              const isDominant = letter === dominant;
                              const isSecondary = letter === secondary && hasSecondary;
                              const isExpanded = expandedTutorialLetters[letter] ?? true;

                              return (
                                <div
                                  key={letter}
                                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                                    isDominant
                                      ? 'border-indigo-500/50 bg-indigo-50/10 dark:bg-indigo-950/10 shadow-sm'
                                      : isSecondary
                                      ? 'border-purple-500/40 bg-purple-50/10 dark:bg-purple-950/10'
                                      : ''
                                  }`}
                                  style={{
                                    backgroundColor:
                                      isDominant || isSecondary
                                        ? undefined
                                        : 'var(--bg-surface-elevated)',
                                    borderColor:
                                      isDominant || isSecondary
                                        ? undefined
                                        : 'var(--border-color)',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => toggleTutorialCard(letter)}
                                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-500/5 transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 shadow-sm ${
                                          isDominant
                                            ? 'bg-indigo-600 text-white'
                                            : isSecondary
                                            ? 'bg-purple-600 text-white'
                                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                                        }`}
                                      >
                                        <AnchorIcon letter={letter} className="w-5 h-5" />
                                      </div>

                                      <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span className="font-bold text-base text-slate-900 dark:text-slate-100">
                                            Âncora {letter} — {tutorial.title}
                                          </span>
                                          {isDominant && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                                              ★ Sua Dominante
                                            </span>
                                          )}
                                          {isSecondary && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                                              Secundária
                                            </span>
                                          )}
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                          {tutorial.badge} • Sua pontuação:{' '}
                                          <strong className="text-indigo-600 dark:text-indigo-400 font-mono">
                                            {score.toFixed(1)} / 10
                                          </strong>
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-shrink-0 text-slate-400">
                                      <span className="text-xs hidden sm:inline-block font-medium">
                                        {isExpanded ? 'Ocultar' : 'Ver tutorial'}
                                      </span>
                                      {isExpanded ? (
                                        <ChevronDown className="w-5 h-5 transition-transform" />
                                      ) : (
                                        <ChevronRight className="w-5 h-5 transition-transform" />
                                      )}
                                    </div>
                                  </button>

                                  {isExpanded && (
                                    <div
                                      className="px-4 sm:px-6 pb-6 pt-2 space-y-4 border-t text-xs sm:text-sm"
                                      style={{ borderColor: 'var(--border-color)' }}
                                    >
                                      <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-800/40">
                                        <div className="flex items-start gap-2.5">
                                          <Lightbulb className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                                          <div>
                                            <span className="font-bold text-xs uppercase tracking-wider text-indigo-600 dark:text-indigo-300 block mb-1">
                                              Em palavras simples (Para qualquer pessoa entender):
                                            </span>
                                            <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                                              "{tutorial.simpleMeaning}"
                                            </p>
                                          </div>
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <span className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                          <Target className="w-3.5 h-3.5 text-indigo-500" />
                                          Pelo que esta âncora é responsável?
                                        </span>
                                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-5">
                                          {tutorial.responsibility}
                                        </p>
                                      </div>

                                      <div className="space-y-2">
                                        <span className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                          <CheckCircle2 className="w-3.5 h-3.5" />
                                          O que fazer para desenvolver ou adquirir essa âncora:
                                        </span>
                                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2">
                                          {tutorial.howToAcquire.map((item, aIdx) => (
                                            <li
                                              key={aIdx}
                                              className="p-2.5 rounded-xl bg-slate-100/70 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 flex items-start gap-2 text-xs"
                                            >
                                              <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] flex-shrink-0 mt-0.5">
                                                {aIdx + 1}
                                              </span>
                                              <span className="text-slate-700 dark:text-slate-300 leading-snug">
                                                {item}
                                              </span>
                                            </li>
                                          ))}
                                        </ul>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800/60 space-y-1">
                                          <span className="font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                            <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                                            Exemplo prático do dia a dia:
                                          </span>
                                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                            {tutorial.realLifeExample}
                                          </p>
                                        </div>

                                        <div className="p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/30 space-y-1">
                                          <span className="font-bold text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                                            <AlertTriangle className="w-3.5 h-3.5" />
                                            Sinal de alerta (Se estiver no lugar errado):
                                          </span>
                                          <p className="text-xs text-rose-700/80 dark:text-rose-300/80 leading-relaxed">
                                            {tutorial.warningSign}
                                          </p>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                        </div>
                      </div>

                      {/* SUMMARY COMPARISON TABLE */}
                      <div
                        className="p-6 rounded-2xl border space-y-4"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <h3 className="text-base font-bold">Tabela Resumo de Afinidade</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-sm">
                            <thead>
                              <tr
                                className="border-b text-xs uppercase tracking-wider text-slate-400"
                                style={{ borderColor: 'var(--border-color)' }}
                              >
                                <th className="pb-3 font-semibold">Posição</th>
                                <th className="pb-3 font-semibold">Letra</th>
                                <th className="pb-3 font-semibold">Nome da Âncora</th>
                                <th className="pb-3 font-semibold">Classificação</th>
                                <th className="pb-3 font-semibold text-right">Média Final</th>
                              </tr>
                            </thead>
                            <tbody
                              className="divide-y"
                              style={{ borderColor: 'var(--border-color)' }}
                            >
                              {sortedLetters.map((letter, idx) => {
                                const score = averages[letter];
                                const anchor = CAREER_ANCHORS[letter];
                                const level =
                                  idx === 0
                                    ? 'Primária (Forte)'
                                    : idx === 1
                                    ? 'Secundária (Ativa)'
                                    : score >= 3.5
                                    ? 'Moderada'
                                    : 'Baixa Afinidade';

                                return (
                                  <tr
                                    key={letter}
                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                                  >
                                    <td className="py-3 font-mono text-xs text-slate-400">
                                      #{idx + 1}
                                    </td>
                                    <td className="py-3 font-bold">{letter}</td>
                                    <td className="py-3 font-medium text-slate-900 dark:text-slate-100">
                                      {anchor.name}
                                    </td>
                                    <td className="py-3 text-xs text-slate-500 dark:text-slate-400">
                                      {level}
                                    </td>
                                    <td className="py-3 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                      {score.toFixed(1)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ================= TAB 2: AS 8 ÂNCORAS DETALHADAS ================= */}
                  {resultTab === 'anchors' && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                      <div className="space-y-1">
                        <h2 className="text-xl font-bold">
                          Guia Completo das 8 Âncoras no seu Perfil
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Entenda como cada pilar se manifesta na sua carreira e que ambientes
                          favorecem ou prejudicam seu desempenho.
                        </p>
                      </div>

                      <div className="space-y-4">
                        {sortedLetters.map((letter, idx) => {
                          const anchor = CAREER_ANCHORS[letter];
                          const score = averages[letter];
                          const isDominant = letter === dominant;

                          return (
                            <div
                              key={letter}
                              className={`p-6 rounded-2xl border transition-all duration-200 ${
                                isDominant
                                  ? 'border-indigo-500/50 ring-1 ring-indigo-500/20'
                                  : ''
                              }`}
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: isDominant ? undefined : 'var(--border-color)',
                              }}
                            >
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-500 flex items-center justify-center flex-shrink-0">
                                    <AnchorIcon letter={letter} className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                        #{idx + 1} • Âncora {letter}
                                      </span>
                                      <span className="text-xs font-medium text-slate-400">
                                        {anchor.badge}
                                      </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                      {anchor.name}
                                    </h3>
                                  </div>
                                </div>

                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-slate-400">Média:</span>
                                  <span className="font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                                    {score.toFixed(1)} / 10
                                  </span>
                                </div>
                              </div>

                              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-5">
                                {anchor.description}
                              </p>

                              <div
                                className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t"
                                style={{ borderColor: 'var(--border-color)' }}
                              >
                                <div className="space-y-2">
                                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                    <Check className="w-3.5 h-3.5" /> O que te motiva
                                  </span>
                                  <ul className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300 list-disc list-inside">
                                    {anchor.motivators.map((mot, mIdx) => (
                                      <li key={mIdx}>{mot}</li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="space-y-2">
                                  <span className="text-xs font-bold uppercase tracking-wider text-rose-500 flex items-center gap-1.5">
                                    <RotateCcw className="w-3.5 h-3.5" /> Fatores Desmotivadores
                                  </span>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {anchor.demotivators}
                                  </p>
                                </div>

                                <div className="space-y-2">
                                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
                                    <Briefcase className="w-3.5 h-3.5" /> Ambiente de Trabalho Ideal
                                  </span>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {anchor.idealEnvironment}
                                  </p>
                                </div>

                                <div className="space-y-2">
                                  <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5" /> Dica de Desenvolvimento
                                  </span>
                                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {anchor.careerTip}
                                  </p>
                                </div>
                              </div>

                              <div
                                className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border text-xs"
                                style={{ borderColor: 'var(--border-color)' }}
                              >
                                <span className="font-bold text-slate-700 dark:text-slate-300">
                                  💡 Pergunta recomendada para você fazer em entrevistas:
                                </span>{' '}
                                <span className="italic text-slate-600 dark:text-slate-400">
                                  "{anchor.interviewQuestion}"
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* ================= TAB 3: ANÁLISE DE SINERGIA ================= */}
                  {resultTab === 'synergy' && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                      <div
                        className="p-6 sm:p-8 rounded-3xl border shadow-sm space-y-6"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <div className="space-y-2">
                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/40">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Perfil Integrado de Carreira</span>
                          </div>
                          <h2 className="text-2xl font-bold tracking-tight">
                            {synergy.profileTitle}
                          </h2>
                          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                            {synergy.summary}
                          </p>
                        </div>

                        <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 space-y-3">
                          <h3 className="font-bold text-sm text-indigo-900 dark:text-indigo-200">
                            Recomendações Práticas para suas Próximas Decisões:
                          </h3>
                          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                            {synergy.recommendations.map((rec, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                                  {i + 1}
                                </span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Decision Checklist */}
                        <div
                          className="space-y-4 pt-4 border-t"
                          style={{ borderColor: 'var(--border-color)' }}
                        >
                          <h3 className="text-base font-bold">
                            Checklist: Como Avaliar uma Proposta de Emprego
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div
                              className="p-3.5 rounded-xl border flex items-start gap-2.5"
                              style={{ borderColor: 'var(--border-color)' }}
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                              <span>
                                <strong>Alinhamento com {CAREER_ANCHORS[dominant].name}:</strong> A
                                vaga atende o seu motivador principal sem tentar distorcê-lo?
                              </span>
                            </div>

                            {hasSecondary && (
                              <div
                                className="p-3.5 rounded-xl border flex items-start gap-2.5"
                                style={{ borderColor: 'var(--border-color)' }}
                              >
                                <CheckCircle2 className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                                <span>
                                  <strong>
                                    Compatibilidade com {CAREER_ANCHORS[secondary].name}:
                                  </strong>{' '}
                                  O dia a dia dá espaço para suas necessidades secundárias?
                                </span>
                              </div>
                            )}

                            <div
                              className="p-3.5 rounded-xl border flex items-start gap-2.5"
                              style={{ borderColor: 'var(--border-color)' }}
                            >
                              <CheckCircle2 className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                              <span>
                                <strong>Cultura da Empresa:</strong> As lideranças compreendem o
                                valor da sua âncora ou exigem padrões opostos?
                              </span>
                            </div>

                            <div
                              className="p-3.5 rounded-xl border flex items-start gap-2.5"
                              style={{ borderColor: 'var(--border-color)' }}
                            >
                              <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                              <span>
                                <strong>Crescimento a Longo Prazo:</strong> Existe um caminho de
                                carreira que mantém você motivado nos próximos 3 a 5 anos?
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ================= TAB 4: AUDITORIA DE RESPOSTAS ================= */}
                  {resultTab === 'audit' && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                      <div className="space-y-1">
                        <h2 className="text-xl font-bold">Auditoria de Respostas</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Veja todas as 40 afirmações respondidas agrupadas pelas 8 âncoras,
                          comprovando a fórmula oficial: Média = (Soma das 5 notas + Bônus de 4
                          pts) ÷ 5.
                        </p>
                      </div>

                      <div className="space-y-6">
                        {sortedLetters.map((letter) => {
                          const anchor = CAREER_ANCHORS[letter];
                          const anchorQuestions = QUESTIONS.filter((q) => q.anchor === letter);
                          const anchorScore = averages[letter];

                          return (
                            <div
                              key={letter}
                              className="p-5 rounded-2xl border space-y-3"
                              style={{
                                backgroundColor: 'var(--bg-surface)',
                                borderColor: 'var(--border-color)',
                              }}
                            >
                              <div
                                className="flex items-center justify-between pb-2 border-b"
                                style={{ borderColor: 'var(--border-color)' }}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm text-indigo-500">
                                    Âncora {letter}
                                  </span>
                                  <span className="text-sm font-semibold">{anchor.name}</span>
                                </div>
                                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                  Média: {anchorScore.toFixed(1)}
                                </span>
                              </div>

                              <div className="space-y-2">
                                {anchorQuestions.map((q) => {
                                  const r = activeRatings[q.number] || 0;
                                  const isBonus = activeBonus.includes(q.number);

                                  return (
                                    <div
                                      key={q.number}
                                      className="text-xs flex items-start justify-between gap-3 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/40"
                                    >
                                      <div className="flex-1">
                                        <span className="font-bold text-slate-400 mr-2">
                                          #{q.number}
                                        </span>
                                        <span className="text-slate-700 dark:text-slate-300">
                                          {q.text}
                                        </span>
                                      </div>

                                      <div className="flex items-center gap-2 flex-shrink-0">
                                        <span className="font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                                          Nota: {r}
                                        </span>
                                        {isBonus && (
                                          <span className="font-bold px-2 py-0.5 rounded bg-amber-500 text-white text-[10px]">
                                            +4 Bônus
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* BOTTOM ACTIONS */}
                  <div
                    className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 no-print"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {!isHistoryView && (
                        <button
                          type="button"
                          onClick={() =>
                            openResetDialog(() => {
                              setBlockIndex(0);
                              setRatings({});
                              setBonus([]);
                              safeStorage.clear();
                              setSavedProgress(null);
                              setIsDemoMode(false);
                              setScreen('home');
                              scrollTop();
                            })
                          }
                          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>
                            {isDemoMode ? 'Sair do Modo Exemplo' : 'Realizar Novo Teste'}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyFullReport(dominant, secondary, averages, sortedLetters)
                        }
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-color)',
                        }}
                      >
                        <Copy className="w-4 h-4" />
                        <span>Copiar Relatório</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md hover:shadow-indigo-500/25 cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Imprimir / Salvar PDF</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
        </div>
      )}

      {/* CONFIRMATION DIALOG MODAL */}
      {dialog.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150 no-print"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDialog((d) => ({ ...d, open: false }));
            }
          }}
        >
          <div
            className="w-full max-w-md p-6 rounded-3xl border shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-color)',
            }}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="p3-dialog-title"
          >
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold">
              <RotateCcw className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold" id="p3-dialog-title">
                {dialog.title}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {dialog.body}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setDialog((d) => ({ ...d, open: false }))}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={dialog.onConfirm}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 transition-all shadow-md shadow-rose-600/20 cursor-pointer"
              >
                {dialog.confirmLabel || 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ESCOLHA DA MODALIDADE DE AVALIAÇÃO (INDIVIDUAL OU INTEGRADO) */}
      {isStartTestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-color)',
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-test-modal-title"
          >
            {/* Modal Header */}
            <div
              className="p-5 sm:p-6 border-b flex items-center justify-between gap-4 shrink-0"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-teal-500 text-white flex items-center justify-center font-bold text-lg shadow-md shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    className="text-base sm:text-lg font-black text-slate-900 dark:text-white"
                    id="start-test-modal-title"
                  >
                    Realizar Avaliação P³
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    P³ — Perfil Profissional Potencial • Escolha o formato desejado
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsStartTestModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Fechar janela"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
              {/* Mode Switcher Tabs */}
              <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setTestModeSelection('integrated')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    testModeSelection === 'integrated'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span>Jornada Integrada</span>
                  <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 font-bold">
                    Recomendado
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setTestModeSelection('individual')}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    testModeSelection === 'individual'
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span>Testes Individuais</span>
                  <span className="hidden sm:inline text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 font-normal">
                    1 a 1
                  </span>
                </button>
              </div>

              {/* TAB 1: TESTE INTEGRADO */}
              {testModeSelection === 'integrated' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs sm:text-sm text-slate-700 dark:text-slate-200 space-y-1.5">
                    <div className="font-extrabold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Jornada Completa em Sequência Guiada</span>
                    </div>
                    <p className="leading-relaxed">
                      Você passará pelos instrumentos selecionados em uma experiência contínua e sem
                      atritos. Ao finalizar cada teste, seu relatório específico é gerado e o sistema
                      convida você para o próximo passo.
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                      <strong>Autonomia Metodológica:</strong> Cada instrumento preserva seu
                      questionário original, cálculo psicométrico e relatório individual completo.
                    </p>
                  </div>

                  {/* Checklist of modules to include */}
                  <div className="space-y-2.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      Instrumentos da Jornada (Personalize a seleção):
                    </label>

                    {/* Step 1: RIASEC */}
                    <div
                      onClick={() =>
                        setSelectedIntegratedModules((prev) => ({
                          ...prev,
                          riasec: !prev.riasec,
                        }))
                      }
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selectedIntegratedModules.riasec
                          ? 'border-indigo-600/60 bg-indigo-50/50 dark:bg-indigo-950/20'
                          : 'border-slate-200 dark:border-slate-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          1
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              RIASEC Tipos Vocacionais (John Holland)
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-500/20">
                              Descoberta
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            12 blocos de ranqueamento (72 itens) • ~12 min • Código Holland
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-indigo-600 dark:text-indigo-400">
                        {selectedIntegratedModules.riasec ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Step 2: CABIN */}
                    <div
                      onClick={() =>
                        setSelectedIntegratedModules((prev) => ({
                          ...prev,
                          cabin: !prev.cabin,
                        }))
                      }
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selectedIntegratedModules.cabin
                          ? 'border-teal-500/60 bg-teal-50/50 dark:bg-teal-950/20'
                          : 'border-slate-200 dark:border-slate-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-teal-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                          2
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              CABIN Interesses Básicos (Su et al., 2019)
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 font-semibold border border-teal-500/20">
                              Exploração
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            164 atividades • ~15 min • 41 escalas e 8 dimensões SETPOINT
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-teal-600 dark:text-teal-400">
                        {selectedIntegratedModules.cabin ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>

                    {/* Step 3: Âncoras */}
                    <div
                      onClick={() =>
                        setSelectedIntegratedModules((prev) => ({
                          ...prev,
                          ancoras: !prev.ancoras,
                        }))
                      }
                      className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        selectedIntegratedModules.ancoras
                          ? 'border-indigo-500/60 bg-indigo-50/50 dark:bg-indigo-950/20'
                          : 'border-slate-200 dark:border-slate-800 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          3
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                              Âncoras de Carreira (Edgar Schein • MIT)
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold border border-indigo-500/20">
                              Direcionamento
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            40 afirmações • ~10 min • Escala Likert 1 a 6 + 3 escolhas bônus
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-indigo-600 dark:text-indigo-400">
                        {selectedIntegratedModules.ancoras ? (
                          <CheckSquare className="w-5 h-5" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Summary Footer */}
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/50 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-indigo-500" />
                      <span>
                        Duração total estimada:{' '}
                        <strong>
                          {(() => {
                            let t = 0;
                            if (selectedIntegratedModules.ancoras) t += 10;
                            if (selectedIntegratedModules.cabin) t += 15;
                            if (selectedIntegratedModules.riasec) t += 12;
                            return `~${t} minutos`;
                          })()}
                        </strong>
                      </span>
                    </span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {(() => {
                        let count = 0;
                        if (selectedIntegratedModules.ancoras) count++;
                        if (selectedIntegratedModules.cabin) count++;
                        if (selectedIntegratedModules.riasec) count++;
                        return `${count} de 3 selecionados`;
                      })()}
                    </span>
                  </div>
                </div>
              )}

              {/* TAB 2: TESTES INDIVIDUAIS */}
              {testModeSelection === 'individual' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    Selecione qual teste você deseja realizar individualmente agora:
                  </p>

                  <div className="space-y-3">
                    {/* Option 1: RIASEC */}
                    <div
                      onClick={() => setSelectedIndividualTest('riasec')}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                        selectedIndividualTest === 'riasec'
                          ? 'border-indigo-600 bg-indigo-600/10 ring-2 ring-indigo-600/20 shadow-md'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 border-indigo-600">
                        {selectedIndividualTest === 'riasec' && (
                          <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            1. RIASEC Tipos Vocacionais (John Holland)
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                            ~12 min
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          Descobre sua afinidade com ambientes organizacionais e calcula seu Código
                          Holland de 3 letras dominantes.
                        </p>
                      </div>
                    </div>

                    {/* Option 2: CABIN */}
                    <div
                      onClick={() => setSelectedIndividualTest('cabin')}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                        selectedIndividualTest === 'cabin'
                          ? 'border-teal-500 bg-teal-500/10 ring-2 ring-teal-500/20 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 border-teal-500">
                        {selectedIndividualTest === 'cabin' && (
                          <div className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            2. CABIN Interesses Básicos (Su et al., 2019)
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400">
                            ~15 min
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          Investiga sua atração prática por tarefas e rotinas do mundo real em 41
                          escalas e 8 dimensões SETPOINT.
                        </p>
                      </div>
                    </div>

                    {/* Option 3: Âncoras */}
                    <div
                      onClick={() => setSelectedIndividualTest('ancoras')}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                        selectedIndividualTest === 'ancoras'
                          ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/20 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 border-indigo-600">
                        {selectedIndividualTest === 'ancoras' && (
                          <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            3. Âncoras de Carreira (Edgar Schein • MIT)
                          </h4>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                            ~10 min
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                          Mapeia seus valores e motivações nucleares profissionais dos quais você
                          não abriria mão em uma decisão de carreira.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div
              className="p-4 sm:p-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <button
                type="button"
                onClick={() => setIsStartTestModalOpen(false)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Cancelar
              </button>

              {testModeSelection === 'integrated' ? (
                <button
                  type="button"
                  onClick={handleStartIntegratedJourney}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-indigo-500/25 transition-all cursor-pointer active:scale-95"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    Iniciar Jornada Integrada (
                    {(() => {
                      let count = 0;
                      if (selectedIntegratedModules.ancoras) count++;
                      if (selectedIntegratedModules.cabin) count++;
                      if (selectedIntegratedModules.riasec) count++;
                      return `${count} Etapa${count > 1 ? 's' : ''}`;
                    })()}
                    )
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStartIndividualTest(selectedIndividualTest)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-indigo-500/25 transition-all cursor-pointer active:scale-95"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    Iniciar Teste:{' '}
                    {selectedIndividualTest === 'ancoras'
                      ? 'Âncoras de Carreira'
                      : selectedIndividualTest === 'cabin'
                      ? 'CABIN Interesses'
                      : 'RIASEC Holland'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AncorasModule;
