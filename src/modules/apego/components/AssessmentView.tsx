import React, { useState, useEffect, useRef } from 'react';
import {
  TESTE_AVANCADO_DATA,
  OPCOES_RESPOSTA,
  DIMENSOES_META,
} from '../data/assessmentData';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';

interface AssessmentViewProps {
  respostas: Record<number, number>;
  currentIndex?: number;
  onIndexChange?: (idx: number) => void;
  onAnswer: (questionId: number, value: number) => void;
  onLoadPreset?: (presetKey: string) => void;
  onClear: () => void;
  onFinish: () => void;
  disabled?: boolean;
}

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  respostas,
  currentIndex: controlledIndex,
  onIndexChange,
  onAnswer,
  onFinish,
  disabled = false,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const setIndex = (updater: number | ((prev: number) => number)) => {
    const next = typeof updater === 'function' ? updater(currentIndex) : updater;
    if (onIndexChange) onIndexChange(next);
    else setInternalIndex(next);
  };

  const [autoAdvance, setAutoAdvance] = useState(true);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentQuestion = TESTE_AVANCADO_DATA[currentIndex];
  const dimensionMeta = DIMENSOES_META[currentQuestion.dimensao];

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const handleSelectOption = (val: number) => {
    onAnswer(currentQuestion.id, val);
    setValidationNotice(null);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (autoAdvance && currentIndex < TESTE_AVANCADO_DATA.length - 1) {
      advanceTimerRef.current = setTimeout(() => {
        setIndex(Math.min(TESTE_AVANCADO_DATA.length - 1, currentIndex + 1));
      }, 180);
    }
  };

  const handleNextOrFinish = () => {
    if (currentIndex < TESTE_AVANCADO_DATA.length - 1) {
      setValidationNotice(null);
      setIndex(currentIndex + 1);
      return;
    }

    const firstMissingIdx = TESTE_AVANCADO_DATA.findIndex((q) => respostas[q.id] === undefined);
    if (firstMissingIdx >= 0) {
      setIndex(firstMissingIdx);
      setValidationNotice(
        `Item ${firstMissingIdx + 1} de ${TESTE_AVANCADO_DATA.length} pendente. Responda para gerar o relatório.`
      );
      return;
    }

    onFinish();
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(parseInt(e.key, 10));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextOrFinish();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        setValidationNotice(null);
        setIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIndex, currentQuestion.id, autoAdvance, respostas]);

  const currentAnswer = respostas[currentQuestion.id];

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between gap-3 sm:gap-4">
      {/* Dimension & Auto-advance toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm">
            Item {currentQuestion.id.toString().padStart(2, '0')}
          </span>
          <span>/</span>
          <span>36</span>
          <span className="mx-1">·</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">{dimensionMeta.title}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline font-mono text-[11px] text-slate-400">
            Atalhos: [1–5] · [← / →]
          </span>
          <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500"
            />
            <span>Avanço automático ao responder</span>
          </label>
        </div>
      </div>

      {validationNotice && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{validationNotice}</span>
        </div>
      )}

      {/* Question Text & Options */}
      <div className="my-auto space-y-3.5 sm:space-y-4">
        <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
          "{currentQuestion.pergunta}"
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
          {[1, 2, 3, 4, 5].map((val) => {
            const isSelected = currentAnswer === val;
            const opInfo = OPCOES_RESPOSTA[val];

            return (
              <button
                key={val}
                type="button"
                onClick={() => handleSelectOption(val)}
                className={`flex sm:flex-col items-center sm:justify-center justify-between gap-1.5 py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-left sm:text-center transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 dark:border-blue-500 bg-blue-50/80 dark:bg-blue-950/50 text-blue-950 dark:text-blue-200 font-bold ring-2 ring-blue-500/25 shadow-md scale-[1.02]'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800 hover:border-blue-400 dark:hover:border-blue-500 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {val}
                </span>
                <span className="text-xs sm:text-sm font-semibold leading-snug flex-1 sm:flex-initial">
                  {opInfo.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step Navigation Controls */}
      <div className="flex items-center justify-between pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-slate-800 gap-3">
        <button
          type="button"
          onClick={() => {
            setValidationNotice(null);
            setIndex(Math.max(0, currentIndex - 1));
          }}
          disabled={currentIndex === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        {currentIndex === TESTE_AVANCADO_DATA.length - 1 ? (
          <button
            type="button"
            onClick={handleNextOrFinish}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-md transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Concluir e Gerar Relatório</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNextOrFinish}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold uppercase tracking-wider shadow-md cursor-pointer transition-colors"
          >
            <span>{currentAnswer !== undefined ? 'Próxima Pergunta' : 'Pular / Próxima'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
