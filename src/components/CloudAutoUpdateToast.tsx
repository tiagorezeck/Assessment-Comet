import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  CLOUD_DATA_UPDATED_EVENT,
  CloudDataUpdatedDetail,
} from '../modules/database/memoryCloudStore';

interface ActiveNotice extends CloudDataUpdatedDetail {
  id: number;
}

export const CloudAutoUpdateToast: React.FC = () => {
  const [notice, setNotice] = useState<ActiveNotice | null>(null);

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

  if (!notice) return null;

  const isError = notice.source === 'upload_error';
  const isAppUpdate = notice.source === 'app_update';
  const isTestUpload = notice.source === 'test_upload';

  const containerClass = isError
    ? 'bg-rose-950/95 border-rose-500/60 text-rose-50'
    : isTestUpload
    ? 'bg-emerald-950/95 border-emerald-500/60 text-emerald-50'
    : isAppUpdate
    ? 'bg-indigo-950/95 border-indigo-400/60 text-indigo-50'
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
          <RefreshCw
            className={`w-4 h-4 shrink-0 ${
              isAppUpdate ? 'text-indigo-300 animate-spin' : 'text-sky-300'
            }`}
          />
        )}

        <span className="leading-snug flex-1">{notice.message}</span>

        {!isAppUpdate && (
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Fechar aviso"
            className="p-1 rounded-lg opacity-70 hover:opacity-100 cursor-pointer shrink-0 transition-opacity"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
