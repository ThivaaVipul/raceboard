// Lantern night: you type, and your letters are the hands of Thatha. He bends the bamboo, ties it, pastes the paper, cuts the tails and
// lights the candle, and every slip leaves a wrinkle in the paper. The rules are in src/lantern.js, the drawings in src/lanternart.js,
// src/workshopart.js and src/thatha.js.
import * as L from './lantern.js';
import * as A from './lanternart.js';
import * as R from './workshopart.js';
import * as T from './thatha.js';
import * as M from './model.js';
import { arm, hand, palms } from './kitchenart.js';
import { bubble } from './bubble.js';

const { TOP, SHOULDER, AT } = R, rand = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixed = (a, b, k) => a + (b - a) * k, ease = (dt, k) => 1 - Math.exp(-dt * k), soft = k => { const x = clamp(k); return x * x * (3 - 2 * x); }, spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const SAID = { bend: ['Bamboo likes slow hands.', 'See how it bends!', 'Nice and round!'], tie: ['Tight, but not too tight!', 'Good knots!', 'It will hold!'], paste: ['Smooth, no bubbles!', 'What a colour!', 'So smooth!'], trim: ['That looks good!', 'Two colours!', 'Lovely!'], tails: ['See them dance!', 'Long ones are the best!'], light: ['Careful now…'] };
const SLIPPED = { bend: ['Aiyo, it jumped!', 'Hold it tight!'], tie: ['Aiyo, the string!', 'Tie it again!'], paste: ['Aiyo, a wrinkle!', 'Smooth it out!'], trim: ['Aiyo, a wrinkle!', 'Smooth it out!'], tails: ['Aiyo, crooked!', 'Mind the scissors!'], light: ['Mind the wind!', 'Aiyo, slowly!'] };
const SLOT = [-122, 138, -166, 176, -250, 246, 330, -334, 410, -414], PILE = [26, TOP - 6], SPOOL = [-90, TOP - 3], SCISSORS = [118, TOP - 9], BOXED = { x: -72, y: -66, w: 144, h: 150 };   // BOXED: the room a lantern needs around its middle

