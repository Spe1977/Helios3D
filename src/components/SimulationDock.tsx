import React, {useEffect, useRef, useState} from 'react';
import {
  ChevronDown,
  ChevronUp,
  FastForward,
  Layers,
  Pause,
  Play,
  Rewind,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {Dictionary} from '../data/i18n';
import type {
  Language,
  ScaleMode,
  VisualOverlaySettings,
} from '../types/astronomy';
import {formatSimulationDate} from '../utils/astronomyMath';

interface SimulationDockProps {
  isPlaying: boolean;
  timeScaleDaysPerSec: number;
  timeDirection: 1 | -1;
  elapsedDays: number;
  scaleMode: ScaleMode;
  overlays: VisualOverlaySettings;
  isZenMode: boolean;
  language: Language;
  dict: Dictionary;
  onTogglePlay: () => void;
  onToggleDirection: () => void;
  onChangeSpeed: (daysPerSec: number) => void;
  onChangeScale: (mode: ScaleMode) => void;
  onToggleOverlay: (key: keyof VisualOverlaySettings) => void;
  onToggleZenMode: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
}

const SPEED_PRESETS = [1, 12, 30, 90] as const;

export const SimulationDock: React.FC<SimulationDockProps> = ({
  isPlaying,
  timeScaleDaysPerSec,
  timeDirection,
  elapsedDays,
  scaleMode,
  overlays,
  isZenMode,
  language,
  dict,
  onTogglePlay,
  onToggleDirection,
  onChangeSpeed,
  onChangeScale,
  onToggleOverlay,
  onToggleZenMode,
  onZoomIn,
  onZoomOut,
  onResetView,
}) => {
  const [mobileLayersOpen, setMobileLayersOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const formattedDate = formatSimulationDate(elapsedDays, language);

  // Close mobile/tablet controls popover on outside click or Zen mode activation
  useEffect(() => {
    if (isZenMode) {
      setMobileLayersOpen(false);
      return;
    }
    if (!mobileLayersOpen) return;

    const handleOutside = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setMobileLayersOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [mobileLayersOpen, isZenMode]);

  // Minimal floating restore chip when Cinema / Zen Mode is active
  if (isZenMode) {
    return (
      <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2">
        <button
          type="button"
          onClick={onToggleZenMode}
          aria-label={dict.zenModeShow}
          data-testid="zen-restore-btn"
          className="observatory-surface observatory-transition flex min-h-10 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400/60 hover:text-white whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <ChevronUp className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>{dict.zenModeShow}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={dict.speedLabel}
      data-testid="simulation-dock"
      className="observatory-surface fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-2 right-2 sm:bottom-3.5 sm:left-3.5 sm:right-3.5 z-[26] mx-auto flex max-w-[1220px] flex-nowrap items-center justify-between gap-1.5 rounded-xl px-2 py-1.5 sm:gap-2.5 sm:px-3 sm:py-2"
    >
      {/* Time Controls + Live Astronomical Date */}
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink">
        <button
          type="button"
          onClick={onToggleDirection}
          aria-label={timeDirection === 1 ? dict.reverseTime : dict.forwardTime}
          title={timeDirection === 1 ? dict.reverseTime : dict.forwardTime}
          className={`hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
            timeDirection === -1
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
              : 'border-slate-700/60 bg-[#0F1626] text-slate-300 hover:border-slate-500 hover:text-white'
          }`}
        >
          {timeDirection === -1 ? (
            <Rewind className="h-4 w-4" aria-hidden="true" />
          ) : (
            <FastForward className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? dict.pause : dict.play}
          className="flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-95 observatory-transition shadow-[0_0_16px_rgba(245,158,11,0.28)] focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 fill-current translate-x-[1px]" aria-hidden="true" />
          )}
        </button>

        <div className="ml-0.5 flex flex-col min-w-0">
          <span
            data-testid="sim-date"
            className="font-mono text-[11px] sm:text-xs font-semibold tabular-nums text-slate-50 whitespace-nowrap truncate"
          >
            {formattedDate}
          </span>
          <span className="font-mono text-[10px] tabular-nums text-slate-400 whitespace-nowrap">
            {timeDirection === -1 ? '−' : '+'}
            {timeScaleDaysPerSec.toFixed(timeScaleDaysPerSec < 1 ? 1 : 0)} {dict.daysPerSec}
          </span>
        </div>
      </div>

      {/* Desktop Speed Slider (double-click resets to 12 d/s) */}
      <div className="hidden md:flex items-center gap-2 min-w-[110px] max-w-[160px] flex-1">
        <input
          type="range"
          min={0.5}
          max={90}
          step={0.5}
          value={timeScaleDaysPerSec}
          onChange={(e) => onChangeSpeed(Number(e.target.value))}
          onDoubleClick={() => onChangeSpeed(12)}
          aria-label={dict.speedLabel}
          title={`${dict.speedLabel}: ${timeScaleDaysPerSec} ${dict.daysPerSec}`}
          className="helios-slider w-full"
        />
      </div>

      <span className="hidden lg:block h-5 w-px bg-slate-800 shrink-0" aria-hidden="true" />

      {/* Scale Mode Segmented Control */}
      <div
        className="hidden sm:flex items-center rounded-lg border border-slate-700/60 bg-[#070B14] p-0.5 shrink-0"
        role="group"
        aria-label="Scale mode"
      >
        <button
          type="button"
          onClick={() => onChangeScale('exploration')}
          aria-pressed={scaleMode === 'exploration'}
          className={`min-h-8 rounded-md px-2.5 py-1.5 text-xs font-medium observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
            scaleMode === 'exploration'
              ? 'bg-sky-500/22 text-sky-200 ring-1 ring-sky-400/35'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          {dict.scaleExploration}
        </button>
        <button
          type="button"
          onClick={() => onChangeScale('proportional')}
          aria-pressed={scaleMode === 'proportional'}
          className={`min-h-8 rounded-md px-2.5 py-1.5 text-xs font-medium observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
            scaleMode === 'proportional'
              ? 'bg-amber-500/22 text-amber-200 ring-1 ring-amber-400/35'
              : 'text-slate-400 hover:text-slate-100'
          }`}
        >
          {dict.scaleProportional}
        </button>
      </div>

      <span className="hidden lg:block h-5 w-px bg-slate-800 shrink-0" aria-hidden="true" />

      {/* Desktop Visual Overlay Toggles */}
      <div className="hidden lg:flex items-center gap-1 shrink-0" role="group" aria-label={dict.overlaysTitle}>
        {(
          [
            ['showOrbits', dict.toggleOrbits],
            ['showLabels', dict.toggleLabels],
            ['showBelts', dict.toggleBelts],
            ['showHabitableZone', dict.toggleHabitable],
            ['showMoons', dict.toggleMoons],
          ] as const
        ).map(([key, label]) => {
          const active = overlays[key];
          const isHab = key === 'showHabitableZone';
          return (
            <button
              key={key}
              type="button"
              onClick={() => onToggleOverlay(key)}
              aria-pressed={active}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                active
                  ? isHab
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/45'
                    : 'bg-[#172238] text-slate-100 ring-1 ring-slate-600/60'
                  : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Right Action Cluster: Zoom +/-, Mobile Controls/Layers Sheet, Reset View & Cinema/Zen Toggle */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <div className="flex items-center rounded-lg border border-slate-700/60 bg-[#0F1626] p-0.5">
          <button
            type="button"
            onClick={onZoomIn}
            aria-label={dict.zoomIn}
            title={dict.zoomIn}
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-md text-slate-200 hover:bg-slate-700/60 hover:text-white active:scale-95 observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <ZoomIn className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            aria-label={dict.zoomOut}
            title={dict.zoomOut}
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-md text-slate-200 hover:bg-slate-700/60 hover:text-white active:scale-95 observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <ZoomOut className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile / Tablet Controls & Layers Popover Trigger */}
        <div ref={popoverRef} className="relative flex items-center lg:hidden shrink-0">
          <button
            type="button"
            onClick={() => setMobileLayersOpen((v) => !v)}
            aria-expanded={mobileLayersOpen}
            aria-label={dict.controlsTitle}
            title={dict.controlsTitle}
            className={`flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-lg border observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
              mobileLayersOpen
                ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                : 'border-slate-700/60 bg-[#0F1626] text-slate-200 hover:text-white'
            }`}
          >
            <Layers className="h-4 w-4" aria-hidden="true" />
          </button>

          {mobileLayersOpen && (
            <div
              role="dialog"
              aria-label={dict.controlsTitle}
              data-testid="mobile-controls-popover"
              className="observatory-scroll fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-2 right-2 max-h-[calc(100dvh-8.75rem-env(safe-area-inset-bottom))] overflow-y-auto sm:absolute sm:bottom-12 sm:left-auto sm:right-0 sm:w-76 z-30 rounded-xl border border-slate-700/75 bg-[#090E1A]/98 p-3.5 text-slate-100 shadow-2xl backdrop-blur-xl space-y-3.5"
            >
              {/* Mobile Speed + Quick Presets + Reverse Time */}
              <div className="space-y-2 md:hidden">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                  <span className="font-medium">{dict.speedLabel}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono tabular-nums text-sky-300">
                      {timeDirection === -1 ? '−' : '+'}
                      {timeScaleDaysPerSec.toFixed(timeScaleDaysPerSec < 1 ? 1 : 0)} {dict.daysPerSec}
                    </span>
                    <button
                      type="button"
                      onClick={onToggleDirection}
                      aria-label={timeDirection === 1 ? dict.reverseTime : dict.forwardTime}
                      className={`sm:hidden flex h-9 min-w-9 items-center justify-center gap-1 rounded-md border px-2 text-[11px] font-medium ${
                        timeDirection === -1
                          ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                          : 'border-slate-700 bg-[#0F1626] text-slate-200'
                      }`}
                    >
                      {timeDirection === -1 ? (
                        <Rewind className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={90}
                  step={0.5}
                  value={timeScaleDaysPerSec}
                  onChange={(e) => onChangeSpeed(Number(e.target.value))}
                  aria-label={dict.speedLabel}
                  className="helios-slider w-full"
                />
                <div className="grid grid-cols-4 gap-1" role="group" aria-label={dict.speedPresetsLabel}>
                  {SPEED_PRESETS.map((preset) => {
                    const active = Math.abs(timeScaleDaysPerSec - preset) < 0.25;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => onChangeSpeed(preset)}
                        className={`min-h-9 rounded-md font-mono text-[11px] tabular-nums observatory-transition ${
                          active
                            ? 'bg-sky-500/22 text-sky-200 ring-1 ring-sky-400/45'
                            : 'bg-[#0F1626] text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        {preset} {dict.daysPerSec}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Scale Mode Toggle */}
              <div className="sm:hidden grid grid-cols-2 gap-1.5 rounded-lg border border-slate-700/60 bg-[#070B14] p-1">
                <button
                  type="button"
                  onClick={() => onChangeScale('exploration')}
                  aria-pressed={scaleMode === 'exploration'}
                  className={`min-h-9 rounded-md px-2 text-xs font-medium observatory-transition ${
                    scaleMode === 'exploration'
                      ? 'bg-sky-500/22 text-sky-200'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {dict.scaleExploration}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeScale('proportional')}
                  aria-pressed={scaleMode === 'proportional'}
                  className={`min-h-9 rounded-md px-2 text-xs font-medium observatory-transition ${
                    scaleMode === 'proportional'
                      ? 'bg-amber-500/22 text-amber-200'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {dict.scaleProportional}
                </button>
              </div>

              {/* Visual Overlay Toggles */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400">{dict.overlaysTitle}</div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['showOrbits', dict.toggleOrbits],
                      ['showLabels', dict.toggleLabels],
                      ['showBelts', dict.toggleBelts],
                      ['showHabitableZone', dict.toggleHabitable],
                      ['showMoons', dict.toggleMoons],
                    ] as const
                  ).map(([key, label]) => {
                    const active = overlays[key];
                    const isHab = key === 'showHabitableZone';
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onToggleOverlay(key)}
                        aria-pressed={active}
                        className={`min-h-9 rounded-md px-2.5 py-1.5 text-xs font-medium observatory-transition ${
                          active
                            ? isHab
                              ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50'
                              : 'bg-[#172238] text-slate-100 ring-1 ring-slate-600/60'
                            : 'bg-[#0F1626] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onResetView}
          aria-label={dict.resetView}
          title={dict.resetView}
          className="flex h-10 w-10 sm:h-9 sm:w-9 md:w-auto md:px-2.5 items-center justify-center gap-1.5 rounded-lg border border-slate-700/60 bg-[#0F1626] text-xs font-medium text-slate-200 hover:border-sky-400/60 hover:text-white active:scale-95 observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <RotateCcw className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-sky-400" aria-hidden="true" />
          <span className="hidden md:inline">{dict.resetView}</span>
        </button>

        {/* Desktop Cinema / Zen Mode Collapse Toggle */}
        <button
          type="button"
          onClick={onToggleZenMode}
          aria-label={dict.zenModeHide}
          title={dict.zenModeHide}
          data-testid="zen-hide-btn"
          className="hidden sm:flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/60 bg-[#0F1626] text-slate-400 hover:border-slate-500 hover:text-slate-100 observatory-transition shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
