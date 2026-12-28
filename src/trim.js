// Draws what a tuk wears: paint, lights, flag and sticker. In the tuk's own units, called by tuk() in scene.js.
// Each is drawn once and then stamped, which keeps cheap phones smooth. What moves is a loop of 32 pictures in 2 seconds.
import { box, dot } from './places.js';

const CREAM = '#fff7e6', INK = '#2b2338', GOLD = '#ffcf24', BULBS = ['#ff5a4e', '#ffcf24', '#38e08a', '#4fb4ff', '#ff7ac0'];
export const BODY = new Path2D('M-58-16L-58-42L-24-42Q-20-42-19-36L-17-22L16-22L20-42L43-42Q60-38 61-20Q61-15 56-15Q54-27 43-27Q31-27 29-10L-19-10Q-21-27-34-27Q-46-27-48-13L-54-13Q-58-13-58-16Z');
const FLAME = new Path2D('M62-15L62-44L22-44Q30-41 34-38Q26-38 21-34Q30-34 34-31Q28-30 24-27L32-26Q46-34 62-15ZM30-9L30-20L4-20Q10-17 12-15Q4-15-2-12Q8-12 12-9ZM-20-20L-22-34L-46-39Q-40-35-38-33Q-46-33-52-30Q-42-30-38-26Z');
const CORE = new Path2D('M62-24L62-37L36-40Q42-37 44-35Q38-34 34-32Q46-33 62-20ZM30-9L30-16L14-17Q18-14 20-13L14-10ZM-21-24L-23-30L-36-33Q-32-30-30-29L-36-28Z');
const CROWN = new Path2D('M-6 4L-7-4L-3-1L0-6L3-1L7-4L6 4Z'), HEART = new Path2D('M0 5.500C-8-.5-5-6 0-2.800C5-6 8-.5 0 5.500Z');
const petals = (c, x, y, r, n, w, color, turn = 0) => { c.fillStyle = color; for (let i = 0; i < n; i++) { const a = turn + i * 2 * Math.PI / n; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.6, r * w, a, 0, 7); c.fill(); } };

const PAINT = [null,
  c => { c.fillStyle = CREAM; c.fillRect(-60, -38, 122, 4.4); c.fillRect(-60, -32, 122, 2); c.fillRect(-19, -21, 50, 2.6); },
  c => { for (const [x, y, r] of [[-53, -36, 5], [-25.5, -34, 5.6], [-13, -17, 4.6], [6, -18, 5], [23, -29, 5], [46, -37, 5.4], [56, -24, 4]]) { petals(c, x, y, r, 5, 0.36, CREAM, r); c.fillStyle = GOLD; dot(c, x, y, r * 0.3); } },
  c => { for (let x = -60, i = 0; x < 64; x += 4.5, i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? CREAM : INK; c.fillRect(x, -36.5 + j * 4.5, 4.6, 4.6); if (x > -20 && x < 30) c.fillRect(x, -22 + j * 3.4, 4.6, 3.5); } },
  c => {
    c.strokeStyle = CREAM; c.lineWidth = 1.7; c.lineCap = 'round';
    for (const [y, r] of [[-29, 5], [-13, 5]]) for (let x = -60; x < 66; x += 10) { c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.stroke(); c.fillStyle = GOLD; dot(c, x, y - 1.4, 1.7); }
    c.fillStyle = CREAM; for (let x = -55; x < 64; x += 5) dot(c, x, -37.6, 1.15);
  },
  (c, color) => { c.fillStyle = color === 'yellow' ? '#e0313a' : GOLD; c.fill(FLAME); c.fillStyle = color === 'yellow' ? '#ff9a3d' : '#ff7a1a'; if (color === 'red') c.fillStyle = CREAM; c.fill(CORE); },
];
const pictures = new Map(), FRAMES = 32; export const LOOP = 2;
export function stamp(c, key, [x, y, w, h], draw) {
  const m = c.getTransform(), k = Math.min(8, Math.ceil(Math.hypot(m.a, m.b) * 2) / 2 || 1), id = `${key} ${k}`; let o = pictures.get(id);
  if (!o) { if (pictures.size > 500) pictures.clear(); o = document.createElement('canvas'); o.width = Math.ceil(w * k); o.height = Math.ceil(h * k); const p = o.getContext('2d'); p.scale(k, k); p.translate(-x, -y); draw(p); pictures.set(id, o); }
  c.drawImage(o, x, y, o.width / k, o.height / k);
}
const loop = (c, key, box, time, draw) => { const f = Math.floor(mod(time / LOOP, 1) * FRAMES); stamp(c, `${key} ${f}`, box, p => draw(p, f / FRAMES * 2 * Math.PI)); };   // draw gets how far round the loop is

