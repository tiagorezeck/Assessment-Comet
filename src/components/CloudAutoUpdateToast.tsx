import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CLOUD_DATA_UPDATED_EVENT,
  CloudDataUpdatedDetail,
} from '../modules/database/memoryCloudStore';
import {
  applyFullAppUpdate,
  dismissUpdateBanner,
  usePWAUpdateState,
} from '../utils/pwaUpdater';

interface ActiveNotice extends CloudDataUpdatedDetail {
  id: number;
}

export const CloudAutoUpdateToast: React.FC = () => {
  const [notice, setNotice] = useState<ActiveNotice | null>(null);
  const pwaUpdate = usePWAUpdateState();

  useEffect(() => {
    let dismissTimer: number | null = null;
    let seq = 0;

    const handleUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<CloudDataUpdatedDetail>)?.detail;
      if (!detail || !detail.message) return;

      seq += 1;
      setNotice({ ...detail, id: seq });

      if (dismissTimer !== null) {
        window.clearTimeout(dismissTimer);
      }
      if (detail.source !== 'app_update') {
        dismissTimer = window.setTimeout(() => {
          setNotice(null);
          dismissTimer = null;
        }, 4500);
      }
    };

    window.addEventListener(CLOUD_DATA_UPDATED_EVENT, handleUpdate as EventListener);
    return () => {
      window.removeEventListener(CLOUD_DATA_UPDATED_EVENT, handleUpdate as EventListener);
      if (dismissTimer !== null) {
        window.clearTimeout(dismissTimer);
      }
    };
  }, []);

  const showPWAUpdateCard = pwaUpdate.updateAvailable && !pwaUpdate.bannerDismissed;

  if (showPWAUpdateCard) {
    return (
      <div
        role="alertdialog"
        aria-live="assertive"
        aria-labelledby="comet-update-title"
        className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm z-[9995] pointer-events-auto print:hidden animate-in fade-in slide-in-from-bottom-4 duration-300"
      >
        <div className="rounded-2xl border border-indigo-400/70 bg-slate-950/95 text-white shadow-2xl backdrop-blur-md overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-[#F7B519] via-[#F26522] to-[#0074B7]" />
          <div className="p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 id="comet-update-title" className="text-sm font-black text-white leading-tight">
                  Nova versão disponível
                </h4>
                <p className="text-xs text-slate-300 leading-snug mt-1">
                  Há ajustes novos prontos. Ao atualizar, o sistema limpa o cache antigo e recarrega tudo (incluindo ícones) sem perder seus dados.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  dismissUpdateBanner();
                  if (notice?.source === 'app_update') setNotice(null);
                }}
                aria-label="Fechar aviso de atualização"
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pwaUpdate.isUpdating}
                onClick={() => void applyFullAppUpdate()}
                className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-65 text-white text-xs font-extrabold cursor-pointer shadow-sm transition-colors"
              >
                {pwaUpdate.isUpdating ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>Atualizando...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span>Atualizar agora</span>
                  </>
                )}
              </button>
              <button
                type="button"
                disabled={pwaUpdate.isUpdating}
                onClick={() => {
                  dismissUpdateBanner();
                  if (notice?.source === 'app_update') setNotice(null);
                }}
                className="px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold cursor-pointer transition-colors"
              >
                Depois
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!notice || notice.source === 'app_update') return null;

  const isError = notice.source === 'upload_error';
  const isTestUpload = notice.source === 'test_upload';

  const containerClass = isError
    ? 'bg-rose-950/95 border-rose-500/60 text-rose-50'
    : isTestUpload
    ? 'bg-emerald-950/95 border-emerald-500/60 text-emerald-50'
    : 'bg-slate-900/95 border-slate-600/70 text-white';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[9990] max-w-sm w-[calc(100vw-2rem)] sm:w-auto pointer-events-auto print:hidden"
    >
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-md text-xs font-semibold transition-all ${containerClass}`}
      >
        {isError ? (
          <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0" />
        ) : isTestUpload ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
        ) : (
          <RefreshCw className="w-4 h-4 shrink-0 text-sky-300" />
        )}

        <span className="leading-snug flex-1">{notice.message}</span>

        <button
          type="button"
          onClick={() => setNotice(null)}
          aria-label="Fechar aviso"
          className="p-1 rounded-lg opacity-70 hover:opacity-100 cursor-pointer shrink-0 transition-opacity"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
