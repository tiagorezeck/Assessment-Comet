import React, { useMemo, useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, T, SANS } from '../../data/discData';
import { PROFILE_SYNTHESIS } from '../../data/synergyData';
import { getTestDefinition } from '../../modules/tests/registry';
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
  FileText,
  Calendar,
  ChevronRight,
} from 'lucide-react';

interface CollaboratorsListCardProps {
  members: CompletedTestRecord[];
  onViewReport: (record: CompletedTestRecord) => void;
  onViewIntegratedReport?: (record: CompletedTestRecord) => void;
  onDeleteMember?: (memberId: string) => void;
  onAddMember?: () => void;
}

interface EmployeeGroup {
  key: string;
  participantName: string;
  participantEmail?: string;
  department?: string;
  avatarUrl?: string;
  latestCompletedAt: string;
  discRecord?: CompletedTestRecord;
  primaryRecord: CompletedTestRecord;
  records: CompletedTestRecord[];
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
  const [selectedEmployeeKey, setSelectedEmployeeKey] = useState<string | null>(null);

  // Agrupa todos os testes concluídos por colaborador (empregado)
  const employeeGroups = useMemo<EmployeeGroup[]>(() => {
    const map = new Map<string, CompletedTestRecord[]>();

    members.forEach((rec) => {
      const key =
        (rec.participantId && `id:${rec.participantId}`) ||
        (rec.participantEmail && `email:${rec.participantEmail.toLowerCase().trim()}`) ||
        `name:${rec.participantName.toLowerCase().trim()}`;

      const list = map.get(key) || [];
      list.push(rec);
      map.set(key, list);
    });

    const groups: EmployeeGroup[] = [];
    map.forEach((records, key) => {
      const sorted = [...records].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      );
      const discRecord = sorted.find((r) => !r.testType || r.testType === 'disc');
      const primaryRecord = discRecord || sorted[0];

      groups.push({
        key,
        participantName: primaryRecord.participantName,
        participantEmail: primaryRecord.participantEmail,
        department: primaryRecord.department,
        avatarUrl: sorted.find((r) => r.avatarUrl)?.avatarUrl,
        latestCompletedAt: sorted[0].completedAt,
        discRecord,
        primaryRecord,
        records: sorted,
      });
    });

    return groups.sort(
      (a, b) => new Date(b.latestCompletedAt).getTime() - new Date(a.latestCompletedAt).getTime()
    );
  }, [members]);

  // Counts of each DISC style (by unique employee)
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  employeeGroups.forEach((g) => {
    const st = g.discRecord?.primaryStyle || g.primaryRecord.primaryStyle;
    if (st) counts[st] = (counts[st] || 0) + 1;
  });

  // Filtered employees
  const filteredEmployees = employeeGroups.filter((emp) => {
    const disc = emp.discRecord || emp.primaryRecord;
    const matchesSearch =
      emp.participantName.toLowerCase().includes(memberSearch.toLowerCase()) ||
      (emp.department && emp.department.toLowerCase().includes(memberSearch.toLowerCase())) ||
      (emp.participantEmail && emp.participantEmail.toLowerCase().includes(memberSearch.toLowerCase())) ||
      (disc.blendKey && disc.blendKey.toLowerCase().includes(memberSearch.toLowerCase())) ||
      emp.records.some((r) =>
        (r.testTitle || r.testType).toLowerCase().includes(memberSearch.toLowerCase())
      );

    const matchesStyle =
      memberStyleFilter === 'all' || disc.primaryStyle === memberStyleFilter;
    return matchesSearch && matchesStyle;
  });

  const selectedEmployee = selectedEmployeeKey
    ? employeeGroups.find((e) => e.key === selectedEmployeeKey) || null
    : null;

  return (
    <div
      style={{ fontFamily: SANS }}
      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800"
    >
      {/* Header estático com título, estatística e alternador de visão */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5 mb-1">
            <Users className="w-3.5 h-3.5" />
            <span>Colaboradores & Relatórios Individuais</span>
          </div>
          <h3 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold">
            Relatórios Agrupados por Empregado
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Clique em qualquer colaborador para abrir a lista completa de todos os testes executados por ele e acessar cada relatório individual ou integrado.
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

          <span className="text-xs text-slate-700 dark:text-slate-300 font-semibold font-mono tabular-nums bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 whitespace-nowrap">
            {filteredEmployees.length} {filteredEmployees.length === 1 ? 'empregado' : 'empregados'}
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
            placeholder="Buscar empregado por nome, cargo, e-mail ou teste..."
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
            Todos ({employeeGroups.length})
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
        {filteredEmployees.length === 0 ? (
          <div className="text-center py-14 px-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800/80">
            <Users className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto mb-2" />
            <div className="text-sm font-bold text-slate-700 dark:text-slate-300">Nenhum colaborador encontrado</div>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Não há empregados correspondentes aos termos buscados ou filtros selecionados.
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
          /* ── VISÃO EM CARDS AGRUPADA POR EMPREGADO ── */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
            {filteredEmployees.map((emp) => {
              const member = emp.discRecord || emp.primaryRecord;
              const blend = member.blendKey || member.primaryStyle;
              const synthesis =
                PROFILE_SYNTHESIS[blend] ||
                `${T[member.primaryStyle].label} — ${T[member.primaryStyle].tag}`;

              const executedNames = emp.records
                .map((r) => getTestDefinition(r.testType || 'disc')?.shortName || r.testType.toUpperCase())
                .join(' · ');

              return (
                <div
                  key={emp.key}
                  onClick={() => setSelectedEmployeeKey(emp.key)}
                  className="bg-white dark:bg-[#0F172A] rounded-2xl p-5 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all shadow-sm flex flex-col justify-between group cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {emp.avatarUrl ? (
                          <img
                            src={emp.avatarUrl}
                            alt={emp.participantName}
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
                            {emp.participantName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white text-base leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors truncate">
                            {emp.participantName}
                          </h4>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {emp.department || 'Colaborador'}
                          </div>
                        </div>
                      </div>

                      <span className="text-[11px] font-mono tabular-nums font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                        {emp.records.length} {emp.records.length === 1 ? 'teste' : 'testes'}
                      </span>
                    </div>

                    <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/80 truncate">
                      {executedNames}
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed font-normal line-clamp-2">
                      {synthesis}
                    </p>
                  </div>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/90 flex items-center justify-between gap-2 flex-wrap"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEmployeeKey(emp.key)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Abrir Testes ({emp.records.length})</span>
                    </button>

                    {onViewIntegratedReport && (
                      <button
                        type="button"
                        onClick={() => onViewIntegratedReport(member)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#F26522] hover:opacity-85 cursor-pointer"
                        title="Gerar Relatório Integrado do Assessment COMET"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Integrado</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── VISÃO EM LISTA AGRUPADA POR EMPREGADO ── */
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]/90 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[760px] lg:min-w-0">
              <thead className="bg-slate-50 dark:bg-[#070D19] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="py-3 px-4 w-[24%]">Empregado / Colaborador</th>
                  <th className="py-3 px-4 w-[18%]">Cargo / Setor</th>
                  <th className="py-3 px-4 w-[14%]">Perfil DISC</th>
                  <th className="py-3 px-4 w-[24%]">Testes Executados</th>
                  <th className="py-3 px-4 w-[20%] text-right">Relatórios</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filteredEmployees.map((emp) => {
                  const member = emp.discRecord || emp.primaryRecord;
                  const blend = member.blendKey || member.primaryStyle;
                  const executedList = emp.records
                    .map((r) => getTestDefinition(r.testType || 'disc')?.shortName || r.testType.toUpperCase())
                    .join(' · ');

                  return (
                    <tr
                      key={emp.key}
                      onClick={() => setSelectedEmployeeKey(emp.key)}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {emp.avatarUrl ? (
                            <img
                              src={emp.avatarUrl}
                              alt={emp.participantName}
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
                              {emp.participantName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white text-xs group-hover:text-indigo-600 dark:group-hover:text-indigo-200 transition-colors truncate">
                              {emp.participantName}
                            </div>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                              {emp.participantEmail || 'Sem e-mail'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium text-xs leading-snug">
                        <div className="line-clamp-2 leading-tight">
                          {emp.department || 'Colaborador'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {emp.discRecord ? (
                          <span
                            style={{
                              background: `${T[member.primaryStyle].hex}22`,
                              color: T[member.primaryStyle].hex,
                              borderColor: `${T[member.primaryStyle].hex}60`,
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold border uppercase tracking-wider"
                          >
                            <span>{blend}</span>
                            <span>·</span>
                            <span>{T[member.primaryStyle].label}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Sem DISC</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white text-xs font-mono tabular-nums">
                          {emp.records.length} {emp.records.length === 1 ? 'teste realizado' : 'testes realizados'}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                          {executedList}
                        </div>
                      </td>
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {onViewIntegratedReport && (
                            <button
                              type="button"
                              onClick={() => onViewIntegratedReport(member)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-[#F26522] border border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/60 font-bold text-xs transition-colors cursor-pointer shrink-0"
                              title="Gerar Relatório Integrado COMET"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>Integrado</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedEmployeeKey(emp.key)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-colors cursor-pointer shrink-0"
                          >
                            <span>Ver Testes ({emp.records.length})</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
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

      {/* ── MODAL DOSSIÊ DO EMPREGADO: TODOS OS TESTES EXECUTADOS POR ELE ── */}
      {selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-950/60">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Relatórios por Colaborador
                </div>
                <h3 style={{ fontFamily: FONT }} className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {selectedEmployee.participantName}
                </h3>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedEmployee.department || 'Colaborador'}
                  {selectedEmployee.participantEmail ? ` · ${selectedEmployee.participantEmail}` : ''}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEmployeeKey(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                <span>
                  <strong className="text-slate-900 dark:text-white font-mono tabular-nums">
                    {selectedEmployee.records.length}
                  </strong>{' '}
                  {selectedEmployee.records.length === 1
                    ? 'avaliação executada por este colaborador'
                    : 'avaliações executadas por este colaborador'}
                </span>
                {onViewIntegratedReport && (
                  <button
                    type="button"
                    onClick={() => {
                      const refRec = selectedEmployee.discRecord || selectedEmployee.primaryRecord;
                      setSelectedEmployeeKey(null);
                      onViewIntegratedReport(refRec);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-bold text-xs cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Relatório Integrado COMET</span>
                  </button>
                )}
              </div>

              {selectedEmployee.records.map((rec) => {
                const def = getTestDefinition(rec.testType || 'disc');
                return (
                  <div
                    key={rec.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {def?.dimensionName || 'Avaliação'}
                        </span>
                        {rec.blendKey && (
                          <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                            · {rec.blendKey}
                          </span>
                        )}
                      </div>
                      <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {rec.testTitle || def?.name || rec.testType}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {new Date(rec.completedAt).toLocaleDateString('pt-BR')} às{' '}
                          {new Date(rec.completedAt).toLocaleTimeString('pt-BR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {rec.testType === 'disc' && rec.scores && (
                          <>
                            <span>·</span>
                            <span>
                              D:{rec.scores.D}% I:{rec.scores.I}% S:{rec.scores.S}% C:{rec.scores.C}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEmployeeKey(null);
                          onViewReport(rec);
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                      >
                        <span>Abrir Relatório</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>

                      {onDeleteMember && (
                        <button
                          type="button"
                          onClick={() => onDeleteMember(rec.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
                          title="Excluir este registro de teste"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedEmployeeKey(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
