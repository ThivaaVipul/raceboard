// The rules of Paper boats: the papers, the five folds, and the way down to the sea. On the water a word floats on every free way, and the
// word you type is the way your boat goes. No page code in here, so all of it can be tested in Node.

export const PAPERS = [
  { id: 'news', name: 'Newspaper', said: 'Yesterday\'s news floats well!' },
  { id: 'maths', name: 'Maths homework', said: 'I did not like that homework.' },
  { id: 'gift', name: 'Gift paper', said: 'I kept this since my birthday!' },
  { id: 'letter', name: 'Love letter', said: 'Don\'t tell Akka!' },
  { id: 'calendar', name: 'Old calendar', said: 'It was a good month!' },
  { id: 'map', name: 'Old map', said: 'So it knows the way!' },
  { id: 'exam', name: 'Exam paper', said: 'Amma must not see this one!' },
  { id: 'gold', name: 'Gold paper', said: 'From the tea box. A royal ship!' },
];
export const paper = id => PAPERS.find(p => p.id === id);
export const FOLDS = [
  { kind: 'half', lines: ['fold the paper in half', 'fold the big paper over'] },
  { kind: 'corners', lines: ['bring both corners down', 'two corners to the middle'] },
  { kind: 'edges', lines: ['turn the edges up', 'now fold up the edges'] },
  { kind: 'square', lines: ['press it into a square', 'open it and press it flat'] },
  { kind: 'pull', lines: ['pull the ends apart', 'pull both ends out'] },
];
export function plan(n) { // the folds as a race text: every one is a line of its own. from and to: where in the text it stands
  let at = 0; return FOLDS.map(({ kind, lines }, i) => { const text = lines[(n + i) % lines.length], s = { kind, text, from: at, to: at + text.length }, words = text.split(' '); let w = at; s.words = words.map((x, j) => { const from = w; w += x.length + (j < words.length - 1 ? 1 : 0); return { from, to: w }; }); at = s.to; return s; });
}
export const strength = slips => slips ? slips < 4 ? 4 : 3 : 5;   // how many bumps the paper stands: the better it is folded, the more

// ---- the way to the sea: four places with five gates each. At a gate something is in your way
export const PLACES = [
  { id: 'lane', name: 'our lane', blocks: ['stone', 'leaf', 'slipper'] },
  { id: 'paddy', name: 'the paddy fields', blocks: ['ducks', 'buffalo', 'clump'] },
  { id: 'river', name: 'the river', blocks: ['log', 'lizard', 'coconut'] },
  { id: 'lagoon', name: 'the lagoon', blocks: ['crab', 'post', 'net'] },
];
export const EACH = 5, GATES = PLACES.length * EACH, FROG = 7;   // FROG: the gate where a frog waits on a leaf
export const placeOf = gate => Math.min(PLACES.length, Math.floor(gate / EACH));   // 4 is the sea
export const placeName = i => PLACES[i]?.name || 'the sea';

