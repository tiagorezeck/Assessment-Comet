/**
 * @license
 * Assessment COMET - Relatório Integrado de Perfil Profissional
 * Escolhas e Direcionamento de Carreira
 * Integração Interpretativa dos Instrumentos: RIASEC, CABIN e Âncoras de Carreira
 */

import React, { useState, useMemo } from 'react';
import {
  IntegratedProfileAnalysis,
  INTEGRATED_DEMO_PROFILES,
  generateIntegratedAnalysis,
} from './integratedReportEngine';
import { TestAnswers as RiasecAnswers, PROFILES_DETAIL, RIASEC_COLORS } from './riasecData';
import { SETPOINT_DIMENSIONS, CABIN_SCALES } from './cabinData';
import { CAREER_ANCHORS, AnchorLetter } from './data';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Eye,
  HelpCircle,
  Layers,
  Lightbulb,
  Rocket,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
  StandardPrecisionRuler,
} from '../../components/report-standard';

interface IntegratedReportAppProps {
  theme?: 'light' | 'dark';
  onBackToMain?: () => void;
  onRetake?: () => void;
  ancorasRatings?: Record<number, number>;
  ancorasBonus?: number[];
  cabinAnswers?: Record<number, number>;
  riasecAnswers?: RiasecAnswers;
  participantName?: string;
  participantRole?: string;
  participantDate?: string;
  hideDemoSwitcher?: boolean;
  onNavigateToModule?: (module: 'ancoras' | 'cabin' | 'riasec') => void;
  heroExtra?: React.ReactNode;
}

type MapSubTab = 'riasec' | 'cabin' | 'ancoras';

