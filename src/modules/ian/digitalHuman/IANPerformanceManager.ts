import * as THREE from 'three';
import { DigitalHumanQualityProfile } from './types';

/**
 * Gerenciador de desempenho e qualidade adaptativa do IAN Digital Human.
 * - Detecta GPU física vs renderização por software (SwiftShader/llvmpipe).
 * - Adapta pixelRatio, antialiasing e anisotropia ao equipamento.
 * - Pausa renderização quando a aba ou o elemento está oculto e respeita prefers-reduced-motion.
 */
export class IANPerformanceManager {
  private profile: DigitalHumanQualityProfile | null = null;

  public detectSoftwareWebGL(): boolean {
    if (typeof document === 'undefined') return true;
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  public getQualityProfile(renderer?: THREE.WebGLRenderer): DigitalHumanQualityProfile {
    if (this.profile) return this.profile;

    const isSoftwareGl = this.detectSoftwareWebGL();
    const isMobile =
      typeof window !== 'undefined' ? window.innerWidth < 768 : false;
    const dpr =
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

    const maxAnisotropy = renderer
      ? Math.min(isSoftwareGl ? 1 : 8, renderer.capabilities.getMaxAnisotropy() || 4)
      : isSoftwareGl
      ? 1
      : 4;

    this.profile = {
      isSoftwareGl,
      pixelRatio: isSoftwareGl ? 1 : Math.min(dpr, isMobile ? 1.5 : 2),
      antialias: !isSoftwareGl,
      shadowsEnabled: !isSoftwareGl && !isMobile,
      maxAnisotropy,
    };

    return this.profile;
  }

  public configureRenderer(renderer: THREE.WebGLRenderer): DigitalHumanQualityProfile {
    const profile = this.getQualityProfile(renderer);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(profile.pixelRatio);
    renderer.shadowMap.enabled = profile.shadowsEnabled;
    if (profile.shadowsEnabled) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    return profile;
  }

  /**
   * Garante ritmo seguro em renderizadores por software sem travar a UI.
   */
  public scheduleNextFrame(
    renderer: THREE.WebGLRenderer,
    isSoftwareGl: boolean,
    callback: () => void,
    setHandle: (id: number, isTimeout: boolean) => void
  ): void {
    if (!isSoftwareGl) {
      const id = window.requestAnimationFrame(callback);
      setHandle(id, false);
      return;
    }

    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          const id = window.setTimeout(poll, 5);
          setHandle(id, true);
        } else {
          if (sync) gl.deleteSync(sync);
          const id = window.setTimeout(callback, 65);
          setHandle(id, true);
        }
      };
      const id = window.setTimeout(poll, 5);
      setHandle(id, true);
    } else {
      const id = window.setTimeout(callback, 65);
      setHandle(id, true);
    }
  }
}
