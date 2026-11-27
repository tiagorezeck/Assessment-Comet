import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthUser, CompletedTestRecord, canViewReportAudit } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { saveCompletedTest } from '../auth/authStore';
import { PERMA_QUESTIONS } from './data/questions';
import { getScoreClassification } from './data/verdicts';
import { PermaResult, TipsCategoryKey } from './types/perma';
import { calculateOfficialPermaScores, normalizeScoresRecord } from './utils/scoring';
import { QuizScreen } from './components/QuizScreen';
import { ResultScreen } from './components/ResultScreen';
import { TipsModal } from './components/TipsModal';
import { AboutModal } from './components/AboutModal';
import { ShareSummaryModal } from './components/ShareSummaryModal';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  AssessmentBlockStatus,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';

export interface PERMAModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'quiz' | 'report';
  initialResult?: PermaResult | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const PERMAModule: React.FC<PERMAModuleProps> = ({
  currentUser,
  initialViewMode = 'quiz',
  initialResult = null,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('perma');
  const isViewingReport = initialViewMode === 'report' && Boolean(initialResult);

  const [introAccepted, setIntroAccepted] = useState<boolean>(isViewingReport);
  const [viewMode, setViewMode] = useState<'quiz' | 'report'>(
    isViewingReport ? 'report' : 'quiz'
  );
  const [answers, setAnswers] = useState<Record<string, number>>(initialResult?.answers || {});
  const [resetKey, setResetKey] = useState(0);
  const [currentResult, setCurrentResult] = useState<PermaResult | null>(initialResult);
  const [justCompleted, setJustCompleted] = useState(false);

  const [isTipsOpen, setIsTipsOpen] = useState(false);
  const [activeTipsPillar, setActiveTipsPillar] = useState<TipsCategoryKey>('pos');
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isShareSummaryOpen, setIsShareSummaryOpen] = useState(false);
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
      setCurrentResult({
        ...initialResult,
        scores: normalizeScoresRecord(initialResult.scores),
      });
      setAnswers(initialResult.answers || {});
      if (initialViewMode === 'report') {
        setViewMode('report');
        setIntroAccepted(true);
      }
    }
  }, [initialResult, initialViewMode]);

  const handleTimerExpire = useCallback(() => {
    setAnswers({});
    setResetKey((k) => k + 1);
    setStatusModal('expired');
  }, []);

  const isTimerActive = introAccepted && viewMode === 'quiz' && !statusModal;

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: isTimerActive,
    onExpire: handleTimerExpire,
  });

  const resolvePrimaryStyle = (scores: PermaResult['scores']): DiscStyle => {
    const pairs: { style: DiscStyle; val: number }[] = [
      { style: 'D', val: scores.acc },
      { style: 'I', val: scores.pos },
      { style: 'S', val: scores.rel },
      { style: 'C', val: scores.mea },
    ];
    pairs.sort((a, b) => b.val - a.val);
    return pairs[0].style;
  };

  const persistToComet = (res: PermaResult) => {
    if (!recordIdRef.current) {
      recordIdRef.current = `rec_perma_${Date.now()}`;
    }

    const overallClass = getScoreClassification(res.scores.overall);

    const record: CompletedTestRecord = {
      id: recordIdRef.current,
      testType: 'perma',
      testTitle: 'PERMA — Bem-Estar & Florescimento',
      participantId: currentUser?.id,
      participantName: res.participantName || currentUser?.name || 'Participante',
      participantEmail: res.participantEmail || currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: res.completedAt || new Date().toISOString(),
      scores: {
        D: Math.round(res.scores.acc * 10),
        I: Math.round(res.scores.pos * 10),
        S: Math.round(res.scores.rel * 10),
        C: Math.round(res.scores.mea * 10),
      },
      primaryStyle: resolvePrimaryStyle(res.scores),
      blendKey: `${res.scores.overall.toFixed(1)}/10 · ${overallClass.label}`,
      permaResult: res,
    };

    saveCompletedTest(record);
    if (onRecordSaved) {
      onRecordSaved(record);
    } else if (onCompleted) {
      onCompleted(record);
    }
  };

  const handleAnswerQuestion = (questionId: string, value: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleQuizSubmit = () => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeCheckInfo({ elapsed: check.elapsedSeconds, min: check.minRequiredSeconds });
      setStatusModal('too_fast');
      return;
    }

    const scores = calculateOfficialPermaScores(answers);
    const result: PermaResult = {
      id: `perma_${Date.now()}`,
      version: 'perma-profiler-23',
      participantName: currentUser?.name || 'Participante',
      participantEmail: currentUser?.email || '',
      completedAt: new Date().toISOString(),
      answers: { ...answers },
      scores,
    };
    setCurrentResult(result);
    setJustCompleted(true);
    persistToComet(result);
    setViewMode('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTipsForPillar = (pillar: TipsCategoryKey) => {
    setActiveTipsPillar(pillar);
    setIsTipsOpen(true);
  };

  const handleConfirmRetake = () => {
    setShowResetConfirm(false);
    setStatusModal(null);
    recordIdRef.current = null;
    setAnswers({});
    setResetKey((k) => k + 1);
    setCurrentResult(null);
    setJustCompleted(false);
    setViewMode('quiz');
    setIntroAccepted(true);
    resetTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExitRequested = () => {
    if (!introAccepted || viewMode === 'report') {
      onClose?.();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleConfirmExit = () => {
    setAnswers({});
    setResetKey((k) => k + 1);
    setStatusModal(null);
    onClose?.();
  };

  const answeredCount = PERMA_QUESTIONS.filter((q) => answers[q.id] !== undefined).length;

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {viewMode !== 'report' && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={answeredCount}
          totalSteps={config.totalQuestions}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={isTimerActive}
          onExit={handleExitRequested}
          isReportMode={false}
          accentColor={config.accentColor}
        />
      )}

      <main
        className={
          viewMode === 'quiz'
            ? 'flex-1 min-h-0 flex flex-col print:pb-0'
            : viewMode === 'report'
            ? 'flex-1 print:pb-0'
            : 'flex-1 pb-16 print:pb-0'
        }
      >
        {viewMode === 'quiz' && !introAccepted ? (
          <AssessmentIntroCard
            config={config}
            participantName={currentUser?.name}
            onStart={() => {
              setAnswers({});
              setResetKey((k) => k + 1);
              setIntroAccepted(true);
              resetTimer();
            }}
            onCancel={() => onClose?.()}
          />
        ) : (
          <>
            {viewMode === 'quiz' && (
              <QuizScreen
                questions={PERMA_QUESTIONS}
                answers={answers}
                participantName={currentUser?.name}
                accentColor={config.accentColor}
                resetKey={resetKey}
                disabled={Boolean(statusModal)}
                onAnswer={handleAnswerQuestion}
                onSubmit={handleQuizSubmit}
              />
            )}

            {viewMode === 'report' && currentResult && (
              <ResultScreen
                scores={currentResult.scores}
                answers={currentResult.answers}
                participantName={currentResult.participantName || currentUser?.name}
                participantEmail={currentResult.participantEmail || currentUser?.email}
                celebrate={justCompleted}
                onRetake={() => setShowResetConfirm(true)}
                onOpenTipsForPillar={handleOpenTipsForPillar}
                onOpenAbout={() => setIsAboutOpen(true)}
                onOpenShareSummary={() => setIsShareSummaryOpen(true)}
                onClose={handleExitRequested}
                canViewAudit={canViewReportAudit(currentUser)}
              />
            )}

            {viewMode === 'report' && !currentResult && (
              <div className="max-w-md mx-auto py-16 text-center space-y-4">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Nenhum resultado PERMA registrado ainda.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('quiz');
                    setIntroAccepted(false);
                  }}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs cursor-pointer"
                >
                  Iniciar Avaliação PERMA
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <TipsModal
        initialPillar={activeTipsPillar}
        isOpen={isTipsOpen}
        onClose={() => setIsTipsOpen(false)}
      />

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />

      {currentResult && (
        <ShareSummaryModal
          scores={currentResult.scores}
          participantName={currentResult.participantName || currentUser?.name}
          participantEmail={currentResult.participantEmail || currentUser?.email}
          isOpen={isShareSummaryOpen}
          onClose={() => setIsShareSummaryOpen(false)}
        />
      )}

      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Refazer Avaliação PERMA?
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Deseja responder novamente aos 23 itens do PERMA-Profiler Oficial (Butler & Kern, 2016)?
              Seu resultado anterior já foi salvo no histórico do COMET.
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
                className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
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

export default PERMAModule;
