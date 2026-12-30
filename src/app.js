import { PACKS } from './texts.js';
import * as M from './model.js';
import { Scene, COLORS } from './scene.js';
import { ALL, LIST, PLACES, placeOf } from './places.js';
import { clapping, cooking, engine, follow, mute, outside, rain, sea, sounds, setSound, wake } from './sound.js';
import { dial, pageGrain } from './light.js';
import { createFriends, possible } from './friends.js';
import * as D from './daily.js';
import { isDare, makeDare, readDare } from './dare.js';
import { createInstall } from './install.js';
import { createProgress } from './progress.js';
import { addLetters, addRun, firstRuns } from './stats.js';
import * as C from './chase.js';
import * as T from './together.js';
import { CHASERS, big, isOf } from './chasers.js';
import * as E from './eggs.js';
import { createDelivery } from './delivery.js';
import { firstShow, rockets } from './show.js';
import { createFireshow } from './fireshow.js';
import { createKitchen } from './kitchen.js';
import { MEALS, firstCook, known, meals } from './cook.js';
import { createWorkshop } from './workshop.js';
import * as L from './lantern.js';
import { createPlanting } from './planting.js';
import * as B from './beds.js';
import { createSailing } from './sailing.js';
import { createTelling } from './telling.js';
import * as P from './boats.js';
import * as Y from './stories.js';
import { MODES, createCards } from './cards.js';
import { createGarage } from './garage.js';
import { createMud } from './mud.js';
import { createWash } from './wash.js';
import { WEATHER } from './hours.js';
import { firstYard, keepGate } from './yard.js';
import { firstGifts, isLight, isYard, makeLight, readLight, readYard } from './gifts.js';
import { createYardPage } from './yardpage.js';
import { createYard } from './yardworld.js';
import { createCrowd } from './crowd.js';
import * as R from './wheels.js';
import { codeOf, countRace, firstLook } from './look.js';
import { aheadBy, bestOf, firstGhosts, keepRun } from './ghost.js';
import { FESTIVALS, festivalOn } from './festivals.js';
import { createJourney } from './journey.js';
import { BOOK, ROUTE, baseOf, finishLeg, firstTrip, nextLeg, stamps, textFor, tripRivals } from './trip.js';
import { arriveFrom } from './move.js';
import { createBack } from './back.js';
import { makeCode, codeFrom, cleanName, along, say, isAre, packUsual, SAYS } from './rooms.js';

const $ = id => document.getElementById(id);
const touch = matchMedia('(pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const NAMES = ['Nimal', 'Selvi', 'Fazeel'];
const LEAD = 3.2;          // seconds of countdown
const UNIT = 58;           // road covered by one letter

// ---- what we remember, on this device only
const KEY = 'raceboard.v1', saved = { pack: 'english', level: 'even', color: 'red', sound: true, races: 0, best: 0, keys: [], touch: [], seen: [], daily: {}, days: [] };
let came = null; try { came = arriveFrom(location.hash, document.referrer, localStorage); } catch { /* private window */ } if (came) history.replaceState(null, '', location.pathname + location.search + came.hash);   // sent on from the old address
try { // the second key is from before the game was renamed
  Object.assign(saved, JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('takatuk.v1') || '{}')); } 
catch { /* private window: play without memory */ }
firstRuns(saved); firstLook(saved); firstTrip(saved); firstGhosts(saved); C.firstChase(saved); E.firstEggs(saved); R.firstWheels(saved); firstShow(saved); firstCook(saved); L.firstLantern(saved); B.firstBeds(saved); P.firstBoats(saved); Y.firstStories(saved); firstGifts(saved, firstYard(saved));
const mud = createMud(saved.mud);
if (!PACKS[saved.pack]) saved.pack = 'english';
if (!M.LEVELS[saved.level]) saved.level = 'even';
if (!COLORS[saved.color]) saved.color = 'red';
const reached = () => ALL.filter(p => LIST.includes(p) || saved.toured.includes(p));   // the road trip opens the other four
if (!reached().includes(saved.place)) saved.place = 'colombo';
const save = () => { keepGate(saved); saved.mud = mud.pack(); try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* as above */ } };
const recent = () => touch ? saved.touch : saved.keys;

const scene = new Scene($('scene')), crowd = scene.folk = createCrowd(scene);
const bubbles = new Map(), startled = new Map();   // who said what and who was honked at, by player, or 'me'
let drawn = [];
const parked = new Map();   // friends' tuks in the room, by player
let view = 'home', race = null, lined = { me: 'red', others: [] }, field = '', cruise = 0, homeHop = 0, homeV = 0, lastPlace = 0;

// ---- views and sizes
const BACK = { race: 'quit', result: 'change', lobby: 'leave', join: 'join-back', dare: 'dare-back', progress: 'progress-back', garage: 'garage-done', yard: 'yard-done', trip: 'trip-back' };
const back = createBack({ on: touch, away: () => view !== 'home', go() { $(BACK[view])?.click(); } });   // what the phone's back button presses
function show(v) {
  view = v; document.body.dataset.view = v; document.body.toggleAttribute('data-chase', !!race?.chase); document.body.toggleAttribute('data-eggs', !!race?.eggs); document.body.toggleAttribute('data-sky', !!race?.sky); document.body.toggleAttribute('data-cook', !!race?.cook); document.body.toggleAttribute('data-lantern', !!race?.lantern); document.body.toggleAttribute('data-garden', !!race?.garden); document.body.toggleAttribute('data-boat', !!race?.boat); document.body.toggleAttribute('data-story', !!race?.story); document.body.toggleAttribute('data-water', !!race?.boat && !['fold', 'lift'].includes(race.boat.mode)); if (v === 'result') { $('r-time').previousElementSibling.textContent = race?.sky ? 'grand finales' : race?.cook ? `of ${MEALS.length} recipes` : race?.lantern ? `of ${L.SHAPES.length} shapes` : race?.garden ? `of ${B.PLANTS.length} plants` : race?.boat ? `of ${P.PAPERS.length} papers` : race?.story ? `of ${Y.STORIES.length} stories` : race?.eggs ? 'shops' : 'seconds'; $('r-speed').previousElementSibling.textContent = race?.sky ? 'rockets' : race?.cook ? 'meals cooked' : race?.lantern ? 'lanterns made' : race?.garden ? 'harvests' : race?.boat ? 'flowers' : race?.story ? 'stories told' : 'words a minute'; $('bill').ariaLabel = race?.cook ? 'How every dish turned out' : race?.garden ? 'When every bed is ripe' : race?.boat ? 'How it went on every stretch of the way' : 'What every shop got'; } document.body.toggleAttribute('data-wait', v === 'race' && race?.phase === 'wait'); document.body.toggleAttribute('data-room', !!race?.net || friends?.inRoom()); layout();
  if (v !== 'race') { scrollTo(0, 0); $('count').innerHTML = ''; } back.update();
}
let tallest = innerHeight, wide = innerWidth;
function layout() {
  if (innerWidth !== wide) { wide = innerWidth; tallest = innerHeight; }
  tallest = Math.max(tallest, innerHeight);
  const st = $('stage').style;
  if (view === 'race') {
    // A phone keyboard hides about half the screen, and inside a frame the page is not told. So the race
    // always fits in the top half on touch screens.
    const seen = Math.min(innerHeight, visualViewport ? visualViewport.height * visualViewport.scale : innerHeight);   // a tablet with a mouse can open a keyboard too
    const room = touch ? Math.min(seen, tallest * 0.54) : seen;
    $('lines').style.setProperty('--n', room < 270 ? 1 : room < 340 ? 2 : 3);
    const wait = race?.phase === 'wait', water = document.body.hasAttribute('data-water'), words = wait ? $('wait').offsetHeight + $('react').offsetHeight + 34 : water ? 0 : $('lines').offsetHeight + (touch ? 16 : 70);
    st.height = Math.max(110, Math.min(room - words, touch ? 340 : room * (water ? 0.8 : 0.64))) + 'px';
  } else st.height = '';
  scene.resize();
  if (race) measure();
}
new ResizeObserver(() => scene.resize()).observe($('stage'));
new ResizeObserver(() => { if (race?.phase === 'wait') layout(); }).observe($('wait'));
addEventListener('resize', layout); visualViewport?.addEventListener('resize', layout);
// On a tablet with a mouse the browser pushes the page up to find the words under its keyboard. They have made room themselves by then, so back down.
const unpush = () => { if (view === 'race' && visualViewport.scale < 1.01 && visualViewport.offsetTop > 1) $('stage').scrollIntoView({ block: 'start', behavior: 'instant' }); };
for (const e of ['resize', 'scroll']) visualViewport?.addEventListener(e, () => requestAnimationFrame(unpush));
Promise.allSettled([document.fonts?.load('800 15px "Baloo Thambi 2"', 'தே'), document.fonts?.load('800 15px "Baloo Thambi 2"', 'a')]).then(() => document.fonts?.ready).then(() => { scene.cache.clear(); cards.fresh(); jobs.fresh(); layout(); });
const theme = () => { const t = document.documentElement.dataset.theme; scene.setNight(t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches); };
theme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
scene.calm = calm.matches; calm.addEventListener('change', () => { scene.calm = calm.matches; });

// ---- start screen
const radios = (name, items, body) => items.map(([k, v]) => `<label><input type="radio" name="${name}" id="${name}-${k}" value="${k}" ${saved[name] === k ? 'checked' : ''}>${body(k, v)}</label>`).join('');
$('packs').innerHTML = radios('pack', Object.entries(PACKS), (k, v) => `<span>${v.name}</span>`);
$('levels').innerHTML = radios('level', Object.entries(M.LEVELS), (k, v) => `<span>${v.name}</span>`);
$('colors').innerHTML = radios('color', Object.entries(COLORS), (k, v) => `<span style="--c:${v[0]}"></span>`);
for (const i of $('colors').querySelectorAll('input')) i.ariaLabel = i.value;
let friends = null, install = null;
// The ways to play are cards. Tap one to choose it and Play to start; a tap on the chosen card starts too.
for (const k of ['mode', 'before']) if (!MODES[saved[k]] || saved[k] === 'friends' && !possible || k === 'before' && saved[k] === 'daily') saved[k] = 'race';
$('modes').innerHTML = radios('mode', Object.entries(MODES).filter(([k]) => k !== 'friends' || possible), (k, v) => `<canvas data-way="${k}" aria-hidden="true"></canvas><b>${v}</b><small id="sub-${k}"></small>`);
[...$('modes').children].forEach((l, i) => l.style.setProperty('--i', i));
const cards = createCards($('modes'), () => {
  const on = new Date(), feast = scene.feast && FESTIVALS[scene.feast.id];
  return { mode: saved.mode, place: saved.place, night: scene.night, day: on.getDate(), month: 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[on.getMonth()], done: !!todays()?.done, stamps: saved.trip.got, next: nextLeg(saved.trip) ?? 7,
    free: others(saved.color), me: { color: saved.color, look: saved.look }, party: { hat: !!feast?.hat, snow: !!feast?.snow } };
});
// Somebody new sees their tuk, one line and Play. The rest comes after the first race, or at a tap.
const isNew = () => !saved.all && !saved.races && !saved.chase.runs && !saved.eggs.runs && !saved.sky.shows && !saved.cook.plates && !saved.lanterns.total && !saved.garden.rounds && !saved.boats.trips && !saved.stories.told && !saved.days.length;
let hint = false;
const jobs = createCards($('yard-jobs'), () => ({ place: 'colombo', night: scene.night }), ['cook', 'lantern', 'garden', 'boat', 'story']);   // what you do in the yard: with Amma, with Thatha, in the garden, with Nangi, and with Achchi when the lights are out
const jobSub = () => ({ cook: saved.cook.plates ? known(saved) < MEALS.length ? `${known(saved)} of ${MEALS.length} recipes` : `${meals(saved.cook.plates)} so far` : 'Rice and curry', lantern: saved.lanterns.total ? L.known(saved) < L.SHAPES.length ? `${L.known(saved)} of ${L.SHAPES.length} shapes` : `${L.many(saved.lanterns.total)} so far` : 'Made of paper', garden: B.state(saved).short, boat: yard.sky.rain > 0.5 ? 'It rains! Boat time' : saved.boats.trips ? P.known(saved) < P.PAPERS.length ? `${P.known(saved)} of ${P.PAPERS.length} papers` : `${P.boats(saved.boats.trips)} so far` : 'Down to the sea', story: yard.sky.cut ? 'The light is gone!' : saved.stories.told ? Y.known(saved) < Y.STORIES.length ? `${Y.known(saved)} of ${Y.STORIES.length} stories` : `${Y.many(saved.stories.told)} so far` : 'By candle light' });
const afterDaily = () => { if (saved.mode === 'daily' && todays()?.done) saved.mode = saved.before; };   // done for today: Play goes back to what you played before
function choose(mode, glide = true) {
  if (mode !== 'daily') saved.before = mode; saved.mode = mode; save(); const i = $(`mode-${mode}`); i.checked = true; const box = $('modes'), l = i.parentNode;
  box.scrollTo({ left: l.offsetLeft - (box.clientWidth - l.offsetWidth) / 2, behavior: glide && !scene.calm ? 'smooth' : 'instant' });
}
function play() {
  wake(); hint = false; const had = todays();
  ({ race: begin, chase: beginChase, eggs: () => delivery.begin(), sky: () => fireshow.begin(), daily: () => had?.done ? showDaily(had, false) : beginDaily(), trip: () => journey.open(), friends: () => friends.ask(null) })[saved.mode]();
}
const wash = createWash({ mud, scene, sounds, save, view: () => view, stage: $('stage'), button: $('wash'), say: t => { $('trim-say').textContent = t; }, shine() { hop(9); for (let i = 0; i < (scene.calm ? 0 : 16); i++) { const s = scene.s; scene.bits.push({ star: true, x: scene.W / 2 + (Math.random() - 0.5) * 130 * s, y: scene.laneY(2) - (10 + Math.random() * 85) * s, vx: (Math.random() - 0.5) * 40 * s, vy: -(10 + Math.random() * 40) * s, g: 20 * s, r: (3 + Math.random() * 6) * s, life: 0.5 + Math.random() * 0.8, max: 1.3, color: i % 3 ? '#fff7e6' : '#ffcf24' }); } } });
const garage = createGarage({ saved, save, wash, wake, sounds, show, home: () => goHome(), view: () => view,
  hop: v => { if (race) { if (!scene.calm) race.hopV = v * 15; } else hop(v); }, sparkle: () => scene.sparks(3, race ? meX() : scene.W / 2, 16) });
