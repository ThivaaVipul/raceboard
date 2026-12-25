// Draws the road and the tuks on one canvas, in one of the places from src/places.js. Units are "tuk units": a tuk is about 90 tall.
import { PLACES, ROOF, box, colorsOf, dot, shop } from './places.js';
import { FEASTS, LONG, gift, santaHat, snowCap, sparkle } from './festive.js';
import { shout, sign } from './bus.js';
import { bananas } from './chasers.js';
import { splat } from './hen.js';
import { BODY, flag, glow, lights, paint, sticker } from './trim.js';
export const COLORS = {
  red: ['#e0313a', '#a91c31'], yellow: ['#ffc91f', '#d89200'], green: ['#1fa86a', '#0f7450'],
  blue: ['#2f7de1', '#1c539f'], pink: ['#f0609e', '#b83873'],
};
// the horn, 24 by 24, for the buttons and the road alike
export const HORN_PATH = 'M2.6 9.2h4.2L16 3.6a1.2 1.2 0 0 1 1.8 1v14.8a1.2 1.2 0 0 1-1.8 1L6.8 14.8H2.6A1.6 1.6 0 0 1 1 13.2v-2.4A1.6 1.6 0 0 1 2.6 9.2zM19.6 8.3a1 1 0 0 1 1.5-.6 5 5 0 0 1 0 8.6 1 1 0 0 1-1.5-.6zM4.4 16.2h3.2l1.3 3.9a1.2 1.2 0 0 1-1.1 1.6H6.7a1.2 1.2 0 0 1-1.1-.8z';
const rand = (a, b) => a + Math.random() * (b - a);

export class Scene {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.bits = []; this.cache = new Map();
    this.time = 0; this.scroll = 0; this.night = false; this.calm = false; this.place = 'colombo'; this.fade = 0; this.zoom = this.zoomTo = 1; this.feast = this.show = null; this.signs = []; this.stalls = []; this.ground = []; this.above = null; this.rails = false; this.shake = 0; this.resize();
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
  // Off to another place: the old picture melts into the new one, which starts near its landmark.
  setPlace(place) {
    if (place === this.place || !PLACES[place]) return;
    if (this.W && !this.calm) { const o = this.old = document.createElement('canvas'); o.width = this.cv.width; o.height = this.cv.height; o.getContext('2d').drawImage(this.cv, 0, 0); this.fade = 1; }
    this.place = place; this.cache.clear(); this.scroll = 0;
  }
  // A festival dresses the road: { id, year } or null. treat() starts its show.
  setFeast(day) { if (day?.id === this.feast?.id) return; this.feast = day && { ...FEASTS[day.id], ...day }; this.show = null; this.cache.clear(); }
  treat() { if (!this.feast || this.calm || this.show) return false; this.show = { t: 0, dropped: -1 }; return true; }
  tuk(t) { tuk(this.c, t, { shade: 'rgba(0,0,0,0)' }, false, this.time, this.time); }
  laneY(l) { return this.H - (74 - l * 20) * this.s; }
  laneX(l) { return (3 - l) * 26 * this.s; }           // lanes slant, so nobody hides behind anybody

  // Shops and palms are drawn once and then stamped, which keeps cheap phones smooth.
  stamp(key, w, h, draw, outside = false) {
    let o = this.cache.get(key); const k = this.s * this.d;
    if (!o) {
      o = document.createElement('canvas'); o.width = Math.ceil(w * k); o.height = Math.ceil(h * k);
      const c = o.getContext('2d'); c.scale(k, k); draw(c); if (outside && this.feast?.snow) snowCap(o, k); this.cache.set(key, o);
    }
    return o;
  }
  put(o, x, y) { this.c.drawImage(o, x, y - o.height / this.d, o.width / this.d, o.height / this.d); }

