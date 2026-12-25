import test from 'node:test';
import assert from 'node:assert/strict';
import { FESTIVALS, daysOf, festivalOn, moon } from '../src/festivals.js';
import { FEASTS } from '../src/festive.js';

const on = s => festivalOn(new Date(s + 'T12:00:00'))?.id ?? null;
test('festivals on the same date every year', () => {
  for (const y of [2026, 2027, 2031, 2040]) { for (const [d, id] of [['12-24', 'christmas'], ['12-25', 'christmas'], ['01-01', 'newyear'], ['12-31', 'newyear'], ['01-14', 'pongal'], ['01-15', 'pongal'], ['04-13', 'april'], ['04-14', 'april']]) if (y !== 2033) assert.equal(on(`${y}-${d}`), id, `${y}-${d}`); for (const d of ['12-29', '02-01', '07-15', '09-01']) if (on(`${y}-${d}`)) assert.equal(on(`${y}-${d}`), 'eid'); }
});
test('festivals that follow the moon fall on the days Sri Lanka kept them', () => {
  for (const [id, days] of Object.entries({
    vesak: ['2018-04-29', '2023-05-05', '2024-05-23', '2025-05-12', '2026-05-01'], deepavali: ['2023-11-12', '2024-10-31', '2025-10-20', '2026-11-08'], eid: ['2023-04-22', '2024-04-11', '2025-03-31', '2026-03-21'] })) for (const d of days) assert.equal(on(d), id, d);
  assert.equal(on('2027-05-19'), 'vesak'); assert.equal(on('2027-10-28'), 'deepavali'); assert.equal(on('2027-03-10'), 'eid');
});
test('the moon is right to within the hour', () => { for (const [k, when] of [[336, '2027-03-08T09:29Z'], [0, '2000-01-06T18:14Z'], [0.5, '2000-01-21T04:40Z']]) assert.ok(Math.abs(moon(k) - Date.parse(when)) < 36e5, `${k} ${new Date(moon(k)).toISOString()}`); });
test('every year has all seven, and no festival is long', () => {
  for (let y = 2025; y < 2060; y++) { const list = daysOf(y); for (const id of Object.keys(FESTIVALS)) assert.ok(list.some(x => x[0] === id), `${y} ${id}`); for (const [, a, b] of list) assert.ok(b >= a && b - a < 11); }
});
test('New Year is named after the year that comes', () => { assert.deepEqual(festivalOn(new Date(2026, 11, 31)), { id: 'newyear', year: 2027 }); assert.deepEqual(festivalOn(new Date(2027, 0, 1)), { id: 'newyear', year: 2027 }); });
test('every festival has everything the road needs', () => { assert.deepEqual(Object.keys(FEASTS).sort(), Object.keys(FESTIVALS).sort()); for (const [id, f] of Object.entries(FEASTS)) { for (const k of ['string', 'hang', 'show']) assert.equal(typeof f[k], 'function', id); assert.equal(f.guests.length, 2); assert.ok(f.guests.some(g => g[0] <= 112), id); } });
