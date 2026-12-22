import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudOff,
  Download,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  dismissSubmissionBanner,
  downloadOfflineTestCopy,
  flushOfflineSubmissionQueue,
  getOfflineQueueSnapshot,
  OFFLINE_QUEUE_EVENT,
  OfflineQueueStatusSnapshot,
} from '../../modules/database/offlineSubmissionQueue';

export const SubmissionStatusToast: React.FC = () => {
  const [snap, setSnap] = useState<OfflineQueueStatusSnapshot>(() =>
    getOfflineQueueSnapshot()
  );
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const handler = (evt: Event) => {
      const detail = (evt as CustomEvent<OfflineQueueStatusSnapshot>).detail;
      if (detail) setSnap(detail);
      else setSnap(getOfflineQueueSnapshot());
    };
    window.addEventListener(OFFLINE_QUEUE_EVENT, handler);
    return () => window.removeEventListener(OFFLINE_QUEUE_EVENT, handler);
  }, []);

  if (snap.bannerState === 'idle') return null;

  const handleRetryNow = async () => {
    setRetrying(true);
    try {
      await flushOfflineSubmissionQueue();
    } finally {
      setRetrying(false);
    }
  };

  const handleDownloadBackup = () => {
    if (!snap.latestRecord) return;
    downloadOfflineTestCopy(snap.latestRecord);
  };

  const toneCls =
    snap.bannerState === 'saved'
      ? 'bg-emerald-950/95 border-emerald-700/70 text-emerald-50'
      : snap.bannerState === 'queued'
      ? 'bg-amber-950/95 border-amber-600/70 text-amber-50'
      : 'bg-slate-900/95 border-slate-700 text-white';

  return (
    <div className="fixed bottom-4 right-4 z-[9990] max-w-sm w-[calc(100vw-2rem)] print:hidden">
      <div
        role="status"
        aria-live="polite"
        className={`rounded-2xl border shadow-xl px-4 py-3 backdrop-blur-sm flex items-start gap-3 ${toneCls}`}
      >
        <div className="mt-0.5 shrink-0">
          {snap.bannerState === 'saving' && (
            <Loader2 className="w-4 h-4 animate-spin text-sky-300" />
          )}
          {snap.bannerState === 'saved' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          )}
          {snap.bannerState === 'queued' && (
            <CloudOff className="w-4 h-4 text-amber-300" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="text-xs font-bold leading-snug">
            {snap.bannerState === 'saving' && 'Salvando seu resultado...'}
            {snap.bannerState === 'saved' && 'Resultado salvo com segurança'}
            {snap.bannerState === 'queued' &&
              `Pendente neste dispositivo (${snap.pendingCount})`}
          </div>
          {snap.message && (
            <p className="text-[11px] opacity-85 leading-relaxed">{snap.message}</p>
          )}
          {(snap.bannerState === 'queued' || (snap.bannerState === 'saved' && snap.latestRecord)) && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {snap.latestRecord && (
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>Baixar cópia offline</span>
                </button>
              )}
              {snap.bannerState === 'queued' && (
                <button
                  type="button"
                  disabled={retrying}
                  onClick={() => void handleRetryNow()}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3 h-3 ${retrying ? 'animate-spin' : ''}`} />
                  <span>Tentar agora</span>
                </button>
              )}
            </div>
          )}
        </div>

        {snap.bannerState === 'saved' && (
          <button
            type="button"
            onClick={dismissSubmissionBanner}
            aria-label="Fechar aviso"
            className="opacity-70 hover:opacity-100 cursor-pointer p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
