import React from 'react';
import { TKIMode, TKIAssessmentResult } from '../types/tki';
import { TKI_PROFILES } from '../data/tkiProfiles';
import { BarChart3, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { StandardPrecisionRuler } from '../../../components/report-standard';

interface TKIPercentileBarsProps {
  result: TKIAssessmentResult;
}

export const TKIPercentileBars: React.FC<TKIPercentileBarsProps> = ({ result }) => {
  const { scores } = result;
  const modeKeys: TKIMode[] = [
    'competing',
    'collaborating',
    'compromising',
    'avoiding',
    'accommodating',
  ];

  const tkiZones = [
    {
      from: 0,
      to: 25,
      bgClass: 'bg-slate-200/80 dark:bg-slate-800/80',
      label: 'Baixo (0–25%)',
    },
    {
      from: 25,
      to: 75,
      bgClass: 'bg-emerald-100/80 dark:bg-emerald-950/40',
      label: 'Médio (25–75%)',
    },
    {
      from: 75,
      to: 100,
      bgClass: 'bg-amber-100/80 dark:bg-amber-950/40',
      label: 'Alto (75–100%)',
    },
  ];

  return (
    <div className="w-full rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Faixas de Referência TKI (Escore Bruto 0–12)</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cortes de referência do modelo Thomas &amp; Kilmann (1974), sem tabela normativa brasileira validada — a barra exibe seu escore bruto (0 a 12), não percentil populacional.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 dark:bg-slate-700" />
            <span>Baixo (0–25%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400/70 dark:bg-emerald-500/50" />
            <span>Médio (25–75%)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400/70 dark:bg-amber-500/50" />
            <span>Alto (75–100%)</span>
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        {modeKeys.map((mode) => {
          const score = scores[mode];
          const profile = TKI_PROFILES[mode];
          const isHigh = score.percentileLevel === 'high';
          const isLow = score.percentileLevel === 'low';
          const markerPercent = Math.max(0, Math.min(100, (score.rawScore / 12) * 100));

          return (
            <div
              key={mode}
              className="p-3.5 sm:p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-800 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: profile.color.accent }}
                  />
                  <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {profile.portugueseName} ({profile.code})
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                    — {profile.dimensions.winLoseRatio}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white font-mono tabular-nums">
                    {score.rawScore} / 12 pontos
                  </span>

                  {isHigh && (
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100/80 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-500/30 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Alto (&gt;75%)</span>
                    </span>
                  )}
                  {isLow && (
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-cyan-100/80 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-300/80 dark:border-cyan-500/30 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      <span>Baixo (&lt;25%)</span>
                    </span>
                  )}
                  {!isHigh && !isLow && (
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-100/80 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-300/80 dark:border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Médio</span>
                    </span>
                  )}
                </div>
              </div>

              <StandardPrecisionRuler
                value={markerPercent}
                accentColor={profile.color.accent}
                zones={tkiZones}
                ticks={[25, 50, 75]}
                scaleLabels={[
                  { label: '0 pts (0%)', align: 'left' },
                  { label: '3 pts · Corte Baixo (25%)', align: 'center' },
                  { label: '6 pts (50%)', align: 'center' },
                  { label: '9 pts · Corte Alto (75%)', align: 'center' },
                  { label: '12 pts (100%)', align: 'right' },
                ]}
              />

              <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-1 pt-0.5">
                <span>{score.normDescription}</span>
                <span className="text-slate-500 font-mono tabular-nums text-[10px]">
                  Frequência: {score.percentage}% do total
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
