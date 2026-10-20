import React from 'react';
import { DiscStyle } from '../types/disc';
import { T } from '../data/discData';

interface ChromaticSpectrumChartProps {
  scores: {
    D: number;
    I: number;
    S: number;
    C: number;
  };
  personName?: string;
  lang?: 'pt' | 'en';
}

export const ChromaticSpectrumChart: React.FC<ChromaticSpectrumChartProps> = ({
  scores,
  personName = 'Participante',
  lang = 'pt',
}) => {
  const isPt = lang === 'pt';

  const items: Array<{ key: DiscStyle; label: string; color: string; bgLight: string; score: number }> = [
    { key: 'D', label: isPt ? 'Dominância (D)' : 'Dominance (D)', color: '#EF4444', bgLight: 'rgba(239, 68, 68, 0.15)', score: scores.D || 0 },
    { key: 'I', label: isPt ? 'Influência (I)' : 'Influence (I)', color: '#F59E0B', bgLight: 'rgba(245, 158, 11, 0.15)', score: scores.I || 0 },
    { key: 'S', label: isPt ? 'Estabilidade (S)' : 'Steadiness (S)', color: '#10B981', bgLight: 'rgba(16, 185, 129, 0.15)', score: scores.S || 0 },
    { key: 'C', label: isPt ? 'Conformidade (C)' : 'Conscientiousness (C)', color: '#3B82F6', bgLight: 'rgba(59, 130, 246, 0.15)', score: scores.C || 0 },
  ];

  return (
    <div className="w-full max-w-[460px] mx-auto bg-slate-900/90 dark:bg-slate-900/95 rounded-3xl p-6 border border-slate-800 shadow-2xl backdrop-blur-sm select-none font-sans">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            {isPt ? 'Espectro Cromático DISC' : 'DISC Chromatic Spectrum'}
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {isPt ? `Perfil de ${personName} — Altura & Interseção de Cores` : `Profile of ${personName} — Height & Color Intersection`}
          </p>
        </div>
        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-slate-800 text-indigo-300 border border-slate-700">
          Escala 0–100%
        </span>
      </div>

      {/* Gráfico de Barras com Altura Proporcional e Bolinhas com Gradiente de Interseção */}
      <div className="relative h-64 w-full flex items-end justify-between gap-4 pt-6 pb-8 px-4 bg-slate-950/60 rounded-2xl border border-slate-800/80 overflow-hidden">
        {/* Linhas de Grade de Fundo (25%, 50%, 75%, 100%) */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none px-4 py-8">
          {[100, 75, 50, 25].map((lvl) => (
            <div key={lvl} className="w-full border-b border-slate-800/50 flex items-center justify-between text-[9px] font-mono text-slate-600">
              <span>{lvl}%</span>
              <span className="opacity-0">{lvl}%</span>
            </div>
          ))}
        </div>

        {/* SVG Curve Connecting the Balls (Interseção das Cores Conforme a Altura) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 400 256" preserveAspectRatio="none">
          <defs>
            <linearGradient id="chromaticWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="33%" stopColor="#F59E0B" />
              <stop offset="66%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <linearGradient id="chromaticAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Área sombreada sob a curva */}
          <path
            d={`M 50,${256 - (items[0].score / 100) * 210} C 150,${256 - (items[1].score / 100) * 210} 250,${256 - (items[2].score / 100) * 210} 350,${256 - (items[3].score / 100) * 210} L 350,230 L 50,230 Z`}
            fill="url(#chromaticAreaGrad)"
          />

          {/* Linha de conexão em degradê */}
          <path
            d={`M 50,${256 - (items[0].score / 100) * 210} C 150,${256 - (items[1].score / 100) * 210} 250,${256 - (items[2].score / 100) * 210} 350,${256 - (items[3].score / 100) * 210}`}
            fill="none"
            stroke="url(#chromaticWaveGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Colunas e Bolinhas de Interseção */}
        {items.map((item, idx) => {
          const heightPct = Math.max(12, item.score); // Altura mínima visível para a barra
          return (
            <div key={item.key} className="relative z-20 flex-1 h-full flex flex-col items-center justify-end group">
              {/* Valor Numérico Flutuante no topo da barra */}
              <div
                style={{ bottom: `${heightPct}%` }}
                className="absolute mb-3 transition-all duration-500 ease-out z-30"
              >
                <div
                  style={{ borderColor: item.color }}
                  className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[11px] font-mono font-bold shadow-md border flex items-center gap-1 whitespace-nowrap"
                >
                  <span style={{ backgroundColor: item.color }} className="w-2 h-2 rounded-full inline-block" />
                  <span>{item.score}%</span>
                </div>
              </div>

              {/* Bolinha Brilhante no topo da altura */}
              <div
                style={{
                  bottom: `calc(${heightPct}% - 6px)`,
                  backgroundColor: item.color,
                  boxShadow: `0 0 16px ${item.color}`,
                }}
                className="absolute w-3.5 h-3.5 rounded-full border-2 border-white transition-all duration-500 ease-out z-30 group-hover:scale-125"
              />

              {/* Barra Vertical com Gradiente de Cor */}
              <div
                style={{
                  height: `${heightPct}%`,
                  background: `linear-gradient(to top, ${item.color}22, ${item.color}cc)`,
                  borderColor: `${item.color}88`,
                }}
                className="w-full max-w-[48px] rounded-t-xl border-t border-x transition-all duration-700 ease-out relative overflow-hidden group-hover:brightness-110"
              >
                {/* Brilho interno na barra */}
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/10 to-white/30" />
              </div>

              {/* Rótulo inferior da Dimensão (D, I, S, C) */}
              <div className="mt-3 text-center">
                <span
                  style={{ backgroundColor: `${item.color}20`, color: item.color, borderColor: `${item.color}60` }}
                  className="px-2.5 py-1 rounded-lg text-xs font-black border uppercase tracking-wider block shadow-2xs"
                >
                  {item.key}
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block truncate max-w-[70px]">
                  {item.label.split(' ')[0]}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 text-center text-[11px] text-slate-400">
        <span>As esferas e a curva em degradê indicam a intensidade e o cruzamento dinâmico das 4 cores no perfil.</span>
      </div>
    </div>
  );
};

export default ChromaticSpectrumChart;
