import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Crosshair,
  Layers,
  Scale,
  X,
} from 'lucide-react';
import {getAtlasEntry} from '../data/atlasEncyclopedia';
import {BODY_BY_ID, SOLAR_SYSTEM_BODIES, getMoonsOf} from '../data/solarSystemData';
import type {Dictionary} from '../data/i18n';
import type {CelestialBody, Language} from '../types/astronomy';
import {
  calculatePlanetaryExperience,
  compareBodies,
  computeLiveBodyTelemetry,
  formatLightTime,
  formatSimulationDate,
} from '../utils/astronomyMath';
import {AtlasSection} from './AtlasSection';

export type InspectorTab = 'overview' | 'atlas' | 'experience' | 'compare';

interface BodyInspectorPanelProps {
  body: CelestialBody;
  activeTab: InspectorTab;
  compareTargetId: string;
  earthWeightKg: number;
  earthAgeYears: number;
  elapsedDays: number;
  language: Language;
  dict: Dictionary;
  isLimMode: boolean;
  onChangeTab: (tab: InspectorTab) => void;
  onSelectBody: (id: string) => void;
  onStepBody: (direction: 1 | -1) => void;
  onRecenterBody: () => void;
  onChangeCompareTarget: (id: string) => void;
  onChangeWeight: (kg: number) => void;
  onChangeAge: (years: number) => void;
  onClose: () => void;
}

function formatNumber(n: number, lang: Language, maxDigits = 1): string {
  return new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'en-US', {
    maximumFractionDigits: maxDigits,
  }).format(n);
}

function formatSignedTemp(tempC: number, lang: Language): string {
  const formatted = formatNumber(tempC, lang, 0);
  return tempC > 0 ? `+${formatted}` : formatted;
}

function formatOrbitalPeriod(days: number, lang: Language, dict: Dictionary): string {
  if (days === 0) return '—';
  const abs = Math.abs(days);
  const suffix = days < 0 ? ` (${dict.retrogradeOrbit})` : '';
  if (abs < 2) {
    return `${formatNumber(abs * 24, lang, 1)} ${dict.hoursUnit}${suffix}`;
  }
  if (abs < 600) {
    return `${formatNumber(abs, lang, 1)} ${dict.daysUnit}${suffix}`;
  }
  return `${formatNumber(abs / 365.256, lang, 1)} ${dict.yearsUnit}${suffix}`;
}

function formatRotationPeriod(hours: number, lang: Language, dict: Dictionary): string {
  if (hours === 0) return '—';
  const abs = Math.abs(hours);
  const suffix = hours < 0 ? ` (${dict.retrogradeSpin})` : '';
  if (abs < 48) {
    return `${formatNumber(abs, lang, 1)} ${dict.hoursUnit}${suffix}`;
  }
  return `${formatNumber(abs / 24, lang, 1)} ${dict.daysUnit}${suffix}`;
}

function formatTripDuration(days: number, lang: Language, dict: Dictionary): string {
  if (days <= 0.01) return '0';
  if (days < 2) {
    return `${formatNumber(days * 24, lang, 1)} ${dict.hoursUnit}`;
  }
  if (days < 400) {
    return `${formatNumber(days, lang, 0)} ${dict.daysUnit}`;
  }
  return `${formatNumber(days / 365.256, lang, 1)} ${dict.yearsUnit}`;
}

