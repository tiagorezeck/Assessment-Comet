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
} from 'lucide-react';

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
  const [activeTab, setActiveTab] = useState<'matrix' | 'list'>('matrix');
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStyleFilter, setSelectedStyleFilter] = useState<string>('all');
  const [tests, setTests] = useState<CompletedTestRecord[]>(getStoredTests());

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
    <div style={{ fontFamily: SANS }} className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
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
            onClick={onStartTestAsEmployee}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-2 border border-slate-200 dark:border-slate-700"
          >
            <FileText className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>Simular Teste por este Link</span>
          </button>
        </div>
      </div>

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
        </div>
      </div>

      {/* Navegação entre Abas: Matriz de Equipe vs Lista de Colaboradores */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'matrix'
              ? 'border-indigo-900 text-indigo-950'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Matriz DISC de Equipe & Sinergia</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold">
            {companyTests.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('list')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'list'
              ? 'border-indigo-900 text-indigo-950'
              : 'border-transparent text-slate-400 hover:text-slate-700'
          }`}
        >
          <Layers className="w-4 h-4 text-slate-500" />
          <span>Lista de Colaboradores & Tabela</span>
        </button>
      </div>

      {/* ── ABA 1: MATRIZ DISC DE EQUIPE & DINÂMICAS COLETIVAS (IMAGENS 1, 2, 3, 4, 5) ── */}
      {activeTab === 'matrix' && (
        <TeamMatrixView
          members={companyTests}
          companyName={company.name}
          onViewReport={onViewReport}
          onAddMember={handleAddMember}
          onDeleteMember={handleDeleteMember}
        />
      )}

      {/* ── ABA 2: LISTA TRADICIONAL & FILTROS ── */}
      {activeTab === 'list' && (
        <div className="space-y-6">
          {/* Estatísticas e Distribuição DISC do Time */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-400 dark:text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider">Avaliados</span>
                <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              </div>
              <div style={{ fontFamily: FONT, color: NAVY }} className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {companyTests.length}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Colaboradores que concluíram o teste</div>
            </div>

            {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => (
              <div key={k} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-2xl p-5 shadow-2xs border border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: T[k].hex }}>
                    Estilo {k} · {T[k].label}
                  </span>
                  <span
                    style={{ background: T[k].hex }}
                    className="w-5 h-5 rounded-md text-white text-[10px] font-black flex items-center justify-center"
                  >
                    {k}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span style={{ fontFamily: FONT, color: T[k].hex }} className="text-3xl font-extrabold">
                    {styleCounts[k]}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-400">
                    ({companyTests.length ? Math.round((styleCounts[k] / companyTests.length) * 100) : 0}%)
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{T[k].tag}</div>
              </div>
            ))}
          </div>

          {/* Tabela de Colaboradores com Filtro */}
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold text-slate-900 dark:text-white">
                  Colaboradores Avaliados da {company.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Visualize os relatórios individuais completos de cada membro do time
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
                <div className="relative flex-1 sm:w-60">
                  <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por nome ou setor..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-100"
                  />
                </div>

                <select
                  value={selectedStyleFilter}
                  onChange={(e) => setSelectedStyleFilter(e.target.value)}
                  className="py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden"
                >
                  <option value="all">Todos os Estilos</option>
                  <option value="D">Dominância (D)</option>
                  <option value="I">Influência (I)</option>
                  <option value="S">Estabilidade (S)</option>
                  <option value="C">Conformidade (C)</option>
                </select>
              </div>
            </div>

            {filteredTests.length === 0 ? (
              <div className="text-center py-12 px-4">
                <Users className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">Nenhum colaborador encontrado</h4>
                <p className="text-xs text-slate-400 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Copie o link acima e envie para seus colaboradores para começar a receber as avaliações no painel.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-3.5 px-6">Colaborador</th>
                      <th className="py-3.5 px-6">Departamento</th>
                      <th className="py-3.5 px-6">Estilo Primário</th>
                      <th className="py-3.5 px-6">Pontuações DISC</th>
                      <th className="py-3.5 px-6">Data de Realização</th>
                      <th className="py-3.5 px-6 text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredTests.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-bold text-slate-900 dark:text-white text-sm">{rec.participantName}</div>
                          <div className="text-slate-400 dark:text-slate-400 text-[11px]">{rec.participantEmail || 'Acesso via link corporativo'}</div>
                        </td>
                        <td className="py-4 px-6 text-slate-600 dark:text-slate-300 font-medium">
                          {rec.department || 'Geral'}
                        </td>
                        <td className="py-4 px-6">
                          <span
                            style={{
                              background: `${T[rec.primaryStyle].hex}18`,
                              color: T[rec.primaryStyle].hex,
                              borderColor: `${T[rec.primaryStyle].hex}40`,
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border"
                          >
                            <span>{rec.primaryStyle}</span>
                            <span>·</span>
                            <span>{T[rec.primaryStyle].label}</span>
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex gap-2 text-[11px] font-mono font-bold">
                            <span style={{ color: T.D.hex }}>D:{rec.scores.D}%</span>
                            <span style={{ color: T.I.hex }}>I:{rec.scores.I}%</span>
                            <span style={{ color: T.S.hex }}>S:{rec.scores.S}%</span>
                            <span style={{ color: T.C.hex }}>C:{rec.scores.C}%</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-slate-500 dark:text-slate-400">
                          {new Date(rec.completedAt).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(rec.completedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => onViewReport(rec)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer shadow-2xs"
                          >
                            <span>Ver Relatório</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
