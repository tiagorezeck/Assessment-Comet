import React, { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';

interface PdfExportButtonProps {
  name: string;
  targetElementId?: string;
}

export const PdfExportButton: React.FC<PdfExportButtonProps> = ({
  name,
  targetElementId = 'scarf-report-content',
}) => {
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    if (loading) return;
    setLoading(true);

    const element = document.getElementById(targetElementId);
    const details = element ? Array.from(element.querySelectorAll('details')) : [];
    const prevOpen = details.map((d) => d.open);
    const wasDark = document.documentElement.classList.contains('dark');
    const prevTitle = document.title;

    try {
      // Expande seções recolhíveis e garante tema claro vetorial para o PDF horizontal (A4 paisagem)
      details.forEach((d) => {
        d.open = true;
      });
      if (wasDark) {
        document.documentElement.classList.remove('dark');
      }
      if (name) {
        document.title = `Relatorio_SCARF_${name.replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '').trim()}`;
      }

      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      let restored = false;
      const restore = () => {
        if (restored) return;
        restored = true;
        details.forEach((d, i) => {
          d.open = prevOpen[i];
        });
        if (wasDark) {
          document.documentElement.classList.add('dark');
        }
        document.title = prevTitle;
        setLoading(false);
      };

      window.addEventListener('afterprint', restore, { once: true });
      window.print();
      setTimeout(restore, 1500);
    } catch (err) {
      console.error('Vector PDF export failed:', err);
      details.forEach((d, i) => {
        d.open = prevOpen[i];
      });
      if (wasDark) {
        document.documentElement.classList.add('dark');
      }
      document.title = prevTitle;
      setLoading(false);
      window.print();
    }
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleExport}
        disabled={loading}
        title="Salvar Relatório em PDF vetorial (A4 paisagem, texto selecionável e gráficos nítidos)"
        className={`shrink-0 text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-2 shadow-xs ${
          loading
            ? 'border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed bg-slate-100 dark:bg-slate-800'
            : 'border-blue-300 dark:border-blue-700/60 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60'
        }`}
      >
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Preparando...</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" />
            <span>Salvar PDF</span>
          </>
        )}
      </button>
    </div>
  );
};

export default PdfExportButton;
