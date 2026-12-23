import test from 'node:test';
import assert from 'node:assert/strict';
import { earthElevationDeg, LIBRATION_DEG } from '../src/scene/sky.js';
import { TERRAIN } from '../src/data/terrain-meta.js';

test('Dünya kutupta ufukta, ekvatorda tepede durur', () => {
  assert.ok(Math.abs(earthElevationDeg(-90, 0, 0)) < 1e-6);
  assert.ok(Math.abs(earthElevationDeg(0, 0, 0) - 90) < 1e-3);
  assert.ok(Math.abs(earthElevationDeg(-90, 0, 5) - 5) < 1e-6);
});

test('seçilen gün NASA sınırı içinde ve Dünya dört bölgeden de ufkun üstünde', () => {
  assert.ok(LIBRATION_DEG <= 6.68);
  for (const [id, m] of Object.entries(TERRAIN)) {
    const el = earthElevationDeg(m.siteLat, m.siteLon);
    assert.ok(el > 2 && el < 13, `${id}: ${el}`);
  }
});
