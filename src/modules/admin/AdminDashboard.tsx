import React, { useEffect, useMemo, useState } from 'react';
import { AuthUser, Company, CompletedTestRecord } from '../../types/auth';
import {
  AUTH_STORE_EVENT,
  deleteCompletedTest,
  getStoredCompanies,
  getStoredTests,
  saveCompany,
  saveCompletedTest,
} from '../auth/authStore';
import {
  buildInviteUrl,
  createCompanyTestInviteLink,
  getAllCompanyLedgers,
  getInviteLinks,
  getTestReleaseRules,
  LICENSING_EVENT,
} from '../auth/licensingStore';
import {
  ALL_DIMENSIONS_ORDER,
  AVAILABLE_TESTS,
  CORE_TESTS,
  getOfficialTestDisplayName,
  getTestDefinition,
} from '../tests/registry';
import {
  computeCompanyAnalytics,
  getCollaboratorCanonicalKey,
} from '../interrelations/multiTestEnricher';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { TeamMatrixView } from '../../components/team/TeamMatrixView';
import { CollaboratorsListCard } from '../../components/team/CollaboratorsListCard';
import { InterrelationsTab } from '../interrelations/InterrelationsTab';
import { LeadershipDiagnosis } from '../../components/team/LeadershipDiagnosis';
import { AdminLicensingPanel } from './AdminLicensingPanel';
import { AdminUsersPanel } from './AdminUsersPanel';
import { AdminFinancialPanel } from './AdminFinancialPanel';
import { AdminSettingsPanel } from './AdminSettingsPanel';
import { AdminDatabasePanel } from './AdminDatabasePanel';
import { AdminQuickLinksPanel, QuickLinksSubTab } from './AdminQuickLinksPanel';
import { scrollPageToTop } from '../../utils/scrollTop';
import {
  createAdminDemoLink,
  deleteAdminDemoLink,
  DEMO_SESSION_EVENT,
  DemoTokenRecord,
  getAdminDemoLinks,
  revokeAdminDemoLink,
} from '../auth/demoSessionStore';
import {
  Building2,
  Users,
  FileCheck2,
  ExternalLink,
  Search,
  Plus,
  Layers,
  Copy,
  CheckCheck,
  Sparkles,
  GitFork,
  Crown,
  Sliders,
  UserCog,
  Wallet,
  Settings,
  Menu,
  X,
  ClipboardList,
  PanelLeftClose,
  PanelLeftOpen,
  Trash2,
  Play,
  Lock,
  Unlock,
  CreditCard,
  Share2,
  Clock,
  Ban,
  Database,
  Smartphone,
  Link2,
  List,
  LayoutGrid,
} from 'lucide-react';
import { WorkspaceSyncPanel } from '../../components/pwa/WorkspaceSyncPanel';
import {
  IanNavigationContext,
  IanWorkspace,
  clearIanLiveBridge,
  registerIanLiveBridge,
} from '../ian';

export type AdminSectionId =
  | 'matrix'
  | 'collaborators'
  | 'interrelations'
  | 'leaders'
  | 'tests'
  | 'companies'
  | 'quickLinks'
  | 'standaloneLinks'
  | 'testModules'
  | 'licensing'
  | 'users'
  | 'financial'
  | 'database'
  | 'leads'
  | 'settings';

interface AdminDashboardProps {
  currentUser: AuthUser;
  onViewReport: (record: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
  onStartTest: (companyId?: string) => void;
  onTestInviteUrl?: (url: string) => void;
  hideIan?: boolean;
}

interface SidebarNavGroup {
  groupLabel: string;
  items: {
    id: AdminSectionId;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onViewReport,
  onStartTest,
  onTestInviteUrl,
  hideIan = false,
}) => {
  const [activeTab, setActiveTab] = useState<AdminSectionId>('collaborators');
  const bridgeHandlersRef = React.useRef<{
    onViewReport: AdminDashboardProps['onViewReport'];
    onOpenPdi: (rec?: CompletedTestRecord) => void;
    onNavigateSection: (sec: string) => void;
    onLaunchTest: (tid: string) => void;
  } | null>(null);

  useEffect(() => {
    if (!hideIan) return;
    const area: IanNavigationContext['area'] =
      activeTab === 'matrix'
        ? 'company_matrix'
        : activeTab === 'interrelations'
        ? 'company_interrelations'
        : activeTab === 'leaders'
        ? 'company_leaders'
        : 'admin';
    registerIanLiveBridge({
      source: 'admin',
      navigationContext: {
        area,
        pageLabel: `Administração · ${activeTab}`,
      },
      onViewReport: (rec, opts) => bridgeHandlersRef.current?.onViewReport(rec, opts),
      onOpenPdi: (rec) => bridgeHandlersRef.current?.onOpenPdi(rec),
      onNavigateSection: (sec) => bridgeHandlersRef.current?.onNavigateSection(sec),
      onLaunchTest: (tid) => bridgeHandlersRef.current?.onLaunchTest(tid),
    });
  }, [hideIan, activeTab]);

  useEffect(() => {
    if (!hideIan) return;
    return () => clearIanLiveBridge('admin');
  }, [hideIan]);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const isSidebarExpanded = sidebarPinned || isSidebarHovered;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [matrixCompanyId, setMatrixCompanyId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState('all');
  const [copiedCompanyId, setCopiedCompanyId] = useState<string | null>(null);
  const [moduleSearch, setModuleSearch] = useState('');
  const [moduleDimFilter, setModuleDimFilter] = useState<string>('all');
  const [moduleViewMode, setModuleViewMode] = useState<'list' | 'grid'>('list');
  const [quickLinksCompanyId, setQuickLinksCompanyId] = useState<string | undefined>(undefined);
  const [quickLinksSearch, setQuickLinksSearch] = useState<string>('');
  const [quickLinksSubTab, setQuickLinksSubTab] = useState<QuickLinksSubTab>('catalog');

  // Deep-link context into AdminLicensingPanel
  const [licensingInitialSubTab, setLicensingInitialSubTab] = useState<
    'rules' | 'lead_packages' | 'company_plans' | 'free_links' | undefined
  >(undefined);
  const [licensingInitialCompanyId, setLicensingInitialCompanyId] = useState<string | undefined>(
    undefined
  );

  // New company form modal state
  const [showNewCompanyModal, setShowNewCompanyModal] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyCnpj, setNewCompanyCnpj] = useState('');
  const [newCompanyCode, setNewCompanyCode] = useState('');

  const [companies, setCompanies] = useState<Company[]>(getStoredCompanies());
  const [tests, setTests] = useState<CompletedTestRecord[]>(getStoredTests());
  const [licensingTick, setLicensingTick] = useState(0);

  // Admin-only Temporary Demo Links modal state
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoLinks, setDemoLinks] = useState<DemoTokenRecord[]>(() => getAdminDemoLinks());
  const [demoLabel, setDemoLabel] = useState('Apresentação Comercial — Perfil Carlos');
  const [demoHours, setDemoHours] = useState<number>(24);
  const [copiedDemoId, setCopiedDemoId] = useState<string | null>(null);

