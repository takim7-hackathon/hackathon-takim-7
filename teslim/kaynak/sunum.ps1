$ErrorActionPreference='Stop'
$KOK='C:\GECICI\teslim'
$IMGD="$KOK\img"; $THMD='C:\Projeler\hackathon-takim-7\public\thumbs'
$acikti = [bool](Get-Process POWERPNT -ErrorAction SilentlyContinue)
$app = New-Object -ComObject PowerPoint.Application
function Rgb2($h){ [Convert]::ToInt32($h.Substring(4,2)+$h.Substring(2,2)+$h.Substring(0,2),16) }
# tema renkleri: 13 koyu zemin, 14 acik yazi, 15 panel, 16 soluk yazi, 5 gunes, 6 buz, 7 yesil, 8 mercan
function New-Deck($ad){
  $script:p=$app.Presentations.Add(0); $p.PageSetup.SlideWidth=960; $p.PageSetup.SlideHeight=540
  $m=$p.SlideMaster; $c=$m.Theme.ThemeColorScheme
  $r='0D161F','F2F5F3','1C2B38','B4C2CC','E9B44C','8FD3F4','7CC79A','E66B5F','B8A6F2','D8DEE2','8FD3F4','B8A6F2'
  for($i=0;$i -lt 12;$i++){ $c.Colors($i+1).RGB = Rgb2 $r[$i] }
  $m.Theme.ThemeFontScheme.MajorFont(1).Name='Arial'; $m.Theme.ThemeFontScheme.MinorFont(1).Name='Calibri'
  $m.Background.Fill.Solid(); $m.Background.Fill.ForeColor.ObjectThemeColor=13
  foreach($L in @($m)+@($m.CustomLayouts(6))){ foreach($s in $L.Shapes){ if($s.Type -eq 14 -and $s.PlaceholderFormat.Type -eq 1){
    $s.Left=44;$s.Top=26;$s.Width=872;$s.Height=56;$f=$s.TextFrame;$f.MarginLeft=0;$f.VerticalAnchor=3;$f.TextRange.Font.Size=34;$f.TextRange.Font.Bold=-1;$f.TextRange.Font.Color.ObjectThemeColor=14;$s.TextFrame2.AutoSize=0 } } }
  $script:lay=$m.CustomLayouts(6); for($i=$lay.Shapes.Count;$i -ge 1;$i--){ if($lay.Shapes($i).PlaceholderFormat.Type -ne 1){$lay.Shapes($i).Delete()} }
  $lay.Name='REGOLIT baslik'
  for($i=$m.CustomLayouts.Count;$i -ge 1;$i--){ if($m.CustomLayouts($i).Name -ne 'REGOLIT baslik'){ $m.CustomLayouts($i).Delete() } }
}
function Slayt($baslik,$not){ $script:s=$p.Slides.AddSlide($p.Slides.Count+1,$lay); $s.Shapes(1).TextFrame.TextRange.Text=$baslik; $s.NotesPage.Shapes.Placeholders(2).TextFrame.TextRange.Text=$not }
function Yazi([string]$t,[double]$x,[double]$y,[double]$w,[double]$h,[double]$b=16,[int]$renk=14,[int]$kalin=0,[int]$hiza=1){ $q=$s.Shapes.AddTextbox(1,$x,$y,$w,$h);$f=$q.TextFrame;$f.AutoSize=0;$f.WordWrap=-1;$q.Height=$h;$f.MarginLeft=0;$f.MarginRight=0;$f.MarginTop=0;$f.MarginBottom=0;$f.TextRange.Text=$t;$f.TextRange.Font.Size=$b;$f.TextRange.Font.Bold=$kalin;$f.TextRange.Font.Color.ObjectThemeColor=$renk;$f.TextRange.ParagraphFormat.Alignment=$hiza; $q }
function Panel([double]$x,[double]$y,[double]$w,[double]$h,[int]$renk=15,[double]$say=0,[double]$r=0.05){ $q=$s.Shapes.AddShape(5,$x,$y,$w,$h);$q.Adjustments.Item(1)=$r;$q.Line.Visible=0;$q.Fill.ForeColor.ObjectThemeColor=$renk;$q.Fill.Transparency=$say;$q }
function Resim([string]$f,[double]$x,[double]$y,[double]$w,[double]$h,[string]$alt,[int]$yuv=1){ $q=$s.Shapes.AddPicture($f,0,-1,$x,$y,-1,-1);$q.LockAspectRatio=0;$ow=$q.Width;$oh=$q.Height;$o=$ow/$oh;$n=$w/$h
  if($o -gt $n){$k=($ow-$oh*$n)/2;$q.PictureFormat.CropLeft=$k;$q.PictureFormat.CropRight=$k}else{$k=($oh-$ow/$n)/2;$q.PictureFormat.CropTop=$k;$q.PictureFormat.CropBottom=$k}
  $q.Left=$x;$q.Top=$y;$q.Width=$w;$q.Height=$h; if($yuv){$q.AutoShapeType=5;$q.Adjustments.Item(1)=0.05}; $q.AlternativeText=$alt; $q }
