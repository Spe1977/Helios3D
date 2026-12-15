import test from 'node:test';
import assert from 'node:assert/strict';
import {SOLAR_SYSTEM_BODIES, BODY_BY_ID, getMoonsOf} from '../data/solarSystemData';
import {QUIZ_QUESTIONS} from '../data/quizData';
import {DICTIONARY} from '../data/i18n';
import {
  DEFAULT_VISUAL_OVERLAYS,
  calculatePlanetaryExperience,
  compareBodies,
  computeAxialSpinDeltaRad,
  computeBinaryBarycentricPositions,
  computeBinaryMassFractions,
  computeHostRelativeMoonPosition,
  computeLiveBodyTelemetry,
  computeMoonVisualRate,
  computeOrbitalPointAtEccentricAnomaly,
  computeOrbitalPosition,
  computeTidallyLockedYawRad,
  filterBodiesByCategory,
  formatLightTime,
  formatSimulationDate,
  getMoonVisualPeriodDays,
  getVisualEccentricity,
  getVisualOrbitRadius,
  getVisualRadius,
  isVisualOverlaySettings,
  loadStoredValue,
  saveStoredValue,
  solveKeplerEquation,
  transformEquatorialToEcliptic,
} from './astronomyMath';
import {
  SIMULATION_EPOCH_JD,
  dateToElapsedDays,
  elapsedDaysToJulianDate,
  getEphemerisOrbitalPeriodDays,
} from './ephemerisMath';

test('Dataset — contains all 32 verified NASA/JPL/IAU celestial bodies with exact category counts', () => {
  assert.equal(SOLAR_SYSTEM_BODIES.length, 32);

  const countBy = (cats: readonly string[]) =>
    SOLAR_SYSTEM_BODIES.filter((b) => cats.includes(b.category)).length;

  assert.equal(countBy(['star']), 1);
  assert.equal(countBy(['rocky_planet', 'gas_giant', 'ice_giant']), 8);
  assert.equal(countBy(['moon']), 14);
  assert.equal(countBy(['dwarf_planet']), 5);
  assert.equal(countBy(['asteroid']), 1);
  assert.equal(countBy(['kuiper_object']), 1);
  assert.equal(countBy(['comet']), 2);
});

test('Dataset — every body has unique ID, complete bilingual metadata, 3+ fun facts, and valid NASA/JPL/IAU citations', () => {
  const seenIds = new Set<string>();
  for (const body of SOLAR_SYSTEM_BODIES) {
    assert.ok(!seenIds.has(body.id), `Duplicate ID: ${body.id}`);
    seenIds.add(body.id);

    assert.ok(body.name.it.trim().length > 0 && body.name.en.trim().length > 0);
    assert.ok(body.subtitle.it.trim().length > 3 && body.subtitle.en.trim().length > 3);
    assert.ok(body.summary.it.trim().length > 25 && body.summary.en.trim().length > 25);
    assert.ok(body.composition.it.trim().length > 10 && body.composition.en.trim().length > 10);
    assert.ok(body.missionHighlight.it.trim().length > 10 && body.missionHighlight.en.trim().length > 10);
    assert.ok(body.funFacts.length >= 3, `${body.id} must have at least 3 fun facts`);
    for (const fact of body.funFacts) {
      assert.ok(fact.it.trim().length > 10 && fact.en.trim().length > 10);
    }
    assert.match(body.sourceCitation, /NASA|JPL|IAU|ESA/i, `${body.id} citation missing authoritative agency`);

    assert.ok(Number.isFinite(body.diameterKm) && body.diameterKm > 0);
    assert.ok(Number.isFinite(body.mass10e21Kg) && body.mass10e21Kg > 0);
    assert.ok(Number.isFinite(body.gravityMs2) && body.gravityMs2 > 0);
    assert.ok(Number.isFinite(body.meanTempC) && body.meanTempC > -273.15);
    assert.ok(Number.isFinite(body.orbitalEccentricity) && body.orbitalEccentricity >= 0 && body.orbitalEccentricity < 1);
    assert.ok(Number.isFinite(body.orbitalInclinationDeg) && body.orbitalInclinationDeg >= 0 && body.orbitalInclinationDeg <= 180);

    if (body.parentId !== null) {
      assert.ok(BODY_BY_ID.has(body.parentId), `Missing parent ${body.parentId} for ${body.id}`);
      assert.equal(body.category, 'moon');
    } else if (body.category === 'moon') {
      assert.fail(`Moon ${body.id} must declare a parentId`);
    }

    if (body.hasRings) {
      assert.ok(body.ringConfig, `${body.id} hasRings=true but missing ringConfig`);
      assert.ok(body.ringConfig.outerMultiplier > body.ringConfig.innerMultiplier);
    }
  }
});

test('Science — verifies key astronomical laws, retrograde motions, moon hierarchies & special geometries', () => {
  const sun = BODY_BY_ID.get('sun')!;
  const mercury = BODY_BY_ID.get('mercury')!;
  const venus = BODY_BY_ID.get('venus')!;
  const earth = BODY_BY_ID.get('earth')!;
  const jupiter = BODY_BY_ID.get('jupiter')!;
  const saturn = BODY_BY_ID.get('saturn')!;
  const uranus = BODY_BY_ID.get('uranus')!;
  const pluto = BODY_BY_ID.get('pluto')!;
  const triton = BODY_BY_ID.get('triton')!;
  const halley = BODY_BY_ID.get('halley')!;
  const ganymede = BODY_BY_ID.get('ganymede')!;
  const haumea = BODY_BY_ID.get('haumea')!;
  const arrokoth = BODY_BY_ID.get('arrokoth')!;
  const eris = BODY_BY_ID.get('eris')!;
  const vesta = BODY_BY_ID.get('vesta')!;
  const makemake = BODY_BY_ID.get('makemake')!;
  const comet67p = BODY_BY_ID.get('comet_67p')!;

  // Retrograde spins & orbits
  assert.ok(venus.rotationPeriodHours < 0);
  assert.ok(uranus.rotationPeriodHours < 0);
  assert.ok(pluto.rotationPeriodHours < 0);
  assert.ok(triton.orbitalPeriodDays < 0);
  assert.ok(halley.orbitalPeriodDays < 0);
  assert.ok(comet67p.orbitalPeriodDays > 0);

  // Iconic physical benchmarks
  assert.ok(sun.diameterKm > 1_390_000);
  assert.ok(ganymede.diameterKm > mercury.diameterKm);
  assert.ok(venus.meanTempC > mercury.meanTempC);
  assert.ok(uranus.axialTiltDeg > 90);
  assert.ok(saturn.confirmedMoonsLabel.includes('274'));
  assert.ok(jupiter.confirmedMoonsLabel.includes('95'));
  assert.ok(halley.orbitalEccentricity > 0.95 && halley.orbitalInclinationDeg > 160);
  assert.ok(eris.orbitalInclinationDeg > 40);
  assert.ok(makemake.distanceFromSunAU > 44 && makemake.distanceFromSunAU < 46);
  assert.ok(Math.abs(earth.distanceFromSunAU - 1.0) < 0.01);

  // Non-spherical shapes
  assert.equal(haumea.shape, 'ellipsoid');
  assert.ok(haumea.shapeScale && haumea.shapeScale[0] > haumea.shapeScale[1]);
  assert.equal(haumea.hasRings, true);
  assert.equal(vesta.shape, 'ellipsoid');
  assert.ok(vesta.shapeScale && vesta.shapeScale[0] > vesta.shapeScale[1]);
  assert.equal(arrokoth.shape, 'contact_binary');
  assert.equal(comet67p.shape, 'contact_binary');
  assert.equal(BODY_BY_ID.get('phobos')!.shape, 'irregular');
  assert.equal(BODY_BY_ID.get('deimos')!.shape, 'irregular');

  // Featured moon distribution (total 14)
  assert.equal(getMoonsOf('earth').length, 1);
  assert.equal(getMoonsOf('mars').length, 2);
  assert.equal(getMoonsOf('jupiter').length, 4);
  assert.equal(getMoonsOf('saturn').length, 3);
  assert.equal(getMoonsOf('uranus').length, 2);
  assert.equal(getMoonsOf('neptune').length, 1);
  assert.equal(getMoonsOf('pluto').length, 1);
});