let fromYard = '';   // started from the yard: then you also go back there
const yard = createYardPage({ saved, save, sounds, wake, show, view: () => view, home: () => goHome(), leave: () => goHome(), room: () => friends.inRoom(), calm: () => scene.calm, colors: COLORS, toast: (...a) => toast(...a), share: t => share(t), jobs: jobSub, cook: () => { fromYard = 'food'; kitchen.begin(); }, lantern: () => { fromYard = 'lanterns'; workshop.begin(); }, garden: () => { fromYard = 'garden'; planting.begin(); }, boat: () => { fromYard = 'boats'; sailing.begin(); }, story: () => { fromYard = 'stories'; telling.begin(); }, yard: o => createYard(scene, { saved, mud, sounds, ...o }) });
const award = () => { const had = garage.award(); yard.award(); return had; };   // what the race brought you: for your tuk, and for your yard
// ---- festivals: the road dresses up by itself. A link with #fest-vesak and so on shows one early, for as long as the page is open.
let early = null;
function dress() {
  const day = early || festivalOn(new Date()), f = day && FESTIVALS[day.id]; scene.setFeast(day); $('present').hidden = !day; $('brand').lastElementChild.textContent = f ? f.hello : 'Type fast. Drive faster.';
  if (day) { $('present').ariaLabel = `Open your ${f.name} present`; $('present').classList.toggle('new', saved.opened !== `${day.id}-${day.year}`); }
}
scene.boom = () => sounds.boom();
$('present').onclick = () => {
  const day = scene.feast; if (!day || scene.show) return; wake(); if (!early) { saved.opened = `${day.id}-${day.year}`; save(); } $('present').classList.remove('new'); sounds.carol(day.id); hop(12);
  const hello = () => { document.body.removeAttribute('data-show'); if (view === 'home') toast(FESTIVALS[day.id].all, 6500); };
  if (scene.treat()) { document.body.setAttribute('data-show', ''); setTimeout(hello, 5600); } else hello();
};
function lookAhead() { const at = location.hash.match(/^#sky-([\d.]+)(?:-([a-z]+))?$/); if (at) { history.replaceState(null, '', location.pathname); yard.sky.set(+at[1], at[2] in WEATHER ? at[2] : ''); return; } const id = location.hash.match(/^#fest-([a-z]+)$/)?.[1]; if (!FESTIVALS[id]) return; history.replaceState(null, '', location.pathname); early = { id, year: new Date().getFullYear() + 1 }; dress(); }
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function home(note) {
  $('packs').style.setProperty('--at', Object.keys(PACKS).indexOf(saved.pack));
  $('levels').style.setProperty('--at', Object.keys(M.LEVELS).indexOf(saved.level));
  const fresh = isNew(), was = document.body.hasAttribute('data-new'), done = !!todays()?.done, streak = D.streakOf(saved.days, today()), n = stamps(saved.trip), who = CHASERS[saved.place], best = saved.chase.best[saved.place], next = nextLeg(saved.trip);
  document.body.toggleAttribute('data-new', fresh); if (!fresh && !saved.met) { saved.met = hint = true; save(); }
  const sub = { race: saved.best ? `Best ${Math.round(saved.best)} wpm` : 'Three rivals', chase: best ? `Best ${C.far(best)}` : big(who.name), eggs: saved.eggs.best ? `Best ${E.eggs(saved.eggs.best)}`  : 'Drive gently', sky: saved.sky.rockets ? `${rockets(saved.sky.rockets)} so far` : 'Just relax', daily: done ? 'Done today' : streak > 1 ? `${streak} days in a row` : 'New today', trip: next === null ? 'You made it!' : n ? `${n} of ${ROUTE.length} stamps` : 'Eight towns', friends: 'Send a link' };
  for (const m of Object.keys(MODES)) if ($(`sub-${m}`)) $(`sub-${m}`).textContent = sub[m];
  $('mode-daily').parentNode.classList.toggle('news', !done); $('start').classList.remove('call');
  $('note').textContent = note || (fresh ? 'Type the words to drive. The first race learns your speed.' : hint ? touch ? 'Swipe the cards and pick how to play.' : 'Pick a card, then press Play.' : {
    race: saved.races ? `You usually type ${Math.round(M.usualSpeed(recent(), touch))} words a minute.` : 'The first race learns your speed.', chase: `${big(who.name)} ${isOf(who)} behind you here.`, eggs: 'No clock. A slip breaks eggs, so take your time.', sky: 'No race and no clock. Every clean word fires a rocket.',
    daily: done ? 'You have done this one. See how it went.' : 'The same text for everyone, today only.', trip: next === null ? 'You drove all the way to Jaffna.' : `Next stop: ${PLACES[ROUTE[next].place].name}.`, friends: 'Race together, or get chased together.' }[saved.mode]);
  $('start').textContent = saved.mode === 'daily' && done ? 'See result' : 'Play'; $('start').ariaLabel = `${$('start').textContent}, ${MODES[saved.mode]}`;
  garage.paint(); yard.paint(); dress(); if (!fresh) choose(saved.mode, false);
  if (was && !fresh && !scene.calm) { $('modes').classList.remove('enter'); void $('modes').offsetWidth; $('modes').classList.add('enter'); }
}
let armed = null;   // the card that was already chosen when the finger came down
$('modes').addEventListener('pointerdown', e => { const i = e.target.closest('label')?.querySelector('input'); armed = i?.checked ? i : null; });
$('modes').addEventListener('click', e => { if (e.target === armed && e.detail) { armed = null; play(); } });
$('setup').addEventListener('change', e => { hint = false; choose(e.target.value); home(); choose(saved.mode); wake(); sounds.key(4); hop(6); });
$('setup').addEventListener('submit', e => { e.preventDefault(); play(); });
$('every').onclick = () => { saved.all = true; save(); wake(); sounds.pass(); home(); $(`mode-${saved.mode}`).focus({ preventScroll: true }); };
// ---- the settings, on a sheet that leaves your tuk in sight
$('options').onclick = () => { wake(); $('setting').textContent = 'The text is for every way to play. Rivals are for a race.'; $('settings').showModal(); };
$('settings').addEventListener('click', e => { if (e.target === $('settings') || e.target === $('settings-done')) $('settings').close(); });
$('settings').addEventListener('close', () => { home(); install?.settle(); });
$('settings').addEventListener('change', e => {
  const { name, value } = e.target; saved[name] = value; save(); wake(); name === 'color' ? sounds.horn(saved.color) : sounds.key(4); home(); if (name === 'color') hop(9);
  $('setting').textContent = { pack: `${PACKS[saved.pack].hint}.`, level: `${M.LEVELS[saved.level].hint}.`, color: 'Every tuk has its own horn.' }[name];
});
const paintSound = () => { $('sound').ariaPressed = String(saved.sound); setSound(saved.sound); };
$('sound').onclick = () => { saved.sound = !saved.sound; save(); paintSound(); wake(); sounds.horn(saved.color); };
const hop = v => { if (!scene.calm && homeHop === 0) homeV = v * 22; };
$('stage').addEventListener('click', e => { // in a room: tap a tuk to honk at that friend, or anywhere else to honk at all
  if (!friends.inRoom() || view === 'race' && race.phase !== 'wait' || e.target.closest('button')) return;
  const box = $('stage').getBoundingClientRect(), t = scene.at(e.clientX - box.left, e.clientY - box.top, drawn);
  wake(); friends.react(1, t && t.uid !== 'me' ? t.uid : null);
});
$('stage').addEventListener('pointerdown', e => { if (view === 'race' && (race?.phase === 'wait' || race?.own)) e.preventDefault(); });   // the keyboard stays open
$('stage').addEventListener('pointerdown', e => { if (race?.own && !e.target.closest('button')) { const box = $('stage').getBoundingClientRect(); wake(); race.own.poke(e.clientX - box.left, e.clientY - box.top); } else if (view !== 'race' && view !== 'yard' && !wash.busy && !friends.inRoom() && !e.target.closest('button')) { wake(); sounds.horn(view === 'dare' ? dared.color : saved.color); hop(10); } });
const caps = [...document.querySelectorAll('h1 span')];
function tapCap(ch) { const c = caps.filter(x => x.textContent === ch && !x.classList.contains('down'))[0]; if (c) { c.classList.add('down'); setTimeout(() => c.classList.remove('down'), 130); } }
if (!scene.calm) caps.forEach((c, i) => setTimeout(() => { c.classList.add('down'); setTimeout(() => c.classList.remove('down'), 110); }, 350 + i * 95));

// ---- a race
const remember = text => { saved.seen = [...saved.seen.filter(t => t !== text), text].slice(-30); };   // so texts do not come back soon
function begin(text, news) {
  wake();
  const free = others(saved.color);
  text ||= M.pickText(PACKS[saved.pack].texts.filter(t => t !== D.dailyText(saved.pack, PACKS[saved.pack].texts, today())), saved.seen);   // the daily stays a surprise
  remember(text);
  const pace = M.rivalSpeeds(saved.level, M.usualSpeed(recent(), touch)), first = Math.floor(Math.random() * 3);
  launch({ text, news, color: saved.color, rivals: [0, 1, 2].map(i => {
    const wpm = pace[(i + first) % 3], times = M.driverTimes(text.length, wpm);
    return { name: NAMES[i], color: free[i], wpm, times, time: times.at(-1) };
  }) });
}
// ---- race your best self: you against the fastest run you ever made of this text
function beginSelf(text) {
  const b = bestOf(saved, text, touch); if (!b) return begin(text); wake(); remember(text);
  launch({ text, color: saved.color, self: true, news: `Your best here: ${b.time.toFixed(1)} seconds.`, rivals: [{ uid: 'ghost', ghost: 'me', name: 'Your best', color: Object.keys(COLORS)[b.color] || saved.color, look: b.look || saved.look, wpm: b.wpm, times: b.times, time: b.times.at(-1) }] });
}
// Texts one after another, for the ways to play without a finish line. The daily stays a surprise.
function wordsAhead() { const list = PACKS[saved.pack].texts.filter(t => t !== D.dailyText(saved.pack, PACKS[saved.pack].texts, today())), words = C.endless(list, saved.seen); return { words, used: Array.from({ length: 3 }, () => words.next().value) }; }
// ---- chase: keep ahead for as long as you can. The rules are in src/chase.js, and who is behind you in src/chasers.js
function beginChase(of = null, place = of?.place || saved.place) { // `of`: a friend's mark to pass
  wake(); const { words, used } = wordsAhead(), best = saved.chase.best[place] || 0, who = CHASERS[place];
  launch({ text: used.join(' ') + ' ', color: saved.color, place, rivals: [], news: of ? `${of.name} got ${C.far(of.letters)}.` : best ? `Your best here is ${C.far(best)}.` : `Stay ahead of ${who.name}!`,
    chase: { who, run: 0, bus: C.createBus(recent().length ? M.usualSpeed(recent(), touch) : null), of, best, words, used, seen: 1.7, spin: 0, lane: 2.4, fire: 0, call: '', callAt: -9, marks: [best, of?.letters || 0].filter(Boolean), from: 0, passed: 0 } });
  pips();
}
function moreWords(r) { const m = r.chase || r.eggs || r.sky, t = m.words.next().value + (r.sky ? '' : ' '); m.used.push(t.trim()); r.run.text += t; r.len = r.run.text.length; $('text').insertAdjacentHTML('beforeend', (r.sky ? '<br>' : '') + spans(t)); measure(); }   // in a show every text starts on a new line
const pips = () => { const n = race.chase.bus.clean; [...$('boost').children].forEach((p, i) => p.classList.toggle('on', i < n)); };
function wordDone(r) {
  const c = r.chase, won = C.word(c.bus); pips(); if (!won) return;
  c.fire = r.clock + 1.5; sounds.boost(); const k = $('boost').classList; k.remove('up'); void $('boost').offsetWidth; k.add('up'); if (!scene.calm) { r.hopV = 120; scene.sparks(myLane(), meX(), 16); }
}
let near = false;
function quiet() { follow(null, null); if (near) { near = false; document.body.removeAttribute('data-near'); } }
function hunt(r, dt, was) { // the one behind you, while you drive
  const c = r.chase, { who } = c, i = r.run.i, call = () => { c.call = who.calls[Math.floor(Math.random() * who.calls.length)]; c.callAt = r.clock; };
  if (r.phase === 'count' && r.clock > -1.5 && !c.hello) { c.hello = true; sounds.call(r.place, 0.7); call(); }
  if (r.phase !== 'go') return;
  let what = '', at = r.clock;
  if (!r.net) what = C.drive(c.bus, i, r.clock, dt);
  else for (at = Math.max(0, was); at < r.clock && what !== 'caught';) { const d = Math.min(0.1, r.clock - at); at += d; what = C.drive(c.bus, i, at, d) || what; }   // a phone that looked away for a while is told what it missed
  const k = C.nearness(c.bus, i);
  if (what === 'caught') return caught(r, at);
  if (r.net) { if (lastOne(r)) return won(r); if (r.clock - (c.spoke || 0) > 0.6) { c.spoke = r.clock; friends.progress(spot(r)); } }
  if (what === 'gear') { sounds.gear(); news(['', `${big(who.name)} ${isOf(who)} speeding up!`, 'Faster!', 'Even faster!', `${who.are ? 'They are' : 'It is'} racing now!`][Math.min(4, c.bus.gear)], ''); }
  follow(r.place, 1 - k); scene.shake = Math.max(0, 0.32 - k) * 7 * who.shake;
  if (k < 0.25 !== near && (k < 0.25 || k > 0.36)) {
    near = !near; document.body.toggleAttribute('data-near', near);
    if (near && r.clock - c.callAt > 3.5) { sounds.call(r.place, 0.8); call(); try { navigator.vibrate?.(60); } catch { /* not allowed here */ } }
    else if (!near) news('You got away!', 'good');
  }
  for (const m of c.marks) if (c.passed < m && i >= m) { c.passed = m; const own = m === c.best; tell(own ? 'Your best yet!' : `You passed ${c.of.name}!`, 'good'); sounds.win(); scene.confetti(); }
  if (i >= 100 * ((c.told || 0) + 1)) { c.told = (c.told || 0) + 1; news(`${C.far(c.told * 100)}!`, 'good'); }
  if (r.clock - r.typed > 3 && $('paused').hidden) { r.typed = r.clock; news('Type the yellow letter to drive.', ''); }
}
function caught(r, at = r.clock) { // they go past, and you are still on the road
  const c = r.chase; r.phase = 'end'; r.endAt = r.clock; r.run.time = at; if (r.net) over(r, at); r.stall = 1.6; sounds.call(r.place, 1.1, true); quiet(); $('caret').classList.add('end'); c.call = c.who.bye; c.callAt = r.clock;
  tell(c.who.got, 'low left bad', 2300); try { navigator.vibrate?.([80, 60, 160]); } catch { /* not allowed here */ } setTimeout(() => { if (race === r) r.net ? roomOver(r) : chaseOver(r); }, 2300);
}
// ---- the chase with friends: one chaser for the whole room, and the last tuk left wins
const spot = r => T.packSpot(r.run.i, C.nearness(r.chase.bus, r.run.i)), driving = r => r.rivals.filter(b => !b.gone && b.time === Infinity);
const over = (r, lasted) => { r.out = +T.toTime(lasted).toFixed(3); friends.finished(spot(r), r.out); };
// A friend whose connection just broke gets a few seconds to come back before you have won.
const lastOne = r => r.rivals.some(b => b.time < Infinity) && r.rivals.every(b => b.time < Infinity || b.gone && performance.now() - b.goneAt > 6000);
function won(r) {
  const c = r.chase; r.phase = 'end'; r.endAt = r.clock; r.stall = 0; r.run.time = Math.max(r.clock, ...r.rivals.filter(b => b.time < Infinity).map(b => T.lasted(b.time) + 0.01)); over(r, r.run.time); c.beaten = true; c.call = c.who.bye; c.callAt = r.clock;
  quiet(); $('caret').classList.add('end'); tell('You win! The last tuk left!', 'good', 2700); sounds.win(); scene.confetti(); scene.treat(); if (!scene.calm) r.hopV = 150; setTimeout(() => { if (race === r) roomOver(r); }, 2700);
}
function heardChase(b, p, r) { // where a friend is, and whether it has them
  const { i, k } = T.unpackSpot(p.p); b.goal = i; b.k = k; if (p.t == null || b.time < Infinity) return;
  b.time = p.t; const left = driving(r), me = r.phase !== 'end', c = r.chase;
  if (!left.length && !me && b.time < r.out && r.rivals.every(x => x === b || x.gone || x.time > b.time)) { b.won = true; c.beaten = true; if (view === 'result') { toast(`${b.name} wins!`, 3000); sounds.end(); } else setTimeout(() => { if (race === r && view === 'race') tell(`${b.name} wins!`, '', 2300); }, 1200); return; }
  c.call = c.who.calls[Math.floor(Math.random() * c.who.calls.length)]; c.callAt = r.clock; if (view === 'race') sounds.call(r.place, 0.5);
  if (me && left.length) tell(`${b.name} is out! ${left.length > 1 ? `${left.length + 1} of you left.` : `Just you and ${left[0].name}.`}`, '', 2600);
}
const rank = r => 1 + r.rivals.filter(b => b.time < Infinity ? b.time < r.out : !b.gone).length;   // whoever still drives lasts longer than you
function drivers(r, x0, dt, tuks) { // everybody as far from the chaser as they really are; those it has stay behind
  const c = r.chase, s = scene.s, on = driving(r).length, end = r.phase === 'end'; let move = 0;
  if (end && (on || r.clock - r.endAt < 30) && !scene.calm) move = Math.max(4, C.busSpeed(c.bus) / 12) * UNIT * s * dt * (c.beaten ? 0.8 : 1);   // your own road has ended, theirs goes on
  for (const b of r.rivals) {
    b.near ??= 0.55; b.near += ((b.k ?? 0.55) - b.near) * (1 - Math.exp(-dt * 5)); if (b.gone && b.time === Infinity) continue;
    if (b.time < Infinity && !b.won) { b.back = (b.back || 0) + (move || Math.max(60 * s, r.v * UNIT * s) * dt) + 50 * s * dt; b.x = (b.outX ??= b.x ?? x0) - b.back; if (b.x < -200 * s) continue; }
    else { const x = r.phase === 'count' ? x0 : b.won ? x0 : Math.min(scene.W - 78 * s - scene.laneX(b.lane), x0 + (b.near - Math.min(1, c.seen)) * c.reach); b.x = b.x == null ? x : b.x + (x - b.x) * Math.min(1, dt * 6); if (move) b.spin += move / s / 12; }
    tuks.push({ uid: b.uid, lane: b.lane, x: b.x, color: b.color, look: b.look, name: b.name, cargo: c.who.cargo && b.time === Infinity, spin: b.spin, stall: b.time < Infinity && !b.won ? 0.4 : 0, rev: r.phase === 'count' && r.clock > -1, tilt: scene.calm ? 0 : -Math.min(0.06, (b.v || 0) * 0.008) });
  }
  if (end) { if (c.beaten && r.out <= Math.min(...r.rivals.map(b => b.time))) r.spin += move / s / 12; else r.back = (r.back || 0) + (move || 60 * s * dt) + 40 * s * dt; }
  return move;
}
function roomTable(first) { // the last one left comes first; whoever still drives is above you
  const r = race, me = { name: 'You', me: true, time: r.out, color: r.color }, all = [me, ...r.rivals.filter(b => !b.gone || b.time < Infinity).map(b => ({ name: b.name, time: b.time, color: b.color, on: b.time === Infinity, k: b.k || 0 }))].sort((a, b) => !!b.on - !!a.on || (a.on ? b.k - a.k : a.time - b.time));
  const n = rank(r), still = all.filter(x => x.on).map(x => x.name), secs = x => T.lasted(x.time), gap = (a, b) => { const d = secs(a) - secs(b); return d < 1 ? 'less than a second' : `${Math.round(d)} ${Math.round(d) === 1 ? 'second' : 'seconds'}`; }, next = all[n - 2], top = Math.max(...all.filter(x => !x.on).map(secs));
  $('headline').textContent = n === 1 ? 'You won!' : `You came ${M.ordinal(n)}`;
  $('gap').textContent = all.length < 2 ? 'Everyone else left.' : still.length ? `${isAre(still)} still driving. Watch!` : n === 1 ? `The last tuk left! ${all[1].name} came closest.` : n === 2 ? `So close! ${all[0].name} was the last one left.` : `${all[0].name} was the last one left. ${next.name} lasted ${gap(next, me)} longer than you.`;
  $('order').innerHTML = all.map((x, i) => `<li class="${x.me ? 'me' : ''}" style="--c:${COLORS[x.color][0]};--on:${x.color === 'yellow' ? '#2b2338' : '#fff'};--w:${x.on ? 100 : secs(x) / top * 100}%;--d:${first ? i * 80 : 0}ms"><span>${esc(x.name)}</span><div${x.on ? ' class="still"' : ''}><b>${x.on ? 'driving' : !still.length && !i && all.length > 1 ? 'last one left' : `${Math.round(secs(x))} s`}</b></div></li>`).join('');
  $('order').classList.toggle('calm', !first); r.share = `Raceboard: ${n === 1 ? 'I was the last tuk left' : `I came ${M.ordinal(n)} of ${all.length}`} in a tuk chase, ${C.far(r.run.i)} ahead of ${r.chase.who.name}.`; return n;
}
function roomOver(r) {
  const c = r.chase, i = r.run.i, mine = M.speed(i, r.run.time), n = roomTable(true), slips = M.missedLetters(r.run), real = r.rivals.some(b => !b.gone || b.time < Infinity);
  countRace(saved, { won: n === 1 && real, friends: real, place: r.place, pack: Object.keys(PACKS).find(k => PACKS[k].texts.includes(c.used[0])) });
  addLetters(saved, r.run.text.slice(0, i), r.run.missed); for (let k = 0, at = 0; k < c.used.length && at < i; at += c.used[k++].length + 1) remember(c.used[k]); save(); garage.clear(); journey.clear();
  $('r-speed').textContent = Math.round(mine); $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = Math.round(r.run.time);
  $('advice').textContent = `You drove ${C.far(i)}. ${slips.length ? `You slipped on: ${slips.join(', ')}.` : 'Not one slip.'}` + extras(r); save();
  r.ended = performance.now(); r.won = n === 1; $('type').blur(); $('result').classList.remove('podium', 'daily'); $('cup').hidden = $('who').hidden = true; dareKeys(false, false); $('again').disabled = false; $('again').textContent = 'Ready for the next chase'; $('change').textContent = 'Back to the room';
  hush(); show('result'); friends.result(); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent}. ${$('gap').textContent}`; if (!award() && garage.almost()) $('advice').textContent += ' ' + garage.almost();
}
// Out of sight a page gets no pictures to draw, but the chaser does not wait.
setInterval(() => { if (document.hidden && view === 'race' && race?.chase && race.net) step(0.05); }, 1000);
function behind(r, x0, dt, tuks) {
  const c = r.chase, s = scene.s, rear = x0 + scene.laneX(c.lane) - scene.laneX(1) - 62 * s, reach = c.reach = Math.min(rear + scene.laneX(1) - 14 * s, 380 * s), all = !!r.net, end = r.phase === 'end' ? r.clock - r.endAt : 0;
  const k = r.phase === 'count' ? r.clock < -2.6 ? 1.7 : 0.55 : r.phase === 'end' ? all && c.beaten ? 1.9 : all && end > 0.5 ? 0.72 : 0 : C.nearness(c.bus, r.run.i), old = c.x ?? -400; if (!r.stop) c.seen += (k - c.seen) * (1 - Math.exp(-dt * (r.phase === 'count' ? 2.6 : all && end ? 2.2 : 7)));
  c.x = rear - c.seen * reach + (end && !all ? (scene.W - rear + (c.who.long + 60) * s) * (0.3 * end + 0.35 * end * end) : 0); if (!r.stop) c.spin += (r.p - (r.wasP ?? 0)) * UNIT / 16 + (c.x - old) / s / 16; r.wasP = r.p;
  c.run += r.stop || scene.calm ? 0 : dt * Math.min(17, 6 + C.busSpeed(c.bus) / 12 * 1.5); scene.rails = !!c.who.rails;
  c.lane += ((end || all ? 3 : 2.4) - c.lane) * Math.min(1, dt * 7); if (end && end < 0.7 && !scene.calm) r.tilt = Math.sin(end * 20) * 0.07 * (1 - end);
  if (all && r.moved) c.spin += r.moved / s / 16;
  if (view === 'race' || end < 3 || all) tuks.push({ who: c.who, run: c.run, end: all ? 0 : end, lane: 1, x: c.x, near: Math.max(0, Math.min(1, c.seen)), spin: c.spin, dust: end > 0.1 && !(all && c.beaten), call: r.clock - c.callAt < 1.5 && c.call });
  if (all && end) return; const at = m => x0 + (m - r.p) * UNIT * s + 100 * s; scene.signs = [Math.floor(r.p / 100), Math.floor(r.p / 100) + 1].filter(n => n > 0 && !c.marks.some(m => Math.abs(m - n * 100) < 2)).map(n => ({ x: at(n * 100), text: C.far(n * 100) }));
  if (c.best) scene.signs.push({ x: at(c.best), text: 'Your best', flag: '#ffcf24' }); if (c.of) scene.signs.push({ x: at(c.of.letters), text: c.of.name, flag: COLORS[c.of.color][0] });
}
let metres = '';
function chaseHud(r) {
  const c = r.chase, i = Math.min(r.p, r.run.i), text = C.far(i), goal = C.nextGoal(r.run.i, c.marks); if (text !== metres) $('place').firstChild.textContent = metres = text;
  if (r.net) { const w = $('strip').clientWidth; [...$('strip').children].forEach((el, n) => { const b = r.rivals[n]; el.hidden = b ? b.gone || b.time < Infinity : r.phase === 'end' && !c.beaten; el.style.transform = `translateX(${(b ? b.near ?? 0.55 : r.phase === 'count' ? 0.55 : Math.min(1, c.seen)) * w}px)`; }); return; }   // left is caught, right is safe
  if (goal !== c.goal) { c.from = c.goal || 0; c.goal = goal; } $('strip').firstChild.style.transform = `translateX(${Math.max(0, Math.min(1, (i - c.from) / (goal - c.from))) * $('strip').clientWidth}px)`;
}
function chaseOver(r) {
  const c = r.chase, i = r.run.i, { before, best } = C.keepChase(saved, r.place, i), { who } = c, mine = M.speed(i, r.run.time), beat = c.of && i > c.of.letters;
  keepWords(r, c.used, beat);
  r.ended = performance.now(); overWith('Go again');
  $('headline').textContent = best && before ? `New best, ${C.far(i)}!` : `You got ${C.far(i)}`;
  $('gap').textContent = c.of ? beat ? `${C.far(i - c.of.letters)} further than ${c.of.name}!` : i === c.of.letters ? `Exactly as far as ${c.of.name}.` : `${c.of.name} got ${C.far(c.of.letters - i)} further.` : !before ? 'That is your best to beat now.' : best ? `${C.far(i - before)} further than before.` : i === before ? 'Exactly as far as your best.' : `Your best here is ${C.far(before)}.`;
  const list = [{ name: 'You', me: true, at: i, color: r.color }, before && { name: best ? 'Before' : 'Your best', at: before, color: r.color, past: true }, c.of && { name: c.of.name, at: c.of.letters, color: c.of.color }].filter(Boolean).sort((a, b) => b.at - a.at);
  $('order').classList.remove('calm'); $('order').innerHTML = list.length < 2 ? '' : list.map((x, n) => `<li class="${x.me ? 'me' : x.past ? 'past' : ''}" style="--c:${COLORS[x.color][0]};--on:${x.color === 'yellow' ? '#2b2338' : '#fff'};--w:${x.at / list[0].at * 100}%;--d:${n * 80}ms"><span>${esc(x.name)}</span><div><b>${C.far(x.at)}</b></div></li>`).join('');
  const slips = M.missedLetters(r.run); $('r-speed').textContent = Math.round(mine); $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = Math.round(r.run.time);
  $('advice').textContent = `${big(who.name)} ${who.are ? 'were' : 'was'} doing ${Math.round(C.busSpeed(c.bus))} words a minute when ${who.are ? 'they' : 'it'} passed you. ${saved.chase.runs < 4 && Object.keys(saved.chase.best).length === 1 ? 'Every town has its own chaser. Go back and tap the town to change it.' : slips.length ? `You slipped on: ${slips.join(', ')}.` : 'Not one slip.'}` + extras(r); save();
  show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent}. ${$('gap').textContent}`; award();
  if (best && before || beat) { sounds.win(); scene.confetti(); scene.treat(); } else sounds.end();
}
function sendChase(c) {
  const i = race.run.i, beat = c.of && i > c.of.letters, url = location.origin + location.pathname + C.makeChase({ name: saved.name, color: Object.keys(COLORS).indexOf(race.color), look: saved.look, letters: i, place: ALL.indexOf(race.place) }), town = PLACES[race.place].name;
  share(`${!c.of ? `I stayed ahead of ${c.who.name} in ${town} for ${C.far(i)} on Raceboard. Can you get further?` : beat ? `I got ${C.far(i - c.of.letters)} further than you, ${c.of.name}! Your turn.` : `${big(c.who.name)} got me after ${C.far(i)}, ${c.of.name}. You are still ahead.`}\n${url}`); saved.tally.sent++; save(); award();
}
function chaseDared() { // somebody opened such a link
  const d = C.readChase(location.hash) || E.readEggs(location.hash); if (!d) { history.replaceState(null, '', location.pathname); goHome(); toast('That challenge link is broken. Ask your friend to send it again.', 5000); return true; }
  const theirs = Object.keys(COLORS)[d.color] || 'red'; race = shown = null; clearInterval(clockT); parked.clear(); dared = { ...d, place: ALL[d.place], color: theirs === saved.color ? others(saved.color)[0] : theirs };
  lined = { me: saved.color, others: [{ uid: 'ghost', name: d.name, color: dared.color, look: d.look, ready: true, ghost: true }] };
  $('dare-title').textContent = `${d.name} challenges you!`; $('dare-text').textContent = d.eggs ? `${d.name} delivered ${E.eggs(d.eggs)} in ${PLACES[dared.place].name}. Type to drive. There is no clock, but every slip breaks eggs.` : `${d.name} stayed ahead of ${CHASERS[dared.place].name} in ${PLACES[dared.place].name} for ${C.far(d.letters)}. Type to drive, and see if you get further.`; $('dare-go').textContent = d.eggs ? 'Load the eggs' : 'Start the chase'; show('dare'); $('dare-go').focus({ preventScroll: true }); return true;
}
// ---- egg delivery: every slip breaks eggs. The rules are in src/eggs.js, the ride is in src/delivery.js
const delivery = createDelivery({
  $, saved, save, scene, sounds, UNIT, ALL, esc, share, wake: () => wake(), words: wordsAhead, race: () => race, launch: o => launch(o), tell: (...a) => tell(...a), news: (...a) => news(...a), award: () => award(), extras: r => extras(r), keep: keepWords,
  dress(party) { if (party) { sounds.win(); scene.confetti(); scene.treat(); } else sounds.end(); },
  finish(r, any) { overWith('Go again'); $('copy').hidden = !any; show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent}. ${$('gap').textContent}`; award(); },
});
// ---- firework show: every clean word fires a rocket. The rules are in src/show.js, the show is in src/fireshow.js
const fireshow = createFireshow({
  $, saved, save, scene, sounds, mud, wake: () => wake(), words: wordsAhead, race: () => race, launch: o => launch(o), tell: (...a) => tell(...a), news: (...a) => news(...a), keep: keepWords,
  finish() { overWith('New show'); $('copy').hidden = true; show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent} ${$('gap').textContent}`; award(); },
});
// ---- cook with Amma: your letters are her hands. The recipes and the rules are in src/cook.js, the kitchen is in src/kitchen.js
const kitchen = createKitchen({
  $, saved, save, scene, sounds, wake: () => wake(), race: () => race, launch: o => launch(o), tell: (...a) => tell(...a), news: (...a) => news(...a), hush: () => hush(), keep: keepWords,
  finish() { overWith(known(saved) < MEALS.length ? 'Next recipe' : 'Cook again'); $('copy').hidden = true; $('same').hidden = false; $('same').textContent = 'See it in my yard'; show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent} ${$('gap').textContent}`; award(); $('won').querySelector('.yard button')?.remove(); },   // one button to the yard is enough
});
// ---- Lantern night: your letters are the hands of Thatha. The shapes and the rules are in src/lantern.js, the veranda is in src/workshop.js
const workshop = createWorkshop({
  $, saved, save, scene, sounds, wake: () => wake(), race: () => race, launch: o => launch(o), tell: (...a) => tell(...a), news: (...a) => news(...a), hush: () => hush(), keep: keepWords,
  finish() { overWith('Next lantern'); $('copy').hidden = false; $('copy').textContent = $('copy').ariaLabel = 'Give it to a friend'; $('same').hidden = false; $('same').textContent = 'See it in my yard'; show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent} ${$('gap').textContent}`; award(); $('won').querySelector('.yard button')?.remove(); },
});
// ---- Amma's garden: your letters dig, sow, water and pick. The rules are in src/beds.js, the garden is in src/planting.js
const planting = createPlanting({
  $, saved, save, scene, sounds, wake: () => wake(), race: () => race, launch: o => launch(o), tell: (...a) => tell(...a), news: (...a) => news(...a), hush: () => hush(), keep: keepWords, heavens: yard.heavens, away: () => { race = null; yard.open('garden'); },
  finish() { overWith('See it in my yard'); $('copy').hidden = true; $('same').hidden = !Object.keys(saved.garden.stock).length; $('same').textContent = 'Cook with Amma'; show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent} ${$('gap').textContent}`; award(); $('won').querySelector('.yard button')?.remove(); },
});
// ---- paper boats: fold one with Nangi, then steer it to the sea. The rules are in src/boats.js, the stream is in src/sailing.js
const sailing = createSailing({
  $, saved, save, scene, sounds, wake: () => wake(), race: () => race, launch: o => launch(o), tell: (...a) => tell(...a), news: (...a) => news(...a), hush: () => hush(), keep: keepWords, heavens: yard.heavens, usual: () => M.usualSpeed(recent(), touch),
  sailing(on) { document.body.toggleAttribute('data-water', on); layout(); },
  finish() { overWith('Make another boat'); $('copy').hidden = true; $('same').hidden = false; $('same').textContent = 'See it in my yard'; show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent} ${$('gap').textContent}`; award(); $('won').querySelector('.yard button')?.remove(); },
});
// ---- power cut night: Achchi tells a ghost story by candle light. The stories are in src/stories.js, the room is in src/telling.js
const telling = createTelling({
  $, saved, save, scene, sounds, wake: () => wake(), race: () => race, launch: o => launch(o), tell: (...a) => tell(...a), news: (...a) => news(...a), hush: () => hush(), keep: keepWords,
  finish() { overWith('Tell another story'); $('copy').hidden = true; $('same').hidden = false; $('same').textContent = 'See it in my yard'; show('result'); $('headline').focus({ preventScroll: true }); $('say').textContent = `${$('headline').textContent} ${$('gap').textContent}`; award(); $('won').querySelector('.yard button')?.remove(); },
});
// What a ride without a finish line leaves behind: which letters slipped, and which texts you have seen.
function keepWords(r, used, beat) { const i = r.run.i; addLetters(saved, r.run.text.slice(0, i), r.run.missed); for (let n = 0, at = 0; n < used.length && at < i; at += used[n++].length + 1) remember(used[n]); if (beat) saved.tally.beaten++; save(); garage.clear(); journey.clear(); }
function overWith(again) { $('type').blur(); $('result').classList.remove('podium', 'daily'); $('cup').hidden = $('waiting').hidden = $('who').hidden = true; $('again').disabled = false; $('again').textContent = again; $('change').textContent = 'Back'; dareKeys(true, false); hush(); }
// ---- the road trip: one town, against rivals that belong to it
function beginLeg(i) {
  wake(); const text = textFor(saved.pack, i, saved.seen), base = baseOf(saved.trip, touch, M.usualSpeed(recent(), touch), recent().length), free = others(saved.color), got = saved.trip.got[i]; remember(text); save();
  launch({ text, color: saved.color, leg: i, place: ROUTE[i].place, news: !saved.races ? '' : got ? `Win to ${got > 1 ? 'keep up with your gold stamp' : 'turn your stamp gold'}.` : `Town ${i + 1} of ${ROUTE.length}. Come 2nd or better for the stamp.`,
    rivals: tripRivals(saved.trip, i, base, text.length).map((r, k) => ({ name: NAMES[k], color: free[k], ...r })) });
}
// ---- the daily race: the first finish counts, and every start before it is a try
const today = () => D.dayOf(new Date());
const todays = (pack = saved.pack) => saved.daily[pack]?.n === today() ? saved.daily[pack] : null;
let shown = null, clockT;   // the daily result on the screen
function beginDaily() {
  wake();
  const pack = saved.pack, n = today(), had = todays(), practice = !!had?.done, text = D.dailyText(pack, PACKS[pack].texts, n), free = others(saved.color);
  launch({ text, color: saved.color, daily: { n, pack, practice }, place: placeOf('daily', n), news: practice ? 'Practice. Your daily result is safe.' : had?.tries ? `Daily race ${n}, try ${had.tries + 1}.` : `Daily race ${n}. Your first finish counts.`,
    rivals: D.dailyRivals(pack, n, text.length).map((r, i) => ({ name: NAMES[i], color: free[i], ...r, time: r.times.at(-1) })) });
}
function countTry({ n, pack, practice }) {
  if (practice) return; const had = saved.daily[pack]?.n === n ? saved.daily[pack] : { n, tries: 0 };
  had.tries++; saved.daily[pack] = had; save();
}
function keepDaily(r, wpm) {
  const { n, pack } = r.daily, rec = saved.daily[pack];
  Object.assign(rec, { pack, done: true, wpm, acc: M.accuracy(r.run), time: r.run.time, place: standing(), words: D.wordsOf(r.run) });
  saved.days = [...saved.days.filter(d => d !== n), n].slice(-400); save(); return rec;
}
const dailyShare = r => D.shareText(r, PACKS[r.pack].name, D.streakOf(saved.days, r.n), `${location.origin}${location.pathname}#daily-${r.pack}`);
function showDaily(rec, fresh) {
  shown = rec; const quick = !fresh || scene.calm, streak = D.streakOf(saved.days, rec.n);
  $('result').classList.remove('podium'); $('result').classList.add('daily'); dareKeys(false, false); $('who').hidden = true; $('cup').hidden = $('waiting').hidden = true;
  $('headline').textContent = rec.place === 1 ? 'You won today!' : `You came ${M.ordinal(rec.place)} today`;
  $('gap').textContent = `Daily race ${rec.n} in ${PACKS[rec.pack].name}${rec.tries > 1 ? `, on try ${rec.tries}` : ''}.`;
  $('r-acc').textContent = rec.acc + '%'; $('r-time').textContent = rec.time.toFixed(1); if (!fresh) $('r-speed').textContent = Math.round(rec.wpm);
  $('words').innerHTML = [...rec.words].map((w, i) => `<i class="w${w}" style="--d:${quick ? 0 : 500 + i * 70}ms"></i>`).join('');
  const slips = [...rec.words].filter(w => w !== '0').length; $('words').ariaLabel = `${rec.words.length} words, ${rec.words.length - slips} without a slip`;
  $('week').innerHTML = Array.from({ length: 7 }, (_, i) => { const n = rec.n - 6 + i, d = new Date(2026, 11, 24 + n), had = saved.days.includes(n); return `<li class="${had ? 'had' : ''}${n === rec.n ? ' now' : ''}"><small>${'SMTWTFS'[d.getDay()]}</small></li>`; }).join('');
  const line = () => { $('streak').textContent = `${streak > 1 ? `${streak} days in a row.` : 'Come back tomorrow to start a streak.'} ${rec.n === today() ? `Next text in ${D.untilNext(new Date())}.` : 'A new text is ready.'}`; };
  line(); clearInterval(clockT); clockT = setInterval(line, 20000);
  $('again').textContent = 'Share result'; $('again').disabled = false; $('same').textContent = 'Practise it'; $('change').textContent = 'Back';
  if (!fresh) { garage.clear(); journey.clear(); show('result'); $('headline').focus({ preventScroll: true }); return; }
  if (!quick) { const r = race; [...rec.words].forEach((w, i) => setTimeout(() => { if (race === r && shown === rec) w === '0' ? sounds.key(i) : sounds.pop(-2); }, 500 + i * 70)); }
}
async function share(text) { // true when it was sent or copied
  if (touch && navigator.share) { try { await navigator.share({ text }); return true; } catch { /* closed the share sheet */ return false; } }
  return copy(text);
}

