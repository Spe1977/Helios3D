import test from 'node:test';
import assert from 'node:assert/strict';

import {BODY_BY_ID, SOLAR_SYSTEM_BODIES} from '../data/solarSystemData';
import {EPHEMERIS_BY_ID, EPHEMERIS_J2000, J2000_JD} from '../data/ephemerisJ2000';
import {
  computeOrbitalApsidesAndNodes,
  computeOrbitalPointAtEccentricAnomaly,
} from './astronomyMath';
import {
  ASTRONOMICAL_EPOCH_PRESETS,
  SIMULATION_EPOCH_JD,
  computeAngularSeparationDeg,
  computeCometActivityInto,
  computeCometTailDirections,
  computeCometTailStateInto,
  computeGeocentricEclipticLongitudeDeg,
  computeHeliocentricState,
  computeVisVivaSpeedKmS,
  dateToElapsedDays,
  dateToJulianDate,
  elapsedDaysToJulianDate,
  elapsedDaysToUtcIsoDate,
  evaluateOsculatingElements,
  getEphemerisOrbitalPeriodDays,
  getLiveNowElapsedDays,
  julianDateToDate,
  julianDateToElapsedDays,
  trueAnomalyToEccentricAnomaly,
  utcIsoDateToElapsedDays,
  type CometActivityMetrics,
  type CometTailState,
} from './ephemerisMath';

function shortestLongitudeDiffDeg(lonA: number, lonB: number): number {
  const diff = Math.abs(lonA - lonB) % 360;
  return diff > 180 ? 360 - diff : diff;
}

test('Ephemeris Dataset — covers all 17 heliocentric bodies in SOLAR_SYSTEM_BODIES with valid NASA/JPL citations', () => {
  const heliocentricBodies = SOLAR_SYSTEM_BODIES.filter(
    (b) => b.category !== 'star' && b.parentId === null,
  );
  assert.equal(heliocentricBodies.length, 17);
  assert.equal(EPHEMERIS_J2000.length, 17);

  for (const body of heliocentricBodies) {
    const elem = EPHEMERIS_BY_ID.get(body.id);
    assert.ok(elem, `Missing ephemeris elements for ${body.id}`);
    assert.ok(elem.a > 0 && Number.isFinite(elem.a));
    assert.ok(elem.e >= 0 && elem.e < 1);
    assert.ok(elem.meanAnomalyDotDeg > 0, `${body.id} mean motion must stay positive (retrograde comes from i > 90)`);
    assert.match(elem.source, /NASA|JPL/i);
  }
});

test('Julian Date & UTC Epoch Conversions — exact J2000, Unix, and 2026 simulation epoch round-trips', () => {
  assert.equal(dateToJulianDate(Date.UTC(2000, 0, 1, 12, 0, 0)), J2000_JD);
  assert.equal(dateToJulianDate(0), 2440587.5);
  assert.equal(dateToJulianDate(Date.UTC(2026, 0, 1, 0, 0, 0)), 2461041.5);
  assert.equal(elapsedDaysToJulianDate(0), 2461041.5);
  assert.equal(julianDateToElapsedDays(2461041.5), 0);

  const sampleMs = Date.UTC(2020, 11, 21, 18, 22, 0);
  const roundTripDate = julianDateToDate(dateToJulianDate(sampleMs));
  assert.ok(Math.abs(roundTripDate.getTime() - sampleMs) < 1);

  const days = dateToElapsedDays(sampleMs);
  assert.ok(Math.abs(elapsedDaysToJulianDate(days) - dateToJulianDate(sampleMs)) < 1e-9);

  assert.equal(elapsedDaysToUtcIsoDate(dateToElapsedDays(Date.UTC(2000, 0, 1, 12, 0, 0))), '2000-01-01');
  const parsed2020 = utcIsoDateToElapsedDays('2020-12-21');
  assert.ok(parsed2020 !== null);
  assert.equal(elapsedDaysToUtcIsoDate(parsed2020), '2020-12-21');

  assert.equal(utcIsoDateToElapsedDays('1799-12-31'), null);
  assert.equal(utcIsoDateToElapsedDays('2201-01-01'), null);
  assert.equal(utcIsoDateToElapsedDays('2020-02-30'), null);
  assert.equal(utcIsoDateToElapsedDays('not-a-date'), null);

  assert.ok(Number.isFinite(getLiveNowElapsedDays(Date.UTC(2026, 5, 15, 12, 0, 0))));
  assert.equal(ASTRONOMICAL_EPOCH_PRESETS.length, 4);
});

