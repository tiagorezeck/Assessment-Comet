import React from 'react';
import {
  Radar as RadarIcon,
  Layers,
  GitMerge,
  Target,
  BookOpen,
} from 'lucide-react';
import { AssessmentResult, PDIItem } from '../types/assessment';
import { DIMENSIONS_LIST } from '../data/questions';
import { INTERPRETATIONS, METAPHORS } from '../data/interpretations';
import { compareDimensionsDescriptive, getBandMetadata } from '../utils/scoring';
import { generateIntegratedPairs } from '../data/integratedProfiles';
import { computeStrengthsAndOpportunities } from '../utils/insights';
import {
  GOLEMAN_DIMENSIONS_FRAMEWORK,
  GOLEMAN_META_GROUPS,
  computeGolemanAnalytics,
} from '../data/golemanFramework';
import { RadarChart } from './RadarChart';
import { ScoreGauge } from './ScoreGauge';
import { FiveAreasComparisonChart } from './FiveAreasComparisonChart';
import { GolemanAnalyticsCharts } from './GolemanAnalyticsCharts';
import { PDIPlan } from './PDIPlan';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
} from '../../../components/report-standard';

interface ReportScreenProps {
  result: AssessmentResult;
  onUpdatePDIItem: (id: string, updates: Partial<PDIItem>) => void;
  onRetake: () => void;
  onReviewAnswers?: () => void;
  onOpenValidationModal?: () => void;
  onClose?: () => void;
  theme?: 'dark' | 'light';
  canViewAudit?: boolean;
}

const DIM_BADGE_COLORS = ['#F43F5E', '#FB923C', '#F59E0B', '#10B981', '#0EA5E9'];

