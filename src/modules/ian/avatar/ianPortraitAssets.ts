import { IanExpression } from '../types';
import { IanVisualState } from './riveContract';

export const OFFICIAL_IAN_PORTRAIT_SRC =
  '/assets/aistudio/Gemini_Generated_Image_511670abea952590_1ab2c92c.jpeg';

export type IanPortraitAssetKey =
  | 'acolher'
  | 'investigar'
  | 'confrontar'
  | 'orientar'
  | 'desenvolver'
  | 'pensando'
  | 'executando'
  | 'piscando';

export type IanPortraitPoseType = 'front' | 'side_think' | 'side_scan' | 'blink';

export interface IanPortraitEntry {
  key: IanPortraitAssetKey;
  label: string;
  src: string;
  poseType: IanPortraitPoseType;
  /** Campo opcional preparado para troca futura por loop de vídeo (.mp4/.webm) mantendo a mesma arquitetura */
  videoLoopSrc?: string;
}

/**
 * Registro central e imutável da identidade fotográfica oficial do IAN.
 * Todos os estados visuais, expressões, piscadas e animações faciais partem
 * rigorosamente desta única imagem oficial, sem alterar nenhuma característica física.
 */
export const IAN_PORTRAIT_ASSETS: Record<IanPortraitAssetKey, IanPortraitEntry> = {
  acolher: {
    key: 'acolher',
    label: 'Acolher',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'front',
  },
  investigar: {
    key: 'investigar',
    label: 'Investigar',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'front',
  },
  confrontar: {
    key: 'confrontar',
    label: 'Confrontar',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'front',
  },
  orientar: {
    key: 'orientar',
    label: 'Orientar',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'front',
  },
  desenvolver: {
    key: 'desenvolver',
    label: 'Desenvolver',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'front',
  },
  pensando: {
    key: 'pensando',
    label: 'Pensando',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'side_think',
  },
  executando: {
    key: 'executando',
    label: 'Analisando registros',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'side_scan',
  },
  piscando: {
    key: 'piscando',
    label: 'Piscando',
    src: OFFICIAL_IAN_PORTRAIT_SRC,
    poseType: 'blink',
  },
};

export function resolvePortraitForExpression(
  expression: IanExpression
): IanPortraitEntry {
  switch (expression) {
    case 'atencao':
    case 'reflexao':
    case 'preocupado':
      return IAN_PORTRAIT_ASSETS.investigar;
    case 'firme':
    case 'desapontado':
      return IAN_PORTRAIT_ASSETS.confrontar;
    case 'explicacao':
      return IAN_PORTRAIT_ASSETS.orientar;
    case 'feliz':
    case 'comemoracao':
      return IAN_PORTRAIT_ASSETS.desenvolver;
    case 'acolhedor':
    case 'neutro':
    default:
      return IAN_PORTRAIT_ASSETS.acolher;
  }
}

/**
 * Seleciona o contexto visual coerente com o estado real de interação e expressão,
 * preservando integralmente a imagem oficial do mentor.
 */
export function resolvePortraitForVisualState(
  visualState: IanVisualState
): IanPortraitEntry {
  const { interactionState, expression } = visualState;

  switch (interactionState) {
    case 'executando':
      return IAN_PORTRAIT_ASSETS.executando;
    case 'pensando':
      return IAN_PORTRAIT_ASSETS.pensando;
    case 'ouvindo':
      return IAN_PORTRAIT_ASSETS.investigar;
    case 'confrontando':
      return IAN_PORTRAIT_ASSETS.confrontar;
    case 'acolhendo':
      return expression === 'preocupado'
        ? IAN_PORTRAIT_ASSETS.investigar
        : IAN_PORTRAIT_ASSETS.acolher;
    case 'concluindo':
      if (expression === 'preocupado' || expression === 'desapontado') {
        return IAN_PORTRAIT_ASSETS.investigar;
      }
      if (expression === 'firme') {
        return IAN_PORTRAIT_ASSETS.orientar;
      }
      return IAN_PORTRAIT_ASSETS.desenvolver;
    case 'respondendo':
      return resolvePortraitForExpression(expression);
    case 'disponivel':
    default:
      if (expression === 'preocupado' || expression === 'desapontado') {
        return IAN_PORTRAIT_ASSETS.investigar;
      }
      if (expression === 'firme') {
        return IAN_PORTRAIT_ASSETS.confrontar;
      }
      return IAN_PORTRAIT_ASSETS.acolher;
  }
}
