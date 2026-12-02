import React, { useId, useMemo, useState } from 'react';
import { TemperamentKey } from '../../modules/temperamentos/original/temperamentProfilesData';
import { TraitScore } from '../../modules/temperamentos/temperamentAlgorithm';
import { useReportTheme } from '../report-standard/useReportTheme';

export interface TemperamentCircularMapProps {
  percentages: Record<TemperamentKey, number>;
  primary: TemperamentKey;
  secondary?: TemperamentKey;
  qualitiesScores?: TraitScore[];
  defectsScores?: TraitScore[];
}

interface QuadrantSpec {
  key: TemperamentKey;
  label: string;
  element: string;
  titles: [string, string, string];
  qualities: string[];
  defects: Array<{ text: string; x: number; y: number }>;
  colors: {
    dark: {
      accent: string;
      textOnRing: string;
      diamond: string;
      glow: string;
    };
    light: {
      accent: string;
      textOnRing: string;
      diamond: string;
      glow: string;
    };
  };
}

const QUADRANTS: Record<TemperamentKey, QuadrantSpec> = {
  sanguineo: {
    key: 'sanguineo',
    label: 'SANGUÍNEO',
    element: 'Ar',
    titles: ['ATORES', 'VENDEDORES', 'ORADORES'],
    qualities: [
      'Comunicativo',
      'Destacado',
      'Entusiasta',
      'Afável',
      'Simpático',
      'Bom companheiro',
      'Compreensivo',
      'Crédulo',
      'Sociável',
    ],
    defects: [
      { text: 'Volúvel', x: 534, y: 94 },
      { text: 'Impulsivo', x: 514, y: 120 },
      { text: 'Exagerado', x: 446, y: 152 },
      { text: 'Inseguro', x: 544, y: 152 },
      { text: 'Barulhento', x: 426, y: 180 },
      { text: 'Medroso', x: 538, y: 180 },
      { text: 'Egocêntrico', x: 412, y: 208 },
      { text: 'Indisciplinado', x: 528, y: 208 },
    ],
    colors: {
      dark: {
        accent: '#FB923C',
        textOnRing: '#C2410C',
        diamond: '#F59E0B',
        glow: '#F97316',
      },
      light: {
        accent: '#EA580C',
        textOnRing: '#FDBA74',
        diamond: '#F59E0B',
        glow: '#EA580C',
      },
    },
  },
  colerico: {
    key: 'colerico',
    label: 'COLÉRICO',
    element: 'Fogo',
    titles: ['PRODUTORES', 'LÍDERES', 'CONSTRUTORES'],
    qualities: [
      'Enérgico',
      'Resoluto',
      'Independente',
      'Otimista',
      'Prático',
      'Eficiente',
      'Decidido',
      'Líder',
      'Audacioso',
    ],
    defects: [
      { text: 'Iracundo', x: 666, y: 94 },
      { text: 'Sarcástico', x: 686, y: 120 },
      { text: 'Impaciente', x: 658, y: 156 },
      { text: 'Vaidoso', x: 756, y: 156 },
      { text: 'Intolerante', x: 660, y: 184 },
      { text: 'Insensível', x: 768, y: 184 },
      { text: 'Astucioso', x: 656, y: 212 },
      { text: 'Auto-suficiente', x: 772, y: 212 },
    ],
    colors: {
      dark: {
        accent: '#F87171',
        textOnRing: '#DC2626',
        diamond: '#EF4444',
        glow: '#EF4444',
      },
      light: {
        accent: '#DC2626',
        textOnRing: '#FCA5A5',
        diamond: '#DC2626',
        glow: '#DC2626',
      },
    },
  },
  melancolico: {
    key: 'melancolico',
    label: 'MELANCÓLICO',
    element: 'Terra',
    titles: ['ARTISTAS', 'INVENTORES', 'MESTRES'],
    qualities: [
      'Habilidoso',
      'Minucioso',
      'Sensível',
      'Idealista',
      'Leal',
      'Dedicado',
      'Criativo',
      'Profundo',
      'Artístico',
    ],
    defects: [
      { text: 'Inflexível', x: 406, y: 468 },
      { text: 'Vingativo', x: 528, y: 468 },
      { text: 'Crítico', x: 414, y: 496 },
      { text: 'Anti-social', x: 524, y: 496 },
      { text: 'Confuso', x: 440, y: 522 },
      { text: 'Teórico', x: 536, y: 522 },
      { text: 'Amuado', x: 464, y: 548 },
      { text: 'Egoísta', x: 548, y: 548 },
      { text: 'Pessimista', x: 526, y: 578 },
    ],
    colors: {
      dark: {
        accent: '#4ADE80',
        textOnRing: '#15803D',
        diamond: '#16A34A',
        glow: '#22C55E',
      },
      light: {
        accent: '#15803D',
        textOnRing: '#86EFAC',
        diamond: '#16A34A',
        glow: '#16A34A',
      },
    },
  },
  fleumatico: {
    key: 'fleumatico',
    label: 'FLEUMÁTICO',
    element: 'Água',
    titles: ['DIPLOMATAS', 'PROFESSORES', 'TÉCNICOS'],
    qualities: [
      'Calmo',
      'Tranquilo',
      'Cumpridor',
      'Eficiente',
      'Conservador',
      'Prático',
      'Líder',
      'Diplomata',
      'Bem-humorado',
    ],
    defects: [
      { text: 'Desmotivado', x: 664, y: 468 },
      { text: 'Calculista', x: 782, y: 468 },
      { text: 'Introvertido', x: 662, y: 496 },
      { text: 'Desconfiado', x: 774, y: 496 },
      { text: 'Pretensioso', x: 658, y: 524 },
      { text: 'Temeroso', x: 758, y: 524 },
      { text: 'Contemplativo', x: 686, y: 552 },
      { text: 'Indeciso', x: 668, y: 580 },
    ],
    colors: {
      dark: {
        accent: '#60A5FA',
        textOnRing: '#1D4ED8',
        diamond: '#2563EB',
        glow: '#3B82F6',
      },
      light: {
        accent: '#1D4ED8',
        textOnRing: '#93C5FD',
        diamond: '#2563EB',
        glow: '#2563EB',
      },
    },
  },
};

