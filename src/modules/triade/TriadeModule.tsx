import React, { useState, useEffect } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { Header } from './components/Header';
import { AssessmentForm } from './components/AssessmentForm';
import { ReportView } from './components/ReportView';
import { AuditPanel } from './components/AuditPanel';
import { HistoryModal } from './components/HistoryModal';
import { SD3ReportData } from './types/sd3';
import {
  calculateCorrectedAnswers,
  calculateDimensionScores,
  analyzeTriadPattern
} from './services/sd3Scoring';
import { generateFullReport } from './services/sd3Interpreter';
import { loadHistory, saveReportToHistory } from './services/sd3Storage';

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
  onCompleted
}) => {
  const resolvedInitialReport: SD3ReportData | null =
    initialResult?.scores ? initialResult : initialResult?.report ? initialResult.report : null;

  const [currentView, setCurrentView] = useState<'form' | 'report' | 'audit' | 'history'>(
    resolvedInitialReport ? 'report' : initialViewMode
  );
  const [currentReport, setCurrentReport] = useState<SD3ReportData | null>(resolvedInitialReport);
  const [history, setHistory] = useState<SD3ReportData[]>([]);

  // Sincronização com o tema do sistema COMET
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

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('comet_theme', 'light');
      setTheme('light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('comet_theme', 'dark');
      setTheme('dark');
    }
    window.dispatchEvent(new Event('themechange'));
  };

  useEffect(() => {
    refreshHistory();
  }, []);

  const refreshHistory = () => {
    const list = loadHistory();
    setHistory(list);
    if (!currentReport && list.length > 0 && !resolvedInitialReport) {
      setCurrentReport(list[0]);
    }
  };

  const handleCompleteAssessment = (data: {
    participantName: string;
    participantRole?: string;
    organization?: string;
    evaluatorName?: string;
    rawAnswers: Record<number, number>;
  }) => {
    const correctedAnswers = calculateCorrectedAnswers(data.rawAnswers);
    const scores = calculateDimensionScores(data.rawAnswers, correctedAnswers);
    const pattern = analyzeTriadPattern(scores);

    const fullReport = generateFullReport(
      data.participantName || currentUser?.name || 'Participante',
      data.rawAnswers,
      correctedAnswers,
      scores,
      pattern,
      data.evaluatorName || 'Instituto COMET',
      data.participantRole || currentUser?.profissao,
      data.organization || currentUser?.companyName
    );

    saveReportToHistory(fullReport);
    setCurrentReport(fullReport);
    refreshHistory();
    setCurrentView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Salva no registro central do COMET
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
        C: Math.round(((scores.machiavellianism?.mean || 3) / 5) * 100)
      },
      primaryStyle: 'C',
      blendKey: pattern.patternLabel,
      triadeResult: fullReport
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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-orange-600 selection:text-white transition-colors duration-200">
      <Header
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        hasCurrentReport={!!currentReport}
        historyCount={history.length}
        theme={theme}
        onToggleTheme={toggleTheme}
        onClose={onClose}
      />

      <main className="flex-1 pb-16">
        {currentView === 'form' && (
          <AssessmentForm
            onComplete={handleCompleteAssessment}
            onCancel={() => {
              if (currentReport) setCurrentView('report');
              else if (onClose) onClose();
            }}
            defaultValues={{
              participantName: currentUser?.name || '',
              participantRole: currentUser?.profissao || '',
              organization: currentUser?.companyName || '',
              evaluatorName: 'Instituto COMET'
            }}
          />
        )}

        {currentView === 'report' && currentReport && (
          <ReportView
            report={currentReport}
            onNewAssessment={() => {
              setCurrentView('form');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            theme={theme}
          />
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

      <footer className="border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 py-8 px-4 text-xs text-slate-500 transition-colors no-print">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <p className="font-semibold text-slate-700 dark:text-slate-400">
              Assessment COMET — Área ORIGEM · SD3 Short Dark Triad
            </p>
            <p className="mt-1 text-[11px] text-slate-500 max-w-xl">
              Referência científica primária: Jones, D. N., & Paulhus, D. L. (2014). Introducing the Short Dark Triad (SD3): A Brief Measure of Dark Personality Traits. <em>Assessment</em>, 21(1), 28–41.
            </p>
          </div>
          <div className="text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} Instituto COMET. Todos os direitos reservados.</p>
            <p className="mt-0.5 text-slate-500 dark:text-slate-600">Instrumento de desenvolvimento pessoal e executivo · Natureza não clínica</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TriadeModule;
