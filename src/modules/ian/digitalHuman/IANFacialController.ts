import { StateExpressionTargets } from './IANStateManager';
import {
  IANShapeKeyName,
  LoadedDigitalHumanRig,
  REQUIRED_SHAPE_KEYS,
  ShapeKeyWeights,
  createZeroShapeKeyWeights,
} from './types';

/**
 * Mapeamento de fallback caso o GLB exportado pelo Blender use nomenclatura ARKit padrão
 * além dos nomes canônicos de REQUIRED_SHAPE_KEYS.
 */
const SHAPE_KEY_ALIASES: Record<IANShapeKeyName, string[]> = {
  BlinkLeft: ['BlinkLeft', 'eyeBlinkLeft', 'eyeBlink_L', 'blink_L'],
  BlinkRight: ['BlinkRight', 'eyeBlinkRight', 'eyeBlink_R', 'blink_R'],
  EyeLookLeft: ['EyeLookLeft', 'eyeLookOutLeft', 'eyeLookInRight'],
  EyeLookRight: ['EyeLookRight', 'eyeLookOutRight', 'eyeLookInLeft'],
  EyeLookUp: ['EyeLookUp', 'eyeLookUpLeft', 'eyeLookUpRight'],
  EyeLookDown: ['EyeLookDown', 'eyeLookDownLeft', 'eyeLookDownRight'],
  EyeSquint: ['EyeSquint', 'eyeSquintLeft', 'eyeSquintRight'],
  EyeWide: ['EyeWide', 'eyeWideLeft', 'eyeWideRight'],
  BrowUpLeft: ['BrowUpLeft', 'browOuterUpLeft'],
  BrowUpRight: ['BrowUpRight', 'browOuterUpRight'],
  BrowDownLeft: ['BrowDownLeft', 'browDownLeft'],
  BrowDownRight: ['BrowDownRight', 'browDownRight'],
  BrowInnerUp: ['BrowInnerUp', 'browInnerUp'],
  MouthOpen: ['MouthOpen', 'mouthOpen'],
  MouthClose: ['MouthClose', 'mouthClose'],
  MouthSmileLeft: ['MouthSmileLeft', 'mouthSmileLeft'],
  MouthSmileRight: ['MouthSmileRight', 'mouthSmileRight'],
  MouthFrownLeft: ['MouthFrownLeft', 'mouthFrownLeft'],
  MouthFrownRight: ['MouthFrownRight', 'mouthFrownRight'],
  MouthPucker: ['MouthPucker', 'mouthPucker'],
  MouthStretch: ['MouthStretch', 'mouthStretchLeft', 'mouthStretchRight'],
  MouthPress: ['MouthPress', 'mouthPressLeft', 'mouthPressRight'],
  JawOpen: ['JawOpen', 'jawOpen'],
  JawForward: ['JawForward', 'jawForward'],
  JawLeft: ['JawLeft', 'jawLeft'],
  JawRight: ['JawRight', 'jawRight'],
  CheekRaise: ['CheekRaise', 'cheekSquintLeft', 'cheekSquintRight'],
  NoseSneer: ['NoseSneer', 'noseSneerLeft', 'noseSneerRight'],
  FaceRelax: ['FaceRelax'],
  FaceTension: ['FaceTension'],
};

export interface LipSyncTargets {
  jawOpen: number;
  jawForward: number;
  mouthOpen: number;
  mouthClose: number;
  mouthPucker: number;
  mouthStretch: number;
  mouthPress: number;
}

export interface GazeTargets {
  eyeLookLeft: number;
  eyeLookRight: number;
  eyeLookUp: number;
  eyeLookDown: number;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Controlador facial em tempo real para os 30 Shape Keys exigidos do IAN Digital Human.
 * Gerencia piscadas orgânicas assimétricas, microexpressões, interpolação exponencial suave
 * e regras corretivas entre boca, mandíbula e bochechas.
 */
export class IANFacialController {
  private current: ShapeKeyWeights = createZeroShapeKeyWeights();
  private target: ShapeKeyWeights = createZeroShapeKeyWeights();

