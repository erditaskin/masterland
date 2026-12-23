# Masterland · Şehir ekranı ve hareket tasarımı

**08 · Tasarım önerisi · 21 Aralık 2026**

[Oynanabilir prototip](Masterland.html) · [Sesli video](Masterland-Hareket.mp4) · [Şehirleri yan yana gör](../08-onizleme.png)

Önerim, üreticileri başparmağa yakın tutmak ve siparişin tamamlandığını oyuncunun gözünün önünde göstermek. Ürünün doğduğu yer, taşındığı kare ve teslim edildiği sipariş hep aynı ekranda. Oyuncu bir sonraki hamlesini düşünürken son hamlesinin sonucunu da izleyebilir.

## İlk 20 saniyede neye bakmalı?

1. Bilgisayarda **Akışı izle** seçeneğine bas. Telefonda aynı düğme **Ayarlar** içinde. Gösterim bitince önceki tahtan geri gelir.
2. Karbasan'da kardan adam bir kar topu üretir. İki kar topu gövdeyi, iki zencefilli kurabiye üçüncü şekerli kurabiyeyi oluşturur. Ortadaki kart hazır hale gelir.
3. Videonun 4,23. saniyesinden itibaren üç kurabiyenin ve gövdenin gittiği yere bak. Ürünler kendi simgelerinde kaybolur. Aynı sipariş için fazladan ürün varsa o ürün tahtada kalır.
4. Altın yukarıdaki cüzdana gider. Mavi yıldız alttaki ustalık çubuğuna iner. Oyuncunun bakışı yeni hamle için tekrar tahtaya döner.
5. Yeşildere yaklaşık 6,93. saniyede, Saklıkoy 13,87. saniyede başlar. Kendi başına oynarken üreticiye basılı tutarak tüm zinciri görebilirsin. Eksik siparişe dokunup **Eksik ürünü göster** seçeneğini dene.

## Görsel hiyerarşi

| Bölge | Tasarım ve davranış |
| --- | --- |
| Manzara | Ufuk çizgisi üst çubuk ile şehir adı arasında kalır. Sahnede ayrıntıyı kenarlara taşıdım. Tahtanın ortasında doku ve sürekli hareket yok. |
| Başlık ve cüzdan | Şehir adı Alegreya 600, eylemler ve sayılar Nunito 800. Koyu yüzeyler farklı gökyüzlerinde aynı kontrastı korur. Enerji, altın ve elmas şehirler arasında ortaktır. |
| Sipariş | Üst sırada kazanç, altta gerekli ürün ve adetler görünür. Bütün şartlar karşılandığında kartta yeşil **Teslim et** düğmesi belirir. Tam kart dokunmayı kabul eder. |
| Tahta | [Ortak geometri](../../../mobile/src/game/grid.ts) ile 6 × 8 kare. 402 × 874 referansında hücre 56 × 56, ürün kutusu 48 × 48. Kısa pencerede 50 × 50 ve 44 × 44 kullanılır, ardından tüm ekran orantılı ölçeklenir. |
| Üreticiler | Beş minyatür aynı rafta. Enerji bedeli tabanda kalır. Dokunuşta kaide parlar, minyatür aşağı esner ve ürünü bırakır. Kılavuzun işaret ettiği üretici turkuaz ışıkla ayrılır. |
| Ustalık ve menü | Seviye, doluluk ve kalan XP tek satırda. Şehirler, Koleksiyon, Panayır ve Market eşit aralıklı. Panayırdaki örnek sandık ödülleri de kendi sayaçlarına taşır. |

### Aynı oyunda üç ayrı atmosfer

| Şehir | Görsel tercih | Tahta | Hareket |
| --- | --- | --- | --- |
| [Karbasan](01-Karbasan.png) | Lacivert kış manzarası, sıcak pencere ışığı, kar yüklü dallar | Buz mavisi ve kırık beyaz | Kar, baca dumanı, fırın ışığı |
| [Yeşildere](02-Yesildere.png) | Yeşil vadi, buğday sarısı, yapraklı kenarlar | Bal ve açık krem | Polen, fırından yükselen duman |
| [Saklıkoy](03-Saklikoy.png) | Gün batımı, koyu deniz, sıcak pirinç | Kum ve fildişi | Sıcak ışık zerreleri ve sandık parıltısı |

Şehir görselleri, üreticiler ve simgeler için [ImageGen komutları](../08-imagegen-prompts.txt) saklandı. Üç şehirde 15 üretici ve 132 ürün var. Ürün sırası ve Türkçe adlar [mevcut katalogdan](../../../data/content-reference.json) gelir. Tahta, sipariş ve koleksiyon aynı ürün görselini kullanır.

## Hareket zamanlaması

Süreler prototipteki hedeflerdir. Birbirleriyle örtüşen hareketler var. Video saniyede 30 kare gösterir. Titreşimler mobil uygulama için öneridir.

