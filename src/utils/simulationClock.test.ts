import test from 'node:test';
import assert from 'node:assert/strict';
import {SimulationClock} from './simulationClock';

test('Frame pacing never discards elapsed foreground time', () => {
  for (const step of [16, 55, 80, 175, 500, 5000]) {
    const clock = new SimulationClock(0);
    let days = 0;
    for (let ms = step; ms < 5000; ms += step) days += clock.tick(ms) * 12;
    days += clock.tick(5000) * 12;
    assert.ok(Math.abs(days - 60) < 1e-9);
  }
});

test('Clock splits intervals at pause, rate, reverse, visibility and epoch changes', () => {
  const clock = new SimulationClock(100);
  let days = clock.tick(600) * 12;
  clock.tick(2000); // paused
  days += clock.tick(2400) * 12.5;
  days -= clock.tick(2600, true) * 10;
  assert.equal(days, 9);
  assert.equal(clock.tick(3200, true), 0);
  assert.equal(clock.tick(100000), 0);
  assert.equal(clock.tick(100250), 0.25);
  clock.tick(100500); // discard old interval at a jump
  assert.equal(clock.tick(100625), 0.125);
});