export const IntegratedReportApp: React.FC<IntegratedReportAppProps> = ({
  onBackToMain,
  onRetake,
  ancorasRatings = {},
  ancorasBonus = [],
  cabinAnswers = {},
  riasecAnswers = {},
  participantName,
  participantRole,
  participantDate,
  hideDemoSwitcher = false,
  onNavigateToModule,
  heroExtra,
}) => {
  const [activeMapSubTab, setActiveMapSubTab] = useState<MapSubTab>('riasec');
  const [activeDemoId, setActiveDemoId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Check if provided dataset currently has real data in all 3
  const userHasAncoras = Object.keys(ancorasRatings).length >= 40 && ancorasBonus.length > 0;
  const userHasCabin = Object.keys(cabinAnswers).length >= 164;
  const userHasRiasec = Object.keys(riasecAnswers).length >= 12;
  const userIsFullyComplete = userHasAncoras && userHasCabin && userHasRiasec;

  // Active dataset: demo profile (only if switcher allowed) OR passed participant state
  const activeData = useMemo(() => {
    if (!hideDemoSwitcher && activeDemoId) {
      const demo = INTEGRATED_DEMO_PROFILES.find((p) => p.id === activeDemoId) || INTEGRATED_DEMO_PROFILES[0];
      return {
        isDemo: true,
        demoProfile: demo,
        name: demo.name,
        role: demo.role,
        evaluationDate: new Date().toLocaleDateString('pt-BR'),
        ancorasRatings: demo.ancorasRatings,
        ancorasBonus: demo.ancorasBonus,
        cabinAnswers: demo.cabinAnswers,
        riasecAnswers: demo.riasecAnswers,
      };
    }

    return {
      isDemo: false,
      demoProfile: null,
      name: participantName || 'Participante COMET',
      role: participantRole || 'Avaliação Profissional',
      evaluationDate: participantDate || new Date().toLocaleDateString('pt-BR'),
      ancorasRatings,
      ancorasBonus,
      cabinAnswers,
      riasecAnswers,
    };
  }, [hideDemoSwitcher, activeDemoId, ancorasRatings, ancorasBonus, cabinAnswers, riasecAnswers, participantName, participantRole, participantDate]);

  // Compute full integrated analysis
  const analysis: IntegratedProfileAnalysis = useMemo(() => {
    return generateIntegratedAnalysis(
      activeData.ancorasRatings,
      activeData.ancorasBonus,
      activeData.cabinAnswers,
      activeData.riasecAnswers,
      {
        name: activeData.name,
        role: activeData.role,
        evaluationDate: activeData.evaluationDate,
      }
    );
  }, [activeData]);

  const cabinScaleEntries = useMemo(() => {
    return CABIN_SCALES.map((scale) => ({
      scale,
      score: analysis.cabinScores.scales[scale.id] || 3.0,
    })).sort((a, b) => b.score - a.score);
  }, [analysis.cabinScores.scales]);

  const topCabinScales = useMemo(() => cabinScaleEntries.slice(0, 5), [cabinScaleEntries]);
  const bottomCabinScales = useMemo(() => [...cabinScaleEntries].reverse().slice(0, 5), [cabinScaleEntries]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const hollandCode = analysis.riasecResult.hollandCode;
  const dominantAnchor = analysis.ancorasDominant;

  const sections: StandardReportSection[] = [
    {
      id: 'overview',
      orderLabel: '1',
      label: 'Visão Geral',
      title: 'A Tríade Psicométrica do Assessment COMET',
      subtitle: 'Fundamentos integrados de RIASEC, CABIN e Âncoras de Carreira',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#4F46E5',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <span>Capítulo I</span>
              <span>·</span>
              <span>Apresentação & Fundamentos</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              A Tríade Psicométrica do Assessment COMET
            </h2>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {analysis.executiveIntroduction}
            </p>

            {/* Princípio de Integração Pedagógica (Ciclo da Narrativa) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-500/20 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                    1
                  </span>
                  <h3 className="font-bold text-sm text-indigo-900 dark:text-indigo-300">
                    RIASEC: Descoberta
                  </h3>
                </div>
                <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Onde estão minhas afinidades profissionais?
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Identifica os tipos de ambiente e estilos de trabalho em que a pessoa se sente mais à vontade e rende melhor.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-500/20 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-teal-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h3 className="font-bold text-sm text-teal-900 dark:text-teal-300">
                    CABIN: Exploração
                  </h3>
                </div>
                <div className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                  Quais tarefas e rotinas me atraem?
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Detalha 41 áreas práticas e 8 dimensões do modelo SETPOINT (Su et al.), medindo o interesse por atividades concretas do dia a dia.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-500/20 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center">
                    3
                  </span>
                  <h3 className="font-bold text-sm text-amber-900 dark:text-amber-300">
                    Âncoras: Direcionamento
                  </h3>
                </div>
                <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  O que preciso encontrar na carreira?
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Revela valores dos quais você não abre mão, motivações centrais e condições essenciais para uma carreira satisfatória.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'maps',
      orderLabel: '2',
      label: 'Três Mapas',
      title: 'Os Três Mapas Psicométricos Fundamentais',
      subtitle: 'Visão comparada dos mapas RIASEC, CABIN e Âncoras de Carreira',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#14B8A6',
      render: (ctx) => (
        <div className="space-y-6">
          {!ctx.isCompleteMode && (
            <div className="flex items-center justify-between flex-wrap gap-3 print:hidden">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Capítulo II · Mapas Fundamentais
              </div>
              <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveMapSubTab('riasec')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    activeMapSubTab === 'riasec'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  🎯 RIASEC
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMapSubTab('cabin')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    activeMapSubTab === 'cabin'
                      ? 'bg-teal-500 text-slate-950 font-black shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  🧭 CABIN
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMapSubTab('ancoras')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                    activeMapSubTab === 'ancoras'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  ⚓ Âncoras
                </button>
              </div>
            </div>
          )}

          {/* SUB-MAPA 1: RIASEC */}
          {(ctx.isCompleteMode || activeMapSubTab === 'riasec') && (
            <div className="p-6 sm:p-8 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg">
                    🎯
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                      John Holland • Teoria Vocacional
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      1. Mapa de Afinidades Profissionais (RIASEC)
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Código Predominante:</span>
                  <span className="text-base font-black px-3 py-1 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-mono border border-indigo-500/30">
                    {hollandCode}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
                <div className="space-y-3">
                  {analysis.riasecResult.sortedScores.map((score, idx) => (
                    <div key={score.type} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                          <span
                            className="w-5 h-5 rounded flex items-center justify-center text-white text-[10px] font-black"
                            style={{ backgroundColor: RIASEC_COLORS[score.type].primary }}
                          >
                            {score.type}
                          </span>
                          <span>{score.label}</span>
                          {idx === 0 && (
                            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                              (Primário)
                            </span>
                          )}
                        </span>
                        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
                          {score.points} pts ({score.percentage}%)
                        </span>
                      </div>
                        <StandardPrecisionRuler
                          value={score.percentage}
                          accentColor={RIASEC_COLORS[score.type].primary}
                          ticks={[25, 50, 75]}
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Qualitative interpretation */}
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs space-y-3">
                    <h4 className="font-bold text-slate-900 dark:text-slate-100">
                      Interpretação das Letras Dominantes: {analysis.riasecResult.hollandCode}
                    </h4>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      Sua primeira letra ({analysis.riasecResult.primaryType}) indica atração predominante por{' '}
                      <strong>{PROFILES_DETAIL[analysis.riasecResult.primaryType].tagline.toLowerCase()}</strong>.
                      Combinada à segunda letra ({analysis.riasecResult.secondaryType}), revela afinidade com ambientes caracterizados por{' '}
                      {PROFILES_DETAIL[analysis.riasecResult.primaryType].idealEnvironments.slice(0, 3).join(', ')}.
                    </p>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-[11px] text-slate-500">
                      💡 <em>Nota prática:</em> o RIASEC mostra os ambientes e atividades que mais atraem você, o que é diferente de medir se você já domina uma técnica hoje.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-MAPA 2: CABIN */}
            {(ctx.isCompleteMode || activeMapSubTab === 'cabin') && (
              <div className="p-6 sm:p-8 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-500 text-slate-950 flex items-center justify-center font-bold text-lg">
                      🧭
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                        Su et al. (2019) • Journal of Applied Psychology
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        2. Mapa de Interesses Específicos por Atividades (CABIN)
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs text-slate-500 font-mono">
                    164 atividades • 41 escalas • 8 SETPOINT
                  </span>
                </div>

                {/* SETPOINT 8 Dimensions Grid */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Distribuição nas 8 Dimensões Superiores (Modelo SETPOINT):
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {SETPOINT_DIMENSIONS.map((dim) => {
                      const score = analysis.cabinScores.dimensions[dim.code] || 0;
                      return (
                        <div
                          key={dim.code}
                          className="p-3.5 rounded-2xl border bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-xs flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between font-bold mb-1 text-slate-900 dark:text-slate-100">
                              <span className="truncate pr-1">{dim.namePt.split('(')[0]}</span>
                              <span className="font-mono text-teal-600 dark:text-teal-400">
                                {score.toFixed(1)}/5
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                              {dim.description}
                            </p>
                          </div>
                          <div className="mt-2.5">
                            <StandardPrecisionRuler
                              value={(score / 5) * 100}
                              accentColor="#14B8A6"
                              ticks={[25, 50, 75]}
                              size="sm"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top 5 High and Bottom 5 Low Interest Scales */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-xs space-y-2">
                    <span className="font-extrabold text-teal-700 dark:text-teal-300 uppercase tracking-wider text-[11px] block">
                      ★ Interesses Mais Elevados (Exploração Prioritária):
                    </span>
                    <ul className="space-y-1.5">
                      {topCabinScales.map((s) => (
                        <li key={s.scale.id} className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {s.scale.namePt}
                          </span>
                          <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                            {s.score.toFixed(1)} / 5
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                    <span className="font-extrabold text-slate-600 dark:text-slate-400 uppercase tracking-wider text-[11px] block">
                      Interesses Menos Presentes (Baixa Atração Cotidiana):
                    </span>
                    <ul className="space-y-1.5">
                      {bottomCabinScales.map((s) => (
                        <li
                          key={s.scale.id}
                          className="flex items-center justify-between text-slate-600 dark:text-slate-400"
                        >
                          <span>{s.scale.namePt}</span>
                          <span className="font-mono">{s.score.toFixed(1)} / 5</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* SUB-MAPA 3: ÂNCORAS DE CARREIRA */}
            {(ctx.isCompleteMode || activeMapSubTab === 'ancoras') && (
              <div className="p-6 sm:p-8 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg">
                      ⚓
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                        Edgar Schein • Sloan School of Management (MIT)
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        3. Mapa de Valores e Motivações Profissionais (Âncoras)
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Âncora Primária:</span>
                    <span className="text-xs font-black px-3 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                      {CAREER_ANCHORS[dominantAnchor].name} (
                      {analysis.ancorasScores[dominantAnchor].toFixed(1)}/10)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as AnchorLetter[]).map((letter) => {
                    const anchor = CAREER_ANCHORS[letter];
                    const score = analysis.ancorasScores[letter] || 0;
                    const isDom = letter === dominantAnchor;
                    const isSec = letter === analysis.ancorasSecondary;

                    return (
                      <div
                        key={letter}
                        className={`p-3.5 rounded-2xl border text-xs transition ${
                          isDom
                            ? 'bg-amber-500/10 border-amber-500/40 ring-1 ring-amber-500/20'
                            : isSec
                            ? 'bg-indigo-500/10 border-indigo-500/30'
                            : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold mb-1 text-slate-900 dark:text-slate-100">
                          <span className="flex items-center gap-1.5">
                            <span className="font-mono text-indigo-500">{letter}.</span>
                            <span>{anchor.name}</span>
                            {isDom && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-extrabold bg-amber-500 text-slate-950 uppercase">
                                Dominante
                              </span>
                            )}
                            {isSec && (
                              <span className="text-[9px] px-1.5 py-0.2 rounded font-extrabold bg-indigo-500 text-white uppercase">
                                Secundária
                              </span>
                            )}
                          </span>
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                            {score.toFixed(1)}/10
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                          {anchor.summary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
      ),
    },
    {
      id: 'cross_analysis',
      orderLabel: '3',
      label: 'Análise Cruzada',
      title: 'Análise Integrada dos Três Instrumentos',
      subtitle: 'Convergências, complementaridades, tensões estruturais e síntese de identidade',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => (
        <div className="space-y-8">
          {/* A. CONVERGÊNCIAS */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-extrabold text-xs">
                A. Convergências
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Onde os instrumentos apontam na mesma direção
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {analysis.convergences.map((conv) => (
                <div
                  key={conv.id}
                  className="p-5 sm:p-6 rounded-2xl border bg-emerald-50/50 dark:bg-emerald-950/15 border-emerald-500/30 space-y-2 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-emerald-900 dark:text-emerald-300">
                      {conv.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
                      {conv.instrumentsInvolved.map((inst, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                        >
                          {inst}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {conv.explanation}
                  </p>

                  <div className="pt-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Implicação Prática:</strong> {conv.practicalImplication}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* B. COMPLEMENTARIDADES */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 font-extrabold text-xs">
                B. Complementaridades
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Traços diferentes que se equilibram e enriquecem o perfil
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {analysis.complementarities.map((comp) => (
                <div
                  key={comp.id}
                  className="p-5 sm:p-6 rounded-2xl border bg-indigo-50/50 dark:bg-indigo-950/15 border-indigo-500/30 space-y-2 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-indigo-900 dark:text-indigo-300">
                      {comp.title}
                    </h3>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {comp.dimensionA} ⟷ {comp.dimensionB}
                    </span>
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {comp.explanation}
                  </p>

                  <div className="pt-2 text-xs text-indigo-800 dark:text-indigo-300 font-medium flex items-start gap-1.5">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Estratégia de Harmonização:</strong> {comp.harmonizationStrategy}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* C. DIVERGÊNCIAS E TENSÕES */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 font-extrabold text-xs">
                C. Divergências e Tensões Estruturais
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Não são contradições nem defeitos, mas pontos importantes para observar
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {analysis.tensions.map((tens) => (
                <div
                  key={tens.id}
                  className="p-5 sm:p-6 rounded-2xl border bg-amber-50/50 dark:bg-amber-950/15 border-amber-500/30 space-y-3 text-xs sm:text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-amber-900 dark:text-amber-300">
                      {tens.title}
                    </h3>
                    <span className="text-xs text-amber-700 dark:text-amber-400 font-semibold">
                      Fonte: {tens.tensionSource}
                    </span>
                  </div>

                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    {tens.description}
                  </p>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-amber-300/60 dark:border-amber-700/60 space-y-1.5">
                    <span className="font-bold text-slate-900 dark:text-slate-100 text-xs flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                      Perguntas para Investigação Pessoal:
                    </span>
                    <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      {tens.investigationQuestions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-1 text-xs text-slate-600 dark:text-slate-300">
                    <strong>Caminho de Conciliação:</strong> {tens.reconciliationPath}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* D. SÍNTESE DA IDENTIDADE PROFISSIONAL */}
          <div className="p-6 sm:p-8 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              <span>D. Síntese da Identidade Profissional</span>
            </div>

            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              O Perfil Integrado em Seis Respostas Fundamentadas
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-500 dark:text-slate-400 block font-semibold">
                  1. O que mais desperta interesse?
                </span>
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  {analysis.identitySynthesis.coreInterests}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-500 dark:text-slate-400 block font-semibold">
                  2. Que atividades merecem exploração?
                </span>
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  {analysis.identitySynthesis.priorityActivities}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-500 dark:text-slate-400 block font-semibold">
                  3. Que ambientes favorecem sua satisfação?
                </span>
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  {analysis.identitySynthesis.favorableEnvironments}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-500 dark:text-slate-400 block font-semibold">
                  4. Quais condições de trabalho são vitais?
                </span>
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  {analysis.identitySynthesis.essentialWorkConditions}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-500 dark:text-slate-400 block font-semibold">
                  5. Que fatores geram insatisfação rápida?
                </span>
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  {analysis.identitySynthesis.dissatisfactionTriggers}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="text-slate-500 dark:text-slate-400 block font-semibold">
                  6. Critério decisivo antes de aceitar uma vaga?
                </span>
                <p className="font-medium text-slate-800 dark:text-slate-200">
                  {analysis.identitySynthesis.decisionCriteria}
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'exploration',
      orderLabel: '4',
      label: 'Direcionamento',
      title: 'Campos de Exploração & Direcionamento Profissional',
      subtitle: 'Hipóteses reais em 3 níveis de aderência e avaliação dos 6 caminhos de carreira',
      icon: <Target className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Afinidades e Campos de Exploração (3 Níveis de Aderência)
            </h3>

            <div className="space-y-4">
              {analysis.explorationFields.map((field) => (
                <div
                  key={field.id}
                  className={`p-6 rounded-2xl border transition text-xs sm:text-sm space-y-3 ${
                    field.level === 1
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-500/40 shadow-xs'
                      : field.level === 2
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/15 border-indigo-500/30'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          field.level === 1
                            ? 'bg-emerald-500 text-slate-950'
                            : field.level === 2
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        Nível {field.level}:{' '}
                        {field.level === 1
                          ? 'Alta Afinidade'
                          : field.level === 2
                          ? 'A Explorar'
                          : 'Pontos de Atenção'}
                      </span>
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {field.fieldTitle}
                      </h4>
                    </div>
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    <strong>Justificativa Psicométrica:</strong> {field.justification}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      <strong className="text-slate-900 dark:text-slate-100 block mb-1">
                        Atividades Concretas para Experimentar:
                      </strong>
                      <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-0.5">
                        {field.concreteActivities.map((act, i) => (
                          <li key={i}>{act}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                      <strong className="text-slate-900 dark:text-slate-100 block mb-1">
                        Ambientes de Trabalho Compatíveis:
                      </strong>
                      <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-0.5">
                        {field.compatibleEnvironments.map((env, i) => (
                          <li key={i}>{env}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {field.conditionsToObserve && (
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-300">
                      <strong>Condições a Observar:</strong> {field.conditionsToObserve}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Avaliação de Caminhos Profissionais (Modalidades de Trabalho)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {analysis.careerPaths.map((path) => (
                <div
                  key={path.pathType}
                  className={`p-5 rounded-2xl border text-xs flex flex-col justify-between ${
                    path.affinityLevel === 'ALTA'
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-500/40'
                      : path.affinityLevel === 'MODERADA'
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                      : 'bg-amber-50/30 dark:bg-amber-950/10 border-amber-500/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {path.title}
                      </h4>
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          path.affinityLevel === 'ALTA'
                            ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                            : path.affinityLevel === 'MODERADA'
                            ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-400'
                            : 'bg-amber-500/20 text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {path.affinityLevel}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                      {path.analysis}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-[11px]">
                    <div>
                      <strong className="text-emerald-600 dark:text-emerald-400">
                        Condições Favoráveis:
                      </strong>{' '}
                      <span className="text-slate-600 dark:text-slate-400">
                        {path.favorableConditions.join(' · ')}
                      </span>
                    </div>
                    <div>
                      <strong className="text-rose-500">Atenção / Riscos:</strong>{' '}
                      <span className="text-slate-600 dark:text-slate-400">
                        {path.risksOrIncompatibilities.join(' · ')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'action_plan',
      orderLabel: '5',
      label: 'Plano de Ação',
      title: 'Plano de Exploração, Reflexão e Conclusão Executiva',
      subtitle: 'Horizontes temporais, provocações de mentoria e síntese em 5 respostas',
      icon: <Rocket className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: () => (
        <div className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Plano de Ação Estruturado (3 Horizontes Temporais)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {analysis.actionPlan.map((step) => (
                <div
                  key={step.horizon}
                  className="p-5 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs space-y-3 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold text-xs mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{step.periodLabel}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-2">
                      {step.focusArea}
                    </h4>
                    <ul className="space-y-2 text-slate-600 dark:text-slate-300">
                      {step.actions.map((act, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-indigo-500 font-bold">›</span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px]">
                    <strong className="text-slate-900 dark:text-slate-100">Entrega esperada:</strong>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      {step.expectedOutput}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              <HelpCircle className="w-4 h-4" />
              <span>Perguntas de Reflexão para Mentoria ou Autoanálise</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Provocações Estratégicas para Clareza Vocacional
            </h3>
            <div className="grid grid-cols-1 gap-2.5 text-xs sm:text-sm">
              {analysis.reflectionQuestions.map((q, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 font-black text-xs flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-slate-700 dark:text-slate-200 font-medium pt-0.5">{q}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl border bg-gradient-to-br from-indigo-50/70 via-teal-50/50 to-slate-50 dark:from-indigo-950/30 dark:via-teal-950/20 dark:to-slate-900 border-indigo-500/30 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Conclusão Executiva COMET</span>
            </div>

            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Síntese em 5 Respostas para Decisão de Carreira
            </h3>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <strong className="text-indigo-600 dark:text-indigo-400 block mb-0.5">
                  1. Quais são as principais afinidades vocacionais?
                </strong>
                <p className="text-slate-700 dark:text-slate-200">
                  {analysis.executiveConclusion.mainAffinities}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <strong className="text-teal-600 dark:text-teal-400 block mb-0.5">
                  2. Quais atividades merecem exploração prática?
                </strong>
                <p className="text-slate-700 dark:text-slate-200">
                  {analysis.executiveConclusion.priorityActivitiesToInvestigate}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <strong className="text-amber-600 dark:text-amber-400 block mb-0.5">
                  3. Quais valores e condições precisam ser respeitados?
                </strong>
                <p className="text-slate-700 dark:text-slate-200">
                  {analysis.executiveConclusion.nonNegotiableValues}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <strong className="text-emerald-600 dark:text-emerald-400 block mb-0.5">
                  4. Quais caminhos de carreira são mais promissores?
                </strong>
                <p className="text-slate-700 dark:text-slate-200">
                  {analysis.executiveConclusion.promisingPaths}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800">
                <strong className="text-indigo-600 dark:text-indigo-400 block mb-0.5">
                  5. Qual deve ser o próximo passo imediato?
                </strong>
                <p className="text-slate-700 dark:text-slate-200">
                  {analysis.executiveConclusion.immediateNextStep}
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const toastNode = toastMessage ? (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xl border border-slate-700/40 text-sm font-medium animate-in fade-in">
      <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
      <span>{toastMessage}</span>
    </div>
  ) : null;

  return (
    <StandardReportShell
      testId="p3-integrado"
      testName="P³ — Perfil Profissional e Potencial de Carreira"
      instrumentLabel="P³ — Perfil Profissional e Potencial de Carreira"
      reportSubtitle="Síntese e Análise Cruzada P³ (RIASEC + CABIN + Âncoras)"
      participantName={analysis.participant.name}
      generationDate={analysis.participant.evaluationDate}
      accentHex="#4F46E5"
      onRetake={onRetake}
      onClose={onBackToMain}
      sections={sections}
      extraModals={toastNode}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#4F46E5"
          participantName={analysis.participant.name}
          badgeText="ÁREA MENTALIDADE • DOSSIÊ EXECUTIVO P³"
          profileCode={hollandCode}
          profileTitle={`Âncora ${CAREER_ANCHORS[dominantAnchor].name}`}
          profileLetters={hollandCode.split('').map((l) => ({
            letter: l,
            colorHex: RIASEC_COLORS[l as keyof typeof RIASEC_COLORS]?.primary || '#4F46E5',
          }))}
          scoreBadges={[
            { label: 'RIASEC', value: hollandCode, colorHex: '#6366F1' },
            {
              label: 'Âncora #1',
              value: `${dominantAnchor} (${analysis.ancorasScores[dominantAnchor].toFixed(1)})`,
              colorHex: '#0F766E',
            },
            {
              label: 'CABIN Top',
              value: topCabinScales[0] ? `${topCabinScales[0].score.toFixed(1)}/5` : '—',
              colorHex: '#14B8A6',
            },
          ]}
          leftExtra={
            <div className="space-y-3 pt-1">
              {heroExtra}
              {!hideDemoSwitcher && (
                <div className="flex flex-wrap items-center gap-1.5 print:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDemoId(null);
                      showToast('Exibindo dados reais do participante');
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold text-xs transition cursor-pointer ${
                      activeDemoId === null
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Dados Pessoais
                  </button>
                  {INTEGRATED_DEMO_PROFILES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setActiveDemoId(d.id);
                        showToast(`Carregado perfil demonstrativo: ${d.name}`);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold text-xs transition cursor-pointer inline-flex items-center gap-1 ${
                        activeDemoId === d.id
                          ? 'bg-teal-500 text-slate-950 font-black shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Eye className="w-3 h-3" />
                      <span>{d.name.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          }
          rightVisual={
            <div className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-white/15 space-y-2.5 text-xs">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-indigo-500" />
                <span>Síntese dos 3 Instrumentos</span>
              </div>
              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-300 shrink-0">RIASEC</span>
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {hollandCode}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-300 shrink-0">CABIN Top</span>
                  <span className="font-bold text-teal-600 dark:text-teal-400 text-right">
                    {topCabinScales[0]?.scale.namePt || '—'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-300 shrink-0">Âncora #1</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 text-right">
                    {CAREER_ANCHORS[dominantAnchor].name}
                  </span>
                </div>
              </div>
            </div>
          }
          summarySubtitle="TRÍADE PROFISSIONAL INTEGRADA"
          summaryQuote={`${analysis.participant.role} • ${analysis.completionStatus.completedCount}/3 Concluídos`}
          summaryText={(() => {
            const anchorInfo = CAREER_ANCHORS[dominantAnchor];
            const anchorSummary = anchorInfo.summary.replace(/\.$/, '').charAt(0).toLowerCase() + anchorInfo.summary.replace(/\.$/, '').slice(1);
            const firstLetter = hollandCode.split('-')[0] as keyof typeof PROFILES_DETAIL;
            const hollandDesc = PROFILES_DETAIL[firstLetter]?.tagline.replace(/\.$/, '').charAt(0).toLowerCase() + PROFILES_DETAIL[firstLetter]?.tagline.replace(/\.$/, '').slice(1) || 'atividades alinhadas ao seu perfil';
            return `Na síntese P³, seu código Holland é ${hollandCode} (${hollandDesc}), com interesse específico mais forte em ${topCabinScales[0]?.scale.namePt || 'suas áreas líderes'} e âncora de carreira nº 1 em ${anchorInfo.name}. Na prática, sua satisfação profissional cresce quando você atua nessa área e ${anchorSummary}.`;
          })()}
          summaryBody={
            !activeData.isDemo && !userIsFullyComplete ? (
              <div className="mt-2 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
                <div className="flex items-start gap-2.5 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block">
                      Síntese Integrada Pendente ({analysis.completionStatus.completedCount} de 3 instrumentos concluídos)
                    </strong>
                    <span className="text-slate-600 dark:text-slate-300">
                      Conclua os instrumentos restantes para gerar a análise cruzada definitiva.
                    </span>
                  </div>
                </div>
                {onNavigateToModule && (
                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {!userHasRiasec && (
                      <button
                        type="button"
                        onClick={() => onNavigateToModule('riasec')}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs cursor-pointer"
                      >
                        RIASEC
                      </button>
                    )}
                    {!userHasCabin && (
                      <button
                        type="button"
                        onClick={() => onNavigateToModule('cabin')}
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs cursor-pointer"
                      >
                        CABIN
                      </button>
                    )}
                    {!userHasAncoras && (
                      <button
                        type="button"
                        onClick={() => onNavigateToModule('ancoras')}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs cursor-pointer"
                      >
                        Âncoras
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : undefined
          }
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};

export default IntegratedReportApp;
