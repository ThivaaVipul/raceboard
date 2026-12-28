// The page where you dress your tuk, and the card that says you have earned something.
import { drawTuk } from './scene.js';
import { ITEMS, PLAIN, SLOTS, almost, ask, newItems, nextItem, owns, soFar } from './look.js';

const $ = id => document.getElementById(id);
const el = (tag, set = {}, ...kids) => { const e = document.createElement(tag); Object.assign(e, set); e.append(...kids); return e; };
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500v10.500h-13V10zm2.600 0h4.800V7.500a2.400 2.400 0 0 0-4.800 0z"/></svg>';
const WINDOW = [[2, -46, 0.62], [4, -47, 0.47], [-60, -92, 1], [33, -36, 2]];   // the part of the tuk worth showing for each slot: middle and zoom

export function createGarage(game) {
  const { saved, wash } = game; let slot = 0, trying = null, fresh = [];
  function picture(w, h, at, n) {
    const cv = el('canvas', { width: w * 2, height: h * 2 }), c = cv.getContext('2d'), [x, y, k] = WINDOW[at], look = [...PLAIN]; look[at] = n; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.ariaHidden = 'true';
    c.setTransform(2 * k, 0, 0, 2 * k, w - x * 2 * k, h - y * 2 * k); drawTuk(c, { color: saved.color, look, spin: 0.4, lane: 0, still: true }); return cv;
  }
  function draw() {
    $('slots').style.setProperty('--at', slot); for (const i of $('slots').querySelectorAll('input')) i.checked = +i.value === slot;
    const mine = saved.look[slot], on = trying ? trying.n : mine;
    $('trims').replaceChildren(...[null, ...ITEMS.filter(x => x.slot === slot)].map((x, n) => {
      const has = !x || owns(saved, x), b = el('button', { type: 'button', className: has ? '' : 'locked' }, picture(92, 54, slot, n), el('span', { textContent: x ? x.name : 'Plain' }));
      b.ariaPressed = String(n === on); b.classList.toggle('new', !!x && fresh.includes(x.id));
      if (!has) { b.insertAdjacentHTML('beforeend', LOCK); b.ariaLabel = `${x.name}, locked. To get it, ${ask(x)}. ${soFar(saved, x)}`; }
      b.onclick = () => choose(x, n, has); return b;
    }));
    const got = ITEMS.filter(x => owns(saved, x)).length; $('garage-count').textContent = `${got} of ${ITEMS.length}`;
  }
  function choose(x, n, has) {
    game.wake(); trying = has ? null : x; if (has) { saved.look[slot] = n; game.save(); game.sounds.join(); game.hop(10); game.sparkle(); } else { game.sounds.pop(-1); game.hop(5); }
    const spot = document.activeElement?.parentNode === $('trims'); draw(); if (spot) $('trims').children[n].focus({ preventScroll: true });
    say(has ? x ? `${x.name}: on your tuk. Friends see it too.` : 'Plain it is.' : `Just trying it on. To keep ${x.name}, ${ask(x)}. ${soFar(saved, x)}`);
  }
  const say = t => { $('trim-say').textContent = t; };
  function hello() {
    if (wash.busy) return say('Your tuk is dirty. Rub it with your finger until it shines.');
    const x = nextItem(saved); say(x ? `Closest: ${x.name}. To get it, ${ask(x)}. ${soFar(saved, x)}` : 'You have everything. What a tuk!');
  }
  $('slots').innerHTML = SLOTS.map((s, i) => `<label><input type="radio" name="slot" id="slot-${i}" value="${i}"><span>${s.name}</span></label>`).join('');
  $('slots').addEventListener('change', e => { slot = +e.target.value; trying = null; game.wake(); game.sounds.key(4); draw(); hello(); });
  function open(at = slot) {
    slot = at; trying = null; fresh = news(); game.wake(); saved.peeked = [...saved.got]; game.save(); game.show('garage'); document.body.toggleAttribute('data-wash', wash.open()); draw(); hello(); $('garage-title').focus({ preventScroll: true });
  }
  const news = () => saved.got.filter(id => !(saved.peeked || []).includes(id));
  $('garage-go').onclick = () => { const first = ITEMS.find(x => news().includes(x.id)); open(first ? first.slot : slot); };
  $('garage-done').onclick = () => game.home();

  return {
    look: () => { if (trying && game.view() === 'garage') { const l = [...saved.look]; l[slot] = trying.n; return l; } return saved.look; },
    paint() { const n = news().length; $('garage-go').classList.toggle('news', n > 0); $('garage-go').ariaLabel = n ? `My tuk, ${n} new ${n === 1 ? 'thing' : 'things'} to put on` : 'My tuk'; trying = null; const dirty = wash.muddy(); $('garage-go').classList.toggle('muddy', dirty); if (dirty) $('garage-go').ariaLabel += '. It is muddy'; wash.close(); document.body.removeAttribute('data-wash'); },
    almost: () => almost(saved),
    clear() { $('won').hidden = true; $('won').replaceChildren(); },
    award() { // on the result screen: what you just earned, ready to put on
      const list = newItems(saved); if (!list.length) return false; game.save();
      for (const x of list) {
        const put = el('button', { type: 'button', className: 'key', textContent: 'Put it on', ariaLabel: `Put on ${x.name}` });
        put.onclick = () => { saved.look[x.slot] = x.n; saved.peeked = [...new Set([...(saved.peeked || []), x.id])]; game.save(); game.wake(); game.sounds.join(); game.hop(10); game.sparkle(); put.textContent = 'On'; put.disabled = true; for (const o of $('won').querySelectorAll(`[data-slot="${x.slot}"] .key:disabled`)) if (o !== put) { o.textContent = 'Put it on'; o.disabled = false; } };
        const row = el('li', {}, picture(84, 54, x.slot, x.n), el('p', {}, el('small', { textContent: 'You earned' }), el('b', { textContent: x.name })), put); row.dataset.slot = x.slot; $('won').append(row);
      }
      $('won').hidden = false; setTimeout(() => { if (game.view() === 'result') game.sounds.cup(); }, 900);
      $('say').textContent += ` New for your tuk: ${list.map(x => x.name).join(', ')}.`; return true;
    },
  };
}
