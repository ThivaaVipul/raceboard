import test from 'node:test';
import assert from 'node:assert/strict';
import { COLS, ROWS, SPOTS, createMud } from '../src/mud.js';

const race = (mud, rain, n = 1) => { for (let i = 0; i < 130 * n; i++) mud.drive(1, rain); return mud.total(); };
test('a new tuk is clean and every race makes it dirtier, rain much faster', () => {
  const dry = createMud(), wet = createMud(); assert.equal(dry.total(), 0);
  const a = race(dry, false), b = race(wet, true); assert.ok(a > 0.05 && a < 0.14, `one dry race: ${a}`); assert.ok(b > a * 2.4, `one wet race: ${b}`);
  let was = a; for (let i = 0; i < 40; i++) { const t = race(dry, false); assert.ok(t >= was && t <= 1.0001); was = t; } assert.ok(was > 0.97); assert.equal(dry.wet, 0); assert.ok(wet.wet > 0.95);
});
test('it is dirtiest low down and behind the wheels, and the roof stays the cleanest', () => {
  const mud = createMud(); race(mud, true, 2); assert.ok(mud.at(-52, -20) > mud.at(-10, -38)); assert.ok(mud.at(-10, -20) > mud.at(-10, -86) * 1.5); assert.equal(mud.at(300, 0), 0); assert.equal(mud.at(66, -90), 0);
  assert.equal(SPOTS.length, COLS * ROWS);
});
test('rubbing takes it off where you rub, and all of it comes off in the end', () => {
  const mud = createMud(); race(mud, true, 6); const before = mud.total(), far = mud.at(50, -38);
  assert.ok(mud.wipe(-50, -30, 13, 0.4) > 0); assert.ok(mud.total() < before); assert.equal(mud.at(50, -38), far);
  for (let k = 0; k < 4; k++) for (let y = -92; y < 0; y += 9) for (let x = -64; x < 66; x += 5) mud.wipe(x, y, 13, 0.3); assert.equal(mud.total(), 0); assert.equal(mud.wipe(0, -30, 13, 1), 0);
});
test('it is still there after the game was closed, a half washed one too', () => {
  const mud = createMud(); race(mud, true, 3); race(mud, false); for (let x = -60; x < 0; x += 5) mud.wipe(x, -30, 14, 1); mud.washes = 3;
  const back = createMud(JSON.parse(JSON.stringify(mud.pack()))); assert.ok(Math.abs(back.total() - mud.total()) < 0.02); assert.ok(back.at(-40, -30) < 0.05 && back.at(24, -20) > 0.3); assert.equal(back.washes, 3); assert.ok(Math.abs(back.wet - mud.wet) < 0.01);
  for (const odd of [null, {}, { g: 'short' }, { g: 5, wet: 'x', washes: -1 }, { g: '!'.repeat(COLS * ROWS) }]) assert.equal(createMud(odd).total(), 0);
  mud.clear(); assert.equal(mud.pack().g, '');
});
test('the painter hears about every rub, and starts over when that is not enough', () => {
  const mud = createMud(); race(mud, true, 4); const v = mud.version; assert.equal(mud.base, v); mud.wipe(-50, -20, 13, 0.1); mud.wipe(-40, -20, 13, 0.1); assert.equal(mud.base, v); assert.deepEqual(mud.rubs.map(x => x[0]), [v + 1, v + 2]);
  for (let i = 0; i < 400; i++) mud.wipe(-60 + i % 120, -30, 6, 0.001); assert.ok(mud.rubs.length <= 300 && mud.base === mud.rubs[0][0] - 1); mud.clear(); assert.equal(mud.base, mud.version); assert.equal(mud.rubs.length, 0);
});
