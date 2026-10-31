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
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleExport() {
    setLoading(true);
    setFeedback(null);
    try {
      // Use html2canvas-pro which supports CSS Color Level 4 (oklch, color-mix, lab) from Tailwind CSS v4
      const { default: html2canvas } = await import('html2canvas-pro');
      const { default: jsPDF } = await import('jspdf');

      const element = document.getElementById(targetElementId);
      if (!element) {
        console.warn(`Element #${targetElementId} not found for export.`);
        return;
      }

      // Expand all <details> so collapsible sections appear in the exported PDF
      const details = element.querySelectorAll('details');
      const prevOpen: boolean[] = [];
      details.forEach((d, i) => {
        prevOpen[i] = d.open;
        d.open = true;
      });

      // Hide elements marked as PDF-only excluded or print-hidden (like action buttons)
      const excluded = element.querySelectorAll<HTMLElement>('[data-pdf-exclude], .print\\:hidden');
      const prevDisplays: string[] = [];
      excluded.forEach((el, i) => {
        prevDisplays[i] = el.style.display;
        el.style.display = 'none';
      });

      const isDark = document.documentElement.classList.contains('dark') || element.classList.contains('dark');
      const bgColor = isDark ? '#020617' : '#f8fafc';

      const canvas = await html2canvas(element, {
        scale: 1.5,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: bgColor,
        scrollX: 0,
        scrollY: 0,
        windowWidth: 1024,
      });

      // Restore collapsed and hidden states
      details.forEach((d, i) => {
        d.open = prevOpen[i];
      });
      excluded.forEach((el, i) => {
        el.style.display = prevDisplays[i] ?? '';
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pageWidth) / canvas.width;
      let position = 0;

      pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight, undefined, 'FAST');
      let heightLeft = imgHeight - pageHeight;

      while (heightLeft > 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      const safeName = (name || 'participante').toLowerCase().replace(/\s+/g, '-');
      pdf.save(`relatorio-scarf-${safeName}.pdf`);
    } catch (err) {
      console.error('PDF export failed:', err);
      setFeedback('Usando impressão do navegador como alternativa...');
      setTimeout(() => {
        window.print();
        setFeedback(null);
      }, 1000);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative inline-flex items-center">
      <button
        onClick={handleExport}
        disabled={loading}
        title="Baixar Relatório em PDF"
        className={`shrink-0 text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-2 shadow-xs ${
          loading
            ? 'border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed bg-slate-100 dark:bg-slate-800'
            : 'border-blue-300 dark:border-blue-700/60 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60'
        }`}
      >
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Gerando PDF...</span>
          </>
        ) : (
          <>
            <Download className="w-3.5 h-3.5" />
            <span>Baixar PDF</span>
          </>
        )}
      </button>
      {feedback && (
        <span className="absolute -bottom-6 left-0 text-[11px] text-amber-600 dark:text-amber-400 whitespace-nowrap font-medium">
          {feedback}
        </span>
      )}
    </div>
  );
};

export default PdfExportButton;
