import { PACKS } from './texts.js';
import * as M from './model.js';
import { Scene, COLORS } from './scene.js';
import { sounds, setSound, wake } from './sound.js';

const $ = id => document.getElementById(id);
const touch = matchMedia('(pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const NAMES = ['Nimal', 'Selvi', 'Fazeel'];
const LEAD = 3.2;          // seconds of countdown
const UNIT = 58;           // road covered by one letter

// ---- what we remember, on this device only
const KEY = 'raceboard.v1', saved = { pack: 'english', level: 'even', color: 'red', sound: true, races: 0, best: 0, keys: [], touch: [], seen: [] };
try { // the second key is from before the game was renamed
  Object.assign(saved, JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('takatuk.v1') || '{}')); } 
catch { /* private window: play without memory */ }
if (!PACKS[saved.pack]) saved.pack = 'english';
if (!M.LEVELS[saved.level]) saved.level = 'even';
if (!COLORS[saved.color]) saved.color = 'red';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* as above */ } };
const recent = () => touch ? saved.touch : saved.keys;

const scene = new Scene($('scene'));
let view = 'home', race = null, field = '', cruise = 0, homeHop = 0, homeV = 0, lastPlace = 0;

// ---- views and sizes
function show(v) {
  view = v; document.body.dataset.view = v; layout();
  if (v !== 'race') scrollTo(0, 0);
}
let tallest = innerHeight, wide = innerWidth;
function layout() {
  if (innerWidth !== wide) { wide = innerWidth; tallest = innerHeight; }
  tallest = Math.max(tallest, innerHeight);
  const st = $('stage').style;
  if (view === 'race') {
    // A phone keyboard hides about half the screen, and inside a frame the page is not told. So the race
    // always fits in the top half on touch screens.
    const room = touch ? Math.min(innerHeight, visualViewport?.height ?? innerHeight, tallest * 0.54) : innerHeight;
    $('lines').style.setProperty('--n', room < 270 ? 1 : room < 340 ? 2 : 3);
    const words = $('road').querySelector('#lines').offsetHeight + (touch ? 16 : 70);
    st.height = Math.max(110, Math.min(room - words, touch ? 340 : room * 0.64)) + 'px';
  } else st.height = '';
  scene.resize();
  if (race) measure();
}
new ResizeObserver(() => scene.resize()).observe($('stage'));
addEventListener('resize', layout); visualViewport?.addEventListener('resize', layout);
Promise.allSettled([document.fonts?.load('800 15px "Baloo Thambi 2"', 'தே'), document.fonts?.load('800 15px "Baloo Thambi 2"', 'a')]).then(() => document.fonts?.ready).then(() => { scene.cache.clear(); layout(); });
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
function home(note) {
  $('packs').style.setProperty('--at', Object.keys(PACKS).indexOf(saved.pack));
  $('levels').style.setProperty('--at', Object.keys(M.LEVELS).indexOf(saved.level));
  const usual = Math.round(M.usualSpeed(recent(), touch));
  $('note').textContent = note || (saved.races ? `Your usual is ${usual} words a minute, your best is ${Math.round(saved.best)}.` : 'Type the words to drive. The first race learns your speed.');
}
$('setup').addEventListener('change', e => {
  saved[e.target.name] = e.target.value; save(); wake(); sounds.key(4);
  home({ pack: PACKS[saved.pack].hint, level: M.LEVELS[saved.level].hint }[e.target.name]);
  if (e.target.name === 'color') hop(9);
});
$('setup').addEventListener('submit', e => { e.preventDefault(); begin(); });
const paintSound = () => { $('sound').ariaPressed = String(saved.sound); setSound(saved.sound); };
$('sound').onclick = () => { saved.sound = !saved.sound; save(); paintSound(); wake(); sounds.horn(); };
const hop = v => { if (!scene.calm && homeHop === 0) homeV = v * 22; };
$('stage').addEventListener('pointerdown', e => { if (view !== 'race' && !e.target.closest('button')) { wake(); sounds.horn(); hop(10); } });
const caps = [...document.querySelectorAll('h1 span')];
function tapCap(ch) { const c = caps.filter(x => x.textContent === ch && !x.classList.contains('down'))[0]; if (c) { c.classList.add('down'); setTimeout(() => c.classList.remove('down'), 130); } }
if (!scene.calm) caps.forEach((c, i) => setTimeout(() => { c.classList.add('down'); setTimeout(() => c.classList.remove('down'), 110); }, 350 + i * 95));

