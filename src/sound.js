// Small synthesised sounds, so there are no audio files to load.
let ac, on = true;
export const setSound = v => { on = v; };
export function wake() { // must run inside a tap, or phones keep the page silent
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); } catch { /* no audio here */ }
}
function note(f, len, type = 'triangle', vol = 0.12, wait = 0, to = f) {
  if (!on || !ac || ac.state !== 'running') return;
  const t = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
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
function honk(tuk, vol, passing = false) {
  if (!on || !ac || ac.state !== 'running') return;
  if (!waves[tuk]) { const w = hornWave(ac.sampleRate, HORNS[tuk] || BUS); waves[tuk] = ac.createBuffer(1, w.length, ac.sampleRate); waves[tuk].copyToChannel(w, 0); }
  held[tuk]?.gain.setTargetAtTime(0, ac.currentTime, 0.008);   // pressed again: start over instead of piling up
  const o = ac.createBufferSource(), g = held[tuk] = ac.createGain(); o.buffer = waves[tuk]; g.gain.value = vol * (HORNS[tuk] || BUS).loud; if (passing) { o.playbackRate.value = 1.08; o.playbackRate.setTargetAtTime(0.8, ac.currentTime + 0.5, 0.16); g.gain.setTargetAtTime(0, ac.currentTime + 0.8, 0.22); } o.connect(g).connect(ac.destination); o.start();
}
// The engine of the bus: a low growl that gets louder and higher the nearer it is. 0 is silence.
let growl;
export function engine(near) {
  if (!ac || ac.state !== 'running') return; const v = on ? near : 0; if (!growl && !v) return;
  if (!growl) { const g = ac.createGain(), f = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 340; f.connect(g).connect(ac.destination); growl = { g, v: 0, o: [1, 1.51, 2.02].map(k => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 46 * k; o.connect(f); o.start(); return [o, k]; }) }; }
  if (Math.abs(v - growl.v) < 0.03 && (v > 0 || !growl.v)) return; growl.v = v; growl.g.gain.setTargetAtTime(v ? 0.025 + v * 0.085 : 0, ac.currentTime, 0.12); for (const [o, k] of growl.o) o.frequency.setTargetAtTime((44 + v * 26) * k, ac.currentTime, 0.2);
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
  bus: (loud = 1, passing = false) => honk('bus', 0.17 * loud, passing),
  gear: () => { note(92, 0.22, 'sawtooth', 0.07, 0, 58); note(62, 0.42, 'sawtooth', 0.09, 0.2, 128); },   // the bus shifts up
  boost: () => { note(330, 0.3, 'triangle', 0.1, 0, 1320); note(1320, 0.16, 'square', 0.025, 0.2, 1760); },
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
