import React from 'react';
import { ArrowUp } from 'lucide-react';

interface CompleteReportSectionHeaderProps {
  id: string;
  orderNumber: number;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  accentColor?: string;
  summaryTargetId?: string;
}

export const CompleteReportSectionHeader: React.FC<CompleteReportSectionHeaderProps> = ({
  id,
  orderNumber,
  title,
  subtitle,
  icon,
  accentColor = '#F26522',
  summaryTargetId = 'complete-report-summary',
}) => {
  const scrollToSummary = () => {
    const el = document.getElementById(summaryTargetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      id={id}
      className="scroll-mt-20 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 text-white px-5 py-4 border border-slate-800 shadow-sm flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center font-black font-mono text-xs text-white shrink-0 shadow-xs"
          style={{ backgroundColor: accentColor }}
        >
          {String(orderNumber).padStart(2, '0')}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {icon && <span className="text-white/90 shrink-0">{icon}</span>}
            <h2 className="text-base sm:text-lg font-black uppercase tracking-wide text-white truncate">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="text-[11px] text-slate-300 truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      <button
        type="button"
        data-pdf-link-target={summaryTargetId}
        onClick={scrollToSummary}
        className="print:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-slate-200 hover:text-white border border-white/15 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        title="Voltar ao Sumário Dinâmico"
      >
        <ArrowUp className="w-3 h-3 text-[#F26522]" />
        <span>Sumário</span>
      </button>
    </div>
  );
};
