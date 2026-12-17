export { IANDigitalHuman } from './IANDigitalHuman';
export type { IANDigitalHumanProps } from './IANDigitalHuman';
export {
  IANModelLoader,
  DEFAULT_DIGITAL_HUMAN_GLB_URL,
  DigitalHumanModelMissingError,
} from './IANModelLoader';
export { IANAnimationController } from './IANAnimationController';
export { IANFacialController } from './IANFacialController';
export type { LipSyncTargets, GazeTargets } from './IANFacialController';
export { IANGazeController } from './IANGazeController';
export type { GazeHeadInfluence } from './IANGazeController';
export { IANBodyController } from './IANBodyController';
export { IANLipSyncController } from './IANLipSyncController';
export { IANStateManager } from './IANStateManager';
export type { StateExpressionTargets } from './IANStateManager';
export {
  IANInteractionController,
  ianInteractionController,
} from './IANInteractionController';
export { IANPerformanceManager } from './IANPerformanceManager';
export {
  REQUIRED_SHAPE_KEYS,
  createZeroShapeKeyWeights,
} from './types';
export type {
  DigitalHumanState,
  IANShapeKeyName,
  ShapeKeyWeights,
  PortugueseVisemeCode,
  LoadedDigitalHumanRig,
  DigitalHumanQualityProfile,
  DigitalHumanLoadStatus,
} from './types';
