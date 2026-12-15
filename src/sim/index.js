// Faz 4 · Çekirdek simülasyon (saf mantık; three.js ve DOM bilmez).
// Kullanım: const s0 = createInitialState('slater-plain'); const r = place(s0, 'corridor', 5, 5); r.state ...
export * as balance from './balance.js';
export { createInitialState, cloneState, maxCount, makeStructure, serializeState, deserializeState } from './state.js';
export {
  canPlace, canMove, computeOperational, computeEfficiencies, adjacencyEffect, sizeHours,
  cellKey, neighborCells, manhattan, isConnector,
  doorCell, connectorFits, autoRotation, orientDoors, problemFlags,
} from './layout.js';
export {
  computeDailyRates, storageCaps, regionOf, eventsOnDay, activeEventIds, eventWarnings, resupplyWarning,
} from './rates.js';
export {
  advanceTime, place, dismantle, moveStructure, rotate, doMission, endDay,
} from './actions.js';
export { computeScore, shouldAskEndDay } from './score.js';
export { previewPlacement } from './preview.js';
