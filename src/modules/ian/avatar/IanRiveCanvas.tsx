import React from 'react';
import { IANDigitalHuman } from '../digitalHuman/IANDigitalHuman';
import { IanRiggedModelAdapter } from './ianFaceRigContract';
import { IanVisualState } from './riveContract';

export interface IanRiveCanvasProps {
  visualState: IanVisualState;
  size?: number;
  pointerOffset?: { x: number; y: number };
  isHovered?: boolean;
  enableLivingMotion?: boolean;
  preferWebGL?: boolean;
  externalRigAdapter?: IanRiggedModelAdapter;
  className?: string;
}

/**
 * Palco unificado do IAN Digital Human:
 * Renderiza o humano digital 3D via Three.js/GLB quando o modelo oficial está presente
 * ou exibe exclusivamente a fotografia oficial estática até a integração do .glb externo.
 */
export const IanRiveCanvas: React.FC<IanRiveCanvasProps> = ({
  visualState,
  size = 112,
  enableLivingMotion = true,
  preferWebGL = true,
  className = '',
}) => {
  return (
    <IANDigitalHuman
      visualState={visualState}
      size={size}
      preferWebGL={preferWebGL && size >= 40}
      enableLivingMotion={enableLivingMotion && size >= 40}
      className={className}
    />
  );
};
