import React, { useState, useRef } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { SANS, T } from '../../data/discData';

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
    <div style={{ fontFamily: SANS }} className="flex flex-col items-center justify-center select-none w-full h-full min-h-0">
      <div
        onClick={() => setPinnedMember(null)}
        className="relative w-full h-full bg-[#0A0F1D] text-white rounded-2xl p-3 sm:p-4 shadow-md border border-slate-800 flex flex-col justify-between min-h-0"
      >
        {/* Top: Active / Extroverted */}
        <div className="text-center mb-1 shrink-0">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-amber-400">
            ▲ Ativo / Extrovertido
          </span>
        </div>

        {/* Center Canvas with Side Labels */}
        <div className="flex items-center justify-between flex-1 min-h-0 gap-1">
          {/* Left: Tasks */}
          <div className="w-5 -rotate-90 text-center shrink-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-sky-400 whitespace-nowrap">
              ◄ Tarefas / Lógica
            </span>
          </div>

          {/* SVG Map */}
          <div className="relative flex-1 h-full min-h-0 flex items-center justify-center">
            <svg
              viewBox={`0 0 ${size} ${size}`}
              className="w-full h-full max-w-[560px] max-h-[560px] aspect-square overflow-visible"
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
        <div className="text-center mt-1 shrink-0">
          <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-sky-400">
            ▼ Reflexivo / Cauteloso
          </span>
        </div>
      </div>
    </div>
  );
};

export default TeamDiscQuadrant;
