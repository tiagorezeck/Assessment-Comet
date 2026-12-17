import React from 'react';

interface IanLogoMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

/**
 * Assinatura visual própria do IAN — Inteligência Artificial de Neurodesenvolvimento.
 * Geometria minimalista Instituto COMET (grafite/preto + laranja #F26522),
 * sem clichês de robô, androide ou cérebro desenhado.
 */
export const IanLogoMark: React.FC<IanLogoMarkProps> = ({
  size = 'md',
  showWordmark = false,
}) => {
  const boxClass =
    size === 'sm'
      ? 'w-8 h-8 rounded-xl'
      : size === 'lg'
      ? 'w-12 h-12 rounded-2xl'
      : 'w-10 h-10 rounded-xl';

  const svgClass = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0 select-none">
      <div
        className={`${boxClass} relative bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 dark:border-zinc-700/80 flex items-center justify-center shadow-xs overflow-hidden`}
      >
        <span className="absolute inset-0 bg-gradient-to-br from-[#F26522]/15 via-transparent to-transparent pointer-events-none" />
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className={`${svgClass} relative z-10`}
        >
          {/* Arco de neurodesenvolvimento contínuo */}
          <path
            d="M8.5 22.5C5.9 19.2 6.1 13.7 9.4 10.4C12.7 7.1 18.2 6.9 21.8 9.7"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Eixo de direção COMET */}
          <path
            d="M11 22.5L22.5 11"
            stroke="#F26522"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Ponto focal de clareza */}
          <circle cx="23.5" cy="10" r="2.6" fill="#F26522" />
          {/* Base geométrica discreta */}
          <path
            d="M15 24.5C18.9 25.1 22.8 23.1 24.5 19.4"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <span className="font-black tracking-tight text-sm text-zinc-900 dark:text-white">
          IAN
        </span>
      )}
    </div>
  );
};
