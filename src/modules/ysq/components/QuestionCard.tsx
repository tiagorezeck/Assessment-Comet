import React from 'react';
import { SCALE_OPTIONS } from '../data/ysqData';
import { YsqQuestion } from '../types/ysq';
import { Check } from 'lucide-react';

interface QuestionCardProps {
  question: YsqQuestion;
  selectedScore: number | undefined;
  onSelectScore: (score: number) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  selectedScore,
  onSelectScore,
}) => {
  return (
    <div id={`question-${question.id}`} className="space-y-3.5 sm:space-y-4">
      {/* Question Header & Prompt */}
      <div className="space-y-1.5 sm:space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
            Item {question.id} de 90
          </span>
          {selectedScore !== undefined && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-200/70 dark:border-emerald-800">
              <Check className="w-3.5 h-3.5" />
              Respondida
            </span>
          )}
        </div>
        <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
          "{question.text}"
        </h2>
      </div>

      {/* 6-Point Likert Scale Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5 pt-1">
        {SCALE_OPTIONS.map((opt) => {
          const isSelected = selectedScore === opt.value;

          const getButtonTheme = () => {
            if (!isSelected) {
              return 'border-slate-200 dark:border-slate-700 hover:border-pink-400 dark:hover:border-pink-500 hover:bg-pink-50/40 dark:hover:bg-pink-950/20 text-slate-700 dark:text-slate-200 bg-slate-50/80 dark:bg-slate-800/60';
            }
            switch (opt.value) {
              case 1:
                return 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-300/60 shadow-md scale-[1.02]';
              case 2:
                return 'border-teal-500 bg-teal-50 dark:bg-teal-950/70 text-teal-800 dark:text-teal-200 ring-2 ring-teal-300/60 shadow-md scale-[1.02]';
              case 3:
                return 'border-amber-500 bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-200 ring-2 ring-amber-300/60 shadow-md scale-[1.02]';
              case 4:
                return 'border-orange-500 bg-orange-50 dark:bg-orange-950/70 text-orange-800 dark:text-orange-200 ring-2 ring-orange-300/60 shadow-md scale-[1.02]';
              case 5:
                return 'border-rose-500 bg-rose-50 dark:bg-rose-950/70 text-rose-800 dark:text-rose-200 ring-2 ring-rose-300/60 shadow-md scale-[1.02]';
              case 6:
                return 'border-red-600 bg-red-50 dark:bg-red-950/70 text-red-900 dark:text-red-200 ring-2 ring-red-300/60 shadow-md scale-[1.02]';
              default:
                return 'border-pink-500 bg-pink-50 dark:bg-pink-950/70 text-pink-800 dark:text-pink-200';
            }
          };

          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelectScore(opt.value)}
              className={`flex flex-col items-center justify-between py-2.5 sm:py-3.5 px-2.5 rounded-xl sm:rounded-2xl border-2 text-center transition-all cursor-pointer relative group ${getButtonTheme()}`}
            >
              <div className="flex items-center justify-between w-full mb-1.5">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                    isSelected
                      ? 'bg-pink-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {opt.value}
                </span>
                <kbd className="hidden sm:inline-block text-[10px] text-slate-400 dark:text-slate-500 bg-white/80 dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                  {opt.value}
                </kbd>
              </div>

              <div className="w-full text-center">
                <span className="text-xs sm:text-sm font-bold block leading-tight">
                  {opt.label}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-1 leading-tight">
                  {opt.sublabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
