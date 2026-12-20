import { apiFetch } from '../database/memoryCloudStore';
import { serializeSnapshotForApi } from './ianContextBuilder';
import {
  IanAction,
  IanAvatarDirective,
  IanContextSnapshot,
  IanMemoryNote,
  IanMessage,
  IanNavigationContext,
  IanPosture,
  IanRecommendedTest,
  IanVisualWidgetType,
} from './types';

export interface IanTurnResult {
  transcript?: string;
  posture: IanPosture;
  assistantMessage: string;
  clarifyingQuestion?: string;
  followUpChips: string[];
  actions: IanAction[];
  visualWidget: IanVisualWidgetType;
  principalTests: IanRecommendedTest[];
  complementaryTests: IanRecommendedTest[];
  autoExecuteFirstAction?: boolean;
  avatarDirective?: IanAvatarDirective;
}

export class IanApiError extends Error {
  status?: number;
  retryable: boolean;

  constructor(message: string, options?: { status?: number; retryable?: boolean }) {
    super(message);
    this.name = 'IanApiError';
    this.status = options?.status;
    this.retryable = options?.retryable ?? true;
  }
}

export async function sendIanTurn(params: {
  history: IanMessage[];
  userText?: string;
  audioBase64?: string;
  audioMimeType?: string;
  snapshot: IanContextSnapshot;
  navigationContext?: IanNavigationContext;
  memoryNotes?: IanMemoryNote[];
  externalContexts?: Array<{ sourceId: string; label: string; summary: string }>;
}): Promise<IanTurnResult> {
  const apiMessages = params.history
    .filter((m) => !m.id.startsWith('ian_welcome_'))
    .slice(-14)
    .map((m) => ({ sender: m.sender, text: m.text }));

  if (params.userText) {
    apiMessages.push({ sender: 'user', text: params.userText });
  }

  try {
    const response = await apiFetch('/api/ian', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: apiMessages,
        audioBase64: params.audioBase64,
        audioMimeType: params.audioMimeType,
        context: serializeSnapshotForApi(params.snapshot, {
          navigationContext: params.navigationContext,
          memoryNotes: params.memoryNotes,
        }),
        externalContexts: params.externalContexts || [],
      }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new IanApiError(
        data?.error ||
          'Os modelos gratuitos de IA passaram por uma instabilidade temporária. Clique em "Tentar novamente".',
        {
          status: response.status,
          retryable:
            typeof data?.retryable === 'boolean'
              ? data.retryable
              : response.status === 429 || response.status >= 500,
        }
      );
    }

    return {
      transcript: data?.transcript || undefined,
      posture: data?.posture || 'acolhedora',
      assistantMessage: String(data?.assistantMessage || '').trim(),
      clarifyingQuestion: data?.clarifyingQuestion
        ? String(data.clarifyingQuestion).trim()
        : undefined,
      followUpChips: Array.isArray(data?.followUpChips) ? data.followUpChips : [],
      actions: Array.isArray(data?.actions) ? data.actions : [],
      visualWidget: (data?.visualWidget as IanVisualWidgetType) || 'none',
      principalTests: Array.isArray(data?.principalTests) ? data.principalTests : [],
      complementaryTests: Array.isArray(data?.complementaryTests) ? data.complementaryTests : [],
      autoExecuteFirstAction: Boolean(data?.autoExecuteFirstAction),
      avatarDirective: data?.avatarDirective || undefined,
    };
  } catch (err: any) {
    if (err instanceof IanApiError) {
      throw err;
    }
    throw new IanApiError(
      'Falha de conexão ao consultar o IAN. Verifique sua internet e clique em "Tentar novamente".',
      { retryable: true }
    );
  }
}
