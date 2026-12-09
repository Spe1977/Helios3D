import test from 'node:test';
import assert from 'node:assert/strict';
import {SOLAR_SYSTEM_BODIES, BODY_BY_ID, getMoonsOf} from '../data/solarSystemData';
import {QUIZ_QUESTIONS} from '../data/quizData';
import {DICTIONARY} from '../data/i18n';
import {
  calculatePlanetaryExperience,
  compareBodies,
  computeMoonVisualRate,
  computeOrbitalPointAtEccentricAnomaly,
  computeOrbitalPosition,
  filterBodiesByCategory,
  formatLightTime,
  formatSimulationDate,
  getMoonVisualPeriodDays,
  getVisualOrbitRadius,
  getVisualRadius,
  loadStoredValue,
  saveStoredValue,
  solveKeplerEquation,
} from './astronomyMath';

test('Dataset — contains all 27 verified NASA/JPL/IAU celestial bodies with exact category counts', () => {
  assert.equal(SOLAR_SYSTEM_BODIES.length, 27);

  const countBy = (cats: readonly string[]) =>
    SOLAR_SYSTEM_BODIES.filter((b) => cats.includes(b.category)).length;

  assert.equal(countBy(['star']), 1);
  assert.equal(countBy(['rocky_planet', 'gas_giant', 'ice_giant']), 8);
  assert.equal(countBy(['moon']), 12);
  assert.equal(countBy(['dwarf_planet']), 4);
  assert.equal(countBy(['kuiper_object']), 1);
  assert.equal(countBy(['comet']), 1);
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

  // Retrograde spins & orbits
  assert.ok(venus.rotationPeriodHours < 0);
  assert.ok(uranus.rotationPeriodHours < 0);
  assert.ok(pluto.rotationPeriodHours < 0);
  assert.ok(triton.orbitalPeriodDays < 0);
  assert.ok(halley.orbitalPeriodDays < 0);

  // Iconic physical benchmarks
  assert.ok(sun.diameterKm > 1_390_000);
  assert.ok(ganymede.diameterKm > mercury.diameterKm);
  assert.ok(venus.meanTempC > mercury.meanTempC);
  assert.ok(uranus.axialTiltDeg > 90);
  assert.ok(saturn.confirmedMoonsLabel.includes('274'));
  assert.ok(jupiter.confirmedMoonsLabel.includes('95'));
  assert.ok(halley.orbitalEccentricity > 0.95 && halley.orbitalInclinationDeg > 160);
  assert.ok(eris.orbitalInclinationDeg > 40);
  assert.ok(Math.abs(earth.distanceFromSunAU - 1.0) < 0.01);

  // Non-spherical shapes
  assert.equal(haumea.shape, 'ellipsoid');
  assert.ok(haumea.shapeScale && haumea.shapeScale[0] > haumea.shapeScale[1]);
  assert.equal(haumea.hasRings, true);
  assert.equal(arrokoth.shape, 'contact_binary');
  assert.equal(BODY_BY_ID.get('phobos')!.shape, 'irregular');
  assert.equal(BODY_BY_ID.get('deimos')!.shape, 'irregular');

  // Featured moon distribution (total 12)
  assert.equal(getMoonsOf('earth').length, 1);
  assert.equal(getMoonsOf('mars').length, 2);
  assert.equal(getMoonsOf('jupiter').length, 4);
  assert.equal(getMoonsOf('saturn').length, 2);
  assert.equal(getMoonsOf('uranus').length, 1);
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
        computeOrbitalPosition(body, Math.abs(body.orbitalPeriodDays), mode, pPeriod);
        assert.ok(
          Math.hypot(pPeriod.x - p0.x, pPeriod.y - p0.y, pPeriod.z - p0.z) < 0.05,
          `${body.id} must return to starting point after 1 orbital period`,
        );
      }
    }
  }

  // Inclined outer worlds must produce real 3D vertical Y excursion
  for (const id of ['pluto', 'eris', 'haumea', 'halley']) {
    const body = BODY_BY_ID.get(id)!;
    let maxAbsY = 0;
    const out = {x: 0, y: 0, z: 0};
    for (let i = 0; i < 16; i++) {
      computeOrbitalPosition(body, (i / 16) * Math.abs(body.orbitalPeriodDays), 'exploration', out);
      maxAbsY = Math.max(maxAbsY, Math.abs(out.y));
    }
    assert.ok(maxAbsY > 5, `${id} should exhibit significant 3D inclination excursion`);
  }

  // Retrograde moon (Triton) rotates in opposite angular direction compared to prograde moon (Io)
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
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all').length, 27);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'planets').length, 9); // Sun + 8 planets
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'moons').length, 12);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'dwarfs').length, 4);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'kuiper_comets').length, 5);

  // Italian & English case-insensitive search with whitespace
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', '  saturno ').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', 'SATURN').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'all', 'Halley').length, 1);
  assert.equal(filterBodiesByCategory(SOLAR_SYSTEM_BODIES, 'moons', 'caronte').length, 1);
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
  assert.equal(QUIZ_QUESTIONS.length, 12);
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

test('Moon Visual Cadence — keeps all 12 moons serene, watchable and clickable while preserving orbital order & retrograde sign', () => {
  const moons = SOLAR_SYSTEM_BODIES.filter((b) => b.category === 'moon');
  assert.equal(moons.length, 12);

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


