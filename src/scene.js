// Draws the road, the town and the tuks on one canvas. Units are "tuk units": a tuk is about 90 tall.
export const COLORS = {
  red: ['#e0313a', '#a91c31'], yellow: ['#ffc91f', '#d89200'], green: ['#1fa86a', '#0f7450'],
  blue: ['#2f7de1', '#1c539f'], pink: ['#f0609e', '#b83873'],
};
// the horn, 24 by 24, for the buttons and the road alike
export const HORN_PATH = 'M2.6 9.2h4.2L16 3.6a1.2 1.2 0 0 1 1.8 1v14.8a1.2 1.2 0 0 1-1.8 1L6.8 14.8H2.6A1.6 1.6 0 0 1 1 13.2v-2.4A1.6 1.6 0 0 1 2.6 9.2zM19.6 8.3a1 1 0 0 1 1.5-.6 5 5 0 0 1 0 8.6 1 1 0 0 1-1.5-.6zM4.4 16.2h3.2l1.3 3.9a1.2 1.2 0 0 1-1.1 1.6H6.7a1.2 1.2 0 0 1-1.1-.8z';
const DAY = { sky: ['#35bfd0', '#d3f3df'], sun: '#fff3b8', cloud: '#ffffff', far: '#8fd3d3', far2: '#74c1c6', sea: ['#1ba0b1', '#0f8296'], glint: '#a5e8e4',
  path: '#f1d9ae', kerb: '#fff7e6', road: '#3a3548', dash: '#fff7e6', shade: 'rgba(20,12,35,.32)', trunk: '#9a6a48', leaf: ['#2a9d62', '#1a7a50'], window: '#5b4a6b', ink: '#2b2338' };
const NIGHT = { sky: ['#1b1440', '#c2577c'], sun: '#ffe9c2', cloud: '#6d3f78', far: '#5a3568', far2: '#46285a', sea: ['#3a2a63', '#2a1e4d'], glint: '#e68fa0',
  path: '#5f4a68', kerb: '#a893b0', road: '#1f1b2a', dash: '#cfc3dc', shade: 'rgba(0,0,0,.45)', trunk: '#4b3148', leaf: ['#1f5a55', '#153f44'], window: '#ffd98a', ink: '#17112a' };
const SHOPS = [
  { w: 150, h: 112, wall: '#ff8a65', side: '#dd6547', sign: '#2b2338', text: 'Saman Stores', fg: '#ffcf24', awn: ['#fff7e6', '#e0313a'] },
  { w: 130, h: 92, wall: '#ffd45c', side: '#e0ad2f', sign: '#a91c31', text: 'தேநீர் கடை', fg: '#fff7e6', awn: ['#fff7e6', '#1fa86a'] },
  { w: 142, h: 124, wall: '#6cc7c0', side: '#469f9b', sign: '#fff7e6', text: 'Nila Textiles', fg: '#b83873', awn: ['#ffcf24', '#f0609e'] },
  { w: 124, h: 96, wall: '#f7a8b8', side: '#d97f95', sign: '#1c539f', text: 'තේ කඩේ', fg: '#fff7e6', awn: ['#fff7e6', '#2f7de1'] },
  { w: 156, h: 106, wall: '#fff0d0', side: '#e2c998', sign: '#0f7450', text: 'Kottu Corner', fg: '#ffcf24', awn: ['#fff7e6', '#ff8a65'] },
];
// one stretch of town, repeated: shop number, 'p' palm, 'l' lamp, or a gap
const TOWN = [0, 1, 'l', 'p', 90, 'p', 160, 'l', 'p', 40, 2, 3, 4, 'l', 60, 'p', 120, 'p', 'p', 90, 'l'];

const rand = (a, b) => a + Math.random() * (b - a);

