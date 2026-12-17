import { UserRole } from '../../types/auth';
import { readStoreItem, writeStoreItem } from '../auth/demoSessionStore';
import {
  IanContextSnapshot,
  IanConversation,
  IanMessage,
  IanUserStoreState,
} from './types';

const IAN_STORE_KEY_PREFIX = 'comet_ian_workspace_v1:';
const IAN_MINIMIZED_SESSION_PREFIX = 'comet_ian_minimized_session:';

export const FIRST_ACCESS_GREETING_TEXT = `Olá! Que bom ter você por aqui.

Eu sou o IAN e estou aqui para ajudar você a compreender seus resultados, descobrir seus potenciais e transformar conhecimento em desenvolvimento.

Você pode conversar comigo naturalmente. Não precisa conhecer os testes, entender termos técnicos ou saber exatamente por onde começar.

Conte o que gostaria de descobrir, e vamos encontrar juntos o melhor caminho.`;

function getStoreKey(userId: string, role: UserRole): string {
  return `${IAN_STORE_KEY_PREFIX}${role}:${userId || 'anon'}`;
}

function getMinimizedSessionKey(userId: string, role: UserRole): string {
  return `${IAN_MINIMIZED_SESSION_PREFIX}${role}:${userId || 'anon'}`;
}

export function shouldAutoOpenIanForSession(userId: string, role: UserRole): boolean {
  try {
    return sessionStorage.getItem(getMinimizedSessionKey(userId, role)) !== '1';
  } catch {
    return true;
  }
}

export function setIanMinimizedForSession(
  userId: string,
  role: UserRole,
  minimized: boolean
): void {
  try {
    const key = getMinimizedSessionKey(userId, role);
    if (minimized) {
      sessionStorage.setItem(key, '1');
    } else {
      sessionStorage.removeItem(key);
    }
  } catch {
    // ignore
  }
}

export function buildDynamicGreetingMessage(
  isFirstAccess: boolean,
  snapshot: IanContextSnapshot
): IanMessage {
  const now = new Date().toISOString();

  if (isFirstAccess) {
    return {
      id: `ian_welcome_${Date.now()}`,
      sender: 'assistant',
      text: FIRST_ACCESS_GREETING_TEXT,
      createdAt: now,
      posture: 'acolhedora',
    };
  }

  const firstName = (snapshot.user.name || '').trim().split(/\s+/)[0];
  const completedCount = snapshot.completedRecords.length;
  const unlockedCount = snapshot.unlockedTestIds.length;
  const totalCols = snapshot.teamSummary?.totalUniqueCollaborators || 0;

  let contextualHint = '';
  if (snapshot.user.role === 'empresa' && totalCols > 0) {
    contextualHint = `\n\nSua base atual conta com ${totalCols} colaborador(es) avaliado(s). Podemos analisar resultados individuais, a dinâmica do time ou escolher os próximos instrumentos.`;
  } else if (snapshot.user.role === 'admin') {
    contextualHint = `\n\nVocê tem visão completa dos participantes, empresas e dos instrumentos da plataforma. Diga o que gostaria de investigar ou abrir.`;
  } else if (completedCount > 0) {
    contextualHint = `\n\nVi que você já concluiu ${completedCount} avaliação(ões) no seu mapa${
      snapshot.hasAnyPdi ? ' e possui caminhos de PDI disponíveis' : ''
    }. Podemos explorar esses dados, acompanhar seu desenvolvimento ou iniciar algo novo.`;
  } else if (unlockedCount > 0) {
    contextualHint = `\n\nVocê já tem instrumentos liberados para iniciar quando quiser. Me conte o que está buscando entender hoje.`;
  }

  const openings = [
    'Olá! O que vamos descobrir ou trabalhar hoje?',
    firstName
      ? `Olá, ${firstName}! O que vamos descobrir ou trabalhar hoje?`
      : 'Olá! O que vamos descobrir ou trabalhar hoje?',
  ];
  const chosenOpening =
    openings[Math.floor(Date.now() / 1000) % openings.length] || openings[0];

  return {
    id: `ian_welcome_${Date.now()}`,
    sender: 'assistant',
    text: `${chosenOpening}${contextualHint}`,
    createdAt: now,
    posture: 'acolhedora',
  };
}

export function createNewIanConversation(
  snapshot: IanContextSnapshot,
  isFirstAccess: boolean,
  title?: string
): IanConversation {
  const now = new Date().toISOString();
  const greeting = buildDynamicGreetingMessage(isFirstAccess, snapshot);
  return {
    id: `ian_conv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: title || (isFirstAccess ? 'Boas-vindas ao IAN' : 'Nova conversa'),
    createdAt: now,
    updatedAt: now,
    messages: [greeting],
  };
}

export function loadIanUserStore(
  snapshot: IanContextSnapshot
): { state: IanUserStoreState; wasFirstAccess: boolean } {
  const key = getStoreKey(snapshot.user.id, snapshot.user.role);
  try {
    const raw = readStoreItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as IanUserStoreState;
      if (parsed && Array.isArray(parsed.conversations) && parsed.conversations.length > 0) {
        return {
          state: {
            hasCompletedFirstAccess: true,
            activeConversationId:
              parsed.activeConversationId || parsed.conversations[0].id,
            conversations: parsed.conversations,
          },
          wasFirstAccess: false,
        };
      }
    }
  } catch {
    // ignore parse failure
  }

  // Primeiro acesso real deste usuário
  const initialConv = createNewIanConversation(snapshot, true);
  const initialState: IanUserStoreState = {
    hasCompletedFirstAccess: true,
    activeConversationId: initialConv.id,
    conversations: [initialConv],
  };
  saveIanUserStore(snapshot.user.id, snapshot.user.role, initialState);
  return { state: initialState, wasFirstAccess: true };
}

export function saveIanUserStore(
  userId: string,
  role: UserRole,
  state: IanUserStoreState
): void {
  const key = getStoreKey(userId, role);
  try {
    writeStoreItem(key, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function deriveConversationTitle(userMessageText: string): string {
  const cleaned = userMessageText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Conversa com IAN';
  return cleaned.length > 48 ? `${cleaned.slice(0, 45)}...` : cleaned;
}
