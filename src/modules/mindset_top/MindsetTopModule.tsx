import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Users,
  Target,
  AlertTriangle,
  Compass,
  Brain,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  BookOpen,
  Zap,
  TrendingUp,
  Award,
} from 'lucide-react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { INTEGRATED_QUESTIONS } from './data/questionnaires';
import {
  calculateAssessmentResults,
  AssessmentResult,
  DimensionScore,
  CANONICAL_10_DIMENSIONS,
} from './utils/scoring';
import {
  MINDSET_DIMENSION_INTERPRETATIONS,
  getMindsetDimensionTier,
  MINDSET_PLANT_STAGES,
  MINDSET_NORMATIVE_BANDS,
} from './data/dimensionInterpretations';
import {
  AssessmentBlockStatus,
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  QuestionnaireShell,
  buildQuestionStatuses,
  getAssessmentConfig,
  markVisitedRange,
  useAssessmentTimer,
} from '../../components/assessment';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../components/report-standard';

export interface MindsetTopModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'landing' | 'assessment' | 'report';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

function resolveMindsetResult(raw: any): AssessmentResult | null {
  if (!raw || typeof raw !== 'object') return null;

  const candidate = raw.mindsetTopResult || raw.result || (raw.dimensions ? raw : null);

  if (candidate && Array.isArray(candidate.dimensions) && candidate.dimensions.length > 0) {
    const baseFallback = calculateAssessmentResults({});
    const hydratedDimensions: DimensionScore[] = CANONICAL_10_DIMENSIONS.map((canon) => {
      const found = candidate.dimensions.find(
        (d: any) => d.dimensionKey === canon.key || d.shortName === canon.shortName
      );
      if (found) {
        const avg =
          typeof found.average === 'number' && Number.isFinite(found.average)
            ? found.average
            : typeof found.percentage === 'number'
            ? Number((1 + (found.percentage / 100) * 4).toFixed(2))
            : 3.5;
        const pct =
          typeof found.percentage === 'number' && Number.isFinite(found.percentage)
            ? Math.max(0, Math.min(100, Math.round(found.percentage)))
            : Math.round(((avg - 1) / 4) * 100);
        return {
          dimensionKey: canon.key,
          dimensionName: found.dimensionName || canon.name,
          shortName: found.shortName || canon.shortName,
          average: avg,
          percentage: pct,
          questionCount: found.questionCount || 4,
        };
      }
      const fb = baseFallback.dimensions.find((d) => d.dimensionKey === canon.key)!;
      return fb;
    });

    const overallAverage =
      typeof candidate.overallAverage === 'number' && Number.isFinite(candidate.overallAverage)
        ? candidate.overallAverage
        : Number(
            (
              hydratedDimensions.reduce((acc, d) => acc + d.average, 0) /
              Math.max(1, hydratedDimensions.length)
            ).toFixed(2)
          );
    const growthIndex =
      typeof candidate.growthIndex === 'number' && Number.isFinite(candidate.growthIndex)
        ? candidate.growthIndex
        : Math.round(((overallAverage - 1) / 4) * 100);
    const sorted = [...hydratedDimensions].sort((a, b) => b.average - a.average);

    return {
      overallAverage,
      growthIndex,
      plantStage:
        typeof candidate.plantStage === 'number'
          ? candidate.plantStage
          : Math.min(5, Math.max(1, Math.ceil(overallAverage))),
      classification: candidate.classification || baseFallback.classification,
      classificationSubtitle:
        candidate.classificationSubtitle || baseFallback.classificationSubtitle,
      dimensions: hydratedDimensions,
      strongestDimension: candidate.strongestDimension || sorted[0],
      developmentArea: candidate.developmentArea || sorted[sorted.length - 1],
      actionPlan:
        Array.isArray(candidate.actionPlan) && candidate.actionPlan.length > 0
          ? candidate.actionPlan
          : baseFallback.actionPlan,
      reflectionQuestion: candidate.reflectionQuestion || baseFallback.reflectionQuestion,
      leaderGuide: {
        ...baseFallback.leaderGuide,
        ...(candidate.leaderGuide || {}),
      },
      selfKnowledge: {
        ...baseFallback.selfKnowledge,
        ...(candidate.selfKnowledge || {}),
        fixedMindsetTriggers:
          Array.isArray(candidate.selfKnowledge?.fixedMindsetTriggers) &&
          candidate.selfKnowledge.fixedMindsetTriggers.length > 0
            ? candidate.selfKnowledge.fixedMindsetTriggers
            : baseFallback.selfKnowledge.fixedMindsetTriggers,
        cognitiveReframing:
          Array.isArray(candidate.selfKnowledge?.cognitiveReframing) &&
          candidate.selfKnowledge.cognitiveReframing.length > 0
            ? candidate.selfKnowledge.cognitiveReframing
            : baseFallback.selfKnowledge.cognitiveReframing,
        weeklyMicroHabits:
          Array.isArray(candidate.selfKnowledge?.weeklyMicroHabits) &&
          candidate.selfKnowledge.weeklyMicroHabits.length > 0
            ? candidate.selfKnowledge.weeklyMicroHabits
            : baseFallback.selfKnowledge.weeklyMicroHabits,
      },
    };
  }

  if (raw.answers && typeof raw.answers === 'object' && Object.keys(raw.answers).length > 0) {
    return calculateAssessmentResults(raw.answers);
  }

  // Legacy CompletedTestRecord fallback (only DISC/legacy percentage scores without mindsetTopResult)
  if (raw.scores && typeof raw.scores === 'object') {
    const pctValues = [raw.scores.D, raw.scores.I, raw.scores.S, raw.scores.C].filter(
      (v) => typeof v === 'number' && Number.isFinite(v)
    ) as number[];
    if (pctValues.length > 0) {
      const avgPct = pctValues.reduce((a, b) => a + b, 0) / pctValues.length;
      const baseGrowthScore = Math.max(1, Math.min(5, Math.round(1 + (avgPct / 100) * 4)));
      const synthesizedAnswers: Record<string, number> = {};
      INTEGRATED_QUESTIONS.forEach((q, idx) => {
        const delta = idx % 3 === 0 ? 0 : idx % 3 === 1 ? 1 : -1;
        synthesizedAnswers[q.id] = Math.max(1, Math.min(5, baseGrowthScore + delta));
      });
      return calculateAssessmentResults(synthesizedAnswers);
    }
  }

  return null;
}

