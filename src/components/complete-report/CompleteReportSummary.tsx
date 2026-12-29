import React from 'react';
import { FONT, SANS } from '../../data/discData';
import { ChevronRight, Sparkles } from 'lucide-react';
import { CometBrandLogo } from '../CometBrandLogo';

export interface CompleteReportSectionMeta {
  id: string;
  orderLabel: string;
  title: string;
  subtitle?: string;
  anchorId: string;
  accentColor?: string;
}

interface CompleteReportSummaryProps {
  instrumentLabel: string;
  participantName: string;
  generationDate: string;
  sections: CompleteReportSectionMeta[];
  coverAnchorId?: string;
  backCoverAnchorId?: string;
  blockClassName?: string;
  orientation?: 'portrait' | 'landscape';
}

export const CompleteReportSummary: React.FC<CompleteReportSummaryProps> = ({
  instrumentLabel,
  participantName,
  generationDate,
  sections,
  coverAnchorId = 'report-cover',
  backCoverAnchorId = 'report-back-cover',
  blockClassName = 'complete-report-block',
  orientation = 'portrait',
}) => {
  const isLandscape = orientation === 'landscape';
  const scrollToAnchor = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      id="complete-report-summary"
      data-page-number="2"
      style={{ fontFamily: SANS }}
      className={`${blockClassName} ${
        isLandscape
          ? 'w-full max-w-full min-h-[480px] sm:min-h-[560px] lg:min-h-[660px] p-5 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl'
          : 'w-full max-w-[210mm] min-h-[220mm] sm:min-h-[297mm] p-6 sm:p-10 rounded-none sm:rounded-3xl'
      } mx-auto relative flex flex-col justify-between bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-xl mb-6 sm:mb-8 box-border select-none`}
    >
      {/* ── TOPO DO SUMÁRIO ── */}
      <div className="shrink-0 space-y-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CometBrandLogo
              variant="compact"
              tone="auto"
              className="h-9 sm:h-10 w-auto shrink-0"
            />
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F26522] block">
                {instrumentLabel}
              </span>
              <h2
                style={{ fontFamily: FONT }}
                className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight"
              >
                Sumário Dinâmico
              </h2>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-[10px] font-black text-[#F26522] uppercase tracking-wider">
            <Sparkles className="w-3 h-3" />
            <span>Navegação por Clique Direto</span>
          </span>
        </div>

        {/* Barra Informativa */}
        <div className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F26522] shrink-0" />
            <span>
              <strong>Guia de Navegação:</strong> Clique em qualquer seção abaixo para ir diretamente ao conteúdo correspondente.
            </span>
          </div>
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
            {participantName || 'Participante'} · {generationDate}
          </span>
        </div>
      </div>

      {/* ── CORPO DO SUMÁRIO DINÂMICO ── */}
      <div className="flex-1 my-5 space-y-5">
        {/* Bloco 01 — Abertura */}
        <div className="space-y-1.5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#F26522]">
              01. ABERTURA & IDENTIFICAÇÃO
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              2 itens
            </span>
          </div>

          <button
            type="button"
            data-pdf-link-target={coverAnchorId}
            onClick={() => scrollToAnchor(coverAnchorId)}
            className="w-full group flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-orange-50/80 dark:hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-black font-mono text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 group-hover:bg-[#F26522] group-hover:text-white transition-colors">
                00
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#F26522] truncate">
                Capa Oficial & Identificação do Participante
              </span>
            </div>
            <div className="flex-1 mx-3 border-b border-dotted border-slate-300 dark:border-slate-700 min-w-[16px]" />
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 group-hover:text-[#F26522] shrink-0">
              <span>Ir para seção</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>

          <button
            type="button"
            data-pdf-link-target="complete-report-summary"
            onClick={() => scrollToAnchor('complete-report-summary')}
            className="w-full group flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-orange-50/80 dark:hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-orange-100 dark:bg-orange-950/50 text-[11px] font-black font-mono text-[#F26522] flex items-center justify-center shrink-0">
                01
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#F26522] truncate">
                Sumário Dinâmico Interativo
              </span>
            </div>
            <div className="flex-1 mx-3 border-b border-dotted border-slate-300 dark:border-slate-700 min-w-[16px]" />
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F26522] shrink-0">
              <span>Índice atual</span>
            </span>
          </button>
        </div>

        {/* Bloco 02 — Capítulos do Relatório Completo */}
        <div className="space-y-1.5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#F26522]">
              02. SEÇÕES DO RELATÓRIO COMPLETO
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              {sections.length} módulos
            </span>
          </div>

          <div className={isLandscape ? 'grid grid-cols-1 lg:grid-cols-2 gap-1.5 sm:gap-2' : 'space-y-1'}>
            {sections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                data-pdf-link-target={sec.anchorId}
                onClick={() => scrollToAnchor(sec.anchorId)}
                className="w-full group flex items-center justify-between py-2.5 px-2.5 rounded-xl hover:bg-orange-50/80 dark:hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <span
                    className="w-7 h-7 rounded-lg text-[11px] font-black font-mono text-white flex items-center justify-center shrink-0 shadow-2xs"
                    style={{ backgroundColor: sec.accentColor || '#F26522' }}
                  >
                    {sec.orderLabel}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#F26522] truncate transition-colors">
                      {sec.title}
                    </div>
                    {sec.subtitle && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {sec.subtitle}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 mx-2 border-b border-dotted border-slate-300 dark:border-slate-700 min-w-[16px]" />

                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 group-hover:text-[#F26522] shrink-0">
                  <span className="hidden sm:inline">Abrir seção</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bloco 03 — Encerramento */}
        <div className="space-y-1.5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#F26522]">
              03. ENCERRAMENTO & VALIDAÇÃO
            </span>
          </div>

          <button
            type="button"
            data-pdf-link-target={backCoverAnchorId}
            onClick={() => scrollToAnchor(backCoverAnchorId)}
            className="w-full group flex items-center justify-between py-2 px-2.5 rounded-xl hover:bg-orange-50/80 dark:hover:bg-slate-800/80 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-6 h-6 rounded-lg bg-slate-900 dark:bg-slate-700 text-[11px] font-black font-mono text-white flex items-center justify-center shrink-0">
                FIM
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#F26522] truncate">
                Folha Final · Validação Científica & Direitos Institucionais
              </span>
            </div>
            <div className="flex-1 mx-3 border-b border-dotted border-slate-300 dark:border-slate-700 min-w-[16px]" />
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 group-hover:text-[#F26522] shrink-0">
              <span>Ir para o fim</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </button>
        </div>
      </div>

      {/* ── RODAPÉ DO SUMÁRIO ── */}
      <div className="shrink-0 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span>Instituto COMET · Documento contínuo (sem quebras de página)</span>
        <span className="font-mono font-bold">
          {isLandscape ? 'FORMATO A4 PAISAGEM CONTÍNUO' : 'FORMATO A4 CONTÍNUO'}
        </span>
      </div>
    </div>
  );
};
