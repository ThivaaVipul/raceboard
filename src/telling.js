// Power cut night: the current goes, Achchi lights a candle and tells a ghost story, and your letters are her words. Shadows on the wall
// play what she tells. Every slip is a draught that makes the flame duck. Before the worst line the candle goes out by itself, so that one
// you type in the dark. The rules and the stories are in src/stories.js, the shadows in src/shadows.js, the room in src/nightart.js.
import * as T from './stories.js';
import * as S from './shadows.js';
import * as N from './nightart.js';
import * as F from './boatart.js';
import * as M from './model.js';
import { arm, hand } from './kitchenart.js';
import { match } from './workshopart.js';
import { bubble } from './bubble.js';

const rand = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixed = (a, b, k) => a + (b - a) * k, ease = (dt, k) => 1 - Math.exp(-dt * k), soft = k => { const x = clamp(k); return x * x * (3 - 2 * x); }, spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const ACHCHI = N.ACHCHI, NANGI = N.NANGI, CAT = N.CAT, LAST = 5;
const ASKS = [['And then?', 'What was it?', 'Where?'], ['I am not scared!', 'Only a little scared.', 'Then what?'], ['Hold my hand!', 'Is it far away?', 'Go on… no, stop!'], ['Achchi!', 'I hear something!']], DARK = ['Who is there?', 'Achchi? Are you here?', 'What was that?'], LAUGHS = ['Ha ha! Only that!', 'I knew it!', 'Again! Again!'];
const GUSTS = ['Aiyo, the wind!', 'Close that window!', 'Mind the flame!'], OUT = ['Where are the matches?', 'Aiyo, out it goes!'], TALK = ['My Achchi told me this one.', 'It is all true. Nearly.', 'Sit closer, both of you.', 'No television, so listen!'], AFTER = ['Good night, sleep well!', 'Another one tomorrow.'];
const POSE = { rest: [[-42, 57], [42, 57]], tell: [[-42, 57], [54, 12]], wide: [[-61, 2], [58, -2]], claw: [[-37, -30], [37, -30]], shh: [[-42, 57], [9, 2]], belly: [[-13, 41], [14, 39]], match: [[-42, 57], [80, 24]], ear: [[-42, 57], [30, -14]] };
const hugs = y => { const l = clamp(12 + Math.abs(y - 4) * 0.7, 19, 36); return { ...F.SLEEVE, a: l + 1, b: l, out: 2 }; };   // her arms around the pillow. In front of her they look shorter
const NOISE = { white: ['tap', 'tap', 'tap'], knocks: ['knock', 'KNOCK', 'KNOCK!'], cart: ['zzz', 'Zzz', 'ZZZ'], lady: ['shhh', 'swish', 'psst'], well: ['hello', 'hello', 'hello'], eyes: ['ffff', 'huff', 'PUFF'], head: ['good', 'evening', 'hm hm'], train: ['♪', '♫', '♪'] };   // what you hear in the dark, for whoever plays without sound
const PLAY = [['tell', 'rest'], ['wide', 'tell'], ['tell', 'wide'], ['claw', 'shh'], ['claw', 'claw'], ['shh', 'tell']];   // what her hands do in every line, one word this and one word that