function Kapak($resim,$alt){ $q=Resim $resim 0 0 960 540 $alt 0; $q.ZOrder(1) }
function Perde($x,$w,$s1=0.12){ $q=$s.Shapes.AddShape(1,$x,0,$w,540);$q.Line.Visible=0;$q.Fill.ForeColor.ObjectThemeColor=13;$q.Fill.TwoColorGradient(2,1);$q.Fill.ForeColor.ObjectThemeColor=13;$q.Fill.BackColor.ObjectThemeColor=13;$q.Fill.GradientStops(1).Transparency=$s1;$q.Fill.GradientStops(2).Transparency=1;$q.ZOrder(1);$q.ZOrder(2);$q }
function Kart($x,$y,$w,$h,$bas,$ic,$renk=5,$yb=19){ [void](Panel $x $y $w $h); [void](Yazi $bas ($x+16) ($y+14) ($w-32) 28 22 $renk -1); [void](Yazi $ic ($x+16) ($y+46) ($w-32) ($h-50) $yb) }
function Sayi($x,$y,$w,$n,$t){ [void](Yazi $n $x $y $w 60 48 5 -1); [void](Yazi $t $x ($y+62) $w 44 16 16) }
function Grafik([double]$x,[double]$y,[double]$w,[double]$h){
  $v=@(@('Takım içi, 4 bölge',95.4,'%95,4',7),@('Dış oyuncu 1, telefon',95.3,'%95,3',7),@('Dış oyuncu 2, telefon',89.4,'%89,4',7),@('Puan yetmedi',71.8,'%71,8',8),@('Su bitti, 8. gün',71.6,'%71,6',8))
  $bx=$x+190; $bw=$w-190-70; $sat=($h-34)/5
  for($i=0;$i -lt 5;$i++){ $yy=$y+30+$i*$sat; [void](Yazi $v[$i][0] $x ($yy+($sat-38)/2+8) 180 24 16 14); $q=Panel $bx ($yy+($sat-38)/2) ($bw*$v[$i][1]/100) 38 $v[$i][3] 0 0.08; [void](Yazi $v[$i][2] ($bx+12) ($yy+($sat-38)/2+7) 70 24 18 13 -1) }
  $hx=$bx+$bw*0.8; $cz=$s.Shapes.AddLine($hx,($y+26),$hx,($y+$h)); $cz.Line.ForeColor.ObjectThemeColor=14; $cz.Line.Weight=2; $cz.Line.DashStyle=4; [void](Yazi 'Hedef %80' ($hx-60) $y 120 22 16 14 -1 2) }
