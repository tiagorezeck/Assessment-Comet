import React, { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import {
  ASSESSMENT_TESTS_REGISTRY,
  getRegisteredAreas,
} from '../../modules/tests/integratedTestRegistry';
import { IntegratedReportDocument } from './IntegratedReportDocument';
import { FONT, SANS } from '../../data/discData';
import { exportHtmlReport } from '../../utils/exportHtmlReport';
import { exportDocxReport } from '../../utils/exportDocxReport';
import { scrollPageToTop } from '../../utils/scrollTop';
import {
  X,
  Printer,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  AlertTriangle,
  User,
  Users,
  Download,
  Eye,
  RotateCcw,
  Maximize2,
  Minimize2,
  Globe,
  FileSpreadsheet,
} from 'lucide-react';

interface IntegratedReportModalProps {
  currentUser: AuthUser;
  allTests: CompletedTestRecord[];
  onClose: () => void;
  // Opcional: lista de colaboradores para permitir seleção de qualquer participante
  availableParticipants?: AuthUser[];
  initialSelectedUserId?: string;
  companyName?: string;
}

export const IntegratedReportModal: React.FC<IntegratedReportModalProps> = ({
  currentUser,
  allTests,
  onClose,
  availableParticipants,
  initialSelectedUserId,
  companyName,
}) => {
  // Participante Selecionado
  const [selectedUserId, setSelectedUserId] = useState<string>(
    initialSelectedUserId || currentUser.id
  );
  const [viewMode, setViewMode] = useState<'control' | 'document'>('document');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState('');

  // Participante ativo para o relatório
  const activeUser: AuthUser = useMemo(() => {
    if (availableParticipants && availableParticipants.length > 0) {
      const found = availableParticipants.find((p) => p.id === selectedUserId);
      if (found) return found;
    }
    // Procura também nos testes se houver participantId correspondente
    const matchingTest = allTests.find((t) => t.participantId === selectedUserId);
    if (matchingTest) {
      return {
        id: matchingTest.participantId || selectedUserId,
        name: matchingTest.participantName,
        email: matchingTest.participantEmail || '',
        role: 'pessoal',
        companyId: matchingTest.companyId,
        companyName: matchingTest.companyName || companyName,
        profissao: matchingTest.department,
      };
    }
    return currentUser;
  }, [availableParticipants, selectedUserId, allTests, currentUser, companyName]);

  // ── SÍNTESE DE CONTROLE PRÉVIA (REQUISITO 13 DO PROMPT) ──
  const controlSynthesis = useMemo(() => {
    let completedCount = 0;
    let notStartedCount = 0;
    let inProgressCount = 0;
    let errorCount = 0;
    const errorDetails: Array<{ testName: string; msg: string }> = [];

    ASSESSMENT_TESTS_REGISTRY.forEach((test) => {
      const result = test.checkStatus(allTests, activeUser);
      if (result.status === 'completed') {
        completedCount++;
      } else if (result.status === 'in_progress') {
        inProgressCount++;
      } else if (result.status === 'error') {
        errorCount++;
        errorDetails.push({ testName: test.name, msg: result.errorMessage || 'Dados corrompidos' });
      } else {
        notStartedCount++;
      }
    });

    const totalTests = ASSESSMENT_TESTS_REGISTRY.length;
    const areasCount = getRegisteredAreas().length;

    return {
      totalTests,
      areasCount,
      completedCount,
      notStartedCount,
      inProgressCount,
      errorCount,
      errorDetails,
    };
  }, [allTests, activeUser]);

  const generationDate = useMemo(() => {
    return new Date().toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return;
    setIsDownloadingPdf(true);
    setPdfProgress('Preparando páginas...');

    const wasDark =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark');

    try {
      // Força o modo claro no DOM durante a captura do PDF para evitar páginas escuras
      if (wasDark) {
        document.documentElement.classList.remove('dark');
        await new Promise((resolve) => setTimeout(resolve, 80));
      }

      // Pré-carrega fontes para evitar layout shift e garantir nitidez tipográfica
      if (document.fonts) {
        await document.fonts.ready;
      }

      const sectionElements = document.querySelectorAll('.report-section-block');

      if (!sectionElements || sectionElements.length === 0) {
        window.print();
        return;
      }

      const sections = Array.from(sectionElements) as HTMLElement[];
      const totalSections = sections.length;

      const cleanName = activeUser.name
        ? activeUser.name.replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '').trim().replace(/\s+/g, '_')
        : 'Participante';

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
        putOnlyUsedFonts: true,
        floatPrecision: 16,
      });

      pdf.setProperties({
        title: `Relatório Integrado de Avaliação - ${activeUser.name || 'Participante'}`,
        subject: 'Avaliação Comportamental Multi-Metodológica COMET',
        author: 'Instituto COMET Assessment',
        keywords: 'assessment, disc, competências, liderança, comportamento, comet, relatorio integrado',
        creator: 'Sistema COMET Assessment (jsPDF v4)',
      });

      for (let i = 0; i < totalSections; i++) {
        const percent = Math.round(((i + 1) / totalSections) * 100);
        setPdfProgress(`Processando página ${i + 1} de ${totalSections} (${percent}%)...`);

        const secEl = sections[i];

        const canvas = await html2canvas(secEl, {
          scale: 1.5,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          allowTaint: true,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 794,
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.94);

        if (i > 0) {
          pdf.addPage('a4', 'portrait');
        }

        const imgWidth = 210;
        const pageHeight = 297;
        const proportionalHeight = (canvas.height * imgWidth) / canvas.width;

        if (proportionalHeight <= pageHeight + 2) {
          pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, proportionalHeight, undefined, 'FAST');
        } else {
          let heightLeft = proportionalHeight;
          let yOffset = 0;

          pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidth, proportionalHeight, undefined, 'FAST');
          heightLeft -= pageHeight;

          while (heightLeft > 5) {
            pdf.addPage('a4', 'portrait');
            yOffset -= pageHeight;
            pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidth, proportionalHeight, undefined, 'FAST');
            heightLeft -= pageHeight;
          }
        }

        canvas.width = 1;
        canvas.height = 1;
        await new Promise((resolve) => setTimeout(resolve, 10));
      }

      setPdfProgress('Finalizando arquivo PDF...');
      await pdf.save(`Relatorio_Integrado_${cleanName}.pdf`, { returnPromise: true });
    } catch (error) {
      console.error('Erro ao converter para PDF:', error);
      window.print();
    } finally {
      if (wasDark) {
        document.documentElement.classList.add('dark');
      }
      setIsDownloadingPdf(false);
      setPdfProgress('');
    }
  };

  const handleExportHtml = () => {
    const container = document.getElementById('integrated-report-container');
    if (container) {
      exportHtmlReport({
        activeUser,
        generationDate,
        reportContainerElement: container,
      });
    } else {
      window.print();
    }
  };

  const handleExportDocx = () => {
    exportDocxReport({
      activeUser,
      allTests,
      generationDate,
    });
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-2 md:p-4 bg-slate-950/85 backdrop-blur-sm select-none print:static print:p-0 print:bg-white print:overflow-visible"
    >
      <div
        className={`relative w-full ${
          isFullscreen ? 'h-full max-h-screen rounded-none' : 'max-w-6xl max-h-[96vh] rounded-3xl'
        } bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 print:static print:w-full print:h-auto print:max-h-none print:shadow-none print:bg-white print:border-none`}
      >
        {/* ── TOP ACTION & NAVIGATION BAR (OCULTA NA IMPRESSÃO) ── */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md flex items-center justify-between gap-3 shrink-0 print:hidden z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-slate-950 dark:bg-slate-900 border border-slate-800 px-2 py-1.5 rounded-xl flex items-center justify-center shadow-xs shrink-0">
              <img src="/logo.png" alt="COMET" className="h-6 sm:h-7 w-auto object-contain" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-500 truncate">
                  Relatório Integrado de Desenvolvimento
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                {activeUser.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Seletor de Colaborador (quando fornecido) */}
            {availableParticipants && availableParticipants.length > 1 && (
              <div className="hidden lg:flex items-center gap-1.5 mr-2">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="text-xs font-bold py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  {availableParticipants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Alternador de Tela Cheia */}
            <button
              onClick={() => {
                setIsFullscreen((prev) => !prev);
                scrollPageToTop();
              }}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer hidden sm:flex items-center justify-center"
              title={isFullscreen ? 'Recolher janela' : 'Modo tela cheia'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* 1. Botão Baixar HTML Interativo (.html autônomo e responsivo) */}
            <button
              onClick={handleExportHtml}
              className="px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Baixar arquivo HTML Interativo para abrir em notebook, tablet ou celular com gráficos e links funcionando"
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden md:inline">HTML Interativo</span>
            </button>

            {/* 2. Botão Baixar Word (.docx) */}
            <button
              onClick={handleExportDocx}
              className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Baixar documento de texto editável no Microsoft Word ou Google Docs"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Word (.docx)</span>
            </button>

            {/* 3. Botão Oficial Converter e Baixar PDF */}
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-600 hover:opacity-90 text-white font-black text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-60 disabled:cursor-wait"
              title="Converter e baixar o relatório completo em formato PDF A4 bloco a bloco"
            >
              {isDownloadingPdf ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{pdfProgress || 'Convertendo...'}</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Baixar PDF</span>
                </>
              )}
            </button>

            {/* 4. Botão Imprimir / Salvar PDF do Navegador */}
            <button
              onClick={handlePrint}
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              title="Imprimir ou Salvar em PDF via navegador"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Imprimir</span>
            </button>

            {/* Fechar */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── PAINEL DE CONTROLE E SÍNTESE PRÉVIA (REQUISITO OFICIAL 13) ── */}
        <div className="px-4 sm:px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                Síntese do Assessment:
              </span>
              <div className="flex items-center gap-2 font-bold flex-wrap">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Total: {controlSynthesis.totalTests} testes ({controlSynthesis.areasCount} áreas)
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {controlSynthesis.completedCount} Concluídos
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800/80 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                  {controlSynthesis.notStartedCount} Não realizados
                </span>
                {controlSynthesis.inProgressCount > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    {controlSynthesis.inProgressCount} Em andamento
                  </span>
                )}
                {controlSynthesis.errorCount > 0 && (
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300 dark:border-rose-800 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    {controlSynthesis.errorCount} Falha técnica
                  </span>
                )}
              </div>
            </div>

            {/* Aviso técnico explícito caso ocorra falha */}
            {controlSynthesis.errorCount > 0 && (
              <div className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Atenção: Existem relatórios com inconsistência de dados.</span>
              </div>
            )}
          </div>
        </div>

        {/* ── ÁREA DE VISUALIZAÇÃO DO DOCUMENTO INTEGRADO ── */}
        <div
          data-scroll-reset="true"
          className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8 bg-slate-100/70 dark:bg-slate-950 custom-scrollbar print:p-0 print:overflow-visible print:bg-white"
        >
          <IntegratedReportDocument
            user={activeUser}
            allTests={allTests}
            generationDate={generationDate}
          />
        </div>

        {/* ── FOOTER DE AÇÃO (OCULTO NA IMPRESSÃO) ── */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between text-xs text-slate-500 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <span>Relatório Integrado gerado pelo motor oficial Assessment COMET.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloadingPdf}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#F26522] to-amber-600 hover:opacity-90 text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-wait shadow-sm"
            >
              {isDownloadingPdf ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{pdfProgress || 'Gerando PDF...'}</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Relatório PDF</span>
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 text-white font-bold transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
