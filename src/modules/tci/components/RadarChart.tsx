import React from 'react';
import { TciScores } from '../types/tci';
import { wrapMultiWordSvgLabel } from '../../../utils/svgLabelWrap';

interface RadarChartProps {
  scores: TciScores;
  size?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({ scores, size = 340 }) => {
  const dimensions = [
    { key: 'NS', label: 'Busca de Novidade', full: 'Busca de Novidade (NS)' },
    { key: 'HA', label: 'Evitação de Danos', full: 'Evitação de Danos (HA)' },
    { key: 'RD', label: 'Dep. de Recompensa', full: 'Dependência de Recompensa (RD)' },
    { key: 'P', label: 'Persistência', full: 'Persistência (P)' },
    { key: 'SD', label: 'Autodireção', full: 'Autodireção (SD)' },
    { key: 'C', label: 'Cooperatividade', full: 'Cooperatividade (C)' },
    { key: 'ST', label: 'Autotranscendência', full: 'Autotranscendência (ST)' },
  ];

  const total = dimensions.length;
  const padX = 112;
  const padY = 48;
  const vbW = size + padX * 2;
  const vbH = size + padY * 2;
  const center = vbW / 2;
  const centerY = vbH / 2;
  const radius = size * 0.34;

  const getCoordinates = (value: number, index: number) => {
    const angle = ((Math.PI * 2) / total) * index - Math.PI / 2;
    const r = (value / 100) * radius;
    const x = center + r * Math.cos(angle);
    const y = centerY + r * Math.sin(angle);
    return { x, y };
  };

  const points = dimensions
    .map((dim, i) => {
      const val = scores[dim.key as keyof TciScores] || 0;
      const { x, y } = getCoordinates(val, i);
      return `${x},${y}`;
    })
    .join(' ');

  const levels = [25, 50, 75, 100];

  return (
    <div className="flex flex-col items-center justify-center p-4 sm:p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm w-full min-w-0">
      <div className="relative flex items-center justify-center w-full" style={{ maxWidth: vbW }}>
        <svg viewBox={`0 0 ${vbW} ${vbH}`} className="w-full h-auto select-none">
          {levels.map((lvl) => {
            const lvlPoints = dimensions
              .map((_, i) => {
                const { x, y } = getCoordinates(lvl, i);
                return `${x},${y}`;
              })
              .join(' ');

            return (
              <polygon
                key={lvl}
                points={lvlPoints}
                fill="none"
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="1"
                strokeDasharray={lvl < 100 ? '4 4' : undefined}
              />
            );
          })}

          {dimensions.map((_, i) => {
            const { x, y } = getCoordinates(100, i);
            return (
              <line
                key={i}
                x1={center}
                y1={centerY}
                x2={x}
                y2={y}
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="1"
              />
            );
          })}

          <polygon
            points={points}
            fill="rgba(16, 185, 129, 0.22)"
            stroke="#10B981"
            strokeWidth="2.5"
          />

          {dimensions.map((dim, i) => {
            const val = scores[dim.key as keyof TciScores] || 0;
            const { x, y } = getCoordinates(val, i);

            const labelAngle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const cos = Math.cos(labelAngle);
            const sin = Math.sin(labelAngle);
            const isTop = sin < -0.9;
            const labelR = isTop ? radius + 34 : radius + 24;
            const lx = center + labelR * cos;
            const ly = centerY + labelR * sin;

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (Math.abs(cos) > 0.3) {
              textAnchor = cos > 0 ? 'start' : 'end';
            }

            const lines = wrapMultiWordSvgLabel(dim.label);
            const lineHeight = 13.5;
            const startY = isTop
              ? ly - lines.length * lineHeight - 2
              : ly - (lines.length * lineHeight) / 2;

            return (
              <g key={dim.key}>
                <circle cx={x} cy={y} r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
                <text
                  x={lx}
                  y={startY}
                  textAnchor={textAnchor}
                  fontSize="11.5"
                  fontWeight="600"
                  className="fill-slate-700 dark:fill-slate-300"
                  dominantBaseline="central"
                >
                  {lines.map((line, lineIdx) => (
                    <tspan key={lineIdx} x={lx} dy={lineIdx === 0 ? 0 : lineHeight}>
                      {line}
                    </tspan>
                  ))}
                  <tspan
                    x={lx}
                    dy={lineHeight + 1}
                    textAnchor={textAnchor}
                    fontSize="11"
                    fontWeight="700"
                    className="font-mono tabular-nums fill-emerald-600 dark:fill-emerald-400"
                  >
                    {val} pts
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-4">
        {dimensions.map((dim) => (
          <div
            key={dim.key}
            className="flex flex-col bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg border border-slate-100 dark:border-slate-700/60"
          >
            <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
              {dim.key}
            </span>
            <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums text-sm">
              {scores[dim.key as keyof TciScores]} / 100
            </span>
            <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {dim.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
