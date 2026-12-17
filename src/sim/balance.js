import { RECORDS } from '../data/nasa-snapshot.js';

// Oyun dengesiyle ilgili TÜM sayılar burada (CLAUDE.md kural 3).
// "Oyun" işaretli değerler örnek oyun değeridir; ekranda "Oyun" rozetiyle gösterilir.
// Mürettebat tüketimi NASA BVAD'den (K-032), src/data kopyası üzerinden.

export const GAME = {
  totalDays: 10, // K-009 · Oyun
  dayHours: 24, // K-016 · bir gün 24 saat
  crew: 4, // K-010 · Oyun
  grid: { cols: 12, rows: 12 },
  maxConcurrentBuilds: 2, // kurallar.md §3 · Oyun
  targetScore: 80, // K-013 · Oyun
  mandatoryCount: 24, // K-008, K-011 · Oyun
};

// kg/kişi/gün · NASA BVAD 2018 sürümü (Anderson ve ark. 2018; K-032, K-051). Su = toplam su (içme + hijyen vb.), yiyecek = ambalajsız.
// Değer src/data kopyasından gelir. CO2 (1,04 kg/kişi/gün) şimdilik simülasyonda kullanılmıyor.
const crew = RECORDS.crewDaily.values;
export const CREW_DAILY = { o2: crew.o2, water: crew.water, food: crew.food };
export const CREW_DAILY_VERIFIED = RECORDS.crewDaily.verified;

// Başlangıç stokları ve taban depolar (Oyun)
export const START = { o2: 35, water: 85, food: 55, energy: 60, science: 0, morale: 70 };
export const BASE_CAPS = { o2: 60, water: 120, food: 80, energy: 80 };

export const SOLAR_BASE = 30; // kWh/gün · güneşli gün, bölge güneş çarpanı 1 iken (Oyun)
export const SIZE_HOURS = { small: 1, medium: 2, large: 4 }; // K-017 · başlatma/taşıma/sökme saatleri (Oyun)
export const WATER_RECOVERY_RATIO = RECORDS.waterRecovery.values.ratio; // NASA · ISS su geri kazanımı (src/data)

export const MORALE = {
  start: START.morale,
  thresholds: [
    { min: 60, mult: 1.0 },
    { min: 35, mult: 0.9 },
    { min: 0, mult: 0.75 },
  ],
  missingSleepPenalty: 3, // uyku alanı yoksa günlük moral düşüşü (Oyun)
  missingHygienePenalty: 3, // hijyen ve egzersiz yoksa günlük moral düşüşü (Oyun)
};

export function moraleMultiplier(morale) {
  for (const t of MORALE.thresholds) if (morale >= t.min) return t.mult;
  return MORALE.thresholds[MORALE.thresholds.length - 1].mult;
}

// K-025 · bölge çarpanları (örnek Oyun değerleri; güneş / su / ısı)
export const REGIONS = {
  'slater-plain': { name: 'Slater Plain', solar: 1.0, water: 1.0, heat: 1.0 },
  'malapert-massif': { name: 'Malapert Massif', solar: 1.3, water: 0.8, heat: 0.9 },
  'nobile-rim-1': { name: 'Nobile Rim 1', solar: 1.15, water: 0.95, heat: 1.0 },
  'peak-near-cabeus-b': { name: 'Peak near Cabeus B', solar: 0.7, water: 1.4, heat: 1.2 },
};
export const DEFAULT_REGION = 'slater-plain';

// Bölge kartındaki 4 kademeli çubuklar (Oyun): çarpanlardan türetilir, ayrı sayı uydurulmaz.
// Risk = (1 − güneş) + (ısı − 1): güneş azaldıkça ve ısı ihtiyacı arttıkça risk artar.
export const REGION_TIERS = {
  solar: [0.9, 1.05, 1.2],
  water: [0.9, 1.05, 1.2],
  heat: [0.95, 1.05, 1.15],
  risk: [-0.1, 0.05, 0.3],
};
export function regionRisk(r) {
  return (1 - r.solar) + (r.heat - 1);
}

