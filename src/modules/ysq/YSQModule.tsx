import React, { useState, useEffect } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { AssessmentReport, ParticipantProfile } from './types/ysq';
import { calculateAssessmentReport } from './utils/scoring';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { TestRunner } from './components/TestRunner';
import { ReportDashboard } from './components/ReportDashboard';
import { HistoryModal } from './components/HistoryModal';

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
  initialViewMode = 'welcome',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const [step, setStep] = useState<'welcome' | 'test' | 'report'>(initialResult ? 'report' : initialViewMode);
  const [participant, setParticipant] = useState<ParticipantProfile | null>(
    initialResult ? initialResult.participant : {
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
  const [report, setReport] = useState<AssessmentReport | null>(initialResult || null);

  const [savedReports, setSavedReports] = useState<AssessmentReport[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_SAVED_REPORTS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [hasDraft, setHasDraft] = useState<boolean>(() => {
    return !!localStorage.getItem(STORAGE_DRAFT_ANSWERS);
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (initialResult) {
      setReport(initialResult);
      setParticipant(initialResult.participant);
      setStep('report');
    } else if (initialViewMode === 'test') {
      try {
        const storedAns = localStorage.getItem(STORAGE_DRAFT_ANSWERS);
        if (storedAns) {
          const parsed = JSON.parse(storedAns);
          if (parsed && typeof parsed === 'object') {
            setAnswers(parsed);
          }
        }
      } catch {
        // ignore draft load error
      }
    }
  }, [initialResult, initialViewMode]);

  const handleToggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {
          setIsFullscreen((prev) => !prev);
        });
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {
            setIsFullscreen(false);
          });
        }
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleToggleExpandAll = () => {
    setIsAllExpanded((prev) => !prev);
  };

  useEffect(() => {
    if (step === 'test' && participant && Object.keys(answers).length > 0) {
      localStorage.setItem(STORAGE_DRAFT_ANSWERS, JSON.stringify(answers));
      localStorage.setItem(STORAGE_DRAFT_PROFILE, JSON.stringify(participant));
      setHasDraft(true);
    }
  }, [answers, participant, step]);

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

  const handleStartTest = (profile: ParticipantProfile) => {
    setParticipant(profile);
    setAnswers({});
    setReport(null);
    setStep('test');
  };

  const handleResumeDraft = () => {
    try {
      const storedAns = localStorage.getItem(STORAGE_DRAFT_ANSWERS);
      const storedProf = localStorage.getItem(STORAGE_DRAFT_PROFILE);
      if (storedAns && storedProf) {
        setAnswers(JSON.parse(storedAns));
        setParticipant(JSON.parse(storedProf));
        setStep('test');
      }
    } catch (e) {
      console.error('Error resuming draft', e);
    }
  };

  const handleAnswerChange = (questionId: number, score: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: score,
    }));
  };

  const handleFinishTest = () => {
    if (!participant) return;
    const generatedReport = calculateAssessmentReport(participant, answers);
    setReport(generatedReport);
    setStep('report');

    localStorage.removeItem(STORAGE_DRAFT_ANSWERS);
    localStorage.removeItem(STORAGE_DRAFT_PROFILE);
    setHasDraft(false);

    const updated = [generatedReport, ...savedReports];
    setSavedReports(updated);
    localStorage.setItem(STORAGE_SAVED_REPORTS, JSON.stringify(updated));

    // Prepare CompletedTestRecord for COMET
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

  const handleResetToWelcome = () => {
    if (onClose) {
      onClose();
    } else {
      setStep('welcome');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans selection:bg-indigo-100 selection:text-indigo-900 transition-colors">
      <div className="no-print bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6 h-16">
        <Header
          currentStep={step}
          savedCount={savedReports.length}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onNewTest={handleResetToWelcome}
          isAllExpanded={isAllExpanded}
          onToggleExpandAll={handleToggleExpandAll}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
        />

        {onClose && (
          <button
            onClick={onClose}
            className="ml-2 px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs hover:bg-slate-800 dark:hover:bg-slate-700 transition cursor-pointer shadow-xs"
          >
            Voltar ao COMET
          </button>
        )}
      </div>

      <main className="py-6">
        {step === 'welcome' && (
          <WelcomeScreen
            onStartTest={handleStartTest}
            onLoadPreset={(_key) => {}}
            hasSavedDraft={hasDraft}
            onResumeDraft={handleResumeDraft}
          />
        )}

        {step === 'test' && participant && (
          <TestRunner
            participant={participant}
            answers={answers}
            onAnswerChange={handleAnswerChange}
            onFinishTest={handleFinishTest}
            onCancelTest={handleResetToWelcome}
          />
        )}

        {step === 'report' && report && (
          <ReportDashboard
            report={report}
            onNewTest={handleResetToWelcome}
            onSaveToHistory={handleSaveToHistory}
            isSavedInHistory={isSavedInHistory}
            isAllExpanded={isAllExpanded}
          />
        )}
      </main>

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedReports={savedReports}
        onSelectReport={(selectedReport) => {
          setReport(selectedReport);
          setParticipant(selectedReport.participant);
          setAnswers(selectedReport.answers);
          setStep('report');
        }}
        onDeleteReport={handleDeleteReport}
        onImportReport={handleImportReport}
      />
    </div>
  );
};

export default YSQModule;
