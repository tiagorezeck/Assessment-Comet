import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __COMET_DEFERRED_INSTALL_PROMPT__?: BeforeInstallPromptEvent | null;
  }
}

type Listener = () => void;

const listeners = new Set<Listener>();
let initialized = false;
let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedIsInstalled = false;
let sharedIsIOS = false;

function checkStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function notifyListeners(): void {
  listeners.forEach((fn) => fn());
}

function initPWAListeners(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  sharedIsInstalled = checkStandalone();
  const userAgent = window.navigator.userAgent.toLowerCase();
  sharedIsIOS = /iphone|ipad|ipod/.test(userAgent);

  // Recupera o evento capturado no <head> antes da montagem do React
  if (window.__COMET_DEFERRED_INSTALL_PROMPT__) {
    sharedDeferredPrompt = window.__COMET_DEFERRED_INSTALL_PROMPT__;
  }

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    const promptEvent = e as BeforeInstallPromptEvent;
    window.__COMET_DEFERRED_INSTALL_PROMPT__ = promptEvent;
    sharedDeferredPrompt = promptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    window.__COMET_DEFERRED_INSTALL_PROMPT__ = null;
    sharedDeferredPrompt = null;
    sharedIsInstalled = true;
    notifyListeners();
  });

  const mediaQuery = window.matchMedia('(display-mode: standalone)');
  const onDisplayModeChange = (e: MediaQueryListEvent) => {
    if (e.matches) {
      sharedIsInstalled = true;
      sharedDeferredPrompt = null;
      window.__COMET_DEFERRED_INSTALL_PROMPT__ = null;
      notifyListeners();
    }
  };
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', onDisplayModeChange);
  }
}

export async function triggerPWAInstall(): Promise<boolean> {
  initPWAListeners();
  const promptEvent = sharedDeferredPrompt || window.__COMET_DEFERRED_INSTALL_PROMPT__;
  if (!promptEvent) return false;

  // Limpa a referência após o uso, pois cada evento beforeinstallprompt só pode ser acionado uma vez
  sharedDeferredPrompt = null;
  window.__COMET_DEFERRED_INSTALL_PROMPT__ = null;
  notifyListeners();

  try {
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      sharedIsInstalled = true;
      notifyListeners();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function usePWAInstall() {
  initPWAListeners();

  const [, forceUpdate] = useState(0);

  useEffect(() => {
    initPWAListeners();
    const listener = () => forceUpdate((n) => n + 1);
    listeners.add(listener);
    // Sincroniza caso o evento tenha chegado entre o render e o effect
    if (window.__COMET_DEFERRED_INSTALL_PROMPT__ && !sharedDeferredPrompt) {
      sharedDeferredPrompt = window.__COMET_DEFERRED_INSTALL_PROMPT__;
      listener();
    }
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    isInstallable: Boolean(sharedDeferredPrompt) && !sharedIsInstalled,
    isInstalled: sharedIsInstalled,
    isIOS: sharedIsIOS,
    install: triggerPWAInstall,
  };
}
