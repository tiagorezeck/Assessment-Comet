import React, { useEffect, useState } from 'react';
import {
  Download,
  FileCode2,
  FileStack,
  Loader2,
  LogOut,
  Maximize2,
  Minimize2,
  Moon,
  Printer,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { toggleGlobalReportTheme } from './useReportTheme';
import { CometBrandLogo } from '../CometBrandLogo';

export interface StandardReportTopBarProps {
  testName: string;
  subtitle?: string;
  isCompleteMode: boolean;
  onToggleCompleteMode: () => void;
  onPrint: () => void;
  onDownloadPdf?: () => void;
  onExportHtml?: () => void;
  isPreparingPrint?: boolean;
  isExportingPdf?: boolean;
  isExportingHtml?: boolean;
  exportProgress?: string;
  onRetake?: () => void;
  onClose?: () => void;
  headerRef?: React.RefObject<HTMLDivElement | null>;
}

export const StandardReportTopBar: React.FC<StandardReportTopBarProps> = ({
  testName,
  subtitle,
  isCompleteMode,
  onToggleCompleteMode,
  onPrint,
  onDownloadPdf,
  onExportHtml,
  isPreparingPrint = false,
  isExportingPdf = false,
  isExportingHtml = false,
  exportProgress,
  onRetake,
  onClose,
  headerRef,
}) => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  const handleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // ignore
    }
  };

  return (
    <div
      ref={headerRef}
      className="print:hidden bg-slate-900 border-b border-slate-800 text-white px-3 sm:px-5 py-2.5 sm:py-3 sticky top-0 z-50 shadow-xl flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-4 transition-colors w-full"
    >
      {/* Left: Logo + Title + Complete Mode & Print/PDF */}
      <div className="flex items-center gap-2 sm:gap-3 flex-wrap min-w-0 max-w-full">
        <CometBrandLogo
          variant="compact"
          tone="dark"
          className="h-7 sm:h-8 w-auto shrink-0"
        />
        <div className="hidden sm:block h-5 w-px bg-slate-700 shrink-0" />
        <div className="min-w-0 flex-1 sm:flex-initial">
          <h3 className="text-xs sm:text-sm font-black text-white tracking-wide truncate max-w-[180px] sm:max-w-[260px] lg:max-w-[360px]">
            {testName}
          </h3>
          <span className="text-[10px] text-slate-400 font-medium hidden sm:block truncate max-w-[260px] lg:max-w-[360px]">
            {isCompleteMode
              ? 'Relatório Completo · A4 Paisagem Contínuo'
              : subtitle || 'Relatório Psicométrico Individual'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 ml-0 lg:ml-3 flex-wrap">
          <button
            type="button"
            onClick={onToggleCompleteMode}
            title={isCompleteMode ? 'Voltar às Abas' : 'Relatório Completo'}
            className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold rounded-xl border shadow-2xs transition-colors cursor-pointer whitespace-nowrap ${
              isCompleteMode
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-800 hover:bg-slate-700 text-indigo-300 border-indigo-500/40'
            }`}
          >
            <FileStack className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{isCompleteMode ? 'Voltar às Abas' : 'Relatório Completo'}</span>
            <span className="sm:hidden">{isCompleteMode ? 'Abas' : 'Completo'}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={isPreparingPrint || isExportingPdf}
            title="Imprimir / Salvar PDF vetorial com todas as seções em sequência"
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-200 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPreparingPrint ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-300 shrink-0" />
            ) : (
              <Printer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span className="hidden sm:inline">{isPreparingPrint ? 'Preparando...' : 'Imprimir / PDF'}</span>
            <span className="sm:hidden">{isPreparingPrint ? '...' : 'Imprimir'}</span>
          </button>

          {onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isExportingPdf || isPreparingPrint}
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold rounded-lg border border-emerald-500/40 bg-emerald-600/90 hover:bg-emerald-600 disabled:opacity-60 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
              title="Baixar Relatório Completo contínuo em PDF sem divisões ou cortes"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {isExportingPdf ? exportProgress || 'Gerando...' : 'Baixar PDF'}
              </span>
              <span className="sm:hidden">
                {isExportingPdf ? '...' : 'PDF'}
              </span>
            </button>
          )}

          {onExportHtml && (
            <button
              type="button"
              onClick={onExportHtml}
              disabled={isExportingHtml || isExportingPdf || isPreparingPrint}
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold rounded-lg border border-sky-500/40 bg-sky-600/90 hover:bg-sky-600 disabled:opacity-60 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
              title="Salvar cópia offline vetorial em HTML (ideal para abrir e imprimir/salvar em PDF sem perda)"
            >
              {isExportingHtml ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <FileCode2 className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isExportingHtml ? 'Salvando...' : 'HTML'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Right: Refazer + Theme + Fullscreen + Sair */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
        {onRetake && (
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white shadow-md transition-colors cursor-pointer"
            title="Refazer Avaliação"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Refazer</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleGlobalReportTheme}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
          title="Alternar Tema Claro / Escuro"
          aria-label="Alternar Tema Claro / Escuro"
        >
          <Sun className="w-4 h-4 hidden dark:block text-amber-400" />
          <Moon className="w-4 h-4 block dark:hidden text-indigo-300" />
        </button>

        <button
          type="button"
          onClick={handleFullscreen}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer hidden sm:flex items-center justify-center"
          title={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
          aria-label={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
            title="Sair do Relatório"
          >
            <LogOut className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        )}
      </div>
    </div>
  );
};
