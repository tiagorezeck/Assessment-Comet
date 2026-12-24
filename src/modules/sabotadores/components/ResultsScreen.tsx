import React, { useEffect, useState, useMemo } from 'react';
import { SABOTEURS, Saboteur } from '../data/saboteurs';
import { getSaboteurLevelInsights, TIERS } from '../data/saboteurLevels';
import confetti from 'canvas-confetti';
import {
  ShieldAlert,
  Sparkles,
  Info,
  ChevronDown,
  BookOpen,
  SlidersHorizontal,
  ChevronRight,
  Award,
  LayoutDashboard,
  Eye,
} from 'lucide-react';
import { SaboteursPanelCharts } from './SaboteursPanelCharts';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';
import {
  MaasAttentionalResult,
  MaasSabotadoresSection,
  SaboteurIntegrationProfile,
} from '../../maas_autorregulacao';

const SABOTEUR_TIER_HEX: Record<string, string> = {
  dormant: '#94A3B8',
  low: '#38BDF8',
  moderate: '#F59E0B',
  high: '#F97316',
  critical: '#EF4444',
};

interface ResultsScreenProps {
  answers: (number | null)[];
  maasResult?: MaasAttentionalResult | null;
  participantName?: string;
  onRetake: () => void;
  onClose?: () => void;
  onOpenGuide: (saboteurKey?: string) => void;
  isSample?: boolean;
}

