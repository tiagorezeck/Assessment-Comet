import React, { useEffect, useMemo, useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { FONT, SANS } from '../../data/discData';
import { memoryStore } from '../../modules/database/memoryCloudStore';
import {
  CheckCircle2,
  Circle,
  Clock,
  Target,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Calendar,
} from 'lucide-react';

export type UnifiedPdiStatus = 'pendente' | 'em_andamento' | 'concluido';

interface UnifiedPdiCheckinState {
  status: UnifiedPdiStatus;
  targetDate?: string;
  updatedAt?: string;
}

interface UnifiedPdiAction {
  id: string;
  source: 'IE' | 'Roda da Vida' | 'Competências' | 'Liderança' | 'DISC';
  sourceBadgeClass: string;
  title: string;
  action: string;
  meta?: string;
  defaultDone?: boolean;
  record: CompletedTestRecord;
  openOptions?: { initialTab?: string };
}

interface UnifiedPdiCardProps {
  userId: string;
  tests: CompletedTestRecord[];
  onViewReport: (record: CompletedTestRecord, options?: { initialTab?: string }) => void;
}

function buildPdiStorageKey(userId: string): string {
  const safe = String(userId || 'anon')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .slice(0, 64);
  return `comet_unified_pdi_v1:${safe || 'anon'}`;
}

function loadCheckins(storageKey: string): Record<string, UnifiedPdiCheckinState> {
  try {
    const raw = memoryStore.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const UnifiedPdiCard: React.FC<UnifiedPdiCardProps> = ({
  userId,
  tests,
  onViewReport,
}) => {
  const storageKey = useMemo(() => buildPdiStorageKey(userId), [userId]);
  const [checkins, setCheckins] = useState<Record<string, UnifiedPdiCheckinState>>(() =>
    loadCheckins(storageKey)
  );
  const [expanded, setExpanded] = useState(true);
  const [sourceFilter, setSourceFilter] = useState<string>('all');

  useEffect(() => {
    setCheckins(loadCheckins(storageKey));
  }, [storageKey]);

  const actions = useMemo<UnifiedPdiAction[]>(() => {
    const list: UnifiedPdiAction[] = [];
    const sorted = [...tests].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );

    // 1. IE — Inteligência Emocional (itens reais do pdiItems)
    const ieRec = sorted.find((r) => r.testType === 'ie' && Array.isArray(r.ieResult?.pdiItems));
    if (ieRec?.ieResult?.pdiItems) {
      ieRec.ieResult.pdiItems.forEach((item: any, idx: number) => {
        if (!item?.acaoPratica && !item?.comportamento) return;
        list.push({
          id: `ie:${item.id || idx}`,
          source: 'IE',
          sourceBadgeClass:
            'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
          title: item.dimensionName || item.comportamento || 'Inteligência Emocional',
          action: item.acaoPratica || item.objetivo || item.comportamento,
          meta: [item.frequencia, item.prazo].filter(Boolean).join(' · ') || undefined,
          defaultDone: Boolean(item.concluido),
          record: ieRec,
          openOptions: { initialTab: 'pdi' },
        });
      });
    }

    // 2. Roda da Vida & Competências (prioridades reais)
    const rodaRec = sorted.find(
      (r) =>
        (r.testType === 'roda_vida_competencias' || r.testType === 'roda-vida-competencias') &&
        r.rodaVidaCompetenciasResult
    );
    if (rodaRec?.rodaVidaCompetenciasResult) {
      const res = rodaRec.rodaVidaCompetenciasResult;
      (res.wheelPdiPriorities || []).slice(0, 4).forEach((p, idx) => {
        list.push({
          id: `roda:${p.areaKey || idx}`,
          source: 'Roda da Vida',
          sourceBadgeClass:
            'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          title: p.areaLabel || p.title,
          action: p.actionPlan || p.why,
          meta: [
            typeof p.score === 'number' ? `Nota ${p.score.toFixed(1)}` : null,
            p.frequency,
          ]
            .filter(Boolean)
            .join(' · ') || undefined,
          record: rodaRec,
        });
      });

      (res.competenceActionPlan || []).slice(0, 4).forEach((c, idx) => {
        list.push({
          id: `comp:${c.competenceId ?? idx}`,
          source: 'Competências',
          sourceBadgeClass:
            'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
          title: c.name,
          action: c.action || c.objective,
          meta: [c.displayScore ? `Nota ${c.displayScore}` : null, c.frequency]
            .filter(Boolean)
            .join(' · ') || undefined,
          record: rodaRec,
        });
      });
    }

    // 3. Liderança — Perfil de Competências (até 2 macro-áreas com menor % real)
    const lidRec = sorted.find(
      (r) =>
        (r.testType === 'competencia_lideranca' ||
          r.testType === 'competencia-lideranca' ||
          r.testType === 'lideranca') &&
        Array.isArray(r.liderancaResult?.macroAreas)
    );
    if (lidRec?.liderancaResult?.macroAreas) {
      const lowestMacros = [...lidRec.liderancaResult.macroAreas]
        .filter((m) => typeof m.percentage === 'number' && m.percentage > 0 && m.percentage < 85)
        .sort((a, b) => a.percentage - b.percentage)
        .slice(0, 2);
      lowestMacros.forEach((m) => {
        list.push({
          id: `lid:${m.key}`,
          source: 'Liderança',
          sourceBadgeClass:
            'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
          title: m.shortLabel || m.label,
          action: `Evoluir a frente "${m.label}" (atualmente em ${Math.round(m.percentage)}%). Revise o relatório para escolher uma prática semanal.`,
          meta: m.levelLabel || undefined,
          record: lidRec,
        });
      });
    }

    // 4. DISC — link direto para o PDI do relatório quando concluído
    const discRec = sorted.find((r) => r.testType === 'disc' && r.primaryStyle);
    if (discRec && list.length === 0) {
      list.push({
        id: `disc:pdi:${discRec.id}`,
        source: 'DISC',
        sourceBadgeClass:
          'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        title: `Plano de Desenvolvimento DISC (${discRec.primaryStyle}${discRec.blendKey ? ` · ${discRec.blendKey}` : ''})`,
        action: 'Revise seus pontos de atenção e registre metas práticas no relatório DISC para acompanhar aqui.',
        record: discRec,
        openOptions: { initialTab: 'pdi' },
      });
    }

    return list;
  }, [tests]);

  if (actions.length === 0) return null;

  const getItemState = (item: UnifiedPdiAction): UnifiedPdiCheckinState => {
    const saved = checkins[item.id];
    if (saved) return saved;
    return { status: item.defaultDone ? 'concluido' : 'pendente' };
  };

  const persistNext = (next: Record<string, UnifiedPdiCheckinState>) => {
    setCheckins(next);
    try {
      memoryStore.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const cycleStatus = (item: UnifiedPdiAction) => {
    const current = getItemState(item).status;
    const nextStatus: UnifiedPdiStatus =
      current === 'pendente'
        ? 'em_andamento'
        : current === 'em_andamento'
        ? 'concluido'
        : 'pendente';
    persistNext({
      ...checkins,
      [item.id]: {
        ...checkins[item.id],
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      },
    });
  };

  const updateTargetDate = (item: UnifiedPdiAction, date: string) => {
    persistNext({
      ...checkins,
      [item.id]: {
        ...getItemState(item),
        targetDate: date,
        updatedAt: new Date().toISOString(),
      },
    });
  };

  const sources = Array.from(new Set(actions.map((a) => a.source)));
  const visibleActions =
    sourceFilter === 'all' ? actions : actions.filter((a) => a.source === sourceFilter);

  const completedCount = actions.filter((a) => getItemState(a).status === 'concluido').length;
  const inProgressCount = actions.filter((a) => getItemState(a).status === 'em_andamento').length;
  const progressPct = Math.round((completedCount / actions.length) * 100);

  return (
    <section
      style={{ fontFamily: SANS }}
      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden"
    >
      <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-[#F26522]/10 border border-[#F26522]/30 flex items-center justify-center text-[#F26522] shrink-0">
            <Target className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2
              style={{ fontFamily: FONT }}
              className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate"
            >
              Meu PDI Unificado
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {completedCount} de {actions.length} concluída(s) · {inProgressCount} em andamento · Check-in salvo automaticamente
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-24 sm:w-32 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-emerald-500 transition-all duration-500"
                style={{ width: `${Math.max(progressPct, completedCount > 0 ? 6 : 0)}%` }}
              />
            </div>
            <span className="text-xs font-black font-mono tabular-nums text-slate-900 dark:text-white">
              {progressPct}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            title={expanded ? 'Recolher PDI' : 'Expandir PDI'}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 space-y-3">
          {sources.length > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSourceFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                  sourceFilter === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                Todas ({actions.length})
              </button>
              {sources.map((src) => {
                const count = actions.filter((a) => a.source === src).length;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSourceFilter(src)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                      sourceFilter === src
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {src} ({count})
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {visibleActions.map((item) => {
              const state = getItemState(item);
              const isDone = state.status === 'concluido';
              const isProgress = state.status === 'em_andamento';
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border transition-all flex flex-col gap-2 ${
                    isDone
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/70'
                      : isProgress
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/70'
                      : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => cycleStatus(item)}
                      className="mt-0.5 shrink-0 cursor-pointer"
                      title="Clique para alternar: Pendente → Em andamento → Concluído"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : isProgress ? (
                        <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-500" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wide ${item.sourceBadgeClass}`}
                        >
                          {item.source}
                        </span>
                        <span
                          className={`text-xs font-extrabold truncate ${
                            isDone
                              ? 'text-emerald-900 dark:text-emerald-200 line-through decoration-emerald-500/60'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        {item.action}
                      </p>

                      {item.meta && (
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                          {item.meta}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => cycleStatus(item)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : isProgress
                            ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {isDone ? 'Concluído' : isProgress ? 'Em andamento' : 'Pendente'}
                      </button>

                      <label className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <Calendar className="w-3 h-3 shrink-0" />
                        <input
                          type="date"
                          value={state.targetDate || ''}
                          onChange={(e) => updateTargetDate(item, e.target.value)}
                          className="bg-transparent border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-slate-700 dark:text-slate-200 outline-hidden"
                          title="Prazo pessoal (opcional)"
                        />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => onViewReport(item.record, item.openOptions)}
                      className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Ver relatório</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
