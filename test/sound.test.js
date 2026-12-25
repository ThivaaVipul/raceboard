import test from 'node:test';
import assert from 'node:assert/strict';
import { hornWave } from '../src/sound.js';

const RATE = 48000;
const strength = (w, f) => { let a = 0, b = 0; w.forEach((v, i) => { a += v * Math.cos(2 * Math.PI * f * i / RATE); b += v * Math.sin(2 * Math.PI * f * i / RATE); }); return a * a + b * b; };
const level = (w, from, to) => { const p = w.slice(from * RATE, to * RATE); return Math.sqrt(p.reduce((s, v) => s + v * v, 0) / p.length); };
test('the horn is two held blasts, not two knocks', () => {
  for (const k of [0.84, 1, 1.19]) {
    const w = hornWave(RATE, k); assert.ok(w.every(v => Math.abs(v) <= 1));
    assert.ok(level(w, 0.42, 0.49) > 0.85 * level(w, 0.24, 0.31), 'the long blast must not fade');
    assert.ok(level(w, 0.165, 0.195) < 0.1 * level(w, 0.05, 0.12), 'there is a gap between them'); assert.ok(level(w, 0.56, 0.58) < 0.02);
  }
});
test('it buzzes at the base note and rings high, like a small disc horn', () => {
  const w = hornWave(RATE).slice(0.25 * RATE, 0.49 * RATE), band = (a, b) => { let s = 0; for (let f = a; f < b; f += 6) s += strength(w, f); return s; };
  const low = band(100, 700), ring = band(2300, 3700), all = band(100, 9000); assert.ok(ring / all > 0.6 && ring / all < 0.95, `ring ${ring / all}`); assert.ok(low / all > 0.02, `low ${low / all}`);
});
