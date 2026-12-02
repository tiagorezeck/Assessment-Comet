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
} from 'lucide-react';
import {
  CATEGORY_META,
  INSTRUMENT_CATALOG,
  BonusDossierModal,
  ProfessionalGateModal,
  getProfessionalAccessState,
  saveProfessionalAccessState,
  clearProfessionalAccessState,
  PROFESSIONAL_ACCESS_EVENT,
  toCometBonusTestId,
  type CategoryId,
  type InstrumentCatalogEntry,
  type ProfessionalAccessState,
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
}

interface LevelDetailModalProps {
  level: ChallengeLevelItem;
  isLocked?: boolean;
  userId?: string;
  userName?: string;
  bonusUnlocked?: boolean;
  testsByType?: Record<string, CompletedTestRecord>;
  onClose: () => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onRetakeTest: (level: ChallengeLevelItem) => void;
  onUnlockTest?: (testId: string) => void;
  onOpenIntegratedReport?: () => void;
  onStartBonusInstrument?: (entry: InstrumentCatalogEntry) => void;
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
  onClose,
  onViewReport,
  onRetakeTest,
  onUnlockTest,
  onOpenIntegratedReport,
  onStartBonusInstrument,
  onViewBonusReport,
  onStartNativeTest,
}) => {
  const { record } = level;
  const [dossierEntry, setDossierEntry] = React.useState<InstrumentCatalogEntry | null>(null);
  const [isGateOpen, setIsGateOpen] = React.useState(false);
  const [pendingEntryAfterGate, setPendingEntryAfterGate] =
    React.useState<InstrumentCatalogEntry | null>(null);
  const [profSearch, setProfSearch] = React.useState('');
  const [profAccess, setProfAccess] = React.useState<ProfessionalAccessState>(() =>
    getProfessionalAccessState(userId)
  );

  React.useEffect(() => {
    setProfAccess(getProfessionalAccessState(userId));
    const sync = () => setProfAccess(getProfessionalAccessState(userId));
    window.addEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
    return () => window.removeEventListener(PROFESSIONAL_ACCESS_EVENT, sync);
  }, [userId]);

  const bonusEntries = React.useMemo(() => {
    if (!level.bonusCategory) return [];
    const list = INSTRUMENT_CATALOG.filter((e) => e.category === level.bonusCategory);
    const q = profSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.code.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.shortDescription.toLowerCase().includes(q)
    );
  }, [level.bonusCategory, profSearch]);

  const handleBonusOptionStart = (entry: InstrumentCatalogEntry) => {
    if (!bonusUnlocked) {
      if (onUnlockTest) {
        onClose();
        onUnlockTest('eneagrama');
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
          <button
            type="button"
            onClick={() => setDossierEntry(entry)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Dossiê</span>
          </button>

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
            {level.isCompleted ? (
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
                state={level.isCompleted ? 'completed' : 'available'}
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

              {/* Botões de Ação */}
              <div className="pt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                {level.bonusCategory ? (
                  isLocked && onUnlockTest ? (
                    <button
                      onClick={() => {
                        onClose();
                        onUnlockTest('eneagrama');
                      }}
                      className="px-6 py-3 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-lg active:scale-95"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Adquirir Pacote / Liberar Área Bônus</span>
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Selecione uma das opções de teste (fases) deste nível abaixo</span>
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

            </div>
          </div>

          {/* ── OPÇÕES DE TESTES (FASES) DENTRO DO NÍVEL BÔNUS ── */}
          {level.bonusCategory && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    Fases / Instrumentos Disponíveis Neste Nível
                  </div>
                  <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                    {CATEGORY_META[level.bonusCategory]?.title} ({bonusEntries.length} instrumentos)
                  </h4>
                </div>

                {level.bonusCategory === '07_profissional' && (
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

              {level.bonusCategory === '07_profissional' && (
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={profSearch}
                    onChange={(e) => setProfSearch(e.target.value)}
                    placeholder="Buscar instrumento profissional (ex.: PHQ-9, GAD-7, DASS-21)..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              )}

              {level.bonusCategory === '04_cognicao' && (
                <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-900 dark:text-indigo-200">
                  <span>
                    <strong>Sem duplicação:</strong> HBDI e Dominâncias Cognitivas já integram os 20 testes principais do COMET.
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
                      Perfil Mental (HBDI)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartNativeTest?.('mindset_top');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Mindset (10 Dimensões)
                    </button>
                  </div>
                </div>
              )}

              {level.bonusCategory === '06_relacionamentos' && (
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
                      Apego Adulto
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onStartNativeTest?.('ie');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Inteligência Emocional
                    </button>
                  </div>
                </div>
              )}

              {level.bonusCategory === '07_profissional' ? (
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
                  <span>Impacto na Jornada Integrada</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-tight">
                  Os dados deste nível alimentam a matriz multi-metodológica do Relatório Integrado COMET.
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

        </div>

        {/* Rodapé do Modal */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Award className="w-4 h-4 text-amber-500" />
            <span>
              {level.isCompleted
                ? 'Nível completado com sucesso e integrado ao seu perfil pessoal.'
                : 'Ao concluir este teste, seus resultados serão integrados ao seu perfil pessoal.'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            {onOpenIntegratedReport && (
              <button
                onClick={() => {
                  onClose();
                  onOpenIntegratedReport();
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-white font-bold text-xs cursor-pointer flex items-center gap-1.5 transition-colors border border-slate-300 dark:border-slate-700"
              >
                <Layers className="w-3.5 h-3.5 text-[#F26522]" />
                <span>Relatório Integrado</span>
              </button>
            )}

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
        }}
        onConfirm={(next) => {
          const saved = saveProfessionalAccessState(userId, next);
          setProfAccess(saved);
          setIsGateOpen(false);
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
