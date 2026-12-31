import React from 'react';
import { DimensionScore } from '../types/assessment';
import { getBandMetadata } from '../utils/scoring';
import { DIMENSIONS } from '../data/questions';
import { StandardPrecisionRuler } from '../../../components/report-standard';

interface ScoreGaugeProps {
  scoreItem: DimensionScore;
  showDetails?: boolean;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ scoreItem, showDetails = true }) => {
  const { dimensionId, score, classification, name, metaphor } = scoreItem;
  const displayName = DIMENSIONS[dimensionId]?.name ?? name;
  const currentBand = getBandMetadata(classification);

  // Position on scale 8..40
  const normalizedPercent = Math.max(0, Math.min(100, ((score - 8) / 32) * 100));

  const segments = [
    { label: 'Muito baixo', width: '21.875%', color: 'bg-rose-500/20 text-rose-300', border: 'border-rose-500/30' },
    { label: 'Baixo', width: '18.75%', color: 'bg-amber-500/20 text-amber-300', border: 'border-amber-500/30' },
    { label: 'Em desenv.', width: '21.875%', color: 'bg-sky-500/20 text-sky-300', border: 'border-sky-500/30' },
    { label: 'Alto', width: '21.875%', color: 'bg-emerald-500/20 text-emerald-300', border: 'border-emerald-500/30' },
    { label: 'Muito alto', width: '18.75%', color: 'bg-orange-500/20 text-orange-300', border: 'border-orange-500/30' }
  ];

  return (
    <div className="bg-white dark:bg-[#181A20] border border-neutral-200 dark:border-neutral-800 rounded-xl p-3.5 sm:p-5 shadow-xs dark:shadow-none transition-colors min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h4 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
              {displayName}
            </h4>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">· {metaphor}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
          <span className={`text-[11px] sm:text-xs px-2.5 py-0.5 sm:py-1 rounded-md border font-medium whitespace-nowrap ${currentBand.badgeBg}`}>
            {classification}
          </span>
          <span className="text-base sm:text-lg font-bold font-mono text-neutral-900 dark:text-neutral-100 tabular-nums whitespace-nowrap">
            {score} <span className="text-xs font-normal text-neutral-500 dark:text-neutral-400">/ 40 pts</span>
          </span>
        </div>
      </div>

      {/* Régua de Precisão com 5 Faixas Normativas */}
      <div className="pt-2 pb-1">
        <StandardPrecisionRuler
          value={normalizedPercent}
          accentColor="#F97316"
          hideProgressFill
          ticks={[21.875, 40.625, 62.5, 84.375]}
          zones={[
            { from: 0, to: 21.875, bgColor: 'rgba(244, 63, 94, 0.25)', label: 'Muito baixo (8-14)' },
            { from: 21.875, to: 40.625, bgColor: 'rgba(245, 158, 11, 0.25)', label: 'Baixo (15-20)' },
            { from: 40.625, to: 62.5, bgColor: 'rgba(14, 165, 233, 0.25)', label: 'Em desenvolvimento (21-27)' },
            { from: 62.5, to: 84.375, bgColor: 'rgba(16, 185, 129, 0.25)', label: 'Alto (28-34)' },
            { from: 84.375, to: 100, bgColor: 'rgba(249, 115, 22, 0.28)', label: 'Muito alto (35-40)' },
          ]}
          scaleLabels={[
            { label: '8', align: 'left' },
            { label: '14', align: 'center' },
            { label: '20', align: 'center' },
            { label: '27', align: 'center' },
            { label: '34', align: 'center' },
            { label: '40', align: 'right' },
          ]}
        />
      </div>

      {showDetails && (
        <div className="grid grid-cols-5 gap-0.5 sm:gap-1 pt-2 border-t border-neutral-200 dark:border-neutral-800/60 mt-2 text-center text-[9px] sm:text-[10px] leading-tight text-neutral-500 dark:text-neutral-400 font-medium">
          {segments.map((seg, i) => (
            <div
              key={i}
              className={`py-0.5 px-0.5 sm:px-1 rounded transition-colors flex items-center justify-center ${
                seg.label === classification || (classification === 'Em desenvolvimento' && seg.label === 'Em desenv.')
                  ? 'bg-orange-500/10 dark:bg-neutral-800 text-orange-600 dark:text-orange-300 font-semibold'
                  : ''
              }`}
            >
              {seg.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
