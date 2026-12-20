import { memoryStore } from '../database/memoryCloudStore';
import { UserRole } from '../../types/auth';
import { readStoreItem, writeStoreItem } from '../auth/demoSessionStore';
import {
  IanContextSnapshot,
  IanConversation,
  IanMemoryNote,
  IanMessage,
  IanUserStoreState,
} from './types';

const IAN_STORE_KEY_PREFIX = 'comet_ian_workspace_v1:';
const IAN_MINIMIZED_SESSION_PREFIX = 'comet_ian_minimized_session:';
const IAN_MEMORY_KEY_PREFIX = 'comet_ian_memory_v1:';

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
    return memoryStore.getItem(getMinimizedSessionKey(userId, role)) !== '1';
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
      memoryStore.setItem(key, '1');
    } else {
      memoryStore.removeItem(key);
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

function getMemoryKey(userId: string, role: UserRole): string {
  return `${IAN_MEMORY_KEY_PREFIX}${role}:${userId || 'anon'}`;
}

export function loadIanMemoryNotes(userId: string, role: UserRole): IanMemoryNote[] {
  try {
    const raw = readStoreItem(getMemoryKey(userId, role));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (n): n is IanMemoryNote =>
          Boolean(n && typeof n.id === 'string' && typeof n.content === 'string' && n.content.trim())
      )
      .slice(0, 30);
  } catch {
    return [];
  }
}

export function saveIanMemoryNotes(
  userId: string,
  role: UserRole,
  notes: IanMemoryNote[]
): void {
  try {
    writeStoreItem(getMemoryKey(userId, role), JSON.stringify(notes.slice(0, 30)));
  } catch {
    // ignore quota errors
  }
}

export function addIanMemoryNote(
  userId: string,
  role: UserRole,
  content: string,
  category: IanMemoryNote['category'] = 'contexto'
): IanMemoryNote[] {
  const clean = content.trim().slice(0, 280);
  if (!clean) return loadIanMemoryNotes(userId, role);
  const now = new Date().toISOString();
  const nextNote: IanMemoryNote = {
    id: `ian_mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    content: clean,
    category,
    createdAt: now,
    updatedAt: now,
  };
  const next = [nextNote, ...loadIanMemoryNotes(userId, role)].slice(0, 30);
  saveIanMemoryNotes(userId, role, next);
  return next;
}

export function updateIanMemoryNote(
  userId: string,
  role: UserRole,
  noteId: string,
  content: string
): IanMemoryNote[] {
  const clean = content.trim().slice(0, 280);
  const current = loadIanMemoryNotes(userId, role);
  if (!clean) return current;
  const now = new Date().toISOString();
  const next = current.map((n) =>
    n.id === noteId ? { ...n, content: clean, updatedAt: now } : n
  );
  saveIanMemoryNotes(userId, role, next);
  return next;
}

export function deleteIanMemoryNote(
  userId: string,
  role: UserRole,
  noteId: string
): IanMemoryNote[] {
  const next = loadIanMemoryNotes(userId, role).filter((n) => n.id !== noteId);
  saveIanMemoryNotes(userId, role, next);
  return next;
}

export function clearIanMemoryNotes(userId: string, role: UserRole): IanMemoryNote[] {
  saveIanMemoryNotes(userId, role, []);
  return [];
}
