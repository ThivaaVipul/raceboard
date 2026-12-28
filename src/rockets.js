// The fireworks: rockets that climb, and sparks that fly, slow down in the air, glow and fall. Sizes are in "tuk units" around the
// middle of the ground line, with up as minus. All sparks of one colour in one burst are drawn as one line, so hundreds cost little.
import { dot } from './places.js';

const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a);
// the spark, its bright heart, and the light it throws
const HUE = { red: ['#ff4636', '#ffc2b0', '255,80,60'], gold: ['#ffb52e', '#fff0bd', '255,190,90'], blue: ['#4d8dff', '#d3e4ff', '100,150,255'], pink: ['#ff5fae', '#ffd6ea', '255,110,180'], green: ['#3fe87c', '#d6ffe0', '90,240,140'], silver: ['#e4e9ff', '#ffffff', '215,225,255'], violet: ['#a566ff', '#e8d6ff', '170,110,255'], orange: ['#ff7f24', '#ffe0b8', '255,140,60'] };
const MATE = { red: 'gold', gold: 'red', blue: 'silver', pink: 'violet', green: 'gold', silver: 'blue', violet: 'pink', orange: 'green' };

// ---- shapes, as lines in a circle of size 1
const ring = (x, y, r, a = 0, b = TAU, k = 1) => Array.from({ length: 25 }, (_, i) => { const q = a + (b - a) * i / 24; return [x + Math.cos(q) * r, y + Math.sin(q) * r * k]; });
const SHAPES = {
  heart: [Array.from({ length: 41 }, (_, i) => { const a = i / 40 * TAU; return [16 * Math.sin(a) ** 3 / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17]; })],
  star: [Array.from({ length: 11 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; })],
  smile: [ring(0, 0, 0.95), ring(-0.33, -0.25, 0.09), ring(0.33, -0.25, 0.09), ring(0, 0.08, 0.52, 0.25, Math.PI - 0.25)],
  sun: [ring(0, 0, 0.5), ...Array.from({ length: 10 }, (_, i) => { const a = i * TAU / 10, c = Math.cos(a), s = Math.sin(a); return [[c * 0.68, s * 0.68], [c, s]]; })],
  moon: [[...ring(0, 0, 0.92, -Math.PI * 0.62, Math.PI * 0.62).map(([x, y]) => [-x + 0.1, y]), ...ring(0, 0, 0.8, Math.PI * 0.62, -Math.PI * 0.62).map(([x, y]) => [-x * 0.62 + 0.13, y * 1.03])], [[0.52, -0.3], [0.6, -0.08]], [[0.45, -0.19], [0.68, -0.19]]],
  fish: [[...ring(-0.18, 0, 0.74, 0.32, TAU - 0.32, 0.6), [0.95, 0.5], [0.8, 0], [0.95, -0.5], [0.52, -0.14]].reverse(), ring(-0.58, -0.1, 0.05), ring(-0.62, 0, 0.36, -0.9, 0.9)],
  kite: [[[0, -1], [0.56, -0.38], [0, 0.42], [-0.56, -0.38], [0, -1]], [[0, -1], [0, 0.42]], [[-0.56, -0.38], [0.56, -0.38]], Array.from({ length: 13 }, (_, i) => [Math.sin(i * 0.9) * 0.13, 0.42 + i * 0.05])],
  brolly: [ring(0, 0.05, 0.95, Math.PI, TAU), ...[-0.71, -0.237, 0.237, 0.71].map(x => ring(x, 0.05, 0.237, Math.PI, TAU, 0.6)), [[0, -0.9], [0, 0.75]], ring(-0.15, 0.75, 0.15, 0, Math.PI)],
  tuk: [[[-0.6, 0.5], [-0.93, 0.48], [-0.93, -0.38], [-0.72, -0.62], [0.12, -0.62], [0.5, 0.02], [0.86, 0.1], [0.92, 0.48], [0.8, 0.5]], [[0.3, 0.5], [-0.12, 0.5]], [[-0.93, 0.02], [-0.32, 0.02], [-0.2, 0.44]], [[0.12, -0.62], [0.12, 0.02], [0.5, 0.02]], ring(-0.36, 0.54, 0.2), ring(0.55, 0.54, 0.2)],
  note: [ring(-0.5, 0.6, 0.24, 0, TAU, 0.8), ring(0.42, 0.42, 0.24, 0, TAU, 0.8), [[-0.27, 0.58], [-0.27, -0.7], [0.65, -0.88], [0.65, 0.4]], [[-0.27, -0.42], [0.65, -0.6]]],
  cup: [[[-0.72, -0.2], [0.56, -0.2], [0.44, 0.42], [0.22, 0.6], [-0.38, 0.6], [-0.6, 0.42], [-0.72, -0.2]], ring(0.58, 0.08, 0.24, -1.2, 1.4), [[-0.85, 0.78], [0.72, 0.78]], ...[-0.3, 0.12].map(x => Array.from({ length: 9 }, (_, i) => [x + Math.sin(i * 1.1) * 0.08, -0.38 - i * 0.07]))],
};
function along(lines, n) { // n points, evenly over all the lines
  const long = l => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0), all = lines.reduce((s, l) => s + long(l), 0), out = [];
  for (const l of lines) { const many = Math.max(2, Math.round(n * long(l) / all)), step = long(l) / (many - 1); let i = 1, left = 0; out.push(l[0]); for (let k = 1; k < many; k++) { let go = step; while (i < l.length) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (left + go <= d + 1e-6) { left += go; const f = left / d; out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); break; } go -= d - left; left = 0; i++; } } }
  return out;
}
// Writing, as few lines as the eye needs. Two numbers a point: across 0 to 4, down 0 to 6.
const ABC = { A: '06 02 20 42 46|04 44', B: '03 33 42 41 30 00 06 36 45 44 33', C: '41 30 10 01 05 16 36 45', D: '00 20 42 44 26 06 00', E: '40 00 06 46|03 33', F: '40 00 06|03 33', G: '41 30 10 01 05 16 36 45 43 23', H: '00 06|40 46|03 43', I: '00 06', J: '40 45 36 16 05', K: '00 06|40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40', O: '10 30 41 45 36 16 05 01 10', P: '06 00 30 41 42 33 03', Q: '10 30 41 45 36 16 05 01 10|24 46', R: '06 00 30 41 42 33 03|23 46', S: '41 30 10 01 02 13 33 44 45 36 16 05', T: '00 40|20 26', U: '00 05 16 36 45 40', V: '00 26 40', W: '00 16 22 36 40', X: '00 46|40 06', Y: '00 23 40|23 26', Z: '00 40 06 46',
  0: '10 30 41 45 36 16 05 01 10', 1: '01 10 16', 2: '01 10 30 41 42 06 46', 3: '00 40 23 33 44 45 36 16 05', 4: '36 30 04 44', 5: '40 00 02 32 43 45 36 06', 6: '30 03 05 16 36 45 44 33 03', 7: '00 40 16', 8: '13 02 01 10 30 41 42 33 13 04 05 16 36 45 44 33', 9: '43 13 02 01 10 30 41 43 16', '!': '00 04|06', '.': '06', '-': '03 33', "'": '00 01', ' ': '' };
