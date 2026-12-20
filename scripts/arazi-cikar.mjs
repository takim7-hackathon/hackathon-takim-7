// Ay arazisi çıkarma betiği (yalnız hazırlık; oyun bu betiği çalıştırmaz).
// NASA PGDA LOLA güney kutbu yükseklik haritasından (40 m/piksel, bulut uyumlu GeoTIFF)
// 4 bölgemizin her biri için küçük bir kare okur, oyun sahnesi için
// public/terrain/<bölge>.bin (Float32 yükseklik) ve src/data/terrain-meta.js üretir.
// Dosyanın tamamı (685 MB) indirilmez: yalnız gereken parçalar HTTP Range ile okunur.
// İndirilen toplam bayt sayılır; SINIR aşılırsa betik durur.
//
// Çalıştırma: node scripts/arazi-cikar.mjs            (gerçek okuma)
//             node scripts/arazi-cikar.mjs --plan     (yalnız başlık: karo boyu ve tahmin)

import { fromUrl } from 'geotiff';
import { mkdirSync, writeFileSync } from 'node:fs';

const DEM_URL = 'https://pgda.gsfc.nasa.gov/data/LOLA_20mpp/LDEM_80S_40MPP_ADJ.TIF';
const SINIR = 6.5 * 1024 * 1024; // en fazla 6,5 MB indir (hesaplanan: ~5,5 MB)
const R = 1737400; // Ay yarıçapı (m), dosyanın izdüşümü (Moon2000_spole)

// Bölge merkezleri: USGS 1 km navigasyon ızgarasının merkezi (McClernan 2024,
// doi:10.5066/P1MEQ6UK), nasa-lunar-site-scout sites.yaml'dan alındı (20.12.2026).
const BOLGELER = {
  'slater-plain': { lat: -87.169725, lon: 125.459618 },
  'malapert-massif': { lat: -85.987196, lon: -0.236758 },
  'nobile-rim-1': { lat: -85.433807, lon: 37.327588 },
  'peak-near-cabeus-b': { lat: -83.651364, lon: -68.726263 },
};

// Sahne ölçeği: 1 sahne birimi = 50 m (12×12 ızgara = 600 m saha).
const BIRIM_M = 50;
const ARAZI_BIRIM = 120; // sahnedeki arazi kenarı (birim) → 6 km
const ADIM = 1; // 40 m piksel = 40 m ağ aralığı
const IZGARA_YARI = 6; // ızgara yarı genişliği (birim)
const DUZ_YARI = IZGARA_YARI + 1; // tamamen düz bölge
const GECIS = 8; // düzden doğal araziye geçiş (birim)

const plan = process.argv.includes('--plan');

let toplamBayt = 0;
globalThis.fetch = ((orig) => {
  const real = orig;
  return (url, opts) => (String(url).startsWith(DEM_URL) ? (async () => {
    const res = await real(url, opts);
    const buf = new Uint8Array(await res.arrayBuffer());
    if (res.status !== 206 && buf.byteLength > 64 * 1024) {
      throw new Error(`Sunucu parça yerine tüm dosyayı gönderiyor (durum ${res.status}); durduruldu.`);
    }
    toplamBayt += buf.byteLength;
    if (toplamBayt > SINIR) throw new Error(`İndirme sınırı aşıldı (${(toplamBayt / 1e6).toFixed(2)} MB); betik durduruldu.`);
    return new Response(buf, { status: res.status, headers: res.headers });
  })() : real(url, opts));
})(globalThis.fetch);

// Güney kutup stereografik (k0 = 1 kutupta): x = ρ sin λ, y = ρ cos λ
function kutupXY(lat, lon) {
  const phi = (lat * Math.PI) / 180;
  const lam = (lon * Math.PI) / 180;
  const rho = 2 * R * Math.tan(Math.PI / 4 + phi / 2);
  return [rho * Math.sin(lam), rho * Math.cos(lam)];
}

const tiff = await fromUrl(DEM_URL, { allowFullFile: false, cacheSize: 64 });
const img = await tiff.getImage();
const [ox, oy] = img.getOrigin();
const [rx, ry] = img.getResolution();
console.log(`Görüntü ${img.getWidth()}×${img.getHeight()} px · karo ${img.getTileWidth()}×${img.getTileHeight()} · çözünürlük ${rx} / ${ry} m · köken ${ox}, ${oy}`);
console.log(`Başlık için indirilen: ${(toplamBayt / 1024).toFixed(0)} KB`);

