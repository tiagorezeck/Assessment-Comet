import * as THREE from 'three';
import { IanUiGazeEvent } from '../avatar/ianInterfaceObserver';
import { GazeTargets } from './IANFacialController';
import { StateExpressionTargets } from './IANStateManager';
import { LoadedDigitalHumanRig } from './types';

export interface GazeHeadInfluence {
  headYawRad: number;
  headPitchRad: number;
  eyeYaw: number;
  eyePitch: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Controlador ocular e de atenção visual do IAN Digital Human.
 * Reage exclusivamente a eventos reais de interface (cliques em botões, abertura de menus,
 * seleção de opções, exibição de relatórios/informações) e retorna ao olhar voltado ao usuário.
 * Nunca persegue continuamente o ponteiro do mouse.
 */
export class IANGazeController {
  private leftEyeBone: THREE.Bone | null = null;
  private rightEyeBone: THREE.Bone | null = null;
  private leftRestRot = new THREE.Euler();
  private rightRestRot = new THREE.Euler();

  private currentYaw = 0;
  private currentPitch = 0;
  private nextSaccadeAtMs = 1900;
  private microYaw = 0;
  private microPitch = 0;

  private readonly outputGaze: GazeTargets = {
    eyeLookLeft: 0,
    eyeLookRight: 0,
    eyeLookUp: 0,
    eyeLookDown: 0,
  };

  private readonly outputHeadInfluence: GazeHeadInfluence = {
    headYawRad: 0,
    headPitchRad: 0,
    eyeYaw: 0,
    eyePitch: 0,
  };

  public bindRig(rig: LoadedDigitalHumanRig | null): void {
    this.leftEyeBone = rig?.bones.leftEye ?? null;
    this.rightEyeBone = rig?.bones.rightEye ?? null;
    if (this.leftEyeBone) this.leftRestRot.copy(this.leftEyeBone.rotation);
    if (this.rightEyeBone) this.rightRestRot.copy(this.rightEyeBone.rotation);
  }

  public update(
    dt: number,
    nowMs: number,
    expr: StateExpressionTargets,
    uiEvent: IanUiGazeEvent | null,
    stageElement: HTMLElement | null,
    reducedMotion: boolean
  ): { gaze: GazeTargets; headInfluence: GazeHeadInfluence } {
    let targetYaw = expr.defaultEyeYaw;
    let targetPitch = expr.defaultEyePitch;
    let hasDiscreteUiFocus = false;

    // Evento discreto de interface (ignora pointer_peek para não perseguir cursor)
    if (
      uiEvent &&
      uiEvent.kind !== 'pointer_peek' &&
      uiEvent.expiresAt > nowMs &&
      stageElement
    ) {
      const rect = stageElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const vw = typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280;
        const vh = typeof window !== 'undefined' ? window.innerHeight || 720 : 720;

        const normX = clamp((uiEvent.clientX - cx) / Math.max(240, vw * 0.42), -1, 1);
        const normY = clamp((cy - uiEvent.clientY) / Math.max(180, vh * 0.42), -1, 1);

        // Olhar breve e contido para a região do evento
        targetYaw = clamp(normX * 0.62, -0.65, 0.65);
        targetPitch = clamp(normY * 0.45, -0.45, 0.45);
        hasDiscreteUiFocus = true;
      }
    }

    // Micro-sacadas humanas sutis durante escuta, pensamento ou fala (evita olhar vidrado)
    if (!hasDiscreteUiFocus && !reducedMotion && nowMs >= this.nextSaccadeAtMs) {
      const amp =
        expr.state === 'IDLE'
          ? 0.045
          : expr.state === 'SPEAKING' || expr.state === 'GUIDING'
          ? 0.065
          : 0.03;
      this.microYaw = (Math.random() - 0.5) * 2 * amp;
      this.microPitch = (Math.random() - 0.5) * 1.4 * amp;
      this.nextSaccadeAtMs = nowMs + 1600 + Math.random() * 2600;
    } else if (hasDiscreteUiFocus || reducedMotion) {
      this.microYaw = 0;
      this.microPitch = 0;
    }

    const desiredYaw = clamp(targetYaw + this.microYaw, -0.8, 0.8);
    const desiredPitch = clamp(targetPitch + this.microPitch, -0.55, 0.55);

    // Olhos movem mais rápido que a cabeça (dinâmica ocular realista)
    const eyeAlpha = 1 - Math.exp(-(hasDiscreteUiFocus ? 14 : 9) * dt);
    this.currentYaw += (desiredYaw - this.currentYaw) * eyeAlpha;
    this.currentPitch += (desiredPitch - this.currentPitch) * eyeAlpha;

    // Atualiza morph targets EyeLook*
    this.outputGaze.eyeLookRight = this.currentYaw > 0 ? this.currentYaw : 0;
    this.outputGaze.eyeLookLeft = this.currentYaw < 0 ? -this.currentYaw : 0;
    this.outputGaze.eyeLookUp = this.currentPitch > 0 ? this.currentPitch : 0;
    this.outputGaze.eyeLookDown = this.currentPitch < 0 ? -this.currentPitch : 0;

    // Rotaciona ossos dos globos oculares (limites anatômicos seguros: ±0.22 rad)
    const boneYawRad = clamp(this.currentYaw * 0.22, -0.22, 0.22);
    const bonePitchRad = clamp(-this.currentPitch * 0.16, -0.16, 0.16);

    if (this.leftEyeBone) {
      this.leftEyeBone.rotation.set(
        this.leftRestRot.x + bonePitchRad,
        this.leftRestRot.y + boneYawRad,
        this.leftRestRot.z
      );
    }
    if (this.rightEyeBone) {
      this.rightEyeBone.rotation.set(
        this.rightRestRot.x + bonePitchRad,
        this.rightRestRot.y + boneYawRad,
        this.rightRestRot.z
      );
    }

    // Cabeça acompanha apenas discretamente grandes desvios de olhar
    this.outputHeadInfluence.eyeYaw = this.currentYaw;
    this.outputHeadInfluence.eyePitch = this.currentPitch;
    this.outputHeadInfluence.headYawRad = hasDiscreteUiFocus
      ? clamp(this.currentYaw * 0.085, -0.09, 0.09)
      : 0;
    this.outputHeadInfluence.headPitchRad = hasDiscreteUiFocus
      ? clamp(-this.currentPitch * 0.055, -0.06, 0.06)
      : 0;

    return {
      gaze: this.outputGaze,
      headInfluence: this.outputHeadInfluence,
    };
  }
}