export function letters(words, half, tall) { // dots for this text, so that it is no wider than twice `half` and no higher than `tall`
  const lines = []; let x = 0; for (const ch of words) { const l = (ABC[ch] ?? '').split('|').filter(Boolean).map(q => q.split(' ').map(p => [+p[0], +p[1]])); for (const q of l) lines.push(q.map(([a, b]) => [x + a, b])); x += (ch === ' ' ? 1 : Math.max(0, ...l.flat().map(p => p[0]))) + 2; }
  const k = Math.min(2 * half / Math.max(1, x - 2), tall / 6), long = lines.reduce((n, l) => n + l.slice(1).reduce((m, p, i) => m + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0), 0), n = Math.max(40, Math.min(300, long * k / 4.4));
  const one = lines.filter(l => l.length < 2).flat(), dots = [...along(lines.filter(l => l.length > 1), n), ...one]; return { dots: dots.map(([a, b]) => [(a - (x - 2) / 2) * k, (b - 3) * k]), gap: long * k / n };
}

export function createRockets(scene, hear = {}) { // hear: what happens when one is launched, or opens
  let climbs = [], groups = [], flashes = [], smoke = [], T = null, G = null, owed = 0, quiet = 9, tick = 0; const light = { a: 0, to: 0, rgb: [255, 200, 120] };
  const { min, max, exp } = Math;

  // one colour of one burst. aim(i, n): where a spark goes, 1 being the edge of the burst
  function group(x, y, n, R, hue, aim, o = {}) {
    const drag = o.drag ?? 2.5, g = { n, hue, x: new Float32Array(n), y: new Float32Array(n), u: new Float32Array(n), v: new Float32Array(n), px: new Float32Array(n), py: new Float32Array(n), life: 0, max: 1.5, g: 22, w: 1.7, head: 1, trail: 1, twinkle: 0.3, ...o, drag };
    for (let i = 0; i < n; i++) { const [a, b] = aim(i, n); g.x[i] = g.px[i] = x; g.y[i] = g.py[i] = y; g.u[i] = a * R * drag + (o.du?.[i] || 0); g.v[i] = b * R * drag + (o.dv?.[i] || 0); }
    if (scene.calm) { g.max = o.max > 2.4 ? 3.2 : 2.5; for (let k = 0; k < 26; k++) { if (k === (o.dots ? 25 : 11)) { g.px.set(g.x); g.py.set(g.y); } move(g, 0.045); } g.still = true; }   // a still picture that comes and goes
    groups.push(g); return g;
  }
  function move(g, dt) { const f = exp(-g.drag * dt); for (let i = 0; i < g.n; i++) { g.u[i] *= f; g.v[i] = g.v[i] * f + g.g * dt; g.x[i] += g.u[i] * dt; g.y[i] += g.v[i] * dt; } }
  const ball = (even = 0.12) => (i, n) => { const h = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + rand(-0.1, 0.1), r = Math.sqrt(1 - h * h), k = 1 + rand(-even, even); return [Math.cos(a) * r * k, h * k]; };   // evenly over a ball, seen from the side
  const circle = (tilt, flat, r = 1) => (i, n) => { const a = i / n * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r * flat; return [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)]; };

  const BURST = {
    pop: (x, y, R, h) => { group(x, y, 16, R, h, ball(), { max: 0.95, drag: 3 }); },
    comet: (x, y, R, h) => { group(x, y, 12, R * 0.5, h, ball(0.4), { max: 0.8, drag: 3, twinkle: 0.7 }); },
    peony: (x, y, R, h) => { group(x, y, 46, R, h, ball()); group(x, y, 16, R * 0.45, MATE[h], ball(), { max: 1.1 }); },
    ring: (x, y, R, h) => { const t = rand(-0.5, 0.5); group(x, y, 34, R, h, circle(t, 0.42), { max: 1.7, w: 1.7, head: 2, late: 0.24 }); group(x, y, 14, R * 0.36, MATE[h], ball(), { max: 1.3 }); },
    saturn: (x, y, R, h) => { group(x, y, 40, R * 0.62, h, ball(0.05), { max: 1.7 }); group(x, y, 40, R * 1.08, MATE[h], circle(rand(-0.4, 0.4), 0.26), { max: 1.8, w: 1.7, head: 1.8, late: 0.24 }); },
    stars: (x, y, R, h) => { group(x, y, 30, R, h, ball(0.05), { max: 1.9, drag: 3.2, trail: 0.25, head: 2, twinkle: 0.9 }); group(x, y, 30, R * 0.7, 'silver', ball(0.1), { max: 1.7, drag: 3.2, trail: 0.25, head: 1.5, twinkle: 1 }); },
    mum: (x, y, R, h) => { group(x, y, 64, R, h, ball(0.05), { max: 1.8, w: 1.9, turns: MATE[h] }); group(x, y, 18, R * 0.4, 'silver', ball(), { max: 1 }); },
    cross: (x, y, R, h) => { group(x, y, 9, R * 0.62, h, circle(rand(0, 1), 1), { max: 0.62, drag: 2, w: 2.6, twinkle: 0, then: g => { const n = 4 * g.n, du = [], dv = []; const c = group(0, 0, n, R * 0.42, MATE[h], i => { const a = 0.785 + i * TAU / 4 + i * 0.09; return [Math.cos(a), Math.sin(a)]; }, { max: 1, drag: 2.6, du, dv }); for (let i = 0; i < n; i++) { const k = i >> 2; c.x[i] = c.px[i] = g.x[k]; c.y[i] = c.py[i] = g.y[k]; } hear.crackle?.(0.35); } }); },
    palm: (x, y, R, h) => { group(x, y, 13, R * 1.15, h === 'silver' ? 'silver' : 'gold', (i, n) => { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42; return [Math.cos(a), Math.sin(a)]; }, { max: 2, drag: 2, g: 46, w: 3.2, then: snaps(0.5) }); group(x, y, 16, R * 0.35, h, ball(), { max: 1.1 }); },
    willow: (x, y, R, h) => { group(x, y, 56, R * 1.15, 'gold', ball(0.2), { max: 3.1, drag: 1.9, g: 30, w: 1.7, twinkle: 0.6 }); group(x, y, 18, R * 0.4, h, ball(), { max: 1.2 }); },
    crown: (x, y, R, h) => { BURST.willow(x, y, R, h); group(x, y, 44, R * 1.1, h, circle(rand(-0.3, 0.3), 0.3), { max: 2, w: 1.8, head: 2, late: 0.24 }); },
    double: (x, y, R, h) => { group(x, y, 52, R * 0.72, h, ball(0.06), { max: 1.5 }); flashes.push({ x, y, wait: 0.42, go: () => { group(x, y - 4, 58, R * 1.1, MATE[h], ball(0.06), { max: 1.8, w: 1.9 }); flash(x, y, R * 0.9, MATE[h]); hear.open?.({ size: 0.5 }, x); } }); },
    giant: (x, y, R, h) => { group(x, y, 84, R, h, ball(0.04), { max: 2.5, drag: 2.1, g: 26, w: 2.1, turns: 'gold', then: snaps(0.8, 0.62) }); group(x, y, 40, R * 0.62, MATE[h], ball(0.05), { max: 1.8, w: 1.9 }); group(x, y, 18, R * 0.28, 'silver', ball(), { max: 1.2 }); },
    shape: (x, y, R, h, q) => { const p = along(SHAPES[q.shape] || SHAPES.star, q.shape === 'tuk' ? 108 : 78), t = rand(-0.12, 0.12), a = Math.cos(t), b = Math.sin(t); group(x, y, p.length, R * 0.88, h, i => [p[i][0] * a - p[i][1] * b, p[i][0] * b + p[i][1] * a], { max: 2.8, drag: 4, g: 5, trail: 0.13, head: 2.1, twinkle: 0.4, dots: true }); },
    words: (x, y, R, h, q) => { const { dots: p, gap } = letters(q.words, R, 58); group(x, y, p.length, 1, h, i => p[i], { max: 4.2, drag: 4.4, g: 2, trail: 0.05, head: Math.max(1.1, Math.min(2.1, gap * 0.48)), twinkle: 0.4, dots: true }); if (!scene.calm) group(x, y, 26, 46, 'gold', ball(0.3), { max: 1, w: 1.2 }); },
  };
  const snaps = (loud, share = 1) => g => { const n = Math.floor(g.n * 3 * share); const c = group(0, 0, n, 13, 'silver', () => [rand(-1, 1), rand(-1, 1)], { max: 0.75, drag: 5, g: 14, w: 1.2, twinkle: 2 }); for (let i = 0; i < n; i++) { const k = Math.floor(i / 3 / share) % g.n; c.x[i] = c.px[i] = g.x[k]; c.y[i] = c.py[i] = g.y[k]; } hear.crackle?.(loud); };   // each star ends in a crackle

  function flash(x, y, R, hue) { // capped and soft, never a strobe
    flashes.push({ x, y, R, hue, t: 0 }); const many = 1 + flashes.length * 0.35; light.to = min(0.85, light.to + (0.28 + R / 170) / many); light.rgb = HUE[hue][2].split(',').map(Number);
  }
  function burst(q) {
    const hue = HUE[q.hue] ? q.hue : 'gold'; (BURST[q.kind] || BURST.peony)(q.x, q.y, q.R, hue, q); flash(q.x, q.y, Math.min(q.R, 80), q.kind === 'willow' ? 'gold' : hue); hear.open?.(q, q.x);
    if (!scene.calm && q.R > 24) { smoke.push({ x: q.x, y: q.y, r: q.R * 0.55, t: 0, side: rand(0.6, 1.3), a: rand(0, 6) }); if (smoke.length > 12) smoke.shift(); }
  }
  // Up it goes. from, to: [x, y]. dud: it only coughs and falls back.
  function launch(q, from, to, { dud = false, time = 0.62 + q.size * 0.3 } = {}) {
    if (scene.calm) { if (!dud) burst({ ...q, x: to[0], y: to[1] }); return; }
    climbs.push({ q, from, to, t: 0, time: dud ? 1.5 : time, dud, x: from[0], y: from[1], px: from[0], py: from[1], sway: rand(0, 6) }); hear.launch?.(q, dud, from[0]);
  }

  function sheets() { // the glow in the air is a picture that slowly goes dark. One dot for every point of the screen is enough, and soft
    const w = max(1, Math.round(scene.W)), h = max(1, Math.round(scene.H)); if (T?.width === w && T.height === h) return; T = document.createElement('canvas'); T.width = w; T.height = h; G = document.createElement('canvas'); G.width = Math.ceil(w / 5); G.height = Math.ceil(h / 5); quiet = 0;
  }
  function into(c, d, base) { c.setTransform(d * scene.s, 0, 0, d * scene.s, d * scene.W / 2, d * base); }
  function line(c, g, back) { // every spark of a group, as one line
    const dim = g.life / g.max, skip = g.twinkle && dim > 0.45 ? min(0.85, (dim - 0.45) * 1.7 * g.twinkle + (g.twinkle > 1.5 ? 0.4 : 0)) : 0; c.beginPath();
    for (let i = 0; i < g.n; i++) { if (skip && ((i * 7919 + tick * 104729) % 1009) / 1009 < skip) continue; if (back) c.moveTo(g.px[i], g.py[i]); else c.moveTo(g.x[i] - g.u[i] * 0.014, g.y[i] - g.v[i] * 0.014); c.lineTo(g.x[i], g.y[i] + 0.01); } c.stroke();
  }
  return {
    light, get busy() { return climbs.length + groups.length + flashes.length > 0; }, get sparks() { return groups.reduce((n, g) => n + g.n, 0); }, launch, burst,
    clear() { climbs = []; groups = []; flashes = []; smoke = []; light.a = light.to = 0; T = null; },
    step(dt, base) {
      sheets(); if (!dt) return; tick++; const t = T.getContext('2d'), alive = climbs.length + groups.length > 0; quiet = alive ? 0 : quiet + dt;
      if (quiet < 4) { owed += dt * 2.1; const a = 1 - exp(-owed); if (a > 0.1) { owed = 0; t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'destination-out'; t.globalAlpha = 1; t.fillStyle = `rgba(0,0,0,${a})`; t.fillRect(0, 0, T.width, T.height); } if (quiet > 2.6) t.clearRect(0, 0, T.width, T.height); }   // in steps, because very small ones round to nothing
      into(t, 1, base); t.globalCompositeOperation = 'source-over';   // colours over colours: added up they would all burn out to white
      t.lineCap = 'round';
      climbs = climbs.filter(b => {
        b.t += dt; const k = min(1, b.t / b.time), up = b.dud ? k : 1 - (1 - k) ** 2; b.px = b.x; b.py = b.y; b.x = b.from[0] + (b.to[0] - b.from[0]) * (b.dud ? k : 1 - (1 - k) ** 1.4) + Math.sin(b.t * (b.dud ? 13 : 17) + b.sway) * (b.dud ? 4 : 0.7); b.y = b.from[1] + (b.to[1] - b.from[1]) * up - (b.dud ? Math.sin(k * Math.PI) * 78 : 0);
        if (!b.dud) { t.globalAlpha = 0.9 * (1 - k * 0.5); t.strokeStyle = '#ffb648'; t.lineWidth = b.q.kind === 'comet' ? 3.4 : 1.6 + b.q.size; t.beginPath(); t.moveTo(b.px, b.py); t.lineTo(b.x, b.y); t.stroke(); t.lineWidth = 0.9; t.beginPath(); for (let i = 0; i < 3; i++) { const x = b.x + rand(-1, 1), y = b.y + rand(0, 8); t.moveTo(x, y); t.lineTo(x + rand(-3, 3), y + rand(3, 9)); } t.stroke(); }
        else if (k < 0.62) smoke.push({ x: b.x, y: b.y, r: 3 + k * 4, t: 2.6, side: 0.4, a: 1, grey: true });
        if (k < 1) return true; if (b.dud) { group(b.x, b.y, 11, 13, 'silver', () => [rand(-0.7, 0.7), rand(-1.6, -0.5)], { max: 0.7, drag: 2, g: 110, w: 1.2, head: 0.9 }); hear.plop?.(b.x); } else burst({ ...b.q, x: b.to[0], y: b.to[1] }); return false;
      });
      const old = groups, lit = flashes; groups = []; flashes = [];   // what is born now joins afterwards
      groups = old.filter(g => {
        g.life += dt; if (g.still) return g.life < g.max; g.px.set(g.x); g.py.set(g.y); move(g, dt); const k = g.life / g.max, a = min(1, (1 - k) * 1.8); t.globalAlpha = a * 0.85 * g.trail * (g.life < g.late ? 0.12 : 1); t.strokeStyle = HUE[g.turns && k > 0.42 ? g.turns : g.hue][0]; t.lineWidth = g.w * (1.35 - k * 0.6); line(t, g, true);
        if (g.then && k > (g.max < 1 ? 0.98 : 0.6)) { const f = g.then; g.then = null; f(g); } return k < 1;
      }).concat(groups);
      flashes = lit.filter(f => { if (f.wait != null) { if ((f.wait -= dt) > 0) return true; f.go(); return false; } f.t += dt; return f.t < 0.5; }).concat(flashes);
      smoke = smoke.filter(m => (m.t += dt) < (m.grey ? 3.6 : 5)); for (const m of smoke) { m.x += (5 + 5 * m.side) * dt; m.y -= 2.5 * dt; m.r += (m.grey ? 5 : 7) * dt; }
      light.to *= exp(-dt * 2.6); light.a += (light.to - light.a) * (1 - exp(-dt * (light.to > light.a ? 13 : 5)));
    },
    // behind everything: smoke that later bursts light up, and the light in the air
    back(c, base) {
      const { s } = scene, X = x => scene.W / 2 + x * s, Y = y => base + y * s, soft = (key, rgb) => scene.stamp('soft ' + key, 64, 64, q => { const g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.35, `rgba(${rgb},.42)`); g.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = g; q.fillRect(0, 0, 64, 64); });
      for (const m of smoke) { const k = m.t / (m.grey ? 3.6 : 5), r = m.r * s; c.globalAlpha = (m.grey ? 0.3 : 0.07 + light.a * 0.13) * Math.sin(min(1, k * 1.06 + 0.06) * Math.PI); c.drawImage(soft('smoke', '176,166,205'), X(m.x) - r * 1.5, Y(m.y) - r, r * 3, r * 2); }
      c.globalCompositeOperation = 'lighter'; for (const f of flashes) if (f.wait == null) { const k = f.t / 0.5, r = f.R * (1.1 + k * 0.7) * s; c.globalAlpha = 0.5 * (1 - k) ** 2 * min(1, f.t * 22) / (1 + flashes.length * 0.18); c.drawImage(soft(f.hue, HUE[f.hue][2]), X(f.x) - r, Y(f.y) - r, r * 2, r * 2); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    },
    front(c, base) { // the trails, their glow, and the bright heads
      if (quiet < 2.6 && !scene.calm) { const g = G.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(T, 0, 0, G.width, G.height); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; c.drawImage(G, 0, 0, scene.W, scene.H); c.globalAlpha = 1; c.drawImage(T, 0, 0, scene.W, scene.H); }
      c.save(); c.translate(scene.W / 2, base); c.scale(scene.s, scene.s); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
      for (const g of groups) {
        const k = g.life / g.max, tint = HUE[g.turns && k > 0.42 ? g.turns : g.hue];
        if (g.still) { const a = Math.sin(k * Math.PI) ** 0.7; c.globalAlpha = a * 0.9; c.strokeStyle = tint[0]; c.lineWidth = g.dots ? g.head * 1.5 : g.w; line(c, { ...g, life: 0 }, true); continue; }
        c.globalAlpha = min(1, (1 - k) * 2.2) * 0.95; if (g.dots) { c.strokeStyle = tint[0]; c.lineWidth = g.head * 1.9; line(c, g, false); } c.strokeStyle = k < 0.22 || g.dots ? tint[1] : tint[0]; c.lineWidth = g.head * (g.dots ? 0.8 : 1.3 - k * 0.6); line(c, g, false);
      }
      for (const b of climbs) { c.globalAlpha = 1; c.fillStyle = b.dud ? '#ffb27a' : '#fff6da'; if (!b.dud || b.t < 0.5) dot(c, b.x, b.y, b.dud ? 1.1 : 1.3 + b.q.size * 0.9); if (b.dud) { c.globalCompositeOperation = 'source-over'; c.save(); c.translate(b.x, b.y); c.rotate(b.t * 5); c.fillStyle = '#8d86a3'; c.fillRect(-1.6, -5, 3.2, 8); c.restore(); c.globalCompositeOperation = 'lighter'; } }
      c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    },
    // the sea holds it all upside down. y0, y1: where the water begins and ends on the screen, sky: how much of the sky it holds
    mirror(c, y0, y1, sky, time) {
      if (quiet >= 2.6 || scene.calm || !T) return; const n = 13, h = (y1 - y0) / n, k = T.height / scene.H; c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) { const top = max(0, y0 - (i + 1) / n * sky), deep = min(sky / n, y0); c.globalAlpha = 0.62 - i * 0.025; const x = Math.sin(time * 2.1 + i * 1.9) * (1 + i * 0.7) * scene.s; c.drawImage(T, 0, top * k, T.width, max(1, deep * k), x, y0 + i * h, scene.W, h + 0.6); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    },
  };
}
