# ultima tasarım kararları

## 17 Kasım 2026 — VPS geçişinin başlaması

Kullanıcı handover kapsamının uygulanmasını istedi. Başka ajan çalışmıyor. E-posta servisi ve e-posta doğrulaması ilk kapsamda olmayacak; giriş Apple, Google ve Facebook üzerinden yapılacak. Canlı satın alma aşamasında e-posta ihtiyacı yeniden değerlendirilecek. DNS kayıtlarını kullanıcı yönetecek. Alan adının yetkili DNS'i Cloudflare'dır; GoDaddy kayıt operatörüdür. Cloudflare Free kullanılacaktır.

Mevcut mobil depo, Git geçmişi ve tüm takipli dosyaları korunarak `/Users/erdi/masterland/masterland-mobile` altına taşındı. Expo kökü `masterland-mobile/mobile` olarak korunur. Dış çalışma alanı artık Git deposu değildir. API/web için uzak depo adresi verilmeden remote oluşturulmaz.

Son güncelleme: 14 Kasım 2026. Bu dosya kullanıcının belirlediği veya açıkça onayladığı kararları içerir.

## Proje ve dünya

- Projenin şimdiki adı `ultima`, çalışma klasörü `/Users/erdi/ultima` olacaktır.
- Referans dünyası özellikle Nebula Ultima Online Türkiye'dir.
- Oyuncu bu dünyada yaşayan ve gezen bir insandır. Tek bir zanaatkâr kimliğiyle sınırlanmaz.
- Farklı şehirlerde korsanlık, balıkçılık, büyücülük veya hayvan terbiyeciliği gibi farklı temalar deneyimler.
- Şehirdeki rol yalnızca görevlerin ve eşyaların temasını belirler.
- Odak, karakteri savaşırken izlemek değil, oyuncuyu tahtada tutmak ve ilerletmektir. Savaş zorunlu değildir.

## Temel oynanış

- Travel Town'un tahta, eşya geliştirme, sipariş ve kaynak yönetimi yaklaşımı referans alınacaktır.
- Candy Crush'tan haritada bölüm ve şehir ilerleyişi alınacaktır. Üçlü eşleştirme şu an tanımlanmış bir gereksinim değildir.
- Oyuncu toplar, birleştirir, sipariş tamamlar, XP ve altın kazanır, koleksiyonunu genişletir.
- Yalnızca iki aynı eşya birleşerek zincirin bir üst eşyasını oluşturur.
- Ayrı tarifle üretim veya demirci tezgâhı ekranı olmayacaktır.
- Zincir uzunlukları şehir ve koleksiyona göre değişebilir.
- Iron ve Copper gibi maden türleri ayrı kalır; aynı tahtada bulunabilir.
- Kullanıcının örnek zinciri Iron Ingot, Iron Bar ve Iron Helmet basamaklarını içerir. Nihai basamak listesi henüz belirlenmemiştir.
- Tek tahta şehirler arasında devam eder. Yeni şehirlerin eşyaları temayı değiştirir.

## Siparişler ve ödüller

- İlan tahtasında müşterilerin eşya talepleri bulunur.
- Tek bir Iron Helmet isteyen sipariş de olabilir; Helmet, Body Plate, Legs, Boots, Gauntlets ve Neck gibi parçalar isteyen tam set siparişi de olabilir.
- Tam set, birden çok parçayı isteyen sipariştir; ayrı üretim mekanizması gerektirmez.
- Siparişler XP ve altın verir. XP oyuncunun genel levelini artırır.
- İlanlar şehir ustalığına uygun gelir. Üst düzey müşteri, Blackrock set gibi işi düşük ustalık seviyesinden istemez.
- Kullanıcı, ustalığın ilanları açmasını onaylamıştır.

## Şehir ustalığı ve unvanlar

- Oyuncu yeni şehirde giriş görevleriyle başlar; ilk altı giriş göreviyle onaylı Apprentice unvanlarını kazanır. Daha ileri ustalık uzun vadeli ilerlemedir.
- Kullanıcının verdiği taslak sıra: Apprentice, Journeyman, Expert, Adept, Master, Grandmaster. İsimler ve aradaki basamaklar ayrıca doğrulanacaktır.
- Şehir ustalığı ile genel oyuncu leveli ayrı kavramlardır.
- Grandmaster Blacksmith gibi ustalık unvanları ve Lord/Lady gibi özel başarı unvanları bulunacaktır.
- Büyük bir seti tamamlama gibi başarılar özel unvanla ilişkilendirilebilir; kesin eşikler henüz belirlenmemiştir.
- Kullanıcı, özel unvanların dayanıklılık, altın veya görünüm ödülü vermesini onaylamıştır.

## Koleksiyon

- Keşifler şehir ve kategori bazında koleksiyona kaydedilir.
- Gönderilen Travel Town ekranı, kategori içinde sıralı eşya zincirleri ve bilinmeyen eşyalarda soru işareti yaklaşımı için görsel referanstır.
- Kullanıcı, eşya teslim edilse de keşif kaydının kalmasını onaylamıştır.
- Oyuncu eski şehirlerde keşfettiği eşyaları sonradan görebilir.

## Dayanıklılık ve ekonomi hedefi

- Zamanla yenilenen ve üretim hamlelerini mümkün kılan enerji sistemi olacaktır.
- Stamina / Dayanıklılık adı konuşulmuştur; nihai ad ve ayrıntılı kurallar açık konudur.
- Bu kaynak oyunun ana ekonomisidir. Reklam, pazarlama, ödüller ve satın almalar bununla birlikte tasarlanmalıdır.
- Oyuncunun kısa süreli girişte biriken kaynağı kullanıp tahtaya eşya çıkarması ve birleştirmeyi sonraya bırakması desteklenmelidir.
- Tahta kapasitesi ve kaynak ekonomisi birlikte ele alınmalıdır.
- Süre hesabının temel oyuncusu para harcamaz, dolum sürelerini takip eder ve kaynağını verimli kullanır.

## Şehir açılması ve uzun vadeli uzmanlık

- Şehirler genel oyuncu leveliyle açılır. Önceki şehrin görevlerini bitirmek veya Grandmaster olmak gerekmez.
- Oyuncu açılmış şehirler arasında gezebilir ve eski şehirlerde tekrar sipariş yapabilir.
- Şehirlerde genel levele göre farklı, tekrar eden siparişler ve daha yüksek XP/altın ödülleri açılır.
- Meslek ustalığı genel levelden ayrı ve uzun vadelidir; ileri siparişlerde ustalık gereksinimi korunur.
- Kullanıcının örnek açılma eşikleri: level 1 Skara Brae, level 2 New Haven, level 5 Cove. Kesin XP eğrisi ve sonraki eşikler belirlenecektir.
- Şehir açılmaları ilerledikçe zorlaşmalıdır. Önceki 1, 3, 7 ve 14 günlük şehir bitirme yaklaşımı artık bitirme koşulu değildir; yeni XP eğrisine uyarlanacaktır.
- 24 görevde Grandmaster olma ve son görevle yeni şehir açma taslağı kaldırılmıştır.

## Şehir ve içerik planlaması

- Birinci şehir Skara Brae olacaktır; ekin, değirmen ve fırın temaları kullanılacaktır.
- İkinci şehir New Haven olacaktır; Baker mesleğinin ileri içeriği, bakery, pasta ve tatlı teması kullanılacaktır.
- Üçüncü şehir Cove olacaktır; balıkçılık ve carpentry meslekleri açılır. Onaylı balıkçılık ve dal, kütük, tahta, mobilya zincirleri korunur.
- Minoc madencilik ve demircilik şehridir. Dördüncü sıra şimdilik öneridir.
- Skara Brae'nin balıkçılık şehri olması bir örnekti, kesin karar değildir.
- Şehirlerin Nebula ve Ultima'daki gerçek kimlikleri araştırılacak, oyun temaları bunlara göre belirlenecektir.
- Büyük şehirlerin yanında küçük Ultima/Nebula kasabaları da adaydır. Fırıncılık gibi daha dar temalar bu duraklarda kullanılabilir.
- Şehir ve kasaba isimleri ile tema listesi kodlamadan önce konuşulup netleştirilecektir.
- Sıra: şehir kimliği, tema, ilanlar ve istenen eşyalar, bunlara bağlı koleksiyonlar ve zincirler.
- Nebula referansına uygun Blackrock ve Bloodrock içerikleri dahil edilecektir.
- Hayvanlar ve binekler içerik havuzuna dahil edilecektir. At, lama, ostard türleri, renkli mustangler, Kirin, Shire, Unicorn ve Nightmare kullanıcının verdiği örneklerdir; nihai zincir sırası değildir.
- Gelecekte yeni ve özgün şehirler eklenebilir.

## Tasarım kapsamının sadeleştirilmesi

14 Kasım 2026: Kullanıcı aktif yer listesini 10–15 ana yerle sınırlamak istedi. Dungeonlar ve özel yerler ana şehirlerden ayrı ara harita adayları olarak ele alınacaktır. Destard için ejderha büyücüsü temasını örnek verdi. Yeni tema eşleştirmeleri `sade-sehir-plani.md` içinde taslaktır.

## İsim referansları ve başlangıç unvanları

- Kullanıcı Cove'un önceki iki zincirini ve ilk altı görevini korumayı onayladı.
- Cove ilk altı görev sonrasında Apprentice Fisherman ve Apprentice Carpenter unvanları verir.
- Kullanıcı başlangıç tablosunu Skara Brae için istedi; mevcut çalışma `city1-taslak.md` dosyasıdır.
- Skara Brae meslekleri Farmer ve Baker olarak onaylandı. İlk altı giriş görevinin ardından Apprentice Farmer ve Apprentice Baker kazanılır. Görevlerin içerikleri taslaktır.
- Şehir, eşya ve diğer içerik isimleri sabit kimliklerden ayrı, değiştirilebilir ad referanslarında tutulacaktır. Örneğin `city1_name_tr` değişir; `city1` kimliği değişmez.

## Meslek devamlılığı ve arayüz referansı

- Kullanıcı New Haven’da daha iyi Baker olunacağını, bakery ve pastaların bu şehrin içeriği olduğunu yineledi.
- Cove’da balıkçılık ve carpentry devreye girer.
- Kullanıcının başka ajanla hazırladığı mobil ekran, sanat yönü referansı olarak kaydedildi. Senior değerlendirme sonrası düzenlenen ekran bir tasarım önerisidir; kullanıcı tarafından henüz onaylanmamıştır.
- Baker’ın Skara Brae’den New Haven’a aynı meslek kimliğiyle ilerlemesi, bu açıklamaya dayanan tasarım yorumudur; ileri içerik otomatik ustalık artışı vermez. Ayrıntı `ui1-arayuz.md` içindedir.

## Ortak arayüz şeridi

Kullanıcı sipariş kartları ile tahta arasındaki dört kutulu görsel şeridin korunmasını istedi. Şerit Cove ekranına geri eklendi ve Skara Brae kartelasında da korundu. Kutuların koleksiyon/üretici erişim kısayolu olması tasarım önerisidir; dört yeni üretici veya ayrı tarif sistemi onaylanmış değildir.

## Ana tahta arayüzü güncellemesi

- Kullanıcı alt eşya bilgisi ve Depo şeridini kaldırdı. Depo alt menüye, eşya bilgisi üst bilgi düğmesine bağlanır.
- Tarla, Değirmen, Fırın ve Hasat kutuları erişim kısayolu değil eşya açma düğmeleridir. Küçük ve eşit boylu olur; sayıları artabilir.
- Görevler şehrin satın alma ilan panosu şeklinde gösterilir.
- Unvanlar ana tahtada sürekli görünmez; profil veya Tüm ilanlar alanından erişilir.
- Ayrıntılı güncel arayüz `ui-standard.md` içindedir. Düzenleme görseli Skara Brae v2 olarak kaydedildi; gezinme ve etkileşim henüz uygulanmış oyun kodu değildir.

## 14 Kasım 2026 daha uzun tahta

- Kullanıcı üst bölümün ve ilanların kısaltılıp tahtanın uzatılmasını istedi.
- Tarla, Değirmen, Fırın ve Hasat düğmelerindeki görünen yazılar kaldırıldı; eşit boylu ikon düğmeleri korundu.
- Skara Brae v3 kartelası kaydedildi. Görseldeki 6 × 9 kapasite tasarım önerisidir, nihai ekonomi kararı değildir.

## 14 Kasım 2026 şehir manzarasının korunması

- Kullanıcı özgün görseli yeniden göstererek şehir manzarasının kısaltılmamasını istedi.
- V3 dar manzara yaklaşımı geri alındı. Tahta alanı, küçük ilanlar ve yazısız üretim düğmeleriyle korunur.
- Skara Brae v4 kartelası kaydedildi; v3 ve önceki görseller tarihçe olarak korundu.

## 14 Kasım 2026 süreli ve enerji kullanan üretim düğmeleri

- Kullanıcı üretim düğmelerinin süreyle hazır olacağını ve enerjiyle tahtaya malzeme çıkaracağını netleştirdi.
- Hazır ve bekleyen durumları enerji maliyeti ile saat/sayaç üzerinden ayrı gösterilir. Kesin süreler ve maliyetler belirlenecektir.
- Üretici grubunun iki yanında sağ/sol gezinme okları bulunur. Küçük ikonlar tek kompakt rafta toplanır.
- İlan panosunun ahşap pano olduğu görünür kılındı; pano, üretim rafı ve tahta şehir ön planına doğru ortak orta eksende bütünleştirildi. Skara Brae v5 görseli kaydedildi.

## 14 Kasım 2026 şehir depoları ve ürün odaklı ilanlar

- Kullanıcı şehir sekmeli depoyu tanımladı: mevcut şehir varsayılan seçilir, ürünler koleksiyon/ürün kutularıyla adetli gösterilir ve ilanlar ilgili şehir stokundan tüketir.
- Altın/elmasla kapasite geliştirme, level ve görev ihtiyacına göre ölçeklenecektir. Genel level XP ile artar.
- Manuel/otomatik depolama, slot/yığın modeli ve şehir başına/ortak kapasite henüz kararlaştırılmadı.
- Alıcı adları ilan kartlarından kaldırıldı; ürün görseli öne çıkarıldı. Skara Brae başlığı yukarı alınarak tahta uzatıldı; v6 kartelası kaydedildi.

## 14 Kasım 2026 depo ve koleksiyon ayrımı

Bu düzeltme önceki şehir deposu ve stok kataloğu yorumunun yerine geçer. Depo, tahtadaki fazla ürünlerin saklandığı slotlu alandır; kapasitesi ölçeklenir. Aynı eşyaların tek slotta istiflenmesi henüz olasılıktır. Koleksiyon kartı, şehir ve level ile açılan ürünleri ürün gruplarında gösterir. Her yeni ürün keşfi altın verir; sürpriz elmas ihtimali vardır. Ödül oranları ve miktarları belirlenmemiştir. İlk keşif kaydı stoktan ayrı ve kalıcıdır. İlan tüketiminin hangi stok alanından yapılacağı yeniden açık bırakılmıştır.

## 14 Kasım 2026 ürün grubu kapasitesi

XP ile açılan yer, koleksiyondaki ürün gruplarına yeni ürün türleri eklenmesi içindir. Farm grubunda yer yoksa yeni Farm ürünleri açılmaz. Bu kapasite depo slotlarından ayrıdır. Eşikler ve XP harcama/eşik kontrolü ayrımı ileride tasarlanacaktır.

## 14 Kasım 2026 XP harcanmaz ve grup slotu satın alınır

- Kullanıcı XP tüketimi olmadığını kesinleştirdi: XP yalnızca genel leveli belirler.
- Yeni ürünün açılması için level koşulu ve altın/elmasla satın alınmış şehir ürün grubu slotu birlikte gerekir.
- Slot alınmadığında leveli gelen ürün koleksiyonda ? kalır ve tahtada belirmez.
- Son açıklamada ilk ürün açma ödülü XP ve sürpriz elmas ihtimalidir. Önceki altın ödülünün ayrıca korunması henüz net değildir.
- Saman/Maydanoz ve level 1/2 yalnızca açıklayıcı örnek olarak kaydedildi.

## 14 Kasım 2026 üretici ve saf merge kesinleştirmesi

- Kullanıcı item grubunun tıklanan üretim kutusu olduğunu netleştirdi.
- Saf merge korunur: farklı ürünleri tarifle birleştirme eklenmez. Farklı üreticilerin ürünleri aynı ilanda birlikte istenir.
- Buğday Tarlası ve Değirmen dahil üreticiler bağımsız zincirler çıkarır; birbirlerinin ürünlerini girdi olarak tüketmez.
- Aynı şehirde ustalık arttıkça farklı ve daha yüksek altın/XP ödüllü görevler gelmelidir. Genel level koşulları da korunur.
- 5–6 üretici ve verilen ürün listeleri aday içerik olarak kaydedildi; şehir dağılımı ve nihai zincirler ayrıca tasarlanacaktır.


## 14 Kasım 2026 Skara üretici sırası onayı

Kullanıcı Buğday Tarlası, Değirmen, Taş Fırın, Süt Çiftliği, Meyve Bahçesi sırasını onayladı. Level, altın ve ilk görev ödülleri için çalışma istedi. Sayısal öneriler kesin karar değildir; güncel tablo ureticiler-ve-zincirler.md içindedir.


## 14 Kasım 2026 üst ürünler ve tasarım

Kullanıcı üst basamak açılış level ve altınlarını aynı tabloya eklemeyi ve ilk referans üzerinden tasarım aşamasına geçmeyi istedi. Üretici sırası korunur; yeni sayılar ve etkileşim ayrıntıları öneridir.


## 14 Kasım 2026 kare slotlar ve şehir temalı kenarlar

Kullanıcı v7 tasarımının genelini onayladı; tahta slotlarının kare veya kareye yakın olmasını istedi. Tahta ekranın yanlarına dayanmak zorunda değildir. Tahta yüksekliği korunarak genişliği azaltılır ve ortalanır. Yan boşluklar şehir temasına göre dekor taşır; Skara örneğinde sarmaşık ve buğday kullanılır. Dekor slotların ve etkileşimlerin üstüne taşmaz. Güncel görsel assets/ui/ui-city1-v8.png dosyasıdır. Önceki v7 korunur. Görsel altı sütun ve dokuz satır önerisini sürdürür; kapasite ayrıca onaylanmış değildir. Uygulamada hücreler en-boy oranı 1:1 ile boyutlandırılacak, cihazda dokunma alanı doğrulanacaktır.


## 14 Kasım 2026 tahta ve kenar referansları düzeltmesi

Kullanıcı v8 dar tahta ve kenar tasarımını reddetti. 13 Kasım tarihli iki yeni ekranı tahta ve çevre referansı olarak verdi. V8 güncel tasarım değildir; tarihçe olarak korunur. Yeni v9 önerisi, geniş oyun yüzeyi, ayrı yuvarlak kutular yerine düz ve ince kareli zemin, ince ahşap çerçeve, dar doğal çimen kenarları ve alt köşelerde sınırlı bitki kullanır. Koyu taş duvarlar ve simetrik uzun sarmaşıklar kaldırılır. Şehir manzarası ve önceki üst/alt kontroller korunur. Yeni referansların maden, kar, karakter portresi veya ayrı üretim eylemleri oyuna aktarılmaz. Görsel assets/ui/ui-city1-v9.png dosyasıdır ve henüz kullanıcı onayı almamıştır. Üretilmiş görselde hücreler tam geometrik kare değildir; uygulamada hedef kare oranı cihaz yerleşiminde doğrulanacaktır.


## 14 Kasım 2026 eşit kare hücreler ve seri üretim dokunuşları

Kullanıcı v9 genel sanat yönünü beğendi; yatay üretici düğmelerinin kareye yakın olmasını ve son satır dahil bütün tahta hücrelerinin aynı ölçüde kare olmasını istedi. Seri dokunma temel kullanım senaryosudur. Üretici düğmeleri sabit konum ve sabit dokunma alanı taşır; sayaç, rozet veya animasyon düğmenin konumunu ve boyunu değiştirmez. Kaydırma okları ayrı alandadır. Üretim animasyonları yeni geçerli dokunuşları gereksiz yere engellememelidir. Bu etkileşim uygulaması cihazda test edilecektir.

Uygulama yerleşim kuralı: bütün hücreler tek s kenar ölçüsünden türetilir; 6 × 9 önerisinde iç genişlik 6s, iç yükseklik 9s olur. Son satır kırpılmaz veya daraltılmaz. Kullanılabilir genişlik ve yükseklikten s = min(genişlik/6, yükseklik/9) hesaplanır ve tahta ortalanır. Üretici dokunma alanları en az 44 × 44 pt hedefler.

Güncel görsel assets/ui/ui-city1-v10.png dosyasıdır. Kareye yakın üretici düğmeleri ve daha dengeli hücreler gösterilir. Raster üretim, hücre ölçülerinin matematiksel eşitliğinin kanıtı değildir; kesin eşitlik yukarıdaki yerleşim kuralıyla uygulanmalıdır. Bu görsel inceleme önerisidir; oyun kodu yazılmadı.


## 14 Kasım 2026 ortak şehir şablonu onayı ve etkileşim standardı

Kullanıcı son üretilen Skara v10 tasarımını bütün şehirler için temel şablon olarak açıkça onayladı. Sonraki şehirler bu yerleşim üzerinde ilerler; şehir manzarası, ürünler, üretici ikonları ve çevre dekoru şehir temasına uyarlanır. Ortak HUD, ilan panosu, üretici rafı, tahta ve alt gezinme yapısı korunur. Görselin onayı, örnek bakiyeleri ve bütün ekonomi değerlerini otomatik olarak kesinleştirmez. Kare hücre ve eşit satır ölçüleri uygulamada korunacaktır.

Kullanıcı bütün butonların etkileşimli ve animasyonlu olmasını, küçük ve tatlı seslerle desteklenmesini istedi. Önerilen geri bildirimler: basmada küçük ölçek değişimi ve bırakmada yumuşak toparlanma; üretimde kısa ürün çıkış hareketi; başarılı birleşmede kısa birleşme vurgusu; ilan tesliminde altın/XP akışı; yeni keşifte kısa kutlama; level atlamada kısa kutlama. Animasyonlar seri dokunmayı engellemez, butonların yerleşim ölçüsünü değiştirmez ve etkileşim alanını kaydırmaz.

Sesler kısa ve yumuşak olmalıdır. Seri üretim sırasında sesler sınırsız üst üste binmez; eşzamanlı ses sınırı ve kısa ses varyasyonları uygulama önerisidir. Kilitli veya kullanılamayan butonlar durumunu açıklar ve uygun kısa geri bildirim verir; kaynak tüketmez. Ses açma/kapatma, hareket azaltma ve varsa titreşim ayarlarının kapsamı kodlama öncesi netleştirilecektir. Nihai ses varlıkları ve kesin animasyon süreleri henüz seçilmedi.


## 14 Kasım 2026 ilk oynanabilir prototip kapsamı onayı

