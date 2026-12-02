import React from 'react';
import {
  X,
  BookOpen,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Layers,
  ExternalLink,
  Play,
  FileText,
} from 'lucide-react';
import type { InstrumentCatalogEntry } from '../types/bonus';

interface BonusDossierModalProps {
  entry: InstrumentCatalogEntry | null;
  onClose: () => void;
  onStartInstrument?: (entry: InstrumentCatalogEntry) => void;
  onOpenNativeComet?: (cometTestId: string) => void;
  hasCompleted?: boolean;
  onViewReport?: (entry: InstrumentCatalogEntry) => void;
}

export const BonusDossierModal: React.FC<BonusDossierModalProps> = ({
  entry,
  onClose,
  onStartInstrument,
  onOpenNativeComet,
  hasCompleted,
  onViewReport,
}) => {
  if (!entry) return null;

  const { dossier } = entry;
  const isRunnableBonus = Boolean(entry.activeConfig && !entry.cometNativeTestId);
  const isNativeComet = Boolean(entry.cometNativeTestId);

  const metaRows: Array<{ label: string; value: string }> = [
    { label: 'Nome oficial completo', value: dossier.fullName },
    { label: 'Autor(es) original(is)', value: dossier.originalAuthor },
    { label: 'Referência bibliográfica', value: dossier.bibliographicReference },
    { label: 'Versão / Estrutura', value: dossier.versionUsed },
    {
      label: 'Número de questões',
      value: dossier.questionCount > 0 ? `${dossier.questionCount} itens` : 'Integrado / N/A',
    },
    { label: 'Dimensões avaliadas', value: dossier.evaluatedDimensions.join(' · ') },
    { label: 'Escala de resposta', value: dossier.responseScale },
    { label: 'Método de pontuação', value: dossier.scoringMethod },
    { label: 'Itens invertidos', value: dossier.reverseItemsHandling },
    { label: 'Critérios de interpretação', value: dossier.interpretationCriteria },
    { label: 'Confiabilidade e validade', value: dossier.reliabilityAndValidity },
    { label: 'Adaptação brasileira', value: dossier.brazilianAdaptationStatus },
    { label: 'Status de direitos de uso', value: dossier.usageRightsStatus },
  ];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 sm:p-5">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider">
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                {entry.code}
              </span>
              <span className="text-slate-500 dark:text-slate-400">{entry.categoryLabel}</span>
            </div>
            <h2 className="text-base sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
              {entry.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {entry.statusLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar dossiê"
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Status reason */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Enquadramento & Objetivo</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {entry.shortDescription}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong>Justificativa de status:</strong> {entry.statusReason}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                ~{entry.estimatedMinutes} min
              </span>
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                Fonte: {entry.sourceRepository}
              </span>
            </div>
          </div>

          {entry.professionalWarnings && entry.professionalWarnings.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 space-y-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Avisos Técnicos e Limites Éticos</span>
              </div>
              <ul className="space-y-1 text-xs text-amber-900 dark:text-amber-200">
                {entry.professionalWarnings.map((w, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-black">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
              {entry.referralGuidance && (
                <p className="text-xs text-amber-800 dark:text-amber-300 pt-1 border-t border-amber-200/70 dark:border-amber-800/50">
                  <strong>Critério de encaminhamento:</strong> {entry.referralGuidance}
                </p>
              )}
            </div>
          )}

          {dossier.mandatoryAttribution && (
            <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-900 dark:text-indigo-200">
              <strong className="block mb-0.5 uppercase tracking-wider text-[10px]">
                Atribuição Obrigatória de Direitos
              </strong>
              <span>{dossier.mandatoryAttribution}</span>
            </div>
          )}

          {/* Technical Ficha */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Dossiê Metodológico Completo (13 Parâmetros)
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {metaRows.map((row) => (
                <div
                  key={row.label}
                  className="px-4 py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 text-xs"
                >
                  <div className="font-bold text-slate-500 dark:text-slate-400">{row.label}</div>
                  <div className="sm:col-span-2 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {row.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer transition-colors"
          >
            Fechar Dossiê
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasCompleted && onViewReport && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewReport(entry);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ver Último Relatório</span>
              </button>
            )}

            {isNativeComet && entry.cometNativeTestId && onOpenNativeComet && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenNativeComet(entry.cometNativeTestId!);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md cursor-pointer transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{entry.cometNativeLabel || 'Abrir no Assessment COMET'}</span>
              </button>
            )}

            {isRunnableBonus && onStartInstrument && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartInstrument(entry);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-amber-600 hover:bg-amber-700 text-white shadow-md cursor-pointer transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Iniciar Instrumento</span>
              </button>
            )}

            {!isRunnableBonus && !isNativeComet && (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-500" />
                <span>Aguardando licenciamento / validação para aplicação</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
