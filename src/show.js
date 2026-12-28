// Firework show: every word typed without a slip fires a rocket, longer words fire bigger ones, and a whole text without a slip brings
// the grand finale. Nothing here can be lost and there is no clock. No page code in here, so all of it can be tested in Node.
export const HUES = ['red', 'gold', 'blue', 'pink', 'green', 'silver', 'violet', 'orange'];
// what a word becomes in the sky, by its length
const KINDS = { 1: ['pop'], 2: ['pop'], 3: ['peony', 'ring'], 4: ['peony', 'stars', 'ring', 'palm'], 5: ['mum', 'stars', 'saturn', 'cross'], 6: ['mum', 'cross', 'palm', 'saturn'], 7: ['willow', 'double', 'mum'], 8: ['willow', 'double', 'palm'], 9: ['giant', 'crown'] };
// Some words have a rocket of their own: a cup for tea, a heart for amma.
const OWN = {
  heart: 'heart mother child wedding married friend group amma anju thambi kalyaanam nanban magula yaluwa malli thaththa', fish: 'fish fishes meen malu', sun: 'sun sunset veyil awwa udasanak', kite: 'kite kites kaasu kaathu', moon: 'night sleep iravu thoongitten nidaganne',
  brolly: 'umbrella umbrellas kudai kudayak kude', smile: 'smiled laughed happy laughing sandhosham sathutin honestly', star: 'best perfectly super first lassanai hondatama nalla', tuk: 'driver tuk tuktuk road', note: 'song music radio sindu sinduwa sinduwak paattu', cup: 'tea teacher',
};
const own = {}; for (const [shape, words] of Object.entries(OWN)) for (const w of words.split(' ')) own[w] = shape;
export const shapeOf = (word, pack) => word === 'the' && pack === 'singlish' ? 'cup' : own[word] || null;   // "the" is tea in Sinhala
export const sizeOf = len => Math.min(1, 0.3 + 0.7 * Math.max(0, len - 1) / 9);   // 0.3 for one letter, 1 for ten and more

// The rockets of a text, one for each word. `n`: how many came before, so that neighbours never look the same.
export function plan(text, pack = '', n = 0) {
  let at = 0; return text.split(' ').filter(Boolean).map((word, i) => {
    const from = text.indexOf(word, at), to = from + word.length, len = word.replace(/[^\p{L}\p{N}]/gu, '').length || 1, list = KINDS[Math.min(9, len)], shape = shapeOf(word.toLowerCase(), pack); at = to;
    return { word, from, to, len, size: shape ? Math.max(0.62, sizeOf(len)) : sizeOf(len), kind: shape ? 'shape' : list[(n + i) % list.length], shape, hue: HUES[(n + i) * 3 % HUES.length] };
  });
}

export const createShow = () => ({ rockets: 0, wet: 0, texts: 0, finales: 0, row: 0, longest: '' });   // row: texts without a slip, one after another
export function fire(show, rocket, clean) { // one word is done. Says whether its rocket flies
  if (!clean) { show.wet++; return false; }
  show.rockets++; if (rocket.len > show.longest.length) show.longest = rocket.word; return true;
}
export function endText(show, clean) { show.texts++; if (clean) { show.finales++; show.row++; } else show.row = 0; return clean; }

// What is written in the sky at the end of a finale: a cheer in the language you type, and your name every third time.
const CHEERS = { english: ['WOW!', 'SUPER!', 'PERFECT!'], tanglish: ['SEMA!', 'SUPER!', 'MASS!'], singlish: ['MARU!', 'SUPER!', 'ELA!'] };
export function cheer(row, pack, name) { const list = CHEERS[pack] || CHEERS.english, n = Math.max(0, row - 1); name = (name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); if (!/^[A-Z0-9 .'-]*[A-Z0-9][A-Z0-9 .'-]*$/.test(name)) name = ''; return name && n % 3 === 1 ? `${name}!` : list[(n - (name ? Math.floor((n + 1) / 3) : 0)) % list.length]; }

// The grand finale: { at: seconds, x: -1 left to 1 right, y: 0 low to 1 high, kind, hue, size }. It grows from a fan of comets to
// one huge golden willow, and then the words. Two finales in a row are never the same.
export const FINALE = 11.5;
export function finale(row = 1, words = 'WOW!') {
  const out = [], hue = i => HUES[(i + row * 3) % HUES.length], add = (at, x, y, kind, h, size) => out.push({ at, x, y, kind, hue: h, size });
  for (let i = 0; i < 9; i++) add(i * 0.13, (row % 2 ? 1 : -1) * (-0.85 + i * 0.2125), 0.35 + 0.3 * Math.sin(i / 8 * Math.PI), 'comet', i % 2 ? 'silver' : 'gold', 0.3);
  const two = [['mum', 'ring'], ['cross', 'stars'], ['saturn', 'peony']][row % 3]; for (let i = 0; i < 6; i++) add(1.35 + i * 0.27, [-0.6, 0.55, -0.15, 0.85, -0.85, 0.2][i], [0.55, 0.7, 0.85, 0.45, 0.6, 0.5][i], two[i % 2], hue(i), 0.55);
  for (let i = 0; i < 3; i++) add(3.2 + i * 0.16, (i - 1) * 0.62, i === 1 ? 0.8 : 0.55, row % 2 ? 'palm' : 'double', hue(i * 2 + 1), 0.72);
  for (let i = 0; i < 7; i++) add(4.1 + i * 0.12, Math.sin(i * 2.4) * 0.9, 0.3 + (i * 0.37) % 0.6, 'pop', hue(i), 0.35);
  add(4.95, 0, 0.72, 'giant', 'gold', 1.15); out.push({ at: 7.1, x: 0, y: 0.72, kind: 'words', hue: hue(3) === 'silver' ? 'pink' : hue(3), size: 1, words }); return out;
}
// A text with a slip or two still ends with something.
export const salute = n => [-0.45, 0.45, 0].map((x, i) => ({ at: i * 0.3, x, y: 0.5 + (i === 2 ? 0.25 : 0), kind: ['peony', 'ring', 'mum'][(i + n) % 3], hue: HUES[(i * 3 + n) % HUES.length], size: 0.5 }));

export const rockets = n => `${n} ${n === 1 ? 'rocket' : 'rockets'}`;
// ---- what stays: { rockets, most, finales, shows }
export function firstShow(saved) { const e = saved.sky, ok = n => Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; saved.sky = { rockets: ok(e?.rockets), most: ok(e?.most), finales: ok(e?.finales), shows: ok(e?.shows) }; }
export function keepShow(saved, show) { const e = saved.sky, before = e.most, best = show.rockets > before; e.rockets += show.rockets; e.finales += show.finales; e.shows++; if (best) e.most = show.rockets; return { before, best }; }
