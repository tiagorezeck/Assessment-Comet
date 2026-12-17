import React from 'react';
import { SelfRegulationResult } from '../types/assessment';
import { SelfRegulationIndicatorsChart } from './AssessmentCharts';
import type { DERSResults } from '../../ders/types/ders';
import { Activity, Brain, CheckCircle2, Compass, ShieldAlert } from 'lucide-react';

interface AutorregulacaoDersSectionProps {
  autorregulacaoResult: SelfRegulationResult;
  dersResult: DERSResults;
}

export const AutorregulacaoDersSection: React.FC<AutorregulacaoDersSectionProps> = ({
  autorregulacaoResult,
  dersResult,
}) => {
  const strongest = autorregulacaoResult.indicators.filter((i) =>
    autorregulacaoResult.strongestIndicatorIds.includes(i.id)
  );
  const attention = autorregulacaoResult.indicators.filter((i) =>
    autorregulacaoResult.attentionIndicatorIds.includes(i.id)
  );

  const getInd = (id: string) =>
    autorregulacaoResult.indicators.find((i) => i.id === id);

  const indImpulso = getInd('controle-impulsos');
  const indPersistencia = getInd('persistencia-disciplina');
  const indAjuste = getInd('ajuste-comportamental');
  const indDistracao = getInd('controle-distracoes');
  const indConsistencia = getInd('consistencia-execucao');

  const dersImpulsoPct = dersResult.subscales.impulso?.percentage ?? 50;
  const dersMetasPct = dersResult.subscales.metas?.percentage ?? 50;
  const dersEstrategiasPct = dersResult.subscales.estrategias?.percentage ?? 50;
  const dersClarezaPct = dersResult.subscales.clareza?.percentage ?? 50;

  const impulseAxisDiagnosis =
    dersImpulsoPct >= 60 && (indImpulso?.mean ?? 3) < 3.25
      ? 'Dupla vulnerabilidade sob pressão: a ativação emocional intensa no DERS-36 tende a transbordar rapidamente para respostas verbais ou decisões apressadas na prática.'
      : dersImpulsoPct >= 60 && (indImpulso?.mean ?? 3) >= 3.25
      ? 'Compensação executiva elevada: mesmo diante de forte carga interna (DERS Impulso), você sustenta autocontrole visível na conduta — vigie o desgaste silencioso dessa contenção.'
      : 'Alinhamento construtivo: baixa reatividade emocional combinada com boa capacidade de criar intervalo antes de agir.';

  const executionAxisDiagnosis =
    dersMetasPct >= 60 && (indPersistencia?.mean ?? 3) < 3.25
      ? 'As emoções desconfortáveis interrompem diretamente a continuidade de entregas longas e aumentam a sensibilidade a distrações.'
      : (indPersistencia?.mean ?? 3) >= 3.25
      ? 'Boa sustentação disciplinar na prática mesmo diante de oscilações de humor; proteja apenas pausas e foco contra dispersão digital.'
      : 'Risco de fragmentação executiva moderada: estruturar blocos de 40 minutos sem interrupções protege as metas em dias tensos.';

  const flexibilityAxisDiagnosis =
    dersEstrategiasPct >= 60 && (indAjuste?.mean ?? 3) < 3.25
      ? 'Falta de repertório de regulação emocional associada à rigidez na mudança de rota; priorize treinar protocolos simples de ajuste imediato.'
      : 'Sua flexibilidade para recalibrar rotas práticas atua como amortecedor positivo, reduzindo o impacto quando estratégias emocionais falham pontualmente.';

  return (
    <div className="space-y-6">
      {/* A. KPI CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Índice de Autorregulação</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-extrabold text-slate-900 dark:text-white">
            {autorregulacaoResult.overallMean.toFixed(2).replace('.', ',')}
            <span className="ml-1 text-xs font-normal text-slate-500">/ 5,00</span>
          </div>
          <div className="mt-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
            {autorregulacaoResult.overallBand.shortLabel} ·{' '}
            {autorregulacaoResult.overallVisualScale.toFixed(1).replace('.', ',')} / 100
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Subescala Complementar</div>
          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            Autorregulação Comportamental
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            20 itens · 5 indicadores executivos
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Principal Força Comportamental
          </div>
          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {strongest.map((i) => i.name).join(' e ')}
          </div>
          <div className="mt-1 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
            Média {strongest[0]?.mean.toFixed(2).replace('.', ',')} / 5,00
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            Indicador Prioritário
          </div>
          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {attention.map((i) => i.name).join(' e ')}
          </div>
          <div className="mt-1 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
            Média {attention[0]?.mean.toFixed(2).replace('.', ',')} / 5,00
          </div>
        </div>
      </div>

      {/* B. GRÁFICO DOS 5 INDICADORES */}
      <SelfRegulationIndicatorsChart result={autorregulacaoResult} />

      {/* C. INTEGRAÇÃO DERS-36 × AUTORREGULAÇÃO COMPORTAMENTAL */}
      <div className="rounded-2xl border border-teal-200 dark:border-teal-900/60 bg-gradient-to-br from-teal-50/70 via-white to-indigo-50/50 dark:from-teal-950/30 dark:via-slate-900 dark:to-indigo-950/20 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
            <Brain className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Integração Emocional × Executiva · DERS-36 + Autorregulação
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Da Regulação Interna (DERS) à Autogestão Observável no Cotidiano
            </h3>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Enquanto o <strong>DERS-36</strong> mede a intensidade das dificuldades internas ao processar emoções desconfortáveis
          (quanto maior, maior o desafio emocional), a <strong>Autorregulação Comportamental</strong> mede a força prática dos
          freios executivos na conduta diária (quanto maior, maior o domínio prático). O cruzamento revela se sua pressão emocional está vazando para a execução ou sendo contida com equilíbrio:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-rose-700 dark:text-rose-400">
              <span className="flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                Impulso × Autocontrole
              </span>
              <span className="font-mono tabular-nums text-[11px]">
                DERS {dersImpulsoPct}% · AR {indImpulso?.mean.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {impulseAxisDiagnosis}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-teal-700 dark:text-teal-400">
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 shrink-0" />
                Metas × Persistência/Foco
              </span>
              <span className="font-mono tabular-nums text-[11px]">
                DERS {dersMetasPct}% · AR {indPersistencia?.mean.toFixed(2).replace('.', ',')} /{' '}
                {indDistracao?.mean.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {executionAxisDiagnosis}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-indigo-700 dark:text-indigo-400">
              <span className="flex items-center gap-1.5">
                <Compass className="w-4 h-4 shrink-0" />
                Estratégias × Ajuste/Rotina
              </span>
              <span className="font-mono tabular-nums text-[11px]">
                DERS {dersEstrategiasPct}% · AR {indAjuste?.mean.toFixed(2).replace('.', ',')} /{' '}
                {indConsistencia?.mean.toFixed(2).replace('.', ',')}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {flexibilityAxisDiagnosis} (Clareza emocional DERS: {dersClarezaPct}%).
            </p>
          </div>
        </div>
      </div>

      {/* D. DETALHAMENTO DOS 5 INDICADORES */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Detalhamento por Indicador de Autorregulação
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {autorregulacaoResult.indicators.map((ind) => (
            <div
              key={ind.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900 dark:text-white">{ind.name}</span>
                <span className="font-mono tabular-nums text-xs font-bold text-teal-700 dark:text-teal-400">
                  {ind.mean.toFixed(2).replace('.', ',')} / 5,00 · {ind.band.shortLabel}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {ind.dailyExpression}
              </p>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed border-t border-slate-200/70 dark:border-slate-700/70 pt-2">
                <strong>Orientação prática:</strong> {ind.practicalGuidance}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* E. PLANO DE DESENVOLVIMENTO */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Plano Integrado de Ação Comportamental
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {autorregulacaoResult.developmentPlan.map((step, idx) => (
            <div
              key={step.title}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-1.5"
            >
              <div className="text-xs font-black text-teal-700 dark:text-teal-400">
                Passo {idx + 1} · {step.targetArea}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">{step.title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{step.action}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {autorregulacaoResult.provisionalNotice}
        </p>
      </div>
    </div>
  );
};