// ---- a race
function begin(text) {
  wake();
  const others = Object.keys(COLORS).filter(c => c !== saved.color);
  text ||= M.pickText(PACKS[saved.pack].texts, saved.seen);
  saved.seen = [...saved.seen.filter(t => t !== text), text].slice(-6);
  const pace = M.rivalSpeeds(saved.level, M.usualSpeed(recent(), touch)), first = Math.floor(Math.random() * 3);
  race = {
    run: M.createRun(text), clock: -LEAD, stop: false, phase: 'count', shown: 9, p: 0, v: 0, spin: 0, stall: 0, tilt: 0, hop: 0, hopV: 0, wpm: 0, ended: 0, warned: 0,
    rivals: [0, 1, 2].map(i => ({ lane: i, name: NAMES[i], color: others[i], wpm: pace[(i + first) % 3], times: M.driverTimes(text.length, pace[(i + first) % 3]), p: 0, spin: 0, x: null, gone: 0 })),
  };
  // words stay whole, letters are separate so each can react
  $('text').innerHTML = '<i id="caret"></i>' + text.split(' ').map((w, i, a) => `<span>${[...w + (i < a.length - 1 ? ' ' : '')].map(c => `<u>${c}</u>`).join('')}</span>`).join('');
  $('strip').innerHTML = race.rivals.map(r => `<i style="--c:${COLORS[r.color][0]}"></i>`).join('') + `<i class="me" style="--c:${COLORS[saved.color][0]}"></i>`;
  $('count').innerHTML = ''; $('paused').hidden = true; lastPlace = 0; field = $('type').value = '';
  $('type').ariaDescription = text;
  $('tip').textContent = saved.races ? '' : 'Slipped? Just tap the right letter.';
  $('tip').classList.remove('gone');
  show('race');
  $('type').focus({ preventScroll: true });   // inside the tap, or iPhones keep the keyboard shut
  scrollTo(0, 0);
}
let marks = [], chars = [];
function measure() { // where each letter sits, read once, so typing never waits for layout
  const base = $('text').getBoundingClientRect();
  chars = [...$('text').querySelectorAll('u')];
  marks = chars.map(c => { const r = c.getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.width]; });
  place();
}
function place() {
  const i = Math.min(race.run.i, chars.length - 1), m = marks[i], line = marks[0] ? $('lines').offsetHeight / +getComputedStyle($('lines')).getPropertyValue('--n') : 1;
  if (!m) return;
  $('caret').style.transform = `translate(${m[0] - 2}px,${m[1]}px)`; $('caret').style.width = m[2] + 4 + 'px';
  const row = Math.round(m[1] / line), rows = Math.round(marks.at(-1)[1] / line) + 1, n = Math.round($('lines').offsetHeight / line);
  $('text').style.transform = `translateY(${-Math.max(0, Math.min(row - (n > 2 ? 1 : 0), rows - n)) * line}px)`;
  chars[i].classList.add('now');
}
function tap(ch) {
  const r = race, i = r.run.i, res = M.press(r.run, ch, r.clock);
  if (res === 'over' || res === 'ignored') return;
  if (res === 'miss') {
    r.stall = 0.45; sounds.miss(); try { navigator.vibrate?.(35); } catch { /* not allowed here */ }
    const c = $('caret'); c.classList.add('bad'); chars[i].classList.add('slip');
    $('lines').classList.remove('shake'); void $('lines').offsetWidth; $('lines').classList.add('shake');
    return;
  }
  $('caret').classList.remove('bad'); $('tip').classList.add('gone'); r.stall = 0;
  chars[i].classList.remove('now', 'slip'); chars[i].classList.add('ok', 'hop');
  sounds.key(r.run.streak);
  if (res === 'word') { sounds.word(); if (!scene.calm) { r.hopV = 70; scene.sparks(3, meX()); } }
  if (res === 'done') { $('caret').classList.add('end'); return finish(); }
  place();
}
$('type').addEventListener('input', () => {
  const now = $('type').value, got = M.readInput(field, now); field = now;
  if (!race || race.phase !== 'go' || race.stop) return;
  if (got.filled && race.clock - race.warned > 2) { race.warned = race.clock; toast('Tap one letter at a time. Swipes and suggestions do not count.'); }
  for (const ch of got.chars) tap(ch);
});
$('type').addEventListener('paste', e => e.preventDefault());
$('type').addEventListener('pointerdown', e => { if (document.activeElement === $('type')) e.preventDefault(); });

