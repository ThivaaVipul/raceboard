// The rules of Lantern night: the eight shapes, what every line of words does to the lantern, how it turned out, and how a lantern fits
// into a link. No page code in here, so all of it can be tested in Node.
import { get, put } from './dare.js';

// ---- the shapes. A shape is six lines: one for the sticks, one for the string, two for the paper, one for the tails and one for the
// candle. {a} is the colour of the paper, {b} the second colour, which goes with it.
export const KINDS = ['bend', 'tie', 'paste', 'trim', 'tails', 'light'];
export const HUES = ['red', 'yellow', 'green', 'blue', 'pink', 'white'], SECOND = [1, 0, 1, 5, 5, 3];
export const SHAPES = [ // hue: the colour of the first one you make
  { id: 'star', name: 'Star', hue: 0, lines: ['bend the bamboo sticks', 'tie the five corners', 'paste the {a} paper', 'and {b} in the middle', 'cut the long tails', 'light the candle'] },
  { id: 'eight', name: 'Eight corners', hue: 1, lines: ['bend thin sticks into a frame', 'tie all the eight corners', 'glue {a} paper on the sides', 'a {b} square in front', 'cut four paper tails', 'now light it up'] },
  { id: 'lotus', name: 'Lotus', hue: 4, lines: ['bend soft round petals', 'tie them at the bottom', 'dress them in {a} paper', 'and two {b} leaves', 'cut some thin tails', 'let the lotus glow'] },
  { id: 'fish', name: 'Fish', hue: 3, lines: ['bend one long round body', 'tie the fins to the body', 'paste {a} paper scales', 'give it {b} fins', 'cut tails like water weeds', 'light it and let it swim'] },
  { id: 'moon', name: 'Moon', hue: 5, lines: ['bend a big thin moon', 'tie a little star inside', 'cover the moon in {a}', 'the star gets {b} paper', 'cut long shiny tails', 'light up the moon'] },
  { id: 'butterfly', name: 'Butterfly', hue: 2, lines: ['bend four round wings', 'tie the wings together', 'paste {a} paper on them', 'put {b} spots on the wings', 'cut two curly tails', 'light it and see it fly'] },
  { id: 'elephant', name: 'Elephant', hue: 4, lines: ['bend a big round belly', 'tie on the ears and the trunk', 'cover it in {a} paper', 'a {b} cloth for its back', 'cut small tails for the feet', 'light the elephant'] },
  { id: 'tuk', name: 'Tuk tuk', hue: 0, lines: ['bend the roof and the front', 'tie on the round wheels', 'paste {a} paper on the body', 'add {b} lights and windows', 'cut tails for the wind', 'light it like a real tuk'] },
];
export const shape = id => SHAPES.find(x => x.id === id);
export const lines = (s, hue) => s.lines.map(t => t.replace('{a}', HUES[hue]).replace('{b}', HUES[SECOND[hue]]));

// ---- one lantern as a text: every step is a line of its own. from and to: where in the text it stands
export function plan(s, hue) {
  let at = 0; return lines(s, hue).map((text, i) => { const words = [], list = text.split(' '); let w = at; list.forEach((x, n) => { const end = w + x.length + (n < list.length - 1 ? 1 : 0); words.push({ from: w, to: end }); w = end; }); const step = { kind: KINDS[i], text, words, from: at, to: w }; at = w; return step; });
}

// ---- how it turns out. mark: 2 not one slip, so it gets extra patterns, 1 a few wrinkles, 0 many of them
export const markOf = slips => slips ? slips < 5 ? 1 : 0 : 2;
export const wrinkles = mark => [6, 2, 0][mark];   // how many you see on a finished one
export const verdict = mark => ['It has a face like mine!', 'Look at that light!', 'The best one in the street!'][mark];
export const nameOf = l => `${HUES[l.hue]} ${l.id === 'eight' ? 'eight-corner lantern' : shape(l.id).name.toLowerCase()}`;   // red star, pink lotus


