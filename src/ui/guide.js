import { currentStep, carryOver, typeProgress } from '../sim/guide.js';
import { computeOperational } from '../sim/index.js';
import {
  GAME, EVENTS, RESUPPLY, MISSIONS, STRUCTURES, LOW_RESOURCE_RATIO,
} from '../sim/balance.js';
import { storageCaps } from '../sim/rates.js';
import {
  ENTRIES, ROLE, badge, structureName, missionGainText, resourceName,
} from './format.js';
import { icon, thumbUrl } from './icons.js';

// Görev rehberi ekranı (K-060): üstte tek cümlelik "şimdi yap" çubuğu, sağ panelde günün hedefi,
// 10 günlük takvim ve uyarılar. Öneriyi src/sim/guide.js üretir; burası yalnız yazıya döker.

const WHY = {
  reactor: 'Uzun gecede güneş kesilince ana güç kaynağın bu. Yapımı 2 gün sürer, ilk iş olsun.',
  road: 'Dış yapılar yola bağlanınca çalışır.',
  corridor: 'Yaşam yapıları koridora bağlanınca çalışır.',
  'life-support': 'Ekibin oksijenini üretir. Oksijen biterse oyun biter.',
  'water-recovery': 'Kullanılan suyun %98’ini geri kazanır. Suyun bitmesini önler.',
  'sleep-quarters': 'Uyku alanı yoksa moral her gün düşer.',
  'radiation-shelter': `${EVENTS.solarStorm.startDay}. gündeki güneş patlamasından ekibi korur.`,
  greenhouse: 'Yiyecek üretir. Yiyecek biterse oyun biter.',
  'water-refinery': 'Ay buzundan su çıkarır. Yapımı 2 gün sürer.',
  'landing-pad': 'İkmal gemisi yalnız çalışan bir iniş alanına inebilir.',
  airlock: 'Koridoru dışarıdaki yola bağlar. Ay’da havasız yüzeye yalnız buradan çıkılır.',
};
const why = (type) => WHY[type] || ROLE[type];

const DAY_GOALS = {
  1: ['Temeli at', 'Reaktör, yol, koridor ve yaşam desteğini başlat.'],
  2: ['Suyu ve uykuyu sağla', 'Su geri kazanım ve uyku alanını kuyruğa al.'],
  3: ['Sığınak ve sera', 'Radyasyon sığınağı 6. güne yetişmeli.'],
  4: ['Kendi suyunu çıkar', 'Su rafinerisi bugün açılıyor. Yolunu şimdiden hazırla.'],
  5: ['Patlamaya hazır ol', 'Yarın güneş patlaması var. Sığınak bitmiş olmalı.'],
  6: ['Güneş patlaması', 'Sığınak çalışıyorsa bugün kayıp yaşamazsın.'],
  7: ['Uzun gece başladı', 'Güneş yok. Güç reaktörden ve depodan gelir.'],
  8: ['Gecenin son günü', 'Enerjiyi izle, eksik yapılara devam et.'],
  9: ['Eksikleri tamamla', 'Son yapıların bugün kuyruğa girmesi gerekir.'],
  10: ['Son gün', 'Görevleri yap ve günü bitir. Sonuç açıklanacak.'],
};

