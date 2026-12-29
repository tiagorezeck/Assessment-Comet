import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShieldAlert,
  Info,
} from 'lucide-react';
import type { CompletedTestRecord } from '../../../types/auth';
import { saveCompletedTest } from '../../auth/authStore';
import { AssessmentHeader } from '../../../components/assessment/AssessmentHeader';
import { AssessmentIntroCard } from '../../../components/assessment/AssessmentIntroCard';
import { QuestionnaireShell } from '../../../components/assessment/QuestionnaireShell';
import {
  AssessmentStatusModal,
  type AssessmentBlockStatus,
} from '../../../components/assessment/AssessmentStatusModal';
import { useAssessmentTimer } from '../../../components/assessment/useAssessmentTimer';
import type { AssessmentConfig } from '../../../components/assessment/assessmentConfig';
import type { QuestionStatus } from '../../../components/assessment/mapUtils';
import {
  toCometBonusTestId,
  type BonusAssessmentResult,
  type InstrumentCatalogEntry,
  type ProfessionalAccessState,
} from '../types/bonus';
import { evaluateInstrument } from '../engine/scoringEngine';
import { generatePersonalizedReport } from '../engine/reportGenerator';
import { formatBonusDisplayTitle } from '../data/catalog';
import { scrollPageToTop } from '../../../utils/scrollTop';

interface BonusTestRunnerProps {
  instrument: InstrumentCatalogEntry;
  participantName: string;
  participantEmail?: string;
  participantId?: string;
  companyId?: string;
  companyName?: string;
  professionalAccess?: ProfessionalAccessState;
  onComplete: (record: CompletedTestRecord) => void;
  onCancel: () => void;
}

