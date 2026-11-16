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
import { DiscStyle } from '../../types/disc';
import { TeamMatrixView } from '../../components/team/TeamMatrixView';
import { CollaboratorsListCard } from '../../components/team/CollaboratorsListCard';
import { InterrelationsTab } from '../interrelations/InterrelationsTab';
import { LeadershipDiagnosis } from '../../components/team/LeadershipDiagnosis';
import { IntegratedReportModal } from '../../components/integrated-report/IntegratedReportModal';
import { scrollPageToTop } from '../../utils/scrollTop';
import {
  ShieldCheck,
  Building2,
  Users,
  FileCheck2,
  ExternalLink,
  Search,
  Plus,
  Layers,
  Copy,
  CheckCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  GitFork,
  Crown,
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: AuthUser;
  onViewReport: (record: CompletedTestRecord) => void;
  onStartTest: (companyId?: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onViewReport,
  onStartTest,
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'collaborators' | 'interrelations' | 'leaders' | 'tests' | 'companies' | 'testModules'>('matrix');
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

  // Selected company members for team views
  const matrixMembers =
    matrixCompanyId === 'all'
      ? tests
      : tests.filter((t) => t.companyId === matrixCompanyId);

  const selectedMatrixCompanyName =
    matrixCompanyId === 'all'
      ? 'Todas as Empresas (Consolidado Global)'
      : companies.find((c) => c.id === matrixCompanyId)?.name || 'Empresa';

  return (
    <div style={{ fontFamily: SANS }} className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Top Banner Admin */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-slate-950 p-2.5 rounded-2xl border border-slate-800 flex items-center justify-center shrink-0 shadow-md">
            <img src="/logo.png" alt="Assessment COMET" className="h-9 sm:h-10 w-auto object-contain" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-400">
              Painel de Controle Master
            </div>
            <h1 style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-bold">
              Administração Global do Sistema
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Acesso completo a todas as abas, testes, matrizes, inter-relações e diagnósticos de liderança de todas as empresas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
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
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#F26522] text-white hover:bg-[#d95517] transition-all cursor-pointer shadow-md flex items-center gap-2"
            title="Gerar Relatório Integrado do Assessment COMET"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>Relatório Integrado COMET</span>
          </button>
          <button
            onClick={() => onStartTest()}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shadow-xs"
          >
            Realizar Teste Master
          </button>
        </div>
      </div>

      {/* Global KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total de Testes</span>
            <FileCheck2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {tests.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Concluídos em todo o sistema</div>
        </div>

        <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Empresas Ativas</span>
            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {companies.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Com links de acesso gerados</div>
        </div>

        <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Catálogo de Testes</span>
            <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {AVAILABLE_TESTS.length}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">1 Ativo (DISC) · 4 em expansão</div>
        </div>

        <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Participantes</span>
            <Users className="w-4 h-4 text-rose-600 dark:text-rose-400" />
          </div>
          <div style={{ fontFamily: FONT }} className="text-3xl font-extrabold text-slate-900 dark:text-white">
            {new Set(tests.map((t) => t.participantName)).size}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Pessoas únicas avaliadas</div>
        </div>
      </div>

      {/* Tabs de Navegação (Todas as abas da empresa + Gestão de Empresas e Testes) */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 flex-wrap overflow-x-auto">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'matrix'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Avaliação do Time</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 font-bold">
            {matrixMembers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('collaborators')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'collaborators'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4 text-slate-500" />
          <span>Colaboradores</span>
        </button>

        <button
          onClick={() => setActiveTab('interrelations')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'interrelations'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <GitFork className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>Inter-relações</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
            Novo
          </span>
        </button>

        <button
          onClick={() => setActiveTab('leaders')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'leaders'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Crown className="w-4 h-4 text-amber-500" />
          <span>Líderes</span>
        </button>

        <button
          onClick={() => setActiveTab('tests')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'tests'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <span>Todos os Testes</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
            {tests.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('companies')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'companies'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <span>Gestão de Empresas</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
            {companies.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('testModules')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'testModules'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <span>Módulos de Testes</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
            {AVAILABLE_TESTS.length}
          </span>
        </button>
      </div>

      {/* Seletor Global de Empresa para as abas operacionais */}
      {(activeTab === 'matrix' || activeTab === 'collaborators' || activeTab === 'interrelations' || activeTab === 'leaders') && (
        <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Empresa Selecionada para Análise:</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Filtre por empresa específica ou visualize o consolidado global</div>
            </div>
          </div>

          <select
            value={matrixCompanyId}
            onChange={(e) => setMatrixCompanyId(e.target.value)}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-100 cursor-pointer"
          >
            <option value="all">Todas as Empresas (Consolidado Global)</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({tests.filter((t) => t.companyId === c.id).length} membros)
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ── TAB 1: AVALIAÇÃO DO TIME (MATRIZ DISC) ── */}
      {activeTab === 'matrix' && (
        <div className="space-y-6">
          <TeamMatrixView
            members={matrixMembers}
            companyName={selectedMatrixCompanyName}
            onViewReport={onViewReport}
            onAddMember={handleAddMember}
            onDeleteMember={handleDeleteMember}
          />
        </div>
      )}

      {/* ── TAB 2: COLABORADORES ── */}
      {activeTab === 'collaborators' && (
        <div className="space-y-6">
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
        </div>
      )}

      {/* ── TAB 3: INTER-RELAÇÕES ── */}
      {activeTab === 'interrelations' && (
        <div className="space-y-6">
          <InterrelationsTab
            members={matrixMembers}
            companyName={selectedMatrixCompanyName}
          />
        </div>
      )}

      {/* ── TAB 4: LÍDERES ── */}
      {activeTab === 'leaders' && (
        <div className="space-y-6">
          <LeadershipDiagnosis members={matrixMembers} />
        </div>
      )}

      {/* ── TAB 5: TODOS OS TESTES ── */}
      {activeTab === 'tests' && (
        <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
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
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-100"
                />
              </div>

              <select
                value={selectedCompanyFilter}
                onChange={(e) => setSelectedCompanyFilter(e.target.value)}
                className="py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden"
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
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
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
                      <div className="text-slate-400 dark:text-slate-400 text-[11px]">{rec.participantEmail || 'Individual'}</div>
                    </td>
                    <td className="py-4 px-6">
                      {rec.companyName ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">
                          <Building2 className="w-3 h-3" />
                          <span>{rec.companyName}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          <Users className="w-3 h-3" />
                          <span>Autoconhecimento (Pessoal)</span>
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-700 dark:text-slate-300 font-semibold">
                      {rec.testTitle || 'DISC'}
                    </td>
                    <td className="py-4 px-6">
                      {rec.testType === 'scarf' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30">
                          <span>SCARF</span>
                          <span>·</span>
                          <span>Sensibilidade Social</span>
                        </span>
                      ) : rec.testType === 'tki' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30">
                          <span>Conflitos TKI</span>
                        </span>
                      ) : rec.testType === 'sei' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30">
                          <span>SEI 360°</span>
                        </span>
                      ) : rec.testType === 'bigfive' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30">
                          <span>Big Five (IPIP-120)</span>
                        </span>
                      ) : rec.testType === 'ysq' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30">
                          <span>Esquemas YSQ-S3</span>
                        </span>
                      ) : rec.testType === 'apego' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30">
                          <span>Apego Adulto</span>
                        </span>
                      ) : rec.testType === 'triade' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30">
                          <span>Tríade Obscura SD3</span>
                        </span>
                      ) : rec.testType === 'mapamental' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30">
                          <span>Perfil Mental</span>
                        </span>
                      ) : rec.testType === 'mindset_top' || rec.testType === 'mentalidade' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                          <span>Mindset de Crescimento</span>
                        </span>
                      ) : rec.testType === 'sabotadores' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30">
                          <span>Sabotadores da Mente</span>
                        </span>
                      ) : rec.testType === 'ancoras' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30">
                          <span>P³ - Perfil Profissional Potencial</span>
                        </span>
                      ) : rec.testType === 'ie' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30">
                          <span>Inteligência Emocional</span>
                        </span>
                      ) : rec.testType === 'ders' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30">
                          <span>DERS-36 · Regulação Emocional</span>
                        </span>
                      ) : rec.testType === 'peap' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30">
                          <span>PEAP · Realização</span>
                        </span>
                      ) : rec.testType === 'perma' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/30">
                          <span>PERMA · Bem-Estar</span>
                        </span>
                      ) : rec.testType === 'temperamento' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30">
                          <span>4 Temperamentos</span>
                        </span>
                      ) : rec.testType === 'tci' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">
                          <span>TCI · Temperamento &amp; Caráter</span>
                        </span>
                      ) : rec.testType === 'kts' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/30">
                          <span>KTS-II · Temperamento Keirsey</span>
                        </span>
                      ) : rec.testType === 'reacao' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-500/30">
                          <span>Padrão de Reação</span>
                        </span>
                      ) : (
                        <span
                          style={{
                            background: `${T[rec.primaryStyle]?.hex || '#F26522'}18`,
                            color: T[rec.primaryStyle]?.hex || '#F26522',
                            borderColor: `${T[rec.primaryStyle]?.hex || '#F26522'}40`,
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border"
                        >
                          <span>{rec.primaryStyle}</span>
                          <span>·</span>
                          <span>{T[rec.primaryStyle]?.label || 'Perfil'}</span>
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-[11px]">
                      <span style={{ color: T.D.hex }}>D:{rec.scores.D}%</span>{' '}
                      <span style={{ color: T.I.hex }}>I:{rec.scores.I}%</span>{' '}
                      <span style={{ color: T.S.hex }}>S:{rec.scores.S}%</span>{' '}
                      <span style={{ color: T.C.hex }}>C:{rec.scores.C}%</span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400">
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F26522]/10 hover:bg-[#F26522]/20 text-[#F26522] border border-[#F26522]/30 font-bold text-xs transition-colors cursor-pointer shadow-2xs"
                          title="Gerar Relatório Integrado COMET"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />
                          <span>Integrado</span>
                        </button>
                        <button
                          onClick={() => onViewReport(rec)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-2xs"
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

      {/* ── TAB 6: GESTÃO DE EMPRESAS ── */}
      {activeTab === 'companies' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold text-slate-900 dark:text-white">
                Empresas Cadastradas & Links Gerados
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gerencie as organizações parceiras e seus respectivos links de aplicação de testes
              </p>
            </div>
            <button
              onClick={() => setShowNewCompanyModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Nova Empresa</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {companies.map((comp) => {
              const compTests = tests.filter((t) => t.companyId === comp.id);
              const inviteLink = generateCompanyInviteLink(comp.id, 'disc');
              const isCopied = copiedCompanyId === comp.id;

              return (
                <div
                  key={comp.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xs border border-slate-200/80 dark:border-slate-800 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                        {comp.name}
                      </h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-mono">
                        {comp.accessCode}
                      </span>
                    </div>
                    {comp.cnpj && (
                      <div className="text-xs text-slate-400">CNPJ: {comp.cnpj}</div>
                    )}
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
                      <span>Testes Concluídos:</span>
                      <strong className="text-slate-900 dark:text-white font-mono">{compTests.length}</strong>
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
                      Ver Matriz & Equipe
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB 7: MÓDULOS DE TESTES ── */}
      {activeTab === 'testModules' && (
        <div className="space-y-6">
          <div>
            <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold text-slate-900 dark:text-white">
              Catálogo de Módulos de Testes do Sistema
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gerencie os instrumentos psicométricos e comportamentais disponíveis na plataforma
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {AVAILABLE_TESTS.map((test) => {
              const isActive = test.status === 'active';
              return (
                <div
                  key={test.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xs border ${
                    isActive
                      ? 'border-indigo-200 dark:border-indigo-800'
                      : 'border-slate-200 dark:border-slate-800 opacity-75'
                  } space-y-4 flex flex-col justify-between`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                        {test.name}
                      </h4>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {isActive ? 'Ativo na Plataforma' : 'Em Breve'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {test.description}
                    </p>
                    <div className="text-[11px] text-slate-400">
                      Duração estimada: <strong>{test.estimatedMinutes} minutos</strong>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Versão 1.0 · COMET Engine</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {isActive ? 'Disponível para Aplicação' : 'Em Desenvolvimento'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal para Cadastrar Nova Empresa */}
      {showNewCompanyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800">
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
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Nome da Empresa *
                </label>
                <input
                  type="text"
                  required
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="Ex: Nexus Corp"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  CNPJ (Opcional)
                </label>
                <input
                  type="text"
                  value={newCompanyCnpj}
                  onChange={(e) => setNewCompanyCnpj(e.target.value)}
                  placeholder="00.000.000/0001-00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Código de Acesso (Opcional)
                </label>
                <input
                  type="text"
                  value={newCompanyCode}
                  onChange={(e) => setNewCompanyCode(e.target.value)}
                  placeholder="Ex: NEXUS-2026"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900"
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
      {/* ── MODAL RELATÓRIO INTEGRADO INTELIGENTE DO ASSESSMENT COMET ── */}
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
