import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/lantern.js';
import { parts } from '../src/lanternart.js';
import { news } from '../src/yard.js';

const made = (id, hue = 0, mark = 2) => ({ id, hue, mark });
test('every shape is easy to type, in every colour', () => {
  assert.equal(L.SHAPES.length, 8); assert.equal(new Set(L.SHAPES.map(s => s.id)).size, 8);
  for (const s of L.SHAPES) for (let h = 0; h < L.HUES.length; h++) { const all = L.lines(s, h), n = all.join('').length; assert.equal(all.length, L.KINDS.length); assert.ok(n > 110 && n < 165, `${s.id}: ${n}`); for (const t of all) { assert.match(t, /^[a-z]+( [a-z]+)*$/, t); assert.ok(t.length <= 32, t); } assert.notEqual(L.SECOND[h], h); }
});
test('the steps cover the whole text without a gap', () => {
  for (const s of L.SHAPES) { const steps = L.plan(s, s.hue), text = L.lines(s, s.hue).join(''); let at = 0; for (const x of steps) { assert.equal(x.from, at); assert.equal(text.slice(x.from, x.to), x.text); assert.equal(x.words[0].from, x.from); assert.equal(x.words.at(-1).to, x.to); at = x.to; } assert.equal(at, text.length); }
});
test('every shape can be drawn, and has paper to wrinkle', () => {
  for (const s of L.SHAPES) { const p = parts(s.id); assert.ok(p.sticks.length && p.paper.length && p.tails.length && p.hold.length, s.id); assert.ok(p.creased.length >= 1); for (const q of p.paper) for (const [x, y] of q.p) assert.ok(Math.abs(x) < 60 && Math.abs(y) < 60, s.id); }
});
test('slips make wrinkles, and a clean one is the best', () => {
  assert.deepEqual([0, 1, 4, 5, 40].map(L.markOf), [2, 1, 1, 0, 0]); assert.equal(L.wrinkles(2), 0); assert.ok(L.wrinkles(0) > L.wrinkles(1)); for (const m of [0, 1, 2]) assert.ok(L.verdict(m).length < 30);
  assert.equal(L.nameOf(made('star')), 'red star'); assert.equal(L.nameOf(made('eight', 1)), 'yellow eight-corner lantern');
});
test('what is kept, what comes next, and the roof has room for seven', () => {
  const s = {}; L.firstLantern(s); assert.deepEqual(s.lanterns, { total: 0, clean: 0, given: 0, made: {}, best: {}, hung: [], sent: [] }); const seen = [];
  for (let i = 0; i < 8; i++) { const { shape, hue } = L.nextLantern(s); seen.push(shape.id); assert.equal(hue, shape.hue); assert.equal(L.keepLantern(s, made(shape.id, hue, i % 3)).first, true); } assert.deepEqual(seen, L.SHAPES.map(x => x.id)); assert.equal(L.known(s), 8); assert.equal(s.lanterns.hung.length, L.ROOF); assert.equal(s.lanterns.hung[0].id, 'eight');
  const n = L.nextLantern(s); assert.notEqual(n.shape.id, 'tuk'); assert.notEqual(n.hue, n.shape.hue); assert.equal(L.nextLantern(s, 'moon').shape.id, 'moon'); L.keepLantern(s, made('star', 1, 0)); assert.equal(s.lanterns.best.star, 0); L.keepLantern(s, made('star', 1, 2)); L.keepLantern(s, made('star', 1, 1)); assert.equal(s.lanterns.best.star, 2);
});
test('giving one away takes it off the roof, and the next one is new again', () => {
  const s = { days: [], tally: {}, eggs: {}, sky: {}, chase: {}, wheels: {}, cook: {}, garden: {}, boats: {}, stories: {}, yard: { seen: { lanterns: 2 }, gate: [] } }; L.firstLantern(s); L.keepLantern(s, made('star')); L.keepLantern(s, made('fish', 3)); assert.equal(L.giveAway(s, made('moon'), 'x'), false); assert.equal(L.giveAway(s, made('star'), 'abcdef'), true); assert.deepEqual(s.lanterns.hung, [made('fish', 3)]); assert.deepEqual([s.lanterns.given, s.lanterns.sent, s.yard.seen.lanterns], [1, ['abcdef'], 1]);
  assert.equal(L.giveAway(s, made('star'), 'q'), false); L.keepLantern(s, made('moon')); assert.deepEqual(news(s).filter(x => x.id === 'lanterns'), [{ id: 'lanterns', from: 1, to: 2 }]);
});
test('broken data does no harm', () => {
  for (const x of [null, 5, 'x', { total: -1, made: { star: 'a', bomb: 3 }, best: { star: 9 }, hung: [null, { id: 'bomb', hue: 0, mark: 0 }, made('star', 9), made('fish', 2, 1)], sent: [4] }]) { const s = { lanterns: x }; L.firstLantern(s); assert.ok(s.lanterns.hung.length <= 1 && s.lanterns.total === 0 && !s.lanterns.sent.length && !s.lanterns.made.bomb); }
});
test('a lantern fits in a link', () => {
  const all = new Set(); for (const s of L.SHAPES) for (let h = 0; h < 6; h++) for (let m = 0; m < 3; m++) { const l = made(s.id, h, m), n = L.packLantern(l); all.add(n); assert.deepEqual(L.readLantern(n), l); } assert.equal(all.size, 144); for (const n of [0, 145, 1.5, NaN, undefined]) assert.equal(L.readLantern(n), null);
  const own = Array(7).fill(made('tuk', 5, 1)), gifts = Array(5).fill(made('star')), t = L.packLanterns(own, gifts); assert.equal(t.length, 25); assert.deepEqual(L.readLanterns(t), { own, gifts }); assert.equal(L.packLanterns([], []), ''); assert.deepEqual(L.readLanterns(''), { own: [], gifts: [] }); for (const bad of [t.slice(0, -1), t + 'A', 'A', 'B__']) assert.equal(L.readLanterns(bad), null);
});
