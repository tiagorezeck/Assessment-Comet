import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { DERSResults } from './types/ders';
import { getNormativeBand36 } from './utils/scoring';
import { Questionnaire } from './components/Questionnaire';
import { ResultsReport } from './components/ResultsReport';
import { SelfRegulationGuide } from './components/SelfRegulationGuide';
import { ScientificDoc } from './components/ScientificDoc';
import { HiringCompliance } from './components/HiringCompliance';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';
import {
  LikertBlockRunner,
  SELF_REGULATION_QUESTIONS,
  LIKERT_5_OPTIONS,
  calculateSelfRegulationResult,
} from '../maas_autorregulacao';
import { Check } from 'lucide-react';

export interface DERSModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'questionnaire' | 'report' | 'guide' | 'science' | 'compliance';
  initialResult?: DERSResults | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const DERSModule: React.FC<DERSModuleProps> = ({
  currentUser,
  initialViewMode = 'questionnaire',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('ders');
  const isViewingReport = initialViewMode === 'report' && Boolean(initialResult);

  const [introAccepted, setIntroAccepted] = useState<boolean>(
    isViewingReport || initialViewMode !== 'questionnaire'
  );
  const [viewMode, setViewMode] = useState<
    'questionnaire' | 'report' | 'guide' | 'science' | 'compliance'
  >(isViewingReport ? 'report' : initialViewMode || 'questionnaire');
  const [quizBlock, setQuizBlock] = useState<'ders' | 'autorregulacao'>('ders');

  const [answers, setAnswers] = useState<Record<number, number>>(initialResult?.answers || {});
  const [arResponses, setArResponses] = useState<Record<string, number>>(
    initialResult?.autorregulacaoAnswers || {}
  );
  const [pendingDersResult, setPendingDersResult] = useState<DERSResults | null>(null);

  const [resetKey, setResetKey] = useState(0);
  const [currentResults, setCurrentResults] = useState<DERSResults | null>(initialResult);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeCheckInfo, setTimeCheckInfo] = useState<{ elapsed: number; min: number }>({
    elapsed: 0,
    min: config.minElapsedSeconds,
  });

  const recordIdRef = useRef<string | null>(null);

  const [, setThemeTick] = useState(0);
  useEffect(() => {
    const handleThemeChange = () => setThemeTick((t) => t + 1);
    window.addEventListener('themechange', handleThemeChange);
    return () => window.removeEventListener('themechange', handleThemeChange);
  }, []);

  useEffect(() => {
    if (initialResult) {
      setCurrentResults(initialResult);
      setAnswers(initialResult.answers || {});
      setArResponses(initialResult.autorregulacaoAnswers || {});
      if (initialViewMode === 'report') {
        setViewMode('report');
        setIntroAccepted(true);
      }
    }
  }, [initialResult, initialViewMode]);

  const handleTimerExpire = useCallback(() => {
    setAnswers({});
    setArResponses({});
    setPendingDersResult(null);
    setQuizBlock('ders');
    setResetKey((k) => k + 1);
    setStatusModal('expired');
  }, []);

  const isTimerActive = introAccepted && viewMode === 'questionnaire' && !statusModal;

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: isTimerActive,
    onExpire: handleTimerExpire,
  });

  const persistToComet = (res: DERSResults) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_ders_${Date.now()}`;
    }

    const normative = getNormativeBand36(res.totalScore36);
    const sub = res.subscales;

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'ders',
      testTitle: res.autorregulacaoResult
        ? 'DERS-36 + Autorregulação Comportamental'
        : 'DERS-36: Escala de Dificuldades na Regulação Emocional',
      participantId: currentUser?.id,
      participantName: res.participantName || currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: Math.max(0, 100 - (sub.impulso?.percentage ?? 50)),
        I: Math.max(0, 100 - (sub.clareza?.percentage ?? 50)),
        S: Math.max(0, 100 - (sub.estrategias?.percentage ?? 50)),
        C: Math.max(0, 100 - (sub.consciencia?.percentage ?? 50)),
      },
      primaryStyle: 'S',
      blendKey: res.autorregulacaoResult
        ? `${res.totalScore36}/180 · AR ${res.autorregulacaoResult.overallMean.toFixed(1)}/5`
        : `${res.totalScore36}/180 · ${normative.shortLabel}`,
      dersResult: res,
      ...(res.autorregulacaoResult ? { autorregulacaoResult: res.autorregulacaoResult } : {}),
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleFinishDersBlock1 = (results: DERSResults) => {
    setPendingDersResult(results);
    setQuizBlock('autorregulacao');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteAutorregulacaoBlock2 = () => {
    if (!pendingDersResult) return;
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({ elapsed: check.elapsedSeconds, min: check.minRequiredSeconds });
      setStatusModal('too_fast');
      return;
    }

    const computedAR = calculateSelfRegulationResult(arResponses);
    const enriched: DERSResults = {
      ...pendingDersResult,
      participantName: currentUser?.name || pendingDersResult.participantName || 'Participante',
      autorregulacaoAnswers: arResponses,
      autorregulacaoResult: computedAR,
    };

    setCurrentResults(enriched);
    persistToComet(enriched);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveNotes = (updated: DERSResults) => {
    setCurrentResults(updated);
    persistToComet(updated);
  };

  const handleConfirmRetake = () => {
    setShowResetConfirm(false);
    setStatusModal(null);
    recordIdRef.current = null;
    setAnswers({});
    setArResponses({});
    setPendingDersResult(null);
    setQuizBlock('ders');
    setResetKey((k) => k + 1);
    setCurrentResults(null);
    setViewMode('questionnaire');
    setIntroAccepted(true);
    resetTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitRequested = () => {
    if (!introAccepted || viewMode !== 'questionnaire') {
      onClose?.();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleConfirmExit = () => {
    setAnswers({});
    setArResponses({});
    setPendingDersResult(null);
    setQuizBlock('ders');
    setResetKey((k) => k + 1);
    setStatusModal(null);
    onClose?.();
  };

  const isPostCompletionView =
    viewMode === 'report' ||
    viewMode === 'guide' ||
    viewMode === 'science' ||
    viewMode === 'compliance';

  const answeredDersCount = Object.keys(answers).filter((k) => answers[Number(k)] >= 1).length;
  const answeredARCount = Object.keys(arResponses).length;
  const totalAnswered = answeredDersCount + answeredARCount;

  const hasStandardReportShell = isPostCompletionView && Boolean(currentResults);
  const initialSection: 'overview' | 'guide' | 'science' | 'compliance' =
    viewMode === 'guide'
      ? 'guide'
      : viewMode === 'science'
      ? 'science'
      : viewMode === 'compliance'
      ? 'compliance'
      : 'overview';

  const block1Done = answeredDersCount >= 36 && quizBlock === 'autorregulacao';

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {!hasStandardReportShell && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={totalAnswered}
          totalSteps={56}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={isTimerActive}
          onExit={handleExitRequested}
          isReportMode={isPostCompletionView}
          accentColor={config.accentColor}
        />
      )}

      {/* Main Content */}
      <main
        className={
          viewMode === 'questionnaire'
            ? 'flex-1 flex flex-col print:pb-0'
            : hasStandardReportShell
            ? 'flex-1 print:pb-0'
            : 'flex-1 pb-16 print:pb-0'
        }
      >
        {viewMode === 'questionnaire' && !introAccepted ? (
          <AssessmentIntroCard
            config={config}
            participantName={currentUser?.name}
            onStart={() => {
              setAnswers({});
              setArResponses({});
              setPendingDersResult(null);
              setQuizBlock('ders');
              setResetKey((k) => k + 1);
              setIntroAccepted(true);
              resetTimer();
            }}
            onCancel={() => onClose?.()}
          />
        ) : (
          <>
            {viewMode === 'questionnaire' && (
              <>
                <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-8 pt-1.5 sm:pt-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div
                      className={`px-3 py-1.5 rounded-xl border text-center transition-all ${
                        quizBlock === 'ders'
                          ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                          : block1Done
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                        Bloco 1 · {answeredDersCount}/36
                      </div>
                      <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                        <span className="truncate">Regulação Emocional (DERS-36)</span>
                        {block1Done && <Check className="w-3 h-3 shrink-0" />}
                      </div>
                    </div>

                    <div
                      className={`px-3 py-1.5 rounded-xl border text-center transition-all ${
                        quizBlock === 'autorregulacao'
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                        Bloco 2 · {answeredARCount}/20
                      </div>
                      <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                        <span className="truncate">Autorregulação Comportamental</span>
                      </div>
                    </div>
                  </div>
                </div>

                {quizBlock === 'ders' ? (
                  <Questionnaire
                    onComplete={handleFinishDersBlock1}
                    answers={answers}
                    onChangeAnswers={setAnswers}
                    participantName={currentUser?.name}
                    accentColor={config.accentColor}
                    resetKey={resetKey}
                    disabled={Boolean(statusModal)}
                  />
                ) : (
                  <LikertBlockRunner
                    title="Bloco 2 de 2 · Autorregulação Comportamental"
                    subtitle="SUBESCALA EXECUTIVA E CONTROLE DE IMPULSOS"
                    categoryTag="Bloco 2 · Autorregulação na Prática"
                    questionPromptLead="Com que frequência esta afirmação descreve sua conduta cotidiana?"
                    questions={SELF_REGULATION_QUESTIONS}
                    options={LIKERT_5_OPTIONS}
                    responses={arResponses}
                    onAnswer={(qId, val) => setArResponses((prev) => ({ ...prev, [qId]: val }))}
                    onBackToPreviousBlock={() => setQuizBlock('ders')}
                    backButtonLabel="Voltar ao DERS-36"
                    finishButtonLabel="Concluir DERS-36 + Autorregulação"
                    onComplete={handleCompleteAutorregulacaoBlock2}
                    participantName={currentUser?.name || 'Participante'}
                    accentColor="#4F46E5"
                    disabled={Boolean(statusModal)}
                  />
                )}
              </>
            )}

            {isPostCompletionView && currentResults && (
              <ResultsReport
                results={currentResults}
                initialSection={initialSection}
                onSaveNotes={handleSaveNotes}
                onNewTest={() => setShowResetConfirm(true)}
                onClose={handleExitRequested}
              />
            )}

            {viewMode === 'report' && !currentResults && (
              <div className="max-w-md mx-auto py-16 text-center space-y-4">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Nenhum resultado DERS-36 registrado ainda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('questionnaire');
                    setIntroAccepted(false);
                  }}
                  className="px-6 py-2.5 bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold rounded-xl text-xs cursor-pointer"
                >
                  Iniciar Avaliação Integrada
                </button>
              </div>
            )}

            {!currentResults && viewMode === 'guide' && <SelfRegulationGuide results={null} />}
            {!currentResults && viewMode === 'science' && <ScientificDoc />}
            {!currentResults && viewMode === 'compliance' && <HiringCompliance />}
          </>
        )}
      </main>

      {/* In-App Confirmation Modal for Retaking Test */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Iniciar Novo Teste DERS-36 + Autorregulação?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente às 56 questões da Escala de Regulação Emocional e
              Autorregulação Comportamental? Seu histórico anterior já foi salvo no COMET.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRetake}
                className="px-5 py-2 text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 rounded-lg transition-colors shadow-sm cursor-pointer"
              >
                Sim, refazer teste
              </button>
            </div>
          </div>
        </div>
      )}

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeCheckInfo.elapsed}
        minRequiredSeconds={timeCheckInfo.min}
        onRestart={handleConfirmRetake}
        onExit={handleConfirmExit}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default DERSModule;
