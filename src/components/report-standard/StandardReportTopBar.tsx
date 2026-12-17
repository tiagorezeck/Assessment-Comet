import React, { useEffect, useState } from 'react';
import {
  Download,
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
  isExportingPdf?: boolean;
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
  isExportingPdf = false,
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
      className="print:hidden bg-slate-900 border-b border-slate-800 text-white px-4 sm:px-6 py-3.5 sticky top-0 z-50 shadow-xl flex flex-wrap items-center justify-between gap-3 mb-5 transition-colors w-full"
    >
      {/* Left: Logo + Title + Complete Mode & Print/PDF */}
      <div className="flex items-center gap-3 flex-wrap min-w-0">
        <CometBrandLogo
          variant="compact"
          tone="dark"
          className="h-8 sm:h-9 w-auto shrink-0"
        />
        <div className="hidden sm:block h-5 w-px bg-slate-700 shrink-0" />
        <div className="min-w-0">
          <h3 className="text-xs sm:text-sm font-black text-white tracking-wide truncate max-w-[260px] sm:max-w-[380px]">
            {testName}
          </h3>
          <span className="text-[10px] text-slate-400 font-medium block truncate">
            {isCompleteMode
              ? 'Relatório Completo · A4 Paisagem Contínuo'
              : subtitle || 'Relatório Psicométrico Individual'}
          </span>
        </div>

        <div className="flex items-center gap-2 ml-0 md:ml-4 flex-wrap">
          <button
            type="button"
            onClick={onToggleCompleteMode}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-xl border shadow-2xs transition-colors cursor-pointer whitespace-nowrap ${
              isCompleteMode
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-800 hover:bg-slate-700 text-indigo-300 border-indigo-500/40'
            }`}
          >
            <FileStack className="w-3.5 h-3.5 shrink-0" />
            <span>{isCompleteMode ? 'Voltar às Abas' : 'Relatório Completo'}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Imprimir / PDF</span>
          </button>

          {isCompleteMode && onDownloadPdf && (
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg border border-emerald-500/40 bg-emerald-600/90 hover:bg-emerald-600 disabled:opacity-60 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
              title="Baixar Relatório Completo Consolidado em PDF"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isExportingPdf ? exportProgress || 'Gerando PDF...' : 'Baixar PDF'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Right: Refazer + Theme + Fullscreen + Sair */}
      <div className="flex items-center gap-2 shrink-0">
        {onRetake && (
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white shadow-md transition-colors cursor-pointer"
            title="Refazer Avaliação"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refazer</span>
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
