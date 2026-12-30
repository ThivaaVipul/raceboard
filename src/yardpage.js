// The page around your yard: a button for everything that can stand in it, and the line that says how to get more.
import * as A from './yardart.js';
import { DOGS, dog } from './chasers.js';
import { hen } from './hen.js';
import * as G from './gifts.js';
import { cleanName, makeCode } from './rooms.js';
import { plate } from './food.js';
import { meal } from './cook.js';
import { cleanLine, finished } from './parrot.js';
import { lantern } from './lanternart.js';
import * as B from './beds.js';
import * as F from './boatart.js';
import * as N from './nightart.js';
import { basketBack, basketFront, crow, lying, scarecrow } from './patchart.js';
import { giveAway, nameOf } from './lantern.js';
import { hello as greeting } from './hours.js';
import { THINGS, TOTAL, closest, levelOf, look, newCount, news, newsLine, nextUp, tell, thing, total } from './yard.js';

const $ = id => document.getElementById(id);
const el = (tag, set = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, set); e.append(...kids); return e; };
// One small picture for every button, 78 by 56, with as much on it as you have.
const at = (c, x, y, k, draw) => { c.save(); c.translate(x, y); c.scale(k, k); draw(c); c.restore(); };
const PICTURE = {
  cups(c, n) { for (const [i, x, y, k] of [[n - 3, 12, 14, 1.6], [n - 2, 40, 14, 1.6], [n - 1, 23, 8, 2.1]]) if (i >= 0) at(c, n === 1 ? 20 : n === 2 && i === 0 ? 34 : x - 2, y - 2, k, q => A.cup(q, i)); },
  hens(c, n) { if (n > 4) return at(c, 42, 50, 1.02, q => hen(q, { coat: 3, walk: 1.2 })); if (n > 1) at(c, 24, 46, 0.84, q => hen(q, { coat: 1, walk: 1.2 })); at(c, n > 1 ? 50 : 38, 50, n > 1 ? 0.92 : 1.05, q => hen(q, { walk: 1.2 })); if (n > 2) at(c, 4, 37, 1.2, q => A.chick(q, 1)); },
  rockets(c, n) { at(c, 9, 2, 0.95, q => A.crate(q, n)); },
  stamps(c, n) { for (let i = 0; i < Math.min(3, n); i++) at(c, n === 1 ? 17 : n === 2 ? 3 + i * 38 : [4, 40, 18][i], n === 1 || i === 2 ? 5 : 13, n === 1 || i === 2 ? 2 : 1.55, q => A.plate(q, [0, 3, 7][i], i === 2)); },
  trophies(c) { at(c, 12, 1, 1.82, A.trophy); },
  tree(c, n) { const k = [0, 1.5, 0.86, 0.6, 0.46, 0.34][n]; at(c, 39 - 95 * k, 54 - 174 * k, k, q => A.araliya(q, n)); },
  dog(c) { at(c, 35, 53, 0.92, q => dog(q, 0, 0.3, DOGS[0])); },
  line(c, n) { c.strokeStyle = '#fff7e6'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(2, 7); c.quadraticCurveTo(39, 13, 76, 7); c.stroke(); for (let i = 0; i < Math.min(3, n); i++) at(c, n === 1 ? 24 : n === 2 ? 11 + i * 29 : 1 + i * 26, 8, 0.98, q => A.washed(q, [0, 1, 4][i])); },
  swing(c, n) { if (n > 1) return at(c, 18, 2, 1.02, q => { q.save(); q.translate(3, 17); A.tyre(q); q.restore(); A.boy(q); }); c.fillStyle = '#c9a77a'; c.fillRect(38, 0, 2.400, 20); at(c, 18, 13, 1.24, A.tyre); },
  pots(c, n) { if (n > 1) at(c, 6, 9, 1.05, q => A.pot(q, 1)); if (n > 2) at(c, 44, 9, 1.05, q => A.pot(q, 3)); at(c, 20, 1, 1.28, q => A.pot(q, 0)); },
  food(c) { const p = PICTURE.last || { id: 'dhal', marks: [2, 2, 2] }; at(c, 38, 36, 0.72, q => plate(q, meal(p.id).dishes.map((d, i) => ({ id: d.id, mark: p.marks[i], n: 1 })))); },
  tea(c) { at(c, 11, 1, 1.4, A.table); },
  lanterns(c, n) { const own = PICTURE.own?.length ? PICTURE.own : [{ id: 'star', hue: 0, mark: 2 }]; for (const [i, x, y, k] of n > 2 ? [[3, 14, 0, 0.32], [2, 64, 0, 0.32], [1, 39, 0, 0.4]] : n > 1 ? [[2, 21, 0, 0.37], [1, 57, 0, 0.37]] : [[1, 39, 0, 0.4]]) at(c, x, y, k, q => lantern(q, own.at(-i) || own[0], { lit: true, string: 8 })); },
  lantern(c) { at(c, 39, 0, 0.4, q => lantern(q, PICTURE.gift || { id: 'lotus', hue: 4, mark: 2 }, { lit: true, string: 8 })); },
  garden(c, n) { if (n > 1) { at(c, n > 2 ? 24 : 39, 57, 0.56, q => { q.translate(-40, -102); scarecrow(q); }); if (n > 2) at(c, 45, 25, 0.62, crow); if (n > 2) at(c, 60, 51, 0.5, vegetables); return; } at(c, 39, 52, 1.14, vegetables); },
  boats(c, n) { const ids = PICTURE.pond?.length ? PICTURE.pond : ['news']; for (const [i, x, y, k] of n > 2 ? [[2, 22, 27, 0.5], [1, 56, 27, 0.5], [0, 39, 46, 0.62]] : n > 1 ? [[1, 22, 34, 0.54], [0, 53, 45, 0.6]] : [[0, 39, 42, 0.82]]) { const id = ids.at(-1 - i) || ids[0]; at(c, x, y, k, q => { q.save(); q.translate(-46, -50); F.boat(q, id, o => F.sheet(o, id)); q.restore(); q.strokeStyle = '#8fe0d4'; q.lineWidth = 3; q.lineCap = 'round'; q.beginPath(); q.moveTo(-36, 3); q.quadraticCurveTo(-18, 9, 0, 4); q.quadraticCurveTo(18, 0, 36, 4); q.stroke(); }); } },
  stories(c, n) { at(c, n > 1 ? 4 : 23, n > 1 ? 13 : 1, n > 1 ? 1.1 : 1.4, N.storm); at(c, n > 1 ? 17.2 : 39.8, n > 1 ? 38.3 : 33, n > 1 ? 1 : 1.3, q => { q.fillStyle = '#ffb52e'; q.beginPath(); q.ellipse(0, 0, 2.2, 4.4, 0, 0, 7); q.fill(); q.fillStyle = '#fff6cf'; q.beginPath(); q.ellipse(0, 1.2, 1.1, 2.4, 0, 0, 7); q.fill(); }); if (n > 2) at(c, 39, -3, 0.82, q => N.sheeted(q, -0.6, false)); if (n > 1) at(c, n > 2 ? 41 : 54, n > 2 ? 49 : 44, n > 2 ? 0.74 : 1.25, q => N.owl(q, false)); },
  mango(c, n) { at(c, 5, 0, 1.44, q => A.basket(q, n)); },
  lamp(c) { for (const [x, y, k] of [[3, 26, 1.5], [46, 26, 1.5], [18, 28, 2.6]]) at(c, x, y, k, q => { A.lamp(q); q.translate(13.4, 1.6); A.flame(q, 1); }); },
  balloon(c, n) { for (const [i, x, y, a] of [[1, 9, 7, -0.25], [2, 43, 6, 0.25], [0, 25, 1, 0]]) if (i < n) at(c, x, y, 1.15, q => { q.strokeStyle = '#fff7e6'; q.lineWidth = 1; q.beginPath(); q.moveTo(13, 33); q.lineTo(39 - x - a * 20, 52); q.stroke(); A.balloon(q, i); }); },
  parrot(c) { at(c, 14, 1, 1.6, q => A.parrot(q, null)); },
  elephant(c) { at(c, 8, 0, 1.52, A.elephant); },
  ball(c, n) { for (const [i, x, y, k] of [[1, 2, 22, 1.8], [2, 45, 22, 1.8], [0, 18, 8, 2.5]]) if (i < n) at(c, x, y, k, q => { A.ball(q, i); A.roundness(q); }); },
  kites(c, n) { if (n > 1) at(c, 36, 2, 0.66, q => A.kite(q, 1)); at(c, n > 1 ? 4 : 16, 1, 0.78, q => A.kite(q, 0)); },
};
const vegetables = q => { basketBack(q); for (const [id, x, y, a] of [['pumpkin', -9, -17, -0.1], ['brinjal', 12, -17, 0.4], ['chilli', 3, -13, -0.3], ['tomato', 15, -13, 0]]) { q.save(); q.translate(x, y); q.rotate(a); q.scale(0.62, 0.62); lying(q, id); q.restore(); } basketFront(q); };
function picture(id, n) {
  const cv = el('canvas', { width: 156, height: 112 }), c = cv.getContext('2d'); cv.ariaHidden = 'true'; c.scale(2, 2); PICTURE[id](c, Math.max(1, n));
  if (!n) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(151,141,176,.94)'; c.fillRect(0, 0, 78, 56); } return cv;   // not here yet: only its shape
}

