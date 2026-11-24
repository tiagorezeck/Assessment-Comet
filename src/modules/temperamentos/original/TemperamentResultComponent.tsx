import React, { useMemo, useRef, useState } from 'react';
import {
  Share2,
  Printer,
  RotateCcw,
  CheckCircle2,
  ArrowLeft,
  Sun,
  Moon,
  FileStack,
  Download,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import {
  TemperamentKey,
  TEMPERAMENTS_BASE,
  BLEND_PROFILES,
  getBlendKey,
} from './temperamentProfilesData';
import { TemperamentHeroArt } from './TemperamentHeroArt';
import { TemperamentRadarSection } from './TemperamentRadarSection';
import { TemperamentTabsSection } from './TemperamentTabsSection';
import { TypixDiscoveryResult } from '../typixDiscoveryData';
import { REPORT_LAYOUT_STANDARD } from '../../../config/reportLayoutConfig';
import { IntegratedReportCover } from '../../../components/integrated-report/IntegratedReportCover';
import { IntegratedReportBackCover } from '../../../components/integrated-report/IntegratedReportBackCover';
import {
  CompleteReportSummary,
  CompleteReportSectionMeta,
} from '../../../components/complete-report/CompleteReportSummary';
import { exportSinglePagePdf } from '../../../utils/exportSinglePagePdf';

export interface TemperamentScores {
  sanguineo: number;
  colerico: number;
  melancolico: number;
  fleumatico: number;
}

export interface TemperamentResultProps {
  scores: TemperamentScores;
  typixResult?: TypixDiscoveryResult | null;
  clienteNome: string;
  dataRealizacao: string;
  onBackToComet?: () => void;
  onRetakeTest?: () => void;
  hasTopHeader?: boolean;
  branding?: {
    brandName: string;
    logoUrl: string | null;
    logoBackground: 'dark' | 'light';
    heroTitle: string;
    heroDescription: string;
  } | null;
}

const HERO_TEMP_COLORS: Record<TemperamentKey, { label: string; hex: string }> = {
  colerico: { label: 'Colérico', hex: '#EF4444' },
  sanguineo: { label: 'Sanguíneo', hex: '#F59E0B' },
  fleumatico: { label: 'Fleumático', hex: '#10B981' },
  melancolico: { label: 'Melancólico', hex: '#3B82F6' },
};

export default function TemperamentResultComponent({
  scores,
  typixResult = null,
  clienteNome,
  dataRealizacao,
  onBackToComet,
  onRetakeTest,
  hasTopHeader = false,
}: TemperamentResultProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [isCompleteMode, setIsCompleteMode] = useState(false);
  const [isExportingSinglePdf, setIsExportingSinglePdf] = useState(false);
  const [singlePdfProgress, setSinglePdfProgress] = useState('');

  const reportTopRef = useRef<HTMLDivElement>(null);
  const completeContainerRef = useRef<HTMLDivElement>(null);

  // Controle de Tema Claro / Escuro sincronizado com o sistema
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (typeof document !== 'undefined') {
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('disc_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('disc_theme', 'light');
      }
      window.dispatchEvent(new CustomEvent('themechange'));
    }
  };

  // Cálculo rigoroso de porcentagens respeitando respostas zeradas (0%)
  const { percentages, primary, secondary, primaryPercent, secondaryPercent, blend } =
    useMemo(() => {
      const s = Number(scores?.sanguineo ?? 0);
      const c = Number(scores?.colerico ?? 0);
      const m = Number(scores?.melancolico ?? 0);
      const f = Number(scores?.fleumatico ?? 0);

      const total = s + c + m + f;
      if (total <= 0) {
        return {
          percentages: { sanguineo: 0, colerico: 0, melancolico: 0, fleumatico: 0 },
          primary: 'fleumatico' as TemperamentKey,
          secondary: 'fleumatico' as TemperamentKey,
          primaryPercent: 0,
          secondaryPercent: 0,
          blend: BLEND_PROFILES['fleumatico-fleumatico'],
        };
      }

      let pS = s > 0 ? Math.round((s / total) * 100) : 0;
      let pC = c > 0 ? Math.round((c / total) * 100) : 0;
      let pM = m > 0 ? Math.round((m / total) * 100) : 0;
      let pF = f > 0 ? Math.round((f / total) * 100) : 0;

      const sum = pS + pC + pM + pF;
      const diff = 100 - sum;
      if (diff !== 0) {
        const nonZeros: Array<{ key: TemperamentKey; val: number }> = [];
        if (s > 0) nonZeros.push({ key: 'sanguineo', val: pS });
        if (c > 0) nonZeros.push({ key: 'colerico', val: pC });
        if (m > 0) nonZeros.push({ key: 'melancolico', val: pM });
        if (f > 0) nonZeros.push({ key: 'fleumatico', val: pF });

        if (nonZeros.length > 0) {
          nonZeros.sort((a, b) => b.val - a.val);
          const topKey = nonZeros[0].key;
          if (topKey === 'sanguineo') pS += diff;
          else if (topKey === 'colerico') pC += diff;
          else if (topKey === 'melancolico') pM += diff;
          else if (topKey === 'fleumatico') pF += diff;
        }
      }

      const percs: Record<TemperamentKey, number> = {
        sanguineo: Math.max(0, pS),
        colerico: Math.max(0, pC),
        melancolico: Math.max(0, pM),
        fleumatico: Math.max(0, pF),
      };

      const sorted = (Object.entries(percs) as Array<[TemperamentKey, number]>).sort(
        (a, b) => b[1] - a[1]
      );

      const pKey = sorted[0][0];
      const sKey = sorted[1][1] > 0 ? sorted[1][0] : sorted[0][0];
      const blendKey = getBlendKey(pKey, sKey);
      const blendProf =
        BLEND_PROFILES[blendKey] ||
        BLEND_PROFILES[`${pKey}-${pKey}`] ||
        BLEND_PROFILES['fleumatico-fleumatico'];

      return {
        percentages: percs,
        primary: pKey,
        secondary: sKey,
        primaryPercent: sorted[0][1],
        secondaryPercent: sorted[1][1],
        blend: blendProf,
      };
    }, [scores]);

  const pInfo = TEMPERAMENTS_BASE[primary] || TEMPERAMENTS_BASE.sanguineo;

  const completeSectionsMeta: CompleteReportSectionMeta[] = useMemo(
    () => [
      {
        id: 'visao_geral',
        orderLabel: '01',
        title: 'Visão Geral, Radar & Eixos',
        subtitle: 'Mapeamento radar, distribuição relativa e matriz biopsicológica',
        anchorId: 'complete-temp-visao-geral',
        accentColor: '#0891b2',
      },
      {
        id: 'cromatico',
        orderLabel: '02',
        title: 'Relatório Cromático',
        subtitle: 'Ponte 4 Temperamentos × 8 Arquétipos, Roda Degradê e Matriz 5×5',
        anchorId: 'complete-temp-cromatico',
        accentColor: '#e11d48',
      },
      {
        id: 'forcas',
        orderLabel: '03',
        title: 'Forças & Desafios',
        subtitle: 'Traços de maior expressão, forças nativas e práticas diárias',
        anchorId: 'complete-temp-forcas',
        accentColor: '#10b981',
      },
      {
        id: 'compatibilidade',
        orderLabel: '04',
        title: 'Guia de Compatibilidades',
        subtitle: 'Dinâmica entre temperamentos, forças relacionais e atritos',
        anchorId: 'complete-temp-compatibilidade',
        accentColor: '#d97706',
      },
      {
        id: 'carreira',
        orderLabel: '05',
        title: 'Carreira & Liderança',
        subtitle: 'Ambientes recomendados e estilo natural de liderança',
        anchorId: 'complete-temp-carreira',
        accentColor: '#2563eb',
      },
      {
        id: 'relacionamentos',
        orderLabel: '06',
        title: 'Relacionamentos & Comunicação',
        subtitle: 'Estilo comunicativo, padrões afetivos e convivência',
        anchorId: 'complete-temp-relacionamentos',
        accentColor: '#e11d48',
      },
      {
        id: 'mentor',
        orderLabel: '07',
        title: 'Síntese Neurocomportamental',
        subtitle: `Dinâmica combinada ${blend.title} e impacto em equipe`,
        anchorId: 'complete-temp-mentor',
        accentColor: '#7c3aed',
      },
    ],
    [blend.title]
  );

  const scrollToReportTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
    if (reportTopRef.current) {
      reportTopRef.current.scrollIntoView({
        block: 'start',
        behavior: 'instant' as ScrollBehavior,
      });
    }
  };

  const handleToggleCompleteMode = () => {
    setIsCompleteMode((prev) => !prev);
    scrollToReportTop();
    requestAnimationFrame(() => scrollToReportTop());
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `Meu perfil no Assessment COMET é ${blend.title} ("${blend.subtitle}"). Dominância: ${pInfo.name} (${primaryPercent}%)!`
      );
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCompleteSinglePdf = async () => {
    if (isExportingSinglePdf || !completeContainerRef.current) return;
    setIsExportingSinglePdf(true);
    try {
      const cleanName = clienteNome
        ? clienteNome.replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '').trim().replace(/\s+/g, '_')
        : 'Participante';
      await exportSinglePagePdf({
        containerElement: completeContainerRef.current,
        fileName: `Relatorio_Completo_4_Temperamentos_${cleanName}.pdf`,
        title: `Relatório Completo 4 Temperamentos - ${clienteNome || 'Participante'}`,
        subject: 'Relatório Completo Matriz Temperamental & Cromático (A4 Paisagem · Página Única)',
        orientation: REPORT_LAYOUT_STANDARD.pdfExport.orientation,
        blockSelector: REPORT_LAYOUT_STANDARD.pdfExport.blockSelector,
        gapMm: REPORT_LAYOUT_STANDARD.pdfExport.gapMm,
        onProgress: setSinglePdfProgress,
      });
    } catch (err) {
      console.error('Erro ao gerar PDF contínuo em página única (4 Temperamentos):', err);
      window.print();
    } finally {
      setIsExportingSinglePdf(false);
      setSinglePdfProgress('');
    }
  };

  const radarBlock = (
    <TemperamentRadarSection scores={scores} percentages={percentages} primary={primary} />
  );

  return (
    <div
      ref={reportTopRef}
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 print:bg-white scroll-mt-4"
    >
      <style media="print">{REPORT_LAYOUT_STANDARD.printPageCss}</style>

      <div className={REPORT_LAYOUT_STANDARD.containers.viewportOuterClass}>
        {/* ── BARRA SUPERIOR DE AÇÕES (PADRÃO DISC A4 PAISAGEM) ── */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            {onBackToComet && (
              <button
                type="button"
                onClick={onBackToComet}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 cursor-pointer shadow-2xs transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao COMET</span>
              </button>
            )}
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Sistema Integrado COMET
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {isCompleteMode
                ? 'Relatório Completo · A4 Paisagem Contínuo'
                : '4 Temperamentos & Cromático · A4 Paisagem'}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors shadow-2xs shrink-0"
              title={isDark ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-slate-700" />
              )}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium cursor-pointer transition-colors shadow-2xs whitespace-nowrap shrink-0"
            >
              {isCopied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    Copiado!
                  </span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Compartilhar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleCompleteMode}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isCompleteMode
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600'
                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 dark:text-indigo-300 dark:border-indigo-800'
              }`}
              title="Reunir todas as seções dos 4 Temperamentos em documento único A4 Paisagem"
            >
              {isCompleteMode ? (
                <>
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar às Abas</span>
                </>
              ) : (
                <>
                  <FileStack className="w-3.5 h-3.5" />
                  <span>Relatório Completo</span>
                </>
              )}
            </button>

            {isCompleteMode && (
              <button
                type="button"
                onClick={handleDownloadCompleteSinglePdf}
                disabled={isExportingSinglePdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-black rounded-lg bg-gradient-to-r from-[#F26522] to-amber-600 hover:opacity-90 text-white shadow-sm transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-wait"
                title="Salvar o relatório completo em PDF contínuo A4 Paisagem sem quebras de página"
              >
                {isExportingSinglePdf ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                    <span className="tabular-nums">{singlePdfProgress || 'Gerando PDF...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar PDF (A4 Paisagem)</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Imprimir / PDF</span>
            </button>

            {onRetakeTest && (
              <button
                type="button"
                onClick={onRetakeTest}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refazer</span>
              </button>
            )}
          </div>
        </div>

        {/* ── CONTAINER PRINCIPAL (ABAS A4 PAISAGEM OU FLUXO CONTÍNUO) ── */}
        <div
          ref={isCompleteMode ? completeContainerRef : undefined}
          className={
            isCompleteMode
              ? REPORT_LAYOUT_STANDARD.containers.completeFlowClass
              : REPORT_LAYOUT_STANDARD.containers.tabbedShellClass
          }
        >
          {isCompleteMode && (
            <>
              <IntegratedReportCover
                participantName={clienteNome || 'Participante'}
                generationDate={dataRealizacao}
                subtitle="Relatório Completo · Matriz dos 4 Temperamentos & Relatório Cromático"
                tagLabel="RELATÓRIO COMPLETO INDIVIDUAL"
                blockClassName="complete-report-block"
                orientation={REPORT_LAYOUT_STANDARD.orientation}
              />
              <CompleteReportSummary
                instrumentLabel="AVALIAÇÃO DOS 4 TEMPERAMENTOS · INSTITUTO COMET"
                participantName={clienteNome || 'Participante'}
                generationDate={dataRealizacao}
                sections={completeSectionsMeta}
                coverAnchorId="report-cover"
                backCoverAnchorId="report-back-cover"
                blockClassName="complete-report-block"
                orientation={REPORT_LAYOUT_STANDARD.orientation}
              />
            </>
          )}

          {/* ── CABEÇALHO EXECUTIVO EM PROPORÇÃO A4 PAISAGEM (PADRÃO DISC) ── */}
          <div
            style={{
              background: `linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, ${pInfo.color} 100%)`,
            }}
            className={`${
              isCompleteMode
                ? 'complete-report-block rounded-2xl sm:rounded-3xl border border-slate-800 shadow-lg'
                : ''
            } ${REPORT_LAYOUT_STANDARD.containers.landscapeHeroClass}`}
          >
            <div
              className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-30"
              style={{ background: pInfo.color }}
            />

            <div className="relative z-10 flex-1 flex flex-col space-y-3">
              {/* Top bar inside Hero */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo.png"
                    alt="Assessment COMET"
                    className="h-8 sm:h-10 w-auto object-contain"
                  />
                  <div>
                    <div className="text-[10px] sm:text-[11px] tracking-widest uppercase text-emerald-300 font-bold">
                      Relatório Executivo Multidimensional · 4 Temperamentos
                    </div>
                    <div className="text-xs text-slate-300">
                      Emitido em {dataRealizacao}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-semibold text-white">
                    Elemento: <strong className="text-amber-300">{pInfo.element}</strong>
                  </span>
                </div>
              </div>

              {/* 12-column Landscape Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
                {/* Left Column: Participant, Blend Title, Percentages, Superpower, Attention, Síntese & Frase de Efeito */}
                <div className="lg:col-span-8 space-y-2.5 min-w-0">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                      {clienteNome || 'Participante'}
                    </h1>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-0.5">
                      <span className="text-lg sm:text-2xl font-black font-serif text-amber-300">
                        {blend.title}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-200">
                        "{blend.subtitle}"
                      </span>
                    </div>
                  </div>

                  {/* 4 Temperament Factor Percentages */}
                  <div className="flex gap-2 flex-wrap">
                    {(['colerico', 'sanguineo', 'fleumatico', 'melancolico'] as TemperamentKey[]).map(
                      (k) => (
                        <div
                          key={k}
                          style={{ backgroundColor: HERO_TEMP_COLORS[k].hex }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-white shadow-2xs flex items-center gap-1.5 tabular-nums"
                        >
                          <span>{HERO_TEMP_COLORS[k].label}:</span>
                          <span className="font-mono">{percentages[k]}%</span>
                        </div>
                      )
                    )}
                  </div>

                  {/* Superpower & Attention Callouts */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md space-y-0.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        <span>Maior Superpoder</span>
                      </div>
                      <p className="text-xs text-slate-100 leading-relaxed">
                        {blend.superpower}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md space-y-0.5">
                      <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Principal Ponto de Atenção</span>
                      </div>
                      <p className="text-xs text-slate-100 leading-relaxed">
                        {blend.attentionPoint}
                      </p>
                    </div>
                  </div>

                  {/* Síntese do Perfil Temperamental integrated on the left */}
                  <div className="w-full bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/15 text-white shadow-2xs space-y-0.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-white/10 pb-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300">
                        Síntese do Perfil Temperamental
                      </span>
                      <span className="text-[10px] italic text-slate-200 shrink-0">
                        "{blend.subtitle}"
                      </span>
                    </div>
                    <p className="text-xs text-slate-100 leading-relaxed">
                      {blend.description}
                    </p>
                  </div>

                  {/* Frase de Efeito card moved to left column */}
                  <div className="w-full p-3 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md flex flex-col justify-between text-white">
                    <div className="text-[10px] font-black tracking-wider uppercase text-amber-300 mb-0.5 text-center">
                      Frase de Efeito · {pInfo.name}
                    </div>
                    <blockquote className="italic text-xs font-serif text-slate-100 text-center leading-relaxed">
                      "{pInfo.fraseDeEfeito}"
                    </blockquote>
                  </div>

                  {/* Metadata line */}
                  <div className="text-[11px] text-slate-300 flex items-center gap-2 flex-wrap pt-0.5">
                    <span>
                      Eixos: <strong className="text-white">{pInfo.eixoTemperatura.split(' ')[0]} &amp; {pInfo.eixoUmidade.split(' ')[0]}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Reação: <strong className="text-white">{pInfo.reacao}</strong></span>
                  </div>
                </div>

                {/* Right Column: Artwork only */}
                <div className="lg:col-span-4 flex flex-col items-center justify-start">
                  <TemperamentHeroArt
                    primary={primary}
                    secondary={secondary}
                    primaryPercent={primaryPercent}
                    secondaryPercent={secondaryPercent}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── ABAS INTERATIVAS OU SEÇÕES CONTÍNUAS (COM RADAR NA VISÃO GERAL) ── */}
          <TemperamentTabsSection
            primary={primary}
            secondary={secondary}
            blend={blend}
            clienteNome={clienteNome}
            scores={scores}
            typixResult={typixResult}
            isCompleteMode={isCompleteMode}
            stickyTopClass={hasTopHeader ? 'top-[56px]' : 'top-0'}
            radarSection={radarBlock}
            onTabChange={() => {
              requestAnimationFrame(() => scrollToReportTop());
            }}
          />

          {!isCompleteMode && (
            <div className="text-center py-5 border-t border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
                Sistema Integrado COMET · 4 Temperamentos &amp; Relatório Cromático · Confidencial
              </div>
              {onRetakeTest && (
                <button
                  type="button"
                  onClick={onRetakeTest}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-100 dark:hover:text-slate-900 transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Refazer Avaliação</span>
                </button>
              )}
            </div>
          )}

          {isCompleteMode && (
            <IntegratedReportBackCover
              blockClassName="complete-report-block"
              summaryTargetId="complete-report-summary"
              footerLabel="Relatório Completo 4 Temperamentos · COMET"
              hidePageNumber={true}
              orientation={REPORT_LAYOUT_STANDARD.orientation}
            />
          )}
        </div>
      </div>
    </div>
  );
}
