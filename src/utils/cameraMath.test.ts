import test from 'node:test';
import assert from 'node:assert/strict';
import {SOLAR_SYSTEM_BODIES, BODY_BY_ID} from '../data/solarSystemData';
import {getVisualRadius} from './astronomyMath';
import {
  applyZoomStep,
  computeAdaptiveControlSensitivities,
  computeAdaptiveLockApproachRadius,
  computeAdaptiveNearClip,
  computeCameraLimits,
  computeFocusFrame,
  computePinchZoomRadius,
  computeWheelZoomRadius,
  deOverlapProjectedLabels,
  intersectRayEclipticPlane,
  isMultiTouchTapSuppressed,
  pickNearestBodyToCursor,
  resolveZoomTarget,
  stepCatalogBodyId,
  type ScreenBodyCandidate,
} from './cameraMath';

test('Camera Limits — every one of the 27 celestial bodies gets safe non-clipping zoom bounds in both scale modes', () => {
  for (const mode of ['exploration', 'proportional'] as const) {
    for (const body of SOLAR_SYSTEM_BODIES) {
      const limits = computeCameraLimits(body, mode);
      const r = getVisualRadius(body, mode);

      assert.ok(
        limits.lowerRadiusLimit > r,
        `${body.id} lowerRadiusLimit (${limits.lowerRadiusLimit}) must exceed radius (${r}) in ${mode}`,
      );
      assert.ok(
        limits.upperRadiusLimit > limits.lowerRadiusLimit * 4,
        `${body.id} upperRadiusLimit must give wide zoom range in ${mode}`,
      );
    }

    // Tiny moons & KBOs can be zoomed much closer than giant planets or Sun
    const phobosLimits = computeCameraLimits(BODY_BY_ID.get('phobos')!, mode);
    const arrokothLimits = computeCameraLimits(BODY_BY_ID.get('arrokoth')!, mode);
    const sunLimits = computeCameraLimits(BODY_BY_ID.get('sun')!, mode);
    assert.ok(phobosLimits.lowerRadiusLimit < 1.0);
    assert.ok(arrokothLimits.lowerRadiusLimit < 1.0);
    assert.ok(sunLimits.lowerRadiusLimit > 6.5);
  }
});

test('Focus Frame — frames sunlit three-quarter day side for non-star worlds and adds clearance for ringed bodies', () => {
  const saturn = BODY_BY_ID.get('saturn')!;
  const jupiter = BODY_BY_ID.get('jupiter')!;
  const sun = BODY_BY_ID.get('sun')!;

  const saturnFrame = computeFocusFrame(saturn, {x: 40, y: 0, z: 30}, 'exploration');
  const sunFrame = computeFocusFrame(sun, {x: 0, y: 0, z: 0}, 'exploration');
  const jupiterFrame = computeFocusFrame(jupiter, {x: -35, y: 0, z: 12}, 'exploration');

  assert.ok(saturnFrame.desiredAlpha !== null && Number.isFinite(saturnFrame.desiredAlpha));
  assert.ok(jupiterFrame.desiredAlpha !== null && Number.isFinite(jupiterFrame.desiredAlpha));
  assert.equal(sunFrame.desiredAlpha, null);

  // Ringed Saturn gets generous zoom radius relative to its body radius
  const saturnLimits = computeCameraLimits(saturn, 'exploration');
  assert.ok(saturnFrame.desiredRadius > saturnLimits.lowerRadiusLimit * 2.5);
  assert.ok(saturnFrame.desiredRadius < saturnLimits.upperRadiusLimit);

  // Every body produces finite focus coordinates within its camera limits
  for (const mode of ['exploration', 'proportional'] as const) {
    for (const body of SOLAR_SYSTEM_BODIES) {
      const limits = computeCameraLimits(body, mode);
      const frame = computeFocusFrame(body, {x: 20, y: 1, z: -15}, mode);
      assert.ok(frame.desiredRadius >= limits.lowerRadiusLimit);
      assert.ok(frame.desiredRadius <= limits.upperRadiusLimit);
      assert.ok(frame.desiredBeta > 0.5 && frame.desiredBeta < Math.PI / 2);
    }
  }
});

