import type { CompletedTestRecord } from '../../types/auth';
import { apiFetch, emitCloudDataUpdated, pushRecordToCloud } from './memoryCloudStore';

export const OFFLINE_QUEUE_EVENT = 'comet_offline_submission_queue_updated';

export type SubmissionBannerState = 'idle' | 'saving' | 'saved' | 'queued';

export interface PendingTestSubmission {
  id: string;
  record: CompletedTestRecord;
  companyId?: string;
  companyName?: string;
  inviteToken?: string;
  createdAt: string;
  attempts: number;
  status: 'pending' | 'sending' | 'retrying';
  lastError?: string;
}

export interface OfflineQueueStatusSnapshot {
  pendingCount: number;
  bannerState: SubmissionBannerState;
  latestRecord: CompletedTestRecord | null;
  message: string | null;
  lastSavedAt: string | null;
}

const DB_NAME = 'comet_offline_queue_v7';
const STORE_NAME = 'pending_submissions';
const RETRY_DELAYS_MS = [2000, 5000, 15000, 30000];

const memoryFallback = new Map<string, PendingTestSubmission>();
let bannerState: SubmissionBannerState = 'idle';
let latestRecord: CompletedTestRecord | null = null;
let statusMessage: string | null = null;
let lastSavedAt: string | null = null;
let pendingCountCache = 0;
let isFlushing = false;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let hideSavedTimer: ReturnType<typeof setTimeout> | null = null;
let initialized = false;

function openQueueDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPut(entry: PendingTestSubmission): Promise<void> {
  memoryFallback.set(entry.id, entry);
  const db = await openQueueDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(entry);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function idbDelete(id: string): Promise<void> {
  memoryFallback.delete(id);
  const db = await openQueueDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function idbGetAll(): Promise<PendingTestSubmission[]> {
  const db = await openQueueDb();
  if (!db) {
    return Array.from(memoryFallback.values());
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        db.close();
        const rows = Array.isArray(req.result) ? (req.result as PendingTestSubmission[]) : [];
        rows.forEach((r) => memoryFallback.set(r.id, r));
        resolve(rows);
      };
      req.onerror = () => {
        db.close();
        resolve(Array.from(memoryFallback.values()));
      };
    } catch {
      db.close();
      resolve(Array.from(memoryFallback.values()));
    }
  });
}

function emitQueueStatus() {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(
      new CustomEvent<OfflineQueueStatusSnapshot>(OFFLINE_QUEUE_EVENT, {
        detail: getOfflineQueueSnapshot(),
      })
    );
  } catch {
    // ignore
  }
}

export function getOfflineQueueSnapshot(): OfflineQueueStatusSnapshot {
  return {
    pendingCount: pendingCountCache,
    bannerState,
    latestRecord,
    message: statusMessage,
    lastSavedAt,
  };
}

export function notifySubmissionState(
  next: SubmissionBannerState,
  opts?: { record?: CompletedTestRecord | null; message?: string | null; pendingCount?: number }
) {
  bannerState = next;
  if (opts?.record !== undefined) latestRecord = opts.record;
  if (opts?.message !== undefined) statusMessage = opts.message;
  if (opts?.pendingCount !== undefined) pendingCountCache = opts.pendingCount;

  if (hideSavedTimer) {
    clearTimeout(hideSavedTimer);
    hideSavedTimer = null;
  }

  if (next === 'saved') {
    lastSavedAt = new Date().toISOString();
    hideSavedTimer = setTimeout(() => {
      if (bannerState === 'saved' && pendingCountCache === 0) {
        bannerState = 'idle';
        statusMessage = null;
        emitQueueStatus();
      }
    }, 5000);
  }

  emitQueueStatus();
}

export function dismissSubmissionBanner() {
  if (bannerState === 'saved') {
    bannerState = 'idle';
    statusMessage = null;
    emitQueueStatus();
  }
}

function scheduleNextRetry(attempts: number) {
  if (retryTimer) {
    clearTimeout(retryTimer);
    retryTimer = null;
  }
  const delay = RETRY_DELAYS_MS[Math.min(attempts, RETRY_DELAYS_MS.length - 1)];
  retryTimer = setTimeout(() => {
    retryTimer = null;
    void flushOfflineSubmissionQueue();
  }, delay);
}

async function sendSingleSubmission(item: PendingTestSubmission): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }
  if (item.companyId) {
    const res = await apiFetch('/api/invites/submit-result', {
      method: 'POST',
      body: JSON.stringify({
        companyId: item.companyId,
        companyName: item.companyName,
        inviteToken: item.inviteToken,
        record: item.record,
      }),
    });
    if (!res.ok) {
      // Fallback para gravação direta se a rota de convite retornar erro temporário
      if (res.status >= 500 || res.status === 429) {
        return false;
      }
      await pushRecordToCloud({
        op: 'upsert',
        collection: 'completedTests',
        id: item.record.id,
        record: item.record,
      });
    }
    emitCloudDataUpdated({
      source: 'test_upload',
      message: 'Novo teste enviado e protegido na fila rápida!',
      collections: ['completedTests'],
      newTestsCount: 1,
    });
    try {
      window.dispatchEvent(new CustomEvent('comet_database_sync_updated'));
    } catch {
      // ignore
    }
    return true;
  }

  await pushRecordToCloud({
    op: 'upsert',
    collection: 'completedTests',
    id: item.record.id,
    record: item.record,
  });
  return true;
}

