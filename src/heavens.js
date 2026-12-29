// The sky over the yard and the light that falls out of it. The yard itself is painted in plain daylight; when all of it stands, one veil of
// shade and colour is laid over everything at once, thin where a lamp burns, and then the sky is painted behind. So nothing can stand in a light of its own.
import { cloud, dice, sun } from './light.js';
import { colorsOf, dot } from './places.js';
import { clock, clouds, ease, full, lightAt, moonAge, pick } from './hours.js';

const TINTS = { day: ['rgba(255,255,255,', 'rgba(246,250,253,', 'rgba(178,206,224,'], warm: ['rgba(255,232,200,', 'rgba(250,178,152,', 'rgba(184,118,150,'], dusk: ['rgba(238,140,150,', 'rgba(136,86,150,', 'rgba(74,52,118,'], night: ['rgba(112,110,172,', 'rgba(60,58,116,', 'rgba(32,30,76,'], grey: ['rgba(214,222,230,', 'rgba(158,172,186,', 'rgba(106,122,140,'] };
const rgb = c => `rgb(${c.map(Math.round)})`, rgba = (c, a) => `rgba(${c.map(Math.round)},${a})`, rand = (a, b) => a + Math.random() * (b - a), MAP = 0.4;   // how fine the veil is

export function createHeavens(scene, W, turned, changed) { // W: how wide the yard is. turned: the sun went over to the other side. changed: other weather is on its way
  let kind = '', now = null, left = 0, seen = -1e9, set = null, L = null, key = '', veil = null, tick = 0, star = null, wish = 9, from = Math.random() * 3000, moon = moonAge(), tone = Math.floor(Math.random() * 4), side = 0;
  const hour = () => set?.h ?? clock(), dry = () => scene.calm || !!scene.feast?.air || !!scene.feast?.snow, spell = () => rand(75, 150);
  const measure = () => { L = lightAt(hour(), now, tone, moon); if (side && side !== L.side) turned(); side = L.side; key = [L.all, L.lamps, L.low, ...L.air].map(v => v.toFixed(2)).join(); };
  function arrive() { // you come home. The weather of a moment ago is still there
    if (!kind || performance.now() - seen > 240000 || set?.id && set.id !== kind || dry() && kind === 'rain') { kind = set?.id || pick(hour(), kind, dry()); if (dry() && kind === 'rain') kind = 'grey'; now = full(kind); left = spell(); moon = moonAge(); } measure();
  }
  function step(dt) {
    if (!now) arrive(); seen = performance.now(); if (!set?.id && (left -= dt) < 0) { kind = pick(hour(), kind, dry()); left = spell(); changed(); } if (scene.calm) now = full(kind); else ease(now, kind, 1 - Math.exp(-dt * 0.32)); if ((tick -= dt) < 0) { tick = 0.25; measure(); }
    if (scene.calm) star = null; else if (star) { if ((star.t += dt) > 0.9) star = null; } else if (L.stars > 0.6 && (wish -= dt) < 0) { wish = rand(9, 22); star = { t: 0, x: rand(0.15, 0.8), y: rand(0.08, 0.4) }; }
  }
  const sheet = (name, w, h, draw) => scene.stamp('yard sky ' + name, w, h, draw);

  // Painted behind everything, so what is nearest comes first. shift: how far you have looked, wallY: where the wall ends
  function sky(shift, wallY) {
    const { c, s, W: wide, H: high, time, calm } = scene, P = colorsOf('colombo', false), foot = Math.max(150 * s, wallY); c.save(); c.setTransform(scene.d, 0, 0, scene.d, 0, 0); c.globalCompositeOperation = 'destination-over';
    if (L.h > 5.6 && L.h < 18.9 && now.rain < 0.4) scene.crows(wallY - 60 * s);
    const mixed = Object.entries(clouds(L)).filter(([, a]) => a > 0.02).sort((a, b) => a[1] - b[1]), many = 9; for (let i = 0; i < many; i++) { // more of them when it is grey
      const a = Math.min(1, now.cloud * 8.5 - i + 1.2); if (a <= 0) continue; const z = 0.72 + (i * 5 % 3) * 0.3 + (i > 4 ? 0.5 : 0), span = wide + 420 * s, x = ((i * span * 0.382 + from * s - shift * (1 + z) - (calm ? 0 : time * (3 + z * 2.4) * (1 + now.wind * 2.2))) % span + span) % span - 290 * s, y = Math.max(4 * s, foot - (100 + (i * 7 % 4) * 48 + (i > 4 ? 40 : 0)) * s);
      mixed.forEach(([tint, m], n) => { c.globalAlpha = a * (tint === 'night' ? 0.62 : 0.94) * (n === mixed.length - 1 ? 1 : m); scene.lay(sheet(`cloud ${tint}${i}`, 190 * z, 80 * z, q => { q.scale(z, z); cloud(q, P, false, i % 3, TINTS[tint]); }), x, y - 40 * s * z); });
    } c.globalAlpha = 1;
    if (star) { const u = star.t / 0.9, x = star.x * wide - u * 120 * s, y = star.y * foot + u * 46 * s, g = c.createLinearGradient(x, y, x + 46 * s, y - 17.6 * s); g.addColorStop(0, `rgba(255,250,230,${Math.sin(u * Math.PI)})`); g.addColorStop(1, 'rgba(255,250,230,0)'); c.strokeStyle = g; c.lineWidth = 1.5 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 46 * s, y - 17.6 * s); c.stroke(); }
    if (now.bow > 0.02 && L.up) { const r = Math.min(foot * 0.95, wide * 0.6, 330 * s), o = sheet('bow', 200, 100, q => { ['#ff6a5e', '#ffab4a', '#ffe45c', '#7fdc7a', '#5cb8f5', '#9a86ee'].forEach((v, i) => { q.strokeStyle = v; q.globalAlpha = 0.75; q.lineWidth = 2.6; q.beginPath(); q.arc(100, 100, 97 - i * 2.3, Math.PI, 0); q.stroke(); }); }); c.globalAlpha = now.bow * 0.62 * Math.max(0.25, L.day); c.drawImage(o, wide * (0.5 - L.side * 0.3) - r - shift, foot - r * 0.96, r * 2, r); c.globalAlpha = 1; }   // always across from the sun
    // the sun goes from the right to the left, and the moon after it
    const x = wide * (0.5 + 0.42 * Math.cos(L.t * Math.PI)), top = Math.max(46 * s, Math.min(foot * 0.24, 96 * s)), base = foot - 56 * s, y = base - (base - top) * L.high ** 0.7, veiled = 1 - L.grey * 0.86;
    if (L.stars > 0.02 && !calm) { const r = dice(5); c.fillStyle = '#fff4e6'; for (let i = 0; i < 9; i++) { c.globalAlpha = L.stars * (0.5 + 0.5 * Math.sin(time * (1.4 + r()) + i * 2)); dot(c, r() * wide, r() * foot * 0.6, 1.4 * s); } } c.globalAlpha = 1;
    // What hardly moves is one picture, painted again when the light has changed. It ends behind the wall
    const id = [wide, high, foot, x.toFixed(), y.toFixed(), veiled.toFixed(2), L.stars.toFixed(2), L.low.toFixed(2), ...L.sky.flat().map(Math.round)].join(); if (still?.id !== id) { still ||= document.createElement('canvas'); const w = Math.ceil(wide * scene.d), h = Math.min(Math.ceil(high * scene.d), Math.ceil((foot + 70 * s) * scene.d)); if (still.width !== w || still.height !== h) { still.width = w; still.height = h; } still.id = id; still.getContext('2d').setTransform(scene.d, 0, 0, scene.d, 0, 0); paintStill(still.getContext('2d'), P, x, y, foot, veiled); }
    scene.lay(still, 0, 0); c.restore();
  }
  let still = null; function paintStill(c, P, x, y, foot, veiled) {
    const { s, W: wide, H: high } = scene, g = c.createLinearGradient(0, 0, 0, foot + 20 * s); g.addColorStop(0, rgb(L.sky[0])); g.addColorStop(0.46, rgb(L.sky[1])); g.addColorStop(0.82, rgb(L.sky[2])); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, wide, high);
    if (L.stars > 0.02) { const r = dice(3); c.fillStyle = '#fff4e6'; for (let i = 0; i < 120; i++) { c.globalAlpha = L.stars * (0.2 + r() * 0.6); dot(c, r() * wide, r() * foot, (0.4 + r() * 0.8) * s); } }
    if (L.up) { const red = L.low; for (const [name, a, draw] of [['sun', veiled * (1 - red), o => sun(o, P, false)], ['red sun', veiled * red, redSun]]) if (a > 0.02) { c.globalAlpha = a; const z = (name === 'sun' ? 300 : 460) * s; c.drawImage(sheet(name, 300, 300, draw), x - z / 2, y - z / 2, z, z); } }
    else { c.globalAlpha = Math.min(1, L.stars * 1.4) * veiled * (1 - now.mist * 0.3); if (c.globalAlpha > 0.02) c.drawImage(sheet(`moon ${Math.round(moon * 28)}`, 240, 240, o => moonOf(o, moon)), x - 120 * s, y - 120 * s, 240 * s, 240 * s); }
    c.globalAlpha = 1;
  }
  function redSun(o) { const soft = (r, ...stops) => { const g = o.createRadialGradient(150, 150, 0, 150, 150, r); for (const [at, v] of stops) g.addColorStop(at, v); o.fillStyle = g; dot(o, 150, 150, r); }; soft(150, [0, 'rgba(255,196,110,.9)'], [0.2, 'rgba(255,160,90,.42)'], [0.55, 'rgba(255,140,100,.13)'], [1, 'rgba(255,140,100,0)']); soft(21, [0, '#fff3c4'], [0.7, '#ffcf70'], [1, 'rgba(255,170,80,0)']); }
  function moonOf(o, age) { // as it stands over the equator, lying on its back
    const lit = Math.max(0.16, 1 - Math.abs(age - 0.5) * 2), g = o.createRadialGradient(120, 120, 0, 120, 120, 118); g.addColorStop(0, `rgba(214,220,255,${0.2 + lit * 0.34})`); g.addColorStop(0.24, `rgba(180,190,250,${0.08 + lit * 0.14})`); g.addColorStop(1, 'rgba(170,180,250,0)'); o.fillStyle = g; o.fillRect(0, 0, 240, 240);
    o.fillStyle = 'rgba(70,72,130,.55)'; dot(o, 120, 120, 21); o.translate(120, 120); o.rotate(age < 0.5 ? 1.05 : -1.05); if (age > 0.5) o.scale(-1, 1); o.beginPath(); o.arc(0, 0, 21, -Math.PI / 2, Math.PI / 2); o.ellipse(0, 0, 21 * Math.abs(1 - 2 * lit), 21, 0, Math.PI / 2, -Math.PI / 2, lit < 0.5); o.closePath(); o.fillStyle = '#fff6dd'; o.fill(); o.clip(); const r = dice(12); for (let i = 0; i < 15; i++) { o.fillStyle = `rgba(160,150,170,${0.08 + r() * 0.16})`; dot(o, r() * 40 - 20, r() * 40 - 20, 1.5 + r() * 5); }
  }
  // The veil. lamps: [x, y, across, down, how strong], where things keep their colours when it is dark
  let cloth = null; function shadeAll(lamps, X, Y, k, top, zoomed, span = 0) {
    if (L.all < 0.012) return; const wide = Math.max(W, span), high = 17 - top, w = Math.ceil(wide * MAP), h = Math.ceil(high * MAP), id = `${key} ${w} ${h} ${lamps.length} ${lamps.on || ''}`;
    if (!veil || veil.id !== id) { if (!veil || veil.width !== w || veil.height !== h) { veil = document.createElement('canvas'); veil.width = w; veil.height = h; } veil.id = id; const c = veil.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.fillStyle = rgba(L.air, L.all); c.fillRect(0, 0, w, h); c.setTransform(MAP, 0, 0, MAP, wide / 2 * MAP, -top * MAP);
      const pool = ([x, y, rx, ry, a], color, on) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${color},${a * on})`); g.addColorStop(0.42, `rgba(${color},${a * on * 0.7})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
      if (L.low) { const x = L.side * wide * 0.5, g = c.createLinearGradient(x, 0, -x, 0); g.addColorStop(0, `rgba(255,190,96,${0.2 * L.low * L.day})`); g.addColorStop(0.7, 'rgba(255,190,96,0)'); c.fillStyle = g; c.fillRect(-wide / 2, top, wide, high); }   // the low sun shines in from the side
      if (L.lamps) { c.globalCompositeOperation = 'destination-out'; for (const l of lamps) pool(l, '0,0,0', L.lamps); c.globalCompositeOperation = 'source-over'; for (const l of lamps) pool([l[0], l[1], l[2] * 1.15, l[3] * 1.15, l[4]], '255,170,74', L.lamps * L.all * 0.2); } }
    const { c, d } = scene, px = Math.round(k * d * 100) / 100, big = wide * px < 5000; c.save(); c.globalCompositeOperation = 'source-atop';   // as large as it is on the screen, so that it only has to be laid down
    if (big && zoomed === false) { if (!cloth || cloth.id !== id + px) { cloth ||= document.createElement('canvas'); const cw = Math.ceil(wide * px), ch = Math.ceil(high * px); if (cloth.width !== cw || cloth.height !== ch) { cloth.width = cw; cloth.height = ch; } cloth.id = id + px; const q = cloth.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(veil, 0, 0, cw, ch); } scene.lay(cloth, X(-wide / 2), Y(top)); }
    else c.drawImage(veil, X(-wide / 2), Y(top), wide * k, high * k); c.restore();
  }
  function rain() { // in front of everything
    const many = Math.round(90 * now.rain); if (scene.calm || many < 2) return; const { c, s, W: wide, H: high, time } = scene; c.save(); c.strokeStyle = '#e4f0ff'; c.globalAlpha = 0.2 + 0.24 * L.day; c.lineWidth = 1.3 * s; c.beginPath();
    for (let i = 0; i < many; i++) { const fast = (500 + i * 7 % 5 * 70) * s, y = (i * 0.618 % 1 * (high + 40) + time * fast) % (high + 40) - 20, x = (((i * 0.7549 % 1 * (wide + 40) - time * fast * 0.2) % (wide + 40)) + wide + 40) % (wide + 40) - 20, l = (12 + i % 4 * 3) * s; c.moveTo(x, y); c.lineTo(x - l * 0.2, y + l); } c.stroke(); c.restore();
  }
  return { arrive, step, sky, shadeAll, rain, get light() { return L; }, get now() { return now; }, get kind() { return kind; }, get hour() { return hour(); }, set(h, id) { set = { h, id }; kind = ''; now = null; }, next(id) { kind = id; left = spell(); } };
}
