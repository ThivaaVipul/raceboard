// The road trip: eight short races round the island, from Colombo to Jaffna. No page code in here, so all of it can be
// tested in Node. Rivals are measured against your own speed when you set off, and get faster from town to town.
import { driverTimes } from './model.js';
import { PACKS } from './texts.js';

// `at` is where a town is, by longitude and latitude, moved a little where towns stand too close on a small map.
export const ROUTE = [
  { place: 'colombo', at: [79.86, 6.93] }, { place: 'galle', at: [80.24, 6.12] }, { place: 'ella', at: [81.32, 6.8] }, { place: 'nuwaraeliya', at: [80.76, 6.93] },
  { place: 'kandy', at: [80.6, 7.4] }, { place: 'sigiriya', at: [80.82, 7.98] }, { place: 'trincomalee', at: [81.2, 8.57] }, { place: 'jaffna', at: [80.08, 9.5] },
];
export const STAMP = 1, GOLD = 2, PASS = 2;   // second place or better earns the stamp

export function firstTrip(saved) {
  const t = saved.trip || {}, of = (list, ok) => ROUTE.map((_, i) => ok(list?.[i]) ? list[i] : 0);
  saved.trip = { got: of(t.got, x => x === STAMP || x === GOLD), tries: of(t.tries, x => Number.isInteger(x) && x > 0), base: Array.isArray(t.base) ? t.base.slice(0, 2).map(x => x > 0 ? x : null) : [null, null], trips: t.trips > 0 ? t.trips : 0 };
  const seen = saved.toured; saved.toured = ROUTE.map(r => r.place).filter((p, i) => Array.isArray(seen) && seen.includes(p) || saved.trip.got[i]);
}
export const stamps = trip => trip.got.filter(Boolean).length;
export const golds = trip => trip.got.filter(x => x === GOLD).length;
export const nextLeg = trip => { const i = trip.got.indexOf(0); return i < 0 ? null : i; };   // null when you are there
export const isOpen = (trip, i) => trip.got[i] > 0 || i === nextLeg(trip);

// Your speed at the start of the trip counts to the end of it, so getting better helps. While the game hardly knows you, it
// goes by your latest speed instead. Phone and keyboard are kept apart.
export function baseOf(trip, touch, usual, known) {
  const k = touch ? 1 : 0; if (!trip.base[k] && known >= 3) trip.base[k] = Math.round(usual * 10) / 10; return trip.base[k] || usual;
}
// The fastest of the three goes from 0.8 to 1.15 of your speed. Every try that failed takes off a little, so nobody is stuck.
export const paceOf = (trip, i) => { const top = 0.8 + i * 0.05 - Math.min(8, trip.tries[i]) * 0.025; return [top, top - 0.11, top - 0.24]; };
export function tripRivals(trip, i, base, length, random = Math.random) {
  const turn = Math.floor(random() * 3);
  return paceOf(trip, i).map((_, k, all) => { const wpm = Math.max(6, base * all[(k + turn) % 3] * (0.98 + random() * 0.04)), times = driverTimes(length, wpm, random); return { wpm, times, time: times.at(-1) }; });
}
export function finishLeg(saved, i, place) { // what the stamp in the book does
  const t = saved.trip, had = t.got[i], now = place === 1 ? GOLD : place <= PASS ? STAMP : 0;
  if (now) t.tries[i] = 0; else if (!had) t.tries[i]++;
  t.got[i] = Math.max(had, now); const { place: town } = ROUTE[i], opened = now > 0 && !saved.toured.includes(town); if (opened) saved.toured.push(town);
  const there = !had && now > 0 && nextLeg(t) === null; if (there) t.trips++;
  return { now, had, better: now > had, opened, there };
}
export function newTrip(saved) { const { trips } = saved.trip; saved.trip = null; firstTrip(saved); saved.trip.trips = trips; }

