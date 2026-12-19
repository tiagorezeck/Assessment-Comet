import React, { useRef, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { useReportTheme } from '../../components/report-standard/useReportTheme';
import { ALL_QUIZZES } from './data/quizzes';
import { QuizAnswers, StageId, UnifiedDraft, UnifiedLeadershipReport } from './types/quiz';
import {
  clearUnifiedDraft,
  createEmptyDraft,
  loadUnifiedDraft,
  saveUnifiedDraft,
} from './utils/storage';
import {
  ASSESSMENT_STAGES,
  computeUnifiedReport,
  getStageStats,
} from './utils/unifiedReport';
import { CometBrandLogo } from '../../components/CometBrandLogo';
import { UnifiedAssessmentHub } from './components/UnifiedAssessmentHub';
import { UnifiedBlockRunner } from './components/UnifiedBlockRunner';
import { CometUnifiedReport } from './components/CometUnifiedReport';
import { ArrowLeft, LayoutGrid, LogOut, Moon, Sun } from 'lucide-react';

export interface LiderancaModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'hub' | 'runner' | 'report';
  initialResult?: UnifiedLeadershipReport | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const LiderancaModule: React.FC<LiderancaModuleProps> = ({
  currentUser,
  initialViewMode = 'hub',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const { theme, toggleTheme } = useReportTheme();
  const userId = currentUser?.id;

  const [viewMode, setViewMode] = useState<'hub' | 'runner' | 'report'>(
    initialResult ? 'report' : initialViewMode
  );

  const [draft, setDraft] = useState<UnifiedDraft>(() => {
    const loaded = loadUnifiedDraft(userId);
    const hydratedAnswers =
      Object.keys(loaded.answersByQuiz || {}).length > 0
        ? loaded.answersByQuiz
        : initialResult?.answersByQuiz || {};
    return {
      ...loaded,
      respondentName: loaded.respondentName || currentUser?.name || '',
      respondentRole: loaded.respondentRole || currentUser?.profissao || currentUser?.companyName || '',
      answersByQuiz: hydratedAnswers,
    };
  });

  const [activeReport, setActiveReport] = useState<UnifiedLeadershipReport | null>(
    initialResult || null
  );
  const recordIdRef = useRef<string | null>(null);

  const updateDraft = (updater: (prev: UnifiedDraft) => UnifiedDraft) => {
    setDraft((prev) => {
      const next = updater(prev);
      saveUnifiedDraft(next, userId);
      return next;
    });
  };

  const handleUpdateRespondent = (respondentName: string, respondentRole: string) => {
    updateDraft((prev) => ({ ...prev, respondentName, respondentRole }));
  };

  const handleStartOrContinueStage = (stageId: StageId, blockIndex?: number) => {
    const stage = ASSESSMENT_STAGES.find((s) => s.id === stageId) || ASSESSMENT_STAGES[0];
    let targetIdx = blockIndex;
    if (targetIdx === undefined) {
      const stats = getStageStats(stage, draft.answersByQuiz);
      targetIdx = Math.max(
        0,
        ALL_QUIZZES.findIndex((q) => q.id === stats.firstIncompleteQuizId)
      );
    }
    updateDraft((prev) => ({
      ...prev,
      activeStageId: stageId,
      currentBlockIndex: targetIdx!,
    }));
    setViewMode('runner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeBlockIndex = (blockIndex: number, stageId?: StageId) => {
    updateDraft((prev) => ({
      ...prev,
      currentBlockIndex: blockIndex,
      activeStageId: stageId || prev.activeStageId,
    }));
  };

  const handleBlockAnswerChange = (quizId: string, answers: QuizAnswers) => {
    updateDraft((prev) => ({
      ...prev,
      answersByQuiz: {
        ...prev.answersByQuiz,
        [quizId]: answers,
      },
    }));
  };

  const persistCometRecord = (report: UnifiedLeadershipReport) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_lideranca_${Date.now()}`;
    }

    const macroPct = (key: string) =>
      report.macroAreas.find((m) => m.key === key)?.percentage ?? 60;

    const completedStagesCount = report.completedStages?.length || 0;
    const completedQuizCount = report.completedQuizIds?.length || 0;

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'competencia_lideranca',
      testTitle: 'Liderança — Perfil de Competências',
      participantId: currentUser?.id,
      participantName: report.respondentName || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: report.completedAt || new Date().toISOString(),
      scores: {
        D: macroPct('estilo_situacao'),
        I: macroPct('relacoes_lmx'),
        S: macroPct('servico_adaptacao'),
        C: macroPct('conceito_habilidades'),
      },
      primaryStyle: 'D',
      blendKey: report.isComplete
        ? `${report.profileBadge.code} · 3/3 Etapas`
        : `${completedStagesCount}/3 Etapas · ${completedQuizCount}/13 Blocos`,
      liderancaResult: report,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted && report.isComplete) {
      onCompleted(record);
    }
  };

  const handleFinalizeUnified = () => {
    const report = computeUnifiedReport(
      draft.answersByQuiz,
      draft.respondentName || currentUser?.name,
      draft.respondentRole || currentUser?.profissao || currentUser?.companyName
    );
    setActiveReport(report);
    persistCometRecord(report);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueFromReport = (stageId: StageId, quizId?: string) => {
    const targetIdx = quizId
      ? Math.max(0, ALL_QUIZZES.findIndex((q) => q.id === quizId))
      : undefined;
    handleStartOrContinueStage(stageId, targetIdx);
  };

  const handleResetDraft = () => {
    const fresh = clearUnifiedDraft(userId);
    setDraft({
      ...fresh,
      respondentName: currentUser?.name || '',
      respondentRole: currentUser?.profissao || currentUser?.companyName || '',
    });
  };

  const handleRetakeFromReport = () => {
    recordIdRef.current = null;
    const fresh = createEmptyDraft();
    const preserved: UnifiedDraft = {
      ...fresh,
      respondentName: activeReport?.respondentName || currentUser?.name || '',
      respondentRole: activeReport?.respondentRole || currentUser?.profissao || currentUser?.companyName || '',
      currentBlockIndex: 0,
      activeStageId: 'etapa_1',
    };
    saveUnifiedDraft(preserved, userId);
    setDraft(preserved);
    setActiveReport(null);
    setViewMode('hub');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (viewMode === 'report' && activeReport) {
    return (
      <CometUnifiedReport
        report={activeReport}
        theme={theme}
        onToggleTheme={toggleTheme}
        onRetake={handleRetakeFromReport}
        onExit={() => onClose?.()}
        onContinueStage={handleContinueFromReport}
      />
    );
  }

  return (
    <div className="min-h-dvh bg-[#F1F5F9] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col">
      <header className="sticky top-0 z-50 bg-slate-900 text-white border-b border-slate-800 shadow-xl shrink-0">
        <div className="w-full max-w-[1760px] mx-auto flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <CometBrandLogo
              variant="compact"
              tone="dark"
              className="h-8 sm:h-9 w-auto shrink-0"
            />
            <div className="hidden sm:block h-5 w-px bg-slate-700 shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-white tracking-wide truncate">
                Liderança — Perfil de Competências
              </div>
              <div className="text-[10px] text-slate-400 font-medium truncate">
                Comportamento · Metodologia Northouse (13 Instrumentos)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {viewMode === 'runner' && (
              <button
                type="button"
                onClick={() => {
                  setViewMode('hub');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Central das Etapas</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
              className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                {viewMode === 'hub' ? <ArrowLeft className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
                <span>Voltar ao COMET</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {viewMode === 'hub' && (
          <UnifiedAssessmentHub
            draft={draft}
            onUpdateRespondent={handleUpdateRespondent}
            onStartOrContinueStage={handleStartOrContinueStage}
            onGenerateReportFromDraft={handleFinalizeUnified}
            onResetDraft={handleResetDraft}
          />
        )}

        {viewMode === 'runner' && (
          <UnifiedBlockRunner
            draft={draft}
            onChangeBlockIndex={handleChangeBlockIndex}
            onAnswerChange={handleBlockAnswerChange}
            onBackToHub={() => {
              setViewMode('hub');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onFinalize={handleFinalizeUnified}
          />
        )}
      </main>
    </div>
  );
};

export default LiderancaModule;
