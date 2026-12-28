import test from 'node:test';
import assert from 'node:assert/strict';
import { createBack } from '../src/back.js';

const phone = () => { const open = []; return { open, Watcher: class { constructor() { open.push(this); } destroy() { const i = open.indexOf(this); if (i >= 0) open.splice(i, 1); } }, press() { const w = open.pop(); if (!w) return 'closed the app'; w.onclose(); return ''; } }; };
test('back goes one step at a time, and only the start screen closes the app', () => {
  const p = phone(); let view = 'home', back = createBack({ Watcher: p.Watcher, away: () => view !== 'home', go: () => { view = view === 'race' ? 'lobby' : 'home'; back.update(); } });
  back.update(); assert.equal(p.open.length, 0);
  view = 'lobby'; back.update(); view = 'race'; back.update(); assert.equal(p.open.length, 1);
  assert.equal(p.press(), ''); assert.equal(view, 'lobby'); assert.equal(p.open.length, 1);
  assert.equal(p.press(), ''); assert.equal(view, 'home'); assert.equal(p.open.length, 0); assert.equal(p.press(), 'closed the app');
});
test('going home another way leaves nothing behind, and old browsers do not mind', () => {
  const p = phone(); let view = 'yard'; const back = createBack({ Watcher: p.Watcher, away: () => view !== 'home', go() {} }); back.update(); view = 'home'; back.update(); assert.equal(p.open.length, 0);
  createBack({ Watcher: undefined, away: () => true, go() {} }).update(); createBack({ Watcher: p.Watcher, on: false, away: () => true, go() {} }).update(); assert.equal(p.open.length, 0);
});
