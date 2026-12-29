export async function exportReportToPDF(
  elementId: string,
  filename: string = 'Relatorio_Perfil_Conflitos_TKI.pdf'
): Promise<void> {
  const container = document.getElementById(elementId);
  if (!container) {
    throw new Error(`Elemento HTML com id "${elementId}" não foi encontrado.`);
  }

  // Motor vetorial nativo: mantém fontes reais, texto selecionável e gráficos SVG nítidos
  // em A4 paisagem, evitando a perda de qualidade de html2canvas/jsPDF.
  const wasDark = document.documentElement.classList.contains('dark');
  const prevTitle = document.title;

  try {
    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }
    const cleanTitle = filename.replace(/\.pdf$/i, '').trim();
    if (cleanTitle) {
      document.title = cleanTitle;
    }

    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );

    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      if (wasDark) {
        document.documentElement.classList.add('dark');
      }
      document.title = prevTitle;
    };

    window.addEventListener('afterprint', restore, { once: true });
    window.print();
    setTimeout(restore, 1500);
  } catch (err) {
    if (wasDark) {
      document.documentElement.classList.add('dark');
    }
    document.title = prevTitle;
    throw err;
  }
}
