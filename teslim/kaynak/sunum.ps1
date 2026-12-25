$ErrorActionPreference='Stop'
$KOK='C:\GECICI\teslim'
$IMGD='C:\Projeler\hackathon-takim-7\teslim\kaynak\img'; $THMD="$KOK\..\video\model"; $ESK='C:\Projeler\hackathon-takim-7\eskizler'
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

$TA=[string][char]8220; $TK=[string][char]8221
try {
function Bolum($n,$ad){ $q=Panel 736 14 180 20 15 0 0.3; $q.Name='Bolum etiketi zemin'; $q=Yazi "$n · $ad" 736 17 180 16 12 6 -1 2; $q.Name='Bolum etiketi' }
function Dip($t){ [void](Yazi $t 44 510 872 18 12 16) }
New-Deck 'sunum'
Slayt 'İlk Kalıcı Üs' "SÜRE 0:00–0:20. Merhaba, biz Takım REGOLİT. Adımızı Ay yüzeyini kaplayan toz ve kayadan aldık. Projemiz İlk Kalıcı Üs: Ay'ın güney kutbunda, gerçek verilerle kurulan, oynanabilen bir üs."
Kapak "$IMGD\hero-e.jpg" 'Oyundan: Slater Plain bölgesinde tamamlanmış üs'; [void](Perde 0 640 0.35)
$b=$s.Shapes.Title; $b.Top=44;$b.Width=560;$b.Height=70;$b.TextFrame.TextRange.Font.Size=54
[void](Yazi "Ay'ın güney kutbunda 10 gün, 24 yapı, 4 astronot" 44 118 640 34 24); [void](Yazi 'Takım REGOLİT · EarthBase Hackathon · 26 Aralık 2026' 44 480 560 26 16 16)
Slayt 'Showreel' "BÖLÜM 1 · SÜRE 0:20–0:55. Tanıtım videosu bu slayta gelince kendiliğinden oynar (30 saniye). Bitince ileri tuşuna basın."
Slayt "Ay'da yaşamak bir tasarım sorunu" "BÖLÜM 2 · SÜRE 0:55–1:35. Ay'da dört büyük tehlike var: radyasyon, uzun karanlık, suyun ve havanın olmaması, Dünya'dan gelen ikmalin gecikmesi. Her birine bir yapıyla ve bir yerleşim kararıyla cevap verdik."
Bolum 2 'Proje sunumu'; [void](Yazi 'Dört tehlikeye dört mimari cevap verdik. Her biri oyunda çalışan bir yapı.' 44 100 860 50 20 16); Sorun
Slayt "Üssün yerini NASA verisiyle seçtik" "BÖLÜM 2 · SÜRE 1:35–2:10. Dördü de NASA'nın Artemis III aday bölgesi. Arazi gerçek: LRO uydusunun yükseklik ölçümünden geliyor. Güneş ve su çarpanlarının büyüklüğü oyun değeri. Seçimin bir bedeli var: güneş çoksa su uzak, su çoksa güneş az."
Bolum 2 'Proje sunumu'
$l=@(@('hero-e','Slater Plain','Düz ova, ilk üs için kolay','Güneş ×1,00  Su ×1,00'),@('hero-a','Malapert Massif','Güneşli sırt, su uzak','Güneş ×1,30  Su ×0,80'),@('hero-h','Nobile Rim 1','Krater kenarı, ışık ve gölge','Güneş ×1,15  Su ×0,95'),@('hero-g','Peak near Cabeus B','Buz bol, güneş az','Güneş ×0,70  Su ×1,40'))
for($i=0;$i -lt 4;$i++){ $x=44+($i%2)*442; $y=100+[Math]::Floor($i/2)*204; [void](Panel $x $y 430 192); [void](Resim "$IMGD\$($l[$i][0]).jpg" ($x+10) ($y+10) 212 172 $l[$i][1]); [void](Yazi $l[$i][1] ($x+236) ($y+22) 184 50 20 5 -1); [void](Yazi $l[$i][2] ($x+236) ($y+76) 184 44 16); [void](Yazi $l[$i][3].Replace('  ',"`r") ($x+236) ($y+128) 184 46 16 6 -1) }
Dip 'Bölgeler ve arazi: NASA (Artemis III adayları, LRO LOLA). Çarpanlar: oyun değeri.'
Slayt 'İki malzeme, tek bağlantı' "BÖLÜM 2 · SÜRE 2:10–2:50. Kahn'ın hizmet eden ve hizmet edilen mekân ayrımını kullandık. Makineler metal kapsülde, insanlar regolit kabukta. Regolit yerel malzeme: Dünya'dan taşınmaz, radyasyondan ve sıcaklık farkından korur. Hepsi aynı yuvarlak halkayla birleştiği için üs parça parça büyür."
Bolum 2 'Proje sunumu'; [void](Resim "$IMGD\hero-c.jpg" 44 104 430 390 'Oyundan: kapsül ve kubbelerin koridorla birleşmesi')
Kart 490 104 426 120 'Metal kapsül' 'Reaktör, yaşam desteği, su sistemleri. Dünya''dan hazır gelir, hızla bağlanır.'
Kart 490 239 426 120 'Regolit kabuk' 'Uyku, mutfak, revir, sera. Ay toprağından baskıyla örtülür, radyasyona karşı korur.'
Kart 490 374 426 120 'Ortak halka' 'Bütün yapılar aynı bağlantıyı kullanır. Merkez yapının dört yönü büyümeye açıktır.'
Slayt 'Ekran, durumu tek bakışta anlatıyor' "BÖLÜM 2 · SÜRE 2:50–3:20. Üstte yaşam, enerji ve görev göstergeleri. Her sayının yanında NASA ya da Oyun rozeti var. Şimdi yap çubuğu sıradaki işi söyler. Krizler günler öncesinden haber verilir."
Bolum 2 'Proje sunumu'; [void](Resim "$IMGD\oyun-slater-plain-6.jpg" 44 126 612 344 'Oyun ekranı, 6. gün: güneş patlaması')
Kart 672 104 244 120 'NASA ya da Oyun' 'Her sayının nereden geldiği rozetle görünür.' 5 17
Kart 672 239 244 120 'Şimdi yap' 'Sıradaki yapıyı ve uygun yeri gösterir.' 5 17
Kart 672 374 244 120 'Erken uyarı' 'Patlama, uzun gece ve ikmal önceden bildirilir.' 5 17
Slayt 'Tek bir soru dört karara yön verdi' "BÖLÜM 3 · SÜRE 3:20–4:00. KONUŞAN: Kimya Peyrovisaray (DR). Yarışma bültenindeki bu soru fikri, konsepti, vizyonu ve bitmiş ürünü belirledi."
Bolum 3 'DR sunumu'; [void](Yazi "${TA}Ay'da yalnızca bir yapı mı, yoksa bir yaşam mı tasarlıyoruz?$TK" 44 100 872 34 24 6 -1)
Kart 44 152 430 164 'Fikir' 'İlk kalıcı üs: dört kişi, buzdan su ve oksijen, uzun geceyi atlatma. Konu geçici bir iniş değil, kalmak.' 5 21
Kart 486 152 430 164 'Konsept' 'Teknik yapılar kapsül, yaşam alanları regolit kabuk. İlham: Metabolizma, Kahn, Khalili, Foster + Partners.' 5 21
Kart 44 330 430 164 'Vizyon' 'İnsan odaklı yaşam: yuvarlak pencere, sıcak ışık, serada yeşil, ortada cam çatılı bir meydan.' 5 21
Kart 486 330 430 164 'Bitmiş ürün' 'Çizim yerine oynanan bir üs. Her tasarım kararının sonucu suda, havada ve enerjide görülür.' 5 21
Dip 'Soru: yarışma bülteni. Mimari ilham tasarım tercihidir, NASA verisi değildir.'
Slayt 'Tasarım üç adımda olgunlaştı' "BÖLÜM 3 · SÜRE 4:00–4:35. KONUŞAN: Kimya Peyrovisaray (DR). Aynı yapı üç aşamada: eskiz, 3B model, oyundaki üs. Bütün eskizler aynı malzeme ve aynı halka tarifiyle hazırlandı, bu yüzden 28 model tek bir üs gibi duruyor."
Bolum 3 'DR sunumu'
[void](Resim "$ESK\greenhouse.png" 44 108 262 262 'Seranın eskizi'); [void](Resim "$THMD\greenhouse.png" 322 108 262 262 'Seranın 3B modeli'); [void](Resim "$IMGD\hero-c.jpg" 600 108 316 262 'Oyunda yaşam alanı')
[void](Yazi '1. Eskiz' 44 386 262 28 22 5 -1); [void](Yazi 'Fikir önce görsele döküldü. Her yapıda aynı malzeme ve aynı halka istendi.' 44 418 262 84 18)
[void](Yazi '2. 3B model' 322 386 262 28 22 5 -1); [void](Yazi 'Eskizden model üretildi. Kapısı bozuk çıkan yapı yeni eskizle yinelendi.' 322 418 262 84 18)
[void](Yazi '3. Oyundaki üs' 600 386 316 28 22 5 -1); [void](Yazi 'Yapılar gerçek Ay arazisinde koridorla birleşti. Uyumsuz ölçek ve yönler düzeltildi.' 600 418 316 84 18)
Slayt 'Fikirden oyuna 10 günde geldik' "BÖLÜM 4 · SÜRE 4:35–5:15. KONUŞAN: Aslı Akalın (YL). Her kararı numarayla yazdık. Faz 4, Faz 3'ten önce bitti; çünkü modeller gelene kadar oyunu geçici bloklarla kurduk ve beklemedik."
Bolum 4 'YL sunumu'
$l=@(@('0','Kurulum','15 Ara'),@('1','Araştırma','15 Ara'),@('2','Planlama','15 Ara'),@('4','Oyun mantığı','15 Ara'),@('3','3B modeller','22 Ara'),@('5','Arayüz','24 Ara'),@('6','Test','24 Ara'),@('7','Yayın, sunum','26 Ara'))
for($i=0;$i -lt 8;$i++){ $x=44+$i*110; $son=($i -eq 7); $zr=15; $k=14; $k2=5; if($son){$zr=5;$k=13;$k2=13}; [void](Panel $x 128 102 168 $zr); [void](Yazi "Faz $($l[$i][0])" ($x+10) 142 86 28 20 $k2 -1); [void](Yazi $l[$i][1] ($x+10) 180 86 60 16 $k); [void](Yazi $l[$i][2] ($x+10) 260 86 24 16 $k -1) }
Sayi 44 340 270 '70' 'numaralı karar, gerekçesiyle'; Sayi 334 340 270 '7 / 8' 'faz bitti, sonuncusu bugünkü sunum'; Sayi 624 340 290 '10' 'gün: 15–24 Aralık'
Slayt 'Kaynağı boşa harcamadan yönettik' "BÖLÜM 4 · SÜRE 5:15–5:50. KONUŞAN: Aslı Akalın (YL). Kaynağımız üç şeydi: para, insan ve zaman. Her üretimden önce fiyat tahmini alındı. Tahmin ilk başta 30,80 dolardı; daha uygun model sürümüyle 8,70 dolara indi."
Bolum 4 'YL sunumu'
[void](Yazi 'Model bütçesi' 44 102 400 28 22 5 -1)
$bg=@(@('İlk plan',30.8,'30,80 $',8),@('Bütçe',10,'10,00 $',6),@('Harcanan',8.7,'8,70 $',7)); for($i=0;$i -lt 3;$i++){ $yy=138+$i*46; [void](Yazi $bg[$i][0] 44 ($yy+8) 110 24 18); [void](Panel 160 $yy (600*$bg[$i][1]/30.8) 36 $bg[$i][3] 0 0.08); [void](Yazi $bg[$i][2] (172+600*$bg[$i][1]/30.8) ($yy+6) 120 26 20 14 -1) }
Kart 44 294 280 200 'İnsan' '28 model işi üç kişiye 10, 9 ve 9 olarak bölündü. Kararsız kalınan konu takım oylamasına gitti, 7 oyla çözüldü.' 5 20
Kart 340 294 280 200 'Zaman' 'Modeller beklenirken oyun geçici bloklarla yapıldı. İki iş aynı anda ilerledi.' 5 20
Kart 636 294 280 200 'Denetim' 'Her üretimden önce fiyat tahmini ve onay alındı. Her faz sonunda rapor güncellendi.' 5 20
Slayt 'Her fazın sorumlusu ve yöntemi belliydi' "BÖLÜM 5 · SÜRE 5:50–6:50. KONUŞANLAR: Faz sorumluları, herkes bir cümle. Her sorumlu kendi fazının yöntemini anlatır."
Bolum 5 'Faz sunumu'
$l=@(@('Faz 1 · Araştırma',"Şevval Irmak Gürbüz`rAsrin İçme",'Kaynağı bul, sayıyı etiketle: NASA ya da Oyun'),@('Faz 2 · Planlama',"Damla Köksal`rTuana Erim",'Önce kural tablosu ve ekran taslağı'),@('Faz 3 · 3B modeller',"Hezzal Sahra Şahin`rHümeyra Ayşe Bilgü`rSelin Kıymet Öztürk",'Eskiz, tahmin, üretim, kontrol'),@('Faz 4 · Oyun mantığı','Yasin Kızılaslan','Kurallar koda döküldü ve testle korundu'),@('Faz 5 · Arayüz',"Defne Demirci`rDeniz Levent",'Taslak çiz, ekranda dene, sadeleştir'),@('Faz 6 · Test ve cila','Ömer Fidan','Kazan, bilerek kaybet, dışarıdan birine oynat'),@('Faz 7 · Yayın','Bütün takım','Tek link: bilgisayar ve telefon'),@('Yönetim · DR ve YL',"Kimya Peyrovisaray`rAslı Akalın",'Tasarım yönü, takvim ve bütçe'))
for($i=0;$i -lt 8;$i++){ $x=44+($i%4)*221; $y=104+[Math]::Floor($i/4)*200; [void](Panel $x $y 209 188); [void](Yazi $l[$i][0] ($x+12) ($y+12) 188 24 17 5 -1); [void](Yazi $l[$i][1] ($x+12) ($y+42) 188 66 16 14 -1); [void](Yazi $l[$i][2] ($x+12) ($y+116) 188 64 16 16) }
Slayt '28 model tek bir aile gibi görünüyor' "BÖLÜM 5 · SÜRE 6:50–7:25. KONUŞAN: Hezzal Sahra Şahin (Faz 3). 24 yapı ve 4 astronot. Hepsine aynı malzeme ve aynı halka tarifini verdik. İlk uyku alanının kapısı delikli çıktı; eskizi değiştirip yeniden ürettik."
Bolum 5 'Faz sunumu'
$t=Get-ChildItem $THMD -Filter *.png | Sort-Object Name
for($i=0;$i -lt 28;$i++){ [void](Resim $t[$i].FullName (44+($i%7)*84) (106+[Math]::Floor($i/7)*97) 78 90 $t[$i].BaseName) }
Sayi 660 104 256 '28' '3B model: 24 yapı, 4 astronot'; Sayi 660 234 256 '29' 'üretim: yalnız biri yinelendi'; Sayi 660 364 256 '8 MB' 'model boyutu, 34 MB''tan küçültüldü'
Slayt 'Kazanmak mümkün, kaybetmek de' "BÖLÜM 5 · SÜRE 7:25–8:00. KONUŞAN: Ömer Fidan (Faz 6). Dört bölgede 10'ar gün oynadık, hepsinde 24 yapı ve yüzde 95,4. Takım dışından iki kişi kendi telefonunda kazandı. Bilerek kötü oynadığımızda üs ayakta kalmadı. 39 otomatik test kuralları koruyor."
Bolum 5 'Faz sunumu'; Grafik 44 100 620 390; Sayi 690 110 226 '%80' 'kazanma sınırı'; Sayi 690 240 226 '39' 'otomatik test geçiyor'; Sayi 690 370 226 '2' 'takım dışı oyuncu, ikisi de kazandı'
Dip 'Yüzdeler oyun puanıdır. Denemeler: 23–24 Aralık 2026.'
Slayt 'Gerçek veri kapalı döngüye dönüştü' "BÖLÜM 6 · SÜRE 8:00–8:45. Dört kişinin bir günlük ihtiyacı NASA verisi: 17,4 kilo su, 6 kilo yiyecek, 3,3 kilo oksijen. Buzdan su, sudan oksijen üretiyoruz. Suyun yüzde 98'i geri kazanılıyor; bu oran Uluslararası Uzay İstasyonu'nda ulaşılan gerçek oran. Ayrıntı veri dosyamızda."
Bolum 6 'Veri'; Dongu 104; Sayi 44 346 270 '17,4 kg' 'su, 4 kişi için günde'; Sayi 334 346 270 '6,0 kg' 'yiyecek, 4 kişi için günde'; Sayi 624 346 290 '3,3 kg' 'oksijen, 4 kişi için günde'
[void](Yazi 'Arazi: LRO LOLA. Reaktör: 40 kW sınıfı, yaklaşık 1 km uzakta. Su buzu: LCROSS, Cabeus.' 44 462 872 26 17 14)
Dip 'Kaynaklar: NASA BVAD (2018 sürümü), NASA ISS su geri kazanımı, NASA GSFC, NTRS 20220004670, NASA LCROSS.'
Slayt 'Kurallar gerçeği oyundan ayırıyor' "BÖLÜM 7 · SÜRE 8:45–9:35. Başarı beş parçadan hesaplanır, sınır yüzde 80. Bağlantı, komşuluk ve uzaklık ilkeleri gerçek; yüzde 20 ve 3 kare gibi büyüklükler bizim oyun değerimiz. Oyunda 24 yapının 16'sının dayanağı NASA."
Bolum 7 'Kaynak ve kurallar'
[void](Yazi 'Başarı puanı, 100 üzerinden. Kazanma sınırı 80.' 44 100 872 26 18 16)
$pp=@(@('Yaşam desteği',30,7),@('Yapı tamamlama',30,6),@('Mürettebat',15,5),@('Enerji',15,10),@('Az ikmal',10,8)); $x=44; foreach($a in $pp){ $w=872*$a[1]/100; [void](Panel $x 132 ($w-4) 74 $a[2] 0 0.06); [void](Yazi "$($a[1])" ($x+8) 138 ($w-20) 34 26 13 -1); [void](Yazi $a[0] ($x+8) 176 ($w-14) 22 $(if($a[1] -lt 30){14}else{17}) 13 -1); $x+=$w }
Kart 44 224 430 128 'Bağlan ya da çalışma' 'Koridora, hava kilidine ya da yola bağlanmayan yapı gri kalır ve çalışmaz.' 5 18
Kart 486 224 430 128 'Komşuluk ±%20' 'Mutfak uyku alanının yanında iyi, hijyenin yanında kötü çalışır.' 5 18
Kart 44 366 430 128 'Uzak tut' 'Reaktör ve iniş alanı yaşam alanından en az 3 kare uzakta durur.' 5 18
Kart 486 366 430 128 'Kriz takvimi' '6. gün güneş patlaması, 7. ve 8. gün uzun gece. İkmal 5. gün yerine 7. gün gelir.' 5 18
Dip 'İlkeler: NASA. Puanlar, yüzdeler, kare ve gün sayıları: oyun değeri. 24 yapının 16''sı NASA, 8''i Oyun etiketli.'
Slayt 'Konseptimiz CML 3 seviyesinde' "BÖLÜM 8 · SÜRE 9:35–10:20. Üstte misyonun yol haritası: yer seçiminden kalıcı üsse altı adım. Altta konsept olgunluk seviyemiz, kendi değerlendirmemizle 3: seçenekleri karşılaştırdık. Dördüncü seviye için gerçek kütle, maliyet ve güvenlik payı gerekiyor."
Bolum 8 'Konsept'
$l=@(@('Hazırlık','Yer seçimi'),@('1. gün','İniş ve güç'),@('2. gün','Yaşam çekirdeği'),@('3.–5. gün','Yerinde üretim'),@('6.–8. gün','Dayanıklılık'),@('9.–10. gün','Kalıcı üs'))
for($i=0;$i -lt 6;$i++){ $x=44+$i*147; $q=$s.Shapes.AddShape(51,$x,108,137,92); $q.Adjustments.Item(1)=0.18; $q.Line.Visible=0; $q.Fill.ForeColor.ObjectThemeColor=15; [void](Yazi $l[$i][0] ($x+12) 120 112 22 16 5 -1); [void](Yazi $l[$i][1] ($x+12) 144 112 44 16) }
$l=@(@('CML 1','İlk fikir','Dört kişi, güney kutbu, buzdan su ve oksijen.','Tamam',7),@('CML 2','Uygulanabilirlik','Günlük su, hava, yiyecek ve güç hesabı kuruldu.','Tamam',7),@('CML 3','Seçenekler','Dört bölge ve yerleşimler karşılaştırıldı.','Şu an buradayız',5),@('CML 4','Nokta tasarım','Eksik: gerçek kütle, maliyet, güvenlik payı.','Kısmen',16))
for($i=0;$i -lt 4;$i++){ $x=44+$i*221; [void](Panel $x 224 209 270); [void](Yazi $l[$i][0] ($x+14) 238 181 38 30 $l[$i][4] -1); [void](Yazi $l[$i][1] ($x+14) 282 181 26 19 14 -1); [void](Yazi $l[$i][2] ($x+14) 316 181 110 18); [void](Yazi $l[$i][3] ($x+14) 456 181 26 18 $l[$i][4] -1) }
Dip 'Gün sayıları oyun ölçeğidir. CML: JPL yöntemi (NTRS 20150007816); seviye takımın kendi değerlendirmesidir.'
Slayt 'Bir dakikada projemiz' "BÖLÜM 9 · SÜRE 10:20–11:10. Pitch: Ay'da her karar birbirine bağlı, bunu çizimle anlatmak zor. Biz kararın sonucunu anında gösteren bir üs yaptık. Tarayıcıda açılıyor, dışarıdan iki kişi telefonunda bitirdi. Sırada gerçek kütle, maliyet ve güvenlik payı var."
Bolum 9 'Pitch deck'; [void](Resim "$IMGD\telefon.jpg" 734 104 182 390 'Telefonda oyun ekranı')
$l=@(@('Problem','Bir yanlış yer seçimi suyu, enerjiyi ve ekibi birlikte etkiler.'),@('Çözüm','Kararın sonucunu anında gösteren, oynanan bir üs.'),@('Demo','Tarayıcıda açılır, kurulum istemez. Bilgisayar ve telefonda çalışır.'),@('Kanıt','Takım dışından iki kişi kazandı: %95,3 ve %89,4.'),@('Sonraki adım','Gerçek kütle, maliyet ve güvenlik payıyla CML 4.'))
for($i=0;$i -lt 5;$i++){ $y=104+$i*79; [void](Panel 44 $y 674 72); [void](Yazi $l[$i][0] 62 ($y+22) 160 30 22 5 -1); $q=Yazi $l[$i][1] 226 ($y+4) 476 64 18; $q.TextFrame.VerticalAnchor=3 }
Slayt 'Gameplay' "BÖLÜM 10 · SÜRE 11:10–12:15. Oynanış videosu bu slayta gelince kendiliğinden oynar (1 dakika). Üstüne kısaca anlatabilirsiniz: bölge seçimi, yerleştirme, bağlama, kriz günleri, sonuç."
Slayt 'Boş bir sahneden yaşayan bir üsse geldik' "BÖLÜM 11 · SÜRE 12:15–12:55. Vizyonumuz 'Ay'da bina tasarlamak'tan 'bir yaşamı yönetmek'e geldi. Soldaki başlangıç durumu 15 Aralık, sağdaki bugünkü durum."
Bolum 11 'Kazanım'
[void](Yazi '15 Aralık' 210 100 330 28 20 16 -1); [void](Yazi 'Bugün' 576 100 340 28 20 5 -1)
$l=@(@('Tasarım','Tek tek yapılar ve geçici bloklar','Aynı dili konuşan 28 model'),@('Zemin','Düz, gri bir zemin','NASA ölçümünden gerçek arazi'),@('Kurallar','Kâğıt üzerinde bir tablo','39 testle çalışan bir sistem'),@('Kullanıcı','Yalnız takım','Telefondan oynayan dış oyuncular'))
for($i=0;$i -lt 4;$i++){ $y=136+$i*91; [void](Panel 44 $y 872 80); [void](Yazi $l[$i][0] 62 ($y+27) 140 28 20 6 -1); $q=Yazi $l[$i][1] 210 ($y+8) 310 64 19 16; $q.TextFrame.VerticalAnchor=3; $o=$s.Shapes.AddShape(33,532,($y+31),26,20);$o.Line.Visible=0;$o.Fill.ForeColor.ObjectThemeColor=5; $q=Yazi $l[$i][2] 576 ($y+8) 326 64 20 14 -1; $q.TextFrame.VerticalAnchor=3 }
Slayt 'Yapay zekâyı mesleğimize de taşıyacağız' "BÖLÜM 11 · SÜRE 12:55–13:35. Bu kullanımlar projede denediğimiz işlerden çıktı. Bir tasarımcı ve bir yönetici birer örnek versin."
Bolum 11 'Kazanım'; [void](Panel 44 104 430 390); [void](Panel 486 104 430 390)
[void](Yazi 'Tasarımcı olarak' 64 120 390 32 24 5 -1); $q=Yazi "Eskizden hızla 3B kütleye geçip seçenekleri yan yana görmek`rYerleşim kararının güneşe, enerjiye ve kullanıma etkisini çizim aşamasında denemek`rTasarımı müşteriye gezilebilen bir modelle anlatmak" 64 166 390 310 23; $q.TextFrame.TextRange.ParagraphFormat.SpaceAfter=16
[void](Yazi 'Yönetici olarak' 506 120 390 32 24 5 -1); $q=Yazi "Her kararı gerekçesiyle kaydedip herkesin aynı bilgiye ulaşmasını sağlamak`rİşi fazlara bölmek, bitme ölçütünü baştan yazmak`rMaliyeti üretimden önce tahmin etmek, harcamayı günlük izlemek" 506 166 390 310 23; $q.TextFrame.TextRange.ParagraphFormat.SpaceAfter=16
Slayt 'Deneyince öğrendik' "BÖLÜM 12 · SÜRE 13:35–14:10. Dört örnek de bu projede yaşandı ve düzeltildi. Kendi cümlelerinizle anlatın."
Bolum 12 'Katkı'
Kart 44 104 430 188 'Veriyi etiketle' 'Kaynağı olan sayı ile bizim koyduğumuz sayıyı ayırdık. Bir tüketim kaynağının sürümünü yanlış yazdığımızı böyle bulduk.' 5 21
Kart 486 104 430 188 'Telefonda dene' 'Telefonda sahanın yarısı görünmüyordu: 144 karenin 72''si. Görüş açısını değiştirdik, hepsi göründü.' 5 21
Kart 44 306 430 188 'Dışarıdan birine oynat' 'Yakınlaştırma çok hızlı geldi. Aynı parmak hareketi artık 2 kat yerine 1,4 kat yakınlaştırıyor.' 5 21
Kart 486 306 430 188 'Beklerken üret' 'Modeller gelene kadar geçici bloklarla çalıştık. Oyun hazırdı, modeller sonradan yerine oturdu.' 5 21
Slayt 'Proje bize ne kattı?' "BÖLÜM 12 · SÜRE 14:10–15:00. Alıntılar üyelerin yarışma sitesindeki kendi sözleri. İsteyen her üye bir cümle eklesin. Kapanış: Teşekkür ederiz, sorularınızı bekliyoruz."
Kapak "$IMGD\hero-b.jpg" 'Oyundan: Malapert Massif bölgesinde üs'; $q=$s.Shapes.AddShape(1,0,0,960,540); $q.Line.Visible=0; $q.Fill.ForeColor.ObjectThemeColor=13; $q.Fill.Transparency=0.35; $q.ZOrder(1); $q.ZOrder(2)
Bolum 12 'Katkı'
$l=@(@('Bu proje bana farklı koşullarda mimari tasarım yapmayı, tasarımı ortamın gerekliliklerine göre şekillendirmeyi ve Claude yardımıyla tasarım geliştirmeyi öğretti.','Ömer Fidan · Faz 6'),@('Yapay zekayı amaca uygun ve etkin bir biçimde kullanma ve takım çalışması yapma becerilerimi ilerlettim.','Deniz Levent · Faz 5'),@('Mimarlık alanında kullandığım becerileri başka bir alanda da kullanmamı sağladı.','Tuana Erim · Faz 2'),@('Yeni bir alanda ilginç bir deneyim yaşadım, ufkumu genişleten bir süreç oldu benim için.','Defne Demirci · Faz 5'),@('Yapay zekayı daha iyi bir şekilde kullanabilmeyi öğrendim. Yapay zeka becerilerimi geliştirdim.','Damla Köksal · Faz 2'),@('Bu sürecin de bana yeni bakış açıları kattığına inanıyorum.','Şevval Irmak Gürbüz · Faz 1'))
for($i=0;$i -lt 6;$i++){ $x=44+($i%3)*296; $y=100+[Math]::Floor($i/3)*168; [void](Panel $x $y 280 156 15 0.05); [void](Yazi "$TA$($l[$i][0])$TK" ($x+14) ($y+12) 254 114 16.5); [void](Yazi $l[$i][1] ($x+14) ($y+130) 254 20 14 5 -1) }
[void](Yazi 'Teşekkürler. Sorularınızı bekliyoruz.' 44 446 700 34 24 14 -1); Link 44 484 640
# videolar
foreach($v in @(@(2,'tanitim.mp4','Tanıtım videosu, 30 saniye',3000),@(18,'oynanis.mp4','Oynanış videosu, 1 dakika',43000))){
 $s=$p.Slides($v[0]); $q=$s.Shapes.AddMediaObject2("$KOK\$($v[1])",0,-1,0,0,960,540); $q.AlternativeText=$v[2]; $q.AnimationSettings.PlaySettings.PlayOnEntry=-1; $s.TimeLine.MainSequence.Item(1).Timing.TriggerType=2; $q.MediaFormat.SetDisplayPicture([int]$v[3]); "slayt $($v[0]) video $($q.MediaFormat.Length) gomulu $($q.MediaFormat.IsEmbedded)" }
$p.RemovePersonalInformation=-1
"slayt sayisi $($p.Slides.Count)"
Bitir 'sunum'
$parca=[ordered]@{'2-proje-sunumu'=@(1,3,4,5,6);'3-dr-sunumu'=@(7,8);'4-yl-sunumu'=@(9,10);'5-faz-sunumu'=@(11,12,13);'11-kazanim'=@(19,20);'12-katki'=@(21,22)}
foreach($ad in $parca.Keys){ $p=$app.Presentations.Open("$KOK\sunum.pptx",-1,0,0); for($i=$p.Slides.Count;$i -ge 1;$i--){ if($parca[$ad] -notcontains $i){ $p.Slides($i).Delete() } }; $p.SaveAs("$KOK\$ad.pptx",24); $p.SaveAs("$KOK\$ad.pdf",32); "$ad $($p.Slides.Count)"; $p.Close() }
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
