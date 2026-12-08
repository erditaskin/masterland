# Tahta performansı doğrulaması

Başlangıç referansı, performans değişikliği uygulanmadan önceki yerel Masterland kodudur. App Store paketiyle birebir aynı kaynak olduğu ayrıca doğrulanmadıkça bu referansı mağaza sürümü olarak etiketlemeyin.

## Davranış kontrolü

Mobil dizinde `npm test` çalıştırılır. `board-behavior-baseline.test.ts` sabit zaman ve rastgele sayılarla sekiz oynanabilir şehrin hamle sonuçlarını, cüzdanını, görev sırasını ve kayıt içeriğini karşılaştırır. Dolu tahta, son boş hücre, son kademe ve Yıldızkapı üretici teslimi ayrıca sınanır. `local-save-retry.test.ts` geciken bir yazım sırasında yeni hamleleri kuyruğa alır ve son durumu yeni bir oyun deposundan yeniden yükler. Bu test, depolama arayüzünü taklit eder.

Performans değişikliği nedeniyle referans çıktılarını güncellemeyin. Önce farkı oluşturan hamleyi belirleyin. Release simülatöründe dokunma, sürükle-bırak, görev kartı ve hazır vurgularının görsel kontrolünü yapın.

## Fiziksel iPhone karşılaştırması

1. Başlangıç ve aday için aynı Release yapılandırmasını kullanın. İki build'in kaynak durumunu kaydedin. Ayrı QA kaydında Karbasan ve Yıldızkapı için aynı dolulukta, üreticisi hazır ve önceden hazırlanmış eşleşmeleri olan birer başlangıç kaydı oluşturun. Her tekrardan önce ilgili başlangıç kaydını geri yükleyin. Canlı oyuncu kaydını bu akışa bağlamayın.
2. Aynı iPhone, iOS sürümü, parlaklık, ses ve hareket ayarıyla karşılaştırın. Şarjı ayırın, cihazın başlangıç termal durumunu kaydedin ve koşular arasında aynı duruma dönmesini bekleyin. Ağ koşulunu aynı tutun.
3. Her şehir ve build için 60 saniye boşta bekleme, 30 üretici dokunuşu ve 15 geçerli birleşmeyi ayrı ölçün. Üretim ve birleşme hızını koşular arasında sabit tutun. Her senaryoyu üç kez çalıştırın. Engellenen hamleyi geçerli hamle olarak saymayın.
4. Instruments Time Profiler ile CPU süresini, Animation Hitches ile kare takılmalarını ve Allocations ile bellek tepesini kaydedin. Fiziksel cihaz ve iOS destekliyorsa Power Profiler ile güç ve termal durum kaydedin. Araçları her karşılaştırmada aynı ayarlarla çalıştırın.
5. Senaryo başına üç ölçümün ortancasını ve aralığını saklayın. Ölçüm farkı tekrarlar arasındaki oynaklık düzeyindeyse kazanç iddia etmeyin. Her adayda tek optimizasyon uygulayın. Davranış, görünüm veya dokunma hissinde fark varsa ya da ölçülebilir kazanım yoksa adayı yayınlamayın.

7 Aralık 2026'da fiziksel iPhone Instruments listesinde çevrimdışıydı. Cihaz ölçümü alınmadı.

## 7 Aralık 2026 — Fiziksel cihaz ön ölçümü

iPhone 13 Pro'da ayrı paket kimlikli Release QA çalıştırıldı. Canlı uygulamanın kaydına yazılmadı. İki sunum tahtası aynı cihazda üçer kısa boşta pencerede ölçüldü. Time Profiler örnek ağırlığına göre Karbasan medyanı tek çekirdeğin %45,3'ü, Yıldızkapı medyanı %43,4'ü düzeyindeydi. Karbasan'da ayrı bir koşuda 4,6 saniyede 12 üretim doğrulandı ve aynı yöntemle %44,3 ölçüldü. Bunlar kısa QA ölçümleridir. Şehirlerin envanteri ve görev durumu farklıdır. Sunum modu normal kalıcı yazım yolunu çalıştırmaz.

Boşta Karbasan örneklerinde ana iş parçacığında DisplayLink, Reanimated ve React Native çizim ağacı çağrıları sık görüldü. Animasyon katmanı için kontrollü karşılaştırma adayı oluştu. Bu ölçümle bir termal neden, animasyonun tek başına maliyeti veya optimizasyon kazancı belirlenmedi.

## 7 Aralık 2026 — Karbasan üretici parıltısı A/B ölçümü

Aynı iPhone ve aynı Karbasan sunum kaydında parıltı açık ve kapalı üçer kez ölçüldü. `masterland-reveal://presentation-review/reveal-create` ve `masterland-reveal://presentation-review/reveal-create-sparks-off` aynı oyun kaydını yükler. İkinci bağlantı yalnız yerel test derlemesinde çalışır. Parıltı dışında kar, görev vurguları, üreticiler ve tahta aynı kalır. Time Profiler'da her sabit pencereden yedi saniye kullanıldı. Yüzdeler, tek çekirdek kapasitesine göre örnek ağırlığıdır.