export function createTelling(g) {
  const { saved, scene, sounds, news, $ } = g; let wall = null, before = null, sleeves = {}, told = '';
  function begin(id) {
    g.wake(); const story = T.nextStory(saved, id), steps = T.plan(story.id), used = steps.map(s => s.text);
    g.launch({ text: used.join(''), color: saved.color, rivals: [], phase: 'go', news: saved.stories.told ? `Tonight: ${story.name}.` : 'Type, and Achchi tells the story.',
      story: { id: story.id, name: story.name, steps, used, n: 0, time: 0, beat: 9, idle: 9, hits: 0, notes: 0, words: 0, slips: 0, bulb: 1, intro: 0, lit: false, fire: 1, lum: 0, out: 0, dark: 0, light: 0, show: -1, su: 0, held: 0, swap: 1, jolt: 0, lean: 0, fear: 0, hide: 0, pillow: 34, L: [...POSE.rest[0]], R: [...POSE.rest[1]], mood: '', moodFor: 0, blink: 2, nink: 3, word: null, smoke: [], echo: [], cat: 0, owl: 0, over: 0, did: new Set() } });
    const k = g.race().story; if (scene.calm) { k.intro = 3; k.bulb = 0; }
    $('type').ariaDescription = used.join('. ');
  }
  const line = k => k.steps[k.n];
  const say = (k, text, who = 'achchi', long = 1.7) => { k.word = { text, who, t: 0, long }; }, feel = (k, mood, s = 1.2) => { k.mood = mood; k.moodFor = s; }, onceOnly = (k, name, go) => { if (!k.did.has(name)) { k.did.add(name); go(); } };

  // ---- typing
  const spare = r => { const i = r.run.i; return i > 0 && r.story.steps.some(s => s.from === i); };   // a space at the end of a line is a habit, not a slip
  function slipped(r) {
    const k = r.story, hard = r.slips > 1; if (!hard) k.slips++; k.jolt = hard ? Math.max(k.jolt, 0.6) : 1; k.lean = Math.random() < 0.5 ? -1 : 1; if (hard) return;
    if (!k.lit || k.dark || k.out) { if (k.dark) { sounds.tale('low'); k.cat = 1; } return; }
    k.fire = T.blown(k.fire); if (k.fire < T.LOW) { putOut(k); k.out = 0.001; k.since = 0; say(k, one(OUT)); feel(k, 'spooky', 1.4); return; }
    sounds.puff(0.7); if (k.time - (k.told ?? -9) > 4) { k.told = k.time; say(k, one(GUSTS), Math.random() < 0.5 ? 'achchi' : 'nangi', 1.4); }
  }
  function putOut(k) { sounds.puff(); k.smoke.push({ t: 0, turn: rand(0, 6) }); k.cat = 1; }
  function moved(r) { // called for every right letter
    const k = r.story, i = r.run.i, s = line(k), w = s.words.findIndex(w => i - 1 >= w.from && i <= w.to); k.beat = k.idle = 0; k.hits++; k.since = (k.since || 0) + 1; if (k.lit && !k.out && !k.dark) k.fire = T.fed(k.fire);
    if (w >= 0 && i - 1 === s.words[w].from) { k.words++; if (k.dark) { const n = k.echo.length; k.echo.push({ text: NOISE[k.id][Math.min(2, n)], x: [-20, 96, 26, 130, 60][n % 5], y: [-178, -196, -226, -160, -150][n % 5], t: 0, turn: rand(-0.14, 0.14) }); } sounds.tale(S.CUES[k.id][k.n]?.[w]); } if (w >= 0 && i === s.words[w].to) k.n === LAST ? sounds.chime(k.notes++, 0.9) : sounds.tick(k.notes++);
    if (i >= s.to) ended(r);
  }
  function ended(r) {
    const k = r.story; if (k.n === LAST) return finale(r); if (k.n === T.DARK) k.light = 0.001; else if (k.n === 0 || Math.random() < 0.8) k.ask = { n: k.n, in: 0.35 };
    k.n++; k.held = 0; $('say').textContent = `Line ${k.n} of 6 is told.`;
  }
  function finale(r) { const k = r.story; r.phase = 'end'; k.mark = T.markOf(k.slips); k.over = 0.001; r.run.time = r.clock; k.ask = null; $('type').blur(); g.hush(); }
  function poke(px, py) { // tap Achchi, Nangi, the cat, the candle, or the wall, for a shadow made with two hands
    const r = g.race(), k = r.story, x = (px - scene.W / 2) / scene.s, y = (py - scene.H) / scene.s; if (k.time - (k.poked ?? -9) < 0.25) return; k.poked = k.time; const near = (p, w, up, low) => Math.abs(x - p[0]) < w && y < low && y > up;
    if (near(CAT, 32, -46, -4)) { sounds.meow(0.2); k.cat = 1; } else if (near(NANGI, 42, -122, -4)) { k.hide = 1; sounds.join(); say(k, one(k.over ? ['Again! Again!', 'I was not scared!'] : ['I am not here!', 'Do not look at me!', 'You are the ghost!']), 'nangi', 1.4); } else if (near(N.STOOL, 20, -116, -40)) { if (k.lit && !k.out && !k.dark && !k.over) { k.jolt = 1; k.lean = x > N.STOOL[0] ? -1 : 1; sounds.puff(0.5); } }
    else if (near([ACHCHI[0], 0], 46, -176, -4)) { sounds.join(); say(k, one(k.over ? AFTER : k.dark ? ['I am here. Go on!'] : TALK)); feel(k, 'smile', 1.6); } else if (k.lit && !k.dark && !k.out && !k.over && y < -108) { const st = stage(), i = ((k.hand?.i ?? -1) + 1) % 3; k.hand = { i, x: clamp((x - st.x) / st.z, -96, 96), y: clamp((y - st.y) / st.z, -84, -40), t: 0 }; [() => sounds.rustle(), () => sounds.bark(true, 0.4), () => sounds.pop()][i](); }
  }

  // ---- one moment of it all
  function step(r, dt) {
    const k = r.story, still = scene.calm; k.time += dt; k.beat += dt; k.idle += dt; if (r.phase !== 'end') r.clock += dt; else k.over += dt;
    // the current goes, a match, the candle
    if (!k.lit) { k.intro += dt * (r.run.i ? 2.4 : 1); const t = k.intro; if (t >= 0.8 && t < 1.35) { k.bulb = Math.sin(t * 46) > -0.1 ? 0.95 : 0.3; if (Math.sin(t * 46) > 0.9) sounds.hum(); } if (t >= 1.35) { k.bulb = 0; onceOnly(k, 'cut', () => { if (!still) sounds.cut(); k.cat = 1; say(k, 'Aiyo, the current is gone!', 'achchi', 1.7); }); } if (t >= 2.5) onceOnly(k, 'strike', () => { sounds.strike(); sparks(); }); if (t >= 2.95) { k.lit = true; k.bulb = 0; } }
    if (k.out) { k.out += dt; if (k.out > 1.25 || k.since > 4) onceOnly(k, `again ${k.slips}`, () => { k.out = Math.max(k.out, 1.25); sounds.strike(); sparks(); }); if (k.out > 1.25 && (k.out > 1.6)) { k.out = 0; k.fire = 0.75; } }
    // the scenes on the wall follow the letters, but every one is seen to its end, unless you are far ahead
    const s = line(k), into = r.run.i - s.from; if (k.lit && !k.dark && k.show < k.n) { if (k.show < 0) turn(k, Math.min(k.n, T.DARK - 1)); else { if (k.su > 0.985) k.held += dt; if (k.held > (k.show === T.DARK - 1 ? 1.1 : 0.75) || into >= 4) k.n === T.DARK ? goDark(k) : turn(k, k.n); } }
    const to = k.show < 0 ? 0 : k.show < k.n || k.over ? 1 : clamp(into / (s.to - s.from)); k.su = still ? to : Math.min(to, k.su + Math.max((to - k.su) * ease(dt, 7), to > k.su ? dt * 0.25 : 0)); k.swap = still ? 1 : Math.min(1, k.swap + dt / 0.45);
    if (k.light) { k.light += dt; onceOnly(k, 'last', () => { sounds.strike(); sparks(); }); if (k.light > (still ? 0.05 : 0.4)) { k.light = 0; k.dark = 0; k.fire = 1; k.owl = 1; k.cat = 0; turn(k, LAST); } }
    if (k.dark) { k.dark += dt; if (k.dark > 0.7 && k.time - (k.heart ?? -9) > mixed(0.95, 0.6, clamp(into / 20))) { k.heart = k.time; sounds.heart(0.5 + 0.5 * clamp(into / 14)); } if (k.dark > 0.55) onceOnly(k, 'who', () => { if (!k.word) say(k, one(DARK), 'nangi', 1.5); }); }
    if (k.ask && (k.ask.in -= dt) <= 0) { if (!k.word && !k.dark && k.lit) say(k, one(ASKS[k.ask.n] || ASKS[0]), 'nangi', 1.4); k.ask = null; }
    if (k.over) after(r, k);
    // the light
    const burns = k.lit && !k.out && !k.dark && !k.blown, lum = burns ? 0.42 + 0.58 * k.fire : 0; k.lum += (lum - k.lum) * (still ? 1 : ease(dt, lum > k.lum ? 7 : 11)); k.jolt = Math.max(0, k.jolt - dt * 1.5); for (const w of k.smoke) w.t += dt; k.smoke = k.smoke.filter(w => w.t < 2); for (const e of k.echo) e.t += dt;
    if ((k.moodFor -= dt) <= 0) k.mood = ''; if ((k.blink -= dt) < -0.13) k.blink = rand(1.8, 4.6); if ((k.nink -= dt) < -0.12) k.nink = rand(1.5, 4); if (k.word && (k.word.t += dt) > k.word.long) k.word = null; if (k.hand && (k.hand.t += dt) > 2.6) k.hand = null; k.hide = Math.max(0, k.hide - dt * 0.7); k.cat = Math.max(0, k.cat - dt * (k.dark ? 0 : 0.7));
    // how frightened Nangi is, and what the hands of Achchi do
    const funny = k.show === LAST && k.su > 0.5, fear = k.over || funny ? 0 : k.dark || k.show === LAST ? 1 : k.show < 0 ? 0 : [0.12, 0.35, 0.6, 0.85][k.show]; k.funny = funny; k.fear += (Math.max(fear, soft(k.hide * 2), k.jolt > 0.5 && !k.over ? 0.6 : 0) - k.fear) * (still ? 1 : ease(dt, 6)); k.pillow = mixed(34, 0, soft(k.fear * 1.15));
    const name = k.over ? 'belly' : !k.lit && k.intro > 2.2 || k.out > 0.9 ? 'match' : !k.lit ? 'rest' : k.hand ? 'wide' : funny ? ['belly', 'wide'][k.words % 2] : k.idle > 4 && !k.dark ? 'ear' : k.show < 0 ? 'rest' : PLAY[k.show][k.words % 2], p = POSE[name], e = still ? 1 : ease(dt, 8), wave = still ? 0 : Math.sin(k.time * 3.4); k.pose = name;
    for (const i of [0, 1]) { const free = name !== 'rest' && name !== 'belly' && !(i === 0 && p[0] === POSE.rest[0]) && p[0][1] !== 57; k.L[i] += (p[0][i] + (free ? wave * (i ? 2.4 : 1.2) : 0) - k.L[i]) * e; k.R[i] += (p[1][i] + (name === 'rest' || name === 'match' ? 0 : wave * (i ? -2.2 : 1) * (name === 'shh' || name === 'ear' ? 0.3 : 1)) - k.R[i]) * e; }
  }
  function turn(k, n) { if (wall && k.show >= 0 && k.show !== T.DARK) { before ||= document.createElement('canvas'); before.width = wall.width; before.height = wall.height; before.getContext('2d').drawImage(wall, 0, 0); k.swap = 0; } k.show = n; k.su = 0; k.held = 0; k.at = k.time; }
  function goDark(k) { k.dark = 0.001; k.show = T.DARK; k.su = 0; k.hand = null; k.word = null; putOut(k); }
  function after(r, k) { // they laugh, the current comes back, and Nangi may blow out the candle
    const t = k.over; onceOnly(k, 'laugh', () => { sounds.glow(); say(k, one(LAUGHS), 'nangi', 1.6); }); if (t > 1.5 && t < 1.9) { k.bulb = Math.sin(t * 50) > 0 ? 0.9 : 0.15; onceOnly(k, 'flick', () => sounds.hum()); } if (t >= 1.9) onceOnly(k, 'on', () => { k.bulb = 1; sounds.hum(); sounds.hooray(0.55); say(k, 'The current came!', 'nangi', 1.5); if (k.mark === 2) scene.confetti(); });
    if (t > 3) onceOnly(k, 'blow', () => { k.blown = true; sounds.puff(0.9); k.smoke.push({ t: 0, turn: 2 }); }); if (t > 3.5) onceOnly(k, 'said', () => { say(k, T.verdict(k.mark), 'achchi', 2.4); if (k.mark === 2) sounds.win(); }); if (t > 5.6) onceOnly(k, 'end', () => end(r));
  }
  const spot = () => { const k = g.race().story; return N.flameAt(burnt(k)); }, burnt = k => k.show < 0 ? 0 : clamp((Math.min(k.show, LAST) + k.su) / 6);
  const sparks = () => { if (scene.calm) return; const s = scene.s, [x, y] = spot(); for (let i = 0; i < 10; i++) { const a = rand(0, 6.3), v = rand(20, 80); scene.bits.push({ hot: true, x: scene.W / 2 + x * s, y: scene.H + y * s, floor: scene.H + N.STOOL[1] * s, vx: Math.cos(a) * v * s, vy: (Math.sin(a) * v - 26) * s, g: 90 * s, r: rand(0.7, 1.6) * s, life: rand(0.25, 0.7), max: 0.7, color: one(['#fff6d8', '#ffcf4a', '#ff9a2e']) }); } };

  // ---- how it looks
  // Where the shadows fall: between Achchi and the edge, over the heads of the others
  function stage() { const w = scene.W / scene.s, h = scene.H / scene.s, room = h - 62 - 112, z = Math.min(1.24, Math.min(262, w / 2 + 62) / 268, room / S.STAGE[1]); return { x: Math.max(68, -64 + S.STAGE[0] * z / 2), y: -112 - Math.min(room - S.STAGE[1] * z, 60) * 0.75, z }; }
  function paint(k, z) { // the shadows of this moment, on a small sheet of their own: laid on the wall it is a little out of focus, as shadows are
    const f = S.SCENES[k.id][k.show], q = Math.min(1.7, scene.s * scene.d * z), w = Math.ceil(286 * q), h = Math.ceil(150 * q); wall ||= document.createElement('canvas'); if (wall.width !== w || wall.height !== h) { wall.width = w; wall.height = h; } const o = wall.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, w, h); o.setTransform(q, 0, 0, q, 143 * q, 142 * q); o.fillStyle = o.strokeStyle = S.INK; o.setLineDash([]);
    if (f) { o.save(); if (k.hand) o.globalAlpha *= 1 - 0.88 * clamp(k.hand.t * 5) * clamp((2.6 - k.hand.t) * 5); f(o, k.su, scene.calm ? 1.2 : k.time, scene.calm ? 0 : Math.exp(-k.beat * 7)); o.restore(); } if (k.hand) { o.save(); o.translate(k.hand.x, k.hand.y); const z2 = 1.5 * spring(k.hand.t / 0.35) * clamp((2.6 - k.hand.t) * 5); o.scale(z2, z2); S.HANDS[k.hand.i](o, scene.calm ? 0.4 : k.hand.t); o.restore(); }
    o.globalCompositeOperation = 'destination-in'; for (const [x1, y1, a, b] of [[286, 0, 0.07, 0.93], [0, 150, 0.05, 0.94]]) { const m = o.createLinearGradient(-143, -142, -143 + x1, -142 + y1); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(a, '#000'); m.addColorStop(b, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = m; o.fillRect(-143, -142, 286, 150); } o.globalCompositeOperation = 'source-over';
  }
  const pic = (name, w, h, draw, mode = false) => scene.stamp(`n ${name}`, w, h, draw, mode);
  const glow = () => pic('glow', 120, 120, o => { const v = o.createRadialGradient(60, 60, 0, 60, 60, 60); v.addColorStop(0, 'rgba(255,196,96,.85)'); v.addColorStop(0.3, 'rgba(255,160,70,.32)'); v.addColorStop(1, 'rgba(255,130,50,0)'); o.fillStyle = v; o.fillRect(0, 0, 120, 120); });
  function flame(c, t, big, lean) { const w = scene.calm ? 0 : Math.sin(t * 9) * 0.7 + Math.sin(t * 23) * 0.4, h = 19 * big; c.save(); c.transform(1, 0, lean + w * 0.05, 1, 0, 0); for (const [color, k, y] of [['rgba(255,120,30,.9)', 1, 0], ['#ffc53a', 0.74, 0.4], ['#fff6cf', 0.46, 0.8]]) { c.fillStyle = color; c.beginPath(); c.moveTo(0, -h * k - w); c.bezierCurveTo(4.8 * k * big + 0.8, -h * k * 0.46, 5 * k * big + 0.8, y + 0.6, 0, y + 1.4); c.bezierCurveTo(-5 * k * big - 0.8, y + 0.6, -4.8 * k * big - 0.8, -h * k * 0.46, 0, -h * k - w); c.fill(); } c.fillStyle = 'rgba(70,130,255,.55)'; c.beginPath(); c.ellipse(0, 0.6, 1.8, 1.7, 0, 0, 7); c.fill(); c.restore(); }
  function world() {
    const r = g.race(); if (!r?.story) return; const k = r.story, { c, s, d, W, H } = scene, w = W / s, h = H / s, still = scene.calm, t = still ? 0 : k.time, bulb = k.bulb > 0, lamp = bulb ? 'b' : 'c', mode = bulb ? 'lit' : false, from = N.flameAt(0.4), [fx, fy] = spot();
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const X = x => W / 2 + x * s, Y = y => H + y * s, put = (o, x, y) => scene.lay(o, X(x), Y(y)), at = (x, y, draw, turn = 0, size = 1) => { c.save(); c.translate(X(x), Y(y)); c.scale(s * size, s * size); if (turn) c.rotate(turn); draw(c); c.restore(); };
    // a figure as it looks by the bulb or by the candle. x, y: where it stands, so that the light comes from the right side
    const fig = (name, fw, fh, x, y, draw) => pic(`${lamp} ${name}`, fw, fh, o => { o.save(); draw(o); o.restore(); if (!bulb) N.candle(o, from[0] - x, from[1] - y, fw, fh, true); }, mode), shine = (x, y, rad, a) => { if (a <= 0.01) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.drawImage(glow(), X(x) - rad * s, Y(y) - rad * s, rad * 2 * s, rad * 2 * s); c.restore(); }, st = stage(), pane = N.PANE(h), flick = still ? 0 : Math.sin(t * 11) * 0.5 + Math.sin(t * 27) * 0.3 + Math.sin(t * 5.3) * 0.4;
    scene.lay(pic(`room ${lamp}`, w + 1, h + 1, o => { o.save(); N.room(o, w + 1, h + 1); o.restore(); o.save(); o.translate(w / 2 + pane[0] - 8, h + pane[1] - 8); N.window_(o, bulb); o.restore(); if (bulb) { const [bx, by] = N.BULB(h), v = o.createRadialGradient(w / 2 + bx, h + by, 10, w / 2 + bx, h + by, 420); v.addColorStop(0, 'rgba(255,240,190,.4)'); v.addColorStop(0.4, 'rgba(255,214,140,.06)'); v.addColorStop(1, 'rgba(50,20,60,.4)'); o.fillStyle = v; o.fillRect(0, 0, w + 1, h + 1); }
      else { N.candle(o, w / 2 + from[0], h + from[1], w, h); o.save(); o.globalCompositeOperation = 'soft-light'; o.translate(w / 2 + st.x, h + st.y - 64 * st.z); o.scale(1.35, 0.86); const v = o.createRadialGradient(0, 0, 20, 0, 0, 130 * st.z); v.addColorStop(0, 'rgba(255,226,160,.85)'); v.addColorStop(0.6, 'rgba(255,214,140,.55)'); v.addColorStop(1, 'rgba(255,200,120,0)'); o.fillStyle = v; o.fillRect(-200, -200, 400, 400); o.restore(); } }, 'solid'), 0, 0);
    if (k.owl) at(pane[0] + 25, pane[1] + pane[3] - 6, o => o.drawImage(pic(`owl ${lamp} ${k.time % 3.1 < 0.14 && !still}`, 34, 40, e => { e.translate(17, 31); N.owl(e, k.time % 3.1 < 0.14 && !still); if (!bulb) { e.setTransform(1, 0, 0, 1, 0, 0); } }), -17, -31, 34, 40), 0, 0.92);
    // the shadows on the wall. They shake when the flame does
    if (!bulb && k.lum > 0.03 && k.show >= 0) { paint(k, st.z); const j = still ? 0 : k.jolt, z = st.z * (1 + flick * 0.006 + (1 - k.fire) * 0.05 + j * 0.03), cast = (o, a, grow = 1) => { if (a <= 0) return; c.save(); c.translate(X(st.x + flick * 0.7 + j * Math.sin(k.time * 31) * 5), Y(st.y)); c.transform(1, 0, j * Math.sin(k.time * 17) * 0.12 + flick * 0.004, 1, 0, 0); c.scale(s * z * grow, s * z * grow); c.globalAlpha = a; c.drawImage(o, -143, -142, 286, 150); c.restore(); }; const v = soft(k.swap); if (v < 1 && before) cast(before, 0.86 * (1 - v)); cast(wall, 0.86 * v, 1 + (1 - v) * 0.07); }
    // the bulb, which can do nothing now
    { const [bx, by] = N.BULB(h), o = pic(`bulb ${k.bulb > 0.6}`, 40, 40, e => N.bulb(e, k.bulb > 0.6)); at(bx, by - 14, e => { if (!bulb) e.globalAlpha = 0.75; e.drawImage(o, -20, 0, 40, 40); }, still ? 0 : Math.sin(k.time * 1.3) * 0.03); if (k.bulb > 0.6) shine(bx, by + 12, 60, 0.8 * k.bulb); }
    // Achchi in her chair
    const [ax, ay] = ACHCHI, breath = still ? 0 : Math.sin(k.time * 1.7) * 0.6, laugh = k.over > 0 && k.over < 2 || k.funny, ha = laugh && !still ? Math.abs(Math.sin(k.time * 11)) * 1.8 : 0, mood = k.mood === 'spooky' ? 2 : k.mood === 'smile' ? 3 : laugh ? 1 : k.over ? 3 : k.show === 3 || k.show === LAST ? 2 : k.show === 2 ? k.words % 2 * 2 : k.show < 0 ? 3 : 0, talk = laugh || k.over ? 0 : k.beat < 0.09 ? 2 : k.beat < 0.2 ? 1 : 0, look = k.over || k.idle > 4 ? 1 : [0.5, 1, 0, 1][k.words % 4] || 0, close = mood === 2 ? 5 : 0;
    put(fig('chair', 120, 160, ax - 60, ay - 44, N.chair), ax - 60, ay - 44); put(fig('body', 110, 130, ax - 55, ay - 12, N.body), ax - 55, ay - 12 + breath - ha * 0.4); put(fig('rests', 110, 90, ax - 55, ay + 30, N.armrests), ax - 55, ay + 30);
    { const o = fig(`head ${mood} ${look} ${k.blink < 0} ${talk}`, 72, 66, ax - 36, ay - 56, e => N.head(e, mood, look, k.blink < 0, talk)); at(ax + close, ay - 8 + breath * 1.2 - ha + close * 0.4, e => e.drawImage(o, -36, -48, 72, 66), still ? 0 : k.pose === 'ear' ? -0.1 : Math.sin(k.time * 1.9) * 0.035 + close * 0.012); }
    limbs('achchi', ax - 74, ay - 48, 180, 120, o => { o.translate(74, 48); for (const [side, h2, open] of [[-1, k.L, k.pose === 'wide' || k.pose === 'claw'], [1, k.R, !['rest', 'belly', 'match', 'shh'].includes(k.pose)]]) { const [p, a] = arm(o, side, [side * 22, 14 + breath], h2, N.SLEEVE); if (k.pose === 'claw') claw(o, p, side); else { hand(o, p, a, open); if (side > 0 && k.pose === 'shh') { o.strokeStyle = '#8a5638'; o.lineWidth = 3.4; o.lineCap = 'round'; o.beginPath(); o.moveTo(p[0] - 1, p[1] - 3); o.lineTo(p[0] - 3, p[1] - 13); o.stroke(); } } } }, bulb, 1, put);
    // the stool with the candle, the cat and Nangi
    const u = burnt(k), long = N.WAX[0] + (N.WAX[1] - N.WAX[0]) * u, [sx, sy] = N.STOOL; put(fig('stool', 64, 62, sx - 32, sy - 10, o => { o.translate(32, 10); N.stool(o); }), sx - 32, sy - 10); at(sx, sy - 1, o => o.drawImage(fig(`wax ${Math.round(long)}`, 24, 46, sx - 12, sy - 42, e => { e.translate(12, 42); N.wax(e, Math.round(long)); }), -12, -42, 24, 46));
    { const up = Math.round(clamp(k.cat * 1.6) * 3) / 3, tail = still ? 0 : Math.round(Math.sin(k.time * (up ? 5 : 1.4)) * 2) / 2, shut = !up && k.lum > 0.5 && k.fear < 0.5 && Math.sin(k.time * 0.4) > -0.3; put(fig(`cat ${up} ${tail} ${shut}`, 80, 66, CAT[0] - 40, CAT[1] - 60, o => { o.translate(3, 10); N.cat(o, { tail, up, shut }); }), CAT[0] - 40, CAT[1] - 60); }
    const [nx0, ny] = NANGI, nx = nx0 + (still ? 0 : Math.sin(k.time * 43) * k.fear * k.fear * 0.7), nod = still ? 0 : laugh || k.over ? Math.abs(Math.sin(k.time * 9)) * (k.over < 2.6 ? 2.4 : 0.6) : Math.sin(k.time * 2) * 0.5, nm = k.over > 2.9 && k.over < 3.4 ? 0 : laugh || k.over ? 1 : k.fear > 0.3 ? 2 : 0, nl = k.over > 2.7 && k.over < 3.6 ? -1 : k.show >= 0 && k.words % 3 ? 0 : -1, low = k.fear * 7; put(fig('nangi', 110, 66, nx0 - 55, ny - 10, N.sitting), nx - 55, ny - 10);
    { const o = fig(`nhead ${nm} ${nl} ${k.nink < 0}`, 76, 66, nx0 - 38, ny - 54, e => F.head(e, nm, nl, k.nink < 0)); at(nx, ny - 8 + low - nod, e => e.drawImage(o, -38, -46, 76, 66), still ? 0 : Math.sin(k.time * 2.3) * 0.04); }
    const py = ny + k.pillow + low * 0.6 - nod * 0.3; at(nx, py, o => o.drawImage(fig('pillow', 58, 40, nx0 - 29, ny - 10, N.pillow), -29, -20, 58, 40), still ? 0 : Math.sin(k.time * 2) * 0.03); limbs('nangi', nx0 - 50, ny - 34, 100, 84, o => { o.translate(50 + nx - nx0, 34); for (const side of [-1, 1]) { const [p, a] = arm(o, side, [side * 15, 9], [side * 23, k.pillow + low * 0.6 + 5], hugs(k.pillow + low * 0.6)); hand(o, p, a, false); } }, bulb, -1, put);
    // the dark. It has a hole around the flame, as wide as the flame is high
    const gone = bulb ? (1 - k.bulb) * 0.75 : 1 - k.lum; if (gone > 0.012) { if (bulb || k.lum < 0.04) c.fillStyle = `rgba(5,3,17,${0.955 * gone})`; else { const v = c.createRadialGradient(X(fx), Y(fy), 0, X(fx), Y(fy), (90 + 300 * k.lum) * s); v.addColorStop(0, `rgba(5,3,17,${0.3 * gone})`); v.addColorStop(1, `rgba(5,3,17,${Math.min(0.95, 1.25 * gone)})`); c.fillStyle = v; } c.fillRect(0, 0, W, H); }
    if (k.lit && !k.out && !k.dark && !k.blown) { const big = clamp(0.35 + 0.65 * k.fire) * clamp(k.lum * 2.5) * (1 + flick * 0.04), v = k.lean * k.jolt * 0.9; at(fx, fy + 1, o => flame(o, k.time, big, v)); if (!bulb) shine(fx, fy - 8, 66 * (1 + flick * 0.03), 0.72 * k.lum); }
    if (!k.lit && k.intro > 2.45 || k.out > 1.25 || k.light > 0.02) { at(fx + 5, fy + 13, o => match(o, k.time, 1, still)); shine(fx + 12, fy - 5, 52, 0.7); }
    for (const v of k.smoke) { const a = Math.min(1, v.t * 5) * clamp(1 - v.t / 2); at(fx, fy - 2 - v.t * 8, o => { o.strokeStyle = `rgba(200,190,215,${0.5 * a})`; o.lineCap = 'round'; o.lineWidth = 1.4 + v.t * 2.2; o.beginPath(); o.moveTo(0, 0); for (let i = 1; i < 9; i++) o.lineTo(Math.sin(i * 0.8 + v.turn + v.t * 3) * i * 0.9, -i * (3 + v.t * 4)); o.stroke(); }); }
    if (!bulb) watching(k, at, pane);
    if (k.word) { const a = k.word.who === 'achchi', x = a ? ax + 4 : nx, top = a ? ay - 50 : ny - 42 + low; bubble(scene, k.word.text, still ? 1 : spring(Math.min(1, k.word.t / 0.28)) * Math.min(1, (k.word.long - k.word.t) * 6), X(x), Y(top), Y(top + 36), 1, a); }
  }
  // All that can be seen when there is no light: eyes. Achchi, Nangi, the cat, and one pair more
  function watching(k, at, pane) {
    const a = clamp((0.4 - k.lum) * 4); if (a <= 0) return; const t = k.time, s = k.steps[T.DARK], u = k.dark ? clamp((g.race().run.i - s.from) / (s.to - s.from)) : 0, still = scene.calm, look = still ? 0 : Math.sin(t * 1.3); scene.c.globalAlpha = a;
    at(ACHCHI[0], ACHCHI[1] - 20, o => N.eyes(o, 3.6, 6.2, '#fffaf0', { look: k.dark ? look : 1, shut: k.blink < 0 })); at(NANGI[0] + (still ? 0 : Math.sin(t * 43) * 0.7), NANGI[1] - 13, o => N.eyes(o, 4.8, 7, '#fffaf0', { look: k.dark ? u > 0.4 ? -1 : -look : -1, shut: k.nink < 0, small: 0.34 })); at(CAT[0] - 16, CAT[1] - 26, o => N.eyes(o, 3.2, 5.2, '#c9f06a', { look: u > 0.4 ? -1 : 0, slit: 1 }));
    for (const e of k.echo) { const v = clamp(1 - e.t / 1.7) * Math.min(1, e.t * 9), y = Math.max(-scene.H / scene.s + 82, e.y - e.t * 7); if (v > 0) at(e.x, y, o => { o.globalAlpha = a * v; o.scale(0.7 + 0.5 * spring(e.t * 4), 0.7 + 0.5 * spring(e.t * 4)); o.font = '800 24px "Baloo Thambi 2", sans-serif'; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#b9a8ef'; o.fillText(e.text, 0, 0); }, e.turn + (still ? 0 : Math.sin(e.t * 26) * 0.05 * v)); }
    const open = clamp((u - 0.3) * 4); if (open > 0) at(pane[0] + 25, pane[1] + pane[3] - 24, o => { o.scale(1, still ? 1 : t % 2.3 < 0.12 ? 0.1 : spring(open)); N.eyes(o, 7.2, 9, '#ffd23c', { look: still ? 0 : Math.sin(t * 0.9) * 0.8 }); }); scene.c.globalAlpha = 1;
  }
  function claw(c, [x, y], side) { c.fillStyle = '#a06a48'; c.beginPath(); c.arc(x, y, 5.6, 0, 7); c.fill(); c.strokeStyle = '#a06a48'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = side * (-0.9 + i * 0.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 9, y - Math.cos(a) * 9); c.lineTo(x + Math.sin(a) * 11 - side * 3.4, y - Math.cos(a) * 9 - 0.6 + 3.6); c.stroke(); } }
  // Arms move freely, so they are drawn anew at every moment and then get the colour of the light. side: 1 when the flame is on the right
  function limbs(name, x, y, w, h, draw, bulb, side, put) { const q = scene.s * scene.d, cv = sleeves[name] ||= document.createElement('canvas'), W = Math.ceil(w * q), H = Math.ceil(h * q); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const o = cv.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.scale(q, q); o.save(); draw(o); o.restore(); if (!bulb) { o.globalCompositeOperation = 'source-atop'; const v = o.createLinearGradient(side > 0 ? 0 : w, 0, side > 0 ? w : 0, 0); v.addColorStop(0, 'rgba(56,14,34,.62)'); v.addColorStop(0.5, 'rgba(150,54,20,.42)'); v.addColorStop(1, 'rgba(255,140,50,.3)'); o.fillStyle = v; o.fillRect(0, 0, w, h); o.globalCompositeOperation = 'source-over'; } put(cv, x, y); }

  // ---- how far you are: a candle that lies down and burns
  function hud(r) {
    const k = r.story, text = `${k.n + 1}/6`, strip = $('strip'), u = r.run.i / r.run.text.length; if (text !== told || $('place').firstChild.textContent !== text) { $('place').firstChild.textContent = told = text; if (k.n) { const c = $('place').classList; c.remove('up'); void $('place').offsetWidth; c.add('up'); } }
    strip.style.setProperty('--done', `${u * 100}%`); strip.firstChild.style.transform = `translateX(${u * strip.clientWidth}px)`; strip.classList.toggle('off', !!(k.dark || k.out || !k.lit)); if (r.phase === 'go' && r.clock - r.typed > (r.run.i ? 14 : 8) && $('paused').hidden) { r.typed = r.clock; news('No hurry. Type the yellow letter.', 'low'); }
  }
  function end(r) {
    const k = r.story, kept = T.keepStory(saved, k.id, k.mark), slips = M.missedLetters(r.run), known = T.known(saved), next = T.nextStory(saved); r.ended = performance.now(); g.keep(r, [], false);
    $('headline').textContent = T.verdict(k.mark); $('gap').textContent = `“${k.name}”${kept.first ? ', and you told it for the first time' : ''}. ${T.story(k.id).said}`; $('order').innerHTML = ''; $('bill').hidden = true; $('bill').innerHTML = '';
    $('r-speed').textContent = saved.stories.told; $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = known;
    $('advice').textContent = [k.mark === 2 ? 'Not one slip: the flame stood still.' : slips.length ? `You slipped on: ${slips.join(', ')}. Every slip is a draught.` : '', known < T.STORIES.length ? `Next story: ${next.name}.` : kept.first ? 'You know all eight stories now!' : ''].filter(Boolean).join(' '); g.save(); g.finish(r, k.mark === 2);
  }
  return { begin, spare, slipped, moved, poke, step, world, hud, end };
}
