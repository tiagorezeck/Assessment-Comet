import { memoryStore } from '../database/memoryCloudStore';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  CABIN_SCALES,
  CABIN_ITEMS,
  CABIN_LIKERT_OPTIONS,
  SETPOINT_DIMENSIONS,
  calculateCabinScores,
  DEMO_PROFILE_TECH_LEAD,
  DEMO_PROFILE_HEALTH_PEOPLE,
  SetpointCode,
  CabinScores
} from './cabinData';
import {
  Compass,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Printer,
  Sparkles,
  Info,
  HelpCircle,
  BarChart3,
  Search,
  Filter,
  Layers,
  Award,
  AlertTriangle,
  Lightbulb,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sliders,
  ShieldAlert,
  Brain
} from 'lucide-react';
import { StandardPrecisionRuler } from '../../components/report-standard';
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
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
} from '../../components/report-standard';

const STORAGE_KEY = 'comet_cabin_v1';

interface CabinAppProps {
  onBackToMain?: () => void;
  onRetake?: () => void;
  onViewReports?: (tab?: 'cabin' | 'integrated') => void;
  initialStep?: 'intro' | 'instructions' | 'test' | 'review' | 'report';
  externalAnswers?: Record<number, number>;
  reportOnly?: boolean;
  participantName?: string;
  heroExtra?: React.ReactNode;
  integratedInfo?: {
    currentStepNumber: number;
    totalSteps: number;
    nextModuleName?: string;
    onProceedNext?: () => void;
  };
}

