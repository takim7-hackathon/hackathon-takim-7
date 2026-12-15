import { GAME, STRUCTURES, MISSIONS, RESUPPLY } from './balance.js';
import { cloneState } from './state.js';
import {
  canPlace, canMove, sizeHours, computeOperational, autoRotation, orientDoors,
} from './layout.js';
import { computeDailyRates, storageCaps, activeEventIds } from './rates.js';
import { computeScore } from './score.js';
import { clamp, round1, round2 } from './util.js';

const fail = (state, error) => ({ ok: false, error, state });

// Bir saatlik adım: kuyruktaki ilk en fazla 2 inşaat 1 saat ilerler; biten çalışır, sıradaki onun yerini alır.
function hourTick(state) {
  let running = 0;
  for (const s of state.structures) {
    if (s.status !== 'building') continue;
    if (running >= GAME.maxConcurrentBuilds) break;
    running += 1;
    s.remainingHours = round2(s.remainingHours - 1);
    if (s.remainingHours <= 0) {
      s.status = 'active';
      s.remainingHours = 0;
      s.usesToday = 0;
      s.builtDay = state.day;
    }
  }
}

// Zamanı ilerlet (durum kopyası üzerinde): saatten düşer, inşaat kuyruğunu ilerletir, bitenleri çalıştırır.
function passTime(state, hours) {
  const spent = Math.min(hours, state.hoursLeft);
  if (spent <= 0) return;
  const whole = Math.floor(spent + 1e-9);
  for (let h = 0; h < whole; h++) hourTick(state);
  state.hoursLeft = round2(state.hoursLeft - spent);
}

export function advanceTime(state, hours) {
  const next = cloneState(state);
  passTime(next, hours);
  return next;
}

// İnşaatı başlat: seçilen kareye koyar, saat ücretini düşer, kuyruğa ekler (inşaat halinde yer kaplar, çalışmaz).
// Yön verilmezse kapı kendiliğinden komşu uygun bağlantı düğümüne çevrilir (kapı kuralı).
export function place(state, type, x, z, rot) {
  const check = canPlace(state, type, x, z);
  if (!check.ok) return fail(state, check.reason);
  const finalRot = rot === undefined ? autoRotation(state.structures, type, x, z) : rot;
  const next = cloneState(state);
  passTime(next, check.cost);
  const spec = STRUCTURES[type];
  const uid = `s${next.nextUid++}`;
  next.structures.push({
    uid, type, x, z, rot: ((finalRot % 4) + 4) % 4,
    status: 'building', remainingHours: spec.buildHours, usesToday: 0,
  });
  orientDoors(next.structures); // yeni düğüm konduysa komşu kapılar ona döner
  return { ok: true, state: next, uid, cost: check.cost };
}

function clampResourcesToCaps(state) {
  const caps = storageCaps(state);
  for (const key of ['o2', 'water', 'food', 'energy']) {
    state.resources[key] = round2(Math.min(state.resources[key], caps[key]));
  }
}

// Sökme: boyut saat ücreti kadar gün saatinden düşer, yapı kaldırılır.
export function dismantle(state, uid) {
  const s = state.structures.find((it) => it.uid === uid);
  if (!s) return fail(state, 'Yapı bulunamadı.');
  if (state.phase !== 'playing') return fail(state, 'Oyun bitti.');
  const cost = sizeHours(s.type);
  if (state.hoursLeft < cost) return fail(state, `Bugün yeterli saat yok (gereken ${cost} saat).`);
  const next = cloneState(state);
  passTime(next, cost);
  next.structures = orientDoors(next.structures.filter((it) => it.uid !== uid));
  clampResourcesToCaps(next);
  return { ok: true, state: next, cost };
}

// Taşıma: hedef kareye taşır; boyut saat ücreti kadar süre alır, inşaat ilerlemesi korunur.
export function moveStructure(state, uid, x, z, rot) {
  const check = canMove(state, uid, x, z);
  if (!check.ok) return fail(state, check.reason);
  const next = cloneState(state);
  passTime(next, check.cost);
  const s = next.structures.find((it) => it.uid === uid);
  s.x = x;
  s.z = z;
  const others = next.structures.filter((it) => it.uid !== uid);
  const finalRot = rot === undefined ? autoRotation(others, s.type, x, z, s.rot || 0) : rot;
  s.rot = ((finalRot % 4) + 4) % 4;
  orientDoors(next.structures);
  return { ok: true, state: next, cost: check.cost };
}

// Yön: 90° döner, süre almaz.
export function rotate(state, uid) {
  const s = state.structures.find((it) => it.uid === uid);
  if (!s) return fail(state, 'Yapı bulunamadı.');
  const next = cloneState(state);
  next.structures.find((it) => it.uid === uid).rot = (s.rot + 1) % 4;
  return { ok: true, state: next };
}

