# Devir notu · Takım: Takım 7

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
