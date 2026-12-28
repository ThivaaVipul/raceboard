// The dirt on your tuk: where it is, how it gets there and how it comes off. No page code in here.
// The side of the tuk is a net of small squares, each from 0 (clean) to 1 (as dirty as it can get there).
export const COLS = 23, ROWS = 17, CELL = 6, LEFT = -68, TOP = -100;
export const DRY = 1 / 2400, WET = 1 / 660;      // what one letter of driving adds: rain is over three times as dirty
const N = COLS * ROWS, clamp = v => Math.max(0, Math.min(1, v));
const dice = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(4711);
// Mud flies up from the wheels, so low and behind a wheel is the dirtiest place, and the roof hardly gets any.
export const SPOTS = Array.from({ length: N }, (_, i) => {
  const x = LEFT + (i % COLS + 0.5) * CELL, y = TOP + (Math.floor(i / COLS) + 0.5) * CELL, body = x > -61 && x < 63 && y > -46 && y < -7, top = y <= -46 && y > -90 && x > -61 && x < 44;
  const low = clamp((y + 90) / 80), behind = Math.exp(-(((x + 52) / 13) ** 2 + ((y + 20) / 17) ** 2)) + 0.85 * Math.exp(-(((x - 24) / 14) ** 2 + ((y + 17) / 14) ** 2)) + 0.4 * Math.exp(-(((x - 58) / 9) ** 2 + ((y + 18) / 14) ** 2));
  return { x, y, on: body || top, k: (body || top ? 0.16 + 0.62 * low ** 1.6 + 0.75 * behind : 0) * (0.72 + dice() * 0.56) };
});
const most = SPOTS.map(p => p.on ? clamp(0.2 + p.k) : 0), all = most.reduce((a, b) => a + b, 0);

export function createMud(old) { // `old` is what was saved: { g: one letter for every square, wet }
  const now = new Float32Array(N), mud = { now, wet: clamp(+old?.wet || 0), version: 0, base: 0, rubs: [], washes: Math.max(0, Math.floor(old?.washes) || 0) }; let fresh = 0;
  if (typeof old?.g === 'string' && old.g.length === N) for (let i = 0; i < N; i++) now[i] = Math.min(most[i], (parseInt(old.g[i], 36) || 0) / 35);
  mud.total = () => { let t = 0; for (let i = 0; i < N; i++) t += now[i]; return t / all; };   // 0 shining, 1 not a clean spot left
  mud.drive = (letters, rain) => {
    const add = letters * (rain ? WET : DRY), had = mud.total(); for (let i = 0; i < N; i++) if (most[i]) now[i] = Math.min(most[i], now[i] + add * (0.35 + SPOTS[i].k * 1.5));
    mud.wet = clamp((mud.wet * had + (rain ? add : 0)) / (had + add)); if ((fresh += add) > 0.012) { fresh = 0; mud.base = ++mud.version; }
  };
  mud.wipe = (x, y, r, much) => { // a rub around x, y; gives back how much came off
    let off = 0; for (let i = 0; i < N; i++) if (now[i]) { const d = Math.hypot(SPOTS[i].x - x, SPOTS[i].y - y) / r; if (d < 1) { const t = Math.min(now[i], much * (1.25 - d)); now[i] -= t; if (now[i] < 0.03) now[i] = 0; off += t; } }
    if (off) { mud.rubs.push([++mud.version, x, y, r, much]); if (mud.rubs.length > 300) mud.base = mud.rubs.shift()[0]; } return off;   // the painter can follow the rubs instead of starting over
  };
  mud.at = (x, y) => { const cx = Math.floor((x - LEFT) / CELL), cy = Math.floor((y - TOP) / CELL); return cx < 0 || cy < 0 || cx >= COLS || cy >= ROWS ? 0 : now[cy * COLS + cx]; };
  mud.clear = () => { now.fill(0); mud.wet = 0; mud.rubs = []; mud.base = ++mud.version; };
  mud.pack = () => ({ g: mud.total() ? Array.from(now, v => Math.round(v * 35).toString(36)).join('') : '', wet: Math.round(mud.wet * 100) / 100, washes: mud.washes });
  return mud;
}
