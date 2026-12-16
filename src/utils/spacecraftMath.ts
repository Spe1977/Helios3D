import {EPHEMERIS_BY_ID} from '../data/ephemerisJ2000';
import {SOLAR_SYSTEM_BODIES} from '../data/solarSystemData';
import {
  SPACECRAFT_BY_ID,
  SPACECRAFT_TRAJECTORY_SPECS,
  type ParkerOrbitalPhase,
  type SpacecraftCruiseSpec,
} from '../data/spacecraftData';
import type {ScaleMode, SpacecraftId, SpacecraftStatus} from '../types/astronomy';
import {getVisualOrbitRadius} from './astronomyMath';
import {
  AU_KM,
  computeVisVivaSpeedKmS,
  elapsedDaysToJulianDate,
  evaluateOsculatingElementsInto,
  projectPerifocalToEcliptic,
  solveKeplerEquation,
  type OsculatingElements,
  type Vec3,
} from './ephemerisMath';

export interface SpacecraftState {
  readonly id: SpacecraftId;
  readonly jd: number;
  readonly isLaunched: boolean;
  readonly status: SpacecraftStatus;
  readonly positionAU: Vec3 | null;
  readonly distanceFromSunAU: number;
  readonly speedKmS: number;
  readonly eclipticLongitudeDeg: number;
  readonly eclipticLatitudeDeg: number;
}

export interface SpacecraftTelemetry {
  readonly id: SpacecraftId;
  readonly julianDate: number;
  readonly isLaunched: boolean;
  readonly status: SpacecraftStatus;
  readonly distanceFromSunAU: number;
  readonly distanceFromSunMillionKm: number;
  readonly distanceFromEarthAU: number;
  readonly distanceFromEarthMillionKm: number;
  readonly lightTimeFromEarthSeconds: number;
  readonly speedKmS: number;
  readonly eclipticLongitudeDeg: number;
  readonly eclipticLatitudeDeg: number;
}

export interface SampledSpacecraftTrajectory {
  readonly pastPoints: Vec3[];
  readonly futurePoints: Vec3[];
}

