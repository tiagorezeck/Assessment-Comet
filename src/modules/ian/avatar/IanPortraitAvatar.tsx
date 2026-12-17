import React from 'react';
import { IANDigitalHuman } from '../digitalHuman/IANDigitalHuman';
import { IanVisualState } from './riveContract';

export interface IanPortraitAvatarProps {
  visualState: IanVisualState;
  size?: number;
  pointerOffset?: { x: number; y: number };
  isHovered?: boolean;
  enableLivingMotion?: boolean;
  className?: string;
}

export const IanPortraitAvatar: React.FC<IanPortraitAvatarProps> = ({
  visualState,
  size = 112,
  enableLivingMotion = true,
  className = '',
}) => {
  return (
    <IANDigitalHuman
      visualState={visualState}
      size={size}
      preferWebGL={size >= 40}
      enableLivingMotion={enableLivingMotion && size >= 40}
      className={className}
    />
  );
};
