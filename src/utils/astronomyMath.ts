import {EPHEMERIS_BY_ID} from '../data/ephemerisJ2000';
import type {
  BodyComparisonResult,
  CelestialBody,
  FilterCategory,
  LiveBodyTelemetry,
  PlanetaryExperienceResult,
  ScaleMode,
  VisualOverlaySettings,
} from '../types/astronomy';
import {
  AU_KM,
  MS_PER_DAY,
  SIMULATION_EPOCH_JD,
  SIMULATION_EPOCH_MS,
  computeHeliocentricState,
  elapsedDaysToJulianDate,
  evaluateOsculatingElementsInto,
  projectPerifocalToScene,
  solveKeplerEquation,
  trueAnomalyToEccentricAnomaly,
  type OsculatingElements,
  type Vec3,
} from './ephemerisMath';

export {solveKeplerEquation};
export type {Vec3};

const SPEED_OF_LIGHT_KM_PER_S = 299792.458;
const EARTH_GRAVITY_MS2 = 9.80665;
const EARTH_YEAR_DAYS = 365.256;
const EARTH_DISTANCE_KM = 149_600_000;
const AIRLINER_SPEED_KM_H = 900;
const NEW_HORIZONS_SPEED_KM_H = 58_536; // Peak departure speed (~16.26 km/s)
const DEG_TO_RAD = Math.PI / 180;
const PROPORTIONAL_SUN_CLEARANCE = 28.0;

// Module-level scratch buffer reused by orbital evaluators to avoid per-frame allocations
const SCRATCH_OSC: OsculatingElements = {
  a: 1,
  e: 0,
  iRad: 0,
  omegaNodeRad: 0,
  argPerihelionRad: 0,
  meanAnomalyRad: 0,
};

/**
 * Returns visual eccentricity for the requested scale mode.
 * Exploration caps high eccentricities (0.78 comet, 0.48 others) for scene clarity;
 * Proportional mode uses the true physical eccentricity.
 */
export function getVisualEccentricity(
  body: CelestialBody,
  realEccentricity: number,
  scaleMode: ScaleMode,
): number {
  const safeReal = Math.max(0, Math.min(0.99, realEccentricity));
  if (scaleMode === 'proportional') {
    return safeReal;
  }
  return body.category === 'comet' ? Math.min(safeReal, 0.78) : Math.min(safeReal, 0.48);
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
  // Power-law compression (period^0.34): Phobos (0.32d)->3.6, Io (1.77d)->6.3, Iapetus (79.3d)->23.0
  const visualPeriod = 5.2 * Math.pow(absDays, 0.34);
  return sign * Math.max(3.6, visualPeriod);
}

/**
 * Computes per-frame axial spin delta (radians) coupled cleanly to simulation play state,
 * time speed, and direction while compressing ultra-fast rotators (Haumea, Jupiter) to avoid strobing.
 * In Babylon.js left-handed Y-up coordinates, prograde counter-clockwise rotation from +Y uses deltaY < 0.
 */
export function computeAxialSpinDeltaRad(
  rotationPeriodHours: number,
  dtSec: number,
  isPlaying: boolean,
  timeScaleDaysPerSec: number,
  timeDirection: 1 | -1,
): number {
  if (
    !isPlaying ||
    !Number.isFinite(dtSec) ||
    dtSec <= 0 ||
    !Number.isFinite(rotationPeriodHours) ||
    rotationPeriodHours === 0 ||
    !Number.isFinite(timeScaleDaysPerSec) ||
    timeScaleDaysPerSec <= 0
  ) {
    return 0;
  }
  const timeFactor = 0.28 + 0.32 * Math.log1p(timeScaleDaysPerSec * 0.6);
  const intrinsicRate = Math.min(2.2, Math.pow(24 / Math.abs(rotationPeriodHours), 0.65) * 0.62);
  const spinSign = rotationPeriodHours < 0 ? 1 : -1;
  return spinSign * timeDirection * intrinsicRate * timeFactor * dtSec;
}

/**
 * Computes Babylon.js `rotation.y` so a tidally locked body keeps its local `+X` meridian
 * pointing directly toward its orbital center `(0, 0, 0)` from `relativePosition`.
 */
export function computeTidallyLockedYawRad(relativePosition: Readonly<Vec3>): number {
  if (
    !Number.isFinite(relativePosition.x) ||
    !Number.isFinite(relativePosition.z) ||
    (relativePosition.x === 0 && relativePosition.z === 0)
  ) {
    return 0;
  }
  return Math.atan2(relativePosition.z, -relativePosition.x);
}

