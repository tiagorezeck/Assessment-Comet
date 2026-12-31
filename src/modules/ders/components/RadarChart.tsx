import React from 'react';
import { SubscaleKey, SubscaleScore } from '../types/ders';
import { wrapMultiWordSvgLabel } from '../../../utils/svgLabelWrap';

interface RadarChartProps {
  subscales: Record<SubscaleKey, SubscaleScore>;
}

export const RadarChart: React.FC<RadarChartProps> = ({ subscales }) => {
  const keys: SubscaleKey[] = [
    'consciencia',
    'clareza',
    'metas',
    'impulso',
    'estrategias',
    'naoAceitacao',
  ];
  const labels = ['Consciência', 'Clareza', 'Metas', 'Impulso', 'Estratégias', 'Não Aceitação'];

  const size = 340;
  const center = size / 2;
  const radius = 104;
  const total = keys.length;
  const padX = 82;
  const padY = 44;

  const getCoordinates = (values: number[]) => {
    return values
      .map((val, i) => {
        const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
        const clamped = Math.min(100, Math.max(0, val));
        const r = (clamped / 100) * radius;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        return `${x},${y}`;
      })
      .join(' ');
  };

  const userValues = keys.map((k) => (subscales[k] ? subscales[k].percentage : 0));

  // Benchmark non-clinical percentages normalized for each subscale min..max
  const nonClinicalValues = [28.3, 25.8, 37.0, 19.1, 24.3, 29.0];

  // Benchmark clinical percentages normalized for each subscale min..max
  const clinicalValues = [56.2, 63.8, 71.0, 53.7, 63.7, 75.5];

  const rings = [0.2, 0.4, 0.6, 0.8, 1.0];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center w-full min-w-0 overflow-hidden">
      <div className="text-center mb-4">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
          Perfil Perceptual das 6 Subescalas (Radar DERS-36)
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Visualização radar completa de vulnerabilidades autorregulatórias vs. normas comunitárias e clínicas
        </p>
      </div>

      <div className="relative w-full max-w-[460px] flex items-center justify-center">
        <svg
          viewBox={`${-padX} ${-padY} ${size + padX * 2} ${size + padY * 2}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label="Gráfico radar das 6 subescalas DERS-36"
        >
          {rings.map((ring, idx) => {
            const r = radius * ring;
            const points = keys
              .map((_, i) => {
                const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
                const x = center + r * Math.cos(angle);
                const y = center + r * Math.sin(angle);
                return `${x},${y}`;
              })
              .join(' ');
            return (
              <polygon
                key={idx}
                points={points}
                fill="none"
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeDasharray={idx === rings.length - 1 ? 'none' : '2,2'}
                strokeWidth="1"
              />
            );
          })}

          {keys.map((_, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const x2 = center + radius * Math.cos(angle);
            const y2 = center + radius * Math.sin(angle);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={x2}
                y2={y2}
                stroke="currentColor"
                className="text-slate-200 dark:text-slate-800"
                strokeWidth="1"
              />
            );
          })}

          {/* Non-Clinical Community Sample */}
          <polygon
            points={getCoordinates(nonClinicalValues)}
            fill="rgba(16, 185, 129, 0.12)"
            stroke="#10b981"
            strokeWidth="1.5"
            strokeDasharray="4,4"
          />

          {/* Clinical Sample */}
          <polygon
            points={getCoordinates(clinicalValues)}
            fill="rgba(244, 63, 94, 0.08)"
            stroke="#f43f5e"
            strokeWidth="1.5"
            strokeDasharray="3,3"
          />

          {/* User Results */}
          <polygon
            points={getCoordinates(userValues)}
            fill="rgba(20, 184, 166, 0.35)"
            stroke="#0d9488"
            strokeWidth="2.5"
          />

          {userValues.map((val, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const r = (Math.min(100, Math.max(0, val)) / 100) * radius;
            const cx = center + r * Math.cos(angle);
            const cy = center + r * Math.sin(angle);
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r="4"
                className="fill-teal-600 dark:fill-teal-400 stroke-white dark:stroke-slate-900"
                strokeWidth="2"
              />
            );
          })}

          {labels.map((label, i) => {
            const angle = ((Math.PI * 2) / total) * i - Math.PI / 2;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const labelRadius = radius + (Math.abs(sin) > 0.85 ? 30 : 22);
            const lx = center + labelRadius * cos;
            const ly = center + labelRadius * sin;

            let textAnchor: 'middle' | 'start' | 'end' = 'middle';
            if (cos > 0.3) textAnchor = 'start';
            if (cos < -0.3) textAnchor = 'end';

            const lines = wrapMultiWordSvgLabel(label);
            const lineHeight = 13;
            const totalLines = lines.length + 1;
            const startY =
              sin < -0.85
                ? ly - (totalLines - 1) * lineHeight
                : sin > 0.85
                ? ly
                : ly - ((totalLines - 1) * lineHeight) / 2;

            return (
              <text
                key={i}
                x={lx}
                y={startY}
                textAnchor={textAnchor}
                dominantBaseline="central"
                className="fill-slate-700 dark:fill-slate-300 font-sans"
                fontSize="11.5"
                fontWeight="700"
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
                  className="fill-teal-600 dark:fill-teal-400 font-mono tabular-nums"
                >
                  {userValues[i]}%
                </tspan>
              </text>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-xs border-t border-slate-100 dark:border-slate-800 pt-3">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-teal-500/80 border border-teal-600 inline-block" />
          <span className="font-semibold text-slate-800 dark:text-slate-200">Sua Pontuação</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-500 inline-block" />
          <span className="text-slate-600 dark:text-slate-400">Média Comunitária (~78)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-t-2 border-dashed border-rose-500 inline-block" />
          <span className="text-slate-600 dark:text-slate-400">Média Clínica (~118,5)</span>
        </div>
      </div>
    </div>
  );
};
