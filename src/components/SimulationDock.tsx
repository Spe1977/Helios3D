import React, {useEffect, useRef, useState} from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Compass,
  FastForward,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Rewind,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {Dictionary} from '../data/i18n';
import {HISTORIC_SPACECRAFT} from '../data/spacecraftData';
import type {
  Language,
  ScaleMode,
  SpacecraftId,
  VisualOverlaySettings,
} from '../types/astronomy';
import {formatSimulationDate} from '../utils/astronomyMath';
import {
  ASTRONOMICAL_EPOCH_PRESETS,
  type AstronomicalEpochPresetId,
  dateToElapsedDays,
  elapsedDaysToUtcIsoDate,
  utcIsoDateToElapsedDays,
} from '../utils/ephemerisMath';

interface SimulationDockProps {
  isPlaying: boolean;
  timeScaleDaysPerSec: number;
  timeDirection: 1 | -1;
  elapsedDays: number;
  scaleMode: ScaleMode;
  overlays: VisualOverlaySettings;
  selectedSpacecraftId?: SpacecraftId | null;
  isZenMode: boolean;
  language: Language;
  dict: Dictionary;
  onTogglePlay: () => void;
  onToggleDirection: () => void;
  onChangeSpeed: (daysPerSec: number) => void;
  onChangeScale: (mode: ScaleMode) => void;
  onToggleOverlay: (key: keyof VisualOverlaySettings) => void;
  onSelectSpacecraft?: (id: SpacecraftId) => void;
  onJumpToEpoch: (elapsedDays: number) => void;
  onJumpToLiveNow: () => void;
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
  selectedSpacecraftId = null,
  isZenMode,
  language,
  dict,
  onTogglePlay,
  onToggleDirection,
  onChangeSpeed,
  onChangeScale,
  onToggleOverlay,
  onSelectSpacecraft,
  onJumpToEpoch,
  onJumpToLiveNow,
  onToggleZenMode,
  onZoomIn,
  onZoomOut,
  onResetView,
}) => {
  const [mobileLayersOpen, setMobileLayersOpen] = useState(false);
  const [epochPickerOpen, setEpochPickerOpen] = useState(false);
  const [astroMenuOpen, setAstroMenuOpen] = useState(false);
  const [dateInputValue, setDateInputValue] = useState(() =>
    elapsedDaysToUtcIsoDate(elapsedDays),
  );
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const mobileLayersTriggerRef = useRef<HTMLButtonElement | null>(null);
  const epochPopoverRef = useRef<HTMLDivElement | null>(null);
  const epochTriggerRef = useRef<HTMLButtonElement | null>(null);
  const astroPopoverRef = useRef<HTMLDivElement | null>(null);
  const astroTriggerRef = useRef<HTMLButtonElement | null>(null);
  const dateInputRef = useRef<HTMLInputElement | null>(null);
  const formattedDate = formatSimulationDate(elapsedDays, language);
  const liveUtcIsoDate = elapsedDaysToUtcIsoDate(elapsedDays);

  const astroOverlaySpecs: ReadonlyArray<{
    readonly key:
      | 'showAxialPoles'
      | 'showApsidesNodes'
      | 'showEclipticGrid'
      | 'showSpacecraft';
    readonly label: string;
    readonly desc: string;
    readonly testId: string;
  }> = [
    {
      key: 'showAxialPoles',
      label: dict.toggleAxialPoles,
      desc: dict.toggleAxialPolesDesc,
      testId: 'overlay-toggle-axial-poles',
    },
    {
      key: 'showApsidesNodes',
      label: dict.toggleApsidesNodes,
      desc: dict.toggleApsidesNodesDesc,
      testId: 'overlay-toggle-apsides-nodes',
    },
    {
      key: 'showEclipticGrid',
      label: dict.toggleEclipticGrid,
      desc: dict.toggleEclipticGridDesc,
      testId: 'overlay-toggle-ecliptic-grid',
    },
    {
      key: 'showSpacecraft',
      label: dict.toggleSpacecraft,
      desc: dict.toggleSpacecraftDesc,
      testId: 'overlay-toggle-spacecraft',
    },
  ];
  const activeAstroCount = astroOverlaySpecs.reduce(
    (count, item) => count + (overlays[item.key] ? 1 : 0),
    0,
  );

  const renderSpacecraftQuickGrid = (prefix: string, onAfterPick: () => void) => {
    if (!overlays.showSpacecraft || !onSelectSpacecraft) return null;
    return (
      <div className="space-y-1.5 border-t border-slate-800/80 pt-2">
        <div className="text-[11px] font-medium text-slate-400">
          {dict.spacecraftQuickSelectLabel}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {HISTORIC_SPACECRAFT.map((probe) => {
            const active = selectedSpacecraftId === probe.id;
            return (
              <button
                key={probe.id}
                type="button"
                data-testid={`${prefix}spacecraft-quick-btn-${probe.id}`}
                onClick={() => {
                  onSelectSpacecraft(probe.id);
                  onAfterPick();
                }}
                aria-pressed={active}
                className={`flex min-h-9 items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-[11px] font-semibold observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  active
                    ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                    : 'border-slate-800 bg-[#0F1626] text-slate-200 hover:border-slate-600 hover:text-white'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rotate-45 rounded-[1px]"
                  style={{backgroundColor: probe.accentColor}}
                  aria-hidden="true"
                />
                <span className="truncate">{probe.name[language]}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const epochPresetLabels: Record<AstronomicalEpochPresetId, string> = {
    j2000: dict.epochPresetJ2000,
    conjunction2020: dict.epochPresetConjunction2020,
    halley1986: dict.epochPresetHalley1986,
    halley2061: dict.epochPresetHalley2061,
  };

  // Sync displayed UTC date when simulation ticks unless the user is actively editing the input
  useEffect(() => {
    if (
      typeof document === 'undefined' ||
      document.activeElement !== dateInputRef.current
    ) {
      setDateInputValue(liveUtcIsoDate);
    }
  }, [liveUtcIsoDate]);

  // Close popovers on Zen mode activation
  useEffect(() => {
    if (isZenMode) {
      setMobileLayersOpen(false);
      setEpochPickerOpen(false);
      setAstroMenuOpen(false);
    }
  }, [isZenMode]);

  // Close mobile/tablet controls popover on outside click or Escape
  useEffect(() => {
    if (!mobileLayersOpen) return;

    const handleOutside = (e: PointerEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setMobileLayersOpen(false);
      }
    };
    const handleKeyCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setMobileLayersOpen(false);
        mobileLayersTriggerRef.current?.focus();
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKeyCapture, true);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKeyCapture, true);
    };
  }, [mobileLayersOpen]);

  // Close desktop astronomical overlays popover on outside click or Escape
  useEffect(() => {
    if (!astroMenuOpen) return;

    const handleOutside = (e: PointerEvent) => {
      if (astroPopoverRef.current && !astroPopoverRef.current.contains(e.target as Node)) {
        setAstroMenuOpen(false);
      }
    };
    const handleKeyCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setAstroMenuOpen(false);
        astroTriggerRef.current?.focus();
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKeyCapture, true);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKeyCapture, true);
    };
  }, [astroMenuOpen]);

  // Manage epoch picker focus, outside click, and Escape key handling
  useEffect(() => {
    if (!epochPickerOpen) return;

    setDateInputValue(elapsedDaysToUtcIsoDate(elapsedDays));
    const focusTimer = window.setTimeout(() => {
      dateInputRef.current?.focus();
    }, 0);

    const handleOutside = (e: PointerEvent) => {
      if (epochPopoverRef.current && !epochPopoverRef.current.contains(e.target as Node)) {
        setEpochPickerOpen(false);
      }
    };
    const handleKeyCapture = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setEpochPickerOpen(false);
        epochTriggerRef.current?.focus();
      }
    };

    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKeyCapture, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKeyCapture, true);
    };
  }, [epochPickerOpen]);

  const handleDateChange = (nextValue: string) => {
    setDateInputValue(nextValue);
    const parsedDays = utcIsoDateToElapsedDays(nextValue);
    if (parsedDays !== null) {
      onJumpToEpoch(parsedDays);
    }
  };

  const handleSelectPreset = (utcMs: number, isoDate: string) => {
    setDateInputValue(isoDate);
    onJumpToEpoch(dateToElapsedDays(utcMs));
  };

  const handleSelectLiveNow = () => {
    onJumpToLiveNow();
    setDateInputValue(elapsedDaysToUtcIsoDate(dateToElapsedDays(Date.now())));
  };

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
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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

        <div ref={epochPopoverRef} className="relative ml-0.5 flex items-center min-w-0">
          <button
            ref={epochTriggerRef}
            type="button"
            onClick={() => {
              setMobileLayersOpen(false);
              setAstroMenuOpen(false);
              setEpochPickerOpen((v) => !v);
            }}
            aria-expanded={epochPickerOpen}
            aria-haspopup="dialog"
            aria-controls="epoch-picker-popover"
            aria-label={`${dict.epochPickerLabel}: ${formattedDate}`}
            title={dict.epochPickerLabel}
            data-testid="epoch-picker-trigger"
            className={`flex min-h-10 sm:min-h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-left observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
              epochPickerOpen
                ? 'border-sky-400/60 bg-sky-500/15 text-white'
                : 'border-slate-700/50 bg-[#0F1626]/75 hover:border-slate-500/80 hover:bg-[#131C30]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
            <span className="flex flex-col shrink-0">
              <span
                data-testid="sim-date"
                className="font-mono text-[11px] sm:text-xs font-semibold tabular-nums text-slate-50 whitespace-nowrap"
              >
                {formattedDate}
              </span>
              <span className="font-mono text-[10px] tabular-nums text-slate-400 whitespace-nowrap">
                {timeDirection === -1 ? '−' : '+'}
                {timeScaleDaysPerSec.toFixed(timeScaleDaysPerSec < 1 ? 1 : 0)} {dict.daysPerSec}
              </span>
            </span>
          </button>

          {epochPickerOpen && (
            <div
              id="epoch-picker-popover"
              role="dialog"
              aria-labelledby="epoch-picker-title"
              data-testid="epoch-picker-popover"
              className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-2 right-2 sm:absolute sm:bottom-12 sm:left-0 sm:right-auto sm:w-72 z-30 rounded-xl border border-slate-700/75 bg-[#090E1A]/98 p-3.5 text-slate-100 shadow-2xl backdrop-blur-xl space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3
                  id="epoch-picker-title"
                  className="text-xs font-semibold tracking-wide text-slate-100"
                >
                  {dict.epochPickerTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEpochPickerOpen(false);
                    epochTriggerRef.current?.focus();
                  }}
                  aria-label={dict.close}
                  title={dict.close}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="helios-epoch-date-input"
                  className="block text-[11px] font-medium text-slate-300"
                >
                  {dict.epochDateLabel}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={dateInputRef}
                    id="helios-epoch-date-input"
                    type="date"
                    min="1800-01-01"
                    max="2200-12-31"
                    value={dateInputValue}
                    onChange={(e) => handleDateChange(e.target.value)}
                    data-testid="epoch-date-input"
                    className="min-h-9 flex-1 rounded-lg border border-slate-700/75 bg-[#0F1626] px-2.5 py-1 font-mono text-xs text-slate-100 [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-sky-400"
                  />
                  <button
                    type="button"
                    onClick={handleSelectLiveNow}
                    data-testid="epoch-live-btn"
                    className="min-h-9 shrink-0 rounded-lg border border-amber-400/50 bg-amber-500/18 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/28 observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    {dict.epochTodayLive}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-slate-400">
                  {dict.epochPresetsTitle}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {ASTRONOMICAL_EPOCH_PRESETS.map((preset) => {
                    const presetDays = dateToElapsedDays(preset.utcMs);
                    const isActive = Math.abs(elapsedDays - presetDays) < 2;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset.utcMs, preset.isoDate)}
                        aria-pressed={isActive}
                        data-testid={`epoch-preset-${preset.id}`}
                        className={`flex min-h-10 flex-col items-start justify-center rounded-lg border px-2.5 py-1.5 text-left observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          isActive
                            ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                            : 'border-slate-700/60 bg-[#0F1626] text-slate-200 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        <span className="text-[11px] font-semibold leading-tight">
                          {epochPresetLabels[preset.id]}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-slate-400">
                          {preset.isoDate}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Adaptive Astronomical Overlays Section (Epoch Popover) */}
              <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
                <div className="text-[11px] font-semibold text-slate-400">
                  {dict.astroOverlaysTitle}
                </div>
                <div className="space-y-1.5">
                  {astroOverlaySpecs.map((item) => {
                    const active = overlays[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onToggleOverlay(item.key)}
                        aria-pressed={active}
                        data-testid={`epoch-${item.testId}`}
                        className={`flex min-h-10 w-full items-start justify-between gap-2 rounded-lg border px-2.5 py-2 text-left observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          active
                            ? 'border-sky-400/55 bg-sky-500/15 text-slate-50'
                            : 'border-slate-800 bg-[#0F1626] text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold leading-tight">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">
                            {item.desc}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                            active
                              ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/45'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {active ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {renderSpacecraftQuickGrid('epoch-', () => setEpochPickerOpen(false))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Speed Slider (double-click resets to 12 d/s) */}
      <div className="hidden md:flex items-center gap-2 min-w-[68px] max-w-[116px] flex-1">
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

      <span className="hidden xl:block h-5 w-px bg-slate-800 shrink-0" aria-hidden="true" />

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

      <span className="hidden xl:block h-5 w-px bg-slate-800 shrink-0" aria-hidden="true" />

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
              className={`rounded-md px-2 xl:px-2.5 py-1.5 text-xs font-medium observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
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

        {/* Desktop Astronomical Overlays Popover Trigger */}
        <div ref={astroPopoverRef} className="relative ml-0.5 flex items-center">
          <button
            ref={astroTriggerRef}
            type="button"
            onClick={() => {
              setEpochPickerOpen(false);
              setMobileLayersOpen(false);
              setAstroMenuOpen((v) => !v);
            }}
            aria-expanded={astroMenuOpen}
            aria-haspopup="dialog"
            aria-controls="astro-overlays-popover"
            data-testid="astro-overlays-trigger"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
              astroMenuOpen || activeAstroCount > 0
                ? 'bg-[#172238] text-sky-200 ring-1 ring-sky-400/50'
                : 'text-slate-300 hover:bg-slate-800/40 hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
            <span>{dict.astroOverlaysTrigger}</span>
            {activeAstroCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-sky-500/25 px-1 font-mono text-[10px] font-bold tabular-nums text-sky-200">
                {activeAstroCount}
              </span>
            )}
          </button>

          {astroMenuOpen && (
            <div
              id="astro-overlays-popover"
              role="dialog"
              aria-labelledby="astro-overlays-title"
              data-testid="astro-overlays-popover"
              className="absolute bottom-12 right-0 w-76 z-30 rounded-xl border border-slate-700/75 bg-[#090E1A]/98 p-3.5 text-slate-100 shadow-2xl backdrop-blur-xl space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <h3
                  id="astro-overlays-title"
                  className="text-xs font-semibold tracking-wide text-slate-100"
                >
                  {dict.astroOverlaysTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setAstroMenuOpen(false);
                    astroTriggerRef.current?.focus();
                  }}
                  aria-label={dict.close}
                  title={dict.close}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-1.5">
                {astroOverlaySpecs.map((item) => {
                  const active = overlays[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => onToggleOverlay(item.key)}
                      aria-pressed={active}
                      data-testid={item.testId}
                      className={`flex min-h-10 w-full items-start justify-between gap-2.5 rounded-lg border px-2.5 py-2 text-left observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                        active
                          ? 'border-sky-400/55 bg-sky-500/15 text-slate-50'
                          : 'border-slate-800 bg-[#0F1626] text-slate-300 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold leading-tight">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">
                          {item.desc}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          active
                            ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/45'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {active ? 'ON' : 'OFF'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {renderSpacecraftQuickGrid('', () => setAstroMenuOpen(false))}
            </div>
          )}
        </div>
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
            ref={mobileLayersTriggerRef}
            type="button"
            onClick={() => {
              setEpochPickerOpen(false);
              setAstroMenuOpen(false);
              setMobileLayersOpen((v) => !v);
            }}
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

              {/* Adaptive Astronomical Overlays Section (Mobile / Tablet) */}
              <div className="space-y-1.5 border-t border-slate-800/80 pt-3">
                <div className="text-[11px] font-semibold text-slate-400">
                  {dict.astroOverlaysTitle}
                </div>
                <div className="space-y-1.5">
                  {astroOverlaySpecs.map((item) => {
                    const active = overlays[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onToggleOverlay(item.key)}
                        aria-pressed={active}
                        data-testid={`mobile-${item.testId}`}
                        className={`flex min-h-10 w-full items-start justify-between gap-2 rounded-lg border px-2.5 py-2 text-left observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400 ${
                          active
                            ? 'border-sky-400/55 bg-sky-500/15 text-slate-50'
                            : 'border-slate-800 bg-[#0F1626] text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold leading-tight">
                            {item.label}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-slate-400">
                            {item.desc}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                            active
                              ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/45'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {active ? 'ON' : 'OFF'}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {renderSpacecraftQuickGrid('mobile-', () => setMobileLayersOpen(false))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onResetView}
          aria-label={dict.resetView}
          title={dict.resetView}
          className="flex h-10 w-10 sm:h-9 sm:w-9 xl:w-auto xl:px-2.5 items-center justify-center gap-1.5 rounded-lg border border-slate-700/60 bg-[#0F1626] text-xs font-medium text-slate-200 hover:border-sky-400/60 hover:text-white active:scale-95 observatory-transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <RotateCcw className="h-4 w-4 sm:h-3.5 sm:w-3.5 text-sky-400" aria-hidden="true" />
          <span className="hidden xl:inline">{dict.resetView}</span>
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