test('Benchmark J2000 Epoch (2000-01-01T12:00Z) — Earth near perihelion & all planets within true [q, Q] bounds', () => {
  const earthState = computeHeliocentricState('earth', J2000_JD);
  assert.ok(earthState);
  assert.ok(
    earthState.distanceAU > 0.980 && earthState.distanceAU < 0.986,
    `Earth J2000 distance ${earthState.distanceAU} AU outside expected ~0.9833 AU`,
  );
  assert.ok(
    earthState.speedKmS > 30.1 && earthState.speedKmS < 30.5,
    `Earth J2000 speed ${earthState.speedKmS} km/s outside expected ~30.29 km/s`,
  );
  assert.ok(
    shortestLongitudeDiffDeg(earthState.eclipticLongitudeDeg, 100.46) < 0.6,
    `Earth J2000 longitude ${earthState.eclipticLongitudeDeg}° expected near 100.46°`,
  );

  for (const elem of EPHEMERIS_J2000) {
    const osc = evaluateOsculatingElements(elem, J2000_JD);
    const state = computeHeliocentricState(elem.id, J2000_JD);
    assert.ok(state, `Missing state for ${elem.id}`);
    const q = osc.a * (1 - osc.e);
    const Q = osc.a * (1 + osc.e);
    assert.ok(
      state.distanceAU >= q - 1e-6 && state.distanceAU <= Q + 1e-6,
      `${elem.id} r=${state.distanceAU} outside [${q}, ${Q}]`,
    );
  }

  // Pluto near J2000 (~30.2 AU after 1989 perihelion) and at New Horizons flyby (2015-07-14, ~32.9 AU)
  const plutoJ2000 = computeHeliocentricState('pluto', J2000_JD);
  assert.ok(plutoJ2000 && plutoJ2000.distanceAU > 29.8 && plutoJ2000.distanceAU < 30.7);
  const plutoNh = computeHeliocentricState('pluto', dateToJulianDate(Date.UTC(2015, 6, 14, 11, 50, 0)));
  assert.ok(plutoNh && plutoNh.distanceAU > 32.3 && plutoNh.distanceAU < 33.6);
});

test('Benchmark 2020 Great Conjunction (2020-12-21T18:22Z) — Jupiter & Saturn aligned within 0.5° geocentric', () => {
  const conjJd = dateToJulianDate(Date.UTC(2020, 11, 21, 18, 22, 0));
  const jupLonGeo = computeGeocentricEclipticLongitudeDeg('jupiter', conjJd);
  const satLonGeo = computeGeocentricEclipticLongitudeDeg('saturn', conjJd);
  assert.ok(jupLonGeo !== null && satLonGeo !== null);

  const geoDiffDeg = shortestLongitudeDiffDeg(jupLonGeo, satLonGeo);
  assert.ok(geoDiffDeg < 0.5, `Expected geocentric conjunction < 0.5°, got ${geoDiffDeg.toFixed(3)}°`);
  assert.ok(
    shortestLongitudeDiffDeg(jupLonGeo, 300.5) < 1.5,
    `Expected conjunction near Aquarius ~300.5°, got ${jupLonGeo.toFixed(2)}°`,
  );

  const jupHelio = computeHeliocentricState('jupiter', conjJd)!;
  const satHelio = computeHeliocentricState('saturn', conjJd)!;
  const helioSep = computeAngularSeparationDeg(jupHelio.positionAU, satHelio.positionAU);
  assert.ok(helioSep < 4.5, `Expected heliocentric alignment < 4.5°, got ${helioSep.toFixed(2)}°`);
});