Kullanıcı önce ajanın simülatörde test etmesini, testler geçtikten sonra kendisinin simülatörde denemesini, ardından Device Hub üzerinden gerçek cihaz testini istedi. İlk prototipte yalnız Skara oynanabilir; diğer şehirler haritada kilitli görünür. Açılan şehirlerin tahta durumları ayrı saklanır. Dayanıklılık ortaktır: kapasite 100, üretim başına 1, 120 saniyede 1 yenilenme. Üreticiler seri üretim kapasitesi bitince beklemeye girer; her dokunuşta bekleme yoktur. Üreticiler zincirin ilk ürününü çıkarır.

İlan teslimi tahta ve depoyu birlikte sayar; önce tahtayı tüketir. Depoda her eşya bir slot kaplar. İlk keşif ödülü ürün ilk kez gerçekten elde edilince verilir; yalnız ürün slotunu satın almak keşif ödülü vermez. Cihazda yerel kayıt prototip için yeterlidir. Gerçek reklam ve satın alma prototipten sonra eklenecektir. Son level, altın ve giriş görevi değerleri ilk deneme dengesi olarak kullanılabilir; oynanış testleriyle değiştirilebilir. Üretici kapasitesi/dolum süresi, depo fiyatları ve keşif ödül miktarları henüz kesinleşmemiştir; uygulamadaki ilk değerler açıkça deneme ayarıdır.


## 14 Kasım 2026 native görsel kabulü ve tam sayfa

Kullanıcı ilk çalışan native ekranın görsel kalitesini reddetti; onaylı V10 şablonuna pixel-perfect sadakat ve Travel Town benzeri tam sayfa kullanım istedi. Mekanik testlerin geçmesi görsel kabul değildir. V10 ortak sanat hedefi korunur. Native arayüz, referans dokuları ve resimli kontrollerle yeniden işlendi; üst/alt güvenli alanlar grafikle devam eder, alt menü kullanılabilir ekranın altına bağlanır, kare hücreler eşit kalır. Güncel native revizyon henüz kullanıcı görsel onayı almamıştır ve piksel eşitliği ölçülmüş değildir. Ayrıntı native-gorsel-revizyon.md içindedir.


## 14 Kasım 2026 onaylı ilk ekran ve esnetmenin kaldırılması

Kullanıcı 22.05.27 tarihli ilk ekranın onaylı hedef olduğunu, sonraki ekranların bozuk simülatör hali olduğunu açıkça belirtti. V10 şablonunun oranları esas alınır. Ek cihaz yüksekliğinin manzaraya eklenmesi kaldırıldı. Manzara kaynak görselden 933 × 246 tasarım birimi olarak çizilir; ilan panosu ve üretici rafının üst konumları sabittir. Değişen cihaz alanını kare hücreli tahta karşılar. Yan bitkiler, çit ve fıçı tek eksende esnetilmez; oran korunarak kırpılır. Alt menünün onaylı grafiği geri alınır. Bu karar, önceki esnetilebilir çevre yaklaşımının yerine geçer.

Karşılaştırma için --visual-review ayrı kayıt kullanır; oyuncu kaydı değiştirilmez. Bu oturumda level, bakiye, ilk on sekiz tahta ürünü ve üç gerçek giriş ilanı referansa uygun hazırlanır. Sayaçlar gerçek envanteri sayar; referanstaki 0 değerleri yapay olarak taklit edilmez. Karşılaştırma oturumunun verisi her açılışta yeniden oluşturulur; normal oyunun ilerlemesi ayrı save-v1.json dosyasındadır.

31 model kontrolü geçti. iPhone 17 Pro’da 4 UI testi, iPhone 13 Pro’da 2 yerleşim/görsel konum testi geçti. Üst bölümün profile göre konumunun ekran uzadıkça değişmediği, dokuz satırın eşit kare olduğu ve kontrollerin çalıştığı doğrulandı. Kaynak manzaranın x0,y82,w933,h80 bölümü gerçek ekranla sRGB karşılaştırıldı: ortalama mutlak kanal farkı 255 üzerinden 1,82; kayıt düzeltmesi 0 piksel. Bu dar bölge ölçümü bütün ekran için pixel-perfect onayı değildir. Tam görsel kullanıcı kabulü henüz verilmemiştir.

Güncel native görüntü assets/ui/skara-fidelity-native.png, ölçüm docs/reference-pixel-check.json dosyasıdır. UI test sonuçları /private/tmp/ultima-fidelity-uitests.xcresult ve /private/tmp/ultima-fidelity-compact.xcresult dosyalarıdır. Ürün ikonları onaylı görselden yerleşik image_gen ile şeffaf atlas olarak çıkarıldı; istem ios/Resources/approved-sprites-prompt.txt içindedir.


## 14 Kasım 2026 tek kesintisiz tam ekran arka plan

Kullanıcı gökyüzü/gövde birleşimlerini ve alt dolgu bandını reddetti. Katla Patla projesinin incelenmesini ve üst/alt ayrılmadan tek arka plan kullanılmasını istedi. İncelenen uygulama: /Users/erdi/Documents/ChatGPT/katlapatla/src/ui/components.tsx, Screen bileşeni, satır 206–239. Orada tek ImageBackground, resizeMode=cover ve yalnız çocuk kontrollere uygulanan safe-area boşlukları vardır. Katla Patla dosyaları değiştirilmedi.

Ultima aynı ilkeyi uygular: CityBackdrop tek CityBackground1.png görüntüsünü tüm pencereye cover/tekdüze ölçekleme ile çizer. Kamera ve home-indicator alanı da aynı görüntünün devamıdır. Güvenli alan payları yalnızca etkileşimli ön plana uygulanır. SkyCap, ayrı manzara parçası, ApprovedFarmEdges ve alt renk dolgu bandı kaldırılmıştır. Panel grafiklerinin çevresindeki eski sahne parçaları silüet maskeleriyle dışarıda bırakılır. Tahta, HUD, ilanlar ve butonlar ayrı, gerçek etkileşimli kontrollerdir; bütün ekran bir mockup resmi olarak gösterilmez.

Kaynaklar: ios/Resources/CityBackground1.png ve single-background-prompt.txt. Görsel, yerleşik image_gen ile V10 sanat yönünden üretilmiş tek sahnedir. Yeni arka plan çiziminin kullanıcı görsel onayı henüz alınmamıştır. Önceki dar manzara ROI ölçümü (1,82) eski parçalı uygulamaya aittir ve güncel arka planın doğrulaması olarak kullanılamaz. Yeni kabul bütün ekranın birleşimsiz arka planına ve gerçek simülatör görünümüne göre yapılacaktır.


## 14 Kasım 2026 — ilanlar, seçim ve tam ekran sayfalar

Kullanıcı üst HUD ve alt menünün onaylı referansla uyumlu olmasını istedi. İlan alanı üç eşit genişlikli kart gösterir; devamındaki ilanlar yatay kaydırılır. Kartta ilk ürünün simgesi, miktarı, altın ve XP ödülü bulunur. Başka ürünler varsa +N daha göstergesi kullanılır; tüm gereksinimler Tümü sayfasından görülebilir.

Alt menüdeki simge ve yazılar ayrı öğeler olarak her sekmenin merkezine yerleştirilir. Sekme grafiğinde çimen içeren ekran kırpımları kullanılmaz. Basma geri bildirimi boyut değiştirmez; hafif parlaklık değişimi ve kısa ses kullanılır. Tahtada seçilen eşya sabit boyutlu çerçeveyle gösterilir. Sistem sürükleme önizlemesi yerine aynı boyutta hücre içi sürükleme uygulanır.

Tüm ikincil sayfalar tam ekran, kaydırılabilir, ortak parşömen ve ahşap çerçeve içinde açılır. Alttan açılan yarım sayfa/drawer kullanılmaz. Kapatma düğmesi sağ üsttedir. Tek tam ekran arka plan standardı korunur.

Prototipte yatay ilan alanını doldurmak için bir ana ilan ve beş tekrar ilanı gösterilmektedir. Bu sayı deneme ayarıdır; kalıcı ekonomi kararı değildir. Yeni arka plan/üst alan için bütün ekran pixel-perfect onayı verilmiş sayılmaz; kullanıcı görsel değerlendirmesi beklenir.


## 15 Kasım 2026 — React Native geçişi ve kalite sınırı

Kullanıcı React Native/Expo’ya geçilmesini açıkça onayladı. Katla Patla’nın yalnızca örnek olduğunu, kalite sınırı olmadığını belirtti. Aktif kod mobile/ altındadır; eski SwiftUI ios/ kaynakları ve oyuncu kaydı korunur. Test başarısı görsel kalite veya kullanıcı kabulü olarak sunulmaz. Font, tahta, gölge ve hareket adayları gerçek Release ekranı üzerinde incelenir. Ayrıntılar react-native-migration.md dosyasındadır.


## 15 Kasım 2026 — Masterland adı ve kök taşıma

Kullanıcı oyunun adını Masterland olarak belirledi; proje kökünü /Users/erdi/masterland olarak istedi. SwiftUI oyun kodları aktif kaynaktan çıkarılıp proje dışı güvenlik arşivine ayrıldı. React Native/Expo sürümü mobile/ altında devam eder. M harfli uygulama ikonu eklendi. Yeni Masterland-QA simülatörü oluşturuldu. Kullanıcı github.com/erditaskin/masterland deposunun main dalına commit ve push işlemini açıkça yetkilendirdi. Şehir ve eşya kimlikleri değiştirilmedi; görünen uygulama adı app1_name_tr anahtarındadır. Tarihsel Ultima ve ios yolları güncel uygulama talimatı değildir.


## 15 Kasım 2026 — yeni fotoğraf standardı

Kullanıcı 01.14.55 görselini yeni hedef olarak belirledi ve soruya “Bu fotoğrafın hücre oranları da birebir uygulansın” yanıtını verdi. Eski 1:1 hücre şartı bu hedef için değişti. Eşit satırlar, 54 slot ve kayıt kimlikleri korunur. Uniform oran, fotoğrafın 732×710 iç gridinden 6×8 adım hesabıyla 122:88.75 olarak türetildi; bu ölçüm hesabı uygulama tercihidir. Aktif envanter 6×9 kalır. Güncel ayrıntılar ui-standard.md ve reference-fidelity-20261115.md içindedir.

Yeni arayüz: tek kesintisiz ve uniform ölçeklenen liman/teras arka planı, saydam ortak çerçeve, yazısız parşömen ilan kartları, gerçek değerler ve native dokunma yüzeyi. Atlasların şeffaf kenarları metadata ile düzeltilir; görseller veya oyuncu kaydı değiştirilmez. Özgün kısa ses ailesi, tek kanal ve hız sınırı kullanılır. Test başarısı tüm ekran için %100 görsel eşleşme veya kullanıcı kabulü olarak sunulmaz.

## 15 Kasım 2026 — Seçimle birleştirme

Oyuncu iki aynı eşyayı sürükleyip bırakarak veya ilkini seçip ikinciye dokunarak birleştirebilir. Farklı eşyalara dokunmak yalnız seçimi değiştirir. Üst ürün basamağı kapalıysa iki eşya korunur ve ilgili üreticinin açma koşulları gösterilir; level ve altınla açma kuralı kaldırılmaz.

## 15 Kasım 2026 — Eşleşme önerisi kaldırıldı

Kullanıcı, seçili eşyanın birleşebileceği diğer ürünün gösterilmesini istemiyor. Yalnız seçili eşya vurgulanır; eşleşen diğer üründe görsel veya erişilebilirlik önerisi bulunmaz. Merge kuralları değişmez.

## 15 Kasım 2026 — Temalı şehir haritası

Şehirler ekranı, Skara Brae, New Haven ve Cove çizimlerini birbirine bağlayan bir yol haritası olur. Skara ekin/değirmen/fırın; New Haven ileri fırıncılık/pastane; Cove balıkçılık/marangozluk temalarını taşır. Kullanıcı isteğiyle sonraki iki şehir şu anda kapalı kalır. Dokunulduğunda kanonik açılma seviyesi gösterilir: New Haven 2, Cove 5. Bu tur şehir yolculuğu eklemez veya XP/altın harcatmaz.

## 15 Kasım 2026 — Hızlı başlangıç ve seri ilan teslimi

Kullanıcı ilk üreticileri ve temel ürünleri hızlı açmayı, başlangıçta yüksek altın/level koşullarıyla tahtanın durmamasını istedi. İlk iki teslimat, sırasıyla Değirmen ve Taş Fırın açılışını mümkün kılacak şekilde yeniden dengelenir. Sayılar prototip ayarıdır; yeni kalıcı ekonomi onayı değildir. Hazır ilanlar öne gelir, yeşil vurgulanır ve Ver eylemi gösterir. Tek dokunuş teslim eder; hızlı çift dokunuş eski ilanı ikinci kez ödememeli veya istemeden eksik ilan sayfası açmamalıdır. Üst basamak kilitleri ve zincir sonu açıklaması sessiz kalmaz.

Şehirler kaydırılabilir yol üzerinde ayrı temalar taşır: Skara lacivert/yeşil, New Haven pembe pastane, Cove turkuaz deniz/ahşap. Skara görev düğümleri mevcut gerçek ilan içeriğine bağlıdır. Sonraki iki şehir önceki karar gereği hâlâ kapalıdır; onların düğümleri kilitli önizlemedir. Sağda hızlı şehir konumları bulunur. Kaydırma görünür bölgenin temasını değiştirir, oynanan şehri veya kaydı değiştirmez.

## 15 Kasım 2026 — Enerji kapasitesi ve üretici gücü

Kapasite başlangıçta 100 olur ve artırılabilir. Elmas, oyun hediyesi ve ileride gerçek para ürünü kaynakları tasarıma dahildir. Mevcut enerji miktarı 100’den büyükse seçili üretici gücü üst basamak ürün çıkarır. 100 ve altında aynı üretici daima ilk ürünü çıkarır; seçili güç tercihi silinmez. 1x/2x/3x/4x sırasıyla zincirin birinci/ikinci/üçüncü/dördüncü ürünüdür. Kullanıcı enerji maliyetini açıkça 1/2/4/8 olarak seçti. Dolum hızı kapasite veya güçle değişmez: 120 saniyede 1 enerji. Her üretici tercihi kendi sabit ID’siyle saklanır; kapalı üst ürün alanı güçle aşılmaz.

Kullanıcının son düzeltmesi: basılı tutma güç seçim modalı açmaz. Üreticiye bitişik renkli menü açar; ekrana sığmayan sağ menü içeri doğru sola yerleşir. Satır seçimi ve dış alana dokunma menüyü kapatır. Ürün alanı yükseltme sayfası ayrı kalır.

Elmas kapasite paketi bu tur prototip ayarı olarak +25 kapasite ve +25 enerji, ilk alımda 10 elmas ve her 25 kapasitede +5 elmas fiyat artışı kullanır. Bu sayıların kullanıcı tarafından nihai ekonomi olarak onaylandığı iddia edilmez. Gerçek para ödeme/receipt bağlantısı henüz uygulanmaz. XP hiçbir kapasite işleminde harcanmaz.


## 15 Kasım 2026 — Ortak parşömen sayfa standardı

Tüm ikincil sayfalar ortak kıvrık parşömen kabuğu, aynı başlık/kapatma konumu ve aynı iç boşluklarla açılır. Harita kâğıdın kenarlarını ve alt kıvrımını kapatmaz; kalan iç alana göre ölçülür.


## 15 Kasım 2026 — Skara konseptleri ve kare hücre kararı

Kullanıcı Skara konseptleri sırasında hücrelerin her zaman kare olmasını yeniden açıkça istedi. Bu karar önceki 122:88.75 oranının yerine geçer; 6×9 kapasite korunur. Üretici rafı küçülür, şehir başlığı yukarı alınır, tahta kenarlara yaklaşır ve uzar. Şehir haritası çok sayıda başarı için uzun kaydırılabilir yol olarak tasarlanır.


## 15 Kasım 2026 — Kanonik konsept paketi

Kullanıcı `outputs/masterland/skara-concept-set-v1.zip` paketini uygulamanın görsel hedefi olarak tekrar belirtti. Harita için `06-city-route-long-v2.png`, tahta için `01-board-compact-v4.png` esastır. Önceki dikdörtgen hücre ölçümleri tarihçedir; gerçek tahta 54 eşit kare hücre kullanır. Konseptteki örnek ilerleme, altın ve ödül durumları oyun kaydını değiştirmek için gerekçe değildir. HUD ve alt navigasyon ikincil sayfalarda görünür kalır. Harita resminin içindeki başarı kartları etkileşimli native bileşenlerdir.


## 15 Kasım 2026 — Un ürünleri ve hazır ilan ayrımı

Kullanıcı un torbası ile un çuvalının birbirine fazla benzediğini belirtti. Küçük un torbası (`item50`) kapalı, uzun, mavi bantlı kâğıt paket olarak ayrılır. Büyük un çuvalının mevcut bej/açık çuval görseli korunur. Sabit ürün ID'leri, ad anahtarları ve merge zinciri değişmez. Tamamlanabilir ilanların bütün arka planı belirgin yeşil olur; yalnız kenarlık veya Ver rozetiyle sınırlı kalmaz. Eksik ilan krem rengini korur. Bu karar eşleşebilen merge ürünlerini gösterme özelliği eklemez.


## 15 Kasım 2026 — Hazır ilan ürünlerinin tahta hücreleri

Kullanıcı önceki uygulamayı düzeltti: yalnız ilan kartlarının değil, teslim edilebilir ilanlarda istenen ürünlerin tahtadaki hücre arka planlarının yeşil olması gerekiyor. Bütün gereksinimleri karşılanan güncel ilanların ürünleri yeşil hücrede gösterilir. Ürün teslim edildiğinde, taşındığında, merge edildiğinde veya ilan artık tamamlanabilir olmadığında durum yeniden hesaplanır. Bu gösterim seçili eşyanın merge eşini önermez; seçim çerçevesinden bağımsızdır.


## 15 Kasım 2026 — Saydam ve süslü hazır ürün hücresi

Kullanıcı tahtadaki düz yeşil zeminin yerine düşük alfa değerli, uygulamanın sanat diline uygun köşeleri şekilli bir vurgu istedi. Tahta dokusunu gösteren hafif yeşil geçiş, ince kıvrımlı köşe çizgileri ve küçük yaprak işaretleri kullanılır. Bu değişiklik yalnız tahtadaki hazır ürün hücresinin görünümüdür; hazır ilan hesabı, kartlar ve seçim davranışı değişmez.


## 15 Kasım 2026 — Skara avlusu ve oyma ahşap arayüz

Kullanıcı tahtanın çevresindeki kesintisiz koyu yeşil boşluğu reddetti. Tek parça arka plan, üstteki Skara kıyı silüetini koruyup altta tahtayı saran taşlı çiftlik avlusu, kenar çitleri, buğday demetleri, çiçek ve alçak duvarlarla güncellenir. Üst/gövde için ayrı birleşen arka planlar kullanılmaz.

Şehir adı ahşap tabela üzerinde gösterilir. İlan ve üretici alanları oyma ahşap yuvalara, alt navigasyon aynı ahşap tezgâh diline geçer. Hazır ilanların yeşil durumu ve tahtadaki düşük alfa/yapraklı hazır ürün vurgusu korunur. Ana tahta kapasitesi, eşit kare hücreler, slot ölçüleri ve hit alanları değişmez. Bu yeni kullanıcı isteği önceki turkuaz üretici/menü kabuklarının yerine geçer; ikincil sayfaların onaylı parşömen tasarımını kendiliğinden değiştirmez.

Üretici zincirlerini 7–12 basamağa genişletme talebi tasarım listesi aşamasındadır. Sunulan ürün adları ve zincirler henüz onaylanmadığı için bu ahşap görsel turunda içerik/economy değişikliği yapılmaz.


## 16 Kasım 2026 — Yeşil köy ve arayüz düzeltmeleri

Skara'nın onaylı kenar ölçüleri korunur; geniş toprak avlusu yerine canlı yeşil köy bahçesi kullanılır. Ahşap arayüz kalır. Üretici rafı altı kutuya yer bırakır; yeni üretici eklenmez. Oklar yalnız o yönde taşma varsa çıkar. Alt menü içerikleri kütüğün iç sınırlarına oturur. Harita ayracı görüntülenen şehri takip eder: Skara yeşil, New Haven pembe, Cove mavi aktif görünür. Bu harita odağı kilitli şehre seyahat etmez.

Çok ürünlü siparişin bir şartı tamamlanmışsa ilgili ürün hücreleri koyu yeşildir. Bütün sipariş hazırsa canlı açık yeşil çerçeve ve çok hafif glow vardır. Mevcut yapraklı/düşük alfa tasarımı korunur. Aynı ürün başka hazır siparişte isteniyorsa tam hazır önceliklidir. İlan kartları da bu ayrımı gösterir. Glow tek UI-thread SharedValue kullanır; yalnız opaklık 3,6 saniyede döner. Hareketi azalt tercihinde ve hazır ürün kalmadığında animasyon durur.


## 16 Kasım 2026 — Onaylanan ekonomi ve şehir kapsamı

Enerji ödüllerle sınırsız birikir; pasif yenilenme yalnız 100'e kadar sürer. Kalıcı kapasite artırımı kaldırılır. XP harcanmaz. Şehir erişimi için level ve tek seferlik altın koşulu birlikte kullanılacaktır; mevcut level eşikleri ekonomi hesabıyla yeniden belirlenecektir.

Her şehrin ayrı tahtası, deposu ve üreticileri vardır. Enerji, altın, elmas ve genel XP ortaktır. Her üreticinin zinciri tasarım sırasında 7–12 basamak arasında belirlenir; oyuncu oturumunda rastgele değişmez. New Haven bu çalışmada pembe pastane temasıyla oynanabilir hale getirilecektir.

Keşif ödülü, ürün ilk kez elde edildiğinde bir kez verilir. Alan satın almak keşif değildir. Keşif kutlaması kısa ve otomatik kapanır; level ve özel başarı kutlamaları dokunarak kapanır. Ödüller sıralanır ve tekrar ödenmez. Normal ilan teslimleri seri kalır.

Ücretsiz, süreleri iyi takip eden oyuncunun ilk şehirden geçişi yaklaşık bir gün hedeflenir. Sonraki şehir geçişleri giderek uzar; kullanıcı 3, 5, 7, 9, 11 gün örüntüsünü örnek vermiştir. Kesin XP/altın eşikleri simülasyonla seçilir; bu rakamlar henüz ölçülmüş sonuç değildir.

Market bu aşamada StoreKit test ortamıdır; canlı satış sonraki aşamadır. Test sürümünde sağ altta küçük enerji doldurma düğmesi bulunur: enerji 100'ün altındaysa 100'e tamamlar, üstündeyse azaltmaz. Production derlemesinde hem düğme hem test eylemi kapalıdır.


## 16 Kasım 2026 — TestFlight oynanış betası

Kullanıcı arkadaş testi için TestFlight hazırlığını onayladı. Bu kanalda gerçek para satın almaları kapalı, test enerji doldurma düğmesi açıktır. Yerel StoreKit testi ayrı kanalda kalır; beta kredi eylemini motor katmanında reddeder. QA fixture bağlantıları beta kaydını değiştirmez. Uygulama kaydı Masterland adı ve com.erditaskin.masterland kimliğiyle oluşturulmuştur. Kullanıcı davet yöntemini daha sonra belirtecektir; bu aşamada arkadaş daveti veya public link açılmaz.


## 16 Kasım 2026 — Rastgele üretim ve kompakt kontroller

Kullanıcı üretimin sıradaki boş hücreye değil rastgele boş konuma yapılmasını istedi. Boşluk varsa dolu hücrelere dört yönden komşu olmayan konumlar tercih edilir; böyle konum kalmazsa herhangi bir boş hücre kullanılır. Tahta doluysa enerji harcanmaz. Mevcut ürünler taşınmaz.

İlan kartları aynı genişlikte kalır; birden fazla ürün istendiğinde her ürünün ikonu ve karşılanan/gereken adedi birlikte görünür. Tümü düğmesi sol üstte ahşap kontrol olarak sabittir. Profil düğmesi ilan alanıyla çakışmayacak şekilde yukarı alınır; üst bilgi düğmesi kaldırılır. Üreticiler yüzde 9 büyür; tahta ölçüleri ve hit alanları değişmez.

TestFlight dış grubu Arkadaşlar oluşturulmuştur. 0.2.0 (2) sürümü Apple beta incelemesine gönderilmiş ve Waiting for Review durumu doğrulanmıştır. Bir dış testçi gruba eklenmiştir; önceki testçi yok notları tarihçedir.


## 16 Kasım 2026 — Test cüzdanı, değişken ilan genişliği ve parşömen kontrolleri

Kullanıcı test moduna her dokunuşta mevcut bakiyeye 10.000 altın ve 100 elmas ekleyen ayrı düğmeler istedi. Üç test düğmesi aynı alt sıradadır. Hem UI hem motor katmanı `EXPO_PUBLIC_TEST_MODE` ile korunur. Production eylemleri reddeder; gerçek satın alma ve XP işlemi değildir. TestFlight'taki mevcut build değiştirilmemiştir.

İki ve daha fazla ürünlü ilanlar ürün sayısıyla genişler: iki ürünlü kart tek ürünlü kartın 1,45 katıdır. Her ürünün ikonu ve karşılanan/gereken adedi görünür. Sabit kart genişliği kararı bu yeni kullanıcı düzeltmesiyle değişmiştir. Kaydırma ve snap konumları gerçek kart genişliklerinden hesaplanır. Üreticiler 52 ölçekli birime çıkarılır; raf 54 birimdir. Ana tahta, alt navigasyon ve hücre geometrisi korunur.

HUD kaynak sayaçları eşit genişlik/yükseklik, ortak ikon alanı, sayı fontu ve artı ölçüleri kullanır. Uzun bakiyeler tek satırda sığdırılır.

Parşömen kontrolleri ortak `parchment` tokenlarıyla `AppButton`, `AppCheckbox`, `AppInput`, `AppChoice`, `AppCloseButton` ve `AppProgress` bileşenlerinden türer. Eski `ActionButton` aynı `AppButton` bileşenine yönlenir. Harita alt eylemi ve ödül işaretleri, sayfa eylemleri, üretici seçimleri, ilerleme çizgileri ve profil ayarları bu ortak aileyi kullanır. Profilde native switch yerine erişilebilir checkbox semantiği, mürekkep rengi ve hafif eğimli elyazısı işaret kullanılır. `AppInput` ortak giriş standardıdır; bu tur gereksiz yeni giriş alanı eklenmez.


## 16 Kasım 2026 — Hazır ikon nabzı ve harita hizası

Kullanıcı tamamlanabilir ürün ikonlarının glow ile birlikte yüzde 5 büyüyüp küçülmesini istedi. Ortak ReadyIcon yalnız görsele 1,00–1,05 ölçeği uygular; tahta hücreleri, seçim çerçevesi ve hit alanları ölçeklenmez. Hem tahtadaki tam hazır ürünler hem hazır ilan ikonları aynı mevcut UI-thread pulse değerini kullanır. Kısmi hazırlar bu nabzı almaz. Sürüklenen ürün normal ölçüye döner; hareketi azalt ayarında ölçek 1'de kalır. Ek zamanlayıcı eklenmemiştir.

Harita alt eyleminin sol ve sağ kenarları haritanın görünür iç alanıyla aynı hizadadır. Ortak kapatma kontrolünün görseli 44 yerine 32 birimdir; 44×44 dokunma alanı korunur. Koleksiyon ürün ikonları 52 yerine 44 birime indirilmiştir.

Doğrulama: TypeScript, ESLint, 53 motor testi ve iki hedefli Release simülatör kontrolü geçti. Native ikon genişliğinin zaman içinde değiştiği, oranının 1,055 sınırını aşmadığı, hücre çerçevesinin sabit kaldığı ve azaltılmış harekette ölçeğin durduğu ölçüldü. Harita eyleminin iki kenarı viewport ile bir birim toleransta eşleşti. Merge/kilitli basamak etkileşimi geçti. Son harita ve koleksiyon görüntüleri incelendi. Bu tur fiziksel cihaz veya TestFlight güncellemesi yapılmadı.


## 16 Kasım 2026 — Test seviye düğmesi ve sıkı ilan yerleşimi

Alt test sırasına +1 seviye düğmesi eklendi. Her eylem XP'yi mevcut seviyenin sonraki eşiğine taşır; genel seviye hesabı değiştirilmez. Normal seviye enerji ödülü ve kutlama kuyruğu aynı yoldan işler. UI ve motor yalnız test modunda izin verir; production'da XP değişmez.

Kullanıcı çok ürünlü ilandaki büyük boşluğu reddetti. Sabit yüzde 45 genişleme yerine her ek ürün kart genişliğine 32 ölçekli birim ekler. İkon grubunun alanı ürün sayısı, 34 birim ikon ve 4 birim aralığa göre hesaplanır; ödül alanına gereksiz boşluk bırakılmaz. Üçüncü ürün de aynı kuralla alan açar. Ana tahta ve üretici boyutları değişmez.


## 16 Kasım 2026 — Supabase hesapları ve ilk reklam kapsamı

Kullanıcı Supabase ile Apple, Google ve Facebook hızlı girişlerini, mevcut ilerlemeyi koruyarak hesap bağlamayı ve bulut kaydı planlamayı onayladı. Ayrı sunucu işletilmeyecek; gerekli sunucu işlemleri Supabase Edge Functions ile yürütülecek. Türkçe ve İngilizce arayüzle TR ve global hedef korunur. Satın almalar bu tur açılmaz.

Kullanıcının sorulara yanıtıyla çevrimdışı merge ve görev oynanışı onaylandı. Bulut eşitleme ve reklam internet gerektirir. İlk reklam yalnız isteğe bağlı enerji ödülüdür: her başarılı ödülde +15 enerji, günde en fazla 4 ödül. Hatırlatmalar arasında en az 30 dakika ve oturumda en fazla 2 hatırlatma başlangıç ayarı olarak onaylandı. Hatırlatma görmek/kapamak günlük ödül hakkını tüketmez; reklam kendiliğinden başlamaz. Mediation ve başka reklam alanları ilk kapsamda değildir.

Supabase, AdMob ve Meta projeleri henüz hazır değildir; kurulum plana dahil edildi. Ayrıntılı aşamalar, veri çakışması, güvenlik kapsamı, kayıt aktarımı, fiziksel testler ve yayın koşulları `hesap-bulut-reklam-plani-20261116.md` içindedir. Bu kayıt bir uygulama planıdır; entegrasyonların kurulduğu veya test edildiği anlamına gelmez.


## 16 Kasım 2026 — Giriş ve hesapsız devam akışı

Kullanıcı profil ekranında başka bir giriş yöntemi bağlama seçeneğini kaldırmıştır. Başarılı sağlayıcı girişi, sunucu kullanıcı doğrulamasından sonra oyun tahtasına döner. Profil yeniden açıldığında açık oturum ve mevcut hesap bilgileri gösterilir. Hesaptan çıkış, oyun kaydını silmeden giriş seçeneklerine döner. Kullanıcı “Kapat” ile giriş yapmadan yerel oyuna devam edebilir; bunun için Supabase anonim hesabı oluşturulmaz. Önceki hesap bağlama arayüzü kararı bu açık düzeltmeyle değişmiştir.

Başarılı giriş sırasında “Oturum açık” hesap özeti bir ara sayfa olarak gösterilmez. Sağlayıcı onayı ve sunucu doğrulaması sürerken yalnız giriş yükleniyor durumu gösterilir; başarıda doğrudan oyun ana ekranına dönülür. Hesap özeti yalnız kullanıcı profili yeniden açtığında görünür.


## 16 Kasım 2026 — Şehir adları ve konseptlerinin onayı

Kullanıcı Türkçe ve İngilizce şehir adlarını ve konseptlerini kesinleştirdi; bundan sonraki çalışmalar için referans olarak kaydedilmesini istedi. Tek güncel eşleştirme tablosu [Masterland şehir isimleri ve konseptleri](sehir-isimleri-ve-konseptleri.md) belgesindedir. Rünyaka rün ve tılsım odaklıdır; önceki bahçecilik odağı tarihçedir. Yeraltı fiziksel olarak yeraltındadır. Karayonca çiftçilik ve hayvancılık temasını korur; suçluluk yalnız atmosferdir. İlk üç şehir sırası ve sabit kimlikler korunur; Minoc dördüncü sıra önerisidir. Diğer adayların kapsamı ve sırası kesinleşmemiştir. Kod, kanonik ad sözlüğü ve yerelleştirme dosyaları değiştirilmemiştir. Çakışma araştırması henüz yapılmamıştır.


## 16 Kasım 2026 — Erdi'nin telefonuna test düğmeli build

Kullanıcı ileri seviyeleri hızlı incelemek için kendi iPhone'una, TestFlight'a yüklenmeden mevcut kaynaklardan test düğmeli bir build kurulmasını istedi. Mevcut dört kontrol kullanılır: enerjiyi 100'e tamamlama, +10.000 altın, +100 elmas ve +1 seviye. Canlı backend ve hesap silme kapalıdır; test kredileri production'a yazılmaz. TestFlight kanal bayrağı yalnız mevcut satın alma kapatma ve Google test envanteri korumalarını kullanmak içindir; App Store Connect'e yükleme yapılmaz. Normal yerel test kaydı kullanılır; ayrı controlled-testflight kaydı silinmez. Bu talep, genel TestFlight dağıtımında test düğmelerinin açılması kararı değildir.

İmzalı Release build iPhone 13 Pro'ya uygulama kaldırılmadan kuruldu ve açıldı. Önceki yerel test kaydı seviye 8'de yüklendi; tahtası korundu. Altın/elmas artışı ve seviye 8'den 9'a geçiş telefonda gözlemlendi. Release simülatöründe testDebugLevelButtonAddsOneLevelPerPress ve testDebugWalletAndParchmentControls geçti; dört düğmenin görünümü incelendi. Telefonda son gözlem: seviye 9, enerji 110, altın 14.898, elmas 206. Kaynak oyun koduna yeni test mekanizması eklenmedi; build ortam bayrakları kullanıldı.

## 16 Kasım 2026 — Son ekonomi düzeltmeleri; sonraki uygulama turu

Kullanıcı mevcut giriş/şehir tasarım çalışması bırakılmadan aşağıdaki değişikliklerin sıraya alınmasını istedi. Bu bölüm önceki çelişen ekonomi kararlarının yerine geçer; henüz kodlandığı anlamına gelmez.

- Enerji bittiğinde reklam veya 3 elmas seçeneği sunulacaktır. “Yalnız reklam” yorumu geçersizdir. Verilecek enerji miktarı ayrıca ekonomi hesabıyla netleşecektir; önceki reklam +15 başlangıç değeri kendiliğinden değiştirilmez.
- Üretici cooldown beklemesi reklam veya elmasla aşılabilecektir. Kullanıcı üreticilerin çok erken beklemeye girerek oyunu kestiğini belirtti. Daha uzun kesintisiz üretim süresi hedeflenecektir; cooldown süresini uzatmakla kullanılabilir üretim serisini uzatmak aynı şey değildir. Kesin charge/süre/elmas değerleri sonraki turda netleştirilecektir.
- Şehir açılışı altın ve seviye ister. Altın/elmas gerçek parayla alınabilen kaynaklardır; canlı ödeme açılması ayrı StoreKit doğrulama aşamasıdır.
- Üreticinin zincirindeki ürün basamakları altınla satın alınmayacaktır. Oyuncu iki aynı ürünü birleştirerek yeni ürünü ilk kez keşfeder; her ilk keşif XP ve altın verir. Önceki basamak-slot satın alma modeli tarihçedir. Üreticinin kendisini açma maliyetiyle ürün basamağını açma maliyeti birbirinden ayrıdır; üretici açılışının kaldırılması istenmedi.
- Güç seçeneklerinin görünen adları 1x, 2x, 4x, 8x olacaktır. Önceki 3x/4x etiketleri yerine gerçek baz ürün eşdeğeri gösterilir; mevcut 1/2/4/8 enerji maliyetiyle tutarlıdır.
- Yeni şehir seviye eşikleri: city2=8, city3=15, city4=24, city5=33. Gold maliyetleri ekonomiyle yeniden hesaplanacaktır. Şehir adayları için dördüncü ve beşinci sıranın kesin ataması ayrıca doğrulanacaktır; onaylı isim listesi tek başına sıra kararı değildir.
- Tahtada 3–4 saniye etkileşimsizlik sonrası birleştirilebilir aynı ürün çiftinden birini diğerine sürüklemeyi anlatan hafif görsel ipucu gösterilecektir. Birden fazla çiftte, sipariş tamamlamaya katkı veren çiftler önceliklidir. Otomatik merge yapılmaz. Uygun çift yoksa kullanılabilir üreticiye üretim oku/metniyle dikkat çekilir. Kullanıcı hareketinde ipucu hemen durur; kapalı sayfa, arka plan, sürükleme ve hareketi azalt tercihi gözetilir. Kullanılamayan üreticiye yönlendirme yapılmaz.

## 17 Kasım 2026 — Giriş ve şehir görselleri uygulaması

Kullanıcının onaylı isimleri ilk üç şehir için TR/EN sözlüğüne uygulanmıştır. Kimlikler ve kayıt bağlantıları korunur. İlk üç şehir aynı tahta ölçülerine oturan ayrı tam ekran arka planları kullanır. Şehir seçimindeki sağ dar navigasyon yerine küçük şehir kartları; başarılar için ahşap pano üzerinde bağımsız kaydırılan iki sütunlu liste uygulanmıştır. Sonraki adaylar Yakında olarak gösterilir, geliştirme sırası atanmaz. Giriş alanı profilin başındadır; native Apple ve standart logolu Google/Facebook ortak ölçülüdür. Facebook ve silme kapıları kendiliğinden açılmamıştır. Ayrıntılı doğrulama `auth-city-refresh-20261117.md` içindedir. Sonraki ekonomi düzeltmeleri ayrıca sıradadır.

## 17 Kasım 2026 — Son onaylar ve gece durma noktası

Kullanıcı enerji reklamı ve 3 elmas paketinin ikisinin de +25 enerji vermesini onayladı. Demirdere 24, İpekyolu 33. seviye şehir sırası kesinleşti. Google test listesine yalnız erditaskin@gmail.com eklenmesi ve Facebook email izni ayrıca işlem anında onaylandı. Apple local oturumundan Google/Facebook testi için çıkış ayrıca onaylandı; hesap veya yerel ilerleme silinmedi. Kullanıcı daha sonra telefon kullanımının bırakılmasını ve mevcut inceleme bitince sabaha kadar durulmasını istedi. Son hata ve devam kapsamı `resume-20261117.md` içindedir. +25 sunucu dağıtım onayı alınmış olsa da durma isteğinden sonra dağıtım yapılmadı.


## 17 Kasım 2026 — İlk yayın sonrası satış ve ustalık tasarımı

Google ve Facebook girişleri kullanıcı tarafından fiziksel cihazda başarılı doğrulandı. Supabase izinli dönüş adresine masterland://auth/callback eklendi.

Kullanıcı ilk yayından hemen sonraki aşamada altın/elmas satışını istedi. iOS dijital para satışı Apple Pay yerine StoreKit uygulama içi satın alma ile ele alınacaktır; canlı satış henüz açılmayacaktır.

Şehir başına en az 10–15 ustalık ödülü hedeflenmektedir. Ustalık, sipariş teslimleriyle ilerleyen meslek/unvan kademeleri, ilerleme göstergeleri ve her unvana özgü profil rozetiyle sunulacaktır. UO unvanları ve WoW achievements yalnız esin kaynağıdır. Apprentice için Türkçe Çırak, İngilizce Apprentice istenir. Journeyman/Expert/Adept/Master/Grandmaster sırası, yerelleştirmeleri ve eşikleri tasarım çalışmasında netleştirilecektir; verilen beş sipariş örneği kesin denge değeri değildir. Üreticiye özel ve birden fazla üreticiyi kapsayan koşullar desteklenmesi istenen tasarım kapsamıdır. Şehir açılışı ustalık tamamlamasına yeniden bağlanmaz.

Şehir/başarı ekranının mevcut büyük kart ızgarası görsel açıdan yetersiz bulunmuştur. Yeni konseptte çok sayıda başarı için bilgi hiyerarşisi, etkileşim durumları, profil rozetleri ve uygulanabilir ölçüler birlikte hazırlanmalıdır. Onaylı 16 şehir adayı vardır; kullanıcı bu tur 10 şehirlik çalışma istemektedir. İlk beş sıra city1 Belenyaka, city2 Badınca, city3 Yalıkoru, city4 Demirdere, city5 İpekyolu olarak kesinleşmiştir; sonraki beş aday ve sıraları ayrıca onaylanacaktır.


## 17 Kasım 2026 — Ustalık teknik hazırlığı

Kullanıcı içerik ve tasarım başka ajanla çalışılırken teknik geliştirmeye devam edilmesini istedi. Yeni başarılı teslimlerden şehir/üretici kümesi/ürün adedi sayaçları kaydedilir. Karma sipariş bir mesleğe bir kez sayılır. Eski kayıtlardan bilinmeyen teslim geçmişi türetilmez. Mevcut achievements listesi isteğe bağlı çok koşullu teslim gereklilikleri ve meslek/kademe/rozet kimlikleriyle genişletilir. Kazanılmış profil rozetleri alınan başarı kayıtlarından türetilir. Yeni kademe/eşik/ödül değerleri ve UI onaylanmadan eklenmedi. Sözleşme docs/ustalik-teknik-sozlesmesi.md içindedir.


## 17 Kasım 2026 — Canlı hazırlığı devam turu

Kullanıcı diğer ajanla içerik çalışması sürerken canlıya hazırlık işlerine devam edilmesini istedi. Bulut kayıt için açık kayıt seçimi, otomatik kuyruk bağlantısı ve hesap değişimi koruması uygulandı. Reklamın sunucu tarafında atomik ödül tüketimi hazırlandı; canlı reklam yükleme ve gerçek hesap silme kapıları bu tur açılmadı. Cihaz kabulü henüz tamamlanmış sayılmaz. Güncel doğrulama ve bekleyenler docs/release-readiness-20261117.md içindedir.


## 17 Kasım 2026 — Kapalı dağıtım ve sağlayıcı yayın durumu

Kullanıcı +25 enerji ve tek seferlik doğrulanmış ödül RPC'sinin kapalı bayraklarla dağıtımını işlem anında onayladı. 005/006 migrationları transaction içinde uygulandı; güncel SSV function dağıtıldı. Google'ın konsol SSV testi yalnız imza doğrulayarak, ledger/ödeme kapalıyken başarıyla geçti. AdMob birimi 25 energy ve doğrulanan callback URL ile kaydedildi. Gerçek ödül ve hesap silme açılmadı.

Kullanıcı Google OAuth'u genel kullanıma açmayı ayrıca işlem anında onayladı; In production görüldü. Marka/logo doğrulaması ayrı bekliyor. Meta yayını Business verification ve kabul edilmeyen veri silme talimat URL'siyle engelli kaldı. Reddedilen taslak değişiklikler geri alındı. Güncel ayrıntılar release-readiness-20261117.md içindedir.


## 17 Kasım 2026 — Supabase yerine bağımsız VPS kararı

Kullanıcı, mevcut kodun main dalına commit/push ile kaydedilmesini ve uygulamanın yeni bir oturumda bağımsız Fastify/PostgreSQL altyapısına geçirilmesini istedi. Hedef dizinler `/Users/erdi/masterland/masterland-mobile`, `masterland-api` ve `masterland-web` olacaktır. Mevcut mobil Git geçmişi ve origin adı korunacaktır. API `api.masterland.app`, web `masterland.app` üzerinde çalışacaktır. Sunucu `root@142.93.88.194` adresidir. Soruders kaynakları yalnız referans olarak incelenecek; canlı Soruders projesi değiştirilmeyecektir. Supabase'ten kullanıcı veya veri aktarılmayacaktır. Yayından önce veritabanı sıfırlanabilir; yayın sonrası veri koruması zorunludur. Taşıma ve sunucu kurulumu bu checkpoint kapsamında yapılmadı; yeni oturuma devredildi.

Misafirlerin reklam izlerken giriş yapmaya zorlanmaması onaylandı. İstemcide isteğe bağlı anonim oturum hazırlığı eklendi; Supabase anonim giriş ayarı açılmadı. Yeni VPS mimarisinde bu davranış korunacak, Supabase bağımlılığı taşınmayacaktır. Canlı reklam ve hesap silme bayrakları kapalıdır. Son yerel çalışma 153 birim testinden ve TypeScript kontrolünden geçti. Misafir akışı cihazda doğrulanmış değildir. Önceki 007 üretici reklam migrationı ve tür ayrımlı SSV dağıtımı kapalı bayraklarla tamamlandı; bunlar yeni PostgreSQL uygulamasına davranış referansıdır.


## 17 Kasım 2026 — Masterland sunucusuna güvenli secret aktarımı ve kabul

Kullanıcı, yalnız Masterland’e ait Google/Facebook secret’ları, Apple özel anahtarı, yeni DB kimlikleri ve Masterland Slack webhook’unun142.93.88.194 VPS’indeki korumalı Masterland dizinlerine SSH ile aktarımını açıkça onayladı. Ek talebiyle Masaüstündeki mevcut özel anahtar klasörüne tarihli0600 izinli yedek arşiv alındı. Soruders secret’ları veya verileri bu kapsama dahil değildir.

API ve web aynı IP’de ayrı hostname/servis olarak çalışır. Cloudflare Free kullanılır; DNS değişikliklerini kullanıcı yaptı. Kullanıcı Google callback eklenmesini ve ayrıca Meta/AdMob panellerindeki Masterland callback güncellemelerini onayladı. Eski OAuth adresleri yeni fiziksel girişler doğrulanana kadar tutulur. Canlı reklam/gerçek ödeme/hesap silme kapıları bu kabul onaylarından kendiliğinden açılmaz.


## 17 Kasım 2026 — İki cihaz kabulünün ertelenmesi

Kullanıcı, aynı Facebook hesabıyla Mac simülatöründe yapılacak ikinci cihaz bulut kabulünü açıkça sonraya bıraktı. Telefon üzerinde üç sağlayıcı girişi ve ilk bulut kaydı doğrulanmış olsa da iki cihaz geri yükleme/çakışma testi tamamlanmış sayılmayacaktır. Canlı reklam, hesap silme ve gerçek ödeme kapıları kapalı kalır.


