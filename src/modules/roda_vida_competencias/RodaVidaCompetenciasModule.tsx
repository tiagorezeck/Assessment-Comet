import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  Target,
} from 'lucide-react';
import { FONT, SANS } from '../../data/discData';
import {
  AssessmentHeader,
  AssessmentIntroCard,
  QuestionnaireShell,
  getAssessmentConfig,
  useAssessmentTimer,
} from '../../components/assessment';
import { WHEEL_AREAS, SCALE_DESCRIPTIONS } from './data/lifeWheelData';
import { COMPETENCES, COMPETENCE_QUESTIONS, LIKERT_OPTIONS } from './data/competenciesData';
import {
  computeRodaVidaCompetenciasResult,
  TOTAL_COMBINED_QUESTIONS,
  TOTAL_COMPETENCE_QUESTIONS,
  TOTAL_LIFE_WHEEL_QUESTIONS,
} from './scoring';
import type { RodaVidaCompetenciasResult } from './types';
import { RodaVidaCompetenciasReport } from './components/RodaVidaCompetenciasReport';
import { scrollPageToTop } from '../../utils/scrollTop';

interface RodaVidaCompetenciasModuleProps {
  participantName: string;
  initialResult?: RodaVidaCompetenciasResult | null;
  onComplete?: (result: RodaVidaCompetenciasResult) => void;
  onCancel?: () => void;
  onExit?: () => void;
}

