import test from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../src/beds.js';
import { MEALS, firstCook, keepCook, marksOf, nextMeal, plan as recipe } from '../src/cook.js';

const H = 36e5, T = Date.UTC(2027, 0, 4, 12), dryDays = () => false, garden = g => { const s = { garden: g }; B.firstBeds(s, T); return s; };
const round = (s, now, slips = 0) => { const got = []; for (const x of B.plan(s, now)) { const p = B.done(s, x, slips, now); if (p) got.push(p); } s.garden.rounds++; return got; };
const watered = (s, from, days, each = 24) => { let t = from; for (let i = 0; i < days; i++) { t += each * H; B.tend(s, t, dryDays); if (B.todo(s, t)) round(s, t); } return t; };

test('every line is easy to type', () => {
  assert.equal(new Set(B.PLANTS.map(p => p.id)).size, 6);
  for (let n = 0; n < 6; n++) for (const p of B.PLANTS) { const s = garden({ rounds: n, beds: [{ id: p.id, grown: 999, wet: T, clean: T, at: T }, { id: p.id, grown: 1, wet: 1, clean: 1, at: T }, null] }); for (const x of B.plan(s, T)) { assert.match(x.text, /^[a-z]+( [a-z]+)*$/, x.text); assert.ok(x.text.length <= 30 && x.text.length >= 18, x.text); if (x.kind === 'weed') assert.equal(x.words.length, 5, x.text); } }
});
test('the steps cover the whole text without a gap', () => {
  const s = garden(), steps = B.plan(s, T), text = steps.map(x => x.text).join(''); assert.deepEqual(steps.map(x => x.kind), ['dig', 'sow', 'water', 'dig', 'sow', 'water', 'dig', 'sow', 'water']); let at = 0;
  for (const x of steps) { assert.equal(x.from, at); assert.equal(text.slice(x.from, x.to), x.text); assert.equal(x.words[0].from, x.from); assert.equal(x.words.at(-1).to, x.to); at = x.to; } assert.equal(at, text.length); assert.deepEqual(steps.filter(x => x.kind === 'sow').map(x => x.id), ['greens', 'chilli', 'tomato']);
});
test('it grows by the clock, and the first leaves are ripe a day later', () => {
  const s = garden(); round(s, T); assert.equal(B.todo(s, T), 0); assert.equal(B.state(s, T).mood, ''); assert.match(B.state(s, T).line, /green leaves will be ripe tomorrow/);
  B.tend(s, T + 10 * H, dryDays); assert.equal(B.share(s.garden.beds[0]), 0.5); assert.equal(B.todo(s, T + 10 * H), 0); B.tend(s, T + 21 * H, dryDays); assert.ok(B.ripe(s.garden.beds[0])); assert.equal(B.state(s, T + 21 * H).mood, 'ripe');
  assert.deepEqual(B.work(s, T + 24 * H).map(x => x.length), [4, 1, 1]);
});
test('looking often or once makes no difference', () => {
  const a = garden(), b = garden(); round(a, T); round(b, T); for (let i = 1; i <= 500; i++) B.tend(a, T + i * 0.21 * H, B.rained); B.tend(b, T + 500 * 0.21 * H, B.rained); a.garden.beds.forEach((x, i) => { assert.ok(Math.abs(x.grown - b.garden.beds[i].grown) < 1e-6); assert.equal(x.wet, b.garden.beds[i].wet); });
});
test('dry soil waits, nothing dies, and weeds take half', () => {
  const s = garden(); round(s, T); B.tend(s, T + 500 * H, dryDays); const pump = s.garden.beds[2]; assert.ok(pump.grown <= B.WET + 1e-9 && pump.grown > 29); assert.ok(B.dry(pump, T + 500 * H) && B.weedy(pump, T + 500 * H)); assert.equal(B.state(s, T + 500 * H).mood, 'ripe');
  const one = extra => { const q = garden({ rounds: 1, beds: [{ id: 'pumpkin', grown: 0, wet: T + 30 * H, clean: T, at: T, ...extra }] }); B.tend(q, T + 10 * H, dryDays); return q.garden.beds[0].grown; }; assert.equal(one({}), 10); assert.equal(one({ clean: T - B.WEEDY * H }), 5);
});
test('rain waters for you', () => {
  const s = garden(); round(s, T); const all = () => true; assert.equal(B.tend(s, T + 100 * H, all), true); assert.ok(!B.thirsty(s.garden.beds[2], T + 100 * H)); assert.equal(B.tend(s, T + 100 * H, all), false); const q = garden(); round(q, T - 40 * H); B.shower(q, T); assert.ok(q.garden.beds.every(b => !B.thirsty(b, T)));
  let n = 0; for (let h = 480000; h < 480000 + 24 * 365; h++) n += B.rained(h); assert.ok(n > 200 && n < 520, `${n} hours of rain in a year`);
});
test('somebody who comes every day gets every plant', () => {
  const s = garden(); round(s, T); watered(s, T, 30); assert.equal(B.known(s), 6); assert.ok(s.garden.picks > 14, String(s.garden.picks)); assert.ok(s.garden.beds.every(Boolean));
  for (const every of [20, 24, 28]) { const q = garden(); round(q, T); const t = watered(q, T, 6, every); assert.ok(B.PLANTS.some(p => q.garden.picked[p.id]) && t); }
});
test('the fewer slips, the more there is', () => {
  assert.deepEqual([0, 1, 2, 5, 6, 60].map(B.enough), [3, 3, 2, 2, 1, 1]); const s = garden(); round(s, T, 2); assert.equal(s.garden.beds[0].slips, 6); s.garden.beds[0].grown = 999; const [p] = round(s, T + 1); assert.deepEqual(p, { id: 'greens', meals: 1, first: true }); assert.equal(s.garden.stock.greens, 1); assert.equal(s.garden.beds[0].slips, 0); assert.notEqual(s.garden.beds[0].id, 'greens');
});
test('leaving in the middle keeps what was done', () => {
  const s = garden(), steps = B.plan(s, T); B.done(s, steps[0], 3, T); B.done(s, steps[1], 1, T); assert.equal(s.garden.beds[0].slips, 4); const again = JSON.parse(JSON.stringify(s)); B.firstBeds(again, T); assert.deepEqual(again, s); assert.deepEqual(B.work(again, T)[0], ['water']);
});
test('Amma cooks with what you picked, and a fresh vegetable forgives a slip', () => {
  const s = garden({ rounds: 3, stock: { pumpkin: 1 } }); firstCook(s); const m = nextMeal(s); assert.equal(m.id, 'pumpkin'); assert.deepEqual(B.freshIn(s, m), [null, 'pumpkin', null]); const steps = recipe(m), at = steps.find(x => x.id === 'pumpkin').from;
  assert.deepEqual(marksOf(steps, [at]), [2, 1, 2]); assert.deepEqual(marksOf(steps, [at], B.freshIn(s, m)), [2, 2, 2]); assert.deepEqual(marksOf(steps, [0, at, at + 1], B.freshIn(s, m)), [1, 1, 2]); B.useUp(s, B.freshIn(s, m)); assert.deepEqual(s.garden.stock, {}); keepCook(s, m, [2, 2, 2]); assert.notEqual(nextMeal(s).id, 'pumpkin');
  for (const id of Object.keys(B.USES)) assert.ok(MEALS.some(x => x.dishes.some(d => d.id === id)), id); for (const p of B.PLANTS) assert.ok(Object.values(B.USES).includes(p.id), p.id); assert.deepEqual(B.freshIn({}, m), [null, null, null]);
});
test('it says when, as people do', () => {
  const noon = new Date(2027, 0, 4, 12); assert.deepEqual([0.5, 3, 8, 14, 30, 60].map(h => B.when(h, noon)), ['very soon', 'in a few hours', 'today', 'tomorrow', 'tomorrow', 'in 3 days']); assert.equal(B.names(['chilli', 'tomato', 'greens']), 'chillies, tomatoes and green leaves');
});
test('the beds fit in a link', () => {
  const s = garden(); assert.equal(B.packBeds(s), ''); round(s, T); const t = B.packBeds(s); assert.equal(t.length, 3); assert.deepEqual(B.readBeds(t).map(b => b.id), ['greens', 'chilli', 'tomato']); assert.deepEqual(B.readBeds('AAA'), [null, null, null]); for (const bad of ['', 'AA', '___', 'A9A']) assert.equal(B.readBeds(bad), null, bad);
  for (const p of B.PLANTS) for (const g of [0, 0.4, 0.99, 1]) { const q = garden({ rounds: 1, beds: [{ id: p.id, grown: g * p.hours }] }), [b] = B.readBeds(B.packBeds(q)); assert.equal(b.id, p.id); assert.equal(b.share === 1, g === 1); }
});
test('broken data does no harm, and neither does a wrong clock', () => {
  for (const g of [null, 5, 'x', { beds: 'no' }, { beds: [{ id: 'bomb' }, { id: 'chilli', grown: 'a', wet: null, at: -4 }, 7], stock: { bomb: 3, chilli: 99 }, seen: [9] }]) { const s = garden(g); assert.equal(s.garden.beds.length, 3); B.tend(s, T); assert.ok(B.plan(s, T).length); assert.ok(B.state(s, T).line.length > 9); assert.ok((s.garden.stock.chilli || 0) <= 9 && !s.garden.stock.bomb); }
  const s = garden(); round(s, T); B.tend(s, T - 999 * H); B.tend(s, T); assert.ok(s.garden.beds[0].grown < 21); assert.ok(s.garden.beds.every(b => b.wet <= T + 31 * H));
});
