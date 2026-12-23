# Panayır kutuları ve sayaçlar

23 Aralık 2026 · Yerel Release · iPhone 16 Pro simülatörü · iOS 18.6

[Açılışları ve sayaçları izle](Panayir.mp4)

Kurdele, Çam, Buz, Çan, Yıldız ve Sürpriz kutularının her biri için Blender'da 30 poz üretildi. Kapak 22 kare aralığında arka menteşe çevresinde 86 derece açılıyor. Kalan yedi karede 80 dereceye oturuyor. Işık ve yansımalar kapakla birlikte değişiyor.

Oyun yalnızca o anda açılan kutuya ait 2.000 × 2.400 piksellik WebP dosyasını gösterir. Bir kare 400 × 400 pikseldir. Altı dosyanın toplamı yaklaşık 4,9 MiB. Tek bir dosyanın tam boy RGBA karşılığı yaklaşık 18,3 MiB. Bu hesap uygulamanın toplam bellek tüketimini göstermez.

## Ödül akışı

| An | Beklenen görünüm |
| --- | --- |
| 1,00 sn | Kapak açılmaya başlar. |
| 1,25 sn | Enerji simgesi sol yaya girer. |
| 1,46 sn | Elmas sağ yaya girer. |
| 2,10 sn | Enerji sayacı büyür, yükselir ve yeni değere geçer. |
| 2,33 sn | Elmas sayacı aynı hareketi yapar. |
| 2,65 sn | Normal açılış tamamlanır. |
| 2,90 sn | Ek kutu varsa Aç düğmesi etkinleşir. |

Satın alma, normal ve ek ödülü tek işlemle kaydeder. Sayaçlar bu kaydın tutarlarını aşamalı gösterir. Animasyon, Geç düğmesi veya aynı kaydın yeniden gösterilmesi ekstra ödeme yapmaz. Hareketi azalt ayarında ilgili adım doğrudan sonuçta açılır.

## Görselleri yeniden üretme

[Blender model kaynağı](../../../scripts/render-fair-chests.py) Blender 5.2.6 ve Cycles ile çalıştırıldı. Depo kökünde Bash ile her kutunun 30 karesini üretmek için aşağıdaki komutlar kullanılabilir. Kareler satır sırasıyla beş sütun ve altı satıra yerleştirilir. WebP kodlama kalitesi 93 olarak kullanıldı.

```bash
frames=$(mktemp -d)
for tier in {0..5}
do
  blender -b -t 6 --factory-startup --python-exit-code 1 -P scripts/render-fair-chests.py -- "$tier" "$frames" 10 400 {0..29}
  ffmpeg -i "$frames/$tier-%02d.png" -vf tile=5x6 -frames:v 1 "$frames/hinge-$tier.png"
  cwebp -q 93 "$frames/hinge-$tier.png" -o "$frames/hinge-$tier.webp"
done
```

Oyun varlıkları [mobile/assets/art/season](../../../mobile/assets/art/season) dizinindeki `hinge-0.webp` ile `hinge-5.webp` arasındaki dosyalardır.

## Kontrol sonuçları

[Uçuş anı](Ucus.jpg) · [Ham kare ölçümleri](frames.json)

| Sahne | Kayıt kapalı | Kayıt açık | Kayıt kapalı en uzun kare aralığı |
| --- | ---: | ---: | ---: |
| Yıldız Sandığı | 60,00 FPS | 60,00 FPS | 16,67 ms |
| Sürpriz Kutu | 59,99 FPS | 59,97 FPS | 17,03 ms |
| Çam Kutusu | 60,00 FPS | 60,00 FPS | 16,67 ms |

Ölçüm, kutu görseli yüklendikten sonra Reanimated ile arayüz iş parçacığında başladı. Her turdaki 494 kare aralığının tamamı 20 ms altındaydı. Bu ölçüm fiziksel cihazın GPU süresini, enerji tüketimini veya ilk yükleme gecikmesini kapsamaz. Video 60 FPS oynatma için dışa aktarıldı. Simülatör kaydı duran ekranlarda daha az kare üretiyor.

Karbasan önizlemesinde hazır görev tesliminden sonra Yıldız Sandığı 301 biletten 40 bilet düşürdü. İlk adımda enerji 84'ten 165'e, elmas 25'ten 33'e çıktı. Ek kutu sonrası toplam 170 enerji ve 34 elmasa ulaştı. Çam Kutusu açıldığında 252 bilet, 180 enerji ve 37 elmas kaldı.

Ayrı bir simülatör testinde ana ve ek açılışlar Geç ile tamamlandı. Sonraki dört kutu normal hızla açıldı. Test her işlemden sonra bilet, enerji ve elmas bakiyelerini kontrol etti.
