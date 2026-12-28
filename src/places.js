// The places you can race through: their colours, buildings, trees and landmarks. Everything is drawn in "tuk units", with
// its feet on the bottom edge. src/scene.js puts it on the road.
import { fingerprint } from './model.js';
import { STOPS } from './stops.js';

export function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); }
export function box(c, x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }

const DAY = { sky: ['#2f9fd0', '#dff1e4'], sun: '#fff3b8', cloud: '#ffffff', far: '#8fd3d3', far2: '#74c1c6', sea: ['#1ba0b1', '#0f8296'], glint: '#a5e8e4',
  path: '#dcc39a', kerb: '#f4efe4', road: '#3c3a45', dash: '#fff7e6', shade: 'rgba(20,12,35,.32)', trunk: '#9a6a48', leaf: ['#2a9d62', '#1a7a50'], window: '#5b4a6b', ink: '#2b2338' };
const NIGHT = { sky: ['#1b1440', '#c2577c'], sun: '#ffe9c2', cloud: '#6d3f78', far: '#5a3568', far2: '#46285a', sea: ['#3a2a63', '#2a1e4d'], glint: '#e68fa0',
  path: '#5f4a68', kerb: '#a893b0', road: '#1d1b26', dash: '#cfc3dc', shade: 'rgba(0,0,0,.45)', trunk: '#4b3148', leaf: ['#1f5a55', '#153f44'], window: '#ffd98a', ink: '#17112a' };
const COLOMBO = [
  { w: 150, h: 112, wall: '#ff8a65', side: '#dd6547', sign: '#2b2338', text: 'Saman Stores', fg: '#ffcf24', awn: ['#fff7e6', '#e0313a'] },
  { w: 130, h: 92, wall: '#ffd45c', side: '#e0ad2f', sign: '#a91c31', text: 'தேநீர் கடை', fg: '#fff7e6', awn: ['#fff7e6', '#1fa86a'] },
  { w: 142, h: 124, wall: '#6cc7c0', side: '#469f9b', sign: '#fff7e6', text: 'Nila Textiles', fg: '#b83873', awn: ['#ffcf24', '#f0609e'] },
  { w: 124, h: 96, wall: '#f7a8b8', side: '#d97f95', sign: '#1c539f', text: 'තේ කඩේ', fg: '#fff7e6', awn: ['#fff7e6', '#2f7de1'] },
  { w: 156, h: 106, wall: '#fff0d0', side: '#e2c998', sign: '#0f7450', text: 'Kottu Corner', fg: '#ffcf24', awn: ['#fff7e6', '#ff8a65'] },
];
const KANDY = [
  { w: 142, h: 92, roof: 'kandy', wall: '#fff0d0', side: '#e2c998', sign: '#0f7450', text: 'Hill Top Tea', fg: '#ffcf24', awn: ['#fff7e6', '#1fa86a'] },
  { w: 132, h: 88, roof: 'tile', wall: '#f7a8b8', side: '#d97f95', sign: '#2b2338', text: 'මල් කඩේ', fg: '#ffcf24', awn: ['#fff7e6', '#f0609e'] },
  { w: 138, h: 96, roof: 'kandy', wall: '#6cc7c0', side: '#469f9b', sign: '#fff7e6', text: 'Batik House', fg: '#1c539f', awn: ['#ffcf24', '#2f7de1'] },
  { w: 126, h: 86, roof: 'tile', wall: '#ffd45c', side: '#e0ad2f', sign: '#a91c31', text: 'Rasa Bakers', fg: '#fff7e6', awn: ['#fff7e6', '#e0313a'] },
];
const GALLE = [
  { w: 156, h: 88, roof: 'tile', villa: true, wall: '#fff3d6', side: '#e0c89c', door: '#2f7f8c', sign: '#1c539f', text: 'Fort Books', fg: '#fff7e6' },
  { w: 142, h: 84, roof: 'tile', villa: true, wall: '#ffcf7a', side: '#dba44d', door: '#7a4a3a', sign: '#2b2338', text: 'Lace & Gems', fg: '#ffcf24' },
  { w: 136, h: 92, wall: '#7fc8dd', side: '#57a3ba', sign: '#fff7e6', text: 'මාළු කඩේ', fg: '#a91c31', awn: ['#fff7e6', '#2f7de1'] },
  { w: 150, h: 86, roof: 'tile', villa: true, wall: '#f6b7a0', side: '#d58f77', door: '#0f7450', sign: '#fff7e6', text: 'Ocean Café', fg: '#0f7450' },
];
const JAFFNA = [
  { w: 140, h: 100, wall: '#7fd0b0', side: '#58aa8a', sign: '#b83873', text: 'ஐஸ்கிரீம் கடை', fg: '#fff7e6', awn: ['#fff7e6', '#f0609e'] },
  { w: 132, h: 86, roof: 'tile', wall: '#ffd45c', side: '#e0ad2f', sign: '#0f7450', text: 'பூக்கடை', fg: '#fff7e6', awn: ['#fff7e6', '#ff8a65'] },
  { w: 146, h: 108, wall: '#b9a5e0', side: '#947ec2', sign: '#2b2338', text: 'Mango Corner', fg: '#ffcf24', awn: ['#ffcf24', '#1fa86a'] },
  { w: 130, h: 90, wall: '#ff9d7a', side: '#dc7553', sign: '#fff7e6', text: 'Cycle Works', fg: '#1c539f', awn: ['#fff7e6', '#2f7de1'] },
];
export const ROOF = { tile: 26, kandy: 40 };

