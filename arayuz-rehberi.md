# Arayüz rehberi (arayüz tasarımcısı için)

> Bu dosya ekranı yeniden tasarlayacak kişi içindir. Kodu kod editörü ekibi bağlar; sen **ne görüneceğini ve nasıl duracağını** tasarlarsın.
> Şu anki ekran çalışan bir **taslaktır**, son hali değildir. Aşağıdaki her öğe kitte (`kit/2-GOREV-VE-CEKIRDEK.md` §6, `kit/3-FAZLAR.md` Faz 5) zorunlu ya da karar günlüğünde seçilmiştir; tasarımda **yerini ve görünüşünü** değiştirebilirsin, **kaldırmadan önce** takıma sor (karar günlüğüne yazılır).
> Son güncelleme: 15.12.2026 · ilgili kararlar: K-034–K-045 (`karar-gunlugu.md`).

## 1. Kesin kurallar (kit, değişmez)

| Kural | Ayrıntı |
|---|---|
| En fazla 3 gösterge grubu | **Yaşam** (oksijen, su, yiyecek, moral) · **Enerji** (güç) · **Görev** (başarı %, gün, bilim puanı) |
| Her gösterge | bar + sayı + ± günlük akış (örnek: `35,0 kg  +0,4 kg/gün`) |
| Rozet | Her sayının yanında **NASA** ya da **Oyun** rozeti. Şu an oksijen/su/yiyecek "Oyun" (kaynak teyit bekliyor), enerji/moral/başarı "Oyun". İki rozet renkle ayrılmalı. |
| Veri etiketi | **KAYITLI · 15.12.2026** etiketi görünür olmalı (gerçek veri gömülü kopyadan gelir). "CANLI" yazılmaz. |
| Not | "Yüzdeler oyun puanıdır" yazısı ekranda kalmalı. |
| Az yazı | Bir kartta en fazla **5 sayı**, etiket 1–3 sözcük. |
| Uyarı | Kaynak **%20'nin altına** inince göstergesi **kırmızı yanıp söner**; sorunlu yapının üstünde **⚠ ikon** çıkar. |
| Sürekli görünür | "Mürettebat: 4 · Gün X/10", **Günü bitir** düğmesi, kalan saat (24 saatlik gün), moral, başarı %. |
| Logo yok | NASA logosu, bayrağı, görev yaması **kullanılmaz**. Kurum adı yalnızca kaynak adı olarak geçer. |
| Zaman | Zaman kendiliğinden akmaz (1x/2x **yok**, K-016). Yalnız "Günü bitir". |

## 2. Ekranlar ve içerikleri

### 2.1 Ana menü (K-034: seçenek A; K-047 ile "Açılışı izle" geri geldi)
- **Göreve başla** · **Devam et** (kayıt varsa, "Gün X/10") · **Açılışı izle** · **Bilgi ve kaynaklar** · **Ayarlar**
- **Bölge seçimi:** 4 kart (Slater Plain, Malapert Massif, Nobile Rim 1, Peak near Cabeus B). Her kartta ad, kısa tanım, rozet ("Başlangıç", "Güneşli sırt"...) ve **4 kademeli çubuk:** Güneş, Su erişimi, Isı ihtiyacı, Risk. Çubuklar oyun çarpanlarından türetilir, "Oyun" notu gerekir.
- KAYITLI etiketi ve "yüzdeler oyun puanıdır" notu.
- **Açılış sahnesi VAR (K-047, K-035 yerine):** ilk açılışta oynar, **Esc ile geçilir**, menüden "Açılışı izle" ile tekrar izlenir. Süre ve içerik tasarımcının/takımın seçimi; önerim kısa tutmak (yaklaşık 15–20 sn, bu bir öneri). Sahnede yalnız doğrulanmış gerçekler kullanılır: bkz. `arastirma-faz3-7.md` bölüm D. Logo/arka plan görseli serbest (NASA logosu/görseli kullanma).

### 2.2 Oyun ekranı
| Bölge | İçerik |
|---|---|
| Üst şerit | Başlık + "Bölge · Mürettebat: 4 · Gün X/10" · Yaşam grubu (4 gösterge) · Enerji grubu (1) · Görev grubu (başarı barı + hedef %80 çizgisi, gün, bilim puanı) · **KAYITLI** etiketi · Kaydet · Bilgi · Menü düğmeleri |
| Gösterge tıklaması | Oksijen/Su/Yiyecek/Enerji göstergesine tıklayınca **üretim / tüketim kırılımı** penceresi açılır (hangi yapı ne üretiyor/tüketiyor) |
| Olay şeridi | Üst şeridin altında, yalnız olay yaklaşırken/sürerken: "Güneş patlaması · 2 gün sonra", "Uzun gece sürüyor (1/2)". **Geri sayımlı.** Üstüne gelince **etkilenecek yapılar** listelenir. Olay sürerken ekran rengi hafifçe değişir (fırtına: turuncu, gece: lacivert). |
| Sol panel: Yapı paleti | 5 kategori (Güç, Yaşam alanı, Lojistik, Sanayi, Koruma ve bilim; her birinin rengi var). Her yapıda: ad, NASA/Oyun rozeti, **inşaat süresi**, başlatma saati, adet (2/4) ya da "Gün 3" kilidi. Kilitli/sınırı dolu/saati yetmeyen yapı soluk. |
| Orta: 3B saha | 12×12 ızgara. Bkz. §3. |
| Sağ panel: Seçili / Önizleme | Duruma göre 4 hal: **(a)** hiçbir şey seçili değil → Bölge özet kartı + "Sıradaki işler" listesi + "Nasıl oynanır" · **(b)** paletten yapı seçili → yapı kartı + "önce → sonra" önizleme (yeşil +, kırmızı −) · **(c)** sahnede yapı seçili → durum (çalışıyor/inşaat/bağsız), verim %, etkiler, **Gerçek bilgi** notu (NASA yapılarında, kaynak adıyla), Döndür / Taşı / Sök, görevler · **(d)** taşıma modu |
| Alt şerit | Kalan saat (24 çentik) · İnşaat kuyruğu (aynı anda 2 çalışır, diğerleri "sırada") · **Günü bitir** (büyük, her zaman görünür) · "Yüzdeler oyun puanıdır" |
| Gün sonu sorusu | Kalan saat ≤2 ya da işler bitince: "Kalan N saat: isteğe bağlı iş yap ya da günü bitir." |