export const ReportScreen: React.FC<ReportScreenProps> = ({
  result,
  onUpdatePDIItem,
  onRetake,
  onReviewAnswers,
  onOpenValidationModal,
  onClose,
  canViewAudit = false,
}) => {
  const { participantName, participantRole, completedAt, scores, answers, pdiItems } = result;

  const comparison = compareDimensionsDescriptive(scores);
  const integratedPairs = generateIntegratedPairs(scores);
  const insights = computeStrengthsAndOpportunities(answers, scores);
  const golemanAnalytics = computeGolemanAnalytics(scores, answers);

  const formattedDate = new Date(completedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const sections: StandardReportSection[] = [
    {
      id: 'overview',
      orderLabel: '01',
      label: 'Painel',
      title: 'Painel de Inteligência Emocional · 5 Áreas de Daniel Goleman',
      subtitle: 'Comparativo direto de Autoconsciência, Autogestão, Automotivação, Empatia e Habilidades Sociais',
      icon: <RadarIcon className="w-4 h-4" />,
      accentColor: '#F43F5E',
      render: (ctx) => (
        <div className="space-y-6">
          {/* 1º Card (Topo Absoluto do Painel): Mapa Radar + Réguas Normativas */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-xs transition-colors space-y-6 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  Mapa Radar &amp; Réguas Normativas das 5 Áreas
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Modelo de Daniel Goleman (8 a 40 pts por área · Quanto maior a área preenchida, maior a presença habitual)
                </p>
              </div>
              <span className="text-xs font-mono text-rose-600 dark:text-rose-400 font-semibold tabular-nums shrink-0">
                {formattedDate} · ID {result.id.slice(0, 8)}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-center">
              <div className="lg:col-span-6 xl:col-span-5 min-w-0 flex flex-col items-center py-2 space-y-3">
                <RadarChart scores={scores} size={360} theme={ctx.isDark ? 'dark' : 'light'} />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center max-w-sm leading-relaxed">
                  Os 3 vértices superiores e laterais direitos refletem sua <strong>Competência Pessoal</strong> (Autoconsciência, Autogestão e Automotivação); os 2 vértices da esquerda representam sua <strong>Competência Social</strong> (Empatia e Habilidades Sociais).
                </p>
              </div>
              <div className="lg:col-span-6 xl:col-span-7 min-w-0 space-y-3.5">
                {DIMENSIONS_LIST.map((dim) => {
                  const s = scores[dim.id];
                  return <ScoreGauge key={dim.id} scoreItem={s} />;
                })}
              </div>
            </div>
          </div>

          {/* 2º Bloco (Logo Abaixo do Radar): 3 Cards de Destaque */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
              <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-1.5 uppercase tracking-wider text-[11px]">
                Competências em Destaque
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {comparison.highest
                  .map((h) => `${DIMENSIONS_LIST.find((d) => d.id === h.dimensionId)?.name ?? h.name} (${h.score}/40 - ${h.classification})`)
                  .join(', ')}.
                Comportamentos consolidados que servem como recursos estruturantes no seu dia a dia.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
              <span className="font-bold text-amber-700 dark:text-amber-400 block mb-1.5 uppercase tracking-wider text-[11px]">
                Áreas de Maior Atenção
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {comparison.lowest
                  .map((l) => `${DIMENSIONS_LIST.find((d) => d.id === l.dimensionId)?.name ?? l.name} (${l.score}/40 - ${l.classification})`)
                  .join(', ')}.
                Aspectos com maior oscilação sob pressão que demandam estratégias conscientes de regulação.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20">
              <span className="font-bold text-sky-700 dark:text-sky-400 block mb-1.5 uppercase tracking-wider text-[11px]">
                Estrutura Goleman (2 Eixos)
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                Competência Pessoal ({golemanAnalytics.personalAvgScore.toFixed(1)}/40) e Competência Social ({golemanAnalytics.socialAvgScore.toFixed(1)}/40) organizam as 5 áreas entre domínio interno e conexão com o outro.
              </p>
            </div>
          </div>

          {/* 3º Bloco: Explicações Individuais das 5 Áreas + Gráficos Complementares */}
          <GolemanAnalyticsCharts analytics={golemanAnalytics} />
        </div>
      ),
    },
    {
      id: 'dimensions',
      orderLabel: '02',
      label: '5 Dimensões',
      title: 'Análise Aprofundada das Cinco Dimensões',
      subtitle: 'Leitura interpretativa, metáforas educativas, preservação, expansão e aplicações práticas',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#FB923C',
      render: () => (
        <div className="space-y-6">
          {DIMENSIONS_LIST.map((dim) => {
            const s = scores[dim.id];
            const interp = INTERPRETATIONS[dim.id]?.[s.classification];
            const meta = METAPHORS[dim.id];
            const bandMeta = getBandMetadata(s.classification);
            const golemanDim = GOLEMAN_DIMENSIONS_FRAMEWORK[dim.id];

            return (
              <div
                key={dim.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs break-inside-avoid transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1 text-xs">
                      <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                        Área 0{dim.order}
                      </span>
                      <span className="text-slate-400 dark:text-slate-600">·</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {golemanDim.groupLabel}
                      </span>
                      <span className="text-slate-400 dark:text-slate-600">·</span>
                      <span className="text-slate-500 dark:text-slate-400 italic">
                        {meta.name} ({meta.tag})
                      </span>
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white">{dim.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Modelo Daniel Goleman: <strong>{golemanDim.golemanOriginalTerm}</strong> — “{golemanDim.coreQuestion}”
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`text-xs px-2.5 py-1 rounded-md border font-semibold ${bandMeta.badgeBg}`}>
                      {s.classification}
                    </span>
                    <span className="text-xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                      {s.score} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/ 40</span>
                    </span>
                  </div>
                </div>

                {/* Subcompetências de Goleman dentro da área */}
                <div className="mb-5 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {golemanDim.subcompetencies.map((sub) => (
                    <div
                      key={sub.name}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-1"
                    >
                      <span className="font-bold text-slate-900 dark:text-white block">{sub.name}</span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{sub.description}</p>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
                  <span className="font-semibold text-orange-600 dark:text-orange-400">
                    Metáfora Educativa ({meta.name}):
                  </span>{' '}
                  {meta.explanation}
                </div>

                <div className="mb-5">
                  <h5 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 font-bold">
                    O que o resultado sugere
                  </h5>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {interp?.oQueSugere}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 text-xs">
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                    <h6 className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      O que preservar
                    </h6>
                    <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                      {interp?.oQuePreservar.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                    <h6 className="font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-2 text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      O que desenvolver
                    </h6>
                    <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                      {interp?.oQueDesenvolver.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400 shrink-0">→</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mb-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-xs">
                  <h6 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-2.5">
                    Aplicações Práticas no Cotidiano
                  </h6>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="font-semibold text-orange-600 dark:text-orange-400 block mb-1">
                        Vida Pessoal &amp; Relações:
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {interp?.aplicacoesPraticas.pessoal}
                      </p>
                    </div>
                    <div>
                      <span className="font-semibold text-orange-600 dark:text-orange-400 block mb-1">
                        Ambiente Profissional &amp; Liderança:
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {interp?.aplicacoesPraticas.profissional}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-5 text-xs">
                  <h6 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-2">
                    Recomendações Práticas de Desenvolvimento
                  </h6>
                  <div className="space-y-1.5">
                    {interp?.recomendacoes.map((rec, rIdx) => (
                      <div key={rIdx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                        <span className="font-mono text-orange-600 dark:text-orange-400 font-bold shrink-0">
                          {rIdx + 1}.
                        </span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30">
                  <span className="font-mono text-[10px] uppercase font-bold text-orange-600 dark:text-orange-400 block mb-1">
                    Pergunta para sua Reflexão Estratégica
                  </span>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white italic">
                    “{interp?.perguntaReflexao}”
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: 'integrated',
      orderLabel: '03',
      label: 'Sinergias & Forças',
      title: 'Perfil Integrado, Forças & Oportunidades',
      subtitle: 'Dinâmica combinada intrapessoal × interpessoal e itens de maior e menor pontuação',
      icon: <GitMerge className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs transition-colors">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
              Perfil Integrado (Combinações Entre Dimensões)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              A Inteligência Emocional funciona na prática a partir do encontro entre o que acontece por dentro (Autoconsciência, Gestão e Automotivação) e o jeito como você lida com os outros (Empatia e Habilidades Sociais).
            </p>

            <div className="space-y-4">
              {integratedPairs.map((pair) => (
                <div
                  key={pair.id}
                  className="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-5 break-inside-avoid transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">{pair.title}</h5>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-orange-700 dark:text-orange-400 w-fit">
                      {pair.statusTag}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed mb-3">
                    {pair.analysis}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-700/60">
                    <div>
                      <strong className="text-slate-500 dark:text-slate-400 block mb-0.5">
                        Implicação Prática Observada:
                      </strong>
                      <span className="text-slate-700 dark:text-slate-300">{pair.practicalImplication}</span>
                    </div>
                    <div>
                      <strong className="text-orange-600 dark:text-orange-400 block mb-0.5">
                        Alavanca de Desenvolvimento:
                      </strong>
                      <span className="text-slate-700 dark:text-slate-300">{pair.developmentLever}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Forças e Oportunidades */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs transition-colors">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-5">
              Mapa de Forças e Oportunidades
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <h4 className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-xs">
                    Competências Percebidas (Forças Reais)
                  </h4>
                </div>
                <div className="space-y-2.5">
                  {insights.strengths.map((st) => (
                    <div
                      key={st.questionId}
                      className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          {canViewAudit ? `Questão ${st.questionId} · ${st.dimensionName}` : st.dimensionName}
                        </span>
                        {canViewAudit && (
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                            Nota {st.score}/5
                          </span>
                        )}
                      </div>
                      <p className="text-slate-900 dark:text-slate-200 font-medium italic mb-1">
                        “{st.text}”
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px]">{st.observation}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <h4 className="font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider text-xs">
                    Oportunidades de Desenvolvimento
                  </h4>
                </div>
                <div className="space-y-2.5">
                  {insights.opportunities.map((op) => (
                    <div
                      key={op.questionId}
                      className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400 font-semibold">
                          {canViewAudit ? `Questão ${op.questionId} · ${op.dimensionName}` : op.dimensionName}
                        </span>
                        {canViewAudit && (
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                            Nota {op.score}/5
                          </span>
                        )}
                      </div>
                      <p className="text-slate-900 dark:text-slate-200 font-medium italic mb-1">
                        “{op.text}”
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px]">{op.observation}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-2">
                Comportamentos para Observar Atentamente no Cotidiano:
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
                {insights.dailyBehaviorsToObserve.map((obs, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-orange-600 dark:text-orange-400 shrink-0 font-bold">•</span>
                    <span>{obs}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'pdi',
      orderLabel: '04',
      label: 'PDI & Metodologia',
      title: 'Plano de Desenvolvimento Individual (PDI) & Metodologia',
      subtitle: 'Plano prático de ação e fundamentação psicométrica do instrumento de Inteligência Emocional',
      icon: <Target className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: (ctx) => (
        <div className="space-y-6">
          <PDIPlan items={pdiItems} onUpdatePDIItem={onUpdatePDIItem} />

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-5 shadow-xs transition-colors">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
              <BookOpen className="w-4 h-4 text-rose-500" />
              <h4>Metodologia e Limitações do Instrumento (Daniel Goleman)</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(['pessoal', 'social'] as const).map((groupKey) => {
                const group = GOLEMAN_META_GROUPS[groupKey];
                return (
                  <div
                    key={group.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
                  >
                    <div className="font-bold text-slate-900 dark:text-white">{group.title}</div>
                    <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{group.subtitle}</div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{group.description}</p>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <p>
                <strong>Natureza de Autoavaliação:</strong> O Teste de Inteligência Emocional é um instrumento estruturado de autorrelato. Ele reflete a autopercepção habitual do respondente sobre suas condutas em momentos típicos e de pressão. Não constitui, em hipótese alguma, diagnóstico clínico, avaliação psiquiátrica ou instrumento psicométrico fechado com validação estatística populacional definitiva.
              </p>
              <p>
                <strong>Estrutura e Escala:</strong> O questionário é composto por 40 questões formuladas com base nos cinco domínios originais de Inteligência Emocional descritos por Daniel Goleman (<em>Emotional Intelligence</em>, 1995; <em>Working with Emotional Intelligence</em>, 1998), distribuídas em 5 dimensões com 8 questões cada (Autoconsciência, Autogestão / Gestão das Emoções, Automotivação, Empatia e Habilidades Sociais). Cada questão utiliza uma escala Likert de 1 (Nunca) a 5 (Sempre).
              </p>
              <p>
                <strong>Cálculo e Classificação:</strong> A pontuação de cada dimensão é obtida pela soma direta de suas oito respostas, resultando em um intervalo estrito de 8 a 40 pontos. Os parâmetros interpretativos adotados são: <em>8 a 14 pontos (Muito baixo)</em>, <em>15 a 20 pontos (Baixo)</em>, <em>21 a 27 pontos (Em desenvolvimento)</em>, <em>28 a 34 pontos (Alto)</em> e <em>35 a 40 pontos (Muito alto)</em>.
              </p>
              <p>
                <strong>Interpretação Ética dos Resultados:</strong> Uma pontuação baixa indica uma oportunidade de atenção e treino intencional, e nunca um defeito pessoal permanente. Da mesma forma, uma pontuação alta evidencia uma competência percebida com consistência, sem implicar infalibilidade em todas as situações da vida. Os resultados devem ser utilizados como mapa de autodesenvolvimento e reflexão contínua.
              </p>
            </div>
            {!ctx.isCompleteMode && canViewAudit && (onReviewAnswers || onOpenValidationModal) && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Inteligência Emocional (Daniel Goleman)
                </span>
                <div className="flex items-center gap-4">
                  {onReviewAnswers && (
                    <button
                      type="button"
                      onClick={onReviewAnswers}
                      className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold cursor-pointer"
                    >
                      Revisar Respostas
                    </button>
                  )}
                  {onOpenValidationModal && (
                    <button
                      type="button"
                      onClick={onOpenValidationModal}
                      className="text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
                    >
                      Auditar Critérios Matemáticos
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="ie"
      testName="IE — Inteligência Emocional"
      instrumentLabel="IE — Inteligência Emocional"
      reportSubtitle="Relatório Psicométrico Individual · 5 Dimensões"
      participantName={participantName || 'Participante'}
      generationDate={formattedDate}
      accentHex="#F43F5E"
      completeSubtitle="IE — Inteligência Emocional · Mapeamento em 5 Dimensões e PDI"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#F43F5E"
          participantName={participantName || 'Participante'}
          badgeText="Relatório Executivo de Inteligência Emocional"
          profileCode="IE · 40 Questões"
          profileTitle={participantRole ? `${participantRole} · Mapeamento 5D` : 'Mapeamento em Cinco Dimensões'}
          scoreBadges={DIMENSIONS_LIST.map((dim, idx) => {
            const s = scores[dim.id];
            return {
              label: dim.shortName,
              value: `${s.score}/40 (${s.classification})`,
              colorHex: DIM_BADGE_COLORS[idx % DIM_BADGE_COLORS.length],
            };
          })}
          rightVisualClassName="w-full lg:w-[54%] xl:w-[56%] min-w-0 flex justify-center lg:justify-end"
          rightVisual={<FiveAreasComparisonChart analytics={golemanAnalytics} variant="hero" />}
          summarySubtitle="RESUMO EXECUTIVO · MODELO DANIEL GOLEMAN (COMPETÊNCIA PESSOAL & SOCIAL)"
          summaryQuote={`Realizado em ${formattedDate} · Pessoal: ${golemanAnalytics.personalAvgScore.toFixed(1)}/40 | Social: ${golemanAnalytics.socialAvgScore.toFixed(1)}/40`}
          summaryText={`${comparison.summaryText} ${golemanAnalytics.narrative}`}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
