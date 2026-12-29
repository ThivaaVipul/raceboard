// Light and materials: what makes flat shapes look like things you could touch. Everything here is painted once into a picture and then
// stamped, or is a gradient that is made once, so a cheap phone keeps up. Sizes are in "tuk units"; the sun stands on the right.
import { dot } from './places.js';
import { BODY } from './trim.js';

// the same "chance" every time, so a road looks the same after a resize
export const dice = (n = 7) => () => (n = n * 16807 % 2147483647) / 2147483647;
export const TILE = 720;   // how long a piece of road is before it repeats
const sheet = (w, h) => { const o = document.createElement('canvas'); o.width = Math.max(1, Math.ceil(w)); o.height = Math.max(1, Math.ceil(h)); return o; };

let speck; // fine grain, for walls, roads and the page
export function grain() {
  if (speck) return speck; speck = sheet(128, 128); const c = speck.getContext('2d'), d = c.createImageData(128, 128), r = dice(99);
  for (let i = 0; i < d.data.length; i += 4) { const v = r(), up = v > 0.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = up ? 255 : 0; d.data[i + 3] = Math.abs(v - 0.5) ** 2 * 200; }
  c.putImageData(d, 0, 0); return speck;
}

export function pageGrain() { // the asphalt goes on under the words, too faint to be in their way
  const o = sheet(320, 320), c = o.getContext('2d'), r = dice(8);
  for (let i = 0; i < 5200; i++) { c.fillStyle = r() > 0.5 ? `rgba(255,244,230,${r() * 0.055})` : `rgba(4,2,12,${r() * 0.15})`; const z = 1 + r() * 2; c.fillRect(r() * 320, r() * 320, z * 1.5, z); }
  return `url(${o.toDataURL()})`;
}
// The speedometer: 0 to 120 words a minute, in a chrome ring under glass.
export function dial() {
  const at = (v, r) => { const a = (v * 2.25 - 225) * Math.PI / 180; return `${(36 + Math.cos(a) * r).toFixed(1)} ${(36 + Math.sin(a) * r).toFixed(1)}`; }; let ticks = '', words = '';
  for (let v = 0; v <= 120; v += 10) { const big = v % 20 === 0; ticks += `<path d="M${at(v, 29.5)}L${at(v, big ? 24.5 : 26.8)}" stroke="${v >= 100 ? '#ff5a4d' : '#fff7e6'}" stroke-width="${big ? 1.8 : 1}"/>`; if (v === 40 || v === 80) { const [x, y] = at(v, 19.5).split(' '); words += `<text x="${x}" y="${+y + 2.4}">${v}</text>`; } }
  return `<svg viewBox="0 0 72 72" aria-hidden="true"><defs><linearGradient id="ring" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#a9a4b8"/><stop offset=".52" stop-color="#5b556c"/><stop offset=".6" stop-color="#e9e6f1"/><stop offset="1" stop-color="#77718a"/></linearGradient><radialGradient id="face" cx=".5" cy=".36" r=".66"><stop offset="0" stop-color="#3a324a"/><stop offset="1" stop-color="#130e1c"/></radialGradient><linearGradient id="glass" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<circle cx="36" cy="36" r="36" fill="url(#ring)"/><circle cx="36" cy="36" r="32" fill="#0b0812"/><circle cx="36" cy="36" r="31" fill="url(#face)"/><path d="M${at(100, 30.4)}A30.4 30.4 0 0 1 ${at(120, 30.4)}" fill="none" stroke="#ff5a4d" stroke-width="1.6"/>${ticks}<g fill="#cfc3dc" font-size="6.5" font-family="Atkinson Hyperlegible" text-anchor="middle">${words}<text x="36" y="25.500">wpm</text></g>
<circle cx="36" cy="36" r="4" fill="url(#ring)"/><circle cx="36" cy="36" r="2.200" fill="#2b2338"/><path d="M7 32A29.500 29.500 0 0 1 63 26Q36 15 7 32z" fill="url(#glass)"/></svg><i></i>`;
}

