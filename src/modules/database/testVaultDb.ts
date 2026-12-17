import { CompletedTestRecord } from '../../types/auth';

const VAULT_DB_NAME = 'comet_database_vault_v1';
const VAULT_DB_VERSION = 1;
const STORE_TESTS = 'completed_tests';
const STORE_SNAPSHOTS = 'snapshots';
const SNAPSHOT_ROOT_KEY = 'latest_snapshot';

export const COMET_VAULT_EVENT = 'comet_vault_updated';

export interface VaultStats {
  available: boolean;
  testsCount: number;
  hasSnapshot: boolean;
  lastUpdatedAt: string | null;
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB indisponível.'));
      return;
    }
    const req = indexedDB.open(VAULT_DB_NAME, VAULT_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_TESTS)) {
        db.createObjectStore(STORE_TESTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        db.createObjectStore(STORE_SNAPSHOTS);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Erro ao abrir cofre IndexedDB.'));
  });
}

function emitVaultUpdated() {
  try {
    window.dispatchEvent(new CustomEvent(COMET_VAULT_EVENT));
  } catch {
    // ignore
  }
}

export async function mirrorTestToIndexedDbVault(record: CompletedTestRecord): Promise<boolean> {
  if (!record || !record.id) return false;
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_TESTS, 'readwrite');
      tx.objectStore(STORE_TESTS).put({
        ...record,
        vaultSavedAt: new Date().toISOString(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    emitVaultUpdated();
    return true;
  } catch {
    return false;
  }
}

export async function mirrorAllTestsToIndexedDbVault(records: CompletedTestRecord[]): Promise<boolean> {
  if (!Array.isArray(records)) return false;
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_TESTS, 'readwrite');
      const store = tx.objectStore(STORE_TESTS);
      const savedAt = new Date().toISOString();
      records.forEach((rec) => {
        if (rec && rec.id) {
          store.put({ ...rec, vaultSavedAt: savedAt });
        }
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    emitVaultUpdated();
    return true;
  } catch {
    return false;
  }
}

export async function deleteTestFromIndexedDbVault(testId: string): Promise<boolean> {
  if (!testId) return false;
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_TESTS, 'readwrite');
      tx.objectStore(STORE_TESTS).delete(testId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    emitVaultUpdated();
    return true;
  } catch {
    return false;
  }
}

export async function readTestsFromIndexedDbVault(): Promise<CompletedTestRecord[]> {
  try {
    const db = await openVaultDb();
    const list = await new Promise<CompletedTestRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_TESTS, 'readonly');
      const req = tx.objectStore(STORE_TESTS).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
    return list.sort((a, b) => {
      const tA = new Date(a.completedAt || 0).getTime();
      const tB = new Date(b.completedAt || 0).getTime();
      return tB - tA;
    });
  } catch {
    return [];
  }
}

export async function mirrorSnapshotToIndexedDbVault(snapshot: any): Promise<boolean> {
  if (!snapshot || !snapshot.collections) return false;
  try {
    const db = await openVaultDb();
    const nowIso = new Date().toISOString();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_SNAPSHOTS, STORE_TESTS], 'readwrite');
      tx.objectStore(STORE_SNAPSHOTS).put(
        {
          snapshot,
          savedAt: nowIso,
        },
        SNAPSHOT_ROOT_KEY
      );
      const tests: CompletedTestRecord[] = Array.isArray(snapshot.collections.completedTests)
        ? snapshot.collections.completedTests
        : [];
      const testStore = tx.objectStore(STORE_TESTS);
      tests.forEach((rec) => {
        if (rec && rec.id) {
          testStore.put({ ...rec, vaultSavedAt: nowIso });
        }
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    emitVaultUpdated();
    return true;
  } catch {
    return false;
  }
}

export async function readLatestSnapshotFromIndexedDbVault(): Promise<{
  snapshot: any;
  savedAt: string;
} | null> {
  try {
    const db = await openVaultDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
      const req = tx.objectStore(STORE_SNAPSHOTS).get(SNAPSHOT_ROOT_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function getVaultStats(): Promise<VaultStats> {
  if (typeof indexedDB === 'undefined') {
    return {
      available: false,
      testsCount: 0,
      hasSnapshot: false,
      lastUpdatedAt: null,
    };
  }
  try {
    const db = await openVaultDb();
    const [testsCount, snapEntry] = await Promise.all([
      new Promise<number>((resolve) => {
        const tx = db.transaction(STORE_TESTS, 'readonly');
        const req = tx.objectStore(STORE_TESTS).count();
        req.onsuccess = () => resolve(Number(req.result) || 0);
        req.onerror = () => resolve(0);
      }),
      new Promise<{ savedAt?: string } | null>((resolve) => {
        const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
        const req = tx.objectStore(STORE_SNAPSHOTS).get(SNAPSHOT_ROOT_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      }),
    ]);

    return {
      available: true,
      testsCount,
      hasSnapshot: Boolean(snapEntry),
      lastUpdatedAt: snapEntry?.savedAt || null,
    };
  } catch {
    return {
      available: false,
      testsCount: 0,
      hasSnapshot: false,
      lastUpdatedAt: null,
    };
  }
}
