import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { SD3_QUESTIONS } from './data/sd3Questions';
import { AssessmentForm } from './components/AssessmentForm';
import { ReportView } from './components/ReportView';
import { AuditPanel } from './components/AuditPanel';
import { HistoryModal } from './components/HistoryModal';
import { SD3ReportData } from './types/sd3';
import { RotateCcw, History } from 'lucide-react';
import {
  calculateCorrectedAnswers,
  calculateDimensionScores,
  analyzeTriadPattern,
} from './services/sd3Scoring';
import { generateFullReport } from './services/sd3Interpreter';
import { clearDraft, loadHistory, saveReportToHistory } from './services/sd3Storage';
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

export interface TriadeModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'form' | 'report' | 'audit' | 'history';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const TriadeModule: React.FC<TriadeModuleProps> = ({
  currentUser,
  initialViewMode = 'form',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const config = getAssessmentConfig('triade');
  const participantName = currentUser?.name || 'Participante';

  const resolvedInitialReport: SD3ReportData | null =
    initialResult?.scores ? initialResult : initialResult?.report ? initialResult.report : null;

  const [currentView, setCurrentView] = useState<'form' | 'report' | 'audit' | 'history'>(
    resolvedInitialReport ? 'report' : initialViewMode
  );
  const [introAccepted, setIntroAccepted] = useState<boolean>(
    Boolean(resolvedInitialReport) || initialViewMode !== 'form'
  );
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));
  const [currentReport, setCurrentReport] = useState<SD3ReportData | null>(resolvedInitialReport);
  const [history, setHistory] = useState<SD3ReportData[]>([]);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    };
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  useEffect(() => {
    refreshHistory();
  }, []);

  const refreshHistory = () => {
    const list = loadHistory();
    setHistory(list);
  };

  const triadeStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        SD3_QUESTIONS.length,
        currentIdx,
        visitedIndices,
        (idx) => answers[SD3_QUESTIONS[idx].id] !== undefined
      ),
    [currentIdx, visitedIndices, answers]
  );

  const handleJumpQuestion = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(SD3_QUESTIONS.length - 1, nextIdx));
      setVisitedIndices((prev) => markVisitedRange(prev, currentIdx, clamped));
      setCurrentIdx(clamped);
    },
    [currentIdx]
  );

  const clearPartialAnswers = useCallback(() => {
    setAnswers({});
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    try {
      clearDraft();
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
    active: currentView === 'form' && introAccepted && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    clearPartialAnswers();
    setCurrentView('form');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleRequestExit = () => {
    if (currentView !== 'form' || !introAccepted || Object.keys(answers).length === 0) {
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

  const handleCompleteAssessment = (data: {
    participantName: string;
    participantRole?: string;
    organization?: string;
    evaluatorName?: string;
    rawAnswers: Record<number, number>;
  }) => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const correctedAnswers = calculateCorrectedAnswers(data.rawAnswers);
    const scores = calculateDimensionScores(data.rawAnswers, correctedAnswers);
    const pattern = analyzeTriadPattern(scores);

    const fullReport = generateFullReport(
      data.participantName || participantName,
      data.rawAnswers,
      correctedAnswers,
      scores,
      pattern,
      data.evaluatorName || 'Instituto COMET',
      data.participantRole || currentUser?.profissao,
      data.organization || currentUser?.companyName
    );

    clearPartialAnswers();
    saveReportToHistory(fullReport);
    setCurrentReport(fullReport);
    refreshHistory();
    setCurrentView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const rec: CompletedTestRecord = {
      id: `rec_triade_${Date.now()}`,
      testType: 'triade',
      testTitle: 'SD3 — Short Dark Triad (Tríade Obscura)',
      participantId: currentUser?.id,
      participantName: fullReport.participantName,
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: fullReport.organization || currentUser?.companyName,
      department: fullReport.participantRole || currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: Math.round(((scores.psychopathy?.mean || 3) / 5) * 100),
        I: Math.round(((scores.narcissism?.mean || 3) / 5) * 100),
        S: 50,
        C: Math.round(((scores.machiavellianism?.mean || 3) / 5) * 100),
      },
      primaryStyle: 'C',
      blendKey: pattern.patternLabel,
      triadeResult: fullReport,
    };

    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  const handleSelectReport = (report: SD3ReportData) => {
    setCurrentReport(report);
    setCurrentView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalAnswered = Object.keys(answers).length;

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={introAccepted ? totalAnswered : 0}
        totalSteps={27}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={currentView === 'form' && introAccepted && !statusModal}
        onExit={handleRequestExit}
        isReportMode={currentView !== 'form'}
        accentColor={config.accentColor}
        showSubBanner={currentView === 'form' && introAccepted}
        rightExtra={
          currentView === 'report' ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentView('history')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>Histórico ({history.length})</span>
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

      <main className="flex-1 flex flex-col pb-4">
        {currentView === 'form' && !introAccepted && (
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

        {currentView === 'form' && introAccepted && (
          <QuestionnaireShell
            title={config.title}
            subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
            currentIndex={currentIdx + 1}
            totalItems={27}
            questionStatuses={triadeStatuses}
            onJumpToQuestion={handleJumpQuestion}
            categoryTag={`Short Dark Triad · Item ${currentIdx + 1} de 27`}
            participantName={participantName}
            accentColor={config.accentColor}
          >
            <AssessmentForm
              onComplete={handleCompleteAssessment}
              answers={answers}
              onAnswersChange={setAnswers}
              currentIndex={currentIdx}
              onIndexChange={handleJumpQuestion}
              disabled={Boolean(statusModal)}
              defaultValues={{
                participantName,
                participantRole: currentUser?.profissao || '',
                organization: currentUser?.companyName || '',
                evaluatorName: 'Instituto COMET',
              }}
            />
          </QuestionnaireShell>
        )}

        {currentView === 'report' && currentReport && (
          <div className="py-6">
            <ReportView
              report={currentReport}
              onNewAssessment={handleRestart}
              theme={theme}
            />
          </div>
        )}

        {currentView === 'audit' && (
          <AuditPanel
            onLoadReport={(report) => {
              saveReportToHistory(report);
              setCurrentReport(report);
              refreshHistory();
              setCurrentView('report');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentView === 'history' && (
          <HistoryModal
            history={history}
            onSelectReport={handleSelectReport}
            onRefreshHistory={refreshHistory}
          />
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

export default TriadeModule;
