import React from 'react';
import {Monitor, Sparkles} from 'lucide-react';
import type {Dictionary} from '../data/i18n';
import type {Language} from '../types/astronomy';
import {PWAInstallButton} from './PWAInstallButton';

export type WorkspaceMode = 'explore' | 'compare' | 'quiz';

interface TopBarProps {
  dict: Dictionary;
  language: Language;
  workspaceMode: WorkspaceMode;
  isLimMode: boolean;
  isZenMode: boolean;
  onSelectMode: (mode: WorkspaceMode) => void;
  onToggleLim: () => void;
  onToggleLanguage: () => void;
  onResetSystem: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  dict,
  language,
  workspaceMode,
  isLimMode,
  isZenMode,
  onSelectMode,
  onToggleLim,
  onToggleLanguage,
  onResetSystem,
}) => {
  return (
    <header
      className={`relative z-30 flex h-13 sm:h-14 w-full shrink-0 items-center justify-between gap-1.5 border-b border-slate-700/35 bg-[#070B14]/96 px-2.5 sm:gap-5 sm:px-5 lg:gap-8 lg:px-6 shadow-[inset_0_-1px_0_rgba(255,255,255,0.03)] observatory-transition ${
        isZenMode ? '-translate-y-full opacity-0 pointer-events-none absolute top-0 left-0 right-0' : 'translate-y-0 opacity-100'
      }`}
    >
      {/* Zone 1: Minimalist geometric solar emblem + single-line wordmark */}
      <button
        type="button"
        onClick={onResetSystem}
        className="group flex min-h-10 items-center gap-1.5 sm:gap-2.5 font-display text-[13px] min-[390px]:text-sm sm:text-[17px] font-bold tracking-tight text-slate-100 hover:text-amber-300 observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 rounded-md"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4.5 w-4.5 sm:h-5 sm:w-5 shrink-0 text-amber-400 group-hover:text-amber-300 transition-colors"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4.2" fill="currentColor" />
          <ellipse
            cx="12"
            cy="12"
            rx="10"
            ry="4.2"
            transform="rotate(-24 12 12)"
            stroke="#38BDF8"
            strokeWidth="1.4"
            strokeOpacity="0.85"
          />
          <circle cx="19.6" cy="8.4" r="1.5" fill="#7DD3FC" />
        </svg>
        <span>{dict.appTitle}</span>
      </button>

      {/* Zone 2: Clean single-line navigation links */}
      <nav
        aria-label={language === 'it' ? 'Navigazione principale' : 'Primary navigation'}
        className="flex items-center gap-2 min-[390px]:gap-3 sm:gap-7 min-w-0"
      >
        <button
          type="button"
          onClick={() => onSelectMode('explore')}
          className={`relative flex h-13 sm:h-14 items-center px-0.5 text-[11px] min-[390px]:text-xs sm:text-sm font-medium observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
            workspaceMode === 'explore'
              ? 'text-slate-50'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          {dict.navExplore}
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-sky-400 observatory-transition ${
              workspaceMode === 'explore' ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectMode('compare')}
          className={`relative flex h-13 sm:h-14 items-center px-0.5 text-[11px] min-[390px]:text-xs sm:text-sm font-medium observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
            workspaceMode === 'compare'
              ? 'text-slate-50'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          {dict.navCompare}
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-sky-400 observatory-transition ${
              workspaceMode === 'compare' ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelectMode('quiz')}
          className={`relative flex h-13 sm:h-14 items-center gap-1.5 px-0.5 text-[11px] min-[390px]:text-xs sm:text-sm font-medium observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
            workspaceMode === 'quiz'
              ? 'text-amber-300'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Sparkles className="hidden sm:inline-block h-3.5 w-3.5" aria-hidden="true" />
          {dict.navQuiz}
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-amber-400 observatory-transition ${
              workspaceMode === 'quiz' ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
            }`}
          />
        </button>

        <button
          type="button"
          onClick={onToggleLim}
          aria-pressed={isLimMode}
          className={`relative hidden sm:flex h-14 items-center gap-1.5 text-sm font-medium observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
            isLimMode
              ? 'text-emerald-300'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
          {isLimMode ? dict.navLimActive : dict.navLim}
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-emerald-400 observatory-transition ${
              isLimMode ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
            }`}
          />
        </button>
      </nav>

      {/* Zone 3: Crisp segmented Language switch & PWA Install action */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={language === 'it' ? 'IT EN — Switch to English' : 'IT EN — Passa a Italiano'}
          className="flex min-h-9 items-center rounded-lg border border-slate-700/60 bg-[#0D1424] p-0.5 font-mono text-[11px] font-semibold tracking-wide text-slate-400 hover:border-sky-400/50 observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <span
            className={`rounded-md px-1.5 py-1 transition-colors ${
              language === 'it' ? 'bg-sky-500/20 text-sky-200' : 'text-slate-400'
            }`}
          >
            IT
          </span>{' '}
          <span
            className={`rounded-md px-1.5 py-1 transition-colors ${
              language === 'en' ? 'bg-sky-500/20 text-sky-200' : 'text-slate-400'
            }`}
          >
            EN
          </span>
        </button>

        <PWAInstallButton dict={dict} />
      </div>
    </header>
  );
};