## 17 Kasım 2026 — Kullanıcının canlıya hazırlık sırası

Kullanıcı önceki yedi maddelik listenin sırasını 2, 1, 3, 4, 6, 5, 7 olarak değiştirdi ve sona web uygulamasını ekledi. Güncel çalışma sırası:

1. Reklam ödülleri: tamamlanma, iptal, geç callback ve tek ödeme kabulü.
2. Hesap silme ve Apple yetki iptali kabulü.
3. Google/Meta/AdMob sağlayıcı paneli ve yayın engelleri.
4. Sunucu dışında şifreli DB yedeği, geri yükleme ve veri saklama/temizlik politikası.
5. Backend doğrulamalı gerçek satın alma.
6. İki cihaz bulut geri yükleme ve çakışma kabulü.
7. Son Release ve TestFlight/App Store teslimi.
8. Web uygulamasındaki düzeltmeler; kapsam web incelemesinde netleştirilecektir.

Bu sıra önceki iki cihaz ertelemesini günceller: test artık altıncı adımdadır. Sıralama, kabul edilmemiş canlı ödül/silme/ödeme kapılarını doğrudan açma veya mevcut kullanıcı verisini silme onayı değildir.


## 17 Kasım 2026 — Şehirlerin görsel malzeme aileleri onayı

Kullanıcı arka plan, tahta dışında görünen çevre, üretici/ürün görselleri ve tabela/çerçeve malzemelerini şehir temasına göre birlikte tasarlamayı onayladı. İlk beş şehir için güncel sanat yönü ve ortak TR/EN istem şablonu [şehir görsel dili](sehir-gorsel-dili.md) belgesindedir. Belenyaka'da deniz detayı az olacak; bahçeler, canlı yeşil köy ve alçak taş duvarlar öne çıkacaktır. Açık meşe, başak oymaları ve az pirinç kullanılacaktır. Badınca boyalı ahşap/krem seramik/bakır; Yalıkoru deniz aşındırmış ahşap/halat/demir; Demirdere kesme taş/dövme demir/bakır perçin; İpekyolu ince işlenmiş ahşap/kumaş/pirinç ailesini kullanacaktır. Ortak yerleşim, kare hücreler, dokunma davranışı ve durum anlamları korunur. Belenyaka'nın beş ürün grubunun görsel aileleri de referans belgede kaydedildi. Gelecek şehirlerin sanat yönleri birlikte onaylandıkça aynı belgeye eklenecektir. Bu tur yalnız belge kaydıdır; görsel üretimi veya uygulama değişikliği yapılmadı.


## 17 Kasım 2026 — Canlı reklam ödülünün uçtan uca kabulü

Kullanıcı, canlı sunucu ödülünü çalışır hâle getirip telefonda uçtan uca doğrulamayı açıkça istedi ve telefonu bağlayacağını bildirdi. Önce reklam maddesi tamamen tamamlanacak; ardından mevcut sekiz adımlı sıraya devam edilecektir. Bu talep doğrultusunda VPS `ADMOB_SSV_ENABLED=true` yapıldı; değişiklikten önce root erişimli env yedeği alındı. Mobilde doğrulanmış ödül yolu açık bir build bayrağıyla production veya kontrollü TestFlight kabul kanalında çalışır. Kabul sırasında Masterland’in kendi AdMob birimleri Google’ın cihaz veya sürüm bazlı test modunda kullanılacaktır. SDK earned callback’i tek başına ödeme yapmayacaktır. Silme ve gerçek satın alma kapıları bu taleple açılmamıştır.


## 17 Kasım 2026 — Yerel test konteynerlerinin temizlenmesi

Kullanıcı Docker test konteynerlerinin temizlenmesini ayrıca istedi. Bu çalışma kapsamında oluşturulan yerel Masterland test konteynerleri ve onlara ait geçici DB birimleri, testleri bitince silinecektir. Başka projeler ve canlı VPS servisleri bu yerel test temizliğinin kapsamında değildir. Mevcut yerel Masterland API test konteyneri ve anonim test volume’u silindi.


## 17 Kasım 2026 — Hesap silme kabulü için açık onaylar

Kullanıcı yalnız yeni Masterland-Reward-Cancel-QA simülatöründe oluşturulan boş misafir hesabının canlı DB kayıtlarıyla kalıcı silinmesini açıkça onayladı; bu test tamamlandı. Ardından Apple testi öncesinde yalnız AsyncStorage manifest.json dosyasının özel uygulama ayarları içerebileceğini bilerek korumalı yerel yedeğe kopyalanmasını onayladı. Keychain veya oturum dosyası kopyası bu kapsama dahil değildir. Geri yükleme yalnız normal/kontrollü iki oyun kaydı ve bunların eşlemesiyle sınırlıdır.

Kullanıcı daha sonra Masterland’de Apple ile açılmış, bulut kaydı ve ödülü olmayan hesabın kalıcı silinmesini ve Masterland’in Apple giriş yetkisinin iptalini ayrıca onayladı. Yerel ilerlemenin de sıfırlanacağı, ardından normal/kontrollü oyun yedeklerinin geri yüklenip Facebook hesabına dönüleceği açıklandı ve kabul edildi. Bu onay Facebook veya Google hesabını silmeyi kapsamaz. Sonuçlar account-deletion-acceptance-20261117.md içindedir.

## 17 Kasım 2026 — Reklamlı ilk App Store yayınına öncelik

Kullanıcı Apple servis sorunu sürerken fiziksel Apple silme/revoke kabulünün beklemede tutulmasını, diğer yayın işlerine devam edilmesini istedi. Bu test tamamlandı sayılmaz; test hesabı ve yerel ilerleme silinmemiştir. Kullanıcı mevcut Cloudflare R2 alanı olduğunu belirtti, ancak offsite yedek kurulumunu daha sonra yapmaya karar verdi. VPS içindeki günlük yedek bağımsız afet yedeği yerine geçmez.

Kullanıcı ilk App Store yayınında gerçek para satışının kapalı kalmasını tekrar onayladı. Öncelik reklamlı ilk mağaza yayınıdır; backend doğrulamalı gerçek satın alma yayın sonrasına bırakılmıştır. Bu kapsam değişikliği, önceki sekiz adımlı sıradaki satın alma maddesinin ilk yayını engellemesini kaldırır. Hesap silme kabulü, sağlayıcı genel erişimi, gizlilik bilgileri ve Apple inceleme gerekleri tamamlanmış olarak varsayılmaz.

Kullanıcı Meta genel erişim doğrulamasını ilk yayının ön koşulu yapmamak için ilk sürümde Facebook giriş düğmesinin gizlenmesini açıkça onayladı. Apple/Google ve hesapsız oyun korunacaktır. Mevcut Facebook hesapları, verileri ve mevcut oturumları silinmeyecektir. Yeni yayın preset'i yalnız giriş seçeneğinin görünürlüğünü kapatır; önceki fiziksel kabul preset'leri ve mevcut Facebook hesabının silme için yeniden doğrulama yolu bu kararla kaldırılmaz. Facebook genel kullanıcı girişi Meta doğrulamasından sonra yeniden gösterilecektir.

## 17 Kasım 2026 — Yayın öncesinde ilk üç, ardından beş şehir görsel turu

Kullanıcı canlı atlas ağacını referans gösterip mevcut şehirler bölümünü ve butonları yetersiz bulduğunu tekrar belirtti. Önce görsel üretimi ve onayı, sonra onaylanan görüntülere piksel düzeyinde sadık refaktör istedi. Önce ilk üç şehir, ardından ilk beş şehir hedefi ele alınacak; bu çalışma sonrası production hazırlığına dönülecektir. İlk üç şehir Belenyaka, Badınca ve Yalıkoru olarak yorumlanmış ve bu yorum kullanıcıya üretim öncesi açıkça bildirilmiştir. İlk üç konsept paketi `city-refresh-v2-20261117.md` içinde kayıtlıdır; kullanıcı henüz bu yeni çizimleri onaylamamıştır. Önceki çevre/malzeme ailelerinin onayı korunur; yeni kompozisyon ve kontroller kendiliğinden kesin karar olmaz.

## 17 Kasım 2026 — Güncel şehir adları ve beş şehirlik ilk yayın hedefi

Kullanıcı birinci şehrin Türkçe adını Belenyaka, ikinci şehrin adını Badınca, beşinci şehrin adını İpekyolu olarak düzeltti ve bütün referansların bu adlarla güncellenmesini istedi. Güncel ilk beş sıra Belenyaka, Badınca, Yalıkoru, Demirdere ve İpekyolu'dur. Kanonik veri, mobil görünen adlar/testler, belgeler, atlaslar ve güncel görsel panolar bu adlara taşınacaktır. Kimlikler, oyuncu kayıtları, ürün/görev bağlantıları ve ekonomi değerleri bu ad değişikliğiyle değiştirilmez. İngilizce görünen adlar bu Türkçe ad düzeltmelerinden bağımsızdır.

Kullanıcı ilk canlı hedefin beş şehir olduğunu belirterek kalan Demirdere ve İpekyolu görsellerinin de üretilmesini istedi. İpekyolu konsepti yeni adına uygun ticaret yolu yerleşimi olarak yeniden çalışılacaktır; dokuma, kumaş ve ticaret ailesi korunur. Yeni çizimler ayrı görsel onaya tabidir. Beş şehrin konseptlerinin üretilmesi, beşinin oyun içeriği ve production kabulünün tamamlandığı anlamına gelmez.

## 17 Kasım 2026 — Beşli görsel yön onayı ve mevcut sürüm için yeni TestFlight

Kullanıcı son beşli görsel yönünü onayladı ve bu yönde uygulamaya devam edilmesini istedi. App Store production yayını beş harita hazırlandıktan sonra yapılacaktır. Bundan önce mevcut uygulamanın yeni bir TestFlight build'iyle tekrar yüklenmesini açıkça istedi. Bu TestFlight talebi yeni haritaların mevcut sürüme uygulanmış olduğu anlamına gelmez; yeni görsel refaktör mevcut sürümün beta tesliminden ayrıdır.

Yeni beta 0.2.0 (3) olarak hazırlanır: canlı Masterland VPS, doğrulanmış reklam akışı, test kredileri kapalı, gerçek para satışı kapalı, yeni giriş ekranında Facebook gizli, hesap silme arayüzü açık. 0.2.0 için AdMob uygulama düzeyinde test modu korunur. Kontrollü TestFlight kayıt alanı kullanılır; eski test kredili beta kaydı silinmez veya production bulutuna otomatik taşınmaz. Bu beta yüklemesi App Store production gönderimi veya yeni testçi daveti değildir.

## 17 Kasım 2026 — Belenyaka ekran onayı ve ortak hesap illüstrasyonu

Kullanıcı Apple/TestFlight işlemlerini şimdilik beklemeye alıp production öncesi ilk beş şehir hazırlığına öncelik verdi. Kodlamadan önce tüm ekranların Belenyaka temasıyla görsel referanslarının hazırlanmasını ve onaylanmasını istedi. Şehir değişiminde çerçeve, malzeme, yazı rengi ve buton arka planı şehir temasına uyacaktır; ortak etkileşimler ve durumların anlamı korunacaktır.

Hesap illüstrasyonunda tek kadın yerine bir kadın ve bir erkek sırt sırta duracaktır. Bu, bütün kullanıcılar için ortak bir illüstrasyondur. Cinsiyet seçimi yapılmayacak ve cinsiyet bilgisi toplanmayacaktır. Yeni sekiz ekran panosu henüz kullanıcı onayı bekleyen önerilerdir; önceki beş şehir görsel yön onayı bunları kendiliğinden onaylamaz.

## 18 Kasım 2026 — Şehir teması bileşen sözleşmesi ve görsel kabul kapısı

Kullanıcı son ekran çizimleriyle birlikte beş şehir panosunu uygulama yönü olarak kabul ederek ortak, bileşik ve prop üzerinden ayarlanabilen bir sistem istedi. Seçilen şehir; manzara, malzeme çerçevesi, tabela/raf/navigasyon yüzeyi, yazı rengi ve birincil buton renklerini belirleyecektir. Durum anlamları ve oyun davranışları ortak kalacaktır. Cinsiyet bilgisi toplanmaz; hesapta ortak sırt sırta kadın/erkek illüstrasyonu kullanılır.

Kullanıcı, Device Hub simülatör kanıtı ve onaylı referanslarla %100 piksel eşitliği olmadan işin tamamlandı olarak işaretlenmemesini açıkça istedi. Birim ve etkileşim testlerinin geçmesi görsel kabul yerine geçmez. Aynı cihaz ölçüsü ve renk profili, sabit durum ve yerel ayar ile sıfır farklı piksel kabulü aranacaktır. Yeni referanslar mevcut çıktılardan kendiliğinden üretilip onaylı ilan edilmeyecektir.

Onay panoları cihaz ölçüsünde olmadığından ve bazı örnek sayaç/depo çizimleri oyun kurallarıyla tutarsız olduğundan, cihaz ölçülü nihai referansa dönüşüm için kullanıcıya ayrı soru gönderilmiştir. Yanıt henüz gelmemiştir. Mimari ve bileşen çalışması ilerleyebilir; nihai görsel referans dondurma ve %100 kabul bu yanıt gelmeden yapılmaz. Apple/TestFlight ve production gönderimi beklemede kalır.

## 18 Kasım 2026 — Cihaz referanslarının hazırlanması ve Android devamlılığı

Kullanıcı, onay panolarının mevcut oyun kuralları korunarak cihaz ölçüsünde referanslara dönüştürülmesini açıkça onayladı. Bu hazırlık için önceki yanıt bekleme durumu kapanmıştır; hazırlanan görüntülerin simülatörle piksel eşitliği ayrıca doğrulanacaktır. Kullanıcı iOS dağıtımının önce yapılacağını, Android uygulamasının da ileride geleceğini belirtti. Ortak bileşen/tema/veri yapıları platformdan bağımsız tutulacak; güvenli alan, sistem sağlayıcı kontrolleri ve font ölçümü platform sınırında ele alınacaktır. iOS görsel kabulü Android kabulü sayılmaz.

## 18 Kasım 2026 — Görsel kabulün ve kesintisiz devam kapsamının teyidi

Kullanıcı, iOS simülatöründe ilgili şehrin onaylı tasarımına yüzde yüz uyum doğrulanmadan işin tamamlandı sayılmayacağını tekrar belirtti. Cihaz ölçüsüne uyarlama, onaylı sanat yönünü değiştirme yetkisi değildir. Kullanıcı, uygulama ve doğrulama işinin yeni bir devam komutu beklenmeden sürdürülmesini istedi. iOS dağıtımı önceliklidir; Android için ortak React Native bileşenleri, tema değerleri ve veri/eylem sınırları korunacaktır. Yalnız simülatör görüntüsü veya yüksek bir benzerlik yüzdesi bu kabulün yerine geçmez.


## 18 Kasım 2026 — İlan ürünlerinin yeşil vurgusu korunuyor

Kullanıcı, onay panosunda toplu vurgu görünmemesine rağmen mevcut ilan ürünlerinin yeşil vurgusunun korunmasını ve cihaz referansına eklenmesini açıkça istedi. Tam karşılanan ilanların açık yeşil, kısmi karşılanan gereksinimlerin koyu yeşil ayrımı korunur. Seçili eşya çerçevesi ayrı kalır. Ortak hafif glow ve hareket azaltma ayarı korunur. Daha önce yanıt beklenirken uygulanmış yalnız seçili eşya varsayımı bu kararla geçersizdir. Referans değişikliği özgün panoya bu açık kullanıcı eklemesi olarak kaydedilir; uygulama ekranı baseline yapılmaz.


## 18 Kasım 2026 — Özgün pano ve parça oranları yeniden vurgulandı

Kullanıcı, uygulamadaki tahta, pano ve üretici kutularının onaylı ilk Belenyaka görseline benzemediğini açıkça belirtti. 15.28–15.29 tarihli yedi yakın planı HUD, tabela/ilanlar, üretici rafı, tahta, alt menü ve şehir kartları için yeniden esas kaynak olarak gönderdi. Kullanıcı özgün referansın aynısını istiyor; uygulamadan türetilmiş hedefe yüksek benzerlik bunun yerine geçmez. Şehre göre malzeme ve renkler değiştirilebilir tema verisinden gelmelidir.

Oranları korumak için yan boşluk seçeneği önce kabul edilmiş, hemen ardından kullanıcı “referansta yanda boşluklar yoksa olmasın” diyerek bunu düzeltmiştir. Son istek yan boşluk eklenmemesi ve referansın aynısıdır. Yan boşluk kesin tasarım kararı olarak uygulanmaz. Farklı cihaz oranından kaynaklanan bir uyarlama yüzde yüz özdeşlik gibi sunulamaz. Özgün panoya görsel kabul hâlâ açıktır.


18 Kasım devamı: Kullanıcının tekrar gönderdiği özgün pano ve “ölçüler birebir aynı oranda” düzeltmesi bu görsel turda önceki kare hücre varsayımından önceliklidir. Belenyaka hücre aralığı kaynak panoda yaklaşık 79 × 75 piksel ölçülür. Son uygulama bu oranı tek fiziksel piksel adımıyla korur; 6 × 9 kapasite ve oyun kaydı değişmez. Bu, bütün ekranın piksel özdeşliği kabulü değildir. Yeni tahta hücresi ve çerçeve katmanları özgün onay panosundan kayıpsız kırpılır; kaynak SHA ve kesim koordinatları `mobile/assets/art/approved-board-v1/provenance.json` içinde saklanır.


## 18 Kasım 2026 — Son Belenyaka çizimi açıkça onaylandı

Kullanıcı, üst HUD'u küçültülüp yukarı alınmış, alt menüsü aşağıda ve tahtası uzatılmış son Belenyaka çizimini “tamam bro bu tasarım uygun buna koşalım” ve “aynısını istiyorum bro iphoneda” mesajlarıyla onayladı. Kanonik dosya `assets/references/approved-belenyaka-20261118/source.png` içindedir; SHA ve gerçek dosya ölçüsü manifestte korunur. Kaynak çizim 784 × 2007 pikseldir. Bu dosyanın onayı, henüz 1206 × 2622 iPhone çıktısıyla piksel eşitliği veya bütün uygulama kabulü değildir. Sonraki görsel üretimi bu dosyayı sessizce değiştiremez. Uygulama bu sabit kaynakla sürdürülür; doğrulanmamış yüzde yüz eşleşme ileri sürülmez.


## 18 Kasım 2026 — Son kesin düzeltme: mevcut atlas, 7×9 kare tahta, temiz başlangıç

Kullanıcı yeni eşya çizimleri istemediğini ve mevcut atlasın kullanılmasını açıkça söyledi. `Art.tsx` mevcut atlas eşlemelerine geri döndü; mevcut atlas PNG ve bounds dosyaları değiştirilmedi. Üretilmiş un torbası/ekmek/sürahi adayları uygulamaya alınmaz. Son onaylı Belenyaka çizimi kabuk ve yerleşim kaynağıdır; eşya piksellerini değiştirmek için yetki değildir.

Kullanıcı 7 sütun ve kare hücre istedi; sorulan seçeneklerden 7×9’u seçerek 9 satırı ve 63 hücreyi kesinleştirdi. Bu açık karar eski 6×9/54 kapasitesinden ve kaynak fotoğrafın 79:75 hücre oranından önceliklidir. Kurallar, hit testi, çizim ve kayıt doğrulaması aynı 7×9 sabitlerini kullanır.

Kullanıcı eski verilerin kaybolabileceğini, canlı Masterland hesapları dahil veri taşımaya zaman harcanmamasını ve lansmanda toplu sıfırlama yapılacağını açıkça belirtti. Eski 54 hücre kayıtlarını taşıma kodu eklenmez. Yeni yerel kayıt alanı normal v3, kontrollü v2 olur; eski import dosyaları aktif yükleme yolundan çıkarılır. Bu görsel çalışma kapsamında canlı DB şimdi sıfırlanmaz; toplu lansman sıfırlaması ayrı adımdır.

## 18 Kasım 2026 — Şeffaf kabuk ve değişken üretici sayısı

Kullanıcı, raf ile tahta arasındaki görüntü izlerini, alt menünün uyumsuzluğunu ve koleksiyondaki düz renk kesimlerini reddetti. Arka plana oturan şeffaf görsel malzemeler ve koleksiyon öğeleri arasında daha geniş aralık istedi. Kontrol delikleri taşıyan tam ekran katman ikincil sayfalarda kullanılmaz; temiz şehir manzarası kullanılır. Raf ve menü ayrı RGBA malzemelerdir; içerikleri gerçek bileşenlerle çizilir.

Kullanıcının bazı şehirlerde altı kutu olabileceği düzeltmesi üretici rafına uygulanır. Raf beş veya altı üreticiyi şehir verisinden alır; daha fazla üreticide yatay kaydırma korunur. Bu düzeltme 7×9 tahta kararını değiştirmez.

## 18 Kasım 2026 — Belenyaka üretici rafı ve alt menü

Belenyaka prototipinde beş yuvalı ahşap arka plan üretici kutularının arkasına, bölmesiz ahşap arka plan alt menüye yerleştirilir. Alt menüde ikon ve etiket grupları ortalanır, ikonların üstünde bir fiziksel piksel boşluk bırakılır ve menü iPhone’un alt köşeleri ve ana ekran göstergesi için kenarlardan içeri alınır.

## 18 Kasım 2026 — Belenyaka HTML prototipinin mobil uygulaması

Kullanıcı şeffaf ve boş yüzeylerle kurulan Belenyaka HTML prototipini onayladı ve mobil uygulamanın yalnız Belenyaka için bu tasarıma geçmesini istedi. Metinler, simgeler ve tahta içeriği oyun durumundan çizilir. İlan yüzeyi, yan köşeler sabit kalacak şekilde iki veya üç ilana ve çok ürünlü kartın genişliğine uyarlanır. Alt menü, kaynak çizimdeki konumunun 18 fiziksel piksel üstündedir. HTML’deki çerçeveye uyarlanan mobil tahta mevcut 7 × 9 kayıt düzenini kullanır.

## 18 Kasım 2026 — Belenyaka kenardan kenara arka plan ve 6 × 9 tahta

Köy arka planı iPhone ekranının iki kenarına kadar devam eder. Belenyaka tahtası dış çerçevenin önceki ölçü ve konumunu koruyarak altı sütun ve dokuz satıra geçer. Diğer şehirlerin oyun alanı bu düzeltmenin kapsamı dışındadır. Kullanıcı eski tahta kayıtlarının taşınmasını istemedi.

## 18 Kasım 2026 — Belenyaka zemin, ilan rayı ve tahta çizimi

Köy zemini ekranın dışına taşan boyutta hazırlanır ve merkezden kesilir. İlan rayı ekranın merkezine hizalanır. Alt menüde ikon ve etiket, kendi oyma yuvasının ortasına yerleşir. Tahta çerçevesinin dış köşeleri şeffaftır. Belenyaka’nın boş 6 × 9 ızgarası tek arka plan görseliyle çizilir; ürün, vurgu, hareket ve erişilebilir hücreler canlı kalır.

## 18 Kasım 2026 — Belenyaka bahçe sahnesi ve genişlik

