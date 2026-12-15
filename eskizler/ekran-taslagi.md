# Ekran Taslağı (Faz 2 çıktısı, Faz 5'te uygulanacak)

Tek HTML sayfası (`index.html`). En fazla 3 gösterge grubu. Her sayı `bar + sayı + ± akış`
biçiminde; etiket 1–3 sözcük; her sayının yanında "NASA" ya da "Oyun" rozeti.
Bir kartta en fazla 5 sayı. Ekranda az yazı.

```
┌─────────────────────────────────────────────────────────────────────────┐
│ YAŞAM                │ ENERJİ              │ GÖREV                     │
│ O2 ▓▓▓▓░ %72 ±4 NASA  │ Güç ▓▓▓▓▓ %91 ±2    │ Başarı %64 · Gün 4/10   │
│ Su ▓▓▓▓▓ %85 ±3 NASA  │                     │ Mürettebat: 4           │
│ Yiyecek ▓▓▓░ %60 ±1  │                     │ "yüzdeler oyun puanıdır"│
├──────────────┬─────────────────────────────┬───────────────────────────┤
│ YAPI PALETİ  │ 3B SAHNE (ızgara)           │ SEÇİLİ YAPI KARTI       │
│ Açılma günü  │ Bağlı: normal renk          │ Ad · durum · etki       │
│ dolan yapılar│ Bağsız: gri, çalışmaz       │ en fazla 5 sayı,        │
│              │ Önizleme: yeşil + / kırmızı │ rozetleriyle            │
│              │ Kırmızı ikon: kaynak <%20   │                         │
├──────────────┴─────────────────────────────┴───────────────────────────┤
│ Alt bar: [Günü bitir] · İnşaat kuyruğu (2) · Uyarı şeridi (olay varsa) │
└─────────────────────────────────────────────────────────────────────────┘
Son: kısa rapor (kaç/24 tamamlandı, eksikler, kayıp puan) + [Tekrar dene]
```

Kurallar (`kit/2-GOREV-VE-CEKIRDEK.md` §6):

- Üst panel en fazla 3 grup: Yaşam (oksijen, su/yiyecek, moral) · Enerji (güç) ·
  Görev (başarı %, gün, bilim puanı). "Mürettebat: N · Gün X/Y" sürekli görünür.
- Kaynak %20'nin altına inince göstergesi kırmızı yanıp söner; sorunlu modülün
  üstünde ikon belirir.
- Yerleştirme önizlemesi: modülü koymadan önce "önce → sonra" etkisi (yeşil +, kırmızı −).
- Zaman kontrolü: gün 24 saatlik bütçedir, her iş saat harcar, zaman kendiliğinden
  akmaz. Her zaman "Günü bitir" düğmesi. Duraklat / 1x / 2x yalnız Faz 2 zaman modeli
  B seçildiyse gelir.
- Oyun bitince kısa rapor + "tekrar dene" düğmesi.
- Harita ya işe yarar ya da yoktur; gerçek Ay bölgesi kullanılır (Slater Plain, K-004).
