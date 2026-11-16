/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  AlertCircle,
  Send,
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
  const containerTopRef = useRef<HTMLDivElement>(null);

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
        a.causeText &&
        a.causeText.trim() !== '' &&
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

  const navigateToIdx = (nextIdx: number) => {
    if (nextIdx < lockedBeforeIndex || nextIdx >= PEAP_ITEMS.length) return;
    setValidationError(null);
    setVisitedIndices((prev) => markVisitedRange(prev, currentIdx, nextIdx));
    setCurrentIdx(nextIdx);
  };

  const handlePScaleAnswer = (questionId: number, val: number) => {
    setPScaleAnswers((prev) => ({ ...prev, [questionId]: val }));
    setValidationError(null);
    if (currentIdx < 27) {
      setTimeout(() => navigateToIdx(currentIdx + 1), 180);
    }
  };

  const handleElotAnswer = (questionId: number, val: number) => {
    setElotAnswers((prev) => ({ ...prev, [questionId]: val }));
    setValidationError(null);
    if (currentIdx < 27) {
      setTimeout(() => navigateToIdx(currentIdx + 1), 180);
    }
  };

  const handleASQChange = (
    situationId: number,
    field: keyof ASQUserAnswer,
    val: string | number
  ) => {
    setAsqAnswers((prev) => {
      const current = prev[situationId] || {
        situationId,
        causeText: '',
        internality: 0,
        stability: 0,
        globality: 0,
      };
      return {
        ...prev,
        [situationId]: {
          ...current,
          situationId,
          [field]: val,
        },
      };
    });
    setValidationError(null);
  };

  const handlePCQ24Answer = (questionId: number, val: number) => {
    setPcq24Answers((prev) => ({ ...prev, [questionId]: val }));
    setValidationError(null);
    if (currentIdx < PEAP_ITEMS.length - 1) {
      setTimeout(() => navigateToIdx(currentIdx + 1), 180);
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
                <div className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  {stageLabel} · Questão {currentIdx + 1} de {PEAP_ITEMS.length}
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

        {/* ITEM KIND: ASQ SITUATION (1 situation per screen, desktop 3-col layout) */}
        {currentItem.kind === 'asq' && (() => {
          const currentAns = asqAnswers[currentItem.id] || {
            situationId: currentItem.id,
            causeText: '',
            internality: 0,
            stability: 0,
            globality: 0,
          };
          const isPositive = currentItem.situationType === 'POSITIVE';

          return (
            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <span>{stageLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isPositive ? 'Evento Favorável' : 'Desafio / Obstáculo'}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-tight">
                  {currentItem.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 px-3 py-2 rounded-xl border border-slate-200/70 dark:border-slate-700/70 leading-snug">
                  "{currentItem.text}"
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  1. Qual seria a CAUSA PRINCIPAL desta situação para você?
                </label>
                <input
                  type="text"
                  value={currentAns.causeText}
                  onChange={(e) => handleASQChange(currentItem.id, 'causeText', e.target.value)}
                  placeholder="Ex: Minha dedicação continuada / Instabilidade de prazos na equipe"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Internalidade (1 = Externo · 7 = Totalmente a mim)
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleASQChange(currentItem.id, 'internality', num)}
                        className={`py-1.5 sm:py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                          currentAns.internality === num
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Estabilidade (1 = Nunca mais · 7 = Sempre presente)
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleASQChange(currentItem.id, 'stability', num)}
                        className={`py-1.5 sm:py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                          currentAns.stability === num
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Globalidade (1 = Pontual · 7 = Todas as áreas)
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleASQChange(currentItem.id, 'globality', num)}
                        className={`py-1.5 sm:py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                          currentAns.globality === num
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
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
                <div className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  {stageLabel} · {currentItem.dimensionName}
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
