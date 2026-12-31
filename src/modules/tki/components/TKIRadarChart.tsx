import React from 'react';
import { TKIMode, TKIAssessmentResult } from '../types/tki';
import { TKI_PROFILES } from '../data/tkiProfiles';
import { Compass, Award } from 'lucide-react';
import { useReportTheme } from '../../../components/report-standard';

interface TKIRadarChartProps {
  result: TKIAssessmentResult;
}

export const TKIRadarChart: React.FC<TKIRadarChartProps> = ({ result }) => {
  const { scores, dominantMode } = result;
  const { isDark } = useReportTheme();

  const modes: TKIMode[] = [
    'competing',
    'collaborating',
    'compromising',
    'accommodating',
    'avoiding',
  ];

  const width = 480;
  const height = 368;
  const centerX = width / 2;
  const centerY = 186;
  const maxRadius = 96;
  const maxScore = 12;

  const angles = [
    -Math.PI / 2,
    -Math.PI / 10,
    (3 * Math.PI) / 10,
    (7 * Math.PI) / 10,
    (11 * Math.PI) / 10,
  ];

  const getCoordinates = (angle: number, radius: number) => ({
    x: centerX + radius * Math.cos(angle),
    y: centerY + radius * Math.sin(angle),
  });

  const gridLevels = [3, 6, 9, 12];

  const userPoints = modes
    .map((mode, idx) => {
      const score = Math.max(0, Math.min(12, scores[mode].rawScore));
      const r = (score / maxScore) * maxRadius;
      const coords = getCoordinates(angles[idx], r);
      return `${coords.x},${coords.y}`;
    })
    .join(' ');

  const vertexLabels = [
    {
      mode: 'competing' as TKIMode,
      text: 'Competição',
      score: scores.competing.rawScore,
      anchor: 'middle' as const,
      coords: { x: centerX, y: centerY - maxRadius - 18 },
    },
    {
      mode: 'collaborating' as TKIMode,
      text: 'Colaboração',
      score: scores.collaborating.rawScore,
      anchor: 'start' as const,
      coords: {
        x: centerX + (maxRadius + 18) * Math.cos(angles[1]),
        y: centerY + (maxRadius + 18) * Math.sin(angles[1]),
      },
    },
    {
      mode: 'compromising' as TKIMode,
      text: 'Compromisso',
      score: scores.compromising.rawScore,
      anchor: 'start' as const,
      coords: {
        x: centerX + (maxRadius + 18) * Math.cos(angles[2]),
        y: centerY + (maxRadius + 18) * Math.sin(angles[2]) + 8,
      },
    },
    {
      mode: 'accommodating' as TKIMode,
      text: 'Acomodação',
      score: scores.accommodating.rawScore,
      anchor: 'end' as const,
      coords: {
        x: centerX + (maxRadius + 18) * Math.cos(angles[3]),
        y: centerY + (maxRadius + 18) * Math.sin(angles[3]) + 8,
      },
    },
    {
      mode: 'avoiding' as TKIMode,
      text: 'Evitação',
      score: scores.avoiding.rawScore,
      anchor: 'end' as const,
      coords: {
        x: centerX + (maxRadius + 18) * Math.cos(angles[4]),
        y: centerY + (maxRadius + 18) * Math.sin(angles[4]),
      },
    },
  ];

  return (
    <div className="w-full h-full rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>Gráfico Radar Pentagonal TKI</span>
          </h3>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/20 font-medium">
            Equilíbrio de Estilos
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Distribuição proporcional e amplitude dos 5 modos de enfrentamento
        </p>
      </div>

      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
          <span className="text-slate-600 dark:text-slate-300">Perfil Multidimensional:</span>
          <span className="font-bold text-slate-900 dark:text-white">5 Forças Mapeadas</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Award className="w-3.5 h-3.5 text-amber-500" />
          <span>Maior Pontuação:</span>
          <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
            {scores[dominantMode].rawScore}/12 pts
          </strong>
        </div>
      </div>

      <div className="relative w-full rounded-2xl bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800/80 p-2 sm:p-3 overflow-hidden flex items-center justify-center">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[460px] h-auto select-none"
          role="img"
          aria-label="Gráfico Radar Pentagonal TKI"
        >
          <defs>
            <linearGradient id="tkiRadarGradMain" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {gridLevels.map((lvl) => {
            const r = (lvl / maxScore) * maxRadius;
            const pts = angles
              .map((a) => {
                const c = getCoordinates(a, r);
                return `${c.x},${c.y}`;
              })
              .join(' ');

            return (
              <g key={lvl}>
                <polygon
                  points={pts}
                  fill="none"
                  stroke={
                    isDark
                      ? lvl === 12
                        ? '#475569'
                        : '#334155'
                      : lvl === 12
                      ? '#94a3b8'
                      : '#cbd5e1'
                  }
                  strokeWidth={lvl === 12 ? '1.5' : '1'}
                  strokeDasharray={lvl === 12 ? 'none' : '3 3'}
                  opacity={lvl === 12 ? 0.9 : 0.7}
                />
                <text
                  x={centerX + 4}
                  y={centerY - r + 3}
                  fill={isDark ? '#64748B' : '#475569'}
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {lvl}
                </text>
              </g>
            );
          })}

          {angles.map((a, idx) => {
            const c = getCoordinates(a, maxRadius);
            return (
              <line
                key={idx}
                x1={centerX}
                y1={centerY}
                x2={c.x}
                y2={c.y}
                stroke={isDark ? '#334155' : '#cbd5e1'}
                strokeWidth="1.2"
                strokeDasharray="2 2"
              />
            );
          })}

          <polygon
            points={userPoints}
            fill="url(#tkiRadarGradMain)"
            stroke="#6366F1"
            strokeWidth="2.5"
          />

          {modes.map((mode, idx) => {
            const score = scores[mode].rawScore;
            const r = (score / maxScore) * maxRadius;
            const c = getCoordinates(angles[idx], r);
            const profile = TKI_PROFILES[mode];
            const isDominant = dominantMode === mode;

            return (
              <g key={mode}>
                {isDominant && (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r="8"
                    fill="none"
                    stroke={profile.color.accent}
                    strokeWidth="1.5"
                    strokeDasharray="2 2"
                  />
                )}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isDominant ? '5' : '4'}
                  fill={profile.color.accent}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}

          {vertexLabels.map((lbl) => {
            const isDominant = dominantMode === lbl.mode;
            const isTop = lbl.mode === 'competing';
            return (
              <g key={lbl.mode}>
                <text
                  x={lbl.coords.x}
                  y={isTop ? lbl.coords.y - 16 : lbl.coords.y - 6}
                  textAnchor={lbl.anchor}
                  dominantBaseline="central"
                  fill={
                    isDark
                      ? isDominant
                        ? '#FFFFFF'
                        : '#CBD5E1'
                      : isDominant
                      ? '#0F172A'
                      : '#334155'
                  }
                  fontSize={isDominant ? '11.5' : '11'}
                  fontWeight={isDominant ? '800' : '600'}
                >
                  {lbl.text}
                  <tspan
                    x={lbl.coords.x}
                    dy="14"
                    textAnchor={lbl.anchor}
                    fill={
                      isDark
                        ? isDominant
                          ? '#A5B4FC'
                          : '#94A3B8'
                        : isDominant
                        ? '#4F46E5'
                        : '#475569'
                    }
                    fontFamily="monospace"
                    fontWeight="bold"
                    fontSize="10.5"
                  >
                    ({lbl.score}/12)
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
        {modes.map((mode) => {
          const profile = TKI_PROFILES[mode];
          const score = scores[mode];
          const isDominant = dominantMode === mode;

          return (
            <div
              key={mode}
              className={`p-2 rounded-xl border text-center transition-all ${
                isDominant
                  ? 'bg-indigo-50/70 dark:bg-slate-800 border-indigo-400 dark:border-indigo-500/50 shadow-sm ring-1 ring-indigo-500/20'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5 mb-0.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: profile.color.accent }}
                />
                <span className="font-bold text-[10px] text-slate-800 dark:text-slate-200 truncate">
                  {profile.portugueseName}
                </span>
              </div>
              <div className="text-xs font-black text-slate-900 dark:text-white font-mono tabular-nums">
                {score.rawScore} <span className="text-[9px] text-slate-500 dark:text-slate-400 font-normal">/12</span>
              </div>
              <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium truncate">
                {score.percentileLabel.split(' ')[0]} ({score.percentage}%)
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
