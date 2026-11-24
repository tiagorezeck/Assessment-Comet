import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { AssessmentView } from './components/AssessmentView';
import { ReportView } from './components/ReportView';
import { TheoryView } from './components/TheoryView';
import { RotateCcw } from 'lucide-react';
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
      localStorage.removeItem(STORAGE_KEY);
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
      testTitle: 'Inventário Estendido de Origem Comportamental e Apego',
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
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={introAccepted ? totalAnswered : 0}
        totalSteps={TESTE_AVANCADO_DATA.length}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={currentView === 'test' && introAccepted && !statusModal}
        onExit={handleRequestExit}
        isReportMode={currentView === 'report'}
        accentColor={config.accentColor}
        showSubBanner={currentView === 'test' && introAccepted}
        rightExtra={
          currentView === 'report' ? (
            <button
              type="button"
              onClick={handleRestart}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white text-xs font-bold transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Refazer</span>
            </button>
          ) : undefined
        }
      />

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
          <div className="py-6">
            <ReportView
              diagnostic={diagnostic}
              respostas={respostas}
              onEditAnswers={() => {
                setCurrentView('test');
                setIntroAccepted(true);
              }}
              onRestartTest={handleRestart}
            />
          </div>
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
