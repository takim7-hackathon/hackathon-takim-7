# Tripo kredi korumalı toplu üretim (Takım REGOLİT)
# Kullanım (proje klasöründe, PowerShell):
#   .\scripts\tripo-uret.ps1 -Kisi 2 -Butce 300         # 2. kişi (3. kişi için -Kisi 3); görseller eskizler\<id>.png/.webp adıyla olmalı`r`n#   .\scripts\tripo-uret.ps1 -Butce 350                 # 1. kişi: 10 model, en çok 350 kredi, dokulu v3.1
#   .\scripts\tripo-uret.ps1 -Butce 250 -Dokusuz        # daha ucuz: dokusuz (model başı ~20 kredi)
#   .\scripts\tripo-uret.ps1 -Sadece reactor            # yalnızca tek model (taslak deneme)
#   .\scripts\tripo-uret.ps1 -Butce 300 -Planla         # yalnızca tahmin, hiçbir şey üretmez
# Kurallar: onaysız üretmez, bütçeyi aşmaz, bozuk modeli kendiliğinden yeniden üretmez,
# ilk modelden sonra durup onay ister (taslak deneme), harcamayı varliklar\kredi-kaydi-kisi<N>.csv dosyasına yazar (her kişi ayrı dosya, git çakışması olmaz).
# Gizli bilgi okumaz: yalnızca "tripo balance" ve "tripo make" çalıştırır.

param(
  [ValidateSet(1,2,3)][int]$Kisi = 1,           # 1, 2 ya da 3. kişinin hazır yapı listesi
  [int]$Butce = 350,                  # bu çalıştırmada harcanabilecek en çok kredi
  [int]$MaksModelBasi = 50,           # tek model bundan pahalıya mal olursa durur
  [string]$Model = 'tripo-v3.1',      # en ucuz denenen model (tahmin ~30 kredi)
  [switch]$Dokusuz,                   # doku kredisini kapatır (tahmin ~20 kredi, model düz gri olur)
  [string[]]$Sadece = @(),            # yalnızca bu yapı kimlikleri
  [switch]$Tekrar,                    # var olan modelin üzerine yeniden üretir
  [switch]$Planla                     # yalnızca tahmin
)
$ErrorActionPreference = 'Stop'
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
try { $env:Path += ';' + (npm prefix -g) } catch {}
Set-Location (Split-Path -Parent $PSScriptRoot)

# 1. kişinin yapıları: kimlik = görsel dosyası
$liste = [ordered]@{
  'reactor'        = 'eskizler\reactor-sade.webp'
  'cooling'        = 'eskizler\cooling.png'
  'battery'        = 'eskizler\battery.png'
  'power-relay'    = 'eskizler\power-relay.png'
  'life-support'   = 'eskizler\life-support.png'
  'water-recovery' = 'eskizler\water-recovery.png'
  'water-refinery' = 'eskizler\water-refinery.png'
  'landing-pad'    = 'eskizler\landing-pad.png'
  'range-extender' = 'eskizler\range-extender.png'
  'liquid-storage' = 'eskizler\liquid-storage.webp'
}
if ($Kisi -ne 1 -and $Sadece.Count -eq 0) {
  $ids = if ($Kisi -eq 2) { 'sleep-quarters','galley','hygiene-exercise','medbay','greenhouse','science-station','radiation-shelter','central-hub','airlock' } else { 'corridor','road','vehicle-park','rover-garage','cargo-storage','astronaut-1','astronaut-2','astronaut-3','astronaut-4' }
  $liste = [ordered]@{}; foreach ($id in $ids) { $f = Get-ChildItem eskizler -Filter "$id.*" -ErrorAction SilentlyContinue | Select-Object -First 1; if ($f) { $liste[$id] = "eskizler\$($f.Name)" } else { Write-Host "Görsel henüz yok (atlanacak): eskizler\$id.png/.webp" -ForegroundColor Yellow } }
}
if ($Sadece.Count -gt 0) { $liste = [ordered]@{}; foreach ($id in $Sadece) { $f = Get-ChildItem eskizler -Filter "$id.*" | Select-Object -First 1; if (-not $f) { throw "Görsel yok: eskizler\$id.*" }; $liste[$id] = "eskizler\$($f.Name)" } }

function Get-Bakiye { (tripo balance | ConvertFrom-Json).balance }
function Get-Parametreler {
  $p = @('--model', $Model, '-p', 'face_limit=10000', '-p', 'pbr=false')
  if ($Dokusuz) { $p += @('-p', 'texture=false') } else { $p += @('-p', 'texture_quality=standard') }
  return $p
}
$par = Get-Parametreler

