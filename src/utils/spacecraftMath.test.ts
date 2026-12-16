import test from 'node:test';
import assert from 'node:assert/strict';
import {SOLAR_SYSTEM_BODIES, BODY_BY_ID} from '../data/solarSystemData';
import {EPHEMERIS_J2000} from '../data/ephemerisJ2000';
import {QUIZ_QUESTIONS} from '../data/quizData';
import {HISTORIC_SPACECRAFT, SPACECRAFT_BY_ID} from '../data/spacecraftData';
import {
  computeHeliocentricState,
  dateToElapsedDays,
  dateToJulianDate,
  julianDateToElapsedDays,
} from './ephemerisMath';
import {
  computeSpacecraftPositionSceneInto,
  computeSpacecraftState,
  computeSpacecraftTelemetry,
  mapAuRadiusToScene,
  mapHeliocentricAuToScene,
  sampleSpacecraftTrajectoryScene,
} from './spacecraftMath';

function distAU(
  a: {readonly x: number; readonly y: number; readonly z: number},
  b: {readonly x: number; readonly y: number; readonly z: number},
): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

for (const {id, launchJd, milestones} of HISTORIC_SPACECRAFT) {
  test(`${id} marker and telemetry describe the same UTC instant in both scales`, () => {
    const marker = {x: 0, y: 0, z: 0};
    for (const mode of ['exploration', 'proportional'] as const) {
      assert.equal(computeSpacecraftPositionSceneInto(id, launchJd - 0.01, mode, marker), false);
      for (const jd of [launchJd, ...milestones.slice(1).map((m) => m.jd), launchJd + 0.25]) {
        const state = computeSpacecraftState(id, jd);
        assert.ok(state.positionAU);
        const telemetry = computeSpacecraftTelemetry(id, julianDateToElapsedDays(jd));
        assert.equal(telemetry.julianDate, jd);
        assert.equal(telemetry.distanceFromSunAU, state.distanceFromSunAU);
        assert.equal(telemetry.speedKmS, state.speedKmS);
        const expected = mapHeliocentricAuToScene(state.positionAU, mode, {x: 0, y: 0, z: 0});
        assert.equal(computeSpacecraftPositionSceneInto(id, jd, mode, marker), true);
        assert.ok(distAU(marker, expected) < 1e-9, `${mode} marker offset at JD ${jd}`);
      }
    }
  });
}

test('Historic Spacecraft Catalog — defines 4 offline probes without altering natural body invariants', () => {
  assert.equal(SOLAR_SYSTEM_BODIES.length, 32);
  assert.equal(EPHEMERIS_J2000.length, 17);
  assert.equal(QUIZ_QUESTIONS.length, 15);

  assert.equal(HISTORIC_SPACECRAFT.length, 4);
  assert.equal(SPACECRAFT_BY_ID.size, 4);

  for (const id of ['voyager_1', 'voyager_2', 'new_horizons', 'parker_solar_probe'] as const) {
    const probe = SPACECRAFT_BY_ID.get(id);
    assert.ok(probe, `Missing spacecraft ${id}`);
    assert.ok(probe.name.it.length > 0 && probe.name.en.length > 0);
    assert.ok(probe.subtitle.it.length > 0 && probe.subtitle.en.length > 0);
    assert.ok(probe.summary.it.length > 20 && probe.summary.en.length > 20);
    assert.ok(probe.milestones.length >= 3);
    assert.ok(probe.sourceCitation.length > 5);
  }
});

test('Pre-Launch Gating — spacecraft remain hidden/pre_launch before their UTC launch epoch', () => {
  const preVoyagerJd = dateToJulianDate(Date.UTC(1975, 0, 1, 0, 0, 0));
  const preNewHorizonsJd = dateToJulianDate(Date.UTC(2005, 6, 1, 0, 0, 0));
  const preParkerJd = dateToJulianDate(Date.UTC(2017, 0, 1, 0, 0, 0));

  for (const id of ['voyager_1', 'voyager_2'] as const) {
    const st = computeSpacecraftState(id, preVoyagerJd);
    assert.equal(st.isLaunched, false);
    assert.equal(st.status, 'pre_launch');
    assert.equal(st.positionAU, null);
  }

  const nhPre = computeSpacecraftState('new_horizons', preNewHorizonsJd);
  assert.equal(nhPre.isLaunched, false);
  assert.equal(nhPre.status, 'pre_launch');
  assert.equal(nhPre.positionAU, null);

  const pspPre = computeSpacecraftState('parker_solar_probe', preParkerJd);
  assert.equal(pspPre.isLaunched, false);
  assert.equal(pspPre.status, 'pre_launch');
  assert.equal(pspPre.positionAU, null);
});

