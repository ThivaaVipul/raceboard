// The cards on the start screen, one for each way to play, with a small moving picture. Only the chosen card moves.
// Drawn in the game's own colours, with your own tuk and with whoever chases you in the town you are in.
import { drawTuk } from './scene.js';
import { CHASERS } from './chasers.js';
import { PITCH, egg, hen, leanAt, rack, splat, stack } from './hen.js';
import { box, colorsOf, dot } from './places.js';

export const MODES = { race: 'Race', chase: 'Chase', eggs: 'Egg delivery', sky: 'Firework show', daily: 'Daily race', trip: 'Road trip', friends: 'Friends' };
const W = 140, H = 84, SIDE = 60, mod = (a, b) => ((a % b) + b) % b;   // every picture is drawn in this size, with some road to spare at the sides for a wide card
const PATH = [[14, 66], [31, 50], [50, 58], [64, 38], [83, 46], [97, 26], [115, 34], [127, 17]];   // the eight towns

function put(c, x, y, k, tuk, t) { c.save(); c.translate(x, y); c.scale(k, k); drawTuk(c, { spin: t * 9, lane: 0, ...tuk }, t); c.restore(); }
function road(c, P, y, t) {
  c.fillStyle = P.kerb; c.fillRect(-SIDE, y - 2.5, W + 2 * SIDE, 2.5); c.fillStyle = P.road; c.fillRect(-SIDE, y, W + 2 * SIDE, H - y); c.fillStyle = P.dash; c.globalAlpha = 0.7;
  for (let x = -SIDE - mod(t * 62, 26); x < W + SIDE; x += 26) c.fillRect(x, (y + H) / 2 - 1, 13, 2); c.globalAlpha = 1;
}
function hills(c, P, y, t) {
  c.fillStyle = P.far; for (let x = -mod(t * 5, 60) - 90; x < W + 100; x += 60) { c.beginPath(); c.ellipse(x, y, 40, 20, 0, Math.PI, 0); c.fill(); }
  c.fillStyle = P.leaf[0]; for (let x = -mod(t * 14, 34) - 78; x < W + 80; x += 34) { c.beginPath(); c.ellipse(x, y, 15, 9, 0, Math.PI, 0); c.fill(); }
}
function say(c, x, y, what, k) { // a speech bubble
  c.save(); c.translate(x, y); c.scale(k, k); box(c, -13, -12, 26, 22, 8, '#fff7e6'); c.fillStyle = '#fff7e6'; c.beginPath(); c.moveTo(-5, 8); c.lineTo(5, 8); c.lineTo(-3, 16); c.fill();
  c.font = '14px "Noto Color Emoji", "Apple Color Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(what, 0, 0.5); c.restore();
}
const DRAW = {
  race(c, s, P, t) {
    hills(c, P, 36, t); road(c, P, 36, t); const go = (i, w) => Math.sin(t * w + i * 2) * 7;
    put(c, 92 + go(1, 0.9), 50, 0.36, { ...s.party, color: s.free[0] }, t); put(c, 34 + go(2, 1.1), 62, 0.42, { ...s.party, color: s.free[1] }, t); put(c, 78 + go(3, 0.7), 78, 0.52, { ...s.party, ...s.me }, t);
  },
  chase(c, s, P, t, stamp) {
    const who = CHASERS[s.place], near = 0.12 + Math.sin(t * 1.3) * 0.08, k = 0.44; hills(c, P, 42, t); road(c, P, 42, t);
    c.save(); c.translate(66 - near * 26, 66); c.scale(k, k); who.draw(c, stamp, c.getTransform().a, { near, spin: t * 9, tick: t + 0.4, run: t * 9 + 0.6, night: s.night, end: 0 }); c.restore();
    put(c, 105, 77, 0.46, { ...s.party, ...s.me, cargo: who.cargo }, t);
  },
  eggs(c, s, P, t) { // every few seconds one falls, and she says what she thinks of it
    hills(c, P, 42, t); road(c, P, 42, t); const k = mod(t, 4.2), bend = Math.sin(t * 2.2) * 3 + (k < 1 ? Math.sin(k * 11) * 9 * (1 - k) : 0), slots = [1, 2, 1, 1, 2, 1], x = 76, T = c.getTransform(), z = Math.min(0.47, (75 + T.f / T.a) / 158);   // the whole tower fits, on low cards too
    if (k > 0.5 && k < 3) { c.save(); c.translate(32 - (k - 0.5) * 62, 78); splat(c, { age: k - 0.5, size: 0.42, turn: 1 }); c.restore(); }
    put(c, x, 79, z, { ...s.party, ...s.me, load: q => { rack(q); stack(q, [0, 1, 2].map(n => ({ slots: n === 2 && k < 3.6 ? [0, ...slots.slice(1)] : slots, lift: 0 })), bend, t); q.translate(leanAt(bend, 2), -3 * PITCH - (k < 0.5 ? Math.sin(k * 2 * Math.PI) * 9 : 0)); hen(q, { mood: k < 1.3 ? 'cross' : 'calm', flap: k < 0.45 ? 1 : 0, tick: t, hat: s.party.hat }); } }, t);
    if (k < 0.5) egg(c, x - z * 43 - k * 48, 79 - z * 117 + k * k * 210, 1, k * 9, z);
  },
  sky(c, s, P, t) { // always night, and there is always one in the air
    const g = c.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, '#0b0926'); g.addColorStop(0.7, '#2a1650'); g.addColorStop(1, '#6b3560'); c.fillStyle = g; c.fillRect(-SIDE, -H, W + 2 * SIDE, H * 2);
    c.fillStyle = '#fff4e6'; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.25 + (i * 7 % 5) * 0.12; dot(c, mod(i * 47.3, W + 2 * SIDE) - SIDE, mod(i * 19.7, 40), 0.7); } c.globalAlpha = 1;
    c.fillStyle = '#1d1547'; c.fillRect(-SIDE, 56, W + 2 * SIDE, 14); c.fillStyle = '#4a3452'; c.beginPath(); c.ellipse(70, 84, 170, 18, 0, 0, 7); c.fill(); c.lineCap = 'round';
    [[98, 25, 24, '#ffb52e', '#fff0bd'], [54, 17, 17, '#ff5fae', '#ffd6ea'], [122, 14, 14, '#4d8dff', '#d3e4ff'], [22, 30, 15, '#3fe87c', '#d6ffe0']].forEach(([x, y, R, color, tip], i) => {
      const k = mod(t * 0.34 + i * 0.27 + 0.3, 1), up = k / 0.2, b = (k - 0.2) / 0.8; c.strokeStyle = color; if (up < 1) { c.globalAlpha = 0.9; c.lineWidth = 1.4; const h = 70 - (70 - y) * (1 - (1 - up) ** 2); c.beginPath(); c.moveTo(x, Math.min(70, h + 11)); c.lineTo(x, h); c.stroke(); c.globalAlpha = 1; return; }
      const r = R * (1 - (1 - b) ** 3), fall = b * b * 7; c.globalAlpha = Math.min(1, (1 - b) * 2); c.lineWidth = 1.5; c.beginPath(); for (let n = 0; n < 22; n++) { const a = n * 2.399, q = 0.45 + 0.55 * Math.sqrt((n + 0.5) / 22), dx = Math.cos(a) * q, dy = Math.sin(a) * q; c.moveTo(x + dx * r * 0.45, y + dy * r * 0.45 + fall * 0.3); c.lineTo(x + dx * r, y + dy * r + fall); } c.stroke();
      c.fillStyle = tip; for (let n = 0; n < 22; n++) { const a = n * 2.399, q = 0.45 + 0.55 * Math.sqrt((n + 0.5) / 22); dot(c, x + Math.cos(a) * q * r, y + Math.sin(a) * q * r + fall, 0.95); } c.globalAlpha = 0.3 * Math.max(0, 1 - b * 3); c.fillStyle = color; dot(c, x, y, R * 1.1); c.fillRect(-SIDE, 56, W + 2 * SIDE, 12); c.globalAlpha = 1;
    });
    put(c, 44, 80, 0.44, { ...s.party, ...s.me }, 0);
  },
  daily(c, s, P, t) {
    hills(c, P, 60, t); road(c, P, 60, t); c.save(); c.translate(70, 34); c.rotate(Math.sin(t * 1.6) * 0.045);
    box(c, -25, -26, 50, 54, 7, '#b9ad98'); box(c, -25, -28, 50, 53, 7, '#fff7e6'); c.fillStyle = '#e0313a'; c.beginPath(); c.roundRect(-25, -28, 50, 15, [7, 7, 0, 0]); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff7e6'; c.font = '800 11px "Baloo Thambi 2", sans-serif'; c.fillText(s.month, 0, -19.5); c.fillStyle = '#2b2338'; c.font = '800 32px "Baloo Thambi 2", sans-serif'; c.fillText(s.day, 0, 9);
    if (s.done) { c.strokeStyle = '#1fa86a'; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(6, 13); c.lineTo(15, 22); c.lineTo(33, 1); c.stroke(); } c.restore();
    put(c, 28 + Math.sin(t * 0.8) * 5, 79, 0.36, { ...s.party, ...s.me }, t);
  },
  trip(c, s, P, t) {
    c.fillStyle = s.night ? '#234a45' : '#7cc98f'; c.beginPath(); c.roundRect(-SIDE - 30, 8, W + 2 * SIDE + 60, H, 26); c.fill(); c.fillStyle = s.night ? '#2d5c52' : '#97d8a4'; for (const [x, y, r] of [[36, 26, 13], [108, 60, 17], [60, 72, 11]]) dot(c, x, y, r);
    c.lineJoin = c.lineCap = 'round'; for (const [color, w, dash] of [['#fff7e6', 7, []], ['#3c3a45', 1.8, [4, 5]]]) { c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); PATH.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } c.setLineDash([]);
    PATH.forEach(([x, y], i) => { c.fillStyle = '#2b2338'; dot(c, x, y, 5); c.fillStyle = s.stamps[i] === 2 ? '#ffcf24' : s.stamps[i] ? '#1fa86a' : '#fff7e6'; dot(c, x, y, 3.4); });
    const [x, y] = PATH[s.next]; put(c, Math.max(26, Math.min(W - 26, x)), y - 4 - Math.abs(Math.sin(t * 3)) * 5, 0.34, { ...s.party, ...s.me }, t);
  },
  friends(c, s, P, t) {
    hills(c, P, 42, t); road(c, P, 42, t); put(c, 98, 60, 0.42, { ...s.party, color: s.free[2] }, t); put(c, 44, 76, 0.48, { ...s.party, ...s.me }, t);
    const n = Math.floor(t / 1.6), pop = k => Math.min(1, k * 5) * 1.05, k = mod(t, 1.6) / 1.6; say(c, 108, 15, ['😂', '🔥', '👏'][n % 3], n % 2 ? pop(k) : 1); say(c, 52, 23, ['👋', '😎', '❤️'][n % 3], n % 2 ? 1 : pop(k));
  },
};

