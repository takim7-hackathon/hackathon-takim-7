# Ortak prompt (K-033 + K-048 · "Kapsül üs + regolit kabuk")

Tripo görsel promptlarının ortak dili. Amaç: 24 yapının ve 4 astronotun aynı üssün parçaları gibi görünmesi ve "yalnızca yapı değil, yaşam" fikrini göstermesi.

## Konsept
Hocanın bülteni (EarthBase Uzay Gündemi No: 03, "Ayda yaşam tasarlamak") beş yaklaşım gösteriyor. Üssümüze karşılıkları:

| Yaklaşım | Fikir | Modellemede |
|---|---|---|
| Ariel Ekblaw | Modüler, akıllı yapı sistemleri | Teknik yapılar metal kapsül modül; hepsinde aynı bağlantı halkası |
| Nader Khalili | Ay'ın yerel malzemesiyle (regolit) yapılaşma | Yaşam alanları açık gri regolit, katmanlı 3B baskı yüzey |
| Foster + Partners | Zorlu koşullara karşı koruyucu kabuk | Yaşam alanları ve radyasyon sığınağı kabukla örtülü kubbe |
| SOM / Moon Village | Sürdürülebilir yerleşim ve topluluk | Merkez yapı ortak meydan: cam çatılı, geniş, davetkar |
| Melodie Yashar | İnsan odaklı yaşam alanları | Yaşam alanlarında yuvarlak pencere, sıcak ışık, yeşil (sera) |

Ek ilham: Kisho Kurokawa ve Kenzo Tange (Metabolizma kapsülleri), Louis Kahn (hizmet eden / hizmet edilen mekân). Hepsi mimari ilhamdır, NASA verisi değildir ("Oyun" rozeti). Bülten görseli Tripo'ya verilmez (marka içerir), yalnızca ilham alınır.

## Kalıp (kitteki, değişmedi)
```
Tek bir [YAPI], izometrik görünüm, [ŞEKİL], [MALZEME], işlevini gösteren 3-4 detay ([DETAY]), düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```
Kitte [MALZEME] hep "mat beyaz-gri metal"dir. Biz grup başına değiştiriyoruz.

## Üç dil

**M · Metal modül** (hizmet eden, teknik): malzeme `mat beyaz-gri metal`, ek:
```
modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar
```

**R · Regolit kabuk** (hizmet edilen, yaşam): malzeme `açık gri regolit, katmanlı 3B baskı yüzey`, ek:
```
modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık
```
Kabuk yapının kendisidir; zemin ya da arazi çizilmez ("çevresinde arazi yok" kuralı sürer).

**G · Geçiş** (merkez yapı, hava kilidi): metal ve regolit karışık ya da metal; ek cümle yapıya özeldir (aşağıda).

## 24 yapı ve 4 astronot için hazır promptlar

Her prompt kitteki hazır promptun [MALZEME] ve ek cümleyle uyarlanmış hâlidir. Göndermeden önce detay sayısını 3-4'te tutun. Önerilen sıra: kredi planındaki gibi. **İlk deneme üçlüsü: Reaktör, Merkez yapı, Uyku alanı.**

### Güç ve sanayi (M · metal)

