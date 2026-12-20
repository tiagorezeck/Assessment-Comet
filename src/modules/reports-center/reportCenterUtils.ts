import { memoryStore } from '../database/memoryCloudStore';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DimensionId } from '../tests/types';
import { getStoredTests } from '../auth/authStore';
import { isBonusAreaVisibleForUser, normalizeTestId } from '../auth/licensingStore';
import { getOfficialTestDisplayName, getTestDefinition } from '../tests/registry';
import {
  REPORT_CHAPTERS_ORDER,
  ReportChapterDefinition,
  getInstrumentExplanation,
  splitOfficialTestName,
  type InstrumentExplanationMeta,
} from './reportMetadata';

export interface ReportCenterEntry {
  record: CompletedTestRecord;
  recordId: string;
  normalizedTestId: string;
  officialFullName: string;
  primaryName: string;
  complementaryName: string | null;
  dimensionId: DimensionId;
  dimensionTitle: string;
  completedAt: string;
  formattedDate: string;
  formattedTime: string;
  statusLabel: string;
  attemptsCount: number;
  explanation: InstrumentExplanationMeta;
  participantKey: string;
  participantDisplayName: string;
  globalOrderIndex: number; // 0-based index across all visible chapters
}

export interface ReportCenterParticipantOption {
  key: string;
  name: string;
  count: number;
}

export interface ReportCenterChapterGroup {
  chapter: ReportChapterDefinition;
  entries: ReportCenterEntry[];
}

export interface BuiltReportsCenterData {
  chapters: ReportCenterChapterGroup[];
  playlist: ReportCenterEntry[];
  participants: ReportCenterParticipantOption[];
  totalReports: number;
  totalAreasWithReports: number;
  latestEntry: ReportCenterEntry | null;
}

export function resolveReportCenterTestId(rec: CompletedTestRecord): string {
  const raw = (rec.testType || 'disc').toLowerCase().trim();
  if (raw === 'disc') return 'disc';
  if (raw === 'mindset' || raw === 'mindset_top' || rec.id.includes('mindset')) {
    return 'mindset_top';
  }
  if (raw === 'mentalidade' || raw === 'mapamental' || rec.id.includes('mapamental')) {
    return 'mapamental';
  }
  if (raw === 'lideranca' || raw === 'competencia_lideranca' || rec.id.includes('lideranca')) {
    return 'competencia_lideranca';
  }
  if (raw === 'origem-disc' || raw === 'origem_disc' || rec.id.includes('origem_disc')) {
    return 'origem_disc';
  }
  if (raw === 'enneagram' || raw === 'eneagrama' || rec.id.includes('eneagram')) {
    return 'eneagrama';
  }
  if (rec.bonusResult?.instrumentId) {
    if (rec.bonusResult.instrumentId === 'inst:ipip_via_r:v1') return 'ipip_via_r';
    if (
      rec.bonusResult.instrumentId === 'inst:mbti40:v1' ||
      rec.bonusResult.instrumentId === 'inst:oejts12:v1'
    ) {
      return 'mbti_integrado';
    }
    if (
      rec.bonusResult.instrumentId === 'inst:ipip_bis_bas:v1' ||
      rec.bonusResult.instrumentId === 'inst:comet_impulso:v1' ||
      rec.bonusResult.instrumentId === 'inst:comet_sensibilidade:v1'
    ) {
      return 'neurotemperamento';
    }
  }
  return normalizeTestId(raw);
}

/**
 * Seleciona apenas registros reais pertencentes ao usuário autenticado.
 * Respeita rigorosamente o isolamento por usuário e papel.
 */
