import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  History,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { FONT, SANS } from '../../data/discData';
import { CompletedTestRecord } from '../../types/auth';
import { apiFetch } from '../../modules/database/memoryCloudStore';
import { getTestDefinition } from '../../modules/tests/registry';
import {
  buildLocalIntegratedPdiFallback,
  IntegratedPdiAction,
  IntegratedPdiCycle,
  IntegratedPdiStatus,
  IntegratedPdiStore,
  resolveNormalizedId,
} from './integratedPdiStore';

interface IntegratedPdiPanelProps {
  userName: string;
  tests: CompletedTestRecord[];
  store: IntegratedPdiStore;
  onUpdateStore: (next: IntegratedPdiStore) => void;
  onLaunchTest?: (testId: string) => void;
}

const GOAL_PRESETS = [
  'Evoluir minha liderança e influência',
  'Melhorar comunicação e gestão de conflitos',
  'Fortalecer equilíbrio e gestão emocional',
  'Acelerar crescimento e clareza de carreira',
];

const WEEKLY_HOURS_OPTIONS = ['1 a 2h/semana', '2 a 4h/semana', '4h+ por semana'];

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function summarizeTestForApi(rec: CompletedTestRecord, normId: string) {
  const def = getTestDefinition(normId);
  const parts: string[] = [];
  if (normId === 'disc' && rec.scores) {
    parts.push(
      `Perfil ${rec.primaryStyle || ''}${rec.blendKey ? ` (${rec.blendKey})` : ''} · D:${Math.round(rec.scores.D)} I:${Math.round(rec.scores.I)} S:${Math.round(rec.scores.S)} C:${Math.round(rec.scores.C)}`
    );
  }
  if (normId === 'competencia_lideranca' && rec.liderancaResult?.macroAreas?.length) {
    const ms = rec.liderancaResult.macroAreas
      .map((m) => `${m.shortLabel || m.label}:${Math.round(m.percentage)}%`)
      .join(', ');
    parts.push(`Liderança [${ms}]`);
  }
  if (normId === 'ie' && rec.ieResult?.scores) {
    const dims = Object.entries(rec.ieResult.scores)
      .map(([k, v]: [string, any]) => `${k}:${typeof v === 'object' ? v.percentage ?? v.score ?? '' : v}`)
      .join(', ');
    parts.push(`IE (${dims})`);
  }
  if (normId === 'bigfive' && rec.bigfiveResult?.results?.length) {
    parts.push(
      `BIG SIX [${rec.bigfiveResult.results.map((r) => `${r.domain}:${Math.round(r.percentage ?? 0)}%`).join(' ')}]`
    );
  }
  if (normId === 'roda_vida_competencias' && rec.rodaVidaCompetenciasResult) {
    const lowW = rec.rodaVidaCompetenciasResult.wheelPdiPriorities?.[0];
    const lowC = rec.rodaVidaCompetenciasResult.competenceActionPlan?.[0];
    parts.push(
      `Rodas: comp=${rec.rodaVidaCompetenciasResult.competenceAverage.toFixed(1)}/10${lowW ? ` · foco roda: ${lowW.areaLabel || lowW.title}` : ''}${lowC ? ` · foco comp: ${lowC.name}` : ''}`
    );
  }
  if (normId === 'perma' && rec.permaResult?.scores) {
    parts.push(`PERMA geral: ${rec.permaResult.scores.overall ?? '-'}/10`);
  }
  if (normId === 'tki' && rec.tkiResult) {
    parts.push(`TKI dominante: ${(rec.tkiResult as any).dominantMode || rec.blendKey || ''}`);
  }
  if (normId === 'scarf' && rec.scarfResult) {
    parts.push(`SCARF: ${rec.blendKey || 'mapeado'}`);
  }
  if (normId === 'ders' && rec.dersResult) {
    parts.push(`DERS-36 Total: ${(rec.dersResult as any).totalScore36 ?? '-'}/180`);
  }
  if (parts.length === 0 && rec.blendKey) {
    parts.push(`Resultado: ${rec.blendKey}`);
  }
  return {
    testId: normId,
    name: def?.shortName || rec.testTitle || normId.toUpperCase(),
    summary: parts.join(' | ') || 'Avaliação concluída.',
  };
}

