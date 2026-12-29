// The rules of Amma's garden: what grows in the three beds, how fast, what the beds need today, and what you pick. The plants grow by the
// clock, also while the game is closed. No page code in here, so all of it can be tested in Node.
import { get, put } from './dare.js';

const HOUR = 36e5, one = (list, n) => list[n % list.length];
export const BEDS = 3, WET = 30, DRY = 12, WEEDY = 44, RAIN = 18;
// WET: the hours one watering lasts. DRY: with fewer than this left, she waters again. WEEDY: after so many hours the weeds are back.
// RAIN: the hours a shower lasts in the soil.

// ---- the plants. hours: how long each takes to get ripe while its soil is wet. fruit: how many hang on it. Every line of words is short
// and in small letters, and to pull out the weeds there is one weed for every word
export const PLANTS = [
  { id: 'greens', name: 'Green leaves', many: 'green leaves', hours: 20, fruit: 5, sow: 'sow a handful of tiny seeds', water: ['water the green leaves', 'a little rain for the leaves'], pick: 'cut the fresh green leaves' },
  { id: 'chilli', name: 'Chillies', many: 'chillies', hours: 44, fruit: 6, sow: 'drop in the chilli seeds', water: ['water the little chillies', 'give the chillies a drink'], pick: 'pick the shiny red chillies' },
  { id: 'tomato', name: 'Tomatoes', many: 'tomatoes', hours: 64, fruit: 6, sow: 'plant the tomato seeds deep', water: ['water the tall tomatoes', 'cool water for the tomatoes'], pick: 'pick the round red tomatoes' },
  { id: 'brinjal', name: 'Brinjals', many: 'brinjals', hours: 68, fruit: 4, sow: 'press in the brinjal seeds', water: ['water the thirsty brinjals', 'give the brinjals a drink'], pick: 'pick the long purple brinjals' },
  { id: 'cucumber', name: 'Cucumbers', many: 'cucumbers', hours: 88, fruit: 4, sow: 'lay the cucumber seeds flat', water: ['water the climbing cucumbers', 'let the cucumbers drink'], pick: 'pick the cool green cucumbers' },
  { id: 'pumpkin', name: 'Pumpkins', many: 'pumpkins', hours: 112, fruit: 2, sow: 'push in five pumpkin seeds', water: ['pour water on the pumpkins', 'big pumpkins drink a lot'], pick: 'lift the big heavy pumpkins' },
];
export const plant = id => PLANTS.find(p => p.id === id);
const DIG = ['dig up the hard brown soil', 'turn the soil with the hoe', 'make the soil soft and loose'], WEED = ['pull out all the weeds', 'pull weeds by their roots', 'the weeds have to go'], FIRST = ['water them very gently', 'now a little cool water', 'pour the water slowly'];

// ---- how things grow. Rain that fell while nobody looked: the same for everybody, about every second day, for two hours
export const rained = hour => { const block = Math.floor(hour / 6); let x = block * 2654435761 >>> 0; x = (x ^ x >>> 15) * 2246822519 >>> 0; x = (x ^ x >>> 13) >>> 0; return x % 8 === 0 && hour % 6 < 2; };
export const share = b => Math.min(1, b.grown / plant(b.id).hours);   // 0 just sown, 1 ripe
export const ripe = b => !!b && share(b) >= 1;
export const weedy = (b, now) => !ripe(b) && now - b.clean > WEEDY * HOUR;
export const thirsty = (b, now) => !ripe(b) && b.wet - now < DRY * HOUR;
export const dry = (b, now) => !ripe(b) && b.wet <= now;             // dry soil: nothing dies, it only waits
function live(b, now, rain) { // from the last time to now, hour by hour. Weeds take half of everything
  if (!(b.at <= now)) b.at = now; b.at = Math.max(b.at, now - 90 * 24 * HOUR); b.wet = Math.min(b.wet, now + WET * HOUR); b.clean = Math.min(b.clean, now); let wet = false;
  while (b.at < now) {
    const hour = Math.floor(b.at / HOUR), end = Math.min(now, (hour + 1) * HOUR); if (rain(hour)) { b.wet = Math.max(b.wet, end + RAIN * HOUR); wet = true; }
    const drinks = Math.max(0, Math.min(end, b.wet) - b.at), alone = Math.max(0, Math.min(end, b.clean + WEEDY * HOUR) - b.at); b.grown += (Math.min(drinks, alone) + Math.max(0, drinks - alone) * 0.5) / HOUR; b.at = end;
  }
  b.grown = Math.min(b.grown, plant(b.id).hours); return wet;
}
export function tend(saved, now = Date.now(), rain = rained) { // brings the garden up to now. True when rain fell on it meanwhile
  let wet = false; for (const b of saved.garden.beds) if (b && live(b, now, rain)) wet = true; return wet;
}
export function shower(saved, now = Date.now()) { for (const b of saved.garden.beds) if (b) b.wet = Math.max(b.wet, now + RAIN * HOUR); }   // it rains in the yard right now