// `town` is one stretch of the roadside, repeated: a building by number, 'tree', 'lamp', 'wall', the 'landmark', or { gap }.
// `far` is what stands on the horizon and `near` what lies before it, both 760 long and joining up at the ends.
// `live` draws what moves by itself.
const gap = n => ({ gap: n });
export const PLACES = {
  colombo: { name: 'Colombo', shops: COLOMBO, far: skyline, tree: { w: 100, h: 135, step: 58, draw: palm }, sea: true,
    town: [0, 1, 'lamp', 'tree', gap(90), 'tree', gap(160), 'lamp', 'tree', gap(40), 2, 3, 4, 'lamp', gap(60), 'tree', gap(120), 'tree', 'tree', gap(90), 'lamp'] },
  kandy: { name: 'Kandy', shops: KANDY, far: hills, near: tea, tree: { w: 66, h: 128, step: 46, draw: pine }, wall: { w: 124, h: 40, draw: cloudWall }, landmark: { w: 176, h: 128, draw: temple }, live: train,
    town: ['tree', 'lamp', 'landmark', 'wall', 'tree', 0, gap(30), 'lamp', 'tree', 'tree', gap(110), 1, 2, gap(40), 'tree', 3, 'lamp', gap(70), 'tree', 'tree', 'tree', gap(90)],
    day: { sky: ['#6fc3d6', '#f3f4df'], far: '#a3cdbf', far2: '#76b096', far3: '#4f9271', sea: ['#5fae5e', '#3b8449'], glint: '#93d27c', path: '#e6cfa2', leaf: ['#2d8059', '#1f664a'] },
    night: { sky: ['#15133a', '#a0648f'], far: '#55417a', far2: '#41356a', far3: '#312c57', sea: ['#2d4f51', '#1f3840'], glint: '#4f8070', leaf: ['#1d4c4a', '#143a3e'] } },
  galle: { name: 'Galle', shops: GALLE, far: fort, tree: { w: 100, h: 135, step: 58, draw: palm }, wall: { w: 124, h: 44, draw: rampart }, landmark: { w: 176, h: 130, draw: lighthouse }, sea: true, live: fishers,
    town: ['tree', 'lamp', 'landmark', 'wall', gap(120), 'tree', 0, 1, 'lamp', gap(130), 'tree', 2, 3, gap(50), 'tree', 'tree', gap(150), 'lamp', 'tree', gap(80)],
    day: { sky: ['#43b3e3', '#ffeccb'], far: '#b9a08c', far2: '#987f70', far3: '#d0714f', sea: ['#1fa9bb', '#0c8a9e'], path: '#efdcba' },
    night: { sky: ['#1a1745', '#e0785f'], far: '#5f4163', far2: '#4a3152', far3: '#833f57' } },
  jaffna: { name: 'Jaffna', shops: JAFFNA, far: palmyraLine, near: paddy, tree: { w: 78, h: 134, step: 50, draw: palmyra }, wall: { w: 124, h: 42, draw: leafFence }, landmark: { w: 150, h: 130, draw: kovil }, rain: true,
    town: ['tree', 'lamp', gap(20), 'landmark', 'wall', 'tree', 'tree', 0, gap(60), 'lamp', 1, 2, gap(30), 'tree', gap(120), 'tree', 'tree', 'wall', 3, 'lamp', gap(100), 'tree', gap(60)],
    day: { sky: ['#6c8fa8', '#d8e3dc'], sun: '#eef0e2', cloud: '#91a5b3', far: '#94b0a4', far2: '#789a8b', sea: ['#86bb62', '#5c984c'], glint: '#c1e09a', path: '#d9a878', road: '#34324a', leaf: ['#3f9258', '#2c7447'], trunk: '#54443f' },
    night: { sky: ['#14172f', '#5d5a80'], sun: '#8e8aa8', cloud: '#3b3c5a', far: '#3b3c5e', far2: '#2e3050', sea: ['#2f4a4a', '#22383c'], glint: '#557a68', path: '#5d4650', road: '#1a1826', leaf: ['#1f5248', '#153e3c'], trunk: '#2e2733' } },
};
export const LIST = Object.keys(PLACES);          // open to everybody, and the ones a room and the daily race go to
Object.assign(PLACES, STOPS); export const ALL = Object.keys(PLACES);   // the rest open up on the road trip
export const colorsOf = (place, night) => ({ ...(night ? NIGHT : DAY), ...PLACES[place][night ? 'night' : 'day'] });
// A tour: the next number is the next place, and the same words and number give everybody the same one.
export const placeOf = (words, n) => LIST[(fingerprint(words) % 97 + n) % LIST.length];

