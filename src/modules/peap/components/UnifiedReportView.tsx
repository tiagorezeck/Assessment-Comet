/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Globe,
  BookOpen,
  CheckCircle2,
  Brain,
  ShieldCheck,
  Compass,
  FileCheck2,
  AlertTriangle,
  Lightbulb,
  Briefcase,
  BarChart3,
} from 'lucide-react';
import { UnifiedCometReport } from '../types/unified';
import { ReportView } from './ReportView';
import { ReportPCQASQIntegratedView } from './ReportPCQASQIntegratedView';
import { GroupedBarChartSVG } from './charts/GroupedBarChartSVG';
import { GaugeDialSVG } from './charts/GaugeDialSVG';
import { RadarChartSVG } from './charts/RadarChartSVG';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
} from '../../../components/report-standard';

interface UnifiedReportViewProps {
  report: UnifiedCometReport;
  onNewAssessment: () => void;
  onOpenAudit: () => void;
  onClose?: () => void;
}

export const UnifiedReportView: React.FC<UnifiedReportViewProps> = ({
  report,
  onNewAssessment,
  onOpenAudit,
  onClose,
}) => {
  const { participant, calculatedAt, module1Report, module2Report, unifiedAnalysis } = report;

  const formattedDate = new Date(calculatedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const efficacy = module2Report.pcqReport.efficacy.meanScore;
  const hope = module2Report.pcqReport.hope.meanScore;
  const resilience = module2Report.pcqReport.resilience.meanScore;
  const optimism = module2Report.pcqReport.optimism.meanScore;

  const dims = [
    { title: 'Autoeficácia', score: efficacy },
    { title: 'Esperança', score: hope },
    { title: 'Resiliência', score: resilience },
    { title: 'Otimismo', score: optimism },
  ].sort((a, b) => b.score - a.score);

  const highestDim = dims[0];
  const lowestDim = dims[dims.length - 1];

  const sections: StandardReportSection[] = [
    {
      id: 'global',
      orderLabel: '01',
      label: 'Visão Integrada (8 Partes)',
      title: 'Relatório Mestre PEAP Integrado (8 Partes)',
      subtitle: 'Síntese multidimensional de P-Scale, ELOT, ASQ e PCQ-24 com plano executivo',
      icon: <Globe className="w-4 h-4" />,
      accentColor: '#F97316',
      render: () => (
        <div className="space-y-8">
          {/* PARTE 1 — VISÃO GERAL */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 1 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                VISÃO GERAL DO PERFIL DE REALIZAÇÃO
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
              {unifiedAnalysis.globalProfileSummary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/30 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Destaques &amp; Potencialidades
                </h4>
                <ul className="space-y-2 text-xs text-slate-800 dark:text-slate-200">
                  {unifiedAnalysis.unifiedDevelopmentPlan.coreStrengths.map((str, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/30 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Pontos de Atenção Prática
                </h4>
                <ul className="space-y-2 text-xs text-slate-800 dark:text-slate-200">
                  {unifiedAnalysis.unifiedDevelopmentPlan.keyVulnerabilities.map((vul, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{vul}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* PARTE 2 — POSITIVIDADE (P-SCALE) */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 2 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                POSITIVIDADE GERAL (P-SCALE)
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Questão Central: <em>Como o indivíduo tende a enxergar a realidade e a posicionar-se diante dela?</em>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                  Pontuação P-Scale
                </span>
                <div className="text-3xl font-black text-slate-900 dark:text-white font-mono">
                  {module1Report.positivity.meanScore.toFixed(2)} / 5.00
                </div>
                <span className="inline-block px-2.5 py-0.5 rounded text-xs font-bold bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300">
                  {module1Report.positivity.levelLabel}
                </span>
              </div>

              <div className="md:col-span-2 p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Interpretação da Percepção de Mundo
                </h4>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {module1Report.positivity.description}
                </p>
              </div>
            </div>
          </section>

          {/* PARTE 3 — EXPECTATIVAS (ELOT) */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 3 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                EXPECTATIVAS FUTURAS (ELOT)
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Questão Central: <em>O indivíduo tende a esperar resultados favoráveis ou desfavoráveis do futuro?</em>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/30 space-y-2">
                <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  Otimismo Disposicional
                </span>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {module1Report.optimism.meanScore.toFixed(2)} / 5.00
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {module1Report.optimism.description}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/30 space-y-2">
                <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                  Pessimismo Prudente
                </span>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {module1Report.pessimism.meanScore.toFixed(2)} / 5.00
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {module1Report.pessimism.description}
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Compass className="w-4 h-4 text-orange-500" />
                Análise Integrada: Positividade (P-Scale) × Expectativas (ELOT)
              </h4>
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {module1Report.cometAnalysis.summary}
              </p>
            </div>
          </section>

          {/* PARTE 4 — INTERPRETAÇÃO DOS ACONTECIMENTOS (ASQ) */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 4 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                INTERPRETAÇÃO DOS ACONTECIMENTOS (ASQ)
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Questão Central: <em>Como o indivíduo explica aquilo que acontece em sua vida?</em>
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/30 space-y-2">
                <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                  Atribuição em Sucessos (CoPos)
                </span>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {module2Report.asqReport.scores.compositePos.toFixed(2)} / 7.00
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {module2Report.asqReport.positiveProfile.description}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/30 space-y-2">
                <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400">
                  Atribuição em Adversidades (CoNeg)
                </span>
                <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                  {module2Report.asqReport.scores.compositeNeg.toFixed(2)} / 7.00
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {module2Report.asqReport.negativeProfile.description}
                </p>
              </div>
            </div>
          </section>

          {/* PARTE 5 — RECURSOS PSICOLÓGICOS (PCQ-24) + PAINEL VISUAL */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 5 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                RECURSOS PSICOLÓGICOS (PCQ-24) &amp; PAINEL VISUAL
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Questão Central: <em>Quais recursos psicológicos o indivíduo apresenta para enfrentar desafios e perseguir objetivos?</em>
              </p>
            </div>

            <div className="space-y-6 pt-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Painel Visual de Psicometria Aplicada
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
                <div className="lg:col-span-3 flex flex-col">
                  <GroupedBarChartSVG
                    intPos={module2Report.asqReport.scores.internalityPos}
                    intNeg={module2Report.asqReport.scores.internalityNeg}
                    staPos={module2Report.asqReport.scores.stabilityPos}
                    staNeg={module2Report.asqReport.scores.stabilityNeg}
                    gloPos={module2Report.asqReport.scores.globalityPos}
                    gloNeg={module2Report.asqReport.scores.globalityNeg}
                  />
                </div>

                <div className="lg:col-span-2 flex flex-col gap-4 justify-between">
                  <GaugeDialSVG
                    value={module2Report.asqReport.scores.compositeTotal}
                    min={-6}
                    max={6}
                    title="Índice de Otimismo Causal"
                    subtitle="Balanço entre como você interpreta seus sucessos e desafios"
                    type="balance"
                  />
                  <GaugeDialSVG
                    value={module2Report.asqReport.scores.hopelessnessIndex}
                    min={2}
                    max={14}
                    title="Índice de Vulnerabilidade Cognitiva"
                    subtitle="Grau de resguardo emocional e resiliência diante de erros"
                    type="hopelessness"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center shadow-xs">
                  <div className="w-full text-center mb-2">
                    <span className="text-xs font-bold uppercase text-orange-600 dark:text-orange-400 tracking-wider block">
                      Gráfico de Radar: PsyCap 4D
                    </span>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Equilíbrio entre as 4 forças psicológicas
                    </p>
                  </div>
                  <RadarChartSVG
                    efficacy={efficacy}
                    hope={hope}
                    resilience={resilience}
                    optimism={optimism}
                    size={270}
                  />
                </div>

                <div className="lg:col-span-3 p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-4 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                      <h4 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                        Entendendo o Resultado do Gráfico de Radar
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      O gráfico de radar acima mostra a sua <strong>base de recursos psicológicos</strong>. Quanto mais ampla e equilibrada for a área preenchida, mais preparados estão os seus recursos mentais para lidar com os desafios do trabalho.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs">
                      <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 space-y-1">
                        <span className="font-bold text-indigo-700 dark:text-indigo-300 block text-[11px]">
                          Autoeficácia ({efficacy.toFixed(2)}/6.0)
                        </span>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px]">
                          Sua segurança pessoal para assumir tarefas e tomar iniciativas.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 space-y-1">
                        <span className="font-bold text-emerald-700 dark:text-emerald-300 block text-[11px]">
                          Esperança ({hope.toFixed(2)}/6.0)
                        </span>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px]">
                          Sua perseverança para manter o foco em metas e criar caminhos alternativos.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/40 space-y-1">
                        <span className="font-bold text-amber-700 dark:text-amber-300 block text-[11px]">
                          Resiliência ({resilience.toFixed(2)}/6.0)
                        </span>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px]">
                          A velocidade com que você se recupera emocionalmente de crises.
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-violet-50/60 dark:bg-violet-950/30 border border-violet-100 dark:border-violet-900/40 space-y-1">
                        <span className="font-bold text-violet-700 dark:text-violet-300 block text-[11px]">
                          Otimismo ({optimism.toFixed(2)}/6.0)
                        </span>
                        <p className="text-slate-600 dark:text-slate-300 text-[11px]">
                          Sua expectativa de resultados positivos combinada com realismo.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      Diagnóstico do Seu Perfil:
                    </span>
                    <p className="text-slate-600 dark:text-slate-400">
                      Seu ponto mais forte no radar é <strong>{highestDim.title}</strong> ({highestDim.score.toFixed(2)}/6.0). O ponto com maior espaço para evoluir é <strong>{lowestDim.title}</strong> ({lowestDim.score.toFixed(2)}/6.0).
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* PARTE 6 — ANÁLISE INTEGRADA */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 6 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                ANÁLISE INTEGRADA DOS 4 INSTRUMENTOS
              </h2>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Interseção narrativa entre Positividade, Expectativas, Atribuições e Recursos Psicológicos
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-orange-600 dark:text-orange-400 block">
                  1. Como o indivíduo enxerga a realidade?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  Apresenta uma postura disposicional {module1Report.positivity.levelLabel.toLowerCase()} (P-Scale: {module1Report.positivity.meanScore.toFixed(2)}/5), mantendo uma lente predominantemente construtiva sobre o ambiente e as pessoas.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-orange-600 dark:text-orange-400 block">
                  2. Quais são suas expectativas diante do futuro?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  Otimismo de {module1Report.optimism.meanScore.toFixed(2)}/5 e Pessimismo de {module1Report.pessimism.meanScore.toFixed(2)}/5 no ELOT, configurando uma visão {module1Report.cometAnalysis.quadrantTitle.toLowerCase()}.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-orange-600 dark:text-orange-400 block">
                  3. Como interpreta os acontecimentos?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  Tendência de atribuir conquistas a causas internas/estáveis ({module2Report.asqReport.scores.compositePos.toFixed(2)}) e percalços a contingências pontuais ({module2Report.asqReport.scores.compositeNeg.toFixed(2)}).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-orange-600 dark:text-orange-400 block">
                  4. Quais recursos psicológicos mobiliza?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  Capital Psicológico PsyCap com média {module2Report.pcqReport.meanScoreTotal.toFixed(2)}/6, destacando {highestDim.title} como maior força prática.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-emerald-600 dark:text-emerald-400 block">
                  5. Onde existem convergências nos resultados?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {unifiedAnalysis.synergiesAndTensions.positivityXPsyCap}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-amber-600 dark:text-amber-400 block">
                  6. Onde existem divergências ou tensões?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {unifiedAnalysis.synergiesAndTensions.pessimismXResilience}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-indigo-600 dark:text-indigo-400 block">
                  7. Quais são suas principais potencialidades?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {unifiedAnalysis.unifiedDevelopmentPlan.coreStrengths[0]}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                <span className="font-bold text-violet-600 dark:text-violet-400 block">
                  8. Quais aspectos merecem desenvolvimento?
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {unifiedAnalysis.unifiedDevelopmentPlan.keyVulnerabilities[0]}
                </p>
              </div>
            </div>
          </section>

          {/* PARTE 7 — APLICAÇÃO PROFISSIONAL */}
          <section className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 7 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-orange-500" /> APLICAÇÃO NO CONTEXTO EMPRESARIAL
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <strong className="text-orange-600 dark:text-orange-400 block font-bold text-xs">
                  Liderança &amp; Inspiração
                </strong>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {module2Report.businessImpacts.leadership}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <strong className="text-orange-600 dark:text-orange-400 block font-bold text-xs">
                  Tomada de Decisão
                </strong>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {module2Report.businessImpacts.decisionMaking}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1">
                <strong className="text-orange-600 dark:text-orange-400 block font-bold text-xs">
                  Execução de Objetivos
                </strong>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {module2Report.businessImpacts.execution}
                </p>
              </div>
            </div>
          </section>

          {/* PARTE 8 — PLANO DE DESENVOLVIMENTO (PDI) */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl shadow-xs border border-slate-200/80 dark:border-slate-800 p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-[11px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-widest block">
                PARTE 8 DE 8
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" /> PLANO DE DESENVOLVIMENTO INDIVIDUAL (PDI)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              {unifiedAnalysis.unifiedDevelopmentPlan.executiveActions.map((act, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5"
                >
                  <div className="w-6 h-6 rounded bg-orange-600 text-white font-bold text-xs flex items-center justify-center">
                    0{i + 1}
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Ação Recomendada {i + 1}
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{act}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ),
    },
    {
      id: 'module1',
      orderLabel: '02',
      label: 'P-Scale + ELOT',
      title: 'Etapas 1 & 2 · P-Scale e ELOT',
      subtitle: 'Positividade geral disposicional, otimismo e pessimismo defensivo',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#4F46E5',
      render: (ctx) => (
        <ReportView
          report={module1Report}
          onNewAssessment={onNewAssessment}
          onOpenAudit={onOpenAudit}
          embedded
          forceComplete={ctx.isCompleteMode}
        />
      ),
    },
    {
      id: 'module2',
      orderLabel: '03',
      label: 'ASQ + PCQ-24',
      title: 'Etapas 3 & 4 · ASQ e Capital Psicológico (PCQ-24)',
      subtitle: 'Estilo de atribuição explicativa, PsyCap 4D e cruzamentos executivos',
      icon: <ShieldCheck className="w-4 h-4" />,
      accentColor: '#10B981',
      render: (ctx) => (
        <ReportPCQASQIntegratedView
          report={module2Report}
          onNewAssessment={onNewAssessment}
          onOpenAudit={onOpenAudit}
          embedded
          forceComplete={ctx.isCompleteMode}
        />
      ),
    },
  ];

  return (
    <StandardReportShell
      testId="peap"
      testName="PEAP — Mentalidade de Realização Pessoal"
      instrumentLabel="PEAP — Mentalidade de Realização Pessoal"
      reportSubtitle="Relatório Psicométrico Integrado · 4 Etapas (P-Scale, ELOT, ASQ & PCQ-24)"
      participantName={participant.name || 'Participante'}
      generationDate={formattedDate}
      accentHex="#F97316"
      completeSubtitle="Relatório Completo · PEAP — Mentalidade de Realização Pessoal"
      onRetake={onNewAssessment}
      onClose={onClose}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#F97316"
          participantName={participant.name || 'Participante'}
          badgeText="PEAP · Positividade, Expectativa, Atribuições e Psicológico"
          profileCode={`Escore Global: ${unifiedAnalysis.globalMindsetIndex}`}
          profileTitle={unifiedAnalysis.globalMindsetLabel}
          scoreBadges={[
            { label: 'P-Scale', value: `${module1Report.positivity.meanScore.toFixed(2)}/5`, colorHex: '#EA580C' },
            { label: 'Autoeficácia', value: `${efficacy.toFixed(2)}/6`, colorHex: '#4F46E5' },
            { label: 'Esperança', value: `${hope.toFixed(2)}/6`, colorHex: '#059669' },
            { label: 'Resiliência', value: `${resilience.toFixed(2)}/6`, colorHex: '#D97706' },
            { label: 'Otimismo', value: `${optimism.toFixed(2)}/6`, colorHex: '#7C3AED' },
          ]}
          leftExtra={
            !ctx.isCompleteMode && (
              <div className="pt-1 print:hidden">
                <button
                  type="button"
                  onClick={onOpenAudit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 dark:hover:bg-orange-900/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/50 text-[11px] font-bold cursor-pointer transition-colors"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>Auditoria Científica dos Instrumentos</span>
                </button>
              </div>
            )
          }
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Índice Global &amp; Alavancas
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black font-mono text-orange-600 dark:text-orange-400">
                  {unifiedAnalysis.globalMindsetIndex}
                </span>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  pts · Índice COMET
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-white/10 space-y-1 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Maior Alavanca:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400">{highestDim.title}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">Foco de Evolução:</span>
                  <strong className="text-amber-700 dark:text-amber-400">{lowestDim.title}</strong>
                </div>
              </div>
            </div>
          }
          summarySubtitle="SÍNTESE EXECUTIVA · VISÃO INTEGRADA PEAP"
          summaryQuote={[participant.role, participant.organization, formattedDate].filter(Boolean).join(' · ')}
          summaryText={(() => {
            const psycapMap: Record<string, string> = {
              Autoeficácia: 'confiança firme para assumir tarefas desafiadoras e sustentar a execução',
              Esperança: 'capacidade de traçar metas claras e achar rotas alternativas quando surge um bloqueio',
              Resiliência: 'rapidez para se recompor emocionalmente após falhas, críticas ou imprevistos',
              Otimismo: 'leitura construtiva dos fatos atribuindo sucessos a esforço real e enxergando futuro viável',
            };
            const highDesc = psycapMap[highestDim.title] || 'firmeza prática diante de metas';
            const lowDesc = psycapMap[lowestDim.title] || 'fôlego diante de obstáculos';
            return `Seu Índice Global PEAP ficou em ${unifiedAnalysis.globalMindsetIndex}/100 (${unifiedAnalysis.globalMindsetLabel}), com Positividade ${module1Report.positivity.levelLabel.toLowerCase()}. Na prática, seu maior recurso é ${highestDim.title} (${highestDim.score.toFixed(1)}/6) — dando ${highDesc} —, enquanto fortalecer ${lowestDim.title} (${lowestDim.score.toFixed(1)}/6) amplia sua ${lowDesc}.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
