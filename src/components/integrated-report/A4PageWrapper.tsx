import React from 'react';
import { SANS } from '../../data/discData';

export interface A4PageWrapperProps {
  pageNumber?: number;
  totalPages?: number;
  areaName?: string;
  testName?: string;
  participantName?: string;
  hideHeaderFooter?: boolean;
  hideTopHeader?: boolean;
  darkVariant?: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export const A4PageWrapper: React.FC<A4PageWrapperProps> = ({
  pageNumber,
  darkVariant = false,
  id,
  className = '',
  children,
}) => {
  const baseBgClass = darkVariant
    ? 'bg-gradient-to-b from-[#0b1329] via-[#0f172a] to-[#1e1b4b] text-white border-slate-800'
    : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800';

  return (
    <div
      id={id}
      data-page-number={pageNumber}
      style={{ fontFamily: SANS }}
      className={`report-section-block w-full max-w-[210mm] min-h-[297mm] mx-auto ${baseBgClass} p-8 rounded-none sm:rounded-3xl border shadow-xs relative flex flex-col justify-start box-border mb-8 print:mb-6 transition-all ${className}`}
    >
      <div className="w-full flex-1 flex flex-col justify-start space-y-4">
        {children}
      </div>
    </div>
  );
};