// ---- buildings
export function shop(c, b, P, night) { // drawn 8 below the top, or below the roof when it has one
  const { w, h } = b, y = h + 8;
  if (b.roof) { c.translate(6, ROOF[b.roof]); if (b.villa) return villa(c, b, P, night); }
  const lit = (x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [at, v] of stops) g.addColorStop(at, v); return g; };
  c.fillStyle = b.wall; c.fillRect(0, 8, w, h); c.fillStyle = b.side; c.fillRect(w * 0.9, 8, w * 0.1, h);
  for (let i = 0; i < 9; i++) { const x = 5 + i * 37 % (w - 14); c.fillStyle = lit(0, 12, 0, 34 + i * 9 % 30, [0, 'rgba(60,30,40,.2)'], [1, 'rgba(60,30,40,0)']); c.fillRect(x, 12, 2 + i % 3, 22 + i * 9 % 30); }   // rain leaves marks under the ledge
  c.strokeStyle = 'rgba(60,30,50,.2)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(w * 0.9, 12); c.lineTo(w * 0.9, y); c.moveTo(4, y - 16); c.lineTo(8, y - 24); c.lineTo(6, y - 31); c.stroke();
  box(c, -2, 4, w + 4, 8, 2, b.side); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-1, 4, w + 2, 1.5); c.fillStyle = lit(0, 12, 0, 18, [0, 'rgba(40,14,50,.42)'], [1, 'rgba(40,14,50,0)']); c.fillRect(0, 12, w, 6);
  const top = 18, signH = 24;
  box(c, 9.500, top + 3, w - 16, signH, 4, 'rgba(40,14,50,.34)'); box(c, 8, top, w - 16, signH, 4, b.sign); c.fillStyle = lit(0, top, 0, top + signH, [0, 'rgba(255,255,255,.26)'], [0.45, 'rgba(255,255,255,.03)'], [1, 'rgba(20,0,40,.24)']); c.beginPath(); c.roundRect(8, top, w - 16, signH, 4); c.fill(); c.strokeStyle = 'rgba(255,255,255,.34)'; c.lineWidth = 1; c.beginPath(); c.roundRect(9.500, top + 1.5, w - 19, signH - 3, 3); c.stroke();
  c.font = '800 15px "Baloo Thambi 2", "Noto Sans Sinhala", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(20,0,40,.34)'; c.fillText(b.text, w / 2 + 0.8, top + signH / 2 + 2, w - 26); if (night) { c.shadowColor = b.fg; c.shadowBlur = 9; } c.fillStyle = b.fg; c.fillText(b.text, w / 2, top + signH / 2 + 1, w - 26); c.shadowBlur = 0;
  // inside: shelves going back into the dark, and a lamp
  const ay = top + signH + 6, open = ay + 12, goods = ['#e8663f', '#f2b81c', '#1a9a5c', '#d84a84', '#4aa8a4'];
  c.fillStyle = night ? lit(0, open, 0, y, [0, '#b8742e'], [0.4, '#ffd48a'], [1, '#e79a48']) : lit(0, open, 0, y, [0, '#1c1426'], [1, '#594663']); c.fillRect(12, open, w - 24, y - open - 4);
  for (let r = 0; r < 2; r++) { const sy = open + 17 + r * 15; if (sy > y - 36) break; for (let x = 17, i = r; x < w - 21; x += 7.5, i++) { const tall = 6 + i * 5 % 5; c.fillStyle = goods[(i * 3 + r) % 5]; c.globalAlpha = night ? 0.8 : 0.5; c.beginPath(); c.roundRect(x, sy - tall, 5, tall, 1.2); c.fill(); } c.globalAlpha = 1; c.fillStyle = night ? '#8a5426' : '#7b5d58'; c.fillRect(13, sy, w - 26, 1.8); }
  { const g = c.createRadialGradient(w * 0.5, open + 9, 0, w * 0.5, open + 9, 40); g.addColorStop(0, `rgba(255,236,176,${night ? 0.95 : 0.55})`); g.addColorStop(1, 'rgba(255,220,150,0)'); c.save(); c.beginPath(); c.rect(12, open, w - 24, y - open - 4); c.clip(); c.fillStyle = g; c.fillRect(12, open, w - 24, 50); c.restore(); c.fillStyle = '#fff8e0'; dot(c, w * 0.5, open + 9, 2.4); }
  if (!night) { c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.moveTo(20, y - 4); c.lineTo(44, open); c.lineTo(62, open); c.lineTo(38, y - 4); c.fill(); }
  // goods on the counter
  box(c, 12, y - 22, w - 24, 22, 2, b.side); c.fillStyle = lit(0, y - 22, 0, y, [0, 'rgba(255,255,255,.3)'], [0.14, 'rgba(255,255,255,0)'], [1, 'rgba(40,10,40,.34)']); c.fillRect(12, y - 22, w - 24, 22); c.strokeStyle = 'rgba(40,10,40,.2)'; c.lineWidth = 0.8; c.beginPath(); for (let x = 30; x < w - 16; x += 18) { c.moveTo(x, y - 20); c.lineTo(x, y); } c.stroke();
  for (let x = 20, i = 0; x < w - 26; x += 13, i++) {
    c.fillStyle = goods[i % 5]; if (i % 2) { dot(c, x + 1, y - 24.500, 3.7); dot(c, x + 7, y - 24.500, 3.7); dot(c, x + 4, y - 29, 3.7); c.fillStyle = 'rgba(255,255,255,.5)'; for (const [a, d] of [[2, 26], [8, 26], [5, 30.500]]) dot(c, x + a, y - d, 1); }
    else { box(c, x, y - 34, 8, 12, 1.6, goods[i % 5]); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x + 1, y - 30, 6, 4); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 5.600, y - 34, 1.3, 12); c.fillStyle = '#e8e2ee'; c.fillRect(x + 2, y - 36, 4, 2); }
  }
  // the awning: cloth that sags between its ribs, and the shadow it throws
  c.fillStyle = lit(0, ay + 14, 0, ay + 40, [0, 'rgba(24,6,40,.6)'], [1, 'rgba(24,6,40,0)']); c.fillRect(6, ay + 14, w - 12, 26);
  const n = 8, sw = (w - 8) / n;
  for (let i = 0; i < n; i++) {
    const x = 4 + i * sw, cloth = () => { c.beginPath(); c.moveTo(x, ay); c.lineTo(x + sw, ay); c.lineTo(x + sw, ay + 13); c.arc(x + sw / 2, ay + 13, sw / 2, 0, Math.PI); c.fill(); };
    c.fillStyle = b.awn[i % 2]; cloth(); c.fillStyle = lit(x, 0, x + sw, 0, [0, 'rgba(30,8,50,.24)'], [0.35, 'rgba(255,255,255,.16)'], [0.7, 'rgba(255,255,255,0)'], [1, 'rgba(30,8,50,.2)']); cloth(); c.fillStyle = lit(0, ay, 0, ay + 22, [0, 'rgba(255,255,255,.3)'], [0.4, 'rgba(255,255,255,0)'], [0.56, 'rgba(30,8,50,.22)'], [0.62, 'rgba(255,255,255,.08)'], [1, 'rgba(30,8,50,.3)']); cloth();
  }
  c.fillStyle = '#cfc8da'; c.fillRect(3, ay - 1.5, w - 6, 2.4); c.fillStyle = 'rgba(20,0,40,.35)'; c.fillRect(3, ay + 0.4, w - 6, 0.7);
  if (b.roof) roof(c, b.roof, w);
}
function roof(c, kind, w) {
  const tile = '#b5533c', dark = '#8f3b2c', line = 'rgba(255,240,220,.1)';
  const slope = (x0, x1, y0, x2, x3, y1) => { // from the eaves up to the ridge
    c.fillStyle = tile; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x2, y1); c.lineTo(x3, y1); c.lineTo(x1, y0); c.fill();
    for (let r = 0, rows = Math.round((y0 - y1) / 4); r < rows; r++) { const f = r / rows, y = y0 + (y1 - y0) * f, a = x0 + (x2 - x0) * f, b = x1 + (x3 - x1) * f; for (let x = a + (r % 2) * 2.6; x < b - 3; x += 5.2) { c.fillStyle = (x * 7 + r * 13 | 0) % 4 ? 'rgba(70,16,20,.26)' : 'rgba(255,190,140,.2)'; c.beginPath(); c.arc(x + 2.6, y - 4, 2.6, 0, Math.PI); c.fill(); } }
    c.strokeStyle = line; c.lineWidth = 1.2; c.beginPath(); for (let i = 1; i < 14; i++) { const f = i / 14; c.moveTo(x0 + (x1 - x0) * f, y0); c.lineTo(x2 + (x3 - x2) * f, y1); } c.stroke();
    c.fillStyle = dark; c.fillRect(x0, y0 - 1, x1 - x0, 3.5); c.fillRect(x2 - 1, y1 - 2, x3 - x2 + 2, 3.5);
  };
  if (kind === 'tile') slope(-6, w + 6, 11, 14, w - 14, -22);
  else { slope(w * 0.17, w * 0.83, -11, w * 0.3, w * 0.7, -37); slope(-6, w + 6, 11, w * 0.14, w * 0.86, -9); }   // the double roof of the hill country
}
function villa(c, b, P, night) { // an old Dutch house with a veranda
  const { w, h } = b, y = h + 8, n = 4, gapW = (w - 16) / n;
  c.fillStyle = b.wall; c.fillRect(0, 8, w, h); c.fillStyle = b.side; c.fillRect(0, 44, w, h - 36); c.fillRect(0, y - 6, w, 6);
  for (let i = 0; i < n; i++) { // tall doors with round tops
    const x = 8 + gapW * (i + 0.5); c.fillStyle = night && i % 2 ? '#ffd98a' : b.door; c.beginPath(); c.moveTo(x - 9, y - 6); c.lineTo(x - 9, 62); c.arc(x, 62, 9, Math.PI, 0); c.lineTo(x + 9, y - 6); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.2; c.beginPath(); for (let v = 66; v < y - 9; v += 5) { c.moveTo(x - 7, v); c.lineTo(x + 7, v); } c.moveTo(x, 54); c.lineTo(x, y - 6); c.stroke();
  }
  box(c, w * 0.17, 17, w * 0.66, 23, 4, b.sign);
  c.fillStyle = b.fg; c.font = '800 15px "Baloo Thambi 2", "Noto Sans Sinhala", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.text, w / 2, 29.5, w * 0.6);
  c.fillStyle = 'rgba(40,20,45,.18)'; c.fillRect(0, 44, w, 5);
  for (let i = 0; i <= n; i++) { const x = 8 + gapW * i; box(c, x - 4, 44, 8, y - 44, 1, '#fff9ea'); box(c, x - 6, 43, 12, 5, 1, '#fff9ea'); box(c, x - 6, y - 5, 12, 5, 1, '#fff9ea'); }
  roof(c, b.roof, w);
}

