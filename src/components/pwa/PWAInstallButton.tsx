import React, { useState } from 'react';
import { Download, MonitorSmartphone, Share, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export interface PWAInstallButtonProps {
  variant?: 'navbar' | 'card' | 'compact';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'navbar',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold ${className}`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>App instalado neste dispositivo</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  // Na barra superior mostramos o botão quando instalável nativamente ou em iOS;
  // no modo card sempre exibimos para permitir instrução guiada em qualquer navegador.
  if (variant === 'navbar' && !isInstallable && !isIOS) {
    return null;
  }

  const label = isInstallable
    ? variant === 'compact'
      ? 'Instalar'
      : 'Instalar App'
    : isIOS
    ? variant === 'compact'
      ? 'Instalar'
      : 'Instalar no iPhone/iPad'
    : 'Instalar no dispositivo';

  const buttonClasses =
    variant === 'navbar'
      ? 'inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs'
      : variant === 'compact'
      ? 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900 text-indigo-700 dark:text-indigo-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap'
      : 'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F26522] hover:bg-[#d95517] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer shadow-sm';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${buttonClasses} ${className}`}
        title="Instalar Assessment COMET no celular ou notebook"
      >
        {isIOS && !isInstallable ? (
          <Share className="w-3.5 h-3.5 shrink-0" />
        ) : variant === 'card' ? (
          <MonitorSmartphone className="w-4 h-4 shrink-0" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" />
        )}
        <span className={variant === 'navbar' ? 'hidden sm:inline' : ''}>{label}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 print:hidden">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 shadow-2xl text-slate-800 dark:text-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {isIOS
                    ? 'Instalar no iPhone / iPad'
                    : 'Como instalar o Assessment COMET'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Tenha o app como ícone nativo no celular ou notebook.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
                <li>
                  No Safari, toque no botão <strong>Compartilhar</strong> na barra inferior.
                </li>
                <li>
                  Role as opções e toque em <strong>Adicionar à Tela de Início</strong>.
                </li>
                <li>
                  Confirme em <strong>Adicionar</strong> para abrir o COMET como aplicativo.
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
                <li>
                  No <strong>Chrome</strong> ou <strong>Edge</strong> (notebook/PC), clique no ícone de instalação na barra de endereço.
                </li>
                <li>
                  Ou abra o menu <strong>⋮</strong> do navegador e escolha <strong>Instalar Assessment COMET</strong> / <strong>Adicionar à tela inicial</strong>.
                </li>
                <li>
                  Dica: se estiver em uma prévia incorporada, abra o link do app em uma nova aba para o botão de instalação nativo aparecer automaticamente.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-2.5 text-xs font-extrabold cursor-pointer hover:opacity-90 transition-opacity"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};
