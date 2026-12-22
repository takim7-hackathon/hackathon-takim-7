import { GAME, SCORE } from '../sim/balance.js';
import { computeScore } from '../sim/index.js';
import { computeDailyRates } from '../sim/index.js';
import {
  badge, num, signed, structureName, resourceName, CREW_TAG, DATA_LABEL,
} from './format.js';
import { tomorrowHtml } from './guide.js';
import { RECORDS } from '../data/nasa-snapshot.js';
import { CREW_DAILY } from '../sim/balance.js';

const UNITS = { o2: 'kg', water: 'kg', food: 'kg', energy: 'kWh' };

// Kaynak satırına tıklayınca üretim / tüketim kırılımı (kit Faz 5)
export function breakdownHtml(state, key) {
  const rates = computeDailyRates(state);
  const prod = [];
  const cons = [];
  for (const d of Object.values(rates.details)) {
    if (d.outputs[key]) prod.push([structureName(d.type), d.outputs[key]]);
    if (d.uses[key]) cons.push([structureName(d.type), d.uses[key]]);
  }
  if (key === 'energy' && rates.multipliers.solar) prod.push(['Güneş panelleri', rates.multipliers.solar]);
  if (CREW_DAILY[key]) cons.push([`Mürettebat (${state.crew} × ${num(CREW_DAILY[key], 2)})`, state.crew * CREW_DAILY[key]]);
  const unit = UNITS[key];
  const rows = (list, sign) => (list.length
    ? list.map(([n, v]) => `<div class="delta-row"><span>${n}</span><b class="${sign > 0 ? 'pos' : 'neg'}">${sign > 0 ? '+' : '−'}${num(v)} ${unit}</b></div>`).join('')
    : '<p class="insp-note">Yok.</p>');
  const heatNote = key === 'energy' && Math.abs(rates.region.heat - 1) > 0.001
    ? `<p class="insp-note">Tüketim, bölge ısı çarpanıyla (×${num(rates.region.heat, 2)}) düzeltilmiştir ${badge('Oyun')}.</p>` : '';
  return `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="bd-title">
      <h2 id="bd-title">${resourceName(key)} · günlük kırılım</h2>
      <p class="modal-sub">Net ${signed(rates.net[key])} ${unit}/gün ${badge(key === 'energy' ? 'Oyun' : CREW_TAG)}</p>
      <h3 class="sub-h">Üretim</h3><div class="delta-list">${rows(prod, 1)}</div>
      <h3 class="sub-h">Tüketim</h3><div class="delta-list">${rows(cons, -1)}</div>
      ${heatNote}
      <div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">Kapat</button></div>
    </div>`;
}

// Ayarlar (ana menü kartı A)
export function settingsHtml(settings, hasSave) {
  return `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="set-title">
      <h2 id="set-title">Ayarlar</h2>
      <label class="setting-row">
        <input type="checkbox" data-action="toggle-pause" ${settings.pauseAtDayEnd ? 'checked' : ''}>
        <span>Gün sonunda duraklat (gün sonu özetini göster)</span>
      </label>
      <label class="setting-row">
        <input type="checkbox" data-action="toggle-guide" ${settings.guide ? 'checked' : ''}>
        <span>Görev rehberi (adım adım öneri göster)</span>
      </label>
      <label class="setting-row">
        <input type="checkbox" data-action="toggle-sound" ${settings.sound ? 'checked' : ''}>
        <span>Oyun sesleri</span>
      </label>
      <div class="setting-row">
        <span>Kayıtlı oyun: ${hasSave ? 'var' : 'yok'}</span>
        <button class="btn btn-sm btn-danger" data-action="delete-save" ${hasSave ? '' : 'disabled'}>Kaydı sil</button>
      </div>
      <p class="insp-note">Veri durumu: ${DATA_LABEL}. Oyun internet istemez; veriler gömülü kopyadan gelir.</p>
      <div class="modal-actions"><button class="btn btn-primary" data-action="close-modal">Kapat</button></div>
    </div>`;
}

