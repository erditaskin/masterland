# On şehirde tahta, geçiş ve performans kontrolü

23 Aralık 2026 · Yerel iOS Release · iPhone 16 Pro simülatörü · iOS 18.6

[Önceki görünüm](once.jpg) · [Son görünüm](sonra.jpg) · [Mavikoy](mavikoy.jpg) · [Seçim ve teslim](secim.jpg) · [Geçiş verileri](gecisler.tsv) · [Performans verileri](olcum.json)

## Yerleşim

Karbasan, Yeşildere, Şekerpınar, Mavikoy, Demirocak, İpekyolu, Yelepınar, Yıldızkapı, Yeraltı ve Saklıkoy ayrı test kayıtlarıyla açıldı. Görseller bu sırada, soldan sağa iki satırda yer alıyor. Önceden yalnız Karbasan'da kullanılan ölçüler artık [ortak şehir standardında](../../sehir-ekrani-standardi.md).

| iPhone 16 Pro | Önceki dokuz şehir | Son durumda on şehir |
| --- | ---: | ---: |
| İlk ve son hücrenin dış kenarları | 25 ve 377 pt | 17 ve 385 pt |
| Hücre alanı genişliği | 352 pt | 368 pt |
| Tek hücre | 176 × 158 px | 184 × 170 px |
| Hücre alanı yüksekliği | 421,33 pt | 453,33 pt |
| Üretici sırasının üstü | 679,33 pt | 696,67 pt |
| Şehir ustalığının üstü | 790 pt | 790 pt |

[XCTest](yerlesim.tsv) ilk ve son hücreyi, üreticinin konumunu ve ustalık satırını ölçtü. Birim testleri yedi farklı ekran ve güvenli alan bileşiminde her şehrin yerleşimini Karbasan ile karşılaştırdı. Simülatörde yalnız iPhone 16 Pro kullanıldı. Ölçüler dokunma alanlarına aittir. Şeffaf görsel kenarları hesaba katıldığı için tahta çerçevesi hücre alanından daha geniştir.

## Mavikoy ve diğer geçişler

Mavikoy'u 10/10 bitiren, genel seviyesi 27 ve altını 10.898 olan eski kayıt senaryosu yeniden yüklendi. Demirocak 7.500 altına açıldı ve 3.398 altın kaldı. Tekrar gidince ikinci ücret kesilmedi. 7.499 altınla geçiş reddedildi. 9/10 aşamasında normal seviye koşulu korundu. Bu düzeltme daha önce uygulanmıştı.

Yeni oyunda 1× üretim, birleştirme, teslim, üretici satın alma ve şehir değiştirme işlemleri gerçek oyun motorundan geçti. Beklemeler için oyun saati ileri alındı. Kayıt her geçişten sonra yeniden yüklendi. Ödeme, reklam veya hediye eklenmedi. XP başlangıç bonusu açık ve kapalıyken normal akışta dokuz yolun hepsi tamamlandı. XP bonusu açıkken Mavikoy 10/10 sonucu genel seviye 22 ve 14.760 altındı. Demirocak'a girildiğinde 7.260 altın kaldı. Bonus kapalıyken geçiş öncesi 25.120 altın vardı.

İkinci senaryoda her 10/10 şehirden ayrı bir kopya alındı. Bakiye sıfırlandı ve ısınma bekleme süresi başlatıldı. Her teslimden sonra kaydı yeniden açarak ilk üçteki tek ürünlü ana siparişlerle yol parası biriktirildi. Isınma geri geldiğinde kısa ana sipariş altıncı konuma düşebiliyordu. Sıralama düzeltildikten sonra dokuz geçişin tümü iki XP ayarında da tamamlandı. Hazır siparişlerin önceliği, üretici koşulları, erken oyun kademe sınırları ve ödül miktarları değişmedi.

Sıfır altınla Mavikoy'da 30 teslim, 1.920 üretim ve 1.890 birleştirme sonrasında 7.740 altın birikti. Yolculuk sonunda 240 altın kaldı. Bu, sipariş yolunun varlığını gösterir. Bu kadar uzun bir geri dönüşün oyunculara rahat geleceğini kanıtlamaz. Tüm olası tahta ve depo durumları denenmedi.

Tekrar çalıştırmak için `mobile/` dizininde aşağıdaki iki komutu kullanın. Normal sonuçlar standart çıktıya, sıfır bakiye senaryoları standart hata akışına yazılır.

