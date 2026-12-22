import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { FONT, SANS } from '../../data/discData';

const DISMISS_COOKIE_NAME = 'comet_pwa_install_dismissed';
const DISMISS_EVENT = 'comet_pwa_popup_dismissed';

// Flag em memória para não reabrir na mesma sessão caso o usuário feche sem marcar "não mostrar mais"
let dismissedForSession = false;

function isPermanentlyDismissed(): boolean {
  if (typeof document === 'undefined') return false;
  return document.cookie
    .split(';')
    .some((part) => part.trim().startsWith(`${DISMISS_COOKIE_NAME}=1`));
}

function setPermanentlyDismissed(): void {
  if (typeof document === 'undefined') return;
  // Persiste por 1 ano em cookie (sem usar localStorage / sessionStorage / IndexedDB)
  document.cookie = `${DISMISS_COOKIE_NAME}=1; max-age=31536000; path=/; SameSite=Lax`;
}

function broadcastDismiss(): void {
  try {
    window.dispatchEvent(new CustomEvent(DISMISS_EVENT));
  } catch {
    // ignore
  }
}

export const PWAInstallPopup: React.FC = () => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [open, setOpen] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    // Só exibe o popup quando o navegador realmente liberar a instalação direta em 1 clique
    if (!isInstallable || isInstalled || dismissedForSession || isPermanentlyDismissed()) {
      setOpen(false);
      return;
    }

    const timer = window.setTimeout(() => {
      if (!dismissedForSession && !isPermanentlyDismissed()) {
        setOpen(true);
      }
    }, 1200);

    const handleGlobalDismiss = () => setOpen(false);
    window.addEventListener(DISMISS_EVENT, handleGlobalDismiss);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(DISMISS_EVENT, handleGlobalDismiss);
    };
  }, [isInstallable, isInstalled]);

  if (!open || !isInstallable || isInstalled) return null;

  const handleClose = () => {
    dismissedForSession = true;
    if (dontShowAgain) {
      setPermanentlyDismissed();
    }
    setOpen(false);
    broadcastDismiss();
  };

  const handleInstallNow = async () => {
    setInstalling(true);
    try {
      const accepted = await install();
      if (accepted) {
        setPermanentlyDismissed();
      }
      dismissedForSession = true;
      setOpen(false);
      broadcastDismiss();
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div
      style={{ fontFamily: SANS }}
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-[95] sm:w-[400px] print:hidden animate-in fade-in slide-in-from-bottom-4 duration-300"
      role="dialog"
      aria-modal="false"
      aria-labelledby="comet-pwa-install-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700/90 shadow-2xl overflow-hidden">
        {/* Topo colorido sutil da marca */}
        <div className="h-1.5 bg-gradient-to-r from-[#F7B519] via-[#F26522] to-[#0074B7]" />

        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3.5">
            <img
              src="/pwa-192x192.png?v=2"
              alt="Ícone Assessment COMET"
              className="w-14 h-14 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs shrink-0 object-contain bg-white"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#F26522]">
                    <Smartphone className="w-3 h-3" />
                    <span>Aplicativo Web (PWA)</span>
                  </span>
                  <h3
                    id="comet-pwa-install-title"
                    style={{ fontFamily: FONT }}
                    className="text-base font-bold text-slate-900 dark:text-white leading-tight mt-0.5"
                  >
                    Instale o Assessment COMET
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                  aria-label="Fechar aviso de instalação"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                Clique abaixo para instalar o app no seu dispositivo e abrir mais rápido, em tela cheia.
              </p>
            </div>
          </div>

          {/* Checkbox: Não mostrar mais */}
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-[#F26522] cursor-pointer"
            />
            <span>Não mostrar este aviso novamente</span>
          </label>

          {/* Ações diretas */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={installing}
              onClick={() => void handleInstallNow()}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#F26522] hover:bg-[#d95517] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{installing ? 'Instalando...' : 'Instalar Agora'}</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer transition-colors"
            >
              Agora não
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