// ---- sunlight on a finished picture: bright on the right, shade on the left and at the foot, an edge that catches the light
export function relight(o, k, night, left = false, even = false) { // left: the sun stands on the other side. even: for a piece that goes on and on, as bright on the left as on the right
  const c = o.getContext('2d'), { width: w, height: h } = o, warm = night ? '150,140,235' : '255,246,214', cold = night ? '8,4,32' : '44,20,72';
  const edge = (dx, dy, color, a) => { const e = sheet(w, h), q = e.getContext('2d'); q.drawImage(o, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(o, dx, dy); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, w, h); return [e, a]; };
  const rim = [edge((left ? 1.3 : -1.3) * k, 1.3 * k, `rgb(${warm})`, night ? 0.3 : 0.6), edge((left ? -1.6 : 1.6) * k, -0.4 * k, `rgb(${cold})`, 0.34)];
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop';
  let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(${warm},${night ? 0.04 : 0.16})`); g.addColorStop(0.45, `rgba(${cold},0)`); g.addColorStop(0.86, `rgba(${cold},.13)`); g.addColorStop(1, `rgba(${cold},.38)`); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (!even) { g = c.createLinearGradient(left ? w : 0, 0, left ? 0 : w, 0); g.addColorStop(0, `rgba(${cold},.24)`); g.addColorStop(0.5, `rgba(${cold},0)`); g.addColorStop(1, `rgba(${warm},${night ? 0.05 : 0.17})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  c.globalAlpha = 0.5; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, w, h);
  for (const [e, a] of rim) { c.globalAlpha = a; c.drawImage(e, 0, 0); }
  c.restore(); return o;
}

