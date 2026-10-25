import React from 'react';
import { FONT, SANS } from '../../data/discData';

export interface A4PageWrapperProps {
  pageNumber?: number;
  totalPages?: number;
  areaName?: string;
  testName?: string;
  participantName?: string;
  hideHeaderFooter?: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export const A4PageWrapper: React.FC<A4PageWrapperProps> = ({
  pageNumber,
  totalPages,
  areaName,
  testName,
  participantName,
  hideHeaderFooter = false,
  id,
  className = '',
  children,
}) => {
  return (
    <div
      id={id}
      style={{ fontFamily: SANS }}
      className={`a4-page w-full max-w-[210mm] min-h-[297mm] mx-auto bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 md:p-10 mb-8 print:mb-0 print:p-8 print:border-none print:shadow-none relative flex flex-col justify-between box-border overflow-hidden page-break-after print:break-after-page ${className}`}
    >
      {/* ── TOPO INSTITUCIONAL DA PÁGINA (A4 HEADER) ── */}
      {!hideHeaderFooter && (
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 mb-4 flex items-center justify-between text-xs shrink-0 select-none">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.png"
              alt="COMET"
              className="h-6 w-auto object-contain"
            />
            <span
              style={{ fontFamily: FONT }}
              className="font-black tracking-wider uppercase text-slate-800 dark:text-slate-200 text-[11px]"
            >
              ASSESSMENT COMET
            </span>
            {(areaName || testName) && (
              <>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                  {areaName ? `${areaName} · ` : ''}{testName || ''}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            {participantName && (
              <span className="font-bold text-[11px] truncate max-w-[180px]">
                {participantName}
              </span>
            )}
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="text-[10px] uppercase font-bold text-[#F26522] tracking-wider shrink-0">
              Relatório Integrado
            </span>
          </div>
        </div>
      )}

      {/* ── CONTEÚDO PRINCIPAL DA PÁGINA (A4 BODY) ── */}
      <div className="flex-1 flex flex-col justify-start space-y-4 overflow-hidden">
        {children}
      </div>

      {/* ── RODAPÉ INSTITUCIONAL DA PÁGINA (A4 FOOTER) ── */}
      {!hideHeaderFooter && (
        <div className="border-t border-slate-200 dark:border-slate-800 pt-3 mt-4 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 shrink-0 select-none">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              Instituto COMET
            </span>
            <span>·</span>
            <span>Metodologia Multidimensional Integrada</span>
          </div>

          <div className="hidden sm:inline text-slate-400 dark:text-slate-600 text-[10px] uppercase tracking-wider">
            Documento Confidencial · Uso Exclusivo
          </div>

          <div className="font-mono font-bold text-slate-700 dark:text-slate-300 text-xs">
            {pageNumber ? (totalPages ? `Página ${pageNumber} de ${totalPages}` : `Página ${pageNumber}`) : ''}
          </div>
        </div>
      )}
    </div>
  );
};