export const IntegratedPdiPanel: React.FC<IntegratedPdiPanelProps> = ({
  userName,
  tests,
  store,
  onUpdateStore,
  onLaunchTest,
}) => {
  const [showBuilder, setShowBuilder] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  const [goalInput, setGoalInput] = useState(
    store.activeCycle?.cycleGoal || GOAL_PRESETS[0]
  );
  const [durationDays, setDurationDays] = useState<30 | 60 | 90>(
    store.activeCycle?.durationDays || 90
  );
  const [weeklyHours, setWeeklyHours] = useState(
    store.activeCycle?.weeklyHours || WEEKLY_HOURS_OPTIONS[1]
  );

  const [manualTitle, setManualTitle] = useState('');
  const [manualAction, setManualAction] = useState('');
  const [manualHabit, setManualHabit] = useState('');

  // Testes válidos (exclui estritamente Dons Espirituais)
  const eligibleTests = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ rec: CompletedTestRecord; normId: string; label: string }> = [];
    const sorted = [...tests].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    for (const r of sorted) {
      const normId = resolveNormalizedId(r);
      if (normId === 'bonus_dons_espirituais' || seen.has(normId)) continue;
      seen.add(normId);
      list.push({
        rec: r,
        normId,
        label: getTestDefinition(normId)?.shortName || r.testTitle || normId.toUpperCase(),
      });
    }
    return list;
  }, [tests]);

  const activeCycle = store.activeCycle;

  const handleGenerate = async () => {
    if (eligibleTests.length === 0) {
      setErrorMsg('Conclua pelo menos um teste comportamental ou emocional para gerar o plano integrado.');
      return;
    }
    const cleanGoal = goalInput.trim() || GOAL_PRESETS[0];
    setIsGenerating(true);
    setErrorMsg(null);
    setInfoBanner(null);

    try {
      const completedPayload = eligibleTests.map((t) => summarizeTestForApi(t.rec, t.normId));
      const completedIds = new Set(eligibleTests.map((t) => t.normId));
      const coreCandidates = [
        { testId: 'competencia_lideranca', testName: 'Liderança — Perfil de Competências' },
        { testId: 'ie', testName: 'IE — Inteligência Emocional' },
        { testId: 'tki', testName: 'TKI — Gestão de Conflitos' },
        { testId: 'scarf', testName: 'SCARF — Motivadores Sociais' },
        { testId: 'bigfive', testName: 'BIG SIX — Traços de Personalidade' },
        { testId: 'ders', testName: 'Autorregulação DERS-36' },
      ].filter((c) => !completedIds.has(c.testId));

      let newCycle: IntegratedPdiCycle;
      try {
        const res = await apiFetch('/api/pdi/integrated', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userName,
            cycleGoal: cleanGoal,
            durationDays,
            weeklyHours,
            completedTests: completedPayload,
            pendingTests: coreCandidates,
          }),
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data && Array.isArray(data.actions) && data.actions.length > 0) {
          newCycle = {
            id: `cycle_${Date.now()}`,
            cycleTitle: data.cycleTitle || `Ciclo ${durationDays} dias`,
            cycleGoal: cleanGoal,
            durationDays,
            weeklyHours,
            startedAt: new Date().toISOString(),
            endsAt: new Date(Date.now() + durationDays * 86400_000).toISOString(),
            executiveDiagnosis: data.executiveDiagnosis || '',
            feedingTestLabels: eligibleTests.map((t) => t.label),
            actions: data.actions.map((a: any) => ({
              ...a,
              status: 'pendente' as IntegratedPdiStatus,
              privacy: a.privacy === 'privado' ? 'privado' : 'compartilhavel',
              origin: 'ian' as const,
            })),
            retestRecommendation: data.retestRecommendation,
            deepeningTests: Array.isArray(data.deepeningTests) ? data.deepeningTests : [],
            generatedBy: 'ian',
          };
        } else {
          newCycle = buildLocalIntegratedPdiFallback({
            cycleGoal: cleanGoal,
            durationDays,
            weeklyHours,
            tests,
          });
          setInfoBanner('Plano montado instantaneamente com base nos seus testes reais.');
        }
      } catch {
        newCycle = buildLocalIntegratedPdiFallback({
          cycleGoal: cleanGoal,
          durationDays,
          weeklyHours,
          tests,
        });
        setInfoBanner('Plano montado instantaneamente com base nos seus testes reais.');
      }

      const nextHistory = activeCycle
        ? [{ ...activeCycle, completedAt: new Date().toISOString() }, ...store.history].slice(0, 12)
        : store.history;

      onUpdateStore({ activeCycle: newCycle, history: nextHistory });
      setShowBuilder(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Não foi possível gerar o plano agora.');
    } finally {
      setIsGenerating(false);
    }
  };

  const updateAction = (actionId: string, patch: Partial<IntegratedPdiAction>) => {
    if (!activeCycle) return;
    onUpdateStore({
      ...store,
      activeCycle: {
        ...activeCycle,
        actions: activeCycle.actions.map((a) =>
          a.id === actionId ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a
        ),
      },
    });
  };

  const removeAction = (actionId: string) => {
    if (!activeCycle) return;
    onUpdateStore({
      ...store,
      activeCycle: {
        ...activeCycle,
        actions: activeCycle.actions.filter((a) => a.id !== actionId),
      },
    });
  };

  const handleAddManualAction = () => {
    if (!activeCycle || !manualTitle.trim() || !manualAction.trim()) return;
    const nextAction: IntegratedPdiAction = {
      id: `ipdi_manual_${Date.now()}`,
      title: manualTitle.trim(),
      action: manualAction.trim(),
      weeklyHabit: manualHabit.trim() || 'Revisar avanço uma vez por semana.',
      sourceTestIds: [],
      sourceLabels: ['Manual'],
      why: 'Meta adicionada diretamente por você neste ciclo.',
      status: 'pendente',
      privacy: 'compartilhavel',
      origin: 'manual',
    };
    onUpdateStore({
      ...store,
      activeCycle: {
        ...activeCycle,
        actions: [...activeCycle.actions, nextAction],
      },
    });
    setManualTitle('');
    setManualAction('');
    setManualHabit('');
    setShowManualForm(false);
  };

  const handleArchiveCycle = () => {
    if (!activeCycle) return;
    onUpdateStore({
      activeCycle: null,
      history: [{ ...activeCycle, completedAt: new Date().toISOString() }, ...store.history].slice(0, 12),
    });
    setInfoBanner('Ciclo arquivado no histórico. Pronto para iniciar o próximo!');
  };

  const handleExportHtml = () => {
    if (!activeCycle) return;
    const rows = activeCycle.actions
      .map(
        (a, idx) => `
      <div style="border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:10px;background:${a.status === 'concluido' ? '#ecfdf5' : '#f8fafc'}">
        <div style="font-size:12px;color:#6366f1;font-weight:700;text-transform:uppercase;margin-bottom:4px">
          Prioridade ${idx + 1} · ${escapeHtml(a.sourceLabels.join(' + ') || 'Plano Integrado')} · ${a.privacy === 'privado' ? 'Privado' : 'Compartilhável'}
        </div>
        <div style="font-size:15px;font-weight:800;color:#0f172a;margin-bottom:4px">${escapeHtml(a.title)}</div>
        <p style="margin:0 0 6px;font-size:13px;color:#334155">${escapeHtml(a.action)}</p>
        <p style="margin:0 0 4px;font-size:12px;color:#475569"><strong>Hábito semanal:</strong> ${escapeHtml(a.weeklyHabit)}</p>
        <p style="margin:0;font-size:12px;color:#64748b"><strong>Por quê:</strong> ${escapeHtml(a.why)}</p>
        <div style="margin-top:8px;font-size:11px;font-weight:700;color:${a.status === 'concluido' ? '#047857' : a.status === 'em_andamento' ? '#4338ca' : '#64748b'}">
          Status: ${a.status === 'concluido' ? 'Concluído' : a.status === 'em_andamento' ? 'Em andamento' : 'Pendente'}${a.targetDate ? ` · Prazo: ${escapeHtml(a.targetDate)}` : ''}
        </div>
      </div>`
      )
      .join('');

    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapeHtml(activeCycle.cycleTitle)}</title></head>
    <body style="font-family:Inter,system-ui,sans-serif;max-width:780px;margin:28px auto;padding:0 18px;color:#0f172a">
      <div style="border-bottom:2px solid #F26522;padding-bottom:12px;margin-bottom:18px">
        <div style="font-size:11px;font-weight:800;color:#F26522;text-transform:uppercase">Assessment COMET · PDI Integrado (IAN)</div>
        <h1 style="margin:4px 0;font-size:24px">${escapeHtml(activeCycle.cycleTitle)}</h1>
        <p style="margin:0;font-size:13px;color:#475569">${escapeHtml(userName)} · Foco: ${escapeHtml(activeCycle.cycleGoal)} · ${activeCycle.durationDays} dias (${escapeHtml(activeCycle.weeklyHours)})</p>
      </div>
      <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:12px;padding:12px 14px;margin-bottom:16px;font-size:13px;color:#1e1b4b">
        <strong>Diagnóstico integrado:</strong> ${escapeHtml(activeCycle.executiveDiagnosis)}
      </div>
      ${rows}
      ${
        activeCycle.retestRecommendation
          ? `<div style="margin-top:16px;padding:12px 14px;border-radius:12px;background:#fff7ed;border:1px solid #fed7aa;font-size:12px;color:#9a3412">
               <strong>Reteste sugerido (${escapeHtml(activeCycle.retestRecommendation.when)}):</strong> ${escapeHtml(activeCycle.retestRecommendation.testName)} — ${escapeHtml(activeCycle.retestRecommendation.reason)}
             </div>`
          : ''
      }
      <div style="margin-top:20px;font-size:11px;color:#94a3b8;text-align:center">Baseado em: ${escapeHtml(activeCycle.feedingTestLabels.join(', '))}</div>
    </body></html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pdi-integrado-${activeCycle.durationDays}d.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const cycleStatus = (current: IntegratedPdiStatus): IntegratedPdiStatus =>
    current === 'pendente' ? 'em_andamento' : current === 'em_andamento' ? 'concluido' : 'pendente';

  const renderBuilderForm = (isRecalibrating: boolean) => (
    <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/70 space-y-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 style={{ fontFamily: FONT }} className="text-sm font-extrabold text-indigo-950 dark:text-indigo-100">
            {isRecalibrating ? 'Recalibrar ciclo com o IAN' : 'Montar meu Plano Integrado com o IAN'}
          </h3>
          <p className="text-[11px] text-indigo-800/80 dark:text-indigo-300/80">
            Usa seus {eligibleTests.length} teste(s) concluído(s) ({eligibleTests.map((t) => t.label).slice(0, 5).join(', ')}{eligibleTests.length > 5 ? '…' : ''}) para priorizar de 3 a 5 ações reais.
          </p>
        </div>
        {isRecalibrating && (
          <button
            type="button"
            onClick={() => setShowBuilder(false)}
            className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">
          Qual o objetivo principal deste ciclo?
        </label>
        <input
          type="text"
          value={goalInput}
          onChange={(e) => setGoalInput(e.target.value)}
          placeholder="Ex.: Evoluir minha liderança e comunicação com o time"
          className="w-full px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white outline-hidden focus:ring-2 focus:ring-indigo-500/30"
        />
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {GOAL_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setGoalInput(preset)}
              className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                goalInput === preset
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">Duração do ciclo</span>
          <div className="flex gap-1.5">
            {([30, 60, 90] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setDurationDays(days)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  durationDays === days
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 border-slate-900 dark:border-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {days} dias
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <span className="block text-[11px] font-bold text-slate-700 dark:text-slate-200">Tempo disponível</span>
          <div className="flex flex-wrap gap-1.5">
            {WEEKLY_HOURS_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setWeeklyHours(opt)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                  weeklyHours === opt
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{errorMsg}</div>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        {isRecalibrating && (
          <button
            type="button"
            onClick={() => setShowBuilder(false)}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800 cursor-pointer"
          >
            Cancelar
          </button>
        )}
        <button
          type="button"
          disabled={isGenerating || eligibleTests.length === 0}
          onClick={() => void handleGenerate()}
          className="px-4 py-2 rounded-xl bg-[#F26522] hover:bg-[#dc5618] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-xs cursor-pointer transition-all"
        >
          {isGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          <span>{isGenerating ? 'IAN cruzando seus testes...' : isRecalibrating ? 'Gerar novo ciclo' : 'Gerar meu Plano com o IAN'}</span>
        </button>
      </div>
    </div>
  );

  if (!activeCycle) {
    return (
      <div style={{ fontFamily: SANS }} className="space-y-3">
        {infoBanner && (
          <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
            {infoBanner}
          </div>
        )}
        {renderBuilderForm(false)}
        {store.history.length > 0 && (
          <div className="text-right">
            <button
              type="button"
              onClick={() => setShowHistory((p) => !p)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-indigo-600 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              <span>Ver {store.history.length} ciclo(s) anterior(es)</span>
            </button>
          </div>
        )}
        {showHistory && store.history.length > 0 && (
          <div className="space-y-2">
            {store.history.map((c) => {
              const done = c.actions.filter((a) => a.status === 'concluido').length;
              return (
                <div
                  key={c.id}
                  className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-100">{c.cycleTitle}</div>
                    <div className="text-[11px] text-slate-500">
                      {c.cycleGoal} · {done}/{c.actions.length} concluída(s)
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {c.completedAt ? new Date(c.completedAt).toLocaleDateString('pt-BR') : ''}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const doneCount = activeCycle.actions.filter((a) => a.status === 'concluido').length;
  const inProgCount = activeCycle.actions.filter((a) => a.status === 'em_andamento').length;
  const totalCount = Math.max(1, activeCycle.actions.length);
  const pct = Math.round((doneCount / totalCount) * 100);

  return (
    <div style={{ fontFamily: SANS }} className="space-y-3.5">
      {infoBanner && (
        <div className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-[11px] font-semibold text-indigo-800 dark:text-indigo-200 flex items-center justify-between">
          <span>{infoBanner}</span>
          <button type="button" onClick={() => setInfoBanner(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Cabeçalho do Ciclo Ativo */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                Ciclo Ativo · {activeCycle.durationDays} dias
              </span>
              <span className="text-[10px] text-slate-300">· {activeCycle.weeklyHours}</span>
            </div>
            <h3 style={{ fontFamily: FONT }} className="text-base sm:text-lg font-extrabold leading-tight">
              {activeCycle.cycleTitle}
            </h3>
            <p className="text-xs text-slate-200/90 leading-snug">
              <strong>Foco:</strong> {activeCycle.cycleGoal}
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowBuilder((v) => !v)}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              title="Recalibrar plano com IAN"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Recalibrar</span>
            </button>
            <button
              type="button"
              onClick={handleExportHtml}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              title="Baixar plano em HTML imprimível"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar</span>
            </button>
            <button
              type="button"
              onClick={handleArchiveCycle}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              title="Arquivar ciclo atual e iniciar um novo"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Concluir ciclo</span>
            </button>
          </div>
        </div>

        <p className="text-[12px] text-indigo-100/90 leading-relaxed bg-white/5 border border-white/10 rounded-xl p-3">
          {activeCycle.executiveDiagnosis}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1.5 flex-wrap text-[10px] text-slate-300">
            <span className="font-bold text-slate-200">Baseado em:</span>
            {activeCycle.feedingTestLabels.map((lbl) => (
              <span key={lbl} className="px-1.5 py-0.5 rounded bg-white/10 font-semibold text-white">
                {lbl}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="w-24 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F26522] to-emerald-400 transition-all duration-500"
                style={{ width: `${Math.max(pct, doneCount > 0 ? 8 : 0)}%` }}
              />
            </div>
            <span className="text-[11px] font-black font-mono tabular-nums">
              {doneCount}/{activeCycle.actions.length} ({pct}%)
            </span>
          </div>
        </div>
      </div>

      {showBuilder && renderBuilderForm(true)}

      {/* Prioridades Focadas do Ciclo */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {activeCycle.actions.map((item, idx) => {
          const isDone = item.status === 'concluido';
          const isProg = item.status === 'em_andamento';
          return (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col gap-2.5 ${
                isDone
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/70'
                  : isProg
                  ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/70'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => updateAction(item.id, { status: cycleStatus(item.status) })}
                  className="mt-0.5 shrink-0 cursor-pointer"
                  title="Alternar: Pendente → Em andamento → Concluído"
                >
                  {isDone ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : isProg ? (
                    <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-500" />
                  )}
                </button>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[9px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        #{idx + 1}
                      </span>
                      {(item.sourceLabels || []).map((lbl) => (
                        <span
                          key={lbl}
                          className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[9px] font-bold text-slate-600 dark:text-slate-300"
                        >
                          {lbl}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAction(item.id)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      title="Remover esta ação"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <h4
                    className={`text-sm font-extrabold leading-snug ${
                      isDone
                        ? 'text-emerald-900 dark:text-emerald-200 line-through decoration-emerald-500/60'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.title}
                  </h4>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                    {item.action}
                  </p>

                  {item.weeklyHabit && (
                    <div className="text-[11px] text-indigo-800 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-lg px-2.5 py-1.5">
                      <strong>Hábito semanal:</strong> {item.weeklyHabit}
                    </div>
                  )}

                  {item.why && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                      {item.why}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateAction(item.id, { status: cycleStatus(item.status) })}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : isProg
                        ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {isDone ? 'Concluído' : isProg ? 'Em andamento' : 'Pendente'}
                  </button>

                  <label className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                    <Calendar className="w-3 h-3" />
                    <input
                      type="date"
                      value={item.targetDate || ''}
                      onChange={(e) => updateAction(item.id, { targetDate: e.target.value })}
                      className="bg-transparent border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-[10px] text-slate-700 dark:text-slate-200 outline-hidden"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateAction(item.id, {
                      privacy: item.privacy === 'privado' ? 'compartilhavel' : 'privado',
                    })
                  }
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer border ${
                    item.privacy === 'privado'
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      : 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800'
                  }`}
                  title="Alternar visibilidade desta meta (útil para reuniões 1:1 com gestor)"
                >
                  {item.privacy === 'privado' ? <Lock className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                  <span>{item.privacy === 'privado' ? 'Privado' : 'Compartilhável'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Adicionar ação manual */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setShowManualForm((p) => !p)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showManualForm ? 'Cancelar ação manual' : 'Adicionar ação manual ao ciclo'}</span>
        </button>

        {store.history.length > 0 && (
          <button
            type="button"
            onClick={() => setShowHistory((p) => !p)}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-500 hover:text-indigo-600 cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>{showHistory ? 'Ocultar histórico' : `Histórico (${store.history.length})`}</span>
          </button>
        )}
      </div>

      {showManualForm && (
        <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Título da prioridade"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-hidden"
          />
          <input
            type="text"
            value={manualAction}
            onChange={(e) => setManualAction(e.target.value)}
            placeholder="O que você vai fazer na prática"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-hidden"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={manualHabit}
              onChange={(e) => setManualHabit(e.target.value)}
              placeholder="Hábito semanal (opcional)"
              className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-hidden"
            />
            <button
              type="button"
              onClick={handleAddManualAction}
              className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </div>
      )}

      {/* Termômetro de Reteste + Aprofundamento opcional */}
      {(activeCycle.retestRecommendation || (activeCycle.deepeningTests && activeCycle.deepeningTests.length > 0)) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          {activeCycle.retestRecommendation && (
            <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Reteste sugerido · {activeCycle.retestRecommendation.when}
                </div>
                <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                  {activeCycle.retestRecommendation.testName}
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {activeCycle.retestRecommendation.reason}
                </p>
              </div>
              {onLaunchTest && (
                <button
                  type="button"
                  onClick={() => onLaunchTest(activeCycle.retestRecommendation!.testId)}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold cursor-pointer"
                >
                  Refazer
                </button>
              )}
            </div>
          )}

          {activeCycle.deepeningTests && activeCycle.deepeningTests.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                Para deixar este plano ainda mais preciso
              </div>
              <div className="space-y-1.5">
                {activeCycle.deepeningTests.map((dt) => (
                  <div key={dt.testId} className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
                        {dt.testName}
                      </div>
                      <div className="text-[10px] text-slate-500 line-clamp-1">{dt.reason}</div>
                    </div>
                    {onLaunchTest && (
                      <button
                        type="button"
                        onClick={() => onLaunchTest(dt.testId)}
                        className="shrink-0 px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-700 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
                      >
                        Ver
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showHistory && store.history.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Ciclos anteriores ({store.history.length})
          </div>
          {store.history.map((c) => {
            const done = c.actions.filter((a) => a.status === 'concluido').length;
            return (
              <div
                key={c.id}
                className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100">{c.cycleTitle}</div>
                  <div className="text-[11px] text-slate-500">
                    {c.cycleGoal} · {done}/{c.actions.length} concluída(s)
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {c.completedAt ? new Date(c.completedAt).toLocaleDateString('pt-BR') : ''}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
