import React, { useMemo, useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { TeamDiscQuadrant } from './TeamDiscQuadrant';
import { TeamMemberSummaryCard } from './TeamMemberSummaryCard';
import { CompanyInsightsPanel } from './CompanyInsightsPanel';
import { CompanyExecutiveReportModal } from './CompanyExecutiveReportModal';
import {
  CompanyAnalyticsSnapshot,
  computeCompanyAnalytics,
} from '../../modules/interrelations/multiTestEnricher';
import {
  Users,
  UserPlus,
  Sparkles,
  Layers,
  X,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Filter,
} from 'lucide-react';

interface TeamMatrixViewProps {
  members: CompletedTestRecord[];
  allTests?: CompletedTestRecord[];
  companyName: string;
  companyCnpj?: string;
  companyDepartments?: string[];
  analytics?: CompanyAnalyticsSnapshot;
  onViewReport: (record: CompletedTestRecord) => void;
  onAddMember: (newMember: CompletedTestRecord) => void;
  onDeleteMember?: (memberId: string) => void;
  onOpenTestsLinks?: () => void;
}

export const TeamMatrixView: React.FC<TeamMatrixViewProps> = ({
  members,
  allTests,
  companyName,
  companyCnpj,
  companyDepartments,
  analytics: externalAnalytics,
  onViewReport,
  onAddMember,
  onDeleteMember,
  onOpenTestsLinks,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExecutiveReport, setShowExecutiveReport] = useState(false);
  const [focusedMemberId, setFocusedMemberId] = useState<string | null>(null);
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newStyle, setNewStyle] = useState<DiscStyle>('D');
  const [newBlend, setNewBlend] = useState('DI');
  const [newAvatarUrl, setNewAvatarUrl] = useState('');

  const resolvedAnalytics = useMemo(() => {
    if (externalAnalytics) return externalAnalytics;
    return computeCompanyAnalytics(
      allTests || members,
      {
        id: '',
        name: companyName,
        cnpj: companyCnpj,
        accessCode: '',
        departmentList: [],
        createdAt: '',
      },
      []
    );
  }, [externalAnalytics, allTests, members, companyName, companyCnpj]);

  const areaOptions = useMemo(() => {
    const set = new Set<string>();
    (companyDepartments || []).forEach((d) => {
      const clean = (d || '').trim();
      if (clean) set.add(clean);
    });
    members.forEach((m) => {
      const clean = (m.department || 'Geral').trim();
      if (clean) set.add(clean);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [companyDepartments, members]);

  const displayedMembers = useMemo(() => {
    if (departmentFilter === 'all') return members;
    return members.filter(
      (m) => ((m.department || 'Geral').trim() || 'Geral') === departmentFilter
    );
  }, [members, departmentFilter]);

  const focusedMember = useMemo(
    () => (focusedMemberId ? displayedMembers.find((m) => m.id === focusedMemberId) || null : null),
    [displayedMembers, focusedMemberId]
  );

  // Counts and percentages
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  displayedMembers.forEach((m) => {
    if (m.primaryStyle) counts[m.primaryStyle] = (counts[m.primaryStyle] || 0) + 1;
  });

  const total = displayedMembers.length || 1;
  const pD = Math.round((counts.D / total) * 100);
  const pI = Math.round((counts.I / total) * 100);
  const pS = Math.round((counts.S / total) * 100);
  const pC = Math.round((counts.C / total) * 100);

  // Diagnostic strengths
  const strengthsList: string[] = [];
  if (counts.I > 0) {
    strengthsList.push(
      'Excelente dinamismo de comunicação, acolhimento, moral elevado e facilidade de atrair e engajar pessoas.'
    );
  }
  if (counts.S > 0) {
    strengthsList.push(
      'Grande estabilidade, lealdade profunda, retenção de equipe e ambiente seguro e acolhedor.'
    );
  }
  if (counts.C > 0) {
    strengthsList.push(
      'Rigor nos detalhes, conformidade financeira/jurídica e excelência técnica nos processos e sistemas.'
    );
  }
  if (counts.D > 0) {
    strengthsList.push(
      'Foco assertivo em resultados, capacidade de superar metas desafiadoras e velocidade na tomada de decisões.'
    );
  }

  // Diagnostic warnings
  const warningsList: string[] = [];
  if (pD < 20) {
    warningsList.push(
      'Baixa proporção de perfil Dominante (D) — risco de hesitação em decisões difíceis e falta de direcionamento estratégico rápido.'
    );
  }
  if (pI < 20) {
    warningsList.push(
      'Baixa proporção de perfil Influente (I) — risco de comunicação excessivamente formal e menor engajamento coletivo.'
    );
  }
  if (pS < 20) {
    warningsList.push(
      'Baixa proporção de perfil Estável (S) — risco de sobrecarga, clima de tensão constante e atrito por excesso de mudanças.'
    );
  }
  if (pC < 20) {
    warningsList.push(
      'Baixa proporção de perfil Conforme (C) — risco de desvios técnicos, retrabalho e falta de métricas padronizadas.'
    );
  }

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    // Default scores based on chosen style
    const defaultScores: Scores = {
      D: newStyle === 'D' ? 88 : newBlend.includes('D') ? 70 : 35,
      I: newStyle === 'I' ? 90 : newBlend.includes('I') ? 75 : 40,
      S: newStyle === 'S' ? 86 : newBlend.includes('S') ? 70 : 45,
      C: newStyle === 'C' ? 92 : newBlend.includes('C') ? 75 : 40,
    };

    const newRecord: CompletedTestRecord = {
      id: `rec_${Date.now()}`,
      testType: 'disc',
      testTitle: 'DISC — Perfil Comportamental',
      participantName: newName.trim(),
      department: newDept.trim() || newRole.trim() || 'Geral',
      completedAt: new Date().toISOString(),
      scores: defaultScores,
      primaryStyle: newStyle,
      blendKey: newBlend,
      avatarUrl: newAvatarUrl.trim() || undefined,
    };

    onAddMember(newRecord);
    setNewName('');
    setNewRole('');
    setNewDept('');
    setNewAvatarUrl('');
    setShowAddModal(false);
  };

  return (
    <div style={{ fontFamily: SANS }} className="space-y-8 select-none">
      {/* ── HEADER MATRIZ DE EQUIPE (IMAGEM 1) ── */}
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Dinâmica de Liderança Coletiva</span>
          </div>
          <h2 style={{ fontFamily: FONT }} className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Matriz DISC de Equipe & Dinâmica de Grupo
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Visualize a distribuição de perfis da sua equipe em {companyName} para identificar sinergias, complementaridades e potenciais lacunas estratégicas.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setShowExecutiveReport(true)}
            className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 font-bold text-xs tracking-wide transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Resumo Executivo</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            style={{ background: '#4F46E5' }}
            className="px-5 py-3 rounded-2xl text-white font-bold text-xs tracking-wide shadow-lg hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Adicionar Membro da Equipe</span>
          </button>
        </div>
      </div>

      {/* Seletor rápido de Área / Turma na Matriz */}
      {areaOptions.length > 0 && (
        <div className="px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span className="font-bold text-slate-700 dark:text-slate-200">Área / Turma:</span>
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setFocusedMemberId(null);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-bold text-xs cursor-pointer"
            >
              <option value="all">Toda a Empresa ({members.length})</option>
              {areaOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept} ({members.filter((m) => ((m.department || 'Geral').trim() || 'Geral') === dept).length})
                </option>
              ))}
            </select>
          </div>
          {departmentFilter !== 'all' && (
            <button
              type="button"
              onClick={() => {
                setDepartmentFilter('all');
                setFocusedMemberId(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer"
            >
              Mostrar Toda a Empresa
            </button>
          )}
        </div>
      )}

      {/* ── GRID SUPERIOR: MAPEAMENTO 2D + EQUILÍBRIO DAS 4 DIMENSÕES (TELA INTEIRA SEM ROLAGEM) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch lg:h-[calc(100dvh-132px)] lg:min-h-[620px] lg:max-h-[740px]">
        {/* Coluna Esquerda: Gráfico Cartesiano 2D (6 cols / 50%) */}
        <div className="lg:col-span-6 h-full min-h-0 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
          <div className="mb-2.5 flex items-baseline justify-between gap-2 flex-wrap shrink-0">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Mapeamento Coletivo nos 4 Quadrantes DISC
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              1x clique: resumo · 2x: relatório
            </p>
          </div>

          <div className="flex-1 min-h-0 w-full">
            <TeamDiscQuadrant
              members={displayedMembers}
              selectedMemberId={focusedMember?.id || null}
              onFocusMember={(m) => setFocusedMemberId(m ? m.id : null)}
              onSelectMember={(m) => onViewReport(m)}
            />
          </div>
        </div>

        {/* Coluna Direita: Equilíbrio das 4 Dimensões + Diagnóstico OU Card do Colaborador (6 cols / 50%) */}
        <div className="relative lg:col-span-6 h-full min-h-0 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div
            className={`h-full p-5 sm:p-6 flex flex-col justify-between space-y-4 overflow-y-auto transition-opacity duration-200 ${
              focusedMember ? 'hidden lg:flex lg:invisible lg:pointer-events-none' : 'flex opacity-100'
            }`}
          >
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                Equilíbrio das 4 Dimensões
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-5">
                Total de {displayedMembers.length} colaboradores/líderes {departmentFilter !== 'all' ? `em ${departmentFilter}` : 'cadastrados'}
              </div>

              {/* Barras de Dimensão */}
              <div className="space-y-4">
                {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => {
                  const count = counts[k];
                  const pct = total ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={k} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold flex items-center gap-1.5" style={{ color: T[k].hex }}>
                          <span
                            style={{ background: T[k].hex }}
                            className="w-2.5 h-2.5 rounded-full inline-block"
                          />
                          {T[k].label} ({k})
                        </span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{
                            background: T[k].hex,
                            width: `${pct}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Diagnóstico de Saúde da Equipe */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 mb-2 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Diagnóstico de Saúde da Equipe</span>
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Pontos Fortes da Composição Atual:
                </div>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {strengthsList.map((st, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">•</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {warningsList.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Atenção / Perfis em Falta na Equipe:</span>
                  </div>
                  <ul className="space-y-2 text-xs text-amber-800 dark:text-amber-200/95 leading-relaxed">
                    {warningsList.map((wn, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">•</span>
                        <span>{wn}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {focusedMember && (
            <div className="lg:absolute lg:inset-0 z-10 animate-in fade-in duration-200">
              <TeamMemberSummaryCard
                member={focusedMember}
                companyName={companyName}
                onClose={() => setFocusedMemberId(null)}
                onOpenReport={(m) => onViewReport(m)}
              />
            </div>
          )}
        </div>
      </div>



      {/* ── PAINEL ESTRATÉGICO: SETORES, FIT CARGO × PERFIL & CLIMA PSICOSSOCIAL ── */}
      <CompanyInsightsPanel
        analytics={resolvedAnalytics}
        selectedDepartment={departmentFilter}
        onSelectDepartmentFilter={(dept) => setDepartmentFilter(dept)}
        onOpenTestsLinks={onOpenTestsLinks}
      />

      {/* ── MODAL: RESUMO EXECUTIVO CORPORATIVO (IMPRESSÃO / PDF) ── */}
      {showExecutiveReport && (
        <CompanyExecutiveReportModal
          companyName={companyName}
          cnpj={companyCnpj}
          analytics={resolvedAnalytics}
          allTests={allTests || members}
          onClose={() => setShowExecutiveReport(false)}
        />
      )}

      {/* ── MODAL: ADICIONAR MEMBRO DA EQUIPE ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 style={{ fontFamily: FONT, color: NAVY }} className="text-xl font-bold">
                Adicionar Membro da Equipe
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nome do Membro / Líder:
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex.: Gabriel Santos"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Cargo / Função:
                </label>
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="Ex.: Coordenador de Operações"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Área / Turma / Departamento:
                </label>
                <input
                  type="text"
                  list="comet-company-areas-list"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder="Ex.: Turma 9º A, Operações, Comercial..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-slate-900"
                />
                {areaOptions.length > 0 && (
                  <datalist id="comet-company-areas-list">
                    {areaOptions.map((dept) => (
                      <option key={dept} value={dept} />
                    ))}
                  </datalist>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  URL da Foto do Colaborador (Opcional):
                </label>
                <input
                  type="url"
                  value={newAvatarUrl}
                  onChange={(e) => setNewAvatarUrl(e.target.value)}
                  placeholder="https://exemplo.com/foto.jpg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Estilo Primário:
                  </label>
                  <select
                    value={newStyle}
                    onChange={(e) => {
                      const s = e.target.value as DiscStyle;
                      setNewStyle(s);
                      if (!newBlend.startsWith(s)) {
                        setNewBlend(s + (s === 'D' ? 'I' : s === 'I' ? 'D' : s === 'S' ? 'I' : 'S'));
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                  >
                    <option value="D">D — Dominância</option>
                    <option value="I">I — Influência</option>
                    <option value="S">S — Estabilidade</option>
                    <option value="C">C — Conformidade</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Combinação (Blend):
                  </label>
                  <select
                    value={newBlend}
                    onChange={(e) => setNewBlend(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
                  >
                    <option value="DI">DI</option>
                    <option value="ID">ID</option>
                    <option value="DC">DC</option>
                    <option value="CD">CD</option>
                    <option value="DS">DS</option>
                    <option value="SD">SD</option>
                    <option value="IS">IS</option>
                    <option value="SI">SI</option>
                    <option value="IC">IC</option>
                    <option value="CI">CI</option>
                    <option value="SC">SC</option>
                    <option value="CS">CS</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  style={{ background: NAVY }}
                  className="flex-1 py-2.5 rounded-xl text-white font-bold shadow-md cursor-pointer hover:opacity-95"
                >
                  Adicionar Membro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