export function paint(c, look, color) { if (look?.[0]) stamp(c, `paint ${look[0]} ${color}`, [-62, -46, 128, 42], p => { p.clip(BODY); PAINT[look[0]](p, color); }); }

export function glow(c, look, time) { // light on the road, under the wheels
  const on = look?.[1]; if (!(on > 2)) return; const color = on === 3 ? 'rgb(56 224 138' : on === 4 ? 'rgb(255 104 190' : `hsl(${Math.floor(mod(time / 5, 1) * 36) * 10} 95% 62%`;   // left open, for the alpha
  c.save(); c.globalAlpha *= 0.75 + 0.2 * Math.sin(time * 3);
  stamp(c, color, [-88, -19, 180, 38], p => { p.scale(1, 0.2); const g = p.createRadialGradient(2, 0, 10, 2, 0, 88); g.addColorStop(0, `${color} / 1)`); g.addColorStop(0.5, `${color} / .65)`); g.addColorStop(1, `${color} / 0)`); p.fillStyle = g; p.fillRect(-90, -95, 184, 190); }); c.restore();
}
export function lights(c, look, time, night) {
  const on = look?.[1]; if (!on) return;
  if (on === 2) stamp(c, `spots ${night}`, [-20, -112, 142, 64], p => spots(p, night));
  else if (on === 1 || on === 5) loop(c, `bulbs ${on}`, [-60, -92, 90, 24], time, (p, at) => bulbs(p, on, at));
  else { c.fillStyle = on === 3 ? '#7dffc0' : '#ffa6dc'; c.beginPath(); c.roundRect(-18, -10.5, 46, 2.6, 1.3); c.fill(); }
}
function spots(c, night) {
    for (const x of [-12, 0, 12]) { c.fillStyle = INK; c.fillRect(x - 1.2, -92, 2.4, 6); box(c, x - 5, -98, 9, 9, 4, INK); c.fillStyle = '#fff3b8'; c.beginPath(); c.ellipse(x + 3.4, -93.5, 2.5, 4, 0, 0, 7); c.fill(); }
    const g = c.createLinearGradient(16, 0, 120, 0); g.addColorStop(0, `rgba(255,243,184,${night ? 0.5 : 0.6})`); g.addColorStop(1, 'rgba(255,243,184,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(16, -97); c.lineTo(120, -98); c.lineTo(120, -52); c.lineTo(16, -90); c.fill();
}
function bulbs(c, on, at) {
  for (let i = 0; i < 9; i++) { // bulbs along the roof; the rainbow ones chase each other
    const x = -51 + i * 8.6, y = -77.4 - i * 0.55 + (i % 2) * 1.6, lit = on === 5 ? 1 : 0.55 + 0.45 * Math.sin(at * 2 + i * 2.1), color = on === 5 ? `hsl(${mod(i * 40 - at * 180 / Math.PI, 360)} 95% 64%)` : BULBS[i % 5];
    c.save(); c.globalAlpha *= 0.42 * lit; c.fillStyle = color; dot(c, x, y, 5.6); c.restore(); c.fillStyle = color; dot(c, x, y, 2.5); if (lit > 0.7) { c.fillStyle = 'rgba(255,255,255,.8)'; dot(c, x - 0.6, y - 0.7, 0.9); }
  }
}
const mod = (a, n) => ((a % n) + n) % n;

// Behind the roof. A cloth waves in strips, each a little later than the one before.
export function flag(c, look, time) { if (look?.[2]) loop(c, `flag ${look[2]}`, [-106, -134, 62, 74], time, (p, at) => wave(p, look[2], at)); }
function wave(c, on, at) {
  c.lineCap = 'round';
  if (on === 2) { // a kite on a string
    const x = -83 + Math.sin(at) * 4, y = -106 + Math.cos(at) * 4; c.strokeStyle = CREAM; c.lineWidth = 1; c.beginPath(); c.moveTo(-55, -72); c.quadraticCurveTo(-70, -78, x, y); c.stroke();
    c.strokeStyle = '#f0609e'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 6, y + 13); for (let i = 1; i < 9; i++) c.lineTo(x - 6 - i * 1.6, y + 13 + i * 2.6 + 2.6 * Math.sin(at * 2 - i)); c.stroke();
    c.save(); c.translate(x, y); c.rotate(0.35 + Math.sin(at) * 0.1); for (const [color, a, b] of [['#e0313a', -11, -15], ['#ffcf24', 11, -15], ['#2f7de1', 11, 17], ['#1fa86a', -11, 17]]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.lineTo(a, 0); c.lineTo(0, b); c.fill(); }
    c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -15); c.lineTo(0, 17); c.moveTo(-11, 0); c.lineTo(11, 0); c.stroke(); c.restore(); return;
  }
  if (on === 4) { // three peacock feathers
    for (const [a, l] of [[-0.98, 38], [-0.3, 43], [-0.64, 47]]) { const b = a + Math.sin(at + a * 5) * 0.05, x = -55 + Math.sin(b) * l, y = -72 - Math.cos(b) * l * 0.92; c.strokeStyle = '#1fa86a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-55, -70); c.lineTo(x, y); c.stroke();
      c.save(); c.translate(x, y); c.rotate(b); for (const [color, r, h] of [['#1fa86a', 8, 11.5], ['#ffcf24', 5.4, 7.4], ['#1cb8c4', 4.2, 5.4], ['#27308f', 2.5, 3.2]]) { c.fillStyle = color; c.beginPath(); c.ellipse(0, (11.5 - h) * 0.4, r, h, 0, 0, 7); c.fill(); } c.restore(); } return;
  }
  const px = -63, py = -113, W = 29, H = 19, n = 10; c.strokeStyle = '#cfc8da'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-54, -66); c.lineTo(px, py - 2); c.stroke(); c.fillStyle = GOLD; dot(c, px, py - 3, 2.4);
  const up = k => Math.sin(at * 2 - k * 4) * 3.2 * k; c.save(); c.beginPath(); c.moveTo(px, py); for (let i = 1; i <= n; i++) c.lineTo(px - W * i / n, py + up(i / n)); if (on === 5) c.lineTo(px - W + 8, py + H / 2 + up(0.75)); for (let i = n; i >= 0; i--) c.lineTo(px - W * i / n + (H * 0.2) * 1, py + H + up(i / n)); c.closePath(); c.clip();
  if (on === 1) for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { c.fillStyle = (i + j) % 2 ? INK : '#fff'; c.fillRect(px + 4 - (i + 1) * 5, py - 3 + j * 5 + up(i / 7), 5.3, 5.3); }
  else { c.fillStyle = on === 3 ? '#2f7de1' : GOLD; c.fillRect(px - W - 4, py - 6, W + 10, H + 12); c.save(); c.translate(px - 12, py + H / 2 + up(0.45)); if (on === 3) { c.rotate(at / 8); c.fillStyle = GOLD; for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(4.9, -2); c.lineTo(8.6, 0); c.lineTo(4.9, 2); c.fill(); } dot(c, 0, 0, 4); } else { c.fillStyle = '#a91c31'; c.fill(CROWN); } c.restore(); }
  c.restore();
}

