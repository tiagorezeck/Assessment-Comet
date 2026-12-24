import React from 'react';

export type DISCKey = 'D' | 'I' | 'S' | 'C';

export interface DISCScores {
  D: number;
  I: number;
  S: number;
  C: number;
}

interface DiscVerticalBarCardProps {
  title: string;
  scores: DISCScores;
  subtitle?: string;
}

export const profileColors: Record<DISCKey, string> = {
  D: '#ef4444',
  I: '#f59e0b',
  S: '#10b981',
  C: '#06b6d4',
};

const DISC_AXES: DISCKey[] = ['D', 'I', 'S', 'C'];

export const DiscVerticalBarCard: React.FC<DiscVerticalBarCardProps> = ({ title, scores, subtitle }) => {
  return (
    <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-5 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
      {/* Header */}
      <div className="text-center pb-3 border-b border-slate-100 dark:border-slate-800">
        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
          {title}
        </h4>
        {subtitle && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
        
        {/* D I S C letters with colored underlines */}
        <div className="flex justify-center items-center gap-6 mt-3">
          {DISC_AXES.map((k) => (
            <div key={k} className="flex flex-col items-center">
              <span className="text-xs font-black" style={{ color: profileColors[k] }}>
                {k}
              </span>
              <div
                className="w-5 h-1 rounded-full mt-0.5"
                style={{ backgroundColor: profileColors[k] }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-48 w-full px-2 py-2 my-2 flex items-stretch gap-1.5">
        {/* Y-Axis labels aligned strictly to plot area height */}
        <div className="relative w-6 shrink-0 select-none pointer-events-none">
          {[0, 20, 40, 50, 60, 80, 100].map((lvl) => (
            <span
              key={`lbl-${lvl}`}
              className={`absolute right-0 translate-y-1/2 text-[10px] leading-none tabular-nums ${
                lvl === 50
                  ? 'font-bold text-slate-600 dark:text-slate-300'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
              style={{ bottom: `${lvl}%` }}
            >
              {lvl}
            </span>
          ))}
        </div>

        {/* Plot Area: gridlines, dashed 50 line, bars, and SVG dots share exact 0–100% coordinates */}
        <div className="relative flex-1">
          {/* Horizontal grid lines */}
          {[0, 20, 40, 50, 60, 80, 100].map((lvl) => (
            <div
              key={`grid-${lvl}`}
              className={`absolute left-0 right-0 h-0 pointer-events-none ${
                lvl === 50
                  ? 'z-20 border-t border-dashed border-slate-500 dark:border-slate-400'
                  : 'z-0 border-t border-slate-200 dark:border-slate-800/80'
              }`}
              style={{ bottom: `${lvl}%` }}
            />
          ))}

          {/* Bars */}
          <div className="relative z-10 h-full flex items-end justify-around gap-3">
            {DISC_AXES.map((k) => {
              const val = Math.max(0, Math.min(100, scores[k] || 0));
              return (
                <div key={k} className="flex-1 flex flex-col items-center h-full justify-end group">
                  <div
                    className="w-full max-w-[34px] rounded-t-md transition-all duration-500 shadow-xs relative group-hover:brightness-110 opacity-85"
                    style={{
                      height: `${val}%`,
                      backgroundColor: profileColors[k],
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* SVG para linha ligando os 4 pontos e marcadores circulares */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible">
            {/* Linhas conectando os pontos D -> I -> S -> C */}
            {DISC_AXES.slice(0, -1).map((k, idx) => {
              const nextK = DISC_AXES[idx + 1];
              const val1 = Math.max(0, Math.min(100, scores[k] || 0));
              const val2 = Math.max(0, Math.min(100, scores[nextK] || 0));
              const x1 = (100 / DISC_AXES.length) * (idx + 0.5);
              const x2 = (100 / DISC_AXES.length) * (idx + 1.5);
              const y1 = 100 - val1;
              const y2 = 100 - val2;

              return (
                <line
                  key={`line-${k}-${nextK}`}
                  x1={`${x1}%`}
                  y1={`${y1}%`}
                  x2={`${x2}%`}
                  y2={`${y2}%`}
                  stroke="currentColor"
                  className="text-slate-700 dark:text-slate-200"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              );
            })}

            {/* Marcadores circulares sobre cada barra */}
            {DISC_AXES.map((k, idx) => {
              const val = Math.max(0, Math.min(100, scores[k] || 0));
              const x = (100 / DISC_AXES.length) * (idx + 0.5);
              const y = 100 - val;
              return (
                <circle
                  key={`circle-${k}`}
                  cx={`${x}%`}
                  cy={`${y}%`}
                  r="5"
                  className="fill-white dark:fill-slate-900"
                  stroke={profileColors[k]}
                  strokeWidth="2.5"
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Bottom Circular Score Badges */}
      <div className="flex justify-around items-center pt-3 border-t border-slate-100 dark:border-slate-800">
        {DISC_AXES.map((k) => {
          const val = Math.round(scores[k] || 0);
          return (
            <div
              key={k}
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-xs bg-white dark:bg-slate-900 border-2 transition-transform hover:scale-105"
              style={{
                borderColor: profileColors[k],
                color: profileColors[k],
              }}
            >
              {val}
            </div>
          );
        })}
      </div>

      {/* Nota/Rodapé DISC sobre Flutuação (Seção 5.3) */}
      <div className="pt-2 text-center border-t border-slate-50 dark:border-slate-800/60">
        <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight">
          Em momentos intensos você pode agir diferente do seu padrão. Isso é flutuação e não muda seu perfil natural.
        </p>
      </div>
    </div>
  );
};

export default DiscVerticalBarCard;