// ---- beat my time: a link that carries a whole race, to chase whenever you like
const others = c => Object.keys(COLORS).filter(x => x !== c);
let dared = null;
function challenged() { // somebody opened such a link
  if (isYard(location.hash) && !friends.inRoom() && view !== 'race') {
    const v = readYard(location.hash); race = shown = dared = null; clearInterval(clockT); parked.clear(); if (v) yard.visit(v); else { history.replaceState(null, '', location.pathname); goHome(); toast('That yard link is broken. Ask your friend to send it again.', 5000); } return true;
  }
  if (isLight(location.hash) && !friends.inRoom() && view !== 'race') {
    const v = readLight(location.hash, Object.keys(COLORS)); race = shown = dared = null; clearInterval(clockT); parked.clear(); if (v) yard.light(v); else { goHome(); toast('That lantern link is broken. Ask your friend to send it again.', 5000); } return true;
  }
  if ((C.isChase(location.hash) || E.isEggs(location.hash)) && !friends.inRoom() && view !== 'race') return chaseDared();
  if (!isDare(location.hash) || friends.inRoom() || view === 'race') return false;
  const d = readDare(location.hash, BOOK);
  if (!d) { history.replaceState(null, '', location.pathname); goHome(); toast('That challenge link is broken. Ask your friend to send it again.', 5000); return true; }
  const theirs = Object.keys(COLORS)[d.color] || 'red'; race = shown = null; clearInterval(clockT); parked.clear();
  dared = { ...d, place: LIST[d.place] || LIST[0], color: theirs === saved.color ? others(saved.color)[0] : theirs };
  lined = { me: saved.color, others: [{ uid: 'ghost', name: d.name, color: dared.color, look: d.look, ready: true, ghost: true }] };
  $('dare-title').textContent = `${d.name} challenges you!`;
  $('dare-text').textContent = `Beat ${d.time.toFixed(1)} seconds, ${Math.round(d.wpm)} words a minute, in ${PACKS[d.pack].name}. Typed on a ${d.touch ? 'phone' : 'laptop'}.${saved.races ? '' : ' Type the words to drive your tuk.'}`;
  $('dare-go').textContent = `Race ${d.name}`; show('dare'); $('dare-go').focus({ preventScroll: true });
  const at = dared; setTimeout(() => { if (dared === at && view === 'dare') { bubbles.set('ghost', { what: 'horn', at: performance.now() }); sounds.horn(at.color); } }, scene.calm ? 0 : 1100);
  return true;
}
function chase() {
  wake(); const d = dared; remember(d.text);
  launch({ text: d.text, color: saved.color, dare: d, place: d.place, news: `${d.name} did this in ${d.time.toFixed(1)} seconds.`, rivals: [{ uid: 'ghost', ghost: true, name: d.name, color: d.color, look: d.look, wpm: d.wpm, times: d.times, time: d.times.at(-1) }] });
}
$('dare-go').onclick = () => dared.eggs ? delivery.begin(dared) : dared.letters ? beginChase(dared) : chase(); $('dare-back').onclick = () => goHome();
// Give the lantern away: a link for a friend. It leaves your roof only when the link was really sent, and the same link can be sent again
async function giveLantern() {
  const r = race; if (!saved.name) { $('who').firstChild.textContent = 'Your name, so your friend knows who it is from'; $('who').hidden = false; $('who-name').focus(); $('who').scrollIntoView({ block: 'center' }); return; }
  const l = r.lantern.made, code = r.lantern.code ||= makeCode(); if (!l || r.lantern.busy) return; r.lantern.busy = true; const sent = await share(`I made you a ${L.nameOf(l)}. It hangs in your yard when you open this.\n${location.origin}${location.pathname}${makeLight({ name: saved.name, color: Object.keys(COLORS).indexOf(saved.color), look: saved.look }, l, code)}`);
  r.lantern.busy = false; if (!sent || r.lantern.sent) return; r.lantern.sent = true; L.giveAway(saved, l, code); saved.tally.sent++; save(); if (race !== r || view !== 'result') return; $('copy').textContent = $('copy').ariaLabel = 'Send it again'; $('same').textContent = 'See my yard'; $('gap').textContent = $('say').textContent = `Your ${L.nameOf(l)} is on its way. It hangs in your friend's yard as soon as they open the link.`; $('won').querySelector('.yard')?.remove(); $('won').hidden = !$('won').children.length; sounds.join(); yard.paint();
}
function challenge() { // send your own run
  if (!saved.name) { $('who').firstChild.textContent = 'Your name, so your friend knows who to beat'; $('who').hidden = false; $('who-name').focus(); $('who').scrollIntoView({ block: 'center' }); return; }
  if (race.chase) return sendChase(race.chase); if (race.eggs) return delivery.send(race);
  const r = race, d = r.dare, mine = Math.round(M.speed(r.run.text.length, r.run.time)), gap = d && Math.abs(d.time - r.run.time).toFixed(1);
  const url = location.origin + location.pathname + makeDare({ name: saved.name, color: Object.keys(COLORS).indexOf(r.color), look: saved.look, place: Math.max(0, LIST.indexOf(r.place)), touch, text: r.run.text, at: r.run.at });
  const text = !d ? `Can you beat my tuk? I did ${mine} words a minute on Raceboard.` : r.run.time < d.time ? `I beat your time by ${gap} seconds, ${d.name}! Your turn.` : `You are still ${gap} seconds ahead, ${d.name}. Here is my run.`;
  share(`${text}\n${url}`); saved.tally.sent++; save(); award();
}
$('who').addEventListener('submit', e => {
  e.preventDefault(); const name = cleanName($('who-name').value); if (!name) return $('who-name').focus();
  saved.name = name; save(); $('who').hidden = true; race?.lantern ? giveLantern() : challenge();
});

