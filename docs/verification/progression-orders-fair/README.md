# Masterland şehir geçişi ve ödül akışı

23 Aralık 2026 · Yerel iOS Release · iPhone 16 Pro simülatörü · iOS 18.6

[Ödül videosu](Oduller.mp4) · [Teslim](Teslim.jpg) · [Başarı](Basari.jpg) · [Panayır](Panayir.jpg) · [Sonuç kartları](Sandik.jpg) · [Ürün seçimi](Tarif.jpg) · [İlanlar](Siparis.jpg) · [On şehir](SehirKontrol.jpg)

## Oynanabilirlik

Oyuncu genel seviye ve normal bedel yolunu seçebilir. Alternatif olarak hemen önceki şehri 10/10 bitirince genel seviye şartı kalkar ve indirimli bedel görünür. İndirim, bulunduğu şehirden bağımsız olarak kayıtlı şehir ilerlemesinden hesaplanır. Şehri açmak için oyuncunun dokunması gerekir. Önceden açılan şehre dönmek ücretsizdir.

| Hedef | Genel seviye | Normal altın | Önceki şehir 10/10 ise altın | Eskiden 10/10 sonrası ek teslim | Denemede ek teslim |
|---|---:|---:|---:|---:|---:|
| Yeşildere | 8 | 4.000 | 3.500 | 0 | 0 |
| Şekerpınar | 15 | 10.500 | 5.500 | 4 | 0 |
| Mavikoy | 24 | 19.000 | 6.500 | 19 | 0 |
| Demirocak | 30 | 30.000 | 7.500 | 38 | 0 |
| İpekyolu | 36 | 43.000 | 8.000 | 87 | 0 |
| Yelepınar | 42 | 58.000 | 8.000 | 113 | 0 |
| Yıldızkapı | 48 | 75.000 | 8.000 | 108 | 0 |
| Yeraltı | 54 | 95.000 | 8.000 | 138 | 0 |
| Saklıkoy | 60 | 118.000 | 8.000 | 185 | 0 |

Bu karşılaştırma sipariş ekonomisini ölçer. Her adımda açılabilen üretici alınır. İlk yapılabilir ana kartın ürünleri doğrudan tahtaya konur. Keşif geliri, isteğe bağlı harcamalar, bekleme ve oyuncu davranışı hesaba katılmaz. İlk uygun anda yeni şehre geçilir. Eski akışta Mavikoy 10/10 iken 10.898 altın kalmıştı. Bu bakiyeyle yeni kuralda Demirocak açıldıktan sonra 3.398 altın kalır. Altınını başka yere harcayan oyuncunun yeniden kazanması gerekebilir.

## Gerçek oyun eylemleriyle ikinci kontrol

Mobil proje dizininde `node --import tsx scripts/check-progression.ts` komutuyla çalışır. Bu tur her şehri 10/10 yapar. Ürünleri 1× üretimle çıkarır, tek tek birleştirir, üreticileri satın alır ve teslim eder. Önce üretici ve çeşitlilik görevlerini, ardından en az üretim isteyen kartı seçer. Enerji ve üretici dolumu için yalnız oyun saati ilerler. Tahtaya dışarıdan ürün, altın veya XP eklenmez. Her teslimden sonra kart varlığı ve kayıt geçerliliği, her seyahatten sonra kayıt okuması kontrol edilir.

| Şehir | Bitişte genel seviye | Teslim | Üretim | Birleşme | Geçiş öncesi altın |
|---|---:|---:|---:|---:|---:|
| Karbasan | 11 | 36 | 1004 | 944 | 5735 |
| Yeşildere | 15 | 44 | 1198 | 1122 | 9396 |
| Şekerpınar | 19 | 53 | 1392 | 1310 | 10850 |
| Mavikoy | 22 | 65 | 1748 | 1649 | 14760 |
| Demirocak | 26 | 65 | 1748 | 1648 | 17621 |
| İpekyolu | 28 | 65 | 1652 | 1553 | 19864 |
| Yelepınar | 30 | 60 | 1628 | 1533 | 22293 |
| Yıldızkapı | 32 | 59 | 1612 | 1519 | 24759 |
| Yeraltı | 35 | 58 | 1568 | 1478 | 27185 |
| Saklıkoy | 36 | 58 | 1616 | 1525 | 29747 |

Normal başlangıç bonusuyla 563 teslim, 15.166 üretim ve 14.281 birleşme yapıldı. `EXPO_PUBLIC_NEW_GAME_XP_BOOST=false` ile 625 teslim, 16.756 üretim ve 15.793 birleşme yapıldı. Her iki turda da dokuz geçiş 10/10 anında karşılanabildi. Hızlı geçiş yolunda Mavikoy'un bitişi genel seviye 22'ye kadar inebiliyor. Bu, 30'un zorunlu alt sınır olmaması nedeniyle beklenen bir sonuçtur. Gerçek oyuncuların tamamlanma süresi ayrıca ölçülmelidir.

