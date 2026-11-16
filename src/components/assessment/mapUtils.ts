export type QuestionStatus = 'answered' | 'skipped' | 'current' | 'pending' | 'locked';

export function buildQuestionStatuses(
  total: number,
  currentIndex0: number,
  visited: Set<number> | number,
  isAnsweredAt: (index0: number) => boolean,
  lockedBeforeIndex0: number = 0
): QuestionStatus[] {
  const safeTotal = Math.max(0, total);
  const statuses: QuestionStatus[] = new Array(safeTotal);

  for (let i = 0; i < safeTotal; i++) {
    if (i < lockedBeforeIndex0) {
      statuses[i] = 'locked';
    } else if (i === currentIndex0) {
      statuses[i] = isAnsweredAt(i) ? 'answered' : 'current';
    } else if (isAnsweredAt(i)) {
      statuses[i] = 'answered';
    } else {
      const wasVisited =
        typeof visited === 'number' ? i <= visited : visited.has(i);
      statuses[i] = wasVisited ? 'skipped' : 'pending';
    }
  }

  return statuses;
}

export function markVisitedRange(
  prev: Set<number>,
  fromIndex0: number,
  toIndex0?: number
): Set<number> {
  const next = new Set(prev);
  if (fromIndex0 >= 0) {
    next.add(fromIndex0);
  }
  if (typeof toIndex0 === 'number' && toIndex0 > fromIndex0) {
    for (let i = fromIndex0; i < toIndex0; i++) {
      if (i >= 0) next.add(i);
    }
  }
  return next;
}