// Şimdi ne yapmalı? Tek adım: başlık, neden, düğme.
export function stepInfo(state) {
  const step = currentStep(state);
  if (step.type && step.kind !== 'mission') {
    const name = structureName(step.type);
    const low = name.toLocaleLowerCase('tr');
    const text = {
      connect: [`${structureName(step.target)} için ${low} kur`, `${structureName(step.target)} şu an bağlı değil. Kapısının önüne ${low} gelince çalışır.`],
      extend: [`${name} ekle`, `${structureName(step.target)} için bağlı boş yer kalmadı. Hattı uzatınca yer açılır.`],
      join: ['Yolu hava kilidine uzat', 'Hava kilidi, koridor ile yolu birbirine bağlar.'],
      build: [`${name} kur`, why(step.type)],
    }[step.kind];
    return {
      step,
      thumb: thumbUrl(step.type),
      title: text[0],
      why: text[1],
      button: `<button class="btn btn-primary btn-sm" data-action="pick-type" data-type="${step.type}">Seç</button>`,
    };
  }
  if (step.kind === 'mission') {
    const m = MISSIONS[step.mission];
    return {
      step,
      thumb: thumbUrl(step.type),
      title: `Görev yap: ${m.name}`,
      why: `${m.hours} saat ve ${m.energy} kWh harcar, ${missionGainText(m)} kazandırır.`,
      button: `<button class="btn btn-primary btn-sm" data-action="mission" data-uid="${step.uid}" data-mission="${step.mission}">Yap</button>`,
    };
  }
  const building = state.structures.filter((s) => s.status === 'building').length;
  return {
    step,
    thumb: '',
    title: state.day >= GAME.totalDays ? 'Son günü bitir' : 'Günü bitir',
    why: building
      ? `Bugünlük iş tamam. Günü bitirince ${building} inşaat ilerler.`
      : 'Bugün yapılacak iş kalmadı.',
    button: '<button class="btn btn-primary btn-sm" data-action="end-day">Günü bitir</button>',
  };
}

// Yapı yerleştirildikten sonra: bu türden yeterince var mı, sırada ne var?
export function placedNotice(state, type) {
  const { have, need, enough } = typeProgress(state, type);
  const name = structureName(type);
  const next = stepInfo(state);
  const placed = new Set(state.structures.map((s) => s.type)).size;
  if (placed >= GAME.mandatoryCount && enough && have === need) {
    return { enough: true, done: true, title: `${GAME.mandatoryCount} yapının hepsi yerleştirildi`, text: 'Yeni yapı gerekmiyor. Günleri bitirince inşaatlar tamamlanır.' };
  }
  const then = next.step.kind === 'end-day' ? 'Bugünlük bu kadar, günü bitirebilirsin.' : `Sırada: ${next.title}.`;
  if (!enough) return { enough: false, title: `${name}: ${have}/${need}`, text: `${need - have} tane daha gerekecek. ${then}` };
  if (have > need) {
    return { enough: true, title: `${name}: yeterinden fazla (${have}/${need})`, text: next.step.type === type ? then : `Başarı için ${need} tane yetiyor. ${then}` };
  }
  return { enough: true, title: `${name} yeterli (${have}/${need})`, text: then };
}

export function coachHtml(state) {
  const s = stepInfo(state);
  return `
    ${s.thumb ? `<img class="coach-thumb" src="${s.thumb}" alt="">` : `<span class="coach-thumb coach-ico">${icon('flag', 20)}</span>`}
    <span class="coach-text"><small>Şimdi yap</small><strong>${s.title}</strong><span>${s.why}</span></span>
    ${s.button}
    <button class="icon-btn coach-close" data-action="guide-off" title="Rehberi kapat (sağ panelden yeniden açılır)" aria-label="Rehberi kapat">${icon('close', 14)}</button>`;
}

