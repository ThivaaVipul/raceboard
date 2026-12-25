// Rules of a room of friends. No page or network code in here, so all of it can be tested in Node.
export const MAX = 5;
const LETTERS = 'abcdefghjkmnpqrstuvwxyz';   // no i, l or o, which look alike when read out

export function makeCode() {
  return [...crypto.getRandomValues(new Uint32Array(6))].map(n => LETTERS[n % LETTERS.length]).join('');
}
export const codeFrom = hash => /^#[a-z]{6}$/.test(hash) ? hash.slice(1) : null;
export const cleanName = s => s.replace(/\s+/g, ' ').trim().slice(0, 14).trim();

// Everybody works this out alone from the same list, so it must not depend on who is asking.
export const inOrder = players => Object.entries(players || {}).map(([uid, p]) => ({ uid, ...p, ...unpack(p.wins), ...unpackUsual(p.usual), joined: Math.floor(p.joined), say: unpackSay(p.joined) })).sort((a, b) => a.joined - b.joined || (a.uid < b.uid ? -1 : 1));
export function colorsFor(list, all) { // first come, first served; the rest get a free colour
  const got = {}, free = new Set(all), later = [];
  for (const p of list) free.has(p.color) ? (got[p.uid] = p.color, free.delete(p.color)) : later.push(p);
  for (const p of later) { const c = [...free][0] ?? all[0]; got[p.uid] = c; free.delete(c); }
  return got;
}

// How many letters of the text each player skips. Everybody starts on the line and drives the whole road, but in
// a fair race slower typers get a shorter text, so that everyone typing at their own usual speed would cross the
// finish together. Somebody whose speed is not known yet gets the whole text.
export function gridFor(text, players, fair) {
  const top = Math.max(0, ...players.map(p => p.usual || 0)), grid = {};
  for (const p of players) {
    let at = fair && top ? Math.floor(text.length * Math.min(0.6, 1 - (p.usual || top) / (top || 1))) : 0;
    while (at > 0 && text[at - 1] !== ' ') at--;
    grid[p.uid] = at;
  }
  return grid;
}
// How far along the road a player is, from 0 to 1, after `i` letters of the text when `from` were skipped.
export const along = (i, from, length) => Math.max(0, Math.min(1, (i - from) / (length - from || 1)));
export const say = names => names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0] || '';
export const isAre = names => `${say(names)} ${names.length > 1 ? 'are' : 'is'}`;
export const readyFor = (list, n) => list.filter(p => p.ready === n);

// ---- tournaments: 3, 5 or 7 races, with points for every finish
export const POINTS = [10, 7, 5, 3, 1], CUPS = [1, 3, 5, 7], NO_CUP = { v: 0, from: 0, races: 0, chase: false };
// There is no referee, so every player carries the tournament and their own points along. They travel inside `wins`,
// the one number with room to spare, so the database rules need no change: whole wins before the point, and after it
// v (which choice this is, the newest counts), from (its first race), races, round (tournaments repeat) and points.
// Chases, the other game of a room, are the numbers of races nobody can choose: 1 for single ones, 4, 6 and 8 for 3, 5 and 7.
export function pack({ wins = 0, v = 0, from = 0, races = 0, round = 0, points = 0, chase = false }) {
  if (chase) races = races > 1 ? races + 1 : 1;
  return Math.min(999, wins) + (v * 1e8 + from * 1e4 + races * 1e3 + round % 10 * 100 + points) / 1e11;
}
export function unpack(x = 0) {
  const wins = Math.floor(x), n = Math.round((x - wins) * 1e11), cut = (at, size) => Math.floor(n / at) % size;
  const d = cut(1e3, 10), chase = d === 1 || d > 0 && d % 2 === 0;
  return { wins, cup: { v: cut(1e8, 1e3), from: cut(1e4, 1e4), races: !chase ? d : d === 1 ? 0 : d - 1, chase, round: cut(100, 10), points: n % 100 } };
}
export const newer = (a, b) => a.v !== b.v ? a.v > b.v : a.from !== b.from ? a.from > b.from : a.races !== b.races ? a.races > b.races : !!a.chase && !b.chase;
export const sameCup = (a, b) => a.v === b.v && a.from === b.from && a.races === b.races && !!a.chase === !!b.chase;
export const agreed = list => list.reduce((best, { cup: { v, from, races, chase } }) => newer({ v, from, races, chase }, best) ? { v, from, races, chase: !!chase } : best, NO_CUP);
// Where race n stands in the tournament: { race: 2, of: 3, round: 0 }, or null when it does not count for one.
export const leg = (cup, n) => cup.races < 2 || n < cup.from ? null : { race: (n - cup.from) % cup.races + 1, of: cup.races, round: Math.floor((n - cup.from) / cup.races) % 10 };
export function pointsOf(p, cup, n) { // points from an older tournament are not worth anything
  const now = leg(cup, n); return now && sameCup(p.cup, cup) && p.cup.round === now.round ? p.cup.points : 0;
}
// `still`: how many are sure to come before you although they have no time yet, as those who still drive in a chase.
export const pointsFor = (t, times, still = 0) => t == null ? 0 : POINTS[times.filter(x => x < t).length + still] ?? 0;
// Most points first. Level on points: whoever was faster in the latest race.
export const standings = list => [...list].sort((a, b) => b.points - a.points || (a.t ?? Infinity) - (b.t ?? Infinity) || (a.uid < b.uid ? -1 : 1));

// What a tuk wears travels far behind the point of `usual`, a speed with one decimal: again no change to the rules.
export const packUsual = (speed, look) => speed == null ? null : Math.round(Math.min(399, speed) * 10) / 10 + look / 1e7;
export function unpackUsual(x) {
  if (typeof x !== 'number') return { look: 0 }; const n = Math.round(x * 1e7), look = n % 1e6; return { usual: (n - look) / 1e7, look };
}

// ---- the horn and reactions
export const SAYS = ['', 'horn', '😂', '🔥', '😭', '👏'];
// The latest one travels behind the point of `joined`, a time in whole milliseconds, where a number that size has
// exactly 12 bits to spare: a counter, so that the same one sent twice is noticed twice, then which one, then who it
// is for (0 is everybody, else a place in the list). Like the points, this needs no change to the database rules.
export const packSay = (seq, kind, to) => (seq % 64 * 64 + kind * 8 + to) / 4096;
export function unpackSay(joined) {
  const code = Math.round((joined - Math.floor(joined)) * 4096); return { code, kind: (code >> 3) % 8, to: code % 8 };
}

// A race is over when everyone who is still in it has finished.
export function winnerOf(list, race) {
  const inIt = list.filter(p => p.race === race.n && race.grid?.[p.uid] != null);
  if (inIt.length < 2 || inIt.some(p => p.t == null)) return null;
  return inIt.reduce((a, b) => b.t < a.t ? b : a).uid;
}
