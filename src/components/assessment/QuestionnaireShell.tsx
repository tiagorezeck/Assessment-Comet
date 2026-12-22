import React, { useMemo, useState } from 'react';
import { ClipboardList, ChevronDown, ChevronUp, Lock, Map as MapIcon, SkipForward, X } from 'lucide-react';
import { QuestionStatus } from './mapUtils';

interface QuestionnaireShellProps {
  title: string;
  subtitle?: string;
  currentIndex: number; // 1-indexed for display
  totalItems: number;
  categoryTag?: string;
  participantName?: string;
  accentColor?: string;
  questionStatuses?: QuestionStatus[];
  onJumpToQuestion?: (index0: number) => void;
  compact?: boolean;
  children: React.ReactNode;
  footerNav?: React.ReactNode;
}

/**
 * Standardized Full-Viewport Questionnaire Canvas with integrated interactive MAPA progress bar
 * supporting Light and Dark modes, laptop full-screen fill, and mobile responsiveness.
 */
export const QuestionnaireShell: React.FC<QuestionnaireShellProps> = ({
  title,
  subtitle = 'SUA RESPOSTA É MUITO IMPORTANTE',
  currentIndex,
  totalItems,
  categoryTag,
  participantName,
  accentColor = '#F97316',
  questionStatuses,
  onJumpToQuestion,
  compact = false,
  children,
  footerNav,
}) => {
  const [isMapOpen, setIsMapOpen] = useState(false);

  const safeTotal = Math.max(1, totalItems);
  const currentIdx0 = Math.min(safeTotal - 1, Math.max(0, currentIndex - 1));

  const effectiveStatuses: QuestionStatus[] = useMemo(() => {
    if (questionStatuses && questionStatuses.length === safeTotal) {
      return questionStatuses;
    }
    return Array.from({ length: safeTotal }, (_, i) => {
      if (i < currentIdx0) return 'answered';
      if (i === currentIdx0) return 'current';
      return 'pending';
    });
  }, [questionStatuses, safeTotal, currentIdx0]);

  const answeredCount = useMemo(
    () => effectiveStatuses.filter((s) => s === 'answered' || s === 'locked').length,
    [effectiveStatuses]
  );

  const skippedCount = useMemo(
    () => effectiveStatuses.filter((s) => s === 'skipped').length,
    [effectiveStatuses]
  );

  const hasLockedBlocks = useMemo(
    () => effectiveStatuses.some((s) => s === 'locked'),
    [effectiveStatuses]
  );

  const firstUnansweredIdx = useMemo(
    () => effectiveStatuses.findIndex((s) => s === 'skipped' || s === 'pending'),
    [effectiveStatuses]
  );

  const canJump = Boolean(onJumpToQuestion);
  const handleSelectQuestion = (idx0: number) => {
    if (!onJumpToQuestion) return;
    if (effectiveStatuses[idx0] === 'locked') return;
    onJumpToQuestion(idx0);
    setIsMapOpen(false);
  };

  return (
    <div
      className={`w-full max-w-[1440px] mx-auto px-2 sm:px-5 lg:px-8 flex-1 min-h-0 flex flex-col ${
        compact ? 'py-1 sm:py-1.5' : 'py-1.5 sm:py-2.5'
      }`}
    >
      <div
        className={`flex-1 min-h-0 flex flex-col bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 overflow-hidden transition-colors ${
          compact ? 'rounded-xl sm:rounded-2xl shadow-md' : 'rounded-2xl sm:rounded-3xl shadow-xl'
        }`}
      >
        {/* Card Top Strip */}
        <div
          className={`px-3 sm:px-6 border-b border-slate-100 dark:border-slate-800/90 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/40 shrink-0 ${
            compact ? 'py-1.5' : 'py-2 sm:py-2.5'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`rounded-full flex items-center justify-center text-white shadow-xs shrink-0 ${
                compact ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-8 h-8'
              }`}
              style={{ backgroundColor: accentColor }}
            >
              <ClipboardList className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black uppercase tracking-wide text-slate-900 dark:text-white truncate">
                {title}
              </div>
              {!compact && (
                <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400 truncate">
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-extrabold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap">
              <span style={{ color: accentColor }}>{currentIndex}</span> de {safeTotal}
            </span>
          </div>
        </div>

        {/* Interactive MAPA Progress Bar */}
        {safeTotal > 1 && (
          <div className="border-b border-slate-100 dark:border-slate-800/90 bg-slate-50/40 dark:bg-slate-950/20 shrink-0">
            <div
              className={`px-3 sm:px-6 flex items-center gap-2 sm:gap-3 ${
                compact ? 'py-1 sm:py-1.5' : 'py-1.5 sm:py-2'
              }`}
            >
              <button
                type="button"
                onClick={() => setIsMapOpen((prev) => !prev)}
                aria-expanded={isMapOpen}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-wider border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                  isMapOpen
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5 shrink-0" />
                <span>MAPA</span>
                <span className="font-mono tabular-nums text-[10px] sm:text-[11px] opacity-80">
                  {answeredCount}/{safeTotal}
                </span>
                {skippedCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[10px] font-bold tabular-nums">
                    {skippedCount} pulada{skippedCount > 1 ? 's' : ''}
                  </span>
                )}
                {isMapOpen ? (
                  <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>

              {/* Segmented Track */}
              <div
                className={`flex-1 flex items-center h-3 sm:h-3.5 rounded-full bg-slate-200/70 dark:bg-slate-800 p-0.5 overflow-hidden ${
                  safeTotal > 60 ? 'gap-[1px]' : 'gap-[2px]'
                }`}
                role="navigation"
                aria-label="Mapa de progresso das questões"
              >
                {effectiveStatuses.map((status, idx) => {
                  const isCurrentPos = idx === currentIdx0;
                  const isLocked = status === 'locked';

                  let colorClass = 'bg-slate-300/80 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600';
                  if (status === 'answered') {
                    colorClass = 'bg-emerald-500 hover:bg-emerald-400';
                  } else if (status === 'locked') {
                    colorClass = 'bg-emerald-600/80 cursor-default';
                  } else if (status === 'skipped') {
                    colorClass = 'bg-rose-500 hover:bg-rose-400';
                  } else if (status === 'current') {
                    colorClass = 'bg-amber-400 dark:bg-amber-400';
                  }

                  const ringClass = isCurrentPos
                    ? 'ring-2 ring-slate-900 dark:ring-white z-10 scale-y-115'
                    : '';

                  const statusLabel =
                    status === 'answered'
                      ? 'Respondida'
                      : status === 'locked'
                      ? 'Bloco anterior salvo'
                      : status === 'skipped'
                      ? 'Pulada (sem resposta)'
                      : status === 'current'
                      ? 'Questão atual'
                      : 'Pendente';

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!canJump || isLocked}
                      onClick={() => handleSelectQuestion(idx)}
                      title={`Questão ${idx + 1} · ${statusLabel}`}
                      aria-label={`Questão ${idx + 1}: ${statusLabel}`}
                      className={`flex-1 min-w-[1px] h-full rounded-[1px] sm:rounded-[2px] transition-all ${colorClass} ${ringClass} ${
                        canJump && !isLocked ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Expandable MAPA Question Selector Drawer */}
            {isMapOpen && (
              <div className="px-3.5 sm:px-6 pb-3 pt-2 border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 space-y-2 animate-in fade-in duration-150">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-emerald-500 inline-block" />
                      Respondida
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-rose-500 inline-block" />
                      Pulada (sem resposta)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-amber-400 inline-block" />
                      Atual
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded bg-slate-300 dark:bg-slate-700 inline-block" />
                      Pendente
                    </span>
                    {hasLockedBlocks && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <Lock className="w-3 h-3" />
                        Bloco salvo
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {canJump && firstUnansweredIdx >= 0 && (
                      <button
                        type="button"
                        onClick={() => handleSelectQuestion(firstUnansweredIdx)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold text-[11px] cursor-pointer transition-colors"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        <span>Ir para pendente ({firstUnansweredIdx + 1})</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsMapOpen(false)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-[11px] cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Fechar</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-[repeat(auto-fill,minmax(36px,1fr))] gap-1.5 max-h-36 sm:max-h-44 overflow-y-auto p-1 custom-scrollbar">
                  {effectiveStatuses.map((status, idx) => {
                    const isCurrentPos = idx === currentIdx0;
                    const isLocked = status === 'locked';

                    let btnClass =
                      'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400';
                    if (status === 'answered') {
                      btnClass =
                        'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25';
                    } else if (status === 'locked') {
                      btnClass =
                        'bg-emerald-500/10 text-emerald-700/70 dark:text-emerald-400/70 border-emerald-500/25 cursor-not-allowed';
                    } else if (status === 'skipped') {
                      btnClass =
                        'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/50 hover:bg-rose-500/25';
                    } else if (status === 'current') {
                      btnClass =
                        'bg-amber-400/20 text-amber-800 dark:text-amber-200 border-amber-500 font-black';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!canJump || isLocked}
                        onClick={() => handleSelectQuestion(idx)}
                        className={`h-9 rounded-lg border text-xs font-bold tabular-nums flex items-center justify-center gap-0.5 transition-all ${btnClass} ${
                          isCurrentPos
                            ? 'ring-2 ring-slate-900 dark:ring-white shadow-xs'
                            : ''
                        } ${canJump && !isLocked ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        {isLocked ? (
                          <Lock className="w-3 h-3" />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Body Content */}
        <div
          className={`flex-1 min-h-0 flex flex-col justify-between ${
            compact
              ? 'px-2.5 py-2 sm:px-5 sm:py-3 gap-2'
              : 'p-3 sm:p-5 lg:p-6 gap-2 sm:gap-3.5'
          }`}
        >
          {(categoryTag || participantName) && !compact && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs shrink-0">
              {categoryTag ? (
                <span
                  className="font-extrabold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  {categoryTag}
                </span>
              ) : (
                <span />
              )}

              {participantName && (
                <span className="text-slate-500 dark:text-slate-400">
                  Respondendo como{' '}
                  <strong className="text-slate-800 dark:text-slate-100">
                    {participantName}
                  </strong>
                </span>
              )}
            </div>
          )}

          {compact && (categoryTag || participantName) && (
            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] shrink-0 leading-none">
              <span
                className="font-extrabold uppercase tracking-wider truncate"
                style={{ color: accentColor }}
              >
                {categoryTag}
              </span>
              {participantName && (
                <span className="text-slate-500 dark:text-slate-400 truncate max-w-[150px] sm:max-w-none">
                  <strong className="text-slate-700 dark:text-slate-200 font-semibold">
                    {participantName}
                  </strong>
                </span>
              )}
            </div>
          )}

          <div
            className={`flex-1 min-h-0 flex flex-col ${
              compact ? 'justify-center overflow-y-auto' : 'justify-center space-y-3 sm:space-y-4'
            }`}
          >
            {children}
          </div>

          {footerNav && (
            <div
              className={`border-t border-slate-100 dark:border-slate-800 shrink-0 ${
                compact ? 'pt-2' : 'pt-2.5 sm:pt-3'
              }`}
            >
              {footerNav}
            </div>
          )}

          {/* Discreet Interactive Footer */}
          {!compact && (
            <div className="hidden sm:flex pt-1 items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 shrink-0">
              <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
              <span className="shrink-0">Questionário Interativo · Respostas Seguras</span>
              <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