export const MindsetTopModule: React.FC<MindsetTopModuleProps> = ({
  currentUser,
  initialViewMode = 'assessment',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const config = getAssessmentConfig('mindset_top');
  const participantName = currentUser?.name || 'Participante';

  const resolvedResult = resolveMindsetResult(initialResult);

  const initialStep: 'assessment' | 'report' = resolvedResult
    ? 'report'
    : initialViewMode === 'report'
    ? 'report'
    : 'assessment';

  const [view, setView] = useState<'assessment' | 'report'>(initialStep);
  const [introAccepted, setIntroAccepted] = useState<boolean>(initialStep === 'report');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(resolvedResult);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });

  useEffect(() => {
    const next = resolveMindsetResult(initialResult);
    if (next) {
      setResult(next);
      setView('report');
      setIntroAccepted(true);
    } else if (initialViewMode === 'report') {
      setResult(null);
      setView('report');
      setIntroAccepted(true);
    }
  }, [initialResult, initialViewMode]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  const navigateToIndex = (nextIdx: number) => {
    clearAdvanceTimer();
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentQuestionIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentQuestionIndex(nextIdx);
  };

  const handleExpire = useCallback(() => {
    clearAdvanceTimer();
    setAnswers({});
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setValidationNotice(null);
    setStatusModal('expired');
  }, []);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: view === 'assessment' && introAccepted && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    clearAdvanceTimer();
    setAnswers({});
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setValidationNotice(null);
    setView('assessment');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleRequestExit = () => {
    if (view !== 'assessment' || !introAccepted || Object.keys(answers).length === 0) {
      if (onClose) onClose();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleSelectAnswer = (questionId: string, score: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: score }));
    setValidationNotice(null);
    clearAdvanceTimer();
    if (currentQuestionIndex < INTEGRATED_QUESTIONS.length - 1) {
      const target = currentQuestionIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < INTEGRATED_QUESTIONS.length - 1) {
      navigateToIndex(currentQuestionIndex + 1);
      return;
    }

    const firstMissingIdx = INTEGRATED_QUESTIONS.findIndex((q) => answers[q.id] === undefined);
    if (firstMissingIdx !== -1) {
      const missingCount = INTEGRATED_QUESTIONS.filter((q) => answers[q.id] === undefined).length;
      setValidationNotice(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissingIdx + 1}.`
      );
      navigateToIndex(firstMissingIdx);
      return;
    }

    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const calculated = calculateAssessmentResults(answers);
    setResult(calculated);
    setView('report');
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }

    const rec: CompletedTestRecord = {
      id: `rec_mindsettop_${Date.now()}`,
      testType: 'mindset_top',
      testTitle: 'Mindset de Crescimento — Mentalidade de Desenvolvimento',
      participantId: currentUser?.id,
      participantName,
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(
          calculated.dimensions.find((d) => d.dimensionKey === 'resposta_desafios')?.percentage || 75
        ),
        I: Math.round(
          calculated.dimensions.find((d) => d.dimensionKey === 'abertura_mudanca')?.percentage || 75
        ),
        S: Math.round(
          calculated.dimensions.find((d) => d.dimensionKey === 'potencial_alunos')?.percentage || 75
        ),
        C: Math.round(calculated.growthIndex || 75),
      },
      primaryStyle: 'D',
      blendKey: calculated.classification,
      mindsetTopResult: calculated,
    };

    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      navigateToIndex(currentQuestionIndex - 1);
    }
  };

  useEffect(() => {
    if (view !== 'assessment' || !introAccepted || statusModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const current = INTEGRATED_QUESTIONS[currentQuestionIndex];
      if (!current) return;

      const upper = e.key.toUpperCase();
      const letterIdx = ['A', 'B', 'C', 'D', 'E'].indexOf(upper);
      if (letterIdx !== -1 && current.options[letterIdx]) {
        e.preventDefault();
        handleSelectAnswer(current.id, current.options[letterIdx].growthScore);
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, introAccepted, statusModal, currentQuestionIndex, answers]);

  const renderRadarChart = (dimensions: DimensionScore[], darkMode: boolean) => {
    const width = 480;
    const height = 370;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = 96;
    const total = 10;

    const orderedDims = CANONICAL_10_DIMENSIONS.map((c) => {
      const found = dimensions.find((d) => d.dimensionKey === c.key);
      return (
        found || {
          dimensionKey: c.key,
          dimensionName: c.name,
          shortName: c.shortName,
          average: 4.0,
          percentage: 75,
          questionCount: 4,
        }
      );
    });

    const scorePoints = orderedDims.map((dim, i) => {
      const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
      const ratio = Math.max(0.2, dim.average / 5);
      const r = maxRadius * ratio;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      return { x, y, dim };
    });

    const polygonPointsString = scorePoints.map((p) => `${p.x},${p.y}`).join(' ');

    const splitLabel = (name: string): string[] => {
      const parts = name.split(' ');
      if (parts.length <= 1) return [name];
      return [parts[0], parts.slice(1).join(' ')];
    };

    return (
      <div className="flex flex-col items-center justify-center w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[440px] h-auto select-none"
          role="img"
          aria-label="Radar das 10 Dimensões Canônicas de Mindset de Crescimento"
        >
          {[0.2, 0.4, 0.6, 0.8, 1.0].map((level, idx) => {
            const levelPoints = Array.from({ length: total })
              .map((_, i) => {
                const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
                const r = maxRadius * level;
                const x = centerX + r * Math.cos(angle);
                const y = centerY + r * Math.sin(angle);
                return `${x},${y}`;
              })
              .join(' ');

            return (
              <polygon
                key={idx}
                points={levelPoints}
                fill="none"
                stroke={darkMode ? '#1e3a2f' : '#cbd5e1'}
                strokeWidth="1.1"
              />
            );
          })}

          {Array.from({ length: total }).map((_, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const x = centerX + maxRadius * Math.cos(angle);
            const y = centerY + maxRadius * Math.sin(angle);
            return (
              <line
                key={i}
                x1={centerX}
                y1={centerY}
                x2={x}
                y2={y}
                stroke={darkMode ? '#1e3a2f' : '#cbd5e1'}
                strokeWidth="1"
              />
            );
          })}

          <polygon
            points={polygonPointsString}
            fill={darkMode ? 'rgba(16, 185, 129, 0.25)' : 'rgba(16, 185, 129, 0.2)'}
            stroke={darkMode ? '#10b981' : '#059669'}
            strokeWidth="2.4"
          />

          {scorePoints.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="3.8"
              fill={darkMode ? '#34d399' : '#059669'}
              stroke={darkMode ? '#0f172a' : '#ffffff'}
              strokeWidth="1.5"
            />
          ))}

          {orderedDims.map((dim, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const labelDistance = maxRadius + 18;
            const x = centerX + labelDistance * Math.cos(angle);
            const y = centerY + labelDistance * Math.sin(angle);

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (Math.cos(angle) > 0.22) textAnchor = 'start';
            else if (Math.cos(angle) < -0.22) textAnchor = 'end';

            const sinVal = Math.sin(angle);
            const lines = splitLabel(dim.shortName);
            const baseOffsetY = sinVal < -0.7 ? -10 : sinVal > 0.7 ? 6 : -4;

            return (
              <text
                key={i}
                x={x}
                y={y + baseOffsetY}
                fill={darkMode ? '#86efac' : '#065f46'}
                fontSize="10"
                fontWeight="700"
                textAnchor={textAnchor}
              >
                {lines.length === 1 ? (
                  <tspan x={x} dy="0">
                    {lines[0]} ({dim.average.toFixed(1)})
                  </tspan>
                ) : (
                  <>
                    <tspan x={x} dy="0">
                      {lines[0]}
                    </tspan>
                    <tspan x={x} dy="11.5">
                      {lines[1]} ({dim.average.toFixed(1)})
                    </tspan>
                  </>
                )}
              </text>
            );
          })}
        </svg>
      </div>
    );
  };

  const currentQ = INTEGRATED_QUESTIONS[currentQuestionIndex];
  const answeredCount = Object.keys(answers).length;
  const isCurrentAnswered = currentQ ? answers[currentQ.id] !== undefined : false;

  const questionStatuses = buildQuestionStatuses(
    INTEGRATED_QUESTIONS.length,
    currentQuestionIndex,
    visitedIndices,
    (idx) => {
      const q = INTEGRATED_QUESTIONS[idx];
      return q ? answers[q.id] !== undefined : false;
    }
  );

  return (
    <div className="min-h-dvh transition-colors duration-200 flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {(view !== 'report' || !result) && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={introAccepted ? answeredCount : 0}
          totalSteps={INTEGRATED_QUESTIONS.length}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={view === 'assessment' && introAccepted && !statusModal}
          onExit={handleRequestExit}
          isReportMode={view === 'report'}
          accentColor={config.accentColor}
          showSubBanner={view === 'assessment' && introAccepted}
        />
      )}

      <main className="flex-1 min-h-0 flex flex-col">
        {view === 'assessment' && !introAccepted && (
          <AssessmentIntroCard
            config={config}
            participantName={participantName}
            onStart={() => {
              resetTimer(config.maxSeconds);
              setVisitedIndices(new Set([0]));
              setValidationNotice(null);
              setIntroAccepted(true);
            }}
            onCancel={() => onClose && onClose()}
          />
        )}

        {view === 'assessment' && introAccepted && currentQ && (
          <QuestionnaireShell
            title={config.title}
            subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
            currentIndex={currentQuestionIndex + 1}
            totalItems={INTEGRATED_QUESTIONS.length}
            categoryTag={`Dimensão: ${currentQ.dimension}`}
            participantName={participantName}
            accentColor={config.accentColor}
            questionStatuses={questionStatuses}
            onJumpToQuestion={navigateToIndex}
            footerNav={
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentQuestionIndex === 0}
                  className="px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 sm:px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <span>
                    {currentQuestionIndex === INTEGRATED_QUESTIONS.length - 1
                      ? 'Finalizar e Ver Relatório'
                      : isCurrentAnswered
                      ? 'Próxima Pergunta'
                      : 'Pular / Próxima'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            }
          >
            <div className="space-y-3 sm:space-y-4">
              {validationNotice && (
                <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>{validationNotice}</span>
                </div>
              )}

              <div className="hidden sm:flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                <span>Escolha a alternativa que mais combina com você</span>
                <span>Atalhos: [A–E] · [← / →]</span>
              </div>

              <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                {currentQ.text}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {currentQ.options.map((opt, idx) => {
                  const isSelected = answers[currentQ.id] === opt.growthScore;
                  const letter = ['A', 'B', 'C', 'D', 'E'][idx] || String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectAnswer(currentQ.id, opt.growthScore)}
                      className={`w-full text-left p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-2.5 text-xs sm:text-sm font-semibold ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 text-emerald-950 dark:text-emerald-100 shadow-sm'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="leading-snug">{opt.label}</span>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </QuestionnaireShell>
        )}

        {view === 'report' && result && (() => {
          const currentStageInfo =
            MINDSET_PLANT_STAGES[result.plantStage] || MINDSET_PLANT_STAGES[3];
          const currentBand =
            MINDSET_NORMATIVE_BANDS.find(
              (band) => result.overallAverage >= band.minAvg && result.overallAverage < band.maxAvg
            ) || MINDSET_NORMATIVE_BANDS[1];
          const strongestTier = getMindsetDimensionTier(result.strongestDimension.average);
          const devTier = getMindsetDimensionTier(result.developmentArea.average);
          const strongestInterp =
            MINDSET_DIMENSION_INTERPRETATIONS[result.strongestDimension.dimensionKey];
          const devInterp =
            MINDSET_DIMENSION_INTERPRETATIONS[result.developmentArea.dimensionKey];

          const mindsetSections: StandardReportSection[] = [
            {
              id: 'radar',
              orderLabel: '1',
              label: 'Radar & 10 Dimensões',
              title: 'Radar Decagonal & Leitura das 10 Dimensões',
              subtitle:
                'Mapeamento psicométrico completo das 10 dimensões de mentalidade de crescimento (Carol Dweck & COMET)',
              icon: <Compass className="w-4 h-4" />,
              accentColor: '#10B981',
              render: (ctx) => (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                    {/* Radar + Estágio de Maturidade */}
                    <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between gap-5">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-3 text-center">
                          Radar das 10 Dimensões Canônicas
                        </h3>
                        {renderRadarChart(result.dimensions, ctx.isDark)}
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span>{currentStageInfo.title}</span>
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                            {result.plantStage} / 5
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-1.5">
                          {[1, 2, 3, 4, 5].map((lvl) => (
                            <div
                              key={lvl}
                              className={`h-2 rounded-full transition-colors ${
                                lvl <= result.plantStage
                                  ? 'bg-emerald-500 dark:bg-emerald-400'
                                  : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {currentStageInfo.description}
                        </p>
                      </div>
                    </div>

                    {/* Força Dominante, Alavanca Prioritária & Faixas */}
                    <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Força Dominante */}
                        <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-white dark:bg-slate-900 shadow-xs space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                              <Award className="w-3.5 h-3.5" />
                              <span>Maior Força</span>
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${strongestTier.badgeClass}`}
                            >
                              {strongestTier.label}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {result.strongestDimension.dimensionName}
                            </h4>
                            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums mt-1">
                              {result.strongestDimension.percentage}%{' '}
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                ({result.strongestDimension.average.toFixed(2)} / 5,0)
                              </span>
                            </p>
                          </div>
                          <StandardPrecisionRuler
                            value={result.strongestDimension.percentage}
                            accentColor="#10B981"
                            ticks={[25, 50, 75]}
                            size="sm"
                          />
                          {strongestInterp && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {strongestTier.tierKey === 'high'
                                ? strongestInterp.highMeaning
                                : strongestTier.tierKey === 'mid'
                                ? strongestInterp.midMeaning
                                : strongestInterp.lowMeaning}
                            </p>
                          )}
                        </div>

                        {/* Alavanca Prioritária */}
                        <div className="p-5 rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-white dark:bg-slate-900 shadow-xs space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                              <Target className="w-3.5 h-3.5" />
                              <span>Foco Prioritário</span>
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${devTier.badgeClass}`}
                            >
                              {devTier.label}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                              {result.developmentArea.dimensionName}
                            </h4>
                            <p className="text-xl font-black text-amber-600 dark:text-amber-400 font-mono tabular-nums mt-1">
                              {result.developmentArea.percentage}%{' '}
                              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                ({result.developmentArea.average.toFixed(2)} / 5,0)
                              </span>
                            </p>
                          </div>
                          <StandardPrecisionRuler
                            value={result.developmentArea.percentage}
                            accentColor={devTier.accentHex}
                            ticks={[25, 50, 75]}
                            size="sm"
                          />
                          {devInterp && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {devTier.tierKey === 'high'
                                ? devInterp.highMeaning
                                : devTier.tierKey === 'mid'
                                ? devInterp.midMeaning
                                : devInterp.lowMeaning}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Explicação Meu Perfil (Dweck & COMET) */}
                      <div className="p-5 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-xs space-y-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Meu Perfil · {result.classification}</span>
                          </span>
                          <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                            Índice de Crescimento: {result.growthIndex}%
                          </span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                          {currentBand.reading} Na leitura de <strong>Carol Dweck</strong>, a sua média global de{' '}
                          <strong className="font-mono tabular-nums">{result.overallAverage.toFixed(2)} / 5,00</strong>{' '}
                          mostra que você já sustenta abertura real em <strong>{result.strongestDimension.dimensionName}</strong> e pode usar essa mesma confiança para fortalecer <strong>{result.developmentArea.dimensionName}</strong> por meio da prática intencional e do poder do <em>"ainda"</em>.
                        </p>
                      </div>

                      {/* Quadro de Enquadramento Geral */}
                      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                            Posicionamento nas Faixas Oficiais COMET
                          </h4>
                          <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                            Média Global: {result.overallAverage.toFixed(2)} / 5,00
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {MINDSET_NORMATIVE_BANDS.map((band) => {
                            const isCurrentBand =
                              result.overallAverage >= band.minAvg &&
                              result.overallAverage < band.maxAvg;
                            return (
                              <div
                                key={band.id}
                                className={`p-3 rounded-xl border text-xs transition-colors ${
                                  isCurrentBand
                                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600'
                                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-75'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {band.rangeLabel}
                                  </span>
                                  {isCurrentBand && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-emerald-600 text-white">
                                      Seu Perfil
                                    </span>
                                  )}
                                </div>
                                <p className="font-semibold text-slate-700 dark:text-slate-200">
                                  {band.classification}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Leitura Detalhada das 10 Dimensões */}
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                          Leitura Interpretativa por Dimensão (10 Eixos)
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          O que cada dimensão avalia, leitura do seu nível atual e prática recomendada
                        </p>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        40 itens · 4 questões por dimensão
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {result.dimensions.map((dim) => {
                        const tier = getMindsetDimensionTier(dim.average);
                        const interp = MINDSET_DIMENSION_INTERPRETATIONS[dim.dimensionKey];
                        const tierText = interp
                          ? tier.tierKey === 'high'
                            ? interp.highMeaning
                            : tier.tierKey === 'mid'
                            ? interp.midMeaning
                            : interp.lowMeaning
                          : '';

                        return (
                          <div
                            key={dim.dimensionKey}
                            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                                  {dim.dimensionName}
                                </h4>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                  {dim.shortName} · {dim.questionCount} itens avaliados
                                </span>
                              </div>
                              <div className="text-right shrink-0 space-y-1">
                                <div className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                                  {dim.percentage}%{' '}
                                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    ({dim.average.toFixed(2)})
                                  </span>
                                </div>
                                <span
                                  className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold border ${tier.badgeClass}`}
                                >
                                  {tier.label}
                                </span>
                              </div>
                            </div>

                            <StandardPrecisionRuler
                              value={dim.percentage}
                              accentColor={tier.accentHex}
                              ticks={[25, 50, 75]}
                              size="sm"
                            />

                            {interp && (
                              <div className="space-y-2 pt-1 text-xs">
                                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                                  <strong className="text-slate-700 dark:text-slate-200">
                                    O que mede:
                                  </strong>{' '}
                                  {interp.concept}
                                </p>
                                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                                  <strong className="text-slate-900 dark:text-white">
                                    Leitura da sua faixa:
                                  </strong>{' '}
                                  {tierText}
                                </p>
                                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 leading-relaxed">
                                  <strong className="text-emerald-700 dark:text-emerald-300">
                                    Prática recomendada:
                                  </strong>{' '}
                                  {interp.microPractice}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              id: 'lideranca',
              orderLabel: '2',
              label: 'Dossiê Líderes',
              title: 'Dossiê de Orientação para Líderes & Gestores',
              subtitle:
                'Diretrizes práticas para condução, motivação, alavancagem de performance e segurança psicológica',
              icon: <Users className="w-4 h-4" />,
              accentColor: '#059669',
              render: () => (
                <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-2">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                        <Compass className="w-4 h-4 shrink-0" />
                        <span>Operação Diária</span>
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.dailyOperation}
                      </p>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-2">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                        <Zap className="w-4 h-4 shrink-0" />
                        <span>Estratégia de Motivação</span>
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.motivationStrategy}
                      </p>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-2">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                        <Award className="w-4 h-4 shrink-0" />
                        <span>Como Aproveitar a Principal Força</span>
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.leverageStrengths}
                      </p>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-2">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                        <Target className="w-4 h-4 shrink-0" />
                        <span>Treinamento da Área de Atenção</span>
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.trainWeaknesses}
                      </p>
                    </div>
                  </div>

                  {/* Card 5 destravado: Segurança Psicológica */}
                  <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
                    <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Segurança Psicológica & Cultura de Aprendizado</span>
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {result.leaderGuide.psychologicalSafetyTip}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              id: 'pdi',
              orderLabel: '3',
              label: 'PDI & Reenquadramento',
              title: 'Trilha de Autoconhecimento, Reenquadramento & Plano de Ação (PDI)',
              subtitle:
                'Gatilhos de mentalidade fixa, reenquadramento cognitivo, micro-hábitos semanais e próximos passos',
              icon: <Target className="w-4 h-4" />,
              accentColor: '#0D9488',
              render: () => (
                <div className="space-y-6">
                  {/* Gatilhos de Mentalidade Fixa */}
                  <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Gatilhos Comuns de Mentalidade Fixa</span>
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Situações de pressão que costumam despertar respostas defensivas. Reconhecer o gatilho é o primeiro passo para desarmá-lo.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {result.selfKnowledge.fixedMindsetTriggers.map((trigger, i) => {
                        const colonIdx = trigger.indexOf(':');
                        const triggerTitle =
                          colonIdx > 0 ? trigger.slice(0, colonIdx) : `Gatilho ${i + 1}`;
                        const triggerBody =
                          colonIdx > 0 ? trigger.slice(colonIdx + 1).trim() : trigger;
                        return (
                          <div
                            key={i}
                            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-1.5"
                          >
                            <span className="text-xs font-extrabold text-amber-700 dark:text-amber-300 block">
                              {triggerTitle}
                            </span>
                            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                              {triggerBody}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reenquadramento Cognitivo */}
                  <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                        <Brain className="w-4 h-4" />
                        <span>Reenquadramento Cognitivo (O Poder do "Ainda")</span>
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Como trocar pensamentos fechados e rígidos por visões mais abertas ao aprendizado.
                      </p>
                    </div>
                    <div className="space-y-3">
                      {result.selfKnowledge.cognitiveReframing.map((item, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70"
                        >
                          <div className="md:col-span-5 space-y-1">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Pensamento Limitante (Fixo)
                            </span>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed">
                              {item.limitingThought}
                            </p>
                          </div>
                          <div className="hidden md:flex md:col-span-1 justify-center text-emerald-600 dark:text-emerald-400">
                            <ArrowRight className="w-4 h-4" />
                          </div>
                          <div className="md:col-span-5 space-y-1">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              Reenquadramento de Crescimento
                            </span>
                            <p className="text-xs sm:text-sm text-slate-900 dark:text-white font-semibold leading-relaxed">
                              {item.growthReframe}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Micro-hábitos Semanais */}
                  <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      <span>Micro-hábitos Semanais Recomendados</span>
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      {result.selfKnowledge.weeklyMicroHabits.map((h, i) => (
                        <div
                          key={i}
                          className="p-4 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-2"
                        >
                          <span className="font-extrabold text-emerald-700 dark:text-emerald-300 text-sm block">
                            {h.habit}
                          </span>
                          <p className="text-emerald-600 dark:text-emerald-400 font-mono text-[11px]">
                            {h.timeInvestment}
                          </p>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {h.rationale}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Plano de Ação Prático + Pergunta de Reflexão */}
                  <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Plano de Ação Recomendado (3 Passos)</span>
                    </h4>
                    <div className="space-y-3">
                      {result.actionPlan.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70"
                        >
                          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-mono text-xs font-black flex items-center justify-center shrink-0">
                            0{idx + 1}
                          </span>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {step}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 space-y-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block">
                        Pergunta-Chave de Reflexão
                      </span>
                      <p className="text-xs sm:text-sm font-semibold italic text-slate-800 dark:text-slate-100 leading-relaxed">
                        {result.reflectionQuestion}
                      </p>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              id: 'metodologia',
              orderLabel: '4',
              label: 'Metodologia & Cortes',
              title: 'Base Metodológica, Réguas & Cortes Normativos',
              subtitle:
                'Fundamentação nas Teorias Implícitas da Inteligência (Carol Dweck) e arquitetura COMET de 10 dimensões',
              icon: <BookOpen className="w-4 h-4" />,
              accentColor: '#047857',
              render: () => (
                <div className="space-y-6">
                  <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Fundamentação Teórica e Estrutura do Instrumento
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      O inventário <strong>Mindset de Crescimento COMET</strong> apoia-se no modelo das{' '}
                      <em>Teorias Implícitas da Inteligência</em> formulado por Carol S. Dweck, que distingue a orientação de{' '}
                      <strong>Mentalidade Fixa</strong> (crença de que inteligência e talento são traços estáveis e limitados) da{' '}
                      <strong>Mentalidade de Crescimento</strong> (crença de que capacidades podem ser desenvolvidas por prática deliberada, estratégia, feedback e mentoria).
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-1">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          40 Questões
                        </span>
                        <p className="font-bold text-slate-900 dark:text-white">
                          Composição Balanceada
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          4 itens por dimensão, alternando afirmações de escala (1–5) e situações de escolha direta.
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-1">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          Escala 1,00 – 5,00
                        </span>
                        <p className="font-bold text-slate-900 dark:text-white">
                          Índice de Crescimento (0–100%)
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          Conversão linear direta da média global: ((Média − 1) / 4) × 100.
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-1">
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          10 Dimensões
                        </span>
                        <p className="font-bold text-slate-900 dark:text-white">
                          Leitura Situacional
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          Permite identificar áreas consolidadas e focos específicos onde gatilhos fixos ainda atuam.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Cortes Normativos Oficiais */}
                  <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Faixas Oficiais de Classificação Global
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {MINDSET_NORMATIVE_BANDS.map((band) => {
                        const isActive =
                          result.overallAverage >= band.minAvg &&
                          result.overallAverage < band.maxAvg;
                        return (
                          <div
                            key={band.id}
                            className={`p-4 rounded-2xl border space-y-2 ${
                              isActive
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-600'
                                : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                                {band.rangeLabel} ({band.percentRange})
                              </span>
                              {isActive && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-600 text-white">
                                  Sua Faixa
                                </span>
                              )}
                            </div>
                            <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                              {band.classification}
                            </h5>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {band.reading}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Estágios de Maturidade 1-5 */}
                  <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Progressão dos 5 Estágios de Maturidade
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      {[1, 2, 3, 4, 5].map((stageNum) => {
                        const info = MINDSET_PLANT_STAGES[stageNum];
                        const isCurrent = result.plantStage === stageNum;
                        return (
                          <div
                            key={stageNum}
                            className={`p-4 rounded-2xl border space-y-1.5 ${
                              isCurrent
                                ? 'bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-600'
                                : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300">
                                Nível {stageNum}
                              </span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-emerald-600 text-white">
                                  Atual
                                </span>
                              )}
                            </div>
                            <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                              {info.title.replace(/^Estágio \d\s*[—:-]\s*/, '')}
                            </h5>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                              {info.rangeLabel}
                            </p>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                              {info.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ),
            },
          ];

          return (
            <StandardReportShell
              testId="mindset_top"
              testName="Mindset de Crescimento — Mentalidade de Desenvolvimento"
              instrumentLabel="Mindset de Crescimento — Mentalidade de Desenvolvimento"
              reportSubtitle="Relatório Psicométrico Individual"
              participantName={participantName}
              accentHex="#10B981"
              onRetake={handleRestart}
              onClose={onClose}
              sections={mindsetSections}
              renderExecutiveSummary={(ctx) => (
                <StandardReportExecutiveHero
                  accentHex="#10B981"
                  participantName={participantName}
                  badgeText="Índice de Crescimento COMET"
                  profileCode={`${result.growthIndex}%`}
                  profileTitle={result.classification}
                  scoreBadges={[
                    {
                      label: 'Índice de Crescimento',
                      value: `${result.growthIndex}%`,
                      colorHex: '#10B981',
                    },
                    {
                      label: 'Média Geral',
                      value: `${result.overallAverage.toFixed(2)} / 5,0`,
                      colorHex: '#059669',
                    },
                    {
                      label: 'Estágio',
                      value: `${result.plantStage} / 5`,
                      colorHex: '#0D9488',
                    },
                    {
                      label: 'Maior Força',
                      value: `${result.strongestDimension.shortName} (${result.strongestDimension.percentage}%)`,
                      colorHex: '#047857',
                    },
                  ]}
                  rightVisual={
                    <div className="w-full p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 space-y-3 text-center">
                      <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                        Pontuação Geral de Mindset
                      </span>
                      <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                        {result.growthIndex}%
                      </div>
                      <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                        Média: {result.overallAverage.toFixed(2)} / 5,0 · {currentStageInfo.title}
                      </div>
                      <StandardPrecisionRuler
                        value={Math.min(100, result.growthIndex)}
                        accentColor="#10B981"
                        ticks={[25, 50, 75]}
                        size="md"
                        scaleLabels={[
                          { label: '0%', align: 'left' },
                          { label: '50% (Transição)', align: 'center' },
                          { label: '100%', align: 'right' },
                        ]}
                      />
                      <div className="grid grid-cols-2 gap-2 pt-1 text-left">
                        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                            Maior Força
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {result.strongestDimension.shortName}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                            {result.strongestDimension.percentage}% ({result.strongestDimension.average.toFixed(1)})
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/70">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                            Foco Prioritário
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {result.developmentArea.shortName}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                            {result.developmentArea.percentage}% ({result.developmentArea.average.toFixed(1)})
                          </span>
                        </div>
                      </div>
                    </div>
                  }
                  summarySubtitle="Diagnóstico de Mentalidade de Crescimento"
                  summaryQuote={currentStageInfo.title}
                  summaryText={`Seu Índice de Crescimento foi ${result.growthIndex}% (${result.classification}). ${result.classificationSubtitle} Na prática, você demonstra maior firmeza em ${result.strongestDimension.shortName} (${result.strongestDimension.percentage}%) — ${result.strongestDimension.percentage >= 65 ? 'encarando erros, feedback e esforço como caminhos naturais para evoluir' : 'sustentando uma postura em transição diante de desafios'} —, enquanto ${result.developmentArea.shortName} (${result.developmentArea.percentage}%) é onde tendências mais defensivas ou fixas ainda podem aparecer sob pressão.`}
                  summaryBody={
                    <div className="pt-2 border-t border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-200">
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        Pergunta-chave de reflexão:{' '}
                      </span>
                      <span className="italic">{result.reflectionQuestion}</span>
                    </div>
                  }
                  isCompleteMode={ctx.isCompleteMode}
                />
              )}
            />
          );
        })()}

        {view === 'report' && !result && (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Relatório de Mindset ainda não calculado
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Não encontramos as pontuações detalhadas das 10 dimensões para este registro. Você pode iniciar ou refazer o diagnóstico agora para gerar seu relatório completo.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2.5 pt-2">
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Voltar
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Iniciar Avaliação
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeFailInfo.elapsed}
        minRequiredSeconds={timeFailInfo.minRequired}
        onRestart={handleRestart}
        onExit={() => {
          setAnswers({});
          setCurrentQuestionIndex(0);
          setStatusModal(null);
          if (onClose) onClose();
        }}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default MindsetTopModule;
