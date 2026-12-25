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
const TUNE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
export const sounds = {
  key: streak => note(TUNE[Math.min(9, streak % 18 > 9 ? 18 - streak % 18 : streak % 18)], 0.09, 'triangle', 0.09),
  word: () => note(196, 0.05, 'square', 0.03),
  miss: () => note(130, 0.16, 'sawtooth', 0.07, 0, 70),
  count: () => note(392, 0.14, 'square', 0.05),
  go: () => note(784, 0.34, 'square', 0.06),
  horn: (k = 1, loud = 1) => { for (const w of [0, 0.15]) { note(415 * k, 0.11, 'sawtooth', 0.05 * loud, w); note(523 * k, 0.11, 'square', 0.035 * loud, w); } },
  pop: (k = 1) => note(420 + 90 * k, 0.12, 'sine', 0.11, 0, 900 + 90 * k),
  join: () => [440, 659].forEach((f, i) => note(f, 0.13, 'triangle', 0.1, i * 0.09)),
  gone: () => [440, 294].forEach((f, i) => note(f, 0.15, 'triangle', 0.07, i * 0.1)),
  pass: () => note(587, 0.12, 'triangle', 0.07, 0, 880),
  passed: () => note(440, 0.14, 'triangle', 0.05, 0, 294),
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.26, 'triangle', 0.13, i * 0.11)),
  cup: () => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => note(f, i === 7 ? 0.7 : 0.17, 'triangle', 0.13, [0, 0.12, 0.24, 0.36, 0.52, 0.7, 0.82, 0.98][i])),
  end: () => [392, 523].forEach((f, i) => note(f, 0.22, 'triangle', 0.11, i * 0.13)),
};
