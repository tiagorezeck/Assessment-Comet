import React from 'react';
import { Award, AlertTriangle, ShieldCheck } from 'lucide-react';
import { StandardPrecisionRuler, StandardBipolarRuler } from '../../../components/report-standard';
import type { ChartType, ComputedDimensionScore } from '../types/bonus';

interface BonusChartsProps {
  chartType: ChartType;
  dimensions: ComputedDimensionScore[];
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

export const BonusCharts: React.FC<BonusChartsProps> = ({
  chartType,
  dimensions,
  overallScore,
  overallLabel,
  oejtsType,
  isCompact = false,
}) => {
  // 1. OEJTS-12 Bipolar Bars
  if (chartType === 'oejts_bipolar') {
    return (
      <div className="space-y-4">
        {oejtsType && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-black text-sm tracking-widest tabular-nums">
                {oejtsType}
              </span>
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Código Tipológico Predominante (4 Dicotomias OEJTS 1.2)
              </span>
            </div>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Equilíbrio percentual por polo
            </span>
          </div>
        )}

        <div className="space-y-3">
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
                    {d.name} · {d.extra?.clarity || 'Moderada'}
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
      </div>
    );
  }

  // 2. IPIP-VIA-R 24 Character Strengths Ranking
  if (chartType === 'via_ranking') {
    const visible = isCompact ? dimensions.slice(0, 10) : dimensions;
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {visible.map((d, idx) => {
            const rank = d.extra?.rank ?? idx + 1;
            const isTop5 = rank <= 5;
            const isBottom5 = rank >= 20;
            return (
              <div
                key={d.dimensionId}
                className={`p-3 rounded-xl border transition-colors ${
                  isTop5
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/70'
                    : isBottom5
                    ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/60'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg text-[11px] font-black tabular-nums flex items-center justify-center shrink-0 ${
                        isTop5
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {rank}º
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {d.name}
                    </span>
                    {isTop5 && (
                      <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <span className="text-xs font-mono font-bold tabular-nums text-slate-700 dark:text-slate-200 shrink-0">
                    {d.score}/{d.maxScore}
                  </span>
                </div>
                <StandardPrecisionRuler
                  value={d.percentage}
                  accentColor={isTop5 ? '#10B981' : isBottom5 ? '#64748B' : '#4F46E5'}
                  size="sm"
                />
              </div>
            );
          })}
        </div>
        {isCompact && dimensions.length > 10 && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
            Exibindo Top 10 de {dimensions.length} forças. O ranking integral de 1º a 24º lugar está disponível nas abas detalhadas.
          </p>
        )}
      </div>
    );
  }

  // 3. Multi-bar charts: BIS/BAS, DASS-21, PCL-5 Clusters, PHQ-4 Dual
  if (
    chartType === 'bis_bas_bars' ||
    chartType === 'dass_subscales' ||
    chartType === 'pcl5_clusters' ||
    chartType === 'phq4_dual'
  ) {
    return (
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
