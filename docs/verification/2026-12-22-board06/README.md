# Oyun ekranı 06 · iOS Release kontrolü

22 Aralık 2026 tarihinde iPhone 16 Pro, iOS 18.6 simülatöründe yerel MasterlandQA Release derlemesi kullanıldı. Testler ayrı uygulama kimliği ve kaydedilmeyen örnek oyun durumlarıyla çalıştı. Görsellerdeki bakiyeler ve ilerleme test verisidir.

[Oyun kaydı](oyun-akisi.mp4) · [Karbasan](karbasan.png) · [Yeşildere](yesildere.png) · [Saklıkoy](saklikoy.png) · [İngilizce siparişler](siparisler-en.png)

## Son derlemenin kare süreleri

Üretim ve teslim örnekleri 60 FPS hedefine ulaştı. Birden çok hareketi arka arkaya çalıştıran iki testte hedef tutmadı. Bu sonuçlar fiziksel cihaz için performans onayı vermiyor.

| Senaryo | Süre | Kare aralığı sayısı | Ortalama FPS | 20 ms üstü | En uzun aralık |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Karbasan üretim ve birleşme](son-derleme/reveal-create-profile-animation-frames.json) | 8,12 sn | 487 | 60,00 | 0 | 16,67 ms |
| [Demirocak teslimi](son-derleme/reveal-orders-frames.json) | 1,10 sn | 66 | 60,00 | 0 | 16,67 ms |
| [Karbasan dokunma, sürükleme ve basılı tutma](son-derleme/reveal-create-frames.json) | 3,80 sn | 203 | 53,42 | 18 | 57,59 ms |
| [Yıldızkapı çift dokunma, sürükleme ve basılı tutma](son-derleme/reveal-merge-frames.json) | 3,80 sn | 196 | 51,58 | 16 | 68,00 ms |

Yalnızca yerel test derlemesinde çalışan `BoardFrameSample`, ilk üretim veya teslim işleminin sonucuyla Reanimated arayüz iş parçacığında kare aralıklarını toplamaya başlar. Örnek tamamlanınca tek seferde test dizinine yazar. Testler `mobile/qa/MasterlandTests.swift` içindeki `BoardInterfaceTests` sınıfındadır.

Karbasan'da [işlem günlüğü](son-derleme/animation-1797887838980.json) 20 üretimi ve 10 birleşmeyi doğruluyor. Bu yük testi 260 ms arayla doğrudan oyun motoruna komut gönderir. Demirocak'ta ilk siparişe çift dokunuldu, ikinci hazır sipariş kaldı. Ölçüm 840 ms'lik teslim hareketinin bitişini de kapsar.

Karbasan'daki karma test, siparişten bağımsız iki kar topunu bulmak için erişilebilirlik ağacını okur. Yıldızkapı'da sabit çiftin konumları önceden belirlendi. Her iki senaryoda da XCTest hareketleri gönderirken uygulamayı tekrar sorguladı. İki test farklı şehirler ve farklı tahta dolulukları kullandığından aradaki fark tek bir nedene bağlanamaz.

İlk açılışa göre zamanlanan denemede üretim 50,2 FPS, teslim 54,0 FPS verdi. Üreticiler ortak bir yerel animasyon saatine geçirildi. İçeriği değişmeyen kartların çizimi azaltıldı. [İlk hamleyle başlayan ölçüm](ilk-olcum/) ve [ara derlemenin verileri](ara-olcum/) ayrı tutuldu. Son derlemede sürükleme hareketi arayüz iş parçacığında izleniyor. Sonuçlar GPU'nun ekrana sunduğu gerçek kareleri, giriş gecikmesini veya fiziksel iPhone'un uzun süreli performansını ölçmez.

## Görsel ve işlevsel kontroller

- 300 otomatik test, TypeScript kontrolü ve altı Release arayüz testi geçti. Proje genelindeki lint kontrolü önceden bulunan 18 hata ve 10 uyarı nedeniyle geçmedi.
- On şehirde son hücrenin, üretici sırasının, şehir ilerlemesinin ve alt menünün çakışmadığı kontrol edildi. Yerleşim testleri yedi ekran boyutunu kapsıyor.
- Karbasan'da iki üretimle enerji 180'den 178'e indi. İki kar topu birleşince enerji değişmedi. Üreticiye basılı tutunca güç menüsü açıldı.
- İngilizce arayüzde siparişler, koleksiyon, şehir ayrıntısı, başarılar, şehirler, panayır ve market açıldı. Her birinden tahtaya dönüldü ve enerji aynı kaldı.
- Çizimdeki Depo yuvası mevcut Siparişler ekranına bağlandı. Yeşildere görüntüsünde farklı kart durumlarını sınayan örnek siparişler var.
- Video, son derlemedeki Karbasan ve Demirocak kayıtlarını birleştirir. Simülatör görüntüyü değişken kare hızında kaydetti. Yalnızca kesme, birleştirme ve boyut küçültme uygulandı. Kare süreleri video çekiminden bağımsız ölçüldü.
