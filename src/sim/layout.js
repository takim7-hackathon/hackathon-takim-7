import {
  STRUCTURES, GAME, HABITAT_TYPES, PRESSURIZED_CONNECTORS, DISTANCE_SENSITIVE, MIN_DISTANCE,
  ADJACENCY, ADJACENCY_STEP, EFFICIENCY_MIN, EFFICIENCY_MAX, SIZE_HOURS, DOOR_DIRS, LOW_RESOURCE_RATIO,
} from './balance.js';
import { maxCount } from './state.js';
import { clamp } from './util.js';

export const cellKey = (x, z) => `${x},${z}`;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z);

const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function neighborCells(x, z) {
  return DIRECTIONS.map(([dx, dz]) => [x + dx, z + dz]);
}

export function isConnector(type) {
  return Boolean(STRUCTURES[type]?.connector);
}

export function activeMap(structures) {
  const map = new Map();
  for (const s of structures) {
    if (s.status === 'active') map.set(cellKey(s.x, s.z), s);
  }
  return map;
}

// Kapı karesi: yapının yönüne (rot) göre kapısının baktığı komşu kare.
export function doorCell(x, z, rot = 0) {
  const [dx, dz] = DOOR_DIRS[((rot % 4) + 4) % 4];
  return [x + dx, z + dz];
}

// Bu tür yapı için bu komşu bağlantı düğümü uygun mu? (basınçlı modül → basınçlı düğüm)
export function connectorFits(type, neighborType) {
  if (!isConnector(neighborType)) return false;
  return HABITAT_TYPES.has(type) ? PRESSURIZED_CONNECTORS.has(neighborType) : true;
}

// Yerleştirirken kapıyı kendiliğinden uygun bir düğüme çevir (inşaattaki düğümler de sayılır).
// Uygun düğüm yoksa varsayılan yön döner; oyuncu sonra süresiz döndürebilir.
export function autoRotation(structures, type, x, z, fallback = 0) {
  if (isConnector(type)) return fallback;
  const byCell = new Map(structures.map((s) => [cellKey(s.x, s.z), s]));
  for (let i = 0; i < 4; i++) {
    const rot = (fallback + i) % 4;
    const [cx, cz] = doorCell(x, z, rot);
    const n = byCell.get(cellKey(cx, cz));
    if (n && connectorFits(type, n.type)) return rot;
  }
  return fallback;
}

// Kapıları hizala: kapısı uygun bir düğüme bakmayan yapıyı, komşusunda uygun düğüm varsa ona çevirir
// (yeni koridor/yol konunca kapı ona döner). Kapısı zaten uygun düğüme bakan yapıya dokunmaz,
// böylece oyuncunun seçtiği yön korunur. Girdi dizisini değiştirir ve geri döndürür.
export function orientDoors(structures) {
  const byCell = new Map(structures.map((s) => [cellKey(s.x, s.z), s]));
  for (const s of structures) {
    if (isConnector(s.type)) continue;
    const [cx, cz] = doorCell(s.x, s.z, s.rot || 0);
    const n = byCell.get(cellKey(cx, cz));
    if (n && connectorFits(s.type, n.type)) continue;
    s.rot = autoRotation(structures, s.type, s.x, s.z, s.rot || 0);
  }
  return structures;
}

// Bağlan ya da çalışma: koridor/hava kilidi/merkez yapı basınçlı modülleri bağlar;
// dış yapılar (güç, lojistik, sanayi, koruma) yol, elektrik rölesi ya da menzil genişleticiyle bağlanır.
// Bağlantı düğümü yapının KAPI karesinde olmalıdır (kapı kuralı). Düğümlerin kendisi çalışır sayılır.
export function computeOperational(structures) {
  const active = activeMap(structures);
  const operational = new Set();
  for (const s of structures) {
    if (s.status !== 'active') continue;
    const spec = STRUCTURES[s.type];
    if (!spec) continue;
    if (spec.connector) {
      operational.add(s.uid);
      continue;
    }
    const [dx, dz] = doorCell(s.x, s.z, s.rot || 0);
    const n = active.get(cellKey(dx, dz));
    if (n && connectorFits(s.type, n.type)) operational.add(s.uid);
  }
  return operational;
}

// Sorunlu yapılar (kit §6): bağsız yapı ve deposu %20'nin altına düşen kaynağın üreticileri/depoları.
// Dönen harita: uid → ['bağsız' | 'o2' | 'water' | 'food' | 'energy', ...]
export function problemFlags(structures, resources, caps) {
  const operational = computeOperational(structures);
  const low = new Set();
  for (const key of ['o2', 'water', 'food', 'energy']) {
    if (caps[key] > 0 && resources[key] / caps[key] < LOW_RESOURCE_RATIO) low.add(key);
  }
  const flags = new Map();
  for (const s of structures) {
    if (s.status !== 'active') continue;
    const spec = STRUCTURES[s.type];
    const list = [];
    if (!operational.has(s.uid)) list.push('bağsız');
    for (const key of low) {
      if ((spec.outputs && key in spec.outputs) || (spec.storage && key in spec.storage)) list.push(key);
    }
    if (list.length) flags.set(s.uid, list);
  }
  return flags;
}