Kullanıcı düz çim ve yatay tahta zemini reddetti. Belenyaka zemini, şehir temalarındaki gibi tahtayı iki yandan çevreleyen taş duvarlar, çiçekler ve köy eşyaları içeren kesintisiz bir bahçedir. Tahta, ilanlar ve üretici rafı referans uzayında 42 piksel genişletildi. Tahta 6 × 9 kaldı. Oyun ekranının altındaki dört test düğmesi arayüzden kaldırıldı.

## 18 Kasım 2026 — Belenyaka üretici temalı bahçe ve ayrı üst panel

Köy çevresinde elma ağacı ve meyve kasaları, saman ve başak demetleri, süt kapları ve mandıra ürünleri tahtanın iki yanında görünür. Üst bölümün zemini köy sahnesinden ayrılmış şeffaf PNG'dir. Tabela, ilanlar ve üretici rafı bu zeminin üzerinde ayrı katmanlar olarak durur. Tahta ve üst grup son turda 30 piksel, alt menü 36 piksel daha genişletildi.

## 18 Kasım 2026 — Belenyaka çok ürünlü ilanlar ve sabit köy zemini

Üst panel biraz büyütülür ve açık bal meşesi tonunda, daha belirgin kütük damarıyla hazırlanır. İlanlarda ürün simgeleri, adetler ve ödül yazıları küçültülür. Ödül alanı ürünlerden ayrılır ve iki veya üç farklı ürün isteyen ilanlar tam kart halinde gösterilebilir. Seviye yazısı korunur, enerji, altın ve elmas değerleri küçültülür. Tümü dahil Belenyaka içinde açılan sayfalar aynı köy arka planını kullanır.

## 18 Kasım 2026 — Belenyaka şehir standardı onaylandı

Kullanıcı açık damarlı üst paneli, kenardan kenara çiftlik sahnesini, kompakt çok ürünlü ilanları, 6 × 9 tahtayı ve sabit şehir arka planını şehir ekranlarının referansı olarak onayladı. Sonraki şehir, kendi referans dosyası geldikten sonra ayrı tam ekran arka plan ve boş şeffaf bölüm varlıklarıyla hazırlanır. İlgili şehir iPhone simülatöründe açılarak değerlendirilir. Kabul maddeleri [şehir ekranı standardında](sehir-ekrani-standardi.md) yer alır.

## 18 Kasım 2026 — Badınca şehir standardına geçti

Badınca’nın referansındaki pembe tenteli pastane sokağı, krem seramik ve bakır tonlu boş yüzeyler ile altı sütun ve dokuz satırlı tahta ortak düzen içinde uygulandı. Üretici rafı kanonik dört Badınca zincirini gösterir. Referanstaki şekerleme kutusu bir içerik onayı olarak kullanılmaz. Yerel simülatör testi, Badınca’yı aktif şehir yapan geçici kayıtla çalışır.

## 18 Kasım 2026 — Badınca Şekerleme Tezgâhı ve ilan oranları

Kullanıcı Badınca’da beş üretici istedi. Referanstaki Şekerleme Tezgâhı, seviye 12 ve 800 altınla açılan beşinci üreticidir. Yedi basamaklı şekerleme zinciri mevcut üretim ve birleşme kurallarını kullanır. İlan kartlarının genişliği bir, iki ve üç ürün için sırasıyla 1×, 1,25× ve 1,5× olur. Yatay kaydırma sürer. Belenyaka ve Badınca tahta ürünleri görünür ikon sınırlarıyla yatay ve dikey ortalanır. Boyut, hücrenin kısa kenarı üzerinden belirlenir ve hazır ilan animasyonu için pay bırakılır.

## 18 Kasım 2026 — İlk temasta sürükleme ve tahta genişliği

Kullanıcı, ürünün önceden seçilmeden sürüklenebilmesini istedi. Aynı ürünler birleşir, farklı ürünün üzerine bırakılan ürün kaynağına döner. Boş hücreye taşıma korunur. Belenyaka ve Badınca tahtasının yatay sınırları üst ilan paneliyle eşleşir. Tahtanın yüksekliği ve dikey konumu korunur.

## 19 Kasım 2026 — Sürükleme önizlemesi ve tahta yüksekliği

Belenyaka ve Badınca’da ürün, sürükleme eşiği geçildiğinde kaynak slottan kalkar ve ayrı önizleme olarak dokunuşu izler. Tek dokunma akışı seçim, taşıma ve birleşmeyi yönetir. Geçersiz bırakmada önizleme kaynağa döner. Alt menü güvenli alan içinde aşağı alındı. Tahta aşağı doğru uzatıldı ve tahta ile alt menü arasındaki boşluk üst panelle arasındaki boşluğa eşitlendi.

## 19 Kasım 2026 — Sürükleme sırasında kaynak slot efekti

Ürün sürüklenmeye başlayınca kaynak hücredeki seçim ve ilan vurguları gizlenir. Geçersiz bırakmada ürünün dönüşü tamamlanınca geçerli vurgular yeniden görünür. Diğer hücrelerin vurguları sürükleme boyunca görünür kalır.

## 19 Kasım 2026 — Yalıkoru simülatör önizlemesi

Belenyaka ve Badınca’da ortak 6 × 9 tahta, orantılı ilan genişlikleri, taşan başlıkların küçülmesi ve sürükleme vurguları doğrulanır. Yalıkoru bu düzeni liman sahnesi, halatlı ahşap yüzeyler, turkuaz alt menü vurgusu ve referanstaki beş üreticiyle kullanır. Balık, kereste, halat, ağ, sandal ve yelken bezi simülatörde geçici oturumda denenebilir. Kalıcı Yalıkoru erişim kuralı mevcut önizleme durumunu korur.

## 19 Kasım 2026 — Hazır ilanlar ve ortak birleştirme ipucu

Teslim edilebilir ilanlar listenin önüne taşınır ve yeşil yüzeyle işaretlenir. İlan rayı yeni bir teslim seçeneği oluştuğunda ilk karta döner. Teslime hazır ilanda istenen her türün tahtadaki bütün örnekleri neon yeşil görünür. Sadece tamamlanmamış bir ilanın karşılanmış ihtiyacını sağlayan türler koyu yeşil görünür. İki durum çakışırsa hazır vurgu önceliklidir.

Tahta, her üç şehirde aynı seçim, taşıma, birleşme ve bekleme ipucu akışını kullanır. Yakın birleştirilebilir çift 2,8 saniye sonra gösterilir. Azaltılmış hareket ayarında ipucu iki sabit çerçeveyle verilir. Yalıkoru rafı yatayda simetrik yerleşir; üretici kartlarının enerji ve bekleme göstergeleri daha büyük, ayrı bir alt bant kullanır.

## 19 Kasım 2026 — Ortak şehir yerleşimi ve Başarılar

Şehir kartları boşlukla ayrılır. Üretici rafındaki büyük ve ortalı yerleşim Belenyaka, Badınca ve Yalıkoru'da ortaktır. Alt menü öğeleri beş eşit, ortalı yuvaya yerleşir. Cüzdanda elmasın sağındaki Başarılar düğmesi açık şehrin kazanım sayısını ve listesini açar. Şehre özel mevcut başarılar korunur ve her şehir aynı yedi teslim basamağını kullanır. Eşik ve ödül verisi tek yapıdan okunur; teslimler şehirler arasında birikmez.

Kullanıcı Yalıkoru alt menüsünü görsel referans olarak seçti. Belenyaka ve Badınca menüleri aynı yuva ölçülerini kendi dokulu çerçeveleri ve renkleriyle uygular.

## 19 Kasım 2026 — Atlas yerelleştirmesi ve kompakt üretici bandı

Başarı adları atlasın TR ve EN rozet sözlüğüne eşitlendi. Şehir ve üretim ekranları iki dilde aynı ortak metin ve kart kurallarını kullanır. Üretici enerji, kilit ve süre bandı, portrenin daha fazla bölümünü göstermek için daraltıldı ve alt kenara sabitlendi. Yeni şehir kabulünde iki dil ile bant ölçüsünün kontrolü zorunludur.

## 19 Kasım 2026 — Mesleğe bağlı şehir unvanları

Atlasın meslek ve üretici grupları temel alınır. Belenyaka Çiftçi ve Fırıncı, Badınca Pastacı ve Şekerlemeci, Yalıkoru Balıkçı, Marangoz ve Gemi Yapımcısı olarak ilerler. Yedi seviyenin her birinde şehirdeki bütün meslekler ilgili teslim eşiğini karşıladığında birleşik unvan açılır. Belenyaka için atlasın ilk beş şehir verisinde yerel birleşik ad bulunmadığından Köy Zanaatkârı adı kullanılır. Badınca Şef ve Yalıkoru Denizci adlarını kullanır. Atlasın şehirler arası Şef kombinasyonu yerine, bu şehir ödüllerinde kullanıcının yerel meslek kuralı uygulanır. Aynı teslim her ilgili mesleğe bir kez yazılır. Birleşik ve tekil ödüller aynı mekanizmadan bir kez alınır. Önceki genel basamakların alınmış ödül kimlikleri eski kayıtların okunabilmesi için saklanır.

## 19 Kasım 2026 — Ortak market, hesap ve kayıt karşılaştırması

Girişsiz hesap ekranı Apple, Google ve Facebook seçeneklerini aynı düzende gösterir. Hesap açıldığında isim, e-posta, yöntem ve oturumu kapatma ayarların üstünde yer alır. İlerleme kalıcı işaretlerle karşılaştırılır. Harcanabilir bakiyeler ve tahta yerleşimi tek başına kaydı daha ileride yapmaz. Daha ilerideki bulut kaydı bütün şehirlerle birlikte cihaza alınır. Yerel veya birbirinden farklı ilerlemeler için onay gerekir. Şimdi değil seçeneği mevcut kayıtları korur ve o hesap oturumunda aynı karşılaştırmayı yeniden açmaz.

## 19 Kasım 2026 — Demirdere ve İpekyolu oynanabilir önizlemeleri

İki şehir, kullanıcının referansındaki beş üretici ve tema malzemeleriyle ortak şehir standardına bağlandı. İlk oynanabilir üretim zincirleri ile ürünler simülatör oturumunda etkin, normal oyunun yayın kilidi mevcut durumda kaldı. Yerel önizlemede iki şehrin tahtaları ayrı tutulur ve Şehirler listesinden geçiş yapılabilir. Meslekler ve birleşik unvanlar ortak veri üzerinden yönetilir.

## 19 Kasım 2026 — Üç şehrin tam Atlas zincirleri

Yalıkoru, Demirdere ve İpekyolu'ndaki kısa örnek zincirler Atlas Ağacı'nın 15 üretici ve 113 ürünlük tam sırasına taşındı. Eşleşen eski kimlikler korunur. TR/EN adları, görseller ve her birleştirme geçişi ortak katalogdan doğrulanır. Atlas ile Badınca Şekerleme Tezgâhı ve birleşik unvan koşulları arasındaki farklar şehir standardında kayıtlıdır.

## 19 Kasım 2026 — Şehir standardında yerel reklam

Onaylı Google test reklamı beş şehrin yerel standart ekranlarında oturumdan bağımsız çalışır. Enerji ve bekleyen üretici için aynı reklam servisi kullanılır. Hazır üreticiye tekrar reklam gösterilmez. Yerel iOS test komutu reklamı etkinleştirir; yayın bayrakları mevcut durumunu korur.

### 19 Kasım 2026 — Hesap kapatma ve cihaz kaydı

Hesap silme işlemi Masterland hesabını deaktif eder ve hesabın oturum, sağlayıcı eşlemesi, cihaz ve ilerleme verilerini kaldırır. Apple, Google ve Facebook yetkileri sağlayıcı tarafında korunur. Aynı sağlayıcıyla yeniden giriş yeni bir Masterland hesabı açar. Veritabanında normalleştirilmiş e-posta silinme işaretiyle birlikte benzersiz tutulur. Misafir ve kayıtlı Masterland hesaplarında kurulum UUID'si, işletim sistemi ve son görülme zamanı tutulur.

Geçerli Masterland oturumuyla açılan silme ekranında uyarı ve tek kalıcı silme eylemi kalır. Sağlayıcıyla yeniden giriş ve ek onay kutusu kaldırılır.

Apple hesabı için App Store gerekliliği uygulanır. Kalıcı silme düğmesi Apple'ın uygulamaya verdiği belirteci iptal etmek için gerektiğinde Apple doğrulamasını açar. Masterland silmesi başarılı Apple iptalinden sonra tamamlanır. Google, Facebook ve misafir hesapları ek sağlayıcı adımı olmadan silinir.

## 19 Kasım 2026 — Şehir bazlı görev zorluğu

Geri bildirim Belenyaka'daki 6. hesap seviyesine aittir. Hesap seviyesi şehir erişimini belirler. Görev zorluğu her şehirde ayrı hesaplanır. İki tanıtım veya tekrar görevi teslimi bir aşama ilerletir. Belenyaka'da hesap seviyesi 6 ve üstü için görev aşaması en az 5'tir. Diğer şehirler ilk girişte aşama 1'den başlar. Mevcut şehir erişim kuralları ve kayıt şeması korunur.

Görev havuzunda aşama 1–4 için ürün basamağı 1, 5–8 için basamak 2, 9–13 için basamak 3, 14–20 için basamak 4, 21–30 için basamak 5, 31–45 için basamak 6, sonrasında basamak 7 ağırlıklıdır. Aşama 5–8 arasında bir görev grubunda en fazla tek basamak 1 ürünü istenir. Aşama 9'dan itibaren tekrar görevlerinde basamak 1 yer almaz. Şehir tanıtım görevleri kendi içeriğini korur. Görevler yalnızca sahip olunan üreticilerin zincirlerini kullanır.

Hazır görevler önde kalır. Kalanlar karşılanan adetlerin toplam istenen adede oranına göre sıralanır. Henüz tamamlanmamış görevde adedi karşılanan kalem kartta ve tahtada koyu yeşil görünür. Tahtada hazır görevin açık yeşili önceliklidir. Birleştirme ipucu yeşil vurgulu görev ürünlerini kullanmaz.

Yeni oyuncu 10 elmasla başlar. Mevcut oyuncuların bakiyesi korunur. Enerji ekranında ödüllü reklam ve mevcut 3 elmas karşılığı 25 enerji seçeneği birlikte sunulur. Üretici bekleme ekranı reklam ve elmasla hazırlama seçeneklerini ortak akıştan sunar.

## 21 Kasım 2026 — İlk deneyim ve oyun içi sunum

Yeni kayıt 100 enerji ve 25 elmasla başlar. Mevcut bakiyelere başlangıç hediyesi eklenmez. Yeni kayıt ilk kez sıfır enerjiye indiğinde +100 enerji hediyesi açılır. Alınmamış hediye kayıtta bekler. Hediye şehir başına tekrarlanmaz.

İlk açılış öğreticisi gerçek Belenyaka tahtasında üretim, eşleştirme, sipariş teslimi ve enerji seçenekleriyle ilerler. Öğretici geçilebilir. Hesap bağlama isteğe bağlıdır. TR ve EN oyun içi ekranlar bu sürümün kapsamındadır. App Store görselleri ve tanıtım videosu ayrı bir iştir.

Üretici detayında satın alma ve bekleme aksiyonları ilk görünür alanda yer alır. Hazır sipariş kartının tamamı teslim eder. Eksik siparişte ürün ikonuna dokunmak o ürünün tarifini açar. İlk aşamalarda iki ürünlü tekrar siparişleri üç ürünlülere göre önceliklidir. Aşama 9'dan sonra en fazla bir üç ürünlü tekrar siparişi bulunabilir. Aşama 21'den itibaren üç ürünlü sipariş için ayrılan yuva her yenilemede uygundur.

Başarılar ödülü hazır, devam eden ve alınmış gruplarıyla sıralanır. Altın artışı ve azalışı kısa sayım ve sesle bildirilir. Enerji sayacı bir sonraki pasif enerjiye kalan süreyi gösterir. İlk 100 üzeri enerji deneyiminde üreticiye basılı tutma ve güç seçimi anlatılır. Seviye kutlaması mevcut ödül miktarlarını sunar.

Bu değişiklikler incelenen 1.0 (4) paketinden ayrı tutulur. Facebook ve reklam tercih formunun dağıtılan sürümdeki kabulü fiziksel cihazda doğrulanır.

Belenyaka Hesap ayarlarından öğretici tekrar açılabilir. Tekrar açma mevcut tahtayı, bakiyeleri ve ilerlemeyi korur. Üretim sesi yaklaşık 50 ms sürer. Altın değişimleri ile başarı ve seviye kutlamaları ayrı ses kullanır. Oyun ses ayarı ve iPhone sessiz modu bütün seslere uygulanır.

Hesap ayarlarından tekrar açılan öğretici, geçici Belenyaka tahtasında üretim, iki hücre arasında sürükleme ve hazır siparişi teslim etme adımlarını baştan gösterir. Bitirme veya geçme, gerçek kayda döndürür. Alıştırma ayrı ödül, satın alma veya bulut kaydı oluşturmaz. Rehber karakteri karşılama ve kısa yönlendirmelerde görünür. Öğretici ve kutlama kartları ortak modal yüzeyini ve Hareketi Azalt desteğini kullanır.

Tam ekran ödül kutlamalarında Belenyaka rehberi ve zanaatkâr, kartın üstünde sırt sırta görünür. Havai fişekler ödül metni ve düğmesinin üstündeki karanlık alanda kısa bir kez oynar. Hareketi Azalt açıkken karakterler sabit görünür. Keşif bildirimi mevcut kompakt düzenini kullanır.

## 21 Kasım 2026 — Market enerji takası ve elmas paketleri

Enerji takasının ilk dört günlük işlemi 5 elmasa 25 enerji verir. Dördüncü işlemden sonra günün sonuna kadar 20 elmasa 100 enerji alınabilir. Gün sınırı reklam ödülleriyle aynı UTC takvimini kullanır. Sayaç şehirlerden bağımsız oyuncu kaydındadır ve bulut kaydı sözleşmesi tarafından doğrulanır. Çevrimdışı cihazlar arası eşzamanlı kotayı sunucu henüz uygulamaz.

Marketin Enerji Al ve Elmas Al sekmeleri ayrıdır. Elmas paketlerinin Türkiye mağazasındaki manuel fiyat hedefleri 100, 250, 600 ve 1500 elmas için sırasıyla 100, 200, 500 ve 1200 TL'dir. Türkiye dışındaki tüm uygun mağazalar için aynı paketlerin USD baz fiyat hedefleri 2, 4, 10 ve 24 USD'dir. Connect'te USD tabanından otomatik yerelleştirilen bölge fiyatları kullanılır ve yalnız Türkiye fiyatları manuel seçilir. Yayın hedefi Türkiye ve satışa uygun tüm diğer bölgeleri kapsar. Uygulama dili fiyatlandırmayı veya satış bölgesini belirlemez. Satış ekranında Apple'ın mağaza bölgesinden gelen fiyat kullanılmalıdır. Yerel Xcode test paketleri gerçek para çekmez. Canlı satış, App Store Connect yapılandırması ve sunucuda Apple işleminin bir kez doğrulanıp kredilendirilmesi beklenirken kapalıdır.

App Store Connect kontrolünde Paid Apps Agreement durumu New idi. Apple, sözleşme öncesi yasal hesap bilgilerinin güncellenmesini istiyor. AB dağıtımı için DSA tacir durumu da eksik.

### Ücretli satın alma için hesap ve işlem geçmişi

Gerçek parayla elmas almak için kayıtlı Masterland hesabı gerekir. Misafir oyunu ve paketleri inceleyebilir. Misafir paket seçerse mevcut giriş akışı kullanılır, ilerleme eşitlemesi tamamlanır ve seçilen paket tekrar gösterilir. Satın alma ancak kullanıcının yeni dokunuşuyla başlatılır. Elmasla enerji takası için ayrıca kayıtlı hesap şartı uygulanmaz. Güvenilir günlük kota, misafir oturumu dahil aynı sunucu işleminde hesaplanır.

Kayıtlı Hesap ekranında Satın Almalarım bulunur. Geçmiş, sunucunun doğrulanmış Apple işlemlerinden gelir ve ilgili Masterland hesabıyla sınırlıdır. Tarih, paket, yüklenen elmas, işlem durumu ve varsa Apple fiyat bilgisi gösterilir. Bitmemiş işlemleri kontrol etme eylemi yeniden kredi oluşturmaz. Kredi, satın alma sırasında bağlanan hesaba teslim edilir. Hesap değişikliği ve yeniden kurulum bu bağı korur. Satın alınmış elmasın süresi dolmaz. Sandbox geçmişi ve bakiyesi canlı ortamdan ayrıdır.

#### Satın alma yayın kapısı

Ücretli elmas satışı ayrı bir özelliktir. Mobilde `EXPO_PUBLIC_APP_STORE_PURCHASES_ENABLED` ve API'de `APP_STORE_PURCHASE_SETTLEMENT_ENABLED` varsayılan kapalıdır. Kontrollü TestFlight derlemesi ayrı test API'sinde Apple Sandbox ortamını kullanır. Mağaza derlemesi canlı API'de Apple Production ortamını kullanır. Apple iş ayarları bu geliştirmeden ayrı tamamlanır. Ödeme ekranı StoreKit'in mağazaya göre verdiği fiyatı gösterir.

### Belenyaka başlangıcının hızlandırılması ve şehir üretim ustalığı

Belenyaka'nın ilk sekiz seviyesinde sipariş XP'si üretim maliyetine göre yükselir ve üreticiler parti bitiminde beklemeden devam eder. Dokuzuncu seviyeden itibaren normal tempo geçerlidir. İlk ürün keşfi bir kez bir elmas verir. Üretim ustalığı şehir bazında mevcut sipariş teslimatlarından ilerler. Kademe 1–3, 4–6 ve 7–9 üretim güçlerini sırayla 2×, 4× ve 8× olarak açar. Normal ilan havuzunda eksik kademe bulunmazsa ustalık ilanı bu kademeyi sunar. Ustalık ilgili şehrin 100 üzeri enerji şartını kaldırır. Ürün keşfi ve üretim başına enerji maliyeti geçerlidir.

İlerleme sıfırlaması için sunucunun yayınladığı nesil doğrulanır. İstemci daha yeni nesle ilk bağlantıda yerel ilerlemeyi yalnız bir kez siler ve eski neslin bulut yazımı kabul edilmez. Canlı kullanıcı ve ilerleme sıfırlaması, sıfırlama protokolünü destekleyen istemciyle birlikte yapılacak bir yayın işlemidir.

### Sipariş çeşitliliği ve şehir açılışları

Kısa siparişler ana görevlerin yerini almaz. Belenyaka'nın ilk seviyesindeki tek kademeli üretim siparişi altın verir, seviye geçişini ilk birleştirme teslimatı sağlar. Dördüncü seviyeden itibaren tek başına birinci kademe isteyen kart gösterilmez. Her şehirde ilerledikçe farklı ürünlerden oluşan iki, üç ve dört ürünlü siparişler gösterilebilir. Aynı ürün seti aynı anda iki kez görünmez. Uygun üreticisi henüz açılmamış bir sipariş görünür ve ilgili üretici detayına götürür. Teslim edilen siparişin yerine yenisi gelir. Oyuncunun diğer aktif siparişleri korunur. Seviye 9 için reklamsız ve beklemesiz ilerleme zorunlu kabul ölçütü değildir.

