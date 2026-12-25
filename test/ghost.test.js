import test from 'node:test';
import assert from 'node:assert/strict';
import { aheadBy, bestOf, firstGhosts, keepRun } from '../src/ghost.js';
import { driverTimes, fingerprint } from '../src/model.js';
import { BOOK } from '../src/trip.js';

const fresh = (x = {}) => { const s = { runs: [], ...x }; firstGhosts(s); return s; }, text = BOOK.english.texts[0], how = { color: 2, look: [1, 0, 3, 0], touch: true };
const run = (wpm, t = text) => ({ text: t, at: driverTimes(t.length, wpm) });
test('the fastest run of a text is kept, with its rhythm and its tuk', () => {
  const s = fresh(), a = run(40), b = run(60); assert.equal(bestOf(s, text, true), null); assert.ok(keepRun(s, a, how)); assert.ok(!keepRun(s, run(30), how)); assert.ok(Math.abs(bestOf(s, text, true).time - a.at.at(-1)) < 0.01);
  assert.ok(keepRun(s, b, how)); const g = bestOf(s, text, true); assert.deepEqual([g.color, g.look, g.steady], [2, [1, 0, 3, 0], undefined]); assert.equal(g.times.length, text.length);
  for (const [i, c] of [...text].entries()) if (c === ' ') assert.ok(Math.abs(g.times[i] - b.at[i]) < 0.02);
});
test('phone and keyboard runs are kept apart, and so are texts', () => {
  const s = fresh(); keepRun(s, run(40), how); assert.equal(bestOf(s, text, false), null); assert.equal(bestOf(s, BOOK.english.texts[1], true), null); keepRun(s, run(80), { ...how, touch: false }); assert.ok(bestOf(s, text, true).wpm < 50);
});
test('half a text and unknown texts are left out', () => { const s = fresh(); assert.ok(!keepRun(s, run(40, text.slice(20)), how)); assert.ok(!keepRun(s, run(40, 'something else'), how)); assert.deepEqual(s.ghosts, {}); });
test('a race from before runs were kept is driven evenly, unless a kept one is faster', () => {
  const s = fresh({ runs: [{ f: fingerprint(text), w: 48, d: 1 }, { f: fingerprint(text), w: 90, d: 0 }] }), g = bestOf(s, text, true); assert.ok(g.steady); assert.equal(Math.round(g.wpm), 48); assert.equal(g.times.length, text.length); assert.ok(Math.abs(g.times.at(-1) - g.time) < 1e-9);
  keepRun(s, run(40), how); assert.ok(bestOf(s, text, true).steady); keepRun(s, run(60), how); assert.ok(!bestOf(s, text, true).steady);
});
test('odd memory is forgotten', () => {
  for (const ghosts of [undefined, null, 'x', [1], { a: 'b' }]) assert.deepEqual(fresh({ ghosts }).ghosts, {});
  const s = fresh(); keepRun(s, run(40), how); const [k] = Object.keys(s.ghosts); s.ghosts[k] = s.ghosts[k].slice(0, -5); firstGhosts(s); assert.equal(bestOf(s, text, true), null); assert.ok(keepRun(s, run(20), how));
});
test('every text in the game together stays small', () => { const s = fresh(); for (const p of Object.values(BOOK)) for (const t of p.texts) keepRun(s, run(45, t), how); assert.equal(Object.keys(s.ghosts).length, 168); assert.ok(JSON.stringify(s.ghosts).length < 25000); });
test('ahead and behind', () => { const g = { times: [1, 2, 3] }; assert.equal(aheadBy(g, 2, 1.5), 0.5); assert.equal(aheadBy(g, 3, 4), -1); });
