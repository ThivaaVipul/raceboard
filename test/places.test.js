import test from 'node:test';
import assert from 'node:assert/strict';
import { LIST, PLACES, colorsOf, placeOf } from '../src/places.js';

test('there are four places, as many as a challenge link can name', () => assert.deepEqual(LIST, ['colombo', 'kandy', 'galle', 'jaffna']));
test('every place is complete, and its roadside is longer than a wide screen', () => {
  for (const [k, p] of Object.entries(PLACES)) {
    let wide = 0;
    for (const t of p.town) { assert.ok(t.gap || t === 'lamp' || p[t]?.draw || p.shops[t], `${k}: ${JSON.stringify(t)}`); wide += t.gap || (t === 'tree' ? p.tree.step : t === 'lamp' ? 26 : (p[t] || p.shops[t]).w); }
    assert.ok(wide > 1100, `${k} ${wide}`); assert.deepEqual(new Set(p.town.filter(t => typeof t === 'number')).size, p.shops.length); assert.equal(typeof p.far, 'function'); assert.ok(p.sea || p.near);
    for (const night of [false, true]) { const c = colorsOf(k, night); for (const v of Object.values(c)) assert.ok([v].flat().every(x => /^#[0-9a-f]{6}$|^rgba\(/.test(x)), `${k}: ${v}`); }
  }
});
test('a tour visits every place before it comes back', () => {
  for (const code of ['abcdef', 'qwerty', 'daily']) for (let n = 1; n < 30; n++) { assert.equal(new Set([0, 1, 2, 3].map(i => placeOf(code, n + i))).size, 4); assert.equal(placeOf(code, n), placeOf(code, n)); }
});
