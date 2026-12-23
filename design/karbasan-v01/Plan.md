# Masterland • Karbasan
## iPhone 16 Pro için tasarım ve uygulama planı

**Durum — 22 Aralık 2026 tarihinde görsel onaylandı.** Kapsam ilk şehrin ana oyun ekranı, ürün kataloğu ve hareket tasarımı. Bu pakette oyun kodu veya çalıştırılabilir prototip yok. Orijinal Usta Tezgâhı çizimi korunuyor.

[Kilitli ekran](01-Karbasan-1206x2622.png) · [46 ürün](02-Karbasan-46-Urun.png) · [Arayüz](03-Karbasan-Arayuz.png) · [151 katmanlı PSD](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/04-Karbasan-Katmanlar.psd) · [Hareket planı](05-Karbasan-Hareket-Plani.png)

### 1. Görsel karar

Karbasan’da oyuncu önce teslim edeceği iki ürünü, sonra bunların tahtadaki yerini görmeli. Kırmızı bilet şeridi istasyonu, nane yeşili hazır ürünleri, altın ışık dokunulabilir hedefi işaretler. Biletteki onay işareti, renk ayrımı zayıfken de teslim durumunu anlatır.

- **Şehir.** Gökyüzü ve buz yüzeyi ekranın iki ucuna taşar. Köprü kemerleri biletin üzerinde, saat kulesi sağında okunur. İstasyon pencerelerinin sıcak ışığı ve gökyüzünün mor tonları korunur. Ekranın üstüne genel bir soluklaştırma filtresi gelmez.
- **Sipariş.** Önde tek bilet bulunur. İki ürün ve ödül aynı anda görünür. Sonraki siparişler aynı alanda kayar. Rozet, ikon, tik, ödül metni ve eylem birbirinden bağımsızdır.
- **Tahta.** Buzlu yüzeydeki yumuşak temas gölgesi ürünleri öne çıkarır. Kar topu en küçük, tamamlanmış tren en geniş siluetlerden biridir. Tek lokomotifle tamamlanmış treni yeşil vagon ayırır.
- **Atölye.** Beş kasa tahtanın altında, şehir seviyesinin üzerinde kalır. Ortadaki çatının tepe noktası yalnızca alt çerçeveye taşar. Dokunma alanı son sırayı kesmez. İç objeler hareket ederken kasa, fiyat ve dokunma alanı sabit kalır.
- **İlerleme.** Oyuncu seviyesi üstte, şehir seviyesi altta, harita solda, çanta sağdadır. Gösterilen seviye ve bakiyeler referansın örnek verileridir. Yeni hesap açılışı oyunun gerçek verisini kullanır.

Orijinal 984 × 1599 px sahnenin en boy oranı cihazdan farklı. Yeni çizimde üst gökyüzü, köprü, hücre yüksekliği ve alttaki kar alanı yeniden düzenlendi. Obje perspektifleri ve doku ayrıntıları yeniden üretildi. **1206 × 2622 px PNG, iPhone 16 Pro için tek ölçüm referansıdır.** Orijinal konseptle birebir eşleşme oranı hesaplanmadı.

### 2. Yerleşim sözleşmesi

Tuval 402 × 874 pt, ölçek 3×, sRGB. Ölçüler fiziksel pikseldir. Başlangıç sol üstte. Üstte 186, altta 102 px güvenli alan ayrıldı. Sistem saati, kamera kesiti ve ana ekran göstergesi görsele işlenmedi. Uygulamada güvenli alan cihazdan okunacak.

| Bölge | X | Y | Genişlik | Yükseklik |
|---|---:|---:|---:|---:|
| Arka plan | 0 | 0 | 1206 | 2622 |
| Sipariş bileti | 24 | 503 | 735 | 194 |
| Teslim düğmesi | 470 | 609 | 222 | 71 |
| Dış çerçeve | 36 | 709 | 1134 | 1340 |
| Tahta içi | 75 | 747 | 1056 | 1264 |
| Tek hücre |  |  | 176 | 158 |
| Kavisli raf | 17 | 2262 | 1172 | 130 |
| Şehir ilerlemesi | 242 | 2438 | 685 | 20 |

