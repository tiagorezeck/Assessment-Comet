import { AuthUser, CompletedTestRecord } from '../../../types/auth';
import { deriveBreakdownFromScores, getBlend, getPrimary } from '../../../utils/scoring';
import { DiscFactor, RetrievedDiscSummary } from '../types';

/**
 * Localiza o resultado DISC mais recente concluído pelo participante
 * de modo estritamente somente leitura, sem reaplicar ou recalcular o DISC.
 */
export function findLatestCompletedDiscRecord(
  allTests: CompletedTestRecord[],
  user: Pick<AuthUser, 'id' | 'name' | 'email'>
): CompletedTestRecord | null {
  if (!Array.isArray(allTests) || allTests.length === 0) return null;

  const matching = allTests.filter(
    (t) =>
      (t.testType === 'disc' || !t.testType) &&
      !t.id.includes('origem_disc') &&
      Boolean(t.scores && typeof t.scores.D === 'number') &&
      (t.participantId === user.id ||
        (Boolean(user.email) && t.participantEmail === user.email) ||
        (Boolean(user.name) && t.participantName === user.name))
  );

  if (matching.length === 0) return null;

  const sorted = [...matching].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
  return sorted[0];
}

/**
 * Extrai um snapshot somente leitura dos indicadores originais do DISC
 * preservando Natural, Adaptado, Atual e escores D/I/S/C intactos.
 */
export function extractDiscSnapshot(
  record: CompletedTestRecord
): RetrievedDiscSummary {
  const safeScores = {
    D: Math.round(record.scores?.D ?? 0),
    I: Math.round(record.scores?.I ?? 0),
    S: Math.round(record.scores?.S ?? 0),
    C: Math.round(record.scores?.C ?? 0),
  };

  const breakdown = record.breakdown
    ? {
        natural: { ...record.breakdown.natural },
        adapted: { ...record.breakdown.adapted },
        current: { ...record.breakdown.current },
      }
    : deriveBreakdownFromScores(safeScores);

  const primaryStyle: DiscFactor =
    record.primaryStyle || getPrimary(safeScores);

  const blendArr = getBlend(safeScores);
  const blendKey =
    typeof record.blendKey === 'string' && record.blendKey.trim()
      ? record.blendKey
      : blendArr
      ? blendArr.join('')
      : primaryStyle;

  return {
    recordId: record.id,
    completedAt: record.completedAt,
    participantId: record.participantId || record.participantEmail || record.participantName,
    participantName: record.participantName,
    primaryStyle,
    blendKey,
    scores: safeScores,
    natural: breakdown.natural,
    adapted: breakdown.adapted,
    current: breakdown.current,
  };
}
