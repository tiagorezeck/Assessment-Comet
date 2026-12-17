import { IanExpression, IanInteractionState } from '../types';
import { IanMicroReactionKind } from '../avatar/ianFaceRigContract';
import { IanVisualState } from '../avatar/riveContract';
import { DigitalHumanState } from './types';

export interface StateExpressionTargets {
  state: DigitalHumanState;
  // Olhos & sobrancelhas
  eyeSquint: number;
  eyeWide: number;
  browUp: number;
  browInnerUp: number;
  browDown: number;
  // Boca & face
  mouthSmile: number;
  mouthFrown: number;
  mouthPress: number;
  cheekRaise: number;
  faceRelax: number;
  faceTension: number;
  // Postura base em radianos
  headYawRad: number;
  headPitchRad: number;
  headRollRad: number;
  spineLeanRad: number;
  // Direção padrão do olhar (-1..+1)
  defaultEyeYaw: number;
  defaultEyePitch: number;
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * Gerenciador de estados comportamentais do IAN Digital Human.
 * Traduz a máquina de estados real do COMET para os 9 estados canônicos
 * sem alterar o comportamento conversacional nem a personalidade do sistema.
 */
export class IANStateManager {
  private currentState: DigitalHumanState = 'IDLE';

  public resolveDigitalHumanState(visualState: IanVisualState): DigitalHumanState {
    const { interactionState, expression, params } = visualState;

    if (params.listening || interactionState === 'ouvindo') return 'LISTENING';
    if (params.thinking || interactionState === 'pensando') return 'THINKING';
    if (params.executing || interactionState === 'executando') return 'EXECUTING';
    if (interactionState === 'confrontando' || expression === 'firme' || expression === 'desapontado') {
      return 'FIRM';
    }
    if (interactionState === 'acolhendo' || expression === 'acolhedor' || expression === 'preocupado') {
      return params.speaking ? 'EMPATHETIC' : 'EMPATHETIC';
    }
    if (params.concluding || interactionState === 'concluindo') return 'CONCLUDING';
    if (params.speaking || interactionState === 'respondendo') {
      if (expression === 'explicacao') return 'GUIDING';
      return 'SPEAKING';
    }
    if (expression === 'explicacao') return 'GUIDING';
    return 'IDLE';
  }

  public getCurrentState(): DigitalHumanState {
    return this.currentState;
  }