  // Máquina de piscadas naturais
  private nextBlinkAtMs = 2400;
  private blinkElapsedMs = -1;
  private blinkDurationMs = 155;
  private blinkPeakAsymmetry = 0.96;
  private queuedDoubleBlink = false;
  private lastStateTag = '';

  // Índice pré-resolvido por malha para zero alocação no loop
  private resolvedBindings: Array<{
    mesh: LoadedDigitalHumanRig['morphMeshes'][number];
    map: Array<{ key: IANShapeKeyName; indices: number[] }>;
  }> = [];

  public bindRig(rig: LoadedDigitalHumanRig | null): void {
    this.resolvedBindings = [];
    if (!rig) return;

    for (const mesh of rig.morphMeshes) {
      const dict = mesh.morphTargetDictionary;
      if (!dict) continue;
      const map: Array<{ key: IANShapeKeyName; indices: number[] }> = [];

      for (const key of REQUIRED_SHAPE_KEYS) {
        const aliases = SHAPE_KEY_ALIASES[key];
        const indices: number[] = [];
        for (const alias of aliases) {
          if (typeof dict[alias] === 'number') {
            indices.push(dict[alias]);
          }
        }
        if (indices.length > 0) {
          map.push({ key, indices });
        }
      }

      if (map.length > 0) {
        this.resolvedBindings.push({ mesh, map });
      }
    }
  }

  public triggerBlink(nowMs: number, allowDouble = false): void {
    if (this.blinkElapsedMs >= 0) return;
    this.blinkElapsedMs = 0;
    this.blinkDurationMs = 135 + Math.random() * 45;
    this.blinkPeakAsymmetry = 0.94 + Math.random() * 0.06;
    this.queuedDoubleBlink = allowDouble && Math.random() < 0.16;
    this.nextBlinkAtMs = nowMs + 2700 + Math.random() * 2900;
  }

