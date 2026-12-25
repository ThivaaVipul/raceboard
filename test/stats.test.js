import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, press } from '../src/model.js';
import { LETTERS, addRun, bestRuns, firstRuns, hardLetters, practiceText, runsOn, scaleFor, slipRates, trend, usualLine } from '../src/stats.js';
import { PACKS } from '../src/texts.js';

const fresh = () => { const s = { keys: [], touch: [] }; firstRuns(s); return s; };
const race = (text, wpm, slips = '') => { const r = createRun(text), gap = 12 / wpm; [...text].forEach((c, i) => { if (slips.includes(c)) press(r, c === 'q' ? 'x' : 'q', (i + 1) * gap); press(r, c, (i + 1) * gap); }); return r; };
const add = (s, run, o = {}) => addRun(s, run, { now: 1.8e12, touch: true, place: 1, of: 4, ...o });
test('a race is kept with its speed, accuracy and place, phone and laptop apart', () => {
  const s = fresh(); add(s, race('a cat sat on the mat', 40)); add(s, race('a dog', 70), { touch: false, place: 3 });
  assert.equal(runsOn(s, true).length, 1); const [r] = runsOn(s, true); assert.ok(Math.abs(r.w - 40) < 0.1); assert.deepEqual([r.a, r.p, r.of, r.t], [100, 1, 4, 1.8e9]); assert.equal(runsOn(s, false)[0].p, 3);
});
test('people who played before start with their last speeds, once', () => {
  const s = { keys: [50.123], touch: [30, 32] }; firstRuns(s); firstRuns(s); assert.deepEqual(runsOn(s, true).map(r => r.w), [30, 32]); assert.deepEqual(runsOn(s, false).map(r => r.w), [50.1]); assert.equal(bestRuns(s.runs).length, 0);
});
test('memory stays small, and old slips fade', () => {
  const s = fresh(); for (let i = 0; i < 560; i++) add(s, race('banana', 40, i < 100 ? 'b' : '')); assert.equal(s.runs.length, 500); assert.ok(s.letters.a[0] <= 300); assert.ok(slipRates(s.letters).b < 40); assert.ok(JSON.stringify(s).length < 60000);
});
test('the line is the mean of up to five races, and the trend waits for ten', () => {
  const s = fresh(); for (let w = 20; w < 29; w++) add(s, race('one two', w)); assert.equal(trend(s.runs), null); add(s, race('one two', 29)); const l = usualLine(s.runs);
  assert.ok(Math.abs(l[0] - 20) < 0.1 && Math.abs(l[1] - 20.5) < 0.1 && Math.abs(l[9] - 27) < 0.1); assert.equal(trend(s.runs), 5);
});
test('best races hold each text once', () => { const s = fresh(); for (const [t, w] of [['aa', 30], ['bb', 50], ['aa', 44], ['cc', 10]]) add(s, race(t, w)); assert.deepEqual(bestRuns(s.runs, 2).map(r => Math.round(r.w)), [50, 44]); });
test('hard letters need enough proof, and practice brings them back', () => {
  const s = fresh(); add(s, race('zoo', 40, 'z')); assert.deepEqual(hardLetters(s.letters), []); assert.equal(slipRates(s.letters).z, null); assert.deepEqual(Object.keys(slipRates({})), [...LETTERS]);
  for (let i = 0; i < 6; i++) add(s, race('zoo keeper very kind', 40, i % 2 ? 'k' : 'kv')); const hard = hardLetters(s.letters); assert.deepEqual(hard, ['k', 'v']);
  for (const { texts } of Object.values(PACKS)) { const many = t => [...t].filter(c => 'kv'.includes(c)).length / t.length, all = texts.reduce((n, t) => n + many(t), 0) / texts.length; for (const x of [0, 0.5, 0.99]) { const t = practiceText(texts, s.letters, [], () => x); assert.ok(texts.includes(t) && many(t) > all); } }
});
test('the chart has clean numbers around every speed', () => { for (const v of [[30, 31], [5, 9], [20, 88], [300, 640], [41, 41]]) { const t = scaleFor(v); assert.ok(t[0] <= v[0] && t.at(-1) >= v[1] && t.length > 1 && t.length < 8, t.join()); assert.ok(t.every(x => x % 5 === 0)); } });
