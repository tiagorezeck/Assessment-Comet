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
  syncInviteLinkToCloud,
  toggleInviteLinkActive,
} from '../auth/licensingStore';
import {
  ALL_DIMENSIONS_ORDER,
  AVAILABLE_TESTS,
  getTestDefinition,
} from '../tests/registry';
import { getPlatformSettings } from '../auth/settingsStore';
import { apiFetch, getCloudMetaSnapshot } from '../database/memoryCloudStore';
import { FONT } from '../../data/discData';
import {
  Building2,
  CheckCheck,
  Copy,
  CreditCard,
  Gift,
  Globe2,
  Infinity as InfinityIcon,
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
  Wallet,
} from 'lucide-react';

export type QuickLinksSubTab = 'catalog' | 'sent';

interface AdminQuickLinksPanelProps {
  companies: Company[];
  initialCompanyId?: string;
  initialSearch?: string;
  initialSubTab?: QuickLinksSubTab;
  onOpenNewCompanyModal: () => void;
  onOpenCompanyMatrix?: (companyId: string) => void;
  onOpenCompanyCollaborators?: (companyId: string) => void;
  onTestInviteUrl?: (url: string) => void;
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const parseBRLInput = (raw: string): number => {
  const cleaned = raw.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return 0;
  // Se tiver vírgula, assume formato BR (1.234,56)
  if (cleaned.includes(',')) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    const num = Number(normalized);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : 0;
};

export const AdminQuickLinksPanel: React.FC<AdminQuickLinksPanelProps> = ({
  companies,
  initialCompanyId,
  initialSearch = '',
  initialSubTab = 'catalog',
  onOpenNewCompanyModal,
  onOpenCompanyMatrix,
  onOpenCompanyCollaborators,
  onTestInviteUrl,
}) => {
  const [subTab, setSubTab] = useState<QuickLinksSubTab>(initialSubTab);
  const [targetMode, setTargetMode] = useState<'individual' | 'company'>(
    initialCompanyId ? 'company' : 'individual'
  );
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(
    initialCompanyId || companies[0]?.id || ''
  );
  const [groupLabel, setGroupLabel] = useState<string>('');
  const [directPaymentMode, setDirectPaymentMode] = useState<'free' | 'paid'>('free');
  const [directAmountInput, setDirectAmountInput] = useState<string>('30,00');
  const [directRecipientName, setDirectRecipientName] = useState<string>('');
  const [directPaymentNotes, setDirectPaymentNotes] = useState<string>('');
  const [linkAudience, setLinkAudience] = useState<'colaborador' | 'candidato'>('colaborador');
  const [linkJobTitle, setLinkJobTitle] = useState<string>('');
  const [linkRequirePhoto, setLinkRequirePhoto] = useState<boolean>(false);

  // Form da sub-aba "Links Avulsos Enviados"
  const [customTestId, setCustomTestId] = useState<string>('disc');
  const [sentFilter, setSentFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [sentSearch, setSentSearch] = useState<string>('');

  const [searchTerm, setSearchTerm] = useState<string>(initialSearch);
  const [dimFilter, setDimFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [copiedTestId, setCopiedTestId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [copiedDirectKey, setCopiedDirectKey] = useState<string | null>(null);
  const [lastGeneratedInfo, setLastGeneratedInfo] = useState<{
    testName: string;
    url: string;
    destinationLabel: string;
    paymentBadge?: string;
  } | null>(null);
  const [tick, setTick] = useState(0);

  const directAccessBaseUrl = useMemo(() => {
    const configured = getPlatformSettings().inviteBaseUrl?.trim();
    const raw = configured || (typeof window !== 'undefined' ? window.location.origin : '');
    return raw.replace(/\/+$/, '');
  }, [tick]);

  const cloudMeta = getCloudMetaSnapshot();
  const [dbDirectLinks, setDbDirectLinks] = useState<Array<{
    id: string;
    key: 'login' | 'empresa' | 'admin';
    label: string;
    role: string;
    baseUrl: string;
    url: string;
    active: boolean;
    updatedAt: string;
  }>>([]);
  const [directBaseUrlInput, setDirectBaseUrlInput] = useState<string>('');
  const [directDbLoading, setDirectDbLoading] = useState<boolean>(false);
  const [directDbSaving, setDirectDbSaving] = useState<boolean>(false);
  const [directDbBackend, setDirectDbBackend] = useState<'gas' | 'memory'>(
    cloudMeta.storageBackend === 'gas' ? 'gas' : 'memory'
  );
  const [directDbFeedback, setDirectDbFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fallbackDirectLinks = useMemo(
    () => [
      {
        id: 'direct_login_login',
        key: 'login' as const,
        label: 'Login Geral (Pessoal / Empresa / Admin)',
        role: 'pessoal',
        baseUrl: directAccessBaseUrl,
        url: `${directAccessBaseUrl}/?acesso=login`,
        active: true,
        updatedAt: '',
      },
      {
        id: 'direct_login_empresa',
        key: 'empresa' as const,
        label: 'Acesso Direto — Empresa',
        role: 'empresa',
        baseUrl: directAccessBaseUrl,
        url: `${directAccessBaseUrl}/?acesso=empresa`,
        active: true,
        updatedAt: '',
      },
      {
        id: 'direct_login_admin',
        key: 'admin' as const,
        label: 'Acesso Direto — Admin Master',
        role: 'admin',
        baseUrl: directAccessBaseUrl,
        url: `${directAccessBaseUrl}/?acesso=admin`,
        active: true,
        updatedAt: '',
      },
    ],
    [directAccessBaseUrl]
  );

  const directAccessLinks = dbDirectLinks.length > 0 ? dbDirectLinks : fallbackDirectLinks;

  const loadDirectLinksFromDb = React.useCallback(async () => {
    setDirectDbLoading(true);
    try {
      const res = await apiFetch('/api/admin/direct-links', { method: 'GET' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.links)) {
        setDbDirectLinks(data.links);
        setDirectBaseUrlInput(String(data.baseUrl || directAccessBaseUrl));
        if (data.storageBackend === 'gas' || data.storageBackend === 'memory') {
          setDirectDbBackend(data.storageBackend);
        }
      }
    } catch {
      // mantém fallback visual caso sem conexão momentânea
    } finally {
      setDirectDbLoading(false);
    }
  }, [directAccessBaseUrl]);

  React.useEffect(() => {
    void loadDirectLinksFromDb();
  }, [loadDirectLinksFromDb]);

  const handleSaveDirectLinksBaseUrl = async () => {
    setDirectDbSaving(true);
    setDirectDbFeedback(null);
    try {
      const res = await apiFetch('/api/admin/direct-links/save', {
        method: 'POST',
        body: JSON.stringify({ baseUrl: directBaseUrlInput.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.links)) {
        setDirectDbFeedback({
          type: 'err',
          text: data?.error || 'Não foi possível salvar os links no banco de dados.',
        });
        return;
      }
      setDbDirectLinks(data.links);
      setDirectBaseUrlInput(String(data.baseUrl || ''));
      if (data.storageBackend === 'gas' || data.storageBackend === 'memory') {
        setDirectDbBackend(data.storageBackend);
      }
      setDirectDbFeedback({
        type: 'ok',
        text: 'Links de login salvos no banco de dados!',
      });
      setTimeout(() => setDirectDbFeedback(null), 3200);
    } catch {
      setDirectDbFeedback({
        type: 'err',
        text: 'Erro de conexão ao salvar os links no banco de dados.',
      });
    } finally {
      setDirectDbSaving(false);
    }
  };

  const handleToggleDirectLoginLink = async (key: 'login' | 'empresa' | 'admin') => {
    setDirectDbSaving(true);
    setDirectDbFeedback(null);
    try {
      const res = await apiFetch('/api/admin/direct-links/toggle', {
        method: 'POST',
        body: JSON.stringify({ key }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.links)) {
        setDirectDbFeedback({
          type: 'err',
          text: data?.error || 'Erro ao alterar status do link de login.',
        });
        return;
      }
      setDbDirectLinks(data.links);
      setDirectDbFeedback({
        type: 'ok',
        text: 'Status atualizado no banco de dados!',
      });
      setTimeout(() => setDirectDbFeedback(null), 2600);
    } catch {
      setDirectDbFeedback({
        type: 'err',
        text: 'Erro de conexão ao atualizar status no banco.',
      });
    } finally {
      setDirectDbSaving(false);
    }
  };

  const handleCopyDirectAccess = async (key: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedDirectKey(key);
      setTimeout(() => setCopiedDirectKey(null), 2400);
    } catch {
      setLastGeneratedInfo({
        testName: 'Link de Acesso Direto',
        url,
        destinationLabel: 'Abre direto no login com e-mail e senha',
      });
    }
  };

  React.useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  React.useEffect(() => {
    if (initialCompanyId) {
      setTargetMode('company');
      setSelectedCompanyId(initialCompanyId);
      setSubTab('catalog');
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

  const directAdminLinks = useMemo(
    () =>
      inviteLinks
        .filter((l) => l.type === 'admin_free')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [inviteLinks]
  );

  const directStats = useMemo(() => {
    let activeCount = 0;
    let freeCount = 0;
    let paidCount = 0;
    let totalPaidAmount = 0;
    for (const l of directAdminLinks) {
      if (l.active) activeCount += 1;
      const amt = Number(l.amountPaid || 0);
      if (l.paymentMode === 'paid' && amt > 0) {
        paidCount += 1;
        totalPaidAmount += amt;
      } else {
        freeCount += 1;
      }
    }
    return { activeCount, freeCount, paidCount, totalPaidAmount };
  }, [directAdminLinks]);

  const filteredDirectLinks = useMemo(() => {
    const q = sentSearch.trim().toLowerCase();
    return directAdminLinks.filter((l) => {
      const amt = Number(l.amountPaid || 0);
      const isPaid = l.paymentMode === 'paid' && amt > 0;
      if (sentFilter === 'free' && isPaid) return false;
      if (sentFilter === 'paid' && !isPaid) return false;
      if (!q) return true;
      return (
        l.label.toLowerCase().includes(q) ||
        l.token.toLowerCase().includes(q) ||
        (l.recipientName || '').toLowerCase().includes(q) ||
        (l.paymentNotes || '').toLowerCase().includes(q) ||
        l.testIds.some((tid) => tid.toLowerCase().includes(q))
      );
    });
  }, [directAdminLinks, sentFilter, sentSearch]);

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

  const createOrReuseLinkForTest = (
    testId: string,
    testName: string,
    opts?: { forceNew?: boolean }
  ): InviteLink => {
    const customLabel = groupLabel.trim();

    if (targetMode === 'company' && selectedCompany && !opts?.forceNew) {
      return createCompanyTestInviteLink({
        companyId: selectedCompany.id,
        companyName: selectedCompany.name,
        testId,
        label: customLabel
          ? `${selectedCompany.name} — ${customLabel} (${testName})`
          : `${selectedCompany.name} — ${testName}${linkAudience === 'candidato' ? ` (Candidato${linkJobTitle.trim() ? `: ${linkJobTitle.trim()}` : ''})` : ''}`,
        audience: linkAudience,
        jobTitle: linkAudience === 'candidato' ? linkJobTitle.trim() || undefined : undefined,
        requirePhoto: linkRequirePhoto,
      });
    }

    const parsedAmount = parseBRLInput(directAmountInput);
    const isPaid = directPaymentMode === 'paid' && parsedAmount > 0;
    const recipient = directRecipientName.trim();
    const notes = directPaymentNotes.trim();

    if (!opts?.forceNew && !isPaid && !customLabel && !recipient && !notes && linkAudience === 'colaborador' && !linkRequirePhoto) {
      const existingFree = directAdminLinks.find(
        (l) =>
          l.active &&
          l.paymentMode !== 'paid' &&
          !l.amountPaid &&
          (l.audience || 'colaborador') === 'colaborador' &&
          !l.requirePhoto &&
          l.testIds.length === 1 &&
          l.testIds[0] === testId
      );
      if (existingFree) return existingFree;
    }

    const labelParts: string[] = [];
    if (customLabel) labelParts.push(customLabel);
    if (recipient) labelParts.push(recipient);
    labelParts.push(testName);
    if (linkAudience === 'candidato') labelParts.push(`Candidato${linkJobTitle.trim() ? `: ${linkJobTitle.trim()}` : ''}`);
    if (isPaid) labelParts.push(`Pago ${formatBRL(parsedAmount)}`);

    return createAdminFreeInviteLink({
      label: labelParts.join(' — '),
      testIds: [testId],
      maxUses: null,
      paymentMode: isPaid ? 'paid' : 'free',
      amountPaid: isPaid ? parsedAmount : undefined,
      recipientName: recipient || undefined,
      paymentNotes: notes || undefined,
      audience: linkAudience,
      jobTitle: linkAudience === 'candidato' ? linkJobTitle.trim() || undefined : undefined,
      requirePhoto: linkRequirePhoto,
    });
  };

  const handleGenerateAndCopy = async (testId: string, testName: string, forceNew = false) => {
    const link = createOrReuseLinkForTest(testId, testName, { forceNew });
    await syncInviteLinkToCloud(link);
    const url = buildInviteUrl(link);
    const isCompany = !forceNew && targetMode === 'company' && selectedCompany;
    const destinationLabel = isCompany ? selectedCompany.name : 'Link Direto do Admin (Sem limite)';
    const amt = Number(link.amountPaid || 0);
    const paymentBadge =
      isCompany
        ? undefined
        : link.paymentMode === 'paid' && amt > 0
        ? `Pago ${formatBRL(amt)}`
        : 'Gratuito';

    setLastGeneratedInfo({ testName, url, destinationLabel, paymentBadge });
    setTick((v) => v + 1);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTestId(testId);
      setTimeout(() => setCopiedTestId(null), 2400);
    } catch {
      // exibido no banner para cópia manual
    }
  };

  const handleCreateCustomStandaloneLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const def = getTestDefinition(customTestId);
    const testName = def?.name || customTestId.toUpperCase();
    await handleGenerateAndCopy(customTestId, testName, true);
    setDirectRecipientName('');
    setDirectPaymentNotes('');
  };

  const handleOpenInvitePreview = async (testId: string, testName: string) => {
    const link = createOrReuseLinkForTest(testId, testName);
    await syncInviteLinkToCloud(link);
    const url = buildInviteUrl(link);
    const amt = Number(link.amountPaid || 0);
    setLastGeneratedInfo({
      testName,
      url,
      destinationLabel:
        targetMode === 'company' && selectedCompany
          ? selectedCompany.name
          : 'Link Direto do Admin (Sem limite)',
      paymentBadge:
        targetMode === 'company'
          ? undefined
          : link.paymentMode === 'paid' && amt > 0
          ? `Pago ${formatBRL(amt)}`
          : 'Gratuito',
    });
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
      const amt = Number(link.amountPaid || 0);
      setLastGeneratedInfo({
        testName: link.label,
        url,
        destinationLabel: link.companyName || 'Link Direto do Admin (Sem limite)',
        paymentBadge: link.paymentMode === 'paid' && amt > 0 ? `Pago ${formatBRL(amt)}` : 'Gratuito',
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

  const parsedPreviewAmount = parseBRLInput(directAmountInput);

  return (
    <div className="space-y-6">
      {/* Acesso Direto em Outros Dispositivos — Persistido no Banco de Dados */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 style={{ fontFamily: FONT }} className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Link de Acesso Direto (Outro Dispositivo)</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Estes links ficam salvos no banco de dados e abrem direto no login com e-mail e senha. Nenhuma senha ou chave vai na URL.
            </p>
          </div>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border shrink-0 w-fit ${
              directDbBackend === 'gas'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800'
            }`}
          >
            {directDbLoading
              ? 'Sincronizando com o banco...'
              : directDbBackend === 'gas'
              ? 'Salvos no banco · Apps Script'
              : 'Salvos no banco (servidor)'}
          </span>
        </div>

        {/* Configuração do domínio salvo no banco */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="url"
            value={directBaseUrlInput}
            onChange={(e) => setDirectBaseUrlInput(e.target.value)}
            placeholder="https://assessment-comet.vercel.app"
            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs font-mono text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="button"
            disabled={directDbSaving}
            onClick={() => void handleSaveDirectLinksBaseUrl()}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
          >
            {directDbSaving ? 'Salvando...' : 'Salvar Domínio no Banco'}
          </button>
        </div>

        {directDbFeedback && (
          <div
            className={`px-3 py-2 rounded-xl border text-[11px] font-bold ${
              directDbFeedback.type === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            {directDbFeedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {directAccessLinks.map((item) => (
            <div
              key={item.key}
              className={`p-3 rounded-xl border flex flex-col justify-between gap-2.5 transition-colors ${
                item.active
                  ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80'
                  : 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60 opacity-80'
              }`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                    {item.label}
                  </div>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                      item.active
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                    }`}
                  >
                    {item.active ? 'Ativo' : 'Pausado'}
                  </span>
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate select-all">
                  {item.url}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyDirectAccess(item.key, item.url)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-900 dark:bg-white hover:opacity-90 text-white dark:text-slate-950 text-[11px] font-bold cursor-pointer inline-flex items-center justify-center gap-1.5 transition-opacity"
                >
                  {copiedDirectKey === item.key ? (
                    <>
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Link</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={directDbSaving}
                  onClick={() => void handleToggleDirectLoginLink(item.key)}
                  title={item.active ? 'Pausar este link de login no banco' : 'Reativar este link de login no banco'}
                  className="py-1.5 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer inline-flex items-center justify-center transition-colors disabled:opacity-50"
                >
                  {item.active ? (
                    <PauseCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <PlayCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navegação interna: Catálogo de 51 Testes vs Links Avulsos Enviados */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
        <button
          type="button"
          onClick={() => setSubTab('catalog')}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            subTab === 'catalog'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>Gerar Links ({AVAILABLE_TESTS.length} Testes)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('sent')}
          className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            subTab === 'sent'
              ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Gift className="w-3.5 h-3.5" />
          <span>Links Avulsos (Gratuitos &amp; Pagos)</span>
          <span className="font-mono tabular-nums opacity-75">{directAdminLinks.length}</span>
        </button>
      </div>

      {/* Confirmação do último link gerado (visível em ambas as abas) */}
      {lastGeneratedInfo && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70">
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex flex-wrap items-center gap-1.5">
              <CheckCheck className="w-4 h-4 shrink-0" />
              <span>
                Link pronto: {lastGeneratedInfo.testName} · {lastGeneratedInfo.destinationLabel}
              </span>
              {lastGeneratedInfo.paymentBadge && (
                <span className="px-2 py-0.5 rounded-md bg-emerald-700/15 dark:bg-emerald-400/20 font-mono text-[11px]">
                  {lastGeneratedInfo.paymentBadge}
                </span>
              )}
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

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* SUB-ABA 2: LINKS AVULSOS ENVIADOS (GRATUITOS & PAGOS, SEM LIMITE) */}
      {/* ════════════════════════════════════════════════════════════════ */}
      {subTab === 'sent' && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="text-xs font-semibold">Links Ativos</span>
                <InfinityIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {directStats.activeCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Sem limite de usos
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="text-xs font-semibold">Gratuitos</span>
                <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {directStats.freeCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Cortesias enviadas
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="text-xs font-semibold">Links Pagos</span>
                <CreditCard className="w-4 h-4 text-[#F26522]" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {directStats.paidCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Com valor registrado
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-1.5">
                <span className="text-xs font-semibold">Total Registrado</span>
                <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {formatBRL(directStats.totalPaidAmount)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Soma dos links pagos
              </div>
            </div>
          </div>

          {/* Formulário rápido para gerar novo link avulso (gratuito ou com valor pago) */}
          <form
            onSubmit={handleCreateCustomStandaloneLink}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 style={{ fontFamily: FONT }} className="text-lg font-bold text-slate-900 dark:text-white">
                  Novo Link Avulso (Gratuito ou Pago)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Links diretos do Admin são <strong>ilimitados (nunca ficam esgotados)</strong>. Se você cobrou um valor, ele aparece na abertura do teste (ex.: &ldquo;Pagou R$ 30,00&rdquo;).
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                <InfinityIcon className="w-4 h-4" />
                <span>Sem limite de usos</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Teste Liberado *
                </label>
                <select
                  value={customTestId}
                  onChange={(e) => setCustomTestId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                >
                  {AVAILABLE_TESTS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.shortName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Tipo de Liberação
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setDirectPaymentMode('free')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      directPaymentMode === 'free'
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>Gratuito</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDirectPaymentMode('paid')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      directPaymentMode === 'paid'
                        ? 'bg-white dark:bg-slate-900 text-[#F26522] shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Pago (R$)</span>
                  </button>
                </div>
              </div>

              <div className="md:col-span-3 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Valor Pago (R$)
                </label>
                <input
                  type="text"
                  disabled={directPaymentMode !== 'paid'}
                  value={directPaymentMode === 'paid' ? directAmountInput : '0,00'}
                  onChange={(e) => setDirectAmountInput(e.target.value)}
                  placeholder="30,00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-50 text-xs font-mono font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="md:col-span-5 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Nome da Pessoa / Destinatário (opcional)
                </label>
                <input
                  type="text"
                  value={directRecipientName}
                  onChange={(e) => setDirectRecipientName(e.target.value)}
                  placeholder="Ex: Maria Souza"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="md:col-span-4 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Observação / Forma de Pagamento (opcional)
                </label>
                <input
                  type="text"
                  value={directPaymentNotes}
                  onChange={(e) => setDirectPaymentNotes(e.target.value)}
                  placeholder="Ex: PIX confirmado / Cortesia aula"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Link2 className="w-4 h-4" />
                  <span>
                    {directPaymentMode === 'paid' && parsedPreviewAmount > 0
                      ? `Gerar (${formatBRL(parsedPreviewAmount)})`
                      : 'Gerar Link Gratuito'}
                  </span>
                </button>
              </div>
              <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 items-center">
                <div className="md:col-span-4 space-y-1">
                  <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Público do Link
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setLinkAudience('colaborador')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        linkAudience === 'colaborador'
                          ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Colaborador / Pessoa
                    </button>
                    <button
                      type="button"
                      onClick={() => setLinkAudience('candidato')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        linkAudience === 'candidato'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Candidato (Vaga)
                    </button>
                  </div>
                </div>

                {linkAudience === 'candidato' && (
                  <div className="md:col-span-4 space-y-1">
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      Vaga / Processo Seletivo (opcional)
                    </label>
                    <input
                      type="text"
                      value={linkJobTitle}
                      onChange={(e) => setLinkJobTitle(e.target.value)}
                      placeholder="Ex: Analista Comercial"
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                <label className={`${linkAudience === 'candidato' ? 'md:col-span-4' : 'md:col-span-8'} flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer`}>
                  <input
                    type="checkbox"
                    checked={linkRequirePhoto}
                    onChange={(e) => setLinkRequirePhoto(e.target.checked)}
                    className="accent-[#F26522]"
                  />
                  <span className="text-[11px] leading-snug text-slate-700 dark:text-slate-200">
                    <strong>Exigir foto antes do teste</strong>{' '}
                    <span className="text-slate-500 dark:text-slate-400">
                      (se desmarcado, o campo nem aparece no cadastro)
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </form>

          {/* Filtros + Tabela de Links Avulsos */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={sentSearch}
                  onChange={(e) => setSentSearch(e.target.value)}
                  placeholder="Buscar por pessoa, teste ou código..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
                {(['all', 'free', 'paid'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSentFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      sentFilter === f
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {f === 'all' ? 'Todos' : f === 'free' ? 'Gratuitos' : 'Pagos'}
                  </button>
                ))}
              </div>
            </div>

            {filteredDirectLinks.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Nenhum link avulso encontrado ainda. Use o formulário acima para enviar um teste gratuito ou com valor pago registrado.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3 px-4">Teste / Identificação</th>
                      <th className="py-3 px-3">Destinatário</th>
                      <th className="py-3 px-3">Modalidade</th>
                      <th className="py-3 px-3">Usos</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {filteredDirectLinks.map((link) => {
                      const amt = Number(link.amountPaid || 0);
                      const isPaid = link.paymentMode === 'paid' && amt > 0;
                      const isCopied = copiedLinkId === link.id;
                      return (
                        <tr key={link.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 dark:text-white leading-snug">
                              {link.label}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                              {link.testIds.map((t) => t.toUpperCase()).join(', ')} · {link.token}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                            <div>{link.recipientName || 'Qualquer pessoa com o link'}</div>
                            {link.paymentNotes && (
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {link.paymentNotes}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {isPaid ? (
                              <span className="inline-flex items-center gap-1.5 font-bold font-mono tabular-nums text-[#c94e14] dark:text-orange-300">
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Pagou {formatBRL(amt)}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400">
                                <Gift className="w-3.5 h-3.5" />
                                <span>Gratuito</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {link.usedCount} · Ilimitado
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <span
                              className={
                                link.active
                                  ? 'font-bold text-emerald-700 dark:text-emerald-400'
                                  : 'font-bold text-rose-600 dark:text-rose-400'
                              }
                            >
                              {link.active ? 'Ativo' : 'Pausado'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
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
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════ */}
      {/* SUB-ABA 1: CATÁLOGO RÁPIDO DE TODOS OS 51 TESTES                */}
      {/* ════════════════════════════════════════════════════════════════ */}
      {subTab === 'catalog' && (
        <>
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
                  Envie links diretos do Admin (<strong>gratuitos ou com valor pago registrado, sem limite</strong>) ou vinculados a uma <strong>empresa / instituição</strong>.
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
                    Cobrança do Link Individual (Sem limite)
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0">
                      <button
                        type="button"
                        onClick={() => setDirectPaymentMode('free')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          directPaymentMode === 'free'
                            ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Gratuito
                      </button>
                      <button
                        type="button"
                        onClick={() => setDirectPaymentMode('paid')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          directPaymentMode === 'paid'
                            ? 'bg-white dark:bg-slate-900 text-[#F26522] shadow-xs'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Pago
                      </button>
                    </div>
                    {directPaymentMode === 'paid' && (
                      <input
                        type="text"
                        value={directAmountInput}
                        onChange={(e) => setDirectAmountInput(e.target.value)}
                        placeholder="R$ 30,00"
                        aria-label="Valor pago em reais"
                        className="w-full min-w-[90px] px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white"
                      />
                    )}
                  </div>
                </div>
              )}

              <div className="lg:col-span-4 space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {targetMode === 'individual'
                    ? 'Nome / Rótulo (opcional)'
                    : 'Identificação / Turma (opcional)'}
                </label>
                <input
                  type="text"
                  value={targetMode === 'individual' ? directRecipientName : groupLabel}
                  onChange={(e) =>
                    targetMode === 'individual'
                      ? setDirectRecipientName(e.target.value)
                      : setGroupLabel(e.target.value)
                  }
                  placeholder={
                    targetMode === 'individual'
                      ? 'Ex: João Silva (PIX R$ 30)'
                      : 'Ex: Turma 3º Ano A ou Seleção 2026'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800 items-center">
                <div className="md:col-span-4 space-y-1">
                  <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    Este link é para:
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setLinkAudience('colaborador')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        linkAudience === 'colaborador'
                          ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Colaborador
                    </button>
                    <button
                      type="button"
                      onClick={() => setLinkAudience('candidato')}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        linkAudience === 'candidato'
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Candidato (Vaga)
                    </button>
                  </div>
                </div>

                {linkAudience === 'candidato' && (
                  <div className="md:col-span-4 space-y-1">
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300">
                      Vaga / Processo Seletivo (opcional)
                    </label>
                    <input
                      type="text"
                      value={linkJobTitle}
                      onChange={(e) => setLinkJobTitle(e.target.value)}
                      placeholder="Ex: Assistente Administrativo"
                      className="w-full px-3 py-2 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                )}

                <label className={`${linkAudience === 'candidato' ? 'md:col-span-4' : 'md:col-span-8'} flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer`}>
                  <input
                    type="checkbox"
                    checked={linkRequirePhoto}
                    onChange={(e) => setLinkRequirePhoto(e.target.checked)}
                    className="accent-[#F26522]"
                  />
                  <span className="text-[11px] leading-snug text-slate-700 dark:text-slate-200">
                    <strong>Exigir foto obrigatória antes do teste</strong>{' '}
                    <span className="text-slate-500 dark:text-slate-400">
                      (se desmarcado, o campo de foto fica oculto no cadastro)
                    </span>
                  </span>
                </label>
              </div>
            </div>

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

          {/* Catálogo em LISTA */}
          {viewMode === 'list' ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-4">Teste</th>
                    <th className="py-3 px-3">Sigla</th>
                    <th className="py-3 px-3">Dimensão</th>
                    <th className="py-3 px-3">Duração</th>
                    <th className="py-3 px-3">Preço Loja</th>
                    <th className="py-3 px-4 text-right">Link Rápido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {visibleTests.map((test) => {
                    const rule = rulesMap.get(test.id);
                    const isFree = rule?.accessMode === 'free';
                    const priceLabel = rule ? formatBRL(rule.standalonePrice) : '—';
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
                                  <span>
                                    {targetMode === 'individual' &&
                                    directPaymentMode === 'paid' &&
                                    parsedPreviewAmount > 0
                                      ? `Link (${formatBRL(parsedPreviewAmount)})`
                                      : 'Copiar Link'}
                                  </span>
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
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {visibleTests.map((test) => {
                const rule = rulesMap.get(test.id);
                const isFree = rule?.accessMode === 'free';
                const priceLabel = rule ? formatBRL(rule.standalonePrice) : '—';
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
        </>
      )}
    </div>
  );
};
