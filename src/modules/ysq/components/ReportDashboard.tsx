import React, { useState } from 'react';
import { AssessmentReport } from '../types/ysq';
import { RadarChart } from './RadarChart';
import { DomainCard } from './DomainCard';
import { SchemaCard } from './SchemaCard';
import {
  YsqCopingAndModesSection,
  YsqDomainsOverviewChart,
  YsqSchemasBurdenChart,
} from './YsqClinicalPanels';
import {
  FileText,
  AlertTriangle,
  Brain,
  ShieldCheck,
  Award,
  Sparkles,
  Search,
  Activity,
  Layers,
  HeartHandshake,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportSection,
  StandardReportExecutiveHero,
} from '../../../components/report-standard';

interface ReportDashboardProps {
  report: AssessmentReport;
  onNewTest: () => void;
  onClose?: () => void;
  onSaveToHistory: () => void;
  isSavedInHistory: boolean;
  isAllExpanded?: boolean;
}

export const ReportDashboard: React.FC<ReportDashboardProps> = ({
  report,
  onNewTest,
  onClose,
  isAllExpanded,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'active' | 'moderate' | 'silent'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showLaymanGuide, setShowLaymanGuide] = useState(true);
  const [hoveredRadarIndex, setHoveredRadarIndex] = useState<number | null>(null);
  const [pinnedRadarIndex, setPinnedRadarIndex] = useState<number | null>(null);

  const {
    participant,
    schemaResults,
    domainResults,
    activeSchemas,
    moderateSchemas,
    silentSchemas,
    overallBurdenIndex,
    profileTitle,
    executiveSummary,
    copingTendencySummary,
    relationalAndWorkImpact,
    therapeuticPriorities,
  } = report;

  const filteredSchemas = schemaResults.filter((s) => {
    if (filterSeverity === 'active' && s.severity !== 'high' && s.severity !== 'very_high') return false;
    if (filterSeverity === 'moderate' && s.severity !== 'moderate') return false;
    if (filterSeverity === 'silent' && s.severity !== 'low') return false;

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchName = s.schema.name.toLowerCase().includes(term);
      const matchCode = s.schema.code.toLowerCase().includes(term);
      const matchDesc = s.schema.shortDescription.toLowerCase().includes(term);
      return matchName || matchCode || matchDesc;
    }
    return true;
  });

  const sections: StandardReportSection[] = [
    {
      id: 'sintese',
      orderLabel: '1',
      label: 'Síntese & Guia',
      title: 'Síntese do Perfil, Guia Rápido e Impactos',
      subtitle: 'Leitura clara dos seus padrões emocionais, do jeito de reagir sob pressão e dos reflexos nas relações',
      icon: <FileText className="w-4 h-4" />,
      accentColor: '#EC4899',
      render: (ctx) => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-8 space-y-8 transition-colors">
          <div className="bg-gradient-to-r from-indigo-50 via-purple-50 to-rose-50 dark:from-indigo-950/50 dark:via-purple-950/40 dark:to-rose-950/40 rounded-2xl p-5 border border-indigo-100/80 dark:border-indigo-900/50 shadow-2xs">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Padrão Diagnóstico Identificado
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {profileTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              {activeSchemas.length > 0
                ? `Esquemas de maior relevância clínica: ${activeSchemas.map((s) => `${s.schema.name} (${s.averageScore.toFixed(1)})`).join(', ')}.`
                : 'Todos os 18 esquemas encontram-se em faixa adaptativa saudável.'}
            </p>
          </div>

          <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/90 dark:border-amber-900/50 rounded-2xl p-5 text-slate-800 dark:text-slate-200 shadow-2xs">
            <div
              className="flex items-center justify-between cursor-pointer select-none"
              onClick={() => !ctx.isCompleteMode && setShowLaymanGuide(!showLaymanGuide)}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    Guia Rápido: Como entender o seu laudo (Sem jargões complicados)
                  </h3>
                  {!ctx.isCompleteMode && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {showLaymanGuide
                        ? 'Clique para recolher este resumo explicativo.'
                        : 'Clique aqui para entender como interpretar tudo facilmente.'}
                    </p>
                  )}
                </div>
              </div>
              {!ctx.isCompleteMode && (
                <button
                  type="button"
                  className="text-amber-800 dark:text-amber-300 p-1.5 hover:bg-amber-100/80 dark:hover:bg-amber-900/50 rounded-xl transition-colors cursor-pointer"
                  aria-label={showLaymanGuide ? 'Recolher guia' : 'Expandir guia'}
                >
                  {showLaymanGuide ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
              )}
            </div>

            {(ctx.isCompleteMode || showLaymanGuide) && (
              <div className="mt-4 pt-4 border-t border-amber-200/60 dark:border-amber-800/50 grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs leading-relaxed">
                <div className="bg-white/90 dark:bg-slate-900/90 p-3.5 rounded-xl border border-amber-200/50 dark:border-amber-900/40 space-y-1">
                  <span className="font-bold text-amber-950 dark:text-amber-300 flex items-center gap-1.5 text-xs">
                    <Brain className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> 1. O que é um Esquema?
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">
                    Pense em um esquema como uma <strong>&ldquo;lente ou hábito emocional&rdquo;</strong> que você criou na infância para se proteger. Hoje, em momentos de estresse, seu cérebro aciona essa lente no piloto automático como se a dor antiga estivesse se repetindo.
                  </p>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/90 p-3.5 rounded-xl border border-amber-200/50 dark:border-amber-900/40 space-y-1">
                  <span className="font-bold text-amber-950 dark:text-amber-300 flex items-center gap-1.5 text-xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> 2. O que significam as cores?
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong className="text-rose-700 dark:text-rose-400">Ativado:</strong> Padrão forte no seu dia a dia; gera cansaço ou ansiedade.<br />
                    <strong className="text-amber-700 dark:text-amber-400">Latente:</strong> Costuma acordar em dias de conflito ou crise.<br />
                    <strong className="text-emerald-700 dark:text-emerald-400">Silencioso:</strong> Área bem resolvida e equilibrada em você.
                  </p>
                </div>

                <div className="bg-white/90 dark:bg-slate-900/90 p-3.5 rounded-xl border border-amber-200/50 dark:border-amber-900/40 space-y-1">
                  <span className="font-bold text-amber-950 dark:text-amber-300 flex items-center gap-1.5 text-xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> 3. O que fazer agora?
                  </span>
                  <p className="text-slate-600 dark:text-slate-300">
                    O objetivo <strong>não é se culpar</strong>, mas ganhar consciência. Ao perceber a lente disparando, você consegue agir com calma através do seu <strong>Adulto Saudável</strong>, colocando limites e cuidando de si.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  Síntese do Perfil & Interpretação Clara
                </h3>
              </div>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800 hidden sm:inline-block">
                Linguagem Acessível e Profissional
              </span>
            </div>

            <p className="bg-slate-50/70 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-sm leading-relaxed">
              {executiveSummary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="bg-indigo-50/40 dark:bg-indigo-950/30 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/50">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-xs uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  Padrão de Enfrentamento Observado
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {copingTendencySummary}
                </p>
              </div>

              <div className="bg-amber-50/40 dark:bg-amber-950/30 p-4 rounded-xl border border-amber-100 dark:border-amber-900/50">
                <h4 className="font-bold text-amber-900 dark:text-amber-300 text-xs uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Impacto Relacional e Profissional
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {relationalAndWorkImpact}
                </p>
              </div>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'radar',
      orderLabel: '2',
      label: 'Radar (18 Esquemas)',
      title: 'Mapeamento Psicométrico: Gráfico em Radar & Carga dos 18 Esquemas',
      subtitle: 'Visão comparativa da força de cada esquema em relação ao limiar clínico e ranking ordenado',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#EC4899',
      render: () => {
        const activeRadarIdx = hoveredRadarIndex ?? pinnedRadarIndex;
        const fallbackTopIdx = schemaResults.reduce(
          (bestIdx, curr, idx, arr) =>
            curr.averageScore > arr[bestIdx].averageScore ? idx : bestIdx,
          0
        );
        const focusedIdx = activeRadarIdx !== null ? activeRadarIdx : fallbackTopIdx;
        const focusedSchema = schemaResults[focusedIdx];
        const isShowingUserFocus = activeRadarIdx !== null;
        const isFocusedActive =
          focusedSchema?.severity === 'high' || focusedSchema?.severity === 'very_high';

        return (
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-8 space-y-6 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  Mapeamento Psicométrico: Gráfico Radial (18 Esquemas)
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Passe o mouse ou clique em um ponto para detalhar ao lado
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-950/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4">
                <RadarChart
                  schemas={schemaResults}
                  size={500}
                  activeIndex={activeRadarIdx}
                  onHoverIndex={setHoveredRadarIndex}
                  onSelectIndex={(idx) =>
                    setPinnedRadarIndex((prev) => (prev === idx ? null : idx))
                  }
                />
              </div>

              <div className="lg:col-span-5 space-y-3">
                <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/30">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-rose-900 dark:text-rose-300 text-xs uppercase tracking-wider">
                      Esquemas Ativados (&ge; 3.6 / Críticos)
                    </span>
                    <span className="w-6 h-6 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center justify-center">
                      {activeSchemas.length}
                    </span>
                  </div>
                  {activeSchemas.length > 0 ? (
                    <div className="mt-2 space-y-1">
                      {activeSchemas.map((s) => (
                        <div key={s.schema.id} className="text-xs text-rose-800 dark:text-rose-200 flex justify-between font-medium">
                          <span>[{s.schema.code}] {s.schema.name}</span>
                          <span className="font-bold tabular-nums">{s.averageScore.toFixed(1)}/6.0</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-rose-700 dark:text-rose-300 mt-1">Nenhum esquema em nível de ativação clínica.</p>
                  )}
                </div>

                <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/30">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-900 dark:text-amber-300 text-xs uppercase tracking-wider">
                      Esquemas Latentes (2.3 a 3.5)
                    </span>
                    <span className="w-6 h-6 rounded-full bg-amber-600 text-white font-bold text-xs flex items-center justify-center">
                      {moderateSchemas.length}
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 dark:text-amber-200/90 mt-1">
                    Esquemas que podem se ativar temporariamente em situações de maior estresse ou vulnerabilidade.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/30">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-900 dark:text-emerald-300 text-xs uppercase tracking-wider">
                      Esquemas Silenciosos (&lt; 2.3)
                    </span>
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                      {silentSchemas.length}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200/90 mt-1">
                    Áreas saudáveis e integradas com boa adaptabilidade comportamental.
                  </p>
                </div>

                {/* Card lateral claro/escuro sincronizado com o Radar */}
                {focusedSchema && (
                  <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-2xs space-y-2.5 transition-all">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        {isShowingUserFocus
                          ? pinnedRadarIndex !== null && hoveredRadarIndex === null
                            ? 'Esquema Selecionado no Radar'
                            : 'Detalhe do Ponto em Foco'
                          : 'Esquema de Maior Pontuação (Passe o mouse no gráfico)'}
                      </span>
                      {pinnedRadarIndex !== null && (
                        <button
                          type="button"
                          onClick={() => setPinnedRadarIndex(null)}
                          className="text-[10px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                        >
                          Limpar seleção
                        </button>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
                        [{focusedSchema.schema.code}] {focusedSchema.schema.name}
                      </h4>
                      <span className="text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white shrink-0">
                        {focusedSchema.averageScore.toFixed(1)}
                        <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400"> / 6.0</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold border ${
                          isFocusedActive
                            ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                            : focusedSchema.severity === 'moderate'
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                            : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        }`}
                      >
                        {focusedSchema.severityLabel}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        {focusedSchema.highItemsCount}/5 itens extremos (&ge; 5)
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {focusedSchema.schema.plainExplanation || focusedSchema.schema.shortDescription}
                    </p>

                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/70 text-[11px] text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-800 dark:text-slate-100">Crença nuclear:</strong>{' '}
                      “{focusedSchema.schema.coreBelief}”
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Novo Gráfico de Carga e Severidade Ordenada dos 18 Esquemas */}
            <YsqSchemasBurdenChart schemas={schemaResults} />
          </section>
        );
      },
    },
    {
      id: 'dominios',
      orderLabel: '3',
      label: '5 Domínios & Modos',
      title: '5 Domínios Esquemáticos, Estilos de Enfrentamento & Modos de Young',
      subtitle: 'Necessidades emocionais primárias, gráfico dos 5 domínios, modos esquemáticos e estratégias de defesa',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#EC4899',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-8 space-y-6 transition-colors">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-pink-600 dark:text-pink-400" />
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                Avaliação por Domínios de Esquemas (5 Dimensões)
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline-block">
              Necessidades Emocionais Primárias
            </span>
          </div>

          <YsqDomainsOverviewChart domainResults={domainResults} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {domainResults.map((domainRes) => (
              <DomainCard key={domainRes.domain.id} domainResult={domainRes} />
            ))}
          </div>

          <YsqCopingAndModesSection report={report} />
        </section>
      ),
    },
    {
      id: 'esquemas',
      orderLabel: '4',
      label: '18 Esquemas',
      title: 'Detalhamento dos 18 Esquemas: Crenças, Gatilhos e Enfrentamento',
      subtitle: 'Análise clínica minuciosa de cada esquema com afirmações, origem e modo Adulto Saudável',
      icon: <ShieldCheck className="w-4 h-4" />,
      accentColor: '#EC4899',
      render: (ctx) => {
        const listToShow = ctx.isCompleteMode ? schemaResults : filteredSchemas;
        return (
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-8 space-y-5 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  Detalhamento dos Esquemas: Crenças, Gatilhos e Modos de Enfrentamento
                </h3>
              </div>

              {!ctx.isCompleteMode && (
                <div className="no-print flex flex-wrap items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setFilterSeverity('all')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                      filterSeverity === 'all'
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    Todos ({schemaResults.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterSeverity('active')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                      filterSeverity === 'active'
                        ? 'bg-rose-600 text-white'
                        : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                    }`}
                  >
                    Ativados ({activeSchemas.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterSeverity('moderate')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                      filterSeverity === 'moderate'
                        ? 'bg-amber-600 text-white'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                    }`}
                  >
                    Latentes ({moderateSchemas.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterSeverity('silent')}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                      filterSeverity === 'silent'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                    }`}
                  >
                    Silenciosos ({silentSchemas.length})
                  </button>
                </div>
              )}
            </div>

            {!ctx.isCompleteMode && (
              <div className="no-print relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar esquema por nome, sigla ou crença central..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-pink-400 bg-slate-50/50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100"
                />
              </div>
            )}

            <div className="space-y-3">
              {listToShow.map((schemaRes, index) => (
                <SchemaCard
                  key={schemaRes.schema.id}
                  result={schemaRes}
                  defaultExpanded={
                    index === 0 && (schemaRes.severity === 'high' || schemaRes.severity === 'very_high')
                  }
                  isExpanded={ctx.isCompleteMode ? true : isAllExpanded}
                />
              ))}

              {!ctx.isCompleteMode && filteredSchemas.length === 0 && (
                <div className="text-center py-8 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
                  Nenhum esquema encontrado com os filtros selecionados.
                </div>
              )}
            </div>
          </section>
        );
      },
    },
    {
      id: 'tabela',
      orderLabel: '5',
      label: 'Tabela & Plano',
      title: 'Tabela Consolidada de Resultados e Diretrizes do Adulto Saudável',
      subtitle: 'Tabela métrica consolidada dos 18 esquemas e recomendações terapêuticas prioritárias',
      icon: <Award className="w-4 h-4" />,
      accentColor: '#EC4899',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs p-5 sm:p-8 space-y-8 transition-colors">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  Tabela Consolidada de Resultados Psicométricos
                </h3>
              </div>
              <span className="text-xs text-slate-400 dark:text-slate-500">18 Esquemas &bull; Escala 1.0 a 6.0</span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Código</th>
                    <th className="p-3">Esquema Inicial Desadaptativo</th>
                    <th className="p-3">Domínio</th>
                    <th className="p-3 text-center">Bruta (5-30)</th>
                    <th className="p-3 text-center">Média (1-6)</th>
                    <th className="p-3 text-center">Itens &ge; 5</th>
                    <th className="p-3 text-right">Classificação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {schemaResults.map((s) => {
                    const isActive = s.severity === 'high' || s.severity === 'very_high';
                    return (
                      <tr
                        key={s.schema.id}
                        className={`hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                          isActive ? 'bg-rose-50/30 dark:bg-rose-950/20' : ''
                        }`}
                      >
                        <td className="p-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                          {s.schema.code}
                        </td>
                        <td className="p-3 font-semibold text-slate-900 dark:text-white">
                          {s.schema.name}
                        </td>
                        <td className="p-3 text-slate-500 dark:text-slate-400">
                          Domínio {s.schema.domainId}
                        </td>
                        <td className="p-3 text-center font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {s.rawScore} / 30
                        </td>
                        <td className="p-3 text-center font-bold text-slate-900 dark:text-white tabular-nums">
                          {s.averageScore.toFixed(1)}
                        </td>
                        <td className="p-3 text-center">
                          {s.highItemsCount > 0 ? (
                            <span className="inline-block px-2 py-0.5 rounded font-bold text-[11px] bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                              {s.highItemsCount} / 5
                            </span>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500">0</span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                              isActive
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                : s.severity === 'moderate'
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                                : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {s.severityLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/60 border border-indigo-200/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-2xl p-6 sm:p-8 space-y-4 shadow-2xs transition-colors">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-pink-600 dark:text-pink-400" />
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                Diretrizes de Desenvolvimento &amp; Fortalecimento do Adulto Saudável
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Orientações práticas fundamentadas na Terapia do Esquema para psicoterapia, mentoria ou desenvolvimento emocional:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs sm:text-sm">
              {therapeuticPriorities.map((prio, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-start gap-2.5"
                >
                  <span className="w-5 h-5 rounded-full bg-pink-100 dark:bg-pink-500/20 text-pink-700 dark:text-pink-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-slate-700 dark:text-slate-200 leading-relaxed">{prio}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 leading-relaxed text-[11px] text-slate-500 dark:text-slate-400">
              <p className="font-semibold text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Nota Técnica e Parâmetros de Uso Profissional:
              </p>
              O Questionário de Esquemas de Young (YSQ-S3) é um instrumento psicométrico de autorrelato voltado ao mapeamento cognitivo de padrões emocionais e comportamentais desadaptativos. Este documento não substitui uma avaliação psiquiátrica ou exame neuropsicológico formal.
            </div>
          </div>
        </section>
      ),
    },
  ];

  const burdenColor =
    overallBurdenIndex >= 50 ? '#E11D48' : overallBurdenIndex >= 25 ? '#D97706' : '#059669';

  return (
    <StandardReportShell
      testId="ysq"
      testName="YSQ-S3 — Crenças e Padrões Emocionais"
      instrumentLabel="YSQ-S3 — Crenças e Padrões Emocionais"
      reportSubtitle="Relatório Psicométrico Individual"
      participantName={participant.name || 'Participante'}
      generationDate={participant.completedAt}
      accentHex="#EC4899"
      completeSubtitle="Relatório Completo · YSQ-S3 — Crenças e Padrões Emocionais"
      onRetake={onNewTest}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#EC4899"
          participantName={participant.name || 'Participante'}
          badgeText="Terapia Focada em Esquemas · YSQ-S3"
          profileCode={`${overallBurdenIndex}% Carga`}
          profileTitle={profileTitle}
          scoreBadges={[
            { label: 'Ativados', value: `${activeSchemas.length}`, colorHex: '#E11D48' },
            { label: 'Latentes', value: `${moderateSchemas.length}`, colorHex: '#D97706' },
            { label: 'Silenciosos', value: `${silentSchemas.length}`, colorHex: '#059669' },
          ]}
          summarySubtitle="Resumo Geral dos seus Padrões Emocionais"
          summaryQuote={`Aplicação em ${participant.completedAt} · 90 Itens`}
          summaryText={(() => {
            if (activeSchemas.length === 0) {
              return `Seu Índice Geral dos Esquemas ficou em ${overallBurdenIndex}% (faixa equilibrada), com nenhum esquema ativado e ${moderateSchemas.length} em nível latente. Na prática, você tende a lidar bem com frustrações, críticas e limites nos relacionamentos, sem acionar autocrítica pesada nem medo constante de rejeição.`;
            }
            const top1 = activeSchemas[0];
            const top2 = activeSchemas[1];
            return `Seu resultado identificou ${activeSchemas.length} ${activeSchemas.length === 1 ? 'esquema ativado' : 'esquemas ativados'} (carga geral de ${overallBurdenIndex}%), liderados por ${top1.schema.name} (${top1.averageScore.toFixed(1)}/6)${top2 ? ` e ${top2.schema.name} (${top2.averageScore.toFixed(1)}/6)` : ''}. Na prática, ${top1.schema.shortDescription.charAt(0).toLowerCase() + top1.schema.shortDescription.slice(1).replace(/\.$/, '')}, exigindo cuidado especial sob estresse ou em vínculos próximos.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
          rightVisual={
            <div className="w-full bg-slate-50/90 dark:bg-slate-950/70 rounded-2xl p-5 border border-slate-200 dark:border-white/15 text-center">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                Índice Geral dos Esquemas
              </span>
              <span
                className="text-4xl font-black tabular-nums block mt-1"
                style={{ color: burdenColor }}
              >
                {overallBurdenIndex}%
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mt-1">
                {activeSchemas.length} de 18 esquemas ativados
              </span>
            </div>
          }
        />
      )}
    />
  );
};
