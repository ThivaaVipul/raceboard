// Your best run of every text, kept letter by letter so you can race it again. No page code in here, so all of it can be
// tested in Node. A run is stored the way a challenge link holds it: small, and checked when it is read.
import { makeDare, readDare } from './dare.js';
import { fingerprint, speed } from './model.js';
import { BOOK } from './trip.js';

const key = (text, touch) => fingerprint(text).toString(36) + (touch ? 't' : '');   // phone and keyboard runs are kept apart
const read = (link, text, touch) => { const d = typeof link === 'string' ? readDare(link, BOOK) : null; return d && d.text === text && d.touch === touch ? d : null; };

export function firstGhosts(saved) { // forgets runs of texts that are no longer in the game
  const known = new Set(Object.values(BOOK).flatMap(p => p.texts).flatMap(t => [key(t, false), key(t, true)])), had = saved.ghosts;
  saved.ghosts = had && typeof had === 'object' && !Array.isArray(had) ? Object.fromEntries(Object.entries(had).filter(([k, v]) => known.has(k) && typeof v === 'string' && v.length < 400)) : {};
}
// Keeps this run if it is the fastest. Half a text (a fair race) or one we do not know is left out.
export function keepRun(saved, run, { color, look, touch }) {
  const { text, at } = run, link = makeDare({ name: 'me', color, look, touch, text, at }), now = read(link, text, touch), old = read(saved.ghosts[key(text, touch)], text, touch);
  if (!now || old && old.time <= now.time) return false;
  saved.ghosts[key(text, touch)] = link; return true;
}
// The run to race against, or null. Races from before runs were kept left only a speed: those are driven evenly.
export function bestOf(saved, text, touch) {
  const kept = read(saved.ghosts[key(text, touch)], text, touch), f = fingerprint(text), top = Math.max(0, ...saved.runs.filter(r => r.f === f && r.d === (touch ? 1 : 0)).map(r => r.w || 0));
  if (kept && kept.wpm > top - 0.06) return kept;
  if (!top) return null;
  const each = 12 / top; return { text, steady: true, wpm: speed(text.length, each * text.length), time: each * text.length, times: [...text].map((_, i) => each * (i + 1)) };
}
// How far ahead of the old run you are, in seconds, after `i` letters. Below zero is behind.
export const aheadBy = (best, i, now) => best.times[i - 1] - now;
