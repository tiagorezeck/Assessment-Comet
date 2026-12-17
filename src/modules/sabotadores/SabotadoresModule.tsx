import React, { useState, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import { QuizScreen } from './components/QuizScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { SaboteursGuideModal } from './components/SaboteursGuideModal';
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
import {
  LikertBlockRunner,
  MAAS_ATTENTIONAL_QUESTIONS,
  MAAS_LIKERT_5_OPTIONS,
  calculateMaasAttentionalResult,
  MaasAttentionalResult,
  ResponseMap,
} from '../maas_autorregulacao';
import { Check } from 'lucide-react';

export interface SabotadoresModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: 'welcome' | 'quiz' | 'results';
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const SabotadoresModule: React.FC<SabotadoresModuleProps> = ({
  currentUser,
  initialViewMode = 'quiz',
  initialResult,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('sabotadores');
  const participantName = currentUser?.name || 'Participante';

  const resolvedAnswers: (number | null)[] | null = initialResult?.answers
    ? initialResult.answers
    : initialResult?.sabotadoresResult?.answers
    ? initialResult.sabotadoresResult.answers
    : null;

  const resolvedMaasResult: MaasAttentionalResult | null =
    initialResult?.maasResult ||
    initialResult?.sabotadoresResult?.maasResult ||
    null;

  const resolvedMaasAnswers: ResponseMap =
    initialResult?.maasAnswers ||
    initialResult?.sabotadoresResult?.maasAnswers ||
    {};

  const resolvedScreen: 'quiz' | 'results' = resolvedAnswers
    ? 'results'
    : initialViewMode === 'results'
    ? 'results'
    : 'quiz';

  const [currentScreen, setCurrentScreen] = useState<'quiz' | 'results'>(resolvedScreen);
  const [introAccepted, setIntroAccepted] = useState<boolean>(resolvedScreen === 'results');
  const [quizBlock, setQuizBlock] = useState<'sabotadores' | 'maas'>('sabotadores');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));

  const [answers, setAnswers] = useState<(number | null)[]>(
    resolvedAnswers || new Array(45).fill(null)
  );
  const [maasResponses, setMaasResponses] = useState<ResponseMap>(resolvedMaasAnswers);
  const [maasResult, setMaasResult] = useState<MaasAttentionalResult | null>(resolvedMaasResult);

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
    setMaasResponses({});
    setQuizBlock('sabotadores');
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
    setMaasResponses({});
    setMaasResult(null);
    setQuizBlock('sabotadores');
    setCurrentIdx(0);
    setVisitedIndices(new Set([0]));
    setCurrentScreen('quiz');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const totalAnsweredSab = answers.filter((a) => a !== null).length;
  const totalAnsweredMaas = Object.keys(maasResponses).length;
  const totalAnswered = totalAnsweredSab + totalAnsweredMaas;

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

  const handleFinishSabotadoresBlock = () => {
    setQuizBlock('maas');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteMaasBlock = () => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const computedMaas = calculateMaasAttentionalResult(maasResponses);
    setMaasResult(computedMaas);
    setCurrentScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const rec: CompletedTestRecord = {
      id: `rec_sabotadores_${Date.now()}`,
      testType: 'sabotadores',
      testTitle: 'Sabotadores da Mente + Consciência Atencional (MAAS)',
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
      blendKey: `Sabotadores + Presença ${computedMaas.mean.toFixed(1)}/5`,
      sabotadoresResult: {
        answers,
        maasAnswers: maasResponses,
        maasResult: computedMaas,
        completedAt: new Date().toISOString(),
      },
      maasResult: computedMaas,
    };

    saveCompletedTest(rec);
    if (onRecordSaved) {
      onRecordSaved(rec);
    }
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

  const block1Done = totalAnsweredSab === 45 && quizBlock === 'maas';

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors">
      {currentScreen !== 'results' && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={introAccepted ? totalAnswered : 0}
          totalSteps={60}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={currentScreen === 'quiz' && introAccepted && !statusModal}
          onExit={handleRequestExit}
          isReportMode={false}
          accentColor={config.accentColor}
          showSubBanner={currentScreen === 'quiz' && introAccepted}
        />
      )}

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
          <>
            {/* Compact 2-Block Strip */}
            <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-8 pt-1.5 sm:pt-2">
              <div className="grid grid-cols-2 gap-2">
                <div
                  className={`px-3 py-1.5 rounded-xl border text-center transition-all ${
                    quizBlock === 'sabotadores'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : block1Done
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                    Bloco 1 · {totalAnsweredSab}/45
                  </div>
                  <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                    <span className="truncate">Sabotadores da Mente</span>
                    {block1Done && <Check className="w-3 h-3 shrink-0" />}
                  </div>
                </div>

                <div
                  className={`px-3 py-1.5 rounded-xl border text-center transition-all ${
                    quizBlock === 'maas'
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                    Bloco 2 · {totalAnsweredMaas}/15
                  </div>
                  <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                    <span className="truncate">Consciência Atencional (MAAS)</span>
                  </div>
                </div>
              </div>
            </div>

            {quizBlock === 'sabotadores' ? (
              <QuestionnaireShell
                title="Bloco 1 de 2 · Sabotadores da Mente"
                subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
                currentIndex={currentIdx + 1}
                totalItems={45}
                categoryTag="Bloco 1 · Inteligência Positiva (Frequência)"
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
                  onComplete={handleFinishSabotadoresBlock}
                  onExit={handleRequestExit}
                  disabled={Boolean(statusModal)}
                />
              </QuestionnaireShell>
            ) : (
              <LikertBlockRunner
                title="Bloco 2 de 2 · Consciência Atencional (Base MAAS)"
                subtitle="SUBESCALA DE PRESENÇA E PILOTO AUTOMÁTICO"
                categoryTag="Bloco 2 · Atenção Plena & Piloto Automático"
                questionPromptLead="Com que frequência esta situação acontece com você no dia a dia?"
                questions={MAAS_ATTENTIONAL_QUESTIONS}
                options={MAAS_LIKERT_5_OPTIONS}
                responses={maasResponses}
                onAnswer={(qId, val) => setMaasResponses((prev) => ({ ...prev, [qId]: val }))}
                onBackToPreviousBlock={() => setQuizBlock('sabotadores')}
                backButtonLabel="Voltar ao Bloco 1"
                finishButtonLabel="Concluir Sabotadores + MAAS"
                onComplete={handleCompleteMaasBlock}
                participantName={participantName}
                accentColor="#0D9488"
                disabled={Boolean(statusModal)}
              />
            )}
          </>
        )}

        {currentScreen === 'results' && (
          <ResultsScreen
            answers={answers}
            maasResult={maasResult}
            participantName={participantName}
            onRetake={handleRestart}
            onClose={onClose}
            onOpenGuide={handleOpenGuide}
            isSample={false}
          />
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
          setMaasResponses({});
          setQuizBlock('sabotadores');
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
