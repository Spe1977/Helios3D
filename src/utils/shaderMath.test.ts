import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAdaptiveBadgeTransform,
  computeCometTailLateralFalloff,
  computeEarthNightTerminatorFactor,
  computePlanetShadowOnRing,
  computeRingShadowOnPlanet,
  computeSolarLimbDarkening,
  computeSolarPlasmaTimeStep,
} from './shaderMath';

test('Solar Plasma Time Step — pauses cleanly, reverses on rewind, and avoids strobing at high speed', () => {
  assert.equal(computeSolarPlasmaTimeStep(0.016, false, 12, 1), 0);
  assert.equal(computeSolarPlasmaTimeStep(0.016, false, 12, -1), 0);
  assert.equal(computeSolarPlasmaTimeStep(0, true, 12, 1), 0);
  assert.equal(computeSolarPlasmaTimeStep(-0.1, true, 12, 1), 0);
  assert.equal(computeSolarPlasmaTimeStep(0.016, true, 0, 1), 0);
  assert.equal(computeSolarPlasmaTimeStep(Number.NaN, true, 12, 1), 0);

  const slow = computeSolarPlasmaTimeStep(0.1, true, 1, 1);
  const med = computeSolarPlasmaTimeStep(0.1, true, 12, 1);
  const fast = computeSolarPlasmaTimeStep(0.1, true, 90, 1);
  assert.ok(slow > 0 && slow < med && med < fast);
  assert.ok(fast / 0.1 < 2.0, 'Solar plasma rate should remain smooth without strobing at 90 d/s');

  const rev = computeSolarPlasmaTimeStep(0.1, true, 12, -1);
  assert.equal(rev, -med);
});

test('Solar Limb Darkening — peaks at disk center and dims monotonically toward the limb', () => {
  const center = computeSolarLimbDarkening(1.0);
  const mid = computeSolarLimbDarkening(0.5);
  const limb = computeSolarLimbDarkening(0.0);

  assert.ok(Math.abs(center - 1.0) < 1e-6);
  assert.ok(center > mid && mid > limb);
  assert.ok(limb >= 0.3 && limb <= 0.42, `Unexpected limb intensity: ${limb}`);
  assert.equal(computeSolarLimbDarkening(2.5), center);
  assert.equal(computeSolarLimbDarkening(-0.5), limb);
});

test('Saturn Planet Shadow on Ring — casts umbra behind planet while leaving sunlit and lateral rings lit', () => {
  const saturnCenter = {x: 0, y: 0, z: 100};
  const planetRadius = 2.65;
  const sunPos = {x: 0, y: 0, z: 0};

  // Point directly behind Saturn along anti-solar vector (0, 0, 100 + 4.0)
  const behindPlanet = computePlanetShadowOnRing(
    {x: 0, y: 0, z: 104.0},
    saturnCenter,
    planetRadius,
    sunPos,
  );
  assert.ok(behindPlanet < 0.05, `Expected full ring umbra behind Saturn, got ${behindPlanet}`);

  // Point on sun-facing side of rings (0, 0, 100 - 4.0)
  const sunwardRing = computePlanetShadowOnRing(
    {x: 0, y: 0, z: 96.0},
    saturnCenter,
    planetRadius,
    sunPos,
  );
  assert.equal(sunwardRing, 1.0);

  // Lateral ansa point outside planet cylinder radius (4.2, 0, 100)
  const lateralRing = computePlanetShadowOnRing(
    {x: 4.2, y: 0, z: 100},
    saturnCenter,
    planetRadius,
    sunPos,
  );
  assert.equal(lateralRing, 1.0);

  // Penumbra transition at true geometric grazing ray boundary (ray from Sun tangent to planet sphere)
  const boundaryRing = computePlanetShadowOnRing(
    {x: planetRadius * 1.04, y: 0, z: 104.0},
    saturnCenter,
    planetRadius,
    sunPos,
  );
  assert.ok(boundaryRing > 0.35 && boundaryRing < 0.65, `Expected smooth penumbra (~0.5) at boundary, got ${boundaryRing}`);
});

