// Everything Egg delivery draws: eggs, trays, the hen who watches over them, the shops at the roadside and what is left on
// the road after a slip. In tuk units, as in src/scene.js.
import { box, dot } from './places.js';

export const PITCH = 12, WIDE = 62, SHELLS = ['', '#fff4e0', '#f0c79b'];   // from one tray to the next; no egg, a white one, a brown one
const poly = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
export const slotX = j => (j - 2.5) * 9.4;

export function egg(c, x, y, kind, turn = 0, k = 1) {
  c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); c.fillStyle = SHELLS[kind]; c.beginPath(); c.moveTo(0, -6.6); c.bezierCurveTo(3.6, -6.6, 4.9, -1.4, 4.9, 1); c.bezierCurveTo(4.9, 6.4, -4.9, 6.4, -4.9, 1); c.bezierCurveTo(-4.9, -1.4, -3.6, -6.6, 0, -6.6); c.fill();
  c.fillStyle = 'rgba(120,70,40,.16)'; c.beginPath(); c.ellipse(1, 3.4, 3.6, 1.8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-1.7, -2.2, 1, 1.9, 0.4, 0, 7); c.fill(); c.restore();
}
export function tray(c, slots, bob = 0) { // its bottom at 0
  const w = WIDE / 2; c.fillStyle = '#9d8468'; c.beginPath(); c.moveTo(-w + 2, -7.5); c.lineTo(w - 2, -7.5); c.lineTo(w - 5, -1); c.lineTo(-w + 5, -1); c.fill();
  slots.forEach((kind, j) => { if (kind) egg(c, slotX(j), -8.4 - (bob ? Math.abs(Math.sin(bob + j * 1.3)) * 0.9 : 0), kind, Math.sin(j * 2.3) * 0.1); });
  c.fillStyle = '#c9b08c'; c.beginPath(); c.moveTo(-w, -7); for (let j = 0; j < 6; j++) { const x = -w + j * WIDE / 6; c.quadraticCurveTo(x + WIDE / 12, -2.6, x + WIDE / 6, -7); } c.lineTo(w - 3.5, 0); c.lineTo(-w + 3.5, 0); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-w + 4, -2.6, WIDE - 8, 1.1);
}
export function rack(c) { c.fillStyle = '#2b2338'; c.fillRect(-WIDE / 2, -2.4, WIDE, 2.4); for (const x of [-25, -1, 21]) c.fillRect(x, 0, 2.6, 4); }
// The trays on the roof. `bend`: how far the top of a full stack leans, and what is below leans less.
export const leanAt = (bend, k) => bend * ((k + 1) / 6) ** 1.6;
export function stack(c, trays, bend, tick) {
  trays.forEach((t, k) => { if (t.wait > 0) return; c.save(); c.translate(leanAt(bend, k), -k * PITCH - t.lift); c.rotate(bend * 0.0052 * (k + 1) ** 0.6 + (t.turn || 0)); const q = t.squash || 0; c.scale(1 + q * 0.1, 1 - q * 0.22); tray(c, t.slots, t.lift ? 0 : tick * 13); c.restore(); });
}

