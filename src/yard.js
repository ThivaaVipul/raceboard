// What stands in your yard and what brought it there. No page code in here, so all of it can be tested in Node.
// Every thing grows in steps: a second cup, a third hen. Like the trims of your tuk, all of it is for playing often or cleanly.
import { ROUTE } from './trip.js';
import { meal } from './cook.js';

const days = saved => new Set(saved.days).size, plural = n => n === 1 ? '' : 's';
// name: on its button. steps: how many it takes for the first, the second... count: how many you have. ask: what to do for step n.
// got: what the yard tells you about them, by how many there are. more: one of what is counted.
export const THINGS = [
  { id: 'cups', name: 'Cups', steps: [1, 2, 3, 5, 8, 12, 17, 25, 35, 50, 70, 100], count: s => s.tally.wins, more: 'win', ask: n => n === 1 ? 'Win a race' : `Win ${n} races`, got: n => n === 1 ? 'Your first cup!' : `${n} cups for your wins.` },
  { id: 'hens', name: 'Hens', steps: [1, 3, 6, 12, 25], count: s => s.eggs.runs, more: 'egg delivery', ask: n => n === 1 ? 'Go on an egg delivery' : `Go on ${n} egg deliveries`, got: n => ['The hen from Egg delivery lives here now.', 'Two hens. They talk all day.', 'And now there are chicks!', 'Three hens and their chicks.', 'The rooster is the boss, or so he thinks.'][n - 1] },
  { id: 'rockets', name: 'Rockets', steps: [1, 20, 50, 100, 160, 240, 350, 500], count: s => s.sky.rockets, more: 'rocket', ask: n => n === 1 ? 'Fire a rocket in Firework show' : `Fire ${n} rockets in Firework show`, got: n => n === 1 ? 'One rocket was left over. Tap it!' : `${n} rockets were left over. Tap them!` },
  { id: 'stamps', name: 'Stamps', steps: ROUTE.map((_, i) => i + 1), count: s => s.yard.gate.filter(Boolean).length, more: 'town', ask: n => n === 1 ? 'Earn a stamp on the road trip' : `Get to ${n === 8 ? 'all eight' : n} towns on the road trip`, got: (n, s) => { const g = s.yard.gate.filter(x => x === 2).length; return `${n} town${plural(n)} on your gate${g ? `, ${g} of them in gold` : ''}.`; } },
  { id: 'trophies', name: 'Trophies', steps: [1, 2, 3], count: s => s.tally.cups, more: 'tournament', ask: n => n === 1 ? 'Win a tournament with friends' : `Win ${n} tournaments with friends`, got: n => n === 1 ? 'The big one, from your friends.' : `${n} tournaments won. Your friends know.` },
  { id: 'tree', name: 'Araliya', steps: [1, 3, 7, 15, 30], count: days, more: 'daily race', ask: n => n === 1 ? 'Do the daily race' : `Do ${n} daily races`, got: n => ['You planted an araliya. Every daily race helps it grow.', 'Your araliya has its first leaves.', 'The first flowers!', 'Your araliya is taller than the wall.', 'In full bloom. What a tree!'][n - 1] },
  { id: 'dog', name: 'Dog', steps: [1, 5, 15], count: s => s.chase.runs, more: 'chase', ask: n => n === 1 ? 'Get chased once' : `Get chased ${n} times`, got: n => ['He ran after you in Chase, and stayed.', 'Now he has a house of his own.', 'He found a friend.'][n - 1] },
  { id: 'line', name: 'Washing', steps: [1, 3, 6, 10, 15, 25], count: s => s.tally.clean, more: 'race without a slip', ask: n => n === 1 ? 'Finish a race without a slip' : `Finish ${n} races without a slip`, got: n => n === 1 ? 'One clean race, one clean shirt.' : `${n} clean things, for your clean races.` },
  { id: 'swing', name: 'Swing', steps: [1, 10], count: s => s.wheels.rides, more: 'ride on two wheels', ask: n => n === 1 ? 'Ride on two wheels: type 20 letters without a slip' : `Ride on two wheels ${n} times`, got: n => n === 1 ? 'You ride on two wheels, so one tyre was free.' : 'The neighbour\'s boy saw you on two wheels. He is a fan.' },
  { id: 'pots', name: 'Flowers', steps: [2, 5, 10, 20, 35, 50], count: s => s.races, more: 'race', ask: n => `Finish ${n} races`, got: n => n === 1 ? 'A pot of flowers, for your races.' : `${n} pots of flowers, for your races.` },
  { id: 'tea', name: 'Tea', steps: [1, 3, 8], count: s => s.tally.friends, more: 'race with friends', ask: n => n === 1 ? 'Race a friend' : `Race your friends ${n} times`, got: n => ['A chair and tea for you.', 'A second chair, for a friend.', 'Three chairs. Who else is coming?'][n - 1] },
  { id: 'kites', name: 'Kites', steps: [1, 5], count: s => s.tally.bests, more: 'new best speed', ask: n => n === 1 ? 'Beat your own best speed' : `Beat your own best speed ${n} times`, got: n => n === 1 ? 'You beat your best, and up it went.' : 'Two kites. You keep getting better.' },
  { id: 'food', name: 'Dinner', steps: [1, 3, 6, 10], count: s => s.cook.plates, more: 'meal', ask: n => n === 1 ? 'Cook a meal with Amma' : `Cook ${n} meals with Amma`, got: (n, s) => [`${meal(s.cook.last?.id)?.name || 'Dinner'} on the table. Tap it for a bite!`, 'And a whole pot of curry, for whoever comes.', 'Bananas too. Nobody leaves hungry.', 'Curd and treacle on the table. What a dinner!'][n - 1] },
  { id: 'lanterns', name: 'Lanterns', steps: [1, 2, 3, 4, 5, 6, 7], count: s => s.lanterns.hung.length, more: 'lantern', ask: n => n === 1 ? 'Make a lantern with Thatha' : `Hang up ${n} lanterns`, got: n => n === 1 ? 'You made this lantern. At night it glows!' : n < 7 ? `${n} lanterns over your roof. At night they glow!` : 'Seven lanterns, and the roof is full. A new one takes the place of the oldest.' },
  { id: 'garden', name: 'Garden', steps: [1, 4, 10], count: s => s.garden.picks, more: 'harvest', ask: n => n === 1 ? 'Pick what you grew in the garden' : `Bring in ${n} harvests from the garden`, got: n => ['Your first harvest! The basket stays here.', 'A scarecrow for the garden, in an old shirt of Thatha\'s.', 'A crow lives on the scarecrow now. He is not scared at all.'][n - 1] },
  { id: 'boats', name: 'Boats', steps: [1, 3, 8], count: s => s.boats.trips, more: 'paper boat', ask: n => n === 1 ? 'Fold a paper boat with Nangi' : `Fold ${n} paper boats with Nangi`, got: n => ['Your paper boat floats on the lotus pond.', 'Two paper boats on the pond. The fish are not sure about them.', 'Three paper boats! The pond is a harbour now.'][n - 1] },
  { id: 'stories', name: 'Stories', steps: [1, 3, 8], count: s => s.stories.told, more: 'ghost story', ask: n => n === 1 ? 'Tell a ghost story with Achchi' : `Tell ${n} ghost stories with Achchi`, got: n => ['A storm lantern for the next power cut. At night it glows!', 'An owl moved into the mango tree. He wants to hear the stories too.', 'Somebody peeps out behind the tree. Do not worry, he only came to listen!'][n - 1] },
];
export const thing = id => THINGS.find(t => t.id === id);
export const levelOf = (saved, t) => { const n = t.count(saved) || 0; return t.steps.filter(x => n >= x).length; };
export const levels = saved => Object.fromEntries(THINGS.map(t => [t.id, levelOf(saved, t)]));
export const TOTAL = THINGS.reduce((n, t) => n + t.steps.length, 0);
export const total = saved => THINGS.reduce((n, t) => n + levelOf(saved, t), 0);

