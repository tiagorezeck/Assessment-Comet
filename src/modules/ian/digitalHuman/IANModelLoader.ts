import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import {
  IANShapeKeyName,
  LoadedDigitalHumanRig,
  REQUIRED_SHAPE_KEYS,
} from './types';

export const DEFAULT_DIGITAL_HUMAN_GLB_URL = '/models/ian_digital_human.glb';

const BONE_NAME_ALIASES = {
  head: ['Head', 'head', 'mixamorigHead', 'CC_Base_Head', 'DEF-spine.006', 'J_Bip_C_Head'],
  neck: ['Neck', 'neck', 'mixamorigNeck', 'CC_Base_NeckTwist01', 'DEF-spine.004', 'J_Bip_C_Neck'],
  spine: ['Spine2', 'Chest', 'Spine', 'mixamorigSpine2', 'CC_Base_Spine02', 'DEF-spine.003'],
  jaw: ['Jaw', 'jaw', 'CC_Base_JawRoot', 'DEF-jaw'],
  leftEye: ['LeftEye', 'Eye_L', 'eye_L', 'CC_Base_L_Eye', 'J_Adj_L_FaceEye'],
  rightEye: ['RightEye', 'Eye_R', 'eye_R', 'CC_Base_R_Eye', 'J_Adj_R_FaceEye'],
};

function findBoneByAliases(
  bones: THREE.Bone[],
  aliases: string[]
): THREE.Bone | null {
  for (const alias of aliases) {
    const exact = bones.find((b) => b.name === alias);
    if (exact) return exact;
  }
  const lowerAliases = aliases.map((a) => a.toLowerCase());
  return (
    bones.find((b) =>
      lowerAliases.some((a) => b.name.toLowerCase().includes(a))
    ) || null
  );
}

export class DigitalHumanModelMissingError extends Error {
  constructor(url: string) {
    super(`Modelo 3D GLB não encontrado em ${url}`);
    this.name = 'DigitalHumanModelMissingError';
  }
}

/**
 * Carregador e validador oficial de modelos GLB/glTF do IAN Digital Human.
 * Valida presença real do arquivo, mapeia malhas com Shape Keys (ARKit/IAN),
 * extrai esqueletos (Armature) e otimiza materiais PBR sem inventar geometria substituta.
 */
export class IANModelLoader {
  private loader: GLTFLoader;
  private dracoLoader: DRACOLoader | null = null;

  constructor(dracoDecoderPath?: string) {
    this.loader = new GLTFLoader();
    if (dracoDecoderPath) {
      this.dracoLoader = new DRACOLoader();
      this.dracoLoader.setDecoderPath(dracoDecoderPath);
      this.loader.setDRACOLoader(this.dracoLoader);
    }
  }

  /**
   * Verifica antes do parse se o arquivo GLB realmente existe e não é fallback HTML do Vite SPA.
   */
  public async verifyAssetExists(url: string): Promise<boolean> {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) return false;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) return false;
      return true;
    } catch {
      return false;
    }
  }

  public async load(
    url: string = DEFAULT_DIGITAL_HUMAN_GLB_URL,
    options?: {
      maxAnisotropy?: number;
      enableShadows?: boolean;
      onProgress?: (percent: number) => void;
    }
  ): Promise<LoadedDigitalHumanRig> {
    const exists = await this.verifyAssetExists(url);
    if (!exists) {
      throw new DigitalHumanModelMissingError(url);
    }

    const gltf = await new Promise<{
      scene: THREE.Group;
      animations: THREE.AnimationClip[];
    }>((resolve, reject) => {
      this.loader.load(
        url,
        (result) => resolve(result),
        (progress) => {
          if (progress.total > 0 && options?.onProgress) {
            options.onProgress(Math.round((progress.loaded / progress.total) * 100));
          }
        },
        (err) => reject(err)
      );
    });

    const sceneRoot = gltf.scene;
    const morphMeshes: LoadedDigitalHumanRig['morphMeshes'] = [];
    const availableShapeKeys = new Set<string>();
    const allBones: THREE.Bone[] = [];

    const maxAniso = options?.maxAnisotropy ?? 4;
    const shadows = Boolean(options?.enableShadows);

    sceneRoot.traverse((obj) => {
      if ((obj as THREE.Bone).isBone) {
        allBones.push(obj as THREE.Bone);
      }

      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = shadows;
        mesh.receiveShadow = shadows;
        mesh.frustumCulled = false;

        if (mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
          Object.keys(mesh.morphTargetDictionary).forEach((k) =>
            availableShapeKeys.add(k)
          );
          morphMeshes.push(
            mesh as LoadedDigitalHumanRig['morphMeshes'][number]
          );
        }

        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        mats.forEach((mat) => {
          if (!mat) return;
          const std = mat as THREE.MeshStandardMaterial;
          if (std.map) {
            std.map.colorSpace = THREE.SRGBColorSpace;
            std.map.anisotropy = maxAniso;
          }
          if (std.emissiveMap) {
            std.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          }
          // Suaviza brilho plástico em pele caso o material não seja olho/córnea
          const nameLow = (std.name || mesh.name || '').toLowerCase();
          if (
            !nameLow.includes('eye') &&
            !nameLow.includes('cornea') &&
            !nameLow.includes('teeth') &&
            typeof std.roughness === 'number' &&
            std.roughness < 0.45
          ) {
            std.roughness = Math.max(std.roughness, 0.56);
          }
          std.needsUpdate = true;
        });
      }
    });

    // Enquadra busto/cabeça automaticamente em coordenadas normalizadas de câmera
    const box = new THREE.Box3().setFromObject(sceneRoot);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    if (size.y > 0) {
      const targetHeight = 1.6;
      const scale = targetHeight / size.y;
      sceneRoot.scale.setScalar(scale);
      sceneRoot.position.set(
        -center.x * scale,
        -center.y * scale - 0.08,
        -center.z * scale
      );
    }

    const missingShapeKeys: IANShapeKeyName[] = REQUIRED_SHAPE_KEYS.filter(
      (k) => !availableShapeKeys.has(k)
    );

    const bones: LoadedDigitalHumanRig['bones'] = {
      head: findBoneByAliases(allBones, BONE_NAME_ALIASES.head),
      neck: findBoneByAliases(allBones, BONE_NAME_ALIASES.neck),
      spine: findBoneByAliases(allBones, BONE_NAME_ALIASES.spine),
      jaw: findBoneByAliases(allBones, BONE_NAME_ALIASES.jaw),
      leftEye: findBoneByAliases(allBones, BONE_NAME_ALIASES.leftEye),
      rightEye: findBoneByAliases(allBones, BONE_NAME_ALIASES.rightEye),
    };

    const dispose = () => {
      sceneRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          mats.forEach((m) => {
            if (!m) return;
            const std = m as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.normalMap?.dispose();
            std.roughnessMap?.dispose();
            std.metalnessMap?.dispose();
            std.aoMap?.dispose();
            std.dispose();
          });
        }
      });
    };

    return {
      sceneRoot,
      morphMeshes,
      availableShapeKeys,
      missingShapeKeys,
      bones,
      clips: gltf.animations || [],
      dispose,
    };
  }

  public dispose(): void {
    this.dracoLoader?.dispose();
    this.dracoLoader = null;
  }
}
