import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import {
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../components/assessment';
import {
  ENNEAGRAM_QUESTIONS,
  ENNEAGRAM_LIKERT_OPTIONS,
  EnneagramResult,
  scoreEnneagram,
} from './eneagramaData';

interface EneagramaQuizPageProps {
  participantName: string;
  onFinish: (result: EnneagramResult) => void;
  onProgress?: (answeredCount: number) => void;
  resetKey?: number;
  accentColor?: string;
  disabled?: boolean;
}

export const EneagramaQuizPage: React.FC<EneagramaQuizPageProps> = ({
  participantName,
  onFinish,
  onProgress,
  resetKey = 0,
  accentColor = '#D97706',
  disabled = false,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const [isFinishing, setIsFinishing] = useState(false);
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
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    setAnswers({});
    setValidationNotice(null);
    setIsFinishing(false);
    onProgress?.(0);
  }, [resetKey]);

  const totalQuestions = ENNEAGRAM_QUESTIONS.length;
  const currentQ = ENNEAGRAM_QUESTIONS[currentIdx];
  const currentAnswer = currentQ ? answers[currentQ.id] : undefined;
  const answeredCount = Object.keys(answers).length;

  const navigateTo = (nextIdx: number) => {
    clearAdvanceTimer();
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentIdx, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentIdx(nextIdx);
  };

  const handleSelectOption = (questionId: number, val: number) => {
    if (isFinishing) return;
    clearAdvanceTimer();
    setValidationNotice(null);

    const nextAnswers = { ...answers, [questionId]: val };
    setAnswers(nextAnswers);
    onProgress?.(Object.keys(nextAnswers).length);

    if (currentIdx < totalQuestions - 1) {
      const target = currentIdx + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateTo(target);
      }, 170);
    }
  };

  const handleFinishWithValidation = (ansMap: Record<number, number>) => {
    let firstMissing = -1;
    let missingCount = 0;
    for (let i = 0; i < totalQuestions; i++) {
      const qId = ENNEAGRAM_QUESTIONS[i].id;
      if (typeof ansMap[qId] !== 'number') {
        if (firstMissing === -1) firstMissing = i;
        missingCount++;
      }
    }

    if (firstMissing !== -1) {
      setValidationNotice(
        `Ainda ${missingCount === 1 ? 'falta 1 questão sem resposta' : `faltam ${missingCount} questões sem resposta`}. Direcionamos você para a questão ${firstMissing + 1}.`
      );
      navigateTo(firstMissing);
      return;
    }

    setValidationNotice(null);
    setIsFinishing(true);
    const result = scoreEnneagram(ansMap);
    window.setTimeout(() => {
      setIsFinishing(false);
      onFinish(result);
    }, 150);
  };

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (['0', '1', '2', '3', '4', '5', '6'].includes(e.key) && currentQ) {
        e.preventDefault();
        handleSelectOption(currentQ.id, Number(e.key));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIdx < totalQuestions - 1) navigateTo(currentIdx + 1);
        else handleFinishWithValidation(answers);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        e.preventDefault();
        navigateTo(currentIdx - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, currentIdx, currentQ, answers, totalQuestions]);

  const questionStatuses = buildQuestionStatuses(
    totalQuestions,
    currentIdx,
    visitedIndices,
    (idx) => {
      const q = ENNEAGRAM_QUESTIONS[idx];
      return Boolean(q && typeof answers[q.id] === 'number');
    }
  );

  const footerNav = (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => navigateTo(Math.max(0, currentIdx - 1))}
        disabled={currentIdx === 0 || isFinishing}
        className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Anterior</span>
      </button>

      {currentIdx < totalQuestions - 1 ? (
        <button
          type="button"
          onClick={() => navigateTo(Math.min(totalQuestions - 1, currentIdx + 1))}
          className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold transition-colors shadow-sm cursor-pointer"
        >
          <span>{typeof currentAnswer === 'number' ? 'Próxima' : 'Pular / Próxima'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => handleFinishWithValidation(answers)}
          disabled={isFinishing}
          className={`inline-flex items-center gap-2 px-5 sm:px-6 py-2 rounded-xl text-xs font-extrabold text-white transition-all shadow-md cursor-pointer ${
            answeredCount === totalQuestions
              ? 'bg-emerald-600 hover:bg-emerald-500'
              : 'bg-slate-900 dark:bg-amber-600 hover:bg-slate-800 dark:hover:bg-amber-500'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Finalizar e Gerar Relatório</span>
        </button>
      )}
    </div>
  );

  return (
    <QuestionnaireShell
      title="Eneagrama — Personalidade e Autoconhecimento"
      subtitle="AVALIE O QUANTO CADA AFIRMAÇÃO DESCREVE SEUS IMPULSOS E MOTIVAÇÕES NATURAIS"
      currentIndex={currentIdx + 1}
      totalItems={totalQuestions}
      categoryTag="Bônus · Eneagrama"
      participantName={participantName}
      accentColor={accentColor}
      questionStatuses={questionStatuses}
      onJumpToQuestion={(idx) => {
        setValidationNotice(null);
        navigateTo(idx);
      }}
      footerNav={footerNav}
    >
      {validationNotice && (
        <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700/70 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2 font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{validationNotice}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Afirmação {currentIdx + 1} de {totalQuestions}
          </span>
          <span className="hidden sm:inline font-mono text-[11px] text-slate-400">
            Atalhos: [0–6] · [← / →]
          </span>
        </div>
        <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white leading-snug">
          "{currentQ.text}"
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Selecione na escala de 0 (Discordo Totalmente) a 6 (Concordo Totalmente).
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-7 gap-2 sm:gap-2.5">
        {ENNEAGRAM_LIKERT_OPTIONS.map((opt) => {
          const isSelected = currentAnswer === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelectOption(currentQ.id, opt.value)}
              disabled={isFinishing}
              className={`rounded-xl sm:rounded-2xl border-2 px-3.5 py-2.5 sm:px-2 sm:py-4 flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 ${
                isSelected
                  ? 'border-amber-500 bg-amber-500 text-white shadow-md scale-[1.01]'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:border-amber-400 dark:hover:border-amber-500/70'
              }`}
            >
              <span className="text-lg sm:text-2xl font-black font-mono tabular-nums">
                {opt.value}
              </span>
              <span
                className={`text-[11px] sm:text-[10.5px] font-bold whitespace-pre-line text-center leading-tight ${
                  isSelected ? 'text-white' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {opt.label}
              </span>
            </button>
          );
        })}
      </div>

      {isFinishing && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-2">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Calculando tipo dominante, asa e linhas de integração do Eneagrama...</span>
        </div>
      )}
    </QuestionnaireShell>
  );
};

export default EneagramaQuizPage;
