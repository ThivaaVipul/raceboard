// Egg delivery on the road: the stack on your roof, eggs that fall, trays that fly to the shops, and the hen. The rules are in
// src/eggs.js and the drawings in src/hen.js. Heights are in tuk units above the roof.
import * as E from './eggs.js';
import * as H from './hen.js';
import { shout } from './bus.js';
import { COLORS } from './scene.js';
import * as M from './model.js';

const rand = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)];
const full = () => Array.from({ length: E.TRAY }, () => Math.random() < 0.6 ? 1 : 2);
const SAY = { slip: ['Hey!', 'My eggs!', 'Careful!', 'Oi!', 'Bok!'], end: ['I quit!', 'Enough!', 'That was it!'] };
const FALL = 1500, GLIDE = 330;   // how trays drop, and how a hen does

export function createDelivery(g) {
  const { $, saved, scene, sounds, launch, tell, news } = g, el = $('carton');
  el.innerHTML = '<i></i>'.repeat(E.CARTON);
  // `of`: a friend's trip to beat
  function begin(of = null) {
    g.wake(); const { words, used } = g.words(), text = used.join(' ') + ' ', best = saved.eggs.best, fresh = !saved.eggs.runs, trip = E.createTrip(text);
    launch({ text, color: saved.color, place: of?.place || saved.place, rivals: [], news: of ? `${of.name} delivered ${E.eggs(of.eggs)}.` : fresh ? 'Every slip drops an egg. Take your time!' : `Your best is ${E.eggs(best)}.`,
      eggs: { of, best, fresh, words, used, trip, time: 0, stack: load(1, 0.35), fly: [], drops: [], stalls: [stallFor(trip)], bend: 0, push: 0, wasV: 0, clean: 0, hen: { h: 150, v: 0, wait: 0.9, mood: 'calm', until: 0, say: '', sayAt: -9 } } });
    carton(g.race());
  }
  const load = (n, wait) => Array.from({ length: E.traysFor(n) }, (_, k) => ({ slots: full(), lift: scene.calm ? 0 : 190, v: 0, wait: scene.calm ? 0 : wait + k * 0.11, squash: 0 }));
  const stallFor = t => ({ n: t.n, at: t.stop, got: [], joy: 0, sad: false, say: '', sayAt: -9 });
  function carton(r) { const t = r.eggs.trip; [...el.children].forEach((p, i) => p.classList.toggle('off', i >= E.left(t))); el.classList.toggle('risky', E.risky(t)); }
  function hen(e, mood, seconds, say) { e.hen.mood = mood; e.hen.until = e.time + seconds; if (say) { e.hen.say = say; e.hen.sayAt = e.time; } }

  // ---- where things are on the screen
  const roof = (r, u, up) => [r.eggs.x0 + (-18 + u) * scene.s, scene.laneY(3) - (90 + up + (r.hop || 0) + (r.rise || 0)) * scene.s];
  const stallX = (r, s) => r.eggs.x0 + (s.at - r.p) * g.UNIT * scene.s + 62 * scene.s;
  const landed = e => e.stack.filter(t => !t.wait && t.lift < 1).length;

  // ---- a slip
  function drop(r, k, j, wild = 1) { // one egg leaves its tray and falls on the road
    const e = r.eggs, t = e.stack[k], kind = t.slots[j]; if (!kind) return; t.slots[j] = 0; const s = scene.s, [x, y] = roof(r, H.leanAt(e.bend, k) + H.slotX(j), k * H.PITCH + Math.min(60, t.lift) + 8), floor = scene.laneY(3) + rand(-3, 9) * s;
    if (scene.calm) return void scene.ground.push({ x: x - rand(20, 60) * s, y: floor, age: 1, size: 0.8 * s, turn: rand(0, 6) });
    e.drops.push({ x, y, kind, vx: (j < 3 ? rand(-150, -60) : rand(-20, 130)) * wild * s, vy: rand(-190, -80) * wild * s, turn: 0, spin: rand(-9, 9), floor, wait: rand(0, 0.07) * k });
  }
  function slipped(r, again) {
    const e = r.eggs, t = e.trip, lost = E.slip(t, again); if (!lost) { if (!again && !t.eggs) hen(e, 'huff', 1.6, 'Empty!'); return; }
    const hit = e.stack.map(x => x.slots.flatMap((v, j) => v ? [j] : [])); hit.forEach((slots, k) => slots.length && drop(r, k, Math.random() < 0.7 ? one([slots[0], slots.at(-1)]) : one(slots)));
    e.clean = 0; for (const st of e.stalls) st.say = ''; e.push += (Math.random() < 0.5 ? -1 : 1) * (70 + 14 * e.stack.length); sounds.miss(); setTimeout(() => sounds.crack(Math.min(1.5, 0.8 + lost * 0.12)), 230);
    carton(r); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
    if (!E.left(t)) return over(r);
    const danger = E.risky(t); hen(e, danger ? 'scared' : 'cross', danger ? 2 : 1.3, danger ? "I can't look!" : one(SAY.slip)); setTimeout(() => { if (g.race() === r) sounds.hen(true, 0.9); }, 330);
    if (e.hen.h < 1 + landed(e) * H.PITCH && !scene.calm) { e.hen.v = 85; feathers(r, 3); }
    if (danger) news('One more slip and it is over!', 'low bad'); else if (e.fresh && lost > 1 && !e.told) { e.told = true; tell('One egg falls from every tray.', 'low', 2600); }
  }
  function feathers(r, n) { const s = scene.s, [x, y] = roof(r, H.leanAt(r.eggs.bend, r.eggs.stack.length), r.eggs.hen.h + 12); for (let i = 0; i < n; i++) scene.bits.push({ x: x + rand(-8, 8) * s, y: y + rand(-8, 8) * s, vx: rand(-90, -10) * s, vy: rand(-70, -10) * s, g: 70 * s, r: 1, life: 1.5, max: 1.5, turn: rand(0, 6), spin: 0, draw(c, b) { c.save(); c.translate(b.x + Math.sin(b.life * 7) * 7 * s, b.y); c.rotate(b.turn + b.life * 2.4); c.scale(s, s); H.feather(c); c.restore(); } }); }

  // ---- a shop
  function moved(r) { // called for every right letter
    const e = r.eggs, t = e.trip, got = E.arrive(t, r.run.i, r.run.text); if (!got) return;
    const shop = e.stalls.at(-1), gone = e.stack; e.stack = load(t.n, 0.55); shop.count = gone.length; shop.result = got; e.clean = got.full ? e.clean + 1 : 0;
    if (scene.calm) { shop.got = gone.reverse(); thanks(r, shop); } else gone.forEach((tray, k) => e.fly.push({ slots: tray.slots, shop, age: -(gone.length - 1 - k) * 0.065, spot: gone.length - 1 - k, up: k * H.PITCH + tray.lift, u: H.leanAt(e.bend, k) }));
    e.stalls = [...e.stalls.slice(-1), stallFor(t)]; if (!scene.calm) e.hen.v = Math.sqrt(2 * GLIDE * 96); if (e.hen.mood !== 'cross') e.hen.mood = 'calm';
    const chip = $('place').classList; chip.remove('up'); void $('place').offsetWidth; chip.add('up'); r.hopV = scene.calm ? 0 : 60; hud(r); carton(r);
    const n = E.traysFor(t.n), mark = e.of && !e.passed && t.delivered > e.of.eggs, best = e.best && !e.topped && t.delivered > e.best;
    if (mark || best) { if (mark) e.passed = true; else e.topped = true; tell(mark ? `You passed ${e.of.name}!` : 'Your best yet!', 'low good', 2400); sounds.win(); scene.confetti(); }
    else if (n > E.traysFor(t.n - 1)) news(E.risky(t) ? `${n} trays now. Careful!` : `${n} trays now!`, 'low');
  }
  function thanks(r, shop) { // the last tray is on the counter
    const { eggs, of, full } = shop.result, s = scene.s, x = stallX(r, shop) + H.STALL.spot * s, y = Math.max(96, scene.roadY - (H.STALL.counter + 14 + shop.got.length * H.PITCH * 0.62) * s); shop.sad = eggs < of * 0.5; shop.joy = full ? 1 : 0; shop.sayAt = r.eggs.time + 0.3; shop.say = full ? one(['Not one broken!', 'Perfect!', 'All of them!']) : !eggs ? 'No eggs?' : shop.sad ? `Only ${eggs}?` : 'Thank you!';
    sounds.sold(full); if (scene.calm) return; const gold = full;
    scene.bits.push({ x: x + 14 * s, y, vx: 0, vy: -40 * s, r: 1, life: 1.5, max: 1.5, draw(c, b, move) { b.x -= move; const k = s * Math.min(1, (1.5 - b.life) * 6) * (gold ? 1.35 : 1.1); c.save(); c.translate(b.x, b.y); c.scale(k, k); c.font = '800 27px "Baloo Thambi 2", sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#2b2338'; c.strokeText('+' + eggs, 0, 0); c.fillStyle = gold ? '#ffcf24' : '#fff7e6'; c.fillText('+' + eggs, 0, 0); c.restore(); } });
    if (gold) for (let i = 0; i < 12; i++) scene.bits.push({ star: true, x: x + rand(-46, 46) * s, y: y + rand(-34, 30) * s, vx: rand(-40, 40) * s, vy: rand(-70, -10) * s, g: 60 * s, r: rand(4, 9) * s, life: rand(0.6, 1.2), max: 1.2, color: i % 3 ? '#ffcf24' : '#fff7e6' });
  }

  // ---- the end: the hen has had enough
  function over(r) {
    const e = r.eggs, s = scene.s; r.phase = 'end'; r.endAt = r.clock; r.run.time = r.clock; r.stall = 1.8; $('caret').classList.add('end'); e.over = true; hen(e, 'cross', 1.7, one(SAY.end)); tell('That was the last egg you could break.', 'low bad', 2700);
    sounds.hen(true, 1.2); [0.12, 0.24, 0.31, 0.45, 0.55].forEach(t => setTimeout(() => sounds.crack(1.2), t * 1000)); try { navigator.vibrate?.([80, 50, 60, 50, 160]); } catch { /* not allowed here */ }
    if (!scene.calm) { // the whole stack comes down
      e.jolt = 0.45; e.stack.forEach((t, k) => { t.slots.forEach((_, j) => drop(r, k, j, 1.5)); const [x, y] = roof(r, H.leanAt(e.bend, k), k * H.PITCH + Math.min(60, t.lift)), side = k % 2 ? 1 : -1;
        if (!t.wait) scene.bits.push({ x, y, vx: side * rand(40, 170) * s, vy: rand(-330, -160) * s, g: 760 * s, r: 1, life: 2.2, max: 2.2, spin: 0, turn: 0, floor: scene.laneY(3) + rand(-2, 8) * s, draw(c, b, move) { if (b.y > b.floor) { b.y = b.floor; b.vy *= -0.3; b.vx *= 0.5; if (Math.abs(b.vy) < 50 * s) { b.vy = b.vx = b.g = 0; b.rest = true; } } if (b.rest) b.x -= move; else b.turn += side * 0.12; c.globalAlpha = Math.min(1, b.life * 2); c.save(); c.translate(b.x, b.y); c.rotate(b.rest ? 0 : b.turn); c.scale(s, s); H.tray(c, [0, 0, 0, 0, 0, 0]); c.restore(); } }); });
      e.hen.v = Math.sqrt(2 * GLIDE * 130); feathers(r, 9);
    }
    e.stack = []; const mine = r; setTimeout(() => { if (g.race() === mine) results(r); }, 2700);
  }

  // ---- one moment of it all. Gives back what to draw on the roof.
  function step(r, dt, x0, move) {
    const e = r.eggs, s = scene.s, h = e.hen, t = e.trip; e.x0 = x0; if (r.stop) dt = move = 0; e.time += dt; const tall = e.stack.length;
    // the stack leans back when you speed up and swings after a slip; the taller, the slower it swings
    if (scene.calm) e.bend = 0;
    else { e.push += -(r.v - e.wasV) * 2.4 - (62 - tall * 5) * e.bend * dt - 3 * e.push * dt; e.bend = Math.max(-15, Math.min(15, e.bend + e.push * dt)); } e.wasV = r.v;
    const nervous = E.risky(t) && !e.over, sway = scene.calm ? 0 : Math.sin(e.time * 2.3) * (0.5 + tall * 0.35) + (nervous ? Math.sin(e.time * 23) * 0.8 : 0), bend = e.bend + sway;
    e.stack.forEach((x, k) => {
      if (x.wait > 0) { x.wait = Math.max(0, x.wait - dt); return; } x.squash = Math.max(0, x.squash - dt * 5); if (!x.lift && !x.v) return; x.v -= FALL * dt; x.lift += x.v * dt;
      if (x.lift <= 0) { x.lift = 0; if (!x.down) { x.down = true; x.squash = 1; sounds.tray(k); e.push += rand(-9, 9); if (k) e.stack[k - 1].squash = 0.7; r.hopV = Math.max(r.hopV, 16); } x.v = x.v < -90 ? -x.v * 0.22 : 0; }
    });
    // the hen: stands on the top tray, jumps, and flaps down slowly
    const top = landed(e) * H.PITCH; h.wait = Math.max(0, h.wait - dt); if (scene.calm) { h.h = top; h.v = 0; } else if (!h.wait) { h.v -= GLIDE * dt; h.h += h.v * dt; if (h.h <= top) { if (h.v < -120) { if (!h.met) { h.met = true; sounds.hen(false, 0.8); } if (e.stack.length) e.stack.at(-1).squash = 0.6; } h.h = top; h.v = 0; } }
    if (e.time > h.until && h.until) { h.until = 0; h.mood = e.over ? 'huff' : 'calm'; } if (!h.until && !e.over) h.mood = nervous ? 'scared' : 'calm';
    if (!e.over && !h.until && e.time - h.sayAt > 9 && Math.random() < dt * 0.05) { h.say = 'Bok bok!'; h.sayAt = e.time; sounds.hen(false, 0.45); }
    // eggs in the air
    e.drops = e.drops.filter(d => {
      if (d.wait > 0) { d.wait -= dt; return true; } d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 1250 * s * dt; d.turn += d.spin * dt; if (d.y < d.floor) return true;
      scene.ground.push({ x: d.x, y: d.floor, age: 0, size: rand(0.72, 0.95) * s, turn: rand(0, 6) }); for (const side of [2.6, 0.4]) { const a = side; scene.bits.push({ x: d.x, y: d.floor - 3 * s, vx: rand(-70, 60) * s, vy: rand(-150, -80) * s, g: 700 * s, r: 1, life: 0.5, max: 0.5, draw(c, b) { c.save(); c.translate(b.x, b.y); c.rotate(b.life * 9); c.scale(s * 0.8, s * 0.8); H.shell(c, a); c.restore(); } }); } return false;
    });
    // trays on their way to a counter
    e.fly = e.fly.filter(f => { f.age += dt; if (f.age < 0.52) return true; f.shop.got.push({ slots: f.slots, lift: 0, squash: 1 }); sounds.tray(f.spot); if (f.shop.got.length === f.shop.count) thanks(r, f.shop); return false; });
    for (const st of e.stalls) for (const x of st.got) x.squash = Math.max(0, x.squash - dt * 5);
    e.jolt = Math.max(0, (e.jolt || 0) - dt); scene.shake = e.jolt * 11;
    scene.stalls = e.stalls.map(st => ({ x: stallX(r, st), draw: c => stall(c, e, st) })); scene.above = c => above(c, r, bend);
    const cool = e.clean >= 3;
    return c => { H.rack(c); H.stack(c, e.stack, bend, e.stack.length && !scene.calm ? e.time : 0); c.translate(H.leanAt(bend, Math.max(0, h.h / H.PITCH - 1)), -h.h); H.hen(c, { mood: h.mood, flap: h.h > top + 1.5 ? 1 : 0, tick: scene.calm ? 0.4 : e.time, hat: !!scene.feast?.hat, cool }); };
  }
  function stall(c, e, st) { // in tuk units, on the ground
    const { w, h, spot, counter } = H.STALL, k = scene.s * scene.d, o = scene.stamp('stall' + (st.n - 1) % E.SHOPS.length, w, h, q => H.stall(q, st.n - 1, E.shopName(st.n)), true); c.drawImage(o, -w / 2, 2 - h, o.width / k, o.height / k);
    H.keeper(c, st.n - 1, { joy: st.joy && e.time - st.sayAt < 2.4 ? 1 : 0, tick: scene.calm ? 0 : e.time, sad: st.sad }); if (st.got.length) { c.save(); c.translate(spot, -counter); c.scale(0.62, 0.62); H.stack(c, st.got, 0, 0); c.restore(); }
  }
  function above(c, r, bend) { // over everything else: what flies, and what is said
    const e = r.eggs, s = scene.s;
    for (const f of e.fly) { const k = Math.max(0, Math.min(1, f.age / 0.52)), [x, y] = roof(r, f.u, f.up), tx = stallX(r, f.shop) + H.STALL.spot * s, ty = scene.roadY + 3 * s - (H.STALL.counter + f.spot * H.PITCH * 0.62) * s, z = s * (1 - 0.38 * k); c.save(); c.translate(x + (tx - x) * k, y + (ty - y) * k - Math.sin(k * Math.PI) * 42 * s); c.rotate(Math.sin(k * Math.PI) * 0.35); c.scale(z, z); H.tray(c, f.slots); c.restore(); }
    for (const d of e.drops) H.egg(c, d.x, d.y, d.kind, d.turn, s * (d.wait > 0 ? 0 : 1));
    const h = e.hen; if (e.time - h.sayAt < 1.5 && h.say) { const [x, y] = roof(r, H.leanAt(bend, 5) + 34, h.h + 50), low = Math.max(y / s, 52 / s + 14); c.save(); c.scale(s, s); shout(c, x / s + Math.min(52, (low - y / s) * 1.6), low, h.say, scene.W / s); c.restore(); }
    for (const st of e.stalls) if (e.time > st.sayAt && e.time - st.sayAt < 2 && st.say) { const x = stallX(r, st); if (x > -60 * s && x < scene.W + 40 * s) { c.save(); c.scale(s, s); shout(c, x / s - 34, Math.max(52 / s + 14, scene.roadY / s - 80), st.say, scene.W / s); c.restore(); } }
  }
  let shown = '';
  function hud(r) {
    const t = r.eggs.trip, text = String(t.delivered); if (text !== shown || $('place').firstChild.textContent !== text) $('place').firstChild.textContent = shown = text;
    $('strip').firstChild.style.transform = `translateX(${Math.max(0, Math.min(1, (r.run.i - t.from) / (t.stop - t.from))) * $('strip').clientWidth}px)`;
    if (r.phase === 'go' && r.clock - r.typed > 5 && $('paused').hidden) { r.typed = r.clock; news('No hurry. Type the yellow letter.', 'low'); }
  }

  // ---- the result, with a bill from every shop
  function results(r) {
    const e = r.eggs, t = e.trip, i = r.run.i, { before, best } = E.keepEggs(saved, t), beat = e.of && t.delivered > e.of.eggs, whole = t.bill.filter(b => b.full).length, slips = M.missedLetters(r.run), first = !before && t.delivered;
    g.keep(r, e.used, beat); r.ended = performance.now(); g.dress(best && before || beat);
    $('headline').textContent = !t.delivered ? 'No eggs this time' : best && before ? `New best, ${E.eggs(t.delivered)}!` : `You delivered ${E.eggs(t.delivered)}`;
    $('gap').textContent = e.of ? beat ? `${E.eggs(t.delivered - e.of.eggs)} more than ${e.of.name}!` : t.delivered === e.of.eggs ? `Exactly as many as ${e.of.name}.` : `${e.of.name} delivered ${e.of.eggs - t.delivered} more.` : first ? 'That is your best to beat now.' : best ? `${E.eggs(t.delivered - before)} more than before.` : !before ? 'Go slower. There is no clock.' : t.delivered === before ? 'Exactly as many as your best.' : `Your best is ${E.eggs(before)}.`;
    const list = [{ name: 'You', me: true, n: t.delivered, color: r.color }, before && { name: best ? 'Before' : 'Your best', n: before, color: r.color, past: true }, e.of && { name: e.of.name, n: e.of.eggs, color: e.of.color }].filter(Boolean).sort((a, b) => b.n - a.n);
    $('order').classList.remove('calm'); $('order').innerHTML = list.length < 2 ? '' : list.map((x, n) => `<li class="${x.me ? 'me' : x.past ? 'past' : ''}" style="--c:${COLORS[x.color][0]};--on:${x.color === 'yellow' ? '#2b2338' : '#fff'};--w:${x.n / (list[0].n || 1) * 100}%;--d:${n * 80}ms"><span>${g.esc(x.name)}</span><div><b>${x.n}</b></div></li>`).join('');
    $('bill').innerHTML = t.bill.map((b, n) => `<li class="${b.full ? 'full' : ''}" style="--d:${250 + n * 90}ms"><span>${b.shop}</span><b>${b.eggs}${b.full ? '' : `<small> of ${b.of}</small>`}</b></li>`).join(''); $('bill').hidden = !t.bill.length;
    $('r-speed').textContent = Math.round(M.speed(i, r.run.time)); $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = t.bill.length;
    $('advice').textContent = [whole ? `${whole === t.bill.length && whole > 1 ? 'Every' : whole} ${whole === 1 || whole === t.bill.length ? 'shop' : 'shops'} got all the eggs.` : '', slips.length ? `You slipped on: ${slips.join(', ')}.` : ''].filter(Boolean).join(' ') + g.extras(r); g.save();
    g.finish(r, !!t.delivered);
  }
  function send(r) {
    const e = r.eggs, n = r.eggs.trip.delivered, url = location.origin + location.pathname + E.makeEggs({ name: saved.name, color: Object.keys(COLORS).indexOf(r.color), look: saved.look, eggs: n, place: g.ALL.indexOf(r.place) }), beat = e.of && n > e.of.eggs;
    g.share(`${!e.of ? `I delivered ${E.eggs(n)} on Raceboard, with a hen on my roof. Can you do better?` : beat ? `I delivered ${n - e.of.eggs} more than you, ${e.of.name}! Your turn.` : `Only ${E.eggs(n)} this time, ${e.of.name}. You are still ahead.`}\n${url}`); saved.tally.sent++; g.save(); g.award();
  }
  return { begin, slipped, moved, step, hud, send };
}
