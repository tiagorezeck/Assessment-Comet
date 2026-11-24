/**
 * Padrão Oficial de Layout dos Relatórios COMET — Proporção A4 Paisagem Responsiva
 *
 * Configuração gravada como referência única para todos os relatórios de testes
 * (DISC, 4 Temperamentos e próximos módulos do sistema):
 * - Em notebook/desktop: ocupa a largura útil completa da tela (até 1600px) em proporção A4 paisagem (297:210)
 * - Em tablet e mobile: reduz fluidamente paddings, colunas e gráficos sem overflow horizontal
 * - Em impressão e PDF contínuo: trava exatamente em 297mm (1123px @ 96 DPI) A4 paisagem
 */

export const REPORT_LAYOUT_STANDARD = {
  id: 'comet-a4-landscape-responsive-v1',
  orientation: 'landscape' as const,
  a4Landscape: {
    widthMm: 297,
    heightMm: 210,
    widthPx: 1123, // 297mm @ 96 DPI
    heightPx: 794, // 210mm @ 96 DPI
    aspectRatio: '297 / 210',
    maxScreenWidthPx: 1600,
  },
  printPageCss: '@page { size: A4 landscape; margin: 8mm 10mm; }',
  containers: {
    viewportOuterClass:
      'w-full max-w-[1600px] mx-auto px-2.5 sm:px-6 lg:px-8 pt-4 pb-12 print:max-w-[297mm] print:px-0 print:pt-0 print:pb-0',
    tabbedShellClass:
      'bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200/80 dark:border-slate-800 print:shadow-none print:border-none overflow-visible',
    tabbedBodyClass:
      'bg-[#F8FAFC] dark:bg-slate-950 p-3.5 sm:p-5 md:p-8 space-y-6 sm:space-y-8',
    completeFlowClass: 'complete-report-flow space-y-6 sm:space-y-8 print:space-y-4',
    completeBlockClass:
      'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 sm:space-y-8',
    landscapeHeroClass:
      'w-full lg:min-h-[520px] flex flex-col justify-between p-4 sm:p-6 md:p-8 lg:p-10 text-white relative overflow-hidden',
    landscapeSectionFrameClass:
      'w-full max-w-full min-h-[480px] sm:min-h-[560px] lg:min-h-[660px]',
  },
  pdfExport: {
    orientation: 'landscape' as const,
    blockSelector: '.complete-report-block',
    gapMm: 4,
  },
  adoptedTests: ['disc', 'temperamento'] as const,
} as const;

export type ReportLayoutOrientation = typeof REPORT_LAYOUT_STANDARD.orientation;
