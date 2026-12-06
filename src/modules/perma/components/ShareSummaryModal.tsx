import React, { useState } from 'react';
import { X, FileText, Copy, Check, Sparkles } from 'lucide-react';
import { PermaScores } from '../types/perma';
import { getVerdictForScores } from '../data/verdicts';
import { normalizeScoresRecord } from '../utils/scoring';

interface ShareSummaryModalProps {
  scores: Partial<PermaScores>;
  participantName?: string;
  participantEmail?: string;
  isOpen: boolean;
  onClose: () => void;
}

export const ShareSummaryModal: React.FC<ShareSummaryModalProps> = ({
  scores: rawScores,
  participantName,
  participantEmail,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const scores = normalizeScoresRecord(rawScores);
  const verdictData = getVerdictForScores(scores);
  const participantLabel = participantName || participantEmail || 'Participante';

  const plainTextSummary = `Relatório Oficial PERMA-Profiler (23 Itens)

Participante: ${participantLabel}
Data: ${new Date().toLocaleDateString('pt-BR')}

Índice Geral de Bem-Estar (16 itens): ${scores.overall.toFixed(1)} / 10,0
Felicidade Geral (Item 23): ${scores.happiness.toFixed(1)} / 10,0

Os 5 Pilares PERMA:
- Emoções Positivas (P): ${scores.pos.toFixed(1)} / 10
- Engajamento (E): ${scores.eng.toFixed(1)} / 10
- Relacionamentos (R): ${scores.rel.toFixed(1)} / 10
- Sentido / Propósito (M): ${scores.mea.toFixed(1)} / 10
- Realização (A): ${scores.acc.toFixed(1)} / 10

Indicadores Complementares:
- Emoções Negativas (N - menor é melhor): ${scores.neg.toFixed(1)} / 10
- Saúde Física (H): ${scores.health.toFixed(1)} / 10
- Solidão (menor é melhor): ${scores.loneliness.toFixed(1)} / 10

Diagnóstico Cruzado (${verdictData.patternLabel}):
${verdictData.title}
${verdictData.verdict}

Ação Recomendada:
${verdictData.shortAdvice}

Baseado no PERMA-Profiler (Butler & Kern, 2016) · Modelo de Martin Seligman.`;

  const handleCopy = () => {
    navigator.clipboard.writeText(plainTextSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto print:hidden">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center">
              <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Resumo Estruturado PERMA-Profiler
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Relatório formatado com todas as subescalas oficiais
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Card */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-100/70 dark:bg-slate-950/50">
          <div className="bg-white text-slate-900 rounded-xl p-6 sm:p-8 shadow-lg border-t-4 border-indigo-600 font-sans text-center max-w-md mx-auto">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 mb-3">
              <Sparkles className="w-6 h-6" />
            </div>

            <h1 className="text-xl font-black text-indigo-600 mb-1 tracking-tight">
              PERMA: Bem-Estar &amp; Florescimento
            </h1>
            <p className="text-xs text-slate-500 mb-5">
              Participante: <strong>{participantLabel}</strong> · Índice Geral:{' '}
              <strong className="tabular-nums text-slate-800">{scores.overall.toFixed(1)}/10</strong>
            </p>

            <div className="text-left bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">
              <p className="text-xs text-slate-600 font-bold mb-2">
                Os 5 Pilares PERMA (0–10):
              </p>
              <div className="space-y-1.5 text-xs text-slate-800 tabular-nums">
                <div className="flex justify-between">
                  <span>Emoções Positivas (P):</span>
                  <strong>{scores.pos.toFixed(1)} / 10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Engajamento & Flow (E):</span>
                  <strong>{scores.eng.toFixed(1)} / 10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Relacionamentos (R):</span>
                  <strong>{scores.rel.toFixed(1)} / 10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Sentido / Propósito (M):</span>
                  <strong>{scores.mea.toFixed(1)} / 10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Realização (A):</span>
                  <strong>{scores.acc.toFixed(1)} / 10</strong>
                </div>
              </div>

              <p className="text-xs text-slate-600 font-bold mt-3 pt-3 border-t border-slate-200 mb-1.5">
                Indicadores Complementares:
              </p>
              <div className="space-y-1 text-xs text-slate-700 tabular-nums">
                <div className="flex justify-between">
                  <span>Emoções Negativas (N):</span>
                  <strong>{scores.neg.toFixed(1)} / 10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Saúde Física (H):</span>
                  <strong>{scores.health.toFixed(1)} / 10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Solidão:</span>
                  <strong>{scores.loneliness.toFixed(1)} / 10</strong>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-200 font-bold text-indigo-700">
                  <span>Felicidade Geral (Item 23):</span>
                  <span>{scores.happiness.toFixed(1)} / 10</span>
                </div>
              </div>
            </div>

            <div className="text-left bg-indigo-50/70 border border-indigo-100 rounded-lg p-4">
              <span className="text-[11px] font-bold text-indigo-700 block mb-1">
                {verdictData.title}
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">
                {verdictData.verdict}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Resumo Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar Relatório</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
