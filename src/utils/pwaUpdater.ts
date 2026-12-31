import { useEffect, useState } from 'react';
import { emitCloudDataUpdated } from '../modules/database/memoryCloudStore';

export interface PWAUpdateState {
  currentVersion: string;
  iconVersion: string;
  latestVersion: string | null;
  updateAvailable: boolean;
  bannerDismissed: boolean;
  isChecking: boolean;
  isUpdating: boolean;
  lastCheckedAt: number | null;
  lastCheckMessage: string | null;
  isStandalone: boolean;
}

type Listener = () => void;

const CURRENT_APP_VERSION =
  typeof __COMET_APP_VERSION__ !== 'undefined' ? __COMET_APP_VERSION__ : 'dev';
const CURRENT_ICON_VERSION =
  typeof __COMET_ICON_VERSION__ !== 'undefined' ? __COMET_ICON_VERSION__ : '3';

const UPDATE_RELOAD_PARAM = '_comet_v';
const VERSION_CHECK_INTERVAL_MS = 3 * 60 * 1000;

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

let state: PWAUpdateState = {
  currentVersion: CURRENT_APP_VERSION,
  iconVersion: CURRENT_ICON_VERSION,
  latestVersion: null,
  updateAvailable: false,
  bannerDismissed: false,
  isChecking: false,
  isUpdating: false,
  lastCheckedAt: null,
  lastCheckMessage: null,
  isStandalone: detectStandalone(),
};

const listeners = new Set<Listener>();
let swRegistration: ServiceWorkerRegistration | null = null;
let updateSWFn: ((reloadPage?: boolean) => Promise<void>) | null = null;
let periodicTimer: number | null = null;
let listenersBound = false;
let notifiedVersionKey: string | null = null;

function notify(): void {
  listeners.forEach((fn) => fn());
}

function setState(patch: Partial<PWAUpdateState>): void {
  state = { ...state, ...patch };
  notify();
}

export function getPWAUpdateState(): PWAUpdateState {
  return state;
}

export function subscribePWAUpdateState(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePWAUpdateState(): PWAUpdateState {
  const [snapshot, setSnapshot] = useState<PWAUpdateState>(() => state);

  useEffect(() => {
    setSnapshot(state);
    return subscribePWAUpdateState(() => setSnapshot(state));
  }, []);

  return snapshot;
}

/**
 * Remove o parâmetro temporário usado no reload de atualização para manter a URL limpa.
 */
export function stripUpdateQueryParam(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has(UPDATE_RELOAD_PARAM)) {
      url.searchParams.delete(UPDATE_RELOAD_PARAM);
      const next = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState({}, '', next);
    }
  } catch {
    // ignore
  }
}

function markUpdateAvailable(options: {
  latestVersion?: string | null;
  iconVersion?: string | null;
  reason?: 'sw' | 'version' | 'icon';
}): void {
  const key = options.latestVersion || options.iconVersion || 'sw-waiting';
  const alreadyNotified = notifiedVersionKey === key && state.updateAvailable;
  notifiedVersionKey = key;

  setState({
    updateAvailable: true,
    latestVersion: options.latestVersion ?? state.latestVersion,
    bannerDismissed: alreadyNotified ? state.bannerDismissed : false,
    lastCheckMessage:
      options.reason === 'icon'
        ? 'Novos ícones e ajustes do app estão prontos para atualizar.'
        : 'Nova versão do Assessment COMET encontrada!',
  });

  if (!alreadyNotified) {
    emitCloudDataUpdated({
      source: 'app_update',
      message: 'Nova versão disponível! Atualize agora para aplicar todas as melhorias e o novo ícone.',
    });
  }
}

export function dismissUpdateBanner(): void {
  setState({ bannerDismissed: true });
}

