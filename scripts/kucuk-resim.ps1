# Eskizlerden palet için küçük resim (96×96 PNG) üretir: public/thumbs/<id>.png
# Windows'un yerleşik görüntü bileşenlerini (WPF/WIC) kullanır; ek program gerekmez.
# Çalıştırma: powershell -ExecutionPolicy Bypass -File scripts/kucuk-resim.ps1
Add-Type -AssemblyName PresentationCore, WindowsBase

$kok = Split-Path -Parent $PSScriptRoot
$cikis = Join-Path $kok 'public/thumbs'
New-Item -ItemType Directory -Force -Path $cikis | Out-Null
$boy = 96

$idler = @('reactor','battery','power-relay','range-extender','life-support','sleep-quarters','galley',
  'hygiene-exercise','greenhouse','medbay','corridor','airlock','landing-pad','rover-garage','vehicle-park',
  'road','cargo-storage','liquid-storage','water-recovery','water-refinery','central-hub','cooling',
  'radiation-shelter','science-station')

foreach ($id in $idler) {
  $kaynak = @('png','webp','jpg') | ForEach-Object { Join-Path $kok "eskizler/$id.$_" } | Where-Object { Test-Path $_ } | Select-Object -First 1
  if (-not $kaynak) { Write-Output "$id : eskiz yok"; continue }
  try {
    $akis = [System.IO.File]::OpenRead($kaynak)
    $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create($akis, 'PreservePixelFormat', 'OnLoad')
    $kare = $dec.Frames[0]
    $akis.Close()
    # Ortadan kare kırp (yapı görselin ortasında; kenarın %8'i atılır)
    $w = $kare.PixelWidth; $h = $kare.PixelHeight
    $k = [Math]::Floor([Math]::Min($w, $h) * 0.84)
    $rect = New-Object System.Windows.Int32Rect ([int](($w - $k) / 2)), ([int](($h - $k) / 2)), $k, $k
    $kirp = New-Object System.Windows.Media.Imaging.CroppedBitmap $kare, $rect
    $olcek = $boy / $k
    $tf = New-Object System.Windows.Media.ScaleTransform $olcek, $olcek
    $kucuk = New-Object System.Windows.Media.Imaging.TransformedBitmap $kirp, $tf
    $enc = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
    $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($kucuk))
    $hedef = Join-Path $cikis "$id.png"
    $fs = [System.IO.File]::Create($hedef)
    $enc.Save($fs)
    $fs.Close()
    Write-Output ("{0} : {1} KB ({2})" -f $id, [Math]::Round((Get-Item $hedef).Length / 1KB, 1), (Split-Path -Leaf $kaynak))
  } catch {
    Write-Output "$id : HATA $($_.Exception.Message)"
  }
}