  // tuks: [{lane, x, color, spin, tilt, hop, stall, rush, rev, me}]; finish: x of the line, or null;
  // start: { x, lit } where lit is how many of the three lamps are on, or 4 for green
  frame(dt, move, tuks, finish, start) {
    const { c, W, H, s } = this, here = PLACES[this.place], feast = this.feast, P = this.palette = colorsOf(this.place, this.night);
    if (feast?.snow) { P.path = this.night ? '#a9a6cf' : '#eef4fb'; P.kerb = this.night ? '#c9c6e6' : '#ffffff'; }
    this.time += dt; this.scroll += move;
    const far = this.calm ? 0 : this.scroll;
    // up close, in the garage: everything grows around the middle of your tuk
    this.zoom = this.calm ? this.zoomTo : this.zoom + (this.zoomTo - this.zoom) * (1 - Math.exp(-dt * 7));
    const z = this.d * this.zoom; const jolt = this.calm ? 0 : this.shake * s * this.d; c.setTransform(z, 0, 0, z, W / 2 * (this.d - z) + Math.sin(this.time * 47) * jolt, (H - 80 * s) * (this.d - z) + Math.sin(this.time * 61) * jolt);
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
    const sky = this.stamp('sky', 760, 170, o => here.far(o, P, this.night));
    for (let x = -mod(far * 0.07, 760 * s); x < W; x += 760 * s) this.put(sky, x, horizon + 1);
    // the sea, or fields
    g = c.createLinearGradient(0, horizon, 0, this.roadY); g.addColorStop(0, P.sea[0]); g.addColorStop(1, P.sea[1]);
    c.fillStyle = g; c.fillRect(0, horizon, W, this.roadY - horizon);
    if (here.near) { const o = this.stamp('near', 760, 46, o => here.near(o, P, this.night)); for (let x = -mod(far * 0.2, 760 * s); x < W; x += 760 * s) this.put(o, x, this.roadY); }
    c.fillStyle = P.glint;
    if (here.sea) for (let i = 0; i < 16; i++) {
      const span = W + 60, x = mod(i * 97 - far * (0.12 + (i % 3) * 0.05), span) - 30, y = horizon + (4 + (i * 7) % 24) * s;
      c.globalAlpha = 0.35 + 0.35 * Math.sin(this.time * 1.6 + i); c.fillRect(x, y, (12 + (i * 5) % 18) * s, 1.6 * s);
    }
    c.globalAlpha = 1;
    here.live?.(this, P, horizon, this.night, far); feast?.back?.(this, horizon);
    // pavement and town
    c.fillStyle = P.path; c.fillRect(0, this.roadY - 14 * s, W, 14 * s);
    const lamps = [], wide = t => t.gap || (t === 'tree' ? here.tree.step : t === 'lamp' ? 26 : t === 'wall' || t === 'landmark' ? here[t].w : here.shops[t].w + (here.shops[t].roof ? 14 : 6));
    const span = here.town.reduce((n, t) => n + wide(t), 0);
    for (let x0 = -mod(far * 0.55, span * s); x0 < W; x0 += span * s) {
      let x = x0, guests = 0;
      for (const t of here.town) {
        const w = wide(t) * s, shown = x < W && x + w + 50 * s > 0, d = here[t];
        if (t === 'lamp') lamps.push(x + 12 * s);
        else if (t.gap) { // room for a guest, on a festival
          const all = feast?.guests || [], g = [0, 1].map(i => all[(guests + i) % 2]).find(q => q && q[0] + 8 <= t.gap); if (g) guests = all.indexOf(g) + 1;
          if (g && shown) this.put(this.stamp('guest' + all.indexOf(g), g[0], g[1], o => g[2](o, P, this.night, 0, feast.year)), x + (t.gap - g[0]) / 2 * s, this.roadY - 5 * s);
        } else if (!shown) { /* nothing to see */ }
        else if (t === 'tree') this.put(this.stamp('tree', d.w, d.h, o => d.draw(o, P), true), x - 20 * s, this.roadY - 7 * s);
        else if (d) this.put(this.stamp(t, d.w, d.h, o => d.draw(o, P, this.night), true), x, this.roadY - 8 * s);
        else { const b = here.shops[t], m = b.roof ? 12 : 0; this.put(this.stamp('shop' + t, b.w + m, b.h + 8 + (m && ROOF[b.roof]), o => shop(o, b, P, this.night), true), x, this.roadY - 8 * s); }
        x += w;
      }
    }
    if (feast) { const on = this.calm ? 0 : Math.floor(this.time * 1.6) % 2, o = this.stamp('string' + on, 180, 40, q => feast.string(q, P, this.night, on)); for (let x = -mod(far * 0.55, 180 * s); x < W; x += 180 * s) this.put(o, x, this.roadY - 82 * s); }
    // road
    c.fillStyle = P.kerb; c.fillRect(0, this.roadY - 1, W, 5 * s);
    c.fillStyle = P.road; c.fillRect(0, this.roadY + 4 * s - 1, W, H);
    c.fillStyle = P.dash; c.globalAlpha = 0.75;
    for (const yy of [40, 82]) for (let x = -mod(this.scroll + yy, 90 * s); x < W; x += 90 * s) {
      const y = this.roadY + yy * s; c.beginPath(); c.moveTo(x + 4 * s, y); c.lineTo(x + 46 * s, y); c.lineTo(x + 42 * s, y + 4 * s); c.lineTo(x, y + 4 * s); c.fill();
    }
    c.globalAlpha = 1;
    if (this.rails) { const y = this.laneY(1); c.fillStyle = '#7a5a48'; for (let x = -mod(this.scroll, 26 * s); x < W; x += 26 * s) { c.beginPath(); c.moveTo(x + 5 * s, y - 7 * s); c.lineTo(x + 14 * s, y - 7 * s); c.lineTo(x + 10 * s, y + 8 * s); c.lineTo(x, y + 8 * s); c.fill(); } c.fillStyle = '#b9bccb'; c.fillRect(0, y - 4 * s, W, 2 * s); c.fillRect(0, y + 1.5 * s, W, 2.8 * s); }
    if (here.rain && !feast?.snow) this.puddles(P);
    for (const x of lamps) lamp(c, x, this.roadY - 2 * s, s, P, this.night);
    if (feast) for (const x of lamps) { const o = this.stamp('hang', 34, 48, feast.hang), a = this.calm ? 0 : Math.sin(this.time * 1.7 + x * 0.01) * 0.07; c.save(); c.translate(x + 17 * s, this.roadY - 99 * s); c.rotate(a); c.drawImage(o, -17 * s, 0, 34 * s, 48 * s); c.restore(); }
    for (const m of this.signs) if (m.x > -90 * s && m.x < W + 90 * s) { c.save(); c.translate(m.x, this.roadY + 3 * s); c.scale(s, s); sign(c, m, P.ink); c.restore(); }
    for (const m of this.stalls) if (m.x > -90 * s && m.x < W + 90 * s) { c.save(); c.translate(m.x, this.roadY + 3 * s); c.scale(s, s); m.draw(c); c.restore(); }   // shops of Egg delivery
    this.ground = this.ground.filter(b => (b.x -= move) > -40 * s); for (const b of this.ground) { b.age += dt; c.save(); c.translate(b.x, b.y); splat(c, b); c.restore(); }
    const gate = start && start.x > -200 * s;
    if (gate) this.start(start, P, true);
    if (finish != null && finish < W + 200 * s && finish > -200 * s) this.finish(finish, P, true);
    for (const t of tuks) {
      const x = t.x + this.laneX(t.lane), y = this.laneY(t.lane);
      if (t.who) { this.chaser(t, x, y, dt); continue; }
      if (x < -120 * s || x > W + 120 * s) continue;
      if (!this.calm) {
        if (t.stall > 0 && Math.random() < dt * 22) this.puff(x - 54 * s, y - 16 * s, '#6f6880', 1.4);
        else if (t.rev && Math.random() < dt * 12) this.puff(x - 54 * s, y - 10 * s, this.night ? '#8d7fa3' : '#d9d2e3', 0.7);
        else if (t.rush && Math.random() < dt * 26) this.puff(x - 54 * s, y - 10 * s, this.night ? '#ffb45c' : '#fff7e6', 0.8);
      }
      c.save(); c.translate(x, y); c.scale(s, s); if (t.ghost) c.globalAlpha = t.ghost === 'me' ? 0.5 : 0.78;
      t.hat = feast?.hat; t.snow = feast?.snow; tuk(c, t, P, this.night, this.time, this.calm ? 0.4 : this.time);
      c.restore();
    }
    if (finish != null && finish < W + 200 * s && finish > -200 * s) this.finish(finish, P, false);
    if (gate) this.start(start, P, false);
    if (feast?.air) feast.air(this); else if (here.rain && !this.calm) this.rain();
    for (const t of tuks) if (t.say) this.bubble(t);
    this.drawBits(dt, move); this.above?.(c);
    if (this.show) { this.show.t += dt; feast.show(this, this.show.t, dt); if (this.show.t > LONG) this.show = null; }
    if (this.fade > 0) { c.globalAlpha = Math.min(1, this.fade); c.drawImage(this.old, 0, 0, W, H); c.globalAlpha = 1; if ((this.fade -= dt * 2.2) <= 0) this.old = null; }
  }
  chaser(t, x, y, dt) { // the one behind you in Chase; x is its nose
    const { c, s, W } = this; const { who } = t; if (x < -10 * s || x > W + (who.long + 40) * s) return;
    c.save(); c.translate(x, y); c.scale(s, s); who.draw(c, (w, h, draw) => this.stamp('chaser ' + who.name, w, h, draw, true), s * this.d, { ...t, night: this.night, tick: this.calm ? 0.4 : this.time }); c.restore();
    if (!this.calm && t.dust && Math.random() < dt * 60) this.puff(x - rand(0.1, 1) * who.long * s, y - rand(2, 16) * s, this.night ? '#8d7fa3' : '#e3d9cf', 1.2 + who.shake);
    if (!this.calm && t.dust && who.drops && Math.random() < dt * 14) this.bits.push({ what: who.drops, x: x - rand(0.1, 1) * who.long * s, y: y - rand(50, 110) * s, vx: rand(-60, 10) * s, vy: rand(-90, -20) * s, g: 220 * s, r: 20 * s, sway: rand(0, 6), life: 1.3, max: 1.3 });
    if (t.call) { c.save(); c.scale(s, s); shout(c, x / s + who.mouth[0], Math.max(y / s + who.mouth[1], 52 / s + 14), t.call, W / s); c.restore(); }
  }
  puddles(P) { // water on the road, holding a bit of sky
    const { c, s, W } = this, span = W + 380 * s;
    for (let i = 0; i < 4; i++) {
      const x = mod(i * span / 4 + 60 * s - this.scroll, span) - 190 * s, y = this.roadY + [26, 61, 100, 48][i] * s, w = [54, 72, 60, 40][i] * s;
      c.globalAlpha = 0.34; c.fillStyle = P.sky[1]; c.beginPath(); c.ellipse(x, y, w, 4.6 * s, 0, 0, 7); c.fill();
      if (this.calm) continue;
      const k = mod(this.time * 1.4 + i * 0.37, 1); c.globalAlpha = 0.6 * (1 - k); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x + (i % 2 ? 0.4 : -0.3) * w, y, k * 15 * s, k * 3.2 * s, 0, 0, 7); c.stroke();
    }
    c.globalAlpha = 1;
  }
  rain() { // thin, so the road stays easy to read
    const { c, s, W, H, time } = this; c.strokeStyle = '#e8f3ff'; c.globalAlpha = this.night ? 0.2 : 0.36; c.lineWidth = 1.3 * s; c.beginPath();
    for (let i = 0; i < 80; i++) { const fast = 520 + i * 7 % 5 * 70, y = mod(i * 0.6180 % 1 * (H + 40) + time * fast, H + 40) - 20, x = mod(i * 0.7549 % 1 * (W + 40) - time * fast * 0.22, W + 40) - 20, l = (13 + i % 4 * 3) * s; c.moveTo(x, y); c.lineTo(x - l * 0.22, y + l); }
    c.stroke(); c.globalAlpha = 1;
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
  drawBits(dt, move = 0) {
    const c = this.c;
    this.bits = this.bits.filter(b => (b.life -= dt) > 0);
    for (const b of this.bits) {
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.g) b.vy += b.g * dt; if (b.grow) b.r += b.grow * dt;
      c.globalAlpha = Math.min(1, b.life / b.max * (b.spin ? 3 : 0.8)); c.fillStyle = b.color;
      if (b.gift != null && b.y >= b.floor && b.vy > 0) { b.y = b.floor; if (b.vy > 60) b.vy *= -0.32; else { b.vx = b.vy = b.g = 0; b.still = true; } }
      if (b.still) b.x -= move;
      if (b.gift != null) { c.globalAlpha = Math.min(1, b.life * 3); gift(c, b); }
      else if (b.draw) { c.globalAlpha = Math.min(1, b.life * 3); b.draw(c, b, move); }
      else if (b.spark) { // a firework: quick at first, then hanging in the air, with a tail
        const slow = 1 - 2.6 * dt; b.vx *= slow; b.vy *= slow; c.globalAlpha = Math.min(1, b.life * 1.7); c.strokeStyle = b.color; c.lineWidth = b.r; c.lineCap = 'round'; c.beginPath(); c.moveTo(b.x - b.vx * 0.07, b.y - b.vy * 0.07); c.lineTo(b.x, b.y); c.stroke();
      }
      else if (b.star) { c.globalAlpha = Math.min(1, b.life); sparkle(c, b); }
      else if (b.what) { c.globalAlpha = Math.min(1, b.life * 2); c.font = `${b.r}px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; c.textAlign = 'center'; c.fillText(b.what, b.x + Math.sin(b.life * 5 + b.sway) * 6, b.y); }
      else if (b.spin) { c.save(); c.translate(b.x, b.y); c.rotate(b.life * b.spin); c.fillRect(-b.r, -b.r / 2 * Math.abs(Math.sin(b.life * b.spin)), b.r * 2, b.r * Math.abs(Math.sin(b.life * b.spin)) + 1); c.restore(); }
      else dot(c, b.x, b.y, b.r);
    }
    c.globalAlpha = 1;
  }
}

const HORN = new Path2D(HORN_PATH), spring = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const mod = (a, n) => ((a % n) + n) % n;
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
export const drawTuk = (c, t, time = 0) => tuk(c, t, { shade: 'rgba(20,12,35,.3)' }, false, time, time || 0.4);   // one for the buttons, standing still without a time
function tuk(c, t, P, night, time, tick) {
  const [col, dark] = COLORS[t.color], jig = t.still ? 0 : t.stall > 0 ? Math.sin(time * 60) * 1.6 : Math.sin(time * (t.rev ? 48 : 26) + t.lane) * (t.rev ? 1.2 : 0.5);
  c.fillStyle = P.shade; c.beginPath(); c.ellipse(2, 1, 64 - (t.hop || 0) * 0.5, 6, 0, 0, 7); c.fill();
  glow(c, t.look, tick);
  if (night) { const g = c.createLinearGradient(56, 0, 210, 0); g.addColorStop(0, 'rgba(255,236,170,.6)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(56, -34); c.lineTo(210, -52); c.lineTo(210, 8); c.lineTo(56, -26); c.fill(); }
  c.translate(0, -(t.hop || 0));
  wheel(c, -34, -12, 12, t.spin); wheel(c, 43, -12, 12, t.spin);
  c.save(); c.translate(-34, -12); c.rotate(t.tilt || 0); c.translate(34, 12 + jig);
  flag(c, t.look, tick);
  // cabin inside
  c.fillStyle = '#2b2338'; c.beginPath(); c.moveTo(-50, -40); c.lineTo(-46, -78); c.lineTo(17, -78); c.lineTo(38, -40); c.fill();
  // back seat, driver
  box(c, -44, -52, 22, 16, 4, '#7a4a3a');
  c.fillStyle = t.me ? '#fff7e6' : '#9fd8d2'; c.beginPath(); c.moveTo(-14, -34); c.quadraticCurveTo(-14, -56, 0, -56); c.quadraticCurveTo(9, -54, 10, -34); c.fill();
  c.strokeStyle = '#9a5b3c'; c.lineWidth = 4.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, -48); c.lineTo(14, -42); c.lineTo(26, -45); c.stroke();
  c.fillStyle = '#9a5b3c'; dot(c, 1, -64, 8.6); c.fillStyle = '#1d1626'; c.beginPath(); c.arc(0, -65.5, 9, Math.PI * 0.86, Math.PI * 1.92); c.quadraticCurveTo(2, -67, -8, -61); c.fill();
  dot(c, 5.4, -64, 1.2); c.strokeStyle = '#1d1626'; c.lineWidth = 1.3; c.beginPath(); t.stall > 0 ? c.arc(5, -57.6, 2.2, Math.PI * 1.1, Math.PI * 1.9) : c.arc(4.4, -61, 2.8, 0.2, Math.PI * 0.75); c.stroke();
  if (t.hat) santaHat(c, t.beard);
  c.strokeStyle = '#cfc8da'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(26, -47); c.lineTo(34, -32); c.stroke();
  // windscreen
  c.fillStyle = 'rgba(200,244,246,.45)'; c.beginPath(); c.moveTo(19, -78); c.lineTo(42, -42); c.lineTo(31, -42); c.lineTo(12, -78); c.fill();
  // body
  c.fillStyle = col; c.fill(BODY); paint(c, t.look, t.color);
  c.fillStyle = dark; c.beginPath(); c.moveTo(-19, -10); c.lineTo(29, -10); c.lineTo(30, -16); c.lineTo(-19.5, -16); c.fill(); c.fillRect(-58, -30, 9, 15);
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-56, -40.5, 32, 2.2); c.fillRect(22, -40.5, 21, 2.2);
  // canopy
  c.fillStyle = '#2b2338'; c.beginPath(); c.moveTo(-59, -42); c.lineTo(-55, -74); c.quadraticCurveTo(-53, -86, -42, -87); c.lineTo(8, -88); c.quadraticCurveTo(18, -88, 23, -77); c.lineTo(-40, -76); c.lineTo(-43, -42); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(-54, -78); c.quadraticCurveTo(-51, -86, -42, -87); c.lineTo(8, -88); c.quadraticCurveTo(14, -88, 18, -83); c.lineTo(-54, -78); c.fill();
  if (t.snow) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-51, -81); c.quadraticCurveTo(-52, -92, -39, -91); c.quadraticCurveTo(-28, -95, -16, -91.500); c.quadraticCurveTo(-4, -95, 7, -91.500); c.quadraticCurveTo(15, -91, 17, -84); c.quadraticCurveTo(11, -83, 8, -86); c.quadraticCurveTo(3, -81, -4, -85.500); c.quadraticCurveTo(-13, -80, -21, -85); c.quadraticCurveTo(-31, -79, -38, -84); c.quadraticCurveTo(-46, -78, -51, -81); c.fill(); }
  if (t.load) { c.save(); c.translate(-18, -90); t.load(c); c.restore(); }   // whatever is on the roof
  if (t.cargo) { bananas(c, -34, -93, 1.1); bananas(c, -14, -92, 1); }
  c.strokeStyle = dark; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -78); c.lineTo(43, -42); c.stroke();
  // the key on its side, the mark of every tuk here
  box(c, -44, -40, 15, 14, 3, '#d89200'); box(c, -44, -41.5, 15, 13, 3, '#fff7e6'); c.strokeStyle = '#2b2338'; c.lineWidth = 2; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-38.8, -31); c.lineTo(-38.8, -38); c.lineTo(-36.4, -38); c.arc(-36.2, -36, 2, -Math.PI / 2, Math.PI / 2); c.lineTo(-38.8, -34); c.moveTo(-36.6, -34); c.lineTo(-34.2, -31); c.stroke();
  sticker(c, t.look); lights(c, t.look, tick, night);
  // lamps
  c.fillStyle = '#fff3b8'; dot(c, 55, -31, 5); c.strokeStyle = '#cfc8da'; c.lineWidth = 1.6; c.beginPath(); c.arc(55, -31, 5, 0, 7); c.stroke();
  box(c, -60, -28, 4, 7, 1, t.stall > 0 || night ? '#ff5a4e' : '#a91c31');
  c.restore();
  if (t.name) {
    c.globalAlpha = 1;   // a see-through tuk still has a name you can read
    c.font = '800 15px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(t.name).width + 14; box(c, -8 - w / 2, -113, w, 20, 7, t.ready ? '#ffcf24' : t.me ? '#fff7e6' : '#2b2338');
    c.fillStyle = t.ready || t.me ? '#2b2338' : '#fff7e6'; c.fillText(t.name, -8, -102);
  } else if (t.me && !t.load) { c.fillStyle = '#ffcf24'; const b = Math.sin(time * 5) * 2; c.beginPath(); c.moveTo(-9, -108 + b); c.lineTo(9, -108 + b); c.lineTo(0, -97 + b); c.fill(); }
}