Badınca seviye 8 ve 4.000 altın, Yalıkoru seviye 15 ve 10.500 altın, Demirdere seviye 24 ve 19.000 altın, İpekyolu seviye 33 ve 30.000 altın ister. Seviye yeterliyken eksik altın gösterilir. Koşullar sağlanınca oyun şehri açıp gitmeyi önerir. Oyuncu kabul ettiğinde altın bir kez harcanır ve şehir keşfi kutlanır. Tahta üzerindeki başarı düğmesi aktif şehre aittir. Üst kaynak çubuğundaki seviye rozeti Hesap ekranını açar. Seviye ilerlemesi Hesap ekranının üst kısmındadır.

### 23 Kasım 2026 — Üst bar, kart aralıkları ve sipariş seçimi

Üst bardaki bilgi simgesi elmas göstergesiyle aynı dikey merkezde durur. Hesap simgesinde rehber ve zanaatkâr yeşil arka planın üstünden taşar. Seviye rozeti okunur kalır. Şehir kartlarının iç boşluğu ve eylem çevresindeki boşluk ile başarı kartları arasındaki mesafe artırılır.

Yeni siparişlerde, mevcut görevlerde daha az kullanılan ürünlere öncelik verilir. Mevcut aktif siparişler, üretici erişimi ve kademe sınırları korunur. Ürün havuzu dar olduğunda bazı ürünler birden fazla görevde yer alabilir.

Üst barda profil görseli ve seviye rozeti birlikte yüzde 20 büyütülür. Enerji, altın ve elmas göstergeleri grup olarak sağa hizalanır. Bilgi simgesi, elmas göstergesinin hemen sağında aynı dikey merkezde durur. Başarılar düğmesinin görseli alt kenardan kısaltılır ve dokunma alanı korunur.

Profilde karakterler daha büyük görünür. Portre alt kenarı profil madalyonunun eğrisine oturur ve seviye rozeti sağ altta kalır.

### 23 Kasım 2026 — Gizli şehir seviyesi ve sipariş ekonomisi

Genel seviye ve mevcut altın bedelleri şehir erişimini belirler. Her şehir, kendi teslimat XP'siyle ilerleyen görünmez bir seviyeye sahiptir. Bir sonraki şehir açıldığında çıkılan şehir için hedef gizli seviye 4–5'tir. Yeni şehir gizli seviye 1'den başlar. Eski kayıtlarda şehir XP'si ilk yeni teslimata kadar yerel teslimat sayaçlarından türetilir.

Belenyaka'da ilk birleştirme siparişinden önce en çok iki adet tek başak siparişi teslim edilebilir. Bunlar XP vermez. İlk birleştirme teslimatı seviye 2'yi ve ikinci üreticiye giden açılışı sağlar. Sonraki şehirlerde ilk siparişler kademe 2 içerebilir. Yerel seviye yükseldikçe kademe tabanı artar, ikili siparişler ağırlıkta kalır. Daha yüksek kademeli bir teslimat, havuzdan emekli olmuş alt kademelerdeki ustalık açığını kapatabilir.

Aktif siparişlerin ürünleri, adetleri ve ödülleri şehirden ayrılınca veya başka bir sipariş teslim edilince korunur. Yalnızca yeni kartlar o şehrin güncel kademesine uyar. Tekrarlanan siparişlerde altın, ürünün birleşim maliyeti ve bir sonraki şehrin açılış bedeli birlikte kullanılarak hesaplanır. Bu oranlara göre gerçek oyuncu temposu TestFlight'ta gözlemlenecektir.

## 25 Kasım 2026 · Mağaza ve tanıtım dili

iOS oyununda kayıtlı dil tercihi önceliklidir. Tercih yoksa Türkiye App Store bölgesinde Türkçe, diğer bölgelerde İngilizce açılır. StoreKit bölge bilgisi sunamazsa cihaz bölgesi kullanılır. Mağaza ekran görüntüleri beş şehrin Türkçe ve İngilizce oyun içi görünümünü ayrı ayrı gösterir. Türkiye'ye yönelik tanıtım kreatifleri Türkçe, diğer pazarlara yönelik kreatifler İngilizce hazırlanır.

## 26 Kasım 2026 · Belenyaka sipariş matrisi

Belenyaka’nın normal siparişleri, uygulama çalışma kitabındaki 10 City Level eşiğini ve zorluk hedeflerini kullanır. Şehir XP’si ve son sekiz teslimat her şehir kaydında ayrı tutulur. Belenyaka’da yeni normal siparişler yalnız açık üreticilerin geçerli kademelerinden gelir. Tek başak yalnız en fazla iki sıfır XP’li ısınma kartında istenir. Build 11’den kalan tek T1 tekrar kartları kaldırılır. Diğer aktif ve sabit kartlar korunur.

Aktif kartlar ürün setiyle, teslimat geçmişi ürün ve adet imzasıyla karşılaştırılır. Havuz daraldığında geçmiş penceresi ve ürün sayısı esneyebilir. Üretici ve kademe koşulları korunur. Badınca, Global Level 8 ve 4.000 altınla açılır. Belenyaka’nın tamamlanması gerekmez.

### 26 Kasım 2026 · Belenyaka üretici kapıları

Belenyaka’da City XP eşikleri korunur. Bir, iki, üç, dört ve beş açık üretici sırasıyla en fazla City Level 3, 5, 7, 9 ve 10’a izin verir. Kapıda kazanılan City XP kayıtta birikir. Global Level ve altın bedelleri üretici açma koşulu olarak kalır.

Global Level koşulunu karşılayan sıradaki kapalı üreticiye açılış siparişi gösterilir. Bir önceki üreticinin açılış siparişi satın alma sonrasında teslimata açık kalabilir. Normal siparişler her üreticiden yalnız bir farklı ürün içerir. Üreticiler açılış sırasına göre kademelenir ve üçüncü kutuda ilk zincir T4’ten başlar. Üretici tabanı şehir bandının üstüne çıktığında o zincirde üst sınır tabana yükseltilir. Yeni kurala uymayan aktif tekrar kartları yeniden oluşturulur. Sabit başlangıç siparişlerinin ve normal ödül formüllerinin değerleri korunur.

## 28 Kasım 2026 · Karbasan, Şekerpınar ve bildirim tetikleri

Karbasan, kar ve Noel temalı yeni başlangıç şehri olacak. Belenyaka ayrı şehir olarak kalacak. Şehir sırası, açılış eşikleri ve mevcut kayıt geçişi üretim tasarımıyla birlikte netleştirilecek. Badınca’nın Türkçe görünen adı Şekerpınar olarak değişir. Şehir kimliği ve İngilizce adı Baker’s Market korunur.

Oyuncuya enerji doğal dolumla yeniden 100’e ulaştığında, üretici beklemesi bittiğinde ve uygulamayı 48 saat açmadığında bildirim gönderilecek. Üretici bildirimi kutunun tekrar üretime hazır olmasını ifade eder.

Karbasan’ın ilk üreticisi Kardan Adam olur. Zincir yedi ürün içerir. Baş, gövde, havuç, kömür ve dal parçaları zincirde görünür. Diğer üretici zincirleri 7–12 ürün içerir.

Karbasan’ın İngilizce adı Frostpine olarak onaylandı. Mevcut şehirlerin görünen adları Yeşildere (Meadowbrook), Mavikoy (Timberbay), Demirocak (Ironforge), Yıldızkapı (Stargate) ve Tılsımada (Charmisle) olarak güncellendi. Konseptler ve mevcut şehir kimlikleri korunur. Ayrıntılar [şehir isimleri ve konseptleri](sehir-isimleri-ve-konseptleri.md) belgesinde yer alır.

### 28 Kasım 2026 · Üretici durum efektleri

Üretime hazır kutunun görselinde küçük, kısa altın yıldızlar belirir. Kilitli kutuda kilit, üretim beklemesindeki açık kutuda küçük Zzz göstergesi ve kalan süre kullanılır. Enerji veya tahta alanı yetersizse hazır görseli gösterilmez. Hareket azaltıldığında hazır kutuda sabit bir yıldız kalır. Rafın animasyonu tek saat kullanır ve uygulama arka plana geçtiğinde durur.

### 28 Kasım 2026 · Alt menü ve tahta rehberi

Şehir temalı alt kütük üç parçadan oluşur. Soldaki menü yukarı açılır ve Tahta, Koleksiyon, Şehirler, Depo ve Market girişlerini içerir. Sağdaki bilgi düğmesi seçili ürünü veya oynama rehberini açar. Ortadaki panel öğretici, seçili ürün, görünür siparişler, üretici kilitleri ve tahta durumundan bir mesaj anahtarı seçer. Mesajlar Türkçe ve İngilizce tutulur. İlgili siparişe dokunarak kaydırmak siparişi teslim etmez. Şehir ve üretici replikleri gerçek teslimat ilerlemesiyle değişir.

Alt kütüğün sol düğmesi doğrudan Şehirler’i, sağ düğmesi Market’i açar. Tahta, Koleksiyon ve Depo kısayolları Şehirler ekranının sabit alt alanında bulunur. Şehir listesi bu alanın üstünde kayar. Rehber paneli ortada kalır. Seçili ürün detayı tahtada ürüne basılı tutularak açılır ve oynama rehberi üst bilgi düğmesinden erişilir.

Tahtanın üst şeridindeki Tümü düğmesinin yerinde Koleksiyon kısayolu bulunur. Düğme aynı yuvayı kullanır ve Türkçe Koleksiyon, İngilizce Collection olarak görünür.

Tahta alt şeridindeki Şehirler, rehber ve Market yuvaları ahşap çerçeve içinde gösterilir. Tam sayfa paneller güvenli alt kenara kadar uzanır ve Tahta, Koleksiyon, Depo kısayollarını panelin altında sabit tutar. Tahtanın üst tabelası çerçeveye ortalanır. Koleksiyon ve Başarılar eşit ölçülerle, ortak yükseklikte ve iki kenarda eşit boşlukla hizalanır. Hazır üreticilerin yıldızları aynı animasyon saatiyle daha sık görünür.

Tahtanın alt şeridindeki dış kütük görseli korunur. Şehirler ve Market düğmeleri ile rehber plakası, kütük üzerine yerleştirilen üç ayrı şeffaf PNG olarak çizilir. Rehber metni uygulamadan gelir.

Sol kütük düğmesi açık şehrin istatistik ekranına gider. Bu ekran şehir seviyesini, kayıtlı teslimatları, açık üreticileri, ürün keşiflerini ve başarı durumunu mevcut kayıttan gösterir. İç sayfa kısayolları Tahta, Şehirler ve Depo’dur. Şehirler kısayolu mevcut seyahat listesini açar. Koleksiyon ve Başarılar üst şeritte köşelere yaklaşır ve eş yüksekliği korur.

Şehir özetinde bir sonraki City Level için kalan şehir XP’si, mevcut seviye ilerlemesi ve varsa üretici açma koşulu birlikte gösterilir. Üretim ustalığı kartları 2×, 4× ve 8× için mevcut oyun kurallarındaki tamamlanan ve eksik Tier’ları kullanır.

28 Kasım 2026. Tahtada seçili ürün, Masterland yeşilinde kalın ve hafifçe hareket eden dört köşeyle işaretlenir. Hareketi azalt ayarında köşeler sabit görünür. Siparişte kullanılabilen ürünlerin yeşil çerçeveleri daha belirgin çizilir.

Oyun bildirimleri tercihi varsayılan açıktır. Oyuncu iOS iznini Hesap → Ayarlar üzerinden kendi isteğiyle verir ve aynı ekrandan bildirimleri kapatabilir. 48 saatlik geri dönüş hatırlatması ayrı ve varsayılan kapalıdır. Enerji ve üretici için 24 saatte en fazla bir yerel bildirim zamanlanır. Birbirine 15 dakika içinde denk gelen iki tetik tek bildirime dönüşür. Geri dönüş bildirimi 48 saat sonunda bir kez gönderilir. Oyuna dönünce bekleyen bildirimler iptal edilir ve bir sonraki arka plana geçişte oyun durumuna göre zamanlanır.

Bir şehir ilk kez açılıp ziyaret edildiğinde oyuncu 5 elmas kazanır. Enerjisi 100’ün altındaysa 100’e tamamlanır. Yeni şehir kutlaması elmas ve verilen enerji miktarını gösterir. Daha önce açılmış şehirlere dönüş tekrar ödül vermez. Tahtadaki ürün görseli ve sürükleme önizlemesi merkezden, en-boy oranı korunarak 5 yerleşim birimi büyütülür.

Sipariş motorunun yenilenmesinde mevcut şehir kimlikleri, oyuncu kayıtları, görsel referansları ve API eşlemeleri korunur. Yeni tasarım City Level, tek sipariş XP’si, üretici açılışları, sipariş zorluğu ve tekrar hatalarına odaklanır.

İlk oyun turu Karbasan’da geçer. Sipariş motoru yenilenirken tur, iki kar topu siparişini, ilk yeni üreticinin açılışını ve doğru anda birleştirmeyi mevcut ahşap tahta rehberiyle öğretir.

Yeni sipariş motorunun temel amacı, oyuncunun tek üreticiyle ilerlemesini engellemektir. Karbasan turu Zencefilli Fırın’ın açılışını ve ilk teslimini gösterir. Şehir başarıları ve ustalık hedefleri yeni sipariş modeline uyarlanır.

İki başlangıç tesliminden sonra sipariş rayı her zaman beş karta tamamlanır. Zorunlu üretici siparişi korunur. İlerleme koşulu nedeniyle normal sipariş havuzu yetmediğinde açık üreticilerin geçerli ürünleriyle altın kazandıran yan siparişler oluşturulur. Yan sipariş City XP ve General XP vermez. Dar havuzda miktar değişebilir, birebir aynı ürün ve miktar kombinasyonu aynı anda gösterilmez. Daha önce oluşturulmuş kartların ödülü korunur.

29 Kasım 2026. Altı şehirde etkin tahta 6 × 8 hücreye indirilir. Kayıt ve API biçimindeki 63 yuvalı dizi korunur. Kaldırılan sıradaki ürünler boş tahta hücrelerine, yer yoksa depoya taşınır. Depo doluysa taşınan ürünlere yetecek kadar dört yuvalık kapasite eklenir. Genel seviye mavi arma, şehir seviyesi şehir paletindeki ikinci armanın içinde gösterilir. Şehir ilerleme şeridi tahta ile genişletilmiş alt menü arasındadır. Rehber mesajları en az 1,8 saniye ekranda kalır.

29 Kasım 2026. Genel seviye arması şehir armasından daha büyük, iki arma profil çerçevesine bitişiktir. Şehir ilerleme şeridi altı aktif şehirde tahta kenarlarına hizalanır. Aynı ölçüler ve katmanlar her şehrin kendi manzarası, ana rengi ve vurgu rengiyle çizilir.

29 Kasım 2026. Profilde yalnız ortalanmış mavi genel seviye arması görünür. Şehir seviyesi, tahta üzerindeki şehir tabelasının içine alınır. Tahtaya hizalı ilerleme tabelası 44 pt hedef yüksekliği, 7 pt köşe yarıçapı ve şehir temasından türetilen opak yüzey kullanır. Kısa ekranlarda tabela tahta ve alt menü arasında kalan alana uyarlanır.

29 Kasım 2026. Beş kartlık rayda aynı ürün kümesi tekrar etmez. Dar havuzda yan siparişler adet varyantı yerine açık üreticilerin farklı ürünlerini kullanır. Normal havuz daralırsa yan siparişler komşu ürün seviyelerinden tek adet isteyebilir, ancak XP vermez. Eski kayıt açıldığında aynı ürün için sadece adet farkı olan yan kartlar yenilenir. Şehir adı tabelasındaki seviye, sağ alt köşede yalnız sayı gösteren temalı kalkan kullanır.

Tahta ve depo doluyken hazır sipariş, yapılabilir birleşim ve karşılanabilir depo genişletmesi yoksa oyuncu bir ürüne basılı tutup onay vererek bir yer açabilir. Onay, ürünün kalıcı olarak kaldırılacağını söyler; motor işlem sırasında ürünün kimliğini ve kilitlenme durumunu yeniden kontrol eder.

29 Kasım 2026. Şehir seviyesi kalkanı şehir adı tabelasından çıkarılıp büyütüldü ve tahta altındaki şehir ilerleme şeridinin soluna alındı. Şehir adı üst tabelada yeniden ortalandı. Mavi genel seviye arması profilde kalır.

## 29 Kasım 2026 — Masterland kale ikonu

Masterland’ın uygulama simgesi, kırmızı çatılı iki kuleye oturan kalın altın M’li kale kapısıdır. Varsayılan mobil açılış sahnesi ve web marka görselleri aynı tasarım dilini kullanır. Kullanıcı, 1.0.3 (16) için bekleyen App Store ve TestFlight incelemelerini geri çekip sonraki derlemede devam etmeyi istedi.

## 29 Kasım 2026 — Isınma siparişleri

Eğitim sonrasında şehir seviyesi en az 3 iken, üretim veya birleştirme hamlesiyle çok uzak kalan normal siparişlere karşı ısınma turu açılabilir. Hesap genelinde 10 dakika geçmesi gerekir. Her tur en fazla beş kalıcı aday içerir ve iki kart gösterir. Her açık üreticiden en fazla bir aday seçilir. En düşük kademe, 3 veya şehir seviyesi eksi 1 değerinden büyük olanıdır. Uygulanabilir bir ana teslimat varken tur açılmaz. Isınma kartları standart altın, genel XP ve şehir XP’si verir. Üretici ve çeşitlilik kapıları, teslimat başarıları ve ustalık sayaçları ayrı kalır.

## 29 Kasım 2026 — Sezon sistemi ve ilk etkinlik

Altı şehrin ortak Sezon ekranındaki ilk etkinlik Yılbaşı Panayırı / Christmas Market olarak açılır. Kapanış tarihi girilmez. Sonraki etkinliğe geçince eski biletler Biletlerim ekranında saklanır. Beş kutu biletle tekrar açılabilir. Her açılış enerji ve elmas verir, kutuya bağlı olasılıkla tek bir sürpriz kutu eklenir. Gerçek para seçeneği bu sürüme dahil değildir. Depo kullanıcı arayüzünden ve aktif oynanıştan kaldırılır. Eski depodaki eşyalar aktif kayda taşınmaz. Tahta dolduğunda uygulanabilir bir teslimat veya birleştirme yoksa onaylı ürün kaldırma seçeneği kullanılabilir.

29 Kasım 2026 tarihinde Yılbaşı Panayırı kutu sunumu, özel çizilmiş panayır sahnesi ve uygulama içi animasyonlarla güncellendi. Enerji ve elmas sırayla ödül rafına gelir. Sürpriz kutu çıkınca Aç düğmesi aynı sahnede ikinci açılışı başlatır. Bilet, kırmızı şeritle sarılmış kâğıt bilet tomarı olarak gösterilir.

29 Kasım 2026 — Panayır sekmesine karlı Noel Baba görseli eklendi. Bilet kazanma rehberi bakiye yanındaki bilgi düğmesinden açılır. Açılan kutu kısa bir salınım ve sönümlenen ışıkla sahnede canlanır. Hareket azaltma ayarı açıkken bu efektler oynatılmaz.

29 Kasım 2026 — Alt gezinme ikonları ortak ölçekte yeniden çizildi. Tahta oymalı birleştirme panosu, Şehirler kale kapısı, Yılbaşı Panayırı Noel Baba şapkalı ve karla örtülü hediye tezgâhı kullanır.

29 Kasım 2026 — Panayır, Biletlerim ve kutu açılışı için onaylanan ahşap tasarım ortak sayfa geometrisine uyarlanır. Panayırda bir öne çıkan kutu ve dört kutuluk iki sütunlu raf kullanılır. Aktif bilet bakiyesi ile arşiv bakiyeleri ayrı gösterilir. Ortak sayfa menüsünde üç oyma düğme kullanılır. Panayır düğmesinde kar ve kırmızı zemin kullanılır. İlk bilet, ilk ziyaret ve ilk satın alma eşiğinde rehberin sezon başına bir kez gösterilmesi hedeflenir.

29 Kasım 2026 — Panayır yerleşiminde onaylanan görsel referansı esas alınır. Alt rafta kutular kartın ortasında büyük görünür, fiyat ve satın alma düğmesi ayrı yerleştirilir. Öne çıkan kutu, ayakları ve rafıyla birlikte çizilmiş tenteli tezgâhta gösterilir. Ortak menü sade oval köşeli ahşap plakalar kullanır. Ödül aralıkları ve sürpriz oranları bilet bilgi penceresinden okunabilir.

30 Kasım 2026 — Panayır iç çerçevesi ahşap dokuyla kaplanır. Panayır sayfasının altındaki anlatıcı kartı kaldırılır. Ortak alt menü, ana tahta menüsündeki halatlı kütük çerçeve ve gömme ahşap düğme dilini kullanır. Panayır başlığı çerçevenin üzerine oturur ve ahşap kapatma düğmesi kullanır.

30 Kasım 2026 — Şehirler ve Panayır dahil, ortak sayfa menüsünü kullanan ekranlarda alt menü içerik panelinden ayrılır. İçerik paneli menünün üstünde biter. Menü, alt güvenli alanı koruyarak doğrudan şehir arka planı üzerinde durur.

30 Kasım 2026 — Kar yağışı, Karbasan arka planı görünen ortak sayfalarda da sürer. Köşelerdeki kar birikimi Panayır ve Biletlerim’in ortak ahşap çerçevesine özeldir. Panayır kutu yerleşimi ve ayrı alt menü korunur. Biletlerim, aktif bakiye ve geçmiş sezonlar için sade bir arşiv kullanır.

30 Kasım 2026 — Onaylanan Panayır ve Biletlerim konsepti, iki ekranın içerik tasarımını belirler. Panayır tek bir tenteli tezgâh ve iki raf kullanır. Biletlerim tek parşömen defteridir. İki ekranda küçük tek bilet ikonu kullanılır. Mevcut ayrı alt menü korunur.

## 30 Kasım 2026 — Ödüllü reklamlar ve bulut kaydı

Enerji ve üretici reklamlarının izlenmesi ve ödülün yerel oyuna işlenmesi, bulut kaydının durumundan bağımsızdır. Bulut eşitleme oyun ilerlemesinin yedeklenmesi için ayrı çalışır. StoreKit satın almaları ayrı bir ödeme akışı olarak ele alınacaktır.

## 1 Aralık 2026 — Yeni Oyun XP artışı ve Yılbaşı enerji hediyesi

Yeni Oyun etkinken Karbasan’da yüzde 100, Yeşildere’de yüzde 60 ve Şekerpınar’da yüzde 30 ek XP verilir. Normal, çeşitlilik ve ısınma siparişlerinin teslimatı aynı artışı şehir ve genel XP’ye uygular. Birikmiş XP, eğitim sırası ve üretici açılış koşulları korunur.

İlk 100 enerji hediyesi alındıktan sonraki ilk tükenişte bir defalık 100 enerjilik Yılbaşı hediyesi sunulur. Önceki sürümde ilk hediyesini almış oyuncular da sonraki tükenişlerinde ikinci hediyeyi alabilir.

