// Paints the dirt from src/mud.js on a tuk: a film of dust, spatters that flew off the wheels, and brown rings on the tyres.
import { dot } from './places.js';
import { dice } from './light.js';
import { COLS, LEFT, ROWS, TOP } from './mud.js';
import { BODY, stamp } from './trim.js';

const W = 138, H = 98, REST = new Path2D('M-59-42L-55-74Q-53-86-42-87L8-88Q18-88 23-77L-40-76L-43-42ZM19-78L42-42L31-42L12-78ZM-19-10L29-10L30-17L-19.500-17Z');
// Every spatter has a place, a size, and how dirty it must be there before you see it. The long ones point away from their wheel.
const patch = (x, y) => 0.5 + 0.26 * Math.sin(x * 0.19 + 1.4 * Math.sin(y * 0.16)) + 0.24 * Math.sin(y * 0.27 + x * 0.12 + 2);   // mud comes in patches, not in spots
const SPATS = (() => {
  const r = dice(977), out = []; for (let i = 0; i < 1900; i++) {
    const back = i % 5 < 3, w = i % 4 === 3 ? null : back ? [-31, -10] : [40, -10], a = w ? -Math.PI * (0.46 + r() * 0.54) : 0, far = w ? 11 + r() ** 1.5 * 78 : 0, x = w ? w[0] + Math.cos(a) * far * (back ? 0.6 : 1) : -61 + r() * 124, y = w ? w[1] + Math.sin(a) * far * 0.8 - 1 : -8 - r() ** 1.7 * 78, big = r() ** 5;
    out.push({ x, y, a: w ? Math.atan2(y - w[1], x - w[0]) : r() * 3, r: 0.32 + r() ** 2 * 0.75 + big * 3.6, long: w ? 1 + r() * 0.55 : 1, need: 0.07 + 0.66 * patch(x, y) + r() * 0.2, tone: Math.floor(r() * 3), edge: big > 0.06 ? Array.from({ length: 11 }, () => 0.62 + r() * 0.62) : null });
  } return out.sort((a, b) => a.r - b.r);
})();
const DRY = ['#9b7750', '#a27e56', '#94704a'], WET = ['#573820', '#5e3d23', '#50331c'];
let skins = null, veil = null, dust = null; const coats = new Map();
function mask(k) { // everything of the tuk that dirt sticks to; the driver keeps clean
  if (skins?.k === k) return skins.o; const o = document.createElement('canvas'); o.width = Math.ceil(W * k); o.height = Math.ceil(H * k); const c = o.getContext('2d'); c.scale(k, k); c.translate(-LEFT, -TOP); c.fill(BODY); c.fill(REST);
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.55)'; dot(c, 55, -31, 5.4); skins = { k, o }; return o;   // the light shines through
}
function film(mud) { // the dust, one point for every square, blown up softly
  if (!veil) { veil = document.createElement('canvas'); veil.width = COLS; veil.height = ROWS; dust = veil.getContext('2d').createImageData(COLS, ROWS); }
  const w = mud.wet, d = dust.data; for (let i = 0; i < mud.now.length; i++) { const v = Math.min(1, mud.now[i] * 1.05); d[i * 4] = 178 - w * 80; d[i * 4 + 1] = 142 - w * 76; d[i * 4 + 2] = 98 - w * 60; d[i * 4 + 3] = v * (150 - w * 30) + w * 105 * v ** 3; } veil.getContext('2d').putImageData(dust, 0, 0); return veil;
}
function clod(c, s, x, y, r) { // no round edges: soft corners between uneven points
  const n = s.edge.length, at = i => { const t = i % n / n * 2 * Math.PI, d = r * s.edge[i % n], u = Math.cos(t) * d * s.long, v = Math.sin(t) * d; return [x + u * Math.cos(s.a) - v * Math.sin(s.a), y + u * Math.sin(s.a) + v * Math.cos(s.a)]; }, mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  c.beginPath(); c.moveTo(...mid(at(n - 1), at(0))); for (let i = 0; i < n; i++) c.quadraticCurveTo(...at(i), ...mid(at(i), at(i + 1))); c.fill();
}
function paint(o, mud, k) {
  const c = o.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, o.width, o.height); c.setTransform(k, 0, 0, k, -LEFT * k, -TOP * k);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(film(mud), LEFT, TOP, COLS * 6, ROWS * 6);
  const much = 0.62 + mud.wet * 0.75, colors = mud.wet > 0.5 ? WET : DRY; for (const s of SPATS) {
    const is = mud.at(s.x, s.y) * much; if (is < s.need) continue; const r = s.r * Math.min(1, 0.45 + (is - s.need) * 3.2); c.fillStyle = colors[s.tone]; c.globalAlpha = 0.7 + 0.25 * mud.wet;
    if (!s.edge) { c.beginPath(); c.ellipse(s.x, s.y, r * s.long, r * 0.86, s.a, 0, 7); c.fill(); continue; }
    clod(c, s, s.x, s.y, r); if (r < 1.9) continue; c.globalAlpha = 0.13; c.fillStyle = '#ffe2b4'; clod(c, s, s.x - r * 0.12, s.y - r * 0.2, r * 0.5);   // thick, so it catches some light
  }
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(mask(k), 0, 0);
}
function rub(o, mud, k) { // a wet sponge went over it
  const c = o.getContext('2d'); c.setTransform(k, 0, 0, k, -LEFT * k, -TOP * k); c.globalCompositeOperation = 'destination-out';
  for (const [v, x, y, r, much] of mud.rubs) if (v > o.version) { c.globalAlpha = Math.min(1, much * 2.4); c.save(); c.translate(x, y); c.scale(r / 15, r / 15); stamp(c, 'sponged', [-16, -16, 32, 32], p => { const g = p.createRadialGradient(0, 0, 0, 0, 0, 16); g.addColorStop(0, '#000'); g.addColorStop(0.7, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); p.fillStyle = g; p.fillRect(-16, -16, 32, 32); }); c.restore(); } c.globalAlpha = 1;
}
export function coat(c, mud) { // on the side of the tuk, over the paint
  const m = c.getTransform(), k = Math.min(4, Math.ceil(Math.hypot(m.a, m.b))); let o = coats.get(k); if (!o && !mud.total()) return;
  if (!o) { if (coats.size > 3) coats.clear(); o = document.createElement('canvas'); o.width = Math.ceil(W * k); o.height = Math.ceil(H * k); coats.set(k, o); }
  if (!(o.version >= mud.base)) paint(o, mud, k); else if (o.version < mud.version) rub(o, mud, k); o.version = mud.version; c.drawImage(o, LEFT, TOP, o.width / k, o.height / k);
}
export function tyre(c, mud) { // around 0, 0, over a wheel
  const n = Math.min(4, Math.round((mud.at(-52, -14) + mud.at(26, -14)) * 2.2)), wet = mud.wet > 0.5; if (n < 1) return;
  stamp(c, `tyre ${n} ${wet}`, [-13, -13, 26, 26], p => { const r = dice(61); p.fillStyle = (wet ? WET : DRY)[1]; for (let i = 0; i < n * 46; i++) { const a = r() * 7, d = 6.6 + r() * 5.4; p.globalAlpha = 0.5 + r() * 0.4; dot(p, Math.cos(a) * d, Math.sin(a) * d, 0.4 + r() ** 2 * 1.5); } p.globalAlpha = 0.13 * n; p.strokeStyle = (wet ? WET : DRY)[0]; p.lineWidth = 4.6; p.beginPath(); p.arc(0, 0, 9.8, 0, 7); p.stroke(); });
}
