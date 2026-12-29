// The rules of Cook with Amma: the recipes, what every step does in the kitchen, and how each dish turned out. No page code in here,
// so all of it can be tested in Node.
//
// A meal is three dishes on one plate. A dish is a list of steps: [what you do, with what, the words you type]. Every word does one
// piece of it (an onion, a handful, a spoonful) and every letter a stroke.
import { freshIn } from './beds.js';

// AT: where in the kitchen it happens. The board is on the left, the fire in the middle, the plate on the right.
export const AT = { wash: 'board', chop: 'board', scrape: 'board', pound: 'board', squeeze: 'board', boil: 'pot', temper: 'pot', drop: 'pot', pour: 'pot', stir: 'pot', fry: 'pot', serve: 'plate', lay: 'plate' };
const papadam = [['fry', 'papadam', 'fry papadams in hot oil'], ['serve', 'papadam', 'stand them on the side']];
export const MEALS = [
  { id: 'dhal', name: 'Rice and dhal curry', dishes: [
    { id: 'white', name: 'rice', steps: [['wash', 'rice', 'wash the rice'], ['boil', 'rice', 'boil it until it is soft'], ['serve', 'rice', 'heap it on the plate']] },
    { id: 'dhal', name: 'dhal curry', steps: [['chop', 'onion', 'slice some red onions'], ['temper', 'leaves', 'fry them with curry leaves'], ['drop', 'dhal', 'add the dhal and turmeric'], ['pour', 'milk', 'pour in coconut milk'], ['serve', 'dhal', 'spoon it next to the rice']] },
    { id: 'sambol', name: 'pol sambol', steps: [['scrape', 'coconut', 'scrape a fresh coconut'], ['pound', 'chilli', 'pound it with chilli and salt'], ['squeeze', 'lime', 'squeeze some lime on top'], ['serve', 'sambol', 'and a spoon for the plate']] }] },
  { id: 'fish', name: 'Rice and fish curry', dishes: [
    { id: 'red', name: 'red rice', steps: [['wash', 'rice', 'wash the red rice well'], ['boil', 'rice', 'let it boil slowly'], ['serve', 'rice', 'fill half of the plate']] },
    { id: 'fish', name: 'fish curry', steps: [['chop', 'fish', 'cut the fish into big pieces'], ['temper', 'garlic', 'fry garlic and curry leaves'], ['drop', 'fish', 'lay the fish in the pot'], ['pour', 'gravy', 'cover it with spicy gravy'], ['serve', 'fish', 'lift the pieces out gently']] },
    { id: 'papadam', name: 'papadams', steps: papadam }] },
  { id: 'milkrice', name: 'Milk rice', dishes: [
    { id: 'milkrice', name: 'milk rice', steps: [['wash', 'rice', 'wash the white rice'], ['boil', 'rice', 'boil it until it is soft'], ['pour', 'milk', 'pour in thick coconut milk'], ['stir', 'rice', 'stir until it is creamy'], ['serve', 'milkrice', 'cut it into diamonds']] },
    { id: 'chilli', name: 'onion chilli', steps: [['chop', 'onion', 'chop small red onions'], ['pound', 'chilli', 'pound them with dry chilli'], ['squeeze', 'lime', 'add lime and a little salt'], ['serve', 'chilli', 'put a spoon on the plate']] },
    { id: 'banana', name: 'bananas', steps: [['lay', 'banana', 'and two ripe bananas']] }] },
  { id: 'chicken', name: 'Rice and chicken curry', dishes: [
    { id: 'white', name: 'rice', steps: [['wash', 'rice', 'wash four cups of rice'], ['boil', 'rice', 'keep the fire going'], ['serve', 'rice', 'heap it on the plate']] },
    { id: 'chicken', name: 'chicken curry', steps: [['chop', 'tomato', 'cut some ripe tomatoes'], ['temper', 'spice', 'roast the curry powder'], ['drop', 'chicken', 'turn the chicken in it'], ['pour', 'milk', 'add thick coconut milk'], ['stir', 'chicken', 'stir and let it cook'], ['serve', 'chicken', 'give everyone a big piece']] },
    { id: 'cucumber', name: 'cucumber salad', steps: [['chop', 'cucumber', 'slice a cucumber very thin'], ['squeeze', 'lime', 'add lime and black pepper'], ['serve', 'cucumber', 'put some on the side']] }] },
  { id: 'potato', name: 'Rice and potato curry', dishes: [
    { id: 'red', name: 'red rice', steps: [['wash', 'rice', 'wash the red rice'], ['boil', 'rice', 'boil it with the lid on'], ['serve', 'rice', 'heap it on the plate']] },
    { id: 'potato', name: 'potato curry', steps: [['chop', 'potato', 'cut the potatoes into cubes'], ['temper', 'seeds', 'mustard seeds jump in hot oil'], ['drop', 'potato', 'now the potatoes go in'], ['pour', 'milk', 'pour yellow coconut milk over'], ['serve', 'potato', 'spoon it next to the rice']] },
    { id: 'green', name: 'green sambol', steps: [['chop', 'greens', 'cut the green leaves very thin'], ['scrape', 'coconut', 'scrape coconut over them'], ['squeeze', 'lime', 'and a few drops of lime'], ['serve', 'green', 'a green spoon for the plate']] }] },
  { id: 'pumpkin', name: 'Rice and pumpkin curry', dishes: [
    { id: 'white', name: 'rice', steps: [['wash', 'rice', 'wash the rice three times'], ['boil', 'rice', 'let it boil until soft'], ['serve', 'rice', 'fill half of the plate']] },
    { id: 'pumpkin', name: 'pumpkin curry', steps: [['chop', 'pumpkin', 'cut a big yellow pumpkin'], ['temper', 'leaves', 'fry garlic and curry leaves'], ['drop', 'pumpkin', 'tip the pumpkin in'], ['pour', 'milk', 'cover it with coconut milk'], ['stir', 'pumpkin', 'stir until it is thick'], ['serve', 'pumpkin', 'two spoons on the plate']] },
    { id: 'papadam', name: 'papadams', steps: papadam }] },
  { id: 'jackfruit', name: 'Rice and jackfruit curry', dishes: [
    { id: 'red', name: 'red rice', steps: [['wash', 'rice', 'wash the red rice'], ['boil', 'rice', 'boil it over a low fire'], ['serve', 'rice', 'heap it on the plate']] },
    { id: 'jackfruit', name: 'jackfruit curry', steps: [['chop', 'jackfruit', 'cut the young jackfruit'], ['temper', 'spice', 'roast the dark curry powder'], ['drop', 'jackfruit', 'add the jackfruit pieces'], ['pour', 'gravy', 'pour water over them'], ['stir', 'jackfruit', 'cook it until it is dark'], ['serve', 'jackfruit', 'spoon it next to the rice']] },
    { id: 'brinjal', name: 'fried brinjal', steps: [['chop', 'brinjal', 'slice two long brinjals'], ['fry', 'brinjal', 'fry them until they are brown'], ['serve', 'brinjal', 'put them on the plate']] }] },
  { id: 'prawn', name: 'Yellow rice and prawns', dishes: [
    { id: 'yellow', name: 'yellow rice', steps: [['wash', 'rice', 'wash the best rice'], ['boil', 'rice', 'boil it with turmeric'], ['serve', 'rice', 'heap the yellow rice up']] },
    { id: 'prawn', name: 'prawn curry', steps: [['chop', 'tomato', 'cut two red tomatoes'], ['temper', 'garlic', 'fry garlic and green chilli'], ['drop', 'prawn', 'drop in the prawns'], ['pour', 'milk', 'pour in coconut milk'], ['serve', 'prawn', 'ten prawns for you']] },
    { id: 'mango', name: 'ripe mango', steps: [['chop', 'mango', 'slice a sweet ripe mango'], ['serve', 'mango', 'and eat it with the rice']] }] },
];
export const meal = id => MEALS.find(m => m.id === id);

