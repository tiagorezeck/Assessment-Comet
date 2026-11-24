import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Question } from '../types/bigfive';
import { CHOICES_PT_BR } from '../data/bigfiveData';

interface TestScreenProps {
  questions: Question[];
  answers: Record<string, number>;
  currentIndex: number;
  onIndexChange: (idx: number) => void;
  onAnswer: (questionId: string, score: number) => void;
  onComplete: () => void;
  disabled?: boolean;
}

export const TestScreen: React.FC<TestScreenProps> = ({
  questions,
  answers,
  currentIndex,
  onIndexChange,
  onAnswer,
  onComplete,
  disabled = false,
}) => {
  const [validationAlert, setValidationAlert] = useState<string | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalQuestions = questions.length;
  const safeIdx = Math.max(0, Math.min(currentIndex, totalQuestions - 1));
  const question = questions[safeIdx];
  const selectedValue = answers[question.id];
  const answeredCount = Object.keys(answers).length;

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const goTo = (nextIdx: number) => {
    setValidationAlert(null);
    onIndexChange(Math.max(0, Math.min(totalQuestions - 1, nextIdx)));
  };

  const selectAndAdvance = (score: number) => {
    onAnswer(question.id, score);
    setValidationAlert(null);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (safeIdx < totalQuestions - 1) {
      advanceTimerRef.current = setTimeout(() => {
        goTo(safeIdx + 1);
      }, 180);
    }
  };

  const handleNext = () => {
    if (safeIdx < totalQuestions - 1) {
      goTo(safeIdx + 1);
    } else {
      const firstUnansweredIndex = questions.findIndex((q) => answers[q.id] === undefined);
      if (firstUnansweredIndex !== -1) {
        goTo(firstUnansweredIndex);
        setValidationAlert(
          `Questão ${firstUnansweredIndex + 1} de ${totalQuestions} pendente. Responda para concluir.`
        );
        return;
      }
      onComplete();
    }
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        selectAndAdvance(parseInt(e.key, 10));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' && safeIdx > 0) {
        e.preventDefault();
        goTo(safeIdx - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, safeIdx, question.id, totalQuestions, answers]);

  return (
    <div className="flex-1 flex flex-col justify-between gap-6">
      {validationAlert && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{validationAlert}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationAlert(null)}
            className="text-amber-700 dark:text-amber-300 font-bold text-xs cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Single Question Prompt */}
      <div className="space-y-3.5 sm:space-y-4 my-auto">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-mono tracking-wider uppercase">
            Questão {question.num} de {totalQuestions}
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
              Atalhos: [1–5] · [← / →]
            </span>
            {selectedValue !== undefined && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-200/70 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Respondida
              </span>
            )}
          </div>
        </div>

        <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
          "{question.text}"
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3 pt-1">
          {CHOICES_PT_BR.map((choice) => {
            const isSelected = selectedValue === choice.value;

            let activeClasses = '';
            let badgeColor = '';
            if (choice.value === 1) {
              activeClasses =
                'bg-rose-50 dark:bg-rose-950/80 border-rose-500 text-rose-900 dark:text-rose-200 ring-2 ring-rose-400/40';
              badgeColor = 'bg-rose-500 text-white';
            } else if (choice.value === 2) {
              activeClasses =
                'bg-amber-50 dark:bg-amber-950/80 border-amber-500 text-amber-900 dark:text-amber-200 ring-2 ring-amber-400/40';
              badgeColor = 'bg-amber-500 text-white';
            } else if (choice.value === 3) {
              activeClasses =
                'bg-slate-200/80 dark:bg-slate-700 border-slate-500 text-slate-900 dark:text-slate-100 ring-2 ring-slate-400/40';
              badgeColor = 'bg-slate-600 text-white';
            } else if (choice.value === 4) {
              activeClasses =
                'bg-sky-50 dark:bg-sky-950/80 border-sky-500 text-sky-900 dark:text-sky-200 ring-2 ring-sky-400/40';
              badgeColor = 'bg-sky-500 text-white';
            } else {
              activeClasses =
                'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-500 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-400/40';
              badgeColor = 'bg-emerald-500 text-white';
            }

            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => selectAndAdvance(choice.value)}
                className={`relative flex sm:flex-col items-center justify-between sm:justify-center py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-xs sm:text-sm font-semibold text-center transition-all cursor-pointer group select-none ${
                  isSelected
                    ? `${activeClasses} shadow-md font-bold scale-[1.02]`
                    : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-500 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-mono font-bold shrink-0 mb-0 sm:mb-1.5 transition ${
                    isSelected
                      ? badgeColor
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {choice.value}
                </span>

                <span className="leading-tight px-1 flex-1 sm:flex-initial text-left sm:text-center">
                  {choice.text}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation */}
      <div className="pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => safeIdx > 0 && goTo(safeIdx - 1)}
          disabled={safeIdx === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition-all cursor-pointer ${
            safeIdx === totalQuestions - 1 && answeredCount === totalQuestions
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-violet-600 hover:bg-violet-700'
          }`}
        >
          <span>
            {safeIdx === totalQuestions - 1
              ? 'Concluir e Ver Resultados'
              : selectedValue !== undefined
              ? 'Próxima Pergunta'
              : 'Pular / Próxima'}
          </span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
