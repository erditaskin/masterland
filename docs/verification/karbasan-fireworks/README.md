# Panayır kutlaması

23 Aralık 2026 · iPhone 16 Pro · iOS 18.6 · Yerel Release simülatörü

[Üç açılışı izle](Panayir.mp4) · [Kutlama karesi](Kutlama.jpg) · [Kare süreleri](frames.json)

Altı sandığın mevcut menteşeli kapağı ve üzerlerindeki süslemeler korundu. Sandığın ve ödül simgelerinin üstündeki yıldız katmanları kaldırıldı. İki fişek sandığın ağzından çıkıyor. Soldaki mercan renkli, sağdaki turkuaz. İki küçük altın patlamadan sonra kıvılcımlar yay çizerek düşüyor. Enerji ve elmas her zaman bu katmanın önünde.

| Açılıştan itibaren | Görülen hareket |
| --- | --- |
| 1,00 sn | Kapak kalkar. |
| 1,15 sn | İlk fişek çıkar. İkincisi 62 ms sonra onu izler. |
| 1,25 ve 1,46 sn | Enerji ve elmas sayaçlara doğru yola çıkar. |
| 1,40 ve 1,53 sn | Solda ve sağda iki ana patlama görünür. |
| 1,70 ve 1,81 sn | İç tarafta iki küçük altın patlama belirir. |
| 2,10 ve 2,33 sn | Sayaçlar simgeler ulaştıkça güncellenir ve hafifçe zıplar. Son kıvılcımlar söner. |

## Görsel üretimi

[Üretim betiği](../../../scripts/render-fair-fireworks.mjs) parçacıkların yolunu, sürtünmeyi, düşüşü ve ışık izlerini önceden hesaplar. [WebP dosyası](../../../mobile/assets/art/season/fireworks.webp) 6 sütun ve 12 satırda 72 kare içerir. Her kare 280 × 192 pikseldir. İlk ve son kareler ile her karenin kenarları saydamdır. Görsel 808 KiB yer kaplar. Tam çözünürlükte açılan RGBA verisi yaklaşık 14,8 MiB tutar. Bu hesap uygulamanın toplam bellek tüketimini göstermez.

Sandık ve kutlama aynı yerel animasyon saatini kullanır. Her karede JavaScript parçacık hesabı çalışmaz. Ana ödülden sürpriz kutuya geçerken aynı kutlama görseli kullanılır. Azaltılmış harekette fişek katmanı oluşturulmaz. Geç düğmesi animasyonu bitirir.

Görseli yeniden üretmek için mobil depo kökünde Node.js, FFmpeg ve libwebp ile şu komutlar çalıştırılabilir.

```sh
dir=$(mktemp -d)
node scripts/render-fair-fireworks.mjs "$dir/fx.rgba"
ffmpeg -v error -f rawvideo -pixel_format rgba -video_size 1680x2304 -i "$dir/fx.rgba" -frames:v 1 "$dir/fx.png"
cwebp -q 95 "$dir/fx.png" -o "$dir/fireworks.webp"
```

## Ölçüm

Yerel Karbasan önizlemesinde kutu görseli yüklendikten sonra Reanimated, arayüz iş parçacığındaki kare aralıklarını ölçtü. Fiziksel telefonun güç tüketimi, GPU süresi ve ilk yükleme gecikmesi ölçülmedi. Simülatör sabit görüntülerde daha seyrek kare kaydediyor. Videonun 60 FPS olarak dışa aktarılması ölçüm için kullanılmadı.

İlk denemede sürpriz kutu açılırken bir aralık 134,18 ms sürdü. Görselin boyutu küçültüldü ve bonus sırasında aynı görsel kullanılmaya başlandı. Sonraki teşhis turunda (`index2`) ilk aralık 80,69 ms sürdü. Sürpriz kutuda artık görsel yüklendiğinde bir sonraki çizim bekleniyor, ardından hareket başlıyor.

Güncellemeden sonra ilk kayıtlı turda (`show`) Yıldız Sandığı'nda tek bir 223,67 ms aralık ölçüldü. Aynı sırada Mac'te yoğun işlemci yükü görüldü. Duraklamanın nedeni kesinleşmedi. Ardından iki kayıtsız tur (`calm`, `next`) ve teslim edilen kaydın turu (`release`) çalıştırıldı. Bu son üç turda toplam 1.478 aralığın en uzunu 17,77 ms idi. Kısa ölçüm penceresinin sınırları nedeniyle ortalama değerler 60'ın hemen üzerinde veya altında çıkabilir.

| Tur | Sandık | Aralık sayısı | FPS | P95 (ms) | En uzun (ms) | 20 ms üzeri |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| show | Yıldız Sandığı | 161 | 55,52 | 16,67 | 223,67 | 2 |
| show | Sürpriz Kutu | 159 | 59,96 | 16,67 | 18,46 | 0 |
| show | Çam Kutusu | 159 | 60,00 | 16,67 | 16,67 | 0 |
| calm | Yıldız Sandığı | 174 | 60,00 | 16,67 | 16,67 | 0 |
| calm | Sürpriz Kutu | 160 | 60,06 | 16,67 | 16,67 | 0 |
| calm | Çam Kutusu | 159 | 60,00 | 16,67 | 16,67 | 0 |
| next | Yıldız Sandığı | 174 | 60,00 | 16,67 | 16,67 | 0 |
| next | Sürpriz Kutu | 159 | 59,98 | 16,67 | 17,77 | 0 |
| next | Çam Kutusu | 159 | 60,00 | 16,67 | 16,67 | 0 |
| release | Yıldız Sandığı | 174 | 60,00 | 16,67 | 16,67 | 0 |
| release | Sürpriz Kutu | 160 | 60,06 | 16,67 | 16,67 | 0 |
| release | Çam Kutusu | 159 | 60,00 | 16,67 | 16,67 | 0 |

## Kontroller

TypeScript, ilgili dosyalardaki ESLint kontrolü ve 312 otomatik test geçti. Betikten yeniden üretilen ham görüntü kaynakla aynıydı. WebP çözüldükten sonra 72 karenin kenarları ile ilk ve son karelerin tamamı saydamlık için kontrol edildi.

Kayıtta hazır sipariş teslimiyle 301 bilet elde edildi. Yıldız Sandığı ve ek kutu sonrası 261 bilet, 170 enerji ve 34 elmas vardı. Çam Kutusu ile 252 bilet, 180 enerji ve 37 elmas kaldı. Test önizlemesi normal kayda yazmadı.

Ayrı Release etkileşim testleri de geçti. `testFairWallet` ana ve ek kutuyu Geç ile tamamladı. Çam, Kurdele, Buz ve Çan kutularını normal hızda açıp her işlem sonrasında üç bakiyeyi kontrol etti. `testSeasonOpening` iki Kurdele Kutusu ve bir ek ödülle Aç ve Pazara dön adımlarını doğruladı.
