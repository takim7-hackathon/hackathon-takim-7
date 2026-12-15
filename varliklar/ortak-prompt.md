# Ortak prompt (K-033 · "Kapsül üs" konsepti)

Tüm Tripo görsel promptlarına eklenen ortak dil. Amaç: 17 yapının aynı üssün parçaları gibi görünmesi.

## Konsept
- **Metabolizma kapsülleri** (Kisho Kurokawa, Kenzo Tange ilhamı): üs, merkez yapıya takılan kapsül modüllerle büyür. Her kapsülde aynı bağlantı halkası (flanş) görünür; koridor ve hava kilidi bu halkaya takılır.
- **Hizmet eden / hizmet edilen mekân** (Louis Kahn ilhamı): teknik yapılar ağır ve sert, yaşam alanları yumuşak ve aydınlık görünür.
- Bunlar mimari ilhamdır, NASA verisi değildir ("Oyun" rozeti).

## Kalıp (kitteki, değişmedi)
```
Tek bir [YAPI], izometrik görünüm, [ŞEKİL], mat beyaz-gri metal, işlevini gösteren 3-4 detay ([DETAY]), düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

## Ortak ek (hepsine, [DETAY] parantezinden sonra, "düz açık gri arka plan"dan önce)
```
modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler
```

## Gruba özel ek (ortak ekin yanına)
| Grup | Yapılar | Ek cümle |
|---|---|---|
| Hizmet eden (teknik) | reactor, cooling, battery, power-relay, life-support, water-recovery, water-refinery, radiation-shelter, landing-pad | `ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar` |
| Hizmet edilen (yaşam) | sleep-quarters, galley, hygiene-exercise, medbay, greenhouse, science-station | `yumuşak yuvarlak hatlar, yuvarlak pencereler, ince mavi aydınlatma şeridi` |
| Geçiş | central-hub, airlock | `çevresinde 3-4 bağlantı halkası` |
| Astronot | astronaut-1 | Konsept eki yok; kitteki hazır prompt aynen kullanılır |

Kodla çizilecek yapılar (koridor, yol, araç park, sıvı deposu, rover garajı, kargo deposu) aynı bağlantı halkası ölçüsünü ve renkleri kullanır; sahnede `src/scene/` tarafında ayarlanır.

## Örnekler
**Reaktör** (hizmet eden): görsel `eskizler/reactor.webp` zaten üretildi, konsepte uyuyor, yeniden üretilmez.

**Uyku alanı** (hizmet edilen):
```
Tek bir uyku alanı, izometrik görünüm, yuvarlak kapsül, mat beyaz-gri metal, işlevini gösteren 3-4 detay (yuvarlak pencereler), modüler kapsül mantığı: gövdede tek bir yuvarlak bağlantı halkası (flanş) net görünür, perçinli panel çizgileri, sade yüzeyler, yumuşak yuvarlak hatlar, yuvarlak pencereler, ince mavi aydınlatma şeridi, düz açık gri arka plan, gölge yok, insan yok, yazı yok, logo yok, bayrak yok, çevresinde arazi yok.
```

**Su rafinerisi** (hizmet eden): kitteki hazır promptun [DETAY] parantezinden sonra ortak ek + `ağır ve sert görünüm, kalın zırh paneller, açıkta borular ve tanklar` eklenir.

**Merkez yapı** (geçiş): kitteki hazır promptun [DETAY] parantezinden sonra ortak ek + `çevresinde 3-4 bağlantı halkası` eklenir.

## Not
Prompt uzunluğu kredi maliyetini değiştirmez; maliyet üretim adımına bağlıdır (tahmin 110 kredi/model, bkz. `kredi-plani.md`).
