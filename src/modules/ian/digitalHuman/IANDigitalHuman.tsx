import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { IanUiGazeEvent } from '../avatar/ianInterfaceObserver';
import { OFFICIAL_IAN_PORTRAIT_SRC } from '../avatar/ianPortraitAssets';
import { IanVisualState } from '../avatar/riveContract';
import { IANAnimationController } from './IANAnimationController';
import { ianInteractionController } from './IANInteractionController';
import {
  DEFAULT_DIGITAL_HUMAN_GLB_URL,
  DigitalHumanModelMissingError,
  IANModelLoader,
} from './IANModelLoader';
import { IANPerformanceManager } from './IANPerformanceManager';
import { DigitalHumanLoadStatus, LoadedDigitalHumanRig } from './types';

export interface IANDigitalHumanProps {
  visualState: IanVisualState;
  size?: number;
  modelUrl?: string;
  preferWebGL?: boolean;
  enableLivingMotion?: boolean;
  className?: string;
  onStatusChange?: (status: DigitalHumanLoadStatus) => void;
}

/**
 * Componente principal do IAN Digital Human (Three.js + WebGL + GLB + Shape Keys + Armature).
 *
 * Política estrita de fidelidade:
 * - Quando o modelo 3D hiper-realista oficial (`/models/ian_digital_human.glb`) está presente,
 *   renderiza o busto 3D iluminado em estúdio com animação facial completa em 60fps e lip-sync pt-BR.
 * - Enquanto o arquivo .glb externo não for inserido no projeto, exibe exclusivamente a
 *   fotografia oficial estática sem deformações simuladas e sem substitutos cartoonizados.
 */
