import React from 'react';
import { AssessmentAreaDefinition, AssessmentTestDefinition } from '../../modules/tests/integratedTestRegistry';
import { FONT, SANS } from '../../data/discData';
import { CheckCircle2, ChevronRight, FileText, Sparkles } from 'lucide-react';

export interface SummaryTestItem {
  test: AssessmentTestDefinition;
  isCompleted: boolean;
  startPage?: number;
}

export interface SummaryAreaGroup {
  area: AssessmentAreaDefinition;
  tests: SummaryTestItem[];
}

interface IntegratedReportSummaryProps {
  areaGroups: SummaryAreaGroup[];
  onNavigateToTest: (testId: string) => void;
  pageNumber?: number;
}

export const IntegratedReportSummary: React.FC<IntegratedReportSummaryProps> = ({
  areaGroups,
  onNavigateToTest,
  pageNumber = 2,
}) => {
  return (
    <div
      style={{ fontFamily: SANS }}
      className="a4-page w-full max-w-[210mm] min-h-[297mm] h-[297mm] mx-auto flex flex-col justify-between p-8 sm:p-10 md:p-12 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-none shadow-xl border border-slate-200 dark:border-slate-800 print:w-[210mm] print:h-[297mm] print:min-h-[297mm] print:max-h-[297mm] print:shadow-none print:p-10 print:break-after-page page-break-after print:border-none box-border mb-8 print:mb-0"
    >
      {/* ── TOPO DO SUMÁRIO ── */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Assessment COMET"
              className="h-8 w-auto object-contain"
            />
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-[#F26522] block">
                ASSESSMENT COMET · RELATÓRIO INTEGRADO
              </span>
              <h2
                style={{ fontFamily: FONT }}
                className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight"
              >
                Sumário Geral
              </h2>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Estrutura Multidimensional
            </span>
          </div>
        </div>

        {/* ── LEGENDA OFICIAL DISCRETA E OBJETIVA ── */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
            <Sparkles className="w-4 h-4 text-[#F26522]" />
            <span>Guia de Navegação do Sumário:</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F26522]" />
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Texto colorido + nº de página:
              </span>
              <span className="text-slate-500">teste realizado e incluído no relatório</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600" />
              <span className="font-bold text-slate-500 dark:text-slate-400">
                Texto cinza + sem nº de página:
              </span>
              <span className="text-slate-400 dark:text-slate-500">teste não realizado</span>
            </div>
          </div>
        </div>

        {/* ── LISTAGEM DINÂMICA DE ÁREAS E TESTES ── */}
        <div className="space-y-6 pt-2">
          {areaGroups.map((group, groupIdx) => (
            <div key={group.area.id} className="space-y-2">
              
              {/* Título da Área Cadastrada */}
              <div className="flex items-center gap-2 pb-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-black uppercase tracking-wider text-[#F26522]">
                  {String(groupIdx + 1).padStart(2, '0')}.
                </span>
                <h3 className="text-sm sm:text-base font-black uppercase tracking-wide text-slate-900 dark:text-white">
                  {group.area.name}
                </h3>
                <span className="text-[11px] text-slate-400 font-normal hidden md:inline ml-2">
                  — {group.area.description}
                </span>
              </div>

              {/* Lista de Testes da Área */}
              <div className="space-y-1.5 pl-3 sm:pl-4">
                {group.tests.map(({ test, isCompleted, startPage }) => {
                  if (isCompleted) {
                    return (
                      <div
                        key={test.id}
                        onClick={() => onNavigateToTest(test.id)}
                        className="group flex items-center justify-between py-1.5 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer select-none"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2
                            className="w-4 h-4 shrink-0"
                            style={{ color: test.badgeColor || '#F26522' }}
                          />
                          <span
                            className="text-xs sm:text-sm font-black transition-colors truncate"
                            style={{ color: test.badgeColor || '#F26522' }}
                          >
                            {test.name}
                          </span>
                        </div>

                        {/* Linha pontilhada conectora */}
                        <div className="flex-1 mx-3 border-b border-dotted border-slate-300 dark:border-slate-700 min-w-[20px]" />

                        {/* Número da Página Real */}
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs sm:text-sm font-black font-mono text-slate-900 dark:text-white group-hover:text-[#F26522] transition-colors">
                            pág. {startPage ?? '—'}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#F26522] transition-colors print:hidden" />
                        </div>
                      </div>
                    );
                  }

                  // Teste Não Realizado (Em cinza, sem número de página)
                  return (
                    <div
                      key={test.id}
                      className="flex items-center justify-between py-1.5 px-3 rounded-lg text-slate-400 dark:text-slate-500 select-none"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:border-slate-700" />
                        </span>
                        <span className="text-xs sm:text-sm font-medium text-slate-400 dark:text-slate-500 truncate">
                          {test.name}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 dark:bg-slate-800/50 px-2 py-0.5 rounded-full shrink-0">
                          Não realizado
                        </span>
                      </div>

                      {/* Sem número de página */}
                      <span className="text-xs font-normal text-slate-300 dark:text-slate-600">
                        —
                      </span>
                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>

      </div>

      {/* ── RODAPÉ DO SUMÁRIO: NÚMERO DE PÁGINA ── */}
      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
        <span className="font-medium">
          Assessment COMET · Instituto COMET de Desenvolvimento Humano
        </span>
        <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
          Página {pageNumber}
        </span>
      </div>

    </div>
  );
};
