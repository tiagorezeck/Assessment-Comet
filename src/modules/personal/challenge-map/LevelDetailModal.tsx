import React from 'react';
import { CompletedTestRecord } from '../../../types/auth';
import { ChallengeEmblem } from './ChallengeEmblem';
import { FONT } from '../../../data/discData';
import {
  X,
  Check,
  Clock,
  Calendar,
  ExternalLink,
  RotateCcw,
  BookOpen,
  HelpCircle,
  Sparkles,
  Award,
  Layers,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ShoppingBag,
  Play,
  FileText,
  Search,
  Unlock,
  GitCompareArrows,
  CheckSquare,
  Square,
  Copy,
  CheckCheck,
  Link2,
  Send,
} from 'lucide-react';
import {
  buildCompanyCleanInviteUrl,
  buildInviteUrl,
  createCompanyTestInviteLink,
  getCompanyTestBalance,
  getInviteLinks,
  LICENSING_EVENT,
} from '../../auth/licensingStore';
import { getUserPaymentAccessStatus } from '../../auth/paymentAccessStore';
import {
  INSTRUMENT_CATALOG,
  BonusDossierModal,
  ProfessionalGateModal,
  getProfessionalAccessState,
  saveProfessionalAccessState,
  clearProfessionalAccessState,
  PROFESSIONAL_ACCESS_EVENT,
  toCometBonusTestId,
  getBatteriesForCategory,
  getUnifiedBonusDisplayItems,
  buildCustomBatterySpec,
  analyzeCrossMethodResults,
  getBonusInstrumentById,
  type BonusBlockBatterySpec,
  type CategoryId,
  type InstrumentCatalogEntry,
  type ProfessionalAccessState,
  type UnifiedBonusDisplayItem,
} from '../../bonus';

export interface ChallengeLevelItem {
  id: string;
  levelNumber: number;
  testName: string;
  shortName: string;
  dimensionId: string;
  dimensionName: string;
  accentColor: string;
  estimatedMinutes: number;
  description: string;
  objective: string;
  investigates: string;
  reveals: string;
  structure: Array<{ title: string; desc: string }>;
  record?: CompletedTestRecord;
  isCompleted: boolean;
  isInProgress: boolean;
  resultBadge?: string;
  bonusCategory?: CategoryId;
  bonusOptionCount?: number;
  bonusItemKeys?: string[];
  bonusRequiresProfessional?: boolean;
  bonusSingleItem?: UnifiedBonusDisplayItem;
}

export interface CompanyShareContext {
  companyId: string;
  companyName: string;
  departmentList?: string[];
  onGoToPlans: () => void;
  onTestInviteUrl?: (inviteUrl: string) => void;
}

interface LevelDetailModalProps {
  level: ChallengeLevelItem;
  isLocked?: boolean;
  userId?: string;
  userName?: string;
  bonusUnlocked?: boolean;
  testsByType?: Record<string, CompletedTestRecord>;
  companyShareContext?: CompanyShareContext;
  onClose: () => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onRetakeTest: (level: ChallengeLevelItem) => void;
  onUnlockTest?: (testId: string) => void;
  onStartBonusInstrument?: (entry: InstrumentCatalogEntry) => void;
  onStartBonusBattery?: (battery: BonusBlockBatterySpec) => void;
  onViewBonusReport?: (record: CompletedTestRecord) => void;
  onStartNativeTest?: (testId: string) => void;
}

const PROF_SUBGROUP_ORDER = [
  'Saúde mental e indicadores clínicos',
  'Trauma e condições específicas',
  'Saúde, qualidade de vida e desempenho ocupacional',
];

