// The four places you only reach on the road trip: Ella, Nuwara Eliya, Sigiriya and Trincomalee. Made like the ones in
// src/places.js, which takes these in. The two files need each other, so nothing here may run before both are loaded.
import { box, dot, mist, palm, pine, ridge, stones, tea } from './places.js';

const ELLA = [
  { w: 146, h: 92, roof: 'tile', wall: '#6cc7c0', side: '#469f9b', sign: '#2b2338', text: 'Nine Arch Café', fg: '#ffcf24', awn: ['#fff7e6', '#ff8a65'] },
  { w: 128, h: 88, wall: '#ffd45c', side: '#e0ad2f', sign: '#a91c31', text: 'රොටි කඩේ', fg: '#fff7e6', awn: ['#fff7e6', '#e0313a'] },
  { w: 140, h: 104, wall: '#f7a8b8', side: '#d97f95', sign: '#fff7e6', text: 'Hike & Swing', fg: '#0f7450', awn: ['#ffcf24', '#1fa86a'] },
];
const NUWARA = [
  { w: 146, h: 90, roof: 'tile', wall: '#fff3e2', side: '#ddc9ab', sign: '#a91c31', text: 'Strawberry Jam', fg: '#fff7e6', awn: ['#fff7e6', '#e0313a'] },
  { w: 134, h: 88, roof: 'tile', wall: '#d9b2a0', side: '#b88c7a', sign: '#0f7450', text: 'Warm Woollies', fg: '#ffcf24', awn: ['#fff7e6', '#2f7de1'] },
  { w: 130, h: 86, roof: 'tile', wall: '#cfe3b4', side: '#a9c288', sign: '#fff7e6', text: 'තේ කඩේ', fg: '#0f7450', awn: ['#fff7e6', '#1fa86a'] },
];
const SIGIRIYA = [
  { w: 142, h: 88, roof: 'tile', wall: '#ffcf7a', side: '#dba44d', sign: '#7a3a24', text: 'Lion Rock Juice', fg: '#ffcf24', awn: ['#fff7e6', '#ff8a65'] },
  { w: 126, h: 86, wall: '#8fcf9a', side: '#69aa76', sign: '#fff7e6', text: 'තැඹිලි', fg: '#c4600f', awn: ['#ffcf24', '#1fa86a'] },
  { w: 144, h: 90, roof: 'tile', wall: '#fff0d0', side: '#e2c998', sign: '#2b2338', text: 'Rice & Curry', fg: '#fff7e6', awn: ['#fff7e6', '#e0313a'] },
];
const TRINCO = [
  { w: 142, h: 98, wall: '#7fc8dd', side: '#57a3ba', sign: '#fff7e6', text: 'Whale Watch', fg: '#1c539f', awn: ['#fff7e6', '#2f7de1'] },
  { w: 128, h: 88, wall: '#ff9d7a', side: '#dc7553', sign: '#0f7450', text: 'மீன் கடை', fg: '#fff7e6', awn: ['#fff7e6', '#1fa86a'] },
  { w: 138, h: 92, wall: '#fff0d0', side: '#e2c998', sign: '#b83873', text: 'Coral & Shells', fg: '#fff7e6', awn: ['#ffcf24', '#f0609e'] },
];

