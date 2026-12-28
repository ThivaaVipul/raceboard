import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST, START, TOP, WIDE, balance, createRide, drop, firstWheels, keepRide, lean, leanFor, near, rise, typed } from '../src/wheels.js';
import { createRun, press } from '../src/model.js';

test('twenty clean letters lift it, and every one after that leans it further', () => {
  assert.equal(leanFor(START - 1), 0); assert.ok(Math.abs(leanFor(START) - FIRST) < 1e-9);
  for (let n = START; n < 400; n++) { assert.ok(leanFor(n + 1) > leanFor(n)); assert.ok(leanFor(n) < TOP); }
  assert.ok(leanFor(START + 30, TOP / 3) < leanFor(START) * 1.0001, 'with eggs on the roof it stays low');
});
test('a slip brings it down, and only clean letters count', () => {
  const run = createRun('abcdefghijklmnopqrstuvwxyz abcdefghijklmnopqrstuvwxyz'), ride = createRide(); let ups = 0;
  for (const ch of run.text.slice(0, 25)) { press(run, ch, 1); if (typed(ride, run.streak)) ups++; }
  assert.equal(ups, 1); assert.equal(ride.letters, 5);
  press(run, 'q', 1); assert.equal(run.streak, 0); assert.equal(drop(ride), 5); assert.equal(drop(ride), 0); assert.equal(ride.up, false);
  for (const ch of run.text.slice(25)) { press(run, ch, 1); if (typed(ride, run.streak)) ups++; }
  assert.equal(ups, 2); assert.equal(ride.best, 27 - START > 5 ? 7 : 5); assert.equal(ride.rides, 2);
});
test('it swings up, stays up, and after a slip it falls and bounces to rest', () => {
  for (const fps of [20, 60, 120]) {
    const ride = createRide(), dt = 1 / fps; let high = 0, hits = []; typed(ride, 40);
    for (let t = 0; t < 2; t += dt) { assert.equal(balance(ride, 40, dt), 0); high = Math.max(high, ride.a); }
    assert.ok(high > leanFor(40) * 1.02 && high < leanFor(40) * 1.6, `${fps}: ${high}`); assert.ok(Math.abs(ride.a - leanFor(40)) < 0.02);
    drop(ride); for (let t = 0; t < 3; t += dt) { const hit = balance(ride, 0, dt); if (hit) hits.push(hit); assert.ok(ride.a >= 0); }
    assert.equal(ride.a, 0); assert.equal(ride.v, 0); assert.ok(hits.length >= 1 && hits.length < 5, `${fps}: ${hits}`); for (let i = 1; i < hits.length; i++) assert.ok(hits[i] < hits[i - 1]);
  }
});
test('after the finish it comes down without a bang, and with less motion it does not swing', () => {
  const a = createRide(); typed(a, 60); for (let i = 0; i < 90; i++) balance(a, 60, 1 / 60); drop(a); for (let i = 0; i < 240; i++) assert.equal(balance(a, 0, 1 / 60, { gently: true }), 0); assert.equal(a.a, 0);
  const b = createRide(); typed(b, 60); for (let i = 0; i < 90; i++) { balance(b, 60, 1 / 60, { calm: true }); assert.ok(b.a <= leanFor(60)); } assert.equal(lean(b, true), b.a);
});
test('the near side rises, the far wheel stays on the road, and nothing sinks into it', () => {
  for (const a of [0, 0.2, FIRST, TOP]) {
    assert.equal(rise(a, -34, 0, 0), 0 * a); assert.ok(rise(a, -34, 0) <= 0 && rise(a, 43, 0) <= 0); assert.ok(rise(a, -34, 0) <= rise(a, 43, 0));
    const [, b, , d, , f] = near(a); for (const x of [-60, -34, 0, 43]) for (const y of [-90, -40, 0]) assert.ok(Math.abs(b * x + d * y + f - rise(a, x, y, WIDE)) < 1e-9);
  }
});
test('the longest ride is kept', () => {
  const saved = {}; firstWheels(saved); assert.deepEqual(saved.wheels, { best: 0, rides: 0 }); assert.equal(keepRide(saved, createRide()), null);
  const ride = createRide(); typed(ride, 50); assert.deepEqual(keepRide(saved, ride), { letters: 30, before: 0, best: true }); assert.equal(keepRide(saved, ride), null, 'counted once');
  const short = createRide(); typed(short, 25); assert.deepEqual(keepRide(saved, short), { letters: 5, before: 30, best: false }); assert.deepEqual(saved.wheels, { best: 30, rides: 2 });
  const odd = { wheels: { best: 'x', rides: -4 } }; firstWheels(odd); assert.deepEqual(odd.wheels, { best: 0, rides: 0 });
});