test('Voyager 1 Trajectory — Jupiter (1979), Saturn (1980), Heliopause (2012), and >160 AU in 2026', () => {
  const jupJd = dateToJulianDate(Date.UTC(1979, 2, 5, 12, 5, 0));
  const satJd = dateToJulianDate(Date.UTC(1980, 10, 12, 23, 46, 0));
  const heliopauseJd = dateToJulianDate(Date.UTC(2012, 7, 25, 0, 0, 0));
  const now2026Jd = dateToJulianDate(Date.UTC(2026, 11, 15, 0, 0, 0));

  const v1Jup = computeSpacecraftState('voyager_1', jupJd);
  const jupReal = computeHeliocentricState('jupiter', jupJd)!;
  assert.equal(v1Jup.isLaunched, true);
  assert.ok(distAU(v1Jup.positionAU!, jupReal.positionAU) < 0.25);

  const v1Sat = computeSpacecraftState('voyager_1', satJd);
  const satReal = computeHeliocentricState('saturn', satJd)!;
  assert.ok(distAU(v1Sat.positionAU!, satReal.positionAU) < 0.25);
  assert.equal(v1Sat.status, 'active');

  const v1Helio = computeSpacecraftState('voyager_1', heliopauseJd);
  assert.ok(
    v1Helio.distanceFromSunAU > 117 && v1Helio.distanceFromSunAU < 127,
    `Expected Voyager 1 near ~121.6 AU at heliopause, got ${v1Helio.distanceFromSunAU.toFixed(2)} AU`,
  );

  const v1Now = computeSpacecraftState('voyager_1', now2026Jd);
  assert.equal(v1Now.status, 'interstellar');
  assert.ok(
    v1Now.distanceFromSunAU > 160 && v1Now.distanceFromSunAU < 185,
    `Expected Voyager 1 >160 AU in 2026, got ${v1Now.distanceFromSunAU.toFixed(2)} AU`,
  );
  assert.ok(v1Now.eclipticLatitudeDeg > 25, `Expected northward departure, got ${v1Now.eclipticLatitudeDeg}`);
  assert.ok(v1Now.speedKmS > 15.5 && v1Now.speedKmS < 18.5);
});

test('Voyager 2 Grand Tour — Jupiter, Saturn, Uranus, Neptune flybys and >135 AU southward interstellar cruise', () => {
  const milestones: Array<{bodyId: string; utcMs: number}> = [
    {bodyId: 'jupiter', utcMs: Date.UTC(1979, 6, 9, 22, 29, 0)},
    {bodyId: 'saturn', utcMs: Date.UTC(1981, 7, 25, 3, 24, 0)},
    {bodyId: 'uranus', utcMs: Date.UTC(1986, 0, 24, 17, 59, 0)},
    {bodyId: 'neptune', utcMs: Date.UTC(1989, 7, 25, 3, 56, 0)},
  ];

  for (const m of milestones) {
    const jd = dateToJulianDate(m.utcMs);
    const v2 = computeSpacecraftState('voyager_2', jd);
    const body = computeHeliocentricState(m.bodyId, jd)!;
    assert.ok(
      distAU(v2.positionAU!, body.positionAU) < 0.25,
      `Voyager 2 missed ${m.bodyId} flyby`,
    );
  }

  const now2026Jd = dateToJulianDate(Date.UTC(2026, 11, 15, 0, 0, 0));
  const v2Now = computeSpacecraftState('voyager_2', now2026Jd);
  assert.equal(v2Now.status, 'interstellar');
  assert.ok(
    v2Now.distanceFromSunAU > 135 && v2Now.distanceFromSunAU < 155,
    `Expected Voyager 2 >135 AU in 2026, got ${v2Now.distanceFromSunAU.toFixed(2)} AU`,
  );
  assert.ok(
    v2Now.eclipticLatitudeDeg < -35,
    `Expected southward Neptune deflection, got ${v2Now.eclipticLatitudeDeg.toFixed(2)}°`,
  );
});

test('New Horizons Trajectory — Pluto (2015-07-14), Arrokoth (2019-01-01), and >60 AU in 2026', () => {
  const plutoJd = dateToJulianDate(Date.UTC(2015, 6, 14, 11, 49, 0));
  const arrokothJd = dateToJulianDate(Date.UTC(2019, 0, 1, 5, 33, 0));
  const now2026Jd = dateToJulianDate(Date.UTC(2026, 11, 15, 0, 0, 0));

  const nhPluto = computeSpacecraftState('new_horizons', plutoJd);
  const plutoReal = computeHeliocentricState('pluto', plutoJd)!;
  assert.ok(
    distAU(nhPluto.positionAU!, plutoReal.positionAU) < 0.15,
    `Expected New Horizons near Pluto on 2015-07-14, offset=${distAU(nhPluto.positionAU!, plutoReal.positionAU)}`,
  );

  const nhArr = computeSpacecraftState('new_horizons', arrokothJd);
  const arrReal = computeHeliocentricState('arrokoth', arrokothJd)!;
  assert.ok(
    distAU(nhArr.positionAU!, arrReal.positionAU) < 0.15,
    `Expected New Horizons near Arrokoth on 2019-01-01, offset=${distAU(nhArr.positionAU!, arrReal.positionAU)}`,
  );

  const nhNow = computeSpacecraftState('new_horizons', now2026Jd);
  assert.equal(nhNow.status, 'active');
  assert.ok(
    nhNow.distanceFromSunAU > 60 && nhNow.distanceFromSunAU < 74,
    `Expected New Horizons ~60+ AU in 2026, got ${nhNow.distanceFromSunAU.toFixed(2)} AU`,
  );
});

