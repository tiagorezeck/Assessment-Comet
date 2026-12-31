import React, { useMemo, useState } from 'react';
import { Company, CompletedTestRecord } from '../../types/auth';
import { FONT, SANS } from '../../data/discData';
import {
  Building2,
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  GitFork,
  Users,
  AlertTriangle,
  Settings2,
} from 'lucide-react';

export interface AreaSummary {
  name: string;
  peopleCount: number;
  discCount: number;
  testsCount: number;
  isRegistered: boolean;
}

export function getCompanyAreaSummaries(
  company: Pick<Company, 'departmentList'>,
  tests: CompletedTestRecord[]
): AreaSummary[] {
  const registeredSet = new Set<string>();
  const map = new Map<
    string,
    { people: Set<string>; discPeople: Set<string>; testsCount: number; isRegistered: boolean }
  >();

  const ensure = (raw: string, isRegistered: boolean) => {
    const clean = raw.trim();
    if (!clean) return null;
    if (!map.has(clean)) {
      map.set(clean, {
        people: new Set<string>(),
        discPeople: new Set<string>(),
        testsCount: 0,
        isRegistered,
      });
    } else if (isRegistered) {
      map.get(clean)!.isRegistered = true;
    }
    return map.get(clean)!;
  };

  (company.departmentList || []).forEach((dept) => {
    const clean = (dept || '').trim();
    if (!clean) return;
    registeredSet.add(clean);
    ensure(clean, true);
  });

  tests.forEach((rec) => {
    const dept = (rec.department || 'Geral').trim() || 'Geral';
    const entry = ensure(dept, registeredSet.has(dept));
    if (!entry) return;
    const personKey =
      (rec.participantId && `id:${rec.participantId}`) ||
      (rec.participantEmail && `email:${rec.participantEmail.toLowerCase().trim()}`) ||
      `name:${(rec.participantName || '').toLowerCase().trim()}`;
    entry.people.add(personKey);
    entry.testsCount += 1;
    if (!rec.testType || rec.testType === 'disc') {
      entry.discPeople.add(personKey);
    }
  });

  return Array.from(map.entries())
    .map(([name, info]) => ({
      name,
      peopleCount: info.people.size,
      discCount: info.discPeople.size,
      testsCount: info.testsCount,
      isRegistered: info.isRegistered,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

interface CompanyAreasBarProps {
  company: Company;
  tests: CompletedTestRecord[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
  onOpenManager: () => void;
  onOpenInterrelationsForArea?: (area: string) => void;
}

export const CompanyAreasBar: React.FC<CompanyAreasBarProps> = ({
  company,
  tests,
  selectedArea,
  onSelectArea,
  onOpenManager,
  onOpenInterrelationsForArea,
}) => {
  const areas = useMemo(() => getCompanyAreaSummaries(company, tests), [company, tests]);

  const totalPeople = useMemo(() => {
    const set = new Set<string>();
    tests.forEach((rec) => {
      const personKey =
        (rec.participantId && `id:${rec.participantId}`) ||
        (rec.participantEmail && `email:${rec.participantEmail.toLowerCase().trim()}`) ||
        `name:${(rec.participantName || '').toLowerCase().trim()}`;
      set.add(personKey);
    });
    return set.size;
  }, [tests]);

  return (
    <div
      style={{ fontFamily: SANS }}
      className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-3"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <FolderKanban className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
              <span>Áreas / Turmas</span>
              <span className="text-[11px] font-mono tabular-nums font-bold text-slate-400">
                ({areas.length})
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Separe departamentos, setores ou turmas dentro de {company.name} sem abrir novas empresas.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {onOpenInterrelationsForArea && (
            <button
              type="button"
              onClick={() => onOpenInterrelationsForArea(selectedArea)}
              className="px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>
                {selectedArea === 'all' ? 'Interrelações (Tudo)' : `Interrelações: ${selectedArea}`}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenManager}
            className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-opacity"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Gerenciar Áreas</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
        <button
          type="button"
          onClick={() => onSelectArea('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
            selectedArea === 'all'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/70'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span>Toda a Empresa</span>
          <span
            className={`font-mono tabular-nums text-[11px] ${
              selectedArea === 'all' ? 'text-indigo-100' : 'text-slate-400'
            }`}
          >
            ({totalPeople})
          </span>
        </button>

        {areas.map((area) => {
          const active = selectedArea === area.name;
          return (
            <button
              key={area.name}
              type="button"
              onClick={() => onSelectArea(active ? 'all' : area.name)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700/70'
              }`}
              title={`${area.peopleCount} pessoa(s) · ${area.discCount} com DISC`}
            >
              <span>{area.name}</span>
              <span
                className={`font-mono tabular-nums text-[11px] ${
                  active ? 'text-indigo-100' : 'text-slate-400'
                }`}
              >
                ({area.peopleCount})
              </span>
            </button>
          );
        })}

        {areas.length === 0 && (
          <span className="text-[11px] text-slate-400 italic px-2">
            Nenhuma área criada ainda. Clique em &ldquo;Gerenciar Áreas&rdquo; para adicionar turmas ou setores.
          </span>
        )}
      </div>
    </div>
  );
};

interface CompanyAreasManagerModalProps {
  company: Company;
  tests: CompletedTestRecord[];
  onClose: () => void;
  onSaveDepartments: (nextDepartmentList: string[]) => void;
  onRenameDepartment: (oldName: string, newName: string) => void;
  onDeleteDepartment: (areaName: string, moveToArea: string) => void;
  onOpenInterrelationsForArea?: (area: string) => void;
}

export const CompanyAreasManagerModal: React.FC<CompanyAreasManagerModalProps> = ({
  company,
  tests,
  onClose,
  onSaveDepartments,
  onRenameDepartment,
  onDeleteDepartment,
  onOpenInterrelationsForArea,
}) => {
  const areas = useMemo(() => getCompanyAreaSummaries(company, tests), [company, tests]);
  const [newAreaName, setNewAreaName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [editingArea, setEditingArea] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [deletingArea, setDeletingArea] = useState<string | null>(null);
  const [moveTarget, setMoveTarget] = useState<string>('Geral');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newAreaName.trim();
    if (!clean) {
      setErrorMsg('Digite o nome da área ou turma.');
      return;
    }
    const exists = areas.some((a) => a.name.toLowerCase() === clean.toLowerCase());
    if (exists) {
      setErrorMsg(`A área "${clean}" já existe.`);
      return;
    }
    const currentList = (company.departmentList || []).map((d) => d.trim()).filter(Boolean);
    const nextList = Array.from(new Set([...currentList, clean]));
    onSaveDepartments(nextList);
    setNewAreaName('');
    setErrorMsg('');
  };

  const handleStartEdit = (name: string) => {
    setEditingArea(name);
    setEditingValue(name);
    setDeletingArea(null);
    setErrorMsg('');
  };

  const handleConfirmEdit = () => {
    if (!editingArea) return;
    const clean = editingValue.trim();
    if (!clean) {
      setErrorMsg('O nome da área não pode ficar vazio.');
      return;
    }
    if (clean.toLowerCase() === editingArea.toLowerCase()) {
      setEditingArea(null);
      return;
    }
    const duplicate = areas.some(
      (a) => a.name.toLowerCase() === clean.toLowerCase() && a.name !== editingArea
    );
    if (duplicate) {
      setErrorMsg(`Já existe outra área chamada "${clean}".`);
      return;
    }
    onRenameDepartment(editingArea, clean);
    setEditingArea(null);
    setEditingValue('');
    setErrorMsg('');
  };

  const handleStartDelete = (area: AreaSummary) => {
    setDeletingArea(area.name);
    setEditingArea(null);
    setErrorMsg('');
    const fallback =
      areas.find((a) => a.name !== area.name)?.name || 'Geral';
    setMoveTarget(fallback);
  };

  const handleConfirmDelete = (areaName: string) => {
    onDeleteDepartment(areaName, moveTarget.trim() || 'Geral');
    setDeletingArea(null);
    setErrorMsg('');
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5" />
              <span>Estrutura Interna da Organização</span>
            </div>
            <h3
              style={{ fontFamily: FONT }}
              className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white truncate mt-0.5"
            >
              Áreas / Turmas — {company.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Crie setores, turmas ou unidades para filtrar colaboradores e analisar inter-relações por área ou da empresa toda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Criar Área */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newAreaName}
              onChange={(e) => {
                setNewAreaName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Ex.: Turma 9º A, 1º EM, Comercial, Pedagógico..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Área</span>
            </button>
          </form>

          {errorMsg && (
            <div className="text-xs text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Lista de Áreas */}
        <div className="p-6 overflow-y-auto flex-1 space-y-2.5">
          {areas.length === 0 ? (
            <div className="text-center py-10 px-4 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/30 space-y-2">
              <FolderKanban className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Nenhuma área cadastrada ainda
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Adicione acima as turmas, salas ou departamentos para organizar seus grupos.
              </p>
            </div>
          ) : (
            areas.map((area) => {
              const isEditing = editingArea === area.name;
              const isDeleting = deletingArea === area.name;

              return (
                <div
                  key={area.name}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    {isEditing ? (
                      <div className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          autoFocus
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleConfirmEdit();
                            } else if (e.key === 'Escape') {
                              setEditingArea(null);
                            }
                          }}
                          className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-400 dark:border-indigo-600 text-xs font-bold text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={handleConfirmEdit}
                          className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                          title="Salvar novo nome"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingArea(null)}
                          className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                          title="Cancelar"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                            {area.name}
                          </span>
                          {!area.isRegistered && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                              Via testes
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono tabular-nums flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {area.peopleCount} {area.peopleCount === 1 ? 'pessoa' : 'pessoas'}
                          </span>
                          <span>·</span>
                          <span className={area.discCount >= 2 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''}>
                            {area.discCount} com DISC {area.discCount >= 2 ? '(pronto p/ inter-relações)' : ''}
                          </span>
                        </div>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                        {onOpenInterrelationsForArea && (
                          <button
                            type="button"
                            onClick={() => {
                              onOpenInterrelationsForArea(area.name);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            title="Abrir Inter-relações filtradas para esta área"
                          >
                            <GitFork className="w-3 h-3" />
                            <span>Interrelações</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleStartEdit(area.name)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                          title="Renomear área"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartDelete(area)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                          title="Remover área"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {isDeleting && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 space-y-2.5 text-xs">
                      {area.testsCount > 0 ? (
                        <>
                          <div className="text-rose-900 dark:text-rose-200 font-semibold">
                            Esta área possui <strong>{area.peopleCount} pessoa(s)</strong> ({area.testsCount} testes). Para onde deseja movê-las antes de remover &ldquo;{area.name}&rdquo;?
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <select
                              value={moveTarget}
                              onChange={(e) => setMoveTarget(e.target.value)}
                              className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-xs font-bold text-slate-800 dark:text-slate-100"
                            >
                              {!areas.some((a) => a.name !== area.name && a.name === 'Geral') && (
                                <option value="Geral">Geral</option>
                              )}
                              {areas
                                .filter((a) => a.name !== area.name)
                                .map((a) => (
                                  <option key={a.name} value={a.name}>
                                    {a.name}
                                  </option>
                                ))}
                            </select>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(area.name)}
                                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                              >
                                Mover e Remover
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingArea(null)}
                                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-rose-900 dark:text-rose-200 font-semibold">
                            Remover a área vazia &ldquo;{area.name}&rdquo;?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(area.name)}
                              className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingArea(null)}
                              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Dica: você pode mover cada colaborador de área clicando nele na aba Colaboradores.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold cursor-pointer hover:opacity-90"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
