import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
test('the offline copy holds every file the game uses', () => {
  const kept = [...read('sw.js').match(/FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  for (const f of kept) assert.ok(existsSync(new URL(f, root)), f + ' is not there');
  for (const dir of ['src', 'fonts', 'sounds', 'vendor']) for (const f of readdirSync(new URL(dir, root))) if (!/^(LICENSE|CREDITS)/.test(f)) assert.ok(kept.includes(`${dir}/${f}`), `${dir}/${f} is missing in sw.js`);
});
test('the manifest names real files, and the site publishes what it needs', () => {
  const m = JSON.parse(read('manifest.webmanifest')), copy = read('.github/workflows/site.yml').match(/cp -r (.*) site\//)[1].split(' ');
  for (const { src } of [...m.icons, ...m.screenshots]) assert.ok(existsSync(new URL(src, root)), src);
  for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'icons', 'src', 'fonts', 'sounds', 'vendor', 'style.css', 'logo.svg', 'privacy', '.well-known']) assert.ok(copy.includes(f), f);
});

test('the colours work in browsers from before 2024', () => { // old phones keep an old Chrome, which would show a white page
  assert.doesNotMatch(readFileSync(new URL('../style.css', import.meta.url), 'utf8').replace(/\/\*.*?\*\//gs, ''), /light-dark\(/);
});

test('the site trusts the Android app', () => {
  const [{ relation, target }] = JSON.parse(readFileSync(new URL('../.well-known/assetlinks.json', import.meta.url), 'utf8'));
  assert.deepEqual(relation, ['delegate_permission/common.handle_all_urls']); assert.equal(target.package_name, 'app.raceboard');
  assert.ok(target.sha256_cert_fingerprints.length); for (const f of target.sha256_cert_fingerprints) assert.match(f, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
});
