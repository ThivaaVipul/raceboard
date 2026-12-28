// What stands in the yard, drawn once each and then stamped by src/yardworld.js. In tuk units; every drawing has its foot on the bottom
// edge of its picture. SIZE holds [wide, high, where its middle is].
import { rocket } from './beach.js';
import { ART } from './journey.js';
import { dice, grain } from './light.js';
import { box, dot, palm } from './places.js';
import { ROUTE } from './trip.js';

const line = (c, color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const poly = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
const oval = (c, color, x, y, rx, ry, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); };
const across = (c, x0, x1, ...stops) => { const g = c.createLinearGradient(x0, 0, x1, 0); for (const [at, v] of stops) g.addColorStop(at, v); return g; };
const down = (c, y0, y1, ...stops) => { const g = c.createLinearGradient(0, y0, 0, y1); for (const [at, v] of stops) g.addColorStop(at, v); return g; };
export const WIDE = 1240;   // how far the wall and the ground go on

// ---- the house: clay tiles, a veranda on white posts, a red floor polished with wax
export function house(c, night) { // 300 by 164, the walls from 20 to 280
  const f = 154, t = 60, wall = night ? '#e7bf6c' : '#fbe09a';
  box(c, 12, f - 1, 276, 11, 2, '#8f3b2c'); c.fillStyle = 'rgba(255,220,190,.4)'; c.fillRect(12, f - 1, 276, 1.6); box(c, 206, f + 4, 54, 6, 1.5, '#a94a38'); c.fillStyle = 'rgba(255,220,190,.35)'; c.fillRect(206, f + 4, 54, 1.4);
  c.fillStyle = wall; c.fillRect(20, t, 260, f - t); c.fillStyle = '#b5533c'; c.fillRect(20, f - 20, 260, 20); c.fillStyle = 'rgba(255,240,220,.35)'; c.fillRect(20, f - 20, 260, 1.2);
  const r = dice(17); for (let i = 0; i < 9; i++) { const x = 26 + r() * 246, l = 10 + r() * 18; c.fillStyle = down(c, f - 24 - l, f - 20, [0, 'rgba(120,70,40,0)'], [1, 'rgba(120,70,40,.16)']); c.fillRect(x, f - 24 - l, 3 + r() * 8, l + 4); }
  window_(c, 38, t + 20, 34, 42, night);
  // the door, one half of it open
  box(c, 214, t + 14, 40, f - t - 14, 1.5, '#fff7e6'); box(c, 217, t + 17, 34, f - t - 17, 0.6, night ? '#ffcf7a' : '#33203a'); if (night) { c.fillStyle = down(c, t + 17, f, [0, '#ffe5a4'], [1, '#e08d3e']); c.fillRect(217, t + 17, 34, f - t - 17); } else { c.fillStyle = 'rgba(255,214,140,.2)'; c.fillRect(232, t + 17, 19, f - t - 17); }
  oval(c, night ? '#c9762f' : '#5a3d52', 242, t + 34, 5, 6); poly(c, '#1f6f78', [217, t + 17], [230, t + 20], [230, f - 3], [217, f]); for (const y of [t + 24, t + 48]) { c.fillStyle = '#175860'; c.beginPath(); c.moveTo(219, y); c.lineTo(228, y + 1.4); c.lineTo(228, y + 18); c.lineTo(219, y + 19); c.fill(); } c.fillStyle = '#ffcf24'; dot(c, 228, t + 46, 1.2);
  line(c, '#e0313a', 1.2, [214, t + 13.6], [254, t + 13.6]); for (let i = 0; i < 9; i++) poly(c, i % 2 ? '#1f9a55' : '#36b069', [215 + i * 4.8, t + 14], [219 + i * 4.8, t + 14], [217 + i * 4.8, t + 22]);   // mango leaves over the door, for luck
  box(c, 262, t + 20, 9, 11, 2, '#5a3a2a'); c.fillStyle = '#ffe9a6'; c.fillRect(263.6, t + 22, 5.8, 7.4);
  c.fillStyle = down(c, t, t + 34, [0, 'rgba(48,14,46,.62)'], [1, 'rgba(48,14,46,0)']); c.fillRect(20, t, 260, 34);
  // posts, then the roof over them
  for (const x of [22, 80, 206, 270]) { box(c, x, t, 8, f - t, 1, '#fff7e6'); c.fillStyle = across(c, x, x + 8, [0, 'rgba(60,20,60,.28)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(60,20,60,.12)']); c.fillRect(x, t, 8, f - t); box(c, x - 2, f - 5, 12, 5, 1, '#efe2c8'); box(c, x - 2, t + 3, 12, 4, 1, '#efe2c8'); }
  tiles(c, 4, 296, t + 6, 44, 256, 11); c.fillStyle = '#7a4a35'; c.fillRect(6, t + 6, 288, 3); for (let x = 9; x < 294; x += 7) { c.fillStyle = '#c2654a'; c.beginPath(); c.arc(x, t + 6.4, 3.3, 0, Math.PI); c.fill(); c.fillStyle = 'rgba(60,14,20,.45)'; dot(c, x, t + 7, 1.7); }
  for (let x = 46; x < 256; x += 9) { c.fillStyle = '#c7694c'; c.beginPath(); c.roundRect(x, 8, 9.4, 7, 3); c.fill(); c.fillStyle = 'rgba(255,220,190,.32)'; c.fillRect(x + 1, 8.8, 7, 1.4); } box(c, 40, 7, 8, 9, 3, '#a94a38'); box(c, 252, 7, 8, 9, 3, '#a94a38');
}
function window_(c, x, y, w, h, night) {
  box(c, x - 3, y - 3, w + 6, h + 6, 1.5, '#fff7e6'); c.fillStyle = night ? down(c, y, y + h, [0, '#ffe5a4'], [1, '#f0a24a']) : down(c, y, y + h, [0, '#2f2342'], [1, '#6b5a7a']); c.fillRect(x, y, w, h);
  for (const [a, k] of [[x, 1], [x + w, -1]]) { c.fillStyle = night ? '#e8606c' : '#f0838a'; c.beginPath(); c.moveTo(a, y); c.lineTo(a + k * w * 0.42, y); c.quadraticCurveTo(a + k * w * 0.32, y + h * 0.55, a + k * w * 0.1, y + h * 0.72); c.lineTo(a, y + h * 0.76); c.fill(); }
  c.fillStyle = '#fff7e6'; c.fillRect(x + w / 2 - 1.2, y, 2.4, h); for (let i = 1; i < 5; i++) c.fillRect(x, y + i * h / 5 - 0.5, w, 1); if (!night) { c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(x + 4, y + h); c.lineTo(x + 18, y); c.lineTo(x + 26, y); c.lineTo(x + 12, y + h); c.fill(); }
  for (const k of [-1, 1]) { const a = k < 0 ? x - 3 : x + w + 3; poly(c, '#1f6f78', [a, y - 3], [a + k * 9, y - 0.5], [a + k * 9, y + h + 0.5], [a, y + h + 3]); c.strokeStyle = 'rgba(255,255,255,.26)'; c.lineWidth = 0.8; c.beginPath(); for (let v = y + 3; v < y + h; v += 3.6) { c.moveTo(a + k * 1.5, v); c.lineTo(a + k * 7.6, v); } c.stroke(); } box(c, x - 6, y + h + 3, w + 12, 3.4, 1, '#efe2c8');
}
function tiles(c, x0, x1, y0, x2, x3, y1) { // half round tiles, row over row
  c.fillStyle = '#b5533c'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x2, y1); c.lineTo(x3, y1); c.lineTo(x1, y0); c.fill(); c.save(); c.clip(); const rows = 13, h = (y0 - y1) / rows, r = dice(41);
  for (let i = rows; i >= 0; i--) { const y = y0 - i * h, f = i / rows, a = x0 + (x2 - x0) * f, b = x1 + (x3 - x1) * f, n = Math.round((x1 - x0) / 7), w = (b - a) / n; for (let j = 0; j < n; j++) { const x = a + j * w, q = r(); c.fillStyle = q > 0.86 ? '#d58a68' : q > 0.6 ? '#c2654a' : q > 0.2 ? '#b5533c' : '#96402f'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + w, y - h); c.lineTo(x + w, y - 1.4); c.quadraticCurveTo(x + w / 2, y + 1.6, x, y - 1.4); c.fill(); } }
  c.fillStyle = 'rgba(70,16,24,.34)'; for (let i = 0; i < rows; i++) { const y = y0 - i * h; c.fillRect(x0, y - 0.9, x1 - x0, 1.1); } for (let j = 0, n = Math.round((x1 - x0) / 7); j <= n; j++) { c.strokeStyle = 'rgba(60,14,24,.32)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x0 + (x1 - x0) * j / n, y0); c.lineTo(x2 + (x3 - x2) * j / n, y1); c.stroke(); c.strokeStyle = 'rgba(255,214,180,.24)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x0 + (x1 - x0) * (j + 0.55) / n, y0); c.lineTo(x2 + (x3 - x2) * (j + 0.55) / n, y1); c.stroke(); }
  for (let i = 0; i < 12; i++) oval(c, 'rgba(70,96,60,.22)', x0 + r() * (x1 - x0), y1 + 4 + r() * (y0 - y1), 5 + r() * 10, 2 + r() * 2.5); c.fillStyle = down(c, y1, y0, [0, 'rgba(255,214,170,.2)'], [0.5, 'rgba(255,214,170,0)'], [1, 'rgba(50,8,34,.26)']); c.fillRect(x0, y1, x1 - x0, y0 - y1); c.restore();
}

