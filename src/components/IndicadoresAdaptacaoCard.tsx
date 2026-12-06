import React from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { Scores } from '../types/disc';
import {
  calcularDiagnosticoEstresseFromDisc,
  DiagnosticoEstresseResult,
} from '../utils/stressAnalysis';

interface IndicadoresAdaptacaoCardProps {
  naturalScores: Scores;
  adaptedScores: Scores;
  className?: string;
}

export const IndicadoresAdaptacaoCard: React.FC<IndicadoresAdaptacaoCardProps> = ({
  naturalScores,
  adaptedScores,
  className = '',
}) => {
  const diag: DiagnosticoEstresseResult = calcularDiagnosticoEstresseFromDisc(
    naturalScores,
    adaptedScores
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* CARD PRINCIPAL DE DIAGNÓSTICO E ADAPTAÇÃO */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
        {/* Cabeçalho */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <Activity className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Diagnóstico de Pressão Ambiental e Ajuste Comportamental
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Análise do quanto o momento atual exige de adaptação em relação ao seu jeito natural
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs font-black px-3 py-1 rounded-xl uppercase tracking-wider ${
              diag.nivelClass === 'alto'
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                : diag.nivelClass === 'moderado'
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
            }`}>
              Pressão: {diag.nivelClass}
            </span>
          </div>
        </div>

        {/* Resumo Executivo do Diagnóstico */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Índice de Variação Global (Δ)
            </span>
            <div className="text-xl font-black text-slate-900 dark:text-white font-mono">
              {diag.indice} pts
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Média do desvio entre o comportamento natural e o exigido pelo ambiente atual.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Fator sob Maior Pressão
            </span>
            <div className="text-sm font-black text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500" />
              {diag.rasgoMaxDetalhe ? `${diag.rasgoMaxDetalhe.nomePt} (${diag.rasgoMaxDetalhe.key})` : 'N/D'}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              Dimensão que demanda maior esforço adaptativo ou inibição no momento.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Orientação de Energia
            </span>
            <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
              {diag.nivelClass === 'alto'
                ? 'Alto gasto de energia para se adaptar. Pede pausas e alinhamento de expectativas.'
                : diag.nivelClass === 'moderado'
                ? 'Ajuste equilibrado ao ambiente, mantendo boa capacidade de entrega.'
                : 'Fluidez natural, com alinhamento entre seu jeito espontâneo e a função.'}
            </div>
          </div>
        </div>

        {/* Análise Textual Detalhada */}
        <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/60 space-y-2">
          <h4 className="text-xs font-black uppercase tracking-wider text-indigo-900 dark:text-indigo-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Síntese da Adaptação no Cargo</span>
          </h4>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {diag.nivelTexto}
          </p>
        </div>

        {/* TOP 3 TRAÇOS SOB MAIOR TENSÃO ADAPTATIVA */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
              <span>Top 3 Traços com Maior Esforço Adaptativo</span>
            </h4>
            {diag.baixoEsforcoGeral && (
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-700">
                Alinhamento Geral Alto
              </span>
            )}
          </div>

          {diag.baixoEsforcoGeral ? (
            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs leading-relaxed space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Zona de Fluidez & Baixo Desgaste Adaptativo</span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Há pouca divergência entre seu estilo natural e as exigências do ambiente atual. Suas preferências espontâneas estão bem alinhadas com sua rotina, o que proporciona sustentabilidade energética e baixo nível de estresse.
              </p>
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(diag.listaOrdenadaPorEsforco || diag.listaOrdenadaPorPressao)
              .slice(0, 3)
              .map((traço, idx) => {
                const atual = Math.round((traço.u + traço.m) / 2);
                return (
                  <div
                    key={traço.key}
                    className="p-4 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3 shadow-2xs"
                  >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black text-slate-400">
                        #{idx + 1} Maior Esforço
                      </span>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {traço.nomePt}
                      </h5>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md font-mono ${
                      traço.delta > 0
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : traço.delta < 0
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}>
                      Δ {traço.delta > 0 ? `+${traço.delta}` : traço.delta} pts
                    </span>
                  </div>

                  {/* Mini barra comparativa */}
                  <div className="space-y-1">
                    <div className="relative h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-blue-500 rounded-full opacity-60"
                        style={{ width: `${traço.u}%` }}
                        title={`Natural: ${traço.u}%`}
                      />
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-amber-500 rounded-full opacity-90"
                        style={{ width: `${traço.m}%` }}
                        title={`Adaptado: ${traço.m}%`}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-slate-400 pt-0.5">
                      <span className="text-blue-600 dark:text-blue-400">
                        Nat: {traço.u}%
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        Atual: {atual}%
                      </span>
                      <span className="text-amber-600 dark:text-amber-400">
                        Adapt: {traço.m}%
                      </span>
                    </div>
                  </div>

                  {/* Status descritivo do Esforço */}
                  <div className="pt-1 text-[10px] space-y-1">
                    <div className="flex justify-center">
                      {traço.naturezaEsforco === 'estiramento' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-700 shadow-2xs">
                          <ArrowUpRight className="w-3 h-3" /> Esforço de Expansão
                        </span>
                      ) : traço.naturezaEsforco === 'inibicao' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-300 dark:border-purple-700 shadow-2xs">
                          <ArrowDownRight className="w-3 h-3" /> Contenção de Traço
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 shadow-2xs">
                          <CheckCircle2 className="w-3 h-3" /> Zona de Conforto
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-center text-slate-500 dark:text-slate-400 leading-tight">
                      {traço.naturezaEsforco === 'estiramento'
                        ? 'O cargo pede mais intensidade do que o seu jeito natural.'
                        : traço.naturezaEsforco === 'inibicao'
                        ? 'Necessidade de segurar um impulso ou ritmo natural.'
                        : 'Comportamento espontâneo exercido com naturalidade.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IndicadoresAdaptacaoCard;
