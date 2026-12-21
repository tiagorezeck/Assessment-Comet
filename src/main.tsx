import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { emitCloudDataUpdated } from './modules/database/memoryCloudStore';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloadingForUpdate = false;

  const notifyAndReload = (runUpdate?: () => Promise<void>) => {
    if (reloadingForUpdate) return;
    reloadingForUpdate = true;
    emitCloudDataUpdated({
      source: 'app_update',
      message: 'Nova atualização disponível — atualizando automaticamente...',
    });
    window.setTimeout(() => {
      if (runUpdate) {
        void runUpdate().finally(() => window.location.reload());
      } else {
        window.location.reload();
      }
    }, 1800);
  };

  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      notifyAndReload(() => updateSW(true));
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Verifica atualizações da aplicação periodicamente quando online
      window.setInterval(() => {
        if (navigator.onLine) {
          void registration.update().catch(() => {});
        }
      }, 60_000);
    },
    onRegisterError(err) {
      console.warn('[PWA] Falha ao registrar Service Worker:', err);
    },
  });

  if (hadController) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      notifyAndReload();
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