const spans = text => text.split(' ').map((w, i, a) => `<span>${[...w + (i < a.length - 1 ? ' ' : '')].map(c => `<u>${c}</u>`).join('')}</span>`).join('');
const lane = (i, n) => n <= 3 ? 3 - n + i : i * 3 / n;     // you are always in the lane nearest to the eye
const settle = list => list.map((x, i) => ({ p: 0, goal: 0, from: 0, side: 0, spin: 0, x: parked.get(x.uid)?.x ?? null, time: Infinity, ...x, lane: lane(i, list.length) }));
// Starts any race. `net` is there for a race with friends: { n, startAt, now }. `from` is how many letters a fair
// race lets you skip. Your place on the road is always how much of your own text is done, so all start level.
function launch({ news: first = '', place = saved.place, text, from = 0, color, rivals, net = null, daily = null, dare = null, leg = null, self = false, chase = null, eggs = null, sky = null, cook = null, lantern = null, garden = null, boat = null, story = null, phase = 'count' }) {
  scene.ground = []; crowd.clear();
  shown = null; race = {
    daily, dare, leg, self, chase, eggs, sky, cook, lantern, garden, boat, story, own: sky ? fireshow : cook ? kitchen : lantern ? workshop : garden ? planting : boat ? sailing : story ? telling : null, place,
    run: M.createRun(text.slice(from)), from, len: text.length, net, color, rivals: settle(rivals), clock: phase === 'go' ? 0 : -LEAD, stop: false, phase, shown: 9, p: 0, told: -9, typed: 0, v: 0, spin: 0, stall: 0, tilt: 0, hop: 0, hopV: 0, wpm: 0, ended: 0, warned: -9, ride: R.createRide(),
  };
  // words stay whole, letters are separate so each can react
  $('text').innerHTML = '<i id="caret"></i>' + (sky || cook || lantern || garden || boat || story ? (sky || cook || lantern || garden || boat || story).used.map(spans).join('<br>') : spans(text.slice(from) || ' '));
  $('strip').innerHTML = race.rivals.map(r => `<i class="${r.ghost === 'me' ? 'past' : ''}" style="--c:${COLORS[r.color][0]}"></i>`).join('') + `<i class="me" style="--c:${COLORS[color][0]}"></i>`;
  $('count').innerHTML = ''; $('paused').hidden = true; lastPlace = 0; field = $('type').value = '';
  $('type').ariaDescription = text;
  const short = race.rivals.filter(b => b.from).map(b => b.name);
  hush(); if (chase) $('boost').className = 'chip';
  const fair = from ? `Fair race: your text is ${from} letters shorter.` : short.length ? `Fair race: ${say(short)} ${short.length > 1 ? 'have' : 'has'} a shorter text.` : '';
  if (first) { tell(first, 'low', fair ? 2300 : 4200); const r = race; if (fair) setTimeout(() => { if (race === r && r.phase !== 'end') tell(fair, 'low', 2600); }, 2300); }
  else if (fair) tell(fair, 'low', 4600);
  else if (net) tell(`Everyone is here. Next stop: ${PLACES[place].name}!`, 'low', 3600);
  else if (!saved.races && phase !== 'wait') tell('Slipped? Just tap the right letter.', 'low', 6500);
  else if (!saved.wheels.rides && saved.races < 9 && phase !== 'wait') tell('Type 20 letters without a slip and see what happens.', 'low', 6000);
  show('race');
  const open = document.activeElement === $('type');
  $('type').focus({ preventScroll: true });   // inside the tap, or iPhones keep the keyboard shut
  if (net && touch && !open) nudge();
  scrollTo(0, 0);
}
// Short news over the road while you race. A `hold` message stays until hush() or the next one.
let tipT, held = false;
function tell(text, kind = '', ms = 1900, hold = false) {
  const t = $('tip'); held = hold; if (race) race.told = race.clock;
  t.textContent = text; t.className = kind; void t.offsetWidth; t.classList.add('on');
  clearTimeout(tipT); if (!hold) tipT = setTimeout(hush, ms);
}
function hush() { held = false; clearTimeout(tipT); $('tip').classList.remove('on'); }
const news = (text, kind) => { if (race && !held && race.clock - race.told > 1.6) tell(text, kind); };   // skipped when there is a lot going on
function nudge() { $('paused').hidden = false; $('paused').firstChild.textContent = 'Keep going!'; $('paused').lastChild.textContent = touch ? 'Tap to open your keyboard' : 'Click or press any key'; }
let marks = [], chars = [];
function measure() { // where each letter sits, read once, so typing never waits for layout
  const base = $('text').getBoundingClientRect();
  chars = [...$('text').querySelectorAll('u')];
  marks = chars.map(c => { const r = c.getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.width]; });
  place();
}
function place() {
  const i = Math.min(race.run.i, chars.length - 1), m = marks[i], line = marks[0] ? $('lines').offsetHeight / +getComputedStyle($('lines')).getPropertyValue('--n') : 1;
  if (!m || !race.run.text) return;
  $('caret').style.transform = `translate(${m[0] - 2}px,${m[1]}px)`; $('caret').style.width = m[2] + 4 + 'px';
  const row = Math.round(m[1] / line), rows = Math.round(marks.at(-1)[1] / line) + 1, n = Math.round($('lines').offsetHeight / line);
  $('text').style.transform = `translateY(${-Math.max(0, Math.min(row - (n > 2 ? 1 : 0), rows - n)) * line}px)`;
  chars[i].classList.add('now');
}
function tap(ch) {
  const r = race, i = r.run.i; if (r.phase !== 'go' || r.own?.tap?.(r, ch) || ch === ' ' && r.own?.spare(r)) return; const res = M.press(r.run, ch, r.clock);
  if (res === 'over' || res === 'ignored') return;
  if (res === 'miss') {
    r.stall = 0.45; r.typed = r.clock; r.slips = r.slipAt === i ? r.slips + 1 : 1; r.slipAt = i; sounds.miss(); if (r.chase) { C.slip(r.chase.bus, r.slips > 1); pips(); } else if (r.eggs) delivery.slipped(r, r.slips > 1); else r.own?.slipped(r, r.slips > 1);
    if (r.slips === 3 && !held) { const c = r.run.text[i]; tell(c === ' ' ? 'Press space to go on.' : `Type the letter ${c.toUpperCase()} to go on.`, 'bad', 2600); }
    if (!r.own) slipDown(r); try { navigator.vibrate?.(35); } catch { /* not allowed here */ }
    const c = $('caret'); c.classList.add('bad'); chars[i].classList.add('slip');
    $('lines').classList.remove('shake'); void $('lines').offsetWidth; $('lines').classList.add('shake');
    return;
  }
  $('caret').classList.remove('bad'); r.typed = r.clock; r.stall = 0;
  chars[i].classList.remove('now', 'slip'); chars[i].classList.add('ok', 'hop');
  sounds.key(r.run.streak); if (r.own) { r.own.moved(r); if ((r.cook || r.lantern || r.garden || r.boat || r.story) && res === 'done') return $('caret').classList.add('end'); if (r.sky && r.run.text.length - r.run.i < 160) moreWords(r); return place(); }
  mud.drive(1, scene.raining); if (R.typed(r.ride, r.run.streak)) goneUp(r); else if (r.ride.up && !r.ride.passed && saved.wheels.best > 9 && r.ride.letters > saved.wheels.best) { r.ride.passed = true; news('Your longest ride yet!', 'good'); sounds.sold(false); }
  if (res === 'word') { sounds.word(); if (!scene.calm) { r.hopV = 70; scene.sparks(myLane(), meX()); } if (r.chase) wordDone(r); }
  if (res === 'done') { $('caret').classList.add('end'); return finish(); }
  if (r.net) friends.progress(r.chase ? spot(r) : r.from + r.run.i);
  if (r.eggs) delivery.moved(r);
  if ((r.chase || r.eggs) && r.run.text.length - r.run.i < 110) moreWords(r);
  place();
}
// ---- two wheels: the rules and the balance are in src/wheels.js
function goneUp(r) {
  const first = !saved.wheels.rides && r.ride.rides === 1, text = first ? 'Two wheels! Stay clean to stay up.' : 'On two wheels!', kind = r.eggs || r.chase ? 'low good' : 'good'; sounds.tip(); if (first && !held) tell(text, kind, 2800); else news(text, kind);
  $('say').textContent = text;
}
function slipDown(r) { const n = R.drop(r.ride); if (n > 2 || r.ride.passed) news(r.ride.passed ? `Your best ride: ${C.far(n)}!` : `Down after ${C.far(n)}.`, r.eggs || r.chase ? 'low' : ''); if (r.ride.a) { r.ride.fell = true; crowd.sigh(); } r.ride.passed = false; }
// How the last race went on two wheels, and how dirty it got, for the result.
function rideWords(r) { const k = R.keepRide(saved, r.ride); return !k || k.letters < 3 ? '' : k.best && k.before ? `On two wheels for ${C.far(k.letters)}, your longest yet!` : `On two wheels for ${C.far(k.letters)}.`; }
function mudWords() { if (mud.total() < 0.5) { saved.told = false; return ''; } if (saved.told) return ''; saved.told = true; return 'Your tuk is muddy. Wash it in My tuk.'; }
const extras = r => [rideWords(r), mudWords()].filter(Boolean).map(x => ' ' + x).join('');
function balance(r, dt) {
  const { ride } = r, top = r.eggs ? R.TOP * 0.36 : R.TOP; if (r.phase === 'end' && ride.up) { R.drop(ride); ride.bow = true; }
  const hit = R.balance(ride, r.run.streak, dt, { top, gently: r.phase === 'end' && !ride.fell, calm: scene.calm }); if (hit) { sounds.land(hit, ride.fell && hit > 0.4 && crowd.size > 2); ride.jolt = 0.22 * hit; if (hit > 0.3) { const s = scene.s, x = meX() + scene.laneX(myLane()), y = scene.laneY(myLane()); for (let i = 0; i < 12 * hit; i++) scene.puff(x + (Math.random() * 100 - 58) * s, y - Math.random() * 6 * s, scene.night ? '#8d7fa3' : '#e3d9cf', 1 + hit); if (r.eggs) r.eggs.push += (Math.random() < 0.5 ? -1 : 1) * 24 * hit; } if (hit > 0.4) ride.fell = false; }
  ride.jolt = Math.max(0, (ride.jolt || 0) - dt); const lean = R.lean(ride, scene.calm); r.rise = lean > 0.02 ? -90 - R.rise(lean, -18, -90, R.WIDE / 2) : 0; return lean;
}
$('type').addEventListener('input', () => {
  const now = $('type').value, got = M.readInput(field, now); field = now;
  if (race?.phase === 'wait' && got.chars) { race.hopV = 90; sounds.key(got.chars.charCodeAt(0) % 9); }   // rev while you wait
  if (!race || race.phase !== 'go' || race.stop) return;
  if (got.filled && race.clock - race.warned > 2) { race.warned = race.clock; toast('Tap one letter at a time. Swipes and suggestions do not count.'); }
  for (const ch of got.chars) tap(ch);
});
$('type').addEventListener('paste', e => e.preventDefault());
$('type').addEventListener('pointerdown', e => { if (document.activeElement === $('type')) e.preventDefault(); });

