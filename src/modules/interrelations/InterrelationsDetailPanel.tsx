import React, { useState } from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { FONT, NAVY, T } from '../../data/discData';
import { getPairSynergy, PROFILE_SYNTHESIS } from '../../data/synergyData';
import {
  InterrelationPair,
  TeamInterrelationMetrics,
} from './types';
import {
  gerarRelatorioInterrelacao,
  classificarInterrelacao,
  getPairKey,
  INTERRELATION_CATEGORIES,
} from './interrelationsLogic';
import {
  CollaboratorExtraTests,
  buildEnrichedPairAnalysis,
} from './multiTestEnricher';
import {
  Users,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  X,
  MessageSquare,
  ShieldCheck,
  Compass,
  CheckCircle2,
  Info,
  ChevronRight,
  TrendingUp,
  Zap,
  ChevronDown,
  ChevronUp,
  Sliders,
  Users2,
  Layers,
  Crown,
  ClipboardCheck,
} from 'lucide-react';

interface InterrelationsDetailPanelProps {
  members: CompletedTestRecord[];
  selectedMember: CompletedTestRecord | null;
  selectedPair: InterrelationPair | null;
  metrics: TeamInterrelationMetrics;
  bundleMap?: Map<string, CollaboratorExtraTests>;
  focusLeaderId?: string | null;
  onSelectMember: (member: CompletedTestRecord | null) => void;
  onSelectPair: (pair: InterrelationPair | null) => void;
}

const DISC_COMBOS = [
  { code: 'D', name: 'D - Dominante Puro (O Diretor)' },
  { code: 'I', name: 'I - Influente Puro (O Comunicador)' },
  { code: 'S', name: 'S - Estável Puro (O Apoiador)' },
  { code: 'C', name: 'C - Conforme Puro (O Analista)' },
  { code: 'DI', name: 'DI - Dominante-Influente (O Empreendedor)' },
  { code: 'ID', name: 'ID - Influente-Dominante (O Motivador)' },
  { code: 'DC', name: 'DC - Dominante-Conforme (O Estrategista)' },
  { code: 'CD', name: 'CD - Conforme-Dominante (O Crítico Resolutivo)' },
  { code: 'DS', name: 'DS - Dominante-Estável (O Realizador Leal)' },
  { code: 'SD', name: 'SD - Estável-Dominante (O Focado Silencioso)' },
  { code: 'IS', name: 'IS - Influente-Estável (O Integrador)' },
  { code: 'SI', name: 'SI - Estável-Influente (O Facilitador)' },
  { code: 'IC', name: 'IC - Influente-Conforme (O Negociador)' },
  { code: 'CI', name: 'CI - Conforme-Influente (O Especialista Didático)' },
  { code: 'SC', name: 'SC - Estável-Conforme (O Especialista Meticuloso)' },
  { code: 'CS', name: 'CS - Conforme-Estável (O Planejador Cuidadoso)' },
];