// ---- one meal as a race text: every step is a line of its own. from and to: where in the text a step or a word stands
export function plan(m) {
  let at = 0; const steps = m.dishes.flatMap((d, dish) => d.steps.map(([kind, item, text], n) => ({ kind, item, text, dish, id: d.id, first: n === 0, last: n === d.steps.length - 1, site: AT[kind] })));
  for (const s of steps) { s.from = at; s.words = []; let w = at; for (const x of s.text.split(' ')) { const end = s.words.length < s.text.split(' ').length - 1 ? w + x.length + 1 : w + x.length; s.words.push({ from: w, to: end }); w = end; } at = s.to = w; }
  steps.forEach((s, i) => { s.source = s.site === 'plate' ? s.kind === 'lay' ? 'board' : steps[i - 1].site : s.site; }); return steps;   // where a spoon takes it from
}
export const lines = m => m.dishes.flatMap(d => d.steps.map(s => s[2]));

// ---- how it turns out. mark: 2 just right, 1 good, 0 a bit burnt
export const mark = slips => slips ? slips < 4 ? 1 : 0 : 2;
export function marksOf(steps, missed, fresh = []) { // missed: the places in the text that were not right the first time. fresh: the dishes with something from the garden
  const n = [0, 0, 0]; for (const i of missed) { const s = steps.find(x => i < x.to); if (s) n[s.dish]++; } return n.map((x, i) => mark(fresh[i] ? Math.max(0, x - 1) : x));
}
export const perfect = marks => marks.filter(x => x === 2).length;
export function verdict(marks) { // what Amma says about it
  const n = perfect(marks), burnt = marks.filter(x => !x).length; return n === 3 ? 'Even better than mine!' : burnt === 3 ? 'A little smoky. I like it!' : burnt ? 'Smoky, but good!' : n === 2 ? 'Now that is a plate!' : 'Come, eat while it is hot!';
}

