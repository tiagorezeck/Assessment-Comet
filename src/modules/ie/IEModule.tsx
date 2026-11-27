import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthUser, CompletedTestRecord, canViewReportAudit } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { LikertValue, AssessmentResult, PDIItem } from './types/assessment';
import { QUESTIONS } from './data/questions';
import { calculateDimensionScores } from './utils/scoring';
import { generateInitialPDI } from './utils/insights';
import { saveAssessmentState, savePDIReflections, resetAssessmentState } from './utils/storage';
import { QuestionnaireScreen } from './components/QuestionnaireScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { ReportScreen } from './components/ReportScreen';
import { ValidationModal } from './components/ValidationModal';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  buildQuestionStatuses,
  getAssessmentConfig,
  markVisitedRange,
  useAssessmentTimer,
} from '../../components/assessment';

export interface IEModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'welcome' | 'questionnaire' | 'review' | 'report' | 'result';
  initialResult?: AssessmentResult | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const IEModule: React.FC<IEModuleProps> = ({
  currentUser,
  initialViewMode = 'questionnaire',
  initialResult,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('ie');
  const canAudit = canViewReportAudit(currentUser);
  const [isValidationOpen, setIsValidationOpen] = useState(false);
  const isViewingSavedResult =
    (initialViewMode === 'report' || initialViewMode === 'result') && Boolean(initialResult);
  const resolvedInitialResult: AssessmentResult | null = initialResult || null;

  const [introAccepted, setIntroAccepted] = useState<boolean>(isViewingSavedResult);
  const [currentStep, setCurrentStep] = useState<'questionnaire' | 'review' | 'report'>(
    isViewingSavedResult ? 'report' : canAudit && initialViewMode === 'review' ? 'review' : 'questionnaire'
  );
  const [participantName, setParticipantName] = useState<string>(
    resolvedInitialResult?.participantName || currentUser?.name || ''
  );
  const [participantRole, setParticipantRole] = useState<string>(
    resolvedInitialResult?.participantRole || currentUser?.profissao || ''
  );
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [answers, setAnswers] = useState<Record<number, LikertValue>>(
    resolvedInitialResult?.answers || {}
  );
  const [completedResult, setCompletedResult] = useState<AssessmentResult | null>(
    resolvedInitialResult
  );
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeCheckInfo, setTimeCheckInfo] = useState<{ elapsed: number; min: number }>({
    elapsed: 0,
    min: config.minElapsedSeconds,
  });

  const recordIdRef = useRef<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => {
      window.removeEventListener('themechange', handleThemeChange);
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isViewingSavedResult && resolvedInitialResult) {
      setCompletedResult(resolvedInitialResult);
      setAnswers(resolvedInitialResult.answers || {});
      setParticipantName(resolvedInitialResult.participantName || currentUser?.name || '');
      setParticipantRole(resolvedInitialResult.participantRole || currentUser?.profissao || '');
      setCurrentStep('report');
      setIntroAccepted(true);
    } else {
      resetAssessmentState();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const navigateToIndex = useCallback(
    (nextIdx: number) => {
      clearAdvanceTimer();
      setVisitedIndices((prev) => {
        const updated = markVisitedRange(prev, currentQuestionIndex, nextIdx);
        updated.add(nextIdx);
        return updated;
      });
      setCurrentQuestionIndex(nextIdx);
    },
    [clearAdvanceTimer, currentQuestionIndex]
  );

  const handleTimerExpire = useCallback(() => {
    clearAdvanceTimer();
    resetAssessmentState();
    setAnswers({});
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setCompletedResult(null);
    setStatusModal('expired');
  }, [clearAdvanceTimer]);

  const isQuizOrReview = currentStep === 'questionnaire' || currentStep === 'review';
  const isTimerActive = introAccepted && isQuizOrReview && !statusModal;

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: isTimerActive,
    onExpire: handleTimerExpire,
  });

  const persistToComet = (res: AssessmentResult) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_ie_${Date.now()}`;
    }

    const sortedDims = Object.values(res.scores).sort((a, b) => b.score - a.score);
    const topDim = sortedDims[0];
    const top4 = sortedDims.slice(0, 4);

    const rec: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'ie',
      testTitle: 'Inteligência Emocional (COMET IE)',
      participantId: currentUser?.id,
      participantName: res.participantName || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: res.participantRole || currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: top4[0]?.percentage ?? 50,
        I: top4[1]?.percentage ?? 50,
        S: top4[2]?.percentage ?? 50,
        C: top4[3]?.percentage ?? 50,
      },
      primaryStyle: 'D',
      blendKey: topDim ? `${topDim.shortName} · ${topDim.classification}` : 'IE Mapeado',
      ieResult: res,
    };

    saveCompletedTest(rec);
    if (onRecordSaved) {
      onRecordSaved(rec);
    } else if (onCompleted) {
      onCompleted(rec);
    }
  };

  const buildAssessmentResult = (
    currentAnswers: Record<number, LikertValue>,
    name?: string,
    role?: string
  ): AssessmentResult => {
    const scores = calculateDimensionScores(currentAnswers);
    const initialPdi = generateInitialPDI(currentAnswers, scores);

    return {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `comet-ie-${Date.now()}`,
      version: '1.0',
      participantName: (name !== undefined ? name : participantName).trim(),
      participantRole: (role !== undefined ? role : participantRole).trim(),
      completedAt: new Date().toISOString(),
      answers: currentAnswers,
      scores,
      pdiItems: initialPdi,
    };
  };

  const tryFinalizeAssessment = (finalAnswers: Record<number, LikertValue>) => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({
        elapsed: check.elapsedSeconds,
        min: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const newResult = buildAssessmentResult(finalAnswers);
    setCompletedResult(newResult);
    saveAssessmentState({
      isCompleted: true,
      result: newResult,
      answers: finalAnswers,
    });
    persistToComet(newResult);
    setCurrentStep('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnswer = (questionId: number, value: LikertValue) => {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);
    clearAdvanceTimer();

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      const target = currentQuestionIndex + 1;
      advanceTimerRef.current = window.setTimeout(() => {
        navigateToIndex(target);
      }, 180);
    }
  };

  const handleAnswerQuick = (questionId: number, value: LikertValue) => {
    const nextAnswers = { ...answers, [questionId]: value };
    setAnswers(nextAnswers);
  };

  const handleRestartFromScratch = () => {
    clearAdvanceTimer();
    resetAssessmentState();
    recordIdRef.current = null;
    setAnswers({});
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setCompletedResult(null);
    setStatusModal(null);
    setCurrentStep('questionnaire');
    setIntroAccepted(true);
    resetTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitRequested = () => {
    if (!introAccepted || currentStep === 'report') {
      onClose?.();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleConfirmExit = () => {
    clearAdvanceTimer();
    resetAssessmentState();
    setAnswers({});
    setCurrentQuestionIndex(0);
    setVisitedIndices(new Set([0]));
    setCompletedResult(null);
    setStatusModal(null);
    onClose?.();
  };

  const handleUpdatePDIItem = (id: string, updates: Partial<PDIItem>) => {
    if (!completedResult) return;
    const updatedItems = completedResult.pdiItems.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    const updatedResult = { ...completedResult, pdiItems: updatedItems };
    setCompletedResult(updatedResult);
    savePDIReflections(updatedItems);
    if (recordIdRef.current) {
      persistToComet(updatedResult);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const activeResult = completedResult;

  const questionStatuses = buildQuestionStatuses(
    QUESTIONS.length,
    currentQuestionIndex,
    visitedIndices,
    (idx) => {
      const q = QUESTIONS[idx];
      return q ? answers[q.id] !== undefined : false;
    }
  );

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 flex flex-col">
      {currentStep !== 'report' && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={answeredCount}
          totalSteps={QUESTIONS.length}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={isTimerActive}
          onExit={handleExitRequested}
          isReportMode={false}
          accentColor={config.accentColor}
        />
      )}

      <main
        className={
          currentStep === 'questionnaire'
            ? 'flex-1 min-h-0 flex flex-col print:pb-0'
            : currentStep === 'report'
            ? 'flex-1 print:pb-0'
            : 'flex-1 pb-16 print:pb-0'
        }
      >
        {!introAccepted && currentStep !== 'report' ? (
          <AssessmentIntroCard
            config={config}
            participantName={participantName || currentUser?.name}
            onStart={() => {
              resetAssessmentState();
              setAnswers({});
              setCurrentQuestionIndex(0);
              setVisitedIndices(new Set([0]));
              setIntroAccepted(true);
              resetTimer();
            }}
            onCancel={() => onClose?.()}
          />
        ) : (
          <>
            {currentStep === 'questionnaire' && (
              <QuestionnaireScreen
                currentIndex={currentQuestionIndex}
                answers={answers}
                participantName={participantName || currentUser?.name}
                accentColor={config.accentColor}
                disabled={Boolean(statusModal)}
                questionStatuses={questionStatuses}
                onJumpToQuestion={navigateToIndex}
                onAnswer={handleAnswer}
                onNext={() => {
                  if (currentQuestionIndex < QUESTIONS.length - 1) {
                    navigateToIndex(currentQuestionIndex + 1);
                  }
                }}
                onPrev={() => {
                  if (currentQuestionIndex > 0) {
                    navigateToIndex(currentQuestionIndex - 1);
                  }
                }}
                onViewReport={() => {
                  tryFinalizeAssessment(answers);
                }}
              />
            )}

            {canAudit && currentStep === 'review' && (
              <ReviewScreen
                answers={answers}
                onSelectQuestion={(idx) => {
                  navigateToIndex(idx);
                  setCurrentStep('questionnaire');
                }}
                onAnswerQuick={handleAnswerQuick}
                onConfirmComplete={() => {
                  if (Object.keys(answers).length === QUESTIONS.length) {
                    tryFinalizeAssessment(answers);
                  }
                }}
                onBackToQuestions={() => setCurrentStep('questionnaire')}
              />
            )}

            {currentStep === 'report' && activeResult && (
              <ReportScreen
                result={activeResult}
                onUpdatePDIItem={handleUpdatePDIItem}
                onRetake={handleRestartFromScratch}
                onReviewAnswers={canAudit ? () => setCurrentStep('review') : undefined}
                onOpenValidationModal={canAudit ? () => setIsValidationOpen(true) : undefined}
                onClose={handleExitRequested}
                theme={theme}
                canViewAudit={canAudit}
              />
            )}
          </>
        )}
      </main>

      {canAudit && (
        <ValidationModal
          isOpen={isValidationOpen}
          onClose={() => setIsValidationOpen(false)}
        />
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeCheckInfo.elapsed}
        minRequiredSeconds={timeCheckInfo.min}
        onRestart={handleRestartFromScratch}
        onExit={handleConfirmExit}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default IEModule;
