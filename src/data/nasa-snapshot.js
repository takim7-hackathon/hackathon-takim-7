// Gerçek veri kopyası (KAYITLI). Kural: kit/4-VERI-KAYNAKLARI.md §1–3.
// Oyun dış istek yapmaz; bu dosya gömülü kopyadır (internetsiz yedek demo için de yeterli).
// verified=false olan değerler ekranda "Oyun" rozetiyle gösterilir (altın kural 2 ve 10).
export const SNAPSHOT = {
  "snapshotDate": "2026-12-15",
  "mode": "KAYITLI",
  "records": {
    "crewDaily": {
      "label": "Mürettebat günlük tüketimi (kg/kişi/gün)",
      "values": { "o2": 0.89, "water": 2.79, "food": 1.76, "co2": 1.08 },
      "source": "NASA kütle dengesi (kit/4-VERI-KAYNAKLARI.md tablosu)",
      "url": null,
      "candidateUrls": [
        "https://ntrs.nasa.gov/citations/20230013896"
      ],
      "fetchedAt": "2026-12-15",
      "license": "ABD hükümeti eseri, kamu malı (NASA)",
      "verified": false,
      "note": "Birincil belge doğrulanamadı. Aday: NTRS 20230013896 (AIAA ASCEND 2023, 'Logistics Rates and Assumptions...', BVAD 2022'ye dayanır); PDF metni okunamadı. 0,89 O2 ve 2,79 su bu belgede geçiyor olabilir, 1,76 yiyecek eşleşmedi. Teyit edilene kadar ekranda 'Oyun' rozeti."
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
    }
  }
};

export const RECORDS = SNAPSHOT.records;

// Ekranda gösterilecek veri durumu etiketi: canlı istek yok, her zaman KAYITLI + tarih.
export function dataStatusLabel() {
  const [y, m, d] = SNAPSHOT.snapshotDate.split('-');
  return `${SNAPSHOT.mode} · ${d}.${m}.${y}`;
}