## 1 Aralık 2026 — Karbasan ilk turu ve ikinci üretici

Karbasan’ın ilk oyun turunda Geç seçeneği gösterilmez. Oyuncu ikinci üreticiyi açıp açılış siparişini teslim eder ve turun son ekranında Tamamla düğmesini kullanır. Turu daha önce tamamlamış kayıtlar tura geri alınmaz. Şehir seviyesi 2’de ikinci üretici için gereken altın hazırsa yeni yan sipariş üretilmez. Önceden verilmiş yan siparişler teslim edilebilir.

Turu daha önce atlayıp Karbasan’da ikinci üreticiyi hiç açmamış kayıtlar şehir seviyesi 2’ye ulaştığında Zencefilli Fırın ve Tier 1 ürünü otomatik açılır. Bu düzeltmede altın kesilmez, teslimat ödülü eklenmez ve oyuncunun mevcut tahtası korunur.

## 1 Aralık 2026 — 3× Enerji Boost

Ödüller ekranında 3× Enerji Boost ayrı kart olarak gösterilir. Bilgi düğmesi, bir reklamın iki saat boyunca doğal dolumu üç katına çıkardığını açıklar. Günde iki hızlandırma hakkı, mevcut dört ödül reklamından ayrıdır. İkinci reklam hızı değiştirmeden bitişe iki saat ekler. Süre oyun kapalıyken ilerler, doğal dolum 100 enerjide durur. Önce simülatörde, ardından fiziksel iPhone’da doğrulanır.

Enerji ekranında önce anlık reklam ödülü ve kalan günlük haklar, ardından 3× dolum reklamı, sonra elmas seçeneği gösterilir. Etkin boost, enerji simgesindeki kırmızı-sarı halka ve sayaçtaki 3× ibaresinden anlaşılır. Hareket azaltıldığında halka, renk ve 3× ibaresi sabit kalır.

Aktif boost sırasında enerji 100 veya üzerindeyse, enerji cüzdanının üstünde boost bitimine kalan süre saat, dakika ve saniye olarak gösterilir. Enerji 100'ün altındayken bir sonraki enerjiye kalan süre cüzdanın altında gösterilir.

## 1 Aralık 2026 — Misafir kimliği, sıralama ve bulut enerjisi

İnternete erişen oyuncu API'de misafir veya kayıtlı oyuncu kimliğiyle doğrulanır. Otomatik görünen ad, ilk kimlik oluşturma isteğinin Accept-Language başlığına göre Türkçede Oyuncu, İngilizcede Player öneki ve benzersiz sıra numarasıyla atanır. Misafir oyuncu da kullanıcı adını değiştirebilir. Hesap bağlama sırasında yerel ilerleme korunur. İki ayrı ilerleme kaydıyla karşılaşılan durum, mevcut kayıt seçimiyle ele alınır.

Sıralama tasarımında görev zorluğunu yansıtan temel altın ödülü, genel seviye ve açılan şehirler puan kaynaklarıdır. Oyuncu profil kartında puanın kaynakları gösterilir. Kart kapandığında sıralamanın önceki konumuna dönülür. Puan katsayıları, tekrarlanabilir görevlerin sınırı ve listede görünme tercihi henüz karara bağlanmamıştır.

Aynı hesaba bağlı telefonda daha yeni bulut revizyonunda yalnız enerji ve dolum zamanı farklıysa, daha yüksek enerji mevcut yerel ilerleme korunarak bir kez alınır. Bunun dışındaki farklılıklar normal kayıt karşılaştırmasına tabidir.

Sıralama varsayılan olarak tüm oyuncuları kapsar. Normal, ısınma ve yan siparişler tekilleştirilerek puanlanır. Isınma ve yan siparişler daha düşük katsayı kullanır. Günlük puan tavanı uygulanmaz. Liste 50'şer oyunculuk sayfalara ayrılır. İlk açılışta ilk 10 oyuncu görünür. Kendi sırası görünür kalır ve Sırama git düğmesi ilgili satırı açar.

Oyuncular dokuz Masterland avatarından birini kullanıcı adını düzenledikleri ekrandan seçebilir. Uygulamadan önce sıralama, profil, profil düzenleme ve ilgili kayıt seçimi görselleri onaya sunulur.

Sıralamada normal sipariş puanı temel altın ödülünün 1 katı, ısınma ve yan siparişlerin puanı 0,25 katıdır. Kesirli puanlar dörtte bir puan birimiyle tam sayı olarak tutulur. Günlük tavan bulunmaz.

Sıralama kupası bilgi düğmesinin solunda daha büyük görünür ve oyuncunun sıra numarasını taşır. Profil düzenleyicisi hem oyuncunun kendi sıralama kartından hem Hesap ekranındaki Profili düzenle düğmesinden açılır. Hesap üzerinden açılan düzenleyicinin kapanış ve kayıt işlemleri oyuncuyu aynı Hesap ekranına döndürür.

Kupa alanı dört basamaklı sıra numarasını başında işaret olmadan gösterir. Hesap ekranı, bulut eşitlemesi tamamlandığında cihaz ve bulut kayıt durumunu birlikte belirtir.

Kayıtlı oyuncu girişinde aynı hesaba ait iki kayıt veya doğrulanmış bir misafirden hesap geçişi, kalıcı ilerleme ölçütleriyle karşılaştırılır. İlerleme açık biçimde ileri olan kayıttan alınır. Ayrışan kayıtlar ve başka bir kayıtlı hesaba bağlı yerel ilerleme için açık seçim gerekir. Kayıtlı kullanıcı çıkışı, son yerel kayıt bulutta doğrulandıktan sonra bu cihazdaki aktif oyunu sıfırlar. Eşitleme başarısızsa çıkış ve sıfırlama yapılmaz. Misafir ilerlemesi cihazda kalır.

Seçilen sıralama avatarı, sol üst hesap düğmesinde ahşap yuvasına dairesel kırpılarak gösterilir. Genel seviye kalkanı ve hesap girişi aynı düğmede kalır.

İkincil sayfaların ahşap alt menüsünde Tahta, Şehir, Şehirler ve Yılbaşı Panayırı dört eşit düğmedir. Düğmeler büyük ikonlarla gösterilir ve ekran okuyucu etiketleri korunur. Yılbaşı Panayırı karlı tezgâh ikonunu kullanır.

Panayır rehberi ilk bilette ve ilk kutuya yetecek 4 bilete ulaşıldığında ayrı ayrı birer kez gösterilir. Görüldü durumu oyuncunun sezon kaydında tutulur.

## 2 Aralık 2026 — Üretim reklamı ve Panayır düğmesi

3× enerji dolum reklamı üretim derlemesinde sunucu tarafından doğrulanır. UTC gününde iki hak tanınır. Her doğrulanmış izleme iki saat ekler ve +25 enerji reklamının mevcut kotasını tüketmez.

İkincil sayfaların alt menüsünde Christmas Market düğmesi, üretici grubu portreleri gibi tek bir resim kullanır. Karlı çamların önünde, hediyelik kutuların sergilendiği açık tezgâhlı küçük bir kermes evi görünür. Çatısı alçak ve yuvarlak, cephesi ise bayraklar ve ışıklarla süslüdür. Tezgâh düğmenin kenarlarına kadar büyütülür. Kar, arka plandaki çamlarda ve zeminde görünür. Düğme ölçüleri ve alt menünün ortak ahşap gövdesi korunur.

## 3 Aralık 2026 — Enerji dolum hızı

Doğal dolum dakikada bir enerji verir. Etkin 3× boost sırasında her 20 saniyede bir enerji dolar. Oyun kapalıyken geçen süre de doluma katılır. Doğal dolum 100 enerjide durur.

## 3 Aralık 2026 — İlk açılışta bildirim tercihi

İlk açılışta oyuncuya enerji ve üretici hatırlatmalarını açıklayan bir ekran gösterilir. “Bildirimleri aç” iOS izin isteğini başlatır. “Şimdi değil” seçimi hatırlatmaları kapatır ve oyuncu oyuna devam eder. Seçim saklanır ve Hesap ayarlarından değiştirilebilir. 48 saatlik geri dönüş hatırlatması oyuncu açana kadar kapalıdır.

## 4 Aralık 2026 — Erdapi ve App Store kapsamı

Sonraki App Store derlemesi `EXPO_PUBLIC_API_URL=https://api.erdapi.com` ile alınır. Mobil istemci bu adrese `App: masterland` gönderir. Yayındaki eski sürüm `api.masterland.app` üzerinden başlıksız çalışmaya devam eder. Erdapi değişiklikleri sonraki değişikliklerle aynı App Review gönderimine dahil edilir.

Başarılar başlığındaki geçici ünlem, Erdapi kayıt isteğinin durumunu gösterir. İlk sonuç gelene kadar beyaz, başarılı yanıtta soluk yeşil, hata yanıtında soluk kırmızı görünür.

## 4 Aralık 2026 — Yelepınar ve Yıldızkapı

Yelepınar (Manespring) ve Yıldızkapı (Stargate) sırayla oynanabilir hazırlanacak. Kullanıcı Yelepınar için Bakım Kulübesi, Eğitim Alanı, Binek Padoku, Eyer Atölyesi ve Yem Ambarı zincirlerini onayladı. Yıldızkapı için Şifalı Bitki Bahçesi, Havan Tezgâhı, İksir Kazanı, Damıtma Düzeneği ve Simya Masası zincirlerini onayladı. Basamakların sırası Atlas içerik ağacındaki Yew ve Moonglow kayıtlarından gelir.

İlk teslim Yelepınar'ın tamamını yerel uygulamada görme ve test etme turudur. Canlı yayın kapsamı yoktur.

### Yıldızkapı yerel inceleme

Kullanıcı Yıldızkapı için alacakaranlıktaki simya adası sahnesini, koyu ceviz ve eskitilmiş pirinç arayüzünü, mor vitrayı ve turkuaz vurguyu kabul etti. Ürün basamakları onaylı beş zincire göre hazırlanır. Simülatör incelemesinde şehir Yelepınar'dan sonra gelir. Seviye 60 ve 75.000 altın ilk yerel denge değerleridir. Görev ödülleri mevcut ortak motorun değerleridir. Canlı yayın kapsamı yoktur.

### 1.0.9 sürüm adayı

Yelepınar'ın görev getirisi İpekyolu'ndan, Yıldızkapı'nın görev getirisi Yelepınar'dan biraz yüksek olacak. Ortak görev ödülüne Yelepınar'da yüzde 11, Yıldızkapı'da yüzde 12 artış uygulanır. Şehir açılış eşikleri ve önceki şehirlerin ödülleri korunur. İki şehir 1.0.9 (26) yerel Release adayında oynanabilir. App Review gönderimi bekletilir.

Sonraki onayla App Review gönderiminden önce Erdapi şehir kataloğunun canlıya alınması ve iki şehrin kayıt akışının doğrulanması istendi. 1.0.9 için App Store Connect yayın seçeneği manuel olarak kaydedildi. App Review onayı otomatik yayına dönüşmez.

## 5 Aralık 2026 — AppConfig ve elmas mağazası kapsamı

Masterland AppConfig’in ilk kapsamı elmas mağazası, ödüllü reklam ve duyurudur. Mobil uygulama geçerli Erdapi yapılandırmasını, son geçerli yerel kopyayı ve paketli varsayılanları bu öncelik sırasıyla kullanır. Elmas paketleri mevcut satış kataloğundan alınır. Türkiye fiyatları TL, diğer mağazalar için referans fiyatlar USD üzerinden değerlendirilecek. Kesin fiyatlar birlikte seçilecek.

Oyun misafir hesabıyla oynanabilir. Elmas satın almak için kalıcı hesap bağlanır. Kayıtlı hesabın mevcut veritabanı kaydı, hesap bağlama sırasındaki yerel kayda önceliklidir. Apple işlemi, Erdapi’nin kredilediği kayıt cihazda kalıcı olarak saklandıktan sonra tamamlanır.

### 1.0.10 mağaza hazırlığı ve Sandbox

1.0.9 (26) manuel yayınlandı ve Türkiye App Store kataloğunda doğrulandı. 1.0.10, 1.0.9 kapsamını, Apple elmas satın alımını ve mağaza medyası güncellemesini içerir. Yeni mobil derlemelerde üretim backend’i `https://api.erdapi.com`, Sandbox backend’i `https://api-test.erdapi.com` adresidir. İki ortamda da `App: masterland` kullanılır. Eski adres yalnız eski istemcilere destek için backend tarafında geçici olarak kalır.

Türkçe ve İngilizce medya sırası yeni Gameplay Reveal önizlemesi, Karbasan, Yılbaşı Panayırı, Dünya Atlası, Yeşildere, Şekerpınar, Mavikoy, Demirocak, İpekyolu, Yelepınar ve Yıldızkapı’dır. Her şehir çekiminde beş üretim grubunun dördüncü basamaktan zincir sonuna kadar olan ürünleri tahtada yer alır.

Sandbox ödeme kabulü için arşiv komutundan önce `mobile/scripts/testflight-payment-env.sh` aynı kabukta yüklenir. Build 28'de `EXPO_PUBLIC_CONTROLLED_ACCEPTANCE` ve `EXPO_PUBLIC_APP_STORE_PURCHASES_ENABLED` arşiv komutuna aktarılmadığı için Market fiyat göstermedi. Arşiv yalnız iç TestFlight'a yüklenir. Yüklemeden sonra `Masterland İç Test` grubunda build'in `Testing` durumu doğrulanır. Gerçek iPhone'da 100 elmas alımı, iptal ve yeniden açılışta bakiyenin korunması kontrol edilir. Üretim adayı AppConfig, Apple ödeme ve mağaza medyasını kapsar.

Mobil AppConfig sözleşmesi `GET /v1/app-config` ve `App: masterland` başlığını kullanır. Sürüm 1 yanıtında `version: 1`, `gemStoreEnabled`, `rewardedAdsEnabled` ve `announcement` bulunur. Duyuru `null` veya 1–500 karakterlik `tr` ve `en` metinlerinden oluşur. Uygulama açılışta ve ön plana dönüşte kontrol eder. Doğrulanmış uzak yanıt, ortama özel son geçerli yerel kopya ve paketli varsayılanlar öncelik sırasıdır. Satın alma ve reklam işlemleri mevcut sunucu ve derleme kontrollerinden de geçer.

Build 30, AppConfig ve satın alma sonrası açılış ekranı düzeltmesini iç TestFlight’a taşır. iPhone’da Sandbox mağaza ayarı kapatılıp açıldığında fiyatlar bunu izledi. Satın alma sonrası splash görünmedi ve Erdapi 20.29.47’de bakiyeyi 429’dan 529’a çıkardı. Evopanel `Masterland ayarları` ekranında Canlı ve Test · Sandbox ortamları ayrı drawer formları olarak açılır. İki API de kendi yapılandırma dosyasını salt okunur bağlar. `Masterland satın almaları` ekranı ortam seçimine göre ürün bazında teslim edilen adetleri ve son 100 kaydı, ilgili veritabanından sınırlı salt okunur yetkiyle gösterir. Canlı ödeme kapısı kapalıdır.

Üretim adayı 31, ödeme açılışı sırasında StoreKit’in doğruladığı `AppTransaction` ortamına bakar. Sandbox işlemleri `api-test.erdapi.com` üzerinden ve ayrı hesap/kayıt alanıyla çalışır. Production işlemleri canlı API’ye gider ve sunucu kapısına tabidir. StoreKit ortamı doğrulanamazsa satın alma açılmaz. Build 31, App Store dağıtımına uygun yükleme seçeneğiyle hazırlanır ve fiziksel iPhone kabulü önce iç TestFlight’ta yapılır. Dört IAP taslağında dört paketi de gösteren aynı orijinal iPhone Market ekran görüntüsü kullanılabilir.

5 Aralık 2026’da build 31’in fiziksel iPhone Sandbox kabulünde fiyatlar açıldı, iptal bakiyeyi değiştirmedi ve yeniden açılışta bakiye korundu. Erdapi’de 21.33.58’de gerçekleşen tek `gems100` kredisi 26. revizyonda bakiyeyi 529’dan 629’a çıkardı. Dört IAP’ın inceleme görüntüleri ve notları kaydedildi. Build 31, 1.0.10 App Store taslağında seçilebilir durumda. Paid Apps Agreement aktif ve manuel yayın seçili. App Review’a gönderim yapılmadı.

5 Aralık 2026’da Erdapi üretim ödeme kapısı `api.erdapi.com` üzerinde `Production`, test kapısı `api-test.erdapi.com` üzerinde `Sandbox` döndü. Ödeme kökeni OAuth ve reklam geri çağrılarından ayrı ayarlanır. AppConfig ve bootstrap doğrulandı. Gerçek ücretli alım Apple onayı ve yayın sonrasında doğrulanacak. Karbasan kapak PNG’si İngilizce ve Türkçe ürün sayfalarına eklendi. 1.0.10 (31) ile 100, 250, 600 ve 1.500 elmas paketleri aynı gönderilmemiş inceleme taslağında doğrulandı.

## 4 Aralık 2026 — Gameplay Reveal çekim akışı

Gameplay Reveal 20 saniye olarak planlanır. Karbasan atmosferinden sonra Karbasan'da gelişmiş tahta ve üretim, Yıldızkapı'da iki farklı zincirden sürükleyerek birleştirme, Demirocak'ta XP ve bilet veren iki sipariş gösterilir. Şehir ekranı ve Dünya Atlası'nın ardından Masterland logosu ve “Play Now!” kapanışı gelir. Çekim tahtaları yalnızca yerel tanıtım kayıtlarıdır. Normal oyun üretimi ve ödül kuralları çekim için değiştirilmez.

Gameplay Reveal oyun kayıtları kurguda 1,5× hızda kullanılır. Explore, Şekerpınar şehir ekranından ara şehir listesi beklemesi görünmeden Dünya Atlası'na geçer. Harita iki yöne kaydırılır ve Şekerpınar'da 4× yakınlaşmayla biter.

## 7 Aralık 2026 — Tahta performansı kabulü

Performans çalışması mevcut oyun davranışını, görevleri ve kayıt garantilerini korur. Sabit hamle dizileri ve geciken kayıt testi referans alınır. Yayın kabulü, davranış testlerine ek olarak Release simülatöründe görsel ve etkileşim kontrolü ile fiziksel iPhone'da tekrarlanabilir kazanım gerektirir. Ölçüm ve kabul adımları [tahta performansı doğrulamasında](tahta-performans-dogrulamasi.md) tutulur.

## 7 Aralık 2026 — Yeraltı ve Saklıkoy için Review sonrası Atlas eşitlemesi

Yeraltı ve Saklıkoy'u içeren sürüm App Review'a gönderildikten sonra, gönderilen derlemenin onaylı Türkçe ve İngilizce üretici adları, ürün adları ve basamak sırası web Atlası'na ve ilgili ana içerik kaynaklarına işlenir. Web Atlası'nın yayın kataloğu, ürün ağacı referansı, mobil Atlas ve ilgili belgeler gönderilen katalogla karşılaştırılır. Özellikle Yeraltı'ndaki birleşen yazı/parşömen zinciri ve Nekromansi Ocağı ile Saklıkoy'daki Korsan Bayrak Atölyesi ve aranıyor ilanlarını içeren Korsan Hatıraları zinciri kontrol edilir. Atlas'ın şehir erişim durumu oyunculara sunulan sürümle uyumlu gösterilir. Bu güncelleme için tetik App Review gönderiminin tamamlanmasıdır.

### Yeraltı yerel önizlemesi

Yeraltı için üretim grupları Büyü Kitaplığı, Asa Tezgâhı, Büyü Malzemeleri Kristali, Yazı ve Parşömen Atölyesi ve Nekromansi Ocağıdır. Beş üreticide toplam 39 ürün bulunur. Yerel önizleme 6 × 8 tahta ve ortak şehir ilerlemesini kullanır. Önerilen yerel denge değerleri 69 genel seviye, 95.000 altın ve ortak sipariş ödülüne yüzde 13 şehir artışıdır. Release simülatöründe üretim, birleşme ve görev teslimi denendi. İlk üretim 1 enerji harcadı. Teslimat 205 altın verdi ve kalan şehir XP'si 1.800'den 1.356'ya indi.

Yeraltı'nın şehir tabelasında Türkçe ve İngilizce başlık yazısı beyazdır.

#### Yeraltı Büyü Kitaplığı kapak ve ad sırası

Sekiz kapak, yeşil, turkuaz, mavi, altın sarısı, kehribar, ametist, koyu mor ve kızıl sırasını izler. Sabit ürün kimlikleri ve basamaklar korunur. Mobil katalog adları aşağıdaki sırayı kullanır. Web Atlası eşitlemesi, ilgili sürüm App Review'a gönderildikten sonra yapılır.

| Basamak | Türkçe | İngilizce |
| --- | --- | --- |
| T1 | Yeşil boş büyü kitabı | Green Blank Spellbook |
| T2 | Turkuaz acemi büyü kitabı | Teal Novice Spellbook |
| T3 | Mavi yıldızlı çırak kitabı | Blue Star Apprentice Spellbook |
| T4 | Altın güneşli kalfa kitabı | Golden Sun Journeyman Spellbook |
| T5 | Kehribar mühürlü uzman kitabı | Amber Seal Specialist Spellbook |
| T6 | Ametist usta kitabı | Amethyst Master Spellbook |
| T7 | Mor hilalli büyük usta kitabı | Violet Moon Grandmaster Spellbook |
| T8 | Kızıl yakut büyü külliyatı | Scarlet Ruby Spell Compendium |

#### Yeraltı Nekromansi Ocağı

Nekromansi Kitaplığı'nın kitap koleksiyonu, aynı ürün kimliklerini ve basamakları taşıyan sekiz görünür büyü efektine dönüştürüldü. Üreticinin adı Nekromansi Ocağı (Necromancy Crucible). Büyüler birleştirme ürünüdür ve mevcut sipariş döngüsünü kullanır.

| Basamak | Türkçe | İngilizce |
| --- | --- | --- |
| T1 | Gölge kıvılcımı | Shadow Spark |
| T2 | Hayalet burgacı | Spectral Whorl |
| T3 | Zehir sarmalı | Venom Spiral |
| T4 | Kor ateş topu | Ember Fireball |
| T5 | Çatallı yıldırım | Forked Lightning |
| T6 | Dönen bıçak ruhu | Whirling Blade Spirit |
| T7 | Kor yağmuru | Cinder Rain |
| T8 | Kızıl ruh girdabı | Crimson Spirit Vortex |

#### Yeraltı asa ve parşömen basamakları

Asa Tezgâhı'nın ahşap, yıldız, kor, yıldırım, hilal ve taç siluetleri her basamağı ayırır. Yazı ve Parşömen Atölyesi'nde ilk ürünler yazı yaprağıdır. Üst basamaklar Nekromansi Ocağı'nın özgün büyü motiflerini mühür ve parşömen cildiyle taşır. Sabit ürün kimlikleri, ödül çarpanı ve zincir uzunlukları korunur.

**Asa Tezgâhı**

