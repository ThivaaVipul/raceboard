// Rules of the race. No page code in here, so all of it can be tested in Node.

export const LEVELS = {
  relaxed: { name: 'Relaxed', pace: [0.60, 0.72, 0.84], hint: 'Rivals drive slower than you usually type' },
  even: { name: 'Even', pace: [0.82, 0.95, 1.07], hint: 'Rivals drive at about your usual speed' },
  fast: { name: 'Fast', pace: [1.0, 1.13, 1.28], hint: 'Rivals drive faster than you usually type' },
};

// Works out what a person really tapped from how the text field changed.
// Phone keyboards rewrite whole words (autocorrect, suggestions, swipes), and those must not drive the tuk.
export function readInput(prev, next) {
  const a = prev.toLowerCase(), b = next.toLowerCase();
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  const removed = a.length - p - s, added = b.slice(p, b.length - s);
  if (!added) return { chars: '', filled: false };
  // A correction made as the space bar was pressed: the letters were counted already, the space was not.
  if (removed) return { chars: added.endsWith(' ') && !a.endsWith(' ') ? ' ' : '', filled: false };
  // Two at once is normal: some keyboards add the space before the next letter for you.
  if (added.length <= 2) return { chars: added, filled: false };
  return { chars: '', filled: true };
}

export const createRun = text => ({ text, i: 0, missed: new Map(), streak: 0, bestStreak: 0, time: 0, at: [] });   // at: when each letter was typed

// One tapped letter. A wrong one never moves you and never needs deleting: type the right one and go on.
export function press(run, ch, now) {
  if (run.i >= run.text.length) return 'over';
  if (ch !== run.text[run.i]) {
    // A stray extra space between words is the most common slip on a phone, so it is free.
    if (ch === ' ' && run.text[run.i - 1] === ' ') return 'ignored';
    run.missed.set(run.i, (run.missed.get(run.i) || 0) + 1);
    run.streak = 0;
    return 'miss';
  }
  if (!run.missed.has(run.i)) run.bestStreak = Math.max(run.bestStreak, ++run.streak);
  run.i++;
  run.time = now; run.at.push(now);
  if (run.i === run.text.length) return 'done';
  return ch === ' ' ? 'word' : 'hit';
}

export const speed = (letters, seconds) => seconds > 0 ? letters / 5 / (seconds / 60) : 0;
export const accuracy = run => run.i ? Math.min(run.missed.size ? 99 : 100, Math.round(100 * (run.i - run.missed.size) / run.i)) : 100;   // 100 only without a slip

export function missedLetters(run) {
  const count = {};
  for (const i of run.missed.keys()) { const c = run.text[i] === ' ' ? 'space' : run.text[i]; count[c] = (count[c] || 0) + 1; }
  return Object.keys(count).sort((x, y) => count[y] - count[x]).slice(0, 4);
}

// When a computer driver types each letter: uneven, with a few slips, but landing exactly on its speed.
export function driverTimes(length, wpm, random = Math.random) {
  const gaps = [], phase = random() * 6;
  for (let i = 0; i < length; i++) {
    let g = 0.75 + random() * 0.5 + 0.22 * Math.sin(phase + i / 9);
    if (random() < 0.025) g += 3;
    gaps.push(g);
  }
  const k = length / 5 / wpm * 60 / gaps.reduce((x, y) => x + y, 0);
  let t = 0;
  return gaps.map(g => t += g * k);
}

export function driverAt(times, t) {
  if (t <= 0) return 0;
  let lo = 0, hi = times.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (times[m] <= t) lo = m + 1; else hi = m; }
  if (lo === times.length) return lo;
  const from = lo ? times[lo - 1] : 0;
  return lo + (t - from) / (times[lo] - from);
}

export const rivalSpeeds = (level, usual, random = Math.random) =>
  LEVELS[level].pace.map(p => Math.max(8, usual * p * (0.97 + random() * 0.06)));

export const usualSpeed = (recent, touch) =>
  recent.length ? recent.reduce((x, y) => x + y, 0) / recent.length : touch ? 26 : 36;

export const ordinal = n => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');

// The same words always give the same number.
export function fingerprint(words) { let a = 2166136261; for (const c of words) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return a >>> 0; }

export function pickText(texts, seen, random = Math.random) {
  const fresh = texts.filter(t => !seen.includes(t));
  const from = fresh.length ? fresh : texts.filter(t => t !== seen[seen.length - 1]);
  return from[Math.floor(random() * from.length)];
}