// Kapı kuralı (site Faz 4 "bitti sayılır": koridorlar yapıların kapısına bağlanır · Oyun).
// Her yapının bir kapısı vardır; yön (rot) kapının baktığı yanı belirler. Bağlantı düğümü
// (koridor, hava kilidi, yol...) kapı karesinde olmalıdır. Düğümler her yandan bağlanır.
// rot 0: +z · 1: +x · 2: −z · 3: −x
export const DOOR_DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];

// Sorun ikonu eşiği: kaynak deposu bu oranın altına inince ilgili üretici yapının üstünde ikon çıkar (kit §6).
export const LOW_RESOURCE_RATIO = 0.2;

// K-020 · olaylar (Ay). Geri sayımlı ön uyarı warnFromDay'de başlar.
export const EVENTS = {
  solarStorm: {
    id: 'solarStorm',
    name: 'Güneş patlaması',
    startDay: 6,
    duration: 1,
    warnFromDay: 4,
    unprotectedProduction: 0.75, // sığınak çalışmıyorsa üretim çarpanı (Oyun)
    unprotectedMoralePenalty: 15, // sığınak çalışmıyorsa günlük moral kaybı (Oyun)
  },
  longNight: {
    id: 'longNight',
    name: 'Uzun gece',
    startDay: 7,
    duration: 2,
    warnFromDay: 5,
    solarFactor: 0, // bu günlerde güneş panelleri üretmez (Oyun; gerçek Ay gecesi ~14 gün)
  },
};

// K-019 · görev sistemi B: yapı eylemleri (her yapı günde en fazla 1 görev)
export const MISSIONS = {
  harvest: { name: 'Sera toplama', structure: 'greenhouse', hours: 2, energy: 4, gain: { food: 2.5 } },
  science: { name: 'Bilim ölçümü', structure: 'science-station', hours: 2, energy: 4, gain: { science: 3 } },
  oxygen: { name: 'Oksijen takviyesi', structure: 'life-support', hours: 3, energy: 8, gain: { o2: 1.5 } },
};

// İkmal (K-031): ikmal gemisi planlanan 5. gün yerine 2 gün gecikmeyle 7. gün başında gelir, iniş alanı çalışıyorsa.
// Gecikme süresi Oyun değeridir (gerçek ISS ikmal gecikmeleri aylarca sürdü: NASA OIG IG-15-023).
// Uyarı warnFromDay'de başlar. Az ikmal puanı harcanan ikmalle düşer.
export const RESUPPLY = { plannedDay: 5, day: 7, warnFromDay: 4, o2: 10, water: 25, food: 20, penaltyKg: 120 };

// Gün sonu önerisi (K-018)
export const END_DAY_PROMPT = { hoursLeft: 2, supplyRatio: 0.8 };

// Komşuluk tablosu (kurallar.md §4, kit §5) · ±%20 Oyun değeri
export const ADJACENCY = [
  { a: 'galley', b: 'sleep-quarters', effect: 1 },
  { a: 'galley', b: 'science-station', effect: 1 },
  { a: 'greenhouse', b: 'water-recovery', effect: 1 },
  { a: 'greenhouse', b: 'galley', effect: 1 },
  { a: 'galley', b: 'hygiene-exercise', effect: -1 },
  { a: 'sleep-quarters', b: 'hygiene-exercise', effect: -1 },
  { a: 'reactor', b: 'sleep-quarters', effect: -1 },
];
export const ADJACENCY_STEP = 0.2;
export const EFFICIENCY_MIN = 0.4;
export const EFFICIENCY_MAX = 1.6;

// Yaşam alanı (basınçlı) yapılar: reaktör ve iniş alanı bunlardan en az 3 kare uzakta olur.
export const HABITAT_TYPES = new Set([
  'life-support', 'sleep-quarters', 'galley', 'hygiene-exercise', 'greenhouse', 'medbay', 'corridor', 'airlock',
]);
export const PRESSURIZED_CONNECTORS = new Set(['corridor', 'airlock', 'central-hub']);
export const DISTANCE_SENSITIVE = new Set(['reactor', 'landing-pad']);
export const MIN_DISTANCE = 3; // Manhattan karesi (K-012 · Oyun)

