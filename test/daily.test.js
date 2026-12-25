import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../src/daily.js';
import { createRun, press, speed } from '../src/model.js';
import { PACKS } from '../src/texts.js';

test('days count by the calendar, at any hour', () => {
  assert.equal(D.dayOf(new Date(2026, 11, 25, 0, 0)), 1); assert.equal(D.dayOf(new Date(2026, 11, 25, 23, 59)), 1);
  assert.equal(D.dayOf(new Date(2026, 11, 26, 0, 0)), 2); assert.equal(D.dayOf(new Date(2027, 11, 25)), 366);
});
test('everyone gets the same text and rivals, and no text comes back early', () => {
  for (const [pack, { texts }] of Object.entries(PACKS)) {
    const days = Array.from({ length: texts.length * 3 }, (_, i) => D.dailyText(pack, texts, i + 1));
    assert.deepEqual(days, days.map((_, i) => D.dailyText(pack, texts, i + 1)));
    assert.equal(new Set(days.slice(0, texts.length)).size, texts.length); assert.equal(new Set(days.slice(texts.length, texts.length * 2)).size, texts.length);
    days.forEach((t, i) => assert.ok(t && t !== days[i - 1]));
  }
  assert.ok(D.dailyText('english', PACKS.english.texts, 0));   // a clock that is behind
  const a = D.dailyRivals('english', 3, 90); assert.deepEqual(a, D.dailyRivals('english', 3, 90)); assert.notDeepEqual(a, D.dailyRivals('english', 4, 90));
  for (const r of a) assert.ok(Math.abs(speed(90, r.times.at(-1)) - r.wpm) < 1e-6);
});
test('each word gets its colour from its slips', () => {
  const r = createRun('ab cd ef'); for (const c of 'abx cxxd ef') press(r, c, 1);
  assert.equal(D.wordsOf(r), '120');
});
test('a streak goes on until a whole day is missed', () => {
  assert.equal(D.streakOf([3, 4, 5], 5), 3); assert.equal(D.streakOf([3, 4, 5], 6), 3); assert.equal(D.streakOf([3, 4, 5], 7), 0); assert.equal(D.streakOf([2, 4, 5], 5), 2); assert.equal(D.streakOf([], 1), 0);
});
test('time to the next text', () => {
  assert.equal(D.untilNext(new Date(2026, 11, 25, 18, 48)), '5 h 12 min'); assert.equal(D.untilNext(new Date(2026, 11, 25, 23, 59, 30)), '1 min');
});
test('the shared result says how it went, not what the text was', () => {
  const r = { n: 4, wpm: 46.4, acc: 97, place: 2, tries: 1, words: '000100200000' };
  assert.equal(D.shareText(r, 'Tanglish', 4, 'U'), 'Raceboard daily #4, Tanglish\n🛺 46 words a minute, 97% right, 2nd of 4\n🟩🟩🟩🟨🟩🟩🟥🟩🟩🟩\n🟩🟩🏁\n🔥 4 days in a row\nU');
  assert.match(D.shareText({ ...r, tries: 3 }, 'English', 1, 'U'), /2nd of 4, try 3\n[^🔥]*$/u);
});
