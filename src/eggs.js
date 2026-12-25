// Egg delivery: a stack of eggs on your roof, a shop every few words, and a slip breaks eggs. There is no clock: slow and
// careful gets further than fast and careless. No page code in here, so all of it can be tested in Node.
import { makeMark, readMark } from './chase.js';

export const TRAY = 6, TALL = 6;    // eggs in a tray, and the most trays that go on a roof
export const CARTON = 18;           // so many may break, then the hen has had enough
const ROAD = 34, FIRST = 22;        // letters from one shop to the next, at least. The first one is nearer
export const SHOPS = ['Egg Hoppers', 'Kottu Corner', 'Cake House', 'Short Eats', 'School Canteen', 'Rolls & Tea', 'Wedding Hall', 'Grand Hotel'];

export const traysFor = n => Math.min(n, TALL);
const stopAfter = (text, from, far) => { const i = text.indexOf(' ', from + far - 1); return i < 0 ? Infinity : i + 1; };   // always between two words
// n: which shop you are driving to. eggs: on the roof now. bill: what every shop got.
export const createTrip = text => ({ n: 1, eggs: TRAY, broken: 0, delivered: 0, bill: [], from: 0, stop: stopAfter(text, 0, FIRST) });
export const shopName = n => SHOPS[(n - 1) % SHOPS.length];
export const left = t => CARTON - t.broken;
export const risky = t => t.eggs > 0 && left(t) <= traysFor(t.n);   // the next slip ends it
// One egg falls from every tray, so a tall stack is worth more and costs more. Says how many fell.
export function slip(t, again) {
  if (again || !t.eggs || left(t) <= 0) return 0;     // the same letter wrong again costs nothing more
  const lost = traysFor(t.n); t.eggs -= lost; t.broken = Math.min(CARTON, t.broken + lost); return lost;
}
// At a shop: what is still whole counts, and one more tray goes on the roof.
export function arrive(t, i, text) {
  if (i < t.stop || left(t) <= 0) return null;
  const of = traysFor(t.n) * TRAY, got = { shop: shopName(t.n), eggs: t.eggs, of, full: t.eggs === of };
  t.bill.push(got); t.delivered += t.eggs; t.n++; t.eggs = traysFor(t.n) * TRAY; t.from = t.stop; t.stop = stopAfter(text, t.from, ROAD); return got;
}
export const eggs = n => `${n} ${n === 1 ? 'egg' : 'eggs'}`;

export function firstEggs(saved) { const e = saved.eggs, ok = n => Number.isFinite(n) && n > 0 ? n : 0; saved.eggs = { best: ok(e?.best), shops: ok(e?.shops), full: ok(e?.full), runs: ok(e?.runs) }; }
export function keepEggs(saved, t) { // `full`: shops that got every egg, all trips together
  const e = saved.eggs, before = e.best, best = t.delivered > before; e.runs++; e.full += t.bill.filter(b => b.full).length; if (best) { e.best = t.delivered; e.shops = t.bill.length; } return { before, best };
}
// "Carry more than me": the same kind of link as a chase, with eggs in place of letters.
export const makeEggs = o => makeMark('eggs', { ...o, count: o.eggs });
export const isEggs = hash => hash.startsWith('#eggs-');
export function readEggs(hash) { const m = readMark('eggs', hash); if (!m) return null; const { count, ...rest } = m; return { ...rest, eggs: count }; }