## Sipariş ve kötüye kullanım kontrolleri

- On şehirde 500'er teslimle kart sayısı, üretici kilidi, çeşitlilik, ürün kademeleri ve kayıt geçerliliği kontrol edildi.
- İlk iki siparişin ardından yalnız ilk üreticinin T1 ve T2 ürünleri seçildi. Kayıt her denemede yeniden açıldı. Bu yöntemle hiçbir şehir ikinci aşamayı geçemedi. İki başlangıç ödülünü almış düşük XP'li eski bir kayıt yeni ödül almadan üretici görevine geçti.
- 6. aşamadan itibaren boşalan kart yuvası, üretici ve çeşitlilik şartları izin verdiğinde tek üretim serisine sığan bir siparişle doldurulur. Başlanmış siparişler silinmez. 10/10 aşamasında her şehirde 20 ardışık T7 tesliminde üretici değişimi ve ilk üç kartta görünürlük kontrol edildi.
- 10/10 aşamasında T6 için 31 birleşme gerekirdi. Isınma sınırı 24 hamledir. T5 için 16 üretim ve 15 birleşme yeter. Aynı zincir üretildikçe birleştirilirse beş hücre yeter. Dört hücre, eksik enerji veya eksik üretici hakkıyla bu rota sunulmaz. Isınma için ortak on dakikalık bekleme, en düşük T3 kuralı ve ana görev önceliği sürer.
- Sıfır enerji, tamamen dolu tahta ve üretici bekleme süreleri devam eder. Her olası kayıt için anında teslim garantisi verilmez.

## Görsel akış

14.55.07 kaydında teslimin ardından ödüller küçük gruplar hâlinde ilerliyor. 14.55.12 kaydında sandık açılınca ödüller yan yana duruyor. 14.54.58 kaydında menü yanında bildirim oluşuyor. Masterland uygulamasında kendi ikonları, sandık animasyonu ve sayaçları kullanıldı. Kaynak videolar projeye eklenmedi.

İlanın sağ üst ve alt orta boşluğu ile ürün sekmesi değişimi simülatörde sınandı. Teslimde mührü altın, XP ve varsa bilet uçuşu izliyor. Başarı kartı çantaya gidiyor. Panayır'da beş sandık, sürpriz, geçme, bilet kesintisi ve iki sayaç kontrol edildi. Kayıtta otomasyonun beklediği süre kısaltıldı. Önizleme videosu kare ölçüm kaynağı değildir.

## Süreler ve doğrulama

TypeScript ve değişen dosyalardaki ESLint denetimi geçti. Node testlerinde 320 test başarılı oldu. Release simülatöründe ortak tahta, dokunma alanları, sipariş listesinden teslim, çift dokunma, çanta haberi ve Panayır cüzdanı sınandı. Ana uygulama ve gerçek telefon güncellenmedi.

[Tüm kare ölçümleri](frames.json) yerel test modunda, UI iş parçacığındaki kare aralıklarından alındı. Her teslim örneği 1,85 saniyedir. İlk denemede en uzun aralık 48,05 ms, başarı kartı ertelendiğinde 43,09 ms idi. Son sürümde tren ve ödül ikonları da ilk dokunuştan 150 ms sonra hazırlanır. Uçuşlar aynı animasyon saatini kullanır. Ölçümler arasında bilgisayar yükü değiştiğinden süre farklarını doğrudan tek bir kod değişikliğine bağlamak mümkün değildir.

| Animasyon | Ortalama FPS | P95 ms | En uzun kare ms | 20 ms üstü kare |
|---|---:|---:|---:|---:|
| Teslim 1 | 59,46 | 16,67 | 34,73 | 1 |
| Teslim 2 | 60,00 | 16,67 | 16,67 | 0 |
| Teslim 3 | 58,92 | 16,67 | 38,96 | 2 |
| Normal sandık | 60,00 | 16,67 | 16,67 | 0 |
| Yıldız Sandığı | 60,00 | 16,67 | 16,67 | 0 |
| Sürpriz Kutu | 59,98 | 16,67 | 17,64 | 0 |

Teslimde üç turun ortalaması 59,46 FPS oldu. 333 beklenen kare aralığında 330 kare kaydedildi. En uzun iki aralık ilk beş kare içinde kaldı. Sabit 60 FPS doğrulanmadı. Fiziksel telefonda bu aday için ayrıca ölçüm gerekir.

[Şehir listesi](Sehirler.jpg) · [Mavikoy ve Demirocak şartları](Gecis.jpg)

Simülatörde bir tekrar uygulama başlatılırken durdu. Test işlemi kesilip aynı cihaz verileri korunarak yeniden başlatıldı. Son pakette on şehir, Mavikoy'daki kilit, iki aşamalı sandık ve çift dokunmayla teslim sonrası başarı kartının görünüp kapanması geçti. Videoda son 150 ms yükleme ertelemesinden önceki görsel akış bulunuyor. Son kare tablosu erteleme eklenmiş paketin teslimlerini gösteriyor.
