import React, { useId, useMemo } from 'react';
import { DiscStyle, Scores } from '../types/disc';
import { PROFILE_SHORT_LABELS, getProfileShortLabel } from '../data/discProfilesData';
import { resolveDiscProfileCode } from '../utils/scoring';

export const DISC_WHEEL_STYLES: readonly DiscStyle[] = ['D', 'I', 'S', 'C'] as const;

export const DISC_WHEEL_SEGMENTS = [
  'D/C',
  'D',
  'D/I',
  'I/D',
  'I',
  'I/S',
  'S/I',
  'S',
  'S/C',
  'C/S',
  'C',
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

function describePieWedge(
  mx: number,
  my: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const p1 = polarToCartesian(mx, my, r, startAngle);
  const p2 = polarToCartesian(mx, my, r, endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return [
    `M ${mx.toFixed(2)} ${my.toFixed(2)}`,
    `L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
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
  const { ranking, primary, secondary, isPure, isBalancedDisc, highTraits, code, displayCode } = {
    ranking: resolved.ranked,
    primary: resolved.primary,
    secondary: resolved.secondary,
    isPure: resolved.isPure,
    isBalancedDisc: resolved.isBalancedDisc,
    highTraits: resolved.highTraits,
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
    isBalancedDisc,
    highTraits,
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
  const markerClipId = useId();
  const metrics = useMemo(() => computeDiscWheelMetrics(scores), [scores]);

  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const outerRadius = 190;
  const ringWidth = 44;
  const ringInner = outerRadius - ringWidth; // 146
  const innerRadius = 66;
  const radialSpan = ringInner - innerRadius; // 80
  const segmentStep = (2 * Math.PI) / DISC_WHEEL_SEGMENTS.length; // 30° (π / 6)
  const segmentLabelRadius = (ringInner + innerRadius) / 2; // 106

  const highlightIndex = metrics.isBalancedDisc
    ? -1
    : DISC_WHEEL_SEGMENTS.indexOf(
        metrics.combination as (typeof DISC_WHEEL_SEGMENTS)[number]
      );
  const isAdjacentCombo = !metrics.isBalancedDisc && metrics.secondary !== null && highlightIndex !== -1;
  const isOppositeCombo = !metrics.isBalancedDisc && metrics.secondary !== null && highlightIndex === -1;
  const isTripleAbove50 = !metrics.isBalancedDisc && metrics.highTraits.length === 3;
  const thirdStyle: DiscStyle | null = isTripleAbove50 ? metrics.highTraits[2] : null;

  const primaryMeta =
    QUADRANT_META.find((q) => q.style === metrics.primary) || QUADRANT_META[0];
  const secondaryMeta = metrics.secondary
    ? QUADRANT_META.find((q) => q.style === metrics.secondary) || null
    : null;
  const thirdMeta = thirdStyle
    ? QUADRANT_META.find((q) => q.style === thirdStyle) || null
    : null;

  const primarySliceIndex = DISC_WHEEL_SEGMENTS.indexOf(metrics.primary);
  const secondarySliceIndex = metrics.secondary
    ? DISC_WHEEL_SEGMENTS.indexOf(metrics.secondary)
    : -1;
  const thirdSliceIndex = thirdStyle
    ? DISC_WHEEL_SEGMENTS.indexOf(thirdStyle)
    : -1;

  const activeSegmentCombo = isAdjacentCombo
    ? DISC_WHEEL_SEGMENTS[highlightIndex]
    : null;
  const activeSegmentPrimary = activeSegmentCombo
    ? (activeSegmentCombo[0] as DiscStyle)
    : metrics.primary;
  const activeSegmentMeta =
    QUADRANT_META.find((q) => q.style === activeSegmentPrimary) || primaryMeta;

  // Diferença em % entre primário e secundário nos pares opostos (ex.: C 66% - I 53% = 13%)
  const oppositeDiffPct =
    isOppositeCombo && metrics.secondary
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(metrics.raw[metrics.primary]) - Math.round(metrics.raw[metrics.secondary])
          )
        )
      : 0;

  // Posicionamento exato do marcador na roda:
  // - DISC completo/equilibrado (todos em ±3 pts de 50, ex.: 48/50/47/53): exatamente no centro (cx, cy)
  // - 3 fatores > 50%: vetor ponderado pelo excesso acima de 50 dos 3 fatores ativos
  // - Eixo oposto (C/I, I/C, D/S, S/D): eixo do fator primário a (primário − secundário)% do centro
  // - Adjacente (ex.: C/D): centro da fatia correspondente a primário% do centro
  // - Puro (ex.: C): centro da fatia individual a primário% do centro
  let markerAngle = isAdjacentCombo
    ? highlightIndex * segmentStep - Math.PI / 2 + segmentStep / 2
    : QUADRANT_CENTRE[metrics.primary];
  let markerPct = isOppositeCombo
    ? oppositeDiffPct
    : Math.max(0, Math.min(100, metrics.raw[metrics.primary]));
  let markerPos = polarToCartesian(
    cx,
    cy,
    innerRadius + (markerPct / 100) * (radialSpan - 10),
    markerAngle
  );
  let markerDist = innerRadius + (markerPct / 100) * (radialSpan - 10);

  if (metrics.isBalancedDisc) {
    markerDist = 0;
    markerPos = { x: cx, y: cy };
  } else if (isTripleAbove50) {
    const activeThree = metrics.highTraits.slice(0, 3);
    let vx = 0;
    let vy = 0;
    let totalExcess = 0;
    for (const style of activeThree) {
      const excess = Math.max(0.5, metrics.raw[style] - 50);
      totalExcess += excess;
      vx += Math.cos(QUADRANT_CENTRE[style]) * excess;
      vy += Math.sin(QUADRANT_CENTRE[style]) * excess;
    }
    const vecMag = Math.hypot(vx, vy);
    markerAngle = vecMag > 0.0001 ? Math.atan2(vy, vx) : QUADRANT_CENTRE[metrics.primary];
    const balanceRatio = totalExcess > 0 ? vecMag / totalExcess : 0;
    markerPct = Math.max(8, Math.min(95, balanceRatio * Math.min(100, metrics.raw[metrics.primary])));
    markerDist = innerRadius + (markerPct / 100) * (radialSpan - 10);
    markerPos = polarToCartesian(cx, cy, markerDist, markerAngle);
  }

  const markerRadius = metrics.isBalancedDisc ? 11 : 9.5;
  const markerTargetSliceIndex = metrics.isBalancedDisc
    ? -1
    : isTripleAbove50
    ? Math.floor(((markerAngle + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI)) / segmentStep) %
      DISC_WHEEL_SEGMENTS.length
    : isAdjacentCombo
    ? highlightIndex
    : primarySliceIndex;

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
          <defs>
            <clipPath id={markerClipId}>
              <circle cx={markerPos.x} cy={markerPos.y} r={markerRadius} />
            </clipPath>
          </defs>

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

          {/* Linhas sutis entre os 12 segmentos (8 combinados + 4 individuais D/I/S/C) */}
          {DISC_WHEEL_SEGMENTS.map((_, idx) => {
            const edgeAngle = idx * segmentStep - Math.PI / 2;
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

          {/* 0) Perfil DISC completo / equilibrado: realce sutil nas 4 fatias individuais D, I, S e C */}
          {metrics.isBalancedDisc &&
            QUADRANT_META.map((q) => {
              const sIdx = DISC_WHEEL_SEGMENTS.indexOf(q.style);
              const start = sIdx * segmentStep - Math.PI / 2;
              return (
                <path
                  key={`bal-${q.style}`}
                  d={describeAnnularSector(cx, cy, innerRadius + 2, ringInner - 2, start, start + segmentStep)}
                  fill={q.weakFill}
                  stroke={q.accent}
                  strokeWidth="1.6"
                  strokeDasharray="4 4"
                />
              );
            })}

          {/* 1) Combinação adjacente (ex.: C/D): destaca APENAS a fatia de 30° correspondente */}
          {isAdjacentCombo &&
            (() => {
              const start = highlightIndex * segmentStep - Math.PI / 2;
              const end = start + segmentStep;
              return (
                <path
                  d={describeAnnularSector(cx, cy, innerRadius + 2, ringInner - 2, start, end)}
                  fill={activeSegmentMeta.softFill}
                  stroke={activeSegmentMeta.accent}
                  strokeWidth="2.2"
                />
              );
            })()}

          {/* 2) Perfil puro (D, I, S ou C): destaca APENAS a fatia individual de 30° */}
          {metrics.isPure &&
            primarySliceIndex !== -1 &&
            (() => {
              const start = primarySliceIndex * segmentStep - Math.PI / 2;
              const end = start + segmentStep;
              return (
                <path
                  d={describeAnnularSector(cx, cy, innerRadius + 2, ringInner - 2, start, end)}
                  fill={primaryMeta.softFill}
                  stroke={primaryMeta.accent}
                  strokeWidth="2.2"
                />
              );
            })()}

          {/* 3) Combinação em eixo oposto (ex.: C/I, I/C, D/S, S/D):
                 destaca as duas fatias individuais opostas + eixo diagonal tracejado */}
          {isOppositeCombo &&
            secondaryMeta &&
            primarySliceIndex !== -1 &&
            secondarySliceIndex !== -1 &&
            (() => {
              const pStart = primarySliceIndex * segmentStep - Math.PI / 2;
              const sStart = secondarySliceIndex * segmentStep - Math.PI / 2;
              const lineStart = polarToCartesian(
                cx,
                cy,
                ringInner - 3,
                QUADRANT_CENTRE[primaryMeta.style]
              );
              const lineEnd = polarToCartesian(
                cx,
                cy,
                ringInner - 3,
                QUADRANT_CENTRE[secondaryMeta.style]
              );
              return (
                <g>
                  <path
                    d={describeAnnularSector(
                      cx,
                      cy,
                      innerRadius + 2,
                      ringInner - 2,
                      pStart,
                      pStart + segmentStep
                    )}
                    fill={primaryMeta.softFill}
                    stroke={primaryMeta.accent}
                    strokeWidth="2.2"
                  />
                  <path
                    d={describeAnnularSector(
                      cx,
                      cy,
                      innerRadius + 2,
                      ringInner - 2,
                      sStart,
                      sStart + segmentStep
                    )}
                    fill={secondaryMeta.softFill}
                    stroke={secondaryMeta.accent}
                    strokeWidth="1.8"
                    strokeDasharray="5 4"
                  />
                  <line
                    x1={lineStart.x}
                    y1={lineStart.y}
                    x2={lineEnd.x}
                    y2={lineEnd.y}
                    stroke={primaryMeta.accent}
                    strokeWidth="1.8"
                    strokeDasharray="5 4"
                    opacity="0.55"
                  />
                </g>
              );
            })()}

          {/* 3º fator ativo (> 50%) quando há exatamente 3 fatores acima de 50% */}
          {isTripleAbove50 &&
            thirdMeta &&
            thirdSliceIndex !== -1 &&
            (() => {
              const tStart = thirdSliceIndex * segmentStep - Math.PI / 2;
              return (
                <path
                  d={describeAnnularSector(
                    cx,
                    cy,
                    innerRadius + 2,
                    ringInner - 2,
                    tStart,
                    tStart + segmentStep
                  )}
                  fill={thirdMeta.weakFill}
                  stroke={thirdMeta.accent}
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                />
              );
            })()}

          {/* Rótulos das 12 fatias (D, I, S, C individuais + 8 combinações adjacentes) */}
          {DISC_WHEEL_SEGMENTS.map((combo, idx) => {
            const angle = idx * segmentStep - Math.PI / 2 + segmentStep / 2;
            const isTargetSlice = idx === markerTargetSliceIndex;
            // Desloca levemente o rótulo se o marcador passar perto da faixa média
            const labelRadius =
              isTargetSlice && Math.abs(markerDist - segmentLabelRadius) < 16
                ? markerDist > segmentLabelRadius
                  ? innerRadius + 20
                  : ringInner - 20
                : segmentLabelRadius;
            const pos = polarToCartesian(cx, cy, labelRadius, angle);
            const isSingle = combo.length === 1;
            const isBalancedHighlight = metrics.isBalancedDisc && isSingle;
            const isPrimaryHighlight =
              (isAdjacentCombo && idx === highlightIndex) ||
              (metrics.isPure && idx === primarySliceIndex) ||
              (isOppositeCombo && idx === primarySliceIndex);
            const isSecondaryHighlight =
              isOppositeCombo && idx === secondarySliceIndex;
            const isThirdHighlight =
              isTripleAbove50 && idx === thirdSliceIndex;
            const balancedMeta = isBalancedHighlight
              ? QUADRANT_META.find((q) => q.style === combo)
              : undefined;
            const highlightColor = balancedMeta
              ? balancedMeta.accent
              : isThirdHighlight
              ? thirdMeta?.accent
              : isSecondaryHighlight
              ? secondaryMeta?.accent
              : isPrimaryHighlight
              ? activeSegmentMeta.accent
              : undefined;

            return (
              <text
                key={combo}
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={isPrimaryHighlight ? (isSingle ? '14' : '12') : isSingle ? '12.5' : '10.5'}
                fontWeight={isPrimaryHighlight || isSecondaryHighlight || isThirdHighlight || isBalancedHighlight ? '800' : isSingle ? '700' : '600'}
                fill={highlightColor}
                className={
                  highlightColor
                    ? undefined
                    : isSingle
                    ? 'fill-slate-700 dark:fill-slate-200'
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
          {metrics.isBalancedDisc ? (
            <>
              <text
                x={cx}
                y={cy - 24}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="19"
                fontWeight="900"
                className="fill-emerald-950 dark:fill-white"
              >
                DISC
              </text>
              <text
                x={cx}
                y={cy + 25}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="9.2"
                fontWeight="700"
                letterSpacing="0.06em"
                className="fill-slate-500 dark:fill-slate-400"
              >
                {metrics.archetypeLabel}
              </text>
            </>
          ) : (
            <>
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
            </>
          )}

          {/* Marcador por último: 4 cores (DISC equilibrado no centro), 3 cores, 2 cores ou 1 cor */}
          <g>
            <circle
              cx={markerPos.x}
              cy={markerPos.y}
              r={markerRadius + 2.4}
              className="fill-slate-900 dark:fill-white"
            />
            <circle
              cx={markerPos.x}
              cy={markerPos.y}
              r={markerRadius + 1.1}
              fill="#FFFFFF"
            />
            {metrics.isBalancedDisc ? (
              <g clipPath={`url(#${markerClipId})`}>
                {QUADRANT_META.map((q) => (
                  <path
                    key={`m4-${q.style}`}
                    d={describePieWedge(
                      markerPos.x,
                      markerPos.y,
                      markerRadius + 0.5,
                      q.startAngle,
                      q.startAngle + Math.PI / 2
                    )}
                    fill={q.fill}
                  />
                ))}
                <line x1={markerPos.x} y1={markerPos.y - markerRadius} x2={markerPos.x} y2={markerPos.y + markerRadius} stroke="#FFFFFF" strokeWidth="1" />
                <line x1={markerPos.x - markerRadius} y1={markerPos.y} x2={markerPos.x + markerRadius} y2={markerPos.y} stroke="#FFFFFF" strokeWidth="1" />
              </g>
            ) : isTripleAbove50 && secondaryMeta && thirdMeta ? (
              <g clipPath={`url(#${markerClipId})`}>
                {[primaryMeta, secondaryMeta, thirdMeta].map((m, i) => {
                  const sA = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
                  return (
                    <path
                      key={`m3-${m.style}`}
                      d={describePieWedge(
                        markerPos.x,
                        markerPos.y,
                        markerRadius + 0.5,
                        sA,
                        sA + (2 * Math.PI) / 3
                      )}
                      fill={m.fill}
                    />
                  );
                })}
                {[0, 1, 2].map((i) => {
                  const pEdge = polarToCartesian(
                    markerPos.x,
                    markerPos.y,
                    markerRadius,
                    -Math.PI / 2 + (i * 2 * Math.PI) / 3
                  );
                  return (
                    <line
                      key={`m3l-${i}`}
                      x1={markerPos.x}
                      y1={markerPos.y}
                      x2={pEdge.x}
                      y2={pEdge.y}
                      stroke="#FFFFFF"
                      strokeWidth="1"
                    />
                  );
                })}
              </g>
            ) : secondaryMeta ? (
              <g clipPath={`url(#${markerClipId})`}>
                <rect
                  x={markerPos.x - markerRadius}
                  y={markerPos.y - markerRadius}
                  width={markerRadius}
                  height={markerRadius * 2}
                  fill={primaryMeta.fill}
                />
                <rect
                  x={markerPos.x}
                  y={markerPos.y - markerRadius}
                  width={markerRadius}
                  height={markerRadius * 2}
                  fill={secondaryMeta.fill}
                />
                <line
                  x1={markerPos.x}
                  y1={markerPos.y - markerRadius}
                  x2={markerPos.x}
                  y2={markerPos.y + markerRadius}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              </g>
            ) : (
              <circle
                cx={markerPos.x}
                cy={markerPos.y}
                r={markerRadius}
                fill={primaryMeta.fill}
              />
            )}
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
          const isBalanced = metrics.isBalancedDisc;
          const isPrimary = !isBalanced && style === metrics.primary;
          const isSecondary = !isBalanced && !metrics.isPure && style === metrics.secondary;
          const isThird = isTripleAbove50 && style === thirdStyle;
          const meta = QUADRANT_META.find((q) => q.style === style);
          const borderColor =
            isBalanced || isPrimary
              ? meta?.accent
              : isSecondary
              ? secondaryMeta?.accent
              : isThird
              ? thirdMeta?.accent
              : undefined;
          return (
            <React.Fragment key={style}>
              {idx > 0 && <span aria-hidden="true">·</span>}
              <span
                className={`tabular-nums pb-0.5 ${
                  isBalanced
                    ? 'font-bold text-slate-800 dark:text-slate-100 border-b-2'
                    : isPrimary
                    ? 'font-extrabold text-slate-900 dark:text-white border-b-2'
                    : isSecondary
                    ? 'font-bold text-slate-700 dark:text-slate-200 border-b border-dashed'
                    : isThird
                    ? 'font-semibold text-slate-700 dark:text-slate-200 border-b border-dotted'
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

      {metrics.isBalancedDisc && (
        <p className="mt-1 text-center text-[10px] leading-snug text-slate-500 dark:text-slate-400 max-w-[330px]">
          Todos os 4 fatores estão em ±3 pts de 50% (47%–53%) · perfil DISC completo e equilibrado.
        </p>
      )}
      {isTripleAbove50 && thirdStyle && metrics.secondary && (
        <p className="mt-1 text-center text-[10px] leading-snug text-slate-500 dark:text-slate-400 max-w-[330px]">
          3 fatores acima de 50%: {metrics.primary} {Math.round(metrics.raw[metrics.primary])}% ·{' '}
          {metrics.secondary} {Math.round(metrics.raw[metrics.secondary])}% · {thirdStyle}{' '}
          {Math.round(metrics.raw[thirdStyle])}%.
        </p>
      )}
      {!isTripleAbove50 && isOppositeCombo && metrics.secondary && (
        <p className="mt-1 text-center text-[10px] leading-snug text-slate-500 dark:text-slate-400 max-w-[320px]">
          Eixo oposto: {metrics.primary} {Math.round(metrics.raw[metrics.primary])}% −{' '}
          {metrics.secondary} {Math.round(metrics.raw[metrics.secondary])}% ={' '}
          <strong className="text-slate-700 dark:text-slate-200">{oppositeDiffPct}%</strong> do eixo.
        </p>
      )}
    </div>
  );
};

export default DiscCircularWheel;