// ---- what the beds need
export function needs(b, now) { return !b ? ['dig', 'sow', 'water'] : ripe(b) ? ['pick', 'dig', 'sow', 'water'] : [...weedy(b, now) ? ['weed'] : [], ...thirsty(b, now) ? ['water'] : []]; }
export const work = (saved, now = Date.now()) => saved.garden.beds.map(b => needs(b, now));
export const todo = (saved, now) => work(saved, now).filter(x => x.length).length;
export function nextPlants(saved, n) { // what goes in: first the ones you never had, then the ones you had least. Never the same in two beds while there is a choice
  const { beds, picked } = saved.garden, had = id => (picked[id] || 0) + beds.filter(b => b?.id === id).length, list = []; for (let i = 0; i < n; i++) list.push(PLANTS.filter(p => !list.includes(p.id) && !beds.some(b => b && !ripe(b) && b.id === p.id)).reduce((a, p) => had(p.id) < had(a.id) ? p : a).id); return list;
}
// Today's work as a race text: every step is a line of its own. from and to: where in the text it stands, words: the same for every word
export function plan(saved, now = Date.now()) {
  const list = work(saved, now), n = saved.garden.rounds, fresh = nextPlants(saved, list.filter(x => x.includes('sow')).length), steps = []; let at = 0, k = 0;
  list.forEach((kinds, bed) => { const old = saved.garden.beds[bed], sown = kinds.includes('sow') ? fresh[k++] : null; for (const kind of kinds) { const id = kind === 'pick' || !sown ? old.id : sown, p = plant(id), text = kind === 'dig' ? one(DIG, n + bed) : kind === 'weed' ? one(WEED, n + bed) : kind === 'sow' ? p.sow : kind === 'pick' ? p.pick : sown ? one(FIRST, n + bed) : one(p.water, n); steps.push({ kind, bed, id, text, first: !!sown }); } });
  for (const s of steps) { s.from = at; s.words = []; const list = s.text.split(' '); let w = at; list.forEach((x, i) => { const end = w + x.length + (i < list.length - 1 ? 1 : 0); s.words.push({ from: w, to: end }); w = end; }); s.to = at = w; } return steps;
}

// ---- what is kept. slips: all of them on this bed since it was dug. The fewer, the more there is to pick
export const care = slips => slips < 2 ? 2 : slips < 6 ? 1 : 0;
export const enough = slips => care(slips) + 1;   // for how many meals
export function done(saved, step, slips, now = Date.now()) { // one line of work is finished. Gives back what was picked
  const g = saved.garden, b = g.beds[step.bed]; if (step.kind === 'dig') { g.dug[step.bed] = slips; g.beds[step.bed] = null; return null; }
  if (step.kind === 'sow') { g.beds[step.bed] = { id: step.id, grown: 0, wet: now, clean: now, at: now, slips: slips + (g.dug[step.bed] || 0) }; g.dug[step.bed] = g.seen[step.bed] = 0; return null; }
  if (!b) return null; b.slips += slips; if (step.kind === 'water') b.wet = now + WET * HOUR; else if (step.kind === 'weed') b.clean = now;
  if (step.kind !== 'pick') return null; const meals = enough(b.slips), first = !g.picked[b.id]; g.beds[step.bed] = null; g.picks++; g.picked[b.id] = (g.picked[b.id] || 0) + 1; g.stock[b.id] = Math.min(9, (g.stock[b.id] || 0) + meals); return { id: b.id, meals, first };
}
const whole = n => Number.isInteger(n) && n > 0 ? n : 0, time = (n, now) => Number.isFinite(n) && n > 0 ? n : now;
export function firstBeds(saved, now = Date.now()) {
  const g = saved.garden, each = (x, top) => Object.fromEntries(PLANTS.filter(p => whole(x?.[p.id])).map(p => [p.id, Math.min(top, x[p.id])])), list = Array.isArray(g?.beds) ? g.beds : [];
  saved.garden = { rounds: whole(g?.rounds), picks: whole(g?.picks), picked: each(g?.picked, 1e6), stock: each(g?.stock, 9), told: typeof g?.told === 'string' ? g.told : '', seen: Array.from({ length: BEDS }, (_, i) => Number.isFinite(g?.seen?.[i]) ? Math.max(0, Math.min(1, g.seen[i])) : 0), dug: Array.from({ length: BEDS }, (_, i) => whole(g?.dug?.[i])),
    beds: Array.from({ length: BEDS }, (_, i) => { const b = list[i]; return b && plant(b.id) ? { id: b.id, grown: Number.isFinite(b.grown) ? Math.max(0, Math.min(plant(b.id).hours, b.grown)) : 0, wet: time(b.wet, now), clean: time(b.clean, now), at: time(b.at, now), slips: whole(b.slips) } : null; }) };
}
export const known = saved => Object.keys(saved.garden.picked).length;

