import {
  GAME, SCORE, MANDATORY_IDS, RESUPPLY, END_DAY_PROMPT,
} from './balance.js';
import { computeDailyRates } from './rates.js';
import { clamp01, round1, round2 } from './util.js';

// Başarı yüzdesi (K-013 · Oyun puanı): 5 bileşen, toplam 100.
//  · Yaşam desteği %30: O2/su/yiyecek günlük üretiminin mürettebat ihtiyacını karşılama oranı
//  · Yapı tamamlama %30: çalışan zorunlu yapı çeşidi / 24
//  · Mürettebat kapasitesi %15: çalışan (yaşam desteği, uyku, mutfak, hijyen) / 4
//  · Enerji dengesi %15: son günün enerji karşılanma oranı (yoksa anlık tahmin)
//  · Az ikmal %10: alınan ikmal miktarı arttıkça düşer
export function computeScore(state) {
  const rates = computeDailyRates(state);
  const need = rates.dailyNeed;
  const supplyAvg = (clamp01(rates.production.o2 / need.o2)
    + clamp01(rates.production.water / need.water)
    + clamp01(rates.production.food / need.food)) / 3;
  const lifeSupport = SCORE.lifeSupport * supplyAvg;

  const opTypes = new Set(rates.operationalTypes);
  const completedIds = MANDATORY_IDS.filter((id) => opTypes.has(id));
  const completion = SCORE.completion * (completedIds.length / GAME.mandatoryCount);

  const crewHave = SCORE.crewModules.filter((id) => opTypes.has(id)).length;
  const crewCapacity = SCORE.crewCapacity * (crewHave / SCORE.crewModules.length);

  let coverage;
  if (state.lastDay && typeof state.lastDay.energyCoverage === 'number') {
    coverage = state.lastDay.energyCoverage;
  } else {
    coverage = rates.consumption.energy <= 0
      ? 1
      : clamp01((rates.production.energy + state.resources.energy) / rates.consumption.energy);
  }
  const energy = SCORE.energy * coverage;

  const resupply = SCORE.resupply * clamp01(1 - (state.resupplyReceivedKg || 0) / RESUPPLY.penaltyKg);

  const breakdown = {
    lifeSupport: round1(lifeSupport),
    completion: round1(completion),
    crewCapacity: round1(crewCapacity),
    energy: round1(energy),
    resupply: round1(resupply),
  };
  const total = round1(Object.values(breakdown).reduce((a, b) => a + b, 0));

  return {
    total,
    breakdown,
    completed: completedIds.length,
    completedIds,
    missingIds: MANDATORY_IDS.filter((id) => !opTypes.has(id)),
    equipmentMissingIds: MANDATORY_IDS.filter((id) => !state.structures.some((s) => s.type === id)),
    supplyRatio: rates.supplyRatio,
    energyCoverage: round2(coverage),
    crewHave,
  };
}

// Gün sonu önerisi (K-018 · C): kalan saat ≤ 2 ya da kuyruk boş ve günlük yaşam karşılanması ≥ %80
export function shouldAskEndDay(state) {
  if (state.phase !== 'playing') return { show: false, text: '', reasons: { lowTime: false, supplyReady: false, queueEmpty: false } };
  const rates = computeDailyRates(state);
  const lowTime = state.hoursLeft <= END_DAY_PROMPT.hoursLeft;
  const supplyReady = ['o2', 'water', 'food'].every((k) => rates.supplyRatio[k] >= END_DAY_PROMPT.supplyRatio);
  const queueEmpty = !state.structures.some((s) => s.status === 'building');
  const workedToday = state.hoursLeft < GAME.dayHours;
  const show = lowTime || (supplyReady && queueEmpty && workedToday);
  return {
    show,
    text: show ? `Kalan ${state.hoursLeft} saat: isteğe bağlı iş yap ya da günü bitir.` : '',
    reasons: { lowTime, supplyReady, queueEmpty },
  };
}
