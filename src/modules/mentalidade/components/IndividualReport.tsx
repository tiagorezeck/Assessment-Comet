import React, { useState } from 'react';
import { AssessmentRecord, MentalSeiData } from '../types/perfilMental';
import { MentalProfileChart } from './MentalProfileChart';
import {
  DIMENSIONS_METADATA,
  COMBINATIONS_METADATA,
  FORCES_CHALLENGES_MATRIX,
  PROFESSIONAL_APPLICATIONS,
  PROFILE_SYNERGIES,
} from '../data/perfilMentalInterpretations';
import {
  Sparkles,
  Award,
  Layers,
  Compass,
  Briefcase,
  Target,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Brain,
  ShieldCheck,
  Eye,
  Link2,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardReportSection,
  StandardPrecisionRuler,
} from '../../../components/report-standard';
import { LocaleProvider } from '../../sei/context/LocaleContext';
import ComparisonView from '../../sei/components/ComparisonView';
import VarkResultView from '../../sei/components/VarkResultView';
import KolbResultView from '../../sei/components/KolbResultView';
import GardnerResultView from '../../sei/components/GardnerResultView';
import { resolveEffectiveKolbKey } from '../../sei/lib/scoring';
import type { GardnerIntelligence } from '../../sei/data/quizData';
import { SeiBrainIntegrationSection } from './SeiBrainIntegrationSection';

interface IndividualReportProps {
  record: AssessmentRecord;
  seiResultOverride?: MentalSeiData;
  onResetTest: () => void;
  onClose?: () => void;
  theme?: 'light' | 'dark';
  canViewAudit?: boolean;
  onOpenValidationModal?: () => void;
}

