import { memoryStore } from '../modules/database/memoryCloudStore';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { DiscConsistencyResult, DiscStyle, ProfileBreakdown, Scores } from '../types/disc';
import { PROFILES, BLENDS, T } from '../data/discData';
import { PROFILES_CATALOG } from '../data/discProfilesData';
import { DISC_DYNAMIC_COPY } from '../data/discDynamicCopy';
import { deriveBreakdownFromScores, getBlend, getPrimary, rankFactorsFair, resolveDiscProfileCode } from '../utils/scoring';
import { buildDiscPlainSummary } from '../utils/discPlainSummary';
import { DISC_BAND_LIMITS, DISC_ENERGY_LINE, isAboveEnergyLine } from '../utils/discScale';
import { DiscVerticalBarCard } from './DiscVerticalBarCard';
import { CometBrandLogo } from './CometBrandLogo';
import { DiscTransitionProfileCard } from './DiscTransitionProfileCard';
import { AutoimagemVsPercebidaCard } from './AutoimagemVsPercebidaCard';
import { DiscProfileDetailsCard } from './DiscProfileDetailsCard';
import { DISCQuadrantChart, calculateCoordinatesFromScores } from './DISCQuadrantChart';
import { DiscCircularWheel } from './DiscCircularWheel';
import { RadarDiscComet } from './RadarDiscComet';
import { ReguaTracosDISC, calcular12Tracos } from './ReguaTracosDISC';
import { ReportValuesSection } from './ReportValuesSection';
import { TalentosCompetenciasCard } from './RealTalentCard';
import { IndicadoresAdaptacaoCard } from './IndicadoresAdaptacaoCard';
import { AtributosMarcantesCard } from './AtributosMarcantesCard';
import { DesenvolvimentoTab } from './DesenvolvimentoTab';
import { CarreiraTab } from './CarreiraTab';
import { CardsModulacaoCargo } from './CardsModulacaoCargo';
import { ReguasComportamentaisTalentos } from './ReguasComportamentaisTalentos';
import { CamadasComportamentoAdaptacao } from './CamadasComportamentoAdaptacao';
import { NOTA_FIXA_PERFIL } from '../config/behaviorLayersConfig';
import { checkBalancedProfile } from '../utils/behaviorLayersLogic';
import { calcularRadarPontosFortes, calcularRadarPontosFracos } from '../utils/discRadarScores';
import { PontosFracosDesafiosSection } from './PontosFracosDesafiosSection';
import { DiscPressureBlindSpotsSection } from './disc/DiscPressureBlindSpotsSection';
import {
  Check,
  Printer,
  RotateCcw,
  Copy,
  CheckCheck,
  User,
  Zap,
  ShieldAlert,
  Users,
  Compass,
  Flame,
  Briefcase,
  Target,
  Sparkles,
  BookOpen,
  Activity,
  Layers,
  ChevronRight,
  MessageSquare,
  Award,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  FileStack,
  FileCode2,
  Download,
  Loader2,
  ArrowLeft,
  Sun,
  Moon,
  Maximize2,
  LogOut,
} from 'lucide-react';
import { StrengthsLeadershipReport, StrengthsResult } from '../modules/strengths';
import { IntegratedReportCover } from './integrated-report/IntegratedReportCover';
import { IntegratedReportBackCover } from './integrated-report/IntegratedReportBackCover';
import { CompleteReportSummary, CompleteReportSectionMeta } from './complete-report/CompleteReportSummary';
import { CompleteReportSectionHeader } from './complete-report/CompleteReportSectionHeader';
import { exportSinglePagePdf } from '../utils/exportSinglePagePdf';
import { exportHtmlReport } from '../utils/exportHtmlReport';
import { REPORT_LAYOUT_STANDARD } from '../config/reportLayoutConfig';

export interface ReportProps {
  scores: Scores;
  breakdown?: ProfileBreakdown;
  name: string;
  onRetake: () => void;
  strengthsResult?: StrengthsResult;
  consistency?: DiscConsistencyResult;
  onClose?: () => void;
  initialTab?: TabKey;
  initialCompleteMode?: boolean;
}

type TabKey = 'perfil' | 'potenciais' | 'sabotadores' | 'relacionamentos' | 'lideranca' | 'estresse' | 'carreira' | 'pdi';