function normalizeTraitKey(label: string): string {
  const clean = label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  if (clean === 'energico') return 'energetico';
  if (clean === 'autosuficiente') return 'autossuficiente';
  if (clean === 'antisocial') return 'antissocial';
  return clean;
}

function fallbackTraitValue(temperamentPct: number): number {
  let base = 0;
  if (temperamentPct <= 25) {
    base = temperamentPct * 1.6;
  } else if (temperamentPct <= 50) {
    base = 40 + (temperamentPct - 25) * 1.2;
  } else {
    base = 70 + (temperamentPct - 50) * 0.6;
  }
  return Math.min(100, Math.max(5, Math.round(base)));
}

function polarPoint(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((cx + r * Math.cos(rad)).toFixed(2)),
    y: Number((cy + r * Math.sin(rad)).toFixed(2)),
  };
}

function buildArcPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
  sweepFlag: 0 | 1
) {
  const p1 = polarPoint(cx, cy, r, startDeg);
  const p2 = polarPoint(cx, cy, r, endDeg);
  return `M ${p1.x} ${p1.y} A ${r} ${r} 0 0 ${sweepFlag} ${p2.x} ${p2.y}`;
}

function buildSectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
) {
  const p1 = polarPoint(cx, cy, r, startDeg);
  const p2 = polarPoint(cx, cy, r, endDeg);
  return `M ${cx} ${cy} L ${p1.x} ${p1.y} A ${r} ${r} 0 0 1 ${p2.x} ${p2.y} Z`;
}

