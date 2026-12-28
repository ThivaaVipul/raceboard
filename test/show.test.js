import test from 'node:test';
import assert from 'node:assert/strict';
import { PACKS } from '../src/texts.js';
import * as S from '../src/show.js';

test('every word of every text gets a rocket, in the right place', () => {
  for (const [pack, p] of Object.entries(PACKS)) for (const t of p.texts) {
    const all = S.plan(t, pack, 5); assert.equal(all.length, t.split(' ').length); let at = 0;
    for (const r of all) { assert.equal(t.slice(r.from, r.to), r.word); assert.ok(r.from >= at && S.HUES.includes(r.hue) && r.size > 0.2 && r.size <= 1); at = r.to; }
    for (let i = 1; i < all.length; i++) assert.notEqual(all[i].hue, all[i - 1].hue, 'neighbours differ');
  }
});
test('longer words make bigger rockets', () => { for (let n = 1; n < 10; n++) assert.ok(S.sizeOf(n + 1) > S.sizeOf(n)); assert.equal(S.sizeOf(15), 1); assert.ok(S.plan('a naanga kaathirundhen').every((r, i, l) => !i || r.size > l[i - 1].size)); });
test('some words have their own rocket, in every language of the game', () => {
  assert.equal(S.shapeOf('tea', 'english'), 'cup'); assert.equal(S.shapeOf('amma', 'tanglish'), 'heart'); assert.equal(S.shapeOf('the', 'singlish'), 'cup'); assert.equal(S.shapeOf('the', 'english'), null); assert.equal(S.shapeOf('bus'), null);
  for (const [pack, p] of Object.entries(PACKS)) { const n = p.texts.filter(t => S.plan(t, pack).some(r => r.shape)).length; assert.ok(n >= 12 && n < 39, `${pack}: ${n} of 40 texts`); }
});
test('a slip only costs that rocket, and a clean text brings the finale', () => {
  const s = S.createShow(), [a, b] = S.plan('hello somewhere'); assert.ok(S.fire(s, a, true)); assert.ok(!S.fire(s, b, false)); assert.deepEqual([s.rockets, s.wet, s.longest], [1, 1, 'hello']);
  assert.ok(!S.endText(s, false)); assert.ok(S.endText(s, true)); S.endText(s, true); assert.deepEqual([s.texts, s.finales, s.row], [3, 2, 2]); S.endText(s, false); assert.equal(s.row, 0);
});
test('the finale grows, ends with the words, and never repeats itself at once', () => {
  for (let row = 1; row < 8; row++) { const f = S.finale(row, 'X'); assert.ok(f.length > 20); assert.equal(f.at(-1).words, 'X'); assert.ok(f.every(q => q.at < S.FINALE - 2 && Math.abs(q.x) <= 1 && q.y >= 0 && q.y <= 1 && S.HUES.includes(q.hue))); assert.notDeepEqual(f, S.finale(row + 1, 'X')); }
  for (const pack of ['english', 'tanglish', 'singlish', 'other']) for (const name of ['', 'Thiva']) for (let row = 1; row < 12; row++) { const w = S.cheer(row, pack, name); assert.ok(w && w.endsWith('!'), `${pack} ${row}`); assert.notEqual(w, S.cheer(row + 1, pack, name)); }
  assert.equal(S.cheer(2, 'english', 'Thiva'), 'THIVA!'); assert.equal(S.cheer(2, 'english', 'José'), 'JOSE!'); assert.equal(S.cheer(2, 'english', 'தே'), 'SUPER!');
});
test('what is saved only grows, and odd leftovers do no harm', () => {
  const v = {}; S.firstShow(v); assert.deepEqual(v.sky, { rockets: 0, most: 0, finales: 0, shows: 0 }); assert.deepEqual(S.keepShow(v, { rockets: 12, finales: 1 }), { before: 0, best: true }); assert.deepEqual(S.keepShow(v, { rockets: 5, finales: 0 }), { before: 12, best: false });
  assert.deepEqual(v.sky, { rockets: 17, most: 12, finales: 1, shows: 2 }); const odd = { sky: { rockets: 'x', most: -3, finales: 2.6 } }; S.firstShow(odd); assert.deepEqual(odd.sky, { rockets: 0, most: 0, finales: 2, shows: 0 });
});
