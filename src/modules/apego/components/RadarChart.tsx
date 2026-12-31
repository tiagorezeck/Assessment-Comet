import React from 'react';
import { DimensionId, DIMENSOES_META } from '../data/assessmentData';
import { wrapMultiWordSvgLabel } from '../../../utils/svgLabelWrap';

interface RadarChartProps {
  scores: Record<DimensionId, number>;
  showBenchmark?: boolean;
}

export const RadarChart: React.FC<RadarChartProps> = ({ scores, showBenchmark = true }) => {
  const size = 320;
  const center = size / 2;
  const radius = 102;
  const padX = 82;
  const padTop = 34;
  const padBottom = 56;
  const levels = [1, 2, 3, 4, 5];

  const axes: { id: DimensionId; label: string; angle: number }[] = [
    { id: 'DEPEND', label: 'Confiança no Suporte', angle: -30 * (Math.PI / 180) },
    { id: 'ANXIETY', label: 'Ansiedade de Abandono', angle: 90 * (Math.PI / 180) },
    { id: 'CLOSE', label: 'Conforto com Intimidade', angle: 210 * (Math.PI / 180) },
  ];

  // Helper to get coordinates
  const getCoordinates = (angle: number, value: number) => {
    const r = (value / 5) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  // User polygon points
  const userPoints = axes
    .map((axis) => {
      const score = scores[axis.id] ?? 3;
      const { x, y } = getCoordinates(axis.angle, score);
      return `${x},${y}`;
    })
    .join(' ');

  // Benchmark polygon points (typical secure adult)
  const benchmarkPoints = axes
    .map((axis) => {
      const bench = DIMENSOES_META[axis.id].benchmark;
      const { x, y } = getCoordinates(axis.angle, bench);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center w-full min-w-0">
      <div className="relative w-full max-w-[440px] flex items-center justify-center">
        <svg
          viewBox={`${-padX} ${-padTop} ${size + padX * 2} ${size + padTop + padBottom}`}
          className="w-full h-auto drop-shadow-sm select-none"
          role="img"
          aria-label="Gráfico de Radar das Dimensões de Apego"
        >
          {/* Concentric grid rings */}
          {levels.map((lvl) => {
            const r = (lvl / 5) * radius;
            const points = axes
              .map((axis) => {
                const x = center + r * Math.cos(axis.angle);
                const y = center + r * Math.sin(axis.angle);
                return `${x},${y}`;
              })
              .join(' ');

            return (
              <g key={lvl}>
                <polygon
                  points={points}
                  fill="currentColor"
                  className={`${lvl % 2 === 0 ? 'text-slate-50/90 dark:text-slate-800/40' : 'text-white dark:text-slate-900'} stroke-slate-200 dark:stroke-slate-800`}
                  strokeWidth="1"
                />
                <text
                  x={center + 5}
                  y={center - r + 3}
                  className="text-[9px] fill-slate-400 dark:fill-slate-500 font-mono select-none"
                >
                  {lvl}.0
                </text>
              </g>
            );
          })}

          {/* Radial axis spokes */}
          {axes.map((axis) => {
            const endX = center + radius * Math.cos(axis.angle);
            const endY = center + radius * Math.sin(axis.angle);
            return (
              <line
                key={axis.id}
                x1={center}
                y1={center}
                x2={endX}
                y2={endY}
                stroke="#cbd5e1"
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            );
          })}

          {/* Benchmark polygon */}
          {showBenchmark && (
            <polygon
              points={benchmarkPoints}
              fill="rgba(148, 163, 184, 0.15)"
              stroke="#94a3b8"
              className="dark:stroke-slate-500"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          {/* User score polygon */}
          <polygon
            points={userPoints}
            fill="rgba(79, 70, 229, 0.22)"
            stroke="#4f46e5"
            strokeWidth="2.5"
            className="transition-all duration-500 ease-out"
          />

          {/* User score nodes */}
          {axes.map((axis) => {
            const score = scores[axis.id] ?? 3;
            const { x, y } = getCoordinates(axis.angle, score);

            return (
              <g key={axis.id}>
                <circle
                  cx={x}
                  cy={y}
                  r="5"
                  fill="#ffffff"
                  stroke="#4f46e5"
                  strokeWidth="2.5"
                  className="transition-all duration-500 ease-out"
                />
              </g>
            );
          })}

          {/* Dimension Labels (wrapped cleanly) */}
          {axes.map((axis) => {
            const labelR = radius + 28;
            const lx = center + labelR * Math.cos(axis.angle);
            const ly = center + labelR * Math.sin(axis.angle);
            const meta = DIMENSOES_META[axis.id];
            const score = scores[axis.id];
            const lines = wrapMultiWordSvgLabel(meta.title);
            const lineHeight = 13.5;
            const isBottom = Math.sin(axis.angle) > 0.7;
            const textAnchor: 'middle' | 'start' | 'end' = isBottom
              ? 'middle'
              : Math.cos(axis.angle) > 0
              ? 'start'
              : 'end';
            const startY = isBottom ? ly + 4 : ly - ((lines.length) * lineHeight) / 2;

            return (
              <g key={`lbl-${axis.id}`}>
                <text
                  x={lx}
                  y={startY}
                  textAnchor={textAnchor}
                  dominantBaseline="central"
                  fontSize="11.5"
                  fontWeight="600"
                  className="fill-slate-800 dark:fill-slate-200 tracking-tight"
                >
                  {lines.map((line, lineIdx) => (
                    <tspan key={lineIdx} x={lx} dy={lineIdx === 0 ? 0 : lineHeight}>
                      {line}
                    </tspan>
                  ))}
                  <tspan
                    x={lx}
                    dy={lineHeight + 2}
                    textAnchor={textAnchor}
                    fontSize="10.5"
                    fontWeight="600"
                    className="font-mono fill-indigo-600 dark:fill-indigo-400 tabular-nums"
                  >
                    {score.toFixed(2)} / 5.0
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-3 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-indigo-500/25 border border-indigo-600 inline-block" />
          <span className="font-medium text-slate-800 dark:text-slate-200">Seu Perfil Atual</span>
        </div>
        {showBenchmark && (
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0 border-t-2 border-dashed border-slate-400 dark:border-slate-500 inline-block" />
            <span className="text-slate-500 dark:text-slate-400">Referência Segura Média</span>
          </div>
        )}
      </div>
    </div>
  );
};
