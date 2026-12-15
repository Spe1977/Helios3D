import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Rocket,
  X,
} from 'lucide-react';
import type {Dictionary} from '../data/i18n';
import {HISTORIC_SPACECRAFT} from '../data/spacecraftData';
import type {
  Language,
  SpacecraftDefinition,
  SpacecraftId,
  SpacecraftStatus,
} from '../types/astronomy';
import {formatLightTime, formatSimulationDate} from '../utils/astronomyMath';
import {julianDateToElapsedDays} from '../utils/ephemerisMath';
import {computeSpacecraftTelemetry} from '../utils/spacecraftMath';

interface SpacecraftInspectorPanelProps {
  spacecraft: SpacecraftDefinition;
  elapsedDays: number;
  language: Language;
  dict: Dictionary;
  isLimMode: boolean;
  onSelectSpacecraft: (id: SpacecraftId) => void;
  onJumpToEpoch: (elapsedDays: number) => void;
  onRecenter: () => void;
  onClose: () => void;
}

function formatNum(value: number, lang: Language, maxDigits = 2): string {
  return new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'en-US', {
    maximumFractionDigits: maxDigits,
  }).format(value);
}

function getStatusBadge(
  status: SpacecraftStatus,
  dict: Dictionary,
): {label: string; cls: string} {
  if (status === 'interstellar') {
    return {
      label: dict.spacecraftStatusInterstellar,
      cls: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
    };
  }
  if (status === 'active') {
    return {
      label: dict.spacecraftStatusActive,
      cls: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
    };
  }
  return {
    label: dict.spacecraftStatusPreLaunch,
    cls: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
  };
}