const pause = () => {
  if (!race || view !== 'race' || race.phase === 'end' || race.phase === 'wait' || race.stop) return;
  if (race.net) return nudge();              // friends do not wait, so the race goes on
  if (race.own) { hush(); $('paused').hidden = false; $('paused').firstChild.textContent = race.cook ? 'Amma is waiting' : race.garden ? 'Amma is waiting' : race.lantern ? 'Thatha is waiting' : race.boat ? 'Nangi is waiting' : race.story ? 'Achchi is waiting' : 'Enjoy the view'; $('paused').lastChild.textContent = touch ? 'Tap here to type on' : 'Click here or press any key'; return; }   // nothing to miss, so the show goes on
  race.stop = true; $('paused').hidden = false; $('paused').firstChild.textContent = 'Paused'; $('paused').lastChild.textContent = touch ? 'Tap to carry on' : 'Click or press any key';
};
const resume = () => { if (!race) return; $('type').focus({ preventScroll: true }); race.stop = false; $('paused').hidden = true; };
$('type').addEventListener('blur', pause);
$('paused').onclick = resume;
$('keys').onclick = () => { $('type').blur(); resume(); };   // some phones hide the keyboard without telling the page
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); mute(); } friends.away(document.hidden); if (!document.hidden && view === 'home') home(); });
for (const b of ['quit', 'keys', 'paused', 'wait-go', 'wait-invite']) $(b).addEventListener('pointerdown', e => e.preventDefault());
const goHome = () => { fromYard = ''; race = shown = dared = null; if (isDare(location.hash) || C.isChase(location.hash) || E.isEggs(location.hash) || isYard(location.hash) || isLight(location.hash)) history.replaceState(null, '', location.pathname); clearInterval(clockT); parked.clear(); hush(); $('type').blur(); afterDaily(); show('home'); home(); install?.settle(); };
const toMap = () => { race = shown = null; hush(); $('type').blur(); journey.open(); };
const leave = () => { save(); if (view === 'race' && race?.sky?.show.rockets) return fireshow.end(race); if (view === 'race' && race?.leg != null) return toMap(); if (race?.own && fromYard) { const to = view === 'result' ? fromYard : ''; race = null; hush(); $('type').blur(); return yard.open(to); } if (!friends.inRoom()) return goHome(); const quit = race?.phase !== 'end'; race = null; $('type').blur(); friends.back(quit); };
$('react').addEventListener('pointerdown', e => { e.preventDefault(); wake(); });
$('quit').onclick = leave;
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (view === 'race') {
    if (e.key === 'Escape') { e.preventDefault(); leave(); }
    else if (!$('paused').hidden && e.key !== 'Tab') { e.preventDefault(); resume(); }
  } else if (view === 'home') {
    if (/^[a-z]$/i.test(e.key)) { tapCap(e.key.toLowerCase()); sounds.key(e.key.charCodeAt(0) % 9); cruise = Math.min(3, cruise + 0.5); }
    if (e.key === 'Enter' && !e.target.closest('button') && !$('settings').open && !$('how').open) { e.preventDefault(); play(); }
  } else if (view === 'progress' || view === 'garage' || view === 'yard' || view === 'trip') { if (e.key === 'Escape') { e.preventDefault(); goHome(); } else if (view === 'trip' && e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); $('trip-go').click(); } }
  else if (view === 'result' && e.key === 'Enter' && !e.target.closest('button,input') && performance.now() - (race?.ended || 0) > 600) { e.preventDefault(); $('again').click(); }
});

