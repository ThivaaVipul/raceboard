import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, PLAIN, SLOTS, almost, ask, codeOf, countRace, firstLook, have, lookOf, newItems, nextItem, owns, soFar } from '../src/look.js';
import { makeDare, readDare } from '../src/dare.js';
import { cleanName, inOrder, packUsual, unpackUsual } from '../src/rooms.js';
import { driverTimes } from '../src/model.js';
import { PACKS } from '../src/texts.js';

const fresh = (x = {}) => { const s = { races: 0, days: [], runs: [], ...x }; firstLook(s); return s; };
const names = list => list.map(x => x.name), race = (s, o = {}) => { s.races++; countRace(s, { place: 'colombo', ...o }); return names(newItems(s)); };
test('there are four places with five things each, and every goal can be read out', () => {
  assert.equal(SLOTS.length, 4); assert.equal(ITEMS.length, 20); assert.equal(new Set(ITEMS.map(x => x.name)).size, 20); assert.equal(new Set(ITEMS.map(x => x.id)).size, 20);
  for (const x of ITEMS) { assert.equal(typeof have(fresh(), x), 'number'); assert.doesNotMatch(ask(x) + soFar(fresh(), x), /undefined|NaN/); }
});
test('things are earned once, at the right moment', () => {
  const s = fresh(); assert.deepEqual(race(s), []); assert.deepEqual(race(s, { won: true, clean: true, pack: 'english' }), ['Race flag', 'Star']); assert.deepEqual(race(s), ['Stripes']); assert.deepEqual(race(s, { won: true, clean: true }), []);
  for (let i = 0; i < 5; i++) race(s); assert.equal(almost(s), 'One more race and you get Fairy lights.'); assert.deepEqual(race(s), ['Fairy lights']);
  for (const place of ['kandy', 'galle']) race(s, { place }); assert.deepEqual(race(s, { place: 'jaffna' }), ['Spotlights']);
  race(s, { won: true, pack: 'tanglish' }); assert.deepEqual(race(s, { won: true, pack: 'singlish' }), ['Batik']);
});
test('a streak counts at its longest, and what was earned stays', () => {
  const s = fresh({ days: [3, 1, 2, 9] }); assert.ok(names(ITEMS.filter(x => owns(s, x))).includes('Green glow')); s.days = [40]; assert.ok(names(ITEMS.filter(x => owns(s, x))).includes('Green glow'));
});
test('people who played before get what they already earned, without a flood of news', () => {
  const s = fresh({ races: 60, runs: [{ p: 1, a: 100, w: 40 }, { p: 2, a: 98, w: 40 }] }); assert.deepEqual(names(ITEMS.filter(x => owns(s, x))), ['Stripes', 'Fairy lights', 'Race flag', 'Sun', 'Star', 'Lotus']); assert.deepEqual(newItems(s), []);
});
test('odd memory cannot put on what is not earned', () => {
  for (const look of [undefined, 'x', [9, -1, 1.5, null], [5, 5, 5, 5], {}]) assert.deepEqual(fresh({ look }).look, PLAIN); assert.deepEqual(fresh({ look: [1, 0, 0, 0], races: 3 }).look, [1, 0, 0, 0]); assert.deepEqual(fresh({ got: 'x', tally: { packs: 3 } }).got, []);
});
test('the closest thing comes first, and nothing at the end', () => { assert.equal(nextItem(fresh({ races: 2 })).name, 'Stripes'); const s = fresh(); s.got = ITEMS.map(x => x.id); assert.equal(nextItem(s), null); assert.equal(almost(s), ''); });
test('every look is one number', () => { const seen = new Set(); for (let i = 0; i < 1296; i++) { const l = lookOf(i); assert.equal(codeOf(l), i); seen.add(l.join()); } assert.equal(seen.size, 1296); for (const x of [-1, 1296, 1.5, NaN, undefined]) assert.deepEqual(lookOf(x), PLAIN); });
test('in a room the look hides behind the speed, and does not change it', () => {
  for (const v of [0.4, 26, 45.3, 99.9, 398.7, 1200]) for (const look of [0, 1, 777, 1295]) { const x = JSON.parse(JSON.stringify(packUsual(v, look))); assert.ok(x > 0 && x < 400); assert.deepEqual(unpackUsual(x), { usual: Math.min(399, v), look }); }
  assert.equal(packUsual(null, 5), null); assert.deepEqual(unpackUsual(undefined), { look: 0 }); assert.equal(inOrder({ a: { name: 'A', joined: 1, wins: 0 } })[0].usual, undefined); assert.deepEqual(unpackUsual(45.3), { usual: 45.3, look: 0 });
});
test('a challenge link carries the look, and older copies of the game still read the name', () => {
  const text = PACKS.english.texts[0], at = driverTimes(text.length, 50); for (let i = 0; i < 1296; i++) {
    const link = makeDare({ name: 'Mr. Bean', color: 1, look: lookOf(i), touch: true, text, at }), d = readDare(link, PACKS); assert.deepEqual([d.name, d.look], ['Mr. Bean', lookOf(i)]); assert.doesNotMatch(link, /\s/); assert.equal(cleanName(decodeURIComponent(link.match(/^#beat-([^.]+)\./)[1])), 'Mr. Bean');
  }
});