export const SpacecraftInspectorPanel: React.FC<SpacecraftInspectorPanelProps> = ({
  spacecraft,
  elapsedDays,
  language,
  dict,
  isLimMode,
  onSelectSpacecraft,
  onJumpToEpoch,
  onRecenter,
  onClose,
}) => {
  const [isMobileMinimized, setIsMobileMinimized] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsMobileMinimized(false);
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [spacecraft.id]);

  const telemetry = useMemo(
    () => computeSpacecraftTelemetry(spacecraft.id, elapsedDays),
    [spacecraft.id, elapsedDays],
  );
  const simDateLabel = formatSimulationDate(elapsedDays, language);
  const statusBadge = getStatusBadge(telemetry.status, dict);

  return (
    <aside
      aria-label={spacecraft.name[language]}
      data-testid="spacecraft-inspector-panel"
      data-minimized={isMobileMinimized ? 'true' : 'false'}
      className={`observatory-surface fixed z-25 flex flex-col overflow-hidden text-slate-100
        left-2 right-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] rounded-xl
        ${
          isMobileMinimized
            ? 'max-h-none'
            : 'max-h-[min(50dvh,calc(100dvh-11rem-env(safe-area-inset-bottom)))]'
        }
        sm:left-auto sm:top-[64px] sm:bottom-[72px] sm:right-2.5 sm:w-[348px] sm:max-h-none
        md:top-[68px] md:bottom-[86px] md:right-3.5 ${
          isLimMode ? 'md:w-[444px]' : 'md:w-[404px]'
        }`}
    >
      {/* Mobile portrait pull-bar */}
      <button
        type="button"
        onClick={() => setIsMobileMinimized((v) => !v)}
        aria-label={isMobileMinimized ? dict.expandPanel : dict.collapsePanel}
        className="flex sm:hidden w-full shrink-0 items-center justify-center py-3 group focus-visible:outline-2 focus-visible:outline-sky-400"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-10 rounded-full bg-slate-600/85 group-hover:bg-slate-400 transition-colors"
        />
      </button>

      {/* Header */}
      <div
        className={`flex items-start justify-between gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3.5 ${
          isMobileMinimized ? 'sm:border-b sm:border-slate-800/80' : 'border-b border-slate-800/80'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-2.5">
          <div
            className="mt-0.5 hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#050811]"
            aria-hidden="true"
          >
            <Rocket className="h-5 w-5" style={{color: spacecraft.accentColor}} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
              <span
                className="h-2.5 w-2.5 sm:hidden shrink-0 rounded-full"
                style={{backgroundColor: spacecraft.accentColor}}
                aria-hidden="true"
              />
              <span className="truncate">{dict.spacecraftPanelTitle}</span>
              <span
                data-testid="spacecraft-status"
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusBadge.cls}`}
              >
                {statusBadge.label}
              </span>
            </div>
            <h2
              className={`mt-0.5 font-display font-bold tracking-tight text-slate-50 truncate ${
                isLimMode ? 'text-2xl' : 'text-lg sm:text-xl'
              }`}
            >
              {spacecraft.name[language]}
            </h2>
            {!isMobileMinimized && (
              <p className="mt-0.5 text-xs text-slate-400 line-clamp-2">
                {spacecraft.subtitle[language]}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {telemetry.isLaunched && (
            <button
              type="button"
              onClick={onRecenter}
              aria-label={dict.recenterBody}
              title={dict.recenterBody}
              className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#0F1626] text-slate-300 hover:border-sky-400/50 hover:text-sky-300 observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMobileMinimized((v) => !v)}
            aria-label={isMobileMinimized ? dict.expandPanel : dict.collapsePanel}
            aria-expanded={!isMobileMinimized}
            className="flex sm:hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-700/60 bg-[#0F1626] text-slate-200 hover:text-white observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            {isMobileMinimized ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.close}
            className="flex h-9 w-9 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Quick switcher between the 4 probes */}
      <div
        className={`${
          isMobileMinimized ? 'hidden sm:grid' : 'grid'
        } shrink-0 grid-cols-2 sm:grid-cols-4 gap-1 border-b border-slate-800/80 bg-[#060A13] p-1.5`}
        role="group"
        aria-label={dict.spacecraftQuickSelectLabel}
      >
        {HISTORIC_SPACECRAFT.map((item) => {
          const active = item.id === spacecraft.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`spacecraft-switch-${item.id}`}
              onClick={() => onSelectSpacecraft(item.id)}
              aria-pressed={active}
              className={`min-h-9 rounded-lg px-2 py-1 text-[11px] font-semibold observatory-transition truncate focus-visible:outline-2 focus-visible:outline-sky-400 ${
                active
                  ? 'bg-[#121B2F] text-slate-50 ring-1 ring-sky-400/50'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
              }`}
            >
              {item.name[language]}
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div
        ref={scrollRef}
        className={`${
          isMobileMinimized ? 'hidden sm:block' : 'block'
        } observatory-scroll min-h-0 flex-1 overflow-y-auto px-3.5 py-3.5 sm:px-4 sm:py-4 space-y-4`}
      >
        <p className={`${isLimMode ? 'text-base' : 'text-sm'} leading-relaxed text-slate-200`}>
          {spacecraft.summary[language]}
        </p>

        {/* Agency & Launch Metadata */}
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-800 bg-[#080C16] p-3 text-xs">
          <div>
            <div className="text-[11px] text-slate-400">{dict.spacecraftAgencyLabel}</div>
            <div className="mt-0.5 font-semibold text-slate-100">{spacecraft.agency}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">{dict.spacecraftLaunchDateLabel}</div>
            <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-100">
              {spacecraft.launchIsoDate}
            </div>
          </div>
        </div>

        {/* Live Telemetry Card OR Pre-Launch Callout */}
        <section
          aria-label={dict.liveTelemetryTitle}
          data-testid="spacecraft-telemetry-section"
          className="rounded-lg border border-sky-400/25 bg-[#070D19] p-3 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
              <Activity className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{dict.liveTelemetryTitle}</span>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-sky-200">
              {simDateLabel}
            </span>
          </div>

          {!telemetry.isLaunched ? (
            <div className="space-y-2.5">
              <p className="text-xs leading-relaxed text-amber-200/90">
                {dict.spacecraftPreLaunchNote}
              </p>
              <button
                type="button"
                data-testid="spacecraft-jump-launch"
                onClick={() => onJumpToEpoch(julianDateToElapsedDays(spacecraft.launchJd))}
                className="flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-amber-400/45 bg-amber-500/18 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/28 observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {dict.spacecraftJumpToLaunch} ({spacecraft.launchIsoDate})
                </span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
              <div>
                <div className="text-[11px] text-slate-400">{dict.telemetrySunDistance}</div>
                <div
                  data-testid="spacecraft-sun-distance"
                  className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100"
                >
                  {formatNum(telemetry.distanceFromSunAU, language, 2)} AU
                </div>
                <div className="font-mono text-[10px] tabular-nums text-slate-400">
                  {formatNum(telemetry.distanceFromSunMillionKm, language, 1)} M km
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400">{dict.telemetryEarthDistance}</div>
                <div
                  data-testid="spacecraft-earth-distance"
                  className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100"
                >
                  {formatNum(telemetry.distanceFromEarthAU, language, 2)} AU
                </div>
                <div className="font-mono text-[10px] tabular-nums text-slate-400">
                  {formatNum(telemetry.distanceFromEarthMillionKm, language, 1)} M km
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400">{dict.telemetryEarthLightTime}</div>
                <div
                  data-testid="spacecraft-light-time"
                  className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-sky-200"
                >
                  {formatLightTime(telemetry.lightTimeFromEarthSeconds, language)}
                </div>
              </div>

              <div>
                <div className="text-[11px] text-slate-400">{dict.spacecraftSpeedLabel}</div>
                <div
                  data-testid="spacecraft-speed"
                  className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100"
                >
                  {formatNum(telemetry.speedKmS, language, 2)} km/s
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Interactive Historical Milestones Timeline */}
        <section className="space-y-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-200">
              {dict.spacecraftMilestonesTitle}
            </h3>
            <p className="text-[11px] text-slate-400">{dict.spacecraftMilestoneJumpHint}</p>
          </div>
          <div className="space-y-1.5">
            {spacecraft.milestones.map((m) => (
              <button
                key={m.id}
                type="button"
                data-testid={`spacecraft-milestone-${m.id}`}
                onClick={() => onJumpToEpoch(julianDateToElapsedDays(m.jd))}
                className="flex w-full items-start justify-between gap-2.5 rounded-lg border border-slate-800 bg-[#080C16] px-3 py-2 text-left hover:border-sky-400/55 hover:bg-[#0E1629] observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-slate-100 leading-snug">
                    {m.label[language]}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400 leading-snug">
                    {m.detail[language]}
                  </div>
                </div>
                <span className="shrink-0 rounded bg-[#131C31] px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-sky-300">
                  {m.isoDate}
                </span>
              </button>
            ))}
          </div>
        </section>

        <div className="border-t border-slate-800/90 pt-2 text-[11px] text-slate-400">
          {dict.spacecraftSourceLabel}:{' '}
          <span className="text-slate-300">{spacecraft.sourceCitation}</span>
        </div>
      </div>
    </aside>
  );
};
