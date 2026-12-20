import { STRUCTURES, MISSIONS, REGIONS } from '../sim/balance.js';
import { computeOperational, computeEfficiencies } from '../sim/index.js';
import {
  CATS, CAT, ENTRIES, IDS, ROLE, badge, signed, formatHours, effectLines, missionGainText,
  guidance, limitInfo, startCost, SIZE_LABEL, structureName, regionBars, REGION_INFO,
} from './format.js';
import { thumbUrl } from './icons.js';

export function renderPalette(state, view) {
  return CATS.map((cat) => {
    const items = IDS.filter((id) => ENTRIES[id].category === cat.id).map((id) => {
      const spec = STRUCTURES[id];
      const { limit, count } = limitInfo(state, id);
      const locked = spec.unlockDay > state.day;
      const limitReached = count >= limit;
      const cost = startCost(id);
      const unaffordable = state.hoursLeft < cost;
      const selected = view.selectedType === id;
      let reason = '';
      if (locked) reason = `${spec.unlockDay}. günde açılıyor`;
      else if (limitReached) reason = 'Adet sınırı dolu';
      else if (unaffordable) reason = `Bugün yeterli saat yok (${cost} saat gerekli)`;
      const right = locked
        ? `Gün ${spec.unlockDay}`
        : selected ? 'seçili' : (limit === Infinity ? `${count}` : `${count}/${limit}`);
      const sub = `${badge(ENTRIES[id].tag)}<span>${formatHours(spec.buildHours)} · ${cost} sa</span>`;
      return `
        <button class="pal-item ${selected ? 'selected' : ''} ${locked ? 'locked' : ''} ${!locked && (limitReached || unaffordable) ? 'blocked' : ''}"
          data-action="pick-type" data-type="${id}" data-reason="${reason}" style="--cat:${cat.color}"
          title="${ENTRIES[id].name}: ${ROLE[id]} İnşaat ${formatHours(spec.buildHours)}, başlatma ${cost} saat.${reason ? ` — ${reason}` : ''}">
          <span class="pal-thumb"><img src="${thumbUrl(id)}" alt="" loading="lazy">${locked ? `<em>G${spec.unlockDay}</em>` : ''}</span>
          <span class="pal-main">
            <span class="pal-name">${ENTRIES[id].name}</span>
            <span class="pal-sub">${sub}</span>
          </span>
          <span class="pal-right">${right}</span>
        </button>`;
    }).join('');
    return `<div class="pal-cat" style="--cat:${cat.color}"><i></i><span>${cat.name}</span></div>${items}`;
  }).join('');
}

function deltaRow(label, value, unit = '', digits = 1) {
  const cls = value > 0.049 ? 'pos' : value < -0.049 ? 'neg' : 'zero';
  const text = `${signed(value, digits)}${unit ? ` ${unit}` : ''}`;
  return `<div class="delta-row"><span>${label}</span><b class="${cls}">${text}</b></div>`;
}

function previewHtml(preview, hover) {
  if (!hover) {
    return '<p class="insp-note">Etkiyi görmek için ızgarada boş bir karenin üzerine gel. Yeşil kare uygun, kırmızı kare uygun değil.</p>';
  }
  if (!preview) return '<p class="insp-note">Bu kare için önizleme yok.</p>';
  if (!preview.can.ok) {
    return `<div class="insp-warn bad"><b>Bu kareye konamaz:</b> ${preview.can.reason}</div>`;
  }
  const d = preview.delta;
  const connection = preview.connected
    ? '<div class="insp-warn ok">Bağlantı var: kapı (sarı işaret) komşu düğüme döner, yapı çalışır.</div>'
    : '<div class="insp-warn warn">Bağlantı yok: bu karede yapı çalışmaz (gri kalır). Kapının bakacağı komşu kareye düğüm gerekir: yaşam alanına koridor/hava kilidi/merkez yapı, dış yapılara yol/röle/menzil genişletici.</div>';
  const zero = ['o2', 'water', 'food', 'energy', 'science', 'moraleDelta', 'score'].every((k) => Math.abs(k === 'score' ? d.score : k === 'moraleDelta' ? d.moraleDelta : d.net[k]) < 0.05);
  const rows = [
    deltaRow('Oksijen net', d.net.o2, 'kg/gün'),
    deltaRow('Su net', d.net.water, 'kg/gün'),
    deltaRow('Yiyecek net', d.net.food, 'kg/gün'),
    deltaRow('Enerji net', d.net.energy, 'kWh/gün'),
    deltaRow('Bilim', d.net.science, 'puan/gün'),
    deltaRow('Moral', d.moraleDelta, '/gün'),
    deltaRow('Başarı puanı', d.score, 'puan'),
  ].join('');
  return `${connection}
    <div class="delta-list">${rows}</div>
    <p class="insp-note">${zero ? 'Bağlanmayan yapı çalışmaz; etki sıfır görünür. ' : ''}Önizleme, yapı tamamlanmış ve bağlanmış varsayımıyla günlük net akışı gösterir.</p>`;
}

