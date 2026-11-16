import React from 'react';
import {
  Clock,
  ShieldAlert,
  Play,
  ArrowLeft,
  CheckCircle2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AssessmentConfig } from './assessmentConfig';
import { formatTimerMMSS } from '../Timer';

interface AssessmentIntroCardProps {
  config: AssessmentConfig;
  participantName?: string;
  completedBlockLabels?: string[];
  onStart: () => void;
  onCancel: () => void;
}

export const AssessmentIntroCard: React.FC<AssessmentIntroCardProps> = ({
  config,
  participantName,
  completedBlockLabels = [],
  onStart,
  onCancel,
}) => {
  return (
    <div className="flex-1 min-h-0 flex items-center justify-center px-3 sm:px-6 lg:px-8 py-2 sm:py-3 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="w-full max-w-4xl lg:max-w-5xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Top Accent Strip */}
        <div
          className="h-1.5 w-full"
          style={{ backgroundColor: config.accentColor }}
        />

        <div className="p-4 sm:p-5 lg:p-6 space-y-2.5 sm:space-y-3.5">
          {/* Badges Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md text-white"
                style={{ backgroundColor: config.accentColor }}
              >
                {config.areaLabel}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {config.totalQuestions} questões
              </span>
            </div>

            {participantName && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Respondendo como{' '}
                <strong className="text-slate-900 dark:text-white">
                  {participantName}
                </strong>
              </span>
            )}
          </div>

          {/* Title & Direct Instruction Message */}
          <div className="space-y-1">
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
              {config.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium leading-snug">
              {config.introMessage}
            </p>
          </div>

          {/* How It Works Bullets */}
          <div className="rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 p-3 sm:p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Instruções Rápidas</span>
            </div>
            <ul className="space-y-1">
              {config.instructionBullets.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 leading-snug"
                >
                  <CheckCircle2
                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                    style={{ color: config.accentColor }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Time Integrity Rules Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-xl p-2.5 sm:p-3 border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 space-y-0.5">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Tempo Esperado e Limite Máximo</span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-snug">
                Tempo ideal: <strong>~{config.estimatedMinutes} min</strong>. Limite de{' '}
                <strong>{formatTimerMMSS(config.maxSeconds)}</strong> (+30% de tolerância); se expirar, o bloco atual fecha para refazer.
              </p>
            </div>

            <div className="rounded-xl p-2.5 sm:p-3 border border-amber-200/80 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 space-y-0.5">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-amber-700 dark:text-amber-300">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>Critério de Atenção (Mín. 40%)</span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-snug">
                Finalizações abaixo de <strong>{formatTimerMMSS(config.minElapsedSeconds)}</strong> (40% do tempo base) são anuladas por leitura insuficiente, exigindo nova realização.
              </p>
            </div>
          </div>

          {/* Integrated Block Checkpoint Info */}
          {config.isIntegrated && (
            <div className="rounded-xl p-2.5 sm:p-3 border border-indigo-200/80 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/30 flex items-start gap-2.5">
              <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-snug">
                <div className="font-bold text-indigo-700 dark:text-indigo-300">
                  Avaliação Integrada por Blocos
                </div>
                <p>
                  Ao concluir um bloco inteiro, ele é salvo automaticamente. Se sair ou o tempo expirar no meio, apenas o bloco inacabado precisará ser refeito.
                </p>
                {completedBlockLabels.length > 0 && (
                  <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                    Blocos já salvos nesta conta: {completedBlockLabels.join(' · ')}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao Painel</span>
            </button>

            <button
              type="button"
              onClick={onStart}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-2.5 sm:py-3 rounded-xl text-sm font-extrabold text-white shadow-lg hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
              style={{ backgroundColor: config.accentColor }}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {completedBlockLabels.length > 0 ? 'Continuar Próximo Bloco' : 'Iniciar Teste Agora'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
