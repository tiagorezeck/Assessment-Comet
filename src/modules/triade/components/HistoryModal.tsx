/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  Eye,
  Calendar,
  History,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { SD3ReportData } from '../types/sd3';
import {
  exportHistoryAsJson,
  importHistoryFromJson,
  deleteReportFromHistory,
  clearAllHistory,
} from '../services/sd3Storage';

interface HistoryModalProps {
  history: SD3ReportData[];
  onSelectReport: (report: SD3ReportData) => void;
  onRefreshHistory: () => void;
  onClose?: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  history,
  onSelectReport,
  onRefreshHistory,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmTarget, setConfirmTarget] = useState<{ type: 'single'; id: string } | { type: 'all' } | null>(
    null
  );

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setConfirmTarget({ type: 'single', id });
  };

  const handleClearAll = () => {
    setConfirmTarget({ type: 'all' });
  };

  const executeConfirm = () => {
    if (!confirmTarget) return;
    if (confirmTarget.type === 'single') {
      deleteReportFromHistory(confirmTarget.id);
    } else {
      clearAllHistory();
    }
    setConfirmTarget(null);
    onRefreshHistory();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importHistoryFromJson(content);
      if (success) {
        setFeedback({ type: 'success', text: 'Histórico importado com sucesso!' });
        onRefreshHistory();
      } else {
        setFeedback({
          type: 'error',
          text: 'Falha ao importar o arquivo. Verifique se o formato JSON é compatível.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-orange-100 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800/80 text-orange-700 dark:text-orange-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <History className="w-3.5 h-3.5" />
            Registro Seguro de Avaliações
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
            Histórico de Avaliações do SD3
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Armazenamento local confidencial com dados completos de respostas originais, corrigidas e relatórios analíticos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFile}
            accept=".json,application/json"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar JSON
          </button>
          <button
            type="button"
            onClick={exportHistoryAsJson}
            disabled={history.length === 0}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Backup
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`mb-6 p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="underline text-[11px] cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {history.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 space-y-3 shadow-sm dark:shadow-none">
          <AlertCircle className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
            Nenhuma avaliação encontrada no histórico
          </h3>
          <p className="text-xs max-w-md mx-auto">
            Quando você concluir o questionário, o relatório ficará salvo aqui para consulta a qualquer momento.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>Total de {history.length} avaliação(ões) arquivada(s)</span>
            <button
              type="button"
              onClick={handleClearAll}
              className="text-red-600 dark:text-red-400 hover:underline transition-colors cursor-pointer"
            >
              Limpar todo o histórico
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {history.map((item) => {
              const m = item.scores.machiavellianism;
              const n = item.scores.narcissism;
              const p = item.scores.psychopathy;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectReport(item)}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-orange-500 hover:shadow-md dark:hover:border-orange-500/70 dark:hover:bg-slate-900 transition-all cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm dark:shadow-none"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-base group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                        {item.participantName}
                      </span>
                      {item.participantRole && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          · {item.participantRole}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        {item.formattedDate}
                      </span>
                      {item.organization && <span>Empresa: {item.organization}</span>}
                    </div>

                    <div className="flex items-center gap-3 pt-1 text-xs font-mono">
                      <span className="text-slate-700 dark:text-slate-300">
                        Maq: <strong className="text-orange-600 dark:text-orange-400">{m.mean.toFixed(2)}</strong>
                      </span>
                      <span className="text-slate-300 dark:text-slate-500">|</span>
                      <span className="text-slate-700 dark:text-slate-300">
                        Narc: <strong className="text-orange-600 dark:text-orange-400">{n.mean.toFixed(2)}</strong>
                      </span>
                      <span className="text-slate-300 dark:text-slate-500">|</span>
                      <span className="text-slate-700 dark:text-slate-300">
                        Psic: <strong className="text-orange-600 dark:text-orange-400">{p.mean.toFixed(2)}</strong>
                      </span>
                      <span className="hidden sm:inline-block text-[11px] font-sans px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 ml-2">
                        {item.pattern.patternLabel}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectReport(item);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Visualizar
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(item.id, e)}
                      title="Excluir do histórico"
                      className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {confirmTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 max-w-md w-full rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {confirmTarget.type === 'all'
                ? 'Limpar Todo o Histórico?'
                : 'Remover Avaliação do Histórico?'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {confirmTarget.type === 'all'
                ? 'Atenção: isto removerá permanentemente todas as avaliações salvas neste dispositivo.'
                : 'Tem certeza de que deseja remover esta avaliação do histórico?'}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={executeConfirm}
                className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-colors cursor-pointer"
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
