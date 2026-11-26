import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { DERSResults } from './types/ders';
import { getNormativeBand36 } from './utils/scoring';
import { Questionnaire } from './components/Questionnaire';
import { ResultsReport } from './components/ResultsReport';
import { SelfRegulationGuide } from './components/SelfRegulationGuide';
import { ScientificDoc } from './components/ScientificDoc';
import { HiringCompliance } from './components/HiringCompliance';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';

export interface DERSModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'questionnaire' | 'report' | 'guide' | 'science' | 'compliance';
  initialResult?: DERSResults | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const DERSModule: React.FC<DERSModuleProps> = ({
  currentUser,
  initialViewMode = 'questionnaire',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('ders');
  const isViewingReport = initialViewMode === 'report' && Boolean(initialResult);

  const [introAccepted, setIntroAccepted] = useState<boolean>(
    isViewingReport || initialViewMode !== 'questionnaire'
  );
  const [viewMode, setViewMode] = useState<
    'questionnaire' | 'report' | 'guide' | 'science' | 'compliance'
  >(isViewingReport ? 'report' : initialViewMode || 'questionnaire');

  const [answers, setAnswers] = useState<Record<number, number>>(initialResult?.answers || {});
  const [resetKey, setResetKey] = useState(0);
  const [currentResults, setCurrentResults] = useState<DERSResults | null>(initialResult);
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
      setCurrentResults(initialResult);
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

  const isTimerActive = introAccepted && viewMode === 'questionnaire' && !statusModal;

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: isTimerActive,
    onExpire: handleTimerExpire,
  });

  const persistToComet = (res: DERSResults) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_ders_${Date.now()}`;
    }

    const normative = getNormativeBand36(res.totalScore36);
    const sub = res.subscales;

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'ders',
      testTitle: 'DERS-36 — Escala de Dificuldades na Regulação Emocional',
      participantId: currentUser?.id,
      participantName: res.participantName || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: Math.max(0, 100 - (sub.impulso?.percentage ?? 50)),
        I: Math.max(0, 100 - (sub.clareza?.percentage ?? 50)),
        S: Math.max(0, 100 - (sub.estrategias?.percentage ?? 50)),
        C: Math.max(0, 100 - (sub.consciencia?.percentage ?? 50)),
      },
      primaryStyle: 'S',
      blendKey: `${res.totalScore36}/180 · ${normative.shortLabel}`,
      dersResult: res,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleCompleteTest = (results: DERSResults) => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({ elapsed: check.elapsedSeconds, min: check.minRequiredSeconds });
      setStatusModal('too_fast');
      return;
    }

    const enriched: DERSResults = {
      ...results,
      participantName: currentUser?.name || results.participantName || 'Participante',
    };
    setCurrentResults(enriched);
    persistToComet(enriched);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveNotes = (updated: DERSResults) => {
    setCurrentResults(updated);
    persistToComet(updated);
  };

  const handleConfirmRetake = () => {
    setShowResetConfirm(false);
    setStatusModal(null);
    recordIdRef.current = null;
    setAnswers({});
    setResetKey((k) => k + 1);
    setCurrentResults(null);
    setViewMode('questionnaire');
    setIntroAccepted(true);
    resetTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitRequested = () => {
    if (!introAccepted || viewMode !== 'questionnaire') {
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

  const isPostCompletionView =
    viewMode === 'report' ||
    viewMode === 'guide' ||
    viewMode === 'science' ||
    viewMode === 'compliance';

  const answeredCount = Object.keys(answers).filter((k) => answers[Number(k)] >= 1).length;

  const hasStandardReportShell = isPostCompletionView && Boolean(currentResults);
  const initialSection: 'overview' | 'guide' | 'science' | 'compliance' =
    viewMode === 'guide'
      ? 'guide'
      : viewMode === 'science'
      ? 'science'
      : viewMode === 'compliance'
      ? 'compliance'
      : 'overview';

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {!hasStandardReportShell && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={answeredCount}
          totalSteps={config.totalQuestions}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={isTimerActive}
          onExit={handleExitRequested}
          isReportMode={isPostCompletionView}
          accentColor={config.accentColor}
        />
      )}

      {/* Main Content */}
      <main
        className={
          viewMode === 'questionnaire'
            ? 'flex-1 flex flex-col print:pb-0'
            : hasStandardReportShell
            ? 'flex-1 print:pb-0'
            : 'flex-1 pb-16 print:pb-0'
        }
      >
        {viewMode === 'questionnaire' && !introAccepted ? (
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
            {viewMode === 'questionnaire' && (
              <Questionnaire
                onComplete={handleCompleteTest}
                answers={answers}
                onChangeAnswers={setAnswers}
                participantName={currentUser?.name}
                accentColor={config.accentColor}
                resetKey={resetKey}
                disabled={Boolean(statusModal)}
              />
            )}

            {isPostCompletionView && currentResults && (
              <ResultsReport
                results={currentResults}
                initialSection={initialSection}
                onSaveNotes={handleSaveNotes}
                onNewTest={() => setShowResetConfirm(true)}
                onClose={handleExitRequested}
              />
            )}

            {viewMode === 'report' && !currentResults && (
              <div className="max-w-md mx-auto py-16 text-center space-y-4">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Nenhum resultado DERS-36 registrado ainda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('questionnaire');
                    setIntroAccepted(false);
                  }}
                  className="px-6 py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Responder às 36 Questões
                </button>
              </div>
            )}

            {!currentResults && viewMode === 'guide' && <SelfRegulationGuide results={null} />}
            {!currentResults && viewMode === 'science' && <ScientificDoc />}
            {!currentResults && viewMode === 'compliance' && <HiringCompliance />}
          </>
        )}
      </main>

      {/* In-App Confirmation Modal for Retaking Test */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Iniciar Novo Teste DERS-36?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente às 36 questões da Escala de Dificuldades na Regulação
              Emocional? Seu histórico anterior já foi salvo no COMET.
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
                className="px-5 py-2 text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg transition-colors shadow-sm cursor-pointer"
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

export default DERSModule;
