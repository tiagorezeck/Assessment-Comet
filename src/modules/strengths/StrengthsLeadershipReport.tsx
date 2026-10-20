import React, { useState } from 'react';
import {
  Compass,
  Zap,
  Shield,
  Layers,
  TrendingUp,
  Info,
  Award,
  ChevronRight,
  Dna,
} from 'lucide-react';
import { DOMAINS_META, TIERS_META } from './strengthsData';
import { StrengthsResult } from './types';
import { DnaHelixVisualizer } from './DnaHelixVisualizer';

interface StrengthsLeadershipReportProps {
  strengthsResult: StrengthsResult;
  personName?: string;
}

export const StrengthsLeadershipReport: React.FC<StrengthsLeadershipReportProps> = ({
  strengthsResult,
  personName,
}) => {
  const { talents, domains, diagnosis } = strengthsResult;

  // Estado para destacar visualmente o talento quando o usuário clica para navegar
  const [highlightedTalentId, setHighlightedTalentId] = useState<string | null>(null);

  // Separação dinâmica dos talentos por camadas
  const dominantTalents = talents.filter((t) => t.tier === 'dominant');
  const supportingTalents = talents.filter((t) => t.tier === 'supporting');
  const managingTalents = talents.filter((t) => t.tier === 'managing');

  // Rolagem suave e destaque até o talento correspondente nos 12 Talentos Detalhados
  const scrollToTalent = (talentId: string) => {
    const el = document.getElementById(`talent-${talentId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedTalentId(talentId);
      setTimeout(() => {
        setHighlightedTalentId((prev) => (prev === talentId ? null : prev));
      }, 2500);
    }
  };

  return (
    <div className="space-y-10">
      {/* ========================================================================= */}
      {/* 1. VISÃO GERAL & DNA DE FORÇAS (MCKINSEY STYLE)                            */}
      {/* ========================================================================= */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <Dna className="w-3.5 h-3.5 text-indigo-500" />
              Biologia Comportamental
            </span>
          </div>
          <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Visão Geral & DNA de Forças (McKinsey Style)</span>
          </h3>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Mapeamento tridimensional das intensidades dos 12 talentos distribuídos ao longo da hélice dupla comportamental.
            O diâmetro dos nós reflete o percentil normativo (PR).
          </p>
        </div>

        {/* Gráfico da Hélice Dupla */}
        <DnaHelixVisualizer talents={talents} />
      </section>

      {/* ========================================================================= */}
      {/* 2. DIAGNÓSTICO DE FORÇAS & LIDERANÇA (FLUIDO, 2 POR LINHA, CLICK TO SCROLL)*/}
      {/* ========================================================================= */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
        {/* Cabeçalho da Seção */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60">
                McKinsey Framework
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500 font-semibold">
                Thurstonian IRT Model
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <Compass className="w-6 h-6 text-[#003D73] dark:text-sky-400" />
              <span>Diagnóstico de Forças & Liderança</span>
            </h2>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {personName ? `Mapeamento dos 12 talentos essenciais de ${personName}` : 'Mapeamento consolidado dos 12 talentos essenciais'} baseado no modelo de alta performance e liderança.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 self-start sm:self-auto">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold">Domínio Líder:</span>
            <strong className="text-slate-900 dark:text-white">{DOMAINS_META[diagnosis.primaryDomain].label}</strong>
          </div>
        </div>

        {/* Cards das Camadas Empilhados (1 abaixo do outro), com Talentos em 2 por linha */}
        <div className="space-y-6">
          {/* ── CARD 1: TALENTOS DOMINANTES (PR >= 75) ── */}
          <div className="p-5 md:p-6 rounded-2xl bg-linear-to-b from-emerald-50/60 to-emerald-50/15 dark:from-emerald-950/30 dark:to-emerald-950/10 border border-emerald-500/35 dark:border-emerald-500/25 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-200/60 dark:border-emerald-800/40">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                  <Zap className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm md:text-base font-black uppercase tracking-wider text-emerald-900 dark:text-emerald-200">
                      Talentos Dominantes
                    </h4>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-200/70 dark:bg-emerald-900/80 text-emerald-900 dark:text-emerald-100 font-mono">
                      PR ≥ 75
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-black text-emerald-700 dark:text-emerald-300 font-mono">
                      {dominantTalents.length}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                      {dominantTalents.length === 1 ? 'dimensão de topo' : 'dimensões de topo'}
                    </span>
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold ml-2">
                      • {diagnosis.dominantTrend}
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-[11px] text-emerald-800/80 dark:text-emerald-300/80 font-medium">
                Zona de maior impacto e liderança natural espontânea.
              </span>
            </div>

            {/* Grid dos Cards de Talento: 2 por linha */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {dominantTalents.map((t) => (
                <button
                  key={t.id}
                  onClick={() => scrollToTalent(t.id)}
                  type="button"
                  title="Clique para ver a análise completa deste talento"
                  className="w-full text-left p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-emerald-200/80 dark:border-emerald-800/70 shadow-2xs hover:border-emerald-400 dark:hover:border-emerald-500 hover:shadow-xs transition-all flex items-center justify-between gap-3 group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0 p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40">
                      {t.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {t.name}
                      </div>
                      <div
                        style={{ color: DOMAINS_META[t.domain].color }}
                        className="text-[10px] font-bold uppercase tracking-wider"
                      >
                        {DOMAINS_META[t.domain].label}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-black text-xs text-emerald-800 dark:text-emerald-200 px-2.5 py-1 rounded-lg bg-emerald-100/80 dark:bg-emerald-900/70 border border-emerald-300/60 dark:border-emerald-700/60">
                      PR {t.score}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ── CARD 2: TALENTOS DE APOIO (PR 25–74) ── */}
          <div className="p-5 md:p-6 rounded-2xl bg-linear-to-b from-blue-50/60 to-blue-50/15 dark:from-sky-950/30 dark:to-sky-950/10 border border-blue-400/35 dark:border-sky-500/25 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-blue-200/60 dark:border-sky-800/40">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-blue-100 dark:bg-sky-900/60 text-blue-800 dark:text-sky-300">
                  <Layers className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm md:text-base font-black uppercase tracking-wider text-blue-900 dark:text-sky-200">
                      Talentos de Apoio
                    </h4>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-200/70 dark:bg-sky-900/80 text-blue-900 dark:text-sky-100 font-mono">
                      PR 25–74
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-black text-blue-700 dark:text-sky-300 font-mono">
                      {supportingTalents.length}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                      {supportingTalents.length === 1 ? 'alavanca auxiliar' : 'alavancas auxiliares'}
                    </span>
                    <span className="text-xs text-blue-700 dark:text-sky-400 font-semibold ml-2">
                      • {diagnosis.supportingTrend}
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-[11px] text-blue-800/80 dark:text-sky-300/80 font-medium">
                Recursos complementares consistentes e adaptáveis.
              </span>
            </div>

            {/* Grid dos Cards de Talento: 2 por linha */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {supportingTalents.map((t) => (
                <button
                  key={t.id}
                  onClick={() => scrollToTalent(t.id)}
                  type="button"
                  title="Clique para ver a análise completa deste talento"
                  className="w-full text-left p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-blue-200/80 dark:border-sky-800/70 shadow-2xs hover:border-blue-400 dark:hover:border-sky-500 hover:shadow-xs transition-all flex items-center justify-between gap-3 group cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0 p-1 rounded-lg bg-blue-50 dark:bg-sky-950/40">
                      {t.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                        {t.name}
                      </div>
                      <div
                        style={{ color: DOMAINS_META[t.domain].color }}
                        className="text-[10px] font-bold uppercase tracking-wider"
                      >
                        {DOMAINS_META[t.domain].label}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-black text-xs text-blue-800 dark:text-sky-200 px-2.5 py-1 rounded-lg bg-blue-100/80 dark:bg-sky-900/70 border border-blue-300/60 dark:border-sky-700/60">
                      PR {t.score}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* ── CARD 3: A DESENVOLVER (PR < 25) ── */}
          <div className="p-5 md:p-6 rounded-2xl bg-linear-to-b from-orange-50/60 to-orange-50/15 dark:from-orange-950/30 dark:to-orange-950/10 border border-orange-400/35 dark:border-orange-500/25 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-orange-200/60 dark:border-orange-800/40">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-orange-100 dark:bg-orange-900/60 text-orange-800 dark:text-orange-300">
                  <Shield className="w-5 h-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm md:text-base font-black uppercase tracking-wider text-orange-900 dark:text-orange-200">
                      A Desenvolver
                    </h4>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-200/70 dark:bg-orange-900/80 text-orange-900 dark:text-orange-100 font-mono">
                      PR &lt; 25
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-black text-orange-700 dark:text-orange-300 font-mono">
                      {managingTalents.length}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                      {managingTalents.length === 1 ? 'gestão por parceria' : 'gestão por parcerias'}
                    </span>
                    <span className="text-xs text-orange-700 dark:text-orange-400 font-semibold ml-2">
                      • {diagnosis.managingTrend}
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-[11px] text-orange-800/80 dark:text-orange-300/80 font-medium">
                Gerenciar via parcerias, ferramentas e processos estruturados.
              </span>
            </div>

            {/* Grid dos Cards de Talento: 2 por linha */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {managingTalents.length === 0 ? (
                <div className="md:col-span-2 p-4 rounded-xl bg-white/70 dark:bg-slate-900/60 text-center text-xs text-slate-500 dark:text-slate-400">
                  Nenhum talento abaixo do percentil 25.
                </div>
              ) : (
                managingTalents.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => scrollToTalent(t.id)}
                    type="button"
                    title="Clique para ver a análise completa deste talento"
                    className="w-full text-left p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-orange-200/80 dark:border-orange-800/70 shadow-2xs hover:border-orange-400 dark:hover:border-orange-500 hover:shadow-xs transition-all flex items-center justify-between gap-3 group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl shrink-0 p-1 rounded-lg bg-orange-50 dark:bg-orange-950/40">
                        {t.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                          {t.name}
                        </div>
                        <div
                          style={{ color: DOMAINS_META[t.domain].color }}
                          className="text-[10px] font-bold uppercase tracking-wider"
                        >
                          {DOMAINS_META[t.domain].label}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-black text-xs text-orange-800 dark:text-orange-200 px-2.5 py-1 rounded-lg bg-orange-100/80 dark:bg-orange-900/70 border border-orange-300/60 dark:border-orange-700/60">
                        PR {t.score}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Síntese Executiva do Diagnóstico */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 text-xs md:text-sm text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-3">
          <Info className="w-5 h-5 text-[#003D73] dark:text-sky-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-slate-900 dark:text-white font-bold block mb-0.5">Síntese de Liderança:</strong>
            {diagnosis.executiveSummary}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. 12 TALENTOS DETALHADOS (COM ÂNCORA E DESTAQUE AO CLICAR)                 */}
      {/* ========================================================================= */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h3 className="text-lg md:text-xl font-black text-slate-900 dark:text-white tracking-tight">
              12 Talentos Detalhados
            </h3>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Classificação em camadas de dominância, intensidade percentil e diretrizes de aplicação prática na liderança.
            </p>
          </div>

          {/* Legenda de Camadas */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {Object.entries(TIERS_META).map(([tierKey, meta]) => (
              <span
                key={tierKey}
                style={{ backgroundColor: meta.bg, color: meta.color }}
                className="px-2.5 py-1 rounded-lg font-bold text-[11px] border border-current/20"
              >
                {meta.badge}
              </span>
            ))}
          </div>
        </div>

        {/* Cards dispostos UM ABAIXO DO OUTRO (1 a 1, verticalmente), com âncora para clique */}
        <div className="space-y-4">
          {talents.map((talent) => {
            const domainMeta = DOMAINS_META[talent.domain];
            const tierMeta = TIERS_META[talent.tier];
            const isHighlighted = highlightedTalentId === talent.id;

            return (
              <article
                key={talent.id}
                id={`talent-${talent.id}`}
                className={`p-5 md:p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 shadow-xs hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-300 ${
                  isHighlighted
                    ? 'ring-4 ring-indigo-500/50 shadow-xl scale-[1.01] bg-indigo-50/20 dark:bg-indigo-950/20'
                    : ''
                }`}
                style={{
                  borderLeftWidth: '5px',
                  borderLeftColor: domainMeta.color,
                }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Coluna 1: Rank, Ícone, Nome, Domínio e Barra de Percentil */}
                  <div className="lg:col-span-4 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl p-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 shrink-0">
                        {talent.icon}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-black text-slate-400 font-mono">
                            #{talent.rank}
                          </span>
                          <h4 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                            {talent.name}
                          </h4>
                        </div>
                        <span
                          style={{ color: domainMeta.color }}
                          className="text-[11px] font-bold uppercase tracking-wider block"
                        >
                          {domainMeta.label}
                        </span>
                      </div>
                    </div>

                    {/* Barra de Progresso Percentil (PR) */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400 text-[11px]">Percentil Geral</span>
                        <strong style={{ color: domainMeta.color }} className="font-black text-sm">
                          PR {talent.score}
                        </strong>
                      </div>
                      <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(6, talent.score)}%`,
                            backgroundColor: domainMeta.color,
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>{talent.comparisonText}</span>
                        <span className="font-semibold">{tierMeta.summary}</span>
                      </div>
                    </div>
                  </div>

                  {/* Coluna 2: Descrição Detalhada do Talento */}
                  <div className="lg:col-span-4 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Descrição & Manifestação do Talento
                    </span>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {talent.description}
                    </p>
                  </div>

                  {/* Coluna 3: Botão da Camada no Canto Superior Direito e Aplicação na Liderança */}
                  <div className="lg:col-span-4 flex flex-col justify-between space-y-2.5">
                    <div className="flex justify-end">
                      <span
                        style={{ backgroundColor: tierMeta.bg, color: tierMeta.color }}
                        className="text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-wider border border-current/20 shadow-2xs"
                      >
                        {tierMeta.label}
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-700/40 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5">
                      <strong className="text-slate-900 dark:text-white block font-bold flex items-center gap-1.5 text-xs">
                        <TrendingUp className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span>Aplicação na Liderança:</span>
                      </strong>
                      <p className="text-[11px] sm:text-xs">
                        {talent.actionTip}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. DESEMPENHO NOS QUATRO DOMÍNIOS DE LIDERANÇA                             */}
      {/* ========================================================================= */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <h4 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-[#003D73] dark:text-sky-400" />
              <span>Desempenho nos Quatro Domínios de Liderança</span>
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Distribuição de energia e capacidade de realização das 4 áreas macro do modelo McKinsey.
            </p>
          </div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Média por Domínio
          </span>
        </div>

        {/* Grid de 2 colunas amplas: limpo, organizado e sem perder nenhuma informação */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(domains).map((dom) => {
            return (
              <article
                key={dom.id}
                className="relative p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 shadow-xs flex flex-col justify-between gap-4 overflow-hidden transition-all duration-150 hover:shadow-md"
                style={{
                  borderLeftWidth: '5px',
                  borderLeftColor: dom.color,
                }}
              >
                {/* Fundo suave translúcido */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-5"
                  style={{
                    background: `linear-gradient(135deg, ${dom.color}, transparent)`,
                  }}
                />

                {/* Header e Pontuação Média */}
                <div className="flex items-start justify-between gap-4 relative">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{dom.icon}</span>
                      <div>
                        <h5 className="font-bold text-slate-900 dark:text-white text-base">
                          {dom.label}
                        </h5>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                          Média Percentil · PR {dom.avgScore}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <span
                      style={{ color: dom.color, backgroundColor: `${dom.color}15` }}
                      className="text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-1"
                    >
                      {dom.dominantCount} dominantes
                    </span>
                    <div className="flex items-baseline gap-1 font-mono">
                      <strong className="text-3xl md:text-4xl font-black leading-none" style={{ color: dom.color }}>
                        {dom.avgScore}
                      </strong>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">PR</span>
                    </div>
                  </div>
                </div>

                {/* Descrição e Talento de Maior Força */}
                <div className="relative space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs">
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dom.description}
                  </p>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-750/70 border border-slate-200/70 dark:border-slate-700/60">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Principal Talento: <strong className="text-slate-900 dark:text-white">{dom.topTalent.name}</strong>
                    </span>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded-md text-white" style={{ backgroundColor: dom.color }}>
                      PR {dom.topTalent.score}
                    </span>
                  </div>
                </div>

                {/* Tags de todos os talentos deste domínio com suas notas */}
                <div className="relative pt-1 flex flex-wrap gap-1.5 items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mr-1">
                    Talentos:
                  </span>
                  {dom.talents.map((t) => (
                    <span
                      key={t.id}
                      className="text-[11px] font-bold px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
                    >
                      <span>{t.icon}</span>
                      <span>{t.name}</span>
                      <strong className="font-mono" style={{ color: dom.color }}>PR {t.score}</strong>
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default StrengthsLeadershipReport;
