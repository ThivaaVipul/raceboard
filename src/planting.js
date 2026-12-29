// Amma's garden from close by: you type, and your letters are her hands. She digs, sows, waters, pulls weeds and picks, bed after bed, in
// the light and the weather of your yard. The rules are in src/beds.js, the drawings in src/patchart.js.
import * as B from './beds.js';
import * as A from './patchart.js';
import * as M from './model.js';
import { arm, body, hand, head } from './kitchenart.js';
import { bubble } from './bubble.js';
import { hen } from './hen.js';

const rand = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixed = (a, b, k) => a + (b - a) * k, ease = (dt, k) => 1 - Math.exp(-dt * k), soft = k => { const x = clamp(k); return x * x * (3 - 2 * x); }, spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const LINE = -40, NECK = -130, BACK = LINE - 24, NEXT = 214, HEN = -8, TILE = 468, bedX = i => (i - 1) * NEXT, POSTS = [-NEXT * 1.5, -NEXT / 2, NEXT * 1.5];   // LINE: where the plants stand. BACK: where she kneels
const SAID = { dig: ['Good soil!', 'Deep enough!', 'Smell that earth!'], sow: ['Sleep well, little ones.', 'Not too deep.', 'One in every hole.'], water: ['They were thirsty!', 'Drink, drink!', 'See, they like it!'], weed: ['Roots and all!', 'All gone!', 'Now they can breathe!'], pick: ['So fresh!', 'Look at these!', 'Tonight we cook!'] };
const SLIPPED = { dig: ['Aiyo, a stone!', 'Mind your toes!'], sow: ['Shoo, hen! Shoo!', 'That hen again!'], water: ['Aiyo, my saree!', 'Not on me!'], weed: ['Aiyo, it broke!', 'Hold it lower!'], pick: ['Shoo! That is ours!', 'That hen again!'] };
const WET = ['#dff4ff', '#a9dcf5', '#ffffff'];