export const BodyInspectorPanel: React.FC<BodyInspectorPanelProps> = ({
  body,
  activeTab,
  compareTargetId,
  earthWeightKg,
  earthAgeYears,
  elapsedDays,
  language,
  dict,
  isLimMode,
  onChangeTab,
  onSelectBody,
  onStepBody,
  onRecenterBody,
  onChangeCompareTarget,
  onChangeWeight,
  onChangeAge,
  onClose,
}) => {
  const [isMobileMinimized, setIsMobileMinimized] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Re-expand mobile sheet and reset scroll to top when switching celestial body or tab
  useEffect(() => {
    setIsMobileMinimized(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [body.id, activeTab]);

  const parentBody = body.parentId ? BODY_BY_ID.get(body.parentId) ?? null : null;
  const childMoons = getMoonsOf(body.id);
  const compareTarget =
    BODY_BY_ID.get(compareTargetId) ??
    BODY_BY_ID.get(body.id === 'earth' ? 'jupiter' : 'earth')!;

  const atlasEntry = getAtlasEntry(body.id);
  const compareTargetAtlas = getAtlasEntry(compareTarget.id);

  const telemetry = useMemo(
    () => computeLiveBodyTelemetry(body, elapsedDays),
    [body, elapsedDays],
  );
  const experience = useMemo(
    () => calculatePlanetaryExperience(body, earthWeightKg, earthAgeYears, elapsedDays),
    [body, earthWeightKg, earthAgeYears, elapsedDays],
  );
  const comparison = useMemo(
    () => compareBodies(body, compareTarget),
    [body, compareTarget],
  );
  const simDateLabel = formatSimulationDate(elapsedDays, language);

  // Visual proportional diameters for SVG comparison (clamped so small bodies remain visible)
  const maxD = Math.max(body.diameterKm, compareTarget.diameterKm);
  const primarySvgR = Math.max(6, Math.round((body.diameterKm / maxD) * 44));
  const secondarySvgR = Math.max(6, Math.round((compareTarget.diameterKm / maxD) * 44));

  return (
    <aside
      aria-label={body.name[language]}
      data-testid="inspector-panel"
      data-minimized={isMobileMinimized ? 'true' : 'false'}
      className={`observatory-surface fixed z-25 flex flex-col overflow-hidden text-slate-100
        left-2 right-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] rounded-xl
        ${
          isMobileMinimized
            ? 'max-h-none'
            : 'max-h-[min(48dvh,calc(100dvh-11rem-env(safe-area-inset-bottom)))]'
        }
        sm:left-auto sm:top-[64px] sm:bottom-[72px] sm:right-2.5 sm:w-[348px] sm:max-h-none
        md:top-[68px] md:bottom-[86px] md:right-3.5 ${
          isLimMode ? 'md:w-[444px]' : 'md:w-[404px]'
        }`}
    >
      {/* Mobile portrait pull-bar affordance with comfortable thumb hit zone */}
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

      {/* Header with Stylized Miniature World Preview + Prev/Next & Recenter Controls */}
      <div
        className={`flex items-start justify-between gap-2.5 px-3.5 py-2.5 sm:px-4 sm:py-3.5 ${
          isMobileMinimized ? 'sm:border-b sm:border-slate-800/80' : 'border-b border-slate-800/80'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {/* Stylized 3D-shaded planetary emblem */}
          <div
            className="relative mt-0.5 hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#050811]"
            aria-hidden="true"
          >
            {body.hasRings && (
              <span
                className="absolute h-3 w-9 rounded-full border -rotate-18 opacity-75"
                style={{borderColor: body.ringConfig?.colorHex ?? '#E2C99A'}}
              />
            )}
            <span
              className={`h-6 w-6 rounded-full ring-1 ring-white/20 ${
                body.category === 'star' ? 'shadow-[0_0_14px_rgba(251,191,36,0.75)]' : ''
              }`}
              style={{
                background: `radial-gradient(circle at 30% 28%, ${body.visual.accentColor}, ${body.visual.baseColor} 62%, ${body.visual.secondaryColor})`,
              }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span
                className="h-2.5 w-2.5 sm:hidden shrink-0 rounded-full ring-1 ring-white/25"
                style={{backgroundColor: body.visual.baseColor}}
                aria-hidden="true"
              />
              <span className="truncate">{dict.categoryLabels[body.category]}</span>
              {parentBody && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onSelectBody(parentBody.id)}
                    className="text-sky-400 hover:text-sky-300 underline-offset-2 hover:underline truncate"
                  >
                    {parentBody.name[language]}
                  </button>
                </>
              )}
            </div>
            <h2
              className={`mt-0.5 font-display font-bold tracking-tight text-slate-50 truncate ${
                isLimMode ? 'text-2xl' : 'text-lg sm:text-xl'
              }`}
            >
              {body.name[language]}
            </h2>
            {!isMobileMinimized && (
              <p className="mt-0.5 text-xs text-slate-400 line-clamp-2">{body.subtitle[language]}</p>
            )}
          </div>
        </div>

        {/* Precision Quick Controls: Prev / Next / Recenter / Mobile Minimize / Close */}
        <div className="flex items-center gap-1 shrink-0">
          <div className="hidden sm:flex items-center rounded-lg border border-slate-800 bg-[#070B14] p-0.5">
            <button
              type="button"
              onClick={() => onStepBody(-1)}
              aria-label={dict.prevBody}
              title={dict.prevBody}
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onStepBody(1)}
              aria-label={dict.nextBody}
              title={dict.nextBody}
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={onRecenterBody}
            aria-label={dict.recenterBody}
            title={dict.recenterBody}
            className="flex h-9 w-9 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#0F1626] text-slate-300 hover:border-sky-400/50 hover:text-sky-300 observatory-transition focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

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

      {/* 4-Tab Segmented Switch */}
      <div
        role="tablist"
        aria-label={body.name[language]}
        className={`${
          isMobileMinimized ? 'hidden sm:grid' : 'grid'
        } shrink-0 grid-cols-4 gap-1 border-b border-slate-800/80 bg-[#060A13] p-1.5`}
      >
        {(
          [
            ['overview', dict.tabOverview, BookOpen],
            ['atlas', dict.tabAtlas, Layers],
            ['experience', dict.tabExperience, Calculator],
            ['compare', dict.tabCompare, Scale],
          ] as const
        ).map(([tabKey, label, Icon]) => {
          const active = activeTab === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(tabKey)}
              className={`flex min-h-10 sm:min-h-9 items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] sm:text-xs font-semibold observatory-transition whitespace-nowrap focus-visible:outline-2 focus-visible:outline-sky-400 ${
                active
                  ? 'bg-[#121B2F] text-sky-200 ring-1 ring-sky-400/45 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon className="hidden md:inline-block h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Content */}
      <div
        ref={scrollContainerRef}
        className={`${
          isMobileMinimized ? 'hidden sm:block' : 'block'
        } observatory-scroll min-h-0 flex-1 overflow-y-auto px-3.5 py-3.5 sm:px-4 sm:py-4 space-y-5`}
      >
        {activeTab === 'overview' && (
          <>
            <p className={`${isLimMode ? 'text-base' : 'text-sm'} leading-relaxed text-slate-200`}>
              {body.summary[language]}
            </p>

            {/* Live Ephemeris Telemetry Card */}
            <section
              aria-label={dict.liveTelemetryTitle}
              data-testid="live-telemetry-section"
              className="rounded-lg border border-sky-400/25 bg-[#070D19] p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                  <Activity className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{dict.liveTelemetryTitle}</span>
                </div>
                <span
                  data-testid="telemetry-sim-date"
                  className="font-mono text-[11px] tabular-nums text-sky-200"
                >
                  {simDateLabel}
                </span>
              </div>

              {telemetry.inheritsHostState && parentBody && (
                <p className="text-[11px] text-slate-400">
                  {dict.telemetryHostReference}{' '}
                  <span className="font-medium text-slate-300">{parentBody.name[language]}</span>
                </p>
              )}

              <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                <div>
                  <div className="text-[11px] text-slate-400">{dict.telemetrySunDistance}</div>
                  <div
                    data-testid="telemetry-sun-distance"
                    className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100"
                  >
                    {body.category === 'star'
                      ? '0 AU'
                      : `${formatNumber(telemetry.distanceFromSunAU, language, 2)} AU`}
                  </div>
                  <div className="font-mono text-[10px] tabular-nums text-slate-400">
                    {body.category === 'star'
                      ? '0 M km'
                      : `${formatNumber(telemetry.distanceFromSunMillionKm, language, 1)} M km`}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400">{dict.telemetryEarthDistance}</div>
                  <div
                    data-testid="telemetry-earth-distance"
                    className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100"
                  >
                    {body.id === 'earth'
                      ? '0 AU'
                      : body.id === 'moon'
                        ? `${formatNumber(body.semiMajorAxisKm, language, 0)} km`
                        : `${formatNumber(telemetry.distanceFromEarthAU, language, 2)} AU`}
                  </div>
                  <div className="font-mono text-[10px] tabular-nums text-slate-400">
                    {body.id === 'earth'
                      ? '0 M km'
                      : body.id === 'moon'
                        ? `${formatNumber(telemetry.distanceFromEarthAU, language, 4)} AU`
                        : `${formatNumber(telemetry.distanceFromEarthMillionKm, language, 1)} M km`}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400">{dict.telemetryEarthLightTime}</div>
                  <div
                    data-testid="telemetry-earth-light-time"
                    className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-sky-200"
                  >
                    {formatLightTime(telemetry.lightTimeFromEarthSeconds, language)}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400">{dict.telemetryOrbitalSpeed}</div>
                  <div
                    data-testid="telemetry-orbital-speed"
                    className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100"
                  >
                    {telemetry.orbitalSpeedKmS === null
                      ? '—'
                      : `${formatNumber(telemetry.orbitalSpeedKmS, language, 2)} km/s`}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400">{dict.telemetryTrueAnomaly}</div>
                  <div
                    data-testid="telemetry-true-anomaly"
                    className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-200"
                  >
                    {telemetry.trueAnomalyDeg === null
                      ? '—'
                      : `${formatNumber(telemetry.trueAnomalyDeg, language, 1)}°`}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-400">{dict.telemetrySunLightTime}</div>
                  <div
                    data-testid="telemetry-sun-light-time"
                    className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-200"
                  >
                    {formatLightTime(telemetry.lightTimeFromSunSeconds, language)}
                  </div>
                </div>
              </div>
            </section>

            {/* Verified Physical & Orbital Metrics Grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-slate-800 py-3.5">
              <div>
                <div className="text-[11px] text-slate-400">{dict.diameter}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-100">
                  {formatNumber(body.diameterKm, language, 0)}{' '}
                  <span className="text-xs font-normal text-slate-400">km</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{dict.gravity}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-100">
                  {formatNumber(body.gravityMs2, language, body.gravityMs2 < 0.1 ? 4 : 2)}{' '}
                  <span className="text-xs font-normal text-slate-400">m/s²</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{dict.meanTemp}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-100">
                  {formatSignedTemp(body.meanTempC, language)}{' '}
                  <span className="text-xs font-normal text-slate-400">°C</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{dict.distanceSun}</div>
                <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-100">
                  {body.category === 'star'
                    ? '0'
                    : `${formatNumber(body.distanceFromSunAU, language, 2)} AU`}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{dict.dayLength}</div>
                <div className="mt-0.5 font-mono text-xs font-medium tabular-nums text-slate-200">
                  {formatRotationPeriod(body.rotationPeriodHours, language, dict)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{dict.yearLength}</div>
                <div className="mt-0.5 font-mono text-xs font-medium tabular-nums text-slate-200">
                  {formatOrbitalPeriod(body.orbitalPeriodDays, language, dict)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{dict.axialTilt}</div>
                <div className="mt-0.5 font-mono text-xs font-medium tabular-nums text-slate-200">
                  {formatNumber(body.axialTiltDeg, language, 1)}°
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">{dict.moonsCount}</div>
                <div className="mt-0.5 font-mono text-xs font-medium tabular-nums text-slate-200">
                  {body.confirmedMoonsLabel}
                </div>
              </div>
            </div>

            {/* Featured Moons Quick Navigation */}
            {childMoons.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-300">
                  {dict.featuredMoonsTitle}
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {childMoons.map((moon) => (
                    <button
                      key={moon.id}
                      type="button"
                      onClick={() => onSelectBody(moon.id)}
                      className="flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-slate-700/70 bg-[#131B2E] px-3 py-1.5 text-xs font-medium text-slate-100 hover:border-sky-400/70 hover:text-sky-200 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{backgroundColor: moon.visual.baseColor}}
                        aria-hidden="true"
                      />
                      <span>{moon.name[language]}</span>
                      <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Composition */}
            <div>
              <h3 className="text-xs font-semibold text-slate-300">
                {dict.compositionTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {body.composition[language]}
              </p>
            </div>

            {/* Science Highlights / Fun Facts */}
            <div>
              <h3 className="text-xs font-semibold text-slate-300">
                {dict.funFactsTitle}
              </h3>
              <ul className="mt-2 space-y-2 text-xs leading-relaxed text-slate-200">
                {body.funFacts.map((fact, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-mono text-amber-400 shrink-0">0{idx + 1}.</span>
                    <span>{fact[language]}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Historical Space Mission & NASA/JPL/IAU Citation */}
            <div className="rounded-lg border border-slate-800 bg-[#080C16] p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{dict.missionTitle}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                {body.missionHighlight[language]}
              </p>
              {atlasEntry && (
                <button
                  type="button"
                  onClick={() => onChangeTab('atlas')}
                  className="flex min-h-9 w-full items-center justify-between rounded-lg border border-sky-400/35 bg-[#131B2E] px-3 py-2 text-xs font-semibold text-sky-300 hover:border-sky-400/70 hover:text-sky-200 transition-colors focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <span>{dict.openAtlasCta}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              )}
              <div className="pt-1 border-t border-slate-800/90 text-[11px] text-slate-400">
                {dict.sourceLabel}: <span className="text-slate-300">{body.sourceCitation}</span>
              </div>
            </div>
          </>
        )}

        {activeTab === 'atlas' && atlasEntry && (
          <AtlasSection
            body={body}
            atlas={atlasEntry}
            language={language}
            dict={dict}
            isLimMode={isLimMode}
          />
        )}

        {activeTab === 'experience' && (
          <div className="space-y-5">
            <p className="text-xs leading-relaxed text-slate-300">
              {dict.experienceIntro}
            </p>

            {/* User Weight & Age Inputs */}
            <div className="space-y-4 rounded-lg border border-slate-800 bg-[#080C16] p-3.5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="earth-weight-input" className="text-slate-300 font-medium">
                    {dict.yourWeightLabel}
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-sky-300">
                    {earthWeightKg} kg
                  </span>
                </div>
                <input
                  id="earth-weight-input"
                  type="range"
                  min={25}
                  max={130}
                  step={1}
                  value={earthWeightKg}
                  onChange={(e) => onChangeWeight(Number(e.target.value))}
                  className="helios-slider mt-2 w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="earth-age-input" className="text-slate-300 font-medium">
                    {dict.yourAgeLabel}
                  </label>
                  <span className="font-mono font-semibold tabular-nums text-sky-300">
                    {earthAgeYears} {dict.yearsUnit}
                  </span>
                </div>
                <input
                  id="earth-age-input"
                  type="range"
                  min={6}
                  max={90}
                  step={1}
                  value={earthAgeYears}
                  onChange={(e) => onChangeAge(Number(e.target.value))}
                  className="helios-slider mt-2 w-full"
                />
              </div>
            </div>

            {/* Computed Results */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-800 bg-[#131B2E]/65 p-3">
                <div className="text-[11px] text-slate-400">{dict.weightHereLabel}</div>
                <div
                  data-testid="calc-weight-result"
                  className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-300"
                >
                  {formatNumber(
                    experience.weightKg,
                    language,
                    experience.weightKg < 1 ? 3 : 1,
                  )}{' '}
                  <span className="text-xs font-normal text-slate-400">kg</span>
                </div>
                <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-400">
                  ×{formatNumber(experience.weightRatio, language, 2)} g
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#131B2E]/65 p-3">
                <div className="text-[11px] text-slate-400">{dict.ageHereLabel}</div>
                <div
                  data-testid="calc-age-result"
                  className="mt-1 font-mono text-xl font-bold tabular-nums text-sky-300"
                >
                  {experience.ageLocalYears === null
                    ? '—'
                    : formatNumber(
                        experience.ageLocalYears,
                        language,
                        experience.ageLocalYears < 1 ? 3 : 1,
                      )}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {experience.ageLocalYears === null
                    ? dict.notApplicableStar
                    : dict.yearsUnit}
                </div>
              </div>
            </div>

            {/* Light & Spacecraft Travel Times (Instantaneous Real Earth–Body Distance) */}
            <div className="space-y-2.5 border-t border-slate-800 pt-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{dict.experienceCurrentDistance}</span>
                <span
                  data-testid="calc-earth-distance"
                  className="font-mono font-semibold tabular-nums text-sky-200"
                >
                  {body.id === 'earth'
                    ? '0 km'
                    : body.id === 'moon'
                      ? `${formatNumber(body.semiMajorAxisKm, language, 0)} km`
                      : `${formatNumber(telemetry.distanceFromEarthAU, language, 2)} AU (${formatNumber(telemetry.distanceFromEarthMillionKm, language, 1)} M km)`}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{dict.telemetryEarthLightTime}</span>
                <span
                  data-testid="calc-light-time"
                  className="font-mono font-semibold tabular-nums text-slate-100"
                >
                  {formatLightTime(experience.lightTimeSeconds, language)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{dict.probeTripLabel}</span>
                <span
                  data-testid="calc-probe-trip"
                  className="font-mono font-semibold tabular-nums text-slate-100"
                >
                  {body.id === 'earth'
                    ? '0'
                    : formatTripDuration(experience.probeFlightDays, language, dict)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{dict.jetTripLabel}</span>
                <span
                  data-testid="calc-jet-trip"
                  className="font-mono font-semibold tabular-nums text-slate-100"
                >
                  {body.id === 'earth'
                    ? '0'
                    : formatTripDuration(experience.jetFlightHours / 24, language, dict)}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'compare' && (
          <div className="space-y-4">
            {/* Compare Target Dropdown */}
            <div>
              <label
                htmlFor="compare-body-select"
                className="block text-xs font-medium text-slate-300"
              >
                {dict.compareSelectLabel}
              </label>
              <select
                id="compare-body-select"
                value={compareTarget.id}
                onChange={(e) => onChangeCompareTarget(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#131B2E] px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
              >
                {SOLAR_SYSTEM_BODIES.filter((candidate) => candidate.id !== body.id).map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name[language]} ({dict.categoryLabels[candidate.category]})
                  </option>
                ))}
              </select>
            </div>

            {/* Proportional SVG Visual Comparison */}
            <div className="rounded-lg border border-slate-800/90 bg-[#060A14] p-3.5">
              <div className="text-[11px] text-slate-400">{dict.compareVisualTitle}</div>
              <svg
                viewBox="0 0 300 120"
                className="mt-2 h-28 w-full"
                role="img"
                aria-label={`${body.name[language]} vs ${compareTarget.name[language]}`}
              >
                <defs>
                  <radialGradient id={`cmp-a-${body.id}`} cx="32%" cy="28%" r="72%">
                    <stop offset="0%" stopColor={body.visual.accentColor} />
                    <stop offset="60%" stopColor={body.visual.baseColor} />
                    <stop offset="100%" stopColor={body.visual.secondaryColor} />
                  </radialGradient>
                  <radialGradient id={`cmp-b-${compareTarget.id}`} cx="32%" cy="28%" r="72%">
                    <stop offset="0%" stopColor={compareTarget.visual.accentColor} />
                    <stop offset="60%" stopColor={compareTarget.visual.baseColor} />
                    <stop offset="100%" stopColor={compareTarget.visual.secondaryColor} />
                  </radialGradient>
                </defs>

                {/* Subtle horizontal baseline axis */}
                <line
                  x1="22"
                  y1="54"
                  x2="278"
                  y2="54"
                  stroke="#1E293B"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />

                {body.hasRings && (
                  <ellipse
                    cx="82"
                    cy="54"
                    rx={Math.min(62, primarySvgR * 1.65)}
                    ry={Math.max(4, primarySvgR * 0.34)}
                    transform="rotate(-14 82 54)"
                    fill="none"
                    stroke={body.ringConfig?.colorHex ?? '#E2C99A'}
                    strokeWidth="2.4"
                    strokeOpacity="0.65"
                  />
                )}
                <circle
                  cx="82"
                  cy="54"
                  r={primarySvgR}
                  fill={`url(#cmp-a-${body.id})`}
                  stroke="#38BDF8"
                  strokeWidth="1.4"
                />

                {compareTarget.hasRings && (
                  <ellipse
                    cx="218"
                    cy="54"
                    rx={Math.min(62, secondarySvgR * 1.65)}
                    ry={Math.max(4, secondarySvgR * 0.34)}
                    transform="rotate(-14 218 54)"
                    fill="none"
                    stroke={compareTarget.ringConfig?.colorHex ?? '#E2C99A'}
                    strokeWidth="2.2"
                    strokeOpacity="0.6"
                  />
                )}
                <circle
                  cx="218"
                  cy="54"
                  r={secondarySvgR}
                  fill={`url(#cmp-b-${compareTarget.id})`}
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                />

                <text
                  x="82"
                  y="112"
                  textAnchor="middle"
                  fill="#F1F5F9"
                  fontSize="11"
                  fontWeight="600"
                >
                  {body.name[language]}
                </text>
                <text
                  x="218"
                  y="112"
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize="11"
                  fontWeight="500"
                >
                  {compareTarget.name[language]}
                </text>
              </svg>

              <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-2 text-xs">
                <span className="text-slate-400">{dict.compareRatioDiameter}</span>
                <span className="font-mono font-semibold tabular-nums text-sky-300">
                  {comparison.diameterRatio >= 1
                    ? `${formatNumber(comparison.diameterRatio, language, 2)}×`
                    : `1 : ${formatNumber(1 / comparison.diameterRatio, language, 2)}`}
                </span>
              </div>
            </div>

            {/* Side-by-Side Comparison Table */}
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 text-left font-medium">{dict.compareMetricCol}</th>
                  <th className="py-2 text-right font-semibold text-sky-300">
                    {body.name[language]}
                  </th>
                  <th className="py-2 text-right font-medium text-slate-300">
                    {compareTarget.name[language]}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                <tr>
                  <td className="py-2 font-sans text-slate-400">{dict.diameter}</td>
                  <td className="py-2 text-right text-slate-100">
                    {formatNumber(body.diameterKm, language, 0)} km
                  </td>
                  <td className="py-2 text-right text-slate-300">
                    {formatNumber(compareTarget.diameterKm, language, 0)} km
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-sans text-slate-400">{dict.gravity}</td>
                  <td className="py-2 text-right text-slate-100">
                    {formatNumber(body.gravityMs2, language, body.gravityMs2 < 0.1 ? 4 : 2)} m/s²
                  </td>
                  <td className="py-2 text-right text-slate-300">
                    {formatNumber(
                      compareTarget.gravityMs2,
                      language,
                      compareTarget.gravityMs2 < 0.1 ? 4 : 2,
                    )}{' '}
                    m/s²
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-sans text-slate-400">{dict.meanTemp}</td>
                  <td className="py-2 text-right text-slate-100">
                    {formatSignedTemp(body.meanTempC, language)} °C
                  </td>
                  <td className="py-2 text-right text-slate-300">
                    {formatSignedTemp(compareTarget.meanTempC, language)} °C
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-sans text-slate-400">{dict.distanceSun}</td>
                  <td className="py-2 text-right text-slate-100">
                    {formatNumber(body.distanceFromSunAU, language, 2)} AU
                  </td>
                  <td className="py-2 text-right text-slate-300">
                    {formatNumber(compareTarget.distanceFromSunAU, language, 2)} AU
                  </td>
                </tr>
                <tr>
                  <td className="py-2 font-sans text-slate-400">{dict.moonsCount}</td>
                  <td className="py-2 text-right text-slate-100">{body.confirmedMoonsLabel}</td>
                  <td className="py-2 text-right text-slate-300">
                    {compareTarget.confirmedMoonsLabel}
                  </td>
                </tr>
                {atlasEntry && compareTargetAtlas && (
                  <>
                    <tr>
                      <td className="py-2 font-sans text-slate-400">{dict.atlasDensityLabel}</td>
                      <td className="py-2 text-right text-slate-100">
                        {formatNumber(atlasEntry.densityKgM3, language, 0)} kg/m³
                      </td>
                      <td className="py-2 text-right text-slate-300">
                        {formatNumber(compareTargetAtlas.densityKgM3, language, 0)} kg/m³
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 font-sans text-slate-400">{dict.atlasEscapeVelLabel}</td>
                      <td className="py-2 text-right text-slate-100">
                        {formatNumber(
                          atlasEntry.escapeVelocityKmS,
                          language,
                          atlasEntry.escapeVelocityKmS < 0.1 ? 3 : 2,
                        )}{' '}
                        km/s
                      </td>
                      <td className="py-2 text-right text-slate-300">
                        {formatNumber(
                          compareTargetAtlas.escapeVelocityKmS,
                          language,
                          compareTargetAtlas.escapeVelocityKmS < 0.1 ? 3 : 2,
                        )}{' '}
                        km/s
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </aside>
  );
};
