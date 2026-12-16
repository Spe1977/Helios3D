import assert from 'node:assert/strict';
import test from 'node:test';
import {ArcRotateCamera} from '@babylonjs/core/Cameras/arcRotateCamera';
import type {ArcRotateCameraPointersInput} from '@babylonjs/core/Cameras/Inputs/arcRotateCameraPointersInput';
import {NullEngine} from '@babylonjs/core/Engines/nullEngine';
import {Vector3} from '@babylonjs/core/Maths/math.vector';
import {Scene} from '@babylonjs/core/scene';
import {configureCameraInputs} from '../engine/solarSystemScene';

test('Babylon leaves pinch and wheel zoom to the viewport while retaining pointer pan', (t) => {
  const engine = new NullEngine();
  t.after(() => engine.dispose());
  const camera = new ArcRotateCamera('test', 0, 1, 115, Vector3.Zero(), new Scene(engine));
  configureCameraInputs(camera);
  const input = camera.inputs.attached.pointers as ArcRotateCameraPointersInput;
  input.onMultiTouch(null, null, 1600, 6400, null, null);
  assert.equal(camera.movement.zoomAccumulatedPixels, 0);
  assert.equal(camera.inputs.attached.mousewheel, undefined);
  assert.equal(input.multiTouchPanning, true);
});