export const STOPS = {
  ella: { name: 'Ella', shops: ELLA, far: peaks, near: tea, tree: { w: 66, h: 128, step: 46, draw: pine }, wall: { w: 124, h: 40, draw: flowerFence }, landmark: { w: 156, h: 130, draw: waterfall }, live: bridge,
    town: ['tree', 'lamp', { gap: 240 }, 'tree', 0, { gap: 30 }, 'landmark', 'tree', { gap: 170 }, 'tree', 1, 2, 'lamp', 'wall', { gap: 190 }, 'tree', 'tree'],
    day: { sky: ['#4fb8dc', '#ffeed2'], far: '#9ccabf', far2: '#6cab8c', far3: '#46896a', sea: ['#56a65a', '#357f45'], glint: '#93d27c', path: '#e3c594', leaf: ['#2d8059', '#1f664a'] },
    night: { sky: ['#171440', '#c06a86'], far: '#58457e', far2: '#43376c', far3: '#332e59', sea: ['#2b4d4d', '#1e3a3d'], glint: '#4f8070', leaf: ['#1d4c4a', '#143a3e'] } },
  nuwaraeliya: { name: 'Nuwara Eliya', shops: NUWARA, far: coldHills, tree: { w: 66, h: 128, step: 46, draw: pine }, wall: { w: 124, h: 40, draw: roses }, landmark: { w: 176, h: 130, draw: postOffice }, sea: true, live: swans,
    town: ['tree', 'tree', 'lamp', 'landmark', 'wall', 'tree', { gap: 150 }, 0, 1, 'lamp', 'tree', { gap: 190 }, 'wall', 2, 'tree', 'tree', { gap: 120 }],
    day: { sky: ['#8fb9cc', '#eef1ec'], sun: '#fbf6df', cloud: '#f7fafa', far: '#b4cfca', far2: '#86b09f', far3: '#5d917a', sea: ['#6fa9b8', '#4f8b9c'], glint: '#cfe8ea', path: '#d9cdb8', leaf: ['#2f7561', '#215c4e'] },
    night: { sky: ['#181a3e', '#8d7ba6'], far: '#55517e', far2: '#413f6a', far3: '#323257', sea: ['#39406c', '#272c50'], glint: '#9d9cc8', leaf: ['#1c4649', '#13343c'] } },
  sigiriya: { name: 'Sigiriya', shops: SIGIRIYA, far: lionRock, near: grass, tree: { w: 116, h: 122, step: 74, draw: rainTree }, wall: { w: 124, h: 34, draw: oldBricks }, landmark: { w: 170, h: 118, draw: paws }, live: elephants,
    town: ['tree', 'lamp', { gap: 330 }, 'landmark', 'wall', { gap: 60 }, 'tree', 0, 1, 'lamp', { gap: 210 }, 'tree', 2, 'wall', { gap: 90 }],
    day: { sky: ['#4db4d8', '#ffe6b8'], far: '#8dbb88', far2: '#5f9a68', far3: '#c97a4a', sea: ['#9cc25e', '#6f9f45'], glint: '#d3e58f', path: '#e2b981', leaf: ['#3f8f4d', '#2b7340'], trunk: '#7a5540' },
    night: { sky: ['#1b1642', '#d9745a'], far: '#4a4467', far2: '#383659', far3: '#7c4150', sea: ['#3a4f47', '#283a3a'], glint: '#6f8a62', path: '#5f4a50', leaf: ['#234f43', '#183c39'] } },
  trincomalee: { name: 'Trincomalee', shops: TRINCO, far: swamiRock, tree: { w: 100, h: 135, step: 58, draw: palm }, wall: { w: 110, h: 56, draw: deer }, landmark: { w: 172, h: 92, draw: boat }, sea: true, live: dolphins,
    town: ['tree', 'lamp', 'landmark', { gap: 200 }, 'tree', 'tree', { gap: 140 }, 0, 1, 'lamp', { gap: 60 }, 'wall', { gap: 170 }, 'tree', 2, 'tree', { gap: 180 }],
    day: { sky: ['#2fb3e6', '#fdf3d6'], far: '#a9b38f', far2: '#7f9473', far3: '#b98c66', sea: ['#19b5c4', '#0a8fae'], glint: '#c1f3ec', path: '#f6e0b0' },
    night: { sky: ['#141a46', '#cf6f7c'], far: '#54486c', far2: '#40385a', far3: '#6b4a62', sea: ['#26356b', '#1b2550'], glint: '#8fb4e0' } },
};
const wrap = (x, span) => ((x % span) + span) % span;

