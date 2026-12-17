import React, { useState } from 'react';
import { SchemaScoreResult } from '../types/ysq';
import { useReportTheme } from '../../../components/report-standard';

interface RadarChartProps {
  schemas: SchemaScoreResult[];
  size?: number;
  activeIndex?: number | null;
  onHoverIndex?: (index: number | null) => void;
  onSelectIndex?: (index: number) => void;
}

export const RadarChart: React.FC<RadarChartProps> = ({
  schemas,
  size = 500,
  activeIndex,
  onHoverIndex,
  onSelectIndex,
}) => {
  const [internalHoveredIndex, setInternalHoveredIndex] = useState<number | null>(null);
  const { isDark } = useReportTheme();

  const currentIdx = activeIndex !== undefined ? activeIndex : internalHoveredIndex;

  const handleHover = (idx: number | null) => {
    if (onHoverIndex) onHoverIndex(idx);
    else setInternalHoveredIndex(idx);
  };

  const center = size / 2;
  const radius = size * 0.38;
  const total = schemas.length;
  const angleStep = (Math.PI * 2) / total;

  const levels = [1, 2, 3, 4, 5, 6];

  const getCoordinates = (index: number, value: number) => {
    const normalizedDist = Math.max(0, (value - 1) / 5) * radius;
    const angle = index * angleStep - Math.PI / 2;
    return {
      x: center + normalizedDist * Math.cos(angle),
      y: center + normalizedDist * Math.sin(angle),
    };
  };

  const polygonPoints = schemas
    .map((s, idx) => {
      const { x, y } = getCoordinates(idx, s.averageScore);
      return `${x},${y}`;
    })
    .join(' ');

  const thresholdPoints = schemas
    .map((_, idx) => {
      const { x, y } = getCoordinates(idx, 4.0);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="relative flex flex-col items-center justify-center p-2 select-none w-full">
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${size} ${size}`}
        className="max-w-[500px] overflow-visible"
      >
        <defs>
          <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
            <stop offset="70%" stopColor="#ec4899" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.06" />
          </radialGradient>
          <linearGradient id="polygonStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>

        {levels.map((lvl) => {
          const webPoints = schemas
            .map((_, idx) => {
              const { x, y } = getCoordinates(idx, lvl);
              return `${x},${y}`;
            })
            .join(' ');

          const isThreshold = lvl === 4;

          return (
            <g key={lvl}>
              <polygon
                points={webPoints}
                fill={
                  lvl % 2 === 0
                    ? isDark
                      ? 'rgba(30, 41, 59, 0.45)'
                      : 'rgba(241, 245, 249, 0.5)'
                    : 'transparent'
                }
                stroke={isThreshold ? '#fb7185' : isDark ? '#334155' : '#e2e8f0'}
                strokeWidth={isThreshold ? 1.5 : 1}
                strokeDasharray={isThreshold ? '4 3' : undefined}
              />
              <text
                x={center + 6}
                y={center - ((lvl - 1) / 5) * radius + 4}
                className="text-[10px] font-semibold fill-slate-400 dark:fill-slate-500 select-none"
              >
                {lvl}
              </text>
            </g>
          );
        })}

        {schemas.map((s, idx) => {
          const { x, y } = getCoordinates(idx, 6);
          const isHighlighted = currentIdx === idx;
          return (
            <line
              key={s.schema.id}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke={isHighlighted ? '#6366f1' : isDark ? '#334155' : '#cbd5e1'}
              strokeWidth={isHighlighted ? 2 : 1}
              className="transition-colors duration-200"
            />
          );
        })}

        <polygon
          points={thresholdPoints}
          fill="none"
          stroke="#f43f5e"
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.6"
        />

        <polygon
          points={polygonPoints}
          fill="url(#radarGlow)"
          stroke="url(#polygonStroke)"
          strokeWidth="2.5"
          className="transition-all duration-300 drop-shadow-md"
        />

        {schemas.map((s, idx) => {
          const { x, y } = getCoordinates(idx, s.averageScore);
          const isHighlighted = currentIdx === idx;
          const isActive = s.severity === 'high' || s.severity === 'very_high';

          const labelDist = radius + 24;
          const angle = idx * angleStep - Math.PI / 2;
          const lx = center + labelDist * Math.cos(angle);
          const ly = center + labelDist * Math.sin(angle);

          return (
            <g
              key={s.schema.id}
              className="cursor-pointer"
              onMouseEnter={() => handleHover(idx)}
              onMouseLeave={() => handleHover(null)}
              onClick={() => onSelectIndex?.(idx)}
            >
              {/* Invisible generous hit area for easier hover & touch */}
              <circle cx={x} cy={y} r={14} fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={isHighlighted ? 7.5 : isActive ? 5.5 : 4}
                fill={
                  isActive
                    ? '#e11d48'
                    : s.severity === 'moderate'
                    ? '#d97706'
                    : '#059669'
                }
                stroke={isHighlighted ? '#6366f1' : isDark ? '#0f172a' : '#ffffff'}
                strokeWidth={isHighlighted ? 2.5 : 2}
                className="transition-all duration-150 drop-shadow"
              />

              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                className={`text-[11px] font-bold transition-all duration-150 ${
                  isHighlighted
                    ? 'fill-indigo-600 dark:fill-indigo-400 font-extrabold text-[13px]'
                    : isActive
                    ? 'fill-rose-700 dark:fill-rose-400 font-bold'
                    : 'fill-slate-600 dark:fill-slate-300 font-medium'
                }`}
              >
                {s.schema.code}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
          <span>Ativado (&ge; 3.6)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
          <span>Latente (2.3 – 3.5)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
          <span>Silencioso (&lt; 2.3)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 border-t-2 border-dashed border-rose-400 inline-block"></span>
          <span>Limiar Clínico</span>
        </div>
      </div>
    </div>
  );
};
