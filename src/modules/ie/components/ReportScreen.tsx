import React from 'react';
import {
  Radar as RadarIcon,
  Layers,
  GitMerge,
  Target,
  BookOpen,
} from 'lucide-react';
import { AssessmentResult, PDIItem } from '../types/assessment';
import { DIMENSIONS_LIST } from '../data/questions';
import { INTERPRETATIONS, METAPHORS } from '../data/interpretations';
import { compareDimensionsDescriptive, getBandMetadata } from '../utils/scoring';
import { generateIntegratedPairs } from '../data/integratedProfiles';
import { computeStrengthsAndOpportunities } from '../utils/insights';
import { RadarChart } from './RadarChart';
import { ScoreGauge } from './ScoreGauge';
import { PDIPlan } from './PDIPlan';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
} from '../../../components/report-standard';

interface ReportScreenProps {
  result: AssessmentResult;
  onUpdatePDIItem: (id: string, updates: Partial<PDIItem>) => void;
  onRetake: () => void;
  onReviewAnswers?: () => void;
  onOpenValidationModal?: () => void;
  onClose?: () => void;
  theme?: 'dark' | 'light';
  canViewAudit?: boolean;
}

const DIM_BADGE_COLORS = ['#F43F5E', '#FB923C', '#F59E0B', '#10B981', '#0EA5E9'];

