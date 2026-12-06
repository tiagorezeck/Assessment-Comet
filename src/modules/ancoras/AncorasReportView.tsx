/**
 * @license
 * Âncoras de Carreira (Edgar Schein) - Relatório Individual
 * Padronização Visual COMET (Modelo Oficial DISC)
 */

import React, { useState } from 'react';
import {
  AnchorLetter,
  ANCHOR_TUTORIAL_DATA,
  CAREER_ANCHORS,
  QUESTIONS,
  getSynergyAnalysis,
} from './data';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Cpu,
  HeartHandshake,
  Layers,
  Lightbulb,
  ListChecks,
  Rocket,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  SunMedium,
  Target,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
  StandardPrecisionRuler,
} from '../../components/report-standard';

export interface AncorasReportViewProps {
  ratings: Record<number, number>;
  bonus: number[];
  theme?: 'light' | 'dark';
  participantName?: string;
  generationDate?: string;
  onStartNew?: () => void;
  onClose?: () => void;
  onGoToIntegrated?: () => void;
  heroExtra?: React.ReactNode;
  summaryBanner?: React.ReactNode;
}

const ANCHOR_ORDER: AnchorLetter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const BONUS_POINTS = 4;

const ANCHOR_COLOR_MAP: Record<AnchorLetter, string> = {
  A: '#6366F1',
  B: '#8B5CF6',
  C: '#06B6D4',
  D: '#10B981',
  E: '#F59E0B',
  F: '#EC4899',
  G: '#EF4444',
  H: '#14B8A6',
};

function computeAverages(
  ratings: Record<number, number>,
  bonus: number[]
): Record<AnchorLetter, number> {
  const sums: Record<AnchorLetter, number> = {
    A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0,
  };
  QUESTIONS.forEach((q) => {
    const base = ratings[q.number] || 0;
    const extra = bonus.includes(q.number) ? BONUS_POINTS : 0;
    sums[q.anchor] += base + extra;
  });
  const averages: Partial<Record<AnchorLetter, number>> = {};
  ANCHOR_ORDER.forEach((letter) => {
    averages[letter] = sums[letter] / 5;
  });
  return averages as Record<AnchorLetter, number>;
}

function sortAnchorsByScore(
  averages: Record<AnchorLetter, number>
): AnchorLetter[] {
  return ANCHOR_ORDER.slice().sort((a, b) => {
    if (averages[b] !== averages[a]) return averages[b] - averages[a];
    return ANCHOR_ORDER.indexOf(a) - ANCHOR_ORDER.indexOf(b);
  });
}

function AnchorIcon({
  letter,
  className = 'w-5 h-5',
}: {
  letter: AnchorLetter;
  className?: string;
}) {
  switch (letter) {
    case 'A': return <Cpu className={className} />;
    case 'B': return <Briefcase className={className} />;
    case 'C': return <Compass className={className} />;
    case 'D': return <ShieldCheck className={className} />;
    case 'E': return <Rocket className={className} />;
    case 'F': return <HeartHandshake className={className} />;
    case 'G': return <Target className={className} />;
    case 'H': return <SunMedium className={className} />;
    default: return <Sparkles className={className} />;
  }
}

