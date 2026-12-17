# Tripo kredi planı (Faz 3 · revize: 24 yapı + 4 astronot, hepsi Tripo)

İlk öneri: veri araştırması ekibi, 2026-12-15 (en fazla 20 dolar, 18 model; git geçmişinde commit `c407a68`).
Revizyon: 2026-12-17 · 3D ekibinin isteği: "yönergede 4 astronot ve 24 yapı olarak revize et" (K-049). 18 modelli öneri **geçersiz**; kit (zorunlu 24 yapı) ve K-010 (4 ayrı astronot modeli) geçerli.

## 1. Hesap

| Veri | Değer | Kaynak |
|---|---|---|
| Gereken model sayısı | **28** (24 yapı + 4 astronot) | K-008, K-010, kit Faz 3 |
| Bir model, tahmini maliyet | 110 kredi | `--dry-run` (reaktör, uyku alanı, merkez yapı: üçü de 110; 2026-12-17) |
| 1 kredi | yaklaşık 0,01 dolar | `kit/3-FAZLAR.md` (Tripo API blogu) |
| 28 modelin maliyeti | **3080 kredi = 30,80 dolar** | 28 × 110 |
| Yeniden deneme payı (öneri %20) | ≈ 620 kredi ≈ 6,20 dolar | Bozuk çıkan modeli yeniden üretmek için |
| Önerilen toplam kredi | **≈ 3700 kredi ≈ 37 dolar** | 3080 + 620 |
| Hesaptaki bakiye (2026-12-17) | 1000 kredi = 10 dolar = 9 model | `tripo balance` |
| Eksik kredi | **≈ 2100 kredi (≈ 21 dolar)** payla birlikte ≈ 2700 kredi (≈ 27 dolar) yüklenmeli | 3080 − 1000; 3700 − 1000 |

Kit tahmini ("en az 20, önerilen 30 dolar; astronotlar +2 ile +6 dolar") ile tutarlıdır. Astronotlar yapılardan ucuz çıkabilir; ilk astronotta `--dry-run` ile doğrulanır.
**Kredi sınırı:** takım belirler (kural: günlükteki sınır aşılmaz). Önerim 37 dolar (payla birlikte). Sınır kararı karar günlüğüne yazılana kadar her üretim ayrıca onay ister.

## 2. Üretim listesi (28 model)

Dil: **M** metal modül (hizmet eden) · **R** regolit kabuk (hizmet edilen) · **G** geçiş (K-048, `varliklar/ortak-prompt.md`). Hazır promptlar o dosyadadır.

### Aşama 1 · Deneme üçlüsü (330 kredi)
| # | id | Yapı | Etiket | Dil |
|---|---|---|---|---|
| 1 | reactor | Reaktör | NASA | M (referans görsel: `eskizler/reactor.webp`) |
| 2 | sleep-quarters | Uyku alanı | NASA | R (referans görsel: `eskizler/sleep-quarters.webp`) |
| 3 | central-hub | Merkez yapı | Oyun | G (4 koridor ağızlı görsel bekleniyor; ızgaraya uyum için) |

Üçü vitrinde yan yana görülür; konsept tutmuyorsa ortak ekler düzeltilir, sonra devam edilir.

### Aşama 2 · NASA etiketli yapılar (14 model)
cooling (M) · battery (M) · power-relay (M) · life-support (M) · water-recovery (M) · water-refinery (M) · landing-pad (M) · galley (R) · hygiene-exercise (R) · medbay (R) · science-station (R) · radiation-shelter (koruyucu kabuk) · airlock (G) · corridor (G)

### Aşama 3 · Oyun etiketli yapılar (7 model)
greenhouse (R) · range-extender (M) · rover-garage (M) · vehicle-park (M) · road (M) · cargo-storage (M) · liquid-storage (M)

### Aşama 4 · Astronotlar (4 model)
astronaut-1 · astronaut-2 · astronaut-3 · astronaut-4: her biri ayrı model (K-010). Kitteki hazır prompt; ayırt etmek için yalnız kask ve omuzdaki ince şerit rengi değişir (ortak-prompt.md).

Sıra krediye göre bilinçli seçildi: kredi biterse eksik kalanlar en az önemli olanlardır (basit şekilli lojistik yapılar ve astronotlar). Model gelmeyen yer sahnede geçici blokla durur (vitrin hazır).

## 3. Hesap özeti

