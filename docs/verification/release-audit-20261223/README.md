# Masterland iOS yayın öncesi incelemesi · 23 Aralık 2026

İnceleme yerel mobil çalışma ağacında yapıldı. App Store Connect'e yükleme, imzalı arşiv, fiziksel cihaza kurulum ve canlı servis değişikliği yapılmadı.

## Yayın öncesinde açık kalanlar

- **Sürüm ve derleme numarası.** `mobile/app.json` daha önce gönderilen 1.0.12 (37) değerlerini taşıyor. Yeni adayın numaraları arşivden önce belirlenmeli.
- **Üretim yapılandırması.** Yerel `ios:store-release` komutu `EXPO_PUBLIC_APP_STORE_PURCHASES_ENABLED` değerini ayarlamıyor. Arşivde istenen satın alma ayarı ve Apple ortam yönlendirmesi doğrulanmalı. TestFlight betiği kanalı da değiştirdiği için üretim ortamı yerine kullanılamaz. Bu incelemede ödeme veya canlı reklam işlemi başlatılmadı.
- **Yeniden üretilebilirlik.** İnceleme anında Metro çıktısında bulunan 293 asset ve 17 kaynak dosyası Git tarafından izlenmiyordu. [Liste](untracked-runtime.txt) mobil dizine görecelidir. Bu dosyalar Git tarafından yok sayılmıyor. Çalışma ağacındaki diğer değişikliklerle birlikte sürüme dahil edilmeleri gerekiyor. Git dizini ve commit geçmişi değiştirilmedi.
- **Açılış süreleri.** Şehirler, Hesap ve Panayır açılırken bazı kareler 33 ms üzerinde. Fiziksel cihazda son adayla güç, ısınma ve ilk açılış kontrolü yapılmadı.

## Bulunan ve düzeltilen sorunlar

1. **Kayıt kaybı.** 54 ürünlü eski tahta normal kayıt açılışında altı ürün kaybedebiliyordu. Sezon etkinleşirken eski depo temizlenir. Taşan tahta ürünleri artık kayıt dizisinin kalan hücrelerinde korunur. Birleştirme ve teslimle açılan yerlere sırayla dönerler. Görünmeden siparişe sayılmazlar. Eski depo içeriği, 29 Kasım'daki karara göre taşınmıyor. Test yükleme, birleşme, teslim, diske yazma ve tekrar yüklemeyi kapsıyor. Önceden silinmiş bir ürünü bu değişiklik kurtaramaz.
2. **Üreticinin boş görünmesi.** Başka şehirde bekleme süresi dolduğunda dönüşte üretici ilk hamleye kadar pasif kalabiliyordu. Hedef şehrin süresi dolan üreticileri geçiş anında yenileniyor. Önceki kayıt nesnesi değişmiyor.
3. **Yanlış yapılandırma.** Üretim kanalı ile test kredileri aynı anda seçilirse Expo yapılandırması hata veriyor. Yerel şehir turu ve 200 bilet normal kullanıcı kaydından ayrı.
4. **Gereksiz iş.** Şehir ve üretici aramalarında katalog indekslendi. Tahta kılavuzu mevcut sipariş ilerlemesini kullanıyor. Açılış kaynakları tek seferde yükleniyor. Şehir kartları kademeli oluşturuluyor. Profilin alt bölümü ve sayfa içeriği düşük öncelikli React güncellemeleriyle hazırlanıyor.
5. **Yanıltıcı ölçüm.** Tahta kıyaslama betiği görünür alanın dışındaki 53. indeksi kullanıyordu. Şimdi son oynanabilir hücreyi hesaplıyor. Her hamlede taşınan ürün kimliğini kontrol ediyor.

## Paket ve dosya temizliği

| iOS üretim çıktısı | Önce | Sonra |
| --- | ---: | ---: |
| Metro asset sayısı | 652 | 502 |
| Sıkıştırılmamış asset boyutu | 182.140.071 bayt | 91.916.053 bayt |
| Hermes kodu | 4.833.713 bayt | 4.741.720 bayt |

Aynı Expo iOS ayarlarıyla `export:embed --dev false --minify false` ve Hermes `-O` çalıştırıldı. Üretim kanalında test modu kapalı, satın alma yönlendirme bayrağı açık seçildi. Boyutlar App Store indirme boyutunu ölçmez. Önceki çıktıda da görülen 32 Hermes global değişken uyarısı aynı kaldı. ESLint uyarısı yok.

