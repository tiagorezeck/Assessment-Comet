import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface HeaderProps {
  currentStep: 'welcome' | 'questionnaire' | 'review' | 'report';
  onNavigate: (step: 'welcome' | 'questionnaire' | 'review' | 'report') => void;
  onViewReport: () => void;
  onOpenValidationModal: () => void;
  onExportPDF?: () => void;
  answeredCount: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onBackToComet?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNavigate,
  onBackToComet,
}) => {
  return (
    <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-[#121316]/90 backdrop-blur-md sticky top-0 z-40 transition-colors print:hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 shrink-0">
          {onBackToComet && (
            <button
              type="button"
              onClick={onBackToComet}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-100/80 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              title="Voltar ao COMET"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao COMET</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className="text-left group cursor-pointer focus:outline-none"
          >
            <span className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100 tracking-tight block whitespace-nowrap">
              IE - Inteligência Emocional
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
