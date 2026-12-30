// Animals, engines, drums, rain, water and the crowd are real recordings: see sounds/CREDITS.md. The horns of the tuks, the bread tuk's tune and
// the small notes are made here, from numbers.
let ac, out, on = true;
export const setSound = v => { on = v; if (!v) mute(); };
export function wake() { // must run inside a tap, or phones keep the page silent
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.threshold.value = -9; out.ratio.value = 6; out.release.value = 0.12; out.connect(ac.destination); for (const n of TAPES) load(n); }   // the last step keeps many sounds at once from crackling
    ac.resume?.();
  } catch { /* no audio here */ }
}
// ---- recordings
const TAPES = ['bend-1', 'bend-2', 'birds', 'boom-1', 'boom-2', 'boom-big', 'bucket', 'bus-horn', 'bus-run', 'cheer', 'chop-1', 'chop-2', 'claps', 'cough', 'crackle', 'crickets', 'deer', 'dog-1', 'dog-2', 'drum-high', 'drum-low', 'drum-slap', 'egg', 'elephant', 'elephant-low', 'elephant-step', 'engine', 'fire', 'hen-bok', 'hen-cross', 'hooves-1', 'hooves-2', 'launch', 'ooh', 'paper-1', 'paper-2', 'pony', 'pony-snort', 'pound', 'pour', 'rain', 'rooster', 'scrape', 'scrub', 'sizzle', 'snip', 'splash', 'strike', 'train-horn', 'train-run', 'waves'], tapes = {};
const load = n => fetch(`sounds/${n}.mp3`).then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { tapes[n] = b; }).catch(() => { /* that one stays silent */ });
// rate: 1 as recorded, more is higher and faster. far: 0 beside you, 1 down the road. side: -1 left, 1 right. passing: it drives by, so
// the pitch falls and it is gone.
function tape(name, vol, { wait = 0, rate = 1, far = 0, side = 0, passing = false } = {}) {
  if (!on || !tapes[name] || ac.state !== 'running') return;
  const o = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), p = ac.createStereoPanner?.(); o.buffer = tapes[name]; o.playbackRate.value = rate; g.gain.value = vol * (1 - far * 0.6); f.type = 'lowpass'; f.frequency.value = 16000 * (1 - far) ** 2 + 1500;
  o.connect(f).connect(g); if (p) { p.pan.value = side; g.connect(p).connect(out); } else g.connect(out); o.start(ac.currentTime + wait);
  if (passing) { const t = ac.currentTime + 0.4; o.playbackRate.setTargetAtTime(rate * 0.76, t, 0.16); g.gain.setTargetAtTime(0, t + 0.45, 0.3); p?.pan.setTargetAtTime(0.7, t - 0.2, 0.25); }
}
const near1 = (k = 0.05) => 1 - k + Math.random() * 2 * k;   // no two barks are quite alike
// A recording that goes round and round, `len` seconds each time. how: { vol, rate, cut } or null for off. cut: what is higher is dulled.
const LOOPS = { birds: 4.599977, crickets: 4.2, engine: 2.376667, 'bus-run': 1.495873, 'train-run': 2.451474, rain: 4.2, waves: 4.2, claps: 2.4, scrub: 1.020408, fire: 4.2, sizzle: 4.2, pour: 3.6 }, going = {};
function loop(name, how) {
  let l = going[name];
  if (!how || !on) { if (l) { delete going[name]; l.g.gain.setTargetAtTime(0, ac.currentTime, 0.12); l.o.stop(ac.currentTime + 0.8); } return; }
  if (!tapes[name] || ac.state !== 'running') return;
  if (!l) { const o = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); o.buffer = tapes[name]; o.loop = true; o.loopStart = 0.1; o.loopEnd = 0.1 + LOOPS[name]; o.playbackRate.value = how.rate; f.type = 'lowpass'; f.frequency.value = how.cut; g.gain.value = 0; o.connect(f).connect(g).connect(out); o.start(0, 0.1); l = going[name] = { o, g, f }; }
  const t = ac.currentTime; if (t - (l.at ?? -1) < 0.09) return; l.at = t; l.o.playbackRate.setTargetAtTime(how.rate, t, 0.18); l.f.frequency.setTargetAtTime(how.cut, t, 0.18); l.g.gain.setTargetAtTime(how.vol, t, 0.15);
}
export const mute = () => { for (const n in going) loop(n, null); try { speechSynthesis.cancel(); } catch { /* no voices here */ } };
function voiceFor(text) { // one that is on this device and speaks the letters of the text
  const lang = /[\u0b80-\u0bff]/.test(text) ? 'ta' : /[\u0d80-\u0dff]/.test(text) ? 'si' : 'en'; try { const all = speechSynthesis.getVoices().filter(v => v.localService && v.lang.toLowerCase().startsWith(lang)); return all.find(v => /in$|lk$/i.test(v.lang)) || all[0] || null; } catch { return null; }
}
// Your own engine. `rev`: 0 standing still, 1 flat out, null for off.
export const engine = rev => loop('engine', rev == null ? null : { vol: 0.055 + rev * 0.035, rate: 1.25 + rev * 1.5, cut: 700 + rev * 2300 });
// `near`: 1 while you drive in it, less on the start screen, 0 for dry weather.
export const rain = near => loop('rain', near ? { vol: 0.13 * near, rate: 1, cut: 2200 + 5000 * near } : null);
// The sea at night, for the firework show.
export const sea = near => loop('waves', near ? { vol: 0.09 * near, rate: 0.8, cut: 2600 } : null);
// Your yard: birds by day, crickets by night, null for neither.
export const outside = when => { loop('birds', when === 'day' ? { vol: 0.11, rate: 1, cut: 7000 } : null); loop('crickets', when === 'night' ? { vol: 0.1, rate: 1, cut: 6000 } : null); };
// People who clap for you on two wheels, by how many there are, 0 to 1.
export const clapping = many => loop('claps', many ? { vol: 0.03 + 0.09 * many, rate: 1, cut: 2600 + 3400 * many } : null);
// The kitchen: a wood fire, oil that sizzles and a stream from a jug, each 0 to 1. null for silence.
export const cooking = k => { loop('fire', k ? { vol: 0.13 * k.fire, rate: 1, cut: 7000 } : null); loop('sizzle', k?.sizzle > 0.02 ? { vol: 0.2 * k.sizzle, rate: 1.12, cut: 3500 + 6000 * k.sizzle } : null); loop('pour', k?.pour > 0.04 ? { vol: 0.24 * k.pour, rate: 1, cut: 8000 } : null); };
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
function play(key, make, vol) {
  if (!on || !ac || ac.state !== 'running') return;
  if (!waves[key]) { const w = make(ac.sampleRate); waves[key] = ac.createBuffer(1, w.length, ac.sampleRate); waves[key].copyToChannel(w, 0); }
  held[key]?.gain.setTargetAtTime(0, ac.currentTime, 0.008);   // pressed again: start over instead of piling up
  const o = ac.createBufferSource(), g = held[key] = ac.createGain(); o.buffer = waves[key]; g.gain.value = vol; o.connect(g).connect(out); o.start();
}
// Air: the wind around the house, a breath, a snore, a candle going out. shape: how loud and how high it is, by the time from 0 to 1.
const air = (len, shape) => rate => { const out = new Float32Array(Math.ceil(rate * len)); let a = 0, b = 0, top = 0; for (let i = 0; i < out.length; i++) { const [loud, f] = shape(i / out.length), q = 2 * Math.sin(Math.PI * Math.min(f, rate / 6) / rate); b += q * a; a += q * (Math.random() * 2 - 1 - b - a * 0.22); out[i] = a * loud; top = Math.max(top, Math.abs(out[i])); } return out.map(v => v / top); };
const hill = (t, at) => t < at ? t / at : (1 - t) / (1 - at);
const honk = (tuk, vol) => play(tuk, rate => hornWave(rate, HORNS[tuk]), vol * HORNS[tuk].loud);
// ---- the chasers, by town: what they call out, and what you hear while they are behind you
const DRUMS = { D: ['drum-low', 0.62], t: ['drum-high', 0.4], s: ['drum-slap', 0.42] };
const drum = (which, v, wait, far = 0) => DRUMS[which] && tape(DRUMS[which][0], DRUMS[which][1] * v, { wait, rate: near1(0.03), far, side: which === 'D' ? -0.2 : 0.2 });
const BREAD = [659, 622, 659, 622, 659, 494, 587, 523, 440, 0, 0, 262, 330, 440, 494, 0, 0, 330, 415, 494, 523, 0, 0, 330];   // the start of Für Elise, which bread tuks really play
const CALLS = {
  colombo: (loud, passing) => tape('bus-horn', 0.62 * loud, { rate: near1(0.02), passing }), ella: (loud, passing) => tape('train-horn', 0.66 * loud, { passing }),
  galle: loud => honk('yellow', 0.15 * loud), kandy: loud => [...'DstDtDstD'].forEach((d, i) => drum(d, loud, i * 0.085)),
  jaffna: loud => { tape('dog-1', 0.62 * loud, { rate: near1(), side: -0.25 }); tape('dog-2', 0.4 * loud, { wait: 0.62, rate: near1(), side: 0.3, far: 0.25 }); tape('dog-1', 0.45 * loud, { wait: 1.3, rate: 1.1 * near1(), side: -0.4, far: 0.15 }); },
  nuwaraeliya: loud => tape('pony', 0.6 * loud, { rate: near1(0.04) }), sigiriya: loud => tape('elephant', 0.66 * loud, { rate: near1(0.04) }),
  trincomalee: loud => { tape('deer', 0.55 * loud, { rate: 1.2 * near1(), side: -0.2 }); tape('deer', 0.4 * loud, { wait: 0.72, rate: 1.32 * near1(), side: 0.3, far: 0.2 }); },
};
// What you hear while they come. run: an engine or wheels, by how near. every: seconds from one step to the next, far away and
// close by. In step, v is how loud and far how dull.
const STEPS = {
  colombo: { run: ['bus-run', near => ({ vol: 0.07 + near * 0.27, rate: 1.1 + near * 0.35, cut: 450 + near * 3800 })] },
  ella: { run: ['train-run', near => ({ vol: 0.07 + near * 0.17, rate: 0.95 + near * 0.35, cut: 500 + near * 4200 })] },
  galle: { every: [0.17, 0.17], step: (n, v, wait) => { const f = BREAD[n % BREAD.length]; if (f) { note(f * 2, 0.2, 'square', 0.04 * v, wait); note(f, 0.26, 'triangle', 0.16 * v, wait); } } },
  kandy: { every: [0.17, 0.115], step: (n, v, wait, far) => drum('D.tsD.t.D.tsDDt.'[n % 16], 0.75 * v, wait, far) },
  jaffna: { every: [0.085, 0.06], step: (n, v, wait, far) => { note(260, 0.03, 'triangle', 0.05 * v, wait, 120); if (n % 23 === 17) tape(n % 2 ? 'dog-1' : 'dog-2', 0.34 * v, { wait, rate: (n % 3 ? 0.94 : 1.08) * near1(), far, side: Math.random() * 0.8 - 0.6 }); } },
  nuwaraeliya: { every: [0.52, 0.38], step: (n, v, wait, far) => { tape(n % 2 ? 'hooves-1' : 'hooves-2', 0.42 * v, { wait, rate: near1(0.03), far, side: -0.2 }); if (n % 9 === 5) tape('pony-snort', 0.4 * v, { wait: wait + 0.1, rate: near1(), far, side: -0.3 }); } },
  sigiriya: { every: [0.5, 0.33], step: (n, v, wait, far) => { tape('elephant-step', 0.5 * v, { wait, rate: near1(0.07), far, side: n % 2 ? 0.15 : -0.25 }); if (n % 11 === 7) tape('elephant-low', 0.42 * v, { wait, rate: near1(), far, side: -0.2 }); } },
  trincomalee: { every: [0.4, 0.29], step: (n, v, wait, far) => { tape(n % 2 ? 'hooves-2' : 'hooves-1', 0.27 * v, { wait, rate: 1.4 * near1(0.04), far, side: Math.random() * 0.8 - 0.5 }); if (n % 13 === 8) tape('deer', 0.3 * v, { wait, rate: 1.25 * near1(), far, side: Math.random() * 0.8 - 0.5 }); } },
};
let running = null, beat = null;
// Called on every frame. `near`: 0 far away, 1 on your heels, null for silence.
export function follow(who, near) {
  if (!ac || ac.state !== 'running') return; const play = on && near != null ? STEPS[who] : null, name = play?.run?.[0];
  if (running && running !== name) loop(running, null); running = name; if (name) loop(name, play.run[1](near));
  if (!play?.step) { beat = null; return; }
  if (beat?.who !== who || beat.at < ac.currentTime - 0.3) beat = { who, n: 0, at: ac.currentTime + 0.05 };
  while (beat.at < ac.currentTime + 0.12) { play.step(beat.n++, 0.35 + 0.65 * near, Math.max(0, beat.at - ac.currentTime), 0.6 * (1 - near)); beat.at += play.every[0] + (play.every[1] - play.every[0]) * near; }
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
  tip: () => { note(150, 0.34, 'triangle', 0.1, 0, 460); note(300, 0.3, 'sine', 0.05, 0.05, 920); tape('cheer', 0.4, { wait: 0.12, rate: near1(0.03) }); },   // up on two wheels
  land: (k = 1, ooh = false) => { note(118, 0.2, 'sine', 0.26 * k, 0, 44); note(74, 0.09, 'square', 0.07 * k, 0, 40); note(640, 0.05, 'triangle', 0.04 * k, 0.05, 410); if (ooh) tape('ooh', 0.4, { wait: 0.08, rate: near1(0.03) }); },   // and back on all three
  scrub: k => loop('scrub', k ? { vol: 0.16 * k, rate: 1.1, cut: 6500 } : null),
  bucket: () => tape('splash', 0.4, { rate: 0.82, side: -0.5 }),
  splash: () => tape('bucket', 0.62, { rate: near1(0.04) }),
  shine: () => [784, 988, 1319, 1568, 2093].forEach((f, i) => { note(f, 0.24, 'triangle', 0.08, 0.12 + i * 0.075); note(f * 2, 0.16, 'sine', 0.03, 0.12 + i * 0.075); }),
  // the firework show. A boom comes a little after the light, as it does from over the sea
  launch: (size, side, loud = 1) => tape('launch', 0.14 * loud, { rate: (1.32 - size * 0.42) * near1(), side }),
  fizzle: side => { tape('launch', 0.13, { rate: 0.66, side }); note(520, 0.5, 'sine', 0.035, 0.1, 170); },
  bang: (size, side, loud = 1) => size > 0.72 ? tape('boom-big', 0.4 * loud * Math.min(1.15, 0.6 + size * 0.45), { wait: 0.13, rate: (1.2 - size * 0.24) * near1(0.04), side }) : tape(Math.random() < 0.5 ? 'boom-1' : 'boom-2', (0.13 + size * 0.3) * loud, { wait: 0.09, rate: (1.3 - size * 0.4) * near1(0.06), side }),
  crackle: loud => tape('crackle', 0.3 * loud, { wait: 0.12, rate: near1(0.08) }),
  plop: side => tape('splash', 0.13, { rate: 1.25 * near1(), side }),
  wow: () => tape('ooh', 0.32, { rate: near1(0.04) }),
  hooray: loud => tape('cheer', 0.42 * loud, { rate: near1(0.03) }),
  // the kitchen
  chop: (side, through) => tape(through || Math.random() < 0.5 ? 'chop-1' : 'chop-2', through ? 0.5 : 0.34, { rate: (through ? 0.92 : 1.12) * near1(0.05), side }),
  scrape: (side, n) => tape('scrape', 0.26, { rate: (n % 2 ? 1.05 : 1.3) * near1(0.05), side }),
  pound: side => tape('pound', 0.6, { rate: near1(0.06), side }),
  swish: side => tape('splash', 0.13, { rate: 1.6 * near1(0.12), side }),
  croak: () => { for (const [f, t] of [[150, 0], [190, 0.16]]) for (let i = 0; i < 5; i++) note(f + i * 9, 0.03, 'sawtooth', 0.045, t + i * 0.022); },
  drip: (side, n) => note(700 + n * 97 % 260, 0.07, 'sine', 0.06, 0, 1500),
  bubble: (side, n) => { note(210 + n * 61 % 130, 0.09, 'sine', 0.09, 0, 520); note(170 + n * 43 % 90, 0.08, 'sine', 0.06, 0.07, 400); },
  spit: (side, loud) => tape('crackle', 0.2 * loud, { rate: 1.35 * near1(0.12), side }),
  stir: (side, n) => { if (n % 3 === 0) tape('pound', 0.12, { rate: 1.7 * near1(0.05), side }); },   // the spoon against the pot
  dollop: side => { tape('bucket', 0.2, { rate: 1.5 * near1(), side }); note(170, 0.12, 'sine', 0.12, 0, 80); },
  munch: () => [0, 0.16, 0.33].forEach((wait, i) => { tape('egg', 0.2, { wait, rate: (0.62 + i * 0.05) * near1(0.05) }); tape('chop-2', 0.1, { wait: wait + 0.02, rate: 1.7 * near1(0.06) }); }),
  // the workshop of Thatha: bamboo, string, paper, scissors, a match. Every word you finish is a note of a little music box
  bend: (side, n) => tape(n % 3 ? 'bend-2' : 'bend-1', n % 3 ? 0.16 : 0.3, { rate: (1.05 + n % 4 * 0.09) * near1(0.05), side }),
  tie: (side, n) => { tape('paper-2', 0.09, { rate: 1.9 * near1(0.08), side }); note(300 + n % 3 * 45, 0.05, 'triangle', 0.05, 0, 420); },
  paper: (side, loud = 1) => tape(Math.random() < 0.5 ? 'paper-1' : 'paper-2', 0.17 * loud, { rate: 1.25 * near1(0.1), side }),
  crumple: side => { tape('paper-1', 0.42, { rate: 0.8 * near1(0.06), side }); tape('paper-2', 0.34, { wait: 0.09, rate: 0.95 * near1(0.06), side }); },
  snip: side => tape('snip', 0.5, { rate: near1(0.08), side }),
  strike: () => { tape('strike', 0.4, { rate: 0.94 }); tape('sizzle', 0.1, { wait: 0.12, rate: 1.5 }); },
  chime: (n, loud = 1) => { const f = [523, 659, 784, 880, 1047, 784, 988, 1175][n % 8]; note(f, 0.5, 'sine', 0.07 * loud); note(f * 2.01, 0.28, 'sine', 0.022 * loud); note(f * 4.02, 0.07, 'sine', 0.012 * loud); },
  glow: () => { tape('launch', 0.05, { rate: 0.7 }); [262, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => { note(f, 0.9, 'sine', 0.06, i * 0.1); note(f * 2.01, 0.4, 'sine', 0.018, i * 0.1); }); },
  // A parrot: a squawk, a little tune with a note for every vowel, and over it the voice of the phone itself, high up. Voices that live on
  // the internet are never used, so what you teach your parrot stays here.
  voices: () => { try { speechSynthesis.getVoices(); } catch { /* none here */ } },   // the list is empty the first time, so ask early
  talk: text => { if (!on) return; const beats = Math.min(12, (text.match(/[aeiouy]+|[^\x00-\x7f]{2,3}/gi) || ['']).length); const voice = voiceFor(text); for (let i = 0; i < (voice ? 2 : beats); i++) { const f = 1250 + (i * 7 % 5) * 170; note(f, 0.09, 'sawtooth', 0.03, i * 0.135, f * (i % 2 ? 1.35 : 0.72)); note(f * 1.5, 0.08, 'triangle', 0.05, i * 0.135, f * 1.1); } if (voice) try { const u = new SpeechSynthesisUtterance(text); Object.assign(u, { voice, lang: voice.lang, pitch: 1.9, rate: 1.15, volume: 0.85 }); speechSynthesis.cancel(); setTimeout(() => { if (on && !document.hidden) speechSynthesis.speak(u); }, 240); } catch { /* it only chirps then */ } },
  cough: () => tape('cough', 0.36, { rate: 1.06 * near1(0.03), side: -0.1 }),
  // the garden: the hoe in the earth, a stone under it, a root that lets go
  earth: (side, n) => { tape('pound', 0.42, { rate: 0.74 * near1(0.06), side }); tape('scrape', 0.2, { wait: 0.03, rate: (n % 2 ? 0.62 : 0.7) * near1(0.05), side }); },
  clonk: side => { note(1870, 0.16, 'triangle', 0.12, 0, 1690); note(3120, 0.1, 'sine', 0.06, 0, 2900); tape('chop-1', 0.24, { rate: 1.7, side }); },
  root: side => { tape('paper-1', 0.24, { rate: 1.5 * near1(0.08), side }); note(190, 0.1, 'sine', 0.13, 0.05, 620); },
  // the stories of Achchi. A power cut, a candle, and all that you hear in the dark
  cut: () => { note(96, 0.3, 'square', 0.13, 0, 38); note(1900, 0.03, 'square', 0.03); note(120, 0.9, 'sine', 0.06, 0.05, 40); },   // the current is gone
  hum: () => { for (const [f, v] of [[100, 0.05], [200, 0.025]]) note(f, 0.14, 'square', v); },   // a bulb that comes and goes
  puff: (loud = 1) => play('puff', air(0.5, t => [hill(t, 0.12) ** 2, 1500 - t * 900]), 0.32 * loud),
  wind: (loud = 1) => play('wind', air(2.2, t => [Math.sin(t * Math.PI) ** 1.5, 420 + 420 * Math.sin(t * 5) ** 2]), 0.26 * loud),
  heart: loud => { note(62, 0.16, 'sine', 0.3 * loud, 0, 38); note(56, 0.2, 'sine', 0.22 * loud, 0.2, 34); },
  tick: n => { const f = [440, 523, 494, 415, 440, 330, 392, 415][n % 8]; note(f, 0.55, 'sine', 0.05); note(f * 2.01, 0.25, 'sine', 0.014); },   // a music box in a sad mood
  meow: side => { note(620, 0.12, 'sawtooth', 0.018, 0, 900); note(900, 0.3, 'sawtooth', 0.02, 0.1, 520); note(880, 0.3, 'triangle', 0.05, 0.1, 530); void side; },
  owl: (loud = 1) => { for (const [wait, len] of [[0, 0.16], [0.24, 0.14], [0.44, 0.5]]) { note(392, len, 'sine', 0.13 * loud, wait, 350); note(784, len, 'sine', 0.014 * loud, wait, 700); } },
  // what the shadows on the wall do. The names stand in src/shadows.js
  tale: what => ({
    owl: () => sounds.owl(0.8), rustle: () => sounds.rustle(), creak: () => { sounds.creak(); tape('bend-1', 0.16, { rate: 0.6 }); }, croak: () => sounds.croak(), wind: () => sounds.wind(), hush: () => {},
    low: () => { note(73, 1.4, 'sawtooth', 0.045, 0, 69); note(110, 1.4, 'sine', 0.12, 0, 104); }, rise: () => { for (const [f, w] of [[277, 0], [294, 0.14], [311, 0.28], [330, 0.42]]) note(f, 0.36, 'triangle', 0.055, w, f * 1.03); },
    step: () => { note(88, 0.16, 'sine', 0.26, 0, 44); tape('pound', 0.2, { rate: 0.8 * near1(0.05) }); }, tap: () => note(1250, 0.05, 'triangle', 0.16, 0, 900), knock: () => { note(210, 0.09, 'triangle', 0.3, 0, 120); tape('chop-2', 0.34, { rate: 0.62 * near1(0.03) }); },
    pop: () => { note(420, 0.14, 'sine', 0.13, 0, 1100); note(1047, 0.2, 'triangle', 0.05, 0.1); }, hello: () => { note(392, 0.16, 'triangle', 0.12, 0, 523); note(523, 0.26, 'triangle', 0.12, 0.17, 440); }, echo: () => { for (let i = 0; i < 3; i++) { note(196, 0.2, 'triangle', 0.13 / (i + 1), i * 0.5, 262); note(262, 0.32, 'triangle', 0.13 / (i + 1), 0.2 + i * 0.5, 220); } },
    chatter: () => { for (let i = 0; i < 6; i++) note(700 + i % 2 * 420, 0.06, 'sawtooth', 0.03, i * 0.075, 1000 - i % 2 * 260); }, fall: () => { note(1200, 0.5, 'sine', 0.06, 0, 260); note(120, 0.18, 'sine', 0.3, 0.52, 46); tape('chop-1', 0.3, { wait: 0.52, rate: 0.7 }); },
    hooves: () => { tape('hooves-1', 0.3, { rate: near1(0.04), far: 0.2 }); tape('hooves-2', 0.26, { wait: 0.22, rate: near1(0.04), far: 0.2 }); }, bell: () => { for (const [f, l, v] of [[1180, 1.1, 0.06], [1770, 0.7, 0.03], [3010, 0.35, 0.02]]) { note(f, l, 'sine', v); note(f, l, 'sine', v * 0.6, 0.34); } },
    snore: () => { play('snore', air(1.5, t => t < 0.55 ? [hill(t / 0.55, 0.6) * (0.55 + 0.45 * Math.sin(t * 330)), 300 + t * 500] : [0.3 * hill((t - 0.55) / 0.45, 0.2), 1400]), 0.4); }, blow: () => { sounds.puff(1.2); note(130, 0.5, 'sine', 0.08, 0, 90); },
    jasmine: () => [784, 988, 1175].forEach((f, i) => note(f, 0.5, 'sine', 0.045, i * 0.09)), horn: () => honk('yellow', 0.09), gone: () => [523, 440, 349, 262].forEach((f, i) => note(f, 0.18, 'triangle', 0.07, i * 0.1)), drip: () => { note(900, 0.09, 'sine', 0.1, 0, 1900); note(800, 0.08, 'sine', 0.03, 0.22, 1700); },
    squawk: () => { note(1500, 0.12, 'sawtooth', 0.04, 0, 900); note(1100, 0.16, 'sawtooth', 0.04, 0.14, 1600); sounds.tale('hello'); }, stomp: () => tape('elephant-step', 0.5, { rate: near1(0.05) }), crash: () => { sounds.rustle(); tape('bend-1', 0.24, { rate: 0.8 * near1() }); }, trumpet: () => tape('elephant', 0.4, { rate: 1.35 }),
    voice: () => { note(131, 0.24, 'sawtooth', 0.05, 0, 117); note(98, 0.36, 'sine', 0.14, 0, 92); }, train: () => tape('train-horn', 0.3, { far: 0.7 }), hum: () => { for (let i = 0; i < 9; i++) note(82, 0.07, 'sawtooth', 0.035, i * 0.07); }, tune: () => BREAD.slice(0, 9).forEach((f, i) => { note(f * 2, 0.2, 'square', 0.024, i * 0.17); note(f, 0.26, 'triangle', 0.09, i * 0.17); }),
  })[what]?.(),
  // the yard
  bark: (small, loud = 1) => { tape(small ? 'dog-2' : 'dog-1', 0.55 * loud, { rate: (small ? 1.3 : 1) * near1(), side: -0.3 }); if (loud > 0.6) tape(small ? 'dog-2' : 'dog-1', 0.4 * loud, { wait: 0.55, rate: (small ? 1.36 : 1.06) * near1(), side: -0.3 }); },
  rooster: () => tape('rooster', 0.5, { rate: near1(0.03) }),
  rustle: () => { for (const [wait, rate] of [[0, 1.5], [0.16, 1.75], [0.34, 1.35]]) tape('launch', 0.045, { wait, rate: rate * near1() }); },   // leaves, or cloth in the wind
  creak: () => { note(310, 0.28, 'sawtooth', 0.018, 0, 390); note(400, 0.3, 'sawtooth', 0.014, 0.42, 300); },   // a rope on a branch
  finale: () => [392, 523, 659, 784, 1047].forEach((f, i) => { note(f, 0.3, 'triangle', 0.1, i * 0.09); note(f * 2, 0.2, 'sine', 0.03, i * 0.09); }),
  end: () => [392, 523].forEach((f, i) => note(f, 0.22, 'triangle', 0.11, i * 0.13)),
};
