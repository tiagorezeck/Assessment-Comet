import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
  Smile,
  Flame,
  Users,
  Compass,
  Award,
  HeartPulse,
  CloudRain,
  UserMinus,
  LayoutDashboard,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { PermaScores, PillarKey, SubscaleKey, TipsCategoryKey } from '../types/perma';
import { PILLARS_INFO } from '../data/tips';
import { PERMA_QUESTIONS } from '../data/questions';
import {
  getVerdictForScores,
  getScoreClassification,
  getDistressClassification,
} from '../data/verdicts';
import { normalizeScoresRecord } from '../utils/scoring';
import { PermaRadarChart } from './PermaRadarChart';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';

const PILLAR_ACCENT_HEX: Record<PillarKey, string> = {
  pos: '#10B981',
  eng: '#F59E0B',
  rel: '#3B82F6',
  mea: '#8B5CF6',
  acc: '#06B6D4',
};

interface ResultScreenProps {
  scores: Partial<PermaScores>;
  answers?: Record<string, number>;
  participantName?: string;
  participantEmail?: string;
  celebrate?: boolean;
  onRetake: () => void;
  onOpenTipsForPillar?: (categoryKey: TipsCategoryKey) => void;
  onOpenAbout?: () => void;
  onOpenShareSummary?: () => void;
  onClose?: () => void;
  canViewAudit?: boolean;
}

const PILLAR_COLORS: Record<PillarKey, string> = {
  pos: '#F59E0B',
  eng: '#06B6D4',
  rel: '#F43F5E',
  mea: '#8B5CF6',
  acc: '#10B981',
};