  public update(
    dt: number,
    nowMs: number,
    expr: StateExpressionTargets,
    gaze: GazeTargets,
    lipSync: LipSyncTargets,
    reducedMotion: boolean
  ): void {
    // Dispara piscada sutil em mudanças bruscas de estado
    if (this.lastStateTag && this.lastStateTag !== expr.state) {
      if (Math.random() < 0.55) {
        this.triggerBlink(nowMs, false);
      }
    }
    this.lastStateTag = expr.state;

    // Piscada orgânica em intervalos variáveis
    let blinkL = 0;
    let blinkR = 0;
    if (!reducedMotion) {
      if (this.blinkElapsedMs < 0 && nowMs >= this.nextBlinkAtMs) {
        this.triggerBlink(nowMs, true);
      }

      if (this.blinkElapsedMs >= 0) {
        this.blinkElapsedMs += dt * 1000;
        const progress = this.blinkElapsedMs / this.blinkDurationMs;
        if (progress >= 1) {
          this.blinkElapsedMs = -1;
          if (this.queuedDoubleBlink) {
            this.queuedDoubleBlink = false;
            this.nextBlinkAtMs = nowMs + 110;
          }
        } else {
          // Fechamento rápido (35%), abertura suave (65%)
          const wave =
            progress < 0.35
              ? Math.sin((progress / 0.35) * (Math.PI / 2))
              : Math.cos(((progress - 0.35) / 0.65) * (Math.PI / 2));
          blinkL = clamp01(wave);
          blinkR = clamp01(wave * this.blinkPeakAsymmetry);
        }
      }
    }

    const t = this.target;
    const breathingMicro = reducedMotion ? 0 : Math.sin(nowMs * 0.0014) * 0.025;

    // Olhos
    t.BlinkLeft = blinkL;
    t.BlinkRight = blinkR;
    t.EyeLookLeft = clamp01(gaze.eyeLookLeft);
    t.EyeLookRight = clamp01(gaze.eyeLookRight);
    t.EyeLookUp = clamp01(gaze.eyeLookUp);
    t.EyeLookDown = clamp01(gaze.eyeLookDown);
    t.EyeSquint = clamp01(expr.eyeSquint + expr.mouthSmile * 0.14);
    t.EyeWide = clamp01(expr.eyeWide * (1 - blinkL));

    // Sobrancelhas (assimetria orgânica mínima em reflexão/escuta)
    const browAsym = expr.state === 'THINKING' ? 0.08 : expr.state === 'LISTENING' ? 0.04 : 0;
    t.BrowUpLeft = clamp01(expr.browUp + breathingMicro);
    t.BrowUpRight = clamp01(expr.browUp + browAsym + breathingMicro);
    t.BrowDownLeft = clamp01(expr.browDown);
    t.BrowDownRight = clamp01(expr.browDown);
    t.BrowInnerUp = clamp01(expr.browInnerUp);

    // Mandíbula & boca com corretivos anatômicos
    const jawOpen = clamp01(lipSync.jawOpen);
    const mouthOpen = clamp01(lipSync.mouthOpen);
    // Quando a mandíbula abre, reduz sorriso amplo excessivo e suprime MouthClose
    const speechDamp = 1 - jawOpen * 0.42;
    const smileAmt = clamp01(expr.mouthSmile * speechDamp);
    const frownAmt = clamp01(expr.mouthFrown * (1 - smileAmt));

    t.JawOpen = jawOpen;
    t.JawForward = clamp01(lipSync.jawForward);
    t.JawLeft = 0;
    t.JawRight = 0;

    t.MouthOpen = mouthOpen;
    t.MouthClose = clamp01(lipSync.mouthClose * (1 - Math.min(1, jawOpen * 4)));
    t.MouthSmileLeft = smileAmt;
    t.MouthSmileRight = clamp01(smileAmt * 0.98);
    t.MouthFrownLeft = frownAmt;
    t.MouthFrownRight = frownAmt;
    t.MouthPucker = clamp01(lipSync.mouthPucker);
    t.MouthStretch = clamp01(lipSync.mouthStretch);
    t.MouthPress = clamp01(Math.max(expr.mouthPress, lipSync.mouthPress) * (1 - jawOpen));

    // Rosto e corretivos
    t.CheekRaise = clamp01(expr.cheekRaise + smileAmt * 0.25);
    t.NoseSneer = expr.state === 'FIRM' ? 0.06 : 0;
    t.FaceRelax = clamp01(expr.faceRelax * (1 - expr.faceTension * 0.7));
    t.FaceTension = clamp01(expr.faceTension);

    // Suavização exponencial independente de FPS
    const fastAlpha = 1 - Math.exp(-26 * dt); // piscada e visemas
    const exprAlpha = 1 - Math.exp(-8.5 * dt); // expressões emocionais

    for (const key of REQUIRED_SHAPE_KEYS) {
      const useFast =
        key === 'BlinkLeft' ||
        key === 'BlinkRight' ||
        key === 'JawOpen' ||
        key === 'MouthOpen' ||
        key === 'MouthClose' ||
        key === 'MouthPucker' ||
        key === 'MouthStretch' ||
        key === 'MouthPress' ||
        key.startsWith('EyeLook');
      const alpha = useFast ? fastAlpha : exprAlpha;
      this.current[key] += (t[key] - this.current[key]) * alpha;
    }

    // Aplica diretamente nas malhas GLB sem alocar memória
    for (let i = 0; i < this.resolvedBindings.length; i++) {
      const binding = this.resolvedBindings[i];
      const influences = binding.mesh.morphTargetInfluences;
      for (let j = 0; j < binding.map.length; j++) {
        const entry = binding.map[j];
        const value = this.current[entry.key];
        for (let k = 0; k < entry.indices.length; k++) {
          influences[entry.indices[k]] = value;
        }
      }
    }
  }

  public getCurrentWeights(): Readonly<ShapeKeyWeights> {
    return this.current;
  }
}