const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const ADJ_EFFECT = new Map(ADJACENCY.map((e) => [pairKey(e.a, e.b), e.effect]));

export function adjacencyEffect(a, b) {
  return ADJ_EFFECT.get(pairKey(a, b)) || 0;
}

// Verim = 1 + 0.2 × (olumlu komşu − olumsuz komşu); yalnızca çalışan komşular sayılır.
// Dönen harita yalnızca çalışan (operational) yapılar için değer taşır.
export function computeEfficiencies(structures) {
  const operational = computeOperational(structures);
  const active = activeMap(structures);
  const efficiency = new Map();
  for (const s of structures) {
    if (!operational.has(s.uid)) continue;
    let score = 0;
    for (const [nx, nz] of neighborCells(s.x, s.z)) {
      const n = active.get(cellKey(nx, nz));
      if (!n || !operational.has(n.uid)) continue;
      score += adjacencyEffect(s.type, n.type);
    }
    efficiency.set(s.uid, clamp(1 + ADJACENCY_STEP * score, EFFICIENCY_MIN, EFFICIENCY_MAX));
  }
  return { operational, efficiency };
}

function distanceError(type, otherType) {
  const pair = (DISTANCE_SENSITIVE.has(type) && HABITAT_TYPES.has(otherType))
    || (HABITAT_TYPES.has(type) && DISTANCE_SENSITIVE.has(otherType));
  return pair;
}

// Yerleştirme kuralı (Faz 4: ızgara, açılma günü, adet sınırı, kapasite, saat, mesafe).
// Bağlantı burada aranmaz: bağsız modül yerleştirilebilir ama çalışmaz (gri kalır).
export function canPlace(state, type, x, z) {
  const spec = STRUCTURES[type];
  if (!spec) return { ok: false, reason: 'Bilinmeyen yapı.' };
  if (state.phase !== 'playing') return { ok: false, reason: 'Oyun bitti.' };
  if (!Number.isInteger(x) || !Number.isInteger(z) || x < 0 || z < 0 || x >= GAME.grid.cols || z >= GAME.grid.rows) {
    return { ok: false, reason: 'Izgara dışında.' };
  }
  if (state.structures.some((s) => s.x === x && s.z === z)) {
    return { ok: false, reason: 'Kare dolu.' };
  }
  if (state.day < spec.unlockDay) {
    return { ok: false, reason: `${spec.unlockDay}. günde açılıyor.` };
  }
  const limit = maxCount(type, state.crew);
  if (state.structures.filter((s) => s.type === type).length >= limit) {
    return { ok: false, reason: `Adet sınırı dolu (en fazla ${limit === Infinity ? 'sınırsız' : limit}).` };
  }
  // İnşaat kuyruğu: yapı kuyruğa girer; aynı anda en fazla 2 inşaat ilerler, sıradakiler bekler.
  for (const s of state.structures) {
    if (distanceError(type, s.type) && manhattan({ x, z }, s) < MIN_DISTANCE) {
      return { ok: false, reason: `Reaktör ve iniş alanı yaşam alanından en az ${MIN_DISTANCE} kare uzakta olmalı.` };
    }
  }
  const cost = SIZE_HOURS[spec.size];
  if (state.hoursLeft < cost) {
    return { ok: false, reason: `Bugün yeterli saat yok (gereken ${cost} saat).` };
  }
  return { ok: true, cost };
}

export function sizeHours(type) {
  const spec = STRUCTURES[type];
  return spec ? SIZE_HOURS[spec.size] : 0;
}

// Taşıma: hedef kare boş olmalı, mesafe kuralı kendisi hariç yeniden denetlenir; süre = boyut saat ücreti.
export function canMove(state, uid, x, z) {
  const s = state.structures.find((it) => it.uid === uid);
  if (!s) return { ok: false, reason: 'Yapı bulunamadı.' };
  if (state.phase !== 'playing') return { ok: false, reason: 'Oyun bitti.' };
  if (!Number.isInteger(x) || !Number.isInteger(z) || x < 0 || z < 0 || x >= GAME.grid.cols || z >= GAME.grid.rows) {
    return { ok: false, reason: 'Izgara dışında.' };
  }
  if (state.structures.some((it) => it.uid !== uid && it.x === x && it.z === z)) {
    return { ok: false, reason: 'Kare dolu.' };
  }
  for (const other of state.structures) {
    if (other.uid === uid) continue;
    if (distanceError(s.type, other.type) && manhattan({ x, z }, other) < MIN_DISTANCE) {
      return { ok: false, reason: `Reaktör ve iniş alanı yaşam alanından en az ${MIN_DISTANCE} kare uzakta olmalı.` };
    }
  }
  const cost = sizeHours(s.type);
  if (state.hoursLeft < cost) {
    return { ok: false, reason: `Bugün yeterli saat yok (gereken ${cost} saat).` };
  }
  return { ok: true, cost };
}
