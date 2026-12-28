// What you see when your tuk goes up on two wheels: its floor, the axle, and wheels seen at a slant. In the tuk's own units.
import { skin, wheel } from './light.js';
import { stamp } from './trim.js';
import { WIDE, near, rise } from './wheels.js';

const REAR = -34, NOSE = 43, HUB = -12;
const line = (c, a, from, to, wide, color) => { c.strokeStyle = color; c.lineWidth = wide; c.lineCap = 'round'; c.beginPath(); c.moveTo(from[0], rise(a, ...from)); c.lineTo(to[0], rise(a, ...to)); c.stroke(); };
// A wheel leaning with the tuk: its tread shows below, and the face gets flatter.
function leaning(c, a, x, z, spin, blur, dark) {
  const k = Math.cos(a), y = rise(a, x, HUB, z), thick = 8 * Math.sin(a); c.save(); c.translate(x, y); c.fillStyle = '#0b0712'; c.beginPath(); c.ellipse(0, 0, 12.2, 12.2 * k, 0, 0, 7); c.ellipse(0, thick, 12.2, 12.2 * k, 0, 0, 7); c.rect(-12.2, 0, 24.4, thick); c.fill();
  c.strokeStyle = 'rgba(150,140,175,.4)'; c.lineWidth = 0.9; for (const f of [0.35, 0.72]) { c.beginPath(); c.ellipse(0, thick * f, 11.8, 12 * k, 0, 0.3, Math.PI - 0.3); c.stroke(); }
  c.scale(1, k); const turn = Math.floor((((spin / (Math.PI * 0.4)) % 1) + 1) % 1 * 8); stamp(c, blur > 3 ? 'wheel' : `wheel ${turn} ${blur}`, [-13, -13, 26, 26], p => wheel(p, skin(p, 'red'), 0, 0, turn / 8 * Math.PI * 0.4, blur / 4)); if (dark) { c.fillStyle = 'rgba(8,4,18,.5)'; c.beginPath(); c.arc(0, 0, 12.2, 0, 7); c.fill(); } c.restore();
}
export function underside(c, a, spin, blur) { // everything behind the painted side
  const p = (x, y, z) => c.lineTo(x, rise(a, x, y, z));
  c.fillStyle = '#17111f'; c.beginPath(); p(-57, -14, WIDE); p(-50, -11, WIDE); p(44, -11, WIDE); p(60, -16, WIDE * 0.62); p(60, -16, WIDE * 0.4); p(44, -11, 2); p(-55, -11, 2); p(-57, -14, 2); c.closePath(); c.fill();
  c.fillStyle = '#241c2f'; c.beginPath(); p(-50, -10, WIDE - 5); p(30, -10, WIDE - 5); p(30, -10, 6); p(-50, -10, 6); c.closePath(); c.fill();
  for (const z of [12, WIDE - 12]) line(c, a, [-52, -9, z], [36, -9, z], 2.6, '#4b4259'); for (const x of [-14, 6, 26]) line(c, a, [x, -9, 9], [x, -9, WIDE - 9], 2, '#3d354b');
  line(c, a, [-52, -7, WIDE * 0.42], [-8, -7, WIDE * 0.42], 5, '#6d6680'); line(c, a, [-52, -8.4, WIDE * 0.42], [-8, -8.4, WIDE * 0.42], 1.4, '#aaa3ba'); line(c, a, [-8, -7, WIDE * 0.42], [26, -7, WIDE * 0.5], 2, '#6d6680');   // the exhaust
  leaning(c, a, REAR, 1, spin, blur, true); line(c, a, [REAR, HUB, 6], [REAR, HUB, WIDE - 4], 4.4, '#8a8399'); line(c, a, [REAR, HUB + 1, 6], [REAR, HUB + 1, WIDE - 4], 1.2, '#d4cfdf');   // the axle from wheel to wheel
  line(c, a, [REAR, HUB, WIDE * 0.5], [REAR, HUB, WIDE * 0.62], 9, '#544b63');
  c.strokeStyle = '#8a8399'; c.lineWidth = 3; c.lineCap = 'round'; const hub = Math.cos(a) * HUB, top = rise(a, NOSE, -27, WIDE * 0.5); for (const d of [-4.500, 4.500]) { c.beginPath(); c.moveTo(NOSE + d * 0.3, hub + d * Math.sin(a)); c.lineTo(NOSE - 4 + d * 0.3, top + d * Math.sin(a)); c.stroke(); } c.strokeStyle = '#d4cfdf'; c.lineWidth = 1; c.beginPath(); c.moveTo(NOSE + 1, hub); c.lineTo(NOSE - 3, top); c.stroke();   // the fork, down to the one front wheel, which stays on the road
  leaning(c, a, NOSE, 0, spin, blur, false); leaning(c, a, REAR, WIDE, spin, blur, false);
}
export const side = (c, a) => c.transform(...near(a));