test('Benchmark Halley Comet — 1986 & 2061 perihelia (~0.59 AU, ~54.5 km/s), aphelion (~35 AU), retrograde motion', () => {
  const peri1986Jd = dateToJulianDate(Date.UTC(1986, 1, 9, 10, 48, 0));
  const peri2061Jd = dateToJulianDate(Date.UTC(2061, 6, 28, 17, 0, 0));
  const aphelionJd = dateToJulianDate(Date.UTC(2023, 11, 9, 0, 0, 0));

  const h1986 = computeHeliocentricState('halley', peri1986Jd)!;
  const h2061 = computeHeliocentricState('halley', peri2061Jd)!;
  const hAph = computeHeliocentricState('halley', aphelionJd)!;

  assert.ok(h1986.distanceAU > 0.57 && h1986.distanceAU < 0.61, `1986 r=${h1986.distanceAU}`);
  assert.ok(h1986.speedKmS > 53.5 && h1986.speedKmS < 55.5, `1986 v=${h1986.speedKmS}`);

  assert.ok(h2061.distanceAU > 0.57 && h2061.distanceAU < 0.61, `2061 r=${h2061.distanceAU}`);
  assert.ok(h2061.speedKmS > 53.5 && h2061.speedKmS < 55.5, `2061 v=${h2061.speedKmS}`);

  assert.ok(hAph.distanceAU > 34.5, `2023 aphelion r=${hAph.distanceAU}`);
  assert.ok(hAph.speedKmS < 1.2, `2023 aphelion v=${hAph.speedKmS}`);

  // Verify retrograde ecliptic longitude motion around perihelion vs prograde Earth
  const hBefore = computeHeliocentricState('halley', peri1986Jd - 20)!;
  const hAfter = computeHeliocentricState('halley', peri1986Jd + 20)!;
  const halleyCrossZ =
    hBefore.positionAU.x * hAfter.positionAU.y - hBefore.positionAU.y * hAfter.positionAU.x;
  assert.ok(halleyCrossZ < 0, 'Halley orbital angular momentum Z component must be negative (retrograde)');

  const eBefore = computeHeliocentricState('earth', J2000_JD)!;
  const eAfter = computeHeliocentricState('earth', J2000_JD + 20)!;
  const earthCrossZ =
    eBefore.positionAU.x * eAfter.positionAU.y - eBefore.positionAU.y * eAfter.positionAU.x;
  assert.ok(earthCrossZ > 0, 'Earth orbital angular momentum Z component must be positive (prograde)');
});

test('Benchmark Mars Oppositions (2003-08-28 & 2020-10-13) — Earth & Mars aligned in heliocentric longitude', () => {
  const opp2003Jd = dateToJulianDate(Date.UTC(2003, 7, 28, 0, 0, 0));
  const opp2020Jd = dateToJulianDate(Date.UTC(2020, 9, 13, 23, 0, 0));

  for (const jd of [opp2003Jd, opp2020Jd]) {
    const earth = computeHeliocentricState('earth', jd)!;
    const mars = computeHeliocentricState('mars', jd)!;
    const lonDiff = shortestLongitudeDiffDeg(earth.eclipticLongitudeDeg, mars.eclipticLongitudeDeg);
    assert.ok(lonDiff < 3.0, `Expected Mars opposition alignment < 3°, got ${lonDiff.toFixed(2)}°`);
  }

  // Historic close opposition on 2003-08-28 (~0.373 AU)
  const e2003 = computeHeliocentricState('earth', opp2003Jd)!;
  const m2003 = computeHeliocentricState('mars', opp2003Jd)!;
  const distAU = Math.hypot(
    m2003.positionAU.x - e2003.positionAU.x,
    m2003.positionAU.y - e2003.positionAU.y,
    m2003.positionAU.z - e2003.positionAU.z,
  );
  assert.ok(distAU < 0.4, `Expected 2003 close Mars opposition < 0.40 AU, got ${distAU.toFixed(3)} AU`);
});

