import { AuthUser } from '../types/auth';
import { resolveTestIconUrl } from '../config/testIcons';

interface ExportHtmlReportOptions {
  activeUser: Pick<AuthUser, 'name'>;
  generationDate: string;
  reportContainerElement: HTMLElement;
  reportTitle?: string;
  testId?: string;
  iconUrl?: string;
}

interface ChartItemMeta {
  title: string;
  chart: string;
  value?: string;
  series?: string;
  color?: string;
  note?: string;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/-->/g, '--\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function collectEmbeddedStyles(): string {
  if (typeof document === 'undefined') return '';
  const chunks: string[] = [];
  for (let i = 0; i < document.styleSheets.length; i++) {
    const sheet = document.styleSheets[i];
    try {
      const rules = sheet.cssRules;
      if (!rules) continue;
      for (let j = 0; j < rules.length; j++) {
        chunks.push(rules[j].cssText);
      }
    } catch {
      // Folha externa com CORS restrito: ignorada com segurança
    }
  }
  return chunks.join('\n');
}

/**
 * Converte todas as imagens (incluindo logos em `/assets/...`) para data URI base64
 * para que apareçam 100% offline em todos os relatórios HTML.
 */
async function inlineAllImages(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img'));
  const cache = new Map<string, string>();

  const toDataUrl = async (rawSrc: string): Promise<string | null> => {
    if (!rawSrc || rawSrc.startsWith('data:')) return rawSrc || null;
    if (cache.has(rawSrc)) return cache.get(rawSrc) || null;
    try {
      const absoluteUrl = new URL(rawSrc, window.location.origin).href;
      const res = await fetch(absoluteUrl);
      if (!res.ok) return null;
      const blob = await res.blob();
      const dataUrl = await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
      if (dataUrl) cache.set(rawSrc, dataUrl);
      return dataUrl;
    } catch {
      return null;
    }
  };

  await Promise.all(
    imgs.map(async (img) => {
      const src = img.getAttribute('src') || '';
      if (!src || src.startsWith('data:')) return;
      const embedded = await toDataUrl(src);
      if (embedded) {
        img.setAttribute('src', embedded);
      }
    })
  );
}

