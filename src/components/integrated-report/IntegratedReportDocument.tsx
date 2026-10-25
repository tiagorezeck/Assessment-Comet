import React, { useMemo } from 'react';
import { AuthUser, CompletedTestRecord } from '../../types/auth';
import {
  AssessmentAreaDefinition,
  AssessmentTestDefinition,
  getRegisteredAreas,
  getTestsForArea,
} from '../../modules/tests/integratedTestRegistry';
import { IntegratedReportCover } from './IntegratedReportCover';
import { IntegratedReportSummary, SummaryAreaGroup } from './IntegratedReportSummary';
import { IntegratedReportBackCover } from './IntegratedReportBackCover';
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
  const { areaGroups, testStartPages, completedTestsList } = useMemo(() => {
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
          // DISC é um relatório completo de múltiplas páginas (aprox. 8 páginas)
          // Temperamento ocupa aprox. 4 páginas
          // Outros testes ocupam aprox. 2 páginas
          const testPageLength = test.id === 'disc' ? 8 : test.id === 'temperamento' ? 4 : 2;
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

    return { areaGroups: groups, testStartPages: pageMap, completedTestsList: completedList };
  }, [areas, allTests, user]);

  const handleNavigateToTest = (testId: string) => {
    const el = document.getElementById(`report-test-${testId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="w-full max-w-5xl mx-auto space-y-12 print:space-y-0 text-slate-900 dark:text-slate-100"
    >
      {/* ── 1. CAPA OFICIAL (PÁGINA 1) ── */}
      <div id="report-cover" className="print:break-after-page">
        <IntegratedReportCover
          participantName={user.name}
          generationDate={generationDate}
          companyName={user.companyName}
          department={user.profissao}
        />
      </div>

      {/* ── 2. SUMÁRIO GERAL DINÂMICO (PÁGINA 2) ── */}
      <div id="report-summary" className="print:break-before-page print:break-after-page">
        <IntegratedReportSummary
          areaGroups={areaGroups}
          onNavigateToTest={handleNavigateToTest}
          pageNumber={2}
        />
      </div>

      {/* ── 3. CORPO DOS RELATÓRIOS ORGANIZADOS POR ÁREA ── */}
      {areaGroups.map((group, groupIdx) => {
        // Filtra apenas os testes realizados nesta área que possuem relatório
        const completedTestsInGroup = group.tests.filter((t) => t.isCompleted);

        // Se a área não tiver nenhum teste realizado, não cria páginas vazias (regra do prompt!)
        if (completedTestsInGroup.length === 0) {
          return null;
        }

        return (
          <div
            key={group.area.id}
            id={`report-area-${group.area.id}`}
            className="space-y-10 print:break-before-page"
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
                  className="space-y-6 pt-2 print:break-before-page page-break-before"
                >
                  {test.renderPages ? (
                    test.renderPages(record, user, pageStart)
                  ) : (
                    <>
                      {/* Cabeçalho de Início do Teste */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full"
                            style={{ backgroundColor: test.badgeColor || '#F26522' }}
                          />
                          <h3
                            style={{ fontFamily: FONT }}
                            className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white"
                          >
                            {test.name}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Concluído
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                          <span>Início na pág. {pageStart}</span>
                          <span>·</span>
                          <span>{user.name}</span>
                        </div>
                      </div>

                      {/* ── 3.1. RESUMÃO NA PRIMEIRA PÁGINA DO TESTE ── */}
                      <div className="print:break-after-page">
                        {test.renderSummary(record, user)}
                      </div>

                      {/* ── 3.2. DETALHAMENTO COMPLETO DO RELATÓRIO ORIGINAL ── */}
                      <div className="print:break-before-page">
                        {test.renderDetails(record, user)}
                      </div>

                      {/* Rodapé de Paginação do Teste */}
                      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                        <span>ASSESSMENT COMET · {test.name}</span>
                        <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                          Página inicial {pageStart}
                        </span>
                      </div>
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
        <IntegratedReportBackCover />
      </div>
    </div>
  );
};
