import { QuizReport, UnifiedDraft, UnifiedLeadershipReport } from '../types/quiz';
import { memoryStore } from '../../database/memoryCloudStore';

const INDIVIDUAL_REPORTS_KEY = 'leaderlens_br_reports_v1';
const UNIFIED_REPORTS_KEY = 'leaderlens_br_unified_reports_v1';
const UNIFIED_DRAFT_KEY = 'leaderlens_br_unified_draft_v1';
const THEME_KEY = 'leaderlens_br_theme_v1';

// Individual Reports
export function loadSavedReports(): QuizReport[] {
  try {
    const raw = memoryStore.getItem(INDIVIDUAL_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReport(report: QuizReport): QuizReport[] {
  const existing = loadSavedReports();
  const updated = [report, ...existing];
  try {
    memoryStore.setItem(INDIVIDUAL_REPORTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function deleteReport(reportId: string): QuizReport[] {
  const updated = loadSavedReports().filter((r) => r.id !== reportId);
  try {
    memoryStore.setItem(INDIVIDUAL_REPORTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllReports(): void {
  try {
    memoryStore.removeItem(INDIVIDUAL_REPORTS_KEY);
  } catch {
    // Ignore
  }
}

// Unified 13-Block Reports
export function loadUnifiedReports(): UnifiedLeadershipReport[] {
  try {
    const raw = memoryStore.getItem(UNIFIED_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUnifiedReport(report: UnifiedLeadershipReport): UnifiedLeadershipReport[] {
  const existing = loadUnifiedReports();
  const updated = [report, ...existing];
  try {
    memoryStore.setItem(UNIFIED_REPORTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function deleteUnifiedReport(reportId: string): UnifiedLeadershipReport[] {
  const updated = loadUnifiedReports().filter((r) => r.id !== reportId);
  try {
    memoryStore.setItem(UNIFIED_REPORTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore
  }
  return updated;
}

export function clearAllUnifiedReports(): void {
  try {
    memoryStore.removeItem(UNIFIED_REPORTS_KEY);
  } catch {
    // Ignore
  }
}

// Unified Draft Progress
export function createEmptyDraft(): UnifiedDraft {
  return {
    id: `draft-${Date.now().toString(36)}`,
    updatedAt: new Date().toISOString(),
    respondentName: '',
    respondentRole: '',
    currentBlockIndex: 0,
    activeStageId: 'etapa_1',
    answersByQuiz: {},
    completedBlocks: [],
  };
}

function draftKey(userId?: string): string {
  return userId ? `${UNIFIED_DRAFT_KEY}_${userId}` : UNIFIED_DRAFT_KEY;
}

export function loadUnifiedDraft(userId?: string): UnifiedDraft {
  try {
    const raw = memoryStore.getItem(draftKey(userId));
    if (!raw) return createEmptyDraft();
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.answersByQuiz) {
      return parsed as UnifiedDraft;
    }
    return createEmptyDraft();
  } catch {
    return createEmptyDraft();
  }
}

export function saveUnifiedDraft(draft: UnifiedDraft, userId?: string): void {
  try {
    memoryStore.setItem(
      draftKey(userId),
      JSON.stringify({ ...draft, updatedAt: new Date().toISOString() })
    );
  } catch {
    // Ignore
  }
}

export function clearUnifiedDraft(userId?: string): UnifiedDraft {
  const fresh = createEmptyDraft();
  try {
    memoryStore.removeItem(draftKey(userId));
  } catch {
    // Ignore
  }
  return fresh;
}

// Theme
export function loadThemePreference(): 'light' | 'dark' {
  try {
    const val = memoryStore.getItem(THEME_KEY);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    memoryStore.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
