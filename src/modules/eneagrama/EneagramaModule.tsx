import React, { useState, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { saveCompletedTest } from '../auth/authStore';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';
import { ENNEAGRAM_TYPES_META, EnneagramResult } from './eneagramaData';
import { EneagramaQuizPage } from './EneagramaQuizPage';
import { EneagramaResultComponent } from './EneagramaResultComponent';

export interface EneagramaModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'quiz' | 'result';
  initialResult?: EnneagramResult | null;
}

export const EneagramaModule: React.FC<EneagramaModuleProps> = ({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'quiz',
  initialResult = null,
}) => {
  const config = getAssessmentConfig('eneagrama');
  const isViewingResult = initialViewMode === 'result' && Boolean(initialResult);

  const [introAccepted, setIntroAccepted] = useState<boolean>(isViewingResult);
  const [step, setStep] = useState<'quiz' | 'result'>(isViewingResult ? 'result' : 'quiz');
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [resetKey, setResetKey] = useState<number>(0);
  const [finalResult, setFinalResult] = useState<EnneagramResult | null>(initialResult);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeCheckInfo, setTimeCheckInfo] = useState<{ elapsed: number; min: number }>({
    elapsed: 0,
    min: config.minElapsedSeconds,
  });

  const handleTimerExpire = useCallback(() => {
    setResetKey((k) => k + 1);
    setAnsweredCount(0);
    setStatusModal('expired');
  }, []);

  const isTimerActive = introAccepted && step === 'quiz' && !statusModal;

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: isTimerActive,
    onExpire: handleTimerExpire,
  });

  const handleQuizFinish = (result: EnneagramResult) => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({ elapsed: check.elapsedSeconds, min: check.minRequiredSeconds });
      setStatusModal('too_fast');
      return;
    }

    setFinalResult(result);

    // Mapeamento resumido compatível para listagens gerais
    const primaryStyle: DiscStyle =
      [8, 1].includes(result.dominant)
        ? 'D'
        : [2, 3, 7].includes(result.dominant)
        ? 'I'
        : [9, 6].includes(result.dominant)
        ? 'S'
        : 'C';

    const domMeta = ENNEAGRAM_TYPES_META[result.dominant];

    const record: CompletedTestRecord = {
      id: `rec_eneagrama_${Date.now()}`,
      testType: 'eneagrama',
      testTitle: `Eneagrama · Tipo ${result.wingCode} (${domMeta.name})`,
      participantId: currentUser.id,
      participantName: currentUser.name || 'Participante',
      participantEmail: currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.min(100, (result.percentages[8] || 0) + (result.percentages[3] || 0) + (result.percentages[1] || 0)),
        I: Math.min(100, (result.percentages[7] || 0) + (result.percentages[2] || 0)),
        S: Math.min(100, (result.percentages[9] || 0) + (result.percentages[6] || 0)),
        C: Math.min(100, (result.percentages[5] || 0) + (result.percentages[4] || 0)),
      },
      primaryStyle,
      blendKey: result.wingCode,
      eneagramaResult: result,
    };

    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }
    setStep('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setStatusModal(null);
    setFinalResult(null);
    setAnsweredCount(0);
    setResetKey((k) => k + 1);
    setStep('quiz');
    setIntroAccepted(true);
    resetTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitRequested = () => {
    if (!introAccepted || step === 'result') {
      onClose();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleConfirmExit = () => {
    setStatusModal(null);
    setAnsweredCount(0);
    setResetKey((k) => k + 1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {step !== 'result' && (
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

      <main className={step === 'quiz' ? 'flex-1 min-h-0 flex flex-col' : 'flex-1'}>
        {step === 'quiz' && !introAccepted && (
          <AssessmentIntroCard
            config={config}
            participantName={currentUser.name || 'Participante'}
            onStart={() => {
              setAnsweredCount(0);
              setResetKey((k) => k + 1);
              setIntroAccepted(true);
              resetTimer();
            }}
            onCancel={onClose}
          />
        )}

        {step === 'quiz' && introAccepted && (
          <EneagramaQuizPage
            participantName={currentUser.name || 'Participante'}
            onFinish={handleQuizFinish}
            onProgress={setAnsweredCount}
            resetKey={resetKey}
            accentColor={config.accentColor}
            disabled={Boolean(statusModal)}
          />
        )}

        {step === 'result' && finalResult && (
          <EneagramaResultComponent
            result={finalResult}
            participantName={currentUser.name || 'Participante'}
            completedAtLabel={new Date().toLocaleDateString('pt-BR')}
            onBack={onClose}
            onRetake={handleRestart}
          />
        )}
      </main>

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeCheckInfo.elapsed}
        minRequiredSeconds={timeCheckInfo.min}
        onRestart={handleRestart}
        onExit={handleConfirmExit}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default EneagramaModule;
