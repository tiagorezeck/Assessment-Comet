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
  onAnswerChoice: (questionId: number, choice: 'A' | 'B') => void;
  onAnswerLikert: (questionId: number, value: LikertValue) => void;
  onSubmit: () => void;
  onRequestReset: () => void;
}

const isQuestionAnswered = (r?: QuestionResponse): boolean =>
  Boolean(
    r &&
      ((r.choice !== null && r.choice !== undefined) ||
        (r.scaleValue !== null && r.scaleValue !== undefined))
  );

export const Questionnaire: React.FC<QuestionnaireProps> = ({
  participantName,
  responses,
  accentColor = '#0D9488',
  resetKey = 0,
  disabled = false,
  onAnswerChoice,
  onAnswerLikert,
  onSubmit,
  onRequestReset,
}) => {
  const [answeringMode, setAnsweringMode] = useState<'binary' | 'likert'>('binary');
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

  const handleSelectChoice = (questionId: number, choice: 'A' | 'B') => {
    onAnswerChoice(questionId, choice);
    setValidationWarning(null);
    clearAdvanceTimer();
    if (currentIndex < totalQuestions - 1) {
      const target = currentIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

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
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (answeringMode === 'binary') {
        if (['a', 'A', '1'].includes(e.key)) {
          handleSelectChoice(currentQuestion.id, 'A');
          return;
        }
        if (['b', 'B', '2'].includes(e.key)) {
          handleSelectChoice(currentQuestion.id, 'B');
          return;
        }
      } else {
        if (['1', '2', '3', '4', '5'].includes(e.key)) {
          handleSelectLikert(currentQuestion.id, Number(e.key) as LikertValue);
          return;
        }
      }

      if (e.key === 'ArrowRight') {
        if (currentIndex < totalQuestions - 1) navigateToIndex(currentIndex + 1);
        else handleAttemptSubmit();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        navigateToIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, answeringMode, currentIndex, currentQuestion.id, responses]);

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
      subtitle="INVENTÁRIO OFICIAL DOS 70 ITENS DE DAVID KEIRSEY"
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
      {/* Answer Format Selector + Clear */}
      <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
          <button
            type="button"
            onClick={() => setAnsweringMode('binary')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-all cursor-pointer ${
              answeringMode === 'binary'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Modo A/B
          </button>
          <button
            type="button"
            onClick={() => setAnsweringMode('likert')}
            className={`px-3 py-1.5 font-medium rounded-lg transition-all cursor-pointer ${
              answeringMode === 'likert'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Escala Gradual (1-5)
          </button>
        </div>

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

      {validationWarning && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-amber-800 dark:text-amber-200 text-xs sm:text-sm flex items-center gap-2.5 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{validationWarning}</span>
        </div>
      )}

      {/* Single Question Card */}
      <QuestionCard
        question={currentQuestion}
        response={responses[currentQuestion.id]}
        mode={answeringMode}
        onAnswerChoice={handleSelectChoice}
        onAnswerLikert={handleSelectLikert}
      />
    </QuestionnaireShell>
  );
};
