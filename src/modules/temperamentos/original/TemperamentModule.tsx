import React, { useState, useCallback } from 'react';
import TesteDeTemperamentoPage from './TesteDeTemperamentoPage';
import TemperamentResultComponent from './TemperamentResultComponent';
import { Scores, ClienteData } from './types';
import { TypixDiscoveryResult } from '../typixDiscoveryData';
import { toPercentages } from './temperamentosScores';
import { saveCompletedTest } from '../../auth/authStore';
import { AuthUser, CompletedTestRecord } from '../../../types/auth';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../../components/assessment';

export interface TemperamentModuleProps {
  currentUser: AuthUser;
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  initialViewMode?: 'gate' | 'quiz' | 'result';
  initialScores?: Scores | null;
  initialTypixResult?: TypixDiscoveryResult | null;
  initialClientData?: Partial<ClienteData>;
}

export default function TemperamentModule({
  currentUser,
  onClose,
  onCompleted,
  initialViewMode = 'quiz',
  initialScores = null,
  initialTypixResult = null,
  initialClientData,
}: TemperamentModuleProps) {
  const config = getAssessmentConfig('temperamento');
  const isViewingResult = initialViewMode === 'result' && Boolean(initialScores);

  const [introAccepted, setIntroAccepted] = useState<boolean>(isViewingResult);
  const [step, setStep] = useState<'quiz' | 'result'>(isViewingResult ? 'result' : 'quiz');
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [resetKey, setResetKey] = useState<number>(0);
  const [cliente] = useState<ClienteData>({
    nome: initialClientData?.nome || currentUser.name || 'Participante',
    email: initialClientData?.email || currentUser.email || '',
    telefone: initialClientData?.telefone || '',
    createdAt: initialClientData?.createdAt || Date.now(),
  });
  const [finalScores, setFinalScores] = useState<Scores | null>(initialScores);
  const [finalTypixResult, setFinalTypixResult] = useState<TypixDiscoveryResult | null>(initialTypixResult);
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

  const handleQuizFinish = (scores: Scores, typixResult: TypixDiscoveryResult) => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({ elapsed: check.elapsedSeconds, min: check.minRequiredSeconds });
      setStatusModal('too_fast');
      return;
    }

    setFinalScores(scores);
    setFinalTypixResult(typixResult);
    const percentages = toPercentages(scores);

    const sorted = Object.entries(percentages) as Array<[keyof Scores, number]>;
    sorted.sort((a, b) => b[1] - a[1]);
    const dominant = sorted[0][0];

    const primaryStyle =
      dominant === 'colerico'
        ? 'D'
        : dominant === 'sanguineo'
        ? 'I'
        : dominant === 'fleumatico'
        ? 'S'
        : 'C';

    const record: CompletedTestRecord = {
      id: `rec_temperamento_${Date.now()}`,
      testType: 'temperamento',
      testTitle: 'Matriz Temperamental & Relatório Cromático',
      participantId: currentUser.id,
      participantName: cliente.nome || currentUser.name || 'Participante',
      participantEmail: cliente.email || currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(percentages.colerico),
        I: Math.round(percentages.sanguineo),
        S: Math.round(percentages.fleumatico),
        C: Math.round(percentages.melancolico),
      },
      primaryStyle,
      blendKey: `${primaryStyle}S`,
      typixDiscoveryResult: typixResult,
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
    setFinalScores(null);
    setFinalTypixResult(null);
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
            participantName={cliente.nome}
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
          <TesteDeTemperamentoPage
            cliente={cliente}
            onFinish={handleQuizFinish}
            onProgress={setAnsweredCount}
            resetKey={resetKey}
            accentColor={config.accentColor}
            disabled={Boolean(statusModal)}
          />
        )}

        {step === 'result' && finalScores && (
          <TemperamentResultComponent
            scores={finalScores}
            typixResult={finalTypixResult}
            clienteNome={cliente.nome || currentUser.name || 'Participante'}
            dataRealizacao={new Date().toLocaleDateString('pt-BR')}
            onBackToComet={onClose}
            onRetakeTest={handleRestart}
            hasTopHeader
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
}
