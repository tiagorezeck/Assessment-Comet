import React, { useMemo, useState } from 'react';
import {
  DONS_GROUPS,
  DONS_METADATA,
  type DomCode,
} from '../data/donsEspirituaisData';
import type { DonsGiftScore } from '../engine/donsEspirituaisScoring';

interface DonsRankingChartProps {
  gifts: DonsGiftScore[];
  topGifts: DonsGiftScore[];
  topScore: number;
  highlightedGifts: DonsGiftScore[];
  highlightMode: 'above_80' | 'top_5';
  highlightRuleLabel: string;
  tieNote?: string;
  isCompleteMode?: boolean;
}

type ViewMode = 'geral' | 'categoria';

const SCALE_TICKS = [0, 3, 6, 9, 12, 15];
const REFERENCE_SCORE = 12; // 80% de 15 pontos (critério existente no instrumento)
const REFERENCE_PCT = (REFERENCE_SCORE / 15) * 100;

export const DonsRankingChart: React.FC<DonsRankingChartProps> = ({
  gifts,
  topGifts,
  topScore,
  highlightedGifts,
  highlightMode,
  highlightRuleLabel,
  tieNote,
  isCompleteMode = false,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('geral');

  const highlightedCodes = useMemo(
    () => new Set<DomCode>(highlightedGifts.map((g) => g.code)),
    [highlightedGifts]
  );

  // Ordenação determinística da maior para a menor pontuação (preservando empates já calculados)
  const sortedGifts = useMemo(
    () => [...gifts].sort((a, b) => b.rawScore - a.rawScore || a.code.localeCompare(b.code)),
    [gifts]
  );

  // Agrupamento preservando exatamente a associação bíblica existente em DONS_GROUPS
  const groupedGifts = useMemo(() => {
    const byCode = new Map<DomCode, DonsGiftScore>();
    sortedGifts.forEach((g) => byCode.set(g.code, g));

    return DONS_GROUPS.map((group) => ({
      ...group,
      items: group.giftCodes
        .map((code) => byCode.get(code))
        .filter((item): item is DonsGiftScore => Boolean(item))
        .sort((a, b) => b.rawScore - a.rawScore || a.code.localeCompare(b.code)),
    }));
  }, [sortedGifts]);

  const topGiftLabel = useMemo(() => {
    if (topGifts.length === 0) return '—';
    if (topGifts.length === 1) return topGifts[0].name;
    if (topGifts.length === 2) return `${topGifts[0].name} e ${topGifts[1].name}`;
    return `${topGifts[0].name} +${topGifts.length - 1}`;
  }, [topGifts]);

  const topGiftSublabel = useMemo(() => {
    if (topGifts.length === 0) return '';
    if (topGifts.length === 1) return topGifts[0].percentageFormatted;
    return `${topGifts.length} empatados · ${topGifts[0].percentageFormatted}`;
  }, [topGifts]);

  const renderBarRow = (gift: DonsGiftScore) => {
    const isHighlighted = highlightedCodes.has(gift.code);
    const widthPct = Math.max(0, Math.min(100, (gift.rawScore / 15) * 100));

    return (
      <div
        key={gift.code}
        className="group grid grid-cols-1 sm:grid-cols-[minmax(175px,235px)_1fr_64px] items-center gap-y-1.5 sm:gap-x-4 py-2 sm:py-1.5 transition-colors duration-200 rounded-lg sm:px-2 hover:bg-slate-50/90 dark:hover:bg-zinc-900/70"
      >
        {/* Posição + Nome do dom + pontuação inline no mobile */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-6 text-right font-mono text-[11px] tabular-nums shrink-0 ${
                isHighlighted
                  ? 'font-bold text-[#F26522]'
                  : 'font-medium text-slate-400 dark:text-zinc-500'
              }`}
            >
              {gift.rank}º
            </span>
            <span
              className={`text-[13px] leading-snug break-words ${
                isHighlighted
                  ? 'font-bold text-slate-900 dark:text-white'
                  : 'font-medium text-slate-700 dark:text-zinc-300'
              }`}
              title={`${gift.name}${gift.isTied ? ' (empate)' : ''} — ${gift.rawScore}/15 (${gift.percentageFormatted})`}
            >
              {gift.name}
            </span>
          </div>

          {/* Valor numérico visível no mobile */}
          <span
            className={`sm:hidden font-mono text-xs tabular-nums shrink-0 ${
              isHighlighted
                ? 'font-bold text-[#F26522]'
                : 'font-semibold text-slate-600 dark:text-zinc-400'
            }`}
          >
            {gift.rawScore}/15
          </span>
        </div>

        {/* Barra horizontal (escala 0 a 15) */}
        <div className="relative h-3.5 sm:h-4 w-full rounded-full bg-slate-100 dark:bg-zinc-800/85 overflow-visible">
          {/* Linhas de referência verticais muito discretas */}
          {SCALE_TICKS.slice(1, -1).map((tick) => {
            const leftPct = (tick / 15) * 100;
            const isRef = tick === REFERENCE_SCORE;
            return (
              <span
                key={tick}
                aria-hidden="true"
                style={{ left: `${leftPct}%` }}
                className={
                  isRef
                    ? 'pointer-events-none absolute -top-1 -bottom-1 border-l border-dashed border-[#F26522]/65 dark:border-[#F26522]/70 z-10'
                    : 'pointer-events-none absolute top-0 bottom-0 border-l border-slate-200/80 dark:border-zinc-700/50'
                }
              />
            );
          })}

          {/* Barra de preenchimento */}
          <div
            style={{ width: `${widthPct}%` }}
            className={`relative h-full rounded-full transition-all duration-500 ease-out ${
              isHighlighted
                ? 'bg-[#F26522]'
                : 'bg-slate-400/85 dark:bg-zinc-500/80 group-hover:bg-slate-500 dark:group-hover:bg-zinc-400'
            }`}
          />
        </div>

        {/* Valor numérico X/15 no desktop/tablet */}
        <div className="hidden sm:flex items-center justify-end gap-1 shrink-0">
          <span
            className={`font-mono text-xs tabular-nums ${
              isHighlighted
                ? 'font-bold text-[#F26522]'
                : 'font-semibold text-slate-600 dark:text-zinc-400'
            }`}
          >
            {gift.rawScore}/15
          </span>
        </div>
      </div>
    );
  };

  const renderScaleAxis = () => (
    <div className="hidden sm:grid sm:grid-cols-[minmax(175px,235px)_1fr_64px] items-center gap-x-4 pt-2 mt-1 border-t border-slate-100 dark:border-zinc-800/80 sm:px-2">
      <div />
      <div className="relative h-4">
        {SCALE_TICKS.map((tick) => {
          const leftPct = (tick / 15) * 100;
          const isRef = tick === REFERENCE_SCORE;
          const transformClass =
            tick === 0
              ? 'translate-x-0'
              : tick === 15
              ? '-translate-x-full'
              : '-translate-x-1/2';
          return (
            <span
              key={tick}
              style={{ left: `${leftPct}%` }}
              className={`absolute top-0 ${transformClass} font-mono text-[10.5px] tabular-nums ${
                isRef
                  ? 'font-bold text-[#F26522]'
                  : 'text-slate-400 dark:text-zinc-500'
              }`}
            >
              {tick}
            </span>
          );
        })}
      </div>
      <div />
    </div>
  );

  const renderGeneralRanking = () => (
    <div>
      {/* Legenda discreta da linha de referência */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-2 border-b border-slate-100 dark:border-zinc-800/80 text-[11px] text-slate-500 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F26522]" />
            {highlightMode === 'above_80' ? 'Faixa de destaque (> 80%)' : 'Top 5 em pontuação'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400/85 dark:bg-zinc-500/80" />
            Demais dons
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-[#F26522]/80" />
          Referência: 12/15 (80%)
        </span>
      </div>

      {/* Cabeçalho sutil da referência no topo da área de barras */}
      <div className="hidden sm:grid sm:grid-cols-[minmax(175px,235px)_1fr_64px] items-end gap-x-4 pb-1 sm:px-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
          Ranking · Dom
        </div>
        <div className="relative h-3.5">
          <span
            style={{ left: `${REFERENCE_PCT}%` }}
            className="absolute bottom-0 -translate-x-1/2 text-[10px] font-semibold text-[#F26522] whitespace-nowrap"
          >
            80%
          </span>
        </div>
        <div className="text-right text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
          Escore
        </div>
      </div>

      <div className="divide-y divide-slate-100/80 dark:divide-zinc-900 sm:divide-y-0 space-y-0 sm:space-y-1">
        {sortedGifts.map(renderBarRow)}
      </div>

      {renderScaleAxis()}
    </div>
  );

  const renderByCategory = () => (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800/80 text-[11px] text-slate-500 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F26522]" />
            {highlightMode === 'above_80' ? 'Faixa de destaque (> 80%)' : 'Top 5 em pontuação'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400/85 dark:bg-zinc-500/80" />
            Demais dons
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 border-t border-dashed border-[#F26522]/80" />
          Referência: 12/15 (80%)
        </span>
      </div>

      {groupedGifts.map((group, idx) => (
        <div key={group.id} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-slate-200/70 dark:border-zinc-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200 leading-snug">
              {idx + 1}. {group.title}{' '}
              <span className="font-normal normal-case tracking-normal text-slate-500 dark:text-zinc-400">
                — {group.foundation}
              </span>
            </h4>
            <span className="font-mono text-[11px] text-slate-400 dark:text-zinc-500 shrink-0">
              {group.items.length} dons
            </span>
          </div>
          <div className="space-y-0 sm:space-y-1">
            {group.items.map(renderBarRow)}
          </div>
        </div>
      ))}

      {renderScaleAxis()}
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Painel Principal: Resumo Superior + Gráfico Horizontal dos 20 Dons */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-[#0f1115] p-5 sm:p-6 space-y-5 shadow-xs">
        {/* Cabeçalho + Alternância de Visualização */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white">
              1. Pontuação Individual dos 20 Dons
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Escala de 0 a 15 pontos · {highlightRuleLabel}
            </p>
          </div>

          {!isCompleteMode && (
            <div
              role="tablist"
              aria-label="Modo de visualização do ranking"
              className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800 self-start md:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'geral'}
                onClick={() => setViewMode('geral')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  viewMode === 'geral'
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
                }`}
              >
                Ranking Geral (20)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'categoria'}
                onClick={() => setViewMode('categoria')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  viewMode === 'categoria'
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
                }`}
              >
                Por Categoria
              </button>
            </div>
          )}
        </div>

        {/* Resumo Superior Compacto dos Resultados */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/75 px-4 py-3 border border-slate-100 dark:border-zinc-800/80">
            <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Dons na faixa de destaque
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold tabular-nums text-[#F26522]">
                {highlightedGifts.length}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                {highlightMode === 'above_80' ? 'acima de 80%' : 'maiores pontuações'}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/75 px-4 py-3 border border-slate-100 dark:border-zinc-800/80">
            <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Maior pontuação alcançada
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {topScore}/15
              </span>
              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                {topGifts[0]?.percentageFormatted ?? '—'}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-zinc-900/75 px-4 py-3 border border-slate-100 dark:border-zinc-800/80">
            <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
              Dom com maior pontuação
            </div>
            <div className="mt-1 flex flex-col">
              <span
                className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white leading-snug break-words"
                title={topGifts.map((g) => g.name).join(', ')}
              >
                {topGiftLabel}
              </span>
              {topGiftSublabel && (
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {topGiftSublabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Visualização do Gráfico */}
        {isCompleteMode ? (
          <div className="space-y-8">
            {renderGeneralRanking()}
            <div className="pt-2 border-t border-slate-200/70 dark:border-zinc-800">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300 mb-3">
                Organização por Categorias Bíblicas
              </div>
              {renderByCategory()}
            </div>
          </div>
        ) : viewMode === 'geral' ? (
          renderGeneralRanking()
        ) : (
          renderByCategory()
        )}

        {tieNote && (
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
            {tieNote}
          </p>
        )}
      </div>

      {/* Destaques do Perfil */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-[#0f1115] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-100 dark:border-zinc-800/80">
          <h4 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white">
            Destaques do Perfil
          </h4>
          <span className="text-[11px] text-slate-500 dark:text-zinc-400">
            {highlightMode === 'above_80'
              ? `${highlightedGifts.length} ${highlightedGifts.length === 1 ? 'dom acima' : 'dons acima'} de 80%`
              : `${highlightedGifts.length} maiores pontuações`}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-zinc-800/80">
          {highlightedGifts.map((gift) => {
            const meta = DONS_METADATA[gift.code];
            return (
              <div key={gift.code} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#F26522] shrink-0" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {gift.rank}º {gift.name}
                      {gift.isTied ? ' (empate)' : ''}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                      · {gift.groupName.split(' (')[0]}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums text-[#F26522] shrink-0">
                    {gift.rawScore}/15 · {gift.percentageFormatted}
                  </span>
                </div>
                <p className="text-xs sm:text-[13px] text-slate-600 dark:text-zinc-300 leading-relaxed pl-4">
                  {meta.definition}
                </p>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] sm:text-xs text-slate-500 dark:text-zinc-400 leading-relaxed pt-3 border-t border-slate-100 dark:border-zinc-800/80">
          Uma pontuação elevada isolada não confirma definitivamente a manifestação de um dom nem equivale a maturidade espiritual. Use estes resultados como ponto de partida para oração, estudo bíblico e discernimento junto à liderança local.
        </p>
      </div>
    </div>
  );
};