| Kalem | Model | Kredi | Dolar |
|---|---|---|---|
| Aşama 1 (deneme) | 3 | 330 | 3,30 |
| Aşama 2 (NASA yapıları) | 14 | 1540 | 15,40 |
| Aşama 3 (Oyun yapıları) | 7 | 770 | 7,70 |
| Aşama 4 (astronotlar) | 4 | 440 | 4,40 |
| **Toplam** | **28** | **3080** | **30,80** |
| Mevcut bakiye | | 1000 | 10,00 |
| **Yüklenmesi gereken (paysız)** | | **2080** | **20,80** |
| Önerilen yükleme (%20 paylı) | | ≈ 2700 | ≈ 27 |

## 4. Önlemler (üretimden önce)

1. İlk modelde `--dry-run` çalıştırın; 110 kredinin neyden oluştuğuna bakın (doku kalitesi, poligon). Kit: "önce standart doku; HD doku yalnızca son modellerde". Komutun güncel seçenekleri için `tripo docs --topic commands/make`.
2. Model başı maliyet ~90 krediye inerse 28 model ≈ 2520 kredi eder (yaklaşık 25 dolar).
3. Her üretimden önce `--dry-run`, her üretimden sonra `tripo balance`. Kalan kredi 7. bölümdeki tabloya yazılır.
4. Önce tek model denenir (Aşama 1); olmadan toplu üretime geçilmez.
5. Her üretim ayrıca kullanıcı onayıyla başlar; onaysız Tripo'da model üretilmez.
6. Zayıf görsel Tripo'ya gönderilmez: 3-4 görsel üretilip en temizi seçilir (`ortak-prompt.md` kontrol listesi).
7. Hoca önerisi (basit geometri, taslak deneme, grup üretimi): `--dry-run` denemesinde üçgen sayısı fiyatı değiştirmedi; **v3.1 modeli tahminen 30 kredi** (P2: 110). Kalite denenmeden karar verilmez; ilk model v3.1 ile üretilip vitrinde karşılaştırılır. Ayrıntı: `varliklar/paylasim-promptlar.md`.

## 5. Karar (K-049)

```
KARAR: Tripo model dağılımı
Seçenek A: 18 model Tripo, 7 yapı + 3 astronot kodla ya da yeniden kullanım (eski öneri, en fazla 20 dolar)
Seçenek B (seçildi): 24 yapı + 4 astronot, hepsi Tripo (28 model, ≈ 30,80 dolar, payla ≈ 37 dolar)
Seçenek C: Önce ilk modellerin maliyetini gör, sonra karar ver
```
Seçim: **B**. Kredi sınırı ayrıca belirlenecek (öneri 37 dolar). `karar-gunlugu.md` K-049.

## 6. 3D ekibi için pratik adımlar

1. `tripo balance` çalıştırın; sonucu 7. bölüm tablosuna yazın.
2. Aşama 1: reaktör (`eskizler/reactor.webp`), uyku alanı (`eskizler/sleep-quarters.webp`) ve 4 ağızlı merkez yapı görselini `--dry-run` ile deneyin; her üretim ayrıca onaylanır.
3. Maliyet uygunsa sırayla devam edin. Her modelden sonra `varliklar/KAYITLAR.md` satırını (kredi sütunu dahil) doldurun.
4. Kredi yetmezse sıradaki modeller (Aşama 3 ve 4) bekler; sahnede geçici blok görünür.

## 7. Kredi izleme

| Tarih | Olay | Harcanan | Kalan kredi |
|---|---|---|---|
| 2026-12-15 | Başlangıç bakiyesi | 0 | 1000 |
| 2026-12-17 | Reaktör, uyku alanı, merkez yapı için yalnız `--dry-run` (üretim yok) | 0 | 1000 |
| 2026-12-18 | Reaktör üretildi (v3.1, dokulu, 10 bin üçgen; tahmin 30, gerçek 30) | 30 | 970 |

## 8. Karar günlüğünde bulunan sayı hatası

K-011 "15 NASA, 9 Oyun etiketi" diyor. `kit/2-GOREV-VE-CEKIRDEK.md` §4 tablosunu saydığımızda zorunlu 24'te **16 NASA, 8 Oyun** çıkıyor. Oyun etiketliler: Menzil genişletici, Sera, Rover garajı, Araç park, Yol, Kargo deposu, Sıvı deposu, Merkez yapı. K-011 düzeltilmeli (takım karar verir).
