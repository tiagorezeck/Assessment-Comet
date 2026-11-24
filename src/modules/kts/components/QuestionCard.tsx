import React from 'react';
import { LikertValue, Question, QuestionResponse } from '../types/kts';

interface QuestionCardProps {
  question: Question;
  response?: QuestionResponse;
  onAnswerLikert: (questionId: number, value: LikertValue) => void;
}

const LIKERT_OPTIONS: { val: LikertValue; label: string }[] = [
  { val: 1, label: 'Totalmente A' },
  { val: 2, label: 'Mais para A' },
  { val: 3, label: 'Neutro (50/50)' },
  { val: 4, label: 'Mais para B' },
  { val: 5, label: 'Totalmente B' },
];

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  response,
  onAnswerLikert,
}) => {
  return (
    <div id={`question-${question.id}`} className="space-y-3 sm:space-y-4">
      {/* Question Prompt */}
      <h3 className="text-lg sm:text-2xl lg:text-[26px] font-bold text-slate-900 dark:text-white leading-snug">
        {question.prompt}
      </h3>

      {/* Option A & B Reference Pair */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-start gap-2.5">
          <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
            A
          </span>
          <span className="leading-snug font-medium">{question.optionA.text}</span>
        </div>
        <div className="flex items-start gap-2.5">
          <span className="w-6 h-6 rounded-lg bg-slate-700 dark:bg-slate-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
            B
          </span>
          <span className="leading-snug font-medium">{question.optionB.text}</span>
        </div>
      </div>

      {/* Gradual 1-5 Scale */}
      <div className="space-y-1.5">
        <div
          className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-2.5"
          role="radiogroup"
          aria-label={`Escala gradual de 1 a 5 para a questão ${question.id}`}
        >
          {LIKERT_OPTIONS.map(({ val, label }) => {
            const isSelected = response?.scaleValue === val;
            return (
              <button
                key={val}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onAnswerLikert(question.id, val)}
                className={`py-2.5 px-3.5 sm:py-3.5 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-center transition-all cursor-pointer flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20'
                    : 'bg-slate-50/70 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                <span className="text-base sm:text-lg font-extrabold tabular-nums block">{val}</span>
                <span className="text-xs font-semibold leading-tight">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 px-1">
          <span>← Mais alinhado com a Opção A</span>
          <span>Mais alinhado com a Opção B →</span>
        </div>
      </div>
    </div>
  );
};
