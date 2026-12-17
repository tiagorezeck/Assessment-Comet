import * as THREE from 'three';
import { ianVoiceEngine, IanPtBrVisemeCue } from '../avatar/ianVoiceEngine';
import { LipSyncTargets } from './IANFacialController';
import { LoadedDigitalHumanRig } from './types';

interface VisemeShapePreset {
  jawMul: number;
  jawForward: number;
  mouthOpenMul: number;
  pucker: number;
  stretch: number;
  press: number;
}

const PT_BR_VISEME_PRESETS: Record<IanPtBrVisemeCue, VisemeShapePreset> = {
  sil: { jawMul: 0, jawForward: 0, mouthOpenMul: 0, pucker: 0, stretch: 0, press: 0 },
  PP: { jawMul: 0.06, jawForward: 0, mouthOpenMul: 0, pucker: 0, stretch: 0, press: 0.68 },
  FF: { jawMul: 0.22, jawForward: 0.12, mouthOpenMul: 0.18, pucker: 0.12, stretch: 0.22, press: 0.25 },
  DD: { jawMul: 0.42, jawForward: 0.06, mouthOpenMul: 0.45, pucker: 0.05, stretch: 0.25, press: 0 },
  kk: { jawMul: 0.52, jawForward: 0, mouthOpenMul: 0.5, pucker: 0.06, stretch: 0.15, press: 0 },
  SS: { jawMul: 0.26, jawForward: 0.08, mouthOpenMul: 0.3, pucker: 0.1, stretch: 0.42, press: 0.08 },
  aa: { jawMul: 0.95, jawForward: 0, mouthOpenMul: 1.0, pucker: 0, stretch: 0.12, press: 0 },
  E: { jawMul: 0.58, jawForward: 0, mouthOpenMul: 0.65, pucker: 0, stretch: 0.48, press: 0 },
  ih: { jawMul: 0.38, jawForward: 0, mouthOpenMul: 0.45, pucker: 0, stretch: 0.65, press: 0 },
  oh: { jawMul: 0.72, jawForward: 0.05, mouthOpenMul: 0.75, pucker: 0.56, stretch: 0, press: 0 },
  ou: { jawMul: 0.35, jawForward: 0.14, mouthOpenMul: 0.38, pucker: 0.85, stretch: 0, press: 0 },
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Controlador de sincronização labial em português brasileiro para o IAN Digital Human.
 * Consome exclusivamente o áudio real do ianVoiceEngine e mapeia formantes/visemas pt-BR
 * para JawOpen, MouthOpen, MouthClose, MouthPucker, MouthStretch, MouthPress e osso Jaw.
 * Em silêncio ou resposta apenas textual, mantém os lábios fechados sem fala falsa.
 */
export class IANLipSyncController {
  private jawBone: THREE.Bone | null = null;
  private jawRest = new THREE.Euler();

  private readonly current: LipSyncTargets = {
    jawOpen: 0,
    jawForward: 0,
    mouthOpen: 0,
    mouthClose: 1,
    mouthPucker: 0,
    mouthStretch: 0,
    mouthPress: 0,
  };

  public bindRig(rig: LoadedDigitalHumanRig | null): void {
    this.jawBone = rig?.bones.jaw ?? null;
    if (this.jawBone) {
      this.jawRest.copy(this.jawBone.rotation);
    }
  }

  public update(
    dt: number,
    nowMs: number,
    reducedMotion: boolean
  ): { isSpeakingVoice: boolean; lipSync: LipSyncTargets } {
    const frame = ianVoiceEngine.sampleVisemes(nowMs);

    let tJawOpen = 0;
    let tJawForward = 0;
    let tMouthOpen = 0;
    let tMouthClose = 1;
    let tPucker = 0;
    let tStretch = 0;
    let tPress = 0;

    if (frame.isSpeakingVoice && !reducedMotion) {
      const preset = PT_BR_VISEME_PRESETS[frame.visemeCode] || PT_BR_VISEME_PRESETS.DD;
      const energy = clamp01(frame.jawOpen);
      const mouthEnergy = clamp01(frame.mouthOpen);

      tJawOpen = clamp01(energy * preset.jawMul * 0.78);
      tJawForward = clamp01(preset.jawForward * (0.4 + energy * 0.6));
      tMouthOpen = clamp01(mouthEnergy * preset.mouthOpenMul * 0.85);
      tPucker = clamp01(Math.max(frame.mouthPucker, preset.pucker * (0.35 + energy * 0.65)));
      tStretch = clamp01(Math.max(frame.mouthWide, preset.stretch * (0.35 + energy * 0.65)));
      tPress = clamp01(preset.press * (1 - energy * 0.5));
      tMouthClose = tJawOpen < 0.04 && frame.visemeCode === 'sil' ? 1 : 0;
    }

    const alpha = 1 - Math.exp(-24 * dt);
    this.current.jawOpen += (tJawOpen - this.current.jawOpen) * alpha;
    this.current.jawForward += (tJawForward - this.current.jawForward) * alpha;
    this.current.mouthOpen += (tMouthOpen - this.current.mouthOpen) * alpha;
    this.current.mouthClose += (tMouthClose - this.current.mouthClose) * alpha;
    this.current.mouthPucker += (tPucker - this.current.mouthPucker) * alpha;
    this.current.mouthStretch += (tStretch - this.current.mouthStretch) * alpha;
    this.current.mouthPress += (tPress - this.current.mouthPress) * alpha;

    // Se o modelo possuir osso Jaw separado além de Shape Keys, aplica rotação sutil
    if (this.jawBone) {
      const jawRad = this.current.jawOpen * 0.16;
      this.jawBone.rotation.set(
        this.jawRest.x + jawRad,
        this.jawRest.y,
        this.jawRest.z
      );
    }

    return {
      isSpeakingVoice: frame.isSpeakingVoice,
      lipSync: this.current,
    };
  }
}
