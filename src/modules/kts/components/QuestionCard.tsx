import React from 'react';
import { LikertValue, Question, QuestionResponse } from '../types/kts';

interface QuestionCardProps {
  question: Question;
  response?: QuestionResponse;
  mode: 'binary' | 'likert';
  onAnswerChoice: (questionId: number, choice: 'A' | 'B') => void;
  onAnswerLikert: (questionId: number, value: LikertValue) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  response,
  mode,
  onAnswerChoice,
  onAnswerLikert,
}) => {
  return (
    <div id={`question-${question.id}`} className="space-y-3.5 sm:space-y-4">
      {/* Question Prompt */}
      <h3 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white leading-snug">
        {question.prompt}
      </h3>

      {mode === 'binary' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
          {/* Option A */}
          <button
            type="button"
            onClick={() => onAnswerChoice(question.id, 'A')}
            className={`flex items-start gap-3 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border-2 text-left transition-all cursor-pointer ${
              response?.choice === 'A'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/25'
                : 'bg-slate-50/70 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
            }`}
          >
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs sm:text-sm font-bold shrink-0 mt-0.5 ${
                response?.choice === 'A'
                  ? 'bg-white text-emerald-700'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              A
            </span>
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider block opacity-75">
                Opção A
              </span>
              <span className="text-sm sm:text-base font-medium leading-snug block">
                {question.optionA.text}
              </span>
            </div>
          </button>

          {/* Option B */}
          <button
            type="button"
            onClick={() => onAnswerChoice(question.id, 'B')}
            className={`flex items-start gap-3 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border-2 text-left transition-all cursor-pointer ${
              response?.choice === 'B'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/25'
                : 'bg-slate-50/70 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
            }`}
          >
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs sm:text-sm font-bold shrink-0 mt-0.5 ${
                response?.choice === 'B'
                  ? 'bg-white text-emerald-700'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              B
            </span>
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider block opacity-75">
                Opção B
              </span>
              <span className="text-sm sm:text-base font-medium leading-snug block">
                {question.optionB.text}
              </span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">A:</span>{' '}
              {question.optionA.text}
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">B:</span>{' '}
              {question.optionB.text}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
              {[
                { val: 1 as LikertValue, label: 'Totalmente A' },
                { val: 2 as LikertValue, label: 'Mais para A' },
                { val: 3 as LikertValue, label: 'Neutro (50/50)' },
                { val: 4 as LikertValue, label: 'Mais para B' },
                { val: 5 as LikertValue, label: 'Totalmente B' },
              ].map(({ val, label }) => {
                const isSelected = response?.scaleValue === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => onAnswerLikert(question.id, val)}
                    className={`py-2.5 px-3.5 sm:py-3.5 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-center transition-all cursor-pointer flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-slate-50/70 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className="text-base sm:text-lg font-bold block">{val}</span>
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
      )}
    </div>
  );
};
