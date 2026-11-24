/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Send,
  Brain,
} from 'lucide-react';
import { ParticipantData } from '../types/assessment';
import { ASQUserAnswer } from '../types/pcq_asq';
import { P_SCALE_QUESTIONS, ELOT_QUESTIONS, LIKERT_OPTIONS } from '../data/instruments';
import { PCQ24_QUESTIONS, PCQ24_LIKERT_OPTIONS, ASQ_SITUATIONS } from '../data/pcq_asq_data';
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
} from '../../../components/assessment';

interface PeapSavedBlocks extends Record<string, unknown> {
  block1?: {
    pScale: Record<number, number>;
    elot: Record<number, number>;
  };
}

interface UnifiedPresentationViewProps {
  participant: ParticipantData;
  userId?: string;
  initialAnswers?: {
    pScale?: Record<number, number>;
    elot?: Record<number, number>;
    pcq24?: Record<number, number>;
    asq?: Record<number, ASQUserAnswer>;
  };
  onComplete: (answers: {
    pScale: Record<number, number>;
    elot: Record<number, number>;
    pcq24: Record<number, number>;
    asq: Record<number, ASQUserAnswer>;
  }) => void;
  onCancel?: () => void;
}

type PeapFlatItem =
  | { kind: 'pscale'; id: number; text: string; stepIndex: number }
  | { kind: 'elot'; id: number; text: string; stepIndex: number }
  | { kind: 'asq'; id: number; title: string; text: string; situationType: 'POSITIVE' | 'NEGATIVE'; stepIndex: number }
  | { kind: 'pcq24'; id: number; text: string; dimensionName: string; stepIndex: number };

const PEAP_ITEMS: PeapFlatItem[] = [
  ...P_SCALE_QUESTIONS.map((q, i) => ({
    kind: 'pscale' as const,
    id: q.id,
    text: q.textPtBr,
    stepIndex: i,
  })),
  ...ELOT_QUESTIONS.map((q, i) => ({
    kind: 'elot' as const,
    id: q.id,
    text: q.textPtBr,
    stepIndex: 8 + i,
  })),
  ...ASQ_SITUATIONS.map((sit, i) => ({
    kind: 'asq' as const,
    id: sit.id,
    title: sit.titlePtBr,
    text: sit.textPtBr,
    situationType: sit.situationType,
    stepIndex: 28 + i,
  })),
  ...PCQ24_QUESTIONS.map((q, i) => ({
    kind: 'pcq24' as const,
    id: q.id,
    text: q.textPtBr,
    dimensionName: q.dimensionNamePtBr,
    stepIndex: 40 + i,
  })),
];