**1. Reaktör** (örnek görsel: `eskizler/reactor.webp`; herkes kendi promptunu üretir, örnek yalnız referans)
```
Tek bir reaktör, izometrik görünüm, dikey silindir, mat beyaz-gri metal, işlevini gösteren 3-4 detay (üstte radyatör kanatları, taban tankları), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**2. Soğutma**
```
Tek bir soğutma, izometrik görünüm, katlanır radyatör panelleri, mat beyaz-gri metal, işlevini gösteren 3-4 detay (borular, gömülü ısı kanalı), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**3. Batarya**
```
Tek bir batarya, izometrik görünüm, 3-4 hücre, mat beyaz-gri metal, işlevini gösteren 3-4 detay (ısı kanatları, bağlantı rafı), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**4. Elektrik rölesi**
```
Tek bir elektrik rölesi, izometrik görünüm, kısa direk, mat beyaz-gri metal, işlevini gösteren 3-4 detay (alıcı çanak, taban plakası), modüler kapsül mantığı: taban plakasında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**5. Yaşam desteği**
```
Tek bir yaşam desteği, izometrik görünüm, kutu gövde, mat beyaz-gri metal, işlevini gösteren 3-4 detay (mavi silindir tanklar), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**6. Su geri kazanım**
```
Tek bir su geri kazanım, izometrik görünüm, tank sırası, mat beyaz-gri metal, işlevini gösteren 3-4 detay (borular, platform), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**7. Su rafinerisi**
```
Tek bir su rafinerisi, izometrik görünüm, eritme kazanı, mat beyaz-gri metal, işlevini gösteren 3-4 detay (ısıtıcı, boru, toplama tankı), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**8. İniş alanı**
```
Tek bir iniş alanı, izometrik görünüm, yuvarlak platform, mat beyaz-gri metal, işlevini gösteren 3-4 detay (merkez halka, rampa), modüler kapsül mantığı: kenarında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

### Yaşam alanı ve bilim (R · regolit kabuk)

**9. Uyku alanı**
```
Tek bir uyku alanı, izometrik görünüm, yuvarlak kapsül kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (yuvarlak pencereler), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**10. Mutfak ve gıda deposu**
```
Tek bir mutfak ve gıda deposu, izometrik görünüm, uzun kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (rampa, yan kapı), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**11. Hijyen ve egzersiz**
```
Tek bir hijyen ve egzersiz, izometrik görünüm, geniş yuvarlak kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (borular, yan kapı), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**12. Revir**
```
Tek bir revir, izometrik görünüm, kapsül kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (geniş kapı, tıbbi cihaz rafı), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**13. Sera** (Yashar: yaşamı gösteren ana yapı; yeşil yalnız bitkilerde)
```
Tek bir sera, izometrik görünüm, yarısı cam cepheli kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (içeride yeşil bitki yatakları, cam cephe), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**14. Bilim istasyonu**
```
Tek bir bilim istasyonu, izometrik görünüm, sekizgen taban kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (metal çanak anten, kol), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, kabukla örtülü yumuşak kubbe, yuvarlak pencereler, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

### Koruma (Foster: koruyucu kabuk)