test('Cursor Picking — identifies any celestial body under or near cursor and returns null in empty space', () => {
  const candidates: ScreenBodyCandidate[] = [
    {id: 'sun', x: 720, y: 450, screenRadiusPx: 36, depth: 0.5},
    {id: 'jupiter', x: 1020, y: 420, screenRadiusPx: 22, depth: 0.45},
    {id: 'saturn', x: 650, y: 290, screenRadiusPx: 20, depth: 0.52},
    {id: 'pluto', x: 1180, y: 240, screenRadiusPx: 3, depth: 0.8},
    {id: 'europa', x: 1045, y: 425, screenRadiusPx: 4, depth: 0.44},
  ];

  // Direct hits on Jupiter, Saturn, tiny Pluto, and Sun
  assert.equal(pickNearestBodyToCursor(candidates, 1020, 420), 'jupiter');
  assert.equal(pickNearestBodyToCursor(candidates, 654, 295), 'saturn');
  assert.equal(pickNearestBodyToCursor(candidates, 1192, 248), 'pluto');
  assert.equal(pickNearestBodyToCursor(candidates, 725, 452), 'sun');

  // Moon right beside Jupiter can be targeted cleanly when cursor is over it
  assert.equal(pickNearestBodyToCursor(candidates, 1046, 425), 'europa');

  // Empty space returns null
  assert.equal(pickNearestBodyToCursor(candidates, 200, 150), null);
});

test('Multi-Body Zoom Target — zooming IN over any planet/moon/dwarf locks onto that body instead of Sun', () => {
  // Overview: hovering Jupiter and zooming IN locks directly onto Jupiter
  const lockJupiter = resolveZoomTarget({
    selectedBodyId: null,
    currentZoomTargetId: null,
    hoveredBodyId: 'jupiter',
    isZoomingIn: true,
    currentCameraRadius: 115,
    overviewReleaseRadius: 130,
  });
  assert.equal(lockJupiter.activeTargetBodyId, 'jupiter');
  assert.equal(lockJupiter.targetChanged, true);

  // Continuing to zoom IN near Jupiter keeps target locked even if cursor slips slightly off
  const stayJupiter = resolveZoomTarget({
    selectedBodyId: null,
    currentZoomTargetId: 'jupiter',
    hoveredBodyId: null,
    isZoomingIn: true,
    currentCameraRadius: 42,
    overviewReleaseRadius: 130,
  });
  assert.equal(stayJupiter.activeTargetBodyId, 'jupiter');
  assert.equal(stayJupiter.targetChanged, false);

  // Moving cursor to Saturn and zooming IN switches zoom target cleanly to Saturn
  const switchSaturn = resolveZoomTarget({
    selectedBodyId: null,
    currentZoomTargetId: 'jupiter',
    hoveredBodyId: 'saturn',
    isZoomingIn: true,
    currentCameraRadius: 75,
    overviewReleaseRadius: 130,
  });
  assert.equal(switchSaturn.activeTargetBodyId, 'saturn');
  assert.equal(switchSaturn.targetChanged, true);

  // Zooming all the way OUT in overview releases back to system view (null)
  const releaseOverview = resolveZoomTarget({
    selectedBodyId: null,
    currentZoomTargetId: 'saturn',
    hoveredBodyId: null,
    isZoomingIn: false,
    currentCameraRadius: 135,
    overviewReleaseRadius: 130,
  });
  assert.equal(releaseOverview.activeTargetBodyId, null);
  assert.equal(releaseOverview.targetChanged, true);
});

test('Multi-Body Zoom Target — selected body stays locked up close, and far-out hover lets user zoom to another body', () => {
  // Close-up on Mars: stays locked on Mars even when hovering empty space or zooming out slightly
  const stayMars = resolveZoomTarget({
    selectedBodyId: 'mars',
    currentZoomTargetId: 'mars',
    hoveredBodyId: 'phobos',
    isZoomingIn: true,
    currentCameraRadius: 8,
    overviewReleaseRadius: 130,
  });
  assert.equal(stayMars.activeTargetBodyId, 'mars');

  // Zoomed far out while Mars inspector is still open: hovering Neptune and zooming IN targets Neptune
  const hopToNeptune = resolveZoomTarget({
    selectedBodyId: 'mars',
    currentZoomTargetId: 'mars',
    hoveredBodyId: 'neptune',
    isZoomingIn: true,
    currentCameraRadius: 95,
    overviewReleaseRadius: 130,
  });
  assert.equal(hopToNeptune.activeTargetBodyId, 'neptune');
  assert.equal(hopToNeptune.targetChanged, true);
});

