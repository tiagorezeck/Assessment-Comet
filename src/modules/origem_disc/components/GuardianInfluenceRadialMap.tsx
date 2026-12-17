import React, { useMemo, useState } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import type { DiscFactor, GuardianFactorSummary, OrigemDiscResult } from '../types';

export interface GuardianInfluenceRadialMapProps {
  result: OrigemDiscResult;
}

type InfluenceClassification = 'Contrariedade' | 'Equilíbrio' | 'Espelhamento';

interface FactorPointData {
  factor: DiscFactor;
  factorName: string;
  rawPct: number;
  displayPct: number;
  count: number;
  validTotal: number;
  classification: InfluenceClassification;
  mathX: number;
  mathY: number;
  visualX: number;
  visualY: number;
  isDisplaced: boolean;
}

interface GuardianPlotData {
  id: string;
  label: string;
  relation: string;
  color: string;
  orderIndex: number;
  points: Record<DiscFactor, FactorPointData>;
  polygonPointsAttr: string;
}

interface ActiveTooltip {
  guardianId: string;
  guardianLabel: string;
  guardianColor: string;
  factor: DiscFactor;
  factorName: string;
  rawPct: number;
  displayPct: number;
  count: number;
  validTotal: number;
  classification: InfluenceClassification;
  svgX: number;
  svgY: number;
}

const FACTOR_ORDER: DiscFactor[] = ['D', 'I', 'S', 'C'];

const QUADRANT_CONFIG: Record<
  DiscFactor,
  {
    factor: DiscFactor;
    name: string;
    angleDeg: number;
    angleRad: number;
    strokeHex: string;
    glowHex: string;
    labelFillClass: string;
    subFillClass: string;
    labelX: number;
    labelY: number;
    subY: number;
    clipRect: { x: number; y: number; width: number; height: number };
    arcPath: string;
    glowPath: string;
  }
> = {
  D: {
    factor: 'D',
    name: 'Dominância',
    angleDeg: -135,
    angleRad: (-135 * Math.PI) / 180,
    strokeHex: '#DC2626',
    glowHex: '#EF4444',
    labelFillClass: 'fill-red-700 dark:fill-red-400',
    subFillClass: 'fill-red-800 dark:fill-red-300',
    labelX: 98,
    labelY: 90,
    subY: 112,
    clipRect: { x: 0, y: 0, width: 300, height: 300 },
    arcPath: 'M 95 300 A 205 205 0 0 1 300 95',
    glowPath: 'M 300 300 L 38 300 L 38 86 Q 38 38 86 38 L 300 38 Z',
  },
  I: {
    factor: 'I',
    name: 'Influência',
    angleDeg: -45,
    angleRad: (-45 * Math.PI) / 180,
    strokeHex: '#D97706',
    glowHex: '#F59E0B',
    labelFillClass: 'fill-amber-700 dark:fill-amber-400',
    subFillClass: 'fill-amber-800 dark:fill-amber-300',
    labelX: 502,
    labelY: 90,
    subY: 112,
    clipRect: { x: 300, y: 0, width: 300, height: 300 },
    arcPath: 'M 300 95 A 205 205 0 0 1 505 300',
    glowPath: 'M 300 300 L 300 38 L 514 38 Q 562 38 562 86 L 562 300 Z',
  },
  S: {
    factor: 'S',
    name: 'Estabilidade',
    angleDeg: 45,
    angleRad: (45 * Math.PI) / 180,
    strokeHex: '#059669',
    glowHex: '#10B981',
    labelFillClass: 'fill-emerald-700 dark:fill-emerald-400',
    subFillClass: 'fill-emerald-800 dark:fill-emerald-300',
    labelX: 502,
    labelY: 492,
    subY: 514,
    clipRect: { x: 300, y: 300, width: 300, height: 300 },
    arcPath: 'M 505 300 A 205 205 0 0 1 300 505',
    glowPath: 'M 300 300 L 562 300 L 562 514 Q 562 562 514 562 L 300 562 Z',
  },
  C: {
    factor: 'C',
    name: 'Conformidade',
    angleDeg: 135,
    angleRad: (135 * Math.PI) / 180,
    strokeHex: '#2563EB',
    glowHex: '#3B82F6',
    labelFillClass: 'fill-blue-800 dark:fill-blue-400',
    subFillClass: 'fill-blue-900 dark:fill-blue-300',
    labelX: 98,
    labelY: 492,
    subY: 514,
    clipRect: { x: 0, y: 300, width: 300, height: 300 },
    arcPath: 'M 300 505 A 205 205 0 0 1 95 300',
    glowPath: 'M 300 300 L 300 562 L 86 562 Q 38 562 38 514 L 38 300 Z',
  },
};

