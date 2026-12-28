// What your parrot can say. You type a line, it repeats your words, gets it wrong once and then knows it. No page code in here.
export const LONGEST = 40;
// Letters of every language, but nothing invisible (only the two joiners that Sinhala and Tamil need) and never more than one space.
export const cleanLine = s => typeof s !== 'string' ? '' : [...s.replace(/\s+/g, ' ').replace(/(?![\u200c\u200d])\p{C}/gu, '')].slice(0, LONGEST).join('').replace(/^[\s\u200c\u200d]+|[\s\u200c\u200d]+$/g, '');
export const wordsOf = line => cleanLine(line).split(' ').filter(Boolean);
const bare = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}\p{M}\u200d]+$/gu, '') || w;
export const echo = line => { const w = wordsOf(line).at(-1); return w ? `${bare(w)}!` : ''; };   // what the other parrots pick up
export function jumble(line) { // its first try
  const w = wordsOf(line).map(bare); if (!w.length) return ''; if (w.length === 1) { const l = [...w[0]].slice(0, 2).join(''); return `${l}... ${l}... ${w[0]}?`; }
  const last = w.pop(); w.unshift(last); return `${w.join(' ')}?`;
}
// The word you have just finished, or '' while you are still in one.
export function finished(before, now) { const a = wordsOf(before), b = wordsOf(now), done = /\s$/.test(now) ? b.length : b.length - 1; return done > 0 && done > (/\s$/.test(before) ? a.length : a.length - 1) ? bare(b[done - 1]) : ''; }
export function inLines(line, long = 20) { // for a bubble: one line, or two of about the same length
  if ([...line].length <= long) return [line]; const w = line.split(' '); let best = 0, gap = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < gap) { gap = d; best = i; } } return best ? [w.slice(0, best).join(' '), w.slice(best).join(' ')] : [line];
}
// ---- inside the link to your yard. z is written as a code, so a link that was cut short never looks whole
export const packLine = line => encodeURIComponent(cleanLine(line)).replace(/[!'()*~._z-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
export function readLine(s) { try { const t = decodeURIComponent(s); return cleanLine(t) === t ? t : null; } catch { return null; } }