  public computeTargets(
    visualState: IanVisualState,
    microReaction: IanMicroReactionKind = 'none'
  ): StateExpressionTargets {
    const dhState = this.resolveDigitalHumanState(visualState);
    this.currentState = dhState;

    const expr: IanExpression = visualState.expression;
    const interaction: IanInteractionState = visualState.interactionState;

    const targets: StateExpressionTargets = {
      state: dhState,
      eyeSquint: 0.06,
      eyeWide: 0,
      browUp: 0.05,
      browInnerUp: 0.06,
      browDown: 0,
      mouthSmile: 0.14,
      mouthFrown: 0,
      mouthPress: 0,
      cheekRaise: 0.08,
      faceRelax: 0.72,
      faceTension: 0,
      headYawRad: 0,
      headPitchRad: 0,
      headRollRad: 0,
      spineLeanRad: 0,
      defaultEyeYaw: 0,
      defaultEyePitch: 0,
    };

    // Base por estado comportamental principal (9 estados obrigatórios)
    switch (dhState) {
      case 'LISTENING':
        targets.eyeWide = 0.22;
        targets.browUp = 0.24;
        targets.browInnerUp = 0.22;
        targets.mouthSmile = 0.12;
        targets.faceRelax = 0.55;
        targets.headPitchRad = -2.2 * DEG_TO_RAD;
        targets.headRollRad = -3.4 * DEG_TO_RAD;
        targets.spineLeanRad = 2.0 * DEG_TO_RAD;
        break;

      case 'THINKING':
        targets.eyeSquint = 0.16;
        targets.browUp = 0.22;
        targets.browInnerUp = 0.14;
        targets.mouthSmile = 0;
        targets.mouthPress = 0.26;
        targets.faceRelax = 0.4;
        targets.faceTension = 0.15;
        targets.headYawRad = 7.5 * DEG_TO_RAD;
        targets.headPitchRad = -3.0 * DEG_TO_RAD;
        targets.headRollRad = 3.5 * DEG_TO_RAD;
        targets.defaultEyeYaw = 0.42;
        targets.defaultEyePitch = 0.28;
        break;

      case 'EXECUTING':
        targets.eyeSquint = 0.24;
        targets.browDown = 0.32;
        targets.mouthSmile = 0;
        targets.mouthPress = 0.18;
        targets.faceRelax = 0.28;
        targets.faceTension = 0.24;
        targets.headYawRad = -6.2 * DEG_TO_RAD;
        targets.headPitchRad = 3.2 * DEG_TO_RAD;
        targets.headRollRad = -2.0 * DEG_TO_RAD;
        targets.defaultEyeYaw = -0.38;
        targets.defaultEyePitch = -0.26;
        break;

      case 'SPEAKING':
        targets.browUp = 0.16;
        targets.browInnerUp = 0.14;
        targets.mouthSmile = 0.22;
        targets.cheekRaise = 0.15;
        targets.faceRelax = 0.62;
        targets.headRollRad = -1.2 * DEG_TO_RAD;
        targets.spineLeanRad = 1.2 * DEG_TO_RAD;
        break;

      case 'EMPATHETIC':
        targets.eyeSquint = 0.2;
        targets.browInnerUp = 0.32;
        targets.browUp = 0.16;
        targets.mouthSmile = expr === 'preocupado' ? 0 : 0.42;
        targets.mouthFrown = expr === 'preocupado' ? 0.26 : 0;
        targets.cheekRaise = expr === 'preocupado' ? 0.05 : 0.24;
        targets.faceRelax = 0.78;
        targets.headRollRad = (expr === 'preocupado' ? 2.4 : -3.0) * DEG_TO_RAD;
        targets.spineLeanRad = 1.6 * DEG_TO_RAD;
        break;

      case 'FIRM':
        targets.eyeSquint = 0.26;
        targets.browDown = 0.52;
        targets.mouthSmile = 0;
        targets.mouthFrown = expr === 'desapontado' ? 0.38 : 0.08;
        targets.mouthPress = 0.34;
        targets.cheekRaise = 0;
        targets.faceRelax = 0.12;
        targets.faceTension = 0.45;
        targets.headYawRad = 0;
        targets.headPitchRad = (expr === 'desapontado' ? 2.8 : 1.2) * DEG_TO_RAD;
        targets.headRollRad = 0;
        targets.spineLeanRad = 2.2 * DEG_TO_RAD;
        break;

      case 'GUIDING':
        targets.browUp = 0.24;
        targets.browInnerUp = 0.2;
        targets.mouthSmile = 0.28;
        targets.cheekRaise = 0.18;
        targets.faceRelax = 0.62;
        targets.headRollRad = -1.6 * DEG_TO_RAD;
        targets.spineLeanRad = 1.5 * DEG_TO_RAD;
        break;

      case 'CONCLUDING':
        targets.eyeSquint = 0.22;
        targets.mouthSmile =
          expr === 'firme' || expr === 'desapontado' || expr === 'preocupado'
            ? 0.12
            : 0.44;
        targets.cheekRaise = 0.24;
        targets.faceRelax = 0.8;
        targets.headPitchRad = 2.2 * DEG_TO_RAD;
        break;

      case 'IDLE':
      default:
        break;
    }

    // Nuances finas pela expressão contextual do COMET
    if (expr === 'feliz' || expr === 'comemoracao') {
      targets.mouthSmile = Math.max(targets.mouthSmile, expr === 'comemoracao' ? 0.68 : 0.56);
      targets.cheekRaise = Math.max(targets.cheekRaise, 0.38);
      targets.eyeSquint = Math.max(targets.eyeSquint, 0.3);
      targets.browUp = Math.max(targets.browUp, 0.24);
      targets.mouthFrown = 0;
      targets.faceTension = 0;
    } else if (expr === 'reflexao' && interaction !== 'ouvindo') {
      targets.headYawRad = Math.max(targets.headYawRad, 5.8 * DEG_TO_RAD);
      targets.defaultEyeYaw = Math.max(targets.defaultEyeYaw, 0.35);
      targets.defaultEyePitch = Math.max(targets.defaultEyePitch, 0.22);
    }

    // Micro-reações contextuais breves (sem sobrescrever estados firmes/preocupados)
    const blockSmile =
      dhState === 'FIRM' || expr === 'preocupado' || expr === 'desapontado';

    switch (microReaction) {
      case 'curiosidade':
        targets.browUp = Math.max(targets.browUp, 0.42);
        targets.browInnerUp = Math.max(targets.browInnerUp, 0.34);
        targets.eyeWide = Math.max(targets.eyeWide, 0.22);
        targets.headRollRad -= 2.2 * DEG_TO_RAD;
        break;
      case 'surpresa':
        if (!blockSmile) {
          targets.browUp = Math.max(targets.browUp, 0.52);
          targets.browInnerUp = Math.max(targets.browInnerUp, 0.45);
          targets.eyeWide = Math.max(targets.eyeWide, 0.38);
          targets.headPitchRad -= 2.0 * DEG_TO_RAD;
        }
        break;
      case 'compreensao':
        targets.headPitchRad += 2.6 * DEG_TO_RAD;
        targets.browInnerUp = Math.max(targets.browInnerUp, 0.22);
        if (!blockSmile) {
          targets.mouthSmile = Math.max(targets.mouthSmile, 0.34);
        }
        break;
      case 'concentracao':
        targets.eyeSquint = Math.max(targets.eyeSquint, 0.28);
        targets.browDown = Math.max(targets.browDown, 0.28);
        break;
      case 'satisfacao':
        if (!blockSmile) {
          targets.mouthSmile = Math.max(targets.mouthSmile, 0.52);
          targets.cheekRaise = Math.max(targets.cheekRaise, 0.32);
        }
        break;
      case 'seguranca':
        targets.headYawRad = 0;
        targets.headRollRad = 0;
        targets.browDown = Math.max(targets.browDown, 0.18);
        break;
      default:
        break;
    }

    return targets;
  }
}
