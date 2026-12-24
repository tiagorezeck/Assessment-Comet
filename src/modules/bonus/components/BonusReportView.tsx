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
  GitCompareArrows,
  Briefcase,
  HeartHandshake,
  ArrowRight,
  Award,
  Heart,
  Users,
} from 'lucide-react';
import type { CompletedTestRecord } from '../../../types/auth';
import { getStoredTests } from '../../auth/authStore';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';
import {
  toCometBonusTestId,
  type BonusAssessmentResult,
  type InstrumentCatalogEntry,
} from '../types/bonus';
import { formatBonusDisplayTitle, getBonusInstrumentById } from '../data/catalog';
import {
  analyzeViaVirtueBalanceAndSynergies,
  computeViaVirtueSummaries,
  interpretVirtueInProfile,
} from '../data/viaVirtues';
import {
  MBTI40_ANALYSES,
  MBTI40_DIMENSIONS_META,
  MBTI40_PROFILES,
} from '../data/mbti40Data';
import { getMbtiCompleteProfile } from '../data/mbtiCompleteProfiles';
import { analyzeCrossMethodResults } from '../engine/crossMethodEngine';
import {
  getChartReadingGuide,
  synthesizeWeightedResponsesParagraph,
  enrichCharacteristics,
  enrichStrengthsAndAttention,
  enrichDevelopmentSteps,
  getEnrichedFinalSummary,
} from '../engine/reportEnricher';
import { BonusCharts, CrossMethodComparisonVisual } from './BonusCharts';
import { BonusDossierModal } from './BonusDossierModal';
import { DONS_INSTRUMENT_ID } from '../data/donsEspirituaisData';
import { DonsEspirituaisReportView } from './DonsEspirituaisReportView';

interface BonusReportViewProps {
  result: BonusAssessmentResult;
  allTestsByType?: Record<string, CompletedTestRecord>;
  onSelectBonusRecord?: (record: CompletedTestRecord) => void;
  onRetake?: () => void;
  onClose?: () => void;
}