// ---- what is kept. made: how many you made of every shape, best: the best of each, hung: the ones over your roof, the newest last.
// sent: the numbers of the ones you gave away with a link, so you cannot open your own gift.
export const ROOF = 7;
const whole = n => Number.isInteger(n) && n > 0 ? n : 0;
export const isLantern = l => !!l && !!shape(l.id) && Number.isInteger(l.hue) && !!HUES[l.hue] && [0, 1, 2].includes(l.mark);
const plain = l => ({ id: l.id, hue: l.hue, mark: l.mark });
export function firstLantern(saved) {
  const l = saved.lanterns, each = (x, top) => Object.fromEntries(SHAPES.filter(s => Number.isInteger(x?.[s.id]) && x[s.id] >= 0).map(s => [s.id, Math.min(top, x[s.id])]));
  saved.lanterns = { total: whole(l?.total), clean: whole(l?.clean), given: whole(l?.given), made: each(l?.made, 1e6), best: each(l?.best, 2), hung: (Array.isArray(l?.hung) ? l.hung : []).filter(isLantern).map(plain).slice(-ROOF), sent: (Array.isArray(l?.sent) ? l.sent : []).filter(x => typeof x === 'string').slice(-40) };
}
export const known = saved => Object.values(saved.lanterns.made).filter(Boolean).length;
export function nextLantern(saved, id) { // a new shape while there are new ones, then the one you made least, in the next colour
  const { made, hung } = saved.lanterns, last = hung.at(-1)?.id, s = shape(id) || SHAPES.filter(x => x.id !== last).reduce((a, x) => (made[x.id] || 0) < (made[a.id] || 0) ? x : a); return { shape: s, hue: (s.hue + (made[s.id] || 0)) % HUES.length };
}
export function keepLantern(saved, l) { // it hangs over your roof at once. The oldest makes room
  const k = saved.lanterns, first = !k.made[l.id]; k.total++; k.made[l.id] = (k.made[l.id] || 0) + 1; k.best[l.id] = Math.max(k.best[l.id] ?? 0, l.mark); if (l.mark === 2) k.clean++; k.hung = [...k.hung, plain(l)].slice(-ROOF); return { first };
}
export function giveAway(saved, l, sent) { // the newest one like it leaves the roof
  const k = saved.lanterns, i = k.hung.findLastIndex(x => x.id === l.id && x.hue === l.hue && x.mark === l.mark); if (i < 0) return false; k.hung.splice(i, 1); k.given++; const seen = saved.yard?.seen; if (seen) seen.lanterns = Math.min(seen.lanterns, k.hung.length); if (sent) k.sent = [...k.sent, sent].slice(-40); return true;
}
export const many = n => `${n} ${n === 1 ? 'lantern' : 'lanterns'}`;

// ---- inside a link: a number from 1 to 144, or two letters
export const packLantern = l => 1 + (SHAPES.findIndex(s => s.id === l.id) * 6 + l.hue) * 3 + l.mark;
export function readLantern(n) { if (!Number.isInteger(n) || n < 1 || n > 144) return null; const k = n - 1; return { id: SHAPES[Math.floor(k / 18)].id, hue: Math.floor(k / 3) % 6, mark: k % 3 }; }
// Every lantern in a yard: how many are your own and how many are gifts, then two letters each
export const packLanterns = (own, gifts) => own.length || gifts.length ? put(gifts.length * 8 + own.length, 1) + [...own, ...gifts].map(l => put(packLantern(l), 2)).join('') : '';
export function readLanterns(s) { // null when something is missing
  if (!s) return { own: [], gifts: [] }; const n = get(s[0]), own = n % 8, gifts = Math.floor(n / 8); if (!n || s.length !== 1 + (own + gifts) * 2) return null;
  const all = Array.from({ length: own + gifts }, (_, i) => readLantern(get(s.slice(1 + i * 2, 3 + i * 2)))); return all.includes(null) ? null : { own: all.slice(0, own), gifts: all.slice(own) };
}
