import { AuthUser } from '../types/auth';

interface ExportHtmlReportOptions {
  activeUser: AuthUser;
  generationDate: string;
  reportContainerElement: HTMLElement;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeExportedFragment(sourceEl: HTMLElement): string {
  const clone = sourceEl.cloneNode(true) as HTMLElement;
  const blockedTags = clone.querySelectorAll('script, iframe, object, embed, link, meta, base, form');
  blockedTags.forEach((node) => node.remove());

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
        (value.startsWith('javascript:') || value.startsWith('vbscript:') || value.startsWith('data:text/html'))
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
}: ExportHtmlReportOptions) {
  const rawParticipantName = activeUser.name || 'Participante';
  const safeParticipantName = escapeHtml(rawParticipantName);
  const safeGenerationDate = escapeHtml(generationDate);
  const cleanName = activeUser.name
    ? activeUser.name.replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '').trim().replace(/\s+/g, '_')
    : 'Participante';

  // Verifica se o sistema está em Modo Escuro ou Modo Claro
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark');

  // Extrai e sanitiza o HTML do container do relatório
  const reportInnerHtml = sanitizeExportedFragment(reportContainerElement);

  // Constrói o documento HTML autônomo e responsivo combinando o tema ativo
  const standaloneHtml = `<!doctype html>
<html lang="pt-BR" class="${isDark ? 'dark' : 'light'}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Relatório Integrado Assessment COMET - ${safeParticipantName}</title>
    <meta name="description" content="Relatório Integrado de Avaliação Comportamental e Multidimensão COMET" />
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300..900;1,9..40,300..900&display=swap" rel="stylesheet">
    <style>
      body {
        font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background-color: ${isDark ? '#0b1329' : '#f8fafc'};
        color: ${isDark ? '#f8fafc' : '#0f172a'};
        margin: 0;
        padding: 0;
      }
      h1, h2, h3, .font-serif {
        font-family: 'DM Serif Display', Georgia, serif;
      }
      html {
        scroll-behavior: smooth;
      }
      @media print {
        .no-print { display: none !important; }
        body { background-color: #ffffff !important; color: #000000 !important; }
      }
    </style>
  </head>
  <body class="${isDark ? 'bg-[#0b1329] text-slate-100' : 'bg-[#f8fafc] text-slate-900'} min-h-screen p-3 sm:p-6 md:p-8">
    <!-- Header Flutuante de Leitura do Relatório -->
    <header class="no-print sticky top-3 z-50 max-w-5xl mx-auto mb-6 p-3.5 rounded-2xl ${
      isDark
        ? 'bg-slate-900/90 border-slate-800 text-white'
        : 'bg-white/95 border-slate-200 text-slate-900 shadow-md'
    } backdrop-blur-md border shadow-xl flex items-center justify-between gap-4 text-xs">
      <div class="flex items-center gap-3">
        <div class="w-2.5 h-2.5 rounded-full bg-[#F26522]"></div>
        <div>
          <span class="font-black text-sm block">Relatório Integrado COMET</span>
          <span class="${isDark ? 'text-slate-400' : 'text-slate-500'}">
            Participante: <strong>${safeParticipantName}</strong> · Emissão: ${safeGenerationDate}
          </span>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          id="comet-scroll-top"
          type="button"
          class="px-3.5 py-1.5 rounded-xl ${
            isDark
              ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
          } font-bold transition-colors cursor-pointer"
        >
          ↑ Voltar ao Topo
        </button>
      </div>
    </header>

    <!-- Conteúdo do Relatório Integrado em Fluxo Contínuo -->
    <main class="w-full max-w-5xl mx-auto space-y-8">
      ${reportInnerHtml}
    </main>

    <!-- Footer Autônomo -->
    <footer class="max-w-5xl mx-auto mt-12 pt-6 border-t ${
      isDark ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'
    } text-center text-xs pb-12">
      <p>© 2026 Instituto COMET de Desenvolvimento Humano. Todos os direitos reservados.</p>
    </footer>

    <script>
      document.addEventListener('DOMContentLoaded', () => {
        const topBtn = document.getElementById('comet-scroll-top');
        if (topBtn) {
          topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
        }
        const linkItems = document.querySelectorAll('[data-target-page]');
        linkItems.forEach((el) => {
          el.addEventListener('click', () => {
            const pageNum = el.getAttribute('data-target-page');
            if (pageNum) {
              const target = document.querySelector('[data-page-number="' + String(pageNum).replace(/[^a-zA-Z0-9_-]/g, '') + '"]') || document.getElementById('report-summary');
              if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }
          });
        });
      });
    </script>
  </body>
</html>`;

  // Dispara o download do arquivo .html autônomo
  const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Relatorio_Integrado_COMET_${cleanName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