const GUARDIAN_PALETTE = [
  '#2563EB', // 1º Pai - Azul
  '#7C3AED', // 2º Mãe - Roxo
  '#059669', // 3º (ex: Avó) - Verde
  '#EA580C', // 4º - Laranja
  '#DB2777', // 5º - Magenta
  '#0891B2', // 6º - Ciano
  '#4338CA', // 7º - Índigo
  '#E11D48', // 8º - Carmim
];

function getGuardianColor(index: number): string {
  if (index < GUARDIAN_PALETTE.length) {
    return GUARDIAN_PALETTE[index];
  }
  const hue = (index * 137.508) % 360;
  return `hsl(${Math.round(hue)}, 72%, 44%)`;
}

/**
 * Classifica o percentual EXATO (sem arredondar antes):
 * - 0% a 49,99%: Contrariedade
 * - Exatamente 50%: Equilíbrio
 * - 50,01% a 100%: Espelhamento
 */
function classifyPercentage(rawPct: number): InfluenceClassification {
  if (Math.abs(rawPct - 50) <= 1e-6) return 'Equilíbrio';
  if (rawPct < 50) return 'Contrariedade';
  return 'Espelhamento';
}

function getClassificationBadgeClasses(classification: InfluenceClassification): string {
  switch (classification) {
    case 'Contrariedade':
      return 'bg-rose-100/95 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/70';
    case 'Equilíbrio':
      return 'bg-amber-100/95 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/70';
    case 'Espelhamento':
      return 'bg-emerald-100/95 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/70';
  }
}

function getClassificationColorHex(classification: InfluenceClassification): string {
  switch (classification) {
    case 'Contrariedade':
      return '#EF4444';
    case 'Equilíbrio':
      return '#F59E0B';
    case 'Espelhamento':
      return '#10B981';
  }
}

function formatPctDisplay(rawPct: number, integerPct: number): string {
  if (rawPct > 49 && rawPct < 51 && Math.abs(rawPct - 50) > 1e-6) {
    return `${rawPct.toFixed(1).replace('.', ',')}%`;
  }
  return `${integerPct}%`;
}

function formatPctTooltip(rawPct: number): string {
  if (Math.abs(rawPct - Math.round(rawPct)) <= 1e-6) {
    return `${Math.round(rawPct)}%`;
  }
  return `${rawPct.toFixed(1).replace('.', ',')}%`;
}

const CX = 300;
const CY = 300;
const R_MAX = 205;

