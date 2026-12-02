import React from 'react';

export interface RulerZone {
  from: number; // 0..100
  to: number;   // 0..100
  bgClass?: string;
  bgColor?: string;
  label?: string;
}

export interface RulerScaleLabel {
  label: string;
  align?: 'left' | 'center' | 'right';
}

export interface StandardPrecisionRulerProps {
  /** Value on a 0 to 100 percentage scale */
  value: number;
  /** Primary hex accent color for active fill and circular node */
  accentColor?: string;
  /** Optional tinted background bands (e.g. Low 0-25%, Medium 25-75%, High 75-100%) */
  zones?: RulerZone[];
  /** Custom vertical tick positions in % (default: [25, 50, 75]) */
  ticks?: number[];
  /** Optional vertical reference benchmark marker in % */
  benchmarkPercent?: number;
  /** Optional benchmark tooltip/label */
  benchmarkTitle?: string;
  /** Optional bottom scale tick labels */
  scaleLabels?: RulerScaleLabel[];
  /** Track thickness preset */
  size?: 'sm' | 'md';
  /** Disable fill bar from 0..value (useful when zones carry color semantics like TKI) */
  hideProgressFill?: boolean;
  className?: string;
}

export const StandardPrecisionRuler: React.FC<StandardPrecisionRulerProps> = ({
  value,
  accentColor = '#4F46E5',
  zones,
  ticks = [25, 50, 75],
  benchmarkPercent,
  benchmarkTitle,
  scaleLabels,
  size = 'md',
  hideProgressFill = false,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const trackHeight = size === 'sm' ? 'h-2' : 'h-2.5';
  const thumbSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const innerDotSize = size === 'sm' ? 'w-1 h-1' : 'w-1.5 h-1.5';

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      <div className="relative py-1">
        <div
          className={`relative w-full ${trackHeight} rounded-full bg-slate-200/85 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 overflow-visible`}
        >
          {/* Optional Zone Background Tints */}
          {zones && zones.length > 0 && (
            <div className="absolute inset-0 rounded-full overflow-hidden flex">
              {zones.map((z, idx) => {
                const width = Math.max(0, Math.min(100, z.to) - Math.max(0, z.from));
                return (
                  <div
                    key={`${z.from}-${z.to}-${idx}`}
                    className={`h-full ${z.bgClass || ''}`}
                    style={{
                      width: `${width}%`,
                      backgroundColor: z.bgColor,
                    }}
                    title={z.label}
                  />
                );
              })}
            </div>
          )}

          {/* Subtle Precision Fill (from 0 to value) */}
          {!hideProgressFill && (
            <div
              className="absolute top-0 bottom-0 left-0 rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${clamped}%`,
                backgroundColor: accentColor,
                opacity: zones ? 0.35 : 0.85,
              }}
            />
          )}

          {/* Vertical Hairline Ticks (DISC Precision Style) */}
          {ticks.map((t) => {
            const isCenter = Math.abs(t - 50) < 0.5;
            return (
              <div
                key={t}
                className={`absolute left-0 pointer-events-none z-10 ${
                  isCenter
                    ? 'top-[-3px] bottom-[-3px] w-[1.5px] bg-slate-400/90 dark:bg-slate-500'
                    : 'top-[-2px] bottom-[-2px] w-px bg-slate-300/90 dark:bg-slate-600'
                }`}
                style={{ left: `${t}%` }}
              />
            );
          })}

          {/* Optional Safe/Clinical Benchmark Marker */}
          {typeof benchmarkPercent === 'number' && Number.isFinite(benchmarkPercent) && (
            <div
              className="absolute top-[-4px] bottom-[-4px] w-[2px] bg-emerald-600 dark:bg-emerald-400 rounded-full z-10 pointer-events-none"
              style={{ left: `${Math.max(0, Math.min(100, benchmarkPercent))}%` }}
              title={benchmarkTitle || 'Referência normativa'}
            />
          )}

          {/* DISC-Style Floating Circular Indicator */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 transition-all duration-500 ease-out pointer-events-none"
            style={{ left: `${clamped}%` }}
          >
            <div
              className={`${thumbSize} rounded-full border-2 border-white dark:border-slate-900 shadow-md flex items-center justify-center`}
              style={{ backgroundColor: accentColor }}
            >
              <span className={`${innerDotSize} rounded-full bg-white`} />
            </div>
          </div>
        </div>
      </div>

      {scaleLabels && scaleLabels.length > 0 && (
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 px-0.5">
          {scaleLabels.map((item, idx) => (
            <span
              key={`${item.label}-${idx}`}
              className={
                item.align === 'center'
                  ? 'text-center'
                  : item.align === 'right'
                  ? 'text-right'
                  : 'text-left'
              }
            >
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export interface StandardBipolarRulerProps {
  /** Position on 0..100 scale (0 = full left pole, 50 = balanced center, 100 = full right pole) */
  position: number;
  accentColor?: string;
  leftColor?: string;
  rightColor?: string;
  showCenterBalanceZone?: boolean;
  /** Render full gradient background between leftColor and rightColor */
  gradientTrack?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

export const StandardBipolarRuler: React.FC<StandardBipolarRulerProps> = ({
  position,
  accentColor = '#4F46E5',
  leftColor,
  rightColor,
  showCenterBalanceZone = true,
  gradientTrack = false,
  size = 'md',
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(position) ? position : 50));
  const trackHeight = size === 'sm' ? 'h-2' : 'h-2.5';
  const thumbSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const innerDotSize = size === 'sm' ? 'w-1 h-1' : 'w-1.5 h-1.5';

  const activeFillColor =
    clamped < 50 ? leftColor || accentColor : rightColor || accentColor;

  return (
    <div className={`relative py-1 ${className}`}>
      <div
        className={`relative w-full ${trackHeight} rounded-full bg-slate-200/85 dark:bg-slate-700/75 border border-slate-200 dark:border-slate-700/80 overflow-visible`}
        style={
          gradientTrack && leftColor && rightColor
            ? {
                background: `linear-gradient(to right, ${leftColor}45, rgba(148,163,184,0.18) 50%, ${rightColor}45)`,
              }
            : undefined
        }
      >
        {/* Central Balance Zone [42%..58%] */}
        {showCenterBalanceZone && (
          <div className="absolute top-0 bottom-0 left-[42%] right-[42%] bg-indigo-500/15 dark:bg-indigo-400/20 rounded-xs pointer-events-none" />
        )}

        {/* Discrete Quartile & Center Ticks */}
        <div className="absolute top-[-2px] bottom-[-2px] left-[25%] w-px bg-slate-300 dark:bg-slate-600 pointer-events-none" />
        <div className="absolute top-[-3px] bottom-[-3px] left-[50%] w-[1.5px] bg-slate-400 dark:bg-slate-500 pointer-events-none" />
        <div className="absolute top-[-2px] bottom-[-2px] left-[75%] w-px bg-slate-300 dark:bg-slate-600 pointer-events-none" />

        {/* Directional Fill From Center (50%) */}
        <div
          className="absolute top-0 bottom-0 rounded-full transition-all duration-500 ease-out pointer-events-none"
          style={{
            left: clamped >= 50 ? '50%' : `${clamped}%`,
            width: `${Math.abs(clamped - 50)}%`,
            backgroundColor: activeFillColor,
            opacity: 0.45,
          }}
        />

        {/* Floating DISC Circular Marker */}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 transition-all duration-500 ease-out pointer-events-none"
          style={{ left: `${clamped}%` }}
        >
          <div
            className={`${thumbSize} rounded-full border-2 border-white dark:border-slate-900 shadow-md flex items-center justify-center`}
            style={{ backgroundColor: activeFillColor }}
          >
            <span className={`${innerDotSize} rounded-full bg-white`} />
          </div>
        </div>
      </div>
    </div>
  );
};
