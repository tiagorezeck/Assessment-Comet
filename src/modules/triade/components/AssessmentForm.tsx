import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { SD3_QUESTIONS, SD3_SCALE_OPTIONS } from '../data/sd3Questions';
import { clearDraft } from '../services/sd3Storage';

interface AssessmentFormProps {
  onComplete: (data: {
    participantName: string;
    participantRole?: string;
    organization?: string;
    evaluatorName?: string;
    rawAnswers: Record<number, number>;
  }) => void;
  onCancel?: () => void;
  answers?: Record<number, number>;
  onAnswersChange?: (answers: Record<number, number>) => void;
  currentIndex?: number;
  onIndexChange?: (idx: number) => void;
  disabled?: boolean;
  defaultValues?: {
    participantName?: string;
    participantRole?: string;
    organization?: string;
    evaluatorName?: string;
  };
}

export const AssessmentForm: React.FC<AssessmentFormProps> = ({
  onComplete,
  answers: controlledAnswers,
  onAnswersChange,
  currentIndex: controlledIndex,
  onIndexChange,
  disabled = false,
  defaultValues,
}) => {
  const [internalIndex, setInternalIndex] = useState<number>(0);
  const currentIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const setIndex = (idx: number) => {
    if (onIndexChange) onIndexChange(idx);
    else setInternalIndex(idx);
  };

  const [internalAnswers, setInternalAnswers] = useState<Record<number, number>>({});
  const answers = controlledAnswers !== undefined ? controlledAnswers : internalAnswers;
  const updateAnswers = (next: Record<number, number>) => {
    if (onAnswersChange) onAnswersChange(next);
    else setInternalAnswers(next);
  };

  const participantName = defaultValues?.participantName || 'Participante';
  const participantRole = defaultValues?.participantRole || '';
  const organization = defaultValues?.organization || '';
  const evaluatorName = defaultValues?.evaluatorName || 'Instituto COMET';

  const [validationError, setValidationError] = useState<string | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalQuestions = SD3_QUESTIONS.length;
  const safeIdx = Math.max(0, Math.min(currentIndex, totalQuestions - 1));
  const question = SD3_QUESTIONS[safeIdx];
  const currentAnswer = answers[question.id];
  const answeredCount = Object.keys(answers).length;

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const handleSelectAnswer = (questionId: number, value: number) => {
    updateAnswers({
      ...answers,
      [questionId]: value,
    });
    setValidationError(null);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (safeIdx < totalQuestions - 1) {
      advanceTimerRef.current = setTimeout(() => {
        setIndex(safeIdx + 1);
      }, 180);
    }
  };

  const handleNext = () => {
    setValidationError(null);
    if (safeIdx < totalQuestions - 1) {
      setIndex(safeIdx + 1);
    } else {
      const firstMissingIdx = SD3_QUESTIONS.findIndex((q) => answers[q.id] === undefined);
      if (firstMissingIdx >= 0) {
        setIndex(firstMissingIdx);
        setValidationError(
          `Afirmação ${firstMissingIdx + 1} de ${totalQuestions} pendente. Responda para concluir.`
        );
        return;
      }
      clearDraft();
      onComplete({
        participantName,
        participantRole,
        organization,
        evaluatorName,
        rawAnswers: answers,
      });
    }
  };

  const handlePrev = () => {
    setValidationError(null);
    if (safeIdx > 0) {
      setIndex(safeIdx - 1);
    }
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectAnswer(question.id, Number(e.key));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, safeIdx, question.id, answers]);

  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between gap-3 sm:gap-4">
      {validationError && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Single Question Stage */}
      <div className="my-auto space-y-3.5 sm:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
            Afirmação {question.id} de {totalQuestions}
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
              Atalhos: [1–5] · [← / →]
            </span>
            {currentAnswer !== undefined && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-md border border-emerald-200/70 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Respondida
              </span>
            )}
          </div>
        </div>

        <h2 className="text-lg sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
          "{question.textPt}"
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3 pt-1">
          {SD3_SCALE_OPTIONS.map((opt) => {
            const isSelected = currentAnswer === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectAnswer(question.id, opt.value)}
                className={`flex sm:flex-col items-center sm:justify-center justify-between gap-1.5 py-2.5 px-3.5 sm:py-4 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-left sm:text-center transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'bg-orange-600 border-orange-500 text-white font-bold shadow-lg shadow-orange-500/20 scale-[1.02]'
                    : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-orange-400 dark:hover:border-orange-500'
                }`}
              >
                <span className="text-lg sm:text-2xl font-black font-mono leading-none">
                  {opt.value}
                </span>
                <span className="text-xs sm:text-sm font-semibold leading-tight flex-1 sm:flex-initial">
                  {opt.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={handlePrev}
          disabled={safeIdx === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed transition-colors text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-extrabold shadow-md transition-all text-xs uppercase tracking-wider cursor-pointer ${
            safeIdx === totalQuestions - 1 && answeredCount === totalQuestions
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-orange-600 hover:bg-orange-500'
          }`}
        >
          {safeIdx < totalQuestions - 1 ? (
            <>
              <span>{currentAnswer !== undefined ? 'Próxima' : 'Pular / Próxima'}</span>
              <ChevronRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <span>Concluir e Gerar Relatório</span>
              <CheckCircle2 className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
