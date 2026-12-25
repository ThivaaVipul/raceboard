// What your races add up to: speed over time, best races and the letters that slip. No page code in here.
import { accuracy, fingerprint, speed } from './model.js';

const KEEP = 500, AVERAGE = 5;
export const LETTERS = 'abcdefghijklmnopqrstuvwxyz ';

// One finished race. `t` is when, in seconds; a race from before this was kept has a speed only.
export function addRun(saved, run, { now, touch, place, of }) {
  saved.runs = [...saved.runs, { t: Math.round(now / 1000), w: Math.round(speed(run.text.length, run.time) * 10) / 10, a: accuracy(run), f: fingerprint(run.text), p: place, of, d: touch ? 1 : 0 }].slice(-KEEP);
  addLetters(saved, run.text, run.missed);
}
export function addLetters(saved, text, missed) {
  const all = saved.letters;
  [...text].forEach((c, i) => { const l = all[c] ||= [0, 0]; l[0]++; if (missed.has(i)) l[1]++; });
  for (const l of Object.values(all)) if (l[0] > 300) { l[0] /= 2; l[1] /= 2; }   // old slips fade, so getting better shows
}
// Somebody who played before: their last few speeds are the start of the line.
export function firstRuns(saved) {
  if (Array.isArray(saved.runs) && saved.letters) return;
  saved.runs = [...saved.keys.map(w => ({ w, d: 0 })), ...saved.touch.map(w => ({ w, d: 1 }))].map(r => ({ ...r, w: Math.round(r.w * 10) / 10 })); saved.letters = {};
}
export const runsOn = (saved, touch) => saved.runs.filter(r => r.d === (touch ? 1 : 0));

const mean = list => list.reduce((x, y) => x + y, 0) / list.length;
// The line: at each race, the mean of that race and the four before it.
export const usualLine = runs => runs.map((_, i) => mean(runs.slice(Math.max(0, i - AVERAGE + 1), i + 1).map(r => r.w)));
export function trend(runs) { // how much faster than in the first five races, once there are enough to say so
  if (runs.length < AVERAGE * 2) return null;
  return Math.round(mean(runs.slice(-AVERAGE).map(r => r.w)) - mean(runs.slice(0, AVERAGE).map(r => r.w)));
}
export function bestRuns(runs, n = 5) { // each text once, at its fastest
  const top = new Map(); for (const r of runs) if (r.f && !(top.get(r.f)?.w >= r.w)) top.set(r.f, r);
  return [...top.values()].sort((a, b) => b.w - a.w).slice(0, n);
}
// Slips in 100 for each letter; null while a letter has not come up often enough to tell.
export const slipRates = letters => Object.fromEntries([...LETTERS].map(c => { const [all, bad] = letters[c] || [0, 0]; return [c, all >= 8 || bad >= 2 ? bad / all * 100 : null]; }));
export function hardLetters(letters, n = 3) {
  const rate = slipRates(letters); return [...LETTERS].filter(c => rate[c] >= 2 && letters[c][1] >= 1.5).sort((a, b) => rate[b] - rate[a]).slice(0, n);
}
// A text with many of the letters that slip, but not always the same one.
export function practiceText(texts, letters, seen = [], random = Math.random) {
  const rate = slipRates(letters), hard = new Set(hardLetters(letters, 5)), weight = t => [...t].reduce((s, c) => s + (c !== ' ' && hard.has(c) ? rate[c] : 0), 0) / t.length;
  const fresh = texts.filter(t => !seen.slice(-6).includes(t)), top = (fresh.length ? fresh : texts).map(t => [weight(t), t]).sort((a, b) => b[0] - a[0]).slice(0, 5); return top[Math.floor(random() * top.length)][1];
}
// Clean numbers for the side of the chart, with the speeds well inside them.
export function scaleFor(values) {
  const lo = Math.min(...values), hi = Math.max(...values), step = [5, 10, 20, 50, 100, 200].find(s => Math.ceil(hi / s + 0.2) - Math.floor(lo / s - 0.2) <= 4) || 500;
  const from = Math.max(0, Math.floor(lo / step - 0.2)) * step, to = Math.ceil(hi / step + 0.2) * step, ticks = []; for (let v = from; v <= to; v += step) ticks.push(v); return ticks;
}
