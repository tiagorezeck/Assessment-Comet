import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  HeartHandshake,
  Info,
  Lightbulb,
  Play,
  Scale,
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
  StandardReportSection,
  StandardReportShell,
} from '../../../components/report-standard/StandardReportShell';
import { StandardReportExecutiveHero } from '../../../components/report-standard/StandardReportExecutiveHero';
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
import {
  computeLeadershipPillars,
  LeadershipPillarsOverviewCard,
  LeadershipPillarsRadar,
  PillarKey,
} from './LeadershipPillarsRadar';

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
  fullTitle: string;
  subtitle: string;
  accentColor: string;
  icon: React.FC<{ className?: string }>;
  quizIds?: string[];
}[] = [
  {
    key: 'resumo',
    label: 'Geral',
    fullTitle: 'Resumo Geral',
    subtitle: 'Síntese executiva, mapa das 6 características do líder e visão panorâmica dos 13 instrumentos.',
    accentColor: '#4F46E5',
    icon: User,
  },
  {
    key: 'conceito_habilidades',
    label: 'Conceitos & Habilidades',
    fullTitle: 'Conceitos & Habilidades',
    subtitle: 'Como você entende a liderança e equilibra competências técnicas, humanas e conceituais.',
    accentColor: '#EF4444',
    icon: Lightbulb,
    quizIds: ['quiz_1', 'quiz_3'],
  },
  {
    key: 'estilo_situacao',
    label: 'Estilo & Situações',
    fullTitle: 'Estilo & Situações',
    subtitle: 'Equilíbrio entre tarefa e relacionamento, adaptação situacional (SLII®) e caminho-meta.',
    accentColor: '#F59E0B',
    icon: Compass,
    quizIds: ['quiz_4', 'quiz_5', 'quiz_6'],
  },
  {
    key: 'relacoes_lmx',
    label: 'Relações',
    fullTitle: 'Relações & Qualidade dos Vínculos (LMX)',
    subtitle: 'Profundidade de confiança com liderados e dinâmica de protagonismo no seguimento.',
    accentColor: '#10B981',
    icon: Users,
    quizIds: ['quiz_7', 'quiz_13'],
  },
  {
    key: 'visao_autenticidade',
    label: 'Visão & Autenticidade',
    fullTitle: 'Visão & Autenticidade',
    subtitle: 'Capacidade de inspirar propósito, coerência ética e transparência relacional.',
    accentColor: '#2563EB',
    icon: Award,
    quizIds: ['quiz_8', 'quiz_9'],
  },
  {
    key: 'servico_adaptacao',
    label: 'Adaptação & Serviço',
    fullTitle: 'Adaptação & Serviço',
    subtitle: 'Liderança servidora, empoderamento e manejo de desafios complexos ou adaptativos.',
    accentColor: '#8B5CF6',
    icon: HeartHandshake,
    quizIds: ['quiz_10', 'quiz_11'],
  },
  {
    key: 'inclusao_vieses',
    label: 'Vieses',
    fullTitle: 'Inclusão & Vieses',
    subtitle: 'Práticas inclusivas no cotidiano e consciência sobre associações automáticas de perfil.',
    accentColor: '#0D9488',
    icon: Scale,
    quizIds: ['quiz_12', 'quiz_14'],
  },
];

const MACRO_GLOSSARY: Record<
  string,
  { shortMeaning: string; everydayExample: string }
