# Karbasan performans kontrolü

22 Aralık 2026 tarihinde iPhone 16 Pro, iOS 18.6 simülatöründe yerel Release paketi kullanıldı. [Karbasan sabit karesi](karbasan.json) önceki paketin PNG dosyasıyla bayt düzeyinde aynı kaldı. 1206 × 2622 pikselin %99,6503'ü onaylı çizimle kanal başına en fazla 8/255 fark gösterdi. Diğer sayfalar için bu oran geçerli değil.

## Aynı turda önce ve sonra

[Yerel ölçüm rotası](../../../mobile/src/ui/BoardFrameSample.tsx) yalnız test modu ve yerel dağıtım birlikte açıkken çalışır. Geçici Karbasan tahtasında her açılıştan önce ölçümü başlatır. Her açılış ve dönüş için 450 ms ayrılır. Sonra oyun komutları 150 ms aralıkla sekiz üretim ve dört birleştirme yapar. Bu son bölüm 2,2 saniye sürer. Oyunun sesleri ve görsel efektleri açıktır. Sonuçlar turun sonunda yazılır.

| Aynı XCTest akışı | Önce FPS | Sonra FPS |
| --- | ---: | ---: |
| Şehirler | 51,11 | 51,11 |
| Şehir özeti | 55,56 | 60,00 |
| Panayır | 55,71 | 57,86 |
| Hesap | 53,57 | 55,56 |
| Dört sayfadan tahtaya dönüş | 57,17 | 60,00 |
| Seri üretim ve birleştirme | 60,00 | 60,00 |

## Tekrarlı ölçümler ve giriş testleri

[Ham örneklerde](frames.json) baseline ve pages aynı XCTest akışının iki sürümünü, final1 ve final2 son paketin iki bağımsız turunu içerir. İlk altı satır güncel üç turu birleştirir. Sonraki satırlarda sandık açılışı pages grubundan, diğer testler interaction grubundan gelir. FPS, toplam aralık sayısının toplam saniyeye bölünmesiyle hesaplandı. En uzun süre milisaniye cinsindendir.

| Deneme | Örnek | FPS | En uzun | 20 ms üstü | 33,3 ms üstü |
| --- | ---: | ---: | ---: | ---: | ---: |
| Şehirler | 3 | 51,95 | 70,83 | 6 | 4 |
| Şehir özeti | 3 | 58,52 | 33,67 | 2 | 2 |
| Panayır | 3 | 57,80 | 51,17 | 2 | 2 |
| Hesap | 3 | 54,22 | 72,32 | 4 | 3 |
| Tahtaya dönüş | 12 | 60,00 | 16,67 | 0 | 0 |
| 8 üretim ve 4 birleşme | 3 | 60,00 | 16,67 | 0 | 0 |
| 20 üretim ve 10 birleşme | 1 | 60,00 | 16,67 | 0 | 0 |
| Karbasan dokunma ve sürükleme | 5 | 59,87 | 26,99 | 1 | 0 |
| Yıldızkapı dokunma ve sürükleme | 5 | 59,78 | 28,01 | 3 | 0 |
| Karbasan teslimi | 1 | 60,00 | 16,67 | 0 | 0 |
| Demirocak teslimi | 1 | 59,09 | 33,33 | 1 | 1 |
| Sandık açılışı | 1 | 60,00 | 16,67 | 0 | 0 |
| Karbasan karma giriş, XCTest | 1 | 50,00 | 79,43 | 20 | 11 |
| Yıldızkapı karma giriş, XCTest | 1 | 47,16 | 93,51 | 15 | 12 |

Turlar, dokunma tanıyıcısını atlayıp oyunun üretim ve hareket komutlarını çağırır. Uzun seri sesin kapalı olduğu ayrı bir test kaydıyla çalışır. Dokunma ve sürükleme satırları, her basıştan parmak kalktıktan 500 ms sonrasına kadar örneklenir. Karma girişte art arda dokunma, sürükleme, basılı tutma ve XCTest'in arayüz sorguları aynı aralıkta gerçekleşir. Yükün hangi bölümü otomasyondan geliyor, ayrıştırılamadı. Bu senaryoların hiçbiri donanımda görüntülenen kareleri doğrudan saymaz. Reanimated arayüz iş parçacığındaki çağrıların aralıklarını ölçer.

## Test ve kurulum

- TypeScript, 306 otomatik test ve [BoardInterfaceTests](../../../mobile/qa/MasterlandTests.swift) sınıfının 14 testi geçti. Ek olarak sabit kare alındı. On şehirde ilk ve son hücre, üretici rafı ve şehir seviyesi aynı konumda kaldı.
- React Native Reanimated için iOS doğrudan görünüm güncellemeleri etkinleştirildi. Yeni ayarın devreye girmesi için iOS bağımlılıklarının ve uygulamanın yeniden derlenmesi gerekir. Sayfa içeriği görünmeden önce çerçeve kurulur. Şehir kartları küçük gruplar hâlinde yüklenir. Ana tahta menülerde dokunma ve erişilebilirlik ağacından çıkar. Kar, üretim hareketi, üretici geri sayımı ve ipucu zamanlayıcıları görünmedikleri sürece durur.
- Üretim ve ödeme kuralları aynı kaldı. Yerel test sürümü gerçek ödeme, reklam ve sunucu bağlantısı kullanmaz. Sürüm 1.0.12 (37) ayrı performans kimliğiyle imzalandı. Fiziksel iPhone 13 Pro'ya yalnız ilk ölçüm paketi kuruldu. Telefon kilitli olduğundan ölçüm başlatılamadı. Bağlantı kesildiği için güncel paketin kurulumu, fiziksel FPS, sıcaklık ve pil tüketimi açık kaldı.
