import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Dosyalar three.js/Vite ile birlikte yüklenir; burada yalnız metin düzeyinde tutarlılık denetlenir.
const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('açılışta her kareye bir yazı düşer', () => {
  const shots = read('scene/opening.js').match(/\{ sec:/g).length;
  const captions = read('ui/opening.js').match(/^ {2}[`']<h[12]>/gm).length;
  assert.equal(shots, captions);
});

test('açılış müziği filmden kısa değil', () => {
  const film = [...read('scene/opening.js').matchAll(/\{ sec: (\d+)/g)].reduce((n, m) => n + Number(m[1]), 0);
  assert.ok(Number(read('ui/synth.js').match(/MUSIC_SEC = (\d+)/)[1]) >= film);
});

test('oyunda kullanılan her sesin tanımı var', () => {
  const defined = new Set([...read('ui/synth.js').matchAll(/^ {2}(\w+): \[[\w.]+, [\d.]+, \(x\)/gm)].map((m) => m[1]));
  const used = [...read('ui/app.js').matchAll(/this\.sound\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1]));
  assert.ok(used.length >= 6);
  assert.ok(defined.has('music'));
  for (const name of used) assert.ok(defined.has(name), name);
});
