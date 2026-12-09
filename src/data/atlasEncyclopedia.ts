import type {
  AtlasStructureLayer,
  CelestialAtlasEntry,
  Language,
  MissionStatus,
} from '../types/astronomy';
import {INNER_SYSTEM_ATLAS} from './atlasInnerSystem';
import {OUTER_SYSTEM_ATLAS} from './atlasOuterSystem';

export const ALL_ATLAS_ENTRIES: readonly CelestialAtlasEntry[] = [
  ...INNER_SYSTEM_ATLAS,
  ...OUTER_SYSTEM_ATLAS,
];

export const ATLAS_BY_BODY_ID: ReadonlyMap<string, CelestialAtlasEntry> = new Map(
  ALL_ATLAS_ENTRIES.map((entry) => [entry.bodyId, entry]),
);

/**
 * Retrieves the verified Astronomical Atlas dossier for a given celestial body ID.
 */
export function getAtlasEntry(bodyId: string): CelestialAtlasEntry | null {
  return ATLAS_BY_BODY_ID.get(bodyId) ?? null;
}

/**
 * Computes the relative radial thickness percentage (0–100) for a concentric internal layer.
 */
export function getLayerThicknessPercent(
  layers: readonly AtlasStructureLayer[],
  index: number,
): number {
  if (index < 0 || index >= layers.length) return 0;
  const current = layers[index].radiusFraction;
  const previous = index === 0 ? 0 : layers[index - 1].radiusFraction;
  return Math.max(0, Math.round((current - previous) * 100));
}

/**
 * Localizes ongoing mission year spans (e.g. "2018–oggi" vs "2018–present") cleanly.
 */
export function formatMissionYears(years: string, language: Language): string {
  if (language === 'en') {
    return years.replace(/oggi/gi, 'present');
  }
  return years.replace(/present/gi, 'oggi');
}

/**
 * Summarizes mission counts by lifecycle status for quick study indicators and testing.
 */
export function countMissionsByStatus(
  entry: CelestialAtlasEntry,
): Record<MissionStatus, number> {
  const counts: Record<MissionStatus, number> = {
    completed: 0,
    active: 0,
    planned: 0,
  };
  for (const mission of entry.missions) {
    counts[mission.status] += 1;
  }
  return counts;
}

