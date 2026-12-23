import {
  STRUCTURES, GAME, MISSIONS, HABITAT_TYPES, PRESSURIZED_CONNECTORS,
} from './balance.js';
import {
  canPlace, cellKey, neighborCells, connectorFits, isConnector, computeOperational, sizeHours, manhattan, adjacencyEffect,
} from './layout.js';

// Görev rehberi (K-060): "şimdi ne yapmalıyım, nereye koymalıyım?" sorusunun cevabı.
// Yalnız öneri üretir; kural, sayı ve puan değiştirmez. Durum saklamaz: her adım oyun durumundan
// türetilir, bu yüzden oyuncu rehberden sapsa da rehber kaldığı yerden devam eder.
// Sıra ve yerleşim testle doğrulanır (tests/guide.test.js: rehberi izleyen kazanır).
export const GUIDE_PLAN = [
  // [yapı, x, z] · satır z=4 koridor hattı (yaşam), sütun x=7 yol hattı (güç, lojistik, sanayi);
  // ikisini (6,4)'teki hava kilidi birleştirir: bir ucu koridora, öteki ucu yola bakar.
  ['reactor', 8, 7],
  ['road', 7, 7],
  ['corridor', 3, 4],
  ['life-support', 3, 5],
  ['corridor', 4, 4],
  ['corridor', 5, 4],
  ['water-recovery', 5, 5],
  ['sleep-quarters', 3, 3],
  ['airlock', 6, 4],
  ['radiation-shelter', 4, 5],
  ['greenhouse', 5, 3],
  ['road', 7, 6],
  ['road', 7, 5],
  ['road', 7, 4],
  ['road', 7, 8],
  ['rover-garage', 8, 5],
  ['water-refinery', 8, 8],
  ['landing-pad', 6, 8],
  ['galley', 4, 3],
  ['central-hub', 2, 4],
  ['hygiene-exercise', 2, 5],
  ['science-station', 6, 5],
  ['medbay', 2, 3],
  ['power-relay', 7, 9],
  ['range-extender', 7, 10],
  ['battery', 8, 6],
  ['vehicle-park', 8, 4],
  ['cargo-storage', 6, 9],
  ['liquid-storage', 8, 9],
  ['cooling', 6, 7],
];

const PLAN_COUNT = {};
for (const [t] of GUIDE_PLAN) PLAN_COUNT[t] = (PLAN_COUNT[t] || 0) + 1;

// Kuyrukta bu kadar saatten çok iş kalacaksa yeni inşaat önerilmez: yarın açılacak önemli yapılar
// (sığınak, su) uzun kuyruğun sonunda beklemesin.
export const GUIDE_LIMITS = { carryHours: 24 };

// Bugün bitmeyip yarına kalacak inşaat saati
export function carryOver(state) {
  const left = state.structures.filter((s) => s.status === 'building').reduce((sum, s) => sum + s.remainingHours, 0);
  return left - state.hoursLeft * GAME.maxConcurrentBuilds;
}

function hasFittingNode(byCell, type, x, z) {
  return neighborCells(x, z).some(([nx, nz]) => {
    const n = byCell.get(cellKey(nx, nz));
    return n && connectorFits(type, n.type);
  });
}

const mapOf = (state) => new Map(state.structures.map((s) => [cellKey(s.x, s.z), s]));

// Oyuncu şimdiye kadar rehberin yerleşimini mi izledi?
function onPlan(state) {
  return state.structures.every((s) => GUIDE_PLAN.some(([t, x, z]) => t === s.type && x === s.x && z === s.z));
}

const isPlanned = (type, x, z) => GUIDE_PLAN.some(([t, px, pz]) => t === type && px === x && pz === z);
const pressurized = (type) => PRESSURIZED_CONNECTORS.has(type);
const distTo = (list, c) => list.reduce((d, s) => Math.min(d, manhattan(s, c)), Infinity);

// Bu iki düğüm aynı hatta mı? Koridor hattı ile yol hattını yalnız hava kilidi birleştirir.
export function nodesJoin(a, b) {
  if (!isConnector(a) || !isConnector(b)) return false;
  if (pressurized(a) === pressurized(b)) return true;
  return (a === 'airlock' && b === 'road') || (a === 'road' && b === 'airlock');
}

const nodeNeighbors = (byCell, c) => neighborCells(c.x, c.z)
  .map(([x, z]) => byCell.get(cellKey(x, z))).filter((n) => n && isConnector(n.type));

// Bu düğüm bu kareye konursa mevcut hatta eklenir ya da bağsız bir yapıyı bağlar mı?
function nodeTouches(byCell, type, x, z) {
  return neighborCells(x, z).some(([nx, nz]) => {
    const n = byCell.get(cellKey(nx, nz));
    if (!n) return false;
    return isConnector(n.type) ? nodesJoin(type, n.type) : connectorFits(n.type, type) && !hasFittingNode(byCell, n.type, nx, nz);
  });
}

