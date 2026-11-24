import React, { useState, useEffect, useRef } from 'react';
import { QUESTIONS } from '../data/ysqData';
import { ParticipantProfile } from '../types/ysq';
import { QuestionCard } from './QuestionCard';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

interface TestRunnerProps {
  participant: ParticipantProfile;
  answers: Record<number, number>;
  currentIndex?: number;
  onIndexChange?: (idx: number) => void;
  onAnswerChange: (questionId: number, score: number) => void;
  onFinishTest: () => void;
  onCancelTest: () => void;
  disabled?: boolean;
}

export const TestRunner: React.FC<TestRunnerProps> = ({
  answers,
  currentIndex: controlledIndex,
  onIndexChange: controlledOnIndexChange,
  onAnswerChange,
  onFinishTest,
  disabled = false,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const currentIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const setIndex = (idx: number) => {
    if (controlledOnIndexChange) controlledOnIndexChange(idx);
    else setInternalIndex(idx);
  };

  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalQuestions = QUESTIONS.length;
  const safeIdx = Math.max(0, Math.min(currentIndex, totalQuestions - 1));
  const currentQuestion = QUESTIONS[safeIdx];
  const answeredCount = Object.keys(answers).length;
  const hasCurrentAnswer = answers[currentQuestion.id] !== undefined;

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const handleScoreSelect = (questionId: number, score: number) => {
    onAnswerChange(questionId, score);
    setValidationNotice(null);
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (safeIdx < totalQuestions - 1) {
      advanceTimerRef.current = setTimeout(() => {
        setIndex(safeIdx + 1);
      }, 180);
    }
  };

  const handleNext = () => {
    setValidationNotice(null);
    if (safeIdx < totalQuestions - 1) {
      setIndex(safeIdx + 1);
    } else {
      const firstMissingIdx = QUESTIONS.findIndex((q) => answers[q.id] === undefined);
      if (firstMissingIdx >= 0) {
        setIndex(firstMissingIdx);
        setValidationNotice(
          `Item ${firstMissingIdx + 1} de ${totalQuestions} pendente. Responda para concluir.`
        );
        return;
      }
      onFinishTest();
    }
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        e.preventDefault();
        handleScoreSelect(currentQuestion.id, parseInt(e.key, 10));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' && safeIdx > 0) {
        e.preventDefault();
        setIndex(safeIdx - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, safeIdx, currentQuestion.id, totalQuestions, answers]);

  return (
    <div className="flex-1 flex flex-col justify-between gap-6">
      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2">
        <span>
          <strong className="font-bold text-slate-900 dark:text-white">Escala 1 a 6:</strong> Avalie o quanto esta frase descreve sentimentos persistentes ao longo da sua vida.
        </span>
        <span className="hidden sm:inline font-mono text-[11px] text-slate-400 shrink-0">
          Atalhos: [1–6] · [← / →]
        </span>
      </div>

      {validationNotice && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{validationNotice}</span>
        </div>
      )}

      <div className="my-auto">
        <QuestionCard
          question={currentQuestion}
          selectedScore={answers[currentQuestion.id]}
          onSelectScore={(score) => handleScoreSelect(currentQuestion.id, score)}
        />
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={safeIdx === 0}
          onClick={() => {
            setValidationNotice(null);
            setIndex(Math.max(0, safeIdx - 1));
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-extrabold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer ${
            safeIdx === totalQuestions - 1 && answeredCount === totalQuestions
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-pink-600 hover:bg-pink-500'
          }`}
        >
          {safeIdx === totalQuestions - 1 ? (
            <>
              <CheckCircle className="w-4 h-4" />
              <span>Finalizar e Gerar Relatório</span>
            </>
          ) : (
            <>
              <span>{hasCurrentAnswer ? 'Próxima' : 'Pular / Próxima'}</span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