```sh
node --import tsx scripts/check-progression.ts --empty-wallet
EXPO_PUBLIC_NEW_GAME_XP_BOOST=false node --import tsx scripts/check-progression.ts --empty-wallet
```

## Performans

Simülatör için mevcut Release kabuğuna yerel, optimize Hermes paketi yüklendi. Testler ayrı uygulama kimliği ve yerel verilerle yapıldı. Sunucu ve reklamlar kapalıydı. 323 birim testi ve dokuz XCTest senaryosunun tamamı geçti. Son turda çanta bildirimleri, seçim, teslim, Yıldızkapı’da dokunma ve sürükleme, gezinme, İngilizce görünüm, üretim, uzun basma, on şehrin ölçüleri ve kartların kenarlarına dokunma kontrol edildi. TypeScript, değişen dosyaların ESLint kontrolü ve Git boşluk kontrolü temizdi.

| Son bağımsız koşu | UI iş parçacığı FPS | En uzun kare |
| --- | ---: | ---: |
| 800 ms arayla üç teslim | 60,00 | 16,67 ms |
| 150 ms arayla sekiz üretim ve dört birleştirme | 60,00 | 16,67 ms |
| 8,1 saniyelik üretim ve birleştirme penceresi | 60,00 | 16,67 ms |
| Şehirler açılışı | 53,33 | 60,50 ms |
| Şehir özeti açılışı | 60,00 | 16,67 ms |
| Panayır açılışı | 60,00 | 16,67 ms |
| Profil açılışı | 55,56 | 53,64 ms |
| Dört sayfadan tahtaya dönüş | 60,00 | 16,67 ms |

Üç teslimde üç animasyon tamamlandı. Reanimated kare geri çağrıları, ilk kare dahil sayfa başına yaklaşık 450 ms boyunca izlendi. Şehirler ve Profil açılışında kare bütçesi aşılabiliyor. Ayrı tekrarlarda Panayır açılışında da 38,8–50,3 ms aralıklar görüldü. Bu değerler ekranın fiziksel sunum zamanını veya tüm oyunun sabit hızını garanti etmez.

### İşlemci

- Teslime hazır ürünün ışığı, teslim mührü, iniş efekti ve başarı bildirimi için çerçeve ve gölge sabit bir iç katmana taşındı. Dış katman hareket ediyor. Eşdeğer iki adet dört saniyelik süreç kaydında, 1 ms örnekleme ile iOS sınır çizimi işlevi `RCTGetBorderImage` önce 84, sonra 1 yığın örneğinde görüldü. Bunlar çağrı sayısı değildir.
- Bu değişiklik öncesi ve sonrası dörder sayfa açılıp kapandı, ardından sekiz üretim ve dört birleştirme yapıldı. Her grupta üç adet 9,4 saniyelik koşu var. Sürecin kullandığı medyan işlemci süresi 2,15 saniyeden 1,95 saniyeye düştü. Ayrı, 15 saniyelik tek bir boşta bekleme karşılaştırmasında ilk ve son sürüm sırasıyla 1,26 ve 1,32 saniye kullandı. Boşta iyileşme doğrulanmadı.
- Profil verisi değişmeyen tahta hamlelerinde çanta sayımları tekrar kullanılıyor. Teslim, keşif, şehir veya başarı durumu değişirse hesap yenileniyor. Üretim sırasında boş hücreler ve komşular tek taramada bulunuyor. Eski ve yeni hücre seçimi, farklı doluluklardaki 6 ve 7 sütunlu tahtalarda 24.000 karşılaştırmada aynı hücreyi seçti.
- Mac üzerinde Node 24 ile ayrı hesap maliyeti ölçüldü. Beş tekrarın medyanında, 31 üretici kombinasyonu içeren Mavikoy kaydında 1.000 tekrarlı menü sorgusu 395,76 ms'den 0,41 ms'ye, 100.000 yer seçimi 180,96 ms'den 47,20 ms'ye indi. Bu ölçüm oyun içi toplam süreyi temsil etmez.

### Cihaz sınırı

Eşleşmiş iPhone 13 Pro Xcode'da erişilemez durumdaydı. Bu sürümde gerçek pil tüketimi ve iOS termal durumu ölçülemedi. Önceki telefon sürümlerinin ölçümleri bu rapora dahil edilmedi. Uzun süreli ısınma ve pil için fiziksel cihazda, şarjdan ayrılmış ve parlaklığı sabitlenmiş eşdeğer oturumlar gerekli. Apple'a paket gönderilmedi.