export const BonusReportView: React.FC<BonusReportViewProps> = ({
  result,
  allTestsByType,
  onSelectBonusRecord,
  onRetake,
  onClose,
}) => {
  const [dossierEntry, setDossierEntry] = useState<InstrumentCatalogEntry | null>(null);
  const [switchedResult, setSwitchedResult] = useState<BonusAssessmentResult | null>(null);
  const activeResult = switchedResult || result;

  const catalogEntry = useMemo(
    () => getBonusInstrumentById(activeResult.instrumentId) || null,
    [activeResult.instrumentId]
  );

  const resolvedTestsByType = useMemo(() => {
    if (allTestsByType && Object.keys(allTestsByType).length > 0) {
      return allTestsByType;
    }
    const stored = getStoredTests();
    const map: Record<string, CompletedTestRecord> = {};
    const participantMatches = stored.filter(
      (r) => !activeResult.participantName || r.participantName === activeResult.participantName
    );
    const pool = participantMatches.length > 0 ? participantMatches : stored;
    pool.forEach((rec) => {
      if (!map[rec.testType]) {
        map[rec.testType] = rec;
      }
    });
    return map;
  }, [allTestsByType, activeResult.participantName]);

  const isDonsEspirituais = activeResult.instrumentId === DONS_INSTRUMENT_ID;

  const crossInsights = useMemo(
    () =>
      analyzeCrossMethodResults(resolvedTestsByType, activeResult.instrumentId).filter((ins) =>
        ins.instrumentIds.includes(activeResult.instrumentId)
      ),
    [resolvedTestsByType, activeResult.instrumentId]
  );

  const mbti40Detail = useMemo(() => {
    if (
      activeResult.instrumentId !== 'inst:mbti40:v1' &&
      activeResult.instrumentId !== 'inst:oejts12:v1'
    ) {
      return null;
    }
    const code = (activeResult.oejtsType || 'ENTP').trim().toUpperCase();
    return {
      code,
      profile: MBTI40_PROFILES[code] || MBTI40_PROFILES.ENTP,
      analysis: MBTI40_ANALYSES[code] || MBTI40_ANALYSES.ENTP,
      complete: getMbtiCompleteProfile(code),
    };
  }, [activeResult.instrumentId, activeResult.oejtsType]);

  const handleOpenSibling = (instrumentId: string) => {
    const rec = resolvedTestsByType[toCometBonusTestId(instrumentId)];
    if (!rec || !rec.bonusResult) return;
    if (onSelectBonusRecord) {
      onSelectBonusRecord(rec);
    } else {
      setSwitchedResult(rec.bonusResult);
    }
  };

  const isProf = activeResult.library === 'professional';
  const accentHex = isProf ? '#0F766E' : '#D97706';

  const generationDate = useMemo(() => {
    try {
      return new Date(activeResult.completedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return undefined;
    }
  }, [activeResult.completedAt]);

  const viaVirtueData = useMemo(() => {
    if (activeResult.chartType !== 'via_ranking' || activeResult.dimensions.length === 0) {
      return null;
    }
    const virtues =
      activeResult.viaVirtues && activeResult.viaVirtues.length === 6
        ? activeResult.viaVirtues
        : computeViaVirtueSummaries(activeResult.dimensions);
    const balance = analyzeViaVirtueBalanceAndSynergies(
      activeResult.dimensions,
      virtues
    );
    return { virtues, balance };
  }, [activeResult.chartType, activeResult.viaVirtues, activeResult.dimensions]);

  const heroBadges = useMemo(() => {
    const base = [
      {
        label: activeResult.report.primaryMetricLabel,
        value: activeResult.report.primaryMetricValue,
        colorHex: isProf ? '#0F766E' : '#D97706',
      },
    ];
    if (activeResult.dimensions.length > 0 && activeResult.dimensions.length <= 4) {
      activeResult.dimensions.forEach((d) => {
        base.push({
          label: d.shortName,
          value: d.extra?.leftPct !== undefined ? `${d.extra.leftPct}%/${d.extra.rightPct}%` : `${d.score}/${d.maxScore}`,
          colorHex: '#4F46E5',
        });
      });
    } else if (viaVirtueData && activeResult.dimensions.length >= 3) {
      base.push({
        label: 'Equilíbrio',
        value: `${viaVirtueData.balance.balanceClassification} (${viaVirtueData.balance.spreadPct} p.p.)`,
        colorHex: '#4F46E5',
      });
      activeResult.dimensions.slice(0, 3).forEach((d, idx) => {
        base.push({
          label: `${idx + 1}ª Força`,
          value: `${d.shortName} (${d.score}/20)`,
          colorHex: '#059669',
        });
      });
    }
    return base.slice(0, 5);
  }, [activeResult, isProf, viaVirtueData]);

  const sections: StandardReportSection[] = useMemo(
    () => [
      {
        id: 'painel',
        orderLabel: '01',
        label: 'Painel & Gráficos',
        title: 'Painel Psicométrico, Gráficos & Faixas Oficiais',
        subtitle:
          activeResult.chartType === 'via_ranking'
            ? 'Mapa das 6 Virtudes Universais, 24 forças agrupadas (1º–24º), leitura visual e referência metodológica'
            : 'Gráficos quantitativos, guia de leitura das escalas, inter-relação entre métodos e faixas oficiais',
        icon: <BarChart3 className="w-4 h-4" />,
        accentColor: accentHex,
        render: () => {
          const refBlock = activeResult.report.methodologyReference;
          const chartGuide = getChartReadingGuide(activeResult, catalogEntry);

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
              {activeResult.blockBatteryMeta && (
                <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200 dark:border-indigo-800/70 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        {activeResult.blockBatteryMeta.batteryTitle} · Bloco{' '}
                        {activeResult.blockBatteryMeta.blockOrder} de{' '}
                        {activeResult.blockBatteryMeta.totalBlocks}
                      </span>
                    </div>
                    <p className="text-xs text-indigo-900 dark:text-indigo-200">
                      Este instrumento faz parte de uma bateria em blocos concluída em sequência e já está inter-relacionado abaixo.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                    {activeResult.blockBatteryMeta.peerInstrumentIds.map((peerId) => {
                      const peerEntry = getBonusInstrumentById(peerId);
                      const isCurrent = peerId === activeResult.instrumentId;
                      if (!peerEntry) return null;
                      return (
                        <button
                          key={peerId}
                          type="button"
                          disabled={isCurrent}
                          onClick={() => handleOpenSibling(peerId)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                            isCurrent
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700 hover:bg-indigo-100 cursor-pointer'
                          }`}
                        >
                          {peerEntry.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeResult.isSimulatedExample && (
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
              {activeResult.report.sentinelAlerts.length > 0 && (
                <div className="space-y-3">
                  {activeResult.report.sentinelAlerts.map((alert, idx) => (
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
                      {catalogEntry?.chartTitle || activeResult.instrumentTitle}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {catalogEntry?.chartDescription || activeResult.categoryLabel}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                    {activeResult.instrumentCode}
                  </span>
                </div>

                <BonusCharts
                  chartType={activeResult.chartType}
                  dimensions={activeResult.dimensions}
                  viaVirtues={viaVirtueData?.virtues}
                  overallScore={activeResult.overallScore}
                  overallLabel={activeResult.overallLabel}
                  oejtsType={activeResult.oejtsType}
                />

                {activeResult.oejtsConsistencyNote && (
                  <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
                    <strong>Nota sobre clareza tipológica:</strong> {activeResult.oejtsConsistencyNote}
                  </div>
                )}
              </div>

              {/* 1B. Como Ler os Gráficos & Escalas */}
              <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    <BookOpen className="w-4 h-4" />
                    <span>{chartGuide.title}</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    {chartGuide.scaleDirection}
                  </span>
                </div>

                <ul className="space-y-2">
                  {chartGuide.keyLandmarks.map((mark, mIdx) => (
                    <li
                      key={mIdx}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-md bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {mIdx + 1}
                      </span>
                      <span>{mark}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium leading-relaxed pt-2 border-t border-slate-200/80 dark:border-slate-800">
                  {chartGuide.howToRead}
                </p>
              </div>

              {/* 1C. Cross-Method Synthesis & Inter-Relation Card */}
              {crossInsights.length > 0 && (
                <div className="space-y-4">
                  {crossInsights.map((insight) => {
                    const badgeStyle =
                      insight.convergenceLevel === 'alta'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : insight.convergenceLevel === 'divergente'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                        : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30';

                    return (
                      <div
                        key={insight.id}
                        className="rounded-2xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/25 border border-indigo-200/80 dark:border-indigo-800/70 p-5 sm:p-6 shadow-xs space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                              <GitCompareArrows className="w-4 h-4" />
                              <span>Análise Cruzada & Inter-Relação entre Métodos</span>
                            </div>
                            <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                              {insight.clusterTitle}
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {insight.subtitle}
                            </p>
                          </div>

                          <span className={`px-3 py-1 rounded-xl border text-[11px] font-extrabold ${badgeStyle}`}>
                            {insight.convergenceLabel}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                          {insight.summary}
                        </p>

                        {insight.axisComparisons && insight.axisComparisons.length > 0 && (
                          <CrossMethodComparisonVisual comparisons={insight.axisComparisons} />
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/70 space-y-2">
                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Pontos de Convergência e Nuance
                            </div>
                            <ul className="space-y-1.5">
                              {insight.findings.map((f, fIdx) => (
                                <li
                                  key={fIdx}
                                  className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2 leading-relaxed"
                                >
                                  <span className="text-indigo-600 dark:text-indigo-400 font-black">•</span>
                                  <span>{f}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 flex flex-col justify-between gap-3">
                            <div className="space-y-1">
                              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                                Síntese Prática do Cruzamento
                              </div>
                              <p className="text-xs text-emerald-950 dark:text-emerald-100 leading-relaxed">
                                {insight.practicalTakeaway}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                              {insight.instrumentIds
                                .filter((id) => id !== activeResult.instrumentId)
                                .map((peerId) => {
                                  const peerEntry = getBonusInstrumentById(peerId);
                                  if (!peerEntry) return null;
                                  return (
                                    <button
                                      key={peerId}
                                      type="button"
                                      onClick={() => handleOpenSibling(peerId)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                                    >
                                      <span>Abrir {peerEntry.code}</span>
                                      <ArrowRight className="w-3 h-3" />
                                    </button>
                                  );
                                })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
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
        title: 'Leitura Interpretativa, Subdomínios & Traços Centrais',
        subtitle: 'O que este resultado revela no dia a dia e o significado de cada marcador identificado',
        icon: <BookOpen className="w-4 h-4" />,
        accentColor: '#4F46E5',
        render: () => {
          const explanation =
            activeResult.report.respondentExplanation || activeResult.report.whatItMeans;
          const storedBreakdown = activeResult.report.domainBreakdown ?? [];
          const domainBreakdown =
            viaVirtueData &&
            (!storedBreakdown.length ||
              !storedBreakdown[0].label.includes('Virtude'))
              ? viaVirtueData.virtues.map((v) => ({
                  label: `${v.rank}ª Virtude · ${v.name} (${v.strengthCount} forças)`,
                  scoreLabel: `${v.meanScore.toFixed(1)}/20 · ${v.meanPercentage}%`,
                  interpretation: interpretVirtueInProfile(v, activeResult.dimensions),
                  tone: (v.rank <= 2 || v.meanPercentage >= 65
                    ? 'positive'
                    : 'neutral') as 'positive' | 'neutral',
                }))
              : storedBreakdown;

          const getSubdomainToneText = (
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

          const weightedSynthesisParagraph =
            synthesizeWeightedResponsesParagraph(activeResult);
          const enrichedTraits = enrichCharacteristics(activeResult);

          return (
            <div className="space-y-6">
              {/* Leitura Clara & Enquadramento Técnico (movidos do Painel) */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    <Sparkles className="w-4 h-4" />
                    <span>Leitura Clara do Seu Resultado</span>
                  </div>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                    {activeResult.report.primaryMetricLabel}:{' '}
                    <strong className="text-slate-900 dark:text-white">
                      {activeResult.report.primaryMetricValue}
                    </strong>
                  </span>
                </div>

                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  {explanation}
                </p>

                {activeResult.report.respondentExplanation &&
                  activeResult.report.whatItMeans !== activeResult.report.respondentExplanation && (
                    <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Enquadramento Técnico da Escala
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {activeResult.report.whatItMeans}
                      </p>
                    </div>
                  )}
              </div>

              {/* Enciclopédia Completa do Tipo Psicológico (Visão Geral, Características e Descrição Abrangente) */}
              {mbti40Detail && (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                      <div className="space-y-0.5">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          Visão Geral do Perfil · {mbti40Detail.code}
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                          {mbti40Detail.complete.archetypeTitle}
                        </h3>
                      </div>
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        {mbti40Detail.complete.populationPct} · “{mbti40Detail.analysis.lema}”
                      </div>
                    </div>
                    <div className="space-y-3">
                      {mbti40Detail.complete.visaoGeral.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      <BookOpen className="w-4 h-4" />
                      <span>Características de Personalidade ({mbti40Detail.code})</span>
                    </div>
                    <div className="space-y-3">
                      {mbti40Detail.complete.caracteristicasPersonalidade.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                      <Users className="w-4 h-4" />
                      <span>Descrição Abrangente (Trabalho, Liderança & Convivência)</span>
                    </div>
                    <div className="space-y-3">
                      {mbti40Detail.complete.descricaoAbrangente.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Raio-X por Subdomínios e Síntese Narrativa das Respostas (substitui lista Q&A bruta) */}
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
                              className={`text-xs font-extrabold font-mono tabular-nums shrink-0 ${getSubdomainToneText(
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

                <div
                  className={`space-y-2.5 ${
                    domainBreakdown.length > 0
                      ? 'pt-4 border-t border-slate-200/80 dark:border-slate-800'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    <ListChecks className="w-4 h-4" />
                    <span>Síntese Prática das Suas Respostas no Dia a Dia</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {weightedSynthesisParagraph}
                  </p>
                </div>
              </div>

              {/* Principais Características Identificadas com explicação leiga abaixo de cada item */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                <div className="space-y-0.5">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    Principais Características Identificadas
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Cada marcador abaixo traz sua pontuação e o que ele representa na rotina prática
                  </p>
                </div>

                <ul className="space-y-3">
                  {enrichedTraits.map((trait, idx) => (
                    <li
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums">
                            {idx + 1}
                          </span>
                          <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                            {trait.title}
                          </span>
                        </div>
                        {(trait.scoreLabel || trait.bandLabel) && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {trait.scoreLabel && (
                              <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                                {trait.scoreLabel}
                              </span>
                            )}
                            {trait.bandLabel && (
                              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                                {trait.bandLabel}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pl-7">
                        {trait.explanation}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {activeResult.professionalContext && (
                <div className="rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/70 p-4 sm:p-5 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-teal-900 dark:text-teal-200 space-y-0.5">
                    <div className="font-extrabold uppercase tracking-wider text-[11px]">
                      Aplicação Vinculada a Registro Profissional
                    </div>
                    <div>
                      Responsável: <strong>{activeResult.professionalContext.professionalName}</strong> ·{' '}
                      Registro: <strong className="font-mono">{activeResult.professionalContext.registryId}</strong>
                      {activeResult.professionalContext.institution
                        ? ` · ${activeResult.professionalContext.institution}`
                        : ''}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: 'pratica',
        orderLabel: '03',
        label: 'Forças & Prática',
        title: 'Potenciais, Pontos de Atenção & Manifestação Prática',
        subtitle: 'Como esse perfil tende a aparecer no trabalho, nas relações e decisões, explicado de forma clara',
        icon: <Compass className="w-4 h-4" />,
        accentColor: '#10B981',
        render: () => {
          const enrichedStrengths = enrichStrengthsAndAttention(
            activeResult.report.strengths,
            'strength',
            activeResult
          );
          const enrichedAttention = enrichStrengthsAndAttention(
            activeResult.report.attentionPoints,
            'attention',
            activeResult
          );

          return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Strengths */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-900/60 p-5 sm:p-6 shadow-xs space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Pontos Fortes & Recursos</span>
                </div>
                <ul className="space-y-3">
                  {enrichedStrengths.map((item, idx) => (
                    <li
                      key={idx}
                      className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1"
                    >
                      <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        <span className="text-emerald-600 dark:text-emerald-400 font-black">•</span>
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-3.5">
                        {item.explanation}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Attention Points */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-900/60 p-5 sm:p-6 shadow-xs space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Pontos de Atenção & Cuidado</span>
                </div>
                <ul className="space-y-3">
                  {enrichedAttention.map((item, idx) => (
                    <li
                      key={idx}
                      className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 space-y-1"
                    >
                      <div className="flex items-start gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        <span className="text-amber-600 dark:text-amber-400 font-black">•</span>
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pl-3.5">
                        {item.explanation}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Practical Appearances (for non-MBTI instruments; MBTI uses the full 7-area grid below) */}
            {!mbti40Detail && activeResult.report.practicalAppearances.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  Como Tende a Aparecer na Prática
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {activeResult.report.practicalAppearances.map((item, idx) => (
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

            {/* Complete MBTI / OEJTS Profile Encyclopedia: 7 Life Areas, Motivators, Leadership, Careers & Relationships */}
            {mbti40Detail && (
              <div className="space-y-6">
                {/* 7 Áreas da Vida (sem truncamento) */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                      Mapa Completo nas 7 Áreas da Vida ({mbti40Detail.code})
                    </div>
                    <span className="text-xs italic text-slate-500 dark:text-slate-400">
                      “{mbti40Detail.analysis.lema}”
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {MBTI40_DIMENSIONS_META.map((dimMeta) => {
                      const dInfo = mbti40Detail.analysis.dimensoes[dimMeta.id];
                      if (!dInfo) return null;
                      return (
                        <div
                          key={dimMeta.id}
                          className="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-2.5"
                        >
                          <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{dimMeta.icone}</span>
                            <span>{dimMeta.titulo}</span>
                          </div>
                          <div className="space-y-1.5">
                            {dInfo.analise.map((pText, pIdx) => (
                              <p
                                key={pIdx}
                                className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                              >
                                {pText}
                              </p>
                            ))}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/60 text-[11px]">
                            <div className="space-y-1">
                              <div className="font-bold text-emerald-700 dark:text-emerald-400">
                                Facilidades:
                              </div>
                              <ul className="space-y-0.5 text-slate-600 dark:text-slate-300">
                                {dInfo.positivos.map((pos, idx) => (
                                  <li key={idx}>• {pos}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="space-y-1">
                              <div className="font-bold text-amber-700 dark:text-amber-400">
                                Cuidados:
                              </div>
                              <ul className="space-y-0.5 text-slate-600 dark:text-slate-300">
                                {dInfo.negativos.map((neg, idx) => (
                                  <li key={idx}>• {neg}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Motivadores no Trabalho (10 itens) */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      <Award className="w-4 h-4" />
                      <span>Motivadores no Trabalho ({mbti40Detail.code})</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Para {mbti40Detail.code}, realização profissional significa atuar em um ambiente que:
                    </p>
                  </div>
                  <ol className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {mbti40Detail.complete.motivadoresTrabalho.map((mot, idx) => (
                      <li
                        key={idx}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                      >
                        <span className="font-mono font-black text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{mot}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Contribuição, Liderança e Desenvolvimento */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                    <Briefcase className="w-4 h-4" />
                    <span>Contribuição, Liderança e Desenvolvimento Profissional</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5">
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        Contribuição à Equipe
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {mbti40Detail.complete.contribuicaoLideranca.contribuicaoEquipe}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5">
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        Estilo de Liderança
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {mbti40Detail.complete.contribuicaoLideranca.estiloLideranca}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/50 space-y-1.5">
                      <div className="text-xs font-black text-amber-800 dark:text-amber-300">
                        Desafios Profissionais
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {mbti40Detail.complete.contribuicaoLideranca.desafiosProfissionais}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1.5">
                      <div className="text-xs font-black text-emerald-800 dark:text-emerald-300">
                        Recomendações Práticas
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        {mbti40Detail.complete.contribuicaoLideranca.recomendacoes}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Profissões Indicadas por Área */}
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      <Briefcase className="w-4 h-4" />
                      <span>Profissões Indicadas por Área ({mbti40Detail.code})</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Áreas de destaque: {mbti40Detail.profile.areas} · Afinidade direta: {mbti40Detail.analysis.carreiras.join(', ')}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {mbti40Detail.complete.profissoesPorCategoria.map((cat, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5"
                      >
                        <div className="text-xs font-black text-slate-900 dark:text-white">
                          {cat.categoria}
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                          {cat.lista.join(' · ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Amor, Relacionamentos & Combinações */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      <Heart className="w-4 h-4" />
                      <span>Amor e Relacionamentos</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {mbti40Detail.complete.amorRelacionamentos.visaoAmor}
                    </p>
                    <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs">
                      <div>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          Qualidades no amor:
                        </span>{' '}
                        <span className="text-slate-700 dark:text-slate-200 leading-relaxed">
                          {mbti40Detail.complete.amorRelacionamentos.qualidadesAmor}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-amber-700 dark:text-amber-400">
                          Desafios no amor:
                        </span>{' '}
                        <span className="text-slate-700 dark:text-slate-200 leading-relaxed">
                          {mbti40Detail.complete.amorRelacionamentos.desafiosAmor}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                        {mbti40Detail.complete.amorRelacionamentos.fechamentoAmor}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-3.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                      <HeartHandshake className="w-4 h-4" />
                      <span>Combinações Amorosas e Curiosidades</span>
                    </div>
                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white">
                          Afinidades & Dinâmica Entre Tipos
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                          {mbti40Detail.complete.combinacoesCuriosidades.afinidadesAmorosas}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <div>
                          <div className="font-bold text-emerald-700 dark:text-emerald-400">
                            Afinidade natural elevada:
                          </div>
                          <div className="font-mono font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                            {mbti40Detail.analysis.compatibilidade.altas.join(' · ')}
                          </div>
                        </div>
                        <div>
                          <div className="font-bold text-amber-700 dark:text-amber-400">
                            Pedem mais ajuste de diálogo:
                          </div>
                          <div className="font-mono font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                            {mbti40Detail.analysis.compatibilidade.desafios.join(' · ')}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                        <div className="font-bold text-slate-900 dark:text-white">
                          Traços Característicos & Curiosidades
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                          {mbti40Detail.complete.combinacoesCuriosidades.tracosCaracteristicos}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6-Virtue Synergies & Balance (IPIP-VIA-R) */}
            {viaVirtueData && viaVirtueData.balance.synergyPairs.length > 0 && (
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    <Sparkles className="w-4 h-4" />
                    <span>Sinergias Cruzadas & Equilíbrio entre as 6 Virtudes</span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300">
                    {viaVirtueData.balance.balanceClassification} · amplitude{' '}
                    {viaVirtueData.balance.spreadPct} p.p.
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {viaVirtueData.balance.synergyPairs.map((syn, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5"
                    >
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        {syn.title}
                      </div>
                      <div className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {syn.virtuesLabel}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {syn.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          );
        },
      },
      {
        id: 'desenvolvimento',
        orderLabel: '04',
        label: 'Desenvolvimento & Base',
        title: 'Recomendações Práticas & Metodologia Científica',
        subtitle: 'Diretrizes de evolução, condutas explicadas, limites éticos e referência bibliográfica',
        icon: <TrendingUp className="w-4 h-4" />,
        accentColor: '#6366F1',
        render: () => {
          const enrichedSteps = enrichDevelopmentSteps(
            activeResult.report.howToDevelop,
            activeResult
          );

          return (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  Caminhos de Desenvolvimento & Conduta
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Orientações práticas fundamentadas na metodologia deste instrumento e no seu resultado atual
                </p>
              </div>
              <ul className="space-y-3">
                {enrichedSteps.map((step, idx) => (
                  <li
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2"
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-md bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                        {step.title}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed pl-7">
                      {step.explanation}
                    </p>
                    <div className="pl-7 pt-1 text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
                      Como aplicar: <span className="font-normal text-slate-600 dark:text-slate-300">{step.practicalAction}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {(activeResult.report.professionalDisclaimer || activeResult.report.referralNote) && (
              <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-5 space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  Nota Ética & Critério de Encaminhamento
                </div>
                {activeResult.report.professionalDisclaimer && (
                  <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                    {activeResult.report.professionalDisclaimer}
                  </p>
                )}
                {activeResult.report.referralNote && (
                  <p className="text-xs text-amber-800 dark:text-amber-300 pt-2 border-t border-amber-200/70 dark:border-amber-800/50">
                    <strong>Orientação:</strong> {activeResult.report.referralNote}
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer transition-colors print:hidden whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Abrir Dossiê Técnico Completo</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeResult.report.methodologyFooter}
              </p>
            </div>
          </div>
          );
        },
      },
    ],
    [activeResult, catalogEntry, accentHex, viaVirtueData, crossInsights, mbti40Detail]
  );

  const officialInstrumentTitle = formatBonusDisplayTitle(
    activeResult.instrumentCode,
    activeResult.instrumentTitle
  );

  if (isDonsEspirituais) {
    return (
      <DonsEspirituaisReportView
        result={activeResult}
        catalogEntry={catalogEntry}
        onRetake={onRetake}
        onClose={onClose}
      />
    );
  }

  return (
    <StandardReportShell
      testId={activeResult.cometTestId}
      testName={activeResult.instrumentCode}
      instrumentLabel={officialInstrumentTitle}
      reportSubtitle={`${activeResult.categoryLabel} · Biblioteca Bônus COMET`}
      participantName={activeResult.participantName}
      generationDate={generationDate}
      accentHex={accentHex}
      completeSubtitle={`${officialInstrumentTitle} · ${activeResult.categoryLabel}`}
      pdfFileNamePrefix={`Relatorio_${activeResult.instrumentCode.replace(/[^a-zA-Z0-9]/g, '_')}`}
      onRetake={onRetake}
      onClose={onClose}
      footerLabel={`Relatório ${activeResult.instrumentCode} · Assessment COMET`}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex={accentHex}
          participantName={activeResult.participantName}
          profileCode={activeResult.oejtsType || activeResult.instrumentCode}
          profileTitle={
            mbti40Detail
              ? mbti40Detail.complete.archetypeTitle
              : activeResult.report.headlineResult
          }
          scoreBadges={heroBadges}
          summarySubtitle={activeResult.report.primaryMetricLabel}
          summaryQuote={officialInstrumentTitle}
          summaryText={getEnrichedFinalSummary(activeResult)}
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/15 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                <span>Resumo Quantitativo</span>
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {activeResult.report.primaryMetricValue}
                </span>
              </div>

              {viaVirtueData ? (
                <div className="space-y-2">
                  {viaVirtueData.virtues.map((v) => (
                    <div key={v.virtueId} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {v.rank}ª · {v.name}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                          {v.meanScore.toFixed(1)}/20 ({v.meanPercentage}%)
                        </span>
                      </div>
                      <StandardPrecisionRuler
                        value={v.meanPercentage}
                        accentColor={v.accentHex}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  ))}
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                    6 Virtudes Universais (média 4–20 e %) · 24 forças agrupadas na Aba 1
                  </div>
                </div>
              ) : activeResult.dimensions.length > 0 ? (
                <div className="space-y-2">
                  {activeResult.dimensions.slice(0, 5).map((d) => {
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
                  {activeResult.dimensions.length > 5 && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                      Top 5 de {activeResult.dimensions.length} dimensões · gráfico completo na Aba 1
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
                      {activeResult.report.primaryMetricValue}
                    </div>
                    {activeResult.overallLabel && (
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {activeResult.overallLabel}
                      </div>
                    )}
                  </div>
                  {activeResult.report.domainBreakdown && activeResult.report.domainBreakdown.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-white/10">
                      {activeResult.report.domainBreakdown.slice(0, 3).map((item, idx) => (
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
