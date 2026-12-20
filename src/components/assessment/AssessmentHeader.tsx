import React, { useEffect, useState } from 'react';
import { Moon, Sun, LogOut, Maximize2, Minimize2 } from 'lucide-react';
import { Timer } from '../Timer';
import { scrollPageToTop } from '../../utils/scrollTop';
import { CometBrandLogo } from '../CometBrandLogo';
import { memoryStore } from '../../modules/database/memoryCloudStore';

export interface AssessmentHeaderProps {
  testTitle: string;
  subtitle?: string;
  currentStep?: number;
  totalSteps?: number;
  maxSeconds?: number;
  secondsLeft?: number;
  timerActive?: boolean;
  onExit: () => void;
  isReportMode?: boolean;
  accentColor?: string;
  showSubBanner?: boolean;
  rightExtra?: React.ReactNode;
}

export const AssessmentHeader: React.FC<AssessmentHeaderProps> = ({
  testTitle,
  subtitle,
  currentStep = 0,
  totalSteps = 1,
  maxSeconds = 780,
  secondsLeft,
  timerActive = false,
  onExit,
  isReportMode = false,
  accentColor = '#10B981',
  showSubBanner = true,
  rightExtra,
}) => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const sync = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    const fsSync = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      scrollPageToTop();
    };
    window.addEventListener('themechange', sync);
    document.addEventListener('fullscreenchange', fsSync);
    return () => {
      window.removeEventListener('themechange', sync);
      document.removeEventListener('fullscreenchange', fsSync);
    };
  }, []);

  const toggleTheme = () => {
    const nextDark = !document.documentElement.classList.contains('dark');
    try {
      memoryStore.setItem('disc_theme', nextDark ? 'dark' : 'light');
      if (nextDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      setIsDark(nextDark);
      window.dispatchEvent(new CustomEvent('themechange'));
    } catch {
      // ignore
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    } finally {
      scrollPageToTop();
    }
  };

  const safeTotal = Math.max(1, totalSteps);
  const clampedDone = Math.min(safeTotal, Math.max(0, currentStep));
  const pct = Math.min(100, Math.round((clampedDone / safeTotal) * 100));
  const displayQuestion = Math.min(safeTotal, clampedDone + 1);

  return (
    <div className="print:hidden sticky top-0 z-40">
      <header className="bg-[#0E1E2B] dark:bg-slate-950 text-white shadow-md border-b border-slate-800/80">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center justify-between gap-3">
          {/* Left: System Logo + Test Name + Progress */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <CometBrandLogo
              variant="compact"
              tone="dark"
              className="h-8 sm:h-9 w-auto shrink-0"
            />
            <div className="h-7 w-px bg-white/15 hidden sm:block shrink-0" />
            <div className="min-w-0">
              <div
                className="text-xs sm:text-sm font-extrabold tracking-wide truncate"
                style={{ color: accentColor || '#34D399' }}
              >
                {testTitle}
              </div>
              {isReportMode ? (
                <div className="text-[11px] text-slate-300 truncate">
                  Relatório Psicométrico Individual
                </div>
              ) : (
                <div className="text-[11px] text-slate-300 truncate">
                  Questão <strong className="text-white">{displayQuestion}</strong> de{' '}
                  <strong className="text-white">{safeTotal}</strong> ·{' '}
                  <span className="text-emerald-300 font-bold">{pct}% Concluído</span>
                </div>
              )}
            </div>
          </div>

          {/* Right: Optional extra + Timer + Theme/Fullscreen + Sair */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {rightExtra}

            {!isReportMode && (
              <Timer
                started={timerActive}
                maxSeconds={maxSeconds}
                secondsLeft={secondsLeft}
              />
            )}

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-all cursor-pointer hidden sm:flex items-center justify-center"
              title={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
              aria-label={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white transition-all cursor-pointer hidden md:flex items-center justify-center"
              title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                scrollPageToTop();
                onExit();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white text-xs font-bold transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {/* Thin Bottom Progress Bar */}
        {!isReportMode && (
          <div className="w-full h-1 bg-slate-800/90">
            <div
              className="h-full bg-linear-to-r from-emerald-500 to-teal-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </header>

      {/* Sub-banner de Orientação Intuitiva */}
      {!isReportMode && showSubBanner && subtitle && (
        <div className="bg-slate-100 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 px-3 py-1 text-center text-[11px] text-slate-600 dark:text-slate-300 font-medium">
          🧭 <strong>Resposta por primeira intuição</strong> · {subtitle}
        </div>
      )}
    </div>
  );
};