const pause = () => { if (race && view === 'race' && race.phase !== 'end' && !race.stop) { race.stop = true; $('paused').hidden = false; $('paused').querySelector('span').textContent = touch ? 'Tap to carry on' : 'Click or press any key'; } };
const resume = () => { if (!race) return; $('type').focus({ preventScroll: true }); race.stop = false; $('paused').hidden = true; };
$('type').addEventListener('blur', pause);
$('paused').onclick = resume;
$('keys').onclick = () => { $('type').blur(); resume(); };   // some phones hide the keyboard without telling the page
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
for (const b of ['quit', 'keys', 'paused']) $(b).addEventListener('pointerdown', e => e.preventDefault());
const leave = () => { race = null; $('type').blur(); show('home'); home(); };
$('quit').onclick = leave;
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (view === 'race') {
    if (e.key === 'Escape') leave();
    else if (race.stop && e.key !== 'Tab') { e.preventDefault(); resume(); }
  } else if (view === 'home') {
    if (/^[a-z]$/i.test(e.key)) { tapCap(e.key.toLowerCase()); sounds.key(e.key.charCodeAt(0) % 9); cruise = Math.min(3, cruise + 0.5); }
    if (e.key === 'Enter' && !e.target.closest('button')) { e.preventDefault(); begin(); }
  } else if (e.key === 'Enter' && !e.target.closest('button') && performance.now() - race.ended > 600) { e.preventDefault(); begin(); }
});

const standing = () => 1 + race.rivals.filter(r => race.phase === 'end' ? r.times.at(-1) < race.run.time : r.p > race.run.i).length;
function finish() {
  const r = race; r.phase = 'end'; r.stall = 0; r.endAt = r.clock;
  const n = standing(); hud(); n === 1 ? sounds.win() : sounds.end();
  if (n === 1) scene.confetti();
  setTimeout(() => { if (race === r) results(n); }, 1500);
}
function results(n) {
  const r = race, len = r.run.text.length, mine = M.speed(len, r.run.time), list = recent(), before = list.length ? M.usualSpeed(list, touch) : 0, best = saved.best;
  const all = [{ name: 'You', me: true, wpm: mine, time: r.run.time, color: saved.color }, ...r.rivals.map(x => ({ name: x.name, wpm: x.wpm, time: x.times.at(-1), color: x.color }))].sort((a, b) => a.time - b.time);
  list.push(mine); if (list.length > 5) list.shift(); saved.races++; saved.best = Math.max(best, mine); save();
  const near = n === 1 ? all[1] : all[n - 2], secs = Math.abs(near.time - r.run.time).toFixed(1);
  $('headline').textContent = n === 1 ? 'You won!' : `You came ${M.ordinal(n)}`;
  $('gap').textContent = n === 1 ? `${secs} seconds ahead of ${near.name}.` : `${secs} seconds behind ${near.name}.`;
  $('r-acc').textContent = M.accuracy(r.run) + '%'; $('r-time').textContent = r.run.time.toFixed(1);
  const top = Math.max(...all.map(x => x.wpm));
  $('order').innerHTML = all.map((x, i) => `<li class="${x.me ? 'me' : ''}" style="--c:${COLORS[x.color][0]};--on:${x.color === 'yellow' ? '#2b2338' : '#fff'};--w:${x.wpm / top * 100}%;--d:${i * 80}ms"><span>${x.name}</span><div><b>${Math.round(x.wpm)}</b></div></li>`).join('');
  const slips = M.missedLetters(r.run), diff = Math.round(mine - before), say = [];
  if (best && mine > best) say.push('That is your new best speed.');
  else if (before) say.push(diff > 0 ? `${diff} faster than your usual.` : diff < 0 ? `${-diff} slower than your usual.` : 'Right on your usual speed.');
  else say.push('Rivals will now match your own speed.');
  say.push(slips.length ? `You slipped on: ${slips.join(', ')}.` : 'Not one slip.');
  $('advice').textContent = say.join(' ');
  race.share = `Raceboard: I came ${M.ordinal(n)} of 4 in a tuk race, ${Math.round(mine)} words a minute, ${M.accuracy(r.run)}% right first time.`;
  race.ended = performance.now(); $('type').blur(); show('result'); $('headline').focus({ preventScroll: true });
  $('say').textContent = `${$('headline').textContent}. ${Math.round(mine)} words a minute.`;
  const t0 = performance.now(), up = () => { const k = scene.calm ? 1 : Math.min(1, (performance.now() - t0) / 700); $('r-speed').textContent = Math.round(mine * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(up); }; up();
}
$('again').onclick = () => begin();
$('same').onclick = () => begin(race.run.text);
$('change').onclick = leave;
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(race.share); toast('Copied. Paste it in a chat.'); } catch { toast(race.share, 7000); } };
let toastT; function toast(s, ms = 2600) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); }

