import React, { useState, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { SaboteursGuideModal } from './components/SaboteursGuideModal';
import { BookOpen, RotateCcw } from 'lucide-react';
import {
  AssessmentBlockStatus,
  AssessmentHeader,
  AssessmentIntroCard,
  AssessmentStatusModal,
  QuestionnaireShell,
  buildQuestionStatuses,
  getAssessmentConfig,
  markVisitedRange,
  useAssessmentTimer,
} from '../../components/assessment';

export interface SabotadoresModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'welcome' | 'quiz' | 'results';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const SabotadoresModule: React.FC<SabotadoresModuleProps> = ({
  currentUser,
  initialViewMode = 'quiz',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const config = getAssessmentConfig('sabotadores');
  const participantName = currentUser?.name || 'Participante';

  const resolvedAnswers: (number | null)[] | null = initialResult?.answers
    ? initialResult.answers
    : initialResult?.sabotadoresResult?.answers
    ? initialResult.sabotadoresResult.answers
    : null;

  const resolvedScreen: 'quiz' | 'results' = resolvedAnswers
    ? 'results'
    : initialViewMode === 'results'
    ? 'results'
    : 'quiz';

  const [currentScreen, setCurrentScreen] = useState<'quiz' | 'results'>(resolvedScreen);
  const [introAccepted, setIntroAccepted] = useState<boolean>(resolvedScreen === 'results');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));

  const [answers, setAnswers] = useState<(number | null)[]>(
    resolvedAnswers || new Array(45).fill(null)
  );

  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [selectedGuideKey, setSelectedGuideKey] = useState<string | undefined>(undefined);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });

  const handleNavigateIndex = (nextIdx: number) => {
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentIdx, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentIdx(nextIdx);
  };

  const handleExpire = useCallback(() => {
    setAnswers(new Array(45).fill(null));
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    setStatusModal('expired');
  }, []);

  const { secondsLeft, validateCompletionTime, resetTimer } = useAssessmentTimer({
    maxSeconds: config.maxSeconds,
    minElapsedSeconds: config.minElapsedSeconds,
    active: currentScreen === 'quiz' && introAccepted && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    setAnswers(new Array(45).fill(null));
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    setCurrentScreen('quiz');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const totalAnswered = answers.filter((a) => a !== null).length;

  const handleRequestExit = () => {
    if (currentScreen !== 'quiz' || !introAccepted || totalAnswered === 0) {
      if (onClose) onClose();
      return;
    }
    setStatusModal('confirm_exit');
  };

  const handleAnswer = (index: number, val: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleCompleteQuiz = () => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    setCurrentScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const rec: CompletedTestRecord = {
      id: `rec_sabotadores_${Date.now()}`,
      testType: 'sabotadores',
      testTitle: 'Diagnóstico de Sabotadores da Mente (Inteligência Positiva)',
      participantId: currentUser?.id,
      participantName,
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: currentUser?.companyName,
      department: currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: 50,
        I: 50,
        S: 50,
        C: 50,
      },
      primaryStyle: 'D',
      blendKey: 'Sabotadores Mapeados',
      sabotadoresResult: {
        answers,
        completedAt: new Date().toISOString(),
      },
    };

    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  const handleOpenGuide = (saboteurKey?: string) => {
    setSelectedGuideKey(saboteurKey);
    setIsGuideOpen(true);
  };

  const questionStatuses = buildQuestionStatuses(
    45,
    currentIdx,
    visitedIndices,
    (idx) => answers[idx] !== null
  );

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={introAccepted ? totalAnswered : 0}
        totalSteps={45}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={currentScreen === 'quiz' && introAccepted && !statusModal}
        onExit={handleRequestExit}
        isReportMode={currentScreen === 'results'}
        accentColor={config.accentColor}
        showSubBanner={currentScreen === 'quiz' && introAccepted}
        rightExtra={
          currentScreen === 'results' ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenGuide()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Guia</span>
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

      <main className={currentScreen === 'quiz' ? 'flex-1 min-h-0 flex flex-col w-full' : 'flex-1 w-full'}>
        {currentScreen === 'quiz' && !introAccepted && (
          <AssessmentIntroCard
            config={config}
            participantName={participantName}
            onStart={() => {
              resetTimer(config.maxSeconds);
              setVisitedIndices(new Set([0]));
              setIntroAccepted(true);
            }}
            onCancel={() => onClose && onClose()}
          />
        )}

        {currentScreen === 'quiz' && introAccepted && (
          <QuestionnaireShell
            title={config.title}
            subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
            currentIndex={currentIdx + 1}
            totalItems={45}
            categoryTag="Inteligência Positiva · Frequência"
            participantName={participantName}
            accentColor={config.accentColor}
            questionStatuses={questionStatuses}
            onJumpToQuestion={handleNavigateIndex}
          >
            <QuizScreen
              answers={answers}
              currentIdx={currentIdx}
              onIndexChange={handleNavigateIndex}
              onAnswer={handleAnswer}
              onComplete={handleCompleteQuiz}
              onExit={handleRequestExit}
              disabled={Boolean(statusModal)}
            />
          </QuestionnaireShell>
        )}

        {currentScreen === 'results' && (
          <div className="py-6">
            <ResultsScreen
              answers={answers}
              onRetake={handleRestart}
              onOpenGuide={handleOpenGuide}
              isSample={false}
            />
          </div>
        )}
      </main>

      <SaboteursGuideModal
        isOpen={isGuideOpen}
        onClose={() => {
          setIsGuideOpen(false);
          setSelectedGuideKey(undefined);
        }}
        selectedSaboteurKey={selectedGuideKey}
      />

      <AssessmentStatusModal
        status={statusModal}
        testTitle={config.title}
        elapsedSeconds={timeFailInfo.elapsed}
        minRequiredSeconds={timeFailInfo.minRequired}
        onRestart={handleRestart}
        onExit={() => {
          setAnswers(new Array(45).fill(null));
          setCurrentIdx(0);
          setVisitedIndices(new Set([0]));
          setStatusModal(null);
          if (onClose) onClose();
        }}
        onResume={() => setStatusModal(null)}
      />
    </div>
  );
};

export default SabotadoresModule;
