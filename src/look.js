// What your tuk can wear and how each thing is earned. No page code in here, so all of it can be tested in Node.
// Every goal is about racing often or cleanly, never about being fast, so slow typers can earn all of it too.
export const SLOTS = [
  { name: 'Paint', items: [
    { name: 'Stripes', goal: ['races', 3] }, { name: 'Araliya', goal: ['clean', 5] }, { name: 'Checks', goal: ['wins', 10] },
    { name: 'Batik', goal: ['packs', 3] }, { name: 'Flames', goal: ['bests', 5] }] },
  { name: 'Lights', items: [
    { name: 'Fairy lights', goal: ['races', 10] }, { name: 'Spotlights', goal: ['places', 4] }, { name: 'Green glow', goal: ['streak', 3] },
    { name: 'Pink glow', goal: ['friends', 5] }, { name: 'Rainbow', goal: ['streak', 7] }] },
  { name: 'Flag', items: [
    { name: 'Race flag', goal: ['wins', 1] }, { name: 'Kite', goal: ['dailies', 5] }, { name: 'Sun', goal: ['races', 25] },
    { name: 'Peacock', goal: ['clean', 15] }, { name: 'Gold crown', goal: ['cups', 1] }] },
  { name: 'Sticker', items: [
    { name: 'Star', goal: ['clean', 1] }, { name: 'Heart', goal: ['sent', 1] }, { name: 'Lotus', goal: ['races', 50] },
    { name: 'Cricket ball', goal: ['beaten', 1] }, { name: 'Elephant', goal: ['races', 100] }] },
];
export const ITEMS = SLOTS.flatMap(({ items }, slot) => items.map((x, i) => ({ ...x, slot, n: i + 1, id: `${slot}${i + 1}` })));
export const PLAIN = [0, 0, 0, 0];

const ASK = {
  races: n => `finish ${n} races`, wins: n => n === 1 ? 'win a race' : `win ${n} races`, clean: n => n === 1 ? 'finish a race without a slip' : `finish ${n} races without a slip`,
  bests: n => `beat your own best speed ${n} times`, packs: () => 'win in English, in Tanglish and in Singlish', places: () => 'race in four different places',
  streak: n => `do the daily race ${n} days in a row`, dailies: n => `do ${n} daily races`, friends: n => `race your friends ${n} times`,
  cups: () => 'win a tournament with friends', sent: () => 'send a friend a challenge', beaten: () => "beat a friend's challenge",
};
export const ask = ({ goal: [what, n] }) => ASK[what](n);
const MORE = { races: 'race', wins: 'win', clean: 'race without a slip', bests: 'new best speed', dailies: 'daily race', friends: 'race with friends', streak: 'day in a row' };

const longest = days => { let best = 0, run = 0, last; for (const d of [...new Set(days)].sort((a, b) => a - b)) { run = d - 1 === last ? run + 1 : 1; last = d; best = Math.max(best, run); } return best; };
export function have(saved, { goal: [what, n] }) { // how far you are, never more than asked
  const t = saved.tally, is = what === 'races' ? saved.races : what === 'streak' ? longest(saved.days) : what === 'dailies' ? new Set(saved.days).size : Array.isArray(t[what]) ? t[what].length : t[what];
  return Math.min(n, is || 0);
}
export const owns = (saved, x) => saved.got.includes(x.id) || have(saved, x) >= x.goal[1];

// Counts start with this version; what the game already knew about you is counted too.
export function firstLook(saved) {
  const runs = Array.isArray(saved.runs) ? saved.runs : [], t = saved.tally || {};
  saved.tally = { wins: runs.filter(r => r.p === 1).length, clean: runs.filter(r => r.a === 100).length, bests: 0, friends: 0, cups: 0, sent: 0, beaten: 0, ...t, packs: Array.isArray(t.packs) ? t.packs : [], places: Array.isArray(t.places) ? t.places : [] };
  if (!Array.isArray(saved.got)) saved.got = ITEMS.filter(x => have(saved, x) >= x.goal[1]).map(x => x.id);
  saved.look = SLOTS.map((_, slot) => { const n = saved.look?.[slot], x = ITEMS.find(i => i.slot === slot && i.n === n); return x && owns(saved, x) ? n : 0; });
}
export function countRace(saved, { won, clean, best, friends, beaten, pack, place }) {
  const t = saved.tally, add = (list, x) => { if (x && !list.includes(x)) list.push(x); };
  if (won) { t.wins++; add(t.packs, pack); } if (clean) t.clean++; if (best) t.bests++; if (friends) t.friends++; if (beaten) t.beaten++; add(t.places, place);
}
export function newItems(saved) { // earned just now; told once
  const list = ITEMS.filter(x => !saved.got.includes(x.id) && have(saved, x) >= x.goal[1]); saved.got.push(...list.map(x => x.id)); return list;
}
export function nextItem(saved) { // the one you are closest to
  const left = x => x.goal[1] - have(saved, x), done = x => have(saved, x) / x.goal[1];
  return ITEMS.filter(x => !owns(saved, x)).sort((a, b) => done(b) - done(a) || left(a) - left(b))[0] || null;
}
export function almost(saved) { // worth a word after a race: only one more to go
  const x = ITEMS.find(x => !owns(saved, x) && MORE[x.goal[0]] && x.goal[1] > 1 && x.goal[1] - have(saved, x) === 1); return x ? `One more ${MORE[x.goal[0]]} and you get ${x.name}.` : '';
}
export const soFar = (saved, x) => { const n = have(saved, x), of = x.goal[1]; return of === 1 ? '' : n ? `${n} of ${of} so far.` : `${of} to go.`; };

// The whole look is one number below 1296, six choices in each of four places.
export const codeOf = look => look.reduce((n, x) => n * 6 + x, 0);
export const lookOf = code => code > 0 && code < 1296 && Number.isInteger(code) ? [216, 36, 6, 1].map(k => Math.floor(code / k) % 6) : PLAIN;