export const InterrelationsDetailPanel: React.FC<InterrelationsDetailPanelProps> = ({
  members,
  selectedMember,
  selectedPair,
  metrics,
  bundleMap,
  focusLeaderId = null,
  onSelectMember,
  onSelectPair,
}) => {
  // Controle de expansão de listas em tela total
  const [showAllAttention, setShowAllAttention] = useState(false);
  const [showAllSynergy, setShowAllSynergy] = useState(false);

  // Estado do Simulador Livre de Perfis (Modal)
  const [isFreeSimulatorOpen, setIsFreeSimulatorOpen] = useState(false);
  const [freeProfileA, setFreeProfileA] = useState('DI');
  const [freeProfileB, setFreeProfileB] = useState('SC');

  // ── ESTADO C: RELATÓRIO COMPLETO DO PAR SELECIONADO (9 SEÇÕES + CAMADAS PROGRESSIVAS) ──
  if (selectedPair) {
    const report = gerarRelatorioInterrelacao(selectedPair.memberA, selectedPair.memberB);
    const meta = report.categoryMeta;
    const synergyData = getPairSynergy(
      report.identificacao.blendA || report.identificacao.styleA,
      report.identificacao.blendB || report.identificacao.styleB
    );
    const enriched = buildEnrichedPairAnalysis(
      selectedPair,
      report,
      bundleMap || new Map()
    );

    // Enriquecer pontos fortes e de atenção com a matriz de sinergia
    const pontosFortesEnriquecidos = [
      synergyData.synergyPoints,
      ...report.pontosFortes,
    ];
    const pontosAtencaoEnriquecidos = [
      synergyData.frictionPoints,
      ...report.pontosAtencao,
    ];

    const freeSynergy = getPairSynergy(freeProfileA, freeProfileB);

    return (
      <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm border border-slate-200 dark:border-slate-800 space-y-8 animate-fadeIn">
        {/* Cabeçalho do Relatório com Botão do Simulador & Fechar */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-6 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span
                style={{ backgroundColor: meta.colorHex }}
                className="w-3 h-3 rounded-full shrink-0"
              />
              <span
                className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${meta.badgeBg} ${meta.badgeText} ${meta.badgeBorder}`}
              >
                {meta.label}
              </span>
              <span className="text-xs text-slate-400">· Diagnóstico de Inter-relação do Par</span>
            </div>
            {/* 1. Identificação da Relação */}
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {report.identificacao.title}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl">
              {report.identificacao.categoryDescription}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setIsFreeSimulatorOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900 border border-purple-200 dark:border-purple-900 transition-all cursor-pointer font-bold text-xs shadow-2xs"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Simulador Livre de Perfis</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectPair(null)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer shrink-0 font-bold text-xs"
              title="Fechar diagnóstico do par e voltar à visão geral"
            >
              <span>Fechar Detalhes</span>
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 1. Comparativo Resumido dos Dois Perfis lado a lado */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/50 shadow-2xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span
                style={{ background: T[report.identificacao.styleA]?.hex || '#4F46E5' }}
                className="w-7 h-7 rounded-lg text-white text-xs font-black flex items-center justify-center shrink-0"
              >
                {report.identificacao.styleA}
              </span>
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {report.memberA.participantName}
                </div>
                <div className="text-[11px] text-slate-400">
                  {report.memberA.department || 'Geral'} · Perfil {report.memberA.primaryStyle}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {(['D', 'I', 'S', 'C'] as const).map((dim) => (
                <div key={dim} className="text-center">
                  <span className="text-[10px] font-bold text-slate-400 block">{dim}</span>
                  <span style={{ color: T[dim].hex }} className="font-mono font-black text-xs">
                    {report.identificacao.scoreA[dim]}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/50 shadow-2xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span
                style={{ background: T[report.identificacao.styleB]?.hex || '#4F46E5' }}
                className="w-7 h-7 rounded-lg text-white text-xs font-black flex items-center justify-center shrink-0"
              >
                {report.identificacao.styleB}
              </span>
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {report.memberB.participantName}
                </div>
                <div className="text-[11px] text-slate-400">
                  {report.memberB.department || 'Geral'} · Perfil {report.memberB.primaryStyle}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {(['D', 'I', 'S', 'C'] as const).map((dim) => (
                <div key={dim} className="text-center">
                  <span className="text-[10px] font-bold text-slate-400 block">{dim}</span>
                  <span style={{ color: T[dim].hex }} className="font-mono font-black text-xs tabular-nums">
                    {report.identificacao.scoreB[dim]}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Camadas de Precisão Progressiva (Base DISC + Testes Extras) */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-2">
                <Layers className="w-4 h-4" />
                <span>Camadas de Precisão desta Dupla</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {enriched.activeLayers.map((layer, idx) => (
                  <span
                    key={layer}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      idx === 0
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800'
                    }`}
                  >
                    {idx === 0 ? 'Base: DISC' : `+ ${layer}`}
                  </span>
                ))}
                {enriched.emotionalBufferLabel && (
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {enriched.emotionalBufferLabel}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Sinergia Ajustada
                </span>
                <span className="text-base font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {enriched.adjustedSynergyScore}%
                </span>
                {enriched.adjustedSynergyScore !== enriched.baseSynergyScore && (
                  <span className="text-[10px] text-slate-400 ml-1 tabular-nums">
                    (DISC {enriched.baseSynergyScore}%)
                  </span>
                )}
              </div>

              <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Tensão Ajustada
                </span>
                <span className="text-base font-black font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  {enriched.adjustedTensionScore}%
                </span>
                {enriched.adjustedTensionScore !== enriched.baseTensionScore && (
                  <span className="text-[10px] text-slate-400 ml-1 tabular-nums">
                    (DISC {enriched.baseTensionScore}%)
                  </span>
                )}
              </div>

              <div className="min-w-[160px] px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  <span>Precisão</span>
                  <span className="font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    {enriched.precisionPercent}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400 transition-all"
                    style={{ width: `${enriched.precisionPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {enriched.activeLayers.length === 1 && enriched.insights.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
              Leitura operando 100% sobre a base comportamental <strong>DISC</strong>. Quando ambos os colaboradores realizarem testes complementares (como <strong>TKI</strong>, <strong>SCARF</strong>, <strong>Inteligência Emocional</strong> ou <strong>Perfil Mental</strong>) em <em>Testes e Links</em>, os cruzamentos adicionais aparecerão automaticamente aqui para elevar a precisão.
            </p>
          ) : (
            enriched.insights.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {enriched.insights.map((ins, idx) => (
                  <div
                    key={`${ins.testId}-${idx}`}
                    className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                      ins.impact === 'positive'
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/50'
                        : ins.impact === 'caution'
                        ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900/50'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                        {ins.testLabel}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {ins.mode === 'ambos' ? 'Cruzamento Bilateral' : 'Sinal Individual'}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">{ins.title}</div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{ins.detail}</p>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        {/* 2. Como esses perfis podem se relacionar & Guia Prático de Alinhamento */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-2.5 bg-indigo-50/50 dark:bg-indigo-950/20 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900/40">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
              <Compass className="w-4 h-4" />
              <span>2. Como esses perfis podem se relacionar</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {report.comoSeRelacionam}
            </p>
          </div>

          <div className="space-y-2.5 bg-purple-50/50 dark:bg-purple-950/20 p-5 rounded-2xl border border-purple-100 dark:border-purple-900/40">
            <div className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Guia Prático de Alinhamento</span>
            </div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {synergyData.tagline}
            </p>
          </div>
        </div>

        {/* 3. Pontos fortes & 4. Pontos de atenção enriquecidos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/40">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>3. Pontos Fortes da Relação & Matriz de Sinergia</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {pontosFortesEnriquecidos.map((p, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 bg-amber-50/40 dark:bg-amber-950/20 p-5 rounded-2xl border border-amber-100 dark:border-amber-900/40">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>4. Pontos de Atenção & Atritos a Evitar</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              {pontosAtencaoEnriquecidos.map((p, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5. Guia Prático de Comunicação: A para B & B para A em grid duplo (enriquecido com dinâmicas) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* A para B */}
          <div className="space-y-3.5 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>5. Guia: {report.memberA.participantName} ➔ {report.memberB.participantName}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 italic mb-3">
                {report.guiaComunicaoAparaB.contexto}
              </p>
              <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 text-xs text-blue-900 dark:text-blue-200 font-medium mb-3 border border-blue-200/60">
                <strong>Diretriz de Dinâmica:</strong> {synergyData.howASpeaksToB}
              </div>
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200 block">Recomendações práticas:</span>
                {report.guiaComunicaoAparaB.orientacoes.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <span className="text-blue-500 font-bold shrink-0">·</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-xs bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 p-3 rounded-xl border border-rose-200 dark:border-rose-900/50 mt-3">
              <strong>O que evitar:</strong> {report.guiaComunicaoAparaB.oQueEvitar}
            </div>
          </div>

          {/* B para A */}
          <div className="space-y-3.5 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-indigo-600" />
                <span>6. Guia: {report.memberB.participantName} ➔ {report.memberA.participantName}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 italic mb-3">
                {report.guiaComunicaoBparaA.contexto}
              </p>
              <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 text-xs text-indigo-900 dark:text-indigo-200 font-medium mb-3 border border-indigo-200/60">
                <strong>Diretriz de Dinâmica:</strong> {synergyData.howBSpeaksToA}
              </div>
              <div className="space-y-1.5 text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200 block">Recomendações práticas:</span>
                {report.guiaComunicaoBparaA.orientacoes.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                    <span className="text-indigo-500 font-bold shrink-0">·</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="text-xs bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 p-3 rounded-xl border border-rose-200 dark:border-rose-900/50 mt-3">
              <strong>O que evitar:</strong> {report.guiaComunicaoBparaA.oQueEvitar}
            </div>
          </div>
        </div>

        {/* 7. Recomendações para o Líder & 8. Condições para Boa Parceria */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3 bg-indigo-50/30 dark:bg-indigo-950/20 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900/40">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>7. Recomendações para a Gestão do Par</span>
            </div>
            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <strong className="text-slate-900 dark:text-white">Distribuição de Responsabilidades:</strong>{' '}
                {report.recomendacoesLider.distribuicao}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">Prazos & Prioridades:</strong>{' '}
                {report.recomendacoesLider.prazosEPrioridades}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">Critérios de Decisão:</strong>{' '}
                {report.recomendacoesLider.decisao}
              </div>
              <div>
                <strong className="text-slate-900 dark:text-white">Prevenção de Divergências:</strong>{' '}
                {report.recomendacoesLider.prevencaoDivergencias}
              </div>
            </div>
          </div>

          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>8. Condições para uma Boa Parceria</span>
            </div>
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              {report.condicoesBoaParceria.map((c, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Acordos Práticos da Dupla (Checklist para 1:1) */}
        <div className="p-5 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/50 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4" />
              <span>Acordos Práticos da Dupla (Checklist para Reunião 1:1)</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              Personalizado pelas {enriched.activeLayers.length} camada(s) ativa(s)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {enriched.workingAgreements.map((agreement, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200/70 dark:border-emerald-900/40 text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2.5"
              >
                <span className="w-5 h-5 rounded-md bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{agreement}</span>
              </div>
            ))}
          </div>
          {enriched.extraAvoidAlerts.length > 0 && (
            <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-900/40 space-y-1">
              {enriched.extraAvoidAlerts.map((alertText, idx) => (
                <div key={idx} className="text-[11px] text-rose-700 dark:text-rose-300 font-medium flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{alertText}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 9. Resumo Executivo da Relação */}
        <div className="p-6 rounded-2xl bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white space-y-3 shadow-lg border border-slate-800">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span>9. Resumo Executivo da Relação</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-slate-200">
            <div>
              <strong className="text-white block mb-0.5">Principal Potencial:</strong>
              <span>{report.resumoExecutivo.potencialPrincipal}</span>
            </div>
            <div>
              <strong className="text-white block mb-0.5">Principal Ponto de Atenção:</strong>
              <span>{report.resumoExecutivo.pontoAtencaoPrincipal}</span>
            </div>
          </div>
          <div className="pt-3 border-t border-white/10 text-emerald-300 font-medium text-xs sm:text-sm flex items-start gap-2">
            <strong className="text-white shrink-0">Ação Prioritária para o Líder:</strong>
            <span>{report.resumoExecutivo.recomendacaoPrioritariaLider}</span>
          </div>
        </div>

        {/* ── MODAL: SIMULADOR LIVRE DE PERFIS (ABERTO PELO BOTÃO DO DIAGNÓSTICO) ── */}
        {isFreeSimulatorOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 dark:text-slate-100 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center">
                    <Users2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 style={{ fontFamily: FONT }} className="text-xl font-bold text-slate-900 dark:text-white">
                      Simulador de Dinâmica de Equipe & Parcerias
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Selecione dois perfis DISC e veja os pontos fortes e desafios da colaboração
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsFreeSimulatorOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Selectors Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Profissional 1 (Ou você):
                  </label>
                  <select
                    value={freeProfileA}
                    onChange={(e) => setFreeProfileA(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-slate-900 mb-2"
                  >
                    {DISC_COMBOS.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                    <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 font-bold text-[10px]">
                      {freeProfileA}
                    </span>
                    <span>{PROFILE_SYNTHESIS[freeProfileA] || 'Perfil Dinâmico'}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Profissional 2 (Colega / Liderança):
                  </label>
                  <select
                    value={freeProfileB}
                    onChange={(e) => setFreeProfileB(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-slate-900 mb-2"
                  >
                    {DISC_COMBOS.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-[10px]">
                      {freeProfileB}
                    </span>
                    <span>{PROFILE_SYNTHESIS[freeProfileB] || 'Perfil Dinâmico'}</span>
                  </div>
                </div>
              </div>

              {/* Resultado do Simulador */}
              <div className="space-y-4 mb-6">
                <div className="bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl p-5 border border-emerald-200 dark:border-emerald-800">
                  <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 font-bold text-xs uppercase tracking-wider mb-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Sinergia & Pontos de Alavancagem da Dupla:</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {freeSynergy.synergyPoints}
                  </p>
                </div>

                <div className="bg-amber-50 dark:bg-amber-950/30 rounded-2xl p-5 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-bold text-xs uppercase tracking-wider mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span>Potenciais Pontos de Atrito & Cuidados:</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {freeSynergy.frictionPoints}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="bg-indigo-50/70 dark:bg-indigo-950/30 rounded-2xl p-4 border border-indigo-200 dark:border-indigo-800">
                    <div className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 mb-1.5">
                      Como {freeProfileA} deve falar com {freeProfileB}:
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {freeSynergy.howASpeaksToB}
                    </p>
                  </div>

                  <div className="bg-indigo-50/70 dark:bg-indigo-950/30 rounded-2xl p-4 border border-indigo-200 dark:border-indigo-800">
                    <div className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 mb-1.5">
                      Como {freeProfileB} deve falar com {freeProfileA}:
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {freeSynergy.howBSpeaksToA}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setIsFreeSimulatorOpen(false)}
                  style={{ background: NAVY }}
                  className="px-6 py-2.5 rounded-xl text-white font-bold text-xs shadow-md cursor-pointer hover:opacity-95"
                >
                  Fechar Simulador
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── ESTADO A: VISÃO GERAL COLETIVA DO TIME (PADRÃO EM TELA TOTAL) ──
  const attentionDisplayList = showAllAttention
    ? metrics.attentionPairs
    : metrics.attentionPairs.slice(0, 8);

  const synergyDisplayList = showAllSynergy
    ? metrics.highSynergyPairs
    : metrics.highSynergyPairs.slice(0, 8);

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm border border-slate-200 dark:border-slate-800 space-y-8 animate-fadeIn">
      {/* Banner se houver 1 colaborador selecionado */}
      {selectedMember && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-indigo-600 animate-pulse shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-indigo-950 dark:text-indigo-200">
              Colaborador selecionado: <strong>{selectedMember.participantName}</strong> ({selectedMember.primaryStyle}). Clique em um segundo colaborador no gráfico para abrir o relatório de inter-relação entre eles!
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectMember(null)}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0 cursor-pointer px-3 py-1 bg-white dark:bg-slate-900 rounded-xl border border-indigo-200 dark:border-indigo-800"
          >
            Limpar Seleção
          </button>
        </div>
      )}

      {/* Banner Superior Explicativo em Tela Total */}
      <div className="p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-indigo-600 text-white shrink-0 shadow-xs">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-indigo-950 dark:text-indigo-200">
              Como explorar a teia de Inter-relações do Time
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed max-w-3xl">
              Clique em qualquer <strong>colaborador no gráfico</strong> para isolar suas conexões, ou clique diretamente em uma <strong>linha colorida</strong> para abrir o relatório aprofundado do par com guia prático de comunicação, diretrizes de liderança e camadas progressivas de outros testes concluídos.
            </p>
          </div>
        </div>
      </div>

      {/* Conexões Diretas do Líder de Referência (quando ativado no filtro) */}
      {focusLeaderId && (() => {
        const focusLeader = members.find((m) => m.id === focusLeaderId);
        if (!focusLeader) return null;
        const leaderPairs: InterrelationPair[] = members
          .filter((m) => m.id !== focusLeader.id)
          .map((other) => {
            const cls = classificarInterrelacao(focusLeader, other);
            return {
              pairId: getPairKey(focusLeader.id, other.id),
              memberA: focusLeader,
              memberB: other,
              category: cls.category,
              categoryReason: cls.reason,
              synergyScore: cls.synergyScore,
              tensionScore: cls.tensionScore,
            };
          })
          .sort((a, b) => b.tensionScore - a.tensionScore);

        if (leaderPairs.length === 0) return null;

        return (
          <div className="p-5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/50 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <Crown className="w-4 h-4 text-amber-500" />
                <span>
                  Conexões Diretas da Liderança · {focusLeader.participantName} ({focusLeader.primaryStyle})
                </span>
              </div>
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                Ordenado por necessidade de alinhamento na gestão 1:1
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {leaderPairs.map((lp) => {
                const catMeta = INTERRELATION_CATEGORIES[lp.category];
                const other = lp.memberB;
                const styleOther = T[other.primaryStyle] || T.D;
                return (
                  <button
                    key={lp.pairId}
                    type="button"
                    onClick={() => onSelectPair(lp)}
                    className="text-left p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/70 dark:border-slate-700 hover:border-amber-400 dark:hover:border-amber-500 transition-all cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          style={{ background: styleOther.hex }}
                          className="w-5 h-5 rounded-md text-white text-[10px] font-black flex items-center justify-center shrink-0"
                        >
                          {other.primaryStyle}
                        </span>
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {other.participantName}
                        </span>
                      </div>
                      <div className="text-[11px] mt-1 flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: catMeta.colorHex }}
                        />
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                          {catMeta.label}
                        </span>
                        <span className="text-slate-400 font-mono tabular-nums">
                          · Tensão {lp.tensionScore}%
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-amber-500 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Distribuição das Relações do Time em 4 Colunas Grandes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 block">
            Distribuição Geral das Relações ({metrics.totalPossibleConnections} conexões no total)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {(['similaridade', 'complementaridade', 'contraste', 'atencao'] as const).map((catKey) => {
            const meta = INTERRELATION_CATEGORIES[catKey];
            const count = metrics.categoryCounts[catKey] || 0;
            const pct =
              metrics.totalPossibleConnections > 0
                ? Math.round((count / metrics.totalPossibleConnections) * 100)
                : 0;

            return (
              <div
                key={catKey}
                className={`p-4 rounded-2xl border ${meta.badgeBg} ${meta.badgeBorder} flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold ${meta.badgeText}`}>{meta.label}</span>
                  <span
                    style={{ background: meta.colorHex }}
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                  />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">
                    {count}
                  </span>
                  <span className="text-xs text-slate-500 font-bold">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pares que Demandam Atenção em Grade Expandida */}
      {metrics.attentionPairs.length > 0 && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Pares que Demandam Atenção a Atritos ({metrics.attentionPairs.length})</span>
            </span>

            {metrics.attentionPairs.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllAttention(!showAllAttention)}
                className="text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{showAllAttention ? 'Recolher Lista' : `Ver todos os ${metrics.attentionPairs.length} pares`}</span>
                {showAllAttention ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {attentionDisplayList.map((p) => {
              const styleA = T[p.memberA.primaryStyle] || T.D;
              const styleB = T[p.memberB.primaryStyle] || T.D;

              return (
                <div
                  key={p.pairId}
                  onClick={() => onSelectPair(p)}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 text-xs hover:border-rose-400 shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <div className="flex -space-x-1.5 shrink-0">
                      <span
                        style={{ background: styleA.hex }}
                        className="w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900"
                        title={`${p.memberA.participantName} (${p.memberA.primaryStyle})`}
                      >
                        {p.memberA.primaryStyle}
                      </span>
                      <span
                        style={{ background: styleB.hex }}
                        className="w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900"
                        title={`${p.memberB.participantName} (${p.memberB.primaryStyle})`}
                      >
                        {p.memberB.primaryStyle}
                      </span>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {p.memberA.participantName.split(' ')[0]} + {p.memberB.participantName.split(' ')[0]}
                    </span>
                  </div>
                  <span className="text-[11px] text-rose-700 dark:text-rose-300 font-bold shrink-0 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Ver Análise</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pares com Alta Complementaridade em Grade Expandida */}
      {metrics.highSynergyPairs.length > 0 && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Alta Complementaridade & Sinergia ({metrics.highSynergyPairs.length})</span>
            </span>

            {metrics.highSynergyPairs.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllSynergy(!showAllSynergy)}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{showAllSynergy ? 'Recolher Lista' : `Ver todos os ${metrics.highSynergyPairs.length} pares`}</span>
                {showAllSynergy ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {synergyDisplayList.map((p) => {
              const styleA = T[p.memberA.primaryStyle] || T.D;
              const styleB = T[p.memberB.primaryStyle] || T.D;

              return (
                <div
                  key={p.pairId}
                  onClick={() => onSelectPair(p)}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/40 text-xs hover:border-blue-400 shadow-2xs hover:shadow-xs transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <div className="flex -space-x-1.5 shrink-0">
                      <span
                        style={{ background: styleA.hex }}
                        className="w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900"
                        title={`${p.memberA.participantName} (${p.memberA.primaryStyle})`}
                      >
                        {p.memberA.primaryStyle}
                      </span>
                      <span
                        style={{ background: styleB.hex }}
                        className="w-6 h-6 rounded-full text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900"
                        title={`${p.memberB.participantName} (${p.memberB.primaryStyle})`}
                      >
                        {p.memberB.primaryStyle}
                      </span>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {p.memberA.participantName.split(' ')[0]} + {p.memberB.participantName.split(' ')[0]}
                    </span>
                  </div>
                  <span className="text-[11px] text-blue-700 dark:text-blue-300 font-bold shrink-0 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Ver Análise</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recomendações Coletivas para a Liderança em Grade Ampla */}
      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <span>Diretrizes Coletivas para a Gestão do Time</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {metrics.generalRecommendations.map((rec, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5 shadow-2xs"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{rec}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
