import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Lightbulb,
  ListChecks,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  StandardPrecisionRuler,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardReportSectionContext,
  StandardReportShell,
} from '../../../components/report-standard';
import {
  AREA_EXPLANATIONS,
  SCALE_DESCRIPTIONS,
  WHEEL_AREAS,
} from '../data/lifeWheelData';
import {
  COMPETENCES,
  COMPETENCE_QUESTIONS,
  LIKERT_OPTIONS,
} from '../data/competenciesData';
import type {
  CompetenceLevel,
  LifeWheelLevel,
  RodaVidaCompetenciasResult,
} from '../types';
import { RadarWheelChart } from './RadarWheelChart';

interface RodaVidaCompetenciasReportProps {
  result: RodaVidaCompetenciasResult;
  participantName: string;
  completedAt?: string;
  onBack?: () => void;
  onRetake?: () => void;
}

function lifeLevelBadgeClass(level: LifeWheelLevel): string {
  switch (level) {
    case 'Forte':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    case 'Bom':
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
    case 'Atenção':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    default:
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
  }
}

function compLevelBadgeClass(level: CompetenceLevel): string {
  switch (level) {
    case 'Destaque':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
    case 'Consistente':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800';
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  }
}

function horizonLabel(h: '30_dias' | '90_dias' | '180_dias'): string {
  if (h === '30_dias') return 'Horizonte: 30 dias';
  if (h === '90_dias') return 'Horizonte: 90 dias';
  return 'Horizonte: 180 dias';
}

function shortCompetenceLabel(name: string): string {
  const map: Record<string, string> = {
    'Pensamento Analítico e Resolução de Problemas': 'Pens. Analítico',
    'Tomada de Decisão': 'Decisão',
    'Pensamento Criativo e Inovação': 'Criatividade',
    'Planejamento, Organização e Orientação para Resultados': 'Planejamento',
    'Comunicação Assertiva e Influência': 'Comunicação',
    'Inteligência Emocional e Gestão de Conflitos': 'Int. Emocional',
    'Empatia e Compreensão Interpessoal': 'Empatia',
    'Colaboração, Cooperação e Construção de Vínculos': 'Colaboração',
    'Liderança e Desenvolvimento de Pessoas': 'Liderança',
    'Adaptabilidade e Gestão de Mudanças': 'Adaptabilidade',
    'Proatividade e Iniciativa': 'Proatividade',
    'Aprendizagem Contínua': 'Aprendizagem',
  };
  return map[name] || name;
}

function likertLabel(val: number): string {
  return LIKERT_OPTIONS.find((o) => o.value === val)?.label || String(val);
}

export const RodaVidaCompetenciasReport: React.FC<RodaVidaCompetenciasReportProps> = ({
  result,
  participantName,
  completedAt,
  onBack,
  onRetake,
}) => {
  const [expandedAreaKeys, setExpandedAreaKeys] = useState<Record<string, boolean>>({});
  const [expandedCompIds, setExpandedCompIds] = useState<Record<number, boolean>>({});
  const [showAllCompTemplates, setShowAllCompTemplates] = useState(false);

  const toggleAreaAnswers = (key: string) =>
    setExpandedAreaKeys((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleCompAnswers = (id: number) =>
    setExpandedCompIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const generationDate = useMemo(() => {
    try {
      return new Date(completedAt || result.completedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return undefined;
    }
  }, [completedAt, result.completedAt]);

  const lifeRadarData = useMemo(
    () =>
      result.wheelScores.map((s) => ({
        key: s.key,
        label: s.label,
        score: s.score,
        level: s.level,
      })),
    [result.wheelScores]
  );

  const compRadarData = useMemo(
    () =>
      result.competenceScores.map((s) => ({
        key: `comp-${s.competenceId}`,
        label: s.name,
        shortLabel: shortCompetenceLabel(s.name),
        score: s.finalScore,
        level: s.level,
      })),
    [result.competenceScores]
  );

  const accentHex = '#D97706';

  const heroBadges = useMemo(
    () => [
      {
        label: 'Roda da Vida',
        value: `${result.wheelAverage.toFixed(1)}/10`,
        colorHex: '#E11D48',
      },
      {
        label: 'Índice de Harmonia',
        value: `${result.harmonyScore.toFixed(1)}/10`,
        colorHex: '#059669',
      },
      {
        label: 'Competências',
        value: `${result.competenceAverage.toFixed(1)}/10`,
        colorHex: '#4F46E5',
      },
      {
        label: 'Em Destaque',
        value: `${result.competenceStrengths.length}/12`,
        colorHex: '#D97706',
      },
      {
        label: 'Em Desenvolvimento',
        value: `${result.competenceDevelopment.length}/12`,
        colorHex: '#475569',
      },
    ],
    [
      result.wheelAverage,
      result.harmonyScore,
      result.competenceAverage,
      result.competenceStrengths.length,
      result.competenceDevelopment.length,
    ]
  );

  const sections: StandardReportSection[] = useMemo(
    () => [
      {
        id: 'painel',
        orderLabel: '01',
        label: 'Painel & Gráficos',
        title: 'Painel Integrado, Gráficos Radar & Leituras Cruzadas',
        subtitle:
          'Visão comparativa entre as 12 áreas da Roda da Vida e as 12 competências comportamentais',
        icon: <BarChart3 className="w-4 h-4" />,
        accentColor: '#E11D48',
        render: () => (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
                <RadarWheelChart
                  data={lifeRadarData}
                  accentColor="#E11D48"
                  title="Roda da Vida — 12 Pilares (0 a 10)"
                />
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
                <RadarWheelChart
                  data={compRadarData}
                  accentColor="#4F46E5"
                  title="Roda das Competências — 12 Eixos (0 a 10)"
                />
              </div>
            </div>

            {/* Destaques e Prioridades de Atenção */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>Pilares mais Fortes da Roda da Vida</span>
                </h3>
                <div className="space-y-2">
                  {result.wheelStrengths.map((s) => (
                    <div
                      key={s.key}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60"
                    >
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {s.label}
                      </span>
                      <span className="font-mono tabular-nums font-extrabold text-xs text-emerald-700 dark:text-emerald-300">
                        {s.score.toFixed(1)} / 10
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Target className="w-4 h-4 text-rose-600" />
                  <span>Prioridades de Atenção na Vida</span>
                </h3>
                <div className="space-y-2">
                  {result.wheelAttentionAreas.map((s) => (
                    <div
                      key={s.key}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/60"
                    >
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {s.label}
                      </span>
                      <span className="font-mono tabular-nums font-extrabold text-xs text-rose-700 dark:text-rose-300">
                        {s.score.toFixed(1)} / 10
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Resumo das Competências por Faixa */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-emerald-200 dark:border-emerald-900/60 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Em Destaque (8.0–10.0)
                  </span>
                  <span className="font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    {result.competenceStrengths.length}
                  </span>
                </div>
                {result.competenceStrengths.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                    {result.competenceStrengths.map((c) => (
                      <li key={c.competenceId} className="flex items-center justify-between gap-2">
                        <span className="truncate">{c.name}</span>
                        <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                          {c.displayScore}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">Nenhuma competência nesta faixa ainda.</p>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-indigo-200 dark:border-indigo-900/60 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Consistentes (5.0–7.9)
                  </span>
                  <span className="font-mono text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                    {result.competenceConsistent.length}
                  </span>
                </div>
                {result.competenceConsistent.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                    {result.competenceConsistent.map((c) => (
                      <li key={c.competenceId} className="flex items-center justify-between gap-2">
                        <span className="truncate">{c.name}</span>
                        <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                          {c.displayScore}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">Nenhuma competência nesta faixa.</p>
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-amber-200 dark:border-amber-900/60 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Em Desenvolvimento (&lt; 5.0)
                  </span>
                  <span className="font-mono text-xs font-extrabold text-amber-700 dark:text-amber-300">
                    {result.competenceDevelopment.length}
                  </span>
                </div>
                {result.competenceDevelopment.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                    {result.competenceDevelopment.map((c) => (
                      <li key={c.competenceId} className="flex items-center justify-between gap-2">
                        <span className="truncate">{c.name}</span>
                        <span className="font-mono font-bold text-amber-700 dark:text-amber-300 shrink-0">
                          {c.displayScore}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">Nenhuma competência crítica nesta faixa.</p>
                )}
              </div>
            </div>

            {/* Leituras Cruzadas */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Leitura Integrada (Vida × Competências)</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {result.competenceSynthesis}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.crossInsights.map((ins, i) => {
                  const style =
                    ins.type === 'alerta'
                      ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                      : ins.type === 'forca'
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-emerald-900 dark:text-emerald-200'
                      : 'bg-sky-50/80 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900/60 text-sky-900 dark:text-sky-200';
                  return (
                    <div key={i} className={`p-4 rounded-xl border space-y-1 ${style}`}>
                      <div className="text-xs font-extrabold flex items-center gap-1.5">
                        {ins.type === 'alerta' ? (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        ) : ins.type === 'forca' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{ins.title}</span>
                      </div>
                      <p className="text-xs leading-relaxed opacity-90">{ins.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: 'vida',
        orderLabel: '02',
        label: 'Roda da Vida (12 Áreas)',
        title: 'Análise Individual das 12 Áreas da Roda da Vida',
        subtitle:
          'Explicação conceitual, impactos práticos (nota baixa e alta), foco recomendado e suas 60 respostas',
        icon: <Compass className="w-4 h-4" />,
        accentColor: '#E11D48',
        render: (ctx: StandardReportSectionContext) => (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="lg:col-span-6">
                <RadarWheelChart
                  data={lifeRadarData}
                  accentColor="#E11D48"
                  title="Mapa da Roda da Vida"
                />
              </div>
              <div className="lg:col-span-6 space-y-2.5">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-2">
                  Pontuação das 12 Áreas (Escala 1 a 10)
                </h3>
                {[...result.wheelScores]
                  .sort((a, b) => b.score - a.score)
                  .map((s) => (
                    <div key={s.key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {s.label}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${lifeLevelBadgeClass(
                              s.level
                            )}`}
                          >
                            {s.level}
                          </span>
                          <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white w-8 text-right">
                            {s.score.toFixed(1)}
                          </span>
                        </div>
                      </div>
                      <StandardPrecisionRuler
                        value={Math.max(2, s.score * 10)}
                        accentColor="#E11D48"
                      />
                    </div>
                  ))}
              </div>
            </div>

            <div className="space-y-1 pt-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                Análise Individual das 12 Áreas da Vida
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Explicação conceitual, impacto prático quando está baixa ou fortalecida e foco recomendado conforme sua pontuação.
              </p>
            </div>

            <div className="space-y-4">
              {result.wheelScores.map((s, idx) => {
                const areaDef = WHEEL_AREAS.find((a) => a.key === s.key);
                const exp = AREA_EXPLANATIONS[s.key];
                const isExpanded = ctx.isCompleteMode || Boolean(expandedAreaKeys[s.key]);
                return (
                  <div
                    key={s.key}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div className="space-y-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Área {idx + 1} de 12
                        </div>
                        <h4 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                          {s.label}
                        </h4>
                        {areaDef?.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {areaDef.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                          {s.score.toFixed(1)} / 10
                        </span>
                        <span
                          className={`px-3 py-1 rounded-lg border text-xs font-bold ${lifeLevelBadgeClass(
                            s.level
                          )}`}
                        >
                          {s.level}
                        </span>
                      </div>
                    </div>

                    {exp && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px] leading-relaxed">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white mb-1">
                            O que é:
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">{exp.whatItIs}</p>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white mb-1">
                            Impacto quando está fortalecida (nota alta):
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">
                            {exp.highScoreImpact}
                          </p>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white mb-1">
                            O que pode dificultar quando está baixa:
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">
                            {exp.lowScoreImpact}
                          </p>
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white mb-1">
                            Foco recomendado:
                          </div>
                          <p className="text-slate-600 dark:text-slate-300">
                            {exp.recommendedFocus}
                          </p>
                        </div>
                      </div>
                    )}

                    {exp && (
                      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-xs sm:text-[13px] leading-relaxed space-y-1">
                        <div className="font-bold text-rose-700 dark:text-rose-300">
                          Recomendação Personalizada para sua Pontuação ({s.level}):
                        </div>
                        <p className="text-slate-700 dark:text-slate-200">
                          {s.score < 7
                            ? `${exp.lowScoreImpact} Prioridade prática: ${exp.recommendedFocus}`
                            : `${exp.highScoreImpact} Para sustentar e expandir: ${exp.recommendedFocus}`}
                        </p>
                      </div>
                    )}

                    {areaDef && (
                      <div className="pt-1">
                        {!ctx.isCompleteMode && (
                          <button
                            type="button"
                            onClick={() => toggleAreaAnswers(s.key)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {isExpanded
                                ? 'Ocultar suas 5 respostas nesta área'
                                : 'Ver suas 5 respostas nesta área'}
                            </span>
                          </button>
                        )}
                        {isExpanded && (
                          <div className="mt-3 space-y-1.5">
                            {areaDef.questions.map((qText, qIdx) => {
                              const ans = result.wheelAnswers[`${s.key}-${qIdx}`];
                              const desc = ans ? SCALE_DESCRIPTIONS[ans] : undefined;
                              return (
                                <div
                                  key={qIdx}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
                                >
                                  <span className="text-slate-700 dark:text-slate-300">
                                    <strong className="text-slate-500 mr-1.5">
                                      {qIdx + 1}.
                                    </strong>
                                    {qText}
                                  </span>
                                  <span className="font-mono tabular-nums font-bold text-rose-700 dark:text-rose-300 shrink-0 whitespace-nowrap">
                                    {typeof ans === 'number'
                                      ? `${ans}/10${desc ? ` · ${desc.title}` : ''}`
                                      : '—'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ),
      },
      {
        id: 'competencias',
        orderLabel: '03',
        label: 'Roda das Competências (12)',
        title: 'Análise Individual das 12 Competências',
        subtitle:
          'Explicação conceitual, impacto prático, o que pode dificultar, como desenvolver e recomendação personalizada',
        icon: <Award className="w-4 h-4" />,
        accentColor: '#4F46E5',
        render: (ctx: StandardReportSectionContext) => (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="lg:col-span-6">
                <RadarWheelChart
                  data={compRadarData}
                  accentColor="#4F46E5"
                  title="Mapa da Roda das Competências"
                />
              </div>
              <div className="lg:col-span-6 space-y-2.5">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-2">
                  Pontuação das 12 Competências (Escala 0 a 10)
                </h3>
                {[...result.competenceScores]
                  .sort((a, b) => b.finalScore - a.finalScore)
                  .map((s) => (
                    <div key={s.competenceId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {s.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${compLevelBadgeClass(
                              s.level
                            )}`}
                          >
                            {s.level}
                          </span>
                          <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white w-8 text-right">
                            {s.displayScore}
                          </span>
                        </div>
                      </div>
                      <StandardPrecisionRuler
                        value={Math.max(2, s.finalScore * 10)}
                        accentColor="#4F46E5"
                      />
                    </div>
                  ))}
              </div>
            </div>

            {/* Cabeçalho idêntico ao padrão do repositório (Imagem 1) */}
            <div className="space-y-1 pt-2">
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                Análise Individual das 12 Competências
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Explicação conceitual, impacto prático e recomendação personalizada conforme sua pontuação.
              </p>
            </div>

            <div className="space-y-4">
              {result.competenceScores.map((s) => {
                const info = COMPETENCES.find((c) => c.id === s.competenceId);
                const compQuestions = COMPETENCE_QUESTIONS.filter(
                  (q) => q.competenceId === s.competenceId
                );
                const recText =
                  s.level === 'Destaque'
                    ? info?.recommendations.destaque
                    : s.level === 'Consistente'
                    ? info?.recommendations.consistente
                    : info?.recommendations.emDesenvolvimento;
                const isExpanded = ctx.isCompleteMode || Boolean(expandedCompIds[s.competenceId]);

                return (
                  <div
                    key={s.competenceId}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
                  >
                    {/* Cabeçalho do Card (COMPETÊNCIA X DE 12 | Título | 10.0 / 10 | Destaque) */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                          Competência {s.competenceId} de 12
                        </div>
                        <h4 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                          {s.name}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono tabular-nums text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                          {s.displayScore} / 10
                        </span>
                        <span
                          className={`px-3 py-1 rounded-lg border text-xs font-bold ${compLevelBadgeClass(
                            s.level
                          )}`}
                        >
                          {s.level}
                        </span>
                      </div>
                    </div>

                    {/* Grid 2x2 com TODAS as informações do repositório */}
                    {info && (
                      <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px] leading-relaxed">
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white mb-1">
                              O que é:
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">{info.whatItIs}</p>
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white mb-1">
                              Por que é importante:
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">
                              {info.whyImportant}
                            </p>
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white mb-1">
                              O que pode dificultar quando precisa ser desenvolvida:
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">
                              {info.whatHinders}
                            </p>
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white mb-1">
                              Como desenvolver:
                            </div>
                            <p className="text-slate-600 dark:text-slate-300">
                              {info.howToDevelop}
                            </p>
                          </div>
                        </div>

                        {/* Recomendação Personalizada para sua Pontuação */}
                        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-xs sm:text-[13px] leading-relaxed space-y-1">
                          <div className="font-bold text-sky-700 dark:text-sky-300">
                            Recomendação Personalizada para sua Pontuação ({s.level}):
                          </div>
                          <p className="text-slate-700 dark:text-slate-200">{recText}</p>
                        </div>
                      </>
                    )}

                    {/* Respostas das 3 Afirmações (com indicação de item invertido) */}
                    {compQuestions.length > 0 && (
                      <div className="pt-1">
                        {!ctx.isCompleteMode && (
                          <button
                            type="button"
                            onClick={() => toggleCompAnswers(s.competenceId)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {isExpanded
                                ? 'Ocultar suas 3 respostas nesta competência'
                                : 'Ver suas 3 respostas nesta competência'}
                            </span>
                          </button>
                        )}
                        {isExpanded && (
                          <div className="mt-3 space-y-1.5">
                            {compQuestions.map((q) => {
                              const ansObj = s.answers.find((a) => a.questionId === q.id);
                              const raw =
                                ansObj?.rawScore ?? result.competenceAnswers[q.id];
                              const corr = ansObj?.correctedScore;
                              return (
                                <div
                                  key={q.id}
                                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
                                >
                                  <span className="text-slate-700 dark:text-slate-300">
                                    <strong className="text-slate-500 mr-1.5">
                                      #{q.id}
                                    </strong>
                                    {q.text}
                                    {q.isInverted && (
                                      <span className="ml-1.5 text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                                        (invertida)
                                      </span>
                                    )}
                                  </span>
                                  <span className="font-mono tabular-nums font-bold text-indigo-700 dark:text-indigo-300 shrink-0 whitespace-nowrap">
                                    {typeof raw === 'number'
                                      ? `${likertLabel(raw)} (${raw}/5)${
                                          q.isInverted && typeof corr === 'number'
                                            ? ` → ${corr}/5`
                                            : ''
                                        }`
                                      : '—'}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ),
      },
      {
        id: 'pdi',
        orderLabel: '04',
        label: 'Plano de Ação (PDI)',
        title: 'Plano de Desenvolvimento Individual (PDI) Integrado',
        subtitle:
          'Ações práticas, justificativas, frequência, indicadores e horizontes para as duas rodas',
        icon: <ListChecks className="w-4 h-4" />,
        accentColor: '#059669',
        render: (ctx: StandardReportSectionContext) => (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Prioridades da Roda da Vida (3 Áreas de Foco)
                </h3>
                <span className="text-[11px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wider">
                  Baseado nas menores médias
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.wheelPdiPriorities.map((p) => (
                  <div
                    key={p.areaKey}
                    className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 flex flex-col justify-between gap-3 text-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {p.areaLabel}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-rose-700 dark:text-rose-300">
                          {p.score.toFixed(1)} / 10
                        </span>
                      </div>
                      <div className="font-bold text-rose-800 dark:text-rose-200">
                        {p.title}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                        <strong className="text-slate-800 dark:text-slate-200">Por quê:</strong>{' '}
                        {p.why}
                      </p>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        <strong className="text-slate-900 dark:text-white">Ação prática:</strong>{' '}
                        {p.actionPlan}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-rose-200/60 dark:border-rose-900/50 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                      <div>
                        <strong>Frequência:</strong> {p.frequency}
                      </div>
                      <div>
                        <strong>Indicador:</strong> {p.metric}
                      </div>
                      <div className="font-bold text-rose-700 dark:text-rose-300">
                        {horizonLabel(p.horizon)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Prioridades da Roda das Competências (Top 3 Ações)
                </h3>
                <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 uppercase tracking-wider">
                  Plano de ação imediato
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.competenceActionPlan.map((p) => (
                  <div
                    key={p.competenceId}
                    className="p-4 rounded-2xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 flex flex-col justify-between gap-3 text-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {p.name}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                          {p.displayScore} / 10
                        </span>
                      </div>
                      <div className="font-bold text-indigo-800 dark:text-indigo-200">
                        {p.objective}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        <strong className="text-slate-900 dark:text-white">Ação prática:</strong>{' '}
                        {p.action}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-indigo-200/60 dark:border-indigo-900/50 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                      <div>
                        <strong>Frequência:</strong> {p.frequency}
                      </div>
                      <div>
                        <strong>Indicador:</strong> {p.indicator}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Templates completos de ação das 12 competências */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Guia Completo de Ações para Todas as 12 Competências
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Objetivo, ação sugerida, frequência e indicador extraídos integralmente do instrumento.
                  </p>
                </div>
                {!ctx.isCompleteMode && (
                  <button
                    type="button"
                    onClick={() => setShowAllCompTemplates((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    {showAllCompTemplates ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>Recolher Guia</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Ver Todas as 12 Ações</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {(ctx.isCompleteMode || showAllCompTemplates) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.competenceScores.map((s) => {
                    const info = COMPETENCES.find((c) => c.id === s.competenceId);
                    if (!info) return null;
                    return (
                      <div
                        key={info.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-extrabold text-slate-900 dark:text-white">
                            {info.id}. {info.name}
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${compLevelBadgeClass(
                              s.level
                            )}`}
                          >
                            {s.displayScore} · {s.level}
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300">
                          <strong>Objetivo:</strong> {info.actionTemplate.objective}
                        </p>
                        <p className="text-slate-700 dark:text-slate-300">
                          <strong>Ação:</strong> {info.actionTemplate.action}
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">
                          <strong>Frequência:</strong> {info.actionTemplate.frequency} ·{' '}
                          <strong>Indicador:</strong> {info.actionTemplate.indicator}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ),
      },
    ],
    [
      result,
      lifeRadarData,
      compRadarData,
      expandedAreaKeys,
      expandedCompIds,
      showAllCompTemplates,
    ]
  );

  return (
    <StandardReportShell
      testId="roda_vida_competencias"
      testName="Roda da Vida & Competências"
      instrumentLabel="Roda da Vida & Roda das Competências"
      reportSubtitle="05. Autoestima & Satisfação com a Vida · Biblioteca Bônus COMET"
      participantName={participantName}
      generationDate={generationDate}
      accentHex={accentHex}
      completeSubtitle="Roda da Vida & Roda das Competências · Autoavaliação Integrada (96 itens)"
      pdfFileNamePrefix="Relatorio_Roda_Vida_Competencias"
      onRetake={onRetake}
      onClose={onBack}
      footerLabel="Relatório Roda da Vida & Roda das Competências · Assessment COMET"
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex={accentHex}
          participantName={participantName}
          profileCode="Roda da Vida & Competências"
          profileTitle={`Vida ${result.wheelAverage.toFixed(1)} · Comp ${result.competenceAverage.toFixed(1)}`}
          scoreBadges={heroBadges}
          summarySubtitle="Síntese Executiva Integrada"
          summaryQuote="Roda da Vida & Roda das Competências — 96 itens avaliados (2 rodas juntas)"
          summaryText={result.overallSummary}
          summaryBody={
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 leading-relaxed pt-1 border-t border-slate-200/70 dark:border-white/10">
              {result.competenceSynthesis}
            </p>
          }
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="w-full p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                <span>Resumo Quantitativo</span>
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  96 ITENS · 2 RODAS
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      Roda da Vida (12 áreas)
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                      {result.wheelAverage.toFixed(1)}/10 ({Math.round(result.wheelAverage * 10)}%)
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={result.wheelAverage * 10}
                    accentColor="#E11D48"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      Índice de Harmonia da Vida
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                      {result.harmonyScore.toFixed(1)}/10 ({Math.round(result.harmonyScore * 10)}%)
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={result.harmonyScore * 10}
                    accentColor="#059669"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      Roda das Competências (12 eixos)
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                      {result.competenceAverage.toFixed(1)}/10 ({Math.round(result.competenceAverage * 10)}%)
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={result.competenceAverage * 10}
                    accentColor="#4F46E5"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      Competências em Destaque
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                      {result.competenceStrengths.length}/12 ({Math.round((result.competenceStrengths.length / 12) * 100)}%)
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={(result.competenceStrengths.length / 12) * 100}
                    accentColor="#D97706"
                  />
                </div>
              </div>
            </div>
          }
        />
      )}
    />
  );
};
