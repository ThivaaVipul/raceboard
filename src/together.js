// Chase with friends: one chaser behind the whole room, and the last tuk left wins. It is as fast as each driver usually
// types, so a slow typer can win too. No page or network code in here, so all of it can be tested in Node.
// The database rules know only races. So a chase travels in numbers they already allow, and they need no change.
import { endless } from './chase.js';
import { seeded } from './daily.js';

// The start of a race says for each driver how many letters they skip, a whole number. In a chase it is 1 and a bit,
// and the bit is the driver's usual speed in thousandths. 999 is somebody whose speed nobody knows yet.
export const gridFor = players => Object.fromEntries(players.map(p => [p.uid, 1 + (p.usual ? Math.min(300, Math.max(10, Math.round(p.usual))) : 999) / 1000]));
export const isChase = race => Object.values(race?.grid || {}).some(x => x % 1 !== 0);
export function usualIn(race, uid) { const n = Math.round((race.grid[uid] % 1) * 1000); return n === 999 ? null : n; }

// Where a driver is: `p` holds the letters typed in sixteenths and, behind them, how close the chaser is, from 0 (it has
// you) to 1 (far behind). TAIL is in every `p` of a game that knows this chase, in races too: older games send none.
export const TAIL = 2 ** -20, FURTHEST = 2559;
export const knows = p => ((p.p || 0) * 1024) % 1 !== 0;
export const packSpot = (i, k) => (Math.min(FURTHEST, i) + Math.round(Math.min(1, Math.max(0, k)) * 63) / 64) / 16 + TAIL;
export function unpackSpot(p) { const n = Math.floor(p * 1024); return { i: n >> 6, k: (n & 63) / 63 }; }

// In a race the smallest time wins, in a chase the longest. Turned round, everything that counts races counts chases as well.
const HOUR = 3600;
export const toTime = lasted => Math.min(HOUR - 0.01, Math.max(0.01, HOUR - lasted)), lasted = t => HOUR - t;

// The same words for everybody, without an end. The first text comes with the start.
export function* wordsFor(race, code, packs) {
  yield race.text; const texts = (Object.values(packs).find(p => p.texts.includes(race.text)) || Object.values(packs)[0]).texts;
  for (const t of endless(texts.filter(t => t !== race.text), [], seeded(`${code} ${race.n}`))) yield t;
}
