import React from 'react';
import { GolemanMetaAnalysis } from '../data/golemanFramework';

interface FiveAreasComparisonChartProps {
  analytics: GolemanMetaAnalysis;
  variant?: 'hero' | 'panel';
}

export const FiveAreasComparisonChart: React.FC<FiveAreasComparisonChartProps> = ({
  analytics,
  variant = 'hero',
}) => {
  const isHero = variant === 'hero';
  const toBarHeightPct = (score: number) => Math.max(14, Math.min(100, ((score - 8) / 32) * 100));
  const highThresholdPct = ((28 - 8) / 32) * 100; // 62.5% (28 pts)
  const devThresholdPct = ((21 - 8) / 32) * 100;  // 40.6% (21 pts)

  return (
    <div
      className={
        isHero
          ? 'w-full bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-white/15 rounded-2xl p-4 sm:p-5 space-y-3.5 text-slate-900 dark:text-white'
          : 'w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 space-y-4 text-slate-900 dark:text-white'
      }
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-200/80 dark:border-white/10 pb-2.5">
        <div>
          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white tracking-tight">
            As 5 Áreas de Daniel Goleman (8–40 pts)
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-300">
            Comparativo direto entre os 5 pilares medidos nas 40 questões
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-rose-600 dark:text-rose-300 font-semibold shrink-0">
          <span>Média {analytics.overallMeanScore.toFixed(1)}/40</span>
          <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">·</span>
          <span>Pessoal {analytics.personalPct}%</span>
          <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">·</span>
          <span>Social {analytics.socialPct}%</span>
        </div>
      </div>

      {/* Column Plot Area */}
      <div className={`relative ${isHero ? 'h-44 sm:h-48 pt-3' : 'h-56 sm:h-60 pt-4'} pb-0.5`}>
        {/* Reference lines */}
        <div
          className="absolute inset-x-0 border-t border-dashed border-emerald-500/55 pointer-events-none z-0 flex justify-end"
          style={{ bottom: `${highThresholdPct}%` }}
        >
          <span className="text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-300 -translate-y-4 bg-slate-50/95 dark:bg-slate-900/90 px-1 rounded tabular-nums">
            Alto ≥ 28
          </span>
        </div>
        <div
          className="absolute inset-x-0 border-t border-dashed border-amber-500/45 pointer-events-none z-0 flex justify-end"
          style={{ bottom: `${devThresholdPct}%` }}
        >
          <span className="text-[10px] font-mono text-amber-700 dark:text-amber-300 -translate-y-4 bg-slate-50/95 dark:bg-slate-900/90 px-1 rounded tabular-nums">
            Base ≥ 21
          </span>
        </div>

        <div className="relative z-10 grid grid-cols-5 gap-1.5 sm:gap-3 h-full items-end">
          {analytics.fiveAreasComparison.map((area) => {
            const heightPct = toBarHeightPct(area.score);
            const isPessoal = area.group === 'pessoal';
            const barGradient = isPessoal
              ? 'from-rose-500 to-orange-400'
              : 'from-sky-500 to-emerald-400';

            return (
              <div
                key={area.dimensionId}
                className="h-full flex flex-col items-center justify-end gap-1"
              >
                <div className="text-center leading-none">
                  <span className="block text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-300 tabular-nums mb-0.5">
                    #{area.rank}
                  </span>
                  <span className="text-xs sm:text-sm font-black font-mono text-slate-900 dark:text-white tabular-nums">
                    {area.score}
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    /40
                  </span>
                </div>

                <div
                  className={`w-full ${
                    isHero ? 'max-w-[52px]' : 'max-w-[68px]'
                  } flex-1 flex items-end bg-slate-200/75 dark:bg-slate-800/80 rounded-t-lg overflow-hidden border border-slate-200 dark:border-white/10`}
                >
                  <div
                    className={`w-full rounded-t-md bg-gradient-to-t ${barGradient} transition-all duration-500 flex items-start justify-center pt-1`}
                    style={{ height: `${heightPct}%` }}
                  >
                    <span className="text-[10px] font-bold font-mono text-white tabular-nums drop-shadow-xs">
                      {area.percentage}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* X-Axis Area Labels */}
      <div className="grid grid-cols-5 gap-1 sm:gap-2.5 pt-2 border-t border-slate-200/80 dark:border-white/10 text-center">
        {analytics.fiveAreasComparison.map((area) => (
          <div key={area.dimensionId} className="min-w-0 space-y-0.5">
            <span className="block text-[10px] sm:text-[11px] font-bold text-slate-900 dark:text-white leading-tight break-words">
              {area.shortName}
            </span>
            <span className="block text-[10px] font-medium text-slate-600 dark:text-slate-300 leading-tight">
              {area.classification}
            </span>
          </div>
        ))}
      </div>

      {/* Subtle Axis Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-rose-500 to-orange-400 inline-block" />
            <span>Competência Pessoal</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-sky-500 to-emerald-400 inline-block" />
            <span>Competência Social</span>
          </span>
        </div>
        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
          8 questões por área
        </span>
      </div>
    </div>
  );
};
