import React, { useEffect, useState } from 'react';
import { LikertValue } from '../types/assessment';
import { QUESTIONS, DIMENSIONS, LIKERT_OPTIONS } from '../data/questions';
import { QuestionStatus, QuestionnaireShell } from '../../../components/assessment';
import { AlertTriangle, Check } from 'lucide-react';

interface QuestionnaireScreenProps {
  currentIndex: number;
  answers: Record<number, LikertValue>;
  participantName?: string;
  accentColor?: string;
  disabled?: boolean;
  questionStatuses: QuestionStatus[];
  onJumpToQuestion: (index0: number) => void;
  onAnswer: (questionId: number, value: LikertValue) => void;
  onNext: () => void;
  onPrev: () => void;
  onViewReport: () => void;
}

export const QuestionnaireScreen: React.FC<QuestionnaireScreenProps> = ({
  currentIndex,
  answers,
  participantName,
  accentColor = '#F43F5E',
  disabled = false,
  questionStatuses,
  onJumpToQuestion,
  onAnswer,
  onNext,
  onPrev,
  onViewReport,
}) => {
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  const currentQuestion = QUESTIONS[currentIndex];
  const dimension = DIMENSIONS[currentQuestion.dimensionId];
  const selectedValue = answers[currentQuestion.id];
  const answeredCount = Object.keys(answers).length;
  const isAllAnswered = answeredCount === QUESTIONS.length;

  const handleSelectOption = (value: LikertValue) => {
    setValidationNotice(null);
    onAnswer(currentQuestion.id, value);
  };

  const handleAttemptFinish = () => {
    const firstMissingIdx = QUESTIONS.findIndex((q) => answers[q.id] === undefined);
    if (firstMissingIdx !== -1) {
      const missingCount = QUESTIONS.length - answeredCount;
      setValidationNotice(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissingIdx + 1}.`
      );
      onJumpToQuestion(firstMissingIdx);
      return;
    }
    setValidationNotice(null);
    onViewReport();
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelectOption(parseInt(e.key, 10) as LikertValue);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex < QUESTIONS.length - 1) onNext();
        else handleAttemptFinish();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        e.preventDefault();
        onPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIndex, currentQuestion.id, answeredCount]);

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={onPrev}
        disabled={currentIndex === 0}
        className={`px-3.5 sm:px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
          currentIndex === 0
            ? 'opacity-40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
        <span>Anterior</span>
      </button>

      {currentIndex === QUESTIONS.length - 1 ? (
        <button
          type="button"
          onClick={handleAttemptFinish}
          className={`px-5 sm:px-6 py-2 rounded-xl text-white text-xs font-extrabold flex items-center gap-2 transition-all shadow-md cursor-pointer ${
            isAllAnswered
              ? 'bg-emerald-600 hover:bg-emerald-500'
              : 'bg-rose-600 hover:bg-rose-500'
          }`}
        >
          <span>Concluir e Ver Relatório</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      ) : (
        <button
          type="button"
          onClick={onNext}
          className="px-5 sm:px-6 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
        >
          <span>{selectedValue !== undefined ? 'Próxima' : 'Pular / Próxima'}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );

  return (
    <QuestionnaireShell
      title="Inteligência Emocional (COMET IE)"
      subtitle="AVALIAÇÃO DAS 5 DIMENSÕES DA INTELIGÊNCIA EMOCIONAL"
      currentIndex={currentIndex + 1}
      totalItems={QUESTIONS.length}
      categoryTag={`0${dimension.order}. ${dimension.name} · ${dimension.metaphor}`}
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        setValidationNotice(null);
        onJumpToQuestion(idx);
      }}
      footerNav={footerNav}
    >
      {validationNotice && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{validationNotice}</span>
        </div>
      )}

      {/* Question Statement */}
      <div className="min-h-[44px] sm:min-h-[56px] flex items-center">
        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight">
          {currentQuestion.text}
        </h2>
      </div>

      {/* Likert Scale Options (1 to 5) */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
        {LIKERT_OPTIONS.map((opt) => {
          const isSelected = selectedValue === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelectOption(opt.value as LikertValue)}
              className={`w-full py-2.5 px-3.5 sm:py-3.5 sm:px-3 rounded-xl sm:rounded-2xl border-2 text-left sm:text-center flex sm:flex-col items-center justify-between gap-2.5 sm:gap-2 transition-all cursor-pointer group relative ${
                isSelected
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-500 text-slate-900 dark:text-white ring-2 ring-rose-500/25 shadow-sm'
                  : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
                <div
                  className={`w-8 h-8 rounded-xl font-mono text-xs sm:text-sm font-bold flex items-center justify-center transition-colors shrink-0 ${
                    isSelected
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'
                  }`}
                >
                  {opt.value}
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold block text-slate-900 dark:text-white leading-tight">
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden lg:block mt-1 leading-snug">
                    {opt.description}
                  </span>
                </div>
              </div>

              {isSelected && (
                <div className="sm:hidden w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <p className="hidden sm:block text-[11px] text-slate-400 text-center font-mono">
        Atalhos: [1–5] · [← / →]
      </p>
    </QuestionnaireShell>
  );
};
