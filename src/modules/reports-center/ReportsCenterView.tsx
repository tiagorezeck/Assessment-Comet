import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Info,
  Layers,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { DimensionId } from '../tests/types';
import { AUTH_STORE_EVENT, getStoredTests } from '../auth/authStore';
import { LICENSING_EVENT } from '../auth/licensingStore';
import {
  ReportCenterEntry,
  ReportCenterUiState,
  buildReportsCenterData,
  loadReportCenterUiState,
  padTwo,
  saveReportCenterUiState,
} from './reportCenterUtils';

interface ReportsCenterViewProps {
  currentUser: AuthUser;
  onOpenReport: (entry: ReportCenterEntry, playlist: ReportCenterEntry[]) => void;
  onBackToDashboard: () => void;
  onStartNewAssessment?: () => void;
}

export const ReportsCenterView: React.FC<ReportsCenterViewProps> = ({
  currentUser,
  onOpenReport,
  onBackToDashboard,
  onStartNewAssessment,
}) => {
  const [testsSnapshot, setTestsSnapshot] = useState<CompletedTestRecord[]>(() =>
    getStoredTests()
  );

  // Estado persistido para restaurar área selecionada, busca, capítulos/cards abertos e scrollY
  const [uiState, setUiState] = useState<ReportCenterUiState>(() =>
    loadReportCenterUiState(currentUser.id, currentUser.role)
  );
  const restoredScrollRef = useRef(false);
  const latestUiRef = useRef(uiState);
  latestUiRef.current = uiState;

  // Atualiza dinamicamente caso novos testes sejam concluídos ou sincronizados
  useEffect(() => {
    const sync = () => setTestsSnapshot(getStoredTests());
    window.addEventListener(AUTH_STORE_EVENT, sync);
    window.addEventListener(LICENSING_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(AUTH_STORE_EVENT, sync);
      window.removeEventListener(LICENSING_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Recarrega o estado de interface caso o usuário mude
  useEffect(() => {
    const loaded = loadReportCenterUiState(currentUser.id, currentUser.role);
    setUiState(loaded);
    restoredScrollRef.current = false;
  }, [currentUser.id, currentUser.role]);

  // Persiste alterações de filtros/busca/capítulos/cards
  useEffect(() => {
    saveReportCenterUiState(currentUser.id, currentUser.role, uiState);
  }, [currentUser.id, currentUser.role, uiState]);

  // Restaura posição de rolagem ao retornar do relatório pelo botão [← SUMÁRIO]
  useEffect(() => {
    if (restoredScrollRef.current) return;
    restoredScrollRef.current = true;
    const targetY = uiState.scrollY;
    if (targetY > 0) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          window.scrollTo({ top: targetY, behavior: 'auto' });
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser.id, currentUser.role]);

  // Salva a rolagem atual quando o usuário navega/clica em um relatório ou sai da página
  useEffect(() => {
    const onScroll = () => {
      latestUiRef.current = {
        ...latestUiRef.current,
        scrollY: window.scrollY || 0,
      };
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      saveReportCenterUiState(currentUser.id, currentUser.role, latestUiRef.current);
    };
  }, [currentUser.id, currentUser.role]);

  const data = useMemo(
    () => buildReportsCenterData(currentUser, testsSnapshot),
    [currentUser, testsSnapshot]
  );

  const showCollaboratorFilter =
    currentUser.role !== 'pessoal' && data.participants.length > 0;

  const effectiveSelectedCollaborator =
    showCollaboratorFilter &&
    uiState.selectedCollaborator !== 'all' &&
    data.participants.some((p) => p.key === uiState.selectedCollaborator)
      ? uiState.selectedCollaborator
      : 'all';

  const selectedCollaboratorObj =
    effectiveSelectedCollaborator !== 'all'
      ? data.participants.find((p) => p.key === effectiveSelectedCollaborator) || null
      : null;

  // Escopo por colaborador (mantém todos quando 'all')
  const collaboratorScope = useMemo(() => {
    const chapters = data.chapters
      .map((group) => ({
        ...group,
        entries:
          effectiveSelectedCollaborator === 'all'
            ? group.entries
            : group.entries.filter(
                (entry) => entry.participantKey === effectiveSelectedCollaborator
              ),
      }))
      .filter((group) => group.entries.length > 0);

    const playlist: ReportCenterEntry[] = [];
    const indexMap = new Map<string, number>();
    let latestEntry: ReportCenterEntry | null = null;

    for (const group of chapters) {
      for (const entry of group.entries) {
        indexMap.set(entry.recordId, playlist.length);
        playlist.push(entry);
        if (
          !latestEntry ||
          new Date(entry.completedAt).getTime() >
            new Date(latestEntry.completedAt).getTime()
        ) {
          latestEntry = entry;
        }
      }
    }

    return {
      chapters,
      playlist,
      indexMap,
      totalReports: playlist.length,
      totalAreasWithReports: chapters.length,
      latestEntry,
    };
  }, [data.chapters, effectiveSelectedCollaborator]);

  const availableAreaIds = collaboratorScope.chapters.map((g) => g.chapter.id);
  const effectiveSelectedArea: DimensionId | 'all' =
    uiState.selectedArea !== 'all' && availableAreaIds.includes(uiState.selectedArea)
      ? uiState.selectedArea
      : 'all';

  // Filtro dinâmico por área e busca textual
  const normalizedQuery = uiState.searchQuery.trim().toLowerCase();

  const filteredChapters = useMemo(() => {
    return collaboratorScope.chapters
      .filter(
        (group) =>
          effectiveSelectedArea === 'all' || group.chapter.id === effectiveSelectedArea
      )
      .map((group) => {
        if (!normalizedQuery) return group;
        const matchingEntries = group.entries.filter((entry) => {
          const hay = [
            entry.officialFullName,
            entry.primaryName,
            entry.complementaryName || '',
            entry.dimensionTitle,
            entry.participantDisplayName,
            entry.record.participantName || '',
            entry.record.participantEmail || '',
            entry.explanation.shortSummary,
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(normalizedQuery);
        });
        return {
          ...group,
          entries: matchingEntries,
        };
      })
      .filter((group) => group.entries.length > 0);
  }, [collaboratorScope.chapters, effectiveSelectedArea, normalizedQuery]);

  const isChapterExpanded = (chapterId: string): boolean => {
    // Capítulos começam expandidos por padrão para leitura imediata do sumário,
    // preservando o estado quando o usuário recolhe manualmente.
    if (uiState.expandedChapters[chapterId] === false) return false;
    return true;
  };

  const toggleChapter = (chapterId: string) => {
    setUiState((prev) => ({
      ...prev,
      expandedChapters: {
        ...prev.expandedChapters,
        [chapterId]: !isChapterExpanded(chapterId),
      },
    }));
  };

  const toggleCardExplanation = (recordId: string) => {
    setUiState((prev) => ({
      ...prev,
      expandedCards: {
        ...prev.expandedCards,
        [recordId]: !prev.expandedCards[recordId],
      },
    }));
  };

  const setAllChaptersExpanded = (expanded: boolean) => {
    const next: Record<string, boolean> = {};
    collaboratorScope.chapters.forEach((g) => {
      next[g.chapter.id] = expanded;
    });
    setUiState((prev) => ({ ...prev, expandedChapters: next }));
  };

  const handleOpenEntry = (entry: ReportCenterEntry) => {
    const nextState: ReportCenterUiState = {
      ...latestUiRef.current,
      scrollY: window.scrollY || 0,
    };
    saveReportCenterUiState(currentUser.id, currentUser.role, nextState);
    // Passa a playlist do escopo ativo (todos ou colaborador selecionado)
    // para navegação contínua entre áreas
    onOpenReport(entry, collaboratorScope.playlist);
  };

  const allExpanded =
    collaboratorScope.chapters.length > 0 &&
    collaboratorScope.chapters.every((g) => isChapterExpanded(g.chapter.id));

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 space-y-4 pb-20">
      {/* Card Único Compacto: Cabeçalho + Indicadores + Busca + Filtros */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-5 py-3.5 shadow-2xs space-y-3">
        {/* Linha Superior: Voltar + Título/Subtítulo + Métricas Inline */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0 mt-0.5 sm:mt-0"
              title="Voltar ao painel principal"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Painel</span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 min-w-0">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-tight shrink-0">
                  CENTRAL DE RELATÓRIOS
                </h1>
                <span className="hidden lg:inline-block text-slate-300 dark:text-slate-700 shrink-0">|</span>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 sm:truncate min-w-0">
                  Seus resultados organizados em uma jornada integrada de autoconhecimento e desenvolvimento.
                </p>
              </div>
            </div>
          </div>

          {/* Métricas Compactas Inline */}
          <div className="flex items-center gap-3 text-xs shrink-0 flex-wrap lg:flex-nowrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <strong className="font-black text-slate-900 dark:text-white tabular-nums">
                {padTwo(collaboratorScope.totalReports)}
              </strong>
              <span className="text-slate-500 dark:text-slate-400">
                {collaboratorScope.totalReports === 1 ? 'relatório' : 'relatórios'}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
              <strong className="font-black text-[#F26522] tabular-nums">
                {padTwo(collaboratorScope.totalAreasWithReports)}/06
              </strong>
              <span className="text-slate-500 dark:text-slate-400">áreas</span>
            </span>

            {collaboratorScope.latestEntry && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <span>Recente:</span>
                <strong className="font-bold text-slate-800 dark:text-slate-100 max-w-[130px] truncate">
                  {collaboratorScope.latestEntry.primaryName}
                </strong>
                <span className="tabular-nums text-[11px] opacity-80">
                  ({collaboratorScope.latestEntry.formattedDate})
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Linha Inferior Integrada: Busca + Modo (Sumário / Cards) + Filtros de Área */}
        {data.totalReports > 0 && (
          <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
            <div className="flex flex-col md:flex-row md:flex-wrap lg:flex-nowrap md:items-center gap-2">
              <div className="relative flex-1 min-w-0 md:min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={uiState.searchQuery}
                  onChange={(e) =>
                    setUiState((prev) => ({ ...prev, searchQuery: e.target.value }))
                  }
                  placeholder={
                    showCollaboratorFilter
                      ? 'Buscar por relatório, área ou colaborador...'
                      : 'Buscar por nome, área ou descrição...'
                  }
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#F26522]/30 focus:border-[#F26522]"
                />
                {uiState.searchQuery && (
                  <button
                    type="button"
                    onClick={() => setUiState((prev) => ({ ...prev, searchQuery: '' }))}
                    className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Limpar busca"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filtro por Colaborador (visível no módulo Empresa e Admin) */}
              {showCollaboratorFilter && (
                <div className="relative w-full md:w-auto md:max-w-[240px] shrink-0">
                  <Users className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={effectiveSelectedCollaborator}
                    onChange={(e) =>
                      setUiState((prev) => ({
                        ...prev,
                        selectedCollaborator: e.target.value,
                      }))
                    }
                    aria-label="Filtrar por colaborador"
                    className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#F26522]/30 focus:border-[#F26522] cursor-pointer"
                  >
                    <option value="all">
                      Todos os colaboradores ({data.totalReports})
                    </option>
                    {data.participants.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.name} ({p.count})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center justify-between md:justify-end gap-1.5 shrink-0">
                {/* Seletor de Visualização: Sumário (Lista) vs Cards */}
                <div
                  className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80"
                  role="tablist"
                  aria-label="Formato de exibição"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={uiState.viewMode === 'toc'}
                    onClick={() => setUiState((prev) => ({ ...prev, viewMode: 'toc' }))}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                      uiState.viewMode === 'toc'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Sumário</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={uiState.viewMode === 'cards'}
                    onClick={() => setUiState((prev) => ({ ...prev, viewMode: 'cards' }))}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                      uiState.viewMode === 'cards'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Cards</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setAllChaptersExpanded(!allExpanded)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {allExpanded ? 'Recolher' : 'Expandir'}
                </button>
              </div>
            </div>

            {/* Filtros por Área (apenas áreas com relatórios concluídos no escopo ativo) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() =>
                  setUiState((prev) => ({ ...prev, selectedArea: 'all' }))
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  effectiveSelectedArea === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                Todas ({collaboratorScope.totalReports})
              </button>

              {collaboratorScope.chapters.map(({ chapter, entries }) => {
                const active = effectiveSelectedArea === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() =>
                      setUiState((prev) => ({
                        ...prev,
                        selectedArea: chapter.id,
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border inline-flex items-center gap-1.5 ${
                      active
                        ? 'text-white border-transparent shadow-2xs'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                    }`}
                    style={active ? { backgroundColor: chapter.accentHex } : undefined}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: active ? '#FFFFFF' : chapter.accentHex,
                      }}
                    />
                    <span>
                      {chapter.order}. {chapter.title} ({entries.length})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Estado Vazio Real (Zero Dados Fictícios) */}
      {data.totalReports === 0 ? (
        <section className="rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 px-6 py-14 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
            <FileText className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Nenhum relatório concluído ainda
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Assim que você finalizar suas avaliações, cada relatório aparecerá aqui organizado automaticamente por área oficial do Assessment COMET.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2 flex-wrap">
            {onStartNewAssessment && (
              <button
                type="button"
                onClick={onStartNewAssessment}
                className="px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#dc5618] text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
              >
                Iniciar Primeira Avaliação
              </button>
            )}
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              Voltar ao Painel
            </button>
          </div>
        </section>
      ) : filteredChapters.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Nenhum relatório encontrado com os filtros atuais.
          </p>
          <button
            type="button"
            onClick={() =>
              setUiState((prev) => ({
                ...prev,
                searchQuery: '',
                selectedArea: 'all',
                selectedCollaborator: 'all',
              }))
            }
            className="text-xs font-bold text-[#F26522] hover:underline cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      ) : uiState.viewMode === 'toc' ? (
        /* Modo SUMÁRIO DE LIVRO — Lista Simples Editorial */
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 sm:px-8 lg:px-10 py-6 sm:py-8 shadow-2xs">
          {/* Topo editorial do Sumário */}
          <div className="flex items-end justify-between gap-4 pb-4 border-b-2 border-slate-900 dark:border-slate-100">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F26522]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>
                  {selectedCollaboratorObj
                    ? `Índice · ${selectedCollaboratorObj.name}`
                    : 'Índice de Relatórios'}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                SUMÁRIO
              </h2>
            </div>
            <div className="text-right text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <span>Ordem / Data</span>
            </div>
          </div>

          {/* Capítulos e Linhas Pontilhadas */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredChapters.map(({ chapter, entries }) => {
              const expanded = isChapterExpanded(chapter.id);
              return (
                <div key={chapter.id} className="py-5 first:pt-6 last:pb-2">
                  {/* Linha do Capítulo */}
                  <button
                    type="button"
                    onClick={() => toggleChapter(chapter.id)}
                    className="w-full flex items-baseline justify-between gap-3 text-left group cursor-pointer pb-2"
                  >
                    <div className="flex items-baseline gap-2.5 min-w-0 flex-wrap">
                      <span
                        style={{ color: chapter.accentHex }}
                        className="font-mono text-sm sm:text-base font-black tabular-nums shrink-0"
                      >
                        {padTwo(chapter.order)}
                      </span>
                      <h3 className="text-sm sm:text-base font-black tracking-wide uppercase text-slate-900 dark:text-white group-hover:text-[#F26522] transition-colors">
                        {chapter.title}
                      </h3>
                      <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-normal">
                        — {chapter.subtitle}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 shrink-0">
                      <span className="tabular-nums">
                        {entries.length} {entries.length === 1 ? 'item' : 'itens'}
                      </span>
                      {expanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>

                  {/* Itens em Lista Tipo Sumário de Livro */}
                  {expanded && (
                    <ol className="pl-2 sm:pl-7 space-y-0.5 mt-1">
                      {entries.map((entry, idx) => {
                        const isExplanationOpen = Boolean(
                          uiState.expandedCards[entry.recordId]
                        );
                        const showParticipantTag =
                          currentUser.role !== 'pessoal' &&
                          effectiveSelectedCollaborator === 'all' &&
                          data.participants.length > 1;
                        const displayIndex =
                          (collaboratorScope.indexMap.get(entry.recordId) ??
                            entry.globalOrderIndex) + 1;

                        return (
                          <li key={entry.recordId} className="group/item">
                            <div className="flex items-center gap-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors px-2 -mx-2">
                              {/* Botão principal: abre o relatório original */}
                              <button
                                type="button"
                                onClick={() => handleOpenEntry(entry)}
                                className="flex-1 min-w-0 py-2 flex items-start sm:items-baseline text-left cursor-pointer gap-1"
                              >
                                <span className="font-mono text-xs text-slate-400 tabular-nums w-7 shrink-0 pt-0.5 sm:pt-0">
                                  {chapter.order}.{idx + 1}
                                </span>

                                <span className="min-w-0 flex flex-col lg:flex-row lg:items-baseline lg:gap-x-2 max-w-full">
                                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover/item:text-[#F26522] transition-colors truncate lg:whitespace-nowrap">
                                    {entry.primaryName}
                                  </span>
                                  {entry.complementaryName && (
                                    <span className="text-[11px] lg:text-xs text-slate-500 dark:text-slate-400 truncate max-w-full lg:max-w-[230px] xl:max-w-[320px]">
                                      <span className="hidden lg:inline">— </span>
                                      {entry.complementaryName}
                                    </span>
                                  )}
                                  {showParticipantTag && (
                                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 truncate lg:shrink-0">
                                      ({entry.participantDisplayName})
                                    </span>
                                  )}
                                </span>

                                {/* Linha pontilhada clássica de sumário de livro */}
                                <span
                                  aria-hidden="true"
                                  className="hidden md:block flex-1 border-b border-dotted border-slate-300 dark:border-slate-700 mx-2.5 lg:mx-3 mb-1 min-w-[20px]"
                                />

                                <span className="hidden lg:inline-block text-[11px] text-slate-400 tabular-nums mr-2.5 shrink-0">
                                  {entry.formattedDate}
                                </span>

                                <span
                                  style={{ color: chapter.accentHex }}
                                  className="font-mono text-xs font-black tabular-nums shrink-0 inline-flex items-center gap-0.5 ml-auto md:ml-0 pt-0.5 sm:pt-0"
                                >
                                  <span>{padTwo(displayIndex)}</span>
                                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover/item:opacity-100 group-hover/item:translate-x-0.5 group-hover/item:-translate-y-0.5 transition-all" />
                                </span>
                              </button>

                              {/* Botão discreto para ver/ocultar miniexplicação */}
                              <button
                                type="button"
                                onClick={() => toggleCardExplanation(entry.recordId)}
                                aria-expanded={isExplanationOpen}
                                title={
                                  isExplanationOpen
                                    ? 'Ocultar explicação'
                                    : 'O que este relatório avalia?'
                                }
                                className={`p-1.5 rounded-md transition-colors cursor-pointer shrink-0 ${
                                  isExplanationOpen
                                    ? 'text-[#F26522] bg-[#F26522]/10'
                                    : 'text-slate-300 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                                }`}
                              >
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Miniexplicação inline expansível (recolhida por padrão) */}
                            {isExplanationOpen && (
                              <div className="ml-7 sm:ml-9 mr-2 mb-2 mt-0.5 px-3.5 py-2.5 rounded-lg border-l-2 bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5"
                                style={{ borderLeftColor: chapter.accentHex }}
                              >
                                <p className="font-semibold text-slate-800 dark:text-slate-100">
                                  {entry.explanation.shortSummary}
                                </p>
                                <p>{entry.explanation.expandedDescription}</p>
                                {entry.explanation.whatItReveals.length > 0 && (
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    <strong className="text-slate-700 dark:text-slate-200">
                                      O que revela:{' '}
                                    </strong>
                                    {entry.explanation.whatItReveals.join(' · ')}
                                  </p>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              );
            })}
          </div>

          {/* Rodapé editorial discreto */}
          <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-[11px] text-slate-400 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
              <span>
                Clique em qualquer título para abrir o relatório original com navegação integrada (Sumário, Anterior e Próximo).
              </span>
            </span>
            <span className="tabular-nums font-semibold">
              {padTwo(collaboratorScope.totalReports)}{' '}
              {collaboratorScope.totalReports === 1
                ? 'relatório no total'
                : 'relatórios no total'}
            </span>
          </div>
        </section>
      ) : (
        /* Modo CARDS — Mantido Integralmente */
        <div className="space-y-4">
          {filteredChapters.map(({ chapter, entries }) => {
            const expanded = isChapterExpanded(chapter.id);
            return (
              <section
                key={chapter.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
              >
                {/* Cabeçalho do Capítulo */}
                <button
                  type="button"
                  onClick={() => toggleChapter(chapter.id)}
                  className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      style={{ backgroundColor: `${chapter.accentHex}18`, color: chapter.accentHex }}
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 tabular-nums"
                    >
                      {padTwo(chapter.order)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white">
                          {chapter.title}
                        </h2>
                        <span className="text-xs font-semibold text-slate-400">
                          · {entries.length}{' '}
                          {entries.length === 1 ? 'relatório' : 'relatórios'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {chapter.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                    {expanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {/* Lista de Cards do Capítulo */}
                {expanded && (
                  <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                    {entries.map((entry) => {
                      const isExplanationOpen = Boolean(
                        uiState.expandedCards[entry.recordId]
                      );
                      const showParticipantBadge =
                        currentUser.role !== 'pessoal' &&
                        effectiveSelectedCollaborator === 'all' &&
                        data.participants.length > 1;
                      const displayIndex =
                        (collaboratorScope.indexMap.get(entry.recordId) ??
                          entry.globalOrderIndex) + 1;

                      return (
                        <article
                          key={entry.recordId}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3.5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                        >
                          <div className="space-y-2.5">
                            {/* Topo do Card: Número global + Status */}
                            <div className="flex items-center justify-between gap-2">
                              <span
                                style={{ color: chapter.accentHex }}
                                className="font-mono text-xs font-black tabular-nums"
                              >
                                {padTwo(displayIndex)}/
                                {padTwo(collaboratorScope.totalReports)}
                              </span>

                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{entry.statusLabel}</span>
                              </span>
                            </div>

                            {/* Nome Oficial + Complementar */}
                            <div className="space-y-0.5">
                              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                                {entry.primaryName}
                              </h3>
                              {entry.complementaryName && (
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-snug">
                                  {entry.complementaryName}
                                </p>
                              )}
                              {showParticipantBadge && (
                                <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 pt-0.5 truncate">
                                  Colaborador: {entry.participantDisplayName}
                                </p>
                              )}
                            </div>

                            {/* Data de conclusão */}
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                <span>
                                  {entry.formattedDate}
                                  {entry.formattedTime ? ` às ${entry.formattedTime}` : ''}
                                </span>
                              </span>
                              {entry.attemptsCount > 1 && (
                                <span className="text-slate-400">
                                  · {entry.attemptsCount} aplicações
                                </span>
                              )}
                            </div>

                            {/* Miniexplicação recolhida inicialmente e expansível */}
                            <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                              <button
                                type="button"
                                onClick={() => toggleCardExplanation(entry.recordId)}
                                aria-expanded={isExplanationOpen}
                                className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                              >
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <Sparkles
                                    className="w-3.5 h-3.5 shrink-0"
                                    style={{ color: chapter.accentHex }}
                                  />
                                  <span className="truncate">
                                    {isExplanationOpen
                                      ? 'Ocultar explicação do instrumento'
                                      : 'O que este relatório avalia?'}
                                  </span>
                                </span>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                                    isExplanationOpen ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>

                              {isExplanationOpen && (
                                <div className="px-3 pb-3 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                  <p className="font-medium text-slate-800 dark:text-slate-100">
                                    {entry.explanation.shortSummary}
                                  </p>
                                  <p>{entry.explanation.expandedDescription}</p>
                                  {entry.explanation.whatItReveals.length > 0 && (
                                    <div className="space-y-1 pt-0.5">
                                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                        O que revela
                                      </div>
                                      <ul className="space-y-1 list-disc list-inside text-[11px] text-slate-600 dark:text-slate-300">
                                        {entry.explanation.whatItReveals.map((item, i) => (
                                          <li key={i}>{item}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Ação para abrir o relatório ORIGINAL */}
                          <button
                            type="button"
                            onClick={() => handleOpenEntry(entry)}
                            className="w-full py-2 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-[#F26522] dark:hover:bg-[#dc5618] text-white text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shadow-2xs"
                          >
                            <span>Abrir Relatório</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