| Olay | Süre | Görüntü ve ses | Önerilen dokunsal geri bildirim |
| --- | --- | --- | --- |
| Üret | 290 ms basış, 355 ms uçuş | Kaide yanar, maliyet düşer, ürün yay çizerek boş hücrede gerçek boyutuna ulaşır. Üretici sesi kalkışta çalar. | Kabul edilen ilk dokunuşta hafif vuruş |
| Basılı tut | 480 ms eşik, 200 ms açılış | Üretim yapmadan ürün zinciri açılır. Ürüne basılı tutmak o kademeyi seçer. | Eşik aşılınca tek seçim hissi |
| Sürükle | 5 piksel hareket eşiği | Seçili ürün yükselir, eşler turkuaz kenar ve nokta alır. Sürüklemeye alternatif olarak iki ürüne sırayla dokunulabilir. | Geçerli hedefe ilk girişte tek seçim hissi |
| Birleştir | 265 ms | Yeni ürün %55 boyuttan %128'e çıkar ve doğal boyutuna oturur. Kısa bir ışık ve birleşme sesi eşlik eder. | Orta şiddette tek vuruş |
| Hazır | 285 ms | Kart %4,5 büyür ve geri döner. Gerekli hücreler yeşil zemin ve onay işareti alır. | Birleşme ile eşzamanlıysa ek titreşim yok |
| Teslim | 72 ms çıkış, ürün başına 425 ms uçuş | Çıkışlar en fazla 72 ms arayla başlar. İlk ve son kalkış arasındaki fark en fazla 220 ms. Ürün son %20'de silikleşir. Her varışta miktar ilerler, sonuncuda onay işareti gelir. Sesin perdesi yükselir. | Son ürün ulaşınca tek başarı hissi |
| Altın | 355 ms uçuş, 52 ms ara | Üç altın aynı hedeften farklı yaylarla cüzdana ulaşır. Sayı üçüncü varışta bir kez artar. | Ek titreşim yok |
| XP | 500 ms uçuş, 300 ms dolum | Mavi yıldız mevcut doluluğun ucuna gider. Ustalık rozeti tepki verir, kalan XP azalır. | Yalnız seviye geçişinde başarı hissi |
| Yeni sipariş | 140 ms bekleme, 135 ms çıkış, 210 ms giriş | Eski kart kısa bir kaymayla ayrılır. Yeni sipariş aynı yerde açılır. Komşu kartlar sabit kalır. | Yok |

**Hareketi azalt** uçuşları, parçacıkları ve ortam hareketlerini kapatır. Sayılar ve onay işaretleri hemen güncellenir. **Ses efektleri** bağımsızdır.

## Mobil uygulamaya geçiş için öneriler

- **Seri üretim.** Boş hücreyi ürün kalkmadan ayır. Hedefe ulaşmadan ikinci ürünü aynı hücreye yollama. Tahta doluysa enerji düşme. Enerji bittiğinde yalnız ilgili maliyetleri ve enerji sayacını vurgula.
- **Bekleme ve kilit.** Üretici hazırsa enerji maliyetini, bekliyorsa kalan süreyi, kilitliyse açılma şartını aynı tabanda göster. Güç ve hızlandırma değerlerini mevcut oyun kurallarından al. Bunlar bu denemede simüle edilmiyor.
- **Yüksek adetler.** Bir ya da üç ürün isteyen kartları içerik genişliğine göre ayarla. Ekrana sığmayan kartları yatay kaydır. Teslim başlarken kartın konumunu sabitle. Uzak hedefte önce ilgili kartı görünür hale getir.
- **Kesintiler.** Mobilde tüketilen hücreler ve ödül tek teslim işleminden gelmeli. İkinci dokunuş, ağ yanıtı tekrarı veya uygulamanın arka plana geçmesi ikinci ödül üretememeli. Animasyon iptal edilirse doğrulanmış en son durumu çiz.
- **Hız.** Prototip teslim sırasında tahtayı kısa süreli kilitliyor. Mobilde yalnız ilgili ürünleri, siparişi ve bunlarla çakışan hamleleri kilitlemeyi öneriyorum. Oyuncu diğer hücrelerde devam edebilmeli.
- **Erişilebilirlik.** Türkçe ve İngilizce uzun ürün adları, büyük bakiye değerleri, sistemin hareket azaltma tercihi ve VoiceOver sırası gerçek cihazda ayrıca kontrol edilmeli. Küçük ekranda etkileşim hedefi en az 44 puan olmalı.
- **Performans.** iPhone 16 Pro'da Release derlemesinde en yoğun teslimi ölç. 60 kare/sn hedefi için kare başına 16,7 ms bütçe ayır. Önce dekoratif parçacıkları azalt. Taşınan ürün ve hedefin geri bildirimini koru.

## Referanslar ve kapsam

21 Aralık 2026 tarihli incelemede [Türkiye App Store ücretsiz iPhone oyunları](https://apps.apple.com/tr/iphone/charts/6014?chart=top-free) listesi referans alındı. İlk beşteki [Island 17](https://apps.apple.com/tr/app/island-17-merge-build/id6823609114) birleştirme, teslim ve yerleşim gelişimi açısından en yakın örnekti. [Tidy Room!](https://apps.apple.com/tr/app/tidy-room/id6831317859) için bakılan nokta, kaldırılan nesnenin hedefi nasıl anlaşılır kıldığıydı. Liste zamanla değişir.

Erdi'nin 20 Aralık tarihli Candy Crush kaydındaki 24–27. saniyeler, ürünün hedefine ulaştığı anda geri bildirim verilmesine referans oldu. Masterland'de her ürün kendi sipariş yuvasına gider. Ödüller ayrı hedeflere taşınır.

Bu dosyalar bağımsız bir tasarım denemesidir. Başlangıç dizilimi, miktarlar, ödüller ve ustalık eşiği örnektir. Demo sırasında üretim hücresi karşılaştırma için sabitlenir. Serbest oyunda uygun boş hücreler arasından seçim yapılır. Sayfayı yenilemek ilerlemeyi sıfırlar. Hesap, satış, reklam veya sunucu bağlantısı yoktur.

**İlk tasarım kararı** üreticilerin tahtanın altına taşınması ve ödülün iki ayrı hedefe gitmesi. Bu iki davranış onaylandığında ortak mobil şehir ekranında diğer üretici durumları ve erişilebilirlik akışları doğrulanabilir.
