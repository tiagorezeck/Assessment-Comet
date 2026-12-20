import type { CompletedTestRecord } from '../types/auth';

export const LOCAL_DOCUMENTS_EVENT = 'comet_local_documents_status';

interface DirectoryHandleLike {
  name: string;
  getDirectoryHandle: (name: string, options?: { create?: boolean }) => Promise<DirectoryHandleLike>;
  getFileHandle: (name: string, options?: { create?: boolean }) => Promise<{
    createWritable: () => Promise<{
      write: (data: string) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
  queryPermission?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<'granted' | 'prompt' | 'denied'>;
  requestPermission?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<'granted' | 'prompt' | 'denied'>;
}

export interface LocalDocumentsStatus {
  supported: boolean;
  connected: boolean;
  folderName: string | null;
  autoDownloadFallback: boolean;
  savedCount: number;
  lastSavedFile: string | null;
  lastSavedAt: string | null;
}

// Estado mantido apenas em memória da sessão (zero localStorage / sessionStorage / IndexedDB)
let rootFolderHandle: DirectoryHandleLike | null = null;
let cometSubfolderHandle: DirectoryHandleLike | null = null;
let autoDownloadFallback = false;
let savedCount = 0;
let lastSavedFile: string | null = null;
let lastSavedAt: string | null = null;

function emitStatus() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<LocalDocumentsStatus>(LOCAL_DOCUMENTS_EVENT, {
      detail: getLocalDocumentsStatus(),
    })
  );
}

function sanitizeFileSegment(raw: string, maxLen = 40): string {
  return String(raw || 'Participante')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen) || 'Arquivo';
}

export function isLocalDocumentsFolderSupported(): boolean {
  return typeof window !== 'undefined' && typeof (window as any).showDirectoryPicker === 'function';
}

export function getLocalDocumentsStatus(): LocalDocumentsStatus {
  return {
    supported: isLocalDocumentsFolderSupported(),
    connected: Boolean(cometSubfolderHandle),
    folderName: rootFolderHandle ? `${rootFolderHandle.name} / Assessment COMET` : null,
    autoDownloadFallback,
    savedCount,
    lastSavedFile,
    lastSavedAt,
  };
}

export function setAutoDownloadFallback(enabled: boolean): void {
  autoDownloadFallback = Boolean(enabled);
  emitStatus();
}

export function disconnectLocalDocumentsFolder(): void {
  rootFolderHandle = null;
  cometSubfolderHandle = null;
  emitStatus();
}

export async function connectLocalDocumentsFolder(): Promise<{
  ok: boolean;
  folderName?: string;
  error?: string;
}> {
  if (!isLocalDocumentsFolderSupported()) {
    return {
      ok: false,
      error:
        'Este navegador não permite acesso direto à pasta Documentos. Ative a opção "Download automático" para salvar uma cópia no celular ou navegador.',
    };
  }

  try {
    const picked = (await (window as any).showDirectoryPicker({
      id: 'comet-documentos',
      startIn: 'documents',
      mode: 'readwrite',
    })) as DirectoryHandleLike;

    const subfolder = await picked.getDirectoryHandle('Assessment COMET', { create: true });

    // Grava um arquivo de identificação legível dentro da subpasta criada
    try {
      const readmeHandle = await subfolder.getFileHandle('LEIA-ME_ASSESSMENT_COMET.txt', {
        create: true,
      });
      const writable = await readmeHandle.createWritable();
      await writable.write(
        [
          'Pasta local automática do Assessment COMET.',
          'Todos os testes concluídos nesta sessão são salvos aqui automaticamente em formato JSON.',
          'Você pode manter esta pasta sincronizada com backup local ou nuvem pessoal.',
          `Configurado em: ${new Date().toLocaleString('pt-BR')}`,
        ].join('\n')
      );
      await writable.close();
    } catch {
      // Não bloqueia caso o readme falhe
    }

    rootFolderHandle = picked;
    cometSubfolderHandle = subfolder;
    emitStatus();
    return {
      ok: true,
      folderName: `${picked.name} / Assessment COMET`,
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return { ok: false, error: 'Seleção de pasta cancelada.' };
    }
    return {
      ok: false,
      error:
        'Não foi possível vincular a pasta agora. Se estiver em prévia incorporada, abra o app em nova aba ou use o download automático.',
    };
  }
}

export async function saveTestToLocalDocuments(
  test: CompletedTestRecord
): Promise<{ ok: boolean; method: 'folder' | 'download' | 'skipped'; fileName?: string }> {
  if (typeof window === 'undefined') {
    return { ok: false, method: 'skipped' };
  }

  const dateStamp = String(test.completedAt || new Date().toISOString()).slice(0, 10);
  const testSlug = sanitizeFileSegment(test.testType || 'teste', 20).toUpperCase();
  const userSlug = sanitizeFileSegment(test.participantName || 'Participante', 32);
  const idTail = sanitizeFileSegment(test.id || String(Date.now()), 12);
  const fileName = `${dateStamp}_${testSlug}_${userSlug}_${idTail}.json`;

  const payload = JSON.stringify(
    {
      schema: 'assessment-comet-local-backup-v1',
      savedAt: new Date().toISOString(),
      test,
    },
    null,
    2
  );

  // 1. Grava diretamente na pasta Documentos/Assessment COMET vinculada
  if (cometSubfolderHandle) {
    try {
      const perm = await cometSubfolderHandle.queryPermission?.({ mode: 'readwrite' });
      const granted =
        !perm || perm === 'granted'
          ? true
          : (await cometSubfolderHandle.requestPermission?.({ mode: 'readwrite' })) === 'granted';

      if (granted) {
        const fileHandle = await cometSubfolderHandle.getFileHandle(fileName, { create: true });
        const writable = await fileHandle.createWritable();
        await writable.write(payload);
        await writable.close();

        savedCount += 1;
        lastSavedFile = fileName;
        lastSavedAt = new Date().toISOString();
        emitStatus();
        return { ok: true, method: 'folder', fileName };
      }
    } catch {
      // Se falhar, cai no download automático caso habilitado
    }
  }

  // 2. Fallback automático (mobile / Safari / Firefox) se o usuário habilitou
  if (autoDownloadFallback) {
    try {
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      savedCount += 1;
      lastSavedFile = fileName;
      lastSavedAt = new Date().toISOString();
      emitStatus();
      return { ok: true, method: 'download', fileName };
    } catch {
      return { ok: false, method: 'skipped' };
    }
  }

  return { ok: false, method: 'skipped' };
}

export async function exportLocalBackupSummary(
  tests: CompletedTestRecord[],
  label = 'Meus_Testes_COMET'
): Promise<{ ok: boolean; method: 'folder' | 'download'; fileName: string }> {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `${dateStamp}_${sanitizeFileSegment(label, 36)}.json`;
  const payload = JSON.stringify(
    {
      schema: 'assessment-comet-local-bundle-v1',
      exportedAt: new Date().toISOString(),
      totalTests: tests.length,
      tests,
    },
    null,
    2
  );

  if (cometSubfolderHandle) {
    try {
      const fileHandle = await cometSubfolderHandle.getFileHandle(fileName, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(payload);
      await writable.close();
      savedCount += 1;
      lastSavedFile = fileName;
      lastSavedAt = new Date().toISOString();
      emitStatus();
      return { ok: true, method: 'folder', fileName };
    } catch {
      // fallback download
    }
  }

  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  savedCount += 1;
  lastSavedFile = fileName;
  lastSavedAt = new Date().toISOString();
  emitStatus();
  return { ok: true, method: 'download', fileName };
}