export class Scene {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.bits = []; this.cache = new Map();
    this.time = 0; this.scroll = 0; this.night = false; this.calm = false; this.resize();
  }
  resize() {
    const r = this.cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (!r.width || !r.height) return;
    this.W = r.width; this.H = r.height; this.d = d;
    this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
    this.s = Math.min(this.H / 262, this.W / 400, 1.7);
    this.roadY = this.H - 128 * this.s; this.cache.clear();
  }
  setNight(n) { if (n !== this.night) { this.night = n; this.cache.clear(); } }
  laneY(l) { return this.H - (74 - l * 20) * this.s; }
  laneX(l) { return (3 - l) * 26 * this.s; }           // lanes slant, so nobody hides behind anybody

  // Shops and palms are drawn once and then stamped, which keeps cheap phones smooth.
  stamp(key, w, h, draw) {
    let o = this.cache.get(key); const k = this.s * this.d;
    if (!o) {
      o = document.createElement('canvas'); o.width = Math.ceil(w * k); o.height = Math.ceil(h * k);
      const c = o.getContext('2d'); c.scale(k, k); draw(c); this.cache.set(key, o);
    }
    return o;
  }
  put(o, x, y) { this.c.drawImage(o, x, y - o.height / this.d, o.width / this.d, o.height / this.d); }

  // tuks: [{lane, x, color, spin, tilt, hop, stall, rush, rev, me}]; finish: x of the line, or null;
  // start: { x, lit } where lit is how many of the three lamps are on, or 4 for green
  frame(dt, move, tuks, finish, start) {
    const { c, W, H, s } = this, P = this.night ? NIGHT : DAY;
    this.time += dt; this.scroll += move;
    const far = this.calm ? 0 : this.scroll;
    c.setTransform(this.d, 0, 0, this.d, 0, 0);
    const horizon = this.roadY - 44 * s;
    let g = c.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, P.sky[0]); g.addColorStop(1, P.sky[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, horizon + 1);
    // sun or moon
    const sx = W * 0.8, sy = Math.max(horizon - 92 * s, H * 0.2), sr = 25 * s;
    c.fillStyle = P.sun; c.globalAlpha = 0.25; dot(c, sx, sy, sr * 1.7); c.globalAlpha = 1; dot(c, sx, sy, sr);
    // clouds
    c.fillStyle = P.cloud; c.globalAlpha = this.night ? 0.5 : 0.85;
    for (let i = 0; i < 4; i++) {
      const span = W + 260 * s, x = mod(i * span / 4 + 40 - far * 0.04 - (this.calm ? 0 : this.time * 5), span) - 130 * s, y = horizon - (70 + (i % 3) * 38) * s, k = s * (0.7 + (i % 2) * 0.35);
      c.beginPath(); c.ellipse(x, y, 44 * k, 11 * k, 0, 0, 7); c.ellipse(x - 12 * k, y - 9 * k, 20 * k, 14 * k, 0, 0, 7); c.ellipse(x + 14 * k, y - 6 * k, 16 * k, 10 * k, 0, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    const sky = this.stamp('sky', 760, 170, o => skyline(o, P, this.night));
    for (let x = -mod(far * 0.07, 760 * s); x < W; x += 760 * s) this.put(sky, x, horizon + 1);
    // sea
    g = c.createLinearGradient(0, horizon, 0, this.roadY); g.addColorStop(0, P.sea[0]); g.addColorStop(1, P.sea[1]);
    c.fillStyle = g; c.fillRect(0, horizon, W, this.roadY - horizon);
    c.fillStyle = P.glint;
    for (let i = 0; i < 16; i++) {
      const span = W + 60, x = mod(i * 97 - far * (0.12 + (i % 3) * 0.05), span) - 30, y = horizon + (4 + (i * 7) % 24) * s;
      c.globalAlpha = 0.35 + 0.35 * Math.sin(this.time * 1.6 + i); c.fillRect(x, y, (12 + (i * 5) % 18) * s, 1.6 * s);
    }
    c.globalAlpha = 1;
    // pavement and town
    c.fillStyle = P.path; c.fillRect(0, this.roadY - 14 * s, W, 14 * s);
    const lamps = []; let span = 0;
    for (const t of TOWN) span += typeof t === 'number' && t < SHOPS.length ? SHOPS[t].w + 6 : t === 'p' ? 58 : t === 'l' ? 26 : t;
    for (let x0 = -mod(far * 0.55, span * s); x0 < W; x0 += span * s) {
      let x = x0;
      for (const t of TOWN) {
        if (t === 'p') { this.put(this.stamp('palm', 100, 135, o => palm(o, P)), x - 20 * s, this.roadY - 7 * s); x += 58 * s; }
        else if (t === 'l') { lamps.push(x + 12 * s); x += 26 * s; }
        else if (t < SHOPS.length) {
          const b = SHOPS[t];
          if (x < W && x + b.w * s > -20) this.put(this.stamp('shop' + t, b.w, b.h + 8, o => shop(o, b, P, this.night)), x, this.roadY - 8 * s);
          x += (b.w + 6) * s;
        } else x += t * s;
      }
    }
    // road
    c.fillStyle = P.kerb; c.fillRect(0, this.roadY - 1, W, 5 * s);
    c.fillStyle = P.road; c.fillRect(0, this.roadY + 4 * s - 1, W, H);
    c.fillStyle = P.dash; c.globalAlpha = 0.75;
    for (const yy of [40, 82]) for (let x = -mod(this.scroll + yy, 90 * s); x < W; x += 90 * s) {
      const y = this.roadY + yy * s; c.beginPath(); c.moveTo(x + 4 * s, y); c.lineTo(x + 46 * s, y); c.lineTo(x + 42 * s, y + 4 * s); c.lineTo(x, y + 4 * s); c.fill();
    }
    c.globalAlpha = 1;
    for (const x of lamps) lamp(c, x, this.roadY - 2 * s, s, P, this.night);
    const gate = start && start.x > -200 * s;
    if (gate) this.start(start, P, true);
    if (finish != null && finish < W + 200 * s && finish > -200 * s) this.finish(finish, P, true);
    for (const t of tuks) {
      const x = t.x + this.laneX(t.lane), y = this.laneY(t.lane);
      if (x < -120 * s || x > W + 120 * s) continue;
      if (!this.calm) {
        if (t.stall > 0 && Math.random() < dt * 22) this.puff(x - 54 * s, y - 16 * s, '#6f6880', 1.4);
        else if (t.rev && Math.random() < dt * 12) this.puff(x - 54 * s, y - 10 * s, this.night ? '#8d7fa3' : '#d9d2e3', 0.7);
        else if (t.rush && Math.random() < dt * 26) this.puff(x - 54 * s, y - 10 * s, this.night ? '#ffb45c' : '#fff7e6', 0.8);
      }
      c.save(); c.translate(x, y); c.scale(s, s); if (t.ghost) c.globalAlpha = 0.78;
      tuk(c, t, P, this.night, this.time);
      c.restore();
    }
    if (finish != null && finish < W + 200 * s && finish > -200 * s) this.finish(finish, P, false);
    if (gate) this.start(start, P, false);
    for (const t of tuks) if (t.say) this.bubble(t);
    this.drawBits(dt);
  }
  // What a driver says, over their tuk. `say` is { what, age } with 'horn' or an emoji.
  bubble({ say: { what, age }, x, lane, hop = 0, color }) {
    const { c, s } = this, k = Math.max(0.8, s) * (this.calm ? 1 : age < 0.35 ? spring(age / 0.35) : age > 1.9 ? Math.max(0, 1 - (age - 1.9) / 0.25) : 1), r = 21;
    const cx = x + this.laneX(lane) - 8 * s, cy = Math.max(30 * s + 6, this.laneY(lane) - (128 + hop) * s - 22);
    if (what === 'horn' && !this.calm && age < 0.9) { // rings of sound from the front of the tuk
      c.strokeStyle = COLORS[color][0]; c.lineWidth = 3.5 * s; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const a = age * 2.2 - i * 0.35; if (a <= 0 || a > 1) continue; c.globalAlpha = 1 - a; c.beginPath(); c.arc(cx + 64 * s, cy + 92 * s, (12 + a * 46) * s, -0.75, 0.75); c.stroke(); }
      c.globalAlpha = 1;
    }
    c.save(); c.translate(cx, cy + r); c.scale(k, k); c.rotate(this.calm || age > 0.8 ? 0 : Math.sin(age * 26) * 0.14 * (1 - age / 0.8)); c.translate(0, -r);
    c.fillStyle = 'rgba(27,20,45,.35)'; dot(c, 0, 3, r); c.fillStyle = what === 'horn' ? '#ffcf24' : '#fff7e6'; dot(c, 0, 0, r); c.beginPath(); c.moveTo(-8, r - 5); c.lineTo(8, r - 5); c.lineTo(0, r + 8); c.fill();
    if (what === 'horn') { c.translate(-14, -14); c.scale(1.17, 1.17); c.fillStyle = '#2b2338'; c.fill(HORN); }
    else { c.font = '25px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(what, 0, 2); }
    c.restore();
  }
  cheer({ x, lane }, what) { // small ones floating up
    if (this.calm) return;
    const { s } = this; for (let i = 0; i < 6; i++) this.bits.push({ what, x: x + this.laneX(lane) + rand(-34, 34) * s, y: this.laneY(lane) - rand(60, 95) * s, vx: rand(-14, 14), vy: rand(-105, -55) * s, r: rand(11, 18), sway: rand(0, 6), life: rand(1.2, 1.9), max: 1.9 });
  }
  at(px, py, tuks) { // whose tuk is under a finger: by its name first, else the nearest, because they stand close together
    const { s } = this, near = [...tuks].reverse().filter(t => t.uid).map(t => ({ t, x: (px - t.x - this.laneX(t.lane)) / s, y: (py - this.laneY(t.lane)) / s }));
    return (near.find(n => Math.abs(n.x + 8) < 36 && Math.abs(n.y + 103) < 13) || near.filter(n => Math.abs(n.x) < 66 && n.y > -100 && n.y < 12).sort((a, b) => Math.hypot(a.x, a.y + 45) - Math.hypot(b.x, b.y + 45))[0])?.t;
  }
  start({ x, lit }, P, back) {
    const { c, s } = this, top = this.laneX(0) + 26 * s, y0 = this.roadY + 6 * s, y1 = this.H - 4 * s, bot = this.laneX(3) - 12 * s;
    if (back) { // a solid painted line, then the far post
      c.fillStyle = '#ffcf24'; c.beginPath(); c.moveTo(x + top, y0); c.lineTo(x + top + 12 * s, y0); c.lineTo(x + bot + 12 * s, y1); c.lineTo(x + bot, y1); c.fill();
      c.fillStyle = '#d89200'; c.fillRect(x + top, y0 - 118 * s, 7 * s, 118 * s); return;
    }
    const ax = x + top + 3 * s, ay = y0 - 114 * s, bx = x + bot + 4 * s, by = y1 - 136 * s, h = 30 * s;
    c.fillStyle = P.ink; c.beginPath(); c.moveTo(bx, by); c.lineTo(ax, ay); c.lineTo(ax, ay + h * 0.86); c.lineTo(bx, by + h); c.fill();
    for (let i = 0; i < 3; i++) {
      const f = 0.2 + i * 0.3, lx = bx + (ax - bx) * f, ly = by + (ay - by) * f + h * 0.47, on = lit === 4 || i < lit, r = (9 - i * 0.6) * s;
      if (on) { c.globalAlpha = 0.35; c.fillStyle = lit === 4 ? '#38e08a' : '#ff5a4e'; dot(c, lx, ly, r * 1.7); c.globalAlpha = 1; }
      c.fillStyle = on ? lit === 4 ? '#38e08a' : '#ff5a4e' : '#5b4f6e'; dot(c, lx, ly, r);
      if (on) { c.fillStyle = 'rgba(255,255,255,.7)'; dot(c, lx - r * 0.3, ly - r * 0.3, r * 0.25); }
    }
    c.fillStyle = '#d89200'; c.fillRect(x + bot, by, 8 * s, 138 * s); c.fillStyle = '#ffcf24'; c.fillRect(x + bot, by, 5 * s, 138 * s);
  }
  finish(x, P, back) {
    const { c, s } = this, top = this.laneX(0) + 26 * s, y0 = this.roadY + 6 * s, y1 = this.H - 4 * s, bot = this.laneX(3) - 12 * s;
    if (back) { // the painted line, then the far post
      const rows = 8;
      for (let i = 0; i < rows; i++) for (let j = 0; j < 2; j++) {
        const f = i / rows, f2 = (i + 1) / rows, xa = x + top + (bot - top) * f + j * 11 * s, xb = x + top + (bot - top) * f2 + j * 11 * s, ya = y0 + (y1 - y0) * f, yb = y0 + (y1 - y0) * f2;
        c.fillStyle = (i + j) % 2 ? '#fff' : P.ink; c.beginPath(); c.moveTo(xa, ya); c.lineTo(xa + 11 * s, ya); c.lineTo(xb + 11 * s, yb); c.lineTo(xb, yb); c.fill();
      }
      c.fillStyle = '#a91c31'; c.fillRect(x + top, y0 - 118 * s, 7 * s, 118 * s);
    } else {    // the banner and near post go over the tuks
      const h = 26 * s, ax = x + top, ay = y0 - 118 * s, bx = x + bot, by = y1 - 138 * s;
      const px = f => bx + (ax + 5 * s - bx) * f, py = f => by + (ay - by) * f;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { // a chequered cloth between the posts
        const f = i / 8, f2 = (i + 1) / 8, o = j * h / 2;
        c.fillStyle = (i + j) % 2 ? '#fff' : '#e0313a'; c.beginPath(); c.moveTo(px(f), py(f) + o); c.lineTo(px(f2) + 0.5, py(f2) + o); c.lineTo(px(f2) + 0.5, py(f2) + o + h / 2 + 0.5); c.lineTo(px(f), py(f) + o + h / 2 + 0.5); c.fill();
      }
      c.fillStyle = '#e0313a';
      c.fillRect(bx, by, 8 * s, 138 * s); c.fillStyle = '#fff'; c.fillRect(bx, by, 2.5 * s, 138 * s);
      c.fillStyle = '#ffcf24'; dot(c, bx + 4 * s, by, 7 * s); dot(c, ax + 3 * s, ay, 5 * s);
    }
  }
  puff(x, y, color, size) { this.bits.push({ x, y, vx: rand(-60, -20), vy: rand(-34, -8), r: rand(3, 6) * size * this.s, grow: 16, life: 0.6, max: 0.6, color }); }
  sparks(lane, x, n = 7) {
    if (this.calm) return;
    for (let i = 0; i < n; i++) this.bits.push({ x: x + this.laneX(lane) - 40 * this.s, y: this.laneY(lane) - 6 * this.s, vx: rand(-190, -70), vy: rand(-120, -20), g: 420, r: rand(1.6, 3.2) * this.s, life: 0.45, max: 0.45, color: i % 2 ? '#ffcf24' : '#fff7e6' });
  }
  confetti() {
    if (this.calm) return;
    const cols = ['#ffcf24', '#e0313a', '#fff7e6', '#1fa86a', '#f0609e', '#2f7de1'];
    for (let i = 0; i < 130; i++) this.bits.push({ x: rand(0, this.W), y: rand(-this.H * 0.5, 0), vx: rand(-30, 30), vy: rand(60, 170), g: 40, r: rand(3, 6), spin: rand(2, 9), life: 3.4, max: 3.4, color: cols[i % 6] });
  }
  drawBits(dt) {
    const c = this.c;
    this.bits = this.bits.filter(b => (b.life -= dt) > 0);
    for (const b of this.bits) {
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.g) b.vy += b.g * dt; if (b.grow) b.r += b.grow * dt;
      c.globalAlpha = Math.min(1, b.life / b.max * (b.spin ? 3 : 0.8)); c.fillStyle = b.color;
      if (b.what) { c.globalAlpha = Math.min(1, b.life * 2); c.font = `${b.r}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; c.textAlign = 'center'; c.fillText(b.what, b.x + Math.sin(b.life * 5 + b.sway) * 6, b.y); }
      else if (b.spin) { c.save(); c.translate(b.x, b.y); c.rotate(b.life * b.spin); c.fillRect(-b.r, -b.r / 2 * Math.abs(Math.sin(b.life * b.spin)), b.r * 2, b.r * Math.abs(Math.sin(b.life * b.spin)) + 1); c.restore(); }
      else dot(c, b.x, b.y, b.r);
    }
    c.globalAlpha = 1;
  }
}

const HORN = new Path2D(HORN_PATH), spring = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const mod = (a, n) => ((a % n) + n) % n;
function dot(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); }
function box(c, x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }

function skyline(c, P, night) {
  const y = 170, b = (x, w, h, f) => { c.fillStyle = f; c.fillRect(x, y - h, w, h); c.fillStyle = P.far2; c.globalAlpha = 0.45; c.fillRect(x + w * 0.68, y - h, w * 0.32, h); c.globalAlpha = 1; };
  for (const [x, w, h] of [[10, 44, 38], [60, 30, 62], [96, 56, 30], [262, 40, 48], [310, 24, 96], [340, 24, 96], [376, 60, 40], [470, 34, 70], [510, 70, 34], [600, 30, 54], [640, 50, 28], [700, 36, 46]]) b(x, w, h, P.far);
  // the Lotus Tower
  c.fillStyle = night ? '#8a5a94' : '#79c9b0'; c.beginPath(); c.moveTo(196, y); c.lineTo(203, y - 108); c.lineTo(213, y - 108); c.lineTo(220, y); c.fill();
  c.fillStyle = night ? '#e27bb0' : '#c78ac2'; c.beginPath(); c.moveTo(203, y - 106); c.bezierCurveTo(184, y - 112, 180, y - 126, 190, y - 136); c.quadraticCurveTo(208, y - 126, 226, y - 136); c.bezierCurveTo(236, y - 126, 232, y - 112, 213, y - 106); c.fill();
  c.fillStyle = night ? '#ffb3cf' : '#e0abd6'; c.beginPath(); c.moveTo(192, y - 134); c.quadraticCurveTo(208, y - 152, 224, y - 134); c.quadraticCurveTo(208, y - 126, 192, y - 134); c.fill();
  c.fillStyle = P.far2; c.fillRect(207, y - 168, 2.4, 26);
  if (night) { c.fillStyle = '#ffd98a'; for (let i = 0; i < 60; i++) { const [x, w, h] = [[60, 30, 62], [310, 24, 96], [340, 24, 96], [470, 34, 70], [600, 30, 54], [262, 40, 48]][i % 6]; c.globalAlpha = 0.7; c.fillRect(x + 3 + (i * 7) % (w - 6), y - h + 5 + (i * 11) % (h - 12), 2.2, 3); } c.globalAlpha = 1; }
}
function shop(c, b, P, night) {
  const { w, h } = b, y = h + 8;
  c.fillStyle = b.wall; c.fillRect(0, 8, w, h); c.fillStyle = b.side; c.fillRect(w * 0.86, 8, w * 0.14, h);
  box(c, -2, 4, w + 4, 8, 2, b.side);
  const top = 18, signH = 24;
  box(c, 8, top, w - 16, signH, 4, b.sign);
  c.fillStyle = b.fg; c.font = '800 15px "Baloo Thambi 2", "Noto Sans Sinhala", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b.text, w / 2, top + signH / 2 + 1, w - 26);
  const ay = top + signH + 6, open = ay + 12;
  c.fillStyle = P.window; c.fillRect(12, open, w - 24, y - open - 4);
  if (!night) { c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(20, y - 4); c.lineTo(44, open); c.lineTo(62, open); c.lineTo(38, y - 4); c.fill(); }
  // goods on the counter, and hanging bananas
  const goods = ['#ff8a65', '#ffcf24', '#1fa86a', '#f0609e', '#6cc7c0'];
  box(c, 12, y - 22, w - 24, 22, 2, b.side);
  for (let x = 20, i = 0; x < w - 26; x += 13, i++) { c.fillStyle = goods[i % 5]; i % 2 ? dot(c, x + 4, y - 26, 4.6) : c.fillRect(x, y - 33, 8, 11); }
  const n = 8, sw = (w - 8) / n;
  for (let i = 0; i < n; i++) { c.fillStyle = b.awn[i % 2]; c.beginPath(); c.moveTo(4 + i * sw, ay); c.lineTo(4 + (i + 1) * sw, ay); c.lineTo(4 + (i + 1) * sw, ay + 13); c.arc(4 + (i + 0.5) * sw, ay + 13, sw / 2, 0, Math.PI); c.fill(); }
}
function palm(c, P) {
  const y = 135; c.strokeStyle = P.trunk; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(44, y); c.quadraticCurveTo(40, y - 50, 54, 40); c.stroke();
  for (const [i, [dx, dy, e]] of [[-46, 6, 1], [-34, -20, 1], [-26, 34, 1], [44, 4, 0], [30, -22, 0], [28, 34, 0], [2, -32, 0]].entries()) {
    c.fillStyle = P.leaf[i % 2]; c.beginPath(); c.moveTo(54, 40); c.quadraticCurveTo(54 + dx * 0.5, 40 + dy - 20, 54 + dx, 40 + dy); c.quadraticCurveTo(54 + dx * 0.55, 40 + dy - 2, 54, 40); c.fill();
  }
  c.fillStyle = '#d8842e'; dot(c, 50, 45, 5); dot(c, 59, 46, 5); dot(c, 55, 51, 5);
}
function lamp(c, x, y, s, P, night) {
  c.fillStyle = P.ink; c.fillRect(x, y - 104 * s, 3 * s, 104 * s); c.fillRect(x, y - 104 * s, 20 * s, 3 * s);
  c.fillStyle = night ? '#fff0c0' : '#fff7e6'; c.fillRect(x + 12 * s, y - 101 * s, 10 * s, 4 * s);
  if (night) { const g = c.createLinearGradient(0, y - 98 * s, 0, y + 20 * s); g.addColorStop(0, 'rgba(255,225,150,.42)'); g.addColorStop(1, 'rgba(255,225,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 12 * s, y - 97 * s); c.lineTo(x + 22 * s, y - 97 * s); c.lineTo(x + 52 * s, y + 20 * s); c.lineTo(x - 18 * s, y + 20 * s); c.fill(); }
}

function wheel(c, x, y, r, spin) {
  c.fillStyle = '#17112a'; dot(c, x, y, r); c.fillStyle = '#cfc8da'; dot(c, x, y, r * 0.56); c.strokeStyle = '#6f6880'; c.lineWidth = 1.8;
  c.beginPath(); for (let i = 0; i < 3; i++) { const a = spin + i * Math.PI / 3; c.moveTo(x - Math.cos(a) * r * 0.5, y - Math.sin(a) * r * 0.5); c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); } c.stroke();
  c.fillStyle = '#fff'; dot(c, x, y, r * 0.18);
}
function tuk(c, t, P, night, time) {
  const [col, dark] = COLORS[t.color], jig = t.stall > 0 ? Math.sin(time * 60) * 1.6 : Math.sin(time * (t.rev ? 48 : 26) + t.lane) * (t.rev ? 1.2 : 0.5);
  c.fillStyle = P.shade; c.beginPath(); c.ellipse(2, 1, 64 - (t.hop || 0) * 0.5, 6, 0, 0, 7); c.fill();
  if (night) { const g = c.createLinearGradient(56, 0, 210, 0); g.addColorStop(0, 'rgba(255,236,170,.6)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(56, -34); c.lineTo(210, -52); c.lineTo(210, 8); c.lineTo(56, -26); c.fill(); }
  c.translate(0, -(t.hop || 0));
  wheel(c, -34, -12, 12, t.spin); wheel(c, 43, -12, 12, t.spin);
  c.save(); c.translate(-34, -12); c.rotate(t.tilt || 0); c.translate(34, 12 + jig);
  // cabin inside
  c.fillStyle = '#2b2338'; c.beginPath(); c.moveTo(-50, -40); c.lineTo(-46, -78); c.lineTo(17, -78); c.lineTo(38, -40); c.fill();
  // back seat, driver
  box(c, -44, -52, 22, 16, 4, '#7a4a3a');
  c.fillStyle = t.me ? '#fff7e6' : '#9fd8d2'; c.beginPath(); c.moveTo(-14, -34); c.quadraticCurveTo(-14, -56, 0, -56); c.quadraticCurveTo(9, -54, 10, -34); c.fill();
  c.strokeStyle = '#9a5b3c'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, -48); c.lineTo(14, -42); c.lineTo(26, -45); c.stroke();
  c.fillStyle = '#9a5b3c'; dot(c, 1, -64, 8.6); c.fillStyle = '#1d1626'; c.beginPath(); c.arc(0, -65.5, 9, Math.PI * 0.86, Math.PI * 1.92); c.quadraticCurveTo(2, -67, -8, -61); c.fill();
  dot(c, 5.4, -64, 1.2); c.strokeStyle = '#1d1626'; c.lineWidth = 1.3; c.beginPath(); t.stall > 0 ? c.arc(5, -57.6, 2.2, Math.PI * 1.1, Math.PI * 1.9) : c.arc(4.4, -61, 2.8, 0.2, Math.PI * 0.75); c.stroke();
  c.strokeStyle = '#cfc8da'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(26, -47); c.lineTo(34, -32); c.stroke();
  // windscreen
  c.fillStyle = 'rgba(200,244,246,.45)'; c.beginPath(); c.moveTo(19, -78); c.lineTo(42, -42); c.lineTo(31, -42); c.lineTo(12, -78); c.fill();
  // body
  c.fillStyle = col; c.beginPath(); c.moveTo(-58, -16); c.lineTo(-58, -42); c.lineTo(-24, -42); c.quadraticCurveTo(-20, -42, -19, -36); c.lineTo(-17, -22); c.lineTo(16, -22); c.lineTo(20, -42); c.lineTo(43, -42); c.quadraticCurveTo(60, -38, 61, -20); c.quadraticCurveTo(61, -15, 56, -15); c.quadraticCurveTo(54, -27, 43, -27); c.quadraticCurveTo(31, -27, 29, -10); c.lineTo(-19, -10); c.quadraticCurveTo(-21, -27, -34, -27); c.quadraticCurveTo(-46, -27, -48, -13); c.lineTo(-54, -13); c.quadraticCurveTo(-58, -13, -58, -16); c.fill();
  c.fillStyle = dark; c.beginPath(); c.moveTo(-19, -10); c.lineTo(29, -10); c.lineTo(30, -16); c.lineTo(-19.5, -16); c.fill(); c.fillRect(-58, -30, 9, 15);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-56, -40.5, 32, 2.2); c.fillRect(22, -40.5, 21, 2.2);
  // canopy
  c.fillStyle = '#2b2338'; c.beginPath(); c.moveTo(-59, -42); c.lineTo(-55, -74); c.quadraticCurveTo(-53, -86, -42, -87); c.lineTo(8, -88); c.quadraticCurveTo(18, -88, 23, -77); c.lineTo(-40, -76); c.lineTo(-43, -42); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(-54, -78); c.quadraticCurveTo(-51, -86, -42, -87); c.lineTo(8, -88); c.quadraticCurveTo(14, -88, 18, -83); c.lineTo(-54, -78); c.fill();
  c.strokeStyle = dark; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -78); c.lineTo(43, -42); c.stroke();
  // the key on its side, the mark of every tuk here
  box(c, -44, -40, 15, 14, 3, '#d89200'); box(c, -44, -41.5, 15, 13, 3, '#fff7e6'); c.strokeStyle = '#2b2338'; c.lineWidth = 2; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-38.8, -31); c.lineTo(-38.8, -38); c.lineTo(-36.4, -38); c.arc(-36.2, -36, 2, -Math.PI / 2, Math.PI / 2); c.lineTo(-38.8, -34); c.moveTo(-36.6, -34); c.lineTo(-34.2, -31); c.stroke();
  // lamps
  c.fillStyle = '#fff3b8'; dot(c, 55, -31, 5); c.strokeStyle = '#cfc8da'; c.lineWidth = 1.6; c.beginPath(); c.arc(55, -31, 5, 0, 7); c.stroke();
  box(c, -60, -28, 4, 7, 1, t.stall > 0 || night ? '#ff5a4e' : '#a91c31');
  c.restore();
  if (t.name) {
    c.font = '800 15px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(t.name).width + 14; box(c, -8 - w / 2, -113, w, 20, 7, t.ready ? '#ffcf24' : t.me ? '#fff7e6' : '#2b2338');
    c.fillStyle = t.ready || t.me ? '#2b2338' : '#fff7e6'; c.fillText(t.name, -8, -102);
  } else if (t.me) { c.fillStyle = '#ffcf24'; const b = Math.sin(time * 5) * 2; c.beginPath(); c.moveTo(-9, -108 + b); c.lineTo(9, -108 + b); c.lineTo(0, -97 + b); c.fill(); }
}
