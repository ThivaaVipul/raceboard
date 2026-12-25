// The daily race: one text and three rivals a day, the same for everyone, worked out from the date alone, so it needs
// no server. No page code in here, so all of it can be tested in Node.
import { driverTimes, ordinal } from './model.js';

// Day 1 is 25 December 2026, by the player's own calendar.
export const dayOf = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 11, 25)) / 864e5) + 1;

// The same words always give the same row of numbers.
export function seeded(words) {
  let a = 2166136261; for (const c of words) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function shuffle(list, random) {
  const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
// Every text comes once before any comes again. Adding texts changes the order from then on.
export function dailyText(pack, texts, n) {
  const size = texts.length, round = Math.floor((n - 1) / size), order = r => shuffle(texts.keys(), seeded(`${pack} ${r}`)), now = order(round);
  if (now[0] === order(round - 1).at(-1)) now.push(now.shift());   // not two days running
  return texts[now[(n - 1) - round * size]];
}
export function dailyRivals(pack, n, length) { // fixed speeds, so places can be compared with friends
  const random = seeded(`rivals ${pack} ${n}`);
  return shuffle([24, 36, 50], random).map(v => { const wpm = v * (0.95 + random() * 0.1); return { wpm, times: driverTimes(length, wpm, random) }; });
}

// One digit for each word: 0 clean, 1 one slip, 2 more.
export function wordsOf(run) {
  let i = 0; return run.text.split(' ').map(w => { let slips = 0; for (const end = i + w.length + 1; i < end; i++) slips += run.missed.get(i) || 0; return Math.min(2, slips); }).join('');
}
export function streakOf(days, today) { // today may still be to come
  const had = new Set(days); let d = had.has(today) ? today : today - 1, k = 0; while (had.has(d)) { k++; d--; } return k;
}
export function untilNext(now) {
  const left = Math.max(1, Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 6e4)), h = Math.floor(left / 60);
  return h ? `${h} h ${left % 60} min` : `${left} min`;
}
export function shareText(r, name, streak, url) {
  const road = [...r.words].map(w => '🟩🟨🟥'.match(/./gu)[w]).join('').match(/.{1,10}/gu).join('\n');
  return `Raceboard daily #${r.n}, ${name}\n🛺 ${Math.round(r.wpm)} words a minute, ${r.acc}% right, ${ordinal(r.place)} of 4${r.tries > 1 ? `, try ${r.tries}` : ''}\n${road}🏁\n${streak > 1 ? `🔥 ${streak} days in a row\n` : ''}${url}`;
}