test('Kepler solver — converges accurately across circular, elliptical, and extreme cometary eccentricities', () => {
  const eccentricities = [0, 0.017, 0.093, 0.249, 0.44, 0.85, 0.967];
  const anomalies = [-4.2, -1.0, 0, 0.35, 1.25, Math.PI, 5.9, 25.0];

  for (const e of eccentricities) {
    for (const M of anomalies) {
      const E = solveKeplerEquation(M, e);
      assert.ok(Number.isFinite(E), `Non-finite E for M=${M}, e=${e}`);
      const residual = Math.abs(E - e * Math.sin(E) - M);
      assert.ok(residual < 1e-5, `Residual ${residual} too large for M=${M}, e=${e}`);
    }
  }
});

test('Orbits — 3D positions are finite, periodic over 1 full orbit, inclined in Y, and retrograde moves opposite prograde', () => {
  const p0 = {x: 0, y: 0, z: 0};
  const p1 = {x: 0, y: 0, z: 0};
  const pPeriod = {x: 0, y: 0, z: 0};

  for (const mode of ['exploration', 'proportional'] as const) {
    for (const body of SOLAR_SYSTEM_BODIES) {
      computeOrbitalPosition(body, 0, mode, p0);
      computeOrbitalPosition(body, 100, mode, p1);
      assert.ok(Number.isFinite(p0.x) && Number.isFinite(p0.y) && Number.isFinite(p0.z));
      assert.ok(Number.isFinite(p1.x) && Number.isFinite(p1.y) && Number.isFinite(p1.z));

      if (body.category === 'star') {
        assert.deepEqual(p0, {x: 0, y: 0, z: 0});
      } else {
        assert.ok(Math.hypot(p0.x, p0.y, p0.z) > 0, `${body.id} must orbit outside origin`);
        const periodDays =
          (body.parentId === null ? getEphemerisOrbitalPeriodDays(body.id) : null) ??
          Math.abs(body.orbitalPeriodDays);
        computeOrbitalPosition(body, periodDays, mode, pPeriod);
        // Secular J2000 element rates introduce <1.2% perihelion precession over 84-248 yr outer orbits
        const orbitRadius = getVisualOrbitRadius(body, mode);
        const maxDrift = body.parentId === null ? Math.max(0.05, orbitRadius * 0.012) : 0.05;
        assert.ok(
          Math.hypot(pPeriod.x - p0.x, pPeriod.y - p0.y, pPeriod.z - p0.z) < maxDrift,
          `${body.id} must return near starting point after 1 orbital period in ${mode}`,
        );
      }
    }
  }

  // Inclined outer worlds must produce real 3D vertical Y excursion
  for (const id of ['pluto', 'eris', 'haumea', 'halley']) {
    const body = BODY_BY_ID.get(id)!;
    const periodDays = getEphemerisOrbitalPeriodDays(id) ?? Math.abs(body.orbitalPeriodDays);
    let maxAbsY = 0;
    const out = {x: 0, y: 0, z: 0};
    for (let i = 0; i < 16; i++) {
      computeOrbitalPosition(body, (i / 16) * periodDays, 'exploration', out);
      maxAbsY = Math.max(maxAbsY, Math.abs(out.y));
    }
    assert.ok(maxAbsY > 5, `${id} should exhibit significant 3D inclination excursion`);
  }

  // Retrograde moon (Triton) and retrograde comet (Halley) move opposite prograde bodies in scene X-Z plane
  const io = BODY_BY_ID.get('io')!;
  const triton = BODY_BY_ID.get('triton')!;
  const a0 = {x: 0, y: 0, z: 0};
  const a1 = {x: 0, y: 0, z: 0};
  computeOrbitalPosition(io, 0, 'exploration', a0);
  computeOrbitalPosition(io, 0.1, 'exploration', a1);
  const ioCrossY = a0.x * a1.z - a0.z * a1.x;

  computeOrbitalPosition(triton, 0, 'exploration', a0);
  computeOrbitalPosition(triton, 0.1, 'exploration', a1);
  const tritonCrossY = a0.x * a1.z - a0.z * a1.x;

  assert.ok(ioCrossY * tritonCrossY < 0, 'Triton must orbit opposite to prograde Io');

  const earth = BODY_BY_ID.get('earth')!;
  const halley = BODY_BY_ID.get('halley')!;
  computeOrbitalPosition(earth, 0, 'exploration', a0);
  computeOrbitalPosition(earth, 10, 'exploration', a1);
  const earthCrossY = a0.x * a1.z - a0.z * a1.x;

  // Check Halley retrograde motion around its 1986 perihelion
  const halley1986Days = -14_570.55;
  computeOrbitalPosition(halley, halley1986Days, 'exploration', a0);
  computeOrbitalPosition(halley, halley1986Days + 10, 'exploration', a1);
  const halleyCrossY = a0.x * a1.z - a0.z * a1.x;
  assert.ok(earthCrossY > 0, 'Earth scene orbit must be prograde');
  assert.ok(halleyCrossY < 0, 'Halley scene orbit must be retrograde');
});

