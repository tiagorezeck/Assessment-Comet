import React from 'react';
import { FONT, SANS } from '../../data/discData';
import { ShieldCheck, Award, CheckCircle2 } from 'lucide-react';
import { CometBrandLogo } from '../CometBrandLogo';

interface IntegratedReportBackCoverProps {
  pageNumber?: number;
  totalPages?: number;
  footerLabel?: string;
  summaryTargetId?: string;
  blockClassName?: string;
  hidePageNumber?: boolean;
  orientation?: 'portrait' | 'landscape';
}

export const IntegratedReportBackCover: React.FC<IntegratedReportBackCoverProps> = ({
  pageNumber,
  totalPages,
  footerLabel = 'Relatório Integrado de Assessment',
  summaryTargetId = 'report-summary',
  blockClassName = 'report-section-block',
  hidePageNumber = false,
  orientation = 'portrait',
}) => {
  const isLandscape = orientation === 'landscape';
  const displayPage = pageNumber || totalPages;

  const handleReturnToSummary = (e: React.MouseEvent) => {
    e.preventDefault();
    const summaryEl =
      document.getElementById(summaryTargetId) ||
      document.getElementById('report-summary') ||
      document.querySelector('[data-page-number="2"]');
    if (summaryEl) {
      summaryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      id="report-back-cover"
      data-page-number={displayPage}
      style={{ fontFamily: SANS, backgroundColor: '#020617', color: '#ffffff' }}
      className={`${blockClassName} ${
        isLandscape
          ? 'w-full max-w-full min-h-[480px] sm:min-h-[560px] lg:min-h-[660px] p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl'
          : 'w-full max-w-[210mm] min-h-[260mm] sm:min-h-[297mm] p-6 sm:p-12 md:p-14 rounded-none sm:rounded-3xl'
      } mx-auto relative flex flex-col justify-between bg-gradient-to-t from-slate-950 via-[#0A1128] to-slate-950 text-white border border-slate-800 shadow-xl overflow-hidden mb-6 sm:mb-8 box-border`}
    >
      {/* Elementos Gráficos Sofisticados */}
      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-gradient-to-tl from-[#F26522]/20 via-indigo-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-gradient-to-br from-[#06B6D4]/15 via-[#1A5276]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Linhas de Precisão */}
      <div className="absolute top-12 left-12 right-12 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
      <div className="absolute bottom-12 left-12 right-12 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />

      {/* ── TOPO DA CONTRACAPA ── */}
      <div className="relative z-10 pt-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#F26522]" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">
            METODOLOGIA MULTIDIMENSIONAL INTEGRADA
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            data-target-page="2"
            data-pdf-link-target={summaryTargetId}
            onClick={handleReturnToSummary}
            className="btn-return-summary print:hidden group inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-200 hover:text-[#F26522] bg-white/10 hover:bg-white/20 transition-all border border-white/15 cursor-pointer"
            title="Clique para retornar ao Sumário Digital"
          >
            <span className="text-[#F26522]">↵</span>
            <span>Sumário</span>
          </button>

          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest hidden sm:inline">
            DOCUMENTO OFICIAL
          </span>
        </div>
      </div>

      {/* ── CENTRO: MENSAGEM INSTITUCIONAL & VALIDAÇÃO CIENTÍFICA ── */}
      <div
        className={`relative z-10 my-auto flex flex-col items-center text-center mx-auto ${
          isLandscape ? 'py-3 space-y-5 max-w-4xl' : 'py-6 space-y-8 max-w-2xl'
        }`}
      >
        
        {/* Logo Oficial COMET */}
        <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md shadow-xl flex items-center justify-center max-w-lg w-full">
          <CometBrandLogo
            variant="full"
            tone="dark"
            alt="Logo Oficial Assessment COMET"
            className="h-14 sm:h-16 w-auto drop-shadow-md"
          />
        </div>

        {/* Título Institucional */}
        <div className="space-y-3">
          <span className="text-xs font-black uppercase tracking-[0.25em] text-[#F26522]">
            INSTITUTO COMET
          </span>
          <h2
            style={{ fontFamily: FONT }}
            className="text-2xl sm:text-3xl md:text-4xl font-black text-white uppercase tracking-tight"
          >
            Potencial Humano & Transformação
          </h2>
          <div className="h-0.5 w-16 bg-[#F26522] mx-auto rounded-full my-3" />
        </div>

        {/* Descrição Institucional Oficial */}
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
          O Assessment COMET consolida a convergência entre rigor comportamental, forças cognitivas, equilíbrio emocional e tipologias clássicas. Uma metodologia orientada a potencializar líderes, alinhar times e estruturar planos consistentes de evolução pessoal e organizacional.
        </p>

        {/* Pilares Técnicos de Validação */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full pt-4">
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs text-center space-y-1">
            <ShieldCheck className="w-4 h-4 text-[#F26522] mx-auto mb-1" />
            <div className="text-xs font-bold text-white">Rigor Científico</div>
            <div className="text-[10px] text-slate-400">Padronização psicométrica validada</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs text-center space-y-1">
            <Award className="w-4 h-4 text-[#06B6D4] mx-auto mb-1" />
            <div className="text-xs font-bold text-white">Multidimensional</div>
            <div className="text-[10px] text-slate-400">Visão integrada das 5 dimensões</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-xs text-center space-y-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
            <div className="text-xs font-bold text-white">Aplicabilidade</div>
            <div className="text-[10px] text-slate-400">Direcionamento para PDI e liderança</div>
          </div>
        </div>

      </div>

      {/* ── BASE DA CONTRACAPA: CRÉDITOS & CONTATO INSTITUCIONAL ── */}
      <div className="relative z-10 pt-6 mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 border-t border-slate-800/80">
        <div>
          <span>Todos os direitos reservados · © 2026 Instituto COMET</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-300">
          <span>{footerLabel}</span>
          <span>·</span>
          <span>Versão Oficial 4.0</span>
          {!hidePageNumber && displayPage && (
            <>
              <span>·</span>
              <span className="font-mono font-bold text-slate-200">Pág. {displayPage}</span>
            </>
          )}
        </div>
      </div>

    </div>
  );
};