const mine = r => along(r.run.i, 0, r.run.text.length) * r.len;   // in letters of the whole road
const standing = () => 1 + race.rivals.filter(b => !b.gone && (race.phase === 'end' ? b.time < race.run.time : b.times ? b.p > mine(race) : b.time < Infinity || b.goal > mine(race) + 0.01)).length;
function finish() {
  const r = race; r.phase = 'end'; r.stall = 0; r.endAt = r.clock;
  if (r.net) friends.finished(r.len, r.run.time);
  const n = standing(); hud(); n === 1 ? sounds.win() : sounds.end();
  tell(r.self ? n === 1 ? 'New best!' : 'Your best was faster.' : n === 1 ? 'You win!' : `You finished ${M.ordinal(n)}!`, 'good', 2500);
  if (n === 1) { scene.confetti(); scene.treat(); }
  setTimeout(() => { if (race === r) results(); }, 1500);
}
function table(first) { // the order across the line; in a room it fills in as friends finish
  const r = race, len = r.len, mine = M.speed(r.run.text.length, r.run.time), still = r.rivals.filter(b => !b.gone && b.time === Infinity).map(b => b.name);
  const all = [{ name: 'You', me: true, wpm: mine, time: r.run.time, color: r.color }, ...r.rivals.filter(b => !b.gone || b.time < Infinity).map(b => ({ name: b.name, past: b.ghost === 'me', wpm: b.wpm ?? (b.time < Infinity ? M.speed(len - b.from, b.time) : 0), time: b.time, color: b.color, at: b.goal / len }))].sort((a, b) => a.time - b.time);
  const n = all.findIndex(x => x.me) + 1, near = n === 1 ? all[1] : all[n - 2], secs = near && Math.abs(near.time - r.run.time).toFixed(1), top = Math.max(...all.map(x => x.wpm));
  $('headline').textContent = n === 1 ? 'You won!' : `You came ${M.ordinal(n)}`;
  $('gap').textContent = !near ? 'Everyone else left.' : near.time === Infinity ? `First across the line. ${isAre(still)} still typing.` : (n === 1 ? `${secs} seconds ahead of ${near.name}.` : `${secs} seconds behind ${near.name}.`) + (still.length ? ` ${isAre(still)} still typing.` : '');
  $('order').innerHTML = all.map((x, i) => `<li class="${x.me ? 'me' : x.past ? 'past' : ''}" style="--c:${COLORS[x.color][0]};--on:${x.color === 'yellow' ? '#2b2338' : '#fff'};--w:${(x.time < Infinity ? x.wpm / top : x.at) * 100}%;--d:${first ? i * 80 : 0}ms"><span>${esc(x.name)}</span><div${x.time < Infinity ? '' : ' class="still"'}><b>${x.time < Infinity ? Math.round(x.wpm) : Math.round(x.at * 100) + '%'}</b></div></li>`).join('');
  if (r.self) { $('headline').textContent = n === 1 ? 'You beat your best!' : 'Your best still stands'; $('gap').textContent = n === 1 ? `${secs} seconds faster on this text.` : `You were ${secs} seconds behind it.`; }
  $('order').classList.toggle('calm', !first);
  r.share = `Raceboard: I came ${M.ordinal(n)} of ${all.length} in a tuk race, ${Math.round(mine)} words a minute, ${M.accuracy(r.run)}% right first time.`;
  return mine;
}
function dareKeys(on, back) { // the third small button: copy the result, or challenge a friend with it
  $('copy').classList.toggle('dare', on); $('copy').textContent = on ? 'Challenge' : 'Copy result'; $('copy').ariaLabel = on ? 'Challenge a friend to beat your time' : 'Copy result'; $('copy').hidden = back;
}
function results() {
  const r = race, mine = table(true), list = recent(), before = list.length ? M.usualSpeed(list, touch) : 0, best = saved.best;
  list.push(mine); if (list.length > 5) list.shift(); saved.races++; saved.best = Math.max(best, mine); addRun(saved, r.run, { now: Date.now(), touch, place: r.self ? 0 : standing(), of: 1 + r.rivals.filter(b => !b.gone || b.time < Infinity).length });
  keepRun(saved, r.run, { color: Object.keys(COLORS).indexOf(r.color), look: saved.look, touch });
  countRace(saved, { won: !r.self && standing() === 1 && r.rivals.some(b => !b.gone), clean: !r.run.missed.size, best: best && mine > best, friends: r.net && r.rivals.some(b => !b.gone || b.time < Infinity), beaten: r.dare && standing() === 1, pack: Object.keys(BOOK).find(k => BOOK[k].texts.some(t => t.endsWith(r.run.text))), place: r.place }); const leg = r.leg == null ? null : finishLeg(saved, r.leg, standing()); save(); garage.clear(); journey.clear();
  $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = r.run.time.toFixed(1);
  const slips = M.missedLetters(r.run), diff = Math.round(mine - before), say = [];
  if (r.daily?.practice) say.push(`Practice: your daily result stays at ${Math.round(saved.daily[r.daily.pack].wpm)}.`);
  if (r.from) say.push(`Fair race: your text was ${r.from} letters shorter.`);
  if (best && mine > best) say.push('That is your new best speed.');
  else if (before) say.push(diff > 0 ? `${diff} faster than your usual.` : diff < 0 ? `${-diff} slower than your usual.` : 'Right on your usual speed.');
  else say.push(r.net ? 'Your speed is saved for fair races.' : 'Rivals will now match your own speed.');
  say.push(slips.length ? `You slipped on: ${slips.join(', ')}.` : 'Not one slip.');
  $('advice').textContent = say.join(' ') + extras(r); save();
  race.ended = performance.now(); $('type').blur(); $('again').disabled = false; $('cup').hidden = true; $('result').classList.remove('podium', 'daily'); $('who').hidden = true; dareKeys(!r.net && !r.daily, !!r.dare); r.won = standing() === 1; $('again').textContent = r.net ? 'Ready for the next race' : r.dare ? r.won ? 'Send my time back' : 'Try again' : r.daily ? 'Practise again' : r.self ? 'Try again' : 'Race again'; $('same').textContent = r.dare ? r.won ? 'Try again' : 'Send my time' : r.daily ? 'Daily result' : r.self ? 'New text' : 'Race my best'; $('change').textContent = r.net ? 'Back to the room' : 'Change race'; hush(); show('result'); friends.result(); $('headline').focus({ preventScroll: true });
  $('say').textContent = `${$('headline').textContent}. ${Math.round(mine)} words a minute.`;
  if (r.daily && !r.daily.practice) showDaily(keepDaily(r, mine), true);
  if (leg) {
    const next = journey.stamp(r.leg, leg, standing()); r.passed = leg.now > 0; $('again').textContent = !r.passed ? 'Try again' : next === null ? 'See the map' : `Drive on to ${journey.name(next)}`; $('same').textContent = r.passed ? 'Race again' : 'See the map'; $('change').textContent = 'Leave trip';
    if (leg.there) { const party = () => { if (race === r && view === 'result') scene.confetti(); }; setTimeout(() => { if (race === r) sounds.cup(); party(); }, 1100); if (!scene.calm) setTimeout(party, 2000); }
    $('say').textContent += ` ${$('stamp-say').textContent}`;
  }
  if (!award() && garage.almost()) $('advice').textContent += ' ' + garage.almost();
  const t0 = performance.now(), up = () => { const k = scene.calm ? 1 : Math.min(1, (performance.now() - t0) / 700); $('r-speed').textContent = Math.round(mine * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(up); }; up();
}
// The end of a tournament. The steps rise from third to first, then the winner's name lands.
function podium(list, uid, of) {
  const n = list.findIndex(p => p.uid === uid), me = list[n], top = list[0], second = list[1], word = k => `${k} ${k === 1 ? 'point' : 'points'}`;
  race.podium = true; $('result').classList.add('podium'); $('again').textContent = 'New tournament';
  $('headline').textContent = n === 0 ? 'You won the tournament!' : `${top.name} won the tournament!`;
  $('gap').textContent = n > 0 ? `You came ${M.ordinal(n + 1)} with ${word(me.points)}.` : !second ? 'Nobody else stayed to the end.' : top.points === second.points ? `Level with ${second.name} on points, but faster in the last race.` : `${word(top.points - second.points)} ahead of ${second.name}.`;
  $('podium').innerHTML = list.slice(0, 3).map((p, i) => `<li class="p${i + 1}${p.uid === uid ? ' me' : ''}" style="--c:${COLORS[p.color][0]};--on:${p.color === 'yellow' ? '#2b2338' : '#fff'}"><span>${i ? '' : '<svg viewBox="0 0 32 22" aria-hidden="true"><path d="M2 5l7 6 7-10 7 10 7-6-3 16H5z"/></svg>'}${p.uid === uid ? 'You' : esc(p.name)}</span><div><b>${i + 1}</b><small>${word(p.points)}</small></div></li>`).join('');
  $('rest').textContent = list.slice(3).map((p, i) => `${M.ordinal(i + 4)} ${p.uid === uid ? 'You' : p.name}, ${word(p.points)}`).join('. '); $('rest').hidden = list.length < 4;
  race.share = `Raceboard tournament, ${of} races: ` + list.map((p, i) => `${M.ordinal(i + 1)} ${p.uid === uid ? saved.name : p.name} ${p.points}`).join(', ') + '.';
  $('say').textContent = `${$('headline').textContent} ${$('gap').textContent}`; scrollTo(0, 0);
  if (n === 0 && second) { saved.tally.cups++; save(); award(); }
  const r = race, party = () => { if (race === r && view === 'result') scene.confetti(); };
  if (scene.calm) sounds.cup(); else { setTimeout(() => { if (race === r) sounds.cup(); party(); }, 1000); if (n === 0) { setTimeout(party, 1700); setTimeout(party, 2500); } }
}
$('again').onclick = () => race?.own ? race.own.begin() : race?.eggs ? delivery.begin(race.eggs.of) : race?.chase && !race.net ? beginChase(race.chase.of) : shown ? share(dailyShare(shown)) : race?.dare ? race.won ? challenge() : chase() : race?.daily ? beginDaily() : race?.net ? friends.ready() : race?.leg != null ? race.passed ? toMap() : beginLeg(race.leg) : race?.self ? beginSelf(race.run.text) : begin();
$('same').onclick = () => { if (race?.garden) { fromYard = 'food'; return kitchen.begin(); } if (race?.cook) { race = null; return yard.open('food'); } if (race?.lantern) { race = null; return yard.open('lanterns'); } if (race?.boat) { race = null; return yard.open('boats'); } if (race?.story) { race = null; return yard.open('stories'); } if (shown) return beginDaily(); if (race.dare) return race.won ? chase() : challenge(); if (race.leg != null) return race.passed ? beginLeg(race.leg) : toMap(); if (!race.daily) return race.self ? begin() : beginSelf(race.run.text); const had = todays(race.daily.pack); had?.done ? showDaily(had, false) : goHome(); };
$('change').onclick = leave;
async function copy(text) { try { await navigator.clipboard.writeText(text); toast('Copied. Paste it in a chat.'); return true; } catch { toast(text, 7000); return false; } }
$('copy').onclick = () => race?.lantern ? giveLantern() : race?.eggs || race?.chase && !race.net ? challenge() : shown || race.net || race.daily ? copy(shown ? dailyShare(shown) : race.share) : challenge();
let toastT; function toast(s, ms = 2600) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); }

