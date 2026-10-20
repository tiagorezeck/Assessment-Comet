import React, { useEffect, useRef, useState } from 'react';
import { SANS } from '../data/discData';

interface TimerProps {
  started: boolean;
  onExpire?: () => void;
}

export const Timer: React.FC<TimerProps> = ({ started, onExpire }) => {
  const [secs, setSecs] = useState<number>(30 * 60);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!started) return;
    ref.current = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) {
          if (ref.current) clearInterval(ref.current);
          if (onExpire) onExpire();
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => {
      if (ref.current) clearInterval(ref.current);
    };
  }, [started, onExpire]);

  const pct = (secs / (30 * 60)) * 100;
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const col = secs < 300 ? '#E74C3C' : secs < 600 ? '#E67E22' : '#27AE60';
  const r = 18;
  const circ = 2 * Math.PI * r;

  return (
    <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-xs border border-white/10">
      <svg width={36} height={36} className="-rotate-90">
        <circle
          cx={18}
          cy={18}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={3}
        />
        <circle
          cx={18}
          cy={18}
          r={r}
          fill="none"
          stroke={col}
          strokeWidth={3}
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct / 100)}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <div className="flex flex-col text-left">
        <span
          style={{ fontFamily: SANS, color: col }}
          className="text-xs font-bold leading-tight"
        >
          {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
        </span>
        <span className="text-[9px] uppercase tracking-wider text-white/50 leading-none">
          Tempo Restante
        </span>
      </div>
    </div>
  );
};
