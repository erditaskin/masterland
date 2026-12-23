# Usta Tezgâhı · Şehirler ve oyun sayfaları

22 Aralık 2026 · iPhone 16 Pro · iOS 18.6 · 1206 × 2622 px · Yerel Release QA paketi

## Ekranlar

| Şehirler | Atlas | Şehir özeti |
| --- | --- | --- |
| [![Şehirler](cities.jpg)](cities.jpg) | [![Atlas](atlas.jpg)](atlas.jpg) | [![Şehir özeti](town.jpg)](town.jpg) |
| Panayır | Sandık açılışı | Biletler |
| [![Panayır](fair-full.jpg)](fair-full.jpg) | [![Sandık](surprise.jpg)](surprise.jpg) | [![Biletler](wallet.jpg)](wallet.jpg) |
| Sıralama | Profil ve avatar | Hesap |
| [![Sıralama](ranking.jpg)](ranking.jpg) | [![Avatar](profile-edit.jpg)](profile-edit.jpg) | [![Hesap](settings.jpg)](settings.jpg) |

[Atlas şehir detayı](atlas-detail.jpg) · [Demirocak](demirdere.jpg) · [Başarılar](achievements.jpg) · [Koleksiyon](collection.jpg) · [Siparişler](orders-page.jpg) · [Ayarlar](options.jpg)

Görüntüler farklı test kayıtlarından alınan simülatör ekranlarının JPEG dışa aktarımlarıdır. Sunucuya bağlı giriş düğmeleri yerel test paketinde pasif görünebilir. Canlı hesap, gerçek satın alma ve bulut eşitlemesi denenmedi.

## Doğrulama

- TypeScript ve 305 otomatik test geçti. Yerel Release üzerinde [BoardInterfaceTests](../../../mobile/qa/MasterlandTests.swift) sınıfındaki 13 farklı senaryo test turlarında geçti.
- On şehirde ilk hücre (25, 249) pt, son hücrenin sağ alt köşesi (377, 670,33) pt. Üretim alanı 674 pt, şehir seviyesi 790 pt yüksekliğinde başlıyor. Bilet sayfalama, doğru ürünleri tüketme, çift dokunmada tek ödeme, taşıma, birleştirme ve basılı tutma denendi.
- Atlasın yakınlaştırma, uzaklaştırma, şehir seçme ve dönüş adımları geçti. Panayırda ilk sandık sürpriz ödül verdi. Ardışık iki açılışta 300 bilet önce 296, sonra 292 oldu.
- Sıralamada ileri, geri, kendi sırasına gitme ve avatar seçme denendi. Hesap sayfasından profil düzenleyiciye girildi. Azaltılmış hareket açılıp kapatıldı.
- Karbasan sabit sahnesi [kilitli çizime](../../../design/karbasan-v01/01-Karbasan-1206x2622.png) karşı özgün PNG üzerinden [ölçüldü](karbasan.json). Kanal başına en fazla 8/255 farkla ekran %99,6503, cüzdan %99,1413, bilet %99,9222. Tahta, üretim rafı ve alt menü bu tolerans içinde %100. Diğer sayfalarda onaylı piksel referansı yok.

## Kare süreleri

| Ölçüm | Ort. FPS | En uzun aralık (ms) | 33,3 ms üzeri |
| --- | ---: | ---: | ---: |
| Şehir listesi | 51,82 | 61,8 | 1 |
| Şehir özeti | 54,29 | 47,3 | 1 |
| Hesap | 51,82 | 68,0 | 1 |
| Panayır | 57,27 | 33,3 | 1 |
| Sandık açılışı | 60,00 | 16,7 | 0 |
| Karbasan, 20 üretim ve 10 birleşme | 60,00 | 16,7 | 0 |
| Karbasan teslimi | 60,00 | 16,7 | 0 |
| Demirocak teslimi | 60,00 | 16,7 | 0 |
| Karbasan, beş ayrı dokunma ve sürükleme | 59,87 | 28,6 | 0 |
| Yıldızkapı, beş ayrı dokunma ve sürükleme | 59,78 | 23,9 | 0 |
| Karbasan, kesintisiz karma giriş | 50,53 | 88,9 | 11 |
| Yıldızkapı, kesintisiz karma giriş | 48,16 | 86,3 | 12 |

[Örnekler](frames.json) yalnızca yerel QA senaryolarında Reanimated arayüz iş parçacığının ardışık kare çağrıları arasındaki sürelerden hesaplandı. FPS için toplam aralık sayısı toplam saniyeye bölündü. Sayfalarda ilk 350 ms, sandıkta ilk 1120 ms, seri üretim ve birleşmede 8100 ms izlendi. Şehir listesi ilk denemede 150,2 ms'ye çıktı. Tam harita yüklemesi ve ikinci yerleşim turu kaldırıldı. Açılışlarda gecikme hâlâ görülebiliyor.

Karma giriş senaryolarına XCTest hareket sentezi ve erişilebilirlik kontrolleri de dahildir. Tekil hareketlerde sorgular örnek aralığının dışında tutuldu. Bu süreler fiziksel cihazda gösterilen kareleri, dokunma gecikmesini, ısınmayı veya pil tüketimini ölçmez.