- [Paket karşılaştırması](package-size.json) %49,54 asset azalması gösteriyor. Son paketteki 502 dosyanın tamamı eski çıktıdaki aynı yolun içeriğiyle bayt düzeyinde eşleşti.
- [Paketten çıkarılan 150 dosyanın](unbundled.txt) 28'i tasarım referansı ve araç girdisi olarak depoda korundu. [Mobil dizinden kaldırılan 450 dosya](removed-assets.tsv) toplam 160.759.683 bayt. İki liste kesiştiği için boyutlar toplanmamalı.
- Eski tahta, görev kartı, üretici ve şehir çizim kodları temizlendi. Saklıkoy'da 40 aktif ürün için hiçbir zaman seçilmeyen ikinci görsel dizisi kaldırıldı. Kullanılmayan Swift kayıt çözücüsü kaldırıldı. Canlı kayıt geçişi korunuyor. Testlerin kullandığı reklam politika modülü Metro dışında tutuluyor.
- Git'te bulunmayan veya yerelde değiştirilmiş kaldırılan dosyalar mobil depo dışında özel bir geri dönüş arşivinde saklandı.

## Doğrulama

- Strict TypeScript, ESLint, `git diff --check`, 328 Node testi ve 6 tasarım referansı testi geçti. Yeni test 10 şehirde 50 üreticiyi ve 395 ürünün hem tahta hem menü görsel sınırlarını denetliyor. Görsel eşlemeleri temizlik öncesiyle aynı.
- Yerel ErdAPI kayıt şemasında sentetik verilerle 92 doğrulama geçti. Tüm şehirler, ürün grupları, üretim, birleşme, titreşim tercihi ve kutu açma kapsandı. Ayrıca test kaydının reddedildiği doğrulandı. Ayrı bir denemede her şehir için 48, 49, 54, 56 ve 63 ürünlü kayıtlar yüklendi. Bu 50 senaryoda birleşme öncesi ve sonrası yerel API şeması, ürün sayısı ve ilk bekleyen ürünün konumu doğrulandı.
- [İlerleme simülasyonu](progression.tsv) erken oyun XP desteği açık ve kapalı çalıştırıldı. İki koşulda da dokuz geçiş tamamlandı. Mavikoy 10/10 sonunda 14.760 veya 25.120 altın vardı. Demirocak geçişi 7.500 altın tuttu. Bakiye özellikle sıfırlandığında ısınma siparişleri olmadan 30 kısa teslimle geçiş sağlandı. Bu son senaryoda tempo hâlâ yavaş. Ekonomi değişmedi.
- iPhone 16 Pro, iOS 18.6 üzerinde ayrı Release QA uygulaması ve yerel Hermes paketi kullanıldı. Temizlikten sonra 11 XCTest akışı geçti. Son kayıt düzeltmesini takiben 7 akış geçti. İki koşuda [14 farklı UI senaryosu](ui-tests.json) doğrulandı. On şehrin tahta ve üretici ekranları ayrıca gözle incelendi. Otomasyonun kapsamı gerçek ödeme veya fiziksel dokunsal geri bildirim içermiyor.

## Kare süreleri

[Ölçüm verileri](simulator.json) her sürüm için iki simülatör turunun süre ağırlıklı ortalamasını içerir. Sayfa açılış penceresi 450 ms, seri teslim penceresi yaklaşık 3,45 saniyedir. Reanimated arayüz iş parçacığı kare aralıkları kaydedildi.

| İşlem | Önce FPS | Son FPS | Son en uzun kare |
| --- | ---: | ---: | ---: |
| Üç seri teslim | 60,00 | 60,00 | 16,7 ms |
| Sekiz üretim ve dört birleşme | 60,00 | 60,00 | 16,7 ms |
| Şehirler | 52,22 | 54,44 | 53,0 ms |
| Hesap | 52,36 | 54,44 | 55,1 ms |
| Panayır | 56,67 | 56,67 | 52,9 ms |
| Şehir özeti | 56,67 | 58,89 | 33,3 ms |

Her iki son turda üç teslimin üçü de tamamlandı. Kısa örnekler cihaz FPS garantisi vermez. Panayır'ın en uzun karesi önceki 48,5 ms değerinin üzerinde kaldı.
