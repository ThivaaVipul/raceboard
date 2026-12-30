import test from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../src/boats.js';

const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const trip = (seed, choose = free => free[0]) => { const random = dice(seed), used = new Set(), all = []; let at = 1; for (let n = 0; n < B.GATES; n++) { const g = B.gate(n, at, used, { random }); all.push({ g, at }); const free = [0, 1, 2].filter(l => g.lanes[l].word); at = choose(free, g); } return all; };

test('five folds, line after line, in small letters', () => {
  for (let n = 0; n < 4; n++) { const s = B.plan(n), text = s.map(x => x.text).join(''); assert.equal(s.length, 5); assert.equal(s.at(-1).to, text.length); assert.match(text, /^[a-z ]+$/); s.forEach((x, i) => { assert.equal(x.from, i ? s[i - 1].to : 0); assert.equal(text.slice(x.from, x.to), x.text); assert.equal(x.words.at(-1).to, x.to); }); assert.ok(text.length < 125); }
});
test('your own way is always blocked, and one of the others is always free', () => {
  for (let seed = 1; seed < 300; seed++) for (const { g, at } of trip(seed, free => free[seed % free.length])) { assert.ok(g.lanes[at].block); const free = g.lanes.filter(l => l.word); assert.ok(free.length === 1 || free.length === 2); assert.ok(g.lanes.every(l => l.word || B.PLACES[g.place].blocks.includes(l.block))); assert.ok(g.lanes.filter(l => l.prize).length < 2); }
});
test('two words at a gate never start with the same letter, and no word comes twice on a trip', () => {
  for (let seed = 1; seed < 300; seed++) { const seen = []; for (const { g } of trip(seed)) { const w = g.lanes.filter(l => l.word).map(l => l.word); assert.equal(new Set(w.map(x => x[0])).size, w.length); seen.push(...w); } assert.equal(new Set(seen).size, seen.length, `seed ${seed}`); }
});
test('the words are plain and get longer', () => {
  assert.equal(new Set(B.WORDS).size, B.WORDS.length); for (const w of B.WORDS) assert.match(w, /^[a-z]{2,10}$/);
  const mean = i => { let t = 0, n = 0; for (let seed = 1; seed < 80; seed++) for (const { g } of trip(seed)) if (g.place === i) for (const l of g.lanes) if (l.word) { t += l.word.length; n++; } return t / n; }; assert.ok(mean(0) < mean(1) && mean(1) < mean(2) && mean(2) < mean(3)); assert.ok(mean(0) < 5 && mean(3) < 8);
});
test('one frog waits on the way, always with two ways to choose from', () => {
  for (let seed = 1; seed < 100; seed++) { const all = trip(seed), frogs = all.filter(({ g }) => g.lanes.some(l => l.prize === 'frog')); assert.equal(frogs.length, 1); assert.equal(frogs[0].g.n, B.FROG); assert.equal(frogs[0].g.lanes.filter(l => l.word).length, 2); }
});
test('there is time to look and to type, a little less at every gate, and more for slow hands', () => {
  const g = n => ({ n, lanes: [{ word: 'water' }, { block: 'stone' }, { word: 'sea' }] }); for (const wpm of [12, 26, 60]) { for (let n = 1; n < B.GATES; n++) assert.ok(B.timeFor(g(n), wpm) < B.timeFor(g(n - 1), wpm)); const cps = wpm / 12; assert.ok(B.timeFor(g(B.GATES - 1), wpm) > 5 / cps + 0.85, 'the last gate can be done at your usual speed'); }
  assert.ok(B.timeFor(g(5), 15) > B.timeFor(g(5), 40)); assert.ok(B.timeFor(g(5), 3) < 12); assert.ok(B.timeFor(g(5), 30, 1) > B.timeFor(g(5), 30)); assert.ok(B.timeFor(g(5), 30, 0, 5) < B.timeFor(g(5), 30)); assert.equal(B.timeFor(g(5), 30, 0, 50), B.timeFor(g(5), 30, 0, 9));
});
test('a clean fold makes a strong boat', () => { assert.deepEqual([0, 1, 3, 4, 30].map(B.strength), [5, 4, 4, 3, 3]); });
test('the places follow each other down to the sea', () => { assert.deepEqual([0, 4, 5, 10, 15, 19, 20].map(B.placeOf), [0, 0, 1, 2, 3, 3, 4]); assert.equal(B.placeName(4), 'the sea'); });
test('every paper comes once before one comes again', () => {
  const s = {}; B.firstBoats(s); const got = []; for (let i = 0; i < 16; i++) { const p = B.nextPaper(s); got.push(p.id); B.keepBoat(s, { id: p.id, place: i % 5, flowers: i }); } assert.equal(new Set(got.slice(0, 8)).size, 8); assert.deepEqual(got.slice(8), got.slice(0, 8)); assert.equal(B.known(s), 8); assert.equal(s.boats.trips, 16); assert.equal(s.boats.sea, 3); assert.equal(s.boats.best, 15); assert.equal(s.boats.far, 4); assert.equal(s.boats.pond.length, 3); assert.equal(new Set(s.boats.pond).size, 3);
});
test('only sensible things are kept', () => {
  const s = { boats: { trips: -2, sea: 'x', flowers: 3.5, far: 99, made: { news: 2, nonsense: 4, map: -1 }, pond: ['news', 7, 'zzz', null] } }; B.firstBoats(s); assert.deepEqual(s.boats, { trips: 0, sea: 0, flowers: 0, best: 0, far: 4, made: { news: 2 }, pond: ['news'] }); const t = {}; B.firstBoats(t); assert.deepEqual(t.boats, { trips: 0, sea: 0, flowers: 0, best: 0, far: 0, made: {}, pond: [] });
});
