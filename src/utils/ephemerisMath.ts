import {
  EPHEMERIS_BY_ID,
  J2000_JD,
  type KeplerianEphemerisElement,
} from '../data/ephemerisJ2000';

export {J2000_JD};

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface OsculatingElements {
  a: number;
  e: number;
  iRad: number;
  omegaNodeRad: number;
  argPerihelionRad: number;
  meanAnomalyRad: number;
}

export interface HeliocentricState {
  readonly positionAU: Vec3;
  readonly velocityKmS: Vec3;
  readonly distanceAU: number;
  readonly speedKmS: number;
  readonly trueAnomalyRad: number;
  readonly eccentricAnomalyRad: number;
  readonly meanAnomalyRad: number;
  readonly eclipticLongitudeDeg: number;
  readonly eclipticLatitudeDeg: number;
  readonly semiMajorAxisAU: number;
  readonly eccentricity: number;
}

export interface CometActivityMetrics {
  activity: number;
  comaScale: number;
  comaOpacity: number;
  ionTailScale: number;
  ionTailOpacity: number;
  dustTailScale: number;
  dustTailOpacity: number;
}

export interface CometTailState {
  distanceAU: number;
  speedKmS: number;
  readonly ionDirectionScene: Vec3;
  readonly dustDirectionScene: Vec3;
  readonly metrics: CometActivityMetrics;
}

export type AstronomicalEpochPresetId =
  | 'j2000'
  | 'conjunction2020'
  | 'halley1986'
  | 'halley2061';

export interface AstronomicalEpochPreset {
  readonly id: AstronomicalEpochPresetId;
  readonly isoDate: string;
  readonly utcMs: number;
  readonly jd: number;
}

export const UNIX_EPOCH_JD = 2_440_587.5;
export const SIMULATION_EPOCH_MS = Date.UTC(2026, 0, 1);
export const SIMULATION_EPOCH_JD = 2_461_041.5;
export const MS_PER_DAY = 86_400_000;
export const DAYS_PER_JULIAN_CENTURY = 36_525;
export const AU_KM = 149_597_870.7;
export const SUN_MU_KM3_S2 = 1.327_124_400_18e11;
export const GAUSS_V0_KM_S = Math.sqrt(SUN_MU_KM3_S2 / AU_KM);

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const TWO_PI = Math.PI * 2;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

// Module-level scratch buffers reused by comet tail physics to guarantee zero per-frame allocations
const SCRATCH_COMET_OSC: OsculatingElements = {
  a: 1,
  e: 0,
  iRad: 0,
  omegaNodeRad: 0,
  argPerihelionRad: 0,
  meanAnomalyRad: 0,
};
const SCRATCH_COMET_POS: Vec3 = {x: 0, y: 0, z: 0};
const SCRATCH_COMET_VEL: Vec3 = {x: 0, y: 0, z: 0};

export const ASTRONOMICAL_EPOCH_PRESETS: readonly AstronomicalEpochPreset[] = [
  {
    id: 'j2000',
    isoDate: '2000-01-01',
    utcMs: Date.UTC(2000, 0, 1, 12, 0, 0),
    jd: J2000_JD,
  },
  {
    id: 'conjunction2020',
    isoDate: '2020-12-21',
    utcMs: Date.UTC(2020, 11, 21, 18, 22, 0),
    jd: dateToJulianDate(Date.UTC(2020, 11, 21, 18, 22, 0)),
  },
  {
    id: 'halley1986',
    isoDate: '1986-02-09',
    utcMs: Date.UTC(1986, 1, 9, 10, 48, 0),
    jd: dateToJulianDate(Date.UTC(1986, 1, 9, 10, 48, 0)),
  },
  {
    id: 'halley2061',
    isoDate: '2061-07-28',
    utcMs: Date.UTC(2061, 6, 28, 17, 0, 0),
    jd: dateToJulianDate(Date.UTC(2061, 6, 28, 17, 0, 0)),
  },
];

function wrapTwoPi(rad: number): number {
  const m = rad % TWO_PI;
  return m < 0 ? m + TWO_PI : m;
}

function wrapDeg360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/** Converts a UTC Date or Unix millisecond timestamp to Julian Date (JD). */
export function dateToJulianDate(date: Date | number): number {
  const ms = typeof date === 'number' ? date : date.getTime();
  if (!Number.isFinite(ms)) return SIMULATION_EPOCH_JD;
  return UNIX_EPOCH_JD + ms / MS_PER_DAY;
}

