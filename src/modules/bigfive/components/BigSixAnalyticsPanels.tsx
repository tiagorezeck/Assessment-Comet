import React, { useState } from 'react';
import { BigFiveResult, DomainResult } from '../types/bigfive';
import { DOMAINS_META } from '../data/bigfiveData';
import {
  BigSixMetatrait,
  RankedFacetItem,
  computeBigSixMetatraits,
  getAllFacetsRanked,
} from '../utils/metatraits';
import { StandardPrecisionRuler } from '../../../components/report-standard';

export const DomainFacetsBarChart: React.FC<{ domain: DomainResult }> = ({ domain }) => {
  const meta = DOMAINS_META[domain.domain];
  return (
    <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Gráfico Comparativo das {domain.facets.length} Facetas de {domain.title}
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Comparação interna entre os traços que compõem sua nota de {domain.percentage}% (faixa neutra entre 40% e 60%)
          </p>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          Média do Fator: {domain.percentage}%
        </span>
      </div>

      <div className="space-y-2.5 pt-1">
        {domain.facets.map((facet) => (
          <div key={facet.facet} className="grid grid-cols-12 items-center gap-3">
            <div className="col-span-5 sm:col-span-4 text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              #{facet.facet} {facet.title}
            </div>
            <div className="col-span-5 sm:col-span-6">
              <StandardPrecisionRuler
                value={facet.percentage}
                accentColor={meta.color}
                ticks={[40, 60]}
                benchmarkPercent={domain.percentage}
                benchmarkTitle={`Média do fator ${domain.title} (${domain.percentage}%)`}
                size="sm"
              />
            </div>
            <div className="col-span-2 text-right font-mono tabular-nums text-xs font-bold text-slate-900 dark:text-white">
              {facet.percentage}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BigSixMetatraitsCard: React.FC<{ results: BigFiveResult }> = ({ results }) => {
  const metatraits: BigSixMetatrait[] = computeBigSixMetatraits(results);
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs space-y-5 transition-colors">
      <div>
        <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
          Síntese Cruzada dos Fatores (Big Five &amp; HEXACO)
        </span>
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
          Metatraços Superiores: Como Seus Fatores Trabalham Juntos
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          Na psicometria contemporânea (Digman, DeYoung e Ashton &amp; Lee), os fatores isolados se organizam em eixos amplos de adaptação emocional, abertura à mudança e coerência ética.
        </p>
      </div>

      <div className={`grid grid-cols-1 ${metatraits.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-4`}>
        {metatraits.map((mt) => (
          <div
            key={mt.id}
            className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 block">
                  {mt.scientificOrigin}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  {mt.title}
                </h4>
              </div>
              <div className="text-right tabular-nums shrink-0">
                <span className="text-lg font-black" style={{ color: mt.color }}>
                  {mt.percentage}%
                </span>
                <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                  {mt.levelLabel}
                </span>
              </div>
            </div>

            <StandardPrecisionRuler
              value={mt.percentage}
              accentColor={mt.color}
              ticks={[40, 60]}
              size="sm"
            />

            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Composição: {mt.formulaLabel}
            </p>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {mt.explanation}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BigSixFacetRankingCard: React.FC<{
  results: BigFiveResult;
  isCompleteMode?: boolean;
  onJumpToDomain?: (domain: DomainResult['domain']) => void;
}> = ({ results, isCompleteMode = false, onJumpToDomain }) => {
  const [showFullRanking, setShowFullRanking] = useState(false);
  const ranked: RankedFacetItem[] = getAllFacetsRanked(results);
  const topSix = ranked.slice(0, 6);
  const bottomSix = [...ranked].reverse().slice(0, 6);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 sm:p-8 shadow-xs space-y-6 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
            Panorama Completo das {ranked.length} Sub-Facetas
          </span>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
            Picos Comportamentais vs. Pontos Mais Discretos
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Visão direta das {ranked.length} características específicas avaliadas no seu perfil, sem precisar abrir aba por aba
          </p>
        </div>

        {!isCompleteMode && (
          <button
            type="button"
            onClick={() => setShowFullRanking((v) => !v)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition cursor-pointer shrink-0 whitespace-nowrap"
          >
            {showFullRanking
              ? `Ocultar Lista Completa (${ranked.length})`
              : `Ver Ranking Completo (${ranked.length} Facetas)`}
          </button>
        )}
      </div>

      {/* Top 6 vs Bottom 6 side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 6 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              6 Facetas Mais Intensas do Seu Perfil
            </h4>
            <span className="text-[11px] text-slate-400 font-mono">Maiores Pontuações</span>
          </div>
          <div className="space-y-2.5">
            {topSix.map((item, idx) => (
              <div
                key={`${item.domain}-${item.facetNumber}`}
                onClick={() => !isCompleteMode && onJumpToDomain?.(item.domain)}
                className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1.5 ${
                  !isCompleteMode && onJumpToDomain ? 'cursor-pointer hover:border-emerald-300 dark:hover:border-emerald-700' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.domainColor }}
                    />
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                      ({item.domain})
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-extrabold text-emerald-700 dark:text-emerald-400 shrink-0">
                    {item.percentage}%
                  </span>
                </div>
                <StandardPrecisionRuler
                  value={item.percentage}
                  accentColor={item.domainColor}
                  ticks={[40, 60]}
                  size="sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Bottom 6 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-400">
              6 Facetas Mais Discretas / Menos Acionadas
            </h4>
            <span className="text-[11px] text-slate-400 font-mono">Menores Pontuações</span>
          </div>
          <div className="space-y-2.5">
            {bottomSix.map((item, idx) => (
              <div
                key={`${item.domain}-${item.facetNumber}`}
                onClick={() => !isCompleteMode && onJumpToDomain?.(item.domain)}
                className={`p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1.5 ${
                  !isCompleteMode && onJumpToDomain ? 'cursor-pointer hover:border-amber-300 dark:hover:border-amber-700' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                      #{ranked.length - idx}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.domainColor }}
                    />
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
                      ({item.domain})
                    </span>
                  </div>
                  <span className="font-mono tabular-nums font-extrabold text-amber-700 dark:text-amber-400 shrink-0">
                    {item.percentage}%
                  </span>
                </div>
                <StandardPrecisionRuler
                  value={item.percentage}
                  accentColor={item.domainColor}
                  ticks={[40, 60]}
                  size="sm"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ranking Completo das 34 Facetas (expandido no Completo ou via clique) */}
      {(isCompleteMode || showFullRanking) && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Mapa Completo Ordenado ({ranked.length} de {ranked.length} Facetas)
            </h4>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Baixo (&lt;40%) · Médio (40–60%) · Alto (&gt;60%)
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ranked.map((item, idx) => (
              <div
                key={`all-${item.domain}-${item.facetNumber}`}
                onClick={() => !isCompleteMode && onJumpToDomain?.(item.domain)}
                className={`p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-1.5 ${
                  !isCompleteMode && onJumpToDomain ? 'cursor-pointer hover:border-violet-400' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-mono text-slate-400 tabular-nums w-5">
                      {idx + 1}.
                    </span>
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.domainColor }}
                    />
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {item.title}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-bold text-slate-800 dark:text-slate-200 shrink-0">
                    {item.percentage}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.percentage}%`, backgroundColor: item.domainColor }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{item.domainTitle}</span>
                  <span>
                    {item.scoreText === 'high' ? 'Alto' : item.scoreText === 'low' ? 'Baixo' : 'Médio'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
