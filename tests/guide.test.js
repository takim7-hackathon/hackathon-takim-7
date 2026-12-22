// Görev rehberi (K-060): rehberin önerisini izleyen oyuncu her bölgede kazanmalı.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/sim/index.js';
import {
  GUIDE_PLAN, currentStep, suggestCell, goodCells, nodesJoin, typeProgress,
} from '../src/sim/guide.js';

function follow(s) {
  for (let n = 0; n < 80; n += 1) {
    const step = currentStep(s);
    if (step.kind === 'end-day') return s;
    const res = step.kind === 'mission'
      ? sim.doMission(s, step.uid, step.mission)
      : sim.place(s, step.type, step.cell.x, step.cell.z);
    assert.equal(res.ok, true, `${step.kind} ${step.type}: ${res.error}`);
    s = res.state;
  }
  throw new Error('rehber günü bitirmeyi hiç önermedi');
}

for (const region of Object.keys(sim.balance.REGIONS)) {
  test(`rehberi izleyen kazanıyor: ${region}`, () => {
    let s = sim.createInitialState(region);
    while (s.phase === 'playing') {
      s = follow(s);
      if (s.day === sim.balance.EVENTS.solarStorm.startDay) {
        assert.ok(s.structures.some((q) => q.type === 'radiation-shelter' && q.status === 'active'), 'sığınak patlamaya yetişmeli');
      }
      s = sim.endDay(s).state;
      for (const k of ['o2', 'water', 'food']) assert.ok(s.resources[k] > 5, `${s.day}. gün ${k}: ${s.resources[k]}`);
    }
    const score = sim.computeScore(s);
    assert.equal(s.ending.win, true);
    assert.equal(score.completed, 24, score.missingIds.join(', '));
  });
}

test('oyuncu ilk gün rehberden sapsa da öneriler geçerli kalıyor', () => {
  let s = sim.createInitialState('slater-plain');
  for (const [type, x, z] of [['reactor', 1, 1], ['life-support', 8, 8], ['corridor', 10, 5], ['sleep-quarters', 3, 8]]) {
    s = sim.place(s, type, x, z).state;
  }
  while (s.phase === 'playing') s = sim.endDay(follow(s)).state;
  assert.equal(s.ending.reason, 'final');
});

test('işaretlenen kareler gerçekten yerleştirilebilir', () => {
  let s = sim.createInitialState('slater-plain');
  s = sim.place(s, 'corridor', 5, 5).state;
  const cells = goodCells(s, 'life-support');
  assert.equal(cells.length, 4);
  for (const c of cells) assert.equal(sim.canPlace(s, 'life-support', c.x, c.z).ok, true);
  assert.ok(suggestCell(s, 'life-support'));
});

// Rastgele sapan oyuncu: öneri hiçbir zaman boşluğu göstermez (hattın ilk karesi dışında).
test('öneri yalnız bağlanan kareyi gösteriyor', () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let game = 0; game < 30; game += 1) {
    let s = sim.createInitialState('slater-plain');
    while (s.phase === 'playing') {
      for (let n = 0; n < 60; n += 1) {
        const step = currentStep(s);
        if (step.kind === 'end-day') break;
        if (step.kind === 'mission') { s = sim.doMission(s, step.uid, step.mission).state; continue; }
        const good = goodCells(s, step.type);
        if (good.length) assert.ok(good.some((c) => c.x === step.cell.x && c.z === step.cell.z), `${step.kind} ${step.type} ${step.cell.x},${step.cell.z}`);
        else {
          const line = s.structures.some((q) => q.type === step.type);
          assert.ok(!s.structures.length || (['corridor', 'road'].includes(step.type) && !line), `boşluk: ${step.type}`);
        }
        const cell = rnd() < 0.4 ? { x: Math.floor(rnd() * 12), z: Math.floor(rnd() * 12) } : step.cell;
        const res = sim.place(s, step.type, cell.x, cell.z);
        if (res.ok) s = res.state;
      }
      s = sim.endDay(s).state;
    }
  }
});

test('rehberin üssünde yol hattı hava kilidiyle koridora bağlanıyor', () => {
  const at = new Map(GUIDE_PLAN.map(([t, x, z]) => [`${x},${z}`, t]));
  const nodes = GUIDE_PLAN.filter(([t]) => sim.balance.STRUCTURES[t].connector);
  const seen = new Set([`${nodes[0][1]},${nodes[0][2]}`]);
  for (const key of seen) {
    const [x, z] = key.split(',').map(Number);
    for (const [nx, nz] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]) {
      const n = at.get(`${nx},${nz}`);
      if (n && nodesJoin(at.get(key), n)) seen.add(`${nx},${nz}`);
    }
  }
  assert.equal(seen.size, nodes.length);
});

test('yeterli bildirimi gereken adede ulaşınca çıkıyor', () => {
  let s = sim.createInitialState('slater-plain');
  s = sim.place(s, 'corridor', 3, 4).state;
  assert.deepEqual(typeProgress(s, 'corridor'), { have: 1, need: 3, enough: false });
  s = sim.place(s, 'life-support', 3, 5).state;
  assert.equal(typeProgress(s, 'life-support').enough, true);
});
