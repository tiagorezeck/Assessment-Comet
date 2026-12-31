import React, { useMemo, useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { FONT, SANS, T } from '../../data/discData';
import { getOfficialTestDisplayName } from '../../modules/tests/registry';
import { ArrowRight, ArrowUpRight, ArrowDownRight, Minus, History, ChevronDown, ChevronUp } from 'lucide-react';

interface RetestComparisonCardProps {
  tests: CompletedTestRecord[];
  onViewReport?: (record: CompletedTestRecord) => void;
}

interface MetricRow {
  label: string;
  before: number;
  after: number;
  unit: string;
  color?: string;
}

function normalizeGroupKey(testType?: string): string {
  const tt = String(testType || 'disc').toLowerCase().trim();
  if (tt === 'competencia-lideranca' || tt === 'lideranca') return 'competencia_lideranca';
  if (tt === 'roda-vida-competencias') return 'roda_vida_competencias';
  return tt;
}

function extractMetrics(rec: CompletedTestRecord): MetricRow[] {
  const key = normalizeGroupKey(rec.testType);
  if (key === 'disc' && rec.scores) {
    return (['D', 'I', 'S', 'C'] as const).map((k) => ({
      label: `${k} · ${T[k].label}`,
      before: 0,
      after: Math.round(rec.scores[k] || 0),
      unit: '%',
      color: T[k].hex,
    }));
  }
  if (key === 'competencia_lideranca' && Array.isArray(rec.liderancaResult?.macroAreas)) {
    return rec.liderancaResult!.macroAreas
      .filter((m) => typeof m.percentage === 'number')
      .map((m) => ({
        label: m.shortLabel || m.label || m.key,
        before: 0,
        after: Math.round(m.percentage),
        unit: '%',
        color: '#6366F1',
      }));
  }
  if (key === 'ie' && rec.ieResult?.scores && typeof rec.ieResult.scores === 'object') {
    return Object.values(rec.ieResult.scores)
      .filter((d: any) => d && typeof d.percentage === 'number')
      .map((d: any) => ({
        label: d.shortName || d.name || d.dimensionId,
        before: 0,
        after: Math.round(d.percentage),
        unit: '%',
        color: '#F43F5E',
      }));
  }
  if (key === 'roda_vida_competencias' && rec.rodaVidaCompetenciasResult) {
    const res = rec.rodaVidaCompetenciasResult;
    return [
      {
        label: 'Média Roda da Vida',
        before: 0,
        after: Math.round((res.wheelAverage || 0) * 10) / 10,
        unit: '/10',
        color: '#10B981',
      },
      {
        label: 'Harmonia da Vida',
        before: 0,
        after: Math.round(res.harmonyScore || 0),
        unit: '%',
        color: '#0EA5E9',
      },
      {
        label: 'Média Competências',
        before: 0,
        after: Math.round((res.competenceAverage || 0) * 10) / 10,
        unit: '/10',
        color: '#6366F1',
      },
    ];
  }
  if (key === 'perma' && rec.permaResult) {
    const p = rec.permaResult;
    const rows: MetricRow[] = [];
    if (typeof p.overall === 'number') {
      rows.push({ label: 'PERMA Geral', before: 0, after: Math.round(p.overall * 10) / 10, unit: '', color: '#10B981' });
    }
    if (typeof p.who5Pct === 'number') {
      rows.push({ label: 'Bem-estar WHO-5', before: 0, after: Math.round(p.who5Pct), unit: '%', color: '#0EA5E9' });
    }
    return rows;
  }
  if (key === 'ders' && rec.dersResult && typeof rec.dersResult.dysregulationPct === 'number') {
    return [
      {
        label: 'Desregulação Emocional',
        before: 0,
        after: Math.round(rec.dersResult.dysregulationPct),
        unit: '%',
        color: '#F59E0B',
      },
    ];
  }
  return [];
}

function pairMetrics(older: CompletedTestRecord, newer: CompletedTestRecord): MetricRow[] {
  const mOld = extractMetrics(older);
  const mNew = extractMetrics(newer);
  const oldMap = new Map(mOld.map((x) => [x.label, x.after]));
  return mNew
    .filter((x) => oldMap.has(x.label))
    .map((x) => ({
      ...x,
      before: oldMap.get(x.label)!,
    }));
}

export const RetestComparisonCard: React.FC<RetestComparisonCardProps> = ({
  tests,
  onViewReport,
}) => {
  const [expanded, setExpanded] = useState(true);

  const retestGroups = useMemo(() => {
    const groups = new Map<string, CompletedTestRecord[]>();
    tests.forEach((rec) => {
      const k = normalizeGroupKey(rec.testType);
      const arr = groups.get(k) || [];
      arr.push(rec);
      groups.set(k, arr);
    });
    const list: Array<{
      key: string;
      title: string;
      records: CompletedTestRecord[];
    }> = [];
    groups.forEach((arr, key) => {
      const sorted = [...arr].sort(
        (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
      );
      if (sorted.length >= 2) {
        const latest = sorted[sorted.length - 1];
        const paired = pairMetrics(sorted[0], latest);
        if (paired.length > 0) {
          list.push({
            key,
            title: getOfficialTestDisplayName(latest.testType, latest.testTitle),
            records: sorted,
          });
        }
      }
    });
    return list;
  }, [tests]);

  const [selectedGroupKey, setSelectedGroupKey] = useState<string>('');
  const [beforeId, setBeforeId] = useState<string>('');
  const [afterId, setAfterId] = useState<string>('');

  if (retestGroups.length === 0) return null;

  const activeGroup =
    retestGroups.find((g) => g.key === selectedGroupKey) || retestGroups[0];
  const defaultBefore = activeGroup.records[activeGroup.records.length - 2];
  const defaultAfter = activeGroup.records[activeGroup.records.length - 1];
  const beforeRec =
    activeGroup.records.find((r) => r.id === beforeId) || defaultBefore;
  const afterRec =
    activeGroup.records.find((r) => r.id === afterId) || defaultAfter;
  const rows = pairMetrics(beforeRec, afterRec);

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' });

  return (
    <section
      style={{ fontFamily: SANS }}
      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden"
    >
      <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <History className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2
              style={{ fontFamily: FONT }}
              className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate"
            >
              Evolução Antes × Depois (Retestes)
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {retestGroups.length} instrumento(s) com mais de uma aplicação concluída
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          title={expanded ? 'Recolher comparativo' : 'Expandir comparativo'}
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {retestGroups.length > 1 ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                {retestGroups.map((g) => (
                  <button
                    key={g.key}
                    type="button"
                    onClick={() => {
                      setSelectedGroupKey(g.key);
                      setBeforeId('');
                      setAfterId('');
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                      g.key === activeGroup.key
                        ? 'bg-indigo-600 text-white border-indigo-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {g.title.split('—')[0].trim()} ({g.records.length})
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {activeGroup.title}
              </span>
            )}

            <div className="flex items-center gap-2 text-[11px] flex-wrap">
              <select
                value={beforeRec.id}
                onChange={(e) => setBeforeId(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200"
              >
                {activeGroup.records.map((r, i) => (
                  <option key={r.id} value={r.id}>
                    Antes #{i + 1} · {fmtDate(r.completedAt)}
                  </option>
                ))}
              </select>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={afterRec.id}
                onChange={(e) => setAfterId(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/50 font-semibold text-indigo-800 dark:text-indigo-200"
              >
                {activeGroup.records.map((r, i) => (
                  <option key={r.id} value={r.id}>
                    Depois #{i + 1} · {fmtDate(r.completedAt)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {rows.map((row) => {
              const delta = Math.round((row.after - row.before) * 10) / 10;
              const isUp = delta > 0;
              const isDown = delta < 0;
              return (
                <div
                  key={row.label}
                  className="p-3 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-1.5"
                >
                  <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate" title={row.label}>
                    {row.label}
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                      <span className="text-xs text-slate-400">{row.before}{row.unit}</span>
                      <span className="text-slate-300">→</span>
                      <span
                        className="text-base font-black"
                        style={{ color: row.color || undefined }}
                      >
                        {row.after}{row.unit}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded-md font-mono tabular-nums ${
                        isUp
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                          : isDown
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                          : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isUp ? <ArrowUpRight className="w-3 h-3" /> : isDown ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                      {delta > 0 ? `+${delta}` : delta}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {onViewReport && (
            <div className="flex items-center justify-end gap-3 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onViewReport(beforeRec)}
                className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:underline cursor-pointer"
              >
                Abrir Antes ({fmtDate(beforeRec.completedAt)})
              </button>
              <button
                type="button"
                onClick={() => onViewReport(afterRec)}
                className="text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Abrir Depois ({fmtDate(afterRec.completedAt)}) →
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
