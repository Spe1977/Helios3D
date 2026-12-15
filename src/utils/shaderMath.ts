import type {Vec3} from './ephemerisMath';

const ORIGIN_SUN: Vec3 = {x: 0, y: 0, z: 0};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes per-frame solar plasma animation step synchronized with play state,
 * simulation speed, and time direction while keeping high speeds smooth.
 */
export function computeSolarPlasmaTimeStep(
  dtSec: number,
  isPlaying: boolean,
  timeScaleDaysPerSec: number,
  timeDirection: 1 | -1,
): number {
  if (
    !isPlaying ||
    !Number.isFinite(dtSec) ||
    dtSec <= 0 ||
    !Number.isFinite(timeScaleDaysPerSec) ||
    timeScaleDaysPerSec <= 0
  ) {
    return 0;
  }
  return timeDirection * dtSec * (0.35 + 0.18 * Math.log1p(timeScaleDaysPerSec));
}

/**
 * Quadratic solar limb darkening law (Eddington approximation) matching solar photosphere falloff.
 */
export function computeSolarLimbDarkening(cosTheta: number): number {
  const mu = clamp(Number.isFinite(cosTheta) ? cosTheta : 0, 0, 1);
  const oneMinusMu = 1 - mu;
  return 1 - 0.42 * oneMinusMu - 0.22 * oneMinusMu * oneMinusMu;
}

/**
 * Computes analytical spherical planet shadow factor [0..1] cast onto a ring point away from the Sun.
 */
export function computePlanetShadowOnRing(
  ringPointWorld: Readonly<Vec3>,
  planetCenterWorld: Readonly<Vec3>,
  planetRadius: number,
  sunPosWorld: Readonly<Vec3> = ORIGIN_SUN,
): number {
  if (!Number.isFinite(planetRadius) || planetRadius <= 0) {
    return 1;
  }
  const sx = sunPosWorld.x - ringPointWorld.x;
  const sy = sunPosWorld.y - ringPointWorld.y;
  const sz = sunPosWorld.z - ringPointWorld.z;
  const sLen = Math.hypot(sx, sy, sz);
  if (sLen <= 1e-6) {
    return 1;
  }
  const toSunX = sx / sLen;
  const toSunY = sy / sLen;
  const toSunZ = sz / sLen;

  const ocX = ringPointWorld.x - planetCenterWorld.x;
  const ocY = ringPointWorld.y - planetCenterWorld.y;
  const ocZ = ringPointWorld.z - planetCenterWorld.z;

  const tClosest = -(ocX * toSunX + ocY * toSunY + ocZ * toSunZ);
  if (tClosest <= 0) {
    return 1;
  }

  const perpX = ocX + tClosest * toSunX;
  const perpY = ocY + tClosest * toSunY;
  const perpZ = ocZ + tClosest * toSunZ;
  const dPerp = Math.hypot(perpX, perpY, perpZ);
  const penumbra = 0.045 * planetRadius;
  return smoothstep(planetRadius - penumbra, planetRadius + penumbra, dPerp);
}

/**
 * Computes analytical ring shadow transmission factor [0.22..1.0] cast onto Saturn's sunlit hemisphere,
 * respecting Saturn's axial tilt, C/B/A ring optical density, Cassini Division, and Encke gap.
 */