export const IANDigitalHuman: React.FC<IANDigitalHumanProps> = ({
  visualState,
  size = 112,
  modelUrl = DEFAULT_DIGITAL_HUMAN_GLB_URL,
  preferWebGL = true,
  enableLivingMotion = true,
  className = '',
  onStatusChange,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);

  const shouldTry3D = preferWebGL && size >= 40;
  const [status, setStatus] = useState<DigitalHumanLoadStatus>(
    shouldTry3D ? 'loading' : 'model_missing'
  );

  const initialSizeRef = useRef<number>(size);
  initialSizeRef.current = size;

  const visualStateRef = useRef<IanVisualState>(visualState);
  visualStateRef.current = visualState;

  const enableLivingMotionRef = useRef<boolean>(enableLivingMotion);
  enableLivingMotionRef.current = enableLivingMotion;

  const activeUiEventRef = useRef<IanUiGazeEvent | null>(null);
  const onStatusChangeRef = useRef(onStatusChange);
  onStatusChangeRef.current = onStatusChange;

  useEffect(() => {
    onStatusChangeRef.current?.(status);
  }, [status]);

  // Assina apenas eventos discretos da interface (sem perseguição contínua de cursor)
  useEffect(() => {
    if (!shouldTry3D) return;
    return ianInteractionController.subscribeDiscreteEvents((evt) => {
      activeUiEventRef.current = evt;
    });
  }, [shouldTry3D]);

  useEffect(() => {
    if (!shouldTry3D) {
      setStatus('model_missing');
      return;
    }

    const host = canvasHostRef.current;
    if (!host) return;

    let cancelled = false;
    let frameHandle = 0;
    let frameIsTimeout = false;

    const perf = new IANPerformanceManager();
    const loader = new IANModelLoader();
    const animController = new IANAnimationController();

    let renderer: THREE.WebGLRenderer | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    let loadedRig: LoadedDigitalHumanRig | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const clearFrame = () => {
      if (!frameHandle) return;
      if (frameIsTimeout) {
        window.clearTimeout(frameHandle);
      } else {
        window.cancelAnimationFrame(frameHandle);
      }
      frameHandle = 0;
    };

    const cleanup = () => {
      cancelled = true;
      clearFrame();
      resizeObserver?.disconnect();
      animController.dispose();
      loadedRig?.dispose();
      loadedRig = null;
      loader.dispose();
      envRT?.dispose();
      pmrem?.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === host) {
          host.removeChild(renderer.domElement);
        }
        renderer = null;
      }
    };

    const init = async () => {
      setStatus('loading');

      // Verifica existência real do .glb antes de inicializar contexto WebGL
      const exists = await loader.verifyAssetExists(modelUrl);
      if (cancelled) return;

      if (!exists) {
        setStatus('model_missing');
        return;
      }

      try {
        const profile = perf.getQualityProfile();
        const fallbackDim = Math.max(initialSizeRef.current, 40);
        const width = Math.max(host.clientWidth || fallbackDim, 40);
        const height = Math.max(host.clientHeight || fallbackDim, 40);

        renderer = new THREE.WebGLRenderer({
          antialias: profile.antialias,
          alpha: true,
          powerPreference: 'high-performance',
        });
        perf.configureRenderer(renderer);
        renderer.setSize(width, height, false);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        // Ambiente de estúdio obrigatório em todos os dispositivos
        pmrem = new THREE.PMREMGenerator(renderer);
        envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;
        pmrem.dispose();
        pmrem = null;

        // Iluminação de retrato de estúdio (3 pontos equilibrados warm/cool sem excesso especular)
        const hemiLight = new THREE.HemisphereLight(0xdfe8f5, 0x3b3532, 0.72);
        scene.add(hemiLight);

        const keyLight = new THREE.DirectionalLight(0xfff1e4, 1.35);
        keyLight.position.set(1.6, 1.85, 2.2);
        if (profile.shadowsEnabled) {
          keyLight.castShadow = true;
          keyLight.shadow.mapSize.set(1024, 1024);
          keyLight.shadow.camera.near = 0.5;
          keyLight.shadow.camera.far = 6;
          keyLight.shadow.camera.left = -1.2;
          keyLight.shadow.camera.right = 1.2;
          keyLight.shadow.camera.top = 1.2;
          keyLight.shadow.camera.bottom = -1.2;
          keyLight.shadow.bias = -0.0004;
          keyLight.shadow.normalBias = 0.018;
        }
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xd9e4f2, 0.58);
        rimLight.position.set(-1.7, 1.4, -1.6);
        scene.add(rimLight);

        const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 20);
        camera.position.set(0, 0.16, 1.68);
        camera.lookAt(0, 0.14, 0);

        const rig = await loader.load(modelUrl, {
          maxAnisotropy: profile.maxAnisotropy,
          enableShadows: profile.shadowsEnabled,
        });

        if (cancelled) {
          rig.dispose();
          return;
        }

        loadedRig = rig;
        scene.add(rig.sceneRoot);
        animController.bindRig(rig);

        if (!profile.isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver((entries) => {
            if (!renderer || cancelled) return;
            const entry = entries[0];
            if (!entry) return;
            const w = Math.max(40, Math.round(entry.contentRect.width));
            const h = Math.max(40, Math.round(entry.contentRect.height));
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
          });
          resizeObserver.observe(host);
        }

        setStatus('ready');

        const motionQuery =
          typeof window !== 'undefined' && window.matchMedia
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : null;

        let lastTickMs = performance.now();

        const loop = () => {
          if (cancelled || !renderer) return;

          if (typeof document !== 'undefined' && document.hidden) {
            frameIsTimeout = true;
            frameHandle = window.setTimeout(loop, 240);
            return;
          }

          const nowMs = performance.now();
          const dt = (nowMs - lastTickMs) / 1000;
          lastTickMs = nowMs;

          const reducedMotion =
            Boolean(motionQuery?.matches) || !enableLivingMotionRef.current;

          animController.update(
            dt,
            nowMs,
            visualStateRef.current,
            activeUiEventRef.current,
            stageRef.current,
            reducedMotion
          );

          renderer.render(scene, camera);

          perf.scheduleNextFrame(renderer, profile.isSoftwareGl, loop, (id, isTo) => {
            frameHandle = id;
            frameIsTimeout = isTo;
          });
        };

        loop();
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DigitalHumanModelMissingError) {
          setStatus('model_missing');
        } else {
          setStatus('error');
        }
      }
    };

    void init();

    return cleanup;
  }, [modelUrl, shouldTry3D]);

  const show3DCanvas = shouldTry3D && status === 'ready';

  return (
    <div
      ref={stageRef}
      data-ian-avatar-stage="true"
      data-ian-digital-human-status={status}
      className={`relative overflow-hidden select-none bg-zinc-900 ${className}`}
      style={{ width: size, height: size }}
      aria-label="IAN — Inteligência Artificial de Neurodesenvolvimento"
    >
      {/* Palco 3D WebGL (ativo apenas quando o GLB oficial está carregado) */}
      <div
        ref={canvasHostRef}
        className={`absolute inset-0 w-full h-full ${
          show3DCanvas ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Retrato oficial estático e inalterado enquanto o modelo 3D GLB externo não estiver instalado */}
      {!show3DCanvas && (
        <img
          src={OFFICIAL_IAN_PORTRAIT_SRC}
          alt="IAN — Inteligência Artificial de Neurodesenvolvimento"
          draggable={false}
          className="w-full h-full object-cover object-top block pointer-events-none"
        />
      )}
    </div>
  );
};
