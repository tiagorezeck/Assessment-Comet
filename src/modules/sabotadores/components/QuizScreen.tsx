import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ALL_QUESTIONS, RATING_SCALE, QuizQuestionItem } from '../data/saboteurs';
import { ArrowLeft, ArrowRight, Check, AlertTriangle } from 'lucide-react';

interface QuizScreenProps {
  answers: (number | null)[];
  currentIdx?: number;
  onIndexChange?: (idx: number) => void;
  onAnswer: (index: number, val: number) => void;
  onComplete: () => void;
  onExit: () => void;
  disabled?: boolean;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  answers,
  currentIdx: controlledIdx,
  onIndexChange,
  onAnswer,
  onComplete,
  disabled = false,
}) => {
  const [internalIdx, setInternalIdx] = useState<number>(0);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const currentIdx = controlledIdx !== undefined ? controlledIdx : internalIdx;
  const setCurrentIdx = useCallback(
    (updater: number | ((prev: number) => number)) => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      const next = typeof updater === 'function' ? updater(currentIdx) : updater;
      if (onIndexChange) onIndexChange(next);
      else setInternalIdx(next);
    },
    [currentIdx, onIndexChange]
  );

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const totalQuestions = ALL_QUESTIONS.length;
  const currentQ: QuizQuestionItem = ALL_QUESTIONS[currentIdx];
  const selectedAnswer = answers[currentIdx];

  const handleSelect = useCallback(
    (val: number) => {
      onAnswer(currentIdx, val);
      setValidationNotice(null);
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      if (currentIdx < totalQuestions - 1) {
        const target = currentIdx + 1;
        advanceTimerRef.current = window.setTimeout(() => {
          if (onIndexChange) onIndexChange(target);
          else setInternalIdx(target);
          advanceTimerRef.current = null;
        }, 180);
      }
    },
    [currentIdx, totalQuestions, onAnswer, onIndexChange]
  );

  const handleAttemptComplete = useCallback(() => {
    const firstMissingIdx = answers.findIndex((a) => a === null);
    if (firstMissingIdx !== -1) {
      const missingCount = answers.filter((a) => a === null).length;
      setValidationNotice(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissingIdx + 1}.`
      );
      setCurrentIdx(firstMissingIdx);
      return;
    }
    setValidationNotice(null);
    onComplete();
  }, [answers, onComplete, setCurrentIdx]);

  const handleNext = useCallback(() => {
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      handleAttemptComplete();
    }
  }, [currentIdx, totalQuestions, handleAttemptComplete, setCurrentIdx]);

  const handleBack = useCallback(() => {
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    }
  }, [currentIdx, setCurrentIdx]);

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        const val = parseInt(e.key, 10);
        handleSelect(val);
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, handleSelect, handleNext, handleBack]);

  return (
    <div className="flex-1 flex flex-col justify-between gap-3 sm:gap-4 select-none relative">
      <div className="space-y-2.5 sm:space-y-4">
        {validationNotice && (
          <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{validationNotice}</span>
          </div>
        )}

        {/* Compact Header info */}
        <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-amber-700 dark:text-amber-300">
            {currentQ.saboteurName} · Item {currentQ.questionIndex + 1}/5
          </span>
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
            Atalhos: [1–5] · [← / →]
          </span>
        </div>

        {/* Question Statement */}
        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
          "{currentQ.text}"
        </h2>

        {/* 5-Option Likert Grid */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Com que frequência esse pensamento ou atitude se aplica a você?</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
            {RATING_SCALE.map((scaleItem) => {
              const isSelected = selectedAnswer === scaleItem.val;
              return (
                <button
                  key={scaleItem.val}
                  type="button"
                  onClick={() => handleSelect(scaleItem.val)}
                  className={`w-full py-2.5 px-3.5 sm:py-3.5 sm:px-3 rounded-xl sm:rounded-2xl border-2 transition-all text-left sm:text-center flex sm:flex-col items-center justify-between sm:justify-center cursor-pointer group relative ${
                    isSelected
                      ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/50 ring-2 ring-amber-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-amber-400 dark:hover:border-amber-500'
                  }`}
                >
                  <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm tabular-nums transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-amber-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {scaleItem.val}
                    </span>

                    <div>
                      <div
                        className={`text-xs sm:text-sm font-semibold leading-tight ${
                          isSelected
                            ? 'text-amber-950 dark:text-amber-100'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {scaleItem.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-tight hidden lg:block">
                        {scaleItem.hint}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="hidden sm:flex absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-amber-600 text-white items-center justify-center shadow-xs">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Navigation & Controls */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 gap-3">
        <button
          type="button"
          onClick={handleBack}
          disabled={currentIdx === 0}
          className="px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className={`px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all flex items-center gap-2 shadow-md cursor-pointer ${
            currentIdx === totalQuestions - 1
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-amber-600 hover:bg-amber-500 text-white'
          }`}
        >
          <span>
            {currentIdx === totalQuestions - 1
              ? 'Ver Meus Resultados'
              : selectedAnswer !== null
              ? 'Próxima Pergunta'
              : 'Pular / Próxima'}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