Merkezler yatayda 163, 339, 515, 691, 867, 1043 px. Dikeyde 826, 984, 1142, 1300, 1458, 1616, 1774, 1932 px. Her hücre tek bir mantıksal yuvaya bağlıdır. Kasa merkezleri 146, 373, 603, 833, 1060 px. Rakamlar, içerik ve efektler etkileşim sınırlarını değiştirmez.

Oyun alanı 6 × 8, toplam 48 hücre. Kaynak çizimdeki 27 dolu ve 21 boş hücre aynen korundu. [Tahta.csv](Tahta.csv) tek tek hücreleri ve iki teslim kaynağını içerir.

Dokunma hedefi önerisi en az 44 × 44 pt. Teslim düğmesinin görünür yüksekliği 71 px. Dokunma alanı biletin sağında 132 px yüksekliğe genişletilir. Ödül satırları eylem almaz. Sipariş kaydırması ile basma aynı dokunuşta tetiklenmez. Üst bakiye kapsülleri tek tek etkileşimliyse aralarındaki sınırlar çakışmadan kontrol edilir.

### 3. Üretim dosyaları

Görsel kaynaklar OpenAI ImageGen ile üretildi. Ayrı PNG’ler, isimler ve konumlar statik tasarım belgesinde birleştirildi. [Üretim istemleri](ImageGen-istemleri.txt) seçilen katmanların kaynak tariflerini içerir. Tekrar üretimde küçük farklar oluşabileceğinden onaylı PNG dosyaları saklanmalı.

| Grup | Dosya | Kullanım |
|---|---:|---|
| [Sahne](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/00-Sahne) | 1 | 852 × 1846 px tek arka plan. Üstten 49 kaynak pikseli kırpılarak cihaza oturtuldu. |
| [Ürünler](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/01-Urunler) | 46 | Beş zincir için ayrı ve şeffaf PNG. |
| [Kasalar](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/02-Ureticiler) | 6 | Beş birleşik önizleme ve bir boş kasa. |
| [İç objeler](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/03-Atolye-Objeleri) | 6 | Beş bağımsız atölye objesi ve hediye. |
| [Arayüz](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/04-Arayuz) | 35 | Seviye, simge, kapsül, ayraç, gösterge, düğme ve kavisli raf. |
| [Tahta](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/05-Tahta) | 16 | Tam örnek, üç durum, dört çerçeve bölümü ve sekiz hücre dokusu. |
| [Bilet ve raf](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/06-Siparis-Raf) | 6 | Boş bilet, iki eylem görünümü ve yardımcı raf parçaları. |
| [Hareket](../../../Masterland-Usta-Tezgahi/Karbasan-iPhone16Pro-v01/Assets/07-Hareket) | 18 | Tren, vagon, istasyon, buhar, kar, ışık, çan, mühür ve diğer efekt parçaları. |

**Toplam 134 PNG.** Ana ekranın kurulumunda boş kasa ve ayrı iç objeler kullanıldı. Birleşik kasa resimleri görsel inceleme içindir. Çift görsel oluşmaması için bu iki yöntem üst üste kullanılmaz. Ekrandaki hücreler ayrı katmanlardır. Hazır vurguları ve ürünler kendi katmanlarında kalır.

| Üretim grubu | Basamak | Oyun kimliği |
|---|---:|---|
| Kardan Adam | 7 | frostpine-producer-1 |
| Zencefilli Fırın | 9 | frostpine-producer-2 |
| Noel Baba’nın Atölyesi | 8 | frostpine-producer-3 |
| Noel Süsü Tezgâhı | 12 | frostpine-producer-4 |
| Oyuncak Atölyesi | 10 | frostpine-producer-5 |

[Envanter.csv](Envanter.csv) boyutları, ürün kimliklerini ve SHA-256 değerlerini tutar. [Katmanlar.csv](Katmanlar.csv) gölge hariç yerleşimleri verir. [Yerlesim.json](Yerlesim.json) katmanların gölgeli sınırlarını, iç paylarını, kaynaklarını, yazıları ve hücreleri içerir. PSD içindeki yazılar bağımsız raster katmanlardır. Sayaçlar SF Rounded Heavy rakamlarından canlı değerle dizilir. Türkçe şehir adı ve hazır teslim etiketi ayrı görsel katmanlardır. Referanstaki yazı ölçüleri oyuncu seviyesi 37 px, şehir adı 51 px, bakiye 31 px, teslim 33 px, şehir seviyesi 43 px.

