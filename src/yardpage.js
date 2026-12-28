// The page around your yard: a button for everything that can stand in it, and the line that says how to get more.
import * as A from './yardart.js';
import { DOGS, dog } from './chasers.js';
import { hen } from './hen.js';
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
  tea(c) { at(c, 11, 1, 1.4, A.table); },
  kites(c, n) { if (n > 1) at(c, 36, 2, 0.66, q => A.kite(q, 1)); at(c, n > 1 ? 4 : 16, 1, 0.78, q => A.kite(q, 0)); },
};
function picture(id, n) {
  const cv = el('canvas', { width: 156, height: 112 }), c = cv.getContext('2d'); cv.ariaHidden = 'true'; c.scale(2, 2); PICTURE[id](c, Math.max(1, n));
  if (!n) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(151,141,176,.94)'; c.fillRect(0, 0, 78, 56); } return cv;   // not here yet: only its shape
}

export function createYardPage(game) { // game: { saved, save, sounds, wake, show, view, home, leave, calm, yard }
  const { saved } = game; let on = null, told = newCount(saved); const yard = game.yard({ moved, view: () => game.view() === 'yard' });
  const say = t => { $('yard-say').textContent = t; }, arrows = () => { const [l, r] = yard.sides(); $('yard-left').hidden = !l; $('yard-right').hidden = !r; };
  function hello() { const t = closest(saved); say(`${total(saved) ? 'Drag to look around. Tap anything.' : 'This is your place. What you do in the game fills it up.'} ${t ? `Next up: ${t.name}. ${nextUp(saved, t)}` : 'Everything is here. What a yard!'}`); }
  function mark(id) { on = id; for (const b of $('things').children) b.ariaPressed = String(b.dataset.id === id); }
  function draw(fresh) {
    $('yard-count').textContent = `${total(saved)} of ${TOTAL}`; $('things').replaceChildren(...THINGS.map(t => {
      const n = levelOf(saved, t), all = t.steps.length, b = el('button', { type: 'button', className: n ? '' : 'none', ariaPressed: 'false', ariaLabel: `${t.name}, ${n} of ${all}` }, picture(t.id, n), el('span', { textContent: t.name }), el('small', { textContent: `${n}/${all}` }));
      b.dataset.id = t.id; b.classList.toggle('full', n === all); b.classList.toggle('new', fresh.some(x => x.id === t.id)); b.onclick = () => { game.wake(); yard.show(t.id); if (!matchMedia('(max-height:480px)').matches) return; scrollTo({ top: 0, behavior: game.calm() ? 'instant' : 'smooth' }); }; return b;
    }));
  }
  function moved(what, x) { // the yard tells what happened in it
    if (what === 'spot') { mark(x); say(x === 'tuk' ? 'Your tuk, parked at home. Tap it for the horn.' : x === 'amma' ? 'Amma. She always has something to say.' : tell(saved, thing(x))); }
    else if (what === 'new') { mark(x.id); say(thing(x.id).got(x.to, saved)); } else if (what === 'end') { mark(null); hello(); } else if (on) { mark(null); hello(); } arrows();
  }
  function open() {
    const list = look(saved); told = 0; game.save(); game.wake(); game.show('yard'); draw(list); yard.open(list); mark(null); if (list.length && !game.calm()) say(list.length > 1 ? 'Look what is new here!' : thing(list[0].id).got(list[0].to, saved)); else hello(); arrows();
    $('yard-title').focus({ preventScroll: true });
  }
  const stage = $('stage'), here = e => { const b = stage.getBoundingClientRect(); return [e.pointerId, e.clientX - b.left, e.clientY - b.top]; }, mine = e => game.view() === 'yard' && !e.target.closest?.('button');
  stage.addEventListener('pointerdown', e => { if (!mine(e) || e.button > 0 || !e.isPrimary) return; game.wake(); stage.setPointerCapture(e.pointerId); yard.down(...here(e)); });
  stage.addEventListener('pointermove', e => { if (game.view() === 'yard') yard.move(...here(e)); });
  stage.addEventListener('pointerup', e => { if (game.view() === 'yard') yard.up(...here(e)); }); stage.addEventListener('pointercancel', e => { if (game.view() === 'yard') yard.up(...here(e), true); });
  $('yard-left').onclick = () => { game.wake(); yard.look(-1); }; $('yard-right').onclick = () => { game.wake(); yard.look(1); };
  addEventListener('keydown', e => { if (game.view() !== 'yard' || e.altKey || e.ctrlKey || e.metaKey || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); yard.look(e.key === 'ArrowLeft' ? -1 : 1); });
  $('yard-go').onclick = open; $('yard-done').onclick = () => game.home();
  return {
    world: yard.draw, open,
    paint() { const n = newCount(saved); $('yard-go').classList.toggle('news', n > 0); $('yard-go').ariaLabel = n ? `My yard, ${n} new ${n === 1 ? 'thing' : 'things'}` : 'My yard'; },
    award() { // on the result screen: what came to your yard with this race
      const n = newCount(saved); if (n <= told) return; told = n; const line = newsLine(saved), [x] = news(saved).slice(-1), b = el('button', { type: 'button', className: 'key', textContent: 'Look', ariaLabel: 'Look at my yard' }); b.onclick = () => { game.leave(); open(); };
      const cv = picture(x.id, x.to); cv.style.width = '78px'; $('won').append(el('li', { className: 'yard' }, cv, el('p', {}, el('small', { textContent: n > 1 ? 'In your yard' : 'My yard' }), el('b', { textContent: n > 1 ? `${n} new things` : line })), ...game.room() ? [] : [b])); $('won').hidden = false; $('say').textContent += ` ${line}.`;
    },
  };
}
