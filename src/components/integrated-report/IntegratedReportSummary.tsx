import React, { useMemo } from 'react';
import { AssessmentAreaDefinition, AssessmentTestDefinition, ASSESSMENT_TESTS_REGISTRY } from '../../modules/tests/integratedTestRegistry';
import { FONT, SANS } from '../../data/discData';
import { CheckCircle2, ChevronRight, Sparkles, Layers, Bookmark, ShieldCheck, RotateCcw } from 'lucide-react';

export interface SummaryTestItem {
  test: AssessmentTestDefinition;
  isCompleted: boolean;
  startPage?: number;
}

export interface SummaryAreaGroup {
  area: AssessmentAreaDefinition;
  tests: SummaryTestItem[];
}

export interface SummaryIndexEntry {
  id: string;
  title: string;
  pageNumber?: number;
  isCompleted: boolean;
  isSubSection?: boolean;
  statusBadge?: string;
  badgeColor?: string;
  category?: string;
}

interface IntegratedReportSummaryProps {
  areaGroups: SummaryAreaGroup[];
  onNavigateToTest?: (testId: string) => void;
  onNavigateToPage?: (pageNumber: number) => void;
  pageNumber?: number;
  totalPages?: number;
  participantName?: string;
  showBonusInReport?: boolean;
}

