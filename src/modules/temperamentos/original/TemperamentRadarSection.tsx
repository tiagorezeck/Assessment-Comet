import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from 'recharts';
import { TemperamentKey, TEMPERAMENTS_BASE } from './temperamentProfilesData';

interface TemperamentRadarSectionProps {
  scores: Record<TemperamentKey, number>;
  percentages: Record<TemperamentKey, number>;
  primary: TemperamentKey;
}

export const TemperamentRadarSection: React.FC<TemperamentRadarSectionProps> = ({
  scores,
  percentages,
  primary,
}) => {
  // Dados para o Radar (Top: Colérico, Right: Sanguíneo, Bottom: Fleumático, Left: Melancólico)
  const radarData = [
    {
      subject: `Colérico\n${percentages.colerico}%`,
      value: percentages.colerico,
      fullMark: 100,
    },
    {
      subject: `Sanguíneo\n${percentages.sanguineo}%`,
      value: percentages.sanguineo,
      fullMark: 100,
    },
    {
      subject: `Fleumático\n${percentages.fleumatico}%`,
      value: percentages.fleumatico,
      fullMark: 100,
    },
    {
      subject: `Melancólico\n${percentages.melancolico}%`,
      value: percentages.melancolico,
      fullMark: 100,
    },
  ];

  const primaryInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* ── CARD ESQUERDO: GRÁFICO DE RADAR ── */}
      <div className="p-4 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl flex flex-col justify-between shadow-sm">
        <div>
          <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
            Gráfico de Radar dos 4 Temperamentos
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Mapeamento multidimensional das predisposições natas
          </p>
        </div>

        <div className="w-full h-[250px] sm:h-[300px] lg:h-[340px] flex items-center justify-center my-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid stroke="#94a3b8" strokeDasharray="3 3" opacity={0.4} />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }}
              />
              <Radar
                name="Temperamento"
                dataKey="value"
                stroke="#EF4444"
                strokeWidth={2.5}
                fill="#EF4444"
                fillOpacity={0.25}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <span className="font-semibold">Perfil Individual Mapeado</span>
          </span>
        </div>
      </div>

      {/* ── CARD DIREITO: DISTRIBUIÇÃO DO SEU PERFIL ── */}
      <div className="p-4 sm:p-6 lg:p-7 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 backdrop-blur-xl flex flex-col justify-between shadow-sm space-y-5">
        <div>
          <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white font-serif tracking-tight">
            Distribuição do seu Perfil
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Porcentagem relativa de cada matriz clássica
          </p>
        </div>

        {/* 4 Barras de Progresso */}
        <div className="space-y-4">
          {/* Sanguíneo */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span className="flex items-center gap-1.5">
                <span>💨</span>
                <span>Sanguíneo (Ar)</span>
              </span>
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400 font-black">
                {percentages.sanguineo}%
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 rounded-full transition-all duration-700"
                style={{ width: `${percentages.sanguineo}%` }}
              />
            </div>
          </div>

          {/* Colérico */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span className="flex items-center gap-1.5">
                <span>🔥</span>
                <span>Colérico (Fogo)</span>
              </span>
              <span className="font-mono tabular-nums text-red-600 dark:text-red-400 font-black">
                {percentages.colerico}%
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-rose-600 rounded-full transition-all duration-700"
                style={{ width: `${percentages.colerico}%` }}
              />
            </div>
          </div>

          {/* Melancólico */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span className="flex items-center gap-1.5">
                <span>⛰️</span>
                <span>Melancólico (Terra)</span>
              </span>
              <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400 font-black">
                {percentages.melancolico}%
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700"
                style={{ width: `${percentages.melancolico}%` }}
              />
            </div>
          </div>

          {/* Fleumático */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              <span className="flex items-center gap-1.5">
                <span>🌊</span>
                <span>Fleumático (Água)</span>
              </span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-black">
                {percentages.fleumatico}%
              </span>
            </div>
            <div className="h-3 w-full bg-slate-100 dark:bg-slate-800/90 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-green-600 rounded-full transition-all duration-700"
                style={{ width: `${percentages.fleumatico}%` }}
              />
            </div>
          </div>
        </div>

        {/* Eixo Temperatura e Eixo Umidade */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              EIXO TEMPERATURA
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-red-600 dark:text-red-400">
              {primaryInfo.eixoTemperatura}
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-center">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              EIXO UMIDADE
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-amber-600 dark:text-amber-400">
              {primaryInfo.eixoUmidade}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
