import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';
import { DiscStyle, ProfileBreakdown, Scores } from '../types/disc';
import { PROFILES, T } from '../data/discData';
import { PROFILES_CATALOG } from '../data/discProfilesData';
import { deriveBreakdownFromScores, getBlend, getPrimary } from '../utils/scoring';
import { DiscVerticalBarCard } from './DiscVerticalBarCard';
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
  Download,
  ArrowLeft,
} from 'lucide-react';
import { getDefaultStrengthsResult, StrengthsLeadershipReport, StrengthsResult } from '../modules/strengths';
import { IntegratedReportModal } from './integrated-report/IntegratedReportModal';
import { IntegratedReportCover } from './integrated-report/IntegratedReportCover';
import { IntegratedReportBackCover } from './integrated-report/IntegratedReportBackCover';
import { CompleteReportSummary, CompleteReportSectionMeta } from './complete-report/CompleteReportSummary';
import { CompleteReportSectionHeader } from './complete-report/CompleteReportSectionHeader';
import { exportSinglePagePdf } from '../utils/exportSinglePagePdf';
import { getStoredTests } from '../modules/auth/authStore';
import { REPORT_LAYOUT_STANDARD } from '../config/reportLayoutConfig';

export interface ReportProps {
  scores: Scores;
  breakdown?: ProfileBreakdown;
  name: string;
  onRetake: () => void;
  strengthsResult?: StrengthsResult;
}

type TabKey = 'perfil' | 'potenciais' | 'sabotadores' | 'relacionamentos' | 'lideranca' | 'estresse' | 'carreira' | 'pdi';

