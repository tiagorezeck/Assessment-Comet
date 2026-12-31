import React, { useEffect } from 'react';
import { LogOut, PauseCircle, X } from 'lucide-react';

export interface ExitConfirmModalProps {
  mode: 'app' | 'assessment' | null;
  isAuthenticated?: boolean;
  onStay: () => void;
  onConfirmExit: () => void;
}

export const ExitConfirmModal: React.FC<ExitConfirmModalProps> = ({
  mode,
  isAuthenticated = true,
  onStay,
  onConfirmExit,
}) => {
  useEffect(() => {
    if (!mode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStay();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mode, onStay]);

  if (!mode) return null;

  const isAssessment = mode === 'assessment';

  return (
    <div
      className="fixed inset-0 z-[10000] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn print:hidden"
      onClick={onStay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-confirm-title"
    >
      <div
        className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              isAssessment
                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/70'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-800/70'
            }`}
          >
            {isAssessment ? <PauseCircle className="w-6 h-6" /> : <LogOut className="w-6 h-6" />}
          </div>
          <button
            type="button"
            onClick={onStay}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h3 id="exit-confirm-title" className="text-lg font-black leading-snug">
            {isAssessment
              ? 'Pausar avaliação agora?'
              : 'Deseja sair do sistema?'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {isAssessment
              ? 'Seu progresso fica salvo automaticamente em stand-by para você retomar depois sem perder nenhuma resposta.'
              : isAuthenticated
              ? 'Você já está na tela inicial. Se precisar apenas atender uma ligação ou abrir outro app, pode deixar o sistema aberto em stand-by.'
              : 'Confirme se deseja sair da tela inicial do Assessment COMET.'}
          </p>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onConfirmExit}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex-1 ${
              isAssessment
                ? 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/70'
                : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70'
            }`}
          >
            {isAssessment ? 'Pausar e voltar' : 'Sair do sistema'}
          </button>
          <button
            type="button"
            onClick={onStay}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-colors cursor-pointer flex-1"
          >
            {isAssessment ? 'Continuar respondendo' : 'Continuar no sistema'}
          </button>
        </div>
      </div>
    </div>
  );
};