test('Kepler 2nd Law & Vis-Viva — exact velocity magnitude and specific angular momentum conservation', () => {
  for (const bodyId of ['mercury', 'earth', 'mars', 'pluto', 'halley']) {
    const periodDays = getEphemerisOrbitalPeriodDays(bodyId);
    assert.ok(periodDays && periodDays > 0);

    const hSamples: number[] = [];
    const speeds: number[] = [];
    const distances: number[] = [];

    for (const frac of [0, 0.15, 0.5, 0.85]) {
      const jd = J2000_JD + frac * periodDays;
      const s = computeHeliocentricState(bodyId, jd)!;
      assert.ok(s);

      const visViva = computeVisVivaSpeedKmS(s.distanceAU, s.semiMajorAxisAU);
      assert.ok(Math.abs(s.speedKmS - visViva) < 1e-9, `${bodyId} speed mismatch vs vis-viva`);

      // Specific angular momentum |r x v| (in AU * km/s)
      const hx = s.positionAU.y * s.velocityKmS.z - s.positionAU.z * s.velocityKmS.y;
      const hy = s.positionAU.z * s.velocityKmS.x - s.positionAU.x * s.velocityKmS.z;
      const hz = s.positionAU.x * s.velocityKmS.y - s.positionAU.y * s.velocityKmS.x;
      hSamples.push(Math.hypot(hx, hy, hz));
      speeds.push(s.speedKmS);
      distances.push(s.distanceAU);
    }

    // Over 1 fixed epoch orbit (tiny secular drift ignored at J2000 for inner bodies; check strict constancy at fixed JD step)
    const minH = Math.min(...hSamples);
    const maxH = Math.max(...hSamples);
    assert.ok(
      (maxH - minH) / maxH < 0.002,
      `${bodyId} angular momentum drift too large: ${minH} vs ${maxH}`,
    );

    // Closest sample must strictly exceed farthest sample in orbital speed
    const minDistIdx = distances.indexOf(Math.min(...distances));
    const maxDistIdx = distances.indexOf(Math.max(...distances));
    assert.ok(speeds[minDistIdx] > speeds[maxDistIdx], `${bodyId} perihelion speed must exceed aphelion speed`);
  }
});