// Bilgi ve kaynaklar listesi: src/data kopyasındaki her kayıt (kaynak, bağlantı, tarih, lisans)
export function sourceRecordsHtml() {
  return Object.values(RECORDS).map((r) => `
    <li><b>${r.label} ${badge(r.verified ? 'NASA' : 'Oyun')}</b>
      <span>${r.source}${r.url ? ` · <a href="${r.url}" target="_blank" rel="noopener">bağlantı</a>` : ' · bağlantı teyit bekliyor'} · alındı ${r.fetchedAt} · ${r.license}${r.note ? `<br><small>${r.note}</small>` : ''}</span></li>`).join('');
}

function flowCard(label, f) {
  const cls = f.net > 0.049 ? 'pos' : f.net < -0.049 ? 'neg' : '';
  return `
    <div class="stat-card">
      <div class="stat-label">${label} ${badge(CREW_TAG)}</div>
      <div class="stat-value ${cls}">${signed(f.net)} <small>kg</small></div>
      <div class="stat-sub">üretim ${num(f.production)} · tüketim ${num(f.consumption)}</div>
    </div>`;
}

export function daySummaryHtml(report, state) {
  const d = report.lastDay;
  const energyPct = Math.round(d.energyCoverage * 100);
  const energyCls = d.energyCoverage >= 0.999 ? 'pos' : 'neg';
  const moraleCls = d.moraleDelta > 0.049 ? 'pos' : d.moraleDelta < -0.049 ? 'neg' : '';
  const eventNotes = [];
  if (d.events.includes('solarStorm')) {
    eventNotes.push('Güneş patlaması günü: sığınak çalışmıyorsa üretim ×0,75 ve moral −15 uygulandı.');
  }
  if (d.events.includes('longNight')) eventNotes.push('Uzun gece: güneş enerjisi yok, güç reaktör ve bataryadan geldi.');
  if (d.powerFactor < 0.999) eventNotes.push(`Enerji açığı: üretim ×${num(d.powerFactor, 2)} kısıldı.`);
  const resupply = report.resupply && report.resupply.added
    ? `<div class="modal-note">İniş alanı çalışıyor: gecikmeli ikmal geldi — +${num(report.resupply.added.o2)} kg O2, +${num(report.resupply.added.water)} kg su, +${num(report.resupply.added.food)} kg yiyecek. Az ikmal puanı bu miktar kadar azalır.</div>`
    : '';

  return `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="sum-title">
      <h2 id="sum-title">Gün ${d.day} bitti</h2>
      <p class="modal-sub">Üssün bugünkü üretimi ve tüketimi. Eksi değer, stoğun azaldığını gösterir.</p>
      <div class="stat-grid">
        ${flowCard('Oksijen', d.flows.o2)}
        ${flowCard('Su', d.flows.water)}
        ${flowCard('Yiyecek', d.flows.food)}
        <div class="stat-card">
          <div class="stat-label">Enerji kapsama ${badge('Oyun')}</div>
          <div class="stat-value ${energyCls}">%${energyPct}</div>
          <div class="stat-sub">depo ${num(d.energyStock, 1)} kWh · güneş ${num(d.solar, 0)} kWh</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Moral değişimi ${badge('Oyun')}</div>
          <div class="stat-value ${moraleCls}">${signed(d.moraleDelta)}</div>
          <div class="stat-sub">yeni moral ${num(state.morale, 0)} / 100</div>
        </div>
      </div>
      ${eventNotes.length ? `<div class="modal-note">${eventNotes.join(' ')}</div>` : ''}
      ${resupply}
      ${tomorrowHtml(state)}
      <div class="modal-actions">
        <button class="btn btn-primary" data-action="close-modal">Gün ${state.day} · devam et</button>
      </div>
    </div>`;
}

