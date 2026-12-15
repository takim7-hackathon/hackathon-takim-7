import { GAME, SCORE, REGIONS, STRUCTURES } from '../sim/balance.js';
import { computeDailyRates, computeScore, storageCaps, shouldAskEndDay } from '../sim/index.js';
import {
  badge, num, signed, flowClass, eventEntries, structureName, CREW_TAG, dataChip,
} from './format.js';

function metricHtml({ label, tag, key, value, unit, pct, fill = '', flow, flowText, low = false, footRight, marker = '' }) {
  const w = Math.max(0, Math.min(100, pct));
  const click = key ? `data-action="breakdown" data-key="${key}" role="button" tabindex="0" title="Tıkla: üretim / tüketim kırılımı"` : '';
  return `
    <div class="metric ${low ? 'low' : ''} ${key ? 'clickable' : ''}" ${click}>
      <div class="metric-top">
        <span class="metric-label">${label} ${badge(tag)}</span>
        <span class="metric-value">${value}${unit ? ` <small>${unit}</small>` : ''}</span>
      </div>
      <div class="meter"><span class="meter-fill ${fill}" style="width:${w.toFixed(1)}%"></span>${marker}</div>
      <div class="metric-foot">
        <span class="flow ${flow === undefined ? 'flat' : flowClass(flow)}">${flowText || ''}</span>
        <span>${footRight || ''}</span>
      </div>
    </div>`;
}

export function renderHud(state) {
  const rates = computeDailyRates(state);
  const score = computeScore(state);
  const caps = storageCaps(state);
  const res = state.resources;
  const region = REGIONS[state.regionId];
  const pct = (v, cap) => (cap > 0 ? (v / cap) * 100 : 0);

  const life = [
    metricHtml({
      label: 'Oksijen', tag: CREW_TAG, key: 'o2', value: num(res.o2, 1), unit: 'kg',
      pct: pct(res.o2, caps.o2), flow: rates.net.o2,
      flowText: `${signed(rates.net.o2)} kg/gün`, low: pct(res.o2, caps.o2) < 20,
      footRight: `%${Math.round(pct(res.o2, caps.o2))} dolu`,
    }),
    metricHtml({
      label: 'Su', tag: CREW_TAG, key: 'water', value: num(res.water, 1), unit: 'kg',
      pct: pct(res.water, caps.water), flow: rates.net.water,
      flowText: `${signed(rates.net.water)} kg/gün`, low: pct(res.water, caps.water) < 20,
      footRight: `%${Math.round(pct(res.water, caps.water))} dolu`,
    }),
    metricHtml({
      label: 'Yiyecek', tag: CREW_TAG, key: 'food', value: num(res.food, 1), unit: 'kg',
      pct: pct(res.food, caps.food), flow: rates.net.food,
      flowText: `${signed(rates.net.food)} kg/gün`, low: pct(res.food, caps.food) < 20,
      footRight: `%${Math.round(pct(res.food, caps.food))} dolu`,
    }),
    metricHtml({
      label: 'Moral', tag: 'Oyun', value: num(state.morale, 0), unit: '/100',
      pct: state.morale, fill: 'morale', flow: rates.moraleDelta,
      flowText: `${signed(rates.moraleDelta)}/gün`, low: state.morale < 20,
      footRight: state.morale >= 60 ? 'verim ×1,00' : state.morale >= 35 ? 'verim ×0,90' : 'verim ×0,75',
    }),
  ].join('');

  const energy = metricHtml({
    label: 'Enerji', tag: 'Oyun', key: 'energy', value: num(res.energy, 1), unit: 'kWh',
    pct: pct(res.energy, caps.energy), fill: 'energy', flow: rates.net.energy,
    flowText: `${signed(rates.net.energy)} kWh/gün`, low: pct(res.energy, caps.energy) < 20,
    footRight: `üretim ${num(rates.production.energy, 0)} · tüketim ${num(rates.consumption.energy, 0)}`,
  });

  const success = metricHtml({
    label: 'Başarı', tag: 'Oyun', value: `${num(score.total, 1)}%`,
    pct: score.total, fill: 'success', flow: undefined,
    flowText: score.total >= GAME.targetScore ? 'hedefin üstünde' : `${num(SCORE.completion / GAME.mandatoryCount, 2)} puan/yapı`,
    low: false, footRight: `hedef %${GAME.targetScore}`,
    marker: `<span class="target-mark" style="left:${GAME.targetScore}%"></span>`,
  });

  return `
    <div class="hud-brand">
      <div class="brand-mark">T7</div>
      <div>
        <h1>İlk Kalıcı Üs</h1>
        <div class="brand-sub">${region.name} · Mürettebat: ${state.crew} · Gün ${state.day}/${GAME.totalDays}</div>
      </div>
    </div>
    <section class="hud-group life" aria-label="Yaşam göstergeleri">
      <h2>Yaşam</h2>
      <div class="metrics life-grid">${life}</div>
    </section>
    <section class="hud-group energy" aria-label="Enerji göstergesi">
      <h2>Enerji</h2>
      <div class="metrics energy-grid">${energy}</div>
    </section>
    <section class="hud-group mission grow" aria-label="Görev göstergeleri">
      <h2>Görev</h2>
      <div class="metrics mission-grid">
        ${success}
        <div class="metric note-line">
          <span>Gün <strong>${state.day}/${GAME.totalDays}</strong> ${badge('Oyun')}</span>
          <span>Bilim <strong>${num(res.science, 0)} puan</strong> ${badge('Oyun')}</span>
          <span>Mürettebat <strong>${state.crew} kişi</strong></span>
        </div>
      </div>
    </section>
    <div class="hud-actions">
      ${dataChip()}
      <button class="btn btn-ghost btn-sm" data-action="save" title="Oyunu bu tarayıcıya kaydet">Kaydet</button>
      <button class="btn btn-ghost btn-sm" data-action="info" title="Hangi veriyi neden kullandık?">Bilgi</button>
      <button class="btn btn-ghost btn-sm" data-action="menu" title="Ana menüye dön (oyun kaydedilir)">Menü</button>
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
    return `
      <div class="queue-chip ${running ? '' : 'waiting'}">
        <div class="queue-chip-top"><b>${structureName(s.type)}</b><span>${running ? `${Math.ceil(s.remainingHours)} sa` : 'sırada'}</span></div>
        <div class="qbar"><i style="width:${prog.toFixed(0)}%"></i></div>
      </div>`;
  }).join('');
  const ticks = Array.from({ length: GAME.dayHours }, (_, i) => `<i class="${i < Math.round(state.hoursLeft) ? 'on' : ''}"></i>`).join('');

  return `
    <div class="timeblock">
      <div class="time-head"><span>Kalan saat</span><strong>${Math.round(state.hoursLeft)} / ${GAME.dayHours}</strong></div>
      <div class="hour-track" aria-hidden="true">${ticks}</div>
      ${prompt.show ? `<div class="endday-hint">${prompt.text}</div>` : ''}
    </div>
    <div class="queue-block">
      <span class="queue-title">İnşaat kuyruğu</span>
      <div class="queue-chips">
        ${chips || '<span class="queue-empty">Kuyruk boş — soldaki paletten bir yapı seç.</span>'}
      </div>
    </div>
    <div class="endday-wrap">
      <button class="btn btn-primary btn-endday" data-action="end-day" title="Kalan saatleri geçir ve günü kapat">Günü bitir <span class="kbd">⏎</span></button>
      <span class="endday-note">Yüzdeler oyun puanıdır</span>
    </div>`;
}
