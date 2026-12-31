import React, { useMemo, useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, SANS, T } from '../../data/discData';
import { extractUniqueDiscMembersAndBundles } from '../../modules/interrelations/multiTestEnricher';
import {
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Download,
  Layers,
  Users,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface CompanyAreasInsightsCardProps {
  companyName: string;
  companyDepartments?: string[];
  tests: CompletedTestRecord[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
  onOpenTestsLinks?: () => void;
}

type TrackedTestKey = 'disc' | 'lideranca' | 'tki' | 'scarf' | 'ie';

const TRACKED_TESTS: Array<{ key: TrackedTestKey; label: string; shortLabel: string }> = [
  { key: 'disc', label: 'DISC — Comportamento', shortLabel: 'DISC' },
  { key: 'lideranca', label: 'Liderança — Competências', shortLabel: 'Liderança' },
  { key: 'tki', label: 'TKI — Conflitos', shortLabel: 'TKI' },
  { key: 'scarf', label: 'SCARF — Ameaças/Recompensas', shortLabel: 'SCARF' },
  { key: 'ie', label: 'IE — Inteligência Emocional', shortLabel: 'IE' },
];

function normName(name?: string | null): string {
  return String(name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function personKeyOf(r: CompletedTestRecord): string {
  if (r.participantId && r.participantId.trim()) return `pid:${r.participantId.trim()}`;
  if (r.participantEmail && r.participantEmail.trim())
    return `email:${r.participantEmail.trim().toLowerCase()}`;
  return `name:${normName(r.participantName) || r.id}`;
}

function detectTrackedKey(r: CompletedTestRecord): TrackedTestKey | null {
  const tt = String(r.testType || '').toLowerCase();
  if (tt === 'disc' && r.primaryStyle) return 'disc';
  if (
    (tt === 'competencia_lideranca' || tt === 'competencia-lideranca' || tt === 'lideranca') &&
    r.liderancaResult
  ) {
    return 'lideranca';
  }
  if (tt === 'tki' && r.tkiResult) return 'tki';
  if (tt === 'scarf' && r.scarfResult) return 'scarf';
  if (tt === 'ie' && r.ieResult) return 'ie';
  return null;
}

interface PersonCompletion {
  key: string;
  name: string;
  email?: string;
  department: string;
  completed: Set<TrackedTestKey>;
}

interface AreaSummaryRow {
  area: string;
  totalPeople: number;
  styleCounts: Record<DiscStyle, number>;
  discCount: number;
  liderancaCount: number;
  liderancaAvgPct: number | null;
  permaAvg: number | null;
  ieAvg: number | null;
}

export const CompanyAreasInsightsCard: React.FC<CompanyAreasInsightsCardProps> = ({
  companyName,
  companyDepartments,
  tests,
  selectedArea,
  onSelectArea,
  onOpenTestsLinks,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [activeView, setActiveView] = useState<'areas' | 'pending'>('areas');
  const [pendingTestFilter, setPendingTestFilter] = useState<TrackedTestKey>('lideranca');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { people, areaRows } = useMemo(() => {
    const peopleMap = new Map<string, PersonCompletion>();
    const areaSet = new Set<string>();
    (companyDepartments || []).forEach((d) => {
      const clean = (d || '').trim();
      if (clean) areaSet.add(clean);
    });

    tests.forEach((rec) => {
      const pk = personKeyOf(rec);
      const dept = (rec.department || 'Geral').trim() || 'Geral';
      areaSet.add(dept);
      let entry = peopleMap.get(pk);
      if (!entry) {
        entry = {
          key: pk,
          name: rec.participantName || 'Colaborador',
          email: rec.participantEmail,
          department: dept,
          completed: new Set<TrackedTestKey>(),
        };
        peopleMap.set(pk, entry);
      } else if (dept !== 'Geral' && entry.department === 'Geral') {
        entry.department = dept;
      }
      const tk = detectTrackedKey(rec);
      if (tk) entry.completed.add(tk);
    });

    const { discMembers, bundleMap } = extractUniqueDiscMembersAndBundles(tests);
    const peopleArr = Array.from(peopleMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name, 'pt-BR')
    );

    const rows: AreaSummaryRow[] = Array.from(areaSet)
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .map((area) => {
        const areaPeople = peopleArr.filter((p) => p.department === area);
        const areaDisc = discMembers.filter(
          (m) => ((m.department || 'Geral').trim() || 'Geral') === area
        );
        const styleCounts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
        const lidPcts: number[] = [];
        const permaVals: number[] = [];
        const ieVals: number[] = [];

        areaDisc.forEach((m) => {
          if (m.primaryStyle) styleCounts[m.primaryStyle] = (styleCounts[m.primaryStyle] || 0) + 1;
          const b = bundleMap.get(m.id);
          if (b?.lideranca && typeof b.lideranca.avgPct === 'number') {
            lidPcts.push(b.lideranca.avgPct);
          }
          if (b?.perma && typeof b.perma.overall === 'number') {
            permaVals.push(b.perma.overall);
          }
          if (b?.ie && typeof b.ie.avgPct === 'number') {
            ieVals.push(b.ie.avgPct);
          }
        });

        const liderancaCount = areaPeople.filter((p) => p.completed.has('lideranca')).length;
        const avg = (arr: number[]) =>
          arr.length > 0 ? Math.round((arr.reduce((a, c) => a + c, 0) / arr.length) * 10) / 10 : null;

        return {
          area,
          totalPeople: areaPeople.length,
          styleCounts,
          discCount: areaDisc.length,
          liderancaCount,
          liderancaAvgPct: avg(lidPcts),
          permaAvg: avg(permaVals),
          ieAvg: avg(ieVals),
        };
      });

    return { people: peopleArr, areaRows: rows };
  }, [tests, companyDepartments]);

  const scopedPeople = useMemo(() => {
    if (selectedArea === 'all') return people;
    return people.filter((p) => p.department === selectedArea);
  }, [people, selectedArea]);

  const pendingPeople = useMemo(
    () => scopedPeople.filter((p) => !p.completed.has(pendingTestFilter)),
    [scopedPeople, pendingTestFilter]
  );

  const selectedTestMeta =
    TRACKED_TESTS.find((t) => t.key === pendingTestFilter) || TRACKED_TESTS[0];

  const handleCopyReminder = async (person?: PersonCompletion) => {
    const scopeLabel = selectedArea === 'all' ? companyName : `${companyName} (${selectedArea})`;
    const text = person
      ? `Olá, ${person.name.split(' ')[0]}! Tudo bem? Lembrete rápido: sua avaliação "${selectedTestMeta.label}" da ${scopeLabel} ainda está pendente. Assim que puder, finalize pelo link enviado para completarmos o mapa da equipe. Obrigado!`
      : `Olá, equipe! Temos ${pendingPeople.length} pessoa(s) pendente(s) na avaliação "${selectedTestMeta.label}" (${scopeLabel}): ${pendingPeople.map((p) => p.name.split(' ')[0]).join(', ')}. Assim que puderem, finalizem pelo link enviado. Obrigado!`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    const id = person ? person.key : '__bulk__';
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const handleExportAreaReport = () => {
    const esc = (s: string) =>
      String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const targetRows =
      selectedArea === 'all' ? areaRows : areaRows.filter((r) => r.area === selectedArea);
    const rowsHtml = targetRows
      .map(
        (r) => `<tr>
          <td><strong>${esc(r.area)}</strong></td>
          <td style="text-align:center">${r.totalPeople}</td>
          <td>D:${r.styleCounts.D} · I:${r.styleCounts.I} · S:${r.styleCounts.S} · C:${r.styleCounts.C}</td>
          <td style="text-align:center">${r.liderancaCount}/${r.totalPeople}${r.liderancaAvgPct !== null ? ` (${r.liderancaAvgPct}%)` : ''}</td>
          <td style="text-align:center">${r.permaAvg !== null ? r.permaAvg.toFixed(1) : '—'}</td>
          <td style="text-align:center">${r.ieAvg !== null ? `${Math.round(r.ieAvg)}%` : '—'}</td>
        </tr>`
      )
      .join('');
    const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8" />
<title>Relatório Executivo — ${esc(companyName)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color:#0f172a; padding:28px; background:#f8fafc; }
  .sheet { max-width:900px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:16px; padding:28px; }
  h1 { margin:0 0 4px; font-size:22px; }
  .sub { color:#64748b; font-size:12px; margin-bottom:18px; }
  table { width:100%; border-collapse:collapse; font-size:12px; }
  th, td { padding:10px 8px; border-bottom:1px solid #e2e8f0; text-align:left; }
  th { background:#f1f5f9; text-transform:uppercase; font-size:10px; letter-spacing:0.05em; color:#475569; }
  @media print { body { background:#fff; padding:0; } .sheet { border:none; } }
</style></head><body><div class="sheet">
  <h1>${esc(companyName)}${selectedArea !== 'all' ? ` — ${esc(selectedArea)}` : ''}</h1>
  <div class="sub">Relatório Executivo de Áreas &amp; Adesão · ${scopedPeople.length} colaborador(es) · ${new Date().toLocaleDateString('pt-BR')}</div>
  <table><thead><tr>
    <th>Área / Turma</th><th style="text-align:center">Pessoas</th><th>Equilíbrio D/I/S/C</th><th style="text-align:center">Liderança</th><th style="text-align:center">PERMA</th><th style="text-align:center">IE</th>
  </tr></thead><tbody>${rowsHtml}</tbody></table>
  <p style="font-size:11px;color:#64748b;margin-top:16px;">Pendências em ${esc(selectedTestMeta.label)}: <strong>${pendingPeople.length}</strong> pessoa(s).</p>
</div></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Relatorio-Executivo-${(companyName + (selectedArea !== 'all' ? `-${selectedArea}` : '')).replace(/[^a-z0-9]+/gi, '_')}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (people.length === 0 && areaRows.length === 0) return null;

  return (
    <div
      style={{ fontFamily: SANS }}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden"
    >
      {/* Header compacto */}
      <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 style={{ fontFamily: FONT }} className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
              Comparativo entre Áreas &amp; Pendências
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {areaRows.length} área(s) · {scopedPeople.length} colaborador(es){selectedArea !== 'all' ? ` em ${selectedArea}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => {
                setActiveView('areas');
                setExpanded(true);
              }}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                activeView === 'areas'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>Áreas ({areaRows.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('pending');
                setExpanded(true);
              }}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                activeView === 'pending'
                  ? 'bg-white dark:bg-slate-950 text-amber-700 dark:text-amber-300 shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>Falta responder ({pendingPeople.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportAreaReport}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
            title="Baixar relatório executivo imprimível (HTML)"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exportar</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            title={expanded ? 'Recolher painel' : 'Expandir painel'}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {expanded && activeView === 'areas' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/50 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="py-2.5 px-4">Área / Turma</th>
                <th className="py-2.5 px-3 text-center">Pessoas</th>
                <th className="py-2.5 px-3 min-w-[150px]">Equilíbrio D / I / S / C</th>
                <th className="py-2.5 px-3 text-center">Liderança</th>
                <th className="py-2.5 px-3 text-center">PERMA</th>
                <th className="py-2.5 px-3 text-center">IE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {areaRows.map((row) => {
                const isSelected = selectedArea === row.area;
                const discTotal = row.discCount || 0;
                return (
                  <tr
                    key={row.area}
                    onClick={() => onSelectArea(isSelected ? 'all' : row.area)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/70 dark:bg-indigo-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      <span>{row.area}</span>
                      {isSelected && (
                        <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                          Filtrada
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-200">
                      {row.totalPeople}
                    </td>
                    <td className="py-2.5 px-3">
                      {discTotal > 0 ? (
                        <div className="space-y-1">
                          <div className="flex h-2 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700">
                            {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => {
                              const pct = (row.styleCounts[k] / discTotal) * 100;
                              if (pct <= 0) return null;
                              return (
                                <div
                                  key={k}
                                  style={{ width: `${pct}%`, backgroundColor: T[k].hex }}
                                  title={`${k}: ${row.styleCounts[k]}`}
                                />
                              );
                            })}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => (
                              <span key={k}>
                                <strong style={{ color: T[k].hex }}>{k}</strong>:{row.styleCounts[k]}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400">Sem DISC ainda</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums">
                      {row.liderancaCount > 0 ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                          {row.liderancaCount}/{row.totalPeople}
                          {row.liderancaAvgPct !== null ? ` (${row.liderancaAvgPct}%)` : ''}
                        </span>
                      ) : (
                        <span className="text-[11px] text-amber-600 dark:text-amber-400">
                          0/{row.totalPeople}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.permaAvg !== null ? row.permaAvg.toFixed(1) : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {row.ieAvg !== null ? `${Math.round(row.ieAvg)}%` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {expanded && activeView === 'pending' && (
        <div className="p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {TRACKED_TESTS.map((t) => {
                const count = scopedPeople.filter((p) => !p.completed.has(t.key)).length;
                const active = pendingTestFilter === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setPendingTestFilter(t.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-600 text-white border-amber-500'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                    }`}
                  >
                    {t.shortLabel} ({count})
                  </button>
                );
              })}
            </div>

            {pendingPeople.length > 0 && (
              <button
                type="button"
                onClick={() => handleCopyReminder()}
                className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                {copiedId === '__bulk__' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                    <span>Lembrete copiado!</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy className="w-3.5 h-3.5" />
                    <span>Copiar lembrete da lista</span>
                  </>
                )}
              </button>
            )}
          </div>

          {pendingPeople.length === 0 ? (
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Todo mundo nesta seleção já concluiu <strong>{selectedTestMeta.label}</strong>!
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {pendingPeople.map((p) => (
                <div
                  key={p.key}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {p.name}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                      <Users className="w-2.5 h-2.5 shrink-0" />
                      <span>{p.department}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyReminder(p)}
                    className="shrink-0 px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1 cursor-pointer"
                    title={`Copiar lembrete individual para ${p.name}`}
                  >
                    {copiedId === p.key ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-3 h-3" />
                        <span>Cobrar</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          {onOpenTestsLinks && pendingPeople.length > 0 && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onOpenTestsLinks}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Abrir Central de Testes &amp; Links para reenviar →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
