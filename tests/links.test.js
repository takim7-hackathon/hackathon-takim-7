// Görünen bağlantılar (K-062): bağlı olan her yapı ve düğüm, inşaatta bile bağlı görünmeli.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/sim/index.js';
import { GUIDE_PLAN } from '../src/sim/guide.js';
import { planLinks } from '../src/scene/links.js';

const build = (list, status = 'active') => sim.orientDoors(list.map(([t, x, z], i) => ({ ...sim.makeStructure(t, x, z, { uid: `u${i}` }), status })));

test('rehber üssünde kapısı olan her yapı bağlı çizilir, inşaatta da', () => {
  for (const status of ['active', 'building']) {
    const s = build(GUIDE_PLAN, status);
    const plan = planLinks(s);
    for (const q of s) if (!sim.balance.STRUCTURES[q.type].connector) assert.ok(plan.doors.has(q.uid), `${q.type} ${status}`);
    assert.ok(plan.links.every((l) => l.fade === (status === 'building')));
  }
});

test('koridor köşesi dirsek olur, boş uç kapanır', () => {
  const plan = planLinks(build([['corridor', 1, 1], ['corridor', 2, 1], ['corridor', 2, 2]]));
  assert.equal(plan.nodes.get('u1').corner, true);
  assert.equal(plan.links.filter((l) => l.kind === 'arm').length, 2);
  assert.equal(plan.nodes.get('u0').caps.length, 1);
  assert.equal(plan.nodes.get('u2').caps.length, 1);
});

test('yan yana her uyumlu düğüm çifti birleşir; koridor yola doğrudan açılmaz', () => {
  const t = planLinks(build([['road', 1, 1], ['road', 2, 1], ['road', 3, 1], ['road', 2, 2]]));
  assert.deepEqual(t.links.map((l) => l.kind), ['deck']);
  assert.ok(t.nodes.get('u1').gates[0] > 0);
  assert.equal(planLinks(build([['corridor', 1, 1], ['road', 2, 1]])).links.length, 0);
  assert.deepEqual(planLinks(build([['airlock', 1, 1], ['road', 2, 1]])).links.map((l) => l.kind), ['ramp']);
});
