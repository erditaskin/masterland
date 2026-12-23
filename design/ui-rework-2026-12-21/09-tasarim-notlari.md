# Masterland · Üç sipariş tasarımı

[Oyna](09/Masterland.html) · [20,5 saniyelik gösterimi izle](09/Masterland-Hareket.mp4) · [Yan yana karşılaştır](09-onizleme.png)

## Nasıl karşılaştırılır?

İlk açılışta **Şehre göre** seçili. Her şehir kendi düzeniyle başlar. Bilgisayarda sağdaki A, B ve C seçeneklerini kullan. Telefonda **Şehirler** menüsünün altından düzeni değiştir. Şehir sabitken kutuların yerini ve görev sunumunu değiştirebilirsin. Mevcut tahta ve bakiyeler korunur.

**Akışı izle** üç şehirde birer teslim gösterir. Telefonda bu düğme Ayarlar içinde. Gösterim tamamlanınca kendi tahtana dönersin. Serbest oyunda bir kutuya dokunarak ürün çıkar. Kutuyu basılı tutarak zinciri aç. Eksik siparişin rehberinden birleşebilecek ürünleri veya gereken kutuyu bul.

## Üç yaklaşım

| Düzen | Oyuncu neye bakıyor? | Kazanç ve bedel |
| --- | --- | --- |
| [A · Komşular](09/A-Karbasan.png) | Üç müşteri, altı ürün ve üç ödül aynı anda görünür. Kutular altta. | Siparişler arasında hızlı seçim yapılır. Küçük ekranda portre ve miktar için az alan kalır. |
| [B · Pazar tezgâhı](09/B-Yesildere.png) | Bir müşteri büyük görünür. Yandaki iki portre diğer siparişleri seçer. Ürünler hemen alttaki tezgahtan çıkar. | Ana hedef en kolay burada okunur. Diğer iki siparişin ayrıntısı bir dokunuş ister. |
| [C · Hedef halkaları](09/C-Saklikoy.png) | Her ürünün kendi halkası dolar. Altın düğme teslim edilebilir siparişi gösterir. | Büyük hedefler hızlı taranır. Müşteriyle kurulan bağ daha zayıftır. |

**Önerim A.** Üç siparişi görebilmek, birleştirme sırasında hangi ürünü saklayacağını seçmeyi kolaylaştırıyor. B'nin müşteri yakın planını ilk sipariş öğretiminde kullanırdım. C'nin turkuaz halkalarını çok adet isteyen ürünlerde denerdim. Bu birleşim henüz test edilmedi.

## Hareket

- **Kutu** basılınca 290 ms içinde esner. Ürün 355 ms boyunca hedefine gider. Tamamlanan birleşme 265 ms sürer. 480 ms basılı tutmak enerji harcamadan ürün zincirini açar.
- **Sipariş** hazır olunca kart kısa süre büyür. Yalnızca teslimde kullanılacak hücrelerde onay işareti çıkar. Her nesne kendi simgesine 425 ms içinde ulaşır. Nesneler 72 ms arayla kalkar. Son bölümde küçülüp kaybolurlar.
- **Teslim** sonrasında A ve B'de müşteri tepki verir. B'de sıradaki müşteri büyük karta geçer. C'de halkalar teslim edilen parçaların sayısıyla dolar. Altın cüzdana, yıldız şehir ustalığına ulaşır.
- **Videoda** Karbasan'da 4. saniyede baston şeker demetleri ve kurdele, Yeşildere'de 11. saniyede peynir ve un, Saklıkoy'da 18. saniyede kupalar ve kıyı krokisi teslim edilir.

## Referanslar ve kapsam

[Travel Town'un sipariş rehberindeki](https://support.traveltowngame.com/hc/en-us/articles/4833678076434-What-are-Orders-in-Travel-Town) müşteri istekleri ve eşyayı üreten kaynağı bulma akışı A ile B'ye yön verdi. [Candy Crush'ın hedef açıklamasındaki](https://candycrush.zendesk.com/hc/en-us/articles/360000754897-Which-game-modes-will-I-find) sürekli görünen sayaç fikrini C'de ürün bazında kullandım. Grafikler Masterland için yeniden çizildi. [ImageGen komutları](09-imagegen-prompts.txt) ayrı dosyada.

Prototip [Masterland kataloğundaki](../../data/content-reference.json) ürün kimliklerini ve sırasını korur. 132 ürün, 15 üretici kutusu, dokuz müşteri ve üç manzara içerir. 6 × 8 tahta korunur. Örnek görevler ve bakiyeler oturuma özeldir. Sayfayı yenilemek ilerlemeyi sıfırlar. Satın alma ve hesap bağlantısı yoktur. V8 ve Expo projesi bu tasarım denemesinden etkilenmez.