function Bitir($ad){ $p.SaveAs("$KOK\$ad.pptx",24); $p.SaveAs("$KOK\$ad.pdf",32); $p.Export("$KOK\$ad-png",'PNG',1280,720); $p.Close() }
function Sorun(){
  $l=@(@('radiation-shelter','Radyasyon','Kalın regolit kabuklu sığınak, güneş patlamasında ekibi korur.'),@('battery','Uzun karanlık','Reaktör ve batarya, güneş yokken üssü ayakta tutar.'),@('water-refinery','Su ve hava','Buzdan su, sudan oksijen. Kullanılan suyun %98''i geri döner.'),@('landing-pad','Geciken ikmal','Üs kendi suyunu ve yiyeceğini üretir, gemiyi beklemez.'))
  for($i=0;$i -lt 4;$i++){ $x=44+$i*221; [void](Panel $x 146 209 350); [void](Resim "$THMD\$($l[$i][0]).png" ($x+14) 160 181 181 $l[$i][1]); [void](Yazi $l[$i][1] ($x+14) 352 181 28 21 5 -1); [void](Yazi $l[$i][2] ($x+14) 382 181 108 17) } }
function Dongu($y){
  $l=@(@('reactor','Reaktör','enerji'),@('water-refinery','Su rafinerisi','buzdan su'),@('life-support','Yaşam desteği','oksijen'),@('sleep-quarters','Dört astronot','kullanır'),@('water-recovery','Geri kazanım','%98 su'))
  for($i=0;$i -lt 5;$i++){ $x=44+$i*180; [void](Resim "$THMD\$($l[$i][0]).png" ($x+6) $y 140 140 $l[$i][1]); [void](Yazi $l[$i][1] $x ($y+148) 152 24 18 14 -1 2); [void](Yazi $l[$i][2] $x ($y+172) 152 22 16 16 0 2)
    if($i -lt 4){ $o=$s.Shapes.AddShape(33,($x+156),($y+61),20,18);$o.Line.Visible=0;$o.Fill.ForeColor.ObjectThemeColor=5 } } }
$oyunL='takim7-hackathon.github.io/hackathon-takim-7'
function Link($x,$y,$w){ $q=Yazi $oyunL $x $y $w 28 18 6 -1; $q.TextFrame.TextRange.ActionSettings(1).Hyperlink.Address="https://$oyunL/" }

