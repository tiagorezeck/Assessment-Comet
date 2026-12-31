import React, { useEffect, useMemo, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import {
  AUTH_STORE_EVENT,
  deleteCompletedTest,
  getStoredCompanies,
  getStoredTests,
  saveCompany,
  saveCompletedTest,
  updateCompletedTestsDepartment,
} from '../auth/authStore';
import { getInviteLinks, LICENSING_EVENT } from '../auth/licensingStore';
import { FINANCIAL_EVENT } from '../auth/financialStore';
import { USERS_ADMIN_EVENT } from '../auth/userAdminStore';
import { getUserPaymentAccessStatus } from '../auth/paymentAccessStore';
import { exportCompletedTestsToExcel } from '../database/localFolderBackupService';
import { FONT, SANS, T } from '../../data/discData';
import { DiscStyle } from '../../types/disc';
import { TeamMatrixView } from '../../components/team/TeamMatrixView';
import { CollaboratorsListCard } from '../../components/team/CollaboratorsListCard';
import {
  CompanyAreasBar,
  CompanyAreasManagerModal,
} from '../../components/team/CompanyAreasManager';
import { CandidatesPanel } from '../../components/team/CandidatesPanel';
import { LeadershipDiagnosis } from '../../components/team/LeadershipDiagnosis';
import { CompanyAreasInsightsCard } from '../../components/team/CompanyAreasInsightsCard';
import {
  Users,
  Sparkles,
  GitFork,
  Link2,
  Crown,
  ShoppingBag,
  Lock,
  FileSpreadsheet,
  Smartphone,
  UserPlus,
} from 'lucide-react';
import { InterrelationsTab } from '../interrelations/InterrelationsTab';
import { computeCompanyAnalytics } from '../interrelations/multiTestEnricher';
import { CompanyTestsLinksPanel } from './CompanyTestsLinksPanel';
import { WorkspaceSyncPanel } from '../../components/pwa/WorkspaceSyncPanel';
import {
  IanNavigationContext,
  IanWorkspace,
  clearIanLiveBridge,
  registerIanLiveBridge,
} from '../ian';
import { scrollPageToTop } from '../../utils/scrollTop';

interface CompanyDashboardProps {
  currentUser: AuthUser;
  onViewReport: (record: CompletedTestRecord, options?: { initialTab?: string; openComplete?: boolean }) => void;
  onStartTestAsEmployee: () => void;
  onTestInviteUrl?: (url: string) => void;
  onOpenOffers?: () => void;
  hideIan?: boolean;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({
  currentUser,
  onViewReport,
  onStartTestAsEmployee,
  onTestInviteUrl,
  onOpenOffers,
  hideIan = false,
}) => {
  const [activeTab, setActiveTab] = useState<'collaborators' | 'matrix' | 'table' | 'interrelations' | 'leaders' | 'link' | 'candidates' | 'sync'>('collaborators');
  const [tests, setTests] = useState<CompletedTestRecord[]>(getStoredTests());
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [showAreasManager, setShowAreasManager] = useState(false);
  const [, setSyncTick] = useState(0);
  const bridgeHandlersRef = React.useRef<{
    onViewReport: CompanyDashboardProps['onViewReport'];
    onOpenPdi: (rec?: CompletedTestRecord) => void;
    onNavigateSection: (sec: string) => void;
    onOpenOffers: () => void;
    onOpenCompanyTestsLinks: () => void;
  } | null>(null);

  useEffect(() => {
    if (!hideIan) return;
    const areaMap: Record<string, IanNavigationContext['area']> = {
      matrix: 'company_matrix',
      interrelations: 'company_interrelations',
      leaders: 'company_leaders',
      link: 'company_link',
    };
    const labelMap: Record<string, string> = {
      collaborators: 'Painel Empresa · Colaboradores',
      matrix: 'Painel Empresa · Matriz do Time',
      table: 'Painel Empresa · Tabela',
      interrelations: 'Painel Empresa · Interrelações',
      leaders: 'Painel Empresa · Lideranças',
      link: 'Painel Empresa · Testes & Links',
    };
    registerIanLiveBridge({
      source: 'company',
      navigationContext: {
        area: areaMap[activeTab] || 'company_collaborators',
        pageLabel: labelMap[activeTab] || 'Painel Empresa',
      },
      onViewReport: (rec, opts) => bridgeHandlersRef.current?.onViewReport(rec, opts),
      onOpenPdi: (rec) => bridgeHandlersRef.current?.onOpenPdi(rec),
      onNavigateSection: (sec) => bridgeHandlersRef.current?.onNavigateSection(sec),
      onOpenOffers: () => bridgeHandlersRef.current?.onOpenOffers(),
      onOpenCompanyTestsLinks: () => bridgeHandlersRef.current?.onOpenCompanyTestsLinks(),
    });
  }, [hideIan, activeTab]);

  useEffect(() => {
    if (!hideIan) return;
    return () => clearIanLiveBridge('company');
  }, [hideIan]);

  useEffect(() => {
    const refresh = () => {
      setTests(getStoredTests());
      setSyncTick((v) => v + 1);
    };
    window.addEventListener(AUTH_STORE_EVENT, refresh);
    window.addEventListener(LICENSING_EVENT, refresh);
    window.addEventListener(FINANCIAL_EVENT, refresh);
    window.addEventListener(USERS_ADMIN_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(AUTH_STORE_EVENT, refresh);
      window.removeEventListener(LICENSING_EVENT, refresh);
      window.removeEventListener(FINANCIAL_EVENT, refresh);
      window.removeEventListener(USERS_ADMIN_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  if (!currentUser) return null;

  const paymentAccess = getUserPaymentAccessStatus(currentUser);
  const isReadOnlyLocalMode = paymentAccess.isReadOnlyLocalMode;

  const companies = getStoredCompanies();
  const company =
    companies.find((c) => c.id === currentUser.companyId) ||
    companies[0] || {
      id: currentUser.companyId || `empresa_pendente_${currentUser.id}`,
      name: currentUser.companyName || 'Minha Empresa',
      accessCode: 'EMPRESA-2026',
      departmentList: ['Geral'],
      createdAt: new Date().toISOString(),
    };

  const companyTestsAll = useMemo(
    () => tests.filter((t) => t.companyId === company.id),
    [tests, company.id]
  );

  const companyTests = useMemo(
    () => companyTestsAll.filter((t) => t.audience !== 'candidato'),
    [companyTestsAll]
  );

  const candidateTests = useMemo(
    () => companyTestsAll.filter((t) => t.audience === 'candidato'),
    [companyTestsAll]
  );

  const analytics = useMemo(
    () => computeCompanyAnalytics(companyTests, company, getInviteLinks()),
    [companyTests, company]
  );

  const uniqueDiscMembers = analytics.uniqueDiscMembers;

  const handleAddMember = (newMember: CompletedTestRecord) => {
    const withCompany: CompletedTestRecord = {
      ...newMember,
      companyId: company.id,
      companyName: company.name,
      audience: 'colaborador',
    };
    const updated = saveCompletedTest(withCompany);
    setTests(updated);
  };

  const handlePromoteCandidate = (rec: CompletedTestRecord) => {
    const updated = saveCompletedTest({ ...rec, audience: 'colaborador' });
    setTests(updated);
  };

  const handleDeleteMember = (memberId: string) => {
    const updated = deleteCompletedTest(memberId);
    setTests(updated);
  };

  const handleSaveDepartments = (nextDepartmentList: string[]) => {
    saveCompany({ ...company, departmentList: nextDepartmentList });
    setSyncTick((v) => v + 1);
  };

  const handleRenameDepartment = (oldName: string, newName: string) => {
    const currentList = (company.departmentList || []).map((d) => d.trim()).filter(Boolean);
    const replaced = currentList.map((d) => (d === oldName ? newName : d));
    if (!replaced.includes(newName)) replaced.push(newName);
    saveCompany({ ...company, departmentList: Array.from(new Set(replaced)) });

    const matchingIds = companyTestsAll
      .filter((t) => ((t.department || 'Geral').trim() || 'Geral') === oldName)
      .map((t) => ({ id: t.id, department: newName }));
    if (matchingIds.length > 0) {
      setTests(updateCompletedTestsDepartment(matchingIds));
    }
    if (selectedArea === oldName) setSelectedArea(newName);
    setSyncTick((v) => v + 1);
  };

  const handleDeleteDepartment = (areaName: string, moveToArea: string) => {
    const target = moveToArea.trim() || 'Geral';
    const currentList = (company.departmentList || []).map((d) => d.trim()).filter(Boolean);
    const nextList = currentList.filter((d) => d !== areaName);
    const matchingIds = companyTestsAll
      .filter((t) => ((t.department || 'Geral').trim() || 'Geral') === areaName)
      .map((t) => ({ id: t.id, department: target }));
    if (matchingIds.length > 0) {
      setTests(updateCompletedTestsDepartment(matchingIds));
      if (!nextList.includes(target)) nextList.push(target);
    }
    saveCompany({ ...company, departmentList: Array.from(new Set(nextList)) });
    if (selectedArea === areaName) setSelectedArea('all');
    setSyncTick((v) => v + 1);
  };

  const handleChangeEmployeeDepartment = (recordIds: string[], nextArea: string) => {
    const updated = updateCompletedTestsDepartment(
      recordIds.map((id) => ({ id, department: nextArea }))
    );
    setTests(updated);
  };

  const handleSelectTab = (tab: 'collaborators' | 'matrix' | 'interrelations' | 'leaders' | 'link' | 'candidates' | 'sync') => {
    setActiveTab(tab);
    scrollPageToTop();
  };

  useEffect(() => {
    const onBack = (ev: Event) => {
      if (showAreasManager) {
        ev.preventDefault();
        setShowAreasManager(false);
        return;
      }
      if (activeTab !== 'collaborators') {
        ev.preventDefault();
        setActiveTab('collaborators');
        scrollPageToTop();
      }
    };
    window.addEventListener('comet-navigate-back', onBack);
    return () => window.removeEventListener('comet-navigate-back', onBack);
  }, [activeTab, showAreasManager]);

  bridgeHandlersRef.current = {
    onViewReport,
    onOpenPdi: (rec) => {
      const target = rec || uniqueDiscMembers[0];
      if (target) onViewReport(target, { initialTab: 'pdi' });
      else handleSelectTab('matrix');
    },
    onNavigateSection: (sec) => {
      if (
        sec === 'collaborators' ||
        sec === 'matrix' ||
        sec === 'interrelations' ||
        sec === 'leaders' ||
        sec === 'link'
      ) {
        handleSelectTab(sec);
      }
    },
    onOpenOffers: () => onOpenOffers?.(),
    onOpenCompanyTestsLinks: () => handleSelectTab('link'),
  };

  // Style counts (base DISC deduplicada por colaborador único)
  const styleCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  uniqueDiscMembers.forEach((t) => {
    if (t.primaryStyle) styleCounts[t.primaryStyle] = (styleCounts[t.primaryStyle] || 0) + 1;
  });

  return (
    <div
      style={{ fontFamily: SANS }}
      className="w-full min-h-[calc(100dvh-56px)] pb-6 px-3 sm:px-6 lg:px-8 space-y-5 transition-all duration-300"
    >
      {/* Navegação Fixa Próxima ao Menu Superior: Colaboradores, Avaliação DISC do Time, Interrelações, Liderança e Testes e Links */}
      <div className="sticky top-[56px] z-40 -mx-3 sm:-mx-6 lg:-mx-8 px-3 sm:px-6 lg:px-8 pt-2.5 bg-[#F7F8FC]/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => handleSelectTab('collaborators')}
          className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'collaborators' || activeTab === 'table'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Colaboradores</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('matrix')}
          className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'matrix'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Avaliações DISC</span>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            · {uniqueDiscMembers.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('interrelations')}
          className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'interrelations'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <GitFork className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span>Interrelações</span>
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            · Novo
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('leaders')}
          className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'leaders'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Crown className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Liderança</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('link')}
          className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'link'
              ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Testes e Links</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('candidates')}
          className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'candidates'
              ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-300'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <UserPlus className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>Candidatos</span>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            · {candidateTests.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTab('sync')}
          className={`pb-2.5 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeTab === 'sync'
              ? 'border-[#F26522] text-[#F26522]'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Smartphone className="w-4 h-4 text-[#F26522] shrink-0" />
          <span>App &amp; Drive</span>
        </button>

        {onOpenOffers && (
          <div className="ml-auto mb-1.5 flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenOffers}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap shadow-xs transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Ofertas &amp; Planos</span>
            </button>
          </div>
        )}
      </div>

      {isReadOnlyLocalMode && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
            <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-bold">Modo Somente Leitura</span>
            <span className="text-amber-800/90 dark:text-amber-300">
              · Novos testes e links desativados; relatórios locais da equipe preservados.
            </span>
          </div>
          <div className="flex items-center gap-2">
            {companyTests.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  exportCompletedTestsToExcel(companyTests, `COMET-${company.name || 'Equipe'}`)
                }
                className="px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Baixar Excel (.xls)</span>
              </button>
            )}
            {onOpenOffers && (
              <button
                type="button"
                onClick={onOpenOffers}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
              >
                Regularizar Plano
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── ABA 1: AVALIAÇÃO DO TIME (MATRIZ DISC DE EQUIPE & DINÂMICAS) ── */}
      {activeTab === 'matrix' && (
        <TeamMatrixView
          members={uniqueDiscMembers}
          allTests={companyTests}
          companyName={company.name}
          companyCnpj={company.cnpj}
          companyDepartments={company.departmentList}
          analytics={analytics}
          onViewReport={onViewReport}
          onAddMember={handleAddMember}
          onDeleteMember={handleDeleteMember}
          onOpenTestsLinks={() => handleSelectTab('link')}
        />
      )}

      {/* ── ABA 2: COLABORADORES (QUADRO DE LÍDERES & EQUIPE - IMAGEM 1) ── */}
      {(activeTab === 'collaborators' || activeTab === 'table') && (
        <div className="space-y-6">
          {/* Estatísticas e Distribuição DISC do Time — responsivo mobile até notebook full width */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
            <div className="col-span-2 sm:col-span-1 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between min-w-0">
              <div>
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate">Avaliados</span>
                  <Users className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                </div>
                <div style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {analytics.totalUniqueCollaborators}
                </div>
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate tabular-nums" title="Colaboradores únicos e total de testes aplicados">
                {uniqueDiscMembers.length} com DISC · {companyTests.length} testes
              </div>
            </div>

            {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => (
              <div key={k} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate" style={{ color: T[k].hex }}>
                      Estilo {k} · {T[k].label}
                    </span>
                    <span
                      style={{ background: T[k].hex }}
                      className="w-5 h-5 rounded-md text-white text-[10px] font-black flex items-center justify-center shrink-0"
                    >
                      {k}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span style={{ fontFamily: FONT, color: T[k].hex }} className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                      {styleCounts[k]}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-400 font-medium tabular-nums">
                      ({uniqueDiscMembers.length ? Math.round((styleCounts[k] / uniqueDiscMembers.length) * 100) : 0}%)
                    </span>
                  </div>
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate" title={T[k].tag}>
                  {T[k].tag}
                </div>
              </div>
            ))}
          </div>

          {/* Barra de Áreas / Turmas (filtrar colaboradores e abrir gestão / inter-relações) */}
          <CompanyAreasBar
            company={company}
            tests={companyTests}
            selectedArea={selectedArea}
            onSelectArea={setSelectedArea}
            onOpenManager={() => setShowAreasManager(true)}
            onOpenInterrelationsForArea={(area) => {
              setSelectedArea(area);
              handleSelectTab('interrelations');
            }}
          />

          {/* Comparativo entre Áreas & Quem ainda falta responder? */}
          <CompanyAreasInsightsCard
            companyName={company.name}
            companyDepartments={company.departmentList}
            tests={companyTests}
            selectedArea={selectedArea}
            onSelectArea={setSelectedArea}
            onOpenTestsLinks={() => handleSelectTab('link')}
          />

          {/* Card da Imagem 1: Quadro Detalhado dos Membros Cadastrados */}
          <CollaboratorsListCard
            members={companyTests}
            companyName={company.name}
            companyAreas={company.departmentList}
            selectedArea={selectedArea}
            onChangeEmployeeDepartment={handleChangeEmployeeDepartment}
            onViewReport={onViewReport}
            onDeleteMember={handleDeleteMember}
            onAddMember={
              isReadOnlyLocalMode
                ? () => (onOpenOffers ? onOpenOffers() : handleSelectTab('link'))
                : onStartTestAsEmployee
            }
          />
        </div>
      )}

      {/* ── ABA 3: INTER-RELAÇÕES DISC DO TIME ── */}
      {activeTab === 'interrelations' && (
        <InterrelationsTab
          members={companyTests}
          companyId={company.id}
          companyName={company.name}
          companyDepartments={company.departmentList}
          selectedDepartment={selectedArea}
          onSelectDepartment={setSelectedArea}
          onManageAreas={() => setShowAreasManager(true)}
        />
      )}

      {/* ── ABA 4: LÍDERES (DIAGNÓSTICO ESTRATÉGICO DA LIDERANÇA / FIT DO LÍDER) ── */}
      {activeTab === 'leaders' && (
        <div className="space-y-6">
          <LeadershipDiagnosis
            members={uniqueDiscMembers}
            allCompanyTests={companyTests}
            onViewReport={onViewReport}
            onOpenTestsLinks={() => handleSelectTab('link')}
          />
        </div>
      )}

      {/* ── ABA 5: TESTES, PLANOS & GERAÇÃO DE LINKS PARA COLABORADORES ── */}
      {activeTab === 'link' && (
        <CompanyTestsLinksPanel
          company={company}
          analytics={analytics}
          onTestInviteUrl={onTestInviteUrl}
        />
      )}

      {/* ── ABA 5B: CANDIDATOS A VAGAS DE EMPREGO ── */}
      {activeTab === 'candidates' && (
        <CandidatesPanel
          candidates={candidateTests}
          teamMembers={uniqueDiscMembers}
          companyName={company.name}
          onViewReport={onViewReport}
          onDeleteRecord={handleDeleteMember}
          onPromoteToCollaborator={handlePromoteCandidate}
          onOpenCandidateLinkGenerator={() => handleSelectTab('link')}
        />
      )}

      {/* ── ABA 6: APP (PWA), PASTA LOCAL & DRIVE/SHEETS INDIVIDUAL CONECTADO AO MESTRE ── */}
      {activeTab === 'sync' && (
        <WorkspaceSyncPanel
          mode="empresa"
          companyId={company.id}
          companyName={company.name}
          testsForBackup={companyTestsAll}
        />
      )}

      {/* ── AMBIENTE CENTRAL DO IAN ── */}
      {!hideIan && (
        <IanWorkspace
          currentUser={currentUser}
          companyId={company.id}
          navigationContext={{
            area: (activeTab === 'matrix'
              ? 'company_matrix'
              : activeTab === 'interrelations'
              ? 'company_interrelations'
              : activeTab === 'leaders'
              ? 'company_leaders'
              : activeTab === 'link'
              ? 'company_link'
              : activeTab === 'candidates'
              ? 'company_candidates'
              : activeTab === 'sync'
              ? 'company_sync'
              : 'company_collaborators') as IanNavigationContext['area'],
          }}
          onViewReport={onViewReport}
          onOpenPdi={(rec) => {
            const target = rec || uniqueDiscMembers[0];
            if (target) {
              onViewReport(target, { initialTab: 'pdi' });
            } else {
              handleSelectTab('matrix');
            }
          }}
          onNavigateSection={(sec) => {
            if (
              sec === 'collaborators' ||
              sec === 'matrix' ||
              sec === 'interrelations' ||
              sec === 'leaders' ||
              sec === 'link' ||
              sec === 'candidates' ||
              sec === 'sync'
            ) {
              handleSelectTab(sec);
            }
          }}
          onOpenOffers={() => onOpenOffers?.()}
          onOpenCompanyTestsLinks={() => handleSelectTab('link')}
        />
      )}

      {/* ── MODAL: GERENCIAR ÁREAS / TURMAS DA EMPRESA ── */}
      {showAreasManager && (
        <CompanyAreasManagerModal
          company={company}
          tests={companyTests}
          onClose={() => setShowAreasManager(false)}
          onSaveDepartments={handleSaveDepartments}
          onRenameDepartment={handleRenameDepartment}
          onDeleteDepartment={handleDeleteDepartment}
          onOpenInterrelationsForArea={(area) => {
            setSelectedArea(area);
            handleSelectTab('interrelations');
          }}
        />
      )}
    </div>
  );
};
