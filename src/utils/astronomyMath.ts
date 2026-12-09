import type {
  BodyComparisonResult,
  CelestialBody,
  FilterCategory,
  PlanetaryExperienceResult,
  ScaleMode,
} from '../types/astronomy';

const SPEED_OF_LIGHT_KM_PER_S = 299792.458;
const EARTH_GRAVITY_MS2 = 9.80665;
const EARTH_YEAR_DAYS = 365.256;
const EARTH_DISTANCE_KM = 149_600_000;
const AIRLINER_SPEED_KM_H = 900;
const NEW_HORIZONS_SPEED_KM_H = 58_536; // Peak departure speed (~16.26 km/s)
const DEG_TO_RAD = Math.PI / 180;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Solves Kepler's equation M = E - e*sin(E) using Danby's initial guess + Newton-Raphson.
 * Converges to <1e-10 for any mean anomaly M and eccentricity e up to 0.99 (including Halley's Comet).
 */
export function solveKeplerEquation(meanAnomalyRad: number, eccentricity: number): number {
  const e = Math.max(0, Math.min(0.99, eccentricity));
  const twoPi = Math.PI * 2;
  const turns = Math.floor((meanAnomalyRad + Math.PI) / twoPi);
  const mWrapped = meanAnomalyRad - turns * twoPi;

  let E = mWrapped + (mWrapped >= 0 ? 0.85 * e : -0.85 * e);
  for (let i = 0; i < 8; i++) {
    const f = E - e * Math.sin(E) - mWrapped;
    const fPrime = 1 - e * Math.cos(E);
    const delta = f / Math.max(1e-8, fPrime);
    E -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return E + turns * twoPi;
}

/**
 * Computes a serene, watchable visual time progression rate (visual days per real second)
 * for moons so fast inner satellites (Phobos 0.32d, Io 1.77d, Enceladus 1.37d) never strobe
 * or teleport when the planetary time slider is running at 12–90 days/sec.
 * Returns a strictly positive monotonic value when timeScaleDaysPerSec > 0.
 */
export function computeMoonVisualRate(timeScaleDaysPerSec: number): number {
  const safeSpeed = Number.isFinite(timeScaleDaysPerSec)
    ? Math.max(0, timeScaleDaysPerSec)
    : 0;
  if (safeSpeed === 0) return 0;
  // Logarithmic compression: at 0.5 d/s -> ~0.12; at 12 d/s -> ~0.43; at 90 d/s -> ~0.68
  return 0.05 + 0.13 * Math.log1p(safeSpeed * 1.45);
}

/**
 * Maps a moon's true orbital period (which spans 0.32d for Phobos to 27.3d for Earth's Moon)
 * onto a readable, order-preserving visual period in visual-moon-days so:
 * - Every moon takes ~8 to 38 real seconds per full orbit (smooth, clickable, zero strobing)
 * - Exact physical speed hierarchy is preserved (Phobos > Deimos, Io > Europa > Ganymede > Callisto)
 * - Retrograde sign (e.g., Triton < 0) is strictly preserved.
 */
export function getMoonVisualPeriodDays(orbitalPeriodDays: number): number {
  if (!Number.isFinite(orbitalPeriodDays) || orbitalPeriodDays === 0) return 0;
  const sign = orbitalPeriodDays < 0 ? -1 : 1;
  const absDays = Math.abs(orbitalPeriodDays);
  // Power-law compression (period^0.42): Phobos (0.32d)->3.6, Io (1.77d)->7.4, Moon (27.3d)->23.3
  const visualPeriod = 5.8 * Math.pow(absDays, 0.42);
  return sign * Math.max(3.6, visualPeriod);
}

/**
 * Computes 3D orbital position relative to the body's parent (Sun for planets/dwarfs/comets,
 * host planet for moons). Writes directly into `out` to avoid GC allocations in render loops.
 * Pass `useVisualMoonPeriod = true` in the live 3D renderer so moons orbit calmly & clickably.
 */
export function computeOrbitalPosition(
  body: CelestialBody,
  elapsedDays: number,
  scaleMode: ScaleMode,
  out: Vec3 = {x: 0, y: 0, z: 0},
  useVisualMoonPeriod = false,
): Vec3 {
  if (body.category === 'star' || body.orbitalPeriodDays === 0) {
    out.x = 0;
    out.y = 0;
    out.z = 0;
    return out;
  }

  const semiMajor = getVisualOrbitRadius(body, scaleMode);
  // Cap visual eccentricity slightly only for clean readability while preserving Halley/Eris/Pluto character
  const e =
    body.category === 'comet'
      ? 0.78
      : Math.min(body.orbitalEccentricity, 0.48);

  const rawPeriodDays =
    useVisualMoonPeriod && body.parentId !== null
      ? getMoonVisualPeriodDays(body.orbitalPeriodDays)
      : body.orbitalPeriodDays; // negative = retrograde orbit (Triton, Halley)
  const direction = rawPeriodDays < 0 ? -1 : 1;
  const absPeriod = Math.abs(rawPeriodDays);

  const rawMeanAnomaly =
    body.initialPhaseRad + direction * ((elapsedDays / absPeriod) * Math.PI * 2);
  const meanAnomaly = ((rawMeanAnomaly % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  const eccentricAnomaly = solveKeplerEquation(meanAnomaly, e);
  return computeOrbitalPointAtEccentricAnomaly(body, eccentricAnomaly, scaleMode, out);
}

/**
 * Projects a point on a body's 3D inclined Keplerian ellipse directly from eccentric anomaly E.
 * Sampling uniformly in E ∈ [0, 2π] produces silky-smooth orbit paths even for highly eccentric
 * bodies like Halley's Comet (e = 0.78) or Eris (e = 0.44), avoiding polygonal perihelion kinks.
 */
export function computeOrbitalPointAtEccentricAnomaly(
  body: CelestialBody,
  eccentricAnomalyRad: number,
  scaleMode: ScaleMode,
  out: Vec3 = {x: 0, y: 0, z: 0},
): Vec3 {
  if (body.category === 'star' || body.orbitalPeriodDays === 0) {
    out.x = 0;
    out.y = 0;
    out.z = 0;
    return out;
  }

  const semiMajor = getVisualOrbitRadius(body, scaleMode);
  const e =
    body.category === 'comet'
      ? 0.78
      : Math.min(body.orbitalEccentricity, 0.48);

  const cosE = Math.cos(eccentricAnomalyRad);
  const sinE = Math.sin(eccentricAnomalyRad);

  // Orbital plane coordinates (focus at origin)
  const xOrb = semiMajor * (cosE - e);
  const zOrb = semiMajor * Math.sqrt(1 - e * e) * sinE;

  // Apply orbital inclination (wrap retrograde inclinations > 90° so tilt stays readable)
  const effectiveInclDeg =
    body.orbitalInclinationDeg > 90
      ? 180 - body.orbitalInclinationDeg
      : body.orbitalInclinationDeg;
  const incRad = effectiveInclDeg * DEG_TO_RAD;

  // Ascending node offset derived deterministically from initial phase
  const omega = body.initialPhaseRad * 0.7;
  const cosO = Math.cos(omega);
  const sinO = Math.sin(omega);
  const cosI = Math.cos(incRad);
  const sinI = Math.sin(incRad);

  const yInc = zOrb * sinI;
  const zInc = zOrb * cosI;

  out.x = xOrb * cosO - zInc * sinO;
  out.y = yInc;
  out.z = xOrb * sinO + zInc * cosO;
  return out;
}

/**
 * Returns visual mesh radius in scene units for the chosen scale mode.
 * Proportional mode reflects real relative planet sizes (Sun scaled slightly compressed
 * vs Earth so inner planets remain inspectable, while preserving true Jupiter/Saturn/Earth ratios).
 */
export function getVisualRadius(body: CelestialBody, scaleMode: ScaleMode): number {
  if (scaleMode === 'exploration') {
    return body.visual.explorationRadius;
  }

  // True proportional mode: anchored at Earth = 1.0 unit (12,756 km)
  const earthDiameterKm = 12_756;
  if (body.category === 'star') {
    // Sun is 109x Earth diameter; rendered at 24x Earth in proportional mode so it looks
    // dramatically colossal while keeping Mercury/Venus/Earth clearly inspectable
    return 24.0;
  }
  const linearRatio = body.diameterKm / earthDiameterKm;
  if (body.category === 'moon' || body.category === 'kuiper_object' || body.category === 'comet') {
    // Tiny moons/KBOs (12–36 km) keep a tiny visible floor so they remain selectable
    return Math.max(0.08, Math.min(linearRatio, 0.52));
  }
  return Math.max(0.14, linearRatio);
}

const PROPORTIONAL_HOST_CLEARANCE: Record<string, number> = {
  earth: 1.5,
  mars: 0.85,
  jupiter: 13.5,
  saturn: 23.0, // Clears Saturn's massive proportional ring system (9.45 * 2.38 ≈ 22.5)
  uranus: 7.5,
  neptune: 5.5,
  pluto: 0.65,
};

/**
 * Returns semi-major axis in scene units for the chosen scale mode.
 */
export function getVisualOrbitRadius(body: CelestialBody, scaleMode: ScaleMode): number {
  if (scaleMode === 'exploration') {
    return body.visual.explorationOrbitRadius;
  }
  if (body.category === 'star') {
    return 0;
  }
  if (body.parentId !== null) {
    // Guarantee every moon orbits cleanly outside its host planet (and rings) in proportional scale
    const hostClearance = PROPORTIONAL_HOST_CLEARANCE[body.parentId] ?? 2.0;
    return hostClearance + body.visual.explorationOrbitRadius * 1.15;
  }
  // Spread orbits outward to accommodate the massive proportional Sun (radius 24) and Jupiter (11.2)
  return 28 + body.visual.explorationOrbitRadius * 1.65;
}

/**
 * Calculates user's weight, local age, sunlight travel time, and journey durations on a body.
 * Clamps invalid/negative/NaN inputs safely.
 */
export function calculatePlanetaryExperience(
  body: CelestialBody,
  earthWeightKg: number,
  earthAgeYears: number,
): PlanetaryExperienceResult {
  const safeWeight = Number.isFinite(earthWeightKg)
    ? Math.max(1, Math.min(500, earthWeightKg))
    : 60;
  const safeAge = Number.isFinite(earthAgeYears)
    ? Math.max(0.5, Math.min(130, earthAgeYears))
    : 15;

  const weightRatio = body.gravityMs2 / EARTH_GRAVITY_MS2;
  const weightKg = safeWeight * weightRatio;

  let ageLocalYears: number | null = null;
  if (body.category !== 'star' && body.orbitalPeriodDays !== 0) {
    // For moons, use parent's heliocentric year if we want solar years, or moon's orbital cycles.
    // Using the body's own orbital period makes the calculator educational for both planets and moons.
    const localPeriodYears = Math.abs(body.orbitalPeriodDays) / EARTH_YEAR_DAYS;
    ageLocalYears = safeAge / localPeriodYears;
  }

  const distanceFromSunKm = body.distanceFromSunAU * EARTH_DISTANCE_KM;
  const lightTimeSeconds =
    body.category === 'star' ? 0 : distanceFromSunKm / SPEED_OF_LIGHT_KM_PER_S;

  // Approximate mean minimum distance from Earth
  let distanceFromEarthKm: number;
  if (body.id === 'earth') {
    distanceFromEarthKm = 0;
  } else if (body.id === 'moon') {
    distanceFromEarthKm = body.semiMajorAxisKm;
  } else if (body.category === 'star') {
    distanceFromEarthKm = EARTH_DISTANCE_KM;
  } else {
    distanceFromEarthKm = Math.max(
      384_400,
      Math.abs(distanceFromSunKm - EARTH_DISTANCE_KM),
    );
  }

  const jetFlightHours = distanceFromEarthKm / AIRLINER_SPEED_KM_H;
  const probeFlightDays = distanceFromEarthKm / (NEW_HORIZONS_SPEED_KM_H * 24);

  return {
    weightKg,
    weightRatio,
    ageLocalYears,
    lightTimeSeconds,
    distanceFromEarthKm,
    jetFlightHours,
    probeFlightDays,
  };
}

/**
 * Compares physical and orbital metrics between two celestial bodies.
 */
export function compareBodies(
  primary: CelestialBody,
  secondary: CelestialBody,
): BodyComparisonResult {
  const diameterRatio = primary.diameterKm / Math.max(1e-6, secondary.diameterKm);
  const gravityRatio = primary.gravityMs2 / Math.max(1e-6, secondary.gravityMs2);
  const massRatio = primary.mass10e21Kg / Math.max(1e-9, secondary.mass10e21Kg);
  const tempDiffC = primary.meanTempC - secondary.meanTempC;

  const orbitalPeriodRatio =
    primary.orbitalPeriodDays !== 0 && secondary.orbitalPeriodDays !== 0
      ? Math.abs(primary.orbitalPeriodDays) / Math.abs(secondary.orbitalPeriodDays)
      : null;

  return {
    diameterRatio,
    gravityRatio,
    massRatio,
    tempDiffC,
    orbitalPeriodRatio,
  };
}

/**
 * Filters celestial bodies by high-level educational category and optional search query.
 */
export function filterBodiesByCategory(
  bodies: readonly CelestialBody[],
  filter: FilterCategory,
  searchQuery = '',
): readonly CelestialBody[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return bodies.filter((body) => {
    const matchesCategory =
      filter === 'all' ||
      (filter === 'planets' &&
        (body.category === 'star' ||
          body.category === 'rocky_planet' ||
          body.category === 'gas_giant' ||
          body.category === 'ice_giant')) ||
      (filter === 'moons' && body.category === 'moon') ||
      (filter === 'dwarfs' && body.category === 'dwarf_planet') ||
      (filter === 'kuiper_comets' &&
        (body.category === 'kuiper_object' ||
          body.category === 'comet' ||
          body.id === 'pluto' ||
          body.id === 'haumea' ||
          body.id === 'eris'));

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return (
      body.name.it.toLowerCase().includes(normalizedQuery) ||
      body.name.en.toLowerCase().includes(normalizedQuery) ||
      body.subtitle.it.toLowerCase().includes(normalizedQuery) ||
      body.subtitle.en.toLowerCase().includes(normalizedQuery)
    );
  });
}

/**
 * Formats light travel time in seconds into human-readable localized strings.
 */
export function formatLightTime(seconds: number, lang: 'it' | 'en'): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0 s';
  }
  if (seconds < 90) {
    return `${seconds.toFixed(1)} s`;
  }
  const roundedSeconds = Math.round(seconds);
  if (roundedSeconds < 90 * 60) {
    const mins = Math.floor(roundedSeconds / 60);
    const secs = roundedSeconds % 60;
    return `${mins} min ${secs} s`;
  }
  const roundedMinutes = Math.round(seconds / 60);
  const hours = Math.floor(roundedMinutes / 60);
  const remMins = roundedMinutes % 60;
  return lang === 'it' ? `${hours} h ${remMins} min` : `${hours}h ${remMins}m`;
}

/**
 * Formats simulated elapsed days from J2026 epoch into a localized astronomical date string.
 */
export function formatSimulationDate(elapsedDays: number, lang: 'it' | 'en'): string {
  const baseEpochMs = Date.UTC(2026, 0, 1);
  const currentMs = baseEpochMs + elapsedDays * 86_400_000;
  const date = new Date(currentMs);
  if (Number.isNaN(date.getTime())) {
    return '2026-01-01';
  }
  return new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Safe localStorage JSON reader with fallback and optional runtime type guard.
 */
export function loadStoredValue<T>(
  key: string,
  fallback: T,
  validate?: (value: unknown) => value is T,
): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      return fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}

/**
 * Safe localStorage JSON writer.
 */
export function saveStoredValue<T>(key: string, value: T): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}
