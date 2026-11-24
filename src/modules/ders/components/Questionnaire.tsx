import React, { useState, useEffect, useRef } from 'react';
import { DERS36_ITEMS, SCALE_ANCHORS } from '../data/dersData';
import { DERSResults } from '../types/ders';
import { calculateDERS36 } from '../utils/scoring';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Sparkles,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';

interface QuestionnaireProps {
  onComplete: (results: DERSResults) => void;
  answers?: Record<number, number>;
  onChangeAnswers?: (next: Record<number, number>) => void;
  initialAnswers?: Record<number, number>;
  participantName?: string;
  accentColor?: string;
  resetKey?: number;
  disabled?: boolean;
}

export const Questionnaire: React.FC<QuestionnaireProps> = ({
  onComplete,
  answers: controlledAnswers,
  onChangeAnswers,
  initialAnswers = {},
  participantName,
  accentColor = '#14B8A6',
  resetKey = 0,
  disabled = false,
}) => {
  const [internalAnswers, setInternalAnswers] = useState<Record<number, number>>(initialAnswers);
  const answers = controlledAnswers !== undefined ? controlledAnswers : internalAnswers;
  const setAnswers = (next: Record<number, number>) => {
    if (onChangeAnswers) onChangeAnswers(next);
    else setInternalAnswers(next);
  };

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [validationError, setValidationError] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  useEffect(() => {
    clearAdvanceTimer();
    setCurrentIndex(0);
    setVisitedIndices(new Set([0]));
    setValidationError(null);
  }, [resetKey]);

  const navigateToIndex = (nextIdx: number) => {
    clearAdvanceTimer();
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentIndex(nextIdx);
  };

  const totalItemsCount = DERS36_ITEMS.length;
  const answeredCount = DERS36_ITEMS.filter((it) => answers[it.id] >= 1).length;
  const isComplete = answeredCount === totalItemsCount;
  const currentItem = DERS36_ITEMS[currentIndex];
  const isCurrentAnswered = answers[currentItem.id] >= 1;

  const handleSelectAnswer = (itemId: number, value: number) => {
    const updated = { ...answers, [itemId]: value };
    setAnswers(updated);
    setValidationError(null);
    clearAdvanceTimer();

    if (currentIndex < DERS36_ITEMS.length - 1) {
      const target = currentIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

  const handleClear = () => {
    clearAdvanceTimer();
    setAnswers({});
    setCurrentIndex(0);
    setVisitedIndices(new Set([0]));
    setValidationError(null);
  };

  const handleSubmit = () => {
    const firstMissingIdx = DERS36_ITEMS.findIndex((it) => !(answers[it.id] >= 1));
    if (firstMissingIdx !== -1) {
      const missingCount = totalItemsCount - answeredCount;
      setValidationError(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissingIdx + 1}.`
      );
      navigateToIndex(firstMissingIdx);
      return;
    }
    setValidationError(null);
    const results = calculateDERS36(answers);
    onComplete(results);
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectAnswer(currentItem.id, Number(e.key));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < DERS36_ITEMS.length - 1) navigateToIndex(currentIndex + 1);
        else handleSubmit();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        navigateToIndex(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIndex, currentItem.id, answers]);

  const questionStatuses = buildQuestionStatuses(
    totalItemsCount,
    currentIndex,
    visitedIndices,
    (idx) => {
      const it = DERS36_ITEMS[idx];
      return it ? answers[it.id] >= 1 : false;
    }
  );

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => navigateToIndex(Math.max(0, currentIndex - 1))}
        disabled={currentIndex === 0}
        className="px-3.5 sm:px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 disabled:opacity-40 hover:text-slate-900 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Anterior</span>
      </button>

      {currentIndex < DERS36_ITEMS.length - 1 ? (
        <button
          type="button"
          onClick={() => navigateToIndex(Math.min(DERS36_ITEMS.length - 1, currentIndex + 1))}
          className="px-5 sm:px-6 py-2 text-xs font-bold text-white bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span>{isCurrentAnswered ? 'Próxima Questão' : 'Pular / Próxima'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleSubmit}
          className={`px-5 sm:px-6 py-2 text-xs font-extrabold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
            isComplete
              ? 'text-slate-950 bg-teal-400 hover:bg-teal-300'
              : 'text-white bg-teal-600 hover:bg-teal-500'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Gerar Análise Completa DERS-36</span>
        </button>
      )}
    </div>
  );

  return (
    <QuestionnaireShell
      title="DERS-36 — Regulação Emocional"
      subtitle="ESCALA DE DIFICULDADES NA REGULAÇÃO EMOCIONAL (GRATZ & ROEMER, 2004)"
      currentIndex={currentIndex + 1}
      totalItems={totalItemsCount}
      categoryTag={`${currentItem.subscaleName}${currentItem.isReversed ? ' · Item Invertido' : ''}`}
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        setValidationError(null);
        navigateToIndex(idx);
      }}
      footerNav={footerNav}
    >
      {/* Auxiliary Meta Bar (Reversed Tag / Shortcuts / Clear) */}
      <div className="flex flex-wrap items-center justify-between gap-2 min-h-[20px]">
        <div className="flex items-center gap-2">
          {currentItem.isReversed && (
            <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-mono rounded-lg inline-flex items-center gap-1">
              <RotateCcw className="w-3 h-3" />
              Item Invertido
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
            Atalhos: [1–5] · [← / →]
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="px-2 py-1 text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 font-medium transition-colors cursor-pointer"
              title="Limpar respostas atuais"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reiniciar respostas</span>
            </button>
          )}
        </div>
      </div>

      {validationError && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="space-y-3 sm:space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            "{currentItem.text}"
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {currentItem.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3 pt-1">
          {SCALE_ANCHORS.map((anchor) => {
            const isSelected = answers[currentItem.id] === anchor.value;
            return (
              <button
                type="button"
                key={anchor.value}
                onClick={() => handleSelectAnswer(currentItem.id, anchor.value)}
                className={`py-2.5 px-3.5 sm:py-3.5 sm:px-3.5 rounded-xl sm:rounded-2xl border-2 text-left transition-all flex sm:flex-col items-center sm:items-stretch justify-between sm:space-y-2.5 gap-2.5 sm:gap-0 group cursor-pointer ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-950/40 ring-2 ring-teal-500/25 text-slate-900 dark:text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs font-mono shrink-0 ${
                      isSelected
                        ? 'bg-teal-500 text-white'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {anchor.value}
                  </span>
                  {isSelected && <Check className="hidden sm:block w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />}
                </div>

                <div className="flex-1 sm:flex-initial">
                  <span className="block text-xs sm:text-sm font-bold leading-tight text-slate-900 dark:text-white">
                    {anchor.label}
                  </span>
                  <span className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 sm:mt-1">
                    {anchor.percentage}
                  </span>
                </div>

                {isSelected && <Check className="sm:hidden w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </QuestionnaireShell>
  );
};