| Basamak | Türkçe | İngilizce |
| --- | --- | --- |
| T1 | Çatallı asa dalı | Forked Wand Twig |
| T2 | Bakır sargılı çubuk | Copper-Wrapped Rod |
| T3 | Gök yıldızı asası | Sky Star Wand |
| T4 | Kor kristali asası | Ember Crystal Wand |
| T5 | Yıldırım çatalı | Lightning Fork Staff |
| T6 | Mor hilal asası | Violet Crescent Staff |
| T7 | Kızıl taç asası | Crimson Crown Staff |

**Yazı ve Parşömen Atölyesi**

| Basamak | Türkçe | İngilizce |
| --- | --- | --- |
| T1 | Boş yazı yaprağı | Blank Writing Leaf |
| T2 | Mürekkepli yazı yaprağı | Inked Writing Leaf |
| T3 | Gölge mührü sayfası | Shadow Seal Page |
| T4 | Ateş topu tomarı | Fireball Scroll |
| T5 | Yıldırım tomarı | Lightning Scroll |
| T6 | Bıçak ruhu tomarı | Blade Spirit Scroll |
| T7 | Kor yağmuru tomarı | Cinder Rain Scroll |
| T8 | Kızıl geçit tomarı | Crimson Gate Scroll |

### Saklıkoy görsel yönü

Saklıkoy (Treasurebay), kaya oyuğuna saklanmış bir korsan limanıdır. Kızıl yelkenli, fenerli iskele ve turkuaz su üst sahnede kalır. [Saklıkoy görsel referansı](../design/yeraltı-saklıkoy/saklıkoy/tasarım.md) tahta ölçeğini, portre ve ürün ölçülerini, zincirlerin siluetlerini ve ekonomi doğrulamasını tanımlar. Pusula Tezgâhı yerine Korsan Bayrak Atölyesi kullanılır. Aranıyor ilanları Korsan Hatıraları zincirindedir.

#### Saklıkoy yerel katalog ve ekonomi

Saklıkoy mobil katalogda `city9`, Yeraltı'nın ardından 10. sıradadır. Yerel QA'da 78 genel seviye ve 118.000 altınla açılır. Harita Tezgâhı, Korsan Bayrak Atölyesi, Hazine Zulası, Kaptan Tezgâhı ve Korsan Hatıraları sekizer ürün içerir. Oyuncu ilerleyişi 6 × 8 tahta ve ortak görev sistemi üzerinden işler.

Görev seçim kurallarına dokunulmadan şehir ödül katsayısı Yeraltı'ndaki 1,13'ten Saklıkoy'da 1,14'e çıkarıldı. Aynı eşya, adet ve görev türünü kullanan 500 örnekte Yeraltı 330.515 XP ve 152.284 altın, Saklıkoy 333.450 XP ve 153.574 altın verdi. Yuvarlama ve ortak destek görevlerinin sıfır XP kuralı korundu. Şehir yalnızca `local` test kanalında açılır.

## 7 Aralık 2026 — Sıralamada kullanıcı adı moderasyonu

Oyuncu detayında Türkçe ve İngilizce kullanıcı adı bildirme eylemi bulunur. Bildirim, görülen adı ve hedef oyuncunun sabit kimliğini taşır. Aynı bildirenin aynı ad sürümüne ilişkin tekrarı tek kayıt olarak işlenir. Yetkili panel kullanıcısı bildirimi inceler ve gerekiyorsa güncel ad hâlâ bildirimdeki ad sürümüyse onu benzersiz bir varsayılan adla değiştirir. Puan, sıralama ve ilerleme korunur. Kararı veren yetkili ve işlem zamanı kayıt altına alınır. Bildiren kişinin kimliği karşı tarafa gösterilmez.

Ad sıfırlaması ve ilgili hesaba özel mesaj aynı işlemde kaydedilir. Alıcı mesajı bir kez görür. Okundu bilgisi hesap düzeyindedir ve mesajın Profilime git eylemi kullanıcı adı düzenleme ekranına gider. Açılış Mesajları'nın genel yayınları cihaz düzeyinde okunmuş sayılır. Özel moderasyon mesajı herkese açık AppConfig içinde yayınlanmaz.

**TR:** Kullanıcı adınız, topluluk kurallarımıza aykırı bulunduğu için sıfırlandı. Lütfen küfür, hakaret, ırkçılık veya ayrımcılık içermeyen yeni bir kullanıcı adı seçin. Puanlarınız ve oyun ilerlemeniz korunuyor.

**EN:** Your username was reset because it violated our Community Guidelines. Please choose a new username that does not contain profanity, insults, racism, or discriminatory language. Your scores and game progress are unchanged.

Oyuncu yalnızca Erdapi'ye bildirim kaydı gönderir. Evopanel'deki yetkili **Kullanıcı adını sıfırla** eylemini çalıştırır. Oyuncular arası engelleme bu akışın kapsamı dışındadır. Bildirim, sıfırlamadan sonraki ilk uygulama açılışında, ilgili hesap doğrulandıktan sonra gösterilir. Web'de TR/EN kullanım koşulları ve topluluk kuralları `/terms/` ve `/tr/terms/` altında tutulur.

## 7 Aralık 2026 — Açılış Mesajları

Genel yayınlar, Masterland AppConfig sözleşmesine eklenen sıralı mesaj listesinden gelir. Evopanel'de Canlı ve Test · Sandbox ayrı tutulur. Mesajda sabit kimlik, Türkçe ve İngilizce başlık ve metin ile isteğe bağlı tam uygulama sürümü ve yayın aralığı yer alır. Sürüm notu, duyuru, kampanya ve butonlu mesaj türleri kullanılır. Butonlu mesajın Türkçe ve İngilizce etiketi, Atlas, Şehirler veya Market hedefinden biriyle birlikte tanımlanır.

Oyuncu bir genel mesajı kapatınca okundu bilgisi cihazda saklanır. Metin düzenlemesi eski okundu kaydını korur. Yeni bir kez gösterim için yeni mesaj oluşturulur. Hedefe gidildiğinde kuyruk sonraki açılışa kadar durur. Yeni oyuncuda öğretici, ödeme veya ödül ekranı varken ferman bekler. Kullanıcı adı moderasyon mesajı yalnız oturum sahibine ait uçtan gelir ve sunucuda hesap başına okunmuş sayılır. Mobil uygulama kişiye özel metni sabit TR/EN içeriğinden gösterir.

İzole Sandbox doğrulama örneği Erdapi API deposundaki `docs/masterland-launch-messages.sandbox.json` dosyasıdır. Örnek, Yeraltı ve Saklıkoy sürüm notu için Şehirler butonunu ve kuyruk sırası için ikinci bir duyuruyu içerir. Bu örnek bir yayın işlemi yapmaz.

## 8 Aralık 2026 — İkinci şehrin güncel adı

`city1` oyuncuya Türkçe Yeşildere, İngilizce Meadowbrook olarak gösterilir. Yeni kullanıcı metinlerinde, mağaza materyallerinde ve Atlas referanslarında bu adlar kullanılır. Belenyaka adı geçmiş tasarım kayıtlarında ve geriye uyumluluk sağlayan dahili anahtarlarda kalır.

## 8 Aralık 2026 — Şehir ilerlemesine bağlı enerji ve ısınma

Enerji havuzu ortaktır. Pasif dolum Karbasan'da 100, Yeşildere'de 120, Şekerpınar'da 140 ile başlar ve açılmış en ileri şehrin sırasına göre 20 artar. Şehir açılışındaki eski enerji dolumu kaldırılır, elmas hediyesi korunur. Şehir değiştirmek enerji eklemez veya bakiyeyi düşürmez. Ödül ve satın alma ile oluşan tavan üstü enerji korunur. Ustalık olmadan yüksek güç kullanımına izin veren bonus enerji eşiği, şehrin dolum tavanını izler.

Şehir aşaması 7 ve üzerindeyken mevcut ısınma sistemi bir turda bir kart gösterebilir. Kart yalnız eldeki enerji ve tahta alanıyla yapılabilir bir rota bulunduğunda çıkar. Tahmini maliyet 48 enerji ve 24 hamleyi aşamaz. Aşama 8'de ürün aralığı T4–T8'dir. Oyuncu mevcut uygun bir XP görevine veya hazır üretici açılış görevine sahipse yeni ısınma turu açılmaz. Mevcut on dakikalık ortak bekleme ve bir defalık ödül uygulanır.

Tüm şehirlerde ilk üreticinin ilk ürünü tek başına 0 XP'li yan görev olarak verilmez. Açılış ve üretici kapısı görevleri korunur. Yan görevde son teslim edilen ürün kümesi doğrudan tekrarlanmaz. Diğer uygun kartlarda en uzun süredir teslim edilmemiş ürünler tercih edilir.

## 18 Aralık 2026 — Ödüllü reklam kurtarması ve 1.0.12

AdMob imzalı ödül doğrulaması korunur. Doğrulama kısa süre içinde tamamlanamazsa oyuncu yeni bir reklam isteği başlatabilir. Geç gelen doğrulanmış ödül normal teslim akışıyla bir kez uygulanır. Reklam başına enerji ve günlük kota değişmez.

1.0.12 mağaza sürümünde 1.0.11'in Türkçe ve İngilizce başlıkları, açıklamaları ve mevcut mağaza materyalleri korunur. Sürüm notları reklam ödülü düzeltmesini açıklar. Bu sürüm Apple incelemesinden onay aldığında otomatik olarak tüm kullanıcılara yayınlanır.

## 21 Aralık 2026 — Arayüz yenileme yönü

Erdi, ilk iki Karbasan konseptinin mevcut arayüze fazla benzediğini belirtti ve daha modern bir tasarım istedi. Bu konseptler uygulama hedefi olarak kabul edilmedi. Yeni görsel adayların onayı uygulama değişikliklerinden önce alınacak.

Erdi üçüncü, modern Karbasan konseptinin yönünü daha iyi buldu. Çocuk oyununu andıran görsel üslubu yerine daha premium bir his istedi. Yeni yaklaşım farklı şehirler üzerinde de incelenecek.

Erdi ürün grubu düğmelerinin etkileşim hissinin güçlendirilmesini ve teslim edilen ürünlerin tahta hücrelerinden ilgili siparişe doğru hareket ederek kaybolmasını istedi. Bu davranışın görsel tasarımı, uygulama değişikliklerinden önce incelemeye sunulacak.

Erdi 22.21.33 ekran görüntüsündeki [Karbasan tasarımının](../design/ui-rework-2026-12-21/karbasan-konsept-06.png) sade arka planını ve geçişlerini yeni üçlü için referans seçti. Bu denemelerde üreticiler tahtanın altında yer alacak. Son görünümün seçimi ve mobil uygulamaya geçiş henüz onaylanmadı.

### 22 Aralık 2026 — Alt üretim sıralı 06 tasarımının mobil oyuna geçişi

Erdi, 21 Aralık'taki konsept incelemesinin ardından yeni sürümün oyun ekranı için Karbasan, Yeşildere ve Saklıkoy'un 06 görsellerini seçti. Üç onaylı görsel yerel çalışma alanındaki `masterland-ui-alternatif-06-uretim-altta` klasöründedir. Daha önceki uygulamayı bekletme kararı bu seçimle sona erdi. Tahtanın üstünde siparişler, altında üreticiler, üreticilerin hemen altında şehir ilerlemesi yer alacak.

Oyun işlevleri korunacak. Ürün üreticiden gerçek hedef hücreye gidecek. Siparişin tükettiği ürünler ilgili karta doğru hareket ederek kaybolacak. Üretici kutularında hafif süzülme ve dokunma tepkisi olacak. Erdi üretim, toplama ve diğer animasyonlar için 60 FPS istedi. Görsel seçimi, performansın cihazda doğrulandığı veya sürümün yayımlanmasına onay verildiği anlamına gelmez.

### 22 Aralık 2026 — 06 renkleri, ölçüleri ve dokunma

Erdi, özellikle Demirocak'taki soluk zeminin değişmesini ve bütün şehirlerin görsel kalitesinin onaylı üç çizime yaklaşmasını istedi. Karbasan, Yeşildere ve Saklıkoy'da üst başlığın, görevlerin, tahtanın, üreticilerin, ustalığın ve menünün konumu çizimlerden ölçülür. Diğer şehirler bu ortak ölçüleri kendi manzaralarıyla kullanır. Demirocak için ayrıca onaylı bir çizim bulunmadığından lacivert dağlar, bakır ocaklar ve sıcak kor ışığı uygulama tercihi olarak seçildi.

60 FPS hedefi dokunmayı ve sürüklemeyi de kapsar. Ürün kendi hücresinden parmağı izler. Bırakılıncaya kadar oyun motoruna taşıma komutu gönderilmez. Dokunma, taşıma, birleştirme, iptal ve basılı tutma birbirinden ayrı sınanır. Görsel uyum ve fiziksel cihaz akıcılığı ayrı değerlendirilir.

### 22 Aralık 2026 — Karbasan için Usta Tezgâhı

Erdi, [iPhone 16 Pro çizimini](../design/karbasan-v01/01-Karbasan-1206x2622.png) kilitledi ve Karbasan ile başlayan uygulamayı onayladı. Karbasan'da daha önceki 06 tasarımının yerini bu çizim aldı. Diğer şehirler kendi güncel görünümlerinde kalıyor. Ekran 1206 × 2622 piksel, altı sütun ve sekiz satır. Sipariş bileti tahtanın üstünde, beş üretici şehir seviyesinin üzerinde kalıyor.

Mevcut oyun kuralları ve kayıt korunacak. Hedef görsel uyum %99. Dokunma, sürükleme, üretim, birleştirme, teslim ve diğer hareketlerde hedef 60 FPS. Bu hedefler ölçüm sonucundan bağımsızdır.

Erdi, disk alanı için kullanılmayan Masterland sürümlerini, referansları, videoları ve eski derlemeleri kaldırmayı istedi. Ana dal, aktif çalışma ve oyuncu verileri korunuyor. Önceki yerel medya bağlantılarının bir kısmı bu nedenle artık mevcut değil.

### 22 Aralık 2026 — Usta Tezgâhı diğer ekranlara açılıyor

Erdi, Karbasan için kilitlenen tasarımın atlas, şehirler, kutu açılışları, panayır, sayfalama, avatarlar ve hesap dahil diğer ekranlara uygulanmasını istedi. Bu istek önceki kararın yalnızca Karbasan ile sınırlı kapsamını genişletti. Oyun işlevleri ve kayıt korunacak. Animasyonlar cihazı gereksiz yere çalıştırmadan mümkün olan en yüksek akıcılığı hedefleyecek.

Ortak ölçüler ve görsel dil yeni ekranlar için de geçerli. Birebir görsel ölçümün dayanağı hâlâ yalnızca Karbasan ana ekranının kilitli çizimi.

### 22 Aralık 2026 — Sayfa geçişleri ve seri işlem hedefi

Erdi, sayfa açılışlarında ve peş peşe işlemlerde 60 FPS hedefini yineledi. Görsel tasarım, animasyonların kalitesi ve oyun işlevleri korunacak. Telefonun gereksiz işlem yapmaması isteniyor. Mevcut sürümün görüntüleri değişikliklerden önce ayrı bir Finder klasöründe gösterilecek. Güncel paket fiziksel iPhone'a kurulacak.

### 23 Aralık 2026 — Düz üretici sırası ve yatay görevler

Erdi, alt sıradaki beş üreticinin aynı hizada durmasını ve her birinin ekran genişliğinin beşte birini kullanmasını istedi. Üstteki tek biletin yerini ekran boyunca yatay kaydırılabilen görevler alacak. İlk görünümde üç görev birlikte okunacak. Her kartın genişliğini istediği farklı ürün sayısı belirleyecek. Karbasan için 22 Aralık'ta seçilen tasarımın diğer bölümleri korunuyor.

### 23 Aralık 2026 — Çanta, uyarılar, Karbasan ürünleri ve Panayır

Erdi, çantanın yeni içerik olduğunda kısa bir hareketle dikkat çekmesini istedi. Çanta menüsü Koleksiyon ve Başarılar gibi bölümlerde yeni içerik sayısını gösterecek. Eski uyarılar güncel oyun ekranıyla aynı görsel dili kullanacak. Karbasan ürünleri daha hacimli görünecek. Panayır kutusu daha uzun bir animasyonla gerçek bir kapak gibi açılacak. Hedef 60 FPS.

### 23 Aralık 2026 — Çanta hareketi ve Panayır kutuları

Erdi, yeni içeriğin daha kolay fark edilmesi için çantanın art arda birkaç kez zıplamasını istedi. Panayır'daki kutular beklerken hafifçe aşağı yukarı süzülecek. Kutu açılışlarını deneyebilmek için simülatördeki test kaydına bilet eklenecek.

### 23 Aralık 2026 — Panayır ödüllerinin sayaçlara uçuşu

Erdi, Panayır'daki kutu açılışını yeterince gerçekçi bulmadı. Kapağın daha fazla ara pozla açılmasını istedi. Kutudan çıkan enerji ve elmas simgeleri üstteki ilgili sayaçlara uçacak. Her sayaç kendi simgesi ulaştığında hafifçe zıplayacak. Hedef 60 FPS.

### 23 Aralık 2026 — Panayır kutlaması

Erdi sandığın mevcut açılışını beğendi. Ödüller çıkarken görünen yıldız ve parlama efektini yapay buldu. Sandık korunacak. Kutlama, ödüllerle birlikte kutudan yükselip sağda ve solda açılan havai fişeklerle yapılacak. Simgelerin sayaçlara uçuşu ve sayaç tepkileri korunacak.

### 23 Aralık 2026 — Panayır ödül kartları ve eski sayfa zeminleri

Erdi, sandıktan çıkan enerji ve elmasın altında kalan açık bej kartları eski tasarıma örnek gösterdi. Aynı tarz arka planların tüm arayüzde aranmasını ve güncel tasarımla değiştirilmesini istedi. Önceki parşömen kararının renk ve doku tercihi bu sayfalar için geçerliliğini yitirdi. Ortak bileşenler ve mevcut oyun işlevleri korunuyor.

### 23 Aralık 2026 — Tahta işaretlerinin görünürlüğü

Erdi seçili ürün, birleştirilebilir ürünler ve göreve verilebilecek ürünlerin tahtada fazla silik kaldığını belirtti. Bu üç durumun eskisi gibi belirgin görünmesini ve animasyonların 60 FPS hedefiyle çalışmasını istedi. Önceki hafif vurgu kararı, işaretlerin görünürlüğü açısından bu istekle güncellendi.

### 23 Aralık 2026 — Karbasan tahta oranları ve eski işaret renkleri

Erdi, değişikliklerin önce Karbasan’da denenmesini istedi. Tahtanın dış çerçevesi ve beş üretici ilk üç görev kartıyla aynı kenarlara oturacak. Tahta genişlerken yüksekliği de artacak. Diğer şehirlerin yerleşimi bu aşamada korunacak.

Birleşme adaylarında mor yerine mağaza sürümündeki renk kullanılacak. Tamamlanan ürünün sağ alt köşesinde halkasız, hafifçe büyüyüp küçülen bir tik olacak. Ürün de önceki sürümdeki gibi hareket edecek. Erdi ilk halkasız tiki biraz büyük buldu ve küçültülmesini istedi. Telefonda özellikle görev teslimi sırasında kare süreleri ölçülecek.

### 23 Aralık 2026 — Şehir geçişlerinde oynanabilirlik ve ödüller

Erdi, Mavikoy 10/10 olduktan sonra Demirocak için genel seviye 33'e kadar bekleme sorununu bildirdi. Tüm şehirlerde ilerleme yolu açık kalmalı. Isınma siparişleri ilk üreticinin birinci veya ikinci kademe ürünlerini tekrarlayarak ilerleme açığı yaratmamalı. Önceki düşük kademe korumaları ve mevcut bilet göstergesi korunacak.

Siparişin ürününe yakın dokunulduğunda ilgili tarif açılacak. Erdi teslim, sandık ve başarı için üç kısa oyun kaydı paylaştı. Masterland'in ürünleri, ödül miktarları ve sayaçları bu hareketlerin merkezinde olacak.

### 23 Aralık 2026 — Enerji göstergesi ve üretici titreşimi

Erdi, kalan sürenin enerji sayacının hemen altında görünmesini ve benzer göstergelerin bağlı oldukları sayaca yakın durmasını istedi. Üretim kutusuna kısa dokunuş çok hafif bir titreşim verecek. Hesap ekranında ses ve titreşim aynı bölümde ayrı ayrı açılıp kapanacak. Teslim akışı gerçek telefonda peş peşe işlemlerle de kontrol edilecek.

Erdi, titreşimi telefonun genel ayarının engellediğini doğruladı. Hafif darbe denemesinden sonra daha düşük şiddet istedi. Üreticiye kısa dokunuşta ve titreşim ayarı açıldığında tek bir seçim geri bildirimi kullanılacak.

### 23 Aralık 2026 — Karbasan ölçülerinin bütün şehirlere taşınması

Erdi, yalnız Karbasan ile sınırlı denemeyi bitirip tahta genişliği ve etkileşim standartlarını tüm şehirlere taşıma kararı aldı. Her şehir ayrı incelenecek. Mavikoy geçişi simüle edilecek. Yayın öncesi performans kontrolü mevcut oynanışı koruyacak. [Ortak şehir standardı](sehir-ekrani-standardi.md).

### 23 Aralık 2026 — Telefonda şehir ve Panayır denemesi

Erdi, telefonundaki test uygulamasında oynanabilir bütün şehirleri serbestçe gezmek ve Panayır kutularını açmak için 200 bilet istedi. Bu talep yalnızca test sürümü için geçerli.

### 23 Aralık 2026 — Kilitli üretici kutularındaki seviye etiketi

Erdi, tüm şehirlerde seviye şartı karşılanmamış üretici kutularında “Şehir 2” yerine “Seviye 2” yazılmasını istedi. Sayı, üreticinin açılacağı şehir seviyesini gösterir.

### 23 Aralık 2026 — Apple incelemesinden önce mobil temizlik

Erdi, yeni sürüm Apple incelemesine gönderilmeden önce kullanılmayan eski kod ve görsellerin temizlenmesini, yapılan değişikliklerin risk ve performans açısından topluca incelenmesini istedi.

### 23 Aralık 2026 — Avatarlar ve sürüm geçişinde kayıt sürekliliği

Erdi, avatarların yeni sanat yönüne göre yeniden üretilmesini istedi. Güncellemede öncelik, mevcut oyuncuların cihazda veya bulutta bıraktıkları şehirde aynı ürünlerle aynı tahta konumlarından devam edebilmesi. Paket temizliği görsel kaliteyi düşürmemeli.

### 23 Aralık 2026 — İnceleme öncesi telefon kontrolü

Erdi, güncel sürümü önce kendi telefonunda kontrol etmek istedi. Apple incelemesine gönderim bu kontrolün ardından vereceği onayı bekliyor.

### 23 Aralık 2026 — Telefon kontrolü ve Apple incelemesi

Erdi, iPhone'daki 63 numaralı denemeyi onayladı. Test modu kapatılarak yeni sürümün Apple incelemesine gönderilmesini, tüm mobil değişikliklerin ve gerekli dosyaların `main` dalına aktarılmasını istedi. Şehir turu ve test biletleri yalnızca ayrı deneme uygulamasında kalır.

Erdi, 1.0.13 için Apple onayının ardından otomatik yayının korunmasını istedi. Güncelleme yedi güne bölünmeden tüm kullanıcılara sunulacak.