export function createYardPage(game) { // game: { saved, save, sounds, wake, show, view, home, leave, calm, yard, colors, share, toast, touch, room }
  const { saved } = game; let on = null, told = newCount(saved), guest = null, chosen = null, after = null, net = null, asked = -1e9, asking = false, dealing = false; const yard = game.yard({ moved, sky: () => { if (game.view() === 'yard' && !on && !guest && !yard.busy) hello(); }, view: () => game.view() === 'yard' });
  const say = t => { $('yard-say').textContent = t; }, arrows = () => { const [l, r] = yard.sides(); $('yard-left').hidden = !l; $('yard-right').hidden = !r; };
  const kind = id => G.gift(id), upper = t => t[0].toUpperCase() + t.slice(1);
  function hello() {
    if (guest) return say(guest.gave ? `${guest.name} will find it when they look at their yard. Come back tomorrow with another gift.` : `Drag to look around. Tap anything. Then leave ${guest.name} a gift.`); const { hour, kind: air } = yard.heavens; say(`${greeting(hour, air)} ${total(saved) < 3 ? 'This is your place. What you do in the game fills it up.' : 'Drag to look around. Tap anything.'}`); }
  // ---- three tabs under the picture: what you can do here, what you have, and your friends
  const TABS = ['play', 'things', 'friends']; let tab = 'play';
  function turn(id, focus) { tab = id; $('yard-tabs').style.setProperty('--at', TABS.indexOf(id)); for (const t of TABS) { const is = t === id, b = $(`tab-${t}`); b.ariaSelected = String(is); b.tabIndex = is ? 0 : -1; $(`yard-${t}`).hidden = guest ? t !== 'friends' : !is; } if (focus) $(`tab-${id}`).focus(); }
  for (const [i, id] of TABS.entries()) { $(`tab-${id}`).onclick = () => { game.wake(); if (tab !== id) game.sounds.pop(i); badge(id, 0); turn(id); }; }
  $('yard-tabs').addEventListener('keydown', e => { const i = TABS.indexOf(tab), to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: 2 }[e.key]; if (to == null) return; e.preventDefault(); e.stopPropagation(); const id = TABS[(to + 3) % 3]; badge(id, 0); turn(id, true); });
  function badge(id, n) { const b = $(`tab-${id}`); b.classList.toggle('new', n > 0); b.dataset.n = n; if (n) b.ariaLabel = `${b.textContent}, ${n} new`; else b.removeAttribute('aria-label'); }
  function upNext() { // what comes next, and how far you are
    const t = closest(saved), b = $('next-up'); if (!t) { b.className = 'all'; b.replaceChildren(el('span', {}, el('b', { textContent: 'Everything is here!' }), el('small', { textContent: 'All of it, from all your races. What a yard!' }))); b.onclick = null; b.disabled = true; return; }
    const n = t.count(saved) || 0, goal = t.steps[levelOf(saved, t)], bar = el('i'); bar.style.setProperty('--k', n / goal); b.disabled = false; b.className = ''; b.replaceChildren(picture(t.id, levelOf(saved, t)), el('span', {}, el('b', { textContent: `Next up: ${t.name}` }), el('small', { textContent: nextUp(saved, t) }), ...goal > 1 ? [bar] : [])); b.onclick = () => { game.wake(); up(); yard.show(t.id); };
  }
  const WILD = { peacock: 'The peacock thinks that this is his yard. Tap him and he opens his tail.', pond: 'The lotus pond. Tap the water and a fish jumps.', squirrel: 'He steals the mangoes and thinks nobody has seen it.' };   // they live here, nobody has to win them
  // Amma and Thatha ask, and then there is a button on the picture. A second tap on them does the same.
  const JOBS = { amma: [() => 'Cook with Amma', () => game.cook()], thatha: [() => 'Make a lantern', () => game.lantern()], nangi: [() => 'Fold a paper boat', () => game.boat()], achchi: [() => 'Tell a ghost story', () => game.story()], garden: [() => ({ ripe: 'Pick them', sow: 'Plant seeds', water: 'Water the garden', weed: 'Pull the weeds' })[B.state(saved).mood], () => game.garden()] };
  function offer(id) { const text = !guest && JOBS[id]?.[0](), b = $('yard-ask'); b.hidden = !text; if (text) { b.textContent = text; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } }
  $('yard-ask').onclick = () => { game.wake(); JOBS[on]?.[1](); }; $('yard-cook').onclick = () => { game.wake(); game.cook(); }; $('yard-lantern').onclick = () => { game.wake(); game.lantern(); }; $('yard-boat').onclick = () => { game.wake(); game.boat(); }; $('yard-story').onclick = () => { game.wake(); game.story(); }; $('yard-garden').onclick = () => { game.wake(); if (B.todo(saved)) return game.garden(); up(); yard.show('garden'); };
  function mark(id) { on = id; offer(id); lesson(id === 'parrot' && !guest && saved.yard.gifts.n.parrot > 0); for (const b of [...$('things').children, ...guest ? [] : $('gifts').children]) b.ariaPressed = String(b.dataset.id === id); }
  function draw(fresh) {
    PICTURE.last = saved.cook.last; PICTURE.own = saved.lanterns.hung; PICTURE.pond = saved.boats.pond;
    upNext(); $('yard-count').textContent = `${total(saved)} of ${TOTAL}`; $('things').replaceChildren(...THINGS.map(t => {
      const n = levelOf(saved, t), all = t.steps.length, b = el('button', { type: 'button', className: n ? '' : 'none', ariaPressed: 'false', ariaLabel: `${t.name}, ${n} of ${all}` }, picture(t.id, n), el('span', { textContent: t.name }), el('small', { textContent: `${n}/${all}` }));
      b.dataset.id = t.id; b.classList.toggle('full', n === all); b.classList.toggle('new', fresh.some(x => x.id === t.id)); b.onclick = () => { game.wake(); up(); yard.show(t.id); }; return b;
    }));
  }
  function cards(fresh = []) { // the gifts: the ones you got, or at a friend's place the ones you can give
    const { n } = saved.yard.gifts, mine = saved.lanterns.hung.at(-1); PICTURE.gift = guest ? mine : saved.yard.gifts.lanterns.at(-1); $('gifts-title').textContent = !guest ? 'Gifts from friends' : guest.gave ? '' : `Leave ${guest.name} a gift`; $('gifts-title').hidden = $('gifts').hidden = !!guest?.gave;
    $('gifts').replaceChildren(...G.GIFTS.map(t => {
      const m = guest ? t.id === 'lantern' && !mine ? 0 : 1 : n[t.id], b = el('button', { type: 'button', className: m ? '' : 'none', ariaPressed: String(!!guest && chosen === t.id), ariaLabel: guest ? m ? t.name : `${t.name}, you have none yet` : `${t.name}, ${m}` }, picture(t.id, Math.min(m, t.max)), el('span', { textContent: t.name }), ...guest ? [] : [el('small', { textContent: String(m) })]);
      b.dataset.id = t.id; b.classList.toggle('new', !guest && fresh.some(x => x.id === t.id)); b.onclick = () => { game.wake(); if (guest) return m ? choose(t.id) : say('You have no lantern to give yet. Go to your own yard, tap Thatha and make one.'); up(); yard.show(t.id); }; return b;
    })); give();
  }
  function give() { const b = $('yard-give'); b.hidden = !guest; if (!guest) return; b.textContent = guest.gave ? 'See my own yard' : dealing ? 'Leaving it' : chosen ? `Leave ${chosen === 'lantern' ? `your ${nameOf(saved.lanterns.hung.at(-1))}` : kind(chosen).one}` : 'Choose a gift first'; b.disabled = dealing || !guest.gave && !chosen; for (const x of $('gifts').children) x.disabled = dealing; }
  function choose(id) { chosen = id; game.sounds.pop(2); if (id === 'lantern') say(`Your ${nameOf(saved.lanterns.hung.at(-1))} leaves your roof and hangs here.`); for (const b of $('gifts').children) b.ariaPressed = String(b.dataset.id === id); give(); }
  const up = () => { if (matchMedia('(max-height:480px)').matches) scrollTo({ top: 0, behavior: game.calm() ? 'instant' : 'smooth' }); };
  function sign(ask, then) { // a name is needed once
    if (saved.name) return then(); after = then; $('sign-ask').textContent = ask; $('sign').hidden = false; $('sign-name').focus(); $('sign').scrollIntoView({ block: 'center' });
  }
  $('sign').addEventListener('submit', e => { e.preventDefault(); const name = cleanName($('sign-name').value); if (!name) return $('sign-name').focus(); saved.name = name; game.save(); $('sign').hidden = true; $('sign-name').blur(); const f = after; after = null; f?.(); });
  function send() {
    saved.yard.code ||= makeCode(); game.save(); asked = performance.now(); game.share(`Come and see my yard on Raceboard! Walk around, tap things and leave me a gift.\n${location.origin}${location.pathname}${G.makeYard(saved, Object.keys(game.colors).indexOf(saved.color))}`); say('Whoever opens your link can walk around here and leave you a gift. You find it the next time you look.');
  }
  $('yard-send').onclick = () => { game.wake(); sign('Your name, so your friend knows whose yard it is', send); };
  async function leave() { // the gift goes into their mailbox first, then you see it arrive
    const g = guest, id = chosen, light = id === 'lantern' ? saved.lanterns.hung.at(-1) : null; if (!g || !id || dealing) return; if (!navigator.onLine) return game.toast('You are offline. Leaving a gift needs the internet.', 4000); dealing = true; give();
    try { net ||= await import('./post.js'); await net.leave(g.code, G.packGift(id, saved, light)); } catch (e) { console.warn('Raceboard: gift', e); if (guest === g) game.toast('Your gift did not get there. Check your internet and try again.', 5000); dealing = false; return give(); }
    dealing = false; G.gave(saved, g.code); if (light) giveAway(saved, light); game.save(); if (guest !== g) return; g.gave = true; const from = Math.min(g.gifts[id], kind(id).max - 1); cards(); up(); if (!matchMedia('(max-height:480px)').matches) $('stage').scrollIntoView({ block: 'nearest' });
    game.sounds.join(); yard.give({ id, lantern: light, from, to: from + 1, who: { name: saved.name, color: saved.color, look: saved.look }, shout: `For ${g.name}!`, line: `You left ${g.name} ${light ? `your ${nameOf(light)}` : kind(id).one}!` }); $('yard-title').focus({ preventScroll: true });
  }
  $('yard-give').onclick = () => { game.wake(); if (guest?.gave) { history.replaceState(null, '', location.pathname); return open(); } sign(`Your name, so ${guest.name} knows who the gift is from`, leave); };
  async function check() { // did somebody leave something? Only once your yard has been sent to a friend, and at most once a minute
    if (!saved.yard.code || asking || !navigator.onLine || performance.now() - asked < 60000) return; asking = true; asked = performance.now();
    try { net ||= await import('./post.js'); const fresh = G.take(saved, await net.look(saved.yard.code), Object.keys(game.colors)); if (fresh.length) { game.save(); arrived(fresh); } } catch (e) { console.warn('Raceboard: gifts', e); } asking = false;
  }
  function arrived(fresh) {
    page.paint(); if (game.view() === 'yard' && !guest) { const list = brought(); game.save(); page.paint(); cards(list); badge('friends', tab === 'friends' ? 0 : list.length); for (const v of list) yard.give(v); } else if (game.view() === 'home') { game.sounds.join(); game.toast(`${G.news(fresh)} Look in your yard.`, 5000); }
  }
  const brought = () => G.visits(saved).map(v => ({ ...v, shout: `${v.who.name}!` }));
  function moved(what, x) { // the yard tells what happened in it
    if (what === 'gift') { mark(guest ? null : x.id); say(x.line); }
    else if (what === 'spot' && WILD[x]) { mark(x); say(WILD[x]); }
    else if (what === 'spot' && guest) { mark(x); if (x === 'garden') return say(guest.beds ? `The garden of ${guest.name}: ${B.names(guest.beds.filter(Boolean).map(b => b.id)) || 'three empty beds'}.` : `The garden of ${guest.name}. Nothing grows here yet.`); say(x === 'parrot' && guest.line ? `The parrot of ${guest.name} says: "${guest.line}"` : x === 'tuk' ? `The tuk of ${guest.name}. Tap it for the horn.` : x === 'amma' ? `The Amma of ${guest.name}. She likes visitors.` : x === 'thatha' ? `The Thatha of ${guest.name}. He makes the lanterns.` : x === 'nangi' ? `The little sister of ${guest.name}. She waits for the rain.` : x === 'achchi' ? `The Achchi of ${guest.name}. She knows every ghost by name.` : kind(x) ? `${guest.gifts[x] ? 'Gifts from friends.' : 'Your gift!'}` : G.guestLine(guest.name, x, guest.levels[x])); }
    else if (what === 'spot' && kind(x)) { mark(x); say(`${G.giftLine(saved, x)}${x !== 'parrot' || !saved.yard.gifts.n.parrot ? '' : saved.yard.line ? ` ${saved.yard.gifts.n.parrot > 1 ? 'They say' : 'It says'}: "${saved.yard.line}"` : ` Teach ${saved.yard.gifts.n.parrot > 1 ? 'them' : 'it'} to talk!`}`); }
    else if (what === 'spot' && JOBS[x]?.[0]() && on === x) JOBS[x][1]();
    else if (what === 'spot') { mark(x); say(x === 'tuk' ? 'Your tuk, parked at home. Tap it for the horn.' : x === 'amma' ? 'Amma wants to cook with you. Tap her again, or tap the button.' : x === 'thatha' ? 'Thatha makes paper lanterns. Tap him again, or tap the button.' : x === 'nangi' ? `${yard.heavens.now?.rain > 0.5 ? 'It rains, and the stream is full! Nangi' : 'Nangi'} wants to float a paper boat. Tap her again, or tap the button.` : x === 'achchi' ? `${yard.heavens.cut ? 'The light is gone, so' : 'Achchi knows eight ghost stories, and'} she wants to tell you one${yard.heavens.cut ? '' : ' by candle light'}. Tap her again, or tap the button.` : x === 'garden' ? `${B.state(saved).line}${closest(saved)?.id === 'garden' ? ` ${nextUp(saved, thing('garden'))}` : ''}` : tell(saved, thing(x))); }
    else if (what === 'new') { mark(x.id); say(thing(x.id).got(x.to, saved)); } else if (what === 'end') { mark(null); hello(); } else if (on) { mark(null); hello(); } arrows();
  }
  // ---- teaching the parrot: it repeats every word you finish, and then the whole line
  let typed = ''; const field = $('teach-line');
  function lesson(open) { if ($('teach').hidden === !open) return; $('teach').hidden = !open; if (open) { field.value = typed = saved.yard.line; } else { if (document.activeElement === field) field.blur(); yard.teach(false); } }
  field.addEventListener('focus', () => { yard.teach(true); field.select(); }); field.addEventListener('blur', () => yard.teach(false));
  field.addEventListener('input', () => { const word = finished(typed, field.value); typed = field.value; if (word) yard.hear(word); });
  $('teach').addEventListener('submit', e => {
    e.preventDefault(); game.wake(); const line = cleanLine(field.value), had = saved.yard.line; if (!line && !had) return field.focus(); saved.yard.line = line; game.save(); field.value = typed = line; field.blur(); up(); yard.see('parrot'); yard.learn(line);
    say(line ? `Your parrot is learning: "${line}" It says it to everybody who opens the link to your yard. Send it again so they hear it.` : 'Your parrot has forgotten it.');
  });
  function open(place) {
    guest = chosen = null; own(); const list = look(saved), visits = brought(); told = 0; badge('things', list.length); badge('friends', visits.length); turn(visits.length ? 'friends' : list.length ? 'things' : 'play'); badge(tab, 0); game.save(); game.wake(); game.show('yard'); $('toast').classList.remove('on'); draw(list); cards(visits); yard.open(list, visits); water(true); jobs(); mark(null); check(); if (game.calm() && visits.length) say(visits.map(v => v.line).join(' ')); else if (visits.length && !list.length && !game.calm()) say('Listen, a tuk is coming!'); else if (list.length && !game.calm()) say(list.length > 1 ? 'Look what is new here!' : thing(list[0].id).got(list[0].to, saved)); else hello(); arrows();
    $('yard-title').focus({ preventScroll: true }); if (place && !list.length && !visits.length) yard.see(place);
  }
  function own() { // what only the owner sees
    game.sounds.voices(); jobs();
    for (const id of ['yard-tabs', 'yard-send', 'yard-invite']) $(id).hidden = !!guest; turn(tab); $('sign').hidden = true; after = null; $('yard-title').firstChild.textContent = guest ? `${guest.name}'s yard ` : 'My yard ';
  }
  function call(v) { // you came in through a friend's link
    if (v.code === saved.yard.code) { history.replaceState(null, '', location.pathname); open(); return game.toast('This is your own yard. Send the link to a friend.', 4500); }
    guest = { ...v, gave: G.gaveToday(saved, v.code) }; chosen = null; dealing = false; own(); game.show('yard'); $('yard-count').textContent = `${THINGS.reduce((s, t) => s + (v.levels[t.id] || 0), 0)} of ${TOTAL}`; cards(); const names = Object.keys(game.colors);
    yard.open([], [], { n: { ...v.levels, ...v.gifts }, gate: v.gate, color: names[v.color] || 'red', look: v.look, name: v.name, lanterns: v.lanterns, plate: v.plate, line: v.line, beds: v.beds, pond: v.pond }); mark(null); hello(); arrows(); $('yard-title').focus({ preventScroll: true });
  }
  const stage = $('stage'), here = e => { const b = stage.getBoundingClientRect(); return [e.pointerId, e.clientX - b.left, e.clientY - b.top]; }, mine = e => game.view() === 'yard' && !e.target.closest?.('button');
  stage.addEventListener('pointerdown', e => { if (!mine(e) || e.button > 0 || !e.isPrimary) return; game.wake(); stage.setPointerCapture(e.pointerId); yard.down(...here(e)); });
  stage.addEventListener('pointermove', e => { if (game.view() === 'yard') yard.move(...here(e)); });
  stage.addEventListener('pointerup', e => { if (game.view() === 'yard') yard.up(...here(e)); }); stage.addEventListener('pointercancel', e => { if (game.view() === 'yard') yard.up(...here(e), true); });
  $('yard-left').onclick = () => { game.wake(); yard.look(-1); }; $('yard-right').onclick = () => { game.wake(); yard.look(1); };
  addEventListener('keydown', e => { if (game.view() !== 'yard' || e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); yard.look(e.key === 'ArrowLeft' ? -1 : 1); });
  $('yard-go').onclick = () => open(); $('yard-done').onclick = () => game.home();
  addEventListener('visibilitychange', () => { if (!document.hidden && !game.room() && game.view() !== 'race') check(); });
  function light(v) { // somebody sent you a lantern in a link: it comes the way all gifts come
    history.replaceState(null, '', location.pathname); if (saved.lanterns.sent.includes(v.key)) { open('lanterns'); return game.toast('This is the lantern you gave away. Send the link to a friend.', 5000); }
    if (!G.receive(saved, v)) { open('lantern'); return game.toast(`The lantern from ${v.name} hangs here already.`, 4500); } game.save(); open();
  }
  // The garden goes on by the clock. When it rains in the yard while you look, that waters it too
  let watered = 0, grown = '', wetter = false, gone = false; function water(now) { const t = performance.now(), wet = yard.heavens.now?.rain > 0.5; if (wet !== wetter) { wetter = wet; if (!now) jobs(); } if (yard.heavens.cut !== gone) { gone = yard.heavens.cut; if (!now) { jobs(); if (!on && !guest) say(gone ? 'The light is gone! Achchi lights a candle and knows a ghost story.' : 'And the light is back!'); } } if (!now && t - watered < 3000 || !saved.garden.beds.some(Boolean)) return; watered = t; if (grown !== String(saved.garden.seen)) { grown = String(saved.garden.seen); if (!now) game.save(); } B.tend(saved); if (yard.heavens.now?.rain > 0.5 && (now || !yard.busy)) { const dry = saved.garden.beds.some(b => b && b.wet < Date.now() + 36e5 * (B.RAIN - 1)); B.shower(saved); if (dry) { game.save(); jobs(); if (!guest && !now && !on) say('It rains, and that waters the garden for you.'); } } }
  const jobs = () => { for (const [id, t] of Object.entries(game.jobs())) $(`yard-${id}`).lastElementChild.textContent = t; const b = $('yard-garden'), { mood } = B.state(saved); b.classList.toggle('new', mood === 'ripe'); $('yard-boat').classList.toggle('new', yard.heavens.now?.rain > 0.5); $('yard-story').classList.toggle('new', !!yard.heavens.cut); };
  const page = {
    heavens: yard.heavens, world: dt => { water(); yard.draw(dt); }, get sky() { const { light, now } = yard.heavens; return { dark: (light?.lamps ?? 0) > 0.6 && !light.up, rain: now?.rain || 0, cut: !!yard.heavens.cut, set: yard.heavens.set }; }, open, light, visit: call, check,
    paint() { B.tend(saved); const n = newCount(saved) + G.unseen(saved), { mood } = B.state(saved), calls = mood === 'ripe' ? 'something is ripe' : mood === 'water' ? 'the garden is thirsty' : ''; $('yard-go').classList.toggle('news', n > 0 || !!calls); $('yard-go').ariaLabel = ['My yard', n ? `${n} new ${n === 1 ? 'thing' : 'things'}` : '', calls].filter(Boolean).join(', '); },
    award() { // on the result screen: what came to your yard with this race
      const n = newCount(saved); if (n <= told) return; told = n; const line = newsLine(saved), [x] = news(saved).slice(-1), b = el('button', { type: 'button', className: 'key', textContent: 'Look', ariaLabel: 'Look at my yard' }); b.onclick = () => { game.leave(); open(); };
      const cv = picture(x.id, x.to); cv.style.width = '78px'; $('won').append(el('li', { className: 'yard' }, cv, el('p', {}, el('small', { textContent: n > 1 ? 'In your yard' : 'My yard' }), el('b', { textContent: n > 1 ? `${n} new things` : line })), ...game.room() ? [] : [b])); $('won').hidden = false; $('say').textContent += ` ${line}.`;
    },
  };
  return page;
}
