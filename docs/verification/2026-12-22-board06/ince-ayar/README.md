# 06 oyun ekranı · Dokunma, sürükleme ve şehir renkleri

22 Aralık 2026 tarihinde yerel Release derlemesi iPhone 16 Pro, iOS 18.6 simülatöründe, ayrı bir uygulama kimliğiyle çalıştırıldı. Test verileri kalıcı oyuncu kaydına yazılmadı.

[Demirocak](demirocak.png) · [Karbasan](karbasan.png) · [Yeşildere](yesildere.png) · [Saklıkoy](saklikoy.png) · [Oyun içi hareketler](oyun-akisi.mp4)

## Süreler nasıl ölçüldü?

Arayüz iş parçacığındaki Reanimated kare çağrıları sayıldı. FPS, kare aralığı sayısının toplam süreye bölünmesiyle hesaplandı. Tablodaki 20 ms sütunu uzun aralıkları gösterir. 60 FPS için kare bütçesi 16,67 ms'dir. Kısa bir örnekte zaman damgaları ortalamayı 60'ın biraz üstüne taşıyabilir.

Yıldızkapı'daki ilk beş satırda her aralık, uygulamaya dokunma olayının ulaşmasıyla başlar. Bitiş veya iptal olayından sonra 500 ms daha ölçülür. Uzun basmada hareket tanıyıcı, menüyü açarken normal dokunmayı iptal edebilir. Test, bir sonraki erişilebilirlik sorgusunu göndermeden önce bir saniye bekler. Bu sayede dokunma, sürükleme ve bırakma aynı pencerede görünür.

İki karma test ise önceki sürümle aynı yöntemi kullandı. İlk üretimden itibaren 3,8 saniye boyunca hiçbir aralık çıkarılmadı. Bu pencerede XCTest ekranı sorgular, dokunur, sürükler ve güç menüsünü açar. Bu farkın ne kadarını test altyapısının oluşturduğu ayrıştırılmadı.

| İşlem | Süre (sn) | Kare aralığı | FPS | 20 ms üstü | En uzun (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Ürüne dokunma](olcum/stargate-2-frames.json) | 0,58 | 34 | 59,05 | 1 | 25,76 |
| [Ürünü boş hücreye sürükleme](olcum/stargate-4-frames.json) | 2,07 | 124 | 60,00 | 0 | 16,67 |
| [Sürükleyip birleştirme](olcum/stargate-6-frames.json) | 1,60 | 96 | 59,85 | 1 | 20,65 |
| [Üreticiye çift dokunma](olcum/stargate-10-frames.json) | 0,63 | 37 | 58,97 | 1 | 27,49 |
| [Üreticiyi basılı tutma](olcum/stargate-12-frames.json) | 0,97 | 58 | 59,82 | 0 | 19,55 |
| [Karbasan üretim ve birleşme](olcum/reveal-create-profile-animation-frames.json) | 8,10 | 486 | 60,00 | 0 | 16,67 |
| [Demirocak teslimi](olcum/reveal-orders-frames.json) | 1,10 | 66 | 60,00 | 0 | 16,67 |
| [Karbasan karma test](olcum/reveal-create-frames.json) | 3,85 | 211 | 54,87 | 15 | 51,14 |
| [Yıldızkapı karma test](olcum/reveal-merge-frames.json) | 3,82 | 202 | 52,93 | 12 | 63,63 |

[Karbasan işlem kaydı](olcum/animation-1797890661847.json) 20 üretim, 10 birleşme ve sıfır kayıt yazımı gösteriyor. Bu yükte komutlar oyun motoruna doğrudan iletildi. Ayrı teslim testinde Demirocak'ta ilk karta çift dokunuldu, ikinci sipariş korundu ve bakiye kontrol edildi.

## Üç ayrı dokunma denemesi

İlk tur yukarıdaki test grubuna dahildir. Aynı derlemeyle ve kayıt kapalıyken iki tur daha çalıştırıldı. [Ham ölçümlerde](olcum/tekrarlar.json) her tur olay sırasına göre listelenir. Toplam FPS, tüm kare aralıklarının sayısının üç pencerenin toplam süresine bölünmesiyle hesaplandı.

