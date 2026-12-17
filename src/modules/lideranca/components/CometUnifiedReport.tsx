import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FileStack,
  HeartHandshake,
  Lightbulb,
  LogOut,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  Printer,
  RotateCcw,
  Scale,
  Sun,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import { ALL_QUIZZES, getQuizById } from '../data/quizzes';
import {
  ChartType,
  MacroAreaKey,
  QuizDefinition,
  QuizReport,
  StageId,
  UnifiedLeadershipReport,
} from '../types/quiz';
import { getEffectiveLikertScore } from '../utils/scoring';
import { ASSESSMENT_STAGES, getStageByQuizId } from '../utils/unifiedReport';
import {
  BarComparisonChart,
  CometHeaderTrendChart,
  GaugeChart,
  KelleyMatrixChart,
  MacroOverviewRadar,
  QuadrantChart,
  RadarChart,
  SliiMatrixChart,
  StackedInclusiveChart,
} from './Charts';
import { CometWheel } from './CometLogo';

export type CometTabKey = 'resumo' | MacroAreaKey;

interface CometUnifiedReportProps {
  report: UnifiedLeadershipReport;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onRetake: () => void;
  onExit: () => void;
  onContinueStage?: (stageId: StageId, quizId?: string) => void;
}

const TABS: {
  key: CometTabKey;
  label: string;
  icon: React.FC<{ className?: string }>;
  quizIds?: string[];
}[] = [
  { key: 'resumo', label: 'Resumo Geral', icon: User },
  { key: 'conceito_habilidades', label: 'Conceito & Habilidades', icon: Lightbulb, quizIds: ['quiz_1', 'quiz_3'] },
  { key: 'estilo_situacao', label: 'Estilo & Situação', icon: Compass, quizIds: ['quiz_4', 'quiz_5', 'quiz_6'] },
  { key: 'relacoes_lmx', label: 'Relações & LMX', icon: Users, quizIds: ['quiz_7', 'quiz_13'] },
  { key: 'visao_autenticidade', label: 'Visão & Autenticidade', icon: Award, quizIds: ['quiz_8', 'quiz_9'] },
  { key: 'servico_adaptacao', label: 'Serviço & Adaptação', icon: HeartHandshake, quizIds: ['quiz_10', 'quiz_11'] },
  { key: 'inclusao_vieses', label: 'Inclusão & Vieses', icon: Scale, quizIds: ['quiz_12', 'quiz_14'] },
];

const CHART_LABELS: Record<ChartType, string> = {
  radar: 'Radar',
  bar: 'Barras',
  'horizontal-bar': 'Barras Horizontais',
  quadrant: 'Quadrante',
  gauge: 'Medidor LMX-7',
  'slii-matrix': 'Matriz SLII®',
  'kelley-matrix': 'Matriz Kelley',
  'stacked-bar': 'Sim vs. Não',
};

function getToneClasses(tone: string) {
  switch (tone) {
    case 'high':
      return 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
    case 'moderate-high':
      return 'border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200';
    case 'moderate':
      return 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200';
    case 'moderate-low':
      return 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/40 text-orange-900 dark:text-orange-200';
    case 'low':
      return 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
    default:
      return 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100';
  }
}

interface ChapterBlockDetailProps {
  quiz: QuizDefinition;
  quizReport: QuizReport;
  forceShowRaw?: boolean;
}