export function firstYard(saved) { // `seen`: what you had when you last looked. `gate`: the best stamp of every town, also after a new trip
  const y = saved.yard, whole = n => Number.isInteger(n) && n > 0 ? n : 0;
  saved.yard = { seen: Object.fromEntries(THINGS.map(t => [t.id, Math.min(t.steps.length, whole(y?.seen?.[t.id]))])), gate: ROUTE.map((_, i) => { const x = y?.gate?.[i]; return x === 1 || x === 2 ? x : saved.trip.trips > 0 ? 1 : 0; }) }; keepGate(saved); return y;
}
export function keepGate(saved) { saved.trip.got.forEach((x, i) => { if (x > saved.yard.gate[i]) saved.yard.gate[i] = x; }); }
// What came since you last looked: [{ id, from, to }], in the order they stand in the list.
export const news = saved => THINGS.map(t => ({ id: t.id, from: saved.yard.seen[t.id], to: levelOf(saved, t) })).filter(x => x.to > x.from);
export const newCount = saved => news(saved).reduce((n, x) => n + x.to - x.from, 0);
export function look(saved) { const list = news(saved); for (const x of list) saved.yard.seen[x.id] = x.to; return list; }

const goal = (saved, t) => t.steps[levelOf(saved, t)], left = (saved, t) => goal(saved, t) - (t.count(saved) || 0);
export function next(saved, t) { // what brings the next one, or '' when there is no more to come
  const at = goal(saved, t), n = t.count(saved) || 0; if (!at) return '';
  return `${t.ask(at)} to get ${levelOf(saved, t) ? 'the next' : t.id === 'tea' ? 'some tea' : t.id === 'line' ? 'a clean shirt here' : t.id === 'pots' ? 'your first flowers' : t.id === 'food' ? 'dinner on this table' : t.id === 'lanterns' ? 'a light over your roof' : t.id === 'garden' ? 'a basket full of vegetables' : t.id === 'boats' ? 'a boat on this pond' : t.id === 'stories' ? 'a lantern under this tree' : `your first ${{ cups: 'cup', hens: 'hen', rockets: 'rocket', stamps: 'stamp', trophies: 'trophy', tree: 'araliya', dog: 'dog', swing: 'swing', kites: 'kite' }[t.id]}`}.${n && at > 1 ? ` ${n} of ${at} so far.` : ''}`;
}
export const nextUp = (saved, t) => { const at = goal(saved, t), n = t.count(saved) || 0; return at ? `${t.ask(at)}.${n && at > 1 ? ` ${n} of ${at} so far.` : ''}` : ''; };
export function tell(saved, t) { const n = levelOf(saved, t), more = next(saved, t); return [n ? t.got(n, saved) : '', more || 'That is all of them!'].filter(Boolean).join(' '); }
export function closest(saved) { // the thing that comes next if you go on as you are
  const done = t => (t.count(saved) || 0) / goal(saved, t); const more = t => t.id === 'lanterns' && levelOf(saved, t) > 0; return THINGS.filter(t => goal(saved, t)).sort((a, b) => more(a) - more(b) || left(saved, a) - left(saved, b) || done(b) - done(a))[0] || null;
}
// One line for the result: what is new at home.
export function newsLine(saved) {
  const list = news(saved), n = newCount(saved); if (!n) return ''; if (n > 1) return `${n} new things in your yard`;
  return { cups: 'A new cup on your shelf', hens: ['A hen in your yard', 'A second hen in your yard', 'Chicks in your yard!', 'A third hen in your yard', 'A rooster in your yard'][list[0].to - 1], rockets: 'A rocket left over, by your wall', stamps: 'A town on your gate', trophies: 'A trophy on your shelf', tree: list[0].to > 1 ? 'Your araliya has grown' : 'An araliya in your yard', dog: ['A dog in your yard', 'A house for your dog', 'A second dog in your yard'][list[0].to - 1], line: 'Clean washing in your yard', swing: list[0].to > 1 ? 'Somebody is on your swing' : 'A swing in your yard', pots: 'New flowers in your yard', tea: list[0].to > 1 ? 'A new chair in your yard' : 'Tea is ready in your yard', kites: 'A kite over your yard', food: ['Dinner is on the table in your yard', 'A pot of curry on your table', 'Bananas on your table', 'Curd and treacle on your table'][list[0].to - 1], lanterns: list[0].to > 1 ? 'A new lantern over your roof' : 'A lantern over your roof', garden: ['A basket of vegetables in your garden', 'A scarecrow in your garden', 'A crow on your scarecrow'][list[0].to - 1], boats: list[0].to > 1 ? 'Another boat on your pond' : 'A paper boat on your pond', stories: ['A storm lantern under your mango tree', 'An owl in your mango tree', 'Somebody behind your mango tree'][list[0].to - 1] }[list[0].id];
}
