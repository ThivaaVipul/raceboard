import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/stories.js';

test('eight stories with six lines each, in plain small letters', () => {
  assert.equal(S.STORIES.length, 8); assert.equal(new Set(S.STORIES.map(s => s.id)).size, 8); const seen = new Set();
  for (const s of S.STORIES) { assert.equal(s.lines.length, 6, s.id); for (const l of s.lines) { assert.match(l, /^[a-z]+( [a-z]+)*$/); assert.ok(l.length <= 32, l); assert.ok(!seen.has(l)); seen.add(l); } assert.ok(s.lines[S.DARK].length < 25, 'what you type in the dark is short'); assert.ok(s.lines.join('').length < 175); assert.ok(s.name.length < 25 && s.said.length < 35); }
});
test('the lines follow each other in the text', () => {
  for (const { id } of S.STORIES) { const p = S.plan(id), text = p.map(x => x.text).join(''); assert.equal(p.at(-1).to, text.length); p.forEach((x, i) => { assert.equal(x.from, i ? p[i - 1].to : 0); assert.equal(text.slice(x.from, x.to), x.text); assert.equal(x.words.at(-1).to, x.to); assert.equal(x.words.length, x.text.split(' ').length); }); }
});
test('one slip makes the candle shake, three in a row put it out, and typing brings it back', () => {
  assert.ok(S.blown(1) > S.LOW); assert.ok(S.blown(S.blown(1)) < S.LOW); assert.equal(S.blown(S.blown(S.blown(1))), 0); let f = S.blown(1); for (let i = 0; i < 6; i++) f = S.fed(f); assert.equal(f, 1); assert.equal(S.fed(1), 1);
  f = 1; for (let i = 0; i < 200; i++) f = i % 7 ? S.fed(f) : S.blown(f); assert.ok(f > S.LOW, 'a slip in every seven letters leaves the candle burning');
});
test('how well it was told', () => { assert.deepEqual([0, 1, 5, 6, 40].map(S.markOf), [2, 1, 1, 0, 0]); assert.equal(new Set([0, 1, 2].map(S.verdict)).size, 3); });
test('every story comes once before one comes again', () => {
  const s = {}; S.firstStories(s); const got = []; for (let i = 0; i < 16; i++) { const t = S.nextStory(s); got.push(t.id); assert.equal(S.keepStory(s, t.id, i % 3).first, i < 8); } assert.equal(new Set(got.slice(0, 8)).size, 8); assert.deepEqual(got.slice(8), got.slice(0, 8)); assert.equal(S.known(s), 8); assert.equal(s.stories.told, 16); assert.equal(S.nextStory(s, 'well').id, 'well');
});
test('a story told without a slip is kept once', () => { const s = {}; S.firstStories(s); assert.deepEqual([S.keepStory(s, 'cart', 1), S.keepStory(s, 'cart', 2), S.keepStory(s, 'cart', 2)], [{ first: true, brave: false }, { first: false, brave: true }, { first: false, brave: false }]); assert.deepEqual(s.stories.best, ['cart']); });
test('only sensible things are kept', () => {
  const s = { stories: { told: -2, heard: { white: 2, nonsense: 4, cart: -1 }, best: ['white', 'white', 'cart', 7] } }; S.firstStories(s); assert.deepEqual(s.stories, { told: 0, heard: { white: 2 }, best: ['white'] }); const t = {}; S.firstStories(t); assert.deepEqual(t.stories, { told: 0, heard: {}, best: [] }); assert.equal(S.many(1), '1 story'); assert.equal(S.many(3), '3 stories');
});
