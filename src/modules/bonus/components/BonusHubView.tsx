import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Lock,
  Unlock,
  Play,
  FileText,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Layers,
} from 'lucide-react';
import type { CompletedTestRecord } from '../../../types/auth';
import {
  CATEGORY_META,
  INSTRUMENT_CATALOG,
} from '../data/catalog';
import {
  toCometBonusTestId,
  type CategoryId,
  type InstrumentCatalogEntry,
  type ProfessionalAccessState,
} from '../types/bonus';
import {
  PROFESSIONAL_ACCESS_EVENT,
  clearProfessionalAccessState,
  getProfessionalAccessState,
  saveProfessionalAccessState,
} from '../utils/professionalAccessStore';
import { BonusDossierModal } from './BonusDossierModal';
import { ProfessionalGateModal } from './ProfessionalGateModal';

interface BonusHubViewProps {
  userId?: string;
  userName?: string;
  bonusUnlocked: boolean;
  testsByType: Record<string, CompletedTestRecord>;
  onStartBonusInstrument: (entry: InstrumentCatalogEntry) => void;
  onViewBonusReport: (record: CompletedTestRecord) => void;
  onStartNativeTest: (testId: string) => void;
  onViewNativeReport: (testId: string) => void;
  onOpenStore?: () => void;
}

const AREA_ORDER: CategoryId[] = [
  '01_identidade',
  '02_potencial',
  '03_motivacao',
  '04_cognicao',
  '05_autoimagem',
  '06_relacionamentos',
  '07_profissional',
];

const PROF_SUBGROUP_ORDER = [
  'Saúde mental e indicadores clínicos',
  'Trauma e condições específicas',
  'Saúde, qualidade de vida e desempenho ocupacional',
];

