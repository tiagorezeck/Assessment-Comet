import React, { useCallback, useMemo, useRef, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { QUESTIONS_30 } from './data/questions30';
import { TKIAssessmentResult, UserProfile } from './types/tki';
import { calculateTKIAssessment } from './engine/tkiScoringEngine';
import { TKIReport } from './components/TKIReport';
import { TKIQuestionCard } from './components/TKIQuestionCard';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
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

export interface TKIModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'quiz' | 'result';
  initialResult?: TKIAssessmentResult | null;
}

export const TKIModule: React.FC<TKIModuleProps> = ({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'quiz',
  initialResult = null,
}) => {
  const config = getAssessmentConfig('tki');
  const participantName = currentUser.name || 'Participante';

  const [step, setStep] = useState<'quiz' | 'result'>(initialViewMode);
  const [introAccepted, setIntroAccepted] = useState<boolean>(initialViewMode === 'result');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [validationNotice, setValidationNotice] = useState<string | null>(null);
  const [answersMap, setAnswersMap] = useState<Record<number, 'A' | 'B'>>({});
  const [result, setResult] = useState<TKIAssessmentResult | null>(initialResult);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tkiStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        QUESTIONS_30.length,
        currentQuestionIndex,
        visitedIndices,
        (idx) => answersMap[QUESTIONS_30[idx].id] !== undefined
      ),
    [currentQuestionIndex, visitedIndices, answersMap]
  );

  const jumpToQuestion = useCallback(
    (nextIdx: number) => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      const clamped = Math.max(0, Math.min(QUESTIONS_30.length - 1, nextIdx));
      setVisitedIndices((prev) => markVisitedRange(prev, currentQuestionIndex, clamped));
      setCurrentQuestionIndex(clamped);
      setValidationNotice(null);
    },
    [currentQuestionIndex]
  );

  const handleExpire = useCallback(() => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setAnswersMap({});
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setValidationNotice(null);
    setStatusModal('expired');
  }, []);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: step === 'quiz' && introAccepted && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    setAnswersMap({});
    setResult(null);
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setValidationNotice(null);
    setStep('quiz');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleSelectOption = (questionId: number, option: 'A' | 'B') => {
    const nextAnswers = {
      ...answersMap,
      [questionId]: option,
    };
    setAnswersMap(nextAnswers);
    setValidationNotice(null);

    if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    if (currentQuestionIndex < QUESTIONS_30.length - 1) {
      const nextIdx = currentQuestionIndex + 1;
      advanceTimerRef.current = setTimeout(() => {
        setVisitedIndices((prev) => markVisitedRange(prev, currentQuestionIndex, nextIdx));
        setCurrentQuestionIndex(nextIdx);
      }, 180);
    }
  };

  const handleSubmitTest = () => {
    const firstMissingIdx = QUESTIONS_30.findIndex((q) => answersMap[q.id] === undefined);
    if (firstMissingIdx >= 0) {
      setVisitedIndices((prev) => markVisitedRange(prev, currentQuestionIndex, firstMissingIdx));
      setCurrentQuestionIndex(firstMissingIdx);
      setValidationNotice(`Par ${firstMissingIdx + 1} de ${QUESTIONS_30.length} pendente. Escolha A ou B para concluir.`);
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

    const userProfile: UserProfile = {
      fullName: participantName,
      email: currentUser.email || '',
      organizationOrRole: currentUser.companyName || currentUser.profissao || '',
      mode: 'local_anonymous',
    };

    const calculated = calculateTKIAssessment(answersMap, userProfile);
    setResult(calculated);

    const record: CompletedTestRecord = {
      id: `rec_tki_${Date.now()}`,
      testType: 'tki',
      testTitle: 'Gestão de Conflitos TKI (Thomas-Kilmann)',
      participantId: currentUser.id,
      participantName,
      participantEmail: currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round((calculated.scores.competing.rawScore / 12) * 100),
        I: Math.round((calculated.scores.collaborating.rawScore / 12) * 100),
        S: Math.round((calculated.scores.compromising.rawScore / 12) * 100),
        C: Math.round((calculated.scores.avoiding.rawScore / 12) * 100),
      },
      primaryStyle: 'D',
      blendKey: 'TKI',
      tkiResult: calculated,
    };

    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }

    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {
      // ignore
    }

    setStep('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalAnswered = Object.keys(answersMap).length;
  const canSubmit = totalAnswered === QUESTIONS_30.length;

  const handleRequestExit = () => {
    if (!introAccepted || totalAnswered === 0) {
      onClose();
      return;
    }
    setStatusModal('confirm_exit');
  };

  if (step === 'quiz') {
    const currentQuestion = QUESTIONS_30[currentQuestionIndex];
    const hasCurrentAnswer = answersMap[currentQuestion.id] !== undefined;

    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col">
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={introAccepted ? totalAnswered : 0}
          totalSteps={QUESTIONS_30.length}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={introAccepted && !statusModal}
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
            onCancel={onClose}
          />
        ) : (
          <main className="flex-1 flex flex-col">
            <QuestionnaireShell
              title={config.title}
              subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
              currentIndex={currentQuestionIndex + 1}
              totalItems={QUESTIONS_30.length}
              questionStatuses={tkiStatuses}
              onJumpToQuestion={jumpToQuestion}
              categoryTag="Escolha Forçada · Estilo de Conflito"
              participantName={participantName}
              accentColor={config.accentColor}
              footerNav={
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => jumpToQuestion(currentQuestionIndex - 1)}
                    disabled={currentQuestionIndex === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold uppercase tracking-wider disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Anterior</span>
                  </button>

                  {currentQuestionIndex < QUESTIONS_30.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => jumpToQuestion(currentQuestionIndex + 1)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-xs font-extrabold uppercase tracking-wider shadow-md hover:brightness-110 cursor-pointer transition-all"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      <span>{hasCurrentAnswer ? 'Próxima Pergunta' : 'Pular / Próxima'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmitTest}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold uppercase tracking-wider shadow-md cursor-pointer transition-all"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Concluir e Ver Relatório</span>
                    </button>
                  )}
                </div>
              }
            >
              {validationNotice && (
                <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>{validationNotice}</span>
                </div>
              )}
              <TKIQuestionCard
                question={currentQuestion}
                questionIndex={currentQuestionIndex}
                totalQuestions={QUESTIONS_30.length}
                selectedOption={answersMap[currentQuestion.id]}
                onSelectOption={handleSelectOption}
                onPrevious={() => jumpToQuestion(currentQuestionIndex - 1)}
                onNext={() =>
                  currentQuestionIndex < QUESTIONS_30.length - 1
                    ? jumpToQuestion(currentQuestionIndex + 1)
                    : handleSubmitTest()
                }
                onSubmit={handleSubmitTest}
                canSubmit={canSubmit}
                hideNavigation
                disabled={Boolean(statusModal)}
              />
            </QuestionnaireShell>
          </main>
        )}

        <AssessmentStatusModal
          status={statusModal}
          testTitle={config.title}
          elapsedSeconds={timeFailInfo.elapsed}
          minRequiredSeconds={timeFailInfo.minRequired}
          onRestart={handleRestart}
          onExit={onClose}
          onResume={() => setStatusModal(null)}
        />
      </div>
    );
  }

  if (step === 'result' && result) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <AssessmentHeader
          testTitle={config.title}
          isReportMode
          onExit={onClose}
          accentColor={config.accentColor}
          rightExtra={
            <button
              type="button"
              onClick={handleRestart}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white text-xs font-bold transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Refazer</span>
            </button>
          }
        />
        <div className="w-full max-w-[210mm] mx-auto p-4 sm:p-6 print:p-0">
          <TKIReport
            result={result}
            onReset={handleRestart}
            onExportPDF={() => {
              window.print();
            }}
            isExporting={false}
            webhookStatus="idle"
            onSyncCloud={() => {}}
          />
        </div>
      </div>
    );
  }

  return null;
};

export default TKIModule;
