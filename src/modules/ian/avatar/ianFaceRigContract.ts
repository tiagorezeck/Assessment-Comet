import { IanExpression, IanInteractionState } from '../types';

export type IanMicroReactionKind =
  | 'none'
  | 'curiosidade'
  | 'reflexao'
  | 'compreensao'
  | 'acolhimento'
  | 'seguranca'
  | 'surpresa'
  | 'concentracao'
  | 'satisfacao';

/**
 * Vetor padronizado de rigging facial em tempo real (compatível com blendshapes ARKit / GLB / Rive).
 * Permite acionar tanto a malha WebGL 3D calibrada sobre a foto oficial do IAN quanto um
 * futuro modelo 3D externo (.glb/.vrm) mantendo a mesma lógica comportamental.
 */
export interface IanFaceRigState {
  // Olhos independentes da cabeça (-1..+1 horizontal/vertical)
  eyeYaw: number;
  eyePitch: number;
  eyeBlinkLeft: number;
  eyeBlinkRight: number;
  eyeSquintLeft: number;
  eyeSquintRight: number;
  eyeWideLeft: number;
  eyeWideRight: number;

  // Sobrancelhas
  browInnerUp: number;
  browOuterUpLeft: number;
  browOuterUpRight: number;
  browDownLeft: number;
  browDownRight: number;

  // Boca, lábios e mandíbula
  jawOpen: number;
  mouthOpen: number;
  mouthSmileLeft: number;
  mouthSmileRight: number;
  mouthFrownLeft: number;
  mouthFrownRight: number;
  mouthPucker: number;
  mouthFunnel: number;
  mouthPress: number;
  cheekSquintLeft: number;
  cheekSquintRight: number;

  // Cabeça e tronco em 3D (graus, inclinação e respiração)
  headYawDeg: number;
  headPitchDeg: number;
  headRollDeg: number;
  leanZ: number;
  breathPhase: number;
  smileBlend: number;
}

export interface IanRigTargetPose {
  eyeSquint: number;
  eyeWide: number;
  browInnerUp: number;
  browOuterUp: number;
  browDown: number;
  mouthSmile: number;
  mouthFrown: number;
  mouthPress: number;
  cheekSquint: number;
  smileBlend: number;
  headYawDeg: number;
  headPitchDeg: number;
  headRollDeg: number;
  leanZ: number;
  defaultEyeYaw: number;
  defaultEyePitch: number;
}

/**
 * Contrato de adaptador para conectar futuros modelos faciais 3D externos (.glb/.vrm/.riv)
 * mantendo a identidade fotográfica do IAN e os mesmos sinais de interface/áudio.
 */
export interface IanRiggedModelAdapter {
  readonly id: string;
  applyRigState: (state: IanFaceRigState) => void;
  dispose: () => void;
}