// Under the edge of the roof: white boards sawn into lace, as on old houses. And what climbs up at both ends of it. Drawn over the shelf.
export function lace(c) { // 300 by 12
  c.fillStyle = '#efe2c8'; c.fillRect(8, 0, 284, 3.4); c.fillStyle = '#fff7e6'; c.fillRect(8, 0, 284, 2.4); for (let x = 8; x < 290; x += 7.1) { c.beginPath(); c.moveTo(x, 2); c.lineTo(x + 7.1, 2); c.lineTo(x + 7.1, 4.6); c.quadraticCurveTo(x + 6.6, 7, x + 4.6, 7.2); c.lineTo(x + 3.55, 9.6); c.lineTo(x + 2.5, 7.2); c.quadraticCurveTo(x + 0.5, 7, x, 4.6); c.fill(); } c.fillStyle = 'rgba(70,30,50,.62)'; for (let x = 8; x < 290; x += 7.1) { dot(c, x + 3.55, 5.2, 1.15); dot(c, x, 3.8, 0.7); }
}
export function climber(c, right) { // 74 by 124: the post stands at 24, the edge of the roof is at 30
  const r = dice(right ? 88 : 61), hue = right ? ['#ffffff', '#ffe9b0', '#ffd24a'] : ['#ffb52e', '#ffd24a', '#c9661a'], path = []; for (let i = 0; i < 24; i++) path.push([22 + Math.sin(i * 0.8) * 5, 121 - i * 4, 6.5]); for (let i = 0; i < 13; i++) path.push([20 + i * 3.7, 26 - Math.sin(i / 12 * 3.14) * 9 + i * 0.3, 9 - i * 0.42]);
  line(c, '#6a4f3a', 1.8, ...path.slice(0, 24).map(([x, y]) => [x, y])); for (const [x, y, q] of path) for (let i = 0; i < 5; i++) { const a = r() * 6.283, l = r() * q; oval(c, ['#1f6338', '#2f8a4c', '#4fae58', '#7cc45c'][Math.floor(r() * 4)], x + Math.cos(a) * l, y + Math.sin(a) * l, 3.6, 1.9, r() * 3); }
  for (const [x, y, q] of path) if (r() > 0.34) { const a = r() * 6.283, fx = x + Math.cos(a) * q * 0.7, fy = y + Math.sin(a) * q * 0.7; for (let j = 0; j < 5; j++) oval(c, hue[j % 2], fx + Math.cos(j * 1.257) * 1.8, fy + Math.sin(j * 1.257) * 1.7, 1.5, 1.2, j); c.fillStyle = hue[2]; dot(c, fx, fy, 0.9); }
}

// ---- the shelf with your cups. 118 by 88; [x, foot] of every place on it
export const SPOT = { cup: i => [14.5 + i % 6 * 17.8, i < 6 ? 60 : 82.5], trophy: i => [27 + i * 32, 36.5] };
export function shelf(c) {
  box(c, 1, 4, 116, 84, 3, '#6f4128'); c.fillStyle = across(c, 1, 117, [0, 'rgba(255,200,140,.2)'], [0.06, 'rgba(255,200,140,0)'], [0.94, 'rgba(20,0,20,0)'], [1, 'rgba(20,0,20,.35)']); c.fillRect(1, 6, 116, 82); box(c, -1 + 1, 1, 118, 6, 2, '#8d5735'); c.fillStyle = 'rgba(255,225,180,.45)'; c.fillRect(2, 1.6, 114, 1.2);
  for (const [y, h] of [[8, 28.5], [40, 20], [63.5, 19]]) { c.fillStyle = down(c, y, y + h, [0, '#2c1520'], [0.5, '#4d2a27'], [1, '#6b3d2c']); c.fillRect(5, y, 108, h); c.fillStyle = 'rgba(255,210,150,.12)'; for (let x = 14; x < 110; x += 18) c.fillRect(x, y, 0.8, h); box(c, 4, y + h, 110, 3, 0.8, '#a36a42'); c.fillStyle = 'rgba(255,230,190,.5)'; c.fillRect(4, y + h, 110, 0.8); }
  c.fillStyle = '#fff7e6'; for (const y of [36.5, 60, 82.5]) for (let x = 5; x < 112; x += 6) { c.beginPath(); c.arc(x + 3, y + 0.6, 3, 0, Math.PI); c.fill(); }   // paper lace on every board
}
const METAL = [['#7a3f1d', '#c97b41', '#ffc792'], ['#7d8296', '#c6cbdb', '#ffffff'], ['#b06c00', '#ffc21f', '#fff3b0']];
export function cup(c, i) { // 18 by 20, bronze, then silver, then gold
  const [low, mid, hi] = METAL[Math.floor(i / 4)], g = across(c, 3, 15, [0, mid], [0.28, hi], [0.5, mid], [1, low]), h = 13 + i % 4 * 1.2, top = 19 - h; c.strokeStyle = mid; c.lineWidth = 1.5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(9 + s * 5, top + 3.6, 2.6, 3, 0, 0, 7); c.stroke(); }
  c.fillStyle = g; c.beginPath(); c.moveTo(3.8, top); c.lineTo(14.2, top); c.bezierCurveTo(14, top + 6, 11.5, top + 7.6, 9.9, top + 8.2); c.lineTo(10.2, 16.4); c.lineTo(7.8, 16.4); c.lineTo(8.1, top + 8.2); c.bezierCurveTo(6.5, top + 7.6, 4, top + 6, 3.8, top); c.fill(); c.beginPath(); c.ellipse(9, top, 5.3, 1.1, 0, 0, 7); c.fillStyle = low; c.fill(); c.strokeStyle = hi; c.lineWidth = 0.6; c.stroke(); box(c, 5, 16, 8, 3.8, 0.8, '#2b1a26'); c.fillStyle = hi; c.fillRect(6.8, 17.2, 4.4, 1.2);
}
export function trophy(c) { // 30 by 29, the big one, with ribbons
  const g = across(c, 5, 25, [0, '#ffc21f'], [0.3, '#fff6c0'], [0.52, '#ffc21f'], [1, '#a86400']); c.strokeStyle = '#ffb81c'; c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(15 + s * 7.6, 4); c.bezierCurveTo(15 + s * 16, 2, 15 + s * 13, 12.5, 15 + s * 5, 12.5); c.stroke(); }
  c.fillStyle = g; c.beginPath(); c.moveTo(6.5, 2); c.lineTo(23.5, 2); c.bezierCurveTo(23.5, 11, 19, 14.5, 16.5, 15.5); c.lineTo(17.5, 21); c.lineTo(12.5, 21); c.lineTo(13.5, 15.5); c.bezierCurveTo(11, 14.5, 6.5, 11, 6.5, 2); c.fill(); oval(c, '#8f5200', 15, 2.2, 8.5, 1.5); box(c, 8, 21, 14, 7.5, 1.2, '#2b1a26'); c.fillStyle = '#ffcf24'; c.fillRect(11, 23, 8, 2.4);
  star(c, 15, 7.8, 3.8, '#e0313a'); for (const [s, f] of [[-1, '#e0313a'], [1, '#2f7de1']]) line(c, f, 1.7, [15 + s * 1.5, 15.5], [15 + s * 5, 19], [15 + s * 4, 23]);
}
export function star(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }

