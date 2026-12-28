// Firework show: you park on the beach at night and your words fire rockets. No race, no clock, no end until you leave.
// The rules are in src/show.js, the fireworks in src/rockets.js and the beach in src/beach.js.
import * as S from './show.js';
import { GROUND, HORIZON, RACK, createBeach } from './beach.js';
import { createRockets } from './rockets.js';
import * as M from './model.js';

const rand = (a, b) => a + Math.random() * (b - a), one = list => list[Math.floor(Math.random() * list.length)];

export function createFireshow(g) {
  const { $, saved, scene, sounds, tell, news } = g; let loud = 1, bangs = [];
  const half = () => scene.W / scene.s / 2, side = x => Math.max(-0.7, Math.min(0.7, x / half()));
  const sky = createRockets(scene, {
    launch: (q, dud, x) => dud ? sounds.fizzle(side(x)) : sounds.launch(q.size, side(x), loud),
    open(q, x = 0) { // many at once are each a little quieter
      const now = performance.now(); bangs = bangs.filter(t => now - t < 700); sounds.bang(q.size, side(x), loud / (1 + bangs.length * 0.22)); bangs.push(now); if (g.race()?.sky) { const k = g.race().sky; k.joy = Math.max(k.joy, 0.25 + q.size * 0.75); if (q.size > 0.95 && loud === 1) sounds.wow(); }
    },
    crackle: v => sounds.crackle(v * loud), plop: x => sounds.plop(side(x)),
  }), beach = createBeach(scene);

  function begin() {
    g.wake(); const { words, used } = g.words(), best = saved.sky.most; sky.clear(); loud = 1;
    g.launch({ text: used.join(''), color: saved.color, rivals: [], phase: 'go', news: best ? `Your biggest show had ${S.rockets(best)}.` : 'Every clean word fires a rocket.',
      sky: { words, used, show: S.createShow(), rack: [], n: 0, from: 0, text: -1, clean: true, shift: 0, joy: 0, time: 0, queue: [], until: 0, next: 1.2, poked: -9 } });
    nextText(g.race());
  }
  const pack = () => saved.pack;
  function fill(k) { while (k.rack.length < 5) { const t = k.used[k.planned ?? 0]; if (!t) return; const at = k.used.slice(0, k.planned ?? 0).join('').length; k.rack.push(...S.plan(t, pack(), k.n).map(r => ({ ...r, from: r.from + at, to: r.to + at }))); k.n += t.split(' ').length; k.planned = (k.planned ?? 0) + 1; } }
  function nextText(r) { const k = r.sky; k.from += k.text < 0 ? 0 : k.used[k.text].length; k.text++; k.to = k.from + k.used[k.text].length; k.clean = true; fill(k); $('type').ariaDescription = k.used[k.text]; }

  // ---- where rockets go. Everything in tuk units, up is minus
  const room = () => (scene.H - 50) / scene.s - GROUND;   // how high the sky is, below the buttons
  const radius = size => (21 + size * 45) * Math.min(1, Math.max(0.5, (room() - HORIZON) / 165));
  const up = (y, R) => { const lo = HORIZON + 8 + R * 0.55, hi = Math.max(lo, room() - R * 0.8); return -(lo + (hi - lo) * y); };
  function send(q, x, y, from = RACK) { const w = q.kind === 'words' ? Math.min(150, half() - 22) : radius(q.size); sky.launch({ ...q, R: w }, [from, -22], [x, up(y, q.kind === 'words' ? 34 : w)]); }

  // ---- typing
  const spare = r => r.run.i === r.sky.from && r.run.i > 0;   // a space after the last word of a text is a habit, not a slip
  function slipped(r) {
    const k = r.sky, q = k.rack[0], first = k.clean; k.clean = false; if (r.run.i >= q.from && !q.wet) q.wet = true;
    if (first && !k.told && !saved.sky.shows) { k.told = true; tell('That one got wet. The next one will fly!', 'low', 2600); }
  }
  function moved(r) { // called for every right letter
    const k = r.sky, q = k.rack[0], i = r.run.i; if (i < q.to) return; k.rack.shift(); k.shift = 1; const n = k.show.rockets + k.show.wet;
    if (S.fire(k.show, q, !q.wet)) { const w = Math.min(half() - 34, 270); send(q, ((n * 0.618 + 0.35) % 1 * 2 - 1) * w, (n * 0.382 + 0.5) % 1); const c = $('place').classList; c.remove('up'); void $('place').offsetWidth; c.add('up'); const b = saved.sky.most; if (b && !k.topped && k.show.rockets > b) { k.topped = true; tell('Your biggest show yet!', 'low good', 2400); sounds.win(); } }
    else if (!scene.calm) sky.launch(q, [RACK, -18], [RACK + (n % 2 ? 62 : -48), -(HORIZON - 14)], { dud: true });
    fill(k); if (i >= k.to) ended(r);
  }
  function ended(r) {
    const k = r.sky, clean = S.endText(k.show, k.clean), w = Math.min(half() - 45, 290), add = list => list.forEach(q => k.queue.push({ ...q, x: q.x * w, at: k.time + 0.7 + q.at }));
    if (clean) {
      k.queue = k.queue.filter(q => q.kind !== 'words'); add(S.finale(k.show.row, S.cheer(k.show.row, pack(), saved.name))); k.until = k.time + S.FINALE; sounds.finale(); const row = k.show.row;
      tell(row > 1 ? `${row} texts without a slip! Look up!` : 'Not one slip! Look up!', 'low good', 2900); $('say').textContent = 'Grand finale over the sea.';
      if (k.show.finales === 1 && !saved.sky.finales) setTimeout(() => { if (g.race() === r && r.phase === 'go') tell('Type on for more, or press X to stop.', 'low', 4600); }, (S.FINALE + 1) * 1000);
    } else { add(S.salute(k.show.texts)); news(one(['No slips in a text brings the finale.', 'Lovely! Here comes the next text.', 'Nice! On to the next one.']), 'low'); }
    nextText(r);
  }
  function poke(px, py) { // a tap on the sky throws a little one, just for fun
    const r = g.race(), k = r.sky, s = scene.s; if (k.time - k.poked < 0.14) return; k.poked = k.time; const w = half(), x = Math.max(16 - w, Math.min(w - 16, (px - scene.W / 2) / s)), y = Math.min(-(HORIZON + 22), (py - beach.base()) / s);
    sky.launch({ kind: 'pop', hue: one(S.HUES), size: 0.22, R: 20 }, [x * 0.7 + RACK * 0.3, -14], [x, y], { time: 0.42 });
  }

  // ---- one moment of it all
  function step(r, dt) {
    const k = r.sky, over = r.phase === 'end'; if (!over) r.clock += dt; k.time += dt; k.shift = Math.max(0, k.shift - dt * 4.5); k.joy = Math.max(k.time < k.until ? 0.95 : 0, k.joy - dt * 0.55);
    for (const q of k.queue) if (q.at <= k.time) { q.gone = true; send(q, q.x, q.y, q.x * 0.35 + RACK * 0.6); if (q.kind === 'giant') setTimeout(() => { if (g.race() === r) sounds.wow(); }, 1100); if (q.kind === 'words') setTimeout(() => { if (g.race() === r) sounds.hooray(loud); }, 950); } k.queue = k.queue.filter(q => !q.gone);
    if (over && (k.next -= dt) < 0) { k.next = rand(1.5, 2.8); const kind = one(['mum', 'willow', 'ring', 'palm', 'saturn', 'peony', 'cross', 'shape']); loud = Math.max(0, 0.5 - (k.time - k.ended) / 40); send({ kind, shape: one(['heart', 'star', 'smile', 'tuk']), hue: one(S.HUES), size: rand(0.45, 0.85) }, rand(-1, 1) * Math.min(half() - 40, 260), Math.random()); }   // it goes on quietly behind the result
    sky.step(dt, beach.base());
  }
  function world(dt) {
    const r = g.race(); if (!r?.sky) return; const k = r.sky, q = k.rack[0], done = r.phase === 'end';
    beach.draw(dt, { sky, time: k.time, color: r.color, look: saved.look, mud: g.mud, hat: scene.feast?.hat, rack: done ? [] : k.rack.slice(0, 4), shift: k.shift, gone: q ? Math.max(0, Math.min(1, (r.run.i - q.from) / (q.to - q.from))) : 0, spark: k.clean || done, joy: k.joy });
  }
  let shown = '';
  function hud(r) {
    const k = r.sky, text = String(k.show.rockets), strip = $('strip'), at = (r.run.i - k.from) / (k.to - k.from); if (text !== shown || $('place').firstChild.textContent !== text) $('place').firstChild.textContent = shown = text;
    strip.classList.toggle('spoilt', !k.clean); strip.style.setProperty('--burnt', `${at * 100}%`); strip.firstChild.style.transform = `translateX(${at * strip.clientWidth}px)`;
    if (r.clock - r.typed > (k.show.rockets ? 14 : 6) && k.time > k.until && $('paused').hidden) { r.typed = r.clock; news('No hurry. Type the yellow letter.', 'low'); }
  }

  // ---- when you have had enough
  function end(r) {
    const k = r.sky, s = k.show, n = s.rockets, { before, best } = S.keepShow(saved, s), slips = M.missedLetters(r.run); r.phase = 'end'; r.ended = performance.now(); r.run.time = r.clock; k.ended = k.time; k.queue = []; k.joy = 1; loud = 0.5;
    g.keep(r, k.used, false); if (best && before) { sounds.win(); } else sounds.end(); sounds.hooray(0.8);
    $('headline').textContent = best && before ? 'Your biggest show yet!' : s.finales > 1 ? 'What a night!' : n > 9 ? 'What a show!' : 'A lovely little show!';
    $('gap').textContent = `${S.rockets(n)} over the sea.${best && before ? ` Before, it was ${before}.` : ''}`; $('order').innerHTML = '';
    $('r-speed').textContent = n; $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = s.finales;
    $('advice').textContent = [`Your biggest rocket was for the word "${s.longest}".`, s.finales ? '' : 'Type a whole text without a slip for the grand finale.', slips.length ? `You slipped on: ${slips.join(', ')}.` : 'Not one slip.'].filter(Boolean).join(' '); g.save();
    g.finish(r);
  }
  return { begin, spare, slipped, moved, poke, step, world, hud, end };
}