export const ResultScreen: React.FC<ResultScreenProps> = ({
  scores: rawScores,
  answers,
  participantName,
  participantEmail,
  celebrate = false,
  onRetake,
  onOpenAbout,
  onClose,
  canViewAudit = false,
}) => {
  const scores = normalizeScoresRecord(rawScores);
  const verdictData = getVerdictForScores(scores);
  const overallClass = getScoreClassification(scores.overall);
  const negClass = getDistressClassification(scores.neg);
  const lonelinessClass = getDistressClassification(scores.loneliness);
  const healthClass = getScoreClassification(scores.health);

  useEffect(() => {
    if (!celebrate) return;
    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  }, [rawScores, celebrate]);

  const pillarCards: { key: PillarKey; score: number }[] = [
    { key: 'pos', score: scores.pos },
    { key: 'eng', score: scores.eng },
    { key: 'rel', score: scores.rel },
    { key: 'mea', score: scores.mea },
    { key: 'acc', score: scores.acc },
  ];

  const guideMeta = PILLARS_INFO[verdictData.recommendedGuide];
  const participantDisplay = participantName || participantEmail || 'Participante';

  const getScoreBadgeForCategory = (cat: TipsCategoryKey) => {
    if (cat === 'regulation') {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <span className={`px-2.5 py-0.5 rounded-md font-semibold ${negClass.badgeClass}`}>
            Emoções Negativas: {scores.neg.toFixed(1)}/10
          </span>
          <span className={`px-2.5 py-0.5 rounded-md font-semibold ${healthClass.badgeClass}`}>
            Saúde Física: {scores.health.toFixed(1)}/10
          </span>
          <span className={`px-2.5 py-0.5 rounded-md font-semibold ${lonelinessClass.badgeClass}`}>
            Solidão: {scores.loneliness.toFixed(1)}/10
          </span>
        </div>
      );
    }

    const scoreMap: Record<PillarKey, number> = {
      pos: scores.pos,
      eng: scores.eng,
      rel: scores.rel,
      mea: scores.mea,
      acc: scores.acc,
    };
    const score = scoreMap[cat];
    const cls = getScoreClassification(score);
    return (
      <div className="flex items-center gap-2 text-xs tabular-nums">
        <span className="font-extrabold text-slate-900 dark:text-white text-sm">
          {score.toFixed(1)} / 10
        </span>
        <span className={`px-2.5 py-0.5 rounded-md font-semibold ${cls.badgeClass}`}>
          {cls.label}
        </span>
      </div>
    );
  };

  const renderCategoryReportBlock = (catKey: TipsCategoryKey, showPracticalRule: boolean) => {
    const info = PILLARS_INFO[catKey];
    const isRecommended = verdictData.recommendedGuide === catKey;

    const matchingSubscales: SubscaleKey[] =
      catKey === 'regulation' ? ['neg', 'health', 'loneliness'] : [catKey];

    const relatedQuestions =
      answers && Object.keys(answers).some((k) => k.startsWith('q'))
        ? PERMA_QUESTIONS.filter((q) => matchingSubscales.includes(q.subscale))
        : [];

    return (
      <div key={catKey} className="space-y-5">
        <div className={`p-5 sm:p-6 rounded-2xl border ${info.bgLight}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3">
              <span
                className={`px-3 h-8 rounded-lg flex items-center justify-center font-bold text-slate-950 text-xs shrink-0 ${info.gradient}`}
              >
                {info.letter}
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {info.name}
                  </h3>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-normal">
                    · {info.englishName}
                  </span>
                  {isRecommended && (
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-300">
                      · Foco Recomendado
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                  {info.tagline}
                </p>
              </div>
            </div>
            <div className="shrink-0">{getScoreBadgeForCategory(catKey)}</div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {info.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {info.tips.map((tipGroup, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs"
            >
              <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mb-3.5">
                {tipGroup.title}
              </h4>
              <ul className="space-y-2.5">
                {tipGroup.points.map((point, ptIdx) => (
                  <li
                    key={ptIdx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {canViewAudit && relatedQuestions.length > 0 && answers && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-3">
              Respostas Individuais Registradas Nesta Dimensão
            </h4>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {relatedQuestions.map((q) => (
                <div key={q.id} className="py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm">
                  <span className="text-slate-700 dark:text-slate-300">
                    <strong className="text-slate-500 dark:text-slate-400 tabular-nums mr-1.5">
                      Q{q.number}.
                    </strong>
                    {q.text}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums shrink-0">
                    {answers[q.id] ?? 0} / 10
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showPracticalRule && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-start gap-3 shadow-xs">
            <Lightbulb className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-sm font-semibold text-slate-900 dark:text-white block">
                Regra Prática da Psicologia Positiva
              </strong>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                Escolha apenas uma pequena ação desta seção para praticar nos próximos 7 dias
                seguidos. A constância diária gera mudanças duradouras sem causar sobrecarga.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const individualSummaries: {
    title: string;
    code: string;
    score: number;
    isInverse?: boolean;
    summary: string;
    targetTab: TipsCategoryKey;
  }[] = [
    {
      title: 'Emoções Positivas',
      code: 'P',
      score: scores.pos,
      summary: `${getScoreClassification(scores.pos).description} (Média dos itens 3, 13 e 22).`,
      targetTab: 'pos',
    },
    {
      title: 'Engajamento & Flow',
      code: 'E',
      score: scores.eng,
      summary: `${getScoreClassification(scores.eng).description} (Média dos itens 2, 10 e 17).`,
      targetTab: 'eng',
    },
    {
      title: 'Relacionamentos Positivos',
      code: 'R',
      score: scores.rel,
      summary: `${getScoreClassification(scores.rel).description} (Média dos itens 8, 19 e 21).`,
      targetTab: 'rel',
    },
    {
      title: 'Sentido & Propósito',
      code: 'M',
      score: scores.mea,
      summary: `${getScoreClassification(scores.mea).description} (Média dos itens 7, 9 e 20).`,
      targetTab: 'mea',
    },
    {
      title: 'Realização & Maestria',
      code: 'A',
      score: scores.acc,
      summary: `${getScoreClassification(scores.acc).description} (Média dos itens 1, 5 e 15).`,
      targetTab: 'acc',
    },
    {
      title: 'Emoções Negativas',
      code: 'N',
      score: scores.neg,
      isInverse: true,
      summary: `${getDistressClassification(scores.neg).description} (Média dos itens 4, 14 e 16).`,
      targetTab: 'regulation',
    },
    {
      title: 'Saúde Física',
      code: 'H',
      score: scores.health,
      summary: `${getScoreClassification(scores.health).description} (Média dos itens 6, 12 e 18).`,
      targetTab: 'regulation',
    },
    {
      title: 'Solidão Percebida',
      code: 'S',
      score: scores.loneliness,
      isInverse: true,
      summary: `${getDistressClassification(scores.loneliness).description} (Item isolado 11).`,
      targetTab: 'regulation',
    },
  ];

  const sections: StandardReportSection[] = [
    {
      id: 'panel',
      orderLabel: '01',
      label: 'Painel & Radar',
      title: 'Visão Geral, Radar PERMA & Diagnóstico Cruzado',
      subtitle: 'Equilíbrio dos 5 pilares, indicadores complementares e resumos consolidados',
      icon: <LayoutDashboard className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: (ctx) => (
        <div className="space-y-8">
          {/* Top KPI Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Índice Geral de Bem-Estar (Média de 16 itens: 15 PERMA + Felicidade Geral)
                </div>
                <div className="flex flex-wrap items-baseline gap-3 mt-1.5">
                  <span className="text-5xl font-black text-slate-900 dark:text-white tabular-nums tracking-tight">
                    {scores.overall.toFixed(1)}
                  </span>
                  <span className="text-xl font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
                    / 10,0
                  </span>
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold ${overallClass.badgeClass}`}>
                    {overallClass.label}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
                  {overallClass.description} · Felicidade Geral isolada (Item 23):{' '}
                  <strong className="text-slate-900 dark:text-white tabular-nums">
                    {scores.happiness.toFixed(1)}/10
                  </strong>
                </p>
              </div>

              {!ctx.isCompleteMode && (
                <div className="flex flex-wrap items-center gap-3 print:hidden">
                  <button
                    type="button"
                    onClick={() => ctx.switchTab(verdictData.recommendedGuide)}
                    className="px-5 py-2.5 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <Lightbulb className="w-4 h-4 text-amber-300" />
                    <span>Ver Dicas de Evolução</span>
                  </button>

                  {onOpenAbout && (
                    <button
                      type="button"
                      onClick={onOpenAbout}
                      className="px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      <span>Teoria PERMA</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Radar + 5 Core Pillars */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Equilíbrio dos 5 Pilares
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">
                  Visão geométrica comparada à referência saudável (6,5)
                </p>
              </div>
              <div className="flex-1 flex items-center justify-center">
                <PermaRadarChart scores={scores} />
              </div>
            </div>

            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Subescalas PERMA (Média por Pilar)
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Escala 0,0 – 10,0
                </span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {pillarCards.map(({ key, score }) => {
                  const meta = PILLARS_INFO[key];
                  const classification = getScoreClassification(score);
                  const isLowest = key === verdictData.focusPillar;
                  const percentage = Math.round((score / 10) * 100);

                  return (
                    <div key={key} className="py-3.5 first:pt-1 last:pb-1">
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-xs text-slate-950 shrink-0 ${meta.gradient}`}
                          >
                            {meta.letter}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                {meta.name}
                              </h3>
                              {isLowest && (
                                <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                                  · Prioridade de foco
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {classification.label} · {meta.englishName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tabular-nums">
                            {score.toFixed(1)}
                          </span>
                          {!ctx.isCompleteMode && (
                            <button
                              type="button"
                              onClick={() => ctx.switchTab(key)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors cursor-pointer print:hidden"
                              title={`Abrir aba de ${meta.name}`}
                            >
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <StandardPrecisionRuler
                        value={percentage}
                        accentColor={PILLAR_ACCENT_HEX[key]}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Supplementary Indicators */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Indicadores Complementares do PERMA-Profiler
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Medidos em paralelo para identificar desgaste oculto ou suporte físico
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <CloudRain className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>Emoções Negativas (N)</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Menor é melhor</span>
                </div>
                <div className="flex items-baseline gap-2.5 my-2">
                  <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
                    {scores.neg.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">/ 10</span>
                  <span className={`ml-auto px-2.5 py-0.5 rounded-md text-xs font-semibold ${negClass.badgeClass}`}>
                    {negClass.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Média de ansiedade, raiva e tristeza (itens 4, 14 e 16). {negClass.description}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <HeartPulse className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Saúde Física (H)</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Maior é melhor</span>
                </div>
                <div className="flex items-baseline gap-2.5 my-2">
                  <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
                    {scores.health.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">/ 10</span>
                  <span className={`ml-auto px-2.5 py-0.5 rounded-md text-xs font-semibold ${healthClass.badgeClass}`}>
                    {healthClass.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Vitalidade e satisfação física (itens 6, 12 e 18). {healthClass.description}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                    <UserMinus className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Solidão Percebida</span>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Menor é melhor</span>
                </div>
                <div className="flex items-baseline gap-2.5 my-2">
                  <span className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">
                    {scores.loneliness.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">/ 10</span>
                  <span className={`ml-auto px-2.5 py-0.5 rounded-md text-xs font-semibold ${lonelinessClass.badgeClass}`}>
                    {lonelinessClass.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Sensação diária de isolamento (item 11). {lonelinessClass.description}
                </p>
              </div>
            </div>

            {scores.who5 && (
              <div className="mt-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Índice de Bem-Estar OMS-5 (WHO-5 Integrado · Itens 24–28)
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-0.5">
                      Vitalidade e Bem-Estar Subjetivo nas Últimas 2 Semanas
                    </h3>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                      {scores.who5.percentage}
                      <span className="text-xs font-semibold text-slate-400">/100</span>
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${
                        scores.who5.tone === 'positive'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : scores.who5.tone === 'caution'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {scores.who5.label}
                    </span>
                  </div>
                </div>

                <StandardPrecisionRuler
                  value={scores.who5.percentage}
                  accentColor={
                    scores.who5.tone === 'positive'
                      ? '#10B981'
                      : scores.who5.tone === 'caution'
                      ? '#F59E0B'
                      : '#F43F5E'
                  }
                  ticks={[28, 50, 75]}
                  scaleLabels={[
                    { label: '0', align: 'left' },
                    { label: '28 (Alerta)', align: 'center' },
                    { label: '50 (Reduzido)', align: 'center' },
                    { label: '100', align: 'right' },
                  ]}
                  size="sm"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span>{scores.who5.description}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    Soma bruta: {scores.who5.rawSum}/25 (×4) · Cortes: ≤28 alerta · ≤50 reduzido
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Cross Verdict */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-200 dark:bg-indigo-500/15 dark:border-indigo-500/30 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <div className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                    Diagnóstico Cruzado · {verdictData.patternLabel}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
                    {verdictData.title}
                  </h3>
                </div>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {verdictData.verdict}
                </p>

                {verdictData.alerts.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30 rounded-xl p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Pontos de Atenção nos Indicadores Complementares</span>
                    </div>
                    <ul className="space-y-1 text-xs text-amber-900 dark:text-amber-100/90 list-disc list-inside">
                      {verdictData.alerts.map((alertText, idx) => (
                        <li key={idx}>{alertText}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white block">
                      Ação Recomendada Imediata
                    </strong>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                      {verdictData.shortAdvice}
                    </p>
                  </div>
                </div>

                {!ctx.isCompleteMode && (
                  <div className="pt-1 print:hidden">
                    <button
                      type="button"
                      onClick={() => ctx.switchTab(verdictData.recommendedGuide)}
                      className="px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>Abrir Guia: {guideMeta.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Individual Summaries */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Resumos Individuais do Relatório (Todas as 8 Dimensões)
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Síntese consolidada por subescala do instrumento PERMA-Profiler
                </p>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Felicidade Geral (Item 23):{' '}
                <strong className="text-slate-900 dark:text-white">{scores.happiness.toFixed(1)}/10</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {individualSummaries.map((item) => {
                const cls = item.isInverse
                  ? getDistressClassification(item.score)
                  : getScoreClassification(item.score);
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                        {item.code}
                      </span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            · {cls.label} {item.isInverse ? '(menor é melhor)' : ''}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{item.summary}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-10 sm:pl-0">
                      <span className="text-lg font-black text-slate-900 dark:text-white tabular-nums">
                        {item.score.toFixed(1)}
                        <span className="text-xs text-slate-400 dark:text-slate-500 font-normal">/10</span>
                      </span>
                      {!ctx.isCompleteMode && (
                        <button
                          type="button"
                          onClick={() => ctx.switchTab(item.targetTab)}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer print:hidden"
                        >
                          <span>Ver guia</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'pos',
      orderLabel: '02',
      label: 'Emoções Positivas',
      title: PILLARS_INFO.pos.name,
      subtitle: PILLARS_INFO.pos.tagline,
      icon: <Smile className="w-4 h-4" />,
      accentColor: PILLAR_COLORS.pos,
      render: (ctx) => renderCategoryReportBlock('pos', !ctx.isCompleteMode),
    },
    {
      id: 'eng',
      orderLabel: '03',
      label: 'Engajamento',
      title: PILLARS_INFO.eng.name,
      subtitle: PILLARS_INFO.eng.tagline,
      icon: <Flame className="w-4 h-4" />,
      accentColor: PILLAR_COLORS.eng,
      render: (ctx) => renderCategoryReportBlock('eng', !ctx.isCompleteMode),
    },
    {
      id: 'rel',
      orderLabel: '04',
      label: 'Relacionamentos',
      title: PILLARS_INFO.rel.name,
      subtitle: PILLARS_INFO.rel.tagline,
      icon: <Users className="w-4 h-4" />,
      accentColor: PILLAR_COLORS.rel,
      render: (ctx) => renderCategoryReportBlock('rel', !ctx.isCompleteMode),
    },
    {
      id: 'mea',
      orderLabel: '05',
      label: 'Sentido',
      title: PILLARS_INFO.mea.name,
      subtitle: PILLARS_INFO.mea.tagline,
      icon: <Compass className="w-4 h-4" />,
      accentColor: PILLAR_COLORS.mea,
      render: (ctx) => renderCategoryReportBlock('mea', !ctx.isCompleteMode),
    },
    {
      id: 'acc',
      orderLabel: '06',
      label: 'Realização',
      title: PILLARS_INFO.acc.name,
      subtitle: PILLARS_INFO.acc.tagline,
      icon: <Award className="w-4 h-4" />,
      accentColor: PILLAR_COLORS.acc,
      render: (ctx) => renderCategoryReportBlock('acc', !ctx.isCompleteMode),
    },
    {
      id: 'regulation',
      orderLabel: '07',
      label: 'Regulação & Saúde',
      title: PILLARS_INFO.regulation.name,
      subtitle: PILLARS_INFO.regulation.tagline,
      icon: <HeartPulse className="w-4 h-4" />,
      accentColor: '#F43F5E',
      render: (ctx) => renderCategoryReportBlock('regulation', !ctx.isCompleteMode),
    },
  ];

  return (
    <StandardReportShell
      testId="perma"
      testName="Bem-Estar & Florescimento (PERMA)"
      instrumentLabel={
        scores.who5
          ? 'PERMA-Profiler (Butler & Kern) + WHO-5 (OMS)'
          : 'PERMA-Profiler · Butler & Kern (2016)'
      }
      reportSubtitle={
        scores.who5
          ? 'Relatório Psicométrico Individual · 28 Itens (PERMA + WHO-5)'
          : 'Relatório Psicométrico Individual · 23 Itens'
      }
      participantName={participantDisplay}
      accentHex="#8B5CF6"
      completeSubtitle="PERMA-Profiler · Florescimento, 5 Pilares e Índice WHO-5"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#8B5CF6"
          participantName={participantDisplay}
          badgeText={
            scores.who5
              ? 'PERMA-Profiler (Butler & Kern) + Índice OMS-5 (WHO-5)'
              : 'Relatório Oficial PERMA-Profiler · Butler & Kern (2016)'
          }
          profileCode={`Bem-Estar Geral: ${scores.overall.toFixed(1)}/10`}
          profileTitle={`${overallClass.label} · ${verdictData.patternLabel}`}
          profileLetters={pillarCards.map(({ key }) => ({
            letter: PILLARS_INFO[key].letter,
            colorHex: PILLAR_COLORS[key],
          }))}
          scoreBadges={[
            ...pillarCards.map(({ key, score }) => ({
              label: PILLARS_INFO[key].letter,
              value: `${score.toFixed(1)}/10`,
              colorHex: PILLAR_COLORS[key],
            })),
            ...(scores.who5
              ? [
                  {
                    label: 'WHO-5',
                    value: `${scores.who5.percentage}%`,
                    colorHex: '#0F766E',
                  },
                ]
              : []),
          ]}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Índice Geral &amp; Complementares
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black font-mono text-violet-600 dark:text-violet-300">
                  {scores.overall.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">/ 10,0 · Geral</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-white/10 text-center text-xs">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-white/10">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Saúde (H)</span>
                  <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                    {scores.health.toFixed(1)}
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-white/10">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Neg. (N)</span>
                  <strong className="font-mono text-rose-600 dark:text-rose-400">
                    {scores.neg.toFixed(1)}
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-white/10">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                    {scores.who5 ? 'WHO-5' : 'Solidão'}
                  </span>
                  <strong className="font-mono text-amber-600 dark:text-amber-400">
                    {scores.who5 ? `${scores.who5.percentage}%` : scores.loneliness.toFixed(1)}
                  </strong>
                </div>
              </div>
            </div>
          }
          summarySubtitle={`DIAGNÓSTICO CRUZADO · ${verdictData.title.toUpperCase()}`}
          summaryQuote={`Foco recomendado: ${guideMeta.name}`}
          summaryText={(() => {
            const sortedPillars = [...pillarCards].sort((a, b) => b.score - a.score);
            const topPillar = sortedPillars[0];
            const pillarMeaning: Record<PillarKey, string> = {
              pos: 'presença frequente de alegria, leveza e satisfação no cotidiano',
              eng: 'absorção profunda e interesse real no que faz',
              rel: 'vínculos próximos nos quais você se sente apoiado e valorizado',
              mea: 'clareza de propósito e sensação de que suas ações têm valor',
              acc: 'progresso concreto e orgulho por metas concluídas',
            };
            return `Seu Bem-Estar Geral no PERMA foi ${scores.overall.toFixed(1)}/10 (${overallClass.label}). Seu pilar mais alto hoje é ${PILLARS_INFO[topPillar.key].name} (${topPillar.score.toFixed(1)}/10) — refletindo ${pillarMeaning[topPillar.key]} —, enquanto cuidar de ${guideMeta.name} traz o maior ganho prático agora. ${verdictData.shortAdvice}`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
