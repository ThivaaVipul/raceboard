// The veranda where Thatha makes his lanterns, drawn: the night outside, the posts and the roof, the table, and the things on it.
// In tuk units: x from the middle of the screen, y from its lower edge, up is minus. TOP is the edge of the table he stands behind.
import { box, dot, palm } from './places.js';
import { dice, grain } from './light.js';
import { flame, lamp } from './yardart.js';

export const TOP = -56, SHOULDER = TOP - 90, AT = [46, -146], BUNDLE = -166, PASTE = -112, PILE = 138, BOX = -62, OIL = 182;   // where things are
export const beamY = h => Math.max(-h + 34, -258);
const line = (c, color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const curve = (c, color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); };
const oval = (c, color, x, y, rx, ry, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); };
const shape = (c, color, draw) => { c.fillStyle = color; c.beginPath(); draw(c); c.fill(); };
const across = (c, x0, x1, ...stops) => { const g = c.createLinearGradient(x0, 0, x1, 0); for (const [at, v] of stops) g.addColorStop(at, v); return g; };
const down = (c, y0, y1, ...stops) => { const g = c.createLinearGradient(0, y0, 0, y1); for (const [at, v] of stops) g.addColorStop(at, v); return g; };
const round = (c, x, y, r, ...stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); for (const [at, v] of stops) g.addColorStop(at, v); return g; };