| İşlem | 1. tur | 2. tur | 3. tur | Toplam FPS | 20 ms üstü |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ürüne dokunma | 59,05 | 59,55 | 60,00 | 59,53 | 2 |
| Boş hücreye sürükleme | 60,00 | 59,75 | 60,07 | 59,94 | 1 |
| Sürükleyip birleştirme | 59,85 | 59,15 | 60,00 | 59,67 | 3 |
| Üreticiye çift dokunma | 58,97 | 59,17 | 60,23 | 59,45 | 2 |
| Basılı tutma | 59,82 | 60,05 | 59,69 | 59,85 | 1 |

## Ürünün gerçekten hareket ettiğinin kontrolü

Bir ilk denemede XCUITest taşıma sonrasında doğru hücreyi gördü, ancak video ürünün yolda görünmediğini gösterdi. Son derlemede React Native'in dokunma olayları tek bir hücrenin Reanimated koordinatlarını günceller. Ürün 5 puanlık sürükleme eşiğinden sonra parmağı izler. Taşıma yalnız parmak kalkınca ve kaynak ürün hâlâ aynıysa işlenir. Geçersiz bırakmada ürün 145 ms içinde geri döner. Dokunmada 65 ms basma ve 105 ms bırakma hareketi uygulanır.

Yıldızkapı testinde 1 numaralı hücredeki bitki tozu 46'ya taşındı, ardından 7'deki eşiyle birleşti. Hücreler sıfırdan numaralanır. Tahtanın boş bölümünden geçerken yeşil ürünün [kayıttaki merkez konumları](hareket.json) ileri yönde 31, geri yönde 20 farklı noktada görüldü. Bu sayılar yolun sadece boş hücrelerden geçen kısmına aittir. Zamanlar ilk ham kaydın başlangıcından itibaren saniye, konumlar ekran puanıdır.

Video aynı derlemenin üç ayrı simülatör kaydından kesildi. Oynatma süresi korundu. Video değişken kare hızındadır. Zamanlama tablosu kayıt kapalıyken toplandı. Arayüz çağrıları fiziksel ekrana ulaşan kare sayısını veya parmakla görüntü arasındaki gecikmeyi ölçmez.

## Çizimle geometrik karşılaştırma

Onaylanan üç 06 görselinde ölçülen konumlar 1206 × 2622 fiziksel piksellik ekrana uyarlandı. Referansın genişliği 898 piksel. Dikey ölçeklemede üstte 186, altta 102 piksel güvenli alan ayrıldı. XCUITest ilk ve son hücre ile ilk üreticinin ve şehir ilerlemesinin dokunma sınırlarını okudu. [Ölçü dosyasında](olculer.json) sıralama sol, üst, sağ, alt, üreticinin üst kenarı ve ustalığın üst kenarı şeklindedir.

| Şehir | Tahtanın sol / üst / sağ / alt kenarındaki fark (px) | Üretim sırası (px) | Ustalık (px) |
| --- | --- | ---: | ---: |
| Karbasan | 0 / 0 / 0 / −1 | 0 | 0 |
| Yeşildere | 0 / 0 / 0 / +1 | 0 | 0 |
| Saklıkoy | −1 / 0 / +1 / +3 | 0 | 0 |

Bunlar yalnızca belirtilen konumların farklarıdır. Yazı, gölge, ikon, manzara, tüm ekranın piksel benzerliği veya renk doğruluğu için bir yüzde ifade etmez. Hücreler aynı genişlik ve yükseklikte tam fiziksel piksele oturur. Çizimdeki siparişler ve tahta doluluğu ile çalışan oyunun test verileri farklıdır. Alt menü mevcut Siparişler işlevini korur.

## Kapsam

TypeScript kontrolü, 301 otomatik test ve yedi iOS Release arayüz testi geçti. Aynı derlemede tekil hareket testi ayrıca iki kez çalıştırıldı. On şehirde son hücre, üretici sırası, ustalık ve alt menü sınırları denetlendi. Görüntüler Türkçe ve İngilizce örneklerle kontrol edildi. Proje genelinde önceki 18 lint hatası ve 10 uyarı devam ediyor.

Demirocak'ın yeni gökyüzü ve bakır ocağı, metal kaideler, 25 ürün çizimi ve alt köşe detayları oyun ekranında kullanılıyor. Diğer şehirlerde de yerel manzara ve çerçeveler seçiliyor. Üretim, ödül, kilit açma ve kayıt kuralları korunuyor.