export function createCards(box, state) { // `state` tells what the pictures show, and `calm` keeps them still
  let was = '', drawn = 0, t = 1; const stamps = new Map(), of = m => box.querySelector(`#mode-${m}`)?.parentNode.querySelector('canvas');
  function draw(m, s) {
    const cv = of(m); if (!cv || !cv.clientWidth) return; const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d'), k = Math.max(w / (W + 2 * SIDE), h / H, h < w / 2.4 ? 0 : w / W), P = colorsOf(s.place, s.night); c.setTransform(k, 0, 0, k, (w - W * k) / 2, h - H * k);
    const g = c.createLinearGradient(0, 0, 0, 46); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(-W, -H, W * 3, H * 3);
    DRAW[m](c, s, P, t, (sw, sh, paint) => {
      const key = `${s.place} ${s.night}`, z = c.getTransform().a; let o = stamps.get(key);
      if (!o || o.z !== z) { o = document.createElement('canvas'); o.width = Math.ceil(sw * z); o.height = Math.ceil(sh * z); o.z = z; const q = o.getContext('2d'); q.scale(z, z); paint(q); stamps.set(key, o); } return o;
    });
  }
  new ResizeObserver(() => { was = ''; }).observe(box);
  return {
    fresh() { stamps.clear(); was = ''; },   // the fonts are here
    tick(now, dt, calm) { // 25 pictures a second are plenty for something this small
      t += dt; if (calm) t = 1; if (now - drawn < 38) return; drawn = now; const s = state(), key = JSON.stringify(s);
      if (key !== was) { was = key; for (const m of Object.keys(MODES)) draw(m, s); } else if (!calm) draw(s.mode, s);
    },
  };
}
