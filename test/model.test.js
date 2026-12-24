import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../src/model.js';
import { PACKS } from '../src/texts.js';

const read = (a, b) => m.readInput(a, b);
test('typed letters count, in any case', () => {
  assert.deepEqual(read('', 'M'), { chars: 'm', filled: false });
  assert.equal(read('mach', 'macha').chars, 'a');
  assert.equal(read('i', 'I').chars, '');
  assert.equal(read('the', 'the b').chars, ' b');
  assert.equal(read('aa', 'aaa').chars, 'a');
  assert.equal(read('abdef', 'abcdef').chars, 'c');
});
test('swipes, suggestions and pastes do not count', () => {
  assert.deepEqual(read('', 'machan'), { chars: '', filled: true });
  assert.deepEqual(read('mac', 'machan '), { chars: '', filled: true });
});
test('autocorrect does not add letters, but its space counts', () => {
  assert.equal(read('teh', 'the ').chars, ' ');
  assert.equal(read('helo', 'hello ').chars, ' ');
  assert.equal(read('irukka', 'trukka').chars, '');
  assert.equal(read('abc', 'ab').chars, '');
});
test('a run: a miss holds you, the right letter frees you', () => {
  const r = m.createRun('ab c');
  assert.equal(m.press(r, 'a', 1), 'hit');
  assert.equal(m.press(r, 'x', 1.2), 'miss');
  assert.equal(m.press(r, 'y', 1.3), 'miss');
  assert.equal(r.i, 1);
  assert.equal(m.press(r, 'b', 2), 'hit');
  assert.equal(m.press(r, ' ', 3), 'word');
  assert.equal(m.press(r, ' ', 3), 'ignored');
  assert.equal(m.press(r, 'c', 4), 'done');
  assert.equal(m.accuracy(r), 75);
  assert.deepEqual(m.missedLetters(r), ['b']);
  assert.equal(m.press(r, 'c', 5), 'over');
});
test('drivers land on their speed and never go backwards', () => {
  const t = m.driverTimes(120, 40);
  assert.ok(Math.abs(m.speed(120, t[119]) - 40) < 1e-6);
  let last = 0;
  for (let s = 0; s < 40; s += 0.05) { const p = m.driverAt(t, s); assert.ok(p >= last && p <= 120); last = p; }
  assert.equal(m.driverAt(t, 99), 120);
});
test('ordinals', () => assert.deepEqual([1, 2, 3, 4, 11, 21].map(m.ordinal), ['1st', '2nd', '3rd', '4th', '11th', '21st']));
test('texts use only plain letters and single spaces, and do not repeat back to back', () => {
  for (const p of Object.values(PACKS)) {
    for (const t of p.texts) { assert.match(t, /^[a-z]+( [a-z]+)*$/); assert.ok(t.length > 65 && t.length < 125, t); }
    assert.notEqual(m.pickText(p.texts, p.texts), p.texts.at(-1));
  }
});
