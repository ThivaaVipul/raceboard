// The cards on the start screen, one for each way to play, with a small moving picture. Only the chosen card moves. The ones in the
// yard, for Amma, Thatha and Nangi, all do.
// Drawn in the game's own colours, with your own tuk and with whoever chases you in the town you are in.
import { drawTuk } from './scene.js';
import { CHASERS } from './chasers.js';
import { PITCH, egg, hen, leanAt, rack, splat, stack } from './hen.js';
import { box, colorsOf, dot } from './places.js';
import * as A from './kitchenart.js';
import { bit } from './food.js';
import * as T from './thatha.js';
import * as V from './patchart.js';
import * as F from './boatart.js';
import * as N from './nightart.js';
import { SCENES, INK } from './shadows.js';
import * as S from './streamart.js';
import { GLOW, lantern } from './lanternart.js';
import { SHAPES } from './lantern.js';

export const MODES = { race: 'Race', chase: 'Chase', eggs: 'Egg delivery', sky: 'Firework show', daily: 'Daily race', trip: 'Road trip', friends: 'Friends' }, HOME = { cook: 'Cook with Amma', lantern: 'Make a lantern', garden: 'Amma\'s garden', boat: 'Paper boats', story: 'Power cut night' };   // HOME: what you do in the yard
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
const CUT = {}, shot = (w, h, draw) => { const o = document.createElement('canvas'); o.width = w * 1.6; o.height = h * 1.6; const c = o.getContext('2d'); c.scale(1.6, 1.6); draw(c); return o; };   // pictures that are slow to paint are painted once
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
  lantern(c, s, P, t) { // Thatha looks up at a lantern. It comes on, and then there is another one
    const g = c.createLinearGradient(0, 0, 0, 70); g.addColorStop(0, '#120c33'); g.addColorStop(0.7, '#3a2a66'); g.addColorStop(1, '#6a4a7c'); c.fillStyle = g; c.fillRect(-SIDE, -H, W + 2 * SIDE, H * 2); c.fillStyle = '#fff4e6'; for (let i = 0; i < 22; i++) { c.globalAlpha = 0.25 + (i * 7 % 5) * 0.12; dot(c, mod(i * 47.3, W + 2 * SIDE) - SIDE, mod(i * 17.7, 46), 0.7); } c.globalAlpha = 1;
    c.fillStyle = '#231c48'; for (let x = -SIDE; x < W + SIDE; x += 34) { c.beginPath(); c.ellipse(x, 66, 26, 11 + (x % 3) * 2, 0, Math.PI, 0); c.fill(); } const k = mod(t / 4.6 + 0.4, 1), i = Math.floor(t / 4.6 + 0.4), on = Math.min(1, Math.max(0, (k - 0.16) / 0.08)), l = { id: SHAPES[[0, 2, 5, 1, 4, 7, 3, 6][mod(i, 8)]].id, hue: [0, 4, 3, 1, 5, 2][mod(i, 6)], mark: 2 }, x = 96;
    const shine = (px, py, r, a, hue) => { const v = c.createRadialGradient(px, py, 0, px, py, r); v.addColorStop(0, `rgba(${GLOW[hue]},${a})`); v.addColorStop(1, `rgba(${GLOW[hue]},0)`); c.fillStyle = v; c.fillRect(px - r, py - r, r * 2, r * 2); }; for (const [px, hue] of [[8, 1], [136, 0], [-34, 3], [172, 4]]) { shine(px, 52, 11, 0.8, hue); c.fillStyle = '#fff3d0'; dot(c, px, 52, 1.3); }
    if (on) shine(x, 36, 74 * on, 0.62 * on, l.hue); c.save(); c.translate(38, 38); c.scale(0.62, 0.62); c.save(); c.translate(-42, -12); T.body(c); c.restore(); c.save(); c.translate(0, -8); c.rotate(0.07 + Math.sin(t * 1.6) * 0.03); c.translate(-33, -46); T.head(c, on ? 'happy' : 'calm', 1, mod(t, 3.3) < 0.12); c.restore(); c.restore();
    c.fillStyle = '#84535a'; c.fillRect(-SIDE, 74, W + 2 * SIDE, 20); c.fillStyle = 'rgba(255,215,185,.4)'; c.fillRect(-SIDE, 74, W + 2 * SIDE, 0.8); const still = k < 0.06 ? k / 0.06 : k > 0.95 ? (1 - k) / 0.05 : 1; c.save(); c.globalAlpha = still; c.translate(x, -14); c.rotate(Math.sin(t * 1.5) * 0.05); c.scale(0.62, 0.62); lantern(c, l, { lit: on > 0.5, string: 30, wave: (v, n) => Math.sin(t * 2.2 + n + v) * 3 }); c.restore();
  },
  garden(c, s, P, t) { // Amma waters a bed, and what stands in it grows while you look
    const g = c.createLinearGradient(0, -20, 0, 50); g.addColorStop(0, s.night ? '#161040' : '#8fd4f0'); g.addColorStop(1, s.night ? '#4b3a72' : '#fdeec0'); c.fillStyle = g; c.fillRect(-SIDE, -H, W + 2 * SIDE, H * 2); const at = (x, y, z, draw) => { c.save(); c.translate(x, y); c.scale(z, z); draw(c); c.restore(); };
    at(-SIDE - 20, -18, 0.44, q => V.behind(q, 468)); at(-SIDE - 20, 26, 0.5, q => { q.beginPath(); q.rect(0, 6.5, 640, 60); q.clip(); V.fence(q, 640); }); at(-SIDE - 20, 54, 0.62, q => V.lawn(q, 640));
    const k = mod(t / 7, 1), i = Math.floor(t / 7), id = ['tomato', 'chilli', 'brinjal', 'cucumber'][mod(i, 4)], grown = Math.round(Math.min(1, k / 0.62) * 26) / 26, pours = k < 0.62, tip = 0.42 + Math.sin(t * 4) * 0.03, x = 40, z = 0.5;
    at(x, 38, z, q => { q.save(); q.translate(-42, -12); A.body(q); q.restore(); q.save(); q.translate(0, -8); q.rotate(pours ? 0.06 : Math.sin(t * 2.2) * 0.05); q.save(); q.translate(-33, -46); A.head(q, pours ? 'calm' : 'happy', 1, mod(t, 3.2) < 0.12); q.restore(); V.hat(q); q.restore(); });
    at(98, 74, 0.6, q => { V.bricks(q, false); V.soil(q, pours ? 'wet' : 'dug'); q.save(); q.transform(1, 0, Math.sin(t * 1.3) * 0.03, 1, 0, 0); V.crop(q, id, Math.max(0.06, grown)); q.restore(); V.bricks(q, true); });
    at(x, 38, z, q => { const h = [54, -4 + Math.sin(t * 2) * 2]; const l = A.arm(q, -1, [-21, 10], [-30, 52]), r = A.arm(q, 1, [21, 10], h); A.hand(q, l[0], l[1]); q.save(); q.translate(...h); q.rotate(pours ? tip : 0.08); V.can(q); q.restore(); A.hand(q, r[0], r[1]);
      if (pours) { const [a, b] = V.ROSE, px = h[0] + a * Math.cos(tip) - b * Math.sin(tip), py = h[1] + a * Math.sin(tip) + b * Math.cos(tip); q.strokeStyle = 'rgba(214,240,255,.9)'; q.lineWidth = 2; q.lineCap = 'round'; q.setLineDash([7, 6]); q.lineDashOffset = -t * 120; for (let n = -2; n < 3; n++) { q.beginPath(); q.moveTo(px, py + n * 3); q.quadraticCurveTo(px + 8 + n * 4, py + 6, px + 16 + n * 9, py + 58); q.stroke(); } q.setLineDash([]); } });
  },
  story(c, s, P, t) { // Achchi by the candle, and what her story does on the wall
    const at = (x, y, z, draw) => { c.save(); c.translate(x, y); c.scale(z, z); draw(c); c.restore(); }, flick = Math.sin(t * 11) * 0.5 + Math.sin(t * 27) * 0.3, k = mod(t / 5.5, 4), n = Math.floor(k), f = k - n, [id, i] = [['white', 2], ['head', 1], ['eyes', 1], ['lady', 0]][n], a = Math.min(1, f * 9, (1 - f) * 9);
    c.drawImage(CUT.wall ||= shot(W + 2 * SIDE, 2 * H, o => { o.fillStyle = '#f0d69a'; o.fillRect(0, 0, 400, 200); o.fillStyle = '#5fa394'; o.fillRect(0, H + 52, 400, 40); o.fillStyle = '#8a3d2e'; o.fillRect(0, H + 50.6, 400, 1.6); o.fillStyle = '#b04a33'; o.fillRect(0, H + 70, 400, 20); const g = o.createRadialGradient(SIDE + 62, H + 44, 0, SIDE + 74, H + 32, 150); for (const [q, v] of [[0, '#ffdf98'], [0.3, '#f4a95c'], [0.6, '#a85a45'], [1, '#2a1636']]) g.addColorStop(q, v); o.globalCompositeOperation = 'multiply'; o.fillStyle = g; o.fillRect(0, 0, 400, 200); }), -SIDE, -H, W + 2 * SIDE, 2 * H);
    const o = CUT.shade ||= shot(286, 150, () => {}), q = o.getContext('2d'); q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, o.width, o.height); q.setTransform(1.6, 0, 0, 1.6, 143 * 1.6, 140 * 1.6); q.fillStyle = q.strokeStyle = INK; SCENES[id][i](q, f, t, 0.3); q.restore(); c.globalAlpha = 0.84 * a; at(91 + flick * 0.4, 51, 0.36, o2 => o2.drawImage(o, -143, -140, 286, 150)); c.globalAlpha = 1;
    at(24, 38, 0.44, o2 => { o2.drawImage(CUT.granny ||= shot(124, 170, e => { e.save(); e.translate(2, 4); N.chair(e); e.restore(); e.save(); e.translate(7, 36); N.body(e); e.restore(); e.save(); e.translate(7, 78); N.armrests(e); e.restore(); N.candle(e, 160, 70, 124, 170, true); }), -62, -48, 124, 170); o2.rotate(Math.sin(t * 1.9) * 0.04); const talk = Math.floor(t * 5) % 3; o2.drawImage(CUT[`say${talk}`] ||= shot(72, 66, e => { e.save(); N.head(e, 2, 1, false, talk); e.restore(); N.candle(e, 136, 50, 72, 66, true); }), -34, -56, 72, 66); });
    at(60, 66, 0.5, o2 => o2.drawImage(CUT.stool ||= shot(64, 92, e => { e.save(); e.translate(32, 40); N.stool(e); e.translate(0, -1); N.wax(e, 26); e.restore(); N.candle(e, 32, 8, 64, 92, true); }), -32, -40, 64, 92)); at(60, 51.5, 0.5, o2 => { o2.globalCompositeOperation = 'lighter'; const g = o2.createRadialGradient(0, -8, 0, 0, -8, 44); g.addColorStop(0, 'rgba(255,190,90,.7)'); g.addColorStop(1, 'rgba(255,140,50,0)'); o2.fillStyle = g; o2.fillRect(-44, -52, 88, 88); o2.globalCompositeOperation = 'source-over'; for (const [color, z] of [['#ff8a2e', 1], ['#ffcf4a', 0.72], ['#fff6cf', 0.42]]) { o2.fillStyle = color; o2.beginPath(); o2.moveTo(flick * 1.5, -19 * z); o2.quadraticCurveTo(6 * z, -4, 0, 1); o2.quadraticCurveTo(-6 * z, -4, flick * 1.5, -19 * z); o2.fill(); } });
  },
  boat(c, s, P, t) { // a paper boat on a stream in the rain, and Nangi runs along
    const at = (x, y, z, draw) => { c.save(); c.translate(x, y); c.scale(z, z); draw(c); c.restore(); }, x = 70 + Math.sin(t * 0.8) * 8, y = 66, paper = ['news', 'gift', 'letter', 'maths'][mod(Math.floor(t / 9), 4)]; c.fillStyle = '#4f8f62'; c.fillRect(-SIDE, 20, W + 2 * SIDE, 20); const go = mod(t * 26, 468 * 0.4);
    for (const i of [0, 1]) at(-SIDE - go + i * 468 * 0.4, 40 - 138 * 0.4, 0.4, q => { if (!CUT.mid) { CUT.mid = shot(500, S.MID, o => S.mid.lane(o, 468)); CUT.bank = shot(500, S.BANK, o => S.bank(o, 468, 'lane')); CUT.water = shot(500, 138, o => S.water(o, 468, 138, 'lane')); } q.drawImage(CUT.mid, 0, 0, 500, S.MID); }); for (const i of [0, 1]) { at(-SIDE - go + i * 468 * 0.4, 46, 0.4, q => q.drawImage(CUT.water, 0, 0, 500, 138)); at(-SIDE - go + i * 468 * 0.4, 36, 0.4, q => q.drawImage(CUT.bank, 0, 0, 500, S.BANK)); }
    at(x + 34, 44, 0.62, q => F.running(q, t * 11, 1, { mood: 1, look: -0.4, leaf: true, headPic: () => CUT.head ||= shot(76, 72, o => F.head(o, 1, -0.4, false)), leafPic: CUT.leaf ||= shot(84, 62, F.umbrella) })); const wave = Math.sin(t * 2.6);
    at(x, y + wave, 0.62, q => { q.fillStyle = 'rgba(10,50,60,.3)'; q.beginPath(); q.ellipse(2, 8, 34, 6, 0, 0, 7); q.fill(); q.save(); q.rotate(wave * 0.06); q.translate(-46, -44); q.drawImage(CUT[paper] ||= shot(...F.BOAT, o => F.boat(o, paper, z => F.sheet(z, paper))), 0, 0, ...F.BOAT); q.restore(); q.strokeStyle = 'rgba(240,255,255,.85)'; q.lineWidth = 2; q.lineCap = 'round'; q.beginPath(); q.moveTo(-31, 5); q.quadraticCurveTo(-15, 10 + wave, 0, 8); q.quadraticCurveTo(15, 10 - wave, 31, 5); q.stroke(); });
    c.strokeStyle = 'rgba(235,248,255,.75)'; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i < 34; i++) { const u = mod(t * 1.7 + i * 0.317, 1), px = mod(i * 61.7, W + 2 * SIDE) - SIDE; c.moveTo(px - u * 10, u * 104 - 20); c.lineTo(px - u * 10 - 1.4, u * 104 - 11); } c.stroke();
  },
  cook(c, s, P, t, stamp) { // Amma stirs, and something falls into the pot
    c.fillStyle = s.night ? '#5c5470' : '#fbe6b8'; c.fillRect(-SIDE, -H, W + 2 * SIDE, H * 2); c.fillStyle = s.night ? '#3f5663' : '#5fb0a4'; c.fillRect(-SIDE, 44, W + 2 * SIDE, 30); c.fillStyle = s.night ? '#8d7f8f' : '#fff7e6'; c.fillRect(-SIDE, 42.6, W + 2 * SIDE, 1.6);
    const k = 0.6, at = (x, y, z, draw) => { c.save(); c.translate(x, y); c.scale(z, z); draw(c); c.restore(); }, a = t * 2.6, h = [Math.cos(a) * 11, Math.sin(a) * 3], cry = mod(t, 5) < 1.3; at(-22, 8, 0.55, q => { box(q, -30, 0, 64, 62, 2, '#7a4a2c'); q.fillStyle = P.sky[1]; q.fillRect(-25, 5, 54, 52); q.fillStyle = P.leaf[0]; q.beginPath(); q.ellipse(0, 58, 28, 16, 0, Math.PI, 0); q.fill(); q.fillStyle = '#95602f'; for (const x of [-12, 1, 14]) q.fillRect(x, 5, 3, 52); });
    at(42, 34, k, q => { q.save(); q.translate(-42, -12); A.body(q); q.restore(); q.save(); q.translate(0, -8); q.rotate(Math.sin(t * 2.6) * 0.04); q.translate(-33, -46); A.head(q, cry ? 'happy' : 'calm', cry ? 0 : 1, mod(t, 3.1) < 0.12); q.restore(); });
    c.fillStyle = s.night ? '#8a3f3b' : '#cf6a47'; c.fillRect(-SIDE, 70, W + 2 * SIDE, 20); c.fillStyle = 'rgba(255,230,200,.5)'; c.fillRect(-SIDE, 70, W + 2 * SIDE, 0.8);
    at(96, 76, 0.62, q => { q.save(); q.translate(-55, -36); A.hearth(q); q.restore(); A.fire(q, t, 1); q.translate(0, -63); A.potBack(q); q.save(); q.beginPath(); q.ellipse(0, 1, 30, 6, 0, 0, 7); q.fillStyle = '#e88a24'; q.fill(); q.clip(); for (let i = 0; i < 5; i++) { q.save(); q.translate(Math.cos(i * 1.3 + a * 0.3) * 19, 1 + Math.sin(i * 1.3 + a * 0.3) * 3); bit(q, i % 2 ? 'leaves' : 'pumpkin', i); q.restore(); } q.restore(); });
    at(0, 0, 1, q => { let H1, H2; q.save(); q.translate(42, 34); q.scale(k, k); H1 = A.arm(q, 1, [21, 10], [(96 - 42) / k - 8 + h[0], 0 + h[1] - 20]); q.save(); q.translate(...H1[0]); q.rotate(-0.14); A.ladle(q); q.restore(); A.hand(q, H1[0], H1[1]); H2 = A.arm(q, -1, [-21, 10], [-30, 60]); A.hand(q, H2[0], H2[1]); q.restore(); }); at(96, 76 - 63 * 0.62, 0.62, q => { q.translate(-48, -8); A.potFront(q); });
    for (let i = 0; i < 4; i++) { const u = mod(t * 0.5 + i * 0.25, 1); c.globalAlpha = 0.4 * Math.sin(u * Math.PI); c.fillStyle = '#fffaf0'; dot(c, 86 + i * 7 + Math.sin(t + i * 2) * 3, 34 - u * 28, 3 + u * 6); } c.globalAlpha = 1;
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

export function createCards(box, state, ways = Object.keys(MODES)) { // `state` tells what the pictures show, and `calm` keeps them still
  let was = '', drawn = 0, t = 1, turn = 0, slow = 16, seen = true; const stamps = new Map(), of = m => box.querySelector(`canvas[data-way=${m}]`);
  function draw(m, s) {
    const cv = of(m); if (!cv || !cv.clientWidth) return; const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d'), k = Math.max(w / (W + 2 * SIDE), h / H, h < w / 2.4 ? 0 : w / W), P = colorsOf(s.place, s.night); c.setTransform(k, 0, 0, k, (w - W * k) / 2, h - H * k);
    const g = c.createLinearGradient(0, 0, 0, 46); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(-W, -H, W * 3, H * 3);
    DRAW[m](c, s, P, t, (sw, sh, paint) => {
      const key = `${s.place} ${s.night}`, z = c.getTransform().a; let o = stamps.get(key);
      if (!o || o.z !== z) { o = document.createElement('canvas'); o.width = Math.ceil(sw * z); o.height = Math.ceil(sh * z); o.z = z; const q = o.getContext('2d'); q.scale(z, z); paint(q); stamps.set(key, o); } return o;
    });
  }
  new ResizeObserver(() => { was = ''; }).observe(box); new IntersectionObserver(l => { seen = l.at(-1).isIntersecting; }).observe(box);
  return {
    fresh() { stamps.clear(); was = ''; },   // the fonts are here
    tick(now, dt, calm) { // 25 pictures a second are plenty for something this small, and fewer where the phone has enough to do
      t += dt; if (calm) t = 1; slow += (Math.min(dt * 1000, 120) - slow) * 0.06; if (!seen || now - drawn < Math.max(ways.length > 2 ? 38 : 24, slow > 22 ? slow * 3.6 : 0)) return; drawn = now; const s = state(), key = JSON.stringify(s);
      if (key !== was) { was = key; for (const m of ways) draw(m, s); } else if (!calm) draw(s.mode || ways[turn++ % ways.length], s);   // in the yard they take turns
    },
  };
}
