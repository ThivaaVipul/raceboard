// "Beat my time": a whole race inside a link, so a friend can chase you whenever they like, with no server and no end
// date. It holds who drove, which text it was and when each word was done. No page code in here.
import { fingerprint, speed } from './model.js';
import { cleanName } from './rooms.js';

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const put = (n, size) => { let s = ''; for (let i = 0; i < size; i++) { s = ABC[n % 64] + s; n = Math.floor(n / 64); } return s; };
export const get = s => [...s].reduce((n, c) => n * 64 + ABC.indexOf(c), 0);
const ends = text => [...text].flatMap((c, i) => c === ' ' ? [i] : []);   // where each word but the last is over

// `at` is when each letter was typed, `color` a number below 8, `place` one below 4. The z at the end is there because some apps leave the
// last sign out of a link when it is not a letter.
// What the tuk wears hides in four kinds of space behind the name. Copies of the game from before that trim them off.
const BLANKS = ' \t\n\v\f\r';
export function makeDare({ name, color, look = [], place = 0, touch, text, at }) {
  const total = Math.round(at.at(-1) * 1000), who = encodeURIComponent(name + (look.some(Boolean) ? look.map(n => BLANKS[n]).join('') : '')).replace(/[!'()*~._-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  return `#beat-${who}.${put(fingerprint(text) % 2 ** 24, 4)}${put(color + (touch ? 8 : 0) + place * 16, 1)}${put(total, 4)}${ends(text).map(i => put(Math.min(4095, Math.round(at[i] * 1000 / total * 4095)), 2)).join('')}z`;
}
export const isDare = hash => hash.startsWith('#beat-');
// Gives back the race, or null when a link is cut short, made up, or about a text that is no longer here.
export function readDare(hash, packs) {
  const m = hash.match(/^#beat-([^.]+)\.([\w-]{4})([\w-])([\w-]{4})((?:[\w-]{2})*)z$/); if (!m) return null;
  let name, look; try { const who = decodeURIComponent(m[1]); name = cleanName(who); look = [...who.match(/[ \t\n\v\f\r]{4}$/)?.[0] || '    '].map(c => BLANKS.indexOf(c)); } catch { return null; }
  for (const [pack, { texts }] of Object.entries(packs)) {
    const text = texts.find(t => put(fingerprint(t) % 2 ** 24, 4) === m[2]); if (!text) continue;
    const stops = ends(text), time = get(m[4]) / 1000, car = get(m[3]), wpm = speed(text.length, time);
    if (!name || m[5].length !== stops.length * 2 || !(wpm > 1 && wpm < 1000)) return null;
    const times = []; let from = -1, t = 0;
    [...stops.map((i, k) => [i, get(m[5].slice(k * 2, k * 2 + 2)) / 4095 * time]), [text.length - 1, time]].forEach(([to, end]) => {
      const start = t; for (let i = from + 1; i <= to; i++) times.push(start + (end - start) * (i - from) / (to - from)); from = to; t = end;
    });
    if (times.some((x, i) => x < (times[i - 1] ?? 0))) return null;
    return { name, look, pack, text, color: car % 8, touch: car % 16 > 7, place: Math.floor(car / 16), time, wpm, times: times.map((x, i) => x + i * 1e-6), };
  }
  return null;
}