export function sticker(c, look) { // on the front, cut out with a cream edge
  if (look?.[3]) stamp(c, `sticker ${look[3]}`, [21, -46, 22, 22], p => cut(p, look[3])); }
function cut(c, on) {
  c.save(); c.translate(31.5, -34.8); c.rotate(-0.12); c.fillStyle = 'rgba(20,12,35,.3)'; dot(c, 0.5, 0.9, 8.6); c.fillStyle = CREAM; dot(c, 0, 0, 8.4);
  if (on === 1) { c.fillStyle = '#f0a500'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 3 : 7; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }
  else if (on === 2) { c.scale(1.15, 1.15); c.fillStyle = '#e0313a'; c.fill(HEART); }
  else if (on === 3) { for (const [a, color] of [[-1.25, '#a82a68'], [1.25, '#a82a68'], [-0.66, '#d8488a'], [0.66, '#d8488a'], [0, '#ff86b9']]) { c.save(); c.translate(0, 4.4); c.rotate(a); c.fillStyle = color; c.beginPath(); c.ellipse(0, -4.6, 2, 4.6, 0, 0, 7); c.fill(); c.restore(); } }
  else if (on === 4) { c.fillStyle = '#b3202c'; dot(c, 0, 0, 6.8); c.strokeStyle = CREAM; c.lineWidth = 1; for (const x of [-1.5, 1.5]) { c.beginPath(); c.moveTo(x - 1, -6.4); c.quadraticCurveTo(x + 1.4, 0, x - 1, 6.4); c.stroke(); } }
  else { c.fillStyle = '#6b7f99'; c.beginPath(); c.ellipse(-1.2, -0.6, 5, 3.8, 0, 0, 7); c.fill(); c.fillRect(-5.6, 0, 2.7, 5); c.fillRect(-0.3, 0, 2.7, 5); dot(c, 3.8, -2, 2.9); c.strokeStyle = '#6b7f99'; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(5.8, -1.500); c.quadraticCurveTo(7, 2, 5.400, 4); c.stroke(); c.fillStyle = '#4d5f78'; c.beginPath(); c.ellipse(1.9, -1.9, 1.7, 2.3, 0, 0, 7); c.fill(); c.fillStyle = INK; dot(c, 4.800, -2.700, 0.6); }
  c.restore();
}