// g: what the page lends: wake, launch, keep, finish, save, hush, race
export function createWorkshop(g) {
  const { saved, scene, sounds, news, $ } = g, side = x => clamp((x / 200) * 0.8, -0.8, 0.8); let raw = null, lit = null, rawKey = '', litKey = '';
  function begin(id) {
    g.wake(); const { shape, hue } = L.nextLantern(saved, id), steps = L.plan(shape, hue), used = steps.map(s => s.text), b = A.parts(shape.id);
    g.launch({ text: used.join(''), color: saved.color, rivals: [], phase: 'go', news: !saved.lanterns.total ? 'Type, and your letters make a lantern.' : `Tonight: a ${L.nameOf({ id: shape.id, hue })}.`,
      lantern: { id: shape.id, hue, shape, steps, used, b, n: 0, pos: 0, time: 0, beat: 9, idle: 9, hits: 0, ax: -46, L: [-20, -130], R: [30, -120], mood: '', moodFor: 0, blink: 2, look: 0.4, word: null, sw: 0, sv: 0, jolt: 0, slips: 0, creases: [], fresh: [], flies: [], dim: 0, gust: 0, struck: false, over: 0, lit: 0, zoom: 0, notes: 0, said: 0, hung: saved.lanterns.hung.slice(-scene.W / scene.s / 90).reverse() } });
    const k = g.race().lantern, per = Math.min(5, b.sticks.length); k.groups = Array.from({ length: Math.ceil(b.sticks.length / Math.ceil(b.sticks.length / per)) }, (_, i, z = Math.ceil(b.sticks.length / per)) => b.sticks.slice(i * z, i * z + z)); k.main = b.order.filter(i => b.paper[i].t !== 2); k.trim = b.order.filter(i => b.paper[i].t === 2);
    $('type').ariaDescription = used.join('. ');
  }
  const step_ = k => k.steps[k.n], shown = k => k.steps.find(s => k.pos < s.to) || k.steps.at(-1), along = (k, s) => clamp((k.pos - s.from) / (s.to - s.from)), beamY = () => R.beamY(scene.H / scene.s);
  const share = (u, n) => { const i = Math.min(n - 1, Math.floor(u * n)); return [i, u >= 1 ? 1 : clamp(u * n - i)]; };   // which of n things is being worked on, and how far it is
  const swung = (k, [x, y], a = k.sw) => { const len = AT[1] + y - beamY(), q = x; return [AT[0] + q * Math.cos(a) - len * Math.sin(a), beamY() + len * Math.cos(a) + q * Math.sin(a)]; };   // a point of the lantern, out in the room

  // ---- typing
  const spare = r => { const i = r.run.i; return i > 0 && r.lantern.steps.some(s => s.from === i); };   // a space at the end of a line is a habit, not a slip
  const feel = (k, mood, s = 1.2) => { k.mood = mood; k.moodFor = s; }, say = (k, text, mood = 'happy', long = 1.9) => { k.word = { text, t: 0, long }; feel(k, mood, long); };
  function slipped(r) {
    const k = r.lantern, s = step_(k), hard = r.slips > 1; if (!hard) k.slips++; k.sv += (Math.random() < 0.5 ? -1 : 1) * (hard ? 0.25 : 0.7); k.jolt = 1;
    if (!hard) { crease(k); if (s.kind === 'light') k.gust = 1; else if (s.kind === 'bend') sounds.bend(0.1, 0); else if (s.kind !== 'tie') sounds.crumple(0.15); if (s.kind === 'tie') { sounds.bend(0.1, 1); } }
    if (k.time - (k.told ?? -9) > 3.5) { k.told = k.time; say(k, one(SLIPPED[s.kind]), 'worry', 1.6); } else { if (k.mood !== 'worry') k.word = null; feel(k, 'worry', 0.9); }   // no praise with a worried face
  }
  const placed = k => { const v = shown(k), u = along(k, v), at = k.steps.indexOf(v), full = kind => at > L.KINDS.indexOf(kind), part = (kind, list) => full(kind) ? list.length : v.kind === kind ? share(u, list.length)[0] + (u >= 1 ? 1 : 0) : 0; return { sticks: part('bend', k.groups), knots: full('tie') ? k.b.knots.length : v.kind === 'tie' ? Math.floor(u * k.b.knots.length) : 0, main: part('paste', k.main), trim: part('trim', k.trim), eye: at > L.KINDS.indexOf('trim') }; };
  function crease(k) { // a wrinkle in a piece that is already on, or in the first one that comes
    const p = placed(k), on = new Set([...k.main.slice(0, p.main), ...k.trim.slice(0, p.trim)]), free = [...k.b.creased, ...k.b.wide].find(i => on.has(i) && !k.creases.includes(i)); if (free != null && k.creases.length < 6) { k.creases.push(free); k.fresh.push({ i: free, t: k.time }); } else if (!on.size) k.waiting = Math.min(3, (k.waiting || 0) + 1);
  }
  function moved(r) { // called for every right letter
    const k = r.lantern, i = r.run.i, s = step_(k), n = ++k.hits, word = s.words.some(w => i === w.to); k.beat = k.idle = 0; k.sv += rand(-0.05, 0.05);
    if (s.kind === 'bend') { if (n % 2 || word) sounds.bend(0.1, word ? 0 : n); } else if (s.kind === 'tie') { if (n % 2) sounds.tie(0.1, n); } else if (s.kind === 'paste' || s.kind === 'trim') { if (n % 2 || word) sounds.paper(0.1, word ? 1.5 : 0.8); } else if (s.kind === 'tails') { if (n % 2) sounds.snip(0.15); snippet(k, s); }
    if (word) sounds.chime(k.notes++, s.kind === 'light' ? 1.4 : 0.8); if (s.kind === 'light' && !k.struck && i - s.from >= 3) { k.struck = true; sounds.strike(); sparks(k); }
    if (i >= s.to) ended(r, s);
  }
  function ended(r, s) {
    const k = r.lantern; if (k.waiting && s.kind === 'paste') while (k.waiting-- > 0) crease(k); if (k.n < k.steps.length - 1) { k.n++; $('say').textContent = `Step ${k.n} of 6 is done.`; if (k.steps[k.n].kind === 'light') { paintLit(k); say(k, SAID.light[0], 'calm', 1.6); } else if (Math.random() < 0.7 || !k.said) { k.said++; say(k, one(SAID[s.kind]), 'happy', 1.6); } return; } finale(r);
  }
  function finale(r) {
    const k = r.lantern, mark = L.markOf(k.slips); r.phase = 'end'; k.mark = mark; k.over = 0.001; r.run.time = r.clock; k.pos = r.run.i; k.word = null; $('type').blur(); g.hush(); sounds.glow(); k.sv += 0.5; burst(k);
    setTimeout(() => { if (g.race() !== r) return; if (mark === 2) { sounds.win(); scene.confetti(); } say(k, L.verdict(mark), mark === 2 ? 'proud' : 'happy', 3.2); }, 1300); setTimeout(() => { if (g.race() === r) end(r); }, 4300);
  }
  function poke(px, py) { // a tap on the lantern makes it swing, a tap on Thatha makes him talk
    const r = g.race(), k = r.lantern, x = (px - scene.W / 2) / scene.s, y = (py - scene.H) / scene.s; if (k.time - (k.poked ?? -9) < 0.25) return; k.poked = k.time; const near = Math.abs(x - AT[0]) < 56 && y < TOP && y > AT[1] - 60;
    if (near && k.n) { k.sv += x > AT[0] ? -1.5 : 1.5; sounds.paper(0.15); if (k.over) sounds.chime(Math.floor(rand(0, 8))); } else if (Math.abs(x - k.ax) < 40 && y < TOP) { sounds.join(); say(k, one(k.over ? ['Keep it, or give it away!', 'I like this one.'] : ['My father taught me this.', 'Slowly is fine.', 'No machine can do this.', 'We made hundreds of these.']), 'happy'); }
    else { const i = k.hung.findIndex((_, i) => Math.abs(x - SLOT[i]) < 24 && y < beamY() + 74); if (i >= 0) { (k.push ||= {})[i] = k.time; sounds.chime(i * 3); } }
  }

  // ---- small things in the air
  function snippet(k, s) { if (scene.calm || k.flies.length > 30) return; const [x, y] = cut(k, s), w = swung(k, [x, y]); for (let i = 0; i < 2; i++) k.flies.push({ x: w[0], y: w[1], vx: rand(-26, 26), vy: rand(-34, -6), turn: rand(0, 6), spin: rand(-7, 7), color: A.PAPER[i ? L.SECOND[k.hue] : k.hue][0], t: 0 }); }
  const spray = (n, [x, y], fast, colors) => { if (scene.calm) return; const s = scene.s; for (let i = 0; i < n; i++) { const a = rand(0, 6.3), v = rand(0.3, 1) * fast; scene.bits.push({ hot: true, x: scene.W / 2 + x * s, y: scene.H + y * s, floor: scene.H + TOP * s, vx: Math.cos(a) * v * s, vy: (Math.sin(a) * v - 30) * s, g: 90 * s, r: rand(0.8, 1.9) * s, life: rand(0.4, 1), max: 1, color: one(colors) }); } };
  const sparks = k => { void k; spray(9, [R.BOX + 14, TOP - 18], 90, ['#fff6d8', '#ffcf4a', '#ff9a2e']); }, burst = k => spray(26, AT, 150, ['#fff6d8', '#ffe28a', A.PAPER[k.hue][3]]);

  // ---- one moment of it all
  function step(r, dt) {
    const k = r.lantern, still = scene.calm; k.time += dt; k.beat += dt; k.idle += dt; if (r.phase !== 'end') r.clock += dt; else k.over += dt; k.pos += (r.run.i - k.pos) * (still ? 1 : ease(dt, 13)); if (Math.abs(r.run.i - k.pos) < 0.01) k.pos = r.run.i;
    k.sv += (-k.sw * 26 - k.sv * 1.5) * dt; k.sw = still ? 0 : clamp(k.sw + k.sv * dt, -0.3, 0.3); k.jolt = Math.max(0, k.jolt - dt * 3); k.gust = Math.max(0, k.gust - dt * 1.4);
    for (const f of k.flies) { f.t += dt; f.vy += 60 * dt; f.vx *= Math.exp(-dt * 1.2); f.vy = Math.min(f.vy, 34); f.x += (f.vx + Math.sin(f.t * 6 + f.turn) * 14) * dt; f.y += f.vy * dt; } k.flies = k.flies.filter(f => f.y < TOP + 4 && f.t < 4);
    if ((k.moodFor -= dt) <= 0) k.mood = k.over ? 'happy' : ''; if ((k.blink -= dt) < -0.13) k.blink = rand(1.8, 4.6); if (k.word && (k.word.t += dt) > k.word.long) k.word = null;
    const v = shown(k), u = along(k, v), to = k.over ? 1 : v.kind === 'light' ? 0.35 + 0.5 * u : 0; k.dim += (to - k.dim) * (still ? 1 : ease(dt, 3)); if (k.over) { k.lit = still ? 1 : clamp(k.over / 0.55); k.shine = still ? 1 : k.lit + Math.exp(-((k.over - 0.45) ** 2) / 0.05) * 0.7; }
    const w = work(k, v, u), h = still ? 1 : ease(dt, 15); k.ax += (w.ax - k.ax) * (still ? 1 : ease(dt, 6)); for (const q of ['L', 'R']) for (const i of [0, 1]) k[q][i] += (w[q][i] - k[q][i]) * h; k.look += (w.look - k.look) * ease(dt, 8); k.zoom += ((k.over > 0.9 ? 1 : 0) - k.zoom) * (still ? 1 : ease(dt, 1.7)); k.hold = w;
  }
  function cut(k, s) { const [i, f] = share(along(k, s), k.b.tails.length), t = k.b.tails[i]; return [t[0], t[1] + t[2] * soft(f / 0.82)]; }
  const lean = x => clamp(AT[0] + x - 78, -66, -24);
  // Where his hands are. They follow the piece that is being worked on
  function work(k, s, u) {
    const hit = scene.calm ? 0 : Math.exp(-k.beat * 12), rest = scene.calm ? 0 : Math.sin(k.time * 1.6) * 0.8, on = p => swung(k, p);
    if (k.over) { const up = k.over > 0.35 && k.over < 2.2; return up ? { ax: -52, L: [-92, SHOULDER - 6 + rest * 3], R: [-14, SHOULDER - 12 - rest * 3], look: 1, open: true } : { ax: -52, L: [-56, SHOULDER + 40 + rest], R: [-48, SHOULDER + 40 + rest], look: 1, palms: true }; }
    if (s.kind === 'bend') { const [i, f] = share(u, k.groups.length), group = k.groups[i], [a, b] = ends(group, f), left = a[0] <= b[0] ? a : b, right = left === a ? b : a; return { ax: lean((left[0] + right[0]) / 2), L: on(left), R: on(right), look: clamp(0.5 + right[0] / 90) }; }
    if (s.kind === 'tie') { const n = Math.min(k.b.knots.length - 1, Math.floor(u * k.b.knots.length)), p = k.b.knots[n], a = k.hits * 1.5 + k.beat * 3; return { ax: lean(p[0]), L: on([p[0] - 15, p[1] + 9]), R: on([p[0] + 4 + Math.cos(a) * 6, p[1] + 3 + Math.sin(a) * 5]), look: clamp(0.5 + p[0] / 90), knot: on(p) }; }
    if (s.kind === 'paste' || s.kind === 'trim') { const list = s.kind === 'paste' ? k.main : k.trim, [i, f] = share(u, list.length), x = k.b.paper[list[i]], fly = soft(f / 0.6), to = on([x.mid[0] + 5, x.mid[1] + 8]), press = f > 0.6 ? Math.sin((f - 0.6) * 24) * 6 : 0, up = k.b.paper[list[Math.min(list.length - 1, i)]].mid, t = k.hits * 1.3; return { ax: lean(x.mid[0]), L: on([up[0] - 13 + Math.cos(t) * 5, up[1] + 3 + Math.sin(t * 1.3) * 5]), R: [mixed(PILE[0] + 12, to[0], fly) + press, mixed(PILE[1] - 4, to[1], fly) - Math.sin(fly * 3.14) * 8], look: clamp(0.4 + x.mid[0] / 90), tool: 'brush', open2: true }; }
    if (s.kind === 'tails') { const [i] = share(u, k.b.tails.length), t = k.b.tails[i], c = on(cut(k, s)); return { ax: lean(t[0] - 6), L: on([t[0] - 7, t[1] - 2]), R: [c[0] - 24, c[1] + 11 + hit * 2], look: clamp(0.4 + t[0] / 90), tool2: 'scissors', gape: scene.calm ? 0.6 : 0.25 + 0.75 * clamp(k.beat * 7) }; }
    const go = soft((u - 0.3) / 0.62), end = on([0, k.b.top + 88]), strike = u < 0.22 ? Math.sin(k.hits * 2.2) * 7 : 0; return { ax: mixed(-56, -40, go), L: [mixed(R.BOX - 6, on([-20, 38])[0], go), mixed(TOP - 9, on([-20, 38])[1], go) + rest], R: [mixed(R.BOX + 12 + strike, end[0] - 9, go), mixed(TOP - 14, end[1] + 16, go) - Math.sin(go * 3.14) * 10], look: mixed(-0.1, 0.8, go), tool2: 'match', flame: u < 0.18 ? 0 : clamp((u - 0.18) / 0.08) * (1 - k.gust * 0.65) };
  }
  const bendy = f => soft((f - 0.2) / 0.76); function ends(group, f) { const u = bendy(f), first = A.bent(group[0], u), last = A.bent(group.at(-1), u); return group.length > 1 ? [first.at(-1), last.at(-1)] : [first[0], first.at(-1)]; }

  // ---- how it looks
  const pic = (name, w, h, draw, light = false) => scene.stamp(`w ${name}`, w, h, draw, light);
  function canvas(cv, key, was, draw) { const q = scene.s * scene.d * 1.2; if (key !== was) { cv.width = Math.ceil(BOXED.w * q); cv.height = Math.ceil(BOXED.h * q); const o = cv.getContext('2d'); o.setTransform(q, 0, 0, q, -BOXED.x * q, -BOXED.y * q); draw(o); } return key; }
  function paintRaw(k) { // all that is finished so far. Painted anew only when something is added
    raw ||= document.createElement('canvas'); const p = placed(k), many = k.creases.length, key = `${k.id} ${k.hue} ${p.sticks} ${p.knots} ${p.main} ${p.trim} ${p.eye} ${many} ${scene.s * scene.d}`; if (key === rawKey) return;
    rawKey = canvas(raw, key, rawKey, o => { const on = new Set([...k.main.slice(0, p.main), ...k.trim.slice(0, p.trim)]); k.b.paper.forEach((x, i) => { if (!on.has(i)) return; A.sheet(o, x, k.hue, false); const n = k.creases.indexOf(i); if (n >= 0) A.wrinkle(o, x, n, false); }); k.groups.slice(0, p.sticks).flat().forEach(s => A.stick(o, s.p, p.main ? 1.9 : 2.6)); k.b.knots.slice(0, p.knots).forEach(q => A.knot(o, q, p.main ? 0 : 1)); if (p.eye && k.b.eye) A.eye(o, k.b.eye, false); });
  }
  function paintLit(k) { lit ||= document.createElement('canvas'); litKey = canvas(lit, `${k.id} ${k.hue} ${k.creases} ${scene.s * scene.d}`, litKey, o => { k.b.paper.forEach((x, i) => { A.sheet(o, x, k.hue, true); const n = k.creases.indexOf(i); if (n >= 0) A.wrinkle(o, x, n, true); }); k.b.sticks.forEach(s => A.seam(o, s.p)); if (k.b.eye) A.eye(o, k.b.eye, true); }); }
  const glowPic = i => pic(`glow ${i}`, 120, 120, o => { const f = i === 'warm' ? '255,176,84' : A.GLOW[i], v = o.createRadialGradient(60, 60, 0, 60, 60, 60); v.addColorStop(0, `rgba(${f},.8)`); v.addColorStop(0.35, `rgba(${f},.3)`); v.addColorStop(1, `rgba(${f},0)`); o.fillStyle = v; o.fillRect(0, 0, 120, 120); });
  function world(dt) {
    void dt; const r = g.race(); if (!r?.lantern) return; const k = r.lantern, { c, s, d, W, H } = scene, w = W / s, h = H / s, still = scene.calm, v = shown(k), u = along(k, v), q = k.hold || work(k, v, u), by = R.beamY(h), pan = soft(k.zoom), z = 1 + pan * clamp((h - 210) / 330, 0.08, 0.34), near = pan > 0.004;
    // at the end the camera goes up to the lantern, but never past the edge of the picture
    const F = [w < 480 ? 4 : AT[0] - 26, AT[1] + 12], C = near ? [clamp(mixed(F[0], 0, pan), w / 2 - (w / 2 - F[0]) * z, -w / 2 + (F[0] + w / 2) * z), clamp(mixed(F[1], -h / 2 - 2, pan), F[1] * z, -h + (F[1] + h) * z)] : F, OX = x => W / 2 + (C[0] + (x - F[0]) * z) * s, OY = y => H + (C[1] + (y - F[1]) * z) * s;
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (near) { c.translate(OX(0), OY(0)); c.scale(z, z); c.translate(-W / 2, -H); }
    const lay = (o, x, y) => near ? c.drawImage(o, x, y, o.width / d, o.height / d) : scene.lay(o, x, y), X = x => W / 2 + x * s, Y = y => H + y * s, put = (o, x, y) => lay(o, X(x), Y(y)), at = (x, y, draw, turn = 0, size = 1) => { c.save(); c.translate(X(x), Y(y)); c.scale(s * size, s * size); if (turn) c.rotate(turn); draw(c); c.restore(); };
    const shine = (o, x, y, rad, a) => { if (a <= 0.004) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(o, X(x) - rad * s, Y(y) - rad * s, rad * 2 * s, rad * 2 * s); c.restore(); }, on = still ? 1 : 1 + Math.sin(k.time * 12) * 0.03 + Math.sin(k.time * 27) * 0.025, warm = glowPic('warm'), colored = glowPic(k.hue), pair = glowPic(L.SECOND[k.hue]);
    lay(pic('room', w + 1, h + 1, o => { // the light of the oil lamp on the wall is painted in. Big glows are too much for a cheap phone at every moment
      R.room(o, w + 1, h + 1); o.globalCompositeOperation = 'lighter'; const wash = (x, y, rad, a) => { o.globalAlpha = a; o.drawImage(glowPic('warm'), w / 2 + x - rad, h + y - rad, rad * 2, rad * 2); }; if (w > 380) wash(R.OIL, TOP - 24, 120, 0.5); wash(-30, -150, 150, 0.2);
    }, 'solid'), 0, 0);
    // the neighbours light theirs when yours is lit
    if (k.over) R.HOMES.forEach(([hx, hk, color], i) => { if (Math.abs(hx) > w / 2 + 30) return; const a = still ? 1 : clamp((k.over - 0.9 - i * 0.22) / 0.3); if (a <= 0) return; const [lx, ly] = R.lampOf([hx, hk]); shine(glowPic(color), lx, ly + 2, 20 * (1 + (1 - a)), a * 0.95); c.globalAlpha = a; put(pic(`far ${color}`, 14, 20, o => { o.translate(7, 1); o.scale(0.13, 0.13); A.lantern(o, { id: L.SHAPES[i % 4].id, hue: color, mark: 1 }, { lit: true, string: 8 }); }), lx - 7, ly - 5); c.globalAlpha = 1; });
    if (!still) for (let i = 0; i < 9; i++) { const t = k.time * 0.5 + i * 2.4, a = Math.max(0, Math.sin(k.time * (1.1 + i % 3 * 0.3) + i * 1.9)); shine(glowPic(1), (Math.sin(i * 77.7) * 0.5) * w + Math.sin(t) * 14, -112 - (i % 4) * 9 + Math.cos(t * 1.4) * 6, 5, a * 0.9); }   // fireflies
    // the ones you made before
    k.hung.forEach((l, i) => { const x = SLOT[i]; if (Math.abs(x) > w / 2 - 14) return; const age = k.time - (k.push?.[i] ?? -9), a = still ? 0 : Math.sin(k.time * 1.1 + i * 2) * 0.03 + (age < 2.4 ? Math.sin(age * 7) * 0.3 * (1 - age / 2.4) : 0); at(x, by + 11, o => o.drawImage(pic(`old ${l.id} ${l.hue} ${l.mark}`, 88, 88, e => { e.globalAlpha = 0.42; e.drawImage(glowPic(l.hue), 0, -14, 88, 88); e.globalAlpha = 1; e.translate(44, 0); e.scale(0.4, 0.4); A.lantern(e, l, { lit: true, string: 30 }); }), -44, 0, 88, 88), a); });
    // the lamp on the table lights the wall and his face
    const oily = (1 - k.dim * 0.72) * on; if (w > 380) shine(warm, R.OIL, TOP - 24, 44, 0.4 * oily);
    // Thatha, behind the table
    const bob = still ? 0 : Math.sin(k.time * 1.6) * 0.6 + Math.exp(-k.beat * 12) * 0.5, mood = k.mood || 'calm', eyes = Math.round(clamp(k.look, -1, 1) * 2) / 2, tilt = still ? 0 : mood === 'proud' ? Math.sin(k.time * 2.2) * 0.05 : mood === 'worry' ? Math.sin(k.time * 20) * 0.02 : k.look * 0.07; put(pic('body', 84, 100, T.body, 'lit'), k.ax - 42, SHOULDER - 12 + bob);
    { const o = pic(`head ${mood} ${eyes} ${k.blink < 0}`, 66, 62, e => T.head(e, mood, eyes, k.blink < 0), 'lit'); c.save(); c.translate(X(k.ax), Y(SHOULDER - 8 + bob * 1.25)); c.rotate(tilt); c.drawImage(o, -33 * s, -46 * s, 66 * s, 62 * s); c.restore(); }
    lay(pic('table', w + 1, 68, o => R.table(o, w + 1), 'solid'), 0, Y(TOP - 10) - 0.5);
    // what lies on it
    const stage = k.steps.indexOf(v), left = k.b.sticks.length - Math.round(k.groups.slice(0, stage ? 99 : share(u, k.groups.length)[0] + 1).flat().length), used = stage > 3 ? 1 : stage < 2 ? 0 : stage === 2 ? u * 0.5 : 0.5 + u * 0.5; put(pic(`bundle ${left}`, 46, 102, o => { o.translate(23, 96); R.bundle(o, Math.min(9, left + 3)); }, 'lit'), R.BUNDLE - 23, TOP - 97);
    put(pic('paste', 36, 24, o => { o.translate(18, 18); R.paste(o); }, 'lit'), R.PASTE - 18, TOP - 17); put(pic('spool', 26, 22, o => { o.translate(13, 18); R.spool(o); }, 'lit'), SPOOL[0] - 13, SPOOL[1] - 15); if (used < 1) put(pic(`sheets ${k.hue} ${used >= 0.5} ${Math.round(used * 6)}`, 66, 26, o => { o.translate(33, 19); R.sheets(o, A.PAPER[used >= 0.5 ? L.SECOND[k.hue] : k.hue][0], A.PAPER[L.SECOND[k.hue]][0], 1 - used); }, 'lit'), PILE[0] - 33, PILE[1] - 13);
    put(pic(`box ${stage > 4}`, 32, 16, o => { o.translate(13, 12); R.matches(o, stage > 4); }, 'lit'), R.BOX - 13, TOP - 10); if (q.tool2 !== 'scissors') put(pic('scissors', 44, 34, o => { o.translate(36, 14); R.scissors(o, 0.5); }, 'lit'), SCISSORS[0] - 36, SCISSORS[1] - 14); if (w > 380) { at(R.OIL, TOP - 2, o => R.oil(o, k.time, still)); shine(warm, R.OIL + 9, TOP - 22, 30, 0.7 * oily); }
    // the lantern. Until it is lit his hands are in front of it
    paintRaw(k); if (k.over) hands(k, q, at); if (k.dim > 0.01) { c.fillStyle = `rgba(7,3,28,${0.5 * k.dim})`; c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.fillRect(0, 0, W, H); c.restore(); }
    if (k.lit) { const a = k.shine * on, m = k.mark; const flare = pic(`flare ${k.hue}`, 300, 300, o => { o.globalCompositeOperation = 'lighter'; const wash = (g, x, y, rad, b) => { o.globalAlpha = b * 0.62; o.drawImage(g, 150 + x - rad, 150 + y - rad, rad * 2, rad * 2); }; wash(colored, 0, 0, 150, 0.36); wash(pair, 0, 8, 92, 0.42); wash(colored, 0, TOP + 2 - AT[1], 58, 0.45); }); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a / 1.62); put(flare, AT[0] - 150, AT[1] - 150); c.restore(); turning(k, w, a, shine, m); }
    lanternNow(k, v, u, at, by); if (!k.over) hands(k, q, at, v); if (q.flame > 0) { const [mx, my] = [k.R[0] + 9, k.R[1] - 22]; shine(warm, mx, my, 74 * on, 0.75 * q.flame); }
    for (const f of k.flies) at(f.x, f.y, o => { o.fillStyle = f.color; o.beginPath(); o.moveTo(-1.8, -1.3); o.lineTo(2, -0.9); o.lineTo(0.6, 1.7); o.fill(); }, f.turn + f.spin * f.t);
    c.setTransform(d, 0, 0, d, 0, 0); if (k.word) bubble(scene, k.word.text, still ? 1 : spring(Math.min(1, k.word.t / 0.28)) * Math.min(1, (k.word.long - k.word.t) * 6), OX(k.ax), OY(SHOULDER - 54), OY(SHOULDER - 10), near ? z : 1, true);
  }
  function turning(k, w, a, shine, mark) { // the light falls through the paper and walks around the room
    const o = pic(`spot ${k.hue} ${mark}`, 40, 40, e => { e.translate(20, 20); const f = A.GLOW[k.hue]; if (mark === 2) { e.fillStyle = `rgba(${f},.5)`; for (let i = 0; i < 6; i++) { e.save(); e.rotate(i * 1.0472); e.beginPath(); e.ellipse(9, 0, 6.4, 3.4, 0, 0, 7); e.fill(); e.restore(); } e.beginPath(); e.arc(0, 0, 2.6, 0, 7); e.fill(); } else { const g0 = e.createRadialGradient(0, 0, 2, 0, 0, 18); g0.addColorStop(0, `rgba(${f},.5)`); g0.addColorStop(0.7, `rgba(${f},.32)`); g0.addColorStop(1, `rgba(${f},0)`); e.fillStyle = g0; e.fillRect(-20, -20, 40, 40); } });
    for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283 + (scene.calm ? 0 : k.time * 0.22), x = Math.sin(t) * (w * 0.5 + 20), deep = Math.cos(t), y = AT[1] - 6 + Math.sin(i * 2.4) * 66 + Math.abs(Math.sin(t)) * Math.sin(i * 1.7) * 20; shine(o, x, y, (12 + (i % 3) * 5) * (1.15 - deep * 0.3), a * 0.55 * (0.45 + 0.55 * clamp(deep + 0.4))); }
  }
  function lanternNow(k, v, u, at, by) {
    const b = k.b, still = scene.calm, stage = k.steps.indexOf(v), jolt = still ? 0 : k.jolt * Math.sin(k.time * 60) * 1.4, wave = (y, i) => still ? 0 : Math.sin(k.time * 2.1 + i * 1.3 + y * 1.6) * 3.4 - k.sv * 9 * y;
    at(AT[0], by, o => { o.translate(jolt, AT[1] - by); if (stage > 0) { o.globalAlpha = stage > 1 ? 1 : clamp(u * 3); A.strings(o, b, AT[1] + b.top - by - 10); o.globalAlpha = 1; }
      // tails hang behind the frame
      if (stage > 4) b.tails.forEach((t, i) => A.tail(o, t, k.hue, 1, k.lit > 0.5, y => wave(y, i), k.mark === 2)); else if (v.kind === 'tails') { const [n, f] = share(u, b.tails.length); b.tails.forEach((t, i) => { if (i <= n) A.tail(o, t, k.hue, i < n ? 1 : soft(f / 0.82), false, y => wave(y, i) * (i < n ? 1 : 0.4)); }); }
      const B = BOXED; if (k.lit < 1) o.drawImage(raw, B.x, B.y, B.w, B.h); if (k.lit) { if (!litKey.startsWith(`${k.id} ${k.hue} ${k.creases}`)) paintLit(k); o.globalAlpha = k.lit; o.drawImage(lit, B.x, B.y, B.w, B.h); o.globalAlpha = 1; if (k.mark === 2) b.wide.forEach((i, n) => A.flower(o, b.paper[i], true, still ? 1 : spring((k.over - 1.1 - n * 0.09) / 0.4))); }
      for (const f of k.fresh) { const t = k.time - f.t; if (t < 0.5 && !still) { const [x, y] = b.paper[f.i].mid; o.strokeStyle = `rgba(255,255,255,${1 - t * 2})`; o.lineWidth = 1.6; o.beginPath(); for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 9 + t * 22; o.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); o.lineTo(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5)); } o.stroke(); } }
      // the piece in his hands
      if (v.kind === 'bend' && u < 1) { const [n, f] = share(u, k.groups.length), come = still ? 1 : soft(f / 0.24); k.groups[n].forEach((q, i) => { const p = A.bent(q, bendy(f)); o.save(); if (come < 1) { const [x, y] = q.p[0]; o.translate((R.BUNDLE - AT[0] - x) * (1 - come), (TOP - 50 - AT[1] - y) * (1 - come) - Math.sin(come * 3.14) * 34); o.translate(x, y); o.rotate((-1.5 - q.lay) * (1 - come)); o.translate(-x, -y); o.globalAlpha = clamp(come * 3); } void i; A.stick(o, p, 2.6); o.restore(); }); }
      if ((v.kind === 'paste' || v.kind === 'trim') && u < 1) { const list = v.kind === 'paste' ? k.main : k.trim, [n, f] = share(u, list.length), x = b.paper[list[n]], go = still ? 1 : soft(f / 0.6), fx = PILE[0] - AT[0] - x.mid[0], fy = PILE[1] - AT[1] - x.mid[1]; o.save(); o.translate(fx * (1 - go) + x.mid[0], fy * (1 - go) + x.mid[1] - Math.sin(go * 3.14) * 9); o.rotate((1 - go) * (n % 2 ? 0.9 : -0.8)); o.scale(1, 0.34 + 0.66 * go); o.translate(-x.mid[0], -x.mid[1]); if (go < 1) { o.shadowColor = 'rgba(10,2,24,.5)'; o.shadowBlur = 8; o.shadowOffsetY = 5; } A.sheet(o, x, k.hue, false); o.restore(); if (f > 0.6 && !still) { o.save(); o.globalAlpha = (1 - f) * 1.4; o.strokeStyle = '#fff'; o.lineWidth = 1.6; o.beginPath(); x.p.forEach(([a, e], i) => i ? o.lineTo(a, e) : o.moveTo(a, e)); o.closePath(); o.stroke(); o.restore(); } }
    }, k.sw);
    if (v.kind === 'tie' && u < 1) at(0, 0, o => { o.strokeStyle = '#fff7e6'; o.lineWidth = 1; o.beginPath(); o.moveTo(SPOOL[0], SPOOL[1] - 14); o.quadraticCurveTo((SPOOL[0] + k.R[0]) / 2, Math.max(SPOOL[1] - 6, k.R[1] + 30), k.R[0], k.R[1]); if (k.hold.knot) o.lineTo(...k.hold.knot); o.stroke(); });
  }
  function hands(k, q, at) { // both arms, and what they hold
    const bob = scene.calm ? 0 : Math.sin(k.time * 1.6) * 0.6, y = SHOULDER + 12 + bob, tool = (id, p) => at(p[0], p[1], o => { if (id === 'brush') { o.translate(2, 2); o.rotate(1.1); R.brush(o); } else if (id === 'scissors') { o.translate(24, -11); R.scissors(o, q.gape); } else if (id === 'match') { o.translate(2, -5); R.match(o, k.time, q.flame, scene.calm); } });
    if (q.palms) { for (const i of [-1, 1]) at(0, 0, o => { arm(o, i, [k.ax + i * 22, y], i < 0 ? k.L : k.R, T.SLEEVE); }); at((k.L[0] + k.R[0]) / 2, k.L[1], palms); return; }
    for (const [i, p, id, open] of [[-1, k.L, q.tool, q.open], [1, k.R, q.tool2, q.open || q.open2]]) { let out; at(0, 0, o => { out = arm(o, i, [k.ax + i * 22, y], p, T.SLEEVE); }); if (id) tool(id, out[0]); at(0, 0, o => hand(o, out[0], out[1], open && !id)); }
  }

  let told = '';
  function hud(r) {
    const k = r.lantern, text = `${k.n + 1}/6`, strip = $('strip'), all = r.run.text.length, u = r.run.i / all; if (text !== told || $('place').firstChild.textContent !== text) { $('place').firstChild.textContent = told = text; k.steps.slice(0, 5).forEach((s, i) => strip.style.setProperty(['--a', '--b', '--c5', '--d', '--e'][i], `${s.to / all * 100}%`)); if (k.n) { const c = $('place').classList; c.remove('up'); void $('place').offsetWidth; c.add('up'); } }
    strip.style.setProperty('--done', `${u * 100}%`); strip.firstChild.style.transform = `translateX(${u * strip.clientWidth}px)`; if (r.phase === 'go' && r.clock - r.typed > (r.run.i ? 14 : 7) && $('paused').hidden) { r.typed = r.clock; news('No hurry. Type the yellow letter.', 'low'); }
  }

  // ---- it hangs over your roof
  function end(r) {
    const k = r.lantern, l = { id: k.id, hue: k.hue, mark: k.mark }, kept = L.keepLantern(saved, l), slips = M.missedLetters(r.run), known = L.known(saved), next = L.nextLantern(saved); r.ended = performance.now(); k.made = l; g.keep(r, [], false);
    $('headline').textContent = ['A crinkly little lantern!', 'What a lantern!', 'A perfect lantern!'][k.mark]; $('gap').textContent = `A ${L.nameOf(l)}${kept.first ? ', your first one' : ''}. It hangs over your roof now. Keep it there, or give it to a friend.`; $('order').innerHTML = ''; $('bill').hidden = true; $('bill').innerHTML = '';
    $('r-speed').textContent = saved.lanterns.total; $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = known;
    $('advice').textContent = [k.mark === 2 ? 'Not one slip, so it got extra patterns.' : slips.length ? `You slipped on: ${slips.join(', ')}. No slips, and it gets extra patterns.` : '', known < L.SHAPES.length ? `Next shape: ${next.shape.name.toLowerCase()}.` : kept.first ? 'You know all eight shapes now!' : ''].filter(Boolean).join(' '); g.save(); g.finish(r, k.mark === 2);
  }
  return { begin, spare, slipped, moved, poke, step, world, hud, end };
}
