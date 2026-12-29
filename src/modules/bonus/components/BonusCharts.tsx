import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Cell,
  Legend,
} from 'recharts';
import { StandardPrecisionRuler, StandardBipolarRuler } from '../../../components/report-standard';
import type {
  ChartType,
  ComputedDimensionScore,
  ComputedViaVirtueSummary,
  CrossMethodAxisComparison,
} from '../types/bonus';
import { ViaVirtuesChart } from './ViaVirtuesChart';

interface BonusChartsProps {
  chartType: ChartType;
  dimensions: ComputedDimensionScore[];
  viaVirtues?: ComputedViaVirtueSummary[];
  overallScore?: number;
  overallLabel?: string;
  oejtsType?: string;
  isCompact?: boolean;
}

function getToneAccentHex(tone?: 'neutral' | 'positive' | 'caution' | 'alert'): string {
  switch (tone) {
    case 'positive':
      return '#10B981';
    case 'caution':
      return '#F59E0B';
    case 'alert':
      return '#F43F5E';
    default:
      return '#4F46E5';
  }
}

function getToneBadgeClass(tone?: 'neutral' | 'positive' | 'caution' | 'alert'): string {
  switch (tone) {
    case 'positive':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
    case 'caution':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
    case 'alert':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';
    default:
      return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700';
  }
}

/**
 * Custom SVG 2x2 Clinical Quadrant for PHQ-4 (GAD-2 Anxiety 0–6 vs PHQ-2 Depression 0–6)
 */
const Phq4QuadrantSvg: React.FC<{ anx: number; dep: number }> = ({ anx, dep }) => {
  const padL = 40;
  const padB = 34;
  const padT = 18;
  const padR = 18;
  const w = 300;
  const h = 210;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const toX = (val: number) => padL + (Math.min(6, Math.max(0, val)) / 6) * innerW;
  const toY = (val: number) => padT + innerH - (Math.min(6, Math.max(0, val)) / 6) * innerH;
  const cutX = toX(3);
  const cutY = toY(3);
  const dotX = toX(anx);
  const dotY = toY(dep);

  return (
    <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
      <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
        <span>Mapa 2×2 · Ansiedade (GAD-2) × Depressão (PHQ-2)</span>
        <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
          Corte ≥ 3 por eixo
        </span>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full max-w-md mx-auto h-auto"
        role="img"
        aria-label="Quadrante clínico PHQ-4 comparando GAD-2 e PHQ-2"
      >
        {/* Q3: Low/Low (Bottom-Left) */}
        <rect
          x={padL}
          y={cutY}
          width={cutX - padL}
          height={padT + innerH - cutY}
          fill="#10B981"
          fillOpacity={0.12}
        />
        {/* Q4: High Anxiety only (Bottom-Right) */}
        <rect
          x={cutX}
          y={cutY}
          width={padL + innerW - cutX}
          height={padT + innerH - cutY}
          fill="#F59E0B"
          fillOpacity={0.14}
        />
        {/* Q2: High Depression only (Top-Left) */}
        <rect
          x={padL}
          y={padT}
          width={cutX - padL}
          height={cutY - padT}
          fill="#F59E0B"
          fillOpacity={0.14}
        />
        {/* Q1: Dual Positive (Top-Right) */}
        <rect
          x={cutX}
          y={padT}
          width={padL + innerW - cutX}
          height={cutY - padT}
          fill="#F43F5E"
          fillOpacity={0.16}
        />

        {/* Border box */}
        <rect
          x={padL}
          y={padT}
          width={innerW}
          height={innerH}
          fill="none"
          stroke="currentColor"
          className="text-slate-300 dark:text-slate-600"
          strokeWidth={1.2}
        />

        {/* Cutoff crosshairs at 3 */}
        <line
          x1={cutX}
          y1={padT}
          x2={cutX}
          y2={padT + innerH}
          stroke="#F59E0B"
          strokeDasharray="4 3"
          strokeWidth={1.5}
        />
        <line
          x1={padL}
          y1={cutY}
          x2={padL + innerW}
          y2={cutY}
          stroke="#F59E0B"
          strokeDasharray="4 3"
          strokeWidth={1.5}
        />

        {/* Quadrant corner micro-labels */}
        <text x={padL + 6} y={padT + innerH - 8} fontSize="8.5" fill="#059669" fontWeight="700">
          Estável (&lt;3 / &lt;3)
        </text>
        <text x={cutX + 6} y={padT + innerH - 8} fontSize="8.5" fill="#D97706" fontWeight="700">
          Foco Ansiedade
        </text>
        <text x={padL + 6} y={padT + 14} fontSize="8.5" fill="#D97706" fontWeight="700">
          Foco Depressão
        </text>
        <text x={cutX + 6} y={padT + 14} fontSize="8.5" fill="#E11D48" fontWeight="700">
          Dupla Atenção (≥3)
        </text>

        {/* Axis labels */}
        <text
          x={padL + innerW / 2}
          y={h - 6}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="currentColor"
          className="text-slate-600 dark:text-slate-300"
        >
          GAD-2 Ansiedade ({anx}/6)
        </text>
        <text
          x={13}
          y={padT + innerH / 2}
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="currentColor"
          className="text-slate-600 dark:text-slate-300"
          transform={`rotate(-90 13 ${padT + innerH / 2})`}
        >
          PHQ-2 Depressão ({dep}/6)
        </text>

        {/* Current point marker */}
        <circle cx={dotX} cy={dotY} r={10} fill="#4F46E5" fillOpacity={0.22} />
        <circle cx={dotX} cy={dotY} r={5.5} fill="#4F46E5" stroke="#ffffff" strokeWidth={2} />
      </svg>
    </div>
  );
};

