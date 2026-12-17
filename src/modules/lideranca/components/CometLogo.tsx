import React from 'react';

interface CometWheelProps {
  size?: number;
}

export const CometWheel: React.FC<CometWheelProps> = ({ size = 36 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="24" cy="24" r="20" stroke="#334155" strokeWidth="1.5" opacity="0.25" />
      <path d="M24 4 A20 20 0 0 1 41.3 14 L32.6 19 A10 10 0 0 0 24 14 Z" fill="#EF4444" />
      <path d="M41.3 14 A20 20 0 0 1 41.3 34 L32.6 29 A10 10 0 0 0 32.6 19 Z" fill="#F59E0B" />
      <path d="M41.3 34 A20 20 0 0 1 24 44 L24 34 A10 10 0 0 0 32.6 29 Z" fill="#10B981" />
      <path d="M24 44 A20 20 0 0 1 6.7 34 L15.4 29 A10 10 0 0 0 24 34 Z" fill="#0D9488" />
      <path d="M6.7 34 A20 20 0 0 1 6.7 14 L15.4 19 A10 10 0 0 0 15.4 29 Z" fill="#2563EB" />
      <path d="M6.7 14 A20 20 0 0 1 24 4 L24 14 A10 10 0 0 0 15.4 19 Z" fill="#8B5CF6" />
      <circle cx="24" cy="24" r="7.5" fill="#FFFFFF" />
      <path d="M24 19 L25.6 22.8 L29.5 24 L25.6 25.2 L24 29 L22.4 25.2 L18.5 24 L22.4 22.8 Z" fill="#0F172A" />
    </svg>
  );
};