test('Saturn Ring Shadow on Planet — casts B-ring shadow, brightens at Cassini Division, and skips night hemisphere', () => {
  const planetCenter = {x: 0, y: 0, z: 100};
  const sunPos = {x: 0, y: 0, z: 0};
  const tiltRad = (26.73 * Math.PI) / 180;
  // Tilted ring plane normal around Z axis (plus subtle X tilt so ray from Sun crosses rings onto day hemisphere)
  const ringNormal = {x: -Math.sin(tiltRad) * 0.55, y: Math.cos(tiltRad), z: -Math.sin(tiltRad) * 0.835};
  const normLen = Math.hypot(ringNormal.x, ringNormal.y, ringNormal.z);
  ringNormal.x /= normLen;
  ringNormal.y /= normLen;
  ringNormal.z /= normLen;

  const planetR = 2.65;
  const ringInner = planetR * 1.28;
  const ringOuter = planetR * 2.38;
  const edgeOuter = ringOuter * 0.98;

  // Choose an intersection radius in the dense B-ring (u = 0.36) and Cassini Division (u = 0.595)
  const sampleAtRingU = (u: number): number => {
    const rRing = ringInner + u * (edgeOuter - ringInner);
    // Construct a point in the ring plane along an equatorial direction perpendicular to ringNormal
    const ref = {x: 1, y: 0, z: 0};
    const dotRN = ref.x * ringNormal.x + ref.y * ringNormal.y + ref.z * ringNormal.z;
    let tx = ref.x - dotRN * ringNormal.x;
    let ty = ref.y - dotRN * ringNormal.y;
    let tz = ref.z - dotRN * ringNormal.z;
    const tLen = Math.hypot(tx, ty, tz);
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    // Second tangent vector in ring plane pointing mostly sunward (-Z)
    let bx = ringNormal.y * tz - ringNormal.z * ty;
    let by = ringNormal.z * tx - ringNormal.x * tz;
    let bz = ringNormal.x * ty - ringNormal.y * tx;
    if (bz > 0) {
      bx = -bx;
      by = -by;
      bz = -bz;
    }

    const ringHitWorld = {
      x: planetCenter.x + bx * rRing,
      y: planetCenter.y + by * rRing,
      z: planetCenter.z + bz * rRing,
    };
    // Backtrack away from Sun onto the planet's sunlit sphere surface
    const toSunFromHitX = sunPos.x - ringHitWorld.x;
    const toSunFromHitY = sunPos.y - ringHitWorld.y;
    const toSunFromHitZ = sunPos.z - ringHitWorld.z;
    const dLen = Math.hypot(toSunFromHitX, toSunFromHitY, toSunFromHitZ);
    const dirX = toSunFromHitX / dLen;
    const dirY = toSunFromHitY / dLen;
    const dirZ = toSunFromHitZ / dLen;

    // Solve | (ringHit - s * dir) - planetCenter |^2 = planetR^2 with s > 0
    const rx = ringHitWorld.x - planetCenter.x;
    const ry = ringHitWorld.y - planetCenter.y;
    const rz = ringHitWorld.z - planetCenter.z;
    const bCoef = rx * dirX + ry * dirY + rz * dirZ;
    const cCoef = rx * rx + ry * ry + rz * rz - planetR * planetR;
    const disc = bCoef * bCoef - cCoef;
    assert.ok(disc > 0, `Ray must intersect planet for u=${u}`);
    const s = bCoef - Math.sqrt(disc);
    const surf = {
      x: ringHitWorld.x - s * dirX,
      y: ringHitWorld.y - s * dirY,
      z: ringHitWorld.z - s * dirZ,
    };
    const surfNorm = {
      x: (surf.x - planetCenter.x) / planetR,
      y: (surf.y - planetCenter.y) / planetR,
      z: (surf.z - planetCenter.z) / planetR,
    };
    return computeRingShadowOnPlanet(
      surf,
      surfNorm,
      planetCenter,
      ringNormal,
      ringInner,
      ringOuter,
      sunPos,
    );
  };

  const bRingLight = sampleAtRingU(0.36);
  const cassiniLight = sampleAtRingU(0.595);
  assert.ok(bRingLight < 0.55, `Expected strong B-ring shadow on Saturn, got ${bRingLight}`);
  assert.ok(cassiniLight > 0.85, `Expected bright Cassini gap transmission, got ${cassiniLight}`);
  assert.ok(cassiniLight > bRingLight + 0.35);

  // Night hemisphere must return 1.0 (no double-darkening)
  const nightPoint = {x: 0, y: 0, z: 100 + planetR};
  const nightNormal = {x: 0, y: 0, z: 1};
  assert.equal(
    computeRingShadowOnPlanet(nightPoint, nightNormal, planetCenter, ringNormal, ringInner, ringOuter, sunPos),
    1.0,
  );

  // Sunlit equator outside ring ray intersection returns 1.0
  const clearSubsolar = {x: 0, y: 0, z: 100 - planetR};
  const clearNormal = {x: 0, y: 0, z: -1};
  assert.equal(
    computeRingShadowOnPlanet(clearSubsolar, clearNormal, planetCenter, ringNormal, ringInner, ringOuter, sunPos),
    1.0,
  );
});

