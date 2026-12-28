import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/parrot.js';

test('a line is tidy, short and safe', () => {
  assert.equal(P.cleanLine('  Machan,   wash\nyour tuk! '), 'Machan, wash your tuk!'); assert.equal(P.cleanLine('a\u202eb\u0007c\u200bd'), 'abcd'); assert.equal(P.cleanLine(null), ''); assert.equal(P.cleanLine('   '), '');
  assert.equal([...P.cleanLine('😀'.repeat(99))].length, P.LONGEST); assert.equal(P.cleanLine('ශ්\u200dරී ලංකා'), 'ශ්\u200dරී ලංකා'); assert.equal(P.cleanLine('வணக்கம் மச்சான்'), 'வணக்கம் மச்சான்');
});
test('it repeats a word when you finish it, once', () => {
  let was = ''; const heard = []; for (const c of 'Wash your tuk! now') { const w = P.finished(was, was + c); if (w) heard.push(w); was += c; } assert.deepEqual(heard, ['Wash', 'your', 'tuk']); assert.equal(P.finished('Wash your ', 'Wash your'), ''); assert.equal(P.finished('', 'Hello there my friend'), 'my');
});
test('it gets it wrong first, and the others pick up the last word', () => {
  assert.equal(P.jumble('Machan, wash your tuk!'), 'tuk Machan wash your?'); assert.equal(P.jumble('Hello'), 'He... He... Hello?'); assert.equal(P.jumble(''), ''); assert.equal(P.echo('Machan, wash your tuk!'), 'tuk!'); assert.equal(P.echo(''), ''); assert.equal(P.echo('!!!'), '!!!!');
});
test('a long line is broken in the middle', () => { assert.deepEqual(P.inLines('Machan, wash your tuk today please'), ['Machan, wash your', 'tuk today please']); assert.deepEqual(P.inLines('Hello'), ['Hello']); assert.equal(P.inLines('x'.repeat(40)).length, 1); });
test('the line goes through a link, whole or not at all', () => {
  for (const t of ['Machan, wash your tuk!', 'Buzz. Zzz-z (ok) ~*_', 'வணக்கம் மச்சான்', 'ශ්\u200dරී 😀', '100% true']) { const s = P.packLine(t); assert.match(s, /^[A-Za-y0-9%]*$/); assert.equal(P.readLine(s), t); }
  assert.equal(P.readLine('%E0%A4'), null); assert.equal(P.readLine('a%0Ab'), null); assert.equal(P.readLine('a'.repeat(41)), null); assert.equal(P.readLine('a%E2%80%AEb'), null);
});
