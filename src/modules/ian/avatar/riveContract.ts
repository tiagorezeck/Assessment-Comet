import {
  IanExpression,
  IanInteractionState,
  IanMood,
  IanMovement,
  IanPosture,
} from '../types';

export const IAN_RIVE_ASSET_URL = '/assets/ian/ian-mentor.riv';
export const IAN_RIVE_STATE_MACHINE = 'IAN_Mentor_SM';

/**
 * Índices numéricos padronizados para os parâmetros da State Machine do Rive.
 * Qualquer arquivo .riv compatível deve expor os inputs exatamente com estes nomes e tipos.
 */
export const EXPRESSION_INDEX: Record<IanExpression, number> = {
  neutro: 0,
  acolhedor: 1,
  atencao: 2,
  reflexao: 3,
  explicacao: 4,
  firme: 5,
  desapontado: 6,
  feliz: 7,
  comemoracao: 8,
  preocupado: 9,
};

export const MOOD_INDEX: Record<IanMood, number> = {
  calm: 0,
  warm: 1,
  analytical: 2,
  assertive: 3,
  celebratory: 4,
};

export interface IanRiveStateParams {
  /** Number (0..9) — corresponde a EXPRESSION_INDEX */
  expression: number;
  /** Number (0..4) — corresponde a MOOD_INDEX */
  mood: number;
  /** Boolean — entrada real ativa (digitação, microfone ou áudio) */
  listening: boolean;
  /** Boolean — reflexão / processamento antes de responder */
  thinking: boolean;
  /** Boolean — execução autônoma real no sistema (leitura de registros/análise/ação) */
  executing: boolean;
  /** Boolean — janela de fala/explicação ativa */
  speaking: boolean;
  /** Boolean — conclusão acolhedora após responder ou concluir ação */
  concluding: boolean;
  /** Trigger counter — incrementa quando há saudação inicial */
  greeting: number;
  /** Trigger counter — incrementa em conquistas e celebrações */
  celebrating: number;
  /** Trigger counter — incrementa em confrontação firme/cobrança */
  confronting: number;
}

export interface IanVisualState {
  interactionState: IanInteractionState;
  expression: IanExpression;
  mood: IanMood;
  movement: IanMovement;
  params: IanRiveStateParams;
}

export const INTERACTION_STATE_META: Record<
  IanInteractionState,
  { label: string; description: string }
> = {
  disponivel: {
    label: 'Disponível',
    description: 'Presente e atento para iniciar ou retomar a conversa',
  },
  ouvindo: {
    label: 'Ouvindo',
    description: 'Acompanhando com atenção o que você está escrevendo ou falando',
  },
  pensando: {
    label: 'Pensando',
    description: 'Organizando critérios e conexões antes de responder',
  },
  executando: {
    label: 'Analisando',
    description: 'Consultando seus registros e preparando a ação no sistema',
  },
  respondendo: {
    label: 'Respondendo',
    description: 'Compartilhando análise prática e direcionamento',
  },
  acolhendo: {
    label: 'Acolhendo',
    description: 'Escuta cuidadosa e presença receptiva diante do seu momento',
  },
  confrontando: {
    label: 'Firme',
    description: 'Posicionamento construtivo e direto para destravar responsabilidade',
  },
  concluindo: {
    label: 'Concluindo',
    description: 'Fechando a orientação com presença tranquila',
  },
};

export const EXPRESSION_META: Record<
  IanExpression,
  { label: string; toneDescription: string }
> = {
  neutro: {
    label: 'Disponível',
    toneDescription: 'Postura serena e atenta ao seu momento',
  },
  acolhedor: {
    label: 'Acolhedor',
    toneDescription: 'Abertura, empatia e escuta segura',
  },
  atencao: {
    label: 'Ouvindo',
    toneDescription: 'Acompanhando com foco o que você compartilha',
  },
  reflexao: {
    label: 'Pensando',
    toneDescription: 'Analisando conexões e critérios antes de responder',
  },
  explicacao: {
    label: 'Orientando',
    toneDescription: 'Trazendo clareza prática e direcionamento',
  },
  firme: {
    label: 'Firmeza',
    toneDescription: 'Posicionamento direto para destravar responsabilidade',
  },
  desapontado: {
    label: 'Cobrança ativa',
    toneDescription: 'Sinalizando compromisso pendente com respeito e seriedade',
  },
  feliz: {
    label: 'Reconhecimento',
    toneDescription: 'Valorizando avanço concreto e consistência',
  },
  comemoracao: {
    label: 'Conquista',
    toneDescription: 'Celebrando etapa importante alcançada',
  },
  preocupado: {
    label: 'Cuidado atento',
    toneDescription: 'Atenção cuidadosa diante de um ponto sensível',
  },
};

export function moodForExpression(expr: IanExpression): IanMood {
  switch (expr) {
    case 'acolhedor':
    case 'preocupado':
      return 'warm';
    case 'reflexao':
    case 'explicacao':
    case 'atencao':
      return 'analytical';
    case 'firme':
    case 'desapontado':
      return 'assertive';
    case 'feliz':
    case 'comemoracao':
      return 'celebratory';
    default:
      return 'calm';
  }
}

export function postureToDefaultExpression(posture?: IanPosture): IanExpression {
  switch (posture) {
    case 'acolhedora':
      return 'acolhedor';
    case 'investigativa':
      return 'reflexao';
    case 'provocadora':
      return 'firme';
    case 'estrategica':
      return 'explicacao';
    case 'desenvolvedora':
      return 'explicacao';
    default:
      return 'neutro';
  }
}