test('Parker Solar Probe — reaches sub-0.06 AU perihelion inside Mercury and >190 km/s record speed', () => {
  const periRecordJd = dateToJulianDate(Date.UTC(2024, 11, 24, 11, 53, 0));
  const periState = computeSpacecraftState('parker_solar_probe', periRecordJd);
  assert.equal(periState.isLaunched, true);
  assert.equal(periState.status, 'active');
  assert.ok(
    periState.distanceFromSunAU < 0.06,
    `Expected sub-0.06 AU perihelion, got ${periState.distanceFromSunAU}`,
  );
  assert.ok(
    periState.speedKmS > 190,
    `Expected record speed >190 km/s, got ${periState.speedKmS}`,
  );

  // Sample across 1 full final orbit (~90 days) in 2026 to verify perihelion inside Mercury & aphelion < 0.8 AU
  const start2026Jd = dateToJulianDate(Date.UTC(2026, 0, 1, 0, 0, 0));
  let minR = Number.POSITIVE_INFINITY;
  let maxR = 0;
  let maxSpeed = 0;
  for (let d = 0; d <= 90; d += 0.05) {
    const st = computeSpacecraftState('parker_solar_probe', start2026Jd + d);
    if (st.distanceFromSunAU < minR) minR = st.distanceFromSunAU;
    if (st.distanceFromSunAU > maxR) maxR = st.distanceFromSunAU;
    if (st.speedKmS > maxSpeed) maxSpeed = st.speedKmS;
  }
  assert.ok(minR < 0.06 && minR < 0.307, `Expected Parker perihelion inside Mercury, got ${minR}`);
  assert.ok(maxR > 0.7 && maxR < 0.8);
  assert.ok(maxSpeed > 190);
});

test('Scene Mapping & Telemetry — monotonic radial scene scale and finite Earth light-time telemetry', () => {
  const sun = BODY_BY_ID.get('sun')!;
  const parkerExpMin = mapAuRadiusToScene(0.045, 'exploration');
  const parkerPropMin = mapAuRadiusToScene(0.045, 'proportional');
  assert.ok(parkerExpMin > sun.visual.explorationRadius, 'Parker perihelion must clear Sun surface');
  assert.ok(parkerPropMin > 24.0, 'Parker perihelion must clear proportional Sun radius');

  // Monotonic across solar system + interstellar space
  for (const mode of ['exploration', 'proportional'] as const) {
    let prev = mapAuRadiusToScene(0.04, mode);
    for (const r of [0.387, 1.0, 5.2, 9.5, 30.1, 67.8, 140, 175]) {
      const next = mapAuRadiusToScene(r, mode);
      assert.ok(next > prev, `Non-monotonic radius mapping at ${r} AU (${mode})`);
      prev = next;
    }
    assert.ok(prev < (mode === 'proportional' ? 520 : 320));
  }

  const outScene = {x: 0, y: 0, z: 0};
  const dec2026Days = dateToElapsedDays(Date.UTC(2026, 11, 15, 0, 0, 0));
  const v1Tel = computeSpacecraftTelemetry('voyager_1', dec2026Days);
  assert.equal(v1Tel.isLaunched, true);
  assert.ok(v1Tel.distanceFromSunAU > 160);
  assert.ok(v1Tel.distanceFromEarthAU > 158);
  assert.ok(v1Tel.lightTimeFromEarthSeconds > 20 * 3600);

  const v1State = computeSpacecraftState('voyager_1', dateToJulianDate(Date.UTC(2026, 11, 15, 0, 0, 0)));
  mapHeliocentricAuToScene(v1State.positionAU!, 'exploration', outScene);
  assert.ok(Number.isFinite(outScene.x) && Number.isFinite(outScene.y) && Number.isFinite(outScene.z));

  const traj = sampleSpacecraftTrajectoryScene(
    'new_horizons',
    dateToJulianDate(Date.UTC(2026, 11, 15, 0, 0, 0)),
    'exploration',
  );
  assert.ok(traj.pastPoints.length > 20);
  assert.ok(traj.futurePoints.length >= 2);
});
