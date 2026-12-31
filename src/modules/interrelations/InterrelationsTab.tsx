import React, { useState, useMemo, useRef, useEffect } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { T } from '../../data/discData';
import {
  InterrelationCategory,
  InterrelationPair,
} from './types';
import {
  calcularMetricasEquipe,
  INTERRELATION_CATEGORIES,
} from './interrelationsLogic';
import { InterrelationsGraph } from './InterrelationsGraph';
import { InterrelationsDetailPanel } from './InterrelationsDetailPanel';
import { extractUniqueDiscMembersAndBundles } from './multiTestEnricher';
import {
  Users,
  GitFork,
  Filter,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Layers,
  HelpCircle,
  Eye,
  UserCheck,
  ChevronDown,
  Building2,
  FolderKanban,
  Settings2,
} from 'lucide-react';

interface InterrelationsTabProps {
  members: CompletedTestRecord[];
  companyName: string;
  companyDepartments?: string[];
  selectedDepartment?: string;
  onSelectDepartment?: (dept: string) => void;
  onManageAreas?: () => void;
}

export const InterrelationsTab: React.FC<InterrelationsTabProps> = ({
  members,
  companyName,
  companyDepartments,
  selectedDepartment,
  onSelectDepartment,
  onManageAreas,
}) => {
  // Consolida 1 registro DISC por colaborador único + pacote progressivo de testes extras
  const { discMembers: validMembers, bundleMap } = useMemo(
    () => extractUniqueDiscMembersAndBundles(members),
    [members]
  );

  // Áreas / Setores disponíveis (união das áreas cadastradas na empresa + áreas presentes nos testes)
  const departmentStats = useMemo(() => {
    const counts = new Map<string, number>();
    (companyDepartments || []).forEach((raw) => {
      const clean = (raw || '').trim();
      if (clean && !counts.has(clean)) counts.set(clean, 0);
    });
    validMembers.forEach((m) => {
      const dept = (m.department || 'Geral').trim() || 'Geral';
      counts.set(dept, (counts.get(dept) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  }, [companyDepartments, validMembers]);

  const departmentOptions = useMemo(
    () => departmentStats.map((d) => d.name),
    [departmentStats]
  );

  // Colaboradores selecionados para entrar no gráfico (filtro de quem entra)
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>(() =>
    validMembers.map((m) => m.id)
  );
  const [isMemberDropdownOpen, setIsMemberDropdownOpen] = useState(false);
  const memberDropdownRef = useRef<HTMLDivElement>(null);

  // Filtros de setor e líder de referência
  const [internalDepartmentFilter, setInternalDepartmentFilter] = useState<string>('all');
  const departmentFilter = selectedDepartment ?? internalDepartmentFilter;
  const setDepartmentFilter = (next: string) => {
    setInternalDepartmentFilter(next);
    onSelectDepartment?.(next);
  };
  const [focusLeaderId, setFocusLeaderId] = useState<string | null>(null);

  // Fecha o dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        memberDropdownRef.current &&
        !memberDropdownRef.current.contains(e.target as Node)
      ) {
        setIsMemberDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Mantém selectedMemberIds sincronizado com validMembers
  useEffect(() => {
    setSelectedMemberIds((prev) => {
      const validIds = new Set(validMembers.map((m) => m.id));
      const existing = prev.filter((id) => validIds.has(id));
      return existing.length > 0 ? existing : validMembers.map((m) => m.id);
    });
  }, [validMembers]);

  // Se a área selecionada foi removida/renomeada, volta para "all"
  useEffect(() => {
    if (
      departmentFilter !== 'all' &&
      !departmentOptions.includes(departmentFilter)
    ) {
      setDepartmentFilter('all');
    }
  }, [departmentFilter, departmentOptions]);

  // Lista efetiva de membros exibidos no gráfico e analisados
  const activeMembers = useMemo(() => {
    const set = new Set(selectedMemberIds);
    const byId = validMembers.filter((m) => set.has(m.id));
    const base = byId.length > 0 ? byId : validMembers;
    if (departmentFilter === 'all') return base;
    return base.filter((m) => ((m.department || 'Geral').trim() || 'Geral') === departmentFilter);
  }, [validMembers, selectedMemberIds, departmentFilter]);

  // Resumo de camadas extras disponíveis no recorte ativo
  const layerSummary = useMemo(() => {
    const counts = { tki: 0, scarf: 0, ie: 0, ders: 0, mapamental: 0, sabotadores: 0, perma: 0 };
    activeMembers.forEach((m) => {
      const b = bundleMap.get(m.id);
      if (!b) return;
      if (b.tki) counts.tki++;
      if (b.scarf) counts.scarf++;
      if (b.ie) counts.ie++;
      if (b.ders) counts.ders++;
      if (b.mapamental) counts.mapamental++;
      if (b.sabotadores) counts.sabotadores++;
      if (b.perma) counts.perma++;
    });
    return counts;
  }, [activeMembers, bundleMap]);

  // Estados de seleção
  const [selectedMember, setSelectedMember] = useState<CompletedTestRecord | null>(null);
  const [selectedPair, setSelectedPair] = useState<InterrelationPair | null>(null);
  const detailPanelRef = useRef<HTMLDivElement>(null);

  // Filtros ativos
  const [styleFilter, setStyleFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [connectionViewMode, setConnectionViewMode] = useState<'all' | 'selected_only'>('all');

  // Métricas coletivas calculadas a partir dos dados dos membros ativos
  const metrics = useMemo(() => {
    return calcularMetricasEquipe(activeMembers);
  }, [activeMembers]);

  const handleSelectMember = (m: CompletedTestRecord | null) => {
    setSelectedMember(m);
    setSelectedPair(null);
  };

  const handleSelectPair = (p: InterrelationPair | null) => {
    setSelectedPair(p);
    if (p) {
      setSelectedMember(null);
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    }
  };

  // Limpa todos os filtros
  const handleResetFilters = () => {
    setStyleFilter('all');
    setCategoryFilter('all');
    setDepartmentFilter('all');
    setFocusLeaderId(null);
    setConnectionViewMode('all');
    setSelectedMember(null);
    setSelectedPair(null);
    setSelectedMemberIds(validMembers.map((m) => m.id));
  };

  // Se houver menos de 2 colaboradores com teste concluído
  if (validMembers.length < 2) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 border border-slate-200 dark:border-slate-800 text-center max-w-xl mx-auto space-y-4 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
          <GitFork className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-black text-slate-900 dark:text-white">
          Inter-relações do Time ({companyName})
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          Para mapear as conexões comportamentais, complementaridades e potenciais pontos de atrito, são necessários no mínimo <strong>2 colaboradores</strong> com avaliação DISC concluída.
        </p>
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
          Atualmente disponíveis: <strong>{validMembers.length} colaborador(es)</strong> com teste completo.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── 4.1. CABEÇALHO DE ANÁLISE ── */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-2 mb-1">
            <GitFork className="w-4 h-4" />
            <span>Módulo de Dinâmica Comportamental Coletiva</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Inter-relações do Time
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
            Mapeamento de sinergias, complementaridades e pontos de atenção entre os perfis DISC do time.
          </p>
        </div>

        {/* 6 Cards de Indicadores Resumidos Reais */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 w-full">
          <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Colaboradores</span>
            <span className="text-xl font-black text-slate-900 dark:text-white font-mono">
              {metrics.totalCollaborators}
            </span>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Conexões</span>
            <span className="text-xl font-black text-indigo-600 dark:text-indigo-400 font-mono">
              {metrics.totalPossibleConnections}
            </span>
          </div>

          <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 rounded-2xl border border-emerald-200/70 dark:border-emerald-800/50 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">Convergentes</span>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
              {metrics.categoryCounts.convergente || 0}
            </span>
          </div>

          <div className="bg-blue-50/50 dark:bg-blue-950/20 p-2.5 rounded-2xl border border-blue-200/70 dark:border-blue-800/50 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 block">Cooperativas</span>
            <span className="text-xl font-black text-blue-600 dark:text-blue-400 font-mono">
              {metrics.categoryCounts.cooperativa || 0}
            </span>
          </div>

          <div className="bg-purple-50/50 dark:bg-purple-950/20 p-2.5 rounded-2xl border border-purple-200/70 dark:border-purple-800/50 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 block">Contrastantes</span>
            <span className="text-xl font-black text-purple-600 dark:text-purple-400 font-mono">
              {metrics.categoryCounts.contrastante || 0}
            </span>
          </div>

          <div className="bg-rose-50/50 dark:bg-rose-950/20 p-2.5 rounded-2xl border border-rose-200/70 dark:border-rose-800/50 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300 block">Confrontativas</span>
            <span className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono">
              {metrics.categoryCounts.confrontativo || 0}
            </span>
          </div>
        </div>
      </div>

      {/* ── SELETOR DE ESCOPO: TODA A EMPRESA OU POR ÁREA / TURMA ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl px-4 py-3.5 shadow-sm border border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            <FolderKanban className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <span>Visão das Inter-relações:</span>
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              {departmentFilter === 'all' ? 'Toda a Empresa' : `Área: ${departmentFilter}`}
            </span>
          </div>
          {onManageAreas && (
            <button
              type="button"
              onClick={onManageAreas}
              className="px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Gerenciar Áreas</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setDepartmentFilter('all');
              setSelectedMember(null);
              setSelectedPair(null);
              setFocusLeaderId(null);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              departmentFilter === 'all'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/70'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span>Toda a Empresa</span>
            <span
              className={`font-mono tabular-nums text-[11px] ${
                departmentFilter === 'all' ? 'text-indigo-100' : 'text-slate-400'
              }`}
            >
              ({validMembers.length})
            </span>
          </button>

          {departmentStats.map((dept) => {
            const active = departmentFilter === dept.name;
            return (
              <button
                key={dept.name}
                type="button"
                onClick={() => {
                  setDepartmentFilter(dept.name);
                  setSelectedMember(null);
                  setSelectedPair(null);
                  setFocusLeaderId(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/70'
                }`}
              >
                <span>{dept.name}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    active ? 'text-indigo-100' : 'text-slate-400'
                  }`}
                >
                  ({dept.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 11. BARRA DE FILTROS & LEGENDA VISÍVEL ── */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Legenda de Cores */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Legenda Oficial:</span>
          {(['convergente', 'cooperativa', 'contrastante', 'confrontativo'] as const).map((catKey) => {
            const meta = INTERRELATION_CATEGORIES[catKey];
            return (
              <div key={catKey} className="flex items-center gap-1.5">
                <span
                  style={{ background: meta.colorHex }}
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                />
                <span className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                  {meta.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Filtros Funcionais */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Filtro por Área / Setor / Turma */}
          {departmentOptions.length > 0 && (
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setSelectedMember(null);
                setSelectedPair(null);
                setFocusLeaderId(null);
              }}
              className="py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
            >
              <option value="all">Toda a Empresa ({validMembers.length})</option>
              {departmentStats.map((dept) => (
                <option key={dept.name} value={dept.name}>
                  {dept.name} ({dept.count})
                </option>
              ))}
            </select>
          )}

          {/* Líder de Referência */}
          <select
            value={focusLeaderId || ''}
            onChange={(e) => {
              setFocusLeaderId(e.target.value || null);
              setSelectedMember(null);
              setSelectedPair(null);
            }}
            className="py-1.5 px-3 rounded-xl border border-amber-200 dark:border-amber-800/70 text-xs bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 font-semibold focus:outline-hidden cursor-pointer"
            title="Destaca as conexões diretas de um líder no gráfico"
          >
            <option value="">Líder de Referência: Nenhum</option>
            {activeMembers.map((m) => (
              <option key={m.id} value={m.id}>
                Líder: {m.participantName} ({m.primaryStyle})
              </option>
            ))}
          </select>

          {/* Filtro por Perfil DISC */}
          <select
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value)}
            className="py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
          >
            <option value="all">Todos os Estilos</option>
            <option value="D">Dominância (D)</option>
            <option value="I">Influência (I)</option>
            <option value="S">Estabilidade (S)</option>
            <option value="C">Conformidade (C)</option>
          </select>

          {/* Filtro por Classificação Oficial */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="py-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
          >
            <option value="all">Todas as Categorias</option>
            <option value="convergente">Convergente (Verde)</option>
            <option value="cooperativa">Cooperativa (Azul)</option>
            <option value="contrastante">Contrastante (Roxo)</option>
            <option value="confrontativo">Confrontativo (Vermelho)</option>
          </select>

          {/* Seletor de Colaboradores para Definir Quem Entra no Gráfico */}
          <div className="relative" ref={memberDropdownRef}>
            <button
              type="button"
              onClick={() => setIsMemberDropdownOpen((prev) => !prev)}
              className={`py-1.5 px-3 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                selectedMemberIds.length < validMembers.length
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/60'
              }`}
              title="Defina quais colaboradores aparecem no gráfico"
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
              <span>
                Colaboradores ({selectedMemberIds.length}/{validMembers.length})
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  isMemberDropdownOpen ? 'rotate-180 text-indigo-600' : 'text-slate-400'
                }`}
              />
            </button>

            {/* Dropdown Popover com Lista de Colaboradores */}
            {isMemberDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 z-50 w-72 sm:w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-3 animate-fadeIn">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Colaboradores no Gráfico:
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSelectedMemberIds(validMembers.map((m) => m.id))}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline cursor-pointer"
                    >
                      Todos
                    </button>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <button
                      type="button"
                      onClick={() => setSelectedMemberIds([])}
                      className="text-slate-500 hover:text-rose-500 font-semibold cursor-pointer"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
                  {validMembers.map((m) => {
                    const isChecked = selectedMemberIds.includes(m.id);
                    const styleMeta = T[m.primaryStyle] || T.D;
                    return (
                      <label
                        key={m.id}
                        className={`flex items-center gap-2.5 p-2 rounded-xl cursor-pointer transition-colors text-xs select-none ${
                          isChecked
                            ? 'bg-slate-50 dark:bg-slate-800/80'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 opacity-60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedMemberIds((prev) => [...prev, m.id]);
                            } else {
                              setSelectedMemberIds((prev) => prev.filter((id) => id !== m.id));
                            }
                          }}
                          className="rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500 h-4 w-4 cursor-pointer"
                        />
                        <span
                          style={{ background: styleMeta.hex }}
                          className="w-5 h-5 rounded-md text-white font-black text-[10px] flex items-center justify-center shrink-0 shadow-2xs"
                        >
                          {m.primaryStyle}
                        </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate flex-1">
                          {m.participantName}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {styleMeta.tag}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 text-center">
                  {selectedMemberIds.length === 0
                    ? 'Selecione ao menos 1 colaborador para visualizar'
                    : `${selectedMemberIds.length} de ${validMembers.length} pessoas exibidas`}
                </div>
              </div>
            )}
          </div>

          {/* Modo: Todas vs Selecionado */}
          {selectedMember && (
            <button
              type="button"
              onClick={() =>
                setConnectionViewMode((prev) => (prev === 'all' ? 'selected_only' : 'all'))
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                connectionViewMode === 'selected_only'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              <span>{connectionViewMode === 'selected_only' ? 'Apenas Selecionado' : 'Todas Conexões'}</span>
            </button>
          )}

          {/* Resetar Filtros */}
          {(styleFilter !== 'all' ||
            categoryFilter !== 'all' ||
            departmentFilter !== 'all' ||
            focusLeaderId !== null ||
            connectionViewMode !== 'all' ||
            selectedMember ||
            selectedPair ||
            selectedMemberIds.length < validMembers.length) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 transition-colors cursor-pointer"
              title="Restaurar visualização original"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Faixa de Camadas Progressivas (Base sempre DISC + testes extras que a empresa aplicar) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl px-4 py-3 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Camadas na Análise:</span>
          </span>
          <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-bold text-[11px] tabular-nums">
            DISC Base ({activeMembers.length})
          </span>
          {layerSummary.tki > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold text-[11px] tabular-nums">
              + TKI ({layerSummary.tki})
            </span>
          )}
          {layerSummary.scarf > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold text-[11px] tabular-nums">
              + SCARF ({layerSummary.scarf})
            </span>
          )}
          {layerSummary.ie > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold text-[11px] tabular-nums">
              + IE ({layerSummary.ie})
            </span>
          )}
          {layerSummary.ders > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold text-[11px] tabular-nums">
              + DERS-36 ({layerSummary.ders})
            </span>
          )}
          {layerSummary.mapamental > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold text-[11px] tabular-nums">
              + Perfil Mental ({layerSummary.mapamental})
            </span>
          )}
          {layerSummary.sabotadores > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold text-[11px] tabular-nums">
              + Sabotadores ({layerSummary.sabotadores})
            </span>
          )}
          {layerSummary.perma > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold text-[11px] tabular-nums">
              + PERMA ({layerSummary.perma})
            </span>
          )}
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          O DISC sustenta toda a rede; novos testes adicionados ampliam a precisão das duplas automaticamente.
        </span>
      </div>

      {/* ── ÁREA PRINCIPAL EM TELA TOTAL: GRÁFICO NO TOPO & CARD DE INTER-RELAÇÕES ABAIXO ── */}
      {activeMembers.length < 2 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
            {departmentFilter === 'all'
              ? 'Selecione ao menos 2 colaboradores'
              : `A área "${departmentFilter}" ainda tem apenas ${activeMembers.length} pessoa(s) com DISC`}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
            Para mapear conexões, sinergias e pontos de atenção em uma área específica, são necessários no mínimo <strong>2 colaboradores</strong> com avaliação DISC concluída nessa área.
          </p>
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setDepartmentFilter('all');
                setSelectedMemberIds(validMembers.map((m) => m.id));
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Ver Toda a Empresa ({validMembers.length})
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full space-y-6">
          {/* Gráfico Dinâmico Interativo em Tela Total */}
          <div className="w-full">
            <InterrelationsGraph
              members={activeMembers}
              selectedMemberId={selectedMember?.id || null}
              selectedPair={selectedPair}
              styleFilter={styleFilter}
              categoryFilter={categoryFilter}
              connectionViewMode={connectionViewMode}
              bundleMap={bundleMap}
              focusLeaderId={focusLeaderId}
              onSelectMember={handleSelectMember}
              onSelectPair={handleSelectPair}
            />
          </div>

          {/* Card das Inter-relações / Detalhamento em Tela Total Abaixo do Gráfico */}
          <div ref={detailPanelRef} className="w-full scroll-mt-6">
            <InterrelationsDetailPanel
              members={activeMembers}
              selectedMember={selectedMember}
              selectedPair={selectedPair}
              metrics={metrics}
              bundleMap={bundleMap}
              focusLeaderId={focusLeaderId}
              onSelectMember={handleSelectMember}
              onSelectPair={handleSelectPair}
            />
          </div>
        </div>
      )}
    </div>
  );
};
