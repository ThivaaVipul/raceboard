// The road trip's page: a map of the island with a stamp for every town, and the stamp that lands on the result.
import { CHASERS } from './chasers.js';
import { PLACES } from './places.js';
import { drawTuk } from './scene.js';
import { GOLD, ROUTE, golds, isOpen, newTrip, nextLeg, stamps } from './trip.js';

const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
const svg = (tag, set) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); return e; };
// one small picture for each town's stamp, 24 by 24
const ART = {
  colombo: 'M11 22h2l.6-10c2.600-.5 3.800-2.300 2.600-5C14.500 8 13.300 5.500 12 1.500 10.700 5.500 9.500 8 7.800 7c-1.200 2.700 0 4.500 2.600 5z',
  galle: 'M8.500 22l1.200-12H9V8h1V4.800L12 2l2 2.800V8h1v2h-.7l1.200 12zM7 5L1.500 3v4.500zM17 5l5.500-2v4.500z',
  ella: 'M1 6h22v14H1zM3.500 20v-6a2.300 2.300 0 0 1 4.600 0v6zM9.700 20v-6a2.300 2.300 0 0 1 4.600 0v6zM15.900 20v-6a2.300 2.300 0 0 1 4.600 0v6z',
  nuwaraeliya: 'M11.200 22c0-4 .2-7.500-.3-10.500C5.500 11.500 3 8 2 4c5.500 0 9 2 10 6.300C13 6 16.500 4 22 4c-1 4-3.500 7.500-8.900 7.500-.4 3-.3 6.500-.3 10.500z',
  kandy: 'M12 1l1 3.500 5 4h-2V11l6 4.500h-3V22H5v-6.500H2L8 11V8.500H6l5-4zM10.400 22v-3.500a1.600 1.600 0 0 1 3.200 0V22z',
  sigiriya: 'M1 21l3.500-3L6 8l2.500-3.500h7.500L19 8l1.500 10L23 21z',
  trincomalee: 'M1.500 15.500C3.500 8.500 9.500 5 14.500 6.800L18 3.500l.4 4.700c2.600 2 3.900 4.600 4.100 6.800-2-1-4.300-1.600-6.400-1.300L14.500 17.500 12.800 14C8.500 13.700 5.500 15 4 19.500c-.6-1.700-1.200-2.800-2.500-4z',
  jaffna: 'M10.800 22l.5-10.500C8 12 5 11 3 13.500c-.4-4 2.500-6.500 5.700-6C6.700 5.500 8 3 12 2c4 1 5.300 3.500 3.300 5.500 3.200-.5 6.100 2 5.700 6-2-2.500-5-1.500-8.300-2L13.200 22z',
};
const stampArt = place => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ART[place]}"/></svg>`;
// the coast, by longitude and latitude, from Point Pedro clockwise
const COAST = [[80.23, 9.83], [80.5, 9.55], [80.82, 9.27], [80.95, 9.0], [81.19, 8.7], [81.24, 8.55], [81.36, 8.44], [81.43, 8.13], [81.56, 7.92], [81.7, 7.71], [81.83, 7.41], [81.88, 7.15], [81.84, 6.86], [81.7, 6.51], [81.33, 6.21], [81.12, 6.12], [80.8, 6.02], [80.59, 5.92], [80.42, 5.95], [80.2, 6.01], [80.08, 6.18], [79.99, 6.42], [79.94, 6.62], [79.84, 6.93], [79.82, 7.21], [79.79, 7.58], [79.7, 8.05], [79.76, 8.32], [79.87, 8.54], [79.93, 8.73], [79.9, 8.92], [79.7, 9.1], [80.02, 9.08], [80.1, 9.32], [80.12, 9.5], [80.36, 9.52], [80.1, 9.6], [79.88, 9.62], [79.86, 9.76], [80.04, 9.83]];
const W = 328, H = 330, at = ([x, y]) => [80 + (x - 79.6) * 79, 22 + (9.9 - y) * 74];
const SIDE = { colombo: 'l', galle: 'r', ella: 'r', nuwaraeliya: 'b', kandy: 'r', sigiriya: 'l', trincomalee: 'e', jaffna: 'r' };   // where the name goes
const smooth = pts => 'M' + pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return `${i ? '' : `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`}`; })[0] + pts.map((_, i) => { const p = pts[(i + 1) % pts.length], q = pts[(i + 2) % pts.length]; return `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }).join('') + 'Z';
const road = i => { const [a, b] = [at(ROUTE[i - 1].at), at(ROUTE[i].at)], bend = [0, -14, 26, 10, -9, 10, -9, 26][i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return `M${a}Q${(a[0] + b[0]) / 2 + (b[1] - a[1]) / l * bend} ${(a[1] + b[1]) / 2 - (b[0] - a[0]) / l * bend} ${b}`; };

export function createJourney(game) {
  const { saved } = game; let chosen = 0, parked = 0, moving = 0;
  const name = i => PLACES[ROUTE[i].place].name;
  // ---- the map, drawn once
  const map = svg('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }), land = smooth(COAST.map(at)), legs = ROUTE.slice(1).map((_, i) => svg('path', { d: road(i + 1), class: 'leg' }));
  map.append(svg('path', { d: land, class: 'shore' }), svg('path', { d: land, class: 'land' }));
  for (const [x, y, r] of [[80.72, 7.02, 34], [80.86, 6.86, 26], [80.62, 7.3, 20]]) { const [cx, cy] = at([x, y]); map.append(svg('ellipse', { cx, cy, rx: r, ry: r * 0.8, class: 'hill' })); }
  map.append(...legs); $('map').append(map);
  const towns = ROUTE.map(({ place, at: p }, i) => {
    const b = document.createElement('button'), [x, y] = at(p); b.type = 'button'; b.dataset.side = SIDE[place]; b.style.left = x / W * 100 + '%'; b.style.top = y / H * 100 + '%'; b.innerHTML = `<i></i><span>${name(i)}</span>`; b.onclick = () => choose(i); $('map').append(b); return b;
  });
  const car = document.createElement('canvas'); car.id = 'map-tuk'; car.width = car.height = 156; car.ariaHidden = 'true'; $('map').append(car);
  function put(x, y, left) { car.style.left = x / W * 100 + '%'; car.style.top = y / H * 100 + '%'; car.style.setProperty('--turn', left ? -1 : 1); }

  function draw() {
    const t = saved.trip, next = nextLeg(t);
    towns.forEach((b, i) => {
      const got = t.got[i], open = isOpen(t, i); b.className = got === GOLD ? 'gold' : got ? 'got' : open ? 'next' : 'shut'; b.classList.toggle('on', i === chosen); b.firstChild.innerHTML = got ? stampArt(ROUTE[i].place) : i + 1;
      b.ariaLabel = `${name(i)}, ${got === GOLD ? 'gold stamp' : got ? 'stamp' : open ? 'next town' : 'not reached yet'}`; if (i === chosen) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
    legs.forEach((p, i) => p.classList.toggle('done', t.got[i] > 0 && isOpen(t, i + 1)));
    const c = car.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 156, 156); c.setTransform(1, 0, 0, 1, 86, 146); drawTuk(c, { color: saved.color, look: saved.look, spin: 0.4, lane: 0, still: true });
    $('trip-count').textContent = `${stamps(t)} of ${ROUTE.length} stamps`; const got = t.got[chosen], open = isOpen(t, chosen);
    $('trip-say').textContent = !open ? `Get the ${name(next)} stamp first, then the road goes on.` : next === null && chosen === ROUTE.length - 1 ? `You drove all the way! ${golds(t) === ROUTE.length ? 'And every stamp is gold.' : 'Win in a town to turn its stamp gold.'}`
      : got === GOLD ? `${name(chosen)} is gold already. Race here again if you like.` : got ? `Win in ${name(chosen)} to turn its stamp gold.` : `${chosen ? '' : 'Eight short races, all the way to Jaffna. '}Come 2nd or better to get the ${name(chosen)} stamp. Win, and it is gold.`;
    $('trip-go').textContent = open ? `Race in ${name(chosen)}` : `Go to ${name(next)}`; $('trip-share').hidden = $('trip-new').hidden = next !== null; $('trip-more').classList.toggle('done', next === null); $('trip-new').textContent = 'New trip';
  }
  function choose(i) { game.wake(); game.sounds.key(i); chosen = i; if (isOpen(saved.trip, i) && !moving) { parked = i; const [x, y] = at(ROUTE[i].at); put(x, y); } draw(); }
  function drive(from, to) { // along the road to the next town
    const path = legs[to - 1], long = path.getTotalLength(), left = at(ROUTE[to].at)[0] < at(ROUTE[from].at)[0], t0 = performance.now(), run = ++moving;
    const go = now => { if (moving !== run || game.view() !== 'trip') return void (moving = 0); const k = Math.min(1, Math.max(0, (now - t0 - 350) / 1500)), e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2, p = path.getPointAtLength(long * e); put(p.x, p.y, left && k < 1); car.classList.toggle('go', k < 1); if (k < 1) return requestAnimationFrame(go); moving = 0; parked = to; game.sounds.horn(saved.color); }; requestAnimationFrame(go);
  }
  function open() {
    const next = nextLeg(saved.trip), last = chosen; game.wake(); chosen = next ?? ROUTE.length - 1; if (moving) moving = 0;
    if (!isOpen(saved.trip, parked)) parked = chosen; const from = chosen - 1 === last && saved.trip.got[last] && !game.calm() && next !== null ? last : chosen; const [x, y] = at(ROUTE[from].at); put(x, y); car.classList.remove('go'); parked = from;
    game.show('trip'); draw(); $('trip-title').focus({ preventScroll: true }); if (from !== chosen) drive(from, chosen);
  }
  $('trip-go').onclick = () => { if (isOpen(saved.trip, chosen)) { moving = 0; game.race(chosen); } else choose(nextLeg(saved.trip)); };
  $('trip-back').onclick = () => game.home(); $('road-trip').onclick = open;
  $('trip-share').onclick = () => game.share(`Raceboard road trip: I drove my tuk from Colombo to Jaffna. ${ROUTE.length} stamps, ${golds(saved.trip)} of them gold.\n${location.origin}${location.pathname}#trip`);
  let sure = 0;
  $('trip-new').onclick = () => { // asks once more, as the stamps go
    if (performance.now() - sure > 6000) { sure = performance.now(); $('trip-new').textContent = 'Yes, start over'; $('trip-say').textContent = 'A new trip starts with an empty stamp book, against your speed of today. The places you have reached stay open.'; return; }
    sure = 0; newTrip(saved); game.save(); chosen = parked = 0; put(...at(ROUTE[0].at)); draw(); scrollTo(0, 0); };

  return {
    open, place: () => ROUTE[chosen].place, name,
    clear() { $('stamp').hidden = true; },
    stamp(i, { now, had, opened, there }, place) { // on the result
      const town = name(i), next = nextLeg(saved.trip); $('stamp').hidden = false; $('stamp').className = !now ? 'none' : now === GOLD ? 'gold' : 'got'; $('stamp-art').innerHTML = `${stampArt(ROUTE[i].place)}<b>${town}</b>`;
      $('stamp-say').textContent = there ? 'You drove all the way from Colombo to Jaffna!' : !now ? had ? `Your ${town} stamp is safe.` : `${place === 3 ? 'So close! ' : ''}Come 2nd or better to get the ${town} stamp.` : had === GOLD ? `${town} was gold already.` : had ? now === GOLD ? `Your ${town} stamp is gold now!` : `You have the ${town} stamp. Win to turn it gold.` : now === GOLD ? `A gold stamp from ${town}!` : `You got the ${town} stamp!`;
      $('stamp-more').textContent = !now && !had ? 'The rivals drive a little slower next time.' : opened && ['ella', 'nuwaraeliya', 'sigiriya', 'trincomalee'].includes(ROUTE[i].place) ? `${town} is now on your start screen, with ${CHASERS[ROUTE[i].place].name} to chase you.` : !now || had || next === null ? '' : `Next stop: ${name(next)}.`;
      if (now > had) setTimeout(() => { if (game.view() === 'result') game.sounds.thump(); }, game.calm() ? 0 : 620);
      return next;
    },
  };
}
