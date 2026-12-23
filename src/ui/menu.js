import {
  GAME, REGIONS, CREW_DAILY, WATER_RECOVERY_RATIO, SCORE, RESUPPLY,
} from '../sim/balance.js';
import {
  REGION_INFO, regionBars, num, badge, CREW_TAG, dataChip,
} from './format.js';
import { sourceRecordsHtml } from './modals.js';

export function renderMenu({ draftRegion = 'slater-plain', saved = null } = {}) {
  const cards = Object.entries(REGIONS).map(([id, r]) => {
    const info = REGION_INFO[id];
    const bars = regionBars(id).map((b) => `
      <div class="rbar">
        <span class="rbar-label">${b.label}</span>
        <span class="tiers ${b.cls}">${[1, 2, 3, 4].map((n) => `<i class="${n <= b.tier ? 'on' : ''}"></i>`).join('')}</span>
      </div>`).join('');
    return `
      <button class="region-card ${id === draftRegion ? 'selected' : ''}" data-action="pick-region" data-region="${id}" aria-pressed="${id === draftRegion}">
        <div class="region-top">
          <h3>${r.name}</h3>
          <span class="region-tag">${info.tag}</span>
        </div>
        <p class="region-desc">${info.desc}</p>
        <div class="region-bars">${bars}</div>
        <div class="region-mult">Güneş ×${num(r.solar, 2)} · Su ×${num(r.water, 2)} · Isı ×${num(r.heat, 2)}</div>
      </button>`;
  }).join('');

  const savedBtn = saved
    ? `<button class="btn btn-lg" data-action="continue">Devam et <span class="sub">· Gün ${saved.day}/${GAME.totalDays}</span></button>`
    : '';

  return `
    <div class="menu-inner">
      <header class="menu-head">
        <div>
          <p class="menu-kicker">Takım REGOLİT · EarthBase Hackathon 2026</p>
          <h1 class="menu-title">İlk Kalıcı Üs</h1>
          <p class="menu-lead">Ay’ın güney kutbunda ilk kalıcı üssü kur. 10 günde 24 yapıyı çalıştır, dört kişilik ekibi hayatta tut, %80 başarıya ulaş.</p>
        </div>
        <div class="menu-badge" aria-hidden="true"><span>${GAME.totalDays}</span><small>gün</small></div>
      </header>

      <section class="region-pick" aria-label="Bölge seçimi">
        <div class="section-head">
          <h2>Üssünü nereye kuracaksın?</h2>
          <p>Dördü de NASA’nın Artemis III aday bölgesi. İlk kez oynuyorsan Slater Plain’i seç. Çubuklar ve çarpanlar oyun değeridir.</p>
        </div>
        <div class="region-grid">${cards}</div>
      </section>

      <footer class="menu-foot">
        <div class="menu-cta">
          <button class="btn btn-primary btn-lg" data-action="start">Göreve başla</button>
          ${savedBtn}
          <button class="btn" data-action="help">Nasıl oynanır?</button>
          <button class="btn btn-ghost" data-action="opening">Açılışı izle</button>
          <button class="btn btn-ghost" data-action="info">Bilgi ve kaynaklar</button>
          <button class="btn btn-ghost" data-action="settings">Ayarlar</button>
          ${dataChip()}
        </div>
        <p class="menu-note">Yüzdeler ve çarpanlar oyun puanıdır. Veri kaynaklı kurallar “NASA”, takımın oyun değerleri “Oyun” rozetiyle gösterilir. Oyun her işlemde bu tarayıcıya kaydedilir (oyun içinde “Kaydet” de var); “Devam et” ile kaldığın günden sürdürürsün.</p>
      </footer>
    </div>`;
}

export function infoModalHtml() {
  return `
    <div class="modal wide" role="dialog" aria-modal="true" aria-labelledby="info-title">
      <h2 id="info-title">Hangi veriyi neden kullandık?</h2>
      <p class="modal-sub">Ay’da ilk kalıcı üs kurgusu gerçek NASA verilerine ve takımın oyun kararlarına dayanır. Ekrandaki her sayının yanında kaynağını gösteren bir rozet vardır: ${badge('NASA')} veri kaynaklı kural, ${badge('Oyun')} takımın oyun değeri.</p>
      <ul class="source-list">
        <li><b>Mürettebat tüketimi ${badge(CREW_TAG)}</b><span>Oksijen ${num(CREW_DAILY.o2, 2)} · su ${num(CREW_DAILY.water, 2)} · yiyecek ${num(CREW_DAILY.food, 2)} kg/kişi/gün (NASA BVAD; su = toplam su, yiyecek = ambalajsız).</span></li>
        <li><b>İkmal gecikmesi ${badge('Oyun')}</b><span>İkmal gemisi planlanan ${RESUPPLY.plannedDay}. gün yerine ${RESUPPLY.day}. gün gelir. Gerçek ISS ikmal uçuşları da gecikti (NASA OIG IG-15-023); gecikme süresi oyun değeri.</span></li>
        <li><b>Su geri kazanımı ${badge('NASA')}</b><span>Kullanılan suyun %${Math.round(WATER_RECOVERY_RATIO * 100)}’i geri kazanılır (su geri kazanım yapısı).</span></li>
        <li><b>Uzun gece ${badge('Oyun')}</b><span>Ay’da gece yaklaşık 14 gün sürer (NASA); oyunda 7–8. günler kısaltılmış “uzun gece” olayıdır.</span></li>
        <li><b>Reaktör mesafesi ${badge('NASA')}</b><span>NASA çalışmasında fisyon reaktörü kullanıcılardan en az 1 km uzakta; oyunda en az 3 kare ${badge('Oyun')}.</span></li>
        <li><b>Oyun kuralları ${badge('Oyun')}</b><span>10 gün · 4 mürettebat · 24 yapı · gün 24 saat · aynı anda 2 inşaat · komşuluk ±%20 · reaktör ve iniş alanına en az 3 kare · görev sistemi · bölge çarpanları · depolama. Başarı: yaşam %${SCORE.lifeSupport} + tamamlama %${SCORE.completion} + mürettebat %${SCORE.crewCapacity} + enerji %${SCORE.energy} + az ikmal %${SCORE.resupply}, hedef %${GAME.targetScore}.</span></li>
      </ul>
      <h3 class="sub-h">Veri kayıtları ${dataChip()}</h3>
      <ul class="source-list">${sourceRecordsHtml()}</ul>
      <div class="modal-note">Yüzdeler ve çarpanlar oyun puanıdır; gerçek NASA verisi değildir. NASA adı yalnızca veri kaynağı olarak geçer; logo, bayrak veya görev yaması kullanılmamıştır. Bölge ölçüt sayıları (eğim, aydınlanma, buz olasılığı, iri kaya, düz alan) gösterilmez; bölge çubukları ve çarpanları örnek oyun değeridir ve NASA'nın seçim ölçütlerinden esinlenmiştir (K-054).</div>
      <div class="modal-actions">
        <button class="btn btn-primary" data-action="close-modal">Kapat</button>
      </div>
    </div>`;
}
