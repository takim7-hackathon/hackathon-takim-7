import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Dosyalar three.js/Vite ile birlikte yüklenir; burada yalnız metin düzeyinde tutarlılık denetlenir.
const read = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('açılışta her kareye bir yazı düşer', () => {
  const shots = read('scene/opening.js').match(/\{ sec:/g).length;
  const captions = read('ui/opening.js').match(/<h[12]>/g).length;
  assert.equal(shots, captions);
});

test('oyunda kullanılan her sesin tanımı var', () => {
  const defined = new Set([...read('ui/sound.js').matchAll(/^ {2}(\w+): \[\[/gm)].map((m) => m[1]));
  const used = [...read('ui/app.js').matchAll(/this\.sound\(([^)]*)\)/g)].flatMap((m) => [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1]));
  assert.ok(used.length >= 6);
  for (const name of used) assert.ok(defined.has(name), name);
});
