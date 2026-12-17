import React from 'react';
import { CompletedTestRecord } from '../../types/auth';
import { T } from '../../data/discData';
import { extractCompletedTestSummary } from '../database/testSummaryExtractor';
import { getOfficialTestDisplayName } from '../tests/registry';
import {
  exportCompletedTestsToExcel,
  exportCompletedTestsToJson,
} from '../database/localFolderBackupService';
import {
  X,
  FileText,
  ExternalLink,
  Calendar,
  CheckCircle2,
  Award,
  Download,
  FileSpreadsheet,
} from 'lucide-react';

interface MyResultsModalProps {
  tests: CompletedTestRecord[];
  userName: string;
  readOnlyMode?: boolean;
  onClose: () => void;
  onViewReport: (record: CompletedTestRecord) => void;
  onStartNewTest?: () => void;
}

export const MyResultsModal: React.FC<MyResultsModalProps> = ({
  tests,
  userName,
  readOnlyMode = false,
  onClose,
  onViewReport,
  onStartNewTest,
}) => {
  const safeFilePrefix = `COMET-${(userName || 'Resultados')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs select-none">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header Modal */}
        <div className="px-5 sm:px-7 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F26522]/10 text-[#F26522] flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#F26522]">
                {readOnlyMode ? 'Cofre Local · Somente Leitura' : 'Resultados Individuais'}
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                Meus Resultados Salvos
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de Resultados */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-3.5 flex-1">
          {tests.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50">
              <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Nenhum resultado salvo localmente
              </h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto mb-5">
                {readOnlyMode
                  ? 'Não há relatórios gravados neste dispositivo para esta conta.'
                  : 'Inicie uma das fases das trilhas para gerar seu primeiro relatório individual.'}
              </p>
              {!readOnlyMode && onStartNewTest && (
                <button
                  onClick={() => {
                    onClose();
                    onStartNewTest();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95316] text-white font-bold text-xs transition-colors cursor-pointer shadow-sm"
                >
                  Iniciar DISC — Perfil Comportamental
                </button>
              )}
            </div>
          ) : (
            tests.map((rec) => {
              const isDisc = (rec.testType || 'disc').toLowerCase() === 'disc';
              const styleMeta = T[rec.primaryStyle] || T['D'];
              const summary = extractCompletedTestSummary(rec);
              return (
                <div
                  key={rec.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/70 hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isDisc ? (
                        <span
                          style={{
                            background: `${styleMeta.hex}18`,
                            color: styleMeta.hex,
                            borderColor: `${styleMeta.hex}40`,
                          }}
                          className="px-2.5 py-0.5 rounded-lg text-xs font-bold border flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Estilo {rec.primaryStyle} · {styleMeta.label}</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{summary.dimension}</span>
                        </span>
                      )}
                      <span
                        className="text-xs font-extrabold text-slate-900 dark:text-white truncate"
                        title={getOfficialTestDisplayName(rec.testType, rec.testTitle)}
                      >
                        {getOfficialTestDisplayName(rec.testType, rec.testTitle)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                      <span className="flex items-center gap-1 shrink-0">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {new Date(rec.completedAt).toLocaleDateString('pt-BR')} às{' '}
                        {new Date(rec.completedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span>·</span>
                      <span className="font-mono font-bold text-slate-700 dark:text-slate-300 truncate max-w-md">
                        {isDisc
                          ? `D:${rec.scores.D}% I:${rec.scores.I}% S:${rec.scores.S}% C:${rec.scores.C}%`
                          : summary.metricsSummary || summary.synthesis}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onClose();
                      onViewReport(rec);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold text-xs transition-colors cursor-pointer flex items-center gap-2 shadow-xs shrink-0 w-full sm:w-auto justify-center"
                  >
                    <span>Ver Relatório</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{tests.length} resultado(s) disponível(is)</span>
          <div className="flex items-center gap-2 flex-wrap">
            {tests.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => exportCompletedTestsToExcel(tests, safeFilePrefix)}
                  className="px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Baixar Excel (.xls)</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportCompletedTestsToJson(tests, safeFilePrefix)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Backup JSON</span>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