// ---- the neighbours, whose lanterns come on when yours does: x, how far away they are, the colour
export const HOMES = [[-178, 0.8, 1], [-120, 0.62, 3], [120, 0.7, 0], [172, 0.86, 2], [-262, 0.9, 4], [250, 0.7, 5], [318, 0.9, 1], [-344, 0.7, 0], [412, 0.8, 3], [-430, 0.86, 2]];
const FOOT = -108;
const DARK = { leaf: ['#1d2a4d', '#172142'], trunk: '#241c40' };
export function room(c, w, h) { // w by h, its middle at the lower edge is 0, 0
  c.translate(w / 2, h); const L = -w / 2, up = -h, by = beamY(h);
  c.fillStyle = down(c, up, FOOT, [0, '#120c33'], [0.5, '#272058'], [0.85, '#54407a'], [1, '#7a5484']); c.fillRect(L, up, w, h); const r = dice(17); c.fillStyle = '#fff4e6'; for (let i = 0; i < w / 6; i++) { c.globalAlpha = 0.25 + r() * 0.65; dot(c, L + r() * w, by + 8 + r() * 96, 0.4 + r() * 0.7); } c.globalAlpha = 1;
  c.fillStyle = round(c, -84, by + 34, 70, [0, 'rgba(255,236,200,.38)'], [0.3, 'rgba(255,230,200,.13)'], [1, 'rgba(255,230,200,0)']); c.fillRect(-160, by - 40, 160, 160); oval(c, '#ffeccb', -84, by + 34, 11, 11); oval(c, 'rgba(210,180,170,.5)', -88, by + 31, 2.8, 2.2); oval(c, 'rgba(210,180,170,.42)', -81, by + 39, 2, 1.7);
  // hills, trees and the houses across the lane
  shape(c, '#3a2f66', q => { q.moveTo(L, FOOT); for (let x = L; x <= -L + 8; x += 8) q.lineTo(x, FOOT - 30 - Math.sin(x * 0.013 + 1) * 13 - Math.sin(x * 0.034) * 6); q.lineTo(-L, FOOT); }); shape(c, '#2b2453', q => { q.moveTo(L, FOOT + 4); for (let x = L; x <= -L + 7; x += 7) q.lineTo(x, FOOT - 15 - Math.abs(Math.sin(x * 0.05 + 2)) * 9 - Math.sin(x * 0.021) * 5); q.lineTo(-L, FOOT + 4); });
  for (const [x, k] of HOMES) if (Math.abs(x) < w / 2 + 40) home(c, x, FOOT + 6, k); for (const [x, k] of [[-152, 0.62], [74, 0.5], [208, 0.74], [-300, 0.8], [372, 0.8]]) if (Math.abs(x) < w / 2 + 40) { c.save(); c.translate(x - 50 * k, FOOT + 6 - 133 * k); c.scale(k, k); palm(c, DARK); c.restore(); }
  // the garden, then the low wall of the veranda
  c.fillStyle = down(c, FOOT, FOOT + 14, [0, '#241f46'], [1, '#1c1938']); c.fillRect(L, FOOT + 2, w, 40); for (let i = 0; i < w / 9; i++) { const x = L + r() * w; curve(c, i % 2 ? '#2f3a5a' : '#27304f', 1.6, x, FOOT + 10, x + r() * 8 - 4, FOOT - 1, x + r() * 14 - 7, FOOT - 5 - r() * 5); }
  c.fillStyle = down(c, FOOT + 8, TOP, [0, '#8f7f92'], [0.1, '#75677f'], [1, '#4c4260']); c.fillRect(L, FOOT + 8, w, 60); box(c, L - 4, FOOT + 3, w + 8, 7, 1.4, '#a8566a'); c.fillStyle = 'rgba(255,225,205,.35)'; c.fillRect(L, FOOT + 3, w, 1.2); c.fillStyle = 'rgba(24,12,44,.35)'; c.fillRect(L, FOOT + 10, w, 3); for (let x = L + 12; x < -L; x += 26) { oval(c, '#2a2148', x, FOOT + 28, 5.4, 9); oval(c, '#36305c', x + 0.8, FOOT + 29, 4.2, 7.6); }
  // posts of turned wood, the beam and the tiles above it
  const post = x => { box(c, x - 7, by, 14, TOP - by + 6, 1, '#4a2f38'); c.fillStyle = across(c, x - 7, x + 7, [0, 'rgba(20,8,30,.45)'], [0.6, 'rgba(255,205,160,.24)'], [1, 'rgba(20,8,30,.3)']); c.fillRect(x - 7, by, 14, TOP - by); for (const y of [by + 22, by + 27, FOOT - 8, FOOT - 3]) box(c, x - 9, y, 18, 3.4, 1.4, '#6b4650'); shape(c, '#5a3a45', q => { q.moveTo(x - 7, by + 12); q.quadraticCurveTo(x - 14, by + 12, x - 24, by + 10); q.lineTo(x + 24, by + 10); q.quadraticCurveTo(x + 14, by + 12, x + 7, by + 12); q.lineTo(x + 7, by + 22); q.lineTo(x - 7, by + 22); }); };
  for (const x of w > 620 ? [-296, 296] : [-Math.min(w / 2 - 3, 214), Math.min(w / 2 - 3, 214)]) post(x);
  c.fillStyle = down(c, up, by, [0, '#1d1226'], [1, '#3a2430']); c.fillRect(L, up, w, by - up + 2); for (let y = by - 9; y > up - 10; y -= 12) { c.fillStyle = '#4d2e38'; c.fillRect(L, y, w, 2.4); for (let x = L + (Math.round((by - y) / 12) % 2) * 9; x < -L; x += 18) { c.fillStyle = 'rgba(150,72,64,.24)'; c.beginPath(); c.roundRect(x + 1, y - 9, 16, 9, [0, 0, 6, 6]); c.fill(); } }
  box(c, L - 4, by, w + 8, 12, 1, '#5f3f4a'); c.fillStyle = '#7d5560'; c.fillRect(L, by, w, 2.4); c.fillStyle = 'rgba(18,6,30,.4)'; c.fillRect(L, by + 12, w, 4);
  c.save(); c.globalAlpha = 0.35; c.globalCompositeOperation = 'overlay'; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(L, up, w, h); c.restore();
}
function home(c, x, y, k) { // a small house across the lane, asleep
  c.save(); c.translate(x, y); c.scale(k, k); box(c, -26, -22, 52, 24, 1, '#40356a'); shape(c, '#2c2350', q => { q.moveTo(-33, -21); q.lineTo(-17, -38); q.lineTo(17, -38); q.lineTo(33, -21); }); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(-33, -22, 66, 1.4); for (const q of [-18, 9]) { box(c, q, -16, 9, 9, 0.6, '#ffcf7a'); c.strokeStyle = '#2c2350'; c.lineWidth = 1; c.beginPath(); c.moveTo(q + 4.5, -16); c.lineTo(q + 4.500, -7); c.stroke(); } box(c, -4, -15, 8, 17, 0.6, '#241c45'); line(c, '#6b5c94', 1, [27, -22], [27, -14]); c.restore();
}
export const lampOf = ([x, k]) => [x + 27 * k, FOOT + 6 - 10 * k];   // where the lantern of that house hangs