export function computeRingShadowOnPlanet(
  surfacePointWorld: Readonly<Vec3>,
  surfaceNormalWorld: Readonly<Vec3>,
  planetCenterWorld: Readonly<Vec3>,
  ringNormalWorld: Readonly<Vec3>,
  ringInnerRadius: number,
  ringOuterRadius: number,
  sunPosWorld: Readonly<Vec3> = ORIGIN_SUN,
): number {
  const sx = sunPosWorld.x - surfacePointWorld.x;
  const sy = sunPosWorld.y - surfacePointWorld.y;
  const sz = sunPosWorld.z - surfacePointWorld.z;
  const sLen = Math.hypot(sx, sy, sz);
  if (sLen <= 1e-6) {
    return 1;
  }
  const toSunX = sx / sLen;
  const toSunY = sy / sLen;
  const toSunZ = sz / sLen;

  const nLen = Math.hypot(surfaceNormalWorld.x, surfaceNormalWorld.y, surfaceNormalWorld.z);
  if (nLen <= 1e-6) {
    return 1;
  }
  const nx = surfaceNormalWorld.x / nLen;
  const ny = surfaceNormalWorld.y / nLen;
  const nz = surfaceNormalWorld.z / nLen;

  const sunLit = smoothstep(-0.04, 0.14, nx * toSunX + ny * toSunY + nz * toSunZ);
  if (sunLit <= 0.001) {
    return 1;
  }

  const rnLen = Math.hypot(ringNormalWorld.x, ringNormalWorld.y, ringNormalWorld.z);
  if (rnLen <= 1e-6) {
    return 1;
  }
  const rnx = ringNormalWorld.x / rnLen;
  const rny = ringNormalWorld.y / rnLen;
  const rnz = ringNormalWorld.z / rnLen;

  const denom = toSunX * rnx + toSunY * rny + toSunZ * rnz;
  if (Math.abs(denom) <= 1e-4) {
    return 1;
  }

  const relX = surfacePointWorld.x - planetCenterWorld.x;
  const relY = surfacePointWorld.y - planetCenterWorld.y;
  const relZ = surfacePointWorld.z - planetCenterWorld.z;
  const tHit = -(relX * rnx + relY * rny + relZ * rnz) / denom;
  if (tHit <= 0) {
    return 1;
  }

  const hitX = relX + tHit * toSunX;
  const hitY = relY + tHit * toSunY;
  const hitZ = relZ + tHit * toSunZ;
  const rHit = Math.hypot(hitX, hitY, hitZ);

  const edgeOuter = ringOuterRadius * 0.98;
  const u = (rHit - ringInnerRadius) / Math.max(1e-4, edgeOuter - ringInnerRadius);
  if (u < 0 || u > 1) {
    return 1;
  }

  // Optical density matching createRingTexture: C-ring -> dense B-ring -> Cassini Division -> A-ring + Encke gap
  const bRingMask = smoothstep(0.14, 0.2, u);
  const aRingMask = smoothstep(0.61, 0.65, u);
  let density = mix(0.22, 0.78, bRingMask);
  density = mix(density, 0.56, aRingMask);

  const cassiniGap =
    smoothstep(0.555, 0.575, u) * (1 - smoothstep(0.615, 0.635, u));
  density *= 1 - 0.9 * cassiniGap;

  const enckeGap =
    smoothstep(0.835, 0.846, u) * (1 - smoothstep(0.858, 0.87, u));
  density *= 1 - 0.55 * enckeGap;

  const edgeSoft = smoothstep(0, 0.04, u) * (1 - smoothstep(0.96, 1, u));
  return mix(0.22, 1.0, 1 - density * edgeSoft * sunLit);
}

/**
 * Evaluates Earth night-lights terminator mask [0..1]: 0 on daylight side, twilight ramp across
 * [-0.18, 0.08], and 1.0 on the dark night hemisphere.
 */
export function computeEarthNightTerminatorFactor(
  worldNormal: Readonly<Vec3>,
  worldPosition: Readonly<Vec3>,
  sunPosWorld: Readonly<Vec3> = ORIGIN_SUN,
): number {
  const sx = sunPosWorld.x - worldPosition.x;
  const sy = sunPosWorld.y - worldPosition.y;
  const sz = sunPosWorld.z - worldPosition.z;
  const sLen = Math.hypot(sx, sy, sz);
  const nLen = Math.hypot(worldNormal.x, worldNormal.y, worldNormal.z);
  if (sLen <= 1e-6 || nLen <= 1e-6) {
    return 0;
  }
  const ndl =
    (worldNormal.x * sx + worldNormal.y * sy + worldNormal.z * sz) / (nLen * sLen);
  return 1 - smoothstep(-0.18, 0.08, ndl);
}

export interface AdaptiveBadgeTransform {
  readonly scale: number;
  readonly alpha: number;
  readonly yOffset: number;
}

/**
 * Computes distance-aware billboard scaling, opacity fade, and vertical clearance for
 * apsis/node badges (`q`, `Q`, `☊`, `☋`) so close-ups (e.g. Halley perihelion) stay crisp.
 */
export function computeAdaptiveBadgeTransform(
  cameraDistance: number,
  baseBadgeWidth: number,
  markerRadius: number,
): AdaptiveBadgeTransform {
  const safeDist = Number.isFinite(cameraDistance) ? Math.max(0, cameraDistance) : 50;
  const safeWidth = Math.max(1e-4, baseBadgeWidth);
  const safeMarker = Math.max(0, markerRadius);

  const minWidth = Math.max(0.26, safeWidth * 0.14);
  const maxWidth = safeWidth * 1.12;
  const desiredWidth = clamp(safeDist * 0.052, minWidth, maxWidth);
  const scale = desiredWidth / safeWidth;

  let alpha = 0;
  if (safeDist >= 0.35) {
    const fadeT = clamp((safeDist - 0.35) / 4.15, 0, 1);
    alpha = 0.25 + 0.7 * (fadeT * fadeT * (3 - 2 * fadeT));
  }

  const yOffset = safeMarker * (1.25 + 0.65 * scale) + safeWidth * 0.72 * scale * 0.56;
  return {scale, alpha, yOffset};
}

/**
 * Softens grazing side silhouettes of comet ion/dust tail cones using view-normal alignment.
 */
export function computeCometTailLateralFalloff(normalDotView: number): number {
  const safeDot = Number.isFinite(normalDotView) ? clamp(Math.abs(normalDotView), 0, 1) : 0;
  return Math.pow(safeDot, 1.65);
}
