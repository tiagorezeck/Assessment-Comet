import React from 'react';
import {
  BookOpen,
  Users,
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

  const sections: StandardReportSection[] = [
    // ── SEÇÃO 1 — APRESENTAÇÃO ──
    {
      id: 'apresentacao',
      orderLabel: '01',
      label: 'Apresentação',
      title: 'ORIGEM DISC: Suas referências, suas experiências e sua formação comportamental.',
      subtitle: 'Visão da sua trajetória familiar até os 18 anos em diálogo com seu perfil DISC',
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
        </div>
      ),
    },

    // ── SEÇÃO 2 — MAPA DAS REFERÊNCIAS FAMILIARES ──
    {
      id: 'referencias',
      orderLabel: '02',
      label: 'Referências',
      title: 'Mapa das Referências Familiares',
      subtitle: 'Comparativo de comportamentos percebidos em pai, mãe, ambos e outros responsáveis',
      icon: <Users className="w-4 h-4" />,
      accentColor: '#4F46E5',
      render: () => (
        <div className="space-y-6">
          <FamilyComparisonChart result={result} />
          <SharedBehaviorsChart result={result} />
        </div>
      ),
    },

    // ── SEÇÃO 3 — O AMBIENTE FAMILIAR ──
    {
      id: 'ambiente',
      orderLabel: '03',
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

    // ── SEÇÃO 4 — SUAS REAÇÕES NA INFÂNCIA E ADOLESCÊNCIA ──
    {
      id: 'infancia',
      orderLabel: '04',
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

    // ── SEÇÃO 5 — SEU COMPORTAMENTO ATUAL ──
    {
      id: 'atual_disc',
      orderLabel: '05',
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

    // ── SEÇÃO 6 — ESPELHAMENTO COMPORTAMENTAL ──
    {
      id: 'espelhamento',
      orderLabel: '06',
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

    // ── SEÇÃO 7 — CONTRARIEDADE COMPORTAMENTAL ──
    {
      id: 'contrariedade',
      orderLabel: '07',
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

    // ── SEÇÃO 8 — ADAPTAÇÃO COMPORTAMENTAL ──
    {
      id: 'adaptacao',
      orderLabel: '08',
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

    // ── SEÇÃO 9 — ENTRE O QUE VOCÊ APRENDEU E O QUE ESCOLHEU SER ──
    {
      id: 'sintese',
      orderLabel: '09',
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

    // ── SEÇÃO 10 — CONCLUSÃO E REFLEXÃO ──
    {
      id: 'conclusao',
      orderLabel: '10',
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
      testName="ORIGEM DISC · Influências Familiares & Formação"
      instrumentLabel="ORIGEM DISC COMET"
      reportSubtitle="Referências Familiares, Formação Comportamental e Diálogo com o DISC"
      participantName={result.participantName}
      generationDate={new Date(result.completedAt).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })}
      accentHex="#6366F1"
      completeSubtitle="Dossiê Completo ORIGEM DISC · 10 Seções Exploratórias"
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
          summarySubtitle="Leitura de Trajetória Sem Rótulos Rígidos"
          summaryQuote="Referências + Experiências + Escolhas"
          summaryText={(() => {
            const espLvl = EVIDENCE_LEVEL_META[espelhamento.level].label.replace('Evidência ', '').toLowerCase();
            const conLvl = EVIDENCE_LEVEL_META[contrariedade.level].label.replace('Evidência ', '').toLowerCase();
            const adaLvl = EVIDENCE_LEVEL_META[adaptacao.level].label.replace('Evidência ', '').toLowerCase();
            const espMeaning = espLvl === 'alta' ? 'você reproduz hoje posturas e valores parecidos com os de casa' : espLvl === 'moderada' ? 'você manteve parte das referências familiares enquanto ajustou outras' : 'seu estilo atual pouco repete o modelo familiar inicial';
            const conMeaning = conLvl === 'alta' ? 'desenvolveu traços opostos para compensar faltas ou pressões antigas' : 'não precisou romper de forma brusca com o ambiente de origem';
            return `No ORIGEM DISC (base atual ${discSnapshot.blendKey} · ${primaryMeta.name}), você apresentou Espelhamento ${espLvl}, Contrariedade ${conLvl} e Adaptação ${adaLvl}. Na prática, isso revela que ${espMeaning} e ${conMeaning}, ajustando seu comportamento atual conforme o ambiente exige.`;
          })()}
          isCompleteMode={isCompleteMode}
        />
      )}
    />
  );
};

export default OrigemDiscReport;
