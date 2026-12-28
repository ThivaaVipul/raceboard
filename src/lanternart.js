// The lanterns, drawn: bamboo sticks, paper, tails and the light inside. Every shape is a list of sticks and pieces of paper around 0, 0,
// about 46 to every side, so the same drawing serves the workshop, the yard, the cards and the buttons. In tuk units, up is minus.
import { wrinkles, SECOND } from './lantern.js';

// colour of the paper, its shadow, and how it glows: the heart, the middle, the edge
export const PAPER = [['#e5303c', '#b3182c', '#ffe9a8', '#ff6a3d', '#d9202e'], ['#ffc41f', '#e39a0a', '#fffbdc', '#ffd84a', '#f59f12'], ['#2fae62', '#157845', '#f4ffd0', '#5fe588', '#159150'], ['#2f7de1', '#1b53a8', '#e6fbff', '#58b4ff', '#1f5fd6'], ['#f0609e', '#c43878', '#fff0d8', '#ff8dc0', '#e2458a'], ['#fff3dc', '#e2cda6', '#ffffff', '#fff0bd', '#ffcf7a']];
export const GLOW = ['255,104,60', '255,204,90', '104,232,140', '96,176,255', '255,130,190', '255,232,180'];
const TAU = Math.PI * 2, polar = (r, a, x = 0, y = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r], ring = (r, x = 0, y = 0, n = 18, k = 1) => Array.from({ length: n }, (_, i) => polar(r, i / n * TAU, x, y)).map(([a, b]) => [a, y + (b - y) * k]), flip = p => p.map(([x, y]) => [-x, y]);
function smooth(p, closed = true, fine = 5) { // a soft line through these points
  const n = p.length, out = [], at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < fine; j++) { const t = j / fine, q = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); out.push([q(0), q(1)]); } } if (!closed) out.push(p[n - 1]); return out;
}
function side(p, nx, ny, d) { // the part of a shape on one side of a line
  const f = ([x, y]) => x * nx + y * ny - d, out = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = f(a), v = f(b); if (u >= 0) out.push(a); if (u >= 0 !== v >= 0) { const t = u / (u - v); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return out;
}
const slices = (p, nx, ny, cuts, tones = [0, 1]) => [-1e4, ...cuts, 1e4].slice(0, -1).map((d, i, all) => ({ t: tones[i % tones.length], p: side(side(p, nx, ny, d), -nx, -ny, -(all[i + 1] ?? 1e4)) }));
const petal = (a, long, wide, y0 = 30) => { const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [u * c - v * s, y0 + u * s + v * c]; return smooth([at(0, 0), at(long * 0.3, wide * 0.8), at(long * 0.62, wide), at(long * 0.88, wide * 0.42), at(long, 0), at(long * 0.88, -wide * 0.42), at(long * 0.62, -wide), at(long * 0.3, -wide * 0.8)], true, 3); };
const loop = p => [...p, p[0]], half = (p, a, b) => { const n = p.length, out = []; for (let i = a; ; i = (i + 1) % n) { out.push(p[i % n]); if (i % n === b % n) return out; } }, halves = (p, n = 2) => Array.from({ length: n }, (_, i) => half(p, Math.round(i * p.length / n) % p.length, Math.round((i + 1) * p.length / n) % p.length));

// paper: { t: 0 the colour, 1 the same in the shade, 2 the second colour, p: its corners }, from the back to the front. sticks: lines that
// were straight once. tails: [x, y, how long, how wide]. eye: [x, y] of an eye. low: where the light goes in
const BUILD = {
  star() {
    const O = i => polar(48, (i * 72 - 90) / 180 * Math.PI), I = i => polar(20, (i * 72 - 54) / 180 * Math.PI), paper = []; for (let i = 0; i < 5; i++) { const a = I(i + 4), b = I(i), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; paper.push({ t: 1, p: [O(i), m, a] }, { t: 0, p: [O(i), b, m] }); }
    paper.push({ t: 2, p: [0, 1, 2, 3, 4].map(I) }); return { paper, sticks: [0, 1, 2, 3, 4].map(i => [I(i + 4), O(i), I(i)]), tails: [[O(3)[0], O(3)[1] - 2, 38, 8], [I(2)[0], I(2)[1] - 2, 50, 9], [O(2)[0], O(2)[1] - 2, 38, 8]] };
  },
  eight() {
    const P = [[-18, -44], [18, -44], [44, -18], [44, 18], [18, 44], [-18, 44], [-44, 18], [-44, -18]], S = [[-21, -21], [21, -21], [21, 21], [-21, 21]], paper = []; for (let i = 0; i < 4; i++) { const a = P[i * 2], b = P[i * 2 + 1], n = P[(i * 2 + 2) % 8]; paper.push({ t: 0, p: [a, b, S[(i + 1) % 4], S[i]] }, { t: 1, p: [b, n, S[(i + 1) % 4]] }); }
    paper.push({ t: 2, p: S }); return { paper, sticks: [...[0, 2, 4, 6].map(i => [P[i], P[i + 1], P[(i + 2) % 8]]), [S[0], S[1], S[2]], [S[2], S[3], S[0]]], tails: [[-44, 16, 40, 8], [44, 16, 40, 8], [-17, 42, 40, 9], [17, 42, 40, 9]] };
  },
  lotus() {
    const r = d => (d - 90) / 180 * Math.PI, back = [-74, 74, -49, 49, -24, 24].map((d, i) => petal(r(d), [56, 56, 66, 66, 72, 72][i], 13)), front = [petal(r(-40), 47, 12), petal(r(40), 47, 12), petal(r(0), 64, 15)], leaf = [[0, 27], [-20, 31], [-44, 26], [-50, 20], [-46, 34], [-24, 43], [0, 37]];
    return { paper: [...back.map((p, i) => ({ t: i > 3 ? 0 : 1, p })), ...front.map((p, i) => ({ t: i === 2 ? 0 : 1, p })), { t: 2, p: smooth(leaf, true, 3) }, { t: 2, p: smooth(flip(leaf), true, 3) }], sticks: [back[2], back[3], back[4], back[5], front[2], front[0], front[1]].map(loop), tails: [[-30, 38, 34, 6], [-10, 37, 44, 6], [10, 37, 44, 6], [30, 38, 34, 6]] };
  },
  fish() {
    const body = smooth([[-48, 1], [-36, -14], [-16, -24], [8, -20], [26, -8], [32, 0], [26, 9], [8, 20], [-16, 24], [-36, 15]], true, 4), tail = [[27, 0], [40, -13], [52, -24], [46, -2], [52, 24], [40, 13]], top = [[-20, -22], [-6, -39], [12, -40], [8, -19]], low = [[-12, 22], [-2, 37], [10, 35], [8, 19]];
    return { paper: [{ t: 2, p: tail }, { t: 2, p: top }, { t: 2, p: low }, ...slices(body, 1, 0, [-23, -8, 7, 20], [1, 0])], sticks: [half(body, 0, 20), loop(half(body, 20, 0)).slice(0, -1), [[27, 0], [40, -13], [52, -24], [46, -2]], [[46, -2], [52, 24], [40, 13], [27, 0]], top, low], tails: [[-24, 22, 36, 7], [2, 36, 32, 7], [22, 10, 42, 7]], eye: [-34, -4] };
  },
  moon() {
    const a = 49.2 / 180 * Math.PI, b = 72.1 / 180 * Math.PI, out = Array.from({ length: 23 }, (_, i) => polar(46, -a - i / 22 * (TAU - 2 * a))), R = 36.6, inn = Array.from({ length: 19 }, (_, i) => polar(R, b + i / 18 * (TAU - 2 * b), 18.8, 0)), face = [...out, ...inn], star = Array.from({ length: 10 }, (_, i) => polar(i % 2 ? 7.4 : 17, (i * 36 - 90) / 180 * Math.PI, 23, 2));
    return { paper: [...slices(face, 0, 1, [-26, -9, 9, 26], [1, 0]), { t: 2, p: star }], sticks: [out.slice(0, 12), out.slice(11), inn, loop(star.slice(0, 6)).slice(0, -1), [...star.slice(5), star[0]]], tails: [[-24, 36, 36, 7], [-4, 44, 40, 8], [16, 41, 34, 7]], hang: [23, -15] };
  },
  butterfly() {
    const up = smooth([[-3, -6], [-12, -28], [-30, -43], [-48, -36], [-49, -16], [-34, 0], [-14, 4]], true, 4), low = smooth([[-3, 2], [-16, 3], [-36, 8], [-42, 24], [-32, 38], [-18, 34], [-7, 20]], true, 4), body = ring(1, 0, 0, 14).map(([x, y]) => [x * 5, y * 25 - 1]), both = p => [p, flip(p)];
    return { paper: [...both(low).map(p => ({ t: 1, p })), ...both(up).map(p => ({ t: 0, p })), ...both(ring(8, -33, -22, 12)).map(p => ({ t: 2, p })), ...both(ring(5.4, -18, -14, 10)).map(p => ({ t: 2, p })), ...both(ring(6, -27, 23, 10)).map(p => ({ t: 2, p })), { t: 2, p: body }], sticks: [...both(loop(up)), ...both(loop(low)), [[-1, -23], [-5, -34], [-13, -40]], [[1, -23], [5, -34], [13, -40]]], tails: [[-26, 36, 40, 7], [26, 36, 40, 7]] };
  },
  elephant() {
    const body = smooth([[-20, -10], [-8, -26], [14, -30], [36, -22], [46, -2], [44, 16], [24, 20], [0, 20], [-18, 12]], true, 4), head = smooth([[-24, -36], [-10, -28], [-8, -10], [-18, 6], [-34, 6], [-42, -10], [-38, -28]], true, 4), trunk = smooth([[-40, -18], [-46, -4], [-46, 14], [-51, 24], [-55, 27], [-51, 33], [-42, 29], [-37, 16], [-35, 2], [-30, -4]], true, 3), ear = smooth([[-20, -30], [-4, -32], [6, -18], [2, 0], [-10, 4], [-18, -8]], true, 4), leg = x => [[x, 12], [x + 13, 12], [x + 12, 42], [x + 1, 42]];
    return { paper: [{ t: 1, p: leg(-6) }, { t: 1, p: leg(18) }, { t: 0, p: leg(-16) }, { t: 0, p: leg(30) }, ...slices(body, 1, 0, [16], [0, 1]), { t: 2, p: [[4, -29], [30, -26], [34, 3], [6, 3]] }, { t: 1, p: trunk }, { t: 0, p: head }, { t: 1, p: ear }], sticks: [...halves(body), loop(head), loop(ear), trunk, [[-15, 14], [-15, 42], [-4, 42], [-3, 14]], [[31, 14], [31, 42], [42, 42], [43, 14]]], tails: [[-10, 41, 26, 7], [12, 20, 40, 7], [36, 41, 26, 7]], eye: [-31, -15] };
  },
  tuk() {
    const roof = smooth([[-46, -26], [-46, -36], [-38, -42], [0, -44], [22, -42], [32, -32], [36, -26]], false, 3), wheel = x => ring(11, x, 29, 14), nose = smooth([[20, 4], [42, 3], [50, 10], [52, 24]], false, 3);
    return { paper: [{ t: 0, p: [[-44, -26], [-14, -26], [-14, 5], [-44, 5]] }, { t: 2, p: [[-38, -21], [-20, -21], [-20, -4], [-38, -4]] }, { t: 0, p: [[-46, 5], [-12, 5], [-12, 27], [-46, 27]] }, { t: 1, p: [[-12, 5], [20, 5], [20, 27], [-12, 27]] }, { t: 2, p: [[20, -26], [33, -26], [43, 3], [20, 4]] }, { t: 0, p: [...nose, [52, 27], [20, 27]] }, { t: 1, p: roof }, { t: 2, p: ring(5, 44, 12, 12) }, { t: 1, p: wheel(-28) }, { t: 1, p: wheel(34) }, { t: 2, p: ring(4.600, -28, 29, 10) }, { t: 2, p: ring(4.600, 34, 29, 10) }], sticks: [roof, [[33, -26], [43, 3], [51, 12], [52, 27]], [[52, 27], [3, 27], [-46, 27], [-46, 4]], [[-46, 4], [-44, -26]], [[-14, -26], [-14, 5], [20, 5], [20, -26]], loop(wheel(-28)), loop(wheel(34))], tails: [[-28, 39, 30, 7], [3, 27, 44, 8], [34, 39, 30, 7]] };
  },
};
const area = p => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) / 2), middle = p => { let a = 0, x = 0, y = 0; p.forEach(([u, v], i) => { const [q, w] = p[(i + 1) % p.length], k = u * w - q * v; a += k; x += (u + q) * k; y += (v + w) * k; }); return [x / a / 3, y / a / 3]; }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const built = {};
export function parts(id) { // the shape, with all that can be worked out once
  if (built[id]) return built[id]; const b = BUILD[id](); b.paper = b.paper.filter(x => x.p.length > 2).map(x => ({ ...x, area: area(x.p), mid: middle(x.p) })); b.order = [...b.paper.keys()].sort((i, j) => (b.paper[i].t === 2) - (b.paper[j].t === 2) || i - j); b.main = b.paper.filter(x => x.t < 2).length;
  b.sticks = b.sticks.flatMap(p => { let all = 0; for (let i = 1; i < p.length; i++) all += dist(p[i], p[i - 1]); const n = Math.ceil(all / 98); if (n < 2) return [p]; const out = [[p[0]]]; let at = 0; for (let i = 1; i < p.length; i++) { at += dist(p[i], p[i - 1]); out.at(-1).push(p[i]); if (at >= all * out.length / n && i < p.length - 1) out.push([p[i]]); } return out; });   // nobody bends a stick as long as himself
  b.sticks = b.sticks.map(p => { const long = [], turn = []; let last = null; for (let i = 1; i < p.length; i++) { const a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]); long.push(dist(p[i], p[i - 1])); turn.push(last == null ? 0 : Math.atan2(Math.sin(a - last), Math.cos(a - last))); last = a; } const open = dist(p[0], p.at(-1)) > 6, a0 = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]); return { p, long, turn, a0, lay: open ? Math.atan2(p.at(-1)[1] - p[0][1], p.at(-1)[0] - p[0][0]) : a0 }; });
  b.knots = []; for (const s of b.sticks) for (const q of [s.p[0], ...s.p.slice(1, -1).filter((_, i) => Math.abs(s.turn[i + 1]) > 0.6), s.p.at(-1)]) if (!b.knots.some(k => dist(k, q) < 5)) b.knots.push(q);
  b.top = Math.min(...b.paper.flatMap(x => x.p.map(q => q[1]))); b.left = Math.min(...b.paper.flatMap(x => x.p.map(q => q[0]))); b.right = Math.max(...b.paper.flatMap(x => x.p.map(q => q[0]))); b.peaks = [...b.paper.flatMap(x => x.p).filter(q => q[1] < -14)];
  const big = b.paper.map((x, i) => [i, x.area]).filter(x => x[1] > 110).sort((x, y) => y[1] - x[1]).map(x => x[0]); b.creased = Array.from({ length: 6 }, (_, i) => big[(i * 3 + 1) % big.length]); b.wide = big; const hold = [b.left * 0.62, b.right * 0.62].map(x => b.peaks.reduce((a, q) => Math.abs(q[0] - x) * 1.4 + q[1] * 0.5 < Math.abs(a[0] - x) * 1.4 + a[1] * 0.5 ? q : a)); b.hold = id === 'star' ? [[0, b.top]] : hold; return built[id] = b;
}

