import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { Question } from '../types/perma';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';

interface QuizScreenProps {
  questions: Question[];
  answers: Record<string, number>;
  participantName?: string;
  accentColor?: string;
  resetKey?: number;
  disabled?: boolean;
  onAnswer: (questionId: string, value: number) => void;
  onSubmit: () => void;
}

const LIKERT_VALUES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const QuizScreen: React.FC<QuizScreenProps> = ({
  questions,
  answers,
  participantName,
  accentColor = '#8B5CF6',
  resetKey = 0,
  disabled = false,
  onAnswer,
  onSubmit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [validationError, setValidationError] = useState('');
  const [showExplanation, setShowExplanation] = useState(false);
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
    setValidationError('');
    setShowExplanation(false);
  }, [resetKey]);

  const navigateToIndex = (nextIdx: number) => {
    clearAdvanceTimer();
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentIndex(nextIdx);
    setShowExplanation(false);
  };

  const totalQuestions = questions.length;
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const currentQuestion = questions[currentIndex];
  const selectedVal = answers[currentQuestion.id];
  const isCurrentAnswered = selectedVal !== undefined;

  const handleSelectValue = (questionId: string, value: number) => {
    onAnswer(questionId, value);
    if (validationError) setValidationError('');
    clearAdvanceTimer();

    if (currentIndex < totalQuestions - 1) {
      const target = currentIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

  const handleFinalSubmit = () => {
    const firstUnansweredIndex = questions.findIndex((q) => answers[q.id] === undefined);
    if (firstUnansweredIndex !== -1) {
      const missingCount = totalQuestions - answeredCount;
      setValidationError(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstUnansweredIndex + 1}.`
      );
      navigateToIndex(firstUnansweredIndex);
      return;
    }
    setValidationError('');
    onSubmit();
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (currentQuestion.scaleType === 'who5') {
        if (/^[0-5]$/.test(e.key)) {
          e.preventDefault();
          handleSelectValue(currentQuestion.id, Number(e.key));
          return;
        }
      } else {
        // Tecla ' (ou Backquote sem Shift) seleciona 0 imediatamente
        if (e.key === "'" || (e.code === 'Backquote' && !e.shiftKey)) {
          e.preventDefault();
          handleSelectValue(currentQuestion.id, 0);
          return;
        }

        // Teclas 1–9 selecionam 1–9 imediatamente
        if (/^[1-9]$/.test(e.key)) {
          e.preventDefault();
          handleSelectValue(currentQuestion.id, Number(e.key));
          return;
        }

        // Tecla 0 seleciona 10 imediatamente
        if (e.key === '0') {
          e.preventDefault();
          handleSelectValue(currentQuestion.id, 10);
          return;
        }
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < totalQuestions - 1) navigateToIndex(currentIndex + 1);
        else handleFinalSubmit();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        navigateToIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIndex, currentQuestion, totalQuestions, answers]);

  const questionStatuses = buildQuestionStatuses(
    totalQuestions,
    currentIndex,
    visitedIndices,
    (idx) => {
      const q = questions[idx];
      return q ? answers[q.id] !== undefined : false;
    }
  );

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        disabled={currentIndex === 0}
        onClick={() => navigateToIndex(Math.max(currentIndex - 1, 0))}
        className="px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition-all flex items-center gap-1.5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Anterior</span>
      </button>

      {currentIndex < totalQuestions - 1 ? (
        <button
          type="button"
          onClick={() => navigateToIndex(Math.min(currentIndex + 1, totalQuestions - 1))}
          className="px-5 sm:px-6 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <span>{isCurrentAnswered ? 'Próxima' : 'Pular / Próxima'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={handleFinalSubmit}
          className="px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-2 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Calcular Relatório PERMA</span>
        </button>
      )}
    </div>
  );

  const isWho5 = currentQuestion.scaleType === 'who5';

  return (
    <QuestionnaireShell
      title="PERMA-Profiler + Índice WHO-5"
      subtitle="28 ITENS (23 PERMA MARTIN SELIGMAN + 5 BEM-ESTAR OMS-5)"
      currentIndex={currentIndex + 1}
      totalItems={totalQuestions}
      categoryTag={
        isWho5
          ? `Questão ${currentQuestion.number} de ${totalQuestions} · Índice WHO-5 (Escala 0 a 5 · Últimas 2 Semanas)`
          : `Questão ${currentQuestion.number} de ${totalQuestions} · Escala PERMA de 0 a 10`
      }
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        if (validationError) setValidationError('');
        navigateToIndex(idx);
      }}
      footerNav={footerNav}
    >
      {/* Validation alert banner */}
      {validationError && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 flex items-center gap-2 text-amber-800 dark:text-amber-200 text-xs font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium tabular-nums">
            {isWho5
              ? 'Selecione a frequência que melhor descreve as últimas 2 semanas (0 a 5)'
              : 'Selecione um valor na escala contínua de 0 a 10'}
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
              {isWho5
                ? 'Atalhos: [0–5] · [← / →]'
                : "Atalhos: ['] = 0 · [1–9] · [0] = 10 · [← / →]"}
            </span>
            {selectedVal !== undefined && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">
                Selecionado: {selectedVal}/{isWho5 ? '5' : '10'}
              </span>
            )}
          </div>
        </div>

        <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
          {currentQuestion.text}
        </h3>

        {isWho5 ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
            role="radiogroup"
            aria-label={`Escala WHO-5 de 0 a 5 para a questão ${currentQuestion.number}`}
          >
            {[5, 4, 3, 2, 1, 0].map((val) => {
              const isSelected = selectedVal === val;
              const label = currentQuestion.optionLabels?.[val] ?? String(val);
              return (
                <button
                  key={val}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectValue(currentQuestion.id, val)}
                  className={`p-3.5 rounded-xl font-bold text-left transition-all duration-150 cursor-pointer border-2 flex items-center gap-3 ${
                    isSelected
                      ? 'bg-indigo-600 border-indigo-500 dark:border-indigo-400 text-white shadow-lg shadow-indigo-600/25'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 dark:bg-slate-900/70 dark:border-slate-700/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:border-slate-500'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg font-mono font-black text-sm tabular-nums flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {val}
                  </span>
                  <span className="text-xs sm:text-sm font-bold leading-snug">{label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          /* 0–10 Likert Selector */
          <div>
            <div
              className="grid grid-cols-6 sm:grid-cols-11 gap-1.5 sm:gap-2"
              role="radiogroup"
              aria-label={`Escala de 0 a 10 para a questão ${currentQuestion.number}`}
            >
              {LIKERT_VALUES.map((val) => {
                const isSelected = selectedVal === val;
                const keyLabel = val === 0 ? "'" : val === 10 ? '0' : null;
                return (
                  <button
                    key={val}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectValue(currentQuestion.id, val)}
                    className={`min-h-[42px] sm:min-h-[52px] rounded-xl font-bold text-sm sm:text-base tabular-nums transition-all duration-150 cursor-pointer border-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 flex flex-col items-center justify-center leading-none ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-500 dark:border-indigo-400 text-white shadow-lg shadow-indigo-600/25 scale-[1.03]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-900 dark:bg-slate-900/70 dark:border-slate-700/80 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:border-slate-500 dark:hover:text-white'
                    }`}
                  >
                    <span>{val}</span>
                    {keyLabel && (
                      <span
                        className={`hidden sm:inline text-[9px] font-mono mt-0.5 ${
                          isSelected ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        [{keyLabel}]
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Semantic anchors */}
            <div className="mt-2 flex items-center justify-between text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 px-0.5 gap-2">
              <span className="text-left font-medium">
                0 · {currentQuestion.anchorMin}
              </span>
              <span className="text-center hidden sm:inline text-slate-400 dark:text-slate-500">
                5 · {currentQuestion.anchorMid}
              </span>
              <span className="text-right font-medium">
                10 · {currentQuestion.anchorMax}
              </span>
            </div>
          </div>
        )}

        {/* Optional scientific context (keeps subscale hidden unless clicked) */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setShowExplanation(!showExplanation)}
            className="text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 flex items-center gap-1.5 font-medium cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showExplanation ? 'Ocultar contexto científico' : 'Sobre este item'}</span>
          </button>
          {showExplanation && (
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/70 p-3 rounded-xl border border-slate-200 dark:border-slate-800 leading-relaxed">
              <strong className="text-indigo-700 dark:text-indigo-300">
                {currentQuestion.subscaleName}:
              </strong>{' '}
              {currentQuestion.explanation}
            </p>
          )}
        </div>
      </div>
    </QuestionnaireShell>
  );
};
