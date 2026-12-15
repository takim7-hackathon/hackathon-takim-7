import { STRUCTURES } from './balance.js';
import { cloneState, makeStructure } from './state.js';
import {
  canPlace, computeOperational, autoRotation, orientDoors,
} from './layout.js';
import { computeDailyRates } from './rates.js';
import { computeScore } from './score.js';
import { round2 } from './util.js';

function summary(state) {
  const rates = computeDailyRates(state);
  return {
    production: rates.production,
    consumption: rates.consumption,
    net: rates.net,
    supplyRatio: rates.supplyRatio,
    moraleDelta: rates.moraleDelta,
    score: computeScore(state).total,
  };
}

// Yerleştirme önizlemesi (Faz 5 arayüzü için): "önce → sonra" etkisi.
// Yapı yerleştirilebilir mi (yeşil/kırmızı), bağlanır mı ve günlük net akışlar nasıl değişir?
// Yeni yapı, tamamlanmış ve bağlanmış varsayılarak hesaba katılır (inşaat süresi önizlemede yok).
export function previewPlacement(state, type, x, z) {
  const can = canPlace(state, type, x, z);
  const before = summary(state);
  if (!can.ok || !STRUCTURES[type]) {
    return { can, connected: false, before, after: before, delta: zeroDelta() };
  }
  const tmp = cloneState(state);
  tmp.structures.push(makeStructure(type, x, z, {
    uid: 'preview', status: 'active', rot: autoRotation(tmp.structures, type, x, z),
  }));
  orientDoors(tmp.structures);
  const connected = computeOperational(tmp.structures).has('preview');
  const after = summary(tmp);
  const delta = {
    net: {},
    o2: round2(after.net.o2 - before.net.o2),
    water: round2(after.net.water - before.net.water),
    food: round2(after.net.food - before.net.food),
    energy: round2(after.net.energy - before.net.energy),
    science: round2(after.net.science - before.net.science),
    moraleDelta: round2(after.moraleDelta - before.moraleDelta),
    score: round2(after.score - before.score),
  };
  for (const key of Object.keys(after.net)) delta.net[key] = round2(after.net[key] - before.net[key]);
  return { can, connected, before, after, delta };
}

function zeroDelta() {
  return { net: { o2: 0, water: 0, food: 0, energy: 0, science: 0 }, o2: 0, water: 0, food: 0, energy: 0, science: 0, moraleDelta: 0, score: 0 };
}