export const RodaVidaCompetenciasModule: React.FC<RodaVidaCompetenciasModuleProps> = ({
  participantName,
  initialResult = null,
  onComplete,
  onCancel,
  onExit,
}) => {
  const assessmentConfig = useMemo(() => getAssessmentConfig('roda_vida_competencias'), []);
  const [stage, setStage] = useState<'intro' | 'wheel' | 'competences' | 'report'>(
    initialResult ? 'report' : 'intro'
  );
  const [result, setResult] = useState<RodaVidaCompetenciasResult | null>(initialResult);
  const [wheelAreaIdx, setWheelAreaIdx] = useState(0);
  const [compBlockIdx, setCompBlockIdx] = useState(0);
  const [wheelAnswers, setWheelAnswers] = useState<Record<string, number>>({});
  const [competenceAnswers, setCompetenceAnswers] = useState<Record<number, number>>({});
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const isRunning = stage === 'wheel' || stage === 'competences';

  const timer = useAssessmentTimer({
    maxSeconds: assessmentConfig.maxSeconds,
    minElapsedSeconds: assessmentConfig.minElapsedSeconds,
    active: isRunning,
  });

  const currentWheelArea = WHEEL_AREAS[wheelAreaIdx] || WHEEL_AREAS[0];
  const currentCompetence = COMPETENCES[compBlockIdx] || COMPETENCES[0];
  const currentCompQuestions = useMemo(
    () => COMPETENCE_QUESTIONS.filter((q) => q.competenceId === currentCompetence.id),
    [currentCompetence.id]
  );

  const wheelAnsweredCount = useMemo(
    () =>
      WHEEL_AREAS.reduce(
        (sum, area) =>
          sum +
          area.questions.filter((_, i) => typeof wheelAnswers[`${area.key}-${i}`] === 'number')
            .length,
        0
      ),
    [wheelAnswers]
  );

  const compAnsweredCount = useMemo(
    () => COMPETENCE_QUESTIONS.filter((q) => typeof competenceAnswers[q.id] === 'number').length,
    [competenceAnswers]
  );

  const totalAnswered = wheelAnsweredCount + compAnsweredCount;

  const isCurrentWheelComplete = currentWheelArea.questions.every(
    (_, i) => typeof wheelAnswers[`${currentWheelArea.key}-${i}`] === 'number'
  );

  const isCurrentCompComplete = currentCompQuestions.every(
    (q) => typeof competenceAnswers[q.id] === 'number'
  );

  const completedBlocks = WHEEL_AREAS.length + COMPETENCES.length; // 12 + 12 = 24 telas
  const currentStepNumber =
    stage === 'wheel' ? wheelAreaIdx + 1 : WHEEL_AREAS.length + compBlockIdx + 1;

  const exitHandler = onCancel || onExit || (() => {});

  const handleNextWheel = () => {
    if (!isCurrentWheelComplete) {
      setValidationMsg('Responda todas as 5 perguntas desta área (1 a 10) antes de avançar.');
      return;
    }
    setValidationMsg(null);
    if (wheelAreaIdx < WHEEL_AREAS.length - 1) {
      setWheelAreaIdx((idx) => idx + 1);
      scrollPageToTop();
    } else {
      setStage('competences');
      setCompBlockIdx(0);
      scrollPageToTop();
    }
  };

  const handlePrevWheel = () => {
    setValidationMsg(null);
    if (wheelAreaIdx > 0) {
      setWheelAreaIdx((idx) => idx - 1);
      scrollPageToTop();
    } else {
      setStage('intro');
      scrollPageToTop();
    }
  };

  const handleNextComp = () => {
    if (!isCurrentCompComplete) {
      setValidationMsg('Responda todas as 3 afirmações desta competência antes de continuar.');
      return;
    }
    setValidationMsg(null);
    if (compBlockIdx < COMPETENCES.length - 1) {
      setCompBlockIdx((idx) => idx + 1);
      scrollPageToTop();
    } else {
      const missingWheel = TOTAL_LIFE_WHEEL_QUESTIONS - wheelAnsweredCount;
      const missingComp = TOTAL_COMPETENCE_QUESTIONS - compAnsweredCount;
      if (missingWheel > 0 || missingComp > 0) {
        setValidationMsg(
          `Ainda faltam ${missingWheel + missingComp} resposta(s) para concluir as duas rodas juntas.`
        );
        return;
      }
      const computed = computeRodaVidaCompetenciasResult(wheelAnswers, competenceAnswers);
      setResult(computed);
      setStage('report');
      onComplete?.(computed);
      scrollPageToTop();
    }
  };

  const handlePrevComp = () => {
    setValidationMsg(null);
    if (compBlockIdx > 0) {
      setCompBlockIdx((idx) => idx - 1);
      scrollPageToTop();
    } else {
      setStage('wheel');
      setWheelAreaIdx(WHEEL_AREAS.length - 1);
      scrollPageToTop();
    }
  };

  const handleRetake = () => {
    setWheelAnswers({});
    setCompetenceAnswers({});
    setWheelAreaIdx(0);
    setCompBlockIdx(0);
    setValidationMsg(null);
    setResult(null);
    setStage('intro');
    timer.resetTimer(assessmentConfig.maxSeconds);
    scrollPageToTop();
  };

  if (stage === 'report' && result) {
    return (
      <div className="min-h-screen bg-[#F7F8FC] dark:bg-slate-950 transition-colors">
        <AssessmentHeader
          testTitle={assessmentConfig.title}
          isReportMode
          onExit={onExit || onCancel || (() => {})}
          accentColor="#E11D48"
        />
        <RodaVidaCompetenciasReport
          result={result}
          participantName={participantName}
          completedAt={result.completedAt}
          onBack={onExit || onCancel}
          onRetake={initialResult ? undefined : handleRetake}
        />
      </div>
    );
  }

  if (stage === 'intro') {
    return (
      <div
        style={{ fontFamily: SANS }}
        className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors"
      >
        <AssessmentHeader
          testTitle={assessmentConfig.title}
          subtitle={assessmentConfig.subtitle}
          currentStep={0}
          totalSteps={TOTAL_COMBINED_QUESTIONS}
          maxSeconds={assessmentConfig.maxSeconds}
          timerActive={false}
          onExit={exitHandler}
          accentColor={assessmentConfig.accentColor}
          showSubBanner={false}
        />
        <AssessmentIntroCard
          config={assessmentConfig}
          participantName={participantName}
          onStart={() => {
            setStage('wheel');
            scrollPageToTop();
          }}
          onCancel={exitHandler}
        />
      </div>
    );
  }

  const blockAccent = stage === 'wheel' ? '#E11D48' : '#4F46E5';

  return (
    <div
      style={{ fontFamily: SANS }}
      className="min-h-screen flex flex-col bg-[#F7F8FC] dark:bg-slate-950 pb-6 transition-colors"
    >
      <AssessmentHeader
        testTitle={assessmentConfig.title}
        subtitle={
          stage === 'wheel'
            ? `Bloco 1/2 · Roda da Vida (${wheelAreaIdx + 1}/${WHEEL_AREAS.length})`
            : `Bloco 2/2 · Roda das Competências (${compBlockIdx + 1}/${COMPETENCES.length})`
        }
        currentStep={totalAnswered}
        totalSteps={TOTAL_COMBINED_QUESTIONS}
        maxSeconds={assessmentConfig.maxSeconds}
        secondsLeft={timer.secondsLeft}
        timerActive={isRunning}
        onExit={exitHandler}
        accentColor={blockAccent}
      />

      {/* Indicador compacto dos dois blocos inseparáveis */}
      <div className="w-full max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-8 pt-2.5">
        <div className="grid grid-cols-2 gap-2">
          <div
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              stage === 'wheel'
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
                : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
            }`}
          >
            {stage === 'wheel' ? (
              <Target className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span className="truncate">
              Bloco 1 · Roda da Vida ({wheelAnsweredCount}/{TOTAL_LIFE_WHEEL_QUESTIONS})
            </span>
          </div>
          <div
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 ${
              stage === 'competences'
                ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-800 dark:text-indigo-200'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="truncate">
              Bloco 2 · Competências ({compAnsweredCount}/{TOTAL_COMPETENCE_QUESTIONS})
            </span>
          </div>
        </div>
      </div>

      <QuestionnaireShell
        title={
          stage === 'wheel'
            ? `Roda da Vida — ${currentWheelArea.label}`
            : `Roda das Competências — ${currentCompetence.name}`
        }
        subtitle={
          stage === 'wheel'
            ? 'AVALIE DE 1 (CRÍTICO / NULO) A 10 (PLENO / EXCEPCIONAL)'
            : 'AVALIE DE 1 (NUNCA) A 5 (SEMPRE) COM BASE NA SUA PRÁTICA REAL'
        }
        currentIndex={currentStepNumber}
        totalItems={completedBlocks}
        categoryTag={
          stage === 'wheel'
            ? `Área ${wheelAreaIdx + 1} de ${WHEEL_AREAS.length} · Roda da Vida`
            : `Competência ${compBlockIdx + 1} de ${COMPETENCES.length} · Competências`
        }
        participantName={participantName}
        accentColor={blockAccent}
        footerNav={
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={stage === 'wheel' ? handlePrevWheel : handlePrevComp}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              onClick={stage === 'wheel' ? handleNextWheel : handleNextComp}
              className={`px-5 py-2.5 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors ${
                stage === 'wheel'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              <span>
                {stage === 'wheel'
                  ? wheelAreaIdx < WHEEL_AREAS.length - 1
                    ? 'Próxima Área'
                    : 'Ir para Roda das Competências'
                  : compBlockIdx < COMPETENCES.length - 1
                  ? 'Próxima Competência'
                  : 'Gerar Relatório Completo'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        }
      >
        {stage === 'wheel' ? (
          <div className="space-y-4">
            <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2
                style={{ fontFamily: FONT }}
                className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
              >
                {currentWheelArea.label}
              </h2>
              {currentWheelArea.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {currentWheelArea.description}
                </p>
              )}
            </div>

            <div className="space-y-3.5">
              {currentWheelArea.questions.map((question, qIdx) => {
                const key = `${currentWheelArea.key}-${qIdx}`;
                const selected = wheelAnswers[key];
                return (
                  <div
                    key={key}
                    className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {qIdx + 1}. {question}
                    </p>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((val) => {
                        const isSelected = selected === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => {
                              setWheelAnswers((prev) => ({ ...prev, [key]: val }));
                              setValidationMsg(null);
                            }}
                            className={`py-2 rounded-xl text-xs font-extrabold font-mono border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-rose-600 text-white border-rose-600 shadow-sm scale-[1.03]'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                    {typeof selected === 'number' && SCALE_DESCRIPTIONS[selected] && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        <strong className="text-rose-700 dark:text-rose-300">
                          {selected} — {SCALE_DESCRIPTIONS[selected].title}:
                        </strong>{' '}
                        {SCALE_DESCRIPTIONS[selected].hint}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {validationMsg && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-900 dark:text-amber-200">
                {validationMsg}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h2
                style={{ fontFamily: FONT }}
                className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
              >
                {currentCompetence.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {currentCompetence.whatItIs}
              </p>
            </div>

            <div className="space-y-3.5">
              {currentCompQuestions.map((q, idx) => {
                const selected = competenceAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                      {idx + 1}. {q.text}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                      {LIKERT_OPTIONS.map((opt) => {
                        const isSelected = selected === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setCompetenceAnswers((prev) => ({ ...prev, [q.id]: opt.value }));
                              setValidationMsg(null);
                            }}
                            className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                              isSelected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                            }`}
                          >
                            <span className="font-mono font-extrabold block">{opt.value}</span>
                            <span className="text-[11px]">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {validationMsg && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-bold text-amber-900 dark:text-amber-200">
                {validationMsg}
              </div>
            )}
          </div>
        )}
      </QuestionnaireShell>
    </div>
  );
};