// The hen, looking ahead, her feet at 0. mood: calm, cross, scared, glad or huff. flap: 0 to 1. cool: she has her glasses on.
// walk: how far through her steps she is, or null. peck: 0 to 1, her beak on the ground. coat: whose feathers; the last one is the rooster.
export const COATS = [['#c9622d', '#8f3f1f', '#e59150', '#a34c22'], ['#f6efe2', '#c9bba6', '#ffffff', '#ddd0bc'], ['#4a3d4c', '#2a2130', '#6d5a62', '#352a3a'], ['#c8451f', '#0f5a4c', '#ffb52e', '#7a2516']];
export function hen(c, { mood = 'calm', flap = 0, tick = 0, hat = false, cool = false, walk = null, peck = 0, coat = 0 }) {
  const [main, dark, light, side] = COATS[coat], boss = coat === 3;
  const air = flap > 0.05, sit = !air && walk == null && (mood === 'calm' || mood === 'huff'), low = sit ? 0 : 5, nod = air ? 0 : mood === 'glad' ? Math.abs(Math.sin(tick * 9)) * 3 : Math.sin(tick * 3.2) * 0.7, shake = mood === 'scared' ? Math.sin(tick * 55) * 0.9 : 0, beat = Math.sin(tick * 34);
  c.save(); c.translate(shake, -low - (mood === 'glad' && !air ? nod : 0)); if (mood === 'huff') c.scale(-1, 1);
  if (!sit) { c.strokeStyle = '#f0a020'; c.lineWidth = 1.9; c.lineCap = 'round'; for (const x of [-3, 3]) { const k = air ? Math.sin(tick * 18 + x) * 3 : walk == null ? 0 : Math.sin(walk + (x > 0 ? Math.PI : 0)) * 4, up = air || walk == null ? 0 : Math.max(0, Math.cos(walk + (x > 0 ? Math.PI : 0))) * 2.4; c.beginPath(); c.moveTo(x, -3); c.lineTo(x + k - 1, 4.6 - up); c.moveTo(x + k - 3, 5 - up); c.lineTo(x + k + 3, 5 - up); c.stroke(); } }
  if (peck) { c.translate(2, -8); c.rotate(peck * 0.5); c.translate(-2, 8); }
  // tail, body, breast
  c.fillStyle = dark; if (boss) for (const [a, l, w] of [[0.55, 27, 5], [0.95, 30, 5], [1.35, 25, 4.4]]) { c.save(); c.translate(-8, -11); c.rotate(a); c.beginPath(); c.moveTo(0, w * 0.7); c.quadraticCurveTo(-l * 0.7, w, -l, w * 2.6); c.quadraticCurveTo(-l * 0.8, -w, 0, -w * 0.7); c.fill(); c.restore(); } else for (const [a, l] of [[0.3, 14], [0.68, 17], [1.05, 16]]) { c.save(); c.translate(-9, -10); c.rotate(a + (air ? beat * 0.12 : 0)); c.beginPath(); c.ellipse(-l / 2, 0, l / 2 + 2, 4, 0, 0, 7); c.fill(); c.restore(); }
  c.fillStyle = main; c.beginPath(); c.moveTo(-14, -11); c.bezierCurveTo(-14, 2, 13, 3, 13.5, -10); c.bezierCurveTo(14, -17, 12, -24, 6, -23); c.bezierCurveTo(1, -22, 1, -17, -4, -17); c.bezierCurveTo(-9, -17, -14, -16, -14, -11); c.fill();
  c.fillStyle = light; c.beginPath(); c.moveTo(13.4, -13); c.bezierCurveTo(14, -3, 6, 0, 2, -1); c.bezierCurveTo(8, -5, 9, -9, 8, -15); c.fill();
  // head
  c.save(); c.translate(8 + (mood === 'cross' ? 2 : 0) + peck * 9, -25 - (mood === 'scared' ? -3 : nod * 0.5) + peck * 13); if (peck) { c.strokeStyle = main; c.lineWidth = 8; c.beginPath(); c.moveTo(-1, 0); c.lineTo(-9 * peck, -6 * peck); c.stroke(); c.rotate(peck * 0.75); } c.rotate(mood === 'cross' ? 0.16 + Math.sin(tick * 26) * 0.07 : 0);
  if (!hat) { c.fillStyle = '#e0313a'; for (const [x, y, r] of boss ? [[-4.6, -5.6, 2.9], [-1.4, -8.6, 3.3], [2.4, -8, 3.1], [4.8, -5, 2.4]] : [[-3.4, -5.6, 2.3], [0, -7.2, 2.7], [3.4, -5.6, 2.2]]) dot(c, x, y, r); }
  c.fillStyle = boss ? light : main; dot(c, 0, 0, 6.6); const open = mood === 'cross' ? 2.6 : air || mood === 'glad' ? 1.5 : 0;
  poly(c, '#ffc22e', [5, -2.6 - open * 0.3], [12.4, -open * 0.4], [5.4, 0.4]); poly(c, '#d98a00', [5.2, 0.4], [11, 0.8 + open], [5, 2.6 + open * 0.5]); c.fillStyle = '#e0313a'; c.beginPath(); c.ellipse(5.6, 4.8 + open * 0.4, 1.7, 2.8, 0, 0, 7); c.fill();
  if (cool && mood !== 'cross' && mood !== 'scared') { c.fillStyle = '#17112a'; c.beginPath(); c.roundRect(-0.6, -3.9, 7.2, 4.4, 1.7); c.fill(); c.fillRect(-6.2, -3.4, 6, 1.4); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0.8, -3, 1.8, 1.1); }
  else if (mood === 'glad' || mood === 'huff') { c.strokeStyle = '#1d1626'; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); mood === 'glad' ? c.arc(2.2, -0.8, 2, Math.PI * 1.1, Math.PI * 1.9) : (c.moveTo(0.3, -1.6), c.lineTo(4, -1.6)); c.stroke(); }
  else { const r = mood === 'scared' ? 3.4 : 2.6; c.fillStyle = '#fff'; dot(c, 2.2, -1.6, r); c.fillStyle = '#1d1626'; dot(c, mood === 'scared' ? 2.6 : 3, -1.4, mood === 'scared' ? 1.1 : 1.5); if (mood === 'cross') { c.strokeStyle = '#7a2f14'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1.2, -5.6); c.lineTo(4.6, -3.3); c.stroke(); } }
  if (hat) { c.fillStyle = '#e0313a'; c.beginPath(); c.moveTo(-6.4, -3.8); c.quadraticCurveTo(-5, -13, 2, -13.500); c.quadraticCurveTo(-8, -17, -11.500, -9); c.lineTo(-10, -8); c.quadraticCurveTo(4, -14, 5.4, -4.6); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-7, -6.4, 13, 3.6, 1.8); c.fill(); dot(c, -11.4, -8, 2.2); }
  c.restore();
  // wing: at her side, or beating. When she is scared she hides behind it.
  c.save(); mood === 'scared' && !air ? (c.translate(3, -13), c.rotate(-1.05)) : (c.translate(-1, -13), c.rotate(air ? -0.35 + beat * 1.05 : mood === 'cross' ? -0.35 + Math.sin(tick * 30) * 0.3 : 0.12 + nod * 0.03)); const w = air ? 1.25 : 1; c.scale(w, w);
  c.fillStyle = side; c.beginPath(); c.moveTo(3, -2.5); c.bezierCurveTo(-3, -6, -13, -5, -15, 1.500); c.quadraticCurveTo(-12, 1.500, -11.500, 4); c.quadraticCurveTo(-8, 3.6, -7, 6); c.bezierCurveTo(-1, 7.500, 4, 4, 3, -2.5); c.fill(); c.restore(); c.restore();
}

