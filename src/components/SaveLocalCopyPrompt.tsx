import React from 'react';
import { Download, FileText, X } from 'lucide-react';

interface SaveLocalCopyPromptProps {
  open: boolean;
  participantName?: string;
  companyName?: string;
  onSaveCopy: () => void;
  onDismiss: () => void;
  isSaving?: boolean;
}

export const SaveLocalCopyPrompt: React.FC<SaveLocalCopyPromptProps> = ({
  open,
  participantName,
  companyName,
  onSaveCopy,
  onDismiss,
  isSaving = false,
}) => {
  if (!open) return null;

  return (
    <div className="print:hidden fixed bottom-4 inset-x-3 sm:inset-x-auto sm:right-5 sm:bottom-5 z-[90] sm:max-w-md bg-slate-900 text-white rounded-2xl border border-slate-700 shadow-2xl p-4 sm:p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#F26522]/20 border border-[#F26522]/40 flex items-center justify-center shrink-0 text-[#F26522]">
            <FileText className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-extrabold leading-snug">
              Salvar cópia no seu celular ou notebook?
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {participantName ? `${participantName}, ` : ''}seu relatório já está disponível e vinculado à empresa{' '}
              <strong>{companyName || 'parceira'}</strong>. Deseja salvar uma cópia local completa agora?
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar aviso"
          className="p-1 text-slate-400 hover:text-white cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-2 justify-end pt-1">
        <button
          type="button"
          onClick={onDismiss}
          className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer transition-colors"
        >
          Agora não
        </button>
        <button
          type="button"
          disabled={isSaving}
          onClick={onSaveCopy}
          className="px-4 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-md"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isSaving ? 'Salvando...' : 'Sim, salvar cópia'}</span>
        </button>
      </div>
    </div>
  );
};