/**
 * Comparative Recharts Visual for Cross-Method Synthesis Cards
 */
export const CrossMethodComparisonVisual: React.FC<{
  comparisons: CrossMethodAxisComparison[];
}> = ({ comparisons }) => {
  if (!comparisons || comparisons.length === 0) return null;

  const data = comparisons.map((c) => ({
    name: c.label,
    metodoA: c.methodAPercent,
    metodoB: c.methodBPercent,
    labelA: `${c.methodALabel}: ${c.methodAValue}`,
    labelB: `${c.methodBLabel}: ${c.methodBValue}`,
  }));

  const firstA = comparisons[0]?.methodALabel || 'Método A';
  const firstB = comparisons[0]?.methodBLabel || 'Método B';

  return (
    <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <span>Comparativo Percentual Lado a Lado</span>
        <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
          Escala normalizada 0–100%
        </span>
      </div>
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
            <Tooltip
              formatter={(
                value,
                key,
                item: { payload?: { labelA?: string; labelB?: string } }
              ) => [
                `${value ?? 0}% (${key === 'metodoA' ? item?.payload?.labelA : item?.payload?.labelB})`,
                key === 'metodoA' ? firstA : firstB,
              ]}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #cbd5e1',
                fontSize: '12px',
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', fontWeight: 700 }}
              formatter={(val) => (val === 'metodoA' ? firstA : firstB)}
            />
            <Bar dataKey="metodoA" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={36} />
            <Bar dataKey="metodoB" fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const BonusCharts: React.FC<BonusChartsProps> = ({
  chartType,
  dimensions,
  viaVirtues,
  overallScore,
  overallLabel,
  oejtsType,
  isCompact = false,
}) => {
  // 1. OEJTS-12 Bipolar Bars + Radar Balance
  if (chartType === 'oejts_bipolar' || chartType === 'mbti40_profile') {
    const isMbti40 = chartType === 'mbti40_profile';
    const radarData = dimensions.map((d) => ({
      axis: d.shortName,
      forcaDominante: Math.max(d.extra?.leftPct ?? 50, d.extra?.rightPct ?? 50),
      equilibrio: 50,
    }));

    return (
      <div className="space-y-4">
        {oejtsType && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-black text-sm tracking-widest tabular-nums">
                {oejtsType}
              </span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {isMbti40
                  ? 'Tipo Psicológico Resultante (MBTI-40 · Escala Likert -3 a +3)'
                  : 'Código Tipológico Predominante (4 Dicotomias OEJTS 1.2)'}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Equilíbrio percentual por polo
            </span>
          </div>
        )}

        <div className={`grid grid-cols-1 ${!isCompact ? 'lg:grid-cols-5' : ''} gap-4 items-stretch`}>
          <div className={`${!isCompact ? 'lg:col-span-3' : ''} space-y-3`}>
            {dimensions.map((d) => {
              const leftPct = d.extra?.leftPct ?? 50;
              const rightPct = d.extra?.rightPct ?? 50;
              const leftPole = d.extra?.leftPole || d.shortName.split('/')[0] || 'Polo A';
              const rightPole = d.extra?.rightPole || d.shortName.split('/')[1] || 'Polo B';
              const rightDominant = rightPct >= leftPct;

              return (
                <div
                  key={d.dimensionId}
                  className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {leftPole}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                        {leftPct}%
                      </span>
                    </div>

                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                      {d.shortName} · {d.extra?.clarity || 'Moderada'}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
                        {rightPct}%
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {rightPole}
                      </span>
                    </div>
                  </div>

                  <StandardBipolarRuler
                    position={rightPct}
                    leftColor="#4F46E5"
                    rightColor="#F59E0B"
                    accentColor={rightDominant ? '#F59E0B' : '#4F46E5'}
                  />
                </div>
              );
            })}
          </div>

          {!isCompact && radarData.length === 4 && (
            <div className="lg:col-span-2 p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 flex flex-col justify-between">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 text-center">
                Clareza da Preferência por Eixo (50–100%)
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="56%" margin={{ top: 14, right: 16, bottom: 14, left: 16 }}>
                    <PolarGrid strokeOpacity={0.35} />
                    <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10, fontWeight: 700 }} tickLine={false} />
                    <PolarRadiusAxis angle={30} domain={[40, 100]} tick={{ fontSize: 9 }} />
                    <Radar
                      name="Linha Neutra (50%)"
                      dataKey="equilibrio"
                      stroke="#94A3B8"
                      fill="#94A3B8"
                      fillOpacity={0.12}
                    />
                    <Radar
                      name="Intensidade (%)"
                      dataKey="forcaDominante"
                      stroke={isMbti40 ? '#D97706' : '#4F46E5'}
                      fill={isMbti40 ? '#F59E0B' : '#4F46E5'}
                      fillOpacity={0.32}
                    />
                    <Tooltip formatter={(val) => `${val ?? 0}%`} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="text-[10px] text-center text-slate-500 dark:text-slate-400">
                Quanto mais próximo do centro (50%), maior sua flexibilidade entre os dois polos.
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. IPIP-VIA-R 6 Universal Virtues + 24 Character Strengths
  if (chartType === 'via_ranking') {
    return (
      <ViaVirtuesChart
        dimensions={dimensions}
        viaVirtues={viaVirtues}
        isCompact={isCompact}
      />
    );
  }

  // 3. Dedicated Visuals: Neuro Quadrant, Mean Zones (CBI/WHOQOL), Locus Triad, Brief COPE Clusters, BIS/BAS, DASS-21, PCL-5, PHQ-4
  if (
    chartType === 'bis_bas_bars' ||
    chartType === 'dass_subscales' ||
    chartType === 'pcl5_clusters' ||
    chartType === 'phq4_dual' ||
    chartType === 'neuro_quadrant' ||
    chartType === 'mean_zones' ||
    chartType === 'locus_triad' ||
    chartType === 'cope_clusters'
  ) {
    const radarOrBarData = dimensions.map((d) => ({
      name: d.shortName,
      pct: d.percentage,
      score: d.score,
      max: d.maxScore,
      fill: getToneAccentHex(d.bandTone),
    }));

    const phq4Anx =
      dimensions.find((d) => d.dimensionId === 'anxiety' || d.dimensionId === 'phq4-anxiety')
        ?.score ?? 0;
    const phq4Dep =
      dimensions.find((d) => d.dimensionId === 'depression' || d.dimensionId === 'phq4-depression')
        ?.score ?? 0;

    // 2x2 Quadrant for Neurotemperamento (Impulso & Sensibilidade)
    const renderNeuroQuadrantSvg = () => {
      if (chartType !== 'neuro_quadrant' || dimensions.length < 2) return null;
      const d0 = dimensions[0];
      const d1 = dimensions[1];
      const d2 = dimensions[2];
      const isSens = d0.dimensionId.startsWith('sens-');
      const xVal = isSens ? (d1?.percentage ?? 50) : (d1?.percentage ?? d0.percentage);
      const yVal = isSens ? Math.round(((d0.percentage ?? 50) + (d2?.percentage ?? 50)) / 2) : (d2?.percentage ?? d0.percentage);

      const padL = 42;
      const padB = 34;
      const padT = 18;
      const padR = 18;
      const w = 310;
      const h = 210;
      const innerW = w - padL - padR;
      const innerH = h - padT - padB;
      const toX = (p: number) => padL + (Math.min(100, Math.max(0, p)) / 100) * innerW;
      const toY = (p: number) => padT + innerH - (Math.min(100, Math.max(0, p)) / 100) * innerH;
      const midX = toX(50);
      const midY = toY(50);
      const dotX = toX(xVal);
      const dotY = toY(yVal);

      return (
        <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <span>
              {isSens
                ? 'Mapa 2×2 · Captação de Sutilezas × Sobrecarga / Limiar Sensorial'
                : 'Mapa 2×2 · Prontidão Motora × Espontaneidade vs. Planejamento'}
            </span>
            <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
              {xVal}% / {yVal}%
            </span>
          </div>

          <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-md mx-auto h-auto" role="img" aria-label="Quadrante Neurotemperamental">
            <rect x={padL} y={midY} width={midX - padL} height={padT + innerH - midY} fill="#10B981" fillOpacity={0.11} />
            <rect x={midX} y={midY} width={padL + innerW - midX} height={padT + innerH - midY} fill="#4F46E5" fillOpacity={0.12} />
            <rect x={padL} y={padT} width={midX - padL} height={midY - padT} fill="#F59E0B" fillOpacity={0.12} />
            <rect x={midX} y={padT} width={padL + innerW - midX} height={midY - padT} fill="#8B5CF6" fillOpacity={0.14} />

            <rect x={padL} y={padT} width={innerW} height={innerH} fill="none" stroke="currentColor" className="text-slate-300 dark:text-slate-600" strokeWidth={1.2} />
            <line x1={midX} y1={padT} x2={midX} y2={padT + innerH} stroke="#94A3B8" strokeDasharray="4 3" strokeWidth={1.2} />
            <line x1={padL} y1={midY} x2={padL + innerW} y2={midY} stroke="#94A3B8" strokeDasharray="4 3" strokeWidth={1.2} />

            <text x={padL + 6} y={padT + innerH - 8} fontSize="8" fill="#059669" fontWeight="700">
              {isSens ? 'Firme e Pragmático' : 'Metódico e Contido'}
            </text>
            <text x={midX + 6} y={padT + innerH - 8} fontSize="8" fill="#4338CA" fontWeight="700">
              {isSens ? 'Empatia com Resistência' : 'Rápido e Focado'}
            </text>
            <text x={padL + 6} y={padT + 14} fontSize="8" fill="#B45309" fontWeight="700">
              {isSens ? 'Sensível a Ambiente' : 'Planejamento Oscilante'}
            </text>
            <text x={midX + 6} y={padT + 14} fontSize="8" fill="#6D28D9" fontWeight="700">
              {isSens ? 'Alta Profundidade Sensorial' : 'Espontâneo e Ágil'}
            </text>

            <text x={padL + innerW / 2} y={h - 6} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="currentColor" className="text-slate-600 dark:text-slate-300">
              {isSens ? `Sutilezas & Empatia (${xVal}%)` : `Prontidão Motora (${xVal}%)`}
            </text>
            <text x={13} y={padT + innerH / 2} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="currentColor" className="text-slate-600 dark:text-slate-300" transform={`rotate(-90 13 ${padT + innerH / 2})`}>
              {isSens ? `Sobrecarga/Limiar (${yVal}%)` : `Espontaneidade (${yVal}%)`}
            </text>

            <circle cx={dotX} cy={dotY} r={10} fill="#4F46E5" fillOpacity={0.22} />
            <circle cx={dotX} cy={dotY} r={5.5} fill="#4F46E5" stroke="#FFFFFF" strokeWidth={2} />
          </svg>
        </div>
      );
    };

    return (
      <div className="space-y-4">
        {!isCompact && chartType === 'phq4_dual' && (
          <Phq4QuadrantSvg anx={phq4Anx} dep={phq4Dep} />
        )}

        {!isCompact && chartType === 'neuro_quadrant' && renderNeuroQuadrantSvg()}

        {!isCompact && chartType !== 'phq4_dual' && dimensions.length >= 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1 text-center">
                {chartType === 'mean_zones'
                  ? 'Radar de Domínios (Escala 0–100)'
                  : chartType === 'locus_triad'
                  ? 'Tríade de Lócus de Controle (%)'
                  : chartType === 'cope_clusters'
                  ? 'Repertório de Enfrentamento (%)'
                  : 'Perfil Dimensional Comparado (0–100% da Escala)'}
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarOrBarData} outerRadius="56%" margin={{ top: 14, right: 16, bottom: 14, left: 16 }}>
                    <PolarGrid strokeOpacity={0.35} />
                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 9.5, fontWeight: 700 }} tickLine={false} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 9 }} />
                    <Radar
                      name="Intensidade (%)"
                      dataKey="pct"
                      stroke="#4F46E5"
                      fill="#4F46E5"
                      fillOpacity={0.32}
                    />
                    <Tooltip formatter={(val) => `${val ?? 0}%`} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1 text-center">
                {chartType === 'mean_zones'
                  ? 'Comparativo por Domínio (0–100)'
                  : 'Comparativo por Subescala (% da Amplitude)'}
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={radarOrBarData} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} unit="%" />
                    <Tooltip
                      formatter={(
                        val,
                        _k,
                        item: { payload?: { score?: number; max?: number } }
                      ) => [
                        `${val ?? 0}% (${item?.payload?.score ?? 0}/${item?.payload?.max ?? 0})`,
                        'Escore',
                      ]}
                    />
                    <Bar dataKey="pct" radius={[6, 6, 0, 0]} maxBarSize={40}>
                      {radarOrBarData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {!isCompact && chartType === 'bis_bas_bars' && dimensions.length === 2 && (
          <div className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={radarOrBarData} layout="vertical" margin={{ top: 6, right: 20, left: 20, bottom: 6 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fontWeight: 700 }} />
                  <Tooltip formatter={(val) => `${val ?? 0}%`} />
                  <Bar dataKey="pct" radius={[0, 6, 6, 0]} maxBarSize={26}>
                    {radarOrBarData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {dimensions.map((d) => (
            <div
              key={d.dimensionId}
              className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {d.name}
                  </div>
                  {chartType === 'pcl5_clusters' &&
                    typeof d.extra?.clusterPositiveCount === 'number' && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Itens com gravidade ≥ 2 (moderada ou superior):{' '}
                        <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                          {d.extra.clusterPositiveCount}
                        </strong>
                      </div>
                    )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {d.bandLabel && (
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${getToneBadgeClass(
                        d.bandTone
                      )}`}
                    >
                      {d.bandLabel}
                    </span>
                  )}
                  <span className="text-xs sm:text-sm font-mono font-black tabular-nums text-slate-900 dark:text-white">
                    {d.score}
                    <span className="text-slate-400 font-semibold">/{d.maxScore}</span>
                  </span>
                </div>
              </div>

              <StandardPrecisionRuler
                value={d.percentage}
                accentColor={getToneAccentHex(d.bandTone)}
                ticks={[25, 50, 75]}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4. Count threshold / Severity bar / Scale gauge
  const primary = dimensions[0];
  const scoreDisplay = overallScore ?? primary?.score ?? 0;
  const maxDisplay = primary?.maxScore ?? 100;
  const minDisplay = primary?.minScore ?? 0;
  const pct =
    primary?.percentage ??
    Math.round(((scoreDisplay - minDisplay) / Math.max(1, maxDisplay - minDisplay)) * 100);
  const labelDisplay = overallLabel || primary?.bandLabel || 'Resultado Calculado';
  const tone = primary?.bandTone || 'neutral';

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {primary?.name || 'Escore Global'}
            </div>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                {scoreDisplay}
              </span>
              <span className="text-sm font-bold text-slate-400 tabular-nums">
                / {maxDisplay} {minDisplay > 0 ? `(mín. ${minDisplay})` : ''}
              </span>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold ${getToneBadgeClass(
              tone
            )}`}
          >
            {tone === 'alert' || tone === 'caution' ? (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{labelDisplay}</span>
          </div>
        </div>

        {/* SVG Segmented Severity Band Thermometer */}
        <div className="pt-1">
          <svg
            viewBox="0 0 400 34"
            className="w-full h-auto"
            role="img"
            aria-label="Termômetro visual de faixas da escala"
          >
            <rect x="0" y="10" width="120" height="10" rx="4" fill="#10B981" fillOpacity="0.35" />
            <rect x="122" y="10" width="98" height="10" fill="#6366F1" fillOpacity="0.3" />
            <rect x="222" y="10" width="98" height="10" fill="#F59E0B" fillOpacity="0.38" />
            <rect x="322" y="10" width="78" height="10" rx="4" fill="#F43F5E" fillOpacity="0.4" />
            <circle
              cx={Math.max(8, Math.min(392, (pct / 100) * 400))}
              cy="15"
              r="7.5"
              fill={getToneAccentHex(tone)}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
          </svg>
        </div>

        <StandardPrecisionRuler
          value={pct}
          accentColor={getToneAccentHex(tone)}
          ticks={[25, 50, 75]}
          scaleLabels={[
            { label: String(minDisplay), align: 'left' },
            { label: `${pct}% da amplitude da escala`, align: 'center' },
            { label: String(maxDisplay), align: 'right' },
          ]}
        />
      </div>

      {dimensions.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {dimensions.map((d) => (
            <div
              key={d.dimensionId}
              className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
            >
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {d.name}
              </span>
              <span className="text-xs font-mono font-black tabular-nums text-slate-900 dark:text-white">
                {d.score}/{d.maxScore}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