// ---- every frame
const meX = () => race?.chase ? scene.W * 0.66 - 15 * scene.s : scene.W * 0.4 - 39 * scene.s, myLane = () => race?.chase ? 2.4 : 3;
document.documentElement.style.setProperty('--grain', pageGrain()); $('wpm').insertAdjacentHTML('beforeend', dial());
function hud() {
  if (race.chase) return chaseHud(race); if (race.eggs) return delivery.hud(race);
  const n = standing(), r = race, len = r.len, w = $('strip').clientWidth;
  if (n !== lastPlace) { $('place').firstChild.textContent = M.ordinal(n); if (lastPlace) { const c = $('place').classList; c.remove('up', 'down'); void $('place').offsetWidth; c.add(n < lastPlace ? 'up' : 'down'); } lastPlace = n; }
  const now = String(Math.round(r.wpm)); if ($('wpm').firstChild.textContent !== now) $('wpm').firstChild.textContent = now;
  // the needle sweeps once when the engine starts, and trembles at speed
  const sweep = r.phase === 'count' && !scene.calm && r.clock > -1.9 ? Math.sin(Math.min(1, (r.clock + 1.9) / 1.6) * Math.PI) * 120 : 0, tremble = scene.calm || r.wpm < 5 ? 0 : Math.sin(performance.now() / 31) * (0.3 + r.wpm * 0.006);
  $('wpm').lastChild.style.transform = `rotate(${(Math.min(122, Math.max(sweep, r.wpm + tremble)) * 2.25 - 135).toFixed(1)}deg)`;
  [...$('strip').children].forEach((el, i) => { const b = r.rivals[i], p = b ? b.p : Math.min(r.p, len); el.hidden = !!b?.gone; el.style.transform = `translateX(${p / len * w}px)`; });
}
// Where you are: your own choice, but one place for all in the daily race, in a challenge and in each race of a room.
const where = () => view === 'lobby' ? friends.place() : race ? race.place : view === 'trip' ? journey.place() : view === 'dare' ? dared.place : shown ? placeOf('daily', shown.n) : saved.place;
let looked;
function look() {
  const place = where(); if (place === looked) return;
  if (looked) scene.setPlace(place); else { scene.place = place; }
  looked = place; $('town').lastChild.textContent = PLACES[place].name;
}
$('town').onclick = () => { // the next place
  if (view !== 'home') return;
  const open = reached(); saved.place = open[(open.indexOf(saved.place) + 1) % open.length]; save(); wake(); sounds.pass(); hop(8); cruise = Math.max(cruise, 1.6);
  hint = false; home();
  $('town').ariaLabel = `Place: ${PLACES[saved.place].name}. Go to the next one`;
};
$('town').ariaLabel = `Place: ${PLACES[saved.place].name}. Go to the next one`;
function step(dt) {
  const s = scene.s, tuks = []; let move = 0, line = null, gate = null; scene.signs = []; scene.stalls = []; scene.above = null; scene.rails = false; scene.shake = 0; if (!race?.chase || race.phase !== 'go' || race.stop) quiet();
  let up = 0; if (view === 'home' || view === 'join' || view === 'progress' || view === 'garage' || view === 'trip' || view === 'result' && !race) {
    cruise = Math.max(0, cruise - dt); move = scene.calm ? 0 : (70 + cruise * 90) * s * dt * rolling;
    homeV -= 900 * dt; homeHop = Math.max(0, homeHop + homeV * dt); if (!homeHop) homeV = 0;
    race0.spin += move / s / 12; tuks.push(race0.tuk = { lane: 2, dirt: mud, still: rolling < 0.5, x: scene.W / 2 - 26 * s, color: saved.color, look: garage.look(), spin: race0.spin, hop: homeHop, tilt: -cruise * 0.02, rush: cruise > 1, me: false }); rolling = wash.step(dt, race0.tuk);
  } else if (view === 'yard') race0.tuk = null; else if (view === 'lobby' || view === 'dare' || race.phase === 'wait') { // lined up on the grid
    const x0 = meX(); gate = { x: x0 + 76 * s, lit: 0 };
    if (race) { race.hopV -= 700 * dt; race.hop = Math.max(0, race.hop + race.hopV * dt); if (!race.hop) race.hopV = 0; }
    park(dt, x0, tuks);
    tuks.push({ uid: 'me', dirt: mud, lane: 3, x: x0, color: lined.me, look: saved.look, name: 'You', me: true, ready: !!race, spin: 0, hop: race?.hop || 0 });
  } else if (race.own) { race.own.step(race, dt); if (view === 'race') race.own.hud(race); } else {
    const r = race, len = r.len;
    if (!r.stop) {
      const was = r.clock; r.clock = r.net ? (r.net.now() - r.net.startAt) / 1000 : r.clock + dt;
      if (r.phase === 'count') {
        const n = Math.ceil(-r.clock);
        if (n !== r.shown && n <= 3 && n > 0) { r.shown = n; $('count').innerHTML = `<b>${n}</b>`; sounds.count(); }
          if (r.clock >= 0) { r.phase = 'go'; if (r.daily) countTry(r.daily); $('count').innerHTML = '<b class="go">Go!</b>'; sounds.go(); r.tilt = -0.12; if (!scene.calm) { r.hopV = 90; for (const b of [...r.rivals, { lane: 3 }]) scene.sparks(b.lane === 3 ? myLane() : b.lane, meX(), 9); } }
      }
      if (was < 0.9 && r.clock >= 0.9) $('count').innerHTML = '';
      for (const b of r.rivals) { const p = b.times ? M.driverAt(b.times, r.clock) : b.p + (b.goal - b.p) * (1 - Math.exp(-dt * 5)); b.spin += (p - b.p) * UNIT / 12; b.v = (p - b.p) / dt; b.p = p; }
      if (r.chase) hunt(r, dt, was);
      const target = r.phase === 'end' && !r.chase && !r.eggs ? len + 4.5 : mine(r), old = r.p;
      r.p += (target - r.p) * (1 - Math.exp(-dt * (r.phase === 'end' ? 2.4 : 7)));
      const v = (r.p - old) / dt; r.v += (v - r.v) * Math.min(1, dt * 5); r.spin += (r.p - old) * UNIT / 12; move = (r.p - old) * UNIT * s;
      r.stall = Math.max(0, r.stall - dt);
      r.tilt += ((scene.calm ? 0 : -Math.min(0.09, r.v * 0.012)) - r.tilt) * Math.min(1, dt * 6);
      r.hopV -= 700 * dt; r.hop = Math.max(0, r.hop + r.hopV * dt); if (!r.hop) r.hopV = 0;
      const live = r.phase === 'go' && r.clock > 1.2 ? M.speed(r.run.i, r.clock) : r.phase === 'end' ? M.speed(r.run.text.length, r.run.time) : 0;
      r.wpm += (live - r.wpm) * Math.min(1, dt * 4);
    }
    const x0 = meX(), left = x0 - 20 * s, right = scene.W - x0 - 130 * s; gate = { x: x0 + 76 * s - r.p * UNIT * s, lit: r.clock >= 0 ? 4 : Math.max(0, 4 - Math.ceil(-r.clock)) }; line = r.chase || r.eggs ? null : x0 + (len - r.p) * UNIT * s + 60 * s;
    if (r.chase) behind(r, x0, dt, tuks); if (r.chase && r.net) { r.moved = drivers(r, x0, dt, tuks); move += r.moved; r.past = (r.past || 0) + r.moved; gate.x -= r.past; tuks.sort((a, b) => a.lane - b.lane); }
    const home = r.rivals.filter(b => b.times ? b.p >= len : b.time < Infinity && b.p > len - 0.6).sort((a, b) => a.time - b.time);
    if (!r.chase) for (const b of r.rivals) {
      const d = b.p - r.p, near = Math.tanh(d / 12); let x = x0 + near * (d > 0 ? right : left);   // squeezed, so rivals stay in sight
      const spot = home.indexOf(b);
      if (spot >= 0 && r.phase === 'end' && b.time > r.run.time) x = Math.min(x, x0 - (62 + 38 * home.filter(o => o.time > r.run.time).indexOf(b)) * s);   // came in after you
      else if (spot >= 0) x = Math.max(x, line + (110 + (r.rivals.length - 1 - spot) * 34) * s); else if (r.p > len - 14) x = Math.min(x, line - 66 * s);
      b.x = b.x == null || view === 'result' && spot < 0 ? x : b.x + (x - b.x) * Math.min(1, dt * 9);
      if (!b.gone) tuks.push({ uid: b.uid, ghost: b.ghost, lane: b.lane, x: b.x, color: b.color, look: b.look, name: (r.net || r.dare || r.self) && b.name, spin: b.spin, rev: r.phase === 'count' && r.clock > -1, tilt: scene.calm ? 0 : -Math.min(0.06, (b.v || 0) * 0.008) });
    }
    if (!r.stop) up = balance(r, dt); else up = R.lean(r.ride, scene.calm);
    const onRoof = r.eggs && delivery.step(r, dt, x0, move);
    if (r.ride.jolt) scene.shake = Math.max(scene.shake, r.ride.jolt * 14);
    tuks.push({ load: onRoof, dirt: mud, lean: up, plate: r.ride.up && r.ride.letters > 0 && { text: C.far(r.ride.letters), gold: r.ride.passed || !saved.wheels.best }, uid: r.net && 'me', lane: r.chase ? r.chase.lane : 3, x: x0 - (r.back || 0), color: r.color, look: saved.look, cargo: r.chase?.who.cargo && r.phase !== 'end', spin: r.spin, tilt: r.tilt, hop: r.hop, stall: r.stall, rush: (r.chase ? r.clock < r.chase.fire : r.run.streak > 24) && r.phase === 'go', rev: r.phase === 'count' && r.clock > -1, me: true });
    if (view === 'race') { hud(); if (r.phase === 'go' && !r.stop && !r.chase && !r.eggs) watch(); }
  }
  const now = performance.now();
  for (const t of tuks) if (t.uid) {
    const b = bubbles.get(t.uid), hit = (now - startled.get(t.uid)) / 1000;
    if (b) { const age = (now - b.at) / 1000; if (age < 2.15) t.say = { what: b.what, age }; else bubbles.delete(t.uid); }
    if (hit < 0.66 && !scene.calm) t.hop = (t.hop || 0) + Math.abs(Math.sin(hit * Math.PI / 0.33)) * 20 * (1 - hit / 0.8);
  }
  look(); drawn = tuks; const near0 = view === 'race' && race?.phase === 'count' && race.clock < -0.15; scene.zoomTo = view === 'garage' ? 1.65 : near0 ? 1.24 : 1; if (near0) scene.focus = meX(); else if (view === 'garage') scene.focus = null;   // the camera stands close until "Go!"
  scene.setWorld(race?.own ? race.own.world : view === 'yard' ? yard.world : null); outside(document.hidden ? null : race?.lantern || race?.story ? 'night' : view === 'yard' || race?.garden || race?.boat ? yard.sky.dark ? 'night' : yard.sky.rain < 0.5 ? 'day' : null : null); sea(race?.sky && !document.hidden ? view === 'race' ? 1 : 0.6 : 0);
  cooking(document.hidden ? null : race?.cook ? kitchen.heard(race) : race?.garden ? planting.heard(race) : race?.boat ? sailing.heard(race) : null); engine(view === 'race' && race && !race.own && !race.stop && !document.hidden ? race.phase === 'count' ? Math.max(0, Math.sin(race.clock * 5)) * 0.3 : Math.min(1, race.wpm / 100) : null);
  const keen = view === 'race' && !race?.own && race?.phase === 'go' && !race.stop && !document.hidden ? Math.max(0, Math.min(1, (race.run.streak - 13) / 40)) : 0; clapping(crowd.step(race?.stop ? 0 : dt, move, keen, view === 'race' && (race?.ride.up || race?.ride.bow)) * (document.hidden || race?.stop || view !== 'race' ? 0 : 1));
  if (view === 'yard' || race?.garden || race?.boat) rain(document.hidden ? 0 : yard.sky.rain * 0.6); else rain(scene.raining && !race?.own && !race?.stop && !document.hidden ? view === 'race' ? 1 : 0.55 : 0);
  scene.frame(dt, move, tuks, line, gate);
  if (view === 'home' && !document.body.hasAttribute('data-new')) cards.tick(now, dt, scene.calm); else if (view === 'yard') jobs.tick(now, dt, scene.calm);
}
// Friends on the starting line: they drive in when they join, hop when they are ready and drive off when they leave.
function park(dt, x0, tuks) {
  const s = scene.s, n = lined.others.length;
  lined.others.forEach((o, i) => {
    if (!parked.has(o.uid)) parked.set(o.uid, { x: scene.calm ? x0 : -190 * s, lane: lane(i, n), v: 0, spin: 0, hop: 0, hopV: 0, ready: o.ready });
    const q = parked.get(o.uid); q.to = lane(i, n); q.v = 0; q.o = o;
    if (o.ready && !q.ready && !scene.calm) q.hopV = 150;
    q.ready = o.ready;
  });
  for (const [uid, q] of parked) {
    const old = q.x;
    if (lined.others.includes(q.o)) { q.x += (x0 - q.x) * (1 - Math.exp(-dt * 3.6)); q.lane += (q.to - q.lane) * Math.min(1, dt * 6); }
    else { q.v += 700 * s * dt; q.x += q.v * dt; if (scene.calm || q.x > scene.W + 120 * s) { parked.delete(uid); continue; } }
    q.spin += (q.x - old) / s / 12; q.hopV -= 700 * dt; q.hop = Math.max(0, q.hop + q.hopV * dt); if (!q.hop) q.hopV = 0;
    tuks.push({ uid, ghost: q.o.ghost, lane: q.lane, x: q.x, color: q.o.color, look: q.o.look, name: q.o.name, ready: q.ready, spin: q.spin, hop: q.hop, tilt: scene.calm ? 0 : -Math.min(0.08, (q.x - old) / s * 0.012) });
  }
  tuks.sort((a, b) => a.lane - b.lane);
}
// What is worth telling a driver: overtaking, the last stretch, and a gentle word when nothing happens.
function watch() {
  const r = race, me = mine(r);
  if (r.self && !r.half && r.run.i > r.len / 2) { // your old run is always somewhere: say how far
    r.half = true; const by = aheadBy(r.rivals[0], r.run.i, r.clock); if (!held) tell(Math.abs(by) < 0.1 ? 'Halfway, level with your best!' : `Halfway, ${Math.abs(by).toFixed(1)} seconds ${by > 0 ? 'ahead' : 'behind'}.`, by >= 0 ? 'good' : '');
  }
  for (const b of r.rivals) {
    const d = me - (b.times ? b.p : b.goal), side = d > 1 ? 1 : d < -1 ? -1 : b.side;
    if (b.gone || side === b.side) continue;
    const first = !b.side; b.side = side;
    if (first || r.clock < 2.5 || b.time < Infinity && !b.times) continue;   // the first seconds are a scramble
    if (r.self) { news(side > 0 ? 'You are ahead of your best!' : 'Your best is ahead!', side > 0 ? 'good' : 'bad'); side > 0 ? sounds.pass() : sounds.passed(); continue; }
    if (side > 0) { news(standing() === 1 ? `You passed ${b.name}. You are in front!` : `You passed ${b.name}!`, 'good'); sounds.pass(); }
    else { news(`${b.name} passed you!`, 'bad'); sounds.passed(); }
  }
  if (!r.last && me > r.len * 0.8) { r.last = true; news('Last stretch!', ''); }
  if (r.clock - r.typed > 4 && $('paused').hidden) { r.typed = r.clock; news('Type the yellow letter to drive.', ''); }
}
// Somebody said something: a friend (uid), or you when there is no uid. `to` is a friend, 'me', or nobody in particular.
function said({ uid = 'me', name, color, kind, to, hurry }) {
  if (document.hidden) return;
  const what = SAYS[kind], now = performance.now(), horn = what === 'horn', driving = view === 'race' && race.phase !== 'wait', tuk = drawn.find(t => t.uid === uid);
  bubbles.set(uid, { what, at: now }); if (to) startled.set(to, now);
  if (tuk && !horn) scene.cheer(tuk, what);
  if (driving) return;                          // seen, but not heard, by those who are typing
  horn ? sounds.horn(color, to === 'me' ? 1.5 : 1) : sounds.pop(kind);
  if (to === 'me') { try { navigator.vibrate?.([70, 50, 70]); } catch { /* not allowed here */ } toast(hurry ? `${name} honked at you. Get ready!` : `${name} honked at you!`); }
  else if (!tuk) toast(horn ? `${name} honked.` : `${name}: ${what}`, 1800);
  else if (uid === 'me' && horn && !to && !saved.honked) { saved.honked = true; save(); toast('Tap one tuk to honk only at that friend.', 3600); }
}
const race0 = { spin: 0 }; let rolling = 1;