test('Halley Comet Tail Physics — ion tail follows +r̂, dust tail trails -v̂, and intensity decays monotonically with distance AU', () => {
  const createMetrics = (): CometActivityMetrics => ({
    activity: 0,
    comaScale: 0,
    comaOpacity: 0,
    ionTailScale: 0,
    ionTailOpacity: 0,
    dustTailScale: 0,
    dustTailOpacity: 0,
  });

  const tailState: CometTailState = {
    distanceAU: 0,
    speedKmS: 0,
    ionDirectionScene: {x: 0, y: 0, z: 0},
    dustDirectionScene: {x: 0, y: 0, z: 0},
    metrics: createMetrics(),
  };

  // Pure direction check on orthogonal position +X and velocity +Z
  const ionOut = {x: 0, y: 0, z: 0};
  const dustOut = {x: 0, y: 0, z: 0};
  computeCometTailDirections({x: 1, y: 0, z: 0}, {x: 0, y: 0, z: 1}, ionOut, dustOut);
  assert.ok(Math.abs(ionOut.x - 1) < 1e-12 && Math.abs(ionOut.y) < 1e-12 && Math.abs(ionOut.z) < 1e-12);
  assert.ok(dustOut.x > 0 && dustOut.z < 0, 'Dust tail must combine anti-solar +r̂ and anti-velocity -v̂');

  // Verify 1986 and 2061 perihelia physical divergence between ion and dust tails
  const peri1986Jd = dateToJulianDate(Date.UTC(1986, 1, 9, 10, 48, 0));
  const peri2061Jd = dateToJulianDate(Date.UTC(2061, 6, 28, 17, 0, 0));
  const post1986Jd = dateToJulianDate(Date.UTC(1986, 4, 1, 0, 0, 0));
  const mid1990Jd = dateToJulianDate(Date.UTC(1990, 0, 1, 0, 0, 0));
  const aphelion2023Jd = dateToJulianDate(Date.UTC(2023, 11, 9, 0, 0, 0));

  for (const jd of [peri1986Jd, peri2061Jd, post1986Jd]) {
    assert.equal(computeCometTailStateInto('halley', jd, tailState), true);
    const helio = computeHeliocentricState('halley', jd)!;

    // Convert ecliptic state vectors (X, Y, Z) -> scene frame (X, Z, Y)
    const rLen = Math.hypot(helio.positionAU.x, helio.positionAU.y, helio.positionAU.z);
    const rx = helio.positionAU.x / rLen;
    const ry = helio.positionAU.z / rLen;
    const rz = helio.positionAU.y / rLen;

    const vLen = Math.hypot(helio.velocityKmS.x, helio.velocityKmS.y, helio.velocityKmS.z);
    const vx = helio.velocityKmS.x / vLen;
    const vy = helio.velocityKmS.z / vLen;
    const vz = helio.velocityKmS.y / vLen;

    // Ion tail strictly aligned with anti-solar +r̂
    const ionDotR =
      tailState.ionDirectionScene.x * rx +
      tailState.ionDirectionScene.y * ry +
      tailState.ionDirectionScene.z * rz;
    assert.ok(ionDotR > 0.999999, `Ion tail misaligned with +r̂: dot=${ionDotR}`);

    // Dust tail diverges physically from ion tail and trails opposite orbital velocity (-v̂)
    const dustDotIon =
      tailState.dustDirectionScene.x * tailState.ionDirectionScene.x +
      tailState.dustDirectionScene.y * tailState.ionDirectionScene.y +
      tailState.dustDirectionScene.z * tailState.ionDirectionScene.z;
    const divDeg = (Math.acos(Math.max(-1, Math.min(1, dustDotIon))) * 180) / Math.PI;
    assert.ok(divDeg > 15 && divDeg < 40, `Expected 15°–40° ion/dust divergence, got ${divDeg.toFixed(2)}°`);

    const ionDotAntiVel =
      tailState.ionDirectionScene.x * -vx +
      tailState.ionDirectionScene.y * -vy +
      tailState.ionDirectionScene.z * -vz;
    const dustDotAntiVel =
      tailState.dustDirectionScene.x * -vx +
      tailState.dustDirectionScene.y * -vy +
      tailState.dustDirectionScene.z * -vz;
    assert.ok(
      dustDotAntiVel > ionDotAntiVel + 0.3,
      `Dust tail must deflect toward -v̂ relative to ion tail (${dustDotAntiVel} vs ${ionDotAntiVel})`,
    );
    if (jd !== post1986Jd) {
      assert.ok(dustDotAntiVel > 0.4, `At perihelion dust tail must project strongly onto -v̂: ${dustDotAntiVel}`);
    }
    assert.ok(dustDotIon > 0.7, 'Dust tail must still project predominantly away from the Sun');
  }

  // Strict monotonic decay of coma/tail scale & opacity across increasing distances in AU
  const sampleDistances = [0.586, 1.0, 2.5, 5.0, 15.0, 35.0];
  let prev = computeCometActivityInto(sampleDistances[0], createMetrics());
  for (let i = 1; i < sampleDistances.length; i++) {
    const curr = computeCometActivityInto(sampleDistances[i], createMetrics());
    assert.ok(curr.activity < prev.activity);
    assert.ok(curr.comaScale < prev.comaScale);
    assert.ok(curr.comaOpacity < prev.comaOpacity);
    assert.ok(curr.ionTailScale < prev.ionTailScale);
    assert.ok(curr.ionTailOpacity < prev.ionTailOpacity);
    assert.ok(curr.dustTailScale < prev.dustTailScale);
    assert.ok(curr.dustTailOpacity < prev.dustTailOpacity);
    prev = curr;
  }

  // Real epoch progression: 1986 perihelion -> May 1986 -> 1990 -> 2023 aphelion
  const epochMetrics: CometActivityMetrics[] = [];
  for (const jd of [peri1986Jd, post1986Jd, mid1990Jd, aphelion2023Jd]) {
    assert.equal(computeCometTailStateInto('halley', jd, tailState), true);
    epochMetrics.push({...tailState.metrics});
  }
  for (let i = 1; i < epochMetrics.length; i++) {
    assert.ok(epochMetrics[i].ionTailScale < epochMetrics[i - 1].ionTailScale);
    assert.ok(epochMetrics[i].ionTailOpacity < epochMetrics[i - 1].ionTailOpacity);
    assert.ok(epochMetrics[i].dustTailScale < epochMetrics[i - 1].dustTailScale);
    assert.ok(epochMetrics[i].dustTailOpacity < epochMetrics[i - 1].dustTailOpacity);
    assert.ok(epochMetrics[i].comaScale < epochMetrics[i - 1].comaScale);
  }

  // Perihelion strong (~0.59 AU) vs Aphelion nearly extinguished (~35 AU)
  assert.ok(epochMetrics[0].ionTailOpacity > 0.85 && epochMetrics[0].dustTailOpacity > 0.80);
  assert.ok(epochMetrics[0].ionTailScale > 1.15);
  assert.ok(epochMetrics[3].ionTailOpacity < 0.05 && epochMetrics[3].dustTailOpacity < 0.04);
  assert.ok(epochMetrics[3].ionTailScale < 0.15);
  assert.equal(computeCometTailStateInto('unknown_body', peri1986Jd, tailState), false);
});