/**
 * Rotates a moon's host-equatorial position vector by `hostAxialTiltDeg` around the Z axis
 * (`Matrix.RotationZ(tiltRad)` in Babylon.js) to align it with the host planet's equatorial/ring plane.
 * Aliasing-safe: `localPos` and `out` may refer to the same object.
 */
export function transformEquatorialToEcliptic(
  localPos: Readonly<Vec3>,
  hostAxialTiltDeg: number,
  out: Vec3 = {x: 0, y: 0, z: 0},
): Vec3 {
  const lx = localPos.x;
  const ly = localPos.y;
  const lz = localPos.z;
  const tiltRad = hostAxialTiltDeg * DEG_TO_RAD;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  out.x = lx * cosT - ly * sinT;
  out.y = lx * sinT + ly * cosT;
  out.z = lz;
  return out;
}

/**
 * Computes a moon's 3D position relative to its host planet in ecliptic scene orientation,
 * tilting equatorial moons (`orbitReferencePlane === 'equatorial'`) by the host's obliquity
 * while keeping ecliptic moons (e.g., Earth's Moon) referenced to the ecliptic plane.
 */
export function computeHostRelativeMoonPosition(
  moon: CelestialBody,
  host: CelestialBody,
  elapsedDays: number,
  scaleMode: ScaleMode,
  out: Vec3 = {x: 0, y: 0, z: 0},
  useVisualMoonPeriod = false,
): Vec3 {
  computeOrbitalPosition(moon, elapsedDays, scaleMode, out, useVisualMoonPeriod);
  if (moon.orbitReferencePlane === 'equatorial') {
    transformEquatorialToEcliptic(out, host.axialTiltDeg, out);
  }
  return out;
}

export interface BinaryMassFractions {
  readonly primaryFraction: number;
  readonly secondaryFraction: number;
}

/**
 * Computes barycentric radial mass fractions `(m2/(m1+m2), m1/(m1+m2))` for a two-body binary system.
 */
export function computeBinaryMassFractions(
  primaryMass: number,
  secondaryMass: number,
): BinaryMassFractions {
  if (
    !Number.isFinite(primaryMass) ||
    !Number.isFinite(secondaryMass) ||
    primaryMass <= 0 ||
    secondaryMass < 0
  ) {
    return {primaryFraction: 0, secondaryFraction: 1};
  }
  const total = primaryMass + secondaryMass;
  return {
    primaryFraction: secondaryMass / total,
    secondaryFraction: primaryMass / total,
  };
}

/**
 * Computes opposite-phase binary positions around the shared barycenter in the binary orbital plane,
 * satisfying `m_primary * p_primary + m_secondary * p_secondary = 0` without heap allocations.
 */
export function computeBinaryBarycentricPositions(
  primary: CelestialBody,
  secondary: CelestialBody,
  elapsedDays: number,
  scaleMode: ScaleMode,
  outPrimary: Vec3,
  outSecondary: Vec3,
  useVisualMoonPeriod = false,
): void {
  computeOrbitalPosition(secondary, elapsedDays, scaleMode, outSecondary, useVisualMoonPeriod);
  const {primaryFraction, secondaryFraction} = computeBinaryMassFractions(
    primary.mass10e21Kg,
    secondary.mass10e21Kg,
  );
  const sx = outSecondary.x;
  const sy = outSecondary.y;
  const sz = outSecondary.z;
  outPrimary.x = -primaryFraction * sx;
  outPrimary.y = -primaryFraction * sy;
  outPrimary.z = -primaryFraction * sz;
  outSecondary.x = secondaryFraction * sx;
  outSecondary.y = secondaryFraction * sy;
  outSecondary.z = secondaryFraction * sz;
}

