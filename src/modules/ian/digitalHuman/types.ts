import * as THREE from 'three';

/**
 * Estados comportamentais do IAN Digital Human conforme especificação.
 */
export type DigitalHumanState =
  | 'IDLE'
  | 'LISTENING'
  | 'THINKING'
  | 'EXECUTING'
  | 'SPEAKING'
  | 'EMPATHETIC'
  | 'FIRM'
  | 'GUIDING'
  | 'CONCLUDING';

/**
 * Nomes canônicos dos Shape Keys / Blendshapes exigidos para o modelo 3D GLB.
 */
export const REQUIRED_SHAPE_KEYS = [
  // Olhos
  'BlinkLeft',
  'BlinkRight',
  'EyeLookLeft',
  'EyeLookRight',
  'EyeLookUp',
  'EyeLookDown',
  'EyeSquint',
  'EyeWide',
  // Sobrancelhas
  'BrowUpLeft',
  'BrowUpRight',
  'BrowDownLeft',
  'BrowDownRight',
  'BrowInnerUp',
  // Boca
  'MouthOpen',
  'MouthClose',
  'MouthSmileLeft',
  'MouthSmileRight',
  'MouthFrownLeft',
  'MouthFrownRight',
  'MouthPucker',
  'MouthStretch',
  'MouthPress',
  // Mandíbula
  'JawOpen',
  'JawForward',
  'JawLeft',
  'JawRight',
  // Rosto & corretivos
  'CheekRaise',
  'NoseSneer',
  'FaceRelax',
  'FaceTension',
] as const;

export type IANShapeKeyName = (typeof REQUIRED_SHAPE_KEYS)[number];

export type ShapeKeyWeights = Record<IANShapeKeyName, number>;

export type PortugueseVisemeCode =
  | 'sil'
  | 'PP' // p, b, m
  | 'FF' // f, v
  | 'DD' // t, d, n, l
  | 'kk' // k, g, r
  | 'SS' // s, z, x, ch, j
  | 'aa' // a, á, à, ã
  | 'E'  // e, é, ê
  | 'ih' // i, í
  | 'oh' // o, ó
  | 'ou'; // u, ú, ô

export interface LoadedDigitalHumanRig {
  sceneRoot: THREE.Group;
  morphMeshes: Array<
    THREE.Mesh & {
      morphTargetDictionary: Record<string, number>;
      morphTargetInfluences: number[];
    }
  >;
  availableShapeKeys: Set<string>;
  missingShapeKeys: IANShapeKeyName[];
  bones: {
    head: THREE.Bone | null;
    neck: THREE.Bone | null;
    spine: THREE.Bone | null;
    jaw: THREE.Bone | null;
    leftEye: THREE.Bone | null;
    rightEye: THREE.Bone | null;
  };
  clips: THREE.AnimationClip[];
  dispose: () => void;
}

export interface DigitalHumanQualityProfile {
  isSoftwareGl: boolean;
  pixelRatio: number;
  antialias: boolean;
  shadowsEnabled: boolean;
  maxAnisotropy: number;
}

export type DigitalHumanLoadStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'model_missing'
  | 'error';

export function createZeroShapeKeyWeights(): ShapeKeyWeights {
  return {
    BlinkLeft: 0,
    BlinkRight: 0,
    EyeLookLeft: 0,
    EyeLookRight: 0,
    EyeLookUp: 0,
    EyeLookDown: 0,
    EyeSquint: 0,
    EyeWide: 0,
    BrowUpLeft: 0,
    BrowUpRight: 0,
    BrowDownLeft: 0,
    BrowDownRight: 0,
    BrowInnerUp: 0,
    MouthOpen: 0,
    MouthClose: 0,
    MouthSmileLeft: 0,
    MouthSmileRight: 0,
    MouthFrownLeft: 0,
    MouthFrownRight: 0,
    MouthPucker: 0,
    MouthStretch: 0,
    MouthPress: 0,
    JawOpen: 0,
    JawForward: 0,
    JawLeft: 0,
    JawRight: 0,
    CheekRaise: 0,
    NoseSneer: 0,
    FaceRelax: 0,
    FaceTension: 0,
  };
}
