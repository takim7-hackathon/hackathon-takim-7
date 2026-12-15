# Tripo kredi planı (Faz 3 · öneri, takım onayı bekliyor)

Hazırlayan: veri araştırması ekibi · Tarih: 2026-12-15
Hedef: Tripo harcaması **en fazla 20 dolar (2000 kredi)**. Aşılmayacak.

## 1. Neden bu plan?

| Veri | Değer | Kaynak |
|---|---|---|
| Bir model, tahmini maliyet | 110 kredi | Ekibin yaptığı deneme (tahmin; gerçek değer `--dry-run` ile görülür) |
| 1 kredi | yaklaşık 0,01 dolar | `kit/3-FAZLAR.md` (Tripo API blogu) |
| Gereken model sayısı | 28 (24 yapı + 4 astronot) | K-008, K-010 |
| 28 modelin maliyeti | 3080 kredi = 30,80 dolar | 28 × 110 |
| 20 dolarlık sınır | 2000 kredi = **en çok 18 model** | 2000 / 110 |
| Hesaptaki bakiye (2026-12-15) | 1000 kredi = 10 dolar = 9 model | `tripo balance` |
| Eksik kredi | ~1000 kredi (10 dolar) yüklenmeli | 1980 − 1000 |

28 modelin hepsini Tripo'ya yaptırmak sınırı aşar. Çözüm: yalnızca şekli birbirinden farklı, NASA dayanağı olan yapıları Tripo ile üretmek; basit şekilleri kodla çizmek; benzerleri yeniden kullanmak.

## 2. Önerilen dağılım

### A. Tripo ile üretilecek: 18 model (≈1980 kredi ≈ 19,80 dolar)

| # | id | Yapı | Etiket | NASA dayanağı (`kit/4-VERI-KAYNAKLARI.md`) |
|---|---|---|---|---|
| 1 | reactor | Reaktör | NASA | Fisyon yüzey gücü |
| 2 | cooling | Soğutma | NASA | Radyatörle ısı atımı |
| 3 | battery | Batarya | NASA | Enerji depolama · NTRS 20220005105 |
| 4 | power-relay | Elektrik rölesi | NASA | Güç iletimi · NTRS 20220005105 |
| 5 | life-support | Yaşam desteği | NASA | ISS yaşam destek sistemi |
| 6 | water-recovery | Su geri kazanım | NASA | ISS su geri kazanımı (%98) |
| 7 | sleep-quarters | Uyku alanı | NASA | NASA-STD-3001 Cilt 2 |
| 8 | galley | Mutfak ve gıda deposu | NASA | NASA-STD-3001 Cilt 2 |
| 9 | hygiene-exercise | Hijyen ve egzersiz | NASA | NASA-STD-3001 Cilt 2 |
| 10 | medbay | Revir | NASA | NASA-STD-3001 Cilt 2 |
| 11 | airlock | Hava kilidi | NASA | NASA Moon Base sistemleri |
| 12 | landing-pad | İniş alanı | NASA | NASA Moon Base sistemleri |
| 13 | radiation-shelter | Radyasyon sığınağı | NASA | NTRS 20150001237 |
| 14 | water-refinery | Su rafinerisi | NASA | NTRS 20205008303 |
| 15 | science-station | Bilim istasyonu | NASA | NASA "Building the Moon Base" |
| 16 | central-hub | Merkez yapı | Oyun | Üssün ana düğümü; görsel olarak en önemli yapı |
| 17 | greenhouse | Sera | Oyun | Kapalı döngünün parçası; şekli diğerlerinden farklı |
| 18 | astronaut-1 | Astronot (tek model) | — | Mürettebat; 4 kez kullanılır (bkz. C) |

### B. Kredi harcamadan çözülecek: 7 yapı (kodla çizilir ya da yeniden kullanılır)

| id | Yapı | Etiket | Yöntem |
|---|---|---|---|
| range-extender | Menzil genişletici | Oyun | `power-relay` modeli uzatılıp renklendirilir |
| corridor | Koridor | NASA | Kodla: silindir tünel + halka flanş (düz / köşe / T parça) |
| road | Yol | Oyun | Kodla: düz yüzey + kenar işaretleri |
| vehicle-park | Araç park | Oyun | Kodla: açık platform + şarj direkleri |
| liquid-storage | Sıvı deposu | Oyun | Kodla: yalıtımlı silindir tank + borular |
| rover-garage | Rover garajı | Oyun | Kodla: yarım silindir hangar |
| cargo-storage | Kargo deposu | Oyun | Kodla: konteyner yığını |