// ---- what is kept. made: how often you cooked each meal. best: how many of its dishes were just right. last: the plate on your table
const whole = n => Number.isInteger(n) && n > 0 ? n : 0;
export const isPlate = p => !!p && !!meal(p.id) && Array.isArray(p.marks) && p.marks.length === 3 && p.marks.every(x => x === 0 || x === 1 || x === 2);
export function firstCook(saved) {
  const c = saved.cook, each = (x, top) => Object.fromEntries(MEALS.filter(m => whole(x?.[m.id])).map(m => [m.id, Math.min(top, whole(x[m.id]))]));
  saved.cook = { plates: whole(c?.plates), perfect: whole(c?.perfect), made: each(c?.made, 1e6), best: each(c?.best, 3), last: isPlate(c?.last) ? { id: c.last.id, marks: c.last.marks } : null };
}
export const known = saved => Object.keys(saved.cook.made).length;
export function nextMeal(saved, feast) { // one that takes what you picked in the garden, if there is any. Then a new one while there are new ones, or the one you cooked least. On a new year milk rice comes first
  const { made, last } = saved.cook; if ((feast === 'newyear' || feast === 'april') && last?.id !== 'milkrice') return meal('milkrice');
  const list = MEALS.filter(m => m.id !== last?.id), own = list.filter(m => freshIn(saved, m).some(Boolean)); return (own.length ? own : list).reduce((a, m) => (made[m.id] || 0) < (made[a.id] || 0) ? m : a);
}
export function keepCook(saved, m, marks) {
  const c = saved.cook, n = perfect(marks), before = c.best[m.id] || 0, first = !c.made[m.id]; c.plates++; c.made[m.id] = (c.made[m.id] || 0) + 1; if (n > before) c.best[m.id] = n; if (n === 3) c.perfect++; c.last = { id: m.id, marks }; return { first, before, better: !first && n > before };
}
export const meals = n => `${n} ${n === 1 ? 'meal' : 'meals'}`;

// ---- the plate inside the link to your yard: a number below 217, 0 for none
export const packPlate = p => isPlate(p) ? 1 + MEALS.findIndex(m => m.id === p.id) * 27 + p.marks.reduce((a, x) => a * 3 + x, 0) : 0;
export function readPlate(n) { if (!Number.isInteger(n) || n < 1) return null; const m = MEALS[Math.floor((n - 1) / 27)], k = (n - 1) % 27; return m ? { id: m.id, marks: [Math.floor(k / 9), Math.floor(k / 3) % 3, k % 3] } : null; }