export const IntegratedReportSummary: React.FC<IntegratedReportSummaryProps> = ({
  areaGroups,
  onNavigateToTest,
  onNavigateToPage,
  pageNumber = 2,
  totalPages = 28,
  participantName,
  showBonusInReport = false,
}) => {
  // Navegação unificada (por página ou por âncora de ID)
  const handleItemClick = (targetPage?: number, testId?: string) => {
    if (!targetPage) return;
    if (onNavigateToPage) {
      onNavigateToPage(targetPage);
      return;
    }
    // Procura por data-page-number no DOM
    const pageEl = document.querySelector(`[data-page-number="${targetPage}"]`);
    if (pageEl) {
      pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    // Fallback: procura por ID de teste
    if (testId && onNavigateToTest) {
      onNavigateToTest(testId);
    }
  };

  // Mapeia os testes completados para busca rápida de página inicial
  const completedTestPages = useMemo(() => {
    const map: Record<string, { startPage: number; isCompleted: boolean }> = {};
    areaGroups.forEach((group) => {
      group.tests.forEach((t) => {
        if (t.isCompleted && t.startPage) {
          map[t.test.id] = { startPage: t.startPage, isCompleted: true };
        } else {
          map[t.test.id] = { startPage: 0, isCompleted: false };
        }
      });
    });
    return map;
  }, [areaGroups]);

  // DISC: Se concluído, gera a lista detalhada de subetapas com suas páginas reais
  const discInfo = completedTestPages['disc'];
  const discStart = discInfo?.startPage || 3;
  const isDiscCompleted = discInfo?.isCompleted ?? false;

  // ── COLUNA 1: INTRODUÇÃO + DISC PARTE 1 (PÁGINAS 1 A 19) ──
  const column1Entries: SummaryIndexEntry[] = useMemo(() => {
    const list: SummaryIndexEntry[] = [
      // 01. INTRODUÇÃO INSTITUCIONAL
      {
        id: 'cover',
        title: 'Capa Oficial & Identificação do Participante',
        pageNumber: 1,
        isCompleted: true,
        category: '01. INTRODUÇÃO & IDENTIFICAÇÃO',
        badgeColor: '#F26522',
      },
      {
        id: 'summary',
        title: 'Sumário Digital Interativo',
        pageNumber: 2,
        isCompleted: true,
        category: '01. INTRODUÇÃO & IDENTIFICAÇÃO',
        badgeColor: '#F26522',
      },
    ];

    if (isDiscCompleted) {
      // 02. DIMENSÃO COMPORTAMENTO — DISC (SUBETAPAS DETALHADAS)
      const discSubSections: Array<{ title: string; offset: number }> = [
        { title: 'Perfil Geral & Fatores DISC (D, I, S, C)', offset: 0 },
        { title: 'Gráficos de Quadrantes & Autoimagem', offset: 1 },
        { title: 'Radar Comportamental COMET (8 Eixos)', offset: 2 },
        { title: 'Régua de 12 Traços Comportamentais', offset: 3 },
        { title: 'Síntese Circular do Perfil & Comunicação DISC', offset: 4 },
        { title: 'Valores e Fatores de Motivação', offset: 5 },
        { title: 'Talentos Naturais & Competências Principais', offset: 6 },
        { title: 'Atributos Marcantes & Assinatura Pessoal', offset: 7 },
        { title: 'Camadas de Adaptação ao Meio', offset: 8 },
        { title: 'Indicadores de Adaptação Situacional', offset: 9 },
        { title: 'Pontos Fortes & Superpoderes Individuais', offset: 10 },
        { title: 'Desafios & Pontos Fracos (Parte 1 a 3)', offset: 11 },
        { title: 'Desafios & Pontos Fracos (Parte 4 a 6)', offset: 14 },
      ];

      discSubSections.forEach((sub, idx) => {
        list.push({
          id: `disc-sub-${idx}`,
          title: sub.title,
          pageNumber: discStart + sub.offset,
          isCompleted: true,
          isSubSection: true,
          category: '02. DIMENSÃO COMPORTAMENTO — DISC',
          badgeColor: '#F26522',
        });
      });
    } else {
      list.push({
        id: 'disc',
        title: 'Avaliação de Perfil DISC',
        isCompleted: false,
        statusBadge: 'Não realizado',
        category: '02. DIMENSÃO COMPORTAMENTO — DISC',
      });
    }

    return list;
  }, [isDiscCompleted, discStart]);

  // ── COLUNA 2: DISC PARTE 2 + OUTRAS DIMENSÕES + ENCERRAMENTO ──
  const column2Entries: SummaryIndexEntry[] = useMemo(() => {
    const list: SummaryIndexEntry[] = [];

    // Continuação do DISC se concluído
    if (isDiscCompleted) {
      const discPart2SubSections: Array<{ title: string; offset: number }> = [
        { title: 'Modulação ao Cargo & Exigências da Função', offset: 17 },
        { title: 'Réguas Comportamentais de Talentos', offset: 18 },
        { title: 'Relatório de Liderança & Forças Organizacionais', offset: 19 },
        { title: 'Direcionamento de Carreira & Vocação', offset: 21 },
        { title: 'Plano de Desenvolvimento Individual (PDI)', offset: 22 },
        { title: 'Síntese Geral & Recomendações Estratégicas', offset: 23 },
        { title: 'Conclusão da Avaliação Comportamental DISC', offset: 24 },
      ];

      discPart2SubSections.forEach((sub, idx) => {
        list.push({
          id: `disc-part2-${idx}`,
          title: sub.title,
          pageNumber: discStart + sub.offset,
          isCompleted: true,
          isSubSection: true,
          category: 'CONTINUAÇÃO COMPORTAMENTO — DISC',
          badgeColor: '#F26522',
        });
      });
    }

    // 03. OUTRAS DIMENSÕES E TESTES REGISTRADOS DINAMICAMENTE
    // Lê todos os testes do registro que não sejam o DISC (pois o DISC já tem seu bloco dedicado)
    const otherTests = ASSESSMENT_TESTS_REGISTRY.filter((t) => {
      if (t.id === 'disc') return false;
      if (t.areaId !== 'bonus') return true;
      if (t.id === 'eneagrama' || t.id === 'origem_disc') {
        return showBonusInReport || Boolean(completedTestPages[t.id]?.isCompleted);
      }
      return Boolean(completedTestPages[t.id]?.isCompleted);
    }).sort((a, b) => a.order - b.order);

    otherTests.forEach((testDef) => {
      const info = completedTestPages[testDef.id];
      const isComp = info?.isCompleted ?? false;
      const startP = info?.startPage;

      list.push({
        id: testDef.id,
        title: testDef.name,
        pageNumber: isComp ? startP : undefined,
        isCompleted: isComp,
        statusBadge: isComp ? undefined : testDef.status === 'coming_soon' ? 'Em breve' : 'Não realizado',
        category: testDef.areaId === 'bonus' ? '03. BÔNUS & TESTES COMPLEMENTARES' : '03. DIMENSÕES & TESTES INTEGRADOS',
        badgeColor: testDef.badgeColor || '#06B6D4',
      });
    });

    // 04. ENCERRAMENTO INSTITUCIONAL
    list.push({
      id: 'back_cover',
      title: 'Contracapa & Validação Metodológica',
      pageNumber: totalPages,
      isCompleted: true,
      category: '04. ENCERRAMENTO & VALIDAÇÃO',
      badgeColor: '#F26522',
    });

    return list;
  }, [isDiscCompleted, discStart, completedTestPages, totalPages, showBonusInReport]);

  // Renderizador de um item do sumário rigorosamente com FONT SIZE 12 (text-[12px])
  const renderItemRow = (item: SummaryIndexEntry) => {
    const isClickable = item.isCompleted && typeof item.pageNumber === 'number';

    return (
      <div
        key={item.id}
        data-target-page={item.pageNumber}
        onClick={() => isClickable && handleItemClick(item.pageNumber, item.id)}
        className={`group flex items-center justify-between py-1 px-1.5 rounded transition-all select-none ${
          isClickable
            ? 'cursor-pointer hover:bg-orange-50/80 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200'
            : 'text-slate-400 dark:text-slate-500 cursor-default opacity-80'
        }`}
        title={isClickable ? `Clique para ir à Página ${item.pageNumber}` : undefined}
      >
        {/* Lado Esquerdo: Indicador + Título */}
        <div className="flex items-center gap-1.5 min-w-0 pr-2">
          {item.isCompleted ? (
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0 group-hover:scale-125 transition-transform"
              style={{ backgroundColor: item.badgeColor || '#F26522' }}
            />
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" />
          )}

          <span
            className={`text-[12px] leading-tight truncate transition-colors ${
              item.isCompleted
                ? 'font-medium group-hover:text-[#F26522] group-hover:font-semibold'
                : 'font-normal text-slate-400 dark:text-slate-500'
            }`}
          >
            {item.title}
          </span>
        </div>

        {/* Linha pontilhada conectora */}
        <div className="flex-1 mx-2 border-b border-dotted border-slate-300 dark:border-slate-700 min-w-[12px]" />

        {/* Lado Direito: Número de Página ou Badge */}
        <div className="flex items-center gap-1 shrink-0">
          {isClickable ? (
            <div className="flex items-center gap-1">
              <span className="text-[12px] font-bold font-mono text-slate-700 dark:text-slate-300 group-hover:text-[#F26522] transition-colors">
                pág. {item.pageNumber}
              </span>
              <ChevronRight className="w-3 h-3 text-slate-400 group-hover:text-[#F26522] group-hover:translate-x-0.5 transition-all print:hidden" />
            </div>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800/60 px-1.5 py-0.5 rounded">
              {item.statusBadge || '—'}
            </span>
          )}
        </div>
      </div>
    );
  };

  // Agrupador visual por categoria dentro de cada coluna
  const renderColumn = (entries: SummaryIndexEntry[]) => {
    const categories: { [cat: string]: SummaryIndexEntry[] } = {};
    entries.forEach((entry) => {
      const cat = entry.category || 'Geral';
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(entry);
    });

    return (
      <div className="space-y-3 flex-1 flex flex-col justify-start">
        {Object.entries(categories).map(([categoryName, items]) => (
          <div key={categoryName} className="space-y-0.5">
            {/* Cabeçalho da Seção */}
            <div className="border-b border-slate-200 dark:border-slate-800 pb-1 mb-1 flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#F26522]">
                {categoryName}
              </span>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest hidden sm:inline">
                {items.length} {items.length === 1 ? 'item' : 'itens'}
              </span>
            </div>

            {/* Lista dos Itens da Seção */}
            <div className="space-y-0.5">
              {items.map((item) => renderItemRow(item))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      id="report-summary"
      data-page-number="2"
      style={{ fontFamily: SANS }}
      className="report-section-block w-[210mm] max-w-[210mm] min-h-[297mm] h-[297mm] mx-auto relative flex flex-col justify-between p-8 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-none sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden mb-8 box-border select-none"
    >
      {/* ── TOPO DO SUMÁRIO ── */}
      <div className="shrink-0 space-y-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Assessment COMET"
              className="h-8 w-auto object-contain"
            />
            <div>
              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#F26522] block">
                RELATÓRIO INTEGRADO DE DESENVOLVIMENTO HUMANO
              </span>
              <h2
                style={{ fontFamily: FONT }}
                className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight"
              >
                Sumário Digital Interativo
              </h2>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 text-[10px] font-black text-[#F26522] uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              <span>Navegação por Clique Direto</span>
            </span>
          </div>
        </div>

        {/* Barra Informativa de Navegação Rápida */}
        <div className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F26522]" />
            <span>
              <strong>Guia de Navegação Digital:</strong> Clique em qualquer seção para rolar diretamente até o módulo desejado.
            </span>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hidden md:inline shrink-0">
            Índice Interativo
          </span>
        </div>
      </div>

      {/* ── CORPO DO SUMÁRIO EM 2 COLUNAS EQUILIBRADAS (FONTE 12 PERFEITA) ── */}
      <div className="flex-1 my-3 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3">
        {renderColumn(column1Entries)}
        {renderColumn(column2Entries)}
      </div>
    </div>
  );
};
