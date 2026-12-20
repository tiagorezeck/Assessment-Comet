import React, { useMemo, useState } from 'react';
import { Company, InviteLink } from '../../types/auth';
import {
  buildInviteUrl,
  createAdminFreeInviteLink,
  createCompanyTestInviteLink,
  deleteInviteLink,
  getInviteLinks,
  getTestReleaseRules,
  LICENSING_EVENT,
  toggleInviteLinkActive,
} from '../auth/licensingStore';
import {
  ALL_DIMENSIONS_ORDER,
  AVAILABLE_TESTS,
} from '../tests/registry';
import { FONT } from '../../data/discData';
import {
  Building2,
  CheckCheck,
  Copy,
  Globe2,
  LayoutGrid,
  Link2,
  List,
  Lock,
  PauseCircle,
  Play,
  PlayCircle,
  Plus,
  Search,
  Trash2,
  Unlock,
  Users,
  BarChart3,
} from 'lucide-react';

interface AdminQuickLinksPanelProps {
  companies: Company[];
  initialCompanyId?: string;
  initialSearch?: string;
  onOpenNewCompanyModal: () => void;
  onOpenCompanyMatrix?: (companyId: string) => void;
  onOpenCompanyCollaborators?: (companyId: string) => void;
  onTestInviteUrl?: (url: string) => void;
}

