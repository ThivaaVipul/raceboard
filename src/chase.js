// Chase: a bus is behind you, there is no finish line, and what counts is how far you get. No page code in here, so all of
// it can be tested in Node. Distances are in letters: every right letter drives you 5 metres on.
import { get, put } from './dare.js';
import { lookOf, codeOf } from './look.js';
import { cleanName } from './rooms.js';

export const METRES = 5, GEAR = 12;          // seconds between one gear of the bus and the next
const FIRST = 0.75, STEP = 0.1;              // first gear, and what each one adds, as a part of your own usual speed
const LEARN = 8;                             // somebody new: the bus only follows for this long, to see how fast they type
export const SLIP = 2, BOOST = 3, CLEAN = 4; // letters lost by a slip, won by a boost, and the clean words a boost takes

const perSecond = wpm => Math.max(10, wpm) * 5 / 60;
// The bus. `room` is as far behind as it can ever be, about 7 seconds, so it always stays in sight. `usual` null: not known yet.
export function createBus(usual) { const c = { base: null, at: 0, gear: 0, clean: 0, room: 0 }; if (usual != null) meet(c, usual); else c.room = 16; c.at = -c.room * 0.55; return c; }
function meet(c, wpm) { c.base = perSecond(wpm); c.room = Math.max(14, c.base * 7); }
export const lead = (c, i) => i - c.at;                                   // at 0 it has you
export const nearness = (c, i) => Math.min(1, Math.max(0, lead(c, i) / c.room));   // 1: far behind, 0: caught
export const busSpeed = c => (c.base || 0) * (FIRST + STEP * c.gear) * 12;   // in words a minute
export function near(c, i, k) { c.at = i - k * c.room; }                  // a friend told us where they are
// One moment of driving. Says 'caught', 'gear' when the bus shifts up, or nothing.
export function drive(c, i, now, dt) {
  if (c.base == null) {
    if (now < LEARN) { c.at = i - c.room * 0.55; return ''; }
    const old = c.room; meet(c, i / 5 / (now / 60)); c.at = i - Math.max(old, c.room) * 0.55; c.from = now;
  }
  const gear = Math.floor((now - (c.from || 0)) / GEAR), up = gear > c.gear; c.gear = gear;
  c.at = Math.max(c.at + busSpeed(c) / 12 * dt, i - c.room);
  return c.at >= i ? 'caught' : up ? 'gear' : '';
}
export function slip(c, again) { if (!again) c.at += SLIP; c.clean = 0; c.dirty = true; }   // the same letter wrong again costs nothing more
export function word(c) { // a word is done. True when it earns a boost
  if (c.dirty) { c.dirty = false; return false; }
  if (++c.clean < CLEAN) return false; c.clean = 0; c.at -= BOOST; return true;
}

export function far(letters) { const m = Math.round(letters) * METRES; return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(2)} km`; }
// Words without an end: every text once in a random order, the ones you have not seen lately first, then all over again.
export function* endless(texts, seen, random = Math.random) {
  const mix = list => list.map(t => [random(), t]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  yield* mix(texts.filter(t => !seen.includes(t))); yield* mix(texts.filter(t => seen.includes(t))); for (;;) yield* mix(texts);
}
// What the strip at the top leads to: your best, a friend's mark, or else the next 500 metres.
export const nextGoal = (i, marks) => Math.min(...[...marks.filter(m => m > i), (Math.floor(i / 100) + 1) * 100]);

// Every town keeps its own best. Before there was more than the bus, one number was kept: that one belongs to Colombo.
export function firstChase(saved) {
  const c = saved.chase, ok = n => Number.isFinite(n) && n > 0, had = typeof c?.best === 'number' ? { colombo: c.best } : c?.best && typeof c.best === 'object' ? c.best : {};
  saved.chase = { best: Object.fromEntries(Object.entries(had).filter(([, n]) => ok(n))), runs: Number.isFinite(c?.runs) ? c.runs : 0 };
}
export function keepChase(saved, place, letters) { const before = saved.chase.best[place] || 0, best = letters > before; saved.chase.runs++; if (best) saved.chase.best[place] = letters; return { before, best }; }

// "Get further than me": a link with who drove, where (a number below 8, as `color` is) and how far. Egg delivery uses it too.
export const makeMark = (kind, { name, color, look, count, place = 0 }) => `#${kind}-${encodeURIComponent(name).replace(/[!'()*~._-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase())}.${put(color + place * 8, 1)}${put(codeOf(look), 2)}${put(count, 3)}z`;
export function readMark(kind, hash) { // or null when it is cut short or made up
  const m = hash.match(/^#([a-z]+)-([^.]+)\.([\w-])([\w-]{2})([\w-]{3})z$/); if (m?.[1] !== kind) return null;
  let name; try { name = cleanName(decodeURIComponent(m[2])); } catch { return null; }
  const count = get(m[5]); return name && count > 0 ? { name, color: get(m[3]) % 8, place: get(m[3]) >> 3, look: lookOf(get(m[4])), count } : null;
}
export const makeChase = o => makeMark('chase', { ...o, count: o.letters });
export const isChase = hash => hash.startsWith('#chase-');
export function readChase(hash) { const m = readMark('chase', hash); if (!m) return null; const { count, ...rest } = m; return { ...rest, letters: count }; }