// ---- the wall and the gate
export function wall(c, night, snow) { // WIDE by 60. The gate stands before a gap from 844 to 956
  const r = dice(23); for (const [x0, x1] of [[0, 848], [952, WIDE]]) {
    c.fillStyle = night ? '#d9c6d6' : '#f3e8d2'; c.fillRect(x0, 14, x1 - x0, 46); c.fillStyle = '#c9a98a'; c.fillRect(x0, 50, x1 - x0, 10); for (let x = x0 + 2; x < x1 - 14; x += 9 + r() * 26) { const l = 8 + r() * 24; c.fillStyle = down(c, 16, 16 + l, [0, 'rgba(70,74,60,.3)'], [1, 'rgba(70,74,60,0)']); c.fillRect(x, 16, 2 + r() * 9, l); }
    for (let x = x0 + 20; x < x1 - 30; x += 40 + r() * 90) { c.strokeStyle = 'rgba(90,50,50,.3)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x, 18); c.lineTo(x + 4, 26); c.lineTo(x + 1, 33); c.stroke(); if (r() > 0.5) { c.fillStyle = 'rgba(181,83,60,.5)'; for (let i = 0; i < 3; i++) c.fillRect(x + 8 + i * 6 - i % 2 * 2, 36 + i % 2 * 4, 5, 3); } }
    c.fillStyle = snow ? '#ffffff' : '#b5533c'; c.beginPath(); c.moveTo(x0 - 3, 15); c.lineTo(x0, 8); c.lineTo(x1, 8); c.lineTo(x1 + 3, 15); c.fill(); if (!snow) for (let x = x0; x < x1; x += 6) { c.fillStyle = (x / 6) % 3 ? 'rgba(80,20,24,.24)' : 'rgba(255,200,160,.24)'; c.beginPath(); c.arc(x + 3, 14, 2.8, 0, Math.PI); c.fill(); c.fillRect(x, 8, 0.8, 7); } c.fillStyle = 'rgba(40,14,50,.24)'; c.fillRect(x0, 15, x1 - x0, 3);
  }
}
export function bougain(c, seed = 1) { // 150 by 74: it climbs over the wall from the lane
  const r = dice(60 + seed), balls = Array.from({ length: 120 }, () => { const x = 14 + r() * 122, up = Math.sin((x - 6) / 138 * Math.PI); return [x, 50 - r() * 40 * up + r() * 14 * up, 4 + r() * 4.5, r()]; }).sort((a, b) => a[1] - b[1]); for (const s of [22, 58, 96, 126]) line(c, '#5c4a35', 1.8, [s, 44], [s - 3, 60], [s - 7 + r() * 8, 68]);
  for (const [x, y, q, z] of balls) oval(c, z > 0.5 ? '#2c7a48' : '#1f5f3c', x, y, q, q * 0.7, z * 3); for (const [x, y, q, z] of balls) if (z > 0.22) { for (let i = 0; i < 3; i++) { const a = z * 9 + i * 2.1; oval(c, ['#e0287d', '#f0509a', '#c21a68'][Math.floor(z * 30) % 3], x + Math.cos(a) * 2.4, y - 1 + Math.sin(a) * 2, 2.6, 2, a); } c.fillStyle = '#ffe3f0'; dot(c, x, y - 1, 0.7); }
  for (const [x, l] of [[30, 14], [70, 20], [110, 12]]) for (let i = 0; i < l; i += 3.4) { oval(c, i % 2 > 1 ? '#f0509a' : '#d62a7c', x + Math.sin(i * 0.6) * 3, 52 + i, 2.7, 2.1, i); }
}
const ENAMEL = ['#2f7de1', '#1a9aa0', '#1f9a5e', '#7fae2f', '#8d57e0', '#e07a2f', '#e0508a', '#d8323a'];
export const PLATE = i => [28.5 + i % 4 * 23, 41 + Math.floor(i / 4) * 24.5];   // the middle of each town's plate
export function gate(c, night) { // 126 by 96, two leaves of painted iron
  for (const x of [0, 108]) { box(c, x, 18, 18, 78, 1.5, night ? '#d9c6d6' : '#f7ecd6'); c.fillStyle = across(c, x, x + 18, [0, 'rgba(60,20,60,.2)'], [0.6, 'rgba(255,255,255,0)'], [1, 'rgba(60,20,60,.16)']); c.fillRect(x, 18, 18, 78); box(c, x - 1.5 + (x ? 0 : 1.5), 14, 19.5, 6, 1.5, '#b5533c'); c.fillStyle = '#c9a98a'; c.fillRect(x, 86, 18, 10); box(c, x + 5, 3, 8, 11, 2, '#3a2a35'); c.fillStyle = '#ffe9a6'; c.fillRect(x + 6.4, 5, 5.2, 7.5); poly(c, '#3a2a35', [x + 3.5, 4], [x + 9, -0.5], [x + 14.5, 4]); }
  const teal = across(c, 18, 108, [0, '#1c6d86'], [0.48, '#3aa3bd'], [0.52, '#1c6d86'], [1, '#2f8da8']); for (const x of [18.5, 63.5]) { box(c, x, 27, 44, 65, 1.5, teal); c.strokeStyle = 'rgba(8,30,50,.45)'; c.lineWidth = 1.4; c.strokeRect(x + 2, 29, 40, 61); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 0.8; c.strokeRect(x + 1, 28, 42, 63); }
  c.fillStyle = '#17566b'; for (let x = 21; x < 107; x += 6.1) { c.fillRect(x, 19 + Math.abs(x - 63) * 0.1, 1.8, 9); c.fillStyle = '#ffcf24'; poly(c, '#ffcf24', [x - 0.6, 20 + Math.abs(x - 63) * 0.1], [x + 0.9, 15 + Math.abs(x - 63) * 0.1], [x + 2.4, 20 + Math.abs(x - 63) * 0.1]); c.fillStyle = '#17566b'; }
  for (let i = 0; i < 8; i++) { const [x, y] = PLATE(i); c.fillStyle = 'rgba(6,30,46,.42)'; dot(c, x, y, 9.6); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.8; c.beginPath(); c.arc(x, y, 9.6, 0.3, 2.6); c.stroke(); } box(c, 58.5, 78, 9, 4, 1.4, '#ffcf24');
}
const arts = {}; export function plate(c, i, gold) { // 22 by 22: the stamp of a town, in enamel or in gold
  c.fillStyle = 'rgba(10,2,24,.4)'; dot(c, 11.5, 12, 9.8); c.fillStyle = gold ? '#b06c00' : '#fff7e6'; dot(c, 11, 11, 9.8); c.fillStyle = gold ? across(c, 2, 20, [0, '#ffb300'], [0.35, '#fff1a6'], [0.6, '#ffc21f'], [1, '#c98200']) : ENAMEL[i]; dot(c, 11, 11, 8.5); c.save(); c.translate(4.6, 4.5); c.scale(0.535, 0.535); c.fillStyle = gold ? '#7a4300' : '#ffffff'; const town = ROUTE[i].place; c.fill(arts[town] ||= new Path2D(ART[town]), 'evenodd'); c.restore(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(9, 6.4, 5.5, 2.8, -0.4, 0, 7); c.fill();
}

// ---- what grows
export function leafball(c, x, y, rx, ry, n, seed, colors) { // a crown of many leaves, bright where the sun is
  const r = dice(seed); oval(c, colors[0], x, y, rx * 0.86, ry * 0.86); for (let i = 0; i < n; i++) { const a = r() * 6.283, q = Math.sqrt(r()), px = x + Math.cos(a) * rx * q, py = y + Math.sin(a) * ry * q, light = (px - x) / rx * 0.35 - (py - y) / ry * 0.65 + (r() - 0.5) * 0.7; oval(c, colors[light > 0.42 ? 3 : light > 0.05 ? 2 : light > -0.4 ? 1 : 0], px, py, 5.4, 2.1, Math.PI / 2 + (px - x) / rx * -0.9 + (r() - 0.5)); }
}
export const GREEN = ['#17492f', '#22683f', '#349150', '#74bd5a'];
export function mango(c) { // 250 by 216, the trunk at 100; its long branch to the right holds the swing at 178, 84
  c.fillStyle = across(c, 86, 116, [0, '#4a3029'], [0.55, '#8a624a'], [1, '#5c3f35']); c.beginPath(); c.moveTo(80, 216); c.quadraticCurveTo(92, 200, 90, 168); c.quadraticCurveTo(90, 130, 76, 100); c.lineTo(100, 96); c.lineTo(108, 122); c.quadraticCurveTo(140, 96, 194, 82); c.lineTo(196, 88); c.quadraticCurveTo(150, 104, 116, 144); c.quadraticCurveTo(112, 196, 126, 216); c.fill();
  c.strokeStyle = 'rgba(30,10,24,.3)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 9; i++) { const x = 92 + i * 2.7; c.moveTo(x, 130 + i % 3 * 10); c.quadraticCurveTo(x + 2, 170, x - 1 + i % 2 * 3, 206); } c.stroke();
  for (const [x, y, rx, ry, n] of [[52, 84, 50, 34, 210], [150, 58, 62, 34, 260], [98, 46, 66, 42, 330], [204, 72, 40, 22, 130], [70, 104, 34, 18, 90], [130, 88, 40, 18, 110]]) leafball(c, x, y, rx, ry, n, x + 3, GREEN);
  for (const [x, y] of [[38, 112], [60, 118], [118, 98], [150, 96], [86, 112], [214, 90], [28, 92]]) { line(c, '#4a5a30', 0.8, [x, y - 10], [x, y - 3]); c.fillStyle = '#f5a623'; c.beginPath(); c.ellipse(x, y, 3.8, 5, 0.3, 0, 7); c.fill(); oval(c, '#e8663f', x + 1.4, y - 1.4, 1.8, 2.8, 0.3); c.fillStyle = 'rgba(255,255,255,.5)'; dot(c, x - 1.2, y - 2, 0.9); }
}
export function flower(c, x, y, r, turn = 0) { // an araliya: white, yellow in the middle
  for (let i = 0; i < 5; i++) { const a = turn + i * 1.2566; oval(c, i % 2 ? '#ffffff' : '#fff6e4', x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.5, r * 0.62, r * 0.36, a + 0.35); } c.fillStyle = '#ffc93d'; dot(c, x, y, r * 0.34);
}
export function araliya(c, n) { // 190 by 176, the foot at 95. n: 1 just planted, 5 in full bloom
  const r = dice(90), tips = [], tall = [0, 15, 24, 34, 45, 56][n], deep = [0, 1, 2, 3, 3, 4][n]; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; oval(c, ['#b9ab9c', '#a19282', '#cfc3b2'][i % 3], 95 + Math.cos(a) * 17, 172.5 - Math.sin(a) * 2.5, 3.4, 2.6); } oval(c, '#6a4632', 95, 172, 14, 3);
  const grow = (x, y, a, l, w, d) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l; line(c, '#7d6a60', w, [x, y], [(x + ex) / 2 + Math.sin(a) * l * 0.07, (y + ey) / 2 - Math.cos(a) * l * 0.07], [ex, ey]); line(c, 'rgba(235,220,205,.4)', w * 0.28, [x + w * 0.22, y], [ex + w * 0.2, ey]); if (d <= 1) return tips.push([ex, ey, a]); if (d === 2 && deep > 2) tips.push([ex + (r() - 0.5) * 8, ey - 7, -Math.PI / 2 + (r() - 0.5)]); const k = d > 2 || r() > 0.4 ? 3 : 2; for (let i = 0; i < k; i++) grow(ex, ey, a + (i - (k - 1) / 2) * (0.78 - (4 - d) * 0.04) + (r() - 0.5) * 0.2, l * (0.68 + r() * 0.1), w * 0.68, d - 1); };
  grow(95, 172, -Math.PI / 2 + 0.05, tall, 1.6 + n * 1.35, deep); tips.sort((a, b) => a[1] - b[1]); const size = [0, 9, 11, 13, 14, 14.5][n];
  for (const [x, y, a] of tips) { const m = n < 2 ? 3 : 8; for (let i = 0; i < m; i++) { const q = a + (i - (m - 1) / 2) * (4.4 / m), l = size * (0.8 + r() * 0.35), up = Math.sin(q) < 0; oval(c, [up ? '#4fa35a' : '#2f7a48', up ? '#3c9150' : '#276a40'][i % 2], x + Math.cos(q) * l * 0.6, y + Math.sin(q) * l * 0.5 + 1, l * 0.62, l * 0.2, q * 0.94); } }
  const many = [0, 0, 0, 0.34, 0.62, 1][n]; tips.forEach(([x, y, a], i) => { if ((i * 0.618) % 1 < many) for (let k = 0; k < (n > 4 ? 4 : 3); k++) { const q = a + (k - 1.5) * 1.2; flower(c, x + Math.cos(q) * 5.4, y + Math.sin(q) * 4.6 - 1, 4.3, k + i); } });
  if (n > 2) for (let i = 0; i < n * 2 - 4; i++) flower(c, 55 + r() * 80, 171 + r() * 3.5, 2.8, i);
}
export function pot(c, i) { // 30 by 42
  const r = dice(70 + i * 5), kind = i % 6; line(c, '#3f7d3f', 1.2, [15, 26], [15, 18]);
  if (kind === 0 || kind === 3) { for (let k = 0; k < 13; k++) { const a = -Math.PI * (0.04 + k / 12 * 0.92), l = 9 + r() * 6; oval(c, k % 2 ? '#2f8a4c' : '#46a85c', 15 + Math.cos(a) * l * 0.7, 25 + Math.sin(a) * l * 0.8, 4.6, 2, a); } for (const [x, y] of [[9, 15], [16, 10], [22, 16], [14, 18], [19, 20], [8, 21]]) { c.fillStyle = kind ? '#ff9a1f' : '#e0313a'; for (let k = 0; k < 6; k++) dot(c, x + Math.cos(k) * 2, y + Math.sin(k) * 2, 1.7); c.fillStyle = kind ? '#c95e00' : '#ffd9a0'; dot(c, x, y, 1.1); } }
  else if (kind === 1 || kind === 4) for (let k = 0; k < 9; k++) { const a = -Math.PI * (0.1 + k / 8 * 0.8), l = 15 + r() * 6, x = 15 + Math.cos(a) * l * 0.8, y = 26 + Math.sin(a) * l; c.fillStyle = kind === 1 ? ['#e0508a', '#ffb52e', '#3f9a50'][k % 3] : ['#8a2f6a', '#c94f8d', '#5b2a5c'][k % 3]; c.beginPath(); c.moveTo(15, 27); c.quadraticCurveTo((15 + x) / 2 - 4, (27 + y) / 2, x, y); c.quadraticCurveTo((15 + x) / 2 + 4, (27 + y) / 2 + 2, 15, 27); c.fill(); }
  else { for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.12 + k / 6 * 0.76), l = 11 + k % 3 * 3; oval(c, '#2a7d46', 15 + Math.cos(a) * l * 0.75, 25 + Math.sin(a) * l * 0.85, 5.5, 2.7, a); } for (const [x, y] of [[8, 12], [15, 7], [22, 12]]) { line(c, '#3f7d3f', 1, [15, 24], [x, y]); kind === 2 ? flower(c, x, y, 4.8, x) : (c.fillStyle = '#ff6fa8', c.beginPath(), c.ellipse(x, y, 4, 4.6, 0, 0, 7), c.fill(), c.fillStyle = '#ffd0e2', c.beginPath(), c.ellipse(x - 1, y - 1, 1.6, 2.4, 0, 0, 7), c.fill()); } }
  c.fillStyle = across(c, 6, 24, [0, '#a34c30'], [0.4, '#e08a5c'], [1, '#8a3b28']); c.beginPath(); c.moveTo(6.5, 27); c.lineTo(23.5, 27); c.lineTo(20.5, 41.5); c.lineTo(9.5, 41.5); c.fill(); box(c, 5, 25, 20, 4.6, 1.4, across(c, 5, 25, [0, '#b5583a'], [0.4, '#f09c6c'], [1, '#96422c'])); line(c, '#fff0d8', 1, [8, 34], [11, 32.4], [14, 34], [17, 32.4], [21.5, 34]);
}
export function behind(c, night) { // WIDE by 150: what grows on the other side of the lane
  const r = dice(77), far = ['#1c5a44', '#27704c', '#3b8a55', '#5da45c']; for (let x = -20; x < WIDE; x += 58 + r() * 40) leafball(c, x, 116 + r() * 10, 48 + r() * 22, 30 + r() * 14, 130, Math.floor(x) + 90, far);
  for (const [x, k] of [[60, 1], [205, 0.9], [610, 0.86], [760, 1.02], [812, 0.8], [1010, 0.95], [1170, 1.04]]) { c.save(); c.translate(x, 150 - 135 * k); c.scale(k, k); palm(c, { trunk: '#7d5a48', leaf: ['#2f9a5c', '#1d6d48'] }); c.restore(); }
  for (const x of [330, 420, 690, 980, 1105]) for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.16 + i / 5 * 0.68), l = 40 + r() * 16, ex = x + Math.cos(a) * l, ey = 146 + Math.sin(a) * l * 1.3; c.fillStyle = i % 2 ? '#5fae4e' : '#7cc45c'; c.beginPath(); c.moveTo(x, 148); c.quadraticCurveTo((x + ex) / 2 - 11, (148 + ey) / 2 - 9, ex, ey); c.quadraticCurveTo((x + ex) / 2 + 11, (148 + ey) / 2 + 5, x, 148); c.fill(); line(c, 'rgba(230,255,190,.5)', 0.9, [x, 148], [(x + ex) / 2, (148 + ey) / 2 - 3], [ex, ey]); }
  void night;
}