const pxKenar = Math.round((ARAZI_BIRIM * BIRIM_M) / Math.abs(rx)); // 300 px
if (plan) {
  const tw = img.getTileWidth();
  const karo = Math.ceil(pxKenar / tw) + 1;
  console.log(`Bölge başına ${pxKenar}×${pxKenar} px; en fazla ${karo}×${karo} karo okunur.`);
  process.exit(0);
}

mkdirSync('public/terrain', { recursive: true });
const meta = {};
const N = pxKenar / ADIM + 1; // ağ köşe sayısı (151)

for (const [id, b] of Object.entries(BOLGELER)) {
  const once = toplamBayt;
  const [mx, my] = kutupXY(b.lat, b.lon);
  const cx = (mx - ox) / rx; // piksel sütunu
  const cy = (my - oy) / ry; // piksel satırı (ry negatif)
  const x0 = Math.round(cx - pxKenar / 2);
  const y0 = Math.round(cy - pxKenar / 2);
  const ras = await img.readRasters({ window: [x0, y0, x0 + pxKenar + ADIM, y0 + pxKenar + ADIM], samples: [0] });
  const W = pxKenar + ADIM;
  const src = ras[0];

  // 2×2 ortalama → N×N ağ; satır = kuzeyden güneye (harita +y'den −y'ye)
  const h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      let s = 0;
      let c = 0;
      for (let dj = 0; dj < ADIM; dj++) for (let di = 0; di < ADIM; di++) {
        const v = src[(j * ADIM + dj) * W + (i * ADIM + di)];
        if (Number.isFinite(v) && v > -1e5) { s += v; c++; }
      }
      h[j * N + i] = c ? s / c : NaN;
    }
  }

  // Merkeze en yakın, en düz 600 m'lik pencereyi bul (yükseklik farkı en küçük)
  const birimPx = (BIRIM_M / Math.abs(rx)) / ADIM * 1; // 1 birim kaç ağ adımı (1,25)
  const izgPx = Math.round(DUZ_YARI * 2 * birimPx);
  const merkez = (N - 1) / 2;
  const ara = Math.round(25 * birimPx); // merkezden en çok 25 birim (1,25 km) kaydır
  let en = { skor: Infinity, ci: merkez, cj: merkez, ort: 0 };
  for (let cj = merkez - ara; cj <= merkez + ara; cj += 2) {
    for (let ci = merkez - ara; ci <= merkez + ara; ci += 2) {
      let mn = Infinity;
      let mxv = -Infinity;
      let s = 0;
      let c = 0;
      for (let j = Math.round(cj - izgPx / 2); j <= Math.round(cj + izgPx / 2); j++) {
        for (let i = Math.round(ci - izgPx / 2); i <= Math.round(ci + izgPx / 2); i++) {
          const v = h[j * N + i];
          if (!Number.isFinite(v)) continue;
          mn = Math.min(mn, v);
          mxv = Math.max(mxv, v);
          s += v;
          c++;
        }
      }
      const uzak = Math.hypot(ci - merkez, cj - merkez) / ara;
      const skor = (mxv - mn) * (1 + 0.5 * uzak);
      if (skor < en.skor) en = { skor, ci, cj, ort: s / c, fark: mxv - mn };
    }
  }

  // Seçilen pencere sahne merkezine gelecek biçimde yeniden örnekle (N×N), yükseklikleri
  // saha seviyesine göre (ort = 0) birime çevir, sahayı düzle ve kenara yumuşak geçiş ver.
  const out = new Float32Array(N * N);
  const kayI = en.ci - merkez;
  const kayJ = en.cj - merkez;
  const ornek = (fi, fj) => {
    const i = Math.min(N - 1, Math.max(0, fi));
    const j = Math.min(N - 1, Math.max(0, fj));
    const i0 = Math.floor(i);
    const j0 = Math.floor(j);
    const i1 = Math.min(N - 1, i0 + 1);
    const j1 = Math.min(N - 1, j0 + 1);
    const ti = i - i0;
    const tj = j - j0;
    const g = (a, c) => { const v = h[c * N + a]; return Number.isFinite(v) ? v : en.ort; };
    return (g(i0, j0) * (1 - ti) + g(i1, j0) * ti) * (1 - tj) + (g(i0, j1) * (1 - ti) + g(i1, j1) * ti) * tj;
  };
  let minY = Infinity;
  let maxY = -Infinity;
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const sx = (i - merkez) / birimPx; // sahne x (birim)
      const sz = (j - merkez) / birimPx; // sahne z (birim; +z = harita güneyi)
      const dogal = (ornek(i + kayI, j + kayJ) - en.ort) / BIRIM_M;
      const d = Math.max(Math.abs(sx), Math.abs(sz)) - DUZ_YARI; // kare saha
      const t = Math.min(1, Math.max(0, d / GECIS));
      const k = t * t * (3 - 2 * t); // yumuşak geçiş
      const y = dogal * k - 0.04 * (1 - k); // saha zeminin biraz altında (ızgara görünsün)
      out[j * N + i] = y;
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  }
  writeFileSync(`public/terrain/${id}.bin`, Buffer.from(out.buffer));

  // Sahanın gerçek konumu (pencere kaydırması dahil)
  const sahaX = mx + kayI * ADIM * rx;
  const sahaY = my + kayJ * ADIM * ry;
  const rho = Math.hypot(sahaX, sahaY);
  const sahaLat = -(90 - (2 * Math.atan(rho / (2 * R)) * 180) / Math.PI);
  const sahaLon = (Math.atan2(sahaX, sahaY) * 180) / Math.PI;
  meta[id] = {
    file: `terrain/${id}.bin`,
    n: N,
    size: ARAZI_BIRIM,
    unitM: BIRIM_M,
    siteLat: +sahaLat.toFixed(4),
    siteLon: +sahaLon.toFixed(4),
    siteReliefM: +en.fark.toFixed(1),
    reliefM: +((maxY - minY) * BIRIM_M).toFixed(0),
    // Dünya'nın yönü: kutuptan bakınca 0° boylamı (harita +y) yönündedir → sahne −z
    // döndürmesi: harita +y'nin sahnedeki açısı, bölge boylamına göre
    mapNorthDeg: 0,
  };
  console.log(`${id}: saha ${sahaLat.toFixed(3)}, ${sahaLon.toFixed(3)} · saha içi fark ${en.fark.toFixed(1)} m · arazi farkı ${meta[id].reliefM} m · indirilen ${((toplamBayt - once) / 1024).toFixed(0)} KB`);
}

