import {
  IanAvatarDirective,
  IanExpression,
  IanInteractionState,
  IanMood,
  IanMovement,
  IanPosture,
} from '../types';
import {
  EXPRESSION_INDEX,
  IanVisualState,
  MOOD_INDEX,
  moodForExpression,
  postureToDefaultExpression,
} from './riveContract';

export interface ExpressionResolverInput {
  /** Entrada real do usuário: digitação ativa no campo, ditado ao vivo ou gravação de áudio */
  isListening: boolean;
  /** Processando turno/resposta do modelo antes de responder */
  isThinking: boolean;
  /** Executando ação ou leitura autônoma real no sistema COMET */
  isExecutingAutonomous?: boolean;
  /** Apresentando resposta recém-entregue ou orientação contextual */
  isSpeaking: boolean;
  /** Breve janela serena de conclusão após finalizar entrega ou ação */
  isConcluding?: boolean;
  activeDirective?: IanAvatarDirective;
  lastPosture?: IanPosture;
  contextualExpression?: IanExpression;
  contextualMood?: IanMood;
  contextualMovement?: IanMovement;
  triggers: {
    greeting: number;
    celebrating: number;
    confronting: number;
  };
}

/**
 * Gerenciador central de expressões e estados mutuamente exclusivos do avatar IAN.
 * Prioriza rigorosamente acontecimentos reais do sistema para nunca simular escuta
 * ou trabalho autônomo quando o sistema está apenas aguardando em repouso.
 */
export function resolveIanVisualState(input: ExpressionResolverInput): IanVisualState {
  const isExecuting = Boolean(input.isExecutingAutonomous);
  const isConcluding = Boolean(input.isConcluding);

  let expression: IanExpression = 'neutro';
  let movement: IanMovement = 'idle';
  let interactionState: IanInteractionState = 'disponivel';

  const resolvedContentExpression: IanExpression =
    input.contextualExpression ||
    input.activeDirective?.expression ||
    (input.lastPosture ? postureToDefaultExpression(input.lastPosture) : 'neutro');

  const resolvedContentMovement: IanMovement =
    input.contextualMovement ||
    input.activeDirective?.movement ||
    (input.isSpeaking ? 'gesture_explain' : 'idle');

  if (input.isListening) {
    interactionState = 'ouvindo';
    expression = 'atencao';
    movement = 'lean_in';
  } else if (isExecuting) {
    interactionState = 'executando';
    expression = 'reflexao';
    movement = 'idle';
  } else if (input.isThinking) {
    interactionState = 'pensando';
    expression = 'reflexao';
    movement = 'idle';
  } else if (
    resolvedContentExpression === 'firme' ||
    resolvedContentExpression === 'desapontado'
  ) {
    expression = resolvedContentExpression;
    movement =
      resolvedContentMovement !== 'idle' ? resolvedContentMovement : 'confront_hold';
    interactionState =
      input.isSpeaking || input.contextualExpression || input.activeDirective
        ? 'confrontando'
        : isConcluding
        ? 'concluindo'
        : 'disponivel';
  } else if (
    (resolvedContentExpression === 'acolhedor' ||
      resolvedContentExpression === 'preocupado') &&
    (input.isSpeaking || Boolean(input.contextualExpression))
  ) {
    expression = resolvedContentExpression;
    movement = resolvedContentMovement;
    interactionState = 'acolhendo';
  } else if (input.isSpeaking) {
    interactionState = 'respondendo';
    expression = resolvedContentExpression;
    movement =
      expression === 'neutro' || expression === 'acolhedor'
        ? 'gesture_explain'
        : resolvedContentMovement;
  } else if (isConcluding) {
    interactionState = 'concluindo';
    expression = resolvedContentExpression;
    movement = 'nod';
  } else {
    interactionState = 'disponivel';
    expression = resolvedContentExpression;
    movement = 'idle';
  }

  const mood: IanMood =
    input.contextualMood ||
    input.activeDirective?.mood ||
    moodForExpression(expression);

  return {
    interactionState,
    expression,
    mood,
    movement,
    params: {
      expression: EXPRESSION_INDEX[expression],
      mood: MOOD_INDEX[mood],
      listening: input.isListening,
      thinking: input.isThinking,
      executing: isExecuting,
      speaking: input.isSpeaking,
      concluding: isConcluding,
      greeting: input.triggers.greeting,
      celebrating: input.triggers.celebrating,
      confronting: input.triggers.confronting,
    },
  };
}
