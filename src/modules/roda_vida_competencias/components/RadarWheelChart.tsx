import React, { useState } from 'react';
import { splitSvgLabelLines } from '../../../utils/svgLabelWrap';

export interface RadarWheelDatum {
  key: string;
  label: string;
  shortLabel?: string;
  score: number; // 0..10
  level?: string;
}

interface RadarWheelChartProps {
  data: RadarWheelDatum[];
  accentColor?: string;
  showIdealRing?: boolean;
  title?: string;
  compact?: boolean;
}

function truncateLabel(label: string, max = 18): string {
  if (label.length <= max) return label;
  return `${label.slice(0, max - 1).trim()}…`;
}

export const RadarWheelChart: React.FC<RadarWheelChartProps> = ({
  data,
  accentColor = '#E11D48',
  showIdealRing = true,
  title,
  compact = false,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) return null;

  const size = compact ? 380 : 540;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = compact ? 115 : 170;
  const labelOffset = compact ? 22 : 30;
  const padX = compact ? 74 : 108;
  const padY = compact ? 38 : 48;
  const rings = [2, 4, 6, 8, 10];
  const total = data.length;

  const getPoint = (index: number, value: number, radiusOverride?: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r =
      radiusOverride !== undefined
        ? radiusOverride
        : (Math.max(0, Math.min(10, value)) / 10) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  const polygonPoints = data
    .map((d, i) => {
      const pt = getPoint(i, d.score);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const hoveredItem = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="flex flex-col items-center w-full">
      {title && (
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          {title}
        </div>
      )}
      <div className="relative w-full max-w-[620px] mx-auto">
        <svg
          viewBox={`${-padX} ${-padY} ${size + padX * 2} ${size + padY * 2}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label={title || 'Gráfico Radar'}
        >
          {/* Rings */}
          {rings.map((ring) => {
            const pts = data
              .map((_, i) => {
                const p = getPoint(i, ring);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            const isIdeal = showIdealRing && ring === 8;
            return (
              <g key={ring}>
                <polygon
                  points={pts}
                  fill="none"
                  stroke={isIdeal ? '#10B981' : 'currentColor'}
                  strokeOpacity={isIdeal ? 0.55 : 0.14}
                  strokeWidth={isIdeal ? 1.5 : 1}
                  strokeDasharray={isIdeal ? '5 4' : undefined}
                  className={isIdeal ? '' : 'text-slate-400 dark:text-slate-500'}
                />
                {!compact && (
                  <text
                    x={cx + 6}
                    y={cy - (ring / 10) * maxRadius - 2}
                    fontSize="10"
                    className="fill-slate-400 dark:fill-slate-500 font-mono"
                  >
                    {ring}
                  </text>
                )}
              </g>
            );
          })}

          {/* Axes */}
          {data.map((d, i) => {
            const outer = getPoint(i, 10);
            const isHovered = hoveredIdx === i;
            return (
              <line
                key={`axis-${d.key}`}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke={isHovered ? accentColor : 'currentColor'}
                strokeOpacity={isHovered ? 0.65 : 0.16}
                strokeWidth={isHovered ? 1.75 : 1}
                className={isHovered ? '' : 'text-slate-400 dark:text-slate-500'}
              />
            );
          })}

          {/* Value Polygon */}
          <polygon
            points={polygonPoints}
            fill={accentColor}
            fillOpacity={0.2}
            stroke={accentColor}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />

          {/* Vertices */}
          {data.map((d, i) => {
            const pt = getPoint(i, d.score);
            const isHovered = hoveredIdx === i;
            return (
              <circle
                key={`dot-${d.key}`}
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 7 : compact ? 3.5 : 5}
                fill={isHovered ? '#FFFFFF' : accentColor}
                stroke={accentColor}
                strokeWidth={isHovered ? 3 : 1.5}
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            );
          })}

          {/* Labels (wrapped cleanly if 2+ words) */}
          {data.map((d, i) => {
            const lp = getPoint(i, 10, maxRadius + labelOffset);
            const cos = Math.cos(lp.angle);
            const sin = Math.sin(lp.angle);
            const textAnchor: 'start' | 'middle' | 'end' =
              cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle';
            const rawLabel = d.shortLabel || d.label;
            const maxLineChars = compact ? 14 : 18;
            const wrapped = splitSvgLabelLines(rawLabel, 0).map((line) =>
              truncateLabel(line, maxLineChars)
            );
            const lineHeight = compact ? 10.5 : 12.5;
            const startY =
              sin < -0.85
                ? lp.y - wrapped.length * lineHeight - 2
                : sin > 0.85
                ? lp.y + 4
                : lp.y - ((wrapped.length - 1) * lineHeight) / 2 - 4;
            const isHovered = hoveredIdx === i;

            return (
              <g
                key={`lbl-${d.key}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <text
                  x={lp.x}
                  y={startY}
                  textAnchor={textAnchor}
                  dominantBaseline="central"
                  fontSize={compact ? 9.5 : 11}
                  fontWeight={isHovered ? 800 : 600}
                  className={
                    isHovered
                      ? 'fill-slate-900 dark:fill-white'
                      : 'fill-slate-700 dark:fill-slate-300'
                  }
                >
                  {wrapped.map((line, lineIdx) => (
                    <tspan key={lineIdx} x={lp.x} dy={lineIdx === 0 ? 0 : lineHeight}>
                      {line}
                    </tspan>
                  ))}
                  <tspan
                    x={lp.x}
                    dy={lineHeight + 1}
                    textAnchor={textAnchor}
                    fontSize={compact ? 9 : 10.5}
                    fontWeight={700}
                    fill={accentColor}
                    className="font-mono"
                  >
                    {d.score.toFixed(1)}
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>

        {hoveredItem && (
          <div className="mt-2 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs flex flex-wrap items-center justify-center gap-2 shadow-lg">
            <span className="font-bold">{hoveredItem.label}</span>
            <span className="font-mono font-extrabold text-amber-300">
              {hoveredItem.score.toFixed(1)} / 10
            </span>
            {hoveredItem.level && (
              <span className="px-2 py-0.5 rounded-md bg-white/15 text-[11px] font-semibold">
                {hoveredItem.level}
              </span>
            )}
          </div>
        )}
      </div>

      {showIdealRing && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-0.5 rounded-full inline-block"
              style={{ backgroundColor: accentColor }}
            />
            Seu Resultado (0–10)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 rounded-full inline-block border-t border-dashed border-emerald-500" />
            Referência Alta Performance (8,0)
          </span>
        </div>
      )}
    </div>
  );
};
