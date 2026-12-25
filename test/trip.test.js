import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL, LIST, PLACES } from '../src/places.js';
import { fingerprint } from '../src/model.js';
import { makeDare, readDare } from '../src/dare.js';
import { driverTimes } from '../src/model.js';
import { BOOK, GOLD, ROUTE, STAMP, TEXTS, baseOf, finishLeg, firstTrip, golds, isOpen, newTrip, nextLeg, paceOf, stamps, textFor, tripRivals } from '../src/trip.js';

const fresh = (x = {}) => { const s = { ...x }; firstTrip(s); return s; };
test('the route goes from Colombo to Jaffna through every place there is, once', () => {
  assert.equal(ROUTE[0].place, 'colombo'); assert.equal(ROUTE.at(-1).place, 'jaffna'); assert.deepEqual(ROUTE.map(r => r.place).sort(), [...ALL].sort()); assert.equal(ALL.length, 8); assert.ok(LIST.every(p => PLACES[p]));
});
test('texts are short, plain, all different, and never the same twice running', () => {
  const all = Object.values(BOOK).flatMap(p => p.texts); assert.equal(new Set(all.map(t => fingerprint(t) % 2 ** 24)).size, all.length);
  for (const { place } of ROUTE) for (const pack of ['english', 'tanglish', 'singlish']) { const list = TEXTS[place][pack]; assert.equal(list.length, 2); for (const t of list) { assert.match(t, /^[a-z]+( [a-z]+)*$/); assert.ok(t.length >= 60 && t.length <= 90, t); } }
  const seen = []; for (let i = 0; i < 6; i++) { const t = textFor('english', 2, seen); assert.notEqual(t, seen.at(-1)); seen.push(t); }
});
test('a town opens when the one before it is stamped', () => {
  const s = fresh(); assert.equal(nextLeg(s.trip), 0); assert.ok(isOpen(s.trip, 0)); assert.ok(!isOpen(s.trip, 1));
  let r = finishLeg(s, 0, 3); assert.deepEqual([r.now, r.better, nextLeg(s.trip), s.trip.tries[0]], [0, false, 0, 1]);
  r = finishLeg(s, 0, 2); assert.deepEqual([r.now, r.better, nextLeg(s.trip), s.trip.tries[0]], [STAMP, true, 1, 0]);
  r = finishLeg(s, 0, 1); assert.deepEqual([r.now, r.had, r.better, r.opened], [GOLD, STAMP, true, false]); r = finishLeg(s, 0, 4); assert.equal(s.trip.got[0], GOLD); assert.equal(s.trip.tries[0], 0);
});
test('the end comes once, and a new trip keeps the places', () => {
  const s = fresh(); let ends = 0; for (let i = 0; i < 8; i++) { const r = finishLeg(s, i, 1 + i % 2); assert.ok(r.opened); ends += r.there; } assert.equal(ends, 1); assert.equal(nextLeg(s.trip), null); assert.equal(stamps(s.trip), 8); assert.equal(golds(s.trip), 4);
  assert.equal(finishLeg(s, 7, 1).there, false); s.trip.base = [40, null]; newTrip(s); assert.deepEqual([nextLeg(s.trip), s.trip.base, s.trip.trips, s.toured.length], [0, [null, null], 1, 8]);
});
test('rivals get faster from town to town, and a little slower after every miss', () => {
  const t = fresh().trip, tops = ROUTE.map((_, i) => paceOf(t, i)[0]); assert.ok(tops.every((x, i) => !i || x > tops[i - 1])); assert.ok(tops[0] < 0.85 && tops[7] < 1.2);
  t.tries[7] = 2; assert.ok(paceOf(t, 7)[1] < 1); t.tries[7] = 500; assert.ok(paceOf(t, 7)[2] > 0.6);
  for (let i = 0; i < 8; i++) { const list = tripRivals(t, i, 30, 70); assert.equal(list.length, 3); for (const r of list) { assert.equal(r.times.length, 70); assert.equal(r.time, r.times.at(-1)); assert.ok(r.wpm > 10 && r.wpm < 40); } }
  assert.ok(tripRivals(t, 0, 1, 70).every(r => r.wpm >= 6));
});
test('rivals keep to the speed you had when you set off, once it is known', () => {
  const t = fresh().trip; assert.equal(baseOf(t, true, 26, 0), 26); assert.equal(baseOf(t, true, 31, 2), 31); assert.equal(baseOf(t, true, 33.33, 3), 33.3); assert.equal(baseOf(t, true, 50, 5), 33.3); assert.equal(baseOf(t, false, 60, 5), 60);
});
test('odd memory starts a clean trip', () => {
  for (const trip of [undefined, null, 'x', 3, {}, { got: 'x', tries: 5, base: {} }, { got: [9, -1, 1.5, null, 'a'], tries: [-3, 'x', 1.5], base: [-1, 'x'] }]) { const s = fresh({ trip, toured: 7 }); assert.deepEqual(s.trip, { got: Array(8).fill(0), tries: Array(8).fill(0), base: [null, null], trips: 0 }); assert.deepEqual(s.toured, []); }
  assert.deepEqual(fresh({ trip: { got: [2, 1] }, toured: ['ella', 'mars'] }).toured, ['colombo', 'galle', 'ella']);
});
test('a run on the road trip can be sent as a challenge', () => {
  for (const [pack, list] of Object.entries(TEXTS.ella)) { const at = driverTimes(list[0].length, 40), d = readDare(makeDare({ name: 'Nila', color: 1, place: 0, touch: true, text: list[0], at }), BOOK); assert.deepEqual([d.text, d.pack], [list[0], pack]); }
});