export const LevelDetailModal: React.FC<LevelDetailModalProps> = ({
  level,
  isLocked = false,
  userId,
  userName,
  bonusUnlocked = false,
  testsByType = {},
  companyShareContext,
  onClose,
  onViewReport,
  onRetakeTest,
  onUnlockTest,
  onStartBonusInstrument,
  onStartBonusBattery,
  onViewBonusReport,
  onStartNativeTest,
}) => {
  const { record } = level;
  const [dossierEntry, setDossierEntry] = React.useState<InstrumentCatalogEntry | null>(null);
  const [isGateOpen, setIsGateOpen] = React.useState(false);
  const [pendingEntryAfterGate, setPendingEntryAfterGate] =
    React.useState<InstrumentCatalogEntry | null>(null);
  const [pendingBatteryAfterGate, setPendingBatteryAfterGate] =
    React.useState<BonusBlockBatterySpec | null>(null);
  const [customSelectedIds, setCustomSelectedIds] = React.useState<string[]>([]);
  const [profSearch, setProfSearch] = React.useState('');
  const [showTechnicalDrawer, setShowTechnicalDrawer] = React.useState(false);
  const [copiedShareKey, setCopiedShareKey] = React.useState<string | null>(null);
  const [, setShareSyncTick] = React.useState(0);
  const [shareAudience, setShareAudience] = React.useState<'colaborador' | 'candidato'>('colaborador');
  const [shareJobTitle, setShareJobTitle] = React.useState('');
  const [shareDepartment, setShareDepartment] = React.useState('');
  const [shareRequirePhoto, setShareRequirePhoto] = React.useState(false);
  const [profAccess, setProfAccess] = React.useState<ProfessionalAccessState>(() =>
    getProfessionalAccessState(userId)
  );

  React.useEffect(() => {
    setProfAccess(getProfessionalAccessState(userId));
    const sync = () => setProfAccess(getProfessionalAccessState(userId));
    window.addEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
    return () => window.removeEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
  }, [userId]);

  React.useEffect(() => {
    const syncLic = () => setShareSyncTick((t) => t + 1);
    window.addEventListener(LICENSING_EVENT, syncLic);
    return () => window.removeEventListener(LICENSING_EVENT, syncLic);
  }, []);

  const singleBonusItem = level.bonusSingleItem;
  const hasBonusSection = Boolean(
    !singleBonusItem && (level.bonusCategory || (level.bonusItemKeys && level.bonusItemKeys.length > 0))
  );
  const isProfArea = Boolean(
    level.bonusRequiresProfessional ||
      level.bonusCategory === '07_profissional' ||
      singleBonusItem?.library === 'professional'
  );

  const singleBonusInstrument = singleBonusItem?.instrument;
  const singleBonusBattery = singleBonusItem?.battery;

  const companyTarget = React.useMemo(() => {
    if (singleBonusBattery) {
      return {
        testIds: singleBonusBattery.instrumentIds.map(toCometBonusTestId),
        label: singleBonusBattery.title,
      };
    }
    if (singleBonusInstrument) {
      return {
        testIds: [
          singleBonusInstrument.cometNativeTestId || toCometBonusTestId(singleBonusInstrument.id),
        ],
        label: singleBonusInstrument.title,
      };
    }
    return {
      testIds: [level.id],
      label: level.testName,
    };
  }, [level.id, level.testName, singleBonusBattery, singleBonusInstrument]);

  const getCompanyShareInfo = (testIds: string[]) => {
    if (!companyShareContext) return null;
    const balances = testIds.map((tid) =>
      getCompanyTestBalance(companyShareContext.companyId, tid)
    );
    const isUnlimited = balances.every((b) => b.isUnlimited);
    const hasCredit = balances.every((b) => b.isUnlimited || b.remaining > 0);
    const remaining = Math.min(...balances.map((b) => b.remaining));
    const allocated = balances[0]?.allocated || 0;
    const used = balances[0]?.used || 0;
    const link = getInviteLinks().find(
      (l) =>
        l.type === 'company' &&
        l.companyId === companyShareContext.companyId &&
        l.active &&
        (l.audience || 'colaborador') === shareAudience &&
        Boolean(l.requirePhoto) === shareRequirePhoto &&
        (l.jobTitle || '') === (shareAudience === 'candidato' ? shareJobTitle.trim() : '') &&
        (l.department || '') === shareDepartment.trim() &&
        l.testIds.length === testIds.length &&
        testIds.every((id) => l.testIds.includes(id))
    );
    const url = link
      ? buildInviteUrl(link)
      : buildCompanyCleanInviteUrl({
          companyId: companyShareContext.companyId,
          companyName: companyShareContext.companyName,
          testIds,
        });
    return { isUnlimited, hasCredit, remaining, allocated, used, url, existingLink: link };
  };

  const companyReadOnlyBlocked = Boolean(
    companyShareContext &&
      !getUserPaymentAccessStatus({
        id: `company_mgr_${companyShareContext.companyId}`,
        name: companyShareContext.companyName,
        email: '',
        role: 'empresa',
        companyId: companyShareContext.companyId,
        companyName: companyShareContext.companyName,
      }).hasWebTestAccess
  );

  const handleCopyCompanyInvite = async (testIds: string[], label: string, keyId: string) => {
    if (!companyShareContext) return;
    if (companyReadOnlyBlocked) {
      onClose();
      companyShareContext.onGoToPlans();
      return;
    }
    const link = createCompanyTestInviteLink({
      companyId: companyShareContext.companyId,
      companyName: companyShareContext.companyName,
      testIds,
      label: `${companyShareContext.companyName} — ${label}${
        shareDepartment.trim() ? ` · ${shareDepartment.trim()}` : ''
      }${
        shareAudience === 'candidato'
          ? ` (Candidato${shareJobTitle.trim() ? `: ${shareJobTitle.trim()}` : ''})`
          : ''
      }`,
      audience: shareAudience,
      jobTitle: shareAudience === 'candidato' ? shareJobTitle.trim() || undefined : undefined,
      department: shareDepartment.trim() || undefined,
      requirePhoto: shareRequirePhoto,
    });
    const url = buildInviteUrl(link);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // ignore
    }
    setCopiedShareKey(keyId);
    setShareSyncTick((t) => t + 1);
    setTimeout(() => setCopiedShareKey(null), 2400);
  };

  const handleSimulateCompanyInvite = (testIds: string[], label: string) => {
    if (!companyShareContext) return;
    if (companyReadOnlyBlocked) {
      onClose();
      companyShareContext.onGoToPlans();
      return;
    }
    const link = createCompanyTestInviteLink({
      companyId: companyShareContext.companyId,
      companyName: companyShareContext.companyName,
      testIds,
      label: `${companyShareContext.companyName} — ${label}${
        shareDepartment.trim() ? ` · ${shareDepartment.trim()}` : ''
      }${
        shareAudience === 'candidato'
          ? ` (Candidato${shareJobTitle.trim() ? `: ${shareJobTitle.trim()}` : ''})`
          : ''
      }`,
      audience: shareAudience,
      jobTitle: shareAudience === 'candidato' ? shareJobTitle.trim() || undefined : undefined,
      department: shareDepartment.trim() || undefined,
      requirePhoto: shareRequirePhoto,
    });
    const url = buildInviteUrl(link);
    onClose();
    companyShareContext.onTestInviteUrl?.(url);
  };

  const heroCompanyShare = companyShareContext && !hasBonusSection
    ? getCompanyShareInfo(companyTarget.testIds)
    : null;
  const singleBonusBatteryRecords = React.useMemo(() => {
    if (!singleBonusItem || singleBonusItem.kind !== 'battery') return [];
    return singleBonusItem.instrumentIds
      .map((instId) => ({
        instrumentId: instId,
        entry: getBonusInstrumentById(instId),
        rec: testsByType[toCometBonusTestId(instId)],
      }))
      .filter((x) => Boolean(x.rec));
  }, [singleBonusItem, testsByType]);

  const sameAreaBuilderEntries = React.useMemo(() => {
    if (!singleBonusItem) return [];
    const targetCat = singleBonusInstrument?.category || singleBonusBattery?.category || level.bonusCategory;
    if (!targetCat) return [];
    return INSTRUMENT_CATALOG.filter(
      (e) =>
        e.category === targetCat &&
        Boolean(e.activeConfig) &&
        !e.cometNativeTestId &&
        e.visibleInBonus !== false
    );
  }, [singleBonusItem, singleBonusInstrument, singleBonusBattery, level.bonusCategory]);

  const levelUnifiedItems = React.useMemo<UnifiedBonusDisplayItem[]>(() => {
    if (!level.bonusItemKeys || level.bonusItemKeys.length === 0) return [];
    const allUnified = getUnifiedBonusDisplayItems();
    const q = profSearch.trim().toLowerCase();
    return level.bonusItemKeys
      .map((key) => allUnified.find((u) => u.key === key))
      .filter((u): u is UnifiedBonusDisplayItem => Boolean(u))
      .filter((u) => {
        if (!q) return true;
        return (
          u.title.toLowerCase().includes(q) ||
          u.codeBadge.toLowerCase().includes(q) ||
          u.subtitle.toLowerCase().includes(q) ||
          u.description.toLowerCase().includes(q)
        );
      });
  }, [level.bonusItemKeys, profSearch]);

  const levelBatteries = React.useMemo(() => {
    if (level.bonusItemKeys && level.bonusItemKeys.length > 0) return [];
    if (!level.bonusCategory) return [];
    return getBatteriesForCategory(level.bonusCategory);
  }, [level.bonusCategory, level.bonusItemKeys]);

  const levelCrossInsights = React.useMemo(() => {
    if (!hasBonusSection) return [];
    const levelInstIds = new Set<string>();
    if (level.bonusItemKeys && level.bonusItemKeys.length > 0) {
      getUnifiedBonusDisplayItems()
        .filter((u) => level.bonusItemKeys!.includes(u.key))
        .forEach((u) => u.instrumentIds.forEach((id) => levelInstIds.add(id)));
    } else if (level.bonusCategory) {
      INSTRUMENT_CATALOG.filter((e) => e.category === level.bonusCategory).forEach((e) =>
        levelInstIds.add(e.id)
      );
    }
    return analyzeCrossMethodResults(testsByType).filter((ins) =>
      ins.instrumentIds.some((id) => levelInstIds.has(id))
    );
  }, [hasBonusSection, level.bonusCategory, level.bonusItemKeys, testsByType]);

  const customSelectedEntries = React.useMemo(
    () =>
      customSelectedIds
        .map((id) => getBonusInstrumentById(id))
        .filter((e): e is InstrumentCatalogEntry => Boolean(e && e.activeConfig)),
    [customSelectedIds]
  );

  const customBatterySpec = React.useMemo(() => {
    const cat = level.bonusCategory || '01_identidade';
    return buildCustomBatterySpec(customSelectedEntries, cat);
  }, [customSelectedEntries, level.bonusCategory]);

  const toggleCustomSelect = (entryId: string) => {
    setCustomSelectedIds((prev) =>
      prev.includes(entryId) ? prev.filter((id) => id !== entryId) : prev.length >= 4 ? prev : [...prev, entryId]
    );
  };

  const handleStartBattery = (battery: BonusBlockBatterySpec) => {
    if (!bonusUnlocked) {
      if (onUnlockTest) {
        onClose();
        onUnlockTest('bonus_brief_cope');
      }
      return;
    }
    if (battery.requiresProfessional && !profAccess.unlocked) {
      setPendingBatteryAfterGate(battery);
      setIsGateOpen(true);
      return;
    }
    onClose();
    onStartBonusBattery?.(battery);
  };

  const bonusEntries = React.useMemo(() => {
    if (level.bonusItemKeys && level.bonusItemKeys.length > 0) return [];
    if (!level.bonusCategory) return [];
    const list = INSTRUMENT_CATALOG.filter(
      (e) => e.category === level.bonusCategory && e.visibleInBonus !== false
    );
    const q = profSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.code.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.shortDescription.toLowerCase().includes(q)
    );
  }, [level.bonusCategory, level.bonusItemKeys, profSearch]);

  const handleBonusOptionStart = (entry: InstrumentCatalogEntry) => {
    if (!bonusUnlocked) {
      if (onUnlockTest) {
        onClose();
        onUnlockTest('bonus_brief_cope');
      }
      return;
    }
    if (entry.cometNativeTestId) {
      onClose();
      onStartNativeTest?.(entry.cometNativeTestId);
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
    onClose();
    onStartBonusInstrument?.(entry);
  };

  const handleBonusOptionReport = (entry: InstrumentCatalogEntry) => {
    const key = entry.cometNativeTestId || toCometBonusTestId(entry.id);
    const rec = testsByType[key];
    if (!rec) return;
    onClose();
    if (entry.cometNativeTestId) {
      onViewReport(rec);
    } else {
      onViewBonusReport?.(rec);
    }
  };

  const renderUnifiedBonusItemCard = (item: UnifiedBonusDisplayItem) => {
    if (item.kind === 'instrument' && item.instrument) {
      return renderBonusOptionCard(item.instrument);
    }

    const bat = item.battery;
    if (!bat) return null;

    const records = item.instrumentIds
      .map((instId) => testsByType[toCometBonusTestId(instId)])
      .filter((r): r is CompletedTestRecord => Boolean(r));
    const isPartial = records.length > 0 && records.length < item.instrumentIds.length;
    const isDone = records.length === item.instrumentIds.length && item.instrumentIds.length > 0;
    const primaryEntry = getBonusInstrumentById(item.instrumentIds[0]);
    const isProfLocked = bat.requiresProfessional && !profAccess.unlocked;

    return (
      <div
        key={item.key}
        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
          isDone
            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-black tracking-wide bg-indigo-600 text-white">
              {item.codeBadge}
            </span>
            <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400">
              {item.questionCount} itens · ~{item.estimatedMinutes} min
            </span>
          </div>

          <div>
            <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
              {item.title}
            </h5>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              {item.subtitle}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mt-1 line-clamp-3">
              {item.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-bold ${
                isDone || isPartial
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
              }`}
            >
              {(isDone || isPartial) && <CheckCircle2 className="w-3 h-3" />}
              {isDone
                ? 'Bateria concluída'
                : isPartial
                ? `Parcial (${records.length}/${item.instrumentIds.length} blocos)`
                : 'Bateria integrada em blocos'}
            </span>
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          {primaryEntry ? (
            <button
              type="button"
              onClick={() => setDossierEntry(primaryEntry)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Dossiê</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1.5">
            {records.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const preferred = records[records.length - 1] || records[0];
                  if (preferred) {
                    onClose();
                    onViewBonusReport?.(preferred);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Relatório</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleStartBattery(bat)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-colors"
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
                  ? 'Refazer Bateria'
                  : 'Iniciar Bateria'}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderBonusOptionCard = (entry: InstrumentCatalogEntry) => {
    const isNative = Boolean(entry.cometNativeTestId);
    const isRunnableBonus = Boolean(entry.activeConfig && !entry.cometNativeTestId);
    const isProfLocked = entry.library === 'professional' && !profAccess.unlocked;
    const key = entry.cometNativeTestId || toCometBonusTestId(entry.id);
    const completedRec = testsByType[key];
    const isDone = Boolean(completedRec);

    return (
      <div
        key={entry.id}
        className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
          isDone
            ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
            : isNative
            ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60'
            : isRunnableBonus
            ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            : 'bg-slate-50/70 dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800/80'
        }`}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-black tracking-wide ${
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
            <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
              {entry.title}
            </h5>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mt-1 line-clamp-2">
              {entry.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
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
              {isDone ? 'Concluído' : entry.statusLabel}
            </span>
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {isRunnableBonus && onStartBonusBattery && (
              <button
                type="button"
                onClick={() => toggleCustomSelect(entry.id)}
                className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                  customSelectedIds.includes(entry.id)
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                }`}
                title="Selecionar para montar uma bateria sequencial em blocos"
              >
                {customSelectedIds.includes(entry.id) ? (
                  <CheckSquare className="w-3.5 h-3.5" />
                ) : (
                  <Square className="w-3.5 h-3.5" />
                )}
                <span>Bloco</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setDossierEntry(entry)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Dossiê</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {isDone && (
              <button
                type="button"
                onClick={() => handleBonusOptionReport(entry)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Relatório</span>
              </button>
            )}

            {isNative ? (
              <button
                type="button"
                onClick={() => handleBonusOptionStart(entry)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isDone ? 'Refazer no COMET' : 'Abrir no COMET'}</span>
              </button>
            ) : isRunnableBonus ? (
              <button
                type="button"
                onClick={() => handleBonusOptionStart(entry)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-extrabold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer transition-colors"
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
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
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
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 dark:bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-900 dark:text-slate-100">
        
        {/* Topo do Modal com Destaque na Cor da Dimensão */}
        <div
          style={{ backgroundColor: level.accentColor }}
          className="h-1.5 w-full shrink-0"
        />

        {/* Barra Superior / Ações */}
        <div className="px-5 sm:px-7 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span
              style={{
                borderColor: `${level.accentColor}60`,
                color: level.accentColor,
              }}
              className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border bg-white dark:bg-slate-900"
            >
              Nível {String(level.levelNumber).padStart(2, '0')} · {level.dimensionName}
            </span>
            <span className="text-slate-300 dark:text-slate-600">·</span>
            {companyShareContext ? (
              heroCompanyShare ? (
                heroCompanyShare.hasCredit ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                    <Link2 className="w-3 h-3" />
                    <span>
                      {heroCompanyShare.isUnlimited
                        ? 'Plano Ilimitado · Link Ativo'
                        : `${heroCompanyShare.remaining} crédito(s) disponíveis`}
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800/60 px-2 py-0.5 rounded-full">
                    <Lock className="w-3 h-3" />
                    <span>Sem Saldo de Créditos</span>
                  </span>
                )
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                  <Link2 className="w-3 h-3" />
                  <span>Links Corporativos</span>
                </span>
              )
            ) : level.isCompleted ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800/60 px-2 py-0.5 rounded-full">
                <Check className="w-3 h-3 stroke-[3]" />
                <span>Nível Conquistado</span>
              </span>
            ) : isLocked ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-2 py-0.5 rounded-full">
                <Lock className="w-3 h-3" />
                <span>Requer Pacote / Compra</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800/60 px-2 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3" />
                <span>Nível Disponível</span>
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Fechar Detalhes"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo Rolável do Modal */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 flex-1">
          
          {/* Hero Card do Nível */}
          <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-gradient-to-br dark:from-slate-850 dark:via-slate-900 dark:to-slate-950 flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 relative overflow-hidden shadow-xs dark:shadow-md">
            
            {/* Emblema Heráldico do Nível */}
            <div className="shrink-0 flex flex-col items-center">
              <ChallengeEmblem
                testId={level.id}
                state={
                  level.isCompleted
                    ? 'completed'
                    : level.isInProgress
                    ? 'in_progress'
                    : isLocked
                    ? 'locked'
                    : 'available'
                }
                accentColor={level.accentColor}
                size="lg"
                levelNumber={level.levelNumber}
                resultBadge={level.resultBadge}
              />
            </div>

            {/* Informações Centrais do Teste */}
            <div className="flex-1 text-center sm:text-left space-y-2">
              <h3
                style={{ fontFamily: FONT }}
                className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight"
              >
                {level.testName}
              </h3>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                {level.description}
              </p>

              {/* Metadados de Realização e Tempo */}
              {record ? (
                <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Realizado em:</span>
                    <strong className="text-slate-750 dark:text-slate-200">
                      {new Date(record.completedAt).toLocaleDateString('pt-BR')} às{' '}
                      {new Date(record.completedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </strong>
                  </div>

                  <span className="text-slate-300 dark:text-slate-600">·</span>

                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                    <span>Duração média:</span>
                    <strong className="text-slate-750 dark:text-slate-200">~{level.estimatedMinutes} min</strong>
                  </div>
                </div>
              ) : (
                <div className="pt-2 flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                  <span>Duração estimada:</span>
                  <strong className="text-slate-750 dark:text-slate-200">~{level.estimatedMinutes} min</strong>
                </div>
              )}

              {/* Resumo Rápido dos Fatores para Big Five */}
              {record && record.bigfiveResult && (
                <div className="pt-3 flex flex-wrap gap-2 justify-center sm:justify-start">
                  {record.bigfiveResult.results.map((res) => (
                    <div
                      key={res.domain}
                      className="px-2.5 py-1 rounded-xl bg-purple-500/10 border border-purple-500/25 text-purple-700 dark:text-purple-300 text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
                    >
                      <span className="font-bold">{res.domain}:</span>
                      <span>{res.percentage}%</span>
                      <span className="text-[10px] opacity-75 font-normal">
                        ({res.scoreText === 'high' ? 'Alto' : res.scoreText === 'low' ? 'Baixo' : 'Médio'})
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Botões de Ação / Link Corporativo */}
              <div className="pt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                {companyShareContext ? (
                  hasBonusSection ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Escolha abaixo o instrumento ou bateria para gerar e copiar o link do colaborador</span>
                    </span>
                  ) : heroCompanyShare?.hasCredit && !companyReadOnlyBlocked ? (
                    <div className="w-full p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-3 text-left">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                          <Link2 className="w-3.5 h-3.5" />
                          <span>
                            {shareAudience === 'candidato'
                              ? 'Link Exclusivo para Candidato'
                              : 'Link Exclusivo do Colaborador'}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums font-bold text-emerald-800 dark:text-emerald-200 bg-white/80 dark:bg-slate-900/80 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60">
                          {heroCompanyShare.isUnlimited
                            ? 'Crédito Ilimitado (∞)'
                            : `${heroCompanyShare.remaining}/${heroCompanyShare.allocated} disponíveis`}{' '}
                          · {heroCompanyShare.used} realizado(s)
                        </span>
                      </div>

                      {/* Pergunta obrigatória: Colaborador ou Candidato + Foto obrigatória */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <div className="space-y-1">
                          <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                            Este link é para:
                          </div>
                          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/70">
                            <button
                              type="button"
                              onClick={() => setShareAudience('colaborador')}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                                shareAudience === 'colaborador'
                                  ? 'bg-emerald-600 text-white'
                                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              Colaborador
                            </button>
                            <button
                              type="button"
                              onClick={() => setShareAudience('candidato')}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                                shareAudience === 'candidato'
                                  ? 'bg-sky-600 text-white'
                                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              Candidato
                            </button>
                          </div>
                        </div>

                        {shareAudience === 'candidato' ? (
                          <div className="space-y-1">
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">
                              Vaga / Processo Seletivo (opcional)
                            </label>
                            <input
                              type="text"
                              value={shareJobTitle}
                              onChange={(e) => setShareJobTitle(e.target.value)}
                              placeholder="Ex: Analista Comercial"
                              className="w-full px-3 py-1.5 rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                            />
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">
                              Área / Turma do link (opcional)
                            </label>
                            <input
                              list="comet-link-areas-list"
                              type="text"
                              value={shareDepartment}
                              onChange={(e) => setShareDepartment(e.target.value)}
                              placeholder="Ex: Turma 3º A, Comercial..."
                              className="w-full px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                            />
                            {companyShareContext?.departmentList && companyShareContext.departmentList.length > 0 && (
                              <datalist id="comet-link-areas-list">
                                {companyShareContext.departmentList.map((dept) => (
                                  <option key={dept} value={dept} />
                                ))}
                              </datalist>
                            )}
                          </div>
                        )}
                      </div>

                      <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-emerald-200/80 dark:border-emerald-800/60 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={shareRequirePhoto}
                          onChange={(e) => setShareRequirePhoto(e.target.checked)}
                          className="mt-0.5 accent-[#F26522]"
                        />
                        <div className="text-[11px] leading-snug">
                          <div className="font-bold text-slate-800 dark:text-slate-100">
                            Solicitar e exigir foto no cadastro antes do teste
                          </div>
                          <div className="text-slate-500 dark:text-slate-400">
                            {shareRequirePhoto
                              ? 'Obrigatório: o participante precisará anexar e ajustar uma foto para iniciar.'
                              : 'Desmarcado: o campo de foto nem aparece no cadastro antes do teste.'}
                          </div>
                        </div>
                      </label>

                      <div className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/60 font-mono text-xs text-slate-700 dark:text-slate-200 break-all select-all">
                        {heroCompanyShare.url}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyCompanyInvite(
                              companyTarget.testIds,
                              companyTarget.label,
                              `hero:${level.id}`
                            )
                          }
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                        >
                          {copiedShareKey === `hero:${level.id}` ? (
                            <>
                              <CheckCheck className="w-4 h-4" />
                              <span>Link Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copiar Link para Colaborador</span>
                            </>
                          )}
                        </button>

                        <a
                          href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                            `Olá! A ${companyShareContext.companyName} convidou você para realizar a avaliação "${level.shortName}". Acesse o link e faça seu cadastro individual: ${heroCompanyShare.url}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>

                        {companyShareContext.onTestInviteUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              handleSimulateCompanyInvite(
                                companyTarget.testIds,
                                companyTarget.label
                              )
                            }
                            className="px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Testar Link (Visão Colaborador)</span>
                          </button>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        Ao abrir este link, o colaborador preenche seu cadastro individual vinculado à{' '}
                        <strong>{companyShareContext.companyName}</strong> antes de iniciar o teste.
                      </p>
                    </div>
                  ) : (
                    <div className="w-full p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-3 text-left">
                      <div className="flex items-start gap-2.5">
                        <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="text-xs font-black text-amber-900 dark:text-amber-200">
                            {companyReadOnlyBlocked
                              ? 'Acesso web corporativo suspenso · Regularização pendente'
                              : 'Sem saldo de créditos disponível para enviar este teste'}
                          </div>
                          <p className="text-[11px] text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
                            {companyReadOnlyBlocked
                              ? 'Os resultados já concluídos seguem preservados. Regularize um plano para reativar novos links aos colaboradores.'
                              : 'Confira a metodologia abaixo. Para liberar o link aos colaboradores, ative um plano ou adicione créditos.'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          companyShareContext.onGoToPlans();
                        }}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs inline-flex items-center gap-2 cursor-pointer shadow-sm transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Ir para Planos Empresa</span>
                      </button>
                    </div>
                  )
                ) : singleBonusItem ? (
                  isLocked && onUnlockTest ? (
                    <button
                      onClick={() => {
                        onClose();
                        onUnlockTest('bonus_brief_cope');
                      }}
                      className="px-6 py-3 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-lg active:scale-95 whitespace-nowrap"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Adquirir Pacote / Liberar Área Bônus</span>
                    </button>
                  ) : singleBonusBattery ? (
                    <>
                      {singleBonusBatteryRecords.length > 0 && (
                        <button
                          onClick={() => {
                            const lastRec =
                              singleBonusBatteryRecords[singleBonusBatteryRecords.length - 1]?.rec || record;
                            if (lastRec) {
                              onClose();
                              onViewBonusReport?.(lastRec);
                            }
                          }}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 shadow-md active:scale-95 whitespace-nowrap"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Ver Relatório Desta Bateria</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleStartBattery(singleBonusBattery)}
                        style={
                          singleBonusBatteryRecords.length === 0
                            ? { backgroundColor: level.accentColor }
                            : undefined
                        }
                        className={`px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 active:scale-95 whitespace-nowrap ${
                          singleBonusBatteryRecords.length > 0
                            ? 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs'
                            : 'text-white shadow-lg hover:opacity-95'
                        }`}
                      >
                        {singleBonusBattery.requiresProfessional && !profAccess.unlocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : singleBonusBatteryRecords.length > 0 ? (
                          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        )}
                        <span>
                          {singleBonusBattery.requiresProfessional && !profAccess.unlocked
                            ? 'Validar CRP/CRM e Iniciar'
                            : singleBonusBatteryRecords.length > 0
                            ? 'Refazer Bateria'
                            : 'Iniciar Bateria em Blocos'}
                        </span>
                      </button>
                    </>
                  ) : singleBonusInstrument ? (
                    <>
                      {record && (
                        <button
                          onClick={() => {
                            onClose();
                            onViewBonusReport?.(record);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 shadow-md active:scale-95 whitespace-nowrap"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Ver Relatório Desta Fase (Individual)</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleBonusOptionStart(singleBonusInstrument)}
                        style={!record ? { backgroundColor: level.accentColor } : undefined}
                        className={`px-5 py-2.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 active:scale-95 whitespace-nowrap ${
                          record
                            ? 'bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs'
                            : 'text-white shadow-lg hover:opacity-95'
                        }`}
                      >
                        {singleBonusInstrument.library === 'professional' && !profAccess.unlocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : record ? (
                          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        <span>
                          {singleBonusInstrument.library === 'professional' && !profAccess.unlocked
                            ? 'Validar CRP/CRM e Iniciar'
                            : record
                            ? 'Refazer Teste'
                            : 'Iniciar Teste Agora'}
                        </span>
                      </button>
                    </>
                  ) : null
                ) : hasBonusSection ? (
                  isLocked && onUnlockTest ? (
                    <button
                      onClick={() => {
                        onClose();
                        onUnlockTest('bonus_brief_cope');
                      }}
                      className="px-6 py-3 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-lg active:scale-95"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Adquirir Pacote / Liberar Área Bônus</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Escolha abaixo o teste ou bateria desta área para iniciar ou ver o relatório</span>
                    </span>
                  )
                ) : record ? (
                  <>
                    <button
                      onClick={() => {
                        onClose();
                        onViewReport(record);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-extrabold text-xs transition-all cursor-pointer flex items-center gap-2 shadow-md active:scale-95"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Ver Relatório Desta Fase (Individual)</span>
                    </button>

                    <button
                      onClick={() => {
                        onClose();
                        onRetakeTest(level);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      title="Refazer a avaliação (seu histórico anterior é preservado)"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>Refazer Teste</span>
                    </button>
                  </>
                ) : isLocked && onUnlockTest ? (
                  <button
                    onClick={() => {
                      onClose();
                      onUnlockTest(level.id);
                    }}
                    className="px-6 py-3 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-lg active:scale-95"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Adquirir Pacote / Liberar Teste</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onClose();
                      onRetakeTest(level);
                    }}
                    style={{ backgroundColor: level.accentColor }}
                    className="px-6 py-3 rounded-xl text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-lg hover:opacity-95 active:scale-95"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Iniciar Teste Agora</span>
                  </button>
                )}
              </div>

              {/* Atalhos discretos para relatórios individuais de blocos concluídos em baterias */}
              {singleBonusBattery && singleBonusBatteryRecords.length > 1 && (
                <div className="pt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Relatórios por bloco:
                  </span>
                  {singleBonusBatteryRecords.map((item) => (
                    <button
                      key={item.instrumentId}
                      type="button"
                      onClick={() => {
                        if (item.rec) {
                          onClose();
                          onViewBonusReport?.(item.rec);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      {item.entry?.code || item.instrumentId}
                    </button>
                  ))}
                </div>
              )}

            </div>
          </div>

          {/* ── OPÇÕES DE TESTES (FASES) DENTRO DO NÍVEL BÔNUS ── */}
          {hasBonusSection && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    Testes &amp; Protocolos Desta Área
                  </div>
                  <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    {(() => {
                      const hasNativeRodas = Boolean(level.bonusItemKeys?.includes('roda_vida_competencias'));
                      const moduleCount = level.bonusItemKeys
                        ? levelUnifiedItems.length + (hasNativeRodas ? 1 : 0)
                        : bonusEntries.length;
                      return `${level.testName} (${moduleCount} ${moduleCount === 1 ? 'módulo' : 'módulos'})`;
                    })()}
                  </h4>
                </div>

                {isProfArea && (
                  <div className="flex flex-wrap items-center gap-2">
                    {profAccess.unlocked ? (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-800 dark:text-teal-200">
                        <Unlock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                        <span>
                          <strong className="font-mono">{profAccess.registryType} {profAccess.registryNumber}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            clearProfessionalAccessState(userId);
                            setIsGateOpen(true);
                          }}
                          className="underline text-[11px] font-bold hover:text-rose-600 cursor-pointer"
                        >
                          Alterar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsGateOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer transition-colors"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Validar CRP/CRM</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {levelCrossInsights.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 to-emerald-50/70 dark:from-indigo-950/40 dark:to-emerald-950/30 border border-indigo-200 dark:border-indigo-800/70 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      <GitCompareArrows className="w-3.5 h-3.5" />
                      <span>Análise Cruzada Disponível ({levelCrossInsights[0].convergenceLabel})</span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-200 line-clamp-2">
                      {levelCrossInsights[0].summary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = levelCrossInsights[0].instrumentIds[0];
                      const rec = targetId ? testsByType[toCometBonusTestId(targetId)] : undefined;
                      if (rec) {
                        onClose();
                        onViewBonusReport?.(rec);
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer transition-colors shrink-0"
                  >
                    Ver Relatório Cruzado
                  </button>
                </div>
              )}

              {levelBatteries.length > 0 && onStartBonusBattery && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Baterias Integradas em Blocos (Mesma Área, Métodos Complementares)</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {levelBatteries.map((bat) => (
                      <div
                        key={bat.id}
                        className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 border border-amber-200/80 dark:border-amber-800/60 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
                            <span>{bat.subtitle}</span>
                            <span>~{bat.estimatedMinutes} min</span>
                          </div>
                          <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                            {bat.title}
                          </h5>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                            {bat.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleStartBattery(bat)}
                          className="w-full py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          {!bonusUnlocked || (bat.requiresProfessional && !profAccess.unlocked) ? (
                            <Lock className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5 fill-current" />
                          )}
                          <span>
                            {!bonusUnlocked
                              ? 'Liberar Bônus'
                              : bat.requiresProfessional && !profAccess.unlocked
                              ? 'Validar CRP/CRM para Bateria'
                              : `Iniciar Bateria (${bat.totalItems} itens em blocos)`}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {customBatterySpec && onStartBonusBattery && (
                <div className="p-3.5 rounded-2xl bg-indigo-600 text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-black uppercase tracking-wider text-indigo-100">
                      Bateria Personalizada Selecionada
                    </div>
                    <div className="text-xs sm:text-sm font-black">
                      {customBatterySpec.title} · {customBatterySpec.totalItems} itens em {customSelectedEntries.length} blocos
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCustomSelectedIds([])}
                      className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                    >
                      Limpar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartBattery(customBatterySpec)}
                      className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Responder em Blocos</span>
                    </button>
                  </div>
                </div>
              )}

              {isProfArea && (
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={profSearch}
                    onChange={(e) => setProfSearch(e.target.value)}
                    placeholder="Buscar protocolo nesta área (ex.: PHQ-9, GAD-7, CBI, WHOQOL)..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              )}

              {level.bonusCategory === '04_cognicao' && (
                <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                  <span>
                    <strong>Sem duplicação:</strong> HBDI e Dominâncias Cognitivas já integram os 25 testes principais do COMET.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartNativeTest?.('mapamental');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Mapa do Perfil Mental
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartNativeTest?.('mindset_top');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Mindset de Crescimento
                    </button>
                  </div>
                </div>
              )}

              {level.id === 'bonus_area_autoestima_vinculos' && (
                <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                  <span>
                    <strong>Complementaridade COMET:</strong> Apego Adulto e Inteligência Emocional já estão ativos no núcleo principal.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartNativeTest?.('apego');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Origem e Apego Adulto
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartNativeTest?.('ie');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      IE — Inteligência Emocional
                    </button>
                  </div>
                </div>
              )}

              {level.bonusItemKeys && level.bonusItemKeys.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {levelUnifiedItems.map(renderUnifiedBonusItemCard)}
                  {level.bonusItemKeys.includes('roda_vida_competencias') && (() => {
                    const rodasRec = testsByType['roda_vida_competencias'];
                    const rodasResult = rodasRec?.rodaVidaCompetenciasResult;
                    return (
                      <div
                        key="roda_vida_competencias"
                        className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xs flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Autoavaliação Dupla · 96 itens
                            </span>
                            {rodasRec && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Concluído</span>
                              </span>
                            )}
                          </div>
                          <h5 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                            Roda da Vida &amp; Roda das Competências
                          </h5>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            12 áreas da vida (60 itens, escala 1–10) e 12 competências comportamentais (36 itens, escala 1–5) realizados sempre juntos.
                          </p>
                          {rodasResult && (
                            <p className="text-[11px] font-mono tabular-nums font-bold text-rose-700 dark:text-rose-300">
                              Média Vida {rodasResult.wheelAverage.toFixed(1)} · Comp. {rodasResult.competenceAverage.toFixed(1)}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                          {rodasRec && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onViewReport(rodasRec);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#F26522] to-amber-500 hover:from-[#e55919] hover:to-amber-600 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Ver Relatório</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onStartNativeTest?.('roda_vida_competencias');
                            }}
                            className={`px-3 py-1.5 rounded-lg font-bold text-[11px] flex items-center gap-1.5 cursor-pointer ${
                              rodasRec
                                ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                                : 'bg-rose-600 hover:bg-rose-700 text-white'
                            }`}
                          >
                            {rodasRec ? (
                              <>
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Refazer Teste</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Iniciar Teste</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : level.bonusCategory === '07_profissional' ? (
                <div className="space-y-5">
                  {PROF_SUBGROUP_ORDER.map((subLabel) => {
                    const subEntries = bonusEntries.filter((e) => e.subGroupLabel === subLabel);
                    if (subEntries.length === 0) return null;
                    return (
                      <div key={subLabel} className="space-y-2.5">
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1">
                          <h5 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            {subLabel}
                          </h5>
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {subEntries.length} instrumentos
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {subEntries.map(renderBonusOptionCard)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {bonusEntries.map(renderBonusOptionCard)}
                </div>
              )}
            </div>
          )}

          {/* Grid de Detalhamento: O Que Investiga & O Que Revela */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* O Que a Avaliação Investiga & Objetivo */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-500" />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  O Que o Teste Investiga
                </h4>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {level.investigates}
              </p>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Objetivo Principal:
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  {level.objective}
                </p>
              </div>
            </div>

            {/* O Que a Avaliação Revela */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: level.accentColor }} />
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  O Que a Avaliação Revela
                </h4>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {level.reveals}
              </p>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 space-y-1 shadow-2xs">
                <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Relatório Psicométrico Individual</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-tight">
                  Este nível gera um relatório individual completo com gráficos, análise técnica e recomendações práticas.
                </p>
              </div>
            </div>

          </div>

          {/* Estrutura da Avaliação */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#F26522]" />
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Estrutura & Metodologia da Avaliação
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {level.structure.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/90 space-y-1 shadow-2xs"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* ── RECURSOS TÉCNICOS DISCRETOS (Dossiê Científico & Montar Bateria em Blocos) ── */}
          {singleBonusItem && (
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 px-4 py-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  Recursos técnicos opcionais deste protocolo
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {singleBonusInstrument && (
                    <button
                      type="button"
                      onClick={() => setDossierEntry(singleBonusInstrument)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>Dossiê Técnico Científico</span>
                    </button>
                  )}

                  {singleBonusBattery && singleBonusBattery.instrumentIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {singleBonusBattery.instrumentIds.map((instId) => {
                        const entry = getBonusInstrumentById(instId);
                        if (!entry) return null;
                        return (
                          <button
                            key={instId}
                            type="button"
                            onClick={() => setDossierEntry(entry)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 cursor-pointer transition-colors"
                          >
                            <BookOpen className="w-3 h-3 text-slate-400" />
                            <span>Dossiê {entry.code}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {isProfArea && !companyShareContext && (
                    <button
                      type="button"
                      onClick={() => setIsGateOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-400 cursor-pointer transition-colors"
                    >
                      {profAccess.unlocked ? (
                        <>
                          <Unlock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                          <span>
                            {profAccess.registryType} {profAccess.registryNumber} · Alterar
                          </span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 text-amber-500" />
                          <span>Validar CRP/CRM</span>
                        </>
                      )}
                    </button>
                  )}

                  {sameAreaBuilderEntries.length >= 2 && onStartBonusBattery && !companyShareContext && (
                    <button
                      type="button"
                      onClick={() => setShowTechnicalDrawer((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{showTechnicalDrawer ? 'Ocultar Montador' : 'Montar Bateria em Blocos'}</span>
                    </button>
                  )}
                </div>
              </div>

              {showTechnicalDrawer && sameAreaBuilderEntries.length >= 2 && !companyShareContext && (
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Selecione de 2 a 4 instrumentos desta área para responder em sequência e receber síntese cruzada ao final:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {sameAreaBuilderEntries.map((entry) => {
                      const isPicked = customSelectedIds.includes(entry.id);
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => toggleCustomSelect(entry.id)}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs cursor-pointer transition-colors ${
                            isPicked
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">{entry.title}</div>
                            <div className={`text-[10px] ${isPicked ? 'text-indigo-100' : 'text-slate-400'}`}>
                              {entry.code} · {entry.activeConfig?.questions.length ?? 0} itens
                            </div>
                          </div>
                          {isPicked ? (
                            <CheckSquare className="w-4 h-4 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 shrink-0 text-slate-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {customBatterySpec && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {customBatterySpec.title} · {customBatterySpec.totalItems} itens
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCustomSelectedIds([])}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer"
                        >
                          Limpar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartBattery(customBatterySpec)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Responder em Blocos</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Rodapé do Modal */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Award className="w-4 h-4 text-amber-500" />
            <span>
              {companyShareContext
                ? 'Ao enviar este link, o colaborador faz seu cadastro individual e o resultado fica disponível na aba Colaboradores.'
                : level.isCompleted
                ? 'Nível concluído com relatório individual pronto para consulta.'
                : 'Ao concluir este teste, seu relatório individual completo ficará disponível.'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Mapa</span>
            </button>
          </div>
        </div>

      </div>

      <BonusDossierModal
        entry={dossierEntry}
        onClose={() => setDossierEntry(null)}
        onStartInstrument={(entry) => handleBonusOptionStart(entry)}
        onOpenNativeComet={(testId) => {
          onClose();
          onStartNativeTest?.(testId);
        }}
        hasCompleted={
          dossierEntry
            ? Boolean(
                testsByType[dossierEntry.cometNativeTestId || toCometBonusTestId(dossierEntry.id)]
              )
            : false
        }
        onViewReport={(entry) => handleBonusOptionReport(entry)}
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
            onClose();
            onStartBonusBattery?.(bat);
            return;
          }
          if (pendingEntryAfterGate) {
            const target = pendingEntryAfterGate;
            setPendingEntryAfterGate(null);
            onClose();
            onStartBonusInstrument?.(target);
          }
        }}
      />
    </div>
  );
};