export const UnifiedPresentationView: React.FC<UnifiedPresentationViewProps> = ({
  participant,
  userId,
  initialAnswers,
  onComplete,
  onCancel,
}) => {
  const peapConfig = getAssessmentConfig('peap');
  const savedBlocks = loadCompletedBlocks<PeapSavedBlocks>(userId, 'peap');
  const hasSavedBlock1 = Boolean(savedBlocks.block1 && !initialAnswers);

  const [introAccepted, setIntroAccepted] = useState<boolean>(false);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [lastElapsed, setLastElapsed] = useState<number>(0);
  const [lastMinReq, setLastMinReq] = useState<number>(peapConfig.minElapsedSeconds);
  const [block1Saved, setBlock1Saved] = useState<boolean>(hasSavedBlock1);
  const [currentIdx, setCurrentIdx] = useState<number>(hasSavedBlock1 ? 28 : 0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(
    () => new Set([hasSavedBlock1 ? 28 : 0])
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [asqFocusDim, setAsqFocusDim] = useState<'internality' | 'stability' | 'globality'>('internality');
  const containerTopRef = useRef<HTMLDivElement>(null);
  const autoAdvanceRef = useRef<number | null>(null);

  const [pScaleAnswers, setPScaleAnswers] = useState<Record<number, number>>(
    initialAnswers?.pScale || savedBlocks.block1?.pScale || {}
  );
  const [elotAnswers, setElotAnswers] = useState<Record<number, number>>(
    initialAnswers?.elot || savedBlocks.block1?.elot || {}
  );
  const [asqAnswers, setAsqAnswers] = useState<Record<number, ASQUserAnswer>>(
    initialAnswers?.asq || {}
  );
  const [pcq24Answers, setPcq24Answers] = useState<Record<number, number>>(
    initialAnswers?.pcq24 || {}
  );

  // Proportional timer duration if resuming with Bloco 1 already completed
  const remainingItemsCount = block1Saved ? 36 : 64;
  const sessionMaxSeconds = block1Saved
    ? Math.max(120, Math.round(peapConfig.maxSeconds * (remainingItemsCount / 64)))
    : peapConfig.maxSeconds;
  const sessionMinSeconds = block1Saved
    ? Math.max(60, Math.round(peapConfig.minElapsedSeconds * (remainingItemsCount / 64)))
    : peapConfig.minElapsedSeconds;

  const timerActive = introAccepted && !statusModal;
  const {
    secondsLeft,
    validateCompletionTime,
    resetTimer,
  } = useAssessmentTimer({
    maxSeconds: sessionMaxSeconds,
    minElapsedSeconds: sessionMinSeconds,
    active: timerActive,
    onExpire: () => {
      const latestSaved = loadCompletedBlocks<PeapSavedBlocks>(userId, 'peap');
      if (latestSaved.block1) {
        setAsqAnswers({});
        setPcq24Answers({});
        setCurrentIdx(28);
        setVisitedIndices(new Set([28]));
      } else {
        setPScaleAnswers({});
        setElotAnswers({});
        setAsqAnswers({});
        setPcq24Answers({});
        setCurrentIdx(0);
        setVisitedIndices(new Set([0]));
      }
      setStatusModal('expired');
    },
  });

  const isAnsweredAt = (idx0: number): boolean => {
    const item = PEAP_ITEMS[idx0];
    if (!item) return false;
    if (item.kind === 'pscale') return typeof pScaleAnswers[item.id] === 'number';
    if (item.kind === 'elot') return typeof elotAnswers[item.id] === 'number';
    if (item.kind === 'pcq24') return typeof pcq24Answers[item.id] === 'number';
    const a = asqAnswers[item.id];
    return Boolean(
      a &&
        a.internality > 0 &&
        a.stability > 0 &&
        a.globality > 0
    );
  };

  const lockedBeforeIndex = block1Saved ? 28 : 0;

  const questionStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        PEAP_ITEMS.length,
        currentIdx,
        visitedIndices,
        isAnsweredAt,
        lockedBeforeIndex
      ),
    [currentIdx, visitedIndices, pScaleAnswers, elotAnswers, asqAnswers, pcq24Answers, lockedBeforeIndex]
  );

  const totalAnsweredCount = useMemo(
    () => PEAP_ITEMS.filter((_, idx) => isAnsweredAt(idx)).length,
    [pScaleAnswers, elotAnswers, asqAnswers, pcq24Answers]
  );

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current !== null) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAutoAdvance();
  }, []);

  const navigateToIdx = (nextIdx: number) => {
    if (nextIdx < lockedBeforeIndex || nextIdx >= PEAP_ITEMS.length) return;
    clearAutoAdvance();
    setValidationError(null);
    setVisitedIndices((prev) => markVisitedRange(prev, currentIdx, nextIdx));
    setCurrentIdx(nextIdx);
    const targetItem = PEAP_ITEMS[nextIdx];
    if (targetItem?.kind === 'asq') {
      const a = asqAnswers[targetItem.id];
      if (!a || !a.internality) setAsqFocusDim('internality');
      else if (!a.stability) setAsqFocusDim('stability');
      else if (!a.globality) setAsqFocusDim('globality');
      else setAsqFocusDim('internality');
    }
  };

  const handlePScaleAnswer = (questionId: number, val: number) => {
    setPScaleAnswers((prev) => ({ ...prev, [questionId]: val }));
    setValidationError(null);
    if (currentIdx < 27) {
      clearAutoAdvance();
      autoAdvanceRef.current = window.setTimeout(() => navigateToIdx(currentIdx + 1), 180);
    }
  };

  const handleElotAnswer = (questionId: number, val: number) => {
    setElotAnswers((prev) => ({ ...prev, [questionId]: val }));
    setValidationError(null);
    if (currentIdx < 27) {
      clearAutoAdvance();
      autoAdvanceRef.current = window.setTimeout(() => navigateToIdx(currentIdx + 1), 180);
    }
  };

  const handleASQChange = (
    situationId: number,
    field: 'internality' | 'stability' | 'globality',
    val: number
  ) => {
    const prevAns = asqAnswers[situationId] || {
      situationId,
      internality: 0,
      stability: 0,
      globality: 0,
    };
    const wasComplete =
      prevAns.internality > 0 && prevAns.stability > 0 && prevAns.globality > 0;
    const nextAns: ASQUserAnswer = {
      ...prevAns,
      situationId,
      [field]: val,
    };
    const nowComplete =
      nextAns.internality > 0 && nextAns.stability > 0 && nextAns.globality > 0;

    setAsqAnswers((prev) => ({
      ...prev,
      [situationId]: nextAns,
    }));
    setValidationError(null);

    if (field === 'internality') {
      if (!nextAns.stability) setAsqFocusDim('stability');
      else if (!nextAns.globality) setAsqFocusDim('globality');
    } else if (field === 'stability') {
      if (!nextAns.globality) setAsqFocusDim('globality');
      else if (!nextAns.internality) setAsqFocusDim('internality');
    } else if (field === 'globality') {
      if (!nextAns.internality) setAsqFocusDim('internality');
      else if (!nextAns.stability) setAsqFocusDim('stability');
    }

    if (!wasComplete && nowComplete && currentIdx < PEAP_ITEMS.length - 1) {
      clearAutoAdvance();
      autoAdvanceRef.current = window.setTimeout(() => navigateToIdx(currentIdx + 1), 220);
    }
  };

  const handlePCQ24Answer = (questionId: number, val: number) => {
    setPcq24Answers((prev) => ({ ...prev, [questionId]: val }));
    setValidationError(null);
    if (currentIdx < PEAP_ITEMS.length - 1) {
      clearAutoAdvance();
      autoAdvanceRef.current = window.setTimeout(() => navigateToIdx(currentIdx + 1), 180);
    }
  };

  const handleNext = () => {
    setValidationError(null);

    if (currentIdx === 27 && !block1Saved) {
      for (let i = 0; i <= 27; i++) {
        if (!isAnsweredAt(i)) {
          setValidationError(
            `Há questões sem resposta no Bloco 1 (P-Scale / ELOT). Direcionando para a questão ${i + 1}.`
          );
          navigateToIdx(i);
          return;
        }
      }
      saveCompletedBlock<PeapSavedBlocks, 'block1'>(userId, 'peap', 'block1', {
        pScale: pScaleAnswers,
        elot: elotAnswers,
      });
      setBlock1Saved(true);
      navigateToIdx(28);
      return;
    }

    if (currentIdx < PEAP_ITEMS.length - 1) {
      navigateToIdx(currentIdx + 1);
      return;
    }

    // Final item (63): validate Bloco 2 (indices 28..63)
    for (let i = 28; i < PEAP_ITEMS.length; i++) {
      if (!isAnsweredAt(i)) {
        setValidationError(
          `Há itens incompletos antes de finalizar. Direcionando para a questão ${i + 1}.`
        );
        navigateToIdx(i);
        return;
      }
    }

    const validation = validateCompletionTime(sessionMinSeconds);
    if (!validation.valid) {
      setLastElapsed(validation.elapsedSeconds);
      setLastMinReq(validation.minRequiredSeconds);
      setStatusModal('too_fast');
      return;
    }

    clearCompletedBlocks(userId, 'peap');
    onComplete({
      pScale: pScaleAnswers,
      elot: elotAnswers,
      pcq24: pcq24Answers,
      asq: asqAnswers,
    });
  };

  const handlePrev = () => {
    if (currentIdx > lockedBeforeIndex) {
      navigateToIdx(currentIdx - 1);
    }
  };

  useEffect(() => {
    if (!introAccepted || statusModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      const item = PEAP_ITEMS[currentIdx];
      if (!item) return;

      if (item.kind === 'pscale' && ['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handlePScaleAnswer(item.id, Number(e.key));
        return;
      }
      if (item.kind === 'elot' && ['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleElotAnswer(item.id, Number(e.key));
        return;
      }
      if (item.kind === 'asq' && ['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
        e.preventDefault();
        handleASQChange(item.id, asqFocusDim, Number(e.key));
        return;
      }
      if (item.kind === 'pcq24' && ['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        e.preventDefault();
        handlePCQ24Answer(item.id, Number(e.key));
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' && currentIdx > lockedBeforeIndex) {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [introAccepted, statusModal, currentIdx, lockedBeforeIndex, block1Saved, asqFocusDim, pScaleAnswers, elotAnswers, asqAnswers, pcq24Answers]);

  const handleRestartAfterBlockModal = () => {
    const latestSaved = loadCompletedBlocks<PeapSavedBlocks>(userId, 'peap');
    if (latestSaved.block1) {
      setAsqAnswers({});
      setPcq24Answers({});
      setCurrentIdx(28);
      setVisitedIndices(new Set([28]));
    } else {
      setPScaleAnswers({});
      setElotAnswers({});
      setAsqAnswers({});
      setPcq24Answers({});
      setCurrentIdx(0);
      setVisitedIndices(new Set([0]));
    }
    setStatusModal(null);
    resetTimer(sessionMaxSeconds);
  };

  const handleConfirmExit = () => {
    setStatusModal(null);
    setIntroAccepted(false);
    if (onCancel) onCancel();
  };

  if (!introAccepted) {
    return (
      <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
        <AssessmentHeader
          testTitle={peapConfig.title}
          subtitle={peapConfig.subtitle}
          currentStep={totalAnsweredCount}
          totalSteps={PEAP_ITEMS.length}
          maxSeconds={sessionMaxSeconds}
          timerActive={false}
          onExit={() => onCancel && onCancel()}
          accentColor={peapConfig.accentColor}
        />
        <AssessmentIntroCard
          config={peapConfig}
          participantName={participant.name}
          completedBlockLabels={block1Saved ? ['Bloco 1 (P-Scale + ELOT)'] : []}
          onStart={() => setIntroAccepted(true)}
          onCancel={() => onCancel && onCancel()}
        />
      </div>
    );
  }

  const currentItem = PEAP_ITEMS[currentIdx];
  const currentAnswered = isAnsweredAt(currentIdx);

  const stageLabel =
    currentItem.kind === 'pscale'
      ? 'Etapa 1 · Positividade (P-Scale)'
      : currentItem.kind === 'elot'
      ? 'Etapa 2 · Expectativas (ELOT)'
      : currentItem.kind === 'asq'
      ? 'Etapa 3 · Atribuições (ASQ)'
      : 'Etapa 4 · Capital Psicológico (PCQ-24)';

  return (
    <div
      ref={containerTopRef}
      className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors"
    >
      <AssessmentHeader
        testTitle={peapConfig.title}
        subtitle={peapConfig.subtitle}
        currentStep={totalAnsweredCount}
        totalSteps={PEAP_ITEMS.length}
        maxSeconds={sessionMaxSeconds}
        secondsLeft={secondsLeft}
        timerActive={timerActive}
        onExit={() => setStatusModal('confirm_exit')}
        accentColor={peapConfig.accentColor}
      />

      <AssessmentStatusModal
        status={statusModal}
        testTitle={peapConfig.title}
        elapsedSeconds={lastElapsed}
        minRequiredSeconds={lastMinReq}
        hasSavedBlocks={block1Saved}
        onRestart={handleRestartAfterBlockModal}
        onExit={handleConfirmExit}
        onResume={() => setStatusModal(null)}
      />

      <QuestionnaireShell
        title="PEAP — Mentalidade de Realização"
        subtitle={stageLabel}
        currentIndex={currentIdx + 1}
        totalItems={PEAP_ITEMS.length}
        categoryTag={currentIdx <= 27 ? 'Bloco Integrado 1 de 2' : 'Bloco Integrado 2 de 2'}
        participantName={participant.name}
        accentColor={peapConfig.accentColor}
        questionStatuses={questionStatuses}
        onJumpToQuestion={navigateToIdx}
        footerNav={
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIdx <= lockedBeforeIndex}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-all flex items-center gap-2 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Anterior</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className={`px-7 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                currentAnswered || currentIdx === PEAP_ITEMS.length - 1 || currentIdx === 27
                  ? 'bg-orange-600 hover:bg-orange-700 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {currentIdx === PEAP_ITEMS.length - 1 ? (
                <>
                  <span>Finalizar e Gerar Relatório PEAP</span>
                  <Send className="w-4 h-4" />
                </>
              ) : currentIdx === 27 && !block1Saved ? (
                <>
                  <span>Salvar Bloco 1 e Avançar</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>{currentAnswered ? 'Próxima Questão' : 'Pular / Próxima'}</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        }
      >
        {validationError && (
          <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800/80 p-3.5 rounded-xl text-amber-800 dark:text-amber-200 flex items-center gap-3 text-xs sm:text-sm font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{validationError}</span>
          </div>
        )}

        {/* ITEM KIND: P-SCALE OR ELOT (5-point Likert) */}
        {(currentItem.kind === 'pscale' || currentItem.kind === 'elot') && (() => {
          const selectedVal =
            currentItem.kind === 'pscale'
              ? pScaleAnswers[currentItem.id]
              : elotAnswers[currentItem.id];
          const onPick =
            currentItem.kind === 'pscale'
              ? (v: number) => handlePScaleAnswer(currentItem.id, v)
              : (v: number) => handleElotAnswer(currentItem.id, v);

          return (
            <div className="space-y-4 sm:space-y-5">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  <span>{stageLabel} · Questão {currentIdx + 1} de {PEAP_ITEMS.length}</span>
                  <span className="hidden sm:inline font-mono text-[11px] font-normal normal-case tracking-normal text-slate-400">
                    Atalhos: [1–5] · [← / →]
                  </span>
                </div>
                <h2 className="text-lg sm:text-2xl lg:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                  "{currentItem.text}"
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Escolha a alternativa que melhor descreve seu grau de concordância habitual de 1 a 5.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
                {LIKERT_OPTIONS.map((opt) => {
                  const sel = selectedVal === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onPick(opt.value)}
                      className={`py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-xs sm:text-sm font-bold transition-all flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 cursor-pointer ${
                        sel
                          ? 'bg-orange-600 text-white border-orange-600 shadow-lg scale-[1.01]'
                          : 'bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-orange-400 dark:hover:border-orange-500'
                      }`}
                    >
                      <span className="text-lg sm:text-2xl font-black">{opt.value}</span>
                      <span className="text-xs text-center leading-tight">{opt.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ITEM KIND: ASQ SITUATION (1 situation per screen, mental anchor without typing, desktop 3-col layout) */}
        {currentItem.kind === 'asq' && (() => {
          const currentAns = asqAnswers[currentItem.id] || {
            situationId: currentItem.id,
            internality: 0,
            stability: 0,
            globality: 0,
          };
          const isPositive = currentItem.situationType === 'POSITIVE';

          return (
            <div className="space-y-2.5 sm:space-y-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <div className="flex items-center gap-2">
                    <span>{stageLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className={isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                      {isPositive ? 'Situação Positiva' : 'Situação Negativa'}
                    </span>
                  </div>
                  <span className="hidden sm:inline font-mono text-[11px] font-normal normal-case tracking-normal text-slate-400">
                    Atalhos: [1–7] na dimensão destacada · [← / →]
                  </span>
                </div>
                <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                  {currentItem.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/50 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70 leading-snug">
                  &ldquo;{currentItem.text}&rdquo;
                </p>
              </div>

              {/* Âncora Mental da Causa Principal (sem digitação) */}
              <div className="px-3 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/50 flex items-start gap-2.5">
                <Brain className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-snug">
                  <strong className="text-slate-900 dark:text-white">Passo mental antes de marcar:</strong>{' '}
                  Imagine essa situação acontecendo com você e pense rapidamente na{' '}
                  <strong className="text-slate-900 dark:text-white">causa principal</strong> desse acontecimento. Com essa causa em mente, avalie nas 3 escalas abaixo (1 a 7):
                </p>
              </div>

              {/* Três Escalas de Avaliação Causal (1 a 7) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
                {/* Dimensão A: Internalidade */}
                <div
                  onClick={() => setAsqFocusDim('internality')}
                  className={`p-2.5 sm:p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                    asqFocusDim === 'internality'
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-400 dark:border-emerald-500 ring-1 ring-emerald-500/40'
                      : 'bg-slate-50/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-700/80'
                  }`}
                >
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">A) Internalidade:</span>{' '}
                    A causa se deve a algo sobre você ou a outras pessoas/circunstâncias?
                  </div>
                  <div className="space-y-1">
                    <div className="grid grid-cols-7 gap-1">
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleASQChange(currentItem.id, 'internality', num);
                          }}
                          className={`py-1.5 sm:py-2 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                            currentAns.internality === num
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 leading-tight gap-2">
                      <span>1 = Outras pessoas/circunstâncias</span>
                      <span className="text-right">7 = Totalmente a mim</span>
                    </div>
                  </div>
                </div>

                {/* Dimensão B: Estabilidade */}
                <div
                  onClick={() => setAsqFocusDim('stability')}
                  className={`p-2.5 sm:p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                    asqFocusDim === 'stability'
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-400 dark:border-emerald-500 ring-1 ring-emerald-500/40'
                      : 'bg-slate-50/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-700/80'
                  }`}
                >
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">B) Estabilidade:</span>{' '}
                    No futuro, em situação semelhante, essa causa estará presente de novo?
                  </div>
                  <div className="space-y-1">
                    <div className="grid grid-cols-7 gap-1">
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleASQChange(currentItem.id, 'stability', num);
                          }}
                          className={`py-1.5 sm:py-2 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                            currentAns.stability === num
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 leading-tight gap-2">
                      <span>1 = Nunca mais estará presente</span>
                      <span className="text-right">7 = Estará sempre presente</span>
                    </div>
                  </div>
                </div>

                {/* Dimensão C: Globalidade */}
                <div
                  onClick={() => setAsqFocusDim('globality')}
                  className={`p-2.5 sm:p-3 rounded-xl border transition-all flex flex-col justify-between gap-2 ${
                    asqFocusDim === 'globality'
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-400 dark:border-emerald-500 ring-1 ring-emerald-500/40'
                      : 'bg-slate-50/60 dark:bg-slate-800/30 border-slate-200 dark:border-slate-700/80'
                  }`}
                >
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">C) Globalidade:</span>{' '}
                    Essa causa influencia apenas esta situação ou outras áreas da sua vida?
                  </div>
                  <div className="space-y-1">
                    <div className="grid grid-cols-7 gap-1">
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleASQChange(currentItem.id, 'globality', num);
                          }}
                          className={`py-1.5 sm:py-2 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                            currentAns.globality === num
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 leading-tight gap-2">
                      <span>1 = Apenas esta situação</span>
                      <span className="text-right">7 = Todas as áreas da vida</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* ITEM KIND: PCQ-24 (6-point Likert) */}
        {currentItem.kind === 'pcq24' && (() => {
          const selectedVal = pcq24Answers[currentItem.id];
          return (
            <div className="space-y-4 sm:space-y-5">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  <span>{stageLabel} · {currentItem.dimensionName}</span>
                  <span className="hidden sm:inline font-mono text-[11px] font-normal normal-case tracking-normal text-slate-400">
                    Atalhos: [1–6] · [← / →]
                  </span>
                </div>
                <h2 className="text-lg sm:text-2xl lg:text-3xl font-black text-slate-900 dark:text-white leading-snug">
                  "{currentItem.text}"
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Escala de 6 pontos (1 = Discordo fortemente a 6 = Concordo fortemente).
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
                {PCQ24_LIKERT_OPTIONS.map((opt) => {
                  const sel = selectedVal === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handlePCQ24Answer(currentItem.id, opt.value)}
                      className={`py-2.5 px-2.5 sm:py-4 rounded-xl sm:rounded-2xl border-2 text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        sel
                          ? 'bg-violet-600 text-white border-violet-600 shadow-lg scale-[1.01]'
                          : 'bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-500'
                      }`}
                    >
                      <span className="text-lg sm:text-2xl font-black">{opt.value}</span>
                      <span className="text-[11px] text-center leading-tight">{opt.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </QuestionnaireShell>
    </div>
  );
};