const ChapterBlockDetail: React.FC<ChapterBlockDetailProps> = ({
  quiz,
  quizReport,
  forceShowRaw = false,
}) => {
  const [activeChart, setActiveChart] = useState<ChartType>(quiz.charts[0] || 'bar');
  const [showRaw, setShowRaw] = useState(false);

  const reverseItemSet = new Set<number>();
  quiz.dimensions?.forEach((d) => d.reverseItems?.forEach((id) => reverseItemSet.add(id)));

  const renderChart = (chartType: ChartType) => {
    switch (chartType) {
      case 'radar':
        return <RadarChart dimensions={quizReport.dimensions} useYesCount={quiz.format === 'binary'} />;
      case 'bar':
        return <BarComparisonChart dimensions={quizReport.dimensions} />;
      case 'horizontal-bar':
        return <BarComparisonChart dimensions={quizReport.dimensions} horizontal />;
      case 'stacked-bar':
        return <StackedInclusiveChart dimensions={quizReport.dimensions} />;
      case 'gauge':
        return (
          <GaugeChart
            score={quizReport.totalScore || 0}
            min={quiz.totalMinScore || 7}
            max={quiz.totalMaxScore || 35}
            rangeLabel={quizReport.primaryClassification.subtitle}
          />
        );
      case 'quadrant': {
        const task = quizReport.dimensions.find((d) => d.key === 'task')?.score || 10;
        const rel = quizReport.dimensions.find((d) => d.key === 'relationship')?.score || 10;
        return <QuadrantChart taskScore={task} relationshipScore={rel} />;
      }
      case 'slii-matrix':
        return <SliiMatrixChart dimensions={quizReport.dimensions} />;
      case 'kelley-matrix': {
        const it = quizReport.dimensions.find((d) => d.key === 'independentThinking')?.score || 0;
        const ae = quizReport.dimensions.find((d) => d.key === 'activeEngagement')?.score || 0;
        return <KelleyMatrixChart independentThinking={it} activeEngagement={ae} />;
      }
      default:
        return null;
    }
  };

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs break-inside-avoid">
      {/* Chapter Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="font-mono text-xs font-semibold text-indigo-700 dark:text-indigo-400">
            Capítulo {quiz.chapter} · Instrumento {quiz.number}
          </div>
          <h3 className="font-extrabold tracking-tight text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {quiz.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{quiz.purpose}</p>
        </div>
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs font-semibold shrink-0 max-w-sm ${getToneClasses(
            quizReport.primaryClassification.tone
          )}`}
        >
          {quizReport.primaryClassification.title}
        </div>
      </div>

      {/* Classification summary + secondary metrics */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-2">
        {quizReport.primaryClassification.subtitle && (
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            {quizReport.primaryClassification.subtitle}
          </div>
        )}
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {quizReport.primaryClassification.summary}
        </p>
        {quizReport.secondaryMetrics && quizReport.secondaryMetrics.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2 pt-2">
            {quizReport.secondaryMetrics.map((m) => (
              <div
                key={m.label}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
              >
                <span className="text-slate-500 dark:text-slate-400">{m.label}: </span>
                <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{m.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Side by side: Quantitative Table + Primary Visual Chart */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3">Dimensão</th>
                <th className="py-2 px-2 text-right">Nota</th>
                <th className="py-2 pl-2 text-right">Faixa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {quizReport.dimensions.map((d) => (
                <tr key={d.key} className="align-top">
                  <td className="py-2.5 pr-3">
                    <div className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm">
                      {d.label}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                      {d.description}
                    </div>
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono text-xs font-bold text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                    {quiz.format === 'binary'
                      ? `${d.noCount} Não / ${d.yesCount} Sim`
                      : `${d.score}/${d.maxScore}`}
                  </td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${getToneClasses(
                        d.tone
                      )}`}
                    >
                      {d.rangeLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-4 space-y-3">
          {quiz.charts.length > 1 && (
            <div className="no-print flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Visualização</span>
              <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
                {quiz.charts.map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => setActiveChart(ct)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      activeChart === ct
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {CHART_LABELS[ct]}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>{renderChart(activeChart)}</div>
        </div>
      </div>

      {/* Priority Development Areas */}
      {quizReport.priorityDevelopmentAreas && quizReport.priorityDevelopmentAreas.length > 0 && (
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
          <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Áreas Prioritárias para Desenvolvimento:
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {quizReport.priorityDevelopmentAreas.map((area) => (
              <div
                key={area.label}
                className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-xs"
              >
                <div className="font-semibold text-amber-950 dark:text-amber-200">{area.label}</div>
                <div className="mt-0.5 text-amber-900 dark:text-amber-300 tabular-nums">{area.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SLII Scenarios */}
      {quizReport.scenarioEvaluations && quizReport.scenarioEvaluations.length > 0 && (
        <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
          <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Análise Detalhada por Cenário (SLII®):
          </h4>
          <div className="grid gap-3 md:grid-cols-2">
            {quizReport.scenarioEvaluations.map((ev) => (
              <div
                key={ev.id}
                className={`rounded-lg border p-3.5 space-y-1.5 text-xs ${
                  ev.isCorrect
                    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-rose-200 dark:border-rose-800 bg-rose-50/40 dark:bg-rose-950/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {ev.id}. {ev.title}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      ev.isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {ev.isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {ev.isCorrect ? 'Correta' : 'Divergente'}
                  </span>
                </div>
                <p className="text-slate-700 dark:text-slate-300">
                  <strong>Sua escolha:</strong> {ev.userOptionId} ({ev.userStyle}) · <strong>Prevista:</strong>{' '}
                  {ev.correctOptionId} ({ev.correctStyle})
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{ev.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interpretation Notes & Reference Guides */}
      <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-4">
        <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          Leitura Metodológica do Capítulo:
        </h4>
        {quizReport.interpretationNotes.map((note, idx) => (
          <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {note}
          </p>
        ))}

        {quiz.ranges && quiz.ranges.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-3 pt-1">
            {quiz.ranges.map((r) => (
              <div
                key={r.label}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 text-xs"
              >
                <div className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                  {r.min}–{r.max} · {r.label}
                </div>
                {r.description && (
                  <p className="mt-1 text-slate-600 dark:text-slate-400 leading-snug">{r.description}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {quiz.referenceGuides && quiz.referenceGuides.length > 0 && (
          <div className="grid gap-2.5 sm:grid-cols-2 pt-1">
            {quiz.referenceGuides.map((g) => (
              <div
                key={g.title}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 text-xs"
              >
                <div className="font-semibold text-slate-900 dark:text-white">{g.title}</div>
                <p className="mt-0.5 text-slate-600 dark:text-slate-400 leading-relaxed">{g.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible raw responses */}
      {quiz.format !== 'scenario' && (
        <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
          <button
            type="button"
            onClick={() => setShowRaw((v) => !v)}
            className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            {showRaw ? (
              <>
                Ocultar respostas individuais <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Auditar respostas individuais deste bloco <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>

          {(showRaw || forceShowRaw) && (
            <div className={`${showRaw ? 'block' : 'hidden print:block'} mt-3 overflow-x-auto`}>
              {quiz.format === 'likert' && quiz.questions && (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="py-1.5 pr-3">#</th>
                      <th className="py-1.5 pr-3">Item</th>
                      <th className="py-1.5 px-2 text-right">Marcado</th>
                      {reverseItemSet.size > 0 && <th className="py-1.5 pl-2 text-right">Apurado</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {quiz.questions.map((q) => {
                      const raw = Number(quizReport.answers[`q${q.id}`] ?? 0);
                      const isRev = reverseItemSet.has(q.id);
                      const maxScale = quiz.scale?.[quiz.scale.length - 1]?.value || 5;
                      const effective = getEffectiveLikertScore(
                        q.id,
                        raw,
                        isRev ? [q.id] : undefined,
                        maxScale
                      );
                      return (
                        <tr key={q.id}>
                          <td className="py-1.5 pr-3 font-mono text-slate-500 tabular-nums">
                            {q.id}
                            {isRev ? '*' : ''}
                          </td>
                          <td className="py-1.5 pr-3 text-slate-700 dark:text-slate-300">{q.text}</td>
                          <td className="py-1.5 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {raw}
                          </td>
                          {reverseItemSet.size > 0 && (
                            <td className="py-1.5 pl-2 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                              {effective}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {quiz.format === 'binary' && quiz.binaryCategories && (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="py-1.5 pr-3">#</th>
                      <th className="py-1.5 pr-3">Contexto</th>
                      <th className="py-1.5 pr-3">Comportamento</th>
                      <th className="py-1.5 pl-2 text-right">Resposta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {quiz.binaryCategories.flatMap((cat) =>
                      cat.behaviors.map((b) => (
                        <tr key={b.id}>
                          <td className="py-1.5 pr-3 font-mono text-slate-500 tabular-nums">{b.id}</td>
                          <td className="py-1.5 pr-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {cat.label}
                          </td>
                          <td className="py-1.5 pr-3 text-slate-700 dark:text-slate-300">{b.text}</td>
                          <td className="py-1.5 pl-2 text-right font-semibold">
                            {quizReport.answers[`q${b.id}`] === 'yes' ? 'Sim' : 'Não'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export const CometUnifiedReport: React.FC<CometUnifiedReportProps> = ({
  report,
  theme,
  onToggleTheme,
  onRetake,
  onExit,
  onContinueStage,
}) => {
  const [activeTab, setActiveTab] = useState<CometTabKey>('resumo');
  const [fullReportMode, setFullReportMode] = useState(false);
  const [confirmRetake, setConfirmRetake] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const completedQuizIds = report.completedQuizIds ?? Object.keys(report.quizReports);
  const completedStages =
    report.completedStages ??
    ASSESSMENT_STAGES.filter((s) => s.quizIds.every((id) => completedQuizIds.includes(id))).map(
      (s) => s.id
    );
  const isReportComplete = report.isComplete ?? completedQuizIds.length === ALL_QUIZZES.length;
  const pendingStages = ASSESSMENT_STAGES.filter((s) => !completedStages.includes(s.id));

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Ignore fullscreen permission errors inside iframe sandboxes
    }
  };

  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(report.completedAt));

  const renderResumoTab = () => (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        {/* Macro-Area Radar */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-xs">
          <div className="space-y-1">
            <h3 className="font-extrabold tracking-tight text-lg font-bold text-slate-900 dark:text-white">
              Mapa Geral das 6 Áreas de Liderança
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Índices percentuais normalizados a partir das escalas oficiais dos 13 capítulos.
            </p>
          </div>
          <div className="py-4">
            <MacroOverviewRadar macroAreas={report.macroAreas} />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
            Cada vértice consolida a média percentual dos instrumentos pertencentes à área temática.
          </div>
        </div>

        {/* 6 Macro-area detailed cards */}
        <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
          {report.macroAreas.map((area) => {
            const isPendingArea = area.status === 'pending';
            const firstPendingQuizId = area.quizIds.find((qId) => !report.quizReports[qId]);
            const pendingStage = firstPendingQuizId ? getStageByQuizId(firstPendingQuizId) : undefined;

            return (
              <div
                key={area.key}
                className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-3 shadow-xs ${
                  isPendingArea
                    ? 'border-dashed border-slate-300 dark:border-slate-700 opacity-90'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] font-bold text-white"
                      style={{ backgroundColor: area.color, opacity: isPendingArea ? 0.45 : 1 }}
                    >
                      {area.code}
                    </span>
                    {isPendingArea ? (
                      <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                        Pendente
                      </span>
                    ) : (
                      <span className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                        {area.percentage}%
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{area.label}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {area.description}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${isPendingArea ? 0 : area.percentage}%`,
                        backgroundColor: area.color,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] gap-2">
                    <span className="font-medium text-slate-600 dark:text-slate-400">{area.levelLabel}</span>
                    {isPendingArea && pendingStage && onContinueStage ? (
                      <button
                        type="button"
                        onClick={() => onContinueStage(pendingStage.id, firstPendingQuizId)}
                        className="no-print font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                      >
                        Responder Etapa {pendingStage.number} →
                      </button>
                    ) : (
                      !fullReportMode && (
                        <button
                          type="button"
                          onClick={() => setActiveTab(area.key)}
                          className="no-print font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          Abrir área →
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Panoramic 13-Chapter Matrix */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="space-y-1">
          <h3 className="font-extrabold tracking-tight text-xl font-bold text-slate-900 dark:text-white">
            Painel Panorâmico dos 13 Instrumentos (3 Etapas · Northouse)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Síntese objetiva das classificações obtidas nos blocos concluídos e status das etapas pendentes.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3">Etapa</th>
                <th className="py-2.5 pr-3">Cap.</th>
                <th className="py-2.5 pr-4">Instrumento</th>
                <th className="py-2.5 px-3">Classificação / Status</th>
                <th className="py-2.5 pl-3 text-right no-print">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ALL_QUIZZES.map((quiz) => {
                const rep = report.quizReports[quiz.id];
                const tabMatch = TABS.find((t) => t.quizIds?.includes(quiz.id));
                const stage = getStageByQuizId(quiz.id);

                return (
                  <tr key={quiz.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 pr-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      Etapa {stage?.number}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      Cap. {quiz.chapter}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-slate-100">
                      {quiz.shortTitle}
                    </td>
                    <td className="py-3 px-3 text-xs">
                      {rep ? (
                        <span className="text-slate-700 dark:text-slate-300">
                          {rep.primaryClassification.title}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
                          <Clock className="h-3.5 w-3.5" />
                          Aguardando preenchimento
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap no-print">
                      {rep && tabMatch ? (
                        <button
                          type="button"
                          onClick={() => {
                            setFullReportMode(false);
                            setActiveTab(tabMatch.key);
                            window.scrollTo({ top: 360, behavior: 'smooth' });
                          }}
                          className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          {tabMatch.label}
                        </button>
                      ) : stage && onContinueStage ? (
                        <button
                          type="button"
                          onClick={() => onContinueStage(stage.id, quiz.id)}
                          className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                        >
                          Responder →
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );

  const renderThematicTab = (tabKey: MacroAreaKey) => {
    const tab = TABS.find((t) => t.key === tabKey);
    if (!tab?.quizIds) return null;
    const macro = report.macroAreas.find((m) => m.key === tabKey);
    const isPendingMacro = macro?.status === 'pending';

    return (
      <div className="space-y-6">
        {macro && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-bold text-white shrink-0"
                style={{ backgroundColor: macro.color, opacity: isPendingMacro ? 0.45 : 1 }}
              >
                {macro.code}
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{macro.label}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">{macro.description}</p>
              </div>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {isPendingMacro ? '—' : `${macro.percentage}%`}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{macro.levelLabel}</div>
            </div>
          </div>
        )}

        {tab.quizIds.map((qId) => {
          const quiz = getQuizById(qId);
          if (!quiz) return null;
          const quizRep = report.quizReports[qId];
          if (quizRep) {
            return <ChapterBlockDetail key={qId} quiz={quiz} quizReport={quizRep} />;
          }

          const stage = getStageByQuizId(qId);
          return (
            <div
              key={qId}
              className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="text-xs font-mono text-slate-400 dark:text-slate-500">
                  Capítulo {quiz.chapter} · Pendente na Etapa {stage?.number}
                </div>
                <h4 className="font-extrabold tracking-tight text-lg font-bold text-slate-900 dark:text-white">
                  {quiz.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">{quiz.purpose}</p>
              </div>
              {stage && onContinueStage && (
                <button
                  type="button"
                  onClick={() => onContinueStage(stage.id, qId)}
                  className="no-print inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Responder na Etapa {stage.number}
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] dark:bg-slate-950 transition-colors">
      {/* Dark COMET Top Header Bar (matches attached reference screenshot) */}
      <header className="no-print sticky top-0 z-30 bg-[#0B1221] text-white border-b border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Left: COMET Lockup + Assessment Title */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center gap-2.5 shrink-0">
              <CometWheel size={32} />
              <div className="leading-none">
                <div className="text-[9px] font-semibold tracking-wider text-slate-400">ASSESSMENT</div>
                <div className="text-sm font-extrabold tracking-tight text-white">COMET</div>
              </div>
            </div>

            <div className="hidden sm:block h-7 w-px bg-slate-700" />

            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate">
                Avaliação Integral de Liderança
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                Relatório Psicométrico Individual · Metodologia Northouse
              </div>
            </div>
          </div>

          {/* Center: Relatório Completo & Imprimir / PDF */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFullReportMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                fullReportMode
                  ? 'border-indigo-400 bg-indigo-600/30 text-white'
                  : 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-800'
              }`}
            >
              <FileStack className="h-3.5 w-3.5" />
              {fullReportMode ? 'Modo por Abas' : 'Relatório Completo'}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              Imprimir / PDF
            </button>
          </div>

          {/* Right: Refazer (Orange), Theme, Fullscreen, Sair */}
          <div className="flex items-center gap-2">
            {!confirmRetake ? (
              <button
                type="button"
                onClick={() => setConfirmRetake(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Refazer
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 border border-orange-500 px-2 py-1">
                <span className="text-[11px] text-slate-200 px-1">Refazer os 13 blocos?</span>
                <button
                  type="button"
                  onClick={onRetake}
                  className="rounded bg-orange-500 hover:bg-orange-600 px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRetake(false)}
                  className="rounded bg-slate-700 hover:bg-slate-600 px-2 py-1 text-[11px] text-slate-200 cursor-pointer"
                >
                  Não
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              title={theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
              className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Alternar tela cheia"
              title="Tela cheia"
              className="hidden sm:inline-flex rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {report.isDemo && (
          <div className="no-print rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-indigo-950 dark:text-indigo-200">
              <strong>Modo Demonstração:</strong> este relatório foi preenchido com respostas simuladas
              nos 13 blocos para você explorar todas as 6 abas e gráficos do layout COMET.
            </div>
            <button
              type="button"
              onClick={() => (onContinueStage ? onContinueStage('etapa_1') : onRetake())}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              Iniciar meu teste real (Etapa 1)
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Progressive Banner when not all 3 stages are completed yet */}
        {!isReportComplete && pendingStages.length > 0 && (
          <div className="no-print rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-200">
              <strong>Diagnóstico Progressivo ({completedQuizIds.length}/13 blocos concluídos):</strong>{' '}
              as áreas já respondidas estão exibidas abaixo. Complete as etapas restantes quando desejar para fechar 100% do perfil.
            </div>
            {onContinueStage && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {pendingStages.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onContinueStage(st.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    Responder Etapa {st.number}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main COMET Summary Card (matches attached print) */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="p-6 sm:p-8 space-y-6">
            {/* Upper 2-column split */}
            <div className="grid gap-8 lg:grid-cols-12 items-center">
              {/* Left Identity & Macro Chips */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-3">
                  <CometWheel size={36} />
                  <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                    COMET
                  </span>
                  <span className="h-5 w-px bg-slate-300 dark:bg-slate-700" />
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Liderança Northouse
                  </span>
                </div>

                <div>
                  <h1 className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {report.respondentName || 'Avaliação Individual de Liderança'}
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {report.respondentRole ? `${report.respondentRole} · ` : ''}
                    Emitido em {formattedDate}
                  </p>
                </div>

                {/* Archetype summary badge */}
                <div className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2">
                  <span className="inline-flex items-center justify-center rounded-md bg-indigo-700 px-2 py-0.5 font-mono text-xs font-bold text-white">
                    {report.profileBadge.code}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {report.profileBadge.title}
                  </span>
                </div>

                {/* 6 clickable macro-area percentage buttons */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {report.macroAreas.map((m) => {
                    const isPending = m.status === 'pending';
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => {
                          setFullReportMode(false);
                          setActiveTab(m.key);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition-transform hover:-translate-y-0.5 cursor-pointer tabular-nums ${
                          isPending
                            ? 'border border-dashed border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                            : 'text-white'
                        }`}
                        style={!isPending ? { backgroundColor: m.color } : undefined}
                        title={`Ir para ${m.label}`}
                      >
                        <span>{m.code}:</span>
                        <span>{isPending ? 'Pendente' : `${m.percentage}%`}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: "É CARACTERIZADO POR:" + Colored Columns & Trend Line */}
              <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-5">
                <div className="text-[11px] font-bold tracking-wider text-slate-600 dark:text-slate-300 uppercase mb-3">
                  É caracterizado por:
                </div>

                <div className="grid gap-5 md:grid-cols-12 items-center">
                  {/* Alto nível de / Baixo nível de */}
                  <div className="md:col-span-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white mb-1.5">Alto nível de:</div>
                      {report.highLevelDimensions.length > 0 ? (
                        <ul className="space-y-1.5">
                          {report.highLevelDimensions.slice(0, 5).map((item) => (
                            <li
                              key={`${item.quizId}-${item.label}`}
                              className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                            >
                              <span className="truncate">— {item.label}</span>
                              <span className="inline-flex items-center gap-1.5 shrink-0 font-mono tabular-nums font-semibold">
                                <span>{item.percentage}%</span>
                                <span
                                  className="inline-flex h-4 min-w-[24px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                                  style={{ backgroundColor: item.color }}
                                >
                                  {item.code}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-slate-400 dark:text-slate-500">— Nenhum em faixa alta</div>
                      )}
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5">
                      <div className="font-bold text-slate-900 dark:text-white mb-1.5">Baixo nível de:</div>
                      {report.lowLevelDimensions.length > 0 ? (
                        <ul className="space-y-1.5">
                          {report.lowLevelDimensions.slice(0, 4).map((item) => (
                            <li
                              key={`${item.quizId}-${item.label}`}
                              className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                            >
                              <span className="truncate">— {item.label}</span>
                              <span className="inline-flex items-center gap-1.5 shrink-0 font-mono tabular-nums font-semibold">
                                <span>{item.percentage}%</span>
                                <span
                                  className="inline-flex h-4 min-w-[24px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                                  style={{ backgroundColor: item.color }}
                                >
                                  {item.code}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-slate-400 dark:text-slate-500">— Nenhum em faixa baixa</div>
                      )}
                    </div>
                  </div>

                  {/* Columns + Trend Polyline Chart */}
                  <div className="md:col-span-6">
                    <CometHeaderTrendChart macroAreas={report.macroAreas} />
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Narrative Synthesis Banner */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-2.5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div className="text-xs font-bold tracking-wide text-indigo-700 dark:text-indigo-400">
                  {report.narrative.headline}
                </div>
                <div className="text-xs italic text-slate-500 dark:text-slate-400">
                  {report.narrative.quote}
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {report.narrative.summary}
              </p>
            </div>
          </div>

          {/* Bottom Tab Navigation Bar (matches COMET screenshot) */}
          <nav
            aria-label="Áreas do relatório"
            className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 sm:px-6 overflow-x-auto"
          >
            <div className="flex items-center justify-between gap-1 min-w-max">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = !fullReportMode && activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => {
                      setFullReportMode(false);
                      setActiveTab(tab.key);
                    }}
                    className={`inline-flex items-center gap-2 border-b-2 px-3.5 py-3.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400'
                        : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </section>

        {/* Active Tab View OR Full Report Stacked Sections */}
        {!fullReportMode ? (
          <div className="space-y-6">
            {activeTab === 'resumo' ? renderResumoTab() : renderThematicTab(activeTab)}
          </div>
        ) : (
          <div className="space-y-10">
            <section className="space-y-4">
              <h2 className="font-extrabold tracking-tight text-2xl font-bold text-slate-900 dark:text-white">
                01. Resumo Geral Integrado
              </h2>
              {renderResumoTab()}
            </section>

            {TABS.filter((t) => t.key !== 'resumo').map((tab, i) => (
              <section key={tab.key} className="space-y-4">
                <h2 className="font-extrabold tracking-tight text-2xl font-bold text-slate-900 dark:text-white">
                  0{i + 2}. {tab.label}
                </h2>
                {renderThematicTab(tab.key as MacroAreaKey)}
              </section>
            ))}
          </div>
        )}

        {/* Print automatically outputs full report sections even if user was on a single tab */}
        {!fullReportMode && (
          <div className="hidden print:block space-y-8 pt-6">
            {TABS.filter((t) => t.key !== 'resumo' && t.key !== activeTab).map((tab) => (
              <section key={tab.key} className="space-y-4">
                <h2 className="font-extrabold tracking-tight text-xl font-bold text-slate-900">{tab.label}</h2>
                {renderThematicTab(tab.key as MacroAreaKey)}
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
