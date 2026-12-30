import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.Path2D ??= class {};   // the drawings make their outlines when they load
const { HOME, MODES } = await import('../src/cards.js');

test('cooking, lanterns, the garden, paper boats and ghost stories live in the yard, not on the start screen', () => {
  assert.deepEqual(Object.keys(MODES), ['race', 'chase', 'eggs', 'sky', 'daily', 'trip', 'friends']);
  assert.deepEqual(Object.keys(HOME), ['cook', 'lantern', 'garden', 'boat', 'story']);
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const [id, name] of Object.entries(HOME)) assert.match(page, new RegExp(`id="yard-${id}"[^>]*><canvas data-way="${id}"[^>]*></canvas><b>${name}</b>`));
});
