import test from 'node:test';
import assert from 'node:assert/strict';
import { TONES, WEATHER, chances, clock, clouds, ease, full, hello, lightAt, moonAge, pick } from '../src/hours.js';

const all = f => { for (let h = 0; h < 24; h += 0.05) for (const id of Object.keys(WEATHER)) for (const tone of TONES.keys()) f(lightAt(h, full(id), tone, 0.3), h, id); };
test('at every hour and in every weather the light is a light', () => all((L, h, id) => {
  for (const v of [...L.sky.flat(), ...L.air]) assert.ok(v >= 0 && v <= 255.001, `${h} ${id} ${v}`);
  for (const v of [L.all, L.lamps, L.stars, L.high, L.shadow.a, L.grey, L.day]) assert.ok(v >= 0 && v <= 1.11, `${h} ${id} ${v}`);
  assert.ok(Math.abs(Object.values(clouds(L)).reduce((a, b) => a + b) - 1) < 1e-9);
}));
test('noon is plain, midnight is dark and full of lamps and stars', () => {
  const noon = lightAt(12), night = lightAt(0); assert.equal(noon.all, 0); assert.equal(noon.lamps, 0); assert.ok(night.all > 0.6 && night.lamps === 1 && night.stars > 0.9 && !night.up);
  assert.ok(lightAt(14, full('rain')).lamps > 0.5, 'in the rain somebody turns on the light'); assert.ok(lightAt(0, full('grey')).stars === 0);
});
test('nothing jumps: two minutes later it looks nearly the same, also at midnight', () => {
  for (let i = 0; i < 720; i++) { const a = lightAt(i / 30), b = lightAt((i + 1) / 30); a.sky.flat().forEach((v, n) => assert.ok(Math.abs(v - b.sky.flat()[n]) < 14, `${i / 30}`)); assert.ok(Math.abs(a.all - b.all) < 0.03 && Math.abs(a.lamps - b.lamps) < 0.06, `${i / 30}`); }
});
test('shadows fall away from the sun, and are short at noon', () => { assert.ok(lightAt(8).shadow.far > 0.3 && lightAt(17).shadow.far < -0.3); assert.ok(Math.abs(lightAt(12.1).shadow.far) < 0.02); });
test('the weather comes by chance, but it makes sense', () => {
  for (let i = 0; i < 400; i++) { const h = i % 24, last = Object.keys(WEATHER)[i % 7], id = pick(h, last, i % 3 === 0); assert.ok(id in WEATHER); assert.notEqual(id, last); if (i % 3 === 0) assert.notEqual(id, 'rain'); }
  assert.equal(chances(12, 'fair').mist, 0); assert.ok(chances(6, '').mist > 3); assert.equal(chances(22, 'rain').bow, 0); assert.equal(chances(12, 'clear').bow, 0); const c = chances(12, 'rain'); assert.ok(c.bow > Object.values(c).reduce((a, b) => a + b) / 2);
  assert.equal(pick(12, '', false, () => 0.999999), 'rain');
});
test('it changes slowly, and arrives', () => { const w = full('clear'); ease(w, 'rain', 0.1); assert.ok(w.rain > 0.05 && w.rain < 0.2); for (let i = 0; i < 200; i++) ease(w, 'rain', 0.1); assert.deepEqual(w, full('rain')); });
test('the hour and the moon are the real ones', () => {
  assert.equal(clock(new Date(2026, 5, 1, 18, 30)), 18.5); assert.ok(Math.abs(moonAge(new Date('2026-12-24T01:28Z')) - 0.5) < 0.03, 'a full moon at Christmas 2026'); assert.ok(moonAge(new Date('2024-01-11T11:57Z')) < 0.03 || moonAge(new Date('2024-01-11T11:57Z')) > 0.97);
});
test('you are greeted for the time of day', () => { assert.match(hello(7, 'mist'), /^Good morning! .*mist/); assert.match(hello(18, 'clear'), /evening.*going down/); assert.match(hello(23, 'windy'), /tonight/); assert.match(hello(13, 'fair'), /afternoon.*nice day/); });
