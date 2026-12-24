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
test('a fair race starts slower typers ahead, at a word', () => {
  const text = 'one two three four five six seven eight nine ten', g = R.gridFor(text, [{ uid: 'f', usual: 60 }, { uid: 's', usual: 30 }, { uid: 'z', usual: 5 }], true);
  assert.equal(g.f, 0); assert.equal(text[g.s - 1], ' '); assert.ok(g.s > 15 && g.s <= 24); assert.ok(g.z <= text.length * 0.6);
  assert.deepEqual(R.gridFor(text, [{ uid: 'f', usual: 60 }, { uid: 's', usual: 30 }], false), { f: 0, s: 0 });
});
test('the winner is known once everyone still in the race has finished', () => {
  const race = { n: 2, grid: { a: 0, b: 0, c: 0 } }, a = { uid: 'a', race: 2, t: 9 }, b = { uid: 'b', race: 2 }, c = { uid: 'c', race: 1, t: 1 };
  assert.equal(R.winnerOf([a, b, c], race), null); b.t = 8; assert.equal(R.winnerOf([a, b, c], race), 'b');
  assert.equal(R.winnerOf([a], race), null);
});
test('accuracy counts only what you typed yourself', () => {
  const r = createRun('ab cd', 3); press(r, 'x', 1); press(r, 'c', 1); press(r, 'd', 2); assert.equal(accuracy(r), 50);
});