export const GuardianInfluenceRadialMap: React.FC<GuardianInfluenceRadialMapProps> = ({
  result,
}) => {
  const [selectedGuardianId, setSelectedGuardianId] = useState<string | null>(null);
  const [activeTooltip, setActiveTooltip] = useState<ActiveTooltip | null>(null);

  const guardiansData: GuardianPlotData[] = useMemo(() => {
    const rawList: GuardianFactorSummary[] = [];

    if (result.paiSummary && result.paiSummary.totalValidOpportunities > 0) {
      rawList.push(result.paiSummary);
    }
    if (result.maeSummary && result.maeSummary.totalValidOpportunities > 0) {
      rawList.push(result.maeSummary);
    }
    if (Array.isArray(result.otherGuardianSummaries)) {
      result.otherGuardianSummaries.forEach((og) => {
        if (og.totalRecognized > 0 && og.totalValidOpportunities > 0) {
          rawList.push(og);
        }
      });
    }

    // 1. Posições matemáticas exatas por responsável e fator
    const prelim = rawList.map((g, idx) => {
      const color = getGuardianColor(idx);
      const pts = {} as Record<DiscFactor, FactorPointData>;

      for (const f of FACTOR_ORDER) {
        const m = g.factors[f];
        const rawPct =
          m && m.validTotal > 0
            ? Math.max(0, Math.min(100, (m.count / m.validTotal) * 100))
            : Math.max(0, Math.min(100, m?.percentage ?? 0));
        const displayPct =
          m && typeof m.percentage === 'number' ? m.percentage : Math.round(rawPct);
        const classification = classifyPercentage(rawPct);
        const radius = (rawPct / 100) * R_MAX;
        const angleRad = QUADRANT_CONFIG[f].angleRad;
        const mathX = CX + radius * Math.cos(angleRad);
        const mathY = CY + radius * Math.sin(angleRad);

        pts[f] = {
          factor: f,
          factorName: QUADRANT_CONFIG[f].name,
          rawPct,
          displayPct,
          count: m?.count ?? 0,
          validTotal: m?.validTotal ?? 0,
          classification,
          mathX,
          mathY,
          visualX: mathX,
          visualY: mathY,
          isDisplaced: false,
        };
      }

      const polygonPointsAttr = FACTOR_ORDER.map(
        (f) => `${pts[f].mathX.toFixed(2)},${pts[f].mathY.toFixed(2)}`
      ).join(' ');

      return {
        id: g.guardianId,
        label: g.label,
        relation: g.relation,
        color,
        orderIndex: idx,
        points: pts,
        polygonPointsAttr,
      };
    });

    // 2. Deslocamento visual mínimo APENAS quando pontos sobrepostos impedirem distinção
    for (const f of FACTOR_ORDER) {
      const angleRad = QUADRANT_CONFIG[f].angleRad;
      const perpX = -Math.sin(angleRad);
      const perpY = Math.cos(angleRad);

      // Agrupa pontos próximos ao longo do mesmo eixo
      const visited = new Set<number>();
      for (let i = 0; i < prelim.length; i++) {
        if (visited.has(i)) continue;
        const cluster = [i];
        const pA = prelim[i].points[f];
        for (let j = i + 1; j < prelim.length; j++) {
          if (visited.has(j)) continue;
          const pB = prelim[j].points[f];
          const dist = Math.hypot(pA.mathX - pB.mathX, pA.mathY - pB.mathY);
          if (dist <= 7.5) {
            cluster.push(j);
          }
        }
        if (cluster.length > 1) {
          cluster.forEach((gIdx, posInCluster) => {
            visited.add(gIdx);
            const centeredOffset = (posInCluster - (cluster.length - 1) / 2) * 8.5;
            const pt = prelim[gIdx].points[f];
            pt.visualX = pt.mathX + perpX * centeredOffset;
            pt.visualY = pt.mathY + perpY * centeredOffset;
            pt.isDisplaced = Math.abs(centeredOffset) > 0.1;
          });
        } else {
          visited.add(i);
        }
      }
    }

    return prelim;
  }, [result.paiSummary, result.maeSummary, result.otherGuardianSummaries]);

  const hasEnoughData =
    result.sharedReferences.totalValidAlternatives >= 4 && guardiansData.length > 0;

  // Distribuição dos cards laterais ao redor do gráfico central (espelhando a referência)
  const { leftGuardians, rightGuardians, overflowGuardians } = useMemo(() => {
    const left: GuardianPlotData[] = [];
    const right: GuardianPlotData[] = [];
    const overflow: GuardianPlotData[] = [];

    if (guardiansData.length <= 2) {
      if (guardiansData[0]) left.push(guardiansData[0]);
      if (guardiansData[1]) right.push(guardiansData[1]);
    } else if (guardiansData.length === 3) {
      // Idêntico à referência: Pai + Avó à esquerda, Mãe à direita (com "Como interpretar?" abaixo)
      left.push(guardiansData[0], guardiansData[2]);
      right.push(guardiansData[1]);
    } else if (guardiansData.length === 4) {
      left.push(guardiansData[0], guardiansData[2]);
      right.push(guardiansData[1], guardiansData[3]);
    } else {
      left.push(guardiansData[0], guardiansData[2]);
      right.push(guardiansData[1], guardiansData[3]);
      overflow.push(...guardiansData.slice(4));
    }

    return {
      leftGuardians: left,
      rightGuardians: right,
      overflowGuardians: overflow,
    };
  }, [guardiansData]);

  // Ordena para que o responsável destacado fique sempre na camada superior do SVG
  const orderedPlotGuardians = useMemo(() => {
    if (!selectedGuardianId) return guardiansData;
    return [...guardiansData].sort((a, b) => {
      if (a.id === selectedGuardianId) return 1;
      if (b.id === selectedGuardianId) return -1;
      return a.orderIndex - b.orderIndex;
    });
  }, [guardiansData, selectedGuardianId]);

  const handleToggleGuardian = (guardianId: string) => {
    setSelectedGuardianId((prev) => (prev === guardianId ? null : guardianId));
  };

  const renderGuardianCard = (g: GuardianPlotData) => {
    const isSelected = selectedGuardianId === g.id;
    const isDimmed = selectedGuardianId !== null && !isSelected;
    const showRelationSub =
      g.relation &&
      g.relation.trim().toLowerCase() !== g.label.trim().toLowerCase() &&
      g.id !== 'pai' &&
      g.id !== 'mae';

    return (
      <button
        key={g.id}
        type="button"
        onClick={() => handleToggleGuardian(g.id)}
        className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          isSelected
            ? 'bg-white dark:bg-slate-800/90 shadow-md ring-2'
            : 'bg-slate-50/90 dark:bg-slate-800/45 border-slate-200/90 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800/75 shadow-xs'
        } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
        style={
          isSelected
            ? {
                borderColor: g.color,
                boxShadow: `0 6px 20px -6px ${g.color}40`,
              }
            : undefined
        }
        aria-pressed={isSelected}
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70 dark:border-slate-700/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0 shadow-xs"
              style={{ backgroundColor: g.color }}
            />
            <div className="min-w-0">
              <div className="text-sm font-black text-slate-900 dark:text-white truncate leading-tight">
                {g.label}
              </div>
              {showRelationSub && (
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {g.relation}
                </div>
              )}
            </div>
          </div>
          {isSelected && (
            <span
              className="text-[10px] font-extrabold uppercase tracking-wider shrink-0"
              style={{ color: g.color }}
            >
              Em foco
            </span>
          )}
        </div>

        <div className="mt-3 space-y-2.5">
          {FACTOR_ORDER.map((f) => {
            const pt = g.points[f];
            return (
              <div key={f} className="flex items-start gap-2.5">
                <span className="text-xs font-black text-slate-700 dark:text-slate-200 w-4 pt-0.5 shrink-0">
                  {f}
                </span>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white leading-none">
                      {formatPctDisplay(pt.rawPct, pt.displayPct)}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                      {pt.count}/{pt.validTotal}
                    </span>
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full border text-[11px] font-bold leading-tight ${getClassificationBadgeClasses(
                      pt.classification
                    )}`}
                  >
                    {pt.classification}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </button>
    );
  };

  const renderInterpretLegendCard = () => (
    <div className="rounded-2xl p-4 sm:p-5 bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/90 dark:border-slate-700/80 shadow-xs space-y-3">
      <h4 className="text-sm font-black text-slate-900 dark:text-white">
        Como interpretar?
      </h4>
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-3.5 h-3.5 rounded-full bg-rose-500 shrink-0 shadow-xs" />
            <span className="font-black font-mono tabular-nums text-slate-900 dark:text-white">
              0 – 49%
            </span>
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Contrariedade
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-3.5 h-3.5 rounded-full bg-amber-500 shrink-0 shadow-xs" />
            <span className="font-black font-mono tabular-nums text-slate-900 dark:text-white">
              50%
            </span>
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Equilíbrio
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 shrink-0 shadow-xs" />
            <span className="font-black font-mono tabular-nums text-slate-900 dark:text-white">
              51 – 100%
            </span>
          </div>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Espelhamento
          </span>
        </div>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug pt-2 border-t border-slate-200/70 dark:border-slate-700/60">
        As cores das pessoas identificam os responsáveis; as cores acima indicam a faixa de convergência em relação ao ponto de equilíbrio (50%).
      </p>
    </div>
  );

  return (
    <section
      aria-label="Mapa de Influência dos Responsáveis — ORIGEM DISC"
      className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white via-slate-50/50 to-white dark:from-slate-900 dark:via-slate-900/95 dark:to-slate-950 p-5 sm:p-7 shadow-sm space-y-6"
    >
      {/* 1. Título, Subtítulo & Legenda Dinâmica dos Responsáveis */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 dark:text-white leading-none">
            ORIGEM DISC
          </h3>
          <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300">
            Mapa de Influência dos Responsáveis
          </p>
        </div>

        {hasEnoughData && (
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filtrar responsável no gráfico"
              className="inline-flex flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 shadow-xs"
            >
              {guardiansData.map((g) => {
                const isSelected = selectedGuardianId === g.id;
                const isDimmed = selectedGuardianId !== null && !isSelected;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleToggleGuardian(g.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      isSelected
                        ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs ring-1 ring-slate-300 dark:ring-slate-600'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-700/60'
                    } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: g.color }}
                    />
                    <span>{g.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedGuardianId && (
              <button
                type="button"
                onClick={() => {
                  setSelectedGuardianId(null);
                  setActiveTooltip(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ver todos</span>
              </button>
            )}
          </div>
        )}
      </div>

      {!hasEnoughData ? (
        <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 text-center space-y-2">
          <AlertCircle className="w-7 h-7 text-slate-400 mx-auto" />
          <div className="text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Dados insuficientes no Bloco A para gerar o Mapa Radial
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            A maioria dos itens de referências familiares foi assinalada como &ldquo;Não me lembro&rdquo;. Sem respostas válidas mínimas, o gráfico preserva integridade e não estima pontos artificiais.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Composição Principal: Cards Esquerda — Gráfico Radial Central — Cards Direita + Como interpretar? */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            {/* Coluna Esquerda (Desktop) */}
            {leftGuardians.length > 0 && (
              <div className="hidden lg:flex lg:col-span-3 flex-col gap-4 justify-center">
                {leftGuardians.map((g) => renderGuardianCard(g))}
              </div>
            )}

            {/* Gráfico Radial Central de 4 Quadrantes */}
            <div
              className={`relative flex flex-col items-center justify-center ${
                leftGuardians.length > 0 ? 'lg:col-span-6' : 'lg:col-span-9'
              }`}
            >
              <div className="relative w-full max-w-[540px] aspect-square mx-auto select-none">
                <svg
                  viewBox="0 0 600 600"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Gráfico radial de quatro quadrantes DISC comparando os responsáveis avaliados"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) {
                      setActiveTooltip(null);
                    }
                  }}
                >
                  <defs>
                    <radialGradient id="origem-glow-D" cx="72%" cy="72%" r="75%">
                      <stop offset="0%" stopColor="#EF4444" stopOpacity="0.18" />
                      <stop offset="65%" stopColor="#FCA5A5" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#FEE2E2" stopOpacity="0.03" />
                    </radialGradient>
                    <radialGradient id="origem-glow-I" cx="28%" cy="72%" r="75%">
                      <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.18" />
                      <stop offset="65%" stopColor="#FCD34D" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0.03" />
                    </radialGradient>
                    <radialGradient id="origem-glow-S" cx="28%" cy="28%" r="75%">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
                      <stop offset="65%" stopColor="#6EE7B7" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#D1FAE5" stopOpacity="0.03" />
                    </radialGradient>
                    <radialGradient id="origem-glow-C" cx="72%" cy="28%" r="75%">
                      <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
                      <stop offset="65%" stopColor="#93C5FD" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.03" />
                    </radialGradient>

                    <clipPath id="origem-clip-D">
                      <rect x="0" y="0" width="300" height="300" />
                    </clipPath>
                    <clipPath id="origem-clip-I">
                      <rect x="300" y="0" width="300" height="300" />
                    </clipPath>
                    <clipPath id="origem-clip-S">
                      <rect x="300" y="300" width="300" height="300" />
                    </clipPath>
                    <clipPath id="origem-clip-C">
                      <rect x="0" y="300" width="300" height="300" />
                    </clipPath>
                  </defs>

                  {/* 1. Fundo suave dos 4 quadrantes com transparência */}
                  {FACTOR_ORDER.map((f) => {
                    const cfg = QUADRANT_CONFIG[f];
                    return (
                      <path
                        key={`glow-${f}`}
                        d={cfg.glowPath}
                        fill={`url(#origem-glow-${f})`}
                        clipPath={`url(#origem-clip-${f})`}
                      />
                    );
                  })}

                  {/* 2. Zona interna (0% a 50%) sutilmente destacada para contrastar com >50% */}
                  <circle
                    cx={CX}
                    cy={CY}
                    r={R_MAX * 0.5}
                    className="fill-slate-900/[0.045] dark:fill-white/[0.045]"
                  />

                  {/* 3. Linhas circulares de referência (25%, 50%, 75%) */}
                  <circle
                    cx={CX}
                    cy={CY}
                    r={R_MAX * 0.25}
                    fill="none"
                    className="stroke-slate-400/45 dark:stroke-slate-500/45"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r={R_MAX * 0.5}
                    fill="none"
                    className="stroke-slate-800/65 dark:stroke-slate-200/65"
                    strokeWidth="1.75"
                    strokeDasharray="5 4"
                  />
                  <circle
                    cx={CX}
                    cy={CY}
                    r={R_MAX * 0.75}
                    fill="none"
                    className="stroke-slate-400/50 dark:stroke-slate-500/50"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />

                  {/* 4. Eixos Cardeais (divisores dos 4 quadrantes) */}
                  <line
                    x1={CX - R_MAX}
                    y1={CY}
                    x2={CX + R_MAX}
                    y2={CY}
                    className="stroke-slate-700/45 dark:stroke-slate-300/40"
                    strokeWidth="1.5"
                  />
                  <line
                    x1={CX}
                    y1={CY - R_MAX}
                    x2={CX}
                    y2={CY + R_MAX}
                    className="stroke-slate-700/45 dark:stroke-slate-300/40"
                    strokeWidth="1.5"
                  />

                  {/* 5. Arcos externos temáticos de 100% por quadrante */}
                  {FACTOR_ORDER.map((f) => {
                    const cfg = QUADRANT_CONFIG[f];
                    return (
                      <path
                        key={`arc-${f}`}
                        d={cfg.arcPath}
                        fill="none"
                        stroke={cfg.strokeHex}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* 6. Eixos diagonais dos 4 fatores DISC + marcas de escala (25%, 50%, 75%, 100%) */}
                  {FACTOR_ORDER.map((f) => {
                    const cfg = QUADRANT_CONFIG[f];
                    const endX = CX + R_MAX * Math.cos(cfg.angleRad);
                    const endY = CY + R_MAX * Math.sin(cfg.angleRad);
                    const midX = CX + R_MAX * 0.5 * Math.cos(cfg.angleRad);
                    const midY = CY + R_MAX * 0.5 * Math.sin(cfg.angleRad);

                    return (
                      <g key={`axis-${f}`}>
                        <line
                          x1={CX}
                          y1={CY}
                          x2={endX}
                          y2={endY}
                          stroke={cfg.strokeHex}
                          strokeOpacity="0.32"
                          strokeWidth="1.25"
                          strokeDasharray="3 3"
                        />
                        {/* Marcador escuro exato de 50% no eixo do fator */}
                        <circle
                          cx={midX}
                          cy={midY}
                          r="3.2"
                          className="fill-slate-900 dark:fill-slate-100"
                        />
                      </g>
                    );
                  })}

                  {/* Identificação discreta dos percentuais nos eixos de referência */}
                  {[25, 75, 100].map((pct) => {
                    const pos = CY - (pct / 100) * R_MAX;
                    return (
                      <text
                        key={`scale-${pct}`}
                        x={CX + 6}
                        y={pos - 3}
                        fontSize="9.5"
                        fontWeight="700"
                        className="fill-slate-500 dark:fill-slate-400 font-mono"
                      >
                        {pct}%
                      </text>
                    );
                  })}

                  {/* 7. Letras e nomes completos dos 4 quadrantes (D, I, S, C) */}
                  {FACTOR_ORDER.map((f) => {
                    const cfg = QUADRANT_CONFIG[f];
                    return (
                      <g key={`q-label-${f}`} textAnchor="middle">
                        <text
                          x={cfg.labelX}
                          y={cfg.labelY}
                          fontSize="40"
                          fontWeight="900"
                          className={`tracking-tight ${cfg.labelFillClass}`}
                        >
                          {cfg.factor}
                        </text>
                        <text
                          x={cfg.labelX}
                          y={cfg.subY}
                          fontSize="13.5"
                          fontWeight="700"
                          className={cfg.subFillClass}
                        >
                          {cfg.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* 8. Polígonos translúcidos e linhas contínuas de cada responsável */}
                  {orderedPlotGuardians.map((g) => {
                    const isSelected = selectedGuardianId === g.id;
                    const isDimmed = selectedGuardianId !== null && !isSelected;
                    const fillOpacity = isSelected ? 0.2 : isDimmed ? 0.03 : 0.11;
                    const strokeOpacity = isSelected ? 1 : isDimmed ? 0.18 : 0.92;
                    const strokeWidth = isSelected ? 3.2 : 2.35;

                    return (
                      <polygon
                        key={`poly-${g.id}`}
                        points={g.polygonPointsAttr}
                        fill={g.color}
                        fillOpacity={fillOpacity}
                        stroke={g.color}
                        strokeOpacity={strokeOpacity}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                        className="transition-all duration-200 pointer-events-none"
                      />
                    );
                  })}

                  {/* 9. Marcadores escuros "50%" nos 4 eixos cardeais sobre o anel de equilíbrio */}
                  {[
                    { x: CX, y: CY - R_MAX * 0.5 },
                    { x: CX + R_MAX * 0.5, y: CY },
                    { x: CX, y: CY + R_MAX * 0.5 },
                    { x: CX - R_MAX * 0.5, y: CY },
                  ].map((pos, idx) => (
                    <g
                      key={`badge-50-${idx}`}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      className="pointer-events-none"
                    >
                      <rect
                        x="-18"
                        y="-10"
                        width="36"
                        height="20"
                        rx="10"
                        className="fill-slate-900 dark:fill-slate-100"
                      />
                      <text
                        x="0"
                        y="3.5"
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="800"
                        className="fill-white dark:fill-slate-900 font-mono"
                      >
                        50%
                      </text>
                    </g>
                  ))}

                  {/* 10. Marcadores circulares nos 4 pontos por responsável + alvos de hover/toque */}
                  {orderedPlotGuardians.map((g) => {
                    const isSelected = selectedGuardianId === g.id;
                    const isDimmed = selectedGuardianId !== null && !isSelected;

                    return FACTOR_ORDER.map((f) => {
                      const pt = g.points[f];
                      const isHovered =
                        activeTooltip?.guardianId === g.id && activeTooltip?.factor === f;
                      const dotRadius = isHovered ? 7.5 : isSelected ? 6.5 : 5.5;

                      const openPointTooltip = () => {
                        setActiveTooltip({
                          guardianId: g.id,
                          guardianLabel: g.label,
                          guardianColor: g.color,
                          factor: f,
                          factorName: pt.factorName,
                          rawPct: pt.rawPct,
                          displayPct: pt.displayPct,
                          count: pt.count,
                          validTotal: pt.validTotal,
                          classification: pt.classification,
                          svgX: pt.visualX,
                          svgY: pt.visualY,
                        });
                      };

                      return (
                        <g
                          key={`dot-${g.id}-${f}`}
                          style={{ opacity: isDimmed ? 0.2 : 1 }}
                          className="transition-opacity duration-200 cursor-pointer"
                          onMouseEnter={openPointTooltip}
                          onMouseLeave={() =>
                            setActiveTooltip((curr) =>
                              curr?.guardianId === g.id && curr?.factor === f ? null : curr
                            )
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            if (
                              activeTooltip?.guardianId === g.id &&
                              activeTooltip?.factor === f
                            ) {
                              setActiveTooltip(null);
                            } else {
                              openPointTooltip();
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          aria-label={`${g.label}, ${pt.factor} (${pt.factorName}): ${formatPctTooltip(
                            pt.rawPct
                          )}, ${pt.classification}`}
                          onFocus={openPointTooltip}
                          onBlur={() => setActiveTooltip(null)}
                        >
                          {/* Guia sutil até a posição exata quando houve micro-deslocamento por colisão */}
                          {pt.isDisplaced && (
                            <line
                              x1={pt.mathX}
                              y1={pt.mathY}
                              x2={pt.visualX}
                              y2={pt.visualY}
                              stroke={g.color}
                              strokeWidth="1.25"
                              strokeOpacity="0.65"
                            />
                          )}
                          {/* Área ampliada para toque confortável em mobile */}
                          <circle cx={pt.visualX} cy={pt.visualY} r="15" fill="transparent" />
                          {/* Ponto circular real */}
                          <circle
                            cx={pt.visualX}
                            cy={pt.visualY}
                            r={dotRadius}
                            fill={g.color}
                            className="stroke-white dark:stroke-slate-900"
                            strokeWidth="2"
                          />
                        </g>
                      );
                    });
                  })}
                </svg>

                {/* Tooltip interativo (Desktop hover / Mobile touch) */}
                {activeTooltip && (
                  <div
                    className="pointer-events-none absolute z-20 min-w-[185px] max-w-[235px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm p-3 shadow-xl text-xs space-y-1.5"
                    style={{
                      left: `${Math.min(78, Math.max(22, (activeTooltip.svgX / 600) * 100))}%`,
                      top: `${Math.max(8, (activeTooltip.svgY / 600) * 100 - 4)}%`,
                      transform:
                        activeTooltip.svgY < 160
                          ? 'translate(-50%, 16px)'
                          : 'translate(-50%, -100%)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: activeTooltip.guardianColor }}
                      />
                      <span className="font-black text-slate-900 dark:text-white truncate">
                        {activeTooltip.guardianLabel}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {activeTooltip.factor} — {activeTooltip.factorName}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-mono font-black text-sm tabular-nums text-slate-950 dark:text-white">
                        {formatPctTooltip(activeTooltip.rawPct)}
                      </span>
                      <span
                        className="font-bold text-[11px]"
                        style={{
                          color: getClassificationColorHex(activeTooltip.classification),
                        }}
                      >
                        {activeTooltip.classification}
                      </span>
                    </div>
                    {activeTooltip.validTotal > 0 && (
                      <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                        {activeTooltip.count} de {activeTooltip.validTotal} situações válidas
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Coluna Direita (Desktop): Cards + "Como interpretar?" no canto inferior direito */}
            <div className="hidden lg:flex lg:col-span-3 flex-col gap-4 justify-between h-full">
              <div className="space-y-4">
                {rightGuardians.map((g) => renderGuardianCard(g))}
              </div>
              <div className="pt-2">{renderInterpretLegendCard()}</div>
            </div>
          </div>

          {/* Cards Extras no Desktop quando houver 5+ responsáveis */}
          {overflowGuardians.length > 0 && (
            <div className="hidden lg:grid grid-cols-3 xl:grid-cols-4 gap-4 pt-1">
              {overflowGuardians.map((g) => renderGuardianCard(g))}
            </div>
          )}

          {/* Layout Responsivo (Tablet & Mobile): Todos os Cards + Legenda abaixo do Gráfico */}
          <div className="lg:hidden space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {guardiansData.map((g) => renderGuardianCard(g))}
            </div>
            {renderInterpretLegendCard()}
          </div>
        </div>
      )}
    </section>
  );
};

export default GuardianInfluenceRadialMap;
