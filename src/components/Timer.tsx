import React, { useEffect, useRef, useState } from 'react';
import { SANS } from '../data/discData';

interface TimerProps {
  started: boolean;
  maxSeconds?: number;
  secondsLeft?: number;
  onExpire?: () => void;
}

export function formatTimerMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Timer: React.FC<TimerProps> = ({
  started,
  maxSeconds = 30 * 60,
  secondsLeft: controlledSeconds,
  onExpire,
}) => {
  const [internalSecs, setInternalSecs] = useState<number>(maxSeconds);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  const isControlled = typeof controlledSeconds === 'number';

  useEffect(() => {
    if (!isControlled) {
      setInternalSecs(maxSeconds);
    }
  }, [maxSeconds, isControlled]);

  useEffect(() => {
    if (isControlled || !started) return;
    ref.current = setInterval(() => {
      setInternalSecs((s) => {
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
  }, [started, isControlled, onExpire]);

  const secs = isControlled ? Math.max(0, controlledSeconds!) : internalSecs;
  const safeMax = Math.max(1, maxSeconds);
  const pct = Math.min(100, Math.max(0, (secs / safeMax) * 100));
  const m = Math.floor(secs / 60);
  const s = secs % 60;

  // Green above 35%, Amber 15-35%, Red critical <15%
  const col = pct <= 15 ? '#EF4444' : pct <= 35 ? '#F59E0B' : '#22C55E';
  const r = 15;
  const circ = 2 * Math.PI * r;

  return (
    <div
      className={`flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs border ${
        pct <= 15 ? 'border-rose-400/50 animate-pulse' : 'border-white/15'
      }`}
    >
      <svg width={36} height={36} viewBox="0 0 36 36" className="-rotate-90 shrink-0">
        <circle
          cx={18}
          cy={18}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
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
          style={{ transition: 'stroke-dashoffset 0.8s linear, stroke 0.3s ease' }}
        />
      </svg>
      <div className="flex flex-col text-left pr-1">
        <span
          style={{ fontFamily: SANS, color: col }}
          className="text-xs font-extrabold leading-tight tabular-nums"
        >
          {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
        </span>
        <span className="text-[9px] uppercase tracking-wider text-white/60 font-semibold leading-none">
          Tempo Restante
        </span>
      </div>
    </div>
  );
};

