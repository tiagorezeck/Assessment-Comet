import React from 'react';
import { useReportTheme } from './useReportTheme';
import { CometBrandLogo } from '../CometBrandLogo';

export interface HeroScoreBadge {
  label: string;
  value: string;
  colorHex: string;
}

export interface StandardReportExecutiveHeroProps {
  accentHex: string;
  participantName: string;
  badgeText?: string;
  profileCode?: string;
  profileTitle: string;
  profileLetters?: Array<{ letter: string; colorHex: string }>;
  scoreBadges?: HeroScoreBadge[];
  leftExtra?: React.ReactNode;
  rightVisual?: React.ReactNode;
  rightVisualClassName?: string;
  summarySubtitle?: string;
  summaryQuote?: string;
  summaryText?: string;
  summaryBody?: React.ReactNode;
  isCompleteMode?: boolean;
}

export const StandardReportExecutiveHero: React.FC<StandardReportExecutiveHeroProps> = ({
  accentHex,
  participantName,
  profileCode,
  profileTitle,
  profileLetters,
  scoreBadges = [],
  leftExtra,
  rightVisual,
  rightVisualClassName,
  summarySubtitle,
  summaryQuote,
  summaryText,
  summaryBody,
  isCompleteMode = false,
}) => {
  const { isDark } = useReportTheme();

  return (
    <div
      style={{
        background: isDark
          ? `linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, ${accentHex} 100%)`
          : undefined,
      }}
      className={`${
        isCompleteMode ? 'complete-report-block' : ''
      } rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white p-4 sm:p-6 md:p-8 relative shadow-sm dark:shadow-lg transition-colors`}
    >
      <div className="absolute inset-0 overflow-hidden rounded-2xl sm:rounded-3xl pointer-events-none">
        <div
          className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl opacity-0 dark:opacity-30"
          style={{ background: accentHex }}
        />
      </div>

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-6 lg:gap-8">
          {/* Left Identity & Key Indicators */}
          <div className="flex-1 min-w-0 space-y-3 w-full">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CometBrandLogo
                variant="full"
                tone="auto"
                className="h-12 sm:h-14 w-auto"
              />
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight mb-2 text-slate-900 dark:text-white">
              {participantName || 'Participante'}
            </h1>

            <div className="flex items-center gap-2.5 flex-wrap mt-1">
              <div className="bg-slate-100 dark:bg-white/15 backdrop-blur-md rounded-xl px-3.5 py-1.5 text-sm font-bold border border-slate-200 dark:border-white/25 flex items-center gap-2 shadow-xs">
                {profileLetters && profileLetters.length > 0 && (
                  <div className="flex items-center -space-x-1">
                    {profileLetters.map((item, idx) => (
                      <span
                        key={`${item.letter}-${idx}`}
                        style={{ backgroundColor: item.colorHex }}
                        className="w-5 h-5 rounded-full text-[10px] font-black text-white flex items-center justify-center shrink-0 ring-1 ring-white/40 shadow-xs"
                      >
                        {item.letter}
                      </span>
                    ))}
                  </div>
                )}
                {profileCode && (
                  <>
                    <span className="font-extrabold tracking-wide text-slate-900 dark:text-white">
                      {profileCode}
                    </span>
                    <span className="opacity-40 text-xs">•</span>
                  </>
                )}
                <span className="font-semibold text-slate-700 dark:text-white text-xs sm:text-sm">
                  {profileTitle}
                </span>
              </div>
            </div>

            {scoreBadges.length > 0 && (
              <div className="flex gap-2 flex-wrap pt-1">
                {scoreBadges.map((b, idx) => (
                  <div
                    key={`${b.label}-${idx}`}
                    style={{ backgroundColor: b.colorHex }}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-1.5"
                  >
                    <span>{b.label}:</span>
                    <span className="font-mono tabular-nums">{b.value}</span>
                  </div>
                ))}
              </div>
            )}

            {leftExtra}
          </div>

          {/* Right Chart / Profile Card */}
          {rightVisual && (
            <div
              className={
                rightVisualClassName ||
                'w-full lg:w-[46%] xl:w-[48%] lg:min-w-[380px] min-w-0 flex justify-center lg:justify-end'
              }
            >
              {rightVisual}
            </div>
          )}
        </div>

        {/* Interpretive Summary Box */}
        {(summarySubtitle || summaryQuote || summaryText || summaryBody) && (
          <div className="w-full bg-slate-50 dark:bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white shadow-xs space-y-2">
            {(summarySubtitle || summaryQuote) && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-200 dark:border-white/10 pb-2">
                {summarySubtitle && (
                  <span className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-300">
                    {summarySubtitle}
                  </span>
                )}
                {summaryQuote && (
                  <span className="text-[11px] italic text-slate-600 dark:text-slate-200 shrink-0">
                    {summaryQuote}
                  </span>
                )}
              </div>
            )}
            {summaryText && (
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-100 leading-relaxed font-normal">
                {summaryText}
              </p>
            )}
            {summaryBody}
          </div>
        )}
      </div>
    </div>
  );
};
