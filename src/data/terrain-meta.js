// OTOMATİK ÜRETİLDİ: scripts/arazi-cikar.mjs (2026-12-20). Elle düzenleme.
// Kaynak: NASA GSFC PGDA, LOLA güney kutbu yükseklik haritası LDEM_80S_40MPP_ADJ (40 m/piksel),
// Barker ve ark. 2023, Planet. Sci. J. 4, 183, doi:10.3847/PSJ/acf3e1 · veri doi:10.60903/gsfcpgda-lola-spole
// Bölge merkezleri: USGS, McClernan 2024, doi:10.5066/P1MEQ6UK (1 km ızgara merkezi).
// Ölçek: 1 sahne birimi = 50 m, yükseklik abartısı yok (×1). Saha (600 m) düzlenmiştir (Oyun).
export const TERRAIN_SOURCE = {
  name: 'NASA LRO LOLA · güney kutbu yükseklik haritası (40 m/piksel)',
  url: 'https://pgda.gsfc.nasa.gov/products/90',
  citation: 'Barker ve ark. 2023, Planet. Sci. J. 4, 183',
  regionsFrom: 'USGS · McClernan 2024, doi:10.5066/P1MEQ6UK',
  retrieved: '2026-12-20',
  license: 'NASA / USGS kamu verisi (ABD kamu malı)',
};
export const TERRAIN = {
  "slater-plain": {
    "file": "terrain/slater-plain.bin",
    "n": 151,
    "size": 120,
    "unitM": 50,
    "siteLat": -87.1783,
    "siteLon": 125.3535,
    "siteReliefM": 27.3,
    "reliefM": 767,
    "mapNorthDeg": 0
  },
  "malapert-massif": {
    "file": "terrain/malapert-massif.bin",
    "n": 151,
    "size": 120,
    "unitM": 50,
    "siteLat": -85.9727,
    "siteLon": -0.1421,
    "siteReliefM": 33.3,
    "reliefM": 877,
    "mapNorthDeg": 0
  },
  "nobile-rim-1": {
    "file": "terrain/nobile-rim-1.bin",
    "n": 151,
    "size": 120,
    "unitM": 50,
    "siteLat": -85.4326,
    "siteLon": 37.0463,
    "siteReliefM": 61.4,
    "reliefM": 1716,
    "mapNorthDeg": 0
  },
  "peak-near-cabeus-b": {
    "file": "terrain/peak-near-cabeus-b.bin",
    "n": 151,
    "size": 120,
    "unitM": 50,
    "siteLat": -83.6136,
    "siteLon": -68.6682,
    "siteReliefM": 70,
    "reliefM": 955,
    "mapNorthDeg": 0
  }
};
