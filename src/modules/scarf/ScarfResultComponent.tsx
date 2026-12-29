import React, { useState } from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  SCARF_DOMAINS,
  SCARF_ORDER,
  SCARF_TOTAL,
  ScarfDomain,
  ScarfScores,
  SituationAnalysis,
  getScarfPairing,
  getDomainTier,
  getDomainTierData,
  getSocialSensitivityCard,
} from './scarfData';
import { ScarfResponseData } from './types';
import {
  Brain,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Award,
  BarChart3,
  Layers,
  Orbit,
  Users,
  Briefcase,
  BookOpen,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../components/report-standard';

interface ScarfResultComponentProps {
  data: ScarfResponseData;
  onBackToComet?: () => void;
  onRetake?: () => void;
}

export const ScarfResultComponent: React.FC<ScarfResultComponentProps> = ({
  data,
  onBackToComet,
  onRetake,
}) => {
  const [activeTab, setActiveTab] = useState<
    'geral' | 'diagnostico' | 'sensibilidade' | 'combinacao' | 'situacoes' | 'manual'
  >('geral');

  const scores: ScarfScores = data.scores ?? {
    status: 0,
    certeza: 0,
    autonomia: 0,
    relacionamento: 0,
    justica: 0,
  };

  const ranking: ScarfDomain[] =
    data.ranking && data.ranking.length === 5
      ? data.ranking
      : [...SCARF_ORDER].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));

  const top1 = ranking[0];
  const top2 = ranking[1];
  const bottom = ranking[ranking.length - 1];
  const pairing = getScarfPairing(top1, top2);

  const radarData = SCARF_ORDER.map((d) => ({
    subject: SCARF_DOMAINS[d].label,
    A: scores[d] ?? 0,
    fullMark: SCARF_TOTAL,
  }));

  const barData = ranking.map((d) => ({
    name: SCARF_DOMAINS[d].label,
    Pontos: scores[d] ?? 0,
    Porcentagem: Math.round(((scores[d] ?? 0) / SCARF_TOTAL) * 100),
    color: SCARF_DOMAINS[d].color,
  }));

  const createdAt = data.created_at
    ? new Date(data.created_at).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

  const sections: StandardReportSection[] = [
    {
      id: 'geral',
      orderLabel: '01',
      label: 'Visão Geral',
      title: 'Visão Geral e Mapeamento Geométrico SCARF',
      subtitle: 'Distribuição neural nos 5 domínios de ameaça e recompensa social',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#3B82F6',
      render: ({ isDark }) => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico Radar SCARF */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col items-center justify-between">
              <div className="w-full">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-0.5">
                  Mapeamento Geométrico SCARF
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  Equilíbrio neural entre os 5 domínios sociais
                </p>
              </div>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} outerRadius="58%" margin={{ top: 14, right: 16, bottom: 14, left: 16 }}>
                    <PolarGrid
                      stroke={isDark ? '#334155' : '#cbd5e1'}
                      strokeDasharray="3 3"
                    />
                    <PolarAngleAxis
                      dataKey="subject"
                      tickLine={false}
                      tick={{
                        fill: isDark ? '#cbd5e1' : '#334155',
                        fontSize: 10,
                        fontWeight: 700,
                      }}
                    />
                    <PolarRadiusAxis angle={30} domain={[0, SCARF_TOTAL]} tick={false} />
                    <Radar
                      name="SCARF"
                      dataKey="A"
                      stroke="#2563EB"
                      fill="#3B82F6"
                      fillOpacity={0.4}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                Formas com pontas alongadas destacam alta reatividade a gatilhos específicos.
              </p>
            </div>

            {/* Gráfico de Barras Comparativo */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-0.5">
                  Distribuição de Pontos e Peso Relativo
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Total de 30 escolhas comportamentais registradas
                </p>
                <div className="h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} layout="vertical" barSize={18}>
                      <XAxis
                        type="number"
                        domain={[0, SCARF_TOTAL]}
                        tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#475569' }}
                      />
                      <YAxis
                        dataKey="name"
                        type="category"
                        width={105}
                        tick={{
                          fontSize: 11,
                          fill: isDark ? '#e2e8f0' : '#1e293b',
                          fontWeight: 600,
                        }}
                      />
                      <Tooltip
                        formatter={(value: unknown, name: unknown) => [
                          `${value} pontos (${Math.round((Number(value) / SCARF_TOTAL) * 100)}%)`,
                          String(name ?? ''),
                        ]}
                        contentStyle={{
                          backgroundColor: isDark ? '#0f172a' : '#ffffff',
                          border: isDark ? '1px solid #334155' : '1px solid #cbd5e1',
                          borderRadius: '12px',
                          color: isDark ? '#f8fafc' : '#0f172a',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="Pontos" radius={[0, 8, 8, 0]}>
                        {barData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color || '#3B82F6'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Média equilibrada: 6 pontos por domínio (20%)</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">
                  Total: 30 pontos
                </span>
              </div>
            </div>
          </div>

          {/* Hierarquia Completa dos 5 Domínios */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Hierarquia Completa dos Domínios SCARF
            </h3>
            <div className="space-y-3">
              {ranking.map((domain, index) => {
                const meta = SCARF_DOMAINS[domain];
                const score = scores[domain] ?? 0;
                const pct = Math.round((score / SCARF_TOTAL) * 100);
                return (
                  <div
                    key={domain}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                          #{index + 1}
                        </span>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {meta.label}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          ({meta.en})
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{meta.summary}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span
                          className="text-2xl font-black font-mono tabular-nums"
                          style={{ color: meta.color }}
                        >
                          {pct}%
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                          {score} de {SCARF_TOTAL}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dominância Principal e Neutra */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-3">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: SCARF_DOMAINS[top1].color }}
                />
                <span className="text-xs uppercase font-extrabold text-slate-500 dark:text-slate-400">
                  Principal Gatilho (Top 1)
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {SCARF_DOMAINS[top1].label}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {SCARF_DOMAINS[top1].description[0]}
              </p>
              <div className="text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3.5 rounded-xl text-slate-700 dark:text-slate-200">
                <strong className="text-blue-600 dark:text-blue-400">Foco de atenção:</strong>{' '}
                {SCARF_DOMAINS[top1].tip}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-3">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: SCARF_DOMAINS[bottom].color }}
                />
                <span className="text-xs uppercase font-extrabold text-slate-500 dark:text-slate-400">
                  Menor Gatilho (Neutro)
                </span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {SCARF_DOMAINS[bottom].label}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Esta área gera menos oscilação emocional imediata em suas decisões. Você
                raramente se sente na defensiva quando{' '}
                {SCARF_DOMAINS[bottom].label.toLowerCase()} é desafiado.
              </p>
              <div className="text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3.5 rounded-xl text-slate-700 dark:text-slate-200">
                <strong className="text-amber-600 dark:text-amber-400">
                  Atenção com a equipe:
                </strong>{' '}
                Lembre-se de que outros colegas podem ter{' '}
                {SCARF_DOMAINS[bottom].label.toLowerCase()} como prioridade inegociável.
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'diagnostico',
      orderLabel: '02',
      label: 'Domínios',
      title: 'Diagnóstico Textual dos 5 Domínios SCARF',
      subtitle: 'Análise individualizada em 3 faixas de sensibilidade neural',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#2563EB',
      render: () => (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                Avaliação Neurocientífica Aprofundada
              </span>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                Diagnóstico Textual dos 5 Domínios SCARF
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Análise individualizada baseada na pontuação exata obtida por {data.name},
                categorizada em 3 faixas de sensibilidade neural segundo o modelo de David
                Rock (NeuroLeadership Institute):
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              <div className="p-4 rounded-2xl border border-emerald-300 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    Nível Alto
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-100">
                    ≥ 70%
                  </span>
                </div>
                <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                  Gatilho Primário / Alta Sensibilidade
                </h4>
                <p className="text-[11px] text-emerald-900 dark:text-emerald-300 leading-relaxed">
                  Motor principal de engajamento e motivação. Gera grande prazer e
                  produtividade quando atendido, mas aciona forte alarme de ameaça quando
                  violado.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-blue-300 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-950/20 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-blue-800 dark:text-blue-300">
                    Nível Médio
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-200 dark:bg-blue-900 text-blue-900 dark:text-blue-100">
                    50% a 69%
                  </span>
                </div>
                <h4 className="text-xs font-bold text-blue-950 dark:text-blue-200">
                  Zona Neutra / Equilíbrio Situacional
                </h4>
                <p className="text-[11px] text-blue-900 dark:text-blue-300 leading-relaxed">
                  Flexibilidade e resiliência contextual. O fator é apreciado, porém sua
                  oscilação passageira não causa desengajamento paralisante.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-amber-300 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    Nível Baixo
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100">
                    &lt; 50%
                  </span>
                </div>
                <h4 className="text-xs font-bold text-amber-950 dark:text-amber-200">
                  Baixa Sensibilidade / Ponto Cego
                </h4>
                <p className="text-[11px] text-amber-900 dark:text-amber-300 leading-relaxed">
                  Indica autonomia pessoal à falta desse fator, exigindo atenção redobrada
                  para não negligenciar essa necessidade nos pares e liderados.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {ranking.map((domain, index) => {
              const meta = SCARF_DOMAINS[domain];
              const score = scores[domain] ?? 0;
              const pct = Math.round((score / SCARF_TOTAL) * 100);
              const tier = getDomainTier(pct);
              const tierData = getDomainTierData(domain, pct);

              const tierBadgeConfig = {
                alto: {
                  badge:
                    'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
                  dot: 'bg-emerald-500',
                  label: 'Nível Alto (≥ 70%) · Gatilho Primário',
                },
                medio: {
                  badge:
                    'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800',
                  dot: 'bg-blue-500',
                  label: 'Nível Médio (50% a 69%) · Zona Neutra',
                },
                baixo: {
                  badge:
                    'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800',
                  dot: 'bg-amber-500',
                  label: 'Nível Baixo (< 50%) · Atenção ao Ponto Cego',
                },
              }[tier];

              return (
                <div
                  key={domain}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
                >
                  <div className="p-6 sm:p-7 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/70 dark:bg-slate-800/30">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white text-base shadow-sm shrink-0"
                        style={{ backgroundColor: meta.color }}
                      >
                        #{index + 1}
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                          <span>{meta.label}</span>
                          <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                            ({meta.en})
                          </span>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {meta.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${tierBadgeConfig.badge}`}
                      >
                        <span className={`w-2 h-2 rounded-full ${tierBadgeConfig.dot}`} />
                        <span>{tierBadgeConfig.label}</span>
                      </span>
                      <div className="text-right">
                        <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 sm:p-7 space-y-5">
                    <div className="space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-blue-500" />
                        <span>Análise Neurofuncional</span>
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {tierData.neuroAnalysis}
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 pt-2">
                      <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 space-y-1.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          <span>Comportamento Típico no Dia a Dia</span>
                        </h4>
                        <p className="text-xs text-blue-950 dark:text-blue-200 leading-relaxed">
                          {tierData.dailyBehavior}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 space-y-1.5">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Ponto Cego &amp; Risco Situacional</span>
                        </h4>
                        <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed">
                          {tierData.blindspotOrRisk}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        <span>Diretrizes de Liderança e Autodesenvolvimento</span>
                      </h4>
                      <div className="grid sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                            Para você mesmo:
                          </span>
                          <p className="text-slate-600 dark:text-slate-300">
                            {tierData.leadershipAction.forSelf}
                          </p>
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                            Para gestores e pares:
                          </span>
                          <p className="text-slate-600 dark:text-slate-300">
                            {tierData.leadershipAction.forLeaderAndPeers}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'sensibilidade',
      orderLabel: '03',
      label: 'Sensibilidade Social',
      title: 'Mapa de Constelação Social e Dimensões',
      subtitle: 'Órbitas de reatividade gravitacional e potenciais por fator',
      icon: <Orbit className="w-4 h-4" />,
      accentColor: '#F26522',
      render: ({ isDark }) => {
        const sortedByPct = [...SCARF_ORDER]
          .map((d) => {
            const sc = scores[d] ?? 0;
            const p = Math.round((sc / SCARF_TOTAL) * 100);
            return {
              domain: d,
              score: sc,
              pct: p,
              tier: getDomainTier(p),
              card: getSocialSensitivityCard(d, p),
            };
          })
          .sort((a, b) => b.pct - a.pct);

        const highOrbit = sortedByPct.filter((x) => x.tier === 'alto');
        const midOrbit = sortedByPct.filter((x) => x.tier === 'medio');
        const lowOrbit = sortedByPct.filter((x) => x.tier === 'baixo');
        const highestFactor = sortedByPct[0];
        const lowestFactor = sortedByPct[sortedByPct.length - 1];

        return (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="text-[#F26522]">✦</span> Mapa de Constelação Social
                  (Órbitas de Sensibilidade)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  O centro representa você. Quanto mais distante do centro, maior a sensibilidade
                  social e a velocidade de ativação emocional daquele fator.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Esquerda: Gráfico Constelação sem sobreposição */}
              <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 overflow-x-auto">
                <svg viewBox="0 0 540 370" className="w-full max-w-xl h-auto overflow-visible">
                  {/* Anéis das órbitas */}
                  <circle
                    cx="270"
                    cy="178"
                    r="140"
                    fill="none"
                    stroke="#fdba74"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx="270"
                    cy="178"
                    r="100"
                    fill="none"
                    stroke="#fcd34d"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx="270"
                    cy="178"
                    r="58"
                    fill="none"
                    stroke={isDark ? '#475569' : '#cbd5e1'}
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />

                  {/* Rótulos das órbitas alinhados no eixo inferior livre (+90°), sem colidir com nenhum fator */}
                  {[
                    { y: 236, label: 'ÓRBITA BAIXA (< 50%)', color: isDark ? '#94a3b8' : '#64748b', w: 120 },
                    { y: 278, label: 'ÓRBITA MODERADA (50% – 69%)', color: '#d97706', w: 158 },
                    { y: 318, label: 'ÓRBITA ALTA (≥ 70%)', color: '#ea580c', w: 122 },
                  ].map((ring) => (
                    <g key={ring.label}>
                      <rect
                        x={270 - ring.w / 2}
                        y={ring.y - 9}
                        width={ring.w}
                        height={16}
                        rx={5}
                        fill={isDark ? '#1e293b' : '#f8fafc'}
                      />
                      <text
                        x="270"
                        y={ring.y + 2}
                        textAnchor="middle"
                        fill={ring.color}
                        fontSize="8.5"
                        fontWeight="800"
                        letterSpacing="0.4"
                      >
                        {ring.label}
                      </text>
                    </g>
                  ))}

                  {/* Núcleo Central EU */}
                  <circle
                    cx="270"
                    cy="178"
                    r="23"
                    fill={isDark ? '#1e293b' : '#0f172a'}
                    stroke="#f97316"
                    strokeWidth="2.5"
                  />
                  <text
                    x="270"
                    y="182"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="10"
                    fontWeight="900"
                  >
                    EU
                  </text>

                  {SCARF_ORDER.map((domain, idx) => {
                    const score = scores[domain] ?? 0;
                    const pct = Math.round((score / SCARF_TOTAL) * 100);
                    const tier = getDomainTier(pct);
                    const card = getSocialSensitivityCard(domain, pct);

                    const angleDeg = -90 + idx * 72;
                    const angleRad = (angleDeg * Math.PI) / 180;
                    const radius = 45 + (pct / 100) * 95;
                    const x = 270 + radius * Math.cos(angleRad);
                    const y = 178 + radius * Math.sin(angleRad);

                    const nodeColor =
                      tier === 'alto' ? '#ea580c' : tier === 'medio' ? '#d97706' : '#64748b';

                    const labelText = `${card.title} ${pct}%`;
                    const boxW = Math.max(92, Math.round(labelText.length * 5.6 + 16));
                    const isTopNode = idx === 0;
                    const labelX = isTopNode
                      ? x - boxW / 2
                      : x > 270
                      ? x + 20
                      : x - 20 - boxW;
                    const labelY = isTopNode ? y - 40 : y - 11;

                    return (
                      <g key={domain}>
                        <line
                          x1="270"
                          y1="178"
                          x2={x}
                          y2={y}
                          stroke={nodeColor}
                          strokeWidth="1.5"
                          strokeDasharray="2 3"
                          opacity="0.65"
                        />
                        <circle
                          cx={x}
                          cy={y}
                          r="15.5"
                          fill={nodeColor}
                          stroke={isDark ? '#0f172a' : '#ffffff'}
                          strokeWidth="2.5"
                        />
                        <text
                          x={x}
                          y={y + 4}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="11"
                          fontWeight="900"
                        >
                          {card.letter}
                        </text>
                        <rect
                          x={labelX}
                          y={labelY}
                          width={boxW}
                          height="22"
                          rx="6"
                          fill={isDark ? '#0f172a' : '#ffffff'}
                          stroke={nodeColor}
                          strokeWidth="1.2"
                        />
                        <text
                          x={labelX + boxW / 2}
                          y={labelY + 14.5}
                          textAnchor="middle"
                          fill={isDark ? '#f8fafc' : '#0f172a'}
                          fontSize="9.5"
                          fontWeight="800"
                        >
                          {labelText}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Direita: Card Explicativo das Órbitas e Impacto Prático */}
              <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#F26522] block">
                      Leitura da Constelação SCARF
                    </span>
                    <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5">
                      Como interpretar suas órbitas de sensibilidade
                    </h4>
                  </div>

                  {/* Destaques Maior vs Menor Órbita */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-orange-200/80 dark:border-orange-800/50 space-y-1">
                      <div className="flex items-center justify-between text-xs font-extrabold text-orange-700 dark:text-orange-300">
                        <span>Maior Gravidade · {highestFactor.card.title}</span>
                        <span className="font-mono tabular-nums">{highestFactor.pct}%</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        É o botão mais sensível do seu cérebro social: quando respeitado gera alta
                        motivação; quando ameaçado provoca reação rápida de defesa.
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 space-y-1">
                      <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 dark:text-slate-200">
                        <span>Menor Atrito · {lowestFactor.card.title}</span>
                        <span className="font-mono tabular-nums">{lowestFactor.pct}%</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        Área em que você mantém maior flexibilidade e sofre menos desgaste emocional
                        diante de mudanças ou frustrações do ambiente.
                      </p>
                    </div>
                  </div>

                  {/* Explicação das 3 Faixas */}
                  <div className="space-y-2 pt-1 text-xs">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
                      <div className="flex items-center justify-between font-bold text-orange-700 dark:text-orange-300">
                        <span>Órbita Alta (≥ 70%)</span>
                        <span className="text-[11px] font-mono">
                          {highOrbit.length > 0
                            ? highOrbit.map((x) => `${x.card.title} (${x.pct}%)`).join(', ')
                            : 'Nenhum'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        Gatilhos prioritários: exigem acordos claros e atenção ativa no trabalho e
                        nos vínculos.
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
                      <div className="flex items-center justify-between font-bold text-amber-700 dark:text-amber-300">
                        <span>Órbita Moderada (50% – 69%)</span>
                        <span className="text-[11px] font-mono">
                          {midOrbit.length > 0
                            ? midOrbit.map((x) => `${x.card.title} (${x.pct}%)`).join(', ')
                            : 'Nenhum'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        Sensibilidade equilibrada: oscila conforme o contexto de confiança e
                        liderança.
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-0.5">
                      <div className="flex items-center justify-between font-bold text-slate-600 dark:text-slate-300">
                        <span>Órbita Baixa (&lt; 50%)</span>
                        <span className="text-[11px] font-mono">
                          {lowOrbit.length > 0
                            ? lowOrbit.map((x) => `${x.card.title} (${x.pct}%)`).join(', ')
                            : 'Nenhum'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                        Zona de baixa reatividade: confere tranquilidade, embora possa subestimar o
                        quanto o outro se importa com esse tema.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Detalhamento Aprofundado por Dimensão
              </span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                Interpretação, Potenciais e Limitações
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {SCARF_ORDER.map((domain) => {
                const score = scores[domain] ?? 0;
                const pct = Math.round((score / SCARF_TOTAL) * 100);
                const tier = getDomainTier(pct);
                const card = getSocialSensitivityCard(domain, pct);

                return (
                  <div
                    key={domain}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F26522] to-amber-600 flex items-center justify-center font-black text-white text-lg shrink-0 shadow-sm">
                          {card.letter}
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                            {card.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {card.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                            {pct}%
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            ({score} de {SCARF_TOTAL})
                          </span>
                        </div>
                        {tier === 'alto' && (
                          <span className="bg-orange-500 text-white text-[11px] font-black px-3 py-1 rounded-lg uppercase tracking-wider shadow-sm">
                            SENSIBILIDADE ALTA
                          </span>
                        )}
                        {tier === 'medio' && (
                          <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 text-[11px] font-black px-3 py-1 rounded-lg uppercase tracking-wider">
                            SENSIBILIDADE MODERADA
                          </span>
                        )}
                        {tier === 'baixo' && (
                          <span className="bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 text-[11px] font-black px-3 py-1 rounded-lg uppercase tracking-wider">
                            SENSIBILIDADE BAIXA
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
                      <StandardPrecisionRuler
                        value={pct}
                        accentColor={SCARF_DOMAINS[domain]?.color || '#F26522'}
                        ticks={[25, 50, 75]}
                      />

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic pt-1">
                        &ldquo;{card.interpretacao}&rdquo;
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                      <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 space-y-1">
                        <strong className="text-emerald-800 dark:text-emerald-300 font-bold block uppercase tracking-wider text-[10px]">
                          Potencial Positivo:
                        </strong>
                        <p className="text-emerald-950 dark:text-emerald-200 leading-relaxed font-medium">
                          {card.potencialPositivo}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 space-y-1">
                        <strong className="text-rose-800 dark:text-rose-300 font-bold block uppercase tracking-wider text-[10px]">
                          Possível Limitação:
                        </strong>
                        <p className="text-rose-950 dark:text-rose-200 leading-relaxed font-medium">
                          {card.possivelLimitacao}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      },
    },
    {
      id: 'combinacao',
      orderLabel: '04',
      label: 'Associação de Perfil',
      title: `Associação Top 1 + Top 2: ${pairing.archetype}`,
      subtitle: 'Dinâmica da dupla predominante, sinergias operacionais e riscos de tensão',
      icon: <Users className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              Análise da Dupla Predominante (Top 1 + Top 2)
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              {pairing.archetype} ({SCARF_DOMAINS[top1].label} + {SCARF_DOMAINS[top2].label})
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {pairing.dynamics}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl p-5 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Sinergias Operacionais</span>
              </h4>
              <ul className="space-y-2 text-xs text-emerald-950 dark:text-emerald-200">
                {pairing.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-emerald-600">✓</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-5 space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Pontos Cegos &amp; Riscos de Tensão</span>
              </h4>
              <ul className="space-y-2 text-xs text-amber-950 dark:text-amber-200">
                {pairing.blindspots.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-amber-600">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-blue-50/70 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/40 p-5 rounded-2xl space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300">
              Condição Ideal de Produtividade &amp; Engajamento
            </h4>
            <p className="text-xs sm:text-sm text-blue-950 dark:text-blue-200 leading-relaxed font-medium">
              {pairing.workPreference}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'situacoes',
      orderLabel: '05',
      label: 'Cenários',
      title: 'Mapeamento em Cenários Corporativos',
      subtitle: `Reações do domínio dominante (${SCARF_DOMAINS[top1].label}) no cotidiano profissional`,
      icon: <Briefcase className="w-4 h-4" />,
      accentColor: '#0EA5E9',
      render: () => (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Mapeamento em Cenários Corporativos
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Como seu domínio dominante ({SCARF_DOMAINS[top1].label}) reage nas 4
              principais dinâmicas do dia a dia de trabalho:
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {(Object.values(SCARF_DOMAINS[top1].situations) as SituationAnalysis[]).map(
              (sit, idx) => (
                <div
                  key={idx}
                  className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 bg-white dark:bg-slate-900 shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      {sit.context}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      Cenário {idx + 1}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 text-emerald-900 dark:text-emerald-200">
                      <strong className="block text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300">
                        Recompensa Neural (Engajamento)
                      </strong>
                      {sit.reward}
                    </div>

                    <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/30 text-rose-900 dark:text-rose-200">
                      <strong className="block text-[10px] uppercase font-bold text-rose-800 dark:text-rose-300">
                        Ameaça Social (Alarme &amp; Estresse)
                      </strong>
                      {sit.threat}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-200">
                      <strong className="block text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400">
                        Recomendação de Conduta
                      </strong>
                      {sit.recommendation}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'manual',
      orderLabel: '06',
      label: 'Colaboração',
      title: 'Manual de Liderança e Colaboração',
      subtitle: 'Diretrizes práticas para pares, gestores e neurociência do modelo SCARF',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Manual de Liderança e Colaboração
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Guia prático para gestores, liderados e pares saberem como extrair o melhor
              potencial de {data.name}:
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/40 dark:bg-emerald-950/20 rounded-3xl p-6 space-y-3">
              <h3 className="font-bold text-emerald-900 dark:text-emerald-200 text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                O que fazer (Gera Recompensa)
              </h3>
              <ul className="space-y-2 text-xs text-emerald-950 dark:text-emerald-200">
                {SCARF_DOMAINS[top1].guideForPeersAndLeaders.do.map(
                  (item: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-emerald-600">→</span>
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="border border-rose-200 dark:border-rose-800/50 bg-rose-50/40 dark:bg-rose-950/20 rounded-3xl p-6 space-y-3">
              <h3 className="font-bold text-rose-900 dark:text-rose-200 text-sm flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs">
                  ✕
                </span>
                O que evitar (Gera Ameaça e Retração)
              </h3>
              <ul className="space-y-2 text-xs text-rose-950 dark:text-rose-200">
                {SCARF_DOMAINS[top1].guideForPeersAndLeaders.dont.map(
                  (item: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-rose-600">→</span>
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-2">
            <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-blue-500" />
              <span>
                Fundamento Científico: Teoria SCARF (David Rock, NeuroLeadership Institute)
              </span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              O cérebro humano trata as necessidades sociais com a mesma intensidade com que
              trata necessidades básicas de sobrevivência física. Ambientes que ativam
              recompensas SCARF elevam os níveis de dopamina e serotonina, facilitando o
              pensamento lateral, a resolução de problemas complexos e a cooperação.
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="scarf"
      testName="SCARF — Motivadores Sociais"
      instrumentLabel="SCARF — Motivadores Sociais"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={data.name || 'Participante'}
      generationDate={createdAt}
      accentHex="#3B82F6"
      completeSubtitle="Relatório Completo · SCARF — Motivadores Sociais"
      onRetake={onRetake}
      onClose={onBackToComet}
      activeTabId={activeTab}
      onTabChange={(id) => setActiveTab(id as typeof activeTab)}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#3B82F6"
          participantName={data.name || 'Participante'}
          badgeText="SCARF — Motivadores Sociais · 30 Cenários"
          profileCode="SCARF"
          profileTitle={pairing.archetype}
          profileLetters={ranking.slice(0, 2).map((d) => ({
            letter: getSocialSensitivityCard(
              d,
              Math.round(((scores[d] ?? 0) / SCARF_TOTAL) * 100)
            ).letter,
            colorHex: SCARF_DOMAINS[d].color,
          }))}
          scoreBadges={ranking.map((d) => ({
            label: SCARF_DOMAINS[d].label,
            value: `${Math.round(((scores[d] ?? 0) / SCARF_TOTAL) * 100)}%`,
            colorHex: SCARF_DOMAINS[d].color,
          }))}
          isCompleteMode={ctx.isCompleteMode}
          summarySubtitle={`Dupla Predominante: ${SCARF_DOMAINS[top1].label} + ${SCARF_DOMAINS[top2].label}`}
          summaryQuote={createdAt}
          summaryText={(() => {
            const pct1 = Math.round(((scores[top1] ?? 0) / SCARF_TOTAL) * 100);
            const pct2 = Math.round(((scores[top2] ?? 0) / SCARF_TOTAL) * 100);
            const pctLow = Math.round(((scores[bottom] ?? 0) / SCARF_TOTAL) * 100);
            const scarfEveryday: Record<string, string> = {
              status: 'ganhar energia com reconhecimento de mérito e sentir forte incômodo diante de críticas públicas ou desvalorização',
              certainty: 'render melhor com regras e previsões claras e ficar tenso quando mudam planos sem aviso',
              autonomy: 'produzir mais quando escolhe o próprio método e reagir mal a controle excessivo ou microgerenciamento',
              relatedness: 'se engajar pela confiança da equipe e retrair-se em climas frios ou competitivos',
              fairness: 'valorizar acordos transparentes e perder rapidamente a motivação diante de privilégios ou incoerências',
            };
            return `No modelo SCARF, suas maiores sensibilidades sociais estão em ${SCARF_DOMAINS[top1].label} (${pct1}%) e ${SCARF_DOMAINS[top2].label} (${pct2}%), arquétipo "${pairing.archetype}". Na prática, você tende a ${scarfEveryday[top1] || pairing.dynamics} e também a ${scarfEveryday[top2] || 'buscar segurança nas relações'}, enquanto ${SCARF_DOMAINS[bottom].label} (${pctLow}%) gera menos atrito automático nas suas reações.`;
          })()}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/70 rounded-2xl p-4 w-full space-y-2.5 shadow-xs">
              <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300 flex items-center justify-between">
                <span>Hierarquia Neural</span>
                <span className="text-blue-600 dark:text-cyan-300 font-mono">Top 1 → Top 5</span>
              </div>
              <div className="space-y-1.5">
                {ranking.map((domain, idx) => {
                  const meta = SCARF_DOMAINS[domain];
                  const pct = Math.round(((scores[domain] ?? 0) / SCARF_TOTAL) * 100);
                  return (
                    <div key={domain} className="space-y-0.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-100">
                          #{idx + 1} {meta.label}
                        </span>
                        <span className="font-mono tabular-nums font-black text-slate-900 dark:text-white">
                          {pct}%
                        </span>
                      </div>
                      <StandardPrecisionRuler
                        value={pct}
                        accentColor={meta.color}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          }
        />
      )}
    />
  );
};

export default ScarfResultComponent;
