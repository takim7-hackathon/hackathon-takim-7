import { STRUCTURES, GAME, MISSIONS } from './balance.js';
import {
  canPlace, cellKey, neighborCells, connectorFits, isConnector, computeOperational, sizeHours,
} from './layout.js';

// Görev rehberi (K-060): "şimdi ne yapmalıyım, nereye koymalıyım?" sorusunun cevabı.
// Yalnız öneri üretir; kural, sayı ve puan değiştirmez. Durum saklamaz: her adım oyun durumundan
// türetilir, bu yüzden oyuncu rehberden sapsa da rehber kaldığı yerden devam eder.
// Sıra ve yerleşim testle doğrulanır (tests/guide.test.js: rehberi izleyen kazanır).
export const GUIDE_PLAN = [
  // [yapı, x, z] · satır z=4 koridor hattı (yaşam), satır z=8 yol hattı (güç, lojistik, sanayi)
  ['reactor', 5, 9],
  ['road', 5, 8],
  ['corridor', 3, 4],
  ['life-support', 3, 5],
  ['corridor', 4, 4],
  ['corridor', 5, 4],
  ['water-recovery', 5, 5],
  ['sleep-quarters', 3, 3],
  ['airlock', 7, 4],
  ['radiation-shelter', 4, 5],
  ['greenhouse', 5, 3],
  ['range-extender', 9, 8],
  ['road', 4, 8],
  ['rover-garage', 8, 9],
  ['water-refinery', 4, 9],
  ['road', 6, 8],
  ['road', 7, 8],
  ['landing-pad', 7, 9],
  ['galley', 4, 3],
  ['central-hub', 6, 4],
  ['hygiene-exercise', 7, 3],
  ['science-station', 6, 7],
  ['medbay', 6, 3],
  ['power-relay', 8, 8],
  ['battery', 6, 9],
  ['vehicle-park', 9, 7],
  ['cargo-storage', 8, 7],
  ['liquid-storage', 7, 7],
  ['cooling', 5, 7],
];

const PLAN_NODES = GUIDE_PLAN.filter(([t]) => isConnector(t));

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

// Bu yapı bu kareye konursa (yanındaki ya da planlanan düğümle) çalışır mı?
function willConnect(byCell, type, x, z) {
  if (hasFittingNode(byCell, type, x, z)) return true;
  return PLAN_NODES.some(([t, px, pz]) => !byCell.has(cellKey(px, pz))
    && Math.abs(px - x) + Math.abs(pz - z) === 1 && connectorFits(type, t));
}

const mapOf = (state) => new Map(state.structures.map((s) => [cellKey(s.x, s.z), s]));

// Oyuncu şimdiye kadar rehberin yerleşimini mi izledi?
function onPlan(state) {
  return state.structures.every((s) => GUIDE_PLAN.some(([t, x, z]) => t === s.type && x === s.x && z === s.z));
}

function connectorScore(byCell, type, x, z) {
  let score = 0;
  for (const [nx, nz] of neighborCells(x, z)) {
    const n = byCell.get(cellKey(nx, nz));
    if (!n) continue;
    if (isConnector(n.type)) score += n.type === type ? 2 : 1;
    else if (connectorFits(n.type, type) && !hasFittingNode(byCell, n.type, n.x, n.z)) score += 5; // bağsız yapıyı bağlar
  }
  return score;
}

// Bir yapı seçiliyken sahnede işaretlenecek kareler: konabilen ve hemen çalışacak olanlar.
export function goodCells(state, type) {
  const byCell = mapOf(state);
  const cells = [];
  for (let x = 0; x < GAME.grid.cols; x += 1) {
    for (let z = 0; z < GAME.grid.rows; z += 1) {
      if (byCell.has(cellKey(x, z))) continue;
      const fits = isConnector(type) ? connectorScore(byCell, type, x, z) > 0 : hasFittingNode(byCell, type, x, z);
      if (fits && canPlace(state, type, x, z).ok) cells.push({ x, z });
    }
  }
  return cells;
}

// Önerilen tek kare: önce rehberin yerleşimi, olmuyorsa çalışacağı en iyi kare.
export function suggestCell(state, type) {
  const byCell = mapOf(state);
  const followed = onPlan(state);
  for (const [t, x, z] of GUIDE_PLAN) {
    if (t !== type || !canPlace(state, type, x, z).ok) continue;
    if (followed || (isConnector(type) ? connectorScore(byCell, type, x, z) > 0 : willConnect(byCell, type, x, z))) return { x, z };
  }
  const cells = goodCells(state, type);
  if (!cells.length) return null;
  const mid = (GAME.grid.cols - 1) / 2;
  const rank = (c) => (isConnector(type) ? -10 * connectorScore(byCell, type, c.x, c.z) : 0) + Math.abs(c.x - mid) + Math.abs(c.z - mid);
  return cells.reduce((best, c) => (rank(c) < rank(best) ? c : best));
}

// Bağlayacak düğümü olmayan ilk yapı ve onu bağlayacak kare
function looseStructure(state) {
  const byCell = mapOf(state);
  for (const s of state.structures) {
    if (isConnector(s.type) || hasFittingNode(byCell, s.type, s.x, s.z)) continue;
    const type = connectorFits(s.type, 'road') ? 'road' : 'corridor';
    const free = neighborCells(s.x, s.z).filter(([x, z]) => canPlace(state, type, x, z).ok);
    if (!free.length) continue;
    const planned = free.find(([x, z]) => PLAN_NODES.some(([t, px, pz]) => t === type && px === x && pz === z));
    const [x, z] = planned || free[0];
    return { s, type, cell: { x, z } };
  }
  return null;
}

// Şu anki adım. kind: 'connect' | 'build' | 'mission' | 'end-day'
export function currentStep(state) {
  const loose = looseStructure(state);
  if (loose && state.hoursLeft >= sizeHours(loose.type)) {
    return { kind: 'connect', type: loose.type, target: loose.s.type, cell: loose.cell };
  }
  const full = carryOver(state) >= GUIDE_LIMITS.carryHours;
  const placed = {};
  for (const s of state.structures) placed[s.type] = (placed[s.type] || 0) + 1;
  const need = {};
  for (const [type] of full ? [] : GUIDE_PLAN) {
    need[type] = (need[type] || 0) + 1;
    if ((placed[type] || 0) >= need[type]) continue;
    if (STRUCTURES[type].unlockDay > state.day || state.hoursLeft < sizeHours(type)) continue;
    const cell = suggestCell(state, type);
    if (cell) return { kind: 'build', type, cell };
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