// ---- Colombo
function skyline(c, P, night) {
  const y = 170, b = (x, w, h, f) => { c.fillStyle = f; c.fillRect(x, y - h, w, h); c.fillStyle = P.far2; c.globalAlpha = 0.45; c.fillRect(x + w * 0.68, y - h, w * 0.32, h); if (!night) { c.fillStyle = '#ffffff'; c.globalAlpha = 0.2; for (let v = y - h + 4; v < y - 4; v += 5) c.fillRect(x + 3, v, w * 0.62, 1.6); } c.globalAlpha = 1; };
  for (const [x, w, h] of [[10, 44, 38], [60, 30, 62], [96, 56, 30], [262, 40, 48], [310, 24, 96], [340, 24, 96], [376, 60, 40], [470, 34, 70], [510, 70, 34], [600, 30, 54], [640, 50, 28], [700, 36, 46]]) b(x, w, h, P.far);
  // the Lotus Tower
  c.fillStyle = night ? '#8a5a94' : '#79c9b0'; c.beginPath(); c.moveTo(196, y); c.lineTo(203, y - 108); c.lineTo(213, y - 108); c.lineTo(220, y); c.fill();
  c.fillStyle = night ? '#e27bb0' : '#c78ac2'; c.beginPath(); c.moveTo(203, y - 106); c.bezierCurveTo(184, y - 112, 180, y - 126, 190, y - 136); c.quadraticCurveTo(208, y - 126, 226, y - 136); c.bezierCurveTo(236, y - 126, 232, y - 112, 213, y - 106); c.fill();
  c.fillStyle = night ? '#ffb3cf' : '#e0abd6'; c.beginPath(); c.moveTo(192, y - 134); c.quadraticCurveTo(208, y - 152, 224, y - 134); c.quadraticCurveTo(208, y - 126, 192, y - 134); c.fill();
  c.fillStyle = P.far2; c.fillRect(207, y - 168, 2.4, 26);
  if (night) { c.fillStyle = '#ffd98a'; for (let i = 0; i < 60; i++) { const [x, w, h] = [[60, 30, 62], [310, 24, 96], [340, 24, 96], [470, 34, 70], [600, 30, 54], [262, 40, 48]][i % 6]; c.globalAlpha = 0.7; c.fillRect(x + 3 + (i * 7) % (w - 6), y - h + 5 + (i * 11) % (h - 12), 2.2, 3); } c.globalAlpha = 1; }
}
export function palm(c, P) { // every leaf is a rib with fingers hanging from it
  const y = 135; c.fillStyle = P.trunk; c.beginPath(); c.moveTo(39, y); c.quadraticCurveTo(36, y - 50, 51, 40); c.lineTo(57, 40); c.quadraticCurveTo(45, y - 50, 49, y); c.fill();
  c.strokeStyle = 'rgba(40,14,30,.3)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 17; i++) { const f = i / 17, x = 44 * (1 - f) ** 2 + 2 * 40.500 * f * (1 - f) + 54 * f * f, v = y - (y - 40) * f; c.moveTo(x - 4.4 + f, v); c.quadraticCurveTo(x, v + 2.6, x + 4.4 - f, v - 0.6); } c.stroke();
  const leaf = (dx, dy, color, k) => { const at = f => [54 + 2 * dx * 0.5 * f * (1 - f) + dx * f * f, 40 + 2 * (dy - 24) * f * (1 - f) + dy * f * f]; c.strokeStyle = color; c.lineCap = 'round'; c.lineWidth = 1.7; c.beginPath(); for (let f = 0.1; f < 1; f += 0.045) { const [x, v] = at(f), long = 13 * k * Math.sin(Math.PI * Math.min(1, f * 0.86 + 0.12)), out = Math.sign(dx || 1); c.moveTo(x, v); c.lineTo(x + out * long * 0.42, v + long); c.moveTo(x, v); c.lineTo(x + out * long * 0.75, v + long * 0.2 - 2); } c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(54, 40); c.quadraticCurveTo(54 + dx * 0.5, 40 + dy - 24, 54 + dx, 40 + dy); c.stroke(); };
  for (const [i, [dx, dy]] of [[-40, 22], [38, 24], [-24, 38], [24, 38], [-48, 4], [45, 2], [-34, -20], [32, -21], [3, -31]].entries()) leaf(dx, dy, P.leaf[i < 4 ? 1 : 0], i < 4 ? 0.9 : 1);
  for (const [x, v] of [[49, 45], [59, 46], [54, 50]]) { c.fillStyle = '#c9762a'; dot(c, x, v, 4.8); c.fillStyle = 'rgba(255,240,200,.45)'; dot(c, x + 1.4, v - 1.6, 1.4); }
}

