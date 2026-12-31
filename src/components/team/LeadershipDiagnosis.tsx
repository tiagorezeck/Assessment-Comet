import React, { useMemo, useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { DiscStyle } from '../../types/disc';
import { FONT, NAVY, SANS, T } from '../../data/discData';
import { extractUniqueDiscMembersAndBundles } from '../../modules/interrelations/multiTestEnricher';
import {
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  UserCheck,
  CheckCircle2,
  XCircle,
  Crown,
  Compass,
  ExternalLink,
  Clock,
  Link2,
} from 'lucide-react';

interface LeadershipDiagnosisProps {
  members: CompletedTestRecord[];
  allCompanyTests?: CompletedTestRecord[];
  onViewReport?: (record: CompletedTestRecord) => void;
  onOpenTestsLinks?: () => void;
}

const VALID_DISC_STYLES = new Set<DiscStyle>(['D', 'I', 'S', 'C']);

function normalizeDiscStyle(raw?: string | null): DiscStyle | null {
  const upper = String(raw || '').trim().toUpperCase();
  return VALID_DISC_STYLES.has(upper as DiscStyle) ? (upper as DiscStyle) : null;
}

function isLeadershipRecord(rec: CompletedTestRecord): boolean {
  return (
    (rec.testType === 'competencia_lideranca' ||
      rec.testType === 'competencia-lideranca' ||
      rec.testType === 'lideranca') &&
    Boolean(rec.liderancaResult)
  );
}

function normalizePersonName(name?: string | null): string {
  return String(name || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const LeadershipDiagnosis: React.FC<LeadershipDiagnosisProps> = ({
  members,
  allCompanyTests,
  onViewReport,
  onOpenTestsLinks,
}) => {
  const safeMembers = Array.isArray(members)
    ? members
        .map((m) => {
          const style = normalizeDiscStyle(m?.primaryStyle);
          if (!m || !style) return null;
          return { ...m, primaryStyle: style };
        })
        .filter((m): m is CompletedTestRecord & { primaryStyle: DiscStyle } => Boolean(m))
    : [];

  const sourcePool = useMemo(
    () => (Array.isArray(allCompanyTests) && allCompanyTests.length > 0 ? allCompanyTests : safeMembers),
    [allCompanyTests, safeMembers]
  );

  const { bundleMap } = useMemo(
    () => extractUniqueDiscMembersAndBundles(sourcePool),
    [sourcePool]
  );

  const leadershipRecordByMemberId = useMemo(() => {
    const map = new Map<string, CompletedTestRecord>();
    const lidRecs = sourcePool
      .filter(isLeadershipRecord)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

    safeMembers.forEach((m) => {
      const mEmail = (m.participantEmail || '').trim().toLowerCase();
      const mName = normalizePersonName(m.participantName);
      const found = lidRecs.find((r) => {
        if (m.participantId && r.participantId && m.participantId === r.participantId) return true;
        const rEmail = (r.participantEmail || '').trim().toLowerCase();
        if (mEmail && rEmail && mEmail === rEmail) return true;
        if (mName && normalizePersonName(r.participantName) === mName) return true;
        return false;
      });
      if (found) map.set(m.id, found);
    });
    return map;
  }, [sourcePool, safeMembers]);

  // Let user designate the leader or default to first member with D or first member
  const defaultLeader =
    safeMembers.find((m) => m.primaryStyle === 'D') || safeMembers[0];
  const [selectedLeaderId, setSelectedLeaderId] = useState<string>(
    defaultLeader?.id || ''
  );

  if (safeMembers.length === 0 || !defaultLeader) {
    return (
      <div
        style={{ fontFamily: SANS }}
        className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-8 sm:p-10 shadow-sm border border-slate-200/80 dark:border-slate-800 text-center space-y-3"
      >
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/70 flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
          <Crown className="w-6 h-6" />
        </div>
        <h3 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white">
          Diagnóstico Estratégico da Liderança
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          Nenhuma avaliação DISC concluída foi encontrada nesta seleção ainda. Envie um link do teste DISC em{' '}
          <strong className="text-slate-700 dark:text-slate-200">Links de Testes</strong> ou selecione outra empresa/instituição acima para visualizar o fit da liderança.
        </p>
      </div>
    );
  }

  const leader = safeMembers.find((m) => m.id === selectedLeaderId) || defaultLeader;
  const leaderStyle: DiscStyle = leader.primaryStyle;
  const leaderName = leader.participantName || 'Líder';
  const leaderBundle = bundleMap.get(leader.id);
  const leaderNorthouse = leaderBundle?.lideranca;
  const leaderNorthouseRecord = leadershipRecordByMemberId.get(leader.id);
  const membersWithNorthouse = safeMembers.filter((m) => Boolean(bundleMap.get(m.id)?.lideranca));

  // Calculate percentage of each style in the team
  const counts: Record<DiscStyle, number> = { D: 0, I: 0, S: 0, C: 0 };
  safeMembers.forEach((m) => {
    counts[m.primaryStyle] = (counts[m.primaryStyle] || 0) + 1;
  });

  const total = safeMembers.length || 1;
  const pD = Math.round((counts.D / total) * 100);
  const pI = Math.round((counts.I / total) * 100);
  const pS = Math.round((counts.S / total) * 100);
  const pC = Math.round((counts.C / total) * 100);

  const leaderSupplementsTeam = (counts[leaderStyle] / total) <= 0.35;

  // 4 Dimensões Estratégicas DISC com foco nos arquétipos oficiais (D - Executor, I - Comunicador, S - Planejador, C - Analista)
  const teamDimensions = [
    {
      style: 'D' as DiscStyle,
      nome: 'Dominância (D) · O Executor',
      papel: 'Decisão, Assertividade & Velocidade',
      count: counts.D,
      pct: pD,
      isLeaderDim: leaderStyle === 'D',
      status: leaderStyle === 'D' ? 'forca_lideranca' : counts.D >= 1 ? 'forca_time' : 'lacuna_critica',
      diagnostico: {
        forca_lideranca: `Como o líder (${leaderName}) é o Executor (D), a gestão destaca-se pela praticidade, foco total na execução, agilidade nas decisões e busca implacável por resultados rápidos e diretos.`,
        forca_time: `A liderança possui outro perfil, mas a equipe conta com ${counts.D} Executor(es) (D), garantindo tração e ímpeto prático nas entregas.`,
        lacuna_critica: `Alerta de Fraqueza: Ausência de perfil Executor (D) na liderança e no time. Risco de lentidão em escolhas cruciais, excesso de deliberação sem ação e falta de cobrança firme de prazos.`,
      },
      leaderImpact:
        leaderStyle === 'D'
          ? `Liderança do Executor (D): Lidera com praticidade, foco na execução e resultados rápidos. Deve ter cuidado para não atropelar detalhes ou sobrecarregar a equipe com exigência excessiva.`
          : counts.D === 0
          ? `Lacuna Crítica em D: É recomendável instituir marcos e metas de curtíssimo prazo para compensar a ausência do perfil Executor.`
          : `O líder conta com os executores D da equipe para imprimir velocidade e foco em resultados.`,
    },
    {
      style: 'I' as DiscStyle,
      nome: 'Influência (I) · O Comunicador',
      papel: 'Comunicação, Engajamento & Conexão',
      count: counts.I,
      pct: pI,
      isLeaderDim: leaderStyle === 'I',
      status: leaderStyle === 'I' ? 'forca_lideranca' : counts.I >= 1 ? 'forca_time' : 'lacuna_critica',
      diagnostico: {
        forca_lideranca: `Como o líder (${leaderName}) é o Comunicador (I), a equipe é liderada com inspiração, entusiasmo contagiante, articulação magnética e forte engajamento humano.`,
        forca_time: `O líder possui outro perfil, mas o time conta com ${counts.I} Comunicador(es) (I), mantendo o clima inspirador e a conexão empática com clientes e parceiros.`,
        lacuna_critica: `Lacuna de Influência (I): Risco de reuniões frias, comunicação puramente transacional e baixa motivação espontânea.`,
      },
      leaderImpact:
        leaderStyle === 'I'
          ? `Liderança do Comunicador (I): Lidera inspirando pela visão e empatia contagiante. Deve garantir checkpoints e métodos estruturados para que as ideias virem entregas consistentes.`
          : counts.I === 0
          ? `Lacuna Crítica em I: É fundamental criar rituais de reconhecimento e incentivo positivo para engajar o time.`
          : `O líder conta com os comunicadores I da equipe para disseminar a visão e engajar as pessoas.`,
    },
    {
      style: 'S' as DiscStyle,
      nome: 'Estabilidade (S) · O Planejador',
      papel: 'Constância, Sustentação & Retenção',
      count: counts.S,
      pct: pS,
      isLeaderDim: leaderStyle === 'S',
      status: leaderStyle === 'S' ? 'forca_lideranca' : counts.S >= 1 ? 'forca_time' : 'lacuna_critica',
      diagnostico: {
        forca_lideranca: `Como o líder (${leaderName}) é o Planejador (S), a equipe é conduzida com serenidade, lealdade inabalável e empatia, apoiando-se em planejamentos bem construídos, motivação e incentivo humano contínuo.`,
        forca_time: `O líder conduz de forma dinâmica, e o time conta com ${counts.S} Planejador(es) (S) para assegurar a constância operacional e a retenção de talentos.`,
        lacuna_critica: `Lacuna de Estabilidade (S): Risco de ritmo estressante contínuo sem consolidação, alta rotatividade e falta de suporte humanizado.`,
      },
      leaderImpact:
        leaderStyle === 'S'
          ? `Liderança do Planejador (S): Lidera com serenidade, lealdade, planejamentos bem construídos, motivação e incentivo contínuo. Deve exercitar a assertividade em cobranças de prazos críticos.`
          : counts.S === 0
          ? `Lacuna Crítica em S: O time carece de suporte reflexivo. Insira momentos de pausa para consolidação de processos.`
          : `O líder conta com os planejadores S da equipe para estruturar a constância e estabilizar os fluxos.`,
    },
    {
      style: 'C' as DiscStyle,
      nome: 'Conformidade (C) · O Analista',
      papel: 'Qualidade, Método & Rigor Técnico',
      count: counts.C,
      pct: pC,
      isLeaderDim: leaderStyle === 'C',
      status: leaderStyle === 'C' ? 'forca_lideranca' : counts.C >= 1 ? 'forca_time' : 'lacuna_critica',
      diagnostico: {
        forca_lideranca: `Como o líder (${leaderName}) é o Analista (C), a gestão destaca-se pelo rigor técnico impecável, métodos estruturados, análises precisas e excelência orientada a dados.`,
        forca_time: `O time conta com ${counts.C} Analista(s) (C) para auditar a qualidade e proteger os projetos contra erros operacionais.`,
        lacuna_critica: `Alerta Crítico de Conformidade (C): Baixa presença de rigor técnico e métodos formais. Risco de retrabalho, prazos perdidos por falta de validação e desatenção a detalhes críticos.`,
      },
      leaderImpact:
        leaderStyle === 'C'
          ? `Liderança do Analista (C): Lidera com rigor técnico, análises precisas, métodos estruturados e excelência orientada a dados. Deve demonstrar calor humano para não paralisar a equipe com perfeccionismo excessivo.`
          : counts.C === 0
          ? `Lacuna Crítica em C: É fundamental instituir checklists de validação de qualidade antes de qualquer entrega final.`
          : `O líder conta com os analistas C da equipe para assegurar a conformidade e a precisão técnica.`,
    },
  ];

  return (
    <div style={{ fontFamily: SANS }} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            Diagnóstico Estratégico da Liderança
          </div>
          <h3 style={{ fontFamily: FONT }} className="text-xl sm:text-2xl font-bold mt-1 text-slate-900 dark:text-white">
            Fit do Líder & Diagnóstico de Riscos da Equipe
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Avalie a força e o estilo de liderança dos arquétipos DISC (Executor, Comunicador, Planejador, Analista)
          </p>
        </div>

        {/* Seletor de Líder da Equipe */}
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-2xl border border-slate-200 dark:border-slate-700">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider pl-1">
            Líder Avaliado:
          </span>
          <select
            value={leader.id}
            onChange={(e) => setSelectedLeaderId(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-slate-900 cursor-pointer"
          >
            {safeMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.participantName || 'Participante'} ({m.primaryStyle} · {T[m.primaryStyle].tag})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Barra Rápida de Seleção: Todos os Membros podem ser avaliados como Líderes */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 custom-scrollbar">
        <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0 mr-1">
          Simular Liderança:
        </span>
        {safeMembers.map((m) => {
          const isSel = m.id === leader.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedLeaderId(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 border ${
                isSel
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <span
                style={{ background: isSel ? 'rgba(255,255,255,0.3)' : T[m.primaryStyle].hex }}
                className="w-4 h-4 rounded-full text-white text-[9px] font-black flex items-center justify-center shrink-0"
              >
                {m.primaryStyle}
              </span>
              <span>{m.participantName || 'Participante'} ({T[m.primaryStyle].tag})</span>
            </button>
          );
        })}
      </div>

      {/* Card de Análise de Fit do Líder com o Time */}
      {leader && (
        <div className="p-5 sm:p-6 rounded-2xl bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-md border border-indigo-900/50">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div
                style={{ background: T[leader.primaryStyle].hex }}
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-md shrink-0 border border-white/20"
              >
                {leader.primaryStyle}
              </div>
              <div>
                <div className="text-xs text-slate-300">
                  Líder Avaliado:{' '}
                  <strong className="text-white text-base font-bold">{leader.participantName}</strong>
                  <span className="text-amber-300 font-bold ml-2">({T[leader.primaryStyle].tag})</span>
                  {leader.department && (
                    <span className="text-slate-400 font-normal ml-1">· {leader.department}</span>
                  )}
                </div>
                <div className="text-xs font-bold mt-0.5" style={{ color: '#FDE047' }}>
                  Estilo Predominante: {T[leader.primaryStyle].label}
                </div>
              </div>
            </div>

            <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/15 text-xs">
              Fit com a Equipe:{' '}
              {leaderSupplementsTeam ? (
                <span className="text-emerald-300 font-bold">Excelente Complementaridade ✓</span>
              ) : (
                <span className="text-amber-300 font-bold">Perfil Homogêneo com o Time ⚠️</span>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 text-xs text-slate-200 leading-relaxed">
            {leaderStyle === 'D' && (
              <span>
                <strong>Liderança do Executor (D):</strong> Lidera com extrema praticidade, focado na execução e em resultados rápidos e diretos. Deve ter cuidado para não atropelar processos ou sobrecarregar a equipe com exigência excessiva.
              </span>
            )}
            {leaderStyle === 'I' && (
              <span>
                <strong>Liderança do Comunicador (I):</strong> Lidera inspirando pelo entusiasmo e comunicação magnética. Deve garantir processos de acompanhamento e checkpoints rigorosos para que as ideias virem entregas.
              </span>
            )}
            {leaderStyle === 'S' && (
              <span>
                <strong>Liderança do Planejador (S):</strong> Lidera com serenidade, lealdade e empatia, apoiando-se em planejamentos bem construídos, motivação e incentivo contínuo. Deve exercitar a assertividade em cobranças de prazos críticos.
              </span>
            )}
            {leaderStyle === 'C' && (
              <span>
                <strong>Liderança do Analista (C):</strong> Lidera com rigor técnico, análises precisas, métodos estruturados e excelência orientada a dados. Deve demonstrar maior calor humano para não paralisar o time com perfeccionismo.
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── LIDERANÇA — PERFIL DE COMPETÊNCIAS (6 MACRO-ÁREAS NORTHOUSE) ── */}
      {leader && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
                <Compass className="w-4.5 h-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Liderança — Perfil de Competências (Northouse)
                  </h4>
                  {leaderNorthouse ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                      <CheckCircle2 className="w-3 h-3" />
                      Avaliação concluída
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                      <Clock className="w-3 h-3" />
                      Pendente: Liderança
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Complementa o DISC avaliando 6 macro-áreas práticas de gestão de {leaderName}. ({membersWithNorthouse.length} de {safeMembers.length} colaboradores avaliados)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {leaderNorthouse && leaderNorthouseRecord && onViewReport && (
                <button
                  type="button"
                  onClick={() => onViewReport(leaderNorthouseRecord)}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Abrir Relatório de Liderança</span>
                </button>
              )}
              {!leaderNorthouse && onOpenTestsLinks && (
                <button
                  type="button"
                  onClick={onOpenTestsLinks}
                  className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Enviar Link de Liderança</span>
                </button>
              )}
            </div>
          </div>

          {leaderNorthouse ? (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Perfil Predominante
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5 truncate" title={leaderNorthouse.profileTitle}>
                    {leaderNorthouse.profileTitle}
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Média Geral das Competências
                  </div>
                  <div className="text-lg font-black text-indigo-600 dark:text-indigo-400 tabular-nums mt-0.5">
                    {leaderNorthouse.avgPct}%
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200 dark:border-slate-800">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Destaque × Prioridade
                  </div>
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 mt-0.5 leading-snug">
                    {leaderNorthouse.topMacro ? (
                      <span className="text-emerald-700 dark:text-emerald-400">
                        ↑ {leaderNorthouse.topMacro.label} ({leaderNorthouse.topMacro.percentage}%)
                      </span>
                    ) : '—'}
                    {leaderNorthouse.lowestMacro && (
                      <span className="block text-amber-700 dark:text-amber-400">
                        ↓ {leaderNorthouse.lowestMacro.label} ({leaderNorthouse.lowestMacro.percentage}%)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {leaderNorthouse.macroAreas.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {leaderNorthouse.macroAreas.map((macro) => {
                    const barColor =
                      macro.percentage >= 75
                        ? '#10B981'
                        : macro.percentage >= 55
                        ? '#6366F1'
                        : '#F59E0B';
                    return (
                      <div
                        key={macro.key}
                        className="bg-white dark:bg-slate-900 rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-800 dark:text-slate-100 truncate" title={macro.label}>
                            {macro.shortLabel || macro.label}
                          </span>
                          <span className="font-black font-mono tabular-nums" style={{ color: barColor }}>
                            {macro.percentage}%
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(4, Math.min(100, macro.percentage))}%`, backgroundColor: barColor }}
                          />
                        </div>
                        {macro.levelLabel && (
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {macro.levelLabel}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 rounded-xl p-3.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
              <strong>{leaderName}</strong> ainda não realizou o teste <strong>Liderança — Perfil de Competências</strong>. Enquanto o DISC mostra o estilo comportamental natural, este diagnóstico aprofunda 6 frentes práticas: <em>Conceito & Habilidades, Estilo Situacional, Relações (LMX), Visão & Autenticidade, Serviço & Adaptação</em> e <em>Inclusão & Vieses</em>.
            </div>
          )}

          {/* Lista compacta da aderência em Liderança por colaborador */}
          {safeMembers.length > 1 && (
            <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Panorama de Liderança na Seleção ({membersWithNorthouse.length}/{safeMembers.length} concluídos)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {safeMembers.map((m) => {
                  const lid = bundleMap.get(m.id)?.lideranca;
                  const isSel = m.id === leader.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedLeaderId(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSel
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : lid
                          ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-emerald-300 dark:border-emerald-800 hover:border-emerald-500'
                          : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      <span className="truncate max-w-[130px]">{m.participantName}</span>
                      {lid ? (
                        <span className={`font-mono text-[10px] font-bold ${isSel ? 'text-indigo-100' : 'text-emerald-600 dark:text-emerald-400'}`}>
                          {lid.avgPct}%
                        </span>
                      ) : (
                        <span className={`text-[10px] ${isSel ? 'text-amber-200' : 'text-amber-600 dark:text-amber-400'}`}>
                          Pendente
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid das 4 Dimensões Estratégicas DISC — Arquétipos Oficiais */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <span>Diagnóstico dos Arquétipos DISC na Equipe</span>
          </h4>
          <span className="text-[11px] text-slate-400">
            D (Executor) · I (Comunicador) · S (Planejador) · C (Analista)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {teamDimensions.map((dim) => {
            const isForcaLider = dim.status === 'forca_lideranca';
            const isForcaTime = dim.status === 'forca_time';
            const isLacuna = dim.status === 'lacuna_critica';
            const styleColor = T[dim.style].hex;

            const cardBgClass = isForcaLider
              ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 shadow-xs'
              : isForcaTime
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 shadow-2xs'
              : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 shadow-2xs';

            const badgeBg = isForcaLider
              ? 'bg-indigo-600 text-white border-indigo-500 shadow-xs'
              : isForcaTime
              ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700'
              : 'bg-rose-100 text-rose-900 dark:bg-rose-900/70 dark:text-rose-200 border-rose-300 dark:border-rose-700';

            const badgeLabel = isForcaLider
              ? `👑 Força da Liderança (${dim.style})`
              : isForcaTime
              ? `✓ Sustentado pelo Time (${dim.count} pess.)`
              : `⚠️ Lacuna / Fraqueza Crítica`;

            return (
              <div
                key={dim.style}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${cardBgClass}`}
              >
                <div>
                  {/* Top Bar do Card */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        style={{ background: styleColor }}
                        className="w-6 h-6 rounded-lg text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs"
                      >
                        {dim.style}
                      </span>
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {dim.nome}
                      </span>
                    </div>

                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badgeBg}`}
                    >
                      {badgeLabel}
                    </span>
                  </div>

                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    {dim.papel} · <strong className="text-slate-700 dark:text-slate-200">{dim.count} de {total} colaboradores ({dim.pct}%)</strong>
                  </div>

                  {/* Texto de Diagnóstico de Força / Fraqueza */}
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                    {isForcaLider && dim.diagnostico.forca_lideranca}
                    {isForcaTime && dim.diagnostico.forca_time}
                    {isLacuna && dim.diagnostico.lacuna_critica}
                  </p>
                </div>

                {/* Caixa de Impacto do Líder Selecionado */}
                <div className="pt-2.5 border-t border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-snug bg-white/70 dark:bg-slate-900/70 p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
                  <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                    Força / Fraqueza do Líder ({leaderName}):
                  </span>
                  <span>{dim.leaderImpact}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dica de Ouro para a Gestão */}
      <div className="bg-sky-50/80 dark:bg-sky-950/40 rounded-2xl p-5 border border-sky-200 dark:border-sky-800 text-sky-950 dark:text-sky-200 shadow-2xs">
        <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-sky-900 dark:text-sky-300 mb-1.5">
          <Lightbulb className="w-4 h-4 text-amber-500" />
          <span>Dica de Ouro para a Gestão de Equipes:</span>
        </div>
        <p className="text-xs sm:text-[13px] text-sky-900/90 dark:text-sky-200/90 leading-relaxed font-medium">
          Equipes de alta performance não são homogêneas — elas possuem <strong>diversidade intencional</strong>: com{' '}
          <strong style={{ color: T.D.hex }}>D (Executor)</strong>,{' '}
          <strong style={{ color: T.I.hex }}>I (Comunicador)</strong>,{' '}
          <strong style={{ color: T.S.hex }}>S (Planejador)</strong> e{' '}
          <strong style={{ color: T.C.hex }}>C (Analista)</strong>. O papel do líder é orquestrar esses arquétipos sem anular nenhuma polaridade.
        </p>
      </div>
    </div>
  );
};
