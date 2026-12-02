import React, { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, Compass, Lock, PlayCircle, ShieldAlert } from 'lucide-react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { getStoredTests, saveCompletedTest } from '../auth/authStore';
import {
  AssessmentBlockStatus,
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';
import {
  CustomGuardian,
  OrigemDiscAnswers,
  OrigemDiscResult,
} from './types';
import {
  extractDiscSnapshot,
  findLatestCompletedDiscRecord,
} from './utils/discIntegration';
import { processOrigemDisc } from './utils/scoring';
import {
  OrigemDiscQuestionnaire,
  clearOrigemDiscDraft,
} from './components/OrigemDiscQuestionnaire';
import { OrigemDiscReport } from './components/OrigemDiscReport';

export interface OrigemDiscModuleProps {
  currentUser: AuthUser;
  allTests?: CompletedTestRecord[];
  onClose: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onStartDiscRequested?: () => void;
  initialViewMode?: 'quiz' | 'result';
  initialResult?: OrigemDiscResult | null;
}

export const OrigemDiscModule: React.FC<OrigemDiscModuleProps> = ({
  currentUser,
  allTests,
  onClose,
  onCompleted,
  onStartDiscRequested,
  initialViewMode = 'quiz',
  initialResult = null,
}) => {
  const config = getAssessmentConfig('origem_disc');
  const isViewingResult = initialViewMode === 'result' && Boolean(initialResult);

  const [introAccepted, setIntroAccepted] = useState<boolean>(isViewingResult);
  const [step, setStep] = useState<'quiz' | 'result'>(isViewingResult ? 'result' : 'quiz');
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [resetKey, setResetKey] = useState<number>(0);
  const [finalResult, setFinalResult] = useState<OrigemDiscResult | null>(initialResult);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeCheckInfo, setTimeCheckInfo] = useState<{ elapsed: number; min: number }>({
    elapsed: 0,
    min: config.minElapsedSeconds,
  });

  // Busca somente leitura do DISC concluído pelo participante
  const discSnapshot = useMemo(() => {
    if (finalResult?.discSnapshot) return finalResult.discSnapshot;
    const pool = allTests ?? getStoredTests();
    const discRec = findLatestCompletedDiscRecord(pool, currentUser);
    return discRec ? extractDiscSnapshot(discRec) : null;
  }, [allTests, currentUser, finalResult]);

  const handleTimerExpire = useCallback(() => {
    setResetKey((k) => k + 1);
    setAnsweredCount(0);
    setStatusModal('expired');
  }, []);

  const isTimerActive =
    introAccepted && step === 'quiz' && Boolean(discSnapshot) && !statusModal;

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: isTimerActive,
    onExpire: handleTimerExpire,
  });

  const handleQuestionnaireFinish = (payload: {
    answers: OrigemDiscAnswers;
    customGuardians: CustomGuardian[];
  }) => {
    if (!discSnapshot) return;

    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({
        elapsed: check.elapsedSeconds,
        min: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const result = processOrigemDisc({
      participantId: currentUser.id,
      participantName: currentUser.name || 'Participante',
      participantEmail: currentUser.email,
      discSnapshot,
      customGuardians: payload.customGuardians,
      answers: payload.answers,
    });

    setFinalResult(result);

    // Registro próprio ORIGEM DISC sem modificar nem sobrescrever o DISC original
    const record: CompletedTestRecord = {
      id: `rec_origem_disc_${Date.now()}`,
      testType: 'origem_disc',
      testTitle: `ORIGEM DISC · Formação & Referências (DISC ${discSnapshot.blendKey})`,
      participantId: currentUser.id,
      participantName: currentUser.name || 'Participante',
      participantEmail: currentUser.email || '',
      companyId: currentUser.companyId,
      companyName: currentUser.companyName,
      completedAt: result.completedAt,
      scores: { ...discSnapshot.scores },
      primaryStyle: discSnapshot.primaryStyle,
      blendKey: discSnapshot.blendKey,
      origemDiscResult: result,
    };

    saveCompletedTest(record);
    clearOrigemDiscDraft(currentUser.id);
    onCompleted?.(record);
    setStep('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    clearOrigemDiscDraft(currentUser.id);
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
    if (!introAccepted || step === 'result' || !discSnapshot) {
      onClose();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleConfirmExit = () => {
    setStatusModal(null);
    onClose();
  };

  // Pré-requisito obrigatório: se o DISC ainda não foi concluído, bloqueia início do ORIGEM DISC
  if (step === 'quiz' && !discSnapshot) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={0}
          totalSteps={config.totalQuestions}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={false}
          onExit={onClose}
          isReportMode={false}
          accentColor={config.accentColor}
        />

        <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="max-w-xl w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                  Pré-requisito Obrigatório COMET
                </div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                  Conclua primeiro o Teste DISC
                </h2>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <p>
                O módulo <strong>ORIGEM DISC — Influências Familiares e Formação Comportamental</strong> compara suas referências até os 18 anos com os seus indicadores oficiais do <strong>DISC (Natural, Adaptado e Atual)</strong>.
              </p>
              <p className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  Não localizamos um resultado DISC concluído para o participante <strong>{currentUser.name || 'atual'}</strong>. Realize o teste DISC primeiro; o ORIGEM DISC recuperará seus dados automaticamente em modo somente leitura, sem recalcular ou alterar seu perfil DISC.
                </span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar ao Painel</span>
              </button>

              {onStartDiscRequested && (
                <button
                  type="button"
                  onClick={onStartDiscRequested}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-extrabold shadow-md transition-colors cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Ir para o Teste DISC</span>
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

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
        {step === 'quiz' && !introAccepted && discSnapshot && (
          <div className="flex-1 flex flex-col items-center justify-center">
            <AssessmentIntroCard
              config={config}
              participantName={currentUser.name || 'Participante'}
              onStart={() => {
                setAnsweredCount(0);
                setIntroAccepted(true);
                resetTimer();
              }}
              onCancel={onClose}
            />
            <div className="max-w-2xl w-full px-4 pb-6 -mt-2">
              <div className="p-3.5 rounded-2xl border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/70 dark:bg-indigo-950/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 font-semibold text-indigo-800 dark:text-indigo-200">
                  <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  DISC COMET localizado (somente leitura): Perfil{' '}
                  <strong>{discSnapshot.blendKey}</strong>
                </span>
                <span className="text-[11px] text-indigo-600 dark:text-indigo-300 font-medium">
                  Concluído em {new Date(discSnapshot.completedAt).toLocaleDateString('pt-BR')}
                </span>
              </div>
            </div>
          </div>
        )}

        {step === 'quiz' && introAccepted && discSnapshot && (
          <OrigemDiscQuestionnaire
            participantName={currentUser.name || 'Participante'}
            userId={currentUser.id}
            discSnapshot={discSnapshot}
            onFinish={handleQuestionnaireFinish}
            onProgress={setAnsweredCount}
            resetKey={resetKey}
            accentColor={config.accentColor}
            disabled={Boolean(statusModal)}
          />
        )}

        {step === 'result' && finalResult && (
          <OrigemDiscReport
            result={finalResult}
            onClose={onClose}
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

export default OrigemDiscModule;