export async function checkForAppUpdate(options?: { manual?: boolean }): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (!navigator.onLine) {
    if (options?.manual) {
      setState({
        lastCheckedAt: Date.now(),
        lastCheckMessage: 'Sem conexão com a internet para verificar atualizações agora.',
      });
    }
    return false;
  }

  setState({ isChecking: true });
  let foundUpdate = false;

  try {
    // 1. Verifica o Service Worker registrado
    if ('serviceWorker' in navigator) {
      const reg = swRegistration || (await navigator.serviceWorker.getRegistration().catch(() => null));
      if (reg) {
        swRegistration = reg;
        await reg.update().catch(() => {});
        if (reg.waiting) {
          foundUpdate = true;
          markUpdateAvailable({ reason: 'sw' });
        }
      }
    }

    // 2. Verifica /version.json direto da rede (ignora cache do SW e HTTP)
    const res = await fetch(`/version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });

    if (res.ok) {
      const data = (await res.json().catch(() => null)) as {
        version?: string;
        iconVersion?: string;
      } | null;

      const remoteVersion = typeof data?.version === 'string' ? data.version.trim() : '';
      const remoteIconVersion = typeof data?.iconVersion === 'string' ? data.iconVersion.trim() : '';

      const versionChanged =
        Boolean(remoteVersion) &&
        CURRENT_APP_VERSION !== 'dev' &&
        remoteVersion !== CURRENT_APP_VERSION;
      const iconChanged =
        Boolean(remoteIconVersion) && remoteIconVersion !== CURRENT_ICON_VERSION;

      if (versionChanged || iconChanged) {
        foundUpdate = true;
        markUpdateAvailable({
          latestVersion: remoteVersion || null,
          iconVersion: remoteIconVersion || null,
          reason: iconChanged ? 'icon' : 'version',
        });
      }
    }

    if (!foundUpdate && !state.updateAvailable) {
      setState({
        lastCheckedAt: Date.now(),
        lastCheckMessage: options?.manual
          ? 'Você já está usando a versão mais recente do aplicativo.'
          : state.lastCheckMessage,
      });
    } else {
      setState({ lastCheckedAt: Date.now() });
    }
  } catch {
    if (options?.manual) {
      setState({
        lastCheckedAt: Date.now(),
        lastCheckMessage: 'Não foi possível verificar agora. Tente novamente em instantes.',
      });
    }
  } finally {
    setState({ isChecking: false });
  }

  return foundUpdate || state.updateAvailable;
}

/**
 * Executa uma atualização completa e segura:
 * - Limpa todos os caches antigos (JS/CSS/HTML/manifest/ícones)
 * - Ativa o novo Service Worker e remove registros antigos para reinstalação limpa do SW
 * - Recarrega a aplicação com URL limpa mantendo login e dados do servidor intactos
 */
export async function applyFullAppUpdate(): Promise<void> {
  if (typeof window === 'undefined' || state.isUpdating) return;
  setState({ isUpdating: true, lastCheckMessage: 'Atualizando aplicativo e limpando cache...' });

  try {
    // 1. Limpa todos os caches do CacheStorage (remove bundle e ícones antigos)
    if ('caches' in window) {
      const cacheNames = await window.caches.keys().catch(() => []);
      await Promise.all(cacheNames.map((name) => window.caches.delete(name).catch(() => false)));
    }

    // 2. Pede para o SW em espera assumir e remove SWs antigos para re-registrar a versão nova
    if ('serviceWorker' in navigator) {
      if (swRegistration?.waiting) {
        try {
          swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
        } catch {
          // ignore
        }
      }
      if (updateSWFn) {
        try {
          await Promise.race([
            updateSWFn(false),
            new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
          ]);
        } catch {
          // ignore
        }
      }

      const registrations = await navigator.serviceWorker.getRegistrations().catch(() => []);
      await Promise.all(registrations.map((reg) => reg.unregister().catch(() => false)));
    }

    // 3. Recarrega buscando HTML, manifest e ícones novos direto do servidor
    const url = new URL(window.location.href);
    url.searchParams.set(UPDATE_RELOAD_PARAM, String(Date.now()));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

export function attachServiceWorkerHandlers(params: {
  updateSW: (reloadPage?: boolean) => Promise<void>;
  registration?: ServiceWorkerRegistration;
}): void {
  updateSWFn = params.updateSW;
  if (params.registration) {
    swRegistration = params.registration;
    if (params.registration.waiting) {
      markUpdateAvailable({ reason: 'sw' });
    }
  }
}

export function notifyServiceWorkerNeedRefresh(): void {
  markUpdateAvailable({ reason: 'sw' });
}

export function startPWAUpdateMonitor(): void {
  if (typeof window === 'undefined' || listenersBound) return;
  listenersBound = true;

  // Verifica logo após abrir o app
  window.setTimeout(() => {
    void checkForAppUpdate({ manual: false });
  }, 4000);

  // Verifica periodicamente enquanto o app estiver aberto
  if (periodicTimer === null) {
    periodicTimer = window.setInterval(() => {
      if (navigator.onLine) {
        void checkForAppUpdate({ manual: false });
      }
    }, VERSION_CHECK_INTERVAL_MS);
  }

  // Verifica imediatamente ao voltar para o app / desbloquear a tela
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      void checkForAppUpdate({ manual: false });
    }
  });

  window.addEventListener('online', () => {
    void checkForAppUpdate({ manual: false });
  });
}
