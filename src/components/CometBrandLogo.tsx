import React from 'react';

export interface CometBrandLogoProps {
  variant?: 'compact' | 'full';
  tone?: 'auto' | 'light' | 'dark';
  className?: string;
  alt?: string;
}

export const COMET_LOGO_PATHS = {
  lightCompact: '/assets/aistudio/logo_asscomet_preto_add86130.png',
  lightFull: '/assets/aistudio/logo_asscomet_preto_completo_b2baf5c1.png',
  darkCompact: '/assets/aistudio/logo_asscomet_branco_c961c173.png',
  darkFull: '/assets/aistudio/logo_asscomet_branco_completo_a8dab59f.png',
} as const;

export const CometBrandLogo: React.FC<CometBrandLogoProps> = ({
  variant = 'compact',
  tone = 'auto',
  className = 'h-9 w-auto object-contain',
  alt = 'Assessment COMET',
}) => {
  const lightSrc =
    variant === 'full' ? COMET_LOGO_PATHS.lightFull : COMET_LOGO_PATHS.lightCompact;
  const darkSrc =
    variant === 'full' ? COMET_LOGO_PATHS.darkFull : COMET_LOGO_PATHS.darkCompact;

  if (tone === 'light') {
    return (
      <img
        src={lightSrc}
        alt={alt}
        className={`${className} object-contain select-none`}
      />
    );
  }

  if (tone === 'dark') {
    return (
      <img
        src={darkSrc}
        alt={alt}
        className={`${className} object-contain select-none`}
      />
    );
  }

  return (
    <>
      <img
        src={lightSrc}
        alt={alt}
        className={`${className} object-contain select-none block dark:hidden print:block`}
      />
      <img
        src={darkSrc}
        alt={alt}
        className={`${className} object-contain select-none hidden dark:block print:hidden`}
      />
    </>
  );
};