async function fetchUrlAsDataUrl(rawUrl: string): Promise<string | null> {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('data:')) return rawUrl;
  try {
    const absoluteUrl = new URL(rawUrl, window.location.origin).href;
    const res = await fetch(absoluteUrl);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

function buildFallbackSvgIconDataUrl(reportTitle: string): string {
  const cleaned = reportTitle
    .replace(/relatório\s+completo/i, '')
    .replace(/relatório/i, '')
    .trim();
  const initials =
    cleaned
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'C';
  const safeInitials = escapeHtml(initials);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0f172a"/><rect x="3" y="3" width="58" height="58" rx="13" fill="none" stroke="#F26522" stroke-width="3"/><text x="32" y="40" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="24" fill="#ffffff">${safeInitials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function resolveReportIconDataUrl(
  reportTitle: string,
  testId?: string,
  customIconUrl?: string
): Promise<string> {
  const candidateUrl = customIconUrl || resolveTestIconUrl(testId, reportTitle);
  if (candidateUrl) {
    const dataUrl = await fetchUrlAsDataUrl(candidateUrl);
    if (dataUrl) return dataUrl;
  }
  return buildFallbackSvgIconDataUrl(reportTitle);
}

function cleanText(raw: string | null | undefined, max = 140): string {
  const normalized = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  return normalized.length > max ? `${normalized.slice(0, max - 1)}…` : normalized;
}

function findNearestChartHeading(el: Element): string {
  let curr: Element | null = el;
  for (let depth = 0; depth < 6 && curr; depth++) {
    const heading = curr.querySelector('h4, h3, h2');
    const txt = cleanText(heading?.textContent, 80);
    if (txt && txt.length >= 3) return txt;
    curr = curr.parentElement;
  }
  return 'Gráfico';
}

function extractColorFromEl(el: Element): string | undefined {
  const attrFill = el.getAttribute('fill');
  if (attrFill && attrFill !== 'none' && attrFill !== 'transparent' && !attrFill.startsWith('url(')) {
    return attrFill;
  }
  const childPath = el.querySelector('path, rect, circle');
  const childFill = childPath?.getAttribute('fill');
  if (
    childFill &&
    childFill !== 'none' &&
    childFill !== 'transparent' &&
    !childFill.startsWith('url(')
  ) {
    return childFill;
  }
  const attrStroke = el.getAttribute('stroke') || childPath?.getAttribute('stroke');
  if (attrStroke && attrStroke !== 'none' && attrStroke !== 'transparent') {
    return attrStroke;
  }
  return undefined;
}

function rectCenter(r: DOMRect): { x: number; y: number } {
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function pickNearestLabel(
  target: DOMRect,
  candidates: Array<{ text: string; rect: DOMRect }>,
  axis: 'x' | 'y' | 'both'
): string {
  if (candidates.length === 0) return '';
  const tc = rectCenter(target);
  let best = '';
  let bestDist = Infinity;
  for (const c of candidates) {
    const cc = rectCenter(c.rect);
    const dist =
      axis === 'x'
        ? Math.abs(cc.x - tc.x)
        : axis === 'y'
        ? Math.abs(cc.y - tc.y)
        : Math.hypot(cc.x - tc.x, cc.y - tc.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = c.text;
    }
  }
  return best;
}

/**
 * Lê as posições reais na DOM viva antes da clonagem e gera metadados precisos
 * de tooltip/card interativo (sem alterar a DOM original).
 */
function buildChartMetaMap(
  liveRoot: HTMLElement,
  cloneRoot: HTMLElement
): void {
  const liveCharts = Array.from(liveRoot.querySelectorAll('.recharts-wrapper'));
  const cloneCharts = Array.from(cloneRoot.querySelectorAll('.recharts-wrapper'));

  liveCharts.forEach((liveChart, chartIdx) => {
    const cloneChart = cloneCharts[chartIdx];
    if (!cloneChart) return;
    const chartTitle = findNearestChartHeading(liveChart);

    // Legenda de séries
    const legendItems = Array.from(liveChart.querySelectorAll('.recharts-legend-item')).map((li) => ({
      text: cleanText(li.textContent, 60),
      color:
        li.querySelector('.recharts-legend-icon')?.getAttribute('fill') ||
        li.querySelector('path, rect')?.getAttribute('fill') ||
        (li.querySelector('.recharts-legend-item-text') as HTMLElement | null)?.style?.color ||
        undefined,
    }));

    // Ticks de eixo cartesiano (X e Y)
    const xTicks = Array.from(
      liveChart.querySelectorAll('.recharts-xAxis .recharts-cartesian-axis-tick-value')
    )
      .map((t) => ({ text: cleanText(t.textContent, 64), rect: t.getBoundingClientRect() }))
      .filter((t) => t.text && t.rect.width > 0);

    const yTicks = Array.from(
      liveChart.querySelectorAll('.recharts-yAxis .recharts-cartesian-axis-tick-value')
    )
      .map((t) => ({ text: cleanText(t.textContent, 64), rect: t.getBoundingClientRect() }))
      .filter((t) => t.text && t.rect.height > 0);

    const valueLabels = Array.from(liveChart.querySelectorAll('.recharts-label-list text, .recharts-label'))
      .map((t) => ({ text: cleanText(t.textContent, 40), rect: t.getBoundingClientRect() }))
      .filter((t) => t.text && t.rect.width > 0);

    const isHorizontalBar =
      yTicks.some((t) => /[a-zA-ZÀ-ú]/.test(t.text)) &&
      xTicks.every((t) => !/[a-zA-ZÀ-ú]{2,}/.test(t.text));

    // 1) Barras (BarChart)
    const liveBarGroups = Array.from(liveChart.querySelectorAll('.recharts-bar'));
    const cloneBarGroups = Array.from(cloneChart.querySelectorAll('.recharts-bar'));
    liveBarGroups.forEach((lGroup, gIdx) => {
      const cGroup = cloneBarGroups[gIdx];
      if (!cGroup) return;
      const series = legendItems[gIdx]?.text || undefined;
      const liveRects = Array.from(lGroup.querySelectorAll('.recharts-bar-rectangle'));
      const cloneRects = Array.from(cGroup.querySelectorAll('.recharts-bar-rectangle'));
      liveRects.forEach((lr, rIdx) => {
        const cr = cloneRects[rIdx];
        if (!cr) return;
        const rect = lr.getBoundingClientRect();
        const label = isHorizontalBar
          ? pickNearestLabel(rect, yTicks, 'y')
          : pickNearestLabel(rect, xTicks, 'x');
        const value = valueLabels.length
          ? pickNearestLabel(rect, valueLabels, 'both')
          : undefined;
        const meta: ChartItemMeta = {
          chart: chartTitle,
          title: label || series || `Item ${rIdx + 1}`,
          value,
          series,
          color: extractColorFromEl(lr) || legendItems[gIdx]?.color,
          note: 'Clique fora ou pressione Esc para fechar este card.',
        };
        cr.setAttribute('data-comet-chart-item', JSON.stringify(meta));
      });
    });

    // 2) Fatias (PieChart / DonutChart)
    const liveSectors = Array.from(liveChart.querySelectorAll('.recharts-pie-sector'));
    const cloneSectors = Array.from(cloneChart.querySelectorAll('.recharts-pie-sector'));
    liveSectors.forEach((ls, sIdx) => {
      const cs = cloneSectors[sIdx];
      if (!cs) return;
      const legend = legendItems[sIdx];
      const pieLabels = Array.from(liveChart.querySelectorAll('.recharts-pie-label-text'))
        .map((t) => ({ text: cleanText(t.textContent, 60), rect: t.getBoundingClientRect() }))
        .filter((t) => t.text);
      const nearLabel = pieLabels.length
        ? pickNearestLabel(ls.getBoundingClientRect(), pieLabels, 'both')
        : '';
      const meta: ChartItemMeta = {
        chart: chartTitle,
        title: legend?.text || nearLabel || `Segmento ${sIdx + 1}`,
        value: legend?.text && nearLabel ? nearLabel : undefined,
        color: extractColorFromEl(ls) || legend?.color,
      };
      cs.setAttribute('data-comet-chart-item', JSON.stringify(meta));
    });

    // 3) RadarChart (ticks angulares, pontos e polígonos)
    const angleTicks = Array.from(
      liveChart.querySelectorAll('.recharts-polar-angle-axis-tick')
    ).map((t) => ({
      text: cleanText(t.textContent, 70),
      rect: t.getBoundingClientRect(),
    })).filter((t) => t.text);

    const cloneAngleTicks = Array.from(
      cloneChart.querySelectorAll('.recharts-polar-angle-axis-tick')
    );
    const liveAngleTicks = Array.from(
      liveChart.querySelectorAll('.recharts-polar-angle-axis-tick')
    );
    liveAngleTicks.forEach((lt, tIdx) => {
      const ct = cloneAngleTicks[tIdx];
      if (!ct) return;
      const label = cleanText(lt.textContent, 70);
      if (!label) return;
      const meta: ChartItemMeta = {
        chart: chartTitle,
        title: label,
        series: legendItems.length ? legendItems.map((l) => l.text).filter(Boolean).join(' · ') : undefined,
        color: legendItems[0]?.color,
        note: 'Dimensão avaliada no gráfico radar. Consulte os detalhes abaixo neste slide.',
      };
      ct.setAttribute('data-comet-chart-item', JSON.stringify(meta));
    });

    const liveRadarGroups = Array.from(liveChart.querySelectorAll('.recharts-radar'));
    const cloneRadarGroups = Array.from(cloneChart.querySelectorAll('.recharts-radar'));
    liveRadarGroups.forEach((lGroup, gIdx) => {
      const cGroup = cloneRadarGroups[gIdx];
      if (!cGroup) return;
      const series = legendItems[gIdx]?.text || undefined;
      const color = extractColorFromEl(lGroup.querySelector('.recharts-radar-polygon') || lGroup) || legendItems[gIdx]?.color;
      const liveDots = Array.from(lGroup.querySelectorAll('.recharts-radar-dot, .recharts-dot'));
      const cloneDots = Array.from(cGroup.querySelectorAll('.recharts-radar-dot, .recharts-dot'));
      liveDots.forEach((ld, dIdx) => {
        const cd = cloneDots[dIdx];
        if (!cd) return;
        const axisLabel = pickNearestLabel(ld.getBoundingClientRect(), angleTicks, 'both');
        const meta: ChartItemMeta = {
          chart: chartTitle,
          title: axisLabel || series || `Ponto ${dIdx + 1}`,
          series,
          color,
        };
        cd.setAttribute('data-comet-chart-item', JSON.stringify(meta));
      });

      const clonePoly = cGroup.querySelector('.recharts-radar-polygon');
      if (clonePoly && !clonePoly.hasAttribute('data-comet-chart-item')) {
        const meta: ChartItemMeta = {
          chart: chartTitle,
          title: series || chartTitle,
          color,
          note: angleTicks.length
            ? `Eixos: ${angleTicks.map((a) => a.text).slice(0, 8).join(', ')}`
            : undefined,
        };
        clonePoly.setAttribute('data-comet-chart-item', JSON.stringify(meta));
      }
    });

    // 4) Linhas, áreas e pontos (LineChart / AreaChart / ScatterChart)
    const liveLineGroups = Array.from(
      liveChart.querySelectorAll('.recharts-line, .recharts-area, .recharts-scatter')
    );
    const cloneLineGroups = Array.from(
      cloneChart.querySelectorAll('.recharts-line, .recharts-area, .recharts-scatter')
    );
    liveLineGroups.forEach((lGroup, gIdx) => {
      const cGroup = cloneLineGroups[gIdx];
      if (!cGroup) return;
      const series = legendItems[gIdx]?.text || undefined;
      const color = extractColorFromEl(lGroup) || legendItems[gIdx]?.color;
      const liveDots = Array.from(lGroup.querySelectorAll('.recharts-dot, .recharts-scatter-symbol'));
      const cloneDots = Array.from(cGroup.querySelectorAll('.recharts-dot, .recharts-scatter-symbol'));
      liveDots.forEach((ld, dIdx) => {
        const cd = cloneDots[dIdx];
        if (!cd) return;
        const label = pickNearestLabel(ld.getBoundingClientRect(), xTicks, 'x');
        const value = valueLabels.length
          ? pickNearestLabel(ld.getBoundingClientRect(), valueLabels, 'both')
          : undefined;
        const meta: ChartItemMeta = {
          chart: chartTitle,
          title: label || series || `Ponto ${dIdx + 1}`,
          value,
          series,
          color,
        };
        cd.setAttribute('data-comet-chart-item', JSON.stringify(meta));
      });
    });
  });

  // 5) Nós interativos em SVGs customizados (ex.: rede de Dons, radares TCI/IE/Tríade/BigFive, quadrante DISC)
  const liveSvgs = Array.from(liveRoot.querySelectorAll('svg')).filter(
    (s) => !s.closest('.recharts-wrapper')
  );
  const cloneSvgs = Array.from(cloneRoot.querySelectorAll('svg')).filter(
    (s) => !s.closest('.recharts-wrapper')
  );

  liveSvgs.forEach((liveSvg, sIdx) => {
    const cloneSvg = cloneSvgs[sIdx];
    if (!cloneSvg) return;
    const rect = liveSvg.getBoundingClientRect();
    if (rect.width < 110 || rect.height < 90) return;

    const chartTitle =
      cleanText(liveSvg.getAttribute('aria-label'), 80) || findNearestChartHeading(liveSvg);

    const liveRoleButtons = Array.from(liveSvg.querySelectorAll('[role="button"], [aria-label]'));
    const cloneRoleButtons = Array.from(cloneSvg.querySelectorAll('[role="button"], [aria-label]'));
    liveRoleButtons.forEach((lb, bIdx) => {
      const cb = cloneRoleButtons[bIdx];
      if (!cb || cb.hasAttribute('data-comet-chart-item')) return;
      const aria = cleanText(lb.getAttribute('aria-label'), 140);
      const titleTag = cleanText(lb.querySelector('title')?.textContent, 140);
      const label = aria || titleTag || cleanText(lb.textContent, 90);
      if (!label) return;
      const scoreMatch = label.match(/(\d+(?:[.,]\d+)?\s*(?:\/\s*\d+|%))/);
      const meta: ChartItemMeta = {
        chart: chartTitle,
        title: label.replace(/^Ver detalhes de\s+/i, ''),
        value: scoreMatch ? scoreMatch[1] : undefined,
        color: extractColorFromEl(lb),
      };
      cb.setAttribute('data-comet-chart-item', JSON.stringify(meta));
    });

    // Radares / gráficos SVG customizados com círculos de dados e rótulos <text>
    if (liveRoleButtons.length === 0) {
      const svgTexts = Array.from(liveSvg.querySelectorAll('text'))
        .map((t) => ({ text: cleanText(t.textContent, 64), rect: t.getBoundingClientRect() }))
        .filter((t) => t.text && !/^\d{1,3}$/.test(t.text));
      const liveDots = Array.from(liveSvg.querySelectorAll('circle')).filter((c) => {
        const r = Number(c.getAttribute('r') || '0');
        return r >= 2.5 && r <= 18;
      });
      const cloneDots = Array.from(cloneSvg.querySelectorAll('circle')).filter((c) => {
        const r = Number(c.getAttribute('r') || '0');
        return r >= 2.5 && r <= 18;
      });
      liveDots.forEach((ld, dIdx) => {
        const cd = cloneDots[dIdx];
        if (!cd || cd.hasAttribute('data-comet-chart-item')) return;
        const nearText = pickNearestLabel(ld.getBoundingClientRect(), svgTexts, 'both');
        const dotTitle = cleanText(ld.querySelector('title')?.textContent, 120);
        if (!nearText && !dotTitle) return;
        const meta: ChartItemMeta = {
          chart: chartTitle,
          title: dotTitle || nearText,
          color: extractColorFromEl(ld),
        };
        cd.setAttribute('data-comet-chart-item', JSON.stringify(meta));
      });
    }
  });
}

function sanitizeNode(root: HTMLElement): void {
  root
    .querySelectorAll(
      'script, iframe, object, embed, link, meta, base, form, .no-print, [data-pdf-ignore="true"]'
    )
    .forEach((node) => node.remove());

  root.querySelectorAll('.print\\:hidden').forEach((node) => {
    if (node.hasAttribute('data-pdf-link-target')) return;
    node.remove();
  });

  // Remove botões de ação genéricos, mantendo os botões de navegação do Sumário
  root.querySelectorAll('button').forEach((btn) => {
    if (btn.hasAttribute('data-pdf-link-target')) {
      btn.setAttribute('type', 'button');
      return;
    }
    btn.remove();
  });

  root.querySelectorAll('*').forEach((el) => {
    const attrs = Array.from(el.attributes);
    attrs.forEach((attr) => {
      const name = attr.name.toLowerCase();
      const value = attr.value.trim().toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
        return;
      }
      if (
        (name === 'href' || name === 'src' || name === 'xlink:href' || name === 'formaction') &&
        (value.startsWith('javascript:') ||
          value.startsWith('vbscript:') ||
          value.startsWith('data:text/html'))
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });
}

function extractSlideTitle(el: HTMLElement, index: number): string {
  if (el.id === 'report-cover') return 'Capa Oficial';
  if (el.id === 'complete-report-summary') return 'Sumário Dinâmico';
  if (el.id === 'report-back-cover') return 'Encerramento & Validação';
  const heading = el.querySelector('h1, h2, h3');
  const raw = heading?.textContent?.replace(/\s+/g, ' ').trim();
  if (raw) {
    return raw.length > 64 ? `${raw.slice(0, 61)}…` : raw;
  }
  if (index === 0) return 'Capa';
  return `Slide ${index + 1}`;
}

function buildSlidesHtml(sourceEl: HTMLElement): {
  slidesMarkup: string;
  slideTitlesJson: string;
  anchorToSlideJson: string;
  slideCount: number;
} {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  sanitizeNode(clone);

  // Separa exatamente como antes: 1 slide por capítulo/seção (.complete-report-block)
  const blockNodes = Array.from(
    clone.querySelectorAll<HTMLElement>(
      ':scope > .complete-report-block, :scope > div > .complete-report-block'
    )
  );
  const rawSlides =
    blockNodes.length > 0
      ? blockNodes
      : Array.from(clone.querySelectorAll<HTMLElement>('.complete-report-block')).filter(
          (el) => !el.parentElement?.closest('.complete-report-block')
        );

  const effectiveSlides = rawSlides.length > 0 ? rawSlides : [clone];
  const titles: string[] = [];
  const anchorToSlide: Record<string, number> = {};

  const slidesMarkup = effectiveSlides
    .map((node, idx) => {
      const title = extractSlideTitle(node, idx);
      titles.push(title);

      if (node.id && anchorToSlide[node.id] === undefined) {
        anchorToSlide[node.id] = idx;
      }
      node.querySelectorAll<HTMLElement>('[id]').forEach((n) => {
        if (n.id && anchorToSlide[n.id] === undefined) {
          anchorToSlide[n.id] = idx;
        }
      });

      const isActive = idx === 0 ? ' is-active' : '';
      const isDarkSlide = node.id === 'report-cover' || node.id === 'report-back-cover';
      const darkClass = isDarkSlide ? ' is-dark-slide' : '';

      return `
        <section class="deck-slide${isActive}${darkClass}" data-slide-index="${idx}" aria-label="${escapeHtml(title)}">
          <div class="deck-slide-inner">
            ${node.outerHTML}
          </div>
          <div class="deck-slide-page-badge" aria-hidden="true">${String(idx + 1).padStart(2, '0')} / ${String(effectiveSlides.length).padStart(2, '0')}</div>
        </section>`;
    })
    .join('\n');

  return {
    slidesMarkup,
    slideTitlesJson: safeJsonForScript(titles),
    anchorToSlideJson: safeJsonForScript(anchorToSlide),
    slideCount: effectiveSlides.length,
  };
}

export async function exportHtmlReport({
  activeUser,
  generationDate,
  reportContainerElement,
  reportTitle = 'Relatório de Avaliação',
  testId,
  iconUrl,
}: ExportHtmlReportOptions): Promise<void> {
  const rawParticipantName = activeUser.name || 'Participante';
  const safeParticipantName = escapeHtml(rawParticipantName);
  const safeGenerationDate = escapeHtml(generationDate);
  const safeReportTitle = escapeHtml(reportTitle);
  const cleanName = activeUser.name
    ? activeUser.name
        .replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '')
        .trim()
        .replace(/\s+/g, '_')
    : 'Participante';
  const cleanTitle = reportTitle
    .replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .slice(0, 40);

  // Trabalha em clone isolado para embutir logos/imagens em base64 e metadados reais dos gráficos
  const workingClone = reportContainerElement.cloneNode(true) as HTMLElement;
  buildChartMetaMap(reportContainerElement, workingClone);
  const [, reportIconDataUrl] = await Promise.all([
    inlineAllImages(workingClone),
    resolveReportIconDataUrl(reportTitle, testId, iconUrl),
  ]);
  const iconMimeType = reportIconDataUrl.startsWith('data:image/svg+xml')
    ? 'image/svg+xml'
    : 'image/png';

  const embeddedCss = collectEmbeddedStyles();
  const { slidesMarkup, slideTitlesJson, anchorToSlideJson, slideCount } =
    buildSlidesHtml(workingClone);

  const standaloneHtml = `<!doctype html>
<html lang="pt-BR" class="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>${safeReportTitle} - ${safeParticipantName}</title>
    <meta name="description" content="Relatório interativo em slides 16:9 (texto selecionável, gráficos nítidos e cards ao passar/clicar)" />
    <link rel="icon" type="${iconMimeType}" href="${reportIconDataUrl}" />
    <link rel="shortcut icon" type="${iconMimeType}" href="${reportIconDataUrl}" />
    <link rel="apple-touch-icon" href="${reportIconDataUrl}" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300..900;1,9..40,300..900&display=swap" rel="stylesheet">
    <style>${embeddedCss}</style>
    <style>
      :root {
        --deck-bg: #0b1120;
        --deck-bar: rgba(15, 23, 42, 0.96);
        --deck-accent: #F26522;
      }
      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background: var(--deck-bg) !important;
        color: #0f172a !important;
        min-height: 100dvh;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      /* Barra superior do apresentador com passador centralizado (nunca cobre o relatório) */
      .deck-toolbar {
        position: sticky;
        top: 0;
        z-index: 9999 !important;
        background: var(--deck-bar);
        backdrop-filter: blur(12px);
        color: #f8fafc;
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        padding: 10px 16px;
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center;
        gap: 12px;
        pointer-events: auto !important;
      }
      .deck-meta {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .deck-report-icon {
        width: 30px;
        height: 30px;
        border-radius: 8px;
        object-fit: contain;
        flex-shrink: 0;
        background: rgba(255, 255, 255, 0.06);
        padding: 2px;
      }
      .deck-meta-text { min-width: 0; }
      .deck-title {
        font-weight: 800;
        font-size: 13px;
        line-height: 1.25;
        color: #fff;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .deck-subtitle {
        font-size: 11px;
        color: #94a3b8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Passador central no menu superior */
      .deck-top-pager {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background: rgba(2, 6, 23, 0.72);
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-radius: 999px;
        padding: 4px 8px;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
        pointer-events: auto !important;
      }
      .deck-nav-btn {
        width: 32px;
        height: 30px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(148, 163, 184, 0.3);
        background: #1e293b;
        color: #f8fafc;
        border-radius: 999px;
        font-size: 15px;
        font-weight: 800;
        line-height: 1;
        cursor: pointer;
        transition: background 140ms ease, border-color 140ms ease, transform 120ms ease;
        user-select: none;
      }
      .deck-nav-btn:hover:not(:disabled) {
        background: var(--deck-accent);
        border-color: var(--deck-accent);
        color: #fff;
      }
      .deck-nav-btn:active:not(:disabled) { transform: scale(0.95); }
      .deck-nav-btn:disabled { opacity: 0.35; cursor: not-allowed; }
      .deck-counter {
        font-variant-numeric: tabular-nums;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        font-weight: 800;
        color: #f8fafc;
        padding: 0 4px;
        min-width: 58px;
        text-align: center;
        white-space: nowrap;
      }
      .deck-progress-track {
        width: 112px;
        height: 6px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.28);
        overflow: hidden;
        cursor: pointer;
        flex-shrink: 0;
      }
      .deck-progress-bar {
        height: 100%;
        width: 0%;
        background: var(--deck-accent);
        border-radius: 999px;
        transition: width 180ms ease;
        pointer-events: none;
      }
      .deck-slide-label {
        font-size: 11px;
        font-weight: 600;
        color: #cbd5e1;
        max-width: 165px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding-right: 4px;
      }

      .deck-actions {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
      }
      .deck-btn {
        border: 1px solid rgba(148, 163, 184, 0.28);
        background: #1e293b;
        color: #f8fafc;
        border-radius: 10px;
        padding: 7px 11px;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: background 140ms ease, border-color 140ms ease;
        white-space: nowrap;
      }
      .deck-btn:hover { background: #334155; }
      .deck-btn:disabled { opacity: 0.4; cursor: not-allowed; }

      /* Palco de Slides 16:9 */
      .deck-stage {
        width: 100%;
        padding: 18px 16px 32px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 20px;
      }
      .deck-slide {
        display: none;
        position: relative;
        width: 100%;
        max-width: 1360px;
        min-height: min(765px, calc(100dvh - 104px));
        background: #ffffff;
        color: #0f172a;
        border-radius: 18px;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
        overflow: hidden;
        border: 1px solid rgba(148, 163, 184, 0.22);
      }
      .deck-slide.is-active {
        display: block;
      }
      /* Evita que headers sticky clonados flutuem sobre a barra superior ou capturem cliques */
      .deck-slide .sticky {
        position: static !important;
      }

      /* Capa e Contracapa SEMPRE no modo escuro com logo visível */
      .deck-slide.is-dark-slide {
        background: linear-gradient(160deg, #020617 0%, #0A1128 50%, #020617 100%) !important;
        color: #ffffff !important;
        border-color: rgba(51, 65, 85, 0.9) !important;
      }
      .deck-slide.is-dark-slide .deck-slide-inner {
        padding: 0 !important;
      }
      .deck-slide.is-dark-slide #report-cover,
      .deck-slide.is-dark-slide #report-back-cover {
        background: linear-gradient(160deg, #020617 0%, #0A1128 50%, #020617 100%) !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        margin: 0 !important;
        min-height: min(765px, calc(100dvh - 104px)) !important;
      }

      .deck-slide-inner {
        padding: 20px 24px 28px;
        width: 100%;
      }
      .deck-slide-inner > .complete-report-block:not(#report-cover):not(#report-back-cover) {
        border: none !important;
        box-shadow: none !important;
        border-radius: 12px !important;
        background: transparent !important;
        padding: 4px !important;
        margin: 0 !important;
      }
      .deck-slide-page-badge {
        position: absolute;
        right: 18px;
        top: 12px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 10px;
        font-weight: 700;
        color: #64748b;
        background: rgba(255, 255, 255, 0.86);
        padding: 2px 7px;
        border-radius: 999px;
        letter-spacing: 0.04em;
        z-index: 15;
        pointer-events: none;
      }
      .deck-slide.is-dark-slide .deck-slide-page-badge {
        color: rgba(226, 232, 240, 0.88);
        background: rgba(15, 23, 42, 0.72);
      }

      [data-pdf-link-target] { cursor: pointer !important; }

      /* Realce interativo dos gráficos (hover e clique) */
      [data-comet-chart-item],
      .recharts-bar-rectangle,
      .recharts-pie-sector,
      .recharts-radar-dot,
      .recharts-polar-angle-axis-tick,
      .recharts-dot,
      .recharts-scatter-symbol {
        cursor: pointer !important;
        transition: filter 140ms ease, opacity 140ms ease;
      }
      .comet-chart-hover {
        filter: brightness(1.08) drop-shadow(0 0 6px rgba(242, 101, 34, 0.45));
      }
      .comet-chart-pinned {
        filter: brightness(1.06) drop-shadow(0 0 8px rgba(242, 101, 34, 0.85));
      }

      /* Tooltip flutuante ao passar o mouse */
      .comet-hover-tooltip {
        position: fixed;
        z-index: 10020;
        pointer-events: none;
        display: none;
        max-width: 280px;
        background: rgba(15, 23, 42, 0.96);
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.3);
        border-radius: 12px;
        padding: 9px 12px;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.42);
        font-size: 12px;
        line-height: 1.35;
      }
      .comet-hover-tooltip.is-visible { display: block; }
      .comet-tt-header {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 10px;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #94a3b8;
        font-weight: 700;
        margin-bottom: 3px;
      }
      .comet-tt-dot {
        width: 8px;
        height: 8px;
        border-radius: 999px;
        flex-shrink: 0;
        background: var(--deck-accent);
      }
      .comet-tt-title {
        font-weight: 800;
        color: #ffffff;
        font-size: 12.5px;
      }
      .comet-tt-value {
        margin-top: 2px;
        font-weight: 800;
        color: #fb923c;
        font-variant-numeric: tabular-nums;
      }
      .comet-tt-hint {
        margin-top: 4px;
        font-size: 10px;
        color: #94a3b8;
      }

      /* Card detalhado fixado ao clicar no gráfico */
      .comet-detail-card {
        position: fixed;
        z-index: 10030;
        display: none;
        width: min(360px, calc(100vw - 24px));
        background: #ffffff;
        color: #0f172a;
        border: 1px solid rgba(15, 23, 42, 0.14);
        border-top: 4px solid var(--deck-accent);
        border-radius: 16px;
        padding: 16px 18px 14px;
        box-shadow: 0 24px 64px rgba(2, 6, 23, 0.45);
      }
      .comet-detail-card.is-visible { display: block; }
      .comet-dc-top {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      .comet-dc-kicker {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 10.5px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #64748b;
        margin-bottom: 4px;
      }
      .comet-dc-title {
        font-size: 16px;
        font-weight: 900;
        color: #0f172a;
        line-height: 1.25;
      }
      .comet-dc-close {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
        background: #f8fafc;
        color: #475569;
        font-size: 16px;
        font-weight: 700;
        line-height: 1;
        cursor: pointer;
        flex-shrink: 0;
      }
      .comet-dc-close:hover { background: #e2e8f0; color: #0f172a; }
      .comet-dc-badges {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 10px;
      }
      .comet-dc-badge {
        font-size: 12px;
        font-weight: 800;
        padding: 4px 9px;
        border-radius: 8px;
        background: #fff7ed;
        color: #c2410c;
        border: 1px solid #fed7aa;
        font-variant-numeric: tabular-nums;
      }
      .comet-dc-badge.is-series {
        background: #f1f5f9;
        color: #334155;
        border-color: #cbd5e1;
      }
      .comet-dc-desc {
        margin-top: 10px;
        font-size: 12.5px;
        line-height: 1.5;
        color: #334155;
        max-height: 180px;
        overflow-y: auto;
        white-space: pre-line;
      }

      /* Modo Leitura Contínua (Ver todos — igual ao Relatório Completo) */
      body.deck-view-all .deck-slide {
        display: block !important;
      }

      @media (max-width: 1024px) {
        .deck-toolbar {
          grid-template-columns: 1fr auto;
          row-gap: 8px;
        }
        .deck-top-pager {
          grid-column: 1 / -1;
          order: 3;
          width: 100%;
          justify-content: space-between;
        }
        .deck-slide-label { max-width: 34vw; }
      }
      @media (max-width: 640px) {
        .deck-toolbar {
          grid-template-columns: 1fr;
          padding: 8px 10px;
        }
        .deck-actions { justify-content: flex-start; flex-wrap: wrap; }
        .deck-slide-label { display: none; }
        .deck-progress-track { flex: 1; width: auto; min-width: 60px; }
        .deck-stage { padding: 12px 8px 24px; }
        .deck-slide { min-height: auto; border-radius: 12px; }
        .deck-slide-inner { padding: 12px 10px 22px; }
      }

      /* Impressão / Ctrl+P vetorial horizontal (A4 Paisagem, 1 slide por página) */
      @media print {
        @page {
          size: A4 landscape;
          margin: 6mm 8mm;
        }
        html, body {
          background: #ffffff !important;
          color: #0f172a !important;
        }
        .no-print,
        .deck-toolbar,
        .comet-hover-tooltip,
        .comet-detail-card {
          display: none !important;
        }
        .deck-stage {
          padding: 0 !important;
          gap: 0 !important;
          display: block !important;
        }
        .deck-slide {
          display: block !important;
          width: 100% !important;
          max-width: 100% !important;
          min-height: 0 !important;
          border: none !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          background: #ffffff !important;
          margin: 0 !important;
        }
        .deck-slide.is-dark-slide {
          background: linear-gradient(160deg, #020617 0%, #0A1128 50%, #020617 100%) !important;
          color: #ffffff !important;
        }
        .deck-slide + .deck-slide {
          break-before: page !important;
          page-break-before: always !important;
        }
        .deck-slide-inner {
          padding: 0 0 18px 0 !important;
        }
        .deck-slide-page-badge {
          position: static !important;
          text-align: right;
          padding-top: 6px;
          background: transparent !important;
        }
        svg, .recharts-wrapper, figure, tr {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        h1, h2, h3, h4 {
          break-after: avoid !important;
          page-break-after: avoid !important;
        }
        svg {
          max-width: 100% !important;
          shape-rendering: geometricPrecision;
          text-rendering: geometricPrecision;
        }
      }
    </style>
  </head>
  <body>
    <header class="deck-toolbar no-print">
      <div class="deck-meta">
        <img class="deck-report-icon" src="${reportIconDataUrl}" alt="${safeReportTitle}" />
        <div class="deck-meta-text">
          <div class="deck-title">${safeReportTitle}</div>
          <div class="deck-subtitle">
            Participante: <strong>${safeParticipantName}</strong> · ${safeGenerationDate}
          </div>
        </div>
      </div>

      <nav class="deck-top-pager" aria-label="Navegação de slides" ${slideCount <= 1 ? 'style="visibility:hidden"' : ''}>
        <button id="deck-prev-btn" type="button" class="deck-nav-btn" data-deck-nav="prev" aria-label="Slide anterior" title="Slide anterior (←)">←</button>
        <div class="deck-counter" id="deck-counter">01 / ${String(slideCount).padStart(2, '0')}</div>
        <div class="deck-progress-track" id="deck-progress-track" title="Clique para pular para um slide">
          <div class="deck-progress-bar" id="deck-progress-bar"></div>
        </div>
        <div class="deck-slide-label" id="deck-slide-label"></div>
        <button id="deck-next-btn" type="button" class="deck-nav-btn" data-deck-nav="next" aria-label="Próximo slide" title="Próximo slide (→)">→</button>
      </nav>

      <div class="deck-actions">
        <button id="deck-summary-btn" type="button" class="deck-btn" title="Ir para o Sumário">Sumário</button>
        <button id="deck-mode-btn" type="button" class="deck-btn" title="Alternar entre slides 16:9 e visão contínua">
          Ver todos
        </button>
        <button id="deck-fs-btn" type="button" class="deck-btn" title="Expandir em tela cheia (Tecla F)">
          Tela cheia
        </button>
      </div>
    </header>

    <main id="deck-stage" class="deck-stage">
      ${slidesMarkup}
    </main>

    <div id="comet-hover-tooltip" class="comet-hover-tooltip no-print" role="tooltip"></div>
    <div id="comet-detail-card" class="comet-detail-card no-print" role="dialog" aria-modal="false">
      <div class="comet-dc-top">
        <div style="min-width:0">
          <div class="comet-dc-kicker"><span class="comet-tt-dot" id="comet-dc-dot"></span><span id="comet-dc-chart"></span></div>
          <div class="comet-dc-title" id="comet-dc-title"></div>
        </div>
        <button type="button" id="comet-dc-close" class="comet-dc-close" aria-label="Fechar card">×</button>
      </div>
      <div class="comet-dc-badges" id="comet-dc-badges"></div>
      <div class="comet-dc-desc" id="comet-dc-desc"></div>
    </div>

    <script>
      (function () {
        var titles = ${slideTitlesJson};
        var anchorMap = ${anchorToSlideJson};
        var slides = Array.prototype.slice.call(document.querySelectorAll('.deck-slide'));
        var total = slides.length;
        var current = 0;
        var viewAll = false;

        var counterEl = document.getElementById('deck-counter');
        var barEl = document.getElementById('deck-progress-bar');
        var trackEl = document.getElementById('deck-progress-track');
        var labelEl = document.getElementById('deck-slide-label');
        var prevBtn = document.getElementById('deck-prev-btn');
        var nextBtn = document.getElementById('deck-next-btn');
        var modeBtn = document.getElementById('deck-mode-btn');
        var fsBtn = document.getElementById('deck-fs-btn');
        var summaryBtn = document.getElementById('deck-summary-btn');

        function pad(n) { return (n < 10 ? '0' : '') + n; }

        function render() {
          for (var i = 0; i < slides.length; i++) {
            slides[i].classList.toggle('is-active', i === current);
          }
          if (counterEl) counterEl.textContent = pad(current + 1) + ' / ' + pad(total);
          if (barEl) barEl.style.width = (((current + 1) / Math.max(1, total)) * 100) + '%';
          if (labelEl) labelEl.textContent = titles[current] || '';
          if (prevBtn) prevBtn.disabled = current <= 0;
          if (nextBtn) nextBtn.disabled = current >= total - 1;
        }

        function goTo(index) {
          if (total <= 0) return;
          hideDetailCard();
          hideTooltip();
          var next = Math.max(0, Math.min(total - 1, index));
          current = next;
          render();
          if (viewAll && slides[next]) {
            slides[next].scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }

        function goToAnchor(targetId) {
          if (!targetId) return;
          if (anchorMap[targetId] !== undefined) {
            goTo(anchorMap[targetId]);
            return;
          }
          var el = document.getElementById(targetId);
          if (el) {
            var parentSlide = el.closest('.deck-slide');
            if (parentSlide) {
              var idx = Number(parentSlide.getAttribute('data-slide-index'));
              if (!isNaN(idx)) goTo(idx);
            }
          }
        }

        function toggleViewAll() {
          viewAll = !viewAll;
          document.body.classList.toggle('deck-view-all', viewAll);
          if (modeBtn) modeBtn.textContent = viewAll ? 'Modo Slides' : 'Ver todos';
        }

        function toggleFullscreen() {
          if (!document.fullscreenElement) {
            if (document.documentElement.requestFullscreen) {
              document.documentElement.requestFullscreen().catch(function () {});
            }
          } else if (document.exitFullscreen) {
            document.exitFullscreen().catch(function () {});
          }
        }

        // Navegação delegada (garante que os botões ← → sempre respondem)
        document.addEventListener('click', function (e) {
          var target = e.target;
          if (!target || !target.closest) return;

          var navBtn = target.closest('[data-deck-nav]');
          if (navBtn) {
            e.preventDefault();
            var dir = navBtn.getAttribute('data-deck-nav');
            if (dir === 'prev') goTo(current - 1);
            else if (dir === 'next') goTo(current + 1);
            return;
          }

          var anchorBtn = target.closest('[data-pdf-link-target]');
          if (anchorBtn) {
            e.preventDefault();
            goToAnchor(anchorBtn.getAttribute('data-pdf-link-target'));
            return;
          }
        });

        if (trackEl) {
          trackEl.addEventListener('click', function (e) {
            var rect = trackEl.getBoundingClientRect();
            if (rect.width <= 0 || total <= 1) return;
            var ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            goTo(Math.round(ratio * (total - 1)));
          });
        }

        if (summaryBtn) {
          summaryBtn.addEventListener('click', function () {
            goToAnchor('complete-report-summary');
          });
          if (anchorMap['complete-report-summary'] === undefined) {
            summaryBtn.style.display = 'none';
          }
        }
        if (modeBtn) modeBtn.addEventListener('click', toggleViewAll);
        if (fsBtn) fsBtn.addEventListener('click', toggleFullscreen);

        document.addEventListener('fullscreenchange', function () {
          if (fsBtn) fsBtn.textContent = document.fullscreenElement ? 'Sair Tela Cheia' : 'Tela cheia';
        });

        document.addEventListener('keydown', function (e) {
          if (e.metaKey || e.ctrlKey || e.altKey) return;
          if (e.key === 'Escape') {
            hideDetailCard();
            hideTooltip();
            return;
          }
          if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === '>' || e.key === '.' || e.key === ' ') {
            if (e.key === ' ' && e.target && (e.target.tagName === 'BUTTON' || e.target.tagName === 'A')) return;
            e.preventDefault();
            goTo(current + 1);
          } else if (e.key === 'ArrowLeft' || e.key === 'PageUp' || e.key === '<' || e.key === ',') {
            e.preventDefault();
            goTo(current - 1);
          } else if (e.key === 'Home') {
            e.preventDefault();
            goTo(0);
          } else if (e.key === 'End') {
            e.preventDefault();
            goTo(total - 1);
          } else if (e.key === 'f' || e.key === 'F') {
            toggleFullscreen();
          } else if (e.key === 'v' || e.key === 'V') {
            toggleViewAll();
          }
        });

        var touchStartX = null;
        document.addEventListener('touchstart', function (e) {
          if (e.touches && e.touches.length === 1) touchStartX = e.touches[0].clientX;
        }, { passive: true });
        document.addEventListener('touchend', function (e) {
          if (viewAll || touchStartX === null || !e.changedTouches || e.changedTouches.length !== 1) return;
          var dx = e.changedTouches[0].clientX - touchStartX;
          touchStartX = null;
          if (Math.abs(dx) > 60) {
            if (dx < 0) goTo(current + 1);
            else goTo(current - 1);
          }
        }, { passive: true });

        // === Motor Interativo de Gráficos (hover tooltip + card ao clicar) ===
        var tooltipEl = document.getElementById('comet-hover-tooltip');
        var detailCardEl = document.getElementById('comet-detail-card');
        var dcDot = document.getElementById('comet-dc-dot');
        var dcChart = document.getElementById('comet-dc-chart');
        var dcTitle = document.getElementById('comet-dc-title');
        var dcBadges = document.getElementById('comet-dc-badges');
        var dcDesc = document.getElementById('comet-dc-desc');
        var dcClose = document.getElementById('comet-dc-close');

        var hoveredEl = null;
        var pinnedEl = null;

        function escapeText(str) {
          return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }

        function findInteractiveTarget(raw) {
          if (!raw || !raw.closest) return null;
          if (raw.closest('.deck-toolbar, .comet-detail-card, [data-pdf-link-target]')) return null;

          var annotated = raw.closest('[data-comet-chart-item]');
          if (annotated) return annotated;

          var rechartsEl = raw.closest(
            '.recharts-bar-rectangle, .recharts-pie-sector, .recharts-radar-dot, .recharts-polar-angle-axis-tick, .recharts-dot, .recharts-scatter-symbol'
          );
          if (rechartsEl) return rechartsEl;

          var titled = raw.closest('[title]');
          if (titled && !titled.closest('.deck-toolbar')) return titled;

          return null;
        }

        function findContextNoteInSlide(el, keyword) {
          if (!keyword || keyword.length < 3) return '';
          var slide = el.closest('.deck-slide');
          if (!slide) return '';
          var key = keyword.toLowerCase().replace(/\\s*\\([^)]*\\)\\s*/g, '').trim();
          if (key.length < 3) return '';

          var candidates = slide.querySelectorAll('tr, article, [class*="rounded-xl"], [class*="rounded-2xl"]');
          var bestText = '';
          for (var i = 0; i < candidates.length; i++) {
            var c = candidates[i];
            if (c.contains(el) || c.querySelector('.recharts-wrapper')) continue;
            var txt = (c.textContent || '').replace(/\\s+/g, ' ').trim();
            if (txt.length < 25 || txt.length > 600) continue;
            var heading = c.querySelector('strong, b, h3, h4, h5, td');
            var headTxt = heading ? (heading.textContent || '').toLowerCase() : '';
            if (headTxt.indexOf(key) !== -1) {
              bestText = txt;
              break;
            }
          }
          if (bestText.length > 360) bestText = bestText.slice(0, 357) + '…';
          return bestText;
        }

        function extractMeta(el) {
          var rawJson = el.getAttribute('data-comet-chart-item');
          if (rawJson) {
            try {
              var parsed = JSON.parse(rawJson);
              if (parsed && parsed.title) return parsed;
            } catch (err) {}
          }
          var titleAttr = el.getAttribute('title') || el.getAttribute('aria-label') || '';
          if (titleAttr) {
            var scoreMatch = titleAttr.match(/(\\d+(?:[.,]\\d+)?\\s*(?:\\/\\s*\\d+|%))/);
            var cleanT = titleAttr.replace(/^Ver detalhes de\\s+/i, '');
            var parts = cleanT.split(/\\s+[—–-]\\s+/);
            return {
              chart: findNearestHeadingText(el),
              title: parts[0] || cleanT,
              value: parts[1] || (scoreMatch ? scoreMatch[1] : ''),
              color: '#F26522',
            };
          }
          var txt = (el.textContent || '').replace(/\\s+/g, ' ').trim();
          return {
            chart: findNearestHeadingText(el),
            title: txt.slice(0, 80) || 'Item do gráfico',
            color: '#F26522',
          };
        }

        function findNearestHeadingText(el) {
          var curr = el;
          for (var i = 0; i < 6 && curr; i++) {
            var h = curr.querySelector && curr.querySelector('h4, h3, h2');
            if (h && h.textContent) {
              var t = h.textContent.replace(/\\s+/g, ' ').trim();
              if (t.length >= 3) return t.slice(0, 70);
            }
            curr = curr.parentElement;
          }
          return 'Detalhes do Gráfico';
        }

        function positionFloating(el, clientX, clientY, margin) {
          var w = el.offsetWidth || 280;
          var h = el.offsetHeight || 120;
          var left = clientX + margin;
          var top = clientY + margin;
          if (left + w > window.innerWidth - 12) left = Math.max(12, clientX - w - margin);
          if (top + h > window.innerHeight - 12) top = Math.max(12, clientY - h - margin);
          if (top < 64) top = 64;
          el.style.left = left + 'px';
          el.style.top = top + 'px';
        }

        function showTooltip(meta, clientX, clientY) {
          if (!tooltipEl) return;
          var dotColor = meta.color || '#F26522';
          tooltipEl.innerHTML =
            '<div class="comet-tt-header"><span class="comet-tt-dot" style="background:' + escapeText(dotColor) + '"></span><span>' + escapeText(meta.chart || 'Gráfico') + '</span></div>' +
            '<div class="comet-tt-title">' + escapeText(meta.title || '') + '</div>' +
            (meta.value ? '<div class="comet-tt-value">' + escapeText(meta.value) + '</div>' : '') +
            (meta.series ? '<div style="font-size:11px;color:#cbd5e1;margin-top:2px">' + escapeText(meta.series) + '</div>' : '') +
            '<div class="comet-tt-hint">Clique para abrir o card</div>';
          tooltipEl.classList.add('is-visible');
          positionFloating(tooltipEl, clientX, clientY, 16);
        }

        function hideTooltip() {
          if (tooltipEl) tooltipEl.classList.remove('is-visible');
          if (hoveredEl) {
            hoveredEl.classList.remove('comet-chart-hover');
            hoveredEl = null;
          }
        }

        function showDetailCard(el, meta, clientX, clientY) {
          if (!detailCardEl) return;
          hideTooltip();
          if (pinnedEl) pinnedEl.classList.remove('comet-chart-pinned');
          pinnedEl = el;
          pinnedEl.classList.add('comet-chart-pinned');

          var color = meta.color || '#F26522';
          detailCardEl.style.borderTopColor = color;
          if (dcDot) dcDot.style.background = color;
          if (dcChart) dcChart.textContent = meta.chart || 'Detalhes do Gráfico';
          if (dcTitle) dcTitle.textContent = meta.title || '';

          if (dcBadges) {
            var badgesHtml = '';
            if (meta.value) badgesHtml += '<span class="comet-dc-badge">' + escapeText(meta.value) + '</span>';
            if (meta.series) badgesHtml += '<span class="comet-dc-badge is-series">' + escapeText(meta.series) + '</span>';
            dcBadges.innerHTML = badgesHtml;
            dcBadges.style.display = badgesHtml ? 'flex' : 'none';
          }

          var ctxNote = findContextNoteInSlide(el, meta.title);
          var descText = ctxNote || meta.note || 'Item selecionado no gráfico deste slide.';
          if (dcDesc) dcDesc.textContent = descText;

          detailCardEl.classList.add('is-visible');
          positionFloating(detailCardEl, clientX, clientY, 18);
        }

        function hideDetailCard() {
          if (detailCardEl) detailCardEl.classList.remove('is-visible');
          if (pinnedEl) {
            pinnedEl.classList.remove('comet-chart-pinned');
            pinnedEl = null;
          }
        }

        if (dcClose) {
          dcClose.addEventListener('click', function (e) {
            e.stopPropagation();
            hideDetailCard();
          });
        }

        document.addEventListener('mousemove', function (e) {
          var target = findInteractiveTarget(e.target);
          if (!target) {
            hideTooltip();
            return;
          }
          if (target === pinnedEl) {
            hideTooltip();
            return;
          }
          if (hoveredEl !== target) {
            if (hoveredEl) hoveredEl.classList.remove('comet-chart-hover');
            hoveredEl = target;
            hoveredEl.classList.add('comet-chart-hover');
          }
          var meta = extractMeta(target);
          showTooltip(meta, e.clientX, e.clientY);
        });

        document.addEventListener('click', function (e) {
          var inCard = e.target && e.target.closest && e.target.closest('.comet-detail-card');
          if (inCard) return;

          var target = findInteractiveTarget(e.target);
          if (!target) {
            hideDetailCard();
            return;
          }
          var meta = extractMeta(target);
          showDetailCard(target, meta, e.clientX, e.clientY);
        });

        render();
      })();
    </script>
  </body>
</html>`;

  const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cleanTitle || 'Slides_Relatorio'}_${cleanName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
