import React, { useState } from 'react';
import { DERSResults } from '../types/ders';
import {
  getNormativeBand36,
  buildStructuredPsychoeducationalReflection,
} from '../utils/scoring';
import { RadarChart } from './RadarChart';
import { SelfRegulationGuide } from './SelfRegulationGuide';
import { ScientificDoc } from './ScientificDoc';
import { HiringCompliance } from './HiringCompliance';
import {
  Sparkles,
  Download,
  Save,
  Info,
  ArrowRight,
  Target,
  Brain,
  BookOpen,
  ShieldAlert,
  BarChart3,
  Activity,
} from 'lucide-react';
import {
  StandardReportShell,
  StandardReportExecutiveHero,
  StandardPrecisionRuler,
  StandardReportSection,
} from '../../../components/report-standard';
import { AutorregulacaoDersSection } from '../../maas_autorregulacao';

interface ResultsReportProps {
  results: DERSResults;
  onSaveNotes?: (updated: DERSResults) => void;
  onNewTest: () => void;
  onClose?: () => void;
  initialSection?: 'overview' | 'focus' | 'guide' | 'science' | 'compliance' | 'autorregulacao';
}

export const ResultsReport: React.FC<ResultsReportProps> = ({
  results,
  onSaveNotes,
  onNewTest,
  onClose,
  initialSection = 'overview',
}) => {
  const [userNotes, setUserNotes] = useState<string>(results.notes || '');
  const [reflectionText, setReflectionText] = useState<string>(
    results.aiReflection || buildStructuredPsychoeducationalReflection(results, results.notes)
  );
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const normativeInfo = getNormativeBand36(results.totalScore36);
  const formattedDate = new Date(results.completedAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const handleGenerateReflection = () => {
    const generated = buildStructuredPsychoeducationalReflection(results, userNotes);
    setReflectionText(generated);
    if (onSaveNotes) {
      onSaveNotes({
        ...results,
        notes: userNotes,
        aiReflection: generated,
      });
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleSaveNotes = () => {
    const updated: DERSResults = {
      ...results,
      notes: userNotes,
      aiReflection: reflectionText,
    };
    if (onSaveNotes) {
      onSaveNotes(updated);
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDownloadJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute(
      'download',
      `ders36_completo_${new Date().toISOString().slice(0, 10)}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const subscaleList = Object.values(results.subscales);

  const sections: StandardReportSection[] = [
    {
      id: 'overview',
      orderLabel: '01',
      label: 'Visão Geral & Radar',
      title: 'Mapa Psicométrico & Diagnóstico das 6 Dimensões',
      subtitle: 'Escore global DERS-36, leitura normativa e detalhamento das 6 subescalas',
      icon: <BarChart3 className="w-4 h-4" />,
      accentColor: '#14B8A6',
      render: () => (
        <div className="space-y-6">
          {/* Dominant Pattern & Total Score Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-950/60 text-slate-900 dark:text-white rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
              <span className="text-xs uppercase font-mono tracking-wider text-teal-600 dark:text-teal-400 font-bold flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-teal-500" />
                <span>Padrão Emocional Dominante (Versão 36 Itens)</span>
              </span>

              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {results.dominantPattern.title}
              </h3>
              <p className="text-xs text-teal-700 dark:text-teal-300 font-semibold">
                {results.dominantPattern.subtitle}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                {results.dominantPattern.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 bg-rose-50/80 dark:bg-rose-950/30 rounded-xl border border-rose-200 dark:border-rose-900/50">
                  <span className="font-bold text-rose-700 dark:text-rose-400 block mb-0.5">
                    Risco de Ponto Cego:
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">{results.dominantPattern.keyRisk}</span>
                </div>
                <div className="p-3 bg-teal-50/80 dark:bg-teal-950/30 rounded-xl border border-teal-200 dark:border-teal-900/50">
                  <span className="font-bold text-teal-700 dark:text-teal-400 block mb-0.5">
                    Recurso / Ponto Forte:
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">{results.dominantPattern.strength}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white rounded-2xl p-6 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center space-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
                <span className="text-xs uppercase font-mono tracking-wider text-slate-600 dark:text-slate-400 font-semibold">
                  Pontuação Total DERS-36 (36 a 180)
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl sm:text-6xl font-extrabold font-mono text-teal-600 dark:text-teal-400 tracking-tight tabular-nums">
                    {results.totalScore36}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-lg font-bold">/ 180</span>
                </div>

                <StandardPrecisionRuler
                  value={results.normalizedPercentage36}
                  accentColor="#14B8A6"
                  ticks={[25, 50, 75]}
                  scaleLabels={[
                    { label: 'Mínimo: 36', align: 'left' },
                    { label: `Posição: ${results.normalizedPercentage36}%`, align: 'center' },
                    { label: 'Máximo: 180', align: 'right' },
                  ]}
                  size="sm"
                />
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border ${normativeInfo.badgeColor}`}>
                    {normativeInfo.label}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {normativeInfo.description}
                </p>
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <span className="font-semibold text-slate-900 dark:text-slate-200 block">
                    Estimativa Normativa para DERS-36:
                  </span>
                  <p>{normativeInfo.percentileEstimate}</p>
                  <p className="text-[11px] text-slate-500 italic">
                    * Média não-clínica de referência (Gratz &amp; Roemer, 2004): ~78.0 (DP ~18.5) | Média
                    clínica de referência: ~118.5 (DP ~24.2). Quanto menor a pontuação, menor a
                    dificuldade de regulação.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Subscales Breakdown & Radar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Detalhamento das 6 Subescalas Psicométricas (DERS-36)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Informa o nível relativo de cada dimensão ajustada pós-inversão de itens
                </p>
              </div>

              <div className="space-y-4">
                {subscaleList.map((sub) => (
                  <div
                    key={sub.key}
                    className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {sub.name}
                        </span>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400 ml-2">
                          (Intervalo {sub.min}–{sub.max})
                        </span>
                      </div>
                      <div className="font-mono text-sm font-bold text-teal-600 dark:text-teal-400">
                        {sub.score} / {sub.max}{' '}
                        <span className="text-xs text-slate-500">({sub.percentage}%)</span>
                      </div>
                    </div>

                    <StandardPrecisionRuler
                      value={sub.percentage}
                      accentColor="#14B8A6"
                      ticks={[25, 50, 75]}
                    />

                    <p className="text-xs text-slate-600 dark:text-slate-400">{sub.description}</p>

                    <div className="flex items-center gap-4 text-[10px] text-slate-500 dark:text-slate-400 font-mono pt-1">
                      <span>Média Não-Clínica: {sub.nonClinicalAvg}</span>
                      <span>·</span>
                      <span>Média Clínica: {sub.clinicalAvg}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <RadarChart subscales={results.subscales} />
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'focus',
      orderLabel: '02',
      label: 'Foco & Diário',
      title: 'Pontos Emocionais de Foco & Síntese Psicoeducativa',
      subtitle: 'Prioridades personalizadas de autorregulação e registro reflexivo do participante',
      icon: <Sparkles className="w-4 h-4" />,
      accentColor: '#0D9488',
      render: (ctx) => (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-teal-600 dark:text-teal-400 font-mono font-semibold">
                  <Target className="w-4 h-4" />
                  <span>Plano de Foco de Autorregulação</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  Quais Pontos Emocionais Focar para Sua Autorregulação
                </h3>
              </div>

              {!ctx.isCompleteMode && (
                <button
                  type="button"
                  onClick={() => ctx.switchTab('guide')}
                  className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer self-start sm:self-auto"
                >
                  <span>Ver Guia Completo de Técnicas</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.focusAreas.map((area) => (
                <div
                  key={area.id}
                  className="p-5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {area.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        area.priority === 'Alta'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : area.priority === 'Média'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      }`}
                    >
                      {area.priority}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Subescala Relacionada: <strong>{area.subscaleRelated}</strong>
                  </p>

                  {area.recommendedTechniques.length > 0 && (
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                      <span className="font-bold text-teal-600 dark:text-teal-400 block">
                        Técnica Recomendada: {area.recommendedTechniques[0].name} (
                        {area.recommendedTechniques[0].framework})
                      </span>
                      <p className="text-slate-700 dark:text-slate-300">
                        {area.recommendedTechniques[0].summary}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-teal-600 dark:text-teal-400 font-mono font-semibold">
                  <Sparkles className="w-4 h-4" />
                  <span>Síntese Psicoeducativa Personalizada DERS-36</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Sua Análise Psicoeducativa de Autoconhecimento
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  Registre suas observações pessoais para consolidar o plano de reflexão do seu diário de autorregulação emocional.
                </p>
              </div>
              {!ctx.isCompleteMode && (
                <div className="flex items-center gap-2 shrink-0 print:hidden">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="px-3.5 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5 text-teal-500" />
                    <span>{savedSuccess ? 'Notas Salvas!' : 'Salvar Notas'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJSON}
                    className="px-3.5 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>JSON</span>
                  </button>
                </div>
              )}
            </div>

            {!ctx.isCompleteMode && (
              <div className="space-y-2 print:hidden">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Notas pessoais ou situações recentes (Opcional):
                </label>
                <textarea
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  placeholder="Ex: 'Tenho sentido muita cobrança no trabalho...' ou 'Quero melhorar meu autocontrole em conversas difíceis...'"
                  className="w-full h-20 p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
                />
                <button
                  type="button"
                  onClick={handleGenerateReflection}
                  className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl transition-all shadow-sm flex items-center gap-2 text-xs cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 fill-slate-950" />
                  <span>Atualizar Síntese &amp; Salvar Notas</span>
                </button>
              </div>
            )}

            {reflectionText && (
              <div className="p-6 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4 text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                {reflectionText}
              </div>
            )}

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800/60 text-[11px] text-slate-500 dark:text-slate-400 italic flex items-center gap-2">
              <Info className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              <span>
                Aviso de Isenção: Esta análise destina-se exclusivamente para autoconhecimento pessoal e psicoeducação. Não substitui psicoterapia nem diagnostica condições de saúde mental.
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'guide',
      orderLabel: '03',
      label: 'Guia Autorregulação',
      title: 'Guia de Autorregulação (DBT, CBT e ACT)',
      subtitle: 'Estratégias práticas, biblioteca de intervenções e modelo de diário semanal',
      icon: <Target className="w-4 h-4" />,
      accentColor: '#10B981',
      render: (ctx) => (
        <SelfRegulationGuide
          results={results}
          embedded
          showAllSections={ctx.isCompleteMode}
        />
      ),
    },
    {
      id: 'science',
      orderLabel: '04',
      label: 'Metodologia',
      title: 'Metodologia Científica (DERS-36)',
      subtitle: 'Fundamentação de Gratz & Roemer (2004), itens invertidos e parâmetros normativos',
      icon: <BookOpen className="w-4 h-4" />,
      accentColor: '#0284C7',
      render: (ctx) => <ScientificDoc embedded showAllSections={ctx.isCompleteMode} />,
    },
    {
      id: 'compliance',
      orderLabel: '05',
      label: 'Ética & Compliance',
      title: 'Ética Organizacional & Compliance',
      subtitle: 'Limites legais e diretrizes éticas de utilização da escala DERS-36',
      icon: <ShieldAlert className="w-4 h-4" />,
      accentColor: '#F59E0B',
      render: () => <HiringCompliance embedded />,
    },
  ];

  if (results.autorregulacaoResult) {
    sections.push({
      id: 'autorregulacao',
      orderLabel: '06',
      label: 'Autorregulação',
      title: 'Autorregulação Comportamental & Integração DERS-36',
      subtitle:
        'Subescala executiva de 20 itens (5 indicadores) e análise cruzada com regulação emocional.',
      icon: <Activity className="w-4 h-4" />,
      accentColor: '#4F46E5',
      render: () => (
        <AutorregulacaoDersSection
          autorregulacaoResult={results.autorregulacaoResult!}
          dersResult={results}
        />
      ),
    });
  }

  return (
    <StandardReportShell
      testId="ders"
      testName={
        results.autorregulacaoResult
          ? 'DERS-36 + Autorregulação Comportamental'
          : 'Escala de Regulação Emocional (DERS-36)'
      }
      instrumentLabel={
        results.autorregulacaoResult
          ? 'DERS-36 · Regulação Emocional & Autorregulação'
          : 'DERS-36 · Regulação Emocional'
      }
      reportSubtitle="Relatório Psicométrico Individual · Gratz & Roemer"
      participantName={results.participantName || 'Participante'}
      generationDate={formattedDate}
      accentHex="#14B8A6"
      completeSubtitle="Regulação Emocional DERS-36 & Autorregulação Comportamental"
      onRetake={onNewTest}
      onClose={onClose}
      defaultTabId={initialSection}
      sections={sections}
      renderExecutiveSummary={(ctx) => (
        <StandardReportExecutiveHero
          accentHex="#14B8A6"
          participantName={results.participantName || 'Participante'}
          badgeText="Relatório Psicométrico DERS-36"
          profileCode={`Total: ${results.totalScore36}/180 (${results.normalizedPercentage36}%)`}
          profileTitle={results.dominantPattern.title}
          scoreBadges={[
            {
              label: 'Classificação',
              value: normativeInfo.label,
              colorHex: '#0D9488',
            },
            ...subscaleList.slice(0, 4).map((sub) => ({
              label: sub.name.split(' ')[0],
              value: `${sub.percentage}%`,
              colorHex: '#0F766E',
            })),
          ]}
          rightVisual={
            <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-white/15 rounded-2xl p-4 w-full space-y-2.5">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Subescalas de Dificuldade (%)
              </div>
              <div className="space-y-1.5">
                {subscaleList.map((sub) => (
                  <div key={sub.key} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {sub.name}
                      </span>
                      <span className="font-mono tabular-nums font-bold text-teal-700 dark:text-teal-300 shrink-0">
                        {sub.percentage}%
                      </span>
                    </div>
                    <StandardPrecisionRuler
                      value={sub.percentage}
                      accentColor="#14B8A6"
                      ticks={[25, 50, 75]}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          }
          summarySubtitle="SÍNTESE EXECUTIVA · PADRÃO REGULATÓRIO DOMINANTE"
          summaryQuote={results.dominantPattern.subtitle}
          summaryText={(() => {
            const topSub = [...subscaleList].sort((a, b) => b.percentage - a.percentage)[0];
            const lowSub = [...subscaleList].sort((a, b) => a.percentage - b.percentage)[0];
            const descClean = results.dominantPattern.description.charAt(0).toLowerCase() + results.dominantPattern.description.slice(1).replace(/\.$/, '');
            return `Na DERS-36, sua dificuldade geral de regulação emocional está na faixa ${normativeInfo.shortLabel.toLowerCase()} (${results.normalizedPercentage36}%), com maior peso em ${topSub ? `${topSub.name} (${topSub.percentage}%)` : results.dominantPattern.title} e menor dificuldade em ${lowSub ? `${lowSub.name} (${lowSub.percentage}%)` : 'outras subescalas'}. Na prática, quando fica abalado, ${descClean}.`;
          })()}
          isCompleteMode={ctx.isCompleteMode}
        />
      )}
    />
  );
};
