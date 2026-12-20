import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { REPORT_LAYOUT_STANDARD } from '../../config/reportLayoutConfig';
import { IntegratedReportCover } from '../integrated-report/IntegratedReportCover';
import { IntegratedReportBackCover } from '../integrated-report/IntegratedReportBackCover';
import {
  CompleteReportSummary,
  CompleteReportSectionMeta,
} from '../complete-report/CompleteReportSummary';
import { CompleteReportSectionHeader } from '../complete-report/CompleteReportSectionHeader';
import { exportSinglePagePdf } from '../../utils/exportSinglePagePdf';
import { exportHtmlReport } from '../../utils/exportHtmlReport';
import { StandardReportTopBar } from './StandardReportTopBar';
import { useReportTheme } from './useReportTheme';
import {
  clearActiveReportSection,
  setActiveReportSection,
} from '../../modules/ian/ianActiveContextStore';

export interface StandardReportSectionContext {
  isCompleteMode: boolean;
  isDark: boolean;
  switchTab: (tabId: string) => void;
}

export interface StandardReportSection {
  id: string;
  orderLabel: string;
  label: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  accentColor?: string;
  render: (ctx: StandardReportSectionContext) => React.ReactNode;
}

export interface StandardReportShellProps {
  testId: string;
  testName: string;
  instrumentLabel: string;
  reportSubtitle?: string;
  participantName: string;
  generationDate?: string;
  accentHex?: string;
  completeSubtitle?: string;
  completeTagLabel?: string;
  pdfFileNamePrefix?: string;
  onRetake?: () => void;
  onClose?: () => void;
  renderExecutiveSummary: (ctx: StandardReportSectionContext) => React.ReactNode;
  sections: StandardReportSection[];
  defaultTabId?: string;
  activeTabId?: string;
  onTabChange?: (tabId: string) => void;
  footerLabel?: string;
  extraModals?: React.ReactNode;
}