// ---- the ground: sand that was swept this morning
export function ground(c, P, night, snow, h) { // WIDE by h, the wall at its top edge
  const base = snow ? night ? ['#8d8ab8', '#a9a6cf'] : ['#e3ebf6', '#f7faff'] : night ? ['#6f5668', '#7d6470'] : ['#d3a878', '#eccb9a'], r = dice(37); c.fillStyle = down(c, 0, h, [0, base[0]], [1, base[1]]); c.fillRect(0, 0, WIDE, h);
  c.lineCap = 'round'; if (!snow) for (let i = 0; i < 46; i++) { const x = r() * WIDE, y = 16 + r() * (h - 14), k = 0.5 + y / h; c.strokeStyle = i % 2 ? 'rgba(120,70,40,.13)' : 'rgba(255,240,210,.22)'; c.lineWidth = 0.8 * k; for (let j = 0; j < 7; j++) { c.beginPath(); c.ellipse(x, y, (12 + j * 3.6) * k, (3 + j * 1.15) * k, 0, Math.PI * 1.08, Math.PI * 1.9); c.stroke(); } }   // the broom goes round and round
  for (let i = 0; i < 220; i++) { const y = 8 + r() * (h - 8), k = 0.5 + y / h; c.fillStyle = r() > 0.5 ? 'rgba(90,50,40,.26)' : 'rgba(255,248,230,.42)'; c.beginPath(); c.ellipse(r() * WIDE, y, (0.8 + r() * 1.5) * k, (0.5 + r() * 0.5) * k, 0, 0, 7); c.fill(); }
  // two wheels went in through the gate; stones lead to the door
  if (!snow) for (const d of [0, 16]) { c.strokeStyle = 'rgba(110,64,44,.2)'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(876 + d * 1.7, 2); c.quadraticCurveTo(880 + d, 40, 720 + d, 62 + d * 0.9); c.stroke(); }
  for (const [x, y] of [[599, 13], [602, 26], [618, 38], [648, 46], [684, 47], [718, 41], [752, 33], [788, 27], [826, 23], [864, 17]]) { const k = 0.7 + y / h * 0.6; oval(c, 'rgba(60,24,40,.26)', x + 1.4, y + 1.8, 13 * k, 4.4 * k); oval(c, snow ? '#dfe7f3' : night ? '#a08d9c' : '#cbbba8', x, y, 13 * k, 4.2 * k); oval(c, 'rgba(255,255,255,.3)', x + 2, y - 1, 9 * k, 2 * k); }
  // two lawns with soft edges, one under the mango tree and one around the pond
  const G = snow ? ['#e6eefb', '#ffffff', '#cfdcf0'] : night ? ['#3a5c4a', '#4d7657', '#2a4638'] : ['#6ba64a', '#93c662', '#4b8a3e'], blade = (x, y, l, i) => { c.strokeStyle = G[i % 3]; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (r() - 0.5) * 2, y - l * 0.6, x + (r() - 0.5) * l, y - l); c.stroke(); };
  for (const [x, y, rx, ry, n] of [[196, 42, 150, 28, 420], [1098, 60, 168, 38, 560]]) {
    const edge = (k, dy) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, q = k * (1 + Math.sin(a * 5 + x) * 0.05 + Math.sin(a * 11) * 0.025); c.lineTo(x + Math.cos(a) * rx * q, y + dy + Math.sin(a) * ry * q); } c.fill(); }; c.fillStyle = 'rgba(80,40,30,.2)'; edge(1.02, 2.5); c.fillStyle = down(c, y - ry, y + ry, [0, G[2]], [0.45, G[0]], [1, G[1]]); edge(1, 0);
    for (let i = 0; i < 26; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 0.8; oval(c, i % 2 ? 'rgba(255,255,170,.1)' : 'rgba(20,60,40,.1)', x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, 14 + r() * 20, 3 + r() * 4); }
    const all = Array.from({ length: n }, (_, i) => { const a = r() * 6.283, q = i % 3 ? Math.sqrt(r()) : 1; return [x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q + 2]; }).sort((a, b) => a[1] - b[1]); all.forEach(([px, py], i) => blade(px, py, 3.5 + r() * 3.5 + py / h * 2, i)); if (!snow) for (let i = 0; i < 34; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 0.92; c.fillStyle = ['#ffffff', '#ffd84a', '#ffb3d0'][i % 3]; dot(c, x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q, 0.9 + r() * 0.5); }
  }
  for (let i = 0; i < 60; i++) { const x = r() * WIDE; if (x > 340 && x < 680 || x > 838 && x < 962) continue; for (let j = 0; j < 5; j++) blade(x + j * 1.6, 16 + r() * 4, 4 + r() * 4, j); }
  // shade: under the mango tree with spots of sun in it, before the house, and along the wall. At night the light falls out of the house instead
  const dark = night ? '14,6,44' : '58,26,66', soft = (x, y, rx, ry, a, color = dark) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(0.7, `rgba(${color},${a * 0.75})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
  soft(206, 44, 156, 27, 0.4); soft(1106, 50, 84, 15, 0.26); if (!night) for (let i = 0; i < 46; i++) { const a = r() * 6.283, q = Math.sqrt(r()); oval(c, 'rgba(255,244,190,.34)', 206 + Math.cos(a) * 128 * q, 44 + Math.sin(a) * 20 * q, 2.5 + r() * 6, 0.9 + r() * 1.7, r() * 0.4); }
  c.fillStyle = down(c, 12, 34, [0, `rgba(${dark},.36)`], [1, `rgba(${dark},0)`]); c.beginPath(); c.moveTo(338, 12); c.lineTo(668, 12); c.lineTo(648, 34); c.lineTo(310, 34); c.fill();
  if (night) { c.globalCompositeOperation = 'lighter'; for (const [x, y, rx, ry, a] of [[592, 30, 84, 20, 0.5], [516, 28, 110, 18, 0.34], [410, 26, 60, 13, 0.34], [846, 24, 54, 12, 0.26], [954, 24, 54, 12, 0.26]]) soft(x, y, rx, ry, a, '255,176,92'); c.globalCompositeOperation = 'source-over'; }
  else { c.save(); c.globalCompositeOperation = 'lighter'; soft(760, 74, 300, 44, 0.12, '255,226,150'); c.restore(); }
  c.fillStyle = down(c, 0, 18, [0, 'rgba(50,16,62,.42)'], [1, 'rgba(50,16,62,0)']); c.fillRect(0, 0, WIDE, 18); c.save(); c.globalAlpha = 0.34; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, WIDE, h); c.restore();
}

// ---- smaller things
export function pole(c) { box(c, 2, 4, 4, 68, 1, '#8a6a4a'); c.fillStyle = 'rgba(255,240,210,.35)'; c.fillRect(4.4, 4, 1.2, 68); line(c, '#6f5238', 2.6, [0.8, 8], [7.2, 8]); }
const cloth = (c, w, h) => { c.fillStyle = across(c, 3, w - 3, [0, 'rgba(20,0,50,.16)'], [0.3, 'rgba(255,255,255,.14)'], [0.6, 'rgba(20,0,50,.08)'], [1, 'rgba(20,0,50,.2)']); c.globalCompositeOperation = 'source-atop'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; };
export function washed(c, i) { // 28 by 42, hanging from its top edge
  const tee = (f, trim) => { poly(c, f, [6, 2], [11, 2], [14, 4.5], [17, 2], [22, 2], [27, 9], [22.5, 12.5], [21, 10.5], [21.5, 29], [6.5, 29], [7, 10.5], [5.5, 12.5], [1, 9]); c.fillStyle = trim; c.fillRect(6.8, 18, 14.5, 3); };
  if (i === 0) tee('#e0313a', '#fff7e6'); else if (i === 2) tee('#ffffff', '#cfe3f2'); else if (i === 4) tee('#2f7de1', '#ffcf24');
  else if (i === 1) { box(c, 3, 2, 22, 38, 1, '#3b8f86'); c.fillStyle = 'rgba(255,255,255,.4)'; for (let x = 6; x < 24; x += 5) c.fillRect(x, 2, 1, 38); for (let y = 7; y < 40; y += 6) c.fillRect(3, y, 22, 1); c.fillStyle = '#b83873'; c.fillRect(3, 34, 22, 3); }
  else if (i === 3) { poly(c, '#ffcf24', [9, 2], [19, 2], [20.5, 13], [26, 31], [2, 31], [7.5, 13]); c.fillStyle = '#f0609e'; c.fillRect(7.3, 12, 13.4, 2.4); for (const [x, y] of [[8, 20], [14, 24], [20, 21], [11, 28], [18, 28]]) { c.fillStyle = '#fff7e6'; dot(c, x, y, 1.5); } }
  else { poly(c, '#23304f', [6, 2], [22, 2], [24, 22], [15.5, 22], [14, 10], [12.5, 22], [4, 22]); c.fillStyle = '#ffcf24'; c.fillRect(6, 2, 16, 2.6); } cloth(c, 28, 42); c.fillStyle = '#e8c38d'; for (const x of [i === 1 ? 5 : 8, i === 1 ? 21 : 18]) c.fillRect(x, 0, 1.8, 5);
}
export function chair(c, i) { // 30 by 40, plastic, as on every veranda
  const [f, d] = [['#e0313a', '#a91c31'], ['#2f7de1', '#1c539f'], ['#fff7e6', '#cfc3b0']][i]; for (const [x, y] of [[7, 37], [23, 37]]) line(c, d, 2.4, [x < 15 ? 9 : 21, 24], [x, y]); c.fillStyle = f; c.beginPath(); c.moveTo(7, 20); c.lineTo(5.5, 5); c.quadraticCurveTo(15, -0.5, 24.5, 5); c.lineTo(23, 20); c.fill(); c.fillStyle = d; for (const x of [9.5, 13.5, 17.5]) { c.beginPath(); c.roundRect(x, 6, 2.2, 11, 1); c.fill(); }
  box(c, 4.5, 19, 21, 5.5, 2, f); c.fillStyle = 'rgba(40,0,40,.22)'; c.fillRect(5, 22.5, 20, 2); for (const [x, y] of [[4, 39], [26, 39]]) line(c, f, 2.8, [x < 15 ? 6 : 24, 23], [x, y - 1]); for (const x of [3.5, 26.5]) { line(c, f, 2.4, [x, 14], [x, 22]); line(c, f, 2.6, [x, 14], [x < 15 ? 6.5 : 23.5, 12]); } c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(8, 4.2, 1.4, 12);
}
export function table(c) { // 40 by 38: a pot of tea, two cups and something sweet
  for (const [x, y] of [[8, 36.5], [32, 36.5], [14, 34], [26, 34]]) line(c, '#6f4128', 2.2, [20 + (x - 20) * 0.7, 20], [x, y]); oval(c, '#8d5735', 20, 20, 18, 4.6); oval(c, '#b5784a', 20, 18.8, 18, 4.2); oval(c, '#fff7e6', 20, 18.4, 13, 2.9);
  c.fillStyle = across(c, 11, 24, [0, '#d8323a'], [0.4, '#ff8a80'], [1, '#a91c31']); c.beginPath(); c.ellipse(17, 12, 6, 5.2, 0, 0, 7); c.fill(); line(c, '#d8323a', 1.8, [22, 12], [25.5, 8.5]); c.strokeStyle = '#d8323a'; c.lineWidth = 1.4; c.beginPath(); c.arc(10.6, 11.5, 2.8, 0.8, 5.4); c.stroke(); oval(c, '#a91c31', 17, 7.2, 3, 0.9); c.fillStyle = '#ffcf24'; dot(c, 17, 5.8, 1.2);
  for (const x of [29, 9.5]) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 2.8, 14); c.lineTo(x + 2.8, 14); c.lineTo(x + 2, 18.5); c.lineTo(x - 2, 18.5); c.fill(); oval(c, '#9a5b2c', x, 14, 2.6, 0.8); } for (const [x, y] of [[23, 18.5], [26, 19.6], [20, 19.8]]) oval(c, '#d98f3d', x, y, 2, 1.3);
}
export function kennel(c, night) { // 58 by 52
  c.fillStyle = across(c, 6, 52, [0, '#a36a42'], [0.7, '#c98b58'], [1, '#8d5735']); c.fillRect(7, 22, 44, 29); c.strokeStyle = 'rgba(60,20,20,.3)'; c.lineWidth = 0.9; c.beginPath(); for (let y = 28; y < 50; y += 6) { c.moveTo(7, y); c.lineTo(51, y); } c.stroke(); poly(c, '#c98b58', [7, 23], [29, 5], [51, 23]); poly(c, '#a91c31', [0, 26], [29, 0], [29, 8], [5, 29]); poly(c, '#e0313a', [58, 26], [29, 0], [29, 8], [53, 29]);
  c.fillStyle = night ? '#1a0f20' : '#2b1a26'; c.beginPath(); c.moveTo(18, 51); c.lineTo(18, 36); c.arc(29, 36, 11, Math.PI, 0); c.lineTo(40, 51); c.fill(); c.strokeStyle = '#7a4a30'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#fff7e6'; c.fillRect(24, 16.5, 10, 2.4); for (const [x, y] of [[24, 16.3], [24, 19.1], [34, 16.3], [34, 19.1]]) dot(c, x, y, 1.7);
}
export function crate(c, n) { // 62 by 56: the rockets that were left over
  const all = Array.from({ length: n }, (_, i) => ({ size: 0.3 + (i * 0.618) % 1 * 0.6, hue: ['red', 'blue', 'gold', 'green', 'pink', 'violet', 'orange', 'silver'][i], shape: i % 3 === 2 })), at = (i, k) => 31 + (k > 1 ? (i / (k - 1) - 0.5) * Math.min(34, k * 7) : 0);
  all.forEach((r, i) => { c.save(); c.translate(at(i, n), 48 - i % 2 * 2); c.rotate(n > 1 ? (at(i, n) - 31) * 0.014 : 0.1); c.scale(1.12, 1.12); rocket(c, r, 1); c.restore(); });
  c.fillStyle = across(c, 9, 53, [0, '#9a6a3f'], [0.6, '#d19a62'], [1, '#8d5b35']); c.fillRect(9, 38, 44, 17); c.strokeStyle = 'rgba(60,24,20,.42)'; c.lineWidth = 1; c.beginPath(); for (const y of [43.5, 49.5]) { c.moveTo(9, y); c.lineTo(53, y); } c.stroke(); for (const x of [9, 49.5]) c.fillStyle = '#7a4a30', c.fillRect(x, 37, 3.5, 18.5); star(c, 31, 46.5, 5.2, '#e0313a');
}
export function tyre(c) { // 34 by 34
  c.strokeStyle = '#1c1626'; c.lineWidth = 8; c.beginPath(); c.arc(17, 17, 11.5, 0, 7); c.stroke(); c.strokeStyle = '#4b4358'; c.lineWidth = 2; c.beginPath(); c.arc(17, 17, 13.7, -2.2, 0.5); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; for (let i = 0; i < 18; i++) { const a = i * 0.349; c.beginPath(); c.moveTo(17 + Math.cos(a) * 13, 17 + Math.sin(a) * 13); c.lineTo(17 + Math.cos(a + 0.08) * 15.4, 17 + Math.sin(a + 0.08) * 15.4); c.stroke(); }
}
export function boy(c) { // 40 by 52, he sits in the tyre: its middle at 20, 34
  const skin = '#8a5536'; for (const [x, k] of [[14, -1], [26, 1]]) { line(c, '#2456a8', 6, [18 + k * 2, 36], [x + k, 40]); line(c, skin, 3.8, [x + k, 40], [x + k * 2.5, 48.5]); oval(c, '#2b2030', x + k * 3.4, 49.5, 3, 1.7); } c.fillStyle = '#ffcf24'; c.beginPath(); c.roundRect(12.5, 20, 15, 17, 4); c.fill(); c.fillStyle = '#e0313a'; c.fillRect(12.5, 27, 15, 2.6);
  for (const k of [-1, 1]) { line(c, '#ffcf24', 4.6, [20 + k * 6.5, 23], [20 + k * 9, 20]); line(c, skin, 3.2, [20 + k * 9, 20], [20 + k * 5, 9]); } c.fillStyle = skin; c.fillRect(18.4, 16, 3.2, 5); dot(c, 20, 12.5, 6); c.fillStyle = '#1b1422'; c.beginPath(); c.arc(20, 11.6, 6.3, Math.PI * 0.98, Math.PI * 2.02); c.quadraticCurveTo(20, 9.6, 13.8, 11.6); c.fill(); dot(c, 17.7, 13, 0.9); dot(c, 22.3, 13, 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(20, 14.7, 2.5, 0.1, Math.PI - 0.1); c.fill();
}
export function sleeper(c, { coat, patch }, small) { // 58 by 26: a dog who has had a long day
  if (small) { c.translate(12, 8); c.scale(0.68, 0.68); } oval(c, coat, 28, 16, 20, 9.5); oval(c, patch, 34, 10.5, 9, 5, 0.2); c.strokeStyle = coat; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(46, 19); c.quadraticCurveTo(50, 25.5, 34, 23.5); c.stroke(); oval(c, coat, 13, 17, 9.5, 7.5); c.fillStyle = coat; c.beginPath(); c.roundRect(0, 15.5, 14, 7, 3.5); c.fill(); c.fillStyle = '#17112a'; dot(c, 1.6, 17.2, 2.1); c.strokeStyle = '#17112a'; c.lineWidth = 1.1; c.beginPath(); c.arc(10.5, 14.5, 2, 0.2, Math.PI - 0.2); c.stroke(); oval(c, patch, 18, 13.5, 4, 7, -0.5); c.strokeStyle = 'rgba(30,10,30,.2)'; c.lineWidth = 1; c.beginPath(); c.arc(28, 20, 9, 3.5, 5.6); c.stroke(); line(c, '#e0313a', 2.6, [20, 9.6], [23, 15]);
}
export function chick(c, step) { // 14 by 14, looking right
  line(c, '#f08a20', 1, [6, 10], [6 - step, 13.4]); line(c, '#f08a20', 1, [8, 10], [8 + step, 13.4]); oval(c, '#ffd23e', 6.5, 8, 4.6, 3.8); c.fillStyle = '#ffdf66'; dot(c, 9.6, 4.8, 3); poly(c, '#f08a20', [12, 4.2], [14, 5.2], [12, 6]); c.fillStyle = '#1d1626'; dot(c, 10.4, 4.3, 0.7); oval(c, '#f0b71f', 5, 8, 2.6, 1.7, -0.3);
}
export function kite(c, i) { // 60 by 70, the string at 30, 38
  if (!i) { poly(c, '#e0313a', [30, 4], [54, 30], [30, 30]); poly(c, '#ffcf24', [30, 4], [6, 30], [30, 30]); poly(c, '#2f7de1', [6, 30], [30, 66], [30, 30]); poly(c, '#1fa86a', [54, 30], [30, 66], [30, 30]); line(c, '#6f4128', 1.4, [30, 4], [30, 66]); line(c, '#6f4128', 1.4, [6, 30], [54, 30]); c.fillStyle = '#fff7e6'; dot(c, 22, 22, 3); dot(c, 38, 22, 3); c.fillStyle = '#2b2338'; dot(c, 22.6, 22.5, 1.4); dot(c, 37.4, 22.5, 1.4); c.strokeStyle = '#2b2338'; c.lineWidth = 1.6; c.beginPath(); c.arc(30, 32, 7, 0.3, Math.PI - 0.3); c.stroke(); }
  else { poly(c, '#8d57e0', [30, 6], [58, 26], [44, 34], [38, 50], [30, 44], [22, 50], [16, 34], [2, 26]); poly(c, '#ffcf24', [30, 6], [40, 24], [30, 44], [20, 24]); poly(c, '#f0609e', [22, 50], [30, 44], [38, 50], [36, 64], [30, 54], [24, 64]); line(c, '#4a2f6a', 1.2, [2, 26], [30, 18], [58, 26]); line(c, '#4a2f6a', 1.2, [30, 6], [30, 54]); star(c, 30, 24, 5, '#ffffff'); }
}

// ---- what friends bring
export function fruit(c) { c.fillStyle = '#f5a623'; c.beginPath(); c.ellipse(0, 0, 6.4, 5.2, 0, 0, 7); c.fill(); oval(c, '#ef7a3a', 2.2, -1, 3.4, 3.2); oval(c, 'rgba(255,255,255,.5)', -2.2, -2, 1.9, 1.1, -0.5); line(c, '#4a5a30', 1.1, [0, -4.6], [0.8, -6.6]); oval(c, '#46a85c', 3, -6.4, 2.6, 1.1, 0.3); } // one mango, around 0, 0
export function basket(c, n) { // 46 by 38, with up to six mangoes
  c.translate(0, 6); for (const [x, y] of [[15, 9.5], [30, 9.5], [22.5, 8.5], [18, 3.6], [28, 3.6], [23, -0.6]].slice(0, n).reverse()) { c.save(); c.translate(x, y + 2); c.rotate((x - 22) * 0.04); fruit(c); c.restore(); }
  c.fillStyle = across(c, 4, 42, [0, '#a8733c'], [0.4, '#dba963'], [1, '#8d5b2e']); c.beginPath(); c.moveTo(3, 16); c.lineTo(43, 16); c.quadraticCurveTo(41, 30, 34, 31.5); c.lineTo(12, 31.5); c.quadraticCurveTo(5, 30, 3, 16); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(90,46,20,.45)'; c.lineWidth = 0.9; c.beginPath(); for (let x = 0; x < 48; x += 5) { c.moveTo(x, 14); c.lineTo(x + 6, 33); c.moveTo(x + 6, 14); c.lineTo(x, 33); } c.stroke(); c.restore(); box(c, 1.5, 14.5, 43, 4.2, 2, '#e6bb78'); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(4, 15.2, 38, 0.9);
}
export function lamp(c) { // 16 by 10: a clay lamp, without its flame
  c.fillStyle = across(c, 1, 15, [0, '#8a3b28'], [0.4, '#e08a5c'], [1, '#8a3b28']); c.beginPath(); c.moveTo(1, 3); c.quadraticCurveTo(8, 5.5, 15.4, 2.4); c.quadraticCurveTo(14, 8.6, 10, 9.4); c.lineTo(6, 9.4); c.quadraticCurveTo(2, 8.6, 1, 3); c.fill(); oval(c, '#5a2a1c', 7.8, 3.2, 6.2, 1.5); oval(c, '#ffcf6a', 7.6, 3.3, 4.6, 0.9); line(c, '#fff7e6', 1.2, [11, 3], [13.4, 1.6]);
}
export function flame(c, t, big = 1) { // its foot at 0, 0
  const w = Math.sin(t * 9) * 0.6 + Math.sin(t * 23) * 0.3; for (const [f, k] of [['#ff9a2e', 1], ['#ffd76a', 0.68], ['#fffbe0', 0.36]]) { const h = 9.5 * k * big; c.fillStyle = f; c.beginPath(); c.moveTo(-2.4 * k, -h * 0.25); c.quadraticCurveTo(-2.2 * k, -h * 0.6, w * k, -h); c.quadraticCurveTo(2.4 * k, -h * 0.55, 2.3 * k, -h * 0.25); c.quadraticCurveTo(0, h * 0.12, -2.4 * k, -h * 0.25); c.fill(); }
}
const AIR = [['#e0313a', '#ff8a80', '#a3122a'], ['#ffc21f', '#fff0a0', '#d18a00'], ['#2f7de1', '#8fc2ff', '#1c539f'], ['#f0509a', '#ffb3d6', '#b52470'], ['#2fb36a', '#9af0be', '#17744a']];
export function balloon(c, i) { // 26 by 34, tied at 13, 33
  const [mid, hi, low] = AIR[i]; const g = c.createRadialGradient(9, 9, 1, 13, 14, 16); g.addColorStop(0, hi); g.addColorStop(0.42, mid); g.addColorStop(1, low); c.fillStyle = g; c.beginPath(); c.moveTo(13, 30); c.bezierCurveTo(4, 24, 1, 18, 1, 12.5); c.bezierCurveTo(1, 5, 6, 1, 13, 1); c.bezierCurveTo(20, 1, 25, 5, 25, 12.5); c.bezierCurveTo(25, 18, 22, 24, 13, 30); c.fill(); poly(c, low, [10.5, 33], [15.5, 33], [13, 29.5]); c.save(); c.translate(8, 9); c.rotate(-0.6); oval(c, 'rgba(255,255,255,.72)', 0, 0, 2.2, 4); c.restore();
}
export function parrot(c, wing) { // 34 by 34, looking right, its feet at 15, 30. wing: null on its perch, else 0 to 1 through a beat
  c.fillStyle = '#1f8f4e'; c.beginPath(); c.moveTo(9, 20); c.lineTo(1, 33); c.lineTo(5, 33); c.lineTo(14, 24); c.fill(); poly(c, '#2f7de1', [6, 26], [2.4, 33.6], [6, 32]); c.fillStyle = '#38b85f'; c.beginPath(); c.ellipse(14.5, 18, 7, 10, 0.32, 0, 7); c.fill(); c.fillStyle = '#7ddb7f'; c.beginPath(); c.ellipse(17.6, 20, 3.6, 7, 0.24, 0, 7); c.fill(); c.fillStyle = '#38b85f'; dot(c, 19, 8.5, 6.2); line(c, '#e0508a', 1.6, [14.4, 12.4], [18.6, 14.6], [23, 12.8]);
  c.fillStyle = '#e0313a'; c.beginPath(); c.moveTo(23.6, 5.6); c.quadraticCurveTo(30.4, 6, 27.4, 13.2); c.quadraticCurveTo(26, 11, 23.4, 11); c.fill(); c.fillStyle = '#fff'; dot(c, 21, 7.4, 2); c.fillStyle = '#1d1626'; dot(c, 21.4, 7.4, 1.1);
  if (wing == null) { oval(c, '#1f8f4e', 10.8, 18.6, 4.4, 9.4, 0.36); oval(c, '#ffcf24', 10.6, 13.4, 2.3, 1.7, 0.4); oval(c, '#2f7de1', 7.6, 24, 1.9, 4.4, 0.4); c.strokeStyle = '#c9762f'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(14, 27.4); c.lineTo(14, 30); c.moveTo(17, 27.2); c.lineTo(17, 30); c.stroke(); } else { const a = -1.1 + wing * 1.9; for (const [f, l] of [['#2f7de1', 17], ['#1f8f4e', 13], ['#ffcf24', 5]]) { c.save(); c.translate(12, 15); c.rotate(a); oval(c, f, -l * 0.55, 0, l * 0.62, 4.6); c.restore(); } }
}
export function elephant(c) { // 44 by 36, carved from wood and painted, walking right
  const g = down(c, 4, 34, [0, '#d08a52'], [0.5, '#a9643a'], [1, '#7a4227']); c.fillStyle = '#7a4227'; for (const x of [10, 24]) { c.beginPath(); c.roundRect(x + 3, 20, 6, 14, 1.6); c.fill(); } c.fillStyle = g; c.beginPath(); c.ellipse(18, 16, 14.5, 11, 0, 0, 7); c.fill(); for (const x of [7, 21.5]) { c.beginPath(); c.roundRect(x, 19, 6.8, 16, 1.6); c.fill(); }
  c.beginPath(); c.arc(32, 12.5, 8, 0, 7); c.fill(); c.strokeStyle = '#a9643a'; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(37.5, 14); c.quadraticCurveTo(41, 21, 38.4, 26); c.quadraticCurveTo(37.6, 29.4, 41, 29.6); c.stroke(); line(c, '#7a4227', 1.6, [4, 13], [1.4, 20]);
  poly(c, '#e0313a', [10, 5.6], [25, 5.6], [26.5, 19], [8.5, 19]); c.fillStyle = '#ffcf24'; c.fillRect(8.8, 16.4, 17.6, 2.2); c.fillRect(9.8, 6.4, 15.4, 1.6); star(c, 17.5, 12, 3.4, '#ffcf24'); oval(c, '#8d4f2f', 27.5, 13, 4.6, 6.6, 0.2); oval(c, '#e0508a', 27.8, 13.4, 2.6, 4.2, 0.2); poly(c, '#2f7de1', [31, 5], [37.4, 8], [33.6, 11]); c.fillStyle = '#fff7e6'; c.beginPath(); c.moveTo(35, 17.6); c.quadraticCurveTo(38, 22, 42.4, 20.6); c.quadraticCurveTo(38.6, 19.8, 37.2, 16.4); c.fill(); c.fillStyle = '#1d1626'; dot(c, 34.4, 11.8, 1.2);
}
const BALL = [['#ffffff', '#e0313a'], ['#ffcf24', '#2f7de1'], ['#7ddb7f', '#8d57e0']];
export function ball(c, i) { // 18 by 18
  const [a, b] = BALL[i]; c.save(); c.fillStyle = a; dot(c, 9, 9, 8.4); c.beginPath(); c.arc(9, 9, 8.4, 0, 7); c.clip(); c.fillStyle = b; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(9, 9); c.arc(9, 9, 9, j * 2.094, j * 2.094 + 1.047); c.fill(); } c.restore(); c.fillStyle = a; dot(c, 9, 9, 2.2);
}
export const roundness = c => { const g = c.createRadialGradient(6, 5, 1, 9, 9, 9); g.addColorStop(0, 'rgba(255,255,255,.65)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(30,0,50,.34)'); c.fillStyle = g; dot(c, 9, 9, 8.4); };   // over a ball that turns
