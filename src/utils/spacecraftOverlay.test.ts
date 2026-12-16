import assert from 'node:assert/strict';
import test, {type TestContext} from 'node:test';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {Scene} from '@babylonjs/core/scene';
import {HISTORIC_SPACECRAFT, SPACECRAFT_TRAJECTORY_SPECS} from '../data/spacecraftData';
import {SpacecraftOverlayController} from '../engine/spacecraftOverlay';
import {SIMULATION_EPOCH_JD} from './ephemerisMath';
import {sampleSpacecraftTrajectoryScene} from './spacecraftMath';

function createOverlay(t: TestContext, jd: number) {
  const engine = new NullEngine();
  t.after(() => engine.dispose());
  const scene = new Scene(engine);
  const overlay = new SpacecraftOverlayController(scene);
  overlay.setVisible(true, jd, 'exploration');
  return {scene, overlay};
}

for (const {id, launchJd} of HISTORIC_SPACECRAFT) {
  test(`${id} trajectory follows launch, rewind and relaunch`, (t) => {
    const {scene, overlay} = createOverlay(t, launchJd - 1);
    overlay.setSelected(id);
    let launched = false;
    for (const offset of [-1, 0, 1, -0.5, 0.5]) {
      const transition = overlay.updateForEpoch(launchJd + offset, 'exploration', Vector3.Zero());
      assert.equal(transition, launched !== (offset >= 0) ? id : null);
      launched = offset >= 0;
      assert.equal(overlay.getProbeWorldPositionInto(id, Vector3.Zero()), launched);
      assert.equal(!!scene.getMeshByName(`spacecraftPast_${id}`)?.isVisible, launched);
    }
  });
}

test('Launch of a different probe leaves the selected camera target alone', (t) => {
  const {launchJd} = HISTORIC_SPACECRAFT.find(({id}) => id === 'new_horizons')!;
  const {overlay} = createOverlay(t, launchJd - 1);
  overlay.setSelected('voyager_1');
  assert.equal(overlay.updateForEpoch(launchJd, 'exploration', Vector3.Zero()), null);
});

test('Playback from the last flyby keeps the encounter point on the past trajectory', (t) => {
  const id = 'new_horizons';
  const spec = SPACECRAFT_TRAJECTORY_SPECS[id];
  assert.equal(spec.kind, 'outward');
  const flybyJd = spec.nodes.at(-1)!.jd;
  const {scene, overlay} = createOverlay(t, flybyJd);
  const encounter = Vector3.Zero();
  assert.ok(overlay.getProbeWorldPositionInto(id, encounter));
  overlay.updateForEpoch(flybyJd + 1, 'exploration', Vector3.Zero());
  const vertices = scene.getMeshByName(`spacecraftPast_${id}`)?.getVerticesData('position');
  assert.ok(vertices);
  assert.ok(vertices.some((_, i) => i % 3 === 0 &&
    Vector3.Distance(Vector3.FromArray(vertices, i), encounter) < 0.00005));
});

test('Outward lines meet their marker across short and long jumps, rewinds and scale changes', (t) => {
  const {scene, overlay} = createOverlay(t, SIMULATION_EPOCH_JD);
  const marker = Vector3.Zero();
  for (const scale of ['exploration', 'proportional'] as const) {
    for (const offset of [2, 0, -6000, 1000]) {
      overlay.updateForEpoch(SIMULATION_EPOCH_JD + offset, scale, Vector3.Zero());
      for (const id of ['voyager_1', 'voyager_2', 'new_horizons'] as const) {
        assert.ok(overlay.getProbeWorldPositionInto(id, marker));
        for (const direction of ['Past', 'Future']) {
          const vertices = scene.getMeshByName(`spacecraft${direction}_${id}`)?.getVerticesData('position');
          assert.ok(vertices);
          const point = Vector3.FromArray(vertices, direction === 'Past' ? vertices.length - 3 : 0);
          // Babylon stores mesh coordinates as float32.
          assert.ok(Vector3.Distance(point, marker) < 0.00005, `${id} ${direction} ${scale} ${offset}`);
        }
      }
    }
  }
});

test('Parker orbit switches to the correct phase in either direction', (t) => {
  const id = 'parker_solar_probe';
  const spec = SPACECRAFT_TRAJECTORY_SPECS[id];
  assert.equal(spec.kind, 'kepler_phases');
  const {scene, overlay} = createOverlay(t, spec.phases[0].startJd);
  for (const {startJd} of spec.phases.slice(1)) {
    for (const jd of [startJd - 0.25, startJd, startJd - 0.25]) {
      overlay.updateForEpoch(jd, 'exploration', Vector3.Zero());
      const positions = scene.getMeshByName(`spacecraftPast_${id}`)?.getVerticesData('position');
      assert.ok(positions);
      const {x, y, z} = sampleSpacecraftTrajectoryScene(id, jd, 'exploration').pastPoints[0];
      assert.ok(Vector3.FromArray(positions).equalsWithEpsilon(new Vector3(x, y, z), 0.00001), `JD ${jd}`);
    }
  }
});

test('Ordinary frames reuse line meshes and disposal releases all overlay resources', (t) => {
  const {scene, overlay} = createOverlay(t, SIMULATION_EPOCH_JD);
  const meshes = scene.meshes.map((mesh) => mesh.uniqueId);
  for (let frame = 0; frame < 10; frame++) {
    overlay.updateForEpoch(SIMULATION_EPOCH_JD + frame / 100, 'exploration', Vector3.Zero());
  }
  assert.deepEqual(scene.meshes.map((mesh) => mesh.uniqueId), meshes);
  overlay.setVisible(false, SIMULATION_EPOCH_JD, 'exploration');
  overlay.setVisible(true, SIMULATION_EPOCH_JD, 'proportional');
  overlay.dispose();
  assert.equal(scene.meshes.length, 0);
  assert.equal(scene.transformNodes.length, 0);
  assert.equal(scene.geometries.length, 0);
  assert.equal(scene.materials.length, 0);
});
