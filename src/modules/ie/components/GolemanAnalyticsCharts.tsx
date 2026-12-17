import React from 'react';
import { GolemanMetaAnalysis } from '../data/golemanFramework';
import { getBandMetadata } from '../utils/scoring';

interface GolemanAnalyticsChartsProps {
  analytics: GolemanMetaAnalysis;
}

const LIKERT_COLORS: Array<{ value: 1 | 2 | 3 | 4 | 5; label: string; color: string }> = [
  { value: 1, label: '1 · Nunca', color: '#F43F5E' },
  { value: 2, label: '2 · Raramente', color: '#F59E0B' },
  { value: 3, label: '3 · Às vezes', color: '#94A3B8' },
  { value: 4, label: '4 · Frequentemente', color: '#0EA5E9' },
  { value: 5, label: '5 · Sempre', color: '#10B981' },
];

export const GolemanAnalyticsCharts: React.FC<GolemanAnalyticsChartsProps> = ({ analytics }) => {
  const hasResponses = analytics.responseDistribution.some((d) => d.totalAnswered > 0);
  const maxAbsDev = Math.max(
    4,
    ...analytics.deviations.map((d) => Math.abs(d.diffFromMean))
  );

  return (
    <div className="space-y-6">
      {/* 1. Explicação Direta de Cada Uma das 5 Áreas de Daniel Goleman */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Explicação Individual das 5 Áreas · Modelo de Daniel Goleman
            </span>
            <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              O que Cada Área Mede e o que Seu Resultado Mostra
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Cada uma das cinco áreas abaixo corresponde a 8 afirmações do questionário (escala de 8 a 40 pontos), permitindo identificar com clareza onde sua Inteligência Emocional já opera com firmeza e onde há maior espaço de evolução.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            Média geral: <strong className="text-slate-900 dark:text-white">{analytics.overallMeanScore.toFixed(1)}/40</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5">
          {analytics.fiveAreasComparison.map((area) => {
            const bandMeta = getBandMetadata(area.classification);
            const isPessoal = area.group === 'pessoal';
            return (
              <div
                key={area.dimensionId}
                className="p-4 sm:p-5 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/90 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                      <span className={isPessoal ? 'text-rose-600 dark:text-rose-400' : 'text-sky-600 dark:text-sky-400'}>
                        {area.groupLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{area.questionRange}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">Ranking #{area.rank}</span>
                    </div>
                    <h5 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {area.order}. {area.name}
                    </h5>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className={`text-xs px-2.5 py-0.5 rounded-md border font-semibold ${bandMeta.badgeBg}`}>
                      {area.classification}
                    </span>
                    <span className="text-sm sm:text-base font-black font-mono text-slate-900 dark:text-white tabular-nums">
                      {area.score}/40 <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">({area.percentage}%)</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-slate-200/70 dark:border-slate-700/60 text-xs leading-relaxed">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      O que o teste mede nesta área:
                    </span>
                    <p className="text-slate-600 dark:text-slate-300">{area.whatItMeasures}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic mt-1">
                      Pergunta-chave: “{area.coreQuestion}”
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      Leitura do seu resultado ({area.score}/40):
                    </span>
                    <p className="text-slate-600 dark:text-slate-300">{area.resultExplanation}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Competência Pessoal vs. Competência Social + 3. Desvio em Relação à Média */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico: Competência Pessoal x Competência Social */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Competência Pessoal × Competência Social
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Os dois grandes eixos estruturais da Inteligência Emocional de Daniel Goleman
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
              Dif. {analytics.balanceGapPts > 0 ? `+${analytics.balanceGapPts}` : analytics.balanceGapPts} pts
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            {/* Competência Pessoal */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Competência Pessoal (Domínio de Si)
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Autoconsciência + Autogestão (Gestão das Emoções) + Automotivação
                  </span>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <span className="text-base font-black text-rose-600 dark:text-rose-400">
                    {analytics.personalAvgScore.toFixed(1)}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400"> / 40 ({analytics.personalPct}%)</span>
                </div>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-rose-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, analytics.personalAvgNormalized)}%` }}
                />
              </div>
            </div>

            {/* Competência Social */}
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">
                    Competência Social (Gestão de Relações)
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Empatia + Habilidades Sociais
                  </span>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <span className="text-base font-black text-sky-600 dark:text-sky-400">
                    {analytics.socialAvgScore.toFixed(1)}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400"> / 40 ({analytics.socialPct}%)</span>
                </div>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full rounded-full bg-sky-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, analytics.socialAvgNormalized)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Leitura metodológica: </strong>
            {analytics.narrative}
          </div>
        </div>

        {/* Gráfico: Desvio vs Média Pessoal nos 5 Pilares */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Equilíbrio Entre os 5 Pilares (Desvio da Sua Média)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sua média pessoal nos 5 pilares é{' '}
                <strong className="text-slate-800 dark:text-slate-200 tabular-nums">
                  {analytics.overallMeanScore.toFixed(1)}/40
                </strong>
              </p>
            </div>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
              Picos vs. Lacunas
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {analytics.deviations.map((item) => {
              const isPositive = item.diffFromMean >= 0;
              const widthPct = Math.min(48, (Math.abs(item.diffFromMean) / maxAbsDev) * 48);
              return (
                <div key={item.dimensionId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {item.shortName}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({item.group === 'pessoal' ? 'Pessoal' : 'Social'})
                      </span>
                    </span>
                    <span
                      className={`font-mono font-bold tabular-nums shrink-0 ${
                        item.diffFromMean > 0.5
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : item.diffFromMean < -0.5
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.score}/40 ({item.diffFromMean > 0 ? `+${item.diffFromMean}` : item.diffFromMean})
                    </span>
                  </div>

                  {/* Diverging bar from center (50%) */}
                  <div className="relative h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-400 dark:bg-slate-600 z-10" />
                    <div
                      className={`absolute top-0 bottom-0 transition-all duration-500 ${
                        isPositive ? 'bg-emerald-500 rounded-r-full' : 'bg-amber-500 rounded-l-full'
                      }`}
                      style={{
                        left: isPositive ? '50%' : `${50 - widthPct}%`,
                        width: `${Math.max(2, widthPct)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Como interpretar: </strong>
            Barras verdes à direita mostram competências acima da sua linha base que funcionam como apoio natural. Barras em âmbar à esquerda indicam áreas que tendem a ser acionadas por último sob pressão.
          </div>
        </div>
      </div>

      {/* 4. Distribuição das 40 Respostas por Frequência (1 a 5) */}
      {hasResponses && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Consistência Comportamental por Frequência (40 Questões)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Proporção real de marcações de “Nunca (1)” a “Sempre (5)” em cada uma das 5 dimensões
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300">
              {LIKERT_COLORS.map((opt) => (
                <span key={opt.value} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-sm inline-block"
                    style={{ backgroundColor: opt.color }}
                  />
                  <span>{opt.label}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {analytics.responseDistribution.map((row) => {
              const total = row.totalAnswered || 8;
              return (
                <div key={row.dimensionId} className="grid grid-cols-12 items-center gap-3">
                  <div className="col-span-12 sm:col-span-3 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {row.shortName}
                  </div>
                  <div className="col-span-9 sm:col-span-7 flex h-4 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
                    {LIKERT_COLORS.map((opt) => {
                      const count = row.counts[opt.value];
                      if (!count) return null;
                      const pct = (count / total) * 100;
                      return (
                        <div
                          key={opt.value}
                          style={{ width: `${pct}%`, backgroundColor: opt.color }}
                          title={`${row.shortName}: ${count} de ${total} itens em "${opt.label}"`}
                          className="h-full flex items-center justify-center text-[10px] font-bold text-white tabular-nums"
                        >
                          {count}
                        </div>
                      );
                    })}
                  </div>
                  <div className="col-span-3 sm:col-span-2 text-right text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {row.counts[4] + row.counts[5]}/{total} altos
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
