import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { createContext, destroyContext, domToJpeg } from 'modern-screenshot';

export type PdfExportMode = 'single' | 'paged';

export interface SinglePagePdfOptions {
  containerElement: HTMLElement;
  fileName: string;
  title?: string;
  subject?: string;
  blockSelector?: string;
  gapMm?: number;
  orientation?: 'portrait' | 'landscape';
  mode?: PdfExportMode;
  pageMarginMm?: number;
  onProgress?: (message: string) => void;
}

interface CapturedBlock {
  imgData: string;
  heightMm: number;
  gapAfterMm: number;
}

const A4_PORTRAIT_WIDTH_PX = 794; // 210mm @ 96 DPI
const A4_PORTRAIT_WIDTH_MM = 210;
const A4_PORTRAIT_HEIGHT_MM = 297;
const A4_LANDSCAPE_WIDTH_PX = 1123; // 297mm @ 96 DPI
const A4_LANDSCAPE_WIDTH_MM = 297;
const A4_LANDSCAPE_HEIGHT_MM = 210;
const MAX_PDF_AXIS_MM = 4950; // Limite compatível com leitores PDF (ISO 32000: 14.400pt ≈ 5080mm)

function releaseCanvasMemory(canvas: HTMLCanvasElement): void {
  try {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  } catch {
    // Ignora falha ao limpar contexto tainted
  }
  canvas.width = 0;
  canvas.height = 0;
}

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

function fillPageBackground(pdf: jsPDF, widthMm: number, heightMm: number): void {
  pdf.setFillColor(248, 250, 252);
  pdf.rect(0, 0, widthMm, heightMm, 'F');
}

function shouldIncludeNode(node: Node): boolean {
  if (typeof HTMLElement !== 'undefined' && node instanceof HTMLElement) {
    if (
      node.classList.contains('print:hidden') ||
      node.classList.contains('no-print') ||
      node.dataset.pdfIgnore === 'true'
    ) {
      return false;
    }
  }
  return true;
}

function lockVectorDimensionsInClone(cloned: Node): void {
  if (typeof Element === 'undefined' || !(cloned instanceof Element)) return;

  const applySize = (el: Element) => {
    const w = el.getAttribute('data-pdf-w');
    const h = el.getAttribute('data-pdf-h');
    if (!w || !h) return;

    if (el instanceof HTMLElement || el instanceof SVGElement) {
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
    }
    if (el instanceof SVGSVGElement) {
      if (!el.getAttribute('width')) el.setAttribute('width', w);
      if (!el.getAttribute('height')) el.setAttribute('height', h);
    }
  };

  applySize(cloned);
  cloned.querySelectorAll('[data-pdf-w]').forEach(applySize);
}

/**
 * Converte cada bloco do relatório em HTML normalizado (largura A4 exata,
 * tema claro isolado e dimensões SVG congeladas) e gera um PDF CONTÍNUO DE
 * PÁGINA ÚNICA em alta nitidez — SEM quebras de página, SEM cortes de texto
 * e SEM dividir cards — liberando a memória de cada bloco após gravá-lo.
 */
