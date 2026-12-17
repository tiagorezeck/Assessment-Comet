import React from 'react';
import {
  ENNEAGRAM_CENTRES_LIST,
  ENNEAGRAM_CENTRES_META,
  ENNEAGRAM_TYPES_META,
  EnneagramCentre,
  EnneagramResult,
} from './eneagramaData';
import {
  CENTRE_ROOT_EMOTIONS,
  computeEnneagramTriads,
  HARMONIC_GROUPS_META,
  HarmonicGroupId,
  HORNEVIAN_GROUPS_META,
  HornevianGroupId,
} from './eneagramaClassicalData';
import { StandardPrecisionRuler } from '../../components/report-standard';

interface EneagramaChartsProps {
  result: EnneagramResult;
}

export const EneagramaCentresAndTriadsCharts: React.FC<EneagramaChartsProps> = ({ result }) => {
  const triads = computeEnneagramTriads(result);
  const hornevianKeys: readonly HornevianGroupId[] = ['assertive', 'compliant', 'withdrawn'];
  const harmonicKeys: readonly HarmonicGroupId[] = ['positive', 'competent', 'reactive'];

  const dominantHornevianMeta = HORNEVIAN_GROUPS_META[triads.dominantHornevian];
  const dominantHarmonicMeta = HARMONIC_GROUPS_META[triads.dominantHarmonic];

  return (
    <div className="space-y-6">
      {/* Gráfico 1: Comparativo dos 3 Centros de Inteligência + Emoções Raiz */}
      <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Leitura das Tríades Fundamentais
            </div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
              Centros de Inteligência &amp; Emoção Raiz
            </h3>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Soma normalizada = 100%
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          No Eneagrama clássico, os 9 tipos dividem-se em três centros de processamento humano —{' '}
          <strong>Instintivo (Corpo)</strong>, <strong>Emocional (Coração)</strong> e{' '}
          <strong>Mental (Cabeça)</strong>. A distribuição abaixo revela qual centro concentra a maior parte da sua energia de resposta diante do ambiente.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {ENNEAGRAM_CENTRES_LIST.map((cKey: EnneagramCentre) => {
            const meta = ENNEAGRAM_CENTRES_META[cKey];
            const root = CENTRE_ROOT_EMOTIONS[cKey];
            const pct = result.centrePercentages[cKey] || 0;
            const isDom = cKey === result.dominantCentre;

            return (
              <div
                key={cKey}
                className={`p-5 rounded-2xl border transition-colors space-y-3 ${
                  isDom
                    ? 'border-amber-400 dark:border-amber-600 bg-amber-50/50 dark:bg-amber-950/25'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div
                      className="text-[11px] font-black uppercase tracking-wider"
                      style={{ color: meta.color }}
                    >
                      {isDom ? 'Centro Dominante' : 'Centro Complementar'}
                    </div>
                    <h4 className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                      {meta.label}
                    </h4>
                  </div>
                  <div className="text-xl font-black font-mono tabular-nums text-slate-900 dark:text-white">
                    {pct}%
                  </div>
                </div>

                <StandardPrecisionRuler
                  value={pct}
                  accentColor={meta.color}
                  ticks={[25, 50, 75]}
                  size="sm"
                />

                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/70 text-[11px] space-y-1">
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    Emoção Raiz: {root.rootEmotion}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{root.focus}</p>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {meta.types.map((t) => {
                    const tMeta = ENNEAGRAM_TYPES_META[t];
                    return (
                      <div
                        key={t}
                        className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/70 text-center"
                      >
                        <div className="text-[10px] font-bold" style={{ color: tMeta.color }}>
                          T{t}
                        </div>
                        <div className="text-xs font-mono tabular-nums font-black text-slate-900 dark:text-white">
                          {result.percentages[t] || 0}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gráfico 2: Tríades Hornevianas (Movimento Social) e Harmônicas (Reação a Conflitos) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grupos Hornevianos */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Estilo Social · Grupos Hornevianos
            </div>
            <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Como Você Busca Atender Suas Necessidades
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Baseado em Karen Horney e Riso-Hudson: mostra se você se move com mais frequência por afirmação direta (3, 7, 8), alinhamento a deveres/pessoas (1, 2, 6) ou recolhimento analítico-emocional (4, 5, 9).
            </p>
          </div>

          <div className="space-y-3">
            {hornevianKeys.map((k) => {
              const g = HORNEVIAN_GROUPS_META[k];
              const pct = triads.hornevianPercentages[k];
              const isDom = k === triads.dominantHornevian;
              return (
                <div
                  key={k}
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isDom
                      ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        {g.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Tipos {g.types.join(', ')} · {g.axisLabel}
                      </div>
                    </div>
                    <span className="text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={pct}
                    accentColor={g.color}
                    ticks={[25, 50, 75]}
                    size="sm"
                  />
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Predominância Horneviana:</strong>{' '}
            {dominantHornevianMeta.summary}
          </div>
        </div>

        {/* Grupos Harmônicos */}
        <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Reação a Obstáculos · Grupos Harmônicos
            </div>
            <h4 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
              Como Você Lida com Frustração &amp; Conflitos
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Mostra o padrão de resposta emocional ativado quando algo não sai como planejado: reenquadramento positivo (2, 7, 9), objetividade técnica (1, 3, 5) ou confronto/reação intensa (4, 6, 8).
            </p>
          </div>

          <div className="space-y-3">
            {harmonicKeys.map((k) => {
              const g = HARMONIC_GROUPS_META[k];
              const pct = triads.harmonicPercentages[k];
              const isDom = k === triads.dominantHarmonic;
              return (
                <div
                  key={k}
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isDom
                      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-black text-slate-900 dark:text-white">
                        {g.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Tipos {g.types.join(', ')} · {g.axisLabel}
                      </div>
                    </div>
                    <span className="text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <StandardPrecisionRuler
                    value={pct}
                    accentColor={g.color}
                    ticks={[25, 50, 75]}
                    size="sm"
                  />
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Predominância Harmônica:</strong>{' '}
            {dominantHarmonicMeta.summary}
          </div>
        </div>
      </div>
    </div>
  );
};
