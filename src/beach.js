// The beach at night, where Firework show is parked: the sky over Colombo, the sea, your tuk, the families on their mats and the rack
// with the rockets of the next words. Everything stands there twice, dark and lit, and the fireworks decide how much of the light one
// you see. Sizes are in "tuk units": x from the middle of the screen, y from the ground line, up is minus.
import { box, dot } from './places.js';
import { dice, grain } from './light.js';
import { drawTuk } from './scene.js';
import { glow, lights } from './trim.js';

export const GROUND = 17, SHORE = 33, HORIZON = 70;   // from the bottom of the screen, and the other two above the ground line
export const RACK = 8;                                 // where the rocket of this word stands
const SKIN = ['#8a5536', '#9c6442', '#6f4229', '#a8714d'], HAIR = '#17111f', PAINT = { red: '#e0313a', gold: '#ffb91f', blue: '#2f7de1', pink: '#f0609e', green: '#1fa86a', silver: '#cfd3e6', violet: '#8d57e0', orange: '#ff8a2b' };

// ---- people, seen from behind. arms: 0 down, 1 up
function sitter(c, p, arms) {
  const h = p.h, sh = -h * 0.66, w = h * 0.24, head = h * 0.145 + 1; c.lineCap = c.lineJoin = 'round';
  c.fillStyle = p.low; c.beginPath(); c.ellipse(0, -3.4, w * 1.75, 4.8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(10,4,24,.3)'; c.beginPath(); c.ellipse(0, -1.4, w * 1.6, 2.4, 0, 0, 7); c.fill();
  const limb = side => { const x = side * w * 0.86; c.strokeStyle = p.skin; c.lineWidth = h * 0.105; c.beginPath(); c.moveTo(x, sh + 3); if (arms) { c.lineTo(x + side * 5, sh - h * 0.17); c.lineTo(x + side * 3.4, sh - h * 0.42); } else { c.lineTo(x + side * 4.6, sh + h * 0.28); c.lineTo(x + side * 5.6, -3); } c.stroke(); c.strokeStyle = p.top; c.lineWidth = h * 0.14; c.beginPath(); c.moveTo(x, sh + 3); c.lineTo(x + side * (arms ? 3.4 : 3), arms ? sh - h * 0.09 : sh + h * 0.18); c.stroke(); };
  limb(-1); limb(1); c.fillStyle = p.top; c.beginPath(); c.moveTo(-w, sh + 3); c.quadraticCurveTo(-w * 0.8, sh - 1.5, 0, sh - 2.5); c.quadraticCurveTo(w * 0.8, sh - 1.5, w, sh + 3); c.quadraticCurveTo(w * 0.82, -h * 0.3, w * 1.05, -3); c.lineTo(-w * 1.05, -3); c.quadraticCurveTo(-w * 0.82, -h * 0.3, -w, sh + 3); c.fill();
  if (p.saree) { c.strokeStyle = p.saree; c.lineWidth = 4; c.beginPath(); c.moveTo(-w * 0.75, sh + 1); c.quadraticCurveTo(0, sh + h * 0.2, w * 0.9, -5); c.stroke(); }
  if (p.lines) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.beginPath(); for (let y = sh + 7; y < -5; y += 5) { c.moveTo(-w * 0.86, y); c.lineTo(w * 0.86, y); } c.stroke(); }
  back(c, p, sh - 1, head);
}
function back(c, p, neck, r) { // the back of a head, looking up
  c.fillStyle = p.skin; c.fillRect(-1.7, neck - 3, 3.4, 5); const y = neck - r * 1.05; dot(c, -r * 0.98, y + 1, 1.3); dot(c, r * 0.98, y + 1, 1.3); dot(c, 0, y, r); c.fillStyle = p.grey ? '#8d8794' : HAIR; c.beginPath(); c.arc(0, y - 0.5, r * 1.05, Math.PI * 0.9, Math.PI * 2.1); c.quadraticCurveTo(0, y + r * 0.95, -r, y + r * 0.2); c.fill();
  if (p.hair === 'bun') dot(c, 0, y + r * 0.35, r * 0.55); if (p.hair === 'plait') { c.strokeStyle = HAIR; c.lineWidth = 2.8; c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(1.5, neck + 3, 0, neck + 11); c.stroke(); c.fillStyle = '#ff5f9e'; dot(c, 0, neck + 11, 1.7); }
  if (p.hair === 'tails') { for (const s of [-1, 1]) { dot(c, s * r * 1.2, y + 2, r * 0.42); } } if (p.scarf) { c.fillStyle = p.scarf; dot(c, 0, y, r * 1.16); c.beginPath(); c.moveTo(-r * 1.1, y); c.lineTo(r * 1.1, y); c.lineTo(r * 1.5, neck + 6); c.lineTo(-r * 1.5, neck + 6); c.fill(); }
  if (p.cap) { c.fillStyle = p.cap; c.beginPath(); c.arc(0, y - 1, r * 1.1, Math.PI, 0); c.fill(); }
}
function kid(c, p, arms) { // on their feet, too excited to sit
  const h = p.h, hip = -h * 0.45, sh = -h * 0.72, w = h * 0.15; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = p.skin; c.lineWidth = h * 0.1; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * w * 0.55, hip); c.lineTo(s * w * 0.75, -2); } c.stroke(); c.fillStyle = '#231a2c'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * w * 0.8, -1.2, 2.7, 1.5, 0, 0, 7); c.fill(); }
  const hand = s => { c.strokeStyle = p.skin; c.lineWidth = h * 0.09; c.beginPath(); c.moveTo(s * w * 0.9, sh + 2.5); if (p.stick && s > 0) { c.lineTo(w + 5, sh + 2); c.lineTo(w + 9, sh - 5); } else if (arms) { c.lineTo(s * (w + 5), sh - 4); c.lineTo(s * (w + 4), sh - 13); } else { c.lineTo(s * (w + 3), hip + 2); } c.stroke(); }; hand(-1); hand(1);
  c.fillStyle = p.top; c.beginPath(); c.moveTo(-w, sh + 2); c.quadraticCurveTo(0, sh - 3, w, sh + 2); c.lineTo(w * (p.skirt ? 1.7 : 1.05), hip + (p.skirt ? 5 : 2)); c.lineTo(-w * (p.skirt ? 1.7 : 1.05), hip + (p.skirt ? 5 : 2)); c.fill(); if (!p.skirt) { c.strokeStyle = p.low; c.lineWidth = h * 0.15; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * w * 0.5, hip + 1); c.lineTo(s * w * 0.62, hip * 0.62); } c.stroke(); }
  back(c, p, sh, h * 0.13 + 1);
}
const mat = (color, edge, w) => c => { c.fillStyle = edge; c.beginPath(); c.ellipse(0, 1, w, 6.4, 0, 0, 7); c.fill(); c.fillStyle = color; c.beginPath(); c.ellipse(0, 0.4, w - 2.4, 5, 0, 0, 7); c.fill(); };
// x, how near to us (y), and who
const FOLK = [
  { mat: mat('#c25a3c', '#ffcf7a', 47), x: 92, y: -3 }, { x: 64, y: -4, h: 41, top: '#e9e4d8', low: '#33507c', lines: true }, { x: 90, y: -3, h: 27, top: '#ffd23e', low: '#2f9c74', hair: 'tails', eager: true }, { x: 113, y: -4, h: 38, top: '#0f6b4b', low: '#ff8a1f', saree: '#ff8a1f', hair: 'bun' },
  { x: 41, y: 4, h: 36, top: '#f05a8c', skirt: true, hair: 'plait', kid: true, stick: true, eager: true }, { mat: mat('#3c6aa0', '#cfe3f2', 34), x: 162, y: -7 }, { x: 150, y: -8, h: 39, top: '#d8323a', low: '#2f2a42', cap: '#23304f' }, { x: 173, y: -8, h: 37, top: '#1f8f8a', low: '#1f8f8a', scarf: '#c8efe6' },
  // further out, for wide screens
  { x: -205, y: -5, h: 40, top: '#5a4bd0', low: '#23304f', grey: true }, { x: -228, y: -6, h: 37, top: '#8c1f57', low: '#e0457b', saree: '#e0457b', hair: 'bun' }, { x: -178, y: 2, h: 33, top: '#ffffff', low: '#2456a8', kid: true, eager: true }, { x: 232, y: 1, h: 37, top: '#ff8a2b', low: '#23304f', kid: true, eager: true }, { x: 262, y: -5, h: 40, top: '#2f9c74', low: '#5b4a3a' }, { x: 286, y: -6, h: 37, top: '#ffd9a0', low: '#a91c31', hair: 'plait' },
  { x: -300, y: -5, h: 39, top: '#d8323a', low: '#2f2a42' }, { x: -276, y: -5, h: 26, top: '#7fe3ee', low: '#33507c', eager: true }, { x: 335, y: -5, h: 40, top: '#e9e4d8', low: '#33507c', grey: true },
].map((p, i) => ({ ...p, skin: SKIN[i % 4], beat: i * 1.7 }));