test('Dual Scale — preserves radius hierarchy and prevents planet/Sun or moon/host collisions in both modes', () => {
  for (const mode of ['exploration', 'proportional'] as const) {
    const sunR = getVisualRadius(BODY_BY_ID.get('sun')!, mode);
    const mercOrbit = getVisualOrbitRadius(BODY_BY_ID.get('mercury')!, mode);
    assert.ok(mercOrbit > sunR + 3, `Mercury orbit collides with Sun in ${mode}`);

    // Every moon must orbit outside its host planet radius
    for (const body of SOLAR_SYSTEM_BODIES) {
      if (body.parentId) {
        const parent = BODY_BY_ID.get(body.parentId)!;
        const parentR = getVisualRadius(parent, mode);
        const moonOrbit = getVisualOrbitRadius(body, mode);
        assert.ok(
          moonOrbit > parentR * 1.15,
          `Moon ${body.id} orbit (${moonOrbit}) overlaps host ${parent.id} (${parentR}) in ${mode}`,
        );
      }
    }
  }

  // Proportional scale strictly respects real relative diameters
  const orderedIds = ['sun', 'jupiter', 'saturn', 'uranus', 'earth', 'mars', 'mercury', 'pluto'];
  for (let i = 0; i < orderedIds.length - 1; i++) {
    const bigger = getVisualRadius(BODY_BY_ID.get(orderedIds[i])!, 'proportional');
    const smaller = getVisualRadius(BODY_BY_ID.get(orderedIds[i + 1])!, 'proportional');
    assert.ok(bigger >= smaller, `Expected ${orderedIds[i]} >= ${orderedIds[i + 1]} in proportional scale`);
  }

  // Dual eccentricity rules: capped in exploration, exact physical eccentricity in proportional
  const halley = BODY_BY_ID.get('halley')!;
  const comet67p = BODY_BY_ID.get('comet_67p')!;
  const mercury = BODY_BY_ID.get('mercury')!;
  assert.equal(getVisualEccentricity(halley, halley.orbitalEccentricity, 'exploration'), 0.78);
  assert.equal(
    getVisualEccentricity(halley, halley.orbitalEccentricity, 'proportional'),
    halley.orbitalEccentricity,
  );
  assert.equal(
    getVisualEccentricity(comet67p, comet67p.orbitalEccentricity, 'exploration'),
    comet67p.orbitalEccentricity,
  );
  assert.equal(
    getVisualEccentricity(comet67p, comet67p.orbitalEccentricity, 'proportional'),
    comet67p.orbitalEccentricity,
  );
  assert.equal(
    getVisualEccentricity(mercury, mercury.orbitalEccentricity, 'exploration'),
    mercury.orbitalEccentricity,
  );

  // Sister moons of Saturn & Uranus maintain clear orbital separation and ring clearance in both modes
  for (const mode of ['exploration', 'proportional'] as const) {
    const saturn = BODY_BY_ID.get('saturn')!;
    const saturnR = getVisualRadius(saturn, mode);
    const saturnRingReach = saturnR * saturn.ringConfig!.outerMultiplier;
    const enceladusOrbit = getVisualOrbitRadius(BODY_BY_ID.get('enceladus')!, mode);
    const titanOrbit = getVisualOrbitRadius(BODY_BY_ID.get('titan')!, mode);
    const iapetusOrbit = getVisualOrbitRadius(BODY_BY_ID.get('iapetus')!, mode);
    assert.ok(enceladusOrbit < titanOrbit && titanOrbit < iapetusOrbit);
    assert.ok(iapetusOrbit * (1 - 0.029) > saturnRingReach + getVisualRadius(BODY_BY_ID.get('iapetus')!, mode));

    const uranus = BODY_BY_ID.get('uranus')!;
    const uranusR = getVisualRadius(uranus, mode);
    const uranusRingReach = uranusR * uranus.ringConfig!.outerMultiplier;
    const mirandaOrbit = getVisualOrbitRadius(BODY_BY_ID.get('miranda')!, mode);
    const titaniaOrbit = getVisualOrbitRadius(BODY_BY_ID.get('titania')!, mode);
    assert.ok(mirandaOrbit < titaniaOrbit);
    assert.ok(titaniaOrbit * (1 - 0.0011) > uranusRingReach + getVisualRadius(BODY_BY_ID.get('titania')!, mode));
    assert.ok(titaniaOrbit - mirandaOrbit > getVisualRadius(BODY_BY_ID.get('miranda')!, mode) + getVisualRadius(BODY_BY_ID.get('titania')!, mode));
  }

  // Perihelion (E = 0) clearance in both modes including Halley's extreme e=0.967 in proportional
  const pt = {x: 0, y: 0, z: 0};
  for (const mode of ['exploration', 'proportional'] as const) {
    const sunRadius = getVisualRadius(BODY_BY_ID.get('sun')!, mode);
    for (const body of SOLAR_SYSTEM_BODIES) {
      if (body.category === 'star') continue;
      computeOrbitalPointAtEccentricAnomaly(body, 0, mode, pt, SIMULATION_EPOCH_JD);
      const periDist = Math.hypot(pt.x, pt.y, pt.z);
      const bodyRadius = getVisualRadius(body, mode);
      if (body.parentId === null) {
        assert.ok(
          periDist > sunRadius + bodyRadius + 1.5,
          `${body.id} perihelion (${periDist.toFixed(2)}) collides with Sun (${sunRadius}) in ${mode}`,
        );
      } else {
        const parent = BODY_BY_ID.get(body.parentId)!;
        const parentR = getVisualRadius(parent, mode);
        assert.ok(
          periDist > parentR * 1.15 + bodyRadius,
          `${body.id} periapsis (${periDist.toFixed(2)}) overlaps ${parent.id} (${parentR.toFixed(2)}) in ${mode}`,
        );
        if (mode === 'proportional' && parent.hasRings && parent.ringConfig) {
          const parentRingReach = parentR * parent.ringConfig.outerMultiplier;
          assert.ok(
            periDist > parentRingReach,
            `${body.id} periapsis (${periDist.toFixed(2)}) overlaps ${parent.id} rings (${parentRingReach.toFixed(2)}) in proportional`,
          );
        }
      }
    }
  }

  // Body computed position lies accurately on its sampled orbit polyline at epoch
  const posAtEpoch = {x: 0, y: 0, z: 0};
  const segA = {x: 0, y: 0, z: 0};
  const segB = {x: 0, y: 0, z: 0};
  for (const body of SOLAR_SYSTEM_BODIES) {
    if (body.category === 'star' || body.parentId !== null) continue;
    const elapsedDays = 180;
    const jd = elapsedDaysToJulianDate(elapsedDays);
    computeOrbitalPosition(body, elapsedDays, 'proportional', posAtEpoch);
    let minCurveDist = Number.POSITIVE_INFINITY;
    const steps = body.category === 'comet' ? 240 : 128;
    for (let i = 0; i < steps; i++) {
      computeOrbitalPointAtEccentricAnomaly(body, (i / steps) * Math.PI * 2, 'proportional', segA, jd);
      computeOrbitalPointAtEccentricAnomaly(body, ((i + 1) / steps) * Math.PI * 2, 'proportional', segB, jd);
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
                ((posAtEpoch.x - segA.x) * abx +
                  (posAtEpoch.y - segA.y) * aby +
                  (posAtEpoch.z - segA.z) * abz) /
                  abLenSq,
              ),
            )
          : 0;
      const d = Math.hypot(
        posAtEpoch.x - (segA.x + abx * t),
        posAtEpoch.y - (segA.y + aby * t),
        posAtEpoch.z - (segA.z + abz * t),
      );
      if (d < minCurveDist) minCurveDist = d;
    }
    assert.ok(
      minCurveDist < 0.15,
      `${body.id} proportional position drifted ${minCurveDist} units from sampled orbit curve`,
    );
  }
});

test('Calculator "If I Were There" — computes accurate weight, local age, light & travel times across extreme bodies', () => {
  const earth = BODY_BY_ID.get('earth')!;
  const moon = BODY_BY_ID.get('moon')!;
  const mercury = BODY_BY_ID.get('mercury')!;
  const jupiter = BODY_BY_ID.get('jupiter')!;
  const deimos = BODY_BY_ID.get('deimos')!;
  const eris = BODY_BY_ID.get('eris')!;
  const sun = BODY_BY_ID.get('sun')!;

  const earthExp = calculatePlanetaryExperience(earth, 60, 16);
  assert.ok(Math.abs(earthExp.weightKg - 60) < 0.2);
  assert.ok(Math.abs((earthExp.ageLocalYears ?? 0) - 16) < 0.05);
  assert.ok(earthExp.lightTimeSeconds > 495 && earthExp.lightTimeSeconds < 505);

  const moonExp = calculatePlanetaryExperience(moon, 60, 16);
  assert.ok(moonExp.weightKg > 9 && moonExp.weightKg < 10.5);

  const jupExp = calculatePlanetaryExperience(jupiter, 60, 16);
  assert.ok(jupExp.weightKg > 140 && jupExp.weightKg < 160);

  const deimosExp = calculatePlanetaryExperience(deimos, 60, 16);
  assert.ok(deimosExp.weightKg > 0 && deimosExp.weightKg < 0.1);

  const mercExp = calculatePlanetaryExperience(mercury, 60, 16);
  assert.ok((mercExp.ageLocalYears ?? 0) > 65);

  const erisExp = calculatePlanetaryExperience(eris, 60, 16);
  assert.ok((erisExp.ageLocalYears ?? 1) < 0.05);
  assert.ok(erisExp.lightTimeSeconds > 30_000);
  assert.ok(erisExp.probeFlightDays > 3000);

  const sunExp = calculatePlanetaryExperience(sun, 60, 16);
  assert.equal(sunExp.ageLocalYears, null);
  assert.equal(sunExp.lightTimeSeconds, 0);

  // Invalid / NaN / Infinity / negative / extreme inputs safely clamped
  for (const badVal of [Number.NaN, Number.POSITIVE_INFINITY, -100, 0, 999_999]) {
    const res = calculatePlanetaryExperience(earth, badVal, badVal);
    assert.ok(Number.isFinite(res.weightKg) && res.weightKg > 0);
    assert.ok(Number.isFinite(res.ageLocalYears!) && res.ageLocalYears! > 0);
  }
});

test('Comparison — calculates exact symmetric diameter/gravity ratios and temperature deltas', () => {
  const sun = BODY_BY_ID.get('sun')!;
  const jupiter = BODY_BY_ID.get('jupiter')!;
  const earth = BODY_BY_ID.get('earth')!;
  const ganymede = BODY_BY_ID.get('ganymede')!;
  const mercury = BODY_BY_ID.get('mercury')!;

  const jVsE = compareBodies(jupiter, earth);
  const eVsJ = compareBodies(earth, jupiter);
  assert.ok(Math.abs(jVsE.diameterRatio * eVsJ.diameterRatio - 1) < 1e-6);
  assert.ok(Math.abs(jVsE.gravityRatio * eVsJ.gravityRatio - 1) < 1e-6);
  assert.equal(jVsE.tempDiffC, -eVsJ.tempDiffC);
  assert.ok(jVsE.diameterRatio > 11 && jVsE.diameterRatio < 11.4);

  const sVsE = compareBodies(sun, earth);
  assert.ok(sVsE.diameterRatio > 108 && sVsE.diameterRatio < 110);

  const gVsM = compareBodies(ganymede, mercury);
  assert.ok(gVsM.diameterRatio > 1.07);
});

