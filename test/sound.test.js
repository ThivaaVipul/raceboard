import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { HORNS, hornWave } from '../src/sound.js';

const RATE = 48000, BANDS = [[100, 700], [700, 1500], [1500, 2300], [2300, 3700], [3700, 6000]];
const strength = (w, f) => { let a = 0, b = 0; w.forEach((v, i) => { a += v * Math.cos(2 * Math.PI * f * i / RATE); b += v * Math.sin(2 * Math.PI * f * i / RATE); }); return a * a + b * b; };
const level = (w, from, to) => { const p = w.slice(from * RATE, to * RATE); return Math.sqrt(p.reduce((s, v) => s + v * v, 0) / p.length); };
const shape = w => { const s = BANDS.map(([a, b]) => { let t = 0; for (let f = a; f < b; f += 8) t += strength(w, f); return t; }), all = s.reduce((a, b) => a + b); return s.map(v => v / all); };
test('every tuk colour has a horn', () => assert.deepEqual(Object.keys(HORNS), ['red', 'yellow', 'green', 'blue', 'pink']));   // the same five as in scene.js and the database rules
test('horns are held blasts, not knocks, and end in silence', () => {
  for (const [tuk, h] of Object.entries(HORNS)) {
    const w = hornWave(RATE, h), [a, b] = h.blasts.at(-1); assert.ok(w.every(v => Math.abs(v) <= 1)); assert.ok(b < 0.8, tuk);
    assert.ok(level(w, b - 0.06, b - 0.01) > 0.8 * level(w, a + 0.03, a + 0.08), `${tuk} must not fade`); assert.ok(level(w, b + 0.06, b + 0.08) < 0.03, `${tuk} must stop`);
  }
});
test('the common one rings high, like a small disc horn', () => { const s = shape(hornWave(RATE, HORNS.red).slice(0.25 * RATE, 0.49 * RATE)); assert.ok(s[3] > 0.6 && s[0] > 0.02, s.join()); });
test('no two horns are alike', () => {
  const all = Object.entries(HORNS).map(([tuk, h]) => ({ tuk, h, s: shape(hornWave(RATE, h)) }));
  for (const a of all) for (const b of all) if (a.tuk < b.tuk) assert.ok(a.s.reduce((t, v, i) => t + Math.abs(v - b.s[i]), 0) > 0.3 || a.h.blasts.length !== b.h.blasts.length, `${a.tuk} and ${b.tuk}`);
});
test('every recording is there, small, credited, and the game asks for no other', () => {
  const dir = new URL('../sounds/', import.meta.url), files = readdirSync(dir).filter(f => f.endsWith('.mp3')), credits = readFileSync(new URL('CREDITS.md', dir), 'utf8'), code = readFileSync(new URL('../src/sound.js', import.meta.url), 'utf8');
  assert.deepEqual([...code.match(/TAPES = \[(.*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => `${m[1]}.mp3`).sort(), files.sort());
  for (const f of files) { assert.ok(credits.includes(`\`${f}\``), f); assert.ok(readFileSync(new URL(f, dir)).length < 30000, f); }
  for (const [, n] of code.matchAll(/(?:tape|loop)\('([^']+)'/g)) assert.ok(files.includes(`${n}.mp3`), n);
  const rest = code.replace(/TAPES = \[.*?\]/, ''); for (const f of files) assert.ok(rest.includes(`'${f.slice(0, -4)}'`) || rest.includes(` ${f.slice(0, -4)}:`), `${f} is never heard`);
});
