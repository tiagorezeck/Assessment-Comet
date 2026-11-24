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
import { PdfExportButton } from './PdfExportButton';
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
  Flame,
  Award,
} from 'lucide-react';

interface ScarfResultComponentProps {
  data: ScarfResponseData;
  onBackToComet?: () => void;
}

export const ScarfResultComponent: React.FC<ScarfResultComponentProps> = ({
  data,
  onBackToComet,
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
    : new Date().toLocaleDateString('pt-BR');


  function handlePrint() {
    window.print();
  }

  return (
    <div
      id="scarf-report-content"
      className="min-h-screen px-3 sm:px-6 lg:px-8 py-6 sm:py-10 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-200 print:bg-white print:p-0"
    >
      <div className="w-full max-w-[210mm] mx-auto space-y-6">
        {/* Barra Superior de Ações (Oculta na Impressão) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
          {onBackToComet ? (
            <button
              onClick={onBackToComet}
              className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao Painel COMET</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5">
            <PdfExportButton name={data.name} targetElementId="scarf-report-content" />
            <button
              onClick={handlePrint}
              className="text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-xs flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <span>🖨️</span>
              <span>Imprimir</span>
            </button>
          </div>
        </div>

        {/* Card de Cabeçalho do Participante */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <Brain className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  <span>Mapa de Sensibilidade Social SCARF</span>
                </span>
                <span className="text-xs text-slate-400 font-medium">· {createdAt}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                Perfil de {data.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                <span>{data.email}</span>
                {data.phone && (
                  <>
                    <span>•</span>
                    <span>{data.phone}</span>
                  </>
                )}
                <span>•</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  Instrumento Integral (30 Cenários)
                </span>
              </div>
            </div>

            <div className="md:text-right space-y-1.5 shrink-0">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Arquétipo Combinado (Top 1 + Top 2)
              </p>
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-700 text-white font-extrabold px-4 py-2.5 rounded-2xl text-sm sm:text-base shadow-md border border-slate-700">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{pairing.archetype}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Abas de Navegação */}
        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 dark:border-slate-800 pb-2 print:hidden scrollbar-none">
          {[
            { id: 'geral', label: 'Visão Geral' },
            { id: 'diagnostico', label: 'Domínios' },
            { id: 'sensibilidade', label: 'Sensibilidade Social' },
            { id: 'combinacao', label: 'Associação de Perfil' },
            { id: 'situacoes', label: 'Cenários' },
            { id: 'manual', label: 'Colaboração' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── ABA 1: VISÃO GERAL & GRÁFICOS ── */}
        {(activeTab === 'geral' || typeof window !== 'undefined') && (
          <div className={activeTab === 'geral' ? 'space-y-6' : 'hidden print:block print:space-y-6'}>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Gráfico Radar SCARF */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col items-center justify-between">
                <div className="w-full">
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-0.5">
                    Mapeamento Geométrico SCARF
                  </h3>
                  <p className="text-xs text-slate-400 mb-2">Equilíbrio neural entre os 5 domínios sociais</p>
                </div>
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData} outerRadius={80}>
                      <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
                      <PolarAngleAxis
                        dataKey="subject"
                        tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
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
                <p className="text-[11px] text-slate-400 text-center">
                  Formas com pontas alongadas destacam alta reatividade a gatilhos específicos.
                </p>
              </div>

              {/* Gráfico de Barras Comparativo */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-0.5">
                    Distribuição de Pontos e Peso Relativo
                  </h3>
                  <p className="text-xs text-slate-400 mb-4">Total de 30 escolhas comportamentais registradas</p>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} layout="vertical" barSize={16}>
                        <XAxis type="number" domain={[0, SCARF_TOTAL]} tick={{ fontSize: 10, fill: '#64748b' }} />
                        <YAxis dataKey="name" type="category" width={95} tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }} />
                        <Tooltip
                          formatter={(value: any, name: any) => [
                            `${value} pontos (${Math.round((Number(value) / SCARF_TOTAL) * 100)}%)`,
                            String(name ?? ''),
                          ]}
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: '1px solid #334155',
                            borderRadius: '12px',
                            color: '#fff',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="Pontos" radius={[0, 8, 8, 0]} fill="#3B82F6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Média equilibrada: 6 pontos por domínio (20%)</span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">Total: 30 pontos</span>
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
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                            #{index + 1}
                          </span>
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            {meta.label}
                          </span>
                          <span className="text-xs text-slate-400">({meta.en})</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{meta.summary}</p>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <span className="text-2xl font-black" style={{ color: meta.color }}>
                            {pct}%
                          </span>
                          <span className="text-xs text-slate-400 block font-medium">
                            {score} de {SCARF_TOTAL}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dominância Principal e Secundária */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-3">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: SCARF_DOMAINS[top1].color }}
                  />
                  <span className="text-xs uppercase font-extrabold text-slate-400">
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
                  <span className="text-xs uppercase font-extrabold text-slate-400">
                    Menor Gatilho (Neutro)
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {SCARF_DOMAINS[bottom].label}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Esta área gera menos oscilação emocional imediata em suas decisões. Você raramente se sente na defensiva quando{' '}
                  {SCARF_DOMAINS[bottom].label.toLowerCase()} é desafiado.
                </p>
                <div className="text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 p-3.5 rounded-xl text-slate-700 dark:text-slate-200">
                  <strong className="text-amber-600 dark:text-amber-400">Atenção com a equipe:</strong>{' '}
                  Lembre-se de que outros colegas podem ter{' '}
                  {SCARF_DOMAINS[bottom].label.toLowerCase()} como prioridade inegociável.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ABA 2: DIAGNÓSTICO DOS 5 DOMÍNIOS (3 NÍVEIS) ── */}
        {(activeTab === 'diagnostico' || typeof window !== 'undefined') && (
          <div className={activeTab === 'diagnostico' ? 'space-y-6' : 'hidden print:block print:space-y-6'}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                  Avaliação Neurocientífica Aprofundada
                </span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  Diagnóstico Textual dos 5 Domínios SCARF
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Análise individualizada baseada na pontuação exata obtida por {data.name}, categorizada em 3 faixas de sensibilidade neural segundo o modelo de David Rock (NeuroLeadership Institute):
                </p>
              </div>

              {/* Legenda de 3 Níveis */}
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
                    Motor principal de engajamento e motivação. Gera grande prazer e produtividade quando atendido, mas aciona forte alarme de ameaça e dor social quando violado.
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
                    Flexibilidade e resiliência contextual. O fator é bem-vindo e apreciado, porém sua oscilação passageira não causa sofrimento ou desengajamento paralisante.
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
                    Não representa incapacidade. Indica autonomia pessoal à falta desse fator, mas exige atenção redobrada para não negligenciar a necessidade nos liderados e pares.
                  </p>
                </div>
              </div>
            </div>

            {/* Os 5 Domínios na Ordem de Hierarquia */}
            <div className="space-y-6">
              {ranking.map((domain, index) => {
                const meta = SCARF_DOMAINS[domain];
                const score = scores[domain] ?? 0;
                const pct = Math.round((score / SCARF_TOTAL) * 100);
                const tier = getDomainTier(pct);
                const tierData = getDomainTierData(domain, pct);

                const tierBadgeConfig = {
                  alto: {
                    badge: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
                    dot: 'bg-emerald-500',
                    label: 'Nível Alto (≥ 70%) · Gatilho Primário',
                  },
                  medio: {
                    badge: 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800',
                    dot: 'bg-blue-500',
                    label: 'Nível Médio (50% a 69%) · Zona Neutra',
                  },
                  baixo: {
                    badge: 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800',
                    dot: 'bg-amber-500',
                    label: 'Nível Baixo (< 50%) · Atenção ao Ponto Cego',
                  },
                }[tier];

                return (
                  <div
                    key={domain}
                    className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
                  >
                    <div className="p-6 sm:p-7 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/30">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-2xl flex items-center justify-center font-black text-white text-base shadow-sm"
                          style={{ backgroundColor: meta.color }}
                        >
                          #{index + 1}
                        </div>
                        <div>
                          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{meta.label}</span>
                            <span className="text-xs font-normal text-slate-400">({meta.en})</span>
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{meta.summary}</p>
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
                          <span className="text-2xl font-black text-slate-900 dark:text-white">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 sm:p-7 space-y-5">
                      <div className="space-y-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Brain className="w-3.5 h-3.5 text-blue-500" />
                          <span>Análise Neurofuncional</span>
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                          {tierData.neuroAnalysis}
                        </p>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 pt-2">
                        <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            <span>Comportamento Típico no Dia a Dia</span>
                          </h4>
                          <p className="text-xs text-blue-950 dark:text-blue-200 leading-relaxed">
                            {tierData.dailyBehavior}
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 space-y-1.5">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span>Ponto Cego & Risco Situacional</span>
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
                            <p className="text-slate-600 dark:text-slate-300">{tierData.leadershipAction.forSelf}</p>
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                              Para gestores e pares:
                            </span>
                            <p className="text-slate-600 dark:text-slate-300">{tierData.leadershipAction.forLeaderAndPeers}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── ABA 3: SENSIBILIDADE SOCIAL (MAPA DE CONSTELAÇÃO & CARDS COMET) ── */}
        {(activeTab === 'sensibilidade' || typeof window !== 'undefined') && (
          <div className={activeTab === 'sensibilidade' ? 'space-y-6' : 'hidden print:block print:space-y-6'}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="text-[#F26522]">✦</span> Mapa de Constelação Social (Órbitas de Sensibilidade)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    O centro representa você. Quanto mais afastada da órbita central, maior a intensidade gravitacional e sensibilidade do fator.
                  </p>
                </div>
              </div>

              {/* Gráfico SVG de Constelação Orbital */}
              <div className="flex items-center justify-center bg-slate-50/60 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 overflow-x-auto">
                <svg viewBox="0 0 520 340" className="w-full max-w-lg h-auto overflow-visible">
                  {/* Anéis de Órbitas */}
                  <circle cx="260" cy="170" r="142" fill="none" stroke="#fdba74" strokeWidth="1.5" strokeDasharray="4 4" />
                  <circle cx="260" cy="170" r="102" fill="none" stroke="#fcd34d" strokeWidth="1.5" strokeDasharray="4 4" />
                  <circle cx="260" cy="170" r="58" fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />

                  {/* Rótulos das Órbitas */}
                  <text x="260" y="24" textAnchor="middle" fill="#ea580c" fontSize="10" fontWeight="800" letterSpacing="1">
                    ÓRBITA ALTA (≥ 70%)
                  </text>
                  <text x="260" y="64" textAnchor="middle" fill="#d97706" fontSize="9" fontWeight="700">
                    ÓRBITA MODERADA (50% - 69%)
                  </text>
                  <text x="260" y="108" textAnchor="middle" fill="#64748b" fontSize="8" fontWeight="700">
                    ÓRBITA BAIXA (&lt; 50%)
                  </text>

                  {/* Núcleo Central */}
                  <circle cx="260" cy="170" r="24" fill="#0f172a" stroke="#f97316" strokeWidth="2.5" />
                  <text x="260" y="174" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="900">
                    EU
                  </text>

                  {/* 5 Nós Orbitais */}
                  {SCARF_ORDER.map((domain, idx) => {
                    const score = scores[domain] ?? 0;
                    const pct = Math.round((score / SCARF_TOTAL) * 100);
                    const tier = getDomainTier(pct);
                    const card = getSocialSensitivityCard(domain, pct);

                    const angleDeg = -90 + idx * 72;
                    const angleRad = (angleDeg * Math.PI) / 180;
                    const radius = 45 + (pct / 100) * 97;
                    const x = 260 + radius * Math.cos(angleRad);
                    const y = 170 + radius * Math.sin(angleRad);

                    const nodeColor =
                      tier === 'alto' ? '#ea580c' : tier === 'medio' ? '#d97706' : '#64748b';
                    const labelX = x > 260 ? x + 16 : x - 98;
                    const labelY = y - 11;

                    return (
                      <g key={domain}>
                        <line
                          x1="260"
                          y1="170"
                          x2={x}
                          y2={y}
                          stroke={nodeColor}
                          strokeWidth="1.5"
                          strokeDasharray="2 3"
                          opacity="0.6"
                        />
                        <circle cx={x} cy={y} r="16" fill={nodeColor} stroke="#ffffff" strokeWidth="2.5" />
                        <text x={x} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">
                          {card.letter}
                        </text>
                        {/* Box informativo */}
                        <rect
                          x={labelX}
                          y={labelY}
                          width="84"
                          height="22"
                          rx="6"
                          fill="#ffffff"
                          stroke={nodeColor}
                          strokeWidth="1"
                        />
                        <text
                          x={labelX + 6}
                          y={labelY + 14}
                          fill="#0f172a"
                          fontSize="9"
                          fontWeight="800"
                        >
                          {card.title} {pct}%
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* TÍTULO DOS CARDS DETALHADOS */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Detalhamento Aprofundado por Dimensão
                </span>
                <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                  Interpretação, Potenciais e Limitações
                </h3>
              </div>

              {/* Cards Grid — S, C, A, R, F */}
              <div className="grid md:grid-cols-2 gap-6">
                {SCARF_ORDER.map((domain) => {
                  const score = scores[domain] ?? 0;
                  const pct = Math.round((score / SCARF_TOTAL) * 100);
                  const tier = getDomainTier(pct);
                  const card = getSocialSensitivityCard(domain, pct);

                  return (
                    <div
                      key={domain}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 space-y-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        {/* Domain Header with Icon */}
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

                        {/* Score Box */}
                        <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-baseline gap-2">
                              <span className="text-3xl font-black text-slate-900 dark:text-white">{pct}%</span>
                              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">({score} de {SCARF_TOTAL})</span>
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

                          <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-[#F26522] to-amber-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-300 italic pt-1">
                            &ldquo;{card.interpretacao}&rdquo;
                          </p>
                        </div>

                        {/* Detalhes de Potencial e Limitação */}
                        <div className="space-y-3 pt-1 text-xs">
                          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 space-y-1">
                            <strong className="text-emerald-800 dark:text-emerald-300 font-bold block uppercase tracking-wider text-[10px]">
                              Potencial Positivo:
                            </strong>
                            <p className="text-emerald-950 dark:text-emerald-200 leading-relaxed font-medium">
                              {card.potencialPositivo}
                            </p>
                          </div>

                          <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/40 space-y-1">
                            <strong className="text-rose-800 dark:text-rose-300 font-bold block uppercase tracking-wider text-[10px]">
                              Possível Limitação:
                            </strong>
                            <p className="text-rose-950 dark:text-rose-200 leading-relaxed font-medium">
                              {card.possivelLimitacao}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── ABA 4: COMBINAÇÃO / DUPLA PREDOMINANTE ── */}
        {(activeTab === 'combinacao' || typeof window !== 'undefined') && (
          <div className={activeTab === 'combinacao' ? 'space-y-6' : 'hidden print:block print:space-y-6'}>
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
                    <span>Pontos Cegos & Riscos de Tensão</span>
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
                  Condição Ideal de Produtividade & Engajamento
                </h4>
                <p className="text-xs sm:text-sm text-blue-950 dark:text-blue-200 leading-relaxed font-medium">
                  {pairing.workPreference}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── ABA 5: SITUAÇÕES DO DIA A DIA ── */}
        {(activeTab === 'situacoes' || typeof window !== 'undefined') && (
          <div className={activeTab === 'situacoes' ? 'space-y-6' : 'hidden print:block print:space-y-6'}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Mapeamento em Cenários Corporativos
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Como seu domínio dominante ({SCARF_DOMAINS[top1].label}) reage nas 4 principais dinâmicas do dia a dia de trabalho:
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {(Object.values(SCARF_DOMAINS[top1].situations) as SituationAnalysis[]).map((sit, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 bg-white dark:bg-slate-900 shadow-2xs"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white">{sit.context}</h3>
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
                          Ameaça Social (Alarme & Estresse)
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
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── ABA 6: MANUAL DE LIDERANÇA & CONVIVÊNCIA ── */}
        {(activeTab === 'manual' || typeof window !== 'undefined') && (
          <div className={activeTab === 'manual' ? 'space-y-6' : 'hidden print:block print:space-y-6'}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Manual de Liderança e Colaboração
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Guia prático para gestores, liderados e pares saberem como extrair o melhor potencial de {data.name}:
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
                    {SCARF_DOMAINS[top1].guideForPeersAndLeaders.do.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-bold text-emerald-600">→</span>
                        <span>{item}</span>
                      </li>
                    ))}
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
                    {SCARF_DOMAINS[top1].guideForPeersAndLeaders.dont.map((item: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-bold text-rose-600">→</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-blue-500" />
                  <span>Fundamento Científico: Teoria SCARF (David Rock, NeuroLeadership Institute)</span>
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  O cérebro humano trata as necessidades sociais com a mesma intensidade com que trata necessidades básicas de sobrevivência física. Ambientes que ativam recompensas SCARF elevam os níveis de dopamina e serotonina, facilitando o pensamento lateral, a resolução de problemas complexos e a cooperação. Ambientes que acionam ameaças ativam o cortisol e a amígdala, reduzindo a capacidade do córtex pré-frontal de tomar decisões assertivas.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ScarfResultComponent;
