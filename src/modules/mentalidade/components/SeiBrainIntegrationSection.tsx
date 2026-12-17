import React from 'react';
import { MentalSeiData, ScoreSummary } from '../types/perfilMental';
import { buildSeiBrainIntegration } from '../utils/seiBrainIntegration';
import { DIMENSIONS_METADATA } from '../data/perfilMentalInterpretations';
import {
  Brain,
  CheckCircle2,
  Compass,
  Ear,
  Eye,
  BookOpen,
  Activity,
  Sparkles,
  Zap,
  Target,
  Link2,
} from 'lucide-react';

interface SeiBrainIntegrationSectionProps {
  results: ScoreSummary;
  seiResult: MentalSeiData;
  participantName?: string;
}

function getModalityIcon(code: string) {
  switch (code) {
    case 'A':
      return <Ear className="w-4 h-4" />;
    case 'V':
      return <Eye className="w-4 h-4" />;
    case 'R':
      return <BookOpen className="w-4 h-4" />;
    case 'K':
      return <Activity className="w-4 h-4" />;
    default:
      return <Sparkles className="w-4 h-4" />;
  }
}

export const SeiBrainIntegrationSection: React.FC<SeiBrainIntegrationSectionProps> = ({
  results,
  seiResult,
  participantName,
}) => {
  const integration = buildSeiBrainIntegration(results, seiResult);
  const primaryMeta = DIMENSIONS_METADATA[integration.primaryQuadrant];

  return (
    <div className="space-y-6">
      {/* Banner Executivo da Integração Neuro-Cognitiva */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Integração Neuro-Pedagógica · Dominância Cerebral × SEI 360°
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5">
                Como seu Cérebro Capta, Processa e Executa
                {participantName ? ` — ${participantName}` : ''}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 shrink-0">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Coerência Cognitiva
              </div>
              <div className="text-xl font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums">
                {integration.synergyScore}%
              </div>
            </div>
            <Zap className="w-5 h-5 text-cyan-500" />
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mt-5">
          {integration.executiveSynthesis}
        </p>

        {/* Mapa Rápido dos 4 Pilares Conectados */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Quadrante Cerebral Principal
            </div>
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: primaryMeta.color }}
              />
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                {primaryMeta.name} ({results.percentages[integration.primaryQuadrant].toFixed(1)}%)
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {integration.primaryRegion.regionLabel}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Entrada Sensorial (VARK)
            </div>
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-extrabold text-sm">
              {getModalityIcon(integration.varkModalities[0])}
              <span>{integration.varkLabels.join(' + ')}</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {integration.hasDirectVarkSynergy ? 'Alinhamento direto ao quadrante' : 'Ponte expansora entre hemisférios'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Ciclo Experiencial (Kolb)
            </div>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
              <Compass className="w-4 h-4 shrink-0" />
              <span>{integration.kolbTitle.split('×')[0].trim()}</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {integration.hasDirectKolbSynergy ? 'Sinergia direta de processamento' : 'Equilíbrio complementar de estilo'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Top Inteligências (Gardner)
            </div>
            <div className="text-sm font-extrabold text-purple-600 dark:text-purple-400">
              {integration.topGardnerNodes
                .slice(0, 2)
                .map((n) => n.name)
                .join(' + ')}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Média máx:{' '}
              <span className="font-mono tabular-nums font-bold">
                {(integration.topGardnerNodes[0]?.score ?? 4.0).toFixed(2)} / 5.0
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Conexão Neuro-Sensorial (VARK x Cérebro) e Kolb x Cérebro */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
              {getModalityIcon(integration.varkModalities[0])}
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Pilar Sensorial × Neuroanatomia Funcional
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {integration.varkIntegrationHeadline}
              </h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {integration.varkIntegrationNarrative}
          </p>

          <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/25 border border-blue-200 dark:border-blue-800/40 text-xs text-slate-800 dark:text-slate-200">
            <strong className="text-blue-700 dark:text-blue-300">Aplicação Imediata:</strong>{' '}
            {integration.varkPracticalAction}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Ciclo Experiencial Kolb × Dominância
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                {integration.kolbTitle}
              </h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {integration.kolbNarrative}
          </p>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/40 text-xs text-slate-800 dark:text-slate-200">
            <strong className="text-emerald-700 dark:text-emerald-300">Circuitos em Atuação:</strong>{' '}
            {integration.primaryRegion.neuralRole}
          </div>
        </div>
      </div>

      {/* Mapeamento Gardner x Quadrantes Herrmann */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0">
            <Link2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              Inteligências Múltiplas × Mapas Corticais & Límbicos
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Suas Inteligências Dominantes Conectadas ao Cérebro
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {integration.topGardnerNodes.map((node, idx) => (
            <div
              key={node.key}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-extrabold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                    #{idx + 1} · {node.key}
                  </span>
                  <span className="text-xs font-mono tabular-nums font-extrabold text-slate-900 dark:text-white">
                    {node.score.toFixed(2)} / 5.0
                  </span>
                </div>
                <div className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                  {node.name}
                </div>
                <div className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 mb-2">
                  {node.circuit}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {node.role}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5 text-[11px] font-semibold">
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    node.alignedWithBrain ? 'text-emerald-500' : 'text-amber-500'
                  }`}
                />
                <span className="text-slate-700 dark:text-slate-300">
                  {node.alignedWithBrain
                    ? 'Alinhada à sua dominância cerebral'
                    : 'Amplia seu repertório para outro quadrante'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Playbook Integrado de Desenvolvimento */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Síntese Aplicada
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Diretrizes Práticas de Comunicação, Estudo e Decisão
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {integration.practicalPlaybook.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
