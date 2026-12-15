# Araştırma: model, veri ve sonraki fazlar (Faz 3–7 hazırlığı)

> Hazırlayan: veri araştırması ekibi (Claude ile) · 15 Aralık 2026
> Kural: burada yalnızca **belgede gerçekten okunan** şeyler "doğrulandı" diye yazılır. Okunamayan belge "okunmadı" diye işaretlenir. Hiçbir sayı tahminle doldurulmadı.
> Okuma yöntemi: PDF'ler indirilip metin çıkarıldı (BVAD 235 sayfa, ICES 2022, 40 kWe FSP makalesi, LPSC 2026 özeti, RadWorks makalesi).

## A. İçme suyu 2,0 kg teyidi (açık iş kapandı)

**Sonuç: DOĞRULANDI.** NASA BVAD (NASA/TP-2015-218570 Rev 2, Şubat 2022), Tablo 3-31 açıklaması: "Potable Water Content" 3,217 kg/kişi-gün; bunun içinde **0,5 kg yemek hazırlama, 2,00 kg içme suyu**, 0,717 kg ek (egzersiz terlemesi). 2,00 ve 0,5 değerleri "NASA HIDH (2014)" kaynağından alınmış. Tablo 4-20 de içme suyunu ISS, transit araç, erken ve olgun gezegen üssü için **2,00 kg/kişi-gün** veriyor.

Karşılaştırma (aynı konuda, farklı tanım): ICES 2022 bildirisi egzersizli 82 kg erkek astronot için "içme suyu alımı" taban değerini **2,79 kg/gün** (5.–95. yüzdelik: 1,78–3,89) verir. Yani 2,0 "planlama değeri", 2,79 "egzersizli baz değer"dir; ikisi çelişmez ama aynı şey değildir.

**Takıma öneri (karar kartı gerekir):** içme suyu 2,0 kg'ın etiketi "Oyun" yerine "NASA BVAD" olabilir. Oyun sayısı değişmez, yalnız etiket. Karar takımındır.

