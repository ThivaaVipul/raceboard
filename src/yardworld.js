// Your yard, alive: hens that look for food, a dog who sleeps until somebody wakes him, washing in the wind, and a camera that goes
// where you look. What stands here comes from src/yard.js, how it looks from src/yardart.js. In tuk units: x from the middle of the yard,
// y from the ground in front, up is minus.
import * as A from './yardart.js';
import { DOGS, dog } from './chasers.js';
import { shout } from './bus.js';
import { FOLK, SKIN, person } from './crowd.js';
import { hen } from './hen.js';
import { cloud, dice, relight, sun } from './light.js';
import { colorsOf, dot } from './places.js';
import { snowCap } from './festive.js';
import { THINGS, levels } from './yard.js';
import { gift, shown } from './gifts.js';
import { DISH, curd, curryPot, dinnerTable, plate } from './food.js';
import { meal } from './cook.js';
import { echo, inLines, jumble } from './parrot.js';

export const HALF = 520, WALL = -90;   // how far you can look to both sides, and where the wall stands
const GROUND = 16, MID = A.WIDE / 2, HOME = -48, CUPS = -106, LINE = [84, 204], TUK = [128, -12], CRATE = [378, -80], GATE = [280, -86], TREE = [492, -46], MANGO = [-420, -58], TYRE = [-342, -190], TEA = [-446, -12], POTS = [[-232, -73], [-211, -71], [-190, -73], [36, -73], [55, -71], [72, -74]], AMMA = [12, -72], PERCH = [58, -141], DINNER = [-78, -33];
// Where the gifts of friends stand. Friends stop in the street at STOP and throw them over the wall.
const STOP = 140, BASKET = [-28, -61], KNOT = [226, -168], AIR = [[0, -30], [-23, -20], [22, -18], [-12, -54], [12, -52]], LAMP = i => [-168 + i * 31, -10], BIRD = i => [350 + i * 22, -141], HERD = [[326, 0.78], [293, 0.66], [265, 0.56], [241, 0.47], [221, 0.4]], BALLS = [[-132, -34], [-104, -24], [-158, -20]], SLOW = { balloon: 1.7, parrot: 1.5 };
const THANKS = { mango: 'So sweet!', lamp: 'How it shines!', balloon: 'Hold it tight!', parrot: 'Can it talk?', elephant: 'So handsome!', ball: 'Mind my pots!' };
const rand = (a, b) => a + Math.random() * (b - a), spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, ease = (dt, k) => 1 - Math.exp(-dt * k), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// g: { saved, mud, sounds, calm, say, moved }
export function createYard(scene, g) {
  const { saved, sounds } = g, mine = () => ({ n: { ...levels(saved), ...shown(saved.yard.gifts.n) }, gate: saved.yard.gate, color: saved.color, look: saved.look, mud: g.mud, own: true, plate: saved.cook.last, line: saved.yard.line });
  let host = mine(), n = host.n, came = {}, post = [], call = null, balls = [], away = [], track = null, born = {}, tour = null, cam = { x: HOME, z: 1, y: 0 }, to = { x: HOME, z: 1, y: 0 }, hold = 0, slide = 0, drag = null, hens = [], chicks = [], dogs = [], petals = [], rockets = [], flown = 0, passer = null, wait = 6, word = null, bump = {}, hop = 0, hopV = 0, gust = 0, push = 0, swing = 0.12, turn = 0, crow = 0, near = new Map(), idle = 0, looked = 9, bites = 0, biteAt = -9, talk = [], birdAt = [], greet = 0, back = 0, tame = false;
  const W = () => scene.W / scene.s, H = () => scene.H / scene.s, tops = () => -(H() - GROUND), reach = z => Math.max(0, HALF - W() / 2 / z), noise = f => { if (g.view()) f(); };

  // ---- the camera. Where a point of the yard is on the screen
  const baseY = (z, y) => z <= 1.001 ? scene.H - GROUND * scene.s : Math.max(scene.H - GROUND * scene.s * z, scene.H * 0.56 - y * scene.s * z);
  let ox = 0, oy = 0, k = 1; const X = x => ox + x * k, Y = y => oy + y * k;
  function aim(dt) {
    if (drag == null && Math.abs(slide) > 1) { to.x += slide * dt; slide *= Math.exp(-dt * 3.4); } to.x = clamp(to.x, -reach(to.z), reach(to.z)); const e = scene.calm ? 1 : ease(dt, tour ? tour.wide ? 3.2 : 4.2 : drag != null ? 22 : 5.5);
    cam.x += (to.x - cam.x) * e; cam.z += (to.z - cam.z) * e; cam.y += (to.y - cam.y) * e; if (Math.abs(to.z - cam.z) < 0.003) cam.z = to.z; cam.x = clamp(cam.x, -reach(cam.z), reach(cam.z)); const x = Math.round(cam.x * scene.s * scene.d) / scene.d / scene.s;
    k = scene.s * cam.z; ox = scene.W / 2 - (cam.z === 1 ? x : cam.x) * k; oy = baseY(cam.z, cam.y);
  }

  // ---- pictures. Each is painted for the size it has on the screen, and once more, bigger, for a closer look
  function paint(w, h, q, draw, mode, lamp) {
    const o = document.createElement('canvas'), { night } = scene; o.width = Math.ceil(w * q); o.height = Math.ceil(h * q); const c = o.getContext('2d'); c.scale(q, q); c.save(); draw(c); c.restore();
    if (mode) { if (night) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(20,12,62,.36)'; c.fillRect(0, 0, w, h); c.restore(); } relight(o, q, night); if (mode === true && scene.feast?.snow) snowCap(o, q); } if (night && lamp) { c.save(); lamp(c); c.restore(); } return o;
  }
  let spent = 0; const NEAR = 1.75; function pic(name, w, h, draw, mode = true, lamp = null) {
    const q0 = scene.s * scene.d, q = w > 900 ? Math.min(q0, 4000 / w) : q0, close = cam.z > 1.02 && w < 400 && q < 5, id = close ? `yard+ ${name}` : `yard ${name}`; let o = scene.cache.get(id); if (!o) { if (close && spent && (o = scene.cache.get(`yard ${name}`))) return o; if (spent > 26) return null; const t = performance.now(); scene.cache.set(id, o = paint(w, h, close ? q * NEAR : q, draw, mode, lamp)); spent += performance.now() - t; } if (!close && w < 400 && q < 5) near.set(name, [w, h, draw, mode, lamp]); return o;
  }
  function ahead() { // while nothing happens the bigger ones are painted, one at a time
    if (idle < 0.5) return; for (const [name, a] of near) if (!scene.cache.has(`yard+ ${name}`)) { scene.cache.set(`yard+ ${name}`, paint(a[0], a[1], scene.s * scene.d * NEAR, a[2], a[3], a[4])); idle = 0.38; return; }
  }
  // o: a picture w by h; its point ax, ay goes to x, y. how: { grow, turn, flip, a, lean }
  function put(o, w, h, x, y, ax = w / 2, ay = h, how) {
    if (!o) return;
    const { c } = scene, px = X(x), py = Y(y); if (px + (w - ax) * k * 1.3 < 0 || px - w * k * 1.3 > scene.W) return;
    if (!how && cam.z === 1 && w <= 900) return scene.lay(o, px - ax * k, py - ay * k); c.save(); c.translate(px, py); if (how) { if (how.a != null) c.globalAlpha = how.a; if (how.turn) c.rotate(how.turn); if (how.lean) c.transform(1, 0, how.lean, 1, 0, 0); const q = how.grow ?? 1; c.scale(how.flip ? -q : q, q * (how.tall ?? 1)); } c.drawImage(o, -ax * k, -ay * k, w * k, h * k); c.restore();
  }
  const live = (x, y, draw, how = 1) => { const { c } = scene; c.save(); c.translate(X(x), Y(y)); c.scale(k * how, k * how); draw(c); c.restore(); };
  function shade(x, y, rx, ry = rx * 0.16, a = 0.3) { const { c } = scene, px = X(x), r = rx * k; if (r <= 0 || px + r < 0 || px - r > scene.W) return; c.globalAlpha = a; c.fillStyle = scene.night ? '#0a0420' : '#3a1030'; c.beginPath(); c.ellipse(px, Y(y), r, ry * k, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  function shine(x, y, r, color = '255,214,130', a = 0.5) { const { c } = scene, o = scene.cache.get('yard shine ' + color) || (() => { const v = document.createElement('canvas'); v.width = v.height = 64; const q = v.getContext('2d'), f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${color},.9)`); f.addColorStop(0.35, `rgba(${color},.34)`); f.addColorStop(1, `rgba(${color},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); scene.cache.set('yard shine ' + color, v); return v; })(); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(o, X(x) - r * k, Y(y) - r * k, r * 2 * k, r * 2 * k); c.restore(); }
  const twinkle = (x, y, many = 5, wide = 16) => { if (scene.calm) return; for (let i = 0; i < many; i++) scene.bits.push({ star: true, x: X(x + rand(-wide, wide)), y: Y(y + rand(-wide, wide) * 0.7), vx: rand(-12, 12) * k, vy: -rand(8, 30) * k, g: 26 * k, r: rand(3, 7) * k, life: rand(0.5, 1.1), max: 1.1, color: i % 3 ? '#fff7e6' : '#ffcf24' }); };

  // ---- what is here. grown: 0 to 1, how far piece i of a thing has arrived
  const has = id => { const w = tour?.list.find(x => x.id === id); return w && !born[id] ? w.from : n[id]; };
  const grown = (id, i) => { const b = born[id]; if (!b || i < b.from) return 1; return spring((scene.time - b.at - (i - b.from) * 0.11) / 0.55); };
  const age = id => scene.time - (bump[id] ?? -99);
  function people() { // everybody who can walk goes to their place
    hens = Array.from({ length: has('hens') >= 4 ? 3 : Math.min(2, has('hens')) }, (_, i) => hens[i] || { coat: i, x: [30, -70, 200][i] + rand(-20, 20), y: [-34, -50, -44][i], dir: i % 2 ? -1 : 1, act: 'stand', left: rand(0.3, 1.5), step: rand(0, 6), peck: 0, up: 0, v: 0 });
    chicks = Array.from({ length: has('hens') >= 3 ? 4 : 0 }, (_, i) => chicks[i] || { x: (hens[0]?.x ?? 0) - 16 - i * 9, y: (hens[0]?.y ?? -30) + 2 + i % 2 * 5, dir: 1, step: i, up: 0 });
    dogs = Array.from({ length: has('dog') >= 3 ? 2 : has('dog') ? 1 : 0 }, (_, i) => dogs[i] || { i, x: i ? -200 : -248, y: i ? -30 : -44, home: i ? [-200, -30] : [-248, -44], act: 'sleep', left: rand(16, 30), run: 0, dir: 1, bark: 0 });
    balls = Array.from({ length: n.ball }, (_, i) => balls[i] || { x: BALLS[i][0], y: BALLS[i][1], v: 0, up: 0, vu: 0, turn: i });
  }

  // ---- gifts. How piece i of one stands: null when it is still to come, else [how far through the air, seconds since it came down]
  const flight = (id, i) => { const b = came[id]; if (!b || i < b.from) return [1, 99]; const t = scene.time - b.at - (i - b.from) * 0.22, long = SLOW[id] || 0.95; return t <= 0 ? null : [Math.min(1, t / long), t - long]; };
  const place = (id, i) => id === 'mango' ? [BASKET[0], BASKET[1]] : id === 'lamp' ? LAMP(i) : id === 'balloon' ? [KNOT[0] + AIR[i][0], KNOT[1] + AIR[i][1]] : id === 'parrot' ? BIRD(i) : id === 'elephant' ? [HERD[i][0], -62] : [balls[i].x, balls[i].y];
  const down = (id, i) => { const f = flight(id, i); return f && f[0] >= 1 ? f[1] : -1; }, squash = t => t < 0.45 && !scene.calm ? 1 - Math.cos(t / 0.45 * 9.4) * 0.2 * (1 - t / 0.45) : 1;
  function carry(id, i, x, y, turn, u) { // one of them, on its way
    if (id === 'mango') return i ? put(pic('fruit', 18, 18, c => { c.translate(9, 9); A.fruit(c); }, 'lit'), 18, 18, x, y - 14, 9, 9, { turn }) : put(pic('basket1', 46, 38, c => A.basket(c, 1), 'lit'), 46, 38, x, y, 23, 37, { turn: turn * 0.05 });
    if (id === 'lamp') return put(pic('lamp', 16, 10, A.lamp, 'lit'), 16, 10, x, y, 8, 9.6, { grow: 1.3, turn: turn * 0.03 }); if (id === 'ball') return round(i, x, y - 8, turn);
    if (id === 'balloon') { const { c } = scene; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(X(x), Y(y)); c.quadraticCurveTo(X(x + Math.sin(u * 14) * 9), Y(y + 14), X(x - Math.sin(u * 11) * 5), Y(y + 30)); c.stroke(); return put(pic('balloon' + i, 26, 34, q => A.balloon(q, i), 'lit'), 26, 34, x, y, 13, 33, { turn: Math.sin(u * 12) * 0.2 }); }
    if (id === 'parrot') return bird(x, y, true, x < BIRD(i)[0]); if (id === 'elephant') return put(pic('elephant', 44, 36, A.elephant, 'lit'), 44, 36, x, y, 22, 35, { grow: HERD[i][1], turn: turn * 0.06 });
  }
  function round(i, x, y, turn) { put(pic('ball' + i, 18, 18, c => A.ball(c, i), false), 18, 18, x, y, 9, 9, { turn }); put(pic('ball light', 18, 18, A.roundness, false), 18, 18, x, y, 9, 9); }
  function bird(x, y, flies, right, turn = 0) { const w = flies ? Math.floor(scene.time * 20) % 4 : -1, beat = w === 3 ? 1 : w; put(pic('parrot' + beat, 44, 40, c => { c.translate(9, 4); A.parrot(c, w < 0 ? null : beat / 2); }, 'lit'), 44, 40, x, y, 24, 34, { flip: !right, turn, grow: 0.94 }); }
  function gifts() { // everything that is in the air
    for (const [id, b] of Object.entries(came)) for (let i = b.from; i < n[id]; i++) { const f = flight(id, i); if (!f || f[0] >= 1) continue; const u = f[0], [x, y] = place(id, i), x0 = b.x, y0 = WALL - 80, soft = id === 'balloon' || id === 'parrot', q = soft ? u * u * (3 - 2 * u) : u, high = soft ? 34 : Math.max(20, Math.min(96, y0 - tops() - 26)); carry(id, i, x0 + (x - x0) * q, y0 + (y - y0) * q - high * 4 * q * (1 - q), (x < x0 ? -1 : 1) * (1 - u) * 9, u); }
  }
  function begin(v) { // a friend turns into the street
    const [x] = place(v.id, Math.min(v.to, gift(v.id).max) - 1); call = { ...v, t: 0, x: 0, spin: 0, step: 0, fell: 0 }; Object.assign(to, { x: clamp((x + STOP) / 2, -reach(1), reach(1)), z: 1, y: 0 }); hold = 0; track = null; slide = 0; call.from0 = to.x + W() / 2 + 90; passer = null; wait = rand(6, 12); idle = 0;
  }
  function visit(dt) { // they stop, honk, throw, and drive on
    const v = call, was = v.x; v.t += dt; idle = 0; if (v.step < 5) { const u = Math.min(1, v.t / 1.7); v.x = STOP + (v.from0 - STOP) * (1 - u) ** 2; }
    if (v.step === 0 && v.t > 1.45) { v.step = 1; sounds.horn(v.who.color, 0.8); g.moved('gift', v); } if (v.step === 1 && v.t > 2.3) { v.step = 2; came[v.id] = { from: v.from, at: scene.time, x: STOP }; sounds.pass(); }
    if (v.step === 2) { const many = v.to - v.from; while (v.fell < many && down(v.id, v.from + v.fell) >= 0) { land(v.id, v.from + v.fell++); } if (v.fell === many) { v.step = 3; v.left = v.t; } } if (v.step === 3 && v.t > v.left + 0.35) { v.step = 4; speak(THANKS[v.id]); if (!host.own) sounds.join(); }
    if (v.step === 4 && v.t > v.left + 1.7) { v.step = 5; v.go = 0; sounds.horn(v.who.color, 0.45); } if (v.step === 5) { v.go = Math.min(190, v.go + 170 * dt); v.x -= v.go * dt; if (v.x < cam.x - W() / 2 - 80 || v.x < -140) { call = null; if (!post.length) g.moved('end'); } }
    v.spin += Math.abs(v.x - was) / 12;
  }
  function land(id, i) {
    const [x, y] = place(id, i); if (id === 'lamp') sounds.shine(); else if (id === 'balloon') sounds.pop(3); else if (id === 'parrot') chirp(); else sounds.land(id === 'elephant' ? 0.8 : 0.4); twinkle(x, y - 12, 7, 18);
    if (id === 'ball') { const b = balls[i]; b.vu = 120; b.up = 0.1; b.v = 46; } if (id === 'elephant' || id === 'ball' || id === 'mango') hens.forEach(h => { if (Math.abs(h.x - x) < 60) flee(h, x); });
  }
  const chirp = () => { sounds.pop(12); setTimeout(() => noise(() => sounds.pop(15)), 110); setTimeout(() => noise(() => sounds.pop(11)), 260); };
  function roll(b, dt) {
    b.vu += (b.up > 0 || b.vu > 0 ? -560 : 0) * dt; b.up += b.vu * dt; if (b.up <= 0) { b.up = 0; b.vu = b.vu < -50 ? -b.vu * 0.55 : 0; } b.x += b.v * dt; b.turn += b.v * dt / 8.4; b.v *= Math.exp(-dt * (b.up ? 0.2 : 0.95)); if (Math.abs(b.v) < 3) b.v = 0; if (b.x < -205 && b.v < 0 || b.x > 345 && b.v > 0) b.v *= -0.7;
  }
  function kick(b, from, hard = 1) { b.v = (Math.abs(b.x - from) < 1 ? b.x > 60 ? -1 : 1 : Math.sign(b.x - from)) * rand(150, 220) * hard; b.vu = rand(120, 170) * hard; b.up = 0.1; sounds.land(0.5 * hard); hens.forEach(h => { if (Math.abs(h.x - b.x) < 44) flee(h, b.x); }); }

  // ---- what they do
  function walk(h, dt) {
    h.left -= dt; h.v += (h.up > 0 || h.v > 0 ? -520 : 0) * dt; h.up = Math.max(0, h.up + h.v * dt); if (!h.up) h.v = 0; const flee = h.act === 'flee', speed = flee ? 92 : h.act === 'walk' ? 15 : 0;
    if (speed) { const dx = h.tx - h.x, dy = h.ty - h.y, far = Math.hypot(dx, dy); if (far < 2 || h.left < -6) { h.act = 'stand'; h.left = rand(0.4, 1.4); } else { const go = Math.min(far, speed * dt); h.x += dx / far * go; h.y += dy / far * go; if (Math.abs(dx) > 1) h.dir = Math.sign(dx); h.step += go * 0.62; } }
    else if (h.left <= 0) { const r = Math.random(); if (r < 0.46 && h.act !== 'peck') { h.act = 'peck'; h.left = rand(1.2, 3); } else if (r < 0.9 && !scene.calm) { h.act = 'walk'; h.left = 9; h.tx = clamp(h.x + rand(-120, 120), -205, 350); h.ty = rand(-62, -24); } else { h.act = 'stand'; h.left = rand(0.6, 1.8); if (Math.random() < 0.5) noise(() => sounds.hen(false, 0.16)); } }
    const down = h.act === 'peck' ? Math.max(0, Math.sin(scene.time * 7 + h.coat * 2)) : 0; h.peck += (down - h.peck) * ease(dt, 16);
  }
  function flee(h, from) { if (scene.calm) return; h.act = 'flee'; h.left = 2; h.tx = clamp(h.x + (h.x < from ? -1 : 1) * rand(70, 130), -205, 350); if (Math.abs(h.tx - h.x) < 40) h.tx = clamp(h.x + (h.x < from ? 1 : -1) * 120, -205, 350); h.ty = rand(-62, -24); h.v = rand(110, 160); h.up = 0.1; }
  function guard(d, dt) {
    d.left -= dt; d.bark = Math.max(0, d.bark - dt); if (d.act === 'sleep') { if (d.left <= 0 && !d.i && hens.length && !tour) { d.left = rand(26, 44); if (idle > 2) wake(d, false); } return; }
    if (d.act === 'up') { if (d.left <= 0) { if (scene.calm) { d.act = 'sleep'; d.left = 40; return; } d.act = 'run'; if (d.toy) { d.tx = d.toy.x; d.ty = d.toy.y + 1; d.trips = 1; return; } const h = hens[Math.floor(Math.random() * hens.length)]; d.tx = h ? clamp(h.x + (h.x > d.x ? -34 : 34), -240, 300) : d.x + 150; d.ty = -20; d.prey = h; d.trips = 1; } return; }
    if (d.toy) { d.tx = clamp(d.toy.x, -240, 340); d.ty = d.toy.y + 1; } const dx = d.tx - d.x, dy = d.ty - d.y, far = Math.hypot(dx, dy), go = Math.min(far, (d.toy ? 168 : 128) * dt); if (d.toy && far < 26) { const b = d.toy; d.bark = 0.5; if ((d.plays = (d.plays || 0) + 1) < 3) kick(b, d.x, 0.8); else { d.toy = null; d.plays = 0; } noise(() => sounds.bark(d.i, 0.4)); return; } if (far > 3) { d.x += dx / far * go; d.y += dy / far * go; if (Math.abs(dx) > 1) d.dir = Math.sign(dx); d.run += go * 0.085; if (d.prey && Math.abs(d.prey.x - d.x) < 62 && d.prey.act !== 'flee') { flee(d.prey, d.x); d.bark = 0.9; noise(() => { sounds.bark(d.i, 0.4); sounds.hen(true, 0.35); }); } return; }
    if (d.trips) { d.trips = 0; d.prey = null; [d.tx, d.ty] = d.home; d.dir *= -1; return; } d.act = 'sleep'; d.dir = 1; d.left = rand(24, 40);
  }
  function wake(d, loud = true) { if (d.act !== 'sleep') return; d.act = 'up'; d.left = 1.15; d.bark = 1; d.dir = 1; if (loud || idle > 2) noise(() => sounds.bark(d.i, loud ? 0.75 : 0.35)); }

  const flower = () => petals.length < 16 && petals.push({ x: TREE[0] + rand(-70, 60), y: TREE[1] - rand(90, 140), vx: rand(-9, 3), turn: rand(0, 6), v: rand(-2, 2), floor: rand(-50, -14), left: 9 });
  function launch() { // one of the rockets that were left over
    if (flown || rockets.length) return; flown = 1; if (scene.calm) { flown = 0; return; } rockets.push({ x: CRATE[0], y: CRATE[1] - 30, vy: -60, t: 0, top: tops() * rand(0.74, 0.84), hue: ['#ff5a4e', '#ffcf24', '#4fb4ff', '#ff7ac0', '#38e08a', '#c79bff'][Math.floor(rand(0, 6))] }); sounds.launch(0.6, 0.2);
  }
  function burst(r) { sounds.bang(0.6, 0.2); if (Math.random() < 0.6) sounds.crackle(0.5); for (let i = 0; i < 54; i++) { const a = i / 54 * 6.283 * 2 + rand(-0.1, 0.1), v = (i % 2 ? 1 : 0.58) * rand(200, 235) * k; scene.bits.push({ spark: true, x: X(r.x), y: Y(r.y), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60 * k, r: 2.4 * k, life: rand(0.9, 1.5), max: 1.5, color: i % 5 ? r.hue : '#fff7e6' }); } hens.forEach(h => { if (h.act !== 'flee' && Math.random() < 0.7) flee(h, CRATE[0]); }); setTimeout(() => { flown = 0; }, 1600); }

  // A thing answers when you touch it.
  function react(id, who) {
    bump[id] = scene.time; idle = 0; const some = has(id);
    if (id === 'tuk') { sounds.horn(host.color); if (!scene.calm) hopV = 150; hens.forEach(h => { if (Math.abs(h.x - TUK[0]) < 90) flee(h, TUK[0]); }); return; }
    if (id === 'amma') { sounds.join(); speak(); return; } if (!some) return sounds.pop(-1);
    if (id === 'cups') { sounds.shine(); for (let i = 0; i < some; i++) if (i % 2) twinkle(CUPS - 59 + A.SPOT.cup(i)[0], -180 + A.SPOT.cup(i)[1] - 12, 1, 7); }
    else if (id === 'trophies') { sounds.cup(); twinkle(CUPS, -158, 12, 40); } else if (id === 'hens') { const h = hens[who ?? 0]; if (who === 'boss') { crow = 1.7; sounds.rooster(); return; } sounds.hen(true, 0.8); if (h) { flee(h, h.x + rand(-5, 5)); feathers(h); } }
    else if (id === 'rockets') launch(); else if (id === 'stamps') { for (let i = 0; i < some; i++) setTimeout(() => noise(() => sounds.tray(i)), i * 70); twinkle(GATE[0], -128, 8, 44); } else if (id === 'tree') { sounds.rustle(); if (some > 2 && !scene.calm) for (let i = 0; i < 9; i++) flower(); }
    else if (id === 'dog') { const d = dogs[who ?? 0]; if (d?.act === 'sleep') wake(d); else if (d) { d.bark = 0.8; sounds.bark(d.i, 0.75); } } else if (id === 'line') { gust = 1; sounds.rustle(); } else if (id === 'swing') { push = 1; sounds.creak(); } else if (id === 'pots') { sounds.pop(2); for (let i = 0; i < some; i++) twinkle(POTS[i][0], POTS[i][1] - 26, 2, 9); }
    else if (id === 'food') bite(); else if (id === 'tea') sounds.sold(false); else if (id === 'kites') { sounds.pass(); }
    else if (id === 'mango') { sounds.pop(3); speak('Take one!'); } else if (id === 'lamp') sounds.shine(); else if (id === 'balloon') { sounds.pop(2); setTimeout(() => noise(() => sounds.pop(4)), 120); } else if (id === 'elephant') sounds.call('sigiriya', 0.7);
    else if (id === 'parrot') { if (host.line) return recite(who ?? 0); chirp(); if (tame) return; if (!scene.calm) for (let i = 0; i < some; i++) if (who == null || i === who) away[i] = scene.time + (who == null ? i * 0.18 : 0); } else if (id === 'ball') { const b = balls[who ?? 0]; if (scene.calm) return sounds.pop(1); kick(b, b.x); const d = dogs[0]; if (d?.act === 'sleep') { wake(d); d.left = 0.7; } if (d) { d.toy = b; d.plays = 0; } }
  }
  // Dinner: every tap is a bite. When the plate is empty Amma fills it again, as she does.
  const BITES = ['Good, no?', 'Eat, eat!', 'Take more curry!', 'Slowly, it is hot!'], dish = () => host.plate && meal(host.plate.id) ? host.plate : { id: 'dhal', marks: [1, 1, 1] };
  function bite() {
    if (scene.time - biteAt < 0.3) return; biteAt = scene.time; if (bites > 3) { bites = 0; sounds.dollop(-0.1); twinkle(DINNER[0], DINNER[1] - 46, 7, 26); return speak('There is more!'); } bites++; sounds.munch(); speak(bites === 4 ? 'All gone? Tap again!' : bites === 1 && !dish().marks.includes(1) && !dish().marks.includes(0) ? 'Perfect today!' : BITES[(turn++) % BITES.length]);
    if (!scene.calm) for (let i = 0; i < 7; i++) scene.bits.push({ x: X(DINNER[0] + rand(-14, 14)), y: Y(DINNER[1] - 38), vx: rand(-46, 46) * k, vy: -rand(50, 120) * k, g: 330 * k, r: rand(1, 2.2) * k, life: 0.6, max: 0.6, color: ['#fffaf0', '#f0a024', '#54b358', '#ef7434'][i % 4] });
  }
  // The parrots talk: { i, text, at, long }. One after the other, each in a bubble of its own.
  const say_ = (i, text, wait = 0, aloud = true) => { talk = talk.filter(q => q.i !== i && q.at < scene.time + 9); talk.push({ i, text, at: scene.time + wait, long: 1.4 + text.length * 0.05, aloud }); };
  function recite(i) { // the whole line, and the others pick up the last word
    talk = []; say_(i, host.line); for (let j = 0, q = 0; j < n.parrot; j++) if (j !== i) { const at = 1.4 + host.line.length * 0.05 + q++ * 0.66; talk.push({ i: j, text: echo(host.line), at: scene.time + at, long: 0.8 }); }
  }
  function chatter(dt) { // starts what is due, and lets a guest be greeted by the parrot once the yard has been seen
    for (const q of talk) if (!q.on && scene.time >= q.at) { q.on = true; bump.parrot = scene.time; noise(() => q.aloud ? sounds.talk(q.text) : sounds.pop(12 + q.i)); } talk = talk.filter(q => scene.time < q.at + q.long);
    if (greet && !tour && !call && !post.length && (greet -= dt) <= 0) { greet = 0; if (drag == null && Math.abs(slide) < 2) { see('parrot', 0); hold = 9; recite(0); g.moved('spot', 'parrot'); back = 5.8; } }
    if (back && (back -= dt) <= 0) { back = 0; hold = 0; Object.assign(to, { x: HOME, z: 1, y: 0 }); g.moved('end'); }   // and back to the house
  }
  function bubble(q) { // over the head of the one that talks, never past the edge of the screen
    const { c, s } = scene, t = scene.time - q.at; if (t < 0) return; const p = scene.calm ? 1 : spring(Math.min(1, t / 0.24)) * Math.max(0, Math.min(1, (q.long - t) * 6)), u = Math.max(s, 0.82), [bx, by] = birdAt[q.i] || BIRD(q.i), x = X(bx), y = Y(by - 32); if (x < -40 || x > scene.W + 40) return; c.save(); c.font = '800 16px "Baloo Thambi 2", "Noto Sans Tamil", "Noto Sans Sinhala", sans-serif'; const rows = inLines(q.text), w = Math.min(scene.W - 12, (Math.max(...rows.map(r => c.measureText(r).width)) + 22) * u), h = (rows.length * 19 + 9) * u, cx = clamp(x, w / 2 + 6, scene.W - w / 2 - 6), top = Math.max(6 * s, y - 9 * u - h - (q.i % 2) * 5 * u);
    c.translate(x, y); c.scale(p, p); c.translate(-x, -y); c.fillStyle = '#eaffd9'; c.beginPath(); c.moveTo(clamp(x - 7 * u, cx - w / 2 + 6, cx + w / 2 - 20), top + h - 2); c.lineTo(clamp(x + 7 * u, cx - w / 2 + 20, cx + w / 2 - 6), top + h - 2); c.lineTo(x, Math.max(y, top + h + 4)); c.fill(); c.beginPath(); c.roundRect(cx - w / 2, top, w, h, 11 * u); c.fill(); c.fillStyle = '#17402a'; c.textAlign = 'center'; c.textBaseline = 'middle'; rows.forEach((r, i) => { c.save(); c.translate(cx, top + (15.5 + i * 19) * u); c.scale(u, u); c.fillText(r, 0, 0, (w - 14) / u); c.restore(); }); c.restore();
  }
  const feathers = h => { if (!scene.calm) for (let i = 0; i < 4; i++) scene.bits.push({ x: X(h.x), y: Y(h.y - 18), vx: rand(-40, 40) * k, vy: -rand(30, 80) * k, g: 60 * k, r: 2.4 * k, life: 1.2, max: 1.2, color: ['#e59150', '#ffffff', '#6d5a62'][h.coat] }); };
  function speak(text) { const all = ['Tea is ready!', 'Drive slowly, ah?', 'Eat something first!', 'So proud of you!', 'Win one for me!']; if (!host.own) all.splice(0, 9, 'Come in, come in!', 'Tea is ready!', 'Eat something first!', 'Come again, ah?'); else if (g.mud.total() > 0.4) all.unshift('Wash that tuk!'); word = { text: text || all[turn++ % all.length], t: 0 }; }
  const SEE = { cups: [CUPS, -128, 1.8], trophies: [CUPS, -140, 1.9], hens: [40, -50, 1.5], rockets: [CRATE[0], -110, 1.6], stamps: [GATE[0], -128, 1.8], tree: [TREE[0], -108, 1.15], dog: [-262, -56, 1.7], line: [144, -122, 1.55], swing: [-342, -100, 1.5], pots: [-212, -92, 1.9], tea: [TEA[0], -40, 1.8], kites: [90, -200, 1], mango: [BASKET[0], -78, 1.9], lamp: [-76, -30, 1.35], balloon: [KNOT[0], -196, 1.4], parrot: [384, -152, 1.6], elephant: [280, -80, 1.6], ball: [-128, -50, 1.6], food: [DINNER[0] + 14, -72, 1.75], tuk: [TUK[0], -56, 1.5], amma: [AMMA[0], -100, 1.7] };
  const kiteAt = i => [[104, 338][i] + (scene.calm ? 0 : Math.sin(scene.time * 0.5 + i * 2) * 16), Math.max(tops() + 44, -318) + i * 16 + (scene.calm ? 0 : Math.sin(scene.time * 0.83 + i) * 9)];
  function see(id, who) { // the camera goes there
    let [x, y, z] = SEE[id]; if (id === 'hens') { if (who === 'boss') [x, y] = [PERCH[0], -140]; else { const h = hens[who ?? 0]; if (h) x = h.x; } } if (id === 'dog' && dogs[who ?? 0]) z = 1.4;  if (id === 'pots' && n.pots > 3) z = 1; if (id === 'rockets' && has('rockets') && !scene.calm) z = 1; if (id === 'kites') x = 104; if (id === 'parrot' && !scene.calm) [x, y, z] = host.line || tame ? [BIRD(who ?? 0)[0] + (n.parrot > 1 ? 14 : 0), -152, 1.7] : [x, -170, 1.2]; if (id === 'lamp') z = Math.min(z, W() / 215);
    track = who === 'boss' ? null : id === 'ball' ? balls[who ?? 0] : id === 'dog' ? dogs[who ?? 0] : id === 'hens' ? hens[who ?? 0] : null; z = Math.max(1, Math.min(z, W() / 170, H() / 150)); Object.assign(to, { x, y, z }); slide = 0; hold = z > 1 ? 4.5 : 0; looked = 0;
  }

  // ---- one moment
  function live_(dt) {
    idle += dt; looked += dt; chatter(dt); if (tame && drag == null && cam.z > 1) hold = Math.max(hold, 1); if (hold && drag == null) { if (track) to.x = track.x; if ((hold -= dt) <= 0) { hold = 0; track = null; to.z = 1; } }
    if (tour) { // from one new thing to the next
      tour.t += dt; const x = tour.list[tour.i]; if (!x) { if (tour.t > (tour.wide ? 1.1 : 1.6)) { tour = null; to.z = 1; to.x = HOME; hold = 0; g.moved('end'); } }
      else { if (!tour.at) { tour.at = true; if (tour.wide) { to.x = SEE[x.id][0]; to.z = 1; } else { see(x.id); hold = 0; if (x.id === 'rockets') Object.assign(to, { x: SEE.rockets[0], y: SEE.rockets[1], z: Math.max(1, Math.min(1.6, W() / 170, H() / 150)) }); } } if (!born[x.id] && tour.t > (tour.wide ? 0.42 : 0.85)) { born[x.id] = { at: scene.time, from: x.from }; people(); if (x.id === 'hens') hens.forEach((h, i) => { if (i >= Math.min(2, x.from)) { h.up = 90; h.v = -10; } }); g.moved('new', x); for (let i = 0; i < Math.min(5, x.to - x.from); i++) setTimeout(() => noise(() => sounds.pop(i)), i * 110); if (x.id === 'hens') sounds.hen(false, 0.5); if (x.id === 'dog') sounds.bark(0, 0.5); } if (tour.t > (tour.wide ? 0.7 : 2.5)) { tour.i++; tour.t = 0; tour.at = false; } }
    }
    if (call) visit(dt); else if (!tour && post.length && drag == null && Math.abs(slide) < 2) begin(post.shift()); balls.forEach(b => roll(b, dt));
    hens.forEach(h => walk(h, dt)); dogs.forEach(d => guard(d, dt));
    chicks.forEach((q, i) => { const m = hens[0]; if (!m) return; const tx = m.x - m.dir * (15 + i * 9), ty = m.y + 2 + (i % 2) * 6, dx = tx - q.x, dy = ty - q.y, far = Math.hypot(dx, dy); if (far > 5) { const go = Math.min(far, (far > 40 ? 88 : 24) * dt); q.x += dx / far * go; q.y += dy / far * go; if (Math.abs(dx) > 2) q.dir = Math.sign(dx); q.step += go; } });
    hopV -= 700 * dt; hop = Math.max(0, hop + hopV * dt); if (!hop) hopV = 0; gust *= Math.exp(-dt * 0.9); push *= Math.exp(-dt * 1.6); swing = clamp(swing + push * dt * 1.4 + (0.11 + (has('swing') > 1 ? 0.16 : 0) - swing) * dt * 0.35, 0.05, 0.6); crow = Math.max(0, crow - dt); if (word && (word.t += dt) > 2.8) word = null;
    if (!scene.calm && has('tree') > 2 && Math.random() < dt * 0.35) flower(); petals = petals.filter(p => { if (p.y < p.floor) { p.y += 21 * dt; p.x += (p.vx + Math.sin(scene.time * 2 + p.turn) * 14) * dt; p.turn += p.v * dt; } else p.left -= dt; return p.left > 0; });
    if (!passer) { if (!scene.calm && !call && !post.length && (wait -= dt) < 0) { const dir = Math.random() < 0.5 ? 1 : -1, color = ['red', 'yellow', 'green', 'blue', 'pink'].filter(q => q !== host.color)[Math.floor(rand(0, 4))]; passer = { x: dir > 0 ? -HALF - 120 : HALF + 120, dir, color, look: [Math.floor(rand(0, 6)), 0, Math.floor(rand(0, 6)), 0], spin: 0 }; } } else { passer.x += passer.dir * 118 * dt; passer.spin += 118 * dt / 12; if (Math.abs(passer.x) > HALF + 130) { passer = null; wait = rand(9, 18); } }
    for (const r of rockets) { r.t += dt; r.vy -= 420 * dt; r.y += r.vy * dt; r.x += Math.sin(r.t * 9) * 0.4; if (Math.random() < dt * 80) scene.bits.push({ x: X(r.x) + rand(-2, 2), y: Y(r.y) + 12 * k, vx: rand(-8, 8) * k, vy: 40 * k, r: rand(1.4, 3) * k, grow: 3, life: 0.5, max: 0.5, color: '#ffcf7a' }); } rockets = rockets.filter(r => { if (r.y > r.top) return true; burst(r); return false; });
  }

  // ---- the picture
  function sky(P) {
    const { c, s, d, W: wide, H: high, night, time } = scene, w = wide / s, h = high / s, wallY = high - (GROUND - WALL + 60) * s, sx = w * 0.79, sy = Math.max(46, Math.min(h * 0.2, 92)), shift = cam.x * 0.06 * s;
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    scene.lay(scene.stamp('yard sky', w + 1, h, o => { const l = o.createLinearGradient(0, 0, 0, h - 100); l.addColorStop(0, P.sky[0]); l.addColorStop(1, P.sky[1]); o.fillStyle = l; o.fillRect(0, 0, w + 1, h); if (night) { const r = dice(3); o.fillStyle = '#fff4e6'; for (let i = 0; i < 90; i++) { o.globalAlpha = 0.2 + r() * 0.6; dot(o, r() * w, r() * (h - 150), 0.4 + r() * 0.8); } o.globalAlpha = 1; } o.save(); o.translate(sx - 150, sy - 150); sun(o, P, night); o.restore(); }, 'solid'), 0, 0);
    if (night && !scene.calm) { const r = dice(5); c.fillStyle = '#fff4e6'; for (let i = 0; i < 8; i++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(time * (1.4 + r()) + i * 2); dot(c, r() * wide, r() * wallY * 0.6, 1.4 * s); } c.globalAlpha = 1; }
    for (let i = 0; i < 5; i++) { const z = 0.72 + (i * 5 % 3) * 0.3, span = wide + 330 * s, x = ((i * span / 5 + 40 * s - shift * (1 + z) - (scene.calm ? 0 : time * (3 + z * 2.4))) % span + span) % span - 230 * s, y = Math.max(8 * s, wallY - (96 + (i * 7 % 4) * 48) * s); c.globalAlpha = night ? 0.6 : 0.94; scene.lay(scene.stamp('yard cloud' + i, 190 * z, 80 * z, o => { o.scale(z, z); cloud(o, P, night, i % 3); }), x, y - 40 * s * z); } c.globalAlpha = 1; if (!night) scene.crows(wallY - 60 * s);
  }
  function wide(name, w, h, draw, y, mode, drift = 1) { const o = pic(name, w, h, draw, mode), { c } = scene; if (!o) return; if (cam.z === 1 && Math.abs(o.width - w * k * scene.d) < 1.5) return scene.lay(o, ox + (cam.x * (1 - drift) - w / 2) * k, Y(y) - h * k); c.drawImage(o, ox + (cam.x * (1 - drift) - w / 2) * k, Y(y) - h * k, w * k, h * k); }
  function kites() {
    const { c, time } = scene; for (let i = 0; i < has('kites'); i++) { const f = grown('kites', i); if (f <= 0) continue; let [x, y] = kiteAt(i); const loop = age('kites') < 1.6 && !scene.calm ? age('kites') / 1.6 : 0; if (loop) { x += Math.sin(loop * 6.283) * 40; y += (1 - Math.cos(loop * 6.283)) * 26; } y = -140 + (y + 140) * Math.min(1, f); const foot = [[72, 332][i], WALL - 50], tilt = (scene.calm ? 0.1 : Math.sin(time * 1.4 + i) * 0.13) + loop * 6.283;
      c.strokeStyle = scene.night ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.8)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(X(x), Y(y)); c.quadraticCurveTo(X((x + foot[0]) / 2 + 12), Y((y + foot[1]) / 2 + 26), X(foot[0]), Y(foot[1])); c.stroke();
      live(x, y, q => { q.rotate(tilt); q.strokeStyle = i ? '#f0609e' : '#e0313a'; q.lineWidth = 2.2; q.lineCap = 'round'; q.beginPath(); for (let j = 0; j <= 12; j++) { const a = j / 12, wx = (scene.calm ? Math.sin(j) : Math.sin(time * 5 - j * 0.75)) * 6 * a, wy = 22 + j * 4.6; j ? q.lineTo(wx, wy) : q.moveTo(wx, wy); } q.stroke(); }, 0.9); put(pic('kite' + i, 60, 70, q => A.kite(q, i), 'lit'), 60, 70, x, y, 30, 38, { turn: tilt, grow: 0.9 }); }
  }
  const TABLE = [ // everything that stands on the ground: where its foot is, and how it is drawn
    [-84, () => { const { feast, time } = scene; shade(CUPS, -82, 152, 6, 0.26); put(pic('house', 300, 164, c => A.house(c, scene.night), true, c => { c.globalCompositeOperation = 'lighter'; for (const [x, y, r] of [[266, 86, 26], [234, 116, 40], [55, 100, 34]]) { const f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, 'rgba(255,214,130,.5)'); f.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = f; c.fillRect(x - r, y - r, r * 2, r * 2); } }), 300, 164, CUPS + 1, -84, 150); if (scene.night) { shine(-22, -74, 52, '255,206,120', 0.34); } if (feast) { const on = scene.calm ? 0 : Math.floor(time * 1.6) % 2; for (const x of [-105 - 146, -105]) put(scene.stamp('string' + on, 180, 40, q => feast.string(q, colorsOf('colombo', scene.night), scene.night, on)), 180, 40, x, -188, 0, 0, { grow: 146 / 180 }); } }],
    [-83, () => { // the shelf
      put(pic('shelf', 118, 88, A.shelf, scene.night ? false : 'lit'), 118, 88, CUPS, -92); if (scene.night) shine(CUPS, -156, 74, '255,206,120', 0.3); const left = CUPS - 59, top = -180, flash = (id, i, of) => { const a = age(id) - i * 0.05; return a > 0 && a < 0.5 ? Math.sin(a / 0.5 * Math.PI) : 0; void of; };
      for (let i = 0; i < has('cups'); i++) { const f = grown('cups', i); if (f <= 0) continue; const [x, y] = A.SPOT.cup(i), up = flash('cups', i) * 4; put(pic('cup' + i, 18, 20, c => A.cup(c, i), false), 18, 20, left + x, top + y + 0.4 - up - (1 - Math.min(1, f)) * 24, 9, 20, f !== 1 ? { grow: f } : undefined); }
      for (let i = 0; i < has('trophies'); i++) { const f = grown('trophies', i); if (f <= 0) continue; const [x, y] = A.SPOT.trophy(i), up = flash('trophies', i) * 3; put(pic('trophy', 30, 29, A.trophy, false), 30, 29, left + x, top + y + 0.4 - up, 15, 29, f !== 1 ? { grow: f } : undefined); }
      if (scene.calm) return; const m = has('cups') + has('trophies'); if (m) { const t = scene.time * 0.7, i = Math.floor(t) * 7 % m, a = Math.sin(t % 1 * Math.PI), [x, y] = i < has('trophies') ? A.SPOT.trophy(i) : A.SPOT.cup(i - has('trophies')); live(left + x - 3, top + y - (i < has('trophies') ? 24 : 13), q => { q.globalAlpha = a; q.fillStyle = '#ffffff'; q.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 0.9 : 5 * a, z = j * Math.PI / 4; q.lineTo(Math.cos(z) * r, Math.sin(z) * r); } q.fill(); }); } }],
    [GATE[1], () => { put(pic('gate', 126, 96, c => A.gate(c, scene.night), true, c => { c.globalCompositeOperation = 'lighter'; for (const x of [9, 117]) { const f = c.createRadialGradient(x, 9, 0, x, 9, 9); f.addColorStop(0, 'rgba(255,222,150,.9)'); f.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = f; c.fillRect(x - 9, 0, 18, 18); } }), 126, 96, GATE[0], GATE[1]); if (scene.night) for (const x of [-54, 54]) shine(GATE[0] + x, GATE[1] - 87, 36, '255,206,120', 0.5);
      let i = 0; host.gate.forEach((got, town) => { if (!got) return; const at = i++; if (at >= has('stamps')) return; const f = grown('stamps', at); if (f <= 0) return; const [x, y] = A.PLATE(town), a = age('stamps') - at * 0.07, spin = a > 0 && a < 0.7 && !scene.calm ? Math.cos(a / 0.7 * 6.283) : 1; const { c } = scene; c.save(); c.translate(X(GATE[0] - 63 + x), Y(GATE[1] - 96 + y)); c.scale(spin * (f < 1 ? 1 + (1 - f) * 1.4 : f), f < 1 ? 1 + (1 - f) * 1.4 : f); c.globalAlpha = Math.min(1, f * 1.6); const o = pic(`plate ${town} ${got}`, 22, 22, q => A.plate(q, town, got === 2), false); if (o) c.drawImage(o, -11 * k, -11 * k, 22 * k, 22 * k); c.restore();
        if (got === 2 && !scene.calm) { const t = (scene.time * 0.4 + town * 0.31) % 1; if (t < 0.22) live(GATE[0] - 63 + x - 3, GATE[1] - 96 + y - 4, q => { q.globalAlpha = Math.sin(t / 0.22 * Math.PI); q.fillStyle = '#fff'; q.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 0.8 : 5, z = j * Math.PI / 4; q.lineTo(Math.cos(z) * r, Math.sin(z) * r); } q.fill(); }); } }); }],
    [CRATE[1], () => { const m = has('rockets'), f = grown('rockets', m - 1); if (!m) return; shade(CRATE[0], CRATE[1], 27, 3.4); const left = m - flown; put(pic('crate' + left, 62, 56, c => A.crate(c, left), 'lit'), 62, 56, CRATE[0], CRATE[1], 31, 56, f !== 1 ? { grow: Math.max(born.rockets?.from ? 0.7 : 0, f) } : undefined); }],
    [-79, () => { // the washing
      const m = has('line'); if (!m) return; const f0 = born.line && !born.line.from ? grown('line', 0) : 1, { c, time } = scene; if (f0 <= 0) return; for (const x of LINE) { shade(x, -79, 7, 1.6); put(pic('pole', 8, 72, A.pole, 'lit'), 8, 72, x, -78, 4, 72, f0 !== 1 ? { tall: f0 } : undefined); } const y0 = -78 - 64 * f0, sag = 5, at = u => [LINE[0] + (LINE[1] - LINE[0]) * u, y0 + sag * 4 * u * (1 - u)]; c.strokeStyle = scene.night ? '#cfc3dc' : '#fffaf0'; c.lineWidth = 1.1 * k; c.beginPath(); c.moveTo(X(LINE[0]), Y(y0)); c.quadraticCurveTo(X((LINE[0] + LINE[1]) / 2), Y(y0 + sag * 2), X(LINE[1]), Y(y0)); c.stroke();
      for (let i = 0; i < m; i++) { const f = grown('line', i); if (f <= 0) continue; const [x, y] = at((i + 0.62) / 6.24), wind = scene.calm ? 0 : Math.sin(time * 1.7 + i * 0.55) * 0.07 + Math.sin(time * 0.6) * 0.05 + gust * Math.sin(time * 9 + i * 0.8) * 0.42; put(pic('wash' + i, 28, 42, q => A.washed(q, i), 'lit'), 28, 42, x, y, 14, 2.5, { grow: 0.86 * f, turn: wind * 0.55, lean: -wind * 0.6 }); } }],
    [-85, () => { // balloons on the gate
      const { c, time } = scene, a = age('balloon'); for (const i of [3, 4, 1, 2, 0]) { if (i >= n.balloon || down('balloon', i) < 0) continue; const [bx, by] = place('balloon', i), pull = a < 1.6 ? Math.sin(a * 11) * 0.5 * (1 - a / 1.6) : 0, sway = scene.calm ? 0 : Math.sin(time * 0.9 + i * 0.7) * 0.09 + Math.sin(time * 1.7 + i * 2) * 0.03 + pull * 0.5, x = bx + Math.sin(sway) * 34, y = by + (scene.calm ? 0 : Math.sin(time * 1.3 + i) * 1.6) + Math.abs(pull) * 14;
        c.strokeStyle = scene.night ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.85)'; c.lineWidth = 0.9 * k; c.beginPath(); c.moveTo(X(KNOT[0]), Y(KNOT[1])); c.quadraticCurveTo(X((KNOT[0] + x) / 2 - sway * 30), Y((KNOT[1] + y) / 2 + 3), X(x), Y(y)); c.stroke(); put(pic('balloon' + i, 26, 34, q => A.balloon(q, i), 'lit'), 26, 34, x, y, 13, 33, { turn: sway }); } }],
    [-62, () => { for (let i = n.elephant - 1; i >= 0; i--) { const t = down('elephant', i); if (t < 0) continue; const [x, y] = place('elephant', i), size = HERD[i][1], a = age('elephant') - i * 0.08, walks = a > 0 && a < 1.2 && !scene.calm ? Math.sin(a * 21) * (1 - a / 1.2) : 0; shade(x, y, 17 * size, 3 * size); put(pic('elephant', 44, 36, A.elephant, 'lit'), 44, 36, x, y - Math.abs(walks) * 3, 22, 35, { grow: size, turn: walks * 0.09, tall: squash(t) }); } }],
    [BASKET[1], () => { let m = 0, last = 9; for (let i = 0; i < n.mango; i++) { const t = down('mango', i); if (t >= 0) { m++; last = Math.min(last, t); } } if (!m) return; const a = age('mango'); shade(BASKET[0], BASKET[1], 21, 3.4); put(pic('basket' + m, 46, 38, c => A.basket(c, m), 'lit'), 46, 38, BASKET[0], BASKET[1], 23, 37, { tall: squash(Math.min(last, a > 0 ? a : 9)) }); }],
    [-11, () => { for (let i = 0; i < n.lamp; i++) { const t = down('lamp', i); if (t < 0) continue; const [x, y] = LAMP(i), a = age('lamp') - i * 0.09, big = Math.min(1, Math.max(0, (t - 0.15) * 3)) * (1 + (a > 0 && a < 1 && !scene.calm ? Math.sin(a * Math.PI) * 0.9 : 0)); shade(x, y, 10, 2); if (scene.night) shine(x + 5, y - 14, 30 + big * 8, '255,190,90', 0.55 * Math.min(1, big)); put(pic('lamp', 16, 10, A.lamp, 'lit'), 16, 10, x, y, 8, 9.6, { grow: 1.3, tall: squash(t) }); if (big) live(x + 7, y - 10.6, q => A.flame(q, scene.calm ? 1 : scene.time + i * 1.7, big), 1.25); if (!scene.night && big) shine(x + 7, y - 16, 12, '255,214,130', 0.4); } }],
    [-70, () => { for (let i = 0; i < has('pots'); i++) { const f = grown('pots', i), [x, y] = POTS[i], a = age('pots') - i * 0.06, b = a > 0 && a < 0.5 && !scene.calm ? Math.sin(a / 0.5 * Math.PI * 2) * 0.1 * (1 - a / 0.5) : 0; if (f <= 0) continue; shade(x, y, 10, 2.2); put(pic('pot' + i, 30, 42, c => A.pot(c, i), 'lit'), 30, 42, x, y, 15, 42, f !== 1 || b ? { grow: f, tall: 1 + b * 1.6, turn: b } : undefined); } }],
    [-69, () => { // she is always at home
      const p = FOLK[1], t = scene.time, wave = word || age('amma') < 1.6, pose = wave ? scene.calm ? 1 : Math.sin(t * 9) > 0 ? 1 : 2 : 0, nod = scene.calm ? 0 : Math.sin(t * 1.3) * 0.5; shade(AMMA[0], AMMA[1], 11, 2.4); put(pic('amma' + pose, 58, 84, c => { c.translate(29, 82); person(c, p, SKIN[1], pose); }, 'lit'), 58, 84, AMMA[0], AMMA[1] + nod * 0.5, 29, 82, { grow: 1.12 }); }],
    [-66, () => { const m = has('dog'); if (m < 2) return; const f = grown('dog', 1); if (f <= 0) return; shade(-284, -64, 28, 4); put(pic('kennel', 58, 52, c => A.kennel(c, scene.night)), 58, 52, -284, -64, 29, 52, f !== 1 ? { grow: f } : undefined); }],
    [MANGO[1], () => { shade(MANGO[0] + 12, MANGO[1] + 1, 78, 9, 0.24); const sway = scene.calm ? 0 : Math.sin(scene.time * 0.7) * 0.004; put(pic('mango', 250, 216, A.mango), 250, 216, MANGO[0], MANGO[1], 100, 216, { lean: sway }); }],
    [-52, () => { // the tyre on its rope
      const m = has('swing'); if (!m) return; const f = born.swing && !born.swing.from ? grown('swing', 0) : 1; if (f <= 0) return; const { c } = scene, a = scene.calm ? 0 : Math.sin(scene.time * 1.75) * swing, long = 126 * Math.min(1, f); shade(TYRE[0] + Math.sin(a) * long, -40, 15 - Math.abs(a) * 6, 2.8, 0.24); c.save(); c.translate(X(TYRE[0]), Y(TYRE[1])); c.rotate(-a); c.scale(k, k); c.strokeStyle = '#c9a77a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, long - 13); c.stroke(); c.fillStyle = '#a8875c'; dot(c, 0, long - 14, 2.6);
      const o = pic('tyre', 34, 34, A.tyre, 'lit'); if (o) c.drawImage(o, -17, long - 17, 34, 34); if (m > 1) { const g2 = grown('swing', 1), b = pic('boy', 40, 52, A.boy, 'lit'); if (g2 > 0 && b) { c.translate(0, long + 17); c.scale(g2, g2); c.drawImage(b, -20, -51, 40, 52); } } c.restore(); }],
    [TREE[1], () => { const m = has('tree'); if (!m) return; const b = born.tree, f = b ? grown('tree', m - 1) : 1, was = b?.from || 0; if (f <= 0 && !was) return; shade(TREE[0], TREE[1] + 1, [0, 17, 22, 40, 56, 72][m], 6, 0.22); const a = age('tree'), sway = scene.calm ? 0 : Math.sin(scene.time * 0.9) * 0.008 + (a < 1 ? Math.sin(a * 30) * 0.03 * (1 - a) : 0), size = [0, 0.1, 0.24, 0.42, 0.66, 1][was] / [1, 0.1, 0.24, 0.42, 0.66, 1][m]; put(pic('tree' + m, 190, 176, c => A.araliya(c, m), 'lit'), 190, 176, TREE[0], TREE[1], 95, 172, { lean: sway, grow: was ? size + (1 - size) * f : f }); }],
    [-26, () => { // tea under the tree
      const m = has('tea'); if (!m) return; const spot = [[-36, -4], [36, -4], [4, -15]], f0 = grown('tea', 0); for (const i of [2, 0, 1]) if (i < m) { const f = grown('tea', i); if (f <= 0) continue; const [dx, dy] = spot[i]; shade(TEA[0] + dx, TEA[1] + dy, 13, 2.8); put(pic('chair' + i, 30, 40, c => A.chair(c, i), 'lit'), 30, 40, TEA[0] + dx, TEA[1] + dy, 15, 40, { grow: f * 1.05, flip: i === 1 }); } if (f0 <= 0) return; shade(TEA[0], TEA[1] + 1, 17, 3.2); put(pic('table', 40, 38, A.table, 'lit'), 40, 38, TEA[0], TEA[1] + 1, 20, 38, f0 !== 1 ? { grow: f0 } : undefined);
      if (!scene.calm) live(TEA[0] + 9, TEA[1] - 24, q => { const many = age('tea') < 2 ? 1 : 0.5; q.strokeStyle = '#fff'; q.lineWidth = 1.6; q.lineCap = 'round'; for (let i = 0; i < 2; i++) { const t = (scene.time * 0.5 + i * 0.5) % 1; q.globalAlpha = Math.sin(t * Math.PI) * many; q.beginPath(); q.moveTo(i * 3, -t * 14); q.quadraticCurveTo(i * 3 + 4, -5 - t * 14, i * 3, -9 - t * 14); q.stroke(); } }); }],
    [DINNER[1], () => { // dinner, and more on the table with every few meals
      const m = has('food'); if (!m) return; const f = born.food && !born.food.from ? grown('food', 0) : 1, [x, y] = DINNER, top = y - 31, a = scene.time - biteAt, hop1 = a < 0.35 && !scene.calm ? Math.sin(a / 0.35 * Math.PI) : 0; if (f <= 0) return; shade(x, y + 1, 48, 5); put(pic('dinner table', 108, 42, c => { c.translate(54, 40); dinnerTable(c); }, 'lit'), 108, 42, x, y, 54, 40, f !== 1 ? { grow: f } : undefined); if (f < 0.9) return;
      const piece = (i, name, w, h, draw, px, py, ax, ay) => { const q = i >= m ? 0 : grown('food', i); if (q > 0) put(pic('dinner ' + name, w, h, c => { c.translate(ax, ay); draw(c); }, 'lit'), w, h, x + px, top + py, ax, ay, q !== 1 ? { grow: q } : undefined); }; piece(1, 'pot', 34, 30, curryPot, 34, -1.5, 17, 28); piece(3, 'curd', 38, 24, curd, -33, -2.5, 19, 21); piece(2, 'bananas', 34, 16, c => DISH.banana(c, 2), 33, 5, 17, 11);
      const { id, marks } = dish(), left = 1 - bites / 4; put(pic(`dinner ${id}${marks.join('')} ${bites}`, 58, 34, c => { c.translate(28, 25); c.scale(0.54, 0.54); plate(c, meal(id).dishes.map((d, i) => ({ id: d.id, mark: marks[i], n: left }))); }, 'lit'), 58, 34, x - 1, top + 3, 28, 25, hop1 ? { grow: 1 + hop1 * 0.05, tall: 1 - hop1 * 0.08 } : undefined);
      if (!scene.calm && bites < 4) live(x - 1, top - 6, q => { q.strokeStyle = '#fff'; q.lineWidth = 1.7; q.lineCap = 'round'; for (let i = 0; i < 3; i++) { const t = (scene.time * 0.45 + i / 3) % 1; q.globalAlpha = Math.sin(t * Math.PI) * 0.6; q.beginPath(); q.moveTo(i * 8 - 8, -t * 16); q.quadraticCurveTo(i * 8 - 3, -5 - t * 16, i * 8 - 8, -10 - t * 16); q.stroke(); } }); }],
    [TUK[1], () => { const [x, y] = TUK, { feast } = scene; live(x, y, () => scene.tuk({ still: true, lane: 0, color: host.color, look: host.look, dirt: host.mud, spin: 0.4, hop, hat: feast?.hat, snow: feast?.snow })); }],
    [-34, () => { const all = scene.feast?.guests; if (!all) return; const v = all[1]; put(scene.stamp('yard guest', v[0], v[1], o => v[2](o, colorsOf('colombo', scene.night), scene.night, 0, scene.feast.year), 'lit'), v[0], v[1], 270, -34, v[0] / 2, v[1], { grow: 0.72 }); }],
  ];
  const PECKS = 3; function henPic(h) { // a few pictures of every hen are enough
    const air = h.up > 3, step = h.act === 'walk' || h.act === 'flee' ? 1 + Math.floor(h.step / 6.283 * 6) % 6 : 0, peck = Math.round(h.peck * PECKS), wing = air ? Math.floor(scene.time * 22) % 3 : 0, name = `hen ${h.coat} ${air ? 'a' + wing : `${step} ${peck}`}`;
    return pic(name, 56, 54, c => { c.translate(28, 46); hen(c, air ? { flap: 1, tick: wing * 0.06, coat: h.coat, hat: scene.feast?.hat } : { coat: h.coat, walk: step ? (step - 1) / 6 * 6.283 : Math.PI / 2, peck: peck / PECKS, hat: scene.feast?.hat }); }, 'lit');
  }
  function animals() {
    const all = [...hens.map((h, i) => [h.y, () => { const f = grown('hens', i > 1 ? 3 : i); if (f <= 0) return; shade(h.x, h.y, 11 - Math.min(4, h.up * 0.05), 2.4); put(henPic(h), 56, 54, h.x, h.y - h.up, 28, 51, { flip: h.dir < 0, grow: 0.86 }); }]), ...chicks.map((q, i) => [q.y, () => { const f = grown('hens', 2); if (f <= 0) return; const st = Math.floor(q.step / 3) % 2; shade(q.x, q.y, 4.6, 1.2); put(pic('chick' + st, 14, 14, c => A.chick(c, st ? 1.6 : -1), 'lit'), 14, 14, q.x, q.y - (st ? 1 : 0), 7, 13.6, { flip: q.dir < 0, grow: f * 1.05 }); void i; }]),
      ...dogs.map(d => [d.y, () => { const f = grown('dog', d.i ? 2 : 0), size = d.i ? 0.56 : 0.76, skin = DOGS[d.i ? 3 : 0]; if (f <= 0) return; if (d.act === 'sleep') { const b = scene.calm ? 0 : Math.sin(scene.time * 1.9 + d.i) * 0.018; shade(d.x, d.y, d.i ? 16 : 22, 3); put(pic('sleeper' + d.i, 58, 28, c => A.sleeper(c, skin, d.i), 'lit'), 58, 28, d.x, d.y, 29, d.i ? 25.4 : 25.8, { grow: f, tall: 1 + b }); if (!scene.calm) live(d.x - (d.i ? 14 : 24), d.y - 24, q => { q.fillStyle = scene.night ? '#fff7e6' : '#2b2338'; q.font = '800 9px "Baloo Thambi 2", sans-serif'; for (let i = 0; i < 2; i++) { const t = (scene.time * 0.4 + i * 0.5 + d.i * 0.3) % 1; q.globalAlpha = Math.sin(t * Math.PI) * 0.8; q.fillText('z', -t * 8, -t * 16); } }); return; }
        live(d.x, d.y, q => { if (d.dir < 0) q.scale(-1, 1); dog(q, d.act === 'run' ? d.run * 1.9 : 0, scene.calm ? 0.3 : scene.time, { ...skin, bark: d.bark > 0 && Math.sin(scene.time * 22) > -0.2 }); }, size); }]), ...balls.map((b, i) => [b.y, () => { if (down('ball', i) < 0) return; shade(b.x, b.y, 8.4 - Math.min(3, b.up * 0.05), 1.9); round(i, b.x, b.y - 8.4 - b.up, b.turn); }])]; return all;
  }
  function draw(dt) {
    const { c, night, time, s } = scene, P = colorsOf('colombo', night), snow = !!scene.feast?.snow; if (!hens.length && has('hens') || !dogs.length && has('dog')) people(); spent = 0; live_(dt); aim(dt); sky(P); const deep = GROUND - WALL + 8;
    kites(); wide('behind', A.WIDE, 150, q => A.behind(q, night), WALL - 26, true, 0.86); for (const v of [passer, call]) if (v) live(v.x, WALL - (v === call ? 34 : 20), q => { if (v === call || v.dir < 0) q.scale(-1, 1); const w = v.who || v; scene.tuk({ lane: 1, color: w.color, look: w.look, spin: v.spin, hat: scene.feast?.hat, snow: scene.feast?.snow }); }, 0.78);
    wide('ground', A.WIDE, deep, q => A.ground(q, P, night, snow, deep), GROUND, false); wide('wall', A.WIDE, 60, q => A.wall(q, night, snow), WALL + 2, 'lit'); put(pic('flowers', 150, 74, q => A.bougain(q), true), 150, 74, -302, WALL + 2); put(pic('flowers 2', 150, 74, q => A.bougain(q, 5), true), 150, 74, -560, WALL + 2);
    if (has('hens') >= 5) { const f = grown('hens', 4), a = crow > 0 && !scene.calm ? Math.sin(Math.min(1, (1.7 - crow) * 2.4) * Math.PI / 2) * (crow < 0.3 ? crow / 0.3 : 1) : 0; if (f > 0) put(pic(crow > 0.1 ? 'rooster 1' : 'rooster', 70, 62, q => { q.translate(40, 54); hen(q, { coat: 3, walk: Math.PI / 2, mood: crow > 0.1 ? 'glad' : 'cross', tick: 0, hat: scene.feast?.hat }); }, 'lit'), 70, 62, PERCH[0], PERCH[1] + (scene.calm ? 0 : Math.sin(time * 2) * 0.4), 40, 59, { grow: f * 0.95, turn: -a * 0.34, tall: 1 + a * 0.1 }); }
    for (let i = 0; i < n.parrot; i++) { if (down('parrot', i) < 0) continue; const [x, y] = BIRD(i), u = scene.calm ? 2 : (time - (away[i] ?? -99)) / (3 + i * 0.25); if (u > 0 && u < 1) { const side = i % 2 ? -1 : 1, a = u * 6.283; bird(...birdAt[i] = [x - Math.sin(a) * (74 + i * 9) * side - Math.sin(a * 2) * 18, y - (1 - Math.cos(a)) * 30], true, Math.cos(a) * side < 0); } else { birdAt[i] = null; const t = (time * 0.5 + i * 0.37) % 4, talks = talk.some(q => q.i === i && q.on); bird(x, y, false, talks ? i > 0 : i % 2 === 0 ? t < 3.1 : t > 2.2, scene.calm ? 0 : talks ? Math.sin(time * 15) * 0.13 : Math.sin(time * 2.2 + i * 1.9) * 0.05 + (t > 1 && t < 1.4 ? Math.sin((t - 1) * 31) * 0.1 : 0)); } }
    for (const [, f] of [...TABLE, ...animals()].sort((a, b) => a[0] - b[0])) f(); gifts();
    for (const p of petals) live(p.x, p.y, q => { q.globalAlpha = Math.min(1, p.left); q.rotate(p.turn); A.flower(q, 0, 0, 4.4); }); for (const r of rockets) { shine(r.x, r.y + 12, 16, '255,190,90', 0.9); live(r.x, r.y, q => { q.fillStyle = r.hue; q.fillRect(-3, -12, 6, 16); q.fillStyle = '#fff7e6'; q.fillRect(-3, -6, 6, 3); q.fillStyle = '#e0313a'; q.beginPath(); q.moveTo(-4.5, -12); q.lineTo(0, -20); q.lineTo(4.5, -12); q.fill(); q.fillStyle = '#b58a5c'; q.fillRect(-0.7, 4, 1.4, 14); }); }
    if (!scene.calm) { if (night) for (let i = 0; i < 9; i++) { const x = -460 + i * 118 + Math.sin(time * 0.5 + i * 2.1) * 34, y = -56 - i % 3 * 26 + Math.sin(time * 0.8 + i) * 14, a = Math.max(0, Math.sin(time * 1.5 + i * 1.9)); if (a > 0.05) shine(x, y, 7, '200,255,120', a); } else if (!snow && has('pots') + has('tree')) for (let i = 0; i < 2; i++) { const x = (i ? 60 : -200) + Math.sin(time * 0.43 + i * 3) * 66 + Math.sin(time * 1.3) * 9, y = -98 + Math.sin(time * 0.9 + i * 2) * 20, w = Math.abs(Math.sin(time * 11 + i)); live(x, y, q => { for (const z of [-1, 1]) { q.fillStyle = i ? '#6cc7ff' : '#ffb52e'; q.beginPath(); q.ellipse(z * 3 * w, -1.6, 3.2 * w + 0.3, 3.6, z * 0.5, 0, 7); q.ellipse(z * 2.2 * w, 2.4, 2.2 * w + 0.2, 2.2, 0, 0, 7); q.fill(); } q.fillStyle = '#2b2338'; q.fillRect(-0.5, -3.4, 1, 7); }); } }
    c.setTransform(scene.d, 0, 0, scene.d, 0, 0); if (scene.feast?.air) scene.feast.air(scene); if (word) { const p = scene.calm ? 1 : spring(Math.min(1, word.t / 0.3)) * Math.min(1, (2.8 - word.t) * 5), x = X(AMMA[0] - 10), y = Math.max(x > scene.W - 130 && x < scene.W + 40 ? 74 : 24 * s, Y(AMMA[1] - 82)); c.save(); c.translate(x, y); c.scale(p, p); c.translate(-x, -y); c.scale(s, s); shout(c, x / s, y / s, word.text, W()); c.restore(); }
    if (call && call.step > 0 && call.step < 5) { const p = spring(Math.min(1, (call.t - 1.45) / 0.3)), x = X(call.x + 6), y = Math.max(24 * s, Y(WALL - 130)); c.save(); c.translate(x, y); c.scale(p, p); c.translate(-x, -y); c.scale(s, s); shout(c, x / s, y / s, call.shout, W()); c.restore(); }
    for (const q of talk) bubble(q);
    if (!tour && !call && cam.z === 1 && drag == null) ahead();
  }

  // ---- fingers
  const hit = (sx, sy) => { // what is under this point, the nearest first
    const x = (sx - ox) / k, y = (sy - oy) / k, on = (px, py, w, h, pad = 6) => x > px - w / 2 - pad && x < px + w / 2 + pad && y > py - h - pad && y < py + pad;
    for (const [i, b] of balls.entries()) if (on(b.x, b.y - b.up, 18, 18, 9)) return ['ball', i];
    for (const [i, h] of hens.entries()) if (on(h.x, h.y - h.up, 30, 34, 8)) return ['hens', i]; for (const q of chicks) if (on(q.x, q.y, 12, 12, 7)) return ['hens', 0]; for (const [i, d] of dogs.entries()) if (on(d.x, d.y, i ? 34 : 48, d.act === 'sleep' ? 22 : 42, 7)) return ['dog', i];
    if (n.mango && on(...BASKET, 44, 34, 3)) return ['mango']; for (let i = 0; i < n.lamp; i++) if (on(...LAMP(i), 22, 24, 5)) return ['lamp']; for (let i = 0; i < n.elephant; i++) if (on(HERD[i][0], -62, 44 * HERD[i][1], 36 * HERD[i][1], 3)) return ['elephant']; for (let i = 0; i < n.parrot; i++) if (on(...BIRD(i), 20, 32, 3)) return ['parrot', i]; for (let i = 0; i < n.balloon; i++) if (on(...place('balloon', i), 26, 34, 3)) return ['balloon'];
    if (has('food') && on(DINNER[0], DINNER[1], 100, 54, 0)) return ['food']; if (on(TUK[0], TUK[1], 126, 88, 0)) return ['tuk']; if (on(TEA[0], TEA[1], 104, 44)) return ['tea']; if (on(TYRE[0], -46, 46, 60, 8)) return ['swing']; if (on(-284, -64, 58, 50, 0) && has('dog') > 1) return ['dog']; for (let i = 0; i < has('pots'); i++) if (on(...POTS[i], 20, 38, 3)) return ['pots']; if (on(...AMMA, 24, 62, 5)) return ['amma'];
    if (on(...CRATE, 50, 56)) return ['rockets']; if (on(...GATE, 124, 96, 0)) return ['stamps']; if (has('hens') >= 5 && on(...PERCH, 40, 42, 4)) return ['hens', 'boss']; if (has('line') && on(144, -92, 128, 54, 4)) return ['line']; if (on(CUPS, -148, 118, 34, 0)) return ['trophies']; if (on(CUPS, -92, 118, 55, 0)) return ['cups'];
    for (let i = 0; i < has('kites'); i++) { const [a, b] = kiteAt(i); if (on(a, b + 34, 54, 62, 8)) return ['kites']; } if (on(TREE[0], TREE[1], 120, 130)) return ['tree']; return [null];
  };
  return {
    draw, get touring() { return !!tour; }, get busy() { return tour || call || drag != null || cam.z !== 1 || rockets.length > 0; }, sides: () => { const r = reach(1); return [to.x > -r + 8, to.x < r - 8]; },
    open(list, visits = [], other = null) { // list: what is new since the last visit, visits: friends with gifts, other: somebody else's yard
      host = other || mine(); n = host.n; came = {}; call = null; balls = []; away = []; post = scene.calm ? [] : visits.slice(0, 3); for (const v of post) came[v.id] = { from: v.from, at: Infinity, x: STOP };
      born = {}; tour = null; bump = {}; word = null; drag = null; slide = hold = 0; flown = 0; rockets = []; hop = hopV = 0; passer = null; wait = 4; idle = 0; near.clear(); hens = []; chicks = []; dogs = []; petals = [];
      const all = list.map(x => ({ ...x })).sort((a, b) => SEE[a.id][0] - SEE[b.id][0]); if (all.length && !scene.calm) tour = { list: all, i: 0, t: -0.5, at: false, wide: all.length > 3 }; people();
      Object.assign(to, { x: HOME, z: 1, y: 0 }); track = null; Object.assign(cam, scene.calm ? to : { x: tour ? HOME : HOME + 150, z: 1, y: 0 }); bites = 0; biteAt = -9; talk = []; birdAt = []; back = 0; tame = false; greet = !host.own && host.line && n.parrot ? 1.7 : 0; if (!tour) speak(host.own ? all.length ? 'Look, look!' : 'Come, sit!' : 'Come in, come in!');
    },
    give(v) { // one more gift, while the yard is open
      n[v.id] = v.to; if (scene.calm) { people(); g.moved('gift', v); g.moved('end'); return; } came[v.id] = { from: v.from, at: Infinity, x: STOP }; people(); post.push(v);
    },
    learn(line) { // it tries, gets it wrong, and then it knows it
      host.line = line; talk = []; if (!line) return; const wrong = jumble(line), long = 1.4 + wrong.length * 0.05, others = n.parrot > 1 ? 1.1 : 0; talk.push({ i: 0, text: wrong, at: scene.time, long, aloud: true }, ...others ? [{ i: 1, text: 'No, no!', at: scene.time + long, long: others }] : [], { i: 0, text: line, at: scene.time + long + others + 0.1, long: 2.2 + line.length * 0.05, aloud: true });
    },
    hear(word) { talk = []; say_(0, word); },   // while you type, it repeats what it hears
    teach(on) { tame = on; if (on) { greet = 0; if (cam.z < 1.1 && to.z < 1.1) see('parrot', 0); } },
    see(id) { this.skip(); see(id); g.moved('spot', id); },
    skip() { greet = back = 0; for (const v of post) { delete came[v.id]; g.moved('gift', v); } post = []; if (!tour) return; for (const x of tour.list) if (!born[x.id]) born[x.id] = { at: scene.time - 9, from: x.from }; tour = null; people(); to.z = 1; hold = 0; g.moved('end'); },
    show(id, who) { this.skip(); see(id, who); react(id, who); g.moved('spot', id); },
    look(by) { this.skip(); to.z = 1; hold = 0; to.x = clamp(to.x + by * Math.min(260, W() * 0.62), -reach(1), reach(1)); g.moved('pan'); },
    down(id, x, y) { drag = { id, x, y, at: x, far: 0, t: scene.time, v: 0 }; slide = 0; idle = 0; greet = back = 0; },
    move(id, x) { if (drag?.id !== id) return; const dx = x - drag.at; drag.far += Math.abs(dx); drag.at = x; if (drag.far < 7) return; if (!drag.on) { drag.on = true; this.skip(); hold = 0; to.z = 1; } const dt = Math.max(0.004, scene.time - drag.t); drag.t = scene.time; drag.v += (-dx / scene.s / dt - drag.v) * 0.4; to.x = clamp(to.x - dx / scene.s, -reach(1), reach(1)); g.moved('pan'); },
    up(id, x, y, gone) { if (drag?.id !== id) return; const d = drag; drag = null; if (gone) return; if (d.on) { slide = scene.calm || scene.time - d.t > 0.09 ? 0 : clamp(d.v, -900, 900); return; } if (tour) return this.skip(); const [what, who] = hit(x, y); if (what) this.show(what, who); else { hold = 0; to.z = 1; } },
    things: THINGS,
  };
}
