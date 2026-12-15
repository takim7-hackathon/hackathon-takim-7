// Denge testi (kit Faz 4, "bitti sayılır"): seçilen 10 günde zorunlu 24 yapı sığıyor mu,
// kazanma durumu var mı? Kurulum sırası = inşaat kuyruğu sırası.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/sim/index.js';

const PLAN = [
  // [yapı, x, z]
  ['reactor', 5, 9],
  ['road', 5, 8],
  ['corridor', 4, 5],
  ['corridor', 5, 5],
  ['landing-pad', 9, 9],
  ['life-support', 5, 4],
  ['sleep-quarters', 4, 4],
  ['airlock', 7, 5],
  ['water-recovery', 5, 7],
  ['battery', 6, 8],
  ['power-relay', 8, 8],
  ['range-extender', 9, 8],
  ['central-hub', 3, 5],
  ['galley', 4, 6],
  ['hygiene-exercise', 6, 5],
  ['water-refinery', 4, 8],
  ['greenhouse', 5, 6],
  ['medbay', 3, 4],
  ['cargo-storage', 8, 9],
  ['liquid-storage', 7, 6],
  ['vehicle-park', 8, 5],
  ['cooling', 8, 7],
  ['rover-garage', 7, 8],
  ['radiation-shelter', 9, 7],
  ['science-station', 10, 8],
];

function playPlan(region = 'slater-plain') {
  let s = sim.createInitialState(region);
  let next = 0;
  const days = [];
  while (s.phase === 'playing') {
    while (next < PLAN.length) {
      const [type, x, z] = PLAN[next];
      if (sim.balance.STRUCTURES[type].unlockDay > s.day) break;
      const res = sim.place(s, type, x, z);
      if (!res.ok) break;
      s = res.state;
      next += 1;
    }
    const res = sim.endDay(s);
    assert.equal(res.ok, true, res.error);
    s = res.state;
    days.push({ day: s.lastDay.day, lastDay: s.lastDay, score: sim.computeScore(s).total, resources: { ...s.resources } });
  }
  return { state: s, days, score: sim.computeScore(s) };
}

test('denge testi: 10 günde zorunlu 24 yapı kuruluyor, oyun kazanılabiliyor', () => {
  const { state: s, days, score } = playPlan('slater-plain');
  assert.equal(days.length, 10);
  assert.equal(s.phase, 'ended');
  assert.equal(s.ending.reason, 'final');
  assert.equal(s.ending.day, 10);
  assert.equal(s.ending.win, true);
  assert.ok(score.total >= 80, `puan ${score.total} hedefin altında`);
  assert.equal(score.completed, 24, `eksik: ${score.missingIds.join(', ')}`);
  assert.deepEqual(score.equipmentMissingIds, []);
  assert.deepEqual(score.missingIds, []);
  assert.equal(score.breakdown.completion, 30);
  assert.equal(score.breakdown.crewCapacity, 15);
  assert.equal(score.breakdown.lifeSupport, 30);
  assert.equal(score.breakdown.energy, 15);
  // hiçbir gün erken bitmedi, kaynaklar sıfırlanmadı
  for (const d of days) {
    assert.ok(d.resources.o2 > 0 && d.resources.water > 0 && d.resources.food > 0, `gün ${d.day}: kaynak sıfırlandı`);
  }
  // planlanan her yapı tamamlandı (inşaat kalanı yok)
  assert.equal(s.structures.filter((it) => it.status !== 'active').length, 0);
  // olaylar gerçekten işledi: 6. gün güneş patlaması, 7-8. gün uzun gece (güneş 0)
  assert.ok(days[5].lastDay.events.includes('solarStorm'));
  assert.ok(days[6].lastDay.events.includes('longNight'));
  assert.equal(days[6].lastDay.solar, 0);
  assert.equal(days[7].lastDay.solar, 0);
});

test('denge testi: erken günlerde kaynaklar tükenmiyor, ikmal gecikmeyle 7. günde geliyor (K-031)', () => {
  const { state: s, days } = playPlan('slater-plain');
  assert.ok(days[0].lastDay.energyCoverage > 0.99);
  // planlanan 5. gün yerine 7. gün başında iniş alanı çalışıyorsa ikmal gelir
  assert.ok(s.resupplyReceivedKg > 0, 'ikmal gelmeli');
  assert.ok(s.resupply && s.resupply.day === 7);
  assert.equal(sim.balance.RESUPPLY.plannedDay, 5);
  // gecikmeye rağmen kaynaklar sıfırlanmıyor (en düşük su yaklaşık 14,7 kg)
  const minWater = Math.min(...days.map((d) => d.resources.water));
  assert.ok(minWater > 10, `su çok düştü: ${minWater}`);
  // az ikmal bileşeni ikmal alındığı için tam 10 değil
  assert.ok(sim.computeScore(s).breakdown.resupply < 10);
});