test('Catalog Filters & Bilingual Search — supports all 5 categories and IT/EN queries cleanly', () => {
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all').length, 32);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'planets').length, 9); // Sun + 8 planets
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'moons').length, 14);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'dwarfs').length, 5);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'kuiper_comets').length, 8);

  // Italian & English case-insensitive search with whitespace
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', '  saturno ').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', 'SATURN').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', 'Halley').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', 'Makemake').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', 'Vesta').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', '67P').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'moons', 'giapeto').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'moons', 'Iapetus').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'moons', 'Titania').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'moons', 'caronte').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'dwarfs', 'makemake').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'kuiper_comets', 'vesta').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'kuiper_comets', '67P').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'dwarfs', 'saturno').length, 0);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', 'nonexistent_xyz').length, 0);
});

test('Formatting, Localization Parity & Storage Resilience', () => {
  assert.equal(formatLightTime(0, 'it'), '0 s');
  assert.equal(formatLightTime(45, 'en'), '45.0 s');
  assert.equal(formatLightTime(499, 'it'), '8 min 19 s');
  assert.equal(formatLightTime(5 * 3600 + 28 * 60, 'it'), '5 h 28 min');
  assert.equal(formatLightTime(Number.NaN, 'it'), '0 s');
  // Boundary carry-over: never emit "1 min 60 s" or "1 h 60 min"
  assert.equal(formatLightTime(119.7, 'it'), '2 min 0 s');
  assert.equal(formatLightTime(119.7, 'en'), '2 min 0 s');
  assert.equal(formatLightTime(7190, 'it'), '2 h 0 min');
  assert.equal(formatLightTime(7190, 'en'), '2h 0m');

  // Simulation date advances forward & backward cleanly
  const epoch = formatSimulationDate(0, 'it');
  const nextYear = formatSimulationDate(366, 'it');
  const prevYear = formatSimulationDate(-366, 'en');
  assert.ok(epoch.includes('2026'));
  assert.ok(nextYear.includes('2027'));
  assert.ok(prevYear.includes('2024') || prevYear.includes('2025'));

  // Complete IT/EN dictionary parity with non-empty values
  const itKeys = Object.keys(DICTIONARY.it).sort();
  const enKeys = Object.keys(DICTIONARY.en).sort();
  assert.deepEqual(itKeys, enKeys);
  for (const key of itKeys) {
    const itVal = DICTIONARY.it[key as keyof typeof DICTIONARY.it];
    const enVal = DICTIONARY.en[key as keyof typeof DICTIONARY.en];
    if (typeof itVal === 'string') {
      assert.ok(itVal.length > 0 && typeof enVal === 'string' && enVal.length > 0, `Empty translation for ${key}`);
    }
  }

  // Quiz targets exist
  assert.equal(QUIZ_QUESTIONS.length, 15);
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(BODY_BY_ID.has(q.targetBodyId), `Quiz target missing: ${q.targetBodyId}`);
  }

  // Storage helpers degrade safely in non-browser Node runtime without throwing
  assert.equal(loadStoredValue('missing_key', 'fallback'), 'fallback');
  assert.doesNotThrow(() => saveStoredValue('test_key', {ok: true}));

  // Runtime type validation rejects corrupted or mistyped localStorage payloads
  const store = new Map<string, string>([
    ['corrupt_json', '{not-json'],
    ['wrong_lang', JSON.stringify('fr')],
    ['valid_lang', JSON.stringify('en')],
    ['negative_score', JSON.stringify(-5)],
  ]);
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    },
  };
  try {
    const isLang = (v: unknown): v is 'it' | 'en' => v === 'it' || v === 'en';
    const isNonNegInt = (v: unknown): v is number =>
      typeof v === 'number' && Number.isInteger(v) && v >= 0;

    assert.equal(loadStoredValue('corrupt_json', 'it', isLang), 'it');
    assert.equal(loadStoredValue('wrong_lang', 'it', isLang), 'it');
    assert.equal(loadStoredValue('valid_lang', 'it', isLang), 'en');
    assert.equal(loadStoredValue('negative_score', 0, isNonNegInt), 0);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  }
});

test('Moon Visual Cadence — keeps all 14 moons serene, watchable and clickable while preserving orbital order & retrograde sign', () => {
  const moons = SOLAR_SYSTEM_BODIES.filter((b) => b.category === 'moon');
  assert.equal(moons.length, 14);

  // Across all slider speeds (0.5 to 90 d/s), no moon ever exceeds 0.20 revolutions/second
  for (const speed of [0.5, 5, 12, 30, 90]) {
    const rate = computeMoonVisualRate(speed);
    assert.ok(rate > 0, `Visual moon rate must be positive at ${speed} d/s`);
    for (const moon of moons) {
      const visualPeriod = Math.abs(getMoonVisualPeriodDays(moon.orbitalPeriodDays));
      const revPerSec = rate / visualPeriod;
      assert.ok(
        revPerSec <= 0.2,
        `${moon.id} spins too fast (${revPerSec.toFixed(3)} rev/s) at ${speed} d/s`,
      );
      assert.ok(
        revPerSec >= 0.005,
        `${moon.id} appears frozen (${revPerSec.toFixed(4)} rev/s) at ${speed} d/s`,
      );
    }
  }

  // Zero / negative / NaN speeds safely yield 0
  assert.equal(computeMoonVisualRate(0), 0);
  assert.equal(computeMoonVisualRate(-10), 0);
  assert.equal(computeMoonVisualRate(Number.NaN), 0);

  // Relative orbital speed hierarchy strictly preserved (Phobos faster than Deimos; Galilean order Io > Europa > Ganymede > Callisto)
  assert.ok(
    Math.abs(getMoonVisualPeriodDays(BODY_BY_ID.get('phobos')!.orbitalPeriodDays)) <
      Math.abs(getMoonVisualPeriodDays(BODY_BY_ID.get('deimos')!.orbitalPeriodDays)),
  );
  const galilean = ['io', 'europa', 'ganymede', 'callisto'].map((id) =>
    Math.abs(getMoonVisualPeriodDays(BODY_BY_ID.get(id)!.orbitalPeriodDays)),
  );
  assert.ok(galilean[0] < galilean[1] && galilean[1] < galilean[2] && galilean[2] < galilean[3]);
  const saturnian = ['enceladus', 'titan', 'iapetus'].map((id) =>
    Math.abs(getMoonVisualPeriodDays(BODY_BY_ID.get(id)!.orbitalPeriodDays)),
  );
  assert.ok(saturnian[0] < saturnian[1] && saturnian[1] < saturnian[2]);
  assert.ok(
    Math.abs(getMoonVisualPeriodDays(BODY_BY_ID.get('miranda')!.orbitalPeriodDays)) <
      Math.abs(getMoonVisualPeriodDays(BODY_BY_ID.get('titania')!.orbitalPeriodDays)),
  );

  // Retrograde sign strictly preserved on Triton
  assert.ok(getMoonVisualPeriodDays(BODY_BY_ID.get('triton')!.orbitalPeriodDays) < 0);

  // Visual moon orbital position completes a smooth periodic orbit and keeps retrograde direction
  const triton = BODY_BY_ID.get('triton')!;
  const io = BODY_BY_ID.get('io')!;
  const a0 = {x: 0, y: 0, z: 0};
  const a1 = {x: 0, y: 0, z: 0};
  computeOrbitalPosition(io, 0, 'exploration', a0, true);
  computeOrbitalPosition(io, 0.25, 'exploration', a1, true);
  const ioCross = a0.x * a1.z - a0.z * a1.x;

  computeOrbitalPosition(triton, 0, 'exploration', a0, true);
  computeOrbitalPosition(triton, 0.25, 'exploration', a1, true);
  const tritonCross = a0.x * a1.z - a0.z * a1.x;
  assert.ok(ioCross * tritonCross < 0, 'Triton visual moon orbit must stay retrograde');
});

