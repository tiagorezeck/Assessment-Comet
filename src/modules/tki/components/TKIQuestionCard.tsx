import React, { useEffect } from 'react';
import { TKIQuestionItem } from '../types/tki';
import { Sparkles } from 'lucide-react';

interface TKIQuestionCardProps {
  question: TKIQuestionItem;
  questionIndex: number;
  totalQuestions: number;
  selectedOption?: 'A' | 'B';
  onSelectOption: (questionId: number, option: 'A' | 'B') => void;
  onPrevious: () => void;
  onNext: () => void;
  onSubmit: () => void;
  canSubmit: boolean;
  hideNavigation?: boolean;
  disabled?: boolean;
}

export const TKIQuestionCard: React.FC<TKIQuestionCardProps> = ({
  question,
  questionIndex,
  totalQuestions,
  selectedOption,
  onSelectOption,
  onPrevious,
  onNext,
  hideNavigation = false,
  disabled = false,
}) => {
  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const upper = e.key.toUpperCase();
      if (upper === 'A') {
        e.preventDefault();
        onSelectOption(question.id, 'A');
      } else if (upper === 'B') {
        e.preventDefault();
        onSelectOption(question.id, 'B');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrevious();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, question.id, onSelectOption, onPrevious, onNext]);

  return (
    <div className="w-full space-y-3.5 sm:space-y-4 select-none">
      {/* Prompt Instruction */}
      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Questão {questionIndex + 1} de {totalQuestions} · Escolha Forçada (A ou B)
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Atalhos: Teclas [A] / [B] · [← / →]</span>
          </span>
        </div>
        <h3 className="text-base sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
          Diante de uma discordância ou conflito de interesses no ambiente profissional, qual destas afirmações melhor expressa a sua reação habitual?
        </h3>
      </div>

      {/* Two Choice Cards (A & B) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
        {/* Option A */}
        <button
          type="button"
          onClick={() => onSelectOption(question.id, 'A')}
          className={`p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between text-left group ${
            selectedOption === 'A'
              ? 'bg-violet-50 dark:bg-violet-950/40 border-violet-600 shadow-md ring-2 ring-violet-500/20'
              : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-500 hover:bg-violet-50/40 dark:hover:bg-violet-950/20'
          }`}
        >
          <div className="space-y-2 w-full">
            <div className="flex items-center justify-between">
              <span
                className={`px-2.5 py-0.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedOption === 'A'
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-violet-100 dark:group-hover:bg-violet-950 group-hover:text-violet-700 dark:group-hover:text-violet-300'
                }`}
              >
                Opção A
              </span>
              <span className="hidden sm:inline text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Atalho: [A]
              </span>
            </div>
            <p className="text-xs sm:text-base text-slate-800 dark:text-slate-100 font-semibold leading-snug">
              {question.options.A.text}
            </p>
          </div>

          <div className="pt-2.5 w-full flex items-center justify-end">
            <div
              className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedOption === 'A'
                  ? 'border-violet-600 bg-violet-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-transparent group-hover:border-violet-400'
              }`}
            >
              {selectedOption === 'A' && <span className="text-xs font-bold">✓</span>}
            </div>
          </div>
        </button>

        {/* Option B */}
        <button
          type="button"
          onClick={() => onSelectOption(question.id, 'B')}
          className={`p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between text-left group ${
            selectedOption === 'B'
              ? 'bg-violet-50 dark:bg-violet-950/40 border-violet-600 shadow-md ring-2 ring-violet-500/20'
              : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-500 hover:bg-violet-50/40 dark:hover:bg-violet-950/20'
          }`}
        >
          <div className="space-y-2 w-full">
            <div className="flex items-center justify-between">
              <span
                className={`px-2.5 py-0.5 rounded-lg text-xs font-bold transition-colors ${
                  selectedOption === 'B'
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-violet-100 dark:group-hover:bg-violet-950 group-hover:text-violet-700 dark:group-hover:text-violet-300'
                }`}
              >
                Opção B
              </span>
              <span className="hidden sm:inline text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                Atalho: [B]
              </span>
            </div>
            <p className="text-xs sm:text-base text-slate-800 dark:text-slate-100 font-semibold leading-snug">
              {question.options.B.text}
            </p>
          </div>

          <div className="pt-2.5 w-full flex items-center justify-end">
            <div
              className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedOption === 'B'
                  ? 'border-violet-600 bg-violet-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-transparent group-hover:border-violet-400'
              }`}
            >
              {selectedOption === 'B' && <span className="text-xs font-bold">✓</span>}
            </div>
          </div>
        </button>
      </div>

      {!hideNavigation && null}
    </div>
  );
};
