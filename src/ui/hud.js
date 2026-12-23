import { GAME, SCORE, REGIONS, STRUCTURES } from '../sim/balance.js';
import { computeDailyRates, computeScore, storageCaps, shouldAskEndDay } from '../sim/index.js';
import {
  badge, num, signed, flowClass, eventEntries, structureName, CREW_TAG, dataChip,
} from './format.js';
import { icon, thumbUrl } from './icons.js';

// Kompakt gösterge: ikon · ad + kaynak işareti · sayı + ± günlük akış · çubuk (kit: bar + sayı + ±).
// Ayrıntı (doluluk, verim, üretim/tüketim) ipucunda; tıklanınca kırılım penceresi.
function metricHtml({ label, tag, key, ico, value, unit, pct, fill = '', flow, flowText, low = false, footRight, marker = '' }) {
  const w = Math.max(0, Math.min(100, pct));
  const tip = `${label}: ${value}${unit ? ` ${unit}` : ''}${flowText ? ` · ${flowText}` : ''}${footRight ? ` · ${footRight}` : ''}${key ? ' — tıkla: üretim / tüketim kırılımı' : ''}`;
  const click = key ? `data-action="breakdown" data-key="${key}" role="button" tabindex="0"` : '';
  const short = flowText ? flowText.replace(/[\s/].*$/, '') : ''; // yalnız sayı; birim ipucunda
  return `
    <div class="metric ${fill || ''} ${low ? 'low' : ''} ${key ? 'clickable' : ''}" ${click} title="${tip}">
      <span class="m-ico">${icon(ico, 15)}</span>
      <span class="m-body">
        <span class="m-top"><span class="metric-label">${label}</span>${badge(tag)}</span>
        <span class="m-val"><span class="metric-value">${value}${unit ? `<small>${unit}</small>` : ''}</span>${short ? `<span class="flow ${flow === undefined ? 'flat' : flowClass(flow)}">${short}</span>` : ''}</span>
        <span class="meter"><span class="meter-fill ${fill}" style="width:${w.toFixed(1)}%"></span>${marker}</span>
      </span>
    </div>`;
}

export function renderHud(state, sound = true) {
  const rates = computeDailyRates(state);
  const score = computeScore(state);
  const caps = storageCaps(state);
  const res = state.resources;
  const region = REGIONS[state.regionId];
  const pct = (v, cap) => (cap > 0 ? (v / cap) * 100 : 0);

  const life = [
    metricHtml({
      label: 'Oksijen', tag: CREW_TAG, key: 'o2', ico: 'o2', fill: 'o2', value: num(res.o2, 1), unit: 'kg',
      pct: pct(res.o2, caps.o2), flow: rates.net.o2,
      flowText: `${signed(rates.net.o2)} kg/gün`, low: pct(res.o2, caps.o2) < 20,
      footRight: `%${Math.round(pct(res.o2, caps.o2))} dolu`,
    }),
    metricHtml({
      label: 'Su', tag: CREW_TAG, key: 'water', ico: 'water', fill: 'water', value: num(res.water, 1), unit: 'kg',
      pct: pct(res.water, caps.water), flow: rates.net.water,
      flowText: `${signed(rates.net.water)} kg/gün`, low: pct(res.water, caps.water) < 20,
      footRight: `%${Math.round(pct(res.water, caps.water))} dolu`,
    }),
    metricHtml({
      label: 'Yiyecek', tag: CREW_TAG, key: 'food', ico: 'food', fill: 'food', value: num(res.food, 1), unit: 'kg',
      pct: pct(res.food, caps.food), flow: rates.net.food,
      flowText: `${signed(rates.net.food)} kg/gün`, low: pct(res.food, caps.food) < 20,
      footRight: `%${Math.round(pct(res.food, caps.food))} dolu`,
    }),
    metricHtml({
      label: 'Moral', tag: 'Oyun', ico: 'morale', value: num(state.morale, 0), unit: '/100',
      pct: state.morale, fill: 'morale', flow: rates.moraleDelta,
      flowText: `${signed(rates.moraleDelta)}/gün`, low: state.morale < 20,
      footRight: state.morale >= 60 ? 'verim ×1,00' : state.morale >= 35 ? 'verim ×0,90' : 'verim ×0,75',
    }),
  ].join('');

  const energy = metricHtml({
    label: 'Enerji', tag: 'Oyun', key: 'energy', ico: 'energy', value: num(res.energy, 1), unit: 'kWh',
    pct: pct(res.energy, caps.energy), fill: 'energy', flow: rates.net.energy,
    flowText: `${signed(rates.net.energy)} kWh/gün`, low: pct(res.energy, caps.energy) < 20,
    footRight: `üretim ${num(rates.production.energy, 0)} · tüketim ${num(rates.consumption.energy, 0)}`,
  });

  const success = metricHtml({
    label: 'Başarı', tag: 'Oyun', ico: 'success', value: `%${num(score.total, 1)}`,
    pct: score.total, fill: 'success', flow: undefined,
    flowText: '', low: false,
    footRight: `hedef %${GAME.targetScore} · ${score.total >= GAME.targetScore ? 'hedefin üstünde' : `${num(SCORE.completion / GAME.mandatoryCount, 2)} puan/yapı`}`,
    marker: `<span class="target-mark" style="left:${GAME.targetScore}%"></span>`,
  });

  const sciFlow = rates.net.science || 0;
  const science = metricHtml({
    label: 'Bilim', tag: 'Oyun', ico: 'science', value: num(res.science, 0), unit: 'puan',
    pct: Math.min(100, res.science), fill: 'science', flow: sciFlow,
    flowText: `${signed(sciFlow, 0)} puan/gün`, footRight: 'bilim istasyonu ve rover garajı üretir',
  });

  return `
    <div class="hud-brand">
      <div class="brand-mark" title="Takım REGOLİT">R</div>
      <div class="brand-text">
        <h1>İlk Kalıcı Üs</h1>
        <div class="brand-sub">
          <span title="Bölge">${region.name}</span>
          <span class="bs-item" title="Gün (Oyun: 10 günlük görev)">${icon('day', 12)}Gün <b>${state.day}/${GAME.totalDays}</b></span>
          <span class="bs-item" title="Mürettebat">${icon('crew', 12)}Mürettebat: <b>${state.crew}</b></span>
        </div>
      </div>
    </div>
    <section class="hud-group life" aria-label="Yaşam göstergeleri">
      <h2>Yaşam</h2>
      <div class="metrics">${life}</div>
    </section>
    <section class="hud-group energy" aria-label="Enerji göstergesi">
      <h2>Enerji</h2>
      <div class="metrics">${energy}</div>
    </section>
    <section class="hud-group mission" aria-label="Görev göstergeleri">
      <h2>Görev</h2>
      <div class="metrics">${success}${science}</div>
    </section>
    <div class="hud-actions">
      <div class="icon-btns">
        ${dataChip()}
        <button class="icon-btn" data-action="sound" title="${sound ? 'Sesi kapat' : 'Sesi aç'}" aria-label="${sound ? 'Sesi kapat' : 'Sesi aç'}">${icon(sound ? 'soundOn' : 'soundOff', 16)}</button>
        <button class="icon-btn" data-action="save" title="Kaydet: oyunu bu tarayıcıya kaydet" aria-label="Kaydet">${icon('save', 16)}</button>
        <button class="icon-btn" data-action="help" title="Nasıl oynanır?" aria-label="Nasıl oynanır?">${icon('help', 16)}</button>
        <button class="icon-btn" data-action="info" title="Bilgi ve kaynaklar: hangi veriyi neden kullandık?" aria-label="Bilgi">${icon('info', 16)}</button>
        <button class="icon-btn" data-action="menu" title="Ana menü (oyun kaydedilir)" aria-label="Menü">${icon('menu', 16)}</button>
      </div>
      <div class="src-legend" title="Her sayının yanındaki işaret, sayının nereden geldiğini gösterir">${badge('NASA')}<span>NASA verisi</span>${badge('Oyun')}<span>oyun değeri</span></div>
    </div>`;
}

