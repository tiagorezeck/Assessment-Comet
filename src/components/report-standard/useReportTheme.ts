import { useEffect, useState } from 'react';

export function getInitialIsDark(): boolean {
  try {
    if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) {
      return true;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('disc_theme') === 'dark';
    }
  } catch {
    // ignore
  }
  return false;
}

export function toggleGlobalReportTheme(): boolean {
  const nextDark = !document.documentElement.classList.contains('dark');
  try {
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('disc_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('disc_theme', 'light');
    }
    window.dispatchEvent(new Event('themechange'));
  } catch {
    // ignore
  }
  return nextDark;
}

export function useReportTheme() {
  const [isDark, setIsDark] = useState<boolean>(getInitialIsDark);

  useEffect(() => {
    const sync = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };

    sync();
    window.addEventListener('themechange', sync);

    let observer: MutationObserver | null = null;
    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      observer = new MutationObserver(sync);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }

    return () => {
      window.removeEventListener('themechange', sync);
      observer?.disconnect();
    };
  }, []);

  return {
    isDark,
    theme: (isDark ? 'dark' : 'light') as 'dark' | 'light',
    toggleTheme: toggleGlobalReportTheme,
  };
}