test('Zoom Steps — applyZoomStep moves smoothly in/out and strictly respects dynamic body limits', () => {
  const limits = computeCameraLimits(BODY_BY_ID.get('earth')!, 'exploration');

  const closer = applyZoomStep(20, 'in', limits);
  const farther = applyZoomStep(20, 'out', limits);
  assert.ok(closer < 20 && closer >= limits.lowerRadiusLimit);
  assert.ok(farther > 20 && farther <= limits.upperRadiusLimit);

  // Repeated zoom-in converges cleanly to lowerRadiusLimit without ever breaching it
  let r = 80;
  for (let i = 0; i < 40; i++) {
    r = applyZoomStep(r, 'in', limits);
  }
  assert.equal(r, limits.lowerRadiusLimit);

  // Repeated zoom-out converges cleanly to upperRadiusLimit without ever breaching it
  for (let i = 0; i < 60; i++) {
    r = applyZoomStep(r, 'out', limits);
  }
  assert.equal(r, limits.upperRadiusLimit);

  // NaN / negative radius safely recovers to valid limit
  const recovered = applyZoomStep(Number.NaN, 'in', limits);
  assert.ok(Number.isFinite(recovered) && recovered >= limits.lowerRadiusLimit);
});

test('Label De-Overlap — keeps highest-priority body labels and suppresses nearby colliding labels', () => {
  const placed = deOverlapProjectedLabels([
    {priority: 70, label: {id: 'mercury', x: 705, y: 405, visible: true, isMoon: false}},
    {priority: 90, label: {id: 'sun', x: 700, y: 400, visible: true, isMoon: false}},
    {priority: 80, label: {id: 'jupiter', x: 960, y: 380, visible: true, isMoon: false}},
    {priority: 100, label: {id: 'io', x: 965, y: 382, visible: true, isMoon: true}},
  ]);

  const ids = placed.map((p) => p.id);
  // Selected moon Io (priority 100) wins over overlapping Jupiter (80); Sun (90) wins over Mercury (70)
  assert.ok(ids.includes('io'));
  assert.ok(!ids.includes('jupiter'));
  assert.ok(ids.includes('sun'));
  assert.ok(!ids.includes('mercury'));
});

test('Cursor Picking Overview Filter — distant moons do not hijack host planets when zoomed far out', () => {
  const candidates: ScreenBodyCandidate[] = [
    {id: 'mars', x: 520, y: 400, screenRadiusPx: 5, depth: 0.72, isMoon: false},
    {id: 'deimos', x: 518, y: 399, screenRadiusPx: 1, depth: 0.71, isMoon: true},
    {id: 'jupiter', x: 880, y: 360, screenRadiusPx: 14, depth: 0.65, isMoon: false},
    {id: 'ganymede', x: 878, y: 360, screenRadiusPx: 2, depth: 0.64, isMoon: true},
  ];

  // In overview (ignoreDistantMoons = true), cursor near Mars/Jupiter strictly picks the host planet
  assert.equal(pickNearestBodyToCursor(candidates, 518, 399, 44, true), 'mars');
  assert.equal(pickNearestBodyToCursor(candidates, 878, 360, 44, true), 'jupiter');

  // When zoomed close (ignoreDistantMoons = false), cursor directly on Deimos/Ganymede can pick the moon
  assert.equal(pickNearestBodyToCursor(candidates, 518, 399, 44, false), 'mars');
  // Slight offset directly over a separated moon picks the moon cleanly
  const closeUpCandidates: ScreenBodyCandidate[] = [
    {id: 'jupiter', x: 700, y: 400, screenRadiusPx: 90, depth: 0.5, isMoon: false},
    {id: 'ganymede', x: 830, y: 405, screenRadiusPx: 12, depth: 0.48, isMoon: true},
  ];
  assert.equal(pickNearestBodyToCursor(closeUpCandidates, 830, 405, 44, false), 'ganymede');
});

test('Wheel Zoom Radius — normalizes pixel/line/page wheel deltas and clamps safely to body limits', () => {
  const saturnLimits = computeCameraLimits(BODY_BY_ID.get('saturn')!, 'exploration');

  // Pixel wheel zoom IN (deltaY < 0, deltaMode = 0) shrinks radius smoothly
  const pixelIn = computeWheelZoomRadius(115, -120, 0, saturnLimits);
  assert.ok(pixelIn < 115 && pixelIn > 80);

  // Pixel wheel zoom OUT (deltaY > 0, deltaMode = 0) increases radius smoothly
  const pixelOut = computeWheelZoomRadius(115, 120, 0, saturnLimits);
  assert.ok(pixelOut > 115 && pixelOut < 155);

  // Line mode (Firefox deltaMode = 1) and page mode (deltaMode = 2) produce bounded steps
  const lineIn = computeWheelZoomRadius(100, -3, 1, saturnLimits);
  const pageIn = computeWheelZoomRadius(100, -1, 2, saturnLimits);
  assert.ok(lineIn < 100 && lineIn >= saturnLimits.lowerRadiusLimit);
  assert.ok(pageIn < 100 && pageIn >= saturnLimits.lowerRadiusLimit);

  // Zero / NaN / extreme deltas stay strictly finite and within [lowerRadiusLimit, upperRadiusLimit]
  assert.equal(computeWheelZoomRadius(50, 0, 0, saturnLimits), 50);
  assert.equal(computeWheelZoomRadius(50, Number.NaN, 0, saturnLimits), 50);
  assert.equal(
    computeWheelZoomRadius(saturnLimits.lowerRadiusLimit + 0.1, -99999, 0, saturnLimits),
    saturnLimits.lowerRadiusLimit,
  );
  assert.equal(
    computeWheelZoomRadius(saturnLimits.upperRadiusLimit - 0.1, 99999, 0, saturnLimits),
    saturnLimits.upperRadiusLimit,
  );
});

