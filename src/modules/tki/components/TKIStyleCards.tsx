import React, { useState } from 'react';
import { TKIAssessmentResult, TKIMode, PercentileLevel } from '../types/tki';
import { TKI_PROFILES } from '../data/tkiProfiles';
import {
  Sparkles,
  Award,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  HelpCircle,
  Compass,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from 'lucide-react';

interface TKIStyleCardsProps {
  result: TKIAssessmentResult;
  embedded?: boolean;
}

export const TKIStyleCards: React.FC<TKIStyleCardsProps> = ({ result, embedded = false }) => {
  const { scores, dominantMode, secondaryMode } = result;

  const modeKeys: TKIMode[] = [
    'competing',
    'collaborating',
    'compromising',
    'avoiding',
    'accommodating',
  ];

  const [selectedFilter, setSelectedFilter] = useState<'all' | TKIMode>('all');
  const [expandedLevels, setExpandedLevels] = useState<Record<string, boolean>>({});

  const toggleLevelExpansion = (modeKey: string) => {
    setExpandedLevels((prev) => ({
      ...prev,
      [modeKey]: !prev[modeKey],
    }));
  };

  const displayedModes =
    selectedFilter === 'all' ? modeKeys : modeKeys.filter((m) => m === selectedFilter);

  return (
    <div
      className={
        embedded
          ? 'space-y-6'
          : 'w-full rounded-3xl bg-white dark:bg-slate-900 p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-indigo-600 text-white">
              DIAGNÓSTICO APROFUNDADO
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
              Os 5 Modos de Thomas-Kilmann
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-2">
            O Que São os 5 Comportamentos e Como Você se Posiciona em Cada Um
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl mt-1 leading-relaxed">
            Nenhum estilo é bom ou ruim por si só. A eficácia está na dosagem: veja o que
            cada comportamento significa conceitualmente e a análise personalizada para a sua
            frequência real (<strong>Baixo</strong>, <strong>Médio</strong> ou{' '}
            <strong>Alto</strong>).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 print:hidden">
          <button
            type="button"
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              selectedFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Todos os 5
          </button>
          {modeKeys.map((m) => {
            const p = TKI_PROFILES[m];
            const isSelected = selectedFilter === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedFilter(m)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm border border-slate-200 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: p.color.accent }}
                />
                <span className="hidden sm:inline">{p.portugueseName}</span>
                <span className="sm:hidden">{p.code}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-6">
        {displayedModes.map((mode) => {
          const profile = TKI_PROFILES[mode];
          const userScore = scores[mode];
          const userLevel = userScore.percentileLevel;
          const activeLevelDetail = profile.levelInterpretations[userLevel];
          const isDominant = dominantMode === mode;
          const isSecondary = secondaryMode === mode;
          const isExpanded = !!expandedLevels[mode];

          const otherLevels: PercentileLevel[] = (['low', 'medium', 'high'] as PercentileLevel[]).filter(
            (lvl) => lvl !== userLevel
          );

          return (
            <div
              key={mode}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isDominant
                  ? 'bg-white dark:bg-slate-900 border-indigo-400 dark:border-indigo-500/50 shadow-md ring-1 ring-indigo-500/20'
                  : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 shadow-sm'
              }`}
            >
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-sm shrink-0 border"
                    style={{
                      backgroundColor: `${profile.color.accent}18`,
                      borderColor: `${profile.color.accent}45`,
                      color: profile.color.accent,
                    }}
                  >
                    {profile.code}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                        {profile.portugueseName}{' '}
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                          ({profile.englishName})
                        </span>
                      </h3>

                      {isDominant && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/40 flex items-center gap-1">
                          <Award className="w-3 h-3 text-amber-500" />
                          <span>Estilo Principal</span>
                        </span>
                      )}

                      {isSecondary && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-500/40">
                          Estilo Secundário
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>{profile.dimensions.winLoseRatio}</span>
                      <span>•</span>
                      <span>
                        Assertividade: <strong>{profile.dimensions.assertiveness}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Cooperatividade: <strong>{profile.dimensions.cooperativeness}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white font-mono tabular-nums">
                      {userScore.rawScore}{' '}
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                        / 12 pts
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {userScore.percentage}% das respostas
                    </div>
                  </div>

                  {userLevel === 'high' && (
                    <div className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-400 flex items-center gap-1.5 text-xs font-bold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>ALTO (&gt;75%)</span>
                    </div>
                  )}

                  {userLevel === 'low' && (
                    <div className="px-3 py-1.5 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 border border-cyan-300 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-400 flex items-center gap-1.5 text-xs font-bold">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>BAIXO (&lt;25%)</span>
                    </div>
                  )}

                  {userLevel === 'medium' && (
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>MÉDIO (25-75%)</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs uppercase tracking-wider">
                    <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>1. O que é o comportamento de {profile.portugueseName}?</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                    {profile.overview}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-xs uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>2. Como você se posiciona em relação a ele</span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      Faixa: {activeLevelDetail.levelTitle.split('|')[0].trim()}
                    </span>
                  </div>

                  <div
                    className={`p-4 sm:p-5 rounded-xl border space-y-3 ${
                      userLevel === 'high'
                        ? 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-500/30'
                        : userLevel === 'low'
                        ? 'bg-cyan-50/70 dark:bg-cyan-950/20 border-cyan-200 dark:border-cyan-500/30'
                        : 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/30'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className="text-base mt-0.5">
                        {userLevel === 'high' ? '⚠️' : userLevel === 'low' ? '🛡️' : '⚖️'}
                      </span>
                      <div className="space-y-1.5">
                        <div
                          className={`font-bold text-sm sm:text-base ${
                            userLevel === 'high'
                              ? 'text-amber-800 dark:text-amber-300'
                              : userLevel === 'low'
                              ? 'text-cyan-800 dark:text-cyan-300'
                              : 'text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {activeLevelDetail.levelTitle}
                        </div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-xs sm:text-sm">
                          {activeLevelDetail.meaning}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-300">
                        Como isso costuma se manifestar no seu dia a dia profissional:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
                        {activeLevelDetail.behaviorSigns.map((sign, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-indigo-600 dark:text-indigo-400 font-bold">•</span>
                            <span className="leading-relaxed">{sign}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800/80 flex items-start gap-2.5 bg-white/80 dark:bg-slate-950/40 p-3 rounded-lg">
                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                        <strong className="text-amber-700 dark:text-amber-300">
                          Dica prática para calibrar este nível:{' '}
                        </strong>
                        {activeLevelDetail.calibrationTip}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/70 dark:bg-slate-950/40">
                  <button
                    type="button"
                    onClick={() => toggleLevelExpansion(mode)}
                    className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-slate-100 dark:hover:bg-slate-900/60 transition-colors text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>
                        Curiosidade Metodológica: O que significaria ter{' '}
                        {profile.portugueseName} em outros níveis?
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-white dark:bg-slate-950/80 text-xs">
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                        Para fins de comparação e aprendizado, veja como outras pessoas com
                        faixas diferentes se comportam neste mesmo estilo:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {otherLevels.map((lvl) => {
                          const otherDetail = profile.levelInterpretations[lvl];
                          return (
                            <div
                              key={lvl}
                              className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-1.5"
                            >
                              <div className="font-bold text-slate-900 dark:text-slate-200 flex items-center justify-between">
                                <span>{otherDetail.levelTitle.split('|')[0].trim()}</span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {lvl === 'low'
                                    ? 'Faixa Baixa'
                                    : lvl === 'medium'
                                    ? 'Faixa Média'
                                    : 'Faixa Alta'}
                                </span>
                              </div>
                              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
                                {otherDetail.meaning}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