test('Benchmark Cycle 2A Heliocentric Bodies — Makemake (~52 AU), 4 Vesta (2.15–2.57 AU) & Comet 67P (Rosetta 2015-08-13 perihelion vs aphelion)', () => {
  // Makemake at J2000 and 2026 epoch near aphelion
  const makeJ2000 = computeHeliocentricState('makemake', J2000_JD)!;
  const make2026 = computeHeliocentricState('makemake', SIMULATION_EPOCH_JD)!;
  assert.ok(makeJ2000.distanceAU > 51.0 && makeJ2000.distanceAU < 52.2, `makemake J2000 r=${makeJ2000.distanceAU}`);
  assert.ok(make2026.distanceAU > 52.0 && make2026.distanceAU < 53.0, `makemake 2026 r=${make2026.distanceAU}`);
  const makeOsc = evaluateOsculatingElements(EPHEMERIS_BY_ID.get('makemake')!, SIMULATION_EPOCH_JD);
  assert.ok(Math.abs(makeOsc.a * (1 - makeOsc.e) - 38.1) < 0.2);
  assert.ok(Math.abs(makeOsc.a * (1 + makeOsc.e) - 52.8) < 0.2);

  // 4 Vesta throughout 1 orbital period stays strictly in [2.15, 2.58] AU with exact vis-viva
  const vestaPeriod = getEphemerisOrbitalPeriodDays('vesta')!;
  assert.ok(vestaPeriod > 1320 && vestaPeriod < 1330);
  const vestaSpeeds: number[] = [];
  const vestaDists: number[] = [];
  for (let i = 0; i < 8; i++) {
    const vs = computeHeliocentricState('vesta', SIMULATION_EPOCH_JD + (i / 8) * vestaPeriod)!;
    assert.ok(vs.distanceAU >= 2.15 && vs.distanceAU <= 2.58, `vesta r=${vs.distanceAU}`);
    assert.ok(Math.abs(vs.speedKmS - computeVisVivaSpeedKmS(vs.distanceAU, vs.semiMajorAxisAU)) < 1e-9);
    vestaSpeeds.push(vs.speedKmS);
    vestaDists.push(vs.distanceAU);
  }
  const minIdx = vestaDists.indexOf(Math.min(...vestaDists));
  const maxIdx = vestaDists.indexOf(Math.max(...vestaDists));
  assert.ok(vestaSpeeds[minIdx] > vestaSpeeds[maxIdx]);

  // Comet 67P/C-G at Rosetta perihelion (2015-08-13 ~1.24 AU) vs aphelion (~5.68 AU)
  const peri67pJd = dateToJulianDate(Date.UTC(2015, 7, 13, 2, 3, 0));
  const period67p = getEphemerisOrbitalPeriodDays('comet_67p')!;
  const aph67pJd = peri67pJd + period67p * 0.5;
  const sPeri = computeHeliocentricState('comet_67p', peri67pJd)!;
  const sAph = computeHeliocentricState('comet_67p', aph67pJd)!;
  assert.ok(sPeri.distanceAU > 1.23 && sPeri.distanceAU < 1.26, `67P peri r=${sPeri.distanceAU}`);
  assert.ok(sPeri.speedKmS > 33.5 && sPeri.speedKmS < 35.0, `67P peri v=${sPeri.speedKmS}`);
  assert.ok(sAph.distanceAU > 5.62 && sAph.distanceAU < 5.74, `67P aph r=${sAph.distanceAU}`);
  assert.ok(sAph.speedKmS < 8.0, `67P aph v=${sAph.speedKmS}`);

  // Prograde motion check around 67P perihelion
  const pBefore = computeHeliocentricState('comet_67p', peri67pJd - 15)!;
  const pAfter = computeHeliocentricState('comet_67p', peri67pJd + 15)!;
  const crossZ = pBefore.positionAU.x * pAfter.positionAU.y - pBefore.positionAU.y * pAfter.positionAU.x;
  assert.ok(crossZ > 0, 'Comet 67P must be prograde');

  // Comet tail physics works identically for comet_67p
  const tail67p: CometTailState = {
    distanceAU: 0,
    speedKmS: 0,
    ionDirectionScene: {x: 0, y: 0, z: 0},
    dustDirectionScene: {x: 0, y: 0, z: 0},
    metrics: {
      activity: 0,
      comaScale: 0,
      comaOpacity: 0,
      ionTailScale: 0,
      ionTailOpacity: 0,
      dustTailScale: 0,
      dustTailOpacity: 0,
    },
  };
  assert.equal(computeCometTailStateInto('comet_67p', peri67pJd, tail67p), true);
  assert.ok(tail67p.metrics.ionTailOpacity > 0.65);
  const periIonOp = tail67p.metrics.ionTailOpacity;
  const periDustOp = tail67p.metrics.dustTailOpacity;
  const dotIonDust =
    tail67p.dustDirectionScene.x * tail67p.ionDirectionScene.x +
    tail67p.dustDirectionScene.y * tail67p.ionDirectionScene.y +
    tail67p.dustDirectionScene.z * tail67p.ionDirectionScene.z;
  const divDeg = (Math.acos(Math.max(-1, Math.min(1, dotIonDust))) * 180) / Math.PI;
  assert.ok(divDeg > 15 && divDeg < 40, `Expected 15°–40° ion/dust divergence for 67P, got ${divDeg.toFixed(2)}°`);

  assert.equal(computeCometTailStateInto('comet_67p', aph67pJd, tail67p), true);
  assert.ok(tail67p.metrics.ionTailOpacity < 0.25);
  assert.ok(tail67p.metrics.ionTailOpacity < periIonOp);
  assert.ok(tail67p.metrics.dustTailOpacity < periDustOp);
});