const tarih = new Date().toISOString().slice(0, 10);
const js = `// OTOMATİK ÜRETİLDİ: scripts/arazi-cikar.mjs (${tarih}). Elle düzenleme.
// Kaynak: NASA GSFC PGDA, LOLA güney kutbu yükseklik haritası LDEM_80S_40MPP_ADJ (40 m/piksel),
// Barker ve ark. 2023, Planet. Sci. J. 4, 183, doi:10.3847/PSJ/acf3e1 · veri doi:10.60903/gsfcpgda-lola-spole
// Bölge merkezleri: USGS, McClernan 2024, doi:10.5066/P1MEQ6UK (1 km ızgara merkezi).
// Ölçek: 1 sahne birimi = ${BIRIM_M} m, yükseklik abartısı yok (×1). Saha (600 m) düzlenmiştir (Oyun).
export const TERRAIN_SOURCE = {
  name: 'NASA LRO LOLA · güney kutbu yükseklik haritası (40 m/piksel)',
  url: 'https://pgda.gsfc.nasa.gov/products/90',
  citation: 'Barker ve ark. 2023, Planet. Sci. J. 4, 183',
  regionsFrom: 'USGS · McClernan 2024, doi:10.5066/P1MEQ6UK',
  retrieved: '${tarih}',
  license: 'NASA / USGS kamu verisi (ABD kamu malı)',
};
export const TERRAIN = ${JSON.stringify(meta, null, 2)};
`;
writeFileSync('src/data/terrain-meta.js', js);
console.log(`Toplam indirilen: ${(toplamBayt / 1e6).toFixed(2)} MB`);