// ---- what you read about it
export const upper = t => t[0].toUpperCase() + t.slice(1), names = ids => { const all = [...new Set(ids)].map(id => plant(id).many); return all.length < 2 ? all[0] || '' : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`; };
export const hoursLeft = b => Math.max(0, plant(b.id).hours - b.grown);
export function when(hours, now = new Date()) { // hours from now, as you would say it
  if (hours < 1) return 'very soon'; if (hours < 5) return 'in a few hours'; const d = new Date(+now + hours * HOUR), days = Math.round((new Date(d).setHours(12, 0, 0, 0) - new Date(now).setHours(12, 0, 0, 0)) / (24 * HOUR)); return !days ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
}
export function soonest(saved) { return saved.garden.beds.filter(b => b && !ripe(b)).sort((a, b) => hoursLeft(a) - hoursLeft(b))[0] || null; }
export function state(saved, now = Date.now()) { // mood: what stands on the little sign. line: under the yard. short: on the card
  const { beds, rounds } = saved.garden, is = f => beds.filter(b => b && f(b, now)).map(b => b.id), red = is(ripe), parched = is(thirsty), wild = is(weedy), free = beds.filter(b => !b).length, next = soonest(saved);
  if (red.length) return { mood: 'ripe', line: `The ${names(red)} are ripe! Come and pick them.`, short: `${upper(names([red[0]]))} are ripe!` };
  if (!rounds && free === BEDS) return { mood: 'sow', line: 'Three empty beds, and Amma has seeds. What you grow here, she cooks.', short: 'Plant your first seeds' };
  if (parched.length) return { mood: 'water', line: `The ${names(parched)} are thirsty.${wild.length ? ' And there are weeds.' : ''}`, short: parched.length > 1 ? `${parched.length} beds are thirsty` : `Thirsty ${names(parched)}` };
  if (wild.length) return { mood: 'weed', line: `Weeds are growing between the ${names(wild)}.`, short: 'Weeds to pull out' };
  if (free) return { mood: 'sow', line: `${free > 1 ? `${upper(['', 'one', 'two', 'three'][free])} beds are` : 'One bed is'} empty. Amma has seeds.`, short: free > 1 ? `${free} empty beds` : '1 empty bed' };
  return { mood: '', line: `All is well here. The ${plant(next.id).many} will be ripe ${when(hoursLeft(next), now)}${hoursLeft(next) > WET - DRY ? ', if you water them every day' : ''}.`, short: `Ripe ${when(hoursLeft(next), now)}` };
}

// ---- into the kitchen: which dish takes what. A fresh vegetable forgives one slip
export const USES = { sambol: 'chilli', chilli: 'chilli', chicken: 'tomato', prawn: 'tomato', cucumber: 'cucumber', brinjal: 'brinjal', pumpkin: 'pumpkin', green: 'greens' };
export const freshIn = (saved, m) => m.dishes.map(d => saved.garden?.stock[USES[d.id]] > 0 ? USES[d.id] : null);   // for every dish what comes from the garden, or null
export function useUp(saved, fresh) { for (const id of new Set(fresh.filter(Boolean))) { const s = saved.garden.stock; if (!(--s[id] > 0)) delete s[id]; } }

// ---- in the link to your yard: one letter a bed. 0 empty, else the plant and how far it is
const STEPS = [0.06, 0.3, 0.55, 0.8, 1], stepOf = b => ripe(b) ? 4 : Math.min(3, Math.floor(share(b) * 4));
export const packBeds = saved => saved.garden?.rounds || saved.garden?.beds.some(Boolean) ? saved.garden.beds.map(b => put(b ? 1 + PLANTS.findIndex(p => p.id === b.id) * 5 + stepOf(b) : 0, 1)).join('') : '';
export function readBeds(s) { // [{ id, share }] or null for an empty bed. Null when it is made up
  const all = [...s].map(ch => { const n = get(ch); if (!n) return null; const p = PLANTS[Math.floor((n - 1) / 5)]; return p ? { id: p.id, share: STEPS[(n - 1) % 5] } : undefined; }); return all.length !== BEDS || all.includes(undefined) ? null : all;
}