export const StandardReportShell: React.FC<StandardReportShellProps> = ({
  testId,
  testName,
  instrumentLabel,
  reportSubtitle,
  participantName,
  generationDate,
  accentHex = '#4f46e5',
  completeSubtitle,
  completeTagLabel = 'RELATÓRIO COMPLETO INDIVIDUAL',
  pdfFileNamePrefix,
  onRetake,
  onClose,
  renderExecutiveSummary,
  sections,
  defaultTabId,
  activeTabId,
  onTabChange,
  footerLabel,
  extraModals,
}) => {
  const { isDark } = useReportTheme();
  const [internalTabId, setInternalTabId] = useState<string>(
    defaultTabId || sections[0]?.id || ''
  );
  const [isCompleteMode, setIsCompleteMode] = useState<boolean>(false);
  const [isPreparingPrint, setIsPreparingPrint] = useState<boolean>(false);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [isExportingHtml, setIsExportingHtml] = useState<boolean>(false);
  const [pdfProgress, setPdfProgress] = useState<string>('');
  const [topBarHeight, setTopBarHeight] = useState<number>(60);

  const reportTopRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const completeContainerRef = useRef<HTMLDivElement>(null);
  const isFirstMount = useRef<boolean>(true);

  const resolvedTabId = activeTabId ?? internalTabId;
  const effectiveDate =
    generationDate ||
    new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

  useEffect(() => {
    if (sections.length > 0 && !sections.some((s) => s.id === resolvedTabId)) {
      const next = sections[0].id;
      if (onTabChange) onTabChange(next);
      else setInternalTabId(next);
    }
  }, [sections, resolvedTabId, onTabChange]);

  useEffect(() => {
    const el = topBarRef.current;
    if (!el) return;
    const updateHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) setTopBarHeight(h);
    };
    updateHeight();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateHeight);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, [isCompleteMode, isExportingPdf]);

  const scrollToReportTop = () => {
    const topEl = reportTopRef.current;
    if (topEl) {
      let parent = topEl.parentElement;
      while (parent) {
        const style = window.getComputedStyle(parent);
        if (
          (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          parent.scrollHeight > parent.clientHeight
        ) {
          parent.scrollTo({ top: 0, behavior: 'auto' });
        }
        parent = parent.parentElement;
      }
      topEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    scrollToReportTop();
  }, [resolvedTabId]);

  const handleSelectTab = (tabId: string) => {
    if (onTabChange) {
      onTabChange(tabId);
    } else {
      setInternalTabId(tabId);
    }
  };

  const handleToggleCompleteMode = () => {
    setIsCompleteMode((prev) => !prev);
    scrollToReportTop();
    requestAnimationFrame(() => scrollToReportTop());
  };

  const waitForExpandedLayout = async () => {
    try {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready;
      }
    } catch {
      // ignore font wait errors
    }
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
    await new Promise<void>((resolve) => setTimeout(resolve, 260));
  };

  const expandCompleteTemporarily = async (): Promise<() => void> => {
    const prevComplete = isCompleteMode;
    const wasDark =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark');

    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }
    if (!prevComplete) {
      setIsCompleteMode(true);
    }

    await waitForExpandedLayout();

    return () => {
      if (wasDark) {
        document.documentElement.classList.add('dark');
      }
      if (!prevComplete) {
        setIsCompleteMode(false);
      }
    };
  };

  const handlePrint = async () => {
    if (isPreparingPrint || isExportingPdf) return;
    setIsPreparingPrint(true);
    let restore: (() => void) | null = null;
    try {
      restore = await expandCompleteTemporarily();
      let restored = false;
      const runRestore = () => {
        if (restored) return;
        restored = true;
        restore?.();
        setIsPreparingPrint(false);
      };
      window.addEventListener('afterprint', runRestore, { once: true });
      window.print();
      // Fallback para navegadores que não disparam afterprint confiavelmente
      setTimeout(runRestore, 1500);
    } catch {
      restore?.();
      setIsPreparingPrint(false);
      window.print();
    }
  };

  const handleDownloadPdf = async () => {
    if (isExportingPdf || isPreparingPrint || !completeContainerRef.current) return;
    setIsExportingPdf(true);
    let restore: (() => void) | null = null;
    try {
      restore = await expandCompleteTemporarily();
      if (!completeContainerRef.current) return;
      const cleanName = (participantName || 'Participante')
        .replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '')
        .trim()
        .replace(/\s+/g, '_');
      const prefix = pdfFileNamePrefix || `Relatorio_Completo_${testId.toUpperCase()}`;
      await exportSinglePagePdf({
        containerElement: completeContainerRef.current,
        fileName: `${prefix}_${cleanName}.pdf`,
        title: `Relatório Completo ${testName} - ${participantName || 'Participante'}`,
        subject: `${testName} · Relatório Completo (A4 Paisagem Contínuo)`,
        orientation: REPORT_LAYOUT_STANDARD.pdfExport.orientation,
        blockSelector: REPORT_LAYOUT_STANDARD.pdfExport.blockSelector,
        gapMm: REPORT_LAYOUT_STANDARD.pdfExport.gapMm,
        mode: 'single',
        onProgress: setPdfProgress,
      });
    } catch (err) {
      console.error(`[${testId}] Erro ao exportar PDF contínuo:`, err);
      window.print();
    } finally {
      restore?.();
      setIsExportingPdf(false);
      setPdfProgress('');
    }
  };

  const handleExportHtml = async () => {
    if (isExportingHtml || isExportingPdf || !completeContainerRef.current) return;
    setIsExportingHtml(true);
    let restore: (() => void) | null = null;
    try {
      restore = await expandCompleteTemporarily();
      if (!completeContainerRef.current) return;
      exportHtmlReport({
        activeUser: { name: participantName || 'Participante' },
        generationDate: effectiveDate,
        reportContainerElement: completeContainerRef.current,
        reportTitle: `Relatório Completo ${testName}`,
      });
    } finally {
      restore?.();
      setIsExportingHtml(false);
    }
  };

  useEffect(() => {
    const onFullHtmlRequest = (ev: Event) => {
      const customEv = ev as CustomEvent<{
        markHandled?: () => void;
        onDone?: () => void;
      }>;
      customEv.detail?.markHandled?.();
      void handleExportHtml().finally(() => {
        customEv.detail?.onDone?.();
      });
    };
    window.addEventListener('comet-request-full-html-export', onFullHtmlRequest);
    return () => {
      window.removeEventListener('comet-request-full-html-export', onFullHtmlRequest);
    };
  });

  const completeSectionsMeta: CompleteReportSectionMeta[] = useMemo(
    () =>
      sections.map((sec) => ({
        id: sec.id,
        orderLabel: sec.orderLabel,
        title: sec.title,
        subtitle: sec.subtitle,
        anchorId: `complete-section-${testId}-${sec.id}`,
        accentColor: sec.accentColor || accentHex,
      })),
    [sections, testId, accentHex]
  );

  const ctx: StandardReportSectionContext = {
    isCompleteMode,
    isDark,
    switchTab: handleSelectTab,
  };

  const activeSection = sections.find((s) => s.id === resolvedTabId) || sections[0];
  const visibleSections = isCompleteMode
    ? sections
    : activeSection
    ? [activeSection]
    : [];

  useEffect(() => {
    setActiveReportSection({
      activeReportTestId: testId,
      activeReportTitle: testName,
      activeReportSectionId: isCompleteMode ? 'complete' : activeSection?.id,
      activeReportSectionTitle: isCompleteMode
        ? 'Relatório Completo (todas as seções)'
        : activeSection?.title || activeSection?.label,
    });
  }, [testId, testName, isCompleteMode, activeSection?.id, activeSection?.title, activeSection?.label]);

  useEffect(() => {
    return () => {
      clearActiveReportSection(testId);
    };
  }, [testId]);

  return (
    <div
      ref={reportTopRef}
      className="w-full min-h-screen bg-slate-50 dark:bg-slate-950 print:bg-white text-slate-900 dark:text-slate-100 scroll-mt-0 transition-colors"
    >
      <style media="print">{REPORT_LAYOUT_STANDARD.printPageCss}</style>

      {/* Top Menu Bar (DISC Official Standard) */}
      <StandardReportTopBar
        headerRef={topBarRef}
        testName={testName}
        subtitle={reportSubtitle}
        isCompleteMode={isCompleteMode}
        onToggleCompleteMode={handleToggleCompleteMode}
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadPdf}
        onExportHtml={handleExportHtml}
        isPreparingPrint={isPreparingPrint}
        isExportingPdf={isExportingPdf}
        isExportingHtml={isExportingHtml}
        exportProgress={pdfProgress}
        onRetake={onRetake}
        onClose={onClose}
      />

      {/* Main 16:9 / A4 Landscape Responsive Container */}
      <div className="w-full max-w-[1760px] mx-auto px-2.5 sm:px-6 lg:px-8 pb-12 print:px-0 print:pb-0 space-y-6">
        <div
          ref={completeContainerRef}
          className={
            isCompleteMode
              ? REPORT_LAYOUT_STANDARD.containers.completeFlowClass
              : REPORT_LAYOUT_STANDARD.containers.tabbedShellClass
          }
        >
          {isCompleteMode && (
            <>
              <IntegratedReportCover
                participantName={participantName || 'Participante'}
                generationDate={effectiveDate}
                subtitle={completeSubtitle || `Relatório Completo · ${testName}`}
                tagLabel={completeTagLabel}
                blockClassName="complete-report-block"
                orientation="landscape"
              />
              <CompleteReportSummary
                instrumentLabel={instrumentLabel}
                participantName={participantName || 'Participante'}
                generationDate={effectiveDate}
                sections={completeSectionsMeta}
                coverAnchorId="report-cover"
                backCoverAnchorId="report-back-cover"
                blockClassName="complete-report-block"
                orientation="landscape"
              />
            </>
          )}

          {/* Executive Summary (above sticky section tabs so it scrolls out naturally) */}
          {renderExecutiveSummary(ctx)}

          {/* Sticky Section Navigation Tabs (hidden in Complete Mode & print) */}
          {!isCompleteMode && sections.length > 1 && (
            <div
              style={{ top: `${topBarHeight}px` }}
              className="print:hidden mt-2 sm:mt-3 border-t border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky z-40 shadow-sm overflow-x-auto"
            >
              <div
                className={`flex items-stretch gap-1 sm:gap-2 px-3 sm:px-6 w-full min-w-max ${
                  sections.length <= 3
                    ? 'justify-start sm:gap-4'
                    : 'justify-start lg:justify-between'
                }`}
              >
                {sections.map((tab) => {
                  const active = resolvedTabId === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleSelectTab(tab.id)}
                      className={`shrink-0 inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3.5 px-3 sm:px-4 text-[11px] sm:text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400 bg-indigo-50/45 dark:bg-indigo-950/40'
                          : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50/80 dark:hover:bg-slate-800/70'
                      }`}
                      title={tab.title}
                    >
                      <span
                        className={
                          active
                            ? 'text-indigo-600 dark:text-indigo-400 shrink-0'
                            : 'text-slate-400 shrink-0'
                        }
                      >
                        {tab.icon}
                      </span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Report Sections Body */}
          <div
            className={
              isCompleteMode
                ? 'space-y-6 sm:space-y-8'
                : 'bg-[#F8FAFC] dark:bg-slate-950 p-4 sm:p-5 md:p-8 space-y-8'
            }
          >
            {visibleSections.map((section, idx) => (
              <div
                key={section.id}
                className={
                  isCompleteMode
                    ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                    : 'space-y-8'
                }
              >
                {isCompleteMode && (
                  <CompleteReportSectionHeader
                    id={`complete-section-${testId}-${section.id}`}
                    orderNumber={Number(section.orderLabel) || idx + 1}
                    title={section.title}
                    subtitle={section.subtitle}
                    icon={section.icon}
                    accentColor={section.accentColor || accentHex}
                  />
                )}
                {section.render(ctx)}
              </div>
            ))}

            {!isCompleteMode && (
              <div className="text-center pt-5 border-t border-slate-200 dark:border-slate-800 print:hidden">
                <div className="text-[11px] text-slate-400 mb-3">
                  Sistema Integrado COMET · Avaliação Individual · Confidencial
                </div>
                {onRetake && (
                  <button
                    type="button"
                    onClick={onRetake}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-100 dark:hover:text-slate-900 transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Refazer Avaliação</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {isCompleteMode && (
            <IntegratedReportBackCover
              blockClassName="complete-report-block"
              summaryTargetId="complete-report-summary"
              footerLabel={footerLabel || `Relatório Completo ${testName} · COMET`}
              hidePageNumber={true}
              orientation="landscape"
            />
          )}
        </div>
      </div>

      {extraModals}
    </div>
  );
};