  useEffect(() => {
    const syncLicensing = () => setLicensingTick((v) => v + 1);
    const syncStorage = () => {
      setCompanies(getStoredCompanies());
      setTests(getStoredTests());
      setLicensingTick((v) => v + 1);
    };
    const syncDemoLinks = () => setDemoLinks(getAdminDemoLinks());
    window.addEventListener(LICENSING_EVENT, syncLicensing);
    window.addEventListener(AUTH_STORE_EVENT, syncStorage);
    window.addEventListener(DEMO_SESSION_EVENT, syncDemoLinks);
    window.addEventListener('storage', syncStorage);
    return () => {
      window.removeEventListener(LICENSING_EVENT, syncLicensing);
      window.removeEventListener(AUTH_STORE_EVENT, syncStorage);
      window.removeEventListener(DEMO_SESSION_EVENT, syncDemoLinks);
      window.removeEventListener('storage', syncStorage);
    };
  }, []);

  const handleGenerateDemoLink = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = createAdminDemoLink(demoHours, demoLabel);
    setDemoLinks(getAdminDemoLinks());
    try {
      navigator.clipboard.writeText(rec.url);
      setCopiedDemoId(rec.id);
      setTimeout(() => setCopiedDemoId(null), 2500);
    } catch {
      // ignore
    }
  };

  const handleCopyDemoLink = async (rec: DemoTokenRecord) => {
    try {
      await navigator.clipboard.writeText(rec.url);
      setCopiedDemoId(rec.id);
      setTimeout(() => setCopiedDemoId(null), 2500);
    } catch {
      // ignore
    }
  };

  const openLicensingSection = (
    subTab: 'rules' | 'lead_packages' | 'company_plans' | 'free_links',
    companyId?: string
  ) => {
    setLicensingInitialSubTab(subTab);
    setLicensingInitialCompanyId(companyId);
    setActiveTab('licensing');
    setMobileMenuOpen(false);
    scrollPageToTop();
  };

  const openQuickLinks = (options?: { companyId?: string; search?: string; subTab?: QuickLinksSubTab }) => {
    setQuickLinksCompanyId(options?.companyId);
    setQuickLinksSearch(options?.search || '');
    setQuickLinksSubTab(options?.subTab || 'catalog');
    setActiveTab(options?.subTab === 'sent' ? 'standaloneLinks' : 'quickLinks');
    setMobileMenuOpen(false);
    scrollPageToTop();
  };

  const handleCreateCompany = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCompanyName.trim()) return;

    const id = `empresa_${Date.now()}`;
    const code = (newCompanyCode || newCompanyName.slice(0, 4).toUpperCase() + '-2026').trim();
    const newComp: Company = {
      id,
      name: newCompanyName.trim(),
      cnpj: newCompanyCnpj.trim() || undefined,
      accessCode: code,
      departmentList: ['Geral', 'Operações', 'Comercial'],
      createdAt: new Date().toISOString(),
    };

    const updated = saveCompany(newComp);
    setCompanies(updated);
    setNewCompanyName('');
    setNewCompanyCnpj('');
    setNewCompanyCode('');
    setShowNewCompanyModal(false);
  };

  const getCleanDiscInviteUrl = (comp: Company): string => {
    const link = createCompanyTestInviteLink({
      companyId: comp.id,
      companyName: comp.name,
      testId: 'disc',
      label: `${comp.name} — Avaliação DISC`,
    });
    return buildInviteUrl(link);
  };

  const handleCopyLink = async (comp: Company) => {
    const link = getCleanDiscInviteUrl(comp);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedCompanyId(comp.id);
      setTimeout(() => setCopiedCompanyId(null), 2500);
    } catch {
      // fallback
    }
  };

  const handleAddMember = (newMember: CompletedTestRecord) => {
    const targetComp = companies.find((c) => c.id === matrixCompanyId);
    const withCompany: CompletedTestRecord = {
      ...newMember,
      companyId: matrixCompanyId !== 'all' ? targetComp?.id : undefined,
      companyName: matrixCompanyId !== 'all' ? targetComp?.name : undefined,
    };
    const updated = saveCompletedTest(withCompany);
    setTests(updated);
  };

  const handleDeleteMember = (memberId: string) => {
    const updated = deleteCompletedTest(memberId);
    setTests(updated);
  };

  const filteredTests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return tests.filter((t) => {
      const def = getTestDefinition(t.testType || 'disc');
      const matchesSearch =
        !q ||
        t.participantName.toLowerCase().includes(q) ||
        (t.participantEmail && t.participantEmail.toLowerCase().includes(q)) ||
        (t.companyName && t.companyName.toLowerCase().includes(q)) ||
        (t.testTitle && t.testTitle.toLowerCase().includes(q)) ||
        (def?.shortName && def.shortName.toLowerCase().includes(q));
      const matchesCompany =
        selectedCompanyFilter === 'all' ||
        (selectedCompanyFilter === 'pessoal' && !t.companyId) ||
        t.companyId === selectedCompanyFilter;
      return matchesSearch && matchesCompany;
    });
  }, [tests, searchTerm, selectedCompanyFilter]);

  const matrixMembers = useMemo(
    () => (matrixCompanyId === 'all' ? tests : tests.filter((t) => t.companyId === matrixCompanyId)),
    [tests, matrixCompanyId]
  );

  const selectedMatrixCompany = useMemo(
    () => (matrixCompanyId === 'all' ? undefined : companies.find((c) => c.id === matrixCompanyId)),
    [companies, matrixCompanyId]
  );

  const selectedMatrixCompanyName =
    matrixCompanyId === 'all'
      ? 'Todas as Empresas (Consolidado Global)'
      : selectedMatrixCompany?.name || 'Empresa';

  const inviteLinks = useMemo(() => getInviteLinks(), [licensingTick]);
  const releaseRules = useMemo(() => getTestReleaseRules(), [licensingTick]);
  const companyLedgers = useMemo(() => getAllCompanyLedgers(), [licensingTick]);

  const matrixAnalytics = useMemo(
    () =>
      computeCompanyAnalytics(
        matrixMembers,
        selectedMatrixCompany || {
          id: 'all',
          name: selectedMatrixCompanyName,
          accessCode: 'GLOBAL',
          departmentList: [],
          createdAt: '',
        },
        inviteLinks
      ),
    [matrixMembers, selectedMatrixCompany, selectedMatrixCompanyName, inviteLinks]
  );

  const uniqueParticipantsCount = useMemo(
    () => new Set(tests.map((t) => getCollaboratorCanonicalKey(t))).size,
    [tests]
  );

  const activeReleaseCount = useMemo(
    () => releaseRules.filter((r) => r.enabled).length,
    [releaseRules]
  );

  if (!currentUser) return null;

  const navGroups: SidebarNavGroup[] = [
    {
      groupLabel: 'Operação & Equipes',
      items: [
        {
          id: 'collaborators',
          label: 'Colaboradores',
          icon: <Users className="w-4 h-4 shrink-0" />,
          badge: matrixAnalytics.totalUniqueCollaborators,
        },
        {
          id: 'matrix',
          label: 'Avaliação DISC do Time',
          icon: <Sparkles className="w-4 h-4 shrink-0" />,
          badge: matrixAnalytics.uniqueDiscMembers.length,
        },
        { id: 'interrelations', label: 'Interrelações', icon: <GitFork className="w-4 h-4 shrink-0" /> },
        { id: 'leaders', label: 'Liderança', icon: <Crown className="w-4 h-4 shrink-0" /> },
        { id: 'tests', label: 'Todos os Testes', icon: <ClipboardList className="w-4 h-4 shrink-0" />, badge: tests.length },
      ],
    },
    {
      groupLabel: 'Empresas & Catálogo',
      items: [
        { id: 'companies', label: 'Empresas & Instituições', icon: <Building2 className="w-4 h-4 shrink-0" />, badge: companies.length },
        { id: 'quickLinks', label: 'Links de Testes', icon: <Link2 className="w-4 h-4 shrink-0" />, badge: AVAILABLE_TESTS.length },
        { id: 'standaloneLinks', label: 'Links Avulsos', icon: <CreditCard className="w-4 h-4 shrink-0" /> },
        { id: 'testModules', label: 'Módulos de Testes', icon: <Layers className="w-4 h-4 shrink-0" />, badge: AVAILABLE_TESTS.length },
        { id: 'licensing', label: 'Liberação & Planos', icon: <Sliders className="w-4 h-4 shrink-0" /> },
      ],
    },
    {
      groupLabel: 'Governança & Controle',
      items: [
        { id: 'users', label: 'Gestão de Usuários', icon: <UserCog className="w-4 h-4 shrink-0" /> },
        { id: 'financial', label: 'Financeiro', icon: <Wallet className="w-4 h-4 shrink-0" /> },
        { id: 'database', label: 'Banco de Dados', icon: <Database className="w-4 h-4 shrink-0" /> },
        { id: 'leads', label: 'App & Leads Totais', icon: <Smartphone className="w-4 h-4 shrink-0" /> },
        { id: 'settings', label: 'Configurações', icon: <Settings className="w-4 h-4 shrink-0" /> },
      ],
    },
  ];

  const sectionMeta: Record<AdminSectionId, { title: string; subtitle: string; group: string }> = {
    collaborators: {
      group: 'Operação & Equipes',
      title: 'Colaboradores',
      subtitle: 'Dossiês agrupados por participante e por área com todos os testes concluídos.',
    },
    matrix: {
      group: 'Operação & Equipes',
      title: 'Avaliação DISC do Time',
      subtitle: 'Matriz comportamental deduplicada, indicadores por setor, aderência e sinergia.',
    },
    interrelations: {
      group: 'Operação & Equipes',
      title: 'Interrelações',
      subtitle: 'Mapa de compatibilidade com base DISC e enriquecimento progressivo multi-teste.',
    },
    leaders: {
      group: 'Operação & Equipes',
      title: 'Liderança',
      subtitle: 'Diagnóstico estratégico de liderança e aderência de estilo sobre base única.',
    },
    tests: {
      group: 'Operação & Equipes',
      title: 'Todos os Testes',
      subtitle: 'Histórico global de avaliações individuais e corporativas concluídas.',
    },
    companies: {
      group: 'Empresas & Catálogo',
      title: 'Empresas & Instituições',
      subtitle: 'Cadastre escolas, instituições e empresas parceiras e administre planos, turmas e links de teste.',
    },
    quickLinks: {
      group: 'Empresas & Catálogo',
      title: 'Links Rápidos de Testes',
      subtitle: 'Copie e envie rapidamente links individuais (gratuitos ou pagos, sem limite) ou vinculados a qualquer empresa/instituição.',
    },
    standaloneLinks: {
      group: 'Empresas & Catálogo',
      title: 'Links Avulsos (Gratuitos & Pagos)',
      subtitle: 'Gerencie todos os testes avulsos enviados pelo Admin — sem limite de usos e com registro de valor pago.',
    },
    testModules: {
      group: 'Empresas & Catálogo',
      title: 'Módulos de Testes',
      subtitle: `Catálogo completo com ${CORE_TESTS.length} testes core em 5 dimensões + ${AVAILABLE_TESTS.length - CORE_TESTS.length} módulos Bônus.`,
    },
    licensing: {
      group: 'Empresas & Catálogo',
      title: 'Liberação & Planos',
      subtitle: 'Regras de compra por teste, pacotes para leads, planos empresa e links gratuitos.',
    },
    users: {
      group: 'Governança & Controle',
      title: 'Gestão de Usuários',
      subtitle: 'Controle centralizado de contas Empresa e Pessoal, senhas, bloqueios e liberações.',
    },
    financial: {
      group: 'Governança & Controle',
      title: 'Financeiro & Contratos',
      subtitle: 'Indicadores de receita, controle de pagamentos, inadimplência e gestão contratual.',
    },
    database: {
      group: 'Governança & Controle',
      title: 'Banco de Dados',
      subtitle: 'Sincronização simultânea Nuvem, Planilhas Excel e Cofre Local.',
    },
    leads: {
      group: 'Governança & Controle',
      title: 'App & Leads Totais',
      subtitle: 'Instalação PWA, pasta local, Drive/Sheets individuais e base consolidada de leads.',
    },
    settings: {
      group: 'Governança & Controle',
      title: 'Configurações do Sistema',
      subtitle: 'Parâmetros de cadastro, suporte, sessões de teste e padrões de faturamento.',
    },
  };

  const handleSelectSection = (id: AdminSectionId) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    scrollPageToTop();
  };

  const renderSidebarContent = (isMobileDrawer = false) => {
    const showExpanded = isSidebarExpanded || isMobileDrawer;
    return (
      <div className="flex flex-col h-full">
        {/* Cabeçalho do Menu Lateral */}
        <div className={`px-3.5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center ${showExpanded ? 'justify-between' : 'justify-center'} gap-2`}>
          {showExpanded && (
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#F26522] truncate">
                Painel Master
              </div>
              <div style={{ fontFamily: FONT }} className="text-base font-bold text-slate-900 dark:text-white truncate">
                Administração Global
              </div>
            </div>
          )}
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Fechar menu"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarPinned((v) => !v)}
              className={`p-2 rounded-lg transition-colors cursor-pointer shrink-0 ${
                sidebarPinned
                  ? 'text-[#F26522] bg-orange-50 dark:bg-orange-950/30'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={sidebarPinned ? 'Desafixar (recolher ao tirar o mouse)' : 'Fixar menu aberto'}
            >
              {sidebarPinned ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Grupos de Navegação */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-5">
          {navGroups.map((group) => (
            <div key={group.groupLabel} className="space-y-1">
              {showExpanded && (
                <div className="px-2.5 pb-1 text-[11px] font-bold text-slate-400 dark:text-slate-500 truncate">
                  {group.groupLabel}
                </div>
              )}

              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    title={!showExpanded ? item.label : undefined}
                    className={`w-full flex items-center ${showExpanded ? 'justify-between px-3' : 'justify-center px-2'} gap-2.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? 'text-[#F26522]' : 'text-slate-400 dark:text-slate-500'}>
                        {item.icon}
                      </span>
                      {showExpanded && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>

                    {showExpanded && item.badge !== undefined && (
                      <span
                        className={`font-mono tabular-nums text-[11px] shrink-0 ${
                          isActive ? 'text-white/80 dark:text-slate-600' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>
    );
  };

  const currentMeta = sectionMeta[activeTab];

  return (
    <div style={{ fontFamily: SANS }} className="w-full min-h-[calc(100dvh-56px)] flex flex-col lg:flex-row bg-[#F7F8FC] dark:bg-slate-950">
      {/* Drawer Mobile / Tablet (< lg) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[65] lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full shadow-2xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Barra Mobile de Acesso ao Menu Lateral */}
      <div className="lg:hidden px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 cursor-pointer"
        >
          <Menu className="w-4 h-4 text-[#F26522]" />
          <span>Menu Admin</span>
        </button>

        <div className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
          {currentMeta.title}
        </div>
      </div>

      {/* Menu Lateral Desktop / Notebook (>= lg): recolhido por padrão, expande ao passar o mouse */}
      <aside
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`hidden lg:flex flex-col shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-[56px] h-[calc(100dvh-56px)] transition-all duration-200 ease-out z-30 ${
          isSidebarExpanded ? 'w-[264px]' : 'w-[74px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Área Principal de Conteúdo (Preenche 100% da largura restante em notebook/desktop) */}
      <div className="flex-1 min-w-0 w-full px-3 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6">
        {/* Cabeçalho Contextual da Seção */}
        <header className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 px-5 py-4 sm:px-6 sm:py-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Admin</span>
              <span aria-hidden="true">/</span>
              <span>{currentMeta.group}</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-[#F26522]">{currentMeta.title}</span>
            </div>
            <h1
              style={{ fontFamily: FONT }}
              className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5 truncate"
            >
              {currentMeta.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {currentMeta.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => setShowDemoModal(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Gerar Link Demo (Carlos)</span>
            </button>
            <button
              type="button"
              onClick={() => openQuickLinks()}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#F26522] hover:bg-[#d95517] text-white transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Links de Testes</span>
            </button>
          </div>
        </header>

        {/* KPIs Globais nas abas operacionais */}
        {(activeTab === 'matrix' || activeTab === 'collaborators' || activeTab === 'interrelations' || activeTab === 'leaders' || activeTab === 'tests') && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-semibold">Total de Testes</span>
                <FileCheck2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {tests.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Concluídos no sistema</div>
            </div>

            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-semibold">Empresas Ativas</span>
                <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {companies.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Com links corporativos</div>
            </div>

            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-semibold">Catálogo de Testes</span>
                <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {AVAILABLE_TESTS.length}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {activeReleaseCount} ativos nas regras · 5 dimensões + Bônus
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-semibold">Participantes</span>
                <Users className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {uniqueParticipantsCount}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Pessoas únicas · {tests.filter((t) => (t.testType || 'disc') === 'disc').length} com DISC
              </div>
            </div>
          </div>
        )}

        {/* Seletor Global de Empresa para as abas operacionais */}
        {(activeTab === 'matrix' || activeTab === 'collaborators' || activeTab === 'interrelations' || activeTab === 'leaders') && (
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Empresa Selecionada para Análise
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Filtre por organização ou visualize o consolidado global ({matrixAnalytics.totalUniqueCollaborators} colaboradores únicos)
                </div>
              </div>
            </div>

            <select
              value={matrixCompanyId}
              onChange={(e) => setMatrixCompanyId(e.target.value)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="all">Todas as Empresas (Consolidado Global)</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({tests.filter((t) => t.companyId === c.id).length} registros)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 1. AVALIAÇÃO DISC DO TIME */}
        {activeTab === 'matrix' && (
          <TeamMatrixView
            members={matrixAnalytics.uniqueDiscMembers}
            allTests={matrixMembers}
            companyName={selectedMatrixCompanyName}
            companyCnpj={selectedMatrixCompany?.cnpj}
            analytics={matrixAnalytics}
            onViewReport={onViewReport}
            onAddMember={handleAddMember}
            onDeleteMember={handleDeleteMember}
            onOpenTestsLinks={() =>
              openLicensingSection(
                'company_plans',
                matrixCompanyId !== 'all' ? matrixCompanyId : undefined
              )
            }
          />
        )}

        {/* 2. COLABORADORES */}
        {activeTab === 'collaborators' && (
          <CollaboratorsListCard
            members={matrixMembers}
            companyName={selectedMatrixCompanyName}
            onViewReport={onViewReport}
            onDeleteMember={handleDeleteMember}
            onAddMember={() => onStartTest(matrixCompanyId !== 'all' ? matrixCompanyId : undefined)}
          />
        )}

        {/* 3. INTER-RELAÇÕES */}
        {activeTab === 'interrelations' && (
          <InterrelationsTab
            members={matrixMembers}
            companyName={selectedMatrixCompanyName}
          />
        )}

        {/* 4. LIDERANÇA */}
        {activeTab === 'leaders' && (
          <LeadershipDiagnosis members={matrixAnalytics.uniqueDiscMembers} />
        )}

        {/* 5. TODOS OS TESTES */}
        {activeTab === 'tests' && (
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white">
                  Histórico Geral de Avaliações
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Controle global de todas as pessoas que concluíram avaliações no sistema ({filteredTests.length} registros)
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar participante, empresa ou teste..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-100"
                  />
                </div>

                <select
                  value={selectedCompanyFilter}
                  onChange={(e) => setSelectedCompanyFilter(e.target.value)}
                  className="py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden"
                >
                  <option value="all">Todas as Empresas / Pessoal</option>
                  <option value="pessoal">Somente Pessoal (Sem Empresa)</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold">
                  <tr>
                    <th className="py-3.5 px-6">Participante</th>
                    <th className="py-3.5 px-6">Origem / Empresa</th>
                    <th className="py-3.5 px-6">Teste</th>
                    <th className="py-3.5 px-6">Perfil / Síntese</th>
                    <th className="py-3.5 px-6">Pontuações</th>
                    <th className="py-3.5 px-6">Concluído em</th>
                    <th className="py-3.5 px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTests.map((rec) => {
                    const testType = (rec.testType || 'disc').toLowerCase();
                    const testDef = getTestDefinition(testType);
                    const isDisc = testType === 'disc';

                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-900 dark:text-white text-sm">{rec.participantName}</div>
                          <div className="text-slate-400 text-[11px]">{rec.participantEmail || 'Individual'}</div>
                        </td>
                        <td className="py-4 px-6">
                          {rec.companyName ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              <Building2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{rec.companyName}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                              <Users className="w-3.5 h-3.5 shrink-0" />
                              <span>Pessoal</span>
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-slate-800 dark:text-slate-200 font-semibold">
                            {getOfficialTestDisplayName(rec.testType, rec.testTitle)}
                          </div>
                          {testDef?.dimensionName && (
                            <div className="text-[11px] text-slate-400">{testDef.dimensionName}</div>
                          )}
                        </td>
                        <td className="py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">
                          {!isDisc
                            ? rec.blendKey || testDef?.shortName || testType.toUpperCase()
                            : `${rec.primaryStyle} · ${T[rec.primaryStyle]?.label || 'Perfil'}`}
                        </td>
                        <td className="py-4 px-6 font-mono tabular-nums font-bold text-[11px] whitespace-nowrap">
                          {isDisc ? (
                            <>
                              <span style={{ color: T.D.hex }}>D:{rec.scores.D}%</span>{' '}
                              <span style={{ color: T.I.hex }}>I:{rec.scores.I}%</span>{' '}
                              <span style={{ color: T.S.hex }}>S:{rec.scores.S}%</span>{' '}
                              <span style={{ color: T.C.hex }}>C:{rec.scores.C}%</span>
                            </>
                          ) : (
                            <span className="text-slate-500 dark:text-slate-400 font-sans font-medium">
                              {rec.blendKey || 'Relatório específico'}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {new Date(rec.completedAt).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(rec.completedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => onViewReport(rec)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>Individual</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMember(rec.id)}
                              title="Excluir registro de avaliação"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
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
          </div>
        )}

        {/* 6. GESTÃO DE EMPRESAS */}
        {activeTab === 'companies' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h3 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white">
                  Empresas &amp; Instituições Cadastradas
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Administre empresas, escolas, turmas, saldo de planos e links de todos os testes
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewCompanyModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white hover:opacity-90 text-white dark:text-slate-950 font-bold text-xs transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Empresa / Instituição</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {companies.map((comp) => {
                const compTests = tests.filter((t) => t.companyId === comp.id);
                const compUniquePeople = new Set(compTests.map((t) => getCollaboratorCanonicalKey(t))).size;
                const ledger = companyLedgers[comp.id];
                const discUnlimited =
                  Boolean(ledger?.unlimitedTests?.includes('disc')) ||
                  ledger?.monthlyPeopleLimit === null;
                const discRemaining = discUnlimited
                  ? null
                  : Math.max(0, (ledger?.allocated?.disc || 0) - (ledger?.used?.disc || 0));
                const cleanDiscUrl = getCleanDiscInviteUrl(comp);
                const cleanDiscPath = (() => {
                  try {
                    return new URL(cleanDiscUrl).pathname;
                  } catch {
                    return cleanDiscUrl;
                  }
                })();
                const isCopied = copiedCompanyId === comp.id;

                return (
                  <div
                    key={comp.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                          {comp.name}
                        </h4>
                        <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 font-mono shrink-0">
                          {comp.accessCode}
                        </span>
                      </div>
                      {comp.cnpj && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">CNPJ: {comp.cnpj}</div>
                      )}

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                          <span>Colaboradores / Testes</span>
                          <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                            {compUniquePeople} pessoas · {compTests.length} testes
                          </strong>
                        </div>
                        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                          <span>Plano Ativo</span>
                          <strong className="text-emerald-700 dark:text-emerald-400 truncate max-w-[180px]">
                            {ledger?.activePlanName || 'Sem plano ativo'}
                          </strong>
                        </div>
                        <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                          <span>Saldo DISC</span>
                          <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                            {discUnlimited ? 'Ilimitado ∞' : `${discRemaining ?? 0} crédito(s)`}
                            {ledger?.includesBonusTests ? ' · +Bônus' : ''}
                          </strong>
                        </div>
                      </div>

                      <div className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate">
                        {cleanDiscPath}
                      </div>
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(comp)}
                          className="flex-1 py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700"
                        >
                          {isCopied ? (
                            <>
                              <CheckCheck className="w-4 h-4 text-emerald-600" />
                              <span className="text-emerald-600">Link Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-slate-400" />
                              <span>Copiar Link DISC</span>
                            </>
                          )}
                        </button>
                        {onTestInviteUrl && (
                          <button
                            type="button"
                            onClick={() => onTestInviteUrl(cleanDiscUrl)}
                            title="Testar link de convite corporativo"
                            className="py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Testar</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setMatrixCompanyId(comp.id);
                            setActiveTab('matrix');
                            scrollPageToTop();
                          }}
                          className="py-2 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer text-center"
                        >
                          Ver Matriz
                        </button>
                        <button
                          type="button"
                          onClick={() => openQuickLinks({ companyId: comp.id })}
                          className="py-2 px-3 rounded-xl border border-[#F26522]/40 bg-orange-50 dark:bg-orange-950/30 hover:bg-orange-100 dark:hover:bg-orange-900/40 text-[#c94e14] dark:text-orange-300 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Link2 className="w-3.5 h-3.5" />
                          <span>Todos os Links</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => openLicensingSection('company_plans', comp.id)}
                        className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5 text-[#F26522]" />
                        <span>Planos &amp; Créditos</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 6B. LINKS RÁPIDOS DE TODOS OS TESTES & LINKS AVULSOS (GRATUITOS / PAGOS) */}
        {(activeTab === 'quickLinks' || activeTab === 'standaloneLinks') && (
          <AdminQuickLinksPanel
            companies={companies}
            initialCompanyId={quickLinksCompanyId}
            initialSearch={quickLinksSearch}
            initialSubTab={activeTab === 'standaloneLinks' ? 'sent' : quickLinksSubTab}
            onOpenNewCompanyModal={() => setShowNewCompanyModal(true)}
            onOpenCompanyMatrix={(companyId) => {
              setMatrixCompanyId(companyId);
              setActiveTab('matrix');
              scrollPageToTop();
            }}
            onOpenCompanyCollaborators={(companyId) => {
              setMatrixCompanyId(companyId);
              setActiveTab('collaborators');
              scrollPageToTop();
            }}
            onTestInviteUrl={onTestInviteUrl}
          />
        )}

        {/* 7. MÓDULOS DE TESTES */}
        {activeTab === 'testModules' && (() => {
          const rulesMap = new Map(releaseRules.map((r) => [r.testId, r]));
          const q = moduleSearch.trim().toLowerCase();
          const visibleModules = AVAILABLE_TESTS.filter((t) => {
            if (moduleDimFilter !== 'all' && t.dimensionId !== moduleDimFilter) return false;
            if (!q) return true;
            return (
              t.name.toLowerCase().includes(q) ||
              t.shortName.toLowerCase().includes(q) ||
              t.description.toLowerCase().includes(q) ||
              t.dimensionName.toLowerCase().includes(q)
            );
          });

          return (
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3 flex-1">
                  <div className="relative flex-1 min-w-[220px] max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={moduleSearch}
                      onChange={(e) => setModuleSearch(e.target.value)}
                      placeholder="Buscar por nome, sigla ou dimensão..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <select
                    value={moduleDimFilter}
                    onChange={(e) => setModuleDimFilter(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
                  >
                    <option value="all">Todas as Dimensões ({AVAILABLE_TESTS.length})</option>
                    {ALL_DIMENSIONS_ORDER.map((dim) => (
                      <option key={dim.id} value={dim.id}>
                        {dim.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3 flex-wrap shrink-0">
                  <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setModuleViewMode('list')}
                      title="Visualizar em lista"
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        moduleViewMode === 'list'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>Lista</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModuleViewMode('grid')}
                      title="Visualizar em grade"
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        moduleViewMode === 'grid'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Grade</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openLicensingSection('rules')}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Configurar Preços e Liberação</span>
                  </button>
                </div>
              </div>

              {moduleViewMode === 'list' ? (
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <th className="py-3 px-4">Teste</th>
                        <th className="py-3 px-3">Sigla</th>
                        <th className="py-3 px-3">Dimensão</th>
                        <th className="py-3 px-3">Tempo</th>
                        <th className="py-3 px-3">Acesso</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-4 text-right">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                      {visibleModules.map((test) => {
                        const rule = rulesMap.get(test.id);
                        const isRuleEnabled = rule ? rule.enabled : test.status === 'active';
                        const isFree = rule?.accessMode === 'free';
                        const priceLabel = rule
                          ? new Intl.NumberFormat('pt-BR', {
                              style: 'currency',
                              currency: 'BRL',
                            }).format(rule.standalonePrice)
                          : '—';

                        return (
                          <tr
                            key={test.id}
                            className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                              isRuleEnabled ? '' : 'opacity-65'
                            }`}
                          >
                            <td className="py-3 px-4">
                              <div className="font-bold text-slate-900 dark:text-white leading-snug">
                                {test.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 max-w-md mt-0.5">
                                {test.description}
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {test.shortName}
                            </td>
                            <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                              {test.dimensionName}
                            </td>
                            <td className="py-3 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                              ~{test.estimatedMinutes} min
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                                {isFree ? (
                                  <>
                                    <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span>Gratuito Aberto</span>
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                    <span className="font-mono tabular-nums">Avulso {priceLabel}</span>
                                  </>
                                )}
                              </span>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              <span
                                className={`font-bold ${
                                  isRuleEnabled
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {isRuleEnabled ? 'Ativo' : 'Desativado'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => openQuickLinks({ search: test.shortName })}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                <Link2 className="w-3.5 h-3.5 text-[#F26522]" />
                                <span>Gerar Link</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {visibleModules.map((test) => {
                    const rule = rulesMap.get(test.id);
                    const isRuleEnabled = rule ? rule.enabled : test.status === 'active';
                    const isFree = rule?.accessMode === 'free';
                    const priceLabel = rule
                      ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
                          rule.standalonePrice
                        )
                      : '—';

                    return (
                      <div
                        key={test.id}
                        className={`bg-white dark:bg-slate-900 rounded-2xl p-6 border ${
                          isRuleEnabled
                            ? 'border-slate-200 dark:border-slate-800'
                            : 'border-slate-200 dark:border-slate-800 opacity-70'
                        } space-y-4 flex flex-col justify-between`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <span>
                              {test.dimensionName} · <span className="font-mono tabular-nums">~{test.estimatedMinutes} min</span>
                            </span>
                            <span className="font-mono text-[11px] font-bold text-slate-400">
                              {test.shortName}
                            </span>
                          </div>
                          <h4 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">
                            {test.name}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {test.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs gap-2">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                            {isFree ? (
                              <>
                                <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>Gratuito Aberto</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                <span className="font-mono tabular-nums">Avulso {priceLabel}</span>
                              </>
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => openQuickLinks({ search: test.shortName })}
                            className="font-bold text-[#F26522] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Link2 className="w-3.5 h-3.5" />
                            <span>Gerar Link</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* 8. LIBERAÇÃO & PLANOS */}
        {activeTab === 'licensing' && (
          <AdminLicensingPanel
            companies={companies}
            onTestInviteUrl={onTestInviteUrl}
            initialSubTab={licensingInitialSubTab}
            initialCompanyId={licensingInitialCompanyId}
          />
        )}

        {/* 9. GESTÃO DE USUÁRIOS (EMPRESA & PESSOAL) */}
        {activeTab === 'users' && <AdminUsersPanel companies={companies} />}

        {/* 10. FINANCEIRO */}
        {activeTab === 'financial' && <AdminFinancialPanel companies={companies} />}

        {/* 11. BANCO DE DADOS */}
        {activeTab === 'database' && <AdminDatabasePanel currentUser={currentUser} />}

        {/* 11B. APP (PWA) & BASE TOTAL DE LEADS */}
        {activeTab === 'leads' && (
          <WorkspaceSyncPanel
            mode="admin"
            testsForBackup={tests}
          />
        )}

        {/* 12. CONFIGURAÇÕES */}
        {activeTab === 'settings' && <AdminSettingsPanel currentUser={currentUser} />}
      </div>

      {/* Modal para Cadastrar Nova Empresa */}
      {showNewCompanyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
              <h3 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white">
                Cadastrar Empresa / Instituição
              </h3>
              <button
                onClick={() => setShowNewCompanyModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <span className="font-bold">×</span>
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nome da Empresa, Escola ou Instituição *
                </label>
                <input
                  type="text"
                  required
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="Ex: Escola Modelo / Nexus Corp"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  CNPJ (Opcional)
                </label>
                <input
                  type="text"
                  value={newCompanyCnpj}
                  onChange={(e) => setNewCompanyCnpj(e.target.value)}
                  placeholder="00.000.000/0001-00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Código de Acesso (Opcional)
                </label>
                <input
                  type="text"
                  value={newCompanyCode}
                  onChange={(e) => setNewCompanyCode(e.target.value)}
                  placeholder="Ex: NEXUS-2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewCompanyModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{ background: NAVY }}
                  className="px-5 py-2.5 rounded-xl text-white font-bold text-xs shadow-md cursor-pointer hover:opacity-95"
                >
                  Salvar Empresa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Admin: Gerador de Link Temporário Demo (Carlos Completo) */}
      {showDemoModal && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90dvh] flex flex-col">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white">
                  Links Temporários de Demonstração (Carlos Eduardo)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Gere um link exclusivo com validade temporária para demonstrações comerciais. O visitante vê o perfil completo do Carlos em ambiente isolado sem alterar sua base real.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleGenerateDemoLink} className="grid grid-cols-1 sm:grid-cols-12 gap-3 py-4 border-b border-slate-100 dark:border-slate-800">
              <div className="sm:col-span-6">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Identificação do Link Demo
                </label>
                <input
                  type="text"
                  required
                  value={demoLabel}
                  onChange={(e) => setDemoLabel(e.target.value)}
                  placeholder="Ex: Reunião Diretoria RH"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Validade do Token
                </label>
                <select
                  value={demoHours}
                  onChange={(e) => setDemoHours(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value={2}>2 horas</option>
                  <option value={24}>24 horas</option>
                  <option value={72}>72 horas (3 dias)</option>
                  <option value={168}>7 dias</option>
                </select>
              </div>
              <div className="sm:col-span-3 flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Gerar &amp; Copiar</span>
                </button>
              </div>
            </form>

            <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
              {demoLinks.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
                  Nenhum link de demonstração emitido ainda. Gere um token acima para compartilhar com clientes.
                </div>
              ) : (
                demoLinks.map((rec) => {
                  const expired = Date.now() > new Date(rec.expiresAt).getTime();
                  const active = !rec.revoked && !expired;
                  return (
                    <div
                      key={rec.id}
                      className={`p-3.5 rounded-xl border ${
                        active
                          ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                          : 'border-slate-200 dark:border-slate-800 opacity-60'
                      } space-y-2`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {rec.label}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>
                              Expira em {new Date(rec.expiresAt).toLocaleString('pt-BR')}
                            </span>
                            {rec.revoked && (
                              <span className="font-bold text-rose-600 dark:text-rose-400">· Revogado</span>
                            )}
                            {!rec.revoked && expired && (
                              <span className="font-bold text-amber-600 dark:text-amber-400">· Expirado</span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCopyDemoLink(rec)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedDemoId === rec.id ? (
                              <>
                                <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-600">Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copiar</span>
                              </>
                            )}
                          </button>

                          {active && onTestInviteUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowDemoModal(false);
                                onTestInviteUrl(rec.url);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Play className="w-3 h-3" />
                              <span>Abrir Demo</span>
                            </button>
                          )}

                          {active && (
                            <button
                              type="button"
                              onClick={() => setDemoLinks(revokeAdminDemoLink(rec.id))}
                              title="Revogar token"
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setDemoLinks(deleteAdminDemoLink(rec.id))}
                            title="Remover da lista"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {rec.url}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {(() => {
        bridgeHandlersRef.current = {
          onViewReport,
          onOpenPdi: (rec) => {
            const target =
              rec ||
              matrixAnalytics.uniqueDiscMembers[0] ||
              tests.find((t) => (t.testType || 'disc') === 'disc');
            if (target) onViewReport(target, { initialTab: 'pdi' });
            else onStartTest();
          },
          onNavigateSection: (sec) => {
            const mapped = sec === 'link' ? 'licensing' : sec;
            if (
              mapped === 'matrix' ||
              mapped === 'collaborators' ||
              mapped === 'interrelations' ||
              mapped === 'leaders' ||
              mapped === 'tests' ||
              mapped === 'companies' ||
              mapped === 'testModules' ||
              mapped === 'licensing' ||
              mapped === 'users' ||
              mapped === 'financial' ||
              mapped === 'database' ||
              mapped === 'settings'
            ) {
              handleSelectSection(mapped);
            }
          },
          onLaunchTest: (tid) => {
            if (tid === 'disc') onStartTest();
            else handleSelectSection('testModules');
          },
        };
        return null;
      })()}

      {/* ── AMBIENTE CENTRAL DO IAN ── */}
      {!hideIan && (
        <IanWorkspace
          currentUser={currentUser}
          companyId={matrixCompanyId !== 'all' ? matrixCompanyId : undefined}
          navigationContext={{
            area: (activeTab === 'matrix'
              ? 'company_matrix'
              : activeTab === 'interrelations'
              ? 'company_interrelations'
              : activeTab === 'leaders'
              ? 'company_leaders'
              : 'admin') as IanNavigationContext['area'],
          }}
          onViewReport={onViewReport}
          onOpenPdi={(rec) => {
            const target =
              rec ||
              matrixAnalytics.uniqueDiscMembers[0] ||
              tests.find((t) => (t.testType || 'disc') === 'disc');
            if (target) {
              onViewReport(target, { initialTab: 'pdi' });
            } else {
              onStartTest();
            }
          }}
          onNavigateSection={(sec) => {
            const mapped = sec === 'link' ? 'licensing' : sec;
            if (
              mapped === 'matrix' ||
              mapped === 'collaborators' ||
              mapped === 'interrelations' ||
              mapped === 'leaders' ||
              mapped === 'tests' ||
              mapped === 'companies' ||
              mapped === 'testModules' ||
              mapped === 'licensing' ||
              mapped === 'users' ||
              mapped === 'financial' ||
              mapped === 'database' ||
              mapped === 'settings'
            ) {
              handleSelectSection(mapped);
            }
          }}
          onLaunchTest={(tid) => {
            if (tid === 'disc') {
              onStartTest();
            } else {
              handleSelectSection('testModules');
            }
          }}
        />
      )}

    </div>
  );
};
