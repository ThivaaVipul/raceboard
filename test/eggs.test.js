import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/eggs.js';
import { isChase, readChase } from '../src/chase.js';
import { CRIES, cry } from '../src/cries.js';
import { seeded } from '../src/daily.js';
import { PACKS } from '../src/texts.js';

const text = Object.values(PACKS).map(p => p.texts.join(' ')).join(' ') + ' ';
const all = text.repeat(4);
export function trip(slips, seed) { // somebody who gets this part of all letters wrong
  const random = seeded(seed), t = E.createTrip(all); let i = 0;
  while (E.left(t) > 0 && i < all.length - 200) { if (random() < slips) E.slip(t, false); if (E.left(t) <= 0) break; i++; E.arrive(t, i, all); } return { t, i };
}
const mean = (slips, f) => Array.from({ length: 200 }, (_, n) => f(trip(slips, `trip ${n}`))).reduce((a, b) => a + b, 0) / 200;
test('one more tray at every shop, six at most, and a slip takes one egg from each', () => {
  const t = E.createTrip(all); assert.equal(t.eggs, 6);
  for (let n = 1; n < 12; n++) { assert.equal(t.eggs, Math.min(n, 6) * 6); const got = E.arrive(t, t.stop, all); assert.ok(got.full && got.eggs === Math.min(n, 6) * 6); }
  assert.equal(E.slip(t, false), 6); assert.equal(t.eggs, 30); assert.equal(E.slip(t, true), 0, 'the same letter again is free'); assert.equal(E.left(t), 12);
  const got = E.arrive(t, t.stop, all); assert.ok(!got.full); assert.equal(got.eggs, 30); assert.equal(t.eggs, 36);
});
test('eighteen broken eggs end the trip, and only eggs in a shop count', () => {
  const t = E.createTrip(all); for (let n = 0; n < 6; n++) assert.equal(E.slip(t, false), 1); assert.equal(E.slip(t, false), 0, 'an empty tray has nothing to lose');
  assert.equal(E.arrive(t, t.stop - 1, all), null, 'not there yet'); assert.equal(E.arrive(t, t.stop, all).eggs, 0); for (let n = 0; n < 5; n++) E.slip(t, false); assert.equal(t.broken, 16); assert.ok(E.risky(t));
  E.slip(t, false); assert.equal(E.left(t), 0); assert.equal(E.arrive(t, t.stop, all), null); assert.equal(t.delivered, 0); assert.equal(E.slip(t, false), 0);
});
test('shops stand between two words, never too close', () => {
  for (const p of Object.values(PACKS)) { const s = p.texts.join(' ') + ' ', t = E.createTrip(s); let from = 0; for (let n = 0; n < 30; n++) { assert.equal(s[t.stop - 1], ' '); assert.ok(t.stop - from >= (n ? 34 : 22) && t.stop - from < 60, String(t.stop - from)); from = t.stop; E.arrive(t, t.stop, s); } }
});
test('careful beats fast: fewer slips always carry more, and every trip ends', () => {
  const eggs = [0.08, 0.05, 0.03, 0.02, 0.01].map(p => mean(p, x => x.t.delivered)); for (let i = 1; i < eggs.length; i++) assert.ok(eggs[i] > eggs[i - 1] * 1.3, eggs.join(' '));
  assert.ok(mean(0.05, x => x.i) > 80); assert.ok(mean(0.02, x => x.i) < 420); assert.ok(mean(0.01, x => x.i) < 800);
});
test('the best trip is kept, and old saves without one work', () => {
  const s = {}; E.firstEggs(s); assert.deepEqual(s.eggs, { best: 0, shops: 0, full: 0, runs: 0 }); const t = { delivered: 27, bill: [{ full: true }, { full: false }, { full: false }] };
  assert.deepEqual(E.keepEggs(s, t), { before: 0, best: true }); assert.deepEqual(E.keepEggs(s, { delivered: 6, bill: [{ full: true }] }), { before: 27, best: false }); assert.deepEqual(s.eggs, { best: 27, shops: 3, full: 2, runs: 2 });
  const odd = { eggs: { best: 'x', runs: null } }; E.firstEggs(odd); assert.equal(odd.eggs.best, 0);
});
test('a challenge survives its link and is never mistaken for a chase', () => {
  const o = { name: "Nimal's (1)", color: 3, look: [1, 0, 2, 5], eggs: 1234, place: 6 }, hash = E.makeEggs(o); assert.deepEqual(E.readEggs(hash), o); assert.ok(E.isEggs(hash) && !isChase(hash)); assert.equal(readChase(hash), null);
  for (const bad of ['', '#eggs-', hash.slice(0, -1), hash + 'x', '#eggs-A.AAAAAAz', hash.replace('eggs', 'chase').replace('z', '')]) assert.equal(E.readEggs(bad), null, bad);
});
test('the hen and the egg can be heard and end in silence', () => {
  for (const [who, long] of [['cross', 0.72], ['bok', 0.24], ['egg', 0.15]]) { const w = cry(24000, CRIES[who]); assert.ok(Math.abs(w.length / 24000 - long - 0.1) < 0.01, who); assert.ok(w.every(v => Math.abs(v) <= 1)); assert.ok(Math.max(...w.map(Math.abs)) > 0.9); assert.ok(w.slice(-300).every(v => Math.abs(v) < 0.06), who); }
});