// Görev (K-019 · B): çalışan ve bağlı yapıda eylem; saat ve enerji harcar, her yapı günde 1 kez.
export function doMission(state, uid, missionId) {
  const mission = MISSIONS[missionId];
  if (!mission) return fail(state, 'Bilinmeyen görev.');
  if (state.phase !== 'playing') return fail(state, 'Oyun bitti.');
  const s = state.structures.find((it) => it.uid === uid);
  if (!s || s.status !== 'active') return fail(state, 'Yapı henüz çalışmıyor.');
  if (s.type !== mission.structure) return fail(state, 'Bu görev bu yapıda yapılamaz.');
  if (!computeOperational(state.structures).has(uid)) return fail(state, 'Yapı bağlı değil, çalışmıyor.');
  if ((s.usesToday || 0) >= 1) return fail(state, 'Bu yapı bugünkü görevini yaptı.');
  if (state.hoursLeft < mission.hours) return fail(state, `Bugün yeterli saat yok (gereken ${mission.hours} saat).`);
  if (state.resources.energy < mission.energy) return fail(state, `Yeterli enerji yok (gereken ${mission.energy} kWh).`);

  const next = cloneState(state);
  passTime(next, mission.hours);
  next.resources.energy = round2(next.resources.energy - mission.energy);
  const caps = storageCaps(next);
  const gains = {};
  for (const [key, amount] of Object.entries(mission.gain)) {
    if (key === 'science') {
      next.resources.science = round2(next.resources.science + amount);
      gains.science = amount;
    } else {
      const before = next.resources[key];
      const after = round2(Math.min(caps[key], before + amount));
      next.resources[key] = after;
      gains[key] = round2(after - before);
    }
  }
  next.structures.find((it) => it.uid === uid).usesToday = 1;
  return { ok: true, state: next, gains };
}

// Günü bitir: kalan saatleri geçirir (inşaat ilerler), günlük dengeyi uygular, olayları ve morali işler.
export function endDay(state) {
  if (state.phase !== 'playing') return fail(state, 'Oyun bitti.');
  const next = cloneState(state);
  passTime(next, next.hoursLeft); // kalan saatler de inşaat kuyruğunu ilerletir
  const day = next.day;
  const rates = computeDailyRates(next, day);
  const caps = storageCaps(next);

  // Enerji dengesi: önce üretim + depo; yetmezse karşılanma oranı düşer ve o gün üretim kısılır
  let coverage;
  const netE = rates.production.energy - rates.consumption.energy;
  const stockE = next.resources.energy;
  if (netE >= 0) {
    next.resources.energy = round2(Math.min(caps.energy, stockE + netE));
    coverage = 1;
  } else if (stockE >= -netE) {
    next.resources.energy = round2(stockE + netE);
    coverage = 1;
  } else {
    next.resources.energy = 0;
    coverage = rates.consumption.energy > 0
      ? clamp((rates.production.energy + stockE) / rates.consumption.energy, 0, 1)
      : 1;
  }
  const powerFactor = rates.consumption.energy > 0 ? clamp(coverage, 0, 1) : 1;

  const effectiveProd = {
    o2: round2(rates.production.o2 * powerFactor),
    water: round2(rates.production.water * powerFactor),
    food: round2(rates.production.food * powerFactor),
    energy: rates.production.energy,
    science: round2(rates.production.science * powerFactor),
  };

  const flows = {};
  const depleted = [];
  for (const key of ['o2', 'water', 'food']) {
    const raw = next.resources[key] + effectiveProd[key] - rates.consumption[key];
    next.resources[key] = round2(clamp(raw, 0, caps[key]));
    flows[key] = {
      production: effectiveProd[key],
      consumption: rates.consumption[key],
      net: round2(effectiveProd[key] - rates.consumption[key]),
      stock: next.resources[key],
      cap: caps[key],
    };
    if (next.resources[key] <= 0) depleted.push(key);
  }
  next.resources.science = round2(next.resources.science + effectiveProd.science);
  next.morale = round1(clamp(next.morale + rates.moraleDelta, 0, 100));
  next.hoursLeft = 0;

  next.lastDay = {
    day,
    production: effectiveProd,
    consumption: rates.consumption,
    net: {
      o2: flows.o2.net, water: flows.water.net, food: flows.food.net,
      energy: round2(rates.production.energy - rates.consumption.energy),
      science: effectiveProd.science,
    },
    flows,
    energyCoverage: round2(coverage),
    powerFactor: round2(powerFactor),
    energyStock: next.resources.energy,
    moraleDelta: rates.moraleDelta,
    events: activeEventIds(day),
    solar: rates.multipliers.solar,
  };

  const report = { day, lastDay: next.lastDay, resources: { ...next.resources }, morale: next.morale };

  if (depleted.length > 0) {
    const sc = computeScore(next);
    next.phase = 'ended';
    next.ending = { win: false, reason: 'depleted', resource: depleted[0], day, score: sc.total, breakdown: sc.breakdown };
    return { ok: true, state: next, report: { ...report, ending: next.ending } };
  }
  if (day >= GAME.totalDays) {
    const sc = computeScore(next);
    next.phase = 'ended';
    next.ending = { win: sc.total >= GAME.targetScore, reason: 'final', day, score: sc.total, breakdown: sc.breakdown };
    return { ok: true, state: next, report: { ...report, ending: next.ending } };
  }

  // Yeni gün
  next.day = day + 1;
  next.hoursLeft = GAME.dayHours;
  for (const s of next.structures) s.usesToday = 0;

  // İkmal (K-031): gecikmeli varış gününün başında (RESUPPLY.day) iniş alanı çalışıyorsa gelir; depoya sığan kadar eklenir
  if (next.day === RESUPPLY.day) {
    const op = computeOperational(next.structures);
    const padActive = next.structures.some((s) => s.type === 'landing-pad' && op.has(s.uid));
    if (padActive) {
      const newCaps = storageCaps(next, op);
      const added = {};
      for (const key of ['o2', 'water', 'food']) {
        const before = next.resources[key];
        const after = round2(Math.min(newCaps[key], before + RESUPPLY[key]));
        next.resources[key] = after;
        added[key] = round2(after - before);
        next.resupplyReceivedKg = round2(next.resupplyReceivedKg + added[key]);
      }
      next.resupply = { day: next.day, added };
      report.resupply = next.resupply;
    } else {
      next.resupply = { day: next.day, added: null };
    }
  }
  return { ok: true, state: next, report };
}