test('Apsides & Orbital Nodes — places perihelion/aphelion, ascending/descending nodes on ecliptic y=0 and sampled orbit curve', () => {
  // True anomaly <-> eccentric anomaly sanity check across quadrants and extreme eccentricity
  for (const e of [0, 0.25, 0.967]) {
    for (const nu of [0, 0.7, Math.PI, -1.9]) {
      const E = trueAnomalyToEccentricAnomaly(nu, e);
      const sqrtTerm = Math.sqrt(1 - e * e);
      const reconstructedNu = Math.atan2(sqrtTerm * Math.sin(E), Math.cos(E) - e);
      const diff = Math.atan2(Math.sin(reconstructedNu - nu), Math.cos(reconstructedNu - nu));
      assert.ok(Math.abs(diff) < 1e-10, `Anomaly mismatch for e=${e}, nu=${nu}: diff=${diff}`);
    }
  }

  // Sun and moons do not produce heliocentric apsides/nodes
  assert.equal(computeOrbitalApsidesAndNodes(BODY_BY_ID.get('sun')!, 'exploration', J2000_JD), null);
  for (const body of SOLAR_SYSTEM_BODIES) {
    if (body.parentId !== null) {
      assert.equal(
        computeOrbitalApsidesAndNodes(body, 'exploration', J2000_JD),
        null,
        `Moon ${body.id} must return null for heliocentric apsides/nodes`,
      );
    }
  }

  // Verify all 17 heliocentric bodies in both scale modes at J2000 and 2026 simulation epoch
  for (const jd of [J2000_JD, SIMULATION_EPOCH_JD]) {
    for (const mode of ['exploration', 'proportional'] as const) {
      for (const body of SOLAR_SYSTEM_BODIES) {
        if (body.category === 'star' || body.parentId !== null) continue;
        const result = computeOrbitalApsidesAndNodes(body, mode, jd);
        assert.ok(result, `Missing apsides/nodes for ${body.id}`);

        const qLen = Math.hypot(result.perihelion.x, result.perihelion.y, result.perihelion.z);
        const QLen = Math.hypot(result.aphelion.x, result.aphelion.y, result.aphelion.z);
        assert.ok(qLen < QLen, `${body.id} |q| (${qLen}) must be < |Q| (${QLen}) in ${mode}`);
        assert.ok(result.perihelionAU < result.aphelionAU);

        const expectedQ = computeOrbitalPointAtEccentricAnomaly(body, 0, mode, undefined, jd);
        const expectedAph = computeOrbitalPointAtEccentricAnomaly(body, Math.PI, mode, undefined, jd);
        assert.ok(
          Math.hypot(
            result.perihelion.x - expectedQ.x,
            result.perihelion.y - expectedQ.y,
            result.perihelion.z - expectedQ.z,
          ) < 1e-9,
        );
        assert.ok(
          Math.hypot(
            result.aphelion.x - expectedAph.x,
            result.aphelion.y - expectedAph.y,
            result.aphelion.z - expectedAph.z,
          ) < 1e-9,
        );

        const apsisDot =
          (result.perihelion.x * result.aphelion.x +
            result.perihelion.y * result.aphelion.y +
            result.perihelion.z * result.aphelion.z) /
          (qLen * QLen);
        assert.ok(apsisDot < -0.999999, `${body.id} apsides not opposite Sun: dot=${apsisDot}`);

        // Nodes lie strictly on the ecliptic plane (y = 0), oppose each other, and match Ω
        assert.ok(
          Math.abs(result.ascendingNode.y) < 1e-9,
          `${body.id} ascending node y=${result.ascendingNode.y} not on ecliptic`,
        );
        assert.ok(
          Math.abs(result.descendingNode.y) < 1e-9,
          `${body.id} descending node y=${result.descendingNode.y} not on ecliptic`,
        );

        const ascLen = Math.hypot(
          result.ascendingNode.x,
          result.ascendingNode.y,
          result.ascendingNode.z,
        );
        const descLen = Math.hypot(
          result.descendingNode.x,
          result.descendingNode.y,
          result.descendingNode.z,
        );
        const nodeDot =
          (result.ascendingNode.x * result.descendingNode.x +
            result.ascendingNode.y * result.descendingNode.y +
            result.ascendingNode.z * result.descendingNode.z) /
          (ascLen * descLen);
        assert.ok(nodeDot < -0.999999, `${body.id} nodes not opposite Sun: dot=${nodeDot}`);

        const ascLon =
          (((Math.atan2(result.ascendingNode.z, result.ascendingNode.x) * 180) / Math.PI) % 360 +
            360) %
          360;
        assert.ok(
          shortestLongitudeDiffDeg(ascLon, result.ascendingNodeLonDeg) < 1e-6,
          `${body.id} ascending node longitude ${ascLon}° != Ω ${result.ascendingNodeLonDeg}°`,
        );
      }
    }
  }

  // Exact alignment on sampled 3D orbital curve for high-eccentricity / high-inclination worlds
  const segA = {x: 0, y: 0, z: 0};
  const segB = {x: 0, y: 0, z: 0};
  for (const id of ['mars', 'vesta', 'pluto', 'makemake', 'eris', 'halley', 'comet_67p']) {
    const body = BODY_BY_ID.get(id)!;
    const steps = body.category === 'comet' ? 240 : 128;
    for (const mode of ['exploration', 'proportional'] as const) {
      const res = computeOrbitalApsidesAndNodes(body, mode, SIMULATION_EPOCH_JD)!;
      for (const markerPt of [
        res.perihelion,
        res.aphelion,
        res.ascendingNode,
        res.descendingNode,
      ]) {
        let minCurveDist = Number.POSITIVE_INFINITY;
        for (let i = 0; i < steps; i++) {
          computeOrbitalPointAtEccentricAnomaly(
            body,
            (i / steps) * Math.PI * 2,
            mode,
            segA,
            SIMULATION_EPOCH_JD,
          );
          computeOrbitalPointAtEccentricAnomaly(
            body,
            ((i + 1) / steps) * Math.PI * 2,
            mode,
            segB,
            SIMULATION_EPOCH_JD,
          );
          const abx = segB.x - segA.x;
          const aby = segB.y - segA.y;
          const abz = segB.z - segA.z;
          const abLenSq = abx * abx + aby * aby + abz * abz;
          const t =
            abLenSq > 0
              ? Math.max(
                  0,
                  Math.min(
                    1,
                    ((markerPt.x - segA.x) * abx +
                      (markerPt.y - segA.y) * aby +
                      (markerPt.z - segA.z) * abz) /
                      abLenSq,
                  ),
                )
              : 0;
          const d = Math.hypot(
            markerPt.x - (segA.x + abx * t),
            markerPt.y - (segA.y + aby * t),
            markerPt.z - (segA.z + abz * t),
          );
          if (d < minCurveDist) minCurveDist = d;
        }
        assert.ok(
          minCurveDist < 0.15,
          `${id} apsis/node marker drifted ${minCurveDist} units from ${mode} curve`,
        );
      }
    }
  }
});
