// Visiting: your yard inside a link, and the gifts friends leave in it. The link needs no server; a gift waits in a small mailbox, which
// is a friend room nobody drives in, so the database rules need no change. No page or network code in here.
import { get, put } from './dare.js';
import { codeOf, lookOf } from './look.js';
import { cleanName, packUsual, say, unpackUsual } from './rooms.js';
import { packPlate, readPlate } from './cook.js';
import { cleanLine, packLine, readLine } from './parrot.js';
import { ROOF, isLantern, many, nameOf, packLantern, packLanterns, readLantern, readLanterns } from './lantern.js';
import { THINGS, levels } from './yard.js';
import { packBeds, readBeds } from './beds.js';
import { packPond, readPond } from './boats.js';
const FIRST = THINGS.slice(0, 12);   // these twelve were in the first links; what came later stands at the end

export const GIFTS = [ // max: how many of them find a place in the yard
  { id: 'mango', name: 'Mango', one: 'a mango', many: 'mangoes', max: 6 },
  { id: 'lamp', name: 'Clay lamp', one: 'a clay lamp', many: 'clay lamps', max: 7 },
  { id: 'balloon', name: 'Balloon', one: 'a balloon', many: 'balloons', max: 5 },
  { id: 'parrot', name: 'Parrot', one: 'a parrot', many: 'parrots', max: 4 },
  { id: 'elephant', name: 'Elephant', one: 'a wooden elephant', many: 'wooden elephants', max: 5 },
  { id: 'ball', name: 'Ball', one: 'a ball', many: 'balls', max: 3 },
  { id: 'lantern', name: 'Lantern', one: 'a lantern', many: 'lanterns', max: 5 },   // the only one you make yourself, so every one looks different
];
const SIX = GIFTS.slice(0, 6);   // these six were in the first links
export const gift = id => GIFTS.find(x => x.id === id);

