import React, { useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle, Scores } from '../../types/disc';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { PROFILE_SYNTHESIS } from '../../data/synergyData';
import { TeamDiscQuadrant } from './TeamDiscQuadrant';
import { PairSynergySimulator } from './PairSynergySimulator';
import { LeadershipDiagnosis } from './LeadershipDiagnosis';
import {
  Users,
  UserPlus,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  Layers,
  X,
  LayoutGrid,
  List,
  Search,
} from 'lucide-react';

interface TeamMatrixViewProps {
  members: CompletedTestRecord[];
  companyName: string;
  onViewReport: (record: CompletedTestRecord) => void;
  onAddMember: (newMember: CompletedTestRecord) => void;
  onDeleteMember?: (memberId: string) => void;
}

export const TeamMatrixView: React.FC<TeamMatrixViewProps> = ({
  members,
  companyName,
  onViewReport,
  onAddMember,
  onDeleteMember,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newDept, setNewDept] = useState('');
  const [newStyle, setNewStyle] = useState<DiscStyle>('D');
  const [newBlend, setNewBlend] = useState('DI');

  // Visualization modes for the collaborators card
  const [memberViewMode, setMemberViewMode] = useState<'cards' | 'list'>('list');
  const [memberSearch, setMemberSearch] = useState('');
  const [memberStyleFilter, setMemberStyleFilter] = useState<string>('all');

  // Filtered members list
  const filteredMembers = members.filter((member: CompletedTestRecord) => {
    const matchesSearch =
      member.participantName.toLowerCase().includes(memberSearch.toLowerCase()) ||
      (member.department && member.department.toLowerCase().includes(memberSearch.toLowerCase())) ||
      (member.blendKey && member.blendKey.toLowerCase().includes(memberSearch.toLowerCase()));
    const matchesStyle = memberStyleFilter === 'all' || member.primaryStyle === memberStyleFilter;
    return matchesSearch && matchesStyle;
  });

  // Counts and percentages
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  members.forEach((m) => {
    if (m.primaryStyle) counts[m.primaryStyle] = (counts[m.primaryStyle] || 0) + 1;
  });

  const total = members.length || 1;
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
      testTitle: 'Avaliação de Perfil DISC',
      participantName: newName.trim(),
      department: newDept.trim() || newRole.trim() || 'Geral',
      completedAt: new Date().toISOString(),
      scores: defaultScores,
      primaryStyle: newStyle,
      blendKey: newBlend,
    };

    onAddMember(newRecord);
    setNewName('');
    setNewRole('');
    setNewDept('');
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

        <button
          onClick={() => setShowAddModal(true)}
          style={{ background: '#4F46E5' }}
          className="px-5 py-3 rounded-2xl text-white font-bold text-xs tracking-wide shadow-lg hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Adicionar Membro da Equipe</span>
        </button>
      </div>

      {/* ── GRID SUPERIOR: MAPEAMENTO 2D + EQUILÍBRIO DAS 4 DIMENSÕES (IMAGEM 1) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Coluna Esquerda: Gráfico Cartesiano 2D (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
          <div className="mb-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Mapeamento Coletivo nos 4 Quadrantes DISC
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Distribuição espacial de cada colaborador e líder da equipe
            </p>
          </div>

          <TeamDiscQuadrant
            members={members}
            onSelectMember={(m) => onViewReport(m)}
          />
        </div>

        {/* Coluna Direita: Equilíbrio das 4 Dimensões + Diagnóstico (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Equilíbrio das 4 Dimensões
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Total de {members.length} colaboradores/líderes cadastrados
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
      </div>

      {/* ── QUADRO DE LÍDERES & COLABORADORES (ESTÁTICO COM ROLAGEM INDEPENDENTE E VISÃO CARDS / LISTA) ── */}
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
        {/* Header estático com título, estatística e alternador de visão */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-1">
              <Users className="w-3.5 h-3.5" />
              <span>Quadro de Líderes & Equipe</span>
            </div>
            <h3 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold">
              Visão Detalhada dos Membros Cadastrados
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Consulte a equipe, compare perfis comportamentais e acesse relatórios individuais completos.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Alternador de Visualização: Cards vs Lista */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner">
              <button
                type="button"
                onClick={() => setMemberViewMode('cards')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  memberViewMode === 'cards'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                title="Visualizar em formato Cards"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Cards</span>
              </button>
              <button
                type="button"
                onClick={() => setMemberViewMode('list')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  memberViewMode === 'list'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                title="Visualizar em formato Lista"
              >
                <List className="w-3.5 h-3.5" />
                <span>Lista</span>
              </button>
            </div>

            <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 whitespace-nowrap">
              {filteredMembers.length} {filteredMembers.length === 1 ? 'colaborador' : 'colaboradores'}
            </span>
          </div>
        </div>

        {/* Barra de Filtros e Busca Rápida */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 my-4">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="Buscar colaborador por nome, cargo ou perfil..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all shadow-2xs"
            />
            {memberSearch && (
              <button
                onClick={() => setMemberSearch('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mr-1">Filtrar:</span>
            <button
              type="button"
              onClick={() => setMemberStyleFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                memberStyleFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Todos ({members.length})
            </button>
            {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setMemberStyleFilter(st)}
                style={{
                  borderColor: memberStyleFilter === st ? T[st].hex : undefined,
                  background: memberStyleFilter === st ? `${T[st].hex}25` : undefined,
                  color: memberStyleFilter === st ? T[st].hex : undefined,
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                  memberStyleFilter === st
                    ? 'font-black'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {st} ({counts[st] || 0})
              </button>
            ))}
          </div>
        </div>

        {/* CONTAINER ESTÁTICO COM ROLAGEM INDEPENDENTE */}
        <div className="max-h-[520px] overflow-y-auto pr-1.5 custom-scrollbar">
          {filteredMembers.length === 0 ? (
            <div className="text-center py-14 px-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800/80">
              <Users className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-700 dark:text-slate-300">Nenhum colaborador encontrado</div>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Não há membros correspondentes aos termos buscados ou filtros selecionados.
              </p>
              {(memberSearch || memberStyleFilter !== 'all') && (
                <button
                  onClick={() => {
                    setMemberSearch('');
                    setMemberStyleFilter('all');
                  }}
                  className="mt-3 px-3.5 py-1.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 dark:bg-indigo-600/30 dark:hover:bg-indigo-600/50 text-xs font-bold transition-colors cursor-pointer"
                >
                  Limpar Filtros e Busca
                </button>
              )}
            </div>
          ) : memberViewMode === 'cards' ? (
            /* ── VISÃO EM CARDS (GRID COM ROLAGEM INDEPENDENTE) ── */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
              {filteredMembers.map((member) => {
                const blend = member.blendKey || member.primaryStyle;
                const synthesis =
                  PROFILE_SYNTHESIS[blend] ||
                  `${T[member.primaryStyle].label} — ${T[member.primaryStyle].tag}`;

                return (
                  <div
                    key={member.id}
                    className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div className="flex items-center gap-3">
                          <div
                            style={{
                              background: `${T[member.primaryStyle].hex}22`,
                              color: T[member.primaryStyle].hex,
                              borderColor: `${T[member.primaryStyle].hex}50`,
                            }}
                            className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border shrink-0 shadow-2xs"
                          >
                            {member.participantName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 dark:text-white text-base leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-200 transition-colors">
                              {member.participantName}
                            </h4>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {member.department || 'Colaborador'}
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            background: `${T[member.primaryStyle].hex}22`,
                            color: T[member.primaryStyle].hex,
                            borderColor: `${T[member.primaryStyle].hex}60`,
                          }}
                          className="px-2 py-0.5 rounded-lg text-xs font-black border uppercase tracking-wider shrink-0"
                        >
                          {blend}
                        </span>
                      </div>

                      {/* Mini barras/índices DISC */}
                      {member.scores && (
                        <div className="grid grid-cols-4 gap-1.5 mt-3 py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80 text-[10px] font-mono font-bold text-center">
                          <div style={{ color: T.D.hex }}>D: {member.scores.D}%</div>
                          <div style={{ color: T.I.hex }}>I: {member.scores.I}%</div>
                          <div style={{ color: T.S.hex }}>S: {member.scores.S}%</div>
                          <div style={{ color: T.C.hex }}>C: {member.scores.C}%</div>
                        </div>
                      )}

                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed font-normal line-clamp-3">
                        {synthesis}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/90 flex items-center justify-between">
                      <button
                        onClick={() => onViewReport(member)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Ver Relatório Completo</span>
                      </button>

                      {onDeleteMember && (
                        <button
                          onClick={() => onDeleteMember(member.id)}
                          className="text-slate-400 hover:text-rose-500 transition-colors p-1 cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="Excluir membro da equipe"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── VISÃO EM LISTA (TABELA COMPACTA COM ROLAGEM INDEPENDENTE) ── */
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]/90 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[760px] lg:min-w-0">
                <thead className="bg-slate-50 dark:bg-[#070D19] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                  <tr>
                    <th className="py-2.5 px-3 w-[22%]">Colaborador</th>
                    <th className="py-2.5 px-3 w-[18%]">Cargo / Setor</th>
                    <th className="py-2.5 px-3 w-[15%]">Perfil DISC</th>
                    <th className="py-2.5 px-3 w-[17%]">Pontuações DISC</th>
                    <th className="py-2.5 px-3 w-[20%]">Síntese Comportamental</th>
                    <th className="py-2.5 px-3 w-[8%] text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredMembers.map((member) => {
                    const blend = member.blendKey || member.primaryStyle;
                    const synthesis =
                      PROFILE_SYNTHESIS[blend] ||
                      `${T[member.primaryStyle].label} — ${T[member.primaryStyle].tag}`;

                    return (
                      <tr
                        key={member.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                      >
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <div
                              style={{
                                background: `${T[member.primaryStyle].hex}22`,
                                color: T[member.primaryStyle].hex,
                                borderColor: `${T[member.primaryStyle].hex}50`,
                              }}
                              className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border shrink-0"
                            >
                              {member.participantName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white text-xs group-hover:text-indigo-600 dark:group-hover:text-indigo-200 transition-colors truncate">
                                {member.participantName}
                              </div>
                              <div className="text-[10px] text-slate-400 dark:text-slate-500">
                                {member.completedAt ? new Date(member.completedAt).toLocaleDateString('pt-BR') : 'Cadastrado'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 font-medium text-xs leading-snug">
                          <div className="line-clamp-2 leading-tight">
                            {member.department || 'Colaborador'}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            style={{
                              background: `${T[member.primaryStyle].hex}22`,
                              color: T[member.primaryStyle].hex,
                              borderColor: `${T[member.primaryStyle].hex}60`,
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold border uppercase tracking-wider"
                          >
                            <span>{blend}</span>
                            <span className="text-[10px] opacity-75 hidden xl:inline">· {T[member.primaryStyle].label}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          {member.scores ? (
                            <div className="flex items-center gap-1.5 font-mono font-bold text-[10.5px] whitespace-nowrap">
                              <span style={{ color: T.D.hex }}>D:{member.scores.D}%</span>
                              <span style={{ color: T.I.hex }}>I:{member.scores.I}%</span>
                              <span style={{ color: T.S.hex }}>S:{member.scores.S}%</span>
                              <span style={{ color: T.C.hex }}>C:{member.scores.C}%</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug font-normal" title={synthesis}>
                            {synthesis}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => onViewReport(member)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs shrink-0"
                            >
                              <span>Relatório</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </button>
                            {onDeleteMember && (
                              <button
                                onClick={() => onDeleteMember(member.id)}
                                className="text-slate-400 hover:text-rose-500 p-1 transition-colors cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                                title="Excluir membro"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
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
          )}
        </div>
      </div>

      {/* ── SEÇÃO 3: SINERGIA DE DUPLAS (IMAGENS 3 & 5) ── */}
      <PairSynergySimulator members={members} />

      {/* ── SEÇÃO 4: DIAGNÓSTICO ESTRATÉGICO DA LIDERANÇA (IMAGEM 4) ── */}
      <LeadershipDiagnosis members={members} />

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
                  Departamento / Ministério:
                </label>
                <input
                  type="text"
                  value={newDept}
                  onChange={(e) => setNewDept(e.target.value)}
                  placeholder="Ex.: Operações & Logística"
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