// 10 günlük takvim: geçen günler, bugün, olaylar
function calendarHtml(state) {
  const storm = EVENTS.solarStorm; const night = EVENTS.longNight;
  const mark = (d) => {
    if (d >= storm.startDay && d < storm.startDay + storm.duration) return ['storm', 'storm', storm.name];
    if (d >= night.startDay && d < night.startDay + night.duration) return ['night', 'moon', d === RESUPPLY.day ? `${night.name}; ikmal gemisi de bugün gelir` : night.name];
    if (d === GAME.totalDays) return ['final', 'flag', 'Görev sonu'];
    return ['', '', 'Sakin gün'];
  };
  const cells = Array.from({ length: GAME.totalDays }, (_, i) => {
    const d = i + 1; const [cls, ico, tip] = mark(d);
    const when = d < state.day ? 'past' : d === state.day ? 'today' : '';
    return `<span class="cal-day ${cls} ${when}" title="${d}. gün: ${tip}"><b>${d}</b>${ico ? icon(ico, 13) : '<i></i>'}</span>`;
  }).join('');
  return `
    <div class="calendar" role="img" aria-label="Bugün ${state.day}. gün. ${storm.startDay}. gün güneş patlaması, ${night.startDay} ve ${night.startDay + 1}. günler uzun gece.">${cells}</div>
    <div class="cal-legend"><span class="storm">${icon('storm', 12)}Patlama</span><span class="night">${icon('moon', 12)}Uzun gece</span><span class="final">${icon('flag', 12)}Bitiş</span></div>`;
}

// Yalnız gerçekten önemli uyarılar (en çok 3)
export function alerts(state, guideOn) {
  const out = [];
  const op = computeOperational(state.structures);
  const caps = storageCaps(state);
  for (const key of ['o2', 'water', 'food', 'energy']) {
    if (state.resources[key] < caps[key] * LOW_RESOURCE_RATIO) {
      out.push(`<b>${resourceName(key)} azaldı.</b> ${key === 'energy' ? 'Üretim yavaşlar.' : 'Biterse oyun biter.'}`);
    }
  }
  const storm = EVENTS.solarStorm;
  const shelter = state.structures.find((s) => s.type === 'radiation-shelter');
  const last = storm.startDay + storm.duration - 1;
  if (state.day >= STRUCTURES['radiation-shelter'].unlockDay && state.day <= last && !(shelter && op.has(shelter.uid))) {
    const d = storm.startDay - state.day;
    out.push(`<b>Güneş patlaması ${d > 0 ? `${d} gün sonra` : 'bugün'}.</b> Sığınak ${shelter ? 'henüz bitmedi' : 'kurulmadı'}.`);
  }
  const loose = state.structures.filter((s) => s.status === 'active' && !op.has(s.uid));
  if (loose.length) out.push(`<b>${loose.length} yapı bağlı değil.</b> ${structureName(loose[0].type)} çalışmıyor.`);
  const idle = -carryOver(state);
  const all = new Set(state.structures.map((s) => s.type)).size >= GAME.mandatoryCount;
  if (!guideOn && !all && state.day < GAME.totalDays && idle >= GAME.dayHours) out.push('<b>İnşaat ekibi boş kalacak.</b> Aynı anda 2 inşaat yürür; kuyruğa yapı ekle.');
  return out.slice(0, 3);
}

function upcomingHtml(state) {
  const have = new Set(state.structures.map((s) => s.type));
  const opens = Object.entries(STRUCTURES).filter(([t, v]) => v.unlockDay === state.day + 1 && !have.has(t)).map(([t]) => ENTRIES[t].name);
  return opens.length ? `<p class="insp-note"><b>Yarın açılacak:</b> ${opens.join(', ')}</p>` : '';
}

export function missionPanelHtml(state, guideOn) {
  const [title, text] = DAY_GOALS[state.day] || DAY_GOALS[GAME.totalDays];
  const op = computeOperational(state.structures);
  const done = new Set(state.structures.filter((s) => s.status === 'active' && op.has(s.uid)).map((s) => s.type)).size;
  const warn = alerts(state, guideOn);
  const items = [];
  if (!guideOn) {
    const s = stepInfo(state);
    items.push(`<div class="next-line"><span><small>Sıradaki iş</small>${s.title}</span><button class="btn btn-sm" data-action="guide-on">Rehberi aç</button></div>`);
  }
  return `
    <div class="insp-card goal-card">
      <div class="insp-kicker">${state.day}. günün hedefi</div>
      <h2 class="insp-title">${title}</h2>
      <p class="insp-desc">${text}</p>
      ${items.join('')}
      <div class="goal-progress">
        <div class="goal-row"><span>Çalışan yapı</span><b>${done} / ${GAME.mandatoryCount}</b></div>
        <span class="goal-bar"><i style="width:${((done / GAME.mandatoryCount) * 100).toFixed(0)}%"></i></span>
      </div>
    </div>
    ${warn.length ? `<div class="insp-card alert-card"><div class="insp-kicker">Dikkat</div><ul class="alert-list">${warn.map((w) => `<li>⚠ <span>${w}</span></li>`).join('')}</ul></div>` : ''}
    <div class="insp-card">
      <div class="insp-kicker">Görev takvimi ${badge('Oyun')}</div>
      ${calendarHtml(state)}
      ${upcomingHtml(state)}
    </div>`;
}

