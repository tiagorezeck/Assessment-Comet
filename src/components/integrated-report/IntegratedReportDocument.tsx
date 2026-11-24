import React, { useMemo } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import {
  AssessmentAreaDefinition,
  AssessmentTestDefinition,
  getRegisteredAreas,
  getTestsForArea,
} from '../../modules/tests/integratedTestRegistry';
import { isBonusAreaVisibleForUser } from '../../modules/auth/licensingStore';
import { IntegratedReportCover } from './IntegratedReportCover';
import { IntegratedReportSummary, SummaryAreaGroup } from './IntegratedReportSummary';
import { IntegratedReportBackCover } from './IntegratedReportBackCover';
import { A4PageWrapper } from './A4PageWrapper';
import { FONT, SANS } from '../../data/discData';
import { Layers, Sparkles, CheckCircle2 } from 'lucide-react';

interface IntegratedReportDocumentProps {
  user: AuthUser;
  allTests: CompletedTestRecord[];
  generationDate: string;
}

export const IntegratedReportDocument: React.FC<IntegratedReportDocumentProps> = ({
  user,
  allTests,
  generationDate,
}) => {
  // 1. Descoberta dinâmica das áreas e testes
  const areas = useMemo(() => getRegisteredAreas(), []);

  // 2. Mapeamento dos testes e seus status reais para o participante
  const { areaGroups, testStartPages, completedTestsList, totalPages } = useMemo(() => {
    const groups: SummaryAreaGroup[] = [];
    const pageMap: Record<string, number> = {};
    const completedList: Array<{
      test: AssessmentTestDefinition;
      record: CompletedTestRecord;
      startPage: number;
    }> = [];

    let currentPage = 3; // Capa = 1, Sumário = 2, Primeiro Relatório = 3

    areas.forEach((area) => {
      const testsInArea = getTestsForArea(area.id);
      const testItems = testsInArea.map((test) => {
        const { status, record } = test.checkStatus(allTests, user);
        const isCompleted = status === 'completed' && !!record;

        let startPage: number | undefined = undefined;
        if (isCompleted && record) {
          startPage = currentPage;
          pageMap[test.id] = currentPage;
          completedList.push({
            test,
            record,
            startPage: currentPage,
          });

          // Incremento de paginação estimada para o próximo teste
          const testPageLength = test.pageCount || (test.id === 'disc' ? 25 : test.id === 'temperamento' ? 6 : 2);
          currentPage += testPageLength;
        }

        return {
          test,
          isCompleted,
          startPage,
        };
      });

      groups.push({
        area,
        tests: testItems,
      });
    });

    const total = currentPage; // Contracapa é a última página
    pageMap['back_cover'] = total;

    return { areaGroups: groups, testStartPages: pageMap, completedTestsList: completedList, totalPages: total };
  }, [areas, allTests, user]);

  const showBonusInReport = useMemo(
    () => isBonusAreaVisibleForUser(user) || completedTestsList.some((c) => c.test.areaId === 'bonus'),
    [user, completedTestsList]
  );

  const handleNavigateToTest = (testId: string) => {
    const el = document.getElementById(`report-test-${testId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigateToPage = (pageNum: number) => {
    const pageEl = document.querySelector(`[data-page-number="${pageNum}"]`);
    if (pageEl) {
      pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (pageNum === 1) {
      document.getElementById('report-cover')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (pageNum === 2) {
      document.getElementById('report-summary')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (pageNum === totalPages) {
      document.getElementById('report-back-cover')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      id="integrated-report-container"
      style={{ fontFamily: SANS }}
      className="w-full max-w-5xl mx-auto space-y-8 text-slate-900 dark:text-slate-100"
    >
      {/* ── 1. CAPA OFICIAL ── */}
      <div id="report-cover">
        <IntegratedReportCover
          participantName={user.name}
          generationDate={generationDate}
          companyName={user.companyName}
          department={user.profissao}
        />
      </div>

      {/* ── 2. SUMÁRIO GERAL DINÂMICO ── */}
      <div id="report-summary">
        <IntegratedReportSummary
          areaGroups={areaGroups}
          onNavigateToTest={handleNavigateToTest}
          onNavigateToPage={handleNavigateToPage}
          pageNumber={2}
          totalPages={totalPages}
          participantName={user.name}
          showBonusInReport={showBonusInReport}
        />
      </div>

      {/* ── 3. CORPO DOS RELATÓRIOS ORGANIZADOS POR ÁREA ── */}
      {areaGroups.map((group, groupIdx) => {
        const completedTestsInGroup = group.tests.filter((t) => t.isCompleted);
        if (completedTestsInGroup.length === 0) return null;

        return (
          <div
            key={group.area.id}
            id={`report-area-${group.area.id}`}
            className="space-y-8"
          >
            {/* Divisor / Cabeçalho Editorial da Área */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-indigo-950 text-white shadow-md border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center font-bold text-[#F26522] border border-white/10 text-sm">
                  {String(groupIdx + 1).padStart(2, '0')}
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#F26522] block">
                    DIMENSÃO AVALIATIVA
                  </span>
                  <h2
                    style={{ fontFamily: FONT }}
                    className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight"
                  >
                    ÁREA {String(groupIdx + 1).padStart(2, '0')} · {group.area.name}
                  </h2>
                </div>
              </div>

              <div className="hidden sm:block text-right text-xs text-slate-300 max-w-sm">
                {group.area.description}
              </div>
            </div>

            {/* Testes Realizados Nesta Área */}
            {completedTestsInGroup.map(({ test }) => {
              const execution = test.checkStatus(allTests, user);
              const record = execution.record;
              if (!record) return null;

              const pageStart = testStartPages[test.id] || 3;

              return (
                <div
                  key={test.id}
                  id={`report-test-${test.id}`}
                  className="space-y-6 pt-2"
                >
                  {test.renderPages ? (
                    test.renderPages(record, user, pageStart)
                  ) : (
                    <>
                      {/* Página 1 do Teste: Resumo Geral */}
                      <A4PageWrapper
                        pageNumber={pageStart}
                        areaName={group.area.name}
                        testName={test.name}
                        participantName={user.name}
                      >
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: test.badgeColor || '#F26522' }}
                            />
                            <h3
                              style={{ fontFamily: FONT }}
                              className="text-lg font-black text-slate-900 dark:text-white"
                            >
                              {test.name}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1 ml-auto">
                              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                              Concluído
                            </span>
                          </div>

                          {test.renderSummary(record, user)}
                        </div>
                      </A4PageWrapper>

                      {/* Página 2 do Teste: Detalhamento Completo */}
                      <A4PageWrapper
                        pageNumber={pageStart + 1}
                        areaName={group.area.name}
                        testName={`${test.name} · Detalhes`}
                        participantName={user.name}
                      >
                        <div className="space-y-4">
                          {test.renderDetails(record, user)}
                        </div>
                      </A4PageWrapper>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}

      {/* ── 4. CONTRACAPA OFICIAL (PÁGINA FINAL INDEPENDENTE) ── */}
      <div id="report-back-cover" className="print:break-before-page page-break-before">
        <IntegratedReportBackCover pageNumber={totalPages} totalPages={totalPages} />
      </div>
    </div>
  );
};
