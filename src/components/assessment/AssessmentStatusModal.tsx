import React from 'react';
import { AlertTriangle, Clock, RotateCcw, LogOut } from 'lucide-react';
import { formatTimerMMSS } from '../Timer';

export type AssessmentBlockStatus = 'expired' | 'too_fast' | 'confirm_exit' | null;

interface AssessmentStatusModalProps {
  status: AssessmentBlockStatus;
  testTitle: string;
  elapsedSeconds?: number;
  minRequiredSeconds?: number;
  hasSavedBlocks?: boolean;
  onRestart: () => void;
  onExit: () => void;
  onResume?: () => void;
}

export const AssessmentStatusModal: React.FC<AssessmentStatusModalProps> = ({
  status,
  testTitle,
  elapsedSeconds = 0,
  minRequiredSeconds = 0,
  hasSavedBlocks = false,
  onRestart,
  onExit,
  onResume,
}) => {
  if (!status) return null;

  if (status === 'confirm_exit') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Deseja sair da avaliação?
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {hasSavedBlocks
                  ? 'Os blocos já finalizados permanecem salvos. O bloco atual em andamento não será salvo e precisará ser respondido novamente.'
                  : 'As respostas desta sessão ainda não concluída serão descartadas e será necessário iniciar o teste novamente.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5 pt-2">
            {onResume && (
              <button
                type="button"
                onClick={onResume}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-emerald-600 text-white hover:opacity-90 cursor-pointer transition-all"
              >
                Continuar Respondendo
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 dark:hover:bg-rose-900/50 cursor-pointer transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair do Teste</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isExpired = status === 'expired';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/70 shadow-2xl overflow-hidden">
        <div className="h-1.5 w-full bg-rose-500" />
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              {isExpired ? <Clock className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
            </div>
            <div className="space-y-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                {testTitle}
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                {isExpired
                  ? 'Tempo Limite Esgotado'
                  : 'Avaliação Anulada — Tempo Mínimo Insuficiente'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isExpired
                  ? 'O limite máximo com +30% de tolerância foi atingido e a avaliação foi encerrada. Para preservar a validade do diagnóstico, será necessário refazer.'
                  : `Você concluiu em ${formatTimerMMSS(elapsedSeconds)}, abaixo do mínimo exigido de ${formatTimerMMSS(minRequiredSeconds)} (40% do tempo padrão). Respostas muito rápidas indicam escolha aleatória ("chute") e invalidam o resultado.`}
              </p>
              {hasSavedBlocks && (
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 pt-1">
                  Blocos já finalizados anteriormente permanecem preservados; apenas este bloco atual foi zerado.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onExit}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair ao Painel</span>
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white shadow-lg cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Refazer Teste</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
