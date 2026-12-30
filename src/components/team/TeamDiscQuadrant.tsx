import React, { useState, useRef } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { SANS, T } from '../../data/discData';
import { ExternalLink, Pin, X } from 'lucide-react';

interface TeamDiscQuadrantProps {
  members: CompletedTestRecord[];
  selectedMemberId?: string | null;
  onFocusMember?: (member: CompletedTestRecord | null) => void;
  onSelectMember?: (member: CompletedTestRecord) => void;
}

export const TeamDiscQuadrant: React.FC<TeamDiscQuadrantProps> = ({
  members,
  selectedMemberId,
  onFocusMember,
  onSelectMember,
}) => {
  const [internalPinned, setInternalPinned] = useState<CompletedTestRecord | null>(null);
  const [hoveredMember, setHoveredMember] = useState<CompletedTestRecord | null>(null);
  const clickTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastClickedIdRef = useRef<string | null>(null);

  const pinnedMember =
    selectedMemberId !== undefined
      ? members.find((m) => m.id === selectedMemberId) || null
      : internalPinned;

  const setPinnedMember = (
    next: CompletedTestRecord | null | ((prev: CompletedTestRecord | null) => CompletedTestRecord | null)
  ) => {
    const resolved = typeof next === 'function' ? next(pinnedMember) : next;
    setInternalPinned(resolved);
    if (onFocusMember) onFocusMember(resolved);
  };

  // Active member for info box: hovered takes precedence if actively hovering, otherwise pinned member
  const activeMember = hoveredMember || pinnedMember;
  const isPinned = Boolean(pinnedMember && activeMember?.id === pinnedMember.id);

  // Canvas dimensions
  const size = 460;
  const center = size / 2;
  const radius = 180;

  // Compute (x, y) coordinates for each member
  const getCoordinates = (scores: { D: number; I: number; S: number; C: number }) => {
    const peopleScore = (scores.I + scores.S) / 2;
    const taskScore = (scores.D + scores.C) / 2;
    const xRatio = Math.max(-0.9, Math.min(0.9, (peopleScore - taskScore) / 100));

    const activeScore = (scores.D + scores.I) / 2;
    const reflectiveScore = (scores.C + scores.S) / 2;
    const yRatio = Math.max(-0.9, Math.min(0.9, (activeScore - reflectiveScore) / 100));

    const cx = center + xRatio * (radius - 15);
    const cy = center - yRatio * (radius - 15);
    return { cx, cy };
  };

  const getShortLabel = (name: string, style: DiscStyle) => {
    const firstWord = name.split(' ')[0];
    return `${firstWord} (${style})`;
  };

  const handleMemberClick = (member: CompletedTestRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    if (clickTimeoutRef.current && lastClickedIdRef.current === member.id) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
      lastClickedIdRef.current = null;
      if (onSelectMember) onSelectMember(member);
      return;
    }

    lastClickedIdRef.current = member.id;
    clickTimeoutRef.current = setTimeout(() => {
      clickTimeoutRef.current = null;
      lastClickedIdRef.current = null;
    }, 300);

    setPinnedMember((prev) => (prev?.id === member.id ? null : member));
  };

  return (
    <div style={{ fontFamily: SANS }} className="flex flex-col items-center select-none w-full">
      <div
        onClick={() => setPinnedMember(null)}
        className="relative w-full max-w-[480px] bg-[#0A0F1D] text-white rounded-3xl p-5 sm:p-6 shadow-md border border-slate-800 flex flex-col justify-between"
      >
        {/* Top: Active / Extroverted */}
        <div className="text-center mb-1">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-400">
            ▲ Ativo / Extrovertido
          </span>
        </div>

        {/* Center Canvas with Side Labels */}
        <div className="flex items-center justify-between">
          {/* Left: Tasks */}
          <div className="w-5 -rotate-90 text-center shrink-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-400 whitespace-nowrap">
              ◄ Tarefas / Lógica
            </span>
          </div>

          {/* SVG Map */}
          <div className="relative flex-1 aspect-square max-w-[400px] mx-auto">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full h-full overflow-visible"
            >
              <defs>
                <radialGradient id="gradD" cx="20%" cy="20%" r="80%">
                  <stop offset="0%" stopColor="#C0392B" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0B1120" stopOpacity="0.02" />
                </radialGradient>
                <radialGradient id="gradI" cx="80%" cy="20%" r="80%">
                  <stop offset="0%" stopColor="#D4850A" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0B1120" stopOpacity="0.02" />
                </radialGradient>
                <radialGradient id="gradS" cx="80%" cy="80%" r="80%">
                  <stop offset="0%" stopColor="#1E8449" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0B1120" stopOpacity="0.02" />
                </radialGradient>
                <radialGradient id="gradC" cx="20%" cy="80%" r="80%">
                  <stop offset="0%" stopColor="#1A5276" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0B1120" stopOpacity="0.02" />
                </radialGradient>

                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Quadrant Backgrounds */}
              <rect x={10} y={10} width={center - 10} height={center - 10} rx={16} fill="url(#gradD)" />
              <rect x={center} y={10} width={center - 10} height={center - 10} rx={16} fill="url(#gradI)" />
              <rect x={center} y={center} width={center - 10} height={center - 10} rx={16} fill="url(#gradS)" />
              <rect x={10} y={center} width={center - 10} height={center - 10} rx={16} fill="url(#gradC)" />

              {/* Compass Rings */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <circle
                cx={center}
                cy={center}
                r={radius * 0.55}
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth={1}
                strokeDasharray="3 3"
              />

              {/* Axes Crosslines */}
              <line
                x1={10}
                y1={center}
                x2={size - 10}
                y2={center}
                stroke="rgba(255,255,255,0.18)"
                strokeWidth={2}
              />
              <line
                x1={center}
                y1={10}
                x2={center}
                y2={size - 10}
                stroke="rgba(255,255,255,0.18)"
                strokeWidth={2}
              />

              {/* Center Pivot */}
              <circle cx={center} cy={center} r={4} fill="#ffffff" opacity={0.6} />

              {/* Big Watermark Letters in Corners */}
              <text x={35} y={55} fill="#C0392B" fontSize={36} fontWeight={900} opacity={0.4}>
                D
              </text>
              <text x={size - 55} y={55} fill="#D4850A" fontSize={36} fontWeight={900} opacity={0.4}>
                I
              </text>
              <text x={size - 55} y={size - 25} fill="#1E8449" fontSize={36} fontWeight={900} opacity={0.4}>
                S
              </text>
              <text x={35} y={size - 25} fill="#1A5276" fontSize={36} fontWeight={900} opacity={0.4}>
                C
              </text>

              {/* Members Nodes */}
              {members.map((member) => {
                const { cx, cy } = getCoordinates(member.scores);
                const isItemHovered = hoveredMember?.id === member.id;
                const isItemPinned = pinnedMember?.id === member.id;
                const isActive = isItemHovered || isItemPinned;
                const styleColor = T[member.primaryStyle].hex;

                return (
                  <g
                    key={member.id}
                    className="cursor-pointer transition-transform duration-200"
                    onMouseEnter={() => setHoveredMember(member)}
                    onMouseLeave={() => setHoveredMember(null)}
                    onClick={(e) => handleMemberClick(member, e)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      if (onSelectMember) onSelectMember(member);
                    }}
                  >
                    {/* Active/Pinned animated ring */}
                    {isItemPinned && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={16}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth={2}
                        strokeDasharray="4 3"
                        className="animate-spin"
                        style={{ animationDuration: '8s' }}
                      />
                    )}

                    {/* Pulsing halo */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isActive ? 14 : 9}
                      fill={styleColor}
                      opacity={isActive ? 0.5 : 0.25}
                      filter="url(#glow)"
                    />

                    {/* Outer Circle */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isActive ? 8 : 6}
                      fill={styleColor}
                      stroke={isItemPinned ? '#fbbf24' : '#ffffff'}
                      strokeWidth={isItemPinned ? 2.5 : 2}
                    />

                    {/* Floating Badge Label */}
                    <g transform={`translate(${cx}, ${cy - (isActive ? 18 : 14)})`}>
                      <rect
                        x={-42}
                        y={-10}
                        width={84}
                        height={18}
                        rx={9}
                        fill={isItemPinned ? '#1e1b4b' : '#0F172A'}
                        stroke={isItemPinned ? '#fbbf24' : styleColor}
                        strokeWidth={isItemPinned ? 2 : 1.5}
                        opacity={0.95}
                      />
                      <text
                        x={0}
                        y={3}
                        fill="#ffffff"
                        fontSize={9}
                        fontWeight={isItemPinned ? 900 : 800}
                        textAnchor="middle"
                      >
                        {getShortLabel(member.participantName, member.primaryStyle)}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right: People */}
          <div className="w-5 rotate-90 text-center shrink-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 whitespace-nowrap">
              Pessoas / Relações ►
            </span>
          </div>
        </div>

        {/* Bottom: Reflective / Cautious */}
        <div className="text-center mt-1">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-sky-400">
            ▼ Reflexivo / Cauteloso
          </span>
        </div>

        {/* Dedicated Reserved Info Panel (Espaço já reservado para o texto de quem for selecionado) */}
        <div className="mt-3 min-h-[72px] flex items-center">
          {activeMember ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className={`w-full p-3 rounded-2xl text-white text-xs flex items-center justify-between transition-all duration-200 ${
                isPinned
                  ? 'bg-indigo-950/90 border border-indigo-500/70 shadow-lg'
                  : 'bg-slate-900/95 border border-slate-700/80'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  style={{
                    background: `${T[activeMember.primaryStyle].hex}25`,
                    color: T[activeMember.primaryStyle].hex,
                    borderColor: `${T[activeMember.primaryStyle].hex}60`,
                  }}
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border shrink-0"
                >
                  {activeMember.participantName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white text-sm truncate">
                      {activeMember.participantName}
                    </span>
                    {isPinned && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                        <Pin className="w-2.5 h-2.5" />
                        Fixado
                      </span>
                    )}
                  </div>
                  <div className="text-slate-400 text-[11px] truncate">
                    {activeMember.department || 'Geral'} · Perfil {activeMember.primaryStyle} (
                    {T[activeMember.primaryStyle].label})
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 ml-2">
                <div className="font-mono text-[11px] font-bold text-right space-x-1.5">
                  <span style={{ color: T.D.hex }}>D:{activeMember.scores.D}%</span>
                  <span style={{ color: T.I.hex }}>I:{activeMember.scores.I}%</span>
                  <span style={{ color: T.S.hex }}>S:{activeMember.scores.S}%</span>
                  <span style={{ color: T.C.hex }}>C:{activeMember.scores.C}%</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectMember && onSelectMember(activeMember)}
                  className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors cursor-pointer"
                  title="Abrir relatório completo (ou dê duplo clique na bolinha)"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                {isPinned && (
                  <button
                    type="button"
                    onClick={() => setPinnedMember(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Desafixar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="w-full p-3 bg-slate-900/60 border border-slate-800/80 rounded-2xl text-slate-400 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400/80 animate-pulse shrink-0" />
                <span className="text-[11px] leading-snug">
                  Clique <strong>1x</strong> no colaborador para abrir o card ao lado • Clique <strong>2x</strong> para abrir o relatório
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono shrink-0 hidden sm:inline ml-2">
                {members.length} membros
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamDiscQuadrant;
