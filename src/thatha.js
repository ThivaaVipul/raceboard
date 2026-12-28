// Thatha, the grandfather who makes the lanterns: a white shirt, a white moustache, and glasses that slide down his nose. Big in the
// workshop, where he works beside the lantern, and small on his bench in the yard. In tuk units, up is minus.
import { box, dot } from './places.js';
import { SKIN } from './crowd.js';

const S = SKIN[0], SHADE = '#6b3f28', LIGHT = '#a8714d', WHITE = '#f4f1ea', FOLD = '#cfc8d6', HAIR = '#f3f1f5', GREY = '#c9c4d2', DARK = '#2b1d22';
const line = (c, color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const curve = (c, color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); };
const oval = (c, color, x, y, rx, ry, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); };
const shape = (c, color, draw) => { c.fillStyle = color; c.beginPath(); draw(c); c.fill(); };
const across = (c, x0, x1, ...stops) => { const g = c.createLinearGradient(x0, 0, x1, 0); for (const [at, v] of stops) g.addColorStop(at, v); return g; };

export const SLEEVE = { a: 50, b: 47, sleeve: ['#b9b2c4', WHITE, '#ddd6e2'], bangles: false };   // his arms, for arm() in kitchenart.js
export function body(c) { // 84 by 100, his neck at 42, 12
  c.translate(42, 12); c.fillStyle = across(c, -7, 7, [0, SHADE], [0.6, S]); c.fillRect(-6.4, -10, 12.8, 20); for (const x of [-2.6, 2.6]) line(c, 'rgba(70,34,20,.45)', 0.9, [x, -4], [x * 0.7, 4]);
  shape(c, across(c, -29, 29, [0, FOLD], [0.45, WHITE], [0.9, '#ffffff'], [1, '#e2dce8']), q => { q.moveTo(-9, 0); q.quadraticCurveTo(-26, 3, -29, 14); q.lineTo(-26, 50); q.lineTo(-29, 92); q.lineTo(29, 92); q.lineTo(26, 50); q.lineTo(29, 14); q.quadraticCurveTo(26, 3, 9, 0); q.lineTo(0, 13); });
  shape(c, S, q => { q.moveTo(-7, 0); q.lineTo(0, 13); q.lineTo(7, 0); q.lineTo(5, -4); q.lineTo(-5, -4); }); shape(c, '#ffffff', q => { q.moveTo(-9, -2); q.lineTo(-11, 5); q.lineTo(-3.4, 14); q.lineTo(0, 12.600); }); shape(c, '#eee9f2', q => { q.moveTo(9, -2); q.lineTo(11, 5); q.lineTo(3.4, 14); q.lineTo(0, 12.6); }); line(c, 'rgba(90,76,110,.35)', 0.8, [-11, 5], [-3.4, 14], [0, 12.6], [3.4, 14], [11, 5]);
  line(c, 'rgba(90,76,110,.32)', 0.9, [1, 14], [1, 92]); for (let y = 24; y < 92; y += 15) { c.fillStyle = '#b9b2c4'; dot(c, -1.6, y, 1.3); } box(c, 8, 26, 14, 16, 1.6, '#f7f4fa'); c.strokeStyle = 'rgba(90,76,110,.35)'; c.lineWidth = 0.8; c.strokeRect(8.4, 26.4, 13.2, 15.2); line(c, '#2f6fc4', 1.9, [12, 21.500], [12, 30]); line(c, '#ffcf24', 1.2, [12, 21], [12, 23]); line(c, '#8a5730', 1.7, [17, 22.5], [17, 30]);
  curve(c, 'rgba(90,76,110,.22)', 1.2, -21, 20, -17, 44, -21, 70); curve(c, 'rgba(90,76,110,.18)', 1.2, 21, 48, 17, 62, 22, 84);
}
const FACE = { calm: 0, happy: 1, worry: 2, proud: 3 };
export function head(c, mood, look, shut) { // 66 by 62, the middle of his face at 33, 32. look: -1 to 1, where his eyes go
  c.translate(33, 32); const m = FACE[mood], e = look * 1.3, x0 = look * 0.8;
  for (const s of [-1, 1]) { oval(c, GREY, s * 13.6, -3, 5, 8); oval(c, HAIR, s * 14, -4, 4.4, 7.4); oval(c, HAIR, s * 14.6, 2, 3, 4); }
  for (const s of [-1, 1]) { oval(c, SHADE, s * 15, 3.4, 3.2, 4.8); oval(c, S, s * 14.8, 3, 2.4, 3.9); curve(c, 'rgba(70,34,20,.5)', 0.8, s * 15.6, 1, s * 13.6, 3, s * 15.4, 5); }
  shape(c, across(c, -15, 15, [0, SHADE], [0.35, S], [0.8, LIGHT], [1, S]), q => { q.moveTo(-14, -3); q.bezierCurveTo(-14.6, 9, -9, 18, 0, 18.2); q.bezierCurveTo(9, 18, 14.6, 9, 14, -3); q.bezierCurveTo(14, -21, -14, -21, -14, -3); });
  oval(c, 'rgba(255,235,215,.3)', 4, -12, 6, 2.6, 0.2);   // light on his head
  shape(c, HAIR, q => { q.moveTo(-15.4, 1); q.bezierCurveTo(-18, -10, -13, -17, -8, -17.6); q.bezierCurveTo(-12, -13, -12.6, -7, -13, -1); }); shape(c, HAIR, q => { q.moveTo(15.4, 1); q.bezierCurveTo(18, -10, 13, -17, 8, -17.6); q.bezierCurveTo(12, -13, 12.6, -7, 13, -1); }); curve(c, GREY, 0.8, -15, -3, -15, -11, -10, -15.4); curve(c, GREY, 0.8, 15, -3, 15, -11, 10, -15.4); for (const i of [-3, 0, 3]) curve(c, 'rgba(243,241,245,.75)', 0.8, i, -17.4, i * 1.4 + 1, -20, i * 1.8 + 3, -18.6);
  for (const y of [-10.6, -8.2]) curve(c, 'rgba(90,46,28,.4)', 0.7, -5 + x0, y, x0, y - (m === 2 ? 1.6 : 0.7), 5 + x0, y); for (const s of [-1, 1]) { oval(c, 'rgba(220,90,80,.2)', s * 9, 7, 3.6, 2.4); if (m === 1 || m === 3) for (const k of [-1, 1]) line(c, 'rgba(90,46,28,.45)', 0.7, [s * 11.6, 1.5], [s * 13.6, 1.5 + k * 1.6]); }
  for (const s of [-1, 1]) { const x = s * 6 + x0; if (shut || m === 1 || m === 3) curve(c, DARK, 1.5, x - 3, m === 1 || m === 3 ? 2 : 1.2, x, m === 1 || m === 3 ? -2 : 3.2, x + 3, m === 1 || m === 3 ? 2 : 1.2); else { oval(c, '#fffaf4', x, 1, 3.2, m === 2 ? 3.3 : 2.4); c.fillStyle = '#2c1712'; dot(c, x + e, m === 2 ? 1 : 1.7, 1.8); c.fillStyle = '#fff'; dot(c, x + e + 0.6, m === 2 ? 0.3 : 1, 0.6); curve(c, DARK, 1.1, x - 3.4, 0.4, x, m === 2 ? -4 : -2.6, x + 3.4, 0.4); }
    const b = m === 2 ? -8 : -6.6, low = m === 2 ? 1.4 : -0.4; curve(c, GREY, 3.1, x - 4, b + (s < 0 ? low : 0.4) + 0.5, x, b - 1.5, x + 4, b + (s < 0 ? 0.4 : low) + 0.5); curve(c, HAIR, 2.5, x - 4, b + (s < 0 ? low : 0.4), x, b - 2, x + 4, b + (s < 0 ? 0.4 : low)); }
  // nose, glasses, moustache, mouth
  curve(c, 'rgba(80,38,24,.7)', 1.2, x0 + 0.8, 1.6, 3.4 + x0, 7, -1.2 + x0, 7.4); oval(c, 'rgba(255,235,215,.25)', x0 + 1, 5.6, 1.3, 1); for (const s of [-1, 1]) { const x = s * 6 + x0; oval(c, 'rgba(210,236,255,.16)', x, 1.6, 5, 4.8); c.strokeStyle = '#4b3a2c'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x, 1.6, 5, 4.8, 0, 0, 7); c.stroke(); curve(c, 'rgba(255,255,255,.7)', 0.8, x - 3.2, 0, x - 2.6, -1.8, x - 0.8, -2.2); line(c, '#4b3a2c', 1, [x + s * 5, 1], [s * 14.6, 0.4]); } curve(c, '#4b3a2c', 1.1, x0 - 1.1, 1, x0, -0.2, x0 + 1.1, 1);
  const x = look * 0.6; if (m === 1) { shape(c, '#6b1420', q => { q.moveTo(x - 5.4, 10.6); q.quadraticCurveTo(x, 12, x + 5.4, 10.6); q.quadraticCurveTo(x + 4, 16.2, x, 16.2); q.quadraticCurveTo(x - 4, 16.2, x - 5.4, 10.6); }); oval(c, '#e0606a', x, 15, 2.200, 0.9); } else if (m === 2) oval(c, '#5a1420', x, 13.2, 2.2, 2.2); else curve(c, '#7a2f30', 1.7, x - 4.2, 12, x, m === 3 ? 16.4 : 14.4, x + 4.2, 12);
  for (const [color, d] of [[GREY, 0.7], [HAIR, 0]]) for (const s of [-1, 1]) shape(c, color, q => { q.moveTo(x, 8 + d); q.bezierCurveTo(x + s * 3, 7.2 + d, x + s * 7, 8.6 + d, x + s * 9.4, (m === 1 || m === 3 ? 9.4 : 12) + d); q.bezierCurveTo(x + s * 6.4, 12.4 + d, x + s * 2.4, 12 + d, x, 10.6 + d); });
}
// ---- on his bench in the yard. 92 by 84, his feet at 40, 80. pose: 0 at work, 1 and 2 waving. blinking: his eyes are shut
export function seated(c, pose, night) {
  c.translate(40, 80); c.lineCap = 'round'; const wood = night ? ['#6b4a3a', '#4d3230'] : ['#a8713f', '#7a4a2c'];
  for (const x of [-20, 22]) box(c, x, -20, 4, 20, 0.8, wood[1]); box(c, -25, -24, 56, 5, 1.2, wood[0]); c.fillStyle = 'rgba(255,235,200,.4)'; c.fillRect(-25, -24, 56, 1);
  // sarong, legs and slippers: he sits with his face to you
  shape(c, across(c, -14, 16, [0, '#4f2540'], [0.6, '#7a3a5e'], [1, '#5f2c4a']), q => { q.moveTo(-12, -34); q.lineTo(12, -34); q.quadraticCurveTo(17, -25, 15, -4); q.lineTo(-13, -4); q.quadraticCurveTo(-16, -25, -12, -34); }); c.strokeStyle = 'rgba(255,220,150,.5)'; c.lineWidth = 0.7; c.beginPath(); for (const x of [-8, -3, 3, 9]) { c.moveTo(x * 0.9, -28); c.lineTo(x * 1.15, -4); } for (const y of [-22, -14, -7]) { c.moveTo(-14, y); c.lineTo(15, y); } c.stroke();
  for (const x of [-7, 8]) { line(c, S, 4, [x, -4], [x, -1.5]); oval(c, DARK, x + 1, -0.6, 4.4, 1.7); }
  // body, arms and head
  const arm = (x, e, h) => { line(c, SHADE, 5.4, [x, -54], e, h); line(c, S, 4.4, [x, -54.300], e, h); line(c, FOLD, 7, [x, -54], [x + (e[0] - x) * 0.72, -54 + (e[1] + 54) * 0.72]); line(c, WHITE, 6, [x, -54.4], [x + (e[0] - x) * 0.7, -54.4 + (e[1] + 54) * 0.7]); c.fillStyle = S; dot(c, h[0], h[1], 3); };
  shape(c, across(c, -13, 13, [0, FOLD], [0.5, WHITE], [1, '#ffffff']), q => { q.moveTo(-4, -60); q.quadraticCurveTo(-12, -59, -13, -53); q.lineTo(-13, -31); q.lineTo(13, -31); q.lineTo(13, -53); q.quadraticCurveTo(12, -59, 4, -60); }); line(c, 'rgba(90,76,110,.35)', 0.7, [0, -55], [0, -32]); shape(c, S, q => { q.moveTo(-3.600, -61); q.lineTo(0, -54.500); q.lineTo(3.6, -61); });
  arm(-11, [-15, -44], [-5, -37]); if (pose) arm(11, [20, -58], pose === 1 ? [15, -71] : [24, -70]); else arm(11, [16, -44], [8, -37.500]);
  c.save(); c.translate(0.4, -69); c.scale(0.58, 0.58); c.translate(-33, -32); head(c, pose ? 'happy' : 'calm', pose ? 0.4 : 0.2, false); c.restore();
}
export function work(c) { // what lies beside him on the bench: 26 by 26, its foot at 13, 25. Sticks, red and yellow paper
  c.translate(13, 25); for (const [x, y, w, f] of [[-9, -3, 19, '#ffcf24'], [-7, -5.6, 18, '#e5303c'], [-8, -8, 17, '#2fae62']]) { box(c, x, y, w, 3, 0.8, f); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x, y, w, 0.8); } line(c, '#d9ae66', 1.3, [-9, -10], [9, -20]); line(c, '#b5813c', 1.3, [-10, -12], [7, -21]);
}
