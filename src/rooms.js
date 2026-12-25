// Rules of a room of friends. No page or network code in here, so all of it can be tested in Node.
export const MAX = 5;
const LETTERS = 'abcdefghjkmnpqrstuvwxyz';   // no i, l or o, which look alike when read out

export function makeCode() {
  return [...crypto.getRandomValues(new Uint32Array(6))].map(n => LETTERS[n % LETTERS.length]).join('');
}
export const codeFrom = hash => /^#[a-z]{6}$/.test(hash) ? hash.slice(1) : null;
export const cleanName = s => s.replace(/\s+/g, ' ').trim().slice(0, 14).trim();

// Everybody works this out alone from the same list, so it must not depend on who is asking.
export const inOrder = players => Object.entries(players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => a.joined - b.joined || (a.uid < b.uid ? -1 : 1));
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

// A race is over when everyone who is still in it has finished.
export function winnerOf(list, race) {
  const inIt = list.filter(p => p.race === race.n && race.grid?.[p.uid] != null);
  if (inIt.length < 2 || inIt.some(p => p.t == null)) return null;
  return inIt.reduce((a, b) => b.t < a.t ? b : a).uid;
}