export const AdminQuickLinksPanel: React.FC<AdminQuickLinksPanelProps> = ({
  companies,
  initialCompanyId,
  initialSearch = '',
  onOpenNewCompanyModal,
  onOpenCompanyMatrix,
  onOpenCompanyCollaborators,
  onTestInviteUrl,
}) => {
  const [targetMode, setTargetMode] = useState<'individual' | 'company'>(
    initialCompanyId ? 'company' : 'individual'
  );
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(
    initialCompanyId || companies[0]?.id || ''
  );
  const [groupLabel, setGroupLabel] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [dimFilter, setDimFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [copiedTestId, setCopiedTestId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [lastGeneratedInfo, setLastGeneratedInfo] = useState<{
    testName: string;
    url: string;
    destinationLabel: string;
  } | null>(null);
  const [tick, setTick] = useState(0);

  React.useEffect(() => {
    if (initialCompanyId) {
      setTargetMode('company');
      setSelectedCompanyId(initialCompanyId);
    }
  }, [initialCompanyId]);

  React.useEffect(() => {
    if (initialSearch) {
      setSearchTerm(initialSearch);
    }
  }, [initialSearch]);

  React.useEffect(() => {
    if (!selectedCompanyId && companies.length > 0) {
      setSelectedCompanyId(companies[0].id);
    }
  }, [companies, selectedCompanyId]);

  React.useEffect(() => {
    const sync = () => setTick((v) => v + 1);
    window.addEventListener(LICENSING_EVENT, sync);
    return () => window.removeEventListener(LICENSING_EVENT, sync);
  }, []);

  const releaseRules = useMemo(() => getTestReleaseRules(), [tick]);
  const rulesMap = useMemo(
    () => new Map(releaseRules.map((r) => [r.testId, r])),
    [releaseRules]
  );
  const inviteLinks = useMemo(() => getInviteLinks(), [tick]);

  const selectedCompany = useMemo(
    () => companies.find((c) => c.id === selectedCompanyId),
    [companies, selectedCompanyId]
  );

  const visibleTests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return AVAILABLE_TESTS.filter((t) => {
      if (dimFilter !== 'all' && t.dimensionId !== dimFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.dimensionName.toLowerCase().includes(q)
      );
    });
  }, [searchTerm, dimFilter]);

  const recentLinks = useMemo(() => {
    const sorted = [...inviteLinks].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (targetMode === 'company' && selectedCompany) {
      return sorted.filter(
        (l) => l.type === 'company' && l.companyId === selectedCompany.id
      );
    }
    return sorted.slice(0, 12);
  }, [inviteLinks, targetMode, selectedCompany]);

  const createOrReuseLinkForTest = (testId: string, testName: string): InviteLink => {
    const customLabel = groupLabel.trim();

    if (targetMode === 'company' && selectedCompany) {
      return createCompanyTestInviteLink({
        companyId: selectedCompany.id,
        companyName: selectedCompany.name,
        testId,
        label: customLabel
          ? `${selectedCompany.name} — ${customLabel} (${testName})`
          : `${selectedCompany.name} — ${testName}`,
      });
    }

    const existingIndividual = inviteLinks.find(
      (l) =>
        l.type === 'admin_free' &&
        l.active &&
        l.testIds.length === 1 &&
        l.testIds[0] === testId &&
        (!customLabel || l.label.toLowerCase().includes(customLabel.toLowerCase()))
    );
    if (existingIndividual && !customLabel) {
      return existingIndividual;
    }

    return createAdminFreeInviteLink({
      label: customLabel
        ? `${customLabel} — ${testName}`
        : `Link Rápido Individual — ${testName}`,
      testIds: [testId],
      maxUses: null,
    });
  };

  const handleGenerateAndCopy = async (testId: string, testName: string) => {
    const link = createOrReuseLinkForTest(testId, testName);
    const url = buildInviteUrl(link);
    const destinationLabel =
      targetMode === 'company' && selectedCompany
        ? selectedCompany.name
        : 'Individual / Livre';
    setLastGeneratedInfo({ testName, url, destinationLabel });
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTestId(testId);
      setTimeout(() => setCopiedTestId(null), 2400);
    } catch {
      // mantém exibido no banner abaixo para cópia manual
    }
  };

  const handleOpenInvitePreview = (testId: string, testName: string) => {
    const link = createOrReuseLinkForTest(testId, testName);
    const url = buildInviteUrl(link);
    const destinationLabel =
      targetMode === 'company' && selectedCompany
        ? selectedCompany.name
        : 'Individual / Livre';
    setLastGeneratedInfo({ testName, url, destinationLabel });
    if (onTestInviteUrl) {
      onTestInviteUrl(url);
    }
  };

  const handleCopyExistingLink = async (link: InviteLink) => {
    const url = buildInviteUrl(link);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLinkId(link.id);
      setTimeout(() => setCopiedLinkId(null), 2400);
    } catch {
      setLastGeneratedInfo({
        testName: link.label,
        url,
        destinationLabel: link.companyName || 'Individual / Livre',
      });
    }
  };

  const handleToggleLink = (linkId: string) => {
    toggleInviteLinkActive(linkId);
    setTick((v) => v + 1);
  };

  const handleDeleteLink = (linkId: string) => {
    deleteInviteLink(linkId);
    setTick((v) => v + 1);
  };

  return (
    <div className="space-y-6">
      {/* Bloco de configuração rápida do destino dos links */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2
              style={{ fontFamily: FONT }}
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
            >
              Gerador Rápido de Links (Todos os {AVAILABLE_TESTS.length} Testes)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Escolha se o link será <strong>individual</strong> ou vinculado a uma{' '}
              <strong>empresa / instituição</strong> (escola, turma, clínica ou organização).
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenNewCompanyModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white hover:opacity-90 text-white dark:text-slate-950 font-bold text-xs transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Empresa / Instituição</span>
          </button>
        </div>

        {/* Seletor de Destino + Campo de Turma/Grupo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="lg:col-span-4 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Destino do Link
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setTargetMode('individual')}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  targetMode === 'individual'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5 shrink-0" />
                <span>Individual</span>
              </button>
              <button
                type="button"
                onClick={() => setTargetMode('company')}
                className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  targetMode === 'company'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span>Empresa / Escola</span>
              </button>
            </div>
          </div>

          {targetMode === 'company' ? (
            <div className="lg:col-span-4 space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Empresa / Instituição Selecionada
              </label>
              {companies.length > 0 ? (
                <select
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.accessCode})
                    </option>
                  ))}
                </select>
              ) : (
                <button
                  type="button"
                  onClick={onOpenNewCompanyModal}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-bold text-[#F26522] hover:bg-orange-50 dark:hover:bg-orange-950/20 cursor-pointer transition-colors text-left"
                >
                  + Cadastre a primeira empresa ou escola
                </button>
              )}
            </div>
          ) : (
            <div className="lg:col-span-4 space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Modo Individual Ativo
              </label>
              <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300">
                Cada pessoa responde com acesso liberado e relatório próprio.
              </div>
            </div>
          )}

          <div className="lg:col-span-4 space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Identificação / Turma (opcional)
            </label>
            <input
              type="text"
              value={groupLabel}
              onChange={(e) => setGroupLabel(e.target.value)}
              placeholder="Ex: Turma 3º Ano A ou Seleção 2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Atalhos administrativos diretos da empresa/instituição selecionada */}
        {targetMode === 'company' && selectedCompany && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2.5 text-xs">
              <Building2 className="w-4 h-4 text-[#F26522] shrink-0" />
              <span className="font-bold text-slate-900 dark:text-white">
                {selectedCompany.name}
              </span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                · {selectedCompany.accessCode}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {onOpenCompanyCollaborators && (
                <button
                  type="button"
                  onClick={() => onOpenCompanyCollaborators(selectedCompany.id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Ver Participantes</span>
                </button>
              )}
              {onOpenCompanyMatrix && (
                <button
                  type="button"
                  onClick={() => onOpenCompanyMatrix(selectedCompany.id)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Ver Matriz</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Confirmação do último link gerado */}
        {lastGeneratedInfo && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70">
            <div className="min-w-0 space-y-0.5">
              <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCheck className="w-4 h-4 shrink-0" />
                <span>
                  Link pronto: {lastGeneratedInfo.testName} · {lastGeneratedInfo.destinationLabel}
                </span>
              </div>
              <div className="text-[11px] font-mono text-emerald-900 dark:text-emerald-200 truncate select-all">
                {lastGeneratedInfo.url}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(lastGeneratedInfo.url);
                  } catch {
                    // ignore
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar</span>
              </button>
              {onTestInviteUrl && (
                <button
                  type="button"
                  onClick={() => onTestInviteUrl(lastGeneratedInfo.url)}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Abrir Prévia</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Barra de busca, dimensão e alternância Lista / Grade */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar teste por nome, sigla ou dimensão..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <select
            value={dimFilter}
            onChange={(e) => setDimFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <option value="all">Todas as Dimensões ({AVAILABLE_TESTS.length})</option>
            {ALL_DIMENSIONS_ORDER.map((dim) => (
              <option key={dim.id} value={dim.id}>
                {dim.name}
              </option>
            ))}
          </select>

          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {visibleTests.length} {visibleTests.length === 1 ? 'teste' : 'testes'}
          </span>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            title="Visualizar em lista"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Lista</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            title="Visualizar em grade"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Grade</span>
          </button>
        </div>
      </div>

      {/* Catálogo de Links Rápidos — Modo LISTA */}
      {viewMode === 'list' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">Teste</th>
                <th className="py-3 px-3">Sigla</th>
                <th className="py-3 px-3">Dimensão</th>
                <th className="py-3 px-3">Duração</th>
                <th className="py-3 px-3">Acesso</th>
                <th className="py-3 px-4 text-right">Link Rápido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {visibleTests.map((test) => {
                const rule = rulesMap.get(test.id);
                const isFree = rule?.accessMode === 'free';
                const priceLabel = rule
                  ? new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    }).format(rule.standalonePrice)
                  : '—';
                const isCopied = copiedTestId === test.id;
                const companyDisabled = targetMode === 'company' && !selectedCompany;

                return (
                  <tr
                    key={test.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white leading-snug">
                        {test.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 max-w-md mt-0.5">
                        {test.description}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {test.shortName}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {test.dimensionName}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      ~{test.estimatedMinutes} min
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                        {isFree ? (
                          <>
                            <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Gratuito</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span className="font-mono tabular-nums">{priceLabel}</span>
                          </>
                        )}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={companyDisabled}
                          onClick={() => handleGenerateAndCopy(test.id, test.name)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isCopied
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#F26522] hover:bg-[#d95517] text-white'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <CheckCheck className="w-3.5 h-3.5" />
                              <span>Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar Link</span>
                            </>
                          )}
                        </button>
                        {onTestInviteUrl && (
                          <button
                            type="button"
                            disabled={companyDisabled}
                            onClick={() => handleOpenInvitePreview(test.id, test.name)}
                            title="Abrir prévia do link"
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Abrir</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Catálogo de Links Rápidos — Modo GRADE */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleTests.map((test) => {
            const rule = rulesMap.get(test.id);
            const isFree = rule?.accessMode === 'free';
            const priceLabel = rule
              ? new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                }).format(rule.standalonePrice)
              : '—';
            const isCopied = copiedTestId === test.id;
            const companyDisabled = targetMode === 'company' && !selectedCompany;

            return (
              <div
                key={test.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {test.dimensionName} · <span className="font-mono">~{test.estimatedMinutes} min</span>
                    </span>
                    <span className="font-mono font-bold text-slate-400">{test.shortName}</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white leading-snug">
                    {test.name}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {test.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {isFree ? (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Gratuito</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span className="font-mono tabular-nums">{priceLabel}</span>
                      </>
                    )}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={companyDisabled}
                      onClick={() => handleGenerateAndCopy(test.id, test.name)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#F26522] hover:bg-[#d95517] text-white'
                      }`}
                    >
                      {isCopied ? <CheckCheck className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                      <span>{isCopied ? 'Copiado!' : 'Copiar Link'}</span>
                    </button>
                    {onTestInviteUrl && (
                      <button
                        type="button"
                        disabled={companyDisabled}
                        onClick={() => handleOpenInvitePreview(test.id, test.name)}
                        title="Abrir prévia"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-40"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Histórico compacto dos links criados */}
      {recentLinks.length > 0 && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                {targetMode === 'company' && selectedCompany
                  ? `Links Criados — ${selectedCompany.name}`
                  : 'Links Recentes Criados pelo Admin'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gerencie, copie, pause ou remova links enviados.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-bold text-slate-500 dark:text-slate-400">
              {recentLinks.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentLinks.map((link) => {
              const isCopied = copiedLinkId === link.id;
              return (
                <div
                  key={link.id}
                  className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {link.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span>{link.companyName || 'Individual / Livre'}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {link.usedCount} uso(s)
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          link.active
                            ? 'font-bold text-emerald-700 dark:text-emerald-400'
                            : 'font-bold text-rose-600 dark:text-rose-400'
                        }
                      >
                        {link.active ? 'Ativo' : 'Pausado'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyExistingLink(link)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {isCopied ? (
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                      <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                    </button>
                    {onTestInviteUrl && (
                      <button
                        type="button"
                        onClick={() => onTestInviteUrl(buildInviteUrl(link))}
                        title="Abrir prévia"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleLink(link.id)}
                      title={link.active ? 'Pausar link' : 'Reativar link'}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                    >
                      {link.active ? (
                        <PauseCircle className="w-3.5 h-3.5" />
                      ) : (
                        <PlayCircle className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLink(link.id)}
                      title="Excluir link"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
