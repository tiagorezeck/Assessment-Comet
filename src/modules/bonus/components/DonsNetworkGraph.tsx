import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Sparkles, X } from 'lucide-react';
import { useReportTheme } from '../../../components/report-standard';
import {
  DONS_GROUPS,
  DONS_METADATA,
  type DomCode,
  type DomGroupId,
} from '../data/donsEspirituaisData';
import type { DonsGiftScore } from '../engine/donsEspirituaisScoring';

interface ComplementarityItem {
  title: string;
  codes: [DomCode, DomCode];
  giftA: DonsGiftScore;
  giftB: DonsGiftScore;
  avgScore: number;
  minScore: number;
  status: 'forte_sinergia' | 'sinergia_em_desenvolvimento' | 'exploracao_futura';
  synergy: string;
}

interface DonsNetworkGraphProps {
  gifts: DonsGiftScore[];
  highlightedCodes: Set<DomCode>;
  highlightMode: 'above_80' | 'top_5';
  complementarities: ComplementarityItem[];
  groupColors: Record<DomGroupId, string>;
}

interface NodePos {
  x: number;
  y: number;
  angleDeg: number;
  groupId: DomGroupId;
  radius: number;
  gift: DonsGiftScore;
}

const VIEW_W = 1040;
const VIEW_H = 680;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;

const SECTOR_CONFIG: Record<
  DomGroupId,
  { startDeg: number; endDeg: number; hubDeg: number; hubRx: number; hubRy: number }
> = {
  espirituais: { startDeg: 132, endDeg: 268, hubDeg: 200, hubRx: 145, hubRy: 112 },
  ministeriais: { startDeg: 296, endDeg: 360, hubDeg: 328, hubRx: 152, hubRy: 108 },
  operacionais: { startDeg: 26, endDeg: 108, hubDeg: 67, hubRx: 138, hubRy: 112 },
};

