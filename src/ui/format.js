import structuresData from '../content/structures.json';
import crewData from '../content/crew.json';
import {
  STRUCTURES, GAME, REGIONS, MISSIONS, EVENTS, SIZE_HOURS, CREW_DAILY, WATER_RECOVERY_RATIO,
  REGION_TIERS, regionRisk, CREW_DAILY_VERIFIED, RESUPPLY,
} from '../sim/balance.js';
import { dataStatusLabel } from '../data/nasa-snapshot.js';
import { srcMark } from './icons.js';

// Mürettebat tüketimi: kaynak kaydı doğrulandıysa NASA, değilse "Oyun" rozeti (altın kural 2).
export const CREW_TAG = CREW_DAILY_VERIFIED ? 'NASA' : 'Oyun';
export const DATA_LABEL = dataStatusLabel();
export function dataChip() {
  return `<span class="data-chip" title="Gerçek veriler src/data içindeki kopyadan gelir; canlı istek yok.">${DATA_LABEL}</span>`;
}
import {
  computeOperational, computeDailyRates, eventWarnings, resupplyWarning, computeScore, maxCount,
} from '../sim/index.js';

const RESUPPLY_TEXT = `+${RESUPPLY.o2} O2, +${RESUPPLY.water} su, +${RESUPPLY.food} yiyecek`;

export const CATS = structuresData.categories;
export const CAT = Object.fromEntries(CATS.map((c) => [c.id, c]));
export const ENTRIES = Object.fromEntries(structuresData.structures.map((s) => [s.id, s]));
export const IDS = structuresData.structures.map((s) => s.id);
export const CREW = crewData.crew;

// Bölge metinleri (yön bilgisi; sayı yok). Ölçüt sayıları Moon Trek'ten alınmadığı için gösterilmez (altın kural 10).
export const REGION_INFO = {
  'slater-plain': { desc: 'Düz ova · ilk üs için kolay zemin', tag: 'Başlangıç' },
  'malapert-massif': { desc: 'Dağ / sırt · bol güneş, uzak su', tag: 'Güneşli sırt' },
  'nobile-rim-1': { desc: 'Krater kenarı · ışık ile gölge arası', tag: 'Krater kenarı' },
  'peak-near-cabeus-b': { desc: 'Kalıcı gölge yakını · buz bol, güneş az (LCROSS)', tag: 'Buz zengini' },
};

export const ROLE = {
  reactor: 'Sürekli elektrik üretir; yaşam alanından uzak durmalı.',
  battery: 'Enerjiyi depolar; kesintide ve uzun gecede devreye girer.',
  'power-relay': 'Elektriği uzaktaki yapılara iletir; bağlantı düğümüdür.',
  'range-extender': 'Güç ve bağlantı menzilini uzatır; bağlantı düğümüdür.',
  'life-support': 'Oksijen üretir, CO2 temizler; suyu elektrolizle ayırır.',
  'sleep-quarters': 'Mürettebatın özel uyku alanı; moral verir (temiz alan).',
  galley: 'Yemek hazırlar, yiyecek saklar; moral verir (temiz alan).',
  'hygiene-exercise': 'Sağlık ve kondisyonu korur; moral verir (kirli alan).',
  greenhouse: 'Yiyecek üretir, ikmali azaltır.',
  medbay: 'Sağlık bakımı verir; moral verir.',
  corridor: 'Basınçlı yapıları birbirine bağlar.',
  airlock: 'İç ile dış arasında güvenli geçiş; basınçlı bağlantı düğümü.',
  'landing-pad': 'İkmal alanı; yaşam alanından en az 3 kare uzakta olmalı.',
  'rover-garage': 'Araçları korur, şarj eder; bilim puanı üretir.',
  'vehicle-park': 'Açık park ve şarj yeri.',
  road: 'Dış yapıları bağlar; dış yapılar için bağlantı düğümüdür.',
  'cargo-storage': 'Katı malzeme ve yiyecek deposu.',
  'liquid-storage': 'Su ve sıvı deposu.',
  'water-recovery': 'Kullanılmış suyu %98 oranında geri kazanır.',
  'water-refinery': 'Buzlu regolitten su çıkarır; bölge su çarpanıyla çalışır.',
  'central-hub': 'Üssün ana düğümü; basınçlı modülleri bağlar, moral verir.',
  cooling: 'Fazla ısıyı radyatörle atar; sıcak bölgede tüketim cezasını yarıya indirir.',
  'radiation-shelter': 'Güneş patlamasında mürettebatı korur.',
  'science-station': 'Ölçüm yapar, bilim puanı üretir.',
};

const KEY_LABEL = { o2: 'Oksijen', water: 'Su', food: 'Yiyecek', energy: 'Enerji', science: 'Bilim' };
const UNIT = { o2: 'kg', water: 'kg', food: 'kg', energy: 'kWh', science: 'puan' };