// ---- Ella: two sharp peaks, and the blue train over nine arches
function peaks(c, P, night) {
  ridge(c, 74, [[2, 20, 1.4], [5, 8, 0.4]], P.far); mist(c, 84, 50, night);
  c.fillStyle = P.far2; c.beginPath(); c.moveTo(60, 170); c.quadraticCurveTo(130, 120, 168, 58); c.quadraticCurveTo(180, 38, 196, 52); c.lineTo(214, 60); c.quadraticCurveTo(262, 120, 330, 170); c.fill();
  c.beginPath(); c.moveTo(430, 170); c.quadraticCurveTo(500, 130, 536, 82); c.quadraticCurveTo(548, 68, 560, 82); c.quadraticCurveTo(600, 132, 690, 170); c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.moveTo(168, 58); c.quadraticCurveTo(180, 38, 196, 52); c.lineTo(186, 98); c.lineTo(160, 130); c.fill();
  mist(c, 112, 44, night); ridge(c, 22, [[3, 9, 0.6], [8, 4, 2]], P.far3);
}
function bridge(o, P, horizon, night, far) {
  const { c, s, W } = o, len = 330, span = 1040 * s, y = horizon + 34 * s, deck = 47;
  for (let x = wrap(385 * s - far * 0.16, span) - len * s; x < W; x += span) {
    const go = o.calm ? 60 : (o.time * 30) % (len + 420) - 210; c.save(); c.beginPath(); c.rect(x + 7 * s, y - 80 * s, (len - 14) * s, 80 * s); c.clip();
    if (go < len) o.put(o.stamp('ella-train', 200, 20, t => { for (let i = 0; i < 4; i++) { const cx = i * 50; box(t, cx, 2, 47, 15, i === 3 ? 5 : 2, '#1f56b5'); t.fillStyle = '#fff7e6'; t.fillRect(cx, 11, 47, 2); t.fillStyle = night ? '#ffd98a' : '#bfe6ee'; for (let j = 0; j < 4; j++) t.fillRect(cx + 5 + j * 10, 5, 6.5, 4.5); t.fillStyle = '#17112a'; for (const wx of [9, 37]) dot(t, cx + wx, 17.5, 2.4); } }), x + go * s, y - (deck - 1) * s);
    c.restore();
    o.put(o.stamp('nine', len, 62, t => {
      const stone = night ? '#8a7390' : '#c9b48f', dark = night ? '#6a5674' : '#a48d6c'; t.fillStyle = stone; t.fillRect(0, 62 - deck, len, deck); t.fillStyle = dark; t.fillRect(0, 62 - deck, len, 3); t.fillRect(0, 62 - deck + 8, len, 1.6);
      t.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const ax = 24 + i * 35.2; t.beginPath(); t.moveTo(ax - 13, 63); t.lineTo(ax - 13, 41); t.arc(ax, 41, 13, Math.PI, 0); t.lineTo(ax + 13, 63); t.fill(); } t.globalCompositeOperation = 'source-over';
      t.strokeStyle = dark; t.lineWidth = 2; for (let i = 0; i < 9; i++) { t.beginPath(); t.arc(24 + i * 35.2, 41, 14, Math.PI, 0); t.stroke(); }
      for (const [ax, r] of [[2, 15], [12, 11], [len - 3, 15], [len - 14, 11]]) { t.fillStyle = P.leaf[r > 12 ? 0 : 1]; dot(t, ax, 56, r); }
    }), x, y);
  }
}
function flowerFence(c, P, night) {
  c.fillStyle = night ? '#6b5560' : '#a9764a'; for (let x = 4; x < 124; x += 20) c.fillRect(x, 8, 5, 32); c.fillRect(0, 14, 124, 4); c.fillRect(0, 27, 124, 4);
  for (let i = 0; i < 14; i++) { const x = 4 + i * 9, y = 33 - (i * 5) % 9; c.fillStyle = P.leaf[i % 2]; dot(c, x, y + 4, 6); c.fillStyle = ['#ff8a65', '#ffcf24', '#f0609e'][i % 3]; dot(c, x, y - 1, 3.4); }
}
function waterfall(c, P, night) { // rock steps with white water
  const rock = night ? ['#5d5068', '#4a3f56', '#6f617b'] : ['#8d8178', '#6f655f', '#a69a8e'];
  c.fillStyle = rock[0]; c.beginPath(); c.moveTo(0, 130); c.lineTo(8, 84); c.lineTo(28, 62); c.lineTo(36, 26); c.lineTo(60, 8); c.lineTo(98, 6); c.lineTo(122, 28); c.lineTo(130, 66); c.lineTo(150, 92); c.lineTo(156, 130); c.fill();
  c.fillStyle = rock[1]; c.beginPath(); c.moveTo(98, 6); c.lineTo(122, 28); c.lineTo(130, 66); c.lineTo(150, 92); c.lineTo(156, 130); c.lineTo(112, 130); c.lineTo(104, 70); c.fill(); c.fillStyle = rock[2]; for (const [x, y, w] of [[34, 60, 26], [22, 92, 30], [106, 78, 20], [48, 28, 14]]) c.fillRect(x, y, w, 3);
  const water = night ? '#c5cdf0' : '#ffffff'; c.fillStyle = water; c.beginPath(); c.moveTo(66, 7); c.lineTo(86, 7); c.lineTo(90, 52); c.lineTo(100, 60); c.lineTo(102, 98); c.lineTo(114, 122); c.lineTo(48, 122); c.lineTo(58, 98); c.lineTo(58, 60); c.lineTo(66, 52); c.fill();
  c.strokeStyle = night ? '#8f9cd0' : '#a9dbe8'; c.lineWidth = 2; c.beginPath(); for (const [x, y0, y1] of [[71, 12, 46], [79, 20, 52], [64, 62, 94], [74, 58, 100], [85, 64, 92], [95, 70, 98], [62, 104, 118], [80, 104, 120], [98, 104, 118]]) { c.moveTo(x, y0); c.lineTo(x, y1); } c.stroke();
  c.fillStyle = water; c.globalAlpha = 0.85; for (const [x, r] of [[46, 7], [60, 9], [78, 10], [97, 9], [114, 7]]) dot(c, x, 122, r); c.globalAlpha = 1;
  for (const [x, y, r, i] of [[10, 122, 14, 0], [26, 126, 11, 1], [142, 120, 15, 1], [128, 127, 10, 0], [40, 20, 10, 0], [116, 18, 11, 1]]) { c.fillStyle = P.leaf[i]; dot(c, x, y, r); }
}

