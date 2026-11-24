import React, { useState, useEffect, useCallback } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import {
  AppView,
  AssessmentAnswers,
  AssessmentRecord,
  DimensionKey,
  ParticipantInfo,
} from './types/perfilMental';
import { Questionnaire } from './components/Questionnaire';
import { IndividualReport } from './components/IndividualReport';
import { HistoryView } from './components/HistoryView';
import { RotateCcw, History } from 'lucide-react';
import { calculateAssessmentScores } from './utils/perfilMentalScoring';
import {
  saveAssessmentRecord,
  getStoredRecords,
  deleteStoredRecord,
  clearDraft,
} from './utils/storage';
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
import { PERFIL_MENTAL_QUESTIONS } from './data/perfilMentalQuestions';

export interface MentalidadeModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: AppView;
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
}

export const MentalidadeModule: React.FC<MentalidadeModuleProps> = ({
  currentUser,
  initialViewMode = 'questionnaire',
  initialResult,
  onClose,
  onCompleted,
}) => {
  const config = getAssessmentConfig('mapamental');
  const participantName = currentUser?.name || 'Participante';

  const resolvedRecord: AssessmentRecord | null =
    initialResult?.results ? initialResult : initialResult?.record ? initialResult.record : null;

  const normalizedInitialView: AppView = resolvedRecord
    ? 'report'
    : initialViewMode === 'intro'
    ? 'questionnaire'
    : initialViewMode;

  const [currentView, setCurrentView] = useState<AppView>(normalizedInitialView);
  const [introAccepted, setIntroAccepted] = useState<boolean>(
    normalizedInitialView === 'report' || normalizedInitialView === 'history'
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));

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

  const [participant] = useState<ParticipantInfo>({
    name: participantName,
    role: currentUser?.profissao || '',
    company: currentUser?.companyName || '',
    date: new Date().toISOString(),
  });

  const [answers, setAnswers] = useState<AssessmentAnswers>({});
  const [currentRecord, setCurrentRecord] = useState<AssessmentRecord | null>(resolvedRecord);
  const [storedRecords, setStoredRecords] = useState<AssessmentRecord[]>([]);
  const [statusModal, setStatusModal] = useState<AssessmentBlockStatus>(null);
  const [timeFailInfo, setTimeFailInfo] = useState<{ elapsed: number; minRequired: number }>({
    elapsed: 0,
    minRequired: config.minElapsedSeconds,
  });

  useEffect(() => {
    setStoredRecords(getStoredRecords());
  }, []);

  const clearPartialAnswers = useCallback(() => {
    setAnswers({});
    setCurrentIndex(0);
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
    active: currentView === 'questionnaire' && introAccepted && !statusModal,
    onExpire: handleExpire,
  });

  const handleRestart = () => {
    clearPartialAnswers();
    setCurrentRecord(null);
    setCurrentView('questionnaire');
    setStatusModal(null);
    setIntroAccepted(false);
    resetTimer(config.maxSeconds);
  };

  const handleRequestExit = () => {
    if (
      currentView !== 'questionnaire' ||
      !introAccepted ||
      Object.keys(answers).length === 0
    ) {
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

  const handleSelectAnswer = (questionId: number, dimension: DimensionKey) => {
    setAnswers((prev) => ({ ...prev, [questionId]: dimension }));
  };

  const handleFinishQuestionnaire = () => {
    const check = validateCompletionTime();
    if (!check.valid) {
      setTimeFailInfo({
        elapsed: check.elapsedSeconds,
        minRequired: check.minRequiredSeconds,
      });
      setStatusModal('too_fast');
      return;
    }

    const results = calculateAssessmentScores(answers);
    const finalParticipant: ParticipantInfo = {
      ...participant,
      name: participant.name.trim() || participantName,
      role: participant.role || currentUser?.profissao || '',
      company: participant.company || currentUser?.companyName || '',
      date: new Date().toISOString(),
    };

    const record = saveAssessmentRecord(finalParticipant, answers, results);
    clearPartialAnswers();
    setCurrentRecord(record);
    setStoredRecords(getStoredRecords());
    setCurrentView('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const dom = results.predominant[0] || 'T';
    const primaryStyle = dom === 'T' ? 'D' : dom === 'L' ? 'I' : dom === 'R' ? 'S' : 'C';

    const rec: CompletedTestRecord = {
      id: `rec_mapamental_${Date.now()}`,
      testType: 'mapamental',
      testTitle: 'Mapa do Perfil Mental & Dominância Cerebral',
      participantId: currentUser?.id,
      participantName: finalParticipant.name,
      participantEmail: currentUser?.email || '',
      companyId: currentUser?.companyId,
      companyName: finalParticipant.company || currentUser?.companyName,
      department: finalParticipant.role || currentUser?.profissao || 'Geral',
      completedAt: new Date().toISOString(),
      scores: {
        D: results.percentages.T || 0,
        I: results.percentages.L || 0,
        S: results.percentages.R || 0,
        C: results.percentages.E || 0,
      },
      primaryStyle,
      blendKey: results.ranking.map((r) => r.dimension).join(''),
      mapaMentalResult: record,
    };

    saveCompletedTest(rec);
    if (onCompleted) {
      onCompleted(rec);
    }
  };

  const handleSelectPastRecord = (rec: AssessmentRecord) => {
    setCurrentRecord(rec);
    setCurrentView('report');
  };

  const handleDeletePastRecord = (id: string) => {
    deleteStoredRecord(id);
    const updated = getStoredRecords();
    setStoredRecords(updated);
    if (currentRecord?.id === id) {
      setCurrentRecord(null);
      setCurrentView('history');
    }
  };

  const totalAnswered = Object.keys(answers).length;

  const handleNavigateIndex = (nextIdx: number) => {
    setVisitedIndices((prev) => {
      const updated = markVisitedRange(prev, currentIndex, nextIdx);
      updated.add(nextIdx);
      return updated;
    });
    setCurrentIndex(nextIdx);
  };

  const questionStatuses = buildQuestionStatuses(
    PERFIL_MENTAL_QUESTIONS.length,
    currentIndex,
    visitedIndices,
    (idx) => {
      const q = PERFIL_MENTAL_QUESTIONS[idx];
      return q ? answers[q.id] !== undefined : false;
    }
  );

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <AssessmentHeader
        testTitle={config.title}
        subtitle={config.subtitle}
        currentStep={introAccepted ? totalAnswered : 0}
        totalSteps={25}
        maxSeconds={config.maxSeconds}
        secondsLeft={secondsLeft}
        timerActive={currentView === 'questionnaire' && introAccepted && !statusModal}
        onExit={handleRequestExit}
        isReportMode={currentView !== 'questionnaire'}
        accentColor={config.accentColor}
        showSubBanner={currentView === 'questionnaire' && introAccepted}
        rightExtra={
          currentView === 'report' ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentView('history')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 text-xs font-bold cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>Histórico ({storedRecords.length})</span>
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

      <main className="flex-1 min-h-0 flex flex-col">
        {currentView === 'questionnaire' && !introAccepted && (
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

        {currentView === 'questionnaire' && introAccepted && (
          <QuestionnaireShell
            title={config.title}
            subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
            currentIndex={currentIndex + 1}
            totalItems={25}
            categoryTag="Dominância Cerebral · Ned Herrmann"
            participantName={participantName}
            accentColor={config.accentColor}
            questionStatuses={questionStatuses}
            onJumpToQuestion={handleNavigateIndex}
          >
            <Questionnaire
              participant={participant}
              answers={answers}
              onSelectAnswer={handleSelectAnswer}
              onFinish={handleFinishQuestionnaire}
              currentIndex={currentIndex}
              onIndexChange={handleNavigateIndex}
              disabled={Boolean(statusModal)}
            />
          </QuestionnaireShell>
        )}

        {currentView === 'report' && currentRecord && (
          <div className="py-6">
            <IndividualReport
              record={currentRecord}
              onResetTest={handleRestart}
              theme={theme}
            />
          </div>
        )}

        {currentView === 'history' && (
          <HistoryView
            records={storedRecords}
            onSelectRecord={handleSelectPastRecord}
            onDeleteRecord={handleDeletePastRecord}
            onStartNew={handleRestart}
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

export default MentalidadeModule;