test('Ecliptic Plane Intersection — projects empty-space cursor rays accurately and clamps outer bounds', () => {
  // Ray from (0, 60, -80) pointing downward at y = -0.6, z = +0.8 hits y=0 at (0, 0, 0)
  const centerHit = intersectRayEclipticPlane(
    {x: 0, y: 60, z: -80},
    {x: 0, y: -0.6, z: 0.8},
    210,
  );
  assert.ok(centerHit !== null);
  assert.ok(Math.abs(centerHit.x) < 1e-6);
  assert.equal(centerHit.y, 0);
  assert.ok(Math.abs(centerHit.z) < 1e-6);

  // Far off-axis ray gets smoothly clamped to maxRadius
  const farHit = intersectRayEclipticPlane(
    {x: 100, y: 10, z: 0},
    {x: 0.99, y: -0.05, z: 0},
    210,
  );
  assert.ok(farHit !== null);
  assert.ok(Math.abs(Math.hypot(farHit.x, farHit.z) - 210) < 1e-4);

  // Horizontal ray (|dir.y| < 0.02) and upward ray away from plane return null
  assert.equal(
    intersectRayEclipticPlane({x: 0, y: 50, z: -50}, {x: 1, y: 0.005, z: 0}, 210),
    null,
  );
  assert.equal(
    intersectRayEclipticPlane({x: 0, y: 50, z: -50}, {x: 0, y: 0.5, z: 0.86}, 210),
    null,
  );
});

test('Preferred-Parent Moon Picking & Child-Moon Zoom — moons of an inspected planet are easy to tap and zoom into', () => {
  const candidates: ScreenBodyCandidate[] = [
    {id: 'jupiter', x: 700, y: 400, screenRadiusPx: 50, depth: 0.3, isMoon: false, parentId: null},
    {id: 'io', x: 765, y: 405, screenRadiusPx: 6, depth: 0.29, isMoon: true, parentId: 'jupiter'},
    {id: 'phobos', x: 765, y: 405, screenRadiusPx: 2, depth: 0.9, isMoon: true, parentId: 'mars'},
  ];

  // Even when ignoreDistantMoons=true, Io (child of preferredParentId 'jupiter') is cleanly pickable
  assert.equal(pickNearestBodyToCursor(candidates, 768, 408, 46, true, 'jupiter'), 'io');

  // Zooming IN over Io while Jupiter is selected switches zoom smoothly onto Io even at close radius (18)
  const zoomToIo = resolveZoomTarget({
    selectedBodyId: 'jupiter',
    currentZoomTargetId: 'jupiter',
    hoveredBodyId: 'io',
    isZoomingIn: true,
    currentCameraRadius: 18,
    overviewReleaseRadius: 92,
    isChildMoonOfSelected: true,
  });
  assert.equal(zoomToIo.activeTargetBodyId, 'io');
  assert.equal(zoomToIo.targetChanged, true);
});