// ---- Nuwara Eliya: cold hills, the old post office, and swan boats on the lake
function coldHills(c, P, night) {
  ridge(c, 84, [[2, 22, 2.4], [5, 7, 1]], P.far); mist(c, 70, 60, night); ridge(c, 50, [[3, 15, 0.2], [7, 5, 2]], P.far2); mist(c, 100, 56, night); ridge(c, 20, [[4, 8, 2], [9, 3, 1]], P.far3);
  c.fillStyle = P.far3; for (let i = 0; i < 40; i++) { const x = i * 19 + (i * 7) % 11, h = 14 + (i * 5) % 9; c.beginPath(); c.moveTo(x - 5, 164); c.lineTo(x, 150 - h); c.lineTo(x + 5, 164); c.fill(); }
  mist(c, 128, 42, night);
}
function swans(o, P, horizon, night, far) {
  const { c, s, W } = o, span = 700 * s;
  for (const [i, at] of [60, 230, 300, 520].entries()) for (let x = wrap(at * s - far * 0.26 + (o.calm ? 0 : o.time * (3 + i) * s), span) - 60 * s; x < W; x += span) {
    c.save(); c.translate(x, horizon + (22 + i % 2 * 8 + (o.calm ? 0 : Math.sin(o.time * 1.4 + i * 2))) * s); c.scale(s, s); c.fillStyle = P.glint; c.globalAlpha = 0.5; c.fillRect(-20, 4, 44, 1.6); c.globalAlpha = 1;
    c.fillStyle = night ? '#d8d3ea' : '#ffffff'; c.beginPath(); c.moveTo(-20, -10); c.quadraticCurveTo(-20, 5, -4, 5); c.lineTo(12, 5); c.quadraticCurveTo(20, 4, 18, -6); c.lineTo(-6, -6); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, -3); c.bezierCurveTo(24, -12, 10, -18, 17, -25); c.stroke(); dot(c, 18.5, -25, 3.4);
    c.fillStyle = '#ff9a3d'; c.beginPath(); c.moveTo(21, -27); c.lineTo(28, -24); c.lineTo(21, -22.5); c.fill(); c.fillStyle = ['#e0313a', '#ffcf24', '#1fa86a', '#f0609e'][i]; c.fillRect(-7, -13, 6, 8); c.fillStyle = '#8a4f35'; dot(c, -4, -16, 3); c.restore();
  }
}
function roses(c, P, night) { // a clipped hedge behind a white picket fence
  c.fillStyle = P.leaf[0]; c.beginPath(); c.roundRect(0, 6, 124, 34, 8); c.fill(); for (let i = 0; i < 22; i++) { c.fillStyle = ['#e0313a', '#f0609e', '#fff7e6'][i % 3]; dot(c, 5 + (i * 23) % 114, 11 + (i * 7) % 13, 2.8); }
  c.fillStyle = night ? '#c9bdd6' : '#ffffff'; c.fillRect(0, 27, 124, 2.4); for (let x = 1; x < 124; x += 8.2) { c.beginPath(); c.moveTo(x, 40); c.lineTo(x, 23); c.lineTo(x + 2.4, 20); c.lineTo(x + 4.8, 23); c.lineTo(x + 4.8, 40); c.fill(); }
}
function postOffice(c, P, night) { // rose brick, white corners, steep roofs and a clock tower
  const brick = night ? '#8d4a5e' : '#cf6a5c', dark = night ? '#713a50' : '#b3544a', white = night ? '#d8c6da' : '#fff7ee', slate = night ? '#3c3654' : '#6b5a68', lit = night ? '#ffd98a' : '#4f6472';
  const gable = (x, w, y, h) => { c.fillStyle = brick; c.fillRect(x, y, w, 130 - y); c.beginPath(); c.moveTo(x, y); c.lineTo(x + w / 2, y - h); c.lineTo(x + w, y); c.fill(); c.strokeStyle = slate; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 4, y + 3); c.lineTo(x + w / 2, y - h - 2); c.lineTo(x + w + 4, y + 3); c.stroke(); };
  const win = (x, y, w, h) => { c.fillStyle = white; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = lit; c.fillRect(x, y, w, h); c.fillStyle = white; c.fillRect(x + w / 2 - 0.7, y, 1.4, h); c.fillRect(x, y + h * 0.4, w, 1.4); };
  c.fillStyle = slate; c.beginPath(); c.moveTo(40, 78); c.lineTo(52, 48); c.lineTo(150, 48); c.lineTo(166, 78); c.fill(); c.fillStyle = brick; c.fillRect(44, 78, 118, 52); c.fillStyle = dark; for (let y = 84; y < 130; y += 9) c.fillRect(44, y, 118, 1); gable(4, 46, 74, 30); gable(126, 44, 78, 26);
  box(c, 74, 26, 30, 104, 1, brick); c.fillStyle = dark; c.fillRect(96, 26, 8, 104); c.fillStyle = white; c.fillRect(71, 24, 36, 4); c.fillRect(71, 56, 36, 3); c.fillStyle = slate; c.beginPath(); c.moveTo(69, 24); c.lineTo(89, 1); c.lineTo(109, 24); c.fill();
  c.fillStyle = white; dot(c, 88, 41, 9.5); c.strokeStyle = '#2b2338'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(88, 34.5); c.lineTo(88, 41); c.lineTo(92.500, 43); c.stroke();
  for (const [x, y] of [[14, 84], [31, 84], [14, 106], [31, 106], [134, 88], [151, 88], [134, 108], [151, 108]]) win(x, y, 9, 13); win(56, 88, 10, 14); win(111, 88, 10, 14); c.fillStyle = white; c.beginPath(); c.moveTo(79, 130); c.lineTo(79, 104); c.arc(88.5, 104, 9.5, Math.PI, 0); c.lineTo(98, 130); c.fill(); c.fillStyle = '#7a2430'; c.beginPath(); c.moveTo(81.500, 130); c.lineTo(81.500, 105); c.arc(88.5, 105, 7, Math.PI, 0); c.lineTo(95.500, 130); c.fill();
  c.fillStyle = '#e0313a'; c.beginPath(); c.roundRect(110, 112, 9, 18, [4, 4, 0, 0]); c.fill(); c.fillStyle = '#2b2338'; c.fillRect(112, 117, 5, 1.6);   // a letter box
}

