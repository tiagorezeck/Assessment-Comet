import React, { useEffect, useRef, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { saveCompletedTest } from '../auth/authStore';
import { SITUATIONS } from './data/situations';
import { calculateAssessmentReport } from './engine/scoringEngine';
import {
  AlternativeId,
  AssessmentReport,
  DimensionId,
  ReflectionAnswer,
  SituationResponse,
} from './types/reacao';
import { ReacaoHeader } from './components/ReacaoHeader';
import { SituationStep } from './components/SituationStep';
import { ReflectionStep } from './components/ReflectionStep';
import { ReportView } from './components/ReportView';

export interface ReacaoModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'quiz' | 'report';
  initialResult?: AssessmentReport | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const ReacaoModule: React.FC<ReacaoModuleProps> = ({
  currentUser,
  initialViewMode = 'quiz',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const [currentView, setCurrentView] = useState<'test' | 'reflection' | 'report'>(
    initialViewMode === 'report' && initialResult ? 'report' : 'test'
  );
  const [currentSituationIndex, setCurrentSituationIndex] = useState<number>(0);
  const [responses, setResponses] = useState<SituationResponse[]>(initialResult?.responses || []);
  const [reflectionAnswers, setReflectionAnswers] = useState<ReflectionAnswer[]>(
    initialResult?.reflectionAnswers || []
  );
  const [currentReport, setCurrentReport] = useState<AssessmentReport | null>(initialResult);
  const [showRetakeConfirm, setShowRetakeConfirm] = useState<boolean>(false);

  const recordIdRef = useRef<string | null>(null);

  // Sync theme with COMET (.dark class + themechange event)
  const [, setThemeTick] = useState(0);
  useEffect(() => {
    const handleThemeChange = () => setThemeTick((t) => t + 1);
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  useEffect(() => {
    if (initialResult) {
      setCurrentReport(initialResult);
      setResponses(initialResult.responses || []);
      setReflectionAnswers(initialResult.reflectionAnswers || []);
      if (initialViewMode === 'report') {
        setCurrentView('report');
      }
    }
  }, [initialResult, initialViewMode]);

  const participantName = currentUser?.name || 'Participante';

  const resolvePrimaryStyle = (reactiveDim: DimensionId): DiscStyle => {
    switch (reactiveDim) {
      case 'confrontacao_reativa':
      case 'externalizacao_responsabilidade':
        return 'D';
      case 'retraimento_evitacao':
      case 'autodirecionamento_reacao':
        return 'S';
      case 'foco_obstaculo':
      default:
        return 'C';
    }
  };

  const persistToComet = (report: AssessmentReport) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_reacao_${Date.now()}`;
    }

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'reacao',
      testTitle: 'Padrão de Reação à Frustração',
      participantId: currentUser?.id,
      participantName: report.participantName || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: report.completedAt || new Date().toISOString(),
      scores: {
        D: report.scores.confrontacao_reativa.normalizedScore,
        I: report.scores.flexibilidade_resposta.normalizedScore,
        S: report.scores.regulacao_antes_resposta.normalizedScore,
        C: report.scores.reorganizacao_solucao.normalizedScore,
      },
      primaryStyle: resolvePrimaryStyle(report.predominantReactive.dimensionId),
      blendKey: `${report.predominantReactive.name} / ${report.predominantConstructive.name}`,
      reacaoResult: report,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleSelectAlternative = (altId: AlternativeId) => {
    const currentSit = SITUATIONS[currentSituationIndex];
    if (!currentSit) return;
    setResponses((prev) => {
      const existing = prev.find((r) => r.situationId === currentSit.id);
      if (existing) {
        return prev.map((r) =>
          r.situationId === currentSit.id
            ? { ...r, selectedAlternativeId: altId, answeredAt: new Date().toISOString() }
            : r
        );
      }
      return [
        ...prev,
        {
          situationId: currentSit.id,
          selectedAlternativeId: altId,
          answeredAt: new Date().toISOString(),
        },
      ];
    });
  };

  const handleUpdateIntensity = (intensity: number) => {
    const currentSit = SITUATIONS[currentSituationIndex];
    if (!currentSit) return;
    setResponses((prev) =>
      prev.map((r) =>
        r.situationId === currentSit.id ? { ...r, emotionalIntensity: intensity } : r
      )
    );
  };

  const handleUpdateFrequency = (frequency: number) => {
    const currentSit = SITUATIONS[currentSituationIndex];
    if (!currentSit) return;
    setResponses((prev) =>
      prev.map((r) =>
        r.situationId === currentSit.id ? { ...r, reactionFrequency: frequency } : r
      )
    );
  };

  const handleNextSituation = () => {
    if (currentSituationIndex < SITUATIONS.length - 1) {
      setCurrentSituationIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCurrentView('reflection');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePreviousSituation = () => {
    if (currentSituationIndex > 0) {
      setCurrentSituationIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCompleteReflection = (compiledReflection: ReflectionAnswer[]) => {
    setReflectionAnswers(compiledReflection);
    const report = calculateAssessmentReport(responses, compiledReflection, participantName);
    setCurrentReport(report);
    persistToComet(report);
    setCurrentView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSkipReflection = () => {
    setReflectionAnswers([]);
    const report = calculateAssessmentReport(responses, [], participantName);
    setCurrentReport(report);
    persistToComet(report);
    setCurrentView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateActionPlanNotes = (planId: string, notes: string) => {
    if (!currentReport) return;
    const updatedPlan = currentReport.actionPlan.map((p) =>
      p.id === planId ? { ...p, userNotes: notes } : p
    );
    const updatedReport = { ...currentReport, actionPlan: updatedPlan };
    setCurrentReport(updatedReport);
    persistToComet(updatedReport);
  };

  const handleConfirmRetake = () => {
    setShowRetakeConfirm(false);
    recordIdRef.current = null;
    setResponses([]);
    setReflectionAnswers([]);
    setCurrentSituationIndex(0);
    setCurrentReport(null);
    setCurrentView('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentSituation = SITUATIONS[currentSituationIndex];
  const currentResponse = responses.find((r) => r.situationId === currentSituation?.id);
  const progressPercentage =
    currentView === 'reflection'
      ? 100
      : ((currentSituationIndex + 1) / SITUATIONS.length) * 100;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      <ReacaoHeader
        onBackToComet={onClose}
        showProgress={currentView === 'test' || currentView === 'reflection'}
        progressPercentage={progressPercentage}
      />

      <main className="flex-1 pb-16 print:pb-0">
        {currentView === 'test' && currentSituation && (
          <SituationStep
            situation={currentSituation}
            currentIndex={currentSituationIndex}
            totalSituations={SITUATIONS.length}
            currentResponse={currentResponse}
            onSelectAlternative={handleSelectAlternative}
            onUpdateIntensity={handleUpdateIntensity}
            onUpdateFrequency={handleUpdateFrequency}
            onNext={handleNextSituation}
            onPrevious={handlePreviousSituation}
            canGoNext={Boolean(currentResponse?.selectedAlternativeId)}
            canGoPrevious={currentSituationIndex > 0}
          />
        )}

        {currentView === 'reflection' && (
          <ReflectionStep
            onComplete={handleCompleteReflection}
            onSkip={handleSkipReflection}
            initialAnswers={reflectionAnswers}
          />
        )}

        {currentView === 'report' && currentReport && (
          <ReportView
            report={currentReport}
            onRetakeTest={() => setShowRetakeConfirm(true)}
            onUpdateActionPlanNotes={handleUpdateActionPlanNotes}
          />
        )}

        {currentView === 'report' && !currentReport && (
          <div className="max-w-md mx-auto py-16 text-center space-y-4">
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              Nenhum resultado registrado ainda.
            </p>
            <button
              type="button"
              onClick={() => setCurrentView('test')}
              className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs cursor-pointer"
            >
              Iniciar Avaliação
            </button>
          </div>
        )}
      </main>

      {showRetakeConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Refazer Avaliação?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente às 31 situações do instrumento Padrão de Reação à Frustração? Seu resultado anterior já foi salvo no histórico do COMET.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowRetakeConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRetake}
                className="px-5 py-2 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                Sim, refazer avaliação
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReacaoModule;
