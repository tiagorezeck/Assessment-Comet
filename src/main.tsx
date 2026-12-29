import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { emitCloudDataUpdated } from './modules/database/memoryCloudStore';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let updateNotified = false;

  const notifyUpdateAvailable = () => {
    if (updateNotified) return;
    updateNotified = true;
    emitCloudDataUpdated({
      source: 'app_update',
      message: 'Nova versão disponível — será aplicada quando você sair e abrir o app novamente.',
    });
  };

  registerSW({
    immediate: true,
    onNeedRefresh() {
      notifyUpdateAvailable();
    },
    onRegisteredSW(_swUrl, registration) {
      if (!registration) return;
      // Verifica atualizações da aplicação periodicamente sem recarregar a tela ativa
      window.setInterval(() => {
        if (navigator.onLine) {
          void registration.update().catch(() => {});
        }
      }, 60_000 * 5);
    },
    onRegisterError(err) {
      console.warn('[PWA] Falha ao registrar Service Worker:', err);
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
