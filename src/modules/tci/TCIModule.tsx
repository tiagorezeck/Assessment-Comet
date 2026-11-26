import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { saveCompletedTest } from '../auth/authStore';
import { TciResult } from './types/tci';
import { Questionnaire } from './components/Questionnaire';
import { ProfileResults } from './components/ProfileResults';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';

export interface TCIModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'quiz' | 'report';
  initialResult?: TciResult | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const TCIModule: React.FC<TCIModuleProps> = ({
  currentUser,
  initialViewMode = 'quiz',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('tci');
  const isViewingReport = initialViewMode === 'report' && Boolean(initialResult);

  const [introAccepted, setIntroAccepted] = useState<boolean>(isViewingReport);
  const [viewMode, setViewMode] = useState<'quiz' | 'report'>(
    isViewingReport ? 'report' : 'quiz'
  );
  const [answers, setAnswers] = useState<Record<number, number>>(initialResult?.answers || {});
  const [resetKey, setResetKey] = useState(0);
  const [currentResult, setCurrentResult] = useState<TciResult | null>(initialResult);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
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
      setAnswers(initialResult.answers || {});
      if (initialViewMode === 'report') {
        setViewMode('report');
        setIntroAccepted(true);
      }
    }
  }, [initialResult, initialViewMode]);

  const handleTimerExpire = useCallback(() => {
    setAnswers({});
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

  const resolvePrimaryStyle = (archetype: string): DiscStyle => {
    if (archetype.includes('Visionário')) return 'D';
    if (archetype.includes('Empático')) return 'I';
    if (archetype.includes('Estrategista')) return 'C';
    return 'S';
  };

  const persistToComet = (res: TciResult) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_tci_${Date.now()}`;
    }

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'tci',
      testTitle: 'TCI — Temperamento & Caráter (Cloninger)',
      participantId: currentUser?.id,
      participantName: res.name || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: res.scores.SD,
        I: res.scores.NS,
        S: res.scores.C,
        C: res.scores.P,
      },
      primaryStyle: resolvePrimaryStyle(res.archetype),
      blendKey: res.archetype,
      tciResult: res,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleCompleteQuiz = (res: TciResult) => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({ elapsed: check.elapsedSeconds, min: check.minRequiredSeconds });
      setStatusModal('too_fast');
      return;
    }

    const enriched: TciResult = {
      ...res,
      name: currentUser?.name || res.name || 'Participante',
    };
    setCurrentResult(enriched);
    persistToComet(enriched);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmRetake = () => {
    setShowResetConfirm(false);
    setStatusModal(null);
    recordIdRef.current = null;
    setAnswers({});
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
    setAnswers({});
    setResetKey((k) => k + 1);
    setStatusModal(null);
    onClose?.();
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {viewMode !== 'report' && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={answeredCount}
          totalSteps={config.totalQuestions}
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
          viewMode === 'quiz' ? 'flex-1 min-h-0 flex flex-col print:pb-0' : 'flex-1 print:pb-0'
        }
      >
        {viewMode === 'quiz' && !introAccepted ? (
          <AssessmentIntroCard
            config={config}
            participantName={currentUser?.name}
            onStart={() => {
              setAnswers({});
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
                participantName={currentUser?.name || 'Participante'}
                answers={answers}
                onChangeAnswers={setAnswers}
                accentColor={config.accentColor}
                resetKey={resetKey}
                disabled={Boolean(statusModal)}
                onComplete={handleCompleteQuiz}
              />
            )}

            {viewMode === 'report' && currentResult && (
              <ProfileResults
                profile={currentResult}
                onRetake={() => setShowResetConfirm(true)}
                onClose={handleExitRequested}
              />
            )}

            {viewMode === 'report' && !currentResult && (
              <div className="max-w-md mx-auto py-16 text-center space-y-4">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Nenhum resultado TCI registrado ainda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('quiz');
                    setIntroAccepted(false);
                  }}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  Iniciar Avaliação TCI
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Refazer Avaliação TCI?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente às 28 questões do Inventário de Temperamento e Caráter
              (TCI)? Seu resultado anterior já foi salvo no histórico do COMET.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRetake}
                className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                Sim, refazer teste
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
        onRestart={handleConfirmRetake}
        onExit={handleConfirmExit}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default TCIModule;
