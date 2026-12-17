import React from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import {
  CompanyAnalyticsSnapshot,
} from '../../modules/interrelations/multiTestEnricher';
import { calcularMetricasEquipe } from '../../modules/interrelations/interrelationsLogic';
import {
  Printer,
  X,
  Users,
  Building2,
  GitFork,
  HeartPulse,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface CompanyExecutiveReportModalProps {
  companyName: string;
  cnpj?: string;
  analytics: CompanyAnalyticsSnapshot;
  allTests: CompletedTestRecord[];
  onClose: () => void;
}

export const CompanyExecutiveReportModal: React.FC<CompanyExecutiveReportModalProps> = ({
  companyName,
  cnpj,
  analytics,
  allTests,
  onClose,
}) => {
  const members = analytics.uniqueDiscMembers;
  const total = members.length || 1;
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  members.forEach((m) => {
    if (m.primaryStyle) counts[m.primaryStyle] = (counts[m.primaryStyle] || 0) + 1;
  });

  const interMetrics = members.length >= 2 ? calcularMetricasEquipe(members) : null;
  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:static print:bg-white print:p-0">
      <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl border border-slate-200 dark:border-slate-800 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl print:max-h-none print:border-0 print:shadow-none print:rounded-none">
        {/* Barra Superior de Ações (Oculta na impressão) */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 style={{ fontFamily: FONT }} className="text-base font-extrabold text-slate-900 dark:text-white">
                Resumo Executivo Corporativo
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Visão consolidada para Diretoria &amp; RH — pronta para impressão ou PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Salvar PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Corpo do Documento Executivo */}
        <div style={{ fontFamily: SANS }} className="p-6 sm:p-8 overflow-y-auto space-y-7 print:overflow-visible print:p-4">
          {/* Cabeçalho Institucional */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
                Assessment COMET · Dossiê Executivo de Equipe
              </div>
              <h1 style={{ fontFamily: FONT, color: NAVY }} className="text-2xl sm:text-3xl font-black dark:text-white mt-1">
                {companyName}
              </h1>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                {cnpj && <span>CNPJ: {cnpj}</span>}
                {cnpj && <span>·</span>}
                <span>Emitido em {today}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center shrink-0">
              <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Colaboradores</span>
                <span className="text-lg font-black font-mono text-slate-900 dark:text-white">
                  {analytics.totalUniqueCollaborators}
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Setores</span>
                <span className="text-lg font-black font-mono text-indigo-600 dark:text-indigo-400">
                  {analytics.departments.length}
                </span>
              </div>
              <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Avaliações</span>
                <span className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">
                  {allTests.length}
                </span>
              </div>
            </div>
          </div>

          {/* 1. Distribuição DISC da Empresa */}
          <div className="space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              <span>1. Distribuição Comportamental DISC ({members.length} colaboradores mapeados)</span>
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((st) => {
                const pct = Math.round((counts[st] / total) * 100);
                return (
                  <div
                    key={st}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-extrabold" style={{ color: T[st].hex }}>
                        {st} · {T[st].label}
                      </span>
                      <span className="text-xs font-mono font-black text-slate-900 dark:text-white">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-1.5">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, background: T[st].hex }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {counts[st]} {counts[st] === 1 ? 'pessoa' : 'pessoas'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Panorama por Setor / Departamento */}
          {analytics.departments.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-indigo-600" />
                <span>2. Comparativo por Setor / Departamento</span>
              </h2>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 px-4">Setor / Departamento</th>
                      <th className="py-2.5 px-3 text-center">Pessoas</th>
                      <th className="py-2.5 px-3 text-center">D</th>
                      <th className="py-2.5 px-3 text-center">I</th>
                      <th className="py-2.5 px-3 text-center">S</th>
                      <th className="py-2.5 px-3 text-center">C</th>
                      <th className="py-2.5 px-4 text-right">Predominância</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {analytics.departments.map((dept) => (
                      <tr key={dept.department}>
                        <td className="py-2.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                          {dept.department}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono font-bold">
                          {dept.count}
                        </td>
                        {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((st) => (
                          <td key={st} className="py-2.5 px-3 text-center font-mono text-slate-600 dark:text-slate-300">
                            {dept.percentages[st]}%
                          </td>
                        ))}
                        <td className="py-2.5 px-4 text-right font-bold" style={{ color: T[dept.dominantStyle].hex }}>
                          {dept.dominantStyle} · {T[dept.dominantStyle].label}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. Síntese de Interrelações & Gestão */}
          {interMetrics && (
            <div className="space-y-3">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <GitFork className="w-4 h-4 text-indigo-600" />
                <span>3. Dinâmica de Interrelações ({interMetrics.totalPossibleConnections} conexões)</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-2">
                  <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Principais Sinergias &amp; Recomendações</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {interMetrics.generalRecommendations.slice(0, 3).map((rec, i) => (
                      <li key={i}>• {rec}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/70 dark:border-rose-900/50 space-y-2">
                  <div className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Pares Prioritários para Alinhamento ({interMetrics.attentionPairs.length})</span>
                  </div>
                  {interMetrics.attentionPairs.length === 0 ? (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Nenhum par com alto risco de atrito confrontativo identificado no DISC atual.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {interMetrics.attentionPairs.slice(0, 4).map((p) => (
                        <li key={p.pairId}>
                          • <strong>{p.memberA.participantName}</strong> ({p.memberA.primaryStyle}) +{' '}
                          <strong>{p.memberB.participantName}</strong> ({p.memberB.primaryStyle})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. Clima e Riscos Psicossociais (se houver dados de PERMA / DERS / SCARF) */}
          <div className="space-y-3">
            <h2 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-rose-500" />
              <span>4. Indicadores de Clima &amp; Saúde Organizacional</span>
            </h2>
            {analytics.psychosocial.hasAnyData ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-500 uppercase text-[10px] mb-1">Bem-Estar PERMA</div>
                  <div className="text-xl font-black font-mono text-slate-900 dark:text-white">
                    {analytics.psychosocial.permaAvgWellbeing !== null
                      ? `${analytics.psychosocial.permaAvgWellbeing} / 10`
                      : 'Sem respostas'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {analytics.psychosocial.permaCount} avaliado(s)
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-500 uppercase text-[10px] mb-1">Desregulação DERS-36</div>
                  <div className="text-xl font-black font-mono text-slate-900 dark:text-white">
                    {analytics.psychosocial.dersAvgDysregulationPct !== null
                      ? `${analytics.psychosocial.dersAvgDysregulationPct}%`
                      : 'Sem respostas'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {analytics.psychosocial.dersCount} avaliado(s)
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                  <div className="font-bold text-slate-500 uppercase text-[10px] mb-1">Principal Fator SCARF</div>
                  <div className="text-base font-black text-slate-900 dark:text-white">
                    {analytics.psychosocial.scarfTopDomains[0]?.label || 'Sem respostas'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {analytics.psychosocial.scarfCount} avaliado(s)
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                Empresa operando com base DISC. Para incluir telemetria coletiva de bem-estar, estresse e segurança psicológica neste resumo, envie os testes <strong>PERMA</strong>, <strong>DERS-36</strong> ou <strong>SCARF</strong> aos colaboradores na aba <strong>Testes e Links</strong>.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