// ---- Kandy: hills in the mist, tea, and the blue train
export function ridge(c, base, waves, color) { // a line of hills that joins up with itself
  c.fillStyle = color; c.beginPath(); c.moveTo(0, 170);
  for (let x = 0; x <= 760; x += 8) c.lineTo(x, 170 - base - waves.reduce((t, [n, high, from]) => t + high * Math.sin(2 * Math.PI * n * x / 760 + from), 0));
  c.lineTo(760, 170); c.fill();
}
export function mist(c, y, h, night) {
  const g = c.createLinearGradient(0, y, 0, y + h), k = night ? '190,160,215' : '255,255,250'; g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(0.6, `rgba(${k},${night ? 0.16 : 0.5})`); g.addColorStop(1, `rgba(${k},0)`);
  c.fillStyle = g; c.fillRect(0, y, 760, h);
}
function hills(c, P, night) {
  ridge(c, 88, [[2, 26, 0.4], [5, 9, 2], [9, 3, 1]], P.far); mist(c, 88, 56, night);
  ridge(c, 54, [[3, 17, 2.2], [7, 6, 0]], P.far2); mist(c, 112, 46, night);
  ridge(c, 24, [[4, 10, 1], [9, 4, 3]], P.far3);
  for (const [x, y] of [[92, 136], [128, 130], [402, 139], [560, 138], [596, 132], [690, 140]]) { // small houses on the slopes
    c.fillStyle = night ? '#ffd98a' : '#fff7e6'; c.fillRect(x, y, 13, 8); c.fillStyle = night ? '#6b3350' : '#c4604a'; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 6.5, y - 7); c.lineTo(x + 16, y); c.fill();
  }
}
export function tea(c, P) { // rows of clipped bushes following the slope
  for (let r = 0; r < 5; r++) {
    const y = r => 15 + r * 8;
    for (let x = 0; x < 760; x += 10) {
      const up = Math.sin(2 * Math.PI * 3 * x / 760 + r * 0.5) * 2.2; c.fillStyle = (x / 10 + r) % 3 ? P.leaf[0] : P.glint; c.globalAlpha = 0.34 + r * 0.1;
      c.beginPath(); c.ellipse(x + 5, y(r) + up, 5.6, 2.6 + r * 0.25, 0, 0, 7); c.fill();
    }
  }
  c.globalAlpha = 1;
}
function train(o, P, horizon, night) {
  const { c, s, W } = o, y = horizon + 7 * s, len = 236, x = o.calm ? W * 0.42 : (o.time * 34 * s) % (W + 900 * s) - len * s;
  c.fillStyle = night ? '#6d5f80' : '#8b7a69'; c.fillRect(0, y, W, 2 * s);
  if (x < W) o.put(o.stamp('train', len, 26, t => {
    for (let i = 0; i < 4; i++) {
      const cx = i * 58 + 2, eng = i === 3; box(t, cx, 3, eng ? 60 : 55, 18, eng ? 6 : 3, '#1f56b5'); t.fillStyle = '#fff7e6'; t.fillRect(cx, 14, eng ? 58 : 55, 2.4); t.fillStyle = '#cfd6e6'; t.fillRect(cx + 2, 2, eng ? 48 : 51, 2.6);
      t.fillStyle = night ? '#ffd98a' : '#bfe6ee'; if (eng) box(t, cx + 42, 6, 12, 7, 2, t.fillStyle); else for (let j = 0; j < 5; j++) t.fillRect(cx + 4 + j * 10, 7, 7, 5.5);
      t.fillStyle = '#17112a'; for (const wx of [9, 17, 38, 46]) dot(t, cx + wx, 22.5, 3);
    }
  }), x, y + 1 * s);
}
export function pine(c, P) {
  c.fillStyle = P.trunk; c.fillRect(30, 100, 6, 28);
  for (const [y, w, h, i] of [[106, 30, 38, 1], [82, 25, 36, 0], [58, 19, 32, 1], [36, 13, 28, 0]]) { c.fillStyle = P.leaf[i]; c.beginPath(); c.moveTo(33 - w, y); c.quadraticCurveTo(33, y + 7, 33 + w, y); c.lineTo(33, y - h); c.fill(); }
}
function cloudWall(c, P, night) { // the wave-topped wall round the lake, with niches for lamps
  const wall = night ? '#c9b6cf' : '#fffaf0', dark = night ? '#8f7b9c' : '#dccfb6';
  c.fillStyle = wall; c.beginPath(); c.moveTo(0, 40); c.lineTo(0, 16); for (let i = 0; i < 4; i++) { const x = i * 31; c.bezierCurveTo(x + 4, 2, x + 27, 2, x + 31, 16); } c.lineTo(124, 40); c.fill();
  c.fillStyle = dark; c.fillRect(0, 35, 124, 5);
  for (let i = 0; i < 12; i++) { const x = 5 + i * 10.4; c.fillStyle = night ? '#ffd98a' : '#8a7a86'; c.beginPath(); c.moveTo(x - 2.8, 31); c.lineTo(x, 22); c.lineTo(x + 2.8, 31); c.fill(); }
}
function temple(c, P, night) { // white walls, a double roof with a gold tip, and the eight-sided tower
  const wall = night ? '#d8c6da' : '#fffaf0', dark = night ? '#a48fb0' : '#e6d8be', tile = night ? '#7e3a46' : '#b5533c', edge = night ? '#5f2838' : '#8f3b2c', gold = '#ffcf24', lit = night ? '#ffd98a' : '#6b5563';
  const cap = (x0, x1, y0, x2, x3, y1) => { c.fillStyle = tile; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x2, y0 - (y0 - y1) * 0.35, x2, y1); c.lineTo(x3, y1); c.quadraticCurveTo(x3, y0 - (y0 - y1) * 0.35, x1, y0); c.fill(); c.fillStyle = edge; c.fillRect(x0, y0 - 1, x1 - x0, 3); };
  box(c, 6, 76, 116, 52, 1, wall); box(c, 28, 50, 70, 20, 1, wall);
  cap(-2, 130, 77, 28, 98, 62); cap(20, 106, 50, 48, 78, 24); c.fillStyle = gold; c.fillRect(62, 10, 2.6, 16); dot(c, 63.3, 13, 3.4); dot(c, 63.3, 20, 2.4);
  for (let i = 0; i < 5; i++) { const x = 20 + i * 22; c.fillStyle = lit; c.beginPath(); c.moveTo(x - 6, 128); c.lineTo(x - 6, 98); c.arc(x, 98, 6, Math.PI, 0); c.lineTo(x + 6, 128); c.fill(); }
  for (let i = 0; i < 4; i++) { c.fillStyle = lit; c.fillRect(35 + i * 16, 55, 7, 9); }
  c.fillStyle = dark; c.fillRect(6, 86, 116, 2.5);
  // the tower
  box(c, 124, 62, 48, 66, 1, wall); c.fillStyle = dark; c.fillRect(158, 62, 14, 66); c.fillRect(124, 88, 48, 3);
  cap(114, 182, 62, 140, 156, 30); c.fillStyle = gold; c.fillRect(146.8, 18, 2.4, 13); dot(c, 148, 20, 3);
  for (const x of [132, 146, 161]) { c.fillStyle = lit; c.fillRect(x, 70, 7, 13); c.beginPath(); c.arc(x + 3.5, 106, 3.5, Math.PI, 0); c.lineTo(x + 7, 122); c.lineTo(x, 122); c.fill(); }
}

