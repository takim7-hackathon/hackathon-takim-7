# Varlık kayıtları (Faz 3)

Her model buraya yazılır: ad, nasıl üretildi, tarih, görsel ve prompt (`kit/3-FAZLAR.md` Faz 3, adım 6).

**Model ekleme yolu (3D ekibi → kod):**
1. Görsel `eskizler/<id>.png` olarak kaydedilir.
2. Tripo çıktısı GLB, `varliklar/<id>.glb` olarak kaydedilir (ana kopya).
3. Yayında kullanılan küçük kopya `public/models/<id>.glb`: `node scripts/model-kucult.mjs` üretir (K-064).
4. `src/content/structures.json` (ya da astronot için `crew.json`) içinde ilgili satırın `"model"` alanına `"<id>.glb"` yazılır.
5. Aşağıdaki tabloda satır doldurulur. Hedef: model başına ~25 bin üçgen. Sahne sınırı aşan modeli konsolda uyarır.

6. Modeli `inceleme.html` sayfasında (`npm run dev` → `http://localhost:5173/inceleme.html`) döndürüp yakından kontrol et: kopuk, delik, cam, üçgen sayısı. Kusur varsa aşağıdaki "Bilinen kusurlar" sütununa yaz.
7. Yapının kapısı modelin +z yüzünde varsayılır (kapı kuralı K-042); model farklı yöne bakıyorsa `structures.json` içinde `"yaw"` (derece) ile çevir ve kayıtta not düş (soğutma: ağız +x'te, `-90`).

**Harcanan kredi:** 870 (v3.1 üretimleri; ayrıntı `varliklar/kredi-kaydi-kisi*.csv`) · **Kredi sınırı:** 3D ekibinin kararı bekleniyor (K-015)
**Bilinen kusurlar:** —

| id | Yapı | Durum | Üretim (komut / araç) | Tarih | Görsel | Prompt | Üçgen | Kredi | Lisans |
|---|---|---|---|---|---|---|---|---|---|
| reactor | Reaktör | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 43e1e4ec) | 2026-12-18 | `eskizler/reactor-sade.webp` | `varliklar/ortak-prompt.md` #1 (görsel başka yapay zekayla, "basit geometri" eki) | ≤10000 (ayar) | 30 | Kendi görselimizden Tripo ile üretildi |
| battery | Batarya | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 6edd7a6b) | 2026-12-22 | `eskizler/battery.png` | görselden (image-to-model) | 9100 | 30 | Kendi görselimizden Tripo ile üretildi |
| power-relay | Elektrik rölesi | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 8f99d7f9) | 2026-12-22 | `eskizler/power-relay.png` | görselden (image-to-model) | 9214 | 30 | Kendi görselimizden Tripo ile üretildi |
| range-extender | Menzil genişletici | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 404bac2e) | 2026-12-22 | `eskizler/range-extender-duzeltilmis.png` | görselden (image-to-model) | 9416 | 30 | Kendi görselimizden Tripo ile üretildi |
| life-support | Yaşam desteği | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev d69ce45d) | 2026-12-22 | `eskizler/life-support.png` | görselden (image-to-model) | 9514 | 30 | Kendi görselimizden Tripo ile üretildi |
| sleep-quarters | Uyku alanı | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev e2f98c9a) | 2026-12-22 | `eskizler/sleep-quarters.webp` | görselden (image-to-model) | 8808 | 30 | Kendi görselimizden Tripo ile üretildi |
| galley | Mutfak ve gıda deposu | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 2c5cb452) | 2026-12-22 | `eskizler/galley.png` | görselden (image-to-model) | 8602 | 30 | Kendi görselimizden Tripo ile üretildi |
| hygiene-exercise | Hijyen ve egzersiz | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 088f612a) | 2026-12-22 | `eskizler/hygiene-exercise.png` | görselden (image-to-model) | 9322 | 30 | Kendi görselimizden Tripo ile üretildi |
| greenhouse | Sera | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 8d305db6) | 2026-12-22 | `eskizler/greenhouse.png` | görselden (image-to-model) | 8384 | 30 | Kendi görselimizden Tripo ile üretildi |
| medbay | Revir | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 8c968207) | 2026-12-22 | `eskizler/medbay.png` | görselden (image-to-model) | 9674 | 30 | Kendi görselimizden Tripo ile üretildi |
| corridor | Koridor | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 3f9d6614) | 2026-12-22 | `eskizler/corridor.png` | görselden (image-to-model) | 9714 | 30 | Kendi görselimizden Tripo ile üretildi |
| airlock | Hava kilidi | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev bd8cc61c) | 2026-12-22 | `eskizler/airlock.png` | görselden (image-to-model) | 7692 | 30 | Kendi görselimizden Tripo ile üretildi |
| landing-pad | İniş alanı | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev fb2f53fc) | 2026-12-22 | `eskizler/landing-pad-duzeltilmis.png` | görselden (image-to-model) | 9522 | 30 | Kendi görselimizden Tripo ile üretildi |
| rover-garage | Rover garajı | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 4dc16773) | 2026-12-22 | `eskizler/rover-garage.png` | görselden (image-to-model) | 8506 | 30 | Kendi görselimizden Tripo ile üretildi |
| vehicle-park | Araç park | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 61aae71b) | 2026-12-22 | `eskizler/vehicle-park.png` | görselden (image-to-model) | 8026 | 30 | Kendi görselimizden Tripo ile üretildi |
| road | Yol | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 8ac24d4f) | 2026-12-22 | `eskizler/road.png` | görselden (image-to-model) | 7798 | 30 | Kendi görselimizden Tripo ile üretildi |
| cargo-storage | Kargo deposu | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev a64d059e) | 2026-12-22 | `eskizler/cargo-storage.png` | görselden (image-to-model) | 8740 | 30 | Kendi görselimizden Tripo ile üretildi |
| liquid-storage | Sıvı deposu | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 72bb2f61) | 2026-12-22 | `eskizler/liquid-storage.webp` | görselden (image-to-model) | 9228 | 30 | Kendi görselimizden Tripo ile üretildi |
| water-recovery | Su geri kazanım | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 38105ff1) | 2026-12-22 | `eskizler/water-recovery.png` | görselden (image-to-model) | 9608 | 30 | Kendi görselimizden Tripo ile üretildi |
| water-refinery | Su rafinerisi | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 53d738b7) | 2026-12-22 | `eskizler/water-refinery.png` | görselden (image-to-model) | 9496 | 30 | Kendi görselimizden Tripo ile üretildi |
| central-hub | Merkez yapı | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 7251b680) | 2026-12-22 | `eskizler/central-hub.png` | görselden (image-to-model) | 9582 | 30 | Kendi görselimizden Tripo ile üretildi |
| cooling | Soğutma | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev a8022345) | 2026-12-22 | `eskizler/cooling.png` | görselden (image-to-model) | 9116 | 30 | Kendi görselimizden Tripo ile üretildi |
| radiation-shelter | Radyasyon sığınağı | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev b5f01e49) | 2026-12-22 | `eskizler/radiation-shelter.png` | görselden (image-to-model) | 9796 | 30 | Kendi görselimizden Tripo ile üretildi |
| science-station | Bilim istasyonu | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev a64768b9) | 2026-12-22 | `eskizler/science-station.png` | görselden (image-to-model) | 9746 | 30 | Kendi görselimizden Tripo ile üretildi |
| astronaut-1 | Astronot 1 | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 9484a7bd) | 2026-12-22 | `eskizler/astronaut-1.png` | görselden (image-to-model) | 9850 | 30 | Kendi görselimizden Tripo ile üretildi |
| astronaut-2 | Astronot 2 | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 9e20f7d4) | 2026-12-22 | `eskizler/astronaut-2.png` | görselden (image-to-model) | 9786 | 30 | Kendi görselimizden Tripo ile üretildi |
| astronaut-3 | Astronot 3 | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 5c2e96a0) | 2026-12-22 | `eskizler/astronaut-3.png` | görselden (image-to-model) | 9552 | 30 | Kendi görselimizden Tripo ile üretildi |
| astronaut-4 | Astronot 4 | üretildi | `tripo make --model tripo-v3.1 -p face_limit=10000 -p texture_quality=standard -p pbr=false` (görev 4b132b44) | 2026-12-22 | `eskizler/astronaut-4.png` | görselden (image-to-model) | 9914 | 30 | Kendi görselimizden Tripo ile üretildi |
