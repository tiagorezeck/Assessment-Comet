import React, { useState } from 'react';
import { AuthUser, Company, CompletedTestRecord } from '../../types/auth';
import {
  deleteCompletedTest,
  generateCompanyInviteLink,
  getStoredCompanies,
  getStoredTests,
  saveCompany,
  saveCompletedTest,
} from '../auth/authStore';
import { AVAILABLE_TESTS } from '../tests/registry';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { TeamMatrixView } from '../../components/team/TeamMatrixView';
import { CollaboratorsListCard } from '../../components/team/CollaboratorsListCard';
import { InterrelationsTab } from '../interrelations/InterrelationsTab';
import { LeadershipDiagnosis } from '../../components/team/LeadershipDiagnosis';
import { IntegratedReportModal } from '../../components/integrated-report/IntegratedReportModal';
import { AdminLicensingPanel } from './AdminLicensingPanel';
import { AdminUsersPanel } from './AdminUsersPanel';
import { AdminFinancialPanel } from './AdminFinancialPanel';
import { AdminSettingsPanel } from './AdminSettingsPanel';
import { scrollPageToTop } from '../../utils/scrollTop';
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
} from 'lucide-react';

export type AdminSectionId =
  | 'matrix'
  | 'collaborators'
  | 'interrelations'
  | 'leaders'
  | 'tests'
  | 'companies'
  | 'testModules'
  | 'licensing'
  | 'users'
  | 'financial'
  | 'settings';

