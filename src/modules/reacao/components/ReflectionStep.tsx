import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, SkipForward, Shield, MessageSquare, Check } from 'lucide-react';
import { ReflectionQuestionItem } from '../data/reflectionQuestions';

interface ReflectionStepProps {
  question: ReflectionQuestionItem;
  currentIndex: number;
  totalQuestions: number;
  currentAnswer: { option?: string; notes?: string };
  disabled?: boolean;
  onSelectOption: (option: string) => void;
  onNotesChange: (notes: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  onSkip: () => void;
}

export const ReflectionStep: React.FC<ReflectionStepProps> = ({
  question,
  currentIndex,
  totalQuestions,
  currentAnswer,
  disabled = false,
  onSelectOption,
  onNotesChange,
  onPrevious,
  onNext,
  onSkip,
}) => {
  const isLast = currentIndex === totalQuestions - 1;

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(e.key.toUpperCase());
      if (letterIdx !== -1 && question.options[letterIdx]) {
        e.preventDefault();
        onSelectOption(question.options[letterIdx]);
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        onPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, question, currentIndex, onSelectOption, onNext, onPrevious]);

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 rounded-xl p-2.5 sm:p-3 text-xs text-amber-900 dark:text-amber-300 flex items-start gap-2">
        <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-snug">
          <strong>Separação de Hipóteses:</strong> As reflexões abaixo são estritamente exploratórias e não alteram suas pontuações das 31 situações anteriores.
        </p>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-teal-600 dark:text-teal-400">
            <span>Reflexão {currentIndex + 1} de {totalQuestions}</span>
            <span aria-hidden="true">·</span>
            <span>{question.category}</span>
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
            Atalhos: [A–D] · [← / →]
          </span>
        </div>
        <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-slate-100 leading-snug">
          {question.prompt}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-snug">
          {question.guidance}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup">
        {question.options.map((opt, idx) => {
          const isSelected = currentAnswer.option === opt;
          const letter = ['A', 'B', 'C', 'D'][idx] || String.fromCharCode(65 + idx);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelectOption(opt)}
              role="radio"
              aria-checked={isSelected}
              className={`w-full text-left p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm transition flex items-center justify-between gap-2.5 cursor-pointer ${
                isSelected
                  ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/40 dark:border-teal-500 font-semibold text-teal-950 dark:text-teal-200'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg shrink-0 flex items-center justify-center font-mono text-xs font-bold transition-colors ${
                    isSelected
                      ? 'bg-teal-600 text-white'
                      : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {letter}
                </span>
                <span className="leading-snug">{opt}</span>
              </div>
              {isSelected && (
                <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Anotação pessoal ou exemplo que você recorda (Opcional):</span>
        </label>
        <input
          type="text"
          value={currentAnswer.notes || ''}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Se desejar, escreva uma reflexão livre em poucas palavras..."
          className="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevious}
            disabled={currentIndex === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
            <span>Pular etapa e gerar relatório</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-2 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm transition shadow-sm cursor-pointer"
        >
          <span>{isLast ? 'Concluir Reflexão e Ver Relatório' : 'Próxima Reflexão'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
