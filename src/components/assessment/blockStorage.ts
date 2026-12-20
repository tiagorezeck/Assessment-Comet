import { memoryStore } from '../../modules/database/memoryCloudStore';
const PREFIX = 'comet_integrated_blocks_v1';

function getKey(userId: string | undefined, testId: string): string {
  const safeUser = (userId || 'anon').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${PREFIX}_${testId}_${safeUser}`;
}

export function loadCompletedBlocks<T extends object = Record<string, unknown>>(
  userId: string | undefined,
  testId: string
): Partial<T> {
  try {
    const raw = memoryStore.getItem(getKey(userId, testId));
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<T>) : {};
  } catch {
    return {};
  }
}

export function saveCompletedBlock<
  T extends object = Record<string, unknown>,
  K extends keyof T = keyof T
>(
  userId: string | undefined,
  testId: string,
  blockKey: K,
  value: T[K]
): Partial<T> {
  try {
    const current = loadCompletedBlocks<T>(userId, testId);
    const updated: Partial<T> = { ...current, [blockKey]: value };
    memoryStore.setItem(getKey(userId, testId), JSON.stringify(updated));
    return updated;
  } catch {
    return {};
  }
}

export function clearCompletedBlocks(userId: string | undefined, testId: string): void {
  try {
    memoryStore.removeItem(getKey(userId, testId));
  } catch {
    // ignore
  }
}