try {
# ---------------- 10 dakikalık sunum ----------------
New-Deck 'sunum'
Slayt 'İlk Kalıcı Üs' "SÜRE 0:00–0:20. Merhaba, biz Takım REGOLİT. Adımızı Ay yüzeyini kaplayan toz ve kayadan aldık. Projemiz İlk Kalıcı Üs: Ay'ın güney kutbunda, gerçek verilerle kurulan, oynanabilen bir üs."
Kapak "$IMGD\hero-e.jpg" 'Oyundan: Slater Plain bölgesinde tamamlanmış üs'; [void](Perde 0 640 0.35)
$b=$s.Shapes(1); $b=$s.Shapes.Title; $b.Top=44;$b.Width=560;$b.Height=70;$b.TextFrame.TextRange.Font.Size=54
[void](Yazi "Ay'ın güney kutbunda 10 gün, 24 yapı, 4 astronot" 44 118 640 34 24); [void](Yazi 'Takım REGOLİT · EarthBase Hackathon · 26 Aralık 2026' 44 480 560 26 16 16)
Slayt 'Önce 30 saniye izleyelim' "SÜRE 0:20–0:55. Showreel burada oynar. Videoyu eklemek için: Ekle > Video > Bu cihaz, sonra videoyu slaydın tamamına yayın. Video açılmazsa bu görüntüyle devam edin."
Kapak "$IMGD\hero-c.jpg" 'Oyundan: yaşam alanı ve astronotlar'; [void](Perde 0 620 0.2)
Slayt "Ay'da yaşamak bir tasarım sorunu" "SÜRE 0:55–1:45. Ay'da dört büyük tehlike var: radyasyon, uzun karanlık, suyun ve havanın olmaması, Dünya'dan gelen ikmalin gecikmesi. Her birine bir yapıyla ve bir yerleşim kararıyla cevap verdik."
[void](Yazi 'Dört tehlikeye dört mimari cevap verdik. Her biri oyunda çalışan bir yapı.' 44 100 860 50 20 16); Sorun
Slayt "Üssün yerini NASA verisiyle seçtik" "SÜRE 1:45–2:35. Dördü de NASA'nın Artemis III aday bölgesi. Arazi gerçek: LRO uydusunun yükseklik ölçümünden geliyor. Güneş ve su çarpanlarının büyüklüğü oyun değeri. Seçimin bir bedeli var: güneş çoksa su uzak, su çoksa güneş az."
$l=@(@('hero-e','Slater Plain','Düz ova, ilk üs için kolay','Güneş ×1,00  Su ×1,00'),@('hero-a','Malapert Massif','Güneşli sırt, su uzak','Güneş ×1,30  Su ×0,80'),@('hero-h','Nobile Rim 1','Krater kenarı, ışık ve gölge','Güneş ×1,15  Su ×0,95'),@('hero-g','Peak near Cabeus B','Buz bol, güneş az','Güneş ×0,70  Su ×1,40'))
for($i=0;$i -lt 4;$i++){ $x=44+($i%2)*442; $y=104+[Math]::Floor($i/2)*206; [void](Panel $x $y 430 192); [void](Resim "$IMGD\$($l[$i][0]).jpg" ($x+10) ($y+10) 212 172 $l[$i][1]); [void](Yazi $l[$i][1] ($x+236) ($y+22) 184 50 20 5 -1); [void](Yazi $l[$i][2] ($x+236) ($y+76) 184 44 16); [void](Yazi $l[$i][3].Replace('  ',"`r") ($x+236) ($y+128) 184 46 16 6 -1) }
[void](Yazi 'Bölgeler ve arazi: NASA (Artemis III adayları, LRO LOLA). Çarpanlar: oyun değeri.' 44 514 872 18 12 16)
Slayt 'İki malzeme, tek bağlantı' "SÜRE 2:35–3:40. Kahn'ın hizmet eden ve hizmet edilen mekân ayrımını kullandık. Makineler metal kapsülde, insanlar regolit kabukta. Regolit yerel malzeme: Dünya'dan taşınmaz, radyasyondan ve sıcaklık farkından korur. Hepsi aynı yuvarlak halkayla birleştiği için üs parça parça büyür."
[void](Resim "$IMGD\hero-c.jpg" 44 104 430 390 'Oyundan: kapsül ve kubbelerin koridorla birleşmesi')
Kart 490 104 426 120 'Metal kapsül' 'Reaktör, yaşam desteği, su sistemleri. Dünya''dan hazır gelir, hızla bağlanır.'
Kart 490 239 426 120 'Regolit kabuk' 'Uyku, mutfak, revir, sera. Ay toprağından baskıyla örtülür, radyasyona karşı korur.'
Kart 490 374 426 120 'Ortak halka' 'Bütün yapılar aynı bağlantıyı kullanır. Merkez yapının dört yönü büyümeye açıktır.'
Slayt 'Üs suyunu ve havasını kendisi üretir' "SÜRE 3:40–4:30. Dört kişinin bir günlük ihtiyacı NASA verisi: 17,4 kilo su, 6 kilo yiyecek, 3,3 kilo oksijen. Buzdan su, sudan oksijen üretiyoruz. Suyun yüzde 98'i geri kazanılıyor; bu oran Uluslararası Uzay İstasyonu'nda ulaşılan gerçek oran. Güneş yokken enerji reaktör ve bataryadan gelir."
Dongu 108; Sayi 44 356 270 '17,4 kg' 'su, 4 kişi için günde'; Sayi 334 356 270 '6,0 kg' 'yiyecek, 4 kişi için günde'; Sayi 624 356 290 '3,3 kg' 'oksijen, 4 kişi için günde'
[void](Yazi 'Kaynak: NASA BVAD (2018 sürümü) ve NASA, Uluslararası Uzay İstasyonu su geri kazanımı.' 44 500 872 18 12 16)
Slayt 'Fikirden oyuna 10 günde geldik' "SÜRE 4:30–5:20. KONUŞAN: DR ve YL. Vizyonu ve iş bölümünü burada anlatın. Her kararı numarayla yazdık, 70 karar var. Faz 4, Faz 3'ten önce bitti; çünkü modeller gelene kadar oyunu geçici bloklarla kurduk ve beklemedik."
$l=@(@('0','Kurulum','15 Ara'),@('1','Araştırma','15 Ara'),@('2','Planlama','15 Ara'),@('4','Oyun mantığı','15 Ara'),@('3','3B modeller','22 Ara'),@('5','Arayüz','24 Ara'),@('6','Test','24 Ara'),@('7','Yayın, sunum','26 Ara'))
for($i=0;$i -lt 8;$i++){ $x=44+$i*110; $q=Panel $x 128 102 168 $(if($i -eq 7){5}else{15}); $k=$(if($i -eq 7){13}else{14}); [void](Yazi "Faz $($l[$i][0])" ($x+10) 142 86 28 20 $(if($i -eq 7){13}else{5}) -1); [void](Yazi $l[$i][1] ($x+10) 180 86 60 16 $k); [void](Yazi $l[$i][2] ($x+10) 260 86 24 16 $k -1) }
Sayi 44 340 270 '70' 'numaralı karar, gerekçesiyle'; Sayi 334 340 270 '7 / 8' 'faz bitti, sonuncusu bugünkü sunum'; Sayi 624 340 290 '10' 'gün: 15–24 Aralık'
Slayt '28 model tek bir aile gibi görünüyor' "SÜRE 5:20–6:05. KONUŞAN: Faz 3 sorumlusu. 24 yapı ve 4 astronot. Hepsine aynı malzeme ve aynı halka tarifini verdik. İlk uyku alanının kapısı delikli çıktı; eskizi değiştirip yeniden ürettik. Bütçe 10 dolardı, 1,30 dolar arttı."
$t=Get-ChildItem $THMD -Filter *.png | Where-Object {$_.BaseName -notin 'road','vehicle-park','corridor'} | Select-Object -First 20
for($i=0;$i -lt 20;$i++){ [void](Resim $t[$i].FullName (44+($i%5)*114) (108+[Math]::Floor($i/5)*98) 92 92 $t[$i].BaseName) }
Sayi 650 104 266 '28' '3B model: 24 yapı, 4 astronot'; Sayi 650 234 266 '8,70 $' 'harcandı, 10 $ bütçenin içinden'; Sayi 650 364 266 '8 MB' 'model boyutu, 34 MB''tan küçültüldü'
Slayt 'Ekran, durumu tek bakışta anlatıyor' "SÜRE 6:05–6:50. KONUŞAN: Faz 4 ve Faz 5 sorumluları. Üstte yaşam, enerji ve görev göstergeleri. Her sayının yanında NASA ya da Oyun rozeti var. Şimdi yap çubuğu sıradaki işi söyler. Krizler günler öncesinden haber verilir."
[void](Resim "$IMGD\oyun-slater-plain-6.jpg" 44 126 612 344 'Oyun ekranı, 6. gün: güneş patlaması')
Kart 672 104 244 120 'NASA ya da Oyun' 'Her sayının nereden geldiği rozetle görünür.' 5 17
Kart 672 239 244 120 'Şimdi yap' 'Sıradaki yapıyı ve uygun yeri gösterir.' 5 17
Kart 672 374 244 120 'Erken uyarı' 'Patlama, uzun gece ve ikmal önceden bildirilir.' 5 17
Slayt 'Şimdi oynayalım' "SÜRE 6:50–7:50. Gameplay videosu ya da canlı oyun, 1 dakika. Canlı oynanacaksa sayfa önceden açılmış olsun. Video eklemek için: Ekle > Video > Bu cihaz."
Kapak "$IMGD\oyun-slater-plain-3.jpg" 'Oyun ekranı, 3. gün'; $q=Panel 44 400 640 104 13 0.08; $s.Shapes.Title.Left=68;$s.Shapes.Title.Top=408;$s.Shapes.Title.Width=600;$s.Shapes.Title.Height=48;$s.Shapes.Title.ZOrder(0); Link 68 462 600
Slayt 'Kazanmak mümkün, kaybetmek de' "SÜRE 7:50–8:35. KONUŞAN: Faz 6 sorumlusu. Dört bölgede 10'ar gün oynadık, hepsinde 24 yapı ve yüzde 95,4. Takım dışından iki kişi kendi telefonunda, oyunun rehberini izleyerek kazandı. Bilerek kötü oynadığımızda üs ayakta kalmadı. 39 otomatik test kuralları koruyor."
Grafik 44 100 620 390; Sayi 690 110 226 '%80' 'kazanma sınırı'; Sayi 690 240 226 '39' 'otomatik test geçiyor'; Sayi 690 370 226 '2' 'takım dışı oyuncu, ikisi de kazandı'
[void](Yazi 'Yüzdeler oyun puanıdır. Denemeler: 23–24 Aralık 2026.' 44 508 872 18 12 16)
Slayt 'Deneyince öğrendik' "SÜRE 8:35–9:15. Kendi cümlelerinizle anlatın. Dört örnek de bu projede yaşandı ve düzeltildi."
Kart 44 104 430 188 'Veriyi etiketle' 'Kaynağı olan sayı ile bizim koyduğumuz sayıyı ayırdık. Bir tüketim kaynağının sürümünü yanlış yazdığımızı böyle bulduk.'
Kart 486 104 430 188 'Telefonda dene' 'Telefonda sahanın yarısı görünmüyordu: 144 karenin 72''si. Görüş açısını değiştirdik, hepsi göründü.'
Kart 44 306 430 188 'Dışarıdan birine oynat' 'Yakınlaştırma çok hızlı geldi. Hızı yarıya indirdik.'
Kart 486 306 430 188 'Beklerken üret' 'Modeller gelene kadar geçici bloklarla çalıştık. Oyun hazırdı, modeller sonradan yerine oturdu.'
Slayt 'Takıma kattığı ve sıradaki adım' "SÜRE 9:15–10:00. Her üye bir cümleyle kendi kazanımını söyleyebilir. Sonra sıradaki adım: konsept olgunluk seviyemiz 3. Dördüncü seviye için gerçek kütle, maliyet ve güvenlik payı gerekiyor. Teşekkür ederiz, sorularınızı bekliyoruz."
Kapak "$IMGD\hero-b.jpg" 'Oyundan: Malapert Massif bölgesinde üs'; [void](Panel 44 104 430 262 13 0.1); [void](Panel 486 104 430 262 13 0.1)
[void](Yazi 'Projede çalıştığımız konular' 64 120 390 28 20 5 -1); $q=Yazi "Yapı malzemeleri: yerel regolit ve metal kapsül`rGüneş enerjisi: güneş, batarya ve reaktör dengesi`rMekân kurgusu: temiz ve kirli alan, komşuluk`rProje yönetimi: fazlar, kararlar, testler`rYapay zekâ ile kod ve 3B model üretimi" 64 160 390 200 19; $q.TextFrame.TextRange.ParagraphFormat.SpaceAfter=9
[void](Yazi 'Sıradaki adım: CML 3''ten 4''e' 506 120 390 28 20 5 -1); $q=Yazi "Yapıların gerçek kütlesi ve fırlatma sayısı`rGüç ve su için güvenlik payı`rBölgede sayısal eğim ve aydınlanma incelemesi`rİkinci yaşam kümesi ve daha kalabalık ekip" 506 160 390 200 19; $q.TextFrame.TextRange.ParagraphFormat.SpaceAfter=9
Link 44 468 640
Bitir 'sunum'
# ---------------- Pitch deck ----------------
New-Deck 'pitch'
Slayt 'İlk Kalıcı Üs' "0:00–0:08. Biz Takım REGOLİT. Ay'da ilk kalıcı üssü, karar vererek kurduğunuz bir simülasyon yaptık."
Kapak "$IMGD\hero-e.jpg" 'Oyundan: tamamlanmış üs'; [void](Perde 0 640 0.35); $b=$s.Shapes.Title; $b.Top=44;$b.Width=560;$b.Height=70;$b.TextFrame.TextRange.Font.Size=54
[void](Yazi "Gerçek Ay verisiyle, oynayarak üs tasarlamak" 44 118 640 34 24); [void](Yazi 'Takım REGOLİT · EarthBase Hackathon 2026' 44 480 560 26 16 16)
Slayt "Problem: Ay'da her karar birbirine bağlı" "0:08–0:20. Güneş çoksa su uzak, su çoksa güneş az. Radyasyon, uzun karanlık ve geciken ikmal aynı anda düşünülmeli. Bunu çizimle anlatmak zor."
[void](Yazi 'Tek bir yanlış yer seçimi suyu, enerjiyi ve ekibi birlikte etkiler.' 44 100 860 50 20 16); Sorun
Slayt 'Çözüm: kararın sonucunu anında gösteren üs' "0:20–0:32. Oyuncu gerçek bir aday bölge seçer, 24 yapıyı bağlar ve kapalı döngüyü çalıştırır. Tarayıcıda açılır, kurulum istemez."
Dongu 118; Sayi 44 370 270 '4' 'gerçek NASA aday bölgesi'; Sayi 334 370 270 '24' 'birbirine bağlanan yapı'; Sayi 624 370 290 '10 gün' 'kriz ve ikmal yönetimi'
Slayt 'Demo: bilgisayarda ve telefonda çalışıyor' "0:32–0:42. Çalışan ürünümüz bu. Şu anda herkese açık."
[void](Resim "$IMGD\oyun-slater-plain-6.jpg" 44 104 661 372 'Bilgisayarda oyun ekranı'); [void](Resim "$IMGD\telefon.jpg" 744 104 172 372 'Telefonda oyun ekranı'); Link 44 490 640
Slayt 'Kanıt: dışarıdan gelen de kazandı' "0:42–0:52. İki dış oyuncu telefonunda bitirdi. Kötü kararlar üssü kaybettiriyor; yani simülasyon ayırt ediyor."
Grafik 44 100 620 390; Sayi 690 110 226 '%80' 'kazanma sınırı'; Sayi 690 240 226 '39' 'otomatik test geçiyor'; Sayi 690 370 226 '16 / 24' 'yapının dayanağı NASA'
[void](Yazi 'Yüzdeler oyun puanıdır. Denemeler: 23–24 Aralık 2026.' 44 508 872 18 12 16)
Slayt 'Sonraki adım: CML 3''ten 4''e' "0:52–1:00. Konsept olgunluk seviyemiz 3. Gerçek kütle, güvenlik payı ve maliyetle dördüncü seviyeye geçmek istiyoruz. Teşekkürler."
Kapak "$IMGD\hero-g.jpg" 'Oyundan: Peak near Cabeus B bölgesinde üs'; [void](Panel 44 112 430 196 13 0.1)
$q=Yazi "Yapıların gerçek kütlesi ve fırlatma sayısı`rGüç ve su için güvenlik payı`rSayısal eğim ve aydınlanma incelemesi`rYaklaşık maliyet ve takvim" 66 132 386 170 21; $q.TextFrame.TextRange.ParagraphFormat.SpaceAfter=14
Link 44 468 640
Bitir 'pitch'
} finally { if(-not $acikti){ $app.Quit() }; [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app) }
Get-ChildItem $KOK -Filter *.pptx | Select-Object Name,Length
