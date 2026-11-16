import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { saveCompletedTest } from '../auth/authStore';
import { LikertValue, QuestionResponse, TestResult, UserProfile } from './types/kts';
import { calculateKtsResult } from './utils/scoring';
import { Questionnaire } from './components/Questionnaire';
import { ResultsView } from './components/ResultsView';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';

export interface KTSModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'quiz' | 'report';
  initialResult?: TestResult | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const KTSModule: React.FC<KTSModuleProps> = ({
  currentUser,
  initialViewMode = 'quiz',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('kts');
  const isViewingReport = initialViewMode === 'report' && Boolean(initialResult);

  const [introAccepted, setIntroAccepted] = useState<boolean>(isViewingReport);
  const [viewMode, setViewMode] = useState<'quiz' | 'report'>(
    isViewingReport ? 'report' : 'quiz'
  );
  const [responses, setResponses] = useState<Record<number, QuestionResponse>>(
    initialResult?.responses || {}
  );
  const [resetKey, setResetKey] = useState(0);
  const [currentResult, setCurrentResult] = useState<TestResult | null>(initialResult);
  const [confirmModal, setConfirmModal] = useState<'clear' | 'retake' | null>(null);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeCheckInfo, setTimeCheckInfo] = useState<{ elapsed: number; min: number }>({
    elapsed: 0,
    min: config.minElapsedSeconds,
  });

  const recordIdRef = useRef<string | null>(null);

  const [, setThemeTick] = useState(0);
  useEffect(() => {
    const handleThemeChange = () => setThemeTick((t) => t + 1);
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  useEffect(() => {
    if (initialResult) {
      setCurrentResult(initialResult);
      setResponses(initialResult.responses || {});
      if (initialViewMode === 'report') {
        setViewMode('report');
        setIntroAccepted(true);
      }
    }
  }, [initialResult, initialViewMode]);

  const handleTimerExpire = useCallback(() => {
    setResponses({});
    setResetKey((k) => k + 1);
    setStatusModal('expired');
  }, []);

  const isTimerActive = introAccepted && viewMode === 'quiz' && !statusModal;

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: isTimerActive,
    onExpire: handleTimerExpire,
  });

  const userProfile: UserProfile = {
    name: currentUser?.name || 'Participante',
    email: currentUser?.email || '',
    occupation: currentUser?.profissao || '',
  };

  const resolvePrimaryStyle = (temperamentId: string): DiscStyle => {
    switch (temperamentId) {
      case 'NT':
        return 'D';
      case 'SP':
        return 'I';
      case 'NF':
        return 'S';
      case 'SJ':
      default:
        return 'C';
    }
  };

  const persistToComet = (res: TestResult) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_kts_${Date.now()}`;
    }

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'kts',
      testTitle: 'KTS-II — Temperamentos de Keirsey',
      participantId: currentUser?.id,
      participantName: res.profile.name || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.createdAt || new Date().toISOString(),
      scores: {
        D: res.scores.EI.percentA,
        I: res.scores.SN.percentA,
        S: res.scores.TF.percentA,
        C: res.scores.JP.percentA,
      },
      primaryStyle: resolvePrimaryStyle(res.temperamentId),
      blendKey: `${res.typeCode} · ${res.temperamentName}`,
      ktsResult: res,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleAnswerChoice = (questionId: number, choice: 'A' | 'B') => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        choice,
        scaleValue: choice === 'A' ? 1 : 5,
      },
    }));
  };

  const handleAnswerLikert = (questionId: number, value: LikertValue) => {
    let impliedChoice: 'A' | 'B' | null = null;
    if (value <= 2) impliedChoice = 'A';
    else if (value >= 4) impliedChoice = 'B';
    else impliedChoice = 'A';

    setResponses((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        choice: impliedChoice,
        scaleValue: value,
      },
    }));
  };

  const handleSubmit = () => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({ elapsed: check.elapsedSeconds, min: check.minRequiredSeconds });
      setStatusModal('too_fast');
      return;
    }

    const computed = calculateKtsResult(responses, userProfile);
    setCurrentResult(computed);
    persistToComet(computed);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmAction = () => {
    if (confirmModal === 'clear') {
      setResponses({});
      setResetKey((k) => k + 1);
      setConfirmModal(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (confirmModal === 'retake') {
      setConfirmModal(null);
      recordIdRef.current = null;
      setResponses({});
      setResetKey((k) => k + 1);
      setCurrentResult(null);
      setViewMode('quiz');
      setIntroAccepted(true);
      resetTimer();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRestartFromStatusModal = () => {
    setStatusModal(null);
    recordIdRef.current = null;
    setResponses({});
    setResetKey((k) => k + 1);
    setCurrentResult(null);
    setViewMode('quiz');
    setIntroAccepted(true);
    resetTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitRequested = () => {
    if (!introAccepted || viewMode === 'report') {
      onClose?.();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleConfirmExit = () => {
    setResponses({});
    setResetKey((k) => k + 1);
    setStatusModal(null);
    onClose?.();
  };

  const answeredCount = Object.values(responses).filter(
    (r) => r.choice !== null || (r.scaleValue !== null && r.scaleValue !== undefined)
  ).length;

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={answeredCount}
        totalSteps={config.totalQuestions}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={isTimerActive}
        onExit={handleExitRequested}
        isReportMode={viewMode === 'report'}
        accentColor={config.accentColor}
      />

      <main
        className={
          viewMode === 'quiz' ? 'flex-1 min-h-0 flex flex-col print:pb-0' : 'flex-1 pb-16 print:pb-0'
        }
      >
        {viewMode === 'quiz' && !introAccepted ? (
          <AssessmentIntroCard
            config={config}
            participantName={userProfile.name}
            onStart={() => {
              setResponses({});
              setResetKey((k) => k + 1);
              setIntroAccepted(true);
              resetTimer();
            }}
            onCancel={() => onClose?.()}
          />
        ) : (
          <>
            {viewMode === 'quiz' && (
              <Questionnaire
                participantName={userProfile.name}
                responses={responses}
                accentColor={config.accentColor}
                resetKey={resetKey}
                disabled={Boolean(statusModal)}
                onAnswerChoice={handleAnswerChoice}
                onAnswerLikert={handleAnswerLikert}
                onSubmit={handleSubmit}
                onRequestReset={() => setConfirmModal('clear')}
              />
            )}

            {viewMode === 'report' && currentResult && (
              <ResultsView result={currentResult} onRetake={() => setConfirmModal('retake')} />
            )}

            {viewMode === 'report' && !currentResult && (
              <div className="max-w-md mx-auto py-16 text-center space-y-4">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Nenhum resultado KTS-II registrado ainda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('quiz');
                    setIntroAccepted(false);
                  }}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  Iniciar Avaliação KTS-II
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {confirmModal === 'clear'
                ? 'Limpar Todas as Respostas?'
                : 'Refazer Avaliação KTS-II?'}
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {confirmModal === 'clear'
                ? 'Deseja apagar todas as respostas marcadas até o momento e recomeçar o questionário?'
                : 'Deseja responder novamente às 70 questões do Questionário de Temperamento Keirsey (KTS-II)? Seu resultado anterior já foi salvo no histórico do COMET.'}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                {confirmModal === 'clear' ? 'Sim, limpar' : 'Sim, refazer teste'}
              </button>
            </div>
          </div>
        </div>
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeCheckInfo.elapsed}
        minRequiredSeconds={timeCheckInfo.min}
        onRestart={handleRestartFromStatusModal}
        onExit={handleConfirmExit}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default KTSModule;
