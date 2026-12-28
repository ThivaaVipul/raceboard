// Cook with Amma: you type a recipe, and your letters are her hands. Every letter is a stroke of the knife, a turn of the scraper or a
// drop of lime, and every slip lets the pot smoke a little. The rules are in src/cook.js, the drawings in src/kitchenart.js and src/food.js.
import * as C from './cook.js';
import * as F from './food.js';
import * as A from './kitchenart.js';
import * as M from './model.js';
import { colorsOf } from './places.js';

const { TOP, BOARD, FIRE, PLATE, RIM, SHOULDER } = A, rand = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)], clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mixed = (a, b, k) => a + (b - a) * k, ease = (dt, k) => 1 - Math.exp(-dt * k), soft = k => { const x = clamp(k); return x * x * (3 - 2 * x); }, spring = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const SAUCE = { dhal: '#f0a024', fish: '#a8401c', chicken: '#b05a20', potato: '#f2c33a', pumpkin: '#e88a24', jackfruit: '#5b2a14', prawn: '#ec7d34', milkrice: '#fdf3e0', white: '#f6efe2', red: '#c98a6e', yellow: '#ffcb3d', sambol: '#ef7434', chilli: '#b3202a', green: '#5fa552', cucumber: '#cfe8a6', brinjal: '#8a5a34', papadam: '#f6c766', mango: '#ffc21f', banana: '#ffd84a' };
const SAID = { wash: ['Nice and clean!', 'Clear water. Good!'], chop: ['Quick hands!', 'Nice and even!', 'Mind your fingers!'], scrape: ['So fresh!', 'That is enough!'], pound: ['Strong arms!', 'Good and red!'], squeeze: ['Mmm, sour!', 'Just enough!'], boil: ['Soft and fluffy!', 'Done!'], temper: ['Smell that!', 'Mmm, that smell!'], drop: ['In it goes!', 'Good, good!'], pour: ['Lovely!', 'Not too much!'], stir: ['Slowly, slowly.', 'Getting thick!'], fry: ['Crispy!', 'Like gold!'], serve: ['One more spoon!'], lay: ['So ripe!'] };
const SLIPPED = ['Aiyo, the pot!', 'It is smoking!', 'Watch the fire!', 'Quick, stir it!'];
const SPOT = [[-7, -4], [19, 3], [-26, 4]];   // where each dish goes on the plate

