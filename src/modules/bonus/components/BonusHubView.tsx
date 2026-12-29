import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Lock,
  Unlock,
  Play,
  FileText,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Layers,
} from 'lucide-react';
import type { CompletedTestRecord } from '../../../types/auth';
import { getBonusInstrumentById } from '../data/catalog';
import {
  getUnifiedBonusDisplayItems,
  type UnifiedBonusDisplayItem,
} from '../data/clusterBatteries';
import {
  toCometBonusTestId,
  type BonusBlockBatterySpec,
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
import { resolveTestIconUrl } from '../../../config/testIcons';

interface BonusHubViewProps {
  userId?: string;
  userName?: string;
  bonusUnlocked: boolean;
  testsByType: Record<string, CompletedTestRecord>;
  onStartBonusInstrument: (entry: InstrumentCatalogEntry) => void;
  onStartBonusBattery?: (battery: BonusBlockBatterySpec) => void;
  onViewBonusReport: (record: CompletedTestRecord) => void;
  onStartNativeTest?: (testId: string) => void;
  onViewNativeReport?: (testId: string) => void;
  onOpenStore?: () => void;
}

type LibraryFilter = 'all' | 'self_knowledge' | 'professional';

export const BonusHubView: React.FC<BonusHubViewProps> = ({
  userId,
  userName,
  bonusUnlocked,
  testsByType,
  onStartBonusInstrument,
  onStartBonusBattery,
  onViewBonusReport,
  onStartNativeTest,
  onOpenStore,
}) => {
  const [libraryFilter, setLibraryFilter] = useState<LibraryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dossierEntry, setDossierEntry] = useState<InstrumentCatalogEntry | null>(null);
  const [isGateOpen, setIsGateOpen] = useState(false);
  const [pendingEntryAfterGate, setPendingEntryAfterGate] =
    useState<InstrumentCatalogEntry | null>(null);
  const [pendingBatteryAfterGate, setPendingBatteryAfterGate] =
    useState<BonusBlockBatterySpec | null>(null);
  const [profAccess, setProfAccess] = useState<ProfessionalAccessState>(() =>
    getProfessionalAccessState(userId)
  );

  useEffect(() => {
    setProfAccess(getProfessionalAccessState(userId));
    const sync = () => setProfAccess(getProfessionalAccessState(userId));
    window.addEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
    return () => window.removeEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
  }, [userId]);

  const allItems = useMemo(() => getUnifiedBonusDisplayItems(), []);
  const selfKnowledgeCount = useMemo(
    () => allItems.filter((i) => i.library === 'self_knowledge').length,
    [allItems]
  );
  const professionalCount = useMemo(
    () => allItems.filter((i) => i.library === 'professional').length,
    [allItems]
  );

  const getItemRecords = (item: UnifiedBonusDisplayItem): CompletedTestRecord[] => {
    return item.instrumentIds
      .map((instId) => testsByType[toCometBonusTestId(instId)])
      .filter((rec): rec is CompletedTestRecord => Boolean(rec));
  };

  const completedTotal = useMemo(
    () => allItems.filter((item) => getItemRecords(item).length > 0).length,
    [allItems, testsByType]
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allItems.filter((item) => {
      if (libraryFilter !== 'all' && item.library !== libraryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.codeBadge.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [allItems, libraryFilter, searchQuery]);

  const selfKnowledgeItems = useMemo(
    () => filteredItems.filter((i) => i.library === 'self_knowledge'),
    [filteredItems]
  );
  const professionalItems = useMemo(
    () => filteredItems.filter((i) => i.library === 'professional'),
    [filteredItems]
  );

  const handleStartItem = (item: UnifiedBonusDisplayItem) => {
    if (!bonusUnlocked) {
      onOpenStore?.();
      return;
    }

    if (item.kind === 'battery' && item.battery) {
      if (item.battery.requiresProfessional && !profAccess.unlocked) {
        setPendingBatteryAfterGate(item.battery);
        setIsGateOpen(true);
        return;
      }
      if (onStartBonusBattery) {
        onStartBonusBattery(item.battery);
      } else if (item.instrumentIds[0]) {
        const fallbackInst = getBonusInstrumentById(item.instrumentIds[0]);
        if (fallbackInst) onStartBonusInstrument(fallbackInst);
      }
      return;
    }

    if (item.instrument) {
      if (item.instrument.library === 'professional' && !profAccess.unlocked) {
        setPendingEntryAfterGate(item.instrument);
        setIsGateOpen(true);
        return;
      }
      onStartBonusInstrument(item.instrument);
    }
  };

  const handleViewReport = (item: UnifiedBonusDisplayItem) => {
    const recs = getItemRecords(item);
    const preferred = recs[recs.length - 1] || recs[0];
    if (preferred) {
      onViewBonusReport(preferred);
    }
  };

  const handleOpenDossier = (item: UnifiedBonusDisplayItem) => {
    const target = item.instrument || getBonusInstrumentById(item.instrumentIds[0]);
    if (target) setDossierEntry(target);
  };

  const renderModuleCard = (item: UnifiedBonusDisplayItem) => {
    const records = getItemRecords(item);
    const isCompleted = records.length > 0;
    const isPartialBattery =
      item.kind === 'battery' &&
      records.length > 0 &&
      records.length < item.instrumentIds.length;
    const isProf = item.library === 'professional';
    const isProfLocked = isProf && !profAccess.unlocked;

    return (
      <div
        key={item.key}
        className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
          isCompleted
            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600'
        }`}
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-black tracking-wide whitespace-nowrap ${
                item.kind === 'battery'
                  ? 'bg-indigo-600 text-white'
                  : isProf
                  ? 'bg-teal-700 text-white'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {item.codeBadge}
            </span>

            <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {item.questionCount} itens · ~{item.estimatedMinutes} min
            </span>
          </div>

          <div className="flex items-start gap-3">
            {(() => {
              const iconUrl =
                resolveTestIconUrl(item.key, item.title) ||
                resolveTestIconUrl(item.instrumentIds[0], item.title);
              return iconUrl ? (
                <img
                  src={iconUrl}
                  alt={item.title}
                  className="w-11 h-11 rounded-full object-contain shrink-0 bg-slate-100 dark:bg-slate-950/70 ring-1 ring-slate-200 dark:ring-white/10 p-0.5"
                />
              ) : null;
            })()}
            <div className="min-w-0">
              <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                {item.title}
              </h4>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                {item.subtitle}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5 line-clamp-3">
                {item.description}
              </p>
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between gap-2 text-[11px]">
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isPartialBattery
                    ? `Parcial (${records.length}/${item.instrumentIds.length} blocos)`
                    : 'Concluído'}
                </span>
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400 font-semibold">
                {item.kind === 'battery' ? 'Bateria em blocos' : 'Instrumento completo'}
              </span>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleOpenDossier(item)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Dossiê</span>
          </button>

          <div className="flex items-center gap-2">
            {isCompleted && (
              <button
                type="button"
                onClick={() => handleViewReport(item)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ver Relatório</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleStartItem(item)}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-[11px] font-extrabold text-white cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                item.kind === 'battery'
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : isProf
                  ? 'bg-teal-700 hover:bg-teal-800'
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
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
                  : isCompleted
                  ? 'Refazer'
                  : 'Iniciar'}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Área Bônus COMET · {allItems.length} Módulos Prontos</span>
            </div>
            <h3 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
              Autoconhecimento Complementar &amp; Aplicação Profissional
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Catálogo organizado em duas trilhas objetivas: {selfKnowledgeCount} módulos de Autoconhecimento e {professionalCount} protocolos clínicos de Aplicação Profissional (CRP/CRM), todos executáveis com relatório gráfico completo e zero duplicações.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
              Concluídos: <strong>{completedTotal}/{allItems.length}</strong>
            </div>

            {profAccess.unlocked ? (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-800 dark:text-teal-200">
                <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span>
                  CRP/CRM Ativo: <strong className="font-mono">{profAccess.registryType} {profAccess.registryNumber}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    clearProfessionalAccessState(userId);
                    setIsGateOpen(true);
                  }}
                  className="ml-1 underline text-[11px] font-bold hover:text-rose-600 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Alterar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsGateOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white border border-slate-700 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                <span>Validar CRP/CRM</span>
              </button>
            )}
          </div>
        </div>

        {/* Clean Track Switcher & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `Todos (${allItems.length})` },
                { id: 'self_knowledge', label: `Autoconhecimento (${selfKnowledgeCount})` },
                { id: 'professional', label: `Aplicação Profissional CRP/CRM (${professionalCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLibraryFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  libraryFilter === tab.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar módulo (ex.: Brief COPE, PHQ-9, Resiliência, WHOQOL)..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Track 1: Autoconhecimento (7 módulos) */}
      {selfKnowledgeItems.length > 0 && (
        <section className="rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Trilha Bônus 01 · Uso Livre
              </div>
              <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Autoconhecimento &amp; Estratégias Pessoais
              </h4>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {selfKnowledgeItems.length} módulos
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {selfKnowledgeItems.map(renderModuleCard)}
          </div>
        </section>
      )}

      {/* Track 2: Aplicação Profissional CRP/CRM (13 módulos) */}
      {professionalItems.length > 0 && (
        <section className="rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                Trilha Bônus 02 · Restrito a Registro Profissional (CRP / CRM)
              </div>
              <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                Aplicação Profissional &amp; Triagem Clínica
              </h4>
            </div>

            <button
              type="button"
              onClick={() => setIsGateOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                profAccess.unlocked
                  ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
                  : 'bg-teal-700 hover:bg-teal-800 text-white'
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {professionalItems.map(renderModuleCard)}
          </div>
        </section>
      )}

      {filteredItems.length === 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
          <Layers className="w-6 h-6 text-slate-400 mx-auto" />
          <div className="text-sm font-bold text-slate-700 dark:text-slate-200">
            Nenhum módulo encontrado para "{searchQuery}".
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setLibraryFilter('all');
            }}
            className="text-xs font-bold text-amber-600 dark:text-amber-400 underline cursor-pointer"
          >
            Limpar filtros
          </button>
        </div>
      )}

      <BonusDossierModal
        entry={dossierEntry}
        onClose={() => setDossierEntry(null)}
        onStartInstrument={(entry) => {
          setDossierEntry(null);
          if (!bonusUnlocked) {
            onOpenStore?.();
            return;
          }
          if (entry.library === 'professional' && !profAccess.unlocked) {
            setPendingEntryAfterGate(entry);
            setIsGateOpen(true);
            return;
          }
          onStartBonusInstrument(entry);
        }}
        onOpenNativeComet={(testId) => {
          setDossierEntry(null);
          onStartNativeTest?.(testId);
        }}
        hasCompleted={
          dossierEntry
            ? Boolean(
                testsByType[dossierEntry.cometNativeTestId || toCometBonusTestId(dossierEntry.id)]
              )
            : false
        }
        onViewReport={(entry) => {
          const rec = testsByType[toCometBonusTestId(entry.id)];
          if (rec) {
            setDossierEntry(null);
            onViewBonusReport(rec);
          }
        }}
      />

      <ProfessionalGateModal
        isOpen={isGateOpen}
        initialState={profAccess}
        defaultProfessionalName={userName}
        onClose={() => {
          setIsGateOpen(false);
          setPendingEntryAfterGate(null);
          setPendingBatteryAfterGate(null);
        }}
        onConfirm={(next) => {
          const saved = saveProfessionalAccessState(userId, next);
          setProfAccess(saved);
          setIsGateOpen(false);
          if (pendingBatteryAfterGate) {
            const bat = pendingBatteryAfterGate;
            setPendingBatteryAfterGate(null);
            onStartBonusBattery?.(bat);
            return;
          }
          if (pendingEntryAfterGate) {
            const target = pendingEntryAfterGate;
            setPendingEntryAfterGate(null);
            onStartBonusInstrument(target);
          }
        }}
      />
    </div>
  );
};
