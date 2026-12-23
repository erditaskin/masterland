# Karbasan görevleri ve üretici sırası

23 Aralık 2026 · iPhone 16 Pro · iOS 18.6 · Yerel Release test sürümü

| İlk üç görev | Sola kaydırınca |
| --- | --- |
| [![Karbasan](Karbasan-onizleme.jpg)](Karbasan.png) | [![Son görevler](Kaydirma-onizleme.jpg)](Kaydirma.png) |

Karbasan önizlemesinde beş örnek görev var. Bu liste yalnızca geçici test tahtasında kullanılıyor. Oyuncunun siparişleri, üretim maliyetleri ve ödülleri değişmedi.

## Ölçüler ve etkileşim

- 402 punto genişlikte her üretici 80,4 punto yer kaplıyor. Üretim animasyonu ve öğretici aynı dokunma alanını kullanıyor.
- İlk üç kart iki, bir ve üç ürün istiyor. Genişlikleri sırasıyla yaklaşık 126,7, 101,3 ve 152 punto. Kenarlarda 5, kart aralarında 6 punto boşluk var. Tek ürünün birden çok kopyası gerektiğinde aynı görselin altında adet gösteriliyor.
- Sola kaydırmak veya sağ üstteki noktalara dokunmak diğer görevlere ulaştırıyor. Eksik ürüne dokununca ürün rehberi açılıyor. Teslimde ürünler kartın kaydırılmış konumuna uçuyor.
- Tek ya da iki görev varsa kartlar ortalanıyor. Üçten fazla görev varsa her yeni kart sağ kenara hizalanıyor.

## Şehir kontrolleri

| Karbasan | Yeşildere | Saklıkoy | Şekerpınar | Maviköy |
| --- | --- | --- | --- | --- |
| [![Karbasan](reveal-create.jpg)](reveal-create.jpg) | [![Yeşildere](board-mixed.jpg)](board-mixed.jpg) | [![Saklıkoy](treasurebay.jpg)](treasurebay.jpg) | [![Şekerpınar](badinca.jpg)](badinca.jpg) | [![Maviköy](yalikoru.jpg)](yalikoru.jpg) |
| Demirocak | İpekyolu | Yelepınar | Yıldızkapı | Yeraltı |
| [![Demirocak](demirdere.jpg)](demirdere.jpg) | [![İpekyolu](ipekyolu.jpg)](ipekyolu.jpg) | [![Yelepınar](manespring.jpg)](manespring.jpg) | [![Yıldızkapı](stargate.jpg)](stargate.jpg) | [![Yeraltı](undercity.jpg)](undercity.jpg) |

## Çanta ve uyarılar

[Çantanın hareketini izle](Canta.mp4)

| Yeni içerik | Kaldırma onayı | Oyun rehberi |
| --- | --- | --- |
| [![Çanta](bag-news.jpg)](bag-news.jpg) | [![Uyarı](discard-confirmation.jpg)](discard-confirmation.jpg) | [![Rehber](guide-card.jpg)](guide-card.jpg) |

- Çanta yeni içerik varsa kısa bir hareket yapıyor. İkinci hatırlatmadan sonra duruyor. Azaltılmış harekette yalnız sayaç görünüyor.
- Koleksiyon ve Başarılar için görülen içerik kimlikleri şehir ve oyuncu bazında cihazda tutuluyor. Menüye bakmak sayacı temizlemiyor. İlgili sayfayı görüntülemek o sayfanın rozetini kaldırıyor. Görülmüş ancak henüz alınmamış başarı ödülü için yeşil nokta kalıyor.
- İlk açılışta mevcut koleksiyon okunmuş kabul ediliyor. Geçici önizleme tahtalarında son keşif yeni gösteriliyor. Bu tahtalar gerçek okuma geçmişine yazmıyor.
- Uygulamanın bildirim tercihi, rehber, ödül, duyuru ve karar pencereleri aynı lacivert ve altın yüzeyleri kullanıyor. İşletim sistemi izinleri ve mağazanın kendi onay ekranları platforma ait.

## Ürünler

[46 saydam ürün görseli](../../../mobile/assets/art/karbasan/volume) ImageGen ile üç sayfada üretildi. Her ürün alfa sınırlarıyla ayrı bir PNG olarak paketlendi. Tahta, görev, üretim zinciri ve koleksiyon aynı ürün kimliğini kullanıyor. Görseller önceden çizilmiş olduğundan cihazda 3D model yüklenmiyor.

## Panayır

[Kurdele ve sürpriz kutularının açılışını izle](Panayir.mp4)

| Kurdele Kutusu | Sürpriz Kutu |
| --- | --- |
| [![Kurdele Kutusu](surprise.jpg)](surprise.jpg) | [![Sürpriz Kutu](opening-296.jpg)](opening-296.jpg) |

Kutu sahneye oturuyor, önce kısa bir sallanma oluyor. Kapak arka kenardan yükselirken ışık ve parçacıklar beliriyor. Enerji ve elmaslar ayrı yaylar çiziyor. Normal akış 2,17 saniye, ek kutu çıkan akış 2,48 saniye sürüyor. Geç, Aç ve Pazara dön eylemleri aynı ödül kaydını izliyor.

## Kontroller ve kare süreleri

TypeScript ve 309 otomatik test geçti. Son simülatör turundaki sekiz kontrol çanta sayaçlarını, öğreticiyi, kaldırma uyarısını, Panayır ödemelerini, on şehirdeki yerleşimi, görev teslimini, seri dokunuş ve sürüklemeyi, kaydırılmış karttan ürün rehberini açmayı kapsıyor. Panayır testinde 300 biletle başlandı. İki alımdan sonra bakiyeler 296 ve 292 oldu. Sürpriz ödül ek bilet tüketmedi.

| Akış | Animasyon sırasında sorgu yok | XCTest sorgularıyla | Sorgusuz turda kare | Sorgusuz turda 20 ms üzeri |
| --- | ---: | ---: | ---: | ---: |
| Normal kutu | 60,00 FPS | 58,63 FPS | 131 | 0 |
| Sürpriz veren kutu | 60,00 FPS | 59,60 FPS | 149 | 0 |
| Bonus kutu | 60,00 FPS | 60,00 FPS | 131 | 0 |

[Ham kare ölçümleri](frames.json) iki ayrı turdan alındı. İlkinde XCTest düğme metnini animasyon sürerken sorguladı. İkincisinde her dokunuştan sonra üç saniye beklendi. Her iki turda ekran kaydı kapalıydı. Yerel test sürümündeki Reanimated ölçümü arayüz iş parçacığının kare aralıklarını sayıyor. Gerçek telefonda GPU sunumu, ısınma ve enerji tüketimi ölçülmedi.

İki video ayrı bir turda değişken kare hızında kaydedildi. FPS değerleri video dosyasından hesaplanmadı.
