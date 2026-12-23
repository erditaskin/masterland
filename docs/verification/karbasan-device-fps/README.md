# Karbasan tahta düzeni ve fiziksel iPhone ölçümü

23 Aralık 2026 · iPhone 13 Pro · Yerel Release 1.0.12 · Derleme 40

[Önce ve sonra](Karsilastirma.jpg) · [Tahta](Karbasan.jpg) · [Seçim](Secim.jpg) · [Teslime hazır](Hazir.jpg) · [Kaydırılan görevler](Gorevler.jpg) · [Kısa video](Tahta.mp4) · [Telefon ölçümleri](frames.json)

## Telefonda ölçülen değerler

Telefonda ana oyun hesabından ayrı performans uygulaması güncellendi. Birinci ölçümde derleme 38, yeni yerleşim ve küçük tikle yapılan son ölçümde derleme 40 kullanıldı. Her deneme uygulamanın tekrar başlatıldığı aynı yerel Karbasan tahtasında yapıldı. İlk görev iki ürünü teslim ediyor. Ölçüm gerçek kartın dokunma işleyicisinden hemen önce başlıyor. Ödül sonucu doğrulanırsa 1,85 saniyelik örnek diske yazılıyor. Bu sürede ürünler karta, ödüller sayaçlara gidiyor ve tren köprüden geçiyor.

| Teslim | İlk ortalama FPS | Son ortalama FPS | Son P95 (ms) | Son en uzun (ms) |
| --- | ---: | ---: | ---: | ---: |
| 1 | 119,45 | 119,45 | 8,33 | 16,67 |
| 2 | 119,45 | 119,99 | 8,33 | 8,33 |
| 3 | 119,45 | 119,99 | 8,33 | 8,33 |
| Üç tur | 119,45 | 119,81 | 8,33 | 16,67 |

İlk üç turda 663, son üç turda 665 kare aralığı ölçüldü. 12 ms’yi aşan aralık sayısı üçten bire indi. İki grupta da 20 ms üzerinde aralık yoktu. Önceki simülatör testinde görülen 44,76 ms kesinti telefonda başlangıç ölçümünde de tekrarlanmadı. Bu küçük örneklem her koşulda takılmanın giderildiğini kanıtlamaz.

| Son sürümde ek ölçüm | Ortalama FPS | En uzun (ms) |
| --- | ---: | ---: |
| 8 üretim ve 4 birleşme | 119,99 | 8,37 |
| Şehirler | 99,99 | 45,41 |
| Şehir özeti | 115,55 | 16,86 |
| Panayır | 113,33 | 18,00 |
| Profil | 106,66 | 41,67 |

Sayfa açılışları birer kez, her biri yaklaşık 450 ms boyunca ölçüldü. Seri üretim ve birleşme 2,2 saniye sürdü. En uzun iki gecikme Şehirler ve Profil açılışında görüldü. Tahtaya dönüş değerleri ham ölçümlerde yer alıyor.

[Ölçüm bileşeni](../../../mobile/src/ui/BoardFrameSample.tsx) Reanimated UI iş parçacığındaki kare çağrılarının aralıklarını topluyor. Ortalama FPS, toplam aralık sayısının süreye bölünmesiyle hesaplandı. Fiziksel ekranın sunduğu kareler ve pil tüketimi ayrıca ölçülmedi. Test girdileri yerel komutlarla verildi. Telefon ölçümü sırasında ekran kaydı yapılmadı. Görseller ve yaklaşık 25 FPS değişken kare hızlı video iPhone 16 Pro simülatöründen alındı.

## Düzen ve hareket

iPhone 16 Pro’da hücreler 176 × 158 pikselden 184 × 170 piksele çıktı. Altı sütun ve sekiz satır korundu. Çerçevenin görünür kısmı, görevlerin ve beş üreticinin boyalı dış kenarlarına hizalandı. İlk ve son üreticinin dışında yaklaşık 5’er puan boşluk var. Ustalık satırının yüksekliği ve konumu korunuyor.

Karbasan’da seçim köşeleri yeşil, birleşme adayları açık altın renginde. Renkler 1.0.11 ve 1.0.12 kaynaklarına göre seçildi. Teslime hazır ürün biraz büyüyüp küçülüyor. Sağ alttaki halkasız tik ilk denemeye göre %15 küçültüldü. Görevler teslimden sonra 190 ms’de yerlerine kayıyor. Diğer dokuz şehrin görünümü korunuyor.

Ortak teslim animasyonunda uçuşunu bitiren ürünlerin ve ödüllerin zaman değerleri sabit kalıyor. Tren hareketi sürerken bu simgeler için tekrar konum hesaplanmıyor. Üreticiler, görev kartlarının durumu değiştiğinde aynı girdilerle yeniden çizilmiyor. Ödeme ve tüketim kuralları değişmedi.

## Simülatör doğrulaması

Son sürümde [kayıt yapılmadan tekrarlanan üç teslim](simulator.json) 59,46, 60,00 ve 60,00 FPS verdi. Toplam 333 aralıkta 59,82 FPS ölçüldü. İlk turda ilk 70 ms içinde 36,56 ms süren tek kare görüldü. Diğer iki turda en uzun aralık 16,67 ms oldu. Simülatördeki ilk kare gecikmesi henüz tamamen kapanmış sayılmıyor.

Yerleşim testi on şehirde geçti. iPhone 16 Pro’da Karbasan’ın ilk hücresi 17 ve 233,33 puanda, diğer dokuz şehrin ilk hücresi önceki 25 ve 249 puanda başladı. Seçim, eşler, son seviye, az hareket, teslim, mükerrer ödemenin engellenmesi, sürükleme ve üretim kontrolleri geçti. Ara sürümdeki ilk uzun basış denemesinde güç menüsü doğrulanamadı. Son sürümde iki tur geçti. [Üretici menüsü](Uretici.jpg) görüntüsü ilk başarılı turdan alındı.

TypeScript ve 313 otomatik test geçti. Yeni ölçüm bağlantısı yalnız yerel test modundaki geçici sunum tahtasında çalışıyor. Üretim ve TestFlight yönlendirmeleri kapalı. App.tsx’teki rehberin önceki Date.now() ve language bağımlılığı bulguları sürüyor. Diğer değişen kaynak ve test dosyalarının ESLint denetimi geçti.