export function createKitchen(g) {
  const { $, saved, scene, sounds, tell, news } = g, half = () => scene.W / scene.s / 2, side = x => clamp(x / half(), -0.7, 0.7);
  let plateCv = null, plateKey = '';

  function begin(id) {
    g.wake(); const m = id ? C.meal(id) : C.nextMeal(saved, scene.feast?.id), steps = C.plan(m), used = C.lines(m);
    steps.forEach((s, i) => { // what stands on the left while she does this, and which chopped things go into the pot with it
      const before = steps[i - 1]; s.stand = { wash: 'basin', chop: 'board', scrape: 'scraper', pound: 'mortar', lay: 'fruit' }[s.kind] || (s.kind === 'squeeze' ? before.kind === 'pound' ? 'mortar' : 'bowl' : before?.stand || 'basin');
      if (s.kind === 'chop') { const mates = steps.filter(x => x.dish === s.dish && x.site === 'pot'); s.goes = steps.indexOf(mates.find(x => x.item === s.item) || mates.find(x => x.kind === 'temper') || null); if (s.goes >= 0) steps[s.goes].also = s.item; }
    });
    g.launch({ text: used.join(''), color: saved.color, rivals: [], phase: 'go', news: !saved.cook.plates ? 'Type, and your letters do the cooking.' : `Today: ${m.name.toLowerCase()}.`,
      cook: { meal: m, steps, used, n: 0, pos: 0, time: 0, beat: 9, idle: 9, ax: BOARD, L: [BOARD - 24, TOP - 26], R: [BOARD + 18, TOP - 14], mood: '', moodFor: 0, blink: 2, look: 0, pot: newPot(false), lid: 0, heat: 1, siz: 0, pouring: 0, smoke: 0, hop: 0, flies: [], puffs: [], pile: { id: '', n: 0 }, stands: { id: '', at: 0, was: '' }, fill: [0, 0, 0], land: [-9, -9, -9], slips: [0, 0, 0], word: null, quiet: 0, cough: -9, turn: 0, wasPos: 0, over: 0, zoom: 0 } });
    const k = g.race().cook; stand(k, steps[0].stand); if (scene.calm) k.zoomed = true; $('type').ariaDescription = used.join('. ');
  }
  const newPot = pan => ({ pan, color: '#caa24a', to: '#caa24a', level: 0, want: 0, items: [], at: 0 });
  function stand(k, id) { if (k.stands.id === id) return; k.stands = { id, at: k.time, was: k.stands.id }; }
  const step_ = k => k.steps[k.n], along = (k, s = step_(k)) => clamp((k.pos - s.from) / (s.to - s.from));
  function wordAt(s, pos) { const i = Math.max(0, s.words.findIndex(w => pos < w.to)), last = pos >= s.to, w = s.words[last ? s.words.length - 1 : i]; return [last ? s.words.length - 1 : i, clamp((pos - w.from) / (w.to - w.from))]; }

  // ---- typing
  const spare = r => { const k = r.cook, i = r.run.i; return i > 0 && k.steps.some(s => s.from === i); };   // a space at the end of a line is a habit, not a slip
  const say = (k, text, mood = 'happy', long = 1.9) => { k.word = { text, t: 0, long }; feel(k, mood, long); }, feel = (k, mood, s = 1.2) => { k.mood = mood; k.moodFor = s; };
  function slipped(r) {
    const k = r.cook, s = step_(k), hard = r.slips > 1; if (!hard) k.slips[s.dish]++; k.smoke = Math.min(1.6, k.smoke + (hard ? 0.35 : 0.8)); k.heat = 2.2; const y = potOn(k) ? rim(k) : TOP - 20; if (!scene.calm) for (let i = 0; i < (hard ? 4 : 9); i++) puff(k, FIRE + rand(-22, 22), y - rand(0, 6), true); else k.haze = 1;
    if (k.time - k.cough > 5) { k.cough = k.time; if (k.pot.level || k.slips[s.dish] > 1) sounds.cough(); say(k, one(SLIPPED), 'worry', 1.6); } else { if (k.mood !== 'worry') k.word = null; feel(k, 'worry', 0.9); }   // no praise with a worried face
  }
  function moved(r) { // called for every right letter
    const k = r.cook, i = r.run.i, s = step_(k); k.beat = k.idle = 0; k.hits = (k.hits || 0) + 1; const word = s.words.findIndex(w => i === w.to); stroke(k, s, word >= 0);
    if (i >= s.to) ended(r, s);
  }
  function stroke(k, s, word) { // one letter: what you hear, and what falls
    const x = side(s.site === 'board' ? BOARD : s.site === 'pot' ? FIRE : PLATE), n = k.hits;
    if (s.kind === 'wash') { sounds.swish(x); if (word && !scene.calm) for (let i = 0; i < 4; i++) fly(k, 'drop', [BOARD + rand(-20, 20), TOP - 24], [BOARD + rand(-52, 52), TOP + 2], rand(14, 26), 0.45); }
    else if (s.kind === 'chop') { sounds.chop(x, word); if (word) { k.pile.n = Math.min(12, (k.pile.id === s.item ? k.pile.n : 0) + 3); k.pile.id = s.item; } }
    else if (s.kind === 'scrape') { sounds.scrape(x, n); if (!scene.calm) fly(k, 'flake', [BOARD + 6, TOP - 34], [BOARD + 6 + rand(-14, 16), TOP - 6], 3, 0.32); }
    else if (s.kind === 'pound') { sounds.pound(x); if (word) { fly(k, 'chilli', [BOARD + 40, TOP - 50], [BOARD, TOP - 28], 18, 0.4); } }
    else if (s.kind === 'squeeze') { sounds.drip(x, n); fly(k, 'juice', [BOARD + 6, TOP - 60], [BOARD + rand(-4, 8), TOP - 27], 0, 0.26); }
    else if (s.kind === 'boil') { k.heat = Math.min(1.9, k.heat + 0.14); sounds.bubble(x, n); if (n % 2) puff(k, FIRE + rand(-34, 34), rim(k) - 4); }
    else if (s.kind === 'temper') { k.siz = Math.min(1, k.siz + 0.3); sounds.spit(x, word ? 1 : 0.4); toss(k, s, n); if (word) { k.siz = 1; puff(k, FIRE + rand(-16, 16), rim(k)); sparks(k); } }
    else if (s.kind === 'drop') { k.siz = Math.min(0.7, k.siz + 0.15); toss(k, s, n); }
    else if (s.kind === 'pour') { k.pouring = 1; if (word) puff(k, FIRE + rand(-16, 16), rim(k)); }
    else if (s.kind === 'stir') { sounds.stir(x, n); if (n % 3 === 0) puff(k, FIRE + rand(-16, 16), rim(k)); }
    else if (s.kind === 'fry') { k.siz = Math.min(1, k.siz + 0.4); sounds.spit(x, word ? 0.9 : 0.35); sparks(k); if (word) { k.pot.items.push({ id: s.item, x: rand(-20, 20), y: rand(-2, 3), born: k.time, turn: rand(-0.4, 0.4) }); if (k.pot.items.length > 5) k.pot.items.shift(); } }
  }
  function toss(k, s, n) { // out of her hand into the pot. What was chopped goes in too
    const also = s.also && n % 2 === 0 && k.pile.n > 0, id = also ? s.also : s.item; if (also) k.pile.n = Math.max(0, k.pile.n - 1); fly(k, id, [FIRE - 8 + rand(-4, 4), rim(k) - 34], [FIRE + rand(-19, 19), rim(k) + 1], 8, 0.34, true);
  }
  const DARK = { spice: '#8a4416', seeds: '#c9932e', garlic: '#d9a53a', leaves: '#d2a036' };
  function arrive(k, s) { // a new step begins
    const pot = k.pot, sauce = SAUCE[s.id]; if (k.steps[k.n - 1].also) k.pile.n = 0; stand(k, s.stand); if (s.site === 'board' && s.kind === 'chop') k.pile = { id: s.item, n: 0 };
    if (s.first && s.dish && k.steps.some(x => x.dish === s.dish && x.site === 'pot')) { k.pot = { ...newPot(k.steps.some(x => x.dish === s.dish && x.kind === 'fry')), at: k.time }; k.was = { ...pot, at: k.time }; k.siz = 0; }
    const p = k.pot; if (s.kind === 'boil') { p.to = '#e6eef0'; p.want = 0.8; p.color = '#e6eef0'; if (!scene.calm) for (let i = 0; i < 9; i++) fly(k, 'rice', [BOARD + 20, TOP - 30], [FIRE + rand(-18, 18), rim(k)], 70 + i * 4, 0.42 + i * 0.03, true); }
    else if (s.kind === 'temper') { p.to = DARK[s.item]; p.color = '#e0ae3a'; p.want = 0.3; k.siz = 0.5; } else if (s.kind === 'drop') { p.to = F.mix(sauce, '#7a3a14', 0.35); p.want = 0.6; } else if (s.kind === 'pour') { p.to = sauce; p.want = 0.95; if (p.items.length > 8) p.items.splice(0, p.items.length - 8); } else if (s.kind === 'stir') { p.to = sauce; } else if (s.kind === 'fry') { p.color = p.to = '#e0a63a'; p.want = 0.75; k.siz = 0.6; } else if (s.site === 'plate' && s.source === 'pot') p.want = p.pan ? 0.6 : 0.4;
  }
  function ended(r, s) {
    const k = r.cook, next = k.steps[k.n + 1]; if (s.site === 'plate') { const clean = !k.slips[s.dish]; k.landing = { dish: s.dish, clean }; $('say').textContent = `The ${k.meal.dishes[s.dish].name} ${/s$/.test(k.meal.dishes[s.dish].name) ? 'are' : 'is'} ready.`; const c = $('place').classList; c.remove('up'); void $('place').offsetWidth; c.add('up'); if (next) say(k, clean ? one(['Perfect!', 'Just right!', 'Like mine!']) : one(['Good. What next?', 'One more ready!', 'Now the next one.']), clean ? 'proud' : 'happy'); }
    else if (Math.random() < 0.62 || !k.said) { k.said = true; say(k, one(SAID[s.kind]), 'happy', 1.5); }
    if (next) { k.n++; arrive(k, next); return; } finale(r);
  }
  function finale(r) {
    const k = r.cook, marks = C.marksOf(k.steps, r.run.missed.keys()); r.phase = 'end'; k.marks = marks; k.over = 0.001; r.run.time = r.clock; $('type').blur(); g.hush();
    setTimeout(() => { if (g.race() !== r) return; const n = C.perfect(marks); n === 3 ? sounds.win() : sounds.finale(); say(k, C.verdict(marks), n === 3 ? 'proud' : 'happy', 3.4); if (n === 3) scene.confetti(); }, 700);
    setTimeout(() => { if (g.race() === r) end(r); }, 3300);
  }
  function poke(px, py) { // a tap on Amma, the pot or the plate
    const r = g.race(), k = r.cook, x = (px - scene.W / 2) / scene.s, y = (py - scene.H) / scene.s; if (k.time - (k.poked ?? -9) < 0.25) return; k.poked = k.time;
    if (Math.abs(x - k.ax) < 34 && y < TOP) { sounds.join(); say(k, one(k.over ? ['Eat, eat!', 'There is more!'] : ['Type on, I am hungry!', 'Are you hungry?', 'Slowly is fine.', 'My mother cooked it like this.']), 'happy'); } else if (Math.abs(x - FIRE) < 50 && y < TOP + 12) { k.hop = 1; k.heat = 1.8; sounds.bubble(0, 3); for (let i = 0; i < 4; i++) puff(k, FIRE + rand(-24, 24), rim(k)); } else if (Math.abs(x - PLATE) < 54 && y < TOP + 18) sounds.pop(2);
  }

  // ---- small things in the air
  const rim = k => k.pot.pan ? RIM.pan : RIM.pot, potOn = k => k.pot.level > 0.05;
  function fly(k, id, a, b, high, time, pot = false) { if (scene.calm) { if (pot) sink(k, id); return; } if (k.flies.length < 60) k.flies.push({ id, a, b, high, time, t: 0, pot, i: Math.floor(rand(0, 99)), spin: rand(-6, 6) }); }
  function sink(k, id) { const p = k.pot; sounds.plop(side(FIRE)); if (['spice', 'rice'].includes(id)) return; p.items.push({ id, x: rand(-22, 22), y: rand(-2.6, 2.6), born: k.time, turn: rand(-1, 1), i: Math.floor(rand(0, 9)) }); if (p.items.length > 13) p.items.shift(); }
  function puff(k, x, y, dark = false) { if (scene.calm || k.puffs.length > 46) return; k.puffs.push({ x, y, dark, t: 0, life: dark ? rand(1.1, 1.9) : rand(0.9, 1.7), vx: rand(-7, 9), vy: dark ? rand(-58, -34) : rand(-42, -24), r: dark ? rand(9, 15) : rand(6, 11) }); }
  function sparks(k) { if (scene.calm) return; const s = scene.s; for (let i = 0; i < 3; i++) scene.bits.push({ hot: true, x: scene.W / 2 + (FIRE + rand(-20, 20)) * s, y: scene.H + rim(k) * s, floor: scene.H + TOP * s, vx: rand(-60, 60) * s, vy: -rand(60, 150) * s, g: 420 * s, r: rand(0.8, 1.6) * s, life: rand(0.3, 0.6), max: 0.6, color: one(['#fff6d8', '#ffcf4a', '#ffb02e']) }); }

  // ---- one moment of it all
  function step(r, dt) {
    const k = r.cook; k.time += dt; k.beat += dt; k.idle += dt; if (r.phase !== 'end') r.clock += dt; else k.over += dt; const e = scene.calm ? 1 : ease(dt, 15), from = k.pos; k.pos += (r.run.i - k.pos) * e; if (Math.abs(r.run.i - k.pos) < 0.01) k.pos = r.run.i; k.turn += k.pos - from;
    const p = k.pot; p.level += (p.want - p.level) * ease(dt, 1.6); p.color = F.mix(p.color, p.to, Math.max(1 / 90, ease(dt, 1.8))); k.heat += (1 - k.heat) * ease(dt, 0.9); k.siz = Math.max(0, k.siz - dt * 0.42); k.pouring = Math.max(0, k.pouring - dt * 2.6); k.smoke = Math.max(0, k.smoke - dt * 0.55); k.hop = Math.max(0, k.hop - dt * 2.4); if (k.haze) k.haze = Math.max(0, k.haze - dt * 0.7);
    for (const f of k.flies) if ((f.t += dt) >= f.time) { f.gone = true; if (f.pot) sink(k, f.id); } k.flies = k.flies.filter(f => !f.gone); for (const q of k.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy *= Math.exp(-dt * 0.5); } k.puffs = k.puffs.filter(q => q.t < q.life);
    if (p.level > 0.2 && Math.random() < dt * (1.6 + k.siz * 3)) puff(k, FIRE + rand(-22, 22), rim(k) - 2); if (k.over && Math.random() < dt * 5) puff(k, PLATE + rand(-24, 24), TOP - 14); if (k.smoke > 0.5 && Math.random() < dt * 9 * k.smoke) puff(k, FIRE + rand(-20, 20), rim(k), true);
    if ((k.moodFor -= dt) <= 0) k.mood = k.over ? 'happy' : ''; if ((k.blink -= dt) < -0.13) k.blink = rand(1.8, 4.6); if (k.word && (k.word.t += dt) > k.word.long) k.word = null;
    // how full the plate is
    const s = step_(k); for (let d = 0; d < 3; d++) { const q = k.steps.find(x => x.dish === d && x.site === 'plate'), a = s.dish > d || r.phase === 'end' ? 1 : s === q ? filled(k, s) : 0; if (a > k.fill[d] + 0.02 || a === 1 && k.fill[d] < 1) { if (a - k.fill[d] > 0.001 && k.time - k.land[d] > 0.3) { k.land[d] = k.time; sounds.dollop(side(PLATE)); } k.fill[d] = a; } }
    const w = work(k, s), h = scene.calm ? 1 : ease(dt, s.site === 'plate' ? 24 : 17); k.ax += (w.ax - k.ax) * (scene.calm ? 1 : ease(dt, 7)); for (const q of ['L', 'R']) for (const i of [0, 1]) k[q][i] += (w[q][i] - k[q][i]) * h; k.look += (w.look - k.look) * ease(dt, 8); k.lid += ((s.kind === 'boil' ? 1 : 0) - k.lid) * ease(dt, 7); k.zoom += ((k.over > 0.5 ? 1 : 0) - k.zoom) * (scene.calm ? 1 : ease(dt, 2.6)); k.hold = w;
  }
  const trips = s => s.kind === 'lay' ? 1 : s.source === 'pot' ? Math.min(3, s.words.length) : 1;
  function trip(k, s) { const u = along(k, s) * trips(s), n = Math.min(trips(s) - 1, Math.floor(u)); return [n, clamp(u - n)]; }
  const filled = (k, s) => { const [n, f] = trip(k, s); return (n + soft((f - 0.72) / 0.26)) / trips(s); };

  // Where her hands are. Both hold on to what they do; `beat` is the time since the last letter.
  function work(k, s) {
    const hit = scene.calm ? 0 : Math.exp(-k.beat * 13), rest = scene.calm ? 0 : Math.sin(k.time * 1.7) * 0.8, t = k.turn, [n, f] = wordAt(s, k.pos), B = BOARD, X = FIRE, y = rim(k), at = FIRE - 72;
    if (k.over) return { ax: PLATE - 56, L: [PLATE - 60, SHOULDER + 36 + rest], R: [PLATE - 52, SHOULDER + 36 + rest], look: 0.5, palms: true };
    switch (s.kind) {
      case 'wash': return { ax: B, L: [B - 13 + Math.cos(t * 0.8) * 7, TOP - 23 + Math.sin(t * 0.8) * 2.4], R: [B + 13 - Math.cos(t * 0.8) * 7, TOP - 23 - Math.sin(t * 0.8) * 2.4], look: 0, open: true };
      case 'chop': { const w = F.WHOLE[s.item], cut = B + 6 - w.wide / 2 + w.wide * f, lift = 15 * (1 - hit); return { ax: B + 2, L: [cut - 24, TOP - 16 - lift + rest * 0.4], R: [Math.max(cut + 13, B + 6 + w.wide / 2 + 1), TOP - 12], look: 0.1, tool: 'knife', tilt: 0.1 - lift * 0.012, open: true }; }
      case 'scrape': { const [cx, cy] = A.crank(t * 1.5); return { ax: B - 6, L: [B - 8 + cx, TOP + cy], R: [B + 24 - hit * 2, TOP - 38 + hit], look: 0.2, nut: true }; }
      case 'pound': return { ax: B - 4, L: [B - 25, TOP - 26], R: [B + 3, TOP - 72 - 20 * (1 - hit) + rest], look: 0, tool2: 'pestle' };
      case 'squeeze': return { ax: B - 4, L: [B - 32, TOP - 16], R: [B + 8, TOP - 66 + hit * 3 + rest], look: 0.1, tool2: 'lime' };
      case 'boil': return { ax: at - 12, L: [at - 40, TOP - 24 + rest], R: [X - 60 + Math.sin(t * 1.6) * 8, TOP - 16], look: 0.9, tool2: 'fan', tilt: 0.9 + Math.sin(t * 1.6) * 0.45 };
      case 'temper': case 'drop': { const u = Math.sin(t * 1.25); return { ax: at, L: [X - 50, y - 6 + rest], R: [X - 14 + u * 13, y - 30 - Math.abs(u) * 6], look: 0.7, tool: 'dish', color: { leaves: '#3f9a48', garlic: '#f3e7c8', spice: '#a34a18', seeds: '#2b1c22', dhal: '#ff9636', chicken: '#e8a987', prawn: '#ff9a7a' }[s.item] || F.WHOLE[s.item]?.cut[0], open: true }; }
      case 'pour': { const tip = clamp(k.pouring * 1.6); return { ax: at, L: [X - 34, y - 26 - tip * 7 + rest], R: [X - 12, y - 20 - tip * 9], look: 0.7, tool: 'jug', tilt: 0.15 + tip * 0.85, color: s.item === 'milk' ? s.id === 'potato' ? '#ffe27a' : '#fffaf0' : '#b5522a' }; }
      case 'stir': return { ax: at, L: [X - 44, y + 4], R: [X - 4 + Math.cos(t * 0.8) * 15, y - 25 + Math.sin(t * 0.8) * 4], look: 0.7, tool2: 'ladle', tilt: -0.12 };
      case 'fry': return { ax: at, L: [X - 58, y - 4], R: [X - 2 + Math.cos(t * 0.5) * 17, y - 27 + Math.sin(t * 0.5) * 3 + hit * 3], look: 0.7, tool2: 'ladle', tilt: -0.12 };
      default: { // from the pot or the board to the plate
        const [i, u] = trip(k, s), pot = s.source === 'pot', x0 = pot ? X - 4 : B + 4, y0 = pot ? y - 24 : TOP - 58, [dx, dy] = SPOT[s.dish], x1 = PLATE + dx + 7, y1 = TOP - 50 + dy, back = i ? 1 - soft(u / 0.2) : 0, dip = u > 0.12 && u < 0.36 ? Math.sin((u - 0.12) / 0.24 * Math.PI) : 0, go = Math.max(back, soft((u - 0.34) / 0.36)), high = Math.sin(go * Math.PI) * 22, x = mixed(x0, x1, go), h = mixed(y0, y1, go) - high + dip * 9;
        return { ax: x - 46 - (pot ? 0 : 6 * (1 - go)), L: [x - 84, TOP - 28 + rest], R: [x, h], look: 0.6, tool2: s.kind === 'lay' ? 'fruit' : 'ladle', load: (u > 0.25 && u < 0.86) ? SAUCE[s.id] : null, tilt: u > 0.72 ? -soft((u - 0.72) / 0.2) * 0.8 * (1 - soft((u - 0.93) / 0.07)) : -0.08 }; }
    }
  }

  // ---- how it looks
  const pic = (name, w, h, draw, lit = false) => scene.stamp(`k ${name}`, w, h, draw, lit);
  function world(dt) {
    const r = g.race(); if (!r?.cook) return; const k = r.cook, { c, s, d, W, H } = scene, w = W / s, h = H / s, P = colorsOf(scene.place, scene.night), s0 = step_(k), still = scene.calm, pan = soft(k.zoom), z = 1 + pan * clamp((h - 66 / s - 44) / 158 - 1, 0.1, 0.8), cx = Math.min(PLATE - 24, w / 2 * (1 - 1 / z)), q = k.hold || work(k, s0);
    c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const near = pan > 0.004, foot = TOP + 18, sink = near ? (h - 22 - (h + foot)) * pan : 0, OX = x => near ? W / 2 + (x - cx * pan) * z * s : W / 2 + x * s, OY = y => near ? H + (foot + sink + (y - foot) * z) * s : H + y * s; if (near) { c.translate(OX(0), OY(0)); c.scale(z, z); c.translate(-W / 2, -H); }   // at the end the camera goes to the plate and to her
    const lay = (o, x, y) => near ? c.drawImage(o, x, y, o.width / d, o.height / d) : scene.lay(o, x, y), X = x => W / 2 + x * s, Y = y => H + y * s, put = (o, x, y) => lay(o, X(x), Y(y)), at = (x, y, draw, how) => { c.save(); c.translate(X(x), Y(y)); c.scale(s, s); if (how) { if (how.turn) c.rotate(how.turn); if (how.k != null) c.scale(how.k, how.k); if (how.a != null) c.globalAlpha = how.a; } draw(c); c.restore(); };
    lay(pic(`room ${scene.place}`, w + 1, h + 1, o => A.room(o, w + 1, h + 1, P, scene.night), 'solid'), 0, 0);
    const lick = still ? 1 : 1 + Math.sin(k.time * 13) * 0.05 + Math.sin(k.time * 29) * 0.04, glow = pic('glow', 200, 200, o => { const v = o.createRadialGradient(100, 100, 0, 100, 100, 100); v.addColorStop(0, 'rgba(255,170,70,.75)'); v.addColorStop(0.4, 'rgba(255,130,40,.26)'); v.addColorStop(1, 'rgba(255,110,30,0)'); o.fillStyle = v; o.fillRect(0, 0, 200, 200); });
    const shine = (x, y, R, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(glow, X(x) - R * s, Y(y) - R * s, R * 2 * s, R * 2 * s); c.restore(); }; shine(FIRE, TOP - 18, 105 * lick, (scene.night ? 0.62 : 0.3) * Math.min(1.5, k.heat));
    // Amma, behind the counter
    const bob = still ? 0 : Math.sin(k.time * 1.7) * 0.7 + Math.exp(-k.beat * 13) * (s0.kind === 'pound' ? 2 : 0.6), mood = k.mood || 'calm', eyes = Math.round(clamp(k.look, -1, 1) * 2) / 2, tilt = still ? 0 : (mood === 'proud' ? Math.sin(k.time * 2.4) * 0.05 : mood === 'worry' ? Math.sin(k.time * 21) * 0.02 : k.look * 0.05); put(pic('body', 84, 100, A.body, 'lit'), k.ax - 42, SHOULDER - 12 + bob);
    { const o = pic(`head ${mood} ${eyes} ${k.blink < 0}`, 66, 62, v => A.head(v, mood, eyes, k.blink < 0), 'lit'); c.save(); c.translate(X(k.ax), Y(SHOULDER - 8 + bob * 1.25)); c.rotate(tilt); c.drawImage(o, -33 * s, -46 * s, 66 * s, 62 * s); c.restore(); }
    lay(pic('counter', w + 1, 68, o => A.counter(o, w + 1, scene.night), 'solid'), 0, Y(TOP - 10) - 0.5);
    // the plate
    drawPlate(k, r, at, near ? z : 1);
    // the hearth and the pot
    put(pic('hearth', 112, 46, A.hearth, 'lit'), FIRE - 55, TOP - 36); at(FIRE, TOP - 1, v => A.fire(v, k.time, k.heat, still)); shine(FIRE, TOP - 12, 40 * lick, 0.7);
    if (k.was && k.time - k.was.at < 0.45 && !still) { const u = (k.time - k.was.at) / 0.45; at(FIRE + 60 * u * u, (k.was.pan ? RIM.pan : RIM.pot) - 26 * u, v => { v.globalAlpha = 1 - u; pot(v, k, k.was, true); }); } const up = still ? 1 : spring((k.time - k.pot.at) / 0.5), y = rim(k); if (up > 0) at(FIRE, y + (1 - up) * -30, v => pot(v, k, k.pot, false));
    // what she works on, and her hands. Tools that stand in something go behind its front
    const gone = k.stands.was && k.time - k.stands.at < 0.2 && !still ? 1 - (k.time - k.stands.at) / 0.2 : 0, on = still ? 1 : spring((k.time - k.stands.at - 0.1) / 0.4); if (gone) at(BOARD - 60 * (1 - gone), TOP, v => { v.globalAlpha = gone; station(v, k, s0, k.stands.was, 0); station(v, k, s0, k.stands.was, 1); }); if (on > 0) at(BOARD, TOP, v => station(v, k, s0, k.stands.id, 0), { k: on });
    hands(k, s0, q, at); const dips = q.tool2 === 'ladle' && k.R[0] < FIRE + 30 && k.R[1] > y - 40; if (on > 0) at(BOARD, TOP, v => station(v, k, s0, k.stands.id, 1), { k: on }); if (up >= 1 && dips) at(FIRE, y, v => front(v, k.pot)); if (k.lid > 0.02 && up > 0) at(FIRE, y - (1 - k.lid) * 46 - (still ? 0 : Math.abs(Math.sin(k.turn * 1.7)) * 2.6 * (k.idle < 0.3 ? 1 : 0.2)), v => { v.globalAlpha = clamp(k.lid * 1.6); A.lid(v); }, { turn: still ? 0 : Math.sin(k.turn * 2.3) * 0.03 });
    if (s0.kind === 'pour' && k.pouring > 0.05) at(FIRE, y, v => { const a = clamp(k.pouring * 1.6); v.strokeStyle = q.color; v.lineCap = 'round'; v.lineWidth = 3.4 * a + (still ? 0 : Math.sin(k.time * 40) * 0.4); v.beginPath(); v.moveTo(k.R[0] - FIRE + 5, k.R[1] - y + 1); v.quadraticCurveTo(k.R[0] - FIRE + 14, k.R[1] - y + 6, k.R[0] - FIRE + 14, 1); v.stroke(); v.strokeStyle = 'rgba(255,255,255,.5)'; v.lineWidth = 1; v.stroke(); });
    for (const f of k.flies) { const u = f.t / f.time, x = mixed(f.a[0], f.b[0], u), v = mixed(f.a[1], f.b[1], u) - f.high * 4 * u * (1 - u); at(x, v, o => { if (f.id === 'drop' || f.id === 'juice') { o.fillStyle = f.id === 'drop' ? '#d9f1fa' : '#d4ec7a'; o.beginPath(); o.ellipse(0, 0, 1.5, 2.1, 0, 0, 7); o.fill(); } else if (f.id === 'flake') { o.fillStyle = '#fffdf6'; o.beginPath(); o.ellipse(0, 0, 2, 0.8, 0, 0, 7); o.fill(); } else F.bit(o, f.id, f.i); }, { turn: f.id === 'drop' || f.id === 'juice' ? 0 : f.spin * f.t }); }
    // steam and smoke
    for (const dark of [false, true]) { const o = pic(dark ? 'smoke' : 'steam', 40, 40, v => { const e = v.createRadialGradient(20, 20, 0, 20, 20, 20), f = dark ? '58,44,60' : '255,252,246'; e.addColorStop(0, `rgba(${f},.75)`); e.addColorStop(0.5, `rgba(${f},.34)`); e.addColorStop(1, `rgba(${f},0)`); v.fillStyle = e; v.fillRect(0, 0, 40, 40); }); for (const p of k.puffs) if (p.dark === dark) { const u = p.t / p.life, R = p.r * (0.7 + u * 1.7) * s; c.globalAlpha = Math.min(1, u * 6) * (1 - u) * (dark ? 0.72 : 0.5); c.drawImage(o, X(p.x) - R, Y(p.y) - R, R * 2, R * 2); } } c.globalAlpha = 1;
    if (k.haze) { c.fillStyle = `rgba(58,44,60,${0.3 * k.haze})`; c.fillRect(0, 0, W, H); } if (scene.night) { const v = pic('dusk', w + 1, h + 1, o => { const e = o.createRadialGradient(w / 2 + FIRE, h - 90, 60, w / 2 + FIRE, h - 90, Math.max(w * 0.62, 230)); e.addColorStop(0, 'rgba(12,6,40,0)'); e.addColorStop(1, 'rgba(12,6,40,.5)'); o.fillStyle = e; o.fillRect(0, 0, w + 1, h + 1); }); lay(v, 0, 0); }
    c.setTransform(d, 0, 0, d, 0, 0);
    if (k.word) speak(k, still ? 1 : spring(Math.min(1, k.word.t / 0.28)) * Math.min(1, (k.word.long - k.word.t) * 6), OX(k.ax), OY(SHOULDER - 54), OY(SHOULDER - 10), near ? z : 1);
  }
  function speak(k, p, x, top, mouth, z) { // over her head, or beside it where the screen is low
    const { c, W, s } = scene, u = Math.max(s, 0.86), low = top < 88; c.save(); c.font = '800 17px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(k.word.text).width + 22, half = w * u / 2, gap = 25 * s * z, right = x + gap + half * 2 < W - 4, cx = low ? right ? x + gap + half : x - gap - half : Math.max(half + 5, Math.min(W - half - 5, x + 12)), cy = low ? Math.max(66, mouth - 22 * s * z) : top - 22 * u, tx = low ? right ? x + gap - 8 * s : x - gap + 8 * s : x + 2;
    c.translate(tx, low ? cy + 8 * u : top + 2); c.scale(p, p); c.translate(-tx, -(low ? cy + 8 * u : top + 2)); c.fillStyle = '#fff7e6'; c.beginPath(); if (low) { const e = right ? cx - half + 3 : cx + half - 3; c.moveTo(e, cy - 5 * u); c.lineTo(e, cy + 10 * u); c.lineTo(tx, cy + 9 * u); } else { c.moveTo(tx + 1, cy + 11 * u); c.lineTo(tx + 17, cy + 11 * u); c.lineTo(tx + 2, top + 2); } c.fill(); c.beginPath(); c.roundRect(cx - half, cy - 14 * u, half * 2, 28 * u, 11 * u); c.fill(); c.fillStyle = '#2b2338'; c.translate(cx, cy + 1.5 * u); c.scale(u, u); c.fillText(k.word.text, 0, 0); c.restore();
  }
  function drawPlate(k, r, at, z) { // painted anew only when something on it has changed
    const parts = k.meal.dishes.map((x, i) => ({ id: x.id, mark: k.marks ? k.marks[i] : C.mark(k.slips[i]), n: Math.round(k.fill[i] * 10) / 10 })), key = `${JSON.stringify(parts)} ${scene.s * scene.d} ${scene.night} ${z > 1.4}`; const q = scene.s * scene.d * (z > 1.4 ? 1.8 : 1), wide = 112, high = 56;
    if (key !== plateKey) { plateKey = key; plateCv ||= document.createElement('canvas'); plateCv.width = Math.ceil(wide * q); plateCv.height = Math.ceil(high * q); const o = plateCv.getContext('2d'); o.setTransform(q, 0, 0, q, 56 * q, 40 * q); F.plate(o, parts); }
    const young = Math.min(...k.land.map(t => k.time - t)), hop = scene.calm || young > 0.4 ? 0 : Math.sin(young / 0.4 * 9.4) * 0.06 * (1 - young / 0.4); at(PLATE, TOP + 1, v => { v.scale(1 + hop, 1 - hop); v.drawImage(plateCv, -56, -40, wide, high); });
  }
  function front(v, p) { const o = p.pan ? pic('pan', 110, 40, A.panFront, 'lit') : pic('pot', 96, 58, A.potFront, 'lit'); if (p.pan) v.drawImage(o, -55, -10, 110, 40); else v.drawImage(o, -48, -8, 96, 58); }
  function pot(v, k, p, old) { // its back edge, what is in it, its front
    const [rx, ry] = p.pan ? [42, 8.4] : [31, 6.6], still = scene.calm, low = (1 - p.level) * 6.5; if (k.hop && !old && !still) v.translate(0, -Math.abs(Math.sin(k.hop * 9)) * 3 * k.hop); A.potBack(v, p.pan);
    if (p.level > 0.03) {
      v.save(); v.beginPath(); v.rect(-rx, -34, rx * 2, 34); v.ellipse(0, 0.6, rx, ry, 0, 0, Math.PI); v.clip(); v.fillStyle = F.mix(p.color, '#2d1210', 0.35); v.beginPath(); v.ellipse(0, low + 1, rx, ry, 0, 0, 7); v.fill(); v.fillStyle = p.color; v.beginPath(); v.ellipse(0, low + 1.4, rx - 1.6, ry - 0.8, 0, 0, 7); v.fill();
      const a = k.turn * 0.35; v.strokeStyle = 'rgba(255,255,255,.26)'; v.lineWidth = 1.2; v.beginPath(); v.ellipse(0, low + 1.4, rx * 0.68, ry * 0.6, 0, a, a + 2.2); v.stroke(); v.beginPath(); v.ellipse(0, low + 1.4, rx * 0.4, ry * 0.34, 0, a + 3, a + 5); v.stroke();
      if (!still) for (let i = 0; i < 6; i++) { const t = (k.time * (0.9 + i * 0.13 + k.siz * 0.8) + i * 0.37) % 1, x = Math.sin(i * 2.7 + Math.floor(k.time * 0.9 + i * 0.37)) * rx * 0.7, y = low + 1.6 + Math.cos(i * 1.9) * ry * 0.5; v.fillStyle = `rgba(255,255,255,${0.42 * (1 - t)})`; v.beginPath(); v.ellipse(x, y, 0.6 + t * 2.8, 0.4 + t * 1.5, 0, 0, 7); v.fill(); }
      for (const q of [...p.items].sort((m, n) => m.y - n.y)) { const g0 = clamp((k.time - q.born) / 0.4), swim = still ? 0 : Math.sin(k.time * 1.6 + q.x) * 0.7, turn = still || p.pan ? 0 : k.turn * 0.05; let x = q.x * Math.cos(turn) - q.y * 3.4 * Math.sin(turn), y = q.x * Math.sin(turn) / 3.4 + q.y * Math.cos(turn); v.save(); v.translate(x * (rx / 31) * 0.92, low + y * 0.9 + swim); v.rotate(q.turn * 0.4); if (q.id === 'papadam') { const u = 0.4 + 0.6 * spring((k.time - q.born) / 0.7); v.scale(u, u * 0.52); puffed(v, g0); } else if (p.pan) { v.scale(0.9, 0.9); F.piece(v, q.id, q.i || 1); v.globalAlpha = 0.5 * clamp((k.time - q.born) / 3); v.fillStyle = '#7a3f14'; v.beginPath(); v.ellipse(0, -2.4, 5.6, 2.8, 0, 0, 7); v.fill(); } else { v.scale(0.86, 0.72); F.bit(v, q.id, q.i || 0); } v.restore(); }
      v.restore();
    }
    front(v, p);
  }
  const puffed = (v, g0) => { v.fillStyle = '#d99a3c'; v.beginPath(); v.ellipse(0, 0, 15, 14, 0, 0, 7); v.fill(); v.fillStyle = '#f6c766'; v.beginPath(); v.ellipse(-0.6, -1, 13.4, 12, 0, 0, 7); v.fill(); v.fillStyle = '#ffe6ac'; for (const [x, y, q] of [[-6, -4, 3], [3, -6, 3.6], [6, 3, 3], [-3, 4, 3.4], [0, -1, 2.4]]) { v.beginPath(); v.ellipse(x, y, q * g0, q * 0.9 * g0, 0, 0, 7); v.fill(); } };
  function station(v, k, s, id, part) { // part 0: all that is behind her hands. part 1: the front of a bowl
    const u = along(k, s), mine = s.stand === id, still = scene.calm, heapUp = (rx, y, high, color, seed) => { v.fillStyle = F.mix(color, '#5a2a30', 0.25); v.beginPath(); v.moveTo(-rx, y); v.quadraticCurveTo(0, y - high * 2, rx, y); v.quadraticCurveTo(0, y + rx * 0.4, -rx, y); v.fill(); for (let i = 0; i < 40; i++) { const a = Math.sin(i * 12.9 + seed) * 0.9, b = Math.abs(Math.sin(i * 7.7 + seed)); v.fillStyle = F.mix(color, i % 3 ? '#ffffff' : '#7a2a30', 0.1 + 0.4 * Math.abs(Math.sin(i * 3.1))); v.beginPath(); v.ellipse(a * rx * 0.86, y + rx * 0.12 - b * high * (1 - a * a), 1.7, 0.7, i, 0, 7); v.fill(); } };
    if (id === 'board') { if (part) return; A.choppingBoard(v); const w = F.WHOLE[k.pile.id]; if (!w) return; for (let i = 0; i < k.pile.n; i++) { v.save(); v.translate(-33 + (i * 7.3) % 19 - (i > 5 ? 2 : 0), -2.6 - Math.floor(i / 3) * 3.1); F.piece(v, k.pile.id, i, 0.92); v.restore(); }
      if (s.kind !== 'chop') return; const [n, f] = wordAt(s, k.pos), x = -w.wide / 2 + w.wide * f, inn = still ? 1 : clamp(f * 8 + (n ? 0 : 1)); v.save(); v.translate(6, -2 - (1 - inn) * 26); F.half(v, s.item, x); for (let i = 0; i < Math.floor(f * 5); i++) { v.save(); v.translate(-w.wide / 2 + (i + 0.4) * w.wide / 5 - 3, 0.5); v.rotate(-0.12); F.piece(v, s.item, i, 0.92); v.restore(); } v.restore(); }
    else if (id === 'basin') { if (part) return A.basinFront(v); A.basinBack(v); const wash = s.kind === 'wash' && mine, water = F.mix('#efe7dc', '#bfe6f2', wash ? u * 1.2 : 1), empty = !wash; if (empty) return; v.fillStyle = water; v.beginPath(); v.ellipse(0, -21.6, 33, 5.6, 0, 0, 7); v.fill(); for (let i = 0; i < 34; i++) { const a = i * 2.4 + k.turn * 0.12, d = Math.sqrt((i + 0.5) / 34); v.fillStyle = s.id === 'red' ? i % 2 ? '#b9745a' : '#d69a82' : i % 3 ? '#fffdf8' : '#e6d8c2'; v.beginPath(); v.ellipse(Math.cos(a) * d * 28, -21.2 + Math.sin(a) * d * 4, 1.8, 0.8, a, 0, 7); v.fill(); } v.strokeStyle = 'rgba(255,255,255,.8)'; v.lineWidth = 1; for (const q of [0, 0.5]) { const e = still ? 0.6 : (k.time * 0.8 + q) % 1; v.globalAlpha = (1 - e) * 0.8; v.beginPath(); v.ellipse(0, -21.6, 8 + e * 24, 1.6 + e * 4, 0, 0, 7); v.stroke(); } v.globalAlpha = 1; }
    else if (id === 'scraper') { if (part) return; const full = s.kind === 'scrape' ? u : 1, base = k.pile.id === 'greens' && s.id === 'green'; v.save(); v.translate(12, 0); v.scale(0.62, 0.52); A.basinBack(v); v.restore(); v.save(); v.translate(12, 0); if (base) heapUp(18, -11, 7, '#4f9a45', 3); if (full > 0.05) heapUp(6 + 13 * full, -11, 3 + 9 * full, '#fff8ec', 5); v.restore(); v.save(); v.translate(12, 0); v.scale(0.62, 0.52); A.basinFront(v); v.restore(); v.save(); v.translate(-8, 0); A.scraper(v, s.kind === 'scrape' ? k.turn * 1.5 : 1); if (s.kind === 'scrape') { v.translate(16, -38); A.coconut(v, u); } v.restore(); }
    else if (id === 'mortar') { if (part) return A.mortarFront(v); A.mortarBack(v); const f = s.kind === 'pound' ? u : 1, col = s.id === 'chilli' ? F.mix('#d98ab0', '#b3202a', f) : F.mix('#fff6e6', '#ef7434', f), left = s.kind === 'serve' ? 1 - soft((u - 0.2) / 0.2) * 0.5 : 1; heapUp(19, -29, 5.5 * left, col, 9); }
    else if (id === 'bowl') { if (part) { v.save(); v.scale(0.72, 0.8); A.basinFront(v, 37, '#1f8f8a'); v.restore(); return; } v.save(); v.scale(0.72, 0.8); A.basinBack(v); v.restore(); const left = s.kind === 'serve' ? 1 - soft((u - 0.2) / 0.2) * 0.5 : 1; if (s.id === 'green') heapUp(23, -17, 7 * left, '#5fa552', 3); else for (let i = 0; i < 12 * left; i++) { v.save(); v.translate(Math.sin(i * 2.6) * 17, -15 - (i % 4) * 2.4); F.piece(v, k.pile.id || 'cucumber', i, 0.9); v.restore(); } }
    else if (id === 'fruit') { if (part || k.fill[2] > 0.3) return; A.choppingBoard(v); if (s.kind !== 'lay' || trip(k, s)[1] < 0.3) { v.save(); v.translate(0, -5); F.DISH.banana(v, 2); v.restore(); } }
  }
  function hands(k, s, q, at) { // both arms, and what they hold
    const bob = scene.calm ? 0 : Math.sin(k.time * 1.7) * 0.7, y = SHOULDER + 10 + bob, tool = (id, p, turn) => at(p[0], p[1], v => { if (id === 'knife') A.knife(v); else if (id === 'pestle') { v.translate(0, 46); A.pestle(v); } else if (id === 'lime') { v.translate(1, 6); A.lime(v); } else if (id === 'ladle') A.ladle(v, q.load); else if (id === 'jug') { v.translate(12, 2); v.rotate(0); A.jug(v, q.color); } else if (id === 'dish') { v.translate(9, 3); A.dish(v, q.color); } else if (id === 'fan') A.fan(v); else if (id === 'fruit' && trip(k, s)[1] > 0.25 && trip(k, s)[1] < 0.9) { v.translate(0, 10); F.DISH.banana(v, 2); } }, { turn });
    const draw = (sideOf, p, id, turn) => { let out; at(0, 0, v => { out = A.arm(v, sideOf, [k.ax + sideOf * 21, y], p); }); if (id) tool(id, out[0], turn); at(0, 0, v => A.hand(v, out[0], sideOf < 0 && out[1] > 1.5 ? out[1] : out[1], q.open && !id)); };
    if (q.palms) { for (const i of [-1, 1]) at(0, 0, v => { A.arm(v, i, [k.ax + i * 21, y], i < 0 ? k.L : k.R); }); at((k.L[0] + k.R[0]) / 2, k.L[1], A.palms); return; }   // hands together, as you greet a guest here
    draw(-1, k.L, q.tool, q.tool === 'knife' ? q.tilt || 0 : q.tool === 'jug' ? q.tilt : 0); draw(1, k.R, q.tool2, q.tilt || 0);
  }

  let shown = '';
  function hud(r) {
    const k = r.cook, d = Math.min(3, step_(k).dish + 1), text = `${d}/3`, strip = $('strip'), u = r.run.i / r.run.text.length; if (text !== shown || $('place').firstChild.textContent !== text) { $('place').firstChild.textContent = shown = text; const ends = [0, 1].map(i => k.steps.filter(x => x.dish === i).at(-1).to / r.run.text.length * 100); strip.style.setProperty('--a', `${ends[0]}%`); strip.style.setProperty('--b', `${ends[1]}%`); }
    strip.style.setProperty('--done', `${u * 100}%`); strip.firstChild.style.transform = `translateX(${u * strip.clientWidth}px)`; if (r.phase === 'go' && r.clock - r.typed > (r.run.i ? 14 : 7) && $('paused').hidden) { r.typed = r.clock; news('No hurry. Type the yellow letter.', 'low'); }
  }
  const heard = r => { const k = r.cook, over = r.phase === 'end'; return { fire: (0.5 + 0.5 * Math.min(1.4, k.heat)) * (over ? 0.5 : 1), sizzle: over ? 0 : k.siz, pour: over ? 0 : k.pouring }; };

  // ---- the plate is on the table
  const NAMED = ['smoky', 'good', 'just right'];
  function end(r) {
    const k = r.cook, m = k.meal, { marks } = k, n = C.perfect(marks), kept = C.keepCook(saved, m, marks), slips = M.missedLetters(r.run), known = C.known(saved), burnt = marks.filter(x => !x).length; r.ended = performance.now(); g.keep(r, [], false);
    $('headline').textContent = n === 3 ? 'Amma is proud of you!' : burnt > 1 ? 'A smoky little dinner!' : 'Dinner is ready!'; $('gap').textContent = `${m.name}${kept.first ? ', cooked for the first time' : kept.better ? ', better than last time' : ''}. The plate is on the table in your yard.`; $('order').innerHTML = '';
    $('bill').innerHTML = m.dishes.map((d, i) => `<li class="m${marks[i]}" style="--d:${250 + i * 110}ms"><span>${d.name[0].toUpperCase()}${d.name.slice(1)}</span><b>${NAMED[marks[i]]}</b></li>`).join(''); $('bill').hidden = false;
    $('r-speed').textContent = saved.cook.plates; $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = known;
    const next = C.nextMeal(saved, scene.feast?.id); $('advice').textContent = [n === 3 ? 'Not one slip in the whole recipe.' : slips.length ? `You slipped on: ${slips.join(', ')}.` : '', known < C.MEALS.length ? `Next recipe: ${next.name.toLowerCase()}.` : kept.first ? 'You know all eight recipes now!' : ''].filter(Boolean).join(' '); g.save(); g.finish(r, n === 3);
  }
  return { begin, spare, slipped, moved, poke, step, world, hud, end, heard };
}
