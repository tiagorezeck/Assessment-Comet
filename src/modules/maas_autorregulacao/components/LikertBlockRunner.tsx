import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../../components/assessment';
import { LikertOption, LikertQuestion, ResponseMap } from '../types/assessment';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';

interface LikertBlockRunnerProps {
  title: string;
  subtitle: string;
  categoryTag: string;
  questionPromptLead?: string;
  questions: LikertQuestion[];
  options: LikertOption[];
  responses: ResponseMap;
  onAnswer: (questionId: string, value: number) => void;
  onComplete: () => void;
  onBackToPreviousBlock?: () => void;
  backButtonLabel?: string;
  finishButtonLabel?: string;
  participantName?: string;
  accentColor?: string;
  disabled?: boolean;
}

export const LikertBlockRunner: React.FC<LikertBlockRunnerProps> = ({
  title,
  subtitle,
  categoryTag,
  questionPromptLead = 'Com que frequência esta afirmação reflete sua experiência cotidiana?',
  questions,
  options,
  responses,
  onAnswer,
  onComplete,
  onBackToPreviousBlock,
  backButtonLabel = 'Voltar ao Bloco 1',
  finishButtonLabel = 'Finalizar e Gerar Relatório',
  participantName = 'Participante',
  accentColor = '#0D9488',
  disabled = false,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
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

  const totalQuestions = questions.length;
  const currentQ = questions[currentIdx];
  const selectedVal = currentQ ? responses[currentQ.id] : undefined;

  const navigateTo = useCallback(
    (nextIdx: number) => {
      clearAdvanceTimer();
      setVisitedIndices((prev) => {
        const updated = markVisitedRange(prev, currentIdx, nextIdx);
        updated.add(nextIdx);
        return updated;
      });
      setCurrentIdx(nextIdx);
    },
    [currentIdx]
  );

  const handleSelect = useCallback(
    (val: number) => {
      if (!currentQ) return;
      onAnswer(currentQ.id, val);
      setValidationNotice(null);
      clearAdvanceTimer();
      if (currentIdx < totalQuestions - 1) {
        const target = currentIdx + 1;
        advanceTimerRef.current = window.setTimeout(() => {
          navigateTo(target);
        }, 180);
      }
    },
    [currentQ, currentIdx, totalQuestions, onAnswer, navigateTo]
  );

  const isValidLikert = (v: unknown): v is number =>
    typeof v === 'number' && v >= 1 && v <= 5;

  const handleAttemptFinish = useCallback(() => {
    const firstMissing = questions.findIndex((q) => !isValidLikert(responses[q.id]));
    if (firstMissing !== -1) {
      const missingCount = questions.filter((q) => !isValidLikert(responses[q.id])).length;
      setValidationNotice(
        `Ainda ${
          missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`
        }. Direcionamos você para a questão ${firstMissing + 1}.`
      );
      navigateTo(firstMissing);
      return;
    }
    setValidationNotice(null);
    onComplete();
  }, [questions, responses, navigateTo, onComplete]);

  const handleNext = useCallback(() => {
    if (currentIdx < totalQuestions - 1) {
      navigateTo(currentIdx + 1);
    } else {
      handleAttemptFinish();
    }
  }, [currentIdx, totalQuestions, navigateTo, handleAttemptFinish]);

  const handleBack = useCallback(() => {
    if (currentIdx > 0) {
      navigateTo(currentIdx - 1);
    } else if (onBackToPreviousBlock) {
      onBackToPreviousBlock();
    }
  }, [currentIdx, navigateTo, onBackToPreviousBlock]);

  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        handleSelect(Number(e.key));
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, handleSelect, handleNext, handleBack]);

  const questionStatuses = buildQuestionStatuses(
    totalQuestions,
    currentIdx,
    visitedIndices,
    (idx) => {
      const q = questions[idx];
      return q ? isValidLikert(responses[q.id]) : false;
    }
  );

  if (!currentQ) return null;

  return (
    <QuestionnaireShell
      title={title}
      subtitle={subtitle}
      currentIndex={currentIdx + 1}
      totalItems={totalQuestions}
      categoryTag={`${categoryTag} · ${currentQ.contextLabel}`}
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        setValidationNotice(null);
        navigateTo(idx);
      }}
      footerNav={
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentIdx === 0 && !onBackToPreviousBlock}
            className="px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{currentIdx === 0 && onBackToPreviousBlock ? backButtonLabel : 'Anterior'}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            style={{ backgroundColor: currentIdx === totalQuestions - 1 ? '#059669' : accentColor }}
            className="px-5 sm:px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white transition-all flex items-center gap-2 shadow-md cursor-pointer hover:opacity-95"
          >
            {currentIdx === totalQuestions - 1 && <Sparkles className="w-3.5 h-3.5" />}
            <span>
              {currentIdx === totalQuestions - 1
                ? finishButtonLabel
                : selectedVal
                ? 'Próxima Questão'
                : 'Pular / Próxima'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      }
    >
      <div className="space-y-3 sm:space-y-4 select-none">
        {validationNotice && (
          <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{validationNotice}</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-bold uppercase tracking-wider" style={{ color: accentColor }}>
            {currentQ.contextLabel} · {currentQ.code}
          </span>
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
            Atalhos: [1–5] · [← / →]
          </span>
        </div>

        <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
          "{currentQ.prompt}"
        </h2>

        <div className="space-y-2 pt-1">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {questionPromptLead}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 sm:gap-3">
            {options.map((opt) => {
              const isSelected = selectedVal === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  style={
                    isSelected
                      ? { borderColor: accentColor, backgroundColor: `${accentColor}15` }
                      : undefined
                  }
                  className={`w-full py-2.5 px-3.5 sm:py-3.5 sm:px-3 rounded-xl sm:rounded-2xl border-2 transition-all text-left sm:text-center flex sm:flex-col items-center justify-between sm:justify-center cursor-pointer relative ${
                    isSelected
                      ? 'shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex sm:flex-col items-center gap-2.5 sm:gap-1.5">
                    <span
                      style={isSelected ? { backgroundColor: accentColor, color: '#fff' } : undefined}
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm tabular-nums transition-colors shrink-0 ${
                        isSelected
                          ? ''
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {opt.value}
                    </span>
                    <span
                      className={`text-xs sm:text-sm font-semibold leading-tight ${
                        isSelected
                          ? 'text-slate-900 dark:text-white'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </span>
                  </div>

                  {isSelected && (
                    <div
                      style={{ backgroundColor: accentColor }}
                      className="hidden sm:flex absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full text-white items-center justify-center shadow-xs"
                    >
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </QuestionnaireShell>
  );
};