// ---- Galle: the fort, the lighthouse and the fishermen on their poles
export function stones(c, x, y, w, h, base, line) {
  c.fillStyle = base; c.fillRect(x, y, w, h); c.strokeStyle = line; c.lineWidth = 1.2; c.beginPath();
  for (let r = 0; r * 9 < h; r++) { c.moveTo(x, y + r * 9); c.lineTo(x + w, y + r * 9); for (let i = r % 2 ? 9 : 0; i < w; i += 18) { c.moveTo(x + i, y + r * 9); c.lineTo(x + i, Math.min(y + h, y + r * 9 + 9)); } } c.stroke();
}
function fort(c, P, night) { // the headland across the bay
  const y = 170; c.fillStyle = P.leaf[1]; c.globalAlpha = 0.55; for (const [x, r] of [[176, 13], [196, 16], [330, 15], [352, 12], [470, 14]]) dot(c, x, y - 26, r); c.globalAlpha = 1;
  for (const [x, w, h] of [[214, 34, 40], [256, 28, 34], [372, 40, 38], [420, 30, 33]]) { c.fillStyle = night ? '#8c6a86' : '#f6e6c8'; c.fillRect(x, y - h, w, h); c.fillStyle = P.far3; c.beginPath(); c.moveTo(x - 4, y - h); c.lineTo(x + 6, y - h - 12); c.lineTo(x + w - 6, y - h - 12); c.lineTo(x + w + 4, y - h); c.fill(); }
  // the clock tower
  c.fillStyle = P.far2; c.fillRect(296, y - 78, 20, 78); c.fillStyle = P.far; c.fillRect(296, y - 78, 12, 78); c.fillStyle = P.far3; c.beginPath(); c.moveTo(292, y - 78); c.lineTo(306, y - 94); c.lineTo(320, y - 78); c.fill(); c.fillStyle = night ? '#ffd98a' : '#fff7e6'; dot(c, 305, y - 66, 5.5);
  c.strokeStyle = '#2b2338'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(305, y - 70); c.lineTo(305, y - 66); c.lineTo(308, y - 65); c.stroke();
  // the ramparts slope into the sea
  c.fillStyle = P.far; c.beginPath(); c.moveTo(128, y); c.lineTo(142, y - 24); c.lineTo(500, y - 24); c.lineTo(520, y); c.fill();
  c.fillStyle = P.far2; c.fillRect(142, y - 25, 358, 3); for (let x = 150; x < 496; x += 14) c.fillRect(x, y - 28, 8, 4); c.globalAlpha = 0.4; for (let x = 146; x < 500; x += 22) c.fillRect(x, y - 15 + (x % 3) * 3, 12, 2); c.globalAlpha = 1;
}
function rampart(c, P, night) {
  stones(c, 0, 10, 124, 34, night ? '#5d4a5f' : '#a58d7a', night ? 'rgba(20,10,30,.35)' : 'rgba(70,45,45,.28)'); c.fillStyle = night ? '#6f5a70' : '#bba48f';
  for (let x = 0; x < 124; x += 31) c.fillRect(x + 4, 2, 21, 10); c.fillRect(0, 9, 124, 4); c.fillStyle = P.leaf[0]; for (const x of [18, 60, 66, 104]) dot(c, x, 43, 4);
}
function lighthouse(c, P, night) {
  if (night) for (const [a, b] of [[172, 4], [6, 2]]) { const g = c.createLinearGradient(88, 0, a, 0); g.addColorStop(0, 'rgba(255,236,170,.75)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(88, 17); c.lineTo(a, b); c.lineTo(a, b + 30); c.fill(); }
  const white = night ? '#d8c6da' : '#ffffff', dark = night ? '#a48fb0' : '#d9dfe2';
  c.fillStyle = white; c.beginPath(); c.moveTo(72, 96); c.lineTo(78, 30); c.lineTo(98, 30); c.lineTo(104, 96); c.fill(); c.fillStyle = dark; c.beginPath(); c.moveTo(94, 96); c.lineTo(92, 30); c.lineTo(98, 30); c.lineTo(104, 96); c.fill();
  c.fillStyle = '#2b2338'; for (const y of [44, 60, 76]) c.fillRect(85, y, 5, 7); box(c, 73, 26, 30, 5, 1, dark); box(c, 80, 9, 16, 17, 2, night ? '#fff0c0' : '#ffe27a'); c.strokeStyle = '#2b2338'; c.lineWidth = 1.4; c.beginPath(); for (const x of [84, 88, 92]) { c.moveTo(x, 9); c.lineTo(x, 26); } c.stroke();
  c.fillStyle = '#e0313a'; c.beginPath(); c.arc(88, 9.5, 9, Math.PI, 0); c.fill();
  stones(c, 0, 92, 176, 38, night ? '#5d4a5f' : '#a58d7a', night ? 'rgba(20,10,30,.35)' : 'rgba(70,45,45,.28)'); c.fillStyle = night ? '#6f5a70' : '#bba48f'; for (let x = 0; x < 176; x += 29.3) c.fillRect(x + 4, 85, 20, 9); c.fillRect(0, 91, 176, 4);
}
function fishers(o, P, horizon, night, far) {
  const { c, s, W } = o, span = 620 * s;
  for (const [i, at] of [80, 128, 172, 430, 474].entries()) for (let x = (((at * s - far * 0.3) % span) + span) % span - 60 * s; x < W; x += span) {
    const y = horizon + (30 + i % 2 * 5) * s, bob = o.calm ? 0 : Math.sin(o.time * 1.3 + i) * 1.2 * s; c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = P.trunk; c.lineCap = 'round'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 6); c.lineTo(2, -34); c.moveTo(-5, -14); c.lineTo(9, -14); c.stroke();
    c.fillStyle = ['#ffffff', '#ffcf24', '#e0313a'][i % 3]; c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(-1, -27, 5, -28); c.quadraticCurveTo(11, -26, 10, -14); c.fill(); c.fillStyle = '#8a4f35'; dot(c, 6, -31, 4); c.fillRect(5, -14, 3, 8);
    c.fillStyle = ['#d8b06a', '#d8b06a', '#fff7e6'][i % 3]; c.beginPath(); c.ellipse(6, -34, 6.5, 2.2, 0, 0, 7); c.fill();
    c.strokeStyle = night ? '#e8d5b0' : '#6b4a35'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(9, -20); c.quadraticCurveTo(22, -34 + bob / s, 33, -30 + bob / s); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(33, -30 + bob / s); c.lineTo(33, 3); c.stroke();
    c.fillStyle = P.glint; c.globalAlpha = 0.6; c.fillRect(-7, 5, 14, 1.4); c.fillRect(29, 3, 8, 1.2); c.restore();
  }
}

// ---- Jaffna: palmyra palms, green paddy, a kovil, and the rain of December
function crown(c, x, y, r, leaf) { // stiff round fans
  for (let i = 0; i < 11; i++) { const a = -Math.PI * 1.12 + i * Math.PI * 1.24 / 10, r1 = r * (i % 2 ? 0.92 : 1); c.fillStyle = leaf[i % 2]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - 0.2) * r1 * 0.9, y + Math.sin(a - 0.2) * r1 * 0.9); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.lineTo(x + Math.cos(a + 0.2) * r1 * 0.9, y + Math.sin(a + 0.2) * r1 * 0.9); c.fill(); }
}
function palmyra(c, P) {
  c.fillStyle = P.trunk; c.beginPath(); c.moveTo(33, 134); c.quadraticCurveTo(37, 90, 36, 38); c.lineTo(43, 38); c.quadraticCurveTo(42, 90, 47, 134); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.4; c.beginPath(); for (let y = 52; y < 130; y += 8) { c.moveTo(36, y); c.lineTo(44, y); } c.stroke();
  crown(c, 39, 38, 36, P.leaf); c.fillStyle = '#4b2f3d'; for (const [x, y] of [[32, 45], [46, 45], [39, 48]]) dot(c, x, y, 4.6);
}
function palmyraLine(c, P) { // far palms over a flat land
  c.fillStyle = P.far; c.beginPath(); c.moveTo(0, 170); for (let x = 0; x <= 760; x += 20) c.quadraticCurveTo(x + 10, 170 - 26 - 5 * Math.sin(2 * Math.PI * 4 * x / 760), x + 20, 170 - 14); c.lineTo(760, 170); c.fill();
  for (const [x, h, far] of [[40, 66, 0], [66, 84, 1], [94, 58, 0], [230, 72, 1], [262, 92, 1], [290, 64, 0], [312, 78, 1], [470, 60, 0], [498, 80, 1], [620, 88, 1], [646, 70, 0], [672, 82, 1], [716, 62, 0]]) { const f = far ? P.far2 : P.far; c.fillStyle = f; c.fillRect(x - 2, 170 - h, 4, h); crown(c, x, 170 - h, 15, [f, f]); }
  c.fillStyle = P.far2; c.fillRect(392, 100, 4, 70); c.fillRect(414, 100, 4, 70); c.fillRect(392, 128, 26, 3); box(c, 386, 82, 38, 22, 5, P.far2);   // a water tower
}
function paddy(c, P) {
  for (let r = 0; r < 4; r++) { const y = 8 + r * 10; c.fillStyle = P.glint; c.globalAlpha = 0.5; c.fillRect(0, y, 760, 1.6 + r * 0.4); c.globalAlpha = 0.28 + r * 0.06; for (let x = 0; x < 760; x += 8) c.fillRect(x + (r % 2) * 4, y + 3, 2, 4 + r); }
  c.globalAlpha = 0.5; c.fillStyle = P.glint; for (let i = 0; i < 8; i++) { const x = i * 95 + 20; c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 5, 8); c.lineTo(x - 28, 46); c.lineTo(x - 38, 46); c.fill(); } c.globalAlpha = 1;
}
function leafFence(c, P, night) { // woven from palmyra leaves
  const a = night ? ['#6b5560', '#5c4854'] : ['#d9b377', '#c79c5f'];
  for (let i = 0; i < 16; i++) { const x = i * 7.75; c.fillStyle = a[i % 2]; c.beginPath(); c.moveTo(x, 42); c.lineTo(x, 7); c.lineTo(x + 3.9, 1 + i % 3); c.lineTo(x + 8, 7); c.lineTo(x + 8, 42); c.fill(); }
  c.fillStyle = night ? '#46353f' : '#8d6a3e'; c.fillRect(0, 13, 124, 2.4); c.fillRect(0, 29, 124, 2.4);
}
function kovil(c, P, night) { // the stepped tower over the gate, and the red and white wall
  const gold = night ? ['#c08a5a', '#9c6a4c'] : ['#f0bd55', '#d99a36'], bits = ['#e0313a', '#2f7de1', '#1fa86a', '#f0609e', '#fff7e6'];
  for (let x = 0; x < 150; x += 10) { c.fillStyle = (x / 10) % 2 ? night ? '#c9b3c4' : '#fff7e6' : night ? '#8f2f42' : '#c8303a'; c.fillRect(x, 96, 10, 34); } c.fillStyle = gold[1]; c.fillRect(0, 93, 150, 4);
  box(c, 42, 88, 66, 42, 1, gold[0]); c.fillStyle = night ? '#ffd98a' : '#5b3340'; c.beginPath(); c.moveTo(65, 130); c.lineTo(65, 104); c.quadraticCurveTo(75, 95, 85, 104); c.lineTo(85, 130); c.fill();
  for (let r = 0; r < 6; r++) { const y = 88 - (r + 1) * 11.5, w = 62 - r * 7.2, x = 75 - w / 2; c.fillStyle = gold[r % 2]; c.beginPath(); c.moveTo(x - 2, y + 11.5); c.lineTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w + 2, y + 11.5); c.fill(); c.fillStyle = gold[1]; c.fillRect(x - 3, y + 9.5, w + 6, 2.2); for (let i = 0, n = 7 - r; i < n; i++) { c.fillStyle = bits[(i + r) % 5]; c.globalAlpha = night ? 0.7 : 1; c.beginPath(); c.arc(x + (i + 0.5) * w / n, y + 6.5, 2.5, Math.PI, 0); c.lineTo(x + (i + 0.5) * w / n + 2.5, y + 9.5); c.lineTo(x + (i + 0.5) * w / n - 2.5, y + 9.5); c.fill(); c.globalAlpha = 1; } }
  c.fillStyle = gold[0]; c.beginPath(); c.ellipse(75, 19, 15, 6, 0, Math.PI, 0); c.fill(); c.fillStyle = '#ffcf24'; for (const x of [64, 71.3, 78.6, 86]) { c.fillRect(x - 0.8, 5, 1.6, 8); dot(c, x, 9, 2.1); }
}
