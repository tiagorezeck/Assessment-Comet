import React, { useMemo } from 'react';
import { DiscStyle, Scores } from '../types/disc';
import { PROFILE_SHORT_LABELS, getProfileShortLabel } from '../data/discProfilesData';
import { resolveDiscProfileCode } from '../utils/scoring';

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
  'D/I': PROFILE_SHORT_LABELS.DI,
  'D/S': PROFILE_SHORT_LABELS.DS,
  'D/C': PROFILE_SHORT_LABELS.DC,
  'I/D': PROFILE_SHORT_LABELS.ID,
  'I/S': PROFILE_SHORT_LABELS.IS,
  'I/C': PROFILE_SHORT_LABELS.IC,
  'S/D': PROFILE_SHORT_LABELS.SD,
  'S/I': PROFILE_SHORT_LABELS.SI,
  'S/C': PROFILE_SHORT_LABELS.SC,
  'C/D': PROFILE_SHORT_LABELS.CD,
  'C/I': PROFILE_SHORT_LABELS.CI,
  'C/S': PROFILE_SHORT_LABELS.CS,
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
  softFill: string;
  weakFill: string;
  accent: string;
}> = [
  {
    style: 'D',
    name: 'Dominância',
    startAngle: -Math.PI / 2,
    fill: '#FF6B6B',
    softFill: 'rgba(255, 107, 107, 0.16)',
    weakFill: 'rgba(255, 107, 107, 0.08)',
    accent: '#DC2626',
  },
  {
    style: 'I',
    name: 'Influência',
    startAngle: 0,
    fill: '#FFD93D',
    softFill: 'rgba(255, 217, 61, 0.24)',
    weakFill: 'rgba(255, 217, 61, 0.10)',
    accent: '#D97706',
  },
  {
    style: 'S',
    name: 'Estabilidade',
    startAngle: Math.PI / 2,
    fill: '#6BCF7F',
    softFill: 'rgba(107, 207, 127, 0.17)',
    weakFill: 'rgba(107, 207, 127, 0.08)',
    accent: '#16A34A',
  },
  {
    style: 'C',
    name: 'Conformidade',
    startAngle: Math.PI,
    fill: '#4D96FF',
    softFill: 'rgba(77, 150, 255, 0.16)',
    weakFill: 'rgba(77, 150, 255, 0.08)',
    accent: '#2563EB',
  },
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

  const resolved = resolveDiscProfileCode(raw);
  const { ranking, primary, secondary, isPure, code, displayCode } = {
    ranking: resolved.ranked,
    primary: resolved.primary,
    secondary: resolved.secondary,
    isPure: resolved.isPure,
    code: resolved.code,
    displayCode: resolved.displayCode,
  };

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
    isPure,
    code,
    combination: displayCode,
    archetypeLabel: getProfileShortLabel(code),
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

  const highlightIndex = metrics.secondary
    ? DISC_WHEEL_SEGMENTS.indexOf(
        metrics.combination as (typeof DISC_WHEEL_SEGMENTS)[number]
      )
    : -1;
  const normalizedAngle =
    (metrics.angle + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
  const markerSegmentIndex = Math.floor(normalizedAngle / (Math.PI / 4)) % 8;
  const activeSegmentIndex =
    highlightIndex !== -1 ? highlightIndex : markerSegmentIndex;
  const activeSegmentCombo = DISC_WHEEL_SEGMENTS[activeSegmentIndex];
  const activeSegmentPrimary = activeSegmentCombo[0] as DiscStyle;
  const activeSegmentMeta =
    QUADRANT_META.find((q) => q.style === activeSegmentPrimary) || QUADRANT_META[0];
  const secondaryMeta = metrics.secondary
    ? QUADRANT_META.find((q) => q.style === metrics.secondary) || null
    : null;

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
                className="stroke-slate-200/80 dark:stroke-slate-800/80"
                strokeWidth="1"
              />
            );
          })}

          {/* Destaque apenas da fatia ativa (ex.: C/D) */}
          {(() => {
            const start = (activeSegmentIndex * Math.PI) / 4 - Math.PI / 2;
            const end = start + Math.PI / 4;
            return (
              <path
                d={describeAnnularSector(cx, cy, innerRadius + 2, ringInner - 2, start, end)}
                fill={activeSegmentMeta.softFill}
                stroke={activeSegmentMeta.accent}
                strokeWidth="2.2"
              />
            );
          })()}

          {/* Rótulos das 8 combinações */}
          {DISC_WHEEL_SEGMENTS.map((combo, idx) => {
            const angle = (idx * Math.PI) / 4 - Math.PI / 2 + Math.PI / 8;
            const pos = polarToCartesian(cx, cy, segmentLabelRadius, angle);
            const isHighlighted = idx === activeSegmentIndex;
            return (
              <text
                key={combo}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isHighlighted ? '13.5' : '11.5'}
                fontWeight={isHighlighted ? '800' : '600'}
                fill={isHighlighted ? activeSegmentMeta.accent : undefined}
                className={
                  isHighlighted
                    ? undefined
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
            fontSize={metrics.archetypeLabel.length > 11 ? '9.2' : '10.5'}
            fontWeight="700"
            letterSpacing={metrics.archetypeLabel.length > 11 ? '0.03em' : '0.06em'}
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

      {/* Legenda discreta inferior com evidência na área ativa */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
        {modeLabel && (
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {modeLabel} ·
          </span>
        )}
        {DISC_WHEEL_STYLES.map((style, idx) => {
          const isPrimary = style === metrics.primary;
          const isSecondary = !metrics.isPure && style === metrics.secondary;
          const meta = QUADRANT_META.find((q) => q.style === style);
          const borderColor = isPrimary
            ? meta?.accent
            : isSecondary
            ? secondaryMeta?.accent
            : undefined;
          return (
            <React.Fragment key={style}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span
                className={`tabular-nums pb-0.5 ${
                  isPrimary
                    ? 'font-extrabold text-slate-900 dark:text-white border-b-2'
                    : isSecondary
                    ? 'font-bold text-slate-700 dark:text-slate-200 border-b border-dashed'
                    : ''
                }`}
                style={borderColor ? { borderColor } : undefined}
              >
                {style} {Math.round(metrics.raw[style])}%
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default DiscCircularWheel;