// Bir yapı seçiliyken sahnede işaretlenecek kareler: konabilen ve hemen bağlanacak olanlar.
export function goodCells(state, type) {
  const byCell = mapOf(state);
  const fits = isConnector(type) ? nodeTouches : hasFittingNode;
  const cells = [];
  for (let x = 0; x < GAME.grid.cols; x += 1) {
    for (let z = 0; z < GAME.grid.rows; z += 1) {
      if (!byCell.has(cellKey(x, z)) && fits(byCell, type, x, z) && canPlace(state, type, x, z).ok) cells.push({ x, z });
    }
  }
  return cells;
}

const INDOOR = new Set([...HABITAT_TYPES, 'water-recovery', 'radiation-shelter']); // koridor yanında duran yapılar

// Bir düğümün iki yanındaki karşılıklı düğüm sayısı: hat düz uzuyorsa 1
const straight = (byCell, c) => (nodeNeighbors(byCell, c).some((n) => {
  const beyond = byCell.get(cellKey(2 * n.x - c.x, 2 * n.z - c.z));
  return beyond && isConnector(beyond.type);
}) ? 1 : 0);

function nodeScore(state, byCell, type, c) {
  let score = 0;
  const around = nodeNeighbors(byCell, c);
  for (const [x, z] of neighborCells(c.x, c.z)) {
    const n = byCell.get(cellKey(x, z));
    if (n && !isConnector(n.type) && connectorFits(n.type, type) && !hasFittingNode(byCell, n.type, x, z)) score += 8;
    if (!n && x >= 0 && z >= 0 && x < GAME.grid.cols && z < GAME.grid.rows) score += 1; // yanına yapı sığar
  }
  score += straight(byCell, c) * 2;
  score -= Math.max(0, around.length - 1) * 2; // yan yana kalın hat yapma
  const other = state.structures.filter((s) => (type === 'airlock' ? s.type === 'road' : type === 'road' && s.type === 'airlock'));
  if (other.length) score -= distTo(other, c) * 0.5; // iki hat birbirine doğru uzasın
  return score;
}

function buildingScore(byCell, type, c) {
  let score = 0;
  for (const [x, z] of neighborCells(c.x, c.z)) {
    const n = byCell.get(cellKey(x, z));
    if (!n) continue;
    score += adjacencyEffect(type, n.type) * 4;
    if (!isConnector(n.type)) continue;
    if (connectorFits(type, n.type)) score += pressurized(n.type) === INDOOR.has(type) ? 3 : 0;
  }
  if (straight(byCell, c)) score -= 3; // hattın ucunu kapatma, uzamaya yer kalsın
  if (GUIDE_PLAN.some(([t, x, z]) => isConnector(t) && x === c.x && z === c.z)) score -= 3;
  return score;
}

function bestCell(state, type, cells) {
  const byCell = mapOf(state);
  const mid = (GAME.grid.cols - 1) / 2;
  const rank = (c) => (isConnector(type) ? nodeScore(state, byCell, type, c) : buildingScore(byCell, type, c))
    + (isPlanned(type, c.x, c.z) ? 2 : 0) - (Math.abs(c.x - mid) + Math.abs(c.z - mid)) * 0.1;
  return cells.reduce((best, c) => (!best || rank(c) > rank(best) ? c : best), null);
}

// Hiç bağlanacak yer yokken: hattın ilk karesi (düğüm) ya da reaktör gibi ilk yapı.
function firstCell(state, type) {
  const cells = [];
  for (let x = 1; x < GAME.grid.cols - 1; x += 1) {
    for (let z = 1; z < GAME.grid.rows - 1; z += 1) if (canPlace(state, type, x, z).ok) cells.push({ x, z });
  }
  const free = (c) => neighborCells(c.x, c.z).filter(([x, z]) => canPlace(state, type, x, z).ok).length;
  const rank = (c) => (isPlanned(type, c.x, c.z) ? 1.5 : 0) + free(c) * 2 - (state.structures.length ? distTo(state.structures, c) * 0.5 : 0);
  return cells.reduce((best, c) => (!best || rank(c) > rank(best) ? c : best), null);
}

// Önerilen tek kare. Yapılar yalnız bağlanacakları kareye önerilir; düğümler hattın devamına.
export function suggestCell(state, type) {
  const cells = goodCells(state, type);
  if (onPlan(state)) {
    const planned = GUIDE_PLAN.find(([t, x, z]) => t === type && cells.some((c) => c.x === x && c.z === z));
    if (planned) return { x: planned[1], z: planned[2] };
  }
  if (cells.length) return bestCell(state, type, cells);
  // Koridor hattı ya da yol hattı henüz hiç yoksa ilk karesi; oyunun ilk yapısı için plan karesi
  const line = state.structures.some((s) => isConnector(s.type) && pressurized(s.type) === pressurized(type));
  if ((type === 'corridor' || type === 'road') && !line) {
    const p = GUIDE_PLAN.find(([t]) => t === type);
    return onPlan(state) && canPlace(state, type, p[1], p[2]).ok ? { x: p[1], z: p[2] } : firstCell(state, type);
  }
  if (!state.structures.length) return firstCell(state, type);
  return null;
}

