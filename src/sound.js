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
// A three-wheeler's horn: contacts strike a small steel disc about 400 times a second, and the disc rings near 2800 Hz.
// That gives the thin, buzzing "peep-peeeep" of the road. Measured recordings of small disc horns have the same shape.
const BLASTS = [[0, 0.13], [0.2, 0.5]];                                      // start and end of each, in seconds
const DISC = [[400, 160, 0.2], [1180, 260, 0.14], [2790, 330, 1], [3560, 420, 0.26], [5200, 700, 0.05]];   // it rings at, how dully, how loudly
export function hornWave(rate, k = 1) {
  const out = new Float32Array(Math.ceil(rate * 0.58)), rings = DISC.map(([f, dull, loud]) => {
    const r = Math.exp(-Math.PI * dull / rate), w = 2 * Math.PI * f * (1 + (k - 1) * 0.5) / rate; return { a: 2 * r * Math.cos(w), b: r * r, g: loud * Math.sin(w), y: 0, z: 0 };
  });
  let phase = 0, press = 0, dice = 7, top = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, blast = BLASTS.find(([a, b]) => t >= a && t < b);
    press += ((blast ? 1 : 0) - press) * (1 - Math.exp(-1 / (rate * (blast ? 0.006 : 0.012))));   // the button goes down and up
    phase += 402 * k * (0.93 + 0.07 * press) / rate; let hit = 0;
    if (phase >= 1) { phase -= 1; dice = dice * 16807 % 2147483647; hit = blast ? press * (0.9 + 0.2 * dice / 2147483647) : 0; }   // no two strikes are quite alike
    let v = 0; for (const o of rings) { const y = o.a * o.y - o.b * o.z + o.g * hit; o.z = o.y; o.y = y; v += y; }
    out[i] = Math.tanh(1.6 * v); top = Math.max(top, Math.abs(out[i]));
  }
  return out.map(v => v / top);
}
const horns = {}, held = {};
function honk(k, vol) {
  if (!on || !ac || ac.state !== 'running') return;
  if (!horns[k]) { const wave = hornWave(ac.sampleRate, k); horns[k] = ac.createBuffer(1, wave.length, ac.sampleRate); horns[k].copyToChannel(wave, 0); }
  held[k]?.gain.setTargetAtTime(0, ac.currentTime, 0.008);   // pressed again: start over instead of piling up
  const o = ac.createBufferSource(), g = held[k] = ac.createGain(); o.buffer = horns[k]; g.gain.value = vol; o.connect(g).connect(ac.destination); o.start();
}
const TUNE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
export const sounds = {
  key: streak => note(TUNE[Math.min(9, streak % 18 > 9 ? 18 - streak % 18 : streak % 18)], 0.09, 'triangle', 0.09),
  word: () => note(196, 0.05, 'square', 0.03),
  miss: () => note(130, 0.16, 'sawtooth', 0.07, 0, 70),
  count: () => note(392, 0.14, 'square', 0.05),
  go: () => note(784, 0.34, 'square', 0.06),
  horn: (k = 1, loud = 1) => honk(k, 0.2 * loud),
  pop: (k = 1) => note(420 + 90 * k, 0.12, 'sine', 0.11, 0, 900 + 90 * k),
  join: () => [440, 659].forEach((f, i) => note(f, 0.13, 'triangle', 0.1, i * 0.09)),
  gone: () => [440, 294].forEach((f, i) => note(f, 0.15, 'triangle', 0.07, i * 0.1)),
  pass: () => note(587, 0.12, 'triangle', 0.07, 0, 880),
  passed: () => note(440, 0.14, 'triangle', 0.05, 0, 294),
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.26, 'triangle', 0.13, i * 0.11)),
  cup: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i === 7 ? 0.7 : 0.17, 'triangle', 0.13, [0, 0.12, 0.24, 0.36, 0.52, 0.7, 0.82, 0.98][i])),
  end: () => [392, 523].forEach((f, i) => note(f, 0.22, 'triangle', 0.11, i * 0.13)),
};
