import { CompletedTestRecord } from '../../types/auth';
import type { CometDatabaseSnapshot } from './cometDatabaseEngine';

/**
 * Camada de compatibilidade em memória.
 * ZERO uso de IndexedDB ou localStorage: toda persistência real vive no servidor (Drive/Sheets).
 */
export const COMET_VAULT_EVENT = 'comet_vault_updated';

export interface VaultStats {
  available: boolean;
  testsCount: number;
  hasSnapshot: boolean;
  snapshotUpdatedAt?: string | null;
  lastUpdatedAt: string | null;
  snapshotRevision?: number;
  mode?: 'memory_cloud';
}

const memoryTestsVault = new Map<string, CompletedTestRecord>();
let latestMemorySnapshot: CometDatabaseSnapshot | null = null;

function emitVaultEvent() {
  try {
    window.dispatchEvent(new CustomEvent(COMET_VAULT_EVENT));
  } catch {
    // ignore
  }
}

export async function mirrorTestToIndexedDbVault(record: CompletedTestRecord): Promise<void> {
  if (!record?.id) return;
  memoryTestsVault.set(record.id, record);
  emitVaultEvent();
}

export async function deleteTestFromIndexedDbVault(recordId: string): Promise<void> {
  if (!recordId) return;
  memoryTestsVault.delete(recordId);
  emitVaultEvent();
}

export async function mirrorAllTestsToIndexedDbVault(records: CompletedTestRecord[]): Promise<void> {
  memoryTestsVault.clear();
  for (const r of records || []) {
    if (r?.id) memoryTestsVault.set(r.id, r);
  }
  emitVaultEvent();
}

export async function readTestsFromIndexedDbVault(): Promise<CompletedTestRecord[]> {
  return Array.from(memoryTestsVault.values());
}

export async function mirrorSnapshotToIndexedDbVault(snapshot: CometDatabaseSnapshot): Promise<void> {
  latestMemorySnapshot = snapshot || null;
  emitVaultEvent();
}

export async function readLatestSnapshotFromIndexedDbVault(): Promise<{
  snapshot: CometDatabaseSnapshot;
  savedAt: string;
} | null> {
  if (!latestMemorySnapshot) return null;
  return {
    snapshot: latestMemorySnapshot,
    savedAt: latestMemorySnapshot.updatedAt || new Date().toISOString(),
  };
}

export async function getVaultStats(): Promise<VaultStats> {
  return {
    available: true,
    testsCount: memoryTestsVault.size,
    hasSnapshot: Boolean(latestMemorySnapshot),
    snapshotUpdatedAt: latestMemorySnapshot?.updatedAt || null,
    lastUpdatedAt: latestMemorySnapshot?.updatedAt || null,
    snapshotRevision: Number(latestMemorySnapshot?.revision || 0),
    mode: 'memory_cloud',
  };
}

export function clearMemoryVault(): void {
  memoryTestsVault.clear();
  latestMemorySnapshot = null;
  emitVaultEvent();
}