export function resolveRigTargetForContext(
  interactionState: IanInteractionState,
  expression: IanExpression,
  microReaction: IanMicroReactionKind
): IanRigTargetPose {
  const pose: IanRigTargetPose = {
    eyeSquint: 0.06,
    eyeWide: 0,
    browInnerUp: 0.08,
    browOuterUp: 0.06,
    browDown: 0,
    mouthSmile: 0.22,
    mouthFrown: 0,
    mouthPress: 0,
    cheekSquint: 0.1,
    smileBlend: 0.35,
    headYawDeg: 0,
    headPitchDeg: 0,
    headRollDeg: 0,
    leanZ: 0,
    defaultEyeYaw: 0,
    defaultEyePitch: 0,
  };

  // Base emocional pela expressão da conversa (coerência estrita)
  switch (expression) {
    case 'acolhedor':
      pose.eyeSquint = 0.24;
      pose.browInnerUp = 0.28;
      pose.browOuterUp = 0.22;
      pose.mouthSmile = 0.56;
      pose.cheekSquint = 0.3;
      pose.smileBlend = 0.78;
      pose.headRollDeg = -3.2;
      pose.leanZ = 0.02;
      break;
    case 'atencao':
      pose.eyeWide = 0.24;
      pose.browInnerUp = 0.28;
      pose.browOuterUp = 0.32;
      pose.mouthSmile = 0.12;
      pose.smileBlend = 0.22;
      pose.headPitchDeg = -2.4;
      pose.headRollDeg = -2.8;
      pose.leanZ = 0.035;
      break;
    case 'reflexao':
      pose.eyeSquint = 0.16;
      pose.browInnerUp = 0.16;
      pose.browOuterUp = 0.28;
      pose.mouthSmile = 0;
      pose.mouthPress = 0.28;
      pose.smileBlend = 0;
      pose.headYawDeg = 7.4;
      pose.headPitchDeg = -3.4;
      pose.headRollDeg = 4.0;
      pose.defaultEyeYaw = 0.68;
      pose.defaultEyePitch = 0.38;
      break;
    case 'explicacao':
      pose.browInnerUp = 0.22;
      pose.browOuterUp = 0.24;
      pose.mouthSmile = 0.34;
      pose.cheekSquint = 0.18;
      pose.smileBlend = 0.58;
      pose.headRollDeg = -1.6;
      pose.leanZ = 0.015;
      break;
    case 'firme':
      pose.eyeSquint = 0.26;
      pose.browDown = 0.56;
      pose.mouthSmile = 0;
      pose.mouthPress = 0.36;
      pose.smileBlend = 0;
      pose.headPitchDeg = 1.6;
      pose.headRollDeg = 0;
      pose.leanZ = 0.04;
      break;
    case 'desapontado':
      pose.eyeSquint = 0.22;
      pose.browDown = 0.38;
      pose.browInnerUp = 0.26;
      pose.mouthSmile = 0;
      pose.mouthFrown = 0.52;
      pose.smileBlend = 0;
      pose.headPitchDeg = 3.6;
      pose.headRollDeg = -2.2;
      break;
    case 'feliz':
      pose.eyeSquint = 0.36;
      pose.browOuterUp = 0.28;
      pose.mouthSmile = 0.72;
      pose.cheekSquint = 0.45;
      pose.smileBlend = 0.92;
      pose.headRollDeg = -2.8;
      break;
    case 'comemoracao':
      pose.eyeSquint = 0.42;
      pose.browInnerUp = 0.26;
      pose.browOuterUp = 0.36;
      pose.mouthSmile = 0.85;
      pose.cheekSquint = 0.55;
      pose.smileBlend = 1.0;
      pose.headRollDeg = -3.6;
      pose.headPitchDeg = -1.4;
      pose.leanZ = 0.03;
      break;
    case 'preocupado':
      pose.eyeSquint = 0.14;
      pose.browInnerUp = 0.52;
      pose.browDown = 0.18;
      pose.mouthSmile = 0;
      pose.mouthFrown = 0.34;
      pose.smileBlend = 0;
      pose.headRollDeg = 2.8;
      pose.headPitchDeg = 1.8;
      break;
    case 'neutro':
    default:
      break;
  }

  // Sobreposição dos 8 estados reais da máquina de interação
  switch (interactionState) {
    case 'ouvindo':
      pose.eyeWide = Math.max(pose.eyeWide, 0.26);
      pose.browInnerUp = Math.max(pose.browInnerUp, 0.32);
      pose.browOuterUp = Math.max(pose.browOuterUp, 0.36);
      pose.headPitchDeg = -2.6;
      pose.headRollDeg = -3.8;
      pose.leanZ = Math.max(pose.leanZ, 0.045);
      pose.mouthSmile = Math.min(pose.mouthSmile, 0.2);
      pose.smileBlend = Math.min(pose.smileBlend, 0.38);
      pose.defaultEyeYaw = 0;
      pose.defaultEyePitch = 0;
      break;
    case 'pensando':
      pose.headYawDeg = 8.4;
      pose.headPitchDeg = -3.8;
      pose.headRollDeg = 4.2;
      pose.leanZ = -0.01;
      pose.defaultEyeYaw = 0.76;
      pose.defaultEyePitch = 0.44;
      pose.browOuterUp = 0.38;
      pose.mouthSmile = 0;
      pose.mouthPress = 0.28;
      pose.smileBlend = 0;
      break;
    case 'executando':
      pose.headYawDeg = -7.6;
      pose.headPitchDeg = 3.6;
      pose.headRollDeg = -2.4;
      pose.leanZ = 0.025;
      pose.defaultEyeYaw = -0.7;
      pose.defaultEyePitch = -0.44;
      pose.eyeSquint = 0.28;
      pose.browDown = 0.34;
      pose.mouthSmile = 0;
      pose.smileBlend = 0;
      break;
    case 'confrontando':
      pose.headYawDeg = 0;
      pose.headRollDeg = 0;
      pose.browDown = Math.max(pose.browDown, 0.58);
      pose.mouthSmile = 0;
      pose.cheekSquint = 0;
      pose.smileBlend = 0;
      pose.leanZ = 0.045;
      break;
    case 'acolhendo':
      pose.headRollDeg = expression === 'preocupado' ? 2.6 : -3.4;
      pose.leanZ = Math.max(pose.leanZ, 0.025);
      if (expression === 'preocupado') {
        pose.mouthSmile = 0;
        pose.mouthFrown = 0.32;
        pose.smileBlend = 0;
      } else {
        pose.mouthSmile = Math.max(pose.mouthSmile, 0.52);
        pose.smileBlend = Math.max(pose.smileBlend, 0.78);
      }
      break;
    case 'concluindo':
      pose.headPitchDeg = 2.6;
      if (expression !== 'preocupado' && expression !== 'desapontado' && expression !== 'firme') {
        pose.mouthSmile = Math.max(pose.mouthSmile, 0.52);
        pose.cheekSquint = Math.max(pose.cheekSquint, 0.28);
        pose.smileBlend = Math.max(pose.smileBlend, 0.75);
      }
      break;
    case 'respondendo':
    case 'disponivel':
    default:
      break;
  }

  // Micro-reações contextuais breves (sem substituir o tom emocional principal)
  const blockSmile =
    expression === 'preocupado' ||
    expression === 'desapontado' ||
    expression === 'firme';

  switch (microReaction) {
    case 'curiosidade':
      pose.browInnerUp = Math.max(pose.browInnerUp, 0.48);
      pose.browOuterUp = Math.max(pose.browOuterUp, 0.56);
      pose.eyeWide = Math.max(pose.eyeWide, 0.28);
      pose.headRollDeg += -2.8;
      break;
    case 'surpresa':
      if (!blockSmile) {
        pose.browInnerUp = 0.62;
        pose.browOuterUp = 0.66;
        pose.eyeWide = 0.45;
        pose.headPitchDeg -= 2.4;
      }
      break;
    case 'compreensao':
      pose.headPitchDeg += 3.4;
      pose.browInnerUp = Math.max(pose.browInnerUp, 0.26);
      if (!blockSmile) {
        pose.mouthSmile = Math.max(pose.mouthSmile, 0.42);
        pose.smileBlend = Math.max(pose.smileBlend, 0.65);
      }
      break;
    case 'concentracao':
      pose.eyeSquint = Math.max(pose.eyeSquint, 0.32);
      pose.browDown = Math.max(pose.browDown, 0.34);
      break;
    case 'satisfacao':
      if (!blockSmile) {
        pose.mouthSmile = Math.max(pose.mouthSmile, 0.66);
        pose.cheekSquint = Math.max(pose.cheekSquint, 0.42);
        pose.eyeSquint = Math.max(pose.eyeSquint, 0.32);
        pose.smileBlend = Math.max(pose.smileBlend, 0.88);
      }
      break;
    case 'seguranca':
      pose.headRollDeg = 0;
      pose.headYawDeg = 0;
      pose.browDown = Math.max(pose.browDown, 0.2);
      break;
    default:
      break;
  }

  return pose;
}