export const AncorasReportView: React.FC<AncorasReportViewProps> = ({
  ratings,
  bonus,
  participantName = 'Participante COMET',
  generationDate,
  onStartNew,
  onClose,
  onGoToIntegrated,
  heroExtra,
  summaryBanner,
}) => {
  const [tutorialFilter, setTutorialFilter] = useState<'all' | 'top' | AnchorLetter>('all');
  const [expandedTutorialLetters, setExpandedTutorialLetters] = useState<Record<string, boolean>>({});

  const averages = computeAverages(ratings, bonus);
  const sortedLetters = sortAnchorsByScore(averages);
  const dominant = sortedLetters[0] || 'A';
  const secondary = sortedLetters[1] || 'B';
  const hasSecondary = secondary && averages[secondary] !== averages[dominant];
  const synergy = getSynergyAnalysis(dominant, secondary);

  const toggleTutorialCard = (letter: AnchorLetter) => {
    setExpandedTutorialLetters((prev) => ({
      ...prev,
      [letter]: !(prev[letter] ?? true),
    }));
  };

  const toggleAllTutorialCards = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    ANCHOR_ORDER.forEach((l) => {
      next[l] = expand;
    });
    setExpandedTutorialLetters(next);
  };

  const profileLetters = [
    { letter: dominant, colorHex: ANCHOR_COLOR_MAP[dominant] },
    ...(hasSecondary ? [{ letter: secondary, colorHex: ANCHOR_COLOR_MAP[secondary] }] : []),
  ];

  const scoreBadges = sortedLetters.slice(0, 4).map((l) => ({
    label: `${l} · ${CAREER_ANCHORS[l].name.split(' ')[0]}`,
    value: `${averages[l].toFixed(1)}/10`,
    colorHex: ANCHOR_COLOR_MAP[l],
  }));

  const sections: StandardReportSection[] = [
    {
      id: 'overview',
      orderLabel: '1',
      label: 'Visão Geral',
      title: 'Visão Geral & Hierarquia das 8 Âncoras',
      subtitle: 'Pilar predominante, ranking de pontuações, guia descomplicado e tabela resumo',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: (ctx) => {
        const effectiveFilter = ctx.isCompleteMode ? 'all' : tutorialFilter;
        return (
          <div className="space-y-6">
            {/* Dominant Highlight Box */}
            <div className="p-6 sm:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <AnchorIcon letter={dominant} className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Pilar Predominante • Âncora {dominant}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      Média {averages[dominant].toFixed(1)} / 10
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {CAREER_ANCHORS[dominant].name}
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                    {CAREER_ANCHORS[dominant].description}
                  </p>
                </div>
              </div>
            </div>

            {/* Visual Ranking Bars */}
            <div className="p-6 sm:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-indigo-500" />
                  <span>Hierarquia das 8 Âncoras no seu Perfil</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Ordenadas da maior média para a menor. Pontuações calculadas incluindo o bônus de +4 pontos distribuídos.
                </p>
              </div>

              <div className="space-y-3.5">
                {sortedLetters.map((letter, idx) => {
                  const anchor = CAREER_ANCHORS[letter];
                  const score = averages[letter];
                  const percentage = Math.min(100, Math.round((score / 10) * 100));
                  const isDominant = letter === dominant;
                  const isSecondary = letter === secondary && hasSecondary;

                  return (
                    <div key={letter} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs w-5 font-bold text-slate-400">
                            #{idx + 1}
                          </span>
                          <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-700 dark:text-slate-300">
                            {letter}
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {anchor.name}
                          </span>
                          {isDominant && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-600 text-white uppercase">
                              Dominante
                            </span>
                          )}
                          {isSecondary && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300">
                              Secundária
                            </span>
                          )}
                        </div>
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                          {score.toFixed(1)} / 10
                        </span>
                      </div>

                      <StandardPrecisionRuler
                        value={percentage}
                        accentColor={ANCHOR_COLOR_MAP[letter] || (isDominant ? '#4F46E5' : isSecondary ? '#9333EA' : '#64748B')}
                        ticks={[25, 50, 75]}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mini Tutorial Descomplicado */}
            <div className="p-6 sm:p-7 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800/40">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Mini Tutorial Descomplicado</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                    O Que É Cada Âncora, Pelo Que É Responsável e Como Adquiri-la
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                    Guia direto para compreender o papel de cada âncora e como desenvolvê-la no dia a dia.
                  </p>
                </div>

                {!ctx.isCompleteMode && (
                  <div className="flex items-center gap-2 self-start sm:self-center print:hidden">
                    <button
                      type="button"
                      onClick={() => toggleAllTutorialCards(true)}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-600 dark:text-slate-300"
                    >
                      Expandir Tudo
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleAllTutorialCards(false)}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-600 dark:text-slate-300"
                    >
                      Recolher Tudo
                    </button>
                  </div>
                )}
              </div>

              {!ctx.isCompleteMode && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs print:hidden">
                  <span className="text-[11px] font-medium text-slate-400 mr-1">Filtrar:</span>
                  <button
                    type="button"
                    onClick={() => setTutorialFilter('all')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                      tutorialFilter === 'all'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Todas as 8
                  </button>
                  <button
                    type="button"
                    onClick={() => setTutorialFilter('top')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                      tutorialFilter === 'top'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Suas Principais ({dominant}
                    {hasSecondary ? ` e ${secondary}` : ''})
                  </button>
                  {sortedLetters.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setTutorialFilter(l)}
                      className={`px-2.5 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                        tutorialFilter === l
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-4">
                {sortedLetters
                  .filter((letter) => {
                    if (effectiveFilter === 'all') return true;
                    if (effectiveFilter === 'top') return letter === dominant || letter === secondary;
                    return letter === effectiveFilter;
                  })
                  .map((letter) => {
                    const tutorial = ANCHOR_TUTORIAL_DATA[letter];
                    const score = averages[letter];
                    const isDominant = letter === dominant;
                    const isSecondary = letter === secondary && hasSecondary;
                    const isExpanded = ctx.isCompleteMode || (expandedTutorialLetters[letter] ?? true);

                    return (
                      <div
                        key={letter}
                        className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                          isDominant
                            ? 'border-indigo-500/50 bg-indigo-50/30 dark:bg-indigo-950/20 shadow-sm'
                            : isSecondary
                            ? 'border-purple-500/40 bg-purple-50/20 dark:bg-purple-950/15'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleTutorialCard(letter)}
                          className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-slate-500/5 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 shadow-sm ${
                                isDominant
                                  ? 'bg-indigo-600 text-white'
                                  : isSecondary
                                  ? 'bg-purple-600 text-white'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                              }`}
                            >
                              <AnchorIcon letter={letter} className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-base text-slate-900 dark:text-slate-100">
                                  Âncora {letter}: {tutorial.title}
                                </span>
                                {isDominant && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
                                    ★ Sua Dominante
                                  </span>
                                )}
                                {isSecondary && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                                    Secundária
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                {tutorial.badge} • Sua pontuação:{' '}
                                <strong className="text-indigo-600 dark:text-indigo-400 font-mono">
                                  {score.toFixed(1)} / 10
                                </strong>
                              </p>
                            </div>
                          </div>

                          {!ctx.isCompleteMode && (
                            <div className="flex items-center gap-2 shrink-0 text-slate-400 print:hidden">
                              <span className="text-xs hidden sm:inline-block font-medium">
                                {isExpanded ? 'Ocultar' : 'Ver tutorial'}
                              </span>
                              {isExpanded ? (
                                <ChevronDown className="w-5 h-5" />
                              ) : (
                                <ChevronRight className="w-5 h-5" />
                              )}
                            </div>
                          )}
                        </button>

                        {isExpanded && (
                          <div className="px-4 sm:px-6 pb-6 pt-3 space-y-4 border-t border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
                            <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-800/40">
                              <div className="flex items-start gap-2.5">
                                <Lightbulb className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold text-xs uppercase tracking-wider text-indigo-600 dark:text-indigo-300 block mb-1">
                                    Em palavras simples:
                                  </span>
                                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                                    "{tutorial.simpleMeaning}"
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <Target className="w-3.5 h-3.5 text-indigo-500" />
                                Pelo que esta âncora é responsável?
                              </span>
                              <p className="text-slate-600 dark:text-slate-300 leading-relaxed pl-5">
                                {tutorial.responsibility}
                              </p>
                            </div>

                            <div className="space-y-2">
                              <span className="font-bold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                O que fazer para desenvolver essa âncora:
                              </span>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-2">
                                {tutorial.howToAcquire.map((item, aIdx) => (
                                  <li
                                    key={aIdx}
                                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-start gap-2 text-xs"
                                  >
                                    <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                                      {aIdx + 1}
                                    </span>
                                    <span className="text-slate-700 dark:text-slate-300 leading-snug">
                                      {item}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                              <div className="p-3 rounded-xl bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 space-y-1">
                                <span className="font-bold text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                  <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                                  Exemplo prático do dia a dia:
                                </span>
                                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                  {tutorial.realLifeExample}
                                </p>
                              </div>

                              <div className="p-3 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/50 dark:border-rose-900/30 space-y-1">
                                <span className="font-bold text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  Sinal de alerta (Se estiver no lugar errado):
                                </span>
                                <p className="text-xs text-rose-700/80 dark:text-rose-300/80 leading-relaxed">
                                  {tutorial.warningSign}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Summary Comparison Table */}
            <div className="p-6 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Tabela Resumo de Afinidade
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="pb-3 font-semibold">Posição</th>
                      <th className="pb-3 font-semibold">Letra</th>
                      <th className="pb-3 font-semibold">Nome da Âncora</th>
                      <th className="pb-3 font-semibold">Classificação</th>
                      <th className="pb-3 font-semibold text-right">Média Final</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {sortedLetters.map((letter, idx) => {
                      const score = averages[letter];
                      const anchor = CAREER_ANCHORS[letter];
                      const level =
                        idx === 0
                          ? 'Primária (Forte)'
                          : idx === 1
                          ? 'Secundária (Ativa)'
                          : score >= 3.5
                          ? 'Moderada'
                          : 'Baixa Afinidade';

                      return (
                        <tr
                          key={letter}
                          className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30"
                        >
                          <td className="py-3 font-mono text-xs text-slate-400">#{idx + 1}</td>
                          <td className="py-3 font-bold text-slate-900 dark:text-white">{letter}</td>
                          <td className="py-3 font-medium text-slate-900 dark:text-slate-100">
                            {anchor.name}
                          </td>
                          <td className="py-3 text-xs text-slate-500 dark:text-slate-400">{level}</td>
                          <td className="py-3 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {score.toFixed(1)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      id: 'anchors',
      orderLabel: '2',
      label: 'As 8 Âncoras',
      title: 'Guia Completo das 8 Âncoras no seu Perfil',
      subtitle: 'Motivadores, fatores de desmotivação, ambiente ideal e dicas práticas de carreira',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => (
        <div className="space-y-4">
          {sortedLetters.map((letter, idx) => {
            const anchor = CAREER_ANCHORS[letter];
            const score = averages[letter];
            const isDominant = letter === dominant;

            return (
              <div
                key={letter}
                className={`p-6 rounded-2xl border bg-white dark:bg-slate-900 transition-all duration-200 shadow-sm ${
                  isDominant
                    ? 'border-indigo-500/60 ring-1 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <AnchorIcon letter={letter} className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          #{idx + 1} • Âncora {letter}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {anchor.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {anchor.name}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">Média:</span>
                    <span className="font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                      {score.toFixed(1)} / 10
                    </span>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-5">
                  {anchor.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" /> O que te motiva
                    </span>
                    <ul className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300 list-disc list-inside">
                      {anchor.motivators.map((mot, mIdx) => (
                        <li key={mIdx}>{mot}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-500 flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5" /> Fatores Desmotivadores
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {anchor.demotivators}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5" /> Ambiente de Trabalho Ideal
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {anchor.idealEnvironment}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Dica de Desenvolvimento
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {anchor.careerTip}
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    💡 Pergunta recomendada para você fazer em entrevistas:
                  </span>{' '}
                  <span className="italic text-slate-600 dark:text-slate-400">
                    "{anchor.interviewQuestion}"
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: 'synergy',
      orderLabel: '3',
      label: 'Sinergia & Carreira',
      title: 'Análise de Sinergia & Decisões de Carreira',
      subtitle: 'Combinação entre âncora principal e secundária, orientações práticas e critérios para analisar uma vaga',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="p-6 sm:p-8 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/40">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Perfil Integrado de Carreira</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {synergy.profileTitle}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {synergy.summary}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 space-y-3">
            <h3 className="font-bold text-sm text-indigo-900 dark:text-indigo-200">
              Recomendações Práticas para suas Próximas Decisões:
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {synergy.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Decision Checklist */}
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Pontos Essenciais para Avaliar uma Proposta de Emprego
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-slate-700 dark:text-slate-300">
                  <strong>Alinhamento com {CAREER_ANCHORS[dominant].name}:</strong> A vaga atende o seu motivador principal sem tentar distorcê-lo?
                </span>
              </div>

              {hasSecondary && (
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700 dark:text-slate-300">
                    <strong>Compatibilidade com {CAREER_ANCHORS[secondary].name}:</strong> O dia a dia dá espaço para suas necessidades secundárias?
                  </span>
                </div>
              )}

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                <span className="text-slate-700 dark:text-slate-300">
                  <strong>Cultura da Empresa:</strong> As lideranças compreendem o valor da sua âncora ou exigem padrões opostos?
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span className="text-slate-700 dark:text-slate-300">
                  <strong>Crescimento a Longo Prazo:</strong> Existe um caminho de carreira que mantém você motivado nos próximos 3 a 5 anos?
                </span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'audit',
      orderLabel: '4',
      label: 'Auditoria (40)',
      title: 'Auditoria de Respostas (40 Afirmações)',
      subtitle: 'Comprovação da fórmula oficial: Média = (Soma das 5 notas + Bônus de 4 pts) ÷ 5',
      icon: <ListChecks className="w-4 h-4" />,
      accentColor: '#64748B',
      render: () => (
        <div className="space-y-5">
          {sortedLetters.map((letter) => {
            const anchor = CAREER_ANCHORS[letter];
            const anchorQuestions = QUESTIONS.filter((q) => q.anchor === letter);
            const anchorScore = averages[letter];

            return (
              <div
                key={letter}
                className="p-5 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400">
                      Âncora {letter}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {anchor.name}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    Média: {anchorScore.toFixed(1)}
                  </span>
                </div>

                <div className="space-y-2">
                  {anchorQuestions.map((q) => {
                    const r = ratings[q.number] || 0;
                    const isBonus = bonus.includes(q.number);

                    return (
                      <div
                        key={q.number}
                        className="text-xs flex items-start justify-between gap-3 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                      >
                        <div className="flex-1">
                          <span className="font-bold text-slate-400 mr-2">#{q.number}</span>
                          <span className="text-slate-700 dark:text-slate-300">{q.text}</span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono">
                            Nota: {r}
                          </span>
                          {isBonus && (
                            <span className="font-bold px-2 py-0.5 rounded bg-amber-500 text-white text-[10px]">
                              +4 Bônus
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="ancoras"
      testName="Âncoras de Carreira (P³)"
      instrumentLabel="Âncoras de Carreira • Edgar Schein (MIT)"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={participantName || 'Participante COMET'}
      generationDate={generationDate}
      accentHex="#6366F1"
      onRetake={onStartNew}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#6366F1"
          participantName={participantName || 'Participante COMET'}
          badgeText="ÁREA MENTALIDADE • P³ ÂNCORAS DE CARREIRA"
          profileCode={`Âncora ${dominant}`}
          profileTitle={CAREER_ANCHORS[dominant].name}
          profileLetters={profileLetters}
          scoreBadges={scoreBadges}
          leftExtra={
            <div className="space-y-3 pt-1">
              {heroExtra}
              {onGoToIntegrated && (
                <button
                  type="button"
                  onClick={onGoToIntegrated}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-xs cursor-pointer print:hidden"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Ver Dossiê Integrado P³</span>
                </button>
              )}
            </div>
          }
          rightVisual={
            <div className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/15 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                4 Principais Âncoras (Escala 0 a 10)
              </div>
              <div className="space-y-2">
                {sortedLetters.slice(0, 4).map((l) => {
                  const pct = Math.min(100, Math.round((averages[l] / 10) * 100));
                  return (
                    <div key={l} className="space-y-1 text-xs">
                      <div className="flex justify-between gap-2 font-bold text-slate-800 dark:text-slate-100">
                        <span>
                          [{l}] {CAREER_ANCHORS[l].name}
                        </span>
                        <span className="font-mono tabular-nums shrink-0">{averages[l].toFixed(1)}</span>
                      </div>
                      <StandardPrecisionRuler
                        value={pct}
                        accentColor={ANCHOR_COLOR_MAP[l]}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          }
          summarySubtitle="PERFIL DE ÂNCORAS DE CARREIRA"
          summaryQuote={synergy.profileTitle}
          summaryText={(() => {
            const second = sortedLetters[1];
            const firstSummary = CAREER_ANCHORS[dominant].summary.replace(/\.$/, '').charAt(0).toLowerCase() + CAREER_ANCHORS[dominant].summary.replace(/\.$/, '').slice(1);
            const secondSummary = CAREER_ANCHORS[second].summary.replace(/\.$/, '').charAt(0).toLowerCase() + CAREER_ANCHORS[second].summary.replace(/\.$/, '').slice(1);
            return `Sua âncora dominante é ${CAREER_ANCHORS[dominant].name} (${averages[dominant].toFixed(1)}/10), acompanhada por ${CAREER_ANCHORS[second].name} (${averages[second].toFixed(1)}/10) — combinação "${synergy.profileTitle}". Na prática, para se sentir realizado no trabalho você ${firstSummary} e também ${secondSummary}.`;
          })()}
          summaryBody={summaryBanner}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};

export default AncorasReportView;
