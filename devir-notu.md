# Devir notu · Takım: REGOLİT (7. takım)

## Faz 0 · 2026-12-15
Ne yapıldı: Kit dosyaları `main/` köküne kondu; `5-CLAUDE.md` → `CLAUDE.md`, diğer dördü `kit/` klasörüne taşındı; `eskizler/`, `varliklar/`, `src/sim,scene,ui,data,content` klasörleri ve `karar-gunlugu.md`/`devir-notu.md` oluşturuldu.
Kararlar: -
Sıradaki adım: Faz 0 kalanlar — GitHub CLI + Tripo CLI kurulumu, Tripo tarayıcı girişi ve kredi, boş sahnenin tarayıcıda açılması.

## Faz 0 bitti · 2026-12-15
Ne yapıldı: Node 26.12.1, npm 11.20.0, Git 2.56.1, Tripo CLI 0.11.6 çalışıyor; Tripo girişi tarayıcıdan yapıldı (bölge ov), `tripo doctor` ok. Vite + three.js dönen küp sahnesi tarayıcıda açılıyor (`npm run dev`, build geçti). Git deposu açıldı, ilk commit `15681a0`.
Kararlar: Kredi şimdilik yüklenmedi (bakiye 0, karar günlüğüne not edildi); Faz 3'ten önce yüklenecek.
Açık işler: `gh` kurulamadı (winget hata 1603), Faz 7'den önce yönetici izniyle ya da cli.github.com'dan kurulacak. Tripo kredisi Faz 3'ten önce yüklenmeli.
Sıradaki adım: Faz 1 · Anlama ve araştırma.

## Faz 1 bitti · 2026-12-15
Ne yapıldı: `arastirma.md` (1 sayfa) yazıldı; 8 kaynak + TÜBİTAK UZAY açılıp doğrulandı, her biri için "oyunda neye dönüşür" notu ve kapalı döngü zinciri (buz → su → elektroliz → oksijen) var. Kaynak tablosu `karar-gunlugu.md`'de. Commit `c3fa578`.
Kararlar: K-001 Ay · K-002 NASA + TUA · K-003 3–4 bölge · K-004 Malapert Massif, Nobile Rim 1, Slater Plain, Peak near Cabeus B (NASA Artemis III adayları), başlangıç Slater Plain · K-005 hikâye "İlk kalıcı üs" · K-006 8 kaynak · K-007 serbest kart: yok.
Açık işler: kütle dengesi tablosunun birincil NASA bağlantısı; "reaktör habitattan 1 km" kuralının kaynağı (bulunamazsa Oyun rozeti); 4 bölgenin 5 ölçüt sayısı Moon Trek'ten alınacak.
Sıradaki adım: Faz 2 · Planlama (seviye, süre, mürettebat, yapı listesi, kurallar.md, ekran taslağı).

