# Takım REGOLİT · Görsel promptları (28 model, 3 kişi)

24 yapı + 4 astronot = 28 prompt. Herkes kendi bölümündekileri görsel üretici bir yapay zekaya verir. Her yapı için 3-4 görsel üretin, kontrol listesine göre en temizini seçin (liste en altta).

**Kredi tasarrufu (hocanın önerisi, K-050 öneri):** karmaşık detay Tripo kredisini artırmaz ama kötü model üretir; bu yüzden her promptun sonuna "basit geometri" cümlesi eklendi. Görseli bulanık değil net üretin (düşük çözünürlük Tripo'da kötü sonuç verir); hız için 2-3 görsel yeter.

Akış: görseli üret → seç → dosya adı `<id>.webp` (örnek: `reactor.webp`) → 3D ekibine gönder. Claude Code görseli `eskizler/` içine kaydeder, `--dry-run` ile kredi tahmini alır; Tripo'da üretim yalnızca onayla başlar.
Konsept: kapsül üs + regolit kabuk (K-048). Metal yapılar ve regolit yapılar farklı dilde yazıldı; promptları değiştirmeyin, yalnız detay eklemek gerekirse 3-4 detayı aşmayın.

---

## 1. KİŞİ · Güç ve sanayi (metal modüller) · 10 prompt

**Reaktör** (`reactor`)
```
Tek bir reaktör, izometrik görünüm, dikey silindir, mat beyaz-gri metal, işlevini gösteren 3-4 detay (üstte radyatör kanatları, taban tankları), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Soğutma** (`cooling`)
```
Tek bir soğutma, izometrik görünüm, katlanır radyatör panelleri, mat beyaz-gri metal, işlevini gösteren 3-4 detay (borular, gömülü ısı kanalı), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Batarya** (`battery`)
```
Tek bir batarya, izometrik görünüm, 3-4 hücre, mat beyaz-gri metal, işlevini gösteren 3-4 detay (ısı kanatları, bağlantı rafı), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Elektrik rölesi** (`power-relay`)
```
Tek bir elektrik rölesi, izometrik görünüm, kısa direk, mat beyaz-gri metal, işlevini gösteren 3-4 detay (alıcı çanak, taban plakası), modüler kapsül mantığı: taban plakasında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Yaşam desteği** (`life-support`)
```
Tek bir yaşam desteği, izometrik görünüm, kutu gövde, mat beyaz-gri metal, işlevini gösteren 3-4 detay (mavi silindir tanklar), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Su geri kazanım** (`water-recovery`)
```
Tek bir su geri kazanım, izometrik görünüm, tank sırası, mat beyaz-gri metal, işlevini gösteren 3-4 detay (borular, platform), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Su rafinerisi** (`water-refinery`)
```
Tek bir su rafinerisi, izometrik görünüm, eritme kazanı, mat beyaz-gri metal, işlevini gösteren 3-4 detay (ısıtıcı, boru, toplama tankı), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**İniş alanı** (`landing-pad`)
```
Tek bir iniş alanı, izometrik görünüm, yuvarlak platform, mat beyaz-gri metal, işlevini gösteren 3-4 detay (merkez halka, rampa), modüler kapsül mantığı: kenarında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Menzil genişletici** (`range-extender`)
```
Tek bir menzil genişletici, izometrik görünüm, uzun ince kule, mat beyaz-gri metal, işlevini gösteren 3-4 detay (ışık başlığı, anten, üç ayaklı taban), modüler kapsül mantığı: tabanında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Sıvı deposu** (`liquid-storage`)
```
Tek bir sıvı deposu, izometrik görünüm, yalıtımlı tank, mat beyaz-gri metal, işlevini gösteren 3-4 detay (borular, vana), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

---

## 2. KİŞİ · Yaşam alanı, koruma ve geçiş (regolit kabuk) · 9 prompt

**Uyku alanı** (`sleep-quarters`)
```
Tek bir uyku alanı, izometrik görünüm, yuvarlak kapsül kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (yuvarlak pencereler), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Mutfak ve gıda deposu** (`galley`)
```
Tek bir mutfak ve gıda deposu, izometrik görünüm, uzun kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (rampa, yan kapı), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Hijyen ve egzersiz** (`hygiene-exercise`)
```
Tek bir hijyen ve egzersiz, izometrik görünüm, geniş yuvarlak kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (borular, yan kapı), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Revir** (`medbay`)
```
Tek bir revir, izometrik görünüm, kapsül kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (geniş kapı, tıbbi cihaz rafı), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Sera** (`greenhouse`)
```
Tek bir sera, izometrik görünüm, yarısı cam cepheli kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (içeride yeşil bitki yatakları, cam cephe), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Bilim istasyonu** (`science-station`)
```
Tek bir bilim istasyonu, izometrik görünüm, sekizgen taban kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (metal çanak anten, kol), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Radyasyon sığınağı** (`radiation-shelter`)
```
Tek bir radyasyon sığınağı, izometrik görünüm, kalın regolit kabukla örtülü koruyucu kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (rampa, kalın kapı, kalın duvar), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, pencere yok, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Merkez yapı** (`central-hub`)
```
Tek bir merkez yapı, izometrik görünüm, yuvarlak düğüm, mat beyaz-gri metal halka ve açık gri regolit kabuklu kubbe, işlevini gösteren 3-4 detay (çevresinde tam 4 koridor ağzı, 90 derece aralıkla, tam ön, arka, sol ve sağ yönde, her birinin ucunda kalın yuvarlak metal bağlantı halkası; ortada cam çatılı ortak alan; anten), geniş ve davetkar topluluk meydanı gibi, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Hava kilidi** (`airlock`)
```
Tek bir hava kilidi, izometrik görünüm, kısa silindir, mat beyaz-gri metal, işlevini gösteren 3-4 detay (çift kapı, basınç kolu), modüler kapsül mantığı: gövdesinin iki karşı yanında yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

---

## 3. KİŞİ · Lojistik ve astronotlar · 9 prompt

**Koridor** (`corridor`)
```
Tek bir koridor, izometrik görünüm, düz silindirik tünel parçası, mat beyaz-gri metal, işlevini gösteren 3-4 detay (iki ucunda kalın halka flanş, perçinli gövde, küçük yuvarlak pencere), modüler kapsül mantığı: iki ucunda yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Yol** (`road`)
```
Tek bir yol, izometrik görünüm, düz kare yol parçası, mat beyaz-gri metal, işlevini gösteren 3-4 detay (kalın kenar bordürü, kenar işaretleri), modüler döşeme mantığı: sade düz yüzey, perçinli panel çizgileri, ağır ve sert görünüm, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Araç park** (`vehicle-park`)
```
Tek bir araç park, izometrik görünüm, açık platform, mat beyaz-gri metal, işlevini gösteren 3-4 detay (şarj direkleri, çizgili yuvalar), modüler kapsül mantığı: kenarında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Rover garajı** (`rover-garage`)
```
Tek bir rover garajı, izometrik görünüm, kavisli hangar, mat beyaz-gri metal, işlevini gösteren 3-4 detay (açılır rampa), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Kargo deposu** (`cargo-storage`)
```
Tek bir kargo deposu, izometrik görünüm, konteyner yığını, mat beyaz-gri metal, işlevini gösteren 3-4 detay (kafes raf), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Astronot 1** (`astronaut-1`, şerit rengi: turuncu)
```
Tek bir astronot figürü, izometrik görünüm, ayakta, uzay giysisi, mat beyaz-gri, işlevini gösteren 3-4 detay (kask, sırt çantası, kaskta ve omuzda ince turuncu şerit), düz açık gri arka plan, gölge yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Astronot 2** (`astronaut-2`, şerit rengi: mavi)
```
Tek bir astronot figürü, izometrik görünüm, ayakta, uzay giysisi, mat beyaz-gri, işlevini gösteren 3-4 detay (kask, sırt çantası, kaskta ve omuzda ince mavi şerit), düz açık gri arka plan, gölge yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Astronot 3** (`astronaut-3`, şerit rengi: yeşil)
```
Tek bir astronot figürü, izometrik görünüm, ayakta, uzay giysisi, mat beyaz-gri, işlevini gösteren 3-4 detay (kask, sırt çantası, kaskta ve omuzda ince yeşil şerit), düz açık gri arka plan, gölge yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

**Astronot 4** (`astronaut-4`, şerit rengi: kırmızı)
```
Tek bir astronot figürü, izometrik görünüm, ayakta, uzay giysisi, mat beyaz-gri, işlevini gösteren 3-4 detay (kask, sırt çantası, kaskta ve omuzda ince kırmızı şerit), düz açık gri arka plan, gölge yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok. Basit geometri: az sayıda büyük, kalın, yalın formdan oluşsun; ince merdiven, korkuluk, küçük parça ve karmaşık yüzey olmasın.
```

---

## Görsel seçerken kontrol listesi

- Yapı tam görünüyor, kadrajdan taşmıyor
- Düz açık gri arka plan; zemin, gölge, arazi yok
- Yazı, logo, bayrak, ölçü oku, çizim çizgisi yok ("NITROUS…" gibi yazılı çizimler olmaz)
- Kalın, büyük formlar; ince merdiven, korkuluk, küçük boru az
- Metal yapılarda tek yuvarlak bağlantı halkası net; regolit yapılarda katmanlı yumuşak doku, yuvarlak pencere, sıcak ışık
- Merkez yapıda tam 4 koridor ağzı (ön, arka, sol, sağ)
- Örnek referanslar GitHub'da: `eskizler/reactor.webp` (metal), `eskizler/sleep-quarters.webp` (regolit)

## Kredi koruma (Tripo üretimini yapan kişi için)

`--dry-run` denemesi (2026-12-17, tahmindir, kredi harcanmadı):

| Ayar | Kredi / model |
|---|---|
| P2, 25 bin üçgen (şimdiki) | 110 |
| P2, 10 bin üçgen | 110 (üçgen sayısı fiyatı değiştirmiyor) |
| P2, dokusuz | 100 |
| **v3.1 modeli** (`--model tripo-v3.1`) | **30** (aralık 10-50) |

v3.1 ile 28 model ≈ 840 kredi (8,40 $); mevcut 1000 kredi yeter. Kalitesi denenmedi: önce tek model üretip vitrinde bakılır. Model seçimi takım kararı olarak günlüğe yazılacak.

Tripo üretimini yapan kişi bunu Claude Code'a yapıştırsın:

```
Tripo üretiminde kredi koruma kuralları (bu oturum boyunca geçerli):
1. Her modelden önce --dry-run çalıştır, tahmini krediyi söyle, onayımı bekle. Onayım olmadan hiçbir model üretme.
2. Her model için basit form hedefle: face_limit=10000, texture_quality=standard, pbr=false. Karmaşık detay isteme, görsel sadeyse devam et.
3. Önce taslak deneme: ilk aşamada yalnızca tek bir modeli en ucuz ayarla (--model tripo-v3.1) üret, krediyi ve kaliteyi söyle; ben onaylamadan diğerlerine geçme.
4. Grup odaklı üret: aynı aileden yapıları (metal modüller, regolit kabuklu yapılar, lojistik) sırayla ve aynı ayarlarla üret; her aileden önce tek model dene, tutarsa gerisini üret.
5. Her modelden sonra tripo balance çalıştır, harcanan krediyi varliklar/KAYITLAR.md ve kredi-plani.md 7. bölümüne yaz.
6. Bozuk çıkan modeli otomatik yeniden üretme; önce nedenini söyle ve yeni dry-run ile onay iste.
7. Toplam harcama takımın belirlediği kredi sınırını geçmesin; sınıra yaklaşınca dur ve haber ver.
```