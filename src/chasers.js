// Who is behind you in Chase: every town has its own. This holds what they say and how they look. Drawn in tuk units,
// facing right, with the nose at 0 and the feet on 0. How fast they are is the same for all, in src/chase.js.
import { bus } from './bus.js';
import { box, dot } from './places.js';

const TAU = Math.PI * 2, INK = '#17112a', SKIN = '#9a5b3c', DARK = '#7f482d';
const poly = (c, color, ...p) => { c.fillStyle = color; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
const oval = (c, color, x, y, rx, ry, a = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill(); };
const line = (c, color, w, ...p) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const curve = (c, color, w, x, y, ...q) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < q.length; i += 4) c.quadraticCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3]); c.stroke(); };
const shadow = (c, x, w) => oval(c, 'rgba(20,12,35,.26)', x, 1, w, 5.5);
const at = (c, x, y, draw, k = 1) => { c.save(); c.translate(x, y); c.scale(k, k); draw(c); c.restore(); };
// A leg with a knee, swinging from the hip. `back` bends it the other way, like a hind leg.
function leg(c, color, w, x, y, len, phase, { back = false, foot = INK, swing = 0.62 } = {}) {
  const a = Math.sin(phase) * swing, bend = Math.max(0, Math.cos(phase)) * 1.05 * (back ? 0.8 : 1), up = len * 0.5, kx = x + Math.sin(a) * up, ky = y + Math.cos(a) * up, b = a - bend, fx = kx + Math.sin(b) * up, fy = ky + Math.cos(b) * up;
  line(c, color, w, [x, y], [kx, ky], [fx, fy]); line(c, foot, w * 1.05, [fx, fy], [fx + w * 0.35, fy]);
}
const wheel = (c, x, r, spin) => { c.fillStyle = INK; dot(c, x, -r, r); c.fillStyle = '#cfc8da'; dot(c, x, -r, r * 0.56); c.strokeStyle = '#6f6880'; c.lineWidth = 1.8; c.beginPath(); for (let i = 0; i < 3; i++) { const a = spin + i * Math.PI / 3; c.moveTo(x - Math.cos(a) * r * 0.5, -r - Math.sin(a) * r * 0.5); c.lineTo(x + Math.cos(a) * r * 0.5, -r + Math.sin(a) * r * 0.5); } c.stroke(); };
const beam = (c, x, y, len, k) => { const g = c.createLinearGradient(x, 0, x + len, 0); g.addColorStop(0, `rgba(255,240,180,${k})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + len, y - 30); c.lineTo(x + len, 14); c.lineTo(x, y + 6); c.fill(); };

// ---- Galle: the choon paan tuk, a bakery on three wheels
function bakery(c, night) {
  c.translate(140, 124); const glass = night ? '#ffe6a6' : '#d8f1f0';
  box(c, -136, -96, 84, 76, 5, '#fff7e6'); box(c, -131, -90, 74, 48, 3, '#8d5a30'); box(c, -129, -88, 70, 44, 2, glass);
  for (const [y, list] of [[-67, [[-122, 0], [-108, 1], [-92, 0], [-75, 2]]], [-46, [[-119, 2], [-103, 0], [-86, 1], [-71, 0]]]]) { c.fillStyle = '#8d5a30'; c.fillRect(-129, y, 70, 2.4); for (const [x, kind] of list) { oval(c, '#c97a3a', x, y - 4.5, kind === 1 ? 7 : 8.5, kind === 2 ? 4 : 5.4); oval(c, '#e6a35c', x - 1, y - 6.4, kind === 1 ? 4.5 : 6, 2.4); if (kind === 1) { c.fillStyle = '#e0313a'; dot(c, x, y - 9.5, 1.8); } } }
  c.fillStyle = '#e0313a'; c.fillRect(-136, -38, 84, 14); c.font = '800 12.5px "Baloo Thambi 2", sans-serif'; c.fillStyle = '#fff7e6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CHOON PAAN', -94, -30.5);
  for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fff7e6' : '#ffb81f'; c.beginPath(); c.moveTo(-139 + i * 12.8, -100); c.lineTo(-126.2 + i * 12.8, -100); c.lineTo(-126.2 + i * 12.8, -92); c.arc(-132.6 + i * 12.8, -92, 6.4, 0, Math.PI); c.fill(); }
  poly(c, '#2b2338', [-52, -92], [-26, -92], [-9, -44], [-52, -44]); c.fillStyle = '#ffb81f'; c.beginPath(); c.moveTo(-54, -96); c.quadraticCurveTo(-26, -101, -20, -90); c.lineTo(-54, -88); c.fill();
  c.beginPath(); c.moveTo(-54, -46); c.lineTo(-18, -46); c.quadraticCurveTo(-1, -42, 0, -22); c.quadraticCurveTo(0, -17, -6, -17); c.quadraticCurveTo(-9, -30, -20, -30); c.quadraticCurveTo(-33, -30, -35, -13); c.lineTo(-54, -13); c.fill(); c.fillStyle = '#d89200'; c.fillRect(-54, -20, 19, 7); line(c, '#d89200', 3, [-22, -91], [-7, -46]); poly(c, 'rgba(200,244,246,.5)', [-29, -90], [-23, -90], [-9, -47], [-18, -47]);
  poly(c, '#6f6880', [-80, -107], [-58, -119], [-58, -99], [-80, -102]); oval(c, '#cfc8da', -58, -109, 3.6, 10.5); c.fillStyle = '#2b2338'; c.fillRect(-84, -108, 6, 8);   // the loudspeaker
}
function paan(c, stamp, scale, { near, spin, tick, night }) {
  shadow(c, -70, 74); beam(c, -4, -30, 190, night ? 0.5 : 0.14 + (1 - near) * 0.2); wheel(c, -114, 12, spin); wheel(c, -21, 12, spin); const jig = Math.sin(tick * 27) * 0.6; c.save(); c.translate(0, jig);
  const o = stamp(142, 128, q => bakery(q, night)); c.drawImage(o, -140, -124, o.width / scale, o.height / scale);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-50, -46); c.quadraticCurveTo(-49, -66, -39, -66); c.quadraticCurveTo(-29, -64, -28, -46); c.fill(); line(c, SKIN, 4, [-37, -59], [-27, -53], [-17, -55]); c.fillStyle = SKIN; dot(c, -37, -74, 7.6); c.fillStyle = '#fff'; box(c, -45, -86, 15, 8, 3, '#fff'); c.fillStyle = INK; dot(c, -33, -74.5, 1.1); curve(c, INK, 1.3, -36, -70.5, -33, -68.5, -31, -71);
  c.fillStyle = '#fff3b8'; dot(c, -5, -32, 4.6); c.restore();
  c.fillStyle = night ? '#ffe27a' : '#2b2338'; for (let i = 0; i < 3; i++) { const k = (tick * 0.7 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI) * 0.85; const x = -46 + k * 34 + i * 4, y = -112 - k * 34 + Math.sin(k * 9 + i) * 4; oval(c, c.fillStyle, x, y, 3.6, 2.7, -0.4); c.fillRect(x + 2.3, y - 11, 1.5, 11); c.fillRect(x + 2.3, y - 11, 5, 2.4); } c.globalAlpha = 1;
}
// ---- Kandy: three drummers of the hill country who want you in their procession
function drummer(c, run, beat, look) {
  const bob = Math.abs(Math.sin(run)) * 5; shadow(c, 0, 17); c.translate(0, -bob);
  leg(c, look % 2 ? DARK : SKIN, 6, -3, -36, 34, run, { foot: look % 2 ? DARK : SKIN }); leg(c, look % 2 ? DARK : SKIN, 6, 3, -36, 34, run + Math.PI, { foot: look % 2 ? DARK : SKIN });
  const skin = look % 2 ? DARK : SKIN; c.fillStyle = '#fff7f0'; c.beginPath(); c.moveTo(-10, -48); c.lineTo(10, -48); c.quadraticCurveTo(17, -30, 13 + Math.sin(run) * 3, -17); c.quadraticCurveTo(0, -13, -13 + Math.sin(run) * 3, -17); c.quadraticCurveTo(-16, -32, -10, -48); c.fill(); line(c, '#e0313a', 1.8, [-12, -21], [13, -21]);
  poly(c, skin, [-9, -50], [-11, -72], [10, -72], [9, -50]); box(c, -11, -53, 22, 8, 2, '#e0313a'); c.fillStyle = '#ffcf24'; for (const x of [-7, 0, 7]) dot(c, x, -49, 1.6); curve(c, '#e8edf5', 3.6, -8, -71, 1, -58, 9, -71); line(c, '#fff', 2.6, [-9, -71], [7, -56]);
  oval(c, skin, 1, -82, 8, 8.6); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-8.5, -84); c.quadraticCurveTo(-10, -98, 1, -99); c.quadraticCurveTo(11, -98, 10, -85); c.quadraticCurveTo(1, -89, -8.5, -84); c.fill(); line(c, '#e0313a', 2.4, [-8, -86], [9.5, -87]); c.fillStyle = '#e0313a'; dot(c, 1, -100, 2.6); c.fillStyle = INK; dot(c, 5.6, -82, 1.2); curve(c, INK, 1.5, 2, -78, 6, -74, 8.5, -78.500);
  c.save(); c.translate(6, -51); c.rotate(-0.12); c.fillStyle = '#b5392c'; c.beginPath(); c.moveTo(-18, -7); c.quadraticCurveTo(0, -15, 18, -7); c.lineTo(18, 7); c.quadraticCurveTo(0, 15, -18, 7); c.fill(); c.strokeStyle = '#ffcf24'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(-15 + i * 6, i % 2 ? 8 : -8); c.stroke(); oval(c, '#f3e3c8', -18, 0, 3, 7.6); oval(c, '#f3e3c8', 18, 0, 3, 7.6); c.restore();
  const hit = Math.sin(beat); line(c, skin, 5, [-9, -69], [-19, -60 - hit * 4], [-13, -51 - hit * 7]); line(c, skin, 5, [9, -69], [24, -62 + hit * 4], [25, -52 + hit * 7]);
}
const drummers = (c, _, __, { run, tick, near }) => { for (const [i, x, y, k] of [[2, -164, -4, 0.96], [1, -96, 2, 1.02], [0, -29, -2, 1]]) at(c, x, y, q => drummer(q, run * 1.1 + i * 1.1, tick * (11 + (1 - near) * 9) + i, i), k * 1.12); };
// ---- Ella: the blue train, on rails of its own
function carriage(c, night) {
  c.translate(452, 146); const pane = night ? '#ffdf94' : '#bfeaf0';
  box(c, -450, -130, 226, 112, 7, '#1f56b5'); c.fillStyle = '#1f56b5'; c.beginPath(); c.moveTo(-214, -18); c.lineTo(-214, -124); c.quadraticCurveTo(-214, -130, -206, -130); c.lineTo(-52, -130); c.quadraticCurveTo(-34, -129, -24, -106); c.lineTo(-4, -62); c.quadraticCurveTo(2, -40, 0, -18); c.fill();
  c.fillStyle = '#d8dde8'; box(c, -448, -136, 222, 9, 4, '#cfd5e2'); box(c, -212, -136, 160, 9, 4, '#cfd5e2'); c.fillStyle = '#fff7e6'; c.fillRect(-450, -62, 226, 9); c.fillStyle = '#ffcf24'; c.fillRect(-450, -51, 226, 4);
  c.save(); c.beginPath(); c.moveTo(-214, -18); c.lineTo(-214, -130); c.lineTo(-52, -130); c.quadraticCurveTo(-34, -129, -24, -106); c.lineTo(-4, -62); c.quadraticCurveTo(2, -40, 0, -18); c.clip(); c.fillStyle = '#fff7e6'; c.fillRect(-214, -62, 220, 9); c.fillStyle = '#ffcf24'; c.fillRect(-214, -51, 220, 4); poly(c, '#ffcf24', [-34, -18], [-14, -60], [10, -60], [10, -18]); poly(c, '#e0313a', [-20, -18], [-6, -46], [10, -46], [10, -18]); c.restore();
  for (const x0 of [-440, -204]) for (let i = 0; i < 4; i++) { if (i === 3) continue; const x = x0 + i * 36; box(c, x, -108, 30, 36, 4, '#12305f'); box(c, x + 2, -106, 26, 32, 3, pane); if ((i + x0) % 3) { c.save(); c.beginPath(); c.rect(x + 2, -106, 26, 32); c.clip(); oval(c, ['#f0609e', '#1fa86a', '#ff8a1f', '#fff'][(i * 3 + (x0 > -300 ? 1 : 0)) % 4], x + 15, -71, 10, 13); c.fillStyle = i % 2 ? DARK : SKIN; dot(c, x + 15, -90, 7); c.fillStyle = '#1d1626'; c.beginPath(); c.arc(x + 14.5, -91.5, 7.4, Math.PI * 0.95, TAU * 0.98); c.fill(); c.restore(); } }
  for (const x of [-332, -262, -94]) { box(c, x, -110, 25, 90, 3, '#12305f'); box(c, x + 2.5, -108, 20, 86, 2, night ? '#5a4a3a' : '#2b2338'); }
  poly(c, '#12305f', [-60, -112], [-36, -112], [-14, -66], [-60, -66]); poly(c, night ? '#ffe9b5' : '#c5f0f2', [-57, -109], [-38, -109], [-19, -69], [-57, -69]); c.fillStyle = INK; c.fillRect(-226, -34, 14, 6); c.fillRect(-446, -20, 220, 6); c.fillRect(-212, -20, 210, 6); poly(c, '#8a90a0', [-14, -16], [6, -16], [10, -5], [-20, -5]);
}
function train(c, stamp, scale, { near, spin, tick, night, run }) {
  const angry = 1 - near; oval(c, 'rgba(20,12,35,.3)', -226, 2, 232, 6); beam(c, -2, -40, 270, (night ? 0.55 : 0.18) + angry * 0.3); const jig = Math.sin(tick * 23) * 0.7; c.save(); c.translate(0, jig);
  const o = stamp(464, 148, q => carriage(q, night)); c.drawImage(o, -452, -146, o.width / scale, o.height / scale);
  for (const [x, f, s, i] of [[-320, '#ff8a1f', SKIN, 0], [-250, '#f0609e', DARK, 1], [-82, '#1fa86a', SKIN, 2]]) { // hanging out of the doors, arms in the air
    const wave = Math.sin(tick * 6 + i * 2) * 0.4; line(c, '#3a4a7a', 6, [x, -52], [x - 1, -24]); line(c, '#3a4a7a', 6, [x + 6, -52], [x + 9, -25]); c.fillStyle = f; c.beginPath(); c.roundRect(x - 7, -78, 20, 30, 7); c.fill(); c.save(); c.translate(x + 10, -72); c.rotate(-1 + wave); line(c, s, 4.6, [0, 0], [21, 0]); c.restore(); c.fillStyle = s; dot(c, x + 6, -87, 7.4); c.fillStyle = '#1d1626'; c.beginPath(); c.arc(x + 5, -88.5, 7.8, Math.PI * 0.9, Math.PI * 1.95); c.fill(); if (i === 1) oval(c, '#1d1626', x - 4 - wave * 3, -82, 4, 9, 0.6); c.fillStyle = INK; dot(c, x + 9.5, -87, 1.1); }
  c.fillStyle = SKIN; dot(c, -44, -86, 7.2); box(c, -52, -98, 16, 6, 2, '#17315e'); c.fillStyle = INK; c.fillRect(-42, -88.5, 7, 3.2); const g = c.createRadialGradient(-6, -40, 2, -6, -40, 28); g.addColorStop(0, `rgba(255,243,190,${0.4 + angry * 0.6})`); g.addColorStop(1, 'rgba(255,243,190,0)'); c.fillStyle = g; dot(c, -6, -40, 28); c.fillStyle = '#d5d9e2'; dot(c, -7, -40, 8); c.fillStyle = '#fff3b8'; dot(c, -6, -40, 6); c.restore();
  for (const x of [-424, -396, -286, -258, -190, -162, -62, -34]) wheel(c, x, 9, spin * 1.6);
}
// ---- four legs: the pony, the deer and the dogs
function pony(c, _, __, { run, near }) {
  const up = Math.sin(run) * 5 + 4, coat = '#a5683c', deep = '#84502c', mane = '#f3dfb2'; shadow(c, -72, 60); c.translate(0, -Math.max(0, up)); c.translate(-72, -60); c.rotate(Math.sin(run + 0.6) * 0.07); c.translate(72, 60);
  for (const [x, p, b] of [[-108, 0.5, 1], [-42, 2.7, 0]]) leg(c, deep, 8, x, -48, 46, run + p, { back: b, swing: 0.8 });
  curve(c, mane, 9, -122, -66, -142, -70 + Math.sin(run) * 6, -150, -44 + Math.sin(run) * 9); curve(c, '#e2c78c', 4, -122, -64, -140, -60, -146, -40 + Math.sin(run) * 9);
  oval(c, coat, -78, -62, 46, 21); oval(c, coat, -110, -62, 18, 19); poly(c, coat, [-58, -76], [-34, -104], [-14, -96], [-36, -50]); 
  c.save(); c.translate(-24, -99); c.rotate(0.32 + Math.sin(run) * 0.06); c.fillStyle = coat; c.beginPath(); c.moveTo(-11, -9); c.quadraticCurveTo(4, -12, 24, -2); c.quadraticCurveTo(31, 4, 25, 10); c.quadraticCurveTo(12, 13, -5, 13); c.fill(); poly(c, '#fff7e6', [2, -9], [22, -2], [25, 3], [4, -3]); oval(c, deep, 24, 6, 5, 4.6); c.fillStyle = INK; dot(c, 26, 4.500, 1.2); dot(c, 6, -2, 2.1); c.fillStyle = '#fff'; dot(c, 6.6, -2.7, 0.8); poly(c, coat, [-8, -8], [-7, -20], [1, -9]); line(c, '#e0313a', 2.2, [12, -7], [9, 12], [-6, 6]); if (near < 0.35) poly(c, '#fff', [17, 10], [25, 8], [24, 12]); c.restore();
  c.fillStyle = mane; c.beginPath(); c.moveTo(-30, -112); for (let i = 0; i < 6; i++) { const x = -34 - i * 5.4, y = -106 + i * 6.6; c.quadraticCurveTo(x - 10, y - 6 + Math.sin(run + i) * 3, x - 17, y + 6 + Math.sin(run + i) * 4); c.lineTo(x - 5, y + 7); } c.lineTo(-52, -70); c.lineTo(-26, -104); c.fill();
  curve(c, '#d8b06a', 2.4, -14, -92, -30, -66, -44, -70 + Math.sin(run) * 5, -62, -60, -72, -78 + Math.sin(run) * 8); c.fillStyle = '#e0313a'; c.beginPath(); c.roundRect(-96, -84, 34, 30, 4); c.fill(); c.strokeStyle = '#ffcf24'; c.lineWidth = 2; c.stroke(); c.font = '800 21px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff7e6'; c.fillText('7', -79, -67);
  for (const [x, p, b] of [[-114, 0, 1], [-48, 2.2, 0]]) leg(c, coat, 8.5, x, -48, 46, run + p, { back: b, swing: 0.8 });
}
function deerOne(c, run, stag, lift) {
  const coat = '#c98548', up = Math.max(0, Math.sin(run)) * 13; shadow(c, -2, 32 - lift * 0.12); c.translate(0, -up - lift); c.rotate(-Math.cos(run) * 0.09);
  for (const [x, p, b] of [[-20, 0.4, 1], [18, 2.9, 0]]) leg(c, '#a5683a', 4.2, x, -34, 34, run + p, { back: b, swing: 0.85 });
  oval(c, coat, 0, -43, 30, 13.5); oval(c, '#f6e6cf', 2, -34, 23, 5); poly(c, '#fff', [-29, -50], [-38, -56 - Math.sin(run) * 2], [-31, -43]); poly(c, coat, [14, -50], [27, -76], [37, -72], [28, -40]); poly(c, '#f6e6cf', [30, -66], [36, -70], [29, -44], [25, -46]);
  c.fillStyle = '#fff7e6'; for (const [x, y] of [[-20, -48], [-12, -51], [-3, -50], [6, -52], [14, -48], [-15, -42], [-6, -44], [3, -45], [11, -42], [-22, -41]]) dot(c, x, y, 1.7);
  c.fillStyle = coat; c.beginPath(); c.moveTo(24, -80); c.quadraticCurveTo(38, -86, 52, -72); c.quadraticCurveTo(54, -67, 48, -66); c.lineTo(32, -68); c.fill(); c.fillStyle = INK; dot(c, 51.500, -71, 2.2); dot(c, 38, -77, 1.7); oval(c, '#f6e6cf', 47, -67.500, 4, 1.7, 0.1); oval(c, coat, 22, -85, 8.5, 3.4, 0.5); oval(c, '#f0b9a0', 22, -85, 5, 1.6, 0.5);
  if (stag) { c.strokeStyle = '#7a5a40'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(30, -84); c.quadraticCurveTo(16, -100, 26, -118); c.moveTo(21, -99); c.lineTo(31, -106); c.moveTo(33, -84); c.quadraticCurveTo(24, -102, 38, -116); c.moveTo(29, -99); c.lineTo(40, -103); c.stroke(); }
  for (const [x, p, b] of [[-24, 0, 1], [14, 2.5, 0]]) leg(c, coat, 4.6, x, -34, 34, run + p, { back: b, swing: 0.85 });
}
function deer(c, _, __, { run, end }) { for (const [i, x, y, k] of [[3, -236, -5, 0.94], [2, -176, 3, 0.78], [1, -118, -3, 0.96], [0, -52, 1, 1.05]]) at(c, x, y, q => deerOne(q, run + i * 1.4, i === 0 || i === 3, i === 0 && end ? Math.max(0, Math.sin(Math.min(1, end / 0.85) * Math.PI)) * 74 : 0), k); }
export function dog(c, run, tick, { coat, patch, ear = 0, bark }) {
  const up = Math.max(0, Math.sin(run)) * 6; shadow(c, 0, 25); c.translate(0, -up); c.rotate(-Math.cos(run) * 0.07);
  for (const [x, p, b] of [[-15, 0.5, 1], [14, 2.9, 0]]) leg(c, patch, 5, x, -22, 21, run + p, { back: b, foot: patch, swing: 0.85 });
  curve(c, coat, 5.5, -21, -31, -33, -36, -31 + Math.sin(tick * 17) * 5, -50); c.fillStyle = coat; c.beginPath(); c.roundRect(-24, -37, 46, 18, 9); c.fill(); oval(c, patch, -8, -32, 9, 5.5, 0.1); poly(c, coat, [8, -32], [19, -50], [29, -44], [20, -24]); line(c, '#e0313a', 3.4, [13, -41], [24, -36]);
  c.save(); c.translate(26, -48); c.rotate(-0.08 + (bark ? -0.2 : 0)); oval(c, coat, 0, 0, 11, 9.5); c.fillStyle = coat; c.beginPath(); c.roundRect(4, -3.5, 17, 8, 4); c.fill(); c.fillStyle = INK; dot(c, 20.5, -1.5, 2.6); dot(c, 4, -3, 1.6); poly(c, bark ? '#7a1f2a' : INK, [6, 4], [19, 3.6], [17, bark ? 10 : 6], [8, bark ? 10 : 6]); if (!bark) oval(c, '#ff8fa0', 12, 9 + Math.sin(tick * 14), 3, 5.4, 0.2); else c.fillStyle = coat, c.beginPath(), c.roundRect(5, 9, 13, 4, 2), c.fill();
  ear ? poly(c, patch, [-7, -5], [-8, -19], [2, -8]) : oval(c, patch, -6, -1 + Math.sin(run) * 2, 4.4, 9, 0.35 + Math.sin(run) * 0.3); c.restore();
  for (const [x, p, b] of [[-18, 0, 1], [11, 2.4, 0]]) leg(c, coat, 5.4, x, -22, 21, run + p, { back: b, foot: coat, swing: 0.85 });
}
export const DOGS = [{ coat: '#c98a4a', patch: '#a56a32', ear: 1 }, { coat: '#f3e8d8', patch: '#3a3040' }, { coat: '#4a3d4c', patch: '#6d5a62', ear: 1 }, { coat: '#d9b98a', patch: '#fff4e2' }];
const dogs = (c, _, __, { run, tick, near, call }) => { for (const [i, x, y, k] of [[3, -196, -7, 1.12], [2, -140, 5, 1.25], [1, -92, -5, 1.18], [0, -44, 2, 1.32]]) at(c, x, y, q => dog(q, run * 1.25 + i * 1.7, tick + i, { ...DOGS[i], bark: call || Math.sin(tick * (3 + i) + i * 2) > 0.55 + near * 0.35 }), k); };
// ---- Sigiriya: an elephant who has smelled the bananas on your roof
export function bananas(c, x, y, k = 1) { at(c, x, y, q => { for (const [a, f] of [[0.95, '#e0a800'], [0.55, '#ffcf24'], [0.12, '#ffdb4d'], [-0.32, '#ffcf24'], [-0.75, '#e0a800']]) { q.save(); q.rotate(a); q.strokeStyle = f; q.lineWidth = 6; q.lineCap = 'round'; q.beginPath(); q.arc(-9, 9, 11, -0.9, 0.75); q.stroke(); q.restore(); } box(q, -4, -7, 8, 7, 2, '#7a5a2a'); }, k); }
function elephant(c, _, __, { run, tick, near, end }) {
  const grey = '#8d8a9c', deep = '#73708a', step = run * 0.75, sway = Math.sin(step * 2) * 1.6, reach = end ? 0 : 1 - near, got = end > 0; shadow(c, -112, 92); c.save(); c.translate(0, sway);
  for (const [x, p] of [[-160, 0.6], [-76, 3.5]]) leg(c, deep, 27, x, -52, 40, step + p, { foot: deep, swing: 0.42 });
  curve(c, deep, 4.5, -190, -88, -206, -74, -202 + Math.sin(tick * 5) * 5, -46); c.fillStyle = INK; dot(c, -202 + Math.sin(tick * 5) * 5, -44, 4); oval(c, grey, -122, -86, 74, 47); oval(c, grey, -70, -92, 40, 38); oval(c, '#9b98aa', -130, -102, 54, 24, -0.05);
  for (const [x, p] of [[-168, 0], [-86, 2.9]]) leg(c, grey, 29, x, -50, 38, step + p, { foot: grey, swing: 0.42 }); c.fillStyle = '#e9e4ee'; for (const [x, p] of [[-168, 0], [-86, 2.9]]) { const a = Math.sin(step + p) * 0.42, b = a - Math.max(0, Math.cos(step + p)) * 1.05, fx = x + Math.sin(a) * 19 + Math.sin(b) * 19, fy = -50 + Math.cos(a) * 19 + Math.cos(b) * 19; for (const n of [2, 9, 16]) dot(c, fx + n, fy + 11, 2.6); }
  oval(c, grey, -36, -104, 32, 32); oval(c, '#9b98aa', -38, -124, 20, 11);
  // the trunk: thick at the top, reaching for the roof of your tuk when it is close, curled up with its prize at the end
  const p0 = [-16, -94], p1 = got ? [26, -92] : [14 + reach * 16, -78 - reach * 26], p2 = got ? [34, -150] : [10 + reach * 24, -38 - reach * 36 + Math.sin(tick * 3) * 3]; for (let i = 0; i <= 22; i++) { const k = i / 22, x = (1 - k) ** 2 * p0[0] + 2 * k * (1 - k) * p1[0] + k * k * p2[0], y = (1 - k) ** 2 * p0[1] + 2 * k * (1 - k) * p1[1] + k * k * p2[1]; c.fillStyle = grey; dot(c, x, y, 15 - k * 8.5); }
  if (got) bananas(c, p2[0] + 4, p2[1] - 2, 1.05); curve(c, '#fff7e6', 5.5, -14, -84, 4, -70, 16, -78);
  oval(c, deep, -62, -100, 21 + Math.sin(tick * 4) * 3, 29, 0.12); oval(c, '#b58f9c', -61, -99, 14 + Math.sin(tick * 4) * 2.4, 21, 0.12); c.fillStyle = INK; dot(c, -21, -110, 3); c.fillStyle = '#fff'; dot(c, -20, -111, 1.1); curve(c, deep, 2.6, -27, -119, -21, -122 + reach * 2, -15, -117 + reach * 4); curve(c, INK, 2, -18, -82, -13, -76, -5, -78);
  c.restore();
}

// name: in the middle of a sentence. `are`: there are many of them. long: from nose to tail. mouth: where the words come from.
// shake: how much the road trembles. drops: what flies off as they pass you.
export const CHASERS = {
  colombo: { icon: '🚌', name: 'the bus', draw: bus, long: 292, mouth: [-40, -158], shake: 1, calls: ['Yamu yamu!', 'Right, right!', 'Side, side!', 'Po po po!', 'Hari hari, yamu!'], got: 'The bus got past you!', bye: 'Next time, machan!' },
  kandy: { icon: '🥁', name: 'the drummers', are: true, draw: drummers, long: 200, mouth: [-40, -140], shake: 0.35, drops: '🎵', calls: ['Dhim dhim tha!', 'Come and dance!', 'Tha rik kita!', 'Wait for us!'], got: 'Now you are in the procession!', bye: 'Dance with us!' },
  galle: { icon: '🥖', name: 'the bread tuk', draw: paan, long: 140, mouth: [-40, -146], shake: 0.25, drops: '🥐', calls: ['Choon paan!', 'Hot hot buns!', 'Maalu paan!', 'Fresh bread!'], got: 'Bread time! It got past you.', bye: 'Buns for everybody!' },
  jaffna: { icon: '🐕', name: 'the dogs', are: true, draw: dogs, long: 232, mouth: [-20, -102], shake: 0.15, calls: ['Woof!', 'Woof woof!', 'Grrr!', 'Arf arf!'], got: 'The dogs got past you!', bye: 'They only wanted to play!' },
  ella: { icon: '🚂', name: 'the train', draw: train, long: 454, mouth: [-70, -160], shake: 1.1, rails: true, calls: ['Koooo!', 'Chuku chuku!', 'Hello! Selfie!', 'Next stop, you!'], got: 'The train got past you!', bye: 'Bye bye! See you in Badulla!' },
  nuwaraeliya: { icon: '🐎', name: 'the pony', draw: pony, long: 152, mouth: [-20, -142], shake: 0.4, calls: ['Neeeigh!', 'Hihihihi!', 'Prrrff!'], got: 'The pony wins the race!', bye: 'Neeeigh!' },
  sigiriya: { icon: '🐘', name: 'the elephant', draw: elephant, long: 206, mouth: [-40, -158], shake: 1.3, cargo: true, calls: ['Paaaaam!', 'Bananas!', 'Just one banana!'], got: 'It got your bananas!', bye: 'Yum yum!' },
  trincomalee: { icon: '🦌', name: 'the deer', are: true, draw: deer, long: 276, mouth: [-20, -146], shake: 0.2, calls: ['Kyaw!', 'Hop hop!', 'Kyaw kyaw!'], got: 'The deer jumped past you!', bye: 'Hop hop!' },
};
export const isOf = who => who.are ? 'are' : 'is';
export const big = s => s[0].toUpperCase() + s.slice(1);