// ---- the road, `TILE` long: worn asphalt with everything a road collects. The dashes are part of it.
export function asphalt(c, P, night, h) {
  const r = dice(41), lane = [54, 74, 94, 114]; c.fillStyle = P.road; c.fillRect(0, 0, TILE + 2, h);
  let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, night ? 'rgba(150,120,190,.16)' : 'rgba(255,238,214,.2)'); g.addColorStop(0.5, night ? 'rgba(120,100,170,.05)' : 'rgba(255,238,220,.07)'); g.addColorStop(1, 'rgba(255,238,220,0)'); c.fillStyle = g; c.fillRect(0, 0, TILE, h);
  for (const y of lane) for (const [at, a] of [[-6, 0.13], [3, 0.1]]) { g = c.createLinearGradient(0, y + at - 6, 0, y + at + 6); g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(0.5, `rgba(10,6,20,${a})`); g.addColorStop(1, 'rgba(10,6,20,0)'); c.fillStyle = g; c.fillRect(0, y + at - 6, TILE, 12); }   // where the wheels go
  const wrap = f => { for (const x of [0, -TILE, TILE]) { c.save(); c.translate(x, 0); f(); c.restore(); } };
  for (const [x, y, w, d] of [[96, 58, 86, 22], [430, 22, 120, 17], [610, 90, 74, 20]]) wrap(() => { // old repairs, sealed with tar
    c.beginPath(); c.moveTo(x + d * 0.4, y); c.lineTo(x + w + d * 0.4, y + 1); c.lineTo(x + w, y + d); c.lineTo(x, y + d - 1); c.closePath(); c.fillStyle = 'rgba(12,8,24,.17)'; c.fill(); c.strokeStyle = 'rgba(8,4,16,.3)'; c.lineWidth = 1.3; c.stroke();
  });
  for (let i = 0; i < 5200; i++) { const y = h * r() ** 0.8, near = 0.5 + y / h, bright = r() > 0.46; c.fillStyle = bright ? `rgba(255,244,230,${0.05 + r() * 0.13})` : `rgba(6,3,14,${0.08 + r() * 0.2})`; const z = (0.4 + r() * 0.75) * near; c.fillRect(r() * TILE, y, z * 1.7, z); }
  for (let i = 0; i < 7; i++) { // cracks
    let x = i * 103 + r() * 60, y = 14 + r() * (h - 34); const p = [[x, y]]; for (let n = 0; n < 11; n++) p.push([x += 3 + r() * 8, y += (r() - 0.5) * 6]);
    for (const [dy, color] of [[0.8, 'rgba(255,240,225,.13)'], [0, 'rgba(5,2,12,.42)']]) wrap(() => { c.strokeStyle = color; c.lineWidth = 0.8; c.lineJoin = 'round'; c.beginPath(); p.forEach(([a, b], n) => n ? c.lineTo(a, b + dy) : c.moveTo(a, b + dy)); c.moveTo(...p[5]); c.lineTo(p[5][0] + 7, p[5][1] + 8); c.stroke(); });
  }
  for (const [x, y, z] of [[210, 96, 15], [540, 72, 11], [330, 112, 9]]) { c.save(); c.translate(x, y); c.scale(1, 0.24); g = c.createRadialGradient(0, 0, 0, 0, 0, z); g.addColorStop(0, 'rgba(4,2,12,.4)'); g.addColorStop(0.7, 'rgba(4,2,12,.2)'); g.addColorStop(1, 'rgba(4,2,12,0)'); c.fillStyle = g; dot(c, 0, 0, z); c.restore(); }   // oil
  c.save(); c.translate(372, 62); c.scale(1, 0.27); c.fillStyle = 'rgba(8,4,18,.55)'; dot(c, 0, 1.5, 15.5); c.fillStyle = night ? '#4a4560' : '#6d6878'; dot(c, 0, 0, 13.6); c.strokeStyle = 'rgba(10,6,20,.45)'; c.lineWidth = 1.6; c.beginPath(); for (let i = -9; i <= 9; i += 4.5) { c.moveTo(-9, i); c.lineTo(9, i); } c.stroke(); c.restore();   // a manhole
  for (const yy of [36, 78]) for (let x = -90; x < TILE + 90; x += 90) { // lane marks, painted a few years ago
    const at = x - yy % 90; c.fillStyle = P.dash; c.globalAlpha = night ? 0.62 : 0.84; c.beginPath(); c.moveTo(at + 4, yy); c.lineTo(at + 46, yy); c.lineTo(at + 42, yy + 4); c.lineTo(at, yy + 4); c.fill();
  }
  c.globalAlpha = 1; const w = dice(5); for (const yy of [36, 78]) for (let i = 0; i < 420; i++) { c.fillStyle = P.road; c.globalAlpha = 0.35 + w() * 0.5; const z = 0.5 + w() * 1.5; c.fillRect(w() * TILE, yy + w() * 4, z * 2, z * 0.7); } c.globalAlpha = 1;
  g = c.createLinearGradient(0, 0, 0, 15); g.addColorStop(0, 'rgba(10,5,24,.5)'); g.addColorStop(0.3, 'rgba(10,5,24,.18)'); g.addColorStop(1, 'rgba(10,5,24,0)'); c.fillStyle = g; c.fillRect(0, 0, TILE, 15);   // the kerb throws a shadow
  for (let i = 0; i < 900; i++) { c.fillStyle = P.path; c.globalAlpha = 0.1 + r() * 0.3; const y = 1 + 11 * r() ** 2; c.fillRect(r() * TILE, y, 1.4, 0.8); } c.globalAlpha = 1;   // and sand blows off the pavement
}
// the same road at speed: smeared along the way you drive
export function smear(o, k) {
  const out = sheet(o.width, o.height), c = out.getContext('2d', { alpha: false }), n = 14, step = 5 * k;
  for (let i = 0; i < n; i++) { c.globalAlpha = 1 / (i + 1); const x = -i * step; c.drawImage(o, x, 0); c.drawImage(o, x + o.width, 0); } return out;
}
export function kerb(c, P, snow) { // black and white blocks, as in every town
  const n = 24, w = TILE / n, r = dice(17);
  for (let i = 0; i < n; i++) { c.fillStyle = i % 2 && !snow ? '#3b3742' : P.kerb; c.fillRect(i * w, 0, w, 7); c.fillStyle = i % 2 && !snow ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.55)'; c.fillRect(i * w, 0, w, 1.4); c.fillStyle = 'rgba(20,8,40,.28)'; c.fillRect(i * w, 2.6, w, 4.4); c.fillRect(i * w, 0, 0.7, 7); }
  for (let i = 0; i < 260; i++) { c.fillStyle = r() > 0.5 ? 'rgba(90,60,40,.28)' : 'rgba(20,10,30,.25)'; c.fillRect(r() * TILE, 7 * r() ** 0.5, 1 + r() * 2.4, 0.7 + r()); }
}
export function paving(c, P, snow) { // slabs with sand in the joints
  c.fillStyle = P.path; c.fillRect(0, 0, TILE, 14); const r = dice(23); if (!snow) for (let i = 0; i < 30; i++) for (let j = 0; j < 2; j++) { c.fillStyle = r() > 0.5 ? `rgba(255,250,235,${r() * 0.16})` : `rgba(70,30,40,${r() * 0.12})`; const x = i * 24 + (j ? 9 : 0); c.beginPath(); c.moveTo(x + 5, j * 7); c.lineTo(x + 29, j * 7); c.lineTo(x + 24, j * 7 + 7); c.lineTo(x, j * 7 + 7); c.fill(); }
  if (!snow) { c.strokeStyle = 'rgba(70,35,45,.26)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, 7); c.lineTo(TILE, 7); for (let i = 0; i < 30; i++) { c.moveTo(i * 24 + 5, 0); c.lineTo(i * 24, 7); c.moveTo(i * 24 + 14, 7); c.lineTo(i * 24 + 9, 14); } c.stroke(); }
  const g = c.createLinearGradient(0, 0, 0, 14); g.addColorStop(0, 'rgba(50,20,60,.34)'); g.addColorStop(0.5, 'rgba(50,20,60,.05)'); g.addColorStop(1, 'rgba(255,250,235,.14)'); c.fillStyle = g; c.fillRect(0, 0, TILE, 14);
}

// ---- the sky
export function cloud(c, P, night, n, tints) { // 190 by 80: many soft balls, lit from the right, flat and grey below
  const r = dice(31 + n * 7), puffs = Array.from({ length: 26 }, (_, i) => { const x = 28 + r() * 134, high = Math.sin((x - 20) / 150 * Math.PI) * (26 + n * 7); return [x, 58 - r() * high, 9 + r() * 11 + high * 0.22]; }).sort((a, b) => a[1] - b[1]);
  const [lit, mid, low] = tints || (night ? ['rgba(214,150,190,', 'rgba(120,76,140,', 'rgba(64,40,96,'] : P.rain ? ['rgba(226,233,238,', 'rgba(170,186,198,', 'rgba(116,136,152,'] : ['rgba(255,255,255,', 'rgba(246,250,253,', 'rgba(178,206,224,']);
  for (const [x, y, z] of puffs) { const g = c.createRadialGradient(x + z * 0.35, y - z * 0.4, z * 0.1, x, y, z); g.addColorStop(0, lit + '.95)'); g.addColorStop(0.5, mid + '.7)'); g.addColorStop(0.82, low + '.26)'); g.addColorStop(1, low + '0)'); c.fillStyle = g; dot(c, x, y, z); }
  c.globalCompositeOperation = 'destination-out'; const g = c.createLinearGradient(0, 56, 0, 78); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 56, 190, 24); c.globalCompositeOperation = 'source-over';
}
export function sun(c, P, night) { // 300 by 300, the light around it included
  const soft = (r, stops) => { const g = c.createRadialGradient(150, 150, 0, 150, 150, r); for (const [at, color] of stops) g.addColorStop(at, color); c.fillStyle = g; dot(c, 150, 150, r); };
  if (night) {
    soft(150, [[0, 'rgba(255,226,190,.5)'], [0.25, 'rgba(255,190,190,.2)'], [1, 'rgba(255,190,190,0)']]); c.fillStyle = P.sun; dot(c, 150, 150, 24); const r = dice(12);
    c.save(); c.beginPath(); c.arc(150, 150, 24, 0, 7); c.clip(); for (let i = 0; i < 15; i++) { c.fillStyle = `rgba(150,110,120,${0.08 + r() * 0.16})`; dot(c, 128 + r() * 44, 128 + r() * 44, 1.5 + r() * 6); } const g = c.createLinearGradient(126, 0, 176, 0); g.addColorStop(0, 'rgba(50,20,80,.42)'); g.addColorStop(0.7, 'rgba(50,20,80,0)'); c.fillStyle = g; c.fillRect(120, 120, 60, 60); c.restore(); return;
  }
  if (P.rain) return soft(120, [[0, 'rgba(255,255,248,.8)'], [0.2, 'rgba(255,255,248,.4)'], [1, 'rgba(255,255,248,0)']]);
  soft(150, [[0, 'rgba(255,250,214,.85)'], [0.18, 'rgba(255,238,170,.42)'], [0.5, 'rgba(255,232,170,.14)'], [1, 'rgba(255,232,170,0)']]); soft(30, [[0, '#fffef2'], [0.72, '#fff6c9'], [1, 'rgba(255,243,184,0)']]);
}