function placementInspector(state, view) {
  const type = view.selectedType;
  const entry = ENTRIES[type];
  const spec = STRUCTURES[type];
  const cat = CAT[entry.category];
  const cost = startCost(type);
  const effects = effectLines(type).map((e) => `<li><span>${e.label}</span><b>${e.value}</b></li>`).join('');
  return `
    <div class="insp-card">
      <div class="insp-kicker" style="--cat:${cat.color}"><i></i>${cat.name} · yeni yapı</div>
      <div class="insp-title-row">
        <img class="insp-thumb" src="${thumbUrl(type)}" alt="">
        <h2 class="insp-title">${entry.name}</h2>
        ${badge(entry.tag)}
      </div>
      <div class="insp-tags">
        <span class="chip">İnşaat ${formatHours(spec.buildHours)}</span>
        <span class="chip">Başlatma ${cost} saat</span>
        <span class="chip">${SIZE_LABEL[spec.size]} yapı</span>
      </div>
      <p class="insp-desc">${ROLE[type]}</p>
      <ul class="effect-list">${effects}</ul>
      ${entry.fact ? `<div class="fact-note"><span class="fact-kicker">Gerçek bilgi ${badge('NASA')}</span>${entry.fact.text}<span class="fact-src">Kaynak: ${entry.fact.source}</span></div>` : ''}
    </div>
    <div class="insp-card">
      <div class="insp-kicker">Yerleştirme önizlemesi · önce → sonra</div>
      ${previewHtml(view.preview, view.hover)}
      <div class="action-row">
        <button class="btn btn-sm" data-action="cancel-place">Yerleştirmeyi bırak <span class="sub">Esc · sağ tık</span></button>
      </div>
    </div>`;
}

function moveInspector(state, view) {
  const s = state.structures.find((it) => it.uid === view.moveUid);
  if (!s) return '';
  const spec = STRUCTURES[s.type];
  const cost = startCost(s.type);
  const check = view.moveCheck;
  let status;
  if (!view.hover) status = '<p class="insp-note">Taşımak için ızgarada boş bir hedef kareye tıkla.</p>';
  else if (check && !check.ok) status = `<div class="insp-warn bad"><b>Bu kareye taşınamaz:</b> ${check.reason}</div>`;
  else status = `<div class="insp-warn ok">Hedef uygun. Tıklayınca ${cost} saat harcanır ve yapı taşınır.</div>`;
  return `
    <div class="insp-card">
      <div class="insp-kicker">Taşıma modu</div>
      <div class="insp-title-row"><h2 class="insp-title">${structureName(s.type)}</h2></div>
      <div class="insp-tags"><span class="chip">Süre ${cost} saat</span><span class="chip">${formatHours(spec.buildHours)} inşaat</span></div>
      ${status}
      <div class="action-row">
        <button class="btn btn-sm" data-action="move-cancel">Taşımayı bırak <span class="sub">Esc · sağ tık</span></button>
      </div>
    </div>`;
}