export function getUserScopedCompletedRecords(
  currentUser: AuthUser,
  allRecords?: CompletedTestRecord[]
): CompletedTestRecord[] {
  const source = allRecords ?? getStoredTests();
  const bonusVisible =
    currentUser.role === 'admin' || isBonusAreaVisibleForUser(currentUser);

  const scoped = source.filter((rec) => {
    const isOwn =
      rec.participantId === currentUser.id ||
      (Boolean(currentUser.email) &&
        rec.participantEmail?.toLowerCase() === currentUser.email.toLowerCase()) ||
      (Boolean(currentUser.name) &&
        rec.participantName?.trim().toLowerCase() === currentUser.name.trim().toLowerCase());

    if (currentUser.role === 'pessoal') {
      return isOwn;
    }

    if (currentUser.role === 'empresa') {
      // No módulo Empresa, prioriza relatórios próprios do gestor na Central pessoal;
      // se o gestor ainda não realizou individualmente, mantém apenas os vínculos da própria empresa.
      if (isOwn) return true;
      return Boolean(currentUser.companyId && rec.companyId === currentUser.companyId);
    }

    // Admin vê todos os relatórios reais carregados na base ativa (ex.: sessão demo ou base local).
    return true;
  });

  // Ordena do mais recente ao mais antigo
  const sorted = [...scoped].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  // Filtra área Bônus apenas se visível para o usuário (ou se já houver registro próprio concluído)
  return sorted.filter((rec) => {
    const normId = resolveReportCenterTestId(rec);
    const def = getTestDefinition(normId);
    const isBonus =
      def?.dimensionId === 'bonus' ||
      Boolean(rec.bonusResult) ||
      normId.startsWith('bonus_');
    if (isBonus && !bonusVisible) {
      return false;
    }
    return true;
  });
}

function resolveDimensionId(rec: CompletedTestRecord, normId: string): DimensionId {
  const def = getTestDefinition(normId);
  if (def?.dimensionId) return def.dimensionId;
  if (normId.startsWith('bonus_') || Boolean(rec.bonusResult)) return 'bonus';
  if (['bigfive', 'ysq', 'apego', 'triade', 'origem_disc'].includes(normId)) return 'origem';
  if (['mapamental', 'sei', 'mindset_top', 'sabotadores', 'ancoras', 'ipip_via_r'].includes(normId)) {
    return 'mentalidade';
  }
  if (['ie', 'ders', 'peap', 'perma', 'eneagrama'].includes(normId)) return 'emocional';
  if (['temperamento', 'tci', 'kts', 'reacao', 'neurotemperamento'].includes(normId)) {
    return 'temperamento';
  }
  return 'comportamento';
}

