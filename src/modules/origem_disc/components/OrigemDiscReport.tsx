import React from 'react';
import {
  BookOpen,
  Home,
  History,
  Activity,
  GitMerge,
  GitCompareArrows,
  ShieldCheck,
  Compass,
  Sparkles,
  Quote,
  Info,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
} from '../../../components/report-standard';
import { OrigemDiscResult } from '../types';
import {
  DISC_FACTOR_META,
  DISC_FACTORS,
  EVIDENCE_LEVEL_META,
} from '../utils/scoring';
import {
  AdaptationStrategiesChart,
  CurrentBehaviorChart,
  DiscNaturalAdaptedComparisonChart,
  FamilyComparisonChart,
  HistoricalReactionsChart,
  IntegratedFormationMapChart,
  MirroringConvergenceChart,
  OppositionDivergenceChart,
  SharedBehaviorsChart,
} from './OrigemDiscCharts';
import { GuardianInfluenceRadialMap } from './GuardianInfluenceRadialMap';

export interface OrigemDiscReportProps {
  result: OrigemDiscResult;
  onRetake?: () => void;
  onClose?: () => void;
}

export const OrigemDiscReport: React.FC<OrigemDiscReportProps> = ({
  result,
  onRetake,
  onClose,
}) => {
  const { discSnapshot, texts, espelhamento, contrariedade, adaptacao } = result;
  const primaryMeta = DISC_FACTOR_META[discSnapshot.primaryStyle];

  const guardiansList = [
    'Pai',
    'Mãe',
    ...result.customGuardians.map((g) => `${g.label} (${g.relation})`),
  ];

  // Média exata de todos os responsáveis efetivamente avaliados (Pai, Mãe e opcionais com reconhecimento > 0)
  const evaluatedGuardians = [
    ...(result.paiSummary?.totalValidOpportunities > 0 ? [result.paiSummary] : []),
    ...(result.maeSummary?.totalValidOpportunities > 0 ? [result.maeSummary] : []),
    ...(Array.isArray(result.otherGuardianSummaries)
      ? result.otherGuardianSummaries.filter(
          (og) => og.totalRecognized > 0 && og.totalValidOpportunities > 0
        )
      : []),
  ];

  const GUARDIAN_DOT_COLORS = [
    '#2563EB', // Pai - Azul
    '#7C3AED', // Mãe - Roxo
    '#059669', // 3º - Verde
    '#EA580C', // 4º - Laranja
    '#DB2777', // 5º - Magenta
    '#0891B2', // 6º - Ciano
  ];

  const getGuardianDotColor = (idx: number) =>
    idx < GUARDIAN_DOT_COLORS.length
      ? GUARDIAN_DOT_COLORS[idx]
      : `hsl(${Math.round((idx * 137.508) % 360)}, 72%, 44%)`;

  const classifyRawPct = (rawPct: number): 'Contrariedade' | 'Equilíbrio' | 'Espelhamento' => {
    if (Math.abs(rawPct - 50) <= 1e-6) return 'Equilíbrio';
    if (rawPct < 50) return 'Contrariedade';
    return 'Espelhamento';
  };

  const formatCompactPct = (rawPct: number, integerPct?: number) => {
    if (rawPct > 49 && rawPct < 51 && Math.abs(rawPct - 50) > 1e-6) {
      return `${rawPct.toFixed(1).replace('.', ',')}%`;
    }
    return `${typeof integerPct === 'number' ? integerPct : Math.round(rawPct)}%`;
  };

  const factorAverageAnalysis = DISC_FACTORS.map((f) => {
    const avgRaw =
      evaluatedGuardians.length > 0
        ? evaluatedGuardians.reduce((sum, g) => {
            const m = g.factors[f];
            const exactPct =
              m && m.validTotal > 0 ? (m.count / m.validTotal) * 100 : m?.percentage ?? 0;
            return sum + exactPct;
          }, 0) / evaluatedGuardians.length
        : 0;

    const classification = classifyRawPct(avgRaw);

    return {
      factor: f,
      avgDisplay: formatCompactPct(avgRaw),
      classification,
    };
  });

  const factorsByClass = {
    Espelhamento: factorAverageAnalysis
      .filter((x) => x.classification === 'Espelhamento')
      .map((x) => `${x.factor} (${x.avgDisplay})`),
    Equilíbrio: factorAverageAnalysis
      .filter((x) => x.classification === 'Equilíbrio')
      .map((x) => `${x.factor} (${x.avgDisplay})`),
    Contrariedade: factorAverageAnalysis
      .filter((x) => x.classification === 'Contrariedade')
      .map((x) => `${x.factor} (${x.avgDisplay})`),
  };

  const sections: StandardReportSection[] = [
    // ── SEÇÃO 1 — APRESENTAÇÃO & MAPA DAS REFERÊNCIAS FAMILIARES ──
    {
      id: 'apresentacao',
      orderLabel: '01',
      label: 'Apresentação',
      title: 'ORIGEM DISC: Suas referências, suas experiências e sua formação comportamental.',
      subtitle: 'Visão da trajetória familiar até os 18 anos, mapa radial de influência dos responsáveis e comparativo comportamental',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-5">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Instrumento Exploratório · Assessment COMET
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1 leading-tight">
                ORIGEM DISC: Suas referências, suas experiências e sua formação comportamental.
              </h2>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <p>
                Seu comportamento atual não surgiu de forma isolada. Ao longo da infância e da adolescência, você conviveu com pessoas, experiências e situações que participaram da construção da sua maneira de pensar, reagir e se relacionar.
              </p>
              <p>
                O ORIGEM DISC investiga possíveis conexões entre essas referências familiares e os comportamentos que você apresenta atualmente.
              </p>
              <p>
                O objetivo não é definir quem você é por causa da sua família, mas ajudar você a compreender quais referências podem ter sido incorporadas, quais comportamentos foram desenvolvidos de maneira diferente e como suas experiências participaram da construção da sua identidade comportamental.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  Participante
                </div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5 truncate">
                  {result.participantName}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                  ID: {result.participantId}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  Data &amp; Período Analisado
                </div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                  {new Date(result.completedAt).toLocaleDateString('pt-BR')}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {result.periodAnalyzed}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  Responsáveis Investigados
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                  {guardiansList.join(', ')}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60">
                <div className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  DISC Original Vinculado
                </div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                  Perfil {discSnapshot.blendKey} ({primaryMeta.name})
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                  Concluído em {new Date(discSnapshot.completedAt).toLocaleDateString('pt-BR')}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <strong>Nota metodológica:</strong> {texts.sec1IntroNote} Os indicadores de espelhamento, contrariedade e adaptação são exploratórios internos baseados em autorrelato retrospectivo e não representam diagnósticos clínicos nem atribuem perfis DISC completos aos responsáveis.
              </div>
            </div>

            {result.sufficiency.warnings.length > 0 && (
              <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/60 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Observação sobre abrangência das lembranças</span>
                </div>
                {result.sufficiency.warnings.map((w, idx) => (
                  <p key={idx}>{w}</p>
                ))}
              </div>
            )}
          </div>

          <GuardianInfluenceRadialMap result={result} />
          <FamilyComparisonChart result={result} />
          <SharedBehaviorsChart result={result} />
        </div>
      ),
    },

    // ── SEÇÃO 2 — O AMBIENTE FAMILIAR ──
    {
      id: 'ambiente',
      orderLabel: '02',
      label: 'Ambiente',
      title: 'O Ambiente Familiar',
      subtitle: 'Análise individual das referências paterna, materna e compartilhadas (sem rótulos de personalidade)',
      icon: <Home className="w-4 h-4" />,
      accentColor: '#D97706',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Referência Paterna */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                    Referência Paterna · Comportamentos Observados
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Pai
                  </h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {result.paiSummary.totalRecognized} reconhecimentos
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {texts.sec3PaiAnalysis}
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {DISC_FACTORS.map((f) => {
                  const m = result.paiSummary.factors[f];
                  return (
                    <div
                      key={f}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 flex items-center justify-between"
                    >
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        {DISC_FACTOR_META[f].name}
                      </span>
                      <span className="font-mono font-black tabular-nums text-indigo-600 dark:text-indigo-400">
                        {m.percentage}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {result.paiSummary.exampleContexts.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Situações mais lembradas
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.paiSummary.exampleContexts.map((c, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold"
                      >
                        {c.contextLabel}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Referência Materna */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    Referência Materna · Comportamentos Observados
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Mãe
                  </h3>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {result.maeSummary.totalRecognized} reconhecimentos
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {texts.sec3MaeAnalysis}
              </p>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {DISC_FACTORS.map((f) => {
                  const m = result.maeSummary.factors[f];
                  return (
                    <div
                      key={f}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 flex items-center justify-between"
                    >
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        {DISC_FACTOR_META[f].name}
                      </span>
                      <span className="font-mono font-black tabular-nums text-amber-600 dark:text-amber-400">
                        {m.percentage}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {result.maeSummary.exampleContexts.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    Situações mais lembradas
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.maeSummary.exampleContexts.map((c, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-[11px] font-semibold"
                      >
                        {c.contextLabel}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Características Compartilhadas & Outros Responsáveis */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-3">
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Características Compartilhadas &amp; Demais Figuras de Referência
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {texts.sec3SharedAnalysis}
            </p>
            {texts.sec3OthersAnalysis && (
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                <strong>Outros responsáveis cadastrados:</strong> {texts.sec3OthersAnalysis}
              </p>
            )}
          </div>
        </div>
      ),
    },

    // ── SEÇÃO 3 — SUAS REAÇÕES NA INFÂNCIA E ADOLESCÊNCIA ──
    {
      id: 'infancia',
      orderLabel: '03',
      label: 'Infância',
      title: 'Suas Reações na Infância e Adolescência',
      subtitle: 'Estratégias e reações frequentes diante de regras, críticas, conflitos e pressões',
      icon: <History className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: () => (
        <div className="space-y-6">
          <HistoricalReactionsChart result={result} />

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Leitura Cautelosa sobre a Formação
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Reações desenvolvidas na infância e adolescência cumprem frequentemente um papel protetivo ou adaptativo naquele ambiente específico. Elas ajudam a levantar hipóteses sobre sua trajetória, mas não determinam nem engessam seu comportamento adulto atual.
            </p>
          </div>
        </div>
      ),
    },

    // ── SEÇÃO 4 — SEU COMPORTAMENTO ATUAL ──
    {
      id: 'atual_disc',
      orderLabel: '04',
      label: 'Atual & DISC',
      title: 'Seu Comportamento Atual & Comparação com o DISC',
      subtitle: 'Confronto entre o autorrelato atual (Bloco C), reações históricas (Bloco B) e seu DISC Natural × Adaptado',
      icon: <Activity className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="space-y-6">
          <CurrentBehaviorChart result={result} />
          <DiscNaturalAdaptedComparisonChart result={result} />
        </div>
      ),
    },

    // ── SEÇÃO 5 — ESPELHAMENTO COMPORTAMENTAL ──
    {
      id: 'espelhamento',
      orderLabel: '05',
      label: 'Espelhamento',
      title: 'Espelhamento Comportamental',
      subtitle: 'O que você pode ter aprendido observando.',
      icon: <GitMerge className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-5">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Lente Exploratória 01 · Aprendizagem por Referência
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                O que você pode ter aprendido observando.
              </h3>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p>
                O espelhamento comportamental acontece quando uma pessoa incorpora, consciente ou inconscientemente, maneiras de agir que observou em pessoas importantes durante seu desenvolvimento.
              </p>
              <p>
                Na infância e na adolescência, pais e responsáveis podem se tornar referências de comportamento, influenciando a forma como a pessoa se comunica, toma decisões, enfrenta desafios, estabelece relacionamentos e reage às situações do cotidiano.
              </p>
              <p>
                Ao longo do tempo, determinados comportamentos podem ser reproduzidos, adaptados e incorporados à própria maneira de agir, tornando-se padrões familiares que continuam presentes na vida adulta.
              </p>
            </div>

            {(espelhamento.level === 'elevada' || espelhamento.level === 'moderada') && (
              <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <p>
                  Os resultados apresentam possíveis sinais de espelhamento comportamental entre as referências familiares investigadas e seu perfil atual.
                </p>
                <p>
                  Isso significa que algumas características presentes na sua maneira de agir também foram frequentemente reconhecidas nos comportamentos de seus responsáveis.
                </p>
                <p>
                  Essa semelhança pode representar a incorporação de referências aprendidas ao longo da convivência familiar. Não significa que você seja uma cópia dessas pessoas, mas que determinadas formas de pensar, reagir e se posicionar podem ter sido influenciadas pelos exemplos que fizeram parte da sua formação.
                </p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-slate-900 dark:bg-slate-800 text-white flex items-center gap-3">
              <Quote className="w-5 h-5 text-emerald-400 shrink-0" />
              <p className="text-xs sm:text-sm font-black tracking-tight">
                &ldquo;Você pode carregar comportamentos que aprendeu observando.&rdquo;
              </p>
            </div>
          </div>

          <MirroringConvergenceChart result={result} />
        </div>
      ),
    },

    // ── SEÇÃO 6 — CONTRARIEDADE COMPORTAMENTAL ──
    {
      id: 'contrariedade',
      orderLabel: '06',
      label: 'Contrariedade',
      title: 'Contrariedade Comportamental',
      subtitle: 'O que você decidiu não repetir.',
      icon: <GitCompareArrows className="w-4 h-4" />,
      accentColor: '#F43F5E',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-5">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-rose-600 dark:text-rose-400">
                Lente Exploratória 02 · Diferenciação &amp; Contraponto
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                O que você decidiu não repetir.
              </h3>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p>
                A contrariedade comportamental pode surgir quando uma pessoa desenvolve maneiras de agir diferentes daquelas que observou durante sua formação.
              </p>
              <p>
                Em determinadas experiências, especialmente quando um comportamento familiar foi percebido como excessivo, desconfortável ou prejudicial, o indivíduo pode construir uma postura de oposição, buscando fazer diferente daquilo que vivenciou.
              </p>
              <p>
                Esse movimento pode aparecer na maneira de exercer autoridade, expressar sentimentos, lidar com conflitos, estabelecer limites, tomar decisões e se relacionar com outras pessoas.
              </p>
              <p>
                Ao longo do desenvolvimento, a pessoa pode construir sua identidade também a partir daquilo que decidiu não repetir.
              </p>
            </div>

            {(contrariedade.level === 'elevada' || contrariedade.level === 'moderada') && (
              <div className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <p>
                  As respostas apresentam possíveis sinais de contrariedade comportamental entre determinados padrões observados no ambiente familiar e a maneira como você relata agir atualmente.
                </p>
                <p>
                  Isso sugere que algumas características da sua personalidade comportamental podem ter sido desenvolvidas em oposição a experiências vividas durante a infância e a adolescência.
                </p>
                <p>
                  Em vez de reproduzir determinados comportamentos, você pode ter construído estratégias diferentes para se posicionar e conduzir suas relações.
                </p>
                <p>
                  Essa diferença não representa necessariamente rejeição às suas referências familiares. Pode indicar um processo de diferenciação, no qual você desenvolveu maneiras próprias de pensar, reagir e agir.
                </p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-slate-900 dark:bg-slate-800 text-white flex items-center gap-3">
              <Quote className="w-5 h-5 text-rose-400 shrink-0" />
              <p className="text-xs sm:text-sm font-black tracking-tight">
                &ldquo;Você também pode ter construído sua identidade a partir daquilo que decidiu não repetir.&rdquo;
              </p>
            </div>
          </div>

          <OppositionDivergenceChart result={result} />
        </div>
      ),
    },

    // ── SEÇÃO 7 — ADAPTAÇÃO COMPORTAMENTAL ──
    {
      id: 'adaptacao',
      orderLabel: '07',
      label: 'Adaptação',
      title: 'Adaptação Comportamental',
      subtitle: 'Estratégias funcionais construídas na história e atualizadas no presente',
      icon: <ShieldCheck className="w-4 h-4" />,
      accentColor: '#0EA5E9',
      render: () => (
        <div className="space-y-6">
          <AdaptationStrategiesChart result={result} />

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
            <h4 className="text-xs font-black uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Valor Funcional das Estratégias Adaptativas
            </h4>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Adaptar-se ao ambiente não é necessariamente um ponto negativo. Muitas estratégias surgem como recursos inteligentes para preservar vínculos, conquistar autonomia ou manter equilíbrio emocional, e várias delas continuam gerando resultados positivos na vida adulta.
            </p>
          </div>
        </div>
      ),
    },

    // ── SEÇÃO 8 — ENTRE O QUE VOCÊ APRENDEU E O QUE ESCOLHEU SER ──
    {
      id: 'sintese',
      orderLabel: '08',
      label: 'Síntese',
      title: 'Entre o Que Você Aprendeu e o Que Escolheu Ser',
      subtitle: 'Sua formação comportamental é uma combinação de referências, experiências e escolhas.',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-violet-600 dark:text-violet-400">
                Integração Sem Determinismo
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                Sua formação comportamental é uma combinação de referências, experiências e escolhas.
              </h3>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <p className="font-bold text-slate-900 dark:text-white">
                Espelhamento e contrariedade podem coexistir.
              </p>
              <p>
                Sua formação comportamental não acontece por um único caminho. Você pode ter incorporado características positivas de suas referências familiares e, simultaneamente, desenvolvido comportamentos diferentes daqueles que observou em outras situações.
              </p>
              <p>
                Em alguns aspectos, você pode ter seguido exemplos. Em outros, pode ter construído uma maneira própria de agir justamente por não querer repetir determinadas experiências.
              </p>
              <p>
                O resultado é uma combinação de referências, experiências e escolhas que participa da construção da sua identidade comportamental.
              </p>
            </div>
          </div>

          <IntegratedFormationMapChart result={result} />
        </div>
      ),
    },

    // ── SEÇÃO 9 — CONCLUSÃO E REFLEXÃO ──
    {
      id: 'conclusao',
      orderLabel: '09',
      label: 'Conclusão',
      title: 'Conclusão e Reflexão Personalizada',
      subtitle: 'O que você observou, o que desenvolveu e o que aparece hoje',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#F26522',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Parte 1
              </div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                O que você observou
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {texts.sec10WhatObserved}
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">
                Parte 2
              </div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                O que você desenvolveu
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {texts.sec10WhatDeveloped}
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Parte 3
              </div>
              <h4 className="text-sm font-black text-slate-900 dark:text-white">
                O que aparece hoje
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {texts.sec10WhatAppearsToday}
              </p>
            </div>
          </div>

          {/* Mensagem Central de Fechamento */}
          <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-slate-800 shadow-md space-y-3">
            <div className="text-[10px] font-black uppercase tracking-widest text-[#F26522]">
              Síntese Final · ORIGEM DISC COMET
            </div>
            <p className="text-sm sm:text-base font-bold leading-relaxed">
              &ldquo;Você não é apenas o resultado dos exemplos que recebeu. Também é resultado das experiências que viveu, das estratégias que desenvolveu e das escolhas que fez ao longo da sua história.&rdquo;
            </p>
          </div>

          {/* Perguntas Reflexivas Personalizadas */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#F26522]" />
              <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Perguntas Reflexivas Personalizadas para Seu Autoconhecimento
              </h4>
            </div>
            <ul className="space-y-2.5">
              {texts.sec10ReflectiveQuestions.map((qText, idx) => (
                <li
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-full bg-[#F26522]/15 text-[#F26522] font-mono text-xs font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{qText}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="origem_disc"
      testName="ORIGEM DISC — Influências Familiares na Formação do Perfil"
      instrumentLabel="ORIGEM DISC — Influências Familiares na Formação do Perfil"
      reportSubtitle="Referências Familiares, Formação Comportamental e Diálogo com o DISC"
      participantName={result.participantName}
      generationDate={new Date(result.completedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })}
      accentHex="#6366F1"
      completeSubtitle="Dossiê Completo ORIGEM DISC — Influências Familiares na Formação do Perfil"
      pdfFileNamePrefix="Relatorio_ORIGEM_DISC"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={({ isCompleteMode }) => (
        <StandardReportExecutiveHero
          accentHex="#6366F1"
          participantName={result.participantName}
          profileCode={`DISC ${discSnapshot.blendKey}`}
          profileTitle={`Origem DISC · ${primaryMeta.name}`}
          profileLetters={discSnapshot.blendKey
            .split('')
            .filter((ch): ch is 'D' | 'I' | 'S' | 'C' => ch in DISC_FACTOR_META)
            .map((ch) => ({
              letter: ch,
              colorHex: DISC_FACTOR_META[ch].color,
            }))}
          scoreBadges={[
            {
              label: 'Espelhamento',
              value: EVIDENCE_LEVEL_META[espelhamento.level].label.replace('Evidência ', ''),
              colorHex: EVIDENCE_LEVEL_META[espelhamento.level].color,
            },
            {
              label: 'Contrariedade',
              value: EVIDENCE_LEVEL_META[contrariedade.level].label.replace('Evidência ', ''),
              colorHex: EVIDENCE_LEVEL_META[contrariedade.level].color,
            },
            {
              label: 'Adaptação',
              value: EVIDENCE_LEVEL_META[adaptacao.level].label.replace('Evidência ', ''),
              colorHex: EVIDENCE_LEVEL_META[adaptacao.level].color,
            },
          ]}
          rightVisualClassName={
            evaluatedGuardians.length >= 3
              ? 'w-full lg:w-[58%] xl:w-[60%] min-w-0 flex justify-center lg:justify-end'
              : 'w-full lg:w-[52%] xl:w-[54%] min-w-0 flex justify-center lg:justify-end'
          }
          rightVisual={(() => {
            const totalCards = 1 + evaluatedGuardians.length;
            const gridColsClass =
              totalCards <= 2
                ? 'grid-cols-2'
                : totalCards === 3
                ? 'grid-cols-2 sm:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4';

            const factorColors: Record<'D' | 'I' | 'S' | 'C', string> = {
              D: '#EF4444',
              I: '#F59E0B',
              S: '#10B981',
              C: '#2563EB',
            };

            const getBadgeStyles = (cls: 'Contrariedade' | 'Equilíbrio' | 'Espelhamento') => {
              if (cls === 'Espelhamento') {
                return 'bg-emerald-100/90 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70';
              }
              if (cls === 'Equilíbrio') {
                return 'bg-amber-100/90 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70';
              }
              return 'bg-rose-100/90 text-rose-800 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70';
            };

            return (
              <div className={`w-full grid ${gridColsClass} gap-2`}>
                {/* Card do Perfil do Usuário (Seu DISC) */}
                <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-500/35 bg-white dark:bg-slate-900/75 px-3 py-2.5 shadow-2xs flex flex-col">
                  <div className="flex items-center justify-between gap-1.5 pb-1.5 mb-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 dark:bg-indigo-400 shrink-0" />
                      <span className="text-xs font-black text-slate-900 dark:text-white truncate">
                        Seu DISC
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-extrabold text-indigo-600 dark:text-indigo-300 shrink-0">
                      {discSnapshot.blendKey}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {DISC_FACTORS.map((f) => {
                      const val = Math.max(0, Math.min(100, Math.round(discSnapshot.scores[f] ?? 0)));
                      const isHigh = val >= 50;
                      return (
                        <div key={f} className="flex items-start gap-2">
                          <span
                            className="w-3 text-[11px] font-black pt-[1px] shrink-0"
                            style={{ color: factorColors[f] }}
                          >
                            {f}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-black font-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                              {val}%
                            </div>
                            <span
                              className={`mt-0.5 inline-block px-1.5 py-[1px] rounded-full border text-[10px] font-bold leading-tight whitespace-nowrap ${
                                isHigh
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70'
                                  : 'bg-slate-100 text-slate-600 border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                              }`}
                            >
                              {isHigh ? 'Alto' : 'Baixo'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cards dos Responsáveis Avaliados */}
                {evaluatedGuardians.map((g, gIdx) => {
                  const dotColor = getGuardianDotColor(gIdx);
                  return (
                    <div
                      key={g.guardianId}
                      className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/75 px-3 py-2.5 shadow-2xs flex flex-col"
                    >
                      <div className="flex items-center gap-1.5 pb-1.5 mb-2 border-b border-slate-100 dark:border-slate-800 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: dotColor }}
                        />
                        <span
                          className="text-xs font-black text-slate-900 dark:text-white truncate"
                          title={g.label}
                        >
                          {g.label}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {DISC_FACTORS.map((f) => {
                          const m = g.factors[f];
                          const rawPct =
                            m && m.validTotal > 0
                              ? Math.max(0, Math.min(100, (m.count / m.validTotal) * 100))
                              : Math.max(0, Math.min(100, m?.percentage ?? 0));
                          const classification = classifyRawPct(rawPct);

                          return (
                            <div key={f} className="flex items-start gap-2">
                              <span className="w-3 text-[11px] font-black text-slate-700 dark:text-slate-200 pt-[1px] shrink-0">
                                {f}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-baseline justify-between gap-1">
                                  <span className="text-xs font-black font-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                                    {formatCompactPct(rawPct, m?.percentage)}
                                  </span>
                                  <span className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                                    {m?.count ?? 0}/{m?.validTotal ?? 0}
                                  </span>
                                </div>
                                <span
                                  className={`mt-0.5 inline-block px-1.5 py-[1px] rounded-full border text-[10px] font-bold leading-tight whitespace-nowrap ${getBadgeStyles(
                                    classification
                                  )}`}
                                >
                                  {classification}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
          summarySubtitle="Leitura de Trajetória Sem Rótulos Rígidos"
          summaryQuote="Referências + Experiências + Escolhas"
          summaryText={(() => {
            const names =
              evaluatedGuardians.length > 0
                ? evaluatedGuardians.map((g) => g.label).join(', ')
                : 'seus responsáveis';
            const espPart =
              factorsByClass.Espelhamento.length > 0
                ? `Espelhamento (>50%) em ${factorsByClass.Espelhamento.join(', ')}`
                : 'nenhum fator em Espelhamento (>50%)';
            const eqPart =
              factorsByClass.Equilíbrio.length > 0
                ? `, Equilíbrio (50%) em ${factorsByClass.Equilíbrio.join(', ')}`
                : '';
            const conPart =
              factorsByClass.Contrariedade.length > 0
                ? ` e Contrariedade (<50%) em ${factorsByClass.Contrariedade.join(', ')}`
                : ' e nenhum fator em Contrariedade (<50%)';
            return `Considerando o seu perfil DISC atual (${discSnapshot.blendKey} · D ${Math.round(
              discSnapshot.scores.D
            )}%, I ${Math.round(discSnapshot.scores.I)}%, S ${Math.round(
              discSnapshot.scores.S
            )}%, C ${Math.round(
              discSnapshot.scores.C
            )}%) e a média conjunta de todos os responsáveis avaliados (${names}), o mapa aponta ${espPart}${eqPart}${conPart}.`;
          })()}
          isCompleteMode={isCompleteMode}
        />
      )}
    />
  );
};

export default OrigemDiscReport;
