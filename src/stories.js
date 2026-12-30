// The rules of Power cut night: eight ghost stories that Achchi tells by candle light, line after line. Before the fifth line the candle
// goes out, so that one is typed in the dark, and the sixth says what it really was. No page code in here, so all of it can be tested in Node.

export const DARK = 4;   // the line that is told without a candle
// name: what it is called. said: what Nangi says when it is over
export const STORIES = [
  { id: 'white', name: 'The white thing', said: 'I will never fear laundry again!', lines: ['a white thing is in the garden', 'it has two arms but no head', 'it dances when the wind blows', 'now it comes to the window', 'it taps on the glass', 'it is the sarong of thatha'] },
  { id: 'knocks', name: 'Three knocks', said: 'Silly monkey! I was so scared!', lines: ['at midnight somebody knocks', 'nobody stands at the door', 'then it knocks on the roof', 'slowly it walks over the tiles', 'knock knock knock', 'a monkey drops his coconut'] },
  { id: 'cart', name: 'The cart with no driver', said: 'He snores like Thatha!', lines: ['an old cart rolls down the hill', 'its bell rings in the fog', 'nobody sits on the front seat', 'it stops outside our gate', 'something snores inside', 'the driver slept in the hay'] },
  { id: 'lady', name: 'The lady in white', said: 'I also lose my slippers!', lines: ['a lady in white stops a tuk', 'she sits down and says nothing', 'the driver looks in the mirror', 'the back seat is empty now', 'a hand comes from below', 'she only dropped her slipper'] },
  { id: 'well', name: 'The voice in the well', said: 'Can we keep the parrot?', lines: ['an old well stands in the dark', 'you say hello and it says hello', 'then you say nothing at all', 'but the well says hello again', 'who lives down there', 'a green parrot learned one word'] },
  { id: 'eyes', name: 'Eyes in the jungle', said: 'I want one! Please, Achchi!', lines: ['two eyes shine in the jungle', 'they come closer and closer', 'the trees shake and bend', 'something long takes your hat', 'it blows air in your ear', 'a baby elephant wants bananas'] },
  { id: 'head', name: 'The man with no head', said: 'Hold your umbrella higher, uncle!', lines: ['a tall man walks by the lake', 'he has a coat but no head', 'the frogs stop singing at once', 'he turns and walks to you', 'good evening he says', 'his umbrella was just too low'] },
  { id: 'train', name: 'The last train', said: 'Now I am hungry!', lines: ['the last train left long ago', 'but a light is in the tunnel', 'the rails begin to hum', 'the light grows big and round', 'then you hear music', 'the bread tuk took a short cut'] },
];
export const story = id => STORIES.find(s => s.id === id);
export function plan(id) { // the story as a race text: every line stands by itself. from and to: where in the text it is
  let at = 0; return story(id).lines.map((text, i) => { const s = { n: i, text, from: at, to: at + text.length }, words = text.split(' '); let w = at; s.words = words.map((x, j) => { const from = w; w += x.length + (j < words.length - 1 ? 1 : 0); return { from, to: w }; }); at = s.to; return s; });
}

// ---- the candle. It burns while you type: a slip is a draught, three in a row and it goes out. Achchi has more matches
export const GUST = 0.42, LOW = 0.2;
export const blown = flame => Math.max(0, flame - GUST);                      // after a slip
export const fed = flame => Math.min(1, flame + 0.075);                       // after a right letter
export const markOf = slips => slips ? slips < 6 ? 1 : 0 : 2;
export const verdict = mark => ['That was a windy story!', 'A good ghost story!', 'Nobody dared to breathe!'][mark];

// ---- what is kept
const whole = n => Number.isInteger(n) && n > 0 ? n : 0;
export function firstStories(saved) {
  const s = saved.stories, heard = Object.fromEntries(STORIES.filter(t => whole(s?.heard?.[t.id])).map(t => [t.id, whole(s.heard[t.id])]));
  saved.stories = { told: whole(s?.told), heard, best: (Array.isArray(s?.best) ? [...new Set(s.best)] : []).filter(id => heard[id]) };   // best: told without a slip
}
export const known = saved => Object.keys(saved.stories.heard).length;
export function nextStory(saved, id) { const { heard } = saved.stories; return story(id) || STORIES.reduce((a, s) => (heard[s.id] || 0) < (heard[a.id] || 0) ? s : a); }   // the first one you heard least
export function keepStory(saved, id, mark) { const s = saved.stories, first = !s.heard[id], brave = mark === 2 && !s.best.includes(id); s.told++; s.heard[id] = (s.heard[id] || 0) + 1; if (brave) s.best.push(id); return { first, brave }; }
export const many = n => `${n} ${n === 1 ? 'story' : 'stories'}`;