export const ReportScreen: React.FC<ReportScreenProps> = ({
  result,
  onUpdatePDIItem,
  onRetake,
  onReviewAnswers,
  onOpenValidationModal,
  onClose,
  canViewAudit = false,
}) => {
  const { participantName, participantRole, completedAt, scores, answers, pdiItems } = result;

  const comparison = compareDimensionsDescriptive(scores);
  const integratedPairs = generateIntegratedPairs(scores);
  const insights = computeStrengthsAndOpportunities(answers, scores);

  const formattedDate = new Date(completedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const sections: StandardReportSection[] = [
    {
      id: 'overview',
      orderLabel: '01',
      label: 'Visão Geral',
      title: 'Visão Geral & Mapa das Cinco Dimensões',
      subtitle: 'Resumo executivo, gráfico radar e réguas de pontuação nas 5 dimensões (8 a 40 pontos)',
      icon: <RadarIcon className="w-4 h-4" />,
      accentColor: '#F43F5E',
      render: (ctx) => (
        <div className="space-y-6">
          {/* Executive Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
              <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-1.5 uppercase tracking-wider text-[11px]">
                Competências em Destaque
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {comparison.highest.map((h) => `${h.name} (${h.score} pts - ${h.classification})`).join(', ')}.
                Comportamentos consolidados que servem como recursos estruturantes no dia a dia.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
              <span className="font-bold text-amber-700 dark:text-amber-400 block mb-1.5 uppercase tracking-wider text-[11px]">
                Áreas de Maior Atenção
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {comparison.lowest.map((l) => `${l.name} (${l.score} pts - ${l.classification})`).join(', ')}.
                Aspectos com maior oscilação sob estresse que demandam estratégias conscientes de regulação.
              </p>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-sky-50 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/20">
              <span className="font-bold text-sky-700 dark:text-sky-400 block mb-1.5 uppercase tracking-wider text-[11px]">
                Alavancas de Evolução
              </span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                Priorização de micro-hábitos e treino deliberado nos comportamentos mapeados no PDI, integrando a autopercepção à ação comunicativa.
              </p>
            </div>
          </div>

          {/* Radar + Gauges Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Mapa Visual das Cinco Dimensões
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Cada dimensão varia estritamente entre 8 e 40 pontos · Sem nota geral somada
                </p>
              </div>
              <span className="text-xs font-mono text-rose-600 dark:text-rose-400 font-semibold">
                {formattedDate} · ID {result.id.slice(0, 8)}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 flex justify-center py-2">
                <RadarChart scores={scores} size={360} theme={ctx.isDark ? 'dark' : 'light'} />
              </div>
              <div className="lg:col-span-7 space-y-3.5">
                {DIMENSIONS_LIST.map((dim) => {
                  const s = scores[dim.id];
                  return <ScoreGauge key={dim.id} scoreItem={s} />;
                })}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'dimensions',
      orderLabel: '02',
      label: '5 Dimensões',
      title: 'Análise Aprofundada das Cinco Dimensões',
      subtitle: 'Leitura interpretativa, metáforas educativas, preservação, expansão e aplicações práticas',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#FB923C',
      render: () => (
        <div className="space-y-6">
          {DIMENSIONS_LIST.map((dim) => {
            const s = scores[dim.id];
            const interp = INTERPRETATIONS[dim.id]?.[s.classification];
            const meta = METAPHORS[dim.id];
            const bandMeta = getBandMetadata(s.classification);

            return (
              <div
                key={dim.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs break-inside-avoid transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
                        Dimensão 0{dim.order}
                      </span>
                      <span className="text-slate-400 dark:text-slate-600">·</span>
                      <span className="text-xs text-slate-600 dark:text-slate-300 font-medium italic">
                        {meta.name} ({meta.tag})
                      </span>
                    </div>
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white">{dim.name}</h4>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`text-xs px-2.5 py-1 rounded-md border font-semibold ${bandMeta.badgeBg}`}>
                      {s.classification}
                    </span>
                    <span className="text-xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                      {s.score} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">/ 40</span>
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-5">
                  <span className="font-semibold text-orange-600 dark:text-orange-400">
                    Metáfora Educativa ({meta.name}):
                  </span>{' '}
                  {meta.explanation}
                </div>

                <div className="mb-5">
                  <h5 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 font-bold">
                    O que o resultado sugere
                  </h5>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {interp?.oQueSugere}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5 text-xs">
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                    <h6 className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      O que preservar
                    </h6>
                    <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                      {interp?.oQuePreservar.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-600 dark:text-emerald-400 shrink-0">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                    <h6 className="font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-2 text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      O que desenvolver
                    </h6>
                    <ul className="space-y-1.5 text-slate-700 dark:text-slate-300">
                      {interp?.oQueDesenvolver.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400 shrink-0">→</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mb-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-xs">
                  <h6 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-2.5">
                    Aplicações Práticas no Cotidiano
                  </h6>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="font-semibold text-orange-600 dark:text-orange-400 block mb-1">
                        Vida Pessoal &amp; Relações:
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {interp?.aplicacoesPraticas.pessoal}
                      </p>
                    </div>
                    <div>
                      <span className="font-semibold text-orange-600 dark:text-orange-400 block mb-1">
                        Ambiente Profissional &amp; Liderança:
                      </span>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {interp?.aplicacoesPraticas.profissional}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-5 text-xs">
                  <h6 className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-2">
                    Recomendações Práticas de Desenvolvimento
                  </h6>
                  <div className="space-y-1.5">
                    {interp?.recomendacoes.map((rec, rIdx) => (
                      <div key={rIdx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                        <span className="font-mono text-orange-600 dark:text-orange-400 font-bold shrink-0">
                          {rIdx + 1}.
                        </span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30">
                  <span className="font-mono text-[10px] uppercase font-bold text-orange-600 dark:text-orange-400 block mb-1">
                    Pergunta para sua Reflexão Estratégica
                  </span>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white italic">
                    “{interp?.perguntaReflexao}”
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: 'integrated',
      orderLabel: '03',
      label: 'Sinergias & Forças',
      title: 'Perfil Integrado, Forças & Oportunidades',
      subtitle: 'Dinâmica combinada intrapessoal × interpessoal e itens de maior e menor pontuação',
      icon: <GitMerge className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs transition-colors">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
              Perfil Integrado (Combinações Entre Dimensões)
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
              A Inteligência Emocional opera em dinâmica sistêmica entre o mundo intrapessoal (Autoconsciência, Gestão e Motivação) e o mundo interpessoal (Empatia e Habilidades Sociais).
            </p>

            <div className="space-y-4">
              {integratedPairs.map((pair) => (
                <div
                  key={pair.id}
                  className="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-5 break-inside-avoid transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                    <h5 className="text-sm font-bold text-slate-900 dark:text-white">{pair.title}</h5>
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-orange-700 dark:text-orange-400 w-fit">
                      {pair.statusTag}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed mb-3">
                    {pair.analysis}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-200 dark:border-slate-700/60">
                    <div>
                      <strong className="text-slate-500 dark:text-slate-400 block mb-0.5">
                        Implicação Prática Observada:
                      </strong>
                      <span className="text-slate-700 dark:text-slate-300">{pair.practicalImplication}</span>
                    </div>
                    <div>
                      <strong className="text-orange-600 dark:text-orange-400 block mb-0.5">
                        Alavanca de Desenvolvimento:
                      </strong>
                      <span className="text-slate-700 dark:text-slate-300">{pair.developmentLever}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Forças e Oportunidades */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs transition-colors">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-5">
              Mapa de Forças e Oportunidades
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <h4 className="font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider text-xs">
                    Competências Percebidas (Forças Reais)
                  </h4>
                </div>
                <div className="space-y-2.5">
                  {insights.strengths.map((st) => (
                    <div
                      key={st.questionId}
                      className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          {canViewAudit ? `Questão ${st.questionId} · ${st.dimensionName}` : st.dimensionName}
                        </span>
                        {canViewAudit && (
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300">
                            Nota {st.score}/5
                          </span>
                        )}
                      </div>
                      <p className="text-slate-900 dark:text-slate-200 font-medium italic mb-1">
                        “{st.text}”
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px]">{st.observation}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <h4 className="font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider text-xs">
                    Oportunidades de Desenvolvimento
                  </h4>
                </div>
                <div className="space-y-2.5">
                  {insights.opportunities.map((op) => (
                    <div
                      key={op.questionId}
                      className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400 font-semibold">
                          {canViewAudit ? `Questão ${op.questionId} · ${op.dimensionName}` : op.dimensionName}
                        </span>
                        {canViewAudit && (
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300">
                            Nota {op.score}/5
                          </span>
                        )}
                      </div>
                      <p className="text-slate-900 dark:text-slate-200 font-medium italic mb-1">
                        “{op.text}”
                      </p>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px]">{op.observation}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-2">
                Comportamentos para Observar Atentamente no Cotidiano:
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
                {insights.dailyBehaviorsToObserve.map((obs, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-orange-600 dark:text-orange-400 shrink-0 font-bold">•</span>
                    <span>{obs}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'pdi',
      orderLabel: '04',
      label: 'PDI & Metodologia',
      title: 'Plano de Desenvolvimento Individual (PDI) & Metodologia',
      subtitle: 'Plano prático de ação e fundamentação psicométrica do instrumento COMET IE',
      icon: <Target className="w-4 h-4" />,
      accentColor: '#6366F1',
      render: (ctx) => (
        <div className="space-y-6">
          <PDIPlan items={pdiItems} onUpdatePDIItem={onUpdatePDIItem} />

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-4 shadow-xs transition-colors">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base">
              <BookOpen className="w-4 h-4 text-rose-500" />
              <h4>Metodologia e Limitações do Instrumento</h4>
            </div>
            <p>
              <strong>Natureza de Autoavaliação:</strong> O Teste de Inteligência Emocional COMET é um instrumento estruturado de autorrelato inspirado nas cinco dimensões de Daniel Goleman (40 questões, escala Likert de 1 a 5). Não constitui diagnóstico clínico ou avaliação psiquiátrica.
            </p>
            <p>
              <strong>Cálculo e Classificação:</strong> Cada dimensão resulta da soma direta de 8 itens (8 a 40 pontos): <em>8–14 (Muito baixo)</em>, <em>15–20 (Baixo)</em>, <em>21–27 (Em desenvolvimento)</em>, <em>28–34 (Alto)</em> e <em>35–40 (Muito alto)</em>.
            </p>
            {!ctx.isCompleteMode && canViewAudit && (onReviewAnswers || onOpenValidationModal) && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Instituto COMET · COMET IE v1.0
                </span>
                <div className="flex items-center gap-4">
                  {onReviewAnswers && (
                    <button
                      type="button"
                      onClick={onReviewAnswers}
                      className="text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold cursor-pointer"
                    >
                      Revisar Respostas
                    </button>
                  )}
                  {onOpenValidationModal && (
                    <button
                      type="button"
                      onClick={onOpenValidationModal}
                      className="text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
                    >
                      Auditar Critérios Matemáticos
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="ie"
      testName="Inteligência Emocional COMET"
      instrumentLabel="IE · Inteligência Emocional"
      reportSubtitle="Relatório Psicométrico Individual · 5 Dimensões"
      participantName={participantName || 'Participante'}
      generationDate={formattedDate}
      accentHex="#F43F5E"
      completeSubtitle="Inteligência Emocional · Mapeamento em 5 Dimensões e PDI"
      onRetake={onRetake}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#F43F5E"
          participantName={participantName || 'Participante'}
          badgeText="Relatório Executivo de Inteligência Emocional"
          profileCode="COMET IE · 40 Questões"
          profileTitle={participantRole ? `${participantRole} · Mapeamento 5D` : 'Mapeamento em Cinco Dimensões'}
          scoreBadges={DIMENSIONS_LIST.map((dim, idx) => {
            const s = scores[dim.id];
            return {
              label: dim.shortName,
              value: `${s.score}/40 (${s.classification})`,
              colorHex: DIM_BADGE_COLORS[idx % DIM_BADGE_COLORS.length],
            };
          })}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full sm:w-72 space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Síntese das 5 Dimensões (8–40 pts)
              </div>
              <div className="space-y-2">
                {DIMENSIONS_LIST.map((dim, idx) => {
                  const s = scores[dim.id];
                  const pct = Math.round(((s.score - 8) / 32) * 100);
                  return (
                    <div key={dim.id} className="space-y-0.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 dark:text-slate-200 truncate pr-2">
                          {dim.shortName}
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white shrink-0">
                          {s.score}/40
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(8, pct)}%`,
                            backgroundColor: DIM_BADGE_COLORS[idx % DIM_BADGE_COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          }
          summarySubtitle="RESUMO EXECUTIVO · INTEGRAÇÃO INTRAPESSOAL & INTERPESSOAL"
          summaryQuote={`Realizado em ${formattedDate}`}
          summaryText={comparison.summaryText}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
