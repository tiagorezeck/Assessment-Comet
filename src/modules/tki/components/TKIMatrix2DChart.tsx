import React from 'react';
import { TKIMode, TKIAssessmentResult } from '../types/tki';
import { TKI_PROFILES } from '../data/tkiProfiles';
import { Target, Award } from 'lucide-react';

interface TKIMatrix2DChartProps {
  result: TKIAssessmentResult;
}

export const TKIMatrix2DChart: React.FC<TKIMatrix2DChartProps> = ({ result }) => {
  const { matrixCoords, dominantMode, scores } = result;

  const pinX = Math.min(84, Math.max(16, matrixCoords.cooperativeness));
  const pinY = Math.min(84, Math.max(16, 100 - matrixCoords.assertiveness));

  const modesData = [
    {
      id: 'competing' as TKIMode,
      title: 'COMPETIÇÃO',
      sub: 'Ganha - Perde',
      score: scores.competing.rawScore,
      accent: '#EF4444',
      bgLight: 'bg-red-50/90 border-red-200',
      bgDark: 'dark:bg-red-950/40 dark:border-red-500/30',
      textColor: 'text-red-700 dark:text-red-400',
    },
    {
      id: 'collaborating' as TKIMode,
      title: 'COLABORAÇÃO',
      sub: 'Ganha - Ganha',
      score: scores.collaborating.rawScore,
      accent: '#10B981',
      bgLight: 'bg-emerald-50/90 border-emerald-200',
      bgDark: 'dark:bg-emerald-950/40 dark:border-emerald-500/30',
      textColor: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      id: 'compromising' as TKIMode,
      title: 'COMPROMISSO',
      sub: 'Meio-termo / Concessão Mútua',
      score: scores.compromising.rawScore,
      accent: '#F59E0B',
      bgLight: 'bg-amber-50/90 border-amber-200',
      bgDark: 'dark:bg-amber-950/40 dark:border-amber-500/40',
      textColor: 'text-amber-700 dark:text-amber-400',
    },
    {
      id: 'avoiding' as TKIMode,
      title: 'EVITAÇÃO',
      sub: 'Recuo Estratégico',
      score: scores.avoiding.rawScore,
      accent: '#64748B',
      bgLight: 'bg-slate-100/90 border-slate-300',
      bgDark: 'dark:bg-slate-800/70 dark:border-slate-600/50',
      textColor: 'text-slate-700 dark:text-slate-300',
    },
    {
      id: 'accommodating' as TKIMode,
      title: 'ACOMODAÇÃO',
      sub: 'Harmonia / Perde - Ganha',
      score: scores.accommodating.rawScore,
      accent: '#6366F1',
      bgLight: 'bg-indigo-50/90 border-indigo-200',
      bgDark: 'dark:bg-indigo-950/40 dark:border-indigo-500/30',
      textColor: 'text-indigo-700 dark:text-indigo-400',
    },
  ];

  const dominantProfile = TKI_PROFILES[dominantMode];

  return (
    <div className="w-full h-full rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Matriz Bidimensional TKI</span>
          </h3>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20 font-medium">
            Thomas-Kilmann Grid
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Posicionamento nos eixos de Assertividade (Vertical) e Cooperatividade (Horizontal)
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 border border-white/80 flex items-center justify-center text-white font-extrabold text-xs shadow-sm shrink-0">
            {result.userProfile.fullName ? result.userProfile.fullName[0].toUpperCase() : '★'}
          </div>
          <div>
            <div className="text-slate-900 dark:text-slate-100 font-semibold truncate max-w-[180px] sm:max-w-[240px]">
              {result.userProfile.fullName || 'Participante'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Assertividade:{' '}
              <strong className="text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
                {matrixCoords.assertiveness}%
              </strong>{' '}
              • Cooperatividade:{' '}
              <strong className="text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
                {matrixCoords.cooperativeness}%
              </strong>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="text-slate-500 dark:text-slate-400 text-[11px]">Predominante:</span>
          <span className="px-2 py-0.5 rounded-md font-bold text-xs bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-500/40 text-indigo-700 dark:text-indigo-300">
            {dominantProfile.portugueseName}
          </span>
        </div>
      </div>

      <div className="text-center">
        <span className="inline-block text-[10px] font-bold tracking-wider uppercase text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
          ▲ Alta Assertividade (Satisfazer os Próprios Interesses)
        </span>
      </div>

      <div className="relative w-full h-[320px] sm:h-[340px] rounded-2xl bg-slate-50 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-inner flex flex-col justify-between">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute left-1/2 top-0 bottom-0 w-px border-r border-dashed border-slate-300 dark:border-slate-700/60" />
          <div className="absolute top-1/2 left-0 right-0 h-px border-b border-dashed border-slate-300 dark:border-slate-700/60" />
        </div>

        <div className="relative w-full h-full grid grid-cols-2 grid-rows-2">
          {/* Top-Left: Competição */}
          <div className="p-3 sm:p-4 flex flex-col justify-start items-start border-r border-b border-slate-200 dark:border-slate-800/60 relative">
            <div
              className={`p-2 sm:p-2.5 rounded-xl border transition-all max-w-[145px] sm:max-w-[165px] ${modesData[0].bgLight} ${modesData[0].bgDark} ${
                dominantMode === 'competing' ? 'ring-2 ring-red-500/50 shadow-md scale-[1.02]' : 'opacity-95'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`font-black text-[11px] sm:text-xs tracking-wide ${modesData[0].textColor}`}>
                  COMPETIÇÃO
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white">
                  {scores.competing.rawScore}/12
                </span>
              </div>
              <div className="text-[9px] text-slate-600 dark:text-slate-400 mt-0.5 leading-tight">
                Ganha - Perde
              </div>
              {dominantMode === 'competing' && (
                <span className="inline-block mt-1 text-[8px] font-bold text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-950/80 px-1.5 py-0.5 rounded border border-red-300 dark:border-red-500/40">
                  ★ Estilo Principal
                </span>
              )}
            </div>
          </div>

          {/* Top-Right: Colaboração */}
          <div className="p-3 sm:p-4 flex flex-col justify-start items-end border-b border-slate-200 dark:border-slate-800/60 relative">
            <div
              className={`p-2 sm:p-2.5 rounded-xl border transition-all max-w-[145px] sm:max-w-[165px] text-right ${modesData[1].bgLight} ${modesData[1].bgDark} ${
                dominantMode === 'collaborating' ? 'ring-2 ring-emerald-500/50 shadow-md scale-[1.02]' : 'opacity-95'
              }`}
            >
              <div className="flex items-center justify-between gap-1 flex-row-reverse">
                <span className={`font-black text-[11px] sm:text-xs tracking-wide ${modesData[1].textColor}`}>
                  COLABORAÇÃO
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white">
                  {scores.collaborating.rawScore}/12
                </span>
              </div>
              <div className="text-[9px] text-slate-600 dark:text-slate-400 mt-0.5 leading-tight">
                Ganha - Ganha
              </div>
              {dominantMode === 'collaborating' && (
                <span className="inline-block mt-1 text-[8px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-500/40">
                  ★ Estilo Principal
                </span>
              )}
            </div>
          </div>

          {/* Bottom-Left: Evitação */}
          <div className="p-3 sm:p-4 flex flex-col justify-end items-start border-r border-slate-200 dark:border-slate-800/60 relative">
            <div
              className={`p-2 sm:p-2.5 rounded-xl border transition-all max-w-[145px] sm:max-w-[165px] ${modesData[3].bgLight} ${modesData[3].bgDark} ${
                dominantMode === 'avoiding' ? 'ring-2 ring-slate-400/50 shadow-md scale-[1.02]' : 'opacity-95'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`font-black text-[11px] sm:text-xs tracking-wide ${modesData[3].textColor}`}>
                  EVITAÇÃO
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white">
                  {scores.avoiding.rawScore}/12
                </span>
              </div>
              <div className="text-[9px] text-slate-600 dark:text-slate-400 mt-0.5 leading-tight">
                Recuo Estratégico
              </div>
              {dominantMode === 'avoiding' && (
                <span className="inline-block mt-1 text-[8px] font-bold text-slate-700 dark:text-slate-300 bg-slate-200 dark:bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-400 dark:border-slate-500/40">
                  ★ Estilo Principal
                </span>
              )}
            </div>
          </div>

          {/* Bottom-Right: Acomodação */}
          <div className="p-3 sm:p-4 flex flex-col justify-end items-end relative">
            <div
              className={`p-2 sm:p-2.5 rounded-xl border transition-all max-w-[145px] sm:max-w-[165px] text-right ${modesData[4].bgLight} ${modesData[4].bgDark} ${
                dominantMode === 'accommodating' ? 'ring-2 ring-indigo-500/50 shadow-md scale-[1.02]' : 'opacity-95'
              }`}
            >
              <div className="flex items-center justify-between gap-1 flex-row-reverse">
                <span className={`font-black text-[11px] sm:text-xs tracking-wide ${modesData[4].textColor}`}>
                  ACOMODAÇÃO
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white">
                  {scores.accommodating.rawScore}/12
                </span>
              </div>
              <div className="text-[9px] text-slate-600 dark:text-slate-400 mt-0.5 leading-tight">
                Harmonia / Perde-Ganha
              </div>
              {dominantMode === 'accommodating' && (
                <span className="inline-block mt-1 text-[8px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-300 dark:border-indigo-500/40">
                  ★ Estilo Principal
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center Island: Compromisso */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
          <div
            className={`px-3 py-1.5 rounded-xl border bg-white/95 dark:bg-slate-950/95 shadow-lg flex items-center gap-2 pointer-events-auto transition-all border-amber-300 dark:border-amber-500/40 ${
              dominantMode === 'compromising' ? 'ring-2 ring-amber-500/60 scale-105' : ''
            }`}
          >
            <div className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <div className="text-center">
              <div className="font-extrabold text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1.5 justify-center">
                <span>COMPROMISSO</span>
                <span className="font-mono text-slate-900 dark:text-white text-[9px] px-1 py-0.5 bg-slate-100 dark:bg-slate-900 rounded">
                  {scores.compromising.rawScore}/12
                </span>
              </div>
              <div className="text-[8px] text-slate-500 dark:text-slate-400">Meio-termo</div>
            </div>
          </div>
        </div>

        {/* User Centroid Pin */}
        <div
          className="absolute z-30 -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ease-out group cursor-pointer"
          style={{ left: `${pinX}%`, top: `${pinY}%` }}
        >
          <div className="relative w-8 h-8 rounded-full bg-indigo-600 border-2 border-white shadow-xl flex items-center justify-center text-white font-black text-xs">
            {result.userProfile.fullName ? result.userProfile.fullName[0].toUpperCase() : '★'}
          </div>
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1.5 rounded-lg bg-slate-900 border border-indigo-500/60 text-[11px] text-slate-100 shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-40">
            <div className="font-bold text-indigo-300">
              {result.userProfile.fullName || 'Suas Coordenadas'}
            </div>
            <div className="text-[10px] text-slate-300">
              Assertividade: {matrixCoords.assertiveness}% • Cooperatividade:{' '}
              {matrixCoords.cooperativeness}%
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider px-1">
        <span>◄ Baixa Cooperação</span>
        <span className="text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
          ▼ Baixa Assertividade
        </span>
        <span>Alta Cooperação ►</span>
      </div>
    </div>
  );
};
