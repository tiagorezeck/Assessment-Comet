import React, { useEffect, useState } from 'react';
import {
  Download,
  FileStack,
  Loader2,
  LogOut,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { toggleGlobalReportTheme } from './useReportTheme';
import { CometBrandLogo } from '../CometBrandLogo';
import { resolveTestIconUrl } from '../../config/testIcons';

export interface StandardReportTopBarProps {
  testId?: string;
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
  testId,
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
      className="print:hidden bg-slate-900 border-b border-slate-800 text-white px-3 sm:px-5 py-2.5 lg:py-0 lg:h-[60px] relative lg:sticky lg:top-0 z-50 shadow-xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 lg:gap-3 mb-4 transition-colors w-full"
    >
      {/* Row 1: Logo + Icon + Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <CometBrandLogo
          variant="compact"
          tone="dark"
          className="h-7 sm:h-8 w-auto shrink-0"
        />
        <div className="hidden sm:block h-5 w-px bg-slate-700 shrink-0" />
        {(() => {
          const testIconUrl = resolveTestIconUrl(testId, testName);
          return testIconUrl ? (
            <img
              src={testIconUrl}
              alt={testName}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-contain shrink-0 bg-slate-950/60 ring-1 ring-white/15 p-0.5"
            />
          ) : null;
        })()}
        <div className="min-w-0 flex-1">
          <h3 className="text-xs sm:text-sm font-black text-white tracking-wide truncate max-w-full lg:max-w-[340px]">
            {testName}
          </h3>
          <span className="text-[10px] text-slate-400 font-medium hidden sm:block truncate max-w-full lg:max-w-[340px]">
            {isCompleteMode
              ? 'Relatório Completo · A4 Paisagem Contínuo'
              : subtitle || 'Relatório Psicométrico Individual'}
          </span>
        </div>
      </div>

      {/* Row 2: All action buttons in one clean horizontal row */}
      <div className="flex items-center justify-between lg:justify-end gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleCompleteMode}
            title={isCompleteMode ? 'Voltar às Abas' : 'Relatório Completo'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] sm:text-xs font-bold rounded-xl border shadow-2xs transition-colors cursor-pointer whitespace-nowrap ${
              isCompleteMode
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'bg-slate-800 hover:bg-slate-700 text-indigo-300 border-indigo-500/40'
            }`}
          >
            <FileStack className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{isCompleteMode ? 'Voltar às Abas' : 'Relatório Completo'}</span>
            <span className="sm:hidden">{isCompleteMode ? 'Abas' : 'Completo'}</span>
          </button>

          {onExportHtml && (
            <button
              type="button"
              onClick={onExportHtml}
              disabled={isExportingHtml || isExportingPdf || isPreparingPrint}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-xl border border-sky-500/40 bg-sky-600/90 hover:bg-sky-600 disabled:opacity-60 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
              title="Baixar relatório interativo em slides 16:9 (offline, tela cheia, setas e gráficos clicáveis)"
            >
              {isExportingHtml ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">{isExportingHtml ? 'Gerando...' : 'Baixar Relatório'}</span>
              <span className="sm:hidden">{isExportingHtml ? '...' : 'Baixar'}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onRetake && (
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white shadow-md transition-colors cursor-pointer whitespace-nowrap"
              title="Refazer Avaliação"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Refazer</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleGlobalReportTheme}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer shrink-0"
            title="Alternar Tema Claro / Escuro"
            aria-label="Alternar Tema Claro / Escuro"
          >
            <Sun className="w-4 h-4 hidden dark:block text-amber-400" />
            <Moon className="w-4 h-4 block dark:hidden text-indigo-300" />
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer hidden sm:flex items-center justify-center shrink-0"
            title={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
            aria-label={isFullscreen ? 'Sair da Tela Cheia' : 'Tela Cheia'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              title="Sair do Relatório"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