> = {
  CH: {
    shortMeaning: 'Base e habilidades (técnica, humana e estratégica)',
    everydayExample: 'Como você enxerga e resolve problemas no dia a dia.',
  },
  ES: {
    shortMeaning: 'Estilo prático e jogo de cintura por situação',
    everydayExample: 'Quando você direciona mais ou dá mais autonomia ao time.',
  },
  RL: {
    shortMeaning: 'Qualidade da confiança e parceria com a equipe',
    everydayExample: 'O nível de troca real, lealdade e iniciativa mútua.',
  },
  VA: {
    shortMeaning: 'Visão de futuro e coerência com seus valores',
    everydayExample: 'O quanto você inspira propósito e age com transparência.',
  },
  SA: {
    shortMeaning: 'Apoio ao crescimento e liderança sob mudança',
    everydayExample: 'Como você empodera pessoas e conduz cenários incertos.',
  },
  IV: {
    shortMeaning: 'Escuta inclusiva e cuidado contra vieses',
    everydayExample: 'Se todos têm voz justa nas decisões e reconhecimentos.',
  },
};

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
  onRetake,
  onExit,
  onContinueStage,
}) => {
  const [activeTab, setActiveTab] = useState<CometTabKey>('resumo');
  const [showTechSummary, setShowTechSummary] = useState(false);
  const [hoveredPillarKey, setHoveredPillarKey] = useState<PillarKey | null>(null);

  const completedQuizIds = report.completedQuizIds ?? Object.keys(report.quizReports);
  const completedStages =
    report.completedStages ??
    ASSESSMENT_STAGES.filter((s) => s.quizIds.every((id) => completedQuizIds.includes(id))).map(
      (s) => s.id
    );
  const isReportComplete = report.isComplete ?? completedQuizIds.length === ALL_QUIZZES.length;
  const pendingStages = ASSESSMENT_STAGES.filter((s) => !completedStages.includes(s.id));

  const pillarsSummary = useMemo(() => computeLeadershipPillars(report), [report]);

  const completedMacros = useMemo(
    () =>
      [...report.macroAreas]
        .filter((m) => m.status !== 'pending')
        .sort((a, b) => b.percentage - a.percentage),
    [report.macroAreas]
  );

  const topMacro = completedMacros[0] || null;
  const secondMacro = completedMacros[1] || null;
  const lowestMacro = completedMacros.length >= 2 ? completedMacros[completedMacros.length - 1] : null;

  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(new Date(report.completedAt));

  const plainProfileExplanation = useMemo(() => {
    if (!topMacro) {
      return 'Assim que você concluir o primeiro bloco de respostas, este resumo traduzirá seu estilo de liderança em linguagem simples e prática.';
    }
    const pairText = secondMacro
      ? `combinando principalmente ${topMacro.label} (${topMacro.code}: ${topMacro.percentage}%) e ${secondMacro.label} (${secondMacro.code}: ${secondMacro.percentage}%)`
      : `com destaque para ${topMacro.label} (${topMacro.code}: ${topMacro.percentage}%)`;
    const blindText = pillarsSummary.blindSpot
      ? ` No dia a dia, o eixo que mais merece atenção agora é ${pillarsSummary.blindSpot.label} (${pillarsSummary.blindSpot.percentage}%).`
      : '';
    return `O código ${report.profileBadge.code} resume suas duas maiores áreas atuais: você lidera sobretudo ${pairText}.${blindText}`;
  }, [topMacro, secondMacro, report.profileBadge.code, pillarsSummary.blindSpot]);

  const renderResumoTab = (isCompleteMode: boolean, switchTab: (tabId: string) => void) => (
    <div className="space-y-6">
      {/* 1. Hexagonal 6-axis Radar RIGHT AT THE START of Geral */}
      <LeadershipPillarsOverviewCard summary={pillarsSummary} />

      {/* 2. Intuitive Guide to the Summary & 6 Macro Areas */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <BookOpen className="w-3.5 h-3.5" />
              Entenda seu resumo de forma simples
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              O que significam as 6 siglas do seu perfil ({report.profileBadge.code})
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
              Cada sigla abaixo representa um grupo de testes da metodologia Northouse. Você pode clicar em qualquer cartão ou aba acima para ver as perguntas, gráficos e explicações detalhadas.
            </p>
          </div>
          {!isCompleteMode && (
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-lg px-3 py-1.5 shrink-0">
              {completedQuizIds.length}/13 blocos concluídos
            </div>
          )}
        </div>

        {/* Highlight summary strip */}
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/50 dark:bg-indigo-950/25 p-4 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Seu Estilo Principal
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {report.profileBadge.title}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {topMacro && secondMacro
                ? `Suas duas notas mais altas juntam ${topMacro.code} (${topMacro.percentage}%) e ${secondMacro.code} (${secondMacro.percentage}%), formando o código ${report.profileBadge.code}.`
                : 'Conclua mais blocos para identificar a combinação dominante do seu perfil.'}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/70 bg-emerald-50/50 dark:bg-emerald-950/25 p-4 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Principal Alavanca
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {pillarsSummary.strongest
                ? `${pillarsSummary.strongest.label} (${pillarsSummary.strongest.percentage}%)`
                : topMacro
                  ? `${topMacro.label} (${topMacro.percentage}%)`
                  : 'Em cálculo'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {pillarsSummary.strongest
                ? pillarsSummary.strongest.interpretation
                : 'Esta área concentra seu repertório mais sólido no momento.'}
            </p>
          </div>

          <div className="rounded-xl border border-amber-200/80 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/25 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <AlertTriangle className="w-3 h-3" />
              Foco de Evolução
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">
              {pillarsSummary.blindSpot
                ? `${pillarsSummary.blindSpot.label} (${pillarsSummary.blindSpot.percentage}%)`
                : lowestMacro
                  ? `${lowestMacro.label} (${lowestMacro.percentage}%)`
                  : 'Em cálculo'}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {pillarsSummary.blindSpot
                ? pillarsSummary.blindSpot.tip
                : 'Área com maior oportunidade prática de crescimento.'}
            </p>
          </div>
        </div>

        {/* Visual trend bar + glossary rows */}
        <div className="grid gap-5 lg:grid-cols-12 items-center pt-1">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 text-center">
              Comparativo das 6 Macro-Áreas
            </div>
            <CometHeaderTrendChart macroAreas={report.macroAreas} />
          </div>

          <div className="lg:col-span-7 grid gap-2.5 sm:grid-cols-2">
            {report.macroAreas.map((m) => {
              const g = MACRO_GLOSSARY[m.code];
              const isPending = m.status === 'pending';
              return (
                <button
                  key={`glossary-${m.key}`}
                  type="button"
                  onClick={() => !isCompleteMode && switchTab(m.key)}
                  className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 p-3 transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold text-white"
                      style={{ backgroundColor: m.color, opacity: isPending ? 0.5 : 1 }}
                    >
                      {m.code}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                      {isPending ? 'Pendente' : `${m.percentage}%`}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {g?.shortMeaning || m.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {g?.everydayExample || m.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Classic Macro-Area Radar + 6 detailed clickable area cards */}
      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-xs">
          <div className="space-y-1">
            <h3 className="font-extrabold tracking-tight text-lg text-slate-900 dark:text-white">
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

        <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
          {report.macroAreas.map((area) => {
            const isPendingArea = area.status === 'pending';
            const firstPendingQuizId = area.quizIds.find((qId) => !report.quizReports[qId]);
            const pendingStage = firstPendingQuizId ? getStageByQuizId(firstPendingQuizId) : undefined;
            const tabMatch = TABS.find((t) => t.key === area.key);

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
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {tabMatch?.label || area.label}
                  </h4>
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
                        className="print:hidden font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
                      >
                        Responder Etapa {pendingStage.number} →
                      </button>
                    ) : (
                      !isCompleteMode && (
                        <button
                          type="button"
                          onClick={() => switchTab(area.key)}
                          className="print:hidden font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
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

      {/* 4. Panoramic 13-Chapter Matrix */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="space-y-1">
          <h3 className="font-extrabold tracking-tight text-xl text-slate-900 dark:text-white">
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
                <th className="py-2.5 pl-3 text-right print:hidden">Ação</th>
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
                    <td className="py-3 pl-3 text-right whitespace-nowrap print:hidden">
                      {rep && tabMatch ? (
                        <button
                          type="button"
                          onClick={() => switchTab(tabMatch.key)}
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
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{tab.fullTitle}</h3>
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
                <h4 className="font-extrabold tracking-tight text-lg text-slate-900 dark:text-white">
                  {quiz.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">{quiz.purpose}</p>
              </div>
              {stage && onContinueStage && (
                <button
                  type="button"
                  onClick={() => onContinueStage(stage.id, qId)}
                  className="print:hidden inline-flex items-center gap-2 rounded-lg bg-orange-500 hover:bg-orange-600 px-4 py-2.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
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

  const sections: StandardReportSection[] = TABS.map((tab, idx) => {
    const Icon = tab.icon;
    return {
      id: tab.key,
      orderLabel: String(idx + 1).padStart(2, '0'),
      label: tab.label,
      title: tab.fullTitle,
      subtitle: tab.subtitle,
      accentColor: tab.accentColor,
      icon: <Icon className="w-3.5 h-3.5" />,
      render: ({ isCompleteMode, switchTab }) =>
        tab.key === 'resumo'
          ? renderResumoTab(isCompleteMode, switchTab)
          : renderThematicTab(tab.key),
    };
  });

  return (
    <StandardReportShell
      testId="competencia_lideranca"
      testName="Liderança — Perfil de Competências"
      instrumentLabel="Liderança — Perfil de Competências"
      reportSubtitle="Relatório Psicométrico Individual · Metodologia Northouse (13 Instrumentos)"
      participantName={report.respondentName || 'Participante'}
      generationDate={formattedDate}
      accentHex="#4F46E5"
      completeSubtitle="Relatório Completo de Liderança · Metodologia Northouse"
      pdfFileNamePrefix="Relatorio_Lideranca_COMET"
      onRetake={onRetake}
      onClose={onExit}
      sections={sections}
      defaultTabId="resumo"
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as CometTabKey)}
      renderExecutiveSummary={({ isCompleteMode, switchTab }) => (
        <div className="space-y-4">
          {!isCompleteMode && !isReportComplete && pendingStages.length > 0 && (
            <div className="print:hidden mx-3 mt-3 sm:mx-6 sm:mt-5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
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

          <StandardReportExecutiveHero
            accentHex="#4F46E5"
            participantName={report.respondentName || 'Avaliação Individual de Liderança'}
            profileCode={report.profileBadge.code}
            profileTitle={report.profileBadge.title}
            isCompleteMode={isCompleteMode}
            leftExtra={
              <div className="space-y-3 pt-1">
                <p className="text-xs text-slate-500 dark:text-slate-300">
                  {report.respondentRole ? `${report.respondentRole} · ` : ''}
                  {report.isDemo ? 'Demonstração · ' : ''}
                  Emitido em {formattedDate}
                </p>

                {/* 6 clickable macro-area percentage badges */}
                <div className="flex flex-wrap gap-2">
                  {report.macroAreas.map((m) => {
                    const isPending = m.status === 'pending';
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => !isCompleteMode && switchTab(m.key)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition-transform hover:-translate-y-0.5 cursor-pointer tabular-nums ${
                          isPending
                            ? 'border border-dashed border-slate-300 dark:border-slate-500 bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-300'
                            : 'text-white shadow-xs'
                        }`}
                        style={!isPending ? { backgroundColor: m.color } : undefined}
                        title={`Ir para ${MACRO_GLOSSARY[m.code]?.shortMeaning || m.label}`}
                      >
                        <span>{m.code}:</span>
                        <span>{isPending ? 'Pendente' : `${m.percentage}%`}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Compact legend for the 6 acronyms right under the badges */}
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-300">
                  <span><strong className="font-mono">CH</strong> Conceitos</span>
                  <span><strong className="font-mono">ES</strong> Estilo</span>
                  <span><strong className="font-mono">RL</strong> Relações</span>
                  <span><strong className="font-mono">VA</strong> Visão</span>
                  <span><strong className="font-mono">SA</strong> Adaptação</span>
                  <span><strong className="font-mono">IV</strong> Vieses</span>
                </div>
              </div>
            }
            rightVisualClassName="w-full lg:w-[54%] xl:w-[56%] min-w-0"
            rightVisual={
              <div className="w-full rounded-2xl border border-slate-200 dark:border-white/15 bg-slate-50/80 dark:bg-slate-900/70 p-4 sm:p-5 text-slate-900 dark:text-white space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-bold tracking-wider text-slate-600 dark:text-slate-300 uppercase">
                    Principais Características do Líder
                  </span>
                  {pillarsSummary.blindSpot && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 dark:border-amber-500/50 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="w-3 h-3" />
                      Ponto cego: {pillarsSummary.blindSpot.label}
                    </span>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-12 items-stretch">
                  {/* Compact 6-axis Hexagonal Radar */}
                  <div className="md:col-span-6 flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-950/60 p-2">
                    <LeadershipPillarsRadar
                      summary={pillarsSummary}
                      compact
                      hideHint
                      onHoverPillar={setHoveredPillarKey}
                    />
                  </div>

                  {/* Right column: High/Low highlights + Dynamic radar readout below */}
                  <div className="md:col-span-6 flex flex-col gap-3 justify-between min-w-0">
                    <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950/60 p-3.5 space-y-2.5 text-xs flex-1">
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white mb-1">
                          Pontos mais altos:
                        </div>
                        {report.highLevelDimensions.length > 0 ? (
                          <ul className="space-y-1">
                            {report.highLevelDimensions.slice(0, 4).map((item) => (
                              <li
                                key={`${item.quizId}-${item.label}`}
                                className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200"
                              >
                                <span className="truncate">— {item.label}</span>
                                <span className="inline-flex items-center gap-1 shrink-0 font-mono tabular-nums font-semibold">
                                  <span>{item.percentage}%</span>
                                  <span
                                    className="inline-flex h-4 min-w-[22px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                                    style={{ backgroundColor: item.color }}
                                  >
                                    {item.code}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-slate-400">— Nenhum em faixa alta</div>
                        )}
                      </div>

                      <div className="border-t border-slate-100 dark:border-white/10 pt-2">
                        <div className="font-bold text-slate-900 dark:text-white mb-1">
                          Pontos mais baixos:
                        </div>
                        {report.lowLevelDimensions.length > 0 ? (
                          <ul className="space-y-1">
                            {report.lowLevelDimensions.slice(0, 3).map((item) => (
                              <li
                                key={`${item.quizId}-${item.label}`}
                                className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-200"
                              >
                                <span className="truncate">— {item.label}</span>
                                <span className="inline-flex items-center gap-1 shrink-0 font-mono tabular-nums font-semibold">
                                  <span>{item.percentage}%</span>
                                  <span
                                    className="inline-flex h-4 min-w-[22px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                                    style={{ backgroundColor: item.color }}
                                  >
                                    {item.code}
                                  </span>
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <div className="text-slate-400">— Nenhum em faixa baixa</div>
                        )}
                      </div>
                    </div>

                    {/* Dynamic radar vertex readout placed below High/Low card */}
                    {(() => {
                      const activePillar = hoveredPillarKey
                        ? pillarsSummary.pillars.find((p) => p.key === hoveredPillarKey) || null
                        : null;
                      return (
                        <div
                          className={`rounded-xl border px-3.5 py-2.5 text-[11px] leading-snug transition-colors ${
                            activePillar
                              ? activePillar.isBlindSpot
                                ? 'border-amber-300 dark:border-amber-500/60 bg-amber-50/80 dark:bg-amber-950/35 text-amber-950 dark:text-amber-100'
                                : 'border-indigo-200 dark:border-indigo-500/50 bg-indigo-50/70 dark:bg-indigo-950/35 text-slate-800 dark:text-slate-100'
                              : 'border-slate-200 dark:border-white/10 bg-white dark:bg-slate-950/60 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {activePillar ? (
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <strong className="text-xs font-extrabold text-slate-900 dark:text-white">
                                  {activePillar.label}
                                </strong>
                                <span
                                  className={`font-mono text-xs font-extrabold tabular-nums ${
                                    activePillar.isBlindSpot
                                      ? 'text-amber-700 dark:text-amber-300'
                                      : 'text-indigo-600 dark:text-indigo-300'
                                  }`}
                                >
                                  {activePillar.status === 'complete' ? `${activePillar.percentage}%` : '—'}
                                </span>
                              </div>
                              {activePillar.status === 'complete' ? (
                                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                  {activePillar.sources
                                    .map((s) => `${s.label.split(' (')[0]} (${s.percentage}%)`)
                                    .join(' · ')}
                                </p>
                              ) : (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  Aguardando preenchimento dos blocos deste eixo.
                                </p>
                              )}
                            </div>
                          ) : (
                            <div className="space-y-0.5">
                              <div className="text-slate-500 dark:text-slate-400">
                                Passe o mouse sobre um vértice do gráfico para ver a composição.
                              </div>
                              {pillarsSummary.blindSpot && (
                                <div>
                                  Menor índice:{' '}
                                  <strong className="text-amber-700 dark:text-amber-300">
                                    {pillarsSummary.blindSpot.label} ({pillarsSummary.blindSpot.percentage}%)
                                  </strong>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            }
            summarySubtitle={report.narrative.headline}
            summaryQuote={report.narrative.quote}
            summaryBody={
              <div className="space-y-3 pt-1">
                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                  {plainProfileExplanation}
                </p>

                <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-300">
                      Como ler as barras
                    </div>
                    <p className="text-slate-600 dark:text-slate-200 mt-0.5 leading-snug">
                      Notas acima de <strong>80%</strong> indicam força consolidada; de <strong>65% a 79%</strong>, equilíbrio; abaixo de <strong>65%</strong>, espaço de atenção.
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-400/25 bg-emerald-50/70 dark:bg-emerald-950/35 px-3.5 py-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Maior força atual
                    </div>
                    <p className="text-slate-700 dark:text-slate-100 mt-0.5 leading-snug">
                      {pillarsSummary.strongest ? (
                        <>
                          <strong>{pillarsSummary.strongest.label} ({pillarsSummary.strongest.percentage}%)</strong>{' '}
                          sustenta sua credibilidade e influência no time.
                        </>
                      ) : (
                        'Complete os primeiros blocos para destacar sua maior força.'
                      )}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200/80 dark:border-amber-400/30 bg-amber-50/70 dark:bg-amber-950/35 px-3.5 py-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                      Ponto cego prioritário
                    </div>
                    <p className="text-slate-700 dark:text-slate-100 mt-0.5 leading-snug">
                      {pillarsSummary.blindSpot ? (
                        <>
                          <strong>{pillarsSummary.blindSpot.label} ({pillarsSummary.blindSpot.percentage}%)</strong>{' '}
                          é a competência com maior retorno se você desenvolver primeiro.
                        </>
                      ) : (
                        'Complete ao menos dois eixos para mapear seu ponto cego.'
                      )}
                    </p>
                  </div>
                </div>

                {/* Optional expandable full technical Northouse narrative */}
                <div className="print:block pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowTechSummary((v) => !v)}
                    className="print:hidden inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 dark:text-cyan-300 hover:underline cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                    {showTechSummary ? 'Ocultar síntese técnica Northouse' : 'Ver síntese técnica detalhada (Northouse)'}
                    {showTechSummary ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  {(showTechSummary || isCompleteMode) && (
                    <p className="mt-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-black/20 p-3 text-xs text-slate-600 dark:text-slate-200 leading-relaxed">
                      {report.narrative.summary}
                    </p>
                  )}
                </div>
              </div>
            }
          />
        </div>
      )}
    />
  );
};
