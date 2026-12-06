import React, { useMemo, useState } from 'react';
import { Award, Layers, ListOrdered } from 'lucide-react';
import { StandardPrecisionRuler } from '../../../components/report-standard';
import type {
  ComputedDimensionScore,
  ComputedViaVirtueSummary,
} from '../types/bonus';
import {
  STRENGTH_TO_VIRTUE_MAP,
  VIA_VIRTUE_DEFS,
  analyzeViaVirtueBalanceAndSynergies,
  computeViaVirtueSummaries,
} from '../data/viaVirtues';

interface ViaVirtuesChartProps {
  dimensions: ComputedDimensionScore[];
  viaVirtues?: ComputedViaVirtueSummary[];
  isCompact?: boolean;
}

const RADAR_CX = 250;
const RADAR_CY = 190;
const RADAR_RADIUS = 114;

function polarPoint(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: RADAR_CX + radius * Math.cos(rad),
    y: RADAR_CY + radius * Math.sin(rad),
  };
}

export const ViaVirtuesChart: React.FC<ViaVirtuesChartProps> = ({
  dimensions,
  viaVirtues,
  isCompact = false,
}) => {
  const [strengthViewMode, setStrengthViewMode] = useState<'grouped' | 'ranking'>(
    'grouped'
  );

  const virtueSummaries = useMemo(() => {
    if (viaVirtues && viaVirtues.length === 6) return viaVirtues;
    return computeViaVirtueSummaries(dimensions);
  }, [viaVirtues, dimensions]);

  const balance = useMemo(
    () => analyzeViaVirtueBalanceAndSynergies(dimensions, virtueSummaries),
    [dimensions, virtueSummaries]
  );

  const dimensionById = useMemo(
    () => new Map(dimensions.map((d) => [d.dimensionId, d])),
    [dimensions]
  );

  const virtueById = useMemo(
    () => new Map(virtueSummaries.map((v) => [v.virtueId, v])),
    [virtueSummaries]
  );

  const rankedDimensions = useMemo(
    () =>
      [...dimensions].sort(
        (a, b) => (a.extra?.rank ?? 99) - (b.extra?.rank ?? 99) || b.score - a.score
      ),
    [dimensions]
  );

  // Hexagonal SVG geometry in canonical Peterson & Seligman order
  const radarGeometry = useMemo(() => {
    const rings = [25, 50, 75, 100];
    const vertices = VIA_VIRTUE_DEFS.map((def, idx) => {
      const angleDeg = -90 + idx * 60;
      const summary = virtueById.get(def.id);
      const pct = summary?.meanPercentage ?? 0;
      const meanScore = summary?.meanScore ?? 4;
      const outer = polarPoint(angleDeg, RADAR_RADIUS);
      const dataPt = polarPoint(angleDeg, (Math.max(8, pct) / 100) * RADAR_RADIUS);

      // Clean exterior label positioning
      let labelX = outer.x;
      let labelY = outer.y;
      let textAnchor: 'start' | 'middle' | 'end' = 'middle';
      if (idx === 0) {
        labelY = outer.y - 36;
      } else if (idx === 3) {
        labelY = outer.y + 24;
      } else if (idx === 1 || idx === 2) {
        labelX = outer.x + 16;
        labelY = outer.y - 4;
        textAnchor = 'start';
      } else {
        labelX = outer.x - 16;
        labelY = outer.y - 4;
        textAnchor = 'end';
      }

      return {
        def,
        summary,
        pct,
        meanScore,
        outer,
        dataPt,
        labelX,
        labelY,
        textAnchor,
        isDominant: summary?.rank === 1,
      };
    });

    const ringPolygons = rings.map((rPct) => {
      const pts = VIA_VIRTUE_DEFS.map((_, idx) => {
        const p = polarPoint(-90 + idx * 60, (rPct / 100) * RADAR_RADIUS);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      }).join(' ');
      const labelPos = polarPoint(-90, (rPct / 100) * RADAR_RADIUS);
      return { rPct, pts, labelY: labelPos.y };
    });

    const dataPolygon = vertices
      .map((v) => `${v.dataPt.x.toFixed(1)},${v.dataPt.y.toFixed(1)}`)
      .join(' ');

    return { vertices, ringPolygons, dataPolygon };
  }, [virtueById]);

  if (isCompact) {
    return (
      <div className="space-y-4">
        {/* Compact Top Grid: Hexagon + 6 Virtue Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 flex justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2">
            <svg
              viewBox="0 0 500 380"
              className="w-full max-w-[300px] h-auto select-none"
              role="img"
              aria-label="Gráfico Radar das 6 Virtudes Universais VIA"
            >
              {radarGeometry.ringPolygons.map((ring) => (
                <polygon
                  key={ring.rPct}
                  points={ring.pts}
                  fill="none"
                  className="stroke-slate-200 dark:stroke-slate-700"
                  strokeWidth={ring.rPct === 100 ? 1.5 : 1}
                  strokeDasharray={ring.rPct < 100 ? '3 3' : undefined}
                />
              ))}
              {radarGeometry.vertices.map((v) => (
                <line
                  key={`axis-${v.def.id}`}
                  x1={RADAR_CX}
                  y1={RADAR_CY}
                  x2={v.outer.x}
                  y2={v.outer.y}
                  className="stroke-slate-200 dark:stroke-slate-700"
                  strokeWidth={1}
                />
              ))}
              <polygon
                points={radarGeometry.dataPolygon}
                className="fill-amber-500/20 dark:fill-amber-400/20 stroke-amber-600 dark:stroke-amber-400"
                strokeWidth={2.2}
                strokeLinejoin="round"
              />
              {radarGeometry.vertices.map((v) => (
                <g key={`v-${v.def.id}`}>
                  <circle
                    cx={v.dataPt.x}
                    cy={v.dataPt.y}
                    r={v.isDominant ? 5.5 : 4}
                    fill={v.def.accentHex}
                    className="stroke-white dark:stroke-slate-900"
                    strokeWidth={1.8}
                  />
                  <text
                    x={v.labelX}
                    y={v.labelY}
                    textAnchor={v.textAnchor}
                    className="fill-slate-800 dark:fill-slate-100 text-[12px] font-bold"
                  >
                    {v.def.shortName}
                  </text>
                  <text
                    x={v.labelX}
                    y={v.labelY + 14}
                    textAnchor={v.textAnchor}
                    className="fill-slate-500 dark:fill-slate-400 font-mono text-[11px] font-bold"
                  >
                    {v.pct}%
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="sm:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {virtueSummaries.map((v) => (
              <div key={v.virtueId} className="px-3.5 py-2 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: v.accentHex }}
                    />
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {v.rank}ª · {v.name}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-slate-700 dark:text-slate-200 shrink-0">
                    {v.meanScore.toFixed(1)}/20 · {v.meanPercentage}%
                  </span>
                </div>
                <StandardPrecisionRuler
                  value={v.meanPercentage}
                  accentColor={v.accentHex}
                  size="sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Compact 6 Virtue Groups */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {virtueSummaries.map((v) => (
            <div
              key={v.virtueId}
              className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/35 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-slate-900 dark:text-white">
                  {v.name}
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-600 dark:text-slate-300">
                  {v.meanPercentage}% ({v.meanScore.toFixed(1)}/20)
                </span>
              </div>
              <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                {v.strengthIds.map((sid) => {
                  const dim = dimensionById.get(sid);
                  if (!dim) return null;
                  const rank = dim.extra?.rank ?? 99;
                  const isTop5 = rank <= 5;
                  return (
                    <span
                      key={sid}
                      className={`font-mono tabular-nums ${
                        isTop5
                          ? 'font-bold text-emerald-700 dark:text-emerald-300'
                          : ''
                      }`}
                    >
                      {rank}º {dim.shortName} ({dim.score}/20)
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Single-Elevation Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/35">
        <div className="p-3.5 space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Virtude Dominante (1ª de 6)
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {balance.dominantVirtue.name}
          </div>
          <div className="text-xs font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-300">
            Média {balance.dominantVirtue.meanScore.toFixed(1)}/20 ·{' '}
            {balance.dominantVirtue.meanPercentage}%
          </div>
        </div>

        <div className="p-3.5 space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Equilíbrio entre Virtudes
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {balance.balanceClassification}
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            Amplitude: {balance.spreadPct} p.p. ({balance.spreadScale.toFixed(1)} pts na escala)
          </div>
        </div>

        <div className="p-3.5 space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Distribuição das Forças Assinatura
          </div>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            Top 5 Forças Mapeadas
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            {balance.top5VirtueDistribution}
          </div>
        </div>
      </div>

      {/* 2. 6-Virtue Visual Overview: Hexagonal Radar + Comparative Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Hexagonal Vector Radar */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Perfil Hexagonal das 6 Virtudes
            </span>
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Escala 0–100% (média das forças)
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <svg
              viewBox="0 0 500 380"
              className="w-full max-w-[460px] h-auto select-none"
              role="img"
              aria-label="Mapa hexagonal das 6 Virtudes Universais IPIP-VIA-R"
            >
              {/* Concentric Hexagonal Rings */}
              {radarGeometry.ringPolygons.map((ring) => (
                <g key={ring.rPct}>
                  <polygon
                    points={ring.pts}
                    fill="none"
                    className="stroke-slate-300/90 dark:stroke-slate-700"
                    strokeWidth={ring.rPct === 100 ? 1.5 : 1}
                    strokeDasharray={ring.rPct < 100 ? '4 4' : undefined}
                  />
                  <text
                    x={RADAR_CX + 5}
                    y={ring.labelY + 11}
                    className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                  >
                    {ring.rPct}%
                  </text>
                </g>
              ))}

              {/* Radial Axes */}
              {radarGeometry.vertices.map((v) => (
                <line
                  key={`axis-${v.def.id}`}
                  x1={RADAR_CX}
                  y1={RADAR_CY}
                  x2={v.outer.x}
                  y2={v.outer.y}
                  className="stroke-slate-300/80 dark:stroke-slate-700"
                  strokeWidth={1}
                />
              ))}

              {/* Profile Polygon */}
              <polygon
                points={radarGeometry.dataPolygon}
                className="fill-amber-500/20 dark:fill-amber-400/20 stroke-amber-600 dark:stroke-amber-400"
                strokeWidth={2.5}
                strokeLinejoin="round"
              />

              {/* Vertices & Labels */}
              {radarGeometry.vertices.map((v) => (
                <g key={`vertex-${v.def.id}`}>
                  {v.isDominant && (
                    <circle
                      cx={v.dataPt.x}
                      cy={v.dataPt.y}
                      r={9}
                      fill={v.def.accentHex}
                      fillOpacity={0.22}
                    />
                  )}
                  <circle
                    cx={v.dataPt.x}
                    cy={v.dataPt.y}
                    r={v.isDominant ? 5.5 : 4.5}
                    fill={v.def.accentHex}
                    className="stroke-white dark:stroke-slate-900"
                    strokeWidth={2}
                  />
                  {v.def.radarLines.map((line, lIdx) => (
                    <text
                      key={lIdx}
                      x={v.labelX}
                      y={v.labelY + lIdx * 13}
                      textAnchor={v.textAnchor}
                      className={`text-[12px] ${
                        v.isDominant
                          ? 'fill-slate-950 dark:fill-white font-black'
                          : 'fill-slate-800 dark:fill-slate-100 font-bold'
                      }`}
                    >
                      {line}
                    </text>
                  ))}
                  <text
                    x={v.labelX}
                    y={v.labelY + v.def.radarLines.length * 13 + 2}
                    textAnchor={v.textAnchor}
                    className="fill-slate-500 dark:fill-slate-400 font-mono text-[11px] font-bold"
                  >
                    {v.pct}% · {v.meanScore.toFixed(1)}/20
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Comparative Ordered Panel of the 6 Virtues */}
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Hierarquia das 6 Virtudes Universais
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Média 4–20 | Média %
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1 flex flex-col justify-between">
            {virtueSummaries.map((v) => {
              const isDominant = v.rank === 1;
              const isLowest = v.rank === virtueSummaries.length;
              return (
                <div key={v.virtueId} className="px-4 py-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-5 h-5 rounded-md text-[10px] font-black font-mono tabular-nums text-white flex items-center justify-center shrink-0"
                        style={{ backgroundColor: v.accentHex }}
                      >
                        {v.rank}ª
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {v.name}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            ({v.strengthCount} forças)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs sm:text-sm font-mono font-black tabular-nums text-slate-900 dark:text-white">
                        {v.meanPercentage}%
                      </span>
                      <span className="ml-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        ({v.meanScore.toFixed(1)}/20)
                      </span>
                    </div>
                  </div>

                  <StandardPrecisionRuler
                    value={v.meanPercentage}
                    accentColor={v.accentHex}
                    ticks={[25, 50, 75]}
                    size="sm"
                  />

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`font-semibold ${
                        isDominant
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : isLowest
                          ? 'text-slate-500 dark:text-slate-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {v.roleLabel}
                    </span>
                    {v.topStrengthCount > 0 && (
                      <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300 font-semibold">
                        {v.topStrengthCount}{' '}
                        {v.topStrengthCount === 1
                          ? 'força no Top 5'
                          : 'forças no Top 5'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. 24 Forças Agrupadas por Virtude + Toggle para Ranking Geral */}
      <div className="space-y-3.5 pt-2 border-t border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white">
              {strengthViewMode === 'grouped'
                ? '24 Forças de Caráter Agrupadas pelas 6 Virtudes'
                : 'Ranking Geral das 24 Forças (1º ao 24º lugar)'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Posição global (1º–24º) e pontuação individual (4–20) preservadas integralmente.
            </p>
          </div>

          <div
            className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/70 p-0.5 print:hidden"
            role="tablist"
            aria-label="Modo de visualização das 24 forças"
          >
            <button
              type="button"
              role="tab"
              aria-selected={strengthViewMode === 'grouped'}
              onClick={() => setStrengthViewMode('grouped')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                strengthViewMode === 'grouped'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Por Virtude (6)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={strengthViewMode === 'ranking'}
              onClick={() => setStrengthViewMode('ranking')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                strengthViewMode === 'ranking'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Ranking 1º–24º</span>
            </button>
          </div>
        </div>

        {strengthViewMode === 'grouped' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {virtueSummaries.map((v) => (
              <div
                key={v.virtueId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <div className="px-4 py-3 bg-slate-50/90 dark:bg-slate-800/55 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: v.accentHex }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate">
                        {v.rank}ª · {v.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {v.strengthCount} forças · {v.roleLabel}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-black tabular-nums text-slate-900 dark:text-white">
                      {v.meanScore.toFixed(1)}/20
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      Média {v.meanPercentage}%
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {v.strengthIds.map((sid) => {
                    const dim = dimensionById.get(sid);
                    if (!dim) return null;
                    const rank = dim.extra?.rank ?? 99;
                    const isTop5 = rank <= 5;
                    const isBottom5 = rank >= 20;
                    return (
                      <div key={sid} className="px-4 py-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-md text-[11px] font-black font-mono tabular-nums flex items-center justify-center shrink-0 ${
                                isTop5
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {rank}º
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                              {dim.name}
                            </span>
                            {isTop5 && (
                              <Award
                                className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                                aria-label="Força Assinatura (Top 5)"
                              />
                            )}
                          </div>
                          <span className="text-xs font-mono font-bold tabular-nums text-slate-700 dark:text-slate-200 shrink-0">
                            {dim.score}/{dim.maxScore}{' '}
                            <span className="text-slate-400 dark:text-slate-500 font-normal">
                              ({dim.percentage}%)
                            </span>
                          </span>
                        </div>
                        <StandardPrecisionRuler
                          value={dim.percentage}
                          accentColor={
                            isTop5
                              ? '#10B981'
                              : isBottom5
                              ? '#64748B'
                              : v.accentHex
                          }
                          size="sm"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {rankedDimensions.map((d, idx) => {
              const rank = d.extra?.rank ?? idx + 1;
              const isTop5 = rank <= 5;
              const isBottom5 = rank >= 20;
              const virtue = STRENGTH_TO_VIRTUE_MAP[d.dimensionId];
              return (
                <div
                  key={d.dimensionId}
                  className={`p-3 rounded-xl border ${
                    isTop5
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/70'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md text-[11px] font-black font-mono tabular-nums flex items-center justify-center shrink-0 ${
                          isTop5
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {rank}º
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            {d.name}
                          </span>
                          {isTop5 && (
                            <Award className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </div>
                        {virtue && (
                          <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                            Virtude: {virtue.name}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold tabular-nums text-slate-700 dark:text-slate-200 shrink-0">
                      {d.score}/{d.maxScore}
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={d.percentage}
                    accentColor={
                      isTop5
                        ? '#10B981'
                        : isBottom5
                        ? '#64748B'
                        : virtue?.accentHex || '#4F46E5'
                    }
                    size="sm"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
