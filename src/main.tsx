import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import {
  attachServiceWorkerHandlers,
  notifyServiceWorkerNeedRefresh,
  startPWAUpdateMonitor,
  stripUpdateQueryParam,
} from './utils/pwaUpdater';

if (typeof window !== 'undefined') {
  stripUpdateQueryParam();

  if ('serviceWorker' in navigator) {
    const updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        notifyServiceWorkerNeedRefresh();
      },
      onRegisteredSW(_swUrl, registration) {
        attachServiceWorkerHandlers({ updateSW, registration });
      },
      onRegisterError(err) {
        console.warn('[PWA] Falha ao registrar Service Worker:', err);
      },
    });

    attachServiceWorkerHandlers({ updateSW });
    startPWAUpdateMonitor();
  }
}

createRoot(document.getElementById('root')!).render(<App />);
