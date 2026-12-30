// The page about you: your speed over time, a keyboard that shows which letters slip, and your best races.
import { MEALS } from './cook.js';
import { SHAPES } from './lantern.js';
import { STORIES } from './stories.js';
import { PLANTS, known as grown } from './beds.js';
import { far } from './chase.js';
import { CHASERS } from './chasers.js';
import { ALL, PLACES } from './places.js';
import { PACKS } from './texts.js';
import { BOOK } from './trip.js';
import { fingerprint } from './model.js';
import { bestRuns, hardLetters, practiceText, runsOn, scaleFor, slipRates, trend, usualLine } from './stats.js';

const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const el = (tag, set = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, set); e.append(...kids); return e; };
const svg = (tag, set) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); return e; };
const texts = new Map(Object.entries(BOOK).flatMap(([pack, p]) => p.texts.map(text => [fingerprint(text), { pack, text }])));
const say = c => c === ' ' ? 'space' : c, and = list => list.length > 1 ? `${list.slice(0, -1).join(', ')} and ${list.at(-1)}` : list[0];
function day(t) {
  if (!t) return 'Earlier'; const d = new Date(t * 1000), at = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()), ago = Math.round((at(new Date()) - at(d)) / 864e5);
  return ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(ago > 300 ? { year: 'numeric' } : {}) });
}