test('Pinch Zoom, Trackpad Boost & Adaptive Overview Approach — responsive, clamped, and NaN-safe', () => {
  const jupLimits = computeCameraLimits(BODY_BY_ID.get('jupiter')!, 'exploration');

  // Trackpad ctrl-pinch (tiny deltaY = -8) zooms noticeably faster with isPinchWheel=true
  const normalStep = computeWheelZoomRadius(100, -8, 0, jupLimits, false);
  const pinchStep = computeWheelZoomRadius(100, -8, 0, jupLimits, true);
  assert.ok(pinchStep < normalStep, 'Trackpad pinch boost must produce stronger response for small deltas');

  // Native 2-finger mobile touch pinch (scaleRatio < 1 zooms IN, > 1 zooms OUT, extreme clamped)
  const pinchIn = computePinchZoomRadius(60, 0.85, jupLimits);
  const pinchOut = computePinchZoomRadius(60, 1.2, jupLimits);
  assert.ok(pinchIn < 60 && pinchIn >= jupLimits.lowerRadiusLimit);
  assert.ok(pinchOut > 60 && pinchOut <= jupLimits.upperRadiusLimit);
  assert.equal(computePinchZoomRadius(60, Number.NaN, jupLimits), 60);
  assert.ok(computePinchZoomRadius(60, 0.01, jupLimits) >= 60 * 0.72 - 1e-6);

  // Adaptive approach accelerates initial lock-on from far overview without overshooting close focus
  const accelerated = computeAdaptiveLockApproachRadius(115, 16, 98, jupLimits);
  assert.ok(accelerated < 98 && accelerated <= 115 * 0.72 + 1e-6);
  const closeUp = computeAdaptiveLockApproachRadius(20, 16, 17, jupLimits);
  assert.equal(closeUp, 17);
});

test('Adaptive Control Sensitivities — scales panning smoothly with camera radius and tightens close-up precision', () => {
  const closeMoon = computeAdaptiveControlSensitivities(2.5, false);
  const midSystem = computeAdaptiveControlSensitivities(80, false);
  const outerKuiper = computeAdaptiveControlSensitivities(320, false);

  // Higher panningSensibility = finer/slower world-space pan when zoomed close to tiny bodies
  assert.ok(
    closeMoon.panningSensibility > midSystem.panningSensibility &&
      midSystem.panningSensibility > outerKuiper.panningSensibility,
  );
  // Close-up rotation gets gently tightened for micro-inspection
  assert.ok(closeMoon.angularSensibilityX > midSystem.angularSensibilityX);

  // Coarse touch pointers get comfortable swipe responsiveness
  const touchMid = computeAdaptiveControlSensitivities(80, true);
  assert.ok(touchMid.angularSensibilityX < midSystem.angularSensibilityX);

  // NaN / negative camera radius safely falls back to finite bounded values
  const safe = computeAdaptiveControlSensitivities(Number.NaN, false);
  assert.ok(Number.isFinite(safe.panningSensibility) && safe.panningSensibility >= 18);
});

test('Multi-Touch Tap Guard & Circular Body Stepping — prevents post-pinch misfires and wraps cleanly across all 27 bodies', () => {
  // Suppresses stray single-finger lift within 260ms after 2-finger pinch ends
  assert.equal(isMultiTouchTapSuppressed(1120, 1000, 260), true);
  assert.equal(isMultiTouchTapSuppressed(1320, 1000, 260), false);
  assert.equal(isMultiTouchTapSuppressed(1000, 0, 260), false);

  const ids = SOLAR_SYSTEM_BODIES.map((b) => b.id);
  assert.equal(ids.length, 27);
  assert.equal(stepCatalogBodyId(ids, null, 1), ids[0]);
  assert.equal(stepCatalogBodyId(ids, null, -1), ids[ids.length - 1]);
  assert.equal(stepCatalogBodyId(ids, ids[0], 1), ids[1]);
  assert.equal(stepCatalogBodyId(ids, ids[0], -1), ids[ids.length - 1]);
  assert.equal(stepCatalogBodyId(ids, ids[ids.length - 1], 1), ids[0]);
  assert.equal(stepCatalogBodyId([], 'earth', 1), null);
});

test('Adaptive Near Clip — preserves close-up moon clearance and boosts depth-buffer precision at max zoom-out', () => {
  // Close-up moon inspection keeps tight 0.05 near plane
  assert.equal(computeAdaptiveNearClip(1.2), 0.05);
  assert.equal(computeAdaptiveNearClip(8), 0.05);

  // Mid overview and far zoom-out scale near clip monotonically to eliminate Z-fighting
  const overview = computeAdaptiveNearClip(115);
  const farExp = computeAdaptiveNearClip(480);
  const farProp = computeAdaptiveNearClip(680);

  assert.ok(overview > 0.3 && overview < 0.6);
  assert.ok(farExp > overview * 3);
  assert.ok(farProp >= farExp && farProp <= 2.4);

  // Invalid inputs safely fall back to 0.05
  assert.equal(computeAdaptiveNearClip(0), 0.05);
  assert.equal(computeAdaptiveNearClip(-50), 0.05);
  assert.equal(computeAdaptiveNearClip(Number.NaN), 0.05);
});