**15. Radyasyon sığınağı**
```
Tek bir radyasyon sığınağı, izometrik görünüm, kalın regolit kabukla örtülü koruyucu kubbe, açık gri regolit, katmanlı 3B baskı yüzey, işlevini gösteren 3-4 detay (rampa, kalın kapı, kalın duvar), modüler kapsül mantığı: gövdede tek bir yuvarlak metal bağlantı halkası (flanş) net görünür, pencere yok, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

### Geçiş (G)

**16. Merkez yapı** (SOM / Moon Village: topluluk meydanı)
```
Tek bir merkez yapı, izometrik görünüm, yuvarlak düğüm, mat beyaz-gri metal halka ve açık gri regolit kabuklu kubbe, işlevini gösteren 3-4 detay (çevresinde tam 4 koridor ağzı, 90 derece aralıkla, tam ön, arka, sol ve sağ yönde, her birinin ucunda kalın yuvarlak metal bağlantı halkası; ortada cam çatılı ortak alan; anten), geniş ve davetkar topluluk meydanı gibi, ince sıcak ışık, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**17. Hava kilidi**
```
Tek bir hava kilidi, izometrik görünüm, kısa silindir, mat beyaz-gri metal, işlevini gösteren 3-4 detay (çift kapı, basınç kolu), modüler kapsül mantığı: gövdesinin iki karşı yanında yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

### Lojistik ve ulaşım (M · metal; koridor G)

**18. Koridor** (G)
```
Tek bir koridor, izometrik görünüm, düz silindirik tünel parçası, mat beyaz-gri metal, işlevini gösteren 3-4 detay (iki ucunda kalın halka flanş, perçinli gövde, küçük yuvarlak pencere), modüler kapsül mantığı: iki ucunda yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**19. Yol**
```
Tek bir yol, izometrik görünüm, düz kare yol parçası, mat beyaz-gri metal, işlevini gösteren 3-4 detay (kalın kenar bordürü, kenar işaretleri), modüler döşeme mantığı: sade düz yüzey, perçinli panel çizgileri, ağır ve sert görünüm, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**20. Araç park**
```
Tek bir araç park, izometrik görünüm, açık platform, mat beyaz-gri metal, işlevini gösteren 3-4 detay (şarj direkleri, çizgili yuvalar), modüler kapsül mantığı: kenarında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**21. Sıvı deposu**
```
Tek bir sıvı deposu, izometrik görünüm, yalıtımlı tank, mat beyaz-gri metal, işlevini gösteren 3-4 detay (borular, vana), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**22. Rover garajı**
```
Tek bir rover garajı, izometrik görünüm, kavisli hangar, mat beyaz-gri metal, işlevini gösteren 3-4 detay (açılır rampa), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**23. Kargo deposu**
```
Tek bir kargo deposu, izometrik görünüm, konteyner yığını, mat beyaz-gri metal, işlevini gösteren 3-4 detay (kafes raf), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**24. Menzil genişletici**
```
Tek bir menzil genişletici, izometrik görünüm, uzun ince kule, mat beyaz-gri metal, işlevini gösteren 3-4 detay (ışık başlığı, anten, üç ayaklı taban), modüler kapsül mantığı: tabanında tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, ağır ve sert görünüm, kalın zırh paneller, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

## Astronotlar (4 ayrı model, K-010)
Konsept eki yok; kitteki hazır prompt, yalnız kask ve omuzdaki ince şerit rengi değişir. Önce tek güzel astronot görseli üretin, diğerleri için aynı görsele "aynı astronot, aynı duruş, yalnız şerit rengi [renk]" deyin; böylece dördü aynı aileden görünür.
```
Tek bir astronot figürü, izometrik görünüm, ayakta, uzay giysisi, mat beyaz-gri, işlevini gösteren 3-4 detay (kask, sırt çantası, kaskta ve omuzda ince [RENK] şerit), düz açık gri arka plan, gölge yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```
| id | [RENK] |
|---|---|
| astronaut-1 | turuncu |
| astronaut-2 | mavi |
| astronaut-3 | yeşil |
| astronaut-4 | kırmızı |

Hepsi Tripo ile üretilir (`kredi-plani.md`, K-049); kodla çizilen ya da yeniden kullanılan yapı yoktur. Kategori rengi (Güç turuncu, Yaşam alanı mavi…) yapı promptlarında değil sahnede kodla verilir.
## Görsel seçerken kontrol listesi
- Silüet uzaktan okunuyor mu?
- Tek bir bağlantı halkası net görünüyor mu?
- Arka plan düz açık gri mi; yazı, logo, zemin yok mu?
- 3-4 büyük detay var mı (ince merdiven, korkuluk gibi şeyler 25 bin üçgende yumuşar)?
- Yapı kadrajda tam mı, kenarlardan kesilmemiş mi?
- Her yapı için 3-4 görsel üretip en iyisini seçin: yeniden deneme payı yoktur (`kredi-plani.md`).

## Not
Prompt uzunluğu kredi maliyetini değiştirmez (tahmin 110 kredi/model, bkz. `kredi-plani.md`). Metal ve regolit kabuk ayrımı Tripo'da denenmedi: üçlü denemede (Reaktör, Merkez yapı, Uyku alanı) sonucu vitrinde yan yana görüp ekleri gerekirse düzeltin.
