import React from 'react';
import { DiscStyle } from '../types/disc';
import { SANS, T } from '../data/discData';

interface ScoreGaugeProps {
  discStyle?: DiscStyle;
  style?: DiscStyle;
  value: number;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ discStyle, style, value }) => {
  const chosenStyle = discStyle || style || 'D';
  const { hex, light, label } = T[chosenStyle];
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);

  return (
    <div className="text-center group">
      <div className="relative w-[72px] h-[72px] mx-auto mb-1.5 transition-transform duration-300 group-hover:scale-105">
        <svg width={72} height={72} className="-rotate-90">
          <circle
            cx={36}
            cy={36}
            r={radius}
            fill="none"
            stroke={light}
            strokeWidth={7}
          />
          <circle
            cx={36}
            cy={36}
            r={radius}
            fill="none"
            stroke={hex}
            strokeWidth={7}
            strokeDasharray={`${circumference}`}
            strokeDashoffset={`${offset}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span
            style={{ fontFamily: SANS, color: hex }}
            className="text-base font-extrabold leading-none"
          >
            {value}
          </span>
          <span
            style={{ fontFamily: SANS, color: hex }}
            className="text-[9px] font-bold tracking-widest leading-tight"
          >
            {style}
          </span>
        </div>
      </div>
      <div
        style={{ fontFamily: SANS }}
        className="text-[11px] font-semibold text-slate-300"
      >
        {label}
      </div>
    </div>
  );
};
