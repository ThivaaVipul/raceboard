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
import { firstLantern } from '../src/lantern.js';
import { firstBeds } from '../src/beds.js';
import { firstBoats } from '../src/boats.js';
import { firstStories } from '../src/stories.js';

const COLORS = ['red', 'yellow', 'green', 'blue', 'pink'];
function player(o = {}) { const s = { races: 0, days: [], runs: [], ...o }; firstLook(s); firstTrip(s); firstEggs(s); firstShow(s); firstChase(s); firstWheels(s); firstCook(s); firstLantern(s); firstBeds(s); firstBoats(s); firstStories(s); G.firstGifts(s, Y.firstYard(s)); return s; }
const drop = (id, name, at, o = {}) => ({ ...G.packGift(id, { name, color: 'blue', look: [1, 0, 2, 5] }), joined: at, ...o });

test('a yard survives its trip in a link', () => {
  const s = player({ name: "D'Silva 😀.-", races: 60, tally: { wins: 120, clean: 3, friends: 9, cups: 2, bests: 1 }, eggs: { runs: 6 }, sky: { rockets: 600, shows: 3 }, trip: { got: [2, 1, 0, 0, 0, 0, 0, 0], trips: 0 } }); s.yard.code = 'abcdef'; s.look = [5, 4, 3, 2]; s.yard.gifts.n.mango = 2; s.yard.gifts.n.ball = 30;
  const link = G.makeYard(s, 3), y = G.readYard(link); assert.match(link, /^#yard-[\w%]+\.[\w-]+z$/); assert.ok(link.length < 120);
  assert.deepEqual(y, { name: "D'Silva 😀.-", code: 'abcdef', levels: Y.levels(s), gate: s.yard.gate, look: [5, 4, 3, 2], color: 3, gifts: { mango: 2, lamp: 0, balloon: 0, parrot: 0, elephant: 0, ball: 3, lantern: 0 }, plate: null, lanterns: { own: [], gifts: [] }, line: '', beds: null, pond: [] });
  assert.equal(y.levels.cups, 12); assert.deepEqual(G.readYard(G.makeYard({ ...player({ name: 'A' }), yard: { ...player().yard, code: 'zzzzzz' } }, 0)).levels, Y.levels(player()));
});
test('dinner and what the parrot says go along, and links from before still open', () => {
  const s = player({ name: 'Nimal', races: 9, cook: { plates: 7, perfect: 0, made: {}, best: {}, last: { id: 'fish', marks: [2, 0, 1] } } }); s.yard.code = 'abcdef'; s.yard.line = 'Machan, wash your tuk! z.';
  let y = G.readYard(G.makeYard(s, 0)); assert.deepEqual([y.levels.food, y.plate, y.line], [3, { id: 'fish', marks: [2, 0, 1] }, '']); assert.doesNotMatch(G.makeYard(s, 0), /Machan/);   // no parrot, nobody to say it
  s.yard.gifts.n.parrot = 2; const l = G.makeYard(s, 0); y = G.readYard(l); assert.equal(y.line, 'Machan, wash your tuk! z.'); assert.ok(l.length < 180); for (let i = 30; i < l.length; i++) assert.equal(G.readYard(l.slice(0, i)), null, l.slice(0, i));
  const old = G.makeYard(player({ name: 'Old' }), 0).replace(/^(#yard-Old\.)\.?/, '$1abcdef').replace(/..z$/, 'z'), o = G.readYard(old); assert.ok(o, old); assert.deepEqual([o.levels.food, o.plate, o.line], [0, null, '']);
  assert.equal(G.readYard(l.replace('.Machan', '.%0AMachan')), null); assert.equal(G.readYard(l.replace(/([\w-]{2})\.Machan/, '__.Machan')), null);
});
const L1 = { id: 'fish', hue: 3, mark: 2 }, L2 = { id: 'tuk', hue: 0, mark: 0 };
test('the lanterns over a roof go along in the link', () => {
  const s = player({ name: 'Nimal', races: 9, lanterns: { total: 2, hung: [L1, L2] } }); s.yard.code = 'abcdef'; s.yard.line = 'Aiyo!'; Object.assign(s.yard.gifts.n, { parrot: 1, lantern: 9 }); s.yard.gifts.lanterns = Array(5).fill(L2);
  const l = G.makeYard(s, 0), y = G.readYard(l); assert.deepEqual(y.lanterns, { own: [L1, L2], gifts: Array(5).fill(L2) }); assert.deepEqual([y.levels.lanterns, y.gifts.lantern, y.line], [2, 5, 'Aiyo!']); assert.ok(l.length < 130); for (let i = 20; i < l.length; i++) assert.equal(G.readYard(l.slice(0, i)), null);
});
test('a lantern in a link hangs once in the yard of whoever opens it', () => {
  const me = { name: '~Nim_al*', color: 3, look: [1, 0, 2, 5] }, l = G.makeLight(me, L1, 'qwerty'), x = G.readLight(l, COLORS); assert.match(l, /^#lantern-[\w%]+\.\w[\w-]+z$/); assert.ok(G.isLight(l) && !G.isLight('#yard-x')); assert.deepEqual(x, { name: '~Nim_al*', color: 'blue', look: [1, 0, 2, 5], lantern: L1, key: 'qwerty' });
  for (let i = 9; i < l.length; i++) assert.equal(G.readLight(l.slice(0, i), COLORS), null); assert.equal(G.readLight(G.makeLight({ ...me, color: 9 }, L1, 'qwerty'), COLORS), null); assert.equal(G.readLight(G.makeLight({ ...me, name: ' ' }, L1, 'qwerty'), COLORS), null);
  const s = player(); assert.equal(G.receive(s, x), true); assert.equal(G.receive(s, x), false); assert.equal(s.yard.gifts.n.lantern, 1); assert.deepEqual(s.yard.gifts.lanterns, [L1]); assert.equal(G.giftLine(s, 'lantern'), 'A blue fish from ~Nim_al*.');
  const [v] = G.visits(s); assert.equal(v.line, '~Nim_al* left you a lantern, a blue fish!'); assert.deepEqual([v.from, v.to], [0, 1]); const t = JSON.parse(JSON.stringify(s)); G.firstGifts(t, Y.firstYard(t)); assert.deepEqual(t.yard, s.yard);
  for (const c of 'abcdefg') G.receive(s, { ...x, key: c, lantern: L2 }); assert.equal(s.yard.gifts.lanterns.length, 5); assert.equal(s.yard.gifts.n.lantern, 8); assert.match(G.giftLine(s, 'lantern'), /^8 lanterns from/);
});
test('a lantern in the mailbox keeps its looks, and one without looks is left out', () => {
  const s = player(), got = G.take(s, { a: { ...G.packGift('lantern', { name: 'Selvi', color: 'pink', look: [0, 0, 0, 0] }, L2), joined: 5 }, b: drop('lantern', 'X', 6), c: drop('lantern', 'X', 7, { wins: 900 }) }, COLORS); assert.deepEqual(got.map(x => [x.name, x.lantern]), [['Selvi', L2]]); assert.equal(G.news(got), 'Selvi left you a lantern, a red tuk tuk!');
  const p = G.packGift('lantern', { name: 'A', color: 'red', look: [0, 0, 0, 0] }, L1); assert.ok(p.wins >= 0 && p.wins < 1000 && p.ready === -7); assert.ok(!('wins' in G.packGift('mango', { name: 'A', color: 'red', look: [0, 0, 0, 0] })));
});
test('a broken or made up link is no yard', () => {
  const s = player({ name: 'Nimal' }); s.yard.code = 'abcdef'; const l = G.makeYard(s, 0);
  for (const bad of ['#yard-', l.slice(0, -1), l.slice(0, -4), l.replace('abcdef', 'ABCDEF'), l.replace('Nimal', ''), l.replace('Nimal', '%E0%A4'), l.replace('Nimal', '%20'), l.replace('abcdefA', 'abcdef9'), l.replace('abcdefAAAA', 'abcdefAAAB'), l.replace(/...z$/, '__9z'.slice(-3) + 'z')]) assert.equal(G.readYard(bad), null, bad);
  assert.ok(!G.isYard('#abcdef') && G.isYard(l));
});
test('every gift comes out of the mailbox as it went in, once', () => {
  const s = player(), box = Object.fromEntries(G.GIFTS.map((g, i) => ['user' + i + 'xxxxxxxxxx', drop(g.id, 'Selvi', 1766650000000 + i * 5000, g.id === 'lantern' ? { wins: 7 } : {})]));
  const got = G.take(s, box, COLORS); assert.deepEqual(got.map(x => x.id), G.GIFTS.map(g => g.id)); assert.deepEqual(got[0].look, [1, 0, 2, 5]); assert.equal(got[0].color, 'blue'); assert.equal(G.unseen(s), 7);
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
test('a gift whose name is long forgotten does not stop the yard', () => {
  const s = player(); s.yard.gifts.n.mango = 1; assert.deepEqual(G.visits(s), []); assert.equal(G.unseen(s), 0); assert.equal(G.giftLine(s, 'mango'), 'A mango.');
});
test('the garden goes along in the link, and a link without one still opens', () => {
  const s = player({ name: 'Nimal', races: 9, garden: { rounds: 6, picks: 5, beds: [{ id: 'chilli', grown: 44 }, null, { id: 'pumpkin', grown: 30 }] } }); s.yard.code = 'abcdef'; const l = G.makeYard(s, 0), y = G.readYard(l);
  assert.equal(y.levels.garden, 2); assert.deepEqual(y.beds.map(b => b?.id), ['chilli', undefined, 'pumpkin']); assert.equal(y.beds[0].share, 1); assert.ok(y.beds[2].share < 0.5); for (let i = 20; i < l.length; i++) assert.equal(G.readYard(l.slice(0, i)), null);
  assert.equal(G.readYard(l.replace(/~..../, '~9000')), null); assert.equal(G.readYard(l.replace(/~..../, '~1___')), null); const before = G.readYard(l.replace(/~..../, '')); assert.deepEqual([before.beds, before.levels.garden], [null, 0]);
  s.yard.gifts.n.parrot = 1; s.yard.line = 'Water the ~ beds.'; const z = G.readYard(G.makeYard(s, 0)); assert.deepEqual([z.line, z.levels.garden, z.beds[0].id], ['Water the ~ beds.', 2, 'chilli']);
});
test('paper boats go along in the link, with a garden or without', () => {
  const s = player({ name: 'Nimal', races: 9, boats: { trips: 4, made: { news: 2, gold: 2 }, pond: ['news', 'gold', 'news'] } }); s.yard.code = 'abcdef'; const l = G.makeYard(s, 0), y = G.readYard(l); assert.deepEqual([y.levels.boats, y.pond, y.levels.garden, y.beds], [2, ['news', 'gold', 'news'], 0, null]);
  assert.equal(G.readYard(l.replace(/~~./, '~~9')), null); assert.equal(G.readYard(l.replace(/~~.../, '~~___')), null); const before = G.readYard(l.replace(/~~.../, '')); assert.deepEqual([before.pond, before.levels.boats], [[], 0]); for (let i = 20; i < l.length; i++) assert.equal(G.readYard(l.slice(0, i)), null);
  s.garden.picks = 1; s.garden.beds[0] = { id: 'chilli', grown: 44, wet: 0, clean: 0, at: 0, slips: 0 }; const both = G.readYard(G.makeYard(s, 0)); assert.deepEqual([both.levels.garden, both.beds[0].id, both.pond], [1, 'chilli', ['news', 'gold', 'news']]);
});
test('what the ghost stories brought goes along too, with boats or without', () => {
  const s = player({ name: 'Nimal', races: 9, stories: { told: 3 } }); s.yard.code = 'abcdef'; const l = G.makeYard(s, 0), y = G.readYard(l); assert.deepEqual([y.levels.stories, y.levels.boats, y.levels.garden], [2, 0, 0]); assert.equal(G.readYard(l.replace('~~~', '')), null); assert.equal(G.readYard(l.replace(/~~~./, '~~~9')), null); assert.equal(G.readYard(l.replace(/~~~./, '')).levels.stories, 0);
  Object.assign(s.boats, { trips: 1, pond: ['map'] }); s.garden.picks = 1; s.garden.beds[0] = { id: 'chilli', grown: 44, wet: 0, clean: 0, at: 0, slips: 0 }; const long = G.makeYard(s, 0), all = G.readYard(long); assert.deepEqual([all.levels.stories, all.levels.boats, all.pond, all.levels.garden], [2, 1, ['map'], 1]); for (let i = 20; i < long.length; i++) assert.equal(G.readYard(long.slice(0, i)), null);
});
