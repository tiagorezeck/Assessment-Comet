import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { AssessmentReport, ParticipantProfile } from './types/ysq';
import { calculateAssessmentReport } from './utils/scoring';
import { QUESTIONS } from './data/ysqData';
import { TestRunner } from './components/TestRunner';
import { ReportDashboard } from './components/ReportDashboard';
import { HistoryModal } from './components/HistoryModal';
import { Maximize2, Minimize2, History, RotateCcw } from 'lucide-react';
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

const STORAGE_SAVED_REPORTS = 'ysq_saved_reports_v1';
const STORAGE_DRAFT_ANSWERS = 'ysq_draft_answers_v1';
const STORAGE_DRAFT_PROFILE = 'ysq_draft_profile_v1';

export interface YSQModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'welcome' | 'test' | 'report';
  initialResult?: AssessmentReport | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const YSQModule: React.FC<YSQModuleProps> = ({
  currentUser,
  initialViewMode = 'test',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const config = getAssessmentConfig('ysq');
  const resolvedStartStep = initialResult
    ? 'report'
    : initialViewMode === 'welcome'
    ? 'test'
    : initialViewMode;

  const [step, setStep] = useState<'test' | 'report'>(
    resolvedStartStep === 'report' ? 'report' : 'test'
  );
  const [introAccepted, setIntroAccepted] = useState<boolean>(resolvedStartStep === 'report');

  const [participant, setParticipant] = useState<ParticipantProfile>(
    initialResult
      ? initialResult.participant
      : {
          name: currentUser?.name || 'Participante',
          age: '35',
          gender: 'Não especificado',
          profession: currentUser?.profissao || 'Profissional',
          purpose: 'Autoconhecimento e Desenvolvimento',
          assessorName: 'Assessment COMET',
          completedAt: new Date().toLocaleDateString('pt-BR'),
        }
  );

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [report, setReport] = useState<AssessmentReport | null>(initialResult || null);
  const [savedReports, setSavedReports] = useState<AssessmentReport[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_SAVED_REPORTS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });

  useEffect(() => {
    if (initialResult) {
      setReport(initialResult);
      setParticipant(initialResult.participant);
      setStep('report');
      setIntroAccepted(true);
    }
  }, [initialResult]);

  const ysqStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        QUESTIONS.length,
        currentIdx,
        visitedIndices,
        (idx) => answers[QUESTIONS[idx].id] !== undefined
      ),
    [currentIdx, visitedIndices, answers]
  );

  const handleJumpQuestion = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(QUESTIONS.length - 1, nextIdx));
      setVisitedIndices((prev) => markVisitedRange(prev, currentIdx, clamped));
      setCurrentIdx(clamped);
    },
    [currentIdx]
  );

  const clearDraft = useCallback(() => {
    setAnswers({});
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    try {
      localStorage.removeItem(STORAGE_DRAFT_ANSWERS);
      localStorage.removeItem(STORAGE_DRAFT_PROFILE);
    } catch {
      // ignore
    }
  }, []);

  const handleExpire = useCallback(() => {
    clearDraft();
    setStatusModal('expired');
  }, [clearDraft]);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: step === 'test' && introAccepted && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    clearDraft();
    setReport(null);
    setStep('test');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleRequestExit = () => {
    if (step === 'report' || !introAccepted || Object.keys(answers).length === 0) {
      clearDraft();
      if (onClose) onClose();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleExitConfirmed = () => {
    clearDraft();
    setStatusModal(null);
    if (onClose) onClose();
  };

  const handleSaveToHistory = () => {
    if (!report) return;
    const exists = savedReports.some((r) => r.id === report.id);
    if (!exists) {
      const updated = [report, ...savedReports];
      setSavedReports(updated);
      localStorage.setItem(STORAGE_SAVED_REPORTS, JSON.stringify(updated));
    }
  };

  const isSavedInHistory = report ? savedReports.some((r) => r.id === report.id) : false;

  const handleDeleteReport = (reportId: string) => {
    const updated = savedReports.filter((r) => r.id !== reportId);
    setSavedReports(updated);
    localStorage.setItem(STORAGE_SAVED_REPORTS, JSON.stringify(updated));
  };

  const handleImportReport = (importedReport: AssessmentReport) => {
    const updated = [importedReport, ...savedReports.filter((r) => r.id !== importedReport.id)];
    setSavedReports(updated);
    localStorage.setItem(STORAGE_SAVED_REPORTS, JSON.stringify(updated));
    setReport(importedReport);
    setStep('report');
  };

  const handleAnswerChange = (questionId: number, score: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: score,
    }));
  };

  const handleFinishTest = () => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const generatedReport = calculateAssessmentReport(participant, answers);
    setReport(generatedReport);
    setStep('report');
    clearDraft();

    const updated = [generatedReport, ...savedReports];
    setSavedReports(updated);
    try {
      localStorage.setItem(STORAGE_SAVED_REPORTS, JSON.stringify(updated));
    } catch {
      // ignore
    }

    const rec: CompletedTestRecord = {
      id: `rec_ysq_${Date.now()}`,
      testType: 'ysq',
      testTitle: 'Questionário de Esquemas Iniciais de Young (YSQ-S3)',
      participantId: currentUser?.id,
      participantName: currentUser?.name || participant.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || participant.profession || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(generatedReport.overallBurdenIndex || 50),
        I: 50,
        S: 50,
        C: 50,
      },
      primaryStyle: 'D',
      blendKey: 'YSQ-S3',
      ysqResult: generatedReport,
    };

    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans transition-colors">
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={introAccepted ? answeredCount : 0}
        totalSteps={90}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={step === 'test' && introAccepted && !statusModal}
        onExit={handleRequestExit}
        isReportMode={step === 'report'}
        accentColor={config.accentColor}
        showSubBanner={step === 'test' && introAccepted}
        rightExtra={
          step === 'report' ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAllExpanded((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer"
                title={isAllExpanded ? 'Recolher seções' : 'Expandir seções'}
              >
                {isAllExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span>{isAllExpanded ? 'Recolher' : 'Expandir'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>Histórico ({savedReports.length})</span>
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refazer</span>
              </button>
            </div>
          ) : undefined
        }
      />

      <main className="flex-1 flex flex-col">
        {step === 'test' && !introAccepted && (
          <AssessmentIntroCard
            config={config}
            participantName={participant.name}
            onStart={() => {
              resetTimer(config.maxSeconds);
              setIntroAccepted(true);
            }}
            onCancel={() => onClose && onClose()}
          />
        )}

        {step === 'test' && introAccepted && (
          <QuestionnaireShell
            title={config.title}
            subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
            currentIndex={currentIdx + 1}
            totalItems={90}
            questionStatuses={ysqStatuses}
            onJumpToQuestion={handleJumpQuestion}
            categoryTag={`YSQ-S3 · Item ${currentIdx + 1} de 90`}
            participantName={participant.name}
            accentColor={config.accentColor}
          >
            <TestRunner
              participant={participant}
              answers={answers}
              currentIndex={currentIdx}
              onIndexChange={handleJumpQuestion}
              onAnswerChange={handleAnswerChange}
              onFinishTest={handleFinishTest}
              onCancelTest={handleRequestExit}
              disabled={Boolean(statusModal)}
            />
          </QuestionnaireShell>
        )}

        {step === 'report' && report && (
          <div className="py-6">
            <ReportDashboard
              report={report}
              onNewTest={handleRestart}
              onSaveToHistory={handleSaveToHistory}
              isSavedInHistory={isSavedInHistory}
              isAllExpanded={isAllExpanded}
            />
          </div>
        )}
      </main>

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedReports={savedReports}
        onSelectReport={(selectedReport) => {
          setReport(selectedReport);
          setParticipant(selectedReport.participant);
          setStep('report');
        }}
        onDeleteReport={handleDeleteReport}
        onImportReport={handleImportReport}
      />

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

export default YSQModule;