// Short, everyday words, most of them wet. By length, so a gate can be as hard as it should be
export const WORDS = 'rain wind fish frog duck lake pond leaf wave boat sail mud wet sea sun sky tree rice crab swim jump drop go left near over fast slow turn soft blue deep cool dive float river storm cloud beach shell stone water drain field green paddy lotus palms coral bridge splash puddle ripple stream lagoon anchor island turtle thunder rainbow drizzle monsoon captain current harbour umbrella dolphin mangrove paddling waterfall adventure'.split(' ');
export function pickWord(long, used, avoid = '', random = Math.random) { // about so long, not used before, and with another first letter than `avoid`
  const fits = WORDS.filter(w => !used.has(w) && !avoid.includes(w[0])); const list = fits.length ? fits : WORDS.filter(w => !avoid.includes(w[0])); const off = w => Math.abs(w.length - long), best = Math.min(...list.map(off)), near = list.filter(w => off(w) <= best + (best ? 0 : 0.5)); const w = near[Math.floor(random() * near.length)]; used.add(w); return w;
}
// One gate. at: the way your boat is on, 0 far, 1 in the middle, 2 near. That one is always blocked, one of the others is always free
export function gate(n, at, used, { shut = 0.36, random = Math.random } = {}) {
  const place = placeOf(n), blocks = PLACES[place].blocks, others = [0, 1, 2].filter(l => l !== at), frog = n === FROG, lone = !frog && n > 1 && random() < shut; let free = lone ? [others[Math.floor(random() * 2)]] : others; const lanes = [null, null, null]; let k = Math.floor(random() * blocks.length);
  for (const l of [0, 1, 2]) if (!free.includes(l)) lanes[l] = { block: blocks[k++ % blocks.length] };
  const base = 3.4 + place * 0.75, prize = frog ? 'frog' : random() < (lone ? 0.4 : 0.7) || !n ? 'flower' : null, won = prize ? free[Math.floor(random() * free.length)] : -1; let first = '';
  for (const l of free) { const word = pickWord(base + (l === won ? 1.7 : 0) + random(), used, first, random); first += word[0]; lanes[l] = { word, prize: l === won ? prize : null }; }
  return { n, place, lanes };
}
export const longest = g => Math.max(...g.lanes.map(l => l?.word?.length || 0));
// Seconds until the boat is there: time to look, then time to type the longer word. Both get shorter on the way
export function timeFor(g, wpm, late = 0, sea = 0) { // sea: every boat that got there makes the rain, and the stream, a little stronger
  const u = Math.min(1, g.n / (GATES - 1)), cps = Math.max(1.1, Math.min(8, wpm / 12)), quick = 1 - 0.35 * Math.max(0, Math.min(1, (wpm - 35) / 65)), rush = 1 - Math.min(0.09, sea * 0.012); return ((g.n ? (1.7 - 0.65 * u) * quick : 3) + longest(g) / (cps * (0.66 + 0.26 * u))) * rush + late;
}

// ---- what is kept
const whole = n => Number.isInteger(n) && n > 0 ? n : 0;
export function firstBoats(saved) {
  const b = saved.boats, made = Object.fromEntries(PAPERS.filter(p => whole(b?.made?.[p.id])).map(p => [p.id, whole(b.made[p.id])]));
  saved.boats = { trips: whole(b?.trips), sea: whole(b?.sea), flowers: whole(b?.flowers), best: whole(b?.best), far: Math.min(PLACES.length, whole(b?.far)), made, pond: (Array.isArray(b?.pond) ? b.pond : []).filter(id => paper(id)).slice(-3) };
}
export const known = saved => Object.keys(saved.boats.made).length;
export function nextPaper(saved) { const { made } = saved.boats; return PAPERS.reduce((a, p) => (made[p.id] || 0) < (made[a.id] || 0) ? p : a); }   // the first one you had least
export function keepBoat(saved, { id, place, flowers }) { // place: how far it came, 4 is the sea
  const b = saved.boats, first = !b.made[id], more = flowers > b.best, record = place > b.far; b.trips++; b.made[id] = (b.made[id] || 0) + 1; b.flowers += flowers; if (place >= PLACES.length) b.sea++; b.best = Math.max(b.best, flowers); b.far = Math.max(b.far, place); b.pond = [...b.pond.filter(x => x !== id), id].slice(-3); return { first, more: more && b.trips > 1, record: record && b.trips > 1 };
}
export const boats = n => `${n} ${n === 1 ? 'boat' : 'boats'}`;
// The boats on the pond of somebody else, inside the link to their yard: up to three papers
export const packPond = pond => pond.slice(-3).reduce((n, id) => n * 9 + 1 + PAPERS.findIndex(p => p.id === id), 0);
export function readPond(n) { const list = []; for (; n > 0; n = Math.floor(n / 9)) { const p = PAPERS[n % 9 - 1]; if (!p || list.length > 2) return null; list.unshift(p.id); } return list; }
