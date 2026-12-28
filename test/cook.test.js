import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/cook.js';

test('recipes are easy to type and every step has its place', () => {
  assert.equal(C.MEALS.length, 8); assert.equal(new Set(C.MEALS.map(m => m.id)).size, 8);
  for (const m of C.MEALS) {
    assert.equal(m.dishes.length, 3, m.id); const all = C.lines(m), n = all.join('').length; assert.ok(n > 190 && n < 340, `${m.id}: ${n} letters`);
    for (const t of all) { assert.match(t, /^[a-z]+( [a-z]+)*$/, t); assert.ok(t.length <= 30, t); }
    for (const d of m.dishes) { assert.equal(C.AT[d.steps.at(-1)[0]], 'plate', d.id); for (const [k] of d.steps) assert.ok(C.AT[k], k); }
  }
});
test('the plan covers the whole text without a gap', () => {
  for (const m of C.MEALS) {
    const steps = C.plan(m), text = C.lines(m).join(''); let at = 0;
    for (const s of steps) { assert.equal(s.from, at); assert.equal(text.slice(s.from, s.to), s.text); assert.equal(s.words[0].from, s.from); assert.equal(s.words.at(-1).to, s.to); s.words.forEach((w, i) => i && assert.equal(w.from, s.words[i - 1].to)); assert.ok(['board', 'pot'].includes(s.source), `${m.id} ${s.text} ${s.source}`); at = s.to; }
    assert.equal(at, text.length);
  }
});
test('slips count for the dish they happen in', () => {
  const steps = C.plan(C.MEALS[0]), second = steps.find(s => s.dish === 1).from, third = steps.find(s => s.dish === 2).from;
  assert.deepEqual(C.marksOf(steps, []), [2, 2, 2]); assert.deepEqual(C.marksOf(steps, [0, second, second + 1, second + 2, second + 3]), [1, 0, 2]); assert.deepEqual(C.marksOf(steps, [third, steps.at(-1).to - 1]), [2, 2, 1]);
  for (const a of [0, 1, 2]) for (const b of [0, 1, 2]) for (const c of [0, 1, 2]) assert.ok(C.verdict([a, b, c]).length < 32);
});
test('what is kept, and what comes next', () => {
  const s = {}; C.firstCook(s); assert.deepEqual(s.cook, { plates: 0, perfect: 0, made: {}, best: {}, last: null });
  const seen = []; for (let i = 0; i < 8; i++) { const m = C.nextMeal(s); seen.push(m.id); C.keepCook(s, m, [2, 1, 2]); } assert.deepEqual(seen, C.MEALS.map(m => m.id)); assert.equal(C.known(s), 8);
  const again = C.nextMeal(s); assert.equal(again.id, 'dhal'); assert.deepEqual(C.keepCook(s, again, [2, 2, 2]), { first: false, before: 2, better: true }); assert.equal(s.cook.perfect, 1); assert.notEqual(C.nextMeal(s).id, 'dhal');
  assert.equal(C.nextMeal(s, 'newyear').id, 'milkrice'); C.keepCook(s, C.meal('milkrice'), [0, 0, 0]); assert.notEqual(C.nextMeal(s, 'april').id, 'milkrice'); assert.equal(s.cook.best.milkrice, 2);
  const odd = { cook: { plates: -2, perfect: 'x', made: { dhal: 2, nothing: 4 }, best: { dhal: 9 }, last: { id: 'dhal', marks: [1, 5, 2] } } }; C.firstCook(odd); assert.deepEqual(odd.cook, { plates: 0, perfect: 0, made: { dhal: 2 }, best: { dhal: 3 }, last: null });
});
test('a plate fits in a link', () => {
  const all = new Set(); for (const m of C.MEALS) for (let k = 0; k < 27; k++) { const p = { id: m.id, marks: [Math.floor(k / 9), Math.floor(k / 3) % 3, k % 3] }, n = C.packPlate(p); all.add(n); assert.deepEqual(C.readPlate(n), p); } assert.equal(all.size, 216); assert.ok(Math.max(...all) < 256);
  assert.equal(C.packPlate(null), 0); assert.equal(C.readPlate(0), null); assert.equal(C.readPlate(250), null);
});