// Oyun başında ve "?" düğmesinde açılan dört adımlık anlatım
export function introHtml(inGame) {
  const steps = [
    ['build', 'Kur', 'Soldan bir yapı seç, sahada <b>yeşil kareye</b> tıkla. En iyi yer <b>sarı halkayla</b> işaretlidir.'],
    ['link', 'Bağla', 'Yaşam yapıları <b>koridora</b>, dış yapılar <b>yola</b> bitişik olmalı. İki hattı <b>hava kilidi</b> birleştirir. Bağlı olmayan yapı çalışmaz.'],
    ['clock', 'Günü bitir', 'Her işin bir saati var. Saat bitince günü bitir; inşaatlar ilerler. Aynı anda <b>2 inşaat</b> yürür, sıra boş kalmasın.'],
    ['storm', 'Hazırlan', `<b>${EVENTS.solarStorm.startDay}. gün</b> güneş patlaması: sığınak kur. <b>${EVENTS.longNight.startDay}–${EVENTS.longNight.startDay + EVENTS.longNight.duration - 1}. gün</b> uzun gece: reaktör ve batarya hazır olsun.`],
  ];
  const chain = ['sleep-quarters', 'corridor', 'life-support'].map((t) => `<img src="${thumbUrl(t)}" alt="${ENTRIES[t].name}" title="${ENTRIES[t].name}">`).join(`<i>${icon('link', 14)}</i>`);
  return `
    <div class="modal wide intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <h2 id="intro-title">Nasıl oynanır?</h2>
      <p class="modal-sub">Amaç: ${GAME.totalDays} günde ${GAME.mandatoryCount} yapıyı çalıştır ve <b>%${GAME.targetScore} başarıya</b> ulaş ${badge('Oyun')}. Oksijen, su ya da yiyecek biterse görev erken biter.</p>
      <ol class="intro-steps">
        ${steps.map(([ico, t, d], i) => `<li><span class="intro-ico">${icon(ico, 20)}</span><div><h3>${i + 1}. ${t}</h3><p>${d}</p></div></li>`).join('')}
      </ol>
      <div class="intro-chain">${chain}<span>Doğru bağlantı: iki yapının kapısı da koridora bakar.</span></div>
      <p class="insp-note">Fare: sol tık seç · sürükle döndür · tekerlek yakınlaştır · sağ tık vazgeç. Bir yapıya tıklayınca döndürebilir, taşıyabilir, sökebilirsin.</p>
      <div class="modal-actions">
        ${inGame ? '<button class="btn" data-action="guide-off-start">Rehbersiz oyna</button><button class="btn btn-primary" data-action="guide-start">Rehberle oyna</button>' : '<button class="btn btn-primary" data-action="close-modal">Anladım</button>'}
      </div>
    </div>`;
}

export function tomorrowHtml(state) {
  const g = DAY_GOALS[state.day];
  if (!g) return '';
  return `<div class="tomorrow"><span class="intro-ico">${icon('target', 18)}</span><div><small>${state.day}. günün hedefi</small><b>${g[0]}</b><p>${g[1]}</p></div></div>`;
}

