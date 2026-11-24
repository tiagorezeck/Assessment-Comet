import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SCARF_QUESTIONS,
  calculateScarfScores,
  rankScarf,
  ScarfDomain,
  ScarfOption,
} from './scarfData';
import { ScarfResponseData } from './types';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { AuthUser } from '../../types/auth';
import {
  AssessmentBlockStatus,
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  QuestionnaireShell,
  buildQuestionStatuses,
  markVisitedRange,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';

type Step = 'testing' | 'submitting';

function shuffled<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed + 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface ScarfTestComponentProps {
  currentUser?: AuthUser;
  onFinish: (result: ScarfResponseData) => void;
  onCancel: () => void;
}

export const ScarfTestComponent: React.FC<ScarfTestComponentProps> = ({
  currentUser,
  onFinish,
  onCancel,
}) => {
  const config = getAssessmentConfig('scarf');
  const participantName = currentUser?.name || 'Participante';
  const participantEmail = currentUser?.email || '';
  const participantPhone = currentUser?.whatsapp || '';

  const [introAccepted, setIntroAccepted] = useState(false);
  const [step, setStep] = useState<Step>('testing');
  const [index, setIndex] = useState(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [answers, setAnswers] = useState<Record<string, ScarfDomain>>({});
  const [error, setError] = useState('');
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = SCARF_QUESTIONS.length;
  const answeredCount = Object.keys(answers).length;

  const optionOrders = useMemo<ScarfOption[][]>(
    () => SCARF_QUESTIONS.map((q, i) => shuffled(q.options, i * 7 + 3)),
    []
  );

  const questionStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        total,
        index,
        visitedIndices,
        (idx) => answers[String(idx)] !== undefined
      ),
    [total, index, visitedIndices, answers]
  );

  const jumpToQuestion = useCallback(
    (nextIdx: number) => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      const clamped = Math.max(0, Math.min(total - 1, nextIdx));
      setVisitedIndices((prev) => markVisitedRange(prev, index, clamped));
      setIndex(clamped);
      setError('');
    },
    [index, total]
  );

  const handleExpire = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setAnswers({});
    setIndex(0);
    setVisitedIndices(new Set([0]));
    setError('');
    setStatusModal('expired');
  }, []);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: introAccepted && step === 'testing' && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setAnswers({});
    setIndex(0);
    setVisitedIndices(new Set([0]));
    setError('');
    setStep('testing');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleRequestExit = () => {
    if (!introAccepted || answeredCount === 0) {
      onCancel();
      return;
    }
    setStatusModal('confirm_exit');
  };

  function submit(finalAnswers: Record<string, ScarfDomain>) {
    let firstMissing = -1;
    for (let i = 0; i < total; i++) {
      if (finalAnswers[String(i)] === undefined) {
        firstMissing = i;
        break;
      }
    }
    if (firstMissing >= 0) {
      setVisitedIndices((prev) => markVisitedRange(prev, index, firstMissing));
      setIndex(firstMissing);
      setError(`Questão ${firstMissing + 1} de ${total} pendente. Responda para concluir.`);
      return;
    }

    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    setStep('submitting');
    try {
      const scores = calculateScarfScores(finalAnswers);
      const ranking = rankScarf(scores);
      const newEntry: ScarfResponseData = {
        id: `scarf_${Date.now()}`,
        name: participantName,
        email: participantEmail,
        phone: participantPhone || undefined,
        created_at: new Date().toISOString(),
        answers: finalAnswers,
        scores,
        ranking,
      };

      setTimeout(() => {
        onFinish(newEntry);
      }, 350);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar respostas. Tente novamente.');
      setStep('testing');
    }
  }

  function choose(chosenDomain: ScarfDomain) {
    const next = { ...answers, [String(index)]: chosenDomain };
    setAnswers(next);
    setError('');
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (index + 1 >= total) {
      const allAnswered = Object.keys(next).length === total;
      if (allAnswered) {
        submit(next);
      }
    } else {
      const nextIdx = index + 1;
      advanceTimerRef.current = setTimeout(() => {
        setVisitedIndices((prev) => markVisitedRange(prev, index, nextIdx));
        setIndex(nextIdx);
      }, 150);
    }
  }

  function goBack() {
    if (index === 0) return;
    jumpToQuestion(index - 1);
  }

  function goNext() {
    if (index + 1 >= total) {
      submit(answers);
    } else {
      jumpToQuestion(index + 1);
    }
  }

  useEffect(() => {
    if (!introAccepted || step !== 'testing' || statusModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const currentOpts = optionOrders[index];
      const letterIdx = ['A', 'B', 'C', 'D', 'E'].indexOf(e.key.toUpperCase());
      if (letterIdx !== -1 && currentOpts?.[letterIdx]) {
        e.preventDefault();
        choose(currentOpts[letterIdx].domain);
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [introAccepted, step, statusModal, index, answers, optionOrders]);

  if (step === 'submitting') {
    return (
      <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 transition-colors flex flex-col">
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={total}
          totalSteps={total}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={false}
          onExit={onCancel}
          accentColor={config.accentColor}
          showSubBanner={false}
        />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center space-y-4 bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full mx-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Apurando Mapa SCARF...
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
              Consolidando pesos, frequências neurais e gerando seu relatório neurocomportamental completo.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const q = SCARF_QUESTIONS[index];
  const currentOptions = optionOrders[index];
  const currentSelected = answers[String(index)];

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col">
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={introAccepted ? answeredCount : 0}
        totalSteps={total}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={introAccepted && step === 'testing' && !statusModal}
        onExit={handleRequestExit}
        accentColor={config.accentColor}
        showSubBanner={introAccepted}
      />

      {!introAccepted ? (
        <AssessmentIntroCard
          config={config}
          participantName={participantName}
          onStart={() => {
            resetTimer(config.maxSeconds);
            setIntroAccepted(true);
          }}
          onCancel={onCancel}
        />
      ) : (
        <main className="flex-1 min-h-0 flex flex-col">
          <QuestionnaireShell
            title={config.title}
            subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
            currentIndex={index + 1}
            totalItems={total}
            questionStatuses={questionStatuses}
            onJumpToQuestion={jumpToQuestion}
            categoryTag={`Cenário Situacional · ${index + 1} de ${total}`}
            participantName={participantName}
            accentColor={config.accentColor}
            footerNav={
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={index === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-md hover:brightness-110 cursor-pointer transition-all"
                  style={{ backgroundColor: config.accentColor }}
                >
                  <span>
                    {index + 1 >= total
                      ? 'Finalizar Teste'
                      : currentSelected !== undefined
                      ? 'Próxima Pergunta'
                      : 'Pular / Próxima'}
                  </span>
                  {index + 1 >= total ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </div>
            }
          >
            <div className="space-y-3 sm:space-y-4">
              {error && (
                <div className="p-2.5 sm:p-3 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl lg:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                  {q.text}
                </h2>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Escolha a alternativa que mais espontaneamente reflete sua reação habitual:
                  </p>
                  <span className="hidden sm:inline font-mono text-[11px] text-slate-400 shrink-0">
                    Atalhos: [A–E] · [← / →]
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                {currentOptions.map((opt, i) => {
                  const isSelected = currentSelected === opt.domain;
                  const letter = ['A', 'B', 'C', 'D', 'E'][i] || String.fromCharCode(65 + i);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => choose(opt.domain)}
                      className={`group rounded-xl sm:rounded-2xl border-2 p-3 sm:p-4 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 ring-2 ring-blue-500/20 shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/20'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg border flex items-center justify-center shrink-0 font-mono text-xs font-extrabold transition-all ${
                            isSelected
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 group-hover:border-blue-500 group-hover:text-blue-600'
                          }`}
                        >
                          {letter}
                        </span>
                        <span
                          className={`text-xs sm:text-sm font-semibold leading-snug ${
                            isSelected
                              ? 'text-blue-900 dark:text-blue-200'
                              : 'text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-300'
                          }`}
                        >
                          {opt.text}
                        </span>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                          isSelected
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </QuestionnaireShell>
        </main>
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeFailInfo.elapsed}
        minRequiredSeconds={timeFailInfo.minRequired}
        onRestart={handleRestart}
        onExit={onCancel}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default ScarfTestComponent;
