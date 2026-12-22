import React from 'react';
import { DiscStyle, Scores } from '../../types/disc';
import { computePressureAndBlindSpots } from '../../utils/scoring';
import { AlertTriangle, EyeOff, ShieldCheck } from 'lucide-react';

export interface DiscPressureBlindSpotsSectionProps {
  naturalScores: Scores;
  adaptedScores: Scores;
  rawMost?: Scores;
}

export const DiscPressureBlindSpotsSection: React.FC<DiscPressureBlindSpotsSectionProps> = ({
  naturalScores,
  adaptedScores,
  rawMost,
}) => {
  const insight = computePressureAndBlindSpots(naturalScores, adaptedScores, { rawMost });

  return (
    <div className="space-y-5">
      {/* Sob Pressão (watchouts práticos vinculados ao perfil dominante e maior deslocamento) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Sob Pressão: {insight.underPressureTitle}</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Fator dominante · {insight.primaryStyle}
          </span>
        </div>

        <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {insight.underPressureSummary}
        </p>

        {insight.shiftInsight && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 px-4 py-3 text-xs md:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
            {insight.shiftInsight}
          </div>
        )}

        <ul className="space-y-2 text-xs md:text-[13px] text-slate-700 dark:text-slate-300 list-disc list-inside">
          {insight.underPressureBehaviors.map((behavior, idx) => (
            <li key={idx} className="leading-relaxed">
              {behavior}
            </li>
          ))}
        </ul>
      </div>

      {/* Pontos Cegos & Antídotos Acionáveis */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 text-sm font-bold text-slate-900 dark:text-white">
          <EyeOff className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
          <span>Pontos Cegos & Antídotos Práticos</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insight.blindSpots.map((spot, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {spot.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {spot.risk}
                </p>
              </div>
              <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-start gap-2 text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>{spot.antidote}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
