import React, { useMemo } from 'react';
import { DiscStyle, Scores } from '../types/disc';

export const DISC_WHEEL_STYLES: readonly DiscStyle[] = ['D', 'I', 'S', 'C'] as const;

export const DISC_WHEEL_SEGMENTS = [
  'D/C',
  'D/I',
  'I/D',
  'I/S',
  'S/I',
  'S/C',
  'C/S',
  'C/D',
] as const;

export const DISC_COMBINATION_TITLES_PT: Record<string, string> = {
  'D/I': 'INICIADOR',
  'D/S': 'CONDUTOR',
  'D/C': 'LÍDER',
  'I/D': 'MOTIVADOR',
  'I/S': 'ENCORAJADOR',
  'I/C': 'PROMOTOR',
  'S/D': 'ÂNCORA',
  'S/I': 'CONECTOR',
  'S/C': 'APOIADOR',
  'C/D': 'ANALISTA',
  'C/I': 'COORDENADOR',
  'C/S': 'AVALIADOR',
};

const QUADRANT_CENTRE: Record<DiscStyle, number> = {
  D: -Math.PI / 4,
  I: Math.PI / 4,
  S: (3 * Math.PI) / 4,
  C: (-3 * Math.PI) / 4,
};

const QUADRANT_META: Array<{
  style: DiscStyle;
  name: string;
  startAngle: number;
  fill: string;
}> = [
  { style: 'D', name: 'Dominância', startAngle: -Math.PI / 2, fill: '#FF6B6B' },
  { style: 'I', name: 'Influência', startAngle: 0, fill: '#FFD93D' },
  { style: 'S', name: 'Estabilidade', startAngle: Math.PI / 2, fill: '#6BCF7F' },
  { style: 'C', name: 'Conformidade', startAngle: Math.PI, fill: '#4D96FF' },
];

function polarToCartesian(cx: number, cy: number, r: number, angleRad: number) {
  return {
    x: cx + r * Math.cos(angleRad),
    y: cy + r * Math.sin(angleRad),
  };
}

function describeAnnularSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number
) {
  const p1 = polarToCartesian(cx, cy, outerR, startAngle);
  const p2 = polarToCartesian(cx, cy, outerR, endAngle);
  const p3 = polarToCartesian(cx, cy, innerR, endAngle);
  const p4 = polarToCartesian(cx, cy, innerR, startAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function computeDiscWheelMetrics(scores: Scores) {
  const raw = {
    D: Math.max(0, Number(scores?.D ?? 0)),
    I: Math.max(0, Number(scores?.I ?? 0)),
    S: Math.max(0, Number(scores?.S ?? 0)),
    C: Math.max(0, Number(scores?.C ?? 0)),
  };
  const total = raw.D + raw.I + raw.S + raw.C;

  const shares: Record<DiscStyle, number> =
    total > 0
      ? {
          D: (raw.D / total) * 100,
          I: (raw.I / total) * 100,
          S: (raw.S / total) * 100,
          C: (raw.C / total) * 100,
        }
      : { D: 25, I: 25, S: 25, C: 25 };

  const ranking = [...DISC_WHEEL_STYLES].sort((a, b) => raw[b] - raw[a]);
  const primary = ranking[0];
  const secondary = ranking[1];
  const combination = `${primary}/${secondary}`;

  let x = 0;
  let y = 0;
  for (const style of DISC_WHEEL_STYLES) {
    const share = shares[style] / 100;
    x += Math.cos(QUADRANT_CENTRE[style]) * share;
    y += Math.sin(QUADRANT_CENTRE[style]) * share;
  }
  const magnitude = Math.sqrt(x * x + y * y);
  const angle = magnitude > 0.0001 ? Math.atan2(y, x) : QUADRANT_CENTRE[primary];
  const radius = Math.min(1, magnitude);

  return {
    raw,
    shares,
    ranking,
    primary,
    secondary,
    combination,
    archetypeLabel: DISC_COMBINATION_TITLES_PT[combination] || 'PERFIL DISC',
    angle,
    radius,
  };
}

export interface DiscCircularWheelProps {
  scores: Scores;
  modeLabel?: string;
  compact?: boolean;
  large?: boolean;
  className?: string;
}

export const DiscCircularWheel: React.FC<DiscCircularWheelProps> = ({
  scores,
  modeLabel,
  compact = false,
  large = false,
  className = '',
}) => {
  const metrics = useMemo(() => computeDiscWheelMetrics(scores), [scores]);

  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const outerRadius = 190;
  const ringWidth = 44;
  const ringInner = outerRadius - ringWidth; // 146
  const innerRadius = 66;
  const segmentLabelRadius = (ringInner + innerRadius) / 2; // 106

  const highlightIndex = DISC_WHEEL_SEGMENTS.indexOf(
    metrics.combination as (typeof DISC_WHEEL_SEGMENTS)[number]
  );

  const markerDist =
    innerRadius + 10 + metrics.radius * (ringInner - innerRadius - 20);
  const markerPos = polarToCartesian(cx, cy, markerDist, metrics.angle);

  const containerMaxWidth = compact
    ? 'max-w-[240px]'
    : large
    ? 'max-w-[440px]'
    : 'max-w-[340px]';

  return (
    <div className={`flex flex-col items-center w-full select-none ${className}`}>
      <div className={`w-full ${containerMaxWidth} mx-auto`}>
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={`Roda DISC: ${metrics.combination} ${metrics.archetypeLabel}`}
        >
          {/* Fundo branco/escuro do miolo intermediário */}
          <circle
            cx={cx}
            cy={cy}
            r={ringInner}
            className="fill-white dark:fill-slate-900"
          />

          {/* Anel externo com os 4 quadrantes DISC */}
          {QUADRANT_META.map((q) => {
            const endAngle = q.startAngle + Math.PI / 2;
            const labelPos = polarToCartesian(
              cx,
              cy,
              outerRadius - ringWidth / 2,
              q.startAngle + Math.PI / 4
            );
            return (
              <g key={q.style}>
                <path
                  d={describeAnnularSector(cx, cy, ringInner, outerRadius, q.startAngle, endAngle)}
                  fill={q.fill}
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#18181B"
                  fontSize="26"
                  fontWeight="800"
                >
                  {q.style}
                </text>
              </g>
            );
          })}

          {/* Linhas sutis entre os 8 segmentos */}
          {DISC_WHEEL_SEGMENTS.map((_, idx) => {
            const edgeAngle = (idx * Math.PI) / 4 - Math.PI / 2;
            const pInner = polarToCartesian(cx, cy, innerRadius, edgeAngle);
            const pOuter = polarToCartesian(cx, cy, ringInner, edgeAngle);
            return (
              <line
                key={`div-${idx}`}
                x1={pInner.x}
                y1={pInner.y}
                x2={pOuter.x}
                y2={pOuter.y}
                className="stroke-slate-100 dark:stroke-slate-800/80"
                strokeWidth="1"
              />
            );
          })}

          {/* Destaque da fatia do subestilo ativo */}
          {highlightIndex !== -1 && (() => {
            const start = (highlightIndex * Math.PI) / 4 - Math.PI / 2;
            const end = start + Math.PI / 4;
            return (
              <path
                d={describeAnnularSector(cx, cy, innerRadius + 2, ringInner - 2, start, end)}
                fill="rgba(249, 166, 7, 0.24)"
                stroke="#F59E0B"
                strokeWidth="2.2"
              />
            );
          })()}

          {/* Rótulos das 8 combinações */}
          {DISC_WHEEL_SEGMENTS.map((combo, idx) => {
            const angle = (idx * Math.PI) / 4 - Math.PI / 2 + Math.PI / 8;
            const pos = polarToCartesian(cx, cy, segmentLabelRadius, angle);
            const isHighlighted = combo === metrics.combination;
            return (
              <text
                key={combo}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isHighlighted ? '13.5' : '11.5'}
                fontWeight={isHighlighted ? '800' : '600'}
                className={
                  isHighlighted
                    ? 'fill-emerald-900 dark:fill-amber-300'
                    : 'fill-slate-500 dark:fill-slate-400'
                }
              >
                {combo}
              </text>
            );
          })}

          {/* Círculo central com código + título */}
          <circle
            cx={cx}
            cy={cy}
            r={innerRadius}
            className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-700"
            strokeWidth="2"
          />
          <text
            x={cx}
            y={cy - 9}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="21"
            fontWeight="900"
            className="fill-emerald-950 dark:fill-white"
          >
            {metrics.combination}
          </text>
          <text
            x={cx}
            y={cy + 13}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="10.5"
            fontWeight="700"
            letterSpacing="0.06em"
            className="fill-slate-500 dark:fill-slate-400"
          >
            {metrics.archetypeLabel}
          </text>

          {/* Marcador posicional por último para nunca ser encoberto */}
          <g>
            <circle
              cx={markerPos.x}
              cy={markerPos.y}
              r="11.5"
              className="fill-emerald-950 dark:fill-white"
            />
            <circle cx={markerPos.x} cy={markerPos.y} r="9.5" fill="#FFFFFF" />
            <circle cx={markerPos.x} cy={markerPos.y} r="7.5" fill="#F59E0B" />
          </g>
        </svg>
      </div>

      {/* Legenda discreta inferior */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
        {modeLabel && (
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {modeLabel} ·
          </span>
        )}
        <span className="tabular-nums">D {Math.round(metrics.raw.D)}%</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">I {Math.round(metrics.raw.I)}%</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">S {Math.round(metrics.raw.S)}%</span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">C {Math.round(metrics.raw.C)}%</span>
      </div>
    </div>
  );
};

export default DiscCircularWheel;