export function table(c, w) { // w by 68, planks polished by many hands, from the back edge down to the floor
  c.translate(w / 2, 10 - TOP); const L = -w / 2, y = TOP - 10; c.fillStyle = down(c, y, y + 22, [0, '#5b3642'], [0.5, '#84535a'], [1, '#744750']); c.fillRect(L, y, w, 20); const r = dice(22); for (let i = 0; i < w / 14; i++) { const x = L + r() * w, q = y + 2 + r() * 15; curve(c, 'rgba(40,14,34,.28)', 0.7, x, q, x + 20, q + 1.4, x + 34 + r() * 30, q); } for (const q of [6, 13]) { c.fillStyle = 'rgba(30,10,30,.35)'; c.fillRect(L, y + q, w, 0.9); } c.fillStyle = 'rgba(255,215,185,.42)'; c.fillRect(L, y, w, 1); c.fillStyle = 'rgba(255,215,185,.2)'; c.fillRect(L, y + 18.6, w, 1.4);
  c.fillStyle = down(c, y + 20, 10, [0, '#3f2736'], [1, '#231628']); c.fillRect(L, y + 20, w, 60); c.fillStyle = 'rgba(16,4,24,.5)'; c.fillRect(L, y + 20, w, 5); for (let x = L + 40 + (w / 2 % 96); x < -L; x += 96) { box(c, x - 34, y + 30, 68, 26, 2, '#4d3140'); c.strokeStyle = 'rgba(20,6,28,.5)'; c.lineWidth = 1; c.strokeRect(x - 34, y + 30, 68, 26); oval(c, '#ffcf6a', x, y + 43, 3, 3); oval(c, '#b8860a', x, y + 44, 2.2, 1.4); }
}
// ---- on the table. 0, 0 is where each stands
export function bundle(c, n) { // a clay pot with bamboo sticks, n of them left
  oval(c, 'rgba(16,4,24,.4)', 0, 2, 20, 4); for (let i = 0; i < n; i++) { const x = -8 + (i * 5.3) % 16, t = (i * 7.1) % 13 - 6; line(c, '#7a5226', 3, [x, -14], [x + t, -78 - (i * 11) % 14]); line(c, '#dcb26a', 2, [x, -14], [x + t, -78 - (i * 11) % 14]); }
  shape(c, across(c, -15, 15, [0, '#5f2519'], [0.6, '#b5563a'], [0.82, '#d98259'], [1, '#8f3f2a']), q => { q.moveTo(-12, -26); q.bezierCurveTo(-20, -18, -17, 0, -10, 1); q.lineTo(10, 1); q.bezierCurveTo(17, 0, 20, -18, 12, -26); q.quadraticCurveTo(0, -21, -12, -26); }); curve(c, 'rgba(255,220,180,.6)', 1, -12, -25.500, 0, -20.6, 12, -25.5); for (let i = 0; i < 5; i++) curve(c, 'rgba(255,225,190,.5)', 0.9, -13 + i * 5.4, -11, -10.4 + i * 5.4, -14, -7.6 + i * 5.4, -11);
}
export function paste(c) { oval(c, 'rgba(16,4,24,.4)', 0, 1.6, 17, 3.4); shape(c, across(c, -15, 15, [0, '#a9b4cc'], [0.6, '#ffffff'], [1, '#b9c3d6']), q => { q.moveTo(-15, -11); q.quadraticCurveTo(-12, 2, -6, 2); q.lineTo(6, 2); q.quadraticCurveTo(12, 2, 15, -11); }); oval(c, '#dfe6f2', 0, -11, 15, 4); oval(c, '#fff8e6', 0, -10.6, 12.6, 3); curve(c, '#fff', 1.4, -6, -11.4, 0, -9, 6, -10.8); curve(c, '#2f6fc4', 1.1, -13.6, -5.4, 0, -1.6, 13.6, -5.4); }
export function brush(c) { line(c, '#6b4028', 3, [0, 0], [9, -26]); line(c, '#b5814c', 1.6, [0, 0], [9, -26]); box(c, -2.6, -1.6, 5.2, 5, 1, '#c9d0de'); shape(c, '#fff8e6', q => { q.moveTo(-2.4, 3); q.lineTo(2.4, 3); q.quadraticCurveTo(2, 9, -1.4, 11); q.quadraticCurveTo(-3, 7, -2.4, 3); }); }
export function spool(c) { oval(c, 'rgba(16,4,24,.4)', 0, 1.6, 11, 2.6); box(c, -9, -3, 18, 4, 1.4, '#b5814c'); box(c, -6.4, -13, 12.8, 11, 1, '#fff7e6'); for (let i = 0; i < 4; i++) line(c, 'rgba(150,120,90,.5)', 0.7, [-6, -11 + i * 2.5], [6, -10 + i * 2.5]); box(c, -9, -16, 18, 4, 1.4, '#c9975c'); }
export function sheets(c, a, b, left = 1) { // the paper still to be used: a over b
  oval(c, 'rgba(16,4,24,.4)', 0, 3, 31, 5); for (const [i, f] of [b, b, a, a, a].entries()) { if (i >= 5 - Math.round((1 - left) * 3)) break; c.save(); c.translate((i * 3.7) % 4 - 2, -i * 2.2); c.rotate(((i * 1.9) % 1 - 0.5) * 0.05); shape(c, f, q => { q.moveTo(-22, -7); q.lineTo(24, -7); q.lineTo(28, 2); q.lineTo(-28, 2); }); line(c, 'rgba(255,255,255,.4)', 0.8, [-22, -7], [24, -7]); line(c, 'rgba(40,6,30,.3)', 0.8, [-28, 2], [28, 2]); c.restore(); }
}
export function matches(c, open) { oval(c, 'rgba(16,4,24,.4)', 0, 1.4, 13, 2.6); if (open) { box(c, 2, -7, 15, 7, 0.8, '#efe0bf'); for (let i = 0; i < 4; i++) { line(c, '#e9d6ae', 1.1, [6, -5.6 + i * 1.6], [14, -5.6 + i * 1.6]); c.fillStyle = '#b3182c'; dot(c, 14.6, -5.6 + i * 1.6, 1.1); } } box(c, -11, -8.500, 22, 9, 1, '#d8323a'); box(c, -7, -7, 14, 6, 0.6, '#ffcf24'); oval(c, '#b3182c', 0, -4, 2.4, 2.2); c.fillStyle = '#5a2a30'; c.fillRect(-11, -1.4, 22, 1.9); }
export function match(c, t, lit, still) { line(c, '#e9d6ae', 2, [0, 0], [7, -15]); if (lit <= 0) { c.fillStyle = '#b3182c'; dot(c, 7.2, -15.6, 2); return; } line(c, '#3a2a2a', 2, [5.6, -12], [7, -15]); c.save(); c.translate(7, -14); c.scale(1.5 * lit, 1.5 * lit); flame(c, still ? 0.7 : t, 1); c.restore(); }
export function scissors(c, open) { // the point of the blades at 0, 0, the rings to the lower left
  for (const s of [-1, 1]) { c.save(); c.translate(-15, 8); c.rotate(s * open * 0.34); line(c, s < 0 ? '#8f98ab' : '#c3cbdb', 3.2, [0, 0], [14.5, -7.6]); line(c, '#f1f4fb', 0.9, [2, -1.6], [13.6, -7.6]); line(c, '#d8323a', 3, [0, 0], [-7, 3.6 + s * 2.4]); c.strokeStyle = '#d8323a'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(-11.4, 6 + s * 4.6, 4.8, 3.6, -0.45, 0, 7); c.stroke(); c.restore(); } oval(c, '#5b6478', -15, 8, 1.5, 1.5);
}
export function oil(c, t, still) { oval(c, 'rgba(16,4,24,.4)', 0, 1.6, 13, 3); c.save(); c.translate(-13, -13); c.scale(1.6, 1.6); lamp(c); c.restore(); c.save(); c.translate(9, -13); c.scale(1.7, 1.7 * (1 + (still ? 0 : Math.sin(t * 11) * 0.08))); flame(c, still ? 0.7 : t, 1); c.restore(); }