test('Eccentric-Anomaly Orbit Sampling — produces closed, kink-free ellipses even for Halley Comet (e=0.78)', () => {
  const halley = BODY_BY_ID.get('halley')!;
  const samples = 180;
  const pts: Array<{x: number; y: number; z: number}> = [];
  for (let i = 0; i <= samples; i++) {
    pts.push(computeOrbitalPointAtEccentricAnomaly(halley, (i / samples) * Math.PI * 2, 'exploration'));
  }

  // Exact closure: E=0 and E=2π coincide
  const closureDist = Math.hypot(
    pts[0].x - pts[samples].x,
    pts[0].y - pts[samples].y,
    pts[0].z - pts[samples].z,
  );
  assert.ok(closureDist < 1e-9, `Orbit loop did not close: ${closureDist}`);

  // Exact perihelion (E=0) and aphelion (E=π) distances match a*(1-e) and a*(1+e)
  const a = getVisualOrbitRadius(halley, 'exploration');
  const periDist = Math.hypot(pts[0].x, pts[0].y, pts[0].z);
  const aphDist = Math.hypot(pts[samples / 2].x, pts[samples / 2].y, pts[samples / 2].z);
  assert.ok(Math.abs(periDist - a * (1 - 0.78)) < 1e-6);
  assert.ok(Math.abs(aphDist - a * (1 + 0.78)) < 1e-6);

  // Uniform angular curvature: adjacent chord lengths stay tightly bounded (zero sharp perihelion corners)
  let maxChord = 0;
  for (let i = 0; i < samples; i++) {
    const chord = Math.hypot(
      pts[i + 1].x - pts[i].x,
      pts[i + 1].y - pts[i].y,
      pts[i + 1].z - pts[i].z,
    );
    if (chord > maxChord) maxChord = chord;
  }
  assert.ok(maxChord < a * 0.04, `Max orbit segment too coarse: ${maxChord}`);
});

test('Axial Spin & Tidal Locking — stops on pause, reverses on rewind, avoids strobing, and locks synchronous faces', () => {
  const expectedLocked = new Set([
    'moon',
    'phobos',
    'deimos',
    'io',
    'europa',
    'ganymede',
    'callisto',
    'titan',
    'enceladus',
    'iapetus',
    'miranda',
    'titania',
    'triton',
    'pluto',
    'charon',
  ]);
  assert.equal(expectedLocked.size, 15);

  for (const body of SOLAR_SYSTEM_BODIES) {
    assert.equal(
      body.tidallyLocked,
      expectedLocked.has(body.id),
      `Unexpected tidallyLocked value on ${body.id}`,
    );
  }
  assert.equal(BODY_BY_ID.get('mercury')!.tidallyLocked, false);

  // Pause completely halts axial spin
  for (const id of ['earth', 'jupiter', 'venus', 'haumea', 'sun']) {
    const body = BODY_BY_ID.get(id)!;
    assert.equal(computeAxialSpinDeltaRad(body.rotationPeriodHours, 0.016, false, 12, 1), 0);
    assert.equal(computeAxialSpinDeltaRad(body.rotationPeriodHours, 0.016, false, 12, -1), 0);
  }

  // Rewind (timeDirection = -1) is exact negation of forward spin
  const earth = BODY_BY_ID.get('earth')!;
  const jupiter = BODY_BY_ID.get('jupiter')!;
  const venus = BODY_BY_ID.get('venus')!;
  const haumea = BODY_BY_ID.get('haumea')!;

  const earthFwd = computeAxialSpinDeltaRad(earth.rotationPeriodHours, 0.02, true, 12, 1);
  const earthRev = computeAxialSpinDeltaRad(earth.rotationPeriodHours, 0.02, true, 12, -1);
  assert.notEqual(earthFwd, 0);
  assert.equal(earthRev, -earthFwd);

  // Retrograde Venus spins opposite prograde Earth
  const venusFwd = computeAxialSpinDeltaRad(venus.rotationPeriodHours, 0.02, true, 12, 1);
  assert.ok(earthFwd * venusFwd < 0, 'Prograde Earth and retrograde Venus must spin in opposite directions');

  // Monotonic scaling with timeScaleDaysPerSec and bounded anti-strobing speed on fast rotators (Haumea, Jupiter)
  const slowSpin = Math.abs(computeAxialSpinDeltaRad(earth.rotationPeriodHours, 0.1, true, 0.5, 1));
  const medSpin = Math.abs(computeAxialSpinDeltaRad(earth.rotationPeriodHours, 0.1, true, 12, 1));
  const fastSpin = Math.abs(computeAxialSpinDeltaRad(earth.rotationPeriodHours, 0.1, true, 90, 1));
  assert.ok(slowSpin < medSpin && medSpin < fastSpin, 'Spin magnitude must scale monotonically with time speed');

  const haumeaRate = Math.abs(computeAxialSpinDeltaRad(haumea.rotationPeriodHours, 1, true, 90, 1));
  const jupiterRate = Math.abs(computeAxialSpinDeltaRad(jupiter.rotationPeriodHours, 1, true, 90, 1));
  const earthRate = Math.abs(computeAxialSpinDeltaRad(earth.rotationPeriodHours, 1, true, 90, 1));
  assert.ok(haumeaRate >= jupiterRate && jupiterRate > earthRate);
  assert.ok(haumeaRate <= 3.5, `Haumea spin rate ${haumeaRate} rad/s too fast (strobing risk)`);

  // Invalid inputs safely yield 0
  assert.equal(computeAxialSpinDeltaRad(24, 0, true, 12, 1), 0);
  assert.equal(computeAxialSpinDeltaRad(24, -0.1, true, 12, 1), 0);
  assert.equal(computeAxialSpinDeltaRad(0, 0.1, true, 12, 1), 0);
  assert.equal(computeAxialSpinDeltaRad(24, Number.NaN, true, 12, 1), 0);
  assert.equal(computeAxialSpinDeltaRad(24, 0.1, true, 0, 1), 0);

  // Tidal locking: Babylon.js RotY(ry) maps local +X=(1,0,0) to (cos(ry), 0, -sin(ry));
  // across 16 orbital points for Moon, Io, and retrograde Triton, rotated meridian must point to host (0,0,0)
  const pos = {x: 0, y: 0, z: 0};
  for (const moonId of ['moon', 'io', 'iapetus', 'titania', 'triton']) {
    const moon = BODY_BY_ID.get(moonId)!;
    const period = Math.abs(getMoonVisualPeriodDays(moon.orbitalPeriodDays));
    for (let i = 0; i < 16; i++) {
      computeOrbitalPosition(moon, (i / 16) * period, 'exploration', pos, true);
      const ry = computeTidallyLockedYawRad(pos);
      const faceX = Math.cos(ry);
      const faceZ = -Math.sin(ry);
      const radialLenXZ = Math.hypot(pos.x, pos.z);
      const targetX = -pos.x / radialLenXZ;
      const targetZ = -pos.z / radialLenXZ;
      const dot = faceX * targetX + faceZ * targetZ;
      assert.ok(dot > 0.9999, `${moonId} tidal face misaligned at step ${i}: dot=${dot}`);
    }
  }
});

