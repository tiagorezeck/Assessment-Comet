import * as THREE from 'three';
import { OFFICIAL_IAN_PORTRAIT_SRC } from './ianPortraitAssets';

export interface EyeLandmark {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  irisRadius: number;
}

export interface IanCalibratedLandmarks {
  leftEye: EyeLandmark;
  rightEye: EyeLandmark;
  leftBrow: { innerX: number; innerY: number; peakX: number; peakY: number; outerX: number; outerY: number };
  rightBrow: { innerX: number; innerY: number; peakX: number; peakY: number; outerX: number; outerY: number };
  noseTip: { x: number; y: number };
  mouth: {
    cx: number;
    cy: number;
    leftCornerX: number;
    rightCornerX: number;
    upperLipY: number;
    lowerLipY: number;
    halfWidth: number;
  };
  chinY: number;
  faceCenterX: number;
  faceCenterY: number;
  faceHalfWidth: number;
  neckPivotY: number;
}

export interface IanCalibratedRigAssets {
  landmarks: IanCalibratedLandmarks;
  faceTexture: THREE.Texture;
}

/**
 * Pontos anatômicos calibrados sobre o retrato oficial do IAN (proporção 1:1, UV top-down 0..1).
 * Olhos, sobrancelhas, ponte nasal, sulco labial (abaixo do bigode) e linha do queixo/gola.
 */
export const DEFAULT_IAN_LANDMARKS: IanCalibratedLandmarks = {
  leftEye: { cx: 0.405, cy: 0.447, rx: 0.044, ry: 0.0195, irisRadius: 0.0175 },
  rightEye: { cx: 0.595, cy: 0.447, rx: 0.044, ry: 0.0195, irisRadius: 0.0175 },
  leftBrow: {
    innerX: 0.453,
    innerY: 0.415,
    peakX: 0.403,
    peakY: 0.4,
    outerX: 0.348,
    outerY: 0.415,
  },
  rightBrow: {
    innerX: 0.547,
    innerY: 0.415,
    peakX: 0.597,
    peakY: 0.4,
    outerX: 0.652,
    outerY: 0.415,
  },
  noseTip: { x: 0.5, y: 0.545 },
  mouth: {
    cx: 0.5,
    cy: 0.625,
    leftCornerX: 0.427,
    rightCornerX: 0.573,
    upperLipY: 0.614,
    lowerLipY: 0.642,
    halfWidth: 0.073,
  },
  chinY: 0.728,
  faceCenterX: 0.5,
  faceCenterY: 0.495,
  faceHalfWidth: 0.195,
  neckPivotY: 0.745,
};

let cachedAssetsPromise: Promise<IanCalibratedRigAssets> | null = null;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function getLuminance(data: Uint8ClampedArray, idx: number): number {
  return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
}

function clampDelta(val: number, anchor: number, maxDelta: number): number {
  return Math.max(anchor - maxDelta, Math.min(anchor + maxDelta, val));
}

/**
 * Executa calibração determinística de pontos faciais diretamente nos pixels do
 * retrato oficial do IAN, refinando os centros pupilares (abaixo da sobrancelha)
 * e o sulco labial (abaixo do bigode) com trava de segurança anatômica.
 */
