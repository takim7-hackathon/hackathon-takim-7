// Görev rehberi (K-060): rehberin önerisini izleyen oyuncu her bölgede kazanmalı.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/sim/index.js';
import { currentStep, suggestCell, goodCells } from '../src/sim/guide.js';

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
