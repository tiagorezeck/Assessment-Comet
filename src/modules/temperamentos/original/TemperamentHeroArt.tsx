import React from 'react';
import { TemperamentKey, TEMPERAMENTS_BASE } from './temperamentProfilesData';

interface TemperamentHeroArtProps {
  primary: TemperamentKey;
  secondary: TemperamentKey;
  primaryPercent: number;
  secondaryPercent: number;
}

export const TemperamentHeroArt: React.FC<TemperamentHeroArtProps> = ({
  primary,
  secondary,
  primaryPercent,
  secondaryPercent,
}) => {
  const pInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;
  const sInfo = TEMPERAMENTS_BASE[secondary] || TEMPERAMENTS_BASE.colerico;

  const isPure = secondaryPercent === 0 || secondary === primary;

  return (
    <div className="relative w-full max-w-[280px] sm:max-w-[320px] flex flex-col items-center">
      {/* Moldura com Glow suave adaptativo (Claro / Escuro) */}
      <div className="relative w-full aspect-square rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-900/90 dark:to-slate-950 flex items-center justify-center p-4 sm:p-6 group transition-colors">
        {/* Glow dinâmico no fundo com a cor do temperamento dominante */}
        <div
          className="absolute inset-0 opacity-20 dark:opacity-30 blur-2xl transition-opacity group-hover:opacity-40"
          style={{ backgroundColor: pInfo.color }}
        />

        {/* Imagem Ilustrativa Original Oficial */}
        <img
          src={pInfo.imageSrc}
          alt={`Temperamento ${pInfo.name}`}
          className="relative z-10 w-full h-full object-contain filter drop-shadow-lg transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            // Fallback para pasta assets caso path raiz falhe
            const target = e.currentTarget;
            if (!target.src.includes('/assets/temperamentos/')) {
              target.src = `/assets/temperamentos/${pInfo.imageSrc.replace('/', '')}`;
            }
          }}
        />

        {/* Badge Flutuante no Rodapé com a Pontuação */}
        <div className="absolute bottom-3 left-0 right-0 px-3 flex justify-center z-20">
          <div className="px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-slate-950/95 border border-slate-200 dark:border-slate-700/80 backdrop-blur-md shadow-lg text-[11px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <span className="text-amber-600 dark:text-amber-400">
              {pInfo.name} ({primaryPercent}%)
            </span>
            {!isPure && (
              <>
                <span className="text-slate-400 dark:text-slate-500">+</span>
                <span className="text-cyan-600 dark:text-cyan-400">
                  {sInfo.name} ({secondaryPercent}%)
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
