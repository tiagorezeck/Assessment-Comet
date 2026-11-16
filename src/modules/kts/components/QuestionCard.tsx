import React from 'react';
import { LikertValue, Question, QuestionResponse } from '../types/kts';
import { Check } from 'lucide-react';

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
  const isAnswered =
    response?.choice !== null &&
    (response?.choice !== undefined ||
      (response?.scaleValue !== null && response?.scaleValue !== undefined));

  return (
    <article
      id={`question-${question.id}`}
      className={`p-5 sm:p-6 rounded-xl border transition-all ${
        isAnswered
          ? 'bg-white dark:bg-slate-900 border-emerald-400/60 dark:border-emerald-700/60 shadow-2xs'
          : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      {/* Header: Item Number & Status */}
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <span className="font-bold text-slate-900 dark:text-white font-mono">#{question.id}</span>
          <span aria-hidden="true">·</span>
          <span>Questão {question.id} de 70</span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-400 dark:text-slate-500">Coluna {question.column}</span>
        </div>

        {isAnswered ? (
          <div className="flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <Check className="w-3.5 h-3.5" />
            <span>Respondida</span>
          </div>
        ) : (
          <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">Pendente</span>
        )}
      </div>

      {/* Question Prompt */}
      <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mb-4 leading-snug">
        {question.prompt}
      </h3>

      {mode === 'binary' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Option A */}
          <button
            type="button"
            onClick={() => onAnswerChoice(question.id, 'A')}
            className={`flex items-start gap-3 p-4 rounded-lg border text-left transition-all cursor-pointer ${
              response?.choice === 'A'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-slate-50/70 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                response?.choice === 'A'
                  ? 'bg-white text-emerald-700'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              A
            </span>
            <div className="space-y-0.5">
              <span className="text-xs font-semibold uppercase tracking-wider block opacity-75">
                Opção A
              </span>
              <span className="text-sm font-medium leading-relaxed block">
                {question.optionA.text}
              </span>
            </div>
          </button>

          {/* Option B */}
          <button
            type="button"
            onClick={() => onAnswerChoice(question.id, 'B')}
            className={`flex items-start gap-3 p-4 rounded-lg border text-left transition-all cursor-pointer ${
              response?.choice === 'B'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-slate-50/70 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                response?.choice === 'B'
                  ? 'bg-white text-emerald-700'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              B
            </span>
            <div className="space-y-0.5">
              <span className="text-xs font-semibold uppercase tracking-wider block opacity-75">
                Opção B
              </span>
              <span className="text-sm font-medium leading-relaxed block">
                {question.optionB.text}
              </span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">A:</span>{' '}
              {question.optionA.text}
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">B:</span>{' '}
              {question.optionB.text}
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-5 gap-2">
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
                    className={`py-3 px-1 sm:px-2 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center justify-center ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <span className="text-sm font-bold block">{val}</span>
                    <span className="text-[11px] font-medium leading-tight hidden sm:block mt-1">
                      {label}
                    </span>
                    <span className="text-[10px] sm:hidden leading-tight mt-0.5">
                      {val === 1 ? 'A++' : val === 2 ? 'A+' : val === 3 ? '50/50' : val === 4 ? 'B+' : 'B++'}
                    </span>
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
    </article>
  );
};