// ---- Sigiriya: the rock over the jungle, and elephants
function lionRock(c, P, night) {
  ridge(c, 40, [[2, 8, 0.5], [5, 4, 2]], P.far); const rock = P.far3, dark = night ? '#5f3246' : '#a45c38', light = night ? '#99566a' : '#e09a63';
  c.save(); c.translate(0, 170); c.scale(1, 0.62); c.translate(0, -170);   // low enough to be seen whole over a small stage
  c.fillStyle = rock; c.beginPath(); c.moveTo(268, 170); c.lineTo(284, 120); c.quadraticCurveTo(282, 84, 296, 58); c.quadraticCurveTo(302, 44, 320, 42); c.lineTo(424, 38); c.quadraticCurveTo(446, 40, 450, 58); c.quadraticCurveTo(464, 92, 460, 122); c.lineTo(480, 170); c.fill();
  c.fillStyle = dark; c.beginPath(); c.moveTo(406, 39); c.lineTo(424, 38); c.quadraticCurveTo(446, 40, 450, 58); c.quadraticCurveTo(464, 92, 460, 122); c.lineTo(480, 170); c.lineTo(410, 170); c.quadraticCurveTo(424, 100, 406, 39); c.fill();
  c.strokeStyle = dark; c.lineWidth = 2.4; c.globalAlpha = 0.6; c.beginPath(); for (const [x, y0, y1] of [[312, 56, 104], [326, 50, 122], [344, 52, 92], [362, 48, 128], [380, 50, 100], [394, 46, 118]]) { c.moveTo(x, y0); c.quadraticCurveTo(x - 4, (y0 + y1) / 2, x + 1, y1); } c.stroke(); c.strokeStyle = light; c.beginPath(); for (const [x, y0, y1] of [[303, 60, 110], [335, 54, 84], [371, 50, 88]]) { c.moveTo(x, y0); c.lineTo(x - 2, y1); } c.stroke(); c.globalAlpha = 1;
  c.fillStyle = P.leaf[0]; for (const [x, r] of [[322, 5], [334, 7], [352, 5], [368, 6], [392, 7], [408, 5], [428, 6]]) dot(c, x, 40, r); c.fillStyle = light; c.fillRect(340, 33, 22, 6); c.fillRect(376, 31, 14, 8); c.restore();   // what is left of the palace
  for (let i = 0; i < 58; i++) { const x = i * 13.2, up = 17 + 7 * Math.sin(2 * Math.PI * 4 * x / 760) + (i * 7) % 6; c.fillStyle = i % 3 ? P.far2 : P.far; dot(c, x, 170 - up * 0.5, 12 + (i * 5) % 5); } c.fillStyle = P.far2; c.fillRect(0, 160, 760, 10);
}
function grass(c, P) { for (let i = 0; i < 150; i++) { const x = (i * 53) % 756, y = 6 + (i * 17) % 38, h = 3 + y / 9; c.fillStyle = i % 3 ? P.glint : P.leaf[0]; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x - 1, y - h); c.lineTo(x, y - 1); c.lineTo(x + 2, y - h * 0.8); c.lineTo(x + 3, y); c.fill(); } c.globalAlpha = 1; }
function elephants(o, P, horizon, night, far) {
  const { c, s, W } = o, span = 900 * s, skin = night ? '#5a5470' : '#8b8797', dark = night ? '#454060' : '#6f6b7e';
  for (const [i, [at, k]] of [[150, 1], [206, 0.58], [262, 0.92], [640, 1.05]].entries()) for (let x = wrap(at * s - far * 0.27 + (o.calm ? 0 : o.time * 5 * s), span) - 70 * s; x < W; x += span) {
    const t = o.calm ? 0 : o.time * (k < 0.7 ? 4 : 2.6) + i; c.save(); c.translate(x, horizon + (i % 2 ? 31 : 27) * s); c.scale(s * k, s * k); c.lineCap = 'round'; c.lineWidth = 7.5;
    for (const [lx, ph, col] of [[-13, 1.6, dark], [9, 0, dark], [-9, 0, skin], [13, 1.6, skin]]) { c.strokeStyle = col; c.beginPath(); c.moveTo(lx, -16); c.lineTo(lx + Math.sin(t + ph * 2) * 2.6, -3.7); c.stroke(); }
    c.fillStyle = skin; c.beginPath(); c.ellipse(0, -23, 21, 14, 0, 0, 7); c.fill(); dot(c, 22, -28, 10.5); c.strokeStyle = skin; c.lineWidth = 5; c.beginPath(); c.moveTo(30, -27); c.quadraticCurveTo(37, -18, 33 + Math.sin(t * 0.7) * 3, -6); c.stroke(); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-20, -27); c.quadraticCurveTo(-26, -20, -24 + Math.sin(t) * 2, -13); c.stroke();
    c.fillStyle = dark; c.beginPath(); c.ellipse(15, -28, 6.5 + Math.sin(t * 0.8), 9.5, 0.2, 0, 7); c.fill(); c.fillStyle = '#17112a'; dot(c, 26.5, -30, 1.3); if (i === 3) { c.strokeStyle = '#fff7e6'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(30, -21); c.quadraticCurveTo(36, -18, 39, -20); c.stroke(); } c.restore();
  }
}
function rainTree(c, P) { // a wide umbrella of leaves
  c.strokeStyle = P.trunk; c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(58, 122); c.lineTo(58, 78); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(58, 86); c.lineTo(32, 52); c.moveTo(58, 82); c.lineTo(84, 48); c.moveTo(58, 80); c.lineTo(58, 44); c.stroke();
  for (const [x, y, r, i] of [[24, 50, 21, 1], [92, 48, 21, 1], [58, 46, 26, 1], [40, 36, 22, 0], [76, 34, 22, 0], [58, 26, 22, 0], [20, 44, 13, 0], [98, 42, 13, 0]]) { c.fillStyle = P.leaf[i]; dot(c, x, y, r); }
}
function oldBricks(c, P, night) {
  stones(c, 0, 12, 124, 22, night ? '#7a4a4c' : '#c4794f', night ? 'rgba(20,10,30,.35)' : 'rgba(90,40,30,.35)'); stones(c, 12, 5, 52, 9, night ? '#8a5656' : '#d38a5e', 'rgba(90,40,30,.3)'); stones(c, 86, 8, 26, 6, night ? '#8a5656' : '#d38a5e', 'rgba(90,40,30,.3)'); for (const [x, r] of [[4, 6], [70, 5], [80, 6], [120, 6]]) { c.fillStyle = P.leaf[x % 4 ? 1 : 0]; dot(c, x, 31, r); }
}
function paws(c, P, night) { // the lion's feet on both sides of the stairs
  const rock = night ? '#7c4f58' : '#d99a63', dark = night ? '#5f3b48' : '#b0703f', brick = night ? ['#7a4a4c', '#643c42'] : ['#c4794f', '#a8613c'], step = night ? '#a98a98' : '#ecd2a4';
  c.fillStyle = brick[1]; c.beginPath(); c.moveTo(26, 118); c.lineTo(34, 30); c.lineTo(66, 12); c.lineTo(112, 12); c.lineTo(138, 30); c.lineTo(146, 118); c.fill(); for (let r = 0; r < 10; r++) { c.fillStyle = r % 2 ? brick[0] : brick[1]; c.fillRect(34 - r * 0.2, 30 + r * 9, 103, 8); }
  for (let r = 0; r < 12; r++) { const w = 26 + r * 1.9, y = 14 + r * 8.7; c.fillStyle = step; c.fillRect(86 - w / 2, y, w, 6.2); c.fillStyle = night ? '#6d5262' : '#b98f64'; c.fillRect(86 - w / 2, y + 6.2, w, 2.5); }
  for (const m of [1, -1]) { c.save(); c.translate(86, 0); c.scale(m, 1); c.fillStyle = dark; c.beginPath(); c.moveTo(30, 118); c.lineTo(32, 74); c.quadraticCurveTo(38, 56, 58, 58); c.quadraticCurveTo(82, 62, 84, 118); c.fill(); c.fillStyle = rock; c.beginPath(); c.moveTo(28, 118); c.quadraticCurveTo(26, 84, 40, 74); c.quadraticCurveTo(62, 66, 76, 86); c.quadraticCurveTo(84, 98, 82, 118); c.fill();
    for (const x of [37, 53, 69]) { c.fillStyle = rock; dot(c, x, 106, 9.5); c.strokeStyle = dark; c.lineWidth = 1.8; c.beginPath(); c.arc(x, 106, 9.5, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.fillStyle = night ? '#d8c6da' : '#fff3dc'; c.beginPath(); c.moveTo(x - 4, 107); c.quadraticCurveTo(x, 101, x + 4, 107); c.lineTo(x, 118); c.fill(); } c.restore(); }
}

// ---- Trincomalee: the temple on the cliff, deer on the beach, and dolphins
function swamiRock(c, P, night) {
  const cliff = P.far3, dark = night ? '#523a52' : '#94694b'; c.fillStyle = P.far; c.beginPath(); c.moveTo(0, 170); c.lineTo(0, 150); c.quadraticCurveTo(60, 130, 130, 148); c.lineTo(180, 170); c.fill();
  c.save(); c.translate(0, 170); c.scale(1, 0.6); c.translate(0, -170);
  c.fillStyle = cliff; c.beginPath(); c.moveTo(430, 170); c.lineTo(446, 128); c.lineTo(456, 92); c.lineTo(478, 78); c.lineTo(600, 74); c.quadraticCurveTo(680, 96, 760, 150); c.lineTo(760, 170); c.fill(); c.fillStyle = dark; for (const [x, y, w, h] of [[452, 112, 8, 58], [470, 94, 7, 76], [490, 100, 6, 40], [508, 90, 9, 80], [534, 104, 6, 60], [556, 96, 7, 40]]) c.fillRect(x, y, w, h);
  c.fillStyle = P.far2; for (const [x, y, r] of [[592, 78, 13], [612, 84, 15], [636, 92, 14], [660, 104, 15], [690, 120, 14], [720, 136, 13], [574, 74, 10]]) dot(c, x, y, r); c.fillStyle = P.far2; c.beginPath(); c.moveTo(580, 80); c.quadraticCurveTo(680, 100, 760, 156); c.lineTo(760, 170); c.lineTo(640, 170); c.fill();
  const gold = night ? ['#c08a5a', '#9c6a4c'] : ['#f0bd55', '#d99a36'], bits = ['#e0313a', '#2f7de1', '#1fa86a', '#f0609e']; for (let r = 0; r < 5; r++) { const w = 38 - r * 6, y = 68 - r * 8.500; c.fillStyle = gold[r % 2]; c.fillRect(516 - w / 2, y, w, 9); for (let i = 0; i < 5 - r; i++) { c.fillStyle = bits[(i + r) % 4]; dot(c, 516 - w / 2 + (i + 0.5) * w / (5 - r), y + 5, 1.8); } } c.fillStyle = gold[0]; c.fillRect(480, 66, 74, 11); c.fillStyle = night ? '#c9b3c4' : '#fff7e6'; for (let x = 480; x < 554; x += 9) c.fillRect(x, 69, 4.5, 8); c.fillStyle = '#ffcf24'; c.fillRect(515, 24, 2, 8); c.restore();
  c.fillStyle = night ? '#33304f' : '#5c7f92'; c.beginPath(); c.moveTo(240, 160); c.lineTo(330, 160); c.lineTo(322, 170); c.lineTo(250, 170); c.fill(); c.fillStyle = night ? '#d8c6da' : '#ffffff'; c.fillRect(256, 148, 20, 12); c.fillRect(260, 141, 11, 8); c.fillStyle = '#e0313a'; c.fillRect(284, 152, 12, 8); c.fillStyle = '#ffcf24'; c.fillRect(298, 152, 12, 8); c.fillStyle = '#2f7de1'; c.fillRect(291, 145, 12, 7);   // a ship in the harbour
}
function dolphins(o, P, horizon, night, far) {
  const { c, s, W } = o, span = 760 * s;
  for (const [i, at] of [120, 176, 470].entries()) for (let x = wrap(at * s - far * 0.22, span) - 80 * s; x < W; x += span) {
    const t = o.calm ? 0.25 : (o.time * 0.32 + i * 0.09 + (i === 2 ? 0.45 : 0)) % 1, k = t / 0.5; if (k > 1.15) continue; const up = Math.sin(Math.min(1, k) * Math.PI) * 27, dx = k * 62;
    c.save(); c.translate(x + dx * s, horizon + 26 * s); c.scale(s, s); c.fillStyle = '#ffffff'; c.globalAlpha = 0.8; if (k < 0.16) for (const a of [-8, -2, 5]) dot(c, a, -2 - Math.abs(a) * 0.3, 2.4); if (k > 0.9) for (const a of [-7, 0, 7]) dot(c, a, -3 - (1.15 - k) * 14, 2.4); c.globalAlpha = 1;
    if (k <= 1) { c.beginPath(); c.rect(-60, -70, 120, 72); c.clip(); c.translate(0, -up + 8); c.rotate(-Math.cos(k * Math.PI) * 0.85); c.fillStyle = night ? '#6b7bb0' : '#4f7f9e'; c.beginPath(); c.moveTo(-21, 1); c.quadraticCurveTo(-6, -11, 9, -6); c.quadraticCurveTo(15, -4, 23, -1); c.quadraticCurveTo(14, 3, 8, 3); c.quadraticCurveTo(-6, 5, -21, 1); c.fill(); c.beginPath(); c.moveTo(-3, -7); c.lineTo(-7, -14); c.lineTo(4, -7); c.fill(); c.beginPath(); c.moveTo(-18, 1); c.lineTo(-30, -5); c.lineTo(-25, 1); c.lineTo(-29, 7); c.fill(); c.fillStyle = night ? '#b9c2e6' : '#dcecf2'; c.beginPath(); c.moveTo(16, 0); c.quadraticCurveTo(4, 3.500, -10, 2.4); c.quadraticCurveTo(2, 0, 16, 0); c.fill(); c.fillStyle = '#17112a'; dot(c, 12, -3, 1.1); }
    c.restore();
  }
}
function deer(c, P, night) { // spotted, and not shy at all
  const coat = night ? '#8d6070' : '#c98a4f', dark = night ? '#6f4a5c' : '#a56c3a';
  const one = (x, k, m, horns) => { c.save(); c.translate(x, 56); c.scale(k * m, k); c.strokeStyle = dark; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (const l of [-13, -8, 9, 14]) { c.moveTo(l, -18); c.lineTo(l + (l % 2 ? 1 : 0), -1.500); } c.stroke();
    c.fillStyle = coat; c.beginPath(); c.ellipse(0, -23, 18, 8.500, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(9, -26); c.lineTo(20, -43); c.lineTo(25, -39); c.lineTo(17, -20); c.fill(); c.beginPath(); c.ellipse(26, -42, 7, 4, 0.25, 0, 7); c.fill(); c.beginPath(); c.moveTo(20, -44); c.lineTo(13, -49); c.lineTo(20, -40); c.fill();
    c.fillStyle = '#fff7e6'; for (const [a, b] of [[-11, -26], [-5, -28], [1, -27], [7, -28], [-8, -22], [-1, -23], [6, -23]]) dot(c, a, b, 1.3); c.beginPath(); c.ellipse(-18, -23, 2.6, 4.5, 0.4, 0, 7); c.fill(); c.fillStyle = '#17112a'; dot(c, 27, -43.500, 1.1); dot(c, 32.5, -40.500, 1.2);
    if (horns) { c.strokeStyle = night ? '#c9b3c4' : '#7a5540'; c.lineWidth = 2; c.beginPath(); c.moveTo(22, -46); c.quadraticCurveTo(14, -54, 20, -62); c.moveTo(17.500, -53); c.lineTo(24, -58); c.moveTo(25, -46); c.quadraticCurveTo(24, -54, 31, -60); c.stroke(); } c.restore(); };
  one(30, 0.86, 1, true); one(84, 0.74, -1, false);
}
function boat(c, P, night) { // pulled up on the sand, with its outrigger and nets
  const hull = night ? '#2f66a8' : '#2f8fd8', low = night ? '#8f2f42' : '#e0313a'; c.strokeStyle = P.trunk; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(84, 58); c.lineTo(80, 4); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(80, 6); c.lineTo(150, 50); c.moveTo(80, 6); c.lineTo(20, 48); c.stroke();
  c.fillStyle = '#ffcf24'; c.beginPath(); c.moveTo(80, 5); c.lineTo(104, 13); c.lineTo(80, 20); c.fill(); c.fillStyle = hull; c.beginPath(); c.moveTo(4, 40); c.quadraticCurveTo(22, 52, 60, 54); c.lineTo(122, 54); c.quadraticCurveTo(152, 50, 169, 32); c.quadraticCurveTo(162, 76, 136, 86); c.lineTo(34, 86); c.quadraticCurveTo(12, 74, 4, 40); c.fill();
  c.save(); c.clip(); c.fillStyle = low; c.fillRect(0, 74, 172, 14); c.fillStyle = '#fff7e6'; c.fillRect(0, 69, 172, 4); c.restore(); c.fillStyle = '#fff7e6'; dot(c, 148, 56, 5); c.fillStyle = '#17112a'; dot(c, 149.500, 56, 2.4); c.fillStyle = '#fff7e6'; c.font = '800 13px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Kadal Rani', 82, 63);
  for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff8a65', '#ffcf24', '#1fa86a'][i % 3]; dot(c, 40 + i * 13, 50 - (i % 2) * 4, 7); } c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 7; i++) { c.moveTo(34 + i * 10, 42); c.lineTo(40 + i * 10, 56); c.moveTo(40 + i * 10, 42); c.lineTo(34 + i * 10, 56); } c.stroke();
  c.fillStyle = P.trunk; for (const x of [44, 116]) c.fillRect(x, 84, 14, 8);
}
