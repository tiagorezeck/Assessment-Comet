import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { createContext, destroyContext, domToJpeg } from 'modern-screenshot';

export type PdfExportMode = 'auto' | 'single' | 'paged';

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

interface CaptureProfile {
  isConstrained: boolean;
  maxScale: number;
  maxCanvasDimPx: number;
  maxCanvasAreaPx: number;
  jpegQuality: number;
  fallbackMaxScale: number;
  timeoutMs: number;
}

const A4_PORTRAIT_WIDTH_PX = 794; // 210mm @ 96 DPI
const A4_PORTRAIT_WIDTH_MM = 210;
const A4_PORTRAIT_HEIGHT_MM = 297;
const A4_LANDSCAPE_WIDTH_PX = 1123; // 297mm @ 96 DPI
const A4_LANDSCAPE_WIDTH_MM = 297;
const A4_LANDSCAPE_HEIGHT_MM = 210;
const MAX_PDF_AXIS_MM = 4950; // Abaixo do limite ISO 32000 (14.400pt ≈ 5080mm)

function detectConstrainedDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return false;
  }

  const nav = navigator as Navigator & {
    userAgentData?: { mobile?: boolean };
    deviceMemory?: number;
  };

  if (nav.userAgentData?.mobile === true) return true;
  if (/Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Mobile/i.test(nav.userAgent || '')) {
    return true;
  }
  if (typeof window.matchMedia === 'function') {
    if (window.matchMedia('(max-width: 767px)').matches) return true;
    if (window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1024) {
      return true;
    }
  }
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) {
    return true;
  }

  return false;
}

function getCaptureProfile(isConstrained: boolean): CaptureProfile {
  if (isConstrained) {
    return {
      isConstrained: true,
      maxScale: 1.25,
      maxCanvasDimPx: 4096,
      maxCanvasAreaPx: 4_194_304, // ~4 MP (seguro para Safari iOS e WebViews Android)
      jpegQuality: 0.78,
      fallbackMaxScale: 1.1,
      timeoutMs: 20000,
    };
  }

  return {
    isConstrained: false,
    maxScale: 1.85,
    maxCanvasDimPx: 9500,
    maxCanvasAreaPx: 25_000_000,
    jpegQuality: 0.9,
    fallbackMaxScale: 1.5,
    timeoutMs: 15000,
  };
}

function computeSafeScale(
  widthPx: number,
  heightPx: number,
  maxScale: number,
  profile: CaptureProfile
): number {
  const safeW = Math.max(1, widthPx);
  const safeH = Math.max(1, heightPx);
  const byDim = Math.min(profile.maxCanvasDimPx / safeW, profile.maxCanvasDimPx / safeH);
  const byArea = Math.sqrt(profile.maxCanvasAreaPx / (safeW * safeH));
  const hardLimit = Math.max(0.25, Math.min(maxScale, byDim, byArea));
  return hardLimit;
}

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

function yieldToMainThread(delayMs = 0): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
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
 * Renderiza cada bloco do relatório em HTML normalizado (largura A4,
 * tema claro isolado e dimensões SVG congeladas) com limites adaptativos de
 * memória e qualidade JPEG. No desktop mantém PDF contínuo de página única;
 * no mobile (ou quando `mode: 'paged'`) usa paginação A4 automática com
 * streaming e liberação imediata de memória por bloco.
 */