// What is left of an egg on the road. age in seconds: it spreads with a small wobble.
export function splat(c, { age, size, turn }) {
  const k = size * (age < 0.3 ? 0.35 + 0.8 * Math.sin(Math.min(1, age / 0.2) * Math.PI * 0.62) : 1); c.save(); c.scale(k, k * 0.42);
  c.fillStyle = '#fffaf0'; c.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, r = 15 + 3.4 * Math.sin(a * 3 + turn) + 1.8 * Math.sin(a * 5 - turn * 2), x = Math.cos(a) * r, y = Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill();
  c.fillStyle = '#ff9d1c'; dot(c, 1 + Math.sin(turn) * 3, 0, 7.4); c.fillStyle = '#ffc93d'; dot(c, 0.4 + Math.sin(turn) * 3, -1.4, 5.8); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-1.8 + Math.sin(turn) * 3, -3.8, 1.8, 1.2, 0, 0, 7); c.fill(); c.restore();
}
export const shell = (c, side) => { c.fillStyle = '#fff4e0'; c.beginPath(); c.arc(0, 0, 4.4, side, side + Math.PI); c.lineTo(-Math.cos(side) * 1.4, -Math.sin(side) * 1.4 - 1.4); c.fill(); };
export const feather = c => { c.fillStyle = '#d9793f'; c.beginPath(); c.ellipse(0, 0, 6, 2.2, 0, 0, 7); c.fill(); c.strokeStyle = '#8f3f1f'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-7, 0); c.lineTo(5, 0); c.stroke(); };

