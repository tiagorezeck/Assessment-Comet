import React, { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileBarChart2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ALL_QUIZZES } from '../data/quizzes';
import { QuizDefinition, StageId, UnifiedDraft } from '../types/quiz';
import {
  ASSESSMENT_STAGES,
  MACRO_AREA_CONFIG,
  getQuizTotalItemsCount,
  getStageStats,
  isQuizAnsweredComplete,
} from '../utils/unifiedReport';
import { CometWheel } from './CometLogo';

interface UnifiedAssessmentHubProps {
  draft: UnifiedDraft;
  onUpdateRespondent: (name: string, role: string) => void;
  onStartOrContinueStage: (stageId: StageId, blockIndex?: number) => void;
  onGenerateReportFromDraft: () => void;
  onOpenDemoReport?: () => void;
  onResetDraft: () => void;
  onOpenIndividualCatalog?: () => void;
}

export function getQuizTotalItems(quiz: QuizDefinition): number {
  return getQuizTotalItemsCount(quiz);
}

export const UnifiedAssessmentHub: React.FC<UnifiedAssessmentHubProps> = ({
  draft,
  onUpdateRespondent,
  onStartOrContinueStage,
  onGenerateReportFromDraft,
  onOpenDemoReport,
  onResetDraft,
  onOpenIndividualCatalog,
}) => {
  const stats = useMemo(() => {
    let totalItems = 0;
    let answeredItems = 0;
    let completedBlocks = 0;

    ALL_QUIZZES.forEach((q) => {
      const qTotal = getQuizTotalItemsCount(q);
      const ans = draft.answersByQuiz[q.id] || {};
      totalItems += qTotal;
      answeredItems += Math.min(Object.keys(ans).length, qTotal);
      if (isQuizAnsweredComplete(q, ans)) {
        completedBlocks++;
      }
    });

    const stageDetails = ASSESSMENT_STAGES.map((stage) => ({
      stage,
      ...getStageStats(stage, draft.answersByQuiz),
    }));

    const completedStagesCount = stageDetails.filter((s) => s.isComplete).length;
    const nextStage =
      stageDetails.find((s) => !s.isComplete)?.stage || ASSESSMENT_STAGES[0];
    const nextStageStats = stageDetails.find((s) => s.stage.id === nextStage.id)!;
    const nextBlockIdx = Math.max(
      0,
      ALL_QUIZZES.findIndex((q) => q.id === nextStageStats.firstIncompleteQuizId)
    );

    return {
      totalItems,
      answeredItems,
      completedBlocks,
      completedStagesCount,
      stageDetails,
      nextStage,
      nextBlockIdx,
      allDone: completedBlocks === ALL_QUIZZES.length,
      hasAtLeastOneBlock: completedBlocks > 0,
      progressPct: totalItems > 0 ? Math.round((answeredItems / totalItems) * 100) : 0,
    };
  }, [draft.answersByQuiz]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10 space-y-8">
      {/* Hero Split */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3">
              <CometWheel size={40} />
              <div>
                <div className="text-xs font-semibold tracking-wide text-indigo-700 dark:text-indigo-400">
                  ASSESSMENT COMET · JORNADA EM 3 ETAPAS
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Metodologia Peter G. Northouse · 241 itens divididos em 3 sessões independentes
                </div>
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Competência em Liderança (3 Etapas)
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Para não cansar, os 13 instrumentos da obra <em>Liderança: Teoria e Prática</em> foram
              organizados em <strong>3 etapas independentes</strong> (~9 a 10 min cada). Você pode
              responder em dias ou horários diferentes — tudo é salvo automaticamente — e acompanhar o
              relatório COMET progressivamente desde a primeira etapa concluída.
            </p>

            {/* Respondent identification */}
            <div className="grid gap-4 sm:grid-cols-2 pt-1">
              <div>
                <label
                  htmlFor="hub-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Nome completo para o relatório (opcional)
                </label>
                <input
                  id="hub-name"
                  type="text"
                  value={draft.respondentName}
                  onChange={(e) => onUpdateRespondent(e.target.value, draft.respondentRole)}
                  placeholder="Ex.: Carlos Eduardo Silva"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="hub-role"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Cargo, empresa ou turma (opcional)
                </label>
                <input
                  id="hub-role"
                  type="text"
                  value={draft.respondentRole}
                  onChange={(e) => onUpdateRespondent(draft.respondentName, e.target.value)}
                  placeholder="Ex.: Gerência de Operações"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onStartOrContinueStage(stats.nextStage.id, stats.nextBlockIdx)}
                className="inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="h-4 w-4 fill-current" />
                {stats.answeredItems === 0
                  ? 'Iniciar Etapa 1 (86 itens)'
                  : stats.allDone
                  ? 'Revisar Etapas'
                  : `Continuar Etapa ${stats.nextStage.number}`}
              </button>

              {stats.hasAtLeastOneBlock && (
                <button
                  type="button"
                  onClick={onGenerateReportFromDraft}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileBarChart2 className="h-4 w-4" />
                  {stats.allDone
                    ? 'Abrir Relatório COMET Completo'
                    : `Ver Relatório COMET (${stats.completedBlocks}/13 blocos)`}
                </button>
              )}

              {onOpenDemoReport && (
                <button
                  type="button"
                  onClick={onOpenDemoReport}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 px-4 py-3 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Ver Relatório Demo
                </button>
              )}

              {onOpenIndividualCatalog && (
                <button
                  type="button"
                  onClick={onOpenIndividualCatalog}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Avulsos
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Global Progress & 6 COMET Areas */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-sans">
                Progresso Geral da Jornada
              </h2>
              {stats.answeredItems > 0 && (
                <button
                  type="button"
                  onClick={onResetDraft}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Zerar rascunho
                </button>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline justify-between text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                <span>
                  {stats.completedStagesCount} de 3 etapas ({stats.completedBlocks}/13 blocos)
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {stats.answeredItems} / {stats.totalItems} itens ({stats.progressPct}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{ width: `${stats.progressPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-200 dark:border-slate-700 pt-4">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                As 6 Abas Temáticas no Relatório COMET:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {MACRO_AREA_CONFIG.map((area) => (
                  <div key={area.key} className="flex items-start gap-2.5 text-xs">
                    <span
                      className="mt-1 inline-block h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: area.color }}
                    />
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {area.label}:
                      </span>{' '}
                      <span className="text-slate-600 dark:text-slate-400">{area.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Stages Selection Section */}
      <section className="space-y-4">
        <div>
          <h2 className="font-extrabold tracking-tight text-2xl font-bold text-slate-900 dark:text-white">
            Escolha por Qual Etapa Começar ou Continuar
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Responda uma etapa por vez, em qualquer ordem. Ao concluir uma etapa, você já pode abrir o
            relatório COMET com as áreas correspondentes ou pausar e continuar outro dia.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {stats.stageDetails.map(
            ({
              stage,
              totalItems,
              answeredItems,
              completedBlocks,
              totalBlocks,
              isComplete,
              progressPct,
              firstIncompleteQuizId,
            }) => {
              const targetIdx = Math.max(
                0,
                ALL_QUIZZES.findIndex((q) => q.id === firstIncompleteQuizId)
              );

              return (
                <article
                  key={stage.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5 shadow-xs"
                >
                  <div className="space-y-4">
                    {/* Top row */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
                        style={{ backgroundColor: stage.color }}
                      >
                        ETAPA {stage.number}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        <Clock className="h-3.5 w-3.5" />~{stage.estimatedMinutes} min · {totalItems}{' '}
                        itens
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-extrabold tracking-tight text-xl font-bold text-slate-900 dark:text-white leading-snug">
                        {stage.title.replace(/^Etapa \d+ — /, '')}
                      </h3>
                      <p className="text-xs font-medium text-indigo-700 dark:text-indigo-400">
                        {stage.subtitle}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-0.5">
                        {stage.description}
                      </p>
                    </div>

                    {/* Stage Progress */}
                    <div className="space-y-1.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {isComplete ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Etapa concluída
                            </span>
                          ) : answeredItems > 0 ? (
                            'Em andamento'
                          ) : (
                            'Não iniciada'
                          )}
                        </span>
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          {completedBlocks}/{totalBlocks} blocos · {progressPct}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${progressPct}%`, backgroundColor: stage.color }}
                        />
                      </div>
                    </div>

                    {/* Chapters inside this Stage */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        Blocos desta etapa:
                      </div>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-100 dark:border-slate-800">
                        {stage.quizIds.map((qId) => {
                          const qIdx = ALL_QUIZZES.findIndex((q) => q.id === qId);
                          const quiz = ALL_QUIZZES[qIdx];
                          if (!quiz) return null;
                          const qTotal = getQuizTotalItemsCount(quiz);
                          const ans = draft.answersByQuiz[qId] || {};
                          const qAns = Object.keys(ans).length;
                          const qDone = isQuizAnsweredComplete(quiz, ans);

                          return (
                            <button
                              key={qId}
                              type="button"
                              onClick={() => onStartOrContinueStage(stage.id, qIdx)}
                              className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer first:rounded-t-xl last:rounded-b-xl"
                            >
                              <span className="truncate text-slate-700 dark:text-slate-200 font-medium">
                                <span className="font-mono text-slate-400 mr-1.5">
                                  Cap.{quiz.chapter}
                                </span>
                                {quiz.shortTitle}
                              </span>
                              <span className="shrink-0 font-mono text-[11px] tabular-nums">
                                {qDone ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 inline" />
                                ) : qAns > 0 ? (
                                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                                    {qAns}/{qTotal}
                                  </span>
                                ) : (
                                  <span className="text-slate-400">{qTotal}</span>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Stage CTA */}
                  <button
                    type="button"
                    onClick={() => onStartOrContinueStage(stage.id, targetIdx)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                      isComplete
                        ? 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                        : 'bg-slate-900 dark:bg-indigo-600 text-white hover:bg-indigo-700 dark:hover:bg-indigo-500'
                    }`}
                  >
                    {isComplete
                      ? `Revisar Etapa ${stage.number}`
                      : answeredItems > 0
                      ? `Continuar Etapa ${stage.number}`
                      : `Iniciar Etapa ${stage.number}`}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </article>
              );
            }
          )}
        </div>
      </section>
    </div>
  );
};