// ---- pieces
const trace = (c, p, shut = true) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (shut) c.closePath(); };
export function bent(s, u) { // a stick on its way from straight to its shape: the same length all the time
  let a = s.lay + (s.a0 - s.lay) * u, [x, y] = s.p[0]; const out = [[x, y]]; s.long.forEach((l, i) => { a += s.turn[i] * u; x += Math.cos(a) * l; y += Math.sin(a) * l; out.push([x, y]); }); if (u >= 1) return s.p; return out;
}
export function stick(c, p, w = 2.6) { c.lineCap = c.lineJoin = 'round'; for (const [color, k, dy] of [['#6b4420', 1, 0.5], ['#d9ae66', 0.78, 0], ['#ffe6ae', 0.26, -0.5]]) { c.strokeStyle = color; c.lineWidth = w * k; c.save(); c.translate(0, dy); trace(c, p, false); c.stroke(); c.restore(); } c.fillStyle = '#9c7338'; for (let i = 3; i < p.length - 1; i += 5) { c.beginPath(); c.arc(p[i][0], p[i][1], w * 0.42, 0, 7); c.fill(); } }
export function knot(c, [x, y], big) { // big: until the paper goes over it
  if (!big) { c.fillStyle = '#f6e3b8'; c.beginPath(); c.arc(x, y, 1.9, 0, 7); c.fill(); return; } c.strokeStyle = '#fff7e6'; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 0.8 + 0.4; c.moveTo(x - Math.cos(a) * 3.2, y - Math.sin(a) * 3.2); c.lineTo(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2); } c.stroke(); }
