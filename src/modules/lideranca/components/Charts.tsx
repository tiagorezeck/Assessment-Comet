import React, { useState } from 'react';
import { DimensionResult, MacroAreaSummary } from '../types/quiz';

interface RadarChartProps {
  dimensions: DimensionResult[];
  useYesCount?: boolean;
}

export const RadarChart: React.FC<RadarChartProps> = ({ dimensions, useYesCount = false }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const size = 440;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 140;
  const n = dimensions.length;

  const getVal = (d: DimensionResult) => (useYesCount ? (d.yesCount ?? 0) : d.score);
  const maxDomain = useYesCount
    ? Math.max(...dimensions.map((d) => d.totalItems ?? d.maxScore), 1)
    : Math.max(...dimensions.map((d) => d.maxScore), 1);
  const minDomain = useYesCount ? 0 : Math.min(...dimensions.map((d) => d.minScore), 0);

  const angleAt = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;

  const pointAt = (i: number, value: number) => {
    const ratio = maxDomain === minDomain ? 0 : (value - minDomain) / (maxDomain - minDomain);
    const r = Math.max(0.05, Math.min(1, ratio)) * radius;
    const angle = angleAt(i);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const rings = [0.25, 0.5, 0.75, 1];
  const polygonPoints = dimensions
    .map((d, i) => {
      const p = pointAt(i, getVal(d));
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[440px] h-auto overflow-visible"
        role="img"
        aria-label="Gráfico radar das dimensões avaliadas"
      >
        {rings.map((ring) => {
          const ringPts = dimensions
            .map((_, i) => {
              const r = radius * ring;
              const angle = angleAt(i);
              return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
            })
            .join(' ');
          const tickVal = Math.round(minDomain + (maxDomain - minDomain) * ring);
          return (
            <g key={ring}>
              <polygon
                points={ringPts}
                fill="none"
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1"
                strokeDasharray={ring < 1 ? '3 3' : undefined}
              />
              <text
                x={cx + 4}
                y={cy - radius * ring + 12}
                className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono tabular-nums"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {dimensions.map((d, i) => {
          const angle = angleAt(i);
          const endX = cx + radius * Math.cos(angle);
          const endY = cy + radius * Math.sin(angle);
          const labelR = radius + 24;
          const lx = cx + labelR * Math.cos(angle);
          const ly = cy + labelR * Math.sin(angle);

          const cos = Math.cos(angle);
          const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';

          return (
            <g key={d.key}>
              <line
                x1={cx}
                y1={cy}
                x2={endX}
                y2={endY}
                className="stroke-slate-200 dark:stroke-slate-700"
                strokeWidth="1.2"
              />
              <text
                x={lx}
                y={ly}
                textAnchor={anchor}
                dominantBaseline="middle"
                className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold"
              >
                {d.shortLabel || d.label}
              </text>
            </g>
          );
        })}

        <polygon
          points={polygonPoints}
          fill="rgba(79, 70, 229, 0.18)"
          stroke="#4F46E5"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {dimensions.map((d, i) => {
          const val = getVal(d);
          const p = pointAt(i, val);
          const isHovered = hoveredIndex === i;
          return (
            <g
              key={d.key}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? 7 : 5}
                fill={d.color || '#4F46E5'}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              {isHovered && (
                <g transform={`translate(${p.x}, ${p.y - 16})`}>
                  <rect x="-46" y="-22" width="92" height="22" rx="4" fill="#0F172A" />
                  <text
                    x="0"
                    y="-8"
                    textAnchor="middle"
                    className="fill-white text-[10px] font-mono tabular-nums"
                  >
                    {val} / {useYesCount ? d.totalItems : d.maxScore}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface MacroOverviewRadarProps {
  macroAreas: MacroAreaSummary[];
}

export const MacroOverviewRadar: React.FC<MacroOverviewRadarProps> = ({ macroAreas }) => {
  const dimensions: DimensionResult[] = macroAreas.map((m) => ({
    key: m.key,
    label: m.label,
    shortLabel: m.shortLabel,
    score: m.percentage,
    minScore: 0,
    maxScore: 100,
    percentage: m.percentage,
    rangeLabel: `${m.percentage}%`,
    tone: m.percentage >= 75 ? 'high' : m.percentage >= 55 ? 'moderate' : 'low',
    description: m.description,
    color: m.color,
  }));

  return <RadarChart dimensions={dimensions} />;
};

interface CometHeaderTrendChartProps {
  macroAreas: MacroAreaSummary[];
}

export const CometHeaderTrendChart: React.FC<CometHeaderTrendChartProps> = ({ macroAreas }) => {
  const width = 340;
  const height = 190;
  const padX = 24;
  const topY = 26;
  const bottomY = 142;
  const barW = 30;
  const stepX = (width - padX * 2) / macroAreas.length;
  const midY = topY + (bottomY - topY) * 0.52;

  const points = macroAreas.map((m, idx) => {
    const cx = padX + stepX * idx + stepX / 2;
    const isPending = m.status === 'pending';
    const clamped = Math.max(8, Math.min(100, m.percentage));
    const py = bottomY - (clamped / 100) * (bottomY - topY);
    return { cx, py, area: m, isPending };
  });

  const activePoints = points.filter((p) => !p.isPending);
  const polylineStr = activePoints.map((p) => `${p.cx.toFixed(1)},${p.py.toFixed(1)}`).join(' ');

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[360px] h-auto"
        role="img"
        aria-label="Gráfico comparativo das seis macroáreas de liderança"
      >
        <defs>
          {macroAreas.map((m) => (
            <linearGradient key={m.key} id={`grad-${m.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={m.color} stopOpacity={m.status === 'pending' ? '0.2' : '0.92'} />
              <stop offset="100%" stopColor={m.color} stopOpacity={m.status === 'pending' ? '0.05' : '0.18'} />
            </linearGradient>
          ))}
        </defs>

        {/* Columns */}
        {points.map(({ cx, area, isPending }) => (
          <rect
            key={area.key}
            x={cx - barW / 2}
            y={topY}
            width={barW}
            height={bottomY - topY}
            rx="3"
            fill={`url(#grad-${area.key})`}
            strokeDasharray={isPending ? '3 3' : undefined}
            className={isPending ? 'stroke-slate-300 dark:stroke-slate-700' : undefined}
          />
        ))}

        {/* Horizontal midpoint rule */}
        <line
          x1={padX - 6}
          y1={midY}
          x2={width - padX + 6}
          y2={midY}
          className="stroke-slate-300 dark:stroke-slate-600"
          strokeWidth="1.2"
        />

        {/* Trend polyline connecting answered areas */}
        {activePoints.length >= 2 && (
          <polyline
            points={polylineStr}
            fill="none"
            className="stroke-slate-900 dark:stroke-slate-100"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}

        {/* Data nodes & labels */}
        {points.map(({ cx, py, area, isPending }) => (
          <g key={area.key}>
            {!isPending ? (
              <>
                <circle
                  cx={cx}
                  cy={py}
                  r="5"
                  className="fill-white dark:fill-slate-900 stroke-slate-900 dark:stroke-slate-100"
                  strokeWidth="2.2"
                />
                <text
                  x={cx}
                  y={Math.max(14, py - 10)}
                  textAnchor="middle"
                  className="fill-slate-900 dark:fill-slate-100 font-mono text-[10px] font-bold tabular-nums"
                >
                  {area.percentage}%
                </text>
              </>
            ) : (
              <text
                x={cx}
                y={midY - 8}
                textAnchor="middle"
                className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px] font-semibold"
              >
                —
              </text>
            )}

            {/* Bottom colored medallion */}
            <circle
              cx={cx}
              cy={bottomY + 24}
              r="12"
              fill={area.color}
              opacity={isPending ? 0.38 : 1}
            />
            <text
              x={cx}
              y={bottomY + 27.5}
              textAnchor="middle"
              className="fill-white font-mono text-[9px] font-bold"
            >
              {area.code}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

interface BarComparisonChartProps {
  dimensions: DimensionResult[];
  horizontal?: boolean;
}

export const BarComparisonChart: React.FC<BarComparisonChartProps> = ({
  dimensions,
  horizontal = false,
}) => {
  if (horizontal) {
    return (
      <div className="space-y-4">
        {dimensions.map((d) => {
          const widthPct = Math.max(4, Math.round((d.score / d.maxScore) * 100));
          return (
            <div key={d.key} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">{d.label}</span>
                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                  {d.score} / {d.maxScore} · {d.rangeLabel}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${widthPct}%`, backgroundColor: d.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const maxScore = Math.max(...dimensions.map((d) => d.maxScore), 1);

  return (
    <div className="w-full">
      <div className="flex items-end justify-around gap-3 h-64 pt-6 pb-2 border-b border-slate-200 dark:border-slate-700 px-2">
        {dimensions.map((d) => {
          const heightPct = Math.max(4, Math.round((d.score / maxScore) * 100));
          return (
            <div
              key={d.key}
              className="flex-1 flex flex-col items-center h-full justify-end min-w-0 max-w-[100px]"
            >
              <span className="mb-1.5 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                {d.score}
              </span>
              <div className="w-full max-w-[52px] flex-1 flex items-end bg-slate-100/70 dark:bg-slate-800/70 rounded-t-md overflow-hidden">
                <div
                  className="w-full rounded-t-md transition-all duration-300"
                  style={{ height: `${heightPct}%`, backgroundColor: d.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-start justify-around gap-3 pt-2.5 px-2">
        {dimensions.map((d) => (
          <div key={d.key} className="flex-1 text-center min-w-0 max-w-[100px]">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-tight break-words">
              {d.shortLabel || d.label}
            </div>
            <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums mt-0.5">
              máx {d.maxScore}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface StackedInclusiveChartProps {
  dimensions: DimensionResult[];
}

export const StackedInclusiveChart: React.FC<StackedInclusiveChartProps> = ({ dimensions }) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-300">
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-xs bg-emerald-600" />
          Respostas “Sim” (Prática presente)
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-xs bg-rose-500" />
          Respostas “Não” (Oportunidade de melhoria)
        </span>
      </div>

      {dimensions.map((d) => {
        const total = d.totalItems || d.maxScore || 1;
        const yes = d.yesCount ?? total - d.score;
        const no = d.noCount ?? d.score;
        const yesPct = Math.round((yes / total) * 100);
        const noPct = 100 - yesPct;

        return (
          <div key={d.key} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="font-medium text-slate-800 dark:text-slate-200">{d.label}</span>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums shrink-0">
                Sim: {yes} · Não: {no} (de {total}) — {d.rangeLabel}
              </span>
            </div>
            <div className="flex h-4 w-full overflow-hidden rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              {yes > 0 && (
                <div
                  className="bg-emerald-600 h-full transition-all"
                  style={{ width: `${yesPct}%` }}
                  title={`Sim: ${yes}`}
                />
              )}
              {no > 0 && (
                <div
                  className="bg-rose-500 h-full transition-all"
                  style={{ width: `${noPct}%` }}
                  title={`Não: ${no}`}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface GaugeChartProps {
  score: number;
  min: number;
  max: number;
  rangeLabel: string;
}

export const GaugeChart: React.FC<GaugeChartProps> = ({ score, min, max, rangeLabel }) => {
  const ratio = Math.max(0, Math.min(1, (score - min) / (max - min)));
  const r = 110;
  const cx = 150;
  const cy = 140;
  const circumference = Math.PI * r;
  const dashOffset = circumference * (1 - ratio);

  const color = score >= 25 ? '#059669' : score >= 20 ? '#D97706' : '#DC2626';

  return (
    <div className="flex flex-col items-center py-2">
      <svg
        viewBox="0 0 300 175"
        className="w-full max-w-[320px] h-auto"
        role="img"
        aria-label={`Medidor LMX-7: ${score} de ${max}`}
      >
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          className="stroke-slate-200 dark:stroke-slate-700"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="22"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
        <text
          x={cx}
          y={cy - 24}
          textAnchor="middle"
          className="fill-slate-900 dark:fill-slate-100 font-mono text-3xl font-bold tabular-nums"
        >
          {score} / {max}
        </text>
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          className="fill-slate-600 dark:fill-slate-300 text-xs font-semibold"
        >
          {rangeLabel}
        </text>
        <text x={cx - r} y={cy + 22} textAnchor="middle" className="fill-slate-400 font-mono text-[11px]">
          {min}
        </text>
        <text x={cx + r} y={cy + 22} textAnchor="middle" className="fill-slate-400 font-mono text-[11px]">
          {max}
        </text>
      </svg>
    </div>
  );
};

interface QuadrantChartProps {
  taskScore: number;
  relationshipScore: number;
}

export const QuadrantChart: React.FC<QuadrantChartProps> = ({ taskScore, relationshipScore }) => {
  const width = 440;
  const height = 360;
  const padL = 56;
  const padR = 24;
  const padT = 24;
  const padB = 48;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (val: number) => padL + ((val - 10) / 40) * plotW;
  const toY = (val: number) => padT + plotH - ((val - 10) / 40) * plotH;

  const midX = toX(30);
  const midY = toY(30);
  const px = toX(taskScore);
  const py = toY(relationshipScore);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[460px] h-auto"
        role="img"
        aria-label={`Quadrante Tarefas (${taskScore}) x Relacionamentos (${relationshipScore})`}
      >
        <rect x={padL} y={padT} width={midX - padL} height={midY - padT} className="fill-slate-50 dark:fill-slate-900" />
        <rect x={midX} y={padT} width={padL + plotW - midX} height={midY - padT} className="fill-blue-50 dark:fill-blue-950/40" />
        <rect x={padL} y={midY} width={midX - padL} height={padT + plotH - midY} className="fill-rose-50 dark:fill-rose-950/30" />
        <rect x={midX} y={midY} width={padL + plotW - midX} height={padT + plotH - midY} className="fill-amber-50 dark:fill-amber-950/30" />

        <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" className="stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
        <line x1={midX} y1={padT} x2={midX} y2={padT + plotH} className="stroke-slate-400 dark:stroke-slate-600" strokeDasharray="4 4" />
        <line x1={padL} y1={midY} x2={padL + plotW} y2={midY} className="stroke-slate-400 dark:stroke-slate-600" strokeDasharray="4 4" />

        <text x={padL + 10} y={padT + 18} className="fill-slate-600 dark:fill-slate-300 text-[10px] font-semibold">
          Clube Campestre (1,9)
        </text>
        <text x={padL + plotW - 10} y={padT + 18} textAnchor="end" className="fill-blue-700 dark:fill-blue-300 text-[10px] font-semibold">
          Líder de Equipe (9,9)
        </text>
        <text x={padL + 10} y={padT + plotH - 10} className="fill-rose-700 dark:fill-rose-300 text-[10px] font-semibold">
          Empobrecido (1,1)
        </text>
        <text x={padL + plotW - 10} y={padT + plotH - 10} textAnchor="end" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-semibold">
          Autoritário (9,1)
        </text>

        <text x={padL + plotW / 2} y={height - 10} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-xs font-semibold">
          Orientação para Tarefas (10–50)
        </text>
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
          className="fill-slate-700 dark:fill-slate-200 text-xs font-semibold"
        >
          Orientação para Relacionamentos (10–50)
        </text>

        {[10, 20, 30, 40, 50].map((v) => (
          <g key={v}>
            <text x={toX(v)} y={padT + plotH + 16} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]">
              {v}
            </text>
            <text x={padL - 8} y={toY(v) + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]">
              {v}
            </text>
          </g>
        ))}

        <circle cx={px} cy={py} r="9" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
        <text
          x={px}
          y={py - 14}
          textAnchor="middle"
          className="fill-slate-900 dark:fill-slate-100 font-mono text-[11px] font-bold tabular-nums"
        >
          ({taskScore}, {relationshipScore})
        </text>
      </svg>
    </div>
  );
};

interface SliiMatrixChartProps {
  dimensions: DimensionResult[];
}

export const SliiMatrixChart: React.FC<SliiMatrixChartProps> = ({ dimensions }) => {
  const getCount = (key: string) => dimensions.find((d) => d.key === key)?.score || 0;
  const cells = [
    {
      key: 'S3',
      title: 'S3 — Apoio',
      sub: 'Baixa Direção · Alto Apoio',
      dev: 'D3',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200',
    },
    {
      key: 'S2',
      title: 'S2 — Treinamento',
      sub: 'Alta Direção · Alto Apoio',
      dev: 'D2',
      bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200',
    },
    {
      key: 'S4',
      title: 'S4 — Delegação',
      sub: 'Baixa Direção · Baixo Apoio',
      dev: 'D4',
      bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200',
    },
    {
      key: 'S1',
      title: 'S1 — Direção',
      sub: 'Alta Direção · Baixo Apoio',
      dev: 'D1',
      bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200',
    },
  ];

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
        {cells.map((cell) => {
          const count = getCount(cell.key);
          return (
            <div key={cell.key} className={`rounded-lg border p-4 ${cell.bg}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-semibold">
                  {cell.dev} → {cell.key}
                </span>
                <span className="font-mono text-lg font-bold tabular-nums">{count}/4</span>
              </div>
              <div className="mt-1 font-semibold text-sm">{cell.title}</div>
              <div className="mt-0.5 text-xs opacity-80">{cell.sub}</div>
            </div>
          );
        })}
      </div>
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Matriz Situacional SLII®: eixo vertical indica Comportamento de Apoio; eixo horizontal indica Comportamento Diretivo.
      </p>
    </div>
  );
};

interface KelleyMatrixChartProps {
  independentThinking: number;
  activeEngagement: number;
}

export const KelleyMatrixChart: React.FC<KelleyMatrixChartProps> = ({
  independentThinking,
  activeEngagement,
}) => {
  const width = 440;
  const height = 360;
  const padL = 56;
  const padR = 24;
  const padT = 24;
  const padB = 48;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (val: number) => padL + (val / 60) * plotW;
  const toY = (val: number) => padT + plotH - (val / 60) * plotH;

  const px = toX(independentThinking);
  const py = toY(activeEngagement);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[460px] h-auto"
        role="img"
        aria-label={`Matriz de Seguimento de Kelley: Pensamento Independente ${independentThinking}, Engajamento Ativo ${activeEngagement}`}
      >
        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          className="fill-slate-50 dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600"
          strokeWidth="1.5"
        />

        <line x1={toX(20)} y1={padT} x2={toX(20)} y2={padT + plotH} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1={toX(40)} y1={padT} x2={toX(40)} y2={padT + plotH} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1={padL} y1={toY(20)} x2={padL + plotW} y2={toY(20)} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1={padL} y1={toY(40)} x2={padL + plotW} y2={toY(40)} className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="4 4" />

        <text x={toX(10)} y={toY(50)} textAnchor="middle" className="fill-blue-700 dark:fill-blue-300 text-[10px] font-semibold">
          Conformista
        </text>
        <text x={toX(50)} y={toY(50)} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-semibold">
          Exemplar
        </text>
        <text x={toX(30)} y={toY(30)} textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-semibold">
          Pragmático
        </text>
        <text x={toX(10)} y={toY(10)} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-semibold">
          Passivo
        </text>
        <text x={toX(50)} y={toY(10)} textAnchor="middle" className="fill-rose-700 dark:fill-rose-300 text-[10px] font-semibold">
          Alienado
        </text>

        {[0, 20, 40, 60].map((v) => (
          <g key={v}>
            <text x={toX(v)} y={padT + plotH + 16} textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]">
              {v}
            </text>
            <text x={padL - 8} y={toY(v) + 3} textAnchor="end" className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]">
              {v}
            </text>
          </g>
        ))}

        <text x={padL + plotW / 2} y={height - 10} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-xs font-semibold">
          Pensamento Independente (0–60)
        </text>
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
          className="fill-slate-700 dark:fill-slate-200 text-xs font-semibold"
        >
          Engajamento Ativo (0–60)
        </text>

        <circle cx={px} cy={py} r="9" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x={px} y={py - 14} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 font-mono text-[11px] font-bold tabular-nums">
          ({independentThinking}, {activeEngagement})
        </text>
      </svg>
    </div>
  );
};
