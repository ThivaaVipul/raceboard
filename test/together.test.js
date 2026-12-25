import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/together.js';
import * as R from '../src/rooms.js';
import { PACKS } from '../src/texts.js';

const wire = x => JSON.parse(JSON.stringify(x));
test('a chase and everybody\'s speed travel in the starting places, which stay within the database rules', () => {
  const race = wire({ n: 3, text: 'a', grid: T.gridFor([{ uid: 'a', usual: 24.6 }, { uid: 'b' }, { uid: 'c', usual: 390 }, { uid: 'd', usual: 2 }]) });
  assert.ok(Object.values(race.grid).every(x => x >= 0 && x < 160)); assert.ok(T.isChase(race));
  assert.deepEqual(['a', 'b', 'c', 'd'].map(u => T.usualIn(race, u)), [25, null, 300, 10]);
  for (const usual of [10, 100, 200, 299.6]) assert.ok(T.isChase({ grid: T.gridFor([{ uid: 'a', usual }]) }));
  assert.ok(!T.isChase({ grid: R.gridFor('one two three', [{ uid: 'a', usual: 60 }, { uid: 'b', usual: 30 }], true) })); assert.ok(!T.isChase(undefined));
});
test('where a driver is survives the trip, and games that do not know the chase are noticed', () => {
  for (const i of [0, 1, 77, 159, 160, 1200, 2559]) for (const k of [0, 0.2, 0.55, 1]) {
    const p = wire(T.packSpot(i, k)), s = T.unpackSpot(p); assert.ok(p >= 0 && p <= 160); assert.equal(s.i, i); assert.ok(Math.abs(s.k - k) < 0.01); assert.ok(T.knows({ p }));
  }
  assert.ok(T.packSpot(9999, 1) <= 160); for (let p = 0; p < 160; p++) { assert.ok(!T.knows({ p })); assert.ok(T.knows({ p: wire(p + T.TAIL) })); } assert.ok(!T.knows({}));
});
test('whoever lasts longest wins, and gets the most points', () => {
  const race = { n: 1, grid: { a: 1.03, b: 1.04, c: 1.999 } }, p = (uid, s) => ({ uid, race: 1, t: s == null ? undefined : T.toTime(s) }), all = [p('a', 61), p('b', 80), p('c', 20)];
  assert.equal(R.winnerOf(all, race), 'b'); assert.equal(R.winnerOf([all[0], p('b')], race), null);
  assert.deepEqual(all.map(x => R.pointsFor(x.t, all.map(y => y.t))), [7, 10, 5]);
  assert.equal(R.pointsFor(all[2].t, [all[2].t], 2), 5, 'first one out of three: the two who still drive come before'); assert.equal(R.pointsFor(all[0].t, [all[2].t], 1), 7);
  for (const s of [0, 5, 3600, 9999]) { const t = T.toTime(s); assert.ok(t > 0 && t < 3600); } assert.ok(Math.abs(T.lasted(T.toTime(61.25)) - 61.25) < 1e-6);
});
test('everybody gets the same words without an end, and another chase gets others', () => {
  const take = (n, code, pack) => { const w = T.wordsFor({ n, text: PACKS[pack].texts[5] }, code, PACKS); return Array.from({ length: PACKS[pack].texts.length + 20 }, () => w.next().value); };
  for (const pack in PACKS) {
    const a = take(1, 'abcdef', pack); assert.deepEqual(a, take(1, 'abcdef', pack)); assert.equal(a[0], PACKS[pack].texts[5]); assert.ok(a.every(t => PACKS[pack].texts.includes(t)));
    assert.equal(new Set(a.slice(0, PACKS[pack].texts.length)).size, PACKS[pack].texts.length, 'every text once first'); assert.notDeepEqual(a, take(2, 'abcdef', pack)); assert.notDeepEqual(a, take(1, 'abcdeg', pack));
  }
});
