import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileBarChart2,
  PauseCircle,
} from 'lucide-react';
import { ALL_QUIZZES } from '../data/quizzes';
import { QuizAnswers, QuizDefinition, StageId, UnifiedDraft } from '../types/quiz';
import {
  ASSESSMENT_STAGES,
  MACRO_AREA_CONFIG,
  getQuizTotalItemsCount,
  getStageByQuizId,
  getStageStats,
  isQuizAnsweredComplete,
} from '../utils/unifiedReport';

interface UnifiedBlockRunnerProps {
  draft: UnifiedDraft;
  onChangeBlockIndex: (idx: number, stageId?: StageId) => void;
  onAnswerChange: (quizId: string, answers: QuizAnswers) => void;
  onBackToHub: () => void;
  onFinalize: () => void;
}

export const UnifiedBlockRunner: React.FC<UnifiedBlockRunnerProps> = ({
  draft,
  onChangeBlockIndex,
  onAnswerChange,
  onBackToHub,
  onFinalize,
}) => {
  const [validationError, setValidationError] = useState<string | null>(null);
  const currentIndex = Math.max(0, Math.min(ALL_QUIZZES.length - 1, draft.currentBlockIndex));
  const quiz: QuizDefinition = ALL_QUIZZES[currentIndex];
  const answers: QuizAnswers = draft.answersByQuiz[quiz.id] || {};
  const currentStage = getStageByQuizId(quiz.id) || ASSESSMENT_STAGES[0];
  const currentMacro = MACRO_AREA_CONFIG.find((m) => m.quizIds.includes(quiz.id));

  const stageQuizzes = useMemo(
    () =>
      currentStage.quizIds
        .map((id) => ({
          quiz: ALL_QUIZZES.find((q) => q.id === id)!,
          globalIdx: ALL_QUIZZES.findIndex((q) => q.id === id),
        }))
        .filter((item) => Boolean(item.quiz)),
    [currentStage]
  );

  const stagePos = stageQuizzes.findIndex((item) => item.quiz.id === quiz.id);
  const isFirstInStage = stagePos <= 0;
  const isLastInStage = stagePos === stageQuizzes.length - 1;

  const blockTotalItems = getQuizTotalItemsCount(quiz);
  const blockAnsweredCount = Object.keys(answers).length;

  const globalProgress = useMemo(() => {
    let total = 0;
    let done = 0;
    let completedBlocks = 0;
    ALL_QUIZZES.forEach((q) => {
      const qTot = getQuizTotalItemsCount(q);
      const ans = draft.answersByQuiz[q.id] || {};
      total += qTot;
      done += Math.min(Object.keys(ans).length, qTot);
      if (isQuizAnsweredComplete(q, ans)) completedBlocks++;
    });

    const stageSummaries = ASSESSMENT_STAGES.map((st) => ({
      stage: st,
      ...getStageStats(st, draft.answersByQuiz),
    }));
    const nextIncompleteStage = stageSummaries.find(
      (s) => s.stage.id !== currentStage.id && !s.isComplete
    );

    return {
      total,
      done,
      completedBlocks,
      allBlocksComplete: completedBlocks === ALL_QUIZZES.length,
      stageSummaries,
      nextIncompleteStage,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [draft.answersByQuiz, currentStage.id]);

  const setAnswer = (key: string, value: number | string) => {
    const next = { ...answers, [key]: value };
    onAnswerChange(quiz.id, next);
    if (validationError) setValidationError(null);
  };

  const getMissingKeys = (targetQuiz: QuizDefinition, targetAnswers: QuizAnswers): string[] => {
    const missing: string[] = [];
    if (targetQuiz.format === 'scenario' && targetQuiz.scenarios) {
      targetQuiz.scenarios.forEach((s) => {
        if (!targetAnswers[`s${s.id}`]) missing.push(`item-s${s.id}`);
      });
    } else if (targetQuiz.format === 'binary' && targetQuiz.binaryCategories) {
      targetQuiz.binaryCategories.forEach((cat) => {
        cat.behaviors.forEach((b) => {
          if (!targetAnswers[`q${b.id}`]) missing.push(`item-q${b.id}`);
        });
      });
    } else if (targetQuiz.questions) {
      targetQuiz.questions.forEach((q) => {
        if (targetAnswers[`q${q.id}`] === undefined) missing.push(`item-q${q.id}`);
      });
    }
    return missing;
  };

  const validateCurrentBlock = (): boolean => {
    const missing = getMissingKeys(quiz, answers);
    if (missing.length > 0) {
      setValidationError(
        `Por favor, responda a todos os itens deste bloco antes de avançar. Restam ${missing.length} item(ns).`
      );
      const firstEl = document.getElementById(missing[0]);
      if (firstEl) firstEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  };

  const handleNextInStage = () => {
    if (!validateCurrentBlock()) return;

    if (!isLastInStage) {
      const nextItem = stageQuizzes[stagePos + 1];
      setValidationError(null);
      onChangeBlockIndex(nextItem.globalIdx, currentStage.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Last block of current stage: check if any previous block in this stage is missing
    const incompleteInStage = stageQuizzes.find(
      (item) => getMissingKeys(item.quiz, draft.answersByQuiz[item.quiz.id] || {}).length > 0
    );
    if (incompleteInStage) {
      setValidationError(
        `O bloco "${incompleteInStage.quiz.shortTitle}" desta etapa ainda possui itens pendentes.`
      );
      onChangeBlockIndex(incompleteInStage.globalIdx, currentStage.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Stage is 100% complete! Open the progressive or complete COMET report
    onFinalize();
  };

  const handleGoToNextStage = () => {
    if (!validateCurrentBlock()) return;
    const target = globalProgress.nextIncompleteStage;
    if (!target) {
      onFinalize();
      return;
    }
    const targetIdx = Math.max(
      0,
      ALL_QUIZZES.findIndex((q) => q.id === target.firstIncompleteQuizId)
    );
    setValidationError(null);
    onChangeBlockIndex(targetIdx, target.stage.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchStage = (stageId: StageId) => {
    const summary = globalProgress.stageSummaries.find((s) => s.stage.id === stageId);
    if (!summary) return;
    const targetIdx = Math.max(
      0,
      ALL_QUIZZES.findIndex((q) => q.id === summary.firstIncompleteQuizId)
    );
    setValidationError(null);
    onChangeBlockIndex(targetIdx, stageId);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      {/* Top Bar Info & Pause */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Painel das 3 Etapas (Progresso salvo)
        </button>

        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          Global: {globalProgress.completedBlocks}/13 blocos · {globalProgress.done}/{globalProgress.total} itens ({globalProgress.pct}%)
        </div>
      </div>

      {/* Stage Switcher + Active Stage Block Navigator */}
      <nav
        aria-label="Navegação por etapas e blocos"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3"
      >
        {/* 3 Stage Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {globalProgress.stageSummaries.map((s) => {
            const isCurrentStage = s.stage.id === currentStage.id;
            return (
              <button
                key={s.stage.id}
                type="button"
                onClick={() => handleSwitchStage(s.stage.id)}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                  isCurrentStage
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-bold truncate">{s.stage.shortTitle}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {s.answeredItems}/{s.totalItems} itens
                  </div>
                </div>
                {s.isComplete ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: s.stage.color }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Blocks inside current stage */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 border-t border-slate-100 dark:border-slate-800">
          {stageQuizzes.map(({ quiz: q, globalIdx }, idx) => {
            const ans = draft.answersByQuiz[q.id] || {};
            const isDone = isQuizAnsweredComplete(q, ans);
            const isActive = globalIdx === currentIndex;

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setValidationError(null);
                  onChangeBlockIndex(globalIdx, currentStage.id);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white font-semibold'
                    : isDone
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span className="font-mono">
                  {idx + 1}. Cap.{q.chapter}
                </span>
                <span className="hidden md:inline">{q.shortTitle}</span>
                {isDone && <CheckCircle2 className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span>
            {currentStage.title} · Bloco {stagePos + 1} de {stageQuizzes.length} ({currentMacro?.label})
          </span>
          <span className="font-mono tabular-nums">
            {blockAnsweredCount} / {blockTotalItems} no bloco
          </span>
        </div>
      </nav>

      {/* Active Block Instructions */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
        <div className="space-y-1.5">
          <div className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-400">
            Etapa {currentStage.number} · Capítulo {quiz.chapter} · {currentMacro?.label}
          </div>
          <h1 className="font-extrabold tracking-tight text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {quiz.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="font-semibold text-slate-900 dark:text-white">Propósito:</strong> {quiz.purpose}
          </p>
        </div>

        {quiz.methodologyNote && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="font-semibold text-slate-900 dark:text-white">Base metodológica:</strong>{' '}
            {quiz.methodologyNote}
          </div>
        )}

        <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p className="font-semibold text-slate-900 dark:text-white">Instruções:</p>
          {quiz.instructions.map((inst, idx) => (
            <p key={idx}>{inst}</p>
          ))}
          {quiz.note && <p className="text-xs text-slate-500 dark:text-slate-400 italic pt-1">{quiz.note}</p>}
        </div>

        {quiz.scale && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Chave de Resposta (Escala):
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              {quiz.scale.map((opt) => (
                <span key={opt.value} className="font-mono tabular-nums">
                  <strong className="text-slate-900 dark:text-white">{opt.value}</strong> = {opt.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {quiz.referenceGuides && quiz.format === 'scenario' && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Estilos de Liderança SLII® de Referência:
            </div>
            <div className="grid gap-2 sm:grid-cols-2 text-xs text-slate-700 dark:text-slate-300">
              {quiz.referenceGuides.map((g) => (
                <div
                  key={g.title}
                  className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5"
                >
                  <div className="font-semibold text-slate-900 dark:text-white">{g.title}</div>
                  <div className="mt-0.5 text-slate-600 dark:text-slate-400">{g.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Questions of current block */}
      <div className="space-y-4">
        {quiz.format === 'likert' && quiz.questions && quiz.scale && (
          <div className="space-y-3">
            {quiz.questions.map((q) => {
              const key = `q${q.id}`;
              const selected = answers[key];
              const isAnswered = selected !== undefined;
              return (
                <fieldset
                  id={`item-${key}`}
                  key={q.id}
                  className={`rounded-xl border p-5 transition-colors ${
                    !isAnswered && validationError
                      ? 'border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <legend className="sr-only">Item {q.id}</legend>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                      <span className="font-mono text-indigo-700 dark:text-indigo-400 mr-2 tabular-nums">
                        {String(q.id).padStart(2, '0')}.
                      </span>
                      {q.text}
                    </p>
                    {isAnswered && (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" aria-hidden="true" />
                    )}
                  </div>

                  <div
                    className="grid gap-2"
                    style={{
                      gridTemplateColumns: `repeat(${quiz.scale!.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {quiz.scale!.map((opt) => {
                      const active = selected === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setAnswer(key, opt.value)}
                          aria-pressed={active}
                          className={`min-h-[44px] rounded-lg border px-2 py-2 text-center transition-colors cursor-pointer flex flex-col items-center justify-center ${
                            active
                              ? 'border-indigo-700 bg-indigo-700 text-white font-semibold'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          <span className="font-mono text-sm font-bold tabular-nums">{opt.value}</span>
                          <span className="hidden sm:block text-[11px] leading-tight mt-0.5 opacity-90 truncate max-w-full px-1">
                            {opt.shortLabel || opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        )}

        {quiz.format === 'scenario' && quiz.scenarios && (
          <div className="space-y-5">
            {quiz.scenarios.map((scenario) => {
              const key = `s${scenario.id}`;
              const selected = answers[key];
              return (
                <fieldset
                  id={`item-${key}`}
                  key={scenario.id}
                  className={`rounded-xl border p-6 space-y-4 ${
                    selected === undefined && validationError
                      ? 'border-rose-300 dark:border-rose-700 bg-rose-50/40 dark:bg-rose-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="text-xs font-mono font-semibold text-indigo-700 dark:text-indigo-400">
                      Situação {scenario.id} de {quiz.scenarios!.length}
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{scenario.title}</h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {scenario.description}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    {scenario.options.map((opt) => {
                      const active = selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setAnswer(key, opt.id)}
                          aria-pressed={active}
                          className={`w-full min-h-[48px] text-left rounded-lg border p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                            active
                              ? 'border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 text-slate-900 dark:text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span
                            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                              active
                                ? 'bg-indigo-700 text-white'
                                : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {opt.id}
                          </span>
                          <span className="text-sm leading-relaxed">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        )}

        {quiz.format === 'binary' && quiz.binaryCategories && (
          <div className="space-y-6">
            {quiz.binaryCategories.map((cat) => (
              <section
                key={cat.key}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-5 py-3.5 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">{cat.label}</h3>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {cat.behaviors.filter((b) => answers[`q${b.id}`] !== undefined).length} / {cat.behaviors.length}
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {cat.behaviors.map((b) => {
                    const key = `q${b.id}`;
                    const selected = answers[key];
                    return (
                      <div
                        id={`item-${key}`}
                        key={b.id}
                        className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          selected === undefined && validationError
                            ? 'bg-rose-50/40 dark:bg-rose-950/20'
                            : ''
                        }`}
                      >
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed flex-1">
                          <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                            {String(b.id).padStart(2, '0')}.
                          </span>
                          {b.text}
                        </p>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setAnswer(key, 'yes')}
                            aria-pressed={selected === 'yes'}
                            className={`min-h-[40px] min-w-[76px] rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              selected === 'yes'
                                ? 'border-emerald-700 bg-emerald-700 text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            Sim
                          </button>
                          <button
                            type="button"
                            onClick={() => setAnswer(key, 'no')}
                            aria-pressed={selected === 'no'}
                            className={`min-h-[40px] min-w-[76px] rounded-lg border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              selected === 'no'
                                ? 'border-rose-700 bg-rose-700 text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                            }`}
                          >
                            Não
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-800 dark:text-rose-200"
        >
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Stage & Block Navigation Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            disabled={isFirstInStage}
            onClick={() => {
              if (isFirstInStage) return;
              const prevItem = stageQuizzes[stagePos - 1];
              setValidationError(null);
              onChangeBlockIndex(prevItem.globalIdx, currentStage.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Bloco Anterior
          </button>

          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            title="Seu progresso fica salvo automaticamente"
          >
            <PauseCircle className="h-4 w-4" />
            Pausar
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          {isLastInStage && globalProgress.nextIncompleteStage && (
            <button
              type="button"
              onClick={handleGoToNextStage}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-600 dark:border-indigo-500 px-4 py-2.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 cursor-pointer whitespace-nowrap"
            >
              Seguir para Etapa {globalProgress.nextIncompleteStage.stage.number}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={handleNextInStage}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold text-white cursor-pointer whitespace-nowrap ${
              isLastInStage
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-slate-900 dark:bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500'
            }`}
          >
            {!isLastInStage ? (
              <>
                Salvar e Próximo Bloco
                <ArrowRight className="h-4 w-4" />
              </>
            ) : globalProgress.allBlocksComplete ? (
              <>
                <FileBarChart2 className="h-4 w-4" />
                Gerar Relatório COMET Completo
              </>
            ) : (
              <>
                <FileBarChart2 className="h-4 w-4" />
                Concluir Etapa {currentStage.number} e Ver Relatório
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