// Bağlayacak düğümü olmayan ilk yapı ve onu bağlayacak kare
function looseStructure(state) {
  const byCell = mapOf(state);
  for (const s of state.structures) {
    if (isConnector(s.type) || hasFittingNode(byCell, s.type, s.x, s.z)) continue;
    const types = !connectorFits(s.type, 'road') ? ['corridor'] : INDOOR.has(s.type) ? ['corridor', 'road'] : ['road'];
    for (const type of types) {
      const free = neighborCells(s.x, s.z).filter(([x, z]) => canPlace(state, type, x, z).ok).map(([x, z]) => ({ x, z }));
      const planned = onPlan(state) && free.find((c) => isPlanned(type, c.x, c.z));
      const joined = free.filter((c) => nodeNeighbors(byCell, c).some((n) => nodesJoin(type, n.type)));
      const cell = planned || bestCell(state, type, joined.length ? joined : free);
      if (cell) return { s, type, cell };
    }
  }
  return null;
}

// Hava kilidi ile yol hattı arasındaki en kısa boş yolun ilk karesi (iki hat birleşikse null)
export function joinCell(state) {
  const byCell = mapOf(state);
  const locks = state.structures.filter((s) => s.type === 'airlock');
  if (!locks.length || !state.structures.some((s) => s.type === 'road')) return null;
  const seen = new Map(); const queue = [];
  for (const s of locks) { seen.set(cellKey(s.x, s.z), null); queue.push([s.x, s.z]); }
  while (queue.length) {
    const [x, z] = queue.shift();
    for (const [nx, nz] of neighborCells(x, z)) {
      const key = cellKey(nx, nz);
      if (seen.has(key)) continue;
      const n = byCell.get(key);
      if (n?.type === 'road') return byCell.has(cellKey(x, z)) ? null : { x, z }; // yola bitişik son boş kare
      if (n || !canPlace(state, 'road', nx, nz).ok) continue;
      seen.set(key, true); queue.push([nx, nz]);
    }
  }
  return null;
}

// Oyuncunun bu türden kaç tane kurması yeter? { have, need, enough }
export function typeProgress(state, type) {
  const have = state.structures.filter((s) => s.type === type).length;
  const need = PLAN_COUNT[type] || 1;
  return { have, need, enough: have >= need };
}

// Şu anki adım. kind: 'connect' | 'build' | 'extend' | 'join' | 'mission' | 'end-day'
export function currentStep(state) {
  const loose = looseStructure(state);
  if (loose && state.hoursLeft >= sizeHours(loose.type)) {
    return { kind: 'connect', type: loose.type, target: loose.s.type, cell: loose.cell };
  }
  const full = carryOver(state) >= GUIDE_LIMITS.carryHours;
  const followed = onPlan(state);
  const placed = {};
  for (const s of state.structures) placed[s.type] = (placed[s.type] || 0) + 1;
  const need = {};
  for (const [type, x, z] of full ? [] : GUIDE_PLAN) {
    need[type] = (need[type] || 0) + 1;
    if ((placed[type] || 0) >= need[type]) continue;
    if (STRUCTURES[type].unlockDay > state.day || state.hoursLeft < sizeHours(type)) continue;
    const cell = suggestCell(state, type);
    if (followed && cell && !(cell.x === x && cell.z === z)) continue; // planın karesi henüz bağlanmıyor: önce hattı uzat
    if (cell) return { kind: 'build', type, cell };
    if (followed || isConnector(type)) continue;
    // Bağlı boş kare kalmadı: hattı uzat
    for (const node of INDOOR.has(type) ? ['corridor'] : ['road']) {
      const nodeCell = suggestCell(state, node);
      if (nodeCell) return { kind: 'extend', type: node, target: type, cell: nodeCell };
    }
  }
  if (!full && state.day < GAME.totalDays && state.hoursLeft >= sizeHours('road')) {
    const cell = joinCell(state);
    if (cell) return { kind: 'join', type: 'road', cell };
  }
  const op = computeOperational(state.structures);
  for (const id of ['science', 'harvest']) {
    const m = MISSIONS[id];
    if (state.hoursLeft < m.hours || state.resources.energy < m.energy + 10) continue;
    const s = state.structures.find((q) => q.type === m.structure && op.has(q.uid) && !q.usesToday);
    if (s) return { kind: 'mission', mission: id, type: s.type, uid: s.uid, cell: { x: s.x, z: s.z } };
  }
  return { kind: 'end-day', full };
}