interface RadiusAnchor {
  readonly rAU: number;
  readonly rScene: number;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
const TWO_PI = Math.PI * 2;
const DAYS_PER_YEAR = 365.25;
const SECONDS_PER_DAY = 86_400;
const SPEED_OF_LIGHT_KM_PER_S = 299_792.458;
const GAUSS_K_RAD_PER_DAY = 0.017_202_098_95;

// Module-level scratch buffers for zero-allocation per-frame evaluation
const SCRATCH_OSC: OsculatingElements = {
  a: 1,
  e: 0,
  iRad: 0,
  omegaNodeRad: 0,
  argPerihelionRad: 0,
  meanAnomalyRad: 0,
};
const SCRATCH_NODE_A: Vec3 = {x: 0, y: 0, z: 0};
const SCRATCH_NODE_B: Vec3 = {x: 0, y: 0, z: 0};
const SCRATCH_NODE_PREV: Vec3 = {x: 0, y: 0, z: 0};
const SCRATCH_AU_A: Vec3 = {x: 0, y: 0, z: 0};
const SCRATCH_AU_B: Vec3 = {x: 0, y: 0, z: 0};
const SCRATCH_EARTH_AU: Vec3 = {x: 0, y: 0, z: 0};

function buildScaleAnchors(scaleMode: ScaleMode): readonly RadiusAnchor[] {
  const anchors: RadiusAnchor[] = [
    {rAU: 0, rScene: scaleMode === 'proportional' ? 24.0 : 4.8},
    {rAU: 0.045, rScene: scaleMode === 'proportional' ? 26.5 : 6.0},
  ];
  for (const body of SOLAR_SYSTEM_BODIES) {
    if (body.parentId !== null || body.category === 'star' || body.category === 'comet') {
      continue;
    }
    const ephem = EPHEMERIS_BY_ID.get(body.id);
    if (!ephem) continue;
    anchors.push({
      rAU: ephem.a,
      rScene: getVisualOrbitRadius(body, scaleMode),
    });
  }
  anchors.sort((a, b) => a.rAU - b.rAU);
  return anchors;
}

const ANCHORS_EXPLORATION = buildScaleAnchors('exploration');
const ANCHORS_PROPORTIONAL = buildScaleAnchors('proportional');

function wrapDeg360(deg: number): number {
  const m = deg % 360;
  const wrapped = m < 0 ? m + 360 : m;
  return wrapped >= 360 ? 0 : wrapped;
}

function evaluateBodyEclipticAuInto(bodyId: string, jd: number, out: Vec3): boolean {
  const elem = EPHEMERIS_BY_ID.get(bodyId);
  if (!elem) return false;

  evaluateOsculatingElementsInto(elem, jd, SCRATCH_OSC);
  const E = solveKeplerEquation(SCRATCH_OSC.meanAnomalyRad, SCRATCH_OSC.e);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const sqrtOneMinusESq = Math.sqrt(Math.max(0, 1 - SCRATCH_OSC.e * SCRATCH_OSC.e));
  const xOrb = SCRATCH_OSC.a * (cosE - SCRATCH_OSC.e);
  const yOrb = SCRATCH_OSC.a * sqrtOneMinusESq * sinE;

  projectPerifocalToEcliptic(
    xOrb,
    yOrb,
    SCRATCH_OSC.omegaNodeRad,
    SCRATCH_OSC.iRad,
    SCRATCH_OSC.argPerihelionRad,
    out,
  );
  return true;
}

export function selectParkerPhase(
  phases: readonly ParkerOrbitalPhase[],
  jd: number,
): ParkerOrbitalPhase {
  let active = phases[0];
  for (let i = 1; i < phases.length; i++) {
    if (jd >= phases[i].startJd) {
      active = phases[i];
    }
  }
  return active;
}

function evaluateParkerPositionInto(
  phase: ParkerOrbitalPhase,
  jd: number,
  out: Vec3,
): number {
  const nRadPerDay = GAUSS_K_RAD_PER_DAY / Math.pow(phase.a, 1.5);
  const rawM = nRadPerDay * (jd - phase.epochJd);
  const meanAnomaly = ((rawM % TWO_PI) + TWO_PI) % TWO_PI;
  const E = solveKeplerEquation(meanAnomaly, phase.e);
  const cosE = Math.cos(E);
  const sinE = Math.sin(E);
  const sqrtOneMinusESq = Math.sqrt(Math.max(0, 1 - phase.e * phase.e));

  const xOrb = phase.a * (cosE - phase.e);
  const yOrb = phase.a * sqrtOneMinusESq * sinE;
  projectPerifocalToEcliptic(
    xOrb,
    yOrb,
    phase.omegaNodeDeg * DEG_TO_RAD,
    phase.iDeg * DEG_TO_RAD,
    phase.argPerihelionDeg * DEG_TO_RAD,
    out,
  );

  return Math.max(1e-6, phase.a * (1 - phase.e * cosE));
}

function evaluateOutwardPositionInto(
  spec: SpacecraftCruiseSpec,
  jd: number,
  out: Vec3,
): void {
  const {nodes} = spec;
  const first = nodes[0];
  if (jd <= first.jd) {
    evaluateBodyEclipticAuInto(first.bodyId, first.jd, out);
    return;
  }

  // Segment between two planetary encounter nodes using prograde unwrapped spherical interpolation
  for (let i = 0; i < nodes.length - 1; i++) {
    const n0 = nodes[i];
    const n1 = nodes[i + 1];
    if (jd <= n1.jd) {
      evaluateBodyEclipticAuInto(n0.bodyId, n0.jd, SCRATCH_NODE_A);
      evaluateBodyEclipticAuInto(n1.bodyId, n1.jd, SCRATCH_NODE_B);

      const r0 = Math.hypot(SCRATCH_NODE_A.x, SCRATCH_NODE_A.y, SCRATCH_NODE_A.z);
      const r1 = Math.hypot(SCRATCH_NODE_B.x, SCRATCH_NODE_B.y, SCRATCH_NODE_B.z);
      const lon0 = Math.atan2(SCRATCH_NODE_A.y, SCRATCH_NODE_A.x);
      const lon1 = Math.atan2(SCRATCH_NODE_B.y, SCRATCH_NODE_B.x);
      const lat0 = Math.asin(Math.max(-1, Math.min(1, SCRATCH_NODE_A.z / Math.max(1e-9, r0))));
      const lat1 = Math.asin(Math.max(-1, Math.min(1, SCRATCH_NODE_B.z / Math.max(1e-9, r1))));

      let dLon = lon1 - lon0;
      while (dLon < 0) dLon += TWO_PI;
      if (dLon > 1.85 * Math.PI) {
        dLon -= TWO_PI;
      }

      const span = Math.max(1e-6, n1.jd - n0.jd);
      const t = Math.max(0, Math.min(1, (jd - n0.jd) / span));
      const r = r0 + (r1 - r0) * t;
      const lon = lon0 + dLon * t;
      const lat = lat0 + (lat1 - lat0) * t;
      const cosLat = Math.cos(lat);

      out.x = r * cosLat * Math.cos(lon);
      out.y = r * cosLat * Math.sin(lon);
      out.z = r * Math.sin(lat);
      return;
    }
  }

  // Post-final-encounter hyperbolic cruise leg
  const last = nodes[nodes.length - 1];
  evaluateBodyEclipticAuInto(last.bodyId, last.jd, SCRATCH_NODE_B);

  let ux: number;
  let uy: number;
  let uz: number;
  if (spec.asymptoteLonDeg !== null && spec.asymptoteLatDeg !== null) {
    const lonRad = spec.asymptoteLonDeg * DEG_TO_RAD;
    const latRad = spec.asymptoteLatDeg * DEG_TO_RAD;
    const cosLat = Math.cos(latRad);
    ux = cosLat * Math.cos(lonRad);
    uy = cosLat * Math.sin(lonRad);
    uz = Math.sin(latRad);
  } else {
    const prev = nodes[Math.max(0, nodes.length - 2)];
    evaluateBodyEclipticAuInto(prev.bodyId, prev.jd, SCRATCH_NODE_PREV);
    const dx = SCRATCH_NODE_B.x - SCRATCH_NODE_PREV.x;
    const dy = SCRATCH_NODE_B.y - SCRATCH_NODE_PREV.y;
    const dz = SCRATCH_NODE_B.z - SCRATCH_NODE_PREV.z;
    const len = Math.max(1e-9, Math.hypot(dx, dy, dz));
    ux = dx / len;
    uy = dy / len;
    uz = dz / len;
  }

  const dtYears = Math.max(0, (jd - last.jd) / DAYS_PER_YEAR);
  const speedAuPerYear = (spec.asymptoteSpeedKmS * SECONDS_PER_DAY * DAYS_PER_YEAR) / AU_KM;
  const boostAU = spec.hyperbolicBoostAU * (1 - Math.exp(-dtYears / 3.0));
  const travelAU = speedAuPerYear * dtYears + boostAU;

  out.x = SCRATCH_NODE_B.x + ux * travelAU;
  out.y = SCRATCH_NODE_B.y + uy * travelAU;
  out.z = SCRATCH_NODE_B.z + uz * travelAU;
}

function evaluateSpacecraftAuInto(
  id: SpacecraftId,
  jd: number,
  outAU: Vec3,
): {isLaunched: boolean; status: SpacecraftStatus; distanceAU: number; speedKmS: number} {
  const def = SPACECRAFT_BY_ID.get(id);
  const spec = SPACECRAFT_TRAJECTORY_SPECS[id];
  if (!def || !spec || !Number.isFinite(jd) || jd < def.launchJd) {
    return {
      isLaunched: false,
      status: 'pre_launch',
      distanceAU: 0,
      speedKmS: 0,
    };
  }

  const status: SpacecraftStatus =
    def.heliopauseJd !== undefined && jd >= def.heliopauseJd ? 'interstellar' : 'active';

  if (spec.kind === 'kepler_phases') {
    const phase = selectParkerPhase(spec.phases, jd);
    const distanceAU = evaluateParkerPositionInto(phase, jd, outAU);
    const speedKmS = computeVisVivaSpeedKmS(distanceAU, phase.a);
    return {isLaunched: true, status, distanceAU, speedKmS};
  }

  evaluateOutwardPositionInto(spec, jd, outAU);
  const distanceAU = Math.hypot(outAU.x, outAU.y, outAU.z);

  const dt = 0.5;
  const jdA = Math.max(def.launchJd, jd - dt);
  const jdB = jdA + dt * 2;
  evaluateOutwardPositionInto(spec, jdA, SCRATCH_AU_A);
  evaluateOutwardPositionInto(spec, jdB, SCRATCH_AU_B);
  const stepAU = Math.hypot(
    SCRATCH_AU_B.x - SCRATCH_AU_A.x,
    SCRATCH_AU_B.y - SCRATCH_AU_A.y,
    SCRATCH_AU_B.z - SCRATCH_AU_A.z,
  );
  const speedKmS = (stepAU * AU_KM) / ((jdB - jdA) * SECONDS_PER_DAY);

  return {isLaunched: true, status, distanceAU, speedKmS};
}

/**
 * Maps a heliocentric distance in AU smoothly and monotonically onto scene units in
 * either `exploration` or `proportional` scale mode, preserving inner-Parker clearance
 * outside the Sun and logarithmic outer compression into interstellar space.
 */
export function mapAuRadiusToScene(rAU: number, scaleMode: ScaleMode): number {
  const anchors = scaleMode === 'proportional' ? ANCHORS_PROPORTIONAL : ANCHORS_EXPLORATION;
  const safeR = Number.isFinite(rAU) ? Math.max(0, rAU) : 0;

  if (safeR <= anchors[0].rAU) {
    return anchors[0].rScene;
  }

  for (let i = 0; i < anchors.length - 1; i++) {
    const a0 = anchors[i];
    const a1 = anchors[i + 1];
    if (safeR <= a1.rAU) {
      const t = (safeR - a0.rAU) / Math.max(1e-9, a1.rAU - a0.rAU);
      return a0.rScene + (a1.rScene - a0.rScene) * t;
    }
  }

  const last = anchors[anchors.length - 1];
  const outerGain = scaleMode === 'proportional' ? 68 : 48;
  return last.rScene + outerGain * Math.log1p((safeR - last.rAU) / 28);
}

/**
 * Projects a J2000 ecliptic heliocentric position vector (in AU) into Babylon.js scene
 * coordinates (`scene.x = ecl.x`, `scene.y = ecl.z`, `scene.z = ecl.y`) without allocations.
 */
export function mapHeliocentricAuToScene(
  posAU: Readonly<Vec3>,
  scaleMode: ScaleMode,
  outScene: Vec3,
): Vec3 {
  const rAU = Math.hypot(posAU.x, posAU.y, posAU.z);
  if (!Number.isFinite(rAU) || rAU < 1e-9) {
    outScene.x = 0;
    outScene.y = 0;
    outScene.z = 0;
    return outScene;
  }
  const rScene = mapAuRadiusToScene(rAU, scaleMode);
  const scale = rScene / rAU;
  outScene.x = posAU.x * scale;
  outScene.y = posAU.z * scale;
  outScene.z = posAU.y * scale;
  return outScene;
}

/**
 * Computes spacecraft scene position directly into `outScene` with zero heap allocations.
 * Returns false if the spacecraft has not yet launched at Julian Date `jd`.
 */
export function computeSpacecraftPositionSceneInto(
  id: SpacecraftId,
  jd: number,
  scaleMode: ScaleMode,
  outScene: Vec3,
): boolean {
  const def = SPACECRAFT_BY_ID.get(id);
  if (!def || !Number.isFinite(jd) || jd < def.launchJd) return false;

  // Speed estimation uses two other epochs. Keep those samples out of rendering.
  const spec = SPACECRAFT_TRAJECTORY_SPECS[id];
  if (spec.kind === 'kepler_phases') {
    evaluateParkerPositionInto(selectParkerPhase(spec.phases, jd), jd, SCRATCH_AU_A);
  } else {
    evaluateOutwardPositionInto(spec, jd, SCRATCH_AU_A);
  }
  mapHeliocentricAuToScene(SCRATCH_AU_A, scaleMode, outScene);
  return true;
}

/**
 * Evaluates full heliocentric state of a historic spacecraft at Julian Date `jd`.
 */
export function computeSpacecraftState(id: SpacecraftId, jd: number): SpacecraftState {
  const buf: Vec3 = {x: 0, y: 0, z: 0};
  const evalResult = evaluateSpacecraftAuInto(id, jd, buf);
  if (!evalResult.isLaunched) {
    return {
      id,
      jd,
      isLaunched: false,
      status: 'pre_launch',
      positionAU: null,
      distanceFromSunAU: 0,
      speedKmS: 0,
      eclipticLongitudeDeg: 0,
      eclipticLatitudeDeg: 0,
    };
  }

  const eclipticLongitudeDeg = wrapDeg360(Math.atan2(buf.y, buf.x) * RAD_TO_DEG);
  const eclipticLatitudeDeg =
    Math.atan2(buf.z, Math.hypot(buf.x, buf.y)) * RAD_TO_DEG;

  return {
    id,
    jd,
    isLaunched: true,
    status: evalResult.status,
    positionAU: buf,
    distanceFromSunAU: evalResult.distanceAU,
    speedKmS: evalResult.speedKmS,
    eclipticLongitudeDeg,
    eclipticLatitudeDeg,
  };
}

/**
 * Computes live heliocentric + geocentric telemetry for a spacecraft at simulation `elapsedDays`.
 */
export function computeSpacecraftTelemetry(
  id: SpacecraftId,
  elapsedDays: number,
): SpacecraftTelemetry {
  const jd = elapsedDaysToJulianDate(elapsedDays);
  const state = computeSpacecraftState(id, jd);
  if (!state.isLaunched || !state.positionAU) {
    return {
      id,
      julianDate: jd,
      isLaunched: false,
      status: 'pre_launch',
      distanceFromSunAU: 0,
      distanceFromSunMillionKm: 0,
      distanceFromEarthAU: 0,
      distanceFromEarthMillionKm: 0,
      lightTimeFromEarthSeconds: 0,
      speedKmS: 0,
      eclipticLongitudeDeg: 0,
      eclipticLatitudeDeg: 0,
    };
  }

  evaluateBodyEclipticAuInto('earth', jd, SCRATCH_EARTH_AU);
  const distanceFromEarthAU = Math.hypot(
    state.positionAU.x - SCRATCH_EARTH_AU.x,
    state.positionAU.y - SCRATCH_EARTH_AU.y,
    state.positionAU.z - SCRATCH_EARTH_AU.z,
  );
  const distanceFromSunKm = state.distanceFromSunAU * AU_KM;
  const distanceFromEarthKm = distanceFromEarthAU * AU_KM;

  return {
    id,
    julianDate: jd,
    isLaunched: true,
    status: state.status,
    distanceFromSunAU: state.distanceFromSunAU,
    distanceFromSunMillionKm: distanceFromSunKm / 1e6,
    distanceFromEarthAU,
    distanceFromEarthMillionKm: distanceFromEarthKm / 1e6,
    lightTimeFromEarthSeconds: distanceFromEarthKm / SPEED_OF_LIGHT_KM_PER_S,
    speedKmS: state.speedKmS,
    eclipticLongitudeDeg: state.eclipticLongitudeDeg,
    eclipticLatitudeDeg: state.eclipticLatitudeDeg,
  };
}

/**
 * Samples past and projected trajectory points in Babylon.js scene coordinates for 3D rendering.
 */
export function sampleSpacecraftTrajectoryScene(
  id: SpacecraftId,
  currentJd: number,
  scaleMode: ScaleMode,
): SampledSpacecraftTrajectory {
  const def = SPACECRAFT_BY_ID.get(id);
  const spec = SPACECRAFT_TRAJECTORY_SPECS[id];
  if (!def || !spec || !Number.isFinite(currentJd) || currentJd < def.launchJd) {
    return {pastPoints: [], futurePoints: []};
  }

  const pastPoints: Vec3[] = [];
  const futurePoints: Vec3[] = [];

  if (spec.kind === 'kepler_phases') {
    const phase = selectParkerPhase(spec.phases, currentJd);
    const samples = 128;
    const sqrtOneMinusESq = Math.sqrt(Math.max(0, 1 - phase.e * phase.e));
    const omegaRad = phase.omegaNodeDeg * DEG_TO_RAD;
    const incRad = phase.iDeg * DEG_TO_RAD;
    const argRad = phase.argPerihelionDeg * DEG_TO_RAD;

    for (let i = 0; i <= samples; i++) {
      const E = (i / samples) * TWO_PI;
      const xOrb = phase.a * (Math.cos(E) - phase.e);
      const yOrb = phase.a * sqrtOneMinusESq * Math.sin(E);
      projectPerifocalToEcliptic(xOrb, yOrb, omegaRad, incRad, argRad, SCRATCH_AU_A);
      const pt = {x: 0, y: 0, z: 0};
      mapHeliocentricAuToScene(SCRATCH_AU_A, scaleMode, pt);
      pastPoints.push(pt);
    }
    return {pastPoints, futurePoints};
  }

  // Outward probes: densely sample each encounter arc + cruise segment up to currentJd
  const {nodes} = spec;
  for (let i = 0; i < nodes.length - 1; i++) {
    const n0 = nodes[i];
    const n1 = nodes[i + 1];
    if (currentJd < n0.jd) break;
    const endJd = Math.min(currentJd, n1.jd);
    const arcSteps = 20;
    for (let s = 0; s <= arcSteps; s++) {
      if (i > 0 && s === 0) continue;
      const sampleJd = n0.jd + ((endJd - n0.jd) * s) / arcSteps;
      evaluateOutwardPositionInto(spec, sampleJd, SCRATCH_AU_A);
      const pt = {x: 0, y: 0, z: 0};
      mapHeliocentricAuToScene(SCRATCH_AU_A, scaleMode, pt);
      pastPoints.push(pt);
    }
  }

  const lastNode = nodes[nodes.length - 1];
  if (currentJd > lastNode.jd) {
    const spanDays = currentJd - lastNode.jd;
    const cruiseSteps = Math.max(10, Math.min(48, Math.ceil(spanDays / 365.25)));
    for (let s = 1; s <= cruiseSteps; s++) {
      const sampleJd = lastNode.jd + (spanDays * s) / cruiseSteps;
      evaluateOutwardPositionInto(spec, sampleJd, SCRATCH_AU_A);
      const pt = {x: 0, y: 0, z: 0};
      mapHeliocentricAuToScene(SCRATCH_AU_A, scaleMode, pt);
      pastPoints.push(pt);
    }
  }

  // Forward 8-year lookahead line
  const futureYears = 8;
  const futureSteps = 12;
  for (let s = 0; s <= futureSteps; s++) {
    const sampleJd = currentJd + ((futureYears * DAYS_PER_YEAR) * s) / futureSteps;
    evaluateOutwardPositionInto(spec, sampleJd, SCRATCH_AU_A);
    const pt = {x: 0, y: 0, z: 0};
    mapHeliocentricAuToScene(SCRATCH_AU_A, scaleMode, pt);
    futurePoints.push(pt);
  }

  return {pastPoints, futurePoints};
}