export function createProgress(game) {
  const { saved } = game; let runs = [], line = [], spots = [], at = -1;
  $('progress').onclick = () => { game.wake(); game.show('progress'); draw(true); $('progress-title').focus({ preventScroll: true }); };
  $('progress-back').onclick = () => game.home();
  $('drill').onclick = () => { const hard = hardLetters(saved.letters); game.begin(practiceText(PACKS[saved.pack].texts, saved.letters, saved.seen), `Slow down a little for ${and(hard.map(say))}.`); };

  function draw(fresh) {
    runs = runsOn(saved, game.touch); line = usualLine(runs);
    const n = runs.length, up = trend(runs), hard = hardLetters(saved.letters), rates = slipRates(saved.letters);
    $('p-usual').textContent = n ? Math.round(line.at(-1)) : '–'; $('p-best').textContent = saved.best ? Math.round(Math.max(saved.best, ...runs.map(r => r.w))) : '–'; $('p-races').textContent = saved.races;
    $('progress-say').textContent = !n ? 'Finish a race and your progress starts here.' : up == null ? n < 2 ? 'One more race and your line starts.' : 'Race a little more to see how much faster you get.'
      : up > 0 ? `You are ${up} words a minute faster than in your first races.` : up < 0 ? `Your last races were ${-up} words a minute slower than your first ones. It happens.` : 'You are as fast as in your first races.';
    $('speed-box').hidden = n < 2; $('letters-box').hidden = !Object.keys(saved.letters).length; $('best-box').hidden = !bestRuns(runs).length;
    if (n > 1) chart(fresh);
    // ---- best chases, and the towns that the road trip still has to open
    $('chase-box').hidden = !Object.keys(saved.chase.best).length;
    $('chases').replaceChildren(...ALL.map(p => {
      const open = game.reached().includes(p), best = saved.chase.best[p], b = el('button', { type: 'button', className: open ? '' : 'shut' }, el('i', { textContent: CHASERS[p].icon, ariaHidden: 'true' }), el('span', {}, PLACES[p].name, el('small', { textContent: best ? far(best) : open ? 'Not yet' : 'Road trip' })));
      b.onclick = () => open ? game.chase(p) : game.trip(); return el('li', {}, b);
    }));
    $('wheels-box').hidden = !saved.wheels.rides; $('p-ride').textContent = far(saved.wheels.best); $('p-rides').textContent = saved.wheels.rides;
    $('eggs-box').hidden = !saved.eggs.best; $('p-eggs').textContent = saved.eggs.best; $('p-shops').textContent = saved.eggs.shops; $('p-full').textContent = saved.eggs.full; $('eggs-go').onclick = game.eggs;
    $('sky-box').hidden = !saved.sky.rockets; $('p-rockets').textContent = saved.sky.rockets; $('p-most').textContent = saved.sky.most; $('p-finales').textContent = saved.sky.finales; $('sky-go').onclick = game.sky; $('garden-go').onclick = game.garden; $('boat-go').onclick = game.boat;
    $('cook-box').hidden = !saved.cook.plates; $('recipes').replaceChildren(...MEALS.map(m => { const n = saved.cook.made[m.id] || 0, best = saved.cook.best[m.id] || 0, b = el('button', { type: 'button', className: n ? '' : 'shut' }, el('span', {}, m.name, el('small', { textContent: n ? `Cooked ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}` : 'Not yet' })), el('i', { ariaHidden: 'true' }, el('b', { textContent: '★'.repeat(best) }), '★'.repeat(3 - best))); b.ariaLabel = `${m.name}, ${n ? `${best} of 3 dishes just right` : 'not cooked yet'}. Cook it.`; b.onclick = () => game.cook(m.id); return el('li', {}, b); }));
    $('boat-box').hidden = !saved.boats.trips; $('p-boats').textContent = saved.boats.trips; $('p-sea').textContent = saved.boats.sea; $('p-flowers').textContent = saved.boats.best;
    $('story-box').hidden = !saved.stories.told; $('tales').replaceChildren(...STORIES.map(m => { const n = saved.stories.heard[m.id] || 0, clean = saved.stories.best.includes(m.id), b = el('button', { type: 'button', className: n ? '' : 'shut' }, el('span', {}, m.name, el('small', { textContent: n ? `Told ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}` : 'Not yet' })), el('i', { ariaHidden: 'true' }, el('b', { textContent: clean ? '★' : '' }), clean ? '' : '★')); b.ariaLabel = `${m.name}, ${n ? `told ${n} ${n === 1 ? 'time' : 'times'}${clean ? ', without a slip' : ''}` : 'not yet'}`; b.onclick = () => { game.wake(); game.story(m.id); }; return el('li', {}, b); }));
    $('garden-box').hidden = !saved.garden.rounds; $('p-picks').textContent = saved.garden.picks; $('p-plants').textContent = `${grown(saved)} of ${PLANTS.length}`; $('p-stock').textContent = Object.values(saved.garden.stock).reduce((n, x) => n + x, 0);
    $('lantern-box').hidden = !saved.lanterns.total; $('shapes').replaceChildren(...SHAPES.map(m => { const n = saved.lanterns.made[m.id] || 0, clean = saved.lanterns.best[m.id] === 2, b = el('button', { type: 'button', className: n ? '' : 'shut' }, el('span', {}, m.name, el('small', { textContent: n ? `Made ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}` : 'Not yet' })), el('i', { ariaHidden: 'true' }, el('b', { textContent: clean ? '★' : '' }), clean ? '' : '★')); b.ariaLabel = `${m.name}, ${n ? clean ? 'made without a slip' : 'made' : 'not made yet'}. Make it.`; b.onclick = () => game.lantern(m.id); return el('li', {}, b); }));
    // ---- the keyboard
    $('heat').replaceChildren(...['qwertyuiop', 'asdfghjkl', 'zxcvbnm', ' '].map(row => el('div', {}, ...[...row].map(c => {
      const r = rates[c], k = el('button', { type: 'button', textContent: c === ' ' ? 'space' : c, className: r == null ? 'none' : r === 0 ? '' : Math.round(r) < 3 ? 'h1' : Math.round(r) < 7 ? 'h2' : 'h3' });
      const words = r == null ? `${say(c)}: not typed enough yet` : r === 0 ? `${say(c)}: no slips` : `${say(c)}: ${r < 1 ? 'less than 1 slip' : `${Math.round(r)} ${Math.round(r) === 1 ? 'slip' : 'slips'}`} in 100`;
      k.ariaLabel = words; k.onclick = k.onpointerenter = k.onfocus = () => { $('heat-say').textContent = words[0].toUpperCase() + words.slice(1) + '.'; }; return k;
    }))));
    $('heat-say').textContent = hard.length ? `You slip most on ${and(hard.map(say))}.` : 'No letter gives you trouble. Tap one to see it.';
    $('drill').hidden = !hard.some(c => c !== ' ');
    // ---- best races, and all of the latest in a plain table
    $('best').replaceChildren(...bestRuns(runs).map(r => {
      const x = texts.get(r.f), b = el('button', { type: 'button', disabled: !x }, el('b', { textContent: Math.round(r.w) }), el('span', {}, el('span', { textContent: x?.text || 'A text that is no longer here' }), el('small', { textContent: [day(r.t), x && PACKS[x.pack].name, `${r.a}% right`].filter(Boolean).join(', ') })), el('i', { textContent: x ? 'Race' : '' }));
      if (x) { b.ariaLabel = `${Math.round(r.w)} words a minute, ${day(r.t)}. Race it again: ${x.text}`; b.onclick = () => game.self(x.text); } return el('li', {}, b);
    }));
    $('latest').replaceChildren(...runs.slice(-20).reverse().map(r => el('tr', {}, ...[day(r.t), Math.round(r.w), r.a == null ? '–' : r.a + '%', r.p ? `${r.p} of ${r.of}` : '–'].map(v => el('td', { textContent: v })))));
  }

  // Every race is a dot, and the line is your usual speed: the mean of the last five.
  function chart(fresh) {
    const box = $('speed'), W = box.clientWidth, H = 176, L = 34, R = 34, T = 14, B = 26, n = runs.length; at = -1; $('speed-tip').hidden = true;
    const ticks = scaleFor(runs.map(r => r.w)), y = v => T + (H - T - B) * (1 - (v - ticks[0]) / (ticks.at(-1) - ticks[0])), x = i => L + 8 + (W - L - R - 8) * i / (n - 1), dot = n > 150 ? 2 : n > 60 ? 3 : 4;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, 'aria-hidden': 'true' });
    for (const v of ticks) { s.append(svg('path', { d: `M${L} ${y(v)}H${W}`, class: 'grid' })); const t = svg('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }); t.textContent = v; s.append(t); }
    const first = svg('text', { x: L, y: H - 6 }), last = svg('text', { x: W - R + 8, y: H - 6, 'text-anchor': 'end' }); first.textContent = runs[0].t ? day(runs[0].t) : 'First races'; last.textContent = runs[n - 1].t ? day(runs[n - 1].t) : 'Latest'; if (first.textContent !== last.textContent) s.append(first); s.append(last);
    s.append(svg('path', { class: 'cross', d: '' }));
    spots = runs.map((r, i) => ({ x: x(i), y: y(r.w), v: y(line[i]) }));
    for (const p of spots) s.append(svg('circle', { cx: p.x, cy: p.y, r: dot, class: 'race' }));
    const path = svg('path', { d: 'M' + spots.map(p => `${p.x.toFixed(1)} ${p.v.toFixed(1)}`).join('L'), class: 'usual', pathLength: 1 }); if (fresh) path.classList.add('grow'); s.append(path);
    const end = spots.at(-1), value = svg('text', { x: end.x + 9, y: end.v + 6, class: 'end' }); value.textContent = Math.round(line.at(-1)); s.append(svg('circle', { cx: end.x, cy: end.v, r: 5, class: 'tip' }), value, svg('circle', { r: 6, class: 'pick', cx: -999, cy: 0 }));
    box.replaceChildren(s); box.ariaLabel = `Speed in your last ${n} races, from ${Math.round(line[0])} to ${Math.round(line.at(-1))} words a minute. Use the arrow keys to go through them.`;
  }
  function pick(i) {
    const r = runs[i], p = spots[i], tip = $('speed-tip'), box = $('speed'); if (!p) return; at = i;
    box.querySelector('.cross').setAttribute('d', `M${p.x} 14V150`); box.querySelector('.pick').setAttribute('cx', p.x); box.querySelector('.pick').setAttribute('cy', p.y);
    tip.replaceChildren(el('b', { textContent: `${Math.round(r.w)} words a minute` }), el('span', { textContent: [day(r.t), r.a != null && `${r.a}% right`, r.p && `came ${r.p} of ${r.of}`].filter(Boolean).join(', ') }), el('span', { textContent: `Usual then: ${Math.round(line[i])}` }));
    tip.hidden = false; const w = tip.offsetWidth; tip.style.transform = `translate(${Math.max(0, Math.min(box.clientWidth - w, p.x < box.clientWidth / 2 ? p.x + 14 : p.x - w - 14))}px,${p.y > 88 ? 4 : 84}px)`;
  }
  const clear = () => { at = -1; $('speed-tip').hidden = true; $('speed').querySelector('.cross')?.setAttribute('d', ''); $('speed').querySelector('.pick')?.setAttribute('cx', -999); };
  const near = e => { const px = e.clientX - $('speed').getBoundingClientRect().left; pick(spots.reduce((b, p, i) => Math.abs(p.x - px) < Math.abs(spots[b].x - px) ? i : b, 0)); };
  $('speed').addEventListener('pointerdown', near); $('speed').addEventListener('pointermove', near);
  $('speed').addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') clear(); }); $('speed').addEventListener('blur', clear);
  $('speed').addEventListener('keydown', e => {
    const to = { ArrowLeft: at < 0 ? runs.length - 1 : at - 1, ArrowRight: at < 0 ? 0 : at + 1, Home: 0, End: runs.length - 1 }[e.key]; if (to == null) return;
    e.preventDefault(); pick(Math.max(0, Math.min(runs.length - 1, to))); $('say').textContent = [...$('speed-tip').children].map(x => x.textContent).join('. ');
  });
  let wide = 0; new ResizeObserver(() => { const w = $('speed').clientWidth; if (w && w !== wide && game.view() === 'progress' && runs.length > 1) chart(false); wide = w; }).observe($('speed'));
}