(Sayım: 24 yapının 17'si Tripo ile (A tablosu, 1–17), 7'si bu şekilde çözülür. Astronot A tablosunda 18. modeldir.)

### C. Astronotlar

`astronaut-1` Tripo ile üretilir. `astronaut-2`, `astronaut-3`, `astronaut-4` aynı modelin renk ve ölçü farkıyla kullanılır (kodda). Böylece 3 model (330 kredi) tasarruf edilir.

## 3. Hesap özeti

| Kalem | Model | Kredi | Dolar |
|---|---|---|---|
| Tripo modelleri (A) | 18 | 1980 | 19,80 |
| Kodla / yeniden kullanım (B: 7 yapı, C: 3 astronot) | 10 | 0 | 0 |
| **Toplam** | **28 model karşılandı** | **1980** | **19,80** |
| Mevcut bakiye | | 1000 | 10,00 |
| **Yüklenmesi gereken** | | **≈1000** | **≈10,00** |

## 4. Dikkat: yeniden deneme payı yok

18 model tam sınıra denk geliyor. Bozuk çıkıp yeniden üretilen her model +110 kredi demek ve sınırı aşar. Önlemler:

1. **İlk modelde `--dry-run` çalıştırın ve 110 kredinin neyden oluştuğuna bakın** (doku kalitesi, poligon, seçenekler). Kit: "önce standart doku; HD doku yalnızca son modellerde". Komutun güncel seçenekleri için `tripo docs --topic commands/make`.
2. Model başı maliyet ~90 krediye inerse aynı bütçeye 22 model sığar ve yeniden deneme payı doğar.
3. Her üretimden önce `--dry-run`, her üretimden sonra `tripo balance`. Kalan kredi bu dosyanın altındaki tabloya yazılır.
4. Önce tek model denenir; olmadan toplu üretime geçilmez.
5. Sıra: önce **NASA etiketli yapılar** (1–15), sonra merkez yapı, sera, astronot. Kredi biterse eksik kalacak olanlar en az önemli olanlardır.

## 5. Karar kartı (Düzeltme Kartı)

Bu plan kitten ve bazı kararlardan sapar. `CLAUDE.md` gereği takım onaylamadan uygulanmaz.

```
KARAR: Tripo kredi sınırı (en fazla 20 dolar) ve model dağılımı
Etkilenen kararlar: K-010 (4 astronot modeli), kit Faz 3 ("yapıların hepsi Tripo ile üretilir")
Seçenek A (önerim): 18 model Tripo, 7 yapı + 3 astronot kodla ya da yeniden kullanım (bu dosya)
Seçenek B: Sınırı yükselt (30 dolar), 28 modelin hepsi Tripo
Seçenek C: Önce ilk model maliyetini gör (dry-run), plana ondan sonra karar ver
Kendi seçeneğini yazabilirsin.
```

Karar verilince `karar-gunlugu.md`'ye yazılır; eski kararlar "değişti" diye işaretlenir.

## 6. 3D ekibi için pratik adımlar

1. Karar kartını takımla netleştirin (A, B ya da C).
2. `tripo balance` çalıştırın; sonucu aşağıdaki tabloya yazın.
3. Listedeki ilk modeli (reactor) `eskizler/reactor.png` görseliyle `--dry-run` ile deneyin; gerçek krediyi tabloya yazın.
4. Maliyet uygunsa sırayla devam edin. Her modelden sonra `varliklar/KAYITLAR.md` satırını (kredi sütunu dahil) doldurun.
5. Kodla çizilecek yapılar için `KAYITLAR.md`'de "Üretim" sütununa "kodla" yazılır; kodu kod editörü yazar.

## 7. Kredi izleme

| Tarih | Olay | Harcanan | Kalan kredi |
|---|---|---|---|
| 2026-12-15 | Başlangıç bakiyesi | 0 | 1000 |

## 8. Karar günlüğünde bulunan sayı hatası

K-011 "15 NASA, 9 Oyun etiketi" diyor. `kit/2-GOREV-VE-CEKIRDEK.md` §4 tablosunu saydığımızda zorunlu 24'te **16 NASA, 8 Oyun** çıkıyor. Oyun etiketliler: Menzil genişletici, Sera, Rover garajı, Araç park, Yol, Kargo deposu, Sıvı deposu, Merkez yapı. K-011 düzeltilmeli (takım karar verir).
