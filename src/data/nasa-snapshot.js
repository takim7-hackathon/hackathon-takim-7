// Gerçek veri kopyası (KAYITLI). Kural: kit/4-VERI-KAYNAKLARI.md §1–3.
// Oyun dış istek yapmaz; bu dosya gömülü kopyadır (internetsiz yedek demo için de yeterli).
// verified=false olan değerler ekranda "Oyun" rozetiyle gösterilir (altın kural 2 ve 10).
export const SNAPSHOT = {
  "snapshotDate": "2026-12-15",
  "mode": "KAYITLI",
  "records": {
    "crewDaily": {
      "label": "Mürettebat günlük tüketimi (kg/kişi/gün)",
      "values": { "o2": 0.82, "water": 4.35, "food": 1.51, "co2": 1.04 },
      "source": "NASA BVAD · 2018 sürümü (Anderson ve ark. 2018; K-032, K-051)",
      "url": "https://www.frontiersin.org/journals/space-technologies/articles/10.3389/frspt.2024.1461389/full",
      "compareRev2": "https://ntrs.nasa.gov/citations/20210024855",
      "readVia": "https://www.frontiersin.org/journals/space-technologies/articles/10.3389/frspt.2024.1461389/full",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true,
      "note": "Su = toplam su (içme + hijyen vb.), yiyecek = ambalajsız. Sayılar Frontiers 2025 makalesi üzerinden okundu (BVAD 2018). CO2 simülasyonda kullanılmıyor. O2, CO2 ve su makalede birebir okundu; yiyecek 1,51 yalnızca özet düzeyinde doğrulandı. BVAD Rev 2 (Şub 2022) Tablo 3-31 farklı değerler verir (O2 0,895 · CO2 1,085 · içilebilir su 3,217 · yiyecek 0,800 kuru); kitteki 0,89 ve 1,08 bu sürümdendir (K-051)."
    },
    "resupplyDelay": {
      "label": "İkmal gecikmesi (dayanak)",
      "values": {},
      "source": "NASA OIG IG-15-023 (8 ayda 3 kargo uçuşu kaybı) ve IG-18-016 (K-031)",
      "url": "https://oig.nasa.gov/wp-content/uploads/2024/02/ig-15-023.pdf",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true,
      "note": "Gerçek ikmal uçuşları gecikebilir; oyundaki 2 günlük gecikme (5. gün yerine 7. gün) Oyun değeridir."
    },
    "waterRecovery": {
      "label": "ISS su geri kazanımı",
      "values": { "ratio": 0.98 },
      "source": "NASA · ISS su geri kazanımı (%98)",
      "url": "https://www.nasa.gov/missions/station/iss-research/nasa-achieves-water-recovery-milestone-on-international-space-station/",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true
    },
    "reactorDistance": {
      "label": "Fisyon reaktörü kullanıcılardan uzaklık",
      "values": { "km": 1 },
      "source": "NTRS 20220004670 · A Deployable 40 kWe Lunar Fission Surface Power Concept (NETS-2022)",
      "url": "https://ntrs.nasa.gov/citations/20220004670",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true,
      "note": "Özet: reaktör 'en az bir km' uzağa konur (çalışma varsayımı). Oyunda 3 kareye ölçeklendi (Oyun)."
    },
    "fissionPower": {
      "label": "Fisyon yüzey gücü sınıfı",
      "values": { "kWe": 40 },
      "source": "NASA Fission Surface Power",
      "url": "https://www.nasa.gov/exploration-systems-development-mission-directorate/fission-surface-power/",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true
    },
    "landingDust": {
      "label": "İniş tozu: Apollo 12 – Surveyor 3 uzaklığı",
      "values": { "m": 163 },
      "source": "LPI Apollo 12 iniş alanı + NTRS 20120008741",
      "url": "https://www.lpi.usra.edu/lunar/missions/apollo/apollo_12/landing_site/",
      "fetchedAt": "2026-12-15",
      "license": "Olgu (sayı) alındı; metin kopyalanmadı. NTRS: kamu malı",
      "verified": true
    },
    "lunarNight": {
      "label": "Ay gecesi",
      "values": { "days": 14 },
      "source": "NASA Moon Facts + TÜBİTAK UZAY sunumu",
      "url": "https://science.nasa.gov/moon/facts/",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true,
      "note": "Kutupta süre değişir. Oyunda 7–8. gün 'uzun gece' olayına kısaltıldı (Oyun)."
    },
    "solarStormShelter": {
      "label": "Güneş parçacık olayı sığınağı",
      "values": {},
      "source": "NTRS 20150001237 · RadWorks fırtına sığınakları",
      "url": "https://ntrs.nasa.gov/citations/20150001237",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true
    },
    "isru": {
      "label": "Kutup suyuyla Ay ISRU",
      "values": {},
      "source": "NTRS 20205008303",
      "url": "https://ntrs.nasa.gov/citations/20205008303",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true
    },
    "regions": {
      "label": "Artemis III aday bölgeleri",
      "values": { "names": ["Slater Plain", "Malapert Massif", "Nobile Rim 1", "Peak near Cabeus B"] },
      "source": "NASA RELEASE24-136 (28 Eki 2024)",
      "url": "https://www.nasa.gov/news-release/nasa-provides-update-on-artemis-iii-moon-landing-regions/",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true,
      "note": "Bölge ölçüt sayıları (eğim, aydınlanma, buz, iri kaya, düz alan) Moon Trek'ten alınmadı; ekranda yalnız yön gösterilir."
    },
    "cabeusIce": {
      "label": "Cabeus su buzu",
      "values": {},
      "source": "NASA LCROSS",
      "url": "https://science.nasa.gov/mission/lcross/",
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": true
    },
    "terrain": {
      "label": "Ay arazisi (yükseklik)",
      "values": { "resolutionM": 40, "patchKm": 6 },
      "source": "NASA GSFC PGDA · LRO LOLA güney kutbu yükseklik haritası LDEM_80S_40MPP_ADJ (Barker ve ark. 2023, Planet. Sci. J. 4, 183); bölge merkezleri USGS (McClernan 2024, doi:10.5066/P1MEQ6UK)",
      "url": "https://pgda.gsfc.nasa.gov/products/90",
      "fetchedAt": "2026-12-20",
      "license": "ABD hükümeti eseri, kamu malı (NASA, USGS)",
      "verified": true,
      "note": "Her bölge için 6 km × 6 km gerçek arazi (40 m/piksel), yükseklik abartısı yok. Üssün kurulduğu 600 m'lik saha, bölge merkezine 1,25 km içindeki en düz yere konup düzlendi (Oyun: saha hazırlığı). Gökyüzü için ayrı kayda bak. 40 m'den küçük kraterler, kayalar, zemin renk farkı ve ince doku veride yoktur; görsel ayrıntı olarak bölgeye göre sabit rastgele eklendi (Oyun, K-056). Güneş 10° yükseklikte (gerçekte kutupta ~1,5°; okunurluk için, Oyun); arazinin gölgesi gerçek yükseklikten hesaplanır, üs sahası güneşli kabul edilir."
    },
    "earthSky": {
      "label": "Dünya ve gökyüzü",
      "values": { "earthAngularDeg": 1.9, "sunAngularDeg": 0.53, "maxLatitudeLibrationDeg": 6.68 },
      "source": "NASA Earth Observatory · Blue Marble Next Generation, Ocak 2004 (Reto Stöckli, NASA GSFC); Dünya'nın kutuptan görünüşü: NASA SVS 4944 ve 5199",
      "url": "https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/",
      "fetchedAt": "2026-12-23",
      "license": "NASA görseli; kaynak gösterilir: NASA Earth Observatory",
      "verified": true,
      "note": "Dünya güney kutbundan ters görünür, ufka yakın durur ve ay boyunca alçalıp yükselir (NASA SVS). Oyun, Ay'ın güney kutbunun Dünya'ya 5° eğik olduğu bir günü gösterir (Oyun); yükseklik her bölgenin gerçek enlem ve boylamından hesaplanır. Slater Plain'den Dünya her zaman görünmez, bazı günler ufkun altında kalır. Bulutlar, yıldızların yeri ve Samanyolu temsilidir (Oyun). Gerçekte aydınlık Ay yüzeyindeki fotoğraflarda yıldızlar görünmez."
    }
  }
};

export const RECORDS = SNAPSHOT.records;

// Ekranda gösterilecek veri durumu etiketi: canlı istek yok, her zaman KAYITLI + tarih.
export function dataStatusLabel() {
  const [y, m, d] = SNAPSHOT.snapshotDate.split('-');
  return `${SNAPSHOT.mode} · ${d}.${m}.${y}`;
}
