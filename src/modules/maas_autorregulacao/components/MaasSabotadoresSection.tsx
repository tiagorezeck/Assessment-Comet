import React from 'react';
import { MaasAttentionalResult } from '../types/assessment';
import { MaasFacetsChart } from './AssessmentCharts';
import { Eye, Layers, Sparkles, Target, AlertTriangle } from 'lucide-react';

export interface SaboteurIntegrationProfile {
  key: string;
  name: string;
  score: number;
  levelLabel: string;
  rootSummary: string;
  sageAntidote: string;
}

interface MaasSabotadoresSectionProps {
  maasResult: MaasAttentionalResult;
  topSaboteurs: SaboteurIntegrationProfile[];
  participantName?: string;
}

export const MaasSabotadoresSection: React.FC<MaasSabotadoresSectionProps> = ({
  maasResult,
  topSaboteurs,
  participantName,
}) => {
  const strongest = maasResult.facets.filter((f) => maasResult.strongestFacetIds.includes(f.id));
  const attention = maasResult.facets.filter((f) => maasResult.attentionFacetIds.includes(f.id));
  const primarySab = topSaboteurs[0];
  const secondarySab = topSaboteurs[1];

  const presenceLevel =
    maasResult.mean >= 4.0
      ? 'Presença Elevada'
      : maasResult.mean >= 3.25
      ? 'Presença Funcional'
      : maasResult.mean >= 2.25
      ? 'Oscilação Atencional'
      : 'Piloto Automático Predominante';

  const getSaboteurMaasSynergy = (sab?: SaboteurIntegrationProfile) => {
    if (!sab) return null;
    const isLowPresence = maasResult.mean < 3.25;
    if (isLowPresence) {
      return {
        headline: `${sab.name} (${sab.score}%) × ${presenceLevel} (${maasResult.mean.toFixed(2).replace('.', ',')}/5,00)`,
        mechanism:
          `Quando a consciência atencional está abaixo de 3,25 (especialmente em "${attention[0]?.name || 'Presença cotidiana'}"), o sabotador "${sab.name}" opera de modo silencioso no piloto automático. A reação mental acontece antes que você perceba o gatilho emocional ou físico.`,
        interception:
          `Antes de validar o argumento interno de ${sab.name} ("${sab.rootSummary}"), ative uma âncora atencional de 10 segundos para interromper o automatismo e aplicar o antídoto do Sábio: ${sab.sageAntidote}`,
      };
    }
    return {
      headline: `${sab.name} (${sab.score}%) × ${presenceLevel} (${maasResult.mean.toFixed(2).replace('.', ',')}/5,00)`,
      mechanism:
        `Sua boa base de presença atencional (especialmente em "${strongest[0]?.name || 'Presença'}") funciona como radar de alerta precoce: você tem capacidade real de notar quando "${sab.name}" começa a assumir o controle antes que a reação se consolide.`,
      interception:
        `Use seu ponto forte atencional para capturar sinais sutis de ativação de ${sab.name} sob cansaço ou pressão, substituindo a resposta automática pelo antídoto do Sábio: ${sab.sageAntidote}`,
    };
  };

  const syn1 = getSaboteurMaasSynergy(primarySab);
  const syn2 = getSaboteurMaasSynergy(secondarySab);

  return (
    <div className="space-y-6">
      {/* A. VISÃO GERAL MAAS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Índice Geral (Base MAAS)</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-extrabold text-slate-900 dark:text-white">
            {maasResult.mean.toFixed(2).replace('.', ',')}
            <span className="ml-1 text-xs font-normal text-slate-500">/ 5,00</span>
          </div>
          <div className="mt-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            {maasResult.band.shortLabel} · {maasResult.visualScale.toFixed(1).replace('.', ',')} / 100
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Bloco Aplicado</div>
          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            Consciência Atencional COMET
          </div>
          <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            15 itens · 7 focos · Escala Likert 1–5
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Foco de Maior Presença
          </div>
          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {strongest.map((f) => f.name).join(' e ')}
          </div>
          <div className="mt-1 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
            Média {strongest[0]?.mean.toFixed(2).replace('.', ',')} / 5,00
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            Foco com Maior Atenção
          </div>
          <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            {attention.map((f) => f.name).join(' e ')}
          </div>
          <div className="mt-1 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400">
            Média {attention[0]?.mean.toFixed(2).replace('.', ',')} / 5,00
          </div>
        </div>
      </div>

      <MaasFacetsChart result={maasResult} />

      {/* B. INTEGRAÇÃO SABOTADORES × CONSCIÊNCIA ATENCIONAL */}
      <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-gradient-to-br from-amber-50/80 via-white to-emerald-50/40 dark:from-amber-950/30 dark:via-slate-900 dark:to-emerald-950/20 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Integração Clínica e Executiva · Sabotadores × Consciência Atencional
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              Como o Piloto Automático Alimenta ou Desarma os Sabotadores de {participantName || 'seu perfil'}
            </h3>
          </div>
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Os Sabotadores da Mente dependem da desatenção ao momento presente para operar sem serem questionados.
          Ao cruzar seu nível de <strong>Consciência Atencional ({maasResult.mean.toFixed(2).replace('.', ',')}/5,00)</strong> com seus principais sabotadores ativos, revelamos exatamente onde a presença mental precisa atuar como freio imediato:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {syn1 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{syn1.headline}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {syn1.mechanism}
              </p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                <strong>Protocolo de Intercepção:</strong> {syn1.interception}
              </div>
            </div>
          )}

          {syn2 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-700 dark:text-indigo-400">
                <Eye className="w-4 h-4 shrink-0" />
                <span>{syn2.headline}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {syn2.mechanism}
              </p>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                <strong>Protocolo de Intercepção:</strong> {syn2.interception}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* C. LEITURA DE PRESENÇA E 7 FOCOS */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Leitura de Presença e Piloto Automático
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Como a atenção se sustenta no momento presente e o quanto automatismos interferem na rotina
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Manutenção da atenção nas atividades
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {maasResult.attentionMaintenanceText}
            </p>
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Lida com distrações e dispersão
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {maasResult.distractionHandlingText}
            </p>
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Percepção das próprias ações e sinais internos
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {maasResult.actionAwarenessText}
            </p>
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Interferência de comportamentos automáticos
            </h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {maasResult.automaticBehaviorImpactText}
            </p>
          </div>
        </div>
      </div>

      {/* D. DETALHAMENTO DOS 7 FOCOS + PLANO */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
            Detalhamento dos Sete Focos Investigados
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {maasResult.facets.map((facet) => (
              <div key={facet.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{facet.name}</span>
                  <span className="font-mono tabular-nums text-xs font-bold text-slate-700 dark:text-slate-300">
                    {facet.mean.toFixed(2).replace('.', ',')} / 5,00 · {facet.band.shortLabel}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {facet.interpretation}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Plano Prático de Presença (14 Dias)
            </h3>
          </div>
          <div className="space-y-3">
            {maasResult.developmentPlan.map((step, i) => (
              <div
                key={step.title}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-1"
              >
                <div className="text-xs font-black text-amber-700 dark:text-amber-400">
                  {i + 1}. {step.title} · {step.targetArea}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{step.action}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>{maasResult.provisionalNotice}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
