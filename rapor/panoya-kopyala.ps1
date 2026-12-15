# takim7-rapor.html dosyasini bicimli (HTML) olarak panoya kopyalar.
# Sonra Google Dokuman'da Ctrl+A, Ctrl+V ile icerik degistirilir.
Add-Type -AssemblyName System.Windows.Forms
$path = Join-Path $PSScriptRoot "takim7-rapor.html"
$html = [IO.File]::ReadAllText($path, [Text.Encoding]::UTF8)
$body = [regex]::Match($html, '(?s)<body>(.*)</body>').Groups[1].Value
$fragment = "<html><body><!--StartFragment-->$body<!--EndFragment--></body></html>"
$header = "Version:0.9`r`nStartHTML:{0:D10}`r`nEndHTML:{1:D10}`r`nStartFragment:{2:D10}`r`nEndFragment:{3:D10}`r`n"
$enc = [Text.Encoding]::UTF8
$hLen = $enc.GetByteCount(($header -f 0,0,0,0))
$startHtml = $hLen
$startFrag = $hLen + $enc.GetByteCount($fragment.Substring(0, $fragment.IndexOf("<!--StartFragment-->") + 20))
$endFrag = $hLen + $enc.GetByteCount($fragment.Substring(0, $fragment.IndexOf("<!--EndFragment-->")))
$endHtml = $hLen + $enc.GetByteCount($fragment)
$cf = ($header -f $startHtml, $endHtml, $startFrag, $endFrag) + $fragment
$data = New-Object System.Windows.Forms.DataObject
$data.SetData("HTML Format", (New-Object IO.MemoryStream (,$enc.GetBytes($cf))))
$plain = [regex]::Replace($body, '<[^>]+>', '')
$data.SetText([Net.WebUtility]::HtmlDecode($plain))
[System.Windows.Forms.Clipboard]::SetDataObject($data, $true)
"Rapor panoya kopyalandi."