export const IndividualReport: React.FC<IndividualReportProps> = ({
  record,
  seiResultOverride,
  onResetTest,
  onClose,
  canViewAudit = false,
  onOpenValidationModal,
}) => {
  const { participant, results, completedAt } = record;
  const seiResult = record.seiResult || seiResultOverride;
  const { ranking, percentages, combinations, predominant, secondary, isTiedPredominance } = results;
  const [activeTabId, setActiveTabId] = useState<string>('visao');

  const formattedDate = new Date(completedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const renderOverviewText = () => {
    if (isTiedPredominance) {
      const names = predominant.map((d) => DIMENSIONS_METADATA[d].name).join(' e ');
      return `Seu resultado mostra uma força parecida entre as dimensões ${names}, ambas com ${percentages[predominant[0]].toFixed(1)}% das suas escolhas. Isso indica facilidade para alternar estilos e responder de formas diferentes conforme o que cada situação pede.`;
    }

    const primaryKey = predominant[0];
    const primaryMeta = DIMENSIONS_METADATA[primaryKey];
    const secKey = secondary[0];
    const secMeta = secKey ? DIMENSIONS_METADATA[secKey] : null;

    return `Seu perfil mostra predominância em ${primaryMeta.name} (${percentages[primaryKey].toFixed(1)}%), com um jeito mais ${primaryMeta.keywords.slice(0, 3).join(', ').toLowerCase()} de pensar e agir. ${
      secMeta
        ? `Essa base ganha apoio da dimensão ${secMeta.name} (${percentages[secKey].toFixed(1)}%), o que traz mais equilíbrio e jogo de cintura para o dia a dia.`
        : ''
    }`;
  };

  const primaryKey = predominant[0];
  const primaryMeta = DIMENSIONS_METADATA[primaryKey];
  const secKey = secondary[0];
  const secMeta = secKey ? DIMENSIONS_METADATA[secKey] : null;

  const sections: StandardReportSection[] = [
    {
      id: 'visao',
      orderLabel: '1',
      label: 'Visão Geral & Gráfico',
      title: 'Gráfico Oficial & Visão Geral do Perfil Mental',
      subtitle: 'Modelo de Dominância Cerebral (Ned Herrmann adaptado · 4 quadrantes e 4 combinações)',
      icon: <Brain className="w-4 h-4" />,
      accentColor: '#06B6D4',
      render: (ctx) => (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs">
            <div className="text-center max-w-2xl mx-auto mb-6">
              <div className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider mb-1">
                Representação Visual Oficial
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Gráfico do Perfil Mental & Combinações
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Distribuição dos 4 estilos principais nos cantos e das 4 combinações intermediárias entre eles (escala de 0 a 100%).
              </p>
            </div>
            <MentalProfileChart results={results} theme={ctx.isDark ? 'dark' : 'light'} />
          </div>

          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Síntese Quantitativa por Quadrante
              </h2>
            </div>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
              {renderOverviewText()}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {ranking.map((item) => {
                const meta = DIMENSIONS_METADATA[item.dimension];
                return (
                  <div
                    key={item.dimension}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {meta.name}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: meta.color }}
                      />
                    </div>
                    <div className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {item.percentage.toFixed(1)}%
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center justify-between">
                      <span>{item.count} pts</span>
                      <span className="font-semibold">{item.rank}º lugar</span>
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
      id: 'dimensoes',
      orderLabel: '2',
      label: '4 Dimensões',
      title: 'Resultado Detalhado das Quatro Dimensões',
      subtitle: 'Preferência cognitiva, análise de problemas e tomada de decisões em cada quadrante',
      icon: <Layers className="w-4 h-4" />,
      accentColor: '#3B82F6',
      render: (ctx) => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ranking.map((item) => {
            const meta = DIMENSIONS_METADATA[item.dimension];
            return (
              <div
                key={item.dimension}
                className="rounded-2xl border p-5 sm:p-6 bg-white dark:bg-slate-900/90 flex flex-col justify-between shadow-xs"
                style={{ borderColor: `${meta.color}60` }}
              >
                <div>
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center font-extrabold text-sm text-white shadow-xs"
                        style={{ backgroundColor: meta.color }}
                      >
                        {meta.key}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-base">
                            {meta.name}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {meta.discTag}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {meta.position}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                        {item.percentage.toFixed(1)}%
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.count} respostas ({item.rank}º)
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
                    {meta.description}
                  </p>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-600 dark:text-slate-400 font-semibold">
                        Características:
                      </span>{' '}
                      <span className="text-slate-800 dark:text-slate-200">
                        {meta.keywords.join(', ')}.
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400 font-semibold">
                        Preferência Cognitiva:
                      </span>{' '}
                      <span className="text-slate-800 dark:text-slate-200">{meta.cognitiveStyle}</span>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400 font-semibold">
                        Análise de Problemas:
                      </span>{' '}
                      <span className="text-slate-800 dark:text-slate-200">{meta.problemSolving}</span>
                    </div>
                    <div>
                      <span className="text-slate-600 dark:text-slate-400 font-semibold">
                        Tomada de Decisões:
                      </span>{' '}
                      <span className="text-slate-800 dark:text-slate-200">{meta.decisionMaking}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      id: 'dominancia',
      orderLabel: '3',
      label: 'Predominância',
      title: 'Dimensão Principal, Secundária e Estilos Menos Usados',
      subtitle: 'Como você organiza ideias, equilibra seu jeito de agir e gerencia sua energia mental',
      icon: <Award className="w-4 h-4" />,
      accentColor: '#F97316',
      render: (ctx) => (
        <div className="space-y-6">
          {/* Predominante */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-500">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Análise da Dimensão Predominante
                </h2>
                <div className="text-xs text-orange-600 dark:text-orange-400 font-semibold">
                  {isTiedPredominance
                    ? 'Predominância Compartilhada'
                    : `${primaryMeta.name} (${percentages[primaryKey].toFixed(1)}%)`}
                </div>
              </div>
            </div>

            {predominant.map((dimKey) => {
              const meta = DIMENSIONS_METADATA[dimKey];
              const app = PROFESSIONAL_APPLICATIONS[dimKey];

              return (
                <div key={dimKey} className="space-y-4 mb-6 last:mb-0">
                  {isTiedPredominance && (
                    <div className="text-sm font-bold text-slate-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
                      Dimensão {meta.name} ({percentages[dimKey].toFixed(1)}%)
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <div className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                        <Brain className="w-4 h-4 text-orange-500" />
                        <span>Como Tende a Pensar e Organizar Ideias</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">
                        {meta.cognitiveStyle} {meta.problemSolving}
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <div className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                        <Compass className="w-4 h-4 text-orange-500" />
                        <span>Percepção Ambiental e Tomada de Decisões</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{meta.decisionMaking}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <div className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                        <Target className="w-4 h-4 text-orange-500" />
                        <span>O Que Valoriza e Tende a Priorizar</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">{meta.workStyle}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <div className="font-bold text-slate-900 dark:text-white text-sm mb-1.5 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-orange-500" />
                        <span>Contribuição Profissional e Reação a Mudanças</span>
                      </div>
                      <p className="text-slate-700 dark:text-slate-300">
                        {app.changeManagement} {app.projectParticipation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Secundária */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Análise da Dimensão Secundária
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                  {secondary.length > 0 && secMeta
                    ? `${secMeta.name} (${percentages[secondary[0]].toFixed(1)}%)`
                    : 'Ausente (Distribuição concentrada em predominância compartilhada)'}
                </div>
              </div>
            </div>

            {secondary.length > 0 ? (
              secondary.map((sKey) => {
                const meta = DIMENSIONS_METADATA[sKey];
                const pairKey = `${primaryKey}-${sKey}`;
                const synergy = PROFILE_SYNERGIES[pairKey];

                return (
                  <div key={sKey} className="space-y-4">
                    {synergy && (
                      <div className="p-4 rounded-xl bg-orange-50/70 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800/50">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                            Combinação Principal
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            {primaryKey} + {sKey}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1">
                          {synergy.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium mb-2">
                          {synergy.combinationConcept}
                        </p>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-3">
                          {synergy.synergyDescription}
                        </p>
                        <div className="text-xs text-slate-800 dark:text-slate-200 bg-white/80 dark:bg-slate-900/60 p-3 rounded-lg border border-orange-100 dark:border-orange-900/40">
                          <strong className="text-orange-600 dark:text-orange-400">
                            Onde isso ajuda no trabalho:
                          </strong>{' '}
                          {synergy.workplaceAdvantage}
                        </div>
                      </div>
                    )}

                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed space-y-2">
                      <p>
                        A dimensão <strong className="text-slate-900 dark:text-white">{meta.name}</strong> funciona como um apoio importante para{' '}
                        <strong className="text-slate-900 dark:text-white">{primaryMeta.name}</strong>, ajudando você a equilibrar suas reações em situações mais complexas.
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Como duas dimensões empataram na liderança, ambas têm o mesmo peso e influência no seu perfil.
              </p>
            )}
          </div>

          {/* Menos expressivas */}
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Dimensões Menos Expressivas (3ª e 4ª posições)
                </h2>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 text-xs text-amber-900 dark:text-amber-200 leading-relaxed mb-5">
              <strong>Importante saber:</strong> Pontuações mais baixas não indicam defeito nem falta de capacidade. Elas mostram apenas estilos que não são sua primeira escolha natural e que costumam pedir um pouco mais de esforço quando você precisa usá-los.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ranking.slice(2).map((item) => {
                const meta = DIMENSIONS_METADATA[item.dimension];
                return (
                  <div
                    key={item.dimension}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                      <span className="font-bold text-slate-900 dark:text-white text-sm">
                        {meta.name}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-semibold">
                        {item.percentage.toFixed(1)}% ({item.rank}º)
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      <strong className="text-slate-900 dark:text-slate-200">
                        Como aparece na prática:
                      </strong>{' '}
                      Tarefas que exigem um perfil mais {meta.keywords.slice(0, 3).join(', ').toLowerCase()} tendem a sair de forma menos automática e pedir mais atenção consciente.
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'combinacoes',
      orderLabel: '4',
      label: 'Combinações',
      title: 'Análise das Quatro Combinações Intermediárias',
      subtitle: 'Eixos Anterior (T+L), Direito (L+R), Posterior (E+R) e Esquerdo (T+E)',
      icon: <Compass className="w-4 h-4" />,
      accentColor: '#8B5CF6',
      render: () => (
        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(['anterior', 'direito', 'posterior', 'esquerdo'] as const).map((combKey) => {
              const meta = COMBINATIONS_METADATA[combKey];
              const value = combinations[combKey];

              return (
                <div
                  key={combKey}
                  className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full inline-block"
                          style={{ backgroundColor: meta.color }}
                        />
                        <div className="font-bold text-slate-900 dark:text-white text-sm">
                          {meta.positionLabel}
                        </div>
                      </div>
                      <span
                        className="text-base font-extrabold tabular-nums"
                        style={{ color: meta.color }}
                      >
                        {value.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                      Posição no gráfico: {meta.graphPosition} · Média ({meta.components.join(' + ')})
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-2">
                      {meta.description}
                    </p>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 italic pt-2 border-t border-slate-200 dark:border-slate-800">
                    {meta.characteristics}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'forcas',
      orderLabel: '5',
      label: 'Forças & Aplicação',
      title: 'Forças, Pontos de Atenção e Aplicação no Trabalho',
      subtitle: 'Como aproveitar melhor seus pontos fortes no dia a dia e trabalhar bem em equipe',
      icon: <Briefcase className="w-4 h-4" />,
      accentColor: '#10B981',
      render: (ctx) => (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-500">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Pontos Fortes e Cuidados no Dia a Dia
                </h2>
              </div>
            </div>

            {predominant.map((dimKey) => {
              const matrix = FORCES_CHALLENGES_MATRIX[dimKey];
              const meta = DIMENSIONS_METADATA[dimKey];

              return (
                <div key={dimKey} className="space-y-3">
                  <div className="text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                    Eixo {meta.name} (Predominante)
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {matrix.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Força Principal</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">{item.force}</p>
                        </div>

                        <div>
                          <div className="font-bold text-amber-700 dark:text-amber-400 mb-1 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>Ponto de Atenção</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">{item.counterpoint}</p>
                        </div>

                        <div>
                          <div className="font-bold text-sky-700 dark:text-sky-400 mb-1 flex items-center gap-1.5">
                            <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                            <span>Oportunidade</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">{item.developmentTip}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-500" />
              <span>Aplicação Profissional em Equipes</span>
            </h2>

            {predominant.map((dimKey) => {
              const app = PROFESSIONAL_APPLICATIONS[dimKey];
              return (
                <div key={dimKey} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white mb-1.5">
                      Execução de Atividades
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{app.activityExecution}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white mb-1.5">
                      Estilo de Organização
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{app.organizationPreference}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white mb-1.5">
                      Comunicação e Expressão
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{app.communicationStyle}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white mb-1.5">
                      Participação em Projetos
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{app.projectParticipation}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white mb-1.5">
                      Relacionamento com Colegas
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{app.peerRelationships}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white mb-1.5">
                      Gestão de Mudanças
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{app.changeManagement}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    {
      id: 'pdi',
      orderLabel: '6',
      label: 'Plano PDI',
      title: 'Plano de Desenvolvimento Individual & Flexibilidade Cognitiva',
      subtitle: 'Diretrizes práticas para fortalecer talentos naturais e expandir outros quadrantes',
      icon: <Target className="w-4 h-4" />,
      accentColor: '#06B6D4',
      render: (ctx) => (
        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-8 shadow-xs space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-orange-600 dark:text-orange-400 text-sm mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>O Que Fortalecer</span>
              </div>
              <ul className="space-y-2 text-slate-700 dark:text-slate-300 list-disc list-inside">
                <li>
                  Usar com mais consciência sua facilidade natural em {primaryMeta.name}, reconhecendo onde ela faz diferença nas decisões.
                </li>
                <li>
                  Colocar seus pontos fortes a serviço da equipe em momentos de maior pressão ou decisão.
                </li>
                <li>Manter atenção ao seu próprio estilo nas conversas e entregas do dia a dia.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-orange-600 dark:text-orange-400 text-sm mb-2 flex items-center gap-2">
                <Compass className="w-4 h-4" />
                <span>O Que Equilibrar</span>
              </div>
              <ul className="space-y-2 text-slate-700 dark:text-slate-300 list-disc list-inside">
                <li>
                  Evitar exagerar no seu estilo principal para não gerar atritos desnecessários com colegas de perfis diferentes.
                </li>
                <li>
                  Ouvir outros pontos de vista com calma antes de fechar uma decisão importante.
                </li>
                <li>Fazer pequenas pausas para avaliar como suas escolhas impactam o todo.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-orange-600 dark:text-orange-400 text-sm mb-2 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                <span>Quais Comportamentos Observar</span>
              </div>
              <ul className="space-y-2 text-slate-700 dark:text-slate-300 list-disc list-inside">
                <li>Observar suas reações automáticas em reuniões difíceis ou sob prazos curtos.</li>
                <li>Perceber quando surge resistência ao precisar trabalhar fora do seu estilo mais confortável.</li>
                <li>Avaliar se a forma como você se comunica está clara e adequada para quem está ouvindo.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div className="font-bold text-orange-600 dark:text-orange-400 text-sm mb-2 flex items-center gap-2">
                <Brain className="w-4 h-4" />
                <span>Como Exercitar a Flexibilidade Mental</span>
              </div>
              <ul className="space-y-2 text-slate-700 dark:text-slate-300 list-disc list-inside">
                <li>
                  Praticar aos poucos tarefas ligadas às dimensões menos usadas no seu perfil ({DIMENSIONS_METADATA[ranking[2].dimension].name} e{' '}
                  {DIMENSIONS_METADATA[ranking[3].dimension].name}).
                </li>
                <li>Alternar de forma consciente entre foco nos processos, nas metas, na criatividade e nas pessoas.</li>
                <li>Valorizar colegas com perfis diferentes como uma complementaridade que fortalece todo o time.</li>
              </ul>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              <strong>Nota metodológica:</strong> Instrumento Perfil Mental (25 questões obrigatórias). Não deve ser usado sozinho para definir cargos ou limitar capacidades, mas como um mapa de preferências mentais para apoiar o desenvolvimento contínuo.
            </span>
            {canViewAudit && onOpenValidationModal && !ctx.isCompleteMode && (
              <button
                type="button"
                onClick={onOpenValidationModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-semibold text-xs hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors shrink-0 cursor-pointer print:hidden"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Auditar Cenários A–F</span>
              </button>
            )}
          </div>
        </div>
      ),
    },
  ];

  if (seiResult) {
    const effectiveKolbKey = resolveEffectiveKolbKey(seiResult.kolbKey, seiResult.kolbScores);
    const gardnerKeys = (
      Array.isArray(seiResult.gardnerKeys) && seiResult.gardnerKeys.length > 0
        ? seiResult.gardnerKeys
        : ['LOG', 'SPA']
    ) as GardnerIntelligence[];

    sections.push(
      {
        id: 'sei_matriz',
        orderLabel: '7',
        label: 'Matriz SEI 360°',
        title: 'Matriz Neuro-Pedagógica SEI 360° (Bloco Separado)',
        subtitle:
          'Confluência dos pilares Sensorial (VARK), Experiencial (Kolb) e Inteligências Múltiplas (Gardner)',
        icon: <Layers className="w-4 h-4" />,
        accentColor: '#EC4899',
        render: () => (
          <ComparisonView
            embeddedStandard
            initialResult={seiResult}
            timings={seiResult.timings}
            onSelectModel={(model) => {
              if (model === 'vark') setActiveTabId('sei_vark');
              else if (model === 'kolb') setActiveTabId('sei_kolb');
              else if (model === 'gardner') setActiveTabId('sei_gardner');
              else setActiveTabId('sei_matriz');
            }}
          />
        ),
      },
      {
        id: 'sei_vark',
        orderLabel: '8',
        label: 'VARK · Sensorial',
        title: 'Pilar Sensorial — Modelo VARK (20 Questões)',
        subtitle: 'Mapeamento dos 4 canais sensoriais: Visual, Auditivo, Leitura/Escrita e Cinestésico',
        icon: <Eye className="w-4 h-4" />,
        accentColor: '#3B82F6',
        render: () => (
          <VarkResultView
            embeddedStandard
            resultKey={seiResult.varkKey}
            scores={seiResult.varkScores}
            onRetake={onResetTest}
            onSelectOtherModel={(m) =>
              setActiveTabId(m === 'kolb' ? 'sei_kolb' : m === 'gardner' ? 'sei_gardner' : 'sei_vark')
            }
            onCompare={() => setActiveTabId('sei_matriz')}
          />
        ),
      },
      {
        id: 'sei_kolb',
        orderLabel: '9',
        label: 'Kolb · Experiencial',
        title: 'Pilar Experiencial — Ciclo de Kolb (20 Questões)',
        subtitle: 'Quadrante dominante de aprendizagem e processamento de experiências',
        icon: <Compass className="w-4 h-4" />,
        accentColor: '#10B981',
        render: () => (
          <KolbResultView
            embeddedStandard
            resultKey={effectiveKolbKey}
            scores={seiResult.kolbScores}
            onRetake={onResetTest}
            onSelectOtherModel={(m) =>
              setActiveTabId(m === 'vark' ? 'sei_vark' : m === 'gardner' ? 'sei_gardner' : 'sei_kolb')
            }
            onCompare={() => setActiveTabId('sei_matriz')}
          />
        ),
      },
      {
        id: 'sei_gardner',
        orderLabel: '10',
        label: 'Gardner · Inteligências',
        title: 'Pilar das Inteligências Múltiplas — Gardner (35 Questões)',
        subtitle: 'Mapeamento das 7 inteligências e inter-relações de alta sinergia',
        icon: <Sparkles className="w-4 h-4" />,
        accentColor: '#8B5CF6',
        render: () => (
          <GardnerResultView
            embeddedStandard
            resultTypes={gardnerKeys}
            scores={seiResult.gardnerScores as any}
            onRetake={onResetTest}
            onSelectOtherModel={(m) =>
              setActiveTabId(m === 'vark' ? 'sei_vark' : m === 'kolb' ? 'sei_kolb' : 'sei_gardner')
            }
            onCompare={() => setActiveTabId('sei_matriz')}
          />
        ),
      },
      {
        id: 'integracao_cerebro_sei',
        orderLabel: '11',
        label: 'Cérebro × SEI',
        title: 'Integração Neuro-Cognitiva: Dominância Cerebral × SEI 360°',
        subtitle:
          'Conexão entre seus quadrantes cerebrais, canal sensorial dominante (VARK), ciclo de Kolb e inteligências de Gardner',
        icon: <Link2 className="w-4 h-4" />,
        accentColor: '#06B6D4',
        render: () => (
          <SeiBrainIntegrationSection
            results={results}
            seiResult={seiResult}
            participantName={participant.name}
          />
        ),
      }
    );
  }

  return (
    <LocaleProvider>
      <StandardReportShell
        testId="mapamental"
        testName={
          seiResult
            ? 'Mapa do Perfil Mental, Dominância Cerebral & SEI 360°'
            : 'Mapa do Perfil Mental'
        }
        instrumentLabel={
          seiResult
            ? 'Mapa do Perfil Mental & Dominância Cerebral + SEI 360°'
            : 'Mapa do Perfil Mental & Dominância Cerebral'
        }
        reportSubtitle={
          seiResult
            ? 'Relatório Psicométrico Integrado (Ned Herrmann + VARK, Kolb & Gardner)'
            : 'Relatório Psicométrico Individual'
        }
        participantName={participant.name || 'Participante'}
        generationDate={formattedDate}
        accentHex="#06B6D4"
        activeTabId={activeTabId}
        onTabChange={setActiveTabId}
        onRetake={onResetTest}
        onClose={onClose}
        sections={sections}
        renderExecutiveSummary={(ctx) => (
          <StandardReportExecutiveHero
            accentHex="#06B6D4"
            participantName={participant.name || 'Participante'}
            badgeText={
              seiResult
                ? 'Dominância Cerebral · Ned Herrmann + SEI 360°'
                : 'Dominância Cerebral · Modelo Ned Herrmann'
            }
            profileCode={isTiedPredominance ? predominant.join('+') : predominant[0]}
            profileTitle={isTiedPredominance ? 'Predominância Compartilhada' : primaryMeta.name}
            profileLetters={ranking.slice(0, 2).map((item) => ({
              letter: item.dimension,
              colorHex: DIMENSIONS_METADATA[item.dimension].color,
            }))}
            scoreBadges={ranking.map((item) => ({
              label: DIMENSIONS_METADATA[item.dimension].name,
              value: `${item.percentage.toFixed(1)}%`,
              colorHex: DIMENSIONS_METADATA[item.dimension].color,
            }))}
            rightVisual={
              <div className="w-full p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/70 space-y-2.5">
                <div className="text-[11px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Combinações Derivadas
                </div>
                {(['anterior', 'direito', 'posterior', 'esquerdo'] as const).map((combKey) => {
                  const meta = COMBINATIONS_METADATA[combKey];
                  const val = combinations[combKey];
                  return (
                    <div key={combKey} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {meta.positionLabel}
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {val.toFixed(1)}%
                        </span>
                      </div>
                      <StandardPrecisionRuler
                        value={val}
                        accentColor={meta.color}
                        ticks={[25, 50, 75]}
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            }
            summarySubtitle={`Visão Executiva • ${formattedDate}`}
            summaryText={(() => {
              const lowRank = ranking[ranking.length - 1];
              const lowMeta = DIMENSIONS_METADATA[lowRank.dimension];
              const primaryStyle =
                primaryMeta.cognitiveStyle.charAt(0).toLowerCase() +
                primaryMeta.cognitiveStyle.slice(1).replace(/\.$/, '');
              const baseText = isTiedPredominance
                ? (() => {
                    const firstD = DIMENSIONS_METADATA[predominant[0]];
                    const secondD = DIMENSIONS_METADATA[predominant[1] || predominant[0]];
                    return `Seu Perfil Mental destaca preferência dupla equilibrada entre ${firstD.name} (${percentages[predominant[0]].toFixed(1)}%) e ${secondD.name} (${percentages[predominant[1] || predominant[0]].toFixed(1)}%), com menor peso em ${lowMeta.name} (${lowRank.percentage.toFixed(1)}%). Na prática, você combina ${firstD.description.charAt(0).toLowerCase() + firstD.description.slice(1).replace(/\.$/, '')} com ${secondD.description.charAt(0).toLowerCase() + secondD.description.slice(1).replace(/\.$/, '')}.`;
                  })()
                : `Seu Perfil Mental é predominante em ${primaryMeta.name} (${percentages[primaryKey].toFixed(1)}%), apoiado por ${secMeta ? `${secMeta.name} (${percentages[secKey].toFixed(1)}%)` : 'equilíbrio secundário'}, enquanto ${lowMeta.name} aparece em menor nível (${lowRank.percentage.toFixed(1)}%). Na prática, você opera com ${primaryStyle}, valendo exercitar também ${lowMeta.name} para ampliar sua versatilidade.`;
              if (!seiResult) return baseText;
              const effectiveKolb = resolveEffectiveKolbKey(seiResult.kolbKey, seiResult.kolbScores);
              return `${baseText} No bloco SEI 360°, seu canal sensorial é ${seiResult.varkKey}, ciclo experiencial ${effectiveKolb} e inteligências de topo ${seiResult.gardnerKeys.slice(0, 2).join(' + ')}.`;
            })()}
            isCompleteMode={ctx.isCompleteMode}
          />
        )}
      />
    </LocaleProvider>
  );
};
