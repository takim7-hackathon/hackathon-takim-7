# Oyun Kuralları (Faz 2 çıktısı)

Kaynak: `kit/2-GOREV-VE-CEKIRDEK.md` §5 ve `karar-gunlugu.md` (K-001–K-046; Faz 1 gözden geçirmesi K-030–K-032, Faz 5 K-034–K-046 dahil).
Her kuralın türü ayrı sütunda: **NASA** = gerçek veri/kaynaklı kural, **Oyun** = takımın oyun değeri.
Yüzdeler ve çarpanlar oyun puanıdır; ekranda "oyun kuralı" diye yazılır.

## 1. Çerçeve

| Kural | Değer | Türü | Kaynak / karar |
|---|---|---|---|
| Gezegen | Ay | NASA | K-001 · Artemis aday bölgeleri |
| Bölgeler | Malapert Massif, Nobile Rim 1, Slater Plain, Peak near Cabeus B · başlangıç: Slater Plain | NASA | K-004 · NASA Artemis aday iniş bölgeleri (LPSC 2026 ile doğrulandı) |
| Hikâye | "İlk kalıcı üs": 4 adaydan birini seç, buz → su → oksijen üret, uzun geceyi atlat; ikmal gemisi gecikiyor | Oyun | K-005, K-031 (gecikme fikri NASA OIG'ye dayanır, süresi Oyun) |
| Süre | 10 gün (zor) | Oyun | K-009 · gerçek Ay gecesi ~14 gün; oyunda kısaltılmış "uzun gece" olayı Faz 4'te |
| Mürettebat | 4 kişi | Oyun | K-010 · Artemis ekip büyüklüğüne yakın |
| Seviye | Zorunlu 24 yapı | Oyun | K-008 · jüri zorunlu 24'e bakar |

## 2. Günlük denge

| Kural | Değer / açıklama | Türü | Kaynak / not |
|---|---|---|---|
| Günlük akış | Her gün modüller oksijen, su, yiyecek ve güç üretir ya da tüketir | Oyun | Çekirdek kural 2. Dengede kullanılan tüketim sayıları Faz 4'te NASA BVAD sayılarıyla (K-032) |
| Sıfır kaynağı | Biri sıfıra inerse başarı yüzdesi hızla düşer; oksijen/su/gıda sıfırlanırsa oyun erken biter | Oyun | K-013 |
| Günlük tüketim (kişi başı) | O2 0,82 · CO2 1,04 · toplam su 4,35 · yiyecek 1,51 (ambalajsız) kg/gün · içme suyu 2,0 kg | NASA (içme suyu 2,0 kg dahil, K-052) | K-032, K-051 · NASA BVAD **2018 sürümü** (Anderson ve ark. 2018). İçme suyu 2,0: BVAD Rev 2 (2022) Tablo 3-31/4-20. Kitteki 0,89 ve 1,08 BVAD Rev 2'dendir (O2 0,895 · CO2 1,085) |
| Su geri kazanımı | %98 | NASA | NASA · ISS su geri kazanımı (`arastirma.md`) |
| Kapalı döngü | Buz → su rafinerisi → su → elektroliz → oksijen → yaşam desteği → su geri kazanım | NASA | NTRS 20205008303 (Kutup suyuyla Ay ISRU) + NASA · ISS su geri kazanımı (`arastirma.md`) |
| Moral | 0–100. Uyku/özel alan, egzersiz ve hijyen varsa her gün artar, yoksa düşer; düşük moral verimi düşürür | Oyun | Çekirdek kural 6 |

## 3. İnşaat ve zaman

| Kural | Değer | Türü | Kaynak / not |
|---|---|---|---|
| Tur | 1 tur = 1 gün = 24 saat. Kısa inşaatlar aynı gün içinde sırayla biter | Oyun | Kit §5 |
| Kuyruk | Yapı inşaat kuyruğuna girer; süre dolunca çalışır. İnşaat sırasında yer kaplar, çalışmaz | Oyun | Kit §5 |
| Kapasite | Aynı anda en fazla 2 inşaat | Oyun | Kit §5 · zorunlu 24 toplam ~18 inşaat-günü; 2 inşaatla 10 günde ~9. günde biter (denge testi Faz 4) |
| Açılma günü 1 | İniş alanı, reaktör, koridor, hava kilidi, yaşam desteği, uyku alanı, yol | Oyun | Kit §5 tablosu |
| Açılma günü 2 | Batarya, elektrik rölesi, su geri kazanım, mutfak ve gıda deposu, hijyen ve egzersiz, kargo deposu, merkez yapı | Oyun | Kit §5 tablosu |
| Açılma günü 3 | Sera, revir, sıvı deposu, araç park, rover garajı, soğutma, radyasyon sığınağı, bilim istasyonu | Oyun | Kit §5 tablosu |
| Açılma günü 4 | Su rafinerisi, menzil genişletici (üst seviyedeki yapılar bu oyunda yok, K-008) | Oyun | Kit §5 tablosu |
| Yapım: 2 saat | Koridor, yol, araç park | Oyun | Kit §5 |
| Yapım: 6 saat | Hava kilidi, elektrik rölesi, kargo deposu, sıvı deposu | Oyun | Kit §5 |
| Yapım: 12 saat | Batarya, su geri kazanım, hijyen ve egzersiz, soğutma, menzil genişletici | Oyun | Kit §5 |
| Yapım: 1 gün | Yaşam desteği, uyku alanı, mutfak ve gıda deposu, revir, sera, iniş alanı, rover garajı, merkez yapı, bilim istasyonu, radyasyon sığınağı | Oyun | Kit §5 |
| Yapım: 2 gün | Reaktör, su rafinerisi | Oyun | Kit §5 |

## 4. Bağlanma, komşuluk, mesafe (K-012)

| Kural | Değer / açıklama | Türü | Kaynak / not |
|---|---|---|---|
| Bağlan ya da çalışma | Modüller koridor ya da hava kilidiyle bağlanır. Bağlı olmayan modül gri görünür ve çalışmaz | NASA | Modüller düğüm ve hava kilidiyle bağlanır; üs tek küme olmak zorunda değildir |
| Komşuluk etkisi | Yan yana gelen modüller birbirinin verimini değiştirir, ±%20 | Oyun | Aşağıdaki 7 satır; temiz/kirli alan ilkesi NASA (NextSTEP) |
| Kapı kuralı (K-042) | Her yapının bir kapısı var; bağlantı düğümü kapı karesinde olmalı. Kapı yerleştirirken ve yeni düğüm konunca kendiliğinden komşu uygun düğüme döner; "Döndür" kapı yönünü değiştirir | Oyun | Site Faz 4 "bitti sayılır": koridorlar yapıların kapısına bağlanır |
| Reaktör mesafesi | Reaktör yaşam alanından en az 3 kare uzakta | NASA (ilke: ~1 km) · Oyun (3 kare) | NASA 40 kW FSP makalesi (NTRS 20220004670, 1 km kablo) ve Lunar Reactor-1 çağrısı (1 km'de yılda en fazla 5 rem); oyun ölçeği 3 kare |
| İniş alanı mesafesi | İniş alanı yaşam alanından en az 3 kare uzakta | NASA (ilke) · Oyun (3 kare) | Apollo 12 inişinde savrulan toz/taş ~160 m ötedeki Surveyor 3'ü aşındırdı (LPI Apollo 12); oyun ölçeği 3 kare (K-012) |

Komşuluk tablosu (kit §5, hepsi ±%20 Oyun değeri; temiz alan: uyku, mutfak/gıda deposu, bilim · kirli alan: hijyen, egzersiz):

| Yan yana | Etki |
|---|---|
| mutfak ve gıda deposu + uyku alanı | + |
| mutfak ve gıda deposu + bilim istasyonu | + |
| sera + su geri kazanım | + |
| sera + mutfak ve gıda deposu | + |
| mutfak + hijyen/egzersiz | − |
| uyku alanı + hijyen/egzersiz | − |
| güç (reaktör) + uyku alanı | − (mesafe kuralıyla uyumlu) |

## 5. Adet, sökme, taşıma, yön

| Kural | Değer | Türü |
|---|---|---|
| Adet sınırı | Koridor ve yol sınırsız (bedeli alan ve kütle). İniş alanı 1, merkez yapı 1, revir 1; reaktör, su rafinerisi, radyasyon sığınağı, bilim istasyonu 1–2. Diğerlerini mürettebat sayısı ve kütle bütçesi sınırlar | Oyun |
| Sökme | Küçük 1, orta 2, büyük 4 saat (K-017; kitteki "yapım süresinin dörtte biri" yerine). Malzeme ayrı kaynak olmadığı için geri gelmez | Oyun |
| Taşıma | Küçük 1, orta 2, büyük 4 saat (K-017; kitteki "yapım süresinin yarısı" yerine) | Oyun |
| Yön | Yapı 90 derece döner, süre almaz | Oyun |

## 6. Bölge etkileri

| Kural | Değer / açıklama | Türü | Kaynak / not |
|---|---|---|---|
| Bölge çarpanları | Seçilen bölge güneş verimini, su erişimini ve ısı kaybını değiştirir | NASA (yön) · Oyun (çarpan sayıları) | Çekirdek kural 5; çarpanlar Faz 4'te `src/sim/balance.js`'e yazılır |
| Güneşli sırt / krater kenarı | Güneş yüksek, su uzak; paneller güneşli sırtlara kurulur | NASA | NASA Ay üssü planı |
| Kalıcı gölge | Buz bol, güneş yok, ısı kaybı yüksek | NASA | Cabeus su buzu: NASA LCROSS |
| Başlangıç bölgesi | Slater Plain (düz ova, ilk oyun için kolay) | NASA | K-004 · arazi ölçüt sayıları (eğim, aydınlanma, buz olasılığı, iri kaya, düz alan) alınmayacak: K-054 (takım anketi, 7 oy B) ile bölge çubukları Oyun kalır, "NASA'nın seçim ölçütlerinden esinlenmiştir" notu eklendi |

## 7. Başarı ve oyun sonu (K-013)

| Kural | Değer | Türü |
|---|---|---|
| Başarı formülü | Yaşam desteği (O2/su/yiyecek karşılanma) %30 + yapı tamamlama (kurulan/24 × %30) + mürettebat kapasitesi %15 + enerji dengesi %15 + az ikmal %10 | Oyun |
| Hedef | Sürenin (10. gün) sonunda %80 | Oyun |
| Erken bitiş (kaybetme) | Oksijen, su ya da gıda sıfırlanırsa oyun erken biter, başarısız sayılır | Oyun |
| Oyun sonu raporu | "Zorunlu 24'ten X yapı tamamlandı", eksik yapılar ve kaybettirdiği puan; erken bitti ise ne bitti, neden | Oyun |
| Etiket | Ekranda "yüzdeler oyun puanıdır" notu bulunur | — |

## 8. Faz 4 kararları (K-016–K-029 · 15 Aralık 2026)

Kitin Faz 4 başı kartları, kullanıcının "yönergeye/kitteki gibi düzgün yap" talimatıyla kit önerilerine göre kapatıldı. Ayrıntı: `karar-gunlugu.md`.

| Konu | Seçim |
|---|---|
| Zaman modeli (K-016) | A · 24 saatlik gün + "Günü bitir"; zaman kendiliğinden akmaz (1x/2x yok) |
| İnşaat saati (K-017) | B · Açık: başlatma/taşıma/sökme küçük 1, orta 2, büyük 4 saat |
| İnşaat kuyruğu | Aynı anda en fazla 2 inşaat ilerler; sıradakiler bekler |
| Gün sonu sorusu (K-018) | Kalan saat ≤ 2 ya da kuyruk boş + günlük yaşam karşılanması ≥ %80 |
| Görev sistemi (K-019) | B · Yapı eylemleri: Sera toplama, Bilim ölçümü, Oksijen takviyesi (saat + enerji, günde 1) |
| Olaylar (K-020) | Güneş patlaması (6. gün; sığınak yoksa üretim ×0.75, moral −15) + Uzun gece (7–8. gün; güneş 0) |
| Kütle bütçesi · aşınma | Kapalı (K-021) · atlandı (K-008 zorunlu 24) |
| Depolama (K-022) | Taban O2 60, su 120, yiyecek 80, enerji 80; batarya +120 kWh, sıvı deposu +70 su, kargo +45 yiyecek, mutfak +25 yiyecek |
| Gece-gündüz · yerleştirilemez alan | Uzun gece olayı yeterli (K-023) · tüm ızgara açık (K-024) |
| Bölge çarpanları (K-025) | Slater 1.00/1.00/1.00 · Malapert 1.30/0.80/0.90 · Nobile Rim 1 1.15/0.95/1.00 · Cabeus B 0.70/1.40/1.20 (güneş/su/ısı) |
| Atlananlar (K-029) | 1x/2x, toz fırtınası, astronot adı/hareketi, aşınma-bakım, kütle bütçesi |

Denge sayıları (örnek Oyun değerleri) tek yerde: `src/sim/balance.js`. Çekirdek: `src/sim/` (saf JS; three.js ve DOM bilmez). Test: `npm test` (22 test; 10 günlük denge senaryosu kapı kuralı, BVAD tüketimi ve ikmal gecikmesiyle: zorunlu 24/24 yapı, hedef %80 aşılıyor). Gerçek veri kopyası: `src/data/nasa-snapshot.js`.

## 8b. Faz 5 kararları (K-034–K-046)

| Konu | Seçim |
|---|---|
| Ana menü (K-034) | A: Başla/Devam, Bilgi ve kaynaklar, Ayarlar; Kaydet oyun içinde |
| Açılış sahnesi · mini harita (K-035, K-036) | Olmasın · olmasın |
| Bölge özet kartı (K-037) | A: güneş, su erişimi, ısı ihtiyacı, risk çubukları (Oyun, çarpanlardan türetilir, K-045) |
| Gün sonu özeti (K-038) | A: en fazla 5 sayı, rozetli, "gün sonunda duraklat" |
| Yönlendirme · bilgi notları (K-039, K-040) | "Sıradaki işler" listesi · NASA yapılarında "Gerçek bilgi" notu |
| Canlılık (K-041) | Işık (bölge güneşi), gün-gece (uzun gece), yapı ışığı, iniş tozu |
| Göstergeler (K-043) | 3 grup; %20 altı kırmızı yanıp söner + sorunlu yapıda ⚠; göstergeye tıklayınca üretim/tüketim kırılımı; sağ tık vazgeç |
| Veri etiketi | "KAYITLI · 15.12.2026" (src/data kopyası); mürettebat tüketimi BVAD (K-032) ile NASA rozeti |

Nihai ekran tasarımı: `arayuz-rehberi.md` (arayüz tasarımcısı).

**Faz 1 gözden geçirmesinden Faz 4 koduna düşen işler (K-030–K-032):**
- **K-032 · tüketim sayıları (uygulandı):** `balance.js` içindeki `CREW_DAILY` artık NASA BVAD sayılarını kullanıyor: O2 0,82 · toplam su 4,35 · yiyecek 1,51 (ambalajsız). CO2 (1,04) simülasyonda kullanılmıyor. `tests/sim.test.js` beklenen değerleri yeni sayılara göre güncellendi; 20/20 test geçiyor, 10 günlük senaryoda puan 95,4 (değişmedi), en düşük su stoğu 27,3 kg (6. gün).
- **K-031 · ikmal gecikmesi (uygulandı, seçenek A · 2 gün):** ikmal planlanan 5. gün yerine 7. gün başında gelir (iniş alanı çalışıyorsa; 10 kg O2, 25 kg su, 20 kg yiyecek). 4. günden itibaren "İkmal gemisi gecikti, yeni varış 7. gün" uyarısı (`sim.resupplyWarning`); arayüzde olay şeridine ve "Sıradaki işler"e bağlandı. Gecikme süresi Oyun değeri; gerçek ISS gecikmeleri aylarca sürdü (NASA OIG IG-15-023). 21/21 test geçiyor; 10 günlük senaryoda puan 95,4, en düşük su 14,7 kg.
- **K-030 · veri kaynakları:** kaynak havuzu genişledi; yeni kaynaklar `karar-gunlugu.md` "Veri kaynakları" tablosunda.

## 9. Karar bağımlılıkları

| Seçim | Sonuç | Atlanan kartlar |
|---|---|---|
| K-008 · Zorunlu 24 | Üst seviye yapılar yok | Aşınma ve bakım, ekskavatör/dozer kapasite kartları (yalnız üst seviye) |
| K-001 · Ay | Ay bölgeleri ve verisi; uzun gece olayı sorulacak | Toz fırtınası olayı isteğe bağlı (Ay'da zayıf) |
| Görev sistemi C olmazsa | Astronot hareketi kartı Faz 3'te sorulmaz | Astronot hareketi (model duran kalır) |
| Zaman modeli A seçilirse | "Günü bitir" düğmesi; zaman kendiliğinden akmaz | 1x / 2x hız ayarı |
| İnşaat saati A seçilirse | İnşaat yalnız kuyrukta ilerler | Başlatma, taşıma, sökme saat değerleri |
| K-035 · Açılış sahnesi yok | Menüde "Açılışı izle" yok | — |
| K-036 · Mini harita yok | Harita göstergesi yok | Harita açıklaması (dolu, kesikli, gri, yerleştirilemez) |

Kaynak: `kit/2-GOREV-VE-CEKIRDEK.md` §12.