export const Report: React.FC<ReportProps> = ({ scores, breakdown: propBreakdown, name, onRetake, strengthsResult }) => {
  const [activeTab, setActiveTab] = useState<TabKey>('perfil');
  const [isCompleteMode, setIsCompleteMode] = useState(false);
  const [pdiRequested, setPdiRequested] = useState(false);
  const [isExportingSinglePdf, setIsExportingSinglePdf] = useState(false);
  const [singlePdfProgress, setSinglePdfProgress] = useState('');
  const [copied, setCopied] = useState(false);
  const [showIntegratedModal, setShowIntegratedModal] = useState(false);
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

  const effectiveStrengthsResult = useMemo(
    () => strengthsResult || getDefaultStrengthsResult(scores),
    [strengthsResult, scores]
  );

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

  const tracos12 = calcular12Tracos(natural, adapted).sort((a, b) => a.nome.localeCompare(b.nome));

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

  const primary = getPrimary(scores);
  const blendKeys = getBlend(scores);
  const prof = PROFILES[primary];
  const { hex, light, label, tag } = T[primary];

  const comboKey = blendKeys ? ([blendKeys[0], blendKeys[1]].sort().join('') as string) : primary;

  // Resolve o código do arquétipo nos 16 perfis combinados
  const targetScores = current || scores;
  const highTraits = (['D', 'I', 'S', 'C'] as DiscStyle[])
    .filter((k) => (targetScores[k] ?? 0) > 50)
    .sort((a, b) => (targetScores[b] ?? 0) - (targetScores[a] ?? 0));

  let participantProfileCode = 'CD';
  if (highTraits.length >= 2) {
    participantProfileCode = `${highTraits[0]}${highTraits[1]}`;
  } else if (blendKeys) {
    participantProfileCode = comboKey;
  } else {
    participantProfileCode = primary;
  }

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
        descricao: 'Ambientes ágeis, quebra do status quo, experimentação de soluções criativas e velocidade.',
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
    // 1. Fatores Motivacionais >= 50%
    const mot = fatoresMotivacionais
      .filter((f) => f.score >= 50)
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

    // 2. Pontos Fortes do Gráfico Comportamental Integrado >= 50%
    const pf = pontosFortesIntegrados
      .filter((p) => p.current >= 50)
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

  // Comportamentos com baixa intensidade nos Pontos Fortes (< 50%) que precisam ser trabalhados
  const comportamentosBaixosParaTrabalhar = useMemo(() => {
    const baixos = pontosFortesIntegrados
      .filter((p) => p.current < 50)
      .sort((a, b) => a.current - b.current);

    // Se houver poucos < 50%, complementa com os menores para garantir plano de desenvolvimento consistente
    if (baixos.length < 4) {
      return [...pontosFortesIntegrados]
        .sort((a, b) => a.current - b.current)
        .slice(0, 6);
    }
    return baixos;
  }, [pontosFortesIntegrados]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = async () => {
    const summaryText = `Relatório Integrado COMET${name ? ` de ${name}` : ''}:
Arquétipo Oficial: ${participantProfileCode} — ${participantProfileDetails.title}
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
    if (isExportingSinglePdf || !completeContainerRef.current) return;
    setIsExportingSinglePdf(true);
    try {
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
        onProgress: setSinglePdfProgress,
      });
    } catch (err) {
      console.error('Erro ao gerar PDF contínuo em página única:', err);
      window.print();
    } finally {
      setIsExportingSinglePdf(false);
      setSinglePdfProgress('');
    }
  };

  const isSectionVisible = (tabId: TabKey) => isCompleteMode || activeTab === tabId;

  return (
    <div ref={reportTopRef} className="w-full print:bg-white text-slate-900 dark:text-slate-100 scroll-mt-4">
      <style media="print">{REPORT_LAYOUT_STANDARD.printPageCss}</style>
      {/* Top action toolbar (hidden on print) */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3 mb-4 px-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            Sistema Integrado COMET
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            {isCompleteMode ? 'Relatório Completo · A4 Paisagem Contínuo' : 'Relatório Multidimensional'}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Copiar Resumo</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowIntegratedModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#F26522]/10 hover:bg-[#F26522]/20 text-[#F26522] border border-[#F26522]/30 shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Gerar Relatório Integrado Oficial do Assessment COMET"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F26522]" />
            <span>Relatório Integrado COMET</span>
          </button>
          <button
            type="button"
            onClick={handleToggleCompleteMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isCompleteMode
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600'
                : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 dark:text-indigo-300 dark:border-indigo-800'
            }`}
            title="Reunir todos os relatórios do DISC em documento único com capa, sumário dinâmico e folha final"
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
          <button
            type="button"
            onClick={onRetake}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white shadow-2xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Refazer</span>
          </button>
        </div>
      </div>

      {/* Main Report Container (Abas normais) OU Fluxo Contínuo do Relatório Completo */}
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
              participantName={name || 'Participante'}
              generationDate={generationDate}
              subtitle="Relatório Completo · Avaliação Comportamental DISC"
              tagLabel="RELATÓRIO COMPLETO INDIVIDUAL"
              blockClassName="complete-report-block"
              orientation="landscape"
            />
            <CompleteReportSummary
              instrumentLabel="AVALIAÇÃO COMPORTAMENTAL DISC · INSTITUTO COMET"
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
            background: `linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, ${hex} 100%)`,
          }}
          className={`${isCompleteMode ? 'complete-report-block rounded-2xl sm:rounded-3xl border border-slate-800 shadow-lg' : ''} p-4 sm:p-6 md:p-8 text-white relative overflow-hidden`}
        >
          <div
            className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-30"
            style={{ background: hex }}
          />

          <div className="relative z-10 space-y-4">
            <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
              <div className="flex-1 min-w-0 space-y-3">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <img
                    src="/logo.png"
                    alt="Assessment COMET"
                    className="h-10 sm:h-12 w-auto object-contain"
                  />
                  <div className="flex items-center gap-2 text-[11px] tracking-widest uppercase opacity-80 font-bold bg-white/10 px-3 py-1 rounded-full border border-white/15">
                    <span className="text-emerald-300">Relatório Executivo Multidimensional</span>
                  </div>
                </div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2 text-white">
                  {name || 'Participante'}
                </h1>

                <div className="flex items-center gap-2.5 flex-wrap mt-1">
                  <div className="bg-white/15 backdrop-blur-md rounded-xl px-3.5 py-1.5 text-sm font-bold border border-white/25 flex items-center gap-2 shadow-xs">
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
                    <span className="font-extrabold tracking-wide text-white">
                      {participantProfileCode}
                    </span>
                    <span className="opacity-40 text-xs">•</span>
                    <span className="font-semibold text-white text-xs sm:text-sm">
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

              {/* Card e Gráfico de Transição DISC (Imagem 1) */}
              <div className="shrink-0 flex justify-center w-full lg:w-auto">
                <DiscTransitionProfileCard scores={current} />
              </div>
            </div>

            {/* RESUMO DO PERFIL */}
            <div className="w-full bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/15 text-white shadow-xs space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-white/10 pb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-cyan-300">
                  {participantProfileDetails.subtitle}
                </span>
                <span className="text-[11px] italic text-slate-200 shrink-0">
                  "{participantProfileDetails.quote}"
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-normal">
                {prof.summary}
              </p>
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
                  <span>Perfil — Visão Integrada e Comportamental</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Súmula comportamental, perfis DISC natural/adaptado/atual, cromáticas e traços de personalidade.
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
                      Roda comportamental DISC e leitura integrada do seu estilo predominante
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
                        {participantProfileDetails.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {prof.summary}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block mb-1">
                          Contextos de Melhor Desempenho:
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          Ambientes dinâmicos com autonomia para tomada de decisão e clareza de metas orientadas a entregas.
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/80">
                        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block mb-1">
                          Fatores de Influência:
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          Foco em eficiência, pragmatismo analítico e rigor na execução sem perder a velocidade de resposta.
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
                  <span>Talentos — Mapeamento de Competências e Potenciais</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Mapeamento dos talentos-chave, atributos comportamentais marcantes, 12 traços psicométricos e potenciais de desenvolvimento.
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
                      Ampliar a flexibilidade empática em interações que exigem maior acolhimento emocional e desenvolver a delegação progressiva de tarefas táticas para focar em estratégia de longo prazo.
                    </p>
                    <div className="pt-2 border-t border-indigo-100 dark:border-indigo-900/30 text-[11px] text-indigo-700 dark:text-indigo-300 font-medium">
                      💡 <strong>Foco sugerido:</strong> Equilibrar rigor executivo com escuta ativa nas entregas transversais.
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
                  <span>Desafios — Padrões Limitantes e Pontos Cegos</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Identificação de comportamentos defensivos, riscos de inflexibilidade, pontos cegos e oportunidades de melhoria.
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
                    Tendência a focar excessivamente na exatidão de processos e regras, podendo ser percebido como exigente ou rígido por colegas de equipes com ritmos mais espontâneos.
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
                  <span>Relacionamentos — Comunicação e Convivência em Time</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Diretrizes de comunicação interpessoal, interação com outros perfis DISC e gestão colaborativa.
                </p>
              </div>

              {/* Estilo de Comunicação & Como se Comunicar */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Estilo de Comunicação</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Direto, objetivo, baseado em dados e fatos concretos. Prefere interações estruturadas, focadas na resolução de problemas e sem rodeios.
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Como se Comunicar com Este Perfil</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Apresente argumentos lógicos acompanhados de evidências e métricas. Seja conciso, respeite prazos e evite divagações excessivas.
                  </p>
                </div>
              </div>

              {/* Interação, Feedback e Colaboração */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Interação, Feedback e Colaboração</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Interação com Outros</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300">Ajuste o ritmo ao interagir com perfis de alta influência (I) ou estabilidade (S), exercitando a paciência e o acolhimento.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Feedback e Conflitos</span>
                    <p className="text-xs text-slate-600 dark:text-slate-300">Recebe muito bem feedbacks construtivos baseados em desempenho e fatos, sem personalismos.</p>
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
              <StrengthsLeadershipReport strengthsResult={effectiveStrengthsResult} personName={name} />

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
                      <p className="text-xs text-slate-600 dark:text-slate-300">Estabelece marcos e padrões claros, exigindo autonomia com responsabilidade dos liderados.</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">Influência e Gestão</span>
                      <p className="text-xs text-slate-600 dark:text-slate-300">Engaja pelo exemplo de competência técnica e clareza de diretrizes.</p>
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
                const dominant = Object.entries(current).sort((a, b) => b[1] - a[1])[0][0] as DiscStyle;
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
                        comunicacao: 'Comunique-se com entusiasmo, energia e calor humano. Valorize a conexão interpessoal e o diálogo aberto antes de entrar nos temas técnicos.',
                        delegacao: 'Delegue tarefas que envolvam criatividade, pessoas, apresentações ou projetos dinâmicos. Estabeleça checkpoints visuais para acompanhar os prazos.',
                        engajamento: 'Engaje através de reconhecimento público, elogios sinceros, incentivo à inovação e um ambiente colaborativo e estimulante.',
                        cobranca: 'Cobre com empatia e lembretes amigáveis. Utilize prazos visuais e reuniões rápidas de alinhamento para garantir que os detalhes não sejam esquecidos.',
                        feedback: 'Inicie destacando os pontos fortes e o entusiasmo. Apresente pontos de melhoria de forma construtiva e encorajadora.',
                      };
                    case 'S':
                      return {
                        comunicacao: 'Comunique-se com tom calmo, empático e acolhedor. Pratique a escuta ativa e garanta segurança psicológica e previsibilidade.',
                        delegacao: 'Delegue com instruções claras, processos definidos, treinamento prévio e suporte contínuo. Evite mudanças repentinas de última hora sem contexto.',
                        engajamento: 'Engaje criando um ambiente harmonioso, seguro, colaborativo e estável. Valorize a lealdade, a consistência e o trabalho em equipe.',
                        cobranca: 'Cobre com gentileza e tom de apoio ("Como posso te ajudar a destravar esta entrega?"). Evite pressão agressiva ou cobranças públicas ríspidas.',
                        feedback: 'Dê feedback em conversas 1-on-1 privadas, com tom afetuoso, construtivo e estruturado em passos seguros de desenvolvimento gradual.',
                      };
                    case 'C':
                    default:
                      return {
                        comunicacao: 'Comunique-se com base em dados, fatos, relatórios e lógica estruturada. Seja pontual, organizado e fundamentado em evidências.',
                        delegacao: 'Delegue com escopo detalhado, padrões de qualidade bem definidos, contexto técnico completo e prazos claros.',
                        engajamento: 'Engaje desafiando sua capacidade analítica, permitindo tempo para análises profundas e garantindo autonomia técnica.',
                        cobranca: 'Cobre com base em padrões de excelência acordados, checklists e conformidade com os processos estabelecidos.',
                        feedback: 'Forneça feedback técnico, detalhado, baseado em critérios objetivos e métricas de qualidade. Ele valoriza críticas construtivas fundamentadas.',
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
                  <span>Adaptação — Respostas sob Pressão e Equilíbrio</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Compreensão das reações em ambientes de pressão, gatilhos de sobrecarga e equilíbrio emocional.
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

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="text-xs font-black uppercase tracking-wider text-rose-600">Perfil sob Pressão Extrema</div>
                <p className="text-xs md:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {prof.underPressure}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xs border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-indigo-600">Gatilhos e Respostas ao Estresse</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Sob sobrecarga prolongada, pode tender ao isolamento analítico ou ao excesso de controle sobre detalhes operacionais. O reconhecimento antecipado de gatilhos evita o desgaste exaustivo.
                  </p>
                  <ul className="text-xs text-slate-600 dark:text-slate-300 list-disc list-inside space-y-1 mt-2">
                    <li>Foco excessivo em detalhes</li>
                    <li>Tendência ao isolamento</li>
                    <li>Necessidade de controle</li>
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
                Sistema Integrado COMET · Relatório Multidimensional · Confidencial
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

      {/* ── MODAL RELATÓRIO INTEGRADO INTELIGENTE DO ASSESSMENT COMET ── */}
      {showIntegratedModal && (
        <IntegratedReportModal
          currentUser={{
            id: 'current_participant',
            name: name || 'Participante',
            email: '',
            role: 'pessoal',
          }}
          allTests={[
            {
              id: 'current_disc_report',
              testType: 'disc',
              testTitle: 'Avaliação de Perfil DISC',
              participantName: name || 'Participante',
              completedAt: new Date().toISOString(),
              scores,
              breakdown,
              primaryStyle: getPrimary(scores),
              blendKey: getBlend(scores) ? getBlend(scores)!.join('') : null,
              strengthsResult,
            },
            ...getStoredTests().filter((t) => t.testType !== 'disc'),
          ]}
          onClose={() => setShowIntegratedModal(false)}
        />
      )}
    </div>
  );
};