export const Report: React.FC<ReportProps> = ({
  scores,
  breakdown: propBreakdown,
  name,
  onRetake,
  strengthsResult,
  consistency,
  onClose,
  initialTab,
  initialCompleteMode,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab || 'perfil');
  const [isCompleteMode, setIsCompleteMode] = useState(Boolean(initialCompleteMode));
  const [pdiRequested, setPdiRequested] = useState(initialTab === 'pdi');
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [isExportingSinglePdf, setIsExportingSinglePdf] = useState(false);
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const [singlePdfProgress, setSinglePdfProgress] = useState('');
  const [copied, setCopied] = useState(false);
  const reportTopRef = useRef<HTMLDivElement>(null);
  const completeContainerRef = useRef<HTMLDivElement>(null);
  const isFirstMount = useRef(true);

  const generationDate = useMemo(
    () =>
      new Date().toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  const effectiveStrengthsResult = strengthsResult;

  // Rola confiavelmente para o topo do relatório ao trocar de aba
  const scrollToReportTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
    if (reportTopRef.current) {
      reportTopRef.current.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleTabChange = (newTab: TabKey) => {
    setActiveTab(newTab);
    scrollToReportTop();
    // Assegura que após a desmontagem do DOM da aba anterior e renderização da nova aba,
    // o scroll permaneça fixado no topo do relatório sem desvios aleatórios
    requestAnimationFrame(() => {
      scrollToReportTop();
    });
    setTimeout(() => {
      scrollToReportTop();
    }, 50);
  };

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    scrollToReportTop();
    const rafId = requestAnimationFrame(() => {
      scrollToReportTop();
    });
    const timer = setTimeout(() => {
      scrollToReportTop();
    }, 50);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
    };
  }, [activeTab]);

  // Garante os 3 perfis calculados (Natural, Adaptado, Atual)
  const breakdown: ProfileBreakdown = propBreakdown || deriveBreakdownFromScores(scores);
  const natural = breakdown.natural;
  const adapted = breakdown.adapted;
  const current = breakdown.current;

  const tracos12 = calcular12Tracos(natural, adapted);

  // Alternância de perfil na Roda Circular da Síntese do Perfil (Atual por padrão)
  const [synthesisWheelMode, setSynthesisWheelMode] = useState<'current' | 'natural' | 'adapted'>('current');

  const synthesisWheelScores =
    synthesisWheelMode === 'natural'
      ? natural
      : synthesisWheelMode === 'adapted'
      ? adapted
      : current;

  const synthesisWheelLabel =
    synthesisWheelMode === 'natural'
      ? 'Perfil Natural'
      : synthesisWheelMode === 'adapted'
      ? 'Perfil Adaptado'
      : 'Perfil Atual';

  const synthesisResolved = resolveDiscProfileCode(synthesisWheelScores);
  const synthesisPrimary = synthesisResolved.primary;
  const synthesisProfileCode = synthesisResolved.code;
  const synthesisProfileDetails =
    PROFILES_CATALOG[synthesisProfileCode] || PROFILES_CATALOG[synthesisPrimary] || PROFILES_CATALOG['D'];
  const synthesisProf = PROFILES[synthesisPrimary];
  const synthesisDynamicCopy = DISC_DYNAMIC_COPY[synthesisPrimary] || DISC_DYNAMIC_COPY.D;

  // Alternância de perfil no gráfico de quadrantes DISC
  const [selectedQuadrantProfile, setSelectedQuadrantProfile] = useState<'natural' | 'adapted' | null>(null);

  const activeQuadrantScores = selectedQuadrantProfile === 'natural'
    ? natural
    : selectedQuadrantProfile === 'adapted'
    ? adapted
    : current;

  const activeQuadrantLabel = selectedQuadrantProfile === 'natural'
    ? 'Natural'
    : selectedQuadrantProfile === 'adapted'
    ? 'Adaptado'
    : 'Atual';

  const activeQuadrantPrimary = getPrimary(activeQuadrantScores);

  const naturalCoords = calculateCoordinatesFromScores(natural);
  const adaptedCoords = calculateCoordinatesFromScores(adapted);
  const currentCoords = calculateCoordinatesFromScores(current);

  const primary = rankFactorsFair(scores, { rawMost: breakdown.rawMost, natural }).ranked[0];
  const prof = PROFILES[primary];
  const dynamicCopy = DISC_DYNAMIC_COPY[primary] || DISC_DYNAMIC_COPY.D;
  const { hex, light, label, tag } = T[primary];

  const targetScores = current || scores;
  const participantResolved = resolveDiscProfileCode(targetScores);
  const participantProfileCode = participantResolved.code;

  const participantProfileDetails = PROFILES_CATALOG[participantProfileCode] || PROFILES_CATALOG[primary] || PROFILES_CATALOG['D'];
  const codeLetters = (participantProfileCode.split('') as DiscStyle[]).filter((k) => T[k]);

  // Radar Data Geral
  const radarData = (['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => ({
    subject: T[k].label,
    value: scores[k],
    fullMark: 100,
  }));

  // 6 Fatores Motivacionais Individuais calculados e ordenados rigorosamente do maior para o menor
  const fatoresMotivacionais = useMemo(() => {
    const tScores = current || scores;
    const d = tScores?.D ?? 50;
    const i = tScores?.I ?? 50;
    const s = tScores?.S ?? 50;
    const c = tScores?.C ?? 50;

    const clamp = (v: number) => Math.max(15, Math.min(99, Math.round(v)));

    const list = [
      {
        id: 'autonomia',
        titulo: 'Autonomia & Desafios Audaciosos',
        score: clamp(0.70 * d + 0.15 * (100 - s) + 0.15 * i),
        descricao: 'Liberdade de ação, autoridade para tomada de decisões rápidas e busca contínua por metas desafiadoras.',
        cor: '#ef4444',
      },
      {
        id: 'influencia',
        titulo: 'Influência Social & Reconhecimento',
        score: clamp(0.75 * i + 0.15 * (100 - c) + 0.10 * d),
        descricao: 'Interação humana constante, celebração pública de conquistas e capacidade de engajar e persuadir pessoas.',
        cor: '#f59e0b',
      },
      {
        id: 'estabilidade',
        titulo: 'Estabilidade, Harmonia & Segurança',
        score: clamp(0.70 * s + 0.20 * c + 0.10 * (100 - d)),
        descricao: 'Previsibilidade na rotina, ambiente de trabalho pacífico e relações de profunda confiança e lealdade.',
        cor: '#10b981',
      },
      {
        id: 'precisao',
        titulo: 'Precisão, Rigor & Excelência Técnica',
        score: clamp(0.75 * c + 0.15 * s + 0.10 * (100 - i)),
        descricao: 'Altos padrões de qualidade, dados bem fundamentados e métodos estruturados livres de ambiguidades.',
        cor: '#06b6d4',
      },
      {
        id: 'proposito',
        titulo: 'Propósito & Impacto Humano Compartilhado',
        score: clamp(0.55 * s + 0.35 * i + 0.10 * (100 - d)),
        descricao: 'Sentimento de fazer a diferença para a equipe, desenvolvimento de pessoas e congruência ética.',
        cor: '#8b5cf6',
      },
      {
        id: 'inovacao',
        titulo: 'Inovação, Pioneirismo & Ritmo Dinâmico',
        score: clamp(0.55 * d + 0.35 * i + 0.10 * (100 - s)),
        descricao: 'Ambientes ágeis, disposição para testar novos caminhos, criar soluções diferentes e agir com rapidez.',
        cor: '#ec4899',
      },
    ];

    return list.sort((a, b) => b.score - a.score);
  }, [current, scores]);

  // Pontos Fortes e Pontos Fracos calculados a partir do Gráfico Comportamental Integrado
  const pontosFortesIntegrados = useMemo(() => {
    return calcularRadarPontosFortes(natural, adapted, current);
  }, [natural, adapted, current]);

  const pontosFracosIntegrados = useMemo(() => {
    return calcularRadarPontosFracos(natural, adapted, current);
  }, [natural, adapted, current]);

  // Superpoderes Individuais: Unifica Fatores Motivacionais e Pontos Fortes do Gráfico Integrado ACIMA DE 50%
  const superpoderesAcima50 = useMemo(() => {
    // 1. Fatores Motivacionais > 50%
    const mot = fatoresMotivacionais
      .filter((f) => f.score > DISC_ENERGY_LINE)
      .map((f) => ({
        id: `mot-${f.id}`,
        titulo: f.titulo,
        score: f.score,
        descricao: f.descricao,
        categoria: 'Fator Motivacional Intrínseco',
        origem: 'Motivador DISC',
        cor: f.cor,
        tipo: 'motivador' as const,
      }));

    // 2. Pontos Fortes do Gráfico Comportamental Integrado > 50%
    const pf = pontosFortesIntegrados
      .filter((p) => p.current > DISC_ENERGY_LINE)
      .map((p) => {
        const cor = T[p.perfil]?.hex || '#10b981';
        return {
          id: `pf-${p.order}`,
          titulo: p.caracteristica,
          score: p.current,
          descricao: p.descricao,
          categoria: `Ponto Forte (${p.perfilNome})`,
          origem: p.perfilNome,
          cor,
          tipo: 'ponto_forte' as const,
        };
      });

    // Unifica e ordena rigorosamente do MAIOR para o MENOR
    const unificados = [...mot, ...pf];
    return unificados.sort((a, b) => b.score - a.score);
  }, [fatoresMotivacionais, pontosFortesIntegrados]);

  // Todos os 28 Pontos Fracos do Gráfico Comportamental Integrado ordenados por intensidade/risco
  const todosPontosFracosOrdenados = useMemo(() => {
    return [...pontosFracosIntegrados].sort((a, b) => b.current - a.current);
  }, [pontosFracosIntegrados]);

  // Comportamentos abaixo da Linha de Energia 50 (pólo oposto) nos Pontos Fortes
  const comportamentosBaixosParaTrabalhar = useMemo(() => {
    const baixos = pontosFortesIntegrados
      .filter((p) => p.current <= DISC_BAND_LIMITS.BAIXO_MAX)
      .sort((a, b) => a.current - b.current);

    // Se houver poucos abaixo de 45, complementa com os menores para referência de equilíbrio
    if (baixos.length < 4) {
      return [...pontosFortesIntegrados]
        .sort((a, b) => a.current - b.current)
        .slice(0, 6);
    }
    return baixos;
  }, [pontosFortesIntegrados]);

  const waitForExpandedLayout = async () => {
    try {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready;
      }
    } catch {
      // ignore font wait errors
    }
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
    await new Promise<void>((resolve) => setTimeout(resolve, 260));
  };

  const expandCompleteTemporarily = async (): Promise<() => void> => {
    const prevComplete = isCompleteMode;
    const wasDark =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark');

    if (wasDark) {
      document.documentElement.classList.remove('dark');
    }
    if (!prevComplete) {
      setIsCompleteMode(true);
    }

    await waitForExpandedLayout();

    return () => {
      if (wasDark) {
        document.documentElement.classList.add('dark');
      }
      if (!prevComplete) {
        setIsCompleteMode(false);
      }
    };
  };

  const handlePrint = async () => {
    if (isPreparingPrint || isExportingSinglePdf) return;
    setIsPreparingPrint(true);
    let restore: (() => void) | null = null;
    try {
      restore = await expandCompleteTemporarily();
      let restored = false;
      const runRestore = () => {
        if (restored) return;
        restored = true;
        restore?.();
        setIsPreparingPrint(false);
      };
      window.addEventListener('afterprint', runRestore, { once: true });
      window.print();
      setTimeout(runRestore, 1500);
    } catch {
      restore?.();
      setIsPreparingPrint(false);
      window.print();
    }
  };

  const handleCopySummary = async () => {
    const summaryText = `Relatório Individual DISC · COMET${name ? ` de ${name}` : ''}:
Arquétipo Oficial: ${participantProfileCode} (${participantProfileDetails.title})
Fator Principal: ${primary} (${T[primary]?.label})
Perfil Natural: D: ${natural.D}% | I: ${natural.I}% | S: ${natural.S}% | C: ${natural.C}%
Perfil Adaptado: D: ${adapted.D}% | I: ${adapted.I}% | S: ${adapted.S}% | C: ${adapted.C}%
Perfil Atual: D: ${current.D}% | I: ${current.I}% | S: ${current.S}% | C: ${current.C}%`;

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const tabs: Array<{ id: TabKey; label: string; icon: React.ReactNode }> = [
    { id: 'perfil', label: 'Perfil', icon: <User className="w-4 h-4" /> },
    { id: 'potenciais', label: 'Talentos', icon: <Zap className="w-4 h-4" /> },
    { id: 'sabotadores', label: 'Desafios', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'relacionamentos', label: 'Relações', icon: <Users className="w-4 h-4" /> },
    { id: 'lideranca', label: 'Liderança', icon: <Compass className="w-4 h-4" /> },
    { id: 'estresse', label: 'Adaptação', icon: <Flame className="w-4 h-4" /> },
    { id: 'carreira', label: 'Carreira', icon: <Briefcase className="w-4 h-4" /> },
    ...(pdiRequested ? [{ id: 'pdi' as TabKey, label: 'Desenvolvimento', icon: <Target className="w-4 h-4 text-emerald-500" /> }] : []),
  ];

  const completeSectionsMeta: CompleteReportSectionMeta[] = [
    {
      id: 'perfil',
      orderLabel: '01',
      title: 'Perfil',
      subtitle: 'Visão integrada, fatores DISC, quadrantes, autoimagem e valores',
      anchorId: 'complete-section-perfil',
      accentColor: '#4f46e5',
    },
    {
      id: 'potenciais',
      orderLabel: '02',
      title: 'Talentos',
      subtitle: 'Pontos fortes, competências-chave, 20 réguas e superpoderes',
      anchorId: 'complete-section-potenciais',
      accentColor: '#d97706',
    },
    {
      id: 'sabotadores',
      orderLabel: '03',
      title: 'Desafios',
      subtitle: 'Padrões limitantes, pontos cegos e 28 pontos fracos integrados',
      anchorId: 'complete-section-sabotadores',
      accentColor: '#e11d48',
    },
    {
      id: 'relacionamentos',
      orderLabel: '04',
      title: 'Relações',
      subtitle: 'Comunicação interpessoal, feedback e camadas de adaptação',
      anchorId: 'complete-section-relacionamentos',
      accentColor: '#0284c7',
    },
    {
      id: 'lideranca',
      orderLabel: '05',
      title: 'Liderança',
      subtitle: 'Força e liderança, como lidera e guia prático para gestores',
      anchorId: 'complete-section-lideranca',
      accentColor: '#7c3aed',
    },
    {
      id: 'estresse',
      orderLabel: '06',
      title: 'Adaptação',
      subtitle: 'Respostas sob pressão, 12 traços psicométricos e modulação ao cargo',
      anchorId: 'complete-section-estresse',
      accentColor: '#dc2626',
    },
    {
      id: 'carreira',
      orderLabel: '07',
      title: 'Carreira',
      subtitle: 'Áreas profissionais sugeridas e aderência comportamental à função',
      anchorId: 'complete-section-carreira',
      accentColor: '#0d9488',
    },
    ...(pdiRequested ? [{
      id: 'pdi',
      orderLabel: '08',
      title: 'Desenvolvimento',
      subtitle: 'Plano de Desenvolvimento Individual (PDI) e evolução prática',
      anchorId: 'complete-section-pdi',
      accentColor: '#059669',
    }] : []),
  ];

  const handleToggleCompleteMode = () => {
    setIsCompleteMode((prev) => !prev);
    scrollToReportTop();
    requestAnimationFrame(() => scrollToReportTop());
  };

  const handleDownloadCompleteSinglePdf = async () => {
    if (isExportingSinglePdf || isPreparingPrint || !completeContainerRef.current) return;
    setIsExportingSinglePdf(true);
    let restore: (() => void) | null = null;
    try {
      restore = await expandCompleteTemporarily();
      if (!completeContainerRef.current) return;
      const cleanName = name
        ? name.replace(/[^a-zA-Z0-9à-úÀ-Ú_\s-]/g, '').trim().replace(/\s+/g, '_')
        : 'Participante';
      await exportSinglePagePdf({
        containerElement: completeContainerRef.current,
        fileName: `Relatorio_Completo_DISC_${cleanName}.pdf`,
        title: `Relatório Completo DISC - ${name || 'Participante'}`,
        subject: 'Relatório Completo de Avaliação Comportamental DISC (A4 Paisagem · Página Única)',
        orientation: REPORT_LAYOUT_STANDARD.pdfExport.orientation,
        blockSelector: REPORT_LAYOUT_STANDARD.pdfExport.blockSelector,
        gapMm: REPORT_LAYOUT_STANDARD.pdfExport.gapMm,
        mode: 'single',
        onProgress: setSinglePdfProgress,
      });
    } catch (err) {
      console.error('Erro ao gerar PDF contínuo em página única:', err);
      window.print();
    } finally {
      restore?.();
      setIsExportingSinglePdf(false);
      setSinglePdfProgress('');
    }
  };

  const handleExportHtml = async () => {
    if (isExportingHtml || isExportingSinglePdf || !completeContainerRef.current) return;
    setIsExportingHtml(true);
    let restore: (() => void) | null = null;
    try {
      restore = await expandCompleteTemporarily();
      if (!completeContainerRef.current) return;
      exportHtmlReport({
        activeUser: { name: name || 'Participante' },
        generationDate,
        reportContainerElement: completeContainerRef.current,
        reportTitle: 'Relatório Completo DISC',
      });
    } finally {
      restore?.();
      setIsExportingHtml(false);
    }
  };

  useEffect(() => {
    const onFullHtmlRequest = (ev: Event) => {
      const customEv = ev as CustomEvent<{
        markHandled?: () => void;
        onDone?: () => void;
      }>;
      customEv.detail?.markHandled?.();
      void handleExportHtml().finally(() => {
        customEv.detail?.onDone?.();
      });
    };
    window.addEventListener('comet-request-full-html-export', onFullHtmlRequest);
    return () => {
      window.removeEventListener('comet-request-full-html-export', onFullHtmlRequest);
    };
  });

  const isSectionVisible = (tabId: TabKey) => isCompleteMode || activeTab === tabId;

  return (
    <div ref={reportTopRef} className="w-full print:bg-white text-slate-900 dark:text-slate-100 scroll-mt-4">
      <style media="print">{REPORT_LAYOUT_STANDARD.printPageCss}</style>
      {/* Top Test Menu Header Bar (como na imagem 1) */}
      <div className="print:hidden bg-slate-900 border-b border-slate-800 text-white px-6 py-3.5 sticky top-0 z-50 shadow-xl flex flex-wrap items-center justify-between gap-3 mb-5 transition-colors w-full">
        <div className="flex items-center gap-3 flex-wrap">
          <CometBrandLogo variant="compact" tone="dark" className="h-8 sm:h-9 w-auto shrink-0" />
          <div className="hidden sm:block h-5 w-px bg-slate-700" />
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white tracking-wide">
              Avaliação Comportamental DISC
            </h3>
            <span className="text-[10px] text-slate-400 font-medium">
              {isCompleteMode ? 'Relatório Completo · A4 Paisagem Contínuo' : 'Relatório Psicométrico Individual'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 ml-0 lg:ml-4 flex-wrap">
            <button
              type="button"
              onClick={handleToggleCompleteMode}
              className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold rounded-xl border shadow-2xs transition-colors cursor-pointer whitespace-nowrap ${
                isCompleteMode ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-800 text-indigo-300 border-indigo-500/40'
              }`}
            >
              <FileStack className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{isCompleteMode ? 'Voltar às Abas' : 'Relatório Completo'}</span>
              <span className="sm:hidden">{isCompleteMode ? 'Abas' : 'Completo'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={isPreparingPrint || isExportingSinglePdf}
              title="Imprimir / Salvar PDF vetorial com todas as seções em sequência"
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-200 shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
            >
              {isPreparingPrint ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-300 shrink-0" />
              ) : (
                <Printer className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
              <span className="hidden sm:inline">{isPreparingPrint ? 'Preparando...' : 'Imprimir / PDF'}</span>
              <span className="sm:hidden">{isPreparingPrint ? '...' : 'Imprimir'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadCompleteSinglePdf}
              disabled={isExportingSinglePdf || isPreparingPrint}
              title="Baixar Relatório Completo contínuo em PDF sem divisões ou cortes"
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold rounded-lg border border-emerald-500/40 bg-emerald-600/90 hover:bg-emerald-600 disabled:opacity-60 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
            >
              {isExportingSinglePdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <Download className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline">
                {isExportingSinglePdf ? singlePdfProgress || 'Gerando...' : 'Baixar PDF'}
              </span>
              <span className="sm:hidden">
                {isExportingSinglePdf ? '...' : 'PDF'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportHtml}
              disabled={isExportingHtml || isExportingSinglePdf || isPreparingPrint}
              title="Salvar cópia offline vetorial em HTML (ideal para abrir e imprimir/salvar em PDF sem perda)"
              className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-bold rounded-lg border border-sky-500/40 bg-sky-600/90 hover:bg-sky-600 disabled:opacity-60 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
            >
              {isExportingHtml ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <FileCode2 className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isExportingHtml ? 'Salvando...' : 'HTML'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white shadow-md transition-colors cursor-pointer"
            title="Refazer Avaliação"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refazer</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const isDark = document.documentElement.classList.contains('dark');
              if (isDark) {
                document.documentElement.classList.remove('dark');
                memoryStore.setItem('disc_theme', 'light');
              } else {
                document.documentElement.classList.add('dark');
                memoryStore.setItem('disc_theme', 'dark');
              }
              window.dispatchEvent(new Event('themechange'));
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            title="Alternar Tema Claro / Escuro"
          >
            <Sun className="w-4 h-4 hidden dark:block text-amber-400" />
            <Moon className="w-4 h-4 block dark:hidden text-indigo-300" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen?.();
              } else {
                document.exitFullscreen?.();
              }
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 transition-colors cursor-pointer hidden sm:block"
            title="Tela Cheia"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
              title="Sair do Relatório"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Report Container Wrapper */}
      <div className="w-full max-w-[1760px] mx-auto px-2.5 sm:px-6 lg:px-8 pb-12 print:px-0 print:pb-0 space-y-6">
        <div
          ref={completeContainerRef}
          className={
            isCompleteMode
              ? REPORT_LAYOUT_STANDARD.containers.completeFlowClass
              : REPORT_LAYOUT_STANDARD.containers.tabbedShellClass
          }
        >
        {isCompleteMode && (
          <>
            <IntegratedReportCover
              participantName={name || 'Participante'}
              generationDate={generationDate}
              subtitle="Relatório Completo · Avaliação Comportamental DISC"
              tagLabel="RELATÓRIO COMPLETO INDIVIDUAL"
              blockClassName="complete-report-block"
              orientation="landscape"
            />
            <CompleteReportSummary
              instrumentLabel="DISC — Perfil Comportamental"
              participantName={name || 'Participante'}
              generationDate={generationDate}
              sections={completeSectionsMeta}
              coverAnchorId="report-cover"
              backCoverAnchorId="report-back-cover"
              blockClassName="complete-report-block"
              orientation="landscape"
            />
          </>
        )}

        {/* CABEÇALHO EXECUTIVO COM O PERFIL ATUAL */}
        <div
          style={{
            background: document.documentElement.classList.contains('dark')
              ? `linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, ${hex} 100%)`
              : undefined,
          }}
          className={`${isCompleteMode ? 'complete-report-block' : ''} rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white p-4 sm:p-6 md:p-8 relative shadow-sm dark:shadow-lg transition-colors`}
        >
          <div className="absolute inset-0 overflow-hidden rounded-2xl sm:rounded-3xl pointer-events-none">
            <div
              className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl opacity-0 dark:opacity-30"
              style={{ background: hex }}
            />
          </div>

          <div className="relative z-10 space-y-5">
            <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-6 lg:gap-8">
              <div className="flex-1 min-w-0 space-y-3 w-full">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <CometBrandLogo
                    variant="full"
                    tone="auto"
                    className="h-12 sm:h-14 w-auto"
                  />
                </div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2 text-slate-900 dark:text-white">
                  {name || 'Participante'}
                </h1>

                <div className="flex items-center gap-2.5 flex-wrap mt-1">
                  <div className="bg-slate-100 dark:bg-white/15 backdrop-blur-md rounded-xl px-3.5 py-1.5 text-sm font-bold border border-slate-200 dark:border-white/25 flex items-center gap-2 shadow-xs">
                    <div className="flex items-center -space-x-1">
                      {codeLetters.map((k) => (
                        <span
                          key={k}
                          style={{ backgroundColor: T[k]?.hex || '#0284c7' }}
                          className="w-4 h-4 rounded-full text-[9px] font-black text-white flex items-center justify-center shrink-0 ring-1 ring-white/40 shadow-xs"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                    <span className="font-extrabold tracking-wide text-slate-900 dark:text-white">
                      {participantProfileCode}
                    </span>
                    <span className="opacity-40 text-xs">•</span>
                    <span className="font-semibold text-slate-700 dark:text-white text-xs sm:text-sm">
                      {participantProfileDetails.title}
                    </span>
                  </div>
                </div>

                {/* Badges de Fatores */}
                <div className="flex gap-2 flex-wrap pt-1">
                  {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => (
                    <div
                      key={k}
                      style={{ background: T[k]?.hex }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-xs flex items-center gap-1.5"
                    >
                      <span>{k}:</span>
                      <span className="font-mono">{current[k]}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card e Gráfico de Transição DISC */}
              <div className="w-full lg:w-[48%] xl:w-[50%] min-w-0 flex justify-center lg:justify-end">
                <DiscTransitionProfileCard scores={current} />
              </div>
            </div>

            {/* RESUMO DO PERFIL */}
            <div className="w-full bg-slate-50 dark:bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-200 dark:border-white/15 text-slate-900 dark:text-white shadow-xs space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-200 dark:border-white/10 pb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-cyan-300">
                  {participantProfileDetails.subtitle}
                </span>
                <span className="text-[11px] italic text-slate-600 dark:text-slate-200 shrink-0">
                  "{participantProfileDetails.quote}"
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-100 leading-relaxed font-normal">
                {buildDiscPlainSummary(current, participantProfileCode)}
              </p>
              {consistency && consistency.itemCount > 0 && (
                <div className="pt-2.5 mt-2 border-t border-slate-200 dark:border-white/10 space-y-1.5 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black uppercase tracking-wider text-[10px] text-slate-500 dark:text-slate-300">
                        Consistência (Autopercepção × DISC):
                      </span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                          consistency.level === 'alta'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : consistency.level === 'moderada'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                        }`}
                      >
                        {consistency.label} · {consistency.score}/100
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 sm:text-right max-w-xl">
                      {consistency.summary}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    <span className="font-sans font-semibold text-slate-600 dark:text-slate-300">
                      Autopercepção Likert ({consistency.itemCount} itens):
                    </span>
                    {(['D', 'I', 'S', 'C'] as DiscStyle[]).map((k) => {
                      const isLargestGap =
                        consistency.level !== 'alta' && consistency.largestGapFactor === k;
                      return (
                        <span
                          key={k}
                          className={
                            isLargestGap
                              ? 'font-bold text-amber-700 dark:text-amber-300'
                              : ''
                          }
                        >
                          {k}: {consistency.likertScores[k]}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── 8 ABAS PRINCIPAIS (STICKY - 56px, ocultas no modo Relatório Completo e impressão) ── */}
        {!isCompleteMode && (
          <div className="print:hidden border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md sticky top-[56px] z-50 shadow-sm overflow-x-auto">
            <div className="flex sm:grid sm:grid-cols-8 gap-0.5 px-2 md:px-4 w-full mx-auto min-w-max sm:min-w-0">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-3 px-2 sm:px-2 text-[11px] sm:text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-indigo-600 text-indigo-700 dark:text-indigo-400 bg-indigo-50/40 dark:bg-indigo-950/40'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                    title={tab.label}
                  >
                    <span className={active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── CONTEÚDO DAS 8 ABAS COM SUBDIVISÕES ── */}
        <div className={isCompleteMode ? 'space-y-6 sm:space-y-8' : 'bg-[#F8FAFC] dark:bg-slate-950 p-5 md:p-8 space-y-8'}>

          {/* ============================================================== */}
          {/* 01. PERFIL                                                     */}
          {/* ============================================================== */}
          {isSectionVisible('perfil') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                  : 'space-y-8'
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-perfil"
                  orderNumber={1}
                  title="Perfil"
                  subtitle="Visão integrada, fatores DISC, quadrantes, autoimagem e valores"
                  icon={<User className="w-4 h-4" />}
                  accentColor="#4f46e5"
                />
              )}
              {/* Cabeçalho da Aba */}
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-600" />
                  <span>Perfil: Visão Geral do Seu Estilo Comportamental</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Resumo comportamental, perfis DISC natural, adaptado e atual, roda de estilo e traços de personalidade.
                </p>
              </div>

              {/* Síntese do Perfil */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Síntese do Perfil
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Roda comportamental DISC e leitura integrada do seu {synthesisWheelLabel.toLowerCase()}
                    </p>
                  </div>

                  {/* Seletor Atual / Natural / Adaptado */}
                  <div className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold self-start sm:self-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => setSynthesisWheelMode('current')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        synthesisWheelMode === 'current'
                          ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 font-bold shadow-xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Atual
                    </button>
                    <button
                      type="button"
                      onClick={() => setSynthesisWheelMode('natural')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        synthesisWheelMode === 'natural'
                          ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 font-bold shadow-xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Natural
                    </button>
                    <button
                      type="button"
                      onClick={() => setSynthesisWheelMode('adapted')}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                        synthesisWheelMode === 'adapted'
                          ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-400 font-bold shadow-xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      Adaptado
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                  {/* Esquerda: Roda Circular DISC */}
                  <div className="lg:col-span-5 flex justify-center">
                    <DiscCircularWheel
                      scores={synthesisWheelScores}
                      modeLabel={synthesisWheelLabel}
                      large
                    />
                  </div>

                  {/* Direita: Textos, Contextos e Nota de Padrão de Comportamento */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                        {synthesisProfileDetails.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {synthesisProfileDetails.summary || synthesisProf.summary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block mb-1">
                          Contextos de Melhor Desempenho:
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {synthesisDynamicCopy.bestContexts}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block mb-1">
                          Fatores de Influência:
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {synthesisDynamicCopy.influenceFactors}
                        </p>
                      </div>
                    </div>

                    {/* Nota Fixa sobre o Perfil e Flutuação (Seção 5.2) */}
                    <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 flex items-start gap-3">
                      <span className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                        <Sparkles className="w-4 h-4" />
                      </span>
                      <div className="space-y-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 block">
                          Compreendendo o seu Padrão de Comportamento
                        </span>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {NOTA_FIXA_PERFIL}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Perfil DISC */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Perfil DISC (Natural, Adaptado e Atual)
                  </div>
                  <span className="text-xs font-bold text-slate-500">Escala de 0 a 100</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <DiscVerticalBarCard title="Estilo Natural" subtitle="Essência pessoal" scores={natural} />
                  <DiscVerticalBarCard title="Estilo Adaptado" subtitle="Exigência do cargo" scores={adapted} />
                  <DiscVerticalBarCard title="Estilo Atual" subtitle="Média consolidada" scores={current} />
                </div>

                {/* Quadrantes Interativos */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                        Mapeamento Dinâmico nos Quadrantes DISC
                      </h4>
                      <p className="text-[11px] text-slate-500">Clique nos botões abaixo para alternar o marcador principal no gráfico:</p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
                      <button
                        onClick={() => setSelectedQuadrantProfile(null)}
                        className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                          selectedQuadrantProfile === null ? 'bg-white dark:bg-slate-900 text-emerald-600 font-bold shadow-xs' : 'text-slate-500'
                        }`}
                      >
                        Atual
                      </button>
                      <button
                        onClick={() => setSelectedQuadrantProfile('natural')}
                        className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                          selectedQuadrantProfile === 'natural' ? 'bg-white dark:bg-slate-900 text-indigo-600 font-bold shadow-xs' : 'text-slate-500'
                        }`}
                      >
                        Natural
                      </button>
                      <button
                        onClick={() => setSelectedQuadrantProfile('adapted')}
                        className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                          selectedQuadrantProfile === 'adapted' ? 'bg-white dark:bg-slate-900 text-amber-600 font-bold shadow-xs' : 'text-slate-500'
                        }`}
                      >
                        Adaptado
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-6 flex justify-center">
                      <DISCQuadrantChart
                        personName={name || 'Participante'}
                        scores={activeQuadrantScores}
                        primaryType={activeQuadrantPrimary}
                        modeLabel={activeQuadrantLabel}
                        ghostMarkers={{
                          current: currentCoords,
                          natural: naturalCoords,
                          adapted: adaptedCoords,
                        }}
                        showCardWrapper={false}
                        lang="pt"
                      />
                    </div>
                    <div className="lg:col-span-6 space-y-4">
                      {/* Card Perfil Atual */}
                      <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900 text-xs space-y-1">
                        <span className="font-bold text-emerald-900 dark:text-emerald-300 uppercase flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Perfil Atual (Desenvolvido)
                        </span>
                        <p className="text-slate-600 dark:text-slate-300">Representa como você está agindo no momento atual, considerando sua essência e as adaptações que vem exercendo para lidar com seus desafios recentes. É o reflexo mais próximo do seu comportamento observado hoje. D:{current.D}% I:{current.I}% S:{current.S}% C:{current.C}%</p>
                      </div>

                      {/* Card Perfil Natural */}
                      <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 text-xs space-y-1">
                        <span className="font-bold text-indigo-900 dark:text-indigo-300 uppercase flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Perfil Natural (Essência)
                        </span>
                        <p className="text-slate-600 dark:text-slate-300">Seu modo espontâneo de agir, pensar e sentir sob condições normais e confortáveis. É quem você é quando não precisa realizar esforços de adaptação. D:{natural.D}% I:{natural.I}% S:{natural.S}% C:{natural.C}%</p>
                      </div>

                      {/* Card Perfil Adaptado */}
                      <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900 text-xs space-y-1">
                        <span className="font-bold text-amber-900 dark:border-amber-300 uppercase flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500"></span> Perfil Adaptado (Exigência)
                        </span>
                        <p className="text-slate-600 dark:text-slate-300">Reflete os ajustes comportamentais que você está realizando conscientemente para atender às demandas, pressões ou expectativas do ambiente atual. D:{adapted.D}% I:{adapted.I}% S:{adapted.S}% C:{adapted.C}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mapa Integrado */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Mapa Integrado & Autoimagem vs Imagem Percebida
                </div>
                <AutoimagemVsPercebidaCard scoresNatural={natural} scoresAdaptado={adapted} />
              </div>

              {/* Radar DISC COMET de Características Comportamentais */}
              <RadarDiscComet
                personName={name || 'Participante'}
                natural={natural}
                adapted={adapted}
                current={current}
              />

              {/* Seção Valores & Motivadores Prioritários */}
              <ReportValuesSection scores={current || scores} />
            </div>
          )}

          {/* ============================================================== */}
          {/* 02. TALENTOS                                                   */}
          {/* ============================================================== */}
          {isSectionVisible('potenciais') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                  : 'space-y-8'
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-potenciais"
                  orderNumber={2}
                  title="Talentos"
                  subtitle="Pontos fortes, competências-chave, 20 réguas e superpoderes"
                  icon={<Zap className="w-4 h-4" />}
                  accentColor="#d97706"
                />
              )}
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <span>Talentos: Competências e Potenciais</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Seus talentos principais, atributos marcantes, 20 réguas comportamentais e potenciais para desenvolver.
                </p>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 italic">
                  Nota de transparência: os 6 talentos, 8 atributos marcantes, 20 réguas e os radares de 28 pontos fortes/fracos são índices derivados matematicamente dos seus escores D, I, S e C (não são questionários independentes).
                </p>
              </div>

              {/* Principais Pontos Fortes & Potencial de Desenvolvimento (Reestruturados & Ricos em Informação) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-linear-to-br from-emerald-50/70 via-white to-white dark:from-emerald-950/30 dark:via-slate-900 dark:to-slate-900 rounded-2xl p-6 shadow-xs border border-emerald-200/80 dark:border-emerald-900/50 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Principais Pontos Fortes</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Atributos naturais de alta performance</div>
                    </div>
                  </div>
                  <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                    {prof.strengths.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300 font-bold flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                          ✓
                        </span>
                        <span className="leading-relaxed">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-linear-to-br from-indigo-50/70 via-white to-white dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900 rounded-2xl p-6 shadow-xs border border-indigo-200/80 dark:border-indigo-900/50 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400">Potencial de Desenvolvimento</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Oportunidades de expansão de competências</div>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-white/60 dark:bg-slate-900/60 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/30">
                    <p>
                      {dynamicCopy.developmentPotential}
                    </p>
                    <div className="pt-2 border-t border-indigo-100 dark:border-indigo-900/30 text-[11px] text-indigo-700 dark:text-indigo-300 font-medium">
                      💡 <strong>Foco sugerido:</strong> {dynamicCopy.developmentFocus}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card de Talentos & Competências RealTalent (6 Talentos Chave) */}
              <TalentosCompetenciasCard
                scores={current || scores}
                breakdown={breakdown}
              />

              {/* Atributos Comportamentais Marcantes (Imagem 1) */}
              <AtributosMarcantesCard scores={current || scores} />

              {/* 20 Réguas Comportamentais */}
              <ReguasComportamentaisTalentos scores={current || scores} />

              {/* Superpoderes Individuais (Fatores e Pontos Fortes Acima de 50%) */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-slate-200 dark:border-slate-800 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Superpoderes Individuais (Fatores &amp; Pontos Fortes &gt; 50%)</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Consolidação de todos os fatores motivacionais e pontos fortes do Gráfico Comportamental Integrado com intensidade superior a 50%, ordenados da maior para a menor pontuação.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {superpoderesAcima50.length} Superpoderes Identificados
                  </span>
                </div>

                {superpoderesAcima50.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500 dark:text-slate-400">
                    Nenhum fator motivacional ou ponto forte superou 50% no momento atual. O perfil atua em modulação flexível e adaptativa.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {superpoderesAcima50.map((sp, idx) => (
                      <div
                        key={sp.id}
                        className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 space-y-2.5 transition-all hover:border-slate-300 dark:hover:border-slate-600 shadow-2xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider border ${
                              sp.tipo === 'ponto_forte'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-800/60'
                                : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-300/60 dark:border-amber-800/60'
                            }`}
                          >
                            <span>#{idx + 1}</span>
                            <span>{sp.categoria}</span>
                          </span>
                          <span className="font-mono font-black text-xs text-slate-900 dark:text-white">
                            {sp.score}%
                          </span>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            {sp.titulo}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {sp.descricao}
                          </p>
                        </div>

                        {/* Barra de Intensidade */}
                        <div className="w-full bg-slate-200/80 dark:bg-slate-700/80 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${sp.score}%`,
                              backgroundColor: sp.cor,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ============================================================== */}
          {/* 03. DESAFIOS                                                   */}
          {/* ============================================================== */}
          {isSectionVisible('sabotadores') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                  : 'space-y-8'
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-sabotadores"
                  orderNumber={3}
                  title="Desafios"
                  subtitle="Padrões limitantes, pontos cegos e 28 pontos fracos integrados"
                  icon={<ShieldAlert className="w-4 h-4" />}
                  accentColor="#e11d48"
                />
              )}
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                  <span>Desafios: Padrões Limitantes e Pontos Cegos</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Comportamentos de defesa, riscos de rigidez, pontos cegos e oportunidades reais de melhoria.
                </p>
              </div>

              {/* Sabotadores Identificados & Pontos Cegos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-rose-600">Sabotadores & Riscos de Excesso</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {prof.stress}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-600">Pontos Cegos Potenciais</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dynamicCopy.blindSpotsSummary}
                  </p>
                </div>
              </div>

              {/* Mapeamento Completo de TODOS os 28 Pontos Fracos do Gráfico Integrado e Comportamentos Baixos dos Pontos Fortes */}
              <PontosFracosDesafiosSection
                pontosFracos={pontosFracosIntegrados}
                pontosFortes={pontosFortesIntegrados}
              />

              {/* Tratamento para Perfis Equilibrados (Versátil ou Intenso nos Quatro - Seção 8) */}
              {(() => {
                const balancedResult = checkBalancedProfile(current || scores);
                if (!balancedResult.isBalanced || !balancedResult.content) return null;
                const { content } = balancedResult;
                return (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-xs border border-indigo-200 dark:border-indigo-900/60 space-y-5">
                    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <span className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                        <Layers className="w-5 h-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-black uppercase tracking-wider text-slate-900 dark:text-white">
                          {content.titulo}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {content.identificacao}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-rose-600 block">
                          Desafios e Tensões a Observar:
                        </span>
                        <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
                          {content.desafiosPossiveis.map((item, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block">
                          Como Cuidar no Dia a Dia:
                        </span>
                        <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-disc list-inside">
                          {content.comoCuidar.map((item, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* ============================================================== */}
          {/* 04. RELAÇÕES                                                   */}
          {/* ============================================================== */}
          {isSectionVisible('relacionamentos') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                  : 'space-y-8'
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-relacionamentos"
                  orderNumber={4}
                  title="Relações"
                  subtitle="Comunicação interpessoal, feedback e camadas de adaptação"
                  icon={<Users className="w-4 h-4" />}
                  accentColor="#0284c7"
                />
              )}
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  <span>Relacionamentos: Comunicação e Convivência em Equipe</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Dicas de comunicação no dia a dia, convivência com diferentes perfis DISC e trabalho em equipe.
                </p>
              </div>

              {/* Estilo de Comunicação & Como se Comunicar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Estilo de Comunicação</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dynamicCopy.communicationStyle}
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Como se Comunicar com Este Perfil</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dynamicCopy.howToCommunicate}
                  </p>
                </div>
              </div>

              {/* Interação, Feedback e Colaboração */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Interação, Feedback e Colaboração</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Interação com Outros</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{dynamicCopy.interactionWithOthers}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Feedback e Conflitos</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{dynamicCopy.feedbackAndConflicts}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Colaboração em Time</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{prof.valueToTeam[0] || 'Garantia de rigor técnico e qualidade nas entregas coletivas.'}</p>
                  </div>
                </div>
              </div>

              {/* Camadas do Comportamento, Flutuação e Como Lidar Melhor a Partir do Atual */}
              <CamadasComportamentoAdaptacao
                naturalScores={natural}
                adaptedScores={adapted}
                currentScores={current}
              />
            </div>
          )}

          {/* ============================================================== */}
          {/* 05. LIDERANÇA — FORÇA E LIDERANÇA (MCKINSEY) + DIRETRIZES DISC */}
          {/* ============================================================== */}
          {isSectionVisible('lideranca') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-12'
                  : 'space-y-12'
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-lideranca"
                  orderNumber={5}
                  title="Liderança"
                  subtitle="Força e liderança, como lidera e guia prático para gestores"
                  icon={<Compass className="w-4 h-4" />}
                  accentColor="#7c3aed"
                />
              )}
              {/* 1. Módulo Força e Liderança (Diagnóstico, DNA Hélice Dupla & 12 Talentos Detalhados) */}
              {effectiveStrengthsResult ? (
                <StrengthsLeadershipReport strengthsResult={effectiveStrengthsResult} personName={name} />
              ) : (
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-center space-y-2">
                  <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
                    Avaliação de Forças & Liderança não aplicada
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Este relatório contém apenas os dados do DISC; nenhum resultado de talentos foi fabricado.
                  </p>
                </div>
              )}

              {/* 2. Diretrizes Práticas de Liderança e Gestão do Perfil DISC */}
              <div className="pt-8 border-t-2 border-slate-200 dark:border-slate-800 space-y-10">
                <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                    <Compass className="w-5 h-5 text-indigo-600" />
                    <span>Diretrizes de Liderança e Gestão do Perfil DISC</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Análise dividida em dois eixos: como o perfil exerce liderança e como você deve liderá-lo, comunicá-lo, delegar e engajá-lo.
                  </p>
                </div>

              {/* TÓPICO 1: COMO ELE LIDERA */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-black text-xs uppercase tracking-wider">
                  <span className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs">01</span>
                  <span>Como Ele Lidera (Estilo & Comportamento de Gestão)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Estilo de Liderança</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{prof.leadership}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Tomada de Decisão</div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{prof.decision}</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Delegação, Influência e Papel no Time</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Delegação e Autonomia</span>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{dynamicCopy.delegationAndAutonomy}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Influência e Gestão</span>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{dynamicCopy.influenceAndManagement}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Papel Principal</span>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{prof.teamRole}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* TÓPICO 2: COMO LIDERO ELE (GUIA DO GESTOR) */}
              {(() => {
                const dominant = rankFactorsFair(current, { rawMost: breakdown.rawMost, natural }).ranked[0];
                const mgmt = (() => {
                  switch (dominant) {
                    case 'D':
                      return {
                        comunicacao: 'Seja direto, objetivo e vá direto ao ponto. Evite rodeios, excesso de detalhes operacionais ou explicações longas. Apresente o panorama geral e o impacto nos resultados.',
                        delegacao: 'Delegue o objetivo final ("o quê" e "o prazo"), dando total autonomia sobre o método ("como fazer"). Deixe que ele sinta o controle e a responsabilidade da entrega.',
                        engajamento: 'Engaje através de grandes desafios, metas ambiciosas, autonomia para decidir e oportunidades de liderar iniciativas de alto impacto.',
                        cobranca: 'Cobre por prazos e resultados tangíveis. Ele respeita métricas claras, eficiência e agilidade. Seja firme, transparente e direto.',
                        feedback: 'Forneça feedback rápido, baseado em fatos e métricas de desempenho. Seja claro sobre o que funcionou e onde ajustar sem rodeios.',
                      };
                    case 'I':
                      return {
                        comunicacao: 'Comunique-se com entusiasmo, energia e calor humano. Valorize a troca pessoal e a conversa aberta antes de entrar nos detalhes técnicos.',
                        delegacao: 'Delegue tarefas que envolvam criatividade, contato com pessoas, apresentações ou projetos variados. Combine pontos de acompanhamento visuais para ajudar no controle dos prazos.',
                        engajamento: 'Engaje por meio de reconhecimento público, elogios sinceros, incentivo a novas ideias e um ambiente cooperativo e animado.',
                        cobranca: 'Cobre com empatia e lembretes amigáveis. Use prazos visíveis e conversas rápidas de alinhamento para que nenhum detalhe importante fique pelo caminho.',
                        feedback: 'Comece reconhecendo os pontos fortes e o entusiasmo. Depois, mostre o que precisa melhorar de forma construtiva e encorajadora.',
                      };
                    case 'S':
                      return {
                        comunicacao: 'Fale com tom calmo, empático e acolhedor. Ouça com atenção e ofereça clareza e previsibilidade nas conversas.',
                        delegacao: 'Delegue com orientações claras, etapas definidas, preparo prévio e apoio contínuo. Evite mudanças bruscas de última hora sem explicar o motivo.',
                        engajamento: 'Engaje criando um ambiente harmonioso, seguro, cooperativo e estável. Valorize a lealdade, a constância e a força da equipe.',
                        cobranca: 'Cobre com gentileza e espírito de apoio ("Como posso ajudar a destravar esta entrega?"). Evite pressão agressiva ou cobranças ríspidas diante de outras pessoas.',
                        feedback: 'Dê retornos em conversas individuais e reservadas, com tom respeitoso, construtivo e organizado em passos seguros de evolução.',
                      };
                    case 'C':
                    default:
                      return {
                        comunicacao: 'Comunique-se com base em dados, fatos, relatórios e lógica clara. Seja pontual, organizado e apoie suas ideias em evidências.',
                        delegacao: 'Delegue com escopo bem definido, critérios claros de qualidade, contexto técnico completo e prazos objetivos.',
                        engajamento: 'Engaje valorizando sua capacidade de análise, dando tempo para investigar a fundo e garantindo autonomia técnica.',
                        cobranca: 'Cobre com base nos critérios de qualidade combinados, nas etapas previstas e nos processos estabelecidos.',
                        feedback: 'Ofereça retornos técnicos e detalhados, apoiados em critérios objetivos e indicadores de qualidade. Esse perfil valoriza críticas construtivas bem fundamentadas.',
                      };
                  }
                })();

                return (
                  <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-black text-xs uppercase tracking-wider">
                      <span className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xs">02</span>
                      <span>Como Liderar Este Perfil (Guia Prático para o Gestor)</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-xs font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                          <MessageSquare className="w-4 h-4" /> Como se Comunicar
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {mgmt.comunicacao}
                        </p>
                      </div>

                      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-xs font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                          <Compass className="w-4 h-4" /> Como Delegar Tarefas
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {mgmt.delegacao}
                        </p>
                      </div>

                      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-xs font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4" /> Como Engajar e Motivar
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {mgmt.engajamento}
                        </p>
                      </div>

                      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
                        <div className="text-xs font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Como Cobrar Entregas
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {mgmt.cobranca}
                        </p>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="text-xs font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                        <Award className="w-4 h-4" /> Como Dar Feedback Assertivo e Construtivo
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {mgmt.feedback}
                      </p>
                    </div>
                  </div>
                );
              })()}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 06. ADAPTAÇÃO                                                  */}
          {/* ============================================================== */}
          {isSectionVisible('estresse') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                  : 'space-y-8'
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-estresse"
                  orderNumber={6}
                  title="Adaptação"
                  subtitle="Respostas sob pressão, 12 traços psicométricos e modulação ao cargo"
                  icon={<Flame className="w-4 h-4" />}
                  accentColor="#dc2626"
                />
              )}
              <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
                <h2 className="text-lg font-black uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-rose-600" />
                  <span>Adaptação: Reações sob Pressão e Equilíbrio</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Como você reage sob pressão, o que costuma gerar sobrecarga e como manter seu equilíbrio no dia a dia.
                </p>
              </div>

              {/* Indicadores DISC de Estresse & Adaptação Comportamental */}
              <IndicadoresAdaptacaoCard naturalScores={natural} adaptedScores={adapted} />

              {/* Explicação do Esforço Adaptativo */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  O esforço adaptativo representa a energia necessária para ajustar o comportamento natural às exigências impostas pelo ambiente ou cargo atual. Quanto maior a diferença entre o comportamento natural e o adaptado, maior a necessidade de atenção para evitar o desgaste a longo prazo.
                </p>
              </div>

              {/* Traços de Personalidade (12 Dimensões) */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-7 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Traços de Personalidade (12 Dimensões)
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    Natural vs Adaptado vs Atual
                  </span>
                </div>
                <ReguaTracosDISC tracos={tracos12} />

                {/* Cards Explicativos da Modulação no Cargo */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <CardsModulacaoCargo />
                </div>
              </div>

              {/* Blocos Dinâmicos: Sob Pressão & Pontos Cegos (baseados em Natural × Adaptado) */}
              <DiscPressureBlindSpotsSection
                naturalScores={natural}
                adaptedScores={adapted}
                rawMost={breakdown?.rawMost}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Gatilhos e Respostas ao Estresse</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {dynamicCopy.stressTriggersSummary}
                  </p>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc list-inside space-y-1 mt-2">
                    {dynamicCopy.stressTriggersList.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Adaptação e Equilíbrio Emocional</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    A distância entre o perfil natural e o adaptado indica o esforço atual de modulação. O fortalecimento do equilíbrio emocional garante resiliência em momentos de transição.
                  </p>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc list-inside space-y-1 mt-2">
                    <li>Gestão da energia mental</li>
                    <li>Flexibilidade comportamental</li>
                    <li>Resiliência em transições</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* 07. CARREIRA                                                   */}
          {/* ============================================================== */}
          {isSectionVisible('carreira') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                  : ''
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-carreira"
                  orderNumber={7}
                  title="Carreira"
                  subtitle="Áreas profissionais sugeridas e aderência comportamental à função"
                  icon={<Briefcase className="w-4 h-4" />}
                  accentColor="#0d9488"
                />
              )}
              <CarreiraTab
                participantName={name}
                participantRole={participantProfileDetails.title}
                participantProfileCode={participantProfileCode}
                participantProfileTitle={participantProfileDetails.title}
                arquetipo={participantProfileDetails.subtitle}
                natural={natural}
                current={current}
              />
            </div>
          )}

          {/* ============================================================== */}
          {/* 08. DESENVOLVIMENTO (PDI)                                      */}
          {/* ============================================================== */}
          {isSectionVisible('pdi') && (
            <div
              className={
                isCompleteMode
                  ? 'complete-report-block bg-[#F8FAFC] dark:bg-slate-950 rounded-none sm:rounded-3xl p-4 sm:p-7 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8'
                  : ''
              }
            >
              {isCompleteMode && (
                <CompleteReportSectionHeader
                  id="complete-section-pdi"
                  orderNumber={8}
                  title="Desenvolvimento"
                  subtitle="Plano de Desenvolvimento Individual (PDI) e evolução prática"
                  icon={<Target className="w-4 h-4" />}
                  accentColor="#059669"
                />
              )}
              <DesenvolvimentoTab
                participantName={name}
                participantRole={participantProfileDetails.title}
                participantProfileCode={participantProfileCode}
                participantProfileTitle={participantProfileDetails.title}
                arquetipo={participantProfileDetails.subtitle}
                natural={natural}
                current={current}
                reportMode={isCompleteMode}
                onPdiRequested={() => setPdiRequested(true)}
              />
            </div>
          )}

          {!isCompleteMode && (
            /* Footer watermark & restart button (modo abas) */
            <div className="text-center pt-5 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-400 mb-3">
                Sistema Integrado COMET · Avaliação Individual · Confidencial
              </div>
              <button
                onClick={onRetake}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-100 dark:hover:text-slate-900 transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Refazer Avaliação
              </button>
            </div>
          )}

        </div>

        {isCompleteMode && (
          <IntegratedReportBackCover
            blockClassName="complete-report-block"
            summaryTargetId="complete-report-summary"
            footerLabel="Relatório Completo DISC · COMET"
            hidePageNumber={true}
            orientation="landscape"
          />
        )}
      </div>
      </div>
    </div>
  );
};