export function rocket(c, r, gone) { // the one that stands on the rack. gone: how much of its fuse has burnt; r.wet: it will not fly
  const w = 4.6 + r.size * 4.4, h = 9 + r.size * 15, color = PAINT[r.hue]; c.fillStyle = '#b58a5c'; c.fillRect(-0.8, -9, 1.6, 12); c.save(); c.translate(0, -9); const body = r.wet ? '#77718a' : color;
  c.fillStyle = body; c.beginPath(); c.roundRect(-w / 2, -h, w, h, 1.4); c.fill(); c.fillStyle = r.wet ? '#a09ab0' : r.shape ? '#ffcf24' : '#fff7e6'; for (let y = 3; y < h - 2; y += r.shape ? 4.5 : 6) { c.beginPath(); c.moveTo(-w / 2, -y); c.lineTo(w / 2, -y - 2.6); c.lineTo(w / 2, -y - 4.6); c.lineTo(-w / 2, -y - 2); c.fill(); }
  c.fillStyle = r.wet ? '#5b556c' : r.hue === 'red' ? '#ffcf24' : '#e0313a'; c.beginPath(); c.moveTo(-w / 2 - 1.2, -h); c.lineTo(0, -h - w * 1.15); c.lineTo(w / 2 + 1.2, -h); c.fill(); c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(-w / 2 + 0.7, -h + 0.5, 1.3, h - 1); c.fillStyle = 'rgba(20,4,40,.28)'; c.fillRect(w / 2 - 1.8, -h, 1.8, h); c.restore();
  if (gone < 1) { c.strokeStyle = '#efe0c0'; c.lineWidth = 1; c.lineCap = 'round'; c.beginPath(); const [x, y] = fuse(r, 1); c.moveTo(1, -9); for (let k = 0.1; k <= 1 - gone + 0.001; k += 0.1) { const f = fuse(r, 1 - k); c.lineTo(f[0], f[1]); } void x; void y; c.stroke(); }
}
const fuse = (r, gone) => { const k = 1 - gone; return [1 + k * 11, -9 + k * 7 + Math.sin(k * 6) * 1.8]; };   // where its spark is