- Mevcut uygulama. Açık %44,79 / %44,77 / %44,64. Kapalı %34,43 / %35,41 / %36,10. Medyan farkı 9,36 yüzde puanı.
- Görünmez fazda sabit türetilmiş değer adayı. Açık medyan %45,83, kapalı medyan %34,90.
- Animasyonu doğrudan metin bileşenine taşıyan aday. Açık medyan %44,93, kapalı medyan %35,41.

İki aday da tekrarlanabilir CPU kazancı göstermedi ve geri alındı. Parıltının kullanım maliyeti bu QA koşulunda ölçüldü. Bu ölçüm ısınma veya pil etkisini doğrulamaz. Canlı sürüme değişiklik yapılmadı.

## 7 Aralık 2026 — Tahta çizim önbelleği

Karbasan QA tahtası her koşuda aynı başlangıç kaydından açıldı. iPhone 13 Pro'da Device Hub üzerinden aynı üreticiye 30 dokunuş uygulandı. Mevcut üretim rastgeleliği korundu, bu yüzden ürünlerin hücre konumları koşudan koşuya değişebilir. Profil CPU örnek ağırlığını gösterir. Üretim dışındaki etkileşimler ölçüm penceresinin dışındadır.

- Referans iki ölçüm. CPU 10,395 s ve 8,157 s. Dokunuş pencereleri 10,76 s ve 10,56 s.
- Aday iki ölçüm. CPU 4,621 s ve 4,598 s. Dokunuş pencereleri 10,49 s ve 10,49 s.

Aday, tahta arka planını ve çerçevesini geometri veya tema değişene kadar, dokunma alanı koordinatlarını geometri değişene kadar yeniden kullanır. Görev vurgusu yalnız ilgili hücrenin girdileri değiştiğinde yeniden çizilir. Fiziksel QA kontrolünde referans ve adayın birer koşusunda enerji 180'den 150'ye düştü. Yerel çalışma alanında TypeScript kontrolü ve 286 test geçti. Kayıt yazımı, ısınma ve pil tüketimi bu sunum ölçümünün dışındadır.

## 7 Aralık 2026 — Üç şehirde Release tahta doğrulaması

Kayıp simülatör kaydı yerine aynı iPhone 16 Pro ve iOS 18.6 yapılandırmasıyla kalıcı cihaz oluşturuldu. Yeni UDID `17584765-8961-4205-8ADE-57BD493A0303`.

`BoardRenderingReleaseTests`, Karbasan, Yelepınar ve Yıldızkapı'da altı üretimi, enerji farkını, tahta geometrisini, doğru ürünün oluştuğu sürükle-bırak birleşmesini ve ilgili hazır veya kısmi görev vurgusunu doğruladı. Yelepınar sunum kaydında ilk hamlenin açtığı mevcut iki şehir daveti kapatıldıktan sonra seri üretim koşusu yapıldı. Üç son durum ekran görüntüsü incelendi. Dağıtım yapılmadı.

## 7 Aralık 2026 — Karbasan animasyon ve yerel yazım ayrıştırması

Aynı iPhone 13 Pro'da, aynı başlangıç tahtası ve sabit üretim yerleşimiyle dokuz koşu yapıldı. Her koşu 20 üretim ve 10 birleşme tamamladı. Ses her koşuda kapalıydı. Profil tek çekirdeğe göre CPU örnek ağırlığını gösterir.

- Azaltılmış hareket ve yerel test yazımı kapalı. Medyan CPU %23,62, ana iş parçacığı %3,35.
- Normal animasyonlar açık ve yerel test yazımı kapalı. Medyan CPU %47,31, ana iş parçacığı %36,86.
- Azaltılmış hareket ve izole AsyncStorage yazımı açık. Medyan CPU %25,32, ana iş parçacığı %3,20. Üç koşuda da 30 yazım tamamlandı. Her koşunun toplam serileştirme zamanı 7,53–11,01 ms, asenkron yazım dönüşlerinin toplam beklemesi 1,49–1,53 saniyeydi. Bu süreler asenkron uçtan uca beklemeyi gösterir.

Disk koşusu tam QA kayıt yükünü ayrı bir anahtara yazdı. Canlı kayıt, bulut akışı ve şarjdan bağımsız güç ölçümü kapsam dışıdır. Instruments termal durumu tüm iz boyunca Fair gösterdi. Kısa profil, animasyonların daha büyük CPU yükü olduğunu gösterir ve ısının bileşen bazında miktarını vermez.

Ölçümden ayrı bir Device Hub koşusunda 24 üretim, dört kardan adam gövdesi birleşmesi ve yeşil ısınma siparişi doğrulandı. Enerji 180'den 156'ya indi. Teslimle altın 4.200'den 4.614'e çıktı ve şehir ilerlemesinde kalan XP 4.500'den 2.700'e düştü.

