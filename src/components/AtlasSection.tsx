import React, {useEffect, useState} from 'react';
import {
  formatMissionYears,
  getLayerThicknessPercent,
} from '../data/atlasEncyclopedia';
import type {Dictionary} from '../data/i18n';
import type {
  CelestialAtlasEntry,
  CelestialBody,
  Language,
  MissionStatus,
} from '../types/astronomy';

interface AtlasSectionProps {
  body: CelestialBody;
  atlas: CelestialAtlasEntry;
  language: Language;
  dict: Dictionary;
  isLimMode: boolean;
}

function formatNum(value: number, lang: Language, maxDigits = 2): string {
  return new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'en-US', {
    maximumFractionDigits: maxDigits,
  }).format(value);
}

const MISSION_STATUS_TONE: Record<MissionStatus, string> = {
  completed: 'text-slate-400',
  active: 'text-emerald-400',
  planned: 'text-sky-400',
};

export const AtlasSection: React.FC<AtlasSectionProps> = ({
  body,
  atlas,
  language,
  dict,
  isLimMode,
}) => {
  const [selectedLayerIndex, setSelectedLayerIndex] = useState<number>(0);

  // Reset highlighted internal layer to the core whenever the selected body changes
  useEffect(() => {
    setSelectedLayerIndex(0);
  }, [body.id]);

  const layers = atlas.structure.layers;
  const safeIndex = Math.min(selectedLayerIndex, Math.max(0, layers.length - 1));
  const activeLayer = layers[safeIndex];
  const bodyTextClass = isLimMode ? 'text-sm leading-relaxed' : 'text-xs leading-relaxed';

  return (
    <div className="space-y-6" data-testid="atlas-section">
      {/* Study Profile Strip: Age, Discovery, Bulk Density & Escape Velocity */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-slate-800 pb-4">
        <div>
          <div className="text-[11px] text-slate-400">{dict.atlasAgeLabel}</div>
          <div className="mt-0.5 text-xs font-medium text-slate-100">
            {atlas.age[language]}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">{dict.atlasDiscoveryLabel}</div>
          <div className="mt-0.5 text-xs font-medium text-slate-100">
            {atlas.discoveryYear[language]}
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">{dict.atlasDensityLabel}</div>
          <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100">
            {formatNum(atlas.densityKgM3, language, 0)}{' '}
            <span className="font-normal text-slate-400">kg/m³</span>
          </div>
        </div>
        <div>
          <div className="text-[11px] text-slate-400">{dict.atlasEscapeVelLabel}</div>
          <div className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-slate-100">
            {formatNum(
              atlas.escapeVelocityKmS,
              language,
              atlas.escapeVelocityKmS < 0.1 ? 4 : 2,
            )}{' '}
            <span className="font-normal text-slate-400">km/s</span>
          </div>
        </div>
        <div className="col-span-2 pt-1 text-[11px] text-slate-400">
          {atlas.discoveredBy[language]}
        </div>
      </div>

      {/* Interactive Internal Cross-Section & Layer Explorer */}
      <section aria-labelledby="atlas-structure-heading" className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3
            id="atlas-structure-heading"
            className="text-xs font-semibold text-slate-100"
          >
            {dict.atlasStructureTitle}
          </h3>
          <span className="text-[11px] text-slate-400">{dict.atlasLayerHint}</span>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-[#060A14] p-3.5 space-y-3.5">
          <div className="flex items-center gap-3.5">
            {/* Concentric SVG Cutaway Diagram */}
            <svg
              viewBox="0 0 148 148"
              className="h-26 w-26 shrink-0"
              role="img"
              aria-label={`${dict.atlasStructureTitle} — ${body.name[language]}`}
            >
              <defs>
                <radialGradient id={`atlas-shade-${body.id}`} cx="32%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
                  <stop offset="65%" stopColor="#000000" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0.38" />
                </radialGradient>
              </defs>
              {/* Subtle astronomical calibration ticks */}
              <circle
                cx="74"
                cy="74"
                r="68"
                fill="none"
                stroke="#334155"
                strokeWidth="0.8"
                strokeDasharray="2 4"
                opacity="0.65"
              />
              <line x1="74" y1="2" x2="74" y2="8" stroke="#64748B" strokeWidth="1" />
              <line x1="74" y1="140" x2="74" y2="146" stroke="#64748B" strokeWidth="1" />
              <line x1="2" y1="74" x2="8" y2="74" stroke="#64748B" strokeWidth="1" />
              <line x1="140" y1="74" x2="146" y2="74" stroke="#64748B" strokeWidth="1" />

              {[...layers]
                .map((layer, idx) => ({layer, idx}))
                .reverse()
                .map(({layer, idx}) => {
                  const r = Math.max(12, Math.round(layer.radiusFraction * 61));
                  const isSelected = idx === safeIndex;
                  return (
                    <circle
                      key={layer.id}
                      cx="74"
                      cy="74"
                      r={r}
                      fill={layer.colorHex}
                      stroke={isSelected ? '#38BDF8' : '#070B14'}
                      strokeWidth={isSelected ? 2.6 : 1.1}
                      opacity={isSelected ? 1 : 0.84}
                      className="cursor-pointer transition-opacity hover:opacity-100"
                      onClick={() => setSelectedLayerIndex(idx)}
                    />
                  );
                })}
              <circle
                cx="74"
                cy="74"
                r="61"
                fill={`url(#atlas-shade-${body.id})`}
                pointerEvents="none"
              />
            </svg>

            {/* Interactive Layer Selector Buttons */}
            <div className="min-w-0 flex-1 space-y-1.5" role="group" aria-label={dict.atlasStructureTitle}>
              {layers.map((layer, idx) => {
                const active = idx === safeIndex;
                const thicknessPct = getLayerThicknessPercent(layers, idx);
                return (
                  <button
                    key={layer.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedLayerIndex(idx)}
                    className={`flex w-full min-h-8 items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      active
                        ? 'bg-[#131B2E] text-sky-200 ring-1 ring-sky-400/50'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm ring-1 ring-white/25"
                        style={{backgroundColor: layer.colorHex}}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">{layer.name[language]}</span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                      {thicknessPct}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeLayer && (
            <div
              data-testid="atlas-active-layer"
              className="border-t border-slate-800 pt-2.5 space-y-1"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-sky-300">
                  {activeLayer.name[language]}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-slate-400">
                  {getLayerThicknessPercent(layers, safeIndex)}%
                </span>
              </div>
              <p className={`${bodyTextClass} text-slate-300`}>
                {activeLayer.detail[language]}
              </p>
            </div>
          )}
        </div>

        {/* Structured Physical Breakdown: Core, Surface, Atmosphere, Magnetic Field */}
        <dl className="divide-y divide-slate-800/80 border-y border-slate-800">
          <div className="py-2.5">
            <dt className="text-[11px] font-semibold text-slate-400">{dict.atlasCoreLabel}</dt>
            <dd className={`mt-1 ${bodyTextClass} text-slate-200`}>
              {atlas.structure.core[language]}
            </dd>
          </div>
          <div className="py-2.5">
            <dt className="text-[11px] font-semibold text-slate-400">{dict.atlasSurfaceLabel}</dt>
            <dd className={`mt-1 ${bodyTextClass} text-slate-200`}>
              {atlas.structure.surface[language]}
            </dd>
          </div>
          <div className="py-2.5">
            <dt className="text-[11px] font-semibold text-slate-400">
              {dict.atlasAtmosphereLabel}
            </dt>
            <dd className={`mt-1 ${bodyTextClass} text-slate-200`}>
              {atlas.structure.atmosphere[language]}
            </dd>
          </div>
          <div className="py-2.5">
            <dt className="text-[11px] font-semibold text-slate-400">
              {dict.atlasMagneticLabel}
            </dt>
            <dd className={`mt-1 ${bodyTextClass} text-slate-200`}>
              {atlas.structure.magneticField[language]}
            </dd>
          </div>
        </dl>
      </section>

      {/* Cosmic History & Fate */}
      <section aria-labelledby="atlas-history-heading" className="space-y-2.5">
        <h3 id="atlas-history-heading" className="text-xs font-semibold text-slate-100">
          {dict.atlasHistoryTitle}
        </h3>
        <ol className="divide-y divide-slate-800/80 border-y border-slate-800">
          <li className="py-2.5 space-y-1">
            <div className="text-[11px] font-semibold text-amber-300">
              01. {dict.atlasFormationLabel}
            </div>
            <p className={`${bodyTextClass} text-slate-200`}>
              {atlas.history.formation[language]}
            </p>
          </li>
          <li className="py-2.5 space-y-1">
            <div className="text-[11px] font-semibold text-sky-300">
              02. {dict.atlasEvolutionLabel}
            </div>
            <p className={`${bodyTextClass} text-slate-200`}>
              {atlas.history.evolution[language]}
            </p>
          </li>
          <li className="py-2.5 space-y-1">
            <div className="text-[11px] font-semibold text-slate-300">
              03. {dict.atlasFutureLabel}
            </div>
            <p className={`${bodyTextClass} text-slate-200`}>
              {atlas.history.futureFate[language]}
            </p>
          </li>
        </ol>
      </section>

      {/* Verified Space Missions Log */}
      <section aria-labelledby="atlas-missions-heading" className="space-y-2.5">
        <h3 id="atlas-missions-heading" className="text-xs font-semibold text-slate-100">
          {dict.atlasMissionsTitle}
        </h3>
        <ul className="divide-y divide-slate-800/80 border-y border-slate-800">
          {atlas.missions.map((mission) => (
            <li key={`${mission.name}-${mission.years}`} className="py-2.5 space-y-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-slate-100">{mission.name}</span>
                <span
                  className={`text-[11px] font-medium shrink-0 ${
                    MISSION_STATUS_TONE[mission.status]
                  }`}
                >
                  {dict.missionStatusLabels[mission.status]}
                </span>
              </div>
              <div className="text-[11px] font-mono tabular-nums text-slate-400">
                {mission.agency} · {formatMissionYears(mission.years, language)}
              </div>
              <p className={`${bodyTextClass} text-slate-300`}>{mission.role[language]}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Study Takeaway & Authoritative Sources */}
      <div className="rounded-lg border border-slate-800 bg-[#080C16] p-3.5 space-y-2.5">
        <div>
          <h3 className="text-xs font-semibold text-sky-300">{dict.atlasTakeawayTitle}</h3>
          <p className={`mt-1 ${bodyTextClass} text-slate-200`}>
            {atlas.studyTakeaway[language]}
          </p>
        </div>
        <div className="border-t border-slate-800/90 pt-2 text-[11px] text-slate-400">
          <span className="font-medium text-slate-300">{dict.atlasSourcesTitle}:</span>{' '}
          {atlas.sources.join(' · ')}
        </div>
      </div>
    </div>
  );
};
