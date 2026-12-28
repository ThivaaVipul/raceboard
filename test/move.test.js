import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { NEW, OLD, arriveFrom, moveTo, pack, unpack } from '../src/move.js';

const shelf = (o = {}) => ({ o, getItem: k => k in o ? o[k] : null, setItem(k, v) { o[k] = String(v); } }), K = 'raceboard.v1';
const link = (v, hash) => moveTo(typeof v === 'string' ? v : JSON.stringify(v), hash).slice(NEW.length), at = OLD + '/';
test('any text survives the trip', () => { for (const t of ['', '{}', 'வணக்கம் මචං 🛺 +/=&#', 'x'.repeat(200001)]) assert.equal(unpack(pack(t)), t); assert.match(pack('🛺🛺🛺??>>'), /^[\w-]+$/); });
test('progress and the reason for the link both arrive', () => {
  const s = shelf(), r = arriveFrom(link({ races: 9, name: 'Nimal', installed: true }, '#xzmhaq'), at, s);
  assert.deepEqual(r, { hash: '#xzmhaq', came: true }); assert.deepEqual(JSON.parse(s.o[K]), { races: 9, name: 'Nimal', installed: false, moved: true });
});
test('somebody who never played just goes on', () => { assert.equal(moveTo(null, '#daily-tanglish'), NEW + '#daily-tanglish'); assert.equal(moveTo(null), NEW); assert.equal(arriveFrom('#daily', at, shelf()), null); });
test('progress that is already here is only replaced by more of it, once, from the old address, and is put aside', () => {
  const start = () => shelf({ [K]: JSON.stringify({ races: 3 }) }), got = s => JSON.parse(s.o[K]).races;
  let s = start(); assert.equal(arriveFrom(link({ races: 60 }), at, s).came, true); assert.equal(got(s), 60); assert.equal(JSON.parse(s.o['raceboard.before']).races, 3);
  assert.equal(arriveFrom(link({ races: 99 }), at, s).came, false); assert.equal(got(s), 60);
  s = start(); assert.equal(arriveFrom(link({ races: 60 }), 'https://somewhere.else/', s).came, false); assert.equal(got(s), 3);
  s = start(); assert.equal(arriveFrom(link({ races: 2 }), at, s).came, false); assert.equal(got(s), 3);
});
test('a broken link changes nothing', () => {
  for (const h of ['#moved=', '#moved=%%%', '#moved=abc&to=%E0%A4%A', link('[1]'), link('null'), link('not json')]) { const s = shelf(), r = arriveFrom(h, at, s); assert.equal(r.came, false, h); assert.equal(r.hash, ''); assert.deepEqual(s.o, {}); }
  assert.equal(arriveFrom(link({ races: 1 }, '#moved=x'), at, shelf()).hash, ''); const full = { getItem: () => null, setItem() { throw new Error('full'); } }; assert.equal(arriveFrom(link({ races: 1 }, '#trip'), at, full).hash, '#trip');
});
test('the old address publishes what its page needs', () => { const y = readFileSync(new URL('../.github/workflows/site.yml', import.meta.url), 'utf8'); assert.match(y, /cp moved\/index\.html moved\/sw\.js src\/move\.js old\//); for (const f of ['moved/index.html', 'moved/sw.js', 'src/move.js']) assert.ok(existsSync(new URL('../' + f, import.meta.url))); });
