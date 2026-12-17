import React from 'react';
import { IANDigitalHuman } from '../digitalHuman/IANDigitalHuman';
import { IanRiggedModelAdapter } from './ianFaceRigContract';
import { IanVisualState } from './riveContract';

export interface IanWebGLFaceRigProps {
  visualState: IanVisualState;
  size?: number;
  pointerOffset?: { x: number; y: number };
  isHovered?: boolean;
  externalRigAdapter?: IanRiggedModelAdapter;
  className?: string;
}

export const IanWebGLFaceRig: React.FC<IanWebGLFaceRigProps> = ({
  visualState,
  size = 112,
  className = '',
}) => {
  return (
    <IANDigitalHuman
      visualState={visualState}
      size={size}
      preferWebGL
      enableLivingMotion
      className={className}
    />
  );
};
