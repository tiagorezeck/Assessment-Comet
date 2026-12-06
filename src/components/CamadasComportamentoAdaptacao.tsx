/**
 * Componente das Camadas do Comportamento, Flutuação e Orientação Atual
 * Inserido na aba Adaptação do Relatório Assessment COMET
 */

import React from 'react';
import {
  Layers,
  Sparkles,
  Compass,
  Flame,
  ShieldCheck,
  HelpCircle,
  ArrowRight,
  Zap,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { DiscScores } from './ReguaTracosDISC';
import {
  CAMADAS_DEFINICOES,
  BEHAVIOR_LAYERS_CONFIG_VERSION,
} from '../config/behaviorLayersConfig';
import {
  computeFlutuacao,
  computeOrientacaoAtual,
} from '../utils/behaviorLayersLogic';

export interface CamadasComportamentoAdaptacaoProps {
  naturalScores: DiscScores;
  adaptedScores: DiscScores;
  currentScores: DiscScores;
  reportPage?: 1 | 2;
}

export const CamadasComportamentoAdaptacao: React.FC<CamadasComportamentoAdaptacaoProps> = ({
  naturalScores,
  adaptedScores,
  currentScores,
  reportPage,
}) => {
  const flutuacao = computeFlutuacao(naturalScores);
  const orientacao = computeOrientacaoAtual(naturalScores, adaptedScores, currentScores);

  const showPart1 = !reportPage || reportPage === 1;
  const showPart2 = !reportPage || reportPage === 2;

  return (
    <div className="space-y-6">
      {showPart1 && (
        <>
          {/* ============================================================== */}
          {/* BLOCO 1: As Camadas do Seu Comportamento                       */}
          {/* ============================================================== */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                <Layers className="w-5 h-5" />
              </span>
              <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
                As Camadas do seu Comportamento
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Como o COMET compreende os diferentes níveis de manifestação das suas atitudes e energia
            </p>
          </div>
          <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-semibold">
            Visão COMET v{BEHAVIOR_LAYERS_CONFIG_VERSION}
          </span>
        </div>

        {/* Grid das 4 Camadas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {CAMADAS_DEFINICOES.map((camada) => {
            const isFlutuacao = camada.id === 'flutuacao';
            return (
              <div
                key={camada.id}
                className={`relative rounded-2xl p-5 border flex flex-col justify-between transition-all ${
                  isFlutuacao
                    ? 'bg-purple-50/50 dark:bg-purple-950/20 border-purple-200 dark:border-purple-800/60 shadow-xs'
                    : camada.id === 'natural'
                    ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-200/80 dark:border-indigo-800/50'
                    : camada.id === 'adaptado'
                    ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-800/50'
                    : 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200/80 dark:border-emerald-800/50'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                        isFlutuacao
                          ? 'bg-purple-600 text-white'
                          : camada.id === 'natural'
                          ? 'bg-indigo-600 text-white'
                          : camada.id === 'adaptado'
                          ? 'bg-amber-600 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {camada.badge}
                    </span>
                    {isFlutuacao && (
                      <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-300">
                        Pontual e reversível
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-black text-slate-900 dark:text-white pt-1">
                    {camada.titulo}
                  </h4>
                  <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                    {camada.subtitulo}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                    {camada.descricao}
                  </p>
                </div>

                {isFlutuacao && (
                  <div className="mt-3 pt-2.5 border-t border-purple-200/60 dark:border-purple-800/40">
                    <span className="text-[11px] font-bold text-purple-800 dark:text-purple-300 block">
                      Importante:
                    </span>
                    <p className="text-[11px] text-purple-900/90 dark:text-purple-200/90 leading-snug">
                      Não altera nenhuma das camadas anteriores nem o seu perfil natural.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quadro Comparativo de Referência Rápida */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 text-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
            Distinções de Referência:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-0.5">
              <span className="font-extrabold text-indigo-700 dark:text-indigo-400">Natural:</span>
              <p className="text-slate-600 dark:text-slate-300">O núcleo estável, espontâneo e sustentado sem esforço.</p>
            </div>
            <div className="space-y-0.5">
              <span className="font-extrabold text-amber-700 dark:text-amber-400">Adaptado:</span>
              <p className="text-slate-600 dark:text-slate-300">Sustentado em resposta ao ambiente, consome energia ao longo do tempo.</p>
            </div>
            <div className="space-y-0.5">
              <span className="font-extrabold text-emerald-700 dark:text-emerald-400">Atual:</span>
              <p className="text-slate-600 dark:text-slate-300">Gradual, resultado de prática; o custo diminui à medida que vira hábito.</p>
            </div>
            <div className="space-y-0.5">
              <span className="font-extrabold text-purple-700 dark:text-purple-400">Flutuação:</span>
              <p className="text-slate-600 dark:text-slate-300">Pontual, provocada por intensidade emocional ou pressão momentânea; logo passa.</p>
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {showPart2 && (
        <>
          {/* ============================================================== */}
          {/* BLOCO 2: Flutuação — Quando Você Age Diferente do Padrão       */}
          {/* ============================================================== */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-purple-200/80 dark:border-purple-900/50 space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <span className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
            <Sparkles className="w-5 h-5" />
          </span>
          <div>
            <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
              {flutuacao.generalText.titulo}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {flutuacao.generalText.subtitulo}
            </p>
          </div>
        </div>

        {/* 5 Partes Estruturadas da Flutuação */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. O Padrão */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. O Padrão
            </span>
            <h5 className="text-xs font-bold text-slate-900 dark:text-white">
              Capacidade de variação pontual
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {flutuacao.generalText.padrao}
            </p>
          </div>

          {/* 2. Como pode aparecer */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Como pode aparecer
            </span>
            <h5 className="text-xs font-bold text-slate-900 dark:text-white">
              Acesso a comportamentos raros
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {flutuacao.generalText.comoAparece}
            </p>
          </div>

          {/* 3. Impacto */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              3. O Impacto
            </span>
            <h5 className="text-xs font-bold text-slate-900 dark:text-white">
              Surpresa e cansaço momentâneo
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {flutuacao.generalText.impacto}
            </p>
          </div>

          {/* 4. Gatilhos */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              4. O Gatilho
            </span>
            <h5 className="text-xs font-bold text-slate-900 dark:text-white">
              Circunstâncias especiais
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {flutuacao.generalText.gatilhos}
            </p>
          </div>

          {/* 5. Como Cuidar */}
          <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-1.5 md:col-span-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              5. Como Cuidar
            </span>
            <h5 className="text-xs font-bold text-slate-900 dark:text-white">
              Acolhimento e observação de sustentabilidade
            </h5>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {flutuacao.generalText.comoCuidar}
            </p>
          </div>
        </div>

        {/* Distinção Flutuação vs Adaptação */}
        <div className="p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/70 dark:border-purple-800/50 text-xs space-y-1.5">
          <span className="font-extrabold text-purple-900 dark:text-purple-300 uppercase tracking-wider flex items-center gap-1.5 text-[11px]">
            <Info className="w-3.5 h-3.5" />
            Distinção Prática entre Flutuação e Adaptação
          </span>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {flutuacao.generalText.distincao}
          </p>
        </div>

        {/* Personalização por Fator em Nível Baixo (se houver) */}
        {flutuacao.hasLowFactors && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                Observação Personalizada para o seu Perfil
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {flutuacao.lowFactors.map((item) => (
                <div
                  key={item.factor}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-purple-100 dark:border-purple-900/60 space-y-2 shadow-2xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300">
                      {item.factorName}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Potencial de Flutuação Específica
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.texto}
                  </p>
                  <p className="text-[11px] text-purple-800 dark:text-purple-300 font-medium leading-relaxed pt-1 border-t border-purple-50 dark:border-purple-950">
                    {item.sufixo}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fechamento Fixo */}
        <div className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center">
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {flutuacao.generalText.fechamentoFixo}
          </p>
        </div>
      </div>

      {/* ============================================================== */}
      {/* BLOCO 3: Como Lidar Melhor a Partir do seu Atual               */}
      {/* ============================================================== */}
      {orientacao.available && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-emerald-200/80 dark:border-emerald-900/50 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
            <span className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Compass className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Como Lidar Melhor a Partir do seu Atual
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Orientação prática para apoiar suas decisões e interações sem sobrecarga
              </p>
            </div>
          </div>

          {/* Texto Base */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50">
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
              {orientacao.baseText}
            </p>
          </div>

          {/* Caso 1: Baixo esforço geral (Natural e Adaptado muito próximos) */}
          {orientacao.isAllSmallDistance && orientacao.generalLowEffortText && (
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Alinhamento e Baixo Esforço de Adaptação
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {orientacao.generalLowEffortText}
              </p>
            </div>
          )}

          {/* Caso 2: Orientações por fator com distância moderada ou grande */}
          {!orientacao.isAllSmallDistance && orientacao.factorOrientations.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  Pontos de Apoio Recomendados no seu Atual
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orientacao.factorOrientations.map((item) => (
                  <div
                    key={item.factor}
                    className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        Fator {item.factor}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                        {item.direction === 'mais' ? 'Ambiente pede mais intensidade' : 'Ambiente pede redução de intensidade'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
        </>
      )}
    </div>
  );
};
