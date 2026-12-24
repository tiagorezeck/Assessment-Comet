/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Compass,
  BarChart3,
  Sparkles,
  Briefcase,
  UserCheck,
  Stethoscope,
  FileText,
  TableProperties,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { SD3ReportData, DimensionKey } from '../types/sd3';
import { RadarChart } from './RadarChart';
import { HorizontalBars } from './HorizontalBars';
import { SD3_QUESTIONS } from '../data/sd3Questions';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
} from '../../../components/report-standard';

interface ReportViewProps {
  report: SD3ReportData;
  onNewAssessment: () => void;
  onClose?: () => void;
  theme?: 'light' | 'dark';
  canViewAudit?: boolean;
}

export const ReportView: React.FC<ReportViewProps> = ({
  report,
  onNewAssessment,
  onClose,
  canViewAudit = false,
}) => {
  const [activeDimensionDetail, setActiveDimensionDetail] = useState<DimensionKey>('machiavellianism');

  const scores = report.scores;
  const pattern = report.pattern;

  const sections: StandardReportSection[] = [
    {
      id: 'painel',
      orderLabel: '1',
      label: 'Painel & Gráficos',
      title: 'Identificação, Mapa Conceitual e Painel Geral dos Resultados',
      subtitle: 'Visão integrada das dimensões Maquiavelismo, Narcisismo e Psicopatia Subclínica',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#EA580C',
      render: (ctx) => (
        <div className="space-y-8">
          <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60 space-y-2">
                <p className="font-semibold text-slate-900 dark:text-slate-200">1. Maquiavelismo (Machiavellianism)</p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Avalia a tendência ao planejamento estratégico, ao cálculo nas relações e ao uso prático dos vínculos para atingir objetivos definidos.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60 space-y-2">
                <p className="font-semibold text-slate-900 dark:text-slate-200">2. Narcisismo (Narcissism)</p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Avalia a busca por prestígio e admiração, a necessidade de reconhecimento externo, a autoconfiança e o peso da autoimagem no protagonismo.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60 space-y-2">
                <p className="font-semibold text-slate-900 dark:text-slate-200">3. Psicopatia Subclínica (Psychopathy)</p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Avalia a calma sob pressão forte, menor sensibilidade emocional imediata, impulsividade e disposição para assumir riscos ou confrontos.
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-amber-50/70 dark:bg-slate-950 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-300/90 text-xs flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="font-semibold">Nota Metodológica e Ética:</strong> O SD3 (Jones &amp; Paulhus, 2014) é um questionário breve voltado exclusivamente ao autoconhecimento, desenvolvimento de liderança e consultoria organizacional. Os resultados mostram tendências de comportamento e não substituem avaliação clínica ou psiquiátrica.
              </p>
            </div>
          </section>

          <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 mb-6">
              <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">Painel Quantitativo</span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Painel Geral dos Resultados</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Representação gráfica integrada das três dimensões avaliadas (escala de 1,00 a 5,00 e percentual normalizado).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Radar Triaxial da Tríade</span>
                <RadarChart scores={scores} size={320} isDark={ctx.isDark} />
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center">
                <HorizontalBars scores={scores} />
              </div>
            </div>

            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-3 font-semibold">Dimensão</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Média (1-5)</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Normalizado</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Nível Relativo</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Posição</th>
                    <th className="py-2.5 px-3 font-semibold">Tendência Predominante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300 font-mono">
                  {(['machiavellianism', 'narcissism', 'psychopathy'] as DimensionKey[]).map((key) => {
                    const item = scores[key];
                    return (
                      <tr key={key} className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors">
                        <td className="py-3 px-3 font-sans font-medium text-slate-900 dark:text-slate-200">
                          {item.titlePt}
                        </td>
                        <td className="py-3 px-3 text-center text-orange-600 dark:text-orange-400 font-bold tabular-nums">
                          {item.mean.toFixed(2)}
                        </td>
                        <td className="py-3 px-3 text-center text-slate-700 dark:text-slate-300 tabular-nums">
                          {item.normalizedPercent.toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-sans font-medium uppercase ${
                            item.intensityLevel === 'elevado'
                              ? 'bg-orange-100 dark:bg-orange-950/80 text-orange-700 dark:text-orange-400'
                              : item.intensityLevel === 'baixo'
                              ? 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}>
                            {item.intensityLevel}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-sans text-slate-500 dark:text-slate-400">
                          {item.relativeRank}º lugar
                        </td>
                        <td className="py-3 px-3 font-sans text-slate-500 dark:text-slate-400 text-[11px]">
                          {key === 'machiavellianism'
                            ? 'Pragmatismo tático & cálculo de alianças'
                            : key === 'narcissism'
                            ? 'Protagonismo, visibilidade & status'
                            : 'Frieza operacional & tomada de riscos'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                Nota metodológica: as faixas baixo (&lt; 2,50), moderado (2,50–3,50) e elevado (&gt; 3,50) são cortes descritivos na escala Likert 1–5 (sem percentis populacionais brasileiros validados). Empates compartilham a mesma posição.
              </p>
            </div>
          </section>
        </div>
      ),
    },
    {
      id: 'dimensoes',
      orderLabel: '2',
      label: 'Dimensões',
      title: 'Análise Individualizada das Três Dimensões',
      subtitle: 'Exame aprofundado de cada construto, manifestações cotidianas e forças construtivas',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#EA580C',
      render: (ctx) => (
        <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
          {!ctx.isCompleteMode && (
            <div className="no-print flex flex-wrap items-center gap-2 mb-6 border-b border-slate-200 dark:border-slate-800/80 pb-3">
              {(['machiavellianism', 'narcissism', 'psychopathy'] as DimensionKey[]).map((key) => {
                const isActive = activeDimensionDetail === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveDimensionDetail(key)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {scores[key].titlePt} ({scores[key].mean.toFixed(2)})
                  </button>
                );
              })}
            </div>
          )}

          {(['machiavellianism', 'narcissism', 'psychopathy'] as DimensionKey[])
            .filter((key) => (ctx.isCompleteMode ? true : activeDimensionDetail === key))
            .map((key) => {
              const analysis = report.dimensionsAnalysis[key];
              const item = scores[key];

              return (
                <div key={key} className="mb-10 last:mb-0 border-b last:border-0 border-slate-200 dark:border-slate-800 pb-8 last:pb-0">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span>
                        {item.titlePt} ({item.titleEn})
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Pontuação Média: <span className="font-mono font-bold text-orange-600 dark:text-orange-400">{item.mean.toFixed(2)}</span> / 5,00 ·{' '}
                        Normalizado: <span className="font-mono font-bold text-slate-800 dark:text-slate-300">{item.normalizedPercent.toFixed(1)}%</span> ·{' '}
                        Intensidade: <span className="uppercase font-semibold text-slate-800 dark:text-slate-300">{item.intensityLevel}</span>
                      </p>
                    </div>
                    <span className="text-xs px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300">
                      Rank: {item.relativeRank}º lugar
                    </span>
                  </div>

                  <div className="space-y-4 text-xs leading-relaxed">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                      <span className="font-semibold text-slate-800 dark:text-slate-300 block mb-1">A. O que essa dimensão avalia:</span>
                      <p className="text-slate-600 dark:text-slate-400">{analysis.whatItMeasures}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                      <span className="font-semibold text-slate-800 dark:text-slate-300 block mb-1">B. Interpretação do Resultado do Participante:</span>
                      <p className="text-slate-800 dark:text-slate-300">{analysis.individualResultExplanation}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                      <span className="font-semibold text-slate-800 dark:text-slate-300 block mb-1">C. Como pode aparecer no cotidiano profissional:</span>
                      <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                        {analysis.everydayManifestations.map((m, i) => (
                          <li key={i}>{m}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 space-y-2">
                        <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                          <Lightbulb className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          D. Potencialidades e Forças Construtivas
                        </span>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                          {analysis.constructivePotentials.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 space-y-2">
                        <span className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          E. Pontos de Atenção e Riscos Comportamentais
                        </span>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                          {analysis.pointsOfAttention.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                        <span className="font-semibold text-slate-800 dark:text-slate-300 block mb-1">F. Relações Interpessoais & Vínculos:</span>
                        <p className="text-slate-600 dark:text-slate-400">{analysis.interpersonalDynamics}</p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                        <span className="font-semibold text-slate-800 dark:text-slate-300 block mb-1">G. Estilo de Tomada de Decisão:</span>
                        <p className="text-slate-600 dark:text-slate-400">{analysis.decisionMakingImpact}</p>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60">
                      <span className="font-semibold text-slate-800 dark:text-slate-300 block mb-1">H. Diretrizes para Desenvolvimento Pessoal:</span>
                      <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                        {analysis.developmentGuidance.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
        </section>
      ),
    },
    {
      id: 'integrada',
      orderLabel: '3',
      label: 'Análise Integrada',
      title: 'Análise Integrada da Tríade Obscura',
      subtitle: 'Interpretação sistêmica da combinação entre os três construtos e dinâmicas de equilíbrio',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#EA580C',
      render: () => (
        <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-orange-200 dark:border-orange-900/50 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
              <div>
                <span className="text-[11px] font-mono text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                  Padrão Sistêmico Identificado
                </span>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{pattern.patternLabel}</h3>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                Diferença entre extremos: <span className="text-orange-600 dark:text-orange-400 font-bold">{pattern.scoreSpread.toFixed(2)}</span> pts
              </div>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">{pattern.patternSummary}</p>
          </div>

          <div className="space-y-6 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/60 space-y-2">
              <span className="font-semibold text-slate-900 dark:text-slate-200 block text-sm">Interação Dinâmica entre os Traços:</span>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">{pattern.detailedInteractionText}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 space-y-2">
                <span className="font-semibold text-red-800 dark:text-red-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  Hipóteses de Risco da Configuração Atual
                </span>
                <ul className="list-disc pl-4 space-y-1.5 text-slate-700 dark:text-slate-300 text-xs">
                  {pattern.riskHypotheses.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/40 space-y-2">
                <span className="font-semibold text-orange-800 dark:text-orange-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
                  Vias de Canalização Construtiva do Perfil
                </span>
                <ul className="list-disc pl-4 space-y-1.5 text-slate-700 dark:text-slate-300 text-xs">
                  {pattern.constructiveAvenues.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'empresarial',
      orderLabel: '4',
      label: 'Empresarial',
      title: 'Aplicações no Contexto Empresarial e Executivo',
      subtitle: 'Impactos operacionais sobre liderança, governança de pessoas e cultura organizacional',
      icon: <Briefcase className="w-4 h-4" />,
      accentColor: '#EA580C',
      render: () => (
        <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            {report.businessApplications.map((app) => (
              <div
                key={app.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800/80 space-y-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{app.title}</h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{app.description}</p>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400 block mb-1">Tendências Favoráveis:</span>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300 text-[11px]">
                      {app.favorableTendencies.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <span className="font-semibold text-amber-700 dark:text-amber-400 block mb-1">Riscos Comportamentais:</span>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300 text-[11px]">
                      {app.behavioralRisks.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 mb-1 flex items-center gap-1">
                      <HelpCircle className="w-3 h-3 text-orange-600 dark:text-orange-400" />
                      Pergunta para Reflexão Estratégica:
                    </span>
                    <p className="italic text-slate-700 dark:text-slate-300">&ldquo;{app.reflectionQuestions[0]}&rdquo;</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ),
    },
    {
      id: 'desenvolvimento',
      orderLabel: '5',
      label: 'Autoconhecimento',
      title: 'Autoconhecimento e Plano Prático de Desenvolvimento',
      subtitle: 'Padrões reflexivos, pontos cegos e roteiro priorizado com ações concretas',
      icon: <UserCheck className="w-4 h-4" />,
      accentColor: '#EA580C',
      render: () => (
        <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="font-semibold text-orange-700 dark:text-orange-400 block">1. Padrões que Merecem Observação</span>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300 text-[11px]">
                {report.selfKnowledge.observablePatterns.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400 block">2. Pontos Fortes Bem Direcionados</span>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300 text-[11px]">
                {report.selfKnowledge.strengthsToDirect.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
              <span className="font-semibold text-red-700 dark:text-red-400 block">3. Possíveis Pontos Cegos</span>
              <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300 text-[11px]">
                {report.selfKnowledge.blindSpots.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 mb-8">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              4. Perguntas Estratégicas de Autoconhecimento
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-700 dark:text-slate-300">
              {(['machiavellianism', 'narcissism', 'psychopathy'] as DimensionKey[]).map((key) => (
                <div key={key} className="space-y-2">
                  <span className="font-semibold text-orange-600 dark:text-orange-400 uppercase tracking-wider text-[11px]">
                    {scores[key].titlePt}
                  </span>
                  <ul className="space-y-2 text-[11px] text-slate-600 dark:text-slate-400">
                    {report.selfKnowledge.reflectionQuestionsByDimension[key].map((q, idx) => (
                      <li key={idx} className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 italic">
                        &ldquo;{q}&rdquo;
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              5. Plano de Ação e Desenvolvimento Comportamental
            </h3>
            <div className="space-y-4">
              {report.selfKnowledge.developmentPlan.map((rec) => (
                <div
                  key={rec.priority}
                  className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-orange-100 dark:bg-orange-600/30 text-orange-700 dark:text-orange-400 border border-orange-300 dark:border-orange-500/40 flex items-center justify-center font-bold font-mono text-xs">
                        {rec.priority}
                      </span>
                      <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">{rec.behaviorToDevelop}</h4>
                    </div>
                    <span className="text-[10px] uppercase font-mono text-slate-500">
                      Prioridade {rec.priority}
                    </span>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                    <strong className="text-slate-800 dark:text-slate-300">Por que merece atenção:</strong> {rec.whyItMatters}
                  </p>

                  <div className="p-3 rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-1 text-[11px]">
                    <p className="text-emerald-700 dark:text-emerald-300 font-medium">
                      <strong>Ação Prática Imediata:</strong> {rec.actionableStep}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">
                      <strong>Contexto de Aplicação:</strong> {rec.applicationContext}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400">
                      <strong>Indicador de Evolução:</strong> {rec.growthIndicator}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'especialistas',
      orderLabel: '6',
      label: 'Caderno Técnico',
      title: 'Caderno Técnico para Coaches, Consultores e Psicólogos',
      subtitle: 'Hipóteses de investigação, impactos culturais e limites psicométricos',
      icon: <Stethoscope className="w-4 h-4" />,
      accentColor: '#EA580C',
      render: () => (
        <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
          <div className="space-y-6 text-xs">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-orange-700 dark:text-orange-400 flex items-center gap-2">
                <UserCheck className="w-4 h-4" />
                1. Diretrizes para Coaches e Mentores Executivos
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-700 dark:text-slate-300 text-[11px]">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block mb-1">Hipóteses para Investigação em Sessão:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                    {report.professionalPractitioners.forCoachesAndMentors.investigationHypotheses.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block mb-1">Perguntas de Aprofundamento:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                    {report.professionalPractitioners.forCoachesAndMentors.deepeningQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-blue-700 dark:text-blue-400 flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                2. Diretrizes para Consultores Organizacionais
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-700 dark:text-slate-300 text-[11px]">
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block mb-1">Impactos na Estrutura de Gestão:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                    {report.professionalPractitioners.forBusinessConsultants.managementImpacts.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block mb-1">Pontos de Atenção na Cultura:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                    {report.professionalPractitioners.forBusinessConsultants.cultureRisks.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                <Stethoscope className="w-4 h-4" />
                3. Parâmetros Psicométricos para Profissionais de Psicologia
              </h3>
              <div className="space-y-3 text-[11px] text-slate-700 dark:text-slate-300">
                <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block mb-1">Síntese Quantitativa:</span>
                  <p className="font-mono text-slate-600 dark:text-slate-400">{report.professionalPractitioners.forPsychologicalProfessionals.quantitativeSynthesis}</p>
                </div>

                <div>
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block mb-1">Limites Interpretativos e Metodológicos:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                    {report.professionalPractitioners.forPsychologicalProfessionals.interpretativeLimits.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-300/90 text-[11px]">
                  <strong>Aviso Ético:</strong> {report.professionalPractitioners.forPsychologicalProfessionals.ethicalDisclaimer}
                </div>
              </div>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'sintese',
      orderLabel: '7',
      label: 'Síntese',
      title: 'Síntese Executiva Consolidada',
      subtitle: 'Consolidação objetiva e personalizada dos achados essenciais do perfil',
      icon: <FileText className="w-4 h-4" />,
      accentColor: '#EA580C',
      render: () => (
        <section className="rounded-2xl bg-white dark:bg-slate-900/80 border-2 border-orange-500/50 dark:border-orange-600/40 p-6 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs mb-6">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px]">Dimensão Predominante:</span>
              <p className="text-base font-bold text-orange-600 dark:text-orange-400">{report.executiveSummary.predominantDimension}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px]">Dimensão Menos Expressiva:</span>
              <p className="text-base font-bold text-slate-700 dark:text-slate-300">{report.executiveSummary.leastExpressiveDimension}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px]">Principal Competência Potencial:</span>
              <p className="text-slate-800 dark:text-slate-200">{report.executiveSummary.keyPotentialToHarness}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px]">Ponto de Atenção Crítico:</span>
              <p className="text-slate-800 dark:text-slate-200">{report.executiveSummary.primaryAttentionPoint}</p>
            </div>

            <div className="md:col-span-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 space-y-1">
              <span className="text-slate-500 uppercase font-mono text-[10px]">Recomendação Prioritária de Ação:</span>
              <p className="text-emerald-700 dark:text-emerald-300 font-medium">{report.executiveSummary.priorityDevelopmentAction}</p>
            </div>

            <div className="md:col-span-2 p-4 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/40 space-y-1">
              <span className="text-orange-600 dark:text-orange-400 uppercase font-mono text-[10px]">Pergunta Central para Reflexão:</span>
              <p className="text-sm font-semibold italic text-slate-900 dark:text-slate-100">&ldquo;{report.executiveSummary.centralReflectionQuestion}&rdquo;</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <p>{report.executiveSummary.concludingSynthesisText}</p>
          </div>
        </section>
      ),
    },
    ...(canViewAudit
      ? [
          {
            id: 'auditoria',
            orderLabel: '8',
            label: 'Auditoria',
            title: 'Auditoria das 27 Afirmações do SD3',
            subtitle:
              'Transparência integral de respostas brutas e valores corrigidos com inversão de escala',
            icon: <TableProperties className="w-4 h-4" />,
            accentColor: '#EA580C',
            render: () => (
              <section className="rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 px-3 font-semibold text-center">#</th>
                        <th className="py-2.5 px-3 font-semibold">Afirmação (Tradução Oficial)</th>
                        <th className="py-2.5 px-3 font-semibold">Dimensão</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Original</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Invertido?</th>
                        <th className="py-2.5 px-3 font-semibold text-center">Corrigido</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300 font-mono">
                      {SD3_QUESTIONS.map((q) => {
                        const raw = report.answersRaw[q.id] ?? 3;
                        const corrected = report.answersCorrected[q.id] ?? 3;

                        return (
                          <tr
                            key={q.id}
                            className="hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors"
                          >
                            <td className="py-2 px-3 text-center text-slate-400 dark:text-slate-500">
                              {q.id}
                            </td>
                            <td className="py-2 px-3 font-sans text-slate-800 dark:text-slate-200 max-w-md">
                              {q.textPt}
                            </td>
                            <td className="py-2 px-3 font-sans text-slate-600 dark:text-slate-400 capitalize">
                              {q.dimension === 'machiavellianism'
                                ? 'Maquiavelismo'
                                : q.dimension === 'narcissism'
                                ? 'Narcisismo'
                                : 'Psicopatia'}
                            </td>
                            <td className="py-2 px-3 text-center font-bold text-slate-900 dark:text-slate-200">
                              {raw}
                            </td>
                            <td className="py-2 px-3 text-center">
                              {q.isReversed ? (
                                <span className="px-1.5 py-0.5 rounded text-[10px] bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-800 font-sans">
                                  Sim (6 - {raw})
                                </span>
                              ) : (
                                <span className="text-slate-400 dark:text-slate-600 font-sans">
                                  Não
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-center font-bold text-orange-600 dark:text-orange-400">
                              {corrected}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            ),
          } as StandardReportSection,
        ]
      : []),
  ];

  return (
    <StandardReportShell
      testId="triade"
      testName="SD3 — Tríade Obscura da Personalidade"
      instrumentLabel="SD3 — Tríade Obscura da Personalidade"
      reportSubtitle="Relatório Psicométrico Individual · 27 Itens"
      participantName={report.participantName}
      generationDate={report.formattedDate}
      accentHex="#EA580C"
      completeSubtitle="Relatório Completo · SD3 — Tríade Obscura da Personalidade"
      onRetake={onNewAssessment}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#EA580C"
          participantName={report.participantName}
          badgeText="Assessment COMET · Área ORIGEM"
          profileCode={report.executiveSummary.predominantDimension}
          profileTitle={pattern.patternLabel}
          scoreBadges={[
            { label: 'Maquiavelismo', value: scores.machiavellianism.mean.toFixed(2), colorHex: '#EA580C' },
            { label: 'Narcisismo', value: scores.narcissism.mean.toFixed(2), colorHex: '#D97706' },
            { label: 'Psicopatia', value: scores.psychopathy.mean.toFixed(2), colorHex: '#DC2626' },
          ]}
          summarySubtitle="Síntese do Padrão Sistêmico"
          summaryQuote={`${report.formattedDate}${report.organization ? ` · ${report.organization}` : ''}`}
          summaryText={(() => {
            const dims = [scores.machiavellianism, scores.narcissism, scores.psychopathy].sort(
              (a, b) => b.mean - a.mean
            );
            const top = dims[0];
            const tiedTop = dims.filter((d) => d.mean === top.mean);
            const low = dims[dims.length - 1];
            const behaviorMap: Record<string, string> = {
              machiavellianism: 'planejamento estratégico calculado, leitura cautelosa das intenções alheias e negociação voltada ao longo prazo',
              narcissism: 'busca ativa por reconhecimento, protagonismo social e alta autoconfiança ao defender ideias',
              psychopathy: 'impulsividade prática, baixa aversão ao risco e distanciamento emocional em situações tensas',
            };
            const topKey = top === scores.machiavellianism ? 'machiavellianism' : top === scores.narcissism ? 'narcissism' : 'psychopathy';
            if (tiedTop.length > 1) {
              const tiedNames = tiedTop.map((d) => d.titlePt).join(' e ');
              return `Na Tríade Obscura (SD3), seu padrão geral é "${pattern.patternLabel}", com empate no topo entre ${tiedNames} (${top.mean.toFixed(2)}/5, nível ${top.intensityLevel}) e menor pontuação em ${low.titlePt} (${low.mean.toFixed(2)}/5), dentro de traços normais da personalidade sem caráter clínico ou percentil populacional brasileiro.`;
            }
            return `Na Tríade Obscura (SD3), seu padrão geral é "${pattern.patternLabel}", com maior pontuação em ${top.titlePt} (${top.mean.toFixed(2)}/5, nível ${top.intensityLevel}) e menor em ${low.titlePt} (${low.mean.toFixed(2)}/5). Na prática, isso se traduz em ${behaviorMap[topKey]}, dentro de traços normais da personalidade sem caráter clínico ou percentil populacional brasileiro.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="w-full bg-slate-50/90 dark:bg-slate-950/70 rounded-2xl p-4 sm:px-8 border border-slate-200 dark:border-white/15 flex flex-col items-center">
              <RadarChart scores={scores} size={280} isDark={ctx.isDark} />
            </div>
          }
        />
      )}
    />
  );
};