// ---- every frame
const meX = () => scene.W * 0.4 - 39 * scene.s;
function hud() {
  const n = standing(), r = race, len = r.run.text.length, w = $('strip').clientWidth;
  if (n !== lastPlace) { $('place').firstChild.textContent = M.ordinal(n); if (lastPlace) { $('place').classList.remove('pop'); void $('place').offsetWidth; $('place').classList.add('pop'); } lastPlace = n; }
  $('wpm').firstChild.textContent = Math.round(r.wpm);
  [...$('strip').children].forEach((el, i) => { const p = i < 3 ? r.rivals[i].p : Math.min(r.p, len); el.style.transform = `translateX(${p / len * w}px)`; });
}
function step(dt) {
  const s = scene.s, tuks = []; let move = 0, line = null;
  if (view === 'home') {
    cruise = Math.max(0, cruise - dt); move = scene.calm ? 0 : (70 + cruise * 90) * s * dt;
    homeV -= 900 * dt; homeHop = Math.max(0, homeHop + homeV * dt); if (!homeHop) homeV = 0;
    race0.spin += move / s / 12; tuks.push({ lane: 2, x: scene.W / 2 - 26 * s, color: saved.color, spin: race0.spin, hop: homeHop, tilt: -cruise * 0.02, rush: cruise > 1, me: false });
  } else {
    const r = race, len = r.run.text.length;
    if (!r.stop) {
      const was = r.clock; r.clock += dt;
      if (r.phase === 'count') {
        const n = Math.ceil(-r.clock);
        if (n !== r.shown && n <= 3 && n > 0) { r.shown = n; $('count').innerHTML = `<b>${n}</b>`; sounds.count(); }
        if (r.clock >= 0) { r.phase = 'go'; $('count').innerHTML = '<b>Go!</b>'; sounds.go(); r.tilt = -0.12; }
      }
      if (was < 0.9 && r.clock >= 0.9) $('count').innerHTML = '';
      for (const b of r.rivals) { const p = M.driverAt(b.times, r.clock); b.spin += (p - b.p) * UNIT / 12; b.v = (p - b.p) / dt; b.p = p; }
      const target = r.phase === 'end' ? len + 4.5 : r.run.i, old = r.p;
      r.p += (target - r.p) * (1 - Math.exp(-dt * (r.phase === 'end' ? 2.4 : 7)));
      const v = (r.p - old) / dt; r.v += (v - r.v) * Math.min(1, dt * 5); r.spin += (r.p - old) * UNIT / 12; move = (r.p - old) * UNIT * s;
      r.stall = Math.max(0, r.stall - dt);
      r.tilt += ((scene.calm ? 0 : -Math.min(0.09, r.v * 0.012)) - r.tilt) * Math.min(1, dt * 6);
      r.hopV -= 700 * dt; r.hop = Math.max(0, r.hop + r.hopV * dt); if (!r.hop) r.hopV = 0;
      const live = r.phase === 'go' && r.clock > 1.2 ? M.speed(r.run.i, r.clock) : r.phase === 'end' ? M.speed(len, r.run.time) : 0;
      r.wpm += (live - r.wpm) * Math.min(1, dt * 4);
    }
    const x0 = meX(), left = x0 - 20 * s, right = scene.W - x0 - 130 * s; line = x0 + (len - r.p) * UNIT * s + 60 * s;
    const home = r.rivals.filter(b => b.p >= len).sort((a, b) => a.times.at(-1) - b.times.at(-1));
    for (const b of r.rivals) {
      const d = b.p - r.p, near = Math.tanh(d / 12); let x = x0 + near * (d > 0 ? right : left);   // squeezed, so rivals stay in sight
      const spot = home.indexOf(b);
      if (spot >= 0) x = Math.max(x, line + (110 + (2 - spot) * 34) * s); else if (r.p > len - 14) x = Math.min(x, line - 66 * s);
      b.x = b.x == null || view === 'result' && spot < 0 ? x : b.x + (x - b.x) * Math.min(1, dt * 9);
      tuks.push({ lane: b.lane, x: b.x, color: b.color, spin: b.spin, tilt: scene.calm ? 0 : -Math.min(0.06, (b.v || 0) * 0.008) });
    }
    tuks.push({ lane: 3, x: x0, color: saved.color, spin: r.spin, tilt: r.tilt, hop: r.hop, stall: r.stall, rush: r.run.streak > 24 && r.phase === 'go', me: true });
    if (view === 'race') hud();
  }
  scene.frame(dt, move, tuks, line);
}
const race0 = { spin: 0 };
let last = performance.now();
function loop(now) { const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; step(dt); requestAnimationFrame(loop); }
paintSound(); home(); show('home'); requestAnimationFrame(loop);
