import * as THREE from 'three';
import { GazeHeadInfluence } from './IANGazeController';
import { StateExpressionTargets } from './IANStateManager';
import { LoadedDigitalHumanRig } from './types';

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Controlador corporal e cervical do IAN Digital Human (Armature: Spine2, Neck, Head).
 * Controla respiração torácica natural, inclinação atenta na escuta,
 * assentimento sutil e postura firme ou empática dentro de limites anatômicos reais.
 */
export class IANBodyController {
  private headBone: THREE.Bone | null = null;
  private neckBone: THREE.Bone | null = null;
  private spineBone: THREE.Bone | null = null;

  private headRest = new THREE.Euler();
  private neckRest = new THREE.Euler();
  private spineRest = new THREE.Euler();

  private curYaw = 0;
  private curPitch = 0;
  private curRoll = 0;
  private curSpineLean = 0;
  private nodImpulse = 0;

  public bindRig(rig: LoadedDigitalHumanRig | null): void {
    this.headBone = rig?.bones.head ?? null;
    this.neckBone = rig?.bones.neck ?? null;
    this.spineBone = rig?.bones.spine ?? null;

    if (this.headBone) this.headRest.copy(this.headBone.rotation);
    if (this.neckBone) this.neckRest.copy(this.neckBone.rotation);
    if (this.spineBone) this.spineRest.copy(this.spineBone.rotation);
  }

  public triggerAcknowledgeNod(strength = 1): void {
    this.nodImpulse = clamp(strength, 0.3, 1.2);
  }

  public update(
    dt: number,
    nowMs: number,
    expr: StateExpressionTargets,
    gazeHead: GazeHeadInfluence,
    isSpeakingVoice: boolean,
    reducedMotion: boolean
  ): void {
    const tSec = nowMs * 0.001;

    // Decaimento suave do gesto de assentimento
    this.nodImpulse *= Math.exp(-4.2 * dt);

    // Respiração natural lenta (~0.24 Hz) e balanço orgânico mínimo
    const breath = reducedMotion ? 0 : Math.sin(tSec * 1.5);
    const swayYaw = reducedMotion ? 0 : Math.sin(tSec * 0.42) * 0.014;
    const swayRoll = reducedMotion ? 0 : Math.cos(tSec * 0.35) * 0.01;
    const speechEmphasis =
      isSpeakingVoice && !reducedMotion ? Math.sin(tSec * 3.1) * 0.016 : 0;
    const nodOffset =
      this.nodImpulse > 0.02 && !reducedMotion
        ? Math.sin(tSec * 8.5) * 0.045 * this.nodImpulse
        : 0;

    const targetYaw = clamp(expr.headYawRad + gazeHead.headYawRad + swayYaw, -0.22, 0.22);
    const targetPitch = clamp(
      expr.headPitchRad + gazeHead.headPitchRad + speechEmphasis + nodOffset + breath * 0.006,
      -0.16,
      0.16
    );
    const targetRoll = clamp(expr.headRollRad + swayRoll, -0.12, 0.12);
    const targetSpine = clamp(expr.spineLeanRad + breath * 0.01, -0.06, 0.08);

    const alpha = 1 - Math.exp(-5.5 * dt);
    this.curYaw += (targetYaw - this.curYaw) * alpha;
    this.curPitch += (targetPitch - this.curPitch) * alpha;
    this.curRoll += (targetRoll - this.curRoll) * alpha;
    this.curSpineLean += (targetSpine - this.curSpineLean) * alpha;

    // Distribui rotação entre Spine (tronco), Neck (40%) e Head (60%) para fluidez humana
    if (this.spineBone) {
      this.spineBone.rotation.set(
        this.spineRest.x + this.curSpineLean,
        this.spineRest.y + this.curYaw * 0.12,
        this.spineRest.z + this.curRoll * 0.15
      );
    }

    if (this.neckBone) {
      this.neckBone.rotation.set(
        this.neckRest.x + this.curPitch * 0.38,
        this.neckRest.y + this.curYaw * 0.4,
        this.neckRest.z + this.curRoll * 0.4
      );
    }

    if (this.headBone) {
      this.headBone.rotation.set(
        this.headRest.x + this.curPitch * 0.62,
        this.headRest.y + this.curYaw * 0.6,
        this.headRest.z + this.curRoll * 0.6
      );
    }
  }
}