export const TemperamentCircularMap: React.FC<TemperamentCircularMapProps> = ({
  percentages,
  primary,
  secondary,
  qualitiesScores = [],
  defectsScores = [],
}) => {
  const { isDark } = useReportTheme();
  const uid = useId().replace(/:/g, '');
  const [hoveredKey, setHoveredKey] = useState<TemperamentKey | null>(null);

  const qualityLookup = useMemo(() => {
    const map = new Map<string, number>();
    qualitiesScores.forEach((item) => {
      map.set(`${item.temperament}:${normalizeTraitKey(item.label)}`, item.value);
    });
    return map;
  }, [qualitiesScores]);

  const defectLookup = useMemo(() => {
    const map = new Map<string, number>();
    defectsScores.forEach((item) => {
      map.set(`${item.temperament}:${normalizeTraitKey(item.label)}`, item.value);
    });
    return map;
  }, [defectsScores]);

  const getQualityPct = (k: TemperamentKey, label: string): number => {
    const found = qualityLookup.get(`${k}:${normalizeTraitKey(label)}`);
    if (found !== undefined) return found;
    return fallbackTraitValue(percentages[k] ?? 0);
  };

  const getDefectPct = (k: TemperamentKey, label: string): number => {
    const found = defectLookup.get(`${k}:${normalizeTraitKey(label)}`);
    if (found !== undefined) return found;
    return fallbackTraitValue(percentages[k] ?? 0);
  };

  const cx = 600;
  const cy = 340;
  const rRing = 292;
  const rInner = 281;

  // Theme tokens
  const canvasBg = isDark ? '#14171C' : '#FFFFFF';
  const ringStroke = isDark ? '#F8FAFC' : '#1E293B';
  const ringTextOnInverse = isDark ? '#0F172A' : '#FFFFFF';
  const lineStroke = isDark ? '#F1F5F9' : '#1E293B';
  const bodyText = isDark ? '#E2E8F0' : '#1E293B';
  const mutedText = isDark ? '#94A3B8' : '#64748B';

  const ranked = (Object.entries(percentages) as Array<[TemperamentKey, number]>)
    .slice()
    .sort((a, b) => b[1] - a[1]);

  const effectivePrimary: TemperamentKey = primary || ranked[0]?.[0] || 'sanguineo';
  const effectiveSecondary: TemperamentKey | undefined =
    secondary && secondary !== effectivePrimary
      ? secondary
      : ranked.find(([k, v]) => k !== effectivePrimary && v > 0)?.[0];

  const getIntensityOpacity = (k: TemperamentKey) => {
    const pct = percentages[k] ?? 0;
    const isPrim = k === effectivePrimary;
    const isSec = k === effectiveSecondary;
    const isHov = hoveredKey === k;

    if (isPrim) return isDark ? (isHov ? 0.28 : 0.22) : isHov ? 0.18 : 0.14;
    if (isSec) return isDark ? (isHov ? 0.2 : 0.14) : isHov ? 0.13 : 0.09;
    const base = Math.max(0.035, Math.min(0.11, (pct / 100) * 0.18));
    return isHov ? base + 0.06 : base;
  };

  const getQuadrantOpacityFactor = (k: TemperamentKey) => {
    if (hoveredKey) return hoveredKey === k ? 1 : 0.65;
    if (k === effectivePrimary || k === effectiveSecondary) return 1;
    return 0.88;
  };

  const getColor = (k: TemperamentKey) =>
    isDark ? QUADRANTS[k].colors.dark : QUADRANTS[k].colors.light;

  const getRankLabel = (k: TemperamentKey) => {
    if (k === effectivePrimary) return 'Predominante';
    if (k === effectiveSecondary) return 'Secundário';
    return 'Composição';
  };

  const arcPaths: Record<TemperamentKey, string> = {
    sanguineo: buildArcPath(cx, cy, rRing, 187, 227, 1),
    colerico: buildArcPath(cx, cy, rRing, 313, 353, 1),
    melancolico: buildArcPath(cx, cy, rRing, 131, 173, 1),
    fleumatico: buildArcPath(cx, cy, rRing, 7, 49, 1),
  };

  const sectors: Record<TemperamentKey, string> = {
    sanguineo: buildSectorPath(cx, cy, rInner, 180, 270),
    colerico: buildSectorPath(cx, cy, rInner, 270, 360),
    melancolico: buildSectorPath(cx, cy, rInner, 90, 180),
    fleumatico: buildSectorPath(cx, cy, rInner, 0, 90),
  };

  const outerHighlightArcs: Record<TemperamentKey, string> = {
    sanguineo: buildArcPath(cx, cy, rInner - 3, 183, 267, 1),
    colerico: buildArcPath(cx, cy, rInner - 3, 273, 357, 1),
    melancolico: buildArcPath(cx, cy, rInner - 3, 93, 177, 1),
    fleumatico: buildArcPath(cx, cy, rInner - 3, 3, 87, 1),
  };

  const diamondCenters: Record<TemperamentKey, { x: number; y: number }> = {
    sanguineo: { x: 538, y: 282 },
    colerico: { x: 662, y: 282 },
    melancolico: { x: 538, y: 398 },
    fleumatico: { x: 662, y: 398 },
  };

  const titleAnchors: Record<
    TemperamentKey,
    { x: number; baseY: number; align: 'start' | 'end' }
  > = {
    sanguineo: { x: 472, baseY: 266, align: 'end' },
    colerico: { x: 728, baseY: 266, align: 'start' },
    melancolico: { x: 472, baseY: 382, align: 'end' },
    fleumatico: { x: 728, baseY: 382, align: 'start' },
  };

  const cornerMetrics: Record<
    TemperamentKey,
    { x: number; y: number; align: 'start' | 'end' }
  > = {
    sanguineo: { x: 392, y: 54, align: 'end' },
    colerico: { x: 808, y: 54, align: 'start' },
    melancolico: { x: 392, y: 610, align: 'end' },
    fleumatico: { x: 808, y: 610, align: 'start' },
  };

  const renderElementIcon = (k: TemperamentKey) => {
    switch (k) {
      case 'sanguineo':
        return (
          <g fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M -17 -7 H 6 C 11 -7 14 -10 14 -13.5 C 14 -16.5 11 -18.5 8 -18.5 C 5.5 -18.5 4 -17 4 -15" />
            <path d="M -20 0 H 13 C 17 0 20 3 20 6.5 C 20 10 17 12.5 13.5 12.5 C 10.5 12.5 8.5 10.5 8.5 8" />
            <path d="M -14 7 H 1 C 4.5 7 6.5 9.5 6.5 12.5 C 6.5 15 4.5 17 2 17 C -0.5 17 -2 15.5 -2 13.5" />
          </g>
        );
      case 'colerico':
        return (
          <g>
            <path
              d="M 1 -20 C 3 -12 14 -7 14 4 C 14 13 7 19 -1 19 C -9 19 -15 13 -15 4 C -15 -3 -10 -9 -6 -13 C -7 -8 -4 -5 -2 -6 C -4 -12 -2 -16 1 -20 Z"
              fill="#FFFFFF"
            />
            <path
              d="M 0 1 C 3 5 6 8 6 12 C 6 16 3 18 -0.5 18 C -4 18 -7 15 -7 11 C -7 7 -3 4 0 1 Z"
              fill={getColor('colerico').diamond}
            />
          </g>
        );
      case 'melancolico':
        return (
          <g>
            <path
              d="M -21 12 L -7 -10 L 0 0 L 7 -14 L 21 12 Z"
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M -7 -10 L -11 -3 L -7 -5 L -4 -3 Z M 7 -14 L 2 -4 L 7 -7 L 11 -4 Z"
              fill={getColor('melancolico').diamond}
            />
          </g>
        );
      case 'fleumatico':
        return (
          <g fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M -17 -8 Q -11 -13 -6 -8 T 6 -8 T 17 -8" />
            <path d="M -19 0 Q -13 -5 -7 0 T 6 0 T 19 0" />
            <path d="M -17 8 Q -11 3 -6 8 T 6 8 T 17 8" />
          </g>
        );
    }
  };

  return (
    <div className="rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#14171C] shadow-sm overflow-hidden transition-colors">
      <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Mapa Circular dos 4 Temperamentos
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Qualidades externas, defeitos internos e percentual individual de cada característica no seu perfil
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: getColor(effectivePrimary).accent }}
            />
            <span>
              Predominante:{' '}
              <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                {QUADRANTS[effectivePrimary].label} ({percentages[effectivePrimary]}%)
              </strong>
            </span>
          </span>
          {effectiveSecondary && (
            <>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: getColor(effectiveSecondary).accent }}
                />
                <span>
                  Secundário:{' '}
                  <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                    {QUADRANTS[effectiveSecondary].label} ({percentages[effectiveSecondary]}%)
                  </strong>
                </span>
              </span>
            </>
          )}
        </div>
      </div>

      <div className="w-full p-2 sm:p-4">
        <svg
          viewBox="0 0 1200 680"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Mapa Circular dos 4 Temperamentos: Sanguíneo ${percentages.sanguineo}%, Colérico ${percentages.colerico}%, Melancólico ${percentages.melancolico}%, Fleumático ${percentages.fleumatico}%`}
        >
          <defs>
            {(Object.keys(QUADRANTS) as TemperamentKey[]).map((k) => {
              const col = getColor(k);
              const opacity = getIntensityOpacity(k);
              return (
                <radialGradient
                  key={`grad_${k}`}
                  id={`${uid}_grad_${k}`}
                  cx="50%"
                  cy="50%"
                  r="55%"
                >
                  <stop offset="0%" stopColor={col.glow} stopOpacity={opacity * 1.15} />
                  <stop offset="70%" stopColor={col.glow} stopOpacity={opacity * 0.85} />
                  <stop offset="100%" stopColor={col.glow} stopOpacity={opacity * 0.45} />
                </radialGradient>
              );
            })}

            {(Object.keys(QUADRANTS) as TemperamentKey[]).map((k) => (
              <path key={`arc_${k}`} id={`${uid}_arc_${k}`} d={arcPaths[k]} fill="none" />
            ))}
          </defs>

          <rect x="0" y="0" width="1200" height="680" fill={canvasBg} />

          {(Object.keys(QUADRANTS) as TemperamentKey[]).map((k) => {
            const isPrim = k === effectivePrimary;
            const isSec = k === effectiveSecondary;
            const col = getColor(k);

            return (
              <g
                key={`sector_${k}`}
                style={{ opacity: getQuadrantOpacityFactor(k), transition: 'opacity 180ms ease' }}
                onMouseEnter={() => setHoveredKey(k)}
                onMouseLeave={() => setHoveredKey(null)}
                className="cursor-default"
              >
                <path d={sectors[k]} fill={`url(#${uid}_grad_${k})`} />
                {(isPrim || isSec) && (
                  <path
                    d={outerHighlightArcs[k]}
                    fill="none"
                    stroke={col.accent}
                    strokeWidth={isPrim ? 6 : 3.5}
                    strokeLinecap="round"
                    strokeOpacity={isPrim ? 0.95 : 0.65}
                  />
                )}
              </g>
            );
          })}

          <line x1={cx} y1={cy - rInner} x2={cx} y2={cy + rInner} stroke={lineStroke} strokeWidth="4" />
          <line x1={44} y1={cy} x2={1156} y2={cy} stroke={lineStroke} strokeWidth="4" />

          <circle
            cx={cx}
            cy={cy}
            r={rRing}
            fill="none"
            stroke={ringStroke}
            strokeWidth="22"
          />

          {(Object.keys(QUADRANTS) as TemperamentKey[]).map((k) => {
            const spec = QUADRANTS[k];
            const col = getColor(k);
            return (
              <text
                key={`ring_label_${k}`}
                fill={col.textOnRing}
                fontSize="14.5"
                fontWeight="900"
                letterSpacing="1.6"
                dominantBaseline="central"
              >
                <textPath href={`#${uid}_arc_${k}`} startOffset="50%" textAnchor="middle">
                  {spec.label}
                </textPath>
              </text>
            );
          })}

          {[
            { y: cy - rRing, key: 'top' },
            { y: cy + rRing, key: 'bottom' },
          ].map((pos) => (
            <g key={`defeitos_${pos.key}`}>
              <rect
                x={cx - 66}
                y={pos.y - 13}
                width="132"
                height="26"
                rx="13"
                fill={ringStroke}
              />
              <text
                x={cx}
                y={pos.y + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fill={ringTextOnInverse}
                fontSize="14"
                fontWeight="900"
                letterSpacing="2"
              >
                DEFEITOS
              </text>
            </g>
          ))}

          {/* Barras Verticais QUALIDADES */}
          <g>
            <rect x="18" y="68" width="26" height="544" rx="2" fill={ringStroke} />
            <rect x="16" y="274" width="30" height="132" rx="4" fill={ringStroke} />
            <text
              x="31"
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              transform={`rotate(-90 31 ${cy})`}
              fill={ringTextOnInverse}
              fontSize="14"
              fontWeight="900"
              letterSpacing="2.2"
            >
              QUALIDADES
            </text>
          </g>

          <g>
            <rect x="1156" y="68" width="26" height="544" rx="2" fill={ringStroke} />
            <rect x="1154" y="274" width="30" height="132" rx="4" fill={ringStroke} />
            <text
              x="1169"
              y={cy}
              textAnchor="middle"
              dominantBaseline="central"
              transform={`rotate(90 1169 ${cy})`}
              fill={ringTextOnInverse}
              fontSize="14"
              fontWeight="900"
              letterSpacing="2.2"
            >
              QUALIDADES
            </text>
          </g>

          {(Object.keys(QUADRANTS) as TemperamentKey[]).map((k) => {
            const spec = QUADRANTS[k];
            const col = getColor(k);
            const pct = percentages[k] ?? 0;
            const isPrim = k === effectivePrimary;
            const isSec = k === effectiveSecondary;
            const dc = diamondCenters[k];
            const ta = titleAnchors[k];
            const cm = cornerMetrics[k];
            const isLeft = k === 'sanguineo' || k === 'melancolico';
            const isTop = k === 'sanguineo' || k === 'colerico';

            const qualX = isLeft ? 60 : 1140;
            const qualStartY = isTop ? 92 : 378;

            return (
              <g
                key={`content_${k}`}
                style={{ opacity: getQuadrantOpacityFactor(k), transition: 'opacity 180ms ease' }}
                onMouseEnter={() => setHoveredKey(k)}
                onMouseLeave={() => setHoveredKey(null)}
              >
                {/* Características Positivas com percentual individual */}
                {spec.qualities.map((word, idx) => {
                  const val = getQualityPct(k, word);
                  return (
                    <text
                      key={`q_${k}_${idx}`}
                      x={qualX}
                      y={qualStartY + idx * 26.5}
                      textAnchor={isLeft ? 'start' : 'end'}
                      fontSize="13.5"
                    >
                      {isLeft ? (
                        <>
                          <tspan fill={bodyText} fontWeight={isPrim ? '700' : '500'}>
                            {word}{' '}
                          </tspan>
                          <tspan
                            fill={col.accent}
                            fontWeight="800"
                            fontSize="12"
                            className="font-mono tabular-nums"
                          >
                            {val}%
                          </tspan>
                        </>
                      ) : (
                        <>
                          <tspan
                            fill={col.accent}
                            fontWeight="800"
                            fontSize="12"
                            className="font-mono tabular-nums"
                          >
                            {val}%
                          </tspan>
                          <tspan fill={bodyText} fontWeight={isPrim ? '700' : '500'}>
                            {' '}{word}
                          </tspan>
                        </>
                      )}
                    </text>
                  );
                })}

                {/* Defeitos internos com percentual individual */}
                {spec.defects.map((item, idx) => {
                  const val = getDefectPct(k, item.text);
                  return (
                    <text
                      key={`d_${k}_${idx}`}
                      x={item.x}
                      y={item.y}
                      textAnchor="middle"
                      fontSize="11.5"
                    >
                      <tspan fill={bodyText} fontWeight={isPrim ? '700' : '500'}>
                        {item.text}{' '}
                      </tspan>
                      <tspan
                        fill={col.accent}
                        fontWeight="800"
                        fontSize="10.5"
                        className="font-mono tabular-nums"
                      >
                        {val}%
                      </tspan>
                    </text>
                  );
                })}

                {/* Título Interno (3 linhas) */}
                {spec.titles.map((line, idx) => (
                  <text
                    key={`title_${k}_${idx}`}
                    x={ta.x}
                    y={ta.baseY + idx * 20}
                    textAnchor={ta.align}
                    fill={col.accent}
                    fontSize="15.5"
                    fontWeight="900"
                    letterSpacing="0.4"
                  >
                    {line}
                  </text>
                ))}

                {/* Losango com Ícone do Elemento */}
                <g transform={`translate(${dc.x}, ${dc.y})`}>
                  {isPrim && (
                    <rect
                      x="-40"
                      y="-40"
                      width="80"
                      height="80"
                      rx="14"
                      transform="rotate(45)"
                      fill="none"
                      stroke={col.accent}
                      strokeWidth="2.5"
                      strokeOpacity="0.65"
                    />
                  )}
                  <rect
                    x="-35"
                    y="-35"
                    width="70"
                    height="70"
                    rx="11"
                    transform="rotate(45)"
                    fill={col.diamond}
                  />
                  {renderElementIcon(k)}
                </g>

                {/* Indicador Global de Intensidade do Quadrante */}
                <g>
                  <text
                    x={cm.x}
                    y={cm.y}
                    textAnchor={cm.align}
                    fill={isPrim || isSec ? col.accent : mutedText}
                    fontSize="11.5"
                    fontWeight="800"
                    letterSpacing="0.8"
                  >
                    {spec.label} · {spec.element.toUpperCase()}
                  </text>
                  <text
                    x={cm.x}
                    y={cm.y + 23}
                    textAnchor={cm.align}
                    fill={isPrim ? col.accent : bodyText}
                    fontSize={isPrim ? '24' : '19'}
                    fontWeight="900"
                    className="font-mono tabular-nums"
                  >
                    {pct}%
                  </text>
                  <text
                    x={cm.x}
                    y={cm.y + 39}
                    textAnchor={cm.align}
                    fill={isPrim || isSec ? col.accent : mutedText}
                    fontSize="10.5"
                    fontWeight={isPrim ? '800' : '600'}
                  >
                    {getRankLabel(k)}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
