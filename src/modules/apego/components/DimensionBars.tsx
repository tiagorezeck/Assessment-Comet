import React from 'react';
import { DimensionId, DIMENSOES_META } from '../data/assessmentData';
import { StandardPrecisionRuler } from '../../../components/report-standard';

interface DimensionBarsProps {
  medias: Record<DimensionId, number>;
}

export const DimensionBars: React.FC<DimensionBarsProps> = ({ medias }) => {
  const getLevel = (score: number, dim: DimensionId) => {
    if (score >= 3.4) {
      return {
        tag: 'Elevado',
        colorClass:
          dim === 'ANXIETY'
            ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60'
            : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60',
      };
    }
    if (score <= 2.6) {
      return {
        tag: 'Baixo',
        colorClass:
          dim === 'ANXIETY'
            ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60'
            : 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60',
      };
    }
    return {
      tag: 'Moderado',
      colorClass: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800',
    };
  };

  const dimensions: DimensionId[] = ['DEPEND', 'ANXIETY', 'CLOSE'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {dimensions.map((dimKey) => {
        const meta = DIMENSOES_META[dimKey];
        const score = medias[dimKey] ?? 3;
        // Percentage from 1.0 -> 5.0 scale: (score - 1) / 4 * 100
        const percentage = Math.max(0, Math.min(100, ((score - 1) / 4) * 100));
        const level = getLevel(score, dimKey);

        return (
          <div
            key={dimKey}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between"
          >
            <div>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                    {meta.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{meta.subtitle}</p>
                </div>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded ${level.colorClass} shrink-0`}
                >
                  {level.tag}
                </span>
              </div>

              {/* Score Display */}
              <div className="flex items-baseline gap-2 my-4">
                <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                  {score.toFixed(2)}
                </span>
                <span className="text-sm text-slate-400 dark:text-slate-500 font-mono">/ 5.00</span>
              </div>

              {/* Régua de Precisão */}
              <div className="mb-4">
                <StandardPrecisionRuler
                  value={percentage}
                  accentColor={meta.accentHex}
                  benchmarkPercent={((meta.benchmark - 1) / 4) * 100}
                  benchmarkTitle={`Média Segura: ${meta.benchmark.toFixed(1)}`}
                  scaleLabels={[
                    { label: '1.0 (Mín)', align: 'left' },
                    { label: `Média Segura: ${meta.benchmark}`, align: 'center' },
                    { label: '5.0 (Máx)', align: 'right' },
                  ]}
                  size="sm"
                />
              </div>

              {/* Clinical Description */}
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {meta.shortDesc}
              </p>
            </div>

            {/* Raiz de Infância */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-1">
                Origem na Infância:
              </span>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-[11px]">
                {meta.childhoodFocus}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