**Sınırlar.** Arka plan illüstrasyonu tek parçadır. İstasyon, ağaçlar ve dağlar ayrı derinlik katmanlarına bölünmedi. Tren ve diğer efekt parçaları ayrı dosyalardır. Kasa içindeki bazı yüzeyler tek çizimdedir. Şehirler arası geçiş, mağaza ve ayrı menü ekranları bu ana ekran paketine dahil değildir. Ekran çıktısı hedef çözünürlüktedir. Arka planın kaynak çözünürlüğü daha düşüktür. En kritik detay kontrolü yüzde 100 görünümde saat kulesi, çatı ve köprü dokularıdır.

### 4. Hareket yönetimi

[Örnek pozlar](05-Karbasan-Hareket-Plani.png) animasyonun zamanlamasını gösterir. Süreler öneridir. Canlı performans ölçülmedi.

| Etkileşim | Önerilen süre | Davranış |
|---|---|---|
| Bekleyen üretici | 2,8–3,6 sn | İç obje en çok 5 px yukarı ve aşağı süzülür. Beş üretici farklı fazda hareket eder. |
| Üreticiye basma | 65 + 110 ms | İç obje %94’e sıkışır. Parmak kalkınca kısa bir esnemeyle geri gelir. Enerji sayısı yer değiştirmez. |
| Ürün çıkarma | Toplam 320 ms | Oyunun seçtiği boş hücre hedeflenir. Kısa yay çizilir. Gölge yaklaşır, ürün oturur, kar tozu söner. |
| Sürükleme | Temas boyunca | Ürün %108 ölçeğe gelir. Parmağın hareketini gecikme eklemeden izler. Hedef, ürünün görsel kenarından bağımsız hesaplanır. |
| Uygun birleşme | Bırakıştan sonra 210 ms | İki ürün 95 ms içinde buluşur. Yeni basamak hafifçe büyüyüp normal boyuta döner. |
| Geçersiz bırakma | 140 ms | Ürün orijinal hücresine döner. Yanlış hücrede ışık kalmaz. |
| Bilet değiştirme | 220 ms | Öndeki bilet yatay kayar. Yeni ürünlerin vurgusu seçilen siparişle birlikte güncellenir. |
| Teslim | 300 ms uçuş, 55 ms ara | Yalnızca siparişin tükettiği ürünler kendi bilet yuvalarına küçülerek uçar. Son ürün gelince mühür 70 ms içinde oturur. |
| Şehir tepkisi | 0,9–1,2 sn | Çan çalar. Tren köprü hattında istasyona yaklaşır. Bu sırada tahta kullanılabilir. |
| Hareketi Azalt | 120 ms | Uçuş, sürekli süzülme ve parıltı yerine kaynak ve hedef kısa süre aydınlanır. |

**Örnek teslim.** Sipariş, bir tamamlanmış kardan adam ve bir oyuncak tren ister. Örnek ödül 308 altın ve 1.336 XP.

1. Oyuncu teslimi seçince oyun geçerli siparişi ve tüketilecek hücreleri doğrular. Aynı dokunma ikinci kez ödül veremez.
2. Örnekte 3. satır 3. sütundaki kardan adam (515, 1142) ilk yuvaya (220, 599) uçar. 7. satır 1. sütundaki diğer kardan adam kalır.
3. 55 ms sonra 5. satır 4. sütundaki tren (691, 1458) ikinci yuvaya (375, 599) gider. Ürünler hareket boyunca ayrı bir görsel katmandadır. Kaynak hücrede kopya kalmaz.
4. 300 ve 355 ms anlarında ilgili yuva tepki verir. 425 ms sonunda mühür kapanır. Ödüller mevcut oyun verisinden okunur. Uçuş tamamlanması oyun kaydını ikinci kez değiştirmez.
5. Uygulama arka plana giderse geçici efektler temizlenir. Dönüşte güncel kayıt ekrana gelir. Teslim sürerken diğer hücrelere ve hızlı üretime izin verilir.

### 5. Onay sonrası iş sırası

