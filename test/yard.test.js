import test from 'node:test';
import assert from 'node:assert/strict';
import * as Y from '../src/yard.js';
import { firstTrip, newTrip } from '../src/trip.js';
import { firstLook } from '../src/look.js';
import { firstEggs } from '../src/eggs.js';
import { firstShow } from '../src/show.js';
import { firstChase } from '../src/chase.js';
import { firstWheels } from '../src/wheels.js';
import { firstCook } from '../src/cook.js';
import { firstLantern } from '../src/lantern.js';
import { firstBeds } from '../src/beds.js';
import { firstBoats } from '../src/boats.js';
import { firstStories } from '../src/stories.js';

function player(o = {}) { const s = { races: 0, days: [], runs: [], ...o }; firstLook(s); firstTrip(s); firstEggs(s); firstShow(s); firstChase(s); firstWheels(s); firstCook(s); firstLantern(s); firstBeds(s); firstBoats(s); firstStories(s); Y.firstYard(s); return s; }

test('a new yard is empty, and says how to fill it', () => {
  const s = player(); assert.equal(Y.total(s), 0); assert.deepEqual(Y.news(s), []); assert.equal(Y.newsLine(s), '');
  for (const t of Y.THINGS) { const line = Y.tell(s, t); assert.match(line, / to get /); assert.doesNotMatch(line, /undefined|so far|NaN/); assert.equal(line.match(/[.!]/g).length, 1, line); }
});
test('the steps go up, and every one of them has its words', () => {
  assert.equal(new Set(Y.THINGS.map(t => t.id)).size, Y.THINGS.length);
  for (const t of Y.THINGS) { t.steps.forEach((x, i) => { assert.ok(!i || x > t.steps[i - 1]); assert.ok(t.ask(x).length > 5); const line = t.got(i + 1, player()); assert.ok(line && !/undefined/.test(line), t.id + i); }); }
  assert.equal(Y.TOTAL, Y.THINGS.reduce((n, t) => n + t.steps.length, 0));
});
test('what you did is counted, step by step', () => {
  const s = player({ races: 11, days: [1, 2, 2, 3], tally: { wins: 4, clean: 1, friends: 0, cups: 1, bests: 5 }, eggs: { runs: 6 }, sky: { rockets: 60, shows: 2 }, chase: { runs: 1 }, wheels: { rides: 9 }, trip: { got: [2, 1, 0, 0, 0, 0, 0, 0] } }), n = Y.levels(s);
  assert.deepEqual(n, { cups: 3, hens: 3, rockets: 3, stamps: 2, trophies: 1, tree: 2, dog: 1, line: 1, swing: 1, pots: 3, tea: 0, kites: 2, food: 0, lanterns: 0, garden: 0, boats: 0, stories: 0 });
  assert.equal(Y.total(s), 22); assert.equal(Y.newCount(s), 22); assert.match(Y.tell(s, Y.thing('cups')), /^3 cups for your wins\. Win 5 races to get the next\. 4 of 5 so far\.$/);
  assert.match(Y.tell(s, Y.thing('stamps')), /2 towns on your gate, 1 of them in gold/); assert.match(Y.tell(s, Y.thing('kites')), /That is all of them!$/);
});
test('what is new is told once', () => {
  const s = player({ tally: { wins: 2 } }); assert.equal(Y.newsLine(s), '2 new things in your yard'); assert.deepEqual(Y.look(s), [{ id: 'cups', from: 0, to: 2 }]); assert.deepEqual(Y.look(s), []);
  s.tally.wins = 3; assert.equal(Y.newsLine(s), 'A new cup on your shelf'); const again = JSON.parse(JSON.stringify(s)); Y.firstYard(again); assert.deepEqual(again.yard, s.yard); assert.equal(Y.newCount(again), 1);
  for (const t of Y.THINGS) for (let i = 1; i <= t.steps.length; i++) { const p = player(); p.yard.seen = Object.fromEntries(Y.THINGS.map(x => [x.id, 0])); p.yard.seen[t.id] = i - 1; ({ cups: n => p.tally.wins = n, hens: n => p.eggs.runs = n, rockets: n => p.sky.rockets = n, stamps: n => p.yard.gate = p.yard.gate.map((_, k) => k < n ? 1 : 0), trophies: n => p.tally.cups = n, tree: n => p.days = Array.from({ length: n }, (_, k) => k), dog: n => p.chase.runs = n, line: n => p.tally.clean = n, swing: n => p.wheels.rides = n, pots: n => p.races = n, tea: n => p.tally.friends = n, kites: n => p.tally.bests = n, food: n => p.cook.plates = n, lanterns: n => p.lanterns.hung = Array(n).fill({ id: 'star', hue: 0, mark: 1 }), garden: n => p.garden.picks = n, boats: n => p.boats.trips = n, stories: n => p.stories.told = n })[t.id](t.steps[i - 1]); assert.equal(Y.newCount(p), 1, t.id + i); assert.ok(Y.newsLine(p).length > 8, t.id + i); }
});
test('the gate keeps its stamps when you set off again', () => {
  const s = player({ trip: { got: [2, 1, 1, 2, 1, 1, 1, 1], trips: 1 } }); newTrip(s); Y.keepGate(s); assert.deepEqual(s.yard.gate, [2, 1, 1, 2, 1, 1, 1, 1]); assert.equal(Y.levels(s).stamps, 8);
  s.trip.got[1] = 2; Y.keepGate(s); assert.equal(s.yard.gate[1], 2); assert.deepEqual(player({ trip: { trips: 2 } }).yard.gate, Array(8).fill(1));
});
test('the closest thing is the one that takes the least', () => {
  const s = player({ tally: { wins: 4 }, races: 9 }); s.eggs.runs = 1; s.days = [1]; assert.equal(Y.closest(s).id, 'pots'); s.races = 5; assert.equal(Y.closest(s).id, 'cups');
  const all = player({ races: 1e4, days: Array.from({ length: 40 }, (_, i) => i), tally: { wins: 1e3, clean: 1e3, friends: 99, cups: 9, bests: 9 }, eggs: { runs: 99 }, sky: { rockets: 1e4 }, chase: { runs: 99 }, wheels: { rides: 99 }, cook: { plates: 99 }, lanterns: { hung: Array(9).fill({ id: 'moon', hue: 1, mark: 0 }) }, garden: { picks: 12 }, boats: { trips: 9 }, stories: { told: 9 }, trip: { got: Array(8).fill(2) } }); assert.equal(Y.total(all), Y.TOTAL); assert.equal(Y.closest(all), null);
});
test('broken data does no harm', () => { for (const yard of [null, 5, 'x', { seen: null, gate: 'no' }, { seen: { cups: 99, hens: -1, dog: 'a' }, gate: [7, 'b', 2] }]) { const s = player({ yard }); assert.ok(s.yard.seen.cups <= 12 && s.yard.seen.hens === 0); assert.equal(s.yard.gate.length, 8); assert.ok(s.yard.gate.every(x => [0, 1, 2].includes(x))); } });