export function num(v, digits = 1) {
  return Number(v).toLocaleString('tr-TR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
export function signed(v, digits = 1) {
  if (Math.abs(v) < 0.05) return '0';
  return `${v > 0 ? '+' : '−'}${num(Math.abs(v), digits)}`;
}
export function formatHours(h) {
  if (h >= 24 && h % 24 === 0) return `${h / 24} gün`;
  return `${h} saat`;
}
export function flowClass(v) {
  if (v > 0.049) return 'up';
  if (v < -0.049) return 'down';
  return 'flat';
}
export function tierOf(v, thresholds) {
  let tier = 1;
  for (const t of thresholds) if (v >= t) tier += 1;
  return Math.min(4, tier);
}

export function regionBars(regionId) {
  const r = REGIONS[regionId];
  return [
    { label: 'Güneş', tier: tierOf(r.solar, REGION_TIERS.solar), cls: 'warm' },
    { label: 'Su erişimi', tier: tierOf(r.water, REGION_TIERS.water), cls: '' },
    { label: 'Isı ihtiyacı', tier: tierOf(r.heat, REGION_TIERS.heat), cls: 'coral' },
    { label: 'Risk', tier: tierOf(regionRisk(r), REGION_TIERS.risk), cls: 'coral' },
  ];
}

// Kit: her sayının yanında NASA ya da Oyun rozeti. Yazı yerine küçük ikon (uydu / oyun kolu) + açıklama ipucu.
export function badge(tag) {
  return srcMark(tag);
}

// Yapı kartındaki "etki" satırları (birim ve günlük değerler)
export function effectLines(type) {
  const spec = STRUCTURES[type];
  const lines = [];
  for (const [key, base] of Object.entries(spec.outputs || {})) {
    const val = base === 'recovered' ? WATER_RECOVERY_RATIO * GAME.crew * CREW_DAILY.water : base;
    lines.push({ label: `${KEY_LABEL[key]} üretimi`, value: `+${num(val)} ${UNIT[key]}/gün` });
  }
  for (const [key, val] of Object.entries(spec.uses || {})) {
    lines.push({ label: `${KEY_LABEL[key]} tüketimi`, value: `−${num(val)} ${UNIT[key]}/gün` });
  }
  if (spec.morale) lines.push({ label: 'Moral', value: `+${num(spec.morale, 0)}/gün` });
  for (const [key, val] of Object.entries(spec.storage || {})) {
    lines.push({ label: `${KEY_LABEL[key]} deposu`, value: `+${num(val, 0)} ${UNIT[key]}` });
  }
  if (spec.connector) lines.push({ label: 'Bağlantı', value: 'Düğüm — komşularını bağlar' });
  if (spec.special === 'cooling') lines.push({ label: 'Soğutma', value: 'Isı cezası yarıya iner' });
  if (type === 'landing-pad') lines.push({ label: 'İkmal', value: `${RESUPPLY.day}. gün başında ${RESUPPLY_TEXT}` });
  return lines;
}

export function missionGainText(mission) {
  return Object.entries(mission.gain).map(([k, v]) => `+${num(v)} ${KEY_LABEL[k].toLowerCase()}`).join(', ');
}

// Olaydan etkilenecek çalışan yapılar (şeridin üstüne gelince listelenir, kit Faz 5)
function affectedNames(state, eventId, op) {
  const names = new Set();
  for (const s of state.structures) {
    if (!op.has(s.uid)) continue;
    const spec = STRUCTURES[s.type];
    if (eventId === 'solarStorm' && spec.outputs) names.add(structureName(s.type));
    if (eventId === 'longNight' && spec.uses && spec.uses.energy) names.add(structureName(s.type));
  }
  const head = eventId === 'solarStorm' ? 'Üretim yapan yapılar ve moral' : 'Güneş panelleri; enerji tüketen yapılar';
  return names.size ? `${head}: ${[...names].join(', ')}` : head;
}

// Bölge + gün sırasıyla olay şeridi bilgileri
export function eventEntries(state) {
  const op = computeOperational(state.structures);
  const shelter = state.structures.some((s) => s.type === 'radiation-shelter' && op.has(s.uid));
  const entries = eventWarnings(state.day).map((w) => {
    if (w.id === 'solarStorm') {
      const detail = w.active
        ? (shelter ? 'Radyasyon sığınağı koruyor: etki yok.' : 'Sığınak yok: üretim ×0,75, moral −15.')
        : 'Etkilenecek: tüm üretim (×0,75) ve moral (−15). Korunma: radyasyon sığınağı.';
      return { id: w.id, affected: affectedNames(state, w.id, op), tone: w.active ? 'active' : 'warn', pill: w.active ? `${w.name} sürüyor` : `${w.name} · ${w.daysLeft} gün sonra`, detail };
    }
    const detail = w.active
      ? 'Güneş enerjisi yok; reaktör ve batarya devrede.'
      : 'Güneş enerjisi kesilecek; reaktör ve bataryayı hazırla.';
    return { id: w.id, affected: affectedNames(state, w.id, op), tone: w.active ? 'night' : 'warn', pill: w.active ? `${EVENTS.longNight.name} sürüyor (${w.dayOfEvent}/${w.duration})` : `${EVENTS.longNight.name} · ${w.daysLeft} gün sonra`, detail };
  });
  // İkmal gecikmesi (K-031): "İkmal gemisi gecikti, yeni varış N. gün"
  const r = resupplyWarning(state.day);
  if (r) {
    const pad = state.structures.some((s) => s.type === 'landing-pad' && op.has(s.uid));
    entries.push({
      id: 'resupply',
      affected: 'İniş alanı (çalışıyor olmalı)',
      tone: 'warn',
      pill: r.arrived ? 'İkmal bugün' : `İkmal gecikti · ${r.daysLeft} gün sonra`,
      detail: `Planlanan ${r.plannedDay}. gün yerine ${r.arrivalDay}. gün (${r.delayDays} gün gecikme). ${pad ? 'İniş alanı hazır.' : 'İniş alanı çalışmıyorsa ikmal inemez.'}`,
    });
  }
  return entries;
}

// "Sıradaki işler" listesi (yönlendirme B): duruma göre kısa öneriler
export function guidance(state) {
  const op = computeOperational(state.structures);
  const has = (type) => state.structures.some((s) => s.type === type && s.status === 'active' && op.has(s.uid));
  const exists = (type) => state.structures.some((s) => s.type === type);
  const building = (type) => state.structures.some((s) => s.type === type && s.status === 'building');
  const items = [];
  const stormIn = EVENTS.solarStorm.startDay - state.day;

  if (!has('radiation-shelter') && state.day >= 2 && state.day <= EVENTS.solarStorm.startDay + EVENTS.solarStorm.duration - 1) {
    items.push({
      urgent: true,
      text: has('radiation-shelter') ? '' : `Güneş patlaması${stormIn > 0 ? ` ${stormIn} gün sonra` : ' bugün'}: radyasyon sığınağı ${building('radiation-shelter') ? 'inşa halinde' : 'kurulmadı'}. Sığınak yoksa üretim ×0,75, moral −15.`,
    });
  }
  if (!exists('reactor')) items.push({ text: 'Reaktör kur (2 gün inşaat): 140 kWh/gün; uzun gecede güneş kesilince tek güç kaynağı.' });
  if (!exists('corridor') && !exists('central-hub')) items.push({ text: 'Koridor kur: basınçlı modüllerin kapısı koridora/hava kilidine bakmadan çalışmaz.' });
  if (!exists('road')) items.push({ text: 'Yol kur: reaktör, iniş alanı ve dış yapılar yola/röleye komşu olmalı.' });
  if (!exists('life-support')) items.push({ text: 'Yaşam desteği kur: günde 4 kg oksijen üretir, su ve 22 kWh harcar.' });
  if (!exists('water-recovery')) items.push({ text: 'Su geri kazanım kur: kullanılan suyun %98’ini geri verir.' });
  if (!exists('greenhouse')) items.push({ text: `Sera kur: günde 6 kg yiyecek üretir; mürettebat ${num(GAME.crew * CREW_DAILY.food)} kg tüketir.` });
  if (!exists('water-refinery') && state.day >= 3) items.push({ text: 'Su rafinerisi kur (2 gün inşaat): 4. günde açılır, buzlu regolitten su çıkarır.' });
  if (!has('landing-pad') && state.day < RESUPPLY.day) items.push({ text: `İniş alanı kur: ikmal gemisi gecikmeli, ${RESUPPLY.day}. gün başında çalışıyorsa iner (${RESUPPLY_TEXT}).` });
  if (state.hoursLeft <= 2) items.push({ text: `Kalan ${state.hoursLeft} saat: isteğe bağlı iş yap ya da “Günü bitir”.` });

  return items.filter((i) => i.text).slice(0, 5);
}

// Özet/rapor için: kaynak adı ve envanter bilgisi
export function resourceName(key) {
  return { o2: 'Oksijen', water: 'Su', food: 'Yiyecek', energy: 'Enerji', science: 'Bilim' }[key] || key;
}

export function buildSummary(state) {
  const rates = computeDailyRates(state);
  return { rates, score: computeScore(state) };
}

export function limitInfo(state, type) {
  return { limit: maxCount(type, state.crew), count: state.structures.filter((s) => s.type === type).length };
}

export const SIZE_LABEL = { small: 'küçük', medium: 'orta', large: 'büyük' };
export function startCost(type) {
  return SIZE_HOURS[STRUCTURES[type].size];
}

export function structureName(type) {
  return ENTRIES[type]?.name || type;
}

export { MISSIONS, STRUCTURES, GAME, EVENTS };
