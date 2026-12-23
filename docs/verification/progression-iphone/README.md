# iPhone 13 Pro’da teslim, üretim ve sayfa geçişleri

23 Aralık 2026 · Masterland 1.0.12 · Yerel Release · [Ham kare aralıkları ve teslim zamanları](frames.json)

Telefondaki ayrı performans uygulamasında 41, 44 ve 45 numaralı derlemeler ölçüldü. Ölçümden sonra 45 normal oyun modunda başlatıldı. Oyun mağazasında dağıtılan sürüm değişmedi.

## 45 numaralı derleme

| Akış | Ortalama FPS | En uzun aralık |
| --- | ---: | ---: |
| Tek teslim | 119,99 | 8,33 ms |
| 800 ms arayla üç teslim | 119,99 | 8,37 ms |
| 8 üretim isteği, 8 titreşim çağrısı ve 4 birleştirme | 119,99 | 8,37 ms |
| Şehirler | 106,66 | 30,12 ms |
| Şehir özeti | 113,33 | 19,87 ms |
| Panayır | 113,33 | 19,07 ms |
| Profil | 108,88 | 34,06 ms |

Dört siparişin dört animasyonu da tamamlandı. Toplam 636 aralıkta 20 ms üstünde değer görülmedi. Bu son kontrol iki kısa denemeden oluşuyor. Şehirler ve Profil açılışlarında 16,67 ms bütçesini aşan aralıklar sürüyor.

Enerji dolum sayacı ve 3× hızlandırma aynı noktayı kullanıyor. Gösterge, dokunma alanının altına taşmadan enerji miktarının hemen altında duruyor. Ses ve titreşim ayrı tercihler. Titreşim eski kayıtlarda varsayılan olarak açık. Ayarı açarken ve üretim kutusuna kısa dokunurken hafif bir vuruş isteniyor. Uzun basma ve iptal edilen dokunuş vuruş üretmiyor.

İlk iPhone denemesinde seçim geri bildirimi hissedilmedi. 45 numaralı derlemede hafif darbe geri bildirimine geçildi. Test turu, doğrudan üretim komutlarının yanında aynı titreşim işlevini çağırdı. Sekiz çağrı da yerel modülde hatasız tamamlandı. Erdi bu turda da titreşim hissetmedi. Bu kayıt cihazın fiziksel titreşim ürettiğini doğrulamaz. Telefon ayarları değiştirilmedi.

## Teslim karşılaştırması, derleme 41 ve 44

Karbasan’da iki tekli ve iki üçlü deneme yapıldı. Her tur uygulamanın yeniden başlatılmasıyla başladı. Geçici tahtada tekli deneme iki ürünlü kartı teslim etti. Seri denemede sırasıyla iki, bir ve üç ürün isteyen kartlar 800 ms arayla teslim edildi. Her başarılı çağrı için durum sürümü ve ödül sonucu kontrol edildi. Ölçüm dosyaları oyun kaydından ayrı tutuldu.

| Akış | Önce FPS | Son FPS | Son P95 | Son en uzun | 20 ms üzeri |
| --- | ---: | ---: | ---: | ---: | ---: |
| İki tekli deneme | 119,72 | 119,99 | 8,33 ms | 8,33 ms | 0 |
| İki seri deneme | 119,99 | 119,70 | 8,33 ms | 25,00 ms | 1 |
| Sekiz teslim | 119,90 | 119,80 | 8,33 ms | 25,00 ms | 1 |

Önceki sürümde yeni bir teslim başlarken eski uçuşun görünümü kaldırılıyordu. İlk kartın bilet uçuşu yaklaşık 865 ms'de başlarken ikinci teslim 800 ms'de onu kesebiliyordu. Yeni sürüm önceki görseli kendi zaman çizelgesi bitene kadar yaşatıyor. Her teslim yalnız kendi animasyonunu kaldırıyor. Eski ödülün bitişi yeni siparişin çift dokunma korumasını açamıyor. Başarı mührü, tren ve uçan ödüller ortak zamanlamayı kullanıyor.

