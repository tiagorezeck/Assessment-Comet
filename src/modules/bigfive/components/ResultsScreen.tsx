import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  Users,
  Heart,
  ShieldAlert,
  BarChart3,
  Briefcase,
  MessageSquare,
  Lightbulb,
  Layers,
  TrendingUp,
  BookOpen,
  Compass,
  Scale,
} from 'lucide-react';
import { BigFiveResult, DomainKey } from '../types/bigfive';
import { DOMAINS_META } from '../data/bigfiveData';
import { RadarChart } from './RadarChart';
import {
  BigSixFacetRankingCard,
  BigSixMetatraitsCard,
  DomainFacetsBarChart,
} from './BigSixAnalyticsPanels';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
  StandardPrecisionRuler,
} from '../../../components/report-standard';

interface ResultsScreenProps {
  results: BigFiveResult;
  participantName?: string;
  onRetake: () => void;
  onClose?: () => void;
  onOpenAbout: () => void;
  onOpenFacetsExplorer?: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  results,
  participantName = 'Participante',
  onRetake,
  onClose,
  onOpenAbout,
  onOpenFacetsExplorer,
}) => {
  const [activeDomainTab, setActiveDomainTab] = useState<DomainKey | 'ALL'>('O');
  const [collapsedFacets, setCollapsedFacets] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
      });
    } catch {
      // gracefully ignore
    }
  }, []);

  const getDomainIcon = (key: DomainKey, className = 'w-5 h-5') => {
    switch (key) {
      case 'O':
        return <Sparkles className={className} />;
      case 'C':
        return <CheckCircle2 className={className} />;
      case 'E':
        return <Users className={className} />;
      case 'A':
        return <Heart className={className} />;
      case 'N':
        return <ShieldAlert className={className} />;
      case 'H':
        return <Scale className={className} />;
    }
  };

  const getScoreBadge = (scoreText: 'low' | 'neutral' | 'high') => {
    switch (scoreText) {
      case 'low':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            Baixo
          </span>
        );
      case 'neutral':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            Médio / Neutro
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Alto
          </span>
        );
    }
  };

  const toggleFacetExpand = (facetKey: string) => {
    setCollapsedFacets((prev) => ({ ...prev, [facetKey]: !prev[facetKey] }));
  };

  const setAllFacetsInView = (expand: boolean, domains: typeof results.results) => {
    setCollapsedFacets((prev) => {
      const next = { ...prev };
      domains.forEach((d) => {
        d.facets.forEach((f) => {
          next[`${d.domain}-${f.facet}`] = !expand;
        });
      });
      return next;
    });
  };

  const formatFullWidthProse = (raw?: string): string => {
    if (!raw) return '';
    return raw
      .replace(/\r\n/g, '\n')
      .replace(/\n{2,}/g, '___PARA_BREAK___')
      .replace(/[ \t]*\n[ \t]*/g, ' ')
      .replace(/___PARA_BREAK___/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  };

  const hasHonestyFactor = results.results.some((r) => r.domain === 'H');
  const totalFacetsCount = results.results.reduce((acc, r) => acc + r.facets.length, 0) || (hasHonestyFactor ? 34 : 30);
  const sortedDomains = [...results.results].sort((a, b) => b.percentage - a.percentage);
  const topDomain = sortedDomains[0] || results.results[0];
  const secondDomain = sortedDomains[1] || topDomain;
  const formattedDate = new Date(results.timestamp).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const sections: StandardReportSection[] = [
    {
      id: 'visao',
      orderLabel: '1',
      label: 'Visão Geral',
      title: hasHonestyFactor
        ? 'Visão Geral: Gráfico Radar OCEAN-H e 6 Grandes Domínios'
        : 'Visão Geral: Gráfico Radar OCEAN e 5 Grandes Domínios',
      subtitle: hasHonestyFactor
        ? 'Leitura conjunta de Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade'
        : 'Leitura conjunta de Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: (ctx) => (
        <div className="space-y-6">
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs transition-colors">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {hasHonestyFactor ? 'Gráfico Radar OCEAN-H' : 'Gráfico Radar OCEAN'}
                </h3>
                <RadarChart results={results.results} size={340} />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center max-w-xs leading-relaxed">
                  Cada vértice representa um grande fator (0% a 100%). Clique em qualquer cartão ao lado para abrir suas sub-facetas detalhadas.
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                  {hasHonestyFactor ? 'Pontuação nos 6 Grandes Domínios' : 'Pontuação nos 5 Grandes Domínios'}
                </h3>
                {results.results.map((domain) => {
                  const meta = DOMAINS_META[domain.domain];
                  const isSelected = !ctx.isCompleteMode && activeDomainTab === domain.domain;

                  return (
                    <div
                      key={domain.domain}
                      onClick={() => {
                        setActiveDomainTab(domain.domain);
                        if (!ctx.isCompleteMode) ctx.switchTab('facetas');
                      }}
                      className={`p-3.5 sm:p-4 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-violet-500 bg-violet-50/40 dark:bg-violet-950/30 shadow-xs ring-1 ring-violet-500/30'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: meta.color }}
                          >
                            {getDomainIcon(domain.domain, 'w-4 h-4')}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                {domain.title}
                              </h4>
                              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                                ({domain.domain})
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                              {meta.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                              {domain.percentage}%
                            </span>
                            <div className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                              {domain.score} / {domain.maxScore} pts
                            </div>
                          </div>
                          {getScoreBadge(domain.scoreText)}
                        </div>
                      </div>

                      <div className="mt-2.5">
                        <StandardPrecisionRuler
                          value={domain.percentage}
                          accentColor={meta.color}
                          ticks={[25, 50, 75]}
                          size="sm"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Síntese Cruzada (Estabilidade, Plasticidade, Integridade HEXACO) */}
          <BigSixMetatraitsCard results={results} />

          {/* Panorama das 34 Facetas (Top 6, Base 6 e Ranking Completo) */}
          <BigSixFacetRankingCard
            results={results}
            isCompleteMode={ctx.isCompleteMode}
            onJumpToDomain={(domainKey) => {
              setActiveDomainTab(domainKey);
              ctx.switchTab('facetas');
            }}
          />
        </div>
      ),
    },
    {
      id: 'facetas',
      orderLabel: '2',
      label: 'Domínios & Facetas',
      title: `Exploração Detalhada dos Domínios e ${totalFacetsCount} Sub-Facetas`,
      subtitle: 'Leitura detalhada de cada grande fator e das características específicas que formam sua pontuação',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: (ctx) => {
        const domainsToRender =
          ctx.isCompleteMode || activeDomainTab === 'ALL'
            ? results.results
            : [results.results.find((r) => r.domain === activeDomainTab) || results.results[0]];

        const anyCollapsedInView = domainsToRender.some((d) =>
          d.facets.some((f) => !!collapsedFacets[`${d.domain}-${f.facet}`])
        );

        return (
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs space-y-6 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
                  Análise Aprofundada
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                  Exploração Detalhada das Facetas
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {ctx.isCompleteMode
                    ? `Leitura integral dos ${results.results.length} domínios e todas as ${totalFacetsCount} sub-facetas avaliadas.`
                    : `Alterne entre um domínio específico ou visualize todos os ${results.results.length} domínios e suas ${totalFacetsCount} facetas já abertas.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 print:hidden">
                {!ctx.isCompleteMode && (
                  <button
                    type="button"
                    onClick={() => setAllFacetsInView(anyCollapsedInView, domainsToRender)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
                  >
                    {anyCollapsedInView ? 'Expandir Todas as Facetas' : 'Recolher Descrições'}
                  </button>
                )}
                {!ctx.isCompleteMode && onOpenFacetsExplorer && (
                  <button
                    type="button"
                    onClick={onOpenFacetsExplorer}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/60 transition cursor-pointer shrink-0"
                  >
                    <Compass className="w-4 h-4" />
                    <span>Glossário das {totalFacetsCount} Facetas</span>
                  </button>
                )}
              </div>
            </div>

            {!ctx.isCompleteMode && (
              <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 print:hidden">
                <button
                  type="button"
                  onClick={() => setActiveDomainTab('ALL')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeDomainTab === 'ALL'
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Todos ({totalFacetsCount} Facetas)</span>
                </button>
                {results.results.map((domain) => {
                  const isActive = activeDomainTab === domain.domain;
                  return (
                    <button
                      key={domain.domain}
                      type="button"
                      onClick={() => setActiveDomainTab(domain.domain)}
                      className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {getDomainIcon(domain.domain, 'w-3.5 h-3.5')}
                      <span>{domain.title}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                          isActive
                            ? 'bg-slate-800 dark:bg-slate-300 text-slate-300 dark:text-slate-900'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {domain.percentage}%
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-8">
              {domainsToRender.map((domainItem) => {
                const domainMeta = DOMAINS_META[domainItem.domain];
                return (
                  <div
                    key={domainItem.domain}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-5 sm:p-6 space-y-6"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full inline-block"
                            style={{ backgroundColor: domainMeta.color }}
                          />
                          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                            {domainItem.title}
                          </h3>
                          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                            ({domainMeta.englishName})
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                          {domainItem.shortDescription}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                            {domainItem.percentage}%
                          </span>
                          <span className="text-xs text-slate-400 dark:text-slate-500 block">
                            Nível{' '}
                            {domainItem.scoreText === 'high'
                              ? 'Alto'
                              : domainItem.scoreText === 'low'
                              ? 'Baixo'
                              : 'Médio'}
                          </span>
                        </div>
                        {getScoreBadge(domainItem.scoreText)}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span>{domainMeta.lowLabel} (0-40%)</span>
                        <span>Neutro (41-60%)</span>
                        <span>{domainMeta.highLabel} (61-100%)</span>
                      </div>
                      <StandardPrecisionRuler
                        value={domainItem.percentage}
                        accentColor={domainMeta.color}
                        ticks={[40, 60]}
                      />
                    </div>

                    <div className="w-full p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Interpretação da sua pontuação
                      </h4>
                      <p className="w-full text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {formatFullWidthProse(domainItem.text)}
                      </p>
                      {domainItem.description && (
                        <p className="w-full text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-3 border-t border-slate-100 dark:border-slate-800 whitespace-pre-line">
                          {formatFullWidthProse(domainItem.description)}
                        </p>
                      )}
                    </div>

                    <DomainFacetsBarChart domain={domainItem} />

                    <div className="space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Layers className="w-4 h-4 text-violet-500 dark:text-violet-400" />
                          <span>As {domainItem.facets.length} Sub-facetas de {domainItem.title}</span>
                        </h4>
                        {!ctx.isCompleteMode && (
                          <span className="text-xs text-slate-500 dark:text-slate-400 print:hidden">
                            Clique no cabeçalho da faceta para recolher ou expandir
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {domainItem.facets.map((facet) => {
                          const facetKey = `${domainItem.domain}-${facet.facet}`;
                          const isExpanded = ctx.isCompleteMode || !collapsedFacets[facetKey];

                          return (
                            <div
                              key={facet.facet}
                              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3"
                            >
                              <div
                                onClick={() => !ctx.isCompleteMode && toggleFacetExpand(facetKey)}
                                className={`flex items-start justify-between gap-3 select-none ${
                                  ctx.isCompleteMode ? '' : 'cursor-pointer'
                                }`}
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 font-mono">
                                      #{facet.facet}
                                    </span>
                                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                                      {facet.title}
                                    </h5>
                                  </div>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                                      {facet.percentage}%
                                    </span>
                                    <span className="text-slate-300 dark:text-slate-600">•</span>
                                    {getScoreBadge(facet.scoreText)}
                                  </div>
                                </div>

                                {!ctx.isCompleteMode && (
                                  <button
                                    type="button"
                                    className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1 cursor-pointer print:hidden"
                                    aria-label="Expandir detalhes da faceta"
                                  >
                                    {isExpanded ? (
                                      <ChevronUp className="w-4 h-4" />
                                    ) : (
                                      <ChevronDown className="w-4 h-4" />
                                    )}
                                  </button>
                                )}
                              </div>

                              <StandardPrecisionRuler
                                value={facet.percentage}
                                accentColor={domainMeta.color}
                                ticks={[40, 60]}
                                size="sm"
                              />

                              {isExpanded && (
                                <div className="pt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 whitespace-pre-line">
                                  {formatFullWidthProse(facet.text)}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      },
    },
    {
      id: 'aplicacoes',
      orderLabel: '3',
      label: 'Aplicações Práticas',
      title: 'Como Aplicar seus Resultados no Dia a Dia',
      subtitle: 'Recomendações fundamentadas em psicologia comportamental para trabalho, comunicação e autorregulação',
      icon: <Briefcase className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs space-y-6 transition-colors">
          <div>
            <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
              Aplicações Práticas
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Como aplicar seus resultados no dia a dia
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Recomendações fundamentadas em psicologia comportamental para trabalho, comunicação e autorregulação.
            </p>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 ${hasHonestyFactor ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-5`}>
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Trabalho &amp; Carreira
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Use sua pontuação em <strong>Conscienciosidade</strong> para calibrar métodos de
                gestão de tempo, e sua <strong>Abertura</strong> para direcionar projetos analíticos
                ou criativos.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Comunicação &amp; Relações
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Sua pontuação em <strong>Amabilidade</strong> e <strong>Extroversão</strong> indica
                como você prefere resolver impasses, negociar acordos e dosar seu tempo de
                socialização.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center justify-center">
                <Lightbulb className="w-4 h-4" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Bem-estar &amp; Estresse
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                O nível de <strong>Neuroticismo</strong> ajuda a antecipar gatilhos de sobrecarga
                emocional, facilitando a adoção prévia de pausas, respiração e estratégias de
                descompressão.
              </p>
            </div>

            {hasHonestyFactor && (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                  <Scale className="w-4 h-4" />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Ética, Integridade &amp; Valores
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Seu nível em <strong>Honestidade-Humildade</strong> orienta decisões diante de
                  dilemas éticos, transparência na comunicação e relacionamento com poder, status e
                  recursos organizacionais.
                </p>
              </div>
            )}
          </div>
        </section>
      ),
    },
    {
      id: 'normas',
      orderLabel: '4',
      label: 'Escala de Referência',
      title: 'Posicionamento na Escala (0–100%)',
      subtitle: hasHonestyFactor
        ? 'Posição relativa de cada fator na escala Likert (ponto médio 50% — sem norma brasileira validada)'
        : 'Posição relativa de cada fator do IPIP-NEO-120 na escala Likert (ponto médio 50% — sem norma BR validada)',
      icon: <TrendingUp className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs transition-colors">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Posicionamento na Escala (0–100%)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
            As barras abaixo mostram a intensidade absoluta de cada fator na escala de 0% a 100%, tendo o ponto central (50%) apenas como referência teórica da escala Likert — não se trata de percentil populacional brasileiro validado. Valores entre 40% e 60% indicam expressão intermediária; abaixo de 30% ou acima de 70%, tendência mais marcada.
          </p>

          <div className="space-y-4">
            {results.results.map((domain) => {
              const meta = DOMAINS_META[domain.domain];
              return (
                <div key={domain.domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {domain.title}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 dark:text-slate-500">Centro da escala: 50%</span>
                      <span className="font-extrabold text-violet-700 dark:text-violet-400 tabular-nums">
                        Seu valor: {domain.percentage}%
                      </span>
                    </div>
                  </div>

                  <StandardPrecisionRuler
                    value={domain.percentage}
                    accentColor={meta.color}
                    ticks={[25, 50, 75]}
                    benchmarkPercent={50}
                    benchmarkTitle="Ponto Médio da Escala (50%)"
                  />
                </div>
              );
            })}
          </div>
        </section>
      ),
    },
    {
      id: 'metodologia',
      orderLabel: '5',
      label: 'Metodologia & Sobre',
      title: 'Fundamentação Científica e Catálogo Big Six (OCEAN-H)',
      subtitle: hasHonestyFactor
        ? 'Base psicométrica dos Seis Grandes Fatores e explorador de todas as 34 sub-facetas'
        : 'Base psicométrica do Modelo Big Six (registro anterior com 30 sub-facetas)',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: (ctx) => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs space-y-6 transition-colors">
          <div>
            <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
              Base Psicométrica &amp; Referências
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {hasHonestyFactor
                ? 'O Modelo Big Six (OCEAN-H): IPIP-NEO-120 + Honestidade-Humildade'
                : 'O Modelo Big Six (OCEAN-H): Registro Histórico de 5 Fatores'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              {hasHonestyFactor
                ? 'Evoluído a partir de décadas de pesquisa científica (Goldberg, Costa & McCrae, Johnson, Ashton & Lee), o Big Six (OCEAN-H) une as 5 dimensões clássicas do IPIP-NEO-120 ao fator Honestidade-Humildade (16 perguntas em 4 sub-facetas). São 136 itens e 34 facetas ao todo, oferecendo uma leitura precisa para autoconhecimento, ética no trabalho e liderança.'
                : 'Desenvolvido a partir de décadas de pesquisa científica (Goldberg, Costa & McCrae, Johnson), o IPIP-NEO-120 avalia cinco grandes dimensões da personalidade e seis características específicas por fator, oferecendo uma base sólida para autoconhecimento e desenvolvimento de liderança.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {(['O', 'C', 'E', 'A', 'N', 'H'] as DomainKey[]).map((key) => {
              const meta = DOMAINS_META[key];
              return (
                <div
                  key={key}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: meta.color }}
                    />
                    <span className="font-bold text-slate-900 dark:text-white">
                      {key} · {meta.name}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{meta.summary}</p>
                </div>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
            <div className="font-bold text-slate-900 dark:text-white text-sm">
              Por que o Big Six (espectro contínuo) supera testes de caixas fechadas?
            </div>
            <p>
              Ao contrário de tipologias que dividem pessoas em categorias binárias rígidas, a psicologia científica demonstra que os traços humanos variam em um <strong>espectro contínuo de intensidade</strong> (0% a 100%). Este inventário mede cada domínio através de suas facetas comportamentais específicas (6 facetas por fator clássico no IPIP-NEO-120 + 4 facetas de Honestidade-Humildade do modelo HEXACO), totalizando 136 questões na versão completa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-sm">
                <BookOpen className="w-4 h-4" />
                <span>Sobre o Teste &amp; Metodologia</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Consulte os detalhes de inversão de itens e referências acadêmicas (Costa &amp; McCrae, Goldberg, Dr. John A. Johnson e Ashton &amp; Lee).
              </p>
              {!ctx.isCompleteMode && (
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition cursor-pointer print:hidden"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Abrir Guia Científico do Big Six</span>
                </button>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300 font-bold text-sm">
                <Compass className="w-4 h-4" />
                <span>Catálogo das {totalFacetsCount} Sub-Facetas</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Pesquise por palavra-chave e compare definições detalhadas das sub-facetas que compõem Abertura, Conscienciosidade, Extroversão, Amabilidade, Neuroticismo e Honestidade-Humildade.
              </p>
              {!ctx.isCompleteMode && onOpenFacetsExplorer && (
                <button
                  type="button"
                  onClick={onOpenFacetsExplorer}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white transition cursor-pointer print:hidden"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Explorar Todas as Sub-Facetas</span>
                </button>
              )}
            </div>
          </div>
        </section>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="bigfive"
      testName="BIG SIX — Traços de Personalidade"
      instrumentLabel="BIG SIX — Traços de Personalidade"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={participantName}
      generationDate={formattedDate}
      accentHex="#8B5CF6"
      completeSubtitle={
        hasHonestyFactor
          ? 'Relatório Completo · BIG SIX — Traços de Personalidade (OCEAN-H · 34 Facetas)'
          : 'Relatório Completo · BIG SIX — Traços de Personalidade (OCEAN-H · 30 Facetas)'
      }
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#8B5CF6"
          participantName={participantName}
          profileCode={`${topDomain.domain}${secondDomain.domain}`}
          profileTitle={`Perfil Dominante: ${topDomain.title}`}
          profileLetters={[
            { letter: topDomain.domain, colorHex: DOMAINS_META[topDomain.domain].color },
            { letter: secondDomain.domain, colorHex: DOMAINS_META[secondDomain.domain].color },
          ]}
          scoreBadges={results.results.map((d) => ({
            label: d.domain,
            value: `${d.percentage}%`,
            colorHex: DOMAINS_META[d.domain].color,
          }))}
          summarySubtitle={`Traço Predominante: ${topDomain.title} (${topDomain.percentage}%)`}
          summaryQuote={`Avaliação ${
            results.mode === 'full'
              ? `Completa (${results.totalQuestions || (hasHonestyFactor ? 136 : 120)} itens)`
              : `Rápida (${results.totalQuestions || (hasHonestyFactor ? 34 : 30)} itens)`
          } · ${formattedDate}`}
          summaryText={(() => {
            const lowDomain = sortedDomains[sortedDomains.length - 1] || secondDomain;
            const highDesc: Record<DomainKey, string> = {
              O: 'curiosidade intelectual, abertura para ideias novas e busca por variedade ou criatividade',
              C: 'organização, disciplina com prazos, planejamento e senso de responsabilidade',
              E: 'sociabilidade ativa, iniciativa em grupo e energia elevada no convívio',
              A: 'cooperação, empatia, cordialidade e disposição para evitar atritos',
              N: 'sensibilidade emocional intensa, reatividade ao estresse e tendência a se preocupar com frequência',
              H: 'coerência ética, franqueza, simplicidade e rejeição a vantagens desleais',
            };
            const lowDesc: Record<DomainKey, string> = {
              O: 'preferência por soluções práticas, conhecidas e objetivas em vez de abstrações',
              C: 'estilo mais espontâneo e flexível no ritmo, com menor apego a listas rígidas',
              E: 'jeito mais reservado, preferência por grupos pequenos e foco silencioso',
              A: 'postura mais direta, competitiva e questionadora ao defender interesses',
              N: 'boa calma emocional sob pressão e recuperação tranquila diante de contrariedades',
              H: 'pragmatismo e atenção estratégica a status ou negociações competitivas',
            };
            const tierLabel = (pct: number) => (pct >= 70 ? 'alto' : pct >= 45 ? 'médio' : 'baixo');
            return `Seu perfil Big Six (OCEAN-H) destaca nível ${tierLabel(topDomain.percentage)} em ${topDomain.title} (${topDomain.percentage}%) e ${tierLabel(secondDomain.percentage)} em ${secondDomain.title} (${secondDomain.percentage}%), com ${lowDomain.title} em nível mais baixo (${lowDomain.percentage}%). Na prática, você tende a agir com ${highDesc[topDomain.domain]}, somado a ${highDesc[secondDomain.domain]}, enquanto no eixo menor demonstra ${lowDesc[lowDomain.domain]}.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="w-full bg-slate-50/90 dark:bg-slate-950/70 rounded-2xl p-4 sm:px-6 border border-slate-200 dark:border-white/15 flex flex-col items-center">
              <RadarChart results={results.results} size={280} />
            </div>
          }
        />
      )}
    />
  );
};
