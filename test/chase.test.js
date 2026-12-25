import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOST, GEAR, SLIP, busSpeed, createBus, drive, endless, far, firstChase, isChase, keepChase, lead, makeChase, nearness, nextGoal, readChase, slip, word } from '../src/chase.js';
import { CRIES, cry } from '../src/cries.js';
import { seeded } from '../src/daily.js';
import { driverTimes } from '../src/model.js';

// Somebody typing at `wpm`, slipping on some letters, chased by a bus that expects `usual`. Gives seconds and letters.
export function ride(usual, wpm, slips = 0.03, words = 'a') {
  const random = seeded(words), c = createBus(usual), times = driverTimes(6000, wpm, random); let i = 0, t = 0, inWord = 0;
  while (t < 900) {
    t += 1 / 60;
    while (times[i] <= t) { if (random() < slips) slip(c, false); i++; if (++inWord === 5) { inWord = 0; word(c); } }
    if (drive(c, i, t, 1 / 60) === 'caught') return { t, i, c };
  }
  return { t, i, c };
}
const mean = f => Array.from({ length: 30 }, (_, n) => f(String(n))).reduce((a, b) => a + b, 0) / 30;
test('typing as usual lasts a bit over a minute, at any speed', () => {
  for (const wpm of [15, 26, 40, 70, 110]) { const s = mean(w => ride(wpm, wpm, 0.03, w).t); assert.ok(s > 55 && s < 105, `${wpm}: ${s}`); }
});
test('faster than usual gets further, slower less far, and slips cost', () => {
  const go = (wpm, slips) => mean(w => ride(40, wpm, slips, w).i); assert.ok(go(48, 0.03) > go(40, 0.03) * 1.25); assert.ok(go(32, 0.03) < go(40, 0.03) * 0.75); assert.ok(go(40, 0.08) < go(40, 0.03)); assert.ok(go(40, 0) > go(40, 0.03));
});
test('nobody escapes for ever, and nobody is caught at once', () => {
  assert.ok(ride(40, 80, 0).t < 260); const c = createBus(40); let t = 0; while (drive(c, 0, t, 0.02) !== 'caught') t += 0.02; assert.ok(t > 4 && t < 7, String(t));
});
test('a new driver: the bus follows first, then goes by what it saw', () => {
  const s = mean(w => ride(null, 14, 0.04, w).t); assert.ok(s > 50, String(s));
  const c = createBus(null); for (let t = 0; t < 7.9; t += 0.1) assert.equal(drive(c, Math.floor(t), t, 0.1), ''); assert.equal(c.gear, 0);
  const idle = createBus(null); let t = 0; while (drive(idle, 0, t, 0.05) !== 'caught') t += 0.05; assert.ok(t > 8 && t < 25, String(t));
});
test('gears, slips and boosts', () => {
  const c = createBus(36); assert.equal(Math.round(busSpeed(c)), 27); let ups = 0; for (let t = 0, i = 0; t < GEAR * 2.5; t += 0.05) if (drive(c, i += 0.5, t, 0.05) === 'gear') ups++; assert.equal(ups, 2);
  const d = createBus(36), a = lead(d, 10); slip(d, false); assert.equal(lead(d, 10), a - SLIP); slip(d, true); assert.equal(lead(d, 10), a - SLIP);
  assert.equal(word(d), false); assert.deepEqual([word(d), word(d), word(d), word(d)], [false, false, false, true]); assert.equal(lead(d, 10), a - SLIP + BOOST);
  drive(d, 500, 1, 0.02); assert.equal(nearness(d, 500), 1);
});
test('distance in words, and what comes next', () => { assert.deepEqual([far(0), far(162), far(199), far(200), far(248)], ['0 m', '810 m', '995 m', '1.00 km', '1.24 km']); assert.equal(nextGoal(0, [0]), 100); assert.equal(nextGoal(120, [150, 90]), 150); assert.equal(nextGoal(150, [150]), 200); });
test('the words do not run out, and new ones come first', () => {
  const g = endless(['a', 'b', 'c'], ['b'], seeded('x')), got = Array.from({ length: 9 }, () => g.next().value); assert.equal(got[2], 'b'); for (let n = 0; n < 9; n += 3) assert.deepEqual(got.slice(n, n + 3).sort(), ['a', 'b', 'c']);
});
test('every town keeps its own best, and an old one goes to Colombo', () => {
  const s = { chase: { best: { ella: 'x', galle: 30 } } }; firstChase(s); assert.deepEqual(s.chase, { best: { galle: 30 }, runs: 0 }); assert.deepEqual(keepChase(s, 'ella', 120), { before: 0, best: true }); assert.deepEqual(keepChase(s, 'ella', 90), { before: 120, best: false }); assert.deepEqual(s.chase, { best: { galle: 30, ella: 120 }, runs: 2 });
  for (const [had, best] of [[undefined, {}], [{ best: 0, runs: 0 }, {}], [{ best: 162, runs: 4 }, { colombo: 162 }], [{ best: null }, {}]]) { const o = { chase: had }; firstChase(o); assert.deepEqual(o.chase.best, best); }
});
test('a challenge link comes back whole, or not at all', () => {
  const d = { name: 'Nimal K.', color: 3, look: [1, 0, 5, 2], letters: 248, place: 6 }, h = makeChase(d); assert.ok(isChase(h)); assert.deepEqual(readChase(h), d); assert.deepEqual(readChase(makeChase({ ...d, name: 'செல்வி' })).name, 'செல்வி');
  assert.equal(readChase('#chase-Nimal.AAAABBz').place, 0); for (let place = 0; place < 8; place++) for (let color = 0; color < 5; color++) { const b = readChase(makeChase({ ...d, place, color })); assert.deepEqual([b.place, b.color], [place, color]); }
  for (const bad of [h.slice(0, -1), h.slice(0, -3) + 'z', '#chase-', '#chase-%E0.AAAAABz', '#chase-a.AAAAAAz']) assert.equal(readChase(bad), null, bad);
});
test('every town has a chaser with all it needs', async () => {
  globalThis.Path2D ||= class {}; const { CHASERS } = await import('../src/chasers.js'), { ALL } = await import('../src/places.js'); assert.deepEqual(Object.keys(CHASERS).sort(), [...ALL].sort()); assert.equal(ALL.length, 8); assert.equal(ALL[0], 'colombo');   // links hold the number
  for (const [k, w] of Object.entries(CHASERS)) { assert.equal(typeof w.draw, 'function', k); assert.ok(w.name && w.icon && w.long > 0 && w.shake >= 0 && w.mouth.length === 2 && w.calls.length > 2 && w.got && w.bye, k); }
});
test('the animals sound like themselves: length, pitch and an end', () => {
  const RATE = 24000; for (const [who, lo, hi, long] of [['dogs', 280, 600, 0.38], ['pony', 380, 1300, 1.25], ['elephant', 280, 620, 1], ['deer', 700, 1450, 0.17]]) {
    const w = cry(RATE, CRIES[who]); assert.ok(Math.abs(w.length / RATE - long - 0.1) < 0.01, who); assert.ok(w.every(v => Math.abs(v) <= 1), who); assert.ok(w.slice(-600).every(v => Math.abs(v) < 0.06), `${who} must stop`);
    const from = Math.floor(RATE * Math.min(0.05, long * 0.3)), n = 1200, win = w.slice(from, from + n); let best = 0, lag = 0; for (let l = Math.floor(RATE / 1600); l < RATE / 200; l++) { let s = 0; for (let i = 0; i + l < n; i++) s += win[i] * win[i + l]; if (s / (n - l) > best * 1.12) { best = s / (n - l); lag = l; } } const f = RATE / lag; assert.ok(f > lo * 0.9 && f < hi * 1.1, `${who} ${f}`);
  }
});
