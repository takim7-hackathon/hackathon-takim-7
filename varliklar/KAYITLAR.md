# Varlık kayıtları (Faz 3)

Her model buraya yazılır: ad, nasıl üretildi, tarih, görsel ve prompt (`kit/3-FAZLAR.md` Faz 3, adım 6).

**Model ekleme yolu (3D ekibi → kod):**
1. Görsel `eskizler/<id>.png` olarak kaydedilir.
2. Tripo çıktısı GLB, `varliklar/<id>.glb` olarak kaydedilir (ana kopya).
3. Aynı dosya `public/models/<id>.glb` olarak kopyalanır (yayında kullanılan).
4. `src/content/structures.json` (ya da astronot için `crew.json`) içinde ilgili satırın `"model"` alanına `"<id>.glb"` yazılır.
5. Aşağıdaki tabloda satır doldurulur. Hedef: model başına ~25 bin üçgen. Sahne sınırı aşan modeli konsolda uyarır.

6. Modeli `inceleme.html` sayfasında (`npm run dev` → `http://localhost:5173/inceleme.html`) döndürüp yakından kontrol et: kopuk, delik, cam, üçgen sayısı. Kusur varsa aşağıdaki "Bilinen kusurlar" sütununa yaz.
7. Yapının kapısı modelin +z yüzünde varsayılır (kapı kuralı K-038); model farklı yöne bakıyorsa kayıtta not düş.

**Harcanan kredi:** 0 (henüz üretim yok) · **Kredi sınırı:** 3D ekibinin kararı bekleniyor (K-015)
**Bilinen kusurlar:** —

| id | Yapı | Durum | Üretim (komut / araç) | Tarih | Görsel | Prompt | Üçgen | Kredi | Lisans |
|---|---|---|---|---|---|---|---|---|---|
| reactor | Reaktör | bekliyor | | | | | | | |
| battery | Batarya | bekliyor | | | | | | | |
| power-relay | Elektrik rölesi | bekliyor | | | | | | | |
| range-extender | Menzil genişletici | bekliyor | | | | | | | |
| life-support | Yaşam desteği | bekliyor | | | | | | | |
| sleep-quarters | Uyku alanı | bekliyor | | | | | | | |
| galley | Mutfak ve gıda deposu | bekliyor | | | | | | | |
| hygiene-exercise | Hijyen ve egzersiz | bekliyor | | | | | | | |
| greenhouse | Sera | bekliyor | | | | | | | |
| medbay | Revir | bekliyor | | | | | | | |
| corridor | Koridor | bekliyor | | | | | | | |
| airlock | Hava kilidi | bekliyor | | | | | | | |
| landing-pad | İniş alanı | bekliyor | | | | | | | |
| rover-garage | Rover garajı | bekliyor | | | | | | | |
| vehicle-park | Araç park | bekliyor | | | | | | | |
| road | Yol | bekliyor | | | | | | | |
| cargo-storage | Kargo deposu | bekliyor | | | | | | | |
| liquid-storage | Sıvı deposu | bekliyor | | | | | | | |
| water-recovery | Su geri kazanım | bekliyor | | | | | | | |
| water-refinery | Su rafinerisi | bekliyor | | | | | | | |
| central-hub | Merkez yapı | bekliyor | | | | | | | |
| cooling | Soğutma | bekliyor | | | | | | | |
| radiation-shelter | Radyasyon sığınağı | bekliyor | | | | | | | |
| science-station | Bilim istasyonu | bekliyor | | | | | | | |
| astronaut-1 | Astronot 1 | bekliyor | | | | | | | |
| astronaut-2 | Astronot 2 | bekliyor | | | | | | | |
| astronaut-3 | Astronot 3 | bekliyor | | | | | | | |
| astronaut-4 | Astronot 4 | bekliyor | | | | | | | |