// Two short texts a town in each language; a second try is not the same as the first.
export const TEXTS = {
  colombo: {
    english: ['every road trip begins with one tea and an argument about who gets the front seat', 'we left colombo at six and by seven we were still in colombo waiting for the lights'],
    tanglish: ['payanam aarambikka munnadi oru tea venum appo dhaan vandi start aagum machan', 'kaalaila aaru manikku kilambinom aana ezhu manikkum colombo traffic la dhaan irukkom'],
    singlish: ['gamana patan ganna kalin plain tea ekak bonna one nathnam driver nagitinne naha', 'ude hayata pitath una eth hathata wenakotath api thama colombo traffic eke'],
  },
  galle: {
    english: ['the old fort has seen a thousand sunsets and it still looks surprised by every one', 'the fishermen sit on their poles all day and the fish know exactly who they are'],
    tanglish: ['galle kottai mela ninnu kadal ah paatha neram poradhe theriyaadhu machan', 'kambu mela ukkaandhu meen pidikkuraanga naama kuda oru naal try pannalaam'],
    singlish: ['galu kotuwe thaappe uda indan hiru basina eka balanakota kathawath nawathinawa', 'ritipanna uda indan maalu allana seeyata eka maaluwek wath ahu wenne naha ada'],
  },
  ella: {
    english: ['nine arches one small blue train and a hundred people all holding up their phones', 'the road to ella has so many bends that you meet your own tail light on the way up'],
    tanglish: ['onbadhu valaivu paalam mela neela train varudhu seekiram phone ah edu machan', 'ella road la valaivu romba adhigam konjam mella po thala suthudhu'],
    singlish: ['aarukku namaye palama udin nil paata kochchiya enawa ikmanata phone eka ganna', 'ella paare wangu wadi nisa malli dan thunwani wathawatath nawaththanna kiyanawa'],
  },
  nuwaraeliya: {
    english: ['it is so cold up here that even the tea is wearing a sweater and asking for more tea', 'we came for the strawberries and stayed because nobody could feel their fingers'],
    tanglish: ['inga romba kulir tea kudichaalum kai innum nadungudhu oru sweater kudu', 'strawberry thottathukku ponom aana kooda vandhavan ellathaiyum saaptu mudichittan'],
    singlish: ['nuwara eliye seethalata the kopi dekama biwwath thawama ath deka gahenawa', 'strawberry kanna awa eth seethala nisa okkoma the kadeta wela inne dan'],
  },
  kandy: {
    english: ['the lake is quiet the drums are loud and the monkeys have already found our lunch', 'the blue train climbs into the hills so slowly that you can wave at everybody twice'],
    tanglish: ['kandy la kurangu romba kettikaaran en kaila irundha vadai ippo maram mela iruku', 'malai mela train medhuva pogudhu ellarukkum rendu thadava kai kaatalaam'],
    singlish: ['nuwara wewa langa wandurek mage bag eka aragena gaha udata nagga machan', 'kanda uda yana kochchiya hemin yana nisa okkomata dewathawak atha wanuwa'],
  },
  sigiriya: {
    english: ['there are more than a thousand steps to the top and my legs counted every single one', 'an elephant is crossing the road and nobody not even the bus driver is going to argue'],
    tanglish: ['sigiriya kallu mela yera aayiram padi iruku paadhiyilaye en kaal azhudhuduchu', 'road la yaanai nikkudhu bus driver kooda horn adikkaama amaidhiya irukkaaru'],
    singlish: ['sigiriye padi dahasak naginna one kiyala kauruwath mata kalin kiwwe naha', 'paara madde aliyek innawa bus eke driver wath horn eka gahanne naha'],
  },
  trincomalee: {
    english: ['the sea here is so clear that the fish can see exactly what you are having for lunch', 'we went to look for dolphins and then a deer on the beach stole the whole show'],
    tanglish: ['trinco kadal avlo suththam thanniyila meen neendhuradhu theliva theriyudhu', 'dolphin paakka ponom aana karaiyila maan vandhu enga snacks ah thookkitu poiduchu'],
    singlish: ['thirikunamale muhuda hari pahadili maalu peenanawath hondata penawa', 'dolphin balanna giya eth werale hitapu muwa ape kama tika aragena diwwa'],
  },
  jaffna: {
    english: ['the last stretch is flat and straight with a palmyra tree for every song on the radio', 'we made it to jaffna so everybody gets a big ice cream and nobody counts the change'],
    tanglish: ['yaazhpaanam vandhaachu ippo ellarukkum periya ice cream kaasu naan tharen', 'rendu pakkamum panai maram nera road innum konjam dhooram dhaan odu machan'],
    singlish: ['yaapanayata awa dan okkomata loku ice cream ekak salli nam mama denawa', 'depaththe thal gas kelin paara thawa tika durai anthima wathawata padinna'],
  },
};
// Every text of a language, so a run on the road trip can be tried again and sent as a challenge too.
export const BOOK = Object.fromEntries(Object.entries(PACKS).map(([k, p]) => [k, { ...p, texts: [...p.texts, ...ROUTE.flatMap(r => TEXTS[r.place][k])] }]));
export const textFor = (pack, i, seen) => { const [a, b] = TEXTS[ROUTE[i].place][pack]; return seen.lastIndexOf(a) > seen.lastIndexOf(b) ? b : a; };
