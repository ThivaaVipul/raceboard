import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/gifts.js';
import * as Y from '../src/yard.js';
import { firstTrip } from '../src/trip.js';
import { firstLook } from '../src/look.js';
import { firstEggs } from '../src/eggs.js';
import { firstShow } from '../src/show.js';
import { firstChase } from '../src/chase.js';
import { firstWheels } from '../src/wheels.js';
import { firstCook } from '../src/cook.js';

const COLORS = ['red', 'yellow', 'green', 'blue', 'pink'];
function player(o = {}) { const s = { races: 0, days: [], runs: [], ...o }; firstLook(s); firstTrip(s); firstEggs(s); firstShow(s); firstChase(s); firstWheels(s); firstCook(s); G.firstGifts(s, Y.firstYard(s)); return s; }
const drop = (id, name, at, o = {}) => ({ ...G.packGift(id, { name, color: 'blue', look: [1, 0, 2, 5] }), joined: at, ...o });

test('a yard survives its trip in a link', () => {
  const s = player({ name: "D'Silva 😀.-", races: 60, tally: { wins: 120, clean: 3, friends: 9, cups: 2, bests: 1 }, eggs: { runs: 6 }, sky: { rockets: 600, shows: 3 }, trip: { got: [2, 1, 0, 0, 0, 0, 0, 0], trips: 0 } }); s.yard.code = 'abcdef'; s.look = [5, 4, 3, 2]; s.yard.gifts.n.mango = 2; s.yard.gifts.n.ball = 30;
  const link = G.makeYard(s, 3), y = G.readYard(link); assert.match(link, /^#yard-[\w%]+\.[\w-]+z$/); assert.ok(link.length < 120);
  assert.deepEqual(y, { name: "D'Silva 😀.-", code: 'abcdef', levels: Y.levels(s), gate: s.yard.gate, look: [5, 4, 3, 2], color: 3, gifts: { mango: 2, lamp: 0, balloon: 0, parrot: 0, elephant: 0, ball: 3 }, plate: null, line: '' });
  assert.equal(y.levels.cups, 12); assert.deepEqual(G.readYard(G.makeYard({ ...player({ name: 'A' }), yard: { ...player().yard, code: 'zzzzzz' } }, 0)).levels, Y.levels(player()));
});
test('dinner and what the parrot says go along, and links from before still open', () => {
  const s = player({ name: 'Nimal', races: 9, cook: { plates: 7, perfect: 0, made: {}, best: {}, last: { id: 'fish', marks: [2, 0, 1] } } }); s.yard.code = 'abcdef'; s.yard.line = 'Machan, wash your tuk! z.';
  let y = G.readYard(G.makeYard(s, 0)); assert.deepEqual([y.levels.food, y.plate, y.line], [3, { id: 'fish', marks: [2, 0, 1] }, '']); assert.doesNotMatch(G.makeYard(s, 0), /Machan/);   // no parrot, nobody to say it
  s.yard.gifts.n.parrot = 2; const l = G.makeYard(s, 0); y = G.readYard(l); assert.equal(y.line, 'Machan, wash your tuk! z.'); assert.ok(l.length < 180); for (let i = 30; i < l.length; i++) assert.equal(G.readYard(l.slice(0, i)), null, l.slice(0, i));
  const old = G.makeYard(player({ name: 'Old' }), 0).replace(/^(#yard-Old\.)\.?/, '$1abcdef').replace(/..z$/, 'z'), o = G.readYard(old); assert.ok(o, old); assert.deepEqual([o.levels.food, o.plate, o.line], [0, null, '']);
  assert.equal(G.readYard(l.replace('.Machan', '.%0AMachan')), null); assert.equal(G.readYard(l.replace(/([\w-]{2})\.Machan/, '__.Machan')), null);
});
test('a broken or made up link is no yard', () => {
  const s = player({ name: 'Nimal' }); s.yard.code = 'abcdef'; const l = G.makeYard(s, 0);
  for (const bad of ['#yard-', l.slice(0, -1), l.slice(0, -4), l.replace('abcdef', 'ABCDEF'), l.replace('Nimal', ''), l.replace('Nimal', '%E0%A4'), l.replace('Nimal', '%20'), l.replace('abcdefA', 'abcdef9'), l.replace('abcdefAAAA', 'abcdefAAAB'), l.replace(/...z$/, '__9z'.slice(-3) + 'z')]) assert.equal(G.readYard(bad), null, bad);
  assert.ok(!G.isYard('#abcdef') && G.isYard(l));
});
test('every gift comes out of the mailbox as it went in, once', () => {
  const s = player(), box = Object.fromEntries(G.GIFTS.map((g, i) => ['user' + i + 'xxxxxxxxxx', drop(g.id, 'Selvi', 1766650000000 + i * 5000)]));
  const got = G.take(s, box, COLORS); assert.deepEqual(got.map(x => x.id), G.GIFTS.map(g => g.id)); assert.deepEqual(got[0].look, [1, 0, 2, 5]); assert.equal(got[0].color, 'blue'); assert.equal(G.unseen(s), 6);
  assert.deepEqual(G.take(s, box, COLORS), []); box.late = drop('ball', 'Fazeel', 1766650000001); assert.equal(G.take(s, box, COLORS).length, 1); assert.equal(s.yard.gifts.n.ball, 2);
  assert.equal(G.take(s, null, COLORS).length, 0); assert.equal(s.yard.gifts.n.ball, 2);
});
test('nonsense in a mailbox does no harm', () => {
  const s = player(); const bad = { a: null, b: 5, c: drop('ball', '  ', 1), d: drop('ball', 'X', 1, { color: 'black' }), e: drop('ball', 'X', NaN), f: drop('ball', 'X', 1, { ready: -99 }), g: { name: 'A player', color: 'red', joined: 5, ready: 0 }, h: drop('ball', 'X', 1, { ready: -1.5 }), i: drop('ball', { x: 1 }, 1), j: drop('mango', 'Ok', 1e300, { usual: 'x' }) };
  assert.deepEqual(G.take(s, bad, COLORS).map(x => x.name), ['Ok']); assert.deepEqual(s.yard.gifts.list[0].look, [0, 0, 0, 0]);
});
test('new gifts are shown once, and there is always one to see arrive', () => {
  const s = player(), g = s.yard.gifts; g.n.ball = 2; assert.deepEqual(G.lookGifts(s), [{ id: 'ball', from: 0, to: 2, many: 2 }]); assert.deepEqual(G.lookGifts(s), []);
  g.n.ball = 9; assert.deepEqual(G.lookGifts(s), [{ id: 'ball', from: 2, to: 3, many: 7 }]); g.n.ball = 10; assert.deepEqual(G.lookGifts(s), [{ id: 'ball', from: 2, to: 3, many: 1 }]); assert.deepEqual(G.shown(g.n).ball, 3);
});
test('every kind of gift is brought by a friend, the latest one first in line', () => {
  const s = player(), add = (id, name) => { s.yard.gifts.n[id]++; s.yard.gifts.list.push({ id, name, color: 'red', look: [0, 0, 0, 0] }); }; add('ball', 'Nimal'); add('lamp', 'Selvi'); add('ball', 'Fazeel');
  const v = G.visits(s); assert.deepEqual(v.map(x => [x.id, x.from, x.to, x.who.name, x.line]), [['lamp', 0, 1, 'Selvi', 'Selvi left you a clay lamp!'], ['ball', 0, 2, 'Fazeel', '2 balls from Fazeel and Nimal!']]); assert.deepEqual(G.visits(s), []); assert.equal(G.unseen(s), 0);
});
test('it says who brought what', () => {
  const s = player(), add = (id, name) => { s.yard.gifts.n[id]++; s.yard.gifts.list.push({ id, name }); }; assert.match(G.giftLine(s, 'ball'), /^No balls yet/);
  add('ball', 'Nimal'); assert.equal(G.giftLine(s, 'ball'), 'A ball from Nimal.'); add('ball', 'Selvi'); add('ball', 'Nimal'); assert.equal(G.giftLine(s, 'ball'), '3 balls from Nimal and Selvi.'); add('ball', 'C'); add('ball', 'D'); assert.equal(G.giftLine(s, 'ball'), '5 balls from D, C and 2 more.');
  assert.equal(G.news([{ id: 'parrot', name: 'Nimal' }]), 'Nimal left you a parrot!'); assert.equal(G.news([{ id: 'parrot', name: 'A' }, { id: 'ball', name: 'B' }]), '2 new gifts from B and A!');
  for (const t of Y.THINGS) for (const n of [0, 1, t.steps.length]) assert.doesNotMatch(G.guestLine('Nimal', t.id, n) || 'undefined', /undefined|NaN/);
});
test('what is kept comes back, and rubbish does not', () => {
  const s = player(); s.yard.code = 'abcdef'; G.take(s, { u: drop('lamp', 'Selvi', 9e11) }, COLORS); G.gave(s, 'qqqqqq', 20000); const t = JSON.parse(JSON.stringify(s)); G.firstGifts(t, Y.firstYard(t)); assert.deepEqual(t.yard, s.yard);
  assert.ok(G.gaveToday(t, 'qqqqqq', 20000) && !G.gaveToday(t, 'qqqqqq', 20001)); const w = player({ yard: { code: '<b>', gifts: { n: { ball: -4, lamp: 'x' }, list: [{ id: 'bomb', name: 'x' }, null], had: 7 }, given: { X: 1 } } }); assert.deepEqual(w.yard, player().yard);
});
