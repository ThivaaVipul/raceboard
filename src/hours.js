// What the sky does over your yard. The hour comes from the clock of your phone, the weather comes by chance. Only numbers here:
// src/heavens.js paints them.
const hex = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a.map((v, i) => clamp(v + (b[i] - v) * k, 0, 255)), ramp = (x, a, b) => clamp((x - a) / (b - a));
export const RISE = 6, SET = 18.25;   // close to the equator the days are nearly the same all year

// hour, then the sky: top, middle, foot. How dark it is on the ground, a colour in the air and how much of it. Lamps, stars, and how low and red the sun is
const DAY = [
  [0, '#0a0a2b', '#1c1b50', '#433f80', 0.53, '#1f2378', 0.3, 1, 1, 0],
  [4.7, '#0d0d33', '#25225c', '#554a88', 0.51, '#23257c', 0.3, 1, 1, 0],
  [5.4, '#1f2561', '#5e5094', '#d98a93', 0.38, '#3d2f80', 0.27, 0.9, 0.35, 0.5],
  [6, '#4668b0', '#d99aa8', '#ffc58a', 0.1, '#d8683c', 0.2, 0.25, 0, 1],
  [6.8, '#4d9bd0', '#a9d3dd', '#ffe0ab', 0, '#e8963c', 0.13, 0, 0, 0.65],
  [8.5, '#2f9fd2', '#86d0e6', '#e2f4ec', 0, '#ffe2a8', 0.05, 0, 0, 0],
  [12, '#1a8fcb', '#6bc6e8', '#d3f1f4', 0, '#ffffff', 0, 0, 0, 0],
  [15.5, '#2b9bcf', '#86d0e6', '#e6f3e4', 0, '#ffe2a8', 0.05, 0, 0, 0],
  [17, '#4d9ecb', '#c3d3c4', '#ffd58d', 0, '#e07c14', 0.17, 0, 0, 0.7],
  [18, '#4a56a4', '#e08a92', '#ffb25c', 0.12, '#cf4e1e', 0.23, 0.3, 0, 1],
  [18.6, '#2c2d72', '#9a5a96', '#f2946c', 0.34, '#65285f', 0.27, 1, 0.12, 0.8],
  [19.3, '#141440', '#393174', '#8a5f96', 0.48, '#2a2278', 0.3, 1, 0.7, 0.2],
  [20.3, '#0c0c30', '#201f58', '#4b4586', 0.53, '#1f2378', 0.3, 1, 1, 0],
  [24, '#0a0a2b', '#1c1b50', '#433f80', 0.53, '#1f2378', 0.3, 1, 1, 0]];
// No two evenings are the same: gold, pink or violet. middle and foot of the sky while the sun is low
export const TONES = [null, ['#ef6f9c', '#ff9d8a'], ['#8a62c4', '#ff9fb0'], ['#f0a050', '#ffd257']];

// ---- the weather. cloud: how much of the sky is covered. The rest is 0 to 1
export const WEATHER = {
  clear: { cloud: 0.12, wind: 0.15 }, fair: { cloud: 0.45, wind: 0.3 }, windy: { cloud: 0.5, wind: 1 }, grey: { cloud: 1, wind: 0.25 },
  rain: { cloud: 1, rain: 1, wind: 0.45 }, mist: { cloud: 0.35, mist: 1, wind: 0 }, bow: { cloud: 0.4, bow: 1, wind: 0.15 },
};
const PARTS = ['cloud', 'rain', 'mist', 'wind', 'bow']; export const full = id => Object.fromEntries(PARTS.map(p => [p, WEATHER[id][p] || 0]));
export const ease = (now, id, k) => { const to = full(id); for (const p of PARTS) { now[p] += (to[p] - now[p]) * k; if (Math.abs(to[p] - now[p]) < 0.004) now[p] = to[p]; } return now; };
// What comes next: never the same twice, mist only when it is cool, most of the rain in the afternoon, and after rain in daylight mostly a rainbow
export function chances(h, last, dry = false) {
  const day = h > 6.8 && h < 17.4, cool = h > 4.5 && h < 8.5, all = { clear: 4, fair: day ? 4 : 2, windy: 2, grey: 1.4, rain: dry ? 0 : h > 13 && h < 20 ? 3.4 : 2, mist: cool ? 5 : h > 20 || h < 4.5 ? 1 : 0, bow: last === 'rain' && day ? 22 : 0 };
  if (last) all[last] = 0; return all;
}
export function pick(h, last = '', dry = false, roll = Math.random) {
  const all = Object.entries(chances(h, last, dry)); let at = roll() * all.reduce((n, [, w]) => n + w, 0); for (const [id, w] of all) if ((at -= w) < 0) return id; return 'clear';
}
export const clock = (d = new Date()) => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
export const moonAge = (d = new Date()) => { const n = (d - Date.UTC(2000, 0, 6, 18, 14)) / 86400000 / 29.530588; return n - Math.floor(n); };   // 0 new, 0.5 full: the moon that you see outside tonight