// Zorunlu 24 yapı (K-011). Degerler örnek Oyun değeridir (K-028).
// outputs: günlük üretim · uses: günlük tüketim · storage: depo kapasitesi · morale: günlük moral katkısı
// connector: 'pressurized' ya da 'any' (bağlantı düğümü) · max: adet sınırı ('crew' = mürettebat sayısı)
export const STRUCTURES = {
  // Güç
  reactor: { unlockDay: 1, buildHours: 48, size: 'large', max: 2, outputs: { energy: 140 } },
  battery: { unlockDay: 2, buildHours: 12, size: 'medium', max: 'crew', storage: { energy: 120 } },
  'power-relay': { unlockDay: 2, buildHours: 6, size: 'small', max: 'crew', connector: 'any', uses: { energy: 1 } },
  'range-extender': { unlockDay: 4, buildHours: 12, size: 'medium', max: 'crew', connector: 'any', uses: { energy: 1 } },
  // Yaşam alanı
  'life-support': { unlockDay: 1, buildHours: 24, size: 'medium', max: 'crew', outputs: { o2: 4.0 }, uses: { water: 4.5, energy: 22 } },
  'sleep-quarters': { unlockDay: 1, buildHours: 24, size: 'medium', max: 'crew', uses: { energy: 4 }, morale: 3 },
  galley: { unlockDay: 2, buildHours: 24, size: 'medium', max: 'crew', uses: { energy: 4, water: 0.5 }, morale: 1, storage: { food: 25 } },
  'hygiene-exercise': { unlockDay: 2, buildHours: 24, size: 'medium', max: 'crew', uses: { energy: 4, water: 1.5 }, morale: 3 },
  greenhouse: { unlockDay: 3, buildHours: 24, size: 'medium', max: 'crew', outputs: { food: 6.0 }, uses: { energy: 14, water: 2.0 }, morale: 1 },
  medbay: { unlockDay: 3, buildHours: 24, size: 'medium', max: 1, uses: { energy: 3 }, morale: 1 },
  corridor: { unlockDay: 1, buildHours: 2, size: 'small', max: Infinity, connector: 'pressurized' },
  airlock: { unlockDay: 1, buildHours: 6, size: 'small', max: 'crew', connector: 'pressurized', uses: { energy: 0.5 } },
  // Lojistik
  'landing-pad': { unlockDay: 1, buildHours: 24, size: 'medium', max: 1, uses: { energy: 1 } },
  'rover-garage': { unlockDay: 3, buildHours: 24, size: 'medium', max: 'crew', outputs: { science: 1 }, uses: { energy: 4 } },
  'vehicle-park': { unlockDay: 3, buildHours: 2, size: 'small', max: 'crew', uses: { energy: 1 } },
  road: { unlockDay: 1, buildHours: 2, size: 'small', max: Infinity, connector: 'any' },
  'cargo-storage': { unlockDay: 2, buildHours: 6, size: 'small', max: 'crew', storage: { food: 45 } },
  'liquid-storage': { unlockDay: 3, buildHours: 6, size: 'small', max: 'crew', storage: { water: 70 } },
  // Sanayi
  'water-recovery': { unlockDay: 2, buildHours: 12, size: 'medium', max: 'crew', outputs: { water: 'recovered' }, uses: { energy: 6 } },
  'water-refinery': { unlockDay: 4, buildHours: 48, size: 'large', max: 2, outputs: { water: 22 }, uses: { energy: 26 } },
  'central-hub': { unlockDay: 2, buildHours: 24, size: 'medium', max: 1, connector: 'pressurized', uses: { energy: 3 }, morale: 1 },
  cooling: { unlockDay: 3, buildHours: 12, size: 'medium', max: 'crew', uses: { energy: 3 }, special: 'cooling' },
  // Koruma ve bilim
  'radiation-shelter': { unlockDay: 3, buildHours: 24, size: 'medium', max: 2, uses: { energy: 2 } },
  'science-station': { unlockDay: 3, buildHours: 24, size: 'medium', max: 2, outputs: { science: 2 }, uses: { energy: 6 } },
};

export const MANDATORY_IDS = Object.keys(STRUCTURES);

// Başarı formülü ağırlıkları (K-013 · Oyun puanı)
export const SCORE = {
  lifeSupport: 30,
  completion: 30,
  crewCapacity: 15,
  energy: 15,
  resupply: 10,
  crewModules: ['life-support', 'sleep-quarters', 'galley', 'hygiene-exercise'],
};