// ---- a tuk: painted metal, rubber, glass and cloth. Gradients are kept for each canvas they were made on.
const kept = new WeakMap(), HUES = { red: ['#ff6a62', '#dc2a34', '#8f1226'], yellow: ['#ffe679', '#fdbf12', '#c17a00'], green: ['#56d79a', '#169a5e', '#075a3a'], blue: ['#6fb1ff', '#2470d6', '#123f86'], pink: ['#ff9cc6', '#e84e90', '#97265f'] };
export function skin(c, color) {
  let all = kept.get(c); if (!all) kept.set(c, all = {}); if (all[color]) return all[color];
  const line = (x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [at, v] of stops) g.addColorStop(at, v); return g; }, ball = (x, y, r0, x1, y1, r, ...stops) => { const g = c.createRadialGradient(x, y, r0, x1, y1, r); for (const [at, v] of stops) g.addColorStop(at, v); return g; };
  const [hi, mid, low] = HUES[color];
  return all[color] = {
    body: line(0, -43, 0, -9, [0, hi], [0.2, mid], [0.62, mid], [1, low]),
    gloss: line(0, -43, 0, -9, [0, 'rgba(255,255,255,.62)'], [0.1, 'rgba(255,255,255,.2)'], [0.3, 'rgba(255,255,255,.04)'], [0.5, 'rgba(255,255,255,.17)'], [0.54, 'rgba(20,0,40,.1)'], [1, 'rgba(20,0,40,.36)']),
    nose: line(22, 0, 62, 0, [0, 'rgba(20,0,40,.2)'], [0.45, 'rgba(255,255,255,0)'], [0.72, 'rgba(255,255,255,.3)'], [1, 'rgba(20,0,40,.22)']),
    sill: line(0, -17, 0, -9, [0, low], [1, 'rgba(20,6,30,1)']),
    roof: line(0, -90, 0, -76, [0, hi], [0.5, mid], [1, low]),
    cloth: line(-58, -60, -40, -56, [0, '#17121f'], [0.35, '#4a4157'], [0.6, '#2a2433'], [1, '#17121f']),
    top: line(0, -89, 0, -74, [0, '#6a6078'], [0.35, '#3a3345'], [1, '#17121f']),
    inside: line(0, -80, 0, -36, [0, '#120d1a'], [0.6, '#2c2438'], [1, '#1a1424']),
    glass: line(14, -78, 40, -46, [0, 'rgba(226,250,255,.62)'], [0.42, 'rgba(160,220,232,.3)'], [0.46, 'rgba(255,255,255,.6)'], [0.58, 'rgba(255,255,255,.5)'], [0.62, 'rgba(150,212,226,.28)'], [1, 'rgba(120,190,210,.36)']),
    shade: ball(0, 0, 4, 0, 0, 66, [0, 'rgba(6,2,16,.62)'], [0.55, 'rgba(6,2,16,.44)'], [0.85, 'rgba(6,2,16,.12)'], [1, 'rgba(6,2,16,0)']),
    tyre: ball(-2, -3, 2, 0, 0, 12.4, [0, '#2a2433'], [0.7, '#262030'], [0.8, '#4b4358'], [0.88, '#1c1626'], [1, '#0c0814']),
    rim: line(-5, -6, 5, 6, [0, '#ffffff'], [0.4, '#b9b5c6'], [0.6, '#8b869c'], [1, '#dedbe8']),
    chrome: line(0, -3, 0, 3, [0, '#ffffff'], [0.4, '#c9c6d6'], [0.52, '#6d687e'], [1, '#d6d3e2']),
    lamp: ball(-1.4, -1.6, 0, 0, 0, 5.4, [0, '#ffffff'], [0.4, '#fff7cf'], [0.8, '#ffd978'], [1, '#c79636']),
    face: ball(4, -67, 1, 1, -64, 10, [0, '#b8744f'], [0.6, '#975a3b'], [1, '#6f3d28']),
    seat: line(-44, -52, -22, -36, [0, '#a0664c'], [0.5, '#7a4a3a'], [1, '#4b2a24']),
    cream: line(-12, -56, 10, -36, [0, '#d9cdb4'], [0.5, '#fff7e6'], [1, '#e8dcc4']), teal: line(-12, -56, 10, -36, [0, '#6fb0ab'], [0.5, '#a6ded8'], [1, '#7fbdb7']),
  };
}
export function wheel(c, S, x, y, spin, fast) {
  c.save(); c.translate(x, y); c.fillStyle = S.tyre; dot(c, 0, 0, 12.2); c.fillStyle = '#120d1a'; dot(c, 0, 0, 7.4); c.fillStyle = S.rim; dot(c, 0, 0, 6.7);
  c.fillStyle = 'rgba(24,16,36,.8)'; if (fast < 1) { const a = c.globalAlpha; c.globalAlpha = a * (1 - fast * 0.75); c.save(); c.rotate(spin); for (let i = 0; i < 5; i++) { c.rotate(Math.PI * 0.4); c.beginPath(); c.ellipse(0, -4.3, 1.25, 1.5, 0, 0, 7); c.fill(); } c.restore(); c.globalAlpha = a; }
  if (fast > 0.1) { c.strokeStyle = `rgba(24,16,36,${0.4 * fast})`; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, 4.3, 0, 7); c.stroke(); }
  c.fillStyle = '#5b556c'; dot(c, 0, 0, 2.3); c.fillStyle = '#efedf6'; dot(c, -0.4, -0.5, 1.5);
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, 10.8, -2.5, -0.9); c.stroke(); c.restore();
}
export function shine(c, S) { c.fillStyle = S.gloss; c.fill(BODY); c.save(); c.clip(BODY); c.fillStyle = S.nose; c.fillRect(20, -44, 44, 36); c.restore(); }
// The world runs over the paint as you pass it. `at` is how far you have gone.
export function streak(c, at) {
  const x = 90 - at % 230; if (x < -90) return; c.save(); c.clip(BODY); c.fillStyle = 'rgba(255,255,255,.15)'; for (const [d, w] of [[0, 13], [19, 4]]) { c.beginPath(); c.moveTo(x + d + 14, -44); c.lineTo(x + d + 14 + w, -44); c.lineTo(x + d + w, -8); c.lineTo(x + d, -8); c.fill(); } c.restore();
}