interface SaboteurScore {
  saboteur: Saboteur;
  score: number;
  percentage: number;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  answers,
  maasResult = null,
  participantName = 'Participante',
  onRetake,
  onClose,
  onOpenGuide,
  isSample = false,
}) => {
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [showTierLegend, setShowTierLegend] = useState<boolean>(false);

  const scores: SaboteurScore[] = useMemo(() => {
    return SABOTEURS.map((s, si) => {
      let validSum = 0;
      let validCount = 0;
      for (let qi = 0; qi < 5; qi++) {
        const globalIdx = si * 5 + qi;
        const val = answers[globalIdx];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 1 && val <= 5) {
          validSum += val;
          validCount++;
        }
      }
      const total = validCount > 0 ? Math.round((validSum / validCount) * 5) : 15;
      return {
        saboteur: s,
        score: total,
        percentage: Math.max(0, Math.min(100, Math.round(((total - 5) / 20) * 100))),
      };
    }).sort((a, b) => b.score - a.score);
  }, [answers]);

  const top1 = scores[0];
  const top2 = scores[1];
  const gap = top1.score - top2.score;

  const toggleCard = (key: string) => {
    setExpandedKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const allExpanded = scores.every((s) => expandedKeys[s.saboteur.key]);
  const toggleAll = () => {
    if (allExpanded) {
      setExpandedKeys({});
    } else {
      const all: Record<string, boolean> = {};
      scores.forEach((s) => {
        all[s.saboteur.key] = true;
      });
      setExpandedKeys(all);
    }
  };

  useEffect(() => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#10b981', '#1e293b', '#fde68a'],
      });
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const sections: StandardReportSection[] = [
    {
      id: 'painel',
      orderLabel: '1',
      label: 'Painel',
      title: 'Painel Analítico dos Sabotadores (Inteligência Positiva)',
      subtitle: 'Visão gráfica integrada por radar, eixos emocionais, faixas de risco e margem do Sábio',
      icon: <LayoutDashboard className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: (ctx) => <SaboteursPanelCharts scores={scores} isDark={ctx.isDark} />,
    },
    {
      id: 'principais',
      orderLabel: '2',
      label: 'Principais Sabotadores',
      title: 'Sabotador Principal & Sabotador Coadjuvante',
      subtitle: 'As duas vozes automáticas de maior impacto em decisões, reações e pressão',
      icon: <ShieldAlert className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: () => (
        <div className="space-y-6">
          {isSample && (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/60 rounded-2xl p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  <strong>Relatório de Demonstração:</strong> Perfil pré-preenchido para exploração dos antídotos e faixas de intensidade.
                </span>
              </div>
              <button
                type="button"
                onClick={onRetake}
                className="px-4 py-2 bg-amber-600 text-white hover:bg-amber-500 rounded-xl font-semibold text-xs whitespace-nowrap cursor-pointer transition-all shrink-0"
              >
                Fazer Meu Teste Real (45 Questões)
              </button>
            </div>
          )}

          {/* Primary Saboteur Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="bg-slate-900 dark:bg-slate-950 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
                  <span>Sabotador Principal · Maior Intensidade</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-white">
                  {top1.saboteur.name}
                </h2>
                <div className="text-xs text-slate-300 font-medium">
                  Nome original do modelo: {top1.saboteur.englishName}
                </div>
              </div>

              <div className="sm:text-right shrink-0">
                <div className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                  Pontuação
                </div>
                <div className="font-serif text-3xl sm:text-5xl font-bold text-amber-300 tabular-nums">
                  {top1.score}
                  <span className="text-base sm:text-lg font-normal text-slate-300 opacity-80">
                    {' '}
                    / 25
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>A Mentira Narrada por este Sabotador</span>
                </div>
                <p className="font-serif text-lg sm:text-xl italic text-amber-950 dark:text-amber-100 font-medium leading-snug">
                  "{top1.saboteur.lie}"
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Como ele sabota sua vida, trabalho e relações
                </h3>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {top1.saboteur.description}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Sinais Clássicos de Ativação
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {top1.saboteur.keySigns.map((sign, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{sign}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-2xl p-5 sm:p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Antídoto & Como Neutralizar este Padrão</span>
                </div>
                <p className="text-sm sm:text-base text-emerald-950 dark:text-emerald-100 leading-relaxed font-medium">
                  {top1.saboteur.antidote}
                </p>
                <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-800/50 text-xs text-emerald-800 dark:text-emerald-300 italic">
                  {top1.saboteur.growthTip}
                </div>
              </div>
            </div>
          </div>

          {/* Secondary Saboteur Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="bg-emerald-950 dark:bg-emerald-950/90 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-900">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-200 uppercase tracking-wider">
                  <span>Sabotador Secundário · Coadjuvante</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-white">
                  {top2.saboteur.name}
                </h2>
                <div className="text-xs text-emerald-200/80 font-medium">
                  Nome original do modelo: {top2.saboteur.englishName}
                </div>
              </div>

              <div className="sm:text-right shrink-0">
                <div className="text-xs text-emerald-200/80 uppercase tracking-wider font-semibold">
                  Pontuação
                </div>
                <div className="font-serif text-3xl sm:text-5xl font-bold text-white tabular-nums">
                  {top2.score}
                  <span className="text-base sm:text-lg font-normal text-emerald-200 opacity-80">
                    {' '}
                    / 25
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>A Mentira Narrada por este Sabotador</span>
                </div>
                <p className="font-serif text-lg sm:text-xl italic text-amber-950 dark:text-amber-100 font-medium leading-snug">
                  "{top2.saboteur.lie}"
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  Como ele influencia seus comportamentos
                </h3>
                <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  {top2.saboteur.description}
                </p>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Estratégia de Neutralização</span>
                </div>
                <p className="text-sm sm:text-base text-emerald-950 dark:text-emerald-100 leading-relaxed">
                  {top2.saboteur.antidote}
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'ranking',
      orderLabel: '3',
      label: 'Ranking dos 9',
      title: 'Ranking Completo dos 9 Sabotadores da Mente',
      subtitle: 'Comparativo por pontuação, faixa de intensidade, impacto prático e estratégias de neutralização',
      icon: <SlidersHorizontal className="w-4 h-4" />,
      accentColor: '#D97706',
      render: (ctx) => {
        const tierBoxOpen = ctx.isCompleteMode || showTierLegend;
        return (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  Ranking dos 9 Sabotadores da Mente
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Explore cada sabotador para visualizar como ele opera e como neutralizá-lo.
                </p>
              </div>

              {!ctx.isCompleteMode && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenGuide()}
                    className="text-xs font-semibold text-amber-700 dark:text-amber-300 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Enciclopédia</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTierLegend(!showTierLegend)}
                    className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Faixas de Intensidade</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleAll}
                    className="text-xs font-semibold text-slate-800 dark:text-slate-200 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    {allExpanded ? 'Recolher todos' : 'Expandir todos'}
                  </button>
                </div>
              )}
            </div>

            {tierBoxOpen && (
              <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                    Critérios de Intensidade dos Sabotadores
                  </span>
                  {!ctx.isCompleteMode && (
                    <button
                      type="button"
                      onClick={() => setShowTierLegend(false)}
                      className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white underline cursor-pointer"
                    >
                      Fechar
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                  {TIERS.map((tier) => (
                    <div
                      key={tier.key}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-col justify-between"
                    >
                      <div className="space-y-1">
                        <span className="font-bold text-slate-900 dark:text-white block">
                          {tier.label}
                        </span>
                        <span className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold block">
                          {tier.minPct}% a {tier.maxPct}%
                        </span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                          {tier.summary}
                        </p>
                      </div>
                      <div className={`h-1.5 w-full ${tier.barColor} rounded-full mt-2`} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              {scores.map((item, idx) => {
                const isTop1 = idx === 0;
                const isTop2 = idx === 1;
                const isExpanded = ctx.isCompleteMode || !!expandedKeys[item.saboteur.key];
                const insights = getSaboteurLevelInsights(item.saboteur, item.percentage);
                const tier = insights.tier;

                return (
                  <div
                    key={item.saboteur.key}
                    className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                      isExpanded
                        ? 'border-slate-300 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-950/40 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => !ctx.isCompleteMode && toggleCard(item.saboteur.key)}
                      className="w-full p-4 sm:p-5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group focus:outline-none"
                      aria-expanded={isExpanded}
                    >
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums text-slate-400 font-mono text-xs font-semibold w-6">
                          #{idx + 1}
                        </span>

                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-serif text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                            {item.saboteur.name}
                          </span>

                          {isTop1 && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200 bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-700/60">
                              Principal
                            </span>
                          )}

                          {isTop2 && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-200 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-700/60">
                              Coadjuvante
                            </span>
                          )}

                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${tier.badgeBg} ${tier.badgeTextCol} ${tier.borderColor}`}
                          >
                            {tier.label}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="flex items-center gap-2 tabular-nums">
                          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                            ({item.percentage}%)
                          </span>
                          <span className="font-serif font-bold text-slate-900 dark:text-white text-base sm:text-lg">
                            {item.score}{' '}
                            <span className="text-xs font-normal text-slate-400">/ 25</span>
                          </span>
                        </div>

                        {!ctx.isCompleteMode && (
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                              isExpanded
                                ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 rotate-180 shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <ChevronDown className="w-4 h-4 transition-transform duration-200" />
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="px-4 sm:px-5 pb-3">
                      <StandardPrecisionRuler
                        value={item.percentage}
                        accentColor={SABOTEUR_TIER_HEX[tier.key] || '#F59E0B'}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>

                    {isExpanded && (
                      <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-4 bg-white dark:bg-slate-900">
                        <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800">
                          <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {isTop1 || isTop2 ? (
                              <>
                                <strong>Sabotador em destaque principal:</strong> Este padrão está entre os seus dois maiores.
                              </>
                            ) : (
                              <>
                                <strong>Contraponto com os líderes:</strong> Este sabotador pontuou abaixo dos dois principais.
                              </>
                            )}
                          </span>
                        </div>

                        <div className="text-xs italic text-slate-600 dark:text-slate-300 border-l-2 border-amber-500 pl-3 py-0.5">
                          Mentira que ele conta:{' '}
                          <span className="font-medium text-slate-800 dark:text-slate-100 font-serif">
                            "{item.saboteur.lie}"
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          <div className="bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-800/50 rounded-xl p-4 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                              <span>O que ele faz no seu dia a dia?</span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {insights.whatItDoes}
                            </p>
                          </div>

                          <div className="bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-800/50 rounded-xl p-4 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
                              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>Como minimizar o impacto?</span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                              {insights.howToMinimize}
                            </p>
                          </div>
                        </div>

                        {!ctx.isCompleteMode && (
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-slate-400">
                              {item.saboteur.keySigns.length} sinais clássicos mapeados na enciclopédia
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenGuide(item.saboteur.key)}
                              className="text-xs font-semibold text-slate-800 dark:text-amber-300 hover:text-amber-700 dark:hover:text-amber-200 flex items-center gap-1 cursor-pointer hover:underline"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Ver perfil completo na Enciclopédia</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      },
    },
    {
      id: 'plano',
      orderLabel: '4',
      label: 'Plano de Autoliderança',
      title: 'Como Desarmar seus Sabotadores no Dia a Dia',
      subtitle: 'Passos práticos da Inteligência Positiva para retomar a clareza emocional',
      icon: <Award className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 space-y-8 shadow-xs">
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
              Plano Prático no Dia a Dia
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Como desarmar seus sabotadores no dia a dia
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Passos simples para sair do piloto automático e agir com mais calma e consciência
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-white font-bold flex items-center justify-center text-sm">
                1
              </div>
              <h4 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                Dê Nome no Momento Exato
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Ao notar ansiedade, fuga ou cobrança exagerada, diga mentalmente:{' '}
                <em>"Esse não sou eu, é o meu {top1.saboteur.name} querendo assumir o controle."</em>
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-white font-bold flex items-center justify-center text-sm">
                2
              </div>
              <h4 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                A Pausa dos 10 Segundos
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Respire fundo três vezes e sinta os pés apoiados no chão. Essa pausa simples reduz a reação impulsiva e ajuda você a voltar a pensar com clareza.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500 text-white font-bold flex items-center justify-center text-sm">
                3
              </div>
              <h4 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                Aplique o Hábito Antídoto
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Substitua o impulso automático pela estratégia indicada para o {top1.saboteur.name}:{' '}
                {top1.saboteur.antidote}
              </p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  if (maasResult) {
    const topIntegrationSaboteurs: SaboteurIntegrationProfile[] = scores.slice(0, 2).map((s) => {
      const ins = getSaboteurLevelInsights(s.saboteur, s.percentage);
      return {
        key: s.saboteur.key,
        name: s.saboteur.name,
        score: s.percentage,
        levelLabel: ins.tier.label,
        rootSummary: s.saboteur.shortDescription,
        sageAntidote: s.saboteur.antidote,
      };
    });

    sections.push({
      id: 'consciencia_maas',
      orderLabel: '5',
      label: 'Presença (MAAS)',
      title: 'Consciência Atencional (Base MAAS) & Integração Sabotadores',
      subtitle:
        'Subescala Consciência Atencional COMET (15 itens) e cruzamento de piloto automático com seus sabotadores ativos.',
      icon: <Eye className="w-4 h-4" />,
      accentColor: '#0D9488',
      render: () => (
        <MaasSabotadoresSection
          maasResult={maasResult}
          topSaboteurs={topIntegrationSaboteurs}
          participantName={participantName}
        />
      ),
    });
  }

  return (
    <StandardReportShell
      testId="sabotadores"
      testName="MAAS Sabotadores — Padrões Mentais e Autoconsciência"
      instrumentLabel="MAAS Sabotadores — Padrões Mentais e Autoconsciência"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={participantName}
      accentHex="#F59E0B"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#F59E0B"
          participantName={participantName}
          badgeText="Inteligência Positiva · 45 Afirmações"
          profileCode={`${top1.score}/25 (${top1.percentage}%)`}
          profileTitle={`${top1.saboteur.name} • Coadjuvante: ${top2.saboteur.name}`}
          scoreBadges={[
            {
              label: `1º ${top1.saboteur.name}`,
              value: `${top1.score}/25`,
              colorHex: '#D97706',
            },
            {
              label: `2º ${top2.saboteur.name}`,
              value: `${top2.score}/25`,
              colorHex: '#059669',
            },
            {
              label: 'Diferença',
              value: `${gap} pts`,
              colorHex: '#475569',
            },
          ]}
          rightVisual={
            <div className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 space-y-2.5">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Top 4 Sabotadores
              </div>
              {scores.slice(0, 4).map((s, i) => (
                <div key={s.saboteur.key} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {i + 1}. {s.saboteur.name}
                    </span>
                    <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white shrink-0">
                      {s.score}/25 ({s.percentage}%)
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={s.percentage}
                    accentColor="#F59E0B"
                    ticks={[25, 50, 75]}
                    size="sm"
                  />
                </div>
              ))}
            </div>
          }
          summarySubtitle="Como seus Dois Principais Sabotadores Atuam Juntos"
          summaryText={(() => {
            const desc1 = top1.saboteur.shortDescription.replace(/\.$/, '').charAt(0).toLowerCase() + top1.saboteur.shortDescription.replace(/\.$/, '').slice(1);
            const desc2 = top2.saboteur.shortDescription.replace(/\.$/, '').charAt(0).toLowerCase() + top2.saboteur.shortDescription.replace(/\.$/, '').slice(1);
            return gap >= 5
              ? `Seu sabotador principal é ${top1.saboteur.name} (${top1.score}/25 · ${top1.percentage}%), seguido por ${top2.saboteur.name} (${top2.score}/25 · ${top2.percentage}%). Na prática, sob cobrança você tende a agir por ${desc1} e, secundariamente, por ${desc2}, gerando desgaste quando esses hábitos automáticos assumem o controle.`
              : `Seus dois sabotadores principais atuam juntos quase no mesmo nível: ${top1.saboteur.name} (${top1.percentage}%) e ${top2.saboteur.name} (${top2.percentage}%). Na prática, diante de pressão você alterna entre ${desc1} e ${desc2}, aumentando a tensão se não pausar para acionar o Sábio interno.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