44 numaralı derlemede sekiz teslimin sekizinde de animasyon bitişi kaydedildi. İlk seride 3.159 ms civarında bir kez 25 ms ölçüldü. İkinci seride en uzun aralık 8,37 ms oldu. Tek bir uzun aralığın nedeni bu örneklemden anlaşılamıyor. Ortalama hız artışı gösteren bir sonuç çıkmadı. Kazanım, arka arkaya teslimlerde ödül uçuşlarının kesilmemesi.

## Derleme 44’te diğer işlemler

| İşlem | Ortalama FPS | En uzun aralık |
| --- | ---: | ---: |
| 8 üretim ve 4 birleştirme | 119,99 | 8,33 ms |
| Şehirler | 102,21 | 46,23 ms |
| Şehir özeti | 115,55 | 16,67 ms |
| Panayır | 111,10 | 18,84 ms |
| Profil | 106,66 | 40,15 ms |

Sayfalar birer kez açıldı. Her geçiş yaklaşık 450 ms sürdü. Üretim ve birleştirme örneği 2,2 saniye sürdü. 44 numaralı derlemenin bu turu üretim komutunu doğrudan çağırır. Fiziksel titreşim veya parmak gecikmesini ölçmez.

## Yöntem ve sınırlar

[Ölçüm bileşeni](../../../mobile/src/ui/BoardFrameSample.tsx) yerel test modunda geçici sunum tahtasında çalışır. Kartın gerçek teslim işleyicisinden hemen önce ölçüm başlar. Tek teslim 1,85 saniye, seri teslim 3,45 saniye izlenir. FPS toplam aralık sayısının saniye cinsinden toplam süreye bölünmesiyle bulunur. 44 numaralı derlemede 10,6 saniyede 1.270 aralık ölçüldü. Bitiş dizileri, sekiz animasyonun UI çalışma zamanında sonuna ulaştığını gösteriyor.

Ölçülen değerler Reanimated UI kare çağrılarıdır. Ekran panelinde sunulan farklı kareler, canlı hesap eşitleme maliyeti, pil tüketimi ve titreşim şiddeti bu ölçüme dahil değildir. Ekran kaydı alınmadı.

## Son titreşim tercihi ve arayüz testleri

Erdi, ilk denemelerde iPhone genel ayarının titreşimi engellediğini doğruladı. Daha hafif bir his istediği için 46 numaralı derlemede hem üretici hem ayar önizlemesi aynı tek seçim geri bildirimini kullanıyor. 45 ve 46 arasındaki oyun kodu değişikliği bu işlevle sınırlı. Yukarıdaki son iPhone kare ölçümleri 45 numaralı derlemeye ait.

[Dolum süresi](energy-refill.jpg) · [Titreşim kapalı](vibration-off.jpg) · [Titreşim açık](options.jpg) · [Teslim sonrası](workbench-delivered.jpg)

iPhone 16 Pro Release simülatöründe 45 numaralı derlemeyle hesap ayarları, üretim ve uzun basma, on şehrin ortak tahta yerleşimi, görev teslimi ve sayfa turu geçti. Hesap testinde titreşimin ses ayarını değiştirmediği ve dolum süresinin enerji sayacıyla yatayda hizalı olduğu doğrulandı. [Simülatörün seri teslim ölçümünde](simulator.json) ortalama 59,71 FPS ve en uzun 36,07 ms görüldü. Fiziksel cihaz verileri yukarıdaki tabloda ayrı tutuldu.

Derleme 46 fiziksel iPhone’a kuruldu. Kurulum sonunda telefon kilitli olduğu için oyun otomatik açılamadı. Son [Release simülatörü ölçümünde](simulator46.json) üç teslim 60,00 FPS verdi. Üçü de tamamlandı. Sekiz seçim titreşimi çağrısı hata vermedi. Simülatör vuruşun fiziksel şiddetini doğrulamaz.
