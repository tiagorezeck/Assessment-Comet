import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import {
  deleteCompletedTest,
  getStoredCompanies,
  getStoredTests,
  saveCompletedTest,
} from '../auth/authStore';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { DiscStyle } from '../../types/disc';
import { TeamMatrixView } from '../../components/team/TeamMatrixView';
import { CollaboratorsListCard } from '../../components/team/CollaboratorsListCard';
import { LeadershipDiagnosis } from '../../components/team/LeadershipDiagnosis';
import {
  Users,
  Sparkles,
  GitFork,
  Link2,
  Crown,
} from 'lucide-react';
import { InterrelationsTab } from '../interrelations/InterrelationsTab';
import { IntegratedReportModal } from '../../components/integrated-report/IntegratedReportModal';
import { CompanyTestsLinksPanel } from './CompanyTestsLinksPanel';
import { scrollPageToTop } from '../../utils/scrollTop';

interface CompanyDashboardProps {
  currentUser: AuthUser;
  onViewReport: (record: CompletedTestRecord) => void;
  onStartTestAsEmployee: () => void;
  onTestInviteUrl?: (url: string) => void;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({
  currentUser,
  onViewReport,
  onStartTestAsEmployee,
  onTestInviteUrl,
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'collaborators' | 'table' | 'interrelations' | 'leaders' | 'link'>('matrix');
  const [tests, setTests] = useState<CompletedTestRecord[]>(getStoredTests());
  const [selectedIntegratedReportUser, setSelectedIntegratedReportUser] = useState<AuthUser | null>(null);

  if (!currentUser) return null;

  const companies = getStoredCompanies();
  const company = companies.find((c) => c.id === currentUser.companyId) || companies[0];

  const companyTests = tests.filter((t) => t.companyId === company.id);

  const handleAddMember = (newMember: CompletedTestRecord) => {
    const withCompany: CompletedTestRecord = {
      ...newMember,
      companyId: company.id,
      companyName: company.name,
    };
    const updated = saveCompletedTest(withCompany);
    setTests(updated);
  };

  const handleDeleteMember = (memberId: string) => {
    const updated = deleteCompletedTest(memberId);
    setTests(updated);
  };

  // Style counts
  const styleCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  companyTests.forEach((t) => {
    if (t.primaryStyle) styleCounts[t.primaryStyle] = (styleCounts[t.primaryStyle] || 0) + 1;
  });

  return (
    <div
      style={{ fontFamily: SANS }}
      className="w-full min-h-[calc(100dvh-56px)] py-4 sm:py-6 px-3 sm:px-6 lg:px-8 space-y-6 transition-all duration-300"
    >
      {/* Header Empresa */}
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-slate-950 dark:bg-slate-900 border border-slate-800 p-2.5 rounded-2xl flex items-center justify-center shrink-0 shadow-sm">
            <img src="/logo.png" alt="Assessment COMET" className="h-9 sm:h-10 w-auto object-contain" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Módulo Corporativo
            </div>
            <h1 style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {company.name}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Código de Acesso: <strong className="text-slate-700 dark:text-slate-200">{company.accessCode}</strong> · CNPJ: {company.cnpj || 'Cadastrado'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              if (companyTests.length > 0) {
                const first = companyTests[0];
                setSelectedIntegratedReportUser({
                  id: first.participantId || first.id,
                  name: first.participantName,
                  email: first.participantEmail || '',
                  role: 'pessoal',
                  companyId: company.id,
                  companyName: company.name,
                  profissao: first.department,
                });
              } else {
                setSelectedIntegratedReportUser(currentUser);
              }
            }}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#F26522]/10 hover:bg-[#F26522]/20 text-[#F26522] border border-[#F26522]/30 transition-all cursor-pointer flex items-center gap-2 shadow-2xs"
            title="Gerar Relatório Integrado do Assessment COMET"
          >
            <Sparkles className="w-4 h-4 text-[#F26522]" />
            <span>Relatório Integrado COMET</span>
          </button>
          <button
            onClick={() => setActiveTab('link')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-2 border ${
              activeTab === 'link'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
            }`}
          >
            <Link2 className="w-4 h-4" />
            <span>Testes &amp; Links</span>
          </button>
        </div>
      </div>

      {/* Navegação entre Abas: Avaliação do Time, Colaboradores, Inter-relações, Líderes e Link */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'matrix'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Avaliação do Time</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 font-bold">
            {companyTests.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('collaborators')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'collaborators' || activeTab === 'table'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4 text-slate-500" />
          <span>Colaboradores</span>
        </button>

        <button
          onClick={() => setActiveTab('interrelations')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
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
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'leaders'
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Crown className="w-4 h-4 text-amber-500" />
          <span>Líderes</span>
        </button>

        <button
          onClick={() => setActiveTab('link')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'link'
              ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Testes &amp; Links</span>
        </button>
      </div>

      {/* ── ABA 1: AVALIAÇÃO DO TIME (MATRIZ DISC DE EQUIPE & DINÂMICAS) ── */}
      {activeTab === 'matrix' && (
        <TeamMatrixView
          members={companyTests}
          companyName={company.name}
          onViewReport={onViewReport}
          onAddMember={handleAddMember}
          onDeleteMember={handleDeleteMember}
        />
      )}

      {/* ── ABA 2: COLABORADORES (QUADRO DE LÍDERES & EQUIPE - IMAGEM 1) ── */}
      {(activeTab === 'collaborators' || activeTab === 'table') && (
        <div className="space-y-6">
          {/* Estatísticas e Distribuição DISC do Time — responsivo mobile até notebook full width */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-4 sm:p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
                  <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate">Avaliados</span>
                  <Users className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                </div>
                <div style={{ fontFamily: FONT, color: NAVY }} className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                  {companyTests.length}
                </div>
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate" title="Colaboradores que concluíram o teste">
                Concluíram o teste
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
                    <span style={{ fontFamily: FONT, color: T[k].hex }} className="text-2xl sm:text-3xl font-extrabold">
                      {styleCounts[k]}
                    </span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-400 font-medium">
                      ({companyTests.length ? Math.round((styleCounts[k] / companyTests.length) * 100) : 0}%)
                    </span>
                  </div>
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate" title={T[k].tag}>
                  {T[k].tag}
                </div>
              </div>
            ))}
          </div>

          {/* Card da Imagem 1: Quadro Detalhado dos Membros Cadastrados */}
          <CollaboratorsListCard
            members={companyTests}
            onViewReport={onViewReport}
            onViewIntegratedReport={(member) =>
              setSelectedIntegratedReportUser({
                id: member.participantId || member.id,
                name: member.participantName,
                email: member.participantEmail || '',
                role: 'pessoal',
                companyId: company.id,
                companyName: company.name,
                profissao: member.department,
              })
            }
            onDeleteMember={handleDeleteMember}
            onAddMember={onStartTestAsEmployee}
          />
        </div>
      )}

      {/* ── ABA 3: INTER-RELAÇÕES DISC DO TIME ── */}
      {activeTab === 'interrelations' && (
        <InterrelationsTab
          members={companyTests}
          companyName={company.name}
        />
      )}

      {/* ── ABA 4: LÍDERES (DIAGNÓSTICO ESTRATÉGICO DA LIDERANÇA / FIT DO LÍDER) ── */}
      {activeTab === 'leaders' && (
        <div className="space-y-6">
          <LeadershipDiagnosis members={companyTests} />
        </div>
      )}

      {/* ── ABA 5: TESTES, PLANOS & GERAÇÃO DE LINKS PARA COLABORADORES ── */}
      {activeTab === 'link' && (
        <CompanyTestsLinksPanel
          company={company}
          onTestInviteUrl={onTestInviteUrl}
        />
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
          availableParticipants={companyTests.map((t) => ({
            id: t.participantId || t.id,
            name: t.participantName,
            email: t.participantEmail || '',
            role: 'pessoal',
            companyId: company.id,
            companyName: company.name,
            profissao: t.department,
          }))}
          initialSelectedUserId={selectedIntegratedReportUser.id}
          companyName={company.name}
        />
      )}
    </div>
  );
};
