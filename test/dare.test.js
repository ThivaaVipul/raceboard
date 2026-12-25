import test from 'node:test';
import assert from 'node:assert/strict';
import { makeDare, readDare } from '../src/dare.js';
import { driverAt, driverTimes, fingerprint } from '../src/model.js';
import { PACKS } from '../src/texts.js';

test('every text can be told apart by its fingerprint', () => {
  const all = Object.values(PACKS).flatMap(p => p.texts); assert.equal(new Set(all.map(t => fingerprint(t) % 2 ** 24)).size, all.length);
});
test('a race survives the trip through a link', () => {
  for (const [pack, { texts }] of Object.entries(PACKS)) for (const text of texts) {
    const at = driverTimes(text.length, 20 + Math.random() * 100), link = makeDare({ name: 'Thivaa', color: 3, touch: true, text, at }), d = readDare(link, PACKS);
    assert.ok(link.length < 90, link); assert.match(link, /^#beat-\w+\.[\w-]+z$/);
    assert.deepEqual([d.name, d.pack, d.text, d.color, d.touch, d.place, d.times.length], ['Thivaa', pack, text, 3, true, 0, text.length]);
    assert.ok(Math.abs(d.time - at.at(-1)) < 0.001);
    [...text].forEach((c, i) => { if (c === ' ') assert.ok(Math.abs(d.times[i] - at[i]) < 0.02); });
    let last = 0; for (let t = 0; t < d.time + 1; t += 0.1) { const p = driverAt(d.times, t); assert.ok(p >= last && p <= text.length); last = p; }
  }
});
test('names in any script, and with odd signs, survive too', () => {
  const text = PACKS.english.texts[0], at = driverTimes(text.length, 40);
  for (const name of ['தீவா', 'තිවා', "O'Neil (jr.)", 'a.b-c_d!', '<b>x</b>', '😂 Selvi']) {
    const link = makeDare({ name, color: 0, touch: false, text, at }); assert.match(link, /^#beat-[\w%]+\.[\w-]+z$/); assert.equal(readDare(link, PACKS).name, name);
  }
});
test('the place travels along, and links from before there were places still work', () => {
  const text = PACKS.english.texts[0], at = driverTimes(text.length, 40);
  for (const place of [0, 1, 2, 3]) for (const touch of [true, false]) for (const color of [0, 4]) { const d = readDare(makeDare({ name: 'A', color, place, touch, text, at }), PACKS); assert.deepEqual([d.place, d.touch, d.color], [place, touch, color]); }
  assert.equal(readDare(makeDare({ name: 'A', color: 2, touch: true, text, at }), PACKS).place, 0);
});
test('broken links are refused, not raced', () => {
  const text = PACKS.english.texts[0], link = makeDare({ name: 'A', color: 0, touch: false, text, at: driverTimes(text.length, 40) });
  assert.ok(readDare(link, PACKS));
  for (const bad of ['', '#', '#beat-', '#beat-A.z', link.slice(0, -1), link.slice(0, -7), link.slice(0, -7) + 'z', link + 'AB', link.replace('A.', '%E0%A4%A.'), link.replace('A.', '%20.')]) assert.equal(readDare(bad, PACKS), null, bad);
  assert.equal(readDare(link, { x: { texts: ['something else'] } }), null);
});
