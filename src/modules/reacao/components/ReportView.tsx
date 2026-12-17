import React, { useEffect, useState } from 'react';
import {
  Download,
  Shield,
  Lightbulb,
  Target,
  AlertTriangle,
  Compass,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  BarChart3,
  History,
  Zap,
} from 'lucide-react';
import { DIMENSIONS_META } from '../data/dimensionsMeta';
import { exportReportToJSON } from '../engine/scoringEngine';
import { ActionPlanItem, AssessmentReport, DimensionId } from '../types/reacao';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';

interface ReportViewProps {
  report: AssessmentReport;
  onRetakeTest: () => void;
  onUpdateActionPlanNotes?: (planId: string, notes: string) => void;
  onClose?: () => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  report,
  onRetakeTest,
  onUpdateActionPlanNotes,
  onClose,
}) => {
  const [expandedDimension, setExpandedDimension] = useState<DimensionId | null>(null);
  const [actionPlanState, setActionPlanState] = useState<ActionPlanItem[]>(report.actionPlan);

  useEffect(() => {
    setActionPlanState(report.actionPlan);
  }, [report.id, report.actionPlan]);

  const toggleDimension = (id: DimensionId) => {
    setExpandedDimension((prev) => (prev === id ? null : id));
  };

  const handleNoteChange = (id: string, notes: string) => {
    setActionPlanState((prev) =>
      prev.map((item) => (item.id === id ? { ...item, userNotes: notes } : item))
    );
    if (onUpdateActionPlanNotes) {
      onUpdateActionPlanNotes(id, notes);
    }
  };

  const handleExport = () => {
    exportReportToJSON({
      ...report,
      actionPlan: actionPlanState,
    });
  };

  const formattedDate = new Date(report.completedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const sections: StandardReportSection[] = [
    {
      id: 'dimensoes',
      orderLabel: '01',
      label: 'Mapa 8 Dimensões',
      title: 'Mapa de Reação à Frustração (As 8 Dimensões)',
      subtitle: 'Distribuição detalhada das tendências reativas e construtivas sob pressão',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#14B8A6',
      render: (ctx) => (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mapa de Reação à Frustração (As 8 Dimensões)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Essas dimensões não se anulam. Você pode ter pontuações altas em confronto e, ao
              mesmo tempo, em reorganização prática.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {report.sortedDimensions.map((dim) => {
              const meta = DIMENSIONS_META[dim.dimensionId];
              const isExpanded = ctx.isCompleteMode || expandedDimension === dim.dimensionId;
              return (
                <div
                  key={dim.dimensionId}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 transition-all hover:border-slate-300 dark:hover:border-slate-700 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {dim.name}
                        </h3>
                        <span className="text-[11px] text-slate-400 font-normal">
                          ({dim.experimentalBand})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {meta?.shortDescription}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono shrink-0">
                      <span className="text-slate-400" title="Pontos brutos / Máximo possível">
                        Bruto: {dim.rawScore} / {dim.maxPossibleRaw}
                      </span>
                      <span className="text-base font-bold text-teal-600 dark:text-teal-400 tabular-nums">
                        {dim.normalizedScore}%
                      </span>
                      {!ctx.isCompleteMode && (
                        <button
                          type="button"
                          onClick={() => toggleDimension(dim.dimensionId)}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 cursor-pointer"
                          title="Ver detalhes da dimensão"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <StandardPrecisionRuler
                    value={dim.normalizedScore}
                    accentColor="#0D9488"
                    ticks={[25, 50, 75]}
                  />

                  {isExpanded && meta && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs space-y-3 text-slate-600 dark:text-slate-400">
                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          Definição conceitual:
                        </strong>{' '}
                        {meta.definition}
                      </div>

                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          Manifestação no comportamento:
                        </strong>{' '}
                        {meta.behavioralManifestation}
                      </div>

                      <div>
                        <strong className="text-slate-800 dark:text-slate-200">
                          Gatilhos que costumam ativar:
                        </strong>
                        <ul className="list-disc list-inside mt-1 space-y-0.5 text-slate-500">
                          {meta.situationalTriggers.map((trig, idx) => (
                            <li key={idx}>{trig}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-300">
                        <strong>Ponto de Cautela e Atenção:</strong> {meta.cautionaryPoints}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ),
    },
    {
      id: 'atencao',
      orderLabel: '02',
      label: 'Reações & Recursos',
      title: 'Reações que Merecem Atenção & Recursos Construtivos',
      subtitle: 'Comparação entre o seu padrão mais frequente sob estresse e sua principal força de equilíbrio',
      icon: <AlertTriangle className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Reações que Merecem Atenção
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Comparação entre os comportamentos que mais aparecem na pressão e os recursos que
              ajudam você a manter o equilíbrio.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">
                <AlertTriangle className="w-4 h-4" />
                <span>Padrão Reativo Mais Frequente</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {report.predominantReactive.name} ({report.predominantReactive.normalizedScore}%)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Essa foi a reação que você escolheu com mais frequência ao longo das situações. Isso
                não significa falta de controle, mas mostra qual costuma ser o seu caminho automático
                quando está irritado ou contrariado.
              </p>
              <div className="text-xs text-slate-500 pt-1">
                <strong>Ponto de atenção:</strong>{' '}
                {DIMENSIONS_META[report.predominantReactive.dimensionId]?.cautionaryPoints}
              </div>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                <CheckCircle2 className="w-4 h-4" />
                <span>Recurso Construtivo Principal</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {report.predominantConstructive.name} (
                {report.predominantConstructive.normalizedScore}%)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Esse resultado mostra sua capacidade de ajustar o plano, respirar antes de falar ou
                adaptar o jeito de agir. É a sua melhor base para evitar que discussões cresçam e
                para construir boas saídas.
              </p>
              <div className="text-xs text-slate-500 pt-1">
                <strong>Como usar melhor:</strong> Apoie-se nesse recurso logo nos primeiros segundos
                antes de responder no piloto automático.
              </div>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'gatilhos',
      orderLabel: '03',
      label: 'Gatilhos Situacionais',
      title: 'Mapeamento de Gatilhos Situacionais',
      subtitle: 'Distribuição das escolhas nos contextos de fricção humana e profissional',
      icon: <Zap className="w-4 h-4" />,
      accentColor: '#0D9488',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mapeamento de Gatilhos Situacionais
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Como suas respostas se distribuíram nos diferentes contextos de fricção humana e
              profissional.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {report.triggersAnalysis.map((item) => (
              <div
                key={item.category}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-2"
              >
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {item.category}
                </div>

                <div className="text-xs text-slate-500">
                  Reação mais escolhida:{' '}
                  <span className="font-semibold text-teal-600 dark:text-teal-400">
                    {item.dominantDimensionName}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-400 flex justify-between">
                  <span>
                    Intensidade:{' '}
                    {item.averageIntensity !== null ? `${item.averageIntensity}/4` : 'Não informada'}
                  </span>
                  <span>
                    Frequência:{' '}
                    {item.averageFrequency !== null ? `${item.averageFrequency}/4` : 'Não informada'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      ),
    },
    {
      id: 'aprendidos',
      orderLabel: '04',
      label: 'Padrões Aprendidos',
      title: 'Padrões Aprendidos e História Pessoal',
      subtitle: 'Como experiências anteriores podem influenciar suas reações hoje',
      icon: <History className="w-4 h-4" />,
      accentColor: '#0284C7',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Padrões Aprendidos e História Pessoal
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Reflexões sobre experiências antigas e referências que moldaram seu jeito de reagir.
            </p>
          </div>

          {report.reflectionSummary.hasReflections &&
          report.reflectionSummary.observations.length > 0 ? (
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-950/50 rounded-xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-3">
                <h3 className="text-xs font-bold uppercase text-slate-500">
                  Observações Registradas por Você
                </h3>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {report.reflectionSummary.observations.map((obs, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-teal-500 font-bold">•</span>
                      <span>{obs}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200/60 dark:border-teal-900/40 text-xs text-teal-900 dark:text-teal-300 space-y-1 leading-relaxed">
                <strong>Hipótese reflexiva para desenvolvimento:</strong> As respostas que
                aprendemos na história (como silenciar para evitar punição ou contra-atacar para não
                ser dominado) foram estratégias úteis de sobrevivência no passado. O desafio atual é
                reconhecer quando essas defesas antigas disparam sem real necessidade no presente.
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 italic">
              Você optou por pular a etapa reflexiva de história e padrões aprendidos. O relatório
              segue plenamente funcional com base em suas 31 escolhas comportamentais diretas.
            </div>
          )}
        </section>
      ),
    },
    {
      id: 'estrategias',
      orderLabel: '05',
      label: 'Estratégias',
      title: 'Estratégias Práticas de Desenvolvimento',
      subtitle: 'Pequenos hábitos para lidar melhor com contrariedades no dia a dia',
      icon: <Lightbulb className="w-4 h-4" />,
      accentColor: '#10B981',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Estratégias Práticas de Desenvolvimento
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Atitudes simples do dia a dia para equilibrar suas reações mais automáticas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                <Lightbulb className="w-4 h-4" />
                <span>1. Perceber os Sinais do Corpo</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Observe se os ombros tensionaram, se o maxilar travou ou se bateu um aperto no peito
                antes de responder. O corpo costuma avisar alguns segundos antes da reação impulsiva.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                <Lightbulb className="w-4 h-4" />
                <span>2. Fazer uma Pausa Curta Antes de Falar</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Respire por 5 a 10 segundos antes de rebater uma crítica ou responder a uma mensagem
                dura. Esse breve intervalo ajuda você a responder com mais lucidez e menos impulso.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                <Lightbulb className="w-4 h-4" />
                <span>3. Separar Fato do que Você Imaginou</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Pergunte a si mesmo: &ldquo;O que realmente aconteceu aqui?&rdquo; e &ldquo;O que
                estou supondo sobre a intenção da outra pessoa?&rdquo;. Confirmar antes evita mal-entendidos.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-teal-600 dark:text-teal-400">
                <Lightbulb className="w-4 h-4" />
                <span>4. Demarcação de Limites sem Agressão</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Dizer &ldquo;não&rdquo; ou pontuar um desacordo com tom calmo e postura firme é
                muito mais eficaz e sustentável do que a explosão verbal ou o recuo silencioso.
              </p>
            </div>
          </div>
        </section>
      ),
    },
    {
      id: 'pdi',
      orderLabel: '06',
      label: 'Plano de Ação (PDI)',
      title: 'Plano de Desenvolvimento Individual (PDI)',
      subtitle: 'Ações concretas, contextos de prática e compromissos observáveis',
      icon: <Target className="w-4 h-4" />,
      accentColor: '#0F766E',
      render: (ctx) => (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Plano de Desenvolvimento Individual (PDI)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Ações concretas e observáveis para praticar ao longo das próximas semanas.
              </p>
            </div>

            {!ctx.isCompleteMode && (
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition cursor-pointer self-start sm:self-auto print:hidden"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar JSON</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {actionPlanState.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 space-y-3"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
                  <Target className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>{item.priorityTitle}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-500 block">Comportamento-Alvo:</span>
                    <span className="text-slate-700 dark:text-slate-300">{item.targetBehavior}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500 block">Contexto de Prática:</span>
                    <span className="text-slate-700 dark:text-slate-300">{item.practiceContext}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-500 block">
                      Indicador Observável:
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">
                      {item.observableIndicator}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Minhas anotações e compromisso pessoal para esta ação:
                  </label>
                  {ctx.isCompleteMode ? (
                    <div className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 min-h-[2.5rem]">
                      {item.userNotes?.trim() ? (
                        item.userNotes
                      ) : (
                        <span className="text-slate-400 italic">
                          Sem anotações registradas para esta ação.
                        </span>
                      )}
                    </div>
                  ) : (
                    <textarea
                      rows={2}
                      value={item.userNotes}
                      onChange={(e) => handleNoteChange(item.id, e.target.value)}
                      placeholder="Escreva como você pretende aplicar isso na prática..."
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ),
    },
    {
      id: 'limitacoes',
      orderLabel: '07',
      label: 'Limitações & Ética',
      title: 'Limitações Técnicas, Metodológicas e Éticas',
      subtitle: `Parâmetros da matriz ${report.matrixVersion} e diretrizes de interpretação`,
      icon: <Shield className="w-4 h-4" />,
      accentColor: '#64748B',
      render: () => (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-xs text-slate-600 dark:text-slate-400 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100 text-sm">
            <Shield className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Limitações Técnicas, Metodológicas e Éticas</span>
          </div>

          <ul className="list-disc list-inside space-y-1.5 leading-relaxed">
            <li>
              <strong>Instrumento Original COMET:</strong> Este teste é uma criação original
              integrada à plataforma Assessment COMET. Embora fundamentado na literatura científica
              sobre frustração (Faiad, Pasquali &amp; Primi, 2016),{' '}
              <em>não reproduz o TRFO oficial</em>, suas pranchas, gabarito ou normas.
            </li>
            <li>
              <strong>Caráter Não Clínico e Exploratório:</strong> Este resultado e suas pontuações não
              substituem avaliação psicológica clínica, perícia ou diagnóstico médico ou psiquiátrico.
            </li>
            <li>
              <strong>Sem Relação de Causa Única:</strong> As reflexões sobre infância e experiências
              anteriores servem como ponto de partida para autoconhecimento, sem afirmar uma causa
              automática e única para os comportamentos atuais.
            </li>
            <li>
              <strong>Versão de Referência:</strong> As pontuações refletem suas escolhas dentro das
              31 situações respondidas nesta sessão (Versão {report.algorithmVersion}).
            </li>
          </ul>
        </section>
      ),
    },
  ];

  const topFourDims = report.sortedDimensions.slice(0, 4);

  return (
    <StandardReportShell
      testId="reacao"
      testName="Frustração — Padrões de Reação à Frustração"
      instrumentLabel="Frustração — Padrões de Reação à Frustração"
      reportSubtitle={`Relatório Técnico Individual · Matriz ${report.matrixVersion}`}
      participantName={report.participantName || 'Participante'}
      generationDate={formattedDate}
      accentHex="#14B8A6"
      completeSubtitle="Relatório Completo · Frustração — Padrões de Reação à Frustração"
      onRetake={onRetakeTest}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#14B8A6"
          participantName={report.participantName || 'Participante'}
          badgeText={`${report.responses.length || 31} Situações · Algoritmo ${report.algorithmVersion}`}
          profileCode={report.predominantReactive.name}
          profileTitle={`Recurso Construtivo: ${report.predominantConstructive.name}`}
          scoreBadges={topFourDims.map((dim) => ({
            label: dim.name.split(' ')[0],
            value: `${dim.normalizedScore}%`,
            colorHex: '#0F766E',
          }))}
          leftExtra={
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/10 border border-slate-200 dark:border-white/15 space-y-0.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Padrão Reativo Mais Frequente ({report.predominantReactive.normalizedScore}%)</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-100 leading-snug">
                  {DIMENSIONS_META[report.predominantReactive.dimensionId]?.shortDescription}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/10 border border-slate-200 dark:border-white/15 space-y-0.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                  <Compass className="w-3 h-3" />
                  <span>
                    Recurso Construtivo ({report.predominantConstructive.normalizedScore}%)
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-100 leading-snug">
                  {DIMENSIONS_META[report.predominantConstructive.dimensionId]?.shortDescription}
                </p>
              </div>
            </div>
          }
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full space-y-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Principais Dimensões (%)
              </div>
              <div className="space-y-1.5">
                {report.sortedDimensions.slice(0, 5).map((dim) => (
                  <div key={dim.dimensionId} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {dim.name}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-teal-700 dark:text-teal-300 shrink-0">
                        {dim.normalizedScore}%
                      </span>
                    </div>
                    <StandardPrecisionRuler
                      value={dim.normalizedScore}
                      accentColor="#0D9488"
                      ticks={[25, 50, 75]}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          }
          summarySubtitle="SÍNTESE EXECUTIVA · PADRÕES DE REAÇÃO À FRUSTRAÇÃO"
          summaryQuote={`ID ${report.id.substring(0, 12)}`}
          summaryText={(() => {
            const reactMeta = DIMENSIONS_META[report.predominantReactive.dimensionId];
            const constMeta = DIMENSIONS_METADATA_SAFE(report.predominantConstructive.dimensionId);
            function DIMENSIONS_METADATA_SAFE(id: DimensionId) {
              return DIMENSIONS_META[id];
            }
            const rDesc = reactMeta?.shortDescription ? reactMeta.shortDescription.replace(/\.$/, '').charAt(0).toLowerCase() + reactMeta.shortDescription.replace(/\.$/, '').slice(1) : 'reação defensiva imediata';
            const cDesc = constMeta?.shortDescription ? constMeta.shortDescription.replace(/\.$/, '').charAt(0).toLowerCase() + constMeta.shortDescription.replace(/\.$/, '').slice(1) : 'ajuste prático';
            return `Diante de frustrações ou imprevistos, sua reação automática mais forte é ${report.predominantReactive.name} (${report.predominantReactive.normalizedScore}%) — manifestada como ${rDesc} —, enquanto seu principal recurso positivo é ${report.predominantConstructive.name} (${report.predominantConstructive.normalizedScore}%), que aparece como ${cDesc}.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
