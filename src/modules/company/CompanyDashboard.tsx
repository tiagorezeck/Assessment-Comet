import React, { useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import {
  deleteCompletedTest,
  generateCompanyInviteLink,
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
  Building2,
  Copy,
  CheckCheck,
  Search,
  ExternalLink,
  Users,
  FileText,
  Layers,
  Sparkles,
  GitFork,
  Link2,
  Send,
  Crown,
} from 'lucide-react';
import { InterrelationsTab } from '../interrelations/InterrelationsTab';
import { IntegratedReportModal } from '../../components/integrated-report/IntegratedReportModal';
import { scrollPageToTop } from '../../utils/scrollTop';

interface CompanyDashboardProps {
  currentUser: AuthUser;
  onViewReport: (record: CompletedTestRecord) => void;
  onStartTestAsEmployee: () => void;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({
  currentUser,
  onViewReport,
  onStartTestAsEmployee,
}) => {
  const [activeTab, setActiveTab] = useState<'matrix' | 'collaborators' | 'table' | 'interrelations' | 'leaders' | 'link'>('matrix');
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStyleFilter, setSelectedStyleFilter] = useState<string>('all');
  const [tests, setTests] = useState<CompletedTestRecord[]>(getStoredTests());
  const [selectedIntegratedReportUser, setSelectedIntegratedReportUser] = useState<AuthUser | null>(null);

  if (!currentUser) return null;

  const companies = getStoredCompanies();
  const company = companies.find((c) => c.id === currentUser.companyId) || companies[0];

  const companyTests = tests.filter((t) => t.companyId === company.id);

  const inviteLink = generateCompanyInviteLink(company.id, 'disc');

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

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

  const filteredTests = companyTests.filter((t) => {
    const matchesSearch =
      t.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.department && t.department.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStyle = selectedStyleFilter === 'all' || t.primaryStyle === selectedStyleFilter;
    return matchesSearch && matchesStyle;
  });

  // Style counts
  const styleCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  companyTests.forEach((t) => {
    if (t.primaryStyle) styleCounts[t.primaryStyle] = (styleCounts[t.primaryStyle] || 0) + 1;
  });

  return (
    <div
      style={{ fontFamily: SANS }}
      className={`mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 transition-all duration-300 ${
        activeTab === 'interrelations' ? 'max-w-[1500px]' : 'max-w-6xl'
      }`}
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
            <span>Link de Coleta</span>
          </button>
          <button
            onClick={onStartTestAsEmployee}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-2 border border-slate-200 dark:border-slate-700"
          >
            <FileText className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>Simular Teste</span>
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
              ? 'border-indigo-900 text-indigo-950 dark:border-indigo-400 dark:text-indigo-300'
              : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Link</span>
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
          {/* Estatísticas e Distribuição DISC do Time — 5 cards em linha única */}
          <div className="grid grid-cols-5 gap-3 sm:gap-4">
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

      {/* ── ABA 4: LINK EXCLUSIVO DE COLETA DE TESTES ── */}
      {activeTab === 'link' && (
        <div className="space-y-6">
          {/* Caixa de Geração e Envio de Link para Empregados */}
          <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg border border-slate-800">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-3 border border-emerald-500/30">
                Link Exclusivo de Coleta de Testes
              </span>
              <h2 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold mb-2">
                Envie este link para os colaboradores da {company.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mb-5 leading-relaxed">
                Ao abrir este link, o colaborador responderá à avaliação DISC vinculada diretamente à sua empresa.
                O resultado aparecerá automaticamente na Matriz de Equipe e no Quadro em tempo real.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="flex-1 bg-black/40 border border-white/20 rounded-xl px-4 py-3 text-xs text-slate-200 font-mono truncate selection:bg-indigo-500">
                  {inviteLink}
                </div>
                <button
                  onClick={handleCopyLink}
                  className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <CheckCheck className="w-4 h-4 text-slate-950" />
                      <span>Link Copiado com Sucesso!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copiar Link do Colaborador</span>
                    </>
                  )}
                </button>
              </div>

              {/* Ações Rápidas */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    `Olá! Segue o link para preenchimento da Avaliação DISC da ${company.name}: ${inviteLink}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-2 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>Compartilhar via WhatsApp</span>
                </a>

                <button
                  onClick={onStartTestAsEmployee}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 border border-white/20 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-slate-300" />
                  <span>Simular Teste por este Link</span>
                </button>
              </div>
            </div>
          </div>

          {/* Orientações Práticas de Aplicação */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm mb-3">
                1
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                Envio Descomplicado
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Envie o link por WhatsApp, e-mail ou Slack. O colaborador acessa sem necessidade de criar contas ou senhas.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm mb-3">
                2
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                Duração: 10 a 15 Minutos
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Oriente os colaboradores a responderem de forma espontânea, em momento tranquilo e sem interrupções.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-6 shadow-xs border border-slate-200/80 dark:border-slate-800">
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-sm mb-3">
                3
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1.5">
                Atualização Instantânea
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Assim que finalizada, a devolutiva entra na Matriz de Equipe, Gráficos de Radar e Inter-relações.
              </p>
            </div>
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