// ---- racing friends: what the room may ask of the game
friends = createFriends({
  saved, save, touch, toast, show, home: goHome, view: () => view, podium, said, usual: () => packUsual(recent().length ? M.usualSpeed(recent(), touch) : null, codeOf(saved.look)), sounds,
  lineup(others, me) { lined = { others, me: me || lined.me }; },
  tell(text, on) { // the connection, while racing
    if (view !== 'race' || race.phase === 'wait') return false;
    tell(text, on ? 'good' : 'bad', 2000, !on); return true;
  },
  wait(color) { wake(); lined.me = color || saved.color; launch({ text: '', color: lined.me, rivals: [], phase: 'wait', place: friends.place() }); },
  race(o) {
    remember(o.text); if (o.chase) { const { words, usual } = o.chase, used = Array.from({ length: 3 }, () => words.next().value);
      launch({ news: o.news, place: o.place, text: used.join(' ') + ' ', color: o.color, rivals: o.rivals, net: { n: o.n, startAt: o.startAt, now: o.now },
        chase: { who: CHASERS[o.place], run: 0, bus: C.createBus(usual), of: null, best: 0, words, used, seen: 1.7, spin: 0, lane: 3, fire: 0, call: '', callAt: -9, marks: [], from: 0, passed: 0 } }); return pips(); }
    launch({ news: o.news, place: o.place, text: o.text, from: o.from, color: o.color, rivals: o.rivals, net: { n: o.n, startAt: o.startAt, now: o.now } });
  },
  rivals(list, n) {
    if (race?.net?.n !== n) return;
    const chase = !!race.chase; for (const b of race.rivals) {
      const p = list.find(x => x.uid === b.uid), here = p && p.race === n, driving = race.phase === 'go' && view === 'race';
      if (here) {
        if (b.gone && driving) tell(`${b.name} is back.`, '');
        b.here = true; b.gone = false; if (chase) { heardChase(b, p, race); continue; } b.goal = along(p.p, b.from, race.len) * race.len;
        if (p.t != null && b.time === Infinity) { b.time = p.t; if (driving) tell(`${b.name} has finished!`, ''); }
      } else if (b.time === Infinity && !b.gone && (b.here || !p || chase && race.clock > 8)) { // someone still on the way stays on the line
        b.gone = true; b.goneAt = performance.now();
        if (driving) tell(!p ? `${b.name} lost the connection.` : race.rivals.every(x => x.gone) ? chase ? 'Everyone else left. See how far you get!' : 'Everyone else left. You can still finish.' : `${b.name} left the ${chase ? 'chase' : 'race'}.`, '');
      }
    }
    if (view === 'result' && !race.podium) chase ? roomTable(false) : table(false);
  },
});
createProgress({ eggs() { saved.mode = 'eggs'; save(); delivery.begin(); }, sky() { saved.mode = 'sky'; save(); fireshow.begin(); }, cook(id) { kitchen.begin(id); }, lantern(id) { workshop.begin(id); }, garden() { yard.open('garden'); }, boat() { yard.open('nangi'); }, story(id) { telling.begin(id); }, saved, touch, show, wake, begin, self: beginSelf, home: goHome, view: () => view, reached, trip: () => journey.open(), chase(place) { saved.place = place; saved.mode = 'chase'; save(); beginChase(); } });
const journey = createJourney({ saved, save, wake, sounds, show, share, race: beginLeg, home: () => goHome(), view: () => view, calm: () => scene.calm });
function invited() { // a link in somebody's shared daily result, in the language they raced
  const pack = location.hash.match(/^#daily-?([a-z]*)$/)?.[1]; if (pack == null || view !== 'home') return;
  history.replaceState(null, '', location.pathname); if (PACKS[pack]) { saved.pack = pack; $(`pack-${pack}`).checked = true; save(); }
  saved.mode = 'daily'; save(); const done = todays()?.done; home(done ? 'You have done this one. Tap See result to look at it.' : 'Today everyone gets the same text. Tap Play to take your turn.'); $('start').classList.toggle('call', !done);
}
const arrive = () => { lookAhead(); if (challenged()) return null; invited(); if (location.hash === '#trip' && view === 'home') { history.replaceState(null, '', location.pathname); journey.open(); } if (possible && location.hash === '#friends' && view === 'home') { history.replaceState(null, '', location.pathname); friends.ask(null); } const code = possible && codeFrom(location.hash); if (code && !friends.inRoom()) friends.ask(code); return code; };
addEventListener('hashchange', arrive);
let last = performance.now();
function loop(now) { const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; step(dt); requestAnimationFrame(loop); }
paintSound(); afterDaily(); home(); show('home');
install = createInstall({ saved, save, touch, toast, view: () => view, installed() { toast('Raceboard is on your home screen.', 4000); sounds.win(); scene.confetti(); } });
if (came?.came) toast('Raceboard has a new address. Your progress came with you.', 6000);
if (!navigator.onLine) toast('You are offline. You can still race alone.', 3500);
if (arrive() && saved.name) friends.enter(codeFrom(location.hash)); else yard.check(); requestAnimationFrame(loop);
