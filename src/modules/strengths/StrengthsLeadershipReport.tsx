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

export interface StrengthsLeadershipReportProps {
  strengthsResult: StrengthsResult;
  personName?: string;
  reportPage?: 1 | 2;
}

export const StrengthsLeadershipReport: React.FC<StrengthsLeadershipReportProps> = ({
  strengthsResult,
  personName,
  reportPage,
}) => {
  const { talents, domains, diagnosis } = strengthsResult;

  // Estado para destacar visualmente o talento quando o usuário clica para navegar
  const [highlightedTalentId, setHighlightedTalentId] = useState<string | null>(null);

  // Separação dinâmica dos talentos por camadas
  const dominantTalents = talents.filter((t) => t.tier === 'dominant');
  const supportingTalents = talents.filter((t) => t.tier === 'supporting');
  const delegueTalents = talents.filter((t) => t.tier === 'delegue');
  const desenvolvaTalents = talents.filter((t) => t.tier === 'desenvolva');

  // Separação dos talentos em 3 camadas de 4 itens (conforme imagem de referência)
  const tier1 = talents.slice(0, 4); // Ranks 1-4 (Dominantes / Suas Maiores Alavancas)
  const tier2 = talents.slice(4, 8); // Ranks 5-8 (Apoio / Talentos Complementares)
  const tier3 = talents.slice(8, 12); // Ranks 9-12 (Parceria / Gerencie & Delegue)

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

  const showPart1 = !reportPage || reportPage === 1;
  const showPart2 = !reportPage || reportPage === 2;

  return (
    <div className="space-y-6">
      {showPart1 && (
        <>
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
      {/* 2. DIAGNÓSTICO DE FORÇAS & LIDERANÇA (3 CARDS LIMPIDO / REFERÊNCIA VISUAL) */}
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

        {/* Cards das 4 Camadas (2 em cima: Dominantes e Apoio; 2 abaixo: Delegue e Desenvolva) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* ── 1. CAMADA 1: DOMINANTES (> 70) ── */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 border-t-4 border-t-emerald-500 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-black px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider">
                  Camada 1 - Dominantes
                </span>
                <span className="text-xs font-mono font-bold text-emerald-600">&gt; 70</span>
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white mb-1">
                Suas Maiores Alavancas
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Talentos inatos que você utiliza quase sem esforço consciente. São a fonte da sua excelência.
              </p>
            </div>
            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              {talents.filter(t => t.score > 70).map((t) => (
                <button
                  key={t.id}
                  onClick={() => scrollToTalent(t.id)}
                  type="button"
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-sm shrink-0">{t.icon}</span>
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-emerald-900">
                      {t.name}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-xs text-emerald-600 shrink-0">PR {t.score}</span>
                </button>
              ))}
              {talents.filter(t => t.score > 70).length === 0 && (
                <p className="text-xs text-slate-400 italic">Nenhum talento acima de 70.</p>
              )}
            </div>
          </div>

          {/* ── 2. CAMADA 2: APOIO (50 - 69) ── */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 border-t-4 border-t-blue-500 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-black px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
                  Camada 2 - Apoio
                </span>
                <span className="text-xs font-mono font-bold text-blue-600">50 a 69</span>
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white mb-1">
                Talentos Complementares
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Recursos que você aciona sob demanda para dar suporte às suas forças principais em projetos.
              </p>
            </div>
            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              {talents.filter(t => t.score >= 50 && t.score <= 69).map((t) => (
                <button
                  key={t.id}
                  onClick={() => scrollToTalent(t.id)}
                  type="button"
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-sm shrink-0">{t.icon}</span>
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-blue-900">
                      {t.name}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-xs text-blue-600 shrink-0">PR {t.score}</span>
                </button>
              ))}
              {talents.filter(t => t.score >= 50 && t.score <= 69).length === 0 && (
                <p className="text-xs text-slate-400 italic">Nenhum talento entre 50 e 69.</p>
              )}
            </div>
          </div>

          {/* ── 3. CAMADA 3: DELEGUE (26 - 49) ── */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 border-t-4 border-t-amber-500 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-black px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 border border-amber-200 uppercase tracking-wider">
                  Camada 3 - Delegue
                </span>
                <span className="text-xs font-mono font-bold text-amber-600">26 a 49</span>
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white mb-1">
                Gerencie & Delegue
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Construa duplas de trabalho e parcerias com colegas que tenham estas características como forças.
              </p>
            </div>
            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              {talents.filter(t => t.score >= 26 && t.score <= 49).map((t) => (
                <button
                  key={t.id}
                  onClick={() => scrollToTalent(t.id)}
                  type="button"
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-amber-50 border border-slate-200 dark:border-slate-700 transition-all flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-sm shrink-0">{t.icon}</span>
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate group-hover:text-amber-900">
                      {t.name}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-xs text-amber-600 shrink-0">PR {t.score}</span>
                </button>
              ))}
              {talents.filter(t => t.score >= 26 && t.score <= 49).length === 0 && (
                <p className="text-xs text-slate-400 italic">Nenhum talento entre 26 e 49.</p>
              )}
            </div>
          </div>

          {/* ── 4. DESENVOLVA (< 25) ── */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 border-t-4 border-t-rose-500 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-black px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-200 uppercase tracking-wider">
                  Desenvolva
                </span>
                <span className="text-xs font-mono font-bold text-rose-600">&lt; 25</span>
              </div>
              <h4 className="text-base font-black text-slate-900 dark:text-white mb-1">
                Área de Tratamento Urgente
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Estes talentos exigem plano de desenvolvimento e atenção prioritária para mitigar vulnerabilidades.
              </p>
            </div>
            <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
              {talents.filter(t => t.score < 25).map((t) => (
                <button
                  key={t.id}
                  onClick={() => scrollToTalent(t.id)}
                  type="button"
                  className="w-full text-left p-2.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-100 border border-rose-200 dark:border-rose-900 transition-all flex items-center justify-between gap-2 group cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-sm shrink-0">{t.icon}</span>
                    <span className="font-bold text-xs text-rose-900 dark:text-rose-200 truncate group-hover:text-rose-950">
                      {t.name}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-xs text-rose-600 shrink-0">PR {t.score}</span>
                </button>
              ))}
              {talents.filter(t => t.score < 25).length === 0 && (
                <p className="text-xs text-slate-400 italic">Nenhum talento abaixo de 25.</p>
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
        </>
      )}

      {showPart2 && (
        <>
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

        {/* Cards dispostos em duas colunas, com âncora para clique */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
        </>
      )}
    </div>
  );
};

export default StrengthsLeadershipReport;
