// Paper boats: you fold one with Nangi on the veranda, then it goes down the stream. Something is always in its way, and on every free way
// floats a word: type it, and the boat goes there. The rules are in src/boats.js, the drawings in src/boatart.js and src/streamart.js.
import * as B from './boats.js';
import * as A from './boatart.js';
import * as S from './streamart.js';
import * as M from './model.js';
import { arm, hand } from './kitchenart.js';
import { FENCE, LANE, behind, fence } from './patchart.js';
import { flame, flower, mango } from './yardart.js';
import { bubble } from './bubble.js';

const rand = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixed = (a, b, k) => a + (b - a) * k, ease = (dt, k) => 1 - Math.exp(-dt * k), soft = k => { const x = clamp(k); return x * x * (3 - 2 * x); }, spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, mod = (a, n) => (a % n + n) % n;
const TILE = 468, NECK = -158, MAT = -47, SIZE = 0.88;           // on the veranda: her neck, the middle of the mat, how big the paper is
const TOP = -134, LANES = [-100, -64, -25], NEAR = [0.82, 0.96, 1.12], TOUCH = 64;   // on the water: its edge, the three ways, how big things are there, and how near is too near
const laneY = l => l <= 0 ? LANES[0] + l * 30 : l < 1 ? mixed(LANES[0], LANES[1], l) : mixed(LANES[1], LANES[2], l - 1), nearAt = l => l <= 0 ? NEAR[0] + l * 0.2 : l < 1 ? mixed(NEAR[0], NEAR[1], l) : mixed(NEAR[1], NEAR[2], l - 1);
const SAID = { half: 'Edge on edge!', corners: 'Like a little house!', edges: 'A hat! Keep folding.', square: 'Press it hard!', pull: 'A boat! A boat!' };
const BUMPED = { stone: 'Aiyo, the stone!', leaf: 'Stuck on a leaf!', slipper: 'Whose slipper is that?', ducks: 'Sorry, ducks!', buffalo: 'Sorry, sir!', clump: 'Out of the grass!', log: 'Aiyo, the log!', lizard: 'Kabaragoya! Quick!', coconut: 'Mind the coconuts!', crab: 'He pinched it!', post: 'Aiyo, the post!', net: 'Not into the net!' };
const SHORT = ['Our lane', 'Paddy', 'River', 'Lagoon'];
const ENTER = ['', 'Look, the paddy fields!', 'Now it is a real river!', 'I can smell the sea!', 'The sea! The sea!'], CHEER = ['Go, little boat!', 'So clever!', 'Faster than me!', 'Go, go, go!'], WAITING = ['It wants to swim!', 'Which way?'];