// ---- the shops. Middle at 0, on the ground at 0. All that never moves is drawn once.
export const STALL = { w: 136, h: 78, counter: 27, spot: 34 };   // spot: where your trays land on the counter
const CLOTH = [['#e0313a', '#fff7e6'], ['#1fa86a', '#fff7e6'], ['#f0609e', '#fff7e6'], ['#2f7de1', '#ffe08a'], ['#ff8a1f', '#fff7e6'], ['#0f8296', '#ffe08a'], ['#8d4fc4', '#ffd9ec'], ['#b8262f', '#ffcf24']];
export function stall(c, n, name) { // into a picture of w by h
  const [a, b] = CLOTH[n % CLOTH.length], w = 124; c.translate(STALL.w / 2, STALL.h - 2);
  c.fillStyle = '#5a3a2a'; c.fillRect(-w / 2 + 3, -74, 4, 74); c.fillRect(w / 2 - 7, -74, 4, 74); c.fillStyle = '#3d2b3f'; c.fillRect(-w / 2 + 7, -56, w - 14, 34);
  c.fillStyle = 'rgba(255,220,140,.25)'; c.beginPath(); c.moveTo(-6, -56); c.lineTo(6, -56); c.lineTo(34, -26); c.lineTo(-34, -26); c.fill(); c.fillStyle = '#ffe9b0'; dot(c, 0, -52, 3);
  c.fillStyle = '#6b4a35'; c.fillRect(-w / 2 + 9, -46, 32, 2); goods(c, n, -w / 2 + 25, -46);
  box(c, -w / 2 - 2, -STALL.counter, w + 4, 6, 2, '#e8c38d'); c.fillStyle = a; c.fillRect(-w / 2 + 2, -STALL.counter + 6, w - 4, STALL.counter - 6); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-w / 2 + 2, -STALL.counter + 6, w - 4, 3.4); box(c, -w / 2 + 8, -18.500, w - 16, 16, 5, '#2b2338'); c.font = '800 14px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffcf24'; c.fillText(name, 0, -9.400);
  for (let i = 0; i < 8; i++) { const x = -w / 2 - 5 + i * (w + 10) / 8, q = (w + 10) / 8; c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(x, -72); c.lineTo(x + q, -72); c.lineTo(x + q, -58); c.arc(x + q / 2, -58, q / 2, 0, Math.PI); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-w / 2 - 5, -72, w + 10, 2.4);
}
function goods(c, n, x, y) { // a few things on the shelf that say what is sold here
  const k = n % 8; c.save(); c.translate(x, y);
  if (k === 0) for (const i of [-9, 0, 9]) { c.fillStyle = '#e8b468'; c.beginPath(); c.arc(i, -4, 4.6, 0, Math.PI); c.fill(); c.fillStyle = '#ffb52e'; dot(c, i, -4, 2); }
  else if (k === 1) { c.fillStyle = '#8a90a0'; c.fillRect(-13, -3, 26, 3); c.fillStyle = '#e8c06a'; for (const i of [-7, -2, 4, 8]) c.fillRect(i, -5 - i % 3, 5, 3); }
  else if (k === 2) { box(c, -10, -8, 20, 8, 2, '#ffd9ec'); box(c, -7, -13, 14, 6, 2, '#fff7e6'); c.fillStyle = '#e0313a'; dot(c, 0, -14.5, 2); }
  else if (k === 3) for (const i of [-8, 0, 8]) poly(c, '#d98f3d', [i - 5, 0], [i + 5, 0], [i, -8]);
  else if (k === 4) for (const i of [-9, -2, 5]) box(c, i, -9, 5, 9, 1, ['#1fa86a', '#ffcf24', '#2f7de1'][(i + 9) / 7]);
  else if (k === 5) { for (const i of [-10, -4]) box(c, i, -5, 11, 4, 2, '#c98a3a'); c.fillStyle = '#fff7e6'; c.fillRect(8, -7, 6, 7); c.fillStyle = '#9a5b3c'; c.fillRect(8.8, -7, 4.4, 2); }
  else if (k === 6) for (const [i, f] of [[-9, '#f0609e'], [0, '#fff7e6'], [9, '#ffcf24']]) { c.fillStyle = f; for (let a = 0; a < 5; a++) dot(c, i + Math.cos(a * 1.257) * 3, -5 + Math.sin(a * 1.257) * 3, 2.2); }
  else { c.fillStyle = '#cfc8da'; c.beginPath(); c.arc(0, 0, 9, Math.PI, 0); c.fill(); c.fillRect(-11, -1.500, 22, 1.500); dot(c, 0, -10, 1.8); }
  c.restore();
}
export function keeper(c, n, { joy = 0, tick = 0, sad = false }) { // behind the counter. Arms go up when nothing is broken
  const skin = ['#9a5b3c', '#7f482d', '#b0714a'][n % 3], shirt = ['#fff7e6', '#9fd8d2', '#ffcf24', '#ffb3cf'][n % 4], y = -STALL.counter - Math.abs(Math.sin(tick * 10)) * 3 * joy; c.save(); c.translate(-6, y);
  const arm = (dir, up) => { c.strokeStyle = skin; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(dir * 7, -5); c.quadraticCurveTo(dir * 13, -6 - up * 5, dir * (12 + up), 1 - up * 17); c.stroke(); }; const wave = joy ? 0.85 + Math.sin(tick * 14) * 0.15 : 0;
  arm(-1, wave); arm(1, wave); c.fillStyle = shirt; c.beginPath(); c.moveTo(-9, 1); c.quadraticCurveTo(-9, -10, 0, -10); c.quadraticCurveTo(9, -10, 9, 1); c.fill(); c.fillStyle = skin; dot(c, 0, -15, 6.2);
  c.fillStyle = '#1d1626'; if (n % 2) { c.beginPath(); c.arc(0, -16.4, 6.6, Math.PI * 0.95, Math.PI * 2.05); c.fill(); dot(c, 5.6, -19, 3); } else { c.beginPath(); c.arc(0, -16.2, 6.5, Math.PI * 1.02, Math.PI * 1.98); c.fill(); }
  dot(c, -2.6, -14.6, 0.9); dot(c, 1.4, -14.6, 0.9); c.strokeStyle = '#1d1626'; c.lineWidth = 1.1; c.beginPath(); sad ? c.arc(-0.6, -10, 1.8, Math.PI * 1.1, Math.PI * 1.9) : c.arc(-0.6, -12.8, 2 + joy * 0.6, 0.15, Math.PI - 0.15); c.stroke(); c.restore();
}