export async function exportSinglePagePdf({
  containerElement,
  fileName,
  title = 'Relatório Completo - Assessment COMET',
  subject = 'Avaliação Comportamental Assessment COMET',
  blockSelector = '.complete-report-block',
  gapMm = 4,
  orientation = 'portrait',
  mode = 'single',
  pageMarginMm = 6,
  onProgress,
}: SinglePagePdfOptions): Promise<void> {
  const isLandscape = orientation === 'landscape';
  const targetWidthPx = isLandscape ? A4_LANDSCAPE_WIDTH_PX : A4_PORTRAIT_WIDTH_PX;
  const targetWidthMm = isLandscape ? A4_LANDSCAPE_WIDTH_MM : A4_PORTRAIT_WIDTH_MM;
  const targetHeightMm = isLandscape ? A4_LANDSCAPE_HEIGHT_MM : A4_PORTRAIT_HEIGHT_MM;

  const wasDark =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark');

  const prevContainerWidth = containerElement.style.width;
  const prevContainerMaxWidth = containerElement.style.maxWidth;
  const prevContainerMargin = containerElement.style.margin;

  const markedElements: Element[] = [];
  let sharedContext: Awaited<ReturnType<typeof createContext>> | null = null;

  const restoreDom = () => {
    markedElements.forEach((node) => {
      node.removeAttribute('data-pdf-w');
      node.removeAttribute('data-pdf-h');
    });
    markedElements.length = 0;
    containerElement.style.width = prevContainerWidth;
    containerElement.style.maxWidth = prevContainerMaxWidth;
    containerElement.style.margin = prevContainerMargin;
    if (wasDark) {
      document.documentElement.classList.add('dark');
    }
  };

  const destroySharedContext = () => {
    if (sharedContext) {
      destroyContext(sharedContext);
      sharedContext = null;
    }
  };

  const captureBlock = async (
    el: HTMLElement,
    index: number,
    blockWidth: number,
    blockHeight: number,
    drawWidthMm: number
  ): Promise<{ imgData: string; heightMm: number }> => {
    const safeScale = Math.max(
      1,
      Math.min(1.85, 9500 / Math.max(1, blockHeight))
    );

    try {
      if (!sharedContext) throw new Error('Shared context unavailable');
      sharedContext.node = el;
      sharedContext.width = blockWidth;
      sharedContext.height = blockHeight;
      sharedContext.scale = safeScale;
      sharedContext.dpi = Math.round(96 * safeScale);
      sharedContext.quality = 0.94;

      const dataUrl = await domToJpeg(sharedContext);
      if (!dataUrl || dataUrl.length < 128) {
        throw new Error('Empty native HTML capture');
      }
      return {
        imgData: dataUrl,
        heightMm: (blockHeight * drawWidthMm) / blockWidth,
      };
    } catch (nativeErr) {
      console.warn(
        `[exportSinglePagePdf] Fallback html2canvas no bloco ${index + 1}:`,
        nativeErr
      );
      const fallbackScale = Math.max(
        1,
        Math.min(1.6, 9500 / Math.max(1, blockHeight))
      );
      let canvas: HTMLCanvasElement | null = null;
      try {
        canvas = await html2canvas(el, {
          scale: fallbackScale,
          useCORS: true,
          logging: false,
          backgroundColor: '#f8fafc',
          allowTaint: true,
          scrollX: 0,
          scrollY: 0,
          windowWidth: targetWidthPx,
        });
        const imgData = canvas.toDataURL('image/jpeg', 0.94);
        const heightMm = (canvas.height * drawWidthMm) / Math.max(1, canvas.width);
        return { imgData, heightMm };
      } finally {
        if (canvas) {
          releaseCanvasMemory(canvas);
          canvas = null;
        }
      }
    }
  };

  try {
    onProgress?.('Preparando relatório completo...');

    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }

    // Trava exatamente na largura A4 alvo (794px retrato ou 1123px paisagem)
    const currentWidth = containerElement.getBoundingClientRect().width;
    if (currentWidth < targetWidthPx - 4 || currentWidth > targetWidthPx + 4) {
      containerElement.style.width = `${targetWidthPx}px`;
      containerElement.style.maxWidth = `${targetWidthPx}px`;
      containerElement.style.margin = '0 auto';
    }

    if (typeof document !== 'undefined' && document.fonts) {
      await document.fonts.ready;
    }

    // Aguarda reflow de Recharts/grids na largura A4 alvo e tema claro
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

    // Congela dimensões reais em px de todos os gráficos SVG / Recharts antes da captura
    containerElement
      .querySelectorAll('svg, .recharts-wrapper, .recharts-responsive-container')
      .forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          node.setAttribute('data-pdf-w', String(Math.round(rect.width)));
          node.setAttribute('data-pdf-h', String(Math.round(rect.height)));
          markedElements.push(node);
        }
      });

    const foundBlocks = Array.from(
      containerElement.querySelectorAll(blockSelector)
    ) as HTMLElement[];
    const blocks = foundBlocks.length > 0 ? foundBlocks : [containerElement];
    const total = blocks.length;

    sharedContext = await createContext(blocks[0], {
      autoDestruct: false,
      type: 'image/jpeg',
      quality: 0.94,
      backgroundColor: '#f8fafc',
      maximumCanvasSize: 10000,
      drawImageInterval: 20,
      timeout: 20000,
      filter: shouldIncludeNode,
      onCloneNode: lockVectorDimensionsInClone,
    });

    const sanitizedFile = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;

    if (mode === 'paged') {
      const marginMm = Math.max(0, Math.min(20, pageMarginMm));
      const contentWidthMm = targetWidthMm - marginMm * 2;
      const contentHeightMm = targetHeightMm - marginMm * 2;

      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [targetWidthMm, targetHeightMm],
        compress: true,
        putOnlyUsedFonts: true,
        floatPrecision: 16,
      });

      pdf.setProperties({
        title,
        subject: `${subject} (A4 Paginado)`,
        author: 'Instituto COMET Assessment',
        creator: 'Sistema COMET Assessment',
      });

      fillPageBackground(pdf, targetWidthMm, targetHeightMm);
      let yCursorMm = marginMm;

      for (let i = 0; i < total; i++) {
        const el = blocks[i];
        onProgress?.(`Gerando seção ${i + 1} de ${total}...`);
        const rect = el.getBoundingClientRect();
        const blockWidth = Math.max(1, Math.round(rect.width || targetWidthPx));
        const blockHeight = Math.max(
          1,
          Math.round(el.scrollHeight || rect.height || 800)
        );

        let captured: { imgData: string; heightMm: number } | null =
          await captureBlock(el, i, blockWidth, blockHeight, contentWidthMm);

        let drawWidthMm = contentWidthMm;
        let drawHeightMm = captured.heightMm;
        let xMm = marginMm;

        if (drawHeightMm > contentHeightMm) {
          if (yCursorMm > marginMm + 0.5) {
            pdf.addPage();
            fillPageBackground(pdf, targetWidthMm, targetHeightMm);
            yCursorMm = marginMm;
          }
          const fit = contentHeightMm / drawHeightMm;
          drawWidthMm = Number((contentWidthMm * fit).toFixed(2));
          drawHeightMm = contentHeightMm;
          xMm = Number(((targetWidthMm - drawWidthMm) / 2).toFixed(2));
        } else if (
          yCursorMm + drawHeightMm > targetHeightMm - marginMm + 0.5 &&
          yCursorMm > marginMm + 0.5
        ) {
          pdf.addPage();
          fillPageBackground(pdf, targetWidthMm, targetHeightMm);
          yCursorMm = marginMm;
        }

        pdf.addImage(
          captured.imgData,
          'JPEG',
          xMm,
          yCursorMm,
          drawWidthMm,
          drawHeightMm,
          undefined,
          'FAST'
        );
        captured.imgData = '';
        captured = null;
        yCursorMm =
          drawHeightMm >= contentHeightMm - 0.5
            ? targetHeightMm
            : yCursorMm + drawHeightMm + gapMm;

        await yieldToMainThread();
      }

      destroySharedContext();
      restoreDom();
      onProgress?.('Finalizando download...');
      await pdf.save(sanitizedFile, { returnPromise: true });
      return;
    }

    // MODO PADRÃO: PÁGINA ÚNICA CONTÍNUA (EXATAMENTE IGUAL AO RELATÓRIO COMPLETO + LINKS CLICÁVEIS NO SUMÁRIO)
    interface PendingLink {
      xMm: number;
      yInBlockMm: number;
      wMm: number;
      hMm: number;
      targetId: string;
    }
    interface BlockCaptureWithLinks extends CapturedBlock {
      anchorsMm: Record<string, number>;
      links: PendingLink[];
    }

    const captures: BlockCaptureWithLinks[] = [];

    for (let i = 0; i < total; i++) {
      const el = blocks[i];
      onProgress?.(`Renderizando seção ${i + 1} de ${total}...`);

      const rect = el.getBoundingClientRect();
      const blockWidth = Math.max(1, Math.round(rect.width || targetWidthPx));
      const blockHeight = Math.max(
        1,
        Math.round(el.scrollHeight || rect.height || 800)
      );

      // Mapeia âncoras (id) e botões clicáveis do Sumário dentro do bloco
      const pxToMm = targetWidthMm / blockWidth;
      const anchorsMm: Record<string, number> = {};
      if (el.id) {
        anchorsMm[el.id] = 0;
      }
      el.querySelectorAll<HTMLElement>('[id]').forEach((anchorNode) => {
        const aRect = anchorNode.getBoundingClientRect();
        if (anchorNode.id && aRect.top >= rect.top - 2) {
          anchorsMm[anchorNode.id] = Math.max(0, (aRect.top - rect.top) * pxToMm);
        }
      });

      const links: PendingLink[] = [];
      el.querySelectorAll<HTMLElement>('[data-pdf-link-target]').forEach((linkNode) => {
        const targetId = linkNode.getAttribute('data-pdf-link-target');
        if (!targetId) return;
        const lRect = linkNode.getBoundingClientRect();
        if (lRect.width <= 0 || lRect.height <= 0) return;
        links.push({
          xMm: Math.max(0, (lRect.left - rect.left) * pxToMm),
          yInBlockMm: Math.max(0, (lRect.top - rect.top) * pxToMm),
          wMm: lRect.width * pxToMm,
          hMm: lRect.height * pxToMm,
          targetId,
        });
      });

      const captured = await captureBlock(el, i, blockWidth, blockHeight, targetWidthMm);
      const isLast = i === total - 1;
      captures.push({
        imgData: captured.imgData,
        heightMm: captured.heightMm,
        gapAfterMm: isLast ? 0 : gapMm,
        anchorsMm,
        links,
      });

      await yieldToMainThread();
    }

    destroySharedContext();

    onProgress?.('Montando PDF contínuo...');

    const totalHeightMm = captures.reduce(
      (sum, item) => sum + item.heightMm + item.gapAfterMm,
      0
    );

    // Mantém proporção exata dentro de 4950mm para garantir 1 página única compatível em todos os leitores
    const fitScale = totalHeightMm > MAX_PDF_AXIS_MM ? MAX_PDF_AXIS_MM / totalHeightMm : 1;

    const pageWidthMm = Number((targetWidthMm * fitScale).toFixed(2));
    const pageHeightMm = Number((totalHeightMm * fitScale).toFixed(2));

    const pdf = new jsPDF({
      orientation: pageHeightMm >= pageWidthMm ? 'portrait' : 'landscape',
      unit: 'mm',
      format: [pageWidthMm, pageHeightMm],
      compress: true,
      putOnlyUsedFonts: true,
      floatPrecision: 16,
    });

    pdf.setProperties({
      title,
      subject,
      author: 'Assessment',
      creator: 'Relatório Completo Contínuo',
    });

    fillPageBackground(pdf, pageWidthMm, pageHeightMm);

    // Calcula posição Y absoluta de todas as âncoras no documento final
    const absoluteAnchorsMm = new Map<string, number>();
    let yCursor = 0;
    for (let i = 0; i < captures.length; i++) {
      const block = captures[i];
      Object.entries(block.anchorsMm).forEach(([id, relY]) => {
        if (!absoluteAnchorsMm.has(id)) {
          absoluteAnchorsMm.set(id, yCursor + relY * fitScale);
        }
      });

      const scaledHeight = block.heightMm * fitScale;
      pdf.addImage(
        block.imgData,
        'JPEG',
        0,
        yCursor,
        pageWidthMm,
        scaledHeight,
        undefined,
        'FAST'
      );
      yCursor += (block.heightMm + block.gapAfterMm) * fitScale;
      block.imgData = '';
    }

    // Registra links internos clicáveis do Sumário Dinâmico e botões "Voltar ao Sumário"
    let linkCursorY = 0;
    for (let i = 0; i < captures.length; i++) {
      const block = captures[i];
      for (const link of block.links) {
        const targetY = absoluteAnchorsMm.get(link.targetId);
        if (targetY === undefined) continue;
        const absX = link.xMm * fitScale;
        const absY = linkCursorY + link.yInBlockMm * fitScale;
        const absW = link.wMm * fitScale;
        const absH = link.hMm * fitScale;
        const clampedTargetY = Math.max(0, Math.min(pageHeightMm, targetY));
        pdf.link(absX, absY, absW, absH, {
          pageNumber: 1,
          top: clampedTargetY,
          magFactor: 'XYZ',
        });
      }
      linkCursorY += (block.heightMm + block.gapAfterMm) * fitScale;
    }

    captures.length = 0;

    restoreDom();

    onProgress?.('Finalizando download...');
    await pdf.save(sanitizedFile, { returnPromise: true });
  } finally {
    destroySharedContext();
    restoreDom();
  }
}
