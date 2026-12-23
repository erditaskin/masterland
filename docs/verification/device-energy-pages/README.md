# iPhone 13 Pro’da sayfa açılışları ve güç ölçümü

23 Aralık 2026 · Masterland 1.0.12 · iOS 27.2.1 · Yerel Release · Ayrı performans uygulaması

[UI kare kayıtları](frames.json) · [Şehirler](sehirler.jpg) · [Profil](profil.jpg)

## Telefonda ilk ölçüm

48 numaralı derleme telefona kabloyla kuruldu. Üç ayrı açılışta şehir listesi, şehir özeti, Panayır ve Profil sırasıyla açılıp kapatıldı. Her geçiş ilk kare dahil yaklaşık 450 ms boyunca ölçüldü. Sonra 150 ms arayla sekiz üretim ve dört birleşme yapıldı. Tablodaki FPS ile en uzun kare, uygulamanın arayüz iş parçacığının kaydettiği iki farklı ölçüdür.

| Ekran | İlk tur | İkinci tur | Üçüncü tur | En uzun aralık |
| --- | ---: | ---: | ---: | ---: |
| Şehirler | 102,22 | 104,44 | 104,44 | 38,84 ms |
| Şehir özeti | 113,33 | 115,55 | 115,55 | 21,19 ms |
| Panayır | 113,33 | 113,33 | 115,55 | 16,67 ms |
| Profil | 108,88 | 106,66 | 108,88 | 44,07 ms |
| Hızlı üretim ve birleşme | 119,54 | 119,99 | 119,99 | 16,67 ms |

Ayrı ölçümde 800 ms arayla üç sipariş teslim edildi. Üç animasyon da tamamlandı. 3,45 saniyede 414 kare aralığı kaydedildi. Ortalama 119,99 FPS, en uzun aralık 8,33 ms. Yirmi üretim ve on birleşmenin yapıldığı koşuda 8,1 saniyelik ölçüm penceresi ortalama 119,50 FPS verdi. En uzun aralık 16,67 ms idi.

## Telefona kurulan 58 numaralı sürüm

Şehir ekranında altın tutarı yalnızca etkin dil için biçimlendiriliyor. Biçimlendirici tekrar kullanılıyor. İlk liste grubu küçültüldü. Profil açılmadan önce iOS destekliyorsa yerel Apple düğmesinin ilk yerleşimi hazırlanıyor. Geçici görünüm dokunma ve erişilebilirlik dışında kalıyor, yerleşim tamamlanınca kaldırılıyor. Kimlik doğrulaması başlatılmıyor.

Yalnızca yerel otomatik test sırasında, ölçümün ortasında ekran kilitlenmesin diye uygulama en fazla 140 saniye ekranı açık tutar. Arka plana geçildiğinde bu davranış sonlanır. Normal oyunda etkin değildir. Telefonun genel ayarları değiştirilmedi. Mağazaya paket gönderilmedi.

Dört Release simülatör senaryosunda hesap, avatar, ses ve titreşim, şehirler, atlas, market, İngilizce gezinme ve teslim kontrolleri geçti. 323 birim testi ve TypeScript denetimi geçti. Değişen arayüz modüllerinde ESLint temizdi. App.tsx içindeki rehberin render sırasında Date.now() kullanımı ve dil bağımlılığı için daha önceden bulunan hata ve uyarı devam ediyor.

Kayıt dosyasında base1–3, base-series ve base-prod telefondaki 48 numaralı derlemeye aittir. candidate ve clean kayıtları 58 numaralı sürümün iPhone 16 Pro simülatöründeki denemeleridir. Simülatör 60 Hz, telefon en fazla 120 Hz çalıştı. Kısa örneklerden uzun oturumdaki pil ömrü çıkarılamaz.

## Son durum

Son üç ayrı simülatör turunda Şehirler açılışı medyan 53,33 FPS, Profil açılışı medyan 57,78 FPS, hızlı üretim 60 FPS ölçüldü. Bu üç turda en uzun kareler Şehirler için 60,09 ms ve Profil için 52,42 ms idi. Açılış takılmaları tamamen giderilmedi. Şehir kartlarını basitleştiren, görselleri kaldıran veya giriş seçeneğini devre dışı bırakan tanı kopyaları telefona kurulmadı.

iPhone'daki 48 numaralı sürümde Power Profiler bağlantı denemesi sırasında şarj kablosu takılıydı ve ekran parlaklığı %0 kaydedildi. iOS termal durumu Fair kademesinden Nominal kademesine geçti. Bu, aktif oyun için geçerli bir örnek değildir. Instruments güç bağlantısı nedeniyle pil tüketim hızını vermedi.

58 numaralı sürümün kurulumu doğrulandı. Telefon kilitli kaldığı için bu sürümün fiziksel FPS karşılaştırması ve şarjdan ayrılmış aktif oyun ölçümü henüz alınamadı. Gerçek cihazda bir sonraki adım aynı kullanım senaryosunu çalıştırıp karenin yanı sıra parlaklık, pil tüketim hızı ve iOS termal kademelerini kaydetmek. Sistem tüketim hızı tüm cihazı kapsar. Termal kademeler sıcaklığı derece cinsinden göstermez.
