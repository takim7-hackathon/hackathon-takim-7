import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../src/sim/index.js';

const approx = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b} değil`);

function stateWith(entries, { day = 1, region = 'slater-plain' } = {}) {
  const s = sim.createInitialState(region);
  s.day = day;
  // Kapılar komşu bağlantı düğümüne çevrilir (oyunda yerleştirirken de böyle olur)
  s.structures = sim.orientDoors(entries.map(([type, x, z], i) => sim.makeStructure(type, x, z, { uid: `u${i + 1}` })));
  return s;
}
const byType = (state, type) => state.structures.find((s) => s.type === type);
const effOf = (state, type) => sim.computeEfficiencies(state.structures).efficiency.get(byType(state, type).uid);

test('başlangıç: üretim/tüketim ve puan', () => {
  const s = sim.createInitialState();
  const r = sim.computeDailyRates(s);
  assert.equal(r.production.energy, 30); // güneş panelleri (Slater Plain, güneş 1.0)
  approx(r.consumption.o2, 3.28); // 4 × 0,82 (NASA BVAD, K-032)
  approx(r.consumption.water, 17.4); // 4 × 4,35
  approx(r.consumption.food, 6.04); // 4 × 1,51
  assert.equal(r.net.energy, 30);
  assert.equal(r.moraleDelta, -6); // uyku alanı ve hijyen yok
  assert.equal(r.supplyRatio.o2, 0);
  const sc = sim.computeScore(s);
  assert.equal(sc.total, 25);
  assert.deepEqual(sc.breakdown, { lifeSupport: 0, completion: 0, crewCapacity: 0, energy: 15, resupply: 10 });
});

test('yerleştirme: ızgara, açılma günü, kare dolu, adet sınırı, saat ücreti', () => {
  const s = sim.createInitialState();
  assert.match(sim.place(s, 'battery', 0, 0).error, /2\. günde/);
  assert.match(sim.place(s, 'corridor', 12, 0).error, /Izgara dışında/);
  assert.match(sim.place(s, 'corridor', -1, 0).error, /Izgara dışında/);
  assert.match(sim.place(s, 'uydurma', 0, 0).error, /Bilinmeyen/);

  const a = sim.place(s, 'corridor', 5, 5);
  assert.equal(a.ok, true);
  assert.equal(a.cost, 1); // küçük yapı
  assert.equal(a.state.hoursLeft, 23);
  assert.equal(a.state.structures[0].status, 'building');
  assert.equal(a.state.structures[0].remainingHours, 2);
  assert.equal(s.structures.length, 0, 'girdi durumu değişmemeli');
  assert.match(sim.place(a.state, 'road', 5, 5).error, /Kare dolu/);

  const b = sim.place(a.state, 'reactor', 5, 8);
  assert.equal(b.ok, true);
  assert.equal(b.cost, 4); // büyük yapı
  assert.equal(b.state.hoursLeft, 19);

  // adet sınırı: revir en fazla 1
  const d3 = sim.createInitialState();
  d3.day = 3;
  const m1 = sim.place(d3, 'medbay', 0, 0);
  assert.equal(m1.ok, true);
  assert.equal(m1.cost, 2); // orta yapı
  assert.match(sim.place(m1.state, 'medbay', 1, 0).error, /Adet sınırı/);
});

test('mesafe kuralı: reaktör ve iniş alanı yaşam alanından en az 3 kare uzakta', () => {
  const s = sim.createInitialState();
  const a = sim.place(s, 'corridor', 5, 5);
  assert.equal(a.ok, true);
  assert.match(sim.place(a.state, 'reactor', 5, 7).error, /en az 3 kare/); // 2 kare
  const r = sim.place(a.state, 'reactor', 5, 8); // 3 kare
  assert.equal(r.ok, true);
  assert.match(sim.place(r.state, 'corridor', 5, 6).error, /en az 3 kare/); // reaktöre 2 kare
  assert.equal(sim.place(r.state, 'corridor', 4, 5).ok, true);
  const r2 = sim.place(r.state, 'corridor', 4, 5).state;
  assert.match(sim.place(r2, 'landing-pad', 6, 6).error, /en az 3 kare/); // koridora 2 kare
  assert.equal(sim.place(r2, 'landing-pad', 2, 4).ok, true);
});

test('bağlan ya da çalışma: bağsız modül çalışmaz, koridor bağlar', () => {
  const s = sim.createInitialState();
  s.structures = [sim.makeStructure('life-support', 5, 4)];
  let r = sim.computeDailyRates(s);
  assert.equal(sim.computeOperational(s.structures).size, 0);
  assert.equal(r.production.o2, 0);
  assert.equal(sim.computeScore(s).breakdown.lifeSupport, 0);

  s.structures.push(sim.makeStructure('corridor', 5, 5));
  r = sim.computeDailyRates(s);
  assert.equal(sim.computeOperational(s.structures).size, 2);
  assert.equal(r.production.o2, 4);
  assert.equal(r.consumption.water, 21.9); // 17.4 mürettebat + 4.5 elektroliz
  assert.equal(sim.computeScore(s).completed, 2);

  // habitat modülü yola komşu olsa da basınçlı bağlantı olmadan çalışmaz
  const s2 = stateWith([['life-support', 5, 4], ['road', 5, 5]]);
  assert.equal(sim.computeOperational(s2.structures).size, 1); // sadece yol
  assert.equal(sim.computeDailyRates(s2).production.o2, 0);
  // dış yapı (reaktör) yola komşuysa çalışır
  const s3 = stateWith([['reactor', 5, 8], ['road', 5, 9]]);
  assert.equal(sim.computeOperational(s3.structures).size, 2);
  assert.equal(sim.computeDailyRates(s3).production.energy, 170);
});

test('komşuluk etkisi ±%20 (olumlu ve olumsuz komşular)', () => {
  const s = stateWith([
    ['corridor', 4, 5], ['corridor', 5, 5], ['corridor', 6, 5],
    ['sleep-quarters', 4, 4], ['galley', 5, 4], ['hygiene-exercise', 6, 4],
  ]);
  assert.equal(sim.computeOperational(s.structures).size, 6);
  approx(effOf(s, 'sleep-quarters'), 1.2); // galley + → +%20
  approx(effOf(s, 'galley'), 1.0); // uyku + ve hijyen − denge
  approx(effOf(s, 'hygiene-exercise'), 0.8); // galley − → −%20
  const r = sim.computeDailyRates(s);
  approx(r.moraleDelta, 7.0); // 3×1.2 + 1×1.0 + 3×0.8
  assert.equal(sim.adjacencyEffect('galley', 'sleep-quarters'), 1);
  assert.equal(sim.adjacencyEffect('greenhouse', 'water-recovery'), 1);
  assert.equal(sim.adjacencyEffect('sleep-quarters', 'reactor'), -1);
  assert.equal(sim.adjacencyEffect('galley', 'medbay'), 0);
});

test('günü bitir: mürettebat tüketimi, morale, stok ve gün ilerlemesi', () => {
  const s = sim.createInitialState();
  const res = sim.endDay(s);
  assert.equal(res.ok, true);
  const ns = res.state;
  assert.equal(s.day, 1, 'girdi değişmemeli');
  assert.equal(ns.day, 2);
  assert.equal(ns.hoursLeft, 24);
  assert.equal(ns.resources.o2, 31.72); // 35 − 3.28
  assert.equal(ns.resources.water, 67.6); // 85 − 17.4
  assert.equal(ns.resources.food, 48.96); // 55 − 6.04
  assert.equal(ns.resources.energy, 80); // 60 + 30 güneş, taban depo 80'de doldu
  assert.equal(ns.morale, 64);
  assert.equal(ns.lastDay.day, 1);
  assert.equal(ns.lastDay.energyCoverage, 1);
  assert.equal(ns.phase, 'playing');
});

test('inşaat kuyruğu: aynı anda en fazla 2 inşaat ilerler, kısa işler aynı gün biter', () => {
  let s = sim.createInitialState();
  s = sim.place(s, 'corridor', 1, 0).state; // t=1, 2 saat
  s = sim.place(s, 'road', 0, 1).state; // t=2, koridor 1 saat ilerledi
  s = sim.place(s, 'sleep-quarters', 3, 3).state; // t=4, koridor ve yol bitti; uyku kuyrukta
  const c = byType(s, 'corridor');
  const o = byType(s, 'road');
  const q = byType(s, 'sleep-quarters');
  assert.equal(c.status, 'active');
  assert.equal(o.status, 'active');
  assert.equal(q.status, 'building');
  assert.equal(q.remainingHours, 24, 'üçüncü inşaat hemen ilerlememeli');
  assert.equal(s.hoursLeft, 20);

  const s2 = sim.advanceTime(s, 18);
  assert.equal(byType(s2, 'sleep-quarters').remainingHours, 6);
  assert.equal(s2.hoursLeft, 2);
  const ended = sim.endDay(s2).state; // kalan 2 saat de kuyruğu ilerletir
  assert.equal(byType(ended, 'sleep-quarters').status, 'building');
  assert.equal(byType(ended, 'sleep-quarters').remainingHours, 4);
  const s3 = sim.advanceTime(ended, 4);
  assert.equal(byType(s3, 'sleep-quarters').status, 'active');
});

test('depolama kapasitesi ve taşan üretim', () => {
  const s = stateWith([['road', 5, 8], ['battery', 6, 8]]);
  assert.equal(sim.storageCaps(s).energy, 200); // 80 + 120
  s.resources.energy = 190;
  const ns = sim.endDay(s).state;
  assert.equal(ns.resources.energy, 200); // 190 + 30 → 200'de kalır
  const liq = stateWith([['road', 8, 8], ['liquid-storage', 8, 9]]);
  assert.equal(sim.storageCaps(liq).water, 190); // 120 + 70
  const food = stateWith([['corridor', 5, 5], ['galley', 5, 4], ['cargo-storage', 4, 5]]);
  assert.equal(sim.storageCaps(food).food, 150); // 80 + 25 + 45
});

test('enerji açığı: kapsama düşer, üretim kısılır, puan düşer', () => {
  const s = stateWith([
    ['corridor', 5, 5], ['life-support', 5, 4], ['greenhouse', 5, 6], ['hygiene-exercise', 6, 5],
  ], { day: 3 });
  s.resources.energy = 0;
  const r = sim.computeDailyRates(s);
  assert.equal(r.consumption.energy, 40); // 22 + 14 + 4
  assert.equal(r.production.energy, 30);
  assert.equal(r.production.o2, 4);
  assert.equal(r.production.food, 6);
  const ns = sim.endDay(s).state;
  assert.equal(ns.resources.energy, 0);
  assert.equal(ns.lastDay.energyCoverage, 0.75);
  assert.equal(ns.lastDay.powerFactor, 0.75);
  assert.equal(ns.resources.o2, 34.72); // 35 + 4×0.75 − 3.28
  assert.equal(ns.resources.food, 53.46); // 55 + 6×0.75 − 6.04
  assert.equal(ns.lastDay.production.o2, 3);
  const sc = sim.computeScore(ns);
  assert.equal(sc.breakdown.energy, 11.3); // 15 × 0.75 = 11.25 → 11.3
});

test('görevler (yapı eylemleri): saat ve enerji harcar, günde 1 kez', () => {
  const s = stateWith([
    ['corridor', 4, 5], ['corridor', 5, 5], ['corridor', 6, 5],
    ['life-support', 5, 4], ['greenhouse', 5, 6],
    ['road', 10, 8], ['science-station', 10, 9],
  ], { day: 3 });
  s.resources.energy = 50;
  const gh = byType(s, 'greenhouse').uid;
  const sci = byType(s, 'science-station').uid;
  const ls = byType(s, 'life-support').uid;

  const h = sim.doMission(s, gh, 'harvest');
  assert.equal(h.ok, true);
  assert.equal(h.state.hoursLeft, 22);
  assert.equal(h.state.resources.energy, 46);
  assert.equal(h.state.resources.food, 57.5);
  assert.equal(byType(h.state, 'greenhouse').usesToday, 1);
  assert.match(sim.doMission(h.state, gh, 'harvest').error, /bugünkü görevini/);
  assert.match(sim.doMission(s, gh, 'science').error, /bu yapıda/);

  const sc = sim.doMission(s, sci, 'science');
  assert.equal(sc.ok, true);
  assert.equal(sc.state.resources.science, 3);
  assert.equal(sc.state.hoursLeft, 22);
  assert.equal(sc.state.resources.energy, 46);

  const ox = sim.doMission(s, ls, 'oxygen');
  assert.equal(ox.ok, true);
  assert.equal(ox.state.resources.o2, 36.5);
  assert.equal(ox.state.hoursLeft, 21);
  assert.equal(ox.state.resources.energy, 42);

  const noTime = sim.cloneState(s); noTime.hoursLeft = 1;
  assert.match(sim.doMission(noTime, gh, 'harvest').error, /yeterli saat/);
  const noEnergy = sim.cloneState(s); noEnergy.resources.energy = 0;
  assert.match(sim.doMission(noEnergy, gh, 'harvest').error, /Yeterli enerji/);
  const unconnected = sim.createInitialState(); unconnected.day = 3;
  unconnected.structures = [sim.makeStructure('greenhouse', 5, 6)];
  assert.match(sim.doMission(unconnected, unconnected.structures[0].uid, 'harvest').error, /bağlı değil/);
});

test('sökme, taşıma, yön ve depo sınırına göre kırpma', () => {
  let s = stateWith([['road', 5, 8], ['battery', 6, 8]]);
  s.resources.energy = 190;
  const bat = byType(s, 'battery').uid;
  assert.equal(sim.storageCaps(s).energy, 200);

  // Kapı kuralı: batarya (6,8) kapısını soldaki yola (5,8) çevirdi → rot 3 (−x)
  assert.equal(byType(s, 'battery').rot, 3);
  assert.deepEqual(sim.doorCell(6, 8, 3), [5, 8]);
  const rot = sim.rotate(s, bat);
  assert.equal(rot.ok, true);
  assert.equal(byType(rot.state, 'battery').rot, 0);
  assert.equal(rot.state.hoursLeft, 24); // yön süre almaz
  assert.equal(byType(s, 'battery').rot, 3);
  // kapı yoldan çevrilince batarya bağsız kalır, depo katkısı düşer
  assert.equal(sim.computeOperational(rot.state.structures).has(bat), false);
  assert.equal(sim.storageCaps(rot.state).energy, 80);

  const mv = sim.moveStructure(s, bat, 7, 8);
  assert.equal(mv.ok, true);
  assert.equal(mv.cost, 2);
  assert.equal(mv.state.hoursLeft, 22);
  assert.equal(byType(mv.state, 'battery').x, 7);
  assert.match(sim.moveStructure(s, bat, 5, 8).error, /Kare dolu/);
  const noTime = sim.cloneState(s); noTime.hoursLeft = 1;
  assert.match(sim.moveStructure(noTime, bat, 7, 8).error, /yeterli saat/);

  const dis = sim.dismantle(s, bat);
  assert.equal(dis.ok, true);
  assert.equal(dis.state.hoursLeft, 22);
  assert.equal(byType(dis.state, 'battery'), undefined);
  assert.equal(dis.state.resources.energy, 80); // batarya gidince kapasite 80'e düştü
  assert.equal(sim.storageCaps(dis.state).energy, 80);
});

test('kapı kuralı: yeni koridor konunca komşu kapı ona döner; sorun ikonları', () => {
  let s = sim.createInitialState();
  s = sim.place(s, 'sleep-quarters', 4, 4).state;
  assert.equal(byType(s, 'sleep-quarters').rot, 0); // komşu düğüm yok, varsayılan yön
  s = sim.place(s, 'corridor', 5, 4).state; // sağına koridor
  assert.equal(byType(s, 'sleep-quarters').rot, 1); // kapı +x'e (koridora) döndü
  // yol basınçlı modülü bağlamaz: kapı yola dönmez
  let t = sim.createInitialState();
  t = sim.place(t, 'sleep-quarters', 4, 4).state;
  t = sim.place(t, 'road', 4, 5).state;
  assert.equal(byType(t, 'sleep-quarters').rot, 0);
  assert.equal(sim.connectorFits('sleep-quarters', 'road'), false);

  // sorun ikonları: bağsız yapı ve %20 altına düşen kaynağın üreticisi
  const u = stateWith([['corridor', 5, 5], ['life-support', 5, 4], ['greenhouse', 9, 9]], { day: 3 });
  u.resources.o2 = 5; // 5/60 < %20
  const flags = sim.problemFlags(u.structures, u.resources, sim.storageCaps(u));
  assert.deepEqual(flags.get(byType(u, 'life-support').uid), ['o2']);
  assert.deepEqual(flags.get(byType(u, 'greenhouse').uid), ['bağsız']);
});

test('olaylar: geri sayımlı ön uyarılar', () => {
  assert.deepEqual(sim.eventWarnings(3), []);
  assert.deepEqual(sim.eventWarnings(4), [{ id: 'solarStorm', name: 'Güneş patlaması', active: false, daysLeft: 2 }]);
  assert.deepEqual(sim.eventWarnings(5).map((w) => `${w.id}:${w.daysLeft}:${w.active}`), ['solarStorm:1:false', 'longNight:2:false']);
  assert.deepEqual(sim.eventWarnings(6).map((w) => `${w.id}:${w.daysLeft}:${w.active}`), ['longNight:1:false', 'solarStorm:0:true']);
  const d7 = sim.eventWarnings(7);
  assert.equal(d7.length, 1);
  assert.equal(d7[0].id, 'longNight');
  assert.equal(d7[0].active, true);
  assert.equal(d7[0].dayOfEvent, 1);
  assert.equal(d7[0].duration, 2);
  assert.equal(sim.eventWarnings(8)[0].dayOfEvent, 2);
  assert.deepEqual(sim.eventWarnings(9), []);
});

test('ikmal gecikmesi: 4. günden itibaren uyarı, 7. gün varış (K-031)', () => {
  assert.equal(sim.resupplyWarning(3), null);
  assert.deepEqual(sim.resupplyWarning(4), { plannedDay: 5, arrivalDay: 7, delayDays: 2, daysLeft: 3, arrived: false });
  assert.equal(sim.resupplyWarning(5).daysLeft, 2); // planlanan gün geçti, gemi hâlâ gelmedi
  assert.equal(sim.resupplyWarning(6).daysLeft, 1);
  assert.deepEqual(sim.resupplyWarning(7), { plannedDay: 5, arrivalDay: 7, delayDays: 2, daysLeft: 0, arrived: true });
  assert.equal(sim.resupplyWarning(8), null);
});

test('olay etkileri: güneş patlaması (sığınak) ve uzun gece (güneş 0)', () => {
  const noShelter = stateWith([['corridor', 5, 5], ['life-support', 5, 4]], { day: 6 });
  let r = sim.computeDailyRates(noShelter, 6);
  assert.equal(r.multipliers.stormHit, true);
  assert.equal(r.production.o2, 3); // 4 × 0.75
  assert.equal(r.moraleDelta, -21); // −3 −3 (uyku/hijyen yok) −15 (sığınak yok)

  const withShelter = stateWith([
    ['corridor', 5, 5], ['life-support', 5, 4], ['road', 9, 8], ['radiation-shelter', 10, 8],
  ], { day: 6 });
  r = sim.computeDailyRates(withShelter, 6);
  assert.equal(r.multipliers.stormHit, false);
  assert.equal(r.production.o2, 4);
  assert.equal(r.moraleDelta, -6);

  const night = stateWith([['road', 5, 8], ['reactor', 5, 9]], { day: 6 });
  const day6 = sim.computeDailyRates(night, 6);
  const day7 = sim.computeDailyRates(night, 7);
  const day8 = sim.computeDailyRates(night, 8);
  assert.equal(day6.multipliers.solar, 30);
  assert.equal(day7.multipliers.solar, 0);
  assert.equal(day8.multipliers.solar, 0);
  assert.equal(day6.production.energy, 135); // güneş 30 + reaktör 140×0.75 (sığınak yok)
  assert.equal(day7.production.energy, 140); // uzun gece: sadece reaktör
});

test('oyun sonu: kaynak sıfırlanınca erken bitiş', () => {
  const s = sim.createInitialState();
  s.resources.food = 1;
  const res = sim.endDay(s);
  assert.equal(res.ok, true);
  assert.equal(res.state.phase, 'ended');
  assert.equal(res.state.ending.win, false);
  assert.equal(res.state.ending.reason, 'depleted');
  assert.equal(res.state.ending.resource, 'food');
  assert.equal(res.state.ending.day, 1);
  assert.equal(res.report.ending.reason, 'depleted');
  assert.match(sim.endDay(res.state).error, /Oyun bitti/);
});

test('bölge çarpanları: güneş, su ve ısı', () => {
  const solar = (region) => sim.computeDailyRates(stateWith([], { region })).production.energy;
  assert.equal(solar('slater-plain'), 30);
  assert.equal(solar('malapert-massif'), 39);
  approx(solar('nobile-rim-1'), 34.5);
  approx(solar('peak-near-cabeus-b'), 21);

  const ls = (region, extra = []) => sim.computeDailyRates(stateWith([['corridor', 5, 5], ['life-support', 5, 4], ...extra], { region })).consumption.energy;
  approx(ls('slater-plain'), 22);
  approx(ls('malapert-massif'), 19.8); // ısı 0.9
  approx(ls('peak-near-cabeus-b'), 26.4); // ısı 1.2
  // soğutma fazla ısının yarısını keser: (22 + 3 soğutma) × 1.1 = 27.5
  approx(ls('peak-near-cabeus-b', [['road', 9, 8], ['cooling', 10, 8]]), 27.5);

  const water = (region) => sim.computeDailyRates(stateWith([['road', 5, 8], ['water-refinery', 4, 8]], { region })).production.water;
  approx(water('slater-plain'), 22);
  approx(water('peak-near-cabeus-b'), 30.8); // 22 × 1.4
});

test('yerleştirme önizlemesi: önce → sonra etkisi', () => {
  const s = stateWith([['corridor', 5, 5], ['life-support', 5, 4]], { day: 3 });
  const p = sim.previewPlacement(s, 'greenhouse', 5, 6);
  assert.equal(p.can.ok, true);
  assert.equal(p.connected, true);
  assert.equal(p.delta.food, 6);
  assert.equal(p.delta.net.food, 6);
  assert.ok(p.delta.score > 0);
  assert.ok(p.after.score > p.before.score);

  const bad = sim.previewPlacement(s, 'greenhouse', 5, 4);
  assert.equal(bad.can.ok, false);
  assert.equal(bad.connected, false);
  assert.equal(bad.delta.net.food, 0);

  const loose = sim.previewPlacement(s, 'greenhouse', 10, 10);
  assert.equal(loose.can.ok, true);
  assert.equal(loose.connected, false, 'bağsız yapı önizlemede çalışmaz');
  assert.equal(loose.delta.net.food, 0);
});

test('kaydet / devam et: durum metne dönüşür ve aynen geri gelir', () => {
  let s = sim.createInitialState('nobile-rim-1');
  s = sim.place(s, 'corridor', 5, 5).state;
  s = sim.endDay(s).state;
  const text = sim.serializeState(s);
  const back = sim.deserializeState(text);
  assert.deepEqual(back, s);
  assert.equal(sim.deserializeState('bozuk veri'), null);
  assert.equal(sim.deserializeState('{}'), null);
});

test('gün sonu önerisi: kalan saat ya da kaynaklar hazır olunca', () => {
  const s = sim.createInitialState();
  assert.equal(sim.shouldAskEndDay(s).show, false);
  const late = sim.advanceTime(s, 22);
  const q = sim.shouldAskEndDay(late);
  assert.equal(q.show, true);
  assert.match(q.text, /Kalan 2 saat/);

  const ready = stateWith([
    ['corridor', 5, 5], ['life-support', 5, 4], ['water-recovery', 4, 5], ['greenhouse', 5, 6],
  ], { day: 3 });
  ready.hoursLeft = 18;
  const a = sim.shouldAskEndDay(ready);
  assert.equal(a.reasons.supplyReady, true);
  assert.equal(a.reasons.queueEmpty, true);
  assert.equal(a.show, true);
});