export function renderEventBar(state) {
  const entries = eventEntries(state);
  if (!entries.length) return { show: false, tone: '', html: '' };
  const tone = entries.some((e) => e.id === 'solarStorm' && e.tone === 'active')
    ? 'active'
    : entries.some((e) => e.tone === 'night') ? 'night' : 'warn';
  const html = entries.map((e) => `
    <div class="event-item" title="Etkilenecek: ${e.affected}">
      <span class="event-pill">${e.pill}</span>
      <span class="event-detail">${e.detail}</span>
    </div>`).join('');
  return { show: true, tone, html };
}

export function renderBottom(state) {
  const prompt = shouldAskEndDay(state);
  const building = state.structures.filter((s) => s.status === 'building');
  const chips = building.map((s, idx) => {
    const running = idx < GAME.maxConcurrentBuilds;
    const spec = STRUCTURES[s.type];
    const prog = running ? Math.min(100, ((spec.buildHours - s.remainingHours) / spec.buildHours) * 100) : 0;
    const tip = `${structureName(s.type)}: ${running ? `${Math.ceil(s.remainingHours)} saat kaldı` : 'sırada (aynı anda en fazla 2 inşaat)'}`;
    return `
      <div class="queue-chip ${running ? '' : 'waiting'}" title="${tip}">
        <img class="q-thumb" src="${thumbUrl(s.type)}" alt="" loading="lazy">
        <span class="q-body">
          <span class="queue-chip-top"><b>${structureName(s.type)}</b><span>${running ? `${Math.ceil(s.remainingHours)} sa` : 'sırada'}</span></span>
          <span class="qbar"><i style="width:${prog.toFixed(0)}%"></i></span>
        </span>
      </div>`;
  }).join('');
  const ticks = Array.from({ length: GAME.dayHours }, (_, i) => `<i class="${i < Math.round(state.hoursLeft) ? 'on' : ''}"></i>`).join('');

  return `
    <div class="timeblock">
      <div class="time-head"><span>${icon('clock', 13)}Kalan saat</span><strong>${Math.round(state.hoursLeft)} / ${GAME.dayHours}</strong></div>
      <div class="hour-track" aria-hidden="true">${ticks}</div>
      ${prompt.show ? `<div class="endday-hint">${prompt.text}</div>` : ''}
    </div>
    <div class="queue-block">
      <span class="queue-title">${icon('build', 13)}İnşaat</span>
      <div class="queue-chips">
        ${chips || '<span class="queue-empty">Şu an inşaat yok. Aynı anda 2 yapı yapılabilir.</span>'}
      </div>
    </div>
    <div class="endday-wrap">
      <button class="btn btn-primary btn-endday" data-action="end-day" title="Kalan saatleri geçir ve günü kapat (Enter)">Günü bitir <span class="kbd">⏎</span></button>
      <span class="endday-note">Yüzdeler oyun puanıdır</span>
    </div>`;
}
