import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { ResultsScreen } from './components/ResultsScreen';
import { TestScreen } from './components/TestScreen';
import { AboutModal } from './components/AboutModal';
import { FacetsExplorerModal } from './components/FacetsExplorerModal';
import { RotateCcw } from 'lucide-react';
import {
  RAW_QUESTIONS,
  SHORT_QUESTIONS,
  calculateTestResults,
} from './data/bigfiveData';
import { BigFiveResult } from './types/bigfive';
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

const STORAGE_KEY_ANSWERS = 'bigfive_ptbr_answers';
const STORAGE_KEY_MODE = 'bigfive_ptbr_mode';
const STORAGE_KEY_RESULTS = 'bigfive_ptbr_results';

export interface BigFiveModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'home' | 'test' | 'results';
  initialResult?: BigFiveResult | null;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const BigFiveModule: React.FC<BigFiveModuleProps> = ({
  currentUser,
  initialViewMode = 'test',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const config = getAssessmentConfig('bigfive');
  const participantName = currentUser?.name || 'Participante';
  const resolvedStartView = initialResult ? 'results' : initialViewMode === 'home' ? 'test' : initialViewMode;

  const [currentView, setCurrentView] = useState<'test' | 'results'>(
    resolvedStartView === 'results' ? 'results' : 'test'
  );
  const [introAccepted, setIntroAccepted] = useState<boolean>(resolvedStartView === 'results');
  const [mode] = useState<'full' | 'short'>('full');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [results, setResults] = useState<BigFiveResult | null>(initialResult || null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));

  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isFacetsOpen, setIsFacetsOpen] = useState<boolean>(false);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });

  useEffect(() => {
    if (initialResult) {
      setResults(initialResult);
      setCurrentView('results');
      setIntroAccepted(true);
    }
  }, [initialResult]);

  const activeQuestions = mode === 'full' ? RAW_QUESTIONS : SHORT_QUESTIONS;
  const answeredCount = Object.keys(answers).length;

  const bigFiveStatuses = useMemo(
    () =>
      buildQuestionStatuses(
        activeQuestions.length,
        currentIdx,
        visitedIndices,
        (idx) => answers[activeQuestions[idx].id] !== undefined
      ),
    [activeQuestions, currentIdx, visitedIndices, answers]
  );

  const handleJumpQuestion = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(activeQuestions.length - 1, nextIdx));
      setVisitedIndices((prev) => markVisitedRange(prev, currentIdx, clamped));
      setCurrentIdx(clamped);
    },
    [activeQuestions.length, currentIdx]
  );

  const clearPartialAnswers = useCallback(() => {
    setAnswers({});
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    try {
      localStorage.removeItem(STORAGE_KEY_ANSWERS);
      localStorage.removeItem(STORAGE_KEY_MODE);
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
    setResults(null);
    try {
      localStorage.removeItem(STORAGE_KEY_RESULTS);
    } catch {
      // ignore
    }
    setCurrentView('test');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleRequestExit = () => {
    if (currentView === 'results' || !introAccepted || answeredCount === 0) {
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

  const handleAnswer = (questionId: string, score: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: score }));
  };

  const handleComplete = () => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const calculated = calculateTestResults(answers, mode);
    setResults(calculated);
    clearPartialAnswers();
    try {
      localStorage.setItem(STORAGE_KEY_RESULTS, JSON.stringify(calculated));
    } catch {
      // ignore
    }

    const recId = `rec_bigfive_${Date.now()}`;
    const oResult = calculated.results.find((r) => r.domain === 'O')?.percentage || 50;
    const cResult = calculated.results.find((r) => r.domain === 'C')?.percentage || 50;
    const eResult = calculated.results.find((r) => r.domain === 'E')?.percentage || 50;
    const aResult = calculated.results.find((r) => r.domain === 'A')?.percentage || 50;

    const record: CompletedTestRecord = {
      id: recId,
      testType: 'bigfive',
      testTitle: 'Big Five — Modelo dos Cinco Grandes Fatores (IPIP-NEO-120)',
      participantId: currentUser?.id,
      participantName,
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: oResult,
        I: eResult,
        S: aResult,
        C: cResult,
      },
      primaryStyle: 'D',
      blendKey: 'Big Five',
      bigfiveResult: calculated,
    };

    saveCompletedTest(record);
    if (onCompleted) {
      onCompleted(record);
    }

    setCurrentView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={introAccepted ? answeredCount : 0}
        totalSteps={activeQuestions.length}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={currentView === 'test' && introAccepted && !statusModal}
        onExit={handleRequestExit}
        isReportMode={currentView === 'results'}
        accentColor={config.accentColor}
        showSubBanner={currentView === 'test' && introAccepted}
        rightExtra={
          currentView === 'results' ? (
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
            currentIndex={currentIdx + 1}
            totalItems={activeQuestions.length}
            questionStatuses={bigFiveStatuses}
            onJumpToQuestion={handleJumpQuestion}
            categoryTag="IPIP-NEO-120 · Escala de Precisão"
            participantName={participantName}
            accentColor={config.accentColor}
          >
            <TestScreen
              questions={activeQuestions}
              answers={answers}
              currentIndex={currentIdx}
              onIndexChange={handleJumpQuestion}
              onAnswer={handleAnswer}
              onComplete={handleComplete}
              disabled={Boolean(statusModal)}
            />
          </QuestionnaireShell>
        )}

        {currentView === 'results' && results && (
          <div className="py-6">
            <ResultsScreen
              results={results}
              onRetake={handleRestart}
              onOpenAbout={() => setIsAboutOpen(true)}
            />
          </div>
        )}
      </main>

      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      <FacetsExplorerModal isOpen={isFacetsOpen} onClose={() => setIsFacetsOpen(false)} />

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

export default BigFiveModule;