export const BonusTestRunner: React.FC<BonusTestRunnerProps> = ({
  instrument,
  participantName,
  participantEmail,
  participantId,
  companyId,
  companyName,
  professionalAccess,
  onComplete,
  onCancel,
}) => {
  const cfg = instrument.activeConfig;
  const draftStorageKey = `comet_bonus_draft_${instrument.id}_${participantId || participantName || 'anon'}`;

  const [stage, setStage] = useState<'intro' | 'quiz'>(() => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { answers?: Record<string, number>; stage?: 'intro' | 'quiz' };
        if (parsed.stage === 'quiz' || (parsed.answers && Object.keys(parsed.answers).length > 0)) {
          return 'quiz';
        }
      }
    } catch {
      // ignore storage errors
    }
    return 'intro';
  });
  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { currentIdx?: number };
        if (typeof parsed.currentIdx === 'number' && parsed.currentIdx >= 0) {
          return parsed.currentIdx;
        }
      }
    } catch {
      // ignore storage errors
    }
    return 0;
  });
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { answers?: Record<string, number> };
        if (parsed.answers && typeof parsed.answers === 'object') {
          return parsed.answers;
        }
      }
    } catch {
      // ignore storage errors
    }
    return {};
  });
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);

  useEffect(() => {
    try {
      if (stage === 'quiz' || Object.keys(answers).length > 0) {
        localStorage.setItem(draftStorageKey, JSON.stringify({ answers, currentIdx, stage }));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [answers, currentIdx, stage, draftStorageKey]);
  const [timeCheckStats, setTimeCheckStats] = useState<{
    elapsedSeconds: number;
    minRequiredSeconds: number;
  }>({ elapsedSeconds: 0, minRequiredSeconds: 0 });
  const [validationError, setValidationError] = useState<string>('');

  const accentColor = instrument.library === 'professional' ? '#0F766E' : '#D97706';

  // PC-PTSD-5 gate skip logic: if trauma filter === 0 ("Não"), hide items 2-6
  const visibleQuestions = useMemo(() => {
    if (!cfg) return [];
    if (instrument.id === 'inst:pc_ptsd_5:v1' && answers['pc-ptsd-5-trauma'] === 0) {
      return cfg.questions.slice(0, 1);
    }
    return cfg.questions;
  }, [cfg, instrument.id, answers]);

  const totalQuestions = visibleQuestions.length;

  const assessmentConfig: AssessmentConfig = useMemo(() => {
    const mins = Math.max(2, instrument.estimatedMinutes || 3);
    const baseSeconds = Math.round(mins * 60);
    const maxSeconds = Math.round(baseSeconds * 1.4);
    const minElapsedSeconds = Math.max(15, Math.round(baseSeconds * 0.25));
    return {
      id: toCometBonusTestId(instrument.id),
      title: formatBonusDisplayTitle(instrument.code, instrument.title),
      shortTitle: instrument.code,
      areaLabel: instrument.categoryLabel,
      subtitle: cfg?.timeframe || instrument.purpose,
      accentColor,
      estimatedMinutes: mins,
      baseSeconds,
      maxSeconds,
      minElapsedSeconds,
      totalQuestions: cfg?.questions.length ?? 0,
      introMessage: cfg?.instructions || instrument.shortDescription,
      instructionBullets: [
        `${cfg?.questions.length ?? 0} itens · Janela de referência: ${cfg?.timeframe || 'Momento atual'}.`,
        instrument.dossier.responseScale,
        ...(instrument.professionalWarnings?.slice(0, 1) || [
          'Responda espontaneamente pensando em como você realmente se sente ou age.',
        ]),
      ],
    };
  }, [instrument, cfg, accentColor]);

  const handleTimerExpire = useCallback(() => {
    setStatusModal('expired');
  }, []);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: assessmentConfig.maxSeconds,
    minElapsedSeconds: assessmentConfig.minElapsedSeconds,
    active: stage === 'quiz' && statusModal === null,
    onExpire: handleTimerExpire,
  });

  useEffect(() => {
    scrollPageToTop();
  }, [stage]);

  useEffect(() => {
    if (currentIdx >= totalQuestions && totalQuestions > 0) {
      setCurrentIdx(totalQuestions - 1);
    }
  }, [currentIdx, totalQuestions]);

  const currentQuestion = visibleQuestions[currentIdx];

  const currentOptions = useMemo(() => {
    if (!cfg || !currentQuestion) return [];
    return currentQuestion.options ?? cfg.defaultOptions;
  }, [cfg, currentQuestion]);

  const questionStatuses: QuestionStatus[] = useMemo(() => {
    return visibleQuestions.map((q, idx) => {
      if (answers[q.id] !== undefined) return 'answered';
      if (idx === currentIdx) return 'current';
      if (visitedIndices.has(idx) && idx < currentIdx) return 'skipped';
      return 'pending';
    });
  }, [visibleQuestions, answers, currentIdx, visitedIndices]);

  const handleSelectOption = useCallback(
    (val: number) => {
      if (!currentQuestion) return;
      setValidationError('');
      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: val }));

      // For PC-PTSD-5 gate question answered "Não" (0), remain on Q1 ready to finalize
      if (instrument.id === 'inst:pc_ptsd_5:v1' && currentQuestion.isGate && val === 0) {
        return;
      }

      if (currentIdx < totalQuestions - 1) {
        const nextIdx = currentIdx + 1;
        setVisitedIndices((prev) => {
          const next = new Set(prev);
          next.add(nextIdx);
          return next;
        });
        setCurrentIdx(nextIdx);
      }
    },
    [currentQuestion, currentIdx, totalQuestions, instrument.id]
  );

  // Keyboard shortcuts
  useEffect(() => {
    if (stage !== 'quiz' || statusModal !== null || !currentQuestion) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && currentIdx > 0) {
        setCurrentIdx((prev) => prev - 1);
        return;
      }
      if (e.key === 'ArrowRight' && currentIdx < totalQuestions - 1) {
        setVisitedIndices((prev) => new Set(prev).add(currentIdx + 1));
        setCurrentIdx((prev) => prev + 1);
        return;
      }
      if (currentQuestion.leftTrait && currentQuestion.rightTrait) {
        const num = Number(e.key);
        if (num >= 1 && num <= 5) {
          handleSelectOption(num);
        }
        return;
      }
      const hasNegativeScale = currentOptions.some((opt) => opt.value < 0);
      if (hasNegativeScale && /^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < currentOptions.length) {
          handleSelectOption(currentOptions[idx].value);
        }
        return;
      }
      const matchedOpt = currentOptions.find((opt) => String(opt.value) === e.key);
      if (matchedOpt) {
        handleSelectOption(matchedOpt.value);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [stage, statusModal, currentQuestion, currentIdx, totalQuestions, currentOptions, handleSelectOption]);

  if (!cfg) {
    return null;
  }

  const missingRequiredIndices = visibleQuestions
    .map((q, idx) => (!q.optional && answers[q.id] === undefined ? idx : -1))
    .filter((idx) => idx >= 0);

  const canSubmit = missingRequiredIndices.length === 0;

  const handleRestart = () => {
    setAnswers({});
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    setValidationError('');
    setStatusModal(null);
    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      // ignore storage errors
    }
    resetTimer();
  };

  const handleFinish = () => {
    if (!canSubmit) {
      const firstMissing = missingRequiredIndices[0];
      setValidationError(
        `Ainda há ${missingRequiredIndices.length} item(ns) obrigatório(s) sem resposta (ex.: questão ${firstMissing + 1}).`
      );
      setCurrentIdx(firstMissing);
      return;
    }

    const timeCheck = validateCompletionTime();
    if (!timeCheck.valid) {
      setTimeCheckStats({
        elapsedSeconds: timeCheck.elapsedSeconds,
        minRequiredSeconds: timeCheck.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    // Ensure gate-skipped PC-PTSD-5 items stay 0 cleanly if trauma === 0
    const finalAnswers = { ...answers };
    if (instrument.id === 'inst:pc_ptsd_5:v1' && finalAnswers['pc-ptsd-5-trauma'] === 0) {
      cfg.questions.slice(1).forEach((q) => {
        if (finalAnswers[q.id] === undefined) finalAnswers[q.id] = 0;
      });
    }

    const scoring = evaluateInstrument(instrument, finalAnswers);
    const report = generatePersonalizedReport(instrument, scoring, finalAnswers);
    const cometTestId = toCometBonusTestId(instrument.id);
    const nowIso = new Date().toISOString();

    const bonusResult: BonusAssessmentResult = {
      sessionId: `bonus_${Date.now()}`,
      instrumentId: instrument.id,
      cometTestId,
      instrumentCode: instrument.code,
      instrumentTitle: instrument.title,
      library: instrument.library,
      category: instrument.category,
      categoryLabel: instrument.categoryLabel,
      chartType: instrument.chartType,
      participantName,
      professionalContext:
        instrument.library === 'professional' && professionalAccess?.unlocked
          ? {
              professionalName: professionalAccess.professionalName,
              registryId: `${professionalAccess.registryType} ${professionalAccess.registryNumber}`,
              institution: professionalAccess.institution || undefined,
            }
          : undefined,
      completedAt: nowIso,
      answers: finalAnswers,
      overallScore: scoring.overallScore,
      overallLabel: scoring.overallLabel,
      oejtsType: scoring.oejtsType,
      oejtsConsistencyNote: scoring.oejtsConsistencyNote,
      dimensions: scoring.dimensions,
      viaVirtues: scoring.viaVirtues,
      report,
    };

    const record: CompletedTestRecord = {
      id: `rec_${Date.now()}_${cometTestId}`,
      testType: cometTestId,
      testTitle: formatBonusDisplayTitle(instrument.code, instrument.title),
      participantId,
      participantName,
      participantEmail,
      companyId,
      companyName,
      completedAt: nowIso,
      scores: { D: 50, I: 50, S: 50, C: 50 },
      primaryStyle: 'D',
      blendKey: null,
      bonusResult,
    };

    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      // ignore storage errors
    }
    saveCompletedTest(record);
    onComplete(record);
  };

  if (stage === 'intro') {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <AssessmentHeader
          testTitle={instrument.code}
          subtitle={instrument.categoryLabel}
          currentStep={0}
          totalSteps={totalQuestions}
          maxSeconds={assessmentConfig.maxSeconds}
          secondsLeft={assessmentConfig.maxSeconds}
          timerActive={false}
          onExit={onCancel}
          accentColor={accentColor}
        />

        {instrument.dossier.mandatoryAttribution && (
          <div className="max-w-4xl lg:max-w-5xl mx-auto w-full px-3 sm:px-6 pt-3">
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-[11px] text-indigo-900 dark:text-indigo-200">
              <strong>Atribuição Obrigatória:</strong> {instrument.dossier.mandatoryAttribution}
            </div>
          </div>
        )}

        <AssessmentIntroCard
          config={assessmentConfig}
          participantName={participantName}
          onStart={() => {
            setStage('quiz');
            resetTimer();
          }}
          onCancel={onCancel}
        />
      </div>
    );
  }

  const isBipolar = Boolean(currentQuestion?.leftTrait && currentQuestion?.rightTrait);
  const selectedVal = currentQuestion ? answers[currentQuestion.id] : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <AssessmentHeader
        testTitle={instrument.code}
        subtitle={cfg.timeframe}
        currentStep={Object.keys(answers).length}
        totalSteps={totalQuestions}
        maxSeconds={assessmentConfig.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={statusModal === null}
        onExit={() => setStatusModal('confirm_exit')}
        accentColor={accentColor}
      />

      {instrument.dossier.mandatoryAttribution && (
        <div className="max-w-[1440px] mx-auto w-full px-3 sm:px-6 pt-2">
          <div className="px-3.5 py-2 rounded-xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-[11px] text-indigo-900 dark:text-indigo-200 flex items-center gap-2">
            <Info className="w-3.5 h-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>{instrument.dossier.mandatoryAttribution}</span>
          </div>
        </div>
      )}

      {currentQuestion && (
        <QuestionnaireShell
          title={formatBonusDisplayTitle(instrument.code, instrument.title)}
          subtitle={cfg.instructions}
          currentIndex={currentIdx + 1}
          totalItems={totalQuestions}
          categoryTag={instrument.categoryLabel}
          participantName={participantName}
          accentColor={accentColor}
          questionStatuses={questionStatuses}
          onJumpToQuestion={(idx0) => {
            setVisitedIndices((prev) => new Set(prev).add(idx0));
            setCurrentIdx(idx0);
          }}
          footerNav={
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Anterior</span>
              </button>

              <div className="flex items-center gap-2">
                {currentQuestion.optional && selectedVal === undefined && currentIdx < totalQuestions - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setVisitedIndices((prev) => new Set(prev).add(currentIdx + 1));
                      setCurrentIdx((prev) => prev + 1);
                    }}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Omitir Item Opcional
                  </button>
                )}

                {currentIdx < totalQuestions - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setVisitedIndices((prev) => new Set(prev).add(currentIdx + 1));
                      setCurrentIdx((prev) => prev + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-extrabold text-white shadow-sm cursor-pointer transition-all hover:brightness-110"
                    style={{ backgroundColor: accentColor }}
                  >
                    <span>Próxima</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md cursor-pointer transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Finalizar e Gerar Relatório</span>
                  </button>
                )}
              </div>
            </div>
          }
        >
          <div className="max-w-3xl mx-auto w-full space-y-5">
            {validationError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="space-y-2 text-center">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">
                Item {currentIdx + 1} de {totalQuestions}
                {currentQuestion.optional ? ' · Opcional' : ''}
              </div>
              <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                {currentQuestion.text}
              </h2>
            </div>

            {isBipolar ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div className="text-left">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Polo 1 (Esquerda)
                    </div>
                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      {currentQuestion.leftTrait}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      Polo 5 (Direita)
                    </div>
                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      {currentQuestion.rightTrait}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
                  {[1, 2, 3, 4, 5].map((val) => {
                    const active = selectedVal === val;
                    const labels: Record<number, string> = {
                      1: 'Muito esq.',
                      2: 'Mais esq.',
                      3: 'Neutro',
                      4: 'Mais dir.',
                      5: 'Muito dir.',
                    };
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleSelectOption(val)}
                        className={`px-3.5 py-2.5 sm:p-4 rounded-2xl border-2 flex sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-0 text-left sm:text-center transition-all cursor-pointer ${
                          active
                            ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-100 shadow-md scale-[1.01]'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-amber-400 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <div className="text-lg sm:text-xl font-black font-mono tabular-nums">
                          {val}
                        </div>
                        <div className="text-xs sm:text-[10px] font-bold text-slate-500 dark:text-slate-400 sm:mt-0.5">
                          {labels[val]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {currentOptions.map((opt, optIdx) => {
                  const active = selectedVal === opt.value;
                  const hasNegativeScale = currentOptions.some((o) => o.value < 0);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelectOption(opt.value)}
                      className={`w-full p-3.5 sm:p-4 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 text-slate-900 dark:text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-500 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl font-mono font-black text-sm tabular-nums flex items-center justify-center shrink-0 ${
                            active
                              ? 'text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                          style={active ? { backgroundColor: accentColor } : undefined}
                        >
                          {hasNegativeScale ? optIdx + 1 : opt.value}
                        </span>
                        <span className="text-xs sm:text-sm font-bold">{opt.label}</span>
                      </div>
                      {active && (
                        <CheckCircle2
                          className="w-5 h-5 shrink-0"
                          style={{ color: accentColor }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
              Dica: utilize os atalhos numéricos do teclado ou as setas ← e → para navegar.
            </p>
          </div>
        </QuestionnaireShell>
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={instrument.code}
        elapsedSeconds={timeCheckStats.elapsedSeconds}
        minRequiredSeconds={timeCheckStats.minRequiredSeconds}
        onRestart={handleRestart}
        onExit={onCancel}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};
