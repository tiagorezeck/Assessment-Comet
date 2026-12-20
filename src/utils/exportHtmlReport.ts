import { AuthUser } from '../types/auth';

interface ExportHtmlReportOptions {
  activeUser: Pick<AuthUser, 'name'>;
  generationDate: string;
  reportContainerElement: HTMLElement;
  reportTitle?: string;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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

function sanitizeExportedFragment(sourceEl: HTMLElement): string {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  const blockedTags = clone.querySelectorAll(
    'script, iframe, object, embed, link, meta, base, form, button'
  );
  blockedTags.forEach((node) => {
    if (node.tagName.toLowerCase() === 'button') {
      // Mantém apenas botões que sejam rótulos visuais? Oculta botões de navegação/ação no arquivo salvo
      node.remove();
      return;
    }
    node.remove();
  });

  // Remove elementos marcados como apenas-tela (navbars, sticky tabs, controles de ação)
  clone
    .querySelectorAll('.print\\:hidden, .no-print, [data-pdf-ignore="true"]')
    .forEach((node) => node.remove());

  const allNodes = clone.querySelectorAll('*');
  allNodes.forEach((el) => {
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

  return clone.innerHTML;
}

export function exportHtmlReport({
  activeUser,
  generationDate,
  reportContainerElement,
  reportTitle = 'Relatório Assessment COMET',
}: ExportHtmlReportOptions) {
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

  // Coleta estilos reais compilados para manter fidelidade total offline (texto e gráficos vetoriais)
  const embeddedCss = collectEmbeddedStyles();
  const reportInnerHtml = sanitizeExportedFragment(reportContainerElement);

  const standaloneHtml = `<!doctype html>
<html lang="pt-BR" class="light">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeReportTitle} - ${safeParticipantName}</title>
    <meta name="description" content="Cópia local vetorial do relatório Assessment COMET" />
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300..900;1,9..40,300..900&display=swap" rel="stylesheet">
    <style>${embeddedCss}</style>
    <style>
      body {
        font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: #f8fafc !important;
        color: #0f172a !important;
        margin: 0;
        padding: 0;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      html { scroll-behavior: smooth; }
      .comet-saved-report-wrap {
        width: 100%;
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px;
      }
      @media print {
        @page { size: A4 landscape; margin: 8mm; }
        .no-print { display: none !important; }
        body { background-color: #ffffff !important; color: #0f172a !important; }
        .comet-saved-report-wrap { max-width: 100% !important; padding: 0 !important; }
        .rounded-2xl, .rounded-3xl, section, svg, .recharts-wrapper, tr {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
        h1, h2, h3, h4 {
          break-after: avoid !important;
          page-break-after: avoid !important;
        }
      }
    </style>
  </head>
  <body class="bg-[#f8fafc] text-slate-900 min-h-screen">
    <header class="no-print sticky top-0 z-50 bg-slate-900 text-white px-4 py-3 shadow-lg flex flex-wrap items-center justify-between gap-3">
      <div>
        <div style="font-weight:800;font-size:14px;">${safeReportTitle}</div>
        <div style="font-size:11px;color:#cbd5e1;">
          Participante: <strong>${safeParticipantName}</strong> · Emissão: ${safeGenerationDate}
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button
          id="comet-print-btn"
          type="button"
          style="background:#F26522;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:12px;cursor:pointer;"
        >
          Imprimir / Salvar em PDF
        </button>
        <button
          id="comet-scroll-top"
          type="button"
          style="background:#1e293b;color:#f8fafc;border:1px solid #334155;border-radius:10px;padding:8px 12px;font-weight:600;font-size:12px;cursor:pointer;"
        >
          ↑ Topo
        </button>
      </div>
    </header>

    <main class="comet-saved-report-wrap">
      ${reportInnerHtml}
    </main>

    <footer class="no-print" style="text-align:center;font-size:11px;color:#94a3b8;padding:24px 12px;">
      Cópia local gerada pelo Assessment COMET · Texto e gráficos preservados em formato vetorial.
    </footer>

    <script>
      document.addEventListener('DOMContentLoaded', function () {
        var printBtn = document.getElementById('comet-print-btn');
        if (printBtn) {
          printBtn.addEventListener('click', function () { window.print(); });
        }
        var topBtn = document.getElementById('comet-scroll-top');
        if (topBtn) {
          topBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
        }
      });
    </script>
  </body>
</html>`;

  const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${cleanTitle || 'Relatorio_COMET'}_${cleanName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
