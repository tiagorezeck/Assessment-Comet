import React, { useMemo, useState } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import { FONT, SANS, T } from '../../data/discData';
import { extractUniqueDiscMembersAndBundles } from '../../modules/interrelations/multiTestEnricher';
import {
  Award,
  Check,
  Copy,
  Download,
  Printer,
  Sparkles,
  X,
} from 'lucide-react';

interface Profile360ModalProps {
  user: AuthUser;
  tests: CompletedTestRecord[];
  onClose: () => void;
  onViewReport?: (record: CompletedTestRecord) => void;
}

function escapeHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export const Profile360Modal: React.FC<Profile360ModalProps> = ({
  user,
  tests,
  onClose,
  onViewReport,
}) => {
  const [copiedBio, setCopiedBio] = useState(false);

  const summary = useMemo(() => {
    const sorted = [...tests].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
    const discRec = sorted.find((r) => (r.testType || 'disc').toLowerCase() === 'disc' && r.primaryStyle);
    const { discMembers, bundleMap } = extractUniqueDiscMembersAndBundles(sorted);
    const primaryDisc = discMembers[0] || discRec;
    const bundle = primaryDisc ? bundleMap.get(primaryDisc.id) : undefined;

    const lidRec = sorted.find(
      (r) =>
        (r.testType === 'competencia_lideranca' ||
          r.testType === 'competencia-lideranca' ||
          r.testType === 'lideranca') &&
        r.liderancaResult
    );
    const ieRec = sorted.find((r) => r.testType === 'ie' && r.ieResult?.scores);
    const permaRec = sorted.find((r) => r.testType === 'perma' && r.permaResult);
    const scarfRec = sorted.find((r) => r.testType === 'scarf' && r.scarfResult);
    const tkiRec = sorted.find((r) => r.testType === 'tki' && r.tkiResult);
    const rodaRec = sorted.find(
      (r) =>
        (r.testType === 'roda_vida_competencias' || r.testType === 'roda-vida-competencias') &&
        r.rodaVidaCompetenciasResult
    );
    const bigFiveRec = sorted.find((r) => r.testType === 'bigfive' && r.bigfiveResult);

    // Gerar texto objetivo para currículo / LinkedIn baseado 100% nos resultados reais
    const parts: string[] = [];
    const roleSnippet = user.profissao ? ` (${user.profissao})` : '';
    if (primaryDisc) {
      const styleMeta = T[primaryDisc.primaryStyle];
      const topFactors = (['D', 'I', 'S', 'C'] as const)
        .map((k) => ({ k, v: Math.round(primaryDisc.scores?.[k] || 0) }))
        .sort((a, b) => b.v - a.v)
        .slice(0, 2)
        .map((x) => `${x.k} (${x.v}%)`)
        .join(' e ');
      parts.push(
        `Profissional${roleSnippet} com perfil comportamental DISC predominante ${styleMeta.label} — ${styleMeta.tag} (destaques: ${topFactors}).`
      );
    }
    if (bundle?.lideranca) {
      const top = bundle.lideranca.topMacro
        ? `, com maior força em ${bundle.lideranca.topMacro.label} (${bundle.lideranca.topMacro.percentage}%)`
        : '';
      parts.push(
        `Em competências de liderança, apresenta perfil "${bundle.lideranca.profileTitle}" (média ${bundle.lideranca.avgPct}%${top}).`
      );
    }
    if (bundle?.tki) {
      parts.push(`Na gestão de conflitos (TKI), adota estilo predominante ${bundle.tki.dominantMode}.`);
    }
    if (bundle?.scarf) {
      parts.push(`Motivadores sociais principais (SCARF): ${bundle.scarf.top1} e ${bundle.scarf.top2}.`);
    }
    if (bundle?.ie) {
      parts.push(`Inteligência Emocional (IE) em faixa ${bundle.ie.band} (${Math.round(bundle.ie.avgPct)}%).`);
    }
    if (rodaRec?.rodaVidaCompetenciasResult) {
      const r = rodaRec.rodaVidaCompetenciasResult;
      parts.push(
        `Roda das Competências com média ${r.competenceAverage.toFixed(1)}/10 e Roda da Vida em ${r.wheelAverage.toFixed(1)}/10.`
      );
    }
    if (parts.length === 0) {
      parts.push(
        `${user.name}${roleSnippet} possui ${tests.length} avaliação(ões) registrada(s) no Assessment COMET. Conclua o DISC para gerar automaticamente o resumo comportamental completo.`
      );
    }

    return {
      primaryDisc,
      bundle,
      lidRec,
      ieRec,
      permaRec,
      scarfRec,
      tkiRec,
      rodaRec,
      bigFiveRec,
      cvBio: parts.join(' '),
      totalTests: tests.length,
    };
  }, [tests, user.name, user.profissao]);

  const handleCopyBio = async () => {
    try {
      await navigator.clipboard.writeText(summary.cvBio);
    } catch {
      // ignore clipboard errors
    }
    setCopiedBio(true);
    setTimeout(() => setCopiedBio(false), 2200);
  };

  const handleDownloadHtml = () => {
    const discHtml = summary.primaryDisc
      ? `<div><strong>DISC:</strong> ${escapeHtml(T[summary.primaryDisc.primaryStyle].label)} · D:${Math.round(summary.primaryDisc.scores?.D || 0)}% I:${Math.round(summary.primaryDisc.scores?.I || 0)}% S:${Math.round(summary.primaryDisc.scores?.S || 0)}% C:${Math.round(summary.primaryDisc.scores?.C || 0)}%</div>`
      : '';
    const lidHtml = summary.bundle?.lideranca
      ? `<div><strong>Liderança (Northouse):</strong> ${escapeHtml(summary.bundle.lideranca.profileTitle)} — Média ${summary.bundle.lideranca.avgPct}%</div>`
      : '';
    const ieHtml = summary.bundle?.ie
      ? `<div><strong>Inteligência Emocional:</strong> ${Math.round(summary.bundle.ie.avgPct)}% (${escapeHtml(summary.bundle.ie.band)})</div>`
      : '';
    const tkiHtml = summary.bundle?.tki
      ? `<div><strong>Conflitos (TKI):</strong> ${escapeHtml(summary.bundle.tki.dominantMode)}</div>`
      : '';
    const scarfHtml = summary.bundle?.scarf
      ? `<div><strong>SCARF:</strong> ${escapeHtml(summary.bundle.scarf.top1)} · ${escapeHtml(summary.bundle.scarf.top2)}</div>`
      : '';
    const permaHtml = summary.bundle?.perma
      ? `<div><strong>PERMA:</strong> ${summary.bundle.perma.overall.toFixed(1)}</div>`
      : '';

    const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Perfil 360° — ${escapeHtml(user.name)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #f8fafc; }
  .sheet { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; }
  h1 { margin: 0 0 4px; font-size: 24px; }
  .sub { color: #64748b; font-size: 13px; margin-bottom: 20px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 18px 0; }
  .card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; font-size: 13px; background: #f8fafc; }
  .bio { background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 12px; padding: 16px; font-size: 13px; line-height: 1.6; }
  @media print { body { background: #fff; padding: 0; } .sheet { border: none; } }
</style>
</head>
<body>
  <div class="sheet">
    <h1>${escapeHtml(user.name)}</h1>
    <div class="sub">Meu Perfil 360° · ${escapeHtml(user.profissao || 'Assessment COMET')} · ${summary.totalTests} avaliação(ões) · ${new Date().toLocaleDateString('pt-BR')}</div>
    <div class="bio"><strong>Resumo para Currículo / LinkedIn</strong><br/>${escapeHtml(summary.cvBio)}</div>
    <div class="grid">
      ${discHtml ? `<div class="card">${discHtml}</div>` : ''}
      ${lidHtml ? `<div class="card">${lidHtml}</div>` : ''}
      ${ieHtml ? `<div class="card">${ieHtml}</div>` : ''}
      ${tkiHtml ? `<div class="card">${tkiHtml}</div>` : ''}
      ${scarfHtml ? `<div class="card">${scarfHtml}</div>` : ''}
      ${permaHtml ? `<div class="card">${permaHtml}</div>` : ''}
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Perfil-360-${(user.name || 'COMET').replace(/[^a-z0-9]+/gi, '_')}.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="fixed inset-0 z-[90] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-3xl w-full max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 style={{ fontFamily: FONT }} className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                Meu Perfil 360° — {user.name}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Síntese executiva em 1 página · {summary.totalTests} avaliação(ões) concluída(s)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corpo */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Resumo Compartilhável para Currículo / LinkedIn */}
          <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200 dark:border-indigo-800/70 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900 dark:text-indigo-200">
                <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Resumo Compartilhável para Currículo / LinkedIn</span>
              </div>
              <button
                type="button"
                onClick={handleCopyBio}
                className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedBio ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedBio ? 'Copiado!' : 'Copiar Resumo'}</span>
              </button>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed select-all">
              {summary.cvBio}
            </p>
          </div>

          {/* Grid com os principais indicadores reais */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {summary.primaryDisc && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    DISC — Comportamento
                  </span>
                  {onViewReport && (
                    <button
                      type="button"
                      onClick={() => onViewReport(summary.primaryDisc!)}
                      className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Abrir
                    </button>
                  )}
                </div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {T[summary.primaryDisc.primaryStyle].label} · {T[summary.primaryDisc.primaryStyle].tag}
                </div>
                <div className="flex items-center gap-2 font-mono text-xs font-bold">
                  {(['D', 'I', 'S', 'C'] as const).map((k) => (
                    <span key={k} style={{ color: T[k].hex }}>
                      {k}:{Math.round(summary.primaryDisc!.scores?.[k] || 0)}%
                    </span>
                  ))}
                </div>
              </div>
            )}

            {summary.bundle?.lideranca && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Liderança (Northouse)
                  </span>
                  {onViewReport && summary.lidRec && (
                    <button
                      type="button"
                      onClick={() => onViewReport(summary.lidRec!)}
                      className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      Abrir
                    </button>
                  )}
                </div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {summary.bundle.lideranca.profileTitle} · {summary.bundle.lideranca.avgPct}%
                </div>
                {summary.bundle.lideranca.topMacro && (
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                    Força: {summary.bundle.lideranca.topMacro.label} ({summary.bundle.lideranca.topMacro.percentage}%)
                  </div>
                )}
              </div>
            )}

            {summary.bundle?.ie && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Inteligência Emocional (IE)
                </span>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {Math.round(summary.bundle.ie.avgPct)}% · Faixa {summary.bundle.ie.band}
                </div>
              </div>
            )}

            {summary.bundle?.tki && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Gestão de Conflitos (TKI)
                </span>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {summary.bundle.tki.dominantMode}
                  {summary.bundle.tki.secondaryMode ? ` · ${summary.bundle.tki.secondaryMode}` : ''}
                </div>
              </div>
            )}

            {summary.bundle?.scarf && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Gatilhos Sociais (SCARF)
                </span>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {summary.bundle.scarf.top1} · {summary.bundle.scarf.top2}
                </div>
              </div>
            )}

            {summary.bundle?.perma && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Bem-estar (PERMA)
                </span>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Índice Geral: {summary.bundle.perma.overall.toFixed(1)}
                  {typeof summary.bundle.perma.who5Pct === 'number'
                    ? ` · WHO-5 ${Math.round(summary.bundle.perma.who5Pct)}%`
                    : ''}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2 bg-slate-50/70 dark:bg-slate-950/60">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer hover:bg-slate-50"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Baixar Página (HTML)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
