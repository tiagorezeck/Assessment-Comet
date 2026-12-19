import React from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { ReportCenterEntry, padTwo } from './reportCenterUtils';

interface ReportCenterNavBarProps {
  currentEntry: ReportCenterEntry;
  currentIndex: number; // 0-based
  totalCount: number;
  onBackToSummary: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const ReportCenterNavBar: React.FC<ReportCenterNavBarProps> = ({
  currentEntry,
  currentIndex,
  totalCount,
  onBackToSummary,
  onPrev,
  onNext,
}) => {
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < totalCount - 1;
  const counterLabel = `RELATÓRIO ${padTwo(currentIndex + 1)}/${padTwo(totalCount)}`;

  return (
    <div
      role="navigation"
      aria-label="Navegação integrada da Central de Relatórios"
      className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-[62] w-[calc(100%-1.5rem)] max-w-2xl print:hidden pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center justify-between gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-2xl bg-slate-900/95 dark:bg-slate-900/95 text-white border border-white/15 shadow-2xl backdrop-blur-md">
        {/* Botão Voltar ao Sumário */}
        <button
          type="button"
          onClick={onBackToSummary}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 active:scale-[0.98] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white transition-all cursor-pointer shrink-0 whitespace-nowrap"
          title="Voltar ao sumário preservando área e posição"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span>SUMÁRIO</span>
        </button>

        {/* Indicador Dinâmico Central */}
        <div
          className="flex flex-col items-center justify-center min-w-0 px-1 text-center"
          title={`${currentEntry.dimensionTitle} · ${currentEntry.officialFullName}`}
        >
          <span className="text-[11px] sm:text-xs font-black tracking-wider text-[#F26522] font-mono tabular-nums whitespace-nowrap">
            {counterLabel}
          </span>
          <span className="hidden sm:block text-[10px] text-white/70 truncate max-w-[230px]">
            {currentEntry.dimensionTitle} · {currentEntry.primaryName}
          </span>
        </div>

        {/* Botões Anterior / Próximo */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrev}
            disabled={!canPrev}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 disabled:cursor-not-allowed active:scale-[0.98] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white transition-all cursor-pointer whitespace-nowrap"
            title="Relatório anterior"
          >
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xs:inline sm:inline">ANTERIOR</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={!canNext}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-2 rounded-xl bg-[#F26522] hover:bg-[#dc5618] disabled:opacity-35 disabled:hover:bg-[#F26522] disabled:cursor-not-allowed active:scale-[0.98] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white transition-all cursor-pointer whitespace-nowrap shadow-xs"
            title="Próximo relatório"
          >
            <span className="hidden xs:inline sm:inline">PRÓXIMO</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
