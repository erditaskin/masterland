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