interface AdminDashboardProps {
  currentUser: AuthUser;
  onViewReport: (record: CompletedTestRecord) => void;
  onStartTest: (companyId?: string) => void;
  onTestInviteUrl?: (url: string) => void;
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
}) => {
  const [activeTab, setActiveTab] = useState<AdminSectionId>('matrix');
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const isSidebarExpanded = sidebarPinned || isSidebarHovered;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [matrixCompanyId, setMatrixCompanyId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompanyFilter, setSelectedCompanyFilter] = useState('all');
  const [copiedCompanyId, setCopiedCompanyId] = useState<string | null>(null);

  // New company form modal state
  const [showNewCompanyModal, setShowNewCompanyModal] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newCompanyCnpj, setNewCompanyCnpj] = useState('');
  const [newCompanyCode, setNewCompanyCode] = useState('');

  const [companies, setCompanies] = useState<Company[]>(getStoredCompanies());
  const [tests, setTests] = useState<CompletedTestRecord[]>(getStoredTests());
  const [selectedIntegratedReportUser, setSelectedIntegratedReportUser] = useState<AuthUser | null>(null);

  if (!currentUser) return null;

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

  const handleCopyLink = async (companyId: string) => {
    const link = generateCompanyInviteLink(companyId, 'disc');
    try {
      await navigator.clipboard.writeText(link);
      setCopiedCompanyId(companyId);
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

  const filteredTests = tests.filter((t) => {
    const matchesSearch =
      t.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.companyName && t.companyName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCompany =
      selectedCompanyFilter === 'all' ||
      (selectedCompanyFilter === 'pessoal' && !t.companyId) ||
      t.companyId === selectedCompanyFilter;
    return matchesSearch && matchesCompany;
  });

  const matrixMembers =
    matrixCompanyId === 'all'
      ? tests
      : tests.filter((t) => t.companyId === matrixCompanyId);

  const selectedMatrixCompanyName =
    matrixCompanyId === 'all'
      ? 'Todas as Empresas (Consolidado Global)'
      : companies.find((c) => c.id === matrixCompanyId)?.name || 'Empresa';

  const navGroups: SidebarNavGroup[] = [
    {
      groupLabel: 'Operação & Equipes',
      items: [
        { id: 'matrix', label: 'Avaliação de Time', icon: <Sparkles className="w-4 h-4 shrink-0" />, badge: matrixMembers.length },
        { id: 'collaborators', label: 'Colaboradores', icon: <Users className="w-4 h-4 shrink-0" /> },
        { id: 'interrelations', label: 'Interrelações', icon: <GitFork className="w-4 h-4 shrink-0" /> },
        { id: 'leaders', label: 'Líderes', icon: <Crown className="w-4 h-4 shrink-0" /> },
        { id: 'tests', label: 'Todos os Testes', icon: <ClipboardList className="w-4 h-4 shrink-0" />, badge: tests.length },
      ],
    },
    {
      groupLabel: 'Empresas & Catálogo',
      items: [
        { id: 'companies', label: 'Gestão de Empresas', icon: <Building2 className="w-4 h-4 shrink-0" />, badge: companies.length },
        { id: 'testModules', label: 'Módulos de Testes', icon: <Layers className="w-4 h-4 shrink-0" />, badge: AVAILABLE_TESTS.length },
        { id: 'licensing', label: 'Liberação & Planos', icon: <Sliders className="w-4 h-4 shrink-0" /> },
      ],
    },
    {
      groupLabel: 'Governança & Controle',
      items: [
        { id: 'users', label: 'Gestão de Usuários', icon: <UserCog className="w-4 h-4 shrink-0" /> },
        { id: 'financial', label: 'Financeiro', icon: <Wallet className="w-4 h-4 shrink-0" /> },
        { id: 'settings', label: 'Configurações', icon: <Settings className="w-4 h-4 shrink-0" /> },
      ],
    },
  ];

  const sectionMeta: Record<AdminSectionId, { title: string; subtitle: string; group: string }> = {
    matrix: {
      group: 'Operação & Equipes',
      title: 'Avaliação de Time',
      subtitle: 'Matriz comportamental, perfil predominante e leitura de sinergia entre membros.',
    },
    collaborators: {
      group: 'Operação & Equipes',
      title: 'Colaboradores',
      subtitle: 'Dossiês agrupados por participante com todos os testes concluídos.',
    },
    interrelations: {
      group: 'Operação & Equipes',
      title: 'Interrelações',
      subtitle: 'Mapa de compatibilidade, atritos potenciais e dinâmica entre perfis.',
    },
    leaders: {
      group: 'Operação & Equipes',
      title: 'Líderes',
      subtitle: 'Diagnóstico estratégico de liderança e aderência de estilo.',
    },
    tests: {
      group: 'Operação & Equipes',
      title: 'Todos os Testes',
      subtitle: 'Histórico global de avaliações individuais e corporativas concluídas.',
    },
    companies: {
      group: 'Empresas & Catálogo',
      title: 'Gestão de Empresas',
      subtitle: 'Organizações parceiras, códigos corporativos e links de convite.',
    },
    testModules: {
      group: 'Empresas & Catálogo',
      title: 'Módulos de Testes',
      subtitle: 'Catálogo completo dos instrumentos psicométricos da plataforma.',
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
              onClick={() => {
                if (tests.length > 0) {
                  const first = tests[0];
                  setSelectedIntegratedReportUser({
                    id: first.participantId || first.id,
                    name: first.participantName,
                    email: first.participantEmail || '',
                    role: 'pessoal',
                    companyId: first.companyId,
                    companyName: first.companyName,
                    profissao: first.department,
                  });
                } else {
                  setSelectedIntegratedReportUser(currentUser);
                }
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#F26522] text-white hover:bg-[#d95517] transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
              title="Gerar Relatório Integrado do Assessment COMET"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>Relatório Integrado COMET</span>
            </button>
            <button
              type="button"
              onClick={() => onStartTest()}
              className="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Realizar Teste Master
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
                {AVAILABLE_TESTS.filter((t) => t.status === 'active').length} ativos · 5 dimensões + Bônus
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
                <span className="text-xs font-semibold">Participantes</span>
                <Users className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              </div>
              <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {new Set(tests.map((t) => t.participantName)).size}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Pessoas únicas avaliadas</div>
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
                  Filtre por organização ou visualize o consolidado global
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

        {/* 1. AVALIAÇÃO DO TIME */}
        {activeTab === 'matrix' && (
          <TeamMatrixView
            members={matrixMembers}
            companyName={selectedMatrixCompanyName}
            onViewReport={onViewReport}
            onAddMember={handleAddMember}
            onDeleteMember={handleDeleteMember}
          />
        )}

        {/* 2. COLABORADORES */}
        {activeTab === 'collaborators' && (
          <CollaboratorsListCard
            members={matrixMembers}
            onViewReport={onViewReport}
            onViewIntegratedReport={(member) =>
              setSelectedIntegratedReportUser({
                id: member.participantId || member.id,
                name: member.participantName,
                email: member.participantEmail || '',
                role: 'pessoal',
                companyId: member.companyId,
                companyName: member.companyName,
                profissao: member.department,
              })
            }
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

        {/* 4. LÍDERES */}
        {activeTab === 'leaders' && <LeadershipDiagnosis members={matrixMembers} />}

        {/* 5. TODOS OS TESTES */}
        {activeTab === 'tests' && (
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold text-slate-900 dark:text-white">
                  Histórico Geral de Avaliações
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Controle global de todas as pessoas que concluíram avaliações no sistema
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                <div className="relative flex-1 sm:w-60">
                  <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por participante..."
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
                    <th className="py-3.5 px-6">Perfil Primário</th>
                    <th className="py-3.5 px-6">Pontuações DISC</th>
                    <th className="py-3.5 px-6">Concluído em</th>
                    <th className="py-3.5 px-6 text-right">Relatório</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTests.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-900 dark:text-white text-sm">{rec.participantName}</div>
                        <div className="text-slate-400 text-[11px]">{rec.participantEmail || 'Individual'}</div>
                      </td>
                      <td className="py-4 px-6">
                        {rec.companyName ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <Building2 className="w-3.5 h-3.5" />
                            <span>{rec.companyName}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            <Users className="w-3.5 h-3.5" />
                            <span>Pessoal</span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-semibold">
                        {rec.testTitle || 'DISC'}
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-700 dark:text-slate-200">
                        {rec.testType && rec.testType !== 'disc'
                          ? rec.blendKey || rec.testType.toUpperCase()
                          : `${rec.primaryStyle} · ${T[rec.primaryStyle]?.label || 'Perfil'}`}
                      </td>
                      <td className="py-4 px-6 font-mono tabular-nums font-bold text-[11px] whitespace-nowrap">
                        <span style={{ color: T.D.hex }}>D:{rec.scores.D}%</span>{' '}
                        <span style={{ color: T.I.hex }}>I:{rec.scores.I}%</span>{' '}
                        <span style={{ color: T.S.hex }}>S:{rec.scores.S}%</span>{' '}
                        <span style={{ color: T.C.hex }}>C:{rec.scores.C}%</span>
                      </td>
                      <td className="py-4 px-6 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(rec.completedAt).toLocaleDateString('pt-BR')} às{' '}
                        {new Date(rec.completedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              setSelectedIntegratedReportUser({
                                id: rec.participantId || rec.id,
                                name: rec.participantName,
                                email: rec.participantEmail || '',
                                role: 'pessoal',
                                companyId: rec.companyId,
                                companyName: rec.companyName,
                                profissao: rec.department,
                              })
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F26522]/10 hover:bg-[#F26522]/20 text-[#F26522] border border-[#F26522]/30 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Integrado</span>
                          </button>
                          <button
                            onClick={() => onViewReport(rec)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>Individual</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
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
                <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold text-slate-900 dark:text-white">
                  Empresas Cadastradas &amp; Links Gerados
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Gerencie as organizações parceiras e seus respectivos links de aplicação de testes
                </p>
              </div>
              <button
                onClick={() => setShowNewCompanyModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white hover:opacity-90 text-white dark:text-slate-950 font-bold text-xs transition-opacity cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Cadastrar Nova Empresa</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {companies.map((comp) => {
                const compTests = tests.filter((t) => t.companyId === comp.id);
                const isCopied = copiedCompanyId === comp.id;

                return (
                  <div
                    key={comp.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                          {comp.name}
                        </h4>
                        <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 font-mono">
                          {comp.accessCode}
                        </span>
                      </div>
                      {comp.cnpj && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">CNPJ: {comp.cnpj}</div>
                      )}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
                        <span>Testes Concluídos</span>
                        <strong className="text-slate-900 dark:text-white font-mono tabular-nums">{compTests.length}</strong>
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      <button
                        onClick={() => handleCopyLink(comp.id)}
                        className="w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700"
                      >
                        {isCopied ? (
                          <>
                            <CheckCheck className="w-4 h-4 text-emerald-600" />
                            <span className="text-emerald-600">Link Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 text-slate-400" />
                            <span>Copiar Link de Convite</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setMatrixCompanyId(comp.id);
                          setActiveTab('matrix');
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-colors cursor-pointer text-center"
                      >
                        Ver Matriz &amp; Equipe
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 7. MÓDULOS DE TESTES */}
        {activeTab === 'testModules' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {AVAILABLE_TESTS.map((test) => {
              const isActive = test.status === 'active';
              return (
                <div
                  key={test.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-6 border ${
                    isActive
                      ? 'border-slate-200 dark:border-slate-800'
                      : 'border-slate-200 dark:border-slate-800 opacity-75'
                  } space-y-4 flex flex-col justify-between`}
                >
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {test.dimensionName} · <span className="font-mono tabular-nums">~{test.estimatedMinutes} min</span>
                    </div>
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">
                      {test.name}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {test.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">COMET Engine</span>
                    <span className={`font-bold ${isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'}`}>
                      {isActive ? 'Ativo na Plataforma' : 'Em Breve'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 8. LIBERAÇÃO & PLANOS */}
        {activeTab === 'licensing' && (
          <AdminLicensingPanel
            companies={companies}
            onTestInviteUrl={onTestInviteUrl}
          />
        )}

        {/* 9. GESTÃO DE USUÁRIOS (EMPRESA & PESSOAL) */}
        {activeTab === 'users' && <AdminUsersPanel companies={companies} />}

        {/* 10. FINANCEIRO */}
        {activeTab === 'financial' && <AdminFinancialPanel companies={companies} />}

        {/* 11. CONFIGURAÇÕES */}
        {activeTab === 'settings' && <AdminSettingsPanel />}
      </div>

      {/* Modal para Cadastrar Nova Empresa */}
      {showNewCompanyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
              <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold text-slate-900 dark:text-white">
                Cadastrar Nova Empresa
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
                  Nome da Empresa *
                </label>
                <input
                  type="text"
                  required
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="Ex: Nexus Corp"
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

      {/* Modal Relatório Integrado */}
      {selectedIntegratedReportUser && (
        <IntegratedReportModal
          currentUser={selectedIntegratedReportUser}
          allTests={tests}
          onClose={() => {
            setSelectedIntegratedReportUser(null);
            scrollPageToTop();
          }}
          availableParticipants={tests.map((t) => ({
            id: t.participantId || t.id,
            name: t.participantName,
            email: t.participantEmail || '',
            role: 'pessoal',
            companyId: t.companyId,
            companyName: t.companyName,
            profissao: t.department,
          }))}
          initialSelectedUserId={selectedIntegratedReportUser.id}
          companyName={selectedIntegratedReportUser.companyName}
        />
      )}
    </div>
  );
};
