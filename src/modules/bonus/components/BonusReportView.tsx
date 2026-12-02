import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Compass,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Sparkles,
  Scale,
  ListChecks,
  Layers,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';
import type { BonusAssessmentResult, InstrumentCatalogEntry } from '../types/bonus';
import { getBonusInstrumentById } from '../data/catalog';
import { BonusCharts } from './BonusCharts';
import { BonusDossierModal } from './BonusDossierModal';

interface BonusReportViewProps {
  result: BonusAssessmentResult;
  onRetake?: () => void;
  onClose?: () => void;
}

export const BonusReportView: React.FC<BonusReportViewProps> = ({
  result,
  onRetake,
  onClose,
}) => {
  const [dossierEntry, setDossierEntry] = useState<InstrumentCatalogEntry | null>(null);
  const catalogEntry = useMemo(
    () => getBonusInstrumentById(result.instrumentId) || null,
    [result.instrumentId]
  );

  const isProf = result.library === 'professional';
  const accentHex = isProf ? '#0F766E' : '#D97706';

  const generationDate = useMemo(() => {
    try {
      return new Date(result.completedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return undefined;
    }
  }, [result.completedAt]);

  const heroBadges = useMemo(() => {
    const base = [
      {
        label: result.report.primaryMetricLabel,
        value: result.report.primaryMetricValue,
        colorHex: isProf ? '#0F766E' : '#D97706',
      },
    ];
    if (result.dimensions.length > 0 && result.dimensions.length <= 4) {
      result.dimensions.forEach((d) => {
        base.push({
          label: d.shortName,
          value: d.extra?.leftPct !== undefined ? `${d.extra.leftPct}%/${d.extra.rightPct}%` : `${d.score}/${d.maxScore}`,
          colorHex: '#4F46E5',
        });
      });
    } else if (result.chartType === 'via_ranking' && result.dimensions.length >= 3) {
      result.dimensions.slice(0, 3).forEach((d, idx) => {
        base.push({
          label: `${idx + 1}ª Força`,
          value: d.name,
          colorHex: '#059669',
        });
      });
    }
    return base.slice(0, 5);
  }, [result, isProf]);

  const sections: StandardReportSection[] = useMemo(
    () => [
      {
        id: 'painel',
        orderLabel: '01',
        label: 'Painel & Leitura',
        title: 'Painel Psicométrico, Leitura & Faixas Oficiais',
        subtitle:
          result.chartType === 'via_ranking'
            ? 'Ranking completo da 1ª à 24ª força de caráter, explicação prática e referência metodológica'
            : 'Gráfico quantitativo, leitura clara do resultado, subdomínios e faixas oficiais da metodologia',
        icon: <BarChart3 className="w-4 h-4" />,
        accentColor: accentHex,
        render: () => {
          const refBlock = result.report.methodologyReference;
          const domainBreakdown = result.report.domainBreakdown ?? [];
          const highlightedItems = result.report.highlightedItems ?? [];
          const explanation =
            result.report.respondentExplanation || result.report.whatItMeans;

          const getBandSurfaceClass = (
            tone: 'neutral' | 'positive' | 'caution' | 'alert',
            isCurrent?: boolean
          ) => {
            if (isCurrent) {
              switch (tone) {
                case 'alert':
                  return 'bg-rose-50/90 dark:bg-rose-950/35';
                case 'caution':
                  return 'bg-amber-50/90 dark:bg-amber-950/35';
                case 'positive':
                  return 'bg-emerald-50/90 dark:bg-emerald-950/35';
                default:
                  return 'bg-indigo-50/90 dark:bg-indigo-950/35';
              }
            }
            return 'bg-white dark:bg-slate-900';
          };

          const getToneTextClass = (
            tone?: 'neutral' | 'positive' | 'caution' | 'alert'
          ) => {
            switch (tone) {
              case 'alert':
                return 'text-rose-700 dark:text-rose-300';
              case 'caution':
                return 'text-amber-700 dark:text-amber-300';
              case 'positive':
                return 'text-emerald-700 dark:text-emerald-300';
              default:
                return 'text-slate-700 dark:text-slate-300';
            }
          };

          return (
            <div className="space-y-6">
              {result.isSimulatedExample && (
                <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-800/70 flex items-start gap-3">
                  <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      Relatório Exemplo de Demonstração (Layout & Métricas Oficiais)
                    </div>
                    <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                      Os dados abaixo simulam uma aplicação concluída com os escores, subescalas e faixas interpretativas oficiais deste instrumento para visualização completa do formato de relatório COMET, enquanto o questionário aguarda licença comercial ou validação psicométrica em PT-BR.
                    </p>
                  </div>
                </div>
              )}

              {/* Sentinel / Safety Alerts */}
              {result.report.sentinelAlerts.length > 0 && (
                <div className="space-y-3">
                  {result.report.sentinelAlerts.map((alert, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 flex items-start gap-3"
                    >
                      <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <div className="text-xs sm:text-sm font-black uppercase tracking-wide text-rose-800 dark:text-rose-200">
                          {alert.title}
                        </div>
                        <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200 leading-relaxed">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 1. Chart Card */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {catalogEntry?.chartTitle || result.instrumentTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {catalogEntry?.chartDescription || result.categoryLabel}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    {result.instrumentCode}
                  </span>
                </div>

                <BonusCharts
                  chartType={result.chartType}
                  dimensions={result.dimensions}
                  overallScore={result.overallScore}
                  overallLabel={result.overallLabel}
                  oejtsType={result.oejtsType}
                />

                {result.oejtsConsistencyNote && (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
                    <strong>Nota sobre clareza tipológica:</strong> {result.oejtsConsistencyNote}
                  </div>
                )}
              </div>

              {/* 2. Leitura Clara do Resultado (Linguagem para o avaliado + síntese técnica) */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Leitura Clara do Seu Resultado</span>
                  </div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                    {result.report.primaryMetricLabel}:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {result.report.primaryMetricValue}
                    </strong>
                  </span>
                </div>

                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {explanation}
                </p>

                {result.report.respondentExplanation &&
                  result.report.whatItMeans !== result.report.respondentExplanation && (
                    <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Enquadramento Técnico da Escala
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {result.report.whatItMeans}
                      </p>
                    </div>
                  )}
              </div>

              {/* 3. Raio-X por Subdomínios e Itens Pontuados */}
              {(domainBreakdown.length > 0 || highlightedItems.length > 0) && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
                  {domainBreakdown.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        <Layers className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                        <span>Raio-X por Subdomínios & Eixos Internos</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {domainBreakdown.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                                {item.label}
                              </span>
                              <span
                                className={`text-xs font-extrabold font-mono tabular-nums shrink-0 ${getToneTextClass(
                                  item.tone
                                )}`}
                              >
                                {item.scoreLabel}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {item.interpretation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {highlightedItems.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                        <ListChecks className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Itens de Maior Peso nas Suas Respostas</span>
                      </div>

                      <div className="divide-y divide-slate-200/80 dark:divide-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/50 dark:bg-slate-800/30">
                        {highlightedItems.map((hi, idx) => (
                          <div
                            key={idx}
                            className="p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span className="font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                                #{hi.order}
                              </span>
                              <div className="space-y-0.5 min-w-0">
                                <p className="text-slate-800 dark:text-slate-100 font-medium leading-snug">
                                  {hi.questionText}
                                </p>
                                {hi.note && (
                                  <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                                    {hi.note}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="sm:text-right shrink-0 pl-6 sm:pl-0">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {hi.answerLabel}
                              </span>
                              <span className="ml-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                ({hi.value} pt{hi.value === 1 ? '' : 's'})
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 4. Quadro Técnico & Faixas Oficiais da Metodologia */}
              {refBlock && (
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                      <Scale className="w-4 h-4" />
                      <span>Quadro Técnico & Faixas Oficiais da Metodologia</span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {refBlock.primaryAuthor}
                    </span>
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Construto Avaliado
                      </div>
                      <div className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                        {refBlock.construct}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Janela Temporal
                      </div>
                      <div className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                        {refBlock.timeframe}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Regra de Apuração
                      </div>
                      <div className="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                        {refBlock.scoringRule}
                      </div>
                    </div>
                  </div>

                  {/* Clinical Action Guidance */}
                  <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/70 space-y-1">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                      Conduta & Leitura Metodológica Recomendada
                    </div>
                    <p className="text-xs sm:text-sm text-teal-950 dark:text-teal-100 leading-relaxed">
                      {refBlock.clinicalAction}
                    </p>
                  </div>

                  {/* Official Cutoff Bands Table */}
                  {refBlock.cutoffBands.length > 0 && (
                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            <th className="py-2.5 px-3.5 whitespace-nowrap">Faixa / Corte</th>
                            <th className="py-2.5 px-3.5">Classificação Oficial</th>
                            <th className="py-2.5 px-3.5">Significado Metodológico</th>
                            <th className="py-2.5 px-3.5">Conduta Indicada</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                          {refBlock.cutoffBands.map((band, bIdx) => (
                            <tr
                              key={bIdx}
                              className={getBandSurfaceClass(band.tone, band.isCurrent)}
                            >
                              <td className="py-3 px-3.5 font-mono font-bold tabular-nums whitespace-nowrap text-slate-900 dark:text-white align-top">
                                <div>{band.range}</div>
                                {band.isCurrent && (
                                  <span className="mt-1 inline-block text-[10px] font-sans font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                                    • Faixa Atual
                                  </span>
                                )}
                              </td>
                              <td
                                className={`py-3 px-3.5 font-bold align-top ${getToneTextClass(
                                  band.tone
                                )}`}
                              >
                                {band.label}
                              </td>
                              <td className="py-3 px-3.5 text-slate-700 dark:text-slate-200 leading-relaxed align-top">
                                {band.meaning}
                              </td>
                              <td className="py-3 px-3.5 text-slate-600 dark:text-slate-300 leading-relaxed align-top">
                                {band.action}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Limitations Note */}
                  {refBlock.limitationsNote && (
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong className="text-slate-800 dark:text-slate-100">
                        Limites & Cuidados Psicométricos:
                      </strong>{' '}
                      {refBlock.limitationsNote}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: 'significado',
        orderLabel: '02',
        label: 'Significado & Traços',
        title: 'Leitura Interpretativa & Características Centrais',
        subtitle: 'O que este resultado indica e seus principais marcadores comportamentais',
        icon: <BookOpen className="w-4 h-4" />,
        accentColor: '#4F46E5',
        render: () => (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
                <span>O Que Este Resultado Significa</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {result.report.whatItMeans}
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                Principais Características Identificadas
              </h3>
              <ul className="space-y-2.5">
                {result.report.mainCharacteristics.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {result.professionalContext && (
              <div className="rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/70 p-4 sm:p-5 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                <div className="text-xs text-teal-900 dark:text-teal-200 space-y-0.5">
                  <div className="font-extrabold uppercase tracking-wider text-[11px]">
                    Aplicação Vinculada a Registro Profissional
                  </div>
                  <div>
                    Responsável: <strong>{result.professionalContext.professionalName}</strong> ·{' '}
                    Registro: <strong className="font-mono">{result.professionalContext.registryId}</strong>
                    {result.professionalContext.institution
                      ? ` · ${result.professionalContext.institution}`
                      : ''}
                  </div>
                </div>
              </div>
            )}
          </div>
        ),
      },
      {
        id: 'pratica',
        orderLabel: '03',
        label: 'Forças & Prática',
        title: 'Potenciais, Pontos de Atenção & Manifestação Prática',
        subtitle: 'Como esse perfil tende a aparecer no trabalho, nas relações e decisões',
        icon: <Compass className="w-4 h-4" />,
        accentColor: '#10B981',
        render: () => (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Strengths */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/60 p-5 sm:p-6 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Pontos Fortes & Recursos</span>
                </div>
                <ul className="space-y-2">
                  {result.report.strengths.map((s, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <span className="text-emerald-600 dark:text-emerald-400 font-black mt-0.5">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Attention Points */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/60 p-5 sm:p-6 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Pontos de Atenção & Cuidado</span>
                </div>
                <ul className="space-y-2">
                  {result.report.attentionPoints.map((a, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <span className="text-amber-600 dark:text-amber-400 font-black mt-0.5">•</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Practical Appearances */}
            {result.report.practicalAppearances.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  Como Tende a Aparecer na Prática
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {result.report.practicalAppearances.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5"
                    >
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {item.domain}
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ),
      },
      {
        id: 'desenvolvimento',
        orderLabel: '04',
        label: 'Desenvolvimento & Base',
        title: 'Recomendações Práticas & Metodologia Científica',
        subtitle: 'Diretrizes de evolução, limites éticos e referência bibliográfica',
        icon: <TrendingUp className="w-4 h-4" />,
        accentColor: '#6366F1',
        render: () => (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3">
              <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                Caminhos de Desenvolvimento & Conduta
              </h3>
              <ul className="space-y-2.5">
                {result.report.howToDevelop.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-md bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {(result.report.professionalDisclaimer || result.report.referralNote) && (
              <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-5 space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Nota Ética & Critério de Encaminhamento
                </div>
                {result.report.professionalDisclaimer && (
                  <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                    {result.report.professionalDisclaimer}
                  </p>
                )}
                {result.report.referralNote && (
                  <p className="text-xs text-amber-800 dark:text-amber-300 pt-2 border-t border-amber-200/70 dark:border-amber-800/50">
                    <strong>Orientação:</strong> {result.report.referralNote}
                  </p>
                )}
              </div>
            )}

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Lastro Metodológico & Direitos de Uso
                </span>
                {catalogEntry && (
                  <button
                    type="button"
                    onClick={() => setDossierEntry(catalogEntry)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer transition-colors print:hidden"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Abrir Dossiê Técnico Completo</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {result.report.methodologyFooter}
              </p>
            </div>
          </div>
        ),
      },
    ],
    [result, catalogEntry, accentHex]
  );

  return (
    <StandardReportShell
      testId={result.cometTestId}
      testName={result.instrumentCode}
      instrumentLabel={result.instrumentTitle}
      reportSubtitle={`${result.categoryLabel} · Biblioteca Bônus COMET`}
      participantName={result.participantName}
      generationDate={generationDate}
      accentHex={accentHex}
      completeSubtitle={`${result.instrumentTitle} · ${result.categoryLabel}`}
      pdfFileNamePrefix={`Relatorio_${result.instrumentCode.replace(/[^a-zA-Z0-9]/g, '_')}`}
      onRetake={onRetake}
      onClose={onClose}
      footerLabel={`Relatório ${result.instrumentCode} · Assessment COMET`}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex={accentHex}
          participantName={result.participantName}
          profileCode={result.oejtsType || result.instrumentCode}
          profileTitle={result.report.headlineResult}
          scoreBadges={heroBadges}
          summarySubtitle={result.report.primaryMetricLabel}
          summaryQuote={result.instrumentTitle}
          summaryText={result.report.finalSummary}
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                <span>Resumo Quantitativo</span>
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {result.report.primaryMetricValue}
                </span>
              </div>

              {result.dimensions.length > 0 ? (
                <div className="space-y-2">
                  {result.dimensions.slice(0, 5).map((d) => {
                    const displayVal =
                      d.extra?.leftPct !== undefined
                        ? `${d.extra.leftPct}% / ${d.extra.rightPct}%`
                        : `${d.score}/${d.maxScore} (${d.percentage}%)`;
                    const barPct =
                      d.extra?.leftPct !== undefined
                        ? Math.max(d.extra.leftPct, d.extra.rightPct ?? 50)
                        : d.percentage;
                    return (
                      <div key={d.dimensionId} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-100">
                            {d.name}
                          </span>
                          <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                            {displayVal}
                          </span>
                        </div>
                        <StandardPrecisionRuler
                          value={barPct}
                          accentColor={accentHex}
                          ticks={[25, 50, 75]}
                          size="sm"
                        />
                      </div>
                    );
                  })}
                  {result.dimensions.length > 5 && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                      Top 5 de {result.dimensions.length} dimensões · gráfico completo na Aba 1
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 py-1">
                  <div className="text-center space-y-1">
                    <div
                      className="text-3xl font-black font-mono tabular-nums"
                      style={{ color: accentHex }}
                    >
                      {result.report.primaryMetricValue}
                    </div>
                    {result.overallLabel && (
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {result.overallLabel}
                      </div>
                    )}
                  </div>
                  {result.report.domainBreakdown && result.report.domainBreakdown.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-white/10">
                      {result.report.domainBreakdown.slice(0, 3).map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {item.label}
                          </span>
                          <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                            {item.scoreLabel}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          }
        />
      )}
      sections={sections}
      extraModals={
        <BonusDossierModal
          entry={dossierEntry}
          onClose={() => setDossierEntry(null)}
        />
      }
    />
  );
};
