import React, { useEffect, useRef, useState } from 'react';
import { AssessmentAnswers, DimensionKey, ParticipantInfo } from '../types/perfilMental';
import { PERFIL_MENTAL_QUESTIONS } from '../data/perfilMentalQuestions';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle } from 'lucide-react';

interface QuestionnaireProps {
  participant: ParticipantInfo;
  onUpdateParticipant?: (info: ParticipantInfo) => void;
  answers: AssessmentAnswers;
  onSelectAnswer: (questionId: number, dimension: DimensionKey) => void;
  onFinish: () => void;
  currentIndex?: number;
  onIndexChange?: (idx: number) => void;
  disabled?: boolean;
}

export const Questionnaire: React.FC<QuestionnaireProps> = ({
  answers,
  onSelectAnswer,
  onFinish,
  currentIndex: controlledIndex,
  onIndexChange,
  disabled = false,
}) => {
  const [internalIndex, setInternalIndex] = useState(0);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const currentIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;
  const setCurrentIndex = (next: number) => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (onIndexChange) onIndexChange(next);
    else setInternalIndex(next);
  };

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const totalQuestions = PERFIL_MENTAL_QUESTIONS.length;
  const currentQuestion = PERFIL_MENTAL_QUESTIONS[currentIndex];
  const selectedDimension = answers[currentQuestion.id];

  const answeredCount = PERFIL_MENTAL_QUESTIONS.filter((q) => answers[q.id] !== undefined).length;
  const isAllAnswered = answeredCount === totalQuestions;

  const handleChooseOption = (dimension: DimensionKey) => {
    onSelectAnswer(currentQuestion.id, dimension);
    setValidationNotice(null);
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (currentIndex < totalQuestions - 1) {
      const target = currentIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        if (onIndexChange) onIndexChange(target);
        else setInternalIndex(target);
        advanceTimerRef.current = null;
      }, 180);
    }
  };

  const handleAttemptFinish = () => {
    const firstMissingIdx = PERFIL_MENTAL_QUESTIONS.findIndex((q) => answers[q.id] === undefined);
    if (firstMissingIdx !== -1) {
      const missingCount = totalQuestions - answeredCount;
      setValidationNotice(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissingIdx + 1}.`
      );
      setCurrentIndex(firstMissingIdx);
      return;
    }
    setValidationNotice(null);
    onFinish();
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleAttemptFinish();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
        return;
      }

      const letterIdx = ['A', 'B', 'C', 'D'].indexOf(e.key.toUpperCase());
      if (letterIdx !== -1 && currentQuestion.options[letterIdx]) {
        e.preventDefault();
        handleChooseOption(currentQuestion.options[letterIdx].dimension);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIndex, isAllAnswered, currentQuestion, answers]);

  return (
    <div className="flex-1 flex flex-col justify-between gap-3 sm:gap-4">
      <div className="space-y-2.5 sm:space-y-4">
        {validationNotice && (
          <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{validationNotice}</span>
          </div>
        )}

        {/* Status indicator */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-bold tracking-wider text-cyan-600 dark:text-cyan-400 uppercase">
            Questão {currentIndex + 1} de {totalQuestions}
          </span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
              Atalhos: [A–D] · [← / →]
            </span>
            {selectedDimension ? (
              <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Respondida
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400 font-semibold">Pendente</span>
            )}
          </div>
        </div>

        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
          {currentQuestion.prompt}
        </h2>

        {/* 4 Alternativas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedDimension === option.dimension;
            const letters = ['A', 'B', 'C', 'D'];

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleChooseOption(option.dimension)}
                className={`w-full text-left p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all duration-150 flex items-center justify-between gap-3 group cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-600 shadow-sm'
                    : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-cyan-400 dark:hover:border-cyan-500'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg sm:rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-cyan-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {letters[idx]}
                  </div>
                  <span
                    className={`text-xs sm:text-sm font-medium leading-snug ${
                      isSelected
                        ? 'text-slate-900 dark:text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {option.text}
                  </span>
                </div>

                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'border-cyan-600 bg-cyan-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controles de Navegação */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Anterior</span>
        </button>

        <div className="flex items-center gap-3">
          {currentIndex === totalQuestions - 1 ? (
            <button
              type="button"
              onClick={handleAttemptFinish}
              className={`px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md cursor-pointer ${
                isAllAnswered
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-cyan-600 hover:bg-cyan-700 text-white'
              }`}
            >
              <span>Finalizar e Ver Relatório</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-cyan-600 hover:bg-cyan-700 text-white shadow-md flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{selectedDimension ? 'Próxima Pergunta' : 'Pular / Próxima'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
