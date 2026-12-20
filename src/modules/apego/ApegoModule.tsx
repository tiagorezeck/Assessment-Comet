import { memoryStore } from '../database/memoryCloudStore';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthUser, CompletedTestRecord, canViewReportAudit } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { AssessmentView } from './components/AssessmentView';
import { ReportView } from './components/ReportView';
import { TheoryView } from './components/TheoryView';
import {
  calcularDiagnostico,
  TESTE_AVANCADO_DATA,
} from './data/assessmentData';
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

const STORAGE_KEY = 'inventario_apego_respostas_v1';

export interface ApegoModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'test' | 'report' | 'theory';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const ApegoModule: React.FC<ApegoModuleProps> = ({
  currentUser,
  initialViewMode = 'test',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const config = getAssessmentConfig('apego');
  const participantName = currentUser?.name || 'Participante';
  const resolvedStartView = initialResult ? 'report' : initialViewMode === 'theory' ? 'test' : initialViewMode;

  const [respostas, setRespostas] = useState<Record<number, number>>(() => {
    if (initialResult?.answers) return initialResult.answers;
    return {};
  });

  const [currentView, setCurrentView] = useState<'test' | 'report' | 'theory'>(resolvedStartView);
  const [introAccepted, setIntroAccepted] = useState<boolean>(resolvedStartView === 'report');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });

  useEffect(() => {
    if (initialResult?.answers) {
      setRespostas(initialResult.answers);
      setCurrentView('report');
      setIntroAccepted(true);
    }
  }, [initialResult]);

  const apegoStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        TESTE_AVANCADO_DATA.length,
        currentIndex,
        visitedIndices,
        (idx) => respostas[TESTE_AVANCADO_DATA[idx].id] !== undefined
      ),
    [currentIndex, visitedIndices, respostas]
  );

  const handleJumpIndex = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(TESTE_AVANCADO_DATA.length - 1, nextIdx));
      setVisitedIndices((prev) => markVisitedRange(prev, currentIndex, clamped));
      setCurrentIndex(clamped);
    },
    [currentIndex]
  );

  const clearPartialAnswers = useCallback(() => {
    setRespostas({});
    setCurrentIndex(0);
    setVisitedIndices(new Set([0]));
    try {
      memoryStore.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const handleExpire = useCallback(() => {
    clearPartialAnswers();
    setStatusModal('expired');
  }, [clearPartialAnswers]);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: currentView === 'test' && introAccepted && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    clearPartialAnswers();
    setCurrentView('test');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleRequestExit = () => {
    if (currentView !== 'test' || !introAccepted || Object.keys(respostas).length === 0) {
      clearPartialAnswers();
      if (onClose) onClose();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleExitConfirmed = () => {
    clearPartialAnswers();
    setStatusModal(null);
    if (onClose) onClose();
  };

  const handleAnswer = (questionId: number, value: number) => {
    setRespostas((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const diagnostic = calcularDiagnostico(respostas);
  const totalAnswered = Object.keys(respostas).length;

  const handleFinish = () => {
    if (totalAnswered < TESTE_AVANCADO_DATA.length) return;

    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    clearPartialAnswers();
    const diag = calcularDiagnostico(respostas);
    setCurrentView('report');

    const rec: CompletedTestRecord = {
      id: `rec_apego_${Date.now()}`,
      testType: 'apego',
      testTitle: 'Origem e Apego Adulto — Vínculos e Padrões Afetivos',
      participantId: currentUser?.id,
      participantName,
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(((diag.medias.ANXIETY || 3) / 5) * 100),
        I: Math.round(((diag.medias.CLOSE || 3) / 5) * 100),
        S: Math.round(((diag.medias.DEPEND || 3) / 5) * 100),
        C: 75,
      },
      primaryStyle: 'D',
      blendKey: diag.estilo.nome,
      apegoResult: {
        answers: respostas,
        diagnostic: diag,
      },
    };
    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      {currentView !== 'report' && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={introAccepted ? totalAnswered : 0}
          totalSteps={TESTE_AVANCADO_DATA.length}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={currentView === 'test' && introAccepted && !statusModal}
          onExit={handleRequestExit}
          isReportMode={false}
          accentColor={config.accentColor}
          showSubBanner={currentView === 'test' && introAccepted}
        />
      )}

      <main className="flex-1 min-h-0 flex flex-col">
        {currentView === 'test' && !introAccepted && (
          <AssessmentIntroCard
            config={config}
            participantName={participantName}
            onStart={() => {
              resetTimer(config.maxSeconds);
              setIntroAccepted(true);
            }}
            onCancel={() => onClose && onClose()}
          />
        )}

        {currentView === 'test' && introAccepted && (
          <QuestionnaireShell
            title={config.title}
            subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
            currentIndex={currentIndex + 1}
            totalItems={TESTE_AVANCADO_DATA.length}
            questionStatuses={apegoStatuses}
            onJumpToQuestion={handleJumpIndex}
            categoryTag="Apego Adulto · Collins & Read"
            participantName={participantName}
            accentColor={config.accentColor}
          >
            <AssessmentView
              respostas={respostas}
              currentIndex={currentIndex}
              onIndexChange={handleJumpIndex}
              onAnswer={handleAnswer}
              onClear={clearPartialAnswers}
              onFinish={handleFinish}
              disabled={Boolean(statusModal)}
            />
          </QuestionnaireShell>
        )}

        {currentView === 'report' && (
          <ReportView
            diagnostic={diagnostic}
            respostas={respostas}
            participantName={participantName}
            onEditAnswers={() => {
              setCurrentView('test');
              setIntroAccepted(true);
            }}
            onRestartTest={handleRestart}
            onClose={onClose}
            canViewAudit={canViewReportAudit(currentUser)}
          />
        )}

        {currentView === 'theory' && (
          <div className="py-6">
            <TheoryView onStartTest={() => setCurrentView('test')} />
          </div>
        )}
      </main>

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeFailInfo.elapsed}
        minRequiredSeconds={timeFailInfo.minRequired}
        onRestart={handleRestart}
        onExit={handleExitConfirmed}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default ApegoModule;