export async function enqueueOfflineTestSubmission(
  record: CompletedTestRecord,
  meta?: { companyId?: string; companyName?: string; inviteToken?: string; lastError?: string }
): Promise<void> {
  const entry: PendingTestSubmission = {
    id: record.id,
    record,
    companyId: meta?.companyId ?? record.companyId,
    companyName: meta?.companyName ?? record.companyName,
    inviteToken: meta?.inviteToken ?? record.inviteToken,
    createdAt: new Date().toISOString(),
    attempts: 1,
    status: 'retrying',
    lastError: meta?.lastError,
  };
  await idbPut(entry);
  const all = await idbGetAll();
  pendingCountCache = all.length;
  notifySubmissionState('queued', {
    record,
    pendingCount: all.length,
    message:
      'Guardado neste dispositivo — enviaremos automaticamente assim que a conexão estabilizar.',
  });
  scheduleNextRetry(entry.attempts);
}

export async function flushOfflineSubmissionQueue(): Promise<{ flushed: number; remaining: number }> {
  if (isFlushing) return { flushed: 0, remaining: pendingCountCache };
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const cur = await idbGetAll();
    pendingCountCache = cur.length;
    if (cur.length > 0) {
      notifySubmissionState('queued', {
        record: cur[0].record,
        pendingCount: cur.length,
        message: 'Sem internet — seus resultados estão protegidos neste dispositivo.',
      });
    }
    return { flushed: 0, remaining: cur.length };
  }

  isFlushing = true;
  let flushed = 0;
  try {
    const items = await idbGetAll();
    if (items.length === 0) {
      pendingCountCache = 0;
      return { flushed: 0, remaining: 0 };
    }

    pendingCountCache = items.length;
    notifySubmissionState('saving', {
      record: items[0].record,
      pendingCount: items.length,
      message: `Enviando ${items.length} resultado(s) pendente(s)...`,
    });

    let maxAttempts = 0;
    for (const item of items) {
      try {
        const ok = await sendSingleSubmission(item);
        if (ok) {
          await idbDelete(item.id);
          flushed++;
        } else {
          const nextAttempts = (item.attempts || 0) + 1;
          maxAttempts = Math.max(maxAttempts, nextAttempts);
          await idbPut({
            ...item,
            attempts: nextAttempts,
            status: 'retrying',
          });
        }
      } catch (err: any) {
        const nextAttempts = (item.attempts || 0) + 1;
        maxAttempts = Math.max(maxAttempts, nextAttempts);
        await idbPut({
          ...item,
          attempts: nextAttempts,
          status: 'retrying',
          lastError: err?.message || 'Falha temporária de conexão',
        });
      }
    }

    const left = await idbGetAll();
    pendingCountCache = left.length;
    if (left.length === 0) {
      notifySubmissionState('saved', {
        record: latestRecord,
        pendingCount: 0,
        message: 'Resultado salvo com segurança!',
      });
    } else {
      notifySubmissionState('queued', {
        record: left[0].record,
        pendingCount: left.length,
        message:
          'Guardado neste dispositivo — tentando enviar novamente automaticamente.',
      });
      scheduleNextRetry(maxAttempts);
    }
    return { flushed, remaining: left.length };
  } finally {
    isFlushing = false;
  }
}

export function downloadOfflineTestCopy(record: CompletedTestRecord): boolean {
  try {
    const safeName = String(record.participantName || 'participante')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 32) || 'resultado';
    const datePart = (record.completedAt || new Date().toISOString()).slice(0, 10);
    const fileName = `COMET_${record.testType || 'disc'}_${safeName}_${datePart}.json`;
    const payload = JSON.stringify(
      {
        app: 'Assessment COMET',
        exportedAt: new Date().toISOString(),
        backupNote: 'Cópia offline do resultado concluído neste dispositivo.',
        record,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export function initOfflineSubmissionQueue(): () => void {
  if (typeof window === 'undefined' || initialized) return () => {};
  initialized = true;

  const handleOnline = () => {
    void flushOfflineSubmissionQueue();
  };
  window.addEventListener('online', handleOnline);

  // Tenta enviar qualquer resultado salvo de sessão anterior logo ao abrir
  void idbGetAll().then((items) => {
    pendingCountCache = items.length;
    if (items.length > 0) {
      latestRecord = items[0].record;
      notifySubmissionState('queued', {
        record: items[0].record,
        pendingCount: items.length,
        message: `${items.length} resultado(s) pendente(s) guardado(s) neste dispositivo.`,
      });
      if (navigator.onLine) {
        void flushOfflineSubmissionQueue();
      }
    }
  });

  return () => {
    window.removeEventListener('online', handleOnline);
    if (retryTimer) clearTimeout(retryTimer);
    if (hideSavedTimer) clearTimeout(hideSavedTimer);
    initialized = false;
  };
}