export async function exportSinglePagePdf({
  containerElement,
  fileName,
  title = 'Relatório Completo - Assessment COMET',
  subject = 'Avaliação Comportamental Assessment COMET',
  blockSelector = '.complete-report-block',
  gapMm = 4,
  orientation = 'portrait',
  mode = 'auto',
  pageMarginMm = 6,
  onProgress,
}: SinglePagePdfOptions): Promise<void> {
  const isLandscape = orientation === 'landscape';
  const targetWidthPx = isLandscape ? A4_LANDSCAPE_WIDTH_PX : A4_PORTRAIT_WIDTH_PX;
  const targetWidthMm = isLandscape ? A4_LANDSCAPE_WIDTH_MM : A4_PORTRAIT_WIDTH_MM;
  const targetHeightMm = isLandscape ? A4_LANDSCAPE_HEIGHT_MM : A4_PORTRAIT_HEIGHT_MM;

  const isConstrained = detectConstrainedDevice();
  const profile = getCaptureProfile(isConstrained);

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
    const primaryScale = computeSafeScale(
      blockWidth,
      blockHeight,
      profile.maxScale,
      profile
    );

    const tryNativeCapture = async (scale: number): Promise<string> => {
      if (!sharedContext) throw new Error('Shared context unavailable');
      sharedContext.node = el;
      sharedContext.width = blockWidth;
      sharedContext.height = blockHeight;
      sharedContext.scale = scale;
      sharedContext.dpi = Math.round(96 * scale);
      sharedContext.quality = profile.jpegQuality;
      const dataUrl = await domToJpeg(sharedContext);
      if (!dataUrl || dataUrl.length < 128) {
        throw new Error('Empty native HTML capture');
      }
      return dataUrl;
    };

    try {
      const imgData = await tryNativeCapture(primaryScale);
      return {
        imgData,
        heightMm: (blockHeight * drawWidthMm) / blockWidth,
      };
    } catch (nativeErr) {
      // Segunda tentativa em escala reduzida antes de acionar html2canvas
      const retryScale = Math.max(0.25, primaryScale * 0.72);
      if (retryScale < primaryScale - 0.08) {
        try {
          const retryImg = await tryNativeCapture(retryScale);
          return {
            imgData: retryImg,
            heightMm: (blockHeight * drawWidthMm) / blockWidth,
          };
        } catch {
          // Segue para o fallback html2canvas abaixo
        }
      }

      console.warn(
        `[exportSinglePagePdf] Fallback html2canvas no bloco ${index + 1}:`,
        nativeErr
      );

      const fallbackScale = computeSafeScale(
        blockWidth,
        blockHeight,
        Math.min(profile.fallbackMaxScale, primaryScale),
        profile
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
        const imgData = canvas.toDataURL('image/jpeg', profile.jpegQuality);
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
    onProgress?.('Preparando HTML e fontes...');

    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }

    // Garante layout exato de folha A4 (794px retrato ou 1123px paisagem) independente do dispositivo
    const currentWidth = containerElement.getBoundingClientRect().width;
    if (currentWidth < targetWidthPx - 4 || currentWidth > targetWidthPx + 4) {
      containerElement.style.width = `${targetWidthPx}px`;
      containerElement.style.maxWidth = `${targetWidthPx}px`;
      containerElement.style.margin = '0 auto';
    }

    if (typeof document !== 'undefined' && document.fonts) {
      await document.fonts.ready;
    }

    // Aguarda 2 frames para reflow de Recharts/grids na largura A4 alvo e tema claro
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))
    );

    // Congela dimensões reais em px de todos os gráficos SVG / Recharts antes de serializar o HTML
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

    // Estima altura total para decidir modo automático (A4 paginado no mobile ou relatórios acima do limite ISO)
    const estimatedTotalHeightMm = blocks.reduce((sum, el, idx) => {
      const rect = el.getBoundingClientRect();
      const bw = Math.max(1, Math.round(rect.width || targetWidthPx));
      const bh = Math.max(1, Math.round(el.scrollHeight || rect.height || 800));
      const isLast = idx === total - 1;
      return sum + (bh * targetWidthMm) / bw + (isLast ? 0 : gapMm);
    }, 0);

    const usePagedMode =
      mode === 'paged' ||
      (mode === 'auto' &&
        (isConstrained || estimatedTotalHeightMm > MAX_PDF_AXIS_MM));

    // Inicializa contexto único de renderização HTML nativa (cacheia fontes e /logo.png uma só vez)
    sharedContext = await createContext(blocks[0], {
      autoDestruct: false,
      type: 'image/jpeg',
      quality: profile.jpegQuality,
      backgroundColor: '#f8fafc',
      maximumCanvasSize: profile.maxCanvasDimPx,
      drawImageInterval: isConstrained ? 30 : 20,
      timeout: profile.timeoutMs,
      filter: shouldIncludeNode,
      onCloneNode: lockVectorDimensionsInClone,
    });

    const sanitizedFile = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;

    if (usePagedMode) {
      // MODO A4 PAGINADO (Streaming: insere cada bloco no PDF e libera a imagem imediatamente)
      const marginMm = Math.max(0, Math.min(20, pageMarginMm));
      const contentWidthMm = targetWidthMm - marginMm * 2;
      const contentHeightMm = targetHeightMm - marginMm * 2;

      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [targetWidthMm, targetHeightMm],
        compress: true,
        putOnlyUsedFonts: true,
        floatPrecision: 8,
      });

      pdf.setProperties({
        title,
        subject: `${subject} (A4 Paginado)`,
        author: 'Instituto COMET Assessment',
        creator: 'Sistema COMET Assessment (A4 Paginado · Otimizado)',
      });

      fillPageBackground(pdf, targetWidthMm, targetHeightMm);
      let yCursorMm = marginMm;
      let pageCount = 1;

      for (let i = 0; i < total; i++) {
        const el = blocks[i];
        onProgress?.(
          isConstrained
            ? `Gerando seção ${i + 1} de ${total} (modo leve)...`
            : `Gerando seção ${i + 1} de ${total}...`
        );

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
          // Bloco maior que 1 folha A4: inicia página limpa e ajusta proporcionalmente sem cortar conteúdo
          if (yCursorMm > marginMm + 0.5) {
            pdf.addPage();
            pageCount++;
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
          pageCount++;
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

        // Libera imediatamente a string base64 antes de avançar para o próximo bloco
        captured.imgData = '';
        captured = null;

        if (drawHeightMm >= contentHeightMm - 0.5) {
          yCursorMm = targetHeightMm;
        } else {
          yCursorMm += drawHeightMm + gapMm;
        }

        // Cede um ciclo ao navegador para liberar buffers de canvas/imagem entre seções
        await yieldToMainThread(isConstrained ? 16 : 0);
      }

      // Libera cache de fontes/imagens e restaura DOM antes de serializar o arquivo PDF final
      destroySharedContext();
      restoreDom();

      onProgress?.(`Finalizando PDF (${pageCount} ${pageCount === 1 ? 'página' : 'páginas'})...`);
      await pdf.save(sanitizedFile, { returnPromise: true });
      return;
    }

    // MODO PÁGINA ÚNICA CONTÍNUA (Desktop)
    const captures: CapturedBlock[] = [];

    for (let i = 0; i < total; i++) {
      const el = blocks[i];
      onProgress?.(`Renderizando seção ${i + 1} de ${total}...`);

      const rect = el.getBoundingClientRect();
      const blockWidth = Math.max(1, Math.round(rect.width || targetWidthPx));
      const blockHeight = Math.max(
        1,
        Math.round(el.scrollHeight || rect.height || 800)
      );

      const captured = await captureBlock(el, i, blockWidth, blockHeight, targetWidthMm);
      const isLast = i === total - 1;
      captures.push({
        imgData: captured.imgData,
        heightMm: captured.heightMm,
        gapAfterMm: isLast ? 0 : gapMm,
      });

      await yieldToMainThread(0);
    }

    // Contexto HTML não é mais necessário durante a montagem do PDF
    destroySharedContext();

    onProgress?.('Gerando PDF em página única...');

    const totalHeightMm = captures.reduce(
      (sum, item) => sum + item.heightMm + item.gapAfterMm,
      0
    );

    // Mantém proporção exata dentro de 4950mm para garantir compatibilidade em todos os leitores.
    const fitScale = totalHeightMm > MAX_PDF_AXIS_MM ? MAX_PDF_AXIS_MM / totalHeightMm : 1;

    const pageWidthMm = Number((targetWidthMm * fitScale).toFixed(2));
    const pageHeightMm = Number((totalHeightMm * fitScale).toFixed(2));

    const pdf = new jsPDF({
      orientation: pageHeightMm >= pageWidthMm ? 'portrait' : 'landscape',
      unit: 'mm',
      format: [pageWidthMm, pageHeightMm],
      compress: true,
      putOnlyUsedFonts: true,
      floatPrecision: 8,
    });

    pdf.setProperties({
      title,
      subject,
      author: 'Instituto COMET Assessment',
      creator: 'Sistema COMET Assessment (HTML -> Motor Nativo -> Página Única)',
    });

    fillPageBackground(pdf, pageWidthMm, pageHeightMm);

    let yCursor = 0;
    for (let i = 0; i < captures.length; i++) {
      const block = captures[i];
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
      // Descarta imediatamente cada base64 já gravado no documento PDF
      block.imgData = '';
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
