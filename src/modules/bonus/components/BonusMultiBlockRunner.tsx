import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ShieldAlert,
  Info,
  Layers,
  ArrowRight,
  Sparkles,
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
  type BonusBlockBatterySpec,
  type InstrumentCatalogEntry,
  type ProfessionalAccessState,
} from '../types/bonus';
import { getBatteryInstruments } from '../data/clusterBatteries';
import { formatBonusDisplayTitle } from '../data/catalog';
import { evaluateInstrument } from '../engine/scoringEngine';
import { generatePersonalizedReport } from '../engine/reportGenerator';
import { scrollPageToTop } from '../../../utils/scrollTop';

interface BonusMultiBlockRunnerProps {
  battery: BonusBlockBatterySpec;
  participantName: string;
  participantEmail?: string;
  participantId?: string;
  companyId?: string;
  companyName?: string;
  professionalAccess?: ProfessionalAccessState;
  onCompleteBattery: (
    savedRecords: CompletedTestRecord[],
    battery: BonusBlockBatterySpec
  ) => void;
  onCancel: () => void;
}

export const BonusMultiBlockRunner: React.FC<BonusMultiBlockRunnerProps> = ({
  battery,
  participantName,
  participantEmail,
  participantId,
  companyId,
  companyName,
  professionalAccess,
  onCompleteBattery,
  onCancel,
}) => {
  const instruments = useMemo(() => getBatteryInstruments(battery), [battery]);
  const draftStorageKey = `comet_bonus_bat_draft_${battery.id}_${participantId || participantName || 'anon'}`;

  const initialDraft = useMemo(() => {
    try {
      const raw = localStorage.getItem(draftStorageKey);
      if (!raw) return null;
      return JSON.parse(raw) as {
        stage?: 'intro' | 'quiz' | 'block_transition';
        blockIndex?: number;
        currentIdx?: number;
        answersByInstrument?: Record<string, Record<string, number>>;
      };
    } catch {
      return null;
    }
  }, [draftStorageKey]);

  const [stage, setStage] = useState<'intro' | 'quiz' | 'block_transition'>(() => {
    if (
      initialDraft?.stage === 'quiz' ||
      initialDraft?.stage === 'block_transition'
    ) {
      return initialDraft.stage;
    }
    if (
      initialDraft?.answersByInstrument &&
      Object.values(initialDraft.answersByInstrument).some((m) => Object.keys(m || {}).length > 0)
    ) {
      return 'quiz';
    }
    return 'intro';
  });
  const [blockIndex, setBlockIndex] = useState<number>(() => {
    if (typeof initialDraft?.blockIndex === 'number' && initialDraft.blockIndex >= 0) {
      return Math.min(initialDraft.blockIndex, Math.max(0, instruments.length - 1));
    }
    return 0;
  });
  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    if (typeof initialDraft?.currentIdx === 'number' && initialDraft.currentIdx >= 0) {
      return initialDraft.currentIdx;
    }
    return 0;
  });
  const [answersByInstrument, setAnswersByInstrument] = useState<
    Record<string, Record<string, number>>
  >(() => (initialDraft?.answersByInstrument && typeof initialDraft.answersByInstrument === 'object' ? initialDraft.answersByInstrument : {}));
  const [visitedByBlock, setVisitedByBlock] = useState<Record<number, Set<number>>>({
    0: new Set([0]),
  });
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeCheckStats, setTimeCheckStats] = useState<{
    elapsedSeconds: number;
    minRequiredSeconds: number;
  }>({ elapsedSeconds: 0, minRequiredSeconds: 0 });
  const [validationError, setValidationError] = useState<string>('');

  useEffect(() => {
    try {
      const hasAny = Object.values(answersByInstrument).some(
        (m) => m && Object.keys(m).length > 0
      );
      if (stage !== 'intro' || hasAny) {
        localStorage.setItem(
          draftStorageKey,
          JSON.stringify({ stage, blockIndex, currentIdx, answersByInstrument })
        );
      }
    } catch {
      // ignore storage quota errors
    }
  }, [stage, blockIndex, currentIdx, answersByInstrument, draftStorageKey]);

  const currentInstrument: InstrumentCatalogEntry | undefined = instruments[blockIndex];
  const cfg = currentInstrument?.activeConfig;
  const currentAnswers = useMemo(
    () => (currentInstrument ? answersByInstrument[currentInstrument.id] || {} : {}),
    [answersByInstrument, currentInstrument]
  );

  const isProf = instruments.some((e) => e.library === 'professional');
  const accentColor = isProf ? '#0F766E' : '#D97706';

  const visibleQuestions = useMemo(() => {
    if (!cfg || !currentInstrument) return [];
    if (
      currentInstrument.id === 'inst:pc_ptsd_5:v1' &&
      currentAnswers['pc-ptsd-5-trauma'] === 0
    ) {
      return cfg.questions.slice(0, 1);
    }
    return cfg.questions;
  }, [cfg, currentInstrument, currentAnswers]);

  const totalQuestionsInBlock = visibleQuestions.length;

  const totalBatteryItems = useMemo(
    () => instruments.reduce((sum, e) => sum + (e.activeConfig?.questions.length ?? 0), 0),
    [instruments]
  );

  const answeredBatteryCount = useMemo(
    () =>
      instruments.reduce(
        (sum, e) => sum + Object.keys(answersByInstrument[e.id] || {}).length,
        0
      ),
    [instruments, answersByInstrument]
  );

  const assessmentConfig: AssessmentConfig = useMemo(() => {
    const mins = Math.max(3, battery.estimatedMinutes || 10);
    const baseSeconds = Math.round(mins * 60);
    const maxSeconds = Math.round(baseSeconds * 1.6);
    const minElapsedSeconds = Math.max(20, Math.round(baseSeconds * 0.18));
    return {
      id: `battery_${battery.id}`,
      title: battery.title,
      shortTitle: instruments.map((e) => e.code).join(' + '),
      areaLabel: `Bateria em ${instruments.length} Blocos`,
      subtitle: battery.subtitle,
      accentColor,
      estimatedMinutes: mins,
      baseSeconds,
      maxSeconds,
      minElapsedSeconds,
      totalQuestions: totalBatteryItems,
      introMessage: battery.description,
      instructionBullets: [
        ...instruments.map(
          (e, i) =>
            `Bloco ${i + 1}: ${e.code} (${e.activeConfig?.questions.length ?? 0} itens · ${
              e.activeConfig?.timeframe || e.title
            })`
        ),
        'Cada bloco preserva suas perguntas e escala originais sem nenhuma mistura.',
        `Benefício da junção: ${battery.crossBenefit}`,
      ],
    };
  }, [battery, instruments, accentColor, totalBatteryItems]);

  const handleTimerExpire = useCallback(() => {
    setStatusModal('expired');
  }, []);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: assessmentConfig.maxSeconds,
    minElapsedSeconds: assessmentConfig.minElapsedSeconds,
    active: stage !== 'intro' && statusModal === null,
    onExpire: handleTimerExpire,
  });

  useEffect(() => {
    scrollPageToTop();
  }, [stage, blockIndex]);

  useEffect(() => {
    if (currentIdx >= totalQuestionsInBlock && totalQuestionsInBlock > 0) {
      setCurrentIdx(totalQuestionsInBlock - 1);
    }
  }, [currentIdx, totalQuestionsInBlock]);

  const currentQuestion = visibleQuestions[currentIdx];

  const currentOptions = useMemo(() => {
    if (!cfg || !currentQuestion) return [];
    return currentQuestion.options ?? cfg.defaultOptions;
  }, [cfg, currentQuestion]);

  const visitedSet = visitedByBlock[blockIndex] || new Set([0]);

  const questionStatuses: QuestionStatus[] = useMemo(() => {
    return visibleQuestions.map((q, idx) => {
      if (currentAnswers[q.id] !== undefined) return 'answered';
      if (idx === currentIdx) return 'current';
      if (visitedSet.has(idx) && idx < currentIdx) return 'skipped';
      return 'pending';
    });
  }, [visibleQuestions, currentAnswers, currentIdx, visitedSet]);

  const markVisited = useCallback(
    (bIdx: number, qIdx: number) => {
      setVisitedByBlock((prev) => {
        const nextSet = new Set(prev[bIdx] || [0]);
        nextSet.add(qIdx);
        return { ...prev, [bIdx]: nextSet };
      });
    },
    []
  );

  const handleSelectOption = useCallback(
    (val: number) => {
      if (!currentQuestion || !currentInstrument) return;
      setValidationError('');
      setAnswersByInstrument((prev) => ({
        ...prev,
        [currentInstrument.id]: {
          ...(prev[currentInstrument.id] || {}),
          [currentQuestion.id]: val,
        },
      }));

      if (
        currentInstrument.id === 'inst:pc_ptsd_5:v1' &&
        currentQuestion.isGate &&
        val === 0
      ) {
        return;
      }

      if (currentIdx < totalQuestionsInBlock - 1) {
        const nextIdx = currentIdx + 1;
        markVisited(blockIndex, nextIdx);
        setCurrentIdx(nextIdx);
      }
    },
    [currentQuestion, currentInstrument, currentIdx, totalQuestionsInBlock, blockIndex, markVisited]
  );

  useEffect(() => {
    if (stage !== 'quiz' || statusModal !== null || !currentQuestion) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && currentIdx > 0) {
        setCurrentIdx((prev) => prev - 1);
        return;
      }
      if (e.key === 'ArrowRight' && currentIdx < totalQuestionsInBlock - 1) {
        markVisited(blockIndex, currentIdx + 1);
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
  }, [
    stage,
    statusModal,
    currentQuestion,
    currentIdx,
    totalQuestionsInBlock,
    currentOptions,
    handleSelectOption,
    blockIndex,
    markVisited,
  ]);

  if (instruments.length === 0 || !currentInstrument || !cfg) {
    return null;
  }

  const missingRequiredIndices = visibleQuestions
    .map((q, idx) => (!q.optional && currentAnswers[q.id] === undefined ? idx : -1))
    .filter((idx) => idx >= 0);

  const handleRestart = () => {
    setAnswersByInstrument({});
    setBlockIndex(0);
    setCurrentIdx(0);
    setVisitedByBlock({ 0: new Set([0]) });
    setValidationError('');
    setStatusModal(null);
    setStage('quiz');
    resetTimer();
  };

  const finalizeBattery = () => {
    const timeCheck = validateCompletionTime();
    if (!timeCheck.valid) {
      setTimeCheckStats({
        elapsedSeconds: timeCheck.elapsedSeconds,
        minRequiredSeconds: timeCheck.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const baseTime = Date.now();
    const peerIds = instruments.map((e) => e.id);
    const savedRecords: CompletedTestRecord[] = [];

    instruments.forEach((entry, idx) => {
      const entryCfg = entry.activeConfig!;
      const finalAnswers = { ...(answersByInstrument[entry.id] || {}) };
      if (entry.id === 'inst:pc_ptsd_5:v1' && finalAnswers['pc-ptsd-5-trauma'] === 0) {
        entryCfg.questions.slice(1).forEach((q) => {
          if (finalAnswers[q.id] === undefined) finalAnswers[q.id] = 0;
        });
      }

      const scoring = evaluateInstrument(entry, finalAnswers);
      const report = generatePersonalizedReport(entry, scoring, finalAnswers);
      const cometTestId = toCometBonusTestId(entry.id);
      const nowIso = new Date(baseTime + idx * 500).toISOString();

      const bonusResult: BonusAssessmentResult = {
        sessionId: `bonus_${baseTime}_${idx}`,
        instrumentId: entry.id,
        cometTestId,
        instrumentCode: entry.code,
        instrumentTitle: entry.title,
        library: entry.library,
        category: entry.category,
        categoryLabel: entry.categoryLabel,
        chartType: entry.chartType,
        participantName,
        professionalContext:
          entry.library === 'professional' && professionalAccess?.unlocked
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
        blockBatteryMeta: {
          batteryId: battery.id,
          batteryTitle: battery.title,
          blockOrder: idx + 1,
          totalBlocks: instruments.length,
          peerInstrumentIds: peerIds,
        },
        report,
      };

      const record: CompletedTestRecord = {
        id: `rec_${baseTime}_${idx}_${cometTestId}`,
        testType: cometTestId,
        testTitle: formatBonusDisplayTitle(entry.code, entry.title),
        participantId,
        participantName,
        participantEmail,
        companyId,
        companyName,
        completedAt: nowIso,
        scores: { D: 50, I: 50, S: 50, C: 50 },
        primaryStyle: 'D',
        blendKey: scoring.oejtsType || report.primaryMetricValue || entry.code,
        bonusResult,
      };

      saveCompletedTest(record);
      savedRecords.push(record);
    });

    try {
      localStorage.removeItem(draftStorageKey);
    } catch {
      // ignore storage errors
    }
    onCompleteBattery(savedRecords, battery);
  };

  const handleAdvanceBlockOrFinish = () => {
    if (missingRequiredIndices.length > 0) {
      const firstMissing = missingRequiredIndices[0];
      setValidationError(
        `Ainda há ${missingRequiredIndices.length} item(ns) obrigatório(s) sem resposta neste bloco (ex.: item ${firstMissing + 1}).`
      );
      setCurrentIdx(firstMissing);
      return;
    }

    if (blockIndex < instruments.length - 1) {
      setValidationError('');
      setStage('block_transition');
    } else {
      finalizeBattery();
    }
  };

  if (stage === 'intro') {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <AssessmentHeader
          testTitle={assessmentConfig.shortTitle}
          subtitle={`${instruments.length} Blocos Integrados (${totalBatteryItems} itens)`}
          currentStep={0}
          totalSteps={totalBatteryItems}
          maxSeconds={assessmentConfig.maxSeconds}
          secondsLeft={assessmentConfig.maxSeconds}
          timerActive={false}
          onExit={onCancel}
          accentColor={accentColor}
        />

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

  if (stage === 'block_transition') {
    const finished = instruments[blockIndex];
    const nextInst = instruments[blockIndex + 1];
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
        <AssessmentHeader
          testTitle={assessmentConfig.shortTitle}
          subtitle={`Bloco ${blockIndex + 1} de ${instruments.length} concluído`}
          currentStep={answeredBatteryCount}
          totalSteps={totalBatteryItems}
          maxSeconds={assessmentConfig.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={statusModal === null}
          onExit={() => setStatusModal('confirm_exit')}
          accentColor={accentColor}
        />

        <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-2xl w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Bloco {blockIndex + 1} de {instruments.length} Concluído
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  {finished.code} respondido com sucesso
                </h2>
              </div>
            </div>

            {nextInst && (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Próximo Bloco ({blockIndex + 2} de {instruments.length})</span>
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                    {nextInst.activeConfig?.questions.length ?? 0} itens
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  {formatBonusDisplayTitle(nextInst.code, nextInst.title)}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {nextInst.activeConfig?.instructions}
                </p>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pt-1">
                  Escala deste bloco: {nextInst.dossier.responseScale}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStage('quiz')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Revisar Bloco {blockIndex + 1}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextB = blockIndex + 1;
                  setBlockIndex(nextB);
                  setCurrentIdx(0);
                  markVisited(nextB, 0);
                  setStage('quiz');
                }}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-black text-white shadow-md hover:brightness-110 cursor-pointer transition-all"
              >
                <span>Iniciar Bloco {blockIndex + 2}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isBipolar = Boolean(currentQuestion?.leftTrait && currentQuestion?.rightTrait);
  const selectedVal = currentQuestion ? currentAnswers[currentQuestion.id] : undefined;
  const isLastBlock = blockIndex === instruments.length - 1;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <AssessmentHeader
        testTitle={`${currentInstrument.code} (Bloco ${blockIndex + 1}/${instruments.length})`}
        subtitle={cfg.timeframe}
        currentStep={answeredBatteryCount}
        totalSteps={totalBatteryItems}
        maxSeconds={assessmentConfig.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={statusModal === null}
        onExit={() => setStatusModal('confirm_exit')}
        accentColor={accentColor}
      />

      {/* Block switcher progress strip */}
      <div className="max-w-[1440px] mx-auto w-full px-3 sm:px-6 pt-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="font-black text-slate-700 dark:text-slate-200 mr-1">
              {battery.title}:
            </span>
            {instruments.map((inst, bIdx) => {
              const bAns = Object.keys(answersByInstrument[inst.id] || {}).length;
              const bTot = inst.activeConfig?.questions.length ?? 0;
              const isCurrent = bIdx === blockIndex;
              const isDone = bAns >= bTot && bTot > 0;
              return (
                <span
                  key={inst.id}
                  className={`px-2 py-0.5 rounded-md font-bold tabular-nums border ${
                    isCurrent
                      ? 'bg-amber-600 text-white border-amber-600'
                      : isDone
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Bloco {bIdx + 1}: {inst.code} ({bAns}/{bTot})
                </span>
              );
            })}
          </div>

          {currentInstrument.dossier.mandatoryAttribution && (
            <span className="text-indigo-700 dark:text-indigo-300 flex items-center gap-1 font-medium">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-md">
                {currentInstrument.dossier.mandatoryAttribution}
              </span>
            </span>
          )}
        </div>
      </div>

      {currentQuestion && (
        <QuestionnaireShell
          title={`Bloco ${blockIndex + 1}/${instruments.length} · ${currentInstrument.code}`}
          subtitle={cfg.instructions}
          currentIndex={currentIdx + 1}
          totalItems={totalQuestionsInBlock}
          categoryTag={currentInstrument.categoryLabel}
          participantName={participantName}
          accentColor={accentColor}
          questionStatuses={questionStatuses}
          onJumpToQuestion={(idx0) => {
            markVisited(blockIndex, idx0);
            setCurrentIdx(idx0);
          }}
          footerNav={
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                {blockIndex > 0 && currentIdx === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const prevB = blockIndex - 1;
                      setBlockIndex(prevB);
                      setCurrentIdx(0);
                    }}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Bloco Anterior</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {currentQuestion.optional &&
                  selectedVal === undefined &&
                  currentIdx < totalQuestionsInBlock - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        markVisited(blockIndex, currentIdx + 1);
                        setCurrentIdx((prev) => prev + 1);
                      }}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Omitir Item Opcional
                    </button>
                  )}

                {currentIdx < totalQuestionsInBlock - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      markVisited(blockIndex, currentIdx + 1);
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
                    onClick={handleAdvanceBlockOrFinish}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md cursor-pointer transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {isLastBlock
                        ? 'Finalizar Bateria e Ver Relatórios'
                        : `Concluir Bloco ${blockIndex + 1} e Avançar`}
                    </span>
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
                Bloco {blockIndex + 1} ({currentInstrument.code}) · Item {currentIdx + 1} de{' '}
                {totalQuestionsInBlock}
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
                  const badgeText =
                    currentOptions.some((o) => o.value < 0)
                      ? optIdx + 1
                      : opt.value;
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
                          {badgeText}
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
              Dica: utilize os atalhos numéricos do teclado ou as setas ← e → para navegar neste bloco.
            </p>
          </div>
        </QuestionnaireShell>
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={assessmentConfig.shortTitle}
        elapsedSeconds={timeCheckStats.elapsedSeconds}
        minRequiredSeconds={timeCheckStats.minRequiredSeconds}
        onRestart={handleRestart}
        onExit={onCancel}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};