## Faz 2 yarıda · 2026-12-15
Ne yapıldı: K-008 zorunlu 24 yapı · K-009 10 gün · K-010 4 mürettebat · K-011 kitteki 24 yapı listesi · K-012 bağlanma/komşuluk/mesafe kitteki gibi seçildi (karar-gunlugu.md'de, commit bekliyor); takım7 projesinin Bağlam'ına proje dosyaları eklendi.
Kararlar: K-008–K-012.
Açık işler: Başarı formülü ve kaybetme koşulu kartı takımda; kurallar.md ve ekran taslağı henüz yok; Tripo bakiyesi 0 (Faz 3 öncesi yüklenecek).
Sıradaki adım: Kart seçimi → kurallar.md + ekran taslağı → "Faz 2 bitti" bölümü ve commit.

## Faz 2 bitti · 2026-12-15
Ne yapıldı: K-013 başarı formülü seçildi (kitteki örnek formül; kart sunuldu, takım "devam" diyerek öneriyi onayladı). `kurallar.md` yazıldı (kural tablosu: NASA/Oyun ayrı sütunlarda, §9 karar bağımlılıkları dahil) ve `eskizler/ekran-taslagi.md` hazır. K-008–K-013 commitlendi.
Kararlar: K-013 · Başarı = yaşam %30 + tamamlama %30 + mürettebat %15 + enerji %15 + az ikmal %10, hedef %80; oksijen/su/gıda sıfırsa erken bitiş (başarısız).
Açık işler: Tripo bakiyesi 0 — Faz 3 öncesi bir ekip üyesi kredi yükleyecek (önerilen 30 $, sınır kartla günlüğe yazılacak). Olay, zaman modeli, görev sistemi vb. ek kartlar Faz 4 başında sorulacak. Moon Trek bölge sayıları ve kütle dengesi NASA kaynağı teyidi sürüyor.
Sıradaki adım: Faz 3 · Yapı modelleri (kit/3-FAZLAR.md Faz 3 promptları, her yapıda önce --dry-run ile tek model dene).

## Faz 3 yarıda · 2026-12-15
Ne yapıldı: Kod editörü tarafı bitti — `src/content/structures.json` (24 yapı), `src/content/crew.json` (4 astronot), `src/scene/showcase.js` + `src/scene/models.js` (GLB yükleme, geçici blok, 25 bin üçgen uyarısı, etiketler), `varliklar/KAYITLAR.md` (28 satır "bekliyor"). Build geçti; vitrin tarayıcıda görüldü; sahte bir GLB ile yükleme ve hata yolu denendi (dosya repoya girmedi). Commit `6d8de71`, `c15518d`.
Kararlar: K-014 serbest kart atlandı · K-015 Faz 3 iş bölümü: görsel + Tripo üretimi 3D ekibinde, kayıt/sahne birleştirme/geçici blok kod editöründe. Depo: github.com/takim7-hackathon/hackathon-takim-7 (bu bilgisayarda kayıtlı hesap RobloxPro1453, push yetkisi var).
Açık işler: 3D ekibinden 24 yapı + 4 astronot GLB'si bekleniyor; gelince `varliklar/` ve `public/models/` içine konur, `model` alanı doldurulur, `KAYITLAR.md` ve rapor güncellenir. Tripo bakiyesi 1000 kredi (10 $), kit tahmini en az 20 $ — ek kredi kararı 3D ekibinde. Takım raporu kaynağı `rapor/takim7-rapor.html` güncellendi ve Google Doküman kopyasıyla eşitlendi.
Sıradaki adım: İlk GLB gelince kayda geçir ve vitrinde doğrula; Faz 3 bitince Faz 4'e geçmeden önce eksik karar kartlarını (olaylar, zaman modeli, inşaat saati, gün sonu sorusu, görev sistemi, bölge çarpanları, depolama, gece-gündüz, yerleştirilemez alan) sor.

## Faz 4 çekirdeği · 2026-12-15
Ne yapıldı: Kit önerilerine göre Faz 4 başlangıç kartları kapatıldı (K-016–K-029). `src/sim/` altında saf JS çekirdek yazıldı: `balance.js` (tüm denge sayıları), `state.js` (durum + kaydet/devam), `layout.js` (ızgara, yerleştirme, bağlantı, komşuluk verimi, mesafe), `rates.js` (günlük üretim/tüketim, bölge, olaylar, depolar), `actions.js` (zaman, inşaat kuyruğu, sökme/taşıma/yön, görevler, günü bitir), `score.js` (başarı formülü, gün sonu önerisi), `preview.js` (önce → sonra). `tests/` altında 20 test (`npm test`); 10 günlük denge senaryosu: zorunlu 24/24 kuruluyor, puan 95.4, hedef %80 kazanılıyor. `npm run build` geçiyor. Commit `809668d`.
Kararlar: K-016–K-029 (kit önerileri; kullanıcı talimatı: "yönergeye/talimata göre kitteki gibi düzgün yap"). Öne çıkanlar: zaman modeli A ("Günü bitir"), inşaat saati B (1/2/4 saat), görev sistemi B (3 yapı eylemi), olaylar güneş patlaması (6. gün) + uzun gece (7–8. gün), kütle bütçesi kapalı, depolama açık.
Açık işler: Faz 3 modelleri (24 yapı + 4 astronot GLB) hâlâ 3D ekibinden bekleniyor; vitrin geçici bloklarla duruyor. Arayüz (Faz 5) çekirdeğe bağlanmadı; `src/main.js` şimdilik yalnız vitrini açıyor. Ekran tasarım kararları (ana menü, mini harita vb.) Faz 5'te kartla sorulacak. Tripo bakiyesi 1000 kredi (10 $).
Sıradaki adım: Faz 5 · Arayüz (gösterge paneli Yaşam/Enerji/Görev, "Günü bitir" düğmesi, inşaat kuyruğu, yerleştirme önizlemesi) — ya da önce 3D'den gelen modellerin kaydı.

## Faz 1 gözden geçirmesi · 2026-12-15
Ne yapıldı: Faz 1 kararları (K-001–K-007) tek tek gözden geçirildi; eksik kaynaklar arandı. Kaynak tablosu, `kurallar.md` ve `arastirma.md` güncellendi. (Takım Faz 3–4'e ilerlediği için numaralar K-030–K-032 oldu.)
Kararlar: K-002 değişti → K-030 (NASA + TUA + doğrulanabilir kaynaklar) · K-031 ikmal gemisi gecikiyor (hikâyeye ek) · K-032 kütle dengesi NASA BVAD (O2 0,82 · CO2 1,04 · su 4,35 · yiyecek 1,51 kg/kişi/gün). Diğerleri değişmedi; 1 km reaktör kuralı artık NASA kaynaklı, 4 bölge LPSC 2026 ile doğrulandı.
Kod: K-032 `balance.js`'e uygulandı (O2 0,82 · su 4,35 · yiyecek 1,51); testlerin beklenen değerleri güncellendi, 20/20 geçti, 10 günlük senaryoda puan 95,4, en düşük su stoğu 27,3 kg.
Kod: K-031 de uygulandı: ikmal 7. gün gelir (planlanan 5 + 2 gün gecikme), 4. günden uyarı (`sim.resupplyWarning`); 21/21 test geçiyor, puan 95,4, en düşük su 14,7 kg.
Açık işler: Faz 5'te arayüz `sim.resupplyWarning`'i göstermeli. Moon Trek ölçüt sayıları, içme suyu 2,0 kg teyidi, `gh` kurulumu (Faz 7 öncesi). Takım raporu (`rapor/takim7-rapor.html`) bu gözden geçirmeyi henüz yansıtmıyor.
Sıradaki adım: Faz 5 · Arayüz (ikmal uyarısı dahil).

## Faz 5 yarıda · kit denetimi ve birleştirme · 2026-12-15
Ne yapıldı: Kit + yarışma sitesi (../githubreposu, kit birebir aynı) ile denetim; eksikler kapatıldı: `src/data/nasa-snapshot.js` (kaynak/url/tarih/lisans) + "KAYITLI · 15.12.2026" etiketi, sorunlu yapıda ⚠, kapı kuralı, sağ tıkla vazgeç, gösterge kırılımı, Ayarlar, bölge özet kartı, "Gerçek bilgi" notları, canlılık (ışık/gece/yapı ışığı/toz), olay şeridinde etkilenen yapılar ve ekran tonu, model inceleme sayfası (`inceleme.html`), `vite.config.js` (base './'). Takımın uzak depodaki işi (K-030–K-033) birleştirildi: BVAD tüketimi veri kopyasına geçti (NASA rozeti), ikmal gecikmesi olay şeridinde ve "Sıradaki işler"de. 22 test + build geçiyor; ekran tarayıcıda kontrol edildi. `gh` 2.106.1 kuruldu.
Kararlar: K-034–K-046 (Faz 5 kartları kit önerisiyle; açılış sahnesi ve mini harita yok; kapı kuralı K-042; risk çubuğu çarpanlardan; ilk yazımda K-030–K-042 idi, çakışma yüzünden kaydırıldı).
Açık işler: Arayüzün nihai tasarımı tasarımcıda (`arayuz-rehberi.md`); 3B alan büyütülecek, gerçek Ay arazisi. 24 yapı + 4 astronot GLB'si 3D ekibinde; `kredi-plani.md` (en fazla 20 USD, 18 model) takım onayı bekliyor. İçme suyu 2,0 kg teyidi ve Moon Trek bölge sayıları açık. `gh auth login` Faz 7'de.
Sıradaki adım: Tasarımcıdan ekran gelince uygulamak; ilk GLB gelince kayıt + inceleme sayfasında kontrol; sonra "Faz 5 bitti" adımları.

## Açılış sahnesi ve araştırma · 2026-12-15
Ne yapıldı: Açılış sahnesi kararı değişti: K-047 (Olsun, Esc ile geçilir), K-035 "değişti"; menüye "Açılışı izle" geri geldi (K-034). `arastirma-faz3-7.md` yazıldı: içme suyu 2,0 kg BVAD Rev 2'de doğrulandı; reaktör 1 km / 5 rem kaynağı; bölge sayıları Moon Trek'te; model referansları; sahne için doğrulanmış gerçekler.
Kararlar: K-047. Sahne içeriği/süresi tasarımcıya bırakıldı (`arayuz-rehberi.md` 2.1).
Açık işler: (1) K-032'deki O2 0,82 · CO2 1,04 · su 4,35 · yiyecek 1,51 sayıları BVAD Rev 2 Tablo 3-31'de görünmedi (orada 0,895 · 1,085 · 3,217 · 0,800 kuru); K-032'yi yazan kişi kaynak tabloyu `kurallar.md`'ye yazmalı, yoksa `balance.js` ve rozetler gözden geçirilmeli. (2) Moon Trek 4 bölge × 5 ölçüt. (3) İçme suyu rozeti kararı. (4) Sahne kodu henüz yok; tasarım gelince yazılır.
Sıradaki adım: Tasarımcı sahne içeriğini seçer; K-032 kaynağı netleşir.

## Rapor yeniden düzenlendi ve veri düzeltmeleri · 2026-12-18
Ne yapıldı: Takım raporu (`rapor/takim7-rapor.html`) en üste 7 fazlık genel ilerleme özeti (%56) ve faz bazlı detaylı raporlar eklenerek yeniden düzenlendi, eski bölümler korundu. K-051 (K-032 kaynak etiketi: BVAD 2018 sürümü, sayılar aynı), K-052 (içme suyu 2,0 kg rozeti NASA), K-053 (K-011 sayımı 16 NASA / 8 Oyun) işlendi. Moon Base rehberi bulguları `arastirma-faz3-7.md` bölüm H'ye yazıldı.
Kararlar: K-051, K-052, K-053. Bölge çubukları (A gerçek veri / B Oyun / C karma) grup anketine bırakıldı.
Açık işler: 28 modelin hiçbiri üretilmedi (kredi 1000, harcanan 0); kredi sınırı takım kararı bekliyor; yiyecek 1,51 birebir doğrulama; Moon Trek (anket sonucuna göre); açılış sahnesi kodu (K-047); nihai arayüz tasarımı.
Sıradaki adım: Reaktör ile tek model denemesi (v3.1), gelen GLB'lerin kaydı; tasarımcı ekranı.

## Bölge çubukları kararı · 2026-12-18
Ne yapıldı: Takım anketi 7 oy B: bölge çubukları "Oyun" kalır, "NASA'nın seçim ölçütlerinden esinlenmiştir" notu eklendi (`src/ui/menu.js`, `src/ui/panels.js`). Moon Trek okuması iptal. K-054 günlüğe, `kurallar.md`, `arastirma.md`, `arastirma-faz3-7.md` ve rapora işlendi.
Açık işler: 28 model 0/28; kredi sınırı; yiyecek 1,51 birebir doğrulama; açılış sahnesi kodu (K-047); nihai arayüz tasarımı.
Sıradaki adım: Reaktör ile tek model denemesi (v3.1); gelen GLB'lerin kaydı.

## Faz 5 · Ay yüzeyi ve çevresi · 2026-12-20 (dal: feature/ay-arazisi)
Ne yapıldı: Geçici koyu zemin yerine gerçek Ay arazisi (K-055): NASA LOLA 40 m/piksel yükseklik haritasından 4 bölgenin her biri için 6×6 km parça (`scripts/arazi-cikar.mjs` → `public/terrain/*.bin`, `src/data/terrain-meta.js`). `src/scene/terrain.js`: arazi ağı, alçak güneş kabartma gölgesi, siyah yıldızlı gökyüzü, ufukta Dünya. Üs sahası (600 m) bölgedeki en düz yere konup düzlendi. "Bilgi ve kaynaklar"a "Ay arazisi" kaydı eklendi. 22/22 test ve build geçiyor; 4 bölge tarayıcıda denendi (Nobile Rim 1'de krater yamacı belirgin, Malapert'te saha tepede).
Kararlar: K-055.
Açık işler: Arazi dosyaları `fetch` ile yüklenir; sayfa çift tıklanıp dosyadan (file://) açılırsa düz zemine düşer, yedek demo yerel sunucuyla açılmalı (Faz 7). Arazi kayaları (isteğe bağlı Tripo "regolit kaya", ~30 kredi) eklenmedi.
Sıradaki adım: Dalı takımla gözden geçirip main'e almak; 27 modelin üretimi.

## Faz 5 · Ekrana sığma düzeltmesi · 2026-12-20 (dal: feature/ay-arazisi)
Ne yapıldı: (1) Olay şeridi gizliyken oyun ekranının satırları kayıyor, alt bar ("Günü bitir") 0 yükseklikli satıra düşüp eziliyordu; satırlar sabitlendi (`src/ui/ui.css`). (2) Üst gösterge şeridi 1366 px'te 67 px taşıyordu; 1280–1500 px'te sıkılaştırıldı, 1280 px altında iki satıra (başlık+düğmeler / üç grup), telefonda alt alta geçiyor. (3) 920 px altında alt bar ekranın altına yapışık: "Günü bitir" kaydırmadan görünür. Ölçüldü: 1920×1080, 1366×768, 1280×720, 1200×800, 1024×768, 768×1024, 375×812'de yatay taşma yok, alt bar görünür; menü, Bilgi, Ayarlar ve kırılım penceresi telefonda taşmıyor. 22/22 test, build geçiyor.
Açık işler: Telefonda göstergeler ~436 px yer kaplıyor, 3B alan aşağıda başlıyor (oyun sayfa kaydırılarak oynanıyor). Gün sonu özeti ve oyun sonu penceresi telefonda canlı denenmedi (kayıtlı oyunu ilerletmemek için).
Sıradaki adım: Açılış sahnesi (K-047), kırmızı taralı önizleme.

## Faz 5 · Modern arayüz · 2026-12-20 (dal: feature/ay-arazisi)
Ne yapıldı: 3B saha artık tüm ekranı kaplıyor; üst gösterge şeridi, sol yapı paleti, sağ bilgi paneli ve alt bar üstünde yüzen yarı saydam kartlar (`src/ui/ui-modern.css`, `src/ui/app.js`). Üst şerit 1920 px'te 147 px'ten 83 px'e indi: her gösterge ikon + sayı + ± günlük değişim + çubuk; ayrıntı fareyle üstüne gelince, tıklayınca kırılım. Bilim puanı Görev grubuna eklendi. Sol ve sağ panel ok düğmesiyle daraltılabiliyor (sol panel yalnız küçük resimlere iner). Yapı paleti, sağ panel ve inşaat kuyruğunda takımın eskizlerinden üretilen 96 px küçük resimler var (`scripts/kucuk-resim.ps1` → `public/thumbs/*.png`, Windows'un kendi görüntü bileşeniyle, ek program yok). NASA/OYUN yazı rozetleri küçük ikona dönüştü: mavi uydu = NASA verisi, gri oyun kolu = oyun değeri; fareyle üstüne gelince açıklama, sağ üstte açıklama satırı (kit kuralı: rozet her sayının yanında kalmalı). "Nasıl oynanır?" açılır-kapanır oldu. Ölçüldü: 1920×1080, 1366×768, 1280×720, 1024×768, 768×1024, 375×812'de yatay taşma yok; telefonda üst kısım 436 px'ten 311 px'e indi. 22/22 test, build geçiyor.
Açık işler: Yeni eskiz eklenirse `powershell -ExecutionPolicy Bypass -File scripts/kucuk-resim.ps1` yeniden çalıştırılmalı (yapı listesi betiğin içinde). Gün sonu ve oyun sonu pencereleri yeni görünümde canlı denenmedi.
Sıradaki adım: Açılış sahnesi (K-047), kırmızı taralı önizleme.

## Faz 5 · Ay yüzeyi ayrıntısı · 2026-12-20 (dal: feature/ay-arazisi)
Ne yapıldı: Zemin "düz gri" görünüyordu. NASA yüksekliği aynen duruyor; üstüne görsel ayrıntı eklendi (K-056, Oyun): küçük kraterler (yükseklik verisine oyulur, üs sahasına girmez), ~2.000 kaya (tek çizimde), zemin renk lekeleri ve minik krater dokusu. Güneş 10°'ye indi; yapılar ve kayalar uzun gölge düşürür, tepelerin gölgesi gerçek yükseklikten hesaplanır (üs sahası hep güneşte). Sis açıldı, ufuktaki tepeler görünür; kamera biraz daha uzaklaşabilir (34 → 42). Rastgelelik bölgeye göre sabit: her açılışta aynı kraterler. Bölge hazırlığı ~0,15 sn (ilk açılışta bir kez). Slater Plain ve Nobile Rim 1 tarayıcıda denendi; kayıt yedeklenip birebir geri konuldu. 22/22 test, build geçiyor.
Açık işler: Eski/zayıf bilgisayarda hız denenmedi; yavaşlarsa `src/scene/environment.js` içinde gölge çözünürlüğü 2048 → 1024 yapılabilir.
Sıradaki adım: Açılış sahnesi (K-047), kırmızı taralı önizleme.

## Faz 5 · Astronotlar işin başında · 2026-12-20 (dal: feature/ay-arazisi)
Ne yapıldı: Astronotlar artık kenarda sıra halinde durmuyor (K-057, yalnız görüntü): çalışan yapıların boş yanında duruyorlar. Görev yapılan yapı (sera toplama, bilim ölçümü, oksijen takviyesi) önce gelir, oradaki astronot öne eğilip çalışır; yeri olmayan güney kenarında bekler ("Bekleyen N kişi"). Uzun gecede uyku alanı varsa hepsi içeri girer. Yapı değişince astronot yeni yerine yürür. Kod: `src/scene/crew.js`. Deneme oyunuyla (3. gün görevli, 7. gün uzun gece) tarayıcıda denendi; kullanıcının kaydı yedeklenip birebir geri konuldu. 22/22 test, build geçiyor.
Açık işler: Astronot modelleri üretilmedi (kullanıcı kararı); GLB gelirse `src/content/crew.json` içindeki "model" alanı doldurulur, kod kendiliğinden kullanır. Yürüyüş düz çizgi; yol bulma yok, kısa yollarda yapının içinden geçebilir.
Sıradaki adım: Açılış sahnesi (K-047), kırmızı taralı önizleme.

## Faz 5 · Oyun linki ve arkadaş rehberi · 2026-12-20 (dal: feature/ay-arazisi)
Ne yapıldı: GitHub Pages açıldı: oyun https://takim7-hackathon.github.io/hackathon-takim-7/ , rehber https://takim7-hackathon.github.io/hackathon-takim-7/rehber.html . `.github/workflows/yayin.yml` her gönderimde (main ya da feature/ay-arazisi) test + derleme yapıp yayınlar; github-pages ortamına feature/ay-arazisi dalı izinli eklendi (dal main'e birleşince bu izin kaldırılabilir). `public/rehber.html`: Claude'u olmayan arkadaşlar için Tripo sitesinden model üretme (ücretsiz plan ~200 kredi/ay ≈ 13 model, kendi hesabıyla; ücretsiz planda Tripo atfı gerekir), üç kişilik yapı listesi (çizim bağlantılarıyla), kontrol listesi, arayüz önerisi verme yolu ve değişmez kurallar.
Açık işler: Arkadaşlardan gelen GLB'ler `varliklar/` + `public/models/` + `structures.json` "model" alanına işlenecek (`varliklar/KAYITLAR.md` adımları); ücretsiz plandan gelenlerde lisans sütununa "Tripo ücretsiz plan, atıf gerekli" yazılmalı. `arayuz-rehberi.md` yeni görünüme göre güncellenmedi.
Sıradaki adım: Açılış sahnesi (K-047), kırmızı taralı önizleme.

## Rehber düzeltmesi · 2026-12-22 (dal: feature/ay-arazisi)
Ne yapıldı: Bir arkadaş Tripo sitesinden GLB indiremedi. Rehberdeki "varsayılan ayar" ve "13 model yeter" bilgisi düzeltildi: arama sonuçlarına göre ücretsiz planda yalnız H2.5 sürümü indirilebiliyor, aylık indirme sınırlı (kaynaklar 15 ya da 25 diyor). Tripo'nun kendi sayfası okunamadı, teyit edilmedi.
Açık işler: 23 modelin hangi yolla üretileceği (site H2.5 ya da ortak API kredisi: 18.12'de 970, tahmin 23 × 30 = 690).

## Faz 3 · Soğutma modeli · 2026-12-22 (dal: feature/ay-arazisi)
Ne yapıldı: Arkadaşın main dalına gönderdiği `cooling.glb` (Tripo v3.1, 9.116 üçgen, 30 kredi; hesapta 940 kaldı) bu dala alındı, inceleme sayfasında ve oyunda denendi. Bağlantı ağzı +x yönündeydi; `structures.json` "modelYaw": -90 ile kapı yönüne çevrildi (yeni ayar, `src/scene/models.js`). Hazır model: 2/24.
Açık işler: 22 yapı modeli. Gelen her modelde bağlantı ağzının yönüne bakılmalı.

## Faz 3 · 28 model oyunda · 2026-12-22 (dal: feature/ay-arazisi)
Ne yapıldı: main ile birleştirildi (24 yapı + 4 astronot). 28 GLB denetlendi (hepsi 10.000 üçgen altında, toplam 33 MB). 24 yapının hepsi kurulu üs oyunda denendi, 2 gün ilerletildi, konsolda hata yok; bu bilgisayarda yaklaşık 32 kare/sn. Harcanan 870, kalan 130 kredi (kredi kaydına göre).
Açık işler: kalabalık üste etiketler modelleri örtüyor; telefonda ve zayıf bilgisayarda hız denenmedi; açılış sahnesi (K-047); PR #1 birleştirme; Faz 6 dış testler; Faz 7 teslim dosyaları.

## Faz 5 · Bağlantılar ve etiketler · 2026-12-22 (dal: feature/ay-arazisi)
Ne yapıldı: K-059. Oyunda denendi: 24 yapılı üs, üstüne gelme, seçme, yerleştirme; konsolda hata yok, 22 test geçti.
Açık işler: dokunmatik ekranda etiketler denenmedi (dokununca seçim etiketi çıkmalı); öteki açık işler aynı.

## Faz 5 · Görev rehberi ve menü · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-060. Tarayıcıda Slater Plain, rehberin önerileri uygulanarak 10 gün oynandı (kare seçimi betikle yapıldı): 24/24 yapı, %100. 1366×768 ve 390×844 genişlikte bakıldı, konsolda hata yok. Enter tuşu günü bitirir. 28 test geçiyor.
Açık işler: gerçek telefonda dokunmayla denenmedi; oyunu hiç bilmeyen 2 kişiyle deneme (Faz 6) rehberin anlaşılırlığını da ölçmeli.
Sıradaki adım: Açılış sahnesi (K-047).

## Faz 5 · Tek parça üs ve öneri düzeltmesi · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-061. Tarayıcıda Slater Plain rehberle 10 gün oynandı (kare seçimi betikle), konsolda hata yok; 31 test geçiyor (biri rastgele sapan oyuncuyla öneri karelerini denetler).
Açık işler: oyuncu üssü çok dağınık kurarsa iki hat birleşmeyebilir (60 denemenin 5'inde); oyun yine çalışır.
Sıradaki adım: Açılış sahnesi (K-047).

## Faz 5 · Bağlantı görüntüsü · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-062. Tarayıcıda 24 yapının kapısı, köşe/kavşak dizilişleri ve inşaat hali tek tek görüldü; rehberle 10 gün oynandı, konsolda hata yok, yaklaşık 31 kare/sn; 34 test geçiyor (`tests/links.test.js` yeni).
Açık işler: telefonda hız denenmedi.
Sıradaki adım: Açılış sahnesi (K-047).

## Faz 5 · Açılış, ses, küçük modeller · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-047 açılış sahnesi (`src/scene/opening.js`, yazılar `src/ui/opening.js`), kırmızı taralı kare, sesler (`src/ui/sound.js`), modeller 8 MB. Rehberle 10 gün oynandı, konsolda hata yok; 36 test geçiyor.
Dikkat: model değişirse önce `varliklar/` güncellenir, sonra `node scripts/model-kucult.mjs` çalıştırılıp yazdığı adres tarayıcıda açılır.
Açık işler: gerçek telefonda deneme, takım dışından 2 kişiyle test (Faz 6).
Sıradaki adım: Faz 7 teslim dosyaları (internetsiz demo, veri sayfası, sunum, 60 sn video).

## Faz 5 · Takım adı ve yeni sesler · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-065 takım adı REGOLİT · K-066 sesler (`src/ui/synth.js` tarifler, `src/ui/sound.js` çalar) ve açılış müziği. 37 test geçiyor.
Açık işler: Google Doküman raporunun başlığında eski ad duruyor; bir sonraki rapor güncellemesinde düzelir.
Sıradaki adım: Faz 7 teslim dosyaları (internetsiz demo, veri sayfası, sunum, 60 sn video).

## Faz 5 · Yazı tipleri · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-067 Oxanium + Exo 2 (`public/fonts/`, tanım `src/ui/ui.css` başında). 1280, 1366, 1536, 1920 ve 375 px genişlikte taşma kontrol edildi.
Sıradaki adım: Faz 7 teslim dosyaları (internetsiz demo, veri sayfası, sunum, 60 sn video).

## Faz 5 · Gökyüzü · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-068 yeni gökyüzü (`src/scene/sky.js`), `terrain.js` içindeki eski yıldız ve Dünya kodu kaldırıldı.

## Faz 5 · NASA Dünya fotoğrafı · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: K-069; kaynak kaydı `nasa-snapshot.js` içinde `earthSky`, denetim `tests/sky.test.js`.
Sıradaki adım: Faz 7 teslim dosyaları (internetsiz demo, veri sayfası, sunum, 60 sn video).

## Takım raporu · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: `rapor/takim7-rapor.html` bugünkü duruma getirildi: takım adı, faz bitiş tarihleri, K-055–K-069, arazi ve gökyüzü kaynakları, açık işler (%73).
Sıradaki adım: Faz 6 dış test; Faz 7 teslim dosyaları.

## Faz 6 · Takım içi testler · 2026-12-23 (dal: feature/ay-arazisi)
Ne yapıldı: görev, taşıma, sökme, döndürme, kaybetme, kayıt, dört bölge ve telefon boyutu tarayıcıda denendi; telefon düzeni düzeltildi (K-070, stiller `src/ui/ui-guide.css` sonunda). Rapor bölüm 13.
Açık işler: takım dışından 2 kişi, gerçek telefon, yavaş bilgisayar.
Sıradaki adım: Faz 7 teslim dosyaları (internetsiz demo, veri sayfası, sunum, 60 sn video).

## Faz 6 · Dış test · 2026-12-24 (dal: feature/ay-arazisi)
Ne yapıldı: takım dışından 2 kişi telefonda oynayıp kazandı (%95,3 ve %89,4; rapor bölüm 14). Telefonda yakınlaştırma yavaşlatıldı (`gameScene.js`, zoomSpeed 0,5). Faz 5 ve 6 kapandı.
Açık işler: yavaş bilgisayar denenmedi.
Sıradaki adım: Faz 7 teslim dosyaları (internetsiz demo, veri sayfası, sunum, 60 sn video).

## Faz 7 · Teslim dosyaları · 2026-12-24 (dal: feature/ay-arazisi)
Ne yapıldı: yarışma sitesinin istediği dosyalar hazırlandı. `public/teslim/` (yayında `/teslim/...`): veri, kurallar, uzay misyonu konsepti, pitch deck, 10 dk sunum. Kaynakları `teslim/kaynak/`, video metinleri `teslim/video-metinleri.md`, profil görüntüleri `teslim/ekran-goruntuleri/`. Sitede Faz 3, 5 ve 6 işaretlendi.
Açık işler: gameplay videosu (1 dk), showreel (30 sn), linklerin siteye girilmesi, takım profili. Son: 26 Aralık 07.00.
Sıradaki adım: videolar; sonra raporda Faz 7 güncellenir ve Google Doküman eşitlenir. İnternetsiz yedek oyun sitede istenmiyor.

## Faz 7 · Videolar · 2026-12-24 (dal: feature/ay-arazisi)
Ne yapıldı: 1 dk oynanış (`public/teslim/oynanis.mp4`) ve 30 sn tanıtım (`public/teslim/tanitim.mp4`) oyundan kaydedildi, müzik ve sesler oyunun kendi ses tariflerinden üretildi. İkisi `sunum.pptx` 2. ve 10. slaytlara gömüldü. Betikler `teslim/kaynak/video/`.
Açık işler: Takım Lideri onayı, linklerin siteye girilmesi, üye fotoğrafları, rapora Faz 7 eklenmesi. Son: 26 Aralık 07.00.

## Faz 7 · Teslim · 2026-12-25 (dal: feature/ay-arazisi)
Ne yapıldı: 12 bölümlük, 22 slaytlık sunum, altı bölüm dosyası ve yeni tanıtım videosu `public/teslim/` altında yayınlandı; sitedeki 15 alanın hepsi dolduruldu. Kaynak: `teslim/kaynak/sunum.ps1`, `teslim/kaynak/video/`. Rapor bölüm 15 güncel.
Açık işler: bir üyenin profil bilgisi, sunum süresi (10 ya da 15 dk), prova, 26 Aralık 13.30 sunumu.