/** Converts a Julian Date (JD) back to a UTC Date instance. */
export function julianDateToDate(jd: number): Date {
  if (!Number.isFinite(jd)) return new Date(SIMULATION_EPOCH_MS);
  return new Date((jd - UNIX_EPOCH_JD) * MS_PER_DAY);
}

/** Converts simulation elapsedDays (relative to 2026-01-01T00:00Z) to Julian Date. */
export function elapsedDaysToJulianDate(elapsedDays: number): number {
  if (!Number.isFinite(elapsedDays)) return SIMULATION_EPOCH_JD;
  return SIMULATION_EPOCH_JD + elapsedDays;
}

/** Converts Julian Date to simulation elapsedDays (relative to 2026-01-01T00:00Z). */
export function julianDateToElapsedDays(jd: number): number {
  if (!Number.isFinite(jd)) return 0;
  return jd - SIMULATION_EPOCH_JD;
}

/** Converts a UTC Date or timestamp (ms) into simulation elapsedDays. */
export function dateToElapsedDays(date: Date | number): number {
  return julianDateToElapsedDays(dateToJulianDate(date));
}

/** Returns current real-time UTC elapsedDays relative to simulation epoch. */
export function getLiveNowElapsedDays(nowMs: number = Date.now()): number {
  return dateToElapsedDays(nowMs);
}

