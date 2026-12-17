import React, { useState, useEffect, useCallback } from 'react';
import { AuthUser, CompletedTestRecord, canViewReportAudit } from '../../types/auth';
import { saveCompletedTest } from '../auth/authStore';
import {
  AppView,
  AssessmentAnswers,
  AssessmentRecord,
  DimensionKey,
  MentalSeiData,
  ParticipantInfo,
} from './types/perfilMental';
import { Questionnaire } from './components/Questionnaire';
import { SeiBlocksRunner } from './components/SeiBlocksRunner';
import { IndividualReport } from './components/IndividualReport';
import { HistoryView } from './components/HistoryView';
import { ValidationModal } from './components/ValidationModal';
import { calculateAssessmentScores, generateScenarioAnswers } from './utils/perfilMentalScoring';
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
import { VarkModality, KolbDimension } from '../sei/data/quizData';
import { Check } from 'lucide-react';

export interface MentalidadeModuleProps {
  currentUser?: AuthUser;
  initialViewMode?: AppView;
  initialResult?: any;
  onClose?: () => void;
  onCompleted?: (record: CompletedTestRecord) => void;
  onRecordSaved?: (record: CompletedTestRecord) => void;
}

export const MentalidadeModule: React.FC<MentalidadeModuleProps> = ({
  currentUser,
  initialViewMode = 'questionnaire',
  initialResult,
  onClose,
  onCompleted,
  onRecordSaved,
}) => {
  const config = getAssessmentConfig('mapamental');
  const participantName = currentUser?.name || 'Participante';
  const canAudit = canViewReportAudit(currentUser);
  const [isValidationOpen, setIsValidationOpen] = useState(false);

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
  const [quizStage, setQuizStage] = useState<'perfil' | 'sei'>('perfil');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [visitedIndices, setVisitedIndices] = useState<Set<number>>(() => new Set([0]));

  const [participant] = useState<ParticipantInfo>({
    name: participantName,
    role: currentUser?.profissao || '',
    company: currentUser?.companyName || '',
    date: new Date().toISOString(),
  });

  const [answers, setAnswers] = useState<AssessmentAnswers>({});
  const [varkAnswers, setVarkAnswers] = useState<(VarkModality | null)[]>(() =>
    new Array(20).fill(null)
  );
  const [kolbAnswers, setKolbAnswers] = useState<(KolbDimension | null)[]>(() =>
    new Array(20).fill(null)
  );
  const [gardnerAnswers, setGardnerAnswers] = useState<(number | string | null)[]>(() =>
    new Array(35).fill(null)
  );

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
    setVarkAnswers(new Array(20).fill(null));
    setKolbAnswers(new Array(20).fill(null));
    setGardnerAnswers(new Array(35).fill(null));
    setQuizStage('perfil');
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

  const totalAnsweredPerfil = Object.keys(answers).length;
  const totalAnsweredVark = varkAnswers.filter((v) => v !== null).length;
  const totalAnsweredKolb = kolbAnswers.filter((v) => v !== null).length;
  const totalAnsweredGardner = gardnerAnswers.filter((v) => v !== null).length;
  const totalAnsweredAll =
    totalAnsweredPerfil + totalAnsweredVark + totalAnsweredKolb + totalAnsweredGardner;

  const handleRequestExit = () => {
    if (currentView !== 'questionnaire' || !introAccepted || totalAnsweredAll === 0) {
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

  const handleFinishBlock1Perfil = () => {
    setQuizStage('sei');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishAllBlocks = (seiData: MentalSeiData) => {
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

    const record = saveAssessmentRecord(finalParticipant, answers, results, seiData);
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
      testTitle: 'Mapa do Perfil Mental — Estilo de Pensamento e Aprendizagem',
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
      seiResult: seiData,
    };

    saveCompletedTest(rec);
    if (onRecordSaved) {
      onRecordSaved(rec);
    }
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

  const block1Done = totalAnsweredPerfil === 25 && quizStage === 'sei';
  const block2Done = totalAnsweredVark === 20;
  const block3Done = totalAnsweredKolb === 20;

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      {currentView !== 'report' && (
        <AssessmentHeader
          testTitle={config.title}
          subtitle={config.subtitle}
          currentStep={introAccepted ? totalAnsweredAll : 0}
          totalSteps={100}
          maxSeconds={config.maxSeconds}
          secondsLeft={secondsLeft}
          timerActive={currentView === 'questionnaire' && introAccepted && !statusModal}
          onExit={handleRequestExit}
          isReportMode={currentView !== 'questionnaire'}
          accentColor={config.accentColor}
          showSubBanner={currentView === 'questionnaire' && introAccepted}
        />
      )}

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
          <>
            {/* Compact 4-Block Progress Strip */}
            <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-8 pt-1.5 sm:pt-2">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2.5">
                <div
                  className={`px-2.5 py-1.5 rounded-xl border text-center transition-all ${
                    quizStage === 'perfil'
                      ? 'bg-cyan-600 text-white border-cyan-600 shadow-xs'
                      : block1Done
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                    Bloco 1 · {totalAnsweredPerfil}/25
                  </div>
                  <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                    <span className="truncate">Dominância Cerebral</span>
                    {block1Done && <Check className="w-3 h-3 shrink-0" />}
                  </div>
                </div>

                <div
                  className={`px-2.5 py-1.5 rounded-xl border text-center transition-all ${
                    quizStage === 'sei' && !block2Done
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : block2Done
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                    Bloco 2 · {totalAnsweredVark}/20
                  </div>
                  <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                    <span className="truncate">SEI Sensorial (VARK)</span>
                    {block2Done && <Check className="w-3 h-3 shrink-0" />}
                  </div>
                </div>

                <div
                  className={`px-2.5 py-1.5 rounded-xl border text-center transition-all ${
                    quizStage === 'sei' && block2Done && !block3Done
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : block3Done
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                    Bloco 3 · {totalAnsweredKolb}/20
                  </div>
                  <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                    <span className="truncate">SEI Experiencial (Kolb)</span>
                    {block3Done && <Check className="w-3 h-3 shrink-0" />}
                  </div>
                </div>

                <div
                  className={`px-2.5 py-1.5 rounded-xl border text-center transition-all ${
                    quizStage === 'sei' && block2Done && block3Done
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider opacity-85">
                    Bloco 4 · {totalAnsweredGardner}/35
                  </div>
                  <div className="text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 truncate">
                    <span className="truncate">SEI Inteligências (Gardner)</span>
                  </div>
                </div>
              </div>
            </div>

            {quizStage === 'perfil' ? (
              <QuestionnaireShell
                title="Bloco 1 de 4 · Dominância Cerebral"
                subtitle="SUA RESPOSTA É MUITO IMPORTANTE"
                currentIndex={currentIndex + 1}
                totalItems={25}
                categoryTag="Bloco 1 · Dominância Cerebral (Ned Herrmann)"
                participantName={participantName}
                accentColor={config.accentColor}
                questionStatuses={questionStatuses}
                onJumpToQuestion={handleNavigateIndex}
              >
                <Questionnaire
                  participant={participant}
                  answers={answers}
                  onSelectAnswer={handleSelectAnswer}
                  onFinish={handleFinishBlock1Perfil}
                  currentIndex={currentIndex}
                  onIndexChange={handleNavigateIndex}
                  disabled={Boolean(statusModal)}
                />
              </QuestionnaireShell>
            ) : (
              <SeiBlocksRunner
                participantName={participantName}
                accentColor={config.accentColor}
                varkAnswers={varkAnswers}
                kolbAnswers={kolbAnswers}
                gardnerAnswers={gardnerAnswers}
                onChangeVark={setVarkAnswers}
                onChangeKolb={setKolbAnswers}
                onChangeGardner={setGardnerAnswers}
                onBackToPerfilMental={() => setQuizStage('perfil')}
                onCompleteAll={handleFinishAllBlocks}
                disabled={Boolean(statusModal)}
              />
            )}
          </>
        )}

        {currentView === 'report' && currentRecord && (
          <IndividualReport
            record={currentRecord}
            seiResultOverride={initialResult?.seiResult}
            onResetTest={handleRestart}
            onClose={onClose}
            canViewAudit={canAudit}
            onOpenValidationModal={canAudit ? () => setIsValidationOpen(true) : undefined}
          />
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

      {canAudit && (
        <ValidationModal
          isOpen={isValidationOpen}
          onClose={() => setIsValidationOpen(false)}
          onApplyScenario={(scenario) => {
            const simAnswers = generateScenarioAnswers(scenario);
            const simResults = calculateAssessmentScores(simAnswers);
            const simRecord: AssessmentRecord = {
              id: `sim_scenario_${scenario}_${Date.now()}`,
              participant: {
                name: `Simulação Cenário ${scenario}`,
                role: currentUser?.profissao || 'Validação Técnica',
                company: currentUser?.companyName || 'Auditoria COMET',
                date: new Date().toISOString(),
              },
              answers: simAnswers,
              results: simResults,
              seiResult: {
                varkKey: 'A+V',
                varkScores: { V: 7, A: 8, R: 3, K: 2 },
                kolbKey: 'ASSIMILATOR',
                kolbScores: { CE: 3, RO: 7, AC: 7, AE: 3 },
                gardnerKeys: ['LOG', 'MUS', 'SPA'],
                gardnerScores: {
                  LOG: 4.6,
                  LIN: 3.8,
                  SPA: 4.1,
                  MUS: 4.3,
                  KIN: 2.9,
                  INTER: 3.7,
                  INTRA: 4.0,
                },
              },
              completedAt: new Date().toISOString(),
            };
            setCurrentRecord(simRecord);
            setIsValidationOpen(false);
          }}
        />
      )}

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