# 2. Tahmin (kredi harcamaz)
Write-Host "`n== Tahmin (--dry-run, kredi harcanmaz) ==" -ForegroundColor Cyan
$plan = @(); $toplam = 0
foreach ($id in $liste.Keys) {
  $img = $liste[$id]
  if (-not (Test-Path $img)) { Write-Host "ATLANDI (görsel yok): $id" -ForegroundColor Yellow; continue }
  if ((Test-Path "varliklar\$id.glb") -and -not $Tekrar) { Write-Host "ATLANDI (model zaten var): $id" -ForegroundColor Yellow; continue }
  $r = tripo make $img --name $id @par --dry-run --json | ConvertFrom-Json
  if (-not $r.valid) { throw "Geçersiz plan ($id): $($r.errors -join '; ')" }
  if ($null -eq $r.generation_credits_estimate) { throw "Bu model için tahmin yok ($Model); önce tek model deneyin." }
  $e = [int]$r.generation_credits_estimate; $toplam += $e
  $plan += [pscustomobject]@{ id = $id; img = $img; tahmin = $e }
  Write-Host ("{0,-16} {1,4} kredi" -f $id, $e)
}
$bakiye = Get-Bakiye
Write-Host ("`nToplam tahmin: {0} kredi · bütçe: {1} · hesap bakiyesi: {2}" -f $toplam, $Butce, $bakiye) -ForegroundColor Cyan
if ($plan.Count -eq 0) { Write-Host 'Üretilecek model yok.'; return }
if ($toplam -gt $Butce)  { throw "Tahmin bütçeyi aşıyor ($toplam > $Butce). -Butce artırın, -Dokusuz deneyin ya da -Sadece ile azaltın." }
if ($toplam -gt $bakiye) { throw "Bakiye yetmiyor ($toplam > $bakiye)." }
if ($Planla) { Write-Host 'Yalnızca planlama; hiçbir şey üretilmedi.'; return }

$yanit = Read-Host "`nBu planı onaylıyor musunuz? Üretim kredi harcar. Onay için E yazın"
if ($yanit -ne 'E') { Write-Host 'İptal edildi; kredi harcanmadı.'; return }

# 3. Üretim
$kayit = "varliklar\kredi-kaydi-kisi$Kisi.csv"
if (-not (Test-Path $kayit)) { 'tarih,id,model,doku,harcanan_kredi,kalan_kredi' | Out-File $kayit -Encoding utf8 }
$harcanan = 0; $n = 0
foreach ($it in $plan) {
  $n++
  if ($harcanan + $it.tahmin -gt $Butce) { Write-Host "Bütçe sınırı: $($it.id) ve sonrası üretilmedi." -ForegroundColor Yellow; break }
  $once = Get-Bakiye
  Write-Host ("`n[{0}/{1}] {2} üretiliyor..." -f $n, $plan.Count, $it.id) -ForegroundColor Green
  $json = tripo make $it.img --name $it.id @par --yes --json
  if ($LASTEXITCODE -ne 0) { Write-Host "Üretim başarısız ($($it.id)), çıkış kodu $LASTEXITCODE. Otomatik yeniden denenmez." -ForegroundColor Red; break }
  $sonuc = $json | ConvertFrom-Json
  $sonra = Get-Bakiye; $fark = $once - $sonra; $harcanan += $fark
  if ($sonuc.model_file -and (Test-Path $sonuc.model_file)) {
    $uzanti = [IO.Path]::GetExtension($sonuc.model_file)
    Copy-Item $sonuc.model_file "varliklar\$($it.id)$uzanti" -Force
    Write-Host ("Kaydedildi: varliklar\{0}{1}" -f $it.id, $uzanti)
  } else { Write-Host 'Model dosyası bulunamadı; tripo-out klasörüne bakın.' -ForegroundColor Yellow }
  ('{0},{1},{2},{3},{4},{5}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm'), $it.id, $Model, $(if ($Dokusuz) { 'yok' } else { 'standart' }), $fark, $sonra) | Add-Content $kayit -Encoding utf8
  Write-Host ("Harcanan: {0} kredi (tahmin {1}) · kalan hesap: {2} · bu çalıştırmada toplam: {3}/{4}" -f $fark, $it.tahmin, $sonra, $harcanan, $Butce)
  if ($fark -gt $MaksModelBasi) { Write-Host "Model başına sınır aşıldı ($fark > $MaksModelBasi). Duruyorum." -ForegroundColor Red; break }
  if ($n -eq 1 -and $plan.Count -gt 1) {
    $d = Read-Host "`nİlk model bitti (taslak deneme). inceleme.html ya da vitrinde kaliteye bakın. Devam için E yazın"
    if ($d -ne 'E') { Write-Host 'Durduruldu. Kalan modeller üretilmedi.'; break }
  }
}
Write-Host ("`nBitti. Bu çalıştırmada harcanan: {0} kredi. Kalan hesap: {1}" -f $harcanan, (Get-Bakiye)) -ForegroundColor Cyan
Write-Host 'Sonraki adım: varliklar\KAYITLAR.md ve kredi-plani.md 7. bölümünü doldurun (Claude Code yapar).'