## 7 Aralık 2026 — Karbasan kar, parıltı ve grow profili

iPhone 13 Pro'da aynı Karbasan QA kaydıyla her koşuda 20 üretim ve 10 birleşme yapıldı. Ses ve disk yazımı kapalıydı. Bir seferde yalnız bir efekt kapatıldı. Grow koşularında hazır görev rengi ve çerçeve vurgusu açık kaldı. Time Profiler yüzdeleri tek çekirdek kapasitesine göredir.

- Referans, tüm efektler açık. CPU %68,72 / %84,79 / %72,74, medyan %72,74.
- Kar kapalı. CPU %48,43 / %48,89 / %48,06, medyan %48,43.
- Üretici parıltısı kapalı. CPU %64,16 / %48,40 / %57,02, medyan %57,02.
- Grow kapalı. CPU %68,07 / %71,54 / %47,39, medyan %68,07. Üçüncü koşu ayrı bir izde alındı ve sonuçlar değişken.

Kar katmanları iOS native animasyon sürücüsüne taşındı. Parçacıklar, hız, opaklık ve düşüş yönü korundu. Yatay hareketin örneklenmesinden kaynaklanan en büyük teorik fark 0,005 pt'nin altında. Aynı iPhone'da tüm efektler açıkken aday CPU %46,50 / %47,21 / %46,44, medyan %46,50. Kar kapalı kontrol medyanı %49,91. Tüm efektler açıkken medyan farkı 26,24 yüzde puanı. Ana iş parçacığı medyanı %51,79'dan %36,02'ye indi. Bu kısa profilde cihaz sıcaklığı ve güç tüketimi ölçülmedi.

TypeScript kontrolü ve 287 test geçti. Aday fiziksel cihaza Masterland QA olarak kuruldu ve Karbasan test tahtası açıldı.

## 7 Aralık 2026 — Karbasan pil ve termal durum karşılaştırması

Aynı iPhone 13 Pro'da şarj kablosu çıkarılarak Wi‑Fi üzerinden Instruments Power Profiler çalıştırıldı. İki QA paketinde aynı Karbasan kaydı başlangıca döndürüldü. Her paket sekiz turda 160 üretim ve 80 birleşme tamamladı. Etkin hamle pencerelerinde ekran parlaklığı iki pakette de %52 idi.

- Önceki paket. Etkin pencerelerde medyan sistem pil tüketim hızı %39,71/saat. Termal iz Serious başladı, 12,2. saniyede Fair oldu ve 37,2. saniyede Serious'a döndü.
- Kar optimizasyonu. Medyan sistem pil tüketim hızı %40,68/saat. Termal iz boyunca Serious görüldü.
- Aynı sıra numaralı ve bütünüyle Serious olan son beş tur karşılaştırıldığında medyan %38,96/saat ve %40,52/saat oldu.

Power Profiler'ın pil hızı tüm cihazı kapsar ve kısa etkin pencerelerdeki tüketim hızıdır. Termal kayıt iOS'un kademeli durumunu gösterir. Kasa sıcaklığı ölçülmedi. Bu koşu pil tüketiminde iyileşme veya ısınmada düşüş doğrulamadı. Paketler önce referans, sonra aday sırasıyla ölçüldü ve referansın termal durumu koşu içinde değişti. Aday paket iPhone'da bırakıldı ve Karbasan test tahtası açıldı.

### Ekran paylaşımı olmadan kullanıcı koşusu

Yerel iPhone Release QA paketinde Karbasan test tahtası açıkken uygulama kendi alanında oturuma özel bir JSON günlüğü oluşturur. Ön planda 30 saniyede bir pil seviyesi ve şarj durumu, ekran parlaklığı, düşük güç modu, iOS termal kademesi ve başarılı üretim/birleşme sayaçları kaydedilir. Uygulama arka plana geçince periyodik örnekleme durur, durum geçişi kayda girer. İlk fiziksel cihaz örneğinde termal durum Nominal, pil %100 ve şarj bağlantısı kesik olarak doğrulandı. Günlük yereldir. Pil yüzdesi kısa seanslarda kaba çözünürlüklüdür. Termal kademe kasa sıcaklığını derece olarak vermez.

Logger doğrulamasında önceki sürümün test bağlantısıyla açılan oturumda kayıt başlattığı, simgeden yeniden başlatılınca ise normal kayda dönebildiği görüldü. Yerel performans QA paketi simgeden açıldığında artık Karbasan test tahtasına girer. İlk başarılı dosya yazımı ekranda kayıt göstergesini açar. İlk üretim ve ilk birleşme ayrıca kaydedilir. Fiziksel iPhone'da simgeden açılış, 4 üretim ve 2 birleşme dosyadan doğrulandı. Arka plana geçiş ve dönüşte sayaçlar korundu. Doğrulamadan sonra Device Hub kapatıldı.