// ---- the link: name, mailbox, how much there is of everything, the stamps on the gate, the tuk, the gifts so far, the dinner on the
// table, the lanterns, what the parrot says, the garden, the paper boats and what the ghost stories brought. Links from before any of these were there still open.
const HEAD = '#yard-';
const safe = name => encodeURIComponent(name).replace(/[!'()*~._-]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
export const isYard = hash => hash.startsWith(HEAD);
export function makeYard(saved, color) {
  const who = safe(saved.name), n = levels(saved), kept = shown(saved.yard.gifts.n), line = kept.parrot ? saved.yard.line : '', beds = packBeds(saved);
  return `${HEAD}${who}.${saved.yard.code}${FIRST.map(t => put(n[t.id], 1)).join('')}${put(saved.yard.gate.reduce((a, x) => a * 3 + x, 0), 3)}${put(codeOf(saved.look), 2)}${put(color, 1)}${put(SIX.reduce((a, t) => a * 8 + kept[t.id], 0), 3)}${put(n.food * 256 + packPlate(saved.cook.last), 2)}${packLanterns(saved.lanterns.hung, saved.yard.gifts.lanterns)}${line ? `.${packLine(line)}` : ''}${beds ? `~${put(n.garden, 1)}${beds}` : ''}${n.boats ? `~~${put(n.boats, 1)}${put(packPond(saved.boats.pond), 2)}` : ''}${n.stories ? `~~~${put(n.stories, 1)}` : ''}z`;
}
export function readYard(hash) { // null when it is cut short or made up
  const m = hash.match(/^#yard-([^.]+)\.([a-z]{6})([\w-]{12})([\w-]{3})([\w-]{2})([\w-])([\w-]{3})(?:([\w-]{2})([\w-]*)(?:\.([^.~]+))?(?:~([\w-])([\w-]{3}))?(?:~~([\w-])([\w-]{2}))?(?:~~~([\w-]))?)?z$/); if (!m) return null;
  let name; try { name = cleanName(decodeURIComponent(m[1])); } catch { return null; }
  const more = m[8] ? get(m[8]) : 0, plate = readPlate(more % 256), line = m[10] ? readLine(m[10]) : '', lights = readLanterns(m[9]); const beds = m[12] ? readBeds(m[12]) : null; if (m[12] && !beds) return null; const pond = m[14] ? readPond(get(m[14])) : []; if (!pond || m[14] && !pond.length) return null; if (!lights || lights.own.length > ROOF || lights.gifts.length > gift('lantern').max) return null;
  const n = { ...Object.fromEntries(FIRST.map((t, i) => [t.id, get(m[3][i])])), food: Math.floor(more / 256), lanterns: lights.own.length, garden: m[11] ? get(m[11]) : 0, boats: m[13] ? get(m[13]) : 0, stories: m[15] ? get(m[15]) : 0 }, g = get(m[4]), kept = get(m[7]), gifts = { ...Object.fromEntries(SIX.map((t, i) => [t.id, Math.floor(kept / 8 ** (5 - i)) % 8])), lantern: lights.gifts.length }, gate = Array.from({ length: 8 }, (_, i) => Math.floor(g / 3 ** (7 - i)) % 3);
  if (!name || g >= 3 ** 8 || THINGS.some(t => n[t.id] > t.steps.length) || gate.filter(Boolean).length !== n.stamps || GIFTS.some(t => gifts[t.id] > t.max) || line === null || !n.food !== !plate) return null;
  return { name, code: m[2], levels: n, gate, look: lookOf(get(m[5])), color: get(m[6]), gifts, plate, lanterns: lights, line: gifts.parrot ? line : '', beds, pond };
}

// ---- one lantern inside a link, for a friend whose yard you do not know. It hangs in the yard of whoever opens the link. No server here
// either. key: a number of its own, so that it hangs there once, however often the link is opened.
const LIGHT = '#lantern-';
export const isLight = hash => hash.startsWith(LIGHT);
export const makeLight = ({ name, color, look }, l, code) => `${LIGHT}${safe(name)}.${put(color, 1)}${put(codeOf(look), 2)}${put(packLantern(l), 2)}${code}z`;
export function readLight(hash, colors) {
  const m = hash.match(/^#lantern-([^.]+)\.([\w-])([\w-]{2})([\w-]{2})([a-z]{6})z$/); if (!m) return null; let name; try { name = cleanName(decodeURIComponent(m[1])); } catch { return null; }
  const lantern = readLantern(get(m[4])), color = colors[get(m[2])]; return name && lantern && color ? { name, color, look: lookOf(get(m[3])), lantern, key: m[5] } : null;
}
export function receive(saved, { key, ...x }) { // false when it hangs here already
  const g = saved.yard.gifts; if (g.got.includes(key)) return false; g.got = [...g.got, key].slice(-60); add(g, { id: 'lantern', ...x }); return true;
}

// ---- a gift in the mailbox. It looks like a player who joined: `ready` below zero says which gift it is, and that it is one. How a
// lantern looks stands in `wins`
export const packGift = (id, { name, color, look }, lantern) => ({ ...lantern && { wins: packLantern(lantern) },  name, color, usual: packUsual(1, codeOf(look)), ready: -1 - GIFTS.findIndex(x => x.id === id) });
const key = (uid, p) => `${uid.slice(0, 8)}.${Math.floor(p.joined / 1000).toString(36).slice(-4)}`;
export function readGifts(players, colors) { // everything in a mailbox, the oldest first. Anybody with the link can write there, so nothing is taken on trust
  return Object.entries(players || {}).flatMap(([uid, p]) => {
    const x = GIFTS[-1 - p?.ready], name = typeof p?.name === 'string' ? cleanName(p.name) : ''; if (!x || !name || !colors.includes(p.color) || !Number.isFinite(p.joined)) return []; const lantern = x.id === 'lantern' ? readLantern(p.wins) : null; if (x.id === 'lantern' && !lantern) return [];
    return [{ id: x.id, name, color: p.color, look: lookOf(unpackUsual(p.usual).look), at: p.joined, key: key(uid, p), ...lantern && { lantern } }];
  }).sort((a, b) => a.at - b.at || (a.key < b.key ? -1 : 1)).slice(0, 999);
}

// ---- the gifts you have. n: how many of each came, seen: how many of them you have looked at, list: the latest ones, had: what was already
// taken in from the mailbox, got: and from links, lanterns: how the ones that hang here look, the newest last
const whole = n => Number.isInteger(n) && n > 0 ? n : 0, NAMED = 40;
export function firstGifts(saved, old) { // called by firstYard with what was stored
  const g = old?.gifts, y = saved.yard; y.line = cleanLine(old?.line); y.code = /^[a-z]{6}$/.test(old?.code) ? old.code : ''; y.given = Object.fromEntries(Object.entries(old?.given || {}).filter(([c, d]) => /^[a-z]{6}$/.test(c) && whole(d)).slice(-60));
  const count = x => Object.fromEntries(GIFTS.map(t => [t.id, whole(x?.[t.id])])); y.gifts = { n: count(g?.n), seen: count(g?.seen), list: (Array.isArray(g?.list) ? g.list : []).filter(x => gift(x?.id) && x.name).slice(-NAMED), had: Array.isArray(g?.had) ? g.had : [], got: (Array.isArray(g?.got) ? g.got : []).filter(x => typeof x === 'string').slice(-60), lanterns: (Array.isArray(g?.lanterns) ? g.lanterns : []).filter(isLantern).slice(-gift('lantern').max) };
  y.gifts.n.lantern = Math.max(y.gifts.lanterns.length, y.gifts.lanterns.length && y.gifts.n.lantern); y.gifts.seen.lantern = Math.min(y.gifts.seen.lantern, y.gifts.n.lantern);
}
function add(g, x) { g.n[x.id]++; g.list = [...g.list, x].slice(-NAMED); if (x.lantern) g.lanterns = [...g.lanterns, x.lantern].slice(-gift('lantern').max); }
export function take(saved, players, colors) { // brings in what is new in the mailbox and gives it back
  const g = saved.yard.gifts, all = readGifts(players, colors), fresh = all.filter(x => !g.had.includes(x.key)); g.had = all.map(x => x.key);
  for (const { key: _, at, ...x } of fresh) add(g, x); return fresh;
}
export const shown = n => Object.fromEntries(GIFTS.map(t => [t.id, Math.min(t.max, n[t.id] || 0)]));
export const countOf = list => list.reduce((n, x) => (n[x.id] = (n[x.id] || 0) + 1, n), {});
export const unseen = saved => GIFTS.reduce((s, t) => s + Math.max(0, saved.yard.gifts.n[t.id] - saved.yard.gifts.seen[t.id]), 0);
export function lookGifts(saved) { // like look() in yard.js: what came since the last time, told once
  const { n, seen } = saved.yard.gifts; return GIFTS.flatMap(t => {
    if (n[t.id] <= seen[t.id]) return []; const to = Math.min(t.max, n[t.id]), from = Math.min(seen[t.id], to - 1), many = n[t.id] - seen[t.id]; seen[t.id] = n[t.id]; return [{ id: t.id, from, to, many }];
  });
}
function names(list) { const all = [...new Set(list.map(x => x.name).reverse())]; return all.length > 3 ? `${all.slice(0, 2).join(', ')} and ${all.length - 2} more` : say(all); }
export function giftLine(saved, id) { // under the yard, when you tap one
  const t = gift(id), { n, list } = saved.yard.gifts, c = n[id], who = names(list.filter(x => x.id === id)); if (!c) return `No ${t.many} yet. Send your yard to a friend, and they can leave you a gift.${id === 'parrot' ? ' A parrot can learn to talk!' : id === 'lantern' ? ' Lanterns are the ones they made themselves.' : ''}`;
  const what = id === 'lantern' && c === 1 ? `a ${nameOf(saved.yard.gifts.lanterns[0])}` : c === 1 ? t.one : `${c} ${t.many}`; return `${what[0].toUpperCase()}${what.slice(1)}${who ? ` from ${who}` : ''}.`;
}
const called = x => x.lantern ? `a lantern, a ${nameOf(x.lantern)}` : gift(x.id).one;
// The visits you see when you look: who brought it, how many arrive, and what is said.
export function visits(saved) {
  return lookGifts(saved).flatMap(x => { const all = saved.yard.gifts.list.filter(y => y.id === x.id).slice(-x.many), t = gift(x.id); return !all.length ? [] : { ...x, who: all.at(-1), line: x.many === 1 ? `${all.at(-1).name} left you ${called(all.at(-1))}!` : `${x.many} ${t.many} from ${names(all)}!` }; });
}
export function news(fresh) { // one line for what just came
  return fresh.length === 1 ? `${fresh[0].name} left you ${called(fresh[0])}!` : `${fresh.length} new gifts from ${names(fresh)}!`;
}
export const day = (t = new Date()) => Math.floor((t - t.getTimezoneOffset() * 6e4) / 864e5);
export const gaveToday = (saved, code, today = day()) => saved.yard.given[code] === today;
export function gave(saved, code, today = day()) { delete saved.yard.given[code]; saved.yard.given[code] = today; }

// What a guest reads about the things of somebody else.
export function guestLine(name, id, n) {
  if (!n) return `Nothing here yet. ${name} is still working on it.`;
  return { cups: n === 1 ? `${name} won this cup.` : `${n} cups, all won by ${name}.`, hens: n === 1 ? 'The hen from Egg delivery lives here.' : 'The hens from Egg delivery live here.', rockets: `Left over from the firework shows of ${name}. Tap again!`, stamps: `${name} drove to ${n === 1 ? 'this town' : `these ${n} towns`}.`,
    trophies: `${name} won ${n === 1 ? 'a tournament' : `${n} tournaments`} with friends.`, tree: `An araliya. It grows with every daily race of ${name}.`, dog: `He ran after ${name} in Chase, and stayed.`, line: `${name} races without a slip. Clean clothes!`, swing: `${name} can ride on two wheels, so one tyre was free.`,
    pots: `Flowers for the races of ${name}.`, tea: `${name} drinks tea here with friends.`, kites: `${name} set a new best speed, and up it went.`, food: `${name} cooked this with Amma. Tap again for another bite!`, lanterns: `${name} made ${n === 1 ? 'this lantern' : `these ${many(n)}`} with Thatha.`, garden: `${name} grows vegetables here with Amma.`, boats: `${name} folded ${n === 1 ? 'this paper boat' : 'these paper boats'} with Nangi.`, stories: `${name} knows the ghost stories of Achchi.${n > 2 ? ' And somebody else does too!' : ''}` }[id];
}
