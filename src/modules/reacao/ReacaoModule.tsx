import React, { useMemo, useRef, useState, useEffect } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { saveCompletedTest } from '../auth/authStore';
import { SITUATIONS } from './data/situations';
import { REFLECTION_QUESTIONS } from './data/reflectionQuestions';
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
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  QuestionnaireShell,
  getAssessmentConfig,
  useAssessmentTimer,
  loadCompletedBlocks,
  saveCompletedBlock,
  clearCompletedBlocks,
  buildQuestionStatuses,
  markVisitedRange,
} from '../../components/assessment';

interface ReacaoSavedBlocks extends Record<string, unknown> {
  block1?: SituationResponse[];
}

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
  const reacaoConfig = getAssessmentConfig('reacao');
  const isReportInitial = initialViewMode === 'report' && Boolean(initialResult);
  const savedBlocks = !isReportInitial
    ? loadCompletedBlocks<ReacaoSavedBlocks>(currentUser?.id, 'reacao')
    : {};
  const hasSavedBlock1 = Boolean(
    savedBlocks.block1 && savedBlocks.block1.length >= SITUATIONS.length
  );

  const [currentView, setCurrentView] = useState<'test' | 'reflection' | 'report'>(
    isReportInitial ? 'report' : hasSavedBlock1 ? 'reflection' : 'test'
  );
  const [introAccepted, setIntroAccepted] = useState<boolean>(isReportInitial);
  const [block1Saved, setBlock1Saved] = useState<boolean>(hasSavedBlock1);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [lastElapsed, setLastElapsed] = useState<number>(0);
  const [lastMinReq, setLastMinReq] = useState<number>(reacaoConfig.minElapsedSeconds);

  const [currentSituationIndex, setCurrentSituationIndex] = useState<number>(0);
  const [visitedSitIndices, setVisitedSitIndices] = useState<Set<number>>(() => new Set([0]));
  const [sitValidationError, setSitValidationError] = useState<string | null>(null);

  const [currentRefIndex, setCurrentRefIndex] = useState<number>(0);
  const [visitedRefIndices, setVisitedRefIndices] = useState<Set<number>>(() => new Set([0]));
  const [refAnswersMap, setRefAnswersMap] = useState<Record<string, { option?: string; notes?: string }>>(() => {
    const map: Record<string, { option?: string; notes?: string }> = {};
    (initialResult?.reflectionAnswers || []).forEach((ans) => {
      map[ans.questionId] = { option: ans.selectedOption, notes: ans.notes };
    });
    return map;
  });

  const [responses, setResponses] = useState<SituationResponse[]>(
    initialResult?.responses || (hasSavedBlock1 ? savedBlocks.block1! : [])
  );
  const [reflectionAnswers, setReflectionAnswers] = useState<ReflectionAnswer[]>(
    initialResult?.reflectionAnswers || []
  );
  const [currentReport, setCurrentReport] = useState<AssessmentReport | null>(initialResult);
  const [showRetakeConfirm, setShowRetakeConfirm] = useState<boolean>(false);

  const recordIdRef = useRef<string | null>(null);
  const responsesRef = useRef<SituationResponse[]>(responses);
  const autoAdvanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    responsesRef.current = responses;
  }, [responses]);

  const clearAutoAdvanceTimer = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAutoAdvanceTimer();
  }, []);

  // Proportional timer if Bloco 1 already finished and resuming Bloco 2
  const sessionMaxSeconds = block1Saved
    ? Math.max(180, Math.round(reacaoConfig.maxSeconds * (6 / 37)))
    : reacaoConfig.maxSeconds;
  const block1MinSeconds = Math.round(reacaoConfig.minElapsedSeconds * (31 / 37));

  const timerActive =
    (currentView === 'test' || currentView === 'reflection') && introAccepted && !statusModal;

  const {
    secondsLeft,
    validateCompletionTime,
    resetTimer,
  } = useAssessmentTimer({
    maxSeconds: sessionMaxSeconds,
    minElapsedSeconds: block1MinSeconds,
    active: timerActive,
    onExpire: () => {
      const latest = loadCompletedBlocks<ReacaoSavedBlocks>(currentUser?.id, 'reacao');
      if (latest.block1 && latest.block1.length >= SITUATIONS.length) {
        setReflectionAnswers([]);
        setRefAnswersMap({});
        setCurrentRefIndex(0);
        setVisitedRefIndices(new Set([0]));
        setCurrentView('reflection');
      } else {
        setResponses([]);
        setCurrentSituationIndex(0);
        setVisitedSitIndices(new Set([0]));
        setCurrentView('test');
      }
      setStatusModal('expired');
    },
  });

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
        setIntroAccepted(true);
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

  const isSituationMandatoryComplete = (r?: SituationResponse): boolean =>
    Boolean(r && r.selectedAlternativeId && typeof r.emotionalIntensity === 'number');

  const isSituationAllFilled = (r?: SituationResponse): boolean =>
    Boolean(
      r &&
        r.selectedAlternativeId &&
        typeof r.emotionalIntensity === 'number' &&
        typeof r.reactionFrequency === 'number'
    );

  const updateCurrentSituationResponse = (patch: Partial<SituationResponse>) => {
    const currentSit = SITUATIONS[currentSituationIndex];
    if (!currentSit) return;
    setSitValidationError(null);
    clearAutoAdvanceTimer();

    const prevList = responsesRef.current;
    const existing = prevList.find((r) => r.situationId === currentSit.id);
    const updatedItem: SituationResponse = {
      situationId: currentSit.id,
      selectedAlternativeId: existing?.selectedAlternativeId || ('' as AlternativeId),
      emotionalIntensity: existing?.emotionalIntensity,
      reactionFrequency: existing?.reactionFrequency,
      ...patch,
      answeredAt: new Date().toISOString(),
    };

    const nextList = existing
      ? prevList.map((r) => (r.situationId === currentSit.id ? updatedItem : r))
      : [...prevList, updatedItem];

    responsesRef.current = nextList;
    setResponses(nextList);

    if (
      isSituationAllFilled(updatedItem) &&
      currentSituationIndex < SITUATIONS.length - 1
    ) {
      const targetNext = currentSituationIndex + 1;
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        setVisitedSitIndices((prev) => markVisitedRange(prev, currentSituationIndex, targetNext));
        setCurrentSituationIndex(targetNext);
      }, 200);
    }
  };

  const handleSelectAlternative = (altId: AlternativeId) => {
    updateCurrentSituationResponse({ selectedAlternativeId: altId });
  };

  const handleUpdateIntensity = (intensity: number) => {
    updateCurrentSituationResponse({ emotionalIntensity: intensity });
  };

  const handleUpdateFrequency = (frequency: number) => {
    updateCurrentSituationResponse({ reactionFrequency: frequency });
  };

  const handleJumpSituation = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= SITUATIONS.length) return;
    clearAutoAdvanceTimer();
    setSitValidationError(null);
    setVisitedSitIndices((prev) => markVisitedRange(prev, currentSituationIndex, targetIdx));
    setCurrentSituationIndex(targetIdx);
  };

  const handleNextSituation = () => {
    clearAutoAdvanceTimer();
    setSitValidationError(null);
    if (currentSituationIndex < SITUATIONS.length - 1) {
      handleJumpSituation(currentSituationIndex + 1);
    } else {
      const missingIdx = SITUATIONS.findIndex((sit) => {
        const resp = responsesRef.current.find((r) => r.situationId === sit.id);
        return !isSituationMandatoryComplete(resp);
      });
      if (missingIdx >= 0) {
        setSitValidationError(
          `Há situações sem alternativa ou intensidade emocional obrigatória preenchida. Direcionando para a situação ${missingIdx + 1}.`
        );
        handleJumpSituation(missingIdx);
        return;
      }

      if (!block1Saved) {
        const validation = validateCompletionTime(block1MinSeconds);
        if (!validation.valid) {
          setLastElapsed(validation.elapsedSeconds);
          setLastMinReq(validation.minRequiredSeconds);
          setStatusModal('too_fast');
          return;
        }
        saveCompletedBlock<ReacaoSavedBlocks, 'block1'>(
          currentUser?.id,
          'reacao',
          'block1',
          responsesRef.current
        );
        setBlock1Saved(true);
      }
      setCurrentRefIndex(0);
      setVisitedRefIndices(new Set([0]));
      setCurrentView('reflection');
    }
  };

  const handlePreviousSituation = () => {
    if (currentSituationIndex > 0) {
      handleJumpSituation(currentSituationIndex - 1);
    }
  };

  const handleJumpReflection = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= REFLECTION_QUESTIONS.length) return;
    setVisitedRefIndices((prev) => markVisitedRange(prev, currentRefIndex, targetIdx));
    setCurrentRefIndex(targetIdx);
  };

  const handleCompleteReflection = () => {
    const compiled: ReflectionAnswer[] = REFLECTION_QUESTIONS.map((q) => ({
      questionId: q.id,
      questionText: q.prompt,
      category: q.category,
      selectedOption: refAnswersMap[q.id]?.option,
      notes: refAnswersMap[q.id]?.notes,
    }));
    clearCompletedBlocks(currentUser?.id, 'reacao');
    setReflectionAnswers(compiled);
    const report = calculateAssessmentReport(responses, compiled, participantName);
    setCurrentReport(report);
    persistToComet(report);
    setCurrentView('report');
  };

  const handleSkipReflection = () => {
    clearCompletedBlocks(currentUser?.id, 'reacao');
    setReflectionAnswers([]);
    const report = calculateAssessmentReport(responses, [], participantName);
    setCurrentReport(report);
    persistToComet(report);
    setCurrentView('report');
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
    clearAutoAdvanceTimer();
    clearCompletedBlocks(currentUser?.id, 'reacao');
    setBlock1Saved(false);
    setShowRetakeConfirm(false);
    recordIdRef.current = null;
    responsesRef.current = [];
    setResponses([]);
    setReflectionAnswers([]);
    setRefAnswersMap({});
    setCurrentSituationIndex(0);
    setVisitedSitIndices(new Set([0]));
    setCurrentRefIndex(0);
    setVisitedRefIndices(new Set([0]));
    setCurrentReport(null);
    setIntroAccepted(false);
    setStatusModal(null);
    setCurrentView('test');
  };

  const handleRestartAfterBlockModal = () => {
    clearAutoAdvanceTimer();
    const latest = loadCompletedBlocks<ReacaoSavedBlocks>(currentUser?.id, 'reacao');
    if (latest.block1 && latest.block1.length >= SITUATIONS.length) {
      setReflectionAnswers([]);
      setRefAnswersMap({});
      setCurrentRefIndex(0);
      setVisitedRefIndices(new Set([0]));
      setCurrentView('reflection');
      resetTimer(Math.max(180, Math.round(reacaoConfig.maxSeconds * (6 / 37))));
    } else {
      responsesRef.current = [];
      setResponses([]);
      setCurrentSituationIndex(0);
      setVisitedSitIndices(new Set([0]));
      setCurrentView('test');
      resetTimer(reacaoConfig.maxSeconds);
    }
    setStatusModal(null);
  };

  const handleExitTest = () => {
    setStatusModal(null);
    if (onClose) onClose();
  };

  const currentSituation = SITUATIONS[currentSituationIndex];
  const currentResponse = responses.find((r) => r.situationId === currentSituation?.id);
  const completedMandatoryCount = responses.filter((r) => isSituationMandatoryComplete(r)).length;
  const completedItemsCount =
    currentView === 'reflection' ? SITUATIONS.length : completedMandatoryCount;

  const situationStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        SITUATIONS.length,
        currentSituationIndex,
        visitedSitIndices,
        (idx) => {
          const sit = SITUATIONS[idx];
          const resp = sit ? responses.find((r) => r.situationId === sit.id) : undefined;
          return isSituationMandatoryComplete(resp);
        },
        0
      ),
    [currentSituationIndex, visitedSitIndices, responses]
  );

  const reflectionStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        REFLECTION_QUESTIONS.length,
        currentRefIndex,
        visitedRefIndices,
        (idx) => {
          const q = REFLECTION_QUESTIONS[idx];
          return Boolean(q && (refAnswersMap[q.id]?.option || refAnswersMap[q.id]?.notes?.trim()));
        },
        0
      ),
    [currentRefIndex, visitedRefIndices, refAnswersMap]
  );

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {currentView === 'report' ? (
        <ReacaoHeader
          onBackToComet={onClose}
          showProgress={false}
          progressPercentage={100}
        />
      ) : (
        <AssessmentHeader
          testTitle={reacaoConfig.title}
          subtitle={reacaoConfig.subtitle}
          currentStep={introAccepted ? completedItemsCount : 0}
          totalSteps={reacaoConfig.totalQuestions}
          maxSeconds={sessionMaxSeconds}
          secondsLeft={secondsLeft}
          timerActive={timerActive}
          onExit={() => (introAccepted ? setStatusModal('confirm_exit') : handleExitTest())}
          accentColor={reacaoConfig.accentColor}
        />
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={reacaoConfig.title}
        elapsedSeconds={lastElapsed}
        minRequiredSeconds={lastMinReq}
        hasSavedBlocks={block1Saved}
        onRestart={handleRestartAfterBlockModal}
        onExit={handleExitTest}
        onResume={() => setStatusModal(null)}
      />

      <main className="flex-1 min-h-0 flex flex-col print:pb-0">
        {(currentView === 'test' || currentView === 'reflection') && !introAccepted && (
          <AssessmentIntroCard
            config={reacaoConfig}
            participantName={participantName}
            completedBlockLabels={block1Saved ? ['Bloco 1 (31 Situações)'] : []}
            onStart={() => setIntroAccepted(true)}
            onCancel={handleExitTest}
          />
        )}

        {currentView === 'test' && introAccepted && currentSituation && (
          <QuestionnaireShell
            title={reacaoConfig.title}
            subtitle={`BLOCO 1 DE 2 · ${currentSituation.category.toUpperCase()}`}
            currentIndex={currentSituationIndex + 1}
            totalItems={SITUATIONS.length}
            categoryTag={currentSituation.category}
            participantName={participantName}
            accentColor={reacaoConfig.accentColor}
            questionStatuses={situationStatuses}
            onJumpToQuestion={handleJumpSituation}
          >
            {sitValidationError && (
              <div className="p-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-semibold">
                {sitValidationError}
              </div>
            )}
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
              canGoNext={true}
              hasSelected={isSituationMandatoryComplete(currentResponse)}
              canGoPrevious={currentSituationIndex > 0}
              disabled={Boolean(statusModal)}
            />
          </QuestionnaireShell>
        )}

        {currentView === 'reflection' && introAccepted && REFLECTION_QUESTIONS[currentRefIndex] && (
          <QuestionnaireShell
            title={reacaoConfig.title}
            subtitle="BLOCO 2 DE 2 · REFLEXÃO FORMATIVA (1 POR TELA)"
            currentIndex={currentRefIndex + 1}
            totalItems={REFLECTION_QUESTIONS.length}
            categoryTag={`Padrões Aprendidos · ${REFLECTION_QUESTIONS[currentRefIndex].category}`}
            participantName={participantName}
            accentColor={reacaoConfig.accentColor}
            questionStatuses={reflectionStatuses}
            onJumpToQuestion={handleJumpReflection}
          >
            <ReflectionStep
              question={REFLECTION_QUESTIONS[currentRefIndex]}
              currentIndex={currentRefIndex}
              totalQuestions={REFLECTION_QUESTIONS.length}
              currentAnswer={refAnswersMap[REFLECTION_QUESTIONS[currentRefIndex].id] || {}}
              disabled={Boolean(statusModal)}
              onSelectOption={(opt) => {
                const qId = REFLECTION_QUESTIONS[currentRefIndex].id;
                setRefAnswersMap((prev) => ({
                  ...prev,
                  [qId]: { ...prev[qId], option: opt },
                }));
              }}
              onNotesChange={(notes) => {
                const qId = REFLECTION_QUESTIONS[currentRefIndex].id;
                setRefAnswersMap((prev) => ({
                  ...prev,
                  [qId]: { ...prev[qId], notes },
                }));
              }}
              onPrevious={() => handleJumpReflection(currentRefIndex - 1)}
              onNext={() => {
                if (currentRefIndex < REFLECTION_QUESTIONS.length - 1) {
                  handleJumpReflection(currentRefIndex + 1);
                } else {
                  handleCompleteReflection();
                }
              }}
              onSkip={handleSkipReflection}
            />
          </QuestionnaireShell>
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
              onClick={() => {
                setIntroAccepted(false);
                setCurrentView('test');
              }}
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