// g: what the page lends: wake, launch, keep, finish, save, hush, race, heavens, away
export function createPlanting(g) {
  const { saved, scene, sounds, news, $ } = g, side = x => clamp(x / 220, -0.8, 0.8);
  function begin() {
    g.wake(); const now = Date.now(); B.tend(saved, now); const steps = B.plan(saved, now); if (!steps.length) return g.away(); const used = steps.map(s => s.text), beds = saved.garden.beds, first = !saved.garden.rounds, x = bedX(steps[0].bed);
    g.launch({ text: used.join(''), color: saved.color, rivals: [], phase: 'go', news: first ? 'Type, and your letters work in the garden.' : steps.some(s => s.kind === 'pick') ? 'Something is ripe!' : 'The garden needs you.',
      garden: { steps, used, n: 0, pos: 0, seen: 0, time: 0, beat: 9, idle: 9, hits: 0, cam: x, z: 1, ax: x - 30, L: [x - 50, -90], R: [x + 10, -90], bx: x + 62, mood: '', moodFor: 0, blink: 2, look: 0.3, word: null, jolt: 0, slips: 0, all: 0, got: [], heap: [], flies: [], rings: [], over: 0, notes: 0, said: 0, spray: 0, hen: { x: x - 96, dir: 1, act: 'peck', t: 0, step: 0, load: null }, crow: 0,
        V: beds.map(b => b ? { id: b.id, s: B.share(b), soil: B.thirsty(b, now) ? 'dug' : 'wet', dry: B.dry(b, now) ? 1 : B.thirsty(b, now) ? 0.5 : 0, weeds: B.weedy(b, now) ? 5 : 0, label: b.id, crop: true, picked: 0 } : { id: null, s: 0, soil: 'hard', dry: 0, weeds: 0, label: null, crop: false, picked: 0 }) } });
    $('type').ariaDescription = used.join('. ');
  }
  const shownAt = k => { const i = k.steps.findIndex(s => k.pos < s.to); return i < 0 ? k.steps.length - 1 : i; }, along = (k, s) => clamp((k.pos - s.from) / (s.to - s.from));
  const share = (u, n) => { const i = Math.min(n - 1, Math.floor(u * n)); return [i, u >= 1 ? 1 : clamp(u * n - i)]; };   // which of n things she is at, and how far it is
  const wordOf = (k, s) => { const i = Math.max(0, s.words.findIndex(w => k.pos < w.to)), w = k.pos >= s.to ? s.words.at(-1) : s.words[i]; return k.pos >= s.to ? [s.words.length - 1, 1] : [i, clamp((k.pos - w.from) / (w.to - w.from))]; };
  const holeX = (i, n) => mixed(-62, 62, n < 2 ? 0.5 : i / (n - 1)), weedX = i => [-70, -26, 20, 64, -48][i], heavy = id => id === 'pumpkin';

  // ---- typing
  const spare = r => { const i = r.run.i; return i > 0 && r.garden.steps.some(s => s.from === i); };   // a space at the end of a line is a habit, not a slip
  const feel = (k, mood, s = 1.2) => { k.mood = mood; k.moodFor = s; }, say = (k, text, mood = 'happy', long = 1.9) => { k.word = { text, t: 0, long }; feel(k, mood, long); };
  function slipped(r) {
    const k = r.garden, s = k.steps[k.n], hard = r.slips > 1, sd = side(k.R[0] - k.cam); k.jolt = 1;
    if (!hard) { k.slips++; k.all++;
      if (s.kind === 'dig') { sounds.clonk(sd); spray(k, 8, k.R[0] + 26, LINE - 2, 80, ['#fff6d8', '#ffcf4a', '#d9cdbd']); if (!scene.calm) k.flies.push({ kind: 'stone', x: k.R[0] + 24, y: LINE - 4, vx: rand(40, 90), vy: -190, spin: 9, t: 0 }); }
      else if (s.kind === 'water') { sounds.splash(); spray(k, 16, k.ax + 6, NECK + 24, 90, WET); k.soaked = 2.4; }
      else if (s.kind === 'weed') { sounds.crumple(sd); clods(k, k.R[0], LINE, 4); }
      else thief(k, s); }
    if (k.time - (k.told ?? -9) > 3.5) { k.told = k.time; say(k, one(SLIPPED[s.kind]), 'worry', 1.7); } else { if (k.mood !== 'worry') k.word = null; feel(k, 'worry', 0.9); }
  }
  function thief(k, s) { const h = k.hen; if (h.act === 'dash' || h.act === 'flee') return; h.act = 'dash'; h.t = 0; h.to = clamp(k.R[0], k.cam - 70, k.cam + 78); h.take = s.kind === 'pick' ? s.id : 'seed'; h.id = s.id; h.dir = h.to > h.x ? 1 : -1; sounds.hen(false, 0.6); }
  function moved(r) { // called for every right letter
    const k = r.garden, i = r.run.i, s = k.steps[k.n], n = ++k.hits, word = s.words.findIndex(w => i === w.to), sd = side(k.R[0] - k.cam); k.beat = k.idle = 0;
    if (word >= 0) { sounds.chime(k.notes++, 0.7);
      if (s.kind === 'dig') { sounds.earth(sd, n); k.strike = true; } else if (s.kind === 'sow') sounds.pop(1 + word * 0.35); else if (s.kind === 'weed') { sounds.root(sd); k.pull = word; } else if (s.kind === 'pick') sounds.rustle(); else sounds.drip(sd, n);
    } else if (s.kind === 'water') { if (n % 2) sounds.drip(sd, n); } else if (s.kind === 'weed') { if (n % 2) sounds.bend(sd, 1 + n % 3); }
    if (i >= s.to) ended(r, s);
  }
  function ended(r, s) { // the rules keep every line at once, so nothing is lost when you leave
    const k = r.garden, got = B.done(saved, s, k.slips); k.slips = 0; if (got) k.got.push(got); g.save(); if (k.n < k.steps.length - 1) { k.n++; $('say').textContent = `${k.n} of ${k.steps.length} done.`; if (got) say(k, got.meals > 2 ? 'Enough for three meals!' : got.meals > 1 ? 'Enough for two meals!' : 'The hen had most of it!', got.meals > 1 ? 'proud' : 'worry', 2); else if (Math.random() < 0.6 || !k.said) { k.said++; say(k, one(SAID[s.kind]), 'happy', 1.6); } return; } finale(r);
  }
  function finale(r) {
    const k = r.garden, clean = !k.all; saved.garden.rounds++; r.phase = 'end'; k.over = 0.001; r.run.time = r.clock; k.pos = r.run.i; k.word = null; $('type').blur(); g.hush(); g.save();
    setTimeout(() => { if (g.race() !== r) return; if (clean) { sounds.win(); scene.confetti(); } else sounds.finale(); say(k, k.got.length ? 'Look how much we have!' : k.steps.some(s => s.first) ? 'Now they grow, day and night.' : 'Well done, my child!', 'proud', 3); }, 1200); setTimeout(() => { if (g.race() === r) end(r); }, 4400);
  }
  function poke(px, py) {
    const r = g.race(), k = r.garden, x = k.cam + (px - scene.W / 2) / scene.s / k.z, y = (py - scene.H) / scene.s / k.z; if (k.time - (k.poked ?? -9) < 0.25) return; k.poked = k.time; const h = k.hen;
    if (Math.abs(x - h.x) < 26 && y > HEN - 46) { sounds.hen(true, 0.7); h.hop = 1; } else if (Math.abs(x - NEXT / 2) < 34 && y < BACK && y > BACK - 110) { if (!k.crow) { k.crow = 0.001; sounds.rustle(); } } else if (Math.abs(x - k.ax) < 40 && y < BACK) { sounds.join(); say(k, one(['My mother grew these too.', 'A garden needs a little every day.', 'Rain is good. You are better.', 'The soil likes you.']), 'happy'); } else if (y < 0) { const i = Math.round(x / NEXT) + 1, v = k.V[i]; if (v?.crop) { v.shake = 1; sounds.rustle(); } }
  }

  // ---- small things in the air
  const spray = (k, n, x, y, fast, colors) => { if (scene.calm) return; const s = scene.s * k.z; for (let i = 0; i < n; i++) { const a = rand(0, 6.3), v = rand(0.3, 1) * fast; scene.bits.push({ hot: true, x: scene.W / 2 + (x - k.cam) * s, y: scene.H + y * s, floor: scene.H + (LINE + 8) * s, vx: Math.cos(a) * v * s, vy: (Math.sin(a) * v - 40) * s, g: 160 * s, r: rand(0.8, 2) * s, life: rand(0.35, 0.8), max: 0.8, color: one(colors) }); } };
  const clods = (k, x, y, n) => { if (scene.calm || k.flies.length > 40) return; for (let i = 0; i < n; i++) k.flies.push({ kind: 'clod', x: x + rand(-8, 8), y, vx: rand(-60, 60), vy: rand(-150, -60), spin: rand(-7, 7), size: rand(0.5, 1.1), t: 0 }); };

  // ---- when a line has been seen to its end, the bed stays that way
  function settle(k, s) {
    const v = k.V[s.bed]; if (s.kind === 'dig') { v.soil = 'dug'; v.crop = false; v.weeds = 0; v.label = null; v.id = null; } else if (s.kind === 'sow') { v.id = s.id; v.s = 0; v.sown = s.words.length; v.label = s.id; v.labelAt = k.time; } else if (s.kind === 'water') { v.soil = 'wet'; v.dry = 0; if (s.first) v.fresh = true; } else if (s.kind === 'weed') v.weeds = 0; else { const n = A.FRUIT[s.id].length; for (let i = 0; i < n; i++) k.heap.push(s.id); v.picked = n; v.s = 1; }
  }
  // ---- one moment of it all
  function step(r, dt) {
    const k = r.garden, still = scene.calm; g.heavens.step(dt); k.time += dt; k.beat += dt; k.idle += dt; if (r.phase !== 'end') r.clock += dt; else k.over += dt; k.pos += (r.run.i - k.pos) * (still ? 1 : ease(dt, 13)); if (Math.abs(r.run.i - k.pos) < 0.02) k.pos = r.run.i;
    while (k.seen < k.steps.length && k.pos >= k.steps[k.seen].to - 0.001) settle(k, k.steps[k.seen++]);
    k.jolt = Math.max(0, k.jolt - dt * 3); k.soaked = Math.max(0, (k.soaked || 0) - dt); for (const v of k.V) v.shake = Math.max(0, (v.shake || 0) - dt * 1.4);
    if ((k.moodFor -= dt) <= 0) k.mood = k.over ? 'happy' : ''; if ((k.blink -= dt) < -0.13) k.blink = rand(1.8, 4.6); if (k.word && (k.word.t += dt) > k.word.long) k.word = null;
    const s = k.steps[shownAt(k)], w = work(k, s), h = still ? 1 : ease(dt, 15), W = scene.W / scene.s; k.ax += (w.ax - k.ax) * (still ? 1 : ease(dt, 6)); for (const q of ['L', 'R']) for (const i of [0, 1]) k[q][i] += (w[q][i] - k[q][i]) * h; k.look += (w.look - k.look) * ease(dt, 8); k.hold = w; k.spray += ((s.kind === 'water' && !k.over && k.beat < 0.7 ? 1 : 0) - k.spray) * ease(dt, 9);
    // the camera stands at one bed, and at the end it steps back and sees all three
    const all = k.over > 0.5, z = all ? clamp((W - 6) / (NEXT * 3 - 14), 0.42, 1) : 1, room = Math.max(0, (NEXT * 3 + 30 - W / z) / 2); k.z += (z - k.z) * (still ? 1 : ease(dt, 2.4)); k.cam += (clamp(all ? 0 : bedX(s.bed), -room, room) - k.cam) * (still ? 1 : ease(dt, all ? 2.6 : 4)); k.bx += (bedX(s.bed) + 62 - k.bx) * (still ? 1 : ease(dt, 3.4));
    if (k.strike) { k.strike = false; clods(k, k.R[0] + 24, LINE - 3, 5); } if (k.pull != null) { const x = bedX(s.bed) + weedX(k.pull); if (!still) k.flies.push({ kind: 'weed', i: k.pull, x, y: LINE - 20, vx: rand(70, 130) * (k.pull % 2 ? 1 : -1), vy: -330, spin: rand(4, 8) * (k.pull % 2 ? 1 : -1), t: 0 }); clods(k, x, LINE, 4); k.pull = null; }
    for (const f of k.flies) { f.t += dt; f.vy += 520 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } k.flies = k.flies.filter(f => f.t < 2 && (f.vy < 0 || f.y < (f.kind === 'weed' ? BACK : LINE + 6)));
    if (k.over && !still) k.V.forEach((v, i) => { if (v.fresh && !v.up && k.over > 0.9 + i * 0.32) { v.up = k.time; sounds.pop(1 + i * 0.6); spray(k, 10, bedX(i), LINE - 8, 70, ['#d9f08a', '#fff6d8', '#8fd66a']); } }); else if (k.over) for (const v of k.V) if (v.fresh) v.up ||= -9;
    if (k.crow) k.crow = k.crow + dt > 7 ? 0 : k.crow + dt; peck(k, dt);
  }
  function peck(k, dt) { // the hen: she looks for worms, and for a chance
    const h = k.hen, fast = h.act === 'dash' ? 210 : h.act === 'flee' ? 190 : 26; h.t += dt; h.hop = Math.max(0, (h.hop || 0) - dt * 2.4); if (scene.calm) { h.act = 'peck'; h.load = null; h.x = k.cam - Math.min(96, scene.W / scene.s / 2 - 26); return; }
    const walk = to => { const d = to - h.x; if (Math.abs(d) < 3) return true; h.dir = Math.sign(d); h.x += h.dir * Math.min(Math.abs(d), fast * dt); h.step += dt * (fast > 100 ? 26 : 9); return false; };
    if (h.act === 'dash') { if (walk(h.to)) { h.act = 'flee'; h.t = 0; h.load = h.take; h.to = k.cam + scene.W / scene.s / 2 + 60; sounds.hen(true, 0.8); } } else if (h.act === 'flee') { if (h.t > 0.22 && walk(h.to)) { h.act = 'back'; h.load = null; h.t = 0; } } else if (h.act === 'back') { if (h.t > 1.6) { h.x = Math.max(h.x, k.cam + scene.W / scene.s / 2 + 30); h.act = 'walk'; h.to = k.cam - 84; } }
    else if (h.act === 'walk') { if (walk(h.to)) { h.act = 'peck'; h.t = 0; h.wait = rand(1.6, 4); } } else if (h.t > (h.wait || 2)) { h.act = 'walk'; const e = Math.min(110, scene.W / scene.s / 2 - 24); h.to = k.cam + rand(-e, -e * 0.3); }
  }

  // ---- where her hands are
  const highOf = id => Math.min(46, A.TALL[id] * 0.6);
  function work(k, s) {
    const x0 = bedX(s.bed), u = along(k, s), [i, f] = wordOf(k, s), rest = scene.calm ? 0 : Math.sin(k.time * 1.6) * 0.8, lean = x => x0 + clamp(x - x0, -60, 60);
    if (k.over) { const wave = scene.calm ? 0 : Math.sin(k.time * 9) * 9; return k.over < 1 ? { ax: x0 - 6, L: [k.ax - 34, NECK + 58], R: [k.ax + 34, NECK + 58], look: 0 } : { ax: x0 - 6, L: [k.ax - 40, NECK + 46 + rest], R: [k.ax + 46 + wave, NECK - 34], look: 0, open: true }; }
    if (s.kind === 'dig') { const x = x0 + mixed(-66, 74, (i + 0.5) / s.words.length), up = scene.calm ? 0 : f < 0.72 ? soft(f / 0.72) : 1 - ((f - 0.72) / 0.28) ** 2, turn = -1.15 * up; const p = [x - A.BLADE[0] + 6 * up, LINE - A.BLADE[1] + 2 - 40 * up]; return { ax: lean(x - 26), L: [p[0] - 13 * Math.cos(turn), p[1] - 6 - 13 * Math.sin(turn)], R: p, look: clamp((x - k.ax) / 60, -1, 1), tool: 'hoe', turn }; }
    if (s.kind === 'sow') { const x = x0 + holeX(i, s.words.length), go = soft(f / 0.55), back = soft((f - 0.75) / 0.25), from = [k.ax - 18, NECK + 40]; return { ax: lean(x - 22), L: [k.ax - 26, NECK + 46 + rest], R: [mixed(from[0], x, go) + (f > 0.6 ? Math.sin(f * 40) * 2.5 : 0), mixed(from[1], LINE - 9, go) - Math.sin(go * 3.14) * 12 - back * 7], look: clamp((x - k.ax) / 60, -1, 1), packet: s.id, seed: f < 0.58 ? s.id : null, open: f > 0.55 }; }
    if (s.kind === 'water') { const x = x0 + mixed(-74, 78, u), t = 0.42 + (scene.calm ? 0 : Math.sin(k.time * 5) * 0.03), rose = LINE - (s.first ? 30 : highOf(s.id) + 22), [a, b] = A.ROSE, h = [x - (a * Math.cos(t) - b * Math.sin(t)), rose - (a * Math.sin(t) + b * Math.cos(t))]; return { ax: lean(h[0] + 2), L: [h[0] - 13, h[1] + 30], R: h, look: clamp((x - k.ax) / 60, -1, 1), tool: 'can', turn: t * (0.35 + 0.65 * k.spray), rose: [x, rose] }; }
    if (s.kind === 'weed') { const x = x0 + weedX(i), tug = scene.calm ? 0 : Math.sin(k.hits * 2.4) * 2, p = [x + tug, LINE - 11 - soft(f) * 9 + Math.exp(-k.beat * 12) * 2]; return { ax: lean(x - 14), L: [x - 7, LINE - 7], R: p, look: clamp((x - k.ax) / 60, -1, 1) }; }
    const list = A.FRUIT[s.id], [n, q] = share(u, list.length), [fx, fy] = list[n], big = heavy(s.id), low = s.id === 'greens' ? -12 : big ? -12 : 8, to = [x0 + fx, LINE + fy + low], bin = [k.bx - 4, -46], go = soft(q / 0.42), carry = soft((q - 0.62) / 0.38), pull = Math.sin(clamp((q - 0.42) / 0.2) * 3.14) * 5, p = [mixed(mixed(k.ax + 24, to[0], go), bin[0], carry), mixed(mixed(NECK + 56, to[1], go) + pull, bin[1], carry) - Math.sin(carry * 3.14) * (big ? 26 : 34)];
    return { ax: lean((p[0] + to[0]) / 2 - 20), L: big && q > 0.3 ? [p[0] - 26, p[1] + 2] : [k.ax - 32, NECK + 62 + rest], R: big ? [p[0] + 13, p[1] + 2] : p, look: clamp((p[0] - k.ax) / 60, -1, 1), take: q > 0.44 ? { id: s.id, i: n, x: p[0], y: p[1] - low, turn: pull * 0.03 + carry * 0.4 } : null, picked: n, tug: q > 0.4 && q < 0.64 ? pull : 0 };
  }

  // ---- how it looks. All of it in daylight; the veil of the evening comes down over everything at once, as in the yard
  const pic = (name, w, h, draw, light = 'lit') => scene.stamp(`g ${name}`, w, h, draw, light);
  function world(dt) {
    void dt; const r = g.race(); if (!r?.garden) return; const k = r.garden, { c, d, W, H } = scene, s = scene.s * k.z, still = scene.calm, now = shownAt(k), cur = k.steps[now], u = along(k, cur), q = k.hold || work(k, cur), wide = W / s / 2 + 2, zoomed = Math.abs(k.z - 1) > 0.002, jolt = still ? 0 : k.jolt * Math.sin(k.time * 55) * 1.4;
    const X = x => W / 2 + (x - k.cam + jolt) * s, Y = y => H + y * s, put = (o, x, y, w, h) => zoomed ? c.drawImage(o, X(x), Y(y), w * s, h * s) : scene.lay(o, X(x), Y(y)), at = (x, y, draw, turn = 0, size = 1, sx = 1) => { c.save(); c.translate(X(x), Y(y)); c.scale(s * size * sx, s * size); if (turn) c.rotate(turn); draw(c); c.restore(); };
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    // a picture that goes on and on: drawn a little too wide, so that the light on its edges is cut off, and every piece reaches a hair under the next
    const run = (name, y, h, draw, mode, near = 1) => { const o = pic(name, TILE + 32, h, e => { e.translate(16, 0); for (const q of [-TILE, 0, TILE]) { e.save(); e.beginPath(); e.rect(q - 1.5, 0, TILE + 3, h); e.clip(); e.translate(q, 0); draw(e, TILE); e.restore(); } }, mode), x0 = k.cam * (1 - near), z = scene.s * d, cut = Math.round(14 * z), long = Math.min(o.width - cut, Math.ceil((TILE + 3) * z)); for (let i = Math.floor((k.cam - wide - x0) / TILE); x0 + i * TILE < k.cam + wide; i++) { const x = X(x0 + i * TILE - 16 + cut / z); c.drawImage(o, cut, 0, long, o.height, Math.round(x * d) / d, zoomed ? Y(y) : Math.round(Y(y) * d) / d, long / d * k.z, o.height / d * k.z); } };
    const foot = LINE - 28, wind = still ? 0 : Math.sin(k.time * 1.3) * (0.012 + (g.heavens.now?.wind || 0) * 0.03);
    run('behind', foot - A.FENCE - A.LANE + 34, A.LANE, A.behind, 'even', 0.72); for (const [x, n] of [[-NEXT - 60, 1], [NEXT + 70, 2]]) if (Math.abs(x - k.cam) < wide + 70) at(x, foot - 4, o => { o.transform(1, 0, wind, 1, 0, 0); o.drawImage(pic(`banana ${n}`, 130, 150, e => A.banana(e, n)), -60, -148, 130, 150); }, 0, 0.94, n > 1 ? -1 : 1);
    if (Math.abs(34 - k.cam) < wide + 60) at(26, foot - 4, o => { o.transform(1, 0, wind * 0.7, 1, 0, 0); o.drawImage(pic('papaya', 110, 150, A.papaya), -55, -148, 110, 150); }, 0, 0.96);
    run('fence', foot - A.FENCE + 2, A.FENCE, A.fence, 'even'); run('lawn', foot, A.GRASS, A.lawn, 'solid');
    for (const x of POSTS) if (Math.abs(x - k.cam) < wide + 20) put(pic('post', 30, 74, A.post), x - 9, foot + 4 - 72, 30, 74);
    if (Math.abs(NEXT / 2 - k.cam) < wide + 50) { const x = NEXT / 2, b = k.crow; at(x, foot + 4, o => { o.transform(1, 0, wind * 0.8, 1, 0, 0); o.drawImage(pic('scarecrow', 80, 116, e => { e.translate(0, 12); A.scarecrow(e); }), -40, -114, 80, 116); }); const fly = b ? b < 0.9 ? soft(b / 0.9) : b > 6 ? 1 - soft(b - 6) : 1 : 0; if (fly < 1) at(x + 27 + fly * 150, foot - 58 - fly * 130, o => { if (fly) o.translate(0, still ? 0 : Math.sin(k.time * 26) * 3); A.crow(o, !b && !still && Math.sin(k.time * 1.9) > 0.94 ? 1.6 : 0); }, fly * -0.2, 0.86); }
    // Amma kneels behind the bed
    const bob = still ? 0 : Math.sin(k.time * 1.7) * 0.6 + Math.exp(-k.beat * 12) * 0.5, mood = { happy: 1, worry: 2, proud: 3 }[k.mood] || 0, eyes = Math.round(clamp(k.look, -1, 1) * 2) / 2, tilt = still ? 0 : mood === 3 ? Math.sin(k.time * 2.2) * 0.05 : mood === 2 ? Math.sin(k.time * 20) * 0.02 : k.look * 0.06, shut = k.blink < 0;
    at(k.ax, BACK + 2, o => { o.fillStyle = 'rgba(20,30,20,.26)'; o.beginPath(); o.ellipse(-4, 0, 58, 5, 0, 0, 7); o.fill(); }); put(pic('body', 84, 100, body), k.ax - 42, NECK - 12 + bob, 84, 100); put(pic('knees', 112, 46, o => { o.translate(56, 38); A.knees(o); }), k.ax - 56, BACK - 38, 112, 46);
    { const o = pic(`head ${mood} ${eyes} ${shut}`, 72, 76, e => { e.translate(3, 14); e.save(); head(e, mood, eyes, shut); e.restore(); e.translate(33, 32); A.hat(e); }); c.save(); c.translate(X(k.ax), Y(NECK - 8 + bob * 1.25)); c.rotate(tilt); c.drawImage(o, -36 * s, -60 * s, 72 * s, 76 * s); c.restore(); }
    for (let i = 0; i < B.BEDS; i++) if (Math.abs(bedX(i) - k.cam) < wide + 100) bed(k, i, i === cur.bed && !k.over ? cur : null, u, q, { X, Y, at, put, s, wind });
    if (k.spray > 0.03 && q.rose) stream(k, q, at);
    basket(k, q, at); hennie(k, at); hands(k, q, at, bob);
    for (const f of k.flies) at(f.x, f.y, o => f.kind === 'weed' ? A.weed(o, f.i, 1) : f.kind === 'stone' ? stone(o) : A.clod(o), f.spin * f.t, f.size || 1);
    // evening and night, then the sky behind it all
    const lamps = [...POSTS.map(x => [x - k.cam + 11, foot - 40, 96, 74, 0.95]), ...[0, 1, 2].map(i => [bedX(i) - k.cam, LINE - 34, 176, 116, 0.74])]; lamps.on = Math.round(k.cam / 8) + ' ' + k.z.toFixed(2); g.heavens.shadeAll(lamps, x => W / 2 + x * s, Y, s, -H / s, zoomed, Math.ceil(W / s / 40) * 40); const lit = g.heavens.light?.lamps || 0; if (lit > 0.05) for (const x of POSTS) { const o = pic('glow', 80, 80, e => { const v = e.createRadialGradient(40, 40, 0, 40, 40, 40); v.addColorStop(0, 'rgba(255,214,130,.85)'); v.addColorStop(0.3, 'rgba(255,176,84,.34)'); v.addColorStop(1, 'rgba(255,176,84,0)'); e.fillStyle = v; e.fillRect(0, 0, 80, 80); }, false); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = lit * (still ? 0.8 : 0.8 + Math.sin(k.time * 11 + x) * 0.05); c.drawImage(o, X(x + 11) - 44 * s, Y(foot - 43) - 44 * s, 88 * s, 88 * s); c.restore(); }
    c.setTransform(d, 0, 0, d, 0, 0); g.heavens.sky(k.cam * 0.06 * s, Y(foot - A.FENCE - 20)); g.heavens.rain();
    if (k.word) bubble(scene, k.word.text, still ? 1 : spring(Math.min(1, k.word.t / 0.28)) * Math.min(1, (k.word.long - k.word.t) * 6), X(k.ax), Y(NECK - 58), Y(NECK - 10), k.z);
  }
  const stone = o => { o.fillStyle = '#8f8478'; o.beginPath(); o.ellipse(0, 0, 6, 4.6, 0.3, 0, 7); o.fill(); o.fillStyle = '#d9cdbd'; o.beginPath(); o.ellipse(-1.4, -1.2, 3.4, 2.2, 0.3, 0, 7); o.fill(); };
  function bed(k, i, s, u, q, { X, Y, at, put, s: z, wind }) { // s: what is being done here right now
    const v = k.V[i], { c } = scene, x0 = bedX(i), still = scene.calm, w = s ? wordOf(k, s) : [0, 0], art = (name, draw) => put(pic(name, 196, 62, o => { o.translate(98, 32); draw(o); }), x0 - 98, LINE - 32, 196, 62);
    const cut = (from, to, draw) => { c.save(); c.beginPath(); c.rect(X(x0 + from), Y(-260), (to - from) * z, 260 * z); c.clip(); draw(); c.restore(); }, edge = !s ? 0 : s.kind === 'dig' ? mixed(-98, 98, (w[0] + (w[1] > 0.93 ? 1 : 0)) / s.words.length) : s.kind === 'water' ? mixed(-98, 104, u) : 0;
    art('bricks back', o => A.bricks(o, false)); art(`soil ${v.soil}`, o => A.soil(o, v.soil)); if (s?.kind === 'dig' && edge > -98) cut(-98, edge, () => art('soil dug', o => A.soil(o, 'dug'))); if (s?.kind === 'water') cut(-98, edge, () => art('soil wet', o => A.soil(o, 'wet')));
    // the seeds, each under its little hill
    const sown = s?.kind === 'sow' ? w[0] : v.sown && !v.up ? v.sown : 0, holes = s?.kind === 'sow' ? s.words.length : v.sown || 0; for (let n = 0; n < sown; n++) at(x0 + holeX(n, holes), LINE + 1, o => A.mound(o)); if (s?.kind === 'sow') at(x0 + holeX(w[0], holes), LINE + 1, o => { if (w[1] < 0.75) { o.fillStyle = 'rgba(40,18,10,.6)'; o.beginPath(); o.ellipse(0, 0, 6, 2.4, 0, 0, 7); o.fill(); if (w[1] > 0.55) A.seed(o, s.id); } else A.mound(o, soft((w[1] - 0.75) / 0.25)); });
    // what grows here
    if (v.crop) {
      const picking = s?.kind === 'pick', bare = picking || v.picked > 0, level = Math.round(v.s * 24) / 24, shake = still ? 0 : (v.shake || 0) * Math.sin(k.time * 24) * 0.07 + (picking ? q.tug * 0.006 : 0), plants = dry => at(x0, LINE, o => { o.transform(1, 0, wind + shake, 1, 0, 0); o.drawImage(pic(`crop ${v.id} ${level} ${dry} ${bare}`, 200, A.HIGH + 14, e => { e.translate(100, A.HIGH); A.crop(e, v.id, level, dry, bare); }), -100, -A.HIGH, 200, A.HIGH + 14); });
      if (s?.kind === 'water' && v.dry) { cut(-98, edge, () => plants(0)); cut(edge, 120, () => plants(v.dry)); } else if (s?.kind === 'dig') cut(edge, 120, () => plants(v.dry)); else plants(v.dry);
      if (bare && (picking || !v.picked)) A.FRUIT[v.id].forEach(([fx, fy], n) => { if (n < (q.picked ?? 0) || q.take && n === q.picked) return; at(x0 + fx, LINE + fy, o => fruitPic(o, v.id, n), still || heavy(v.id) || v.id === 'greens' ? 0 : Math.sin(k.time * 1.8 + n) * 0.05 + shake); });
      if (v.id !== 'greens' && v.s >= 1 && !v.picked && !picking && !still) glint(k, x0, v.id, at);
    }
    if (v.up) { const t = (k.time - v.up) / 0.5; at(x0, LINE, o => { const p = still ? 1 : spring(t); o.scale(1, p); o.drawImage(pic(`young ${v.id}`, 200, 40, e => { e.translate(100, 34); A.crop(e, v.id, 0.05); }), -100, -34, 200, 40); }); }
    for (let n = 0; n < v.weeds; n++) { const live = s?.kind === 'weed' && n === w[0]; if (s?.kind === 'weed' && (n < w[0] || live && w[1] >= 1)) continue; at(x0 + weedX(n), LINE + 3 - (live ? soft(w[1]) * 7 : 0), o => { if (live) o.scale(1 - w[1] * 0.12, 1 + w[1] * 0.3); A.weed(o, n, live ? w[1] * 0.4 : 0); }, live && !still ? Math.sin(k.hits * 2.4) * 0.09 : wind * 3); }
    art('bricks front', o => A.bricks(o, true)); if (v.label && !(s?.kind === 'dig' && edge > -70)) { const t = v.labelAt == null || still ? 1 : spring((k.time - v.labelAt) / 0.4); at(x0 - 79, LINE + 17, o => { o.drawImage(pic(`label ${v.label}`, 36, 40, e => { e.translate(18, 36); A.label(e, v.label); }), -18, -36, 36, 40); }, 0, t); }
  }
  const fruitPic = (o, id, n) => { const big = heavy(id) || id === 'greens'; o.drawImage(pic(`fruit ${id} ${id === 'greens' ? n : n % 2}`, 64, 48, e => { e.translate(32, big ? 42 : 8); A.fruit(e, id, n, 1); }), -32, big ? -42 : -8, 64, 48); };
  function glint(k, x0, id, at) { const list = A.FRUIT[id], n = Math.floor(k.time / 0.9) % list.length, t = k.time / 0.9 % 1; at(x0 + list[n][0] - 3, LINE + list[n][1] + (heavy(id) ? -18 : 5), o => { o.fillStyle = `rgba(255,255,255,${Math.sin(t * 3.14)})`; o.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785, l = (i % 2 ? 1.2 : 5) * Math.sin(t * 3.14); o.lineTo(Math.cos(a) * l, Math.sin(a) * l); } o.fill(); }); }
  function stream(k, q, at) { // seven threads of water, and the drops where they land. In the sun there is a rainbow in it
    const [x, y] = q.rose, still = scene.calm, drop = LINE + 2 - y; at(x, y, o => { o.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = (i - 3) / 3, ex = 12 + a * 15, ey = drop + Math.abs(a) * 3; o.strokeStyle = `rgba(214,240,255,${0.85 * k.spray})`; o.lineWidth = 1.5; o.setLineDash([7, 5]); o.lineDashOffset = still ? 0 : -k.time * 130 - i * 4; o.beginPath(); o.moveTo(1, a * 5); o.quadraticCurveTo(9 + a * 4, a * 4 - 2, ex, ey); o.stroke(); } o.setLineDash([]);
      if (!still) for (let i = 0; i < 6; i++) { const t = (k.time * 2.6 + i * 0.37) % 1, a = (i * 0.618 % 1 - 0.5) * 32; o.strokeStyle = `rgba(235,250,255,${(1 - t) * k.spray})`; o.lineWidth = 1; o.beginPath(); o.ellipse(12 + a, drop, 1 + t * 6, 0.5 + t * 2, 0, 0, 7); o.stroke(); }
      if ((g.heavens.light?.day || 0) > 0.6) ['#ff6a5e', '#ffcf4a', '#7fdc7a', '#5cb8f5', '#9a86ee'].forEach((f, i) => { o.globalAlpha = 0.34 * k.spray; o.strokeStyle = f; o.lineWidth = 1.8; o.beginPath(); o.arc(26, drop + 4, 32 - i * 1.8, -2.5, -0.9); o.stroke(); }); });
  }
  function inBasket(all) { const kinds = [...new Set(all)], room = A.HEAP.length; if (all.length <= room) return all; const each = Math.floor(room / kinds.length); return [...all.filter((id, i) => all.slice(0, i).filter(x => x === id).length < each), ...all.filter(id => id === kinds.at(-1))].slice(0, room); }   // something of everything stays on top
  function basket(k, q, at) {
    at(k.bx, HEN + 4, o => { o.drawImage(pic('basket back', 64, 34, e => { e.translate(32, 29); A.basketBack(e); }), -32, -29, 64, 34); inBasket(k.heap.concat(q.picked ? Array(q.picked).fill(k.steps[shownAt(k)].id) : [])).forEach((id, i) => { const [x, y, a] = A.HEAP[i]; o.save(); o.translate(x, y); o.rotate(a); o.scale(0.62, 0.62); A.lying(o, id); o.restore(); }); o.drawImage(pic('basket front', 64, 34, e => { e.translate(32, 29); A.basketFront(e); }), -32, -29, 64, 34); });
  }
  function hennie(k, at) {
    const h = k.hen, runs = h.act === 'dash' || h.act === 'flee', t = scene.calm ? 0.4 : k.time, hop = h.hop ? Math.sin(h.hop * 3.14) * 14 : 0; at(h.x, HEN, o => { o.fillStyle = 'rgba(20,30,20,.28)'; o.beginPath(); o.ellipse(0, 1, 13, 2.8, 0, 0, 7); o.fill(); });
    at(h.x, HEN - hop - 4, o => { hen(o, { mood: runs ? 'scared' : 'glad', flap: h.act === 'flee' && h.t < 0.5 || hop ? 0.6 : 0, tick: t, walk: h.act === 'peck' || h.act === 'back' ? null : h.step, peck: h.act === 'peck' && !scene.calm ? Math.max(0, Math.sin(k.time * 7)) * (Math.sin(k.time * 1.1) > 0 ? 1 : 0) : 0, coat: 0 }); if (h.load) { o.translate(23, -25); if (h.load === 'seed') { o.scale(1.5, 1.5); A.seed(o, h.id); } else { o.scale(0.5, 0.5); if (h.load === 'chilli') A.fruit(o, 'chilli', 0, 1); else { o.translate(0, 8); A.lying(o, h.load); } } } }, 0, 0.86, h.dir);
  }
  function hands(k, q, at, bob) { // both arms, and what they hold
    const y = NECK + 12 + bob, A2 = [k.ax - 22, y], B2 = [k.ax + 22, y]; let l, r; if (q.packet) at(k.L[0] + 2, k.L[1] - 4, o => A.packet(o, q.packet)); at(0, 0, o => { l = arm(o, -1, A2, k.L); }); if (q.tool !== 'hoe') at(0, 0, o => hand(o, l[0], l[1], !q.packet && q.tool !== 'can')); at(0, 0, o => { r = arm(o, 1, B2, k.R); });
    const [x2, y2] = r[0], miss = [k.R[0] - x2, k.R[1] - y2]; if (q.tool) at(x2 + miss[0] * 0.4, y2 + miss[1] * 0.4, o => o.drawImage(pic(q.tool, 90, 70, e => { e.translate(26, 18); A[q.tool](e); }), -26, -18, 90, 70), q.turn); if (q.take) at(q.take.x, q.take.y, o => fruitPic(o, q.take.id, q.take.i), q.take.turn); if (q.seed) at(x2 + 3, y2 + 6, o => A.seed(o, q.seed)); at(0, 0, o => { if (q.tool === 'hoe') hand(o, l[0], l[1], false); hand(o, r[0], r[1], q.open); });
  }

  let told = '';
  function hud(r) {
    const k = r.garden, all = k.steps.length, s = k.steps[k.n], text = `${k.n + 1}/${all}`, strip = $('strip'), u = (k.n + clamp((r.run.i - s.from) / (s.to - s.from))) / all; if (text !== told || $('place').firstChild.textContent !== text) { $('place').firstChild.textContent = told = text; strip.style.setProperty('--n', all); if (k.n) { const c = $('place').classList; c.remove('up'); void $('place').offsetWidth; c.add('up'); } }
    strip.style.setProperty('--done', `${u * 100}%`); strip.firstChild.style.transform = `translateX(${u * strip.clientWidth}px)`; if (r.phase === 'go' && r.clock - r.typed > (r.run.i ? 14 : 7) && $('paused').hidden) { r.typed = r.clock; news('No hurry. Type the yellow letter.', 'low'); }
  }
  const heard = r => ({ fire: 0, sizzle: 0, pour: r.phase === 'end' ? 0 : r.garden.spray * 0.75 });

  // ---- what it brought, and when to come back
  function end(r) {
    const k = r.garden, now = new Date(), { garden } = saved, slips = M.missedLetters(r.run), known = B.known(saved), meals = k.got.map(p => `${p.meals} ${p.meals > 1 ? 'meals' : 'meal'} of ${B.plant(p.id).many}`), sown = k.steps.filter(s => s.kind === 'sow').length, next = B.soonest(saved); r.ended = performance.now(); g.keep(r, [], false);
    $('headline').textContent = k.got.length ? 'What a harvest!' : sown ? 'Your seeds are in!' : 'The garden is happy!'; $('gap').textContent = `${meals.length ? `${B.upper(meals.length > 1 ? `${meals.slice(0, -1).join(', ')} and ${meals.at(-1)}` : meals[0])} for Amma's kitchen. ` : ''}${sown ? 'What you planted grows' : 'Everything grows'} by the clock, also when the game is closed. Come back tomorrow and water it.`; $('order').innerHTML = '';
    $('bill').innerHTML = garden.beds.map((b, i) => b ? `<li class="${B.hoursLeft(b) < 26 ? 'm2' : 'm1'}" style="--d:${250 + i * 110}ms"><span>${B.plant(b.id).name}</span><b>${B.upper(B.when(B.hoursLeft(b), now))}</b></li>` : '').join(''); $('bill').hidden = false;
    $('r-speed').textContent = garden.picks; $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = known;
    $('advice').textContent = [k.got.length ? k.got.every(p => p.meals > 2) ? 'Hardly a slip, so nothing was lost.' : 'With fewer slips on a bed there is more to pick.' : !k.all ? 'Not one slip!' : slips.length ? `You slipped on: ${slips.join(', ')}. The fewer slips on a bed, the more there is to pick.` : '', next && sown > 2 ? `The ${B.plant(next.id).many} are ready first.` : ''].filter(Boolean).join(' '); g.save(); g.finish(r, !k.all);
  }
  return { begin, spare, slipped, moved, poke, step, world, hud, end, heard };
}
