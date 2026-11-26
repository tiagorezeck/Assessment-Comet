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
} from '../../components/report-standard';

export interface MindsetTopModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'landing' | 'assessment' | 'report';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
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

  const resolvedResult: AssessmentResult | null =
    initialResult?.result ? initialResult.result : initialResult?.dimensions ? initialResult : null;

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
      testTitle: 'Mindset de Crescimento Dweck & COMET (10 Dimensões)',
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
    const width = 380;
    const height = 340;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = 110;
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

    return (
      <div className="flex flex-col items-center justify-center w-full">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[380px] h-auto overflow-visible">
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
              r="4"
              fill={darkMode ? '#34d399' : '#059669'}
              stroke={darkMode ? '#0f172a' : '#ffffff'}
              strokeWidth="1.5"
            />
          ))}

          {orderedDims.map((dim, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const labelDistance = maxRadius + 20;
            const x = centerX + labelDistance * Math.cos(angle);
            const y = centerY + labelDistance * Math.sin(angle);

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (Math.cos(angle) > 0.25) textAnchor = 'start';
            else if (Math.cos(angle) < -0.25) textAnchor = 'end';

            let baseline: 'hanging' | 'middle' | 'auto' = 'middle';
            if (Math.sin(angle) > 0.45) baseline = 'hanging';
            else if (Math.sin(angle) < -0.45) baseline = 'auto';

            return (
              <text
                key={i}
                x={x}
                y={y}
                fill={darkMode ? '#86efac' : '#065f46'}
                fontSize="10.5"
                fontWeight="600"
                textAnchor={textAnchor}
                dominantBaseline={baseline}
              >
                {dim.shortName} ({dim.average.toFixed(1)})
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
          const sortedDims = [...result.dimensions].sort((a, b) => b.percentage - a.percentage);
          const mindsetSections: StandardReportSection[] = [
            {
              id: 'radar',
              orderLabel: '1',
              label: 'Radar & Dimensões',
              title: 'Radar das 10 Dimensões Canônicas de Mindset',
              subtitle: 'Mapeamento quantitativo das 10 dimensões de mentalidade de crescimento',
              icon: <Compass className="w-4 h-4" />,
              accentColor: '#10B981',
              render: (ctx) => (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col items-center justify-center">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-4">
                      Radar das 10 Dimensões Canônicas
                    </h3>
                    {renderRadarChart(result.dimensions, ctx.isDark)}
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {result.dimensions.map((dim) => (
                      <div
                        key={dim.dimensionKey}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-2 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                            {dim.shortName}
                          </span>
                          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 font-mono">
                            {dim.percentage}% ({dim.average.toFixed(1)})
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${dim.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ),
            },
            {
              id: 'lideranca',
              orderLabel: '2',
              label: 'Dossiê Líderes',
              title: 'Dossiê de Orientação para Líderes & Gestores',
              subtitle: 'Diretrizes práticas para condução, motivação e alavancagem de performance',
              icon: <Users className="w-4 h-4" />,
              accentColor: '#059669',
              render: () => (
                <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-1.5">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300">
                        Operação Diária
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.dailyOperation}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-1.5">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300">
                        Estratégia de Motivação
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.motivationStrategy}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-1.5">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300">
                        Alavancagem de Força Principal
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.leverageStrengths}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-emerald-950/30 border border-slate-200 dark:border-emerald-900/40 space-y-1.5">
                      <h4 className="font-bold text-emerald-700 dark:text-emerald-300">
                        Treinamento da Área de Atenção
                      </h4>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {result.leaderGuide.trainWeaknesses}
                      </p>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              id: 'pdi',
              orderLabel: '3',
              label: 'Micro-hábitos PDI',
              title: 'Trilha Prática de Autoconhecimento & Micro-hábitos (PDI)',
              subtitle: 'Hábitos semanais recomendados para consolidação de mentalidade de crescimento',
              icon: <Target className="w-4 h-4" />,
              accentColor: '#0D9488',
              render: () => (
                <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-6">
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Micro-hábitos Semanais Recomendados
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
                </div>
              ),
            },
          ];

          return (
            <StandardReportShell
              testId="mindset_top"
              testName="Mindset de Crescimento (10 Dimensões)"
              instrumentLabel="Mindset de Crescimento Dweck & COMET"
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
                      value: `${result.overallAverage} / 5.0`,
                      colorHex: '#059669',
                    },
                    ...sortedDims.slice(0, 2).map((d) => ({
                      label: d.shortName,
                      value: `${d.percentage}%`,
                      colorHex: '#0D9488',
                    })),
                  ]}
                  rightVisual={
                    <div className="w-full sm:w-64 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 space-y-2.5 text-center">
                      <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                        Score Global de Mindset
                      </span>
                      <div className="text-4xl font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                        {result.growthIndex}%
                      </div>
                      <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Média: {result.overallAverage} / 5.0
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${Math.min(100, result.growthIndex)}%` }}
                        />
                      </div>
                    </div>
                  }
                  summarySubtitle="Diagnóstico de Mentalidade de Crescimento"
                  summaryText={result.classificationSubtitle}
                  isCompleteMode={ctx.isCompleteMode}
                />
              )}
            />
          );
        })()}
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