| Sıra | Çalışma | Geçiş ölçütü |
|---|---|---|
| 0 | Bu ekranda atmosfer, ürün ölçeği, okunurluk, bilet ve rafı birlikte kontrol etmek | Görsel onaylandı. |
| 1 | Referans karesini, kimlikleri ve ekran durumunu sabitlemek. Kilitli üretici, yetersiz enerji, dolu tahta, eksik veya çok adetli sipariş, ilk tur ve uzun TR/EN metinlerini gözden geçirmek | Her durumda mevcut oyun eylemleri erişilebilir. Kaynak çözünürlüğü yeterli görülen katmanlar kilitlenir. |
| 2 | Ortak şehir ekranına Karbasan katmanlarını bağlamak. Önce sabit yerleşimi doğrulamak | Aynı kayıtla alınan Release görüntüsü aşağıdaki görsel kabul testini geçer. |
| 3 | Kutular, dokunma, sürükleme, birleşme ve teslimi sırayla bağlamak | Boş hücre, hızlı basma, eş ürün, yanlış hedef, çift teslim, kesinti ve Hareketi Azalt kontrolleri geçer. |
| 4 | Gerçek cihazda ölçüm, bellek denetimi ve diğer şehirlerin ortak ekran kontrolü | Hedef kare süresi korunur. Üretim, enerji, ilerleme, ödüller, kayıt ve şehir geçişleri doğrulanır. |

### 6. Görsel ve performans kabulü

- **Görsel hedef %99.** Onaylanan 1206 × 2622 px kareyle aynı veri, aynı dil, aynı güvenli alan ve sabit animasyon anında ekran görüntüsü alınır. İki kare sRGB’ye getirilir. Sistem öğeleri aynı biçimde gizlenir. Yeniden ölçekleme yapılmaz.
- **Önerilen ölçüt.** Her RGB kanalı en çok 8/255 sapan piksel uyumlu sayılır. Uyumlu piksel sayısı toplam piksele bölünür. Tam ekranın yanında üst bar, bilet, tahta, üretici rafı ve alt çubuk ayrı raporlanır. Hedef her bölgede en az %99. Görünür bir ikon veya metin hatası ortalamada kaybolsa da düzeltilir.
- **Hizalama.** Hücre ve ürün merkezlerinde en çok 1 px, metin tabanında 2 px fark hedeflenir. Yarı saydam bindirme ve fark haritası ile kontrol edilir. Nane yeşili vurgu, bilet gölgesi, alt sıra ve üstteki güvenli alan ayrıca incelenir.
- **60 FPS.** Bir kare için bütçe 16,67 ms. Release sürümünde fiziksel cihaz üzerinde ısınma sonrası 30 saniyelik sürükleme, yoğun üretim, birleşme ve eşzamanlı teslim senaryoları üçer tur çalıştırılır. Kare sürelerinin 95. ve 99. yüzdelikleri, 33,3 ms üstü takılmalar ve bellek zirvesi kaydedilir. Hedef 99. yüzdelikte 16,67 ms veya altında kalmak.
- **Etkileşim.** Nesne koordinatları ve geçici efektler her karede tüm tahtayı yeniden oluşturmaz. Uçuş sırasında yalnız hareket eden katmanlar güncellenir. Aynı anda çok sayıda efekt varsa önce dekoratif kar ve buhar azaltılır. Parmağın takip ettiği ürün önceliklidir.

### 7. Bu pakette yapılan kontroller

134 PNG açıldı. Beş üretici zincirindeki 46 ürün kimliği ve basamağı mobil katalogla karşılaştırıldı. Bütün ürünlerin çevresinde şeffaf pikseller doğrulandı. 48 hücre, 27 yerleşim ve iki teslim kaynağı kontrol edildi.

PSD, macOS ImageIO ile 1206 × 2622 px olarak okundu. PSD’nin birleşik RGB çıktısı ile PNG’nin RGB çıktısı aynı. 151 ayrı katman yeniden birleştirildiğinde en yüksek kanal farkı 1/255 çıktı. Bu yalnızca tasarım dosyalarının iç tutarlılık kontrolüdür. Uygulama sonuçları [doğrulama kaydında](../../docs/verification/karbasan-v01/README.md) tutulur.
