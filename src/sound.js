// Most sounds are made here, from numbers. The dogs, the hen, the egg and your engine are real recordings: see sounds/CREDITS.md.
import { CRIES, cry } from './cries.js';
let ac, out, on = true;
export const setSound = v => { on = v; if (!v) engine(null); };
export function wake() { // must run inside a tap, or phones keep the page silent
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -9; out.ratio.value = 6; out.release.value = 0.12; out.connect(ac.destination); for (const n of TAPES) load(n); }   // the last step keeps many sounds at once from crackling
    ac.resume?.();
  } catch { /* no audio here */ }
}
// ---- recordings
const TAPES = ['dog-1', 'dog-2', 'hen-bok', 'hen-cross', 'egg', 'engine'], tapes = {};
const load = n => fetch(`sounds/${n}.mp3`).then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { tapes[n] = b; }).catch(() => { /* that one stays silent */ });
// rate: 1 as recorded, more is higher and faster. far: 0 beside you, 1 down the road. side: -1 left, 1 right.
function tape(name, vol, { wait = 0, rate = 1, far = 0, side = 0 } = {}) {
  if (!on || !tapes[name] || ac.state !== 'running') return;
  const o = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), p = ac.createStereoPanner?.(); o.buffer = tapes[name]; o.playbackRate.value = rate; g.gain.value = vol * (1 - far * 0.6); f.type = 'lowpass'; f.frequency.value = 16000 * (1 - far) ** 2 + 1500;
  o.connect(f).connect(g); if (p) { p.pan.value = side; g.connect(p).connect(out); } else g.connect(out); o.start(ac.currentTime + wait);
}
const near1 = (k = 0.05) => 1 - k + Math.random() * 2 * k;   // no two barks are quite alike
let motor;
// Your own engine. `rev`: 0 standing still, 1 flat out, null for off.
export function engine(rev) {
  if (rev == null || !on) { if (motor) { const { o, g } = motor; motor = null; g.gain.setTargetAtTime(0, ac.currentTime, 0.12); o.stop(ac.currentTime + 0.8); } return; }
  if (!tapes.engine || ac.state !== 'running') return;
  if (!motor) { const o = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); o.buffer = tapes.engine; o.loop = true; o.loopStart = 0.1; o.loopEnd = 0.1 + 2.376667; f.type = 'lowpass'; g.gain.value = 0; o.connect(f).connect(g).connect(out); o.start(0, 0.1); motor = { o, g, f }; }
  const t = ac.currentTime; if (t - (motor.at ?? -1) < 0.09) return; motor.at = t; motor.o.playbackRate.setTargetAtTime(1.25 + rev * 1.5, t, 0.18); motor.f.frequency.setTargetAtTime(700 + rev * 2300, t, 0.18); motor.g.gain.setTargetAtTime(0.055 + rev * 0.035, t, 0.15);
}
function note(f, len, type = 'triangle', vol = 0.12, wait = 0, to = f) {
  if (!on || !ac || ac.state !== 'running') return;
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
// ---- horns: every tuk colour has its own, so you can hear who it is. All work like the real ones: contacts (or a reed)
// strike something hundreds of times a second, and it rings. Recordings of small disc horns have the same make-up.
// hits: strikes a second, one number for each horn on the tuk. rings: at what pitch, how dully, how loudly.
// blasts: start and end in seconds, and how much higher than `hits`. loud evens them out for the ear.
const DISC = [[400, 160, 0.2], [1180, 260, 0.14], [2790, 330, 1], [3560, 420, 0.26], [5200, 700, 0.05]];
export const HORNS = {
  red: { hits: [402], rings: DISC, blasts: [[0, 0.13], [0.2, 0.5]], loud: 1 },                                             // the one you hear on every road: peep-peeeep
  yellow: { hits: [236], rings: [[480, 170, 0.6], [940, 200, 1], [1650, 300, 0.45], [2700, 500, 0.12]], blasts: [[0, 0.17], [0.25, 0.5, 0.84]], sag: 0.16, loud: 1.35 },   // an old rubber bulb: paap-poop
  green: { hits: [335, 422], rings: [[420, 160, 0.28], [1250, 260, 0.5], [2150, 330, 1], [2900, 420, 0.4]], blasts: [[0, 0.52]], loud: 1 },   // two horns together: one long paaam
  blue: { hits: [540], rings: [[540, 200, 0.12], [1700, 300, 0.12], [3300, 380, 1], [4300, 520, 0.3]], blasts: [[0, 0.06], [0.11, 0.17], [0.22, 0.28], [0.33, 0.5]], loud: 1 },   // in a hurry: pip-pip-pip-peep
  pink: { hits: [440], rings: [[620, 260, 0.5], [1320, 300, 1], [2300, 420, 0.7], [3300, 600, 0.25]], blasts: [[0, 0.11], [0.12, 0.23, 1.26], [0.24, 0.35, 1.5], [0.36, 0.47, 1.26], [0.48, 0.74, 1.68]], loud: 1 },   // a musical horn, like on the long-distance buses
};
// The bus behind you: three long trumpets on compressed air, much lower than any tuk.
const BUS = { hits: [233, 294, 349], rings: [[470, 120, 0.7], [900, 180, 1], [1420, 240, 0.8], [2300, 380, 0.35]], blasts: [[0, 0.16], [0.22, 0.38], [0.44, 1.15]], sag: 0.05, loud: 1.15 };
const TRAIN = { hits: [311, 370, 466], rings: [[620, 110, 0.9], [1110, 170, 1], [1850, 260, 0.6], [2900, 420, 0.25]], blasts: [[0, 0.32], [0.44, 1.35]], sag: 0.03, loud: 1 };
export function hornWave(rate, { hits, rings, blasts, sag = 0.07 }) { // sag: how far the pitch drops while the button moves
  const out = new Float32Array(Math.ceil(rate * (blasts.at(-1)[1] + 0.08))), step = 2 * Math.PI / rate;
  const tones = rings.map(([f, dull, loud]) => { const r = Math.exp(-Math.PI * dull / rate); return { a: 2 * r * Math.cos(f * step), b: r * r, g: loud * Math.sin(f * step), y: 0, z: 0 }; });
  const phase = hits.map(() => 0); let press = 0, high = 1, dice = 7, top = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, blast = blasts.find(([a, b]) => t >= a && t < b); if (blast) high = blast[2] ?? 1;
    press += ((blast ? 1 : 0) - press) * (1 - Math.exp(-1 / (rate * (blast ? 0.006 : 0.012)))); let hit = 0;
    hits.forEach((f, n) => {
      phase[n] += f * high * (1 - sag + sag * press) / rate;
      if (phase[n] >= 1) { phase[n] -= 1; dice = dice * 16807 % 2147483647; if (blast) hit += press * (0.9 + 0.2 * dice / 2147483647); }   // no two strikes are quite alike
    });
    let v = 0; for (const o of tones) { const y = o.a * o.y - o.b * o.z + o.g * hit; o.z = o.y; o.y = y; v += y; }
    out[i] = Math.tanh(1.6 * v); top = Math.max(top, Math.abs(out[i]));
  }
  return out.map(v => v / top);
}
const waves = {}, held = {};
function play(key, make, vol, passing = false) {
  if (!on || !ac || ac.state !== 'running') return;
  if (!waves[key]) { const w = make(ac.sampleRate); waves[key] = ac.createBuffer(1, w.length, ac.sampleRate); waves[key].copyToChannel(w, 0); }
  held[key]?.gain.setTargetAtTime(0, ac.currentTime, 0.008);   // pressed again: start over instead of piling up
  const o = ac.createBufferSource(), g = held[key] = ac.createGain(); o.buffer = waves[key]; g.gain.value = vol; if (passing) { o.playbackRate.value = 1.08; o.playbackRate.setTargetAtTime(0.8, ac.currentTime + 0.5, 0.16); g.gain.setTargetAtTime(0, ac.currentTime + 0.8, 0.22); } o.connect(g).connect(out); o.start();
}
const honk = (tuk, vol) => play(tuk, rate => hornWave(rate, HORNS[tuk]), vol * HORNS[tuk].loud);
// ---- the chasers, by town: what they call out, and what you hear while they are behind you
const drum = (deep, v, wait) => deep ? (note(150, 0.2, 'sine', 0.24 * v, wait, 66), note(290, 0.07, 'triangle', 0.07 * v, wait, 150)) : (note(560, 0.05, 'triangle', 0.11 * v, wait, 340), note(1900, 0.02, 'square', 0.014 * v, wait));
const BREAD = [659, 622, 659, 622, 659, 494, 587, 523, 440, 0, 0, 262, 330, 440, 494, 0, 0, 330, 415, 494, 523, 0, 0, 330];   // the start of Für Elise, which bread tuks really play
const voice = (who, vol) => () => play(who, rate => cry(rate, CRIES[who]), vol);
const CALLS = {
  colombo: (loud, passing) => play('bus', rate => hornWave(rate, BUS), 0.2 * loud, passing), ella: (loud, passing) => play('train', rate => hornWave(rate, TRAIN), 0.2 * loud, passing),
  galle: loud => honk('yellow', 0.15 * loud), kandy: loud => [1, 0, 0, 1, 0, 1, 0, 0, 1].forEach((d, i) => drum(d, loud, i * 0.085)),
  jaffna: loud => { tape('dog-1', 0.62 * loud, { rate: near1(), side: -0.25 }); tape('dog-2', 0.4 * loud, { wait: 0.62, rate: near1(), side: 0.3, far: 0.25 }); tape('dog-1', 0.45 * loud, { wait: 1.3, rate: 1.1 * near1(), side: -0.4, far: 0.15 }); }, nuwaraeliya: loud => voice('pony', 0.17 * loud)(), sigiriya: loud => voice('elephant', 0.2 * loud)(), trincomalee: loud => voice('deer', 0.19 * loud)(),
};
// growl: an engine, at how many beats a second. every: seconds from one step to the next, far away and close by.
const STEPS = {
  colombo: { growl: 46 },
  ella: { growl: 38, every: [0.15, 0.1], step: (n, v, wait) => n % 4 < 2 && note(330, 0.035, 'square', 0.035 * v, wait, 170) },
  galle: { every: [0.17, 0.17], step: (n, v, wait) => { const f = BREAD[n % BREAD.length]; if (f) { note(f * 2, 0.2, 'square', 0.04 * v, wait); note(f, 0.26, 'triangle', 0.16 * v, wait); } } },
  kandy: { every: [0.17, 0.115], step: (n, v, wait) => { const x = 'D.ttD.t.D.ttDDt.'[n % 16]; if (x !== '.') drum(x === 'D', v, wait); } },
  jaffna: { every: [0.085, 0.06], step: (n, v, wait) => { note(260, 0.03, 'triangle', 0.05 * v, wait, 120); if (n % 23 === 17) tape(n % 2 ? 'dog-1' : 'dog-2', 0.34 * v, { wait, rate: (n % 3 ? 0.94 : 1.08) * near1(), far: 0.75 * (1 - v), side: Math.random() * 0.8 - 0.6 }); } },
  nuwaraeliya: { every: [0.13, 0.095], step: (n, v, wait) => { if (n % 4 < 3) { note(760, 0.045, 'triangle', 0.13 * v, wait, 340); note(1700, 0.014, 'square', 0.018 * v, wait); } } },
  sigiriya: { every: [0.44, 0.29], step: (n, v, wait) => { note(76, 0.26, 'sine', 0.3 * v, wait, 36); note(190, 0.1, 'triangle', 0.12 * v, wait, 84); } },
  trincomalee: { every: [0.1, 0.075], step: (n, v, wait) => n % 6 < 4 && (note(470, 0.05, 'triangle', 0.17 * v, wait, 210), note(1500, 0.014, 'square', 0.016 * v, wait)) },
};
let growl, beat = null;
// Called on every frame. `near`: 0 far away, 1 on your heels, null for silence.
export function follow(who, near) {
  if (!ac || ac.state !== 'running') return; const play = on && near != null ? STEPS[who] : null, v = play?.growl ? near : 0;
  if (!growl && v) { const g = ac.createGain(), f = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 340; f.connect(g).connect(out); growl = { g, v: 0, o: [1, 1.51, 2.02].map(k => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 46 * k; o.connect(f); o.start(); return [o, k]; }) }; }
  if (growl && (Math.abs(v - growl.v) >= 0.03 || !v && growl.v)) { growl.v = v; growl.g.gain.setTargetAtTime(v ? 0.025 + v * 0.085 : 0, ac.currentTime, 0.12); if (v) for (const [o, k] of growl.o) o.frequency.setTargetAtTime((play.growl + v * 26) * k, ac.currentTime, 0.2); }
  if (!play?.step) { beat = null; return; }
  if (beat?.who !== who || beat.at < ac.currentTime - 0.3) beat = { who, n: 0, at: ac.currentTime + 0.05 };
  while (beat.at < ac.currentTime + 0.12) { play.step(beat.n++, 0.35 + 0.65 * near, Math.max(0, beat.at - ac.currentTime)); beat.at += play.every[0] + (play.every[1] - play.every[0]) * near; }
}
const TUNE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
// what plays when a present is opened: [seconds a beat, [pitch, beats]...]. For Christmas an old song, the others small tunes made for this.
const E = 659, D = 587, C = 523, F = 698, G = 784, A = 880, LOW = 392;
const CAROLS = {
  christmas: [0.21, [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, 0.5], [F, 1], [E, 1], [E, 1], [E, 0.5], [E, 0.5], [G, 1], [G, 1], [F, 1], [D, 1], [C, 4]]],
  newyear: [0.17, [[C, 1], [E, 1], [G, 1], [C * 2, 2], [G, 1], [C * 2, 4]]],
  pongal: [0.17, [[C, 1], [D, 1], [E, 2], [G, 1], [E, 1], [G, 2], [A, 1], [G, 1], [E, 1], [D, 1], [C, 4]]],
  april: [0.15, [[LOW, 1], [LOW, 1], [C, 2], [LOW, 1], [LOW, 1], [C, 2], [E, 1], [D, 1], [C, 1], [D, 1], [E, 4]]],
  vesak: [0.42, [[C, 1], [E, 1], [G, 2], [E, 1], [D, 1], [C, 3]]],
  deepavali: [0.17, [[E, 1], [G, 1], [A, 2], [G, 1], [A, 1], [C * 2, 2], [A, 1], [G, 1], [E, 4]]],
  eid: [0.32, [[E, 1], [F, 1], [G, 2], [F, 1], [E, 1], [D, 1], [E, 3]]],
};
export const sounds = {
  key: streak => note(TUNE[Math.min(9, streak % 18 > 9 ? 18 - streak % 18 : streak % 18)], 0.09, 'triangle', 0.09),
  word: () => note(196, 0.05, 'square', 0.03),
  miss: () => note(130, 0.16, 'sawtooth', 0.07, 0, 70),
  count: () => note(392, 0.14, 'square', 0.05),
  go: () => note(784, 0.34, 'square', 0.06),
  horn: (tuk, loud = 1) => honk(HORNS[tuk] ? tuk : 'red', 0.2 * loud),
  call: (who, loud = 1, passing = false) => CALLS[who]?.(loud, passing),
  gear: () => { note(92, 0.22, 'sawtooth', 0.07, 0, 58); note(62, 0.42, 'sawtooth', 0.09, 0.2, 128); },   // the chaser speeds up
  boost: () => { note(330, 0.3, 'triangle', 0.1, 0, 1320); note(1320, 0.16, 'square', 0.025, 0.2, 1760); },
  hen: (cross, loud = 1) => tape(cross ? 'hen-cross' : 'hen-bok', 0.5 * loud, { rate: near1(0.04) }),
  crack: (loud = 1) => { tape('egg', 0.55 * loud, { rate: near1(0.09), side: -0.2 }); if (loud > 0.95) tape('egg', 0.3 * loud, { wait: 0.05 + Math.random() * 0.05, rate: 1.16 * near1(0.06), side: 0.25 }); },
  tray: k => { note(330 + k * 45, 0.06, 'triangle', 0.13, 0, 210); note(1500, 0.015, 'square', 0.014); },   // cardboard on cardboard, higher as the stack grows
  sold: full => (full ? [784, 988, 1175, 1568] : [659, 880]).forEach((f, i) => { note(f, 0.2, 'triangle', 0.11, i * 0.07); note(f * 2, 0.12, 'sine', 0.035, i * 0.07); }),
  pop: (k = 1) => note(420 + 90 * k, 0.12, 'sine', 0.11, 0, 900 + 90 * k),
  join: () => [440, 659].forEach((f, i) => note(f, 0.13, 'triangle', 0.1, i * 0.09)),
  gone: () => [440, 294].forEach((f, i) => note(f, 0.15, 'triangle', 0.07, i * 0.1)),
  pass: () => note(587, 0.12, 'triangle', 0.07, 0, 880),
  passed: () => note(440, 0.14, 'triangle', 0.05, 0, 294),
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.26, 'triangle', 0.13, i * 0.11)),
  cup: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i === 7 ? 0.7 : 0.17, 'triangle', 0.13, [0, 0.12, 0.24, 0.36, 0.52, 0.7, 0.82, 0.98][i])),
  boom: () => { note(150, 0.24, 'sine', 0.13, 0, 46); note(1900, 0.13, 'sawtooth', 0.016, 0.04, 500); },   // a firework far away
  carol: id => { const [beat, tune] = CAROLS[id] || CAROLS.eid; let at = 0; for (const [n, len] of tune) { if (n) { note(n, beat * len * 0.95, 'triangle', 0.12, at); note(n * 2, beat * len * 0.6, 'sine', 0.045, at); } at += beat * len; } },
  thump: () => { note(120, 0.16, 'square', 0.12, 0, 48); note(880, 0.22, 'triangle', 0.06, 0.09, 1175); },   // a rubber stamp
  end: () => [392, 523].forEach((f, i) => note(f, 0.22, 'triangle', 0.11, i * 0.13)),
};
