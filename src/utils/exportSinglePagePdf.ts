import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { createContext, destroyContext, domToJpeg } from 'modern-screenshot';

export interface SinglePagePdfOptions {
  containerElement: HTMLElement;
  fileName: string;
  title?: string;
  subject?: string;
  blockSelector?: string;
  gapMm?: number;
  orientation?: 'portrait' | 'landscape';
  onProgress?: (message: string) => void;
}

interface CapturedBlock {
  imgData: string;
  heightMm: number;
  gapAfterMm: number;
}

const A4_PORTRAIT_WIDTH_PX = 794; // 210mm @ 96 DPI
const A4_PORTRAIT_WIDTH_MM = 210;
const A4_LANDSCAPE_WIDTH_PX = 1123; // 297mm @ 96 DPI
const A4_LANDSCAPE_WIDTH_MM = 297;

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
 * Converte primeiro cada bloco do relatório em HTML normalizado (largura A4,
 * tema claro isolado e dimensões SVG congeladas) e renderiza via motor gráfico
 * nativo do navegador (SVG <foreignObject> com cache único de fontes/imagens),
 * montando um PDF CONTÍNUO DE PÁGINA ÚNICA com fallback automático por bloco.
 */
export async function exportSinglePagePdf({
  containerElement,
  fileName,
  title = 'Relatório Completo - Assessment COMET',
  subject = 'Avaliação Comportamental Assessment COMET',
  blockSelector = '.complete-report-block',
  gapMm = 4,
  orientation = 'portrait',
  onProgress,
}: SinglePagePdfOptions): Promise<void> {
  const targetWidthPx =
    orientation === 'landscape' ? A4_LANDSCAPE_WIDTH_PX : A4_PORTRAIT_WIDTH_PX;
  const targetWidthMm =
    orientation === 'landscape' ? A4_LANDSCAPE_WIDTH_MM : A4_PORTRAIT_WIDTH_MM;

  const wasDark =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark');

  const prevContainerWidth = containerElement.style.width;
  const prevContainerMaxWidth = containerElement.style.maxWidth;
  const prevContainerMargin = containerElement.style.margin;

  const markedElements: Element[] = [];
  let sharedContext: Awaited<ReturnType<typeof createContext>> | null = null;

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
    const captures: CapturedBlock[] = [];

    // Inicializa contexto único de renderização HTML nativa (cacheia fontes e /logo.png uma só vez)
    sharedContext = await createContext(blocks[0], {
      autoDestruct: false,
      type: 'image/jpeg',
      quality: 0.92,
      backgroundColor: '#f8fafc',
      maximumCanvasSize: 10000,
      drawImageInterval: 20,
      timeout: 15000,
      filter: shouldIncludeNode,
      onCloneNode: lockVectorDimensionsInClone,
    });

    for (let i = 0; i < total; i++) {
      const el = blocks[i];
      onProgress?.(`Renderizando seção ${i + 1} de ${total}...`);

      const rect = el.getBoundingClientRect();
      const blockWidth = Math.max(1, Math.round(rect.width || targetWidthPx));
      const blockHeight = Math.max(
        1,
        Math.round(el.scrollHeight || rect.height || 800)
      );
      const safeScale = Math.max(
        1,
        Math.min(1.85, 9500 / Math.max(1, blockHeight))
      );

      let imgData = '';
      let heightMm = (blockHeight * targetWidthMm) / blockWidth;

      try {
        sharedContext.node = el;
        sharedContext.width = blockWidth;
        sharedContext.height = blockHeight;
        sharedContext.scale = safeScale;
        sharedContext.dpi = Math.round(96 * safeScale);

        imgData = await domToJpeg(sharedContext);
        if (!imgData || imgData.length < 128) {
          throw new Error('Empty native HTML capture');
        }
      } catch (nativeErr) {
        console.warn(
          `[exportSinglePagePdf] Fallback html2canvas no bloco ${i + 1}:`,
          nativeErr
        );
        const fallbackScale = Math.max(
          0.9,
          Math.min(1.5, 9500 / Math.max(1, blockHeight))
        );
        const canvas = await html2canvas(el, {
          scale: fallbackScale,
          useCORS: true,
          logging: false,
          backgroundColor: '#f8fafc',
          allowTaint: true,
          scrollX: 0,
          scrollY: 0,
          windowWidth: targetWidthPx,
        });
        imgData = canvas.toDataURL('image/jpeg', 0.92);
        heightMm = (canvas.height * targetWidthMm) / canvas.width;
        canvas.width = 1;
        canvas.height = 1;
      }

      const isLast = i === total - 1;
      captures.push({
        imgData,
        heightMm,
        gapAfterMm: isLast ? 0 : gapMm,
      });
    }

    onProgress?.('Gerando PDF em página única...');

    const totalHeightMm = captures.reduce(
      (sum, item) => sum + item.heightMm + item.gapAfterMm,
      0
    );

    // O padrão PDF (ISO 32000) limita dimensões por página a 14.400pt (~5080mm).
    // Mantemos proporção exata dentro de 4950mm para garantir 1 página única compatível em todos os leitores.
    const maxPdfAxisMm = 4950;
    const fitScale = totalHeightMm > maxPdfAxisMm ? maxPdfAxisMm / totalHeightMm : 1;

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
      author: 'Instituto COMET Assessment',
      creator: 'Sistema COMET Assessment (HTML -> Motor Nativo -> Página Única)',
    });

    pdf.setFillColor(248, 250, 252);
    pdf.rect(0, 0, pageWidthMm, pageHeightMm, 'F');

    let yCursor = 0;
    for (const block of captures) {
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
    }

    onProgress?.('Finalizando download...');
    const sanitizedFile = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    await pdf.save(sanitizedFile, { returnPromise: true });
  } finally {
    if (sharedContext) {
      destroyContext(sharedContext);
    }
    markedElements.forEach((node) => {
      node.removeAttribute('data-pdf-w');
      node.removeAttribute('data-pdf-h');
    });
    containerElement.style.width = prevContainerWidth;
    containerElement.style.maxWidth = prevContainerMaxWidth;
    containerElement.style.margin = prevContainerMargin;
    if (wasDark) {
      document.documentElement.classList.add('dark');
    }
  }
}