export const inks = (hue, t) => PAPER[t === 2 ? SECOND[hue] : hue];
export function sheet(c, x, hue, lit, heart = [0, 4]) { // one piece of paper. lit: with the candle behind it
  const ink = inks(hue, x.t), ys = x.p.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys); trace(c, x.p); let g;
  if (lit) { g = c.createRadialGradient(heart[0], heart[1], 1, heart[0], heart[1], 58); g.addColorStop(0, ink[2]); g.addColorStop(x.t === 1 ? 0.3 : 0.42, ink[3]); g.addColorStop(1, ink[4]); } else { g = c.createLinearGradient(0, y0, 0, y1 + 1); const [a, b] = x.t === 1 ? [ink[1], ink[1]] : [ink[0], ink[0]]; g.addColorStop(0, a); g.addColorStop(1, b); }
  c.fillStyle = g; c.fill(); c.save(); c.clip(); if (!lit) { g = c.createLinearGradient(-40, -40, 40, 44); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,6,40,.22)'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); }
  c.strokeStyle = lit ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.12)'; c.lineWidth = 0.5; c.beginPath(); for (let v = y0 - 40; v < y1 + 40; v += 3.4) { c.moveTo(-60, v); c.lineTo(60, v + 10); } c.stroke(); c.restore(); trace(c, x.p); c.strokeStyle = lit ? 'rgba(70,16,20,.45)' : 'rgba(50,10,30,.34)'; c.lineWidth = 0.9; c.lineJoin = 'round'; c.stroke();
}
export function wrinkle(c, x, n, lit) { // a crease in the paper: a dark line with a light one beside it, in a bend that is never the same
  const [mx, my] = x.mid, r = Math.min(13, Math.sqrt(x.area) * 0.42), a = n * 2.1 + 0.5; c.save(); trace(c, x.p); c.clip(); c.translate(mx + Math.cos(n * 3.3) * r * 0.3, my + Math.sin(n * 5.1) * r * 0.3); c.rotate(a); c.lineCap = c.lineJoin = 'round';
  for (const [color, w, dy] of [[lit ? 'rgba(90,10,20,.62)' : 'rgba(40,4,30,.55)', 1.5, 0], [lit ? 'rgba(255,250,220,.8)' : 'rgba(255,255,255,.72)', 0.9, 1.3]]) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(-r, dy); c.lineTo(-r * 0.42, -r * 0.26 + dy); c.lineTo(r * 0.08, r * 0.2 + dy); c.lineTo(r * 0.5, -r * 0.16 + dy); c.lineTo(r, r * 0.12 + dy); c.moveTo(-r * 0.42, -r * 0.26 + dy); c.lineTo(-r * 0.6, -r * 0.8 + dy); c.moveTo(r * 0.08, r * 0.2 + dy); c.lineTo(r * 0.26, r * 0.78 + dy); c.stroke(); } c.restore();
}
export function flower(c, x, lit, k = 1) { // cut out of the paper, so the light comes through: the extra pattern of a clean lantern
  if (k <= 0) return; const r = Math.min(10, Math.sqrt(x.area) * 0.27) * k, [mx, my] = x.mid; c.save(); trace(c, x.p); c.clip(); c.fillStyle = lit ? '#fffbe2' : x.t === 2 ? '#8c1f57' : '#ffe9a0'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; c.beginPath(); c.ellipse(mx + Math.cos(a) * r * 0.62, my + Math.sin(a) * r * 0.62, r * 0.36, r * 0.2, a, 0, 7); c.fill(); } c.beginPath(); c.arc(mx, my, r * 0.17, 0, 7); c.fill(); if (r > 6) for (let i = 0; i < 6; i++) { const [a, b] = polar(r * 1.24, (i + 0.5) / 6 * TAU, mx, my); c.beginPath(); c.arc(a, b, r * 0.1, 0, 7); c.fill(); } c.restore();
}
export function tail(c, [x, y, long, wide], hue, u, lit, wave = () => 0, fancy = false) { // a paper ribbon. u: how much of it is there
  const l = long * u, n = 10; if (l < 1) return; const a = inks(hue, 0), b = inks(hue, 2), at = i => { const v = i / n; return [x + wave(v) * v, y + l * v]; }, edge = s => Array.from({ length: n + 1 }, (_, i) => { const [q, w] = at(i); return [q + s * wide / 2 * (1 - i / n * 0.12), w]; }), L = edge(-1), R = edge(1).reverse(), [ex, ey] = at(n); trace(c, [...L, [ex, ey - wide * 0.7], ...R]); c.fillStyle = lit ? a[3] : a[0]; c.fill(); c.save(); c.clip(); c.fillStyle = lit ? b[3] : b[0];
  for (let i = 1; i * 9 < l + 4; i++) { const v = (i * 9 - 4.500) / l; if (v > 1) break; c.fillRect(x + wave(v) * v - wide, y + l * v, wide * 2, 3.2); } if (lit) { const g = c.createLinearGradient(0, y, 0, y + long); g.addColorStop(0, 'rgba(255,240,190,.42)'); g.addColorStop(0.5, 'rgba(255,240,190,0)'); g.addColorStop(1, 'rgba(60,10,40,.3)'); c.fillStyle = g; c.fillRect(x - 40, y, 80, long + 6); } c.restore(); if (fancy && u >= 1) { c.fillStyle = '#ffcf24'; for (const s of [-1, 1]) { c.beginPath(); c.arc(ex + s * wide * 0.4, ey + 1.6, 1.7, 0, 7); c.fill(); } }
}
export function eye(c, [x, y], lit) { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); c.fillStyle = lit ? '#4a1420' : '#231526'; c.beginPath(); c.arc(x - 0.6, y + 0.3, 2.200, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 0.2, y - 0.6, 0.8, 0, 7); c.fill(); }