const BREAKDOWN_LABELS = [
  ['lifeSupport', 'Yaşam desteği', SCORE.lifeSupport],
  ['completion', 'Yapı tamamlama (24 yapı)', SCORE.completion],
  ['crewCapacity', 'Mürettebat kapasitesi', SCORE.crewCapacity],
  ['energy', 'Enerji dengesi', SCORE.energy],
  ['resupply', 'Az ikmal', SCORE.resupply],
];

export function endingHtml(state) {
  const e = state.ending;
  const score = computeScore(state);
  const ok = e.win;
  const title = ok
    ? 'Üs ayakta: görev başarılı'
    : e.reason === 'depleted'
      ? `${resourceName(e.resource)} tükendi: görev erken bitti`
      : 'Görev tamamlandı ama hedef tutmadı';
  const sub = e.reason === 'depleted'
    ? `${e.day}. gün sonunda ${resourceName(e.resource).toLowerCase()} sıfırlandı; oyun erken bitti ve başarısız sayıldı. ${GAME.targetScore} puan hedefine ulaşmak için ekibin temel ihtiyaçları kesilmemeliydi.`
    : ok
      ? `${GAME.totalDays}. günün sonunda ${num(score.total, 1)} puanla %${GAME.targetScore} hedefi aşıldı. Rapor aşağıda.`
      : `${GAME.totalDays}. günün sonunda ${num(score.total, 1)} puan alındı; hedef %${GAME.targetScore}. Eksik yapıları tamamlayıp yeniden dene.`;

  const breakdown = BREAKDOWN_LABELS.map(([key, label, max]) => {
    const val = score.breakdown[key] ?? 0;
    const pct = max > 0 ? Math.max(0, Math.min(100, (val / max) * 100)) : 0;
    return `
      <div class="breakdown-row">
        <span>${label}</span>
        <span class="b-meter"><i style="width:${pct.toFixed(0)}%"></i></span>
        <b>${num(val, 1)} / ${max}</b>
      </div>`;
  }).join('');

  const missing = score.missingIds.map((id) => `<span class="chip bad">${structureName(id)}</span>`).join('');
  const notReady = state.structures.filter((s) => s.status !== 'active').length;
  const lostPoints = num((SCORE.completion / GAME.mandatoryCount) * score.missingIds.length, 2);

  return `
    <div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="end-title">
      <h2 id="end-title">${title}</h2>
      <p class="modal-sub">${sub}</p>
      <div class="score-hero">
        <div class="score-num ${ok ? 'win' : 'lose'}">%${num(score.total, 1)}</div>
        <div class="score-meta">
          Hedef: %${GAME.targetScore} · Son gün: ${e.day}/${GAME.totalDays}<br>
          Zorunlu 24’ten <b>${score.completed} yapı</b> çalışıyor${notReady ? ` · ${notReady} yapı hâlâ inşaat/bağsız` : ''}
        </div>
      </div>
      <div class="breakdown-list">${breakdown}</div>
      <h3>Eksik kalan zorunlu yapılar ${missing ? `<span style="color:var(--coral)">(${score.missingIds.length} · −${lostPoints} tamamlama puanı)</span>` : ''}</h3>
      <div class="missing-list">${missing || '<span class="chip ok">Eksik yok — zorunlu 24’ün hepsi çalışıyor.</span>'}</div>
      <div class="modal-note">Her eksik zorunlu yapı tamamlama puanından ${num(SCORE.completion / GAME.mandatoryCount, 2)} puan götürür; ayrıca yaşam desteği, uyku, mutfak veya hijyen eksikse mürettebat kapasitesi bileşeni de düşer. Yüzdeler oyun puanıdır.</div>
      <div class="modal-actions">
        <button class="btn" data-action="to-menu">Ana menü</button>
        <button class="btn btn-primary" data-action="retry">Tekrar dene</button>
      </div>
    </div>`;
}