**Dikkat, ayrı bir tutarsızlık (kontrol edilmeli):** K-032'deki sayıların (O₂ 0,82 · CO₂ 1,04 · toplam su 4,35 · yiyecek 1,51) **BVAD Rev 2 Tablo 3-31'de görünmedi.** Tabloda şunlar var: O₂ tüketimi 0,895 · CO₂ yükü 1,085 · yiyecek katı kütlesi 0,800 (kuru) · toplam içilebilir su 3,217 kg/kişi-gün. K-032'nin sayıları BVAD'ın başka bir tablosundan ya da başka bir sürümünden gelmiş olabilir. Hangi tablo/sürüm olduğunu K-032'yi yazan kişi `kurallar.md`'ye kaynak olarak (tablo numarasıyla) eklemeli. Bunu çözmeden "NASA" rozetini bu dört sayıda tutmak veri dürüstlüğü kuralını riske atar. (Ben 4,35 sayısını BVAD'da yalnızca hijyen/yemek hazırlama satırlarında buldum, "toplam su" olarak değil.)

## B. Dört bölge: ölçüt sayıları

NASA'nın **28 Ekim 2024** duyurusu ve LPSC 2026 özeti (T. George ve ark.) şunları doğruluyor:
- Güncel liste **9 bölge**: Peak near Cabeus B, Haworth, Malapert Massif, Mons Mouton Plateau, Mons Mouton, Nobile Rim 1, Nobile Rim 2, de Gerlache Rim 2, Slater Plain. Dört bölgemizin hepsi listede.
- Yüzeyde kalış süresi göreve göre yaklaşık **5,75–6,25 gün**; güney kutbunda aydınlanma koşulları yılda yaklaşık **2–3 hafta** kayıyor. (LPSC 2026)
- Seçim ölçütleri: eğim değişkenliği, kaya/krater tehlikesi, Dünya ile haberleşme görünürlüğü, aydınlanma, görev takvimi uygunluğu.

**Bulunamadı:** bu üç belgede (NASA duyurusu, SVS 5013, LPSC özeti) dört bölge için **sayısal** eğim, aydınlanma yüzdesi, buz yakınlığı, kaya sıklığı ya da düz alan değeri **yok.** Bu sayılar yalnızca NASA Moon Trek (LRO verisi) aracından alınabilir; o araç etkileşimli harita olduğu için burada sorgulanamadı. **Açık iş (veri ekibi):** Moon Trek'te 4 bölge × 5 ölçüt elle okunacak. O zamana kadar bölge kartlarındaki çubuklar "Oyun" kalır (K-045 zaten böyle).

Ek not: iniş görevinin Artemis III mi Artemis IV mü olduğu NASA'dan bu araştırmada teyit edilmedi; ifade "Artemis aday iniş bölgeleri" kalsın.

## C. Reaktör (güç yapısı) için doğrulanan tasarım bilgileri

Kaynak: NASA Glenn, "A Deployable 40 kWe Lunar Fission Surface Power Concept" (NTRS 20220004670). Okunan değerler:
- Reaktör ile kullanıcılar arası mesafe "kilometre mertebesinde"; çalışmada **1 km temsilî değer** seçilmiş. Mürettebat için doz sınırı: **5 rem/yıl** (gama + nötron), kalıcı bulunan mürettebat, 1 km mesafede. Bu, kitteki 1 km kuralının doğrudan kaynağıdır.
- Güç **40 kWe**, 10 yıl çalışma. Sekiz Stirling dönüştürücü (her biri yaklaşık 6,2 kWe sınıfı; çift zıt eşler).
- Ağırlık: lander'ın taşıdığı toplam **10.046 kg** (reaktör elemanı 7.334 + kontrol 1.848 + kablo/makara 864); koruma (LiH ve tungsten) **1.250 kg**. Ağırlık hedefi 6.000 kg "belirgin biçimde aşıldı" deniyor.
- Görünüm (3B için): **akordeon açılan, çift yüzlü radyatör**, üst güverteye dikey kurulur; tasarımı ISS radyatörlerine dayanır. Reaktör 6 tekerlekli bir taşıyıcı şasi ile götürülür; kontrol sistemi ayrı elemandır ve kablo makarası vardır. Koruma "gölge kalkan" yaklaşımıdır (her yönde değil, yalnız kullanıcı tarafı).
- **Kullanma:** "100 ton" gibi bir sayı hiçbir kaynakta bulunmadı; kullanılmasın. "Kontrolcü reaktörden 50 m" bilgisi arama özetinde bir NASA sunumundan geldi, belgenin kendisi okunmadı; kullanılacaksa kaynak belge önce okunmalı.

## D. Açılış sahnesi (K-047) için kullanılabilir doğrulanmış gerçekler

Sahnenin hikâyesini ve süresini takım seçer. Burası yalnızca "ekranda yazılırsa doğru olur" listesidir; her satırın kaynağı sahnede/kaynaklar sayfasında yazmalı:
1. NASA, güney kutbu yakınında **9 aday iniş bölgesi** açıkladı (NASA, 28.10.2024; LPSC 2026).
2. İlk kalış kısa: yaklaşık **6 gün** (5,75–6,25). Kalıcı üs bunun çok ötesi, oyunumuz 10 gün (oyun kuralı, "Oyun" rozeti).
3. Güç için NASA'nın 40 kWe'lik **fisyon yüzey gücü** kavramı; reaktör kullanıcıdan yaklaşık **1 km** uzakta (NASA Glenn, 2022).
4. Mürettebat için NASA planlama değeri: kişi başı günlük **2,0 kg içme suyu** (BVAD Rev 2).
5. Yalnızca Milli Ay Üssü yarışmasının konusu olarak "Türkiye için Ay üssü" anlatısı kullanılabilir (kurum adı veri kaynağı olarak; NASA logosu/bayrağı/yaması yok).
**Kullanılmaması gerekenler:** doğrulanmamış rakamlar (ör. gece uzunluğu, buz yüzdesi) bu araştırmada kaynaktan okunmadığı için sahneye yazılmasın.

## E. Modelleme için (3D ekip): yapı referansları ve sınırlar

NASA'nın Moon Base sistemleri sayfası ve RadWorks makalesi **çoğu yapı için görünüm/ölçü vermiyor.** Okunanlar:
| Yapı | Gerçekten bulunan bilgi | Model için anlamı |
|---|---|---|
| Reaktör (güç) | Bölüm C: dikey akordeon radyatör, taşıyıcı şasi, kablo makarası | Prompt'a "dikey çift yüzlü radyatör panelleri" yazılabilir |
| Radyatör/Soğutma | ISS radyatör mirası; sayfada "büyük dikey radyatör + daha küçük bir tane, kablolarla habitata bağlı" | Büyük/küçük radyatör ikilisi |
| İniş pisti | "Hazırlanmış iniş yüzeyi" ve koruyucu toprak setler (berm) toz için öneriliyor; şekil/ölçü yok | Düz sertleştirilmiş zemin + çevresinde set |
| Güç aktarımı | Kablo, konnektör, güç dönüştürme; kilometreler arası | Kablo ve konnektör kutusu; "röle cihazı" tarif edilmiyor, oyun tasarımı sayılmalı |
| Batarya | Batarya/yenilenebilir yakıt hücresi düşünülüyor; ölçü yok | Genel batarya blokları |
| Radyasyon sığınağı | RadWorks: **su duvarı** ve **polietilen**/lojistik malzemeyle koruma (hidrojen bakımından zengin malzeme etkili) | Su tankları/panelleriyle çevrili kapalı oda |
| Su rafinerisi / ISRU | Sayfada tarif yok; kutup ISRU belgesinin bağlantısı **404** verdi, **okunmadı** | Şekil için başka kaynak aranmalı veya "tasarım kavramı" diye işaretlenmeli |
| Hava kilidi, habitat, bilim istasyonu | Şekil/ölçü tarif edilmemiş ("daha büyük hava kilidi" gibi genel ifade) | Kit prompt'u yeterli |
| Araçlar | Basınçlı rover ve basınçsız LTV'ler; ilk faz için Lunar Outpost ve Astrolab seçildi | Zaten yalnızca duran model |
**Bilinmeyenler:** NASA "Moon Base architecture user's guide" PDF'i 10 MB sınırını aştığı için okunamadı; ayrıntılar orada olabilir. Bir kişi elle açıp sayfa numarasıyla not alırsa tablo güncellenir.
**Kredi hatırlatması:** bu bölümdeki bilgiler yalnızca prompt kalitesi içindir; model sayısı/kredi planı `kredi-plani.md`'dedir (110 kredi/model tahmini, 20 dolar = 2.000 kredi = en çok 18 model). Prompt'a detay eklemek krediyi artırmaz ama ilk model denenmeden toplu üretim yapılmasın.

## F. Faz 6–7 hazırlığı
- **Faz 7 tek sayfa "Hangi veriyi neden kullandık":** kolonlar: Veri · Kaynak adı · Alındığı tarih · Oyunda neye dönüştü. Başlangıç satırları bu dosyadan: içme suyu 2,0 (BVAD Tablo 4-20/3-31 → günlük su tüketimi) · reaktör 1 km (NASA Glenn FSP → yapı yerleşim kuralı) · 9 aday bölge (NASA 2024 → bölge seçim ekranı) · kalış ~6 gün (LPSC 2026 → "ilk kalış" notu).
- **Yedek demo (internet yok):** bu dosyadaki sayılar `src/data/` içine kaynak/tarih/lisansla kopyalanmalı; ekranda "KAYITLI · tarih" etiketi.
- **Sunum (PDF, 8–10 slayt):** kaynak olarak `karar-gunlugu.md`, `varliklar/KAYITLAR.md`, `arastirma.md` ve bu dosya.

## G. Kaynaklar (okunan belgeler)
- NASA BVAD, NASA/TP-2015-218570 Rev 2 (Şubat 2022): ntrs.nasa.gov/citations/20210024855
- ICES-2022-388, su döngüsü ve atık su varsayımlarının gözden geçirilmesi (yazarlar okunmadı): ntrs.nasa.gov/citations/20220002294
- NASA Glenn, Deployable 40 kWe Lunar FSP Concept: ntrs.nasa.gov/citations/20220004670
- T. George ve ark., "Artemis III Site Selection Update", LPSC 2026 özet 1901: hou.usra.edu/meetings/lpsc2026/pdf/1901.pdf
- NASA, "NASA Provides Update on Artemis III Moon Landing Regions" (28.10.2024): nasa.gov/news-release/nasa-provides-update-on-artemis-iii-moon-landing-regions/
- NASA Moon Base sistemleri sayfası: nasa.gov/moonbase-systems/ (başlangıç kısmı okundu)
- RadWorks Storm Shelter makalesi: ntrs.nasa.gov/citations/20150001237
