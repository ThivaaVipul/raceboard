// Voices for the chasers, made from numbers: a throat that opens and shuts `pitch` times a second, some breath, and the
// hollow parts of the head that ring. No page or audio code in here, so all of it can be tested in Node.
const along = (points, t) => { let i = 1; while (i < points.length - 1 && points[i][0] < t) i++; const [a, x] = points[i - 1], [b, y] = points[i]; return x + (y - x) * Math.max(0, Math.min(1, (t - a) / (b - a))); };
// bursts: start and end in seconds. pitch: [seconds into the burst, strikes a second]. wobble and flutter: how often and how
// much the pitch and the loudness shake. breath: 0 is pure voice, 1 only air. rings: at what pitch, how dully, how loudly.
export const CRIES = {
  dogs: { bursts: [[0, 0.13], [0.23, 0.38]], pitch: [[0, 360], [0.03, 560], [0.14, 300]], breath: 0.42, rings: [[640, 260, 1], [1350, 300, 0.85], [2500, 500, 0.4]], drive: 2.4 },
  pony: { bursts: [[0, 1.25]], pitch: [[0, 620], [0.16, 1180], [0.5, 1020], [1.25, 420]], wobble: [11.5, 0.08], flutter: [11.5, 0.55], breath: 0.26, rings: [[1150, 280, 1], [2250, 380, 0.7], [3500, 600, 0.3]], drive: 1.6 },
  elephant: { bursts: [[0, 1]], pitch: [[0, 300], [0.12, 500], [0.6, 560], [1, 360]], wobble: [26, 0.03], flutter: [26, 0.2], breath: 0.3, rings: [[780, 240, 0.8], [1500, 320, 1], [2600, 450, 0.8], [3900, 700, 0.4]], drive: 3 },
  deer: { bursts: [[0, 0.17]], pitch: [[0, 860], [0.045, 1380], [0.17, 760]], breath: 0.14, rings: [[1250, 280, 1], [2700, 480, 0.5]], drive: 1.5 },
};
export function cry(rate, { bursts, pitch, wobble = [1, 0], flutter = [1, 0], breath, rings, drive }) {
  const out = new Float32Array(Math.ceil(rate * (bursts.at(-1)[1] + 0.1))), step = 2 * Math.PI / rate;
  const tones = rings.map(([f, dull, loud]) => { const r = Math.exp(-Math.PI * dull / rate); return { a: 2 * r * Math.cos(f * step), b: r * r, g: loud * (1 - r) * 2, y: 0, z: 0 }; });
  let phase = 0, dice = 11, open = 0, top = 0; const chance = () => (dice = dice * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, b = bursts.find(([a, z]) => t >= a && t < z), age = b ? t - b[0] : 0, left = b ? b[1] - t : 0;
    open += ((b ? Math.min(1, age / 0.012) * Math.min(1, left / (0.3 * (b[1] - b[0]))) : 0) - open) * (1 - Math.exp(-1 / (rate * 0.004)));
    phase += along(pitch, age) * (1 + wobble[1] * Math.sin(2 * Math.PI * wobble[0] * t) + (chance() - 0.5) * 0.04) / rate; phase -= Math.floor(phase);
    const throat = (1 - 2 * phase) * (1 - breath) + (chance() * 2 - 1) * breath * 1.6, push = open * (1 - flutter[1] * (0.5 + 0.5 * Math.sin(2 * Math.PI * flutter[0] * t))) * throat;
    let v = 0; for (const o of tones) { const y = o.a * o.y - o.b * o.z + o.g * push; o.z = o.y; o.y = y; v += y; }
    out[i] = Math.tanh(drive * v); top = Math.max(top, Math.abs(out[i]));
  }
  return out.map(v => v / top);
}