/** Formats simulation elapsedDays into a UTC ISO date string (`YYYY-MM-DD`) for date inputs. */
export function elapsedDaysToUtcIsoDate(elapsedDays: number): string {
  const safeDays = Number.isFinite(elapsedDays) ? elapsedDays : 0;
  const date = new Date(SIMULATION_EPOCH_MS + safeDays * MS_PER_DAY);
  if (Number.isNaN(date.getTime())) {
    return '2026-01-01';
  }
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a validated `YYYY-MM-DD` string in [1800, 2200] at 12:00 UTC into elapsedDays.
 * Returns null for malformed, out-of-range, or rollover calendar dates (e.g. Feb 30).
 */
export function utcIsoDateToElapsedDays(isoDate: string): number | null {
  const match = ISO_DATE_PATTERN.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1800 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const ms = Date.UTC(year, month - 1, day, 12, 0, 0);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return dateToElapsedDays(ms);
}

/**
 * Solves Kepler's equation M = E - e*sin(E) using Danby's initial guess + Newton-Raphson.
 * Converges to <1e-10 for any mean anomaly M and eccentricity e up to 0.99 (including Halley's Comet).
 */
export function solveKeplerEquation(meanAnomalyRad: number, eccentricity: number): number {
  const e = Math.max(0, Math.min(0.99, eccentricity));
  const turns = Math.floor((meanAnomalyRad + Math.PI) / TWO_PI);
  const mWrapped = meanAnomalyRad - turns * TWO_PI;

  let E = mWrapped + (mWrapped >= 0 ? 0.85 * e : -0.85 * e);
  for (let i = 0; i < 8; i++) {
    const f = E - e * Math.sin(E) - mWrapped;
    const fPrime = 1 - e * Math.cos(E);
    const delta = f / Math.max(1e-8, fPrime);
    E -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return E + turns * TWO_PI;
}

/** Converts true anomaly ν (rad) to eccentric anomaly E (rad) for eccentricity e in [0, 0.99]. */
export function trueAnomalyToEccentricAnomaly(
  trueAnomalyRad: number,
  eccentricity: number,
): number {
  const e = Math.max(0, Math.min(0.99, eccentricity));
  const cosV = Math.cos(trueAnomalyRad);
  const sinV = Math.sin(trueAnomalyRad);
  return Math.atan2(Math.sqrt(Math.max(0, 1 - e * e)) * sinV, e + cosV);
}

/** Evaluates osculating orbital elements at Julian Date `jd` directly into `out` without allocation. */
export function evaluateOsculatingElementsInto(
  elem: KeplerianEphemerisElement,
  jd: number,
  out: OsculatingElements,
): OsculatingElements {
  const centuries = (jd - elem.epochJd) / DAYS_PER_JULIAN_CENTURY;
  const rawE = elem.e + elem.eDot * centuries;
  out.a = Math.max(0.05, elem.a + elem.aDot * centuries);
  out.e = Math.max(0, Math.min(0.99, rawE));
  out.iRad = (elem.iDeg + elem.iDotDeg * centuries) * DEG_TO_RAD;
  out.omegaNodeRad = wrapDeg360(elem.omegaNodeDeg + elem.omegaNodeDotDeg * centuries) * DEG_TO_RAD;
  out.argPerihelionRad =
    wrapDeg360(elem.argPerihelionDeg + elem.argPerihelionDotDeg * centuries) * DEG_TO_RAD;
  out.meanAnomalyRad = wrapTwoPi(
    (elem.meanAnomaly0Deg + elem.meanAnomalyDotDeg * centuries) * DEG_TO_RAD,
  );
  return out;
}

/** Allocates and returns osculating orbital elements at Julian Date `jd`. */
export function evaluateOsculatingElements(
  elem: KeplerianEphemerisElement,
  jd: number,
): OsculatingElements {
  return evaluateOsculatingElementsInto(elem, jd, {
    a: 0,
    e: 0,
    iRad: 0,
    omegaNodeRad: 0,
    argPerihelionRad: 0,
    meanAnomalyRad: 0,
  });
}

/**
 * Projects a perifocal 2D vector `(xOrb, yOrb)` onto right-handed J2000 ecliptic coordinates
 * (`+X` vernal equinox, `+Y` +90 deg ecliptic longitude, `+Z` north ecliptic pole).
 */
export function projectPerifocalToEcliptic(
  xOrb: number,
  yOrb: number,
  omegaNodeRad: number,
  iRad: number,
  argPerihelionRad: number,
  out: Vec3,
): Vec3 {
  const cosO = Math.cos(omegaNodeRad);
  const sinO = Math.sin(omegaNodeRad);
  const cosW = Math.cos(argPerihelionRad);
  const sinW = Math.sin(argPerihelionRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const px = cosO * cosW - sinO * sinW * cosI;
  const py = sinO * cosW + cosO * sinW * cosI;
  const pz = sinW * sinI;

  const qx = -cosO * sinW - sinO * cosW * cosI;
  const qy = -sinO * sinW + cosO * cosW * cosI;
  const qz = cosW * sinI;

  out.x = px * xOrb + qx * yOrb;
  out.y = py * xOrb + qy * yOrb;
  out.z = pz * xOrb + qz * yOrb;
  return out;
}

/**
 * Projects a perifocal 2D vector `(xOrb, yOrb)` into Babylon.js scene coordinates
 * (`scene.x = ecliptic.X`, `scene.y = ecliptic.Z`, `scene.z = ecliptic.Y`),
 * placing the north ecliptic pole along `+Y` and preserving prograde counter-clockwise motion.
 */
export function projectPerifocalToScene(
  xOrb: number,
  yOrb: number,
  omegaNodeRad: number,
  iRad: number,
  argPerihelionRad: number,
  out: Vec3,
): Vec3 {
  projectPerifocalToEcliptic(xOrb, yOrb, omegaNodeRad, iRad, argPerihelionRad, out);
  const eclipticY = out.y;
  out.y = out.z;
  out.z = eclipticY;
  return out;
}

/** Computes instantaneous orbital speed in km/s via the vis-viva equation. */
export function computeVisVivaSpeedKmS(distanceAU: number, semiMajorAxisAU: number): number {
  if (!Number.isFinite(distanceAU) || !Number.isFinite(semiMajorAxisAU) || distanceAU <= 0 || semiMajorAxisAU <= 0) {
    return 0;
  }
  const term = 2 / distanceAU - 1 / semiMajorAxisAU;
  return term > 0 ? GAUSS_V0_KM_S * Math.sqrt(term) : 0;
}

/** Computes full J2000 heliocentric 3D state (`r` in AU, `v` in km/s, anomalies, ecliptic coords). */
export function computeHeliocentricState(bodyId: string, jd: number): HeliocentricState | null {
  const elem = EPHEMERIS_BY_ID.get(bodyId);
  if (!elem) return null;

  const osc = evaluateOsculatingElements(elem, jd);
  const E = solveKeplerEquation(osc.meanAnomalyRad, osc.e);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const sqrtOneMinusESq = Math.sqrt(Math.max(0, 1 - osc.e * osc.e));

  const xOrb = osc.a * (cosE - osc.e);
  const yOrb = osc.a * sqrtOneMinusESq * sinE;
  const rUnit = Math.max(1e-9, 1 - osc.e * cosE);
  const distanceAU = osc.a * rUnit;

  const positionAU: Vec3 = {x: 0, y: 0, z: 0};
  projectPerifocalToEcliptic(
    xOrb,
    yOrb,
    osc.omegaNodeRad,
    osc.iRad,
    osc.argPerihelionRad,
    positionAU,
  );

  const velScale = GAUSS_V0_KM_S / (Math.sqrt(osc.a) * rUnit);
  const vxOrb = -velScale * sinE;
  const vyOrb = velScale * sqrtOneMinusESq * cosE;
  const velocityKmS: Vec3 = {x: 0, y: 0, z: 0};
  projectPerifocalToEcliptic(
    vxOrb,
    vyOrb,
    osc.omegaNodeRad,
    osc.iRad,
    osc.argPerihelionRad,
    velocityKmS,
  );

  const speedKmS = Math.hypot(velocityKmS.x, velocityKmS.y, velocityKmS.z);
  const trueAnomalyRad = wrapTwoPi(
    Math.atan2(sqrtOneMinusESq * sinE, cosE - osc.e),
  );
  const eclipticLongitudeDeg = wrapDeg360(
    Math.atan2(positionAU.y, positionAU.x) * RAD_TO_DEG,
  );
  const eclipticLatitudeDeg =
    Math.atan2(positionAU.z, Math.hypot(positionAU.x, positionAU.y)) * RAD_TO_DEG;

  return {
    positionAU,
    velocityKmS,
    distanceAU,
    speedKmS,
    trueAnomalyRad,
    eccentricAnomalyRad: E,
    meanAnomalyRad: osc.meanAnomalyRad,
    eclipticLongitudeDeg,
    eclipticLatitudeDeg,
    semiMajorAxisAU: osc.a,
    eccentricity: osc.e,
  };
}

/** Computes Earth-centered (geocentric) J2000 ecliptic longitude in degrees [0, 360). */
export function computeGeocentricEclipticLongitudeDeg(
  bodyId: string,
  jd: number,
): number | null {
  const target = computeHeliocentricState(bodyId, jd);
  const earth = computeHeliocentricState('earth', jd);
  if (!target || !earth) return null;

  const dx = target.positionAU.x - earth.positionAU.x;
  const dy = target.positionAU.y - earth.positionAU.y;
  if (dx === 0 && dy === 0) return 0;
  return wrapDeg360(Math.atan2(dy, dx) * RAD_TO_DEG);
}

/** Computes the 3D angular separation (degrees) between two heliocentric position vectors. */
export function computeAngularSeparationDeg(a: Vec3, b: Vec3): number {
  const magA = Math.hypot(a.x, a.y, a.z);
  const magB = Math.hypot(b.x, b.y, b.z);
  if (magA <= 0 || magB <= 0) return 0;
  const cosTheta = Math.max(
    -1,
    Math.min(1, (a.x * b.x + a.y * b.y + a.z * b.z) / (magA * magB)),
  );
  return Math.acos(cosTheta) * RAD_TO_DEG;
}

/** Returns the ephemeris orbital period in Earth days for a heliocentric body. */
export function getEphemerisOrbitalPeriodDays(bodyId: string): number | null {
  const elem = EPHEMERIS_BY_ID.get(bodyId);
  if (!elem || elem.meanAnomalyDotDeg <= 0) return null;
  return (360 / elem.meanAnomalyDotDeg) * DAYS_PER_JULIAN_CENTURY;
}

/**
 * Computes normalized ion tail (`+r̂`, strictly anti-solar) and dust tail (`0.80 * +r̂ - 0.42 * v̂`)
 * unit vectors in place without heap allocations.
 */
export function computeCometTailDirections(
  positionVec: Readonly<Vec3>,
  velocityVec: Readonly<Vec3>,
  outIon: Vec3,
  outDust: Vec3,
): void {
  const posLen = Math.hypot(positionVec.x, positionVec.y, positionVec.z);
  if (!Number.isFinite(posLen) || posLen < 1e-12) {
    outIon.x = 0;
    outIon.y = 0;
    outIon.z = 1;
    outDust.x = 0;
    outDust.y = 0;
    outDust.z = 1;
    return;
  }
  const rx = positionVec.x / posLen;
  const ry = positionVec.y / posLen;
  const rz = positionVec.z / posLen;
  outIon.x = rx;
  outIon.y = ry;
  outIon.z = rz;

  const velLen = Math.hypot(velocityVec.x, velocityVec.y, velocityVec.z);
  if (!Number.isFinite(velLen) || velLen < 1e-12) {
    outDust.x = rx;
    outDust.y = ry;
    outDust.z = rz;
    return;
  }
  const vx = velocityVec.x / velLen;
  const vy = velocityVec.y / velLen;
  const vz = velocityVec.z / velLen;

  const dx = 0.8 * rx - 0.42 * vx;
  const dy = 0.8 * ry - 0.42 * vy;
  const dz = 0.8 * rz - 0.42 * vz;
  const dustLen = Math.hypot(dx, dy, dz);
  if (!Number.isFinite(dustLen) || dustLen < 1e-12) {
    outDust.x = rx;
    outDust.y = ry;
    outDust.z = rz;
    return;
  }
  outDust.x = dx / dustLen;
  outDust.y = dy / dustLen;
  outDust.z = dz / dustLen;
}

/**
 * Evaluates strictly monotonically decreasing coma and tail scales/opacities vs. heliocentric distance (AU).
 */
export function computeCometActivityInto(
  distanceAU: number,
  out: CometActivityMetrics,
): CometActivityMetrics {
  const r = Number.isFinite(distanceAU) ? Math.max(0.25, distanceAU) : 35;
  const activity = 1 / (1 + 0.18 * Math.pow(r, 1.85));
  const dustPower = Math.pow(activity, 1.15);
  out.activity = activity;
  out.comaScale = 0.18 + 1.12 * Math.pow(activity, 0.7);
  out.comaOpacity = 0.04 + 0.96 * activity;
  out.ionTailScale = 0.08 + 1.32 * activity;
  out.ionTailOpacity = 0.02 + 0.98 * activity;
  out.dustTailScale = 0.06 + 1.18 * dustPower;
  out.dustTailOpacity = 0.015 + 0.985 * dustPower;
  return out;
}

/**
 * Evaluates a comet's physical distance/speed (AU, km/s), activity metrics, and scene-frame
 * ion/dust tail unit directions into `out` with zero heap allocations.
 */
export function computeCometTailStateInto(
  bodyId: string,
  jd: number,
  out: CometTailState,
  visualEccentricityOverride?: number,
): boolean {
  const elem = EPHEMERIS_BY_ID.get(bodyId);
  if (!elem) return false;

  evaluateOsculatingElementsInto(elem, jd, SCRATCH_COMET_OSC);
  const ePhys = SCRATCH_COMET_OSC.e;
  const ePhysAnom = solveKeplerEquation(SCRATCH_COMET_OSC.meanAnomalyRad, ePhys);
  const rUnitPhys = Math.max(1e-9, 1 - ePhys * Math.cos(ePhysAnom));
  const distanceAU = SCRATCH_COMET_OSC.a * rUnitPhys;
  out.distanceAU = distanceAU;
  out.speedKmS = computeVisVivaSpeedKmS(distanceAU, SCRATCH_COMET_OSC.a);
  computeCometActivityInto(distanceAU, out.metrics);

  const eDir =
    visualEccentricityOverride !== undefined
      ? Math.max(0, Math.min(0.99, visualEccentricityOverride))
      : ePhys;
  const E =
    eDir === ePhys ? ePhysAnom : solveKeplerEquation(SCRATCH_COMET_OSC.meanAnomalyRad, eDir);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const sqrtOneMinusESq = Math.sqrt(Math.max(0, 1 - eDir * eDir));

  projectPerifocalToScene(
    cosE - eDir,
    sqrtOneMinusESq * sinE,
    SCRATCH_COMET_OSC.omegaNodeRad,
    SCRATCH_COMET_OSC.iRad,
    SCRATCH_COMET_OSC.argPerihelionRad,
    SCRATCH_COMET_POS,
  );
  projectPerifocalToScene(
    -sinE,
    sqrtOneMinusESq * cosE,
    SCRATCH_COMET_OSC.omegaNodeRad,
    SCRATCH_COMET_OSC.iRad,
    SCRATCH_COMET_OSC.argPerihelionRad,
    SCRATCH_COMET_VEL,
  );

  computeCometTailDirections(
    SCRATCH_COMET_POS,
    SCRATCH_COMET_VEL,
    out.ionDirectionScene,
    out.dustDirectionScene,
  );
  return true;
}