export const CabinApp: React.FC<CabinAppProps> = ({
  onBackToMain,
  onRetake,
  onViewReports,
  initialStep,
  externalAnswers,
  reportOnly = false,
  participantName,
  heroExtra,
  integratedInfo,
}) => {
  const [step, setStep] = useState<'intro' | 'instructions' | 'test' | 'review' | 'processing' | 'report'>(
    reportOnly ? 'report' : (initialStep || 'intro')
  );
  const [answers, setAnswers] = useState<Record<number, number>>(externalAnswers || {});
  const [currentItemIdx, setCurrentItemIdx] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDimensionFilter, setSelectedDimensionFilter] = useState<string>('ALL');
  const [expandedScaleId, setExpandedScaleId] = useState<number | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [introAccepted, setIntroAccepted] = useState<boolean>(false);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [lastElapsed, setLastElapsed] = useState<number>(0);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cabinConfig = getAssessmentConfig('ancoras-cabin');

  // Sync initialStep / reportOnly if passed from parent
  useEffect(() => {
    if (reportOnly) {
      setStep('report');
      return;
    }
    if (initialStep) {
      setStep(initialStep);
      if (initialStep === 'test' || initialStep === 'instructions') {
        setIntroAccepted(false);
        setStatusModal(null);
      }
    }
  }, [initialStep, reportOnly]);

  // Sync externalAnswers when provided
  useEffect(() => {
    if (externalAnswers) {
      setAnswers(externalAnswers);
    }
  }, [externalAnswers]);

  // Restore saved answers ONLY if previously completed (164/164)
  useEffect(() => {
    if (reportOnly || externalAnswers) return;
    try {
      const saved = memoryStore.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.answers === 'object' && Object.keys(parsed.answers).length >= CABIN_ITEMS.length) {
          setAnswers(parsed.answers);
          if (!initialStep && parsed.step === 'report') {
            setStep('report');
          }
        } else {
          memoryStore.removeItem(STORAGE_KEY);
        }
      }
    } catch (e) {
      console.error('Error loading CABIN storage', e);
    }
  }, [initialStep, reportOnly, externalAnswers]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    };
  }, []);

  const timerActive = !reportOnly && (step === 'test' || step === 'review') && introAccepted && !statusModal;
  const {
    secondsLeft,
    validateCompletionTime,
    resetTimer,
  } = useAssessmentTimer({
    maxSeconds: cabinConfig.maxSeconds,
    minElapsedSeconds: cabinConfig.minElapsedSeconds,
    active: timerActive,
    onExpire: () => {
      if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
      setAnswers({});
      setCurrentItemIdx(0);
      setVisitedIndices(new Set([0]));
      setValidationNotice(null);
      setStep('test');
      setStatusModal('expired');
    },
  });

  const activeAnswers = externalAnswers || answers;

  const scores: CabinScores = useMemo(() => {
    return calculateCabinScores(activeAnswers);
  }, [activeAnswers]);

  const answeredCount = useMemo(() => {
    return Object.keys(activeAnswers).length;
  }, [activeAnswers]);

  const completionPercentage = Math.round((answeredCount / CABIN_ITEMS.length) * 100);

  const cabinQuestionStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        CABIN_ITEMS.length,
        currentItemIdx,
        visitedIndices,
        (idx) => typeof answers[CABIN_ITEMS[idx].id] === 'number'
      ),
    [currentItemIdx, visitedIndices, answers]
  );

  const jumpToCabinQuestion = (nextIdx0: number) => {
    const clamped = Math.max(0, Math.min(CABIN_ITEMS.length - 1, nextIdx0));
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    setVisitedIndices((prev) => markVisitedRange(prev, currentItemIdx, clamped));
    setCurrentItemIdx(clamped);
    setValidationNotice(null);
    if (step === 'review') setStep('test');
  };

  const handleSelectAnswer = (itemId: number, val: number) => {
    setAnswers((prev) => ({
      ...prev,
      [itemId]: val
    }));
    setValidationNotice(null);

    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    if (currentItemIdx < CABIN_ITEMS.length - 1) {
      const nextIdx = currentItemIdx + 1;
      autoAdvanceTimerRef.current = setTimeout(() => {
        setVisitedIndices((prev) => markVisitedRange(prev, currentItemIdx, nextIdx));
        setCurrentItemIdx(nextIdx);
      }, 180);
    }
  };

  useEffect(() => {
    if (reportOnly || (step !== 'test' && step !== 'review') || !introAccepted || statusModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const currentItem = CABIN_ITEMS[currentItemIdx];
        if (currentItem) {
          e.preventDefault();
          handleSelectAnswer(currentItem.id, Number(e.key));
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentItemIdx < CABIN_ITEMS.length - 1) {
          jumpToCabinQuestion(currentItemIdx + 1);
        } else {
          handleProcessResults();
        }
      } else if (e.key === 'ArrowLeft' && currentItemIdx > 0) {
        e.preventDefault();
        jumpToCabinQuestion(currentItemIdx - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reportOnly, step, introAccepted, statusModal, currentItemIdx, answers]);

  const handleLoadDemo = (profile: 'tech' | 'health') => {
    const demoAnswers = profile === 'tech' ? DEMO_PROFILE_TECH_LEAD : DEMO_PROFILE_HEALTH_PEOPLE;
    setAnswers({ ...demoAnswers });
    setStep('processing');
    setTimeout(() => {
      setStep('report');
    }, 600);
  };

  const handleResetTest = () => {
    setConfirmResetOpen(true);
  };

  const confirmResetTest = () => {
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    setAnswers({});
    setCurrentItemIdx(0);
    setVisitedIndices(new Set([0]));
    setValidationNotice(null);
    setIntroAccepted(false);
    setStatusModal(null);
    setStep('intro');
    setConfirmResetOpen(false);
    try {
      memoryStore.removeItem(STORAGE_KEY);
    } catch (e) {}
  };

  const handleProcessResults = () => {
    const firstMissingIdx = CABIN_ITEMS.findIndex((it) => typeof answers[it.id] !== 'number');
    if (firstMissingIdx >= 0) {
      setVisitedIndices((prev) => markVisitedRange(prev, currentItemIdx, firstMissingIdx));
      setCurrentItemIdx(firstMissingIdx);
      setStep('test');
      setValidationNotice(`Questão ${firstMissingIdx + 1} de ${CABIN_ITEMS.length} pendente. Responda para concluir.`);
      return;
    }

    const validation = validateCompletionTime();
    if (!validation.valid) {
      setLastElapsed(validation.elapsedSeconds);
      setStatusModal('too_fast');
      return;
    }

    try {
      memoryStore.setItem(
        STORAGE_KEY,
        JSON.stringify({
          answers,
          step: 'report',
          currentPage: CABIN_ITEMS.length,
          updatedAt: new Date().toISOString()
        })
      );
    } catch (e) {
      console.error('Error saving CABIN storage', e);
    }

    setStep('processing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      if (onViewReports) {
        onViewReports('cabin');
      } else {
        setStep('report');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 800);
  };

  const handleExitQuiz = () => {
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    setAnswers({});
    setCurrentItemIdx(0);
    setVisitedIndices(new Set([0]));
    setValidationNotice(null);
    setIntroAccepted(false);
    setStatusModal(null);
    if (onBackToMain) {
      onBackToMain();
    } else {
      setStep('intro');
    }
  };

  const handleRestartQuiz = () => {
    if (autoAdvanceTimerRef.current) clearTimeout(autoAdvanceTimerRef.current);
    setAnswers({});
    setCurrentItemIdx(0);
    setVisitedIndices(new Set([0]));
    setValidationNotice(null);
    setStep('test');
    setStatusModal(null);
    resetTimer(cabinConfig.maxSeconds);
  };

  // Helper for score interpretation
  const getScoreBadge = (score: number) => {
    if (score >= 4.0) {
      return {
        label: 'Muito Elevado',
        color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
      };
    }
    if (score >= 3.5) {
      return {
        label: 'Elevado',
        color: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30'
      };
    }
    if (score >= 2.8) {
      return {
        label: 'Intermediário',
        color: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
      };
    }
    return {
      label: 'Menor Presença',
      color: 'bg-neutral-500/15 text-neutral-600 dark:text-neutral-400 border-neutral-500/30'
    };
  };

  // Sorted scales for reporting
  const sortedScales = useMemo(() => {
    return [...CABIN_SCALES].sort((a, b) => {
      const scoreA = scores.scales[a.id] || 0;
      const scoreB = scores.scales[b.id] || 0;
      return scoreB - scoreA;
    });
  }, [scores]);

  // Filtered scales in Report Section C
  const filteredScales = useMemo(() => {
    return sortedScales.filter((scale) => {
      const matchesSearch =
        scale.namePt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        scale.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        scale.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDim = selectedDimensionFilter === 'ALL' || scale.dimension === selectedDimensionFilter;
      return matchesSearch && matchesDim;
    });
  }, [sortedScales, searchQuery, selectedDimensionFilter]);

  // SETPOINT radar chart SVG coordinates
  const radarPoints = useMemo(() => {
    const totalDims = SETPOINT_DIMENSIONS.length;
    const center = 150;
    const radius = 100;

    const coords = SETPOINT_DIMENSIONS.map((dim, index) => {
      const angle = (Math.PI * 2 / totalDims) * index - Math.PI / 2;
      const score = scores.dimensions[dim.code] || 1;
      const normalizedScore = (score - 1) / 4; // 0 to 1
      const r = 20 + normalizedScore * radius;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return { x, y, dim, score, angle };
    });

    const polygonPoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
    return { coords, polygonPoints, center };
  }, [scores]);

  // -------------------------------------------------------------
  // VIEW: INTRO
  // -------------------------------------------------------------
  if (step === 'intro') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Banner CABIN */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-teal-950 text-white p-8 sm:p-12 border border-indigo-500/20 shadow-2xl mb-8">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-teal-400/20 text-teal-300 border border-teal-400/30 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Área Mentalidade • Perfil Profissional (Escolhas e Direcionamento)</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
              CABIN <span className="text-teal-400 font-light">| Interesses Básicos</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed mb-6">
              <em>Comprehensive Assessment of Basic Interests</em> (Su et al., 2019). Um instrumento completo para mapear suas afinidades profissionais em <strong>41 interesses básicos</strong>, organizados nas <strong>8 áreas principais do modelo SETPOINT</strong>.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => setStep('instructions')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm sm:text-base shadow-lg shadow-teal-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Iniciar Avaliação CABIN</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="dropdown relative inline-block group">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 text-white font-medium text-sm sm:text-base border border-slate-700 transition-all"
                >
                  <Brain className="w-4 h-4 text-indigo-400" />
                  <span>Ver Demonstração Fictícia</span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>
                <div className="absolute left-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
                  <div className="text-xs text-slate-400 px-3 py-1 font-semibold uppercase tracking-wider">
                    Selecione um Perfil Pronto
                  </div>
                  <button
                    onClick={() => handleLoadDemo('tech')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-slate-800 hover:text-teal-400 transition-colors flex flex-col"
                  >
                    <span className="font-semibold">Liderança Tecnológica & Negócios</span>
                    <span className="text-xs text-slate-400">TI, Engenharia, Estratégia, Gestão</span>
                  </button>
                  <button
                    onClick={() => handleLoadDemo('health')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-slate-800 hover:text-teal-400 transition-colors flex flex-col mt-1"
                  >
                    <span className="font-semibold">Ciências da Saúde & Pessoas</span>
                    <span className="text-xs text-slate-400">Medicina, Cuidados, Apoio Social, Ensino</span>
                  </button>
                </div>
              </div>

              {answeredCount > 0 && (
                <button
                  onClick={() => setStep('test')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/40 text-indigo-200 font-medium text-sm border border-indigo-500/30 transition-all"
                >
                  <span>Continuar Teste Salvo ({completionPercentage}%)</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Pilares do Instrumento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-4">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">41 Interesses Básicos</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Vai além dos 6 perfis gerais do RIASEC, detalhando com precisão 41 áreas específicas de interesse no dia a dia.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">8 Dimensões SETPOINT</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Organiza os interesses em 8 grandes grupos: Saúde, Expressão Criativa, Tecnologia, Pessoas, Organização, Influência, Natureza e Atividades Práticas.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Base Científica Sólida</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              164 atividades equilibradas (4 itens por interesse), com validação publicada no <em>Journal of Applied Psychology</em> (2019).
            </p>
          </div>
        </div>

        {/* Modelo SETPOINT Preview */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              As 8 Macrodimensões do Modelo SETPOINT
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {SETPOINT_DIMENSIONS.map((dim) => (
              <div
                key={dim.code}
                className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-black text-sm text-slate-900 dark:text-slate-100">{dim.letter}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {dim.scaleIds.length} escalas
                    </span>
                  </div>
                  <div className="font-semibold text-slate-800 dark:text-slate-200">{dim.nameEn}</div>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                  {dim.namePt.split('(')[0].trim()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // PRE-TEST INSTRUCTIONS GATE (before starting test timer)
  // -------------------------------------------------------------
  if ((step === 'test' || step === 'review' || step === 'instructions') && !introAccepted) {
    return (
      <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
        <AssessmentHeader
          testTitle={cabinConfig.title}
          subtitle={cabinConfig.subtitle}
          currentStep={0}
          totalSteps={cabinConfig.totalQuestions}
          maxSeconds={cabinConfig.maxSeconds}
          timerActive={false}
          onExit={handleExitQuiz}
          accentColor={cabinConfig.accentColor}
        />
        <AssessmentIntroCard
          config={cabinConfig}
          participantName={participantName}
          onStart={() => {
            setIntroAccepted(true);
            if (step === 'instructions' || step === 'review') setStep('test');
          }}
          onCancel={handleExitQuiz}
        />
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW: QUESTIONNAIRE (1 ITEM PER SCREEN + MAPA)
  // -------------------------------------------------------------
  if (step === 'test' || step === 'review') {
    const currentItem = CABIN_ITEMS[currentItemIdx];
    const currentVal = answers[currentItem.id];
    const scaleMeta = CABIN_SCALES.find((s) => s.id === currentItem.scaleId);

    return (
      <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
        <AssessmentHeader
          testTitle={cabinConfig.title}
          subtitle={cabinConfig.subtitle}
          currentStep={answeredCount}
          totalSteps={CABIN_ITEMS.length}
          maxSeconds={cabinConfig.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={timerActive}
          onExit={() => setStatusModal('confirm_exit')}
          accentColor={cabinConfig.accentColor}
        />

        <AssessmentStatusModal
          status={statusModal}
          testTitle={cabinConfig.title}
          elapsedSeconds={lastElapsed}
          minRequiredSeconds={cabinConfig.minElapsedSeconds}
          hasSavedBlocks={false}
          onRestart={handleRestartQuiz}
          onExit={handleExitQuiz}
          onResume={() => setStatusModal(null)}
        />

        <QuestionnaireShell
          title={cabinConfig.title}
          subtitle={`QUESTÃO ${currentItemIdx + 1} DE ${CABIN_ITEMS.length} · INTERESSES BÁSICOS`}
          currentIndex={currentItemIdx + 1}
          totalItems={CABIN_ITEMS.length}
          questionStatuses={cabinQuestionStatuses}
          onJumpToQuestion={jumpToCabinQuestion}
          categoryTag={
            integratedInfo
              ? `Jornada P³ · Etapa ${integratedInfo.currentStepNumber}/${integratedInfo.totalSteps}${scaleMeta ? ` · ${scaleMeta.namePt}` : ''}`
              : scaleMeta
              ? `${scaleMeta.namePt} (Escala 1 a 5)`
              : 'Interesses Básicos (Escala 1 a 5)'
          }
          participantName={participantName}
          accentColor={cabinConfig.accentColor}
          footerNav={
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  if (currentItemIdx > 0) {
                    jumpToCabinQuestion(currentItemIdx - 1);
                  } else {
                    setIntroAccepted(false);
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs sm:text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{currentItemIdx === 0 ? 'Instruções' : 'Anterior'}</span>
              </button>

              <div className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                {typeof currentVal === 'number' ? (
                  <span className="text-teal-600 dark:text-teal-400 font-semibold">
                    Resposta registrada. Você pode alterar ou avançar.
                  </span>
                ) : (
                  <span>Selecione de 1 a 5 ou avance para pular esta questão</span>
                )}
              </div>

              {currentItemIdx < CABIN_ITEMS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => jumpToCabinQuestion(currentItemIdx + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer"
                >
                  <span>{typeof currentVal === 'number' ? 'Próxima' : 'Pular / Próxima'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleProcessResults}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  <span>Concluir e Gerar Relatório Executivo</span>
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          }
        >
          <div className="space-y-3.5 sm:space-y-5">
            {validationNotice && (
              <div className="p-2.5 sm:p-3 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{validationNotice}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  O quanto você gostaria de realizar esta atividade?
                </p>
                <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                  Atalhos: [1–5] · [← / →]
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {currentItem.textPt}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3 pt-1">
              {CABIN_LIKERT_OPTIONS.map((opt) => {
                const isSelected = currentVal === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectAnswer(currentItem.id, opt.value)}
                    className={`group flex sm:flex-col items-center sm:justify-center justify-between gap-1.5 py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-left sm:text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-500/25 scale-[1.02]'
                        : 'bg-slate-50/90 dark:bg-slate-800/60 hover:bg-teal-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-teal-400 dark:hover:border-teal-500/60'
                    }`}
                  >
                    <span className="text-lg sm:text-2xl font-black leading-none">{opt.value}</span>
                    <span className="text-xs sm:text-sm font-semibold leading-tight opacity-95">
                      {opt.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </QuestionnaireShell>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW: PROCESSING
  // -------------------------------------------------------------
  if (step === 'processing') {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full border-4 border-teal-500/20 animate-ping" />
          <div className="relative w-20 h-20 rounded-full border-4 border-teal-500 border-t-transparent animate-spin flex items-center justify-center">
            <Compass className="w-8 h-8 text-teal-500" />
          </div>
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2">
          Calculando Resultados Psicométricos
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Processando médias das 41 escalas e agregando as 8 dimensões do modelo dimensional SETPOINT (Su et al., 2019)...
        </p>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW: EXECUTIVE REPORT (DISC StandardReportShell)
  // -------------------------------------------------------------
  const sortedDimensions = [...SETPOINT_DIMENSIONS].sort(
    (a, b) => (scores.dimensions[b.code] || 0) - (scores.dimensions[a.code] || 0)
  );
  const topDim = sortedDimensions[0] || SETPOINT_DIMENSIONS[0];
  const topScale = sortedScales[0];

  const resetModalNode = confirmResetOpen ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) setConfirmResetOpen(false);
      }}
    >
      <div className="w-full max-w-md p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl space-y-4">
        <div className="w-10 h-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold">
          <RotateCcw className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Reiniciar a avaliação CABIN?
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Todas as respostas atuais das 164 atividades serão limpas. Essa ação não poderá ser desfeita.
          </p>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(false)}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmResetTest}
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-500 transition-all shadow-md shadow-rose-600/20 cursor-pointer"
          >
            Sim, reiniciar
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const sections: StandardReportSection[] = [
    {
      id: 'setpoint',
      orderLabel: '1',
      label: 'Dimensões SETPOINT',
      title: 'Dimensões Superiores SETPOINT (8)',
      subtitle: 'Mapeamento poligonal e distribuição nas 8 macrodimensões de interesses vocacionais',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#14B8A6',
      render: () => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Gráfico Radar SVG */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center shadow-sm">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4 text-center">
              Mapeamento Poligonal SETPOINT
            </h3>

            <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
              <svg viewBox="0 0 300 300" className="w-full h-full overflow-visible">
                {[0.25, 0.5, 0.75, 1.0].map((level, i) => (
                  <circle
                    key={i}
                    cx={radarPoints.center}
                    cy={radarPoints.center}
                    r={level * 100}
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray="3 3"
                    className="text-slate-200 dark:text-slate-800"
                  />
                ))}

                {radarPoints.coords.map((_, i) => {
                  const angle = ((Math.PI * 2) / SETPOINT_DIMENSIONS.length) * i - Math.PI / 2;
                  const endX = radarPoints.center + 105 * Math.cos(angle);
                  const endY = radarPoints.center + 105 * Math.sin(angle);
                  return (
                    <line
                      key={i}
                      x1={radarPoints.center}
                      y1={radarPoints.center}
                      x2={endX}
                      y2={endY}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                    />
                  );
                })}

                <polygon
                  points={radarPoints.polygonPoints}
                  fill="rgba(20, 184, 166, 0.25)"
                  stroke="#14b8a6"
                  strokeWidth="2.5"
                />

                {radarPoints.coords.map((c, i) => (
                  <circle
                    key={i}
                    cx={c.x}
                    cy={c.y}
                    r="4"
                    fill="#0f766e"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                ))}

                {radarPoints.coords.map((c, i) => {
                  const angle = ((Math.PI * 2) / SETPOINT_DIMENSIONS.length) * i - Math.PI / 2;
                  const labelR = 125;
                  const lx = radarPoints.center + labelR * Math.cos(angle);
                  const ly = radarPoints.center + labelR * Math.sin(angle);
                  return (
                    <text
                      key={i}
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="text-[11px] font-black fill-slate-800 dark:fill-slate-200"
                    >
                      {c.dim.letter}
                    </text>
                  );
                })}
              </svg>
            </div>

            <div className="text-center text-xs text-slate-500 dark:text-slate-400 mt-2">
              Escala de 1.0 (mínimo) a 5.0 (máximo). Cada vértice reflete a média das escalas da dimensão.
            </div>
          </div>

          {/* Barras Horizontais das 8 Dimensões */}
          <div className="lg:col-span-7 space-y-3">
            {SETPOINT_DIMENSIONS.map((dim) => {
              const score = scores.dimensions[dim.code] || 1;
              const badge = getScoreBadge(score);
              const percentage = ((score - 1) / 4) * 100;

              return (
                <div
                  key={dim.code}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-7 h-7 rounded-lg text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm"
                        style={{ backgroundColor: dim.colorHex }}
                      >
                        {dim.letter}
                      </span>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          {dim.namePt}
                        </h4>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {dim.scaleIds.length} interesses básicos vinculados
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-base font-black text-slate-900 dark:text-slate-100 mr-2">
                        {score.toFixed(2)}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${badge.color}`}>
                        {badge.label}
                      </span>
                    </div>
                  </div>

                  <div className="mb-2">
                    <StandardPrecisionRuler
                      value={percentage}
                      accentColor={dim.colorHex}
                      ticks={[25, 50, 75]}
                      size="sm"
                    />
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {dim.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'scales',
      orderLabel: '2',
      label: '41 Escalas',
      title: 'Ranking Completo das 41 Escalas CABIN',
      subtitle: 'Detalhamento de atividades avaliadas, ambientes típicos e aplicações reais',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#0D9488',
      render: (ctx) => {
        const list = ctx.isCompleteMode ? sortedScales : filteredScales;
        return (
          <div className="space-y-6">
            {!ctx.isCompleteMode && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Buscar por nome do interesse ou palavra-chave..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-slate-400" />
                  <select
                    value={selectedDimensionFilter}
                    onChange={(e) => setSelectedDimensionFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="ALL">Todas as 8 Dimensões SETPOINT</option>
                    {SETPOINT_DIMENSIONS.map((dim) => (
                      <option key={dim.code} value={dim.code}>
                        {dim.letter} - {dim.namePt.split('(')[0]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {list.map((scale, index) => {
                const score = scores.scales[scale.id] || 0;
                const badge = getScoreBadge(score);
                const isExpanded = ctx.isCompleteMode || expandedScaleId === scale.id;
                const dim = SETPOINT_DIMENSIONS.find((d) => d.code === scale.dimension);

                return (
                  <div
                    key={scale.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-all"
                  >
                    <div
                      onClick={() => !ctx.isCompleteMode && setExpandedScaleId(isExpanded ? null : scale.id)}
                      className={`p-4 sm:p-5 flex items-center justify-between gap-4 ${
                        ctx.isCompleteMode ? '' : 'cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono font-bold text-sm flex items-center justify-center shrink-0">
                          {index + 1}º
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-slate-100">
                              {scale.namePt}
                            </h4>
                            <span className="text-xs text-slate-400 font-normal hidden sm:inline">
                              ({scale.nameEn})
                            </span>
                            {dim && (
                              <span
                                className="px-2 py-0.5 rounded text-[10px] font-bold text-white shrink-0"
                                style={{ backgroundColor: dim.colorHex }}
                              >
                                {dim.letter} • {dim.nameEn}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                            {scale.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="font-mono text-lg font-black text-slate-900 dark:text-slate-100">
                            {score.toFixed(2)}
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${badge.color}`}>
                            {badge.label}
                          </span>
                        </div>

                        {!ctx.isCompleteMode && (
                          <button type="button" className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 text-xs sm:text-sm space-y-4">
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                            Definição do Interesse:
                          </div>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                            {scale.description}
                          </p>
                        </div>

                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200 mb-2">
                            As 4 Atividades Avaliadas no Instrumento:
                          </div>
                          <div className="space-y-1.5">
                            {scale.itemIds.map((itemId) => {
                              const itemObj = CABIN_ITEMS.find((it) => it.id === itemId);
                              const val = activeAnswers[itemId];
                              return (
                                <div
                                  key={itemId}
                                  className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60"
                                >
                                  <span className="text-slate-700 dark:text-slate-300 text-xs">
                                    {itemObj?.textPt}
                                  </span>
                                  <span className="font-mono font-bold text-xs px-2 py-1 rounded bg-teal-500/10 text-teal-600 dark:text-teal-400 shrink-0 ml-2">
                                    Nota: {typeof val === 'number' ? val : 'N/A'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                            <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                              Ambientes de Trabalho Típicos:
                            </div>
                            <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 text-xs space-y-0.5">
                              {scale.environments.map((env, i) => (
                                <li key={i}>{env}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                            <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                              Aplicações e Contextos Reais:
                            </div>
                            <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 text-xs space-y-0.5">
                              {scale.sampleActivities.map((act, i) => (
                                <li key={i}>{act}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      },
    },
    {
      id: 'clusters',
      orderLabel: '3',
      label: 'Sinergias',
      title: 'Predominância, Clusters & Sinergias Vocacionais',
      subtitle: 'Segmentação de interesses elevados, intermediários e combinações de alto potencial',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: (ctx) => (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-emerald-500/5 border border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Interesses Mais Elevados (Principais)</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
                Pontuações acima de 3.75. Representam suas maiores fontes de energia e satisfação intrínseca.
              </p>

              <div className="space-y-2">
                {scores.highestInterestIds.length === 0 ? (
                  <div className="text-xs text-slate-400 italic">Nenhum interesse atingiu a faixa muito elevada.</div>
                ) : (
                  scores.highestInterestIds.map((id) => {
                    const sc = CABIN_SCALES.find((s) => s.id === id);
                    const score = scores.scales[id] || 0;
                    return (
                      <div
                        key={id}
                        className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-emerald-500/20 flex items-center justify-between"
                      >
                        <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{sc?.namePt}</span>
                        <span className="font-mono text-xs font-black text-emerald-600 dark:text-emerald-400">
                          {score.toFixed(2)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-blue-500/5 border border-blue-500/20">
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold text-sm mb-2">
                <Sliders className="w-4 h-4" />
                <span>Interesses Intermediários</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
                Pontuações entre 2.25 e 3.75. Representam competências de apoio e versatilidade.
              </p>

              <div className={`space-y-2 ${ctx.isCompleteMode ? '' : 'max-h-80 overflow-y-auto pr-1'}`}>
                {(ctx.isCompleteMode ? scores.intermediateInterestIds : scores.intermediateInterestIds.slice(0, 8)).map(
                  (id) => {
                    const sc = CABIN_SCALES.find((s) => s.id === id);
                    const score = scores.scales[id] || 0;
                    return (
                      <div
                        key={id}
                        className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-blue-500/20 flex items-center justify-between"
                      >
                        <span className="text-xs text-slate-800 dark:text-slate-200">{sc?.namePt}</span>
                        <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                          {score.toFixed(2)}
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-500/5 border border-slate-500/20">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 font-bold text-sm mb-2">
                <Info className="w-4 h-4" />
                <span>Menor Presença Vocacional</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
                Pontuações abaixo de 2.25. Áreas que tendem a gerar desânimo rápido ou falta de motivação na rotina.
              </p>

              <div className="space-y-2">
                {scores.lowestInterestIds.length === 0 ? (
                  <div className="text-xs text-slate-400 italic">Perfil com ampla distribuição de afinidades.</div>
                ) : (
                  scores.lowestInterestIds.map((id) => {
                    const sc = CABIN_SCALES.find((s) => s.id === id);
                    const score = scores.scales[id] || 0;
                    return (
                      <div
                        key={id}
                        className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-500/20 flex items-center justify-between"
                      >
                        <span className="text-xs text-slate-700 dark:text-slate-300">{sc?.namePt}</span>
                        <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {score.toFixed(2)}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
              Sinergias e Combinações de Alto Potencial
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
              A verdadeira riqueza do CABIN surge no cruzamento entre interesses de diferentes macrodimensões:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-sm text-indigo-600 dark:text-indigo-400 mb-1">
                  Ponte Tecnologia e Negócios (Inovação Digital)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Quando interesses de tecnologia e engenharia se juntam à iniciativa de negócios e gestão, surge um perfil forte para liderar produtos digitais e projetos de modernização.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-sm text-teal-600 dark:text-teal-400 mb-1">
                  Ponte Saúde e Educação (Cuidado Humano)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  A união de ciências médicas e cuidados com ensino e apoio social prepara bem para formação em saúde, liderança comunitária e programas de prevenção.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-sm text-purple-600 dark:text-purple-400 mb-1">
                  Ponte Criação e Oratória (Comunicação e Mídia)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  A ligação entre escrita, vídeo e comunicação em público abre caminhos para atuar como porta-voz, jornalista ou na direção criativa de projetos.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="font-bold text-sm text-amber-600 dark:text-amber-400 mb-1">
                  Ponte Organização e Direito (Governança e Regras)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Finanças e contabilidade combinadas com direito e política formam uma base sólida para órgãos reguladores, operações empresariais e controle financeiro.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'applied',
      orderLabel: '4',
      label: 'Aplicações',
      title: 'Aplicações Práticas de Carreira & Referência Científica',
      subtitle: 'Recomendações estratégicas e fundamentação psicométrica (Su et al., 2019)',
      icon: <Lightbulb className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">
              Recomendações Práticas para seu Desenvolvimento de Carreira
            </h3>

            <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
              <div className="p-4 rounded-2xl bg-teal-500/5 border border-teal-500/20">
                <h4 className="font-bold text-teal-700 dark:text-teal-300 mb-1 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  1. Otimize seus Projetos Diários para suas Escalas de Pico
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed">
                  As atividades com notas acima de 4.0 são propulsoras de alto engajamento. Busque projetos que demandem especificamente as competências de suas principais escalas.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                <h4 className="font-bold text-amber-700 dark:text-amber-300 mb-1 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  2. Estabeleça Blindagem contra Atividades de Baixo Interesse
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed">
                  Escalas com notas inferiores a 2.0 não devem se tornar sua responsabilidade central. Priorize delegação, automação ou parcerias complementares.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/20">
                <h4 className="font-bold text-indigo-700 dark:text-indigo-300 mb-1 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  3. Cruzamento com Âncoras de Carreira (Assessment COMET)
                </h4>
                <p className="text-xs sm:text-sm leading-relaxed">
                  Enquanto o CABIN revela <strong>o que você tem paixão por fazer</strong> no dia a dia, o instrumento Âncoras de Carreira revela <strong>o que você valoriza no contrato de trabalho</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs sm:text-sm shadow-sm">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-3">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                    Referência Bibliográfica & Origem Científica:
                  </h4>
                  <p className="font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                    Su, R., Tay, L., Liao, H.-Y., Zhang, Q., & Rounds, J. (2019). Toward a dimensional model of vocational interests.
                    <em> Journal of Applied Psychology</em>, 104(5), 690–714. https://doi.org/10.1037/apl0000373
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs leading-relaxed">
                  <strong>Aviso Obrigatório de Propriedade Intelectual:</strong> O instrumento CABIN (Comprehensive Assessment of Basic Interests) foi formulado para avanço acadêmico e pesquisa empírica pelos autores originais.
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="cabin"
      testName="CABIN Interesses Básicos"
      instrumentLabel="CABIN • Modelo SETPOINT (Su et al., 2019)"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={participantName || 'Participante COMET'}
      accentHex="#14B8A6"
      onRetake={!reportOnly ? handleResetTest : onRetake}
      onClose={onBackToMain}
      sections={sections}
      extraModals={resetModalNode}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#14B8A6"
          participantName={participantName || 'Participante COMET'}
          badgeText="ÁREA MENTALIDADE • P³ CABIN INTERESSES BÁSICOS"
          profileCode={`SETPOINT ${topDim.letter}`}
          profileTitle={topDim.namePt}
          profileLetters={sortedDimensions.slice(0, 3).map((d) => ({
            letter: d.letter,
            colorHex: d.colorHex,
          }))}
          scoreBadges={[
            { label: 'Média Geral', value: `${scores.overallMean.toFixed(2)}/5`, colorHex: '#0D9488' },
            { label: 'Diferenciação', value: scores.differentiationIndex.toFixed(2), colorHex: '#6366F1' },
            { label: 'Escalas Pico', value: `${scores.highestInterestIds.length}`, colorHex: '#10B981' },
            { label: 'Completude', value: `${completionPercentage}%`, colorHex: '#4F46E5' },
          ]}
          leftExtra={
            <div className="space-y-3 pt-1">
              {heroExtra}
              {onViewReports && !reportOnly && (
                <button
                  type="button"
                  onClick={() => onViewReports('integrated')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-xs cursor-pointer print:hidden"
                >
                  <span>Ver Dossiê Integrado P³</span>
                </button>
              )}
            </div>
          }
          rightVisual={
            <div className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/15 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                4 Principais Dimensões SETPOINT
              </div>
              <div className="space-y-2">
                {sortedDimensions.slice(0, 4).map((d) => {
                  const sc = scores.dimensions[d.code] || 1;
                  const pct = ((sc - 1) / 4) * 100;
                  return (
                    <div key={d.code} className="space-y-1 text-xs">
                      <div className="flex justify-between gap-2 font-bold text-slate-800 dark:text-slate-100">
                        <span>
                          [{d.letter}] {d.namePt.split('(')[0]}
                        </span>
                        <span className="font-mono tabular-nums shrink-0">{sc.toFixed(2)}/5</span>
                      </div>
                      <StandardPrecisionRuler
                        value={pct}
                        accentColor={d.colorHex}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          }
          summarySubtitle="PERFIL DE INTERESSES BÁSICOS (41 ESCALAS)"
          summaryQuote={topScale ? `Maior Interesse: ${topScale.namePt} (${(scores.scales[topScale.id] || 0).toFixed(2)}/5)` : undefined}
          summaryText={(() => {
            const topDimScore = (scores.dimensions[topDim.code] || 1).toFixed(2);
            const secondDim = sortedDimensions[1];
            const setpointEveryday: Record<string, string> = {
              Social: 'ensinar, orientar, cuidar ou colaborar diretamente com pessoas',
              Empreendedor: 'liderar iniciativas, negociar oportunidades e assumir metas de negócio',
              Tradicional: 'organizar processos, seguir padrões claros e manter controle confiável',
              Pratico: 'construir, operar ferramentas ou produzir resultados concretos visíveis',
              Investigativo: 'pesquisar causas, analisar dados e resolver problemas complexos',
              Artistico: 'criar formatos originais, trabalhar estética e expressar ideias próprias',
              Natureza: 'atuar em contato com campo, ambiente natural, biologia ou sustentabilidade',
              Tecnologia: 'explorar sistemas digitais, ferramentas técnicas e soluções tecnológicas',
            };
            const dimClean = topDim.namePt.split('(')[0].trim();
            const matchedKey = Object.keys(setpointEveryday).find((k) => dimClean.toLowerCase().includes(k.toLowerCase().slice(0, 5))) || 'Investigativo';
            return `No inventário CABIN, seu maior interesse está na dimensão ${dimClean} (${topDimScore}/5)${secondDim ? ` e em ${secondDim.namePt.split('(')[0].trim()} (${(scores.dimensions[secondDim.code] || 1).toFixed(2)}/5)` : ''}${topScale ? `, liderado pela escala ${topScale.namePt} (${(scores.scales[topScale.id] || 0).toFixed(2)}/5)` : ''}. Na rotina, você sente mais entusiasmo quando pode ${setpointEveryday[matchedKey]}.`;
          })()}
          summaryBody={
            integratedInfo?.onProceedNext ? (
              <div className="mt-2 p-4 rounded-xl bg-gradient-to-r from-teal-500/15 via-indigo-500/15 to-teal-500/15 border border-teal-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  <span className="px-2 py-0.5 rounded-full bg-teal-500 text-slate-950 font-black text-[10px] uppercase mr-2">
                    Etapa {integratedInfo.currentStepNumber}/{integratedInfo.totalSteps} Concluída
                  </span>
                  Avance agora para a próxima etapa da jornada:{' '}
                  <strong>{integratedInfo.nextModuleName}</strong>.
                </div>
                <button
                  type="button"
                  onClick={integratedInfo.onProceedNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs cursor-pointer shrink-0"
                >
                  <span>Avançar para {integratedInfo.nextModuleName}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : undefined
          }
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
export default CabinApp;
