// The garden around your yard: the mountain and the dagoba far away, the beds along the wall, the pond with its lotus and its fish, the
// peacock, the squirrel, and the grass in front of your feet. All of it is there from the first day. In tuk units, like src/yardart.js.
import { WIDE, flower, leafball } from './yardart.js';
import { dice } from './light.js';
import { box, dot } from './places.js';

const oval = (c, color, x, y, rx, ry, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); c.fill(); };
const line = (c, color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const down = (c, y0, y1, ...stops) => { const g = c.createLinearGradient(0, y0, 0, y1); for (const [at, v] of stops) g.addColorStop(at, v); return g; };
const blade = (c, color, x, y, ex, ey, w) => { c.fillStyle = color; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo((x + ex) / 2 - w - (ex - x) * 0.22, (y + ey) / 2, ex, ey); c.quadraticCurveTo((x + ex) / 2 + w - (ex - x) * 0.22, (y + ey) / 2, x + w, y); c.fill(); };

// ---- far away: Sri Pada, tea hills with a village, and a white dagoba
export const FAR = 200;
export function distance(c, night, snow) { // WIDE by FAR
  const r = dice(311), P = night ? { peak: ['#6f4a7e', '#8d587f'], one: ['#5d3d70', '#774a76'], two: ['#46305f', '#5c3c69'], three: ['#33284f', '#3f3058'], mist: '226,140,160', row: 'rgba(170,130,190,.16)', lit: '#ffd98a' } : { peak: ['#8cc3dc', '#b9dfe2'], one: ['#7fc0cb', '#a9dad2'], two: ['#5fae9e', '#8ccbac'], three: ['#3f9270', '#6db585'], mist: '236,250,240', row: 'rgba(235,255,215,.3)', lit: '#fff7e6' };
  const hill = (base, waves, [a, b], top) => { c.fillStyle = down(c, FAR - top, FAR - 10, [0, a], [1, b]); c.beginPath(); c.moveTo(0, FAR); const at = x => FAR - base - waves.reduce((t, [n, h, f]) => t + h * Math.sin(n * x / WIDE * 6.283 + f), 0); for (let x = 0; x <= WIDE; x += 6) c.lineTo(x, at(x)); c.lineTo(WIDE, FAR); c.fill(); return at; };
  const fog = (y, h, a) => { c.fillStyle = down(c, y, y + h, [0, `rgba(${P.mist},0)`], [0.6, `rgba(${P.mist},${a})`], [1, `rgba(${P.mist},0)`]); c.fillRect(0, y, WIDE, h); };
  // the holy mountain, steep, with a light on its top
  c.fillStyle = down(c, 8, 170, [0, P.peak[0]], [1, P.peak[1]]); c.beginPath(); c.moveTo(500, FAR); c.quadraticCurveTo(598, 150, 640, 98); c.quadraticCurveTo(672, 58, 700, 22); c.lineTo(708, 13); c.lineTo(716, 21); c.quadraticCurveTo(738, 62, 778, 96); c.quadraticCurveTo(836, 148, 950, FAR); c.fill();
  c.fillStyle = night ? 'rgba(40,18,70,.24)' : 'rgba(70,120,160,.22)'; c.beginPath(); c.moveTo(708, 13); c.quadraticCurveTo(700, 60, 676, 92); c.quadraticCurveTo(690, 84, 694, 104); c.quadraticCurveTo(650, 150, 560, FAR); c.lineTo(500, FAR); c.quadraticCurveTo(598, 150, 640, 98); c.quadraticCurveTo(672, 58, 700, 22); c.fill(); if (snow) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(708, 13); c.lineTo(684, 48); c.lineTo(696, 44); c.lineTo(704, 54); c.lineTo(714, 42); c.lineTo(728, 50); c.lineTo(716, 21); c.fill(); }
  if (night) for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(255,222,150,${0.4 + r() * 0.5})`; dot(c, 708 + Math.sin(i * 1.1) * (2 + i * 1.5), 15 + i * 5.4, 0.8); } box(c, 705.5, 10, 5, 4, 0.5, P.lit);   // pilgrims climb it in the dark
  fog(70, 80, 0.5); hill(84, [[2, 20, 0.9], [5, 11, 2.6], [11, 3, 1]], P.one, 122); fog(96, 60, 0.45);
  const two = hill(58, [[3, 15, 2.8], [7, 6, 0.6], [13, 2, 2]], P.two, 90); c.save(); c.clip(); c.strokeStyle = P.row; c.lineWidth = 1.1; for (let q = 6; q < 80; q += 5) { c.beginPath(); for (let x = 0; x <= WIDE; x += 14) c.lineTo(x, two(x) + q + Math.sin(x * 0.05 + q) * 1.2); c.stroke(); } c.restore();   // tea, row under row
  for (let i = 0; i < 40; i++) { const x = r() * WIDE, y = two(x) + 1 + r() * 26, q = 2.4 + r() * 3; oval(c, night ? '#3b2955' : '#4a9a78', x, y, q, q * 0.8); oval(c, night ? '#543a6c' : '#74bd92', x + q * 0.25, y - q * 0.25, q * 0.6, q * 0.45); }
  for (const x of [212, 236, 470, 1010, 1040, 1066]) { const y = two(x) + 14 + (x % 7); box(c, x, y, 12, 7, 0.4, night ? '#7a5b80' : '#fff7e6'); c.fillStyle = night ? '#4b2c4e' : '#d07355'; c.beginPath(); c.moveTo(x - 2, y + 0.4); c.lineTo(x + 6, y - 5); c.lineTo(x + 14, y + 0.4); c.fill(); c.fillStyle = night ? '#ffd98a' : '#7b8f9a'; c.fillRect(x + 2.4, y + 2.4, 2.4, 2.6); c.fillRect(x + 7.4, y + 2.4, 2.4, 2.6); } fog(128, 50, 0.4);
  stupa(c, 868, two(868) + 12, night); stupa(c, 372, two(372) + 8, night, 0.6);
  hill(30, [[4, 9, 1.4], [9, 4, 3]], P.three, 50); for (let x = 0; x < WIDE; x += 9 + r() * 12) { const y = FAR - 34 - 9 * Math.sin(4 * x / WIDE * 6.283 + 1.4), q = 6 + r() * 8; oval(c, r() > 0.5 ? P.three[0] : P.three[1], x, y, q, q * 0.8); }
}
function stupa(c, x, y, night, k = 1) { // white as milk, and lit up at night
  c.save(); c.translate(x, y); c.scale(k, k); if (night) { const g = c.createRadialGradient(0, -22, 4, 0, -22, 60); g.addColorStop(0, 'rgba(255,226,170,.55)'); g.addColorStop(1, 'rgba(255,200,140,0)'); c.fillStyle = g; c.fillRect(-60, -82, 120, 120); }
  const w = c.createLinearGradient(-24, 0, 24, 0); w.addColorStop(0, night ? '#c79a8e' : '#cfd9e0'); w.addColorStop(0.6, night ? '#ffe9bd' : '#ffffff'); w.addColorStop(1, night ? '#ffdca0' : '#f3f1e2'); c.fillStyle = w; c.fillRect(-30, -4, 60, 9); c.fillRect(-26, -7.5, 52, 4); c.fillRect(-23, -10.500, 46, 4); c.beginPath(); c.moveTo(-20, -10); c.bezierCurveTo(-24, -26, -14, -36, 0, -36); c.bezierCurveTo(14, -36, 24, -26, 20, -10); c.fill();
  c.fillStyle = 'rgba(90,60,90,.16)'; for (const q of [-4, -7.5, -10.5]) c.fillRect(-30, q, 60, 0.9); c.fillStyle = w; c.fillRect(-5.5, -42, 11, 7); c.beginPath(); c.moveTo(-4, -42); c.lineTo(4, -42); c.lineTo(0.8, -62); c.lineTo(-0.8, -62); c.fill(); c.fillStyle = '#ffc93d'; c.beginPath(); c.moveTo(-0.9, -61); c.lineTo(0.9, -61); c.lineTo(0, -68); c.fill(); c.restore();
}

// ---- the bed along the wall: ferns, crotons and flowers, with bricks set on their edge around it. Open where the gate is
export const BED = 46;
export function bed(c, night, snow) { // WIDE by BED
  const r = dice(149), gap = x => x > 828 && x < 972;
  for (const [x0, x1] of [[0, 828], [972, WIDE]]) { c.fillStyle = down(c, BED - 11, BED, [0, '#5b3a2c'], [1, '#754c36']); c.fillRect(x0, BED - 10, x1 - x0, 8.5); }
  for (let x = 4; x < WIDE; x += 7 + r() * 7) { if (gap(x - 12) || gap(x + 12)) continue; const kind = Math.floor(r() * 7), y = BED - 5 - r() * 4, tall = 0.8 + r() * 0.5;
    if (kind < 2) { for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + i / 8 * 0.84), l = (15 + r() * 6) * tall; blade(c, ['#2f8a4c', '#46a85c', '#1f6f42'][i % 3], x, y, x + Math.cos(a) * l * 0.9, y + Math.sin(a) * l, 1.5); } }
    else if (kind < 4) { const hue = [['#e0508a', '#ffb52e', '#3f9a50'], ['#d8443a', '#f0903c', '#7a2f4a'], ['#ffd24a', '#8fc24a', '#3f9a50']][Math.floor(r() * 3)]; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.14 + i / 8 * 0.72), l = (14 + r() * 8) * tall; blade(c, hue[i % 3], x, y, x + Math.cos(a) * l * 0.7, y + Math.sin(a) * l, 2.3); } }
    else { leafball(c, x, y - 7, 9 * tall, 7 * tall, 24, Math.floor(x) + 7, ['#1c5a34', '#2a7a45', '#3f9a52', '#7cc45c']); const hue = ['#ff6b5e', '#ffffff', '#ffcf3d', '#f277b0', '#b98cf0'][Math.floor(r() * 5)]; for (let i = 0; i < 7; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 8 * tall, fx = x + Math.cos(a) * q, fy = y - 8 + Math.sin(a) * q * 0.75; c.fillStyle = hue; for (let j = 0; j < 5; j++) dot(c, fx + Math.cos(j * 1.257) * 1.2, fy + Math.sin(j * 1.257) * 1.1, 0.95); c.fillStyle = hue === '#ffcf3d' ? '#c9791a' : '#ffd84a'; dot(c, fx, fy, 0.7); } } }
  for (const [x0, x1] of [[0, 828], [972, WIDE]]) for (let x = x0; x < x1 - 3; x += 7.4) { const q = r(); c.save(); c.translate(x + 3.5, BED - 2.4); c.rotate((q - 0.5) * 0.12); box(c, -3.4, -3, 6.8, 5.2, 0.9, snow ? '#e8eef8' : ['#b5533c', '#c4664a', '#a04532'][Math.floor(q * 3)]); c.fillStyle = 'rgba(255,220,190,.35)'; c.fillRect(-3, -2.8, 6, 0.9); c.restore(); }
  void night;
}

// ---- the grass between you and the yard. It moves a little faster than the rest, so the yard gets deep
export const FRONT = 44, CLUMPS = [[52, 76], [282, 62], [622, 34], [852, 70], [1006, 60], [1196, 84]];
export function front(c, night, snow, page) { // WIDE by FRONT, the bottom of the picture
  const r = dice(733), P = snow ? ['#cfdcf0', '#eef4ff', '#b7c8e2'] : night ? ['#1d4238', '#2a5a45', '#173329'] : ['#2f7a3c', '#54a344', '#1f5f35'];
  for (let i = 0; i < 520; i++) { const x = r() * WIDE, near = CLUMPS.reduce((m, [q, w]) => Math.max(m, 1 - Math.abs(x - q) / w), 0), l = 5 + r() * 5 + Math.max(0, near) * (12 + r() * 12); blade(c, P[Math.floor(r() * 3)], x, FRONT, x + (r() - 0.5) * l * 0.8, FRONT - l - 3, 0.9 + l * 0.035); }
  for (const [q, w] of CLUMPS) for (let i = 0; i < w / 9; i++) { const x = q + (r() - 0.5) * w * 1.2, y = FRONT - 17 - r() * 15, hue = ['#ffffff', '#ffcf3d', '#ff7fae', '#ff8a4a'][Math.floor(r() * 4)]; line(c, P[2], 0.9, [x + 1, FRONT], [x, y]); c.globalAlpha = night ? 0.6 : 1; if (hue === '#ffffff') flower(c, x, y, 3.8, i); else { c.fillStyle = hue; for (let j = 0; j < 6; j++) dot(c, x + Math.cos(j * 1.047) * 2.1, y + Math.sin(j * 1.047) * 1.8, 1.5); c.fillStyle = hue === '#ffcf3d' ? '#b86a14' : '#ffe07a'; dot(c, x, y, 1.2); } c.globalAlpha = 1; }
  c.fillStyle = down(c, FRONT - 15, FRONT - 1, [0, `rgba(${page},0)`], [1, `rgb(${page})`]); c.fillRect(0, FRONT - 15, WIDE, 16);
}

// ---- the pond
export const POND = [132, 40];
const rim = (c, k = 1) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = 1 + Math.sin(a * 3 + 1) * 0.045 + Math.sin(a * 5) * 0.025; c.lineTo(66 + Math.cos(a) * 55 * q * k, 22 + Math.sin(a) * 13.5 * q * k); } c.closePath(); };
export function pond(c, night) { // POND, the middle of the water at 66, 22
  const r = dice(57); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + r() * 0.1, x = 66 + Math.cos(a) * 58, y = 23 + Math.sin(a) * 15.5, q = 4.2 + r() * 2.8; oval(c, 'rgba(50,20,40,.28)', x - 1, y + 1.8, q * 1.1, q * 0.6); oval(c, ['#a99c92', '#c2b5a6', '#8f8580'][i % 3], x, y, q, q * 0.62); oval(c, 'rgba(255,255,255,.34)', x + q * 0.2, y - q * 0.22, q * 0.55, q * 0.22); }
  rim(c); c.fillStyle = down(c, 8, 36, ...night ? [[0, '#3c2f6c'], [0.5, '#4d3f86'], [1, '#2a2456']] : [[0, '#1c7f93'], [0.45, '#39aeb4'], [1, '#1a7189']]); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(10,20,50,.3)'; c.fillRect(0, 7, 132, 3.4); for (let i = 0; i < 9; i++) oval(c, night ? 'rgba(255,220,180,.13)' : 'rgba(235,255,250,.26)', 30 + r() * 80, 12 + r() * 22, 6 + r() * 12, 0.6); if (night) oval(c, 'rgba(255,240,210,.5)', 84, 18, 7, 2.2); c.restore();
}
export function pads(c, night) { // on top of the water, over the fish
  for (const [x, y, q, a] of [[30, 20, 8, 0.4], [43, 27, 7, 2], [24, 26, 5, 4], [97, 16, 7.5, 1], [108, 23, 8.5, 3], [92, 29, 6, 5], [66, 13, 5, 2.2]]) { oval(c, 'rgba(8,30,50,.35)', x + 0.6, y + 1.2, q, q * 0.36); c.fillStyle = night ? '#2c6b52' : '#3f9f58'; c.beginPath(); c.moveTo(x, y); for (let i = 0; i <= 20; i++) { const z = a + 0.24 + i / 20 * 5.8; c.lineTo(x + Math.cos(z) * q, y + Math.sin(z) * q * 0.36); } c.fill(); c.strokeStyle = night ? 'rgba(140,220,170,.4)' : 'rgba(210,255,190,.6)'; c.lineWidth = 0.6; c.stroke(); }
  for (const [x, y, k] of [[36, 20, 1], [103, 18, 1.15], [90, 26, 0.7]]) lotus(c, x, y, k);
  for (const [x, l] of [[12, 19], [15, 24], [18, 17], [120, 22], [117, 16]]) { line(c, '#5c8a3f', 1.1, [x, 27], [x + 1.5, 27 - l]); box(c, x + 0.4, 25 - l, 2.4, 7, 1.2, '#7a4a2c'); }
}
function lotus(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); const petal = (a, l, w, color) => { c.save(); c.rotate(a); c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-w, -l * 0.55, 0, -l); c.quadraticCurveTo(w, -l * 0.55, 0, 0); c.fill(); c.restore(); }; for (const a of [-1.35, 1.35, -0.9, 0.9]) petal(a, 9, 3.6, '#e0508f'); for (const a of [-0.5, 0.5]) petal(a, 9.6, 3.6, '#f27db0'); petal(0, 10, 3.8, '#ffa9cb'); for (const a of [-0.28, 0.28]) petal(a, 7, 2.6, '#ffd3e4'); c.fillStyle = '#ffd24a'; dot(c, 0, -3, 1.3); c.restore(); }
export function koi(c, i, wag) { // its nose to the right, 0, 0 in its middle
  const [a, b] = [['#ff7a2a', '#fff3e0'], ['#fff3e0', '#f0503a'], ['#ffb52e', '#ff7a2a']][i % 3]; c.fillStyle = a; c.beginPath(); c.moveTo(-5, 0); c.quadraticCurveTo(-9, wag - 2.6, -11, wag * 1.5 - 2.4); c.quadraticCurveTo(-9.4, wag, -11, wag * 1.5 + 2.4); c.quadraticCurveTo(-8, wag + 1.6, -5, 0); c.fill(); c.beginPath(); c.ellipse(0, 0, 7, 2.5, 0, 0, 7); c.fill(); c.fillStyle = b; c.beginPath(); c.ellipse(1, -0.5, 2.6, 1.5, 0.3, 0, 7); c.fill(); c.beginPath(); c.ellipse(-3.4, 0.4, 1.4, 1, 0, 0, 7); c.fill();
}

// ---- the peacock. open: from 0, his tail lies behind him, to 1, a wheel full of eyes
export const PEACOCK = [150, 100];
export function peacock(c, open, night) { // his feet at 76, 96
  const X = 74, Y = 70, n = 23, mix = (a, b) => a + (b - a) * open, plume = (a, l, k) => { const x = X + Math.cos(a) * l, y = Y + Math.sin(a) * l * mix(1, 0.98); line(c, night ? '#2c7a5e' : '#3fa35f', 1.5 * k, [X, Y], [x, y]); c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); for (const [w, h, color, dy] of [[4.7, 7.6, '#2c9a58', 0], [3.6, 5.8, '#c9a53a', 0.4], [2.700, 4, '#17a3b8', 0.9], [1.6, 2.300, '#1c2a86', 1.4]]) oval(c, color, 0, dy * k, w * k, h * k); c.restore(); };
  if (open > 0.3) { c.fillStyle = `rgba(28,110,74,${(open - 0.3) * 1.2})`; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, 53 * open, Math.PI - 0.16, Math.PI * 2 + 0.16); c.fill(); }
  for (const [l, k, count] of [[61, 1, n], [47, 0.88, 17], [34, 0.76, 12]]) for (let i = 0; i < count; i++) { const f = i / (count - 1), lie = Math.PI - 0.34 + (f - 0.5) * 0.24; plume(mix(lie, Math.PI - 0.13 + f * (Math.PI + 0.26)), l * mix(1 - f * 0.12, 1), k); }
  for (const x of [71, 78]) { line(c, '#8a7560', 1.5, [x, 82], [x + 0.6, 95]); line(c, '#8a7560', 1.2, [x - 2.4, 96], [x + 0.6, 95], [x + 4, 96]); }
  const g = c.createLinearGradient(58, 50, 92, 86); g.addColorStop(0, '#2a7de0'); g.addColorStop(0.5, '#1d4fc0'); g.addColorStop(1, '#1a2f86'); if (open < 0.6) { c.fillStyle = '#8f7a5e'; c.beginPath(); c.ellipse(66, 74, 12, 7, -0.24, 0, 7); c.fill(); for (let i = 0; i < 6; i++) line(c, '#5f4d3d', 0.9, [57 + i * 3, 71 + i % 2 * 2], [60 + i * 3, 78 - i * 0.4]); }
  c.fillStyle = g; c.beginPath(); c.moveTo(62, 74); c.quadraticCurveTo(66, 86, 78, 84); c.quadraticCurveTo(89, 81, 88, 68); c.quadraticCurveTo(87, 58, 90, 48); c.quadraticCurveTo(91, 40, 85.500, 38.500); c.quadraticCurveTo(79, 38, 79.500, 46); c.quadraticCurveTo(80, 58, 70, 64); c.quadraticCurveTo(63, 68, 62, 74); c.fill();
  c.fillStyle = 'rgba(90,220,230,.35)'; c.beginPath(); c.moveTo(84, 44); c.quadraticCurveTo(82, 60, 78, 70); c.quadraticCurveTo(87, 66, 86, 54); c.fill(); for (let i = 0; i < 5; i++) { const x = 81 + i * 2.1, y = 28 + Math.abs(i - 2) * 1.1; line(c, '#1d4fc0', 0.7, [84.500, 39], [x, y]); c.fillStyle = '#19b0b8'; dot(c, x, y, 1.3); }
  oval(c, '#ffffff', 86.4, 43, 2.500, 1.900); c.fillStyle = '#10131f'; dot(c, 86.8, 43.2, 1.05); c.fillStyle = '#d9cbb0'; c.beginPath(); c.moveTo(89, 43); c.lineTo(95.500, 46); c.lineTo(89, 47); c.fill();
}

// ---- the squirrel with three stripes, who runs along the wall. 36 by 24, his feet at 18, 22, looking right
export function squirrel(c, pose) { // 0 and 1: running, 2: sitting up
  const up = pose === 2; c.strokeStyle = '#8f7560'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); if (up) { c.moveTo(13, 19); c.quadraticCurveTo(4, 18, 6, 8); } else { c.moveTo(11, 15); c.quadraticCurveTo(5, 14, 1.500 + 2, pose ? 8 : 12); } c.stroke(); c.strokeStyle = 'rgba(255,240,215,.5)'; c.lineWidth = 2; c.stroke();
  if (up) { oval(c, '#9a7a5c', 16, 16, 5.2, 6.2, 0.2); oval(c, '#f3e3c8', 18, 17, 2.8, 4.6, 0.1); oval(c, '#9a7a5c', 19, 8.5, 4.2, 3.6, 0.2); dot(c, 16.8, 5.6, 1.4); c.fillStyle = '#17112a'; dot(c, 20.6, 8, 0.8); oval(c, '#c98a3c', 22, 13, 1.700, 1.400); line(c, '#8f7560', 1.4, [18.6, 13], [21.5, 13]); return; }
  oval(c, '#9a7a5c', 17, 15.500, 8.6, 4.4, -0.06); for (const q of [-1.8, 0, 1.8]) line(c, '#f0dcb8', 0.8, [10, 14 + q * 0.7], [17, 12.6 + q], [23, 13.6 + q * 0.7]); oval(c, '#9a7a5c', 26.5, 13.500, 4, 3.2, 0.2); c.fillStyle = '#9a7a5c'; dot(c, 24.6, 10.8, 1.3); c.fillStyle = '#17112a'; dot(c, 28, 13, 0.8); for (const [x, d] of pose ? [[12, -3], [14, 2], [22, -2], [24, 3]] : [[12, 2], [13, -1], [23, 2], [22, -1]]) line(c, '#80634a', 1.600, [x, 18], [x + d, 21.6]);
}
export function puff(c) { const g = c.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,252,244,.8)'); g.addColorStop(0.5, 'rgba(255,250,240,.4)'); g.addColorStop(1, 'rgba(255,250,240,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
export function chimney(c) { box(c, 4, 8, 16, 34, 1, '#b5735a'); c.fillStyle = 'rgba(70,20,30,.28)'; for (let y = 12; y < 40; y += 5) for (let x = 4 + (y % 2) * 3; x < 20; x += 6) c.fillRect(x, y, 5, 0.8); c.fillRect(4, 8, 4, 34); box(c, 2, 5, 20, 5, 1, '#8f4a38'); }
