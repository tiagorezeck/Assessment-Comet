import React, { useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, T, SANS } from '../../data/discData';
import { PROFILE_SYNTHESIS } from '../../data/synergyData';
import {
  Users,
  LayoutGrid,
  List,
  Search,
  X,
  ExternalLink,
  Trash2,
  UserPlus,
  Sparkles,
} from 'lucide-react';

interface CollaboratorsListCardProps {
  members: CompletedTestRecord[];
  onViewReport: (record: CompletedTestRecord) => void;
  onViewIntegratedReport?: (record: CompletedTestRecord) => void;
  onDeleteMember?: (memberId: string) => void;
  onAddMember?: () => void;
}

export const CollaboratorsListCard: React.FC<CollaboratorsListCardProps> = ({
  members,
  onViewReport,
  onViewIntegratedReport,
  onDeleteMember,
  onAddMember,
}) => {
  const [memberViewMode, setMemberViewMode] = useState<'cards' | 'list'>('list');
  const [memberSearch, setMemberSearch] = useState('');
  const [memberStyleFilter, setMemberStyleFilter] = useState<string>('all');

  // Counts of each DISC style
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  members.forEach((m) => {
    if (m.primaryStyle) counts[m.primaryStyle] = (counts[m.primaryStyle] || 0) + 1;
  });

  // Filtered members list
  const filteredMembers = members.filter((member: CompletedTestRecord) => {
    const matchesSearch =
      member.participantName.toLowerCase().includes(memberSearch.toLowerCase()) ||
      (member.department && member.department.toLowerCase().includes(memberSearch.toLowerCase())) ||
      (member.blendKey && member.blendKey.toLowerCase().includes(memberSearch.toLowerCase()));
    const matchesStyle = memberStyleFilter === 'all' || member.primaryStyle === memberStyleFilter;
    return matchesSearch && matchesStyle;
  });

  return (
    <div style={{ fontFamily: SANS }} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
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
          {onAddMember && (
            <button
              onClick={onAddMember}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Adicionar Colaborador</span>
            </button>
          )}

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
      <div className="max-h-[560px] overflow-y-auto pr-1.5 custom-scrollbar">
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
                        {member.avatarUrl ? (
                          <img
                            src={member.avatarUrl}
                            alt={member.participantName}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0 shadow-2xs"
                          />
                        ) : (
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
                        )}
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

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/90 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onViewReport(member)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Relatório Individual</span>
                      </button>
                      {onViewIntegratedReport && (
                        <button
                          onClick={() => onViewIntegratedReport(member)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#F26522] hover:opacity-85 cursor-pointer"
                          title="Gerar Relatório Integrado do Assessment COMET"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Relatório Integrado</span>
                        </button>
                      )}
                    </div>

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
          /* ── VISÃO EM LISTA (TABELA COMPACTA COM ROLAGEM INDEPENDENTE - IMAGEM 1) ── */
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]/90 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[760px] lg:min-w-0">
              <thead className="bg-slate-50 dark:bg-[#070D19] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-4 w-[22%]">Colaborador</th>
                  <th className="py-3 px-4 w-[18%]">Cargo / Setor</th>
                  <th className="py-3 px-4 w-[15%]">Perfil DISC</th>
                  <th className="py-3 px-4 w-[17%]">Pontuações DISC</th>
                  <th className="py-3 px-4 w-[20%]">Síntese Comportamental</th>
                  <th className="py-3 px-4 w-[8%] text-right">Ação</th>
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
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {member.avatarUrl ? (
                            <img
                              src={member.avatarUrl}
                              alt={member.participantName}
                              className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                            />
                          ) : (
                            <div
                              style={{
                                background: `${T[member.primaryStyle].hex}22`,
                                color: T[member.primaryStyle].hex,
                                borderColor: `${T[member.primaryStyle].hex}50`,
                              }}
                              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs border shrink-0"
                            >
                              {member.participantName.charAt(0).toUpperCase()}
                            </div>
                          )}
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
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium text-xs leading-snug">
                        <div className="line-clamp-2 leading-tight">
                          {member.department || 'Colaborador'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          style={{
                            background: `${T[member.primaryStyle].hex}22`,
                            color: T[member.primaryStyle].hex,
                            borderColor: `${T[member.primaryStyle].hex}60`,
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border uppercase tracking-wider"
                        >
                          <span>{blend}</span>
                          <span>-</span>
                          <span className="text-[10px] opacity-90">{T[member.primaryStyle].label.toUpperCase()}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {member.scores ? (
                          <div className="flex items-center gap-1.5 font-mono font-bold text-[11px] whitespace-nowrap">
                            <span style={{ color: T.D.hex }}>D:{member.scores.D}%</span>
                            <span style={{ color: T.I.hex }}>I:{member.scores.I}%</span>
                            <span style={{ color: T.S.hex }}>S:{member.scores.S}%</span>
                            <span style={{ color: T.C.hex }}>C:{member.scores.C}%</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 dark:text-slate-500">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug font-normal" title={synthesis}>
                          {synthesis}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {onViewIntegratedReport && (
                            <button
                              onClick={() => onViewIntegratedReport(member)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-[#F26522] border border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/60 font-bold text-xs transition-colors cursor-pointer shadow-xs shrink-0"
                              title="Gerar Relatório Integrado Completo do COMET"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Integrado</span>
                            </button>
                          )}
                          <button
                            onClick={() => onViewReport(member)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer shadow-xs shrink-0"
                          >
                            <span>Individual</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                          {onDeleteMember && (
                            <button
                              onClick={() => onDeleteMember(member.id)}
                              className="text-slate-400 hover:text-rose-500 p-1.5 transition-colors cursor-pointer rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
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
  );
};
