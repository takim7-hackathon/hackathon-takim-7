import {
  STRUCTURES, BASE_CAPS, SOLAR_BASE, CREW_DAILY, WATER_RECOVERY_RATIO, REGIONS, DEFAULT_REGION,
  EVENTS, MORALE, moraleMultiplier, RESUPPLY,
} from './balance.js';
import { computeEfficiencies, computeOperational } from './layout.js';
import { clamp01, round2 } from './util.js';

export function regionOf(state) {
  return REGIONS[state.regionId] || REGIONS[DEFAULT_REGION];
}

export function eventsOnDay(day) {
  const active = {};
  for (const ev of Object.values(EVENTS)) {
    active[ev.id] = day >= ev.startDay && day < ev.startDay + ev.duration;
  }
  return active;
}

export function activeEventIds(day) {
  return Object.values(EVENTS).filter((ev) => day >= ev.startDay && day < ev.startDay + ev.duration).map((ev) => ev.id);
}

// Geri sayımlı ön uyarılar (K-020): yaklaşan ve süren olaylar
export function eventWarnings(day) {
  const list = [];
  for (const ev of Object.values(EVENTS)) {
    if (day >= ev.startDay && day < ev.startDay + ev.duration) {
      list.push({ id: ev.id, name: ev.name, active: true, daysLeft: 0, dayOfEvent: day - ev.startDay + 1, duration: ev.duration });
    } else if (day >= ev.warnFromDay && day < ev.startDay) {
      list.push({ id: ev.id, name: ev.name, active: false, daysLeft: ev.startDay - day });
    }
  }
  return list.sort((a, b) => (a.active === b.active ? a.daysLeft - b.daysLeft : a.active ? 1 : -1));
}

// İkmal gecikmesi uyarısı (K-031): "İkmal gemisi gecikti, yeni varış N. gün". Varış gününden sonra null.
export function resupplyWarning(day) {
  if (day < RESUPPLY.warnFromDay || day > RESUPPLY.day) return null;
  return {
    plannedDay: RESUPPLY.plannedDay,
    arrivalDay: RESUPPLY.day,
    delayDays: RESUPPLY.day - RESUPPLY.plannedDay,
    daysLeft: RESUPPLY.day - day,
    arrived: day === RESUPPLY.day,
  };
}

// Depo kapasiteleri: taban + çalışan depolama yapıları (batarya, sıvı deposu, kargo deposu, mutfak)
export function storageCaps(state, operational = computeOperational(state.structures)) {
  const caps = { ...BASE_CAPS };
  for (const s of state.structures) {
    if (!operational.has(s.uid)) continue;
    const st = STRUCTURES[s.type]?.storage;
    if (!st) continue;
    for (const [key, add] of Object.entries(st)) caps[key] += add;
  }
  return caps;
}

// Günlük üretim / tüketim / moral değişimi (saf hesap; durumu değiştirmez).
// Verim: komşuluk (±%20) × moral çarpanı × olay çarpanı (güneş patlaması sığınağı yoksa).
// Güneş panelleri: SOLAR_BASE × bölge güneş çarpanı; uzun gecede 0.
// Isı kaybı: enerji tüketimi × (1 + (bölge ısı − 1) × (soğutma varsa 0.5)).
export function computeDailyRates(state, day = state.day) {
  const region = regionOf(state);
  const events = eventsOnDay(day);
  const { operational, efficiency } = computeEfficiencies(state.structures);
  const operationalTypes = new Set();
  for (const s of state.structures) if (operational.has(s.uid)) operationalTypes.add(s.type);

  const cooling = operationalTypes.has('cooling');
  const shelter = operationalTypes.has('radiation-shelter');
  const stormHit = events.solarStorm && !shelter;
  const moraleMult = moraleMultiplier(state.morale);

  const production = { o2: 0, water: 0, food: 0, energy: 0, science: 0 };
  const consumption = { o2: 0, water: 0, food: 0, energy: 0 };
  const details = {};
  let moraleSum = 0;

  for (const s of state.structures) {
    if (!operational.has(s.uid)) continue;
    const spec = STRUCTURES[s.type];
    if (!spec) continue;
    const eff = efficiency.get(s.uid) ?? 1;
    const stormMult = stormHit ? EVENTS.solarStorm.unprotectedProduction : 1;
    const mult = eff * moraleMult * stormMult;

    const outputs = {};
    for (const [key, base] of Object.entries(spec.outputs || {})) {
      let value;
      if (base === 'recovered') value = WATER_RECOVERY_RATIO * state.crew * CREW_DAILY.water;
      else if (key === 'water' && s.type === 'water-refinery') value = base * region.water;
      else value = base;
      const amount = value * mult;
      outputs[key] = amount;
      production[key] += amount;
    }

    const uses = {};
    for (const [key, value] of Object.entries(spec.uses || {})) {
      uses[key] = value;
      consumption[key] += value;
    }

    if (spec.morale) moraleSum += spec.morale * eff;
    details[s.uid] = { type: s.type, efficiency: round2(eff), outputs, uses };
  }

  // Mürettebatın günlük tüketimi (NASA kütle dengesi; kg/gün)
  consumption.o2 += state.crew * CREW_DAILY.o2;
  consumption.water += state.crew * CREW_DAILY.water;
  consumption.food += state.crew * CREW_DAILY.food;

  // Güneş panelleri (üssün yerleşik temel gücü); uzun gecede üretim 0
  const solar = SOLAR_BASE * region.solar * (events.longNight ? EVENTS.longNight.solarFactor : 1);
  production.energy += solar;

  // Isı kaybı: sıcak bölgede tüketim artar (soğutma fazlanın yarısını keser); serin bölgede azalır
  const heatRaw = region.heat - 1;
  const heatPenalty = heatRaw > 0 ? heatRaw * (cooling ? 0.5 : 1) : heatRaw;
  consumption.energy *= 1 + heatPenalty;

  const sleepActive = operationalTypes.has('sleep-quarters');
  const hygieneActive = operationalTypes.has('hygiene-exercise');
  let moraleDelta = moraleSum;
  if (!sleepActive) moraleDelta -= MORALE.missingSleepPenalty;
  if (!hygieneActive) moraleDelta -= MORALE.missingHygienePenalty;
  if (stormHit) moraleDelta -= EVENTS.solarStorm.unprotectedMoralePenalty;

  const roundedProduction = mapValues(production, round2);
  const roundedConsumption = mapValues(consumption, round2);
  const net = {
    o2: round2(roundedProduction.o2 - roundedConsumption.o2),
    water: round2(roundedProduction.water - roundedConsumption.water),
    food: round2(roundedProduction.food - roundedConsumption.food),
    energy: round2(roundedProduction.energy - roundedConsumption.energy),
    science: roundedProduction.science,
  };

  const dailyNeed = {
    o2: state.crew * CREW_DAILY.o2,
    water: state.crew * CREW_DAILY.water,
    food: state.crew * CREW_DAILY.food,
  };
  const supplyRatio = {};
  for (const key of ['o2', 'water', 'food']) {
    supplyRatio[key] = round2(clamp01(roundedProduction[key] / dailyNeed[key]));
  }

  return {
    day,
    region,
    events,
    production: roundedProduction,
    consumption: roundedConsumption,
    net,
    supplyRatio,
    dailyNeed,
    moraleDelta: round2(moraleDelta),
    moraleMult,
    multipliers: { cooling, shelter, stormHit, longNight: events.longNight, solar: round2(solar) },
    operationalTypes: [...operationalTypes],
    details,
  };
}

function mapValues(obj, fn) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) out[k] = fn(v);
  return out;
}