function projectPerifocalEccentricPoint(
  semiMajor: number,
  e: number,
  eccentricAnomalyRad: number,
  scaleMode: ScaleMode,
  omegaNodeRad: number,
  iRad: number,
  argPerihelionRad: number,
  out: Vec3,
): Vec3 {
  const cosE = Math.cos(eccentricAnomalyRad);
  const sinE = Math.sin(eccentricAnomalyRad);
  const sqrtOneMinusESq = Math.sqrt(Math.max(0, 1 - e * e));

  let xOrb: number;
  let yOrb: number;

  // Keep extreme eccentricities (e.g. Halley e = 0.967 in proportional mode) outside the Sun surface
  if (scaleMode === 'proportional' && semiMajor * (1 - e) < PROPORTIONAL_SUN_CLEARANCE) {
    const xUnit = cosE - e;
    const yUnit = sqrtOneMinusESq * sinE;
    const rUnit = Math.max(1e-6, 1 - e * cosE);
    const rScene =
      PROPORTIONAL_SUN_CLEARANCE + Math.max(0, semiMajor - PROPORTIONAL_SUN_CLEARANCE) * rUnit;
    xOrb = (xUnit / rUnit) * rScene;
    yOrb = (yUnit / rUnit) * rScene;
  } else {
    xOrb = semiMajor * (cosE - e);
    yOrb = semiMajor * sqrtOneMinusESq * sinE;
  }

  return projectPerifocalToScene(xOrb, yOrb, omegaNodeRad, iRad, argPerihelionRad, out);
}

/**
 * Computes 3D orbital position relative to the body's parent (Sun for planets/dwarfs/comets,
 * host planet for moons). Heliocentric bodies follow real JPL J2000 elements at `elapsedDays`;
 * writes directly into `out` to avoid GC allocations in render loops.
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

  const ephem = body.parentId === null ? EPHEMERIS_BY_ID.get(body.id) : undefined;
  if (ephem) {
    const jd = elapsedDaysToJulianDate(elapsedDays);
    evaluateOsculatingElementsInto(ephem, jd, SCRATCH_OSC);
    const e = getVisualEccentricity(body, SCRATCH_OSC.e, scaleMode);
    const eccentricAnomaly = solveKeplerEquation(SCRATCH_OSC.meanAnomalyRad, e);
    const semiMajor = getVisualOrbitRadius(body, scaleMode);
    return projectPerifocalEccentricPoint(
      semiMajor,
      e,
      eccentricAnomaly,
      scaleMode,
      SCRATCH_OSC.omegaNodeRad,
      SCRATCH_OSC.iRad,
      SCRATCH_OSC.argPerihelionRad,
      out,
    );
  }

  const e = getVisualEccentricity(body, body.orbitalEccentricity, scaleMode);
  const rawPeriodDays =
    useVisualMoonPeriod && body.parentId !== null
      ? getMoonVisualPeriodDays(body.orbitalPeriodDays)
      : body.orbitalPeriodDays; // negative = retrograde orbit (Triton)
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
 * Heliocentric bodies use real J2000 elements (`Ω`, `i`, `ω`) evaluated at `julianDate`.
 */
export function computeOrbitalPointAtEccentricAnomaly(
  body: CelestialBody,
  eccentricAnomalyRad: number,
  scaleMode: ScaleMode,
  out: Vec3 = {x: 0, y: 0, z: 0},
  julianDate = SIMULATION_EPOCH_JD,
): Vec3 {
  if (body.category === 'star' || body.orbitalPeriodDays === 0) {
    out.x = 0;
    out.y = 0;
    out.z = 0;
    return out;
  }

  const semiMajor = getVisualOrbitRadius(body, scaleMode);
  const ephem = body.parentId === null ? EPHEMERIS_BY_ID.get(body.id) : undefined;
  if (ephem) {
    evaluateOsculatingElementsInto(ephem, julianDate, SCRATCH_OSC);
    const e = getVisualEccentricity(body, SCRATCH_OSC.e, scaleMode);
    return projectPerifocalEccentricPoint(
      semiMajor,
      e,
      eccentricAnomalyRad,
      scaleMode,
      SCRATCH_OSC.omegaNodeRad,
      SCRATCH_OSC.iRad,
      SCRATCH_OSC.argPerihelionRad,
      out,
    );
  }

  const e = getVisualEccentricity(body, body.orbitalEccentricity, scaleMode);
  const effectiveInclDeg =
    body.orbitalInclinationDeg > 90
      ? 180 - body.orbitalInclinationDeg
      : body.orbitalInclinationDeg;
  const incRad = effectiveInclDeg * DEG_TO_RAD;

  return projectPerifocalEccentricPoint(
    semiMajor,
    e,
    eccentricAnomalyRad,
    scaleMode,
    0,
    incRad,
    0,
    out,
  );
}

export interface OrbitalApsidesAndNodes {
  readonly bodyId: string;
  readonly perihelion: Vec3;
  readonly aphelion: Vec3;
  readonly ascendingNode: Vec3;
  readonly descendingNode: Vec3;
  readonly perihelionAU: number;
  readonly aphelionAU: number;
  readonly ascendingNodeLonDeg: number;
}

