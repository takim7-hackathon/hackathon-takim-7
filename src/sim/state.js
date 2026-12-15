import { GAME, START, REGIONS, DEFAULT_REGION, STRUCTURES } from './balance.js';

// Yeni oyun durumu. Saf veri: three.js, DOM ya da tarayıcı API'si yok.
export function createInitialState(regionId = DEFAULT_REGION) {
  const region = REGIONS[regionId] ? regionId : DEFAULT_REGION;
  return {
    version: 1,
    day: 1,
    hoursLeft: GAME.dayHours,
    phase: 'playing', // 'playing' | 'ended'
    ending: null,
    regionId: region,
    crew: GAME.crew,
    morale: START.morale,
    resources: {
      o2: START.o2,
      water: START.water,
      food: START.food,
      energy: START.energy,
      science: START.science,
    },
    // { uid, type, x, z, rot, status: 'building' | 'active', remainingHours, usesToday }
    structures: [],
    nextUid: 1,
    resupplyReceivedKg: 0,
    resupply: null,
    lastDay: null,
  };
}

export function cloneState(state) {
  return structuredClone(state);
}

// Adet sınırı: sayı, Infinity ya da 'crew' (mürettebat sayısı)
export function maxCount(type, crew = GAME.crew) {
  const spec = STRUCTURES[type];
  if (!spec) return 0;
  if (spec.max === 'crew') return crew;
  return spec.max;
}

// Kaydet / devam et (Faz 4): saf metin dönüşümü; tarayıcı deposuna yazma işini arayüz katmanı yapar.
export function serializeState(state) {
  return JSON.stringify(state);
}

export function deserializeState(text) {
  try {
    const data = typeof text === 'string' ? JSON.parse(text) : text;
    if (!data || data.version !== 1 || typeof data.day !== 'number' || !data.resources || !Array.isArray(data.structures)) return null;
    return data;
  } catch {
    return null;
  }
}

// Bir yapının durum kopyasını (test ve araçlar için)
export function makeStructure(type, x, z, { uid, rot = 0, status = 'active', remainingHours = 0 } = {}) {
  const spec = STRUCTURES[type];
  if (!spec) throw new Error(`Bilinmeyen yapı: ${type}`);
  return {
    uid: uid ?? `${type}-${x}-${z}`,
    type, x, z, rot, status,
    remainingHours: status === 'building' ? (remainingHours || spec.buildHours) : 0,
    usesToday: 0,
  };
}
