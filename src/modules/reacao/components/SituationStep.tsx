import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, SlidersHorizontal } from 'lucide-react';
import { AlternativeId, Situation, SituationResponse } from '../types/reacao';

interface SituationStepProps {
  situation: Situation;
  currentIndex: number;
  totalSituations: number;
  currentResponse?: SituationResponse;
  onSelectAlternative: (altId: AlternativeId) => void;
  onUpdateIntensity: (intensity: number) => void;
  onUpdateFrequency: (frequency: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  canGoNext: boolean;
  hasSelected?: boolean;
  canGoPrevious: boolean;
  disabled?: boolean;
}

const INTENSITY_OPTIONS = [
  { val: 0, label: '0 - Nada', short: 'Nada' },
  { val: 1, label: '1 - Pouco', short: 'Pouco' },
  { val: 2, label: '2 - Moderadamente', short: 'Moderado' },
  { val: 3, label: '3 - Intensamente', short: 'Intenso' },
  { val: 4, label: '4 - Muito intensamente', short: 'Muito' },
];

const FREQUENCY_OPTIONS = [
  { val: 0, keyNum: 1, label: 'Quase nunca', fullLabel: '1 - Quase nunca' },
  { val: 1, keyNum: 2, label: 'Raramente', fullLabel: '2 - Raramente' },
  { val: 2, keyNum: 3, label: 'Às vezes', fullLabel: '3 - Às vezes' },
  { val: 3, keyNum: 4, label: 'Frequente', fullLabel: '4 - Frequentemente' },
  { val: 4, keyNum: 5, label: 'Quase sempre', fullLabel: '5 - Quase sempre' },
];

export const SituationStep: React.FC<SituationStepProps> = ({
  situation,
  currentIndex,
  totalSituations,
  currentResponse,
  onSelectAlternative,
  onUpdateIntensity,
  onUpdateFrequency,
  onNext,
  onPrevious,
  canGoNext,
  hasSelected = false,
  canGoPrevious,
  disabled = false,
}) => {
  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const upper = e.key.toUpperCase();
      if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D') {
        e.preventDefault();
        onSelectAlternative(upper as AlternativeId);
        return;
      }

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        onUpdateFrequency(Number(e.key) - 1);
        return;
      }

      if (e.key === 'ArrowRight' && canGoNext) {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft' && canGoPrevious) {
        e.preventDefault();
        onPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    disabled,
    canGoNext,
    canGoPrevious,
    onSelectAlternative,
    onUpdateFrequency,
    onNext,
    onPrevious,
  ]);

  const hasAlternative = Boolean(currentResponse?.selectedAlternativeId);
  const hasIntensity = typeof currentResponse?.emotionalIntensity === 'number';
  const hasFrequency = typeof currentResponse?.reactionFrequency === 'number';

  return (
    <div className="space-y-2.5 sm:space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-teal-600 dark:text-teal-400">
            Situação {currentIndex + 1} de {totalSituations}
          </span>
          <span aria-hidden="true">·</span>
          <span>Tema: {situation.themeTopic}</span>
        </div>

        <div className="text-[11px] font-mono text-slate-400 hidden sm:block">
          Atalhos: [A–D] Reação · [1–5] Frequência · [← / →]
        </div>
      </div>

      <div className="space-y-1">
        <h2 className="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
          {situation.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
          {situation.context}
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Como você costuma reagir nessa situação?
          </h3>
          {!hasAlternative && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Obrigatório (A–D)
            </span>
          )}
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-2"
          role="radiogroup"
          aria-label="Alternativas comportamentais"
        >
          {situation.alternatives.map((alt) => {
            const isSelected = currentResponse?.selectedAlternativeId === alt.id;
            return (
              <button
                key={alt.id}
                type="button"
                onClick={() => onSelectAlternative(alt.id)}
                role="radio"
                aria-checked={isSelected}
                className={`w-full text-left p-2.5 sm:p-3 rounded-xl border transition-all flex items-start gap-2.5 group cursor-pointer ${
                  isSelected
                    ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/40 dark:border-teal-500 ring-2 ring-teal-500/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg shrink-0 flex items-center justify-center font-bold text-xs transition-colors ${
                    isSelected
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 group-hover:border-teal-400'
                  }`}
                >
                  {alt.id}
                </div>

                <div className="flex-1 text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-snug">
                  {alt.text}
                </div>

                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Registrar Intensidade Emocional e Frequência — Sempre Visível */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="rounded-xl bg-slate-50/90 dark:bg-slate-950/50 border border-slate-200/90 dark:border-slate-800 p-2.5 sm:p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>Registrar Intensidade Emocional e Frequência</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">
              Ao preencher Reação, Intensidade e Frequência, avança automaticamente
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-3">
            {/* Intensidade Emocional (Obrigatória) */}
            <div className="space-y-1.5 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px] gap-2">
                <label className="font-semibold text-slate-700 dark:text-slate-200">
                  Intensidade emocional{' '}
                  <span
                    className={
                      hasIntensity
                        ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                        : 'text-amber-600 dark:text-amber-400 font-bold'
                    }
                  >
                    (Obrigatório)
                  </span>
                </label>
                <span className="font-mono font-medium text-teal-600 dark:text-teal-400 shrink-0">
                  {hasIntensity
                    ? INTENSITY_OPTIONS[currentResponse!.emotionalIntensity!]?.label
                    : 'Selecione'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 sm:gap-1">
                {INTENSITY_OPTIONS.map((opt) => {
                  const selected = currentResponse?.emotionalIntensity === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => onUpdateIntensity(opt.val)}
                      className={`py-2 px-3 sm:py-1.5 sm:px-1 rounded-lg font-semibold border text-left sm:text-center transition cursor-pointer flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-0 leading-tight ${
                        selected
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                      }`}
                    >
                      <span className="text-xs font-bold tabular-nums">{opt.val}</span>
                      <span className="text-[11px] sm:text-[9px] opacity-90 sm:truncate max-w-full">
                        {opt.short}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frequência (Atalhos 1–5) */}
            <div className="space-y-1.5 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between text-[11px] gap-2">
                <label className="font-semibold text-slate-700 dark:text-slate-200">
                  Frequência da reação{' '}
                  <span className="font-mono text-[10px] text-slate-400">(Teclas 1–5)</span>
                </label>
                <span className="font-mono font-medium text-teal-600 dark:text-teal-400 shrink-0">
                  {hasFrequency
                    ? FREQUENCY_OPTIONS[currentResponse!.reactionFrequency!]?.fullLabel
                    : 'Selecione'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 sm:gap-1">
                {FREQUENCY_OPTIONS.map((opt) => {
                  const selected = currentResponse?.reactionFrequency === opt.val;
                  return (
                    <button
                      key={opt.keyNum}
                      type="button"
                      onClick={() => onUpdateFrequency(opt.val)}
                      className={`py-2 px-3 sm:py-1.5 sm:px-1 rounded-lg font-semibold border text-left sm:text-center transition cursor-pointer flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2 sm:gap-0 leading-tight ${
                        selected
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                      }`}
                    >
                      <span className="text-xs font-bold font-mono tabular-nums">{opt.keyNum}</span>
                      <span className="text-[11px] sm:text-[9px] opacity-90 sm:truncate max-w-full">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={onPrevious}
          disabled={!canGoPrevious}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
            canGoPrevious
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer'
              : 'text-slate-300 dark:text-slate-700 cursor-not-allowed'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!canGoNext}
          className={`flex items-center gap-2 px-5 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition shadow-sm ${
            hasSelected
              ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer'
          }`}
        >
          <span>
            {currentIndex === totalSituations - 1
              ? 'Concluir 31 Situações'
              : hasSelected
              ? 'Próxima Pergunta'
              : 'Pular / Próxima'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
