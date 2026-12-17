import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface ReacaoHeaderProps {
  onBackToComet?: () => void;
  showProgress?: boolean;
  progressPercentage?: number;
}

export const ReacaoHeader: React.FC<ReacaoHeaderProps> = ({
  onBackToComet,
  showProgress = false,
  progressPercentage = 0,
}) => {
  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky top-0 z-40 transition-colors print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 shrink-0">
          {onBackToComet && (
            <button
              type="button"
              onClick={onBackToComet}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title="Voltar ao COMET"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao COMET</span>
            </button>
          )}

          <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight block whitespace-nowrap">
            Frustração — Padrões de Reação à Frustração
          </span>
        </div>
      </div>

      {showProgress && (
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 overflow-hidden">
          <div
            className="bg-teal-600 dark:bg-teal-500 h-full transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progressPercentage))}%` }}
          />
        </div>
      )}
    </header>
  );
};
