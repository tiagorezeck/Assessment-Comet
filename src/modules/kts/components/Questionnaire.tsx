import React, { useState, useMemo, useEffect, useRef } from 'react';
import { KTS_QUESTIONS } from '../data/questions';
import { LikertValue, QuestionResponse } from '../types/kts';
import { QuestionCard } from './QuestionCard';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface QuestionnaireProps {
  participantName: string;
  responses: Record<number, QuestionResponse>;
  accentColor?: string;
  resetKey?: number;
  disabled?: boolean;
  onAnswerLikert: (questionId: number, value: LikertValue) => void;
  onSubmit: () => void;
  onRequestReset: () => void;
}

const isQuestionAnswered = (r?: QuestionResponse): boolean =>
  Boolean(r && r.scaleValue !== null && r.scaleValue !== undefined);

export const Questionnaire: React.FC<QuestionnaireProps> = ({
  participantName,
  responses,
  accentColor = '#0D9488',
  resetKey = 0,
  disabled = false,
  onAnswerLikert,
  onSubmit,
  onRequestReset,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [validationWarning, setValidationWarning] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  useEffect(() => {
    clearAdvanceTimer();
    setCurrentIndex(0);
    setVisitedIndices(new Set([0]));
    setValidationWarning(null);
  }, [resetKey]);

  const navigateToIndex = (nextIdx: number) => {
    clearAdvanceTimer();
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentIndex(nextIdx);
  };

  const totalQuestions = KTS_QUESTIONS.length;
  const currentQuestion = KTS_QUESTIONS[currentIndex];
  const isCurrentAnswered = isQuestionAnswered(responses[currentQuestion.id]);

  const answeredCount = useMemo(
    () => KTS_QUESTIONS.filter((q) => isQuestionAnswered(responses[q.id])).length,
    [responses]
  );

  const handleSelectLikert = (questionId: number, value: LikertValue) => {
    onAnswerLikert(questionId, value);
    setValidationWarning(null);
    clearAdvanceTimer();
    if (currentIndex < totalQuestions - 1) {
      const target = currentIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

  const handleAttemptSubmit = () => {
    const firstMissingIdx = KTS_QUESTIONS.findIndex((q) => !isQuestionAnswered(responses[q.id]));
    if (firstMissingIdx !== -1) {
      const remaining = totalQuestions - answeredCount;
      setValidationWarning(
        `Ainda ${remaining === 1 ? 'falta 1 questão sem resposta' : `faltam ${remaining} questões sem resposta`}. Direcionamos você para a questão ${firstMissingIdx + 1}.`
      );
      navigateToIndex(firstMissingIdx);
      return;
    }
    setValidationWarning(null);
    onSubmit();
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectLikert(currentQuestion.id, Number(e.key) as LikertValue);
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < totalQuestions - 1) navigateToIndex(currentIndex + 1);
        else handleAttemptSubmit();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        navigateToIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIndex, currentQuestion.id, responses]);

  const questionStatuses = buildQuestionStatuses(
    totalQuestions,
    currentIndex,
    visitedIndices,
    (idx) => {
      const q = KTS_QUESTIONS[idx];
      return q ? isQuestionAnswered(responses[q.id]) : false;
    }
  );

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => navigateToIndex(Math.max(0, currentIndex - 1))}
        disabled={currentIndex === 0}
        className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl border transition-colors ${
          currentIndex === 0
            ? 'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-800 text-slate-400'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer'
        }`}
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Anterior</span>
      </button>

      {currentIndex < totalQuestions - 1 ? (
        <button
          type="button"
          onClick={() => navigateToIndex(Math.min(totalQuestions - 1, currentIndex + 1))}
          className="flex items-center gap-1.5 px-6 py-2.5 text-xs font-bold rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white transition-colors shadow-sm cursor-pointer"
        >
          <span>{isCurrentAnswered ? 'Próxima Questão' : 'Pular / Próxima'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleAttemptSubmit}
          className="flex items-center gap-2 px-6 py-2.5 text-xs font-extrabold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-colors cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Ver Relatório e Temperamento</span>
        </button>
      )}
    </div>
  );

  return (
    <QuestionnaireShell
      title="KTS-II — Temperamentos de Keirsey"
      subtitle="ESCALA GRADUAL (1 A 5) · 1 QUESTÃO POR TELA"
      currentIndex={currentIndex + 1}
      totalItems={totalQuestions}
      categoryTag={`Questão ${currentIndex + 1} de ${totalQuestions} · Coluna ${currentQuestion.column}`}
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        setValidationWarning(null);
        navigateToIndex(idx);
      }}
      footerNav={footerNav}
    >
      <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
          Escala Gradual (1–5) · Avalie seu grau de identificação entre A e B
        </span>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
            Atalhos: [1–5] · [← / →]
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={onRequestReset}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1.5 transition-colors cursor-pointer font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar respostas</span>
            </button>
          )}
        </div>
      </div>

      {validationWarning && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-amber-800 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2.5 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{validationWarning}</span>
        </div>
      )}

      <QuestionCard
        question={currentQuestion}
        response={responses[currentQuestion.id]}
        onAnswerLikert={handleSelectLikert}
      />
    </QuestionnaireShell>
  );
};