/**
 * Computes 3D scene positions for perihelion (q), aphelion (Q), ascending node (☊),
 * and descending node (☋) of a heliocentric body at `julianDate` in the active `scaleMode`.
 * Returns null for the Sun and planetary moons.
 */
export function computeOrbitalApsidesAndNodes(
  body: CelestialBody,
  scaleMode: ScaleMode,
  julianDate = SIMULATION_EPOCH_JD,
): OrbitalApsidesAndNodes | null {
  if (body.category === 'star' || body.parentId !== null) {
    return null;
  }
  const ephem = EPHEMERIS_BY_ID.get(body.id);
  if (!ephem) {
    return null;
  }

  evaluateOsculatingElementsInto(ephem, julianDate, SCRATCH_OSC);
  const aReal = SCRATCH_OSC.a;
  const eReal = SCRATCH_OSC.e;
  const omegaNodeRad = SCRATCH_OSC.omegaNodeRad;
  const argPerihelionRad = SCRATCH_OSC.argPerihelionRad;

  const eVisual = getVisualEccentricity(body, eReal, scaleMode);
  const perihelion = computeOrbitalPointAtEccentricAnomaly(
    body,
    0,
    scaleMode,
    {x: 0, y: 0, z: 0},
    julianDate,
  );
  const aphelion = computeOrbitalPointAtEccentricAnomaly(
    body,
    Math.PI,
    scaleMode,
    {x: 0, y: 0, z: 0},
    julianDate,
  );

  const eAsc = trueAnomalyToEccentricAnomaly(-argPerihelionRad, eVisual);
  const eDesc = trueAnomalyToEccentricAnomaly(Math.PI - argPerihelionRad, eVisual);
  const ascendingNode = computeOrbitalPointAtEccentricAnomaly(
    body,
    eAsc,
    scaleMode,
    {x: 0, y: 0, z: 0},
    julianDate,
  );
  const descendingNode = computeOrbitalPointAtEccentricAnomaly(
    body,
    eDesc,
    scaleMode,
    {x: 0, y: 0, z: 0},
    julianDate,
  );

  return {
    bodyId: body.id,
    perihelion,
    aphelion,
    ascendingNode,
    descendingNode,
    perihelionAU: aReal * (1 - eReal),
    aphelionAU: aReal * (1 + eReal),
    ascendingNodeLonDeg: wrapDeg360Strict((omegaNodeRad * 180) / Math.PI),
  };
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
  if (
    body.category === 'moon' ||
    body.category === 'asteroid' ||
    body.category === 'kuiper_object' ||
    body.category === 'comet'
  ) {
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

function wrapDeg360Strict(deg: number): number {
  const m = deg % 360;
  const wrapped = m < 0 ? m + 360 : m;
  return wrapped >= 360 ? 0 : wrapped;
}

/**
 * Computes instantaneous J2000 heliocentric and geocentric telemetry for any of the 32 bodies
 * at simulation `elapsedDays`. Moons inherit their host planet's heliocentric state; Earth's Moon
 * preserves its exact geocentric orbital semi-major axis distance from Earth.
 */
export function computeLiveBodyTelemetry(
  body: CelestialBody,
  elapsedDays: number,
): LiveBodyTelemetry {
  const julianDate = elapsedDaysToJulianDate(elapsedDays);
  const earthState = computeHeliocentricState('earth', julianDate);

  if (body.category === 'star') {
    const distanceFromEarthAU = earthState ? earthState.distanceAU : 1;
    const distanceFromEarthKm = distanceFromEarthAU * AU_KM;
    return {
      julianDate,
      distanceFromSunAU: 0,
      distanceFromSunMillionKm: 0,
      distanceFromEarthAU,
      distanceFromEarthMillionKm: distanceFromEarthKm / 1e6,
      lightTimeFromEarthSeconds: distanceFromEarthKm / SPEED_OF_LIGHT_KM_PER_S,
      lightTimeFromSunSeconds: 0,
      orbitalSpeedKmS: null,
      trueAnomalyDeg: null,
      inheritsHostState: false,
    };
  }

  const inheritsHostState = body.parentId !== null;
  const stateId = body.parentId ?? body.id;
  const state = computeHeliocentricState(stateId, julianDate);

  const distanceFromSunAU = state ? state.distanceAU : body.distanceFromSunAU;
  const distanceFromSunKm = distanceFromSunAU * AU_KM;

  let distanceFromEarthAU: number;
  let distanceFromEarthKm: number;
  if (body.id === 'earth') {
    distanceFromEarthAU = 0;
    distanceFromEarthKm = 0;
  } else if (body.id === 'moon') {
    distanceFromEarthKm = body.semiMajorAxisKm;
    distanceFromEarthAU = distanceFromEarthKm / AU_KM;
  } else if (state && earthState) {
    distanceFromEarthAU = Math.hypot(
      state.positionAU.x - earthState.positionAU.x,
      state.positionAU.y - earthState.positionAU.y,
      state.positionAU.z - earthState.positionAU.z,
    );
    distanceFromEarthKm = distanceFromEarthAU * AU_KM;
  } else {
    distanceFromEarthAU = Math.abs(distanceFromSunAU - 1);
    distanceFromEarthKm = distanceFromEarthAU * AU_KM;
  }

  return {
    julianDate,
    distanceFromSunAU,
    distanceFromSunMillionKm: distanceFromSunKm / 1e6,
    distanceFromEarthAU,
    distanceFromEarthMillionKm: distanceFromEarthKm / 1e6,
    lightTimeFromEarthSeconds: distanceFromEarthKm / SPEED_OF_LIGHT_KM_PER_S,
    lightTimeFromSunSeconds: distanceFromSunKm / SPEED_OF_LIGHT_KM_PER_S,
    orbitalSpeedKmS: state ? state.speedKmS : null,
    trueAnomalyDeg: state
      ? wrapDeg360Strict((state.trueAnomalyRad * 180) / Math.PI)
      : null,
    inheritsHostState,
  };
}

/**
 * Calculates user's weight, local age, light travel time, and journey durations on a body.
 * When `elapsedDays` is provided, travel durations and light time reflect the real instantaneous
 * Earth–body distance at that simulated epoch; when omitted, preserves mean-distance fallback.
 * Clamps invalid/negative/NaN inputs safely.
 */
export function calculatePlanetaryExperience(
  body: CelestialBody,
  earthWeightKg: number,
  earthAgeYears: number,
  elapsedDays?: number,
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

  if (elapsedDays !== undefined) {
    const telemetry = computeLiveBodyTelemetry(body, elapsedDays);
    const distanceFromEarthKm =
      body.id === 'earth'
        ? 0
        : body.id === 'moon'
          ? body.semiMajorAxisKm
          : telemetry.distanceFromEarthAU * AU_KM;
    return {
      weightKg,
      weightRatio,
      ageLocalYears,
      lightTimeSeconds: telemetry.lightTimeFromEarthSeconds,
      distanceFromEarthKm,
      jetFlightHours: distanceFromEarthKm / AIRLINER_SPEED_KM_H,
      probeFlightDays: distanceFromEarthKm / (NEW_HORIZONS_SPEED_KM_H * 24),
    };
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
        (body.category === 'asteroid' ||
          body.category === 'kuiper_object' ||
          body.category === 'comet' ||
          body.id === 'pluto' ||
          body.id === 'haumea' ||
          body.id === 'makemake' ||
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
  const safeDays = Number.isFinite(elapsedDays) ? elapsedDays : 0;
  const currentMs = SIMULATION_EPOCH_MS + safeDays * MS_PER_DAY;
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

export const DEFAULT_VISUAL_OVERLAYS: VisualOverlaySettings = {
  showOrbits: true,
  showLabels: true,
  showBelts: true,
  showHabitableZone: false,
  showMoons: true,
  showAxialPoles: false,
  showApsidesNodes: false,
  showEclipticGrid: false,
  showSpacecraft: false,
};

/**
 * Runtime type guard for persisted `VisualOverlaySettings` payloads in localStorage.
 */
export function isVisualOverlaySettings(value: unknown): value is VisualOverlaySettings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.showOrbits === 'boolean' &&
    typeof obj.showLabels === 'boolean' &&
    typeof obj.showBelts === 'boolean' &&
    typeof obj.showHabitableZone === 'boolean' &&
    typeof obj.showMoons === 'boolean' &&
    typeof obj.showAxialPoles === 'boolean' &&
    typeof obj.showApsidesNodes === 'boolean' &&
    typeof obj.showEclipticGrid === 'boolean' &&
    typeof obj.showSpacecraft === 'boolean'
  );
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
