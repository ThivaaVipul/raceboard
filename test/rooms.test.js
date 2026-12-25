import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/rooms.js';
import { accuracy, createRun, press } from '../src/model.js';

test('room codes survive the trip through a link', () => {
  for (let i = 0; i < 200; i++) assert.equal(R.codeFrom('#' + R.makeCode()).length, 6);
  for (const bad of ['', '#', '#abc', '#ABCDEF', '#abcdefg', '#abc/ef']) assert.equal(R.codeFrom(bad), null);
});
test('names are trimmed and short', () => assert.equal(R.cleanName('  Thiva   the  very fast one '), 'Thiva the very'));
test('colours are first come first served, and everyone agrees', () => {
  const all = ['red', 'yellow', 'green'], a = { joined: 1, color: 'red' }, b = { joined: 2, color: 'red' }, c = { joined: 3, color: 'yellow' };
  const one = R.colorsFor(R.inOrder({ a, b, c }), all), two = R.colorsFor(R.inOrder({ c, b, a }), all);
  assert.deepEqual(one, two); assert.deepEqual(one, { a: 'red', c: 'yellow', b: 'green' });
});
test('a fair race gives slower typers a shorter text, from the start of a word', () => {
  const text = 'one two three four five six seven eight nine ten', g = R.gridFor(text, [{ uid: 'f', usual: 60 }, { uid: 's', usual: 30 }, { uid: 'z', usual: 5 }], true);
  assert.equal(g.f, 0); assert.equal(text[g.s - 1], ' '); assert.ok(g.s > 15 && g.s <= 24); assert.ok(g.z <= text.length * 0.6);
  assert.deepEqual(R.gridFor(text, [{ uid: 'f', usual: 60 }, { uid: 's', usual: 30 }], false), { f: 0, s: 0 });
  assert.equal(R.gridFor(text, [{ uid: 'f', usual: 60 }, { uid: 'new' }], true).new, 0, 'no guessing about somebody new');
  assert.deepEqual(R.gridFor(text, [{ uid: 'a' }, { uid: 'b' }], true), { a: 0, b: 0 });
});
test('everyone starts on the line and ends at the finish, however long their text', () => {
  for (const from of [0, 12, 40]) { assert.equal(R.along(from, from, 60), 0); assert.equal(R.along(60, from, 60), 1); }
  assert.equal(R.along(35, 10, 60), 0.5); assert.equal(R.along(0, 10, 60), 0);
});
test('names read like a sentence', () => {
  assert.equal(R.isAre(['Nimal']), 'Nimal is'); assert.equal(R.isAre(['Nimal', 'Selvi', 'Fazeel']), 'Nimal, Selvi and Fazeel are');
});
test('the winner is known once everyone still in the race has finished', () => {
  const race = { n: 2, grid: { a: 0, b: 0, c: 0 } }, a = { uid: 'a', race: 2, t: 9 }, b = { uid: 'b', race: 2 }, c = { uid: 'c', race: 1, t: 1 };
  assert.equal(R.winnerOf([a, b, c], race), null); b.t = 8; assert.equal(R.winnerOf([a, b, c], race), 'b');
  assert.equal(R.winnerOf([a], race), null);
});
test('accuracy counts first tries', () => {
  const r = createRun('cd'); press(r, 'x', 1); press(r, 'c', 1); press(r, 'd', 2); assert.equal(accuracy(r), 50);
});
test('the tournament and the points survive the trip inside one number', () => {
  for (let i = 0; i < 3000; i++) {
    const r = n => Math.floor(Math.random() * n), m = { wins: r(1000), v: r(1000), from: r(10000), races: [0, 3, 5, 7][r(4)], chase: !r(2), round: r(10), points: r(71) }, x = JSON.parse(JSON.stringify(R.pack(m)));
    assert.ok(x >= 0 && x < 1000); const { wins, cup } = R.unpack(x); assert.deepEqual({ wins, ...cup }, m);
  }
  assert.deepEqual(R.unpack(4), { wins: 4, cup: { v: 0, from: 0, races: 0, chase: false, round: 0, points: 0 } }); assert.equal(R.unpack(undefined).wins, 0);
});
test('tournaments count their own races, and start again when they end', () => {
  const cup = { v: 1, from: 4, races: 3 }, at = n => { const l = R.leg(cup, n); return l && `${l.round}:${l.race}/${l.of}`; };
  assert.deepEqual([3, 4, 6, 7, 9, 10].map(at), [null, '0:1/3', '0:3/3', '1:1/3', '1:3/3', '2:1/3']);
  assert.equal(R.leg({ v: 2, from: 4, races: 0 }, 5), null);
});
test('the newest choice counts for everyone, whoever is asked', () => {
  const p = (uid, v, from, races) => ({ uid, cup: { v, from, races, round: 0, points: 0 } }), a = p('a', 1, 1, 3), b = p('b', 2, 3, 0), c = p('c', 0, 0, 0);
  assert.deepEqual(R.agreed([a, b, c]), { v: 2, from: 3, races: 0, chase: false }); assert.deepEqual(R.agreed([c, b, a]), R.agreed([a, b, c])); assert.equal(R.agreed([]).races, 0);
});
test('points go by finishing order, and old points do not count', () => {
  assert.deepEqual([9, 8, 12, undefined].map((t, i, all) => R.pointsFor(t, all.filter(x => x != null && x !== t))), [7, 10, 5, 0]);
  assert.equal(R.pointsFor(8, [8]), 10, 'a dead heat is worth the same to both');
  const cup = { v: 2, from: 4, races: 3 }, p = { cup: { ...cup, round: 0, points: 17 } };
  assert.equal(R.pointsOf(p, cup, 6), 17); assert.equal(R.pointsOf(p, cup, 7), 0, 'next tournament'); assert.equal(R.pointsOf(p, { ...cup, v: 3 }, 6), 0);
});
test('level on points, the faster in the last race comes first', () => {
  assert.deepEqual(R.standings([{ uid: 'a', points: 17, t: 9 }, { uid: 'b', points: 17, t: 8 }, { uid: 'c', points: 20 }, { uid: 'd', points: 17 }]).map(p => p.uid), ['c', 'b', 'a', 'd']);
});
test('a honk survives the trip behind the time somebody joined, and does not change the order', () => {
  const joined = 1766650000123, seen = new Set();
  for (let seq = 0; seq < 64; seq++) for (let kind = 0; kind < 6; kind++) for (let to = 0; to <= R.MAX; to++) {
    const x = JSON.parse(JSON.stringify(joined + R.packSay(seq, kind, to))), s = R.unpackSay(x);
    assert.equal(Math.floor(x), joined); assert.deepEqual([s.kind, s.to], [kind, to]); seen.add(s.code);
  }
  assert.equal(seen.size, 64 * 6 * 6);
  assert.deepEqual(R.inOrder({ b: { joined: 5 + R.packSay(9, 1, 0) }, a: { joined: 5 }, c: { joined: 4.5 } }).map(p => p.uid), ['c', 'a', 'b']);
  assert.equal(R.unpackSay(joined).kind, 0);
});