// g: what the page lends: wake, launch, keep, finish, save, hush, race, heavens, usual, sailing(on): the words go, the water gets their room
export function createSailing(g) {
  const { saved, scene, sounds, news, $ } = g, wide = () => scene.W / scene.s;
  function begin() {
    g.wake(); const p = B.nextPaper(saved), steps = B.plan(saved.boats.trips), used = steps.map(s => s.text), dry = scene.calm || !!scene.feast?.air || !!scene.feast?.snow, raining = g.heavens.now?.rain > 0.5; if (!raining && !dry) g.heavens.next('rain');
    g.launch({ text: used.join(''), color: saved.color, rivals: [], phase: 'go', news: ' ',
      boat: { steps, used, paper: p.id, mode: 'fold', n: 0, pos: 0, time: 0, beat: 9, hits: 0, slips: 0, L: [-40, -70], R: [40, -70], mood: '', moodFor: 0, blink: 2, look: 0, word: { text: saved.boats.trips ? p.said : 'Fold it well, then it floats!', t: -0.6, long: 3 }, jolt: 0, up: 0, wipe: 0, dryDay: dry,
        gates: [], on: 0, x: 0, v: 0, lane: 1, to: 1, bounds: [], nx: 60, step: 0, flowers: 0, lot: [], frog: null, dry: 5, of: 5, late: 0, used2: new Set(), bump: null, gone: [], rings: [], got: [0, 0, 0, 0], hit: [0, 0, 0, 0], in: 0, over: 0, run: 0, wet: 0 } });
    g.hush(); $('type').ariaDescription = used.join('. ');   // Nangi says it all
  }
  const along = (k, s) => clamp((k.pos - s.from) / (s.to - s.from)), shownAt = k => { const i = k.steps.findIndex(s => k.pos < s.to); return i < 0 ? k.steps.length - 1 : i; };
  const feel = (k, mood, s = 1.2) => { k.mood = mood; k.moodFor = s; }, say = (k, text, mood = 'happy', long = 1.9) => { k.word = { text, t: 0, long }; feel(k, mood, long); };
  const boatAt = () => { const W = wide(); return W < 470 ? 76 - W / 2 : Math.max(-W * 0.27, -260); }, gap = () => clamp(wide() - 130, 262, 400), side = x => clamp(x / 220, -0.8, 0.8);

  // ---- typing. While you fold it is a text like any other. On the water the first letter chooses the word
  const spare = r => { const k = r.boat, i = r.run.i; return k.mode === 'fold' && i > 0 && k.steps.some(s => s.from === i); };   // a space at the end of a line is a habit, not a slip
  function slipped(r, hard) {
    const k = r.boat; k.jolt = 1; if (hard) return feel(k, 'worry', 0.9); const was = B.strength(k.slips); k.slips++; sounds.crumple(-0.1); if (B.strength(k.slips) < was) k.of = k.dry = B.strength(k.slips);
    if (k.time - (k.told ?? -9) > 3.5) { k.told = k.time; say(k, one(['Aiyo, a crease!', 'Slowly, slowly!', 'Not so hard!']), 'worry', 1.7); } else { if (k.mood !== 'worry') k.word = null; feel(k, 'worry', 0.9); }
  }
  function moved(r) { // called for every right letter of a fold
    const k = r.boat, i = r.run.i, s = k.steps[k.n], n = ++k.hits, word = s.words.some(w => i === w.to); k.beat = 0; if (word) { sounds.paper(side(k.R[0]), 1.2); sounds.chime(n % 7, 0.4); } else if (n % 3 === 0) sounds.paper(side(k.R[0]), 0.5); if (i < s.to) return;
    sounds.snip(0.1); if (k.n < k.steps.length - 1) { k.n++; $('say').textContent = `${k.n} of ${k.steps.length} folds.`; say(k, SAID[s.kind], 'happy', 1.5); return; }
    const t = r.run.at; k.wpm = clamp(Math.min(g.usual(), M.speed(t.length, t.at(-1) - t[0]) * 1.12), 9, 95); k.mode = 'lift'; k.up = 0.001; k.word = null; k.of = k.dry = B.strength(k.slips); sounds.finale(); say(k, k.slips ? SAID.pull : 'It is perfect!', 'proud', 1.8);
  }
  function tap(r, ch) { // true: it was for the boat
    const k = r.boat, { run } = r; if (k.mode === 'fold') return false; ch = ch.toLowerCase(); const w = k.gates[k.on]; if (k.mode !== 'sail' || k.wipe > 0.8 || !w || ch === ' ' || !/\S/.test(ch)) return true;
    let l = w.pick; if (l < 0) l = w.lanes.findIndex(x => x?.word?.[0] === ch); const word = w.lanes[l < 0 ? w.lanes.findIndex(x => x?.word) : l].word; if (w.pick < 0) run.text = run.text.slice(0, run.i) + word; const res = M.press(run, ch, r.clock); r.typed = r.clock;
    if (res === 'miss') { if (w.pick < 0) run.text = run.text.slice(0, run.i); sounds.miss(); k.jolt = 1; w.wrong = k.time; r.slips = r.slipAt === run.i ? r.slips + 1 : 1; r.slipAt = run.i; feel(k, 'worry', 0.7); try { navigator.vibrate?.(30); } catch { /* not allowed here */ } if (r.slips === 3) g.tell(w.pick < 0 ? `Type ${w.lanes.filter(x => x?.word).map(x => x.word).join(' or ')}.` : `Type the letter ${word[w.typed].toUpperCase()} to go on.`, 'bad', 2400); return true; }
    if (w.pick < 0) { w.pick = l; if (!k.started) { k.started = true; g.hush(); k.v = 30; } } w.typed++; k.beat = 0; sounds.key(run.streak); if (w.typed === word.length) decide(r, w); return true;
  }
  function decide(r, w) { const k = r.boat; w.done = true; k.late = Math.max(0, k.late - 0.15); sounds.word(); sounds.swish(-0.3); k.gone.push({ ...tagAt(k, w, w.pick), text: w.lanes[w.pick].word, t: 0 }); k.row = (k.row || 0) + 1; if (k.row % 6 === 0) say(k, one(CHEER), 'happy', 1.4); forward(k, w, w.pick); }
  function forward(k, w, lane) { // the next gate, seen from the way you are on now
    k.on++; const n = w.n + 1, x = w.x + gap(); if (n >= B.GATES) { k.bounds.push({ x: x - gap() * 0.4, place: B.PLACES.length }); return; } if (n % B.EACH === 0) k.bounds.push({ x: x - gap() / 2 + 4, place: B.placeOf(n) }); k.gates.push(fresh(k, n, lane, x));
  }
  const fresh = (k, n, lane, x) => ({ ...B.gate(n, lane, k.used2), x, pick: -1, typed: 0, done: false, passed: false, left: null, born: k.time });
  function launchBoat(k) { // the water has closed over the veranda: from here on it is the stream
    k.mode = 'sail'; g.sailing(true); k.word = null; k.x = 0; k.nx = 58; k.lane = k.to = 1; k.gates = [fresh(k, 0, 1, Math.min(gap(), wide() / 2 - boatAt() - 58))]; k.warm = null; k.born = k.time; if (!k.dryDay) g.heavens.next('rain'); g.tell('Type a word to steer the boat.', 'low', 9000, true); setTimeout(() => { if (k.mode === 'sail' && !k.started) say(k, one(WAITING), 'happy', 2); }, 900);
  }

  // ---- what happens on the water
  function bumped(r, w) {
    const k = r.boat, block = w.lanes[k.to]?.block, free = [0, 1, 2].filter(l => w.lanes[l].word), l = w.pick >= 0 ? w.pick : free.reduce((a, b) => Math.abs(b - k.to) < Math.abs(a - k.to) ? b : a); r.run.text = r.run.text.slice(0, r.run.i); w.hit = k.time; w.done = true; w.pick = l; w.lanes.forEach(x => { if (x) x.prize = null; }); k.row = 0; k.late = Math.min(1.8, k.late + 0.6); k.bump = { t: 0, turn: Math.random() < 0.5 ? 1 : -1 }; k.v = -110;
    sounds.splash(); sounds.land(0.6); k.jolt = 1; splash(k, k.x + 34, laneY(k.lane), 16); try { navigator.vibrate?.(60); } catch { /* not allowed here */ }
    if (k.frog?.aboard) { k.frog = { off: k.time, x: k.x, l: k.lane }; sounds.croak(); say(k, 'The frog saved it!', 'happy', 1.8); return forward(k, w, l); }
    k.dry--; k.hit[w.place]++; if (k.dry <= 0) { say(k, 'Aiyo! It is all wet!', 'worry', 2.2); return sink(r, w); } say(k, k.dry === 1 ? 'One more and it sinks!' : BUMPED[block] || 'Aiyo!', 'worry', 1.8); forward(k, w, l);
  }
  function sink(r) { const k = r.boat; over(r, 'sunk'); sounds.gone(); setTimeout(() => { if (g.race() === r) { sounds.bubble(-0.3, 2); say(k, 'Come, we fold another!', 'happy', 2.4); } }, 2300); setTimeout(() => { if (g.race() === r) end(r); }, 5000); }
  function arrive(r) { const k = r.boat; over(r, 'sea'); if (!k.dryDay) g.heavens.next(g.heavens.light?.up ? 'bow' : 'clear'); say(k, ENTER[4], 'proud', 2.4); setTimeout(() => { if (g.race() !== r) return; sounds.win(); scene.confetti(); }, 1500); setTimeout(() => { if (g.race() === r) say(k, one(['Bye bye, boat!', 'Write to us!', 'Say hello to the whales!']), 'happy', 2.4); }, 3400); setTimeout(() => { if (g.race() === r) end(r); }, 7200); }
  function over(r, how) { const k = r.boat; k.mode = how; k.over = 0.001; r.phase = 'end'; r.run.time = r.clock; r.run.text = r.run.text.slice(0, r.run.i); for (const i of [...r.run.missed.keys()]) if (i >= r.run.i) r.run.missed.delete(i); $('type').blur(); g.hush(); const place = how === 'sea' ? B.PLACES.length : k.in; k.news = B.keepBoat(saved, { id: k.paper, place, flowers: k.flowers }); k.place = place; g.save(); }
  function pass(r, w) { // the boat goes by, and takes with it what waits there
    const k = r.boat, got = w.lanes[w.pick]; w.passed = true; if (!w.hit && got.prize === 'flower') { got.prize = null; k.flowers++; k.got[w.place]++; k.lot.push(k.time); sounds.chime(k.flowers, 1); ring(k, k.x, laneY(w.pick)); if (k.flowers % 5 === 0) say(k, `${k.flowers} flowers!`, 'happy', 1.4); } else if (!w.hit && got.prize === 'frog') { got.prize = null; k.frog = { aboard: true, at: k.time }; sounds.croak(); say(k, 'A frog! It stays!', 'happy', 1.9); }
    if (w.n === B.GATES - 1) arrive(r);
  }
  function sail(r, dt) {
    const k = r.boat, still = scene.calm, w = k.gates.find(x => !x.passed), next = k.gates[k.on]; k.wpm ||= 26; if (k.mode === 'sail' && k.started && next && !next.done) { next.left ??= B.timeFor(next, k.wpm, k.late, saved.boats.sea); next.left -= dt; }
    if (k.mode === 'sail' && w) {
      const far = w.x - k.x; if (k.bump) { k.bump.t += dt; if (k.bump.t > 0.45) k.to = w.pick; k.v += ((k.bump.t < 0.45 ? 0 : 120) - k.v) * ease(dt, 7); if (k.bump.t > 1.1) k.bump = null; }
      else if (w.done) { k.to = w.pick; const off = Math.abs(k.lane - k.to), rush = 330 + 170 * Math.max(0, k.gates.length - k.gates.indexOf(w) - 2); k.v += ((off > 0.3 && far < TOUCH + 60 && far > 0 ? Math.max(24, (far - TOUCH) * 4) : rush) - k.v) * ease(dt, 6); }
      else if (!k.started) k.v = 0; else { k.v += (clamp((far - TOUCH) / Math.max(0.05, w.left), 14, 420) - k.v) * ease(dt, 9); }
      k.x += k.v * dt; if (!w.done && w.x - k.x <= TOUCH) bumped(r, w); else if (w.done && k.x > w.x) pass(r, w); while (k.gates.length > 5 && k.gates[1].passed) { k.gates.shift(); k.on--; }
    } else if (k.mode === 'sea') { const tip = k.bounds.at(-1).x + 236, goal = Math.max(tip + 62, k.seaX ||= 0), far = goal - k.x; k.v += (clamp(far * 0.7, 0, 150) - k.v) * ease(dt, 2.4); k.x += k.v * dt; k.to = k.x > tip - 6 ? -1.9 : 0; } else if (k.mode === 'sunk') { k.v += ((k.over < 0.5 ? 0 : 12) - k.v) * ease(dt, 4); k.x += k.v * dt; }
    k.lane += (k.to - k.lane) * (k.mode === 'sea' ? ease(dt, k.to < 0 ? 0.5 : 1.6) : ease(dt, k.bump ? 6 : 9.5)); const here = k.bounds.filter(b => b.x < k.x + 30).at(-1)?.place || 0; if (here !== k.in) { k.in = here; if (here < 4 && k.mode === 'sail') { say(k, ENTER[here], 'happy', 2); sounds.join(); } }
    // Nangi runs along
    const shoreEnd = k.bounds.find(b => b.place === 4)?.x + 150 || Infinity, want = Math.min(k.x + (wide() < 470 ? 66 : 84), shoreEnd), was = k.nx; k.nx += (want - k.nx) * (still ? 1 : ease(dt, 3.6)); const fast = dt ? Math.abs(k.nx - was) / dt : 0; k.run += (clamp(fast / 90) - k.run) * ease(dt, 8); k.step += dt * (3 + Math.min(16, fast * 0.075)) * (fast > 6 ? 1 : 0);
    k.wet += (1 - k.dry / Math.max(1, k.of) - k.wet) * ease(dt, 3); for (const q of k.gone) q.t += dt; k.gone = k.gone.filter(q => q.t < 0.3); for (const q of k.rings) q.t += dt; k.rings = k.rings.filter(q => q.t < 1.3); if (!still && k.v > 60 && (k.trail = (k.trail || 0) + dt * k.v) > 46) { k.trail = 0; k.rings.push({ x: k.x - 30, y: laneY(k.lane) + 2, t: 0.45, k: 0.5 }); }
  }
  const ring = (k, x, y) => { for (const t of [0, -0.16]) k.rings.push({ x, y, t, k: 1 }); };
  function splash(k, x, y, n) { ring(k, x, y); if (scene.calm) return; const s = scene.s, px = scene.W / 2 + (x - k.cam) * s, py = scene.H + y * s; for (let i = 0; i < n; i++) scene.bits.push({ x: px, y: py, vx: rand(-90, 90) * s, vy: -rand(70, 210) * s, g: 420 * s, r: rand(1.2, 3) * s, life: 0.7, max: 0.7, color: one(['#e8fbff', '#b8e6f2', '#ffffff']) }); }

  // ---- one moment of it all
  function step(r, dt) {
    const k = r.boat, still = scene.calm, stop = !$('paused').hidden && r.phase === 'go'; g.heavens.step(dt); k.time += dt; k.beat += dt; if (r.phase === 'end') k.over += dt; else if (!stop) r.clock += dt;
    k.jolt = Math.max(0, k.jolt - dt * 3); if ((k.moodFor -= dt) <= 0) k.mood = k.mode === 'sea' ? 'happy' : ''; if ((k.blink -= dt) < -0.13) k.blink = rand(1.8, 4.6); if (k.word && (k.word.t += dt) > k.word.long) k.word = null;
    if (k.mode === 'fold' || k.mode === 'lift') { const i = Math.min(r.run.i, k.steps.at(-1).to); k.pos += (i - k.pos) * (still ? 1 : ease(dt, 12)); if (Math.abs(i - k.pos) < 0.02) k.pos = i; const h = still ? 1 : ease(dt, 14), w = work(k); for (const q of ['L', 'R']) for (const j of [0, 1]) k[q][j] += (w[q][j] - k[q][j]) * h; k.look += (w.look - k.look) * ease(dt, 7); if (k.up) { k.up += dt; if (k.up > 1.35 && !k.wipe) { k.wipe = 0.001; sounds.splash(); } } }
    else sail(r, stop ? 0 : dt);
    if (k.wipe) { const was = k.wipe; k.wipe += dt * (still ? 4 : 1.55); if (was < 1 && k.wipe >= 1) launchBoat(k); if (k.wipe >= 2) k.wipe = 0; } else if (k.mode === 'sail' && !stop) warm(k);
  }
  const PLANS = ['far', 'mid', 'bank', 'edge', 'water']; function warm(k) { // what comes next is painted before it is needed, one picture at a time, while little moves
    if (k.time - (k.warmed || 0) < 0.5) return; const next = k.in + 1; if (next > 4) return; const todo = PLANS.find(p => !(next === 4 && p === 'mid') && !scene.cache.has(`b ${p} ${next}`)); if (todo) { k.warmed = k.time; tile(todo, next); } else if (!scene.cache.has('b bridge')) pic('bridge', ...S.BRIDGE, S.bridge); else if (!scene.cache.has('b mango')) pic('mango', 250, 216, mango);
  }

  // ---- how it looks
  const pic = (name, w, h, draw, light = 'lit') => scene.stamp(`b ${name}`, w, h, draw, light);
  const long = (name, h, draw, mode) => pic(name, TILE + 32, h, e => { e.translate(16, 0); for (const q of [-TILE, 0, TILE]) { e.save(); e.beginPath(); e.rect(q - 1.5, 0, TILE + 3, h); e.clip(); e.translate(q, 0); draw(e, TILE); e.restore(); } }, mode);
  const id = i => ['lane', 'paddy', 'river', 'lagoon', 'sea'][i], TALL = { far: S.FAR, mid: S.MID, bank: S.BANK, edge: S.EDGE, water: 138 };
  const tile = (plan, i) => long(`${plan} ${i}`, TALL[plan], (e, w) => plan === 'far' ? S.far[id(i)](e, w) : plan === 'mid' ? S.mid[id(i)](e, w) : plan === 'bank' ? S.bank(e, w, id(i)) : plan === 'edge' ? S.edge(e, w, id(i)) : S.water(e, w, 138, id(i)), plan === 'water' ? 'solid' : plan === 'far' && i === 4 ? false : 'even');
  function run(o, y, cam, near = 1, from = -Infinity, to = Infinity) { // a picture that goes on and on, between two places of the screen
    const { c, d, W, H, s } = scene, z = s * d, half = W / s / 2 + 2, cut = Math.round(14 * z), len = Math.min(o.width - cut, Math.ceil((TILE + 3) * z)), X = x => W / 2 + x * s; from = Math.max(from, -half); to = Math.min(to, half); if (to <= from) return; const part = from > -half || to < half; if (part) { c.save(); c.beginPath(); const l = Math.round(X(from) * d) / d; c.rect(l, 0, Math.round(X(to) * d) / d - l, H + 4); c.clip(); }
    const at = cam * near; for (let i = Math.floor((at + from) / TILE); i * TILE - at < to; i++) { const x = X(i * TILE - at - 16 + cut / z); c.drawImage(o, cut, 0, len, o.height, Math.round(x * d) / d, Math.round((H + y * s) * d) / d, len / d, o.height / d); } if (part) c.restore();
  }
  const headPic = (mood, look, shut) => { const m = { happy: 1, worry: 2, proud: 3 }[mood] || 0, l = Math.round(clamp(look, -1, 1) * 2) / 2; return pic(`head ${m} ${l} ${!!shut}`, 76, 66, e => A.head(e, m, l, shut)); };
  const sheetOf = p => q => { const o = pic(`sheet ${p}`, A.WIDE, A.TALL, e => { e.translate(A.WIDE / 2, A.TALL / 2); A.sheet(e, p); }, false); q.drawImage(o, -A.WIDE / 2, -A.TALL / 2, A.WIDE, A.TALL); };
  function world(dt) {
    void dt; const r = g.race(); if (!r?.boat) return; const k = r.boat, { c, d, W, H, s } = scene; c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); if (k.mode === 'fold' || k.mode === 'lift') veranda(k); else stream(r, k);
    c.setTransform(d, 0, 0, d, 0, 0); if (k.wipe) wave(k.wipe, W, H, s, c, k.time);
  }
  function wave(u, W, H, s, c, t) { // the water comes up over everything, and runs off again
    const y = u < 1 ? H - soft(u) * (H + 60 * s) + 30 * s : -30 * s, foot = u < 1 ? H + 40 * s : H + 40 * s - soft(u - 1) * (H + 90 * s), edge = (base, from, to, h) => { for (let i = 0; i <= 24; i++) { const x = mixed(from, to, i / 24); c.lineTo(x, base + Math.sin(x / s * 0.03 + t * 7) * h * s + Math.sin(x / s * 0.071 - t * 5) * h * 0.4 * s); } };
    for (const [a, f] of [[0, '#dffaf6'], [9, '#7fd6d6'], [22, '#3fa7b4']]) { c.fillStyle = f; c.beginPath(); edge(y + a * s, 0, W, 9); edge(foot - (u < 1 ? 0 : a * s), W, 0, 9); c.fill(); }
    if (foot - y < 40 * s) return; c.save(); c.beginPath(); edge(y + 24 * s, 0, W, 9); edge(foot - (u < 1 ? 0 : 24 * s), W, 0, 9); c.clip(); let g2 = c.createLinearGradient(0, y, 0, foot); g2.addColorStop(0, 'rgba(150,232,226,.5)'); g2.addColorStop(0.4, 'rgba(63,167,180,0)'); g2.addColorStop(1, 'rgba(16,76,104,.5)'); c.fillStyle = g2; c.fillRect(0, y, W, foot - y); c.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = mod(i * 0.618, 1) * W, v = mod(i * 0.377 + t * 0.12, 1), q = y + v * (foot - y), l = (26 + i * 11 % 40) * s; c.globalAlpha = 0.16 + 0.3 * mod(i * 0.29, 1); c.strokeStyle = i % 3 ? '#d9fbf6' : '#1f7f94'; c.lineWidth = (1.6 + i % 3) * s; c.beginPath(); c.moveTo(x - l, q); c.quadraticCurveTo(x - l / 2, q - 7 * s, x, q); c.quadraticCurveTo(x + l / 2, q + 7 * s, x + l, q); c.stroke(); }
    for (let i = 0; i < 34; i++) { const z = (1.6 + i * 7 % 5) * s, x = mod(i * 0.754 + Math.sin(t * 2 + i) * 0.006, 1) * W, q = foot - mod(i * 0.431 + t * (0.25 + i % 4 * 0.07), 1) * (foot - y); c.globalAlpha = 0.6; c.strokeStyle = '#eafffb'; c.lineWidth = 1.1 * s; c.beginPath(); c.arc(x, q, z, 0, 7); c.stroke(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - z * 0.35, q - z * 0.35, z * 0.24, 0, 7); c.fill(); }
    c.restore();
  }

  // ---- the veranda
  function work(k) { // where her hands are, and where she looks
    const s = k.steps[shownAt(k)], u = along(k, s), e = soft(u), idle = scene.calm ? 0 : Math.sin(k.time * 1.7) * 0.8, P = (x, y) => [x * SIZE, MAT + y * SIZE * 0.86]; if (k.up) { const up = soft((k.up - 0.25) / 0.6); return { L: [-32 - 4 * up, MAT + 6 - 44 * up], R: [32 + 4 * up, MAT + 6 - 44 * up], look: 0 }; }
    if (s.kind === 'half') { const y = -28 * e - 56 * Math.cos(e * Math.PI); return { L: P(-34, y), R: P(34, y), look: 0 }; }
    if (s.kind === 'corners') { const a = soft(u / 0.5), b = soft((u - 0.5) / 0.5), arc = q => [42 - 42 * q, -28 + 42 * q - Math.sin(q * 3.14) * 16]; const [lx, ly] = arc(a), [rx, ry] = arc(b); return u < 0.5 ? { L: P(-lx, ly), R: P(38, 8 + idle), look: -0.5 } : { L: P(-34, 14 + idle), R: P(rx, ry), look: 0.5 }; }
    if (s.kind === 'edges') { const q = u < 0.5 ? soft(u / 0.5) : 1 - soft((u - 0.5) / 0.5) * 0.4, y = 24 - q * 22; return { L: P(-36, y), R: P(36, y), look: 0 }; }
    if (s.kind === 'square') return { L: P(mixed(-44, -31, e), mixed(20, 2, e) + Math.sin(e * 3.14) * 8), R: P(mixed(44, 31, e), mixed(20, 2, e) + Math.sin(e * 3.14) * 8), look: 0 }; return { L: P(mixed(-9, -40, e), mixed(-25, -14, e)), R: P(mixed(9, 40, e), mixed(-25, -14, e)), look: 0 };
  }
  function veranda(k) {
    const { c, W, H, s } = scene, still = scene.calm, jolt = still ? 0 : k.jolt * Math.sin(k.time * 55) * 1.3, X = x => W / 2 + (x + jolt) * s, Y = y => H + y * s, put = (o, x, y) => scene.lay(o, X(x), Y(y)), at = (x, y, draw, turn = 0, size = 1) => { c.save(); c.translate(X(x), Y(y)); c.scale(s * size, s * size); if (turn) c.rotate(turn); draw(c); c.restore(); }, half = W / s / 2, high = H / s, roof = -Math.min(high, 262);
    // the garden behind, and the rain on it
    run(long('out trees', LANE, behind, 'even'), -102 - FENCE - LANE + 40, 60); run(long('out fence', FENCE, fence, 'even'), -102 - FENCE + 10, 60); run(long('out grass', S.BANK, (e, w) => S.bank(e, w, 'lane'), 'even'), -116, 60); const rain = still ? 0 : g.heavens.now?.rain || 0; if (rain > 0.1) g.heavens.rain();
    run(long('floor', S.FLOOR, S.floor, 'solid'), -S.FLOOR - 4, 90); c.fillStyle = '#96392f'; c.fillRect(0, Y(-6), W, 8 * s); for (const x of half > 330 ? [-half * 0.86, -166, 166, half * 0.86] : [-Math.min(166, half - 30), Math.min(166, half - 30)]) put(pic('post', ...S.POST, S.post), x - 13, -98 - S.POST[1]); if (rain > 0.05) { // what runs off the roof
      c.save(); c.strokeStyle = '#eaf6ff'; c.lineCap = 'round'; for (let x = -Math.ceil(half / 13) * 13 + 6.5, i = 0; x < half; x += 13, i++) { const t = (k.time * (1.15 + i * 7 % 5 * 0.12) + i * 0.37) % 1, y = roof + 34 + t * t * (-roof - 142); c.globalAlpha = rain * 0.75; c.lineWidth = 1.5 * s; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x), Y(Math.min(-106, y + 5 + t * 15))); c.stroke(); if (t < 0.25) { c.globalAlpha = rain * (0.25 - t) * 3; c.lineWidth = s; c.beginPath(); c.ellipse(X(x), Y(-105), (2 + t * 26) * s, (0.8 + t * 7) * s, 0, 0, 7); c.stroke(); } } c.restore(); }
    run(long('eave', S.EAVE, S.eave, 'even'), roof, 0); if (high > 262) { c.fillStyle = '#3a2430'; c.fillRect(0, 0, W, H + roof * s + 1); }
    const bob = still ? 0 : Math.sin(k.time * 1.8) * 0.6 + Math.exp(-k.beat * 12) * 0.6, lift = soft((k.up - 0.25) / 0.6), hop = still || !k.up ? 0 : Math.abs(Math.sin(k.up * 6)) * 5 * lift, neck = NECK + bob - hop; put(pic('mat', ...S.MAT, S.mat), -118, -101);
    at(0, -76, o => { o.fillStyle = 'rgba(50,10,20,.3)'; o.beginPath(); o.ellipse(0, 0, 50, 6, 0, 0, 7); o.fill(); }); put(pic('body', 84, 104, A.body), -42, neck - 12); const tilt = still ? 0 : k.mood === 'worry' ? Math.sin(k.time * 20) * 0.02 : k.mood ? Math.sin(k.time * 3) * 0.05 : k.look * 0.07; at(0, neck - 2, o => o.drawImage(headPic(k.mood, k.look, k.blink < 0), -38, -52, 76, 66), tilt);
    // the paper and her hands
    const i = shownAt(k), q = k.steps[i], u = along(k, q), stand = q.kind === 'pull' ? soft(u) : 0, mid = MAT - 44 * lift - hop, held = ['L', 'R'].map(n => [k[n][0], k[n][1] - hop]); at(0, MAT + 14 * stand + 6, o => { o.fillStyle = `rgba(60,24,10,${0.24 * (1 - lift * 0.6)})`; o.beginPath(); o.ellipse(3, 0, 40 * SIZE * (1 - lift * 0.3), 10, 0, 0, 7); o.fill(); });
    at(0, mid, o => { o.scale(1, mixed(0.86, 1, stand)); A.folding(o, q.kind, k.up ? 1 : u, k.paper, sheetOf(k.paper)); }, still ? 0 : lift * Math.sin(k.time * 5) * 0.05, SIZE);
    at(0, 0, o => { const l = arm(o, -1, [-19, neck + 11], held[0], A.SLEEVE), m = arm(o, 1, [19, neck + 11], held[1], A.SLEEVE); hand(o, l[0], l[1], false); hand(o, m[0], m[1], false); });
    const lamps = [[0, -70, 210, 150, 0.95], [0, -190, 120, 90, 0.6]]; lamps.on = 'v'; g.heavens.shadeAll(lamps, x => W / 2 + x * s, Y, s, -high, false, Math.ceil(W / s / 40) * 40); c.setTransform(scene.d, 0, 0, scene.d, 0, 0); g.heavens.sky(0, Y(-150));
    if (k.word && k.word.t > 0) bubble(scene, k.word.text, still ? 1 : spring(Math.min(1, k.word.t / 0.28)) * Math.min(1, (k.word.long - k.word.t) * 6), X(0), Y(neck - 58), Y(neck - 12), 1);
  }

  // ---- the stream
  const tagAt = (k, w, l) => { const { c, W, H, s } = scene, u = Math.max(s, 0.92), text = w.lanes[l].word; c.font = `800 ${21}px "Baloo Thambi 2", sans-serif`; const half = (c.measureText(text).width / 2 + 13) * u, x0 = W / 2 + (boatAt() + 58) * s + half; return { x: Math.max(x0, Math.min(W / 2 + (w.x - k.x + boatAt()) * s, W - half - (w.lanes[l].prize ? 13 : 6))), y: H + (laneY(l) - 12) * s, half, u }; };
  function stream(r, k) {
    const { c, W, H, s, d } = scene, still = scene.calm, half = W / s / 2 + 2, high = H / s, off = boatAt(), stopAt = k.bounds.find(b => b.place === 4)?.x, cam = k.cam = k.mode === 'sea' ? Math.min(k.x - off, Math.max(stopAt + (W / s < 470 ? 176 : 150), k.seaCam || 0)) : k.x - off; if (k.mode === 'sail') k.seaCam = cam; const jolt = still ? 0 : k.jolt * Math.sin(k.time * 55) * 1.2;
    const X = x => W / 2 + (x - cam + jolt) * s, Y = y => H + y * s, at = (x, y, draw, turn = 0, size = 1, sx = 1) => { c.save(); c.translate(X(x), Y(y)); c.scale(s * size * sx, s * size); if (turn) c.rotate(turn); draw(c); c.restore(); }, seen = (x, m = 60) => Math.abs(x - cam) < half + m;
    // which places are in the picture, from left to right
    const marks = [{ x: -Infinity, place: 0 }, ...k.bounds], parts = marks.map((b, i) => ({ place: b.place, from: b.x - cam, to: (marks[i + 1]?.x ?? Infinity) - cam })).filter(p => p.to > -half && p.from < half);
    const [a, b] = parts, u = b ? clamp((half - b.from) / (half * 2) * (b.place === 4 ? 1.6 : 1)) : 0; c.save(); c.globalAlpha = b ? 1 - clamp(u * 2 - 1) : 1; if (c.globalAlpha > 0) run(tile('far', a.place), -146 - S.FAR, cam, 0.22); if (b) { c.globalAlpha = clamp(u * 2); run(tile('far', b.place), -146 - S.FAR, cam, 0.22); } c.restore();
    c.fillStyle = a.place === 4 || b?.place === 4 ? '#5cc6c6' : '#4f8f62'; c.fillRect(b?.place === 4 ? X(b.from + cam) : 0, Y(-147), W, 16 * s); for (const p of parts) if (p.place < 4) run(tile('mid', p.place), -144 - S.MID, cam, 1, p.from, p.to); if (stopAt) for (const [x, z, sx] of [[stopAt + 92, 0.86, 1], [stopAt + 122, 0.7, -1]]) if (seen(x)) { const wind = still ? 0 : Math.sin(k.time * 1.4 + x) * 0.012; at(x, -146, o => { o.transform(1, 0, wind, 1, 0, 0); o.drawImage(pic('palm', 120, 146, S.palmTree), -46, -141, 120, 146); }, 0, z, sx); } for (const p of k.bounds) if (seen(p.x, 180)) { const wind = still ? 0 : Math.sin(k.time * 1.2 + p.x) * 0.008; at(p.x - 2, -146, o => { o.transform(1, 0, wind, 1, 0, 0); o.drawImage(pic('mango', 250, 216, mango), -100, -214, 250, 216); }, 0, p.place < 4 ? 0.8 : 0.66); }
    for (const p of parts) run(tile('water', p.place), TOP - 2, cam, 1, p.from, p.to); if (stopAt && seen(stopAt - 80, 90)) for (let i = 0; i < 20; i++) { c.save(); c.globalAlpha = (i + 0.5) / 20; run(tile('water', 4), TOP - 2, cam, 1, stopAt - cam - 160 + i * 8, stopAt - cam - 152 + i * 8); c.restore(); }
    glints(k, cam, X, Y, half); const tip = stopAt + 236; for (const p of parts) if (p.place < 4) run(tile('bank', p.place), -158, cam, 1, p.from, p.to); else beach(p, tip, cam, X, Y);
    for (const q of k.rings) if (q.t > 0) { const v = q.t / 1.3; c.strokeStyle = `rgba(240,255,255,${0.7 * (1 - v)})`; c.lineWidth = 1.4 * s; c.beginPath(); c.ellipse(X(q.x), Y(q.y), (8 + v * 40) * q.k * s, (2.6 + v * 13) * q.k * s, 0, 0, 7); c.stroke(); }
    // from the far side to the near one: what floats, and the boat among it
    const things = []; for (const w of k.gates) if (seen(w.x, 70)) w.lanes.forEach((x, l) => { if (x.block) things.push([l, () => block(k, w, x.block, l, at)]); else if (x.prize) things.push([l, () => prize(k, w, x.prize, l, at)]); }); things.push([k.lane + 0.01, () => paperBoat(k, X, Y, at)]); things.sort((p, q) => p[0] - q[0]).forEach(p => p[1]());
    for (const p of k.bounds) if (p.place < 4 && seen(p.x)) scene.lay(pic('bridge', ...S.BRIDGE, S.bridge), X(p.x - 48), Y(-164)); nangi(k, at, X, Y); for (const p of parts) run(tile('edge', p.place), -S.EDGE + 8, cam, 1, p.from, p.to);
    const lamps = [[off, laneY(k.lane) - 14, 190, 110, 0.96], [k.nx - cam, -172, 110, 80, 0.7], [off + 210, -60, 250, 110, 0.7]]; lamps.on = `${Math.round(k.lane * 6)} ${Math.round((k.nx - cam) / 10)} ${Math.round((k.x - cam) / 24)}`; lamps[0][0] = k.x - cam; g.heavens.shadeAll(lamps, x => W / 2 + x * s, Y, s, -high, false, Math.ceil(W / s / 40) * 40);
    if (night() > 0.05 && k.mode !== 'sunk') at(k.x - 14 * nearAt(k.lane), laneY(k.lane) - 9, o => { o.globalCompositeOperation = 'lighter'; o.drawImage(pic('glow', 80, 80, e => { const v = e.createRadialGradient(40, 40, 0, 40, 40, 40); v.addColorStop(0, 'rgba(255,214,130,.8)'); v.addColorStop(0.3, 'rgba(255,176,84,.3)'); v.addColorStop(1, 'rgba(255,176,84,0)'); e.fillStyle = v; e.fillRect(0, 0, 80, 80); }, false), -40, -46, 80, 80); });
    c.setTransform(d, 0, 0, d, 0, 0); g.heavens.sky(cam * 0.03 * s, Y(-190)); g.heavens.rain(); tags(k, W); if (k.word && k.word.t > 0 && k.mode !== 'fold') bubble(scene, k.word.text, still ? 1 : spring(Math.min(1, k.word.t / 0.28)) * Math.min(1, (k.word.long - k.word.t) * 6), X(k.nx), Y(-146 - 62 * 1.1), Y(-186), 1, false);
  }
  const night = () => { const l = g.heavens.light; return !l || l.up ? 0 : l.lamps; };
  function beach(p, tip, cam, X, Y) { const { c, s, W } = scene, x = X(tip); c.save(); c.beginPath(); c.moveTo(-9, Y(-170)); c.lineTo(x - 60 * s, Y(-170)); c.bezierCurveTo(x - 10 * s, Y(-162), x + 12 * s, Y(-140), x - 26 * s, Y(-132)); c.quadraticCurveTo(x - 60 * s, Y(-118), x - 120 * s, Y(-110)); c.lineTo(-9, Y(-110)); c.clip(); run(tile('bank', 4), -158, cam, 1, p.from, p.to); c.restore(); void W; }
  function glints(k, cam, X, Y, half) { // light on the water, and the rings of the rain
    if (scene.calm) return; const { c, s, time } = scene, span = half * 2 + 90, rain = g.heavens.now?.rain || 0; c.save(); c.lineCap = 'round'; c.strokeStyle = '#ffffff'; for (let i = 0; i < 17; i++) { const y = -118 + i * 6.7, z = 0.6 + (y + 118) / 170, x = mod(i * 173.3 - cam * 0.6 + k.time * 9, span) - half - 45, l = (14 + i * 7 % 5 * 6) * z; c.globalAlpha = 0.3 + 0.18 * Math.sin(time * 2 + i * 1.7); c.lineWidth = 1.5 * z * s; c.beginPath(); c.moveTo(X(x + cam), Y(y)); c.quadraticCurveTo(X(x + cam + l / 2), Y(y - 2.4 * z), X(x + cam + l), Y(y)); c.stroke(); }
    if (rain > 0.1) { c.strokeStyle = '#eefaff'; c.lineWidth = 0.9 * s; for (let i = 0; i < 30; i++) { const t = time * 1.6 + i * 0.371, v = t % 1, q = Math.floor(t) * 7 + i * 13, x = (q * 0.618 % 1 - 0.5) * half * 2, y = -120 + q * 0.7549 % 1 * 114, z = 0.7 + (y + 120) / 160; c.globalAlpha = rain * 0.7 * (1 - v); c.beginPath(); c.ellipse(X(x + cam), Y(y), (1.5 + v * 8) * z * s, (0.5 + v * 2.6) * z * s, 0, 0, 7); c.stroke(); } } c.restore();
  }
  const foam = (c, w, t, a = 0.75) => { c.strokeStyle = `rgba(240,255,255,${a})`; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w, 1.5); c.quadraticCurveTo(-w * 0.5, 5 + Math.sin(t * 3) * 0.8, 0, 3.6); c.quadraticCurveTo(w * 0.5, 5.4 + Math.sin(t * 3 + 2) * 0.8, w, 1.5); c.stroke(); };
  function block(k, w, name, l, at) { const t = scene.calm ? 0.6 : k.time + w.n, hit = w.hit && l !== w.pick ? Math.max(0, 1 - (k.time - w.hit) * 2) : 0; at(w.x + hit * 8, laneY(l) + 4, o => { o.fillStyle = 'rgba(10,50,60,.26)'; o.beginPath(); o.ellipse(0, 2, 31, 5.5, 0, 0, 7); o.fill(); A.BLOCKS[name](o, t); foam(o, 32, t); }, hit * Math.sin(k.time * 40) * 0.06, NEAR[l] * 1.12); }
  const petals = o => flower(o, 9, 9, 7, 0.4);
  function prize(k, w, what, l, at) { const t = scene.calm ? 0 : k.time; if (what === 'frog') return at(w.x, laneY(l) + 3, o => { A.pad(o); o.translate(0, -1 - Math.abs(Math.sin(t * 3)) * 1.5); A.frog(o, t); }, 0, NEAR[l] * 1.25); at(w.x, laneY(l) + Math.sin(t * 2.4 + w.n) * 1.5, o => { o.fillStyle = 'rgba(10,50,60,.25)'; o.beginPath(); o.ellipse(0, 6, 12, 3.4, 0, 0, 7); o.fill(); o.drawImage(pic('petals', 18, 18, petals), -13, -15, 26, 26); }, 0, NEAR[l]); }
  function paperBoat(k, X, Y, at) {
    const { c } = scene, still = scene.calm, t = k.time, z = nearAt(k.lane) * (k.mode === 'sea' ? mixed(1, 0.72, clamp(-k.lane / 1.9)) : 1), sunk = k.mode === 'sunk' ? soft(k.over / 2.6) : 0, spin = k.bump && !still ? Math.cos(soft(k.bump.t / 1.05) * Math.PI * 4) : 1, y = laneY(k.lane) + (still ? 0 : Math.sin(t * 2.6) * 1.6) + sunk * 13, tilt = still ? 0 : Math.sin(t * 2.1) * 0.035 + (k.to - k.lane) * 0.13 + (k.bump ? Math.sin(k.bump.t * 14) * 0.12 * (1.1 - k.bump.t) : 0) + sunk * 0.3 - Math.min(0.09, k.v * 0.00022), wet = Math.round(clamp(k.wet) * 6) / 6, o = pic(`boat ${k.paper} ${wet} ${Math.min(7, k.slips)}`, ...A.BOAT, e => A.boat(e, k.paper, sheetOf(k.paper), wet, Math.min(7, k.slips)));
    at(k.x, y + 6, q => { q.fillStyle = 'rgba(10,50,60,.28)'; q.beginPath(); q.ellipse(2, 8, 34, 6, 0, 0, 7); q.fill(); q.globalAlpha = 0.16 * (1 - sunk); q.scale(spin, -0.55); q.drawImage(o, -46, -70, 92, 66); }, 0, z);
    at(k.x, y, q => { q.save(); q.beginPath(); q.rect(-70, -90, 140, 90 + 13 - sunk * 12); q.clip(); q.rotate(tilt); q.scale(spin, 1);
      if (night() > 0.05 && !sunk) { q.save(); q.translate(-14, -8); flame(q, still ? 0.3 : t, 0.9); q.restore(); } q.drawImage(o, -46, -44, 92, 66); k.lot.slice(-7).forEach((when, i) => { const p = spring((t - when) / 0.4); q.drawImage(pic('petals', 18, 18, petals), [-24, 22, -14, 14, -31, 30, 3][i] - 6 * p, [-8, -8, -4, -4, -12, -12, -1][i] - 6 * p, 12 * p, 12 * p); });
      if (k.frog?.aboard) { const p = still ? 1 : clamp((t - k.frog.at) / 0.5); q.save(); q.translate(mixed(0, 21, p), mixed(6, -10, p) - Math.sin(p * 3.14) * 26); q.scale(0.86, 0.86); A.frog(q, t, p < 1 ? 1 - p : 0); q.restore(); } q.restore(); foam(q, 31 * Math.max(0.5, Math.abs(spin)), t, 0.85 * (1 - sunk)); if (k.v > 60) { q.strokeStyle = `rgba(240,255,255,${Math.min(0.6, k.v / 600)})`; for (const e of [-1, 1]) { q.beginPath(); q.moveTo(-26, 6 + e * 2); q.quadraticCurveTo(-46, 7 + e * 4, -66 - Math.sin(t * 9) * 4, 7 + e * 8); q.stroke(); } } }, 0, z);
    const f = k.frog; if (f?.off && t - f.off < 0.8 && !still) { const p = (t - f.off) / 0.8; at(f.x - p * 60, laneY(f.l) - Math.sin(p * 3.14) * 70, q => A.frog(q, t, 1), -p * 3, 1.1); } else if (f?.off && !f.wet) { f.wet = true; sounds.plop(-0.5); ring(k, f.x - 60, laneY(f.l)); }
    void X; void Y; void c;
  }
  function nangi(k, at) { const sea = k.mode === 'sea' && k.over > 1.2, still = scene.calm, sad = k.mode === 'sunk' && k.over < 2.2; at(k.nx, -139 - (sea && !still ? Math.abs(Math.sin(k.time * 6)) * 6 : 0), o => A.running(o, still ? 0.6 : sea ? k.time * 5 : k.step, still ? 0 : k.run, { mood: k.mood, look: sad || k.mode === 'sail' ? -0.7 : sea ? 0.8 : -0.4, cheer: sea ? 1 : 0, shut: k.blink < 0, leaf: !sea, headPic, leafPic: pic('leaf', 84, 62, A.umbrella) }), 0, 1.06); }
  // The words, on top of everything: white on dark, what is typed turns yellow. Once you have begun one, the other steps back
  function tags(k) {
    const { c, W, H, s } = scene, still = scene.calm, w = k.gates[k.on]; c.textBaseline = 'middle'; const sign = (q, word, typed, a, p, wrong) => { const { half, u } = q, h = 15.5 * u; c.save(); c.globalAlpha = a; c.translate(q.x + (wrong ? Math.sin(k.time * 60) * 3 * wrong * u : 0), q.y); c.scale(p, p); c.fillStyle = 'rgba(12,6,24,.4)'; c.beginPath(); c.roundRect(-half, -h + 3 * u, half * 2, h * 2, 11 * u); c.fill(); c.fillStyle = wrong ? '#8a2438' : '#2b2338'; c.beginPath(); c.roundRect(-half, -h, half * 2, h * 2, 11 * u); c.fill(); c.lineWidth = 2 * u; c.strokeStyle = typed >= 0 ? '#ffcf24' : 'rgba(255,247,230,.85)'; c.stroke(); c.font = `800 ${21 * u}px "Baloo Thambi 2", sans-serif`; let x = -half + 13 * u; for (let i = 0; i < word.length; i++) { const l = c.measureText(word[i]).width; c.textAlign = 'left'; if (i === Math.max(0, typed)) { c.fillStyle = '#ffcf24'; c.beginPath(); c.roundRect(x - 1.5 * u, -11.5 * u, l + 3 * u, 22 * u, 5 * u); c.fill(); c.fillStyle = '#2b2338'; } else c.fillStyle = i < typed ? '#ffcf24' : '#fff7e6'; c.fillText(word[i], x, 1.6 * u); x += l; } c.restore(); };
    if (w && k.mode === 'sail' && (k.wipe === 0 || k.wipe > 1.5)) w.lanes.forEach((x, l) => { if (!x.word) return; const on = w.pick === l, q = tagAt(k, w, l), born = still ? 1 : spring((k.time - w.born - 0.05 - l * 0.05) / 0.3), wrong = w.wrong && (w.pick < 0 || on) ? Math.max(0, 1 - (k.time - w.wrong) * 3) : 0;
      if (on && w.typed) { const x0 = W / 2 + (boatAt() + 40) * s, y0 = H + laneY(k.lane) * s, v = w.typed / x.word.length; c.save(); c.setLineDash([1, 9 * s]); c.lineCap = 'round'; c.lineWidth = 3.6 * s; c.strokeStyle = 'rgba(255,247,230,.85)'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 30 * s, H + laneY(l) * s, x0 + 34 * s + (q.x - q.half - x0 - 40 * s) * v, H + laneY(l) * s); c.stroke(); c.restore(); }
      sign(q, x.word, on ? w.typed : -1, w.pick >= 0 && !on ? 0.4 : 1, born, wrong); if (x.prize && born > 0) { c.save(); c.globalAlpha = w.pick >= 0 && !on ? 0.4 : 1; c.translate(q.x + q.half * 0.96, q.y - 15 * q.u); c.scale(q.u * born, q.u * born); if (!still) c.rotate(Math.sin(k.time * 2.5 + l) * 0.14); if (x.prize === 'frog') { c.translate(-2, 9); c.scale(0.86, 0.86); A.frog(c, k.time); } else c.drawImage(pic('petals', 18, 18, petals), -13, -13, 26, 26); c.restore(); } });
    for (const q of k.gone) sign({ ...q, y: q.y - q.t * 70 }, q.text, q.text.length, 1 - q.t / 0.3, 1 + q.t * 0.6, 0); void H;
  }
  function poke(px, py) {
    const r = g.race(), k = r.boat, x = (px - scene.W / 2) / scene.s, y = (py - scene.H) / scene.s; if (k.time - (k.poked ?? -9) < 0.25) return; k.poked = k.time; if (k.mode === 'fold') { if (Math.abs(x) < 46 && y < -60) { sounds.join(); say(k, one(['Akka taught me this!', 'Mine always sink.', 'Boats first, homework later!', B.paper(k.paper).said]), 'happy'); } return; } if (k.mode !== 'sail') return;
    const nx = k.nx - k.cam, bx = k.x - k.cam; if (Math.abs(x - nx) < 24 && y < TOP) { sounds.join(); return say(k, one(['Type, type!', 'I can run all day!', 'My feet are wet!', 'Mind the next one!']), 'happy', 1.5); } if (Math.abs(x - bx) < 42 && Math.abs(y - laneY(k.lane)) < 28) return k.frog?.aboard ? sounds.croak() : sounds.pop(2); if (y > TOP) { ring(k, x + k.cam, y); sounds.drip(side(x), k.time * 9 | 0); if (k.gates[k.on]) news('Type a word to steer the boat.', 'low'); }
  }

  // ---- over the picture: where you are, how far it is, and how many bumps the boat still stands
  let told = '', pips = '';
  function hud(r) {
    const k = r.boat, fold = k.mode === 'fold' || k.mode === 'lift', text = fold ? `${Math.min(5, k.n + 1)}/${k.steps.length}` : [...SHORT, 'Sea'][k.in], strip = $('strip'), w = k.gates.find(x => !x.passed), s = k.steps[k.n], u = fold ? (k.n + clamp((r.run.i - s.from) / (s.to - s.from))) / k.steps.length : k.mode === 'sea' ? 1 : w ? clamp((w.n + clamp(1 - (w.x - k.x) / gap())) / B.GATES) : 0;
    if (text !== told || $('place').firstChild.textContent !== text) { $('place').firstChild.textContent = told = text; strip.style.setProperty('--n', fold ? k.steps.length : B.PLACES.length); if (k.n || !fold) { const c = $('place').classList; c.remove('up'); void $('place').offsetWidth; c.add('up'); } }
    strip.style.setProperty('--done', `${u * 100}%`); strip.firstChild.style.transform = `translateX(${u * strip.clientWidth}px)`; const now = `${k.dry} ${k.of}`; if (now !== pips || !$('carton').children.length) { const less = pips && !fold && +pips.split(' ')[0] > k.dry; pips = now; $('carton').innerHTML = Array.from({ length: k.of }, (_, i) => `<i class="${i < k.dry ? '' : 'off'}"></i>`).join(''); $('carton').classList.toggle('risky', !fold && k.dry === 1); if (less) { $('carton').classList.remove('hit'); void $('carton').offsetWidth; $('carton').classList.add('hit'); } }
    if (r.phase === 'go' && fold && r.clock - r.typed > (r.run.i ? 14 : 7) && $('paused').hidden) { r.typed = r.clock; news('No hurry. Type the yellow letter.', 'low'); }
  }
  const heard = r => { const k = r.boat; return { fire: 0, sizzle: 0, pour: k.mode === 'fold' || k.mode === 'lift' ? k.wipe : k.mode === 'sunk' ? 0.12 : 0.2 + clamp(Math.abs(k.v) / 420) * 0.4 }; };

  // ---- how far it came
  function end(r) {
    const k = r.boat, { boats } = saved, p = B.paper(k.paper), sea = k.place === B.PLACES.length, known = B.known(saved), next = B.nextPaper(saved), slips = M.missedLetters(r.run), n = k.flowers; r.ended = performance.now(); g.keep(r, [], false); $('carton').innerHTML = ''; $('carton').classList.remove('risky'); pips = '';
    $('headline').textContent = sea ? 'It reached the sea!' : k.place ? `It came to ${B.placeName(k.place)}!` : 'It got wet in our lane!'; $('gap').textContent = `${p.name}${n ? `, with ${n} ${n === 1 ? 'flower' : 'flowers'} on board` : ''}. ${sea ? boats.sea === 1 ? 'Your first boat on the big water!' : `${B.boats(boats.sea)} of yours reached the sea.` : k.news.record ? 'Farther than ever before!' : 'Now it floats on the pond at home.'}`; $('order').innerHTML = '';
    $('bill').innerHTML = B.PLACES.map((q, i) => i > k.place ? '' : `<li class="${i === k.place ? 'm0' : k.hit[i] ? 'm1' : 'm2'}" style="--d:${250 + i * 110}ms"><span>${SHORT[i]}</span><b>${i === k.place ? 'Too wet' : k.hit[i] ? `${k.hit[i]} ${k.hit[i] > 1 ? 'bumps' : 'bump'}` : 'Dry'}</b></li>`).join(''); $('bill').hidden = false;
    $('r-speed').textContent = n; $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = known;
    $('advice').textContent = [k.news.first && known > 1 ? `A new paper: ${known} of ${B.PAPERS.length}.` : '', !sea && k.slips > 0 ? 'The fewer slips while you fold, the more bumps it stands.' : !sea ? 'The longer word often has the flower. The shorter one is faster.' : sea && boats.sea < 9 ? `${k.news.more && n > 3 ? 'Your most flowers yet! ' : ''}Next time the stream is a little faster.` : k.news.more ? 'Your most flowers yet!' : '', slips.length ? `You slipped on: ${slips.join(', ')}.` : '', `Next time: ${next.name.toLowerCase()}.`].filter(Boolean).join(' '); g.save(); g.finish(r, sea);
  }
  return { begin, spare, tap, slipped, moved, poke, step, world, hud, end, heard };
}
