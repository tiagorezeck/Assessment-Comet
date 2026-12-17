import * as THREE from 'three';
import { IanUiGazeEvent } from '../avatar/ianInterfaceObserver';
import { IanVisualState } from '../avatar/riveContract';
import { IANBodyController } from './IANBodyController';
import { IANFacialController } from './IANFacialController';
import { IANGazeController } from './IANGazeController';
import { IANLipSyncController } from './IANLipSyncController';
import { IANStateManager } from './IANStateManager';
import { LoadedDigitalHumanRig } from './types';

/**
 * Orquestrador mestre de animação em tempo real do IAN Digital Human.
 * Combina StateManager, GazeController, BodyController, LipSyncController,
 * FacialController e AnimationMixer (caso o GLB traga clipes embutidos).
 */
export class IANAnimationController {
  public readonly stateManager = new IANStateManager();
  public readonly facialController = new IANFacialController();
  public readonly gazeController = new IANGazeController();
  public readonly bodyController = new IANBodyController();
  public readonly lipSyncController = new IANLipSyncController();

  private mixer: THREE.AnimationMixer | null = null;
  private idleClipAction: THREE.AnimationAction | null = null;
  private lastUiEventAt = 0;

  public bindRig(rig: LoadedDigitalHumanRig | null): void {
    this.disposeMixer();
    this.facialController.bindRig(rig);
    this.gazeController.bindRig(rig);
    this.bodyController.bindRig(rig);
    this.lipSyncController.bindRig(rig);

    if (rig && rig.clips.length > 0) {
      this.mixer = new THREE.AnimationMixer(rig.sceneRoot);
      const idleClip =
        THREE.AnimationClip.findByName(rig.clips, 'Idle') ||
        THREE.AnimationClip.findByName(rig.clips, 'idle') ||
        rig.clips[0];
      if (idleClip) {
        this.idleClipAction = this.mixer.clipAction(idleClip);
        this.idleClipAction.setEffectiveWeight(0.35);
        this.idleClipAction.play();
      }
    }
  }

  public update(
    dt: number,
    nowMs: number,
    visualState: IanVisualState,
    uiEvent: IanUiGazeEvent | null,
    stageElement: HTMLElement | null,
    reducedMotion: boolean
  ): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));

    if (this.mixer && !reducedMotion) {
      this.mixer.update(safeDt);
    }

    const activeUiEvent =
      uiEvent && uiEvent.kind !== 'pointer_peek' && uiEvent.expiresAt > nowMs
        ? uiEvent
        : null;

    if (activeUiEvent && activeUiEvent.expiresAt !== this.lastUiEventAt) {
      this.lastUiEventAt = activeUiEvent.expiresAt;
      if (
        activeUiEvent.kind === 'option_select' ||
        activeUiEvent.kind === 'button_click'
      ) {
        this.bodyController.triggerAcknowledgeNod(0.65);
      }
    }

    const microReaction = activeUiEvent ? activeUiEvent.reaction : 'none';
    const exprTargets = this.stateManager.computeTargets(visualState, microReaction);

    const { gaze, headInfluence } = this.gazeController.update(
      safeDt,
      nowMs,
      exprTargets,
      activeUiEvent,
      stageElement,
      reducedMotion
    );

    const { isSpeakingVoice, lipSync } = this.lipSyncController.update(
      safeDt,
      nowMs,
      reducedMotion
    );

    this.bodyController.update(
      safeDt,
      nowMs,
      exprTargets,
      headInfluence,
      isSpeakingVoice,
      reducedMotion
    );

    this.facialController.update(
      safeDt,
      nowMs,
      exprTargets,
      gaze,
      lipSync,
      reducedMotion
    );
  }

  private disposeMixer(): void {
    if (this.idleClipAction) {
      this.idleClipAction.stop();
      this.idleClipAction = null;
    }
    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer = null;
    }
  }

  public dispose(): void {
    this.disposeMixer();
  }
}