function structureInspector(state, s, view) {
  const entry = ENTRIES[s.type];
  const spec = STRUCTURES[s.type];
  const cat = CAT[entry.category];
  const op = computeOperational(state.structures);
  const connected = op.has(s.uid);
  const active = s.status === 'active';
  const eff = active && connected ? (computeEfficiencies(state.structures).efficiency.get(s.uid) ?? 1) : null;
  const statusChip = !active
    ? `<span class="chip warn">İnşaat · ${Math.ceil(s.remainingHours)} saat kaldı</span>`
    : connected
      ? `<span class="chip ok">Çalışıyor · verim %${Math.round(eff * 100)}</span>`
      : '<span class="chip bad">Bağlı değil · çalışmıyor</span>';
  const effects = effectLines(s.type).map((e) => `<li><span>${e.label}</span><b>${e.value}</b></li>`).join('');
  const cost = startCost(s.type);

  const missions = Object.entries(MISSIONS).filter(([, m]) => m.structure === s.type);
  let missionHtml = '';
  if (missions.length) {
    const rows = missions.map(([id, m]) => {
      const reason = !active ? 'Yapı henüz inşa halinde'
        : !connected ? 'Yapı bağlı değil; önce koridor/yol ile bağla'
        : (s.usesToday || 0) >= 1 ? 'Bu yapı bugün görev yaptı'
        : state.hoursLeft < m.hours ? `Bugün yeterli saat yok (${m.hours} saat)`
        : state.resources.energy < m.energy ? `Yeterli enerji yok (${m.energy} kWh)`
        : '';
      return `<button class="btn btn-sm" data-action="mission" data-uid="${s.uid}" data-mission="${id}" ${reason ? 'disabled' : ''} title="${reason || 'Görev yap: saat ve enerji harcar'}">
        ${m.name} <span class="sub">${m.hours} sa · ${m.energy} kWh → ${missionGainText(m)}</span>
      </button>`;
    }).join('');
    missionHtml = `<h3 class="sub-h">Görevler (günde 1)</h3><div class="action-stack">${rows}</div>`;
  }

  const noHours = state.hoursLeft < cost;
  const noHoursTitle = noHours ? `Bugün yeterli saat yok (${cost} saat)` : `Hedef kare seç; ${cost} saat sürer`;
  const warning = active && !connected
    ? '<div class="insp-warn bad"><b>Bu yapı bağlı değil, çalışmıyor.</b> Kapısı (sarı işaret) uygun bir düğüme bakmalı: yaşam alanına koridor, hava kilidi ya da merkez yapı; dış yapılara yol, elektrik rölesi ya da menzil genişletici. “Döndür” (süresiz) ile kapıyı çevir, kapının önüne düğüm koy ya da yapıyı taşı.</div>'
    : '';
  const fact = entry.fact
    ? `<div class="fact-note"><span class="fact-kicker">Gerçek bilgi ${badge('NASA')}</span>${entry.fact.text}<span class="fact-src">Kaynak: ${entry.fact.source}</span></div>`
    : '';

  return `
    <div class="insp-card">
      <div class="insp-kicker" style="--cat:${cat.color}"><i></i>${cat.name} · seçili yapı</div>
      <div class="insp-title-row">
        <img class="insp-thumb" src="${thumbUrl(s.type)}" alt="">
        <h2 class="insp-title">${entry.name}</h2>
        ${badge(entry.tag)}
      </div>
      <div class="insp-tags">${statusChip}<span class="chip">İnşaat ${formatHours(spec.buildHours)}</span>${spec.connector ? '<span class="chip">Bağlantı düğümü</span>' : ''}</div>
      ${warning}
      <p class="insp-desc">${ROLE[s.type]}</p>
      <ul class="effect-list">${effects}</ul>
      ${fact}
      <div class="action-row">
        <button class="btn btn-sm" data-action="rotate" data-uid="${s.uid}" title="90° döndür (kapı yönü değişir), süre almaz">Döndür</button>
        <button class="btn btn-sm" data-action="move-start" data-uid="${s.uid}" ${noHours ? 'disabled' : ''} title="${noHoursTitle}">Taşı <span class="sub">${cost} sa</span></button>
        <button class="btn btn-sm btn-danger" data-action="dismantle" data-uid="${s.uid}" ${noHours ? 'disabled' : ''} title="${noHours ? noHoursTitle : `Sök: ${cost} saat`}">Sök <span class="sub">${cost} sa</span></button>
      </div>
    </div>
    ${missionHtml ? `<div class="insp-card">${missionHtml}</div>` : ''}`;
}

// Bölge özet kartı (Faz 5 kartı A): tehdit ve kaynak için 4 kademeli çubuk; çarpanlardan türetilir (Oyun).
function regionCardHtml(state) {
  const r = REGIONS[state.regionId];
  const bars = regionBars(state.regionId).map((b) => `
    <div class="rbar">
      <span class="rbar-label">${b.label}</span>
      <span class="tiers ${b.cls}">${[1, 2, 3, 4].map((n) => `<i class="${n <= b.tier ? 'on' : ''}"></i>`).join('')}</span>
    </div>`).join('');
  return `
    <div class="insp-card">
      <div class="insp-kicker">Bölge · ${r.name} ${badge('Oyun')}</div>
      <div class="region-bars">${bars}</div>
      <p class="insp-note">${REGION_INFO[state.regionId].desc}. Çubuklar oyun çarpanlarından türetilir; NASA'nın seçim ölçütlerinden esinlenmiştir (Oyun).</p>
    </div>`;
}

function guidanceInspector(state) {
  const items = guidance(state);
  const list = items.length
    ? items.map((g) => `<li>${g.text}</li>`).join('')
    : '<li>Tüm temel yapılar çalışıyor. Görevlerle bilim puanı topla, hedef %80’in üstünde bitir.</li>';
  return `
    ${regionCardHtml(state)}
    <div class="insp-card">
      <div class="insp-kicker">Sıradaki işler</div>
      <ul class="guide-list">${list}</ul>
    </div>
    <details class="insp-card flat howto">
      <summary class="insp-kicker">Nasıl oynanır?</summary>
      <p class="insp-note">
        Soldaki paletten bir yapı seç (yanında inşaat süresi yazar), ızgarada yeşil kareye tıkla. Vazgeçmek için sağ tık ya da Esc.
        Yapının kapısı (sarı işaret) koridora/yola bakmalı. İnşaat kuyruğu gün içinde ilerler; saat biterse “Günü bitir”.
        Bir yapıya tıklayarak görev yap, döndür, taşı ya da sök. Kırmızı yanıp sönen kaynak %20’nin altına düştü; ⚠ işareti sorunlu yapıyı gösterir.
      </p>
      <div class="legend-row">
        ${badge('NASA')}<span>veri kaynaklı kural</span>
        ${badge('Oyun')}<span>takımın oyun değeri</span>
      </div>
    </details>`;
}

export function renderInspector(state, view) {
  if (view.moveUid) return moveInspector(state, view);
  if (view.selectedType) return placementInspector(state, view);
  if (view.selectedUid) {
    const s = state.structures.find((it) => it.uid === view.selectedUid);
    if (s) return structureInspector(state, s, view);
  }
  return guidanceInspector(state);
}
