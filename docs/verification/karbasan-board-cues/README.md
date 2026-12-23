# Tahtada seçim, birleşme ve teslim

23 Aralık 2026 · iPhone 16 Pro simülatörü · iOS 18.6 · Yerel Release

[Solda önce, sağda sonra](Karsilastirma.jpg) · [Karbasan](Karbasan.jpg) · [Seçili ve teslime hazır](Secili-hazir.jpg) · [On şehir](Sehirler.jpg) · [Video](Tahta.mp4) · [Kare süreleri](frames.json)

## Görünüm ve davranış

Seçili ürünün altın köşeleri üç kez içeri çekilip açılıyor. Aynı anda birleşebilen kopyaların mor çerçeveleri ışık şiddetini değiştiriyor. Parmak uygun bir hedefin üstüne gelince çerçeve kalınlaşıyor. Son seviyede aynı üründen iki tane olsa da birleşme işareti çıkmıyor. Geçerli eşler gösterilirken bekleme ipucu başka bir çift önermiyor.

Yeşil tik, görünür görevlerin tesliminde kullanılacak ürünleri gösteriyor. Fazladan kopyalar işaretsiz kalıyor. Bir ürün aynı anda seçili veya birleştirilebilir olduğunda tik de okunabiliyor. Henüz teslim edilemeyen görevlerin mevcut parçalarında daha koyu, tiksiz bir çerçeve var.

Hareketi Azalt açıkken işaretler sabit. Karbasan'da farklı zamanlarda alınan iki görüntünün 1056 × 1264 piksellik tahta bölümleri birebir eşleşti. Animasyonlar bittiğinde işaretler görünür kalıyor. Görev işaretleri mevcut ortak saatle, seçim ve tüm eşler tek bir kısa Reanimated döngüsüyle çalışıyor. Sürükleme başladığında hedefler bir kez hesaplanıyor. Parmak hareketi başına React güncellemesi yapılmıyor.

## Kontroller

- TypeScript ve 313 otomatik test geçti. Yeni test, üç kaynak hücrenin 48 olası hedefini oyun motorundaki gerçek hamlelerle karşılaştırdı.
- Yerel Release üzerinde seçme, seçimi kaldırma, dokunarak ve sürükleyerek birleştirme, boş hücreye taşıma, sipariş teslimi, artan kopya, seri üretim, uzun basma ve Hareketi Azalt sınandı.
- Ortak şehir testi on şehirde tahta, üretici ve ustalık alanlarının sınırlarını doğruladı. Aynı turda her şehirde seçim, hazır çifti bulunan dokuz tahtada da birleşme hedefi kontrol edildi. Karbasan'ın çoklu eşleri ayrıca dolu test tahtasında denendi.
- İşaret bileşenleri ve testlerde ESLint geçti. App.tsx içindeki tahta rehberinde önceden bulunan Date.now() ve language bağımlılığı bulguları sürüyor.

## Ölçüm

Yerel test sürümündeki [ölçüm bileşeni](../../../mobile/src/ui/BoardFrameSample.tsx), Reanimated UI iş parçacığının kare aralıklarını topladı. Her dokunuşta basıştan bırakmanın 500 ms sonrasına kadar, teslimde ise ödülden itibaren 1,85 saniye ölçüldü. Video ayrı bir turda kaydedildi. Sonuçlar fiziksel cihazın ekran yenileme veya pil tüketimi ölçümü değildir.

| İşlem | Ortalama FPS | P95 (ms) | En uzun (ms) | 20 ms üstü |
| --- | ---: | ---: | ---: | ---: |
| Seçim, standart tur | 59,67 | 16,67 | 19,80 | 0 |
| Taşıma | 59,85 | 16,67 | 22,15 | 1 |
| Sürükleyip birleştirme | 60,00 | 16,67 | 16,67 | 0 |
| Seçim, uzun tur | 59,32 | 16,67 | 23,21 | 1 |
| Uzun sürükleme, kar topu | 59,93 | 16,67 | 21,22 | 1 |
| Uzun sürükleme, süs | 60,04 | 16,67 | 16,67 | 0 |
| Teslim 1 | 58,92 | 16,67 | 44,76 | 2 |
| Teslim 2 | 60,00 | 16,67 | 16,67 | 0 |
| Teslim 3 | 60,00 | 16,67 | 16,67 | 0 |

Seçim, taşıma ve birleştirme için 816 kare aralığında ortalama 59,93 FPS ölçüldü. İki uzun sürüklemenin toplamı 59,99 FPS. Teslimlerin toplamı 59,64 FPS. İlk teslimde 44,76 ms süren bir kare vardı. İki tekrarda 20 ms'yi aşan kare görülmedi. Dokuz ölçümün tamamı 19,18 saniye, 1148 aralık ve 59,84 FPS. Ortalama, aralık sayısının toplam süreye bölünmesiyle hesaplandı.

Ham veride `baseline` önceki görünümü, `first` ilk uygulamayı gösterir. Son pakette `final` standart turu, `long` iki uzun sürüklemeyi içeren turu, `repeat` iki ek teslimi gösterir. İlk iki grup son ortalamaya katılmadı. Video, simülatörün değişken kare sürelerini koruyor. Dosyanın ortalaması yaklaşık 26 FPS. Hareketlerin sırasını ve görsel ayrımı incelemek için kullanılabilir.