// ---- all of it together: the light at this hour in this weather
export function lightAt(h, w = full('clear'), tone = 0, moon = 0.5) {
  h = ((h % 24) + 24) % 24; const i = DAY.findIndex(r => r[0] > h), a = DAY[i - 1], b = DAY[i], k = (h - a[0]) / (b[0] - a[0]), num = n => a[n] + (b[n] - a[n]) * k, col = n => mix(hex(a[n]), hex(b[n]), k);
  let sky = [col(1), col(2), col(3)], dark = num(4), air = col(5), much = num(6), lamps = num(7), stars = num(8); const low = num(9), up = h > RISE && h < SET, t = up ? (h - RISE) / (SET - RISE) : ((h - SET + 24) % 24) / (24 - SET + RISE), high = Math.sin(t * Math.PI), bright = 1 - Math.abs(moon - 0.5) * 2, grey = ramp(w.cloud, 0.55, 1);
  if (TONES[tone]) { sky[1] = mix(sky[1], hex(TONES[tone][0]), low * 0.6); sky[2] = mix(sky[2], hex(TONES[tone][1]), low * 0.5); air = mix(air, hex(TONES[tone][0]).map(v => v * 0.75), low * 0.25); }
  if (grey) { const day = 1 - ramp(dark, 0.1, 0.5); sky = sky.map((c, n) => { const g = (c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2) * (n ? 0.92 : 0.86); return mix(c, [g * (0.76 + day * 0.18), g * (0.84 + day * 0.16), g * (1.3 - day * 0.23)], grey * (0.62 + day * 0.2)); }); air = mix(air, day > 0.5 ? [112, 132, 156] : [44, 52, 104], grey * 0.8); much += grey * day * 0.14; dark += grey * (0.05 + w.rain * 0.07) * (1 - dark); lamps = Math.max(lamps, w.rain * day * 0.75); stars *= 1 - grey; }
  if (w.mist) { sky = sky.map((c, n) => mix(c, sky[2].map(v => v * 0.6 + 70), w.mist * (0.12 + n * 0.14))); much += w.mist * 0.06; stars *= 1 - w.mist * 0.6; }
  if (!up) dark -= bright * 0.07 * (1 - grey) * ramp(dark, 0.4, 0.5);
  const all = 1 - (1 - dark) * (1 - much), side = t < 0.5 ? 1 : -1, sharp = (up ? ramp(high, 0, 0.18) : 0.55 * bright * ramp(high, 0, 0.2)) * (1 - grey * 0.75) * (1 - w.mist * 0.5);
  return { h, sky, low: low * (1 - grey), up, t, high, side, lamps: clamp(lamps), stars: clamp(stars), grey, day: 1 - ramp(dark, 0.1, 0.45), bright, air: air.map(v => all ? v * much / all : 0), all, shadow: { far: (1 - high) * side, a: 0.38 + sharp * 0.72 } };
}
// How much of each kind of cloud is up there; together they are 1
export function clouds(L) {
  const { h, grey } = L, night = Math.max(ramp(h, 18.9, 20), 1 - ramp(h, 4.5, 5.4)), dusk = (1 - night) * Math.max(ramp(h, 18.1, 18.8), 1 - ramp(h, 5.3, 5.9)), warm = (1 - night - dusk) * Math.max(ramp(h, 16.4, 17.9), 1 - ramp(h, 6.2, 7.6)), rest = Math.max(0, 1 - night - dusk - warm);
  return { night: night, dusk, warm: warm * (1 - grey), day: rest * (1 - grey), grey: (warm + rest) * grey };
}
// What you read when you come home
export function hello(h, id) {
  const hi = h < 4.5 ? 'Still awake?' : h < 12 ? 'Good morning!' : h < 16.5 ? 'Good afternoon!' : 'Good evening!', dark = h < 5.4 || h > 18.8, red = h > 5.4 && h < 6.8 ? 'The sun is coming up.' : h > 17.2 && h <= 18.8 ? 'The sun is going down.' : '';
  return `${hi} ${id === 'rain' ? 'It is raining.' : id === 'mist' ? 'There is mist in the hills.' : id === 'windy' ? `It is windy ${dark ? 'tonight' : 'today'}.` : id === 'bow' ? 'Look, a rainbow!' : red || (id === 'grey' ? 'The sky is full of clouds.' : dark ? id === 'clear' ? 'So many stars!' : 'What a quiet night.' : 'What a nice day.')}`;
}
