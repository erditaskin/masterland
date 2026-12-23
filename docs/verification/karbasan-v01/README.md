# Karbasan · iPhone 16 Pro

22 Aralık 2026. [Ölçüm referansı](../../../design/karbasan-v01/01-Karbasan-1206x2622.png) 1206 × 2622 px, sRGB. Referansın SHA-256 değeri `77d662726a6b2e547218d7c2ba1fa4d8b9a3c1b93d0ce0039cba16e03f74bbe3`.

## Tekrar ölçme

Release yerel QA paketinde `masterland-reveal://presentation-review/reveal-workbench-still` Türkçe sabit sahneyi açar. Hareketli karşılığı `masterland-reveal://presentation-review/reveal-workbench`. İki bağlantı da geçici kayıt kullanır. Karşılaştırma ekranında 48 hücrenin 27’si dolu. Sipariş için 14 ve 27 numaralı hücreler kullanılır. 36 numaralı hücredeki diğer kardan adam korunur. Hücreler sıfırdan sayılır.

Ölçümü mobil uygulama klasöründe çalıştırın.

```sh
device=17584765-8961-4205-8ADE-57BD493A0303
xcrun simctl openurl "$device" masterland-reveal://presentation-review/reveal-workbench-still
sleep 4
xcrun simctl io "$device" screenshot /tmp/karbasan-check.png
node scripts/compare-workbench.cjs /tmp/karbasan-check.png
```

Karşılaştırıcı boyutları değiştirmez. Her pikselin kırmızı, yeşil ve mavi kanallarının her biri için en çok 8/255 fark kabul edilir. Ekran ve beş bölge ayrı ölçülür. Herhangi birinde uyum %99’un altındaysa komut başarısız olur. Canlı enerji sayacı ve sistem göstergesi dahil tüm ekran hesaba katılır.

## Kontroller

TypeScript ve 305 otomatik test geçti. Karbasan testleri siparişin tam bir kez ödenmesini, doğru iki ürünün tüketilmesini, diğer ürünün kalmasını, depoyu, 48 hücreyi ve deneme ekranlarının dağıtım sürümlerinde açılmamasını kapsıyor. Bu kontroller dokunma gecikmesini ölçmez.

Kare örneği yalnızca yerel QA sürümünde yazılır. `reveal-create-profile-animation` 20 üretim ve 10 birleşmeyi tetikler. `reveal-workbench` üzerindeki ilk teslim için 1850 ms'lik örnek toplanır. Reanimated ölçümü arayüz iş parçacığının geri çağrı aralığıdır. Örnek sonunda ortalama FPS, kare aralıklarının 95. ve 99. yüzdelikleri, 20 ms ile 33,3 ms üzerindeki aralıkların sayısı ve en uzun aralık kaydedilir. 60 FPS kabulü için [planda](../../../design/karbasan-v01/Plan.md) belirtilen üçer 30 saniyelik fiziksel cihaz ölçümleri gerekir.

## Simülatör sonucu

[Release ekranı](karbasan.png) ve [piksel sayıları](metrics.json) iPhone 16 Pro, iOS 18.6 ve Türkçe yerel QA sürümünden alındı. Sistemin ekran görüntüsü ve tasarım dosyası sRGB profilinde.

| Alan | Uyum | Tolerans dışında kalan piksel |
| --- | ---: | ---: |
| Ekran | %99,6498 | 11.074 |
| Üst çubuk | %99,1413 | 1.367 |
| Sipariş bileti | %99,9222 | 146 |
| Tahta | %100 | 0 |
| Üreticiler | %100 | 0 |
| Alt çubuk | %100 | 0 |

İlk ölçümde üst çubuk %91,9173 ve bilet %97,0151 düzeyinde kaldı. Yazıların boyutları ve konumları düzeltildi. Cüzdan, enerji, ödül ve seviye sayıları oyun verisinden gelen rakamlarla diziliyor. Son ölçümde altı alan da %99 eşiğini geçti. Bu sonuç sabit sahneye aittir. Farklı bakiyeler, diller ve animasyon anları ölçüm kapsamının dışındadır.

## Karbasan hareketleri

[Üç koşunun ham ölçümleri](frames.json) yerel iPhone 16 Pro Release simülatöründen alındı. İlk beş satırda her hareketin ardından yarım saniye daha ölçülür. Sonraki erişilebilirlik sorgusu bu aralığın dışındadır. Üretim testi 8,1 saniye, teslim testi 1,85 saniye ve karma test 3,8 saniye sürer. Kısa ölçümlerde zaman damgaları nedeniyle 60'ın biraz üzerinde değer görülebilir.

| Etkileşim | 1. tur FPS | 2. tur FPS | 3. tur FPS | Toplu FPS | En uzun kare (ms) | 33,3 ms üzeri |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ürüne dokunma | 58,18 | 58,96 | 58,23 | 58,46 | 34,53 | 2 |
| Boş hücreye sürükleme | 59,88 | 57,98 | 59,79 | 59,21 | 48,33 | 2 |
| Sürükleyerek birleştirme | 60,15 | 59,66 | 60,15 | 59,99 | 24,66 | 0 |
| Üreticiye çift dokunma | 60,04 | 60,31 | 59,76 | 60,04 | 19,18 | 0 |
| Üreticiye basılı tutma | 60,05 | 59,87 | 59,76 | 59,89 | 20,42 | 0 |
| 20 üretim ve 10 birleştirme | 60,00 | 59,88 | 60,00 | 59,96 | 35,06 | 1 |
| Çift dokunmayla teslim | 58,38 | 58,92 | 57,84 | 58,38 | 59,88 | 4 |
| Ekran sorguları içeren karma test | 50,79 | 49,47 | 50,26 | 50,18 | 86,44 | 34 |

Toplu FPS, üç turdaki toplam kare aralığı sayısının toplam saniyeye bölümüdür. Karma testte iki üretim, birleştirme ve güç menüsü arasında XCTest hücre etiketlerini ve enerji bakiyesini sorgular. Bu sorguların etkisi ayrıştırılmadı. Hiçbir uzun kare sonuçtan çıkarılmadı. Fiziksel iPhone'da ekrana sunulan kareler, ısınma sonrası performans ve dokunma gecikmesi henüz ölçülmedi.

## Arayüz testleri

Release testlerinde dokuz farklı senaryo geçti. İlk sekiz senaryoda on şehrin tahta yerleşimi, Türkçe ve İngilizce etkileşimler, menüden dönüşler, üretim, güç menüsü, sürükleme, birleştirme ve teslim kontrol edildi. Karbasan'da bilet değişimi ve çift teslim denemesi doğrulandı. Son turda bağımsız Karbasan dokunma testi eklendi. Bunu tekrarlamak için yerel QA sürümündeki `reveal-workbench-input` sahnesi ve `BoardInterfaceTests.testWorkbenchInput` kullanılır.
