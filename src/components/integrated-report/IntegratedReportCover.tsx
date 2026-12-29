import React from 'react';
import { FONT, SANS } from '../../data/discData';
import { CometBrandLogo } from '../CometBrandLogo';

interface IntegratedReportCoverProps {
  participantName: string;
  generationDate: string;
  companyName?: string;
  department?: string;
  subtitle?: string;
  tagLabel?: string;
  blockClassName?: string;
  orientation?: 'portrait' | 'landscape';
}

export const IntegratedReportCover: React.FC<IntegratedReportCoverProps> = ({
  participantName,
  generationDate,
  companyName,
  department,
  subtitle = 'Relatório Integrado de Desenvolvimento Humano',
  tagLabel = 'METODOLOGIA MULTIDIMENSIONAL INTEGRADA',
  blockClassName = 'report-section-block',
  orientation = 'portrait',
}) => {
  const isLandscape = orientation === 'landscape';

  return (
    <div
      id="report-cover"
      data-page-number="1"
      style={{ fontFamily: SANS, backgroundColor: '#020617', color: '#ffffff' }}
      className={`${blockClassName} ${
        isLandscape
          ? 'w-full max-w-full min-h-[480px] sm:min-h-[560px] lg:min-h-[660px] p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl'
          : 'w-full max-w-[210mm] min-h-[260mm] sm:min-h-[297mm] p-6 sm:p-12 md:p-14 rounded-none sm:rounded-3xl'
      } mx-auto relative flex flex-col justify-between bg-gradient-to-b from-slate-950 via-[#0A1128] to-slate-950 text-white border border-slate-800 shadow-xl overflow-hidden mb-6 sm:mb-8 box-border`}
    >
      {/* Elementos Gráficos Geométricos da Identidade Visual */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-[#F26522]/20 via-indigo-600/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-gradient-to-tr from-[#06B6D4]/15 via-[#1A5276]/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* ── TOPO DA CAPA: IDENTIDADE INSTITUCIONAL ── */}
      <div className="relative z-10 flex flex-col items-center sm:items-start mb-4">
        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div className="w-2.5 h-2.5 rounded-full bg-[#F26522]" />
          <span className="text-[11px] font-black uppercase tracking-[0.25em] text-slate-200">
            {tagLabel}
          </span>
        </div>
      </div>

      {/* ── CENTRO DA CAPA: LOGO OFICIAL & TÍTULOS ── */}
      <div
        className={`relative z-10 my-auto flex flex-col items-center text-center ${
          isLandscape ? 'py-3 space-y-5' : 'py-6 space-y-8'
        }`}
      >
        
        {/* LOGO OFICIAL DO COMET */}
        <div className="p-4 sm:p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl flex items-center justify-center max-w-xl w-full">
          <CometBrandLogo
            variant="full"
            tone="dark"
            alt="Logo Oficial Assessment COMET"
            className="h-16 sm:h-20 w-auto drop-shadow-md"
          />
        </div>

        {/* Título & Subtítulo Oficiais */}
        <div className="space-y-3 max-w-2xl">
          <div className="text-xs sm:text-sm font-black uppercase tracking-[0.3em] text-[#F26522]">
            INSTITUTO COMET
          </div>
          <h1
            style={{ fontFamily: FONT }}
            className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight uppercase drop-shadow-sm"
          >
            ASSESSMENT COMET
          </h1>
          <div className="h-1 w-24 bg-gradient-to-r from-[#F26522] via-indigo-500 to-[#06B6D4] mx-auto rounded-full my-4" />
          <p className="text-base sm:text-xl font-medium text-slate-300 max-w-xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Identificação do Participante */}
        <div className="pt-2 w-full max-w-lg">
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-b from-white/10 to-white/5 border border-white/15 backdrop-blur-md shadow-lg space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F26522]">
              Pessoa Avaliada
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white truncate">
              {participantName || 'Participante'}
            </h2>
            {department && (
              <p className="text-xs font-semibold text-slate-300">
                {department}
              </p>
            )}
          </div>
        </div>

      </div>

      {/* ── BASE DA CAPA: DADOS DE EMISSÃO & EMPRESA ── */}
      <div className="relative z-10 pt-6 mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400 border-t border-slate-800/80">
        <div className="flex items-center gap-2">
          {companyName ? (
            <span className="font-semibold text-slate-300">
              Organização: <strong className="text-white font-bold">{companyName}</strong>
            </span>
          ) : (
            <span className="font-medium text-slate-400">
              Avaliação de Desenvolvimento Individual
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 text-slate-400 font-medium">
          <span>Data de Emissão: <strong className="text-slate-200">{generationDate}</strong></span>
          <span className="hidden sm:inline text-slate-600">·</span>
          <span className="text-[11px] text-slate-500 uppercase tracking-wider">Documento Confidencial</span>
        </div>
      </div>

    </div>
  );
};