test('Earth Night Terminator — lights stay strictly on night side beyond solar terminator', () => {
  const sunPos = {x: 0, y: 0, z: 0};
  const earthCenter = {x: 100, y: 0, z: 0};

  // Subsolar point (normal points -X toward Sun)
  assert.equal(
    computeEarthNightTerminatorFactor({x: -1, y: 0, z: 0}, {x: earthCenter.x - 1, y: 0, z: 0}, sunPos),
    0,
  );
  // Day side just before terminator (N·L ≈ 0.1)
  assert.equal(
    computeEarthNightTerminatorFactor({x: -0.1, y: 0.995, z: 0}, earthCenter, sunPos),
    0,
  );
  // Dusk transition inside [-0.18, 0.08]
  const twilight = computeEarthNightTerminatorFactor({x: 0.05, y: 0.998, z: 0}, earthCenter, sunPos);
  assert.ok(twilight > 0.1 && twilight < 0.9, `Expected smooth twilight ramp, got ${twilight}`);
  // Anti-solar night side (normal points +X away from Sun)
  assert.equal(
    computeEarthNightTerminatorFactor({x: 1, y: 0, z: 0}, {x: earthCenter.x + 1, y: 0, z: 0}, sunPos),
    1,
  );
});

test('Adaptive Apsis Badge Transform — shrinks oversized close-up Halley q badges and fades cleanly', () => {
  // Halley baseBadgeWidth in exploration ~ 2.94, markerRadius ~ 0.51
  const closeUp = computeAdaptiveBadgeTransform(3.5, 2.94, 0.51);
  const overview = computeAdaptiveBadgeTransform(58, 2.94, 0.51);
  const ultraClose = computeAdaptiveBadgeTransform(0.2, 2.94, 0.51);

  assert.ok(closeUp.scale < 0.22, `Close-up badge scale too large: ${closeUp.scale}`);
  assert.ok(closeUp.alpha > 0.7 && closeUp.alpha <= 0.95);
  assert.ok(overview.scale > 0.95 && overview.scale <= 1.12);
  assert.ok(closeUp.yOffset < overview.yOffset);
  assert.equal(ultraClose.alpha, 0);
});

test('Comet Tail Lateral Falloff — softens grazing cone edges smoothly toward zero', () => {
  assert.equal(computeCometTailLateralFalloff(0), 0);
  assert.equal(computeCometTailLateralFalloff(1), 1);
  assert.equal(computeCometTailLateralFalloff(-1), 1);
  const grazing = computeCometTailLateralFalloff(0.2);
  const frontal = computeCometTailLateralFalloff(0.8);
  assert.ok(grazing > 0 && grazing < 0.12);
  assert.ok(frontal > 0.6 && frontal < 0.8);
});