const OUTER_RX = 340;
const OUTER_RY = 248;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export const DonsNetworkGraph: React.FC<DonsNetworkGraphProps> = ({
  gifts,
  highlightedCodes,
  highlightMode,
  complementarities,
  groupColors,
}) => {
  const { isDark } = useReportTheme();
  const [openCode, setOpenCode] = useState<DomCode | null>(null);
  const [hoveredCode, setHoveredCode] = useState<DomCode | null>(null);

  const activeCode = openCode ?? hoveredCode;

  useEffect(() => {
    if (!openCode) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenCode(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openCode]);

  const giftByCode = useMemo(() => {
    const map = new Map<DomCode, DonsGiftScore>();
    gifts.forEach((g) => map.set(g.code, g));
    return map;
  }, [gifts]);

  const { hubPositions, nodePositions, nodeByCode } = useMemo(() => {
    const hubs = {} as Record<DomGroupId, { x: number; y: number; title: string; foundation: string }>;
    const nodes: NodePos[] = [];
    const byCode = new Map<DomCode, NodePos>();

    DONS_GROUPS.forEach((grp) => {
      const cfg = SECTOR_CONFIG[grp.id];
      const hubRad = degToRad(cfg.hubDeg);
      hubs[grp.id] = {
        x: CX + Math.cos(hubRad) * cfg.hubRx,
        y: CY + Math.sin(hubRad) * cfg.hubRy,
        title: grp.shortTitle,
        foundation: grp.foundation,
      };

      const count = grp.giftCodes.length;
      const step = count > 1 ? (cfg.endDeg - cfg.startDeg) / (count - 1) : 0;

      grp.giftCodes.forEach((code, idx) => {
        const gift = giftByCode.get(code);
        if (!gift) return;
        const angleDeg = cfg.startDeg + step * idx;
        const rad = degToRad(angleDeg);
        const x = CX + Math.cos(rad) * OUTER_RX;
        const y = CY + Math.sin(rad) * OUTER_RY;
        const radius = 10 + (gift.rawScore / 15) * 14;
        const pos: NodePos = { x, y, angleDeg, groupId: grp.id, radius, gift };
        nodes.push(pos);
        byCode.set(code, pos);
      });
    });

    return { hubPositions: hubs, nodePositions: nodes, nodeByCode: byCode };
  }, [giftByCode]);

  const activeSynergies = useMemo(
    () => complementarities.filter((c) => c.avgScore >= 7),
    [complementarities]
  );

  const openNode = openCode ? nodeByCode.get(openCode) : null;
  const selectedGift = openNode?.gift ?? null;
  const selectedMeta = selectedGift ? DONS_METADATA[selectedGift.code] : null;
  const isSelectedHighlighted = selectedGift ? highlightedCodes.has(selectedGift.code) : false;

  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#475569';
  const bgRingStroke = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(100,116,139,0.18)';
  const centerFill = isDark ? '#1E293B' : '#FFFFFF';
  const centerStroke = isDark ? '#F59E0B' : '#D97706';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full border-2 border-amber-500 bg-amber-100 dark:bg-amber-900/40" />
            {highlightMode === 'above_80' ? 'Destaque (> 80%)' : 'Destaque (Top 5)'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 border-t-2 border-dashed border-emerald-500" />
            Sinergia elevada
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-5 border-t-2 border-dashed border-amber-500" />
            Sinergia moderada (média ≥ 7)
          </span>
        </div>
        <span className="text-slate-500 dark:text-slate-400">
          Clique em um nó para abrir detalhes e referências bíblicas
        </span>
      </div>

      <p className="sm:hidden text-[11px] font-semibold text-amber-700 dark:text-amber-400 text-center">
        Deslize para os lados para explorar toda a constelação →
      </p>

      <div className="w-full overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="w-full min-w-[700px] h-auto select-none"
          role="img"
          aria-label="Rede constelação dos 20 dons distribuídos nos 3 grupos bíblicos"
        >
          <defs>
            <filter id="donsGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Reference outer ellipse */}
          <ellipse
            cx={CX}
            cy={CY}
            rx={OUTER_RX}
            ry={OUTER_RY}
            fill="none"
            stroke={bgRingStroke}
            strokeWidth={1.2}
            strokeDasharray="4 6"
          />

          {/* Center -> Hub edges */}
          {DONS_GROUPS.map((grp) => {
            const hub = hubPositions[grp.id];
            return (
              <line
                key={`c-${grp.id}`}
                x1={CX}
                y1={CY}
                x2={hub.x}
                y2={hub.y}
                stroke={groupColors[grp.id]}
                strokeWidth={2.5}
                strokeOpacity={isDark ? 0.55 : 0.4}
              />
            );
          })}

          {/* Hub -> Gift edges */}
          {nodePositions.map((node) => {
            const hub = hubPositions[node.groupId];
            const isHi = highlightedCodes.has(node.gift.code);
            return (
              <line
                key={`e-${node.gift.code}`}
                x1={hub.x}
                y1={hub.y}
                x2={node.x}
                y2={node.y}
                stroke={groupColors[node.groupId]}
                strokeWidth={isHi ? 2.4 : 1.2}
                strokeOpacity={isHi ? (isDark ? 0.85 : 0.65) : isDark ? 0.25 : 0.22}
              />
            );
          })}

          {/* Real complementary synergy curved dashed links */}
          {activeSynergies.map((syn) => {
            const a = nodeByCode.get(syn.codes[0]);
            const b = nodeByCode.get(syn.codes[1]);
            if (!a || !b) return null;
            const isStrong = syn.status === 'forte_sinergia';
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            const qx = mx + (CX - mx) * 0.38;
            const qy = my + (CY - my) * 0.38;
            const isConnectedToSelected =
              activeCode !== null && (activeCode === syn.codes[0] || activeCode === syn.codes[1]);
            return (
              <path
                key={`syn-${syn.codes[0]}-${syn.codes[1]}`}
                d={`M ${a.x} ${a.y} Q ${qx} ${qy} ${b.x} ${b.y}`}
                fill="none"
                stroke={isStrong ? '#10B981' : '#F59E0B'}
                strokeWidth={isConnectedToSelected ? 2.6 : isStrong ? 2 : 1.4}
                strokeDasharray="6 5"
                strokeOpacity={isConnectedToSelected ? 0.95 : isStrong ? 0.62 : 0.35}
              />
            );
          })}

          {/* Group Hub Nodes */}
          {DONS_GROUPS.map((grp) => {
            const hub = hubPositions[grp.id];
            const color = groupColors[grp.id];
            return (
              <g key={`hub-${grp.id}`}>
                <rect
                  x={hub.x - 56}
                  y={hub.y - 21}
                  width={112}
                  height={42}
                  rx={12}
                  fill={color}
                  fillOpacity={isDark ? 0.9 : 0.95}
                  stroke={isDark ? '#0F172A' : '#FFFFFF'}
                  strokeWidth={2}
                />
                <text
                  x={hub.x}
                  y={hub.y - 3}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={11.5}
                  fontWeight={800}
                >
                  {hub.title}
                </text>
                <text
                  x={hub.x}
                  y={hub.y + 12}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.88)"
                  fontSize={9.5}
                  fontWeight={600}
                >
                  {hub.foundation}
                </text>
              </g>
            );
          })}

          {/* Center Core Node */}
          <g>
            <circle
              cx={CX}
              cy={CY}
              r={36}
              fill={centerFill}
              stroke={centerStroke}
              strokeWidth={3}
            />
            <text
              x={CX}
              y={CY - 4}
              textAnchor="middle"
              fill={textPrimary}
              fontSize={12}
              fontWeight={900}
            >
              20 DONS
            </text>
            <text
              x={CX}
              y={CY + 12}
              textAnchor="middle"
              fill={textSecondary}
              fontSize={9.5}
              fontWeight={700}
            >
              3 grupos
            </text>
          </g>

          {/* 20 Gift Nodes */}
          {nodePositions.map((node) => {
            const { gift, x, y, radius, angleDeg, groupId } = node;
            const color = groupColors[groupId];
            const isHi = highlightedCodes.has(gift.code);
            const isSelected = activeCode === gift.code;

            const rad = degToRad(angleDeg);
            const cos = Math.cos(rad);
            const sin = Math.sin(rad);
            const labelDist = radius + 12;
            const lx = x + cos * labelDist;
            const ly = y + sin * (labelDist + 3);
            const textAnchor = cos > 0.2 ? 'start' : cos < -0.2 ? 'end' : 'middle';
            const displayLabel =
              gift.name.length > 18 ? `${gift.name.slice(0, 17)}…` : gift.name;

            return (
              <g
                key={gift.code}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Ver detalhes de ${gift.name} (${gift.rawScore}/15)`}
                onClick={() => setOpenCode(gift.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setOpenCode(gift.code);
                  }
                }}
                onMouseEnter={() => setHoveredCode(gift.code)}
                onMouseLeave={() => setHoveredCode((prev) => (prev === gift.code ? null : prev))}
              >
                {isHi && (
                  <circle
                    cx={x}
                    cy={y}
                    r={radius + 6}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth={2.4}
                    strokeOpacity={0.85}
                    filter="url(#donsGlow)"
                  />
                )}
                {isSelected && (
                  <circle
                    cx={x}
                    cy={y}
                    r={radius + 10}
                    fill="none"
                    stroke={isDark ? '#FFFFFF' : '#0F172A'}
                    strokeWidth={1.6}
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={radius}
                  fill={color}
                  fillOpacity={isHi ? 1 : gift.rawScore >= 7 ? 0.78 : 0.48}
                  stroke={isDark ? '#0F172A' : '#FFFFFF'}
                  strokeWidth={isSelected ? 2.8 : 2}
                />
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={radius >= 17 ? 11 : 9.5}
                  fontWeight={900}
                >
                  {gift.rawScore}
                </text>

                {/* Code + Name label radiating outward */}
                <text
                  x={lx}
                  y={ly}
                  textAnchor={textAnchor}
                  fill={isHi ? (isDark ? '#FDE68A' : '#92400E') : textPrimary}
                  fontSize={isHi ? 11.5 : 10.5}
                  fontWeight={isHi ? 900 : 700}
                >
                  {gift.code} · {displayLabel}
                </text>
                <text
                  x={lx}
                  y={ly + 12}
                  textAnchor={textAnchor}
                  fill={textSecondary}
                  fontSize={9.5}
                  fontWeight={600}
                >
                  {gift.percentageFormatted}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Floating Modal Detail Card (opens on node click) */}
      {selectedGift &&
        selectedMeta &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
            onClick={() => setOpenCode(null)}
            role="presentation"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={`dons-modal-title-${selectedGift.code}`}
              className={`relative w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border p-5 sm:p-6 space-y-4 shadow-2xl ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setOpenCode(null)}
                aria-label="Fechar detalhes"
                className={`absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isDark
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-wrap items-start justify-between gap-3 pr-10">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className="w-8 h-8 rounded-lg text-white font-mono font-black text-xs flex items-center justify-center shrink-0"
                    style={{ backgroundColor: groupColors[selectedGift.groupId] }}
                  >
                    {selectedGift.code}
                  </span>
                  <div className="min-w-0">
                    <div
                      id={`dons-modal-title-${selectedGift.code}`}
                      className={`text-base font-black flex items-center gap-2 flex-wrap ${
                        isDark ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      <span>{selectedMeta.name}</span>
                      {isSelectedHighlighted && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black border ${
                            isDark
                              ? 'bg-amber-900/40 text-amber-200 border-amber-700'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          {highlightMode === 'above_80' ? 'Destaque > 80%' : 'Top 5'}
                        </span>
                      )}
                    </div>
                    <div
                      className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
                    >
                      {selectedGift.groupName}
                      {selectedGift.subgroupName ? ` · ${selectedGift.subgroupName}` : ''} ·{' '}
                      {selectedGift.rank}º lugar{selectedGift.isTied ? ' (empate)' : ''}
                    </div>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <div
                    className={`font-mono font-black text-lg leading-tight ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {selectedGift.rawScore}/15 · {selectedGift.percentageFormatted}
                  </div>
                  <div
                    className={`text-[11px] font-semibold ${
                      isDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {selectedGift.bandLabel}
                  </div>
                </div>
              </div>

              <p
                className={`text-xs sm:text-sm leading-relaxed ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}
              >
                {selectedMeta.definition}
              </p>

              <div
                className={`pt-3 border-t space-y-2 ${
                  isDark ? 'border-slate-800' : 'border-slate-100'
                }`}
              >
                <div
                  className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider ${
                    isDark ? 'text-amber-300' : 'text-amber-700'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Referências Bíblicas
                </div>
                <div className="flex flex-col gap-2">
                  {selectedMeta.biblicalReferences.map((ref) => (
                    <div
                      key={ref.reference}
                      className={`rounded-xl border px-3 py-2 text-xs ${
                        isDark
                          ? 'bg-amber-950/25 border-amber-800/60'
                          : 'bg-amber-50/70 border-amber-200/80'
                      }`}
                    >
                      <strong className={isDark ? 'text-amber-200' : 'text-amber-900'}>
                        {ref.reference}
                      </strong>
                      <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                        {' '}
                        — {ref.relationToGift}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