export const BonusHubView: React.FC<BonusHubViewProps> = ({
  userId,
  userName,
  bonusUnlocked,
  testsByType,
  onStartBonusInstrument,
  onViewBonusReport,
  onStartNativeTest,
  onViewNativeReport,
  onOpenStore,
}) => {
  const [selectedArea, setSelectedArea] = useState<'all' | CategoryId>('01_identidade');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending'>('all');
  const [dossierEntry, setDossierEntry] = useState<InstrumentCatalogEntry | null>(null);
  const [isGateOpen, setIsGateOpen] = useState(false);
  const [pendingEntryAfterGate, setPendingEntryAfterGate] =
    useState<InstrumentCatalogEntry | null>(null);
  const [profAccess, setProfAccess] = useState<ProfessionalAccessState>(() =>
    getProfessionalAccessState(userId)
  );

  useEffect(() => {
    setProfAccess(getProfessionalAccessState(userId));
    const sync = () => setProfAccess(getProfessionalAccessState(userId));
    window.addEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
    return () => window.removeEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
  }, [userId]);

  const areaCounts = useMemo(() => {
    const counts: Record<string, { total: number; ready: number; completed: number }> = {};
    AREA_ORDER.forEach((areaId) => {
      const items = INSTRUMENT_CATALOG.filter((item) => item.category === areaId);
      const ready = items.filter(
        (item) => Boolean(item.activeConfig) || Boolean(item.cometNativeTestId)
      ).length;
      const completed = items.filter((item) => {
        const key = item.cometNativeTestId || toCometBonusTestId(item.id);
        return Boolean(testsByType[key]);
      }).length;
      counts[areaId] = { total: items.length, ready, completed };
    });
    return counts;
  }, [testsByType]);

  const visibleAreas = useMemo(
    () => (selectedArea === 'all' ? AREA_ORDER : [selectedArea]),
    [selectedArea]
  );

  const filterEntry = (entry: InstrumentCatalogEntry) => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const match =
        entry.code.toLowerCase().includes(q) ||
        entry.title.toLowerCase().includes(q) ||
        entry.shortDescription.toLowerCase().includes(q);
      if (!match) return false;
    }
    const isRunnableOrNative = Boolean(entry.activeConfig || entry.cometNativeTestId);
    if (statusFilter === 'active' && !isRunnableOrNative) return false;
    if (statusFilter === 'pending' && isRunnableOrNative) return false;
    return true;
  };

  const handleActionStart = (entry: InstrumentCatalogEntry) => {
    if (!bonusUnlocked) {
      onOpenStore?.();
      return;
    }
    if (entry.cometNativeTestId) {
      onStartNativeTest(entry.cometNativeTestId);
      return;
    }
    if (!entry.activeConfig) {
      setDossierEntry(entry);
      return;
    }
    if (entry.library === 'professional' && !profAccess.unlocked) {
      setPendingEntryAfterGate(entry);
      setIsGateOpen(true);
      return;
    }
    onStartBonusInstrument(entry);
  };

  const handleActionViewReport = (entry: InstrumentCatalogEntry) => {
    if (entry.cometNativeTestId) {
      onViewNativeReport(entry.cometNativeTestId);
      return;
    }
    const record = testsByType[toCometBonusTestId(entry.id)];
    if (record) {
      onViewBonusReport(record);
    }
  };

  const renderInstrumentCard = (entry: InstrumentCatalogEntry) => {
    const isNative = Boolean(entry.cometNativeTestId);
    const isRunnableBonus = Boolean(entry.activeConfig && !entry.cometNativeTestId);
    const isProfLocked = entry.library === 'professional' && !profAccess.unlocked;
    const recordKey = entry.cometNativeTestId || toCometBonusTestId(entry.id);
    const completedRecord = testsByType[recordKey];
    const isDone = Boolean(completedRecord);

    return (
      <div
        key={entry.id}
        className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all ${
          isDone
            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
            : isNative
            ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60'
            : isRunnableBonus
            ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600'
            : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800/80'
        }`}
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-black tracking-wide ${
                isNative
                  ? 'bg-indigo-600 text-white'
                  : isRunnableBonus
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {entry.code}
            </span>

            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {entry.estimatedMinutes > 0 ? `~${entry.estimatedMinutes} min` : 'Integração COMET'}
            </span>
          </div>

          <div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
              {entry.title}
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1 line-clamp-3">
              {entry.shortDescription}
            </p>
          </div>

          <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold ${
                isNative
                  ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                  : isRunnableBonus
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {isDone && <CheckCircle2 className="w-3 h-3" />}
              {entry.statusLabel}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setDossierEntry(entry)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Dossiê</span>
          </button>

          <div className="flex items-center gap-2">
            {isDone && (
              <button
                type="button"
                onClick={() => handleActionViewReport(entry)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ver Relatório</span>
              </button>
            )}

            {isNative ? (
              <button
                type="button"
                onClick={() => handleActionStart(entry)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isDone ? 'Refazer no COMET' : 'Abrir no COMET'}</span>
              </button>
            ) : isRunnableBonus ? (
              <button
                type="button"
                onClick={() => handleActionStart(entry)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer transition-colors"
              >
                {!bonusUnlocked || isProfLocked ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                <span>
                  {!bonusUnlocked
                    ? 'Liberar Bônus'
                    : isProfLocked
                    ? 'Validar CRP/CRM'
                    : isDone
                    ? 'Refazer'
                    : 'Iniciar'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setDossierEntry(entry)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <span>Ver Status</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Fases da Área Bônus · 7 Domínios Psicométricos</span>
            </div>
            <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
              Biblioteca Bônus & Aplicação Profissional COMET
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Navegue pelas 7 fases temáticas abaixo: 17 novos testes interativos prontos, conexões diretas sem duplicação com o Assessment COMET (Eneagrama, HBDI/Mindset, WHO-5 no PERMA, Apego e IE) e dossiês completos de instrumentos licenciáveis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {profAccess.unlocked ? (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-800 dark:text-teal-200">
                <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>
                  Área 07 Liberada: <strong className="font-mono">{profAccess.registryType} {profAccess.registryNumber}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setprofResetConfirm()}
                  className="ml-1 underline text-[11px] font-bold hover:text-rose-600 cursor-pointer"
                >
                  Alterar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsGateOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white border border-slate-700 cursor-pointer transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Habilitar Área 07 (CRP/CRM)</span>
              </button>
            )}
          </div>
        </div>

        {/* 7 Phases Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {AREA_ORDER.map((areaId) => {
            const meta = CATEGORY_META[areaId];
            const stat = areaCounts[areaId];
            const active = selectedArea === areaId;
            return (
              <button
                key={areaId}
                type="button"
                onClick={() => setSelectedArea(areaId)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-600 text-white border-amber-600 shadow-md'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider opacity-85">
                  <span>Fase {meta.number}</span>
                  <span className="font-mono tabular-nums">
                    {stat.completed}/{stat.total}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold leading-tight mt-1 line-clamp-2">
                  {meta.title}
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSelectedArea('all')}
            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              selectedArea === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-md'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider opacity-85">
              <span>Visão</span>
              <Layers className="w-3.5 h-3.5" />
            </div>
            <div className="text-[11px] font-extrabold leading-tight mt-1">
              Todas as 7 Áreas
            </div>
          </button>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar instrumento (ex.: OEJTS, VIA, PHQ-9, DASS-21)..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'active', label: 'Ativos e Integrados' },
                { id: 'pending', label: 'Pendentes / Dossiê' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setStatusFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  statusFilter === opt.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Areas Content */}
      <div className="space-y-6">
        {visibleAreas.map((areaId) => {
          const meta = CATEGORY_META[areaId];
          const entries = INSTRUMENT_CATALOG.filter(
            (e) => e.category === areaId && filterEntry(e)
          );

          if (entries.length === 0 && searchQuery.trim()) return null;

          return (
            <div
              key={areaId}
              className="rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Fase {meta.number}
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                    {meta.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {meta.subtitle}
                  </p>
                </div>

                {areaId === '07_profissional' && (
                  <button
                    type="button"
                    onClick={() => setIsGateOpen(true)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                      profAccess.unlocked
                        ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                        : 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                    }`}
                  >
                    {profAccess.unlocked ? (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Registro Ativo ({profAccess.registryType})</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Validar CRP/CRM para Aplicar</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Cross-links for Areas 04 and 06 avoiding duplication */}
              {areaId === '04_cognicao' && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                  <span>
                    <strong>Sem duplicação:</strong> HBDI e Dominâncias Cognitivas já fazem parte dos 20 testes principais do COMET.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartNativeTest('mapamental')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Perfil Mental (HBDI)
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartNativeTest('mindset_top')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Mindset (10 Dimensões)
                    </button>
                  </div>
                </div>
              )}

              {areaId === '06_relacionamentos' && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                  <span>
                    <strong>Complementaridade COMET:</strong> Apego Adulto e Inteligência Emocional já estão ativos no núcleo principal.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartNativeTest('apego')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Apego Adulto
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartNativeTest('ie')}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Inteligência Emocional
                    </button>
                  </div>
                </div>
              )}

              {/* Area 07 grouped by 3 explicit clinical sub-groups */}
              {areaId === '07_profissional' ? (
                <div className="space-y-6">
                  {PROF_SUBGROUP_ORDER.map((subLabel) => {
                    const subEntries = entries.filter((e) => e.subGroupLabel === subLabel);
                    if (subEntries.length === 0) return null;
                    return (
                      <div key={subLabel} className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                          <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            {subLabel}
                          </h5>
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {subEntries.length} instrumentos
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {subEntries.map(renderInstrumentCard)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {entries.map(renderInstrumentCard)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <BonusDossierModal
        entry={dossierEntry}
        onClose={() => setDossierEntry(null)}
        onStartInstrument={(entry) => handleActionStart(entry)}
        onOpenNativeComet={(testId) => onStartNativeTest(testId)}
        hasCompleted={
          dossierEntry
            ? Boolean(
                testsByType[dossierEntry.cometNativeTestId || toCometBonusTestId(dossierEntry.id)]
              )
            : false
        }
        onViewReport={(entry) => handleActionViewReport(entry)}
      />

      <ProfessionalGateModal
        isOpen={isGateOpen}
        initialState={profAccess}
        defaultProfessionalName={userName}
        onClose={() => {
          setIsGateOpen(false);
          setPendingEntryAfterGate(null);
        }}
        onConfirm={(next) => {
          const saved = saveProfessionalAccessState(userId, next);
          setProfAccess(saved);
          setIsGateOpen(false);
          if (pendingEntryAfterGate) {
            const target = pendingEntryAfterGate;
            setPendingEntryAfterGate(null);
            onStartBonusInstrument(target);
          }
        }}
      />
    </div>
  );

  function setprofResetConfirm() {
    clearProfessionalAccessState(userId);
    setIsGateOpen(true);
  }
};
