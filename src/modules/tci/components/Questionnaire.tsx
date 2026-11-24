import React, { useState, useEffect, useRef } from 'react';
import { TCI_QUESTIONS, TCI_DIMENSION_META } from '../data/tciQuestions';
import { TciResult } from '../types/tci';
import {
  calculateTciScores,
  matchClosestArchetype,
  buildTciPsychometricAnalysis,
} from '../utils/scoring';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, Check } from 'lucide-react';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';

interface QuestionnaireProps {
  participantName: string;
  answers?: Record<number, number>;
  onChangeAnswers?: (next: Record<number, number>) => void;
  initialAnswers?: Record<number, number>;
  accentColor?: string;
  resetKey?: number;
  disabled?: boolean;
  onComplete: (result: TciResult) => void;
}

const LIKERT_OPTIONS = [
  { val: 1, label: 'Discordo Totalmente' },
  { val: 2, label: 'Discordo Parcialmente' },
  { val: 3, label: 'Neutro / Indiferente' },
  { val: 4, label: 'Concordo Parcialmente' },
  { val: 5, label: 'Concordo Totalmente' },
];

export const Questionnaire: React.FC<QuestionnaireProps> = ({
  participantName,
  answers: controlledAnswers,
  onChangeAnswers,
  initialAnswers = {},
  accentColor = '#059669',
  resetKey = 0,
  disabled = false,
  onComplete,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [internalAnswers, setInternalAnswers] = useState<Record<number, number>>(initialAnswers);
  const answers = controlledAnswers !== undefined ? controlledAnswers : internalAnswers;
  const setAnswers = (next: Record<number, number>) => {
    if (onChangeAnswers) onChangeAnswers(next);
    else setInternalAnswers(next);
  };
  const [validationError, setValidationError] = useState('');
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

  const currentQuestion = TCI_QUESTIONS[currentIndex];
  const totalQuestions = TCI_QUESTIONS.length;
  const answeredCount = TCI_QUESTIONS.filter((q) => answers[q.id] !== undefined).length;
  const dimMeta = TCI_DIMENSION_META[currentQuestion.dimension];
  const isCurrentAnswered = answers[currentQuestion.id] !== undefined;

  const handleSelectOption = (value: number) => {
    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);
    if (validationError) setValidationError('');
    clearAdvanceTimer();

    if (currentIndex < totalQuestions - 1) {
      const target = currentIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

  const handleFinish = () => {
    const missingIdx = TCI_QUESTIONS.findIndex((q) => answers[q.id] === undefined);
    if (missingIdx !== -1) {
      const missingCount = totalQuestions - answeredCount;
      setValidationError(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${missingIdx + 1}.`
      );
      navigateToIndex(missingIdx);
      return;
    }

    setValidationError('');
    const scores = calculateTciScores(answers);
    const matchedArchetype = matchClosestArchetype(scores);
    const analysis = buildTciPsychometricAnalysis(scores, matchedArchetype);

    const result: TciResult = {
      id: `tci_${Date.now()}`,
      name: participantName || 'Participante',
      date: new Date().toLocaleDateString('pt-BR'),
      completedAt: new Date().toISOString(),
      scores,
      archetype: matchedArchetype.name,
      answers: { ...answers },
      analysis,
    };

    onComplete(result);
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(Number(e.key));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < totalQuestions - 1) navigateToIndex(currentIndex + 1);
        else handleFinish();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        navigateToIndex(currentIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIndex, currentQuestion, answers]);

  const questionStatuses = buildQuestionStatuses(
    totalQuestions,
    currentIndex,
    visitedIndices,
    (idx) => {
      const q = TCI_QUESTIONS[idx];
      return q ? answers[q.id] !== undefined : false;
    }
  );

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => currentIndex > 0 && navigateToIndex(currentIndex - 1)}
        disabled={currentIndex === 0}
        className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
          currentIndex === 0
            ? 'opacity-40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Anterior</span>
      </button>

      {currentIndex === totalQuestions - 1 ? (
        <button
          type="button"
          onClick={handleFinish}
          className="px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md flex items-center gap-2 transition-colors cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Gerar Meu Perfil TCI</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => currentIndex < totalQuestions - 1 && navigateToIndex(currentIndex + 1)}
          className="flex items-center gap-1.5 px-5 sm:px-6 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 transition-colors cursor-pointer"
        >
          <span>{isCurrentAnswered ? 'Próxima' : 'Pular / Próxima'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  return (
    <QuestionnaireShell
      title="TCI — Temperamento & Caráter"
      subtitle={`INVENTÁRIO PSICOBIOLÓGICO DE CLONINGER · ${dimMeta.group.toUpperCase()}`}
      currentIndex={currentIndex + 1}
      totalItems={totalQuestions}
      categoryTag={dimMeta.fullLabel}
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        if (validationError) setValidationError('');
        navigateToIndex(idx);
      }}
      footerNav={footerNav}
    >
      {validationError && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 flex items-center gap-2 text-amber-800 dark:text-amber-200 text-xs font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="hidden sm:flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>Escala Likert de 1 a 5</span>
        <span>Atalhos: [1–5] · [← / →]</span>
      </div>

      {/* Question Text */}
      <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
        {currentQuestion.text}
      </h3>

      {/* Likert Options */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
        {LIKERT_OPTIONS.map((opt) => {
          const isSelected = answers[currentQuestion.id] === opt.val;
          return (
            <button
              key={opt.val}
              type="button"
              onClick={() => handleSelectOption(opt.val)}
              className={`w-full text-left sm:text-center py-2.5 px-3.5 sm:py-3.5 sm:px-3 rounded-xl sm:rounded-2xl border-2 transition-all flex sm:flex-col items-center justify-between sm:justify-center gap-2.5 sm:gap-2 font-medium text-xs sm:text-sm cursor-pointer ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-500/15 text-emerald-950 dark:text-white shadow-sm ring-2 ring-emerald-500/25'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 bg-slate-50/70 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs sm:text-sm font-mono font-bold shrink-0 ${
                    isSelected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {opt.val}
                </span>
                <span className="font-semibold leading-snug">{opt.label}</span>
              </div>
              {isSelected && <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 sm:hidden shrink-0" />}
            </button>
          );
        })}
      </div>
    </QuestionnaireShell>
  );
};
