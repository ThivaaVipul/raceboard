// Washing your tuk in My tuk: a sponge under your finger, suds that slide down, brown drops, and a bucket of water at the end.
import { dice } from './light.js';
import { box, dot } from './places.js';
import { BODY, stamp } from './trim.js';

const rand = (a, b) => a + Math.random() * (b - a), MANY = 110, TIME = 1.55, WET = 0.34;   // WET: when the thrown water arrives
const BUBBLES = [[[0, 0, 5.4], [-5, 2, 3.6], [4.6, 2.6, 4], [1.4, -4.4, 3.2], [-3, -3.4, 2.6], [6.6, -1.6, 2.2]], [[0, 1, 4.6], [5, -1, 3.8], [-4.8, -0.6, 4.2], [0.6, 5, 3], [-1.8, -4.8, 2.8]], [[1, 0, 3.8], [-3.6, 1.6, 3.2], [3, 4, 2.4], [-1, -4, 2.2], [5, -2.6, 1.8]]];
const bubbles = (c, n) => { for (const [x, y, r] of BUBBLES[n]) { c.fillStyle = 'rgba(236,247,255,.8)'; dot(c, x, y, r); } for (const [x, y, r] of BUBBLES[n]) { c.fillStyle = 'rgba(255,255,255,.92)'; dot(c, x - r * 0.1, y - r * 0.14, r * 0.74); c.strokeStyle = 'rgba(120,170,215,.55)'; c.lineWidth = 0.55; c.beginPath(); c.arc(x, y, r * 0.93, 0.1, 2.2); c.stroke(); c.strokeStyle = 'rgba(255,170,215,.5)'; c.beginPath(); c.arc(x, y, r * 0.8, 2.6, 3.8); c.stroke(); c.fillStyle = '#ffffff'; dot(c, x - r * 0.36, y - r * 0.4, r * 0.2); } };
function pail(c, foam) { // a blue bucket, as in every yard
  if (foam) { c.fillStyle = 'rgba(6,2,16,.34)'; c.beginPath(); c.ellipse(0, 0, 16, 3, 0, 0, 7); c.fill(); } const g = c.createLinearGradient(-13, 0, 13, 0); g.addColorStop(0, '#1f63bd'); g.addColorStop(0.35, '#5aa2f5'); g.addColorStop(1, '#194f98'); c.fillStyle = g; c.beginPath(); c.moveTo(-13, -23); c.lineTo(13, -23); c.lineTo(9.500, 0); c.quadraticCurveTo(0, 2.6, -9.500, 0); c.fill();
  c.fillStyle = '#123f7c'; c.beginPath(); c.ellipse(0, -23, 13, 3.4, 0, 0, 7); c.fill(); c.fillStyle = '#bfe6f5'; c.beginPath(); c.ellipse(0, -22.600, 11.2, 2.5, 0, 0, 7); c.fill(); c.strokeStyle = '#7db8fb'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -23, 13, 3.4, 0, 0, 7); c.stroke(); c.strokeStyle = '#d9dce6'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-12.600, -22); c.quadraticCurveTo(0, -6, 12.600, -22); c.stroke();
  if (foam) for (const [x, n, k] of [[-6, 2, 0.8], [5, 0, 0.7], [0, 1, 0.75]]) { c.save(); c.translate(x, -25); c.scale(k, k); bubbles(c, n); c.restore(); }
}
function sponge(c) { box(c, -10, -6, 20, 13, 4, '#e0a21a'); box(c, -10, -8, 20, 12, 4, '#ffd95a'); c.fillStyle = 'rgba(190,130,10,.55)'; for (const [x, y, r] of [[-6, -4, 1.4], [-1, -1, 1.1], [4, -5, 1.5], [6.500, 0, 1], [-4, 1.5, 0.9], [1, -5.500, 0.8]]) dot(c, x, y, r); }