### 2.3 Pencereler (modal)
- **Gün sonu özeti** (K-038): en fazla 5 sayı (oksijen, su, yiyecek net; enerji kapsama %; moral değişimi), NASA/Oyun rozetli; olay ve ikmal notu. Ayarlardaki "Gün sonunda duraklat" kapalıysa çıkmaz.
- **Oyun sonu raporu:** başarı %, 5 bileşenli puan dökümü, "Zorunlu 24'ten X yapı", eksik yapılar ve kaybettirdiği puan, erken bittiyse neden; **Tekrar dene** ve **Ana menü**.
- **Bilgi ve kaynaklar** (K-040): "Hangi veriyi neden kullandık" + veri kayıtları listesi (kaynak, bağlantı, tarih, lisans). Faz 7'deki tek sayfanın oyun içi karşılığı.
- **Ayarlar:** "Gün sonunda duraklat" anahtarı · "Kaydı sil" (onay ister) · veri durumu.
- **Kırılım:** göstergeye tıklayınca (yukarıda).

## 3. 3B saha (şu an küçük; büyütülecek)
- Takım notu: 3B alan **büyütülecek**; kit arazi ilkesi gereği zemin **gerçek bir Ay bölgesi** (NASA Artemis III aday bölgesi) olmalı, uydurma arazi yok. Zemin dokusu/yükseklik verisi eklenirse kaynağı yazılır.
- Mini harita **yok** (K-036).
- Ghost (yerleştirme önizlemesi): geçerli kare **yeşil**, geçersiz **kırmızı** (kit: kırmızı **taralı** isteniyor; tarama deseni tasarımda eklenebilir).
- Bağlı olmayan yapı **gri**; inşaattaki yapı yarı saydam; seçili yapının altında halka.
- Her yapının **kapısı** var (sarı işaret). Kapı koridora/yola bakmalı (kapı kuralı K-042). Gerçek modeller gelince kapı modelin kapısıyla hizalanmalı.
- Yapı etiketi: ad + verim % (ya da "5 sa" inşaat, "bağsız") + gerekirse ⚠ uyarı.
- Canlılık (K-041): güneş ışığı bölgeye göre, uzun gecede karanlık, yapı pencere ışıkları, iniş alanında toz. Duman eklenmedi (tasarımda düşünülebilir).
- Kontroller: sol tık seç/yerleştir, sürükle döndür, tekerlek yakınlaştır, **sağ tık vazgeç**, sağ tık sürükle kaydır, Esc iptal. Bu ipucu ekranda görünmeli.
- Mürettebat: 4 astronot modeli sahanın kenarında duruyor (yürümez, K-019 B).

## 4. Renk ve dil
- Mevcut renkler: koyu lacivert zemin, amber vurgu (Günü bitir, seçim), mercan kırmızı (uyarı), yeşil (olumlu). Kategori renkleri `src/content/structures.json` içinde.
- Uyarı dili: kısa ve eylem söyleyen ("Kapıyı koridora çevir", "Sığınak kur"). Teknik terim varsa bir cümleyle açıklanır.
- Türkçe; sayılar Türkçe biçimde (virgül ondalık: `0,89`).

## 5. Tasarımı teslim ederken
- Görsel/eskizleri `eskizler/` klasörüne koy (PNG/JPG ya da Figma bağlantısı).
- Kod editörü ekibi yerleşimi `src/ui/` (HTML/CSS) ve `src/scene/` (3B) içinde uygular; simülasyon mantığı (`src/sim/`) değişmez.
- Yeni bir öğe (örnek: mini harita, açılış sahnesi) istersen takıma söyle: Ek İstek Kartı ile karar günlüğüne yazılır.
- Kontrol listesi (Faz 5 "bitti sayılır"): **Açıklama olmadan yeni biri durumu okuyabiliyor mu? Sıradaki yapıyı, yapım süresini ve nasıl vazgeçeceğini (sağ tık) görebiliyor mu?**

## 6. Model inceleme sayfası
`inceleme.html` (geliştirme: `npm run dev` → `/inceleme.html`): 24 yapı + 4 astronotun GLB'sini döndürüp yakından görmek için. Model gelmediyse geçici blok görünür.