function crossProduct(
  a: {readonly x: number; readonly y: number; readonly z: number},
  b: {readonly x: number; readonly y: number; readonly z: number},
): {x: number; y: number; z: number} {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function angleBetweenDeg(
  a: {readonly x: number; readonly y: number; readonly z: number},
  b: {readonly x: number; readonly y: number; readonly z: number},
): number {
  const magA = Math.hypot(a.x, a.y, a.z);
  const magB = Math.hypot(b.x, b.y, b.z);
  assert.ok(magA > 1e-9 && magB > 1e-9);
  const cosTheta = Math.max(-1, Math.min(1, (a.x * b.x + a.y * b.y + a.z * b.z) / (magA * magB)));
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

test('Moon Equatorial Planes — aligns Miranda with Uranus 97.77° rings while keeping Earth Moon ecliptic and Triton retrograde', () => {
  const moon = BODY_BY_ID.get('moon')!;
  const earth = BODY_BY_ID.get('earth')!;
  const uranus = BODY_BY_ID.get('uranus')!;
  const miranda = BODY_BY_ID.get('miranda')!;
  const titania = BODY_BY_ID.get('titania')!;
  const saturn = BODY_BY_ID.get('saturn')!;
  const titan = BODY_BY_ID.get('titan')!;
  const iapetus = BODY_BY_ID.get('iapetus')!;
  const mars = BODY_BY_ID.get('mars')!;
  const phobos = BODY_BY_ID.get('phobos')!;
  const triton = BODY_BY_ID.get('triton')!;

  assert.equal(moon.orbitReferencePlane, 'ecliptic');
  for (const b of SOLAR_SYSTEM_BODIES) {
    if (b.category === 'moon' && b.id !== 'moon') {
      assert.equal(b.orbitReferencePlane, 'equatorial', `${b.id} must use equatorial reference plane`);
    }
  }
  assert.ok(triton.orbitalPeriodDays < 0 && triton.orbitalInclinationDeg === 23);

  // Uranus rings lie on tiltNode's XZ plane -> normal vector is RotZ(97.77°) * (0,1,0) = (-sin(97.77°), cos(97.77°), 0)
  const uranusTiltRad = (uranus.axialTiltDeg * Math.PI) / 180;
  const uranusPole = {x: -Math.sin(uranusTiltRad), y: Math.cos(uranusTiltRad), z: 0};
  const mirandaPeriod = Math.abs(getMoonVisualPeriodDays(miranda.orbitalPeriodDays));
  const m0 = computeHostRelativeMoonPosition(miranda, uranus, 0, 'exploration', undefined, true);
  const m1 = computeHostRelativeMoonPosition(miranda, uranus, mirandaPeriod * 0.25, 'exploration', undefined, true);
  // In left-handed Y-up prograde XZ orbit, cross(m1, m0) points along +north normal
  const mirandaNormal = crossProduct(m1, m0);
  const mirandaVsRingNormalDeg = angleBetweenDeg(mirandaNormal, uranusPole);
  const mirandaVsEclipticPoleDeg = angleBetweenDeg(mirandaNormal, {x: 0, y: 1, z: 0});
  assert.ok(
    Math.abs(mirandaVsRingNormalDeg - miranda.orbitalInclinationDeg) < 0.2,
    `Miranda normal must be ~4.23° from Uranus rings, got ${mirandaVsRingNormalDeg.toFixed(2)}°`,
  );
  assert.ok(
    mirandaVsEclipticPoleDeg > 85,
    `Miranda must orbit nearly perpendicular to ecliptic, got ${mirandaVsEclipticPoleDeg.toFixed(2)}°`,
  );

  // Titania aligns strictly with Uranus 97.77° equatorial/ring plane (0.34° inclination)
  const titaniaPeriod = Math.abs(getMoonVisualPeriodDays(titania.orbitalPeriodDays));
  const ti0 = computeHostRelativeMoonPosition(titania, uranus, 0, 'exploration', undefined, true);
  const ti1 = computeHostRelativeMoonPosition(titania, uranus, titaniaPeriod * 0.25, 'exploration', undefined, true);
  const titaniaNormal = crossProduct(ti1, ti0);
  const titaniaVsRingNormalDeg = angleBetweenDeg(titaniaNormal, uranusPole);
  const titaniaVsEclipticPoleDeg = angleBetweenDeg(titaniaNormal, {x: 0, y: 1, z: 0});
  assert.ok(
    Math.abs(titaniaVsRingNormalDeg - titania.orbitalInclinationDeg) < 0.2,
    `Titania normal must be ~0.34° from Uranus rings, got ${titaniaVsRingNormalDeg.toFixed(2)}°`,
  );
  assert.ok(
    titaniaVsEclipticPoleDeg > 85,
    `Titania must orbit nearly perpendicular to ecliptic, got ${titaniaVsEclipticPoleDeg.toFixed(2)}°`,
  );

  // Saturn/Titan, Saturn/Iapetus and Mars/Phobos align with host planetary obliquities
  const titanPeriod = Math.abs(getMoonVisualPeriodDays(titan.orbitalPeriodDays));
  const t0 = computeHostRelativeMoonPosition(titan, saturn, 0, 'exploration', undefined, true);
  const t1 = computeHostRelativeMoonPosition(titan, saturn, titanPeriod * 0.25, 'exploration', undefined, true);
  const saturnTiltRad = (saturn.axialTiltDeg * Math.PI) / 180;
  const saturnPole = {x: -Math.sin(saturnTiltRad), y: Math.cos(saturnTiltRad), z: 0};
  assert.ok(Math.abs(angleBetweenDeg(crossProduct(t1, t0), saturnPole) - titan.orbitalInclinationDeg) < 0.25);

  const iapetusPeriod = Math.abs(getMoonVisualPeriodDays(iapetus.orbitalPeriodDays));
  const ia0 = computeHostRelativeMoonPosition(iapetus, saturn, 0, 'exploration', undefined, true);
  const ia1 = computeHostRelativeMoonPosition(iapetus, saturn, iapetusPeriod * 0.25, 'exploration', undefined, true);
  assert.ok(Math.abs(angleBetweenDeg(crossProduct(ia1, ia0), saturnPole) - iapetus.orbitalInclinationDeg) < 0.35);

  const phobosPeriod = Math.abs(getMoonVisualPeriodDays(phobos.orbitalPeriodDays));
  const ph0 = computeHostRelativeMoonPosition(phobos, mars, 0, 'exploration', undefined, true);
  const ph1 = computeHostRelativeMoonPosition(phobos, mars, phobosPeriod * 0.25, 'exploration', undefined, true);
  const marsTiltRad = (mars.axialTiltDeg * Math.PI) / 180;
  const marsPole = {x: -Math.sin(marsTiltRad), y: Math.cos(marsTiltRad), z: 0};
  assert.ok(Math.abs(angleBetweenDeg(crossProduct(ph1, ph0), marsPole) - phobos.orbitalInclinationDeg) < 0.25);

  // Earth's Moon keeps ecliptic 5.14° inclination rather than Earth's 23.44° equatorial tilt
  const moonPeriod = Math.abs(getMoonVisualPeriodDays(moon.orbitalPeriodDays));
  const l0 = computeHostRelativeMoonPosition(moon, earth, 0, 'exploration', undefined, true);
  const l1 = computeHostRelativeMoonPosition(moon, earth, moonPeriod * 0.25, 'exploration', undefined, true);
  const moonVsEclipticDeg = angleBetweenDeg(crossProduct(l1, l0), {x: 0, y: 1, z: 0});
  assert.ok(
    Math.abs(moonVsEclipticDeg - moon.orbitalInclinationDeg) < 0.25,
    `Earth Moon should align ~5.14° to ecliptic, got ${moonVsEclipticDeg.toFixed(2)}°`,
  );
});

test('Pluto-Charon Barycenter — true ~10.9%/~89.1% mass ratio, opposite phase, external barycenter, and zero collisions', () => {
  const pluto = BODY_BY_ID.get('pluto')!;
  const charon = BODY_BY_ID.get('charon')!;
  const {primaryFraction, secondaryFraction} = computeBinaryMassFractions(
    pluto.mass10e21Kg,
    charon.mass10e21Kg,
  );
  assert.ok(primaryFraction > 0.108 && primaryFraction < 0.1095, `plutoFraction=${primaryFraction}`);
  assert.ok(secondaryFraction > 0.8905 && secondaryFraction < 0.892, `charonFraction=${secondaryFraction}`);
  assert.ok(Math.abs(primaryFraction + secondaryFraction - 1) < 1e-12);

  const pPos = {x: 0, y: 0, z: 0};
  const cPos = {x: 0, y: 0, z: 0};
  const pWorld = {x: 0, y: 0, z: 0};
  const cWorld = {x: 0, y: 0, z: 0};
  const period = Math.abs(getMoonVisualPeriodDays(charon.orbitalPeriodDays));

  for (const mode of ['exploration', 'proportional'] as const) {
    const plutoR = getVisualRadius(pluto, mode);
    const charonR = getVisualRadius(charon, mode);

    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * period;
      computeBinaryBarycentricPositions(pluto, charon, t, mode, pPos, cPos, true);

      const pDist = Math.hypot(pPos.x, pPos.y, pPos.z);
      const cDist = Math.hypot(cPos.x, cPos.y, cPos.z);
      const separation = Math.hypot(cPos.x - pPos.x, cPos.y - pPos.y, cPos.z - pPos.z);

      // Exact opposite phase around barycenter
      const dotNorm = (pPos.x * cPos.x + pPos.y * cPos.y + pPos.z * cPos.z) / (pDist * cDist);
      assert.ok(dotNorm < -0.999999, `Pluto & Charon not opposite at step ${i} in ${mode}: ${dotNorm}`);

      // Exact center-of-mass balance: M_P * p_P + M_C * p_C = 0
      const comX = pluto.mass10e21Kg * pPos.x + charon.mass10e21Kg * cPos.x;
      const comY = pluto.mass10e21Kg * pPos.y + charon.mass10e21Kg * cPos.y;
      const comZ = pluto.mass10e21Kg * pPos.z + charon.mass10e21Kg * cPos.z;
      assert.ok(Math.hypot(comX, comY, comZ) < 1e-9, `Barycenter drift in ${mode}`);

      // Barycenter lies strictly outside Pluto's surface radius in both scales
      assert.ok(
        pDist > plutoR,
        `Barycenter (${pDist.toFixed(3)}) must lie outside Pluto (${plutoR.toFixed(3)}) in ${mode}`,
      );

      // Zero collision between Pluto and Charon
      assert.ok(
        separation > plutoR + charonR + 2.0,
        `Pluto-Charon separation ${separation.toFixed(2)} too tight in ${mode}`,
      );

      // Inclined binary plane transformation preserves zero center-of-mass and mutual separation
      transformEquatorialToEcliptic(pPos, pluto.axialTiltDeg, pWorld);
      transformEquatorialToEcliptic(cPos, pluto.axialTiltDeg, cWorld);
      const inclinedSep = Math.hypot(cWorld.x - pWorld.x, cWorld.y - pWorld.y, cWorld.z - pWorld.z);
      assert.ok(Math.abs(inclinedSep - separation) < 1e-9);
    }
  }
});

test('Live Telemetry — computes accurate heliocentric/geocentric distances, light times, orbital speed & true anomaly across epochs', () => {
  const sun = BODY_BY_ID.get('sun')!;
  const mercury = BODY_BY_ID.get('mercury')!;
  const earth = BODY_BY_ID.get('earth')!;
  const moon = BODY_BY_ID.get('moon')!;
  const mars = BODY_BY_ID.get('mars')!;
  const jupiter = BODY_BY_ID.get('jupiter')!;
  const europa = BODY_BY_ID.get('europa')!;
  const halley = BODY_BY_ID.get('halley')!;

  // Mars historic 2003-08-28 opposition (~0.37 AU) vs 2004-09-15 conjunction (> 2.5 AU)
  const marsOppDays = dateToElapsedDays(Date.UTC(2003, 7, 28, 0, 0, 0));
  const marsConjDays = dateToElapsedDays(Date.UTC(2004, 8, 15, 0, 0, 0));
  const marsOpp = computeLiveBodyTelemetry(mars, marsOppDays);
  const marsConj = computeLiveBodyTelemetry(mars, marsConjDays);

  assert.ok(
    marsOpp.distanceFromEarthAU > 0.35 && marsOpp.distanceFromEarthAU < 0.4,
    `Mars 2003 opposition expected ~0.37 AU, got ${marsOpp.distanceFromEarthAU}`,
  );
  assert.ok(marsOpp.distanceFromEarthMillionKm < 60);
  assert.ok(marsOpp.lightTimeFromEarthSeconds > 170 && marsOpp.lightTimeFromEarthSeconds < 210);
  assert.ok(marsConj.distanceFromEarthAU > 2.5, `Mars 2004 conjunction expected > 2.5 AU, got ${marsConj.distanceFromEarthAU}`);
  assert.ok(marsConj.lightTimeFromEarthSeconds > 1200);
  assert.ok(marsOpp.distanceFromEarthAU < marsConj.distanceFromEarthAU);

  // Halley perihelion 1986-02-09 vs aphelion 2023-12-09 (Kepler's 2nd Law)
  const halleyPeriDays = dateToElapsedDays(Date.UTC(1986, 1, 9, 10, 48, 0));
  const halleyAphDays = dateToElapsedDays(Date.UTC(2023, 11, 9, 0, 0, 0));
  const hPeri = computeLiveBodyTelemetry(halley, halleyPeriDays);
  const hAph = computeLiveBodyTelemetry(halley, halleyAphDays);

  assert.ok(hPeri.distanceFromSunAU > 0.57 && hPeri.distanceFromSunAU < 0.61);
  assert.ok(hPeri.orbitalSpeedKmS !== null && hPeri.orbitalSpeedKmS > 53.5 && hPeri.orbitalSpeedKmS < 55.5);
  assert.ok(hPeri.trueAnomalyDeg !== null && (hPeri.trueAnomalyDeg < 5 || hPeri.trueAnomalyDeg > 355));
  assert.ok(hAph.distanceFromSunAU > 34.5);
  assert.ok(hAph.orbitalSpeedKmS !== null && hAph.orbitalSpeedKmS < 1.2);
  assert.ok(hAph.trueAnomalyDeg !== null && Math.abs(hAph.trueAnomalyDeg - 180) < 5);
  assert.ok(hPeri.orbitalSpeedKmS! > hAph.orbitalSpeedKmS!);

  // Mercury Kepler 2nd Law: faster at perihelion than aphelion
  const mercPeriod = getEphemerisOrbitalPeriodDays('mercury')!;
  const mercSamples = Array.from({length: 12}, (_, i) =>
    computeLiveBodyTelemetry(mercury, (i / 12) * mercPeriod),
  );
  const mercClosest = mercSamples.reduce((a, b) =>
    a.distanceFromSunAU < b.distanceFromSunAU ? a : b,
  );
  const mercFarthest = mercSamples.reduce((a, b) =>
    a.distanceFromSunAU > b.distanceFromSunAU ? a : b,
  );
  assert.ok(mercClosest.orbitalSpeedKmS! > mercFarthest.orbitalSpeedKmS!);

  // Sun, Earth, Earth's Moon, and outer planet moon state inheritance
  const j2000Days = dateToElapsedDays(Date.UTC(2000, 0, 1, 12, 0, 0));
  const sunTel = computeLiveBodyTelemetry(sun, j2000Days);
  assert.equal(sunTel.distanceFromSunAU, 0);
  assert.equal(sunTel.distanceFromSunMillionKm, 0);
  assert.equal(sunTel.lightTimeFromSunSeconds, 0);
  assert.equal(sunTel.orbitalSpeedKmS, null);
  assert.equal(sunTel.trueAnomalyDeg, null);
  assert.equal(sunTel.inheritsHostState, false);
  assert.ok(sunTel.distanceFromEarthAU > 0.98 && sunTel.distanceFromEarthAU < 1.02);

  const earthTel = computeLiveBodyTelemetry(earth, j2000Days);
  assert.equal(earthTel.distanceFromEarthAU, 0);
  assert.equal(earthTel.distanceFromEarthMillionKm, 0);
  assert.equal(earthTel.lightTimeFromEarthSeconds, 0);
  assert.equal(earthTel.inheritsHostState, false);

  const moonTel = computeLiveBodyTelemetry(moon, j2000Days);
  assert.equal(moonTel.inheritsHostState, true);
  assert.ok(Math.abs(moonTel.distanceFromEarthMillionKm - 0.3844) < 1e-6);
  assert.ok(moonTel.lightTimeFromEarthSeconds > 1.2 && moonTel.lightTimeFromEarthSeconds < 1.35);
  assert.equal(moonTel.distanceFromSunAU, earthTel.distanceFromSunAU);

  const jupTel = computeLiveBodyTelemetry(jupiter, j2000Days);
  const europaTel = computeLiveBodyTelemetry(europa, j2000Days);
  assert.equal(europaTel.inheritsHostState, true);
  assert.equal(europaTel.distanceFromSunAU, jupTel.distanceFromSunAU);
  assert.equal(europaTel.orbitalSpeedKmS, jupTel.orbitalSpeedKmS);
  assert.equal(europaTel.distanceFromEarthAU, jupTel.distanceFromEarthAU);

  // All 32 bodies return finite values with trueAnomalyDeg in [0, 360)
  for (const body of SOLAR_SYSTEM_BODIES) {
    const tel = computeLiveBodyTelemetry(body, j2000Days);
    assert.ok(Number.isFinite(tel.distanceFromSunAU));
    assert.ok(Number.isFinite(tel.distanceFromSunMillionKm));
    assert.ok(Number.isFinite(tel.distanceFromEarthAU));
    assert.ok(Number.isFinite(tel.distanceFromEarthMillionKm));
    assert.ok(Number.isFinite(tel.lightTimeFromEarthSeconds));
    assert.ok(Number.isFinite(tel.lightTimeFromSunSeconds));
    if (tel.trueAnomalyDeg !== null) {
      assert.ok(tel.trueAnomalyDeg >= 0 && tel.trueAnomalyDeg < 360);
    }
  }

  // New Cycle 2A bodies telemetry benchmarks: 67P perihelion 2015-08-13 vs aphelion 2018-11-02, Vesta, Makemake, Iapetus, Titania
  const vesta = BODY_BY_ID.get('vesta')!;
  const makemake = BODY_BY_ID.get('makemake')!;
  const comet67p = BODY_BY_ID.get('comet_67p')!;
  const iapetus = BODY_BY_ID.get('iapetus')!;
  const titania = BODY_BY_ID.get('titania')!;
  const saturn = BODY_BY_ID.get('saturn')!;
  const uranus = BODY_BY_ID.get('uranus')!;

  const c67pPeriDays = dateToElapsedDays(Date.UTC(2015, 7, 13, 2, 3, 0));
  const c67pAphDays = dateToElapsedDays(Date.UTC(2018, 10, 2, 0, 0, 0));
  const c67pPeri = computeLiveBodyTelemetry(comet67p, c67pPeriDays);
  const c67pAph = computeLiveBodyTelemetry(comet67p, c67pAphDays);
  assert.ok(c67pPeri.distanceFromSunAU > 1.23 && c67pPeri.distanceFromSunAU < 1.26);
  assert.ok(c67pAph.distanceFromSunAU > 5.62 && c67pAph.distanceFromSunAU < 5.74);
  assert.ok(c67pPeri.orbitalSpeedKmS! > c67pAph.orbitalSpeedKmS!);

  const vestaTel = computeLiveBodyTelemetry(vesta, 0);
  assert.ok(vestaTel.distanceFromSunAU > 2.14 && vestaTel.distanceFromSunAU < 2.58);
  const makeTel = computeLiveBodyTelemetry(makemake, 0);
  assert.ok(makeTel.distanceFromSunAU > 52.0 && makeTel.distanceFromSunAU < 53.0);

  const satTel = computeLiveBodyTelemetry(saturn, 0);
  const iapTel = computeLiveBodyTelemetry(iapetus, 0);
  assert.equal(iapTel.inheritsHostState, true);
  assert.equal(iapTel.distanceFromSunAU, satTel.distanceFromSunAU);

  const uraTel = computeLiveBodyTelemetry(uranus, 0);
  const titTel = computeLiveBodyTelemetry(titania, 0);
  assert.equal(titTel.inheritsHostState, true);
  assert.equal(titTel.distanceFromSunAU, uraTel.distanceFromSunAU);
});

test('Calculator "If I Were There" with elapsedDays — uses real instantaneous Earth–body distance across planets, moons, Earth & Sun', () => {
  const sun = BODY_BY_ID.get('sun')!;
  const earth = BODY_BY_ID.get('earth')!;
  const moon = BODY_BY_ID.get('moon')!;
  const mars = BODY_BY_ID.get('mars')!;
  const jupiter = BODY_BY_ID.get('jupiter')!;
  const europa = BODY_BY_ID.get('europa')!;

  const marsOppDays = dateToElapsedDays(Date.UTC(2003, 7, 28, 0, 0, 0));
  const marsConjDays = dateToElapsedDays(Date.UTC(2004, 8, 15, 0, 0, 0));

  const oppExp = calculatePlanetaryExperience(mars, 60, 16, marsOppDays);
  const conjExp = calculatePlanetaryExperience(mars, 60, 16, marsConjDays);
  assert.ok(oppExp.distanceFromEarthKm < 60_000_000);
  assert.ok(conjExp.distanceFromEarthKm > 370_000_000);
  assert.ok(oppExp.distanceFromEarthKm < conjExp.distanceFromEarthKm);
  assert.ok(oppExp.lightTimeSeconds < conjExp.lightTimeSeconds);
  assert.ok(oppExp.probeFlightDays < conjExp.probeFlightDays);
  assert.ok(oppExp.jetFlightHours < conjExp.jetFlightHours);

  const earthExp = calculatePlanetaryExperience(earth, 60, 16, marsOppDays);
  assert.equal(earthExp.distanceFromEarthKm, 0);
  assert.equal(earthExp.lightTimeSeconds, 0);
  assert.equal(earthExp.probeFlightDays, 0);
  assert.equal(earthExp.jetFlightHours, 0);

  const moonExp = calculatePlanetaryExperience(moon, 60, 16, marsOppDays);
  assert.equal(moonExp.distanceFromEarthKm, 384_400);
  assert.ok(moonExp.lightTimeSeconds > 1.2 && moonExp.lightTimeSeconds < 1.35);

  const sunExp = calculatePlanetaryExperience(sun, 60, 16, marsOppDays);
  assert.equal(sunExp.ageLocalYears, null);
  assert.ok(sunExp.distanceFromEarthKm > 148_000_000 && sunExp.distanceFromEarthKm < 153_000_000);
  assert.ok(sunExp.lightTimeSeconds > 490 && sunExp.lightTimeSeconds < 515);

  const jupExp = calculatePlanetaryExperience(jupiter, 60, 16, marsOppDays);
  const europaExp = calculatePlanetaryExperience(europa, 60, 16, marsOppDays);
  assert.equal(europaExp.distanceFromEarthKm, jupExp.distanceFromEarthKm);
  assert.equal(europaExp.lightTimeSeconds, jupExp.lightTimeSeconds);
});

test('Adaptive Overlay Defaults & Storage Validation — advanced astronomical overlays default OFF and reject malformed stored payloads', () => {
  assert.deepEqual(DEFAULT_VISUAL_OVERLAYS, {
    showOrbits: true,
    showLabels: true,
    showBelts: true,
    showHabitableZone: false,
    showMoons: true,
    showAxialPoles: false,
    showApsidesNodes: false,
    showEclipticGrid: false,
    showSpacecraft: false,
  });

  assert.equal(isVisualOverlaySettings(DEFAULT_VISUAL_OVERLAYS), true);
  assert.equal(
    isVisualOverlaySettings({
      ...DEFAULT_VISUAL_OVERLAYS,
      showAxialPoles: true,
      showApsidesNodes: true,
      showEclipticGrid: true,
      showSpacecraft: true,
    }),
    true,
  );
  assert.equal(isVisualOverlaySettings(null), false);
  assert.equal(isVisualOverlaySettings([]), false);
  assert.equal(isVisualOverlaySettings({showOrbits: true}), false);
  assert.equal(
    isVisualOverlaySettings({...DEFAULT_VISUAL_OVERLAYS, showAxialPoles: 'yes'}),
    false,
  );
  assert.equal(
    isVisualOverlaySettings({...DEFAULT_VISUAL_OVERLAYS, showSpacecraft: 'yes'}),
    false,
  );

  const customValid = {
    ...DEFAULT_VISUAL_OVERLAYS,
    showAxialPoles: true,
    showEclipticGrid: true,
    showSpacecraft: true,
  };
  const store = new Map<string, string>([
    ['legacy_partial', JSON.stringify({showOrbits: false, showLabels: true})],
    ['corrupt', '{bad-json'],
    ['valid_overlays', JSON.stringify(customValid)],
  ]);
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    },
  };
  try {
    assert.deepEqual(
      loadStoredValue('legacy_partial', DEFAULT_VISUAL_OVERLAYS, isVisualOverlaySettings),
      DEFAULT_VISUAL_OVERLAYS,
    );
    assert.deepEqual(
      loadStoredValue('corrupt', DEFAULT_VISUAL_OVERLAYS, isVisualOverlaySettings),
      DEFAULT_VISUAL_OVERLAYS,
    );
    assert.deepEqual(
      loadStoredValue('valid_overlays', DEFAULT_VISUAL_OVERLAYS, isVisualOverlaySettings),
      customValid,
    );
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  }
});