const ROPES = (r => Array.from({ length: 46 }, () => [r(), r(), r(), r()]).sort((a, b) => b[2] - a[2]))(dice(29));   // the thrown water: how far, how low, how thick, how late
export function createWash({ mud, scene, sounds, save, say, shine, view, stage, button }) {
  let suds = [], drips = [], start = 0, hand = null, last = null, end = 0, auto = 0, still = 0, pool = 0, gleam = 9, tint = 0, heard = 0, tuk = null;
  const dirty = () => mud.total() > 0.045, open = () => view() === 'garage', done = () => start ? Math.max(0, Math.min(1, 1 - mud.total() / start)) : 1;
  const foam = (x, y, r = rand(0.55, 1.1)) => { if (suds.length >= MANY) suds.shift(); suds.push({ x: x + rand(-5, 5), y: y + rand(-5, 5), r, n: Math.floor(rand(0, 3)), life: rand(1.1, 2.2), max: 2.2, turn: rand(0, 6) }); };
  function rub(x, y) { // from where the sponge was to here
    const from = last || [x, y], far = Math.hypot(x - from[0], y - from[1]), steps = Math.max(1, Math.ceil(far / 5)); let off = 0; last = [x, y]; if (end) return;
    for (let i = 1; i <= steps; i++) { const px = from[0] + (x - from[0]) * i / steps, py = from[1] + (y - from[1]) * i / steps; off += mud.wipe(px, py, 15, 0.17); if (px > -66 && px < 68 && py > -94 && py < 2 && Math.random() < 0.8) foam(px, py); }
    if (off) { heard = 0.22; tint = Math.min(1, tint + off * 0.04); pool = Math.min(1, pool + off * 0.02); if (!scene.calm) for (let n = Math.min(3, off * 1.2) + Math.random(); n >= 1 && drips.length < 90; n--) drips.push({ x: x + rand(-13, 13), y: Math.min(-6, y + rand(0, 10)), vy: rand(4, 26), brown: Math.random() < 0.75, r: rand(0.7, 1.7) }); }
    else if (far > 2) heard = Math.max(heard, 0.12); paint(); if (start && mud.total() < Math.max(0.035, start * 0.13)) rinse();
  }
  function rinse() { // the bucket goes over it, and that is that
    if (end) return; auto = 0; hand = null; if (scene.calm) return finish(); end = 0.001; sounds.bucket(); paint();
  }
  function finish() { mud.clear(); mud.washes++; start = 0; suds = []; save(); gleam = 0; document.body.removeAttribute('data-wash'); shine(); sounds.shine(); paint(); say(mud.washes === 1 ? 'Clean and shining! It gets dirty again on the road, sooner in the rain.' : 'Clean and shining!'); }
  const paint = () => { const on = open() && !!start && !end; button.hidden = !on; if (!on) return; const k = Math.floor(done() * 100 / 0.87), text = k < 4 ? 'Wash it' : `${Math.min(99, k)}% clean`; if (button.lastChild.textContent !== text) button.lastChild.textContent = text; button.style.setProperty('--done', Math.min(100, k) + '%'); };
  button.onclick = () => { if (auto || end) return; if (scene.calm) return finish(); last = null; auto = 0.001; sounds.pop(0); };
  const at = e => { const r = stage.getBoundingClientRect(); return scene.local(e.clientX - r.left, e.clientY - r.top, tuk); };
  stage.addEventListener('pointerdown', e => { if (!open() || !start || end || !tuk || e.target.closest('button')) return; auto = 0; hand = e.pointerId; last = null; try { stage.setPointerCapture(hand); } catch { /* already gone */ } rub(...at(e)); });
  stage.addEventListener('pointermove', e => { if (e.pointerId === hand && tuk) for (const q of e.getCoalescedEvents?.() || [e]) if (hand != null) rub(...at(q)); });
  for (const k of ['pointerup', 'pointercancel']) stage.addEventListener(k, e => { if (e.pointerId === hand) { hand = last = null; if (start) say(done() > 0.05 ? 'Keep rubbing. Every spot has to go.' : 'Rub your tuk with your finger to wash it.'); } });

  return {
    muddy: () => mud.total() > 0.4, get busy() { return open() && (!!start || end > 0); },
    open() { start = dirty() ? mud.total() : 0; end = auto = 0; hand = last = null; suds = []; drips = []; pool = tint = 0; paint(); return !!start; },
    close() { start = end = auto = 0; hand = last = null; suds = []; drips = []; sounds.scrub(0); paint(); },
    // One moment. Gives back how fast the tuk may roll: it stands still while you wash it.
    step(dt, t) {
      tuk = t; const wash = open() && (start || end); still += ((wash ? 1 : 0) - still) * Math.min(1, dt * 5); gleam += dt; heard = Math.max(0, heard - dt); sounds.scrub(heard ? Math.min(1, heard * 6) : 0); if (!open()) { t.suds = null; return 1 - still; }
      if (auto) { auto += dt; const k = auto / 3, n = Math.floor(k * 9.999), row = n % 5, f = k * 9.999 - n, x = -62 + 126 * (n % 2 ? 1 - f : f); if (k >= 1) { auto = 0; last = null; rinse(); } else rub(x, -84 + row * 18.500); }
      if (end) { const was = end; end += dt; if (was < WET && end >= WET) { sounds.splash(); for (let i = 0; i < 26; i++) foam(rand(-58, 60), rand(-84, -8), rand(0.6, 1.2)); mud.clear(); tint = 0; for (const s of suds) s.slide = rand(70, 150); for (let i = 0; i < 40; i++) drips.push({ x: rand(-60, 62), y: rand(-80, -14), vy: rand(10, 80), r: rand(0.8, 1.9) }); } if (end > TIME) { end = 0; finish(); } }
      suds = suds.filter(s => { s.life -= dt; s.slide = (s.slide ?? rand(1, 5)) + dt * 9; s.y += s.slide * dt; return s.life > 0 && s.y < 3; });
      drips = drips.filter(d => { d.vy += 260 * dt * (d.y > -9 ? 2 : 0.35); d.y += d.vy * dt; return d.y < 2; }); if (!start && !end) pool = Math.max(0, pool - dt * 0.35);
      t.suds = suds.length || drips.length || start || end || gleam < 1.4 || pool ? draw : null; return scene.calm ? 1 : 1 - still;
    },
  };

  function draw(c) { // in the tuk's own units, over everything
    if (pool > 0.02) { c.save(); c.globalAlpha = 0.5 * Math.min(1, pool * 2); c.fillStyle = tint > 0.1 ? '#8a6a48' : '#a9d3e6'; c.beginPath(); c.ellipse(4, 5, 34 + pool * 44, 3 + pool * 3.6, 0, 0, 7); c.fill(); c.globalAlpha *= 0.6; c.fillStyle = '#eaf7ff'; c.beginPath(); c.ellipse(-14, 4.2, 16 + pool * 12, 1.1, 0, 0, 7); c.fill(); c.restore(); }
    for (const d of drips) { c.fillStyle = d.brown ? 'rgba(112,76,44,.85)' : 'rgba(214,238,250,.9)'; c.beginPath(); c.ellipse(d.x, d.y, d.r * 0.7, d.r + Math.min(4, d.vy * 0.03), 0, 0, 7); c.fill(); }
    for (const s of suds) { const k = s.r * Math.min(1, (s.max - s.life + 0.05) * 9, s.life * 3); c.save(); c.globalAlpha = Math.min(1, s.life * 2.4); c.translate(s.x, s.y); c.rotate(s.turn); c.scale(k, k); stamp(c, `suds ${s.n}`, [-11, -11, 22, 22], p => bubbles(p, s.n)); c.restore(); }
    if (start && !end) { c.save(); c.translate(-92, 12); stamp(c, 'pail', [-18, -36, 36, 42], p => pail(p, true)); c.restore(); }
    if (end) water(c, end / TIME);
    if ((hand != null || auto) && last) { c.save(); c.translate(last[0], last[1] - (hand != null ? 7 : 0)); c.rotate(Math.sin(last[0] * 0.12) * 0.22); stamp(c, 'sponge', [-12, -10, 24, 20], sponge); c.translate(0, 6); c.scale(0.62, 0.5); bubbles(c, 1); c.restore(); }
    if (gleam < 0.95) { c.save(); c.clip(BODY); const x = -100 + gleam / 0.95 * 230; c.globalAlpha = 0.85; c.translate(x, 0); stamp(c, 'gleam', [-26, -46, 60, 42], p => { const g = p.createLinearGradient(-20, 0, 24, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); p.transform(1, 0, -0.45, 1, -10, 0); p.fillStyle = g; p.fillRect(-60, -46, 130, 42); }); c.restore(); }
  }
  function water(c, k) { // the bucket swings up on the left and its water crosses the tuk
    const swing = Math.min(1, k * 4.4); c.save(); c.translate(-92 + swing * 6, 12 - swing * 62); c.rotate(swing * 1.75); c.globalAlpha = Math.min(1, (1 - k) * 5); stamp(c, 'pail 0', [-18, -36, 36, 42], p => pail(p, false)); c.restore();
    const f = (k - 0.12) / 0.5; if (f <= 0 || f >= 1.1) return; const fade = Math.min(1, (1.1 - f) * 3.2);
    // a sheet that tears into ropes and drops: every rope flies its own arc from the bucket
    c.lineCap = 'round'; for (const [q, z, w, n] of ROPES) {
      const t = Math.min(1.25, f * 1.3 - n * 0.16), old = Math.max(0, f * 1.45 - 0.42 - w * 0.12 - n * 0.1); if (t <= 0 || old >= t) continue; const at = u => [-69 + u * (83 + q * 74), -50 - Math.sin(Math.min(1, u) * 2.5) * (34 - z * 26) + u * u * z * 62 - (1 - z) * u * 16], p = at(t), o = at(old), m = at((t + old) / 2), thin = w ** 2;
      c.globalAlpha = fade * (0.3 + (1 - thin) * 0.55); c.strokeStyle = w > 0.55 ? '#b4e2f6' : w > 0.25 ? '#d8f1fb' : '#ffffff'; c.lineWidth = (1 + thin * 13) * (1.1 - t * 0.35); c.beginPath(); c.moveTo(...o); c.quadraticCurveTo(2 * m[0] - (o[0] + p[0]) / 2, 2 * m[1] - (o[1] + p[1]) / 2, ...p); c.stroke();
      c.globalAlpha = fade * 0.95; c.fillStyle = '#ffffff'; dot(c, p[0] + 2 + w * 9, p[1] + (q - 0.5) * 12, 0.7 + n * 1.5); dot(c, o[0] - 3, o[1] + n * 9, 0.6 + q);
    }
    for (let i = 0; i < 16; i++) { const q = (i * 0.618) % 1, t = f - 0.3 - q * 0.2; if (t <= 0) continue; const a = -2.9 + q * 2.6; c.globalAlpha = fade * 0.8; c.fillStyle = '#e4f6ff'; dot(c, -20 + i * 5 + Math.cos(a) * t * 60, -78 + Math.sin(a) * t * 52 + t * t * 120, 1 + q * 1.5); }   // what bounces off the roof
    c.globalAlpha = 1;
  }
}