export function createBeach(scene) {
  let sprites = null, key = '', drawnAt = -9, sway = 0; const W = 70, H = 66;
  const both = (name, w, h, draw) => [0, 1].map(lit => scene.stamp(`${name} ${lit}`, w, h, c => { draw(c); if (!lit) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16,9,46,.7)'; c.fillRect(-w, -h, w * 3, h * 3); } }));
  const show = (pair, x, y, light) => { const { c } = scene; scene.lay(pair[0], x, y); if (light > 0.02) { c.globalAlpha = Math.min(0.9, light * 1.15); scene.lay(pair[1], x, y); c.globalAlpha = 1; } };

  function backdrop(c, w, h) { // sky, stars, a thin moon and the town along the shore
    let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#080720'); g.addColorStop(0.55, '#171040'); g.addColorStop(0.86, '#3a1d57'); g.addColorStop(1, '#6b3560'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const r = dice(11); for (let i = 0; i < w * h / 520; i++) { c.globalAlpha = 0.15 + r() ** 2 * 0.75; c.fillStyle = r() > 0.8 ? '#ffd9b0' : '#eef0ff'; dot(c, r() * w, r() * h * 0.8, 0.25 + r() ** 3 * 0.75); } c.globalAlpha = 1;
    const mx = w / 2 - 128, my = Math.min(h * 0.42, 92); g = c.createRadialGradient(mx, my, 6, mx, my, 34); g.addColorStop(0, 'rgba(255,232,200,.3)'); g.addColorStop(1, 'rgba(255,232,200,0)'); c.fillStyle = g; dot(c, mx, my, 34); c.fillStyle = '#ffeccb'; c.beginPath(); c.arc(mx, my, 9, -1.9, 1.7); c.quadraticCurveTo(mx + 6, my - 1, mx - 3, my - 8.6); c.fill();
    const mid = w / 2, town = (x0, x1, high, seed) => { const q = dice(seed); for (let x = x0; x < x1;) { const bw = 5 + q() * 11, bh = high * (0.3 + q() * 0.7) * Math.min(1, (x - x0 + 16) / 40, (x1 - x + 10) / 60 + 0.25); c.fillStyle = '#1a1036'; c.fillRect(x, h - bh, bw, bh); for (let y = h - bh + 2.5; y < h - 2; y += 3.4) for (let a = x + 1.4; a < x + bw - 1.6; a += 2.8) if (q() > 0.52) { c.fillStyle = ['rgba(255,214,130,.85)', 'rgba(255,240,205,.7)', 'rgba(150,200,255,.6)'][Math.floor(q() * 3)]; c.fillRect(a, y, 1.2, 1.5); } x += bw + q() * 2; } };
    town(mid + 70, w + 10, 38, 5); town(-10, mid - 190, 24, 9);
    const lx = mid + 118; c.fillStyle = '#241645'; c.beginPath(); c.moveTo(lx - 2.6, h); c.lineTo(lx - 1.2, h - 62); c.lineTo(lx + 1.2, h - 62); c.lineTo(lx + 2.6, h); c.fill(); c.fillStyle = '#d064b8'; c.beginPath(); c.ellipse(lx, h - 66, 7.5, 6.5, 0, Math.PI, 0); c.quadraticCurveTo(lx + 5, h - 60, lx, h - 59); c.quadraticCurveTo(lx - 5, h - 60, lx - 7.500, h - 66); c.fill(); c.fillStyle = '#7fe08a'; c.fillRect(lx - 6, h - 66.500, 12, 1); c.strokeStyle = '#8f7fb8'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(lx, h - 72); c.lineTo(lx, h - 86); c.stroke(); c.fillStyle = '#ff6a5a'; dot(c, lx, h - 86, 1);   // the Lotus Tower
  }
  function water(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#4b2a5c'); g.addColorStop(0.22, '#251a52'); g.addColorStop(1, '#0d0d30'); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = dice(21);
    for (let i = 0; i < 60; i++) { const y = 1 + r() ** 1.5 * h, x = r() * w; c.fillStyle = `rgba(170,160,230,${0.05 + r() * 0.13})`; c.fillRect(x, y, 5 + r() * 16 * (0.5 + y / h), 0.6 + y / h * 0.6); }
    for (let i = 0; i < 26; i++) { const x = w / 2 + 74 + r() * (w / 2 - 74); c.fillStyle = `rgba(255,205,130,${0.08 + r() * 0.16})`; c.fillRect(x, 1 + r() * 13, 2 + r() * 4, 0.8); }
  }
  function sand(c, w, h, lit) {
    const g = c.createLinearGradient(0, 0, 0, h); if (lit) { g.addColorStop(0, '#b08a6c'); g.addColorStop(1, '#d3aa7c'); } else { g.addColorStop(0, '#33254c'); g.addColorStop(0.35, '#4a3452'); g.addColorStop(1, '#3a2a4a'); } c.fillStyle = g; c.beginPath(); c.moveTo(0, 5); for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, 4 + Math.sin(x * 0.021) * 2.2 + Math.sin(x * 0.053) * 1); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    const r = dice(33); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.3; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    for (let i = 0; i < w / 5; i++) { const y = 9 + r() * (h - 12), x = r() * w, k = 0.6 + y / h; c.fillStyle = 'rgba(12,4,30,.24)'; c.beginPath(); c.ellipse(x, y, 3.6 * k, 1.1 * k, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,230,200,.1)'; c.beginPath(); c.ellipse(x + 0.8, y + 1.1 * k, 3 * k, 0.6 * k, 0, 0, 7); c.fill(); }
    const page = scene.night ? '29,27,38' : '60,58,69', q = c.createLinearGradient(0, h - 15, 0, h - 1); q.addColorStop(0, `rgba(${page},0)`); q.addColorStop(1, `rgb(${page})`); c.fillStyle = q; c.fillRect(0, h - 15, w, 16); c.globalCompositeOperation = 'source-over';
  }
  function palm(c) { // leaning out over the sand. 120 by 190, its foot at 84, 186
    c.strokeStyle = '#4a3350'; c.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const k = i / 26, x = q => 84 - Math.sin(q * 1.35) * 30, y = q => 187 - q * 142; c.lineWidth = 7.4 - k * 3.6; c.strokeStyle = i % 2 ? '#5b4058' : '#4a3350'; c.beginPath(); c.moveTo(x(k), y(k)); c.lineTo(x(k + 0.045), y(k + 0.045)); c.stroke(); }
    const [x, y] = [55, 45]; for (const [a, l, d] of [[-2.9, 46, 24], [-2.35, 47, 14], [-1.75, 40, 5], [-1.1, 44, 10], [-0.55, 50, 19], [-0.05, 47, 32], [3.35, 40, 36]]) { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l * 0.7 + d, mx = x + Math.cos(a) * l * 0.55, my = y + Math.sin(a) * l * 0.75 - 6; for (let i = 0; i <= 15; i++) { const k = i / 15, px = (1 - k) ** 2 * x + 2 * k * (1 - k) * mx + k * k * ex, py = (1 - k) ** 2 * y + 2 * k * (1 - k) * my + k * k * ey, long = 13 * Math.sin(0.35 + k * 2.6); c.strokeStyle = i % 2 ? '#2f7a55' : '#256547'; c.lineWidth = 1.7; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + s * long * 0.35, py + long * 0.35, px + s * long * 0.4 + Math.cos(a) * 3, py + long); c.stroke(); } } }
    c.fillStyle = '#ff9d2e'; for (const [a, b] of [[-4, 5], [3, 6], [0, 9]]) dot(c, x + a, y + b, 3.6);
  }
  // your own tuk, dirt and trims and all
  function tuk(o) {
    const { s, d } = scene, k = 0.82 * s * d, now = `${o.color} ${o.look} ${s} ${o.mud?.version} ${o.hat}`; if (key === now && scene.time - drawnAt < 0.4) return sprites; key = now; drawnAt = scene.time;
    sprites ||= [0, 1].map(() => document.createElement('canvas')); sprites.forEach((v, lit) => { v.width = Math.ceil(156 * k); v.height = Math.ceil(128 * k); const c = v.getContext('2d'); c.setTransform(k, 0, 0, k, 76 * k, 116 * k); c.save(); drawTuk(c, { me: true, load() { /* nothing up there tonight */ }, still: true, lane: 0, color: o.color, look: o.look, dirt: o.mud, hat: o.hat, hop: 0 }, 1); c.restore(); if (!lit) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(14,8,42,.6)'; c.fillRect(0, 0, v.width, v.height); } }); return sprites;
  }

  // o: { sky: the fireworks, time, color, look, mud, hat, rack: [rockets], shift: 1 to 0 while the rack moves up, gone, spark, joy }
  return {
    base: () => scene.H - GROUND * scene.s, top: () => -(scene.H / scene.s - GROUND), half: () => scene.W / scene.s / 2,
    draw(dt, o) {
      const { c, s, d, W: wide, H: high } = scene, w = wide / s, base = high - GROUND * s, X = x => wide / 2 + x * s, Y = y => base + y * s, y0 = Y(-HORIZON), y1 = Y(-SHORE), { sky } = o, still = scene.calm, light = sky.light.a, t = o.time; sway += dt;
      c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      scene.lay(scene.stamp('b-sky', w + 1, y0 / s + 1, q => backdrop(q, w + 1, y0 / s + 1), 'solid'), 0, 0); if (!still) { const r = dice(5); c.fillStyle = '#fff4e6'; for (let i = 0; i < 8; i++) { c.globalAlpha = 0.45 + 0.45 * Math.sin(sway * (1.3 + r()) + i * 2); dot(c, r() * wide, r() * y0 * 0.6, 1.1 * s); } c.globalAlpha = 1; }
      sky.back(c, base); scene.lay(scene.stamp('b-sea', w + 1, HORIZON - SHORE + 8, q => water(q, w + 1, HORIZON - SHORE + 8), 'solid'), 0, y0);
      if (light > 0.01) { const g = c.createLinearGradient(0, y0, 0, y1 + 8 * s); g.addColorStop(0, `rgba(${sky.light.rgb},.5)`); g.addColorStop(1, `rgba(${sky.light.rgb},.12)`); c.globalCompositeOperation = 'lighter'; c.globalAlpha = light * 0.55; c.fillStyle = g; c.fillRect(0, y0, wide, y1 - y0 + 8 * s); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      sky.mirror(c, y0, y1 + 5 * s, 215 * s, sway);
      // a fishing boat with its lamp, rocking
      { const x = X(-62), y = Y(-HORIZON + 7) + (still ? 0 : Math.sin(sway * 0.9) * 1.1 * s); c.save(); c.translate(x, y); c.scale(s, s); c.rotate(still ? 0 : Math.sin(sway * 0.7) * 0.05); c.fillStyle = '#120b28'; c.beginPath(); c.moveTo(-15, -3); c.quadraticCurveTo(0, 0.5, 16, -5); c.quadraticCurveTo(10, 3, 0, 3); c.quadraticCurveTo(-10, 3, -15, -3); c.fill(); c.fillRect(-1, -15, 1.1, 14); c.lineWidth = 0.7; c.strokeStyle = '#120b28'; c.beginPath(); c.moveTo(-0.5, -15); c.lineTo(12, -4.500); c.stroke(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,205,120,.2)'; dot(c, 0.5, -10, 6); c.fillStyle = '#ffe2a0'; dot(c, 0.5, -10, 1.3); c.fillStyle = 'rgba(255,205,120,.3)'; for (let i = 0; i < 4; i++) c.fillRect(-2 + (still ? 0 : Math.sin(sway * 2 + i) * 1.5), 5 + i * 3, 4 - i * 0.5, 0.9); c.restore(); }
      // the sand, and waves that come and go on it
      const deep = SHORE + GROUND + 6, beach = [0, 1].map(lit => scene.stamp(`b-sand ${lit}`, w + 1, deep, q => sand(q, w + 1, deep, lit))), ys = Y(-SHORE - 3); show(beach, 0, ys, light * 0.8);
      for (let i = 0; i < 2; i++) { const k = still ? 0.45 : (sway * 0.13 + i * 0.5) % 1, wash = Math.sin(k * Math.PI), y = Y(-SHORE - 5 + wash * 8.5); c.globalAlpha = (0.2 + 0.36 * light) * Math.min(1, wash * 1.6); c.strokeStyle = '#efeaff'; c.lineWidth = (1 + wash * 0.9) * s; c.lineCap = 'round'; c.beginPath(); for (let x = -8; x <= wide + 8; x += 11 * s) { const u = x / s, q = y + (Math.sin(u * 0.045 + i * 2) * 2 + Math.sin(u * 0.13 + i) * 0.9) * s; if (x < 0) c.moveTo(x, q); else c.lineTo(x, q); } c.stroke(); } c.globalAlpha = 1;
      if (w / 2 > 150) { const p = both('b-palm', 130, 190, palm), px = Math.min(w / 2 - 66, 330); show(p, X(px), Y(-187), light * 0.55); }
      sky.front(c, base);
      // your tuk, with its own lights on
      const car = tuk(o), k = 0.82, tx = X(-116), ty = Y(-2), hop = still ? 0 : (o.joy || 0) * Math.abs(Math.sin(t * 9)) * 2.2 * s; c.globalAlpha = 0.5; c.fillStyle = '#0a0420'; c.beginPath(); c.ellipse(tx, ty + 1 * s, 58 * s, 5 * s, 0, 0, 7); c.fill(); c.globalAlpha = 1;
      c.drawImage(car[0], tx - 76 * k * s, ty - 116 * k * s - hop, car[0].width / d, car[0].height / d); if (light > 0.02) { c.globalAlpha = Math.min(0.85, light * 1.1); c.drawImage(car[1], tx - 76 * k * s, ty - 116 * k * s - hop, car[1].width / d, car[1].height / d); c.globalAlpha = 1; }
      c.save(); c.translate(tx, ty - hop); c.scale(k * s, k * s); glow(c, o.look, still ? 0.4 : t); lights(c, o.look, still ? 0.4 : t, true); c.restore();
      // the rack: the next words, with this one in front
      c.save(); c.translate(X(RACK), Y(2)); c.scale(s, s); c.fillStyle = 'rgba(8,2,26,.45)'; c.beginPath(); c.ellipse(-22, 3.4, 40, 3.6, 0, 0, 7); c.fill();
      for (let i = o.rack.length - 1; i >= 0; i--) { const r = o.rack[i], at = i + (still ? 0 : o.shift), x = -at * 15.5, a = Math.min(1, (3.75 - at) * 2); if (a <= 0) continue; const z = i ? 0.8 : 0.8 + 0.2 * (1 - o.shift); c.save(); c.globalAlpha = a * (i ? 0.72 : 1); c.translate(x, 0); if (i === 0 && r.wet) c.rotate(0.4); c.scale(z, z); rocket(c, r, i ? 0 : o.gone); c.restore(); }
      c.globalAlpha = 1; box(c, -57, -5, 68, 4, 1.4, '#6f4c33'); box(c, -57, -5, 68, 1.3, 0.6, '#a87a52'); for (const x of [-52, 5]) box(c, x, -2, 3, 6, 0.8, '#553823');
      if (o.rack[0] && o.gone > 0 && o.gone < 1 && !o.rack[0].wet) { const [x, y] = fuse(o.rack[0], o.gone); spark(c, x, y, 4.4, still); } c.restore();
      // everybody looks up
      const lift = still ? 0 : 1; for (const p of FOLK) {
        if (Math.abs(p.x) > w / 2 + 30) continue; const x = X(p.x), y = Y(p.y); if (p.mat) { show(both('b-mat' + p.x, 100, 14, q => { q.translate(50, 7); p.mat(q); }), x - 50 * s, y - 7 * s, light); continue; }
        const up = (o.joy || 0) > (p.eager ? 0.3 : 0.62) ? 1 : 0, bob = lift * (p.eager ? 1 : 0.35) * (o.joy || 0) * Math.abs(Math.sin(t * 7 + p.beat)) * (p.kid ? 7 : 2.2), nod = lift * Math.sin(t * 0.8 + p.beat) * 0.35; const o2 = both(`b-folk ${p.x} ${up}`, W, H, q => { q.translate(W / 2, H - 4); (p.kid ? kid : sitter)(q, p, up); });
        show(o2, x - W / 2 * s, y - (H - 4 + bob + nod) * s, light); if (p.stick) { c.save(); c.translate(x, y - (bob + nod) * s); c.scale(s, s); const w2 = p.h * 0.15, hx = w2 + 9, hy = -p.h * 0.72 - 5; c.strokeStyle = '#b9b3c9'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 4, hy - 11); c.stroke(); if (o.spark) spark(c, hx + 4, hy - 11, 9, still); else if (!still) { c.fillStyle = 'rgba(190,180,215,.25)'; dot(c, hx + 4 + Math.sin(t * 2) * 1.5, hy - 16, 2); dot(c, hx + 4 + Math.sin(t * 2 + 1) * 2.5, hy - 21, 2.8); } c.restore(); }
      }
    },
  };
  function spark(c, x, y, r, still) { // a sparkler, or the end of a burning fuse
    c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter'; const o = scene.stamp('b-spark', 30, 30, q => { const g = q.createRadialGradient(15, 15, 0, 15, 15, 15); g.addColorStop(0, 'rgba(255,226,150,.9)'); g.addColorStop(0.3, 'rgba(255,180,80,.35)'); g.addColorStop(1, 'rgba(255,150,40,0)'); q.fillStyle = g; q.fillRect(0, 0, 30, 30); }); c.drawImage(o, -r * 1.7, -r * 1.7, r * 3.4, r * 3.4); c.strokeStyle = '#fff3c4'; c.lineWidth = 0.7; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 9; i++) { const a = still ? i * 0.7 : Math.random() * 6.283, b = r * (still ? 0.7 : 0.3 + Math.random() * 0.8), q = b * 0.35; c.moveTo(Math.cos(a) * q, Math.sin(a) * q); c.lineTo(Math.cos(a) * b, Math.sin(a) * b); } c.stroke(); c.fillStyle = '#fffbe8'; dot(c, 0, 0, r * 0.16); c.restore();
  }
}