function detectLandmarksFromCanvas(
  img: HTMLImageElement
): IanCalibratedLandmarks {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return DEFAULT_IAN_LANDMARKS;

  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const findDarkestCentroid = (
    uMin: number,
    uMax: number,
    vMin: number,
    vMax: number,
    thresholdDarkRatio: number
  ) => {
    const x0 = Math.max(0, Math.floor(uMin * size));
    const x1 = Math.min(size - 1, Math.ceil(uMax * size));
    const y0 = Math.max(0, Math.floor(vMin * size));
    const y1 = Math.min(size - 1, Math.ceil(vMax * size));

    let minLum = 255;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const lum = getLuminance(data, (y * size + x) * 4);
        if (lum < minLum) minLum = lum;
      }
    }

    const cutoff = minLum + (255 - minLum) * thresholdDarkRatio;
    let sumX = 0;
    let sumY = 0;
    let weightSum = 0;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const lum = getLuminance(data, (y * size + x) * 4);
        if (lum <= cutoff) {
          const w = Math.max(0.01, cutoff - lum);
          sumX += x * w;
          sumY += y * w;
          weightSum += w;
        }
      }
    }

    if (weightSum <= 0) return null;
    return {
      u: sumX / weightSum / size,
      v: sumY / weightSum / size,
    };
  };

  // Detecta pupila esquerda e direita na janela estrita do globo ocular (abaixo da sobrancelha)
  const leftPupil = findDarkestCentroid(0.376, 0.434, 0.430, 0.466, 0.16);
  const rightPupil = findDarkestCentroid(0.566, 0.624, 0.430, 0.466, 0.16);

  // Detecta linha de fechamento labial (sulco escuro entre lábio superior e inferior, abaixo do bigode)
  const mx0 = Math.floor(0.465 * size);
  const mx1 = Math.ceil(0.535 * size);
  const my0 = Math.floor(0.612 * size);
  const my1 = Math.ceil(0.640 * size);
  let bestRowY = Math.round(DEFAULT_IAN_LANDMARKS.mouth.cy * size);
  let bestContrastScore = Number.NEGATIVE_INFINITY;

  const rowLum = (y: number) => {
    const cy = Math.max(0, Math.min(size - 1, y));
    let sum = 0;
    for (let x = mx0; x <= mx1; x++) {
      sum += getLuminance(data, (cy * size + x) * 4);
    }
    return sum / Math.max(1, mx1 - mx0 + 1);
  };

  for (let y = my0; y <= my1; y++) {
    const centerLum = rowLum(y);
    const upperLipLum = rowLum(y - 3);
    const lowerLipLum = rowLum(y + 3);
    const contrast = (upperLipLum + lowerLipLum) * 0.5 - centerLum;
    if (contrast > bestContrastScore) {
      bestContrastScore = contrast;
      bestRowY = y;
    }
  }

  const lx = leftPupil
    ? clampDelta(leftPupil.u, DEFAULT_IAN_LANDMARKS.leftEye.cx, 0.018)
    : DEFAULT_IAN_LANDMARKS.leftEye.cx;
  const ly = leftPupil
    ? clampDelta(leftPupil.v, DEFAULT_IAN_LANDMARKS.leftEye.cy, 0.014)
    : DEFAULT_IAN_LANDMARKS.leftEye.cy;
  const rx = rightPupil
    ? clampDelta(rightPupil.u, DEFAULT_IAN_LANDMARKS.rightEye.cx, 0.018)
    : DEFAULT_IAN_LANDMARKS.rightEye.cx;
  const ry = rightPupil
    ? clampDelta(rightPupil.v, DEFAULT_IAN_LANDMARKS.rightEye.cy, 0.014)
    : DEFAULT_IAN_LANDMARKS.rightEye.cy;

  const mouthCy = clampDelta(bestRowY / size, DEFAULT_IAN_LANDMARKS.mouth.cy, 0.014);
  const mouthCx = clampDelta((lx + rx) / 2, DEFAULT_IAN_LANDMARKS.mouth.cx, 0.012);

  return {
    ...DEFAULT_IAN_LANDMARKS,
    leftEye: { ...DEFAULT_IAN_LANDMARKS.leftEye, cx: lx, cy: ly },
    rightEye: { ...DEFAULT_IAN_LANDMARKS.rightEye, cx: rx, cy: ry },
    leftBrow: {
      ...DEFAULT_IAN_LANDMARKS.leftBrow,
      innerY: ly - 0.032,
      peakX: lx - 0.002,
      peakY: ly - 0.047,
      outerY: ly - 0.032,
    },
    rightBrow: {
      ...DEFAULT_IAN_LANDMARKS.rightBrow,
      innerY: ry - 0.032,
      peakX: rx + 0.002,
      peakY: ry - 0.047,
      outerY: ry - 0.032,
    },
    mouth: {
      ...DEFAULT_IAN_LANDMARKS.mouth,
      cx: mouthCx,
      cy: mouthCy,
      upperLipY: mouthCy - 0.011,
      lowerLipY: mouthCy + 0.017,
    },
    faceCenterX: mouthCx,
  };
}

function createCrispTexture(
  img: HTMLImageElement,
  maxAnisotropy: number
): THREE.Texture {
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Carrega e calibra uma única vez a textura e os pontos anatômicos do retrato oficial do IAN.
 */
export async function getCalibratedIanRigAssets(
  maxAnisotropy: number = 4
): Promise<IanCalibratedRigAssets> {
  if (cachedAssetsPromise) return cachedAssetsPromise;

  cachedAssetsPromise = (async () => {
    const baseImg = await loadImageElement(OFFICIAL_IAN_PORTRAIT_SRC);
    const landmarks = detectLandmarksFromCanvas(baseImg);

    return {
      landmarks,
      faceTexture: createCrispTexture(baseImg, maxAnisotropy),
    };
  })().catch((err) => {
    cachedAssetsPromise = null;
    throw err;
  });

  return cachedAssetsPromise;
}
