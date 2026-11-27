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
} from 'lucide-react';
import { BigFiveResult, DomainKey } from '../types/bigfive';
import { DOMAINS_META } from '../data/bigfiveData';
import { RadarChart } from './RadarChart';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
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
  const [activeDomainTab, setActiveDomainTab] = useState<DomainKey>('O');
  const [expandedFacets, setExpandedFacets] = useState<Record<string, boolean>>({});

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
    setExpandedFacets((prev) => ({ ...prev, [facetKey]: !prev[facetKey] }));
  };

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
      title: 'Visão Geral — Gráfico Radar OCEAN e 5 Grandes Domínios',
      subtitle: 'Distribuição dimensional completa de Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: (ctx) => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs transition-colors">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Gráfico Radar OCEAN
              </h3>
              <RadarChart results={results.results} size={340} />
            </div>

            <div className="lg:col-span-7 space-y-3">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Pontuação nos 5 Grandes Domínios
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

                    <div className="mt-2.5 w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${domain.percentage}%`,
                          backgroundColor: meta.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'facetas',
      orderLabel: '2',
      label: 'Domínios & Facetas',
      title: 'Exploração Detalhada dos Domínios e 30 Sub-Facetas',
      subtitle: 'Interpretação psicométrica profunda de cada grande fator e suas 6 facetas específicas',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: (ctx) => {
        const domainsToRender = ctx.isCompleteMode
          ? results.results
          : [results.results.find((r) => r.domain === activeDomainTab) || results.results[0]];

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
                    ? 'Leitura integral dos 5 domínios OCEAN e todas as 30 sub-facetas avaliadas.'
                    : 'Selecione uma dimensão abaixo para conferir a explicação científica completa e as 6 sub-facetas que compõem sua pontuação.'}
                </p>
              </div>
              {!ctx.isCompleteMode && onOpenFacetsExplorer && (
                <button
                  type="button"
                  onClick={onOpenFacetsExplorer}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800 hover:bg-violet-100 dark:hover:bg-violet-900/60 transition cursor-pointer shrink-0 print:hidden"
                >
                  <Compass className="w-4 h-4" />
                  <span>Explorador das 30 Facetas</span>
                </button>
              )}
            </div>

            {!ctx.isCompleteMode && (
              <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 print:hidden">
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
                      <div className="relative w-full bg-slate-200 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                        <div className="absolute left-[40%] top-0 bottom-0 w-0.5 bg-white/70 dark:bg-slate-900/70 z-10" />
                        <div className="absolute left-[60%] top-0 bottom-0 w-0.5 bg-white/70 dark:bg-slate-900/70 z-10" />
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${domainItem.percentage}%`,
                            backgroundColor: domainMeta.color,
                          }}
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Interpretação da sua pontuação
                      </h4>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {domainItem.text}
                      </p>
                      {domainItem.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800 whitespace-pre-line">
                          {domainItem.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Layers className="w-4 h-4 text-violet-500 dark:text-violet-400" />
                          <span>As 6 Sub-facetas de {domainItem.title}</span>
                        </h4>
                        {!ctx.isCompleteMode && (
                          <span className="text-xs text-slate-500 dark:text-slate-400 print:hidden">
                            Clique na faceta para ver a interpretação
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {domainItem.facets.map((facet) => {
                          const facetKey = `${domainItem.domain}-${facet.facet}`;
                          const isExpanded = ctx.isCompleteMode || !!expandedFacets[facetKey];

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

                              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${facet.percentage}%`,
                                    backgroundColor: domainMeta.color,
                                  }}
                                />
                              </div>

                              {isExpanded && (
                                <div className="pt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 whitespace-pre-line">
                                  {facet.text}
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Trabalho & Carreira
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
                Comunicação & Relações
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
                Bem-estar & Estresse
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                O nível de <strong>Neuroticismo</strong> ajuda a antecipar gatilhos de sobrecarga
                emocional, facilitando a adoção prévia de pausas, respiração e estratégias de
                descompressão.
              </p>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'normas',
      orderLabel: '4',
      label: 'Normas Populacionais',
      title: 'Comparativo com a Distribuição Populacional',
      subtitle: 'Posicionamento relativo em relação à curva normal de referência do IPIP-NEO-120',
      icon: <TrendingUp className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs transition-colors">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Comparativo com a Distribuição Populacional
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
            Na população geral, os traços de personalidade Big Five seguem uma curva normal (curva
            de sino ou Gaussiana). A grande maioria das pessoas situa-se na faixa intermediária
            (40% a 60%), enquanto pontuações abaixo de 30% ou acima de 70% representam
            características mais raras e marcantes.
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
                      <span className="text-slate-400 dark:text-slate-500">Média geral: ~50%</span>
                      <span className="font-extrabold text-violet-700 dark:text-violet-400 tabular-nums">
                        Seu valor: {domain.percentage}%
                      </span>
                    </div>
                  </div>

                  <div className="relative w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-200/60 dark:border-slate-700">
                    <div
                      className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-400 dark:bg-slate-500 z-10"
                      title="Média da População (50%)"
                    />
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${domain.percentage}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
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
      title: 'Fundamentação Científica e Catálogo IPIP-NEO-120',
      subtitle: 'Base psicométrica do Modelo dos Cinco Grandes Fatores e explorador de todas as 30 sub-facetas',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: (ctx) => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs space-y-6 transition-colors">
          <div>
            <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
              Base Psicométrica & Normativa
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              O Modelo Big Five (OCEAN) e o Inventário IPIP-NEO-120
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Desenvolvido a partir de décadas de pesquisa lexical e fatorial (Goldberg, Costa & McCrae, Johnson), o
              IPIP-NEO-120 mensura cinco dimensões amplas de personalidade e seis sub-facetas independentes por fator,
              oferecendo alta precisão estrutural para autoconhecimento, desenvolvimento de liderança e adequação de perfil.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-sm">
                <BookOpen className="w-4 h-4" />
                <span>Sobre o Teste & Metodologia</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Consulte a fundamentação científica completa dos 5 grandes domínios, os critérios de inversão de itens e as referências empíricas do IPIP-NEO.
              </p>
              {!ctx.isCompleteMode && (
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition cursor-pointer print:hidden"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Abrir Guia Científico do Big Five</span>
                </button>
              )}
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-violet-700 dark:text-violet-300 font-bold text-sm">
                <Compass className="w-4 h-4" />
                <span>Catálogo das 30 Sub-Facetas</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Pesquise e compare definições detalhadas das 30 sub-facetas que compõem Abertura, Conscienciosidade, Extroversão, Amabilidade e Neuroticismo.
              </p>
              {!ctx.isCompleteMode && onOpenFacetsExplorer && (
                <button
                  type="button"
                  onClick={onOpenFacetsExplorer}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white transition cursor-pointer print:hidden"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Explorar Todas as 30 Sub-Facetas</span>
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
      testName="Big Five (IPIP-NEO-120)"
      instrumentLabel="Modelo dos Cinco Grandes Fatores · OCEAN"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={participantName}
      generationDate={formattedDate}
      accentHex="#8B5CF6"
      completeSubtitle="Relatório Completo · Big Five (OCEAN · 30 Facetas)"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#8B5CF6"
          participantName={participantName}
          badgeText="Relatório Executivo Multidimensional"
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
          summaryQuote={`Avaliação ${results.mode === 'full' ? 'Completa (120 itens)' : 'Rápida (30 itens)'} · ${formattedDate}`}
          summaryText={topDomain.shortDescription}
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="bg-slate-50/90 dark:bg-slate-950/70 rounded-2xl p-3 border border-slate-200 dark:border-white/15 flex flex-col items-center">
              <RadarChart results={results.results} size={230} />
            </div>
          }
        />
      )}
    />
  );
};