export function buildReportsCenterData(
  currentUser: AuthUser,
  allRecords?: CompletedTestRecord[]
): BuiltReportsCenterData {
  const records = getUserScopedCompletedRecords(currentUser, allRecords);

  // Agrupa pelo instrumento normalizado mantendo o mais recente de cada um na jornada integrada
  // (e contabiliza aplicações anteriores). Para empresa/admin com múltiplos colaboradores,
  // diferencia por participante para não esconder relatórios distintos.
  const dedupeByKey = new Map<
    string,
    { latest: CompletedTestRecord; count: number; ownerKey: string; ownerName: string }
  >();

  for (const rec of records) {
    const normId = resolveReportCenterTestId(rec);
    const ownerName = (rec.participantName || rec.participantEmail || 'Colaborador').trim();
    const ownerKey =
      currentUser.role === 'pessoal'
        ? 'self'
        : (rec.participantEmail || rec.participantId || rec.participantName || 'user')
            .trim()
            .toLowerCase();
    const key = `${ownerKey}::${normId}`;
    const existing = dedupeByKey.get(key);
    if (!existing) {
      dedupeByKey.set(key, { latest: rec, count: 1, ownerKey, ownerName });
    } else {
      existing.count += 1;
    }
  }

  const byChapter = new Map<DimensionId, ReportCenterEntry[]>();
  for (const ch of REPORT_CHAPTERS_ORDER) {
    byChapter.set(ch.id, []);
  }

  const participantCounts = new Map<string, { name: string; count: number }>();

  for (const { latest, count, ownerKey, ownerName } of dedupeByKey.values()) {
    const normId = resolveReportCenterTestId(latest);
    const dimId = resolveDimensionId(latest, normId);
    const chapterMeta =
      REPORT_CHAPTERS_ORDER.find((c) => c.id === dimId) || REPORT_CHAPTERS_ORDER[0];
    const officialFullName = getOfficialTestDisplayName(
      latest.testType || normId,
      latest.bonusResult?.instrumentTitle || latest.testTitle
    );
    const { primaryName, complementaryName } = splitOfficialTestName(officialFullName);
    const completedDate = new Date(latest.completedAt);
    const validDate = !Number.isNaN(completedDate.getTime());

    const existingParticipant = participantCounts.get(ownerKey);
    if (existingParticipant) {
      existingParticipant.count += 1;
    } else {
      participantCounts.set(ownerKey, { name: ownerName, count: 1 });
    }

    const entry: ReportCenterEntry = {
      record: latest,
      recordId: latest.id,
      normalizedTestId: normId,
      officialFullName,
      primaryName,
      complementaryName,
      dimensionId: dimId,
      dimensionTitle: chapterMeta.title,
      completedAt: latest.completedAt,
      formattedDate: validDate ? completedDate.toLocaleDateString('pt-BR') : 'Data não informada',
      formattedTime: validDate
        ? completedDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        : '',
      statusLabel: 'Concluído',
      attemptsCount: count,
      explanation: getInstrumentExplanation(
        normId,
        latest.bonusResult ? getTestDefinition(normId)?.description : undefined
      ),
      participantKey: ownerKey,
      participantDisplayName: ownerName,
      globalOrderIndex: 0,
    };

    byChapter.get(dimId)?.push(entry);
  }

  // Constrói capítulos na ordem oficial ocultando capítulos vazios
  const chapters: ReportCenterChapterGroup[] = [];
  const playlist: ReportCenterEntry[] = [];

  for (const ch of REPORT_CHAPTERS_ORDER) {
    const entries = byChapter.get(ch.id) || [];
    if (entries.length === 0) continue;

    // Mantém ordenação estável por nome dentro da área (e por colaborador/data se empatado)
    entries.sort((a, b) => {
      const nameCmp = a.primaryName.localeCompare(b.primaryName, 'pt-BR');
      if (nameCmp !== 0) return nameCmp;
      const partCmp = a.participantDisplayName.localeCompare(
        b.participantDisplayName,
        'pt-BR'
      );
      if (partCmp !== 0) return partCmp;
      return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime();
    });

    for (const entry of entries) {
      entry.globalOrderIndex = playlist.length;
      playlist.push(entry);
    }

    chapters.push({ chapter: ch, entries });
  }

  const participants: ReportCenterParticipantOption[] = Array.from(
    participantCounts.entries()
  )
    .map(([key, info]) => ({ key, name: info.name, count: info.count }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  let latestEntry: ReportCenterEntry | null = null;
  for (const entry of playlist) {
    if (
      !latestEntry ||
      new Date(entry.completedAt).getTime() > new Date(latestEntry.completedAt).getTime()
    ) {
      latestEntry = entry;
    }
  }

  return {
    chapters,
    playlist,
    participants,
    totalReports: playlist.length,
    totalAreasWithReports: chapters.length,
    latestEntry,
  };
}

export type ReportCenterViewMode = 'toc' | 'cards';

export interface ReportCenterUiState {
  selectedArea: DimensionId | 'all';
  selectedCollaborator: string; // 'all' or participantKey
  searchQuery: string;
  viewMode: ReportCenterViewMode;
  expandedChapters: Record<string, boolean>;
  expandedCards: Record<string, boolean>;
  scrollY: number;
}

const UI_STATE_PREFIX = 'comet_reports_center_ui_v1:';

export function getDefaultReportCenterUiState(): ReportCenterUiState {
  return {
    selectedArea: 'all',
    selectedCollaborator: 'all',
    searchQuery: '',
    viewMode: 'toc',
    expandedChapters: {},
    expandedCards: {},
    scrollY: 0,
  };
}

export function loadReportCenterUiState(userId: string, role: string): ReportCenterUiState {
  try {
    const raw = memoryStore.getItem(`${UI_STATE_PREFIX}${role}:${userId || 'anon'}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ReportCenterUiState>;
      return {
        selectedArea: parsed.selectedArea || 'all',
        selectedCollaborator:
          typeof parsed.selectedCollaborator === 'string' && parsed.selectedCollaborator
            ? parsed.selectedCollaborator
            : 'all',
        searchQuery: typeof parsed.searchQuery === 'string' ? parsed.searchQuery : '',
        viewMode: parsed.viewMode === 'cards' ? 'cards' : 'toc',
        expandedChapters:
          parsed.expandedChapters && typeof parsed.expandedChapters === 'object'
            ? parsed.expandedChapters
            : {},
        expandedCards:
          parsed.expandedCards && typeof parsed.expandedCards === 'object'
            ? parsed.expandedCards
            : {},
        scrollY: typeof parsed.scrollY === 'number' ? parsed.scrollY : 0,
      };
    }
  } catch {
    // ignore
  }
  return getDefaultReportCenterUiState();
}

export function saveReportCenterUiState(
  userId: string,
  role: string,
  state: ReportCenterUiState
): void {
  try {
    memoryStore.setItem(
      `${UI_STATE_PREFIX}${role}:${userId || 'anon'}`,
      JSON.stringify(state)
    );
  } catch {
    // ignore
  }
}

export function padTwo(num: number): string {
  return String(num).padStart(2, '0');
}
