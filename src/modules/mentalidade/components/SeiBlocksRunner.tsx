import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  varkQuestions,
  kolbQuestions,
  gardnerQuestions,
  VarkModality,
  KolbDimension,
  likertScale,
} from '../../sei/data/quizData';
import {
  calculateVarkScores,
  determineVarkResult,
  calculateKolbScores,
  determineKolbResult,
  calculateGardnerScores,
  determineGardnerResult,
  localize,
} from '../../sei/lib/scoring';
import { MentalSeiData } from '../types/perfilMental';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';

interface SeiBlocksRunnerProps {
  participantName: string;
  accentColor: string;
  varkAnswers: (VarkModality | null)[];
  kolbAnswers: (KolbDimension | null)[];
  gardnerAnswers: (number | string | null)[];
  onChangeVark: (next: (VarkModality | null)[]) => void;
  onChangeKolb: (next: (KolbDimension | null)[]) => void;
  onChangeGardner: (next: (number | string | null)[]) => void;
  onBackToPerfilMental: () => void;
  onCompleteAll: (seiData: MentalSeiData) => void;
  disabled?: boolean;
}

export const SeiBlocksRunner: React.FC<SeiBlocksRunnerProps> = ({
  participantName,
  accentColor,
  varkAnswers,
  kolbAnswers,
  gardnerAnswers,
  onChangeVark,
  onChangeKolb,
  onChangeGardner,
  onBackToPerfilMental,
  onCompleteAll,
  disabled = false,
}) => {
  const totalSeiQuestions = 75; // 20 VARK + 20 Kolb + 35 Gardner
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blockStartRef = useRef<{ vark: number; kolb: number; gardner: number }>({
    vark: Date.now(),
    kolb: 0,
    gardner: 0,
  });
  const blockElapsedRef = useRef<{ vark: number; kolb: number }>({
    vark: 0,
    kolb: 0,
  });

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  const currentBlock = currentIndex < 20 ? 2 : currentIndex < 40 ? 3 : 4;
  const blockStartIdx = currentBlock === 2 ? 0 : currentBlock === 3 ? 20 : 40;
  const blockEndIdx = currentBlock === 2 ? 19 : currentBlock === 3 ? 39 : 74;
  const blockTotal = currentBlock === 4 ? 35 : 20;
  const blockPos = currentIndex - blockStartIdx + 1;

  const currentVarkQ = currentBlock === 2 ? varkQuestions[currentIndex] : null;
  const currentKolbQ = currentBlock === 3 ? kolbQuestions[currentIndex - 20] : null;
  const currentGardnerQ = currentBlock === 4 ? gardnerQuestions[currentIndex - 40] : null;

  const currentAnswer =
    currentBlock === 2
      ? varkAnswers[currentIndex]
      : currentBlock === 3
      ? kolbAnswers[currentIndex - 20]
      : gardnerAnswers[currentIndex - 40];

  const currentOptions = currentVarkQ?.options || currentKolbQ?.options || [];
  const seedId = currentVarkQ?.id || currentKolbQ?.id || 'seed';

  const shuffledOptions = useMemo(() => {
    if (!currentOptions || currentOptions.length === 0) return [];
    const opts = [...currentOptions];
    let seed = 0;
    for (let i = 0; i < seedId.length; i++) {
      seed = (seed << 5) - seed + seedId.charCodeAt(i);
      seed |= 0;
    }
    for (let i = opts.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i + 1));
      const tmp = opts[i];
      opts[i] = opts[j];
      opts[j] = tmp;
    }
    return opts;
  }, [currentOptions, seedId]);

  const isAnsweredAt = (idx0: number) => {
    if (idx0 < 20) return varkAnswers[idx0] !== null;
    if (idx0 < 40) return kolbAnswers[idx0 - 20] !== null;
    return gardnerAnswers[idx0 - 40] !== null;
  };

  const questionStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        totalSeiQuestions,
        currentIndex,
        visitedIndices,
        isAnsweredAt,
        blockStartIdx
      ),
    [currentIndex, visitedIndices, varkAnswers, kolbAnswers, gardnerAnswers, blockStartIdx]
  );

  const jumpTo = (targetIdx: number) => {
    if (targetIdx < blockStartIdx || targetIdx > blockEndIdx) return;
    clearAdvanceTimer();
    setValidationNotice(null);
    setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, targetIdx));
    setCurrentIndex(targetIdx);
  };

  const scheduleNext = (targetIdx: number) => {
    clearAdvanceTimer();
    advanceTimerRef.current = setTimeout(() => {
      setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, targetIdx));
      setCurrentIndex(targetIdx);
      advanceTimerRef.current = null;
    }, 180);
  };

  const handleSelectVark = (tag: VarkModality) => {
    setValidationNotice(null);
    const next = [...varkAnswers];
    next[currentIndex] = tag;
    onChangeVark(next);
    if (currentIndex < 19) scheduleNext(currentIndex + 1);
  };

  const handleSelectKolb = (tag: KolbDimension) => {
    setValidationNotice(null);
    const next = [...kolbAnswers];
    next[currentIndex - 20] = tag;
    onChangeKolb(next);
    if (currentIndex < 39) scheduleNext(currentIndex + 1);
  };

  const handleSelectGardner = (val: number | string) => {
    setValidationNotice(null);
    const next = [...gardnerAnswers];
    next[currentIndex - 40] = val;
    onChangeGardner(next);
    if (currentIndex < totalSeiQuestions - 1) scheduleNext(currentIndex + 1);
  };

  const handleNext = () => {
    clearAdvanceTimer();
    setValidationNotice(null);

    if (currentIndex === 19) {
      const missing = varkAnswers.findIndex((a) => a === null);
      if (missing >= 0) {
        setValidationNotice(
          `Há questões sem resposta no Bloco 2 (VARK). Direcionamos você para a questão ${missing + 1}.`
        );
        jumpTo(missing);
        return;
      }
      blockElapsedRef.current.vark = Math.max(
        1,
        Math.round((Date.now() - blockStartRef.current.vark) / 1000)
      );
      blockStartRef.current.kolb = Date.now();
      setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, 20));
      setCurrentIndex(20);
      return;
    }

    if (currentIndex === 39) {
      const missing = kolbAnswers.findIndex((a) => a === null);
      if (missing >= 0) {
        setValidationNotice(
          `Há questões sem resposta no Bloco 3 (Kolb). Direcionamos você para a questão ${missing + 1}.`
        );
        jumpTo(20 + missing);
        return;
      }
      blockElapsedRef.current.kolb = Math.max(
        1,
        Math.round((Date.now() - (blockStartRef.current.kolb || Date.now())) / 1000)
      );
      blockStartRef.current.gardner = Date.now();
      setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, 40));
      setCurrentIndex(40);
      return;
    }

    if (currentIndex === totalSeiQuestions - 1) {
      const missing = gardnerAnswers.findIndex((a) => a === null);
      if (missing >= 0) {
        setValidationNotice(
          `Há questões sem resposta no Bloco 4 (Gardner). Direcionamos você para a questão ${missing + 1}.`
        );
        jumpTo(40 + missing);
        return;
      }

      const gardnerElapsed = Math.max(
        1,
        Math.round((Date.now() - (blockStartRef.current.gardner || Date.now())) / 1000)
      );
      const varkScores = calculateVarkScores(varkAnswers);
      const varkKey = determineVarkResult(varkScores);
      const kolbScores = calculateKolbScores(kolbAnswers);
      const kolbKey = determineKolbResult(kolbScores);
      const gardnerScores = calculateGardnerScores(gardnerAnswers, gardnerQuestions);
      const gardnerKeys = determineGardnerResult(gardnerScores);

      onCompleteAll({
        varkKey,
        varkScores,
        kolbKey,
        kolbScores,
        gardnerKeys,
        gardnerScores,
        timings: {
          varkSeconds: blockElapsedRef.current.vark || 60,
          kolbSeconds: blockElapsedRef.current.kolb || 60,
          gardnerSeconds: gardnerElapsed,
          totalSeconds:
            (blockElapsedRef.current.vark || 60) +
            (blockElapsedRef.current.kolb || 60) +
            gardnerElapsed,
        },
      });
      return;
    }

    setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, currentIndex + 1));
    setCurrentIndex((prev) => Math.min(prev + 1, totalSeiQuestions - 1));
  };

  const handleBack = () => {
    clearAdvanceTimer();
    setValidationNotice(null);
    if (currentIndex === 0) {
      onBackToPerfilMental();
      return;
    }
    if (currentIndex === 20) {
      setCurrentIndex(19);
      return;
    }
    if (currentIndex === 40) {
      setCurrentIndex(39);
      return;
    }
    setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, currentIndex - 1));
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      const upper = e.key.toUpperCase();
      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(upper);

      if (currentBlock === 2 || currentBlock === 3) {
        if (letterIdx !== -1 && shuffledOptions[letterIdx]) {
          e.preventDefault();
          const chosen = shuffledOptions[letterIdx];
          if (currentBlock === 2) handleSelectVark(chosen.tag as VarkModality);
          else handleSelectKolb(chosen.tag as KolbDimension);
          return;
        }
      } else if (currentBlock === 4 && currentGardnerQ) {
        if ('options' in currentGardnerQ && Array.isArray(currentGardnerQ.options)) {
          if (letterIdx !== -1 && currentGardnerQ.options[letterIdx]) {
            e.preventDefault();
            handleSelectGardner(currentGardnerQ.options[letterIdx].id);
            return;
          }
        } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
          e.preventDefault();
          handleSelectGardner(Number(e.key));
          return;
        }
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    disabled,
    currentIndex,
    currentBlock,
    shuffledOptions,
    currentGardnerQ,
    varkAnswers,
    kolbAnswers,
    gardnerAnswers,
  ]);

  const categoryLabel =
    currentBlock === 2
      ? 'Bloco 2 · SEI Sensorial (VARK)'
      : currentBlock === 3
      ? 'Bloco 3 · SEI Experiencial (Kolb)'
      : 'Bloco 4 · SEI Inteligências Múltiplas (Gardner)';

  return (
    <QuestionnaireShell
      title={`Bloco ${currentBlock} de 4 (${blockPos}/${blockTotal})`}
      subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
      currentIndex={currentIndex + 1}
      totalItems={totalSeiQuestions}
      categoryTag={categoryLabel}
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={jumpTo}
      footerNav={
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{currentIndex === 0 ? 'Voltar ao Bloco 1' : 'Anterior'}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className={`inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer whitespace-nowrap shrink-0 ${
              currentAnswer !== null
                ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {currentIndex === totalSeiQuestions - 1 && <Sparkles className="w-4 h-4" />}
            <span>
              {currentIndex === totalSeiQuestions - 1
                ? 'Concluir Avaliação Integrada'
                : currentIndex === 19 || currentIndex === 39
                ? 'Avançar Próximo Bloco'
                : currentAnswer !== null
                ? 'Próxima Pergunta'
                : 'Pular / Próxima'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      }
    >
      {validationNotice && (
        <div className="p-3 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{validationNotice}</span>
        </div>
      )}

      {(currentBlock === 2 || currentBlock === 3) && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Bloco {currentBlock} · Questão {blockPos} de {blockTotal} · Escolha 1 alternativa
            </span>
            <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
              Atalhos: [A–D] · [← / →]
            </span>
          </div>

          <h2 className="text-lg sm:text-xl lg:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug">
            {localize((currentVarkQ || currentKolbQ)!.prompt, 'pt')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
            {shuffledOptions.map((option, idx) => {
              const isSelected = currentAnswer === option.tag;
              const letter = ['A', 'B', 'C', 'D'][idx];

              return (
                <button
                  key={option.id || idx}
                  type="button"
                  onClick={() =>
                    currentBlock === 2
                      ? handleSelectVark(option.tag as VarkModality)
                      : handleSelectKolb(option.tag as KolbDimension)
                  }
                  className={`w-full text-left p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all duration-150 flex items-center justify-between group cursor-pointer ${
                    isSelected
                      ? 'border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/35 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3 flex-1 pr-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs transition-colors ${
                        isSelected
                          ? 'bg-cyan-600 text-white shadow-sm'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {letter}
                    </div>
                    <span
                      className={`text-xs sm:text-sm leading-snug ${
                        isSelected
                          ? 'font-bold text-slate-900 dark:text-white'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {localize(option.text, 'pt')}
                    </span>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}

      {currentBlock === 4 && currentGardnerQ && (
        <>
          {'options' in currentGardnerQ && Array.isArray(currentGardnerQ.options) ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <span className="flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Análise Situacional · Escolha 1 opção</span>
                </span>
                <span className="hidden sm:inline font-mono text-[11px] font-normal normal-case tracking-normal text-slate-400">
                  Atalhos: [A–D] · [← / →]
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
                {localize(currentGardnerQ.prompt, 'pt')}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {currentGardnerQ.options.map((opt, optIdx) => {
                  const optionLetter = String.fromCharCode(65 + optIdx);
                  const isSelected = currentAnswer === opt.id || currentAnswer === opt.tag;

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectGardner(opt.id)}
                      className={`w-full p-3.5 rounded-xl sm:rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                        isSelected
                          ? 'border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/35 text-slate-900 dark:text-white font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 pr-2">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-cyan-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {optionLetter}
                        </div>
                        <span className="text-xs sm:text-sm font-medium leading-snug">
                          {localize(opt.text, 'pt')}
                        </span>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0 ml-1" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Bloco 4 · Questão {blockPos} de {blockTotal} · Escala de 1 a 5
                </span>
                <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
                  Atalhos: [1–5] · [← / →]
                </span>
              </div>

              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
                &ldquo;{localize(currentGardnerQ.prompt, 'pt')}&rdquo;
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
                {[1, 2, 3, 4, 5].map((num) => {
                  const isSelected = currentAnswer === num;
                  const labelObj = (likertScale.labels as any)[num];
                  const labelText = localize(labelObj, 'pt');

                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleSelectGardner(num)}
                      className={`w-full py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 transition-all flex flex-row sm:flex-col items-center justify-between sm:justify-center text-center cursor-pointer ${
                        isSelected
                          ? 'border-cyan-500 bg-cyan-50/70 dark:bg-cyan-950/35 text-slate-900 dark:text-white font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 sm:flex-col sm:gap-1.5">
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs sm:text-sm transition-colors ${
                            isSelected
                              ? 'bg-cyan-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {num}
                        </div>
                        <span className="text-xs sm:text-[11px] leading-tight text-left sm:text-center font-medium">
                          {labelText}
                        </span>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 sm:mt-0.5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </QuestionnaireShell>
  );
};
