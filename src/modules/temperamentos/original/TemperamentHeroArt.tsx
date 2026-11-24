import React from 'react';
import { TemperamentKey, TEMPERAMENTS_BASE, BLEND_PROFILES, getBlendKey } from './temperamentProfilesData';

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
  const blendKey = getBlendKey(primary, secondary);
  const blendInfo = BLEND_PROFILES[blendKey];
  const imageSrc = isPure ? pInfo.imageSrc : blendInfo?.imageSrc || pInfo.imageSrc;

  return (
    <div className="relative w-full max-w-[270px] sm:max-w-[310px] flex flex-col items-center">
      {/* Card de Fundo Preto Vertical (proporção de carta 3:4) com bordas ajustadas */}
      <div className="relative w-full aspect-[3/4] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-2xl flex flex-col items-center justify-center p-1.5 sm:p-2 group transition-all">
        {/* Glow dinâmico opcional no fundo com a cor do temperamento dominante */}
        <div
          className="absolute inset-0 opacity-20 dark:opacity-30 blur-2xl transition-opacity group-hover:opacity-40 pointer-events-none"
          style={{ backgroundColor: pInfo.color }}
        />

        {/* Imagem Ilustrativa Exibida por Inteiro sem cortes */}
        <img
          src={imageSrc}
          alt={`Temperamento ${isPure ? pInfo.name : blendInfo?.title || pInfo.name}`}
          className="relative z-10 w-full h-full object-contain rounded-xl filter drop-shadow-md transition-transform duration-500 group-hover:scale-102"
          onError={(e) => {
            // Fallback para pasta assets caso path raiz falhe
            const target = e.currentTarget;
            if (!target.src.includes('/assets/temperamentos/')) {
              target.src = `/assets/temperamentos/${primary}.png`;
            }
          }}
        />

        {/* Badge Flutuante no Rodapé com a Pontuação */}
        <div className="absolute bottom-2 left-0 right-0 px-2 flex justify-center z-20">
          <div className="px-3 py-1 rounded-full bg-slate-950/90 border border-slate-700/90 backdrop-blur-md shadow-lg text-[10px] sm:text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
            <span className="text-amber-400">
              {pInfo.name} ({primaryPercent}%)
            </span>
            {!isPure && (
              <>
                <span className="text-slate-500">+</span>
                <span className="text-cyan-400">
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