// ---- a finished one, hanging from 0, 0 by its string. l: { id, hue, mark }. how: { lit, wave, string }
export const REACH = 50;
export function lantern(c, l, { lit = false, string = 16, wave, tails = true } = {}) {
  const b = parts(l.id); c.save(); c.translate(0, string - b.top); strings(c, b, string); if (tails) b.tails.forEach((t, i) => tail(c, t, l.hue, 1, lit, wave && (v => wave(v, i)), l.mark === 2)); shell(c, l, lit); c.restore();
}
export function strings(c, b, up) { c.strokeStyle = '#e9d6ae'; c.lineWidth = 0.9; c.beginPath(); for (const [x, y] of b.hold) { c.moveTo(0, b.top - up); c.lineTo(x, y); } c.stroke(); }
export function shell(c, l, lit) { // the paper and the sticks, without tails
  const b = parts(l.id), many = wrinkles(l.mark); for (const [i, x] of b.paper.entries()) { sheet(c, x, l.hue, lit); b.creased.slice(0, many).forEach((q, n) => q === i && wrinkle(c, x, n, lit)); if (l.mark === 2 && b.wide.includes(i)) flower(c, x, lit); } for (const s of b.sticks) lit ? seam(c, s.p) : stick(c, s.p, 1.700); if (b.eye) eye(c, b.eye, lit);
}
export function seam(c, p) { c.lineCap = c.lineJoin = 'round'; trace(c, p, false); c.strokeStyle = 'rgba(92,30,14,.75)'; c.lineWidth = 1.5; c.stroke(); }   // a stick against the light
